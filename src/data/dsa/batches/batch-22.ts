import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_22: DSACodingProblem[] = [
  {
    id: "print-longest-increasing-subsequence",
    sequenceNumber: 415,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--lis-dp",
    topicTitle: "LIS",
    title: "Print Longest Increasing Subsequence",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming"],
    patternTags: ["LIS / Sequence DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/print-longest-increasing-subsequence",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/print-longest-increasing-subsequence",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` of length `n`, find and return the Longest Increasing Subsequence (LIS) whose elements are strictly increasing and whose index sequence is lexicographically smallest among all LISs of maximum length.",
      inputFormat: "An integer array `arr` of length `n`.",
      outputFormat:
        "Return a list/vector of integers representing the index-wise lexicographically smallest LIS.",
      constraints: [
        "1 <= arr.length <= 10^3",
        "-10^6 <= arr[i] <= 10^6",
      ],
      examples: [
        {
          input: "arr = [10, 22, 9, 33, 21, 50, 41, 60, 80]",
          output: "[10, 22, 33, 50, 60, 80]",
          explanation:
            "Both [10, 22, 33, 50, 60, 80] (indices 0,1,3,5,7,8) and [10, 22, 33, 41, 60, 80] (indices 0,1,3,6,7,8) have maximum length 6; index 5 < index 6 makes [10, 22, 33, 50, 60, 80] index-wise lexicographically smaller.",
        },
        {
          input: "arr = [1, 3, 2, 4, 6, 5]",
          output: "[1, 3, 4, 6]",
          explanation:
            "Among length-4 LISs [1, 3, 4, 6] (indices 0,1,3,4), [1, 2, 4, 6] (indices 0,2,3,4), and [1, 3, 4, 5] (indices 0,1,3,5), [1, 3, 4, 6] has the smallest index vector.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> longestIncreasingSubsequence(vector<int>& arr)` | Java: `public List<Integer> longestIncreasingSubsequence(int[] arr)`.",
    },
    bruteForce: {
      label: "Include-First Backtracking Over All Increasing Subsequences",
      intuition: {
        thinking:
          "To guarantee the index-wise lexicographically smallest LIS, at any position `idx` we should prioritize picking `arr[idx]` before skipping it.",
        coreIdea:
          "Run a recursive DFS over indices `0 .. n - 1`. Whenever `arr[idx]` is strictly greater than the last picked value, branch on including `arr[idx]` first, then branch on excluding `arr[idx]`. Update `best` only when `current.size() > best.size()`.",
        whyItWorks:
          "Exploring the include branch before the exclude branch visits subsequences in strictly increasing lexicographical order of their index tuples. Keeping `best` only on strict length improvements ensures the first maximum-length subsequence found has the smallest index sequence.",
      },
      visual: {
        title: "DFS Prefix Tree on Example 1 Start [10, 22, 9, 33, ...]",
        caption: "Choosing 'pick' before 'skip' visits earlier-index subsequences first.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "root", x: 210, y: 28, label: "idx=0 (10)", sub: "start", highlight: "accent" },
            { id: "p10", x: 120, y: 92, label: "[10]", sub: "pick 0", highlight: "success" },
            { id: "s10", x: 310, y: 92, label: "[]", sub: "skip 0" },
            { id: "p22", x: 70, y: 168, label: "[10, 22]", sub: "pick 1 (len 6)", highlight: "success" },
            { id: "s22", x: 175, y: 168, label: "[10, 33]", sub: "skip 1 (len 5)", highlight: "warn" },
            { id: "p9", x: 310, y: 168, label: "[9]", sub: "pick 2 (len 5)" },
          ],
          edges: [
            { from: "root", to: "p10", label: "pick", highlight: true },
            { from: "root", to: "s10", label: "skip", dashed: true },
            { from: "p10", to: "p22", label: "pick 22", highlight: true },
            { from: "p10", to: "s22", label: "skip 22", dashed: true },
            { from: "s10", to: "p9", label: "pick 9" },
          ],
        },
        components: [
          {
            label: "Pick-First Branching",
            desc: "Always recurses into `idx + 1` with `arr[idx]` appended before trying `idx + 1` without `arr[idx]`.",
          },
          {
            label: "Strict Length Replacement",
            desc: "Updating `best` only when `curr.size() > best.size()` preserves the earliest-index tie-breaker.",
          },
        ],
        walkthroughSteps: [
          "Start at index `0` (`10`) with an empty subsequence `curr`.",
          "Pick `10`, then `22`, skip `9` (`9 < 22`), pick `33`, skip `21`, pick `50` (before `41`), `60`, and `80` to record length 6.",
          "Later branches like `[10, 22, 33, 41, 60, 80]` also reach length 6, but fail `curr.size() > best.size()`, keeping `[10, 22, 33, 50, 60, 80]`.",
        ],
      },
      algorithm: {
        steps: [
          "Maintain `curr` (current increasing subsequence) and `best` (best LIS found so far).",
          "At index `idx`, if `idx == n`, replace `best` with `curr` if `curr.size() > best.size()`, then return.",
          "If `curr` is empty or `arr[idx] > curr.back()`, append `arr[idx]`, recurse to `idx + 1`, and pop `arr[idx]`.",
          "Recurse to `idx + 1` without picking `arr[idx]`.",
          "Return `best` after the recursion completes.",
        ],
        pseudocode: `function dfs(idx, arr, curr, best):
    if idx == length(arr):
        if length(curr) > length(best):
            best = copy(curr)
        return
    if curr is empty or arr[idx] > last(curr):
        curr.push(arr[idx])
        dfs(idx + 1, arr, curr, best)
        curr.pop()
    dfs(idx + 1, arr, curr, best)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int idx, const vector<int>& arr, vector<int>& curr, vector<int>& best) {
        if (idx == static_cast<int>(arr.size())) {
            // Strict > preserves the earliest index-wise subsequence on length ties
            if (curr.size() > best.size()) {
                best = curr;
            }
            return;
        }
        if (curr.empty() || arr[idx] > curr.back()) {
            curr.push_back(arr[idx]);
            dfs(idx + 1, arr, curr, best);
            curr.pop_back();
        }
        dfs(idx + 1, arr, curr, best);
    }

public:
    vector<int> longestIncreasingSubsequence(vector<int>& arr) {
        vector<int> curr, best;
        dfs(0, arr, curr, best);
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void dfs(int idx, int[] arr, List<Integer> curr, List<Integer> best) {
        if (idx == arr.length) {
            // Strict > keeps the first subsequence of maximum length (index-wise smallest)
            if (curr.size() > best.size()) {
                best.clear();
                best.addAll(curr);
            }
            return;
        }
        if (curr.isEmpty() || arr[idx] > curr.get(curr.size() - 1)) {
            curr.add(arr[idx]);
            dfs(idx + 1, arr, curr, best);
            curr.remove(curr.size() - 1);
        }
        dfs(idx + 1, arr, curr, best);
    }

    public List<Integer> longestIncreasingSubsequence(int[] arr) {
        List<Integer> curr = new ArrayList<>();
        List<Integer> best = new ArrayList<>();
        dfs(0, arr, curr, best);
        return best;
    }
}`,
        lineByLineNotes: [
          "Testing `curr.empty() || arr[idx] > curr.back()` avoids sentinel overflow issues if `arr` contains extreme values.",
          "Exploring the pick branch before the skip branch enforces index-wise lexicographical order naturally.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same pick-then-skip backtracking tree and strict-improvement update.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Each element can either be included or excluded in the worst case of a strictly increasing input, generating up to `2^N` recursive calls.",
        spaceExplanation:
          "Recursion depth, `curr`, and `best` each require at most `O(N)` space.",
      },
    },
    optimized: {
      label: "Backward Patience-Sorting DP + Greedy Index Reconstruction",
      intuition: {
        thinking:
          "Forward LIS lengths alone cannot always pick the index-wise smallest path when an earlier prefix finishes later, whereas knowing the longest increasing subsequence starting AT each index `i` tells us directly whether `i` can lead to a full `maxLen` answer.",
        coreIdea:
          "Scan `arr` from right to left (`n - 1` down to `0`) while maintaining a strictly decreasing `tails` array where `tails[k]` is the largest starting value of an LIS of length `k + 1` seen so far. Binary search `tails` to record `dp[i]` (exact LIS length starting at `i`) in `O(log N)` per element, then greedily scan left-to-right picking the first `i` matching the remaining required length and `arr[i] > prevVal`.",
        whyItWorks:
          "At each step of the forward scan, the earliest index `i` with `dp[i] == need` and `arr[i] > prevVal` minimizes that position's index, and `dp[i] == need` guarantees at least one valid continuation of length `need - 1` exists to its right.",
        bruteForceBottleneck:
          "Exponentially re-explores overlapping suffixes `(idx, lastVal)` across `2^N` branches.",
        eliminatedWork:
          "Replaces exponential enumeration with one backward `O(N log N)` patience-sorting pass and one `O(N)` forward reconstruction scan.",
        techniqueUsed: "Suffix LIS via Binary Search (Patience Sorting) + Greedy Reconstruction",
        comparisonWithBruteForce:
          "Improves time from `O(2^N)` to `O(N log N)` while remaining provably exact for index-wise lexicographical tie-breaking.",
      },
      visual: {
        title: "Suffix DP Lengths & Greedy Pick on [10, 22, 9, 33, 21, 50, 41, 60, 80]",
        caption: "dp[i] stores the LIS length starting at index i; greedy forward scan picks earliest valid indices.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0:10", value: "dp=6", highlight: "success" },
            { index: "1:22", value: "dp=5", highlight: "success" },
            { index: "2:9", value: "dp=5", highlight: "warn" },
            { index: "3:33", value: "dp=4", highlight: "success" },
            { index: "4:21", value: "dp=4", highlight: "warn" },
            { index: "5:50", value: "dp=3", highlight: "success" },
            { index: "6:41", value: "dp=3", highlight: "warn" },
            { index: "7:60", value: "dp=2", highlight: "success" },
            { index: "8:80", value: "dp=1", highlight: "success" },
          ],
          pointers: [
            { label: "pick need=3 (50)", cellIndex: 5, color: "success" },
            { label: "later tie (41)", cellIndex: 6, color: "warn" },
          ],
          bracket: { from: 0, to: 8, label: "Chosen: [10, 22, 33, 50, 60, 80]" },
        },
        components: [
          {
            label: "Suffix LIS Array `dp[i]`",
            desc: "Computed right-to-left via binary search on decreasing `tails`, recording exact LIS length starting at `i`.",
          },
          {
            label: "Greedy Forward Selector",
            desc: "Selects the first index `i` with `dp[i] == need` and `arr[i] > prevVal`, preferring `50` (idx 5) over `41` (idx 6).",
          },
        ],
        walkthroughSteps: [
          "Scan `i = 8` down to `0` updating decreasing `tails`: `[80] -> [80, 60] -> [80, 60, 50] -> ...`, yielding `dp = [6, 5, 5, 4, 4, 3, 3, 2, 1]` and `maxLen = 6`.",
          "Scan `i = 0 .. 8` with `need = 6`: pick `idx 0 (10, dp=6)`, `idx 1 (22, dp=5)`, skip `idx 2 (9 <= 22)`, pick `idx 3 (33, dp=4)`.",
          "For `need = 3`, `idx 5 (50)` is reached before `idx 6 (41)`, so `50` is chosen, followed by `60` (`dp=2`) and `80` (`dp=1`).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `dp` of size `n`, an empty vector `tails`, and `maxLen = 0`.",
          "Iterate `i` from `n - 1` down to `0`: binary search `tails` (which stays strictly decreasing) for the first `pos` with `tails[pos] <= arr[i]`.",
          "If `pos == tails.size()`, append `arr[i]`; else set `tails[pos] = arr[i]`. Record `dp[i] = pos + 1` and update `maxLen = max(maxLen, dp[i])`.",
          "Set `need = maxLen`, `hasPrev = false`, `prevVal = 0`. Scan `i` from `0` to `n - 1`: whenever `dp[i] == need` and `(!hasPrev || arr[i] > prevVal)`, append `arr[i]` to `ans`, set `prevVal = arr[i]`, `hasPrev = true`, and decrement `need`.",
          "Return `ans` once `need == 0`.",
        ],
        pseudocode: `function longestIncreasingSubsequence(arr):
    n = length(arr)
    dp = array(n, 0)
    tails = []
    maxLen = 0
    for i from n - 1 down to 0:
        pos = first index in tails where tails[pos] <= arr[i] (binary search)
        if pos == length(tails): tails.push(arr[i])
        else: tails[pos] = arr[i]
        dp[i] = pos + 1
        maxLen = max(maxLen, dp[i])
    ans = []; need = maxLen; hasPrev = false; prevVal = 0
    for i from 0 to n - 1:
        if dp[i] == need and (not hasPrev or arr[i] > prevVal):
            ans.push(arr[i])
            prevVal = arr[i]; hasPrev = true; need -= 1
            if need == 0: break
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> longestIncreasingSubsequence(vector<int>& arr) {
        int n = static_cast<int>(arr.size());
        if (n == 0) return {};

        vector<int> dp(n, 0);
        vector<int> tails; // Strictly decreasing start values of LISs
        int maxLen = 0;

        for (int i = n - 1; i >= 0; --i) {
            int lo = 0, hi = static_cast<int>(tails.size());
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (tails[mid] <= arr[i]) {
                    hi = mid;
                } else {
                    lo = mid + 1;
                }
            }
            if (lo == static_cast<int>(tails.size())) {
                tails.push_back(arr[i]);
            } else {
                tails[lo] = arr[i];
            }
            dp[i] = lo + 1;
            maxLen = max(maxLen, dp[i]);
        }

        vector<int> ans;
        ans.reserve(maxLen);
        int need = maxLen;
        bool hasPrev = false;
        int prevVal = 0;

        // First index matching remaining length guarantees index-wise lexicographical minimum
        for (int i = 0; i < n && need > 0; ++i) {
            if (dp[i] == need && (!hasPrev || arr[i] > prevVal)) {
                ans.push_back(arr[i]);
                prevVal = arr[i];
                hasPrev = true;
                --need;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> longestIncreasingSubsequence(int[] arr) {
        int n = arr.length;
        List<Integer> ans = new ArrayList<>();
        if (n == 0) return ans;

        int[] dp = new int[n];
        int[] tails = new int[n]; // Strictly decreasing active start values
        int tailsLen = 0;
        int maxLen = 0;

        for (int i = n - 1; i >= 0; i--) {
            int lo = 0, hi = tailsLen;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (tails[mid] <= arr[i]) {
                    hi = mid;
                } else {
                    lo = mid + 1;
                }
            }
            tails[lo] = arr[i];
            if (lo == tailsLen) tailsLen++;
            dp[i] = lo + 1;
            if (dp[i] > maxLen) maxLen = dp[i];
        }

        int need = maxLen;
        boolean hasPrev = false;
        int prevVal = 0;

        // Pick earliest valid index at each length step
        for (int i = 0; i < n && need > 0; i++) {
            if (dp[i] == need && (!hasPrev || arr[i] > prevVal)) {
                ans.add(arr[i]);
                prevVal = arr[i];
                hasPrev = true;
                need--;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Binary searching `tails[mid] <= arr[i]` on a strictly decreasing `tails` array finds the longest suffix LIS that `arr[i]` can strictly precede.",
          "Using `hasPrev` avoids any magic `INT_MIN` sentinel assumption so even `-10^6` or `INT_MIN` inputs behave accurately.",
        ],
        equivalenceNote:
          "Both C++ and Java compute the identical suffix LIS lengths `dp[i]` via right-to-left binary search and perform the same left-to-right greedy selection.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Each of the `N` elements performs one binary search of cost `O(log N)` over `tails`, followed by a single `O(N)` reconstruction loop.",
        spaceExplanation:
          "Stores `dp` and `tails` arrays of size `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Pick-First Backtracking Over All Subsequences",
          optimized: "Backward Patience-Sorting DP + Greedy Reconstruction",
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
          bruteForce: "Directly mirrors subsequence enumeration without auxiliary DP tables.",
          optimized: "Scales cleanly to N = 10^3 and even 10^5 while strictly respecting index-wise tie-breaking.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out beyond N ~ 25 on ascending inputs.",
          optimized: "Requires careful right-to-left DP orientation; forward parent pointers can break index-wise ties.",
        },
      ],
      preferableReason:
        "Backward Patience-Sorting DP computes exact suffix LIS lengths in `O(N log N)` and reconstructs the index-wise lexicographically smallest LIS in a single linear pass.",
      tradeoffNote:
        "A simpler `O(N^2)` backward DP (`dp[i] = 1 + max dp[j]`) also works within `N <= 10^3`, while binary search over `tails` keeps the solution fast even for much larger `N`.",
    },
    takeaways: {
      keyConcept:
        "Index-wise lexicographically smallest LIS requires knowing the LIS length STARTING at each index (`dp[i]`), not ending at each index.",
      algorithmicPattern: "Patience Sorting (Binary Search) + Suffix DP Reconstruction",
      commonMistakes: [
        "Using forward DP (`dp[i]` ending at `i`) and picking the first `i` with `dp[i] == maxLen`: this can pick a subsequence whose earlier indices are larger than an alternative LIS ending at a later index.",
        "Comparing values instead of indices when breaking ties: `[1, 3, 4, 6]` beats `[1, 2, 4, 6]` in `[1, 3, 2, 4, 6, 5]` because `3` is at index 1 while `2` is at index 2.",
      ],
      edgeCases: [
        "Single-element array `arr = [x]`: returns `[x]`.",
        "Strictly decreasing array `[5, 4, 3, 2]`: all `dp[i] == 1`, returns `[5]` (smallest index 0).",
      ],
      interviewTips: [
        "Explicitly distinguish value-wise lexicographical LIS from index-wise lexicographical LIS, as reversing the DP direction solves index-wise ties cleanly.",
        "Point out that `tails` during right-to-left traversal is strictly decreasing because larger starting elements are strictly easier to extend from the left.",
      ],
      relatedProblemIds: [
        "longest-increasing-subsequence",
        "largest-divisible-subset",
        "longest-bitonic-subsequence",
      ],
    },
  },
  {
    id: "largest-divisible-subset",
    sequenceNumber: 416,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--lis-dp",
    topicTitle: "LIS",
    title: "Largest Divisible Subset",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays", "Mathematics"],
    patternTags: ["LIS / Sequence DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/largest-divisible-subset",
      leetcodeUrl: "https://leetcode.com/problems/largest-divisible-subset/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/largest-divisible-subset",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `nums` of positive integers, find the largest subset such that for every pair `(a, b)` in the subset, either `a % b == 0` or `b % a == 0`. If multiple valid subsets of maximum size exist, return any one of them.",
      inputFormat: "An integer array `nums` of positive integers.",
      outputFormat:
        "Return a list/vector containing the elements of any largest divisible subset.",
      constraints: [
        "1 <= nums.length <= 10^3",
        "1 <= nums[i] <= 10^6",
      ],
      examples: [
        {
          input: "nums = [3, 5, 10, 20]",
          output: "[5, 10, 20]",
          explanation:
            "Every pair in [5, 10, 20] satisfies divisibility: 10 % 5 == 0, 20 % 10 == 0, and 20 % 5 == 0.",
        },
        {
          input: "nums = [16, 8, 2, 4, 32]",
          output: "[2, 4, 8, 16, 32]",
          explanation:
            "Once sorted as [2, 4, 8, 16, 32], each element divides the next, so all 5 elements form one valid subset.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> largestDivisibleSubset(vector<int> nums)` | Java: `public List<Integer> largestDivisibleSubset(int[] nums)`.",
    },
    bruteForce: {
      label: "Sort + Backtracking Over All Divisible Subsets",
      intuition: {
        thinking:
          "Subset order does not matter, so sorting `nums` in ascending order converts the pairwise condition `a % b == 0 or b % a == 0` into a simple chain check: every newly added larger number only needs to be divisible by the previous largest element in the subset.",
        coreIdea:
          "Sort `nums`, then recursively explore picking or skipping each index `idx`. We can include `nums[idx]` whenever the current subset is empty or `nums[idx] % last == 0`.",
        whyItWorks:
          "Divisibility is transitive: if `x_1 | x_2 | ... | x_k` and `x_k | nums[idx]`, then every earlier `x_m` automatically divides `nums[idx]`. Exhaustively checking all valid chains guarantees finding the global maximum.",
      },
      visual: {
        title: "Sorted Divisible Chain Search on [3, 5, 10, 20]",
        caption: "After sorting ascending, each pick only checks divisibility against the last chosen number.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 210,
          nodes: [
            { id: "n0", x: 200, y: 26, label: "Sorted: [3, 5, 10, 20]", highlight: "accent" },
            { id: "p3", x: 105, y: 92, label: "[3]", sub: "10%3!=0, 20%3!=0", highlight: "warn" },
            { id: "s3", x: 295, y: 92, label: "skip 3", sub: "pick 5" },
            { id: "p5", x: 295, y: 162, label: "[5, 10, 20]", sub: "size 3 (best)", highlight: "success" },
          ],
          edges: [
            { from: "n0", to: "p3", label: "pick 3" },
            { from: "n0", to: "s3", label: "skip 3", highlight: true },
            { from: "s3", to: "p5", label: "5|10|20", highlight: true },
          ],
        },
        components: [
          {
            label: "Sorted Input",
            desc: "Sorting turns arbitrary pairs `(a, b)` into ordered divisibility chains `a <= b` with `b % a == 0`.",
          },
          {
            label: "Transitive Filter",
            desc: "Only checks `nums[idx] % last == 0` before recursing into the include branch.",
          },
        ],
        walkthroughSteps: [
          "Sort `[3, 5, 10, 20]` in ascending order.",
          "Branch picking `3` cannot extend to `5`, `10`, or `20`, capping at size `1`.",
          "Branch skipping `3` picks `5`, then `10` (`10 % 5 == 0`), then `20` (`20 % 10 == 0`), yielding `[5, 10, 20]`.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `nums` in non-decreasing order.",
          "Run recursive DFS `(idx, curr, best)`: at `idx == n`, update `best = curr` if `curr.size() > best.size()`.",
          "If `curr` is empty or `nums[idx] % curr.back() == 0`, include `nums[idx]`, recurse on `idx + 1`, and pop.",
          "Also recurse on `idx + 1` skipping `nums[idx]`.",
          "Return `best`.",
        ],
        pseudocode: `function largestDivisibleSubset(nums):
    sort(nums)
    best = []
    dfs(0, nums, [], best)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int idx, const vector<int>& nums, vector<int>& curr, vector<int>& best) {
        if (idx == static_cast<int>(nums.size())) {
            if (curr.size() > best.size()) {
                best = curr;
            }
            return;
        }
        if (curr.empty() || nums[idx] % curr.back() == 0) {
            curr.push_back(nums[idx]);
            dfs(idx + 1, nums, curr, best);
            curr.pop_back();
        }
        dfs(idx + 1, nums, curr, best);
    }

public:
    vector<int> largestDivisibleSubset(vector<int> nums) {
        sort(nums.begin(), nums.end());
        vector<int> curr, best;
        dfs(0, nums, curr, best);
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void dfs(int idx, int[] nums, List<Integer> curr, List<Integer> best) {
        if (idx == nums.length) {
            if (curr.size() > best.size()) {
                best.clear();
                best.addAll(curr);
            }
            return;
        }
        if (curr.isEmpty() || nums[idx] % curr.get(curr.size() - 1) == 0) {
            curr.add(nums[idx]);
            dfs(idx + 1, nums, curr, best);
            curr.remove(curr.size() - 1);
        }
        dfs(idx + 1, nums, curr, best);
    }

    public List<Integer> largestDivisibleSubset(int[] nums) {
        int[] sorted = nums.clone();
        Arrays.sort(sorted);
        List<Integer> curr = new ArrayList<>();
        List<Integer> best = new ArrayList<>();
        dfs(0, sorted, curr, best);
        return best;
    }
}`,
        lineByLineNotes: [
          "Sorting first ensures that whenever `nums[idx] % last == 0`, `nums[idx]` is divisible by every element already in `curr`.",
          "Cloning `nums` in Java prevents mutating the caller's array in place.",
        ],
        equivalenceNote:
          "Both C++ and Java sort a local copy and search identical transitive divisibility chains.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "On inputs like powers of 2 (`[1, 2, 4, 8, ...]`), every element divides every larger element, exploring up to `2^N` subsets.",
        spaceExplanation:
          "Sorting uses `O(log N)`–`O(N)` auxiliary space and the recursion stack plus subset buffers use `O(N)`.",
      },
    },
    optimized: {
      label: "Sort + LIS-Style DP with Parent Reconstruction",
      intuition: {
        thinking:
          "Once sorted, the Longest Divisible Subset is structurally identical to Longest Increasing Subsequence—just replace the transition condition `nums[i] > nums[j]` with `nums[i] % nums[j] == 0`.",
        coreIdea:
          "Sort `nums` ascending. Maintain `dp[i]` (size of the largest divisible subset ending at `nums[i]`) and `parent[i]` (previous index in that subset). For each `i`, check all `j < i` where `nums[i] % nums[j] == 0`, update `dp[i]` and `parent[i]`, then backtrack from `maxIdx`.",
        whyItWorks:
          "Because every optimal divisible chain ending at `nums[i]` extends an optimal divisible chain ending at some `nums[j]` (`j < i`, `nums[j] | nums[i]`), the optimal substructure property holds.",
        bruteForceBottleneck:
          "Exponentially re-computes the best extension from every element `nums[i]` across distinct prefixes.",
        eliminatedWork:
          "Caches the best subset size ending at each index `i` in `dp[i]` and stores a single `parent[i]` back-pointer.",
        techniqueUsed: "Sorting + Longest Increasing Subsequence (LIS) DP Variant",
        comparisonWithBruteForce:
          "Reduces runtime from `O(2^N)` to `O(N^2)` using `O(N)` space.",
      },
      visual: {
        title: "LIS-Style DP & Parent Pointers on Sorted [3, 5, 10, 20]",
        caption: "dp[i] tracks the best divisible subset ending at nums[i]; parent[i] reconstructs the chain.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0:3", value: "dp=1, p=-1", highlight: "warn" },
            { index: "1:5", value: "dp=1, p=-1", highlight: "success" },
            { index: "2:10", value: "dp=2, p=1", highlight: "success" },
            { index: "3:20", value: "dp=3, p=2", highlight: "success" },
          ],
          pointers: [
            { label: "maxIdx (dp=3)", cellIndex: 3, color: "success" },
          ],
          bracket: { from: 1, to: 3, label: "Backtrack 3 -> 2 -> 1 => [5, 10, 20]" },
        },
        components: [
          {
            label: "DP Length Table `dp[i]`",
            desc: "Records max divisible subset length ending at `nums[i]` (`[1, 1, 2, 3]`).",
          },
          {
            label: "Parent Pointer Array `parent[i]`",
            desc: "Links `20 -> 10 -> 5` (`3 -> 2 -> 1 -> -1`) for `O(N)` subset reconstruction.",
          },
        ],
        walkthroughSteps: [
          "Sort `nums` to `[3, 5, 10, 20]` and initialize `dp = [1, 1, 1, 1]`, `parent = [-1, -1, -1, -1]`.",
          "At `i = 2 (10)`, `10 % 5 == 0` updates `dp[2] = 2`, `parent[2] = 1`; at `i = 3 (20)`, `20 % 10 == 0` updates `dp[3] = 3`, `parent[3] = 2`.",
          "Follow `parent` pointers from `maxIdx = 3` (`20 -> 10 -> 5`) and reverse to return `[5, 10, 20]`.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `nums` in ascending order; initialize `dp[i] = 1` and `parent[i] = -1` for all `0 <= i < n`.",
          "Track `maxIdx = 0`. For `i = 0 .. n - 1`, loop `j = 0 .. i - 1`: if `nums[i] % nums[j] == 0` and `dp[j] + 1 > dp[i]`, set `dp[i] = dp[j] + 1` and `parent[i] = j`.",
          "If `dp[i] > dp[maxIdx]`, update `maxIdx = i`.",
          "Walk backward from `curr = maxIdx` using `curr = parent[curr]` until `curr == -1`, collecting `nums[curr]`, then reverse the result.",
        ],
        pseudocode: `function largestDivisibleSubset(nums):
    sort(nums)
    n = length(nums)
    dp = array(n, 1); parent = array(n, -1); maxIdx = 0
    for i from 0 to n - 1:
        for j from 0 to i - 1:
            if nums[i] % nums[j] == 0 and dp[j] + 1 > dp[i]:
                dp[i] = dp[j] + 1
                parent[i] = j
        if dp[i] > dp[maxIdx]: maxIdx = i
    res = []
    while maxIdx != -1:
        res.push(nums[maxIdx]); maxIdx = parent[maxIdx]
    reverse(res)
    return res`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> largestDivisibleSubset(vector<int> nums) {
        int n = static_cast<int>(nums.size());
        if (n == 0) return {};

        sort(nums.begin(), nums.end());
        vector<int> dp(n, 1);
        vector<int> parent(n, -1);
        int maxIdx = 0;

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < i; ++j) {
                if (nums[i] % nums[j] == 0 && dp[j] + 1 > dp[i]) {
                    dp[i] = dp[j] + 1;
                    parent[i] = j;
                }
            }
            if (dp[i] > dp[maxIdx]) {
                maxIdx = i;
            }
        }

        vector<int> result;
        for (int cur = maxIdx; cur != -1; cur = parent[cur]) {
            result.push_back(nums[cur]);
        }
        reverse(result.begin(), result.end());
        return result;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> largestDivisibleSubset(int[] nums) {
        int n = nums.length;
        List<Integer> result = new ArrayList<>();
        if (n == 0) return result;

        int[] sorted = nums.clone();
        Arrays.sort(sorted);

        int[] dp = new int[n];
        int[] parent = new int[n];
        Arrays.fill(dp, 1);
        Arrays.fill(parent, -1);
        int maxIdx = 0;

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (sorted[i] % sorted[j] == 0 && dp[j] + 1 > dp[i]) {
                    dp[i] = dp[j] + 1;
                    parent[i] = j;
                }
            }
            if (dp[i] > dp[maxIdx]) {
                maxIdx = i;
            }
        }

        for (int cur = maxIdx; cur != -1; cur = parent[cur]) {
            result.add(sorted[cur]);
        }
        Collections.reverse(result);
        return result;
    }
}`,
        lineByLineNotes: [
          "Initializing `dp` to `1` reflects that every single element is itself a valid divisible subset of size 1.",
          "Reversing at the end returns elements in ascending order, though any valid permutation of the subset is accepted.",
        ],
        equivalenceNote:
          "Both C++ and Java sort a local array, run the identical `O(N^2)` LIS divisibility transition, and reconstruct via `parent` pointers.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Sorting takes `O(N log N)`, and the nested DP loops perform `N * (N - 1) / 2` divisibility checks, yielding `O(N^2)` total time.",
        spaceExplanation:
          "Uses `dp`, `parent`, and output arrays of size `O(N)`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Sort + Recursive Subset Enumeration",
          optimized: "Sort + LIS-Style DP with Parent Array",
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
          bruteForce: "Simple backtracking without DP tables.",
          optimized: "Easily passes `N <= 10^3` in milliseconds with exact chain reconstruction.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Explodes exponentially when many elements share factors (e.g., powers of 2).",
          optimized: "Quadratic in `N` (cannot use patience-sorting binary search because divisibility is a partial order, not total order).",
        },
      ],
      preferableReason:
        "Sorting + `O(N^2)` LIS DP reduces exponential subset enumeration to polynomial time well within `N <= 10^3` constraints.",
      tradeoffNote:
        "Unlike standard LIS, divisibility is not a total order, so `O(N log N)` binary search on `tails` does not apply; enumerating divisors up to `max(nums)` via a map is only faster when `max(nums)` is small.",
    },
    takeaways: {
      keyConcept:
        "Sorting turns pairwise divisibility into a transitive single-step condition `nums[i] % nums[j] == 0`, reducing the problem to an LIS variant.",
      algorithmicPattern: "Sort + LIS-Style DP with Parent Reconstruction",
      commonMistakes: [
        "Forgetting to sort `nums` first, which breaks the assumption that checking only the last element guarantees divisibility with all earlier elements.",
        "Returning elements in reverse order without noting whether order matters, or forgetting to initialize `dp[i] = 1`.",
      ],
      edgeCases: [
        "All pairwise coprime numbers (e.g., primes `[2, 3, 5, 7]`): returns any single-element subset.",
        "Duplicates in `nums` (e.g., `[4, 4, 8]`): `4 % 4 == 0` holds cleanly after sorting, so duplicates chain properly.",
      ],
      interviewTips: [
        "Explain why divisibility is transitive: if `a | b` and `b | c`, then `a | c`, which is why checking only `nums[j]` suffices after sorting.",
        "Contrast this with standard LIS when asked if `O(N log N)` patience sorting works—explain that divisibility forms a DAG, not a total order.",
      ],
      relatedProblemIds: [
        "print-longest-increasing-subsequence",
        "longest-increasing-subsequence",
        "longest-string-chain",
      ],
    },
  },
  {
    id: "longest-string-chain",
    sequenceNumber: 417,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--lis-dp",
    topicTitle: "LIS",
    title: "Longest String Chain",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Strings", "Hashing"],
    patternTags: ["LIS / Sequence DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-string-chain",
      leetcodeUrl: "https://leetcode.com/problems/longest-string-chain/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `words` of lowercase English strings, return the length of the longest word chain `[w_1, w_2, ..., w_k]` such that each `w_i` can be formed by inserting exactly one character anywhere into `w_{i-1}` without reordering existing letters.",
      inputFormat: "An array of lowercase strings `words`.",
      outputFormat:
        "Return an integer denoting the maximum possible length of a valid word chain.",
      constraints: [
        "1 <= words.length <= 1000",
        "1 <= words[i].length <= 25",
        "words[i] consists only of lowercase English letters",
      ],
      examples: [
        {
          input: 'words = ["a", "ab", "abc", "abcd", "abcde"]',
          output: "5",
          explanation:
            'Every consecutive pair differs by one inserted character: "a" -> "ab" -> "abc" -> "abcd" -> "abcde".',
        },
        {
          input: 'words = ["dog", "dogs", "dots", "dot", "d", "do"]',
          output: "4",
          explanation:
            'After grouping by length, the longest chain is ["d", "do", "dot", "dots"] of length 4.',
        },
      ],
      starterSignatureNote:
        "C++: `int longestStringChain(vector<string>& words)` | Java: `public int longestStringChain(String[] words)`.",
    },
    bruteForce: {
      label: "Sort by Length + Unmemoized DFS Over Predecessor Pairs",
      intuition: {
        thinking:
          "A word chain strictly increases word length by 1 at every step. Sorting words by length lets us test all forward predecessor jumps via recursion.",
        coreIdea:
          "Sort `words` by string length. Start a recursive DFS from every word `i`: find all `j > i` with `words[j].length() == words[i].length() + 1` where `words[i]` is a predecessor of `words[j]` (verified by a two-pointer scan allowing one extra character in `words[j]`), and return `1 + max(dfs(j))`.",
        whyItWorks:
          "Checking every valid chain starting from each word exhausts all possible word sequences, guaranteeing the longest chain is found.",
      },
      visual: {
        title: 'Chain Search on Example 2 ["d", "do", "dot", "dog", "dogs", "dots"]',
        caption: "Branching explores both 'dot -> dots' and 'dog -> dogs', returning max depth 4.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 215,
          nodes: [
            { id: "d", x: 190, y: 28, label: '"d"', sub: "len=1", highlight: "accent" },
            { id: "do", x: 190, y: 84, label: '"do"', sub: "len=2", highlight: "success" },
            { id: "dot", x: 110, y: 142, label: '"dot"', sub: "len=3", highlight: "success" },
            { id: "dog", x: 270, y: 142, label: '"dog"', sub: "len=3", highlight: "warn" },
            { id: "dots", x: 110, y: 194, label: '"dots"', sub: "depth=4", highlight: "success" },
            { id: "dogs", x: 270, y: 194, label: '"dogs"', sub: "depth=4" },
          ],
          edges: [
            { from: "d", to: "do", highlight: true },
            { from: "do", to: "dot", highlight: true },
            { from: "do", to: "dog" },
            { from: "dot", to: "dots", highlight: true },
            { from: "dog", to: "dogs" },
          ],
        },
        components: [
          {
            label: "Two-Pointer Predecessor Check",
            desc: "Advances both pointers on match and skips at most one mismatched character in the longer string.",
          },
          {
            label: "Recursive Chain Explorer",
            desc: "Branches from each word to all valid next words of length `L + 1` without caching.",
          },
        ],
        walkthroughSteps: [
          'Sort `words` by length: `["d", "do", "dot", "dog", "dots", "dogs"]`.',
          'Start DFS at `"d"`, transition to `"do"`, then branch to `"dot"` and `"dog"`.',
          'Both `"dot" -> "dots"` and `"dog" -> "dogs"` reach chain length `4`, so `dfs` returns `4`.',
        ],
      },
      algorithm: {
        steps: [
          "Sort a copy of `words` by increasing string length.",
          "Implement `isPred(a, b)` returning `true` iff `b.length() == a.length() + 1` and `a` matches `b` with one skipped character.",
          "Define `dfs(idx)` returning `1 + max(dfs(j))` over all `j > idx` satisfying `isPred(words[idx], words[j])`.",
          "Return the maximum `dfs(i)` over all `0 <= i < n`.",
        ],
        pseudocode: `function longestStringChain(words):
    sortByLength(words)
    ans = 0
    for i from 0 to n - 1:
        ans = max(ans, dfs(i, words))
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    bool isPredecessor(const string& a, const string& b) {
        if (b.size() != a.size() + 1) return false;
        size_t i = 0, j = 0;
        while (j < b.size()) {
            if (i < a.size() && a[i] == b[j]) {
                ++i;
                ++j;
            } else {
                ++j;
            }
        }
        return i == a.size();
    }

    int dfs(int idx, const vector<string>& words) {
        int best = 1;
        size_t targetLen = words[idx].size() + 1;
        for (int j = idx + 1; j < static_cast<int>(words.size()); ++j) {
            if (words[j].size() > targetLen) break;
            if (isPredecessor(words[idx], words[j])) {
                best = max(best, 1 + dfs(j, words));
            }
        }
        return best;
    }

public:
    int longestStringChain(vector<string>& words) {
        vector<string> sorted = words;
        sort(sorted.begin(), sorted.end(), [](const string& x, const string& y) {
            return x.size() < y.size();
        });
        int ans = 0;
        for (int i = 0; i < static_cast<int>(sorted.size()); ++i) {
            ans = max(ans, dfs(i, sorted));
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean isPredecessor(String a, String b) {
        if (b.length() != a.length() + 1) return false;
        int i = 0, j = 0;
        while (j < b.length()) {
            if (i < a.length() && a.charAt(i) == b.charAt(j)) {
                i++;
                j++;
            } else {
                j++;
            }
        }
        return i == a.length();
    }

    private int dfs(int idx, String[] words) {
        int best = 1;
        int targetLen = words[idx].length() + 1;
        for (int j = idx + 1; j < words.length; j++) {
            if (words[j].length() > targetLen) break;
            if (isPredecessor(words[idx], words[j])) {
                best = Math.max(best, 1 + dfs(j, words));
            }
        }
        return best;
    }

    public int longestStringChain(String[] words) {
        String[] sorted = words.clone();
        Arrays.sort(sorted, Comparator.comparingInt(String::length));
        int ans = 0;
        for (int i = 0; i < sorted.length; i++) {
            ans = Math.max(ans, dfs(i, sorted));
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Early `break` when `words[j].length() > targetLen` skips words that are already too long because `sorted` is length-ordered.",
          "The two-pointer loop in `isPredecessor` verifies that all characters of `a` appear in `b` in order with exactly one extra character.",
        ],
        equivalenceNote:
          "Both C++ and Java sort a local copy by length and run identical unmemoized predecessor DFS.",
      },
      complexity: {
        time: "O(2^N * L) / exponential in N",
        space: "O(N * L)",
        timeExplanation:
          "Without caching `dfs(idx)`, overlapping diamond chains (where multiple words lead to the same longer word) are re-evaluated exponentially many times.",
        spaceExplanation:
          "Stores the length-sorted word copy (`O(N * L)`) and uses up to `O(N)` recursion stack.",
      },
    },
    optimized: {
      label: "Length-Sorted Hash Map DP (Single-Character Deletion Lookup)",
      intuition: {
        thinking:
          "Instead of comparing each word against all `N` other words, note that a word of length `L <= 25` has at most `L` possible predecessors formed by deleting one character.",
        coreIdea:
          "Sort `words` by length. Store `dp[word]` = longest chain ending at `word` in a hash map. For each `word`, try deleting each index `k` (`0 .. word.length() - 1`) to form `pred`, look up `dp[pred]` in `O(L)` average time, and set `dp[word] = max(dp[word], dp[pred] + 1)`.",
        whyItWorks:
          "Sorting by length guarantees every possible predecessor `pred` of `word` (length `L - 1`) has already had its optimal `dp[pred]` computed before `word` is processed.",
        bruteForceBottleneck:
          "Recomputes suffix chains exponentially via DFS and scans up to `N` candidate words per transition.",
        eliminatedWork:
          "Memoizes optimal chain lengths by string in a hash map and replaces `O(N)` pairwise comparisons with `L <= 25` direct character-deletion lookups.",
        techniqueUsed: "Sort by Length + Hash Map Bottom-Up DP",
        comparisonWithBruteForce:
          "Drops complexity from exponential to `O(N log N + N * L^2)`, running in microseconds for `N <= 1000, L <= 25`.",
      },
      visual: {
        title: 'Hash Map DP Progression on ["d", "do", "dot", "dog", "dogs", "dots"]',
        caption: "Each word removes one character at a time to query previously computed shorter chains.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'Len 1: "d"',
              statusNote: 'delete 0 -> "" (0)',
              cells: [{ label: 'dp["d"] = 1', highlight: "accent" }],
            },
            {
              stepTitle: 'Len 2: "do"',
              statusNote: 'delete "o" -> "d" (1)',
              cells: [{ label: 'dp["do"] = 2', highlight: "success" }],
            },
            {
              stepTitle: 'Len 3: "dot", "dog"',
              statusNote: 'both reach "do" (2)',
              cells: [
                { label: 'dp["dot"] = 3', highlight: "success" },
                { label: 'dp["dog"] = 3', highlight: "warn" },
              ],
            },
            {
              stepTitle: 'Len 4: "dots", "dogs"',
              statusNote: 'max = 4',
              cells: [
                { label: 'dp["dots"] = 4', highlight: "success" },
                { label: 'dp["dogs"] = 4', highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Length-Ordered Processing",
            desc: "Ensures all length `L - 1` chains are finalized in `dp` before processing any length `L` word.",
          },
          {
            label: "Deletion Substring Query",
            desc: "Builds `pred = word[0..k-1] + word[k+1..L-1]` for `k = 0..L-1` and queries `dp` in `O(L)`.",
          },
        ],
        walkthroughSteps: [
          'Sort words by length and initialize empty map `dp` and `maxChain = 1`.',
          'For `"do"`, deleting `"o"` yields `"d"` (`dp["d"] = 1`), setting `dp["do"] = 2`.',
          'Continue through `"dot"`, `"dog"`, `"dots"`, and `"dogs"` to reach `maxChain = 4`.',
        ],
      },
      algorithm: {
        steps: [
          "Sort a copy of `words` by length in ascending order.",
          "Initialize a hash map `dp` (`string -> int`) and `ans = 1`.",
          "For each `w` in sorted `words`, set `best = 1`. For each index `k` from `0` to `w.length() - 1`, build `pred` by erasing index `k`.",
          "If `pred` exists in `dp`, update `best = max(best, dp[pred] + 1)`.",
          "Store `dp[w] = best` (taking max if duplicate words exist) and update `ans = max(ans, best)`.",
        ],
        pseudocode: `function longestStringChain(words):
    sortByLength(words)
    dp = empty map; ans = 1
    for w in words:
        best = 1
        for k from 0 to length(w) - 1:
            pred = w[0..k-1] + w[k+1..]
            if pred in dp:
                best = max(best, dp[pred] + 1)
        dp[w] = max(dp.get(w, 0), best)
        ans = max(ans, dp[w])
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    int longestStringChain(vector<string>& words) {
        vector<string> sorted = words;
        sort(sorted.begin(), sorted.end(), [](const string& a, const string& b) {
            return a.size() < b.size();
        });

        unordered_map<string, int> dp;
        int ans = 1;

        for (const string& w : sorted) {
            int best = 1;
            for (size_t k = 0; k < w.size(); ++k) {
                string pred = w.substr(0, k) + w.substr(k + 1);
                auto it = dp.find(pred);
                if (it != dp.end()) {
                    best = max(best, it->second + 1);
                }
            }
            dp[w] = max(dp[w], best);
            ans = max(ans, dp[w]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestStringChain(String[] words) {
        String[] sorted = words.clone();
        Arrays.sort(sorted, Comparator.comparingInt(String::length));

        Map<String, Integer> dp = new HashMap<>();
        int ans = 1;

        for (String w : sorted) {
            int best = 1;
            for (int k = 0; k < w.length(); k++) {
                String pred = w.substring(0, k) + w.substring(k + 1);
                Integer prevLen = dp.get(pred);
                if (prevLen != null) {
                    best = Math.max(best, prevLen + 1);
                }
            }
            int merged = Math.max(dp.getOrDefault(w, 0), best);
            dp.put(w, merged);
            ans = Math.max(ans, merged);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Constructing `pred` via `substr(0, k) + substr(k + 1)` takes `O(L)` time where `L <= 25`, making `L^2 <= 625` tiny compared to `N <= 1000`.",
          "Using `max(dp[w], best)` safely handles any duplicate strings in `words` without overwriting a better chain.",
        ],
        equivalenceNote:
          "Both C++ and Java sort words by length, generate identical single-character deletions, and update the same hash-map DP states.",
      },
      complexity: {
        time: "O(N log N + N * L^2)",
        space: "O(N * L)",
        timeExplanation:
          "Sorting `N` strings takes `O(N log N)` comparisons; each of `N` words builds `L` deletion strings of length `L` and hashes them in `O(L)`, totaling `O(N * L^2)`.",
        spaceExplanation:
          "Stores at most `N` strings of length up to `L` in the sorted copy and DP hash map.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Sort by Length + Unmemoized Predecessor DFS",
          optimized: "Sort by Length + Hash Map DP with Deletion Lookup",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N * L) worst-case",
          optimized: "O(N log N + N * L^2)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * L)",
          optimized: "O(N * L)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Direct two-pointer check without hashing substrings.",
          optimized: "Linear in `N` after sorting; avoids `O(N^2)` pairwise string scanning.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential re-evaluation on diamond predecessor graphs.",
          optimized: "Depends on hash map memory and bounded word length `L`.",
        },
      ],
      preferableReason:
        "Hash Map DP leverages `L <= 25` so each word checks at most `25` predecessors instead of scanning up to `1000` other words.",
      tradeoffNote:
        "If `L` were very large and `N` small, `O(N^2 * L)` LIS-style DP with two-pointer `isPredecessor` would beat `O(N * L^2)`.",
    },
    takeaways: {
      keyConcept:
        "Sorting by string length establishes a DAG topological order where each word's predecessor has length `L - 1`.",
      algorithmicPattern: "LIS on DAG + Hash Map State Lookup",
      commonMistakes: [
        "Forgetting to sort `words` by length first, causing longer words to query shorter words whose `dp` entries are not computed yet.",
        "Checking `isPredecessor` in `O(N^2 * L)` when `N` is large and `L` is tiny, or failing when duplicate strings appear in `words`.",
      ],
      edgeCases: [
        "All words have the same length: no valid chain of length > 1 exists, returns `1`.",
        "Single-word input `[\"a\"]`: returns `1`.",
      ],
      interviewTips: [
        "Compare the `O(N^2 * L)` LIS DP approach against `O(N * L^2)` Hash Map DP using the given constraints (`N <= 1000, L <= 25`).",
        "Mention that bucket-grouping words by length `1..25` can even replace the `O(N log N)` sort with `O(N)` bucket traversal.",
      ],
      relatedProblemIds: [
        "longest-increasing-subsequence",
        "largest-divisible-subset",
        "longest-bitonic-subsequence",
      ],
    },
  },
  {
    id: "longest-bitonic-subsequence",
    sequenceNumber: 418,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--lis-dp",
    topicTitle: "LIS",
    title: "Longest Bitonic Subsequence",
    difficulty: "Core",
    topicTags: ["Dynamic Programming"],
    patternTags: ["LIS / Sequence DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-bitonic-subsequence",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` of length `n`, return the length of the longest bitonic subsequence. A subsequence is bitonic if it is strictly increasing, strictly decreasing, or strictly increases up to a peak and then strictly decreases.",
      inputFormat: "An integer array `arr` of length `n`.",
      outputFormat:
        "Return an integer representing the maximum length of a bitonic subsequence.",
      constraints: [
        "1 <= arr.length <= 10^3",
        "-10^6 <= arr[i] <= 10^6",
      ],
      examples: [
        {
          input: "arr = [5, 1, 4, 2, 3, 6, 8, 7]",
          output: "6",
          explanation:
            "The subsequence [1, 2, 3, 6, 8, 7] increases to peak 8 and decreases to 7, giving length 6.",
        },
        {
          input: "arr = [10, 20, 30, 40, 50, 40, 30, 20]",
          output: "8",
          explanation:
            "The entire array strictly increases from 10 to 50 and strictly decreases from 50 to 20.",
        },
      ],
      starterSignatureNote:
        "C++: `int LongestBitonicSequence(vector<int> arr)` | Java: `public int LongestBitonicSequence(int[] arr)`.",
    },
    bruteForce: {
      label: "Recursive Bitonic-State Subsequence Enumeration",
      intuition: {
        thinking:
          "Every bitonic subsequence passes through an increasing phase (possibly empty) and then a decreasing phase (possibly empty) with no second direction reversal.",
        coreIdea:
          "Enumerate subsequences recursively while tracking `(idx, lastVal, hasPicked, isDecreasing)`. Before entering the decreasing phase, we can either extend upward (`arr[idx] > lastVal`) or switch to decreasing (`arr[idx] < lastVal`, setting `isDecreasing = true`). Once `isDecreasing` is true, only `arr[idx] < lastVal` is allowed.",
        whyItWorks:
          "Enforcing the single-switch state machine visits every valid strictly increasing, strictly decreasing, or peak-shaped subsequence and returns the maximum length.",
      },
      visual: {
        title: "Phase-Transition State Machine on [5, 1, 4, 2, 3, 6, 8, 7]",
        caption: "A bitonic subsequence never switches back to increasing after entering the decreasing phase.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Increasing Phase (up to 8)",
              statusNote: "strictly increasing",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "accent" },
                { label: "6", highlight: "accent" },
                { label: "8", highlight: "success" },
              ],
            },
            {
              stepTitle: "Switch to Decreasing",
              statusNote: "7 < 8 flips phase",
              cells: [
                { label: "8 -> 7", highlight: "warn" },
                { label: "len = 6", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Phase Flag `decreasing`",
            desc: "Allows `arr[idx] > last` while false, and locks into `arr[idx] < last` once true.",
          },
          {
            label: "Pick / Skip Recursion",
            desc: "Explores every valid subsequence respecting the monotonic-then-monotonic constraint.",
          },
        ],
        walkthroughSteps: [
          "Skip `5`, pick `1` (`increasing`), skip `4`, pick `2`, `3`, `6`, `8` while `decreasing == false`.",
          "At `7`, `7 < 8` transitions `decreasing = true`, yielding `[1, 2, 3, 6, 8, 7]` of length `6`.",
          "Skipping elements or starting at `5` gives shorter chains, so `6` is returned.",
        ],
      },
      algorithm: {
        steps: [
          "Define `dfs(idx, hasLast, lastVal, decreasing)`.",
          "Base case: when `idx == n`, return `0`.",
          "Option 1 (skip): `best = dfs(idx + 1, hasLast, lastVal, decreasing)`.",
          "Option 2 (pick): if `!hasLast`, try `1 + dfs(idx + 1, true, arr[idx], false)`; else if `!decreasing && arr[idx] > lastVal`, try `1 + dfs(idx + 1, true, arr[idx], false)`; else if `arr[idx] < lastVal`, try `1 + dfs(idx + 1, true, arr[idx], true)`.",
          "Return `best`.",
        ],
        pseudocode: `function dfs(idx, hasLast, lastVal, dec):
    if idx == n: return 0
    best = dfs(idx + 1, hasLast, lastVal, dec)
    if not hasLast:
        best = max(best, 1 + dfs(idx + 1, true, arr[idx], false))
    else if not dec and arr[idx] > lastVal:
        best = max(best, 1 + dfs(idx + 1, true, arr[idx], false))
    else if arr[idx] < lastVal:
        best = max(best, 1 + dfs(idx + 1, true, arr[idx], true))
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int dfs(int idx, bool hasLast, int lastVal, bool dec, const vector<int>& arr) {
        if (idx == static_cast<int>(arr.size())) return 0;
        int best = dfs(idx + 1, hasLast, lastVal, dec, arr);
        if (!hasLast) {
            best = max(best, 1 + dfs(idx + 1, true, arr[idx], false, arr));
        } else if (!dec && arr[idx] > lastVal) {
            best = max(best, 1 + dfs(idx + 1, true, arr[idx], false, arr));
        } else if (arr[idx] < lastVal) {
            best = max(best, 1 + dfs(idx + 1, true, arr[idx], true, arr));
        }
        return best;
    }

public:
    int LongestBitonicSequence(vector<int> arr) {
        return dfs(0, false, 0, false, arr);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int dfs(int idx, boolean hasLast, int lastVal, boolean dec, int[] arr) {
        if (idx == arr.length) return 0;
        int best = dfs(idx + 1, hasLast, lastVal, dec, arr);
        if (!hasLast) {
            best = Math.max(best, 1 + dfs(idx + 1, true, arr[idx], false, arr));
        } else if (!dec && arr[idx] > lastVal) {
            best = Math.max(best, 1 + dfs(idx + 1, true, arr[idx], false, arr));
        } else if (arr[idx] < lastVal) {
            best = Math.max(best, 1 + dfs(idx + 1, true, arr[idx], true, arr));
        }
        return best;
    }

    public int LongestBitonicSequence(int[] arr) {
        return dfs(0, false, 0, false, arr);
    }
}`,
        lineByLineNotes: [
          "The `hasLast` boolean handles negative numbers cleanly without needing a sentinel smaller than `-10^6`.",
          "Purely decreasing subsequences transition immediately on the second picked element when `arr[idx] < lastVal`.",
        ],
        equivalenceNote:
          "Both C++ and Java run the exact same phase-aware recursive search over all subsequences.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Each index branches into skip and at most one pick transition, resulting in up to `2^N` recursive calls.",
        spaceExplanation:
          "Recursion stack depth is `N`.",
      },
    },
    optimized: {
      label: "Forward + Backward Patience-Sorting LIS (Peak Decomposition)",
      intuition: {
        thinking:
          "Every bitonic subsequence has a unique maximum peak element `arr[i]`. Left of `arr[i]` is a strictly increasing subsequence ending at `i`, and right of `arr[i]` is a strictly decreasing subsequence starting at `i`.",
        coreIdea:
          "Compute `lis[i]` (length of LIS ending at `i`, left-to-right) and `lds[i]` (length of LIS ending at `i` when scanning right-to-left, which equals the longest strictly decreasing subsequence starting at `i`). Use binary search on `tails` (`O(log N)` per element) for both passes, then take `max(lis[i] + lds[i] - 1)`.",
        whyItWorks:
          "Since `arr[i]` is counted in both `lis[i]` and `lds[i]`, subtracting `1` gives the exact longest bitonic subsequence peaking at `i`. Purely increasing (`lds[i] == 1`) and purely decreasing (`lis[i] == 1`) sequences are automatically included.",
        bruteForceBottleneck:
          "Re-explores exponential pick/skip combinations across shared prefixes and suffixes.",
        eliminatedWork:
          "Decouples the increasing left half and decreasing right half into two independent `O(N log N)` passes combined in `O(N)`.",
        techniqueUsed: "Bidirectional LIS (Patience Sorting with Binary Search)",
        comparisonWithBruteForce:
          "Improves time from `O(2^N)` to `O(N log N)` using `O(N)` space.",
      },
      visual: {
        title: "Forward LIS & Backward LDS on [5, 1, 4, 2, 3, 6, 8, 7]",
        caption: "Index 6 (value 8) achieves lis[6] = 5 and lds[6] = 2 => 5 + 2 - 1 = 6.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0:5", value: "1 + 4 - 1 = 4" },
            { index: "1:1", value: "1 + 1 - 1 = 1" },
            { index: "2:4", value: "2 + 3 - 1 = 4" },
            { index: "3:2", value: "2 + 1 - 1 = 2" },
            { index: "4:3", value: "3 + 1 - 1 = 3" },
            { index: "5:6", value: "4 + 1 - 1 = 4" },
            { index: "6:8", value: "5 + 2 - 1 = 6", highlight: "success" },
            { index: "7:7", value: "5 + 1 - 1 = 5", highlight: "warn" },
          ],
          pointers: [
            { label: "Peak (8)", cellIndex: 6, color: "success" },
          ],
          bracket: { from: 1, to: 7, label: "LIS [1,2,3,6,8] + LDS [8,7]" },
        },
        components: [
          {
            label: "Forward `lis[i]`",
            desc: "Longest strictly increasing subsequence ending at `i`, computed via `lower_bound` on `tails`.",
          },
          {
            label: "Reverse `lds[i]`",
            desc: "Longest strictly decreasing subsequence starting at `i` (identical to LIS scanning right-to-left).",
          },
        ],
        walkthroughSteps: [
          "Left-to-right pass computes `lis = [1, 1, 2, 2, 3, 4, 5, 5]` using binary search on increasing `tails`.",
          "Right-to-left pass computes `lds = [4, 1, 3, 1, 1, 1, 2, 1]` using binary search on increasing `tails` from the right.",
          "Combine `lis[i] + lds[i] - 1` across all indices; index `6` (`8`) maximizes `5 + 2 - 1 = 6`.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `lis[0..n-1]` left-to-right: maintain increasing `tails`, binary search `lower_bound(arr[i])`, update `tails[pos] = arr[i]`, set `lis[i] = pos + 1`.",
          "Clear `tails` and compute `lds[n-1..0]` right-to-left using the exact same `lower_bound(arr[i])` step.",
          "Initialize `ans = 0`; for each `i` from `0` to `n - 1`, set `ans = max(ans, lis[i] + lds[i] - 1)`.",
          "Return `ans`.",
        ],
        pseudocode: `function LongestBitonicSequence(arr):
    n = length(arr)
    lis = computeLISLengthsLeftToRight(arr)
    lds = computeLISLengthsRightToLeft(arr)
    ans = 0
    for i from 0 to n - 1:
        ans = max(ans, lis[i] + lds[i] - 1)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int LongestBitonicSequence(vector<int> arr) {
        int n = static_cast<int>(arr.size());
        if (n == 0) return 0;

        vector<int> lis(n, 1), lds(n, 1);
        vector<int> tails;
        tails.reserve(n);

        // Pass 1: LIS ending at each index i (left-to-right)
        for (int i = 0; i < n; ++i) {
            auto it = lower_bound(tails.begin(), tails.end(), arr[i]);
            int pos = static_cast<int>(it - tails.begin());
            if (it == tails.end()) tails.push_back(arr[i]);
            else *it = arr[i];
            lis[i] = pos + 1;
        }

        // Pass 2: LDS starting at each index i (LIS right-to-left)
        tails.clear();
        for (int i = n - 1; i >= 0; --i) {
            auto it = lower_bound(tails.begin(), tails.end(), arr[i]);
            int pos = static_cast<int>(it - tails.begin());
            if (it == tails.end()) tails.push_back(arr[i]);
            else *it = arr[i];
            lds[i] = pos + 1;
        }

        int ans = 0;
        for (int i = 0; i < n; ++i) {
            ans = max(ans, lis[i] + lds[i] - 1);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int lowerBound(int[] tails, int len, int target) {
        int lo = 0, hi = len;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (tails[mid] >= target) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    public int LongestBitonicSequence(int[] arr) {
        int n = arr.length;
        if (n == 0) return 0;

        int[] lis = new int[n];
        int[] lds = new int[n];
        int[] tails = new int[n];
        int len = 0;

        // Pass 1: LIS ending at i
        for (int i = 0; i < n; i++) {
            int pos = lowerBound(tails, len, arr[i]);
            tails[pos] = arr[i];
            if (pos == len) len++;
            lis[i] = pos + 1;
        }

        // Pass 2: LDS starting at i (LIS from right to left)
        len = 0;
        for (int i = n - 1; i >= 0; i--) {
            int pos = lowerBound(tails, len, arr[i]);
            tails[pos] = arr[i];
            if (pos == len) len++;
            lds[i] = pos + 1;
        }

        int ans = 0;
        for (int i = 0; i < n; i++) {
            ans = Math.max(ans, lis[i] + lds[i] - 1);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Reusing a single `tails` buffer between passes avoids extra allocations.",
          "Using `lower_bound` (`>= target`) ensures strictly increasing sequences on both sides of the peak.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical `O(N log N)` forward LIS and backward LDS binary-search passes.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Two linear scans of `N` elements each perform an `O(log N)` binary search on `tails`, plus an `O(N)` final peak scan.",
        spaceExplanation:
          "Stores `lis`, `lds`, and `tails` arrays of length `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Phase-Tracked Recursive Enumeration",
          optimized: "Bidirectional Patience-Sorting LIS + LDS",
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
          bruteForce: "Directly enforces the increasing-then-decreasing rule.",
          optimized: "Optimal `O(N log N)` complexity; effortlessly supports purely monotonic cases.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential time on large arrays.",
          optimized: "Requires 3 separate passes (`lis`, `lds`, peak max) rather than 1 pass.",
        },
      ],
      preferableReason:
        "Decomposing the array at every potential peak via two `O(N log N)` patience-sorting passes drops runtime from exponential to `O(N log N)`.",
      tradeoffNote:
        "If a problem variant forbids purely increasing/decreasing sequences, simply filter for `lis[i] > 1 && lds[i] > 1` in the final peak loop.",
    },
    takeaways: {
      keyConcept:
        "Any bitonic subsequence splits at its peak index `i` into an LIS ending at `i` and an LDS starting at `i`.",
      algorithmicPattern: "Bidirectional LIS (Prefix + Suffix Combination)",
      commonMistakes: [
        "Forgetting to subtract `1` in `lis[i] + lds[i] - 1`, double-counting the peak element `arr[i]`.",
        "Incorrectly requiring `lis[i] > 1 && lds[i] > 1` when the problem statement explicitly allows purely strictly increasing or strictly decreasing sequences.",
      ],
      edgeCases: [
        "Purely increasing `[1, 2, 3, 4]` or purely decreasing `[4, 3, 2, 1]`: valid bitonic sequence of length `4`.",
        "All equal elements `[7, 7, 7]`: strictly monotonic condition limits length to `1`.",
      ],
      interviewTips: [
        "Always clarify with the interviewer whether purely increasing or purely decreasing sequences count as bitonic—some platforms (like GFG's Mountain Subsequence variant) require both halves to have length >= 2.",
        "Show that `O(N^2)` DP works easily for `N <= 10^3`, and upgrading the two LIS passes to binary search gives `O(N log N)` for free.",
      ],
      relatedProblemIds: [
        "longest-increasing-subsequence",
        "print-longest-increasing-subsequence",
        "number-of-longest-increasing-subsequences",
      ],
    },
  },
  {
    id: "number-of-longest-increasing-subsequences",
    sequenceNumber: 419,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--lis-dp",
    topicTitle: "LIS",
    title: "Number of Longest Increasing Subsequences",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Advanced Range Data Structures", "Arrays"],
    patternTags: ["LIS / Sequence DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/number-of-longest-increasing-subsequences",
      leetcodeUrl: "https://leetcode.com/problems/number-of-longest-increasing-subsequence/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, return the total number of distinct-index Longest Increasing Subsequences (LIS) present in `nums`.",
      inputFormat: "An integer array `nums`.",
      outputFormat:
        "Return an integer denoting how many strictly increasing subsequences achieve the maximum possible length.",
      constraints: [
        "1 <= nums.length <= 10^3",
        "-10^6 <= nums[i] <= 10^6",
      ],
      examples: [
        {
          input: "nums = [1, 3, 5, 4, 7]",
          output: "2",
          explanation:
            "The maximum LIS length is 4, achieved by two subsequences: [1, 3, 5, 7] and [1, 3, 4, 7].",
        },
        {
          input: "nums = [2, 2, 2, 2, 2]",
          output: "5",
          explanation:
            "All elements are identical, so the maximum strictly increasing length is 1, and each of the 5 elements forms one LIS.",
        },
      ],
      starterSignatureNote:
        "C++: `int numberOfLIS(vector<int> nums)` | Java: `public int numberOfLIS(int[] nums)`.",
    },
    bruteForce: {
      label: "Exhaustive Backtracking Counting Maximum-Length Paths",
      intuition: {
        thinking:
          "Every valid strictly increasing subsequence corresponds to a path of indices; enumerating all such paths lets us track the longest length seen and count how many times it occurs.",
        coreIdea:
          "Run a recursive DFS `(idx, hasLast, lastVal, curLen)` that tries picking `nums[idx]` (when `nums[idx] > lastVal`) and skipping `nums[idx]`. At `idx == n`, if `curLen > maxLen`, reset `maxLen = curLen, count = 1`; else if `curLen == maxLen`, increment `count`.",
        whyItWorks:
          "Every distinct index selection yielding a strictly increasing subsequence reaches the base case exactly once, so counting base-case hits at `maxLen` produces the exact total.",
      },
      visual: {
        title: "All Increasing Subsequences on [1, 3, 5, 4, 7]",
        caption: "Two distinct index paths achieve maximum length 4: (0,1,2,4) and (0,1,3,4).",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 200, y: 26, label: "1", sub: "idx=0", highlight: "accent" },
            { id: "n3", x: 200, y: 80, label: "3", sub: "idx=1", highlight: "accent" },
            { id: "n5", x: 115, y: 138, label: "5", sub: "idx=2", highlight: "success" },
            { id: "n4", x: 285, y: 138, label: "4", sub: "idx=3", highlight: "success" },
            { id: "n7a", x: 115, y: 194, label: "7", sub: "len=4 (#1)", highlight: "success" },
            { id: "n7b", x: 285, y: 194, label: "7", sub: "len=4 (#2)", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n3", highlight: true },
            { from: "n3", to: "n5", highlight: true },
            { from: "n3", to: "n4", highlight: true },
            { from: "n5", to: "n7a", highlight: true },
            { from: "n4", to: "n7b", highlight: true },
          ],
        },
        components: [
          {
            label: "Path Length Accumulator",
            desc: "Tracks `curLen` along each valid strictly increasing index chain.",
          },
          {
            label: "Global Best & Counter",
            desc: "Resets `count = 1` on new `maxLen`, and adds `1` whenever `curLen == maxLen`.",
          },
        ],
        walkthroughSteps: [
          "Branch through `1 -> 3`: from `3`, picking `5` then `7` hits `curLen = 4`, setting `maxLen = 4, count = 1`.",
          "Skipping `5` and picking `4` then `7` hits `curLen = 4 == maxLen`, incrementing `count = 2`.",
          "All remaining shorter subsequences are ignored, returning `2`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `maxLen = 0` and `count = 0`.",
          "Define `dfs(idx, hasLast, lastVal, curLen)`: at `idx == n`, ignore `curLen == 0`; if `curLen > maxLen` set `maxLen = curLen, count = 1`; else if `curLen == maxLen` increment `count`.",
          "If `!hasLast || nums[idx] > lastVal`, recurse picking `nums[idx]` (`curLen + 1`).",
          "Recurse skipping `nums[idx]` (`curLen`).",
          "Return `count`.",
        ],
        pseudocode: `function numberOfLIS(nums):
    maxLen = 0; count = 0
    dfs(0, false, 0, 0)
    return count`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int idx, bool hasLast, int lastVal, int curLen,
             const vector<int>& nums, int& maxLen, int& count) {
        if (idx == static_cast<int>(nums.size())) {
            if (curLen == 0) return;
            if (curLen > maxLen) {
                maxLen = curLen;
                count = 1;
            } else if (curLen == maxLen) {
                ++count;
            }
            return;
        }
        if (!hasLast || nums[idx] > lastVal) {
            dfs(idx + 1, true, nums[idx], curLen + 1, nums, maxLen, count);
        }
        dfs(idx + 1, hasLast, lastVal, curLen, nums, maxLen, count);
    }

public:
    int numberOfLIS(vector<int> nums) {
        int maxLen = 0, count = 0;
        dfs(0, false, 0, 0, nums, maxLen, count);
        return count;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int maxLen = 0;
    private int count = 0;

    private void dfs(int idx, boolean hasLast, int lastVal, int curLen, int[] nums) {
        if (idx == nums.length) {
            if (curLen == 0) return;
            if (curLen > maxLen) {
                maxLen = curLen;
                count = 1;
            } else if (curLen == maxLen) {
                count++;
            }
            return;
        }
        if (!hasLast || nums[idx] > lastVal) {
            dfs(idx + 1, true, nums[idx], curLen + 1, nums);
        }
        dfs(idx + 1, hasLast, lastVal, curLen, nums);
    }

    public int numberOfLIS(int[] nums) {
        maxLen = 0;
        count = 0;
        dfs(0, false, 0, 0, nums);
        return count;
    }
}`,
        lineByLineNotes: [
          "Resetting `maxLen = 0` and `count = 0` inside `numberOfLIS` ensures the Java `Solution` instance stays stateless across multiple test calls.",
          "Ignoring `curLen == 0` skips the empty subsequence at the base case.",
        ],
        equivalenceNote:
          "Both C++ and Java traverse the exact same subset decision tree and accumulate `maxLen` and `count` identically.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Worst-case strictly increasing arrays explore all `2^N` subsequences.",
        spaceExplanation:
          "Recursion depth is bounded by `N`.",
      },
    },
    optimized: {
      label: "Dual-Array DP (Length + Way Count per Ending Index)",
      intuition: {
        thinking:
          "Extending `nums[j]` to `nums[i]` might discover a strictly longer sequence OR another distinct way to reach the exact same optimal length at `i`.",
        coreIdea:
          "Maintain two arrays of size `n` initialized to `1`: `dp[i]` (length of LIS ending at `i`) and `cnt[i]` (number of LISs of length `dp[i]` ending at `i`). For each `j < i` with `nums[j] < nums[i]`: if `dp[j] + 1 > dp[i]`, inherit `dp[i] = dp[j] + 1` and `cnt[i] = cnt[j]`; else if `dp[j] + 1 == dp[i]`, accumulate `cnt[i] += cnt[j]`. Finally sum `cnt[i]` for all `i` with `dp[i] == maxLen`.",
        whyItWorks:
          "Every LIS ending at `i` of length `L > 1` is uniquely formed by appending `nums[i]` to an LIS of length `L - 1` ending at some `j < i` with `nums[j] < nums[i]`. Summing `cnt[j]` over all optimal predecessors avoids double counting.",
        bruteForceBottleneck:
          "Re-enumerates identical prefixes exponentially instead of aggregating path counts at each ending index.",
        eliminatedWork:
          "Collapses all paths of equal length ending at index `j` into a single integer `cnt[j]`.",
        techniqueUsed: "LIS DP with Path-Count Accumulation",
        comparisonWithBruteForce:
          "Improves time from `O(2^N)` to `O(N^2)` using `O(N)` space.",
      },
      visual: {
        title: "Length & Count DP Tables on [1, 3, 5, 4, 7]",
        caption: "At index 4 (value 7), both index 2 (5) and index 3 (4) tie at length 3 + 1 = 4, summing cnt[2] + cnt[3] = 2.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0:1", value: "len=1, cnt=1", highlight: "accent" },
            { index: "1:3", value: "len=2, cnt=1", highlight: "accent" },
            { index: "2:5", value: "len=3, cnt=1", highlight: "warn" },
            { index: "3:4", value: "len=3, cnt=1", highlight: "warn" },
            { index: "4:7", value: "len=4, cnt=2", highlight: "success" },
          ],
          pointers: [
            { label: "maxLen=4, sum=2", cellIndex: 4, color: "success" },
          ],
          bracket: { from: 0, to: 4, label: "5 and 4 both feed 7 with len=4" },
        },
        components: [
          {
            label: "Length Array `dp[i]`",
            desc: "Tracks longest increasing subsequence ending at index `i` (`[1, 2, 3, 3, 4]`).",
          },
          {
            label: "Count Array `cnt[i]`",
            desc: "Resets to `cnt[j]` on strict length improvement and adds `cnt[j]` on equal-length ties.",
          },
        ],
        walkthroughSteps: [
          "Initialize `dp` and `cnt` to `1` for all indices `0..4`.",
          "Indices `2` (`5`) and `3` (`4`) both extend `1 -> 3` to reach `dp = 3, cnt = 1`.",
          "At index `4` (`7`), `j = 2` sets `dp[4] = 4, cnt[4] = 1`; then `j = 3` ties `dp[3] + 1 == 4`, adding `cnt[3] = 1` so `cnt[4] = 2`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `dp[i] = 1` and `cnt[i] = 1` for `0 <= i < n`, and `maxLen = 1`.",
          "For `i` from `0` to `n - 1`, loop `j` from `0` to `i - 1`: if `nums[j] < nums[i]`, check `dp[j] + 1` against `dp[i]`.",
          "If `dp[j] + 1 > dp[i]`, set `dp[i] = dp[j] + 1` and `cnt[i] = cnt[j]`; else if `dp[j] + 1 == dp[i]`, add `cnt[j]` to `cnt[i]`.",
          "Update `maxLen = max(maxLen, dp[i])`.",
          "Sum `cnt[i]` across all `i` where `dp[i] == maxLen` and return the sum.",
        ],
        pseudocode: `function numberOfLIS(nums):
    n = length(nums)
    dp = array(n, 1); cnt = array(n, 1); maxLen = 1
    for i from 0 to n - 1:
        for j from 0 to i - 1:
            if nums[j] < nums[i]:
                if dp[j] + 1 > dp[i]:
                    dp[i] = dp[j] + 1
                    cnt[i] = cnt[j]
                else if dp[j] + 1 == dp[i]:
                    cnt[i] += cnt[j]
        maxLen = max(maxLen, dp[i])
    total = 0
    for i from 0 to n - 1:
        if dp[i] == maxLen: total += cnt[i]
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int numberOfLIS(vector<int> nums) {
        int n = static_cast<int>(nums.size());
        if (n == 0) return 0;

        vector<int> dp(n, 1);
        vector<int> cnt(n, 1);
        int maxLen = 1;

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < i; ++j) {
                if (nums[j] < nums[i]) {
                    if (dp[j] + 1 > dp[i]) {
                        dp[i] = dp[j] + 1;
                        cnt[i] = cnt[j];
                    } else if (dp[j] + 1 == dp[i]) {
                        cnt[i] += cnt[j];
                    }
                }
            }
            maxLen = max(maxLen, dp[i]);
        }

        int total = 0;
        for (int i = 0; i < n; ++i) {
            if (dp[i] == maxLen) {
                total += cnt[i];
            }
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int numberOfLIS(int[] nums) {
        int n = nums.length;
        if (n == 0) return 0;

        int[] dp = new int[n];
        int[] cnt = new int[n];
        Arrays.fill(dp, 1);
        Arrays.fill(cnt, 1);
        int maxLen = 1;

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i]) {
                    if (dp[j] + 1 > dp[i]) {
                        dp[i] = dp[j] + 1;
                        cnt[i] = cnt[j];
                    } else if (dp[j] + 1 == dp[i]) {
                        cnt[i] += cnt[j];
                    }
                }
            }
            maxLen = Math.max(maxLen, dp[i]);
        }

        int total = 0;
        for (int i = 0; i < n; i++) {
            if (dp[i] == maxLen) {
                total += cnt[i];
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "When `dp[j] + 1 > dp[i]`, `cnt[i]` is overwritten with `cnt[j]` rather than incremented, discarding counts from shorter paths.",
          "The final sum collects `cnt[i]` from every ending index that achieves `maxLen`, not just the last index.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical `O(N^2)` dual-array DP and sum counts at `maxLen`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Nested loops check `N * (N - 1) / 2` pairs `(j, i)`, followed by one `O(N)` summation pass.",
        spaceExplanation:
          "Uses two arrays `dp` and `cnt` of length `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Backtracking Over All Increasing Subsequences",
          optimized: "Dual-Array DP (`dp[i]` + `cnt[i]`)",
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
          bruteForce: "No DP state transition logic required.",
          optimized: "Simple, fast for `N <= 10^3`, and avoids complex range trees.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup even for small `N >= 25`.",
          optimized: "Quadratic in `N`; very large `N` (e.g., `10^5`) requires coordinate compression + Fenwick/Segment Tree.",
        },
      ],
      preferableReason:
        "Tracking both optimal length and path count per ending index solves `N <= 10^3` cleanly in `O(N^2)` time and `O(N)` space.",
      tradeoffNote:
        "If `N` scaled up to `10^5`, a Fenwick Tree or Segment Tree storing `(maxLen, count)` pairs by coordinate-compressed value achieves `O(N log N)` time.",
    },
    takeaways: {
      keyConcept:
        "Separating length (`dp[i]`) from multiplicity (`cnt[i]`) lets us inherit counts on strict improvements and accumulate counts on ties.",
      algorithmicPattern: "LIS DP + Path Multiplicity Counting",
      commonMistakes: [
        "Returning `cnt[maxIdx]` for only a single ending index instead of summing `cnt[i]` over ALL indices where `dp[i] == maxLen`.",
        "Using `<=` instead of `<` in `nums[j] < nums[i]`, which wrongly treats non-decreasing duplicates as strictly increasing.",
      ],
      edgeCases: [
        "All elements equal (`[2, 2, 2, 2, 2]`): `maxLen = 1`, returns `n = 5`.",
        "Strictly decreasing array (`[5, 4, 3]`): `maxLen = 1`, returns `3`.",
      ],
      interviewTips: [
        "Walk through `[1, 3, 5, 4, 7]` to demonstrate both branches of the DP transition (`>` resets `cnt[i]`, `==` adds to `cnt[i]`).",
        "Mention the `O(N log N)` Fenwick/Segment Tree optimization with `(len, count)` monoids as a follow-up.",
      ],
      relatedProblemIds: [
        "longest-increasing-subsequence",
        "print-longest-increasing-subsequence",
        "longest-bitonic-subsequence",
      ],
    },
  },
  {
    id: "longest-common-subsequence",
    sequenceNumber: 420,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Longest common subsequence",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Strings"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-common-subsequence",
      leetcodeUrl: "https://leetcode.com/problems/longest-common-subsequence/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/longest-common-subsequence",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two lowercase strings `str1` and `str2`, return the length of their longest common subsequence—a sequence appearing in the same relative order (not necessarily contiguous) in both strings.",
      inputFormat: "Two strings `str1` and `str2`.",
      outputFormat:
        "Return an integer equal to the length of the longest common subsequence.",
      constraints: [
        "1 <= str1.length, str2.length <= 10^3",
        "str1 and str2 consist of lowercase English letters",
      ],
      examples: [
        {
          input: 'str1 = "bdefg", str2 = "bfg"',
          output: "3",
          explanation:
            'The longest common subsequence is "bfg", which has length 3.',
        },
        {
          input: 'str1 = "mnop", str2 = "mnq"',
          output: "2",
          explanation:
            'The longest common subsequence is "mn", which has length 2.',
        },
      ],
      starterSignatureNote:
        "C++: `int lcs(string str1, string str2)` | Java: `public int lcs(String str1, String str2)`.",
    },
    bruteForce: {
      label: "Pure Recursion on Suffix Indices",
      intuition: {
        thinking:
          "Compare the two strings character by character from index `(0, 0)`. Whenever characters match, we greedily include them in the common subsequence; otherwise we must skip one character from either string.",
        coreIdea:
          "Define `solve(i, j)` as the LCS of `str1[i..]` and `str2[j..]`. If `str1[i] == str2[j]`, return `1 + solve(i + 1, j + 1)`; otherwise return `max(solve(i + 1, j), solve(i, j + 1))`.",
        whyItWorks:
          "When `str1[i] == str2[j]`, matching them cannot hurt optimality because any common subsequence using one of them later could instead match them immediately. When they differ, at least one cannot participate at this front position.",
      },
      visual: {
        title: 'Recursion Tree on str1 = "bdefg", str2 = "bfg"',
        caption: "Matching 'b', 'f', 'g' adds +1 each; mismatches split into two recursive subproblems.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 220,
          nodes: [
            { id: "r00", x: 200, y: 26, label: "(0,0): b==b", sub: "+1", highlight: "success" },
            { id: "r11", x: 200, y: 80, label: "(1,1): d!=f", sub: "split", highlight: "accent" },
            { id: "r21", x: 105, y: 140, label: "(2,1): e!=f", sub: "skip e", highlight: "success" },
            { id: "r12", x: 295, y: 140, label: "(1,2): d!=g", sub: "misses f", highlight: "warn" },
            { id: "r31", x: 105, y: 196, label: "(3,1): f==f -> g==g", sub: "+2 (total 3)", highlight: "success" },
          ],
          edges: [
            { from: "r00", to: "r11", highlight: true },
            { from: "r11", to: "r21", label: "i+1", highlight: true },
            { from: "r11", to: "r12", label: "j+1", dashed: true },
            { from: "r21", to: "r31", highlight: true },
          ],
        },
        components: [
          {
            label: "Match Transition",
            desc: "When `str1[i] == str2[j]`, advances both pointers simultaneously (`1 + solve(i+1, j+1)`).",
          },
          {
            label: "Mismatch Split",
            desc: "Explores `solve(i+1, j)` and `solve(i, j+1)` to drop the non-matching character from either string.",
          },
        ],
        walkthroughSteps: [
          'At `(0, 0)`, `b == b` contributes `1` and moves to `(1, 1)`.',
          'At `(1, 1)`, `d != f` branches into `(2, 1)` and `(1, 2)`.',
          'From `(2, 1)`, skipping `e` reaches `(3, 1)` where `f == f` and `g == g` add `2`, yielding `1 + 2 = 3`.',
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(i, j)`: if `i == n` or `j == m`, return `0`.",
          "If `str1[i] == str2[j]`, return `1 + solve(i + 1, j + 1)`.",
          "Otherwise return `max(solve(i + 1, j), solve(i, j + 1))`.",
          "Invoke `solve(0, 0)`.",
        ],
        pseudocode: `function solve(i, j):
    if i == len(str1) or j == len(str2): return 0
    if str1[i] == str2[j]:
        return 1 + solve(i + 1, j + 1)
    return max(solve(i + 1, j), solve(i, j + 1))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
private:
    int solve(int i, int j, const string& s1, const string& s2) {
        if (i == static_cast<int>(s1.size()) || j == static_cast<int>(s2.size())) {
            return 0;
        }
        if (s1[i] == s2[j]) {
            return 1 + solve(i + 1, j + 1, s1, s2);
        }
        return max(solve(i + 1, j, s1, s2), solve(i, j + 1, s1, s2));
    }

public:
    int lcs(string str1, string str2) {
        return solve(0, 0, str1, str2);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int i, int j, String s1, String s2) {
        if (i == s1.length() || j == s2.length()) {
            return 0;
        }
        if (s1.charAt(i) == s2.charAt(j)) {
            return 1 + solve(i + 1, j + 1, s1, s2);
        }
        return Math.max(solve(i + 1, j, s1, s2), solve(i, j + 1, s1, s2));
    }

    public int lcs(String str1, String str2) {
        return solve(0, 0, str1, str2);
    }
}`,
        lineByLineNotes: [
          "Passing strings by `const string&` in C++ avoids copying substrings on each recursive call.",
          "Base case `i == n || j == m` returns `0` because an empty suffix has no common characters.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical top-down suffix recurrence without memoization.",
      },
      complexity: {
        time: "O(2^(N + M))",
        space: "O(N + M)",
        timeExplanation:
          "Every mismatch splits into two recursive calls until one string is exhausted, leading to exponential recomputation of identical `(i, j)` pairs.",
        spaceExplanation:
          "Maximum recursion call stack depth is `N + M`.",
      },
    },
    optimized: {
      label: "Space-Optimized 1D Tabulation DP",
      intuition: {
        thinking:
          "There are only `N * M` distinct `(i, j)` subproblems, and computing row `i` in a bottom-up DP table only ever reads row `i - 1`.",
        coreIdea:
          "Ensure the shorter string is used for columns (`O(min(N, M))` space). Maintain a 1D row `dp[0..m]` plus a scalar `prevDiag` holding `dp_prev[j - 1]`. For each character `str1[i - 1]`, scan `j = 1 .. m`: if `str1[i - 1] == str2[j - 1]`, set `dp[j] = 1 + prevDiag`; else set `dp[j] = max(dp[j], dp[j - 1])`.",
        whyItWorks:
          "Before updating `dp[j]`, its value equals `dp[i - 1][j]` (needed as `prevDiag` for `j + 1`), while `dp[j - 1]` already holds `dp[i][j - 1]`. Thus a single 1D array reproduces the full 2D DP table.",
        bruteForceBottleneck:
          "Exponentially recalculates overlapping `(i, j)` states.",
        eliminatedWork:
          "Caches every prefix pair `(i, j)` exactly once and compresses the `N x M` matrix down to a single 1D array of length `min(N, M) + 1`.",
        techniqueUsed: "1D Rolling-Array String DP",
        comparisonWithBruteForce:
          "Reduces time from `O(2^(N+M))` to `O(N * M)` and stack/heap memory to `O(min(N, M))`.",
      },
      visual: {
        title: '2D LCS DP Table on str1 = "bdefg", str2 = "bfg"',
        caption: "Diagonal +1 steps mark character matches ('b', 'f', 'g'), ending at dp[5][3] = 3.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ['""', "b", "d", "e", "f", "g"],
          colHeaders: ['""', "b", "f", "g"],
          cells: [
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "0" }, { value: "1", highlight: "success" }, { value: "1" }, { value: "1" }],
            [{ value: "0" }, { value: "1" }, { value: "1" }, { value: "1" }],
            [{ value: "0" }, { value: "1" }, { value: "1" }, { value: "1" }],
            [{ value: "0" }, { value: "1" }, { value: "2", highlight: "success" }, { value: "2" }],
            [{ value: "0" }, { value: "1" }, { value: "2" }, { value: "3", highlight: "success" }],
          ],
          footnote: "1D rolling array tracks one row at a time plus prevDiag.",
        },
        components: [
          {
            label: "1D DP Row `dp[0..m]`",
            desc: "Stores `LCS(str1[0..i-1], str2[0..j-1])` at the end of outer iteration `i`.",
          },
          {
            label: "Diagonal Carry `prevDiag`",
            desc: "Saves `dp[j]` before overwriting so `j + 1` can read the upper-left diagonal `dp[i-1][j]`.",
          },
        ],
        walkthroughSteps: [
          'Swap if needed so `str2` is the shorter string (`"bfg"`, length 3), allocating `dp` of size 4.',
          'Row `b`: matches `b` (`dp[1] = 1`), propagating `1` across `f` and `g`.',
          'Rows `d`, `e` preserve `[0, 1, 1, 1]`; row `f` bumps `dp[2] = 2`; row `g` bumps `dp[3] = 3`.',
        ],
      },
      algorithm: {
        steps: [
          "If `str1.length() < str2.length()`, swap them so `m = str2.length()` is `min(N, M)`.",
          "Create `dp` of size `m + 1` initialized to `0`.",
          "For `i = 1 .. n`: set `prevDiag = 0`.",
          "For `j = 1 .. m`: save `temp = dp[j]`; if `str1[i - 1] == str2[j - 1]`, set `dp[j] = 1 + prevDiag`; else set `dp[j] = max(dp[j], dp[j - 1])`; update `prevDiag = temp`.",
          "Return `dp[m]`.",
        ],
        pseudocode: `function lcs(str1, str2):
    if len(str1) < len(str2): swap(str1, str2)
    dp = array(len(str2) + 1, 0)
    for i from 1 to len(str1):
        prevDiag = 0
        for j from 1 to len(str2):
            temp = dp[j]
            if str1[i - 1] == str2[j - 1]:
                dp[j] = 1 + prevDiag
            else:
                dp[j] = max(dp[j], dp[j - 1])
            prevDiag = temp
    return dp[len(str2)]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int lcs(string str1, string str2) {
        if (str1.size() < str2.size()) {
            swap(str1, str2);
        }
        int n = static_cast<int>(str1.size());
        int m = static_cast<int>(str2.size());
        vector<int> dp(m + 1, 0);

        for (int i = 1; i <= n; ++i) {
            int prevDiag = 0;
            for (int j = 1; j <= m; ++j) {
                int temp = dp[j];
                if (str1[i - 1] == str2[j - 1]) {
                    dp[j] = 1 + prevDiag;
                } else {
                    dp[j] = max(dp[j], dp[j - 1]);
                }
                prevDiag = temp;
            }
        }
        return dp[m];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int lcs(String str1, String str2) {
        if (str1.length() < str2.length()) {
            String tmp = str1;
            str1 = str2;
            str2 = tmp;
        }
        int n = str1.length();
        int m = str2.length();
        int[] dp = new int[m + 1];

        for (int i = 1; i <= n; i++) {
            int prevDiag = 0;
            for (int j = 1; j <= m; j++) {
                int temp = dp[j];
                if (str1.charAt(i - 1) == str2.charAt(j - 1)) {
                    dp[j] = 1 + prevDiag;
                } else {
                    dp[j] = Math.max(dp[j], dp[j - 1]);
                }
                prevDiag = temp;
            }
        }
        return dp[m];
    }
}`,
        lineByLineNotes: [
          "Swapping `str1` and `str2` when `str1.length() < str2.length()` guarantees `O(min(N, M))` space since LCS is symmetric.",
          "`temp` preserves `dp[i - 1][j]` before `dp[j]` is overwritten for row `i`.",
        ],
        equivalenceNote:
          "Both C++ and Java compress the LCS table to `min(N, M) + 1` elements using identical `prevDiag` updates.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(min(N, M))",
        timeExplanation:
          "Nested loops execute `N * M` constant-time character comparisons and updates.",
        spaceExplanation:
          "Only a single 1D array of size `min(N, M) + 1` is allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Suffix Recursion",
          optimized: "Space-Optimized 1D Tabulation DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^(N + M))",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + M)",
          optimized: "O(min(N, M))",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly encodes match/mismatch choices.",
          optimized: "Optimal quadratic time with minimal linear memory footprint.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Intractable for strings longer than ~20 characters.",
          optimized: "Cannot reconstruct the actual subsequence string without keeping the full `O(N * M)` table.",
        },
      ],
      preferableReason:
        "1D Tabulation solves `N, M <= 10^3` in under a millisecond while keeping auxiliary space to `O(min(N, M))`.",
      tradeoffNote:
        "If the caller also needs the LCS string itself (not just its length), keep the 2D `O(N * M)` table or use Hirschberg's divide-and-conquer algorithm for `O(min(N, M))` space reconstruction.",
    },
    takeaways: {
      keyConcept:
        "Two-string subsequence problems reduce cleanly to `(i, j)` prefix states comparing matching diagonal extensions vs single-string skips.",
      algorithmicPattern: "Two-String Prefix DP (1D Space Compression)",
      commonMistakes: [
        "Forgetting to save `dp[j]` into `prevDiag` before overwriting `dp[j]`, which corrupts the diagonal transition `1 + dp[i-1][j-1]`.",
        "Confusing subsequence (non-contiguous) with substring (contiguous), where mismatch resets length to `0` instead of taking `max`.",
      ],
      edgeCases: [
        "No common characters (`\"abc\"`, `\"xyz\"`): returns `0`.",
        "Identical strings (`\"abc\"`, `\"abc\"`): returns `n`.",
      ],
      interviewTips: [
        "Show the progression from recursion -> 2D memoization -> 2D tabulation -> 1D rolling array with `prevDiag`.",
        "Mention that LCS is the core building block for Edit Distance, LPS, Shortest Common Supersequence, and Min Insertions/Deletions.",
      ],
      relatedProblemIds: [
        "longest-common-substring",
        "longest-palindromic-subsequence",
        "shortest-common-supersequence",
      ],
    },
  },
  {
    id: "longest-common-substring",
    sequenceNumber: 421,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Longest common substring",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Strings"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-common-substring",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two lowercase strings `str1` and `str2`, find the length of their longest common substring (a contiguous block of characters present in both strings).",
      inputFormat: "Two lowercase strings `str1` and `str2`.",
      outputFormat:
        "Return an integer denoting the maximum length of any contiguous substring shared by `str1` and `str2`.",
      constraints: [
        "1 <= str1.length, str2.length <= 10^3",
        "str1 and str2 consist of lowercase English letters",
      ],
      examples: [
        {
          input: 'str1 = "abcde", str2 = "abfce"',
          output: "2",
          explanation:
            'The longest common contiguous substring is "ab" of length 2.',
        },
        {
          input: 'str1 = "abcdxyz", str2 = "xyzabcd"',
          output: "4",
          explanation:
            'The longest common contiguous substring is "abcd" of length 4.',
        },
      ],
      starterSignatureNote:
        "C++: `int longestCommonSubstr(string str1, string str2)` | Java: `public int longestCommonSubstr(String str1, String str2)`.",
    },
    bruteForce: {
      label: "All Starting Pair Extension Scan",
      intuition: {
        thinking:
          "Any common substring starts at some index `i` in `str1` and some index `j` in `str2` and continues until the characters diverge or either string ends.",
        coreIdea:
          "Try every pair `(i, j)` with `0 <= i < n` and `0 <= j < m`. While `i + k < n`, `j + k < m`, and `str1[i + k] == str2[j + k]`, increment `k`. Track the maximum `k` observed.",
        whyItWorks:
          "Every common substring is uniquely determined by its starting pair `(i, j)` and maximal matching length `k`, so checking all `(i, j)` guarantees finding the longest one.",
      },
      visual: {
        title: 'Pairwise Extension on str1 = "abcde", str2 = "abfce"',
        caption: "Starting at (0, 0) matches 'a', 'b' before diverging at 'c' vs 'f'.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0:a", value: "match (k=1)", highlight: "success" },
            { index: "1:b", value: "match (k=2)", highlight: "success" },
            { index: "2:c", value: "c != f (stop)", highlight: "warn" },
            { index: "3:d", value: "d != c" },
            { index: "4:e", value: "e == e (k=1)", highlight: "accent" },
          ],
          pointers: [
            { label: "Best len=2", cellIndex: 1, color: "success" },
          ],
          bracket: { from: 0, to: 1, label: 'Longest Common Substring "ab"' },
        },
        components: [
          {
            label: "Anchor Pair `(i, j)`",
            desc: "Tests every alignment offset between `str1` and `str2`.",
          },
          {
            label: "Contiguous Extension `k`",
            desc: "Advances `k` strictly while `str1[i + k] == str2[j + k]`.",
          },
        ],
        walkthroughSteps: [
          'Align `(i=0, j=0)`: `a == a`, `b == b`, `c != f` -> length `2`.',
          'Check `(i=4, j=4)`: `e == e` -> length `1`; all other pairs yield `0` or `1`.',
          'Return global maximum `2`.',
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = 0`.",
          "For `i` from `0` to `n - 1` and `j` from `0` to `m - 1`: set `k = 0`.",
          "While `i + k < n && j + k < m && str1[i + k] == str2[j + k]`, increment `k`.",
          "Update `best = max(best, k)` and return `best`.",
        ],
        pseudocode: `function longestCommonSubstr(str1, str2):
    best = 0
    for i from 0 to len(str1) - 1:
        for j from 0 to len(str2) - 1:
            k = 0
            while i + k < len(str1) and j + k < len(str2) and str1[i + k] == str2[j + k]:
                k += 1
            best = max(best, k)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
public:
    int longestCommonSubstr(string str1, string str2) {
        int n = static_cast<int>(str1.size());
        int m = static_cast<int>(str2.size());
        int best = 0;

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < m; ++j) {
                int k = 0;
                while (i + k < n && j + k < m && str1[i + k] == str2[j + k]) {
                    ++k;
                }
                best = max(best, k);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestCommonSubstr(String str1, String str2) {
        int n = str1.length();
        int m = str2.length();
        int best = 0;

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                int k = 0;
                while (i + k < n && j + k < m && str1.charAt(i + k) == str2.charAt(j + k)) {
                    k++;
                }
                best = Math.max(best, k);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Unlike subsequence matching, any mismatch immediately terminates the `while` loop because substrings must be contiguous.",
          "Requires zero extra array or heap memory beyond loop counters.",
        ],
        equivalenceNote:
          "Both C++ and Java test all `(i, j)` alignments and extend contiguous matches identically.",
      },
      complexity: {
        time: "O(N * M * min(N, M))",
        space: "O(1)",
        timeExplanation:
          "Each of the `N * M` starting pairs can scan up to `min(N, M)` matching characters (e.g., all `'a'` strings), giving `O(N * M * min(N, M))` worst-case time.",
        spaceExplanation:
          "Uses only scalar loop variables.",
      },
    },
    optimized: {
      label: "Space-Optimized 1D Tabulation DP",
      intuition: {
        thinking:
          "In the brute-force extension scan, whenever `(i, j)` matches a chain of length `k`, `(i + 1, j + 1)` re-scans the suffix of length `k - 1` from scratch.",
        coreIdea:
          "Define `dp[i][j]` as the length of the longest common suffix ending at `str1[i - 1]` and `str2[j - 1]`. If `str1[i - 1] == str2[j - 1]`, `dp[i][j] = 1 + dp[i - 1][j - 1]`; otherwise `dp[i][j] = 0`. Compress to a 1D array `dp[0..m]` by iterating `j` from `m` down to `1` so `dp[j - 1]` still holds the previous row's value.",
        whyItWorks:
          "Because a common substring cannot skip characters, `dp[i][j]` depends exclusively on the single upper-left cell `dp[i - 1][j - 1]`. Iterating `j` right-to-left updates `dp` cleanly in place, and tracking `max(ans, dp[j])` captures the longest substring ending anywhere.",
        bruteForceBottleneck:
          "Re-compares identical matching runs across overlapping `(i + t, j + t)` alignments, up to `O(N * M * min(N, M))` time.",
        eliminatedWork:
          "Extends every prior match in `O(1)` using `1 + dp[j - 1]` instead of a nested `while` scan.",
        techniqueUsed: "1D Reverse-Inner-Loop Suffix DP",
        comparisonWithBruteForce:
          "Eliminates the `min(N, M)` inner factor, dropping runtime to `O(N * M)` with `O(min(N, M))` space.",
      },
      visual: {
        title: 'DP Suffix Matrix on str1 = "abcde", str2 = "abfce"',
        caption: "Mismatches reset cells to 0; matches increment diagonally, peaking at 2.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ['""', "a", "b", "c", "d", "e"],
          colHeaders: ['""', "a", "b", "f", "c", "e"],
          cells: [
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "0" }, { value: "1", highlight: "success" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "0" }, { value: "0" }, { value: "2", highlight: "success" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "1", highlight: "warn" }, { value: "0" }],
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "1", highlight: "warn" }],
          ],
          footnote: "1D dp[] updates j = m..1 so dp[j-1] is always from the previous row.",
        },
        components: [
          {
            label: "1D Suffix Array `dp[0..m]`",
            desc: "Stores length of common substring ending at current `i` and `j`.",
          },
          {
            label: "Reverse Column Loop",
            desc: "Scanning `j` from `m` down to `1` keeps `dp[j - 1]` untouched from row `i - 1`.",
          },
        ],
        walkthroughSteps: [
          'Swap if `str1.length() < str2.length()` and allocate `dp` of size `m + 1`.',
          'Row `a` sets `dp[1] = 1`; row `b` reads `dp[1]` (`1`) and sets `dp[2] = 2`, updating `ans = 2`.',
          'Subsequent rows reset mismatched positions to `0` (`c` sets `dp[4] = 1`, `e` sets `dp[5] = 1`), leaving `ans = 2`.',
        ],
      },
      algorithm: {
        steps: [
          "Swap `str1` and `str2` if `str1.length() < str2.length()` to minimize space.",
          "Initialize `dp` of size `m + 1` to `0` and `ans = 0`.",
          "For `i` from `1` to `n` and `j` from `m` down to `1`:",
          "If `str1[i - 1] == str2[j - 1]`, set `dp[j] = 1 + dp[j - 1]` and `ans = max(ans, dp[j])`; else set `dp[j] = 0`.",
          "Return `ans`.",
        ],
        pseudocode: `function longestCommonSubstr(str1, str2):
    if len(str1) < len(str2): swap(str1, str2)
    dp = array(len(str2) + 1, 0); ans = 0
    for i from 1 to len(str1):
        for j from len(str2) down to 1:
            if str1[i - 1] == str2[j - 1]:
                dp[j] = 1 + dp[j - 1]
                ans = max(ans, dp[j])
            else:
                dp[j] = 0
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int longestCommonSubstr(string str1, string str2) {
        if (str1.size() < str2.size()) {
            swap(str1, str2);
        }
        int n = static_cast<int>(str1.size());
        int m = static_cast<int>(str2.size());
        vector<int> dp(m + 1, 0);
        int ans = 0;

        for (int i = 1; i <= n; ++i) {
            // Reverse j preserves dp[j - 1] from the previous row i - 1
            for (int j = m; j >= 1; --j) {
                if (str1[i - 1] == str2[j - 1]) {
                    dp[j] = 1 + dp[j - 1];
                    ans = max(ans, dp[j]);
                } else {
                    dp[j] = 0;
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestCommonSubstr(String str1, String str2) {
        if (str1.length() < str2.length()) {
            String tmp = str1;
            str1 = str2;
            str2 = tmp;
        }
        int n = str1.length();
        int m = str2.length();
        int[] dp = new int[m + 1];
        int ans = 0;

        for (int i = 1; i <= n; i++) {
            // Reverse j keeps dp[j - 1] as previous row value without a temp variable
            for (int j = m; j >= 1; j--) {
                if (str1.charAt(i - 1) == str2.charAt(j - 1)) {
                    dp[j] = 1 + dp[j - 1];
                    ans = Math.max(ans, dp[j]);
                } else {
                    dp[j] = 0;
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Iterating `j` backward from `m` to `1` avoids needing a `prevDiag` temporary variable because `dp[j - 1]` is untouched for row `i`.",
          "Explicitly setting `dp[j] = 0` on mismatch is crucial so stale lengths from row `i - 1` do not bleed into row `i`.",
        ],
        equivalenceNote:
          "Both C++ and Java update the 1D DP array in reverse column order and track the global maximum substring length.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(min(N, M))",
        timeExplanation:
          "Nested loops perform `N * M` constant-time character comparisons and DP updates.",
        spaceExplanation:
          "Allocates only a single 1D array of size `min(N, M) + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "All Alignment Extension Scan",
          optimized: "Space-Optimized 1D Reverse-Loop DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * M * min(N, M))",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(min(N, M))",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero extra array allocation; fast when mismatches occur immediately.",
          optimized: "Guaranteed `O(N * M)` even on long repetitive strings like `'aaa...a'`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades to cubic time on strings with many repeated characters.",
          optimized: "Requires `O(min(N, M))` DP memory (and Suffix Automaton / Binary Search + Rolling Hash would be needed for `O(N + M)`).",
        },
      ],
      preferableReason:
        "1D Tabulation guarantees `O(N * M)` worst-case runtime (crucial when strings contain long repeated blocks) with only `O(min(N, M))` memory.",
      tradeoffNote:
        "For `N, M <= 10^5`, binary search on substring length with Rolling Hash achieves `O((N + M) log min(N, M))`, or a Suffix Automaton achieves `O(N + M)`.",
    },
    takeaways: {
      keyConcept:
        "Unlike LCS, longest common substring resets `dp[i][j]` to `0` on mismatches and takes the global maximum across all `(i, j)` cells.",
      algorithmicPattern: "Contiguous Substring DP (1D Reverse Loop)",
      commonMistakes: [
        "Returning `dp[m]` at the end instead of tracking `ans = max(ans, dp[j])` across all cells (the longest common substring rarely ends at the very last characters).",
        "Iterating `j` left-to-right in a 1D array without saving `prevDiag`, which reads `dp[i][j - 1]` instead of `dp[i - 1][j - 1]`.",
      ],
      edgeCases: [
        "Disjoint alphabets (`\"abcdef\"`, `\"ghijkl\"`): `ans` stays `0`.",
        "Repeated characters (`\"aaaa\"`, `\"aaa\"`): `ans = 3`.",
      ],
      interviewTips: [
        "Explicitly contrast the LCS recurrence (`max(up, left)` on mismatch, return `dp[n][m]`) with Longest Common Substring (`0` on mismatch, return global max).",
        "Mention Binary Search + Rolling Hash or Suffix Automaton if asked how to beat `O(N * M)`.",
      ],
      relatedProblemIds: [
        "longest-common-subsequence",
        "longest-palindromic-subsequence",
        "edit-distance",
      ],
    },
  },
  {
    id: "longest-palindromic-subsequence",
    sequenceNumber: 422,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Longest palindromic subsequence",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Strings"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-palindromic-subsequence",
      leetcodeUrl: "https://leetcode.com/problems/longest-palindromic-subsequence/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/longest-palindromic-subsequence",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s`, return the length of the longest subsequence of `s` that reads the same forwards and backwards.",
      inputFormat: "A string `s`.",
      outputFormat:
        "Return an integer representing the maximum length of a palindromic subsequence in `s`.",
      constraints: [
        "1 <= s.length <= 1000",
      ],
      examples: [
        {
          input: 's = "eeeme"',
          output: "4",
          explanation:
            'Deleting "m" yields the palindromic subsequence "eeee" of length 4.',
        },
        {
          input: 's = "annb"',
          output: "2",
          explanation:
            'The longest palindromic subsequence is "nn", which has length 2.',
        },
      ],
      starterSignatureNote:
        "C++: `int longestPalinSubseq(string s)` | Java: `public int longestPalinSubseq(String s)`.",
    },
    bruteForce: {
      label: "Two-Pointer Interval Recursion",
      intuition: {
        thinking:
          "Compare the outermost characters `s[l]` and `s[r]` of the current substring `s[l..r]`. Matching endpoints wrap around the inner palindrome; mismatched endpoints mean at least one endpoint must be deleted.",
        coreIdea:
          "Define `solve(l, r)`: return `0` if `l > r` and `1` if `l == r`. If `s[l] == s[r]`, return `2 + solve(l + 1, r - 1)`; otherwise return `max(solve(l + 1, r), solve(l, r - 1))`.",
        whyItWorks:
          "Matching `s[l]` and `s[r]` whenever they are equal is always optimal because any palindrome inside `s[l+1..r-1]` can be safely extended on both ends by `s[l]` and `s[r]`.",
      },
      visual: {
        title: 'Interval Recursion Tree on s = "eeeme"',
        caption: "Matching endpoints peel off 2 characters at a time; mismatches drop either l or r.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 215,
          nodes: [
            { id: "r04", x: 200, y: 26, label: "(0,4): e==e", sub: "+2", highlight: "success" },
            { id: "r13", x: 200, y: 84, label: "(1,3): e!=m", sub: "split", highlight: "accent" },
            { id: "r12", x: 110, y: 142, label: "(1,2): e==e", sub: "+2 -> 4", highlight: "success" },
            { id: "r23", x: 290, y: 142, label: "(2,3): e!=m", sub: "len 1", highlight: "warn" },
            { id: "r21", x: 110, y: 196, label: "(2,1): base=0", sub: "total=4", highlight: "success" },
          ],
          edges: [
            { from: "r04", to: "r13", highlight: true },
            { from: "r13", to: "r12", label: "r-1", highlight: true },
            { from: "r13", to: "r23", label: "l+1", dashed: true },
            { from: "r12", to: "r21", highlight: true },
          ],
        },
        components: [
          {
            label: "Endpoint Match (`s[l] == s[r]`)",
            desc: "Contributes `2` and shrinks interval inward to `(l + 1, r - 1)`.",
          },
          {
            label: "Endpoint Mismatch",
            desc: "Branches into dropping `s[l]` or dropping `s[r]` and takes the larger palindrome.",
          },
        ],
        walkthroughSteps: [
          'Call `solve(0, 4)` on `"eeeme"`: `s[0] == s[4]` (`e`), adding `2` and recursing to `(1, 3)` (`"eem"`).',
          'At `(1, 3)`, `e != m` splits into `solve(2, 3)` (yields `1`) and `solve(1, 2)` (`e == e`, adds `2`).',
          'Base `(2, 1)` returns `0`, giving `2 + 2 = 4`.',
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(l, r)`: if `l > r` return `0`; if `l == r` return `1`.",
          "If `s[l] == s[r]`, return `2 + solve(l + 1, r - 1)`.",
          "Otherwise return `max(solve(l + 1, r), solve(l, r - 1))`.",
          "Call `solve(0, n - 1)`.",
        ],
        pseudocode: `function solve(l, r):
    if l > r: return 0
    if l == r: return 1
    if s[l] == s[r]: return 2 + solve(l + 1, r - 1)
    return max(solve(l + 1, r), solve(l, r - 1))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
private:
    int solve(int l, int r, const string& s) {
        if (l > r) return 0;
        if (l == r) return 1;
        if (s[l] == s[r]) {
            return 2 + solve(l + 1, r - 1, s);
        }
        return max(solve(l + 1, r, s), solve(l, r - 1, s));
    }

public:
    int longestPalinSubseq(string s) {
        return solve(0, static_cast<int>(s.size()) - 1, s);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int l, int r, String s) {
        if (l > r) return 0;
        if (l == r) return 1;
        if (s.charAt(l) == s.charAt(r)) {
            return 2 + solve(l + 1, r - 1, s);
        }
        return Math.max(solve(l + 1, r, s), solve(l, r - 1, s));
    }

    public int longestPalinSubseq(String s) {
        return solve(0, s.length() - 1, s);
    }
}`,
        lineByLineNotes: [
          "`l == r` returns `1` because every single character is trivially a palindrome of length 1.",
          "Passing `s` by `const string&` in C++ keeps recursive frames lightweight.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical unmemoized two-pointer interval recurrence.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Every mismatch splits into two recursive calls of length `len - 1`, exploring up to `O(2^N)` states.",
        spaceExplanation:
          "Maximum recursion depth is `N`.",
      },
    },
    optimized: {
      label: "1D Rolling-Array Interval DP",
      intuition: {
        thinking:
          "Notice that `LPS(s)` is also equal to `LCS(s, reverse(s))`, or equivalently we can compute `dp[l][r]` bottom-up from `l = n - 1` down to `0` using only a single 1D row `dp[r]` plus `prevDiag` (`dp[l + 1][r - 1]`).",
        coreIdea:
          "Maintain `dp[0..n-1]` initialized to `0`. Iterate `l` from `n - 1` down to `0`: set `dp[l] = 1` and `prevDiag = 0` (`dp[l + 1][l]`). For `r = l + 1 .. n - 1`: save `temp = dp[r]`; if `s[l] == s[r]`, set `dp[r] = 2 + prevDiag`; else set `dp[r] = max(dp[r], dp[r - 1])`; update `prevDiag = temp`.",
        whyItWorks:
          "At step `(l, r)`, `dp[r]` before update holds `dp[l + 1][r]`, `dp[r - 1]` already holds `dp[l][r - 1]`, and `prevDiag` holds `dp[l + 1][r - 1]`. Thus a 1D array computes the entire upper triangle of the interval DP table.",
        bruteForceBottleneck:
          "Recomputes identical `(l, r)` intervals exponentially many times.",
        eliminatedWork:
          "Evaluates each of the `N * (N + 1) / 2` substrings once and avoids allocating an `O(N^2)` matrix or reversing `s`.",
        techniqueUsed: "1D Space-Compressed Interval DP",
        comparisonWithBruteForce:
          "Reduces time from `O(2^N)` to `O(N^2)` while keeping memory at `O(N)`.",
      },
      visual: {
        title: 'Interval DP Table for s = "eeeme"',
        caption: "Bottom-up l = 4..0 fills upper triangle; dp[0][4] reaches 4.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["l=0(e)", "l=1(e)", "l=2(e)", "l=3(m)", "l=4(e)"],
          colHeaders: ["r=0(e)", "r=1(e)", "r=2(e)", "r=3(m)", "r=4(e)"],
          cells: [
            [{ value: "1" }, { value: "2" }, { value: "3" }, { value: "3" }, { value: "4", highlight: "success" }],
            [{ value: "0" }, { value: "1" }, { value: "2", highlight: "accent" }, { value: "2" }, { value: "3" }],
            [{ value: "0" }, { value: "0" }, { value: "1" }, { value: "1" }, { value: "2" }],
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "1" }, { value: "1" }],
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "1" }],
          ],
          footnote: "1D array compresses row l+1 into row l in-place with prevDiag.",
        },
        components: [
          {
            label: "1D Right-Endpoint Array `dp[r]`",
            desc: "Stores `LPS(s[l..r])` at the end of outer iteration `l`.",
          },
          {
            label: "Inner Diagonal `prevDiag`",
            desc: "Carries `dp[l + 1][r - 1]` needed when `s[l] == s[r]`.",
          },
        ],
        walkthroughSteps: [
          'At `l = 4`, `dp[4] = 1`. At `l = 3`, `m != e` gives `dp[4] = 1`.',
          'At `l = 1`, `s[1] == s[2]` sets `dp[2] = 2`, while `m` keeps `dp[3] = 2` and `e == e` raises `dp[4] = 3`.',
          'At `l = 0`, `s[0] == s[4]` reads `prevDiag = dp[1][3] = 2`, computing `dp[4] = 2 + 2 = 4`.',
        ],
      },
      algorithm: {
        steps: [
          "Initialize `dp` of size `n` to `0`.",
          "Iterate `l` from `n - 1` down to `0`: set `dp[l] = 1` and `prevDiag = 0`.",
          "For `r` from `l + 1` to `n - 1`: store `temp = dp[r]`.",
          "If `s[l] == s[r]`, set `dp[r] = 2 + prevDiag`; else set `dp[r] = max(dp[r], dp[r - 1])`. Set `prevDiag = temp`.",
          "Return `dp[n - 1]`.",
        ],
        pseudocode: `function longestPalinSubseq(s):
    n = len(s)
    dp = array(n, 0)
    for l from n - 1 down to 0:
        dp[l] = 1
        prevDiag = 0
        for r from l + 1 to n - 1:
            temp = dp[r]
            if s[l] == s[r]: dp[r] = 2 + prevDiag
            else: dp[r] = max(dp[r], dp[r - 1])
            prevDiag = temp
    return dp[n - 1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int longestPalinSubseq(string s) {
        int n = static_cast<int>(s.size());
        if (n == 0) return 0;
        vector<int> dp(n, 0);

        for (int l = n - 1; l >= 0; --l) {
            dp[l] = 1;
            int prevDiag = 0; // Represents dp[l + 1][l] == 0
            for (int r = l + 1; r < n; ++r) {
                int temp = dp[r];
                if (s[l] == s[r]) {
                    dp[r] = 2 + prevDiag;
                } else {
                    dp[r] = max(dp[r], dp[r - 1]);
                }
                prevDiag = temp;
            }
        }
        return dp[n - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestPalinSubseq(String s) {
        int n = s.length();
        if (n == 0) return 0;
        int[] dp = new int[n];

        for (int l = n - 1; l >= 0; l--) {
            dp[l] = 1;
            int prevDiag = 0; // dp[l + 1][l] == 0
            for (int r = l + 1; r < n; r++) {
                int temp = dp[r];
                if (s.charAt(l) == s.charAt(r)) {
                    dp[r] = 2 + prevDiag;
                } else {
                    dp[r] = Math.max(dp[r], dp[r - 1]);
                }
                prevDiag = temp;
            }
        }
        return dp[n - 1];
    }
}`,
        lineByLineNotes: [
          "Setting `prevDiag = 0` at the start of each `l` handles adjacent equal pairs (`r = l + 1`) cleanly, giving `2 + 0 = 2`.",
          "Notice that only the upper triangle (`r >= l`) is ever needed, halving constant factors compared to `LCS(s, reverse(s))`.",
        ],
        equivalenceNote:
          "Both C++ and Java compute the identical 1D interval DP bottom-up from `l = n - 1` down to `0`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Evaluates `N * (N - 1) / 2` substring intervals `(l, r)` in `O(1)` each.",
        spaceExplanation:
          "Uses only a single 1D array `dp` of length `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Two-Pointer Interval Recursion",
          optimized: "1D Rolling-Array Interval DP",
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
          bruteForce: "Intuitive recursive palindrome peeling.",
          optimized: "Quadratic time in `O(N)` space without needing to reverse `s` or allocate an `N x N` table.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Re-solves overlapping substrings exponentially.",
          optimized: "Requires storing the 2D table if reconstructing the actual palindromic subsequence.",
        },
      ],
      preferableReason:
        "1D Interval DP executes only `N(N-1)/2` transitions in `O(N)` space, making it both faster and half the work of `LCS(s, reverse(s))`.",
      tradeoffNote:
        "`LCS(s, reverse(s))` is a great conceptual reduction to reuse an existing LCS function, while direct 1D interval DP saves allocating a reversed string and cuts the inner loop in half.",
    },
    takeaways: {
      keyConcept:
        "The longest palindromic subsequence of `s` equals both `LCS(s, reverse(s))` and the standard two-endpoint interval DP on `s[l..r]`.",
      algorithmicPattern: "Interval DP / LCS Reduction",
      commonMistakes: [
        "Forgetting to reset `prevDiag = 0` on each outer `l` iteration, which corrupts length-2 matching pairs (`r = l + 1`).",
        "Returning `max(dp)` instead of `dp[n - 1]` (or forgetting `dp[l] = 1` for single-character intervals).",
      ],
      edgeCases: [
        "Single character `\"s\"`: returns `1`.",
        "Already a palindrome `\"racecar\"`: returns `n`.",
      ],
      interviewTips: [
        "Explain both the `LCS(s, reverse(s))` reduction and the direct `dp[l][r]` interval recurrence—showing the 1D compression with `prevDiag` impresses interviewers.",
        "Point out that `n - LPS(s)` immediately solves Minimum Insertions (or Deletions) to Make a String Palindrome.",
      ],
      relatedProblemIds: [
        "longest-common-subsequence",
        "minimum-insertions-to-make-string-palindrome",
        "count-palindromic-subsequences",
      ],
    },
  },
  {
    id: "minimum-insertions-to-make-string-palindrome",
    sequenceNumber: 423,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Minimum insertions to make string palindrome",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Strings"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/minimum-insertions-to-make-string-palindrome",
      leetcodeUrl: "https://leetcode.com/problems/minimum-insertion-steps-to-make-a-string-palindrome/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a lowercase English string `s`, return the minimum number of character insertions at arbitrary positions needed to transform `s` into a palindrome.",
      inputFormat: "A lowercase English string `s`.",
      outputFormat:
        "Return an integer equal to the minimum number of insertions required.",
      constraints: [
        "1 <= s.length <= 1000",
        "s consists of only lowercase English letters",
      ],
      examples: [
        {
          input: 's = "abcaa"',
          output: "2",
          explanation:
            'Keeping the palindromic subsequence "aca" (or "aaa") of length 3 leaves 2 unmatched characters ("b" and "a"/"c") requiring 2 mirrored insertions, e.g., "abcacba".',
        },
        {
          input: 's = "ba"',
          output: "1",
          explanation:
            'Inserting "a" at the front produces the palindrome "aba" in 1 insertion.',
        },
      ],
      starterSignatureNote:
        "C++: `int minInsertion(string s)` | Java: `public int minInsertion(String s)`.",
    },
    bruteForce: {
      label: "Two-Pointer Interval Recursion",
      intuition: {
        thinking:
          "To make `s[l..r]` a palindrome, look at its two ends `s[l]` and `s[r]`. If they already match, they need zero insertions and we just fix `s[l+1..r-1]`. If they differ, we must insert a twin for either `s[l]` at the right end or `s[r]` at the left end.",
        coreIdea:
          "Define `solve(l, r)` as the minimum insertions for `s[l..r]`. Base case `l >= r` returns `0`. If `s[l] == s[r]`, return `solve(l + 1, r - 1)`; otherwise return `1 + min(solve(l + 1, r), solve(l, r - 1))`.",
        whyItWorks:
          "Pairing matching outer characters minimizes work, and branching on the two single-character insertions when `s[l] != s[r]` explores every optimal palindrome construction.",
      },
      visual: {
        title: 'Insertion Branching on s = "abcaa"',
        caption: "Matching endpoints shrink inward for free; mismatches add +1 and test both sides.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 215,
          nodes: [
            { id: "n04", x: 200, y: 26, label: "(0,4): a==a", sub: "+0", highlight: "success" },
            { id: "n13", x: 200, y: 84, label: "(1,3): b!=a", sub: "+1", highlight: "accent" },
            { id: "n23", x: 110, y: 144, label: "(2,3): c!=a", sub: "+1 -> 2", highlight: "success" },
            { id: "n12", x: 290, y: 144, label: "(1,2): b!=c", sub: "+1 -> 2", highlight: "warn" },
            { id: "n33", x: 110, y: 196, label: "(3,3): 0", sub: "min = 2", highlight: "success" },
          ],
          edges: [
            { from: "n04", to: "n13", highlight: true },
            { from: "n13", to: "n23", label: "ins b", highlight: true },
            { from: "n13", to: "n12", label: "ins a", dashed: true },
            { from: "n23", to: "n33", highlight: true },
          ],
        },
        components: [
          {
            label: "Free Match Step",
            desc: "When `s[l] == s[r]`, no insertion is needed; recurse directly to `(l + 1, r - 1)`.",
          },
          {
            label: "Mirrored Insertion Branch",
            desc: "Adds `1` insertion and takes `min` over fixing `s[l+1..r]` or `s[l..r-1]`.",
          },
        ],
        walkthroughSteps: [
          'At `(0, 4)`, `a == a` costs `0` and moves to `(1, 3)` (`"bca"`).',
          'At `(1, 3)`, `b != a` tries inserting `b` (cost `1 + solve(2, 3)`) vs inserting `a` (cost `1 + solve(1, 2)`).',
          'Both `(2, 3)` and `(1, 2)` require `1` more insertion (`c` or `b`), returning `2`.',
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(l, r)`: if `l >= r`, return `0`.",
          "If `s[l] == s[r]`, return `solve(l + 1, r - 1)`.",
          "Otherwise return `1 + min(solve(l + 1, r), solve(l, r - 1))`.",
          "Return `solve(0, n - 1)`.",
        ],
        pseudocode: `function solve(l, r):
    if l >= r: return 0
    if s[l] == s[r]: return solve(l + 1, r - 1)
    return 1 + min(solve(l + 1, r), solve(l, r - 1))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
private:
    int solve(int l, int r, const string& s) {
        if (l >= r) return 0;
        if (s[l] == s[r]) {
            return solve(l + 1, r - 1, s);
        }
        return 1 + min(solve(l + 1, r, s), solve(l, r - 1, s));
    }

public:
    int minInsertion(string s) {
        return solve(0, static_cast<int>(s.size()) - 1, s);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int l, int r, String s) {
        if (l >= r) return 0;
        if (s.charAt(l) == s.charAt(r)) {
            return solve(l + 1, r - 1, s);
        }
        return 1 + Math.min(solve(l + 1, r, s), solve(l, r - 1, s));
    }

    public int minInsertion(String s) {
        return solve(0, s.length() - 1, s);
    }
}`,
        lineByLineNotes: [
          "Base case `l >= r` returns `0` because empty and single-character strings are already palindromes.",
          "Recursion depth never exceeds `N` because each call shrinks `r - l` by at least 1.",
        ],
        equivalenceNote:
          "Both C++ and Java implement the identical unmemoized two-endpoint palindrome insertion recurrence.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Each mismatch branches into two subproblems of length `len - 1`, generating up to `O(2^N)` calls.",
        spaceExplanation:
          "Recursion stack depth is at most `N`.",
      },
    },
    optimized: {
      label: "1D Rolling-Array DP via Longest Palindromic Subsequence (n - LPS)",
      intuition: {
        thinking:
          "To minimize insertions, keep the largest possible existing palindromic subsequence untouched and insert a mirror copy for every remaining character.",
        coreIdea:
          "Compute `lps = LPS(s)` using a space-optimized 1D interval DP array `dp[0..n-1]` (identical to Longest Palindromic Subsequence), and return `n - lps`.",
        whyItWorks:
          "Any palindrome formed by inserting `k` characters into `s` has length `n + k`, and deleting those `k` inserted characters leaves an existing palindromic subsequence of `s` of length at least `n - k`. Conversely, inserting a mirror character for each of the `n - LPS(s)` characters outside the LPS yields a valid palindrome.",
        bruteForceBottleneck:
          "Exponentially re-evaluates overlapping `(l, r)` substring intervals.",
        eliminatedWork:
          "Caches every interval `(l, r)` in bottom-up order and compresses the DP table to a single `O(N)` array.",
        techniqueUsed: "1D Interval DP (Complement of Longest Palindromic Subsequence)",
        comparisonWithBruteForce:
          "Reduces runtime from `O(2^N)` to `O(N^2)` in `O(N)` auxiliary space.",
      },
      visual: {
        title: 'LPS Complement DP on s = "abcaa" (n = 5)',
        caption: "Longest palindromic subsequence has length 3 ('aca'/'aaa'), so min insertions = 5 - 3 = 2.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["l=0(a)", "l=1(b)", "l=2(c)", "l=3(a)", "l=4(a)"],
          colHeaders: ["r=0(a)", "r=1(b)", "r=2(c)", "r=3(a)", "r=4(a)"],
          cells: [
            [{ value: "1" }, { value: "1" }, { value: "1" }, { value: "3" }, { value: "3", highlight: "success" }],
            [{ value: "0" }, { value: "1" }, { value: "1" }, { value: "1" }, { value: "2" }],
            [{ value: "0" }, { value: "0" }, { value: "1" }, { value: "1" }, { value: "2" }],
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "1" }, { value: "2" }],
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "1" }],
          ],
          footnote: "LPS = dp[0][4] = 3 => minInsertion = 5 - 3 = 2.",
        },
        components: [
          {
            label: "1D LPS Array `dp[r]`",
            desc: "Computes `LPS(s[0..n-1])` in-place from `l = n - 1` down to `0`.",
          },
          {
            label: "Complement Formula `n - dp[n - 1]`",
            desc: "Counts the exact characters not preserved in the longest palindromic backbone.",
          },
        ],
        walkthroughSteps: [
          'Fill `dp` bottom-up: `"aa"` at `(3, 4)` gives `2`; `"abca"` at `(0, 3)` matches `a == a` for `2 + 1 = 3`.',
          'At `l = 0, r = 4`, `s[0] == s[4]` (`a`) yields `max` / `2 + dp[1][3] = 3`.',
          'Return `n - dp[n - 1] = 5 - 3 = 2`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `n = s.length()`. Initialize `dp` of size `n` to `0`.",
          "Iterate `l` from `n - 1` down to `0`: set `dp[l] = 1` and `prevDiag = 0`.",
          "For `r` from `l + 1` to `n - 1`: save `temp = dp[r]`; if `s[l] == s[r]`, `dp[r] = 2 + prevDiag`; else `dp[r] = max(dp[r], dp[r - 1])`; set `prevDiag = temp`.",
          "Return `n - dp[n - 1]`.",
        ],
        pseudocode: `function minInsertion(s):
    n = len(s)
    dp = array(n, 0)
    for l from n - 1 down to 0:
        dp[l] = 1; prevDiag = 0
        for r from l + 1 to n - 1:
            temp = dp[r]
            if s[l] == s[r]: dp[r] = 2 + prevDiag
            else: dp[r] = max(dp[r], dp[r - 1])
            prevDiag = temp
    return n - dp[n - 1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int minInsertion(string s) {
        int n = static_cast<int>(s.size());
        if (n <= 1) return 0;
        vector<int> dp(n, 0);

        for (int l = n - 1; l >= 0; --l) {
            dp[l] = 1;
            int prevDiag = 0;
            for (int r = l + 1; r < n; ++r) {
                int temp = dp[r];
                if (s[l] == s[r]) {
                    dp[r] = 2 + prevDiag;
                } else {
                    dp[r] = max(dp[r], dp[r - 1]);
                }
                prevDiag = temp;
            }
        }
        return n - dp[n - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int minInsertion(String s) {
        int n = s.length();
        if (n <= 1) return 0;
        int[] dp = new int[n];

        for (int l = n - 1; l >= 0; l--) {
            dp[l] = 1;
            int prevDiag = 0;
            for (int r = l + 1; r < n; r++) {
                int temp = dp[r];
                if (s.charAt(l) == s.charAt(r)) {
                    dp[r] = 2 + prevDiag;
                } else {
                    dp[r] = Math.max(dp[r], dp[r - 1]);
                }
                prevDiag = temp;
            }
        }
        return n - dp[n - 1];
    }
}`,
        lineByLineNotes: [
          "Early return `n <= 1 ? 0` immediately handles single-character and empty strings.",
          "Computing `LPS(s)` directly via 1D interval DP avoids allocating a reversed string and full 2D matrix.",
        ],
        equivalenceNote:
          "Both C++ and Java compute the exact same 1D LPS table and subtract `dp[n - 1]` from `n`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "The nested `l` and `r` loops run `N * (N - 1) / 2` constant-time operations.",
        spaceExplanation:
          "Allocates only a single 1D array `dp` of length `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Two-Pointer Insertion Recursion",
          optimized: "1D Rolling-Array DP (`n - LPS(s)`)",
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
          bruteForce: "Models character insertions directly.",
          optimized: "Optimal quadratic time and linear memory; unifies insertion and deletion palindrome problems.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential runtime for `N > 25`.",
          optimized: "Does not directly output the resulting palindrome string without keeping the DP table.",
        },
      ],
      preferableReason:
        "Using `n - LPS(s)` with 1D Interval DP solves `N <= 1000` in `O(N^2)` time and `O(N)` space.",
      tradeoffNote:
        "Direct 1D DP on `minInsertions[l..r]` gives the exact same `O(N^2)` time and `O(N)` space; `n - LPS(s)` highlights the structural duality between minimum insertions and minimum deletions.",
    },
    takeaways: {
      keyConcept:
        "Minimum insertions (and equally minimum deletions) to make a string palindromic equals `n - LPS(s)`.",
      algorithmicPattern: "Interval DP / Palindrome Complement (`n - LPS`)",
      commonMistakes: [
        "Returning `LPS(s)` instead of `n - LPS(s)`.",
        "Trying greedy two-pointer matching from the outside without branching on mismatches (fails on inputs like `\"abcda\"` where skipping `'d'` vs `'b'/'c'` differs).",
      ],
      edgeCases: [
        "Already a palindrome (`\"madam\"`): `LPS = n`, returns `0`.",
        "All distinct characters (`\"abcd\"`): `LPS = 1`, returns `n - 1 = 3`.",
      ],
      interviewTips: [
        "Prove why minimum insertions == minimum deletions == `n - LPS(s)` in two sentences.",
        "Note that you can reconstruct the augmented palindrome by backtracking on the 2D table if a follow-up asks for the string itself.",
      ],
      relatedProblemIds: [
        "longest-palindromic-subsequence",
        "minimum-insertions-or-deletions-to-convert-string-a-to-b",
        "edit-distance",
      ],
    },
  },
  {
    id: "minimum-insertions-or-deletions-to-convert-string-a-to-b",
    sequenceNumber: 424,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Minimum insertions or deletions to convert string A to B",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Strings"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/minimum-insertions-or-deletions-to-convert-string-a-to-b",
      leetcodeUrl: "https://leetcode.com/problems/delete-operation-for-two-strings/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two strings `str1` and `str2`, return the minimum total number of single-character insertions and deletions needed to transform `str1` into `str2`.",
      inputFormat: "Two strings `str1` and `str2`.",
      outputFormat:
        "Return an integer equal to the minimum number of insertions plus deletions required.",
      constraints: [
        "1 <= str1.length, str2.length <= 1000",
      ],
      examples: [
        {
          input: 'str1 = "kitten", str2 = "sitting"',
          output: "5",
          explanation:
            'The LCS is "ittn" (length 4). Deleting 2 characters ("k", "e") from "kitten" and inserting 3 characters ("s", "i", "g") yields "sitting" in 2 + 3 = 5 operations.',
        },
        {
          input: 'str1 = "flaw", str2 = "lawn"',
          output: "2",
          explanation:
            'The LCS is "law" (length 3). Delete "f" (1) and insert "n" (1) for a total of 2 operations.',
        },
      ],
      starterSignatureNote:
        "C++: `int minOperations(string str1, string str2)` | Java: `public int minOperations(String str1, String str2)`.",
    },
    bruteForce: {
      label: "Recursive Insert/Delete Operation Search",
      intuition: {
        thinking:
          "Without replacement operations, whenever `str1[i]` and `str2[j]` match we advance both pointers for free; otherwise we either delete `str1[i]` (cost 1, advance `i`) or insert `str2[j]` before `str1[i]` (cost 1, advance `j`).",
        coreIdea:
          "Define `solve(i, j)` as the min operations to convert `str1[i..]` into `str2[j..]`. Base cases: if `i == n` return `m - j` (insert remaining `str2`); if `j == m` return `n - i` (delete remaining `str1`). If `str1[i] == str2[j]`, return `solve(i + 1, j + 1)`; else return `1 + min(solve(i + 1, j), solve(i, j + 1))`.",
        whyItWorks:
          "Directly simulates every valid sequence of insertions and deletions from left to right and picks the shortest sequence.",
      },
      visual: {
        title: 'Insert/Delete Recursion on "flaw" -> "lawn"',
        caption: "Deleting 'f' aligns \"law\", then inserting 'n' completes \"lawn\" in 2 operations.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 205,
          nodes: [
            { id: "n00", x: 200, y: 26, label: "(0,0): f!=l", sub: "+1", highlight: "accent" },
            { id: "n10", x: 110, y: 88, label: "(1,0): l==l,a==a,w==w", sub: "del f", highlight: "success" },
            { id: "n01", x: 290, y: 88, label: "(0,1): f!=a", sub: "ins l (longer)", highlight: "warn" },
            { id: "n43", x: 110, y: 162, label: "(4,3): base m-j=1", sub: "ins n -> total 2", highlight: "success" },
          ],
          edges: [
            { from: "n00", to: "n10", label: "delete f", highlight: true },
            { from: "n00", to: "n01", label: "insert l", dashed: true },
            { from: "n10", to: "n43", label: "match law", highlight: true },
          ],
        },
        components: [
          {
            label: "Remaining-Tail Base Case",
            desc: "When one string ends, all leftover characters in the other string must be inserted or deleted (`m - j` or `n - i`).",
          },
          {
            label: "Delete vs Insert Branch",
            desc: "Compares deleting `str1[i]` (`i + 1`) against inserting `str2[j]` (`j + 1`) on mismatch.",
          },
        ],
        walkthroughSteps: [
          'At `(0, 0)` (`f != l`), branching into `delete f` moves to `(1, 0)`.',
          'Characters `l`, `a`, `w` match for free, advancing to `(4, 3)`.',
          'At `i == 4`, remaining `m - j = 4 - 3 = 1` insertion adds `1`, totaling `2`.',
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(i, j)`: if `i == n` return `m - j`; if `j == m` return `n - i`.",
          "If `str1[i] == str2[j]`, return `solve(i + 1, j + 1)`.",
          "Else return `1 + min(solve(i + 1, j), solve(i, j + 1))`.",
          "Call `solve(0, 0)`.",
        ],
        pseudocode: `function solve(i, j):
    if i == n: return m - j
    if j == m: return n - i
    if str1[i] == str2[j]: return solve(i + 1, j + 1)
    return 1 + min(solve(i + 1, j), solve(i, j + 1))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
private:
    int solve(int i, int j, const string& s1, const string& s2) {
        int n = static_cast<int>(s1.size());
        int m = static_cast<int>(s2.size());
        if (i == n) return m - j;
        if (j == m) return n - i;
        if (s1[i] == s2[j]) {
            return solve(i + 1, j + 1, s1, s2);
        }
        return 1 + min(solve(i + 1, j, s1, s2), solve(i, j + 1, s1, s2));
    }

public:
    int minOperations(string str1, string str2) {
        return solve(0, 0, str1, str2);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int i, int j, String s1, String s2) {
        int n = s1.length();
        int m = s2.length();
        if (i == n) return m - j;
        if (j == m) return n - i;
        if (s1.charAt(i) == s2.charAt(j)) {
            return solve(i + 1, j + 1, s1, s2);
        }
        return 1 + Math.min(solve(i + 1, j, s1, s2), solve(i, j + 1, s1, s2));
    }

    public int minOperations(String str1, String str2) {
        return solve(0, 0, str1, str2);
    }
}`,
        lineByLineNotes: [
          "Notice that there is no replacement branch (`solve(i + 1, j + 1)` on mismatch) because only insertions and deletions are permitted.",
          "Base cases `m - j` and `n - i` cleanly handle exhausting either string.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same insert/delete recursion.",
      },
      complexity: {
        time: "O(2^(N + M))",
        space: "O(N + M)",
        timeExplanation:
          "Mismatches split into two recursive calls until one string is exhausted.",
        spaceExplanation:
          "Recursion stack depth reaches `N + M`.",
      },
    },
    optimized: {
      label: "1D Rolling-Array DP via LCS Formula (`n + m - 2 * LCS`)",
      intuition: {
        thinking:
          "The characters that do NOT need to be deleted from `str1` or inserted from `str2` are precisely a common subsequence kept in order. Maximizing kept characters minimizes total edits.",
        coreIdea:
          "Compute `lcs = LCS(str1, str2)` using a 1D space-optimized DP array of size `min(N, M) + 1`, then return `(n - lcs) + (m - lcs)` = `n + m - 2 * lcs`.",
        whyItWorks:
          "Keeping the longest common subsequence of length `L` requires deleting exactly `n - L` unmatched characters from `str1` and inserting exactly `m - L` missing characters from `str2`. No smaller operation count can preserve more than `L` characters.",
        bruteForceBottleneck:
          "Recomputes overlapping `(i, j)` suffix costs exponentially.",
        eliminatedWork:
          "Computes `LCS(str1, str2)` in a single `O(N * M)` bottom-up pass using `O(min(N, M))` space.",
        techniqueUsed: "1D LCS Reduction (`n + m - 2 * LCS`)",
        comparisonWithBruteForce:
          "Drops time from `O(2^(N+M))` to `O(N * M)` and space to `O(min(N, M))`.",
      },
      visual: {
        title: 'LCS Table for "kitten" (n=6) -> "sitting" (m=7)',
        caption: "LCS(\"kitten\", \"sitting\") = \"ittn\" (length 4), so operations = 6 + 7 - 2*4 = 5.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ['""', "k", "i", "t", "t", "e", "n"],
          colHeaders: ['""', "s", "i", "t", "t", "i", "n", "g"],
          cells: [
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "0" }, { value: "0" }, { value: "1", highlight: "success" }, { value: "1" }, { value: "1" }, { value: "1" }, { value: "1" }, { value: "1" }],
            [{ value: "0" }, { value: "0" }, { value: "1" }, { value: "2", highlight: "success" }, { value: "2" }, { value: "2" }, { value: "2" }, { value: "2" }],
            [{ value: "0" }, { value: "0" }, { value: "1" }, { value: "2" }, { value: "3", highlight: "success" }, { value: "3" }, { value: "3" }, { value: "3" }],
            [{ value: "0" }, { value: "0" }, { value: "1" }, { value: "2" }, { value: "3" }, { value: "3" }, { value: "3" }, { value: "3" }],
            [{ value: "0" }, { value: "0" }, { value: "1" }, { value: "2" }, { value: "3" }, { value: "3" }, { value: "4", highlight: "success" }, { value: "4" }],
          ],
          footnote: "Deletions = 6 - 4 = 2; Insertions = 7 - 4 = 3; Total = 5.",
        },
        components: [
          {
            label: "1D LCS Buffer `dp[0..min(N,M)]`",
            desc: "Computes `LCS(str1, str2)` using `prevDiag` for diagonal match transitions.",
          },
          {
            label: "Algebraic Answer `n + m - 2 * lcs`",
            desc: "Converts preserved subsequence length into exact deletions plus insertions.",
          },
        ],
        walkthroughSteps: [
          'Swap strings if `str1.length() < str2.length()` to keep `dp` sized `min(N, M) + 1`.',
          'Run 1D LCS tabulation to obtain `lcs = 4` (`"ittn"`) for `"kitten"` and `"sitting"`.',
          'Return `6 + 7 - 2 * 4 = 5`.',
        ],
      },
      algorithm: {
        steps: [
          "Store original lengths `n = str1.length()` and `m = str2.length()`.",
          "If `str1.length() < str2.length()`, swap them so `dp` has size `min(n, m) + 1`.",
          "Compute `lcs` via 1D rolling-array DP with `prevDiag`.",
          "Return `n + m - 2 * lcs`.",
        ],
        pseudocode: `function minOperations(str1, str2):
    totalLen = len(str1) + len(str2)
    if len(str1) < len(str2): swap(str1, str2)
    dp = array(len(str2) + 1, 0)
    for i from 1 to len(str1):
        prevDiag = 0
        for j from 1 to len(str2):
            temp = dp[j]
            if str1[i - 1] == str2[j - 1]: dp[j] = 1 + prevDiag
            else: dp[j] = max(dp[j], dp[j - 1])
            prevDiag = temp
    return totalLen - 2 * dp[len(str2)]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int minOperations(string str1, string str2) {
        int totalLen = static_cast<int>(str1.size() + str2.size());
        if (str1.size() < str2.size()) {
            swap(str1, str2);
        }
        int n = static_cast<int>(str1.size());
        int m = static_cast<int>(str2.size());
        vector<int> dp(m + 1, 0);

        for (int i = 1; i <= n; ++i) {
            int prevDiag = 0;
            for (int j = 1; j <= m; ++j) {
                int temp = dp[j];
                if (str1[i - 1] == str2[j - 1]) {
                    dp[j] = 1 + prevDiag;
                } else {
                    dp[j] = max(dp[j], dp[j - 1]);
                }
                prevDiag = temp;
            }
        }
        return totalLen - 2 * dp[m];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int minOperations(String str1, String str2) {
        int totalLen = str1.length() + str2.length();
        if (str1.length() < str2.length()) {
            String tmp = str1;
            str1 = str2;
            str2 = tmp;
        }
        int n = str1.length();
        int m = str2.length();
        int[] dp = new int[m + 1];

        for (int i = 1; i <= n; i++) {
            int prevDiag = 0;
            for (int j = 1; j <= m; j++) {
                int temp = dp[j];
                if (str1.charAt(i - 1) == str2.charAt(j - 1)) {
                    dp[j] = 1 + prevDiag;
                } else {
                    dp[j] = Math.max(dp[j], dp[j - 1]);
                }
                prevDiag = temp;
            }
        }
        return totalLen - 2 * dp[m];
    }
}`,
        lineByLineNotes: [
          "Saving `totalLen = n + m` before swapping keeps the final formula clean and invariant under string swapping.",
          "Notice this exact same formula also solves LeetCode 583 (Delete Operation for Two Strings), where deletions on both strings give `(n - lcs) + (m - lcs)`.",
        ],
        equivalenceNote:
          "Both C++ and Java compute `LCS(str1, str2)` in 1D rolling space and return `n + m - 2 * lcs`.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(min(N, M))",
        timeExplanation:
          "Computes the `N x M` LCS grid in nested loops of `O(1)` updates.",
        spaceExplanation:
          "Allocates only a single 1D DP array of size `min(N, M) + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Insert/Delete Recursion",
          optimized: "1D Rolling-Array LCS Reduction (`n + m - 2*LCS`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^(N + M))",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + M)",
          optimized: "O(min(N, M))",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly tracks insert/delete steps.",
          optimized: "Quadratic runtime with minimal linear space; reuses standard LCS.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup beyond ~20 characters.",
          optimized: "Does not apply directly if character replacement has cost 1 (that requires Edit Distance).",
        },
      ],
      preferableReason:
        "Reducing to `n + m - 2 * LCS` with a 1D rolling array runs in `O(N * M)` time and `O(min(N, M))` space.",
      tradeoffNote:
        "If replacement were also allowed at cost 1 (instead of cost 2 = delete + insert), you must solve Edit Distance directly rather than using `n + m - 2 * LCS`.",
    },
    takeaways: {
      keyConcept:
        "Transforming `str1` to `str2` using only insertions and deletions preserves their Longest Common Subsequence and edits all remaining `n + m - 2 * LCS` characters.",
      algorithmicPattern: "LCS Reduction (`n + m - 2 * LCS`)",
      commonMistakes: [
        "Confusing this problem with Edit Distance (where replacement costs 1 instead of delete + insert costing 2).",
        "Subtracting `LCS` only once (`n + m - LCS`, which is the length of the Shortest Common Supersequence) instead of twice (`n + m - 2 * LCS`).",
      ],
      edgeCases: [
        "Disjoint strings (`\"abcdef\"`, `\"ghijkl\"`): `LCS = 0`, returns `6 + 6 = 12`.",
        "Identical strings (`\"abc\"`, `\"abc\"`): `LCS = 3`, returns `0`.",
      ],
      interviewTips: [
        "Point out the clean symmetry: Delete Operation for Two Strings (delete from both) and Min Insertions/Deletions (edit `str1` into `str2`) have the exact same answer `n + m - 2 * LCS`.",
        "Highlight the relationship with Shortest Common Supersequence length `n + m - LCS`.",
      ],
      relatedProblemIds: [
        "longest-common-subsequence",
        "shortest-common-supersequence",
        "edit-distance",
      ],
    },
  },
  {
    id: "shortest-common-supersequence",
    sequenceNumber: 425,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Shortest common supersequence",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Strings"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/shortest-common-supersequence",
      leetcodeUrl: "https://leetcode.com/problems/shortest-common-supersequence/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two lowercase English strings `str1` and `str2`, construct and return the shortest string that contains both `str1` and `str2` as subsequences. If multiple shortest supersequences exist, return any valid one.",
      inputFormat: "Two lowercase strings `str1` and `str2`.",
      outputFormat:
        "Return a string representing any valid shortest common supersequence of `str1` and `str2`.",
      constraints: [
        "1 <= str1.length, str2.length <= 1000",
        "str1 and str2 consist of lowercase English letters",
      ],
      examples: [
        {
          input: 'str1 = "mno", str2 = "nop"',
          output: '"mnop"',
          explanation:
            'The LCS is "no" (length 2). Merging the two strings around "no" gives "mnop" of length 3 + 3 - 2 = 4.',
        },
        {
          input: 'str1 = "dynamic", str2 = "program"',
          output: '"dynprogramic"',
          explanation:
            'Their LCS is "am" (length 2), so any valid shortest common supersequence has length 7 + 7 - 2 = 12 and contains both strings as subsequences.',
        },
      ],
      starterSignatureNote:
        "C++: `string shortestCommonSupersequence(string str1, string str2)` | Java: `public String shortestCommonSupersequence(String str1, String str2)`.",
    },
    bruteForce: {
      label: "Recursive String Construction",
      intuition: {
        thinking:
          "Walk through `str1[i..]` and `str2[j..]` together. If `str1[i] == str2[j]`, emit that character once and advance both; otherwise either emit `str1[i]` (advancing `i`) or emit `str2[j]` (advancing `j`) and take whichever produces the shorter suffix.",
        coreIdea:
          "Define `solve(i, j)` returning the shortest supersequence of `str1[i..]` and `str2[j..]`. Base cases: return `str2.substr(j)` if `i == n`, or `str1.substr(i)` if `j == m`. On match emit `str1[i] + solve(i + 1, j + 1)`; on mismatch pick the shorter of `str1[i] + solve(i + 1, j)` and `str2[j] + solve(i, j + 1)`.",
        whyItWorks:
          "Explores every possible interleaving of `str1` and `str2` that merges matching characters, returning the minimum-length string.",
      },
      visual: {
        title: 'Recursive Interleaving on str1 = "mno", str2 = "nop"',
        caption: "Emitting 'm' reaches (1, 0) where 'n' and 'o' match, before appending trailing 'p'.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 205,
          nodes: [
            { id: "r00", x: 200, y: 26, label: "(0,0): m!=n", sub: "branch", highlight: "accent" },
            { id: "r10", x: 115, y: 88, label: "(1,0): n==n, o==o", sub: "emit m + no", highlight: "success" },
            { id: "r01", x: 295, y: 88, label: "(0,1): m!=o", sub: "emit n + ...", highlight: "warn" },
            { id: "r32", x: 115, y: 162, label: '(3,2): base "p"', sub: '"mnop" (len 4)', highlight: "success" },
          ],
          edges: [
            { from: "r00", to: "r10", label: "emit m", highlight: true },
            { from: "r00", to: "r01", label: "emit n", dashed: true },
            { from: "r10", to: "r32", label: "match no", highlight: true },
          ],
        },
        components: [
          {
            label: "Matched-Character Merge",
            desc: "Emits `str1[i]` once when `str1[i] == str2[j]` and advances both pointers.",
          },
          {
            label: "Shorter-Branch Selector",
            desc: "Compares string lengths of the two mismatch branches and keeps the shorter supersequence.",
          },
        ],
        walkthroughSteps: [
          'At `(0, 0)`, `m != n` splits into prepending `m` (to `(1, 0)`) vs prepending `n` (to `(0, 1)`).',
          'Along `(1, 0)`, `n == n` and `o == o` merge once, reaching `(3, 2)`.',
          'Base case `i == 3` returns remaining `str2[2..] = "p"`, assembling `"mnop"` (length 4).',
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(i, j)`: if `i == n` return `str2[j..]`; if `j == m` return `str1[i..]`.",
          "If `str1[i] == str2[j]`, return `str1[i] + solve(i + 1, j + 1)`.",
          "Otherwise compute `take1 = str1[i] + solve(i + 1, j)` and `take2 = str2[j] + solve(i, j + 1)`, returning the shorter string.",
          "Call `solve(0, 0)`.",
        ],
        pseudocode: `function solve(i, j):
    if i == n: return str2[j..]
    if j == m: return str1[i..]
    if str1[i] == str2[j]:
        return str1[i] + solve(i + 1, j + 1)
    a = str1[i] + solve(i + 1, j)
    b = str2[j] + solve(i, j + 1)
    return a if len(a) <= len(b) else b`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
private:
    string solve(int i, int j, const string& s1, const string& s2) {
        int n = static_cast<int>(s1.size());
        int m = static_cast<int>(s2.size());
        if (i == n) return s2.substr(j);
        if (j == m) return s1.substr(i);
        if (s1[i] == s2[j]) {
            return s1[i] + solve(i + 1, j + 1, s1, s2);
        }
        string a = s1[i] + solve(i + 1, j, s1, s2);
        string b = s2[j] + solve(i, j + 1, s1, s2);
        return (a.size() <= b.size()) ? a : b;
    }

public:
    string shortestCommonSupersequence(string str1, string str2) {
        return solve(0, 0, str1, str2);
    }
};`,
        java: `import java.util.*;

class Solution {
    private String solve(int i, int j, String s1, String s2) {
        int n = s1.length();
        int m = s2.length();
        if (i == n) return s2.substring(j);
        if (j == m) return s1.substring(i);
        if (s1.charAt(i) == s2.charAt(j)) {
            return s1.charAt(i) + solve(i + 1, j + 1, s1, s2);
        }
        String a = s1.charAt(i) + solve(i + 1, j, s1, s2);
        String b = s2.charAt(j) + solve(i, j + 1, s1, s2);
        return (a.length() <= b.length()) ? a : b;
    }

    public String shortestCommonSupersequence(String str1, String str2) {
        return solve(0, 0, str1, str2);
    }
}`,
        lineByLineNotes: [
          "Returning `str2.substr(j)` / `str1.substr(i)` when one string ends handles trailing unmatched suffixes immediately.",
          "String concatenation at each recursive return adds an extra `O(N + M)` factor on top of the exponential call tree.",
        ],
        equivalenceNote:
          "Both C++ and Java recursively build and compare candidate supersequence strings identically.",
      },
      complexity: {
        time: "O((N + M) * 2^(N + M))",
        space: "O((N + M)^2)",
        timeExplanation:
          "Exponentially many `(i, j)` branches each allocate and concatenate strings of length up to `N + M`.",
        spaceExplanation:
          "Recursion depth `N + M` with each frame holding temporary strings of length up to `N + M`.",
      },
    },
    optimized: {
      label: "2D LCS DP Table + Backtracking Reconstruction",
      intuition: {
        thinking:
          "The shortest common supersequence includes the LCS once and every non-LCS character from both strings once (length `N + M - LCS`). Rather than storing strings in DP cells, store only integer LCS lengths in a 2D table and trace back from `(n, m)` to `(0, 0)`.",
        coreIdea:
          "Build the `(n + 1) x (m + 1)` LCS table `dp[i][j]`. Walk backward from `i = n, j = m`: if `str1[i - 1] == str2[j - 1]`, emit that character once and move `(i - 1, j - 1)`. Otherwise step toward whichever neighbor (`dp[i - 1][j]` or `dp[i][j - 1]`) has the larger LCS value, emitting the skipped character. Flush remaining characters of `str1` or `str2`, then reverse.",
        whyItWorks:
          "Moving from `(i, j)` along the optimal LCS path guarantees every LCS character is emitted exactly once while all characters outside the LCS from both strings are emitted in valid relative order.",
        bruteForceBottleneck:
          "Recomputes overlapping `(i, j)` states exponentially and copies strings at every recursive return.",
        eliminatedWork:
          "Replaces string-valued exponential recursion with integer DP transitions and a single linear `O(N + M)` reverse-string assembly.",
        techniqueUsed: "2D LCS Tabulation + Path Backtracking",
        comparisonWithBruteForce:
          "Reduces time from `O((N+M) * 2^(N+M))` to `O(N * M)` and memory to `O(N * M)`.",
      },
      visual: {
        title: 'LCS Table & Backtrack Path on "mno" & "nop"',
        caption: "Backtracking from (3, 3) emits 'p', 'o', 'n', 'm' -> reversed to \"mnop\".",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ['""', "m", "n", "o"],
          colHeaders: ['""', "n", "o", "p"],
          cells: [
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "0", highlight: "accent" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "0" }, { value: "1", highlight: "success" }, { value: "1" }, { value: "1" }],
            [{ value: "0" }, { value: "1" }, { value: "2", highlight: "success" }, { value: "2", highlight: "warn" }],
          ],
          footnote: "Path (3,3) -p-> (3,2) -o-> (2,1) -n-> (1,0) -m-> (0,0) => reverse \"ponm\" = \"mnop\".",
        },
        components: [
          {
            label: "2D LCS Table `dp[n+1][m+1]`",
            desc: "Stores `LCS(str1[0..i-1], str2[0..j-1])` so backtracking knows whether to step up or left.",
          },
          {
            label: "Reverse-Order Builder",
            desc: "Appends characters while walking `(n, m) -> (0, 0)` in `O(N + M)`, then reverses once.",
          },
        ],
        walkthroughSteps: [
          'Fill LCS table for `"mno"` and `"nop"`; `dp[3][3] = 2`.',
          'Start at `(3, 3)`: `o != p`, `dp[3][2] (2) > dp[2][3] (1)` -> emit `p`, step left to `(3, 2)`.',
          'At `(3, 2)`, `o == o` -> emit `o` to `(2, 1)`; at `(2, 1)`, `n == n` -> emit `n` to `(1, 0)`; flush `m` -> reverse `"ponm"` to `"mnop"`.',
        ],
      },
      algorithm: {
        steps: [
          "Compute the 2D LCS table `dp[0..n][0..m]` bottom-up.",
          "Initialize `i = n`, `j = m`, and an empty string/builder `res`.",
          "While `i > 0 && j > 0`: if `str1[i - 1] == str2[j - 1]`, append `str1[i - 1]`, `--i`, `--j`; else if `dp[i - 1][j] > dp[i][j - 1]`, append `str1[i - 1]`, `--i`; else append `str2[j - 1]`, `--j`.",
          "Append remaining `str1[0..i-1]` (backwards) while `i > 0`, and remaining `str2[0..j-1]` while `j > 0`.",
          "Reverse `res` and return it.",
        ],
        pseudocode: `function shortestCommonSupersequence(str1, str2):
    dp = buildLCSTable(str1, str2)
    i = len(str1); j = len(str2); res = ""
    while i > 0 and j > 0:
        if str1[i - 1] == str2[j - 1]:
            res.append(str1[i - 1]); i -= 1; j -= 1
        else if dp[i - 1][j] > dp[i][j - 1]:
            res.append(str1[i - 1]); i -= 1
        else:
            res.append(str2[j - 1]); j -= 1
    while i > 0: res.append(str1[i - 1]); i -= 1
    while j > 0: res.append(str2[j - 1]); j -= 1
    reverse(res)
    return res`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    string shortestCommonSupersequence(string str1, string str2) {
        int n = static_cast<int>(str1.size());
        int m = static_cast<int>(str2.size());
        vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));

        for (int i = 1; i <= n; ++i) {
            for (int j = 1; j <= m; ++j) {
                if (str1[i - 1] == str2[j - 1]) {
                    dp[i][j] = 1 + dp[i - 1][j - 1];
                } else {
                    dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }

        string res;
        res.reserve(n + m);
        int i = n, j = m;
        while (i > 0 && j > 0) {
            if (str1[i - 1] == str2[j - 1]) {
                res.push_back(str1[i - 1]);
                --i;
                --j;
            } else if (dp[i - 1][j] > dp[i][j - 1]) {
                res.push_back(str1[i - 1]);
                --i;
            } else {
                res.push_back(str2[j - 1]);
                --j;
            }
        }
        while (i > 0) {
            res.push_back(str1[i - 1]);
            --i;
        }
        while (j > 0) {
            res.push_back(str2[j - 1]);
            --j;
        }
        reverse(res.begin(), res.end());
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String shortestCommonSupersequence(String str1, String str2) {
        int n = str1.length();
        int m = str2.length();
        int[][] dp = new int[n + 1][m + 1];

        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= m; j++) {
                if (str1.charAt(i - 1) == str2.charAt(j - 1)) {
                    dp[i][j] = 1 + dp[i - 1][j - 1];
                } else {
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }

        StringBuilder sb = new StringBuilder(n + m);
        int i = n, j = m;
        while (i > 0 && j > 0) {
            if (str1.charAt(i - 1) == str2.charAt(j - 1)) {
                sb.append(str1.charAt(i - 1));
                i--;
                j--;
            } else if (dp[i - 1][j] > dp[i][j - 1]) {
                sb.append(str1.charAt(i - 1));
                i--;
            } else {
                sb.append(str2.charAt(j - 1));
                j--;
            }
        }
        while (i > 0) {
            sb.append(str1.charAt(i - 1));
            i--;
        }
        while (j > 0) {
            sb.append(str2.charAt(j - 1));
            j--;
        }
        return sb.reverse().toString();
    }
}`,
        lineByLineNotes: [
          "Pre-allocating capacity `n + m` on `res`/`sb` prevents repeated buffer reallocations during backtracking.",
          "Flushing leftover `i > 0` and `j > 0` loops ensures characters before the first LCS match are still included.",
        ],
        equivalenceNote:
          "Both C++ and Java construct the exact same `(n+1) x (m+1)` LCS table and follow identical backtracking tie-breakers (`dp[i-1][j] > dp[i][j-1]`).",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N * M)",
        timeExplanation:
          "Filling the LCS table takes `O(N * M)` time and backtracking takes `O(N + M)` time.",
        spaceExplanation:
          "Stores the 2D `(N + 1) x (M + 1)` integer LCS table needed for string reconstruction.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive String-Returning Search",
          optimized: "2D LCS DP Table + Backtracking",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O((N + M) * 2^(N + M))",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O((N + M)^2)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly constructs candidate strings.",
          optimized: "Avoids string copying inside DP; solves `N, M <= 1000` easily.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential time and quadratic stack string memory.",
          optimized: "Needs the full `O(N * M)` table (unless Hirschberg's divide-and-conquer is used).",
        },
      ],
      preferableReason:
        "2D LCS DP + Backtracking keeps DP values as integers and performs string building only once along the `O(N + M)` optimal path.",
      tradeoffNote:
        "If only the *length* of the SCS were asked (`N + M - LCS`), a 1D `O(min(N, M))` DP would suffice; outputting the string requires the 2D table (or `O(N * M)` time / `O(min(N, M))` space via Hirschberg's algorithm).",
    },
    takeaways: {
      keyConcept:
        "Backtracking through the 2D LCS table lets us emit every LCS character once and every non-LCS character in preserved relative order.",
      algorithmicPattern: "2D LCS Tabulation + Path Reconstruction",
      commonMistakes: [
        "Forgetting the trailing `while (i > 0)` and `while (j > 0)` loops when one string finishes before the other during backtracking.",
        "Forgetting to reverse the backtracked character sequence before returning.",
      ],
      edgeCases: [
        "Disjoint strings (`\"abc\"`, `\"def\"`): `LCS = 0`, returns concatenation `\"abcdef\"` (or `\"defabc\"`) of length 6.",
        "One string is already a subsequence of the other (`\"abc\"`, `\"axbyc\"`): returns `\"axbyc\"`.",
      ],
      interviewTips: [
        "First state the length invariant `len(SCS) = len(str1) + len(str2) - len(LCS)` before writing the backtracking loop.",
        "Explain why comparing `dp[i - 1][j] > dp[i][j - 1]` works: it always steps toward a cell that preserves the full LCS of the remaining prefixes.",
      ],
      relatedProblemIds: [
        "longest-common-subsequence",
        "minimum-insertions-or-deletions-to-convert-string-a-to-b",
        "distinct-subsequences",
      ],
    },
  },
  {
    id: "distinct-subsequences",
    sequenceNumber: 426,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Distinct subsequences",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Strings"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/distinct-subsequences",
      leetcodeUrl: "https://leetcode.com/problems/distinct-subsequences/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two strings `s` and `t`, return the number of distinct-index subsequences of `s` that equal `t`, modulo `10^9 + 7`.",
      inputFormat: "Two strings `s` and `t`.",
      outputFormat:
        "Return an integer equal to the number of subsequences of `s` matching `t` modulo `10^9 + 7`.",
      constraints: [
        "1 <= s.length, t.length <= 1000",
      ],
      examples: [
        {
          input: 's = "axbxax", t = "axa"',
          output: "2",
          explanation:
            'The target "axa" can be formed by choosing indices (0, 1, 4) or (0, 3, 4) in "axbxax".',
        },
        {
          input: 's = "babgbag", t = "bag"',
          output: "5",
          explanation:
            'There are 5 index combinations in "babgbag" that spell "bag".',
        },
      ],
      starterSignatureNote:
        "C++: `int distinctSubsequences(string s, string t)` | Java: `public int distinctSubsequences(String s, String t)`.",
    },
    bruteForce: {
      label: "Unmemoized Match-or-Skip Recursion",
      intuition: {
        thinking:
          "Scan `s` from left to right trying to match `t` character by character. Whenever `s[i] == t[j]`, we have two choices: use `s[i]` to match `t[j]` OR skip `s[i]` hoping a later occurrence matches `t[j]`.",
        coreIdea:
          "Define `solve(i, j)` as the ways to form `t[j..]` from `s[i..]`. If `j == m`, return `1` (matched all of `t`). If `i == n`, return `0`. Always count skipping `s[i]` (`solve(i + 1, j)`); if `s[i] == t[j]`, add matching `solve(i + 1, j + 1)` modulo `10^9 + 7`.",
        whyItWorks:
          "Branching on both 'use `s[i]`' and 'skip `s[i]`' when characters match enumerates every distinct index subset of `s` that spells `t`.",
      },
      visual: {
        title: 'Decision Tree on s = "axbxax", t = "axa"',
        caption: "Matching 'a' at index 0 splits at 'x' (idx 1 vs idx 3) before converging on 'a' (idx 4).",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 215,
          nodes: [
            { id: "r00", x: 200, y: 26, label: "(0,0): a==a", sub: "use idx 0", highlight: "accent" },
            { id: "r11", x: 200, y: 82, label: "(1,1): x==x", sub: "use OR skip", highlight: "success" },
            { id: "r22", x: 110, y: 142, label: "(2,2): skip b,x -> idx 4", sub: "way #1", highlight: "success" },
            { id: "r21", x: 290, y: 142, label: "(2,1): skip b -> idx 3", sub: "way #2", highlight: "success" },
            { id: "end", x: 200, y: 196, label: "Total = 2 ways", sub: "(0,1,4) & (0,3,4)", highlight: "success" },
          ],
          edges: [
            { from: "r00", to: "r11", highlight: true },
            { from: "r11", to: "r22", label: "use x(1)", highlight: true },
            { from: "r11", to: "r21", label: "skip x(1)", highlight: true },
            { from: "r22", to: "end", highlight: true },
            { from: "r21", to: "end", highlight: true },
          ],
        },
        components: [
          {
            label: "Exhausted-Pattern Base (`j == m`)",
            desc: "Returns `1` as soon as every character of `t` has been matched.",
          },
          {
            label: "Two-Way Match Branch",
            desc: "Adds `solve(i + 1, j + 1) + solve(i + 1, j)` whenever `s[i] == t[j]`.",
          },
        ],
        walkthroughSteps: [
          'Match `s[0]` (`a`) with `t[0]` (`a`) -> `(1, 1)` (skipping `s[0]` cannot form `"axa"` later since only one `a` remains).',
          'At `(1, 1)`, `s[1] == t[1]` (`x`) branches into using `s[1]` (`(2, 2)`) and skipping `s[1]` (`(2, 1)`).',
          'Both branches successfully match `s[4]` (`a`) as the final character, returning `1 + 1 = 2`.',
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(i, j)`: if `j == m`, return `1` (checked BEFORE `i == n`); if `i == n`, return `0`.",
          "Compute `ways = solve(i + 1, j)` (skip `s[i]`).",
          "If `s[i] == t[j]`, add `solve(i + 1, j + 1)` modulo `10^9 + 7`.",
          "Return `ways`.",
        ],
        pseudocode: `function solve(i, j):
    if j == len(t): return 1
    if i == len(s): return 0
    ways = solve(i + 1, j)
    if s[i] == t[j]:
        ways = (ways + solve(i + 1, j + 1)) % MOD
    return ways`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
private:
    static constexpr int MOD = 1000000007;

    int solve(int i, int j, const string& s, const string& t) {
        if (j == static_cast<int>(t.size())) return 1;
        if (i == static_cast<int>(s.size())) return 0;
        long long ways = solve(i + 1, j, s, t);
        if (s[i] == t[j]) {
            ways = (ways + solve(i + 1, j + 1, s, t)) % MOD;
        }
        return static_cast<int>(ways);
    }

public:
    int distinctSubsequences(string s, string t) {
        return solve(0, 0, s, t);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int MOD = 1000000007;

    private int solve(int i, int j, String s, String t) {
        if (j == t.length()) return 1;
        if (i == s.length()) return 0;
        long ways = solve(i + 1, j, s, t);
        if (s.charAt(i) == t.charAt(j)) {
            ways = (ways + solve(i + 1, j + 1, s, t)) % MOD;
        }
        return (int) ways;
    }

    public int distinctSubsequences(String s, String t) {
        return solve(0, 0, s, t);
    }
}`,
        lineByLineNotes: [
          "Checking `j == t.length()` BEFORE `i == s.length()` is critical: if both strings finish together on the final character, it counts as `1` valid match, not `0`.",
          "Early pruning when `n - i < m - j` can trim dead branches in practice, though worst-case remains exponential.",
        ],
        equivalenceNote:
          "Both C++ and Java apply identical base-case ordering and modulo `10^9 + 7` addition.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Every matching character in `s` generates two recursive calls, reaching up to `O(2^N)` calls when `s` and `t` repeat the same character.",
        spaceExplanation:
          "Recursion stack depth is at most `N`.",
      },
    },
    optimized: {
      label: "Space-Optimized 1D Reverse-Loop DP",
      intuition: {
        thinking:
          "In a 2D prefix DP `dp[i][j]` (ways to form `t[0..j-1]` from `s[0..i-1]`), row `i` depends only on `dp[i - 1][j]` and `dp[i - 1][j - 1]`. Scanning `j` backward lets a single 1D array hold the entire state.",
        coreIdea:
          "Initialize `dp[0..m]` with `dp[0] = 1` (one way to form empty `t`) and `dp[1..m] = 0`. For each character `s[i - 1]`, iterate `j` from `m` down to `1`: if `s[i - 1] == t[j - 1]`, set `dp[j] = (dp[j] + dp[j - 1]) % MOD`.",
        whyItWorks:
          "Because `j` runs from `m` down to `1`, `dp[j - 1]` still holds the count from `s[0..i-2]` (not yet updated for `i`), while `dp[j]` holds the skip count from `s[0..i-2]`. Adding them modulo `10^9 + 7` computes `dp[i][j]` in place.",
        bruteForceBottleneck:
          "Re-evaluates identical `(i, j)` states exponentially.",
        eliminatedWork:
          "Caches prefix counts in `O(M)` memory and advances one character of `s` per outer step.",
        techniqueUsed: "1D Reverse-Column Counting DP",
        comparisonWithBruteForce:
          "Reduces time from `O(2^N)` to `O(N * M)` and space to `O(M)`.",
      },
      visual: {
        title: '1D DP Progression on s = "axbxax", t = "axa"',
        caption: "dp[j] counts ways to match prefix t[0..j-1]; reverse j updates avoid overwriting dp[j-1].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init",
              statusNote: "empty prefix=1",
              cells: [
                { label: "dp[0]=1", highlight: "accent" },
                { label: "dp[1]=0" },
                { label: "dp[2]=0" },
                { label: "dp[3]=0" },
              ],
            },
            {
              stepTitle: "After 'a', 'x'",
              statusNote: "prefix \"ax\"=1",
              cells: [
                { label: "dp[0]=1" },
                { label: "dp[1]=1", highlight: "accent" },
                { label: "dp[2]=1", highlight: "accent" },
                { label: "dp[3]=0" },
              ],
            },
            {
              stepTitle: "After 'b', 'x'",
              statusNote: "\"ax\" reaches 2",
              cells: [
                { label: "dp[0]=1" },
                { label: "dp[1]=1" },
                { label: "dp[2]=2", highlight: "warn" },
                { label: "dp[3]=0" },
              ],
            },
            {
              stepTitle: "After 'a', 'x'",
              statusNote: "final dp[3]=2",
              cells: [
                { label: "dp[0]=1" },
                { label: "dp[1]=2" },
                { label: "dp[2]=4" },
                { label: "dp[3]=2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "1D Count Array `dp[0..m]`",
            desc: "Tracks number of subsequences matching each prefix of `t` modulo `10^9 + 7`.",
          },
          {
            label: "Reverse `j` Loop",
            desc: "Reads `dp[j - 1]` before it is mutated for the current character `s[i - 1]`.",
          },
        ],
        walkthroughSteps: [
          'Initialize `dp = [1, 0, 0, 0]` for `t = "axa"`.',
          'Char `a` updates `dp[1] = 1`; char `x` updates `dp[2] = 1`; second `x` updates `dp[2] = 1 + 1 = 2`.',
          'Second `a` updates `dp[3] += dp[2] -> 2` (and `dp[1] += dp[0] -> 2`), and final `x` updates `dp[2]` only, leaving `dp[3] = 2`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `n = s.length()`, `m = t.length()`. If `n < m`, return `0`.",
          "Initialize `dp` of size `m + 1` with `dp[0] = 1` and all other entries `0`.",
          "For each `i` from `0` to `n - 1`: iterate `j` from `m` down to `1`.",
          "If `s[i] == t[j - 1]`, set `dp[j] = (dp[j] + dp[j - 1]) % MOD`.",
          "Return `dp[m]`.",
        ],
        pseudocode: `function distinctSubsequences(s, t):
    if len(s) < len(t): return 0
    dp = array(len(t) + 1, 0); dp[0] = 1
    for ch in s:
        for j from len(t) down to 1:
            if ch == t[j - 1]:
                dp[j] = (dp[j] + dp[j - 1]) % MOD
    return dp[len(t)]`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int distinctSubsequences(string s, string t) {
        const int MOD = 1000000007;
        int n = static_cast<int>(s.size());
        int m = static_cast<int>(t.size());
        if (n < m) return 0;

        vector<int> dp(m + 1, 0);
        dp[0] = 1;

        for (int i = 0; i < n; ++i) {
            // Iterate backward so dp[j - 1] represents the count before s[i]
            for (int j = m; j >= 1; --j) {
                if (s[i] == t[j - 1]) {
                    dp[j] = (dp[j] + dp[j - 1]) % MOD;
                }
            }
        }
        return dp[m];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int distinctSubsequences(String s, String t) {
        final int MOD = 1000000007;
        int n = s.length();
        int m = t.length();
        if (n < m) return 0;

        int[] dp = new int[m + 1];
        dp[0] = 1;

        for (int i = 0; i < n; i++) {
            char ch = s.charAt(i);
            // Reverse j preserves dp[j - 1] from previous character step
            for (int j = m; j >= 1; j--) {
                if (ch == t.charAt(j - 1)) {
                    dp[j] = (dp[j] + dp[j - 1]) % MOD;
                }
            }
        }
        return dp[m];
    }
}`,
        lineByLineNotes: [
          "`dp[j] + dp[j - 1]` stays strictly below `2 * 10^9 + 14 < INT_MAX`, so 32-bit signed addition cannot overflow before `% MOD`.",
          "Early return `if (n < m) return 0` avoids iterating when `t` is longer than `s`.",
        ],
        equivalenceNote:
          "Both C++ and Java use identical 1D reverse-column updates modulo `10^9 + 7`.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(M)",
        timeExplanation:
          "Processes `M` target positions for each of the `N` characters in `s`.",
        spaceExplanation:
          "Uses only a single 1D array `dp` of size `M + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Match-or-Skip Recursion",
          optimized: "1D Reverse-Loop Counting DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Direct enumeration of index subsequences.",
          optimized: "Clean 10-line 1D loop; `O(M)` memory and `O(N * M)` time.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential TLE on repeated characters.",
          optimized: "Requires careful reverse-order column loop to avoid 0/1-knapsack-style overcounting.",
        },
      ],
      preferableReason:
        "1D Reverse-Loop DP solves `N, M <= 1000` in `O(N * M)` time and `O(M)` space with zero risk of 32-bit overflow.",
      tradeoffNote:
        "Note that on LeetCode's original version (without mod `10^9 + 7`), intermediate dead states can exceed 64-bit integers unless `double` or modular arithmetic is used; here `% (10^9 + 7)` keeps every cell clean.",
    },
    takeaways: {
      keyConcept:
        "This is a 0/1-knapsack-style string counting DP: each `s[i]` can match at most one position in `t`, requiring a backward `j` sweep in 1D compression.",
      algorithmicPattern: "0/1 Counting DP on Strings (1D Reverse Sweep)",
      commonMistakes: [
        "Iterating `j` forward from `1` to `m` in the 1D array, which accidentally allows a single character `s[i]` to match multiple positions of `t` simultaneously.",
        "Forgetting to take modulo `10^9 + 7` at each addition, leading to signed integer overflow.",
      ],
      edgeCases: [
        "`s.length() < t.length()`: impossible to form `t`, returns `0`.",
        "Repeated characters (`s = \"aaaa\", t = \"aa\"`): returns `C(4, 2) = 6`.",
      ],
      interviewTips: [
        "Compare the 1D reverse sweep here directly with 0/1 Knapsack—both compress `dp[i - 1][j - 1]` dependencies by iterating backward.",
        "Mention why `dp[0] = 1` represents the empty target string having exactly 1 matching subsequence (take nothing).",
      ],
      relatedProblemIds: [
        "longest-common-subsequence",
        "edit-distance",
        "wildcard-matching",
      ],
    },
  },
  {
    id: "edit-distance",
    sequenceNumber: 427,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Edit distance",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Strings"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/edit-distance",
      leetcodeUrl: "https://leetcode.com/problems/edit-distance/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two strings `start` and `target`, compute the minimum number of single-character operations—insert, delete, or replace—required to convert `start` into `target`.",
      inputFormat: "Two strings `start` and `target`.",
      outputFormat:
        "Return an integer denoting the minimum Levenshtein edit distance between `start` and `target`.",
      constraints: [
        "1 <= start.length, target.length <= 1000",
      ],
      examples: [
        {
          input: 'start = "planet", target = "plan"',
          output: "2",
          explanation:
            'Delete "e" and "t" from "planet" to obtain "plan" in 2 operations.',
        },
        {
          input: 'start = "abcdefg", target = "azced"',
          output: "4",
          explanation:
            'Replace "b"->"z", delete "d", delete "f", and replace "g"->"d" for 4 total operations.',
        },
      ],
      starterSignatureNote:
        "C++: `int editDistance(string start, string target)` | Java: `public int editDistance(String start, String target)`.",
    },
    bruteForce: {
      label: "Unmemoized 3-Branch Recursive Search",
      intuition: {
        thinking:
          "Compare `start[i]` and `target[j]` from front to back. Equal characters need zero edits; unequal characters force us to try inserting `target[j]`, deleting `start[i]`, or replacing `start[i]` with `target[j]`.",
        coreIdea:
          "Define `solve(i, j)` as min edits to convert `start[i..]` into `target[j..]`. If `i == n`, return `m - j` (insert rest); if `j == m`, return `n - i` (delete rest). If `start[i] == target[j]`, return `solve(i + 1, j + 1)`; otherwise return `1 + min({solve(i, j + 1), solve(i + 1, j), solve(i + 1, j + 1)})`.",
        whyItWorks:
          "Every edit sequence corresponds to a path of match, insert, delete, and replace transitions from `(0, 0)` to `(n, m)`.",
      },
      visual: {
        title: '3-Way Edit Transitions on "planet" -> "plan"',
        caption: "Prefix \"plan\" matches for free (0 edits), leaving \"et\" -> \"\" requiring 2 deletions.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 205,
          nodes: [
            { id: "p0", x: 200, y: 26, label: "(0..3, 0..3): plan==plan", sub: "0 edits", highlight: "success" },
            { id: "p44", x: 200, y: 88, label: "(4, 4): j==m (target done)", sub: "n - i = 6 - 4", highlight: "accent" },
            { id: "ans", x: 200, y: 158, label: "Delete 'e', 't' => 2", sub: "optimal", highlight: "success" },
          ],
          edges: [
            { from: "p0", to: "p44", label: "4 matches", highlight: true },
            { from: "p44", to: "ans", label: "base n-i", highlight: true },
          ],
        },
        components: [
          {
            label: "Free Match Step",
            desc: "Advances `(i + 1, j + 1)` with cost `0` whenever `start[i] == target[j]`.",
          },
          {
            label: "Three Edit Choices",
            desc: "Insert `(i, j + 1)`, Delete `(i + 1, j)`, Replace `(i + 1, j + 1)` each add `+1`.",
          },
        ],
        walkthroughSteps: [
          'Characters `p`, `l`, `a`, `n` match in sequence with cost `0`, arriving at `(4, 4)`.',
          'At `j == 4 == m`, base case `n - i = 6 - 4 = 2` deletes remaining `"et"`.',
          'Returns `2` total operations.',
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(i, j)`: if `i == n` return `m - j`; if `j == m` return `n - i`.",
          "If `start[i] == target[j]`, return `solve(i + 1, j + 1)`.",
          "Else compute `ins = solve(i, j + 1)`, `del = solve(i + 1, j)`, `rep = solve(i + 1, j + 1)` and return `1 + min(ins, del, rep)`.",
          "Invoke `solve(0, 0)`.",
        ],
        pseudocode: `function solve(i, j):
    if i == n: return m - j
    if j == m: return n - i
    if start[i] == target[j]: return solve(i + 1, j + 1)
    return 1 + min(solve(i, j + 1), solve(i + 1, j), solve(i + 1, j + 1))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
private:
    int solve(int i, int j, const string& s, const string& t) {
        int n = static_cast<int>(s.size());
        int m = static_cast<int>(t.size());
        if (i == n) return m - j;
        if (j == m) return n - i;
        if (s[i] == t[j]) {
            return solve(i + 1, j + 1, s, t);
        }
        int ins = solve(i, j + 1, s, t);
        int del = solve(i + 1, j, s, t);
        int rep = solve(i + 1, j + 1, s, t);
        return 1 + min({ins, del, rep});
    }

public:
    int editDistance(string start, string target) {
        return solve(0, 0, start, target);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int i, int j, String s, String t) {
        int n = s.length();
        int m = t.length();
        if (i == n) return m - j;
        if (j == m) return n - i;
        if (s.charAt(i) == t.charAt(j)) {
            return solve(i + 1, j + 1, s, t);
        }
        int ins = solve(i, j + 1, s, t);
        int del = solve(i + 1, j, s, t);
        int rep = solve(i + 1, j + 1, s, t);
        return 1 + Math.min(ins, Math.min(del, rep));
    }

    public int editDistance(String start, String target) {
        return solve(0, 0, start, target);
    }
}`,
        lineByLineNotes: [
          "Insert advances `j` (matching `target[j]` with a newly inserted character), delete advances `i`, and replace advances both.",
          "Base cases `m - j` and `n - i` correspond to inserting or deleting remaining suffixes.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical 3-way recursive Levenshtein recurrence.",
      },
      complexity: {
        time: "O(3^(N + M))",
        space: "O(N + M)",
        timeExplanation:
          "Each mismatch branches into three recursive calls, resulting in exponential overlap of `(i, j)` states.",
        spaceExplanation:
          "Maximum recursion depth is `N + M`.",
      },
    },
    optimized: {
      label: "Space-Optimized 1D Rolling-Array DP",
      intuition: {
        thinking:
          "In the classic 2D Levenshtein DP table `dp[i][j]`, every cell reads only three neighbors: `dp[i - 1][j]` (delete), `dp[i][j - 1]` (insert), and `dp[i - 1][j - 1]` (match/replace). Thus one 1D row plus `prevDiag` suffices.",
        coreIdea:
          "Swap `start` and `target` if `start.length() < target.length()` (edit distance is symmetric). Initialize `dp[j] = j` for `j = 0..m`. For each row `i = 1..n`: set `prevDiag = dp[0]` (`i - 1`) and `dp[0] = i`; then for `j = 1..m`, save `temp = dp[j]`, update `dp[j] = prevDiag` on match or `1 + min({dp[j], dp[j - 1], prevDiag})` on mismatch, and set `prevDiag = temp`.",
        whyItWorks:
          "Maintaining `dp[0] = i` sets the exact base cost of deleting `i` characters into an empty prefix, while `prevDiag` carries `dp[i - 1][j - 1]` across each inner step.",
        bruteForceBottleneck:
          "Re-evaluates `(i, j)` subproblems exponentially across 3 recursive branches.",
        eliminatedWork:
          "Solves every `(i, j)` prefix pair once in a tight nested loop with `O(min(N, M))` space.",
        techniqueUsed: "1D Space-Optimized Levenshtein DP",
        comparisonWithBruteForce:
          "Reduces time from `O(3^(N+M))` to `O(N * M)` and auxiliary space to `O(min(N, M))`.",
      },
      visual: {
        title: '2D Levenshtein DP Matrix on "abcdefg" -> "azced"',
        caption: "Each cell takes min(insert, delete, replace) + 1 on mismatch, or diagonal on match.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ['""', "a", "b", "c", "d", "e", "f", "g"],
          colHeaders: ['""', "a", "z", "c", "e", "d"],
          cells: [
            [{ value: "0" }, { value: "1" }, { value: "2" }, { value: "3" }, { value: "4" }, { value: "5" }],
            [{ value: "1" }, { value: "0", highlight: "success" }, { value: "1" }, { value: "2" }, { value: "3" }, { value: "4" }],
            [{ value: "2" }, { value: "1" }, { value: "1", highlight: "warn" }, { value: "2" }, { value: "3" }, { value: "4" }],
            [{ value: "3" }, { value: "2" }, { value: "2" }, { value: "1", highlight: "success" }, { value: "2" }, { value: "3" }],
            [{ value: "4" }, { value: "3" }, { value: "3" }, { value: "2", highlight: "warn" }, { value: "2" }, { value: "2" }],
            [{ value: "5" }, { value: "4" }, { value: "4" }, { value: "3" }, { value: "2", highlight: "success" }, { value: "3" }],
            [{ value: "6" }, { value: "5" }, { value: "5" }, { value: "4" }, { value: "3", highlight: "warn" }, { value: "3" }],
            [{ value: "7" }, { value: "6" }, { value: "6" }, { value: "5" }, { value: "4" }, { value: "4", highlight: "success" }],
          ],
          footnote: "1D dp[] stores one row at a time; dp[m] finishes at 4.",
        },
        components: [
          {
            label: "1D Row `dp[0..m]`",
            desc: "Initialized to `[0, 1, ..., m]` for transforming `\"\"` into prefixes of `target`.",
          },
          {
            label: "Row-0 Base & `prevDiag`",
            desc: "Saves `prevDiag = dp[0]` before setting `dp[0] = i`, preserving `dp[i - 1][0]` for `j = 1`.",
          },
        ],
        walkthroughSteps: [
          'Initialize `dp = [0, 1, 2, 3, 4, 5]` for `"azced"`.',
          'Row `a`: `dp[0] = 1`, `a == a` sets `dp[1] = 0`; row `b`: replaces `b -> z` (`dp[2] = 1`).',
          'Continue through `c`, `d`, `e`, `f`, `g` to finish at `dp[5] = 4`.',
        ],
      },
      algorithm: {
        steps: [
          "If `start.length() < target.length()`, swap them (symmetry guarantees identical edit distance in `O(min(N, M))` space).",
          "Initialize `dp[j] = j` for `j = 0 .. m`.",
          "For `i` from `1` to `n`: set `prevDiag = dp[0]` and `dp[0] = i`.",
          "For `j` from `1` to `m`: save `temp = dp[j]`; if `start[i - 1] == target[j - 1]`, `dp[j] = prevDiag`; else `dp[j] = 1 + min({dp[j], dp[j - 1], prevDiag})`; set `prevDiag = temp`.",
          "Return `dp[m]`.",
        ],
        pseudocode: `function editDistance(start, target):
    if len(start) < len(target): swap(start, target)
    dp = [0, 1, ..., len(target)]
    for i from 1 to len(start):
        prevDiag = dp[0]
        dp[0] = i
        for j from 1 to len(target):
            temp = dp[j]
            if start[i - 1] == target[j - 1]: dp[j] = prevDiag
            else: dp[j] = 1 + min(dp[j], dp[j - 1], prevDiag)
            prevDiag = temp
    return dp[len(target)]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int editDistance(string start, string target) {
        if (start.size() < target.size()) {
            swap(start, target);
        }
        int n = static_cast<int>(start.size());
        int m = static_cast<int>(target.size());
        vector<int> dp(m + 1);
        for (int j = 0; j <= m; ++j) {
            dp[j] = j;
        }

        for (int i = 1; i <= n; ++i) {
            int prevDiag = dp[0];
            dp[0] = i;
            for (int j = 1; j <= m; ++j) {
                int temp = dp[j];
                if (start[i - 1] == target[j - 1]) {
                    dp[j] = prevDiag;
                } else {
                    dp[j] = 1 + min({dp[j], dp[j - 1], prevDiag});
                }
                prevDiag = temp;
            }
        }
        return dp[m];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int editDistance(String start, String target) {
        if (start.length() < target.length()) {
            String tmp = start;
            start = target;
            target = tmp;
        }
        int n = start.length();
        int m = target.length();
        int[] dp = new int[m + 1];
        for (int j = 0; j <= m; j++) {
            dp[j] = j;
        }

        for (int i = 1; i <= n; i++) {
            int prevDiag = dp[0];
            dp[0] = i;
            for (int j = 1; j <= m; j++) {
                int temp = dp[j];
                if (start.charAt(i - 1) == target.charAt(j - 1)) {
                    dp[j] = prevDiag;
                } else {
                    dp[j] = 1 + Math.min(dp[j], Math.min(dp[j - 1], prevDiag));
                }
                prevDiag = temp;
            }
        }
        return dp[m];
    }
}`,
        lineByLineNotes: [
          "Updating `dp[0] = i` after saving `prevDiag = dp[0]` correctly models deleting all `i` characters of `start[0..i-1]`.",
          "Edit distance is symmetric because every insert in one direction is a delete in the reverse direction, allowing us to swap for `O(min(N, M))` space.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical 1D rolling Levenshtein table.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(min(N, M))",
        timeExplanation:
          "Nested loops perform `N * M` constant-time cell transitions.",
        spaceExplanation:
          "Stores only a single 1D array of length `min(N, M) + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized 3-Branch Recursion",
          optimized: "1D Rolling-Array Levenshtein DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(3^(N + M))",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + M)",
          optimized: "O(min(N, M))",
        },
        {
          parameter: "Advantages",
          bruteForce: "Maps 1-to-1 to insert/delete/replace rules.",
          optimized: "Optimal quadratic time and minimal linear space for `N, M <= 1000`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Explodes exponentially even for 15-character strings.",
          optimized: "Cannot print the exact sequence of edit operations without retaining the 2D table.",
        },
      ],
      preferableReason:
        "1D Space-Optimized DP solves Levenshtein distance in `O(N * M)` time and `O(min(N, M))` memory.",
      tradeoffNote:
        "If operation weights differed (e.g., insert cost != delete cost), you would skip the initial symmetry swap and keep `dp` of size `target.length() + 1`.",
    },
    takeaways: {
      keyConcept:
        "Edit distance aligns two prefixes using four transitions—free match on equality, or cost-1 insert, delete, and replace.",
      algorithmicPattern: "Two-String Prefix DP (Levenshtein 1D Rolling Array)",
      commonMistakes: [
        "Forgetting to update `dp[0] = i` at the start of every outer row `i` (and failing to save `prevDiag = dp[0]` first).",
        "Confusing `dp[i][j - 1]` (insert) with `dp[i - 1][j]` (delete) when costs are asymmetric.",
      ],
      edgeCases: [
        "Identical strings: `editDistance = 0`.",
        "Empty string vs length-`k` string: `editDistance = k` (handled by `dp[j] = j` and `dp[0] = i`).",
      ],
      interviewTips: [
        "Explain the physical meaning of `(i, j-1)`, `(i-1, j)`, and `(i-1, j-1)` transitions clearly on a small 2D grid before compressing to 1D.",
        "Note that Levenshtein distance is fundamental to spell-checking, DNA sequence alignment, and diff tools.",
      ],
      relatedProblemIds: [
        "minimum-insertions-or-deletions-to-convert-string-a-to-b",
        "longest-common-subsequence",
        "wildcard-matching",
      ],
    },
  },
  {
    id: "wildcard-matching",
    sequenceNumber: 428,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Wildcard matching",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Strings", "Recursion & Backtracking"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/wildcard-matching",
      leetcodeUrl: "https://leetcode.com/problems/wildcard-matching/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an input string `str` and a wildcard pattern `pat` containing `'?'` (matches any single character) and `'*'` (matches any sequence of zero or more characters), determine whether `pat` matches the entire string `str`.",
      inputFormat: "Two strings `str` and `pat`.",
      outputFormat:
        "Return `true` if `pat` matches `str` completely; otherwise return `false`.",
      constraints: [
        "0 <= str.length, pat.length <= 200",
      ],
      examples: [
        {
          input: 'str = "xaylmz", pat = "x?y*z"',
          output: "true",
          explanation:
            "'?' matches 'a', '*' matches \"lm\", and the remaining literals 'x', 'y', 'z' match exactly.",
        },
        {
          input: 'str = "xyza", pat = "x*z"',
          output: "false",
          explanation:
            "'*' can match \"y\", leaving 'z' matched to 'z', but trailing 'a' in str has no pattern characters left.",
        },
      ],
      starterSignatureNote:
        "C++: `bool wildCard(string str, string pat)` | Java: `public boolean wildCard(String str, String pat)`.",
    },
    bruteForce: {
      label: "Unmemoized Recursive Wildcard Backtracking",
      intuition: {
        thinking:
          "Match `pat[j]` against `str[i]` from index `(0, 0)`. Literal matches and `'?'` advance both indices by 1, whereas `'*'` can either consume zero characters (`j + 1`) or consume `str[i]` and stay at `j`.",
        coreIdea:
          "Define `match(i, j)`: if `j == m`, return `i == n`. If `i == n`, return `true` iff all remaining `pat[j..m-1]` are `'*'`. If `pat[j] == '*'`, return `match(i, j + 1) || match(i + 1, j)`. Else if `pat[j] == '?' || pat[j] == str[i]`, return `match(i + 1, j + 1)`; otherwise `false`.",
        whyItWorks:
          "Testing both zero-length and multi-character expansions of `'*'` exhausts every possible alignment between `pat` and `str`.",
      },
      visual: {
        title: 'Wildcard Decision Tree on str = "xaylmz", pat = "x?y*z"',
        caption: "At '*', matching 0 chars fails on 'l' vs 'z', so '*' consumes 'l' and 'm' until 'z' aligns.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 215,
          nodes: [
            { id: "n00", x: 200, y: 26, label: "x?y matches xay", sub: "reach (3, 3)", highlight: "accent" },
            { id: "n33", x: 200, y: 82, label: '(3,3): pat[3]="*" vs "lmz"', sub: "branch", highlight: "warn" },
            { id: "z0", x: 95, y: 144, label: "(3,4): l!=z", sub: "* empty -> false" },
            { id: "z1", x: 280, y: 144, label: '(4,3)->(5,3): *="lm"', sub: "consume l, m", highlight: "success" },
            { id: "ok", x: 280, y: 196, label: "(5,4)->(6,5): z==z", sub: "true", highlight: "success" },
          ],
          edges: [
            { from: "n00", to: "n33", highlight: true },
            { from: "n33", to: "z0", label: "0 chars", dashed: true },
            { from: "n33", to: "z1", label: "consume", highlight: true },
            { from: "z1", to: "ok", highlight: true },
          ],
        },
        components: [
          {
            label: "Trailing-Star Base Check",
            desc: "When `str` ends (`i == n`), remaining `pat[j..]` still matches iff every remaining symbol is `'*'`.",
          },
          {
            label: "Star Branch (`j + 1` or `i + 1`)",
            desc: "Splits between ending the wildcard (`j + 1`) and absorbing one more character (`i + 1`).",
          },
        ],
        walkthroughSteps: [
          'Characters `x`, `?` (`a`), and `y` advance `(0, 0)` directly to `(3, 3)` (`"lmz"` vs `"*z"`).',
          'At `*`, trying `0` chars `(3, 4)` fails because `l != z`.',
          'Consuming `l` and `m` reaches `(5, 3)`, then skipping `*` matches `z == z` at `(5, 4) -> (6, 5)` and returns `true`.',
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(i, j)`: if `j == m` return `i == n`.",
          "If `i == n`, check that every `k` from `j` to `m - 1` has `pat[k] == '*'` and return that boolean.",
          "If `pat[j] == '*'`, return `solve(i, j + 1) || solve(i + 1, j)`.",
          "If `pat[j] == '?' || pat[j] == str[i]`, return `solve(i + 1, j + 1)`; otherwise return `false`.",
        ],
        pseudocode: `function solve(i, j):
    if j == m: return i == n
    if i == n:
        for k from j to m - 1:
            if pat[k] != '*': return false
        return true
    if pat[j] == '*':
        return solve(i, j + 1) or solve(i + 1, j)
    if pat[j] == '?' or pat[j] == str[i]:
        return solve(i + 1, j + 1)
    return false`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
private:
    bool solve(int i, int j, const string& s, const string& p) {
        int n = static_cast<int>(s.size());
        int m = static_cast<int>(p.size());
        if (j == m) return i == n;
        if (i == n) {
            for (int k = j; k < m; ++k) {
                if (p[k] != '*') return false;
            }
            return true;
        }
        if (p[j] == '*') {
            return solve(i, j + 1, s, p) || solve(i + 1, j, s, p);
        }
        if (p[j] == '?' || p[j] == s[i]) {
            return solve(i + 1, j + 1, s, p);
        }
        return false;
    }

public:
    bool wildCard(string str, string pat) {
        return solve(0, 0, str, pat);
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean solve(int i, int j, String s, String p) {
        int n = s.length();
        int m = p.length();
        if (j == m) return i == n;
        if (i == n) {
            for (int k = j; k < m; k++) {
                if (p.charAt(k) != '*') return false;
            }
            return true;
        }
        if (p.charAt(j) == '*') {
            return solve(i, j + 1, s, p) || solve(i + 1, j, s, p);
        }
        if (p.charAt(j) == '?' || p.charAt(j) == s.charAt(i)) {
            return solve(i + 1, j + 1, s, p);
        }
        return false;
    }

    public boolean wildCard(String str, String pat) {
        return solve(0, 0, str, pat);
    }
}`,
        lineByLineNotes: [
          "Checking `i == n` ensures patterns like `\"***\"` match empty string `\"\"`.",
          "Consecutive `'*'` characters without collapsing cause redundant exponential branching in the brute-force recursion.",
        ],
        equivalenceNote:
          "Both C++ and Java implement the identical recursive wildcard matching logic.",
      },
      complexity: {
        time: "O(2^(N + M))",
        space: "O(N + M)",
        timeExplanation:
          "Each `'*'` splits into two recursive calls, causing exponential blowup on patterns containing multiple `'*'`s.",
        spaceExplanation:
          "Recursion stack depth is bounded by `N + M`.",
      },
    },
    optimized: {
      label: "Two-Pointer Greedy Star-Backtracking (O(1) Space)",
      intuition: {
        thinking:
          "We do not need to keep a stack or DP table of earlier `'*'` positions: only the MOST RECENT `'*'` ever matters, because any match achieved by expanding an earlier `'*'` can be absorbed by expanding the latest `'*'` instead!",
        coreIdea:
          "Maintain pointers `i` in `str`, `j` in `pat`, `starIdx = -1` (last seen `'*'`), and `matchIdx = 0` (position in `str` when that `'*'` was seen). Advance `i, j` on literal/`'?'` match. On `pat[j] == '*'`, record `starIdx = j, matchIdx = i` and advance `j` (optimistically matching 0 chars). On mismatch, if `starIdx != -1`, rewind `j = starIdx + 1` and advance `i = ++matchIdx`; else return `false`. After `i == n`, skip trailing `'*'`s in `pat` and check `j == m`.",
        whyItWorks:
          "Greedily trying 0 characters at `starIdx` and incrementally expanding `matchIdx` by 1 upon mismatch finds the earliest valid match for the subpattern between consecutive `'*'`s, requiring no backtracking to earlier `'*'`s.",
        bruteForceBottleneck:
          "Explores exponential combinations across every `'*'` in `pat` using recursion stack space.",
        eliminatedWork:
          "Replaces recursive branching and `O(N * M)` DP tables with four integer pointers (`i, j, starIdx, matchIdx`) in `O(1)` space.",
        techniqueUsed: "Two-Pointer Greedy Backtracking to Last Star",
        comparisonWithBruteForce:
          "Drops time from `O(2^(N+M))` to `O(N * M)` worst-case (`O(N + M)` typical) and space from `O(N + M)` to `O(1)`.",
      },
      visual: {
        title: 'Two-Pointer Star Backtracking on "xyza" vs "x*z"',
        caption: "starIdx=1 absorbs 'y', matches 'z', then mismatches at 'a' -> rewinds to matchIdx=3 and fails.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Match 'x', Hit '*'",
              statusNote: "starIdx=1, matchIdx=1",
              cells: [
                { label: "i=1 ('y')", highlight: "accent" },
                { label: "j=2 ('z')", highlight: "accent" },
              ],
            },
            {
              stepTitle: "'y' != 'z' -> Backtrack",
              statusNote: "matchIdx=2, i=2",
              cells: [
                { label: "* absorbs 'y'", highlight: "warn" },
                { label: "z==z => i=3, j=3" },
              ],
            },
            {
              stepTitle: "Trailing 'a' Fails",
              statusNote: "i=3 ('a'), j=3 (end)",
              cells: [
                { label: "rewind matchIdx=3", highlight: "warn" },
                { label: "'a'!='z' => false", highlight: "error" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Bookmark `(starIdx, matchIdx)`",
            desc: "Remembers the latest `'*'` in `pat` and how many characters of `str` it has currently absorbed.",
          },
          {
            label: "Trailing-Star Sweep",
            desc: "Advances `j` past any remaining `'*'` characters once `i == str.length()`.",
          },
        ],
        walkthroughSteps: [
          'Match `x == x` (`i=1, j=1`), see `pat[1] = *`: set `starIdx = 1, matchIdx = 1, j = 2`.',
          '`str[1] = y != z`: rewind `j = 2`, `matchIdx = 2, i = 2`; now `z == z` gives `i = 3, j = 3`.',
          'At `i = 3 (a)`, `j == 3` mismatches, rewinds to `matchIdx = 3, i = 3, j = 2` (`a != z`), and `matchIdx = 4, i = 4` exits loop with `j = 2 != 3` -> `false`.',
        ],
      },
      algorithm: {
        steps: [
          "Initialize `i = 0`, `j = 0`, `starIdx = -1`, `matchIdx = 0`.",
          "While `i < n`:",
          "  - If `j < m && (pat[j] == '?' || pat[j] == str[i])`, increment both `i` and `j`.",
          "  - Else if `j < m && pat[j] == '*'`, set `starIdx = j`, `matchIdx = i`, and increment `j`.",
          "  - Else if `starIdx != -1`, reset `j = starIdx + 1`, increment `matchIdx`, and set `i = matchIdx`.",
          "  - Else return `false`.",
          "After the loop, advance `j` while `j < m && pat[j] == '*'`; return `j == m`.",
        ],
        pseudocode: `function wildCard(str, pat):
    i = 0; j = 0; starIdx = -1; matchIdx = 0
    while i < len(str):
        if j < len(pat) and (pat[j] == '?' or pat[j] == str[i]):
            i += 1; j += 1
        else if j < len(pat) and pat[j] == '*':
            starIdx = j; matchIdx = i; j += 1
        else if starIdx != -1:
            j = starIdx + 1; matchIdx += 1; i = matchIdx
        else:
            return false
    while j < len(pat) and pat[j] == '*':
        j += 1
    return j == len(pat)`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    bool wildCard(string str, string pat) {
        int n = static_cast<int>(str.size());
        int m = static_cast<int>(pat.size());
        int i = 0, j = 0;
        int starIdx = -1, matchIdx = 0;

        while (i < n) {
            if (j < m && (pat[j] == '?' || pat[j] == str[i])) {
                ++i;
                ++j;
            } else if (j < m && pat[j] == '*') {
                starIdx = j;
                matchIdx = i;
                ++j;
            } else if (starIdx != -1) {
                j = starIdx + 1;
                ++matchIdx;
                i = matchIdx;
            } else {
                return false;
            }
        }

        while (j < m && pat[j] == '*') {
            ++j;
        }
        return j == m;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean wildCard(String str, String pat) {
        int n = str.length();
        int m = pat.length();
        int i = 0, j = 0;
        int starIdx = -1, matchIdx = 0;

        while (i < n) {
            if (j < m && (pat.charAt(j) == '?' || pat.charAt(j) == str.charAt(i))) {
                i++;
                j++;
            } else if (j < m && pat.charAt(j) == '*') {
                starIdx = j;
                matchIdx = i;
                j++;
            } else if (starIdx != -1) {
                j = starIdx + 1;
                matchIdx++;
                i = matchIdx;
            } else {
                return false;
            }
        }

        while (j < m && pat.charAt(j) == '*') {
            j++;
        }
        return j == m;
    }
}`,
        lineByLineNotes: [
          "Checking `j < m` before reading `pat[j]` allows the loop to cleanly rewind to `starIdx` even if `pat` ended before `str` did.",
          "Zero heap allocations and no recursion make this both `O(1)` space and cache-friendly.",
        ],
        equivalenceNote:
          "Both C++ and Java implement the identical four-pointer greedy backtracking loop.",
      },
      complexity: {
        time: "O(N * M) worst-case (O(N + M) average)",
        space: "O(1)",
        timeExplanation:
          "Each rewind advances `matchIdx` by 1 up to `N` times, and between rewinds `j` advances across at most `M` pattern characters, bounding worst-case work to `O(N * M)`.",
        spaceExplanation:
          "Uses only four scalar integer variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Recursive Wildcard Search",
          optimized: "Two-Pointer Greedy Star-Backtracking",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^(N + M))",
          optimized: "O(N * M) worst-case, O(N + M) typical",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + M)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Straightforward translation of `'?'` and `'*'` rules.",
          optimized: "Strict `O(1)` space and fast early exits without DP matrix overhead.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Explodes on patterns with multiple `'*'`s.",
          optimized: "Subtler correctness proof than standard 2D/1D boolean DP.",
        },
      ],
      preferableReason:
        "Two-Pointer Greedy Star-Backtracking beats even `O(N * M)` DP in both constant factors and memory (`O(1)` space).",
      tradeoffNote:
        "A 1D boolean DP array (`O(N * M)` time, `O(M)` space) is equally valid and easier to adapt if the pattern language later adds regex `+` or character classes.",
    },
    takeaways: {
      keyConcept:
        "Only the most recent `'*'` ever needs to be bookmarked, because expanding a later `'*'` subsumes any earlier `'*'` expansion.",
      algorithmicPattern: "Two-Pointer Greedy Backtracking / String DP",
      commonMistakes: [
        "Returning `false` immediately when `j == m` inside the `while (i < n)` loop instead of letting the `starIdx != -1` branch rewind `j`.",
        "Forgetting to consume trailing `'*'` characters in `pat` after `str` is exhausted (e.g., `str = \"abc\", pat = \"abc**\"` or `str = \"\", pat = \"*\"`).",
      ],
      edgeCases: [
        "Empty string `str = \"\"` with `pat = \"***\"`: returns `true`.",
        "Empty pattern `pat = \"\"` with non-empty `str = \"a\"`: returns `false`.",
      ],
      interviewTips: [
        "Present the 2D/1D DP recurrence first (`dp[i][j] = dp[i-1][j] || dp[i][j-1]` for `'*'`), then upgrade to the `O(1)`-space greedy pointer algorithm.",
        "Pay close attention to parameter order in platform signatures: `wildCard(str, pat)` passes `str` first and `pat` second.",
      ],
      relatedProblemIds: [
        "edit-distance",
        "distinct-subsequences",
        "word-break",
      ],
    },
  },
  {
    id: "word-break",
    sequenceNumber: 429,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Word Break",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Strings", "Hashing"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/word-break",
      leetcodeUrl: "https://leetcode.com/problems/word-break/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a lowercase string `s` and a list of unique dictionary words `wordDict`, determine whether `s` can be segmented into a sequence of one or more dictionary words, where dictionary words may be reused any number of times.",
      inputFormat: "A string `s` and a list/vector of unique strings `wordDict`.",
      outputFormat:
        "Return `true` if `s` can be partitioned completely into words from `wordDict`; otherwise return `false`.",
      constraints: [
        "1 <= s.length <= 300",
        "1 <= wordDict.length <= 1000",
        "1 <= wordDict[i].length <= 20",
        "s and wordDict[i] consist only of lowercase English letters",
      ],
      examples: [
        {
          input: 's = "takeuforward", wordDict = ["take", "forward", "you", "u"]',
          output: "true",
          explanation:
            '"takeuforward" splits cleanly into ["take", "u", "forward"], all present in wordDict.',
        },
        {
          input: 's = "applepineapple", wordDict = ["apple"]',
          output: "false",
          explanation:
            '"apple" matches the prefix and suffix, but "pine" is absent from wordDict.',
        },
      ],
      starterSignatureNote:
        "C++: `bool wordBreak(string s, vector<string>& wordDict)` | Java: `public boolean wordBreak(String s, List<String> wordDict)`.",
    },
    bruteForce: {
      label: "Unmemoized Prefix-Cut Backtracking",
      intuition: {
        thinking:
          "Starting from index `idx = 0`, any valid segmentation begins with some dictionary word `s[idx..end]`. If we strip that prefix, the remaining suffix `s[end + 1..]` must itself be segmentable.",
        coreIdea:
          "Put all words from `wordDict` into a hash set `dict`. Define `canBreak(idx)`: return `true` if `idx == n`. Loop `end` from `idx` to `n - 1`; whenever `s[idx..end]` is in `dict` and `canBreak(end + 1)` returns `true`, return `true`. Otherwise return `false`.",
        whyItWorks:
          "Tries every possible first split boundary and recursively verifies the remainder, finding a valid segmentation whenever one exists.",
      },
      visual: {
        title: 'Prefix Segmentation Search on s = "takeuforward"',
        caption: "Successful cut path matches \"take\" (0..3), \"u\" (4..4), and \"forward\" (5..11).",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 210,
          nodes: [
            { id: "i0", x: 200, y: 26, label: 'idx=0: "takeuforward"', highlight: "accent" },
            { id: "i4", x: 140, y: 86, label: 'idx=4: "uforward"', sub: 'cut "take"', highlight: "success" },
            { id: "dead", x: 300, y: 86, label: "other cuts", sub: "not in dict", highlight: "warn" },
            { id: "i5", x: 140, y: 142, label: 'idx=5: "forward"', sub: 'cut "u"', highlight: "success" },
            { id: "i12", x: 140, y: 194, label: "idx=12: true", sub: 'cut "forward"', highlight: "success" },
          ],
          edges: [
            { from: "i0", to: "i4", label: '"take"', highlight: true },
            { from: "i0", to: "dead", dashed: true },
            { from: "i4", to: "i5", label: '"u"', highlight: true },
            { from: "i5", to: "i12", label: '"forward"', highlight: true },
          ],
        },
        components: [
          {
            label: "Dictionary Hash Set",
            desc: "Tests whether candidate substring `s[idx..end]` exists in `wordDict`.",
          },
          {
            label: "Suffix Recursion `canBreak(idx)`",
            desc: "Re-attempts suffix splits from `idx` without caching failed indices.",
          },
        ],
        walkthroughSteps: [
          'At `idx = 0`, substrings `"t"`, `"ta"`, `"tak"` miss `dict`; `"take"` matches, recursing to `idx = 4`.',
          'At `idx = 4`, `"u"` matches, recursing to `idx = 5`.',
          'At `idx = 5`, `"forward"` reaches `idx = 12 == n`, returning `true`.',
        ],
      },
      algorithm: {
        steps: [
          "Insert all strings from `wordDict` into a hash set `dict`.",
          "Define `canBreak(idx)`: if `idx == n`, return `true`.",
          "For `len` from `1` to `n - idx`: extract `sub = s.substr(idx, len)`.",
          "If `dict.contains(sub)` and `canBreak(idx + len)`, return `true`.",
          "Return `false` if no valid cut works.",
        ],
        pseudocode: `function canBreak(idx, s, dict):
    if idx == len(s): return true
    for end from idx to len(s) - 1:
        if s[idx..end] in dict and canBreak(end + 1, s, dict):
            return true
    return false`,
      },
      code: {
        cpp: `#include <string>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
private:
    bool canBreak(int idx, const string& s, const unordered_set<string>& dict) {
        int n = static_cast<int>(s.size());
        if (idx == n) return true;
        for (int len = 1; idx + len <= n; ++len) {
            if (dict.count(s.substr(idx, len)) && canBreak(idx + len, s, dict)) {
                return true;
            }
        }
        return false;
    }

public:
    bool wordBreak(string s, vector<string>& wordDict) {
        unordered_set<string> dict(wordDict.begin(), wordDict.end());
        return canBreak(0, s, dict);
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean canBreak(int idx, String s, Set<String> dict) {
        int n = s.length();
        if (idx == n) return true;
        for (int end = idx + 1; end <= n; end++) {
            if (dict.contains(s.substring(idx, end)) && canBreak(end, s, dict)) {
                return true;
            }
        }
        return false;
    }

    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        return canBreak(0, s, dict);
    }
}`,
        lineByLineNotes: [
          "Returning `true` immediately when `idx == n` short-circuits the search once a full segmentation is found.",
          "Without memoizing failed indices `idx`, overlapping failing prefixes like `\"aaaa...ab\"` with `[\"a\", \"aa\", \"aaa\"]` cause exponential backtracking.",
        ],
        equivalenceNote:
          "Both C++ and Java build a hash set from `wordDict` and run identical unmemoized prefix-cut backtracking.",
      },
      complexity: {
        time: "O(2^N * N)",
        space: "O(N + D * L)",
        timeExplanation:
          "Every character boundary can either split or stay merged in the worst case (e.g., `\"aaa...ab\"` with `[\"a\", \"aa\", ...]`), triggering `O(2^N)` calls with substring slicing.",
        spaceExplanation:
          "Hash set stores `D` dictionary words of length up to `L`, and recursion stack reaches depth `N`.",
      },
    },
    optimized: {
      label: "Length-Bounded Bottom-Up Tabulation DP",
      intuition: {
        thinking:
          "Whether `s[0..i-1]` is segmentable depends only on `i`, never on how earlier cuts were chosen. Furthermore, dictionary words have bounded length `maxLen <= 20`, so we never need to look back more than `maxLen` characters.",
        coreIdea:
          "Insert `wordDict` into a hash set and record `maxWordLen`. Maintain `dp[0..n]` where `dp[0] = true`. For `i = 1 .. n`, check word lengths `L` from `1` to `min(i, maxWordLen)`: if `dp[i - L]` is `true` and `s[i - L .. i - 1]` is in the dictionary, mark `dp[i] = true` and `break`.",
        whyItWorks:
          "Computing `dp[i]` in ascending order guarantees `dp[i - L]` is already finalized, and breaking as soon as one valid split is found avoids redundant work at position `i`.",
        bruteForceBottleneck:
          "Re-tests identical failing suffix positions `idx` exponentially many times.",
        eliminatedWork:
          "Evaluates each prefix length `i` once and caps the inner word-length check to `maxWordLen` (`<= 20`).",
        techniqueUsed: "1D Prefix Segmentation DP with Length Pruning",
        comparisonWithBruteForce:
          "Improves time from `O(2^N * N)` to `O(N * maxWordLen^2 + D * L)` using `O(N + D * L)` space.",
      },
      visual: {
        title: '1D DP Array on s = "takeuforward" (maxWordLen = 7)',
        caption: "dp[i] is true at boundaries 0, 4 (\"take\"), 5 (\"u\"), and 12 (\"forward\").",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "T", highlight: "success" },
            { index: "1:t", value: "F" },
            { index: "2:a", value: "F" },
            { index: "3:k", value: "F" },
            { index: "4:e", value: "T (take)", highlight: "success" },
            { index: "5:u", value: "T (u)", highlight: "success" },
            { index: "6..11", value: "F" },
            { index: "12:d", value: "T (forward)", highlight: "success" },
          ],
          pointers: [
            { label: "dp[12] = true", cellIndex: 7, color: "success" },
          ],
          bracket: { from: 0, to: 7, label: "Valid cuts at 0 -> 4 -> 5 -> 12" },
        },
        components: [
          {
            label: "Boolean Prefix Array `dp[0..n]`",
            desc: "`dp[i]` indicates whether `s[0..i-1]` can be broken into valid dictionary words.",
          },
          {
            label: "Max Word Length Bound",
            desc: "Limits backward checks from `i` to `L <= min(i, maxWordLen)` (`<= 20`).",
          },
        ],
        walkthroughSteps: [
          'Build `dict = {"take", "forward", "you", "u"}` with `maxWordLen = 7` and `dp[0] = true`.',
          'At `i = 4`, `dp[0]` is true and `"take"` is in `dict`, setting `dp[4] = true`; at `i = 5`, `dp[4]` and `"u"` set `dp[5] = true`.',
          'At `i = 12`, `L = 7` checks `dp[5]` (`true`) and `"forward"` (in `dict`), setting `dp[12] = true`.',
        ],
      },
      algorithm: {
        steps: [
          "Insert all words from `wordDict` into hash set `dict` and track `maxLen = max(word.length())`.",
          "Create boolean array `dp` of size `n + 1` with `dp[0] = true`.",
          "For `i` from `1` to `n`: loop `len` from `1` to `min(i, maxLen)`.",
          "If `dp[i - len]` is `true` and `s.substr(i - len, len)` is in `dict`, set `dp[i] = true` and break.",
          "Return `dp[n]`.",
        ],
        pseudocode: `function wordBreak(s, wordDict):
    dict = set(wordDict)
    maxLen = max(len(w) for w in wordDict)
    dp = array(len(s) + 1, false); dp[0] = true
    for i from 1 to len(s):
        for L from 1 to min(i, maxLen):
            if dp[i - L] and s[i - L .. i - 1] in dict:
                dp[i] = true
                break
    return dp[len(s)]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        unordered_set<string> dict;
        int maxLen = 0;
        for (const string& w : wordDict) {
            dict.insert(w);
            maxLen = max(maxLen, static_cast<int>(w.size()));
        }

        int n = static_cast<int>(s.size());
        vector<bool> dp(n + 1, false);
        dp[0] = true;

        for (int i = 1; i <= n; ++i) {
            int limit = min(i, maxLen);
            for (int len = 1; len <= limit; ++len) {
                if (dp[i - len] && dict.count(s.substr(i - len, len))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[n];
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>();
        int maxLen = 0;
        for (String w : wordDict) {
            dict.add(w);
            if (w.length() > maxLen) {
                maxLen = w.length();
            }
        }

        int n = s.length();
        boolean[] dp = new boolean[n + 1];
        dp[0] = true;

        for (int i = 1; i <= n; i++) {
            int limit = Math.min(i, maxLen);
            for (int len = 1; len <= limit; len++) {
                if (dp[i - len] && dict.contains(s.substring(i - len, i))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[n];
    }
}`,
        lineByLineNotes: [
          "Checking `dp[i - len]` BEFORE calling `substr`/`substring` skips hash lookups whenever the preceding prefix isn't reachable.",
          "Bounding `len <= min(i, maxLen)` keeps the inner loop at most 20 iterations regardless of `s.length()`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical length-bounded bottom-up DP over `dp[0..n]`.",
      },
      complexity: {
        time: "O(N * maxLen^2 + D * maxLen)",
        space: "O(N + D * maxLen)",
        timeExplanation:
          "Building `dict` takes `O(D * maxLen)`. Each of `N` positions checks up to `maxLen` lengths, slicing and hashing a substring of length `<= maxLen`.",
        spaceExplanation:
          "Stores `dp` of size `N + 1` and up to `D` words in the hash set.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Prefix-Cut Backtracking",
          optimized: "Length-Bounded 1D Tabulation DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N * N)",
          optimized: "O(N * maxLen^2 + D * maxLen)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + D * maxLen)",
          optimized: "O(N + D * maxLen)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple recursive segmentation check.",
          optimized: "Avoids revisiting failing indices; `maxLen` pruning keeps inner work tiny.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential TLE on adversarial inputs like `\"aaa...ab\"`.",
          optimized: "Slices temporary substrings per check (can be eliminated using a Trie).",
        },
      ],
      preferableReason:
        "1D Tabulation with `maxLen` pruning eliminates exponential recomputation and solves `N <= 300` in fractions of a millisecond.",
      tradeoffNote:
        "Inserting `wordDict` into a Trie (or checking `string_view` in C++) removes substring allocations in the inner loop, reducing time to `O(N * maxLen + D * maxLen)`.",
    },
    takeaways: {
      keyConcept:
        "A prefix `s[0..i-1]` is valid iff there exists a dictionary word `s[i-L..i-1]` whose starting boundary `i - L` is already valid (`dp[i - L] == true`).",
      algorithmicPattern: "1D Prefix Partition DP",
      commonMistakes: [
        "Using greedy longest-match or shortest-match segmentation instead of DP (fails when `" + '"apple"' + "` matches early instead of a longer word or vice versa).",
        "Checking `s.substr(...)` inside the hash set BEFORE checking `dp[i - len]`, wasting substring allocations on unreachable prefixes.",
      ],
      edgeCases: [
        "Reusing the same word multiple times (`s = \"appleapple\"`, `wordDict = [\"apple\"]`): returns `true`.",
        "Prefix matches exist, but final suffix fails (`\"applepineapple\"`, `[\"apple\"]`): returns `false`.",
      ],
      interviewTips: [
        "Highlight the `maxLen` bound (`wordDict[i].length <= 20`) to show why checking lengths `1..min(i, maxLen)` beats iterating over all 1000 words in `wordDict`.",
        "Mention the Trie optimization to avoid repeated substring allocations when `s` is very long.",
      ],
      relatedProblemIds: [
        "palindrome-partitioning-ii-",
        "partition-array-for-maximum-sum",
        "wildcard-matching",
      ],
    },
  },
  {
    id: "count-palindromic-subsequences",
    sequenceNumber: 430,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-strings",
    topicTitle: "DP on strings",
    title: "Count Palindromic Subsequences",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Strings"],
    patternTags: ["String DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/count-palindromic-subsequences",
      leetcodeUrl: "https://leetcode.com/problems/count-palindromic-subsequences/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a lowercase English string `s` of length up to 30, return the total count of non-empty palindromic subsequences in `s`. Subsequences at different index positions are counted separately even if they produce identical strings.",
      inputFormat: "A lowercase English string `s`.",
      outputFormat:
        "Return an integer equal to the total number of non-empty palindromic subsequences (no modulo required).",
      constraints: [
        "1 <= s.length <= 30",
        "s consists only of lowercase English letters",
        "Count all valid palindromic index subsequences (need not be distinct strings)",
      ],
      examples: [
        {
          input: 's = "abcd"',
          output: "4",
          explanation:
            'Only the four single-character subsequences ("a", "b", "c", "d") are palindromic.',
        },
        {
          input: 's = "aab"',
          output: "4",
          explanation:
            'The valid palindromic subsequences are "a" (idx 0), "a" (idx 1), "b" (idx 2), and "aa" (idx 0,1).',
        },
      ],
      starterSignatureNote:
        "C++: `int countPalSubseq(const string& s)` | Java: `public int countPalSubseq(String s)`.",
    },
    bruteForce: {
      label: "Subsequence Enumeration with Palindrome Check",
      intuition: {
        thinking:
          "Since every non-empty subsequence is defined by choosing a subset of indices, we can generate all `2^N - 1` non-empty subsequences and increment a counter whenever a subsequence reads the same forwards and backwards.",
        coreIdea:
          "Recursively build `curr` by either picking `s[idx]` or skipping `s[idx]` for `idx = 0 .. n - 1`. At `idx == n`, if `curr` is non-empty and palindromic, return `1`; else return `0`.",
        whyItWorks:
          "Directly tests every index subset once, automatically counting equal-string subsequences at distinct index subsets separately.",
      },
      visual: {
        title: 'Subsequence Enumeration Tree on s = "aab"',
        caption: "Out of 7 non-empty index subsets, 4 form palindromes: \"a\" (x2), \"b\", and \"aa\".",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "root", x: 210, y: 26, label: '"" (idx=0)', highlight: "accent" },
            { id: "a0", x: 115, y: 84, label: '"a" (idx 0)', highlight: "success" },
            { id: "s0", x: 305, y: 84, label: '"" (skip 0)' },
            { id: "aa", x: 60, y: 152, label: '"aa" (+1)', sub: '"aab" (no)', highlight: "success" },
            { id: "a0only", x: 165, y: 152, label: '"a" (+1)', sub: '"ab" (no)', highlight: "success" },
            { id: "a1", x: 260, y: 152, label: '"a" (+1)', sub: '"ab" (no)', highlight: "success" },
            { id: "b", x: 360, y: 152, label: '"b" (+1)', sub: '"" (empty)', highlight: "success" },
          ],
          edges: [
            { from: "root", to: "a0", label: "pick a0", highlight: true },
            { from: "root", to: "s0", label: "skip a0" },
            { from: "a0", to: "aa", label: "pick a1", highlight: true },
            { from: "a0", to: "a0only", label: "skip a1" },
            { from: "s0", to: "a1", label: "pick a1" },
            { from: "s0", to: "b", label: "skip a1" },
          ],
        },
        components: [
          {
            label: "Subset Generator",
            desc: "Explores all `2^N` include/exclude combinations across `s[0..n-1]`.",
          },
          {
            label: "Palindrome Verifier",
            desc: "Two-pointer check verifies `curr[l] == curr[r]` at leaf `idx == n`.",
          },
        ],
        walkthroughSteps: [
          'Generate all 7 non-empty index subsets of `"aab"`.',
          'Subsets `"a"` (idx 0), `"a"` (idx 1), `"b"` (idx 2), and `"aa"` (idx 0, 1) pass the palindrome check.',
          'Subsets `"ab"` (twice) and `"aab"` fail, yielding total `4`.',
        ],
      },
      algorithm: {
        steps: [
          "Write `isPal(str)` using two inward pointers `l = 0, r = str.length() - 1`.",
          "Define `dfs(idx, curr)`: if `idx == n`, return `(curr.nonEmpty() && isPal(curr)) ? 1 : 0`.",
          "Add `dfs(idx + 1, curr)` (skip) and `dfs(idx + 1, curr + s[idx])` (pick).",
          "Return `dfs(0, \"\")`.",
        ],
        pseudocode: `function dfs(idx, curr):
    if idx == len(s):
        return 1 if len(curr) > 0 and isPal(curr) else 0
    return dfs(idx + 1, curr) + dfs(idx + 1, curr + s[idx])`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
private:
    bool isPal(const string& t) {
        int l = 0, r = static_cast<int>(t.size()) - 1;
        while (l < r) {
            if (t[l++] != t[r--]) return false;
        }
        return true;
    }

    int dfs(int idx, const string& s, string& curr) {
        if (idx == static_cast<int>(s.size())) {
            return (!curr.empty() && isPal(curr)) ? 1 : 0;
        }
        int total = dfs(idx + 1, s, curr);
        curr.push_back(s[idx]);
        total += dfs(idx + 1, s, curr);
        curr.pop_back();
        return total;
    }

public:
    int countPalSubseq(const string& s) {
        string curr;
        return dfs(0, s, curr);
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean isPal(StringBuilder sb) {
        int l = 0, r = sb.length() - 1;
        while (l < r) {
            if (sb.charAt(l++) != sb.charAt(r--)) return false;
        }
        return true;
    }

    private int dfs(int idx, String s, StringBuilder curr) {
        if (idx == s.length()) {
            return (curr.length() > 0 && isPal(curr)) ? 1 : 0;
        }
        int total = dfs(idx + 1, s, curr);
        curr.append(s.charAt(idx));
        total += dfs(idx + 1, s, curr);
        curr.deleteCharAt(curr.length() - 1);
        return total;
    }

    public int countPalSubseq(String s) {
        return dfs(0, s, new StringBuilder());
    }
}`,
        lineByLineNotes: [
          "Mutating a shared `curr` buffer (`push_back`/`pop_back` in C++, `append`/`deleteCharAt` in Java) avoids allocating strings at every node.",
          "With `n <= 30`, `2^30 ~ 10^9` is far too slow for large test cases, motivating inclusion-exclusion DP.",
        ],
        equivalenceNote:
          "Both C++ and Java enumerate every index subset and count those passing the two-pointer palindrome check.",
      },
      complexity: {
        time: "O(N * 2^N)",
        space: "O(N)",
        timeExplanation:
          "Visits all `2^N` index subsets and checks palindromicity in `O(N)` per leaf.",
        spaceExplanation:
          "Uses `O(N)` recursion stack and `O(N)` character buffer.",
      },
    },
    optimized: {
      label: "1D Inclusion-Exclusion Interval DP",
      intuition: {
        thinking:
          "For any substring `s[l..r]`, every palindromic subsequence either omits `s[l]`, omits `s[r]`, or uses both `s[l]` and `s[r]` (valid only when `s[l] == s[r]`). Inclusion-exclusion counts all three cases without double counting.",
        coreIdea:
          "Let `dp[l][r]` be the count of non-empty palindromic subsequences in `s[l..r]`. When `s[l] != s[r]`, `dp[l][r] = dp[l + 1][r] + dp[l][r - 1] - dp[l + 1][r - 1]` (subtracting the intersection counted twice). When `s[l] == s[r]`, we also add `1` (the pair `{l, r}` itself) plus `dp[l + 1][r - 1]` (wrapping every inner palindrome with `s[l]` and `s[r]`), which cancels `-dp[l + 1][r - 1]` to give `1 + dp[l + 1][r] + dp[l][r - 1]`. Compress to a 1D array `dp[r]` scanning `l = n - 1` down to `0`.",
        whyItWorks:
          "Adding `1 + dp[l + 1][r - 1]` when `s[l] == s[r]` accounts for every new palindrome formed by wrapping an inner palindrome (or wrapping nothing) with endpoints `l` and `r`, cleanly cancelling the inclusion-exclusion overlap term.",
        bruteForceBottleneck:
          "Enumerates `2^N` subsets one by one (`~10^9` operations at `N = 30`).",
        eliminatedWork:
          "Evaluates only `N * (N + 1) / 2` substring intervals (`<= 465` iterations for `N = 30`) in `O(N)` memory.",
        techniqueUsed: "1D Space-Compressed Inclusion-Exclusion Interval DP",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N * 2^N)` to `O(N^2)` using `O(N)` space.",
      },
      visual: {
        title: 'Inclusion-Exclusion DP Table on s = "aab"',
        caption: "When s[l]==s[r], dp = 1 + down + left; when s[l]!=s[r], dp = down + left - diag.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["l=0(a)", "l=1(a)", "l=2(b)"],
          colHeaders: ["r=0(a)", "r=1(a)", "r=2(b)"],
          cells: [
            [{ value: "1" }, { value: "3 (1+1+1)", highlight: "accent" }, { value: "4 (2+3-1)", highlight: "success" }],
            [{ value: "0" }, { value: "1" }, { value: "2 (1+1-0)", highlight: "warn" }],
            [{ value: "0" }, { value: "0" }, { value: "1" }],
          ],
          footnote: "Answer = dp[0][2] = 4.",
        },
        components: [
          {
            label: "1D Array `dp[r]`",
            desc: "Stores count of non-empty palindromic subsequences in `s[l..r]`.",
          },
          {
            label: "Diagonal Tracker `prevDiag`",
            desc: "Holds `dp[l + 1][r - 1]` needed for inclusion-exclusion subtraction when `s[l] != s[r]`.",
          },
        ],
        walkthroughSteps: [
          'At `l = 2`: `dp[2] = 1`. At `l = 1`: `dp[1] = 1`, `a != b` gives `dp[2] = 1 + 1 - 0 = 2`.',
          'At `l = 0`: `dp[0] = 1, prevDiag = 0`. For `r = 1`: `a == a` sets `dp[1] = 1 + 1 + 1 = 3` (saving `prevDiag = 1`).',
          'For `r = 2`: `a != b` sets `dp[2] = dp[2](2) + dp[1](3) - prevDiag(1) = 4`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `n = s.length()`. Allocate `dp` of size `n` initialized to `0` (using 64-bit `long` / `long long` internally).",
          "Iterate `l` from `n - 1` down to `0`: set `dp[l] = 1` and `prevDiag = 0`.",
          "For `r` from `l + 1` to `n - 1`: save `temp = dp[r]`.",
          "If `s[l] == s[r]`, set `dp[r] = 1 + dp[r] + dp[r - 1]`; else set `dp[r] = dp[r] + dp[r - 1] - prevDiag`. Update `prevDiag = temp`.",
          "Return `static_cast<int>(dp[n - 1])`.",
        ],
        pseudocode: `function countPalSubseq(s):
    n = len(s)
    dp = array(n, 0)
    for l from n - 1 down to 0:
        dp[l] = 1; prevDiag = 0
        for r from l + 1 to n - 1:
            temp = dp[r]
            if s[l] == s[r]: dp[r] = 1 + dp[r] + dp[r - 1]
            else: dp[r] = dp[r] + dp[r - 1] - prevDiag
            prevDiag = temp
    return dp[n - 1]`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int countPalSubseq(const string& s) {
        int n = static_cast<int>(s.size());
        if (n == 0) return 0;
        vector<long long> dp(n, 0);

        for (int l = n - 1; l >= 0; --l) {
            dp[l] = 1;
            long long prevDiag = 0; // dp[l + 1][l] == 0
            for (int r = l + 1; r < n; ++r) {
                long long temp = dp[r];
                if (s[l] == s[r]) {
                    dp[r] = 1 + dp[r] + dp[r - 1];
                } else {
                    dp[r] = dp[r] + dp[r - 1] - prevDiag;
                }
                prevDiag = temp;
            }
        }
        return static_cast<int>(dp[n - 1]);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countPalSubseq(String s) {
        int n = s.length();
        if (n == 0) return 0;
        long[] dp = new long[n];

        for (int l = n - 1; l >= 0; l--) {
            dp[l] = 1;
            long prevDiag = 0; // dp[l + 1][l] == 0
            for (int r = l + 1; r < n; r++) {
                long temp = dp[r];
                if (s.charAt(l) == s.charAt(r)) {
                    dp[r] = 1 + dp[r] + dp[r - 1];
                } else {
                    dp[r] = dp[r] + dp[r - 1] - prevDiag;
                }
                prevDiag = temp;
            }
        }
        return (int) dp[n - 1];
    }
}`,
        lineByLineNotes: [
          "Since `n <= 30`, the maximum count (`2^30 - 1 = 1,073,741,823`) fits in a 32-bit signed `int`, and using `long long`/`long` prevents temporary overflow during `dp[r] + dp[r - 1]`.",
          "Notice that `s[l] == s[r]` cancels `-prevDiag` with `+prevDiag` cleanly, leaving `1 + dp[r] + dp[r - 1]`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical 1D inclusion-exclusion interval DP.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Evaluates `N * (N - 1) / 2` substring pairs `(l, r)` in `O(1)` time each.",
        spaceExplanation:
          "Uses a single 1D array of length `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Subsequence Enumeration + Palindrome Check",
          optimized: "1D Inclusion-Exclusion Interval DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * 2^N)",
          optimized: "O(N^2)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero inclusion-exclusion math needed.",
          optimized: "Runs ~465 ops instead of ~10^9 ops at `N = 30`, in `O(N)` space.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Completely times out past `N ~ 22`.",
          optimized: "Only counts non-distinct index subsequences (distinct palindromic subsequences require tracking next/prev occurrences of each letter).",
        },
      ],
      preferableReason:
        "Inclusion-Exclusion Interval DP collapses `O(N * 2^N)` enumeration into `O(N^2)` arithmetic updates in `O(N)` space.",
      tradeoffNote:
        "Be careful not to confuse this with LeetCode 730 (Count *Different* Palindromic Subsequences), which deduplicates equal strings and uses `prevSame`/`nextSame` boundaries instead of simple inclusion-exclusion.",
    },
    takeaways: {
      keyConcept:
        "Counting all palindromic index subsequences uses inclusion-exclusion on endpoints `(l, r)`: `+dp[l+1][r-1]` cancels `-dp[l+1][r-1]` when `s[l] == s[r]`.",
      algorithmicPattern: "Inclusion-Exclusion Interval DP",
      commonMistakes: [
        "Forgetting `- dp[l + 1][r - 1]` when `s[l] != s[r]`, which double-counts every palindrome strictly inside `s[l+1..r-1]`.",
        "Taking modulo `10^9 + 7` when the problem statement explicitly states no modulo is taken (for `n = 30` all equal letters, `2^30 - 1` > `10^9 + 7`).",
      ],
      edgeCases: [
        "All distinct characters (`\"abcd\"`): returns `n` (only length-1 palindromes).",
        "All identical characters (`\"aaa\"`): returns `2^n - 1` (`7`).",
      ],
      interviewTips: [
        "Clarify immediately whether duplicate string values at different index sets should be counted separately (this problem) or deduplicated (LeetCode 730).",
        "Derive `1 + dp[l+1][r] + dp[l][r-1]` algebraically from `(dp[l+1][r] + dp[l][r-1] - dp[l+1][r-1]) + (1 + dp[l+1][r-1])`.",
      ],
      relatedProblemIds: [
        "longest-palindromic-subsequence",
        "palindrome-partitioning-ii-",
        "distinct-subsequences",
      ],
    },
  },
  {
    id: "matrix-chain-multiplication",
    sequenceNumber: 431,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--mcm-dp",
    topicTitle: "MCM DP",
    title: "Matrix chain multiplication",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Interval / Partition DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/matrix-chain-multiplication",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` of size `n` where matrix `A_i` (`1 <= i < n`) has dimensions `nums[i - 1] x nums[i]`, determine the minimum total scalar multiplications needed to compute the product `A_1 * A_2 * ... * A_{n-1}` by choosing an optimal parenthesization.",
      inputFormat: "An integer array `nums` of length `n >= 2`.",
      outputFormat:
        "Return an integer representing the minimum scalar multiplication cost.",
      constraints: [
        "2 <= n <= 100",
        "1 <= nums[i] <= 100",
      ],
      examples: [
        {
          input: "nums = [10, 15, 20, 25]",
          output: "8000",
          explanation:
            "Parenthesizing as (A1 * A2) * A3 costs 10*15*20 + 10*20*25 = 3000 + 5000 = 8000, beating A1 * (A2 * A3) which costs 15*20*25 + 10*15*25 = 11250.",
        },
        {
          input: "nums = [4, 2, 3]",
          output: "24",
          explanation:
            "With two matrices A1 (4x2) and A2 (2x3), the only product costs 4 * 2 * 3 = 24 multiplications.",
        },
      ],
      starterSignatureNote:
        "C++: `int matrixMultiplication(vector<int>& nums)` | Java: `public int matrixMultiplication(int[] nums)`.",
    },
    bruteForce: {
      label: "Unmemoized Partition Recursion",
      intuition: {
        thinking:
          "Any full parenthesization of matrices `A_i .. A_j` must make one outermost multiplication `(A_i .. A_k) * (A_{k+1} .. A_j)` for some split index `k` between `i` and `j - 1`.",
        coreIdea:
          "Define `solve(i, j)` as the minimum cost to multiply matrices `A_i .. A_j`. Base case `i == j` returns `0` (a single matrix requires no multiplications). Otherwise try every `k` from `i` to `j - 1`: total cost is `solve(i, k) + solve(k + 1, j) + nums[i - 1] * nums[k] * nums[j]`, returning the minimum.",
        whyItWorks:
          "Multiplying `(A_i..A_k)` of dimension `nums[i - 1] x nums[k]` by `(A_{k+1}..A_j)` of dimension `nums[k] x nums[j]` always costs `nums[i - 1] * nums[k] * nums[j]` scalar multiplications, regardless of internal parenthesizations.",
      },
      visual: {
        title: "Split Tree on nums = [10, 15, 20, 25] (A1, A2, A3)",
        caption: "Splitting at k=2 yields (A1*A2)*A3 = 8000, beating k=1 which yields 11250.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 205,
          nodes: [
            { id: "r13", x: 200, y: 26, label: "solve(1, 3)", sub: "A1 * A2 * A3", highlight: "accent" },
            { id: "k1", x: 110, y: 92, label: "k=1: A1*(A2*A3)", sub: "0 + 7500 + 3750", highlight: "warn" },
            { id: "k2", x: 290, y: 92, label: "k=2: (A1*A2)*A3", sub: "3000 + 0 + 5000", highlight: "success" },
            { id: "v1", x: 110, y: 164, label: "11250", highlight: "warn" },
            { id: "v2", x: 290, y: 164, label: "8000 (min)", highlight: "success" },
          ],
          edges: [
            { from: "r13", to: "k1", label: "k=1" },
            { from: "r13", to: "k2", label: "k=2", highlight: true },
            { from: "k1", to: "v1" },
            { from: "k2", to: "v2", highlight: true },
          ],
        },
        components: [
          {
            label: "Split Index `k` (`i <= k < j`)",
            desc: "Partitions matrix range `[i..j]` into independent left `[i..k]` and right `[k+1..j]` subchains.",
          },
          {
            label: "Merge Cost `nums[i-1]*nums[k]*nums[j]`",
            desc: "Computes exact scalar multiplications for multiplying the two resulting matrices.",
          },
        ],
        walkthroughSteps: [
          "Call `solve(1, 3)` for 3 matrices `A1(10x15), A2(15x20), A3(20x25)`.",
          "Split `k = 1`: `solve(1, 1) + solve(2, 3) + 10*15*25 = 0 + 7500 + 3750 = 11250`.",
          "Split `k = 2`: `solve(1, 2) + solve(3, 3) + 10*20*25 = 3000 + 0 + 5000 = 8000`; return `8000`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(i, j)`: if `i >= j`, return `0`.",
          "Initialize `best = INT_MAX`.",
          "For `k` from `i` to `j - 1`, compute `cost = solve(i, k) + solve(k + 1, j) + nums[i - 1] * nums[k] * nums[j]` and update `best = min(best, cost)`.",
          "Return `solve(1, n - 1)`.",
        ],
        pseudocode: `function solve(i, j, nums):
    if i >= j: return 0
    best = INF
    for k from i to j - 1:
        cost = solve(i, k) + solve(k + 1, j) + nums[i - 1] * nums[k] * nums[j]
        best = min(best, cost)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int i, int j, const vector<int>& nums) {
        if (i >= j) return 0;
        int best = INT_MAX;
        for (int k = i; k < j; ++k) {
            int cost = solve(i, k, nums)
                     + solve(k + 1, j, nums)
                     + nums[i - 1] * nums[k] * nums[j];
            best = min(best, cost);
        }
        return best;
    }

public:
    int matrixMultiplication(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        return solve(1, n - 1, nums);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int i, int j, int[] nums) {
        if (i >= j) return 0;
        int best = Integer.MAX_VALUE;
        for (int k = i; k < j; k++) {
            int cost = solve(i, k, nums)
                     + solve(k + 1, j, nums)
                     + nums[i - 1] * nums[k] * nums[j];
            if (cost < best) {
                best = cost;
            }
        }
        return best;
    }

    public int matrixMultiplication(int[] nums) {
        return solve(1, nums.length - 1, nums);
    }
}`,
        lineByLineNotes: [
          "1-based matrix indexing (`1 .. n - 1`) maps cleanly to dimensions `nums[i - 1] x nums[i]`.",
          "When `n = 2` (1 matrix), `i == j == 1` returns `0` immediately.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical unmemoized interval-partition recursion.",
      },
      complexity: {
        time: "O(2^N) / exponential (Omega(4^N / N^(3/2)) Catalan)",
        space: "O(N)",
        timeExplanation:
          "Without caching `(i, j)`, overlapping matrix intervals are recomputed exponentially across all parenthesizations.",
        spaceExplanation:
          "Recursion stack depth reaches at most `N`.",
      },
    },
    optimized: {
      label: "Bottom-Up Interval DP (Length-Ordered Tabulation)",
      intuition: {
        thinking:
          "There are only `O(N^2)` contiguous matrix subchains `[i..j]`. Computing shorter chains before longer chains ensures every `dp[i][k]` and `dp[k + 1][j]` needed for `dp[i][j]` is already finalized.",
        coreIdea:
          "Allocate `dp[n][n]` initialized to `0`. Iterate subchain matrix count `len` from `2` to `n - 1`, and starting matrix `i` from `1` to `n - len` (`j = i + len - 1`). Compute `dp[i][j] = min_{i <= k < j} (dp[i][k] + dp[k + 1][j] + nums[i - 1] * nums[k] * nums[j])`. Return `dp[1][n - 1]`.",
        whyItWorks:
          "Since both `[i..k]` and `[k+1..j]` have strictly fewer than `len` matrices, increasing `len` from `2` up to `n - 1` respects the topological dependency order of interval DP.",
        bruteForceBottleneck:
          "Exponentially recalculates identical `(i, j)` subchains across split trees.",
        eliminatedWork:
          "Stores each of the `O(N^2)` subchain costs once and loops `k` in `O(N)` per cell.",
        techniqueUsed: "Bottom-Up Interval (MCM) Dynamic Programming",
        comparisonWithBruteForce:
          "Reduces time from exponential to `O(N^3)` using `O(N^2)` space, easily handling `N <= 100`.",
      },
      visual: {
        title: "Interval DP Table on nums = [10, 15, 20, 25]",
        caption: "Diagonal dp[i][i] = 0; length-2 chains fill first, then dp[1][3] = 8000.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["i=1 (A1)", "i=2 (A2)", "i=3 (A3)"],
          colHeaders: ["j=1 (A1)", "j=2 (A2)", "j=3 (A3)"],
          cells: [
            [{ value: "0" }, { value: "3000", highlight: "accent" }, { value: "8000", highlight: "success" }],
            [{ value: "-" }, { value: "0" }, { value: "7500", highlight: "warn" }],
            [{ value: "-" }, { value: "-" }, { value: "0" }],
          ],
          footnote: "dp[1][3] = min(0 + 7500 + 3750, 3000 + 0 + 5000) = 8000.",
        },
        components: [
          {
            label: "Interval Table `dp[i][j]`",
            desc: "Stores minimum multiplication cost for multiplying matrices `A_i .. A_j`.",
          },
          {
            label: "Chain Length Outer Loop",
            desc: "Processes `len = 2, 3, ..., n - 1` so all shorter subchains are ready.",
          },
        ],
        walkthroughSteps: [
          "Initialize diagonal `dp[i][i] = 0` for `i = 1..3`.",
          "`len = 2`: `dp[1][2] = 10*15*20 = 3000`; `dp[2][3] = 15*20*25 = 7500`.",
          "`len = 3`: `dp[1][3] = min(0 + 7500 + 10*15*25, 3000 + 0 + 10*20*25) = min(11250, 8000) = 8000`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 2`, return `0`.",
          "Create 2D table `dp[n][n]` initialized to `0`.",
          "For `len` from `2` to `n - 1`: for `i` from `1` to `n - len`, set `j = i + len - 1` and `dp[i][j] = INT_MAX`.",
          "Loop `k` from `i` to `j - 1`: `dp[i][j] = min(dp[i][j], dp[i][k] + dp[k + 1][j] + nums[i - 1] * nums[k] * nums[j])`.",
          "Return `dp[1][n - 1]`.",
        ],
        pseudocode: `function matrixMultiplication(nums):
    n = len(nums)
    if n <= 2: return 0
    dp = matrix(n, n, 0)
    for length from 2 to n - 1:
        for i from 1 to n - length:
            j = i + length - 1
            dp[i][j] = INF
            for k from i to j - 1:
                cost = dp[i][k] + dp[k + 1][j] + nums[i - 1] * nums[k] * nums[j]
                dp[i][j] = min(dp[i][j], cost)
    return dp[1][n - 1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
public:
    int matrixMultiplication(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        if (n <= 2) return 0;

        vector<vector<int>> dp(n, vector<int>(n, 0));

        for (int len = 2; len < n; ++len) {
            for (int i = 1; i <= n - len; ++i) {
                int j = i + len - 1;
                int best = INT_MAX;
                for (int k = i; k < j; ++k) {
                    int cost = dp[i][k] + dp[k + 1][j] + nums[i - 1] * nums[k] * nums[j];
                    best = min(best, cost);
                }
                dp[i][j] = best;
            }
        }
        return dp[1][n - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int matrixMultiplication(int[] nums) {
        int n = nums.length;
        if (n <= 2) return 0;

        int[][] dp = new int[n][n];

        for (int len = 2; len < n; len++) {
            for (int i = 1; i <= n - len; i++) {
                int j = i + len - 1;
                int best = Integer.MAX_VALUE;
                for (int k = i; k < j; k++) {
                    int cost = dp[i][k] + dp[k + 1][j] + nums[i - 1] * nums[k] * nums[j];
                    if (cost < best) {
                        best = cost;
                    }
                }
                dp[i][j] = best;
            }
        }
        return dp[1][n - 1];
    }
}`,
        lineByLineNotes: [
          "Max possible answer for `n <= 100, nums[i] <= 100` is `< 100 * 100^3 = 10^8`, fitting comfortably inside signed 32-bit `int`.",
          "Alternatively, iterating `i` from `n - 1` down to `1` and `j` from `i + 1` to `n - 1` produces the exact same dependency order.",
        ],
        equivalenceNote:
          "Both C++ and Java fill the upper-triangular `dp[i][j]` table in identical chain-length order.",
      },
      complexity: {
        time: "O(N^3)",
        space: "O(N^2)",
        timeExplanation:
          "Three nested loops (`len`, `i`, `k`) evaluate `~N^3 / 6` split candidates in `O(1)` each.",
        spaceExplanation:
          "Stores the `N x N` interval DP matrix.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Interval-Partition Recursion",
          optimized: "Bottom-Up Interval DP (`O(N^3)`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N) / Catalan exponential",
          optimized: "O(N^3)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N^2)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No `N x N` table allocation.",
          optimized: "Solves `N <= 100` in < 1 ms and easily records optimal split indices `k` if parenthesization string is needed.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Intractable once `n >= 20`.",
          optimized: "Cubic runtime (though Hu-Shing polygon triangulation solves MCM in `O(N log N)` for specialized settings).",
        },
      ],
      preferableReason:
        "Bottom-Up Interval DP is the canonical `O(N^3)` solution for `N <= 100`, eliminating exponential recomputation and recursion stack overhead.",
      tradeoffNote:
        "Storing `split[i][j] = k` alongside `dp[i][j]` lets you reconstruct the exact parenthesized expression `((A1A2)A3)` in `O(N)` extra time.",
    },
    takeaways: {
      keyConcept:
        "Matrix Chain Multiplication is the archetype of Partition / Interval DP: iterate by subproblem length `len`, split at every `k in [i, j - 1]`, and combine left + right + merge cost.",
      algorithmicPattern: "Interval / Partition DP (MCM Pattern)",
      commonMistakes: [
        "Using `0 <= i < n` instead of `1 <= i < n` without adjusting `nums[i - 1]`, causing out-of-bounds reads or off-by-one dimension errors.",
        "Iterating `i` ascending and `j` ascending when filling `dp[i][j]`: `dp[k + 1][j]` would not be computed yet!",
      ],
      edgeCases: [
        "Only 1 matrix (`nums.length == 2`): `0` multiplications required.",
        "Two matrices (`nums = [4, 2, 3]`): only one product `4 * 2 * 3 = 24`.",
      ],
      interviewTips: [
        "Draw the upper-triangular DP matrix and explain why filling by diagonal length `len = 2 .. n - 1` (or `i` descending, `j` ascending) respects subproblem dependencies.",
        "Connect this pattern directly to Burst Balloons, Minimum Cost to Cut a Stick, and Boolean Parenthesization.",
      ],
      relatedProblemIds: [
        "burst-balloons",
        "minimum-cost-to-cut-the-stick",
        "different-ways-to-evaluate-a-boolean-expression",
      ],
    },
  },
  {
    id: "burst-balloons",
    sequenceNumber: 432,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--mcm-dp",
    topicTitle: "MCM DP",
    title: "Burst balloons",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Interval / Partition DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/burst-balloons",
      leetcodeUrl: "https://leetcode.com/problems/burst-balloons/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given `n` balloons with integer values `nums[0..n-1]`, bursting balloon `i` awards `nums[left] * nums[i] * nums[right]` coins (using `1` for out-of-bounds boundaries), where `left` and `right` are its current surviving neighbors. Return the maximum total coins obtainable by bursting all balloons.",
      inputFormat: "An integer array `nums` of length `n`.",
      outputFormat:
        "Return an integer equal to the maximum coins collected after bursting every balloon.",
      constraints: [
        "1 <= n <= 300",
        "1 <= nums[i] <= 100",
      ],
      examples: [
        {
          input: "nums = [3, 1, 5, 8]",
          output: "167",
          explanation:
            "Bursting 1 (3*1*5=15) -> 5 (3*5*8=120) -> 3 (1*3*8=24) -> 8 (1*8*1=8) totals 15 + 120 + 24 + 8 = 167.",
        },
        {
          input: "nums = [1, 2, 3, 4]",
          output: "40",
          explanation:
            "Burst 3 (2*3*4=24) -> 2 (1*2*4=8) -> 1 (1*1*4=4) -> 4 (1*4*1=4) for 40 coins.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxCoins(vector<int>& nums)` | Java: `public int maxCoins(int[] nums)`.",
    },
    bruteForce: {
      label: "Permuting Next Balloon to Burst (Backtracking)",
      intuition: {
        thinking:
          "Think forward: at each step, pick any surviving balloon `k`, collect `left * cur[k] * right`, remove `cur[k]`, and recurse on the remaining `n - 1` balloons.",
        coreIdea:
          "Maintain the current list of unburst balloons `cur`. If `cur` is empty, return `0`. Loop `k = 0 .. cur.size() - 1`: compute `coins = left * cur[k] * right`, remove `cur[k]`, add `solve(nextCur)`, and return the maximum over all `k`.",
        whyItWorks:
          "Exhaustively tries all `N!` bursting orders and computes the exact simulation score of each.",
      },
      visual: {
        title: "Forward Burst Simulation on [3, 1, 5, 8]",
        caption: "Optimal sequence bursts 1, then 5, then 3, then 8 for 15 + 120 + 24 + 8 = 167.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Burst 1 (idx 1)",
              statusNote: "+ 3*1*5 = 15",
              cells: [
                { label: "3" },
                { label: "5" },
                { label: "8" },
                { label: "sum=15", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Burst 5 (idx 1)",
              statusNote: "+ 3*5*8 = 120",
              cells: [
                { label: "3" },
                { label: "8" },
                { label: "sum=135", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Burst 3 -> Burst 8",
              statusNote: "+ 1*3*8 + 1*8*1",
              cells: [
                { label: "24 + 8" },
                { label: "total=167", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Surviving Balloon List `cur`",
            desc: "Dynamic array shrinking by 1 on each burst step.",
          },
          {
            label: "Permutation Explorer",
            desc: "Tries every surviving index `k` first and recurses on the reduced list.",
          },
        ],
        walkthroughSteps: [
          "Try bursting each of `[3, 1, 5, 8]` first; bursting `1` leaves `[3, 5, 8]` with `+15`.",
          "Next burst `5` (`3*5*8 = +120`), leaving `[3, 8]`.",
          "Burst `3` (`1*3*8 = +24`) and finally `8` (`1*8*1 = +8`), reaching maximum `167`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(cur)`: if `cur` is empty, return `0`.",
          "Initialize `best = 0`.",
          "For each `k` from `0` to `cur.size() - 1`: compute `left = (k == 0 ? 1 : cur[k - 1])`, `right = (k + 1 == cur.size() ? 1 : cur[k + 1])`, and `gain = left * cur[k] * right`.",
          "Build `next` without `cur[k]`, update `best = max(best, gain + solve(next))`, and return `best`.",
        ],
        pseudocode: `function solve(cur):
    if cur is empty: return 0
    best = 0
    for k from 0 to len(cur) - 1:
        left = 1 if k == 0 else cur[k - 1]
        right = 1 if k + 1 == len(cur) else cur[k + 1]
        next = cur without index k
        best = max(best, left * cur[k] * right + solve(next))
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(const vector<int>& cur) {
        int m = static_cast<int>(cur.size());
        if (m == 0) return 0;
        int best = 0;
        for (int k = 0; k < m; ++k) {
            int left = (k == 0) ? 1 : cur[k - 1];
            int right = (k + 1 == m) ? 1 : cur[k + 1];
            vector<int> next;
            next.reserve(m - 1);
            for (int i = 0; i < m; ++i) {
                if (i != k) next.push_back(cur[i]);
            }
            best = max(best, left * cur[k] * right + solve(next));
        }
        return best;
    }

public:
    int maxCoins(vector<int>& nums) {
        return solve(nums);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(List<Integer> cur) {
        int m = cur.size();
        if (m == 0) return 0;
        int best = 0;
        for (int k = 0; k < m; k++) {
            int left = (k == 0) ? 1 : cur.get(k - 1);
            int right = (k + 1 == m) ? 1 : cur.get(k + 1);
            List<Integer> next = new ArrayList<>(m - 1);
            for (int i = 0; i < m; i++) {
                if (i != k) next.add(cur.get(i));
            }
            best = Math.max(best, left * cur.get(k) * right + solve(next));
        }
        return best;
    }

    public int maxCoins(int[] nums) {
        List<Integer> list = new ArrayList<>(nums.length);
        for (int x : nums) list.add(x);
        return solve(list);
    }
}`,
        lineByLineNotes: [
          "Forward removal creates dependencies between left and right subarrays because bursting `k` makes `k - 1` and `k + 1` adjacent.",
          "Factorial branching (`N!`) becomes infeasible past `N = 10`, motivating reverse-thinking interval DP.",
        ],
        equivalenceNote:
          "Both C++ and Java simulate all `N!` bursting permutations identically.",
      },
      complexity: {
        time: "O(N! * N)",
        space: "O(N^2)",
        timeExplanation:
          "Explores all `N!` permutations of bursting orders, copying an `O(N)` array at each step.",
        spaceExplanation:
          "Recursion stack reaches depth `N` with `O(N)` array copies per frame.",
      },
    },
    optimized: {
      label: "Reverse-Thinking Interval DP (Last Balloon in Range)",
      intuition: {
        thinking:
          "Picking the *first* balloon to burst couples the left and right halves because their boundary neighbors change. Instead, pick which balloon `k` is burst **LAST** inside an interval `[i..j]`!",
        coreIdea:
          "Pad `arr = [1, ...nums, 1]` of size `n + 2`. Define `dp[i][j]` as the maximum coins obtained by bursting all balloons in `[i..j]` (`1 <= i <= j <= n`), assuming `arr[i - 1]` and `arr[j + 1]` remain unburst until after `[i..j]` finishes. Try each `k in [i..j]` as the **last** balloon burst in `[i..j]`: `dp[i][j] = max(dp[i][k - 1] + dp[k + 1][j] + arr[i - 1] * arr[k] * arr[j + 1])`.",
        whyItWorks:
          "When `k` is the very last balloon burst inside `[i..j]`, all balloons in `[i..k-1]` and `[k+1..j]` are already gone, so `k`'s neighbors are guaranteed to be `arr[i - 1]` and `arr[j + 1]`! Moreover, `[i..k-1]` and `[k+1..j]` never interact across `k`, making them completely independent subproblems.",
        bruteForceBottleneck:
          "Simulates `N!` interdependent burst orders because choosing the first balloon alters neighbors.",
        eliminatedWork:
          "Reverses perspective to the *last* balloon in `[i..j]`, decoupling subproblems into `O(N^2)` intervals.",
        techniqueUsed: "Reverse-Perspective Interval (MCM) DP",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N! * N)` to `O(N^3)` using `O(N^2)` space.",
      },
      visual: {
        title: "Padded Interval DP Table on [1, 3, 1, 5, 8, 1]",
        caption: "dp[i][j] tries each k in [i..j] as the last balloon burst; dp[1][4] = 167 (k=4, value 8 last).",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["i=1(3)", "i=2(1)", "i=3(5)", "i=4(8)"],
          colHeaders: ["j=1(3)", "j=2(1)", "j=3(5)", "j=4(8)"],
          cells: [
            [{ value: "3" }, { value: "30" }, { value: "159" }, { value: "167", highlight: "success" }],
            [{ value: "0" }, { value: "15" }, { value: "135", highlight: "accent" }, { value: "159" }],
            [{ value: "0" }, { value: "0" }, { value: "40" }, { value: "48" }],
            [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "40" }],
          ],
          footnote: "At dp[1][4], k=4 (last burst=8): dp[1][3] (159) + 0 + 1*8*1 = 167.",
        },
        components: [
          {
            label: "Sentinel-Padded Array `arr`",
            desc: "Prepends and appends `1` (`[1, 3, 1, 5, 8, 1]`) so boundary lookups `arr[i - 1]` and `arr[j + 1]` never go out of bounds.",
          },
          {
            label: "Last-Balloon Split `k`",
            desc: "Multiplies `arr[i - 1] * arr[k] * arr[j + 1]` and adds independent subintervals `dp[i][k - 1]` and `dp[k + 1][j]`.",
          },
        ],
        walkthroughSteps: [
          "Build `arr = [1, 3, 1, 5, 8, 1]` and `(n + 2) x (n + 2)` table `dp` initialized to `0`.",
          "Fill `len = 1` (`dp[1][1]=3, dp[2][2]=15, dp[3][3]=40, dp[4][4]=40`), then `len = 2` (`dp[2][3]=135`), then `len = 3` (`dp[1][3]=159`).",
          "For `dp[1][4]`, `k = 4` (burst `8` last) yields `dp[1][3] (159) + 0 + 1*8*1 = 167`.",
        ],
      },
      algorithm: {
        steps: [
          "Create padded array `arr` of size `n + 2` with `arr[0] = arr[n + 1] = 1` and `arr[1..n] = nums[0..n-1]`.",
          "Allocate `(n + 2) x (n + 2)` DP table `dp` initialized to `0`.",
          "Iterate interval length `len` from `1` to `n`, and `i` from `1` to `n - len + 1` (`j = i + len - 1`).",
          "For `k` from `i` to `j`: `dp[i][j] = max(dp[i][j], dp[i][k - 1] + dp[k + 1][j] + arr[i - 1] * arr[k] * arr[j + 1])`.",
          "Return `dp[1][n]`.",
        ],
        pseudocode: `function maxCoins(nums):
    n = len(nums)
    arr = [1] + nums + [1]
    dp = matrix(n + 2, n + 2, 0)
    for length from 1 to n:
        for i from 1 to n - length + 1:
            j = i + length - 1
            for k from i to j:
                coins = dp[i][k - 1] + dp[k + 1][j] + arr[i - 1] * arr[k] * arr[j + 1]
                dp[i][j] = max(dp[i][j], coins)
    return dp[1][n]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxCoins(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        vector<int> arr(n + 2, 1);
        for (int i = 0; i < n; ++i) {
            arr[i + 1] = nums[i];
        }

        vector<vector<int>> dp(n + 2, vector<int>(n + 2, 0));

        for (int len = 1; len <= n; ++len) {
            for (int i = 1; i <= n - len + 1; ++i) {
                int j = i + len - 1;
                int best = 0;
                for (int k = i; k <= j; ++k) {
                    int coins = dp[i][k - 1] + dp[k + 1][j] + arr[i - 1] * arr[k] * arr[j + 1];
                    best = max(best, coins);
                }
                dp[i][j] = best;
            }
        }
        return dp[1][n];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxCoins(int[] nums) {
        int n = nums.length;
        int[] arr = new int[n + 2];
        arr[0] = 1;
        arr[n + 1] = 1;
        for (int i = 0; i < n; i++) {
            arr[i + 1] = nums[i];
        }

        int[][] dp = new int[n + 2][n + 2];

        for (int len = 1; len <= n; len++) {
            for (int i = 1; i <= n - len + 1; i++) {
                int j = i + len - 1;
                int best = 0;
                for (int k = i; k <= j; k++) {
                    int coins = dp[i][k - 1] + dp[k + 1][j] + arr[i - 1] * arr[k] * arr[j + 1];
                    if (coins > best) {
                        best = coins;
                    }
                }
                dp[i][j] = best;
            }
        }
        return dp[1][n];
    }
}`,
        lineByLineNotes: [
          "Size `(n + 2) x (n + 2)` ensures `dp[i][k - 1]` (when `k == i`) and `dp[k + 1][j]` (when `k == j`) safely read `0` without bounds checks.",
          "Maximum coins for `n = 300, nums[i] = 100` is bounded by `300 * 100^3 = 3 * 10^8 < INT_MAX`.",
        ],
        equivalenceNote:
          "Both C++ and Java pad boundaries with `1` and run identical bottom-up interval DP.",
      },
      complexity: {
        time: "O(N^3)",
        space: "O(N^2)",
        timeExplanation:
          "Three nested loops over `len`, `i`, and `k` perform `~N^3 / 6` constant-time transitions.",
        spaceExplanation:
          "Allocates an `(N + 2) x (N + 2)` DP table.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Forward Permutation Simulation (`N!`)",
          optimized: "Reverse-Thinking Interval DP (Last Balloon)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N! * N)",
          optimized: "O(N^3)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N^2)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mimics bursting one balloon at a time.",
          optimized: "Decouples left and right intervals completely; solves `N = 300` comfortably.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Explodes factorially beyond `N = 10`.",
          optimized: "Requires the non-obvious inversion from 'first burst' to 'last burst'.",
        },
      ],
      preferableReason:
        "Switching from 'first balloon burst' to 'last balloon burst' breaks circular neighbor dependencies and yields a clean `O(N^3)` interval DP.",
      tradeoffNote:
        "This exact 'think of the last element removed' inversion also unlocks Minimum Cost to Merge Stones and Remove Boxes.",
    },
    takeaways: {
      keyConcept:
        "When removing elements creates neighbor dependencies between left and right subproblems, reverse the DP decision to choose which element stays until LAST.",
      algorithmicPattern: "Reverse-Perspective Interval DP (MCM Pattern)",
      commonMistakes: [
        "Multiplying `arr[k - 1] * arr[k] * arr[k + 1]` instead of `arr[i - 1] * arr[k] * arr[j + 1]` when `k` is burst last (by then, `k - 1` and `k + 1` inside `[i..j]` are already burst!).",
        "Trying to divide `[i..j]` around the *first* burst balloon, which breaks subproblem independence.",
      ],
      edgeCases: [
        "Single balloon `[7]`: padded `[1, 7, 1]`, returns `1 * 7 * 1 = 7`.",
        "Zero-valued balloons (in general variants): sentinel boundaries are still `1`, and `0`-valued balloons are safely burst without special cases.",
      ],
      interviewTips: [
        "Spend 30 seconds explaining *why* 'burst first' fails subproblem independence before introducing 'burst last'—interviewers specifically test that insight.",
        "Show how padding `arr` with `1` at indices `0` and `n + 1` eliminates all boundary `if` branches inside the `k` loop.",
      ],
      relatedProblemIds: [
        "matrix-chain-multiplication",
        "minimum-cost-to-cut-the-stick",
        "palindrome-partitioning-ii-",
      ],
    },
  },
  {
    id: "palindrome-partitioning-ii-",
    sequenceNumber: 433,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--mcm-dp",
    topicTitle: "MCM DP",
    title: "Palindrome partitioning II",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Strings"],
    patternTags: ["Interval / Partition DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/palindrome-partitioning-ii-",
      leetcodeUrl: "https://leetcode.com/problems/palindrome-partitioning-ii/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/strings/palindrome-partitioning-ii-minimum-cuts",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a lowercase English string `s`, partition `s` into contiguous substrings such that every substring is a palindrome, and return the minimum number of cuts required.",
      inputFormat: "A lowercase English string `s`.",
      outputFormat:
        "Return an integer equal to the minimum cuts needed so every piece is a palindrome.",
      constraints: [
        "1 <= s.length <= 2000",
        "s consists of only lowercase English letters",
      ],
      examples: [
        {
          input: 's = "aab"',
          output: "1",
          explanation:
            'Cutting after "aa" yields ["aa", "b"], both palindromes, using 1 cut.',
        },
        {
          input: 's = "abaaba"',
          output: "0",
          explanation:
            'The whole string "abaaba" is already a palindrome, so 0 cuts are needed.',
        },
      ],
      starterSignatureNote:
        "C++: `int minCut(string s)` | Java: `public int minCut(String s)` (package-private `class Solution`).",
    },
    bruteForce: {
      label: "Unmemoized Front-Partition Recursion",
      intuition: {
        thinking:
          "Starting at index `i`, if `s[i..n-1]` is already a palindrome we need `0` cuts. Otherwise, we can place the next cut after any palindromic prefix `s[i..j]` and recursively solve `s[j + 1..n-1]`.",
        coreIdea:
          "Define `solve(i)`: if `i == n` or `isPalindrome(s, i, n - 1)`, return `0`. Otherwise try every `j` from `i` to `n - 2`: whenever `isPalindrome(s, i, j)` holds, compute `1 + solve(j + 1)` and return the minimum.",
        whyItWorks:
          "Checks every valid sequence of palindromic cuts from left to right and selects the partition with the fewest cuts.",
      },
      visual: {
        title: 'Front-Partition Search on s = "aab"',
        caption: "Prefix \"aa\" (0..1) is palindromic, leaving \"b\" (2..2) which is palindromic => 1 cut.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 205,
          nodes: [
            { id: "s0", x: 200, y: 26, label: 'solve(0): "aab" not pal', highlight: "accent" },
            { id: "c0", x: 110, y: 90, label: 'cut "a" | solve(1) "ab"', sub: "1 + 1 = 2", highlight: "warn" },
            { id: "c1", x: 290, y: 90, label: 'cut "aa" | solve(2) "b"', sub: "1 + 0 = 1", highlight: "success" },
            { id: "res", x: 290, y: 162, label: '"b" is pal (0 cuts)', sub: "min = 1", highlight: "success" },
          ],
          edges: [
            { from: "s0", to: "c0", label: "j=0", dashed: true },
            { from: "s0", to: "c1", label: "j=1", highlight: true },
            { from: "c1", to: "res", highlight: true },
          ],
        },
        components: [
          {
            label: "Palindrome Prefix Gate",
            desc: "Only branches at `j` when `s[i..j]` is confirmed palindromic.",
          },
          {
            label: "Zero-Cut Base Check",
            desc: "Returns `0` immediately whenever the remaining suffix `s[i..n-1]` is already a palindrome.",
          },
        ],
        walkthroughSteps: [
          'At `i = 0`, `"aab"` is not a palindrome, so try `j = 0` (`"a"`) and `j = 1` (`"aa"`).',
          'Branch `j = 0` calls `solve(1)` on `"ab"`, needing 1 more cut (`2` total).',
          'Branch `j = 1` calls `solve(2)` on `"b"`, which is palindromic (`0` more cuts), giving minimum `1`.',
        ],
      },
      algorithm: {
        steps: [
          "Implement helper `isPal(s, l, r)` scanning inward.",
          "Define `solve(i)`: if `i >= n - 1` or `isPal(s, i, n - 1)` return `0`.",
          "Initialize `best = n - 1 - i`.",
          "For `j` from `i` to `n - 2`: if `isPal(s, i, j)`, update `best = min(best, 1 + solve(j + 1))`.",
          "Return `solve(0)`.",
        ],
        pseudocode: `function solve(i):
    if i >= n - 1 or isPal(s, i, n - 1): return 0
    best = n - 1 - i
    for j from i to n - 2:
        if isPal(s, i, j):
            best = min(best, 1 + solve(j + 1))
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
private:
    bool isPal(const string& s, int l, int r) {
        while (l < r) {
            if (s[l++] != s[r--]) return false;
        }
        return true;
    }

    int solve(int i, const string& s) {
        int n = static_cast<int>(s.size());
        if (i >= n - 1 || isPal(s, i, n - 1)) return 0;
        int best = n - 1 - i;
        for (int j = i; j < n - 1; ++j) {
            if (isPal(s, i, j)) {
                best = min(best, 1 + solve(j + 1, s));
            }
        }
        return best;
    }

public:
    int minCut(string s) {
        return solve(0, s);
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean isPal(String s, int l, int r) {
        while (l < r) {
            if (s.charAt(l++) != s.charAt(r--)) return false;
        }
        return true;
    }

    private int solve(int i, String s) {
        int n = s.length();
        if (i >= n - 1 || isPal(s, i, n - 1)) return 0;
        int best = n - 1 - i;
        for (int j = i; j < n - 1; j++) {
            if (isPal(s, i, j)) {
                best = Math.min(best, 1 + solve(j + 1, s));
            }
        }
        return best;
    }

    public int minCut(String s) {
        return solve(0, s);
    }
}`,
        lineByLineNotes: [
          "Checking `isPal(s, i, n - 1)` before looping cuts off needless single-character splits when a suffix is already palindromic.",
          "Repeatedly re-checking palindromes and re-solving overlapping suffixes `solve(j + 1)` leads to exponential blowup.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical unmemoized front-partition recursion.",
      },
      complexity: {
        time: "O(N * 2^N)",
        space: "O(N)",
        timeExplanation:
          "Strings like `\"aaaa...ab\"` allow every split index `j`, exploring `O(2^N)` partitions while checking palindromes in `O(N)`.",
        spaceExplanation:
          "Recursion depth reaches at most `N`.",
      },
    },
    optimized: {
      label: "Expand-Around-Center DP (O(N^2) Time, O(N) Space)",
      intuition: {
        thinking:
          "Instead of building an `O(N^2)` `isPal` table plus an `O(N^2)` partition DP loop, notice that as we expand every odd and even palindrome center `c` from `0` to `n - 1`, whenever `s[l..r]` is a palindrome we can immediately relax `cuts[r]` using `cuts[l - 1] + 1`!",
        coreIdea:
          "Initialize `cuts[i] = i` for `i = 0 .. n - 1` (cutting every character). Iterate center `c` from `0` to `n - 1` and expand outward for both odd `(c, c)` and even `(c, c + 1)` palindromes while `l >= 0 && r < n && s[l] == s[r]`: update `cuts[r] = min(cuts[r], l == 0 ? 0 : cuts[l - 1] + 1)`. Return `cuts[n - 1]`.",
        whyItWorks:
          "Any palindrome ending at `l - 1` has its center strictly to the left of `l <= c`, so when center `c` expands, `cuts[l - 1]` is already finalized at its global minimum. Expanding directly updates `cuts[r]` in `O(N^2)` total work using only `O(N)` memory.",
        bruteForceBottleneck:
          "Re-verifies substrings and re-evaluates overlapping suffixes exponentially.",
        eliminatedWork:
          "Enumerates all maximal palindromic substrings via center expansion and stores only a single 1D `cuts[0..n-1]` array.",
        techniqueUsed: "Expand-Around-Center + 1D Front-Partition DP",
        comparisonWithBruteForce:
          "Drops time from `O(N * 2^N)` to `O(N^2)` and avoids the `O(N^2)` boolean table (using just `O(N)` space).",
      },
      visual: {
        title: 'Expand-Around-Center Relaxations on s = "aab"',
        caption: "Even center (0, 1) expands to \"aa\", setting cuts[1] = 0; odd center (2, 2) relaxes cuts[2] = 1.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0:a", value: "cuts=0", highlight: "success" },
            { index: "1:a", value: "cuts=0 (aa)", highlight: "success" },
            { index: "2:b", value: "cuts=1 (aa|b)", highlight: "accent" },
          ],
          pointers: [
            { label: "Even center (0,1)", cellIndex: 0, color: "success" },
            { label: "Final cuts[2]=1", cellIndex: 2, color: "accent" },
          ],
          bracket: { from: 0, to: 1, label: 's[0..1] == "aa" => l=0 => 0 cuts' },
        },
        components: [
          {
            label: "1D Cut Array `cuts[0..n-1]`",
            desc: "`cuts[i]` holds the minimum cuts needed to partition `s[0..i]`.",
          },
          {
            label: "Odd & Even Center Expanders",
            desc: "Each matching `[l..r]` relaxes `cuts[r]` directly without precomputing an `N x N` matrix.",
          },
        ],
        walkthroughSteps: [
          'Initialize `cuts = [0, 1, 2]` for `"aab"`.',
          'At `c = 0`: odd `(0, 0)` keeps `cuts[0] = 0`; even `(0, 1)` matches `s[0] == s[1]` (`a == a`), setting `cuts[1] = 0` (`l == 0`).',
          'At `c = 1`: odd `(1, 1)` keeps `cuts[1] = 0`; at `c = 2`: odd `(2, 2)` sets `cuts[2] = min(2, cuts[1] + 1) = 1`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `n = s.length()`. If `n <= 1`, return `0`.",
          "Initialize `cuts[i] = i` for `0 <= i < n`.",
          "Define `expand(l, r)`: while `l >= 0 && r < n && s[l] == s[r]`, set `cuts[r] = min(cuts[r], l == 0 ? 0 : cuts[l - 1] + 1)`, decrement `l`, increment `r`.",
          "For `c` from `0` to `n - 1`, call `expand(c, c)` and `expand(c, c + 1)`.",
          "Return `cuts[n - 1]`.",
        ],
        pseudocode: `function minCut(s):
    n = len(s)
    cuts = [0, 1, ..., n - 1]
    for c from 0 to n - 1:
        // odd length palindromes
        l = c; r = c
        while l >= 0 and r < n and s[l] == s[r]:
            cuts[r] = min(cuts[r], 0 if l == 0 else cuts[l - 1] + 1)
            l -= 1; r += 1
        // even length palindromes
        l = c; r = c + 1
        while l >= 0 and r < n and s[l] == s[r]:
            cuts[r] = min(cuts[r], 0 if l == 0 else cuts[l - 1] + 1)
            l -= 1; r += 1
    return cuts[n - 1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    void expand(const string& s, int l, int r, vector<int>& cuts) {
        int n = static_cast<int>(s.size());
        while (l >= 0 && r < n && s[l] == s[r]) {
            int candidate = (l == 0) ? 0 : cuts[l - 1] + 1;
            cuts[r] = min(cuts[r], candidate);
            --l;
            ++r;
        }
    }

public:
    int minCut(string s) {
        int n = static_cast<int>(s.size());
        if (n <= 1) return 0;

        vector<int> cuts(n);
        for (int i = 0; i < n; ++i) {
            cuts[i] = i;
        }

        for (int c = 0; c < n; ++c) {
            expand(s, c, c, cuts);
            expand(s, c, c + 1, cuts);
        }
        return cuts[n - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    private void expand(String s, int l, int r, int[] cuts) {
        int n = s.length();
        while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) {
            int candidate = (l == 0) ? 0 : cuts[l - 1] + 1;
            if (candidate < cuts[r]) {
                cuts[r] = candidate;
            }
            l--;
            r++;
        }
    }

    public int minCut(String s) {
        int n = s.length();
        if (n <= 1) return 0;

        int[] cuts = new int[n];
        for (int i = 0; i < n; i++) {
            cuts[i] = i;
        }

        for (int c = 0; c < n; c++) {
            expand(s, c, c, cuts);
            expand(s, c, c + 1, cuts);
        }
        return cuts[n - 1];
    }
}`,
        lineByLineNotes: [
          "Extracting `expand(s, l, r, cuts)` avoids duplicating the odd and even center loops.",
          "When `l == 0`, the entire prefix `s[0..r]` is a single palindrome, requiring `0` cuts rather than `cuts[-1] + 1`.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical center-expansion relaxations into `cuts[0..n-1]`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Each of the `2N` centers expands at most `N / 2` steps, bounding total work to `O(N^2)` (and `O(N)` on strings with short palindromes).",
        spaceExplanation:
          "Uses only a single 1D `cuts` array of size `N`, saving the `O(N^2)` palindrome table.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Front-Partition Recursion",
          optimized: "Expand-Around-Center + 1D Partition DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * 2^N)",
          optimized: "O(N^2)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mirrors cut decisions left-to-right.",
          optimized: "Eliminates the `4 MB` `isPal[2000][2000]` table while running much faster in practice on non-repetitive inputs.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential TLE beyond `N ~ 20`.",
          optimized: "Still `O(N^2)` worst-case on all-same strings like `\"aaa...a\"`.",
        },
      ],
      preferableReason:
        "Expand-Around-Center DP achieves `O(N^2)` worst-case time in just `O(N)` space without building an `N x N` boolean table.",
      tradeoffNote:
        "If `isPal[i][j]` were also needed later for reconstructing *all* minimum cuts, precomputing the `O(N^2)` `isPal` DP matrix would be worthwhile; for minimum cut count alone, `O(N)`-space center expansion is strictly leaner.",
    },
    takeaways: {
      keyConcept:
        "Front-partitioning cuts 1D-linearly (`dp[i]` instead of 2D `dp[i][j]`), and center expansion feeds palindromic intervals `[l..r]` straight into `cuts[r]` in `O(N)` space.",
      algorithmicPattern: "Front-Partition 1D DP + Center Expansion",
      commonMistakes: [
        "Using `O(N^3)` MCM-style interval DP (`dp[i][j] = min(dp[i][k] + dp[k+1][j] + 1)`) which times out at `n = 2000`, instead of 1D front partitioning (`O(N^2)`).",
        "Returning `cuts[n - 1] + 1` (number of pieces instead of number of cuts) or forgetting the `l == 0 ? 0` case.",
      ],
      edgeCases: [
        "Entire string is already a palindrome (`\"abaaba\"`): returns `0`.",
        "All distinct characters (`\"abcd\"`): returns `n - 1 = 3`.",
      ],
      interviewTips: [
        "Explain why Palindrome Partitioning II only needs 1D front-partition DP (`O(N^2)`) rather than 2D interval DP (`O(N^3)`): the cut cost does not depend on how the left piece is structured, only that it is palindromic.",
        "Highlight the space savings of Expand-Around-Center (`O(N)` space) over storing `isPal[2000][2000]` (`O(N^2)` space).",
      ],
      relatedProblemIds: [
        "partition-array-for-maximum-sum",
        "word-break",
        "count-palindromic-subsequences",
      ],
    },
  },
  {
    id: "partition-array-for-maximum-sum",
    sequenceNumber: 434,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--mcm-dp",
    topicTitle: "MCM DP",
    title: "Partition Array for Maximum Sum",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Interval / Partition DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/partition-array-for-maximum-sum",
      leetcodeUrl: "https://leetcode.com/problems/partition-array-for-maximum-sum/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` of length `n` and an integer `k`, partition `arr` into contiguous subarrays each of length at most `k`. After partitioning, every element in each subarray is replaced with that subarray's maximum value. Return the largest possible total sum.",
      inputFormat: "An integer array `arr` of length `n` and an integer `k`.",
      outputFormat:
        "Return an integer equal to the maximum achievable array sum (guaranteed to fit in a 32-bit signed integer).",
      constraints: [
        "1 <= arr.length <= 500",
        "0 <= arr[i] <= 10^9",
        "1 <= k <= arr.length",
      ],
      examples: [
        {
          input: "arr = [1, 15, 7, 9, 2, 5, 10], k = 3",
          output: "84",
          explanation:
            "Partitioning as [1, 15, 7] -> 15*3=45, [9] -> 9*1=9, and [2, 5, 10] -> 10*3=30 gives 45 + 9 + 30 = 84.",
        },
        {
          input: "arr = [2, 2, 2, 2], k = 2",
          output: "8",
          explanation:
            "Splitting into [2, 2] and [2, 2] replaces every entry with 2, giving sum 8.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxSumAfterPartitioning(vector<int>& arr, int k)` | Java: `public int maxSumAfterPartitioning(int[] arr, int k)`.",
    },
    bruteForce: {
      label: "Unmemoized Front-Partition Recursion",
      intuition: {
        thinking:
          "Starting at index `idx`, the first contiguous block can have length `1, 2, ..., k` (without exceeding `n`). Tracking the running maximum of that first block gives its replaced sum `len * blockMax` plus the optimal sum of the remaining suffix `idx + len`.",
        coreIdea:
          "Define `solve(idx)`: return `0` if `idx == n`. Loop `j` from `idx` to `min(n - 1, idx + k - 1)`, maintaining `blockMax = max(blockMax, arr[j])` and evaluating `blockMax * (j - idx + 1) + solve(j + 1)`, returning the maximum.",
        whyItWorks:
          "Tries every valid contiguous block length `1..k` at every split point, visiting every valid partition of `arr`.",
      },
      visual: {
        title: "Front-Partition Choices on arr = [1, 15, 7, 9, 2, 5, 10], k = 3",
        caption: "Choosing block [1, 15, 7] (sum 45), then [9] (sum 9), then [2, 5, 10] (sum 30) totals 84.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 215,
          nodes: [
            { id: "i0", x: 210, y: 26, label: "solve(0)", sub: "try len 1, 2, 3", highlight: "accent" },
            { id: "b1", x: 80, y: 92, label: "1*1 + solve(1)", sub: "suboptimal" },
            { id: "b2", x: 210, y: 92, label: "15*2 + solve(2)", sub: "sum < 84", highlight: "warn" },
            { id: "b3", x: 340, y: 92, label: "15*3 + solve(3)", sub: "45 + solve(3)", highlight: "success" },
            { id: "i3", x: 340, y: 152, label: "9*1 + solve(4)", sub: "9 + 30 = 39", highlight: "success" },
            { id: "i4", x: 340, y: 198, label: "10*3 = 30 => 84", highlight: "success" },
          ],
          edges: [
            { from: "i0", to: "b1", label: "len=1", dashed: true },
            { from: "i0", to: "b2", label: "len=2", dashed: true },
            { from: "i0", to: "b3", label: "len=3", highlight: true },
            { from: "b3", to: "i3", label: "[9]", highlight: true },
            { from: "i3", to: "i4", label: "[2,5,10]", highlight: true },
          ],
        },
        components: [
          {
            label: "Running `blockMax`",
            desc: "Updates `max(arr[idx..j])` incrementally in `O(1)` as `j` extends from `idx` up to `idx + k - 1`.",
          },
          {
            label: "Suffix Subproblem `solve(j + 1)`",
            desc: "Adds optimal remaining sum after closing the current block at `j`.",
          },
        ],
        walkthroughSteps: [
          "At `idx = 0`, branch `len = 3` (`[1, 15, 7]`) gives `blockMax = 15`, block sum `45`, and recurses to `solve(3)`.",
          "At `idx = 3`, picking `[9]` (`len = 1`) contributes `9` and recurses to `solve(4)`.",
          "At `idx = 4`, `[2, 5, 10]` (`len = 3`) yields `3 * 10 = 30`, totaling `45 + 9 + 30 = 84`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(idx)`: if `idx == n`, return `0`.",
          "Initialize `blockMax = 0` and `best = 0`.",
          "For `j` from `idx` to `min(n - 1, idx + k - 1)`: set `blockMax = max(blockMax, arr[j])` and `sum = blockMax * (j - idx + 1) + solve(j + 1)`.",
          "Update `best = max(best, sum)` and return `best`.",
        ],
        pseudocode: `function solve(idx):
    if idx == len(arr): return 0
    blockMax = 0; best = 0
    for j from idx to min(len(arr) - 1, idx + k - 1):
        blockMax = max(blockMax, arr[j])
        best = max(best, blockMax * (j - idx + 1) + solve(j + 1))
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    long long solve(int idx, int k, const vector<int>& arr) {
        int n = static_cast<int>(arr.size());
        if (idx == n) return 0;
        long long blockMax = 0;
        long long best = 0;
        int limit = min(n, idx + k);
        for (int j = idx; j < limit; ++j) {
            blockMax = max(blockMax, static_cast<long long>(arr[j]));
            long long cand = blockMax * (j - idx + 1) + solve(j + 1, k, arr);
            best = max(best, cand);
        }
        return best;
    }

public:
    int maxSumAfterPartitioning(vector<int>& arr, int k) {
        return static_cast<int>(solve(0, k, arr));
    }
};`,
        java: `import java.util.*;

class Solution {
    private long solve(int idx, int k, int[] arr) {
        int n = arr.length;
        if (idx == n) return 0;
        long blockMax = 0;
        long best = 0;
        int limit = Math.min(n, idx + k);
        for (int j = idx; j < limit; j++) {
            if (arr[j] > blockMax) blockMax = arr[j];
            long cand = blockMax * (j - idx + 1) + solve(j + 1, k, arr);
            if (cand > best) best = cand;
        }
        return best;
    }

    public int maxSumAfterPartitioning(int[] arr, int k) {
        return (int) solve(0, k, arr);
    }
}`,
        lineByLineNotes: [
          "Using 64-bit `long long`/`long` for `blockMax * len` guards against intermediate overflow if `arr[j]` is near `10^9` and `k` is large.",
          "Every index `idx` branches up to `k` ways, causing exponential recomputation of shared suffixes `solve(j + 1)`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical `k`-way front-partition recursion with 64-bit intermediate products.",
      },
      complexity: {
        time: "O(k^N) / exponential",
        space: "O(N)",
        timeExplanation:
          "Each index makes up to `k` recursive calls without memoizing `solve(idx)`, resulting in exponential runtime.",
        spaceExplanation:
          "Recursion stack depth is at most `N`.",
      },
    },
    optimized: {
      label: "Bottom-Up 1D Suffix DP",
      intuition: {
        thinking:
          "The optimal sum for suffix `arr[i..n-1]` depends solely on `i`, and computing `dp[i]` only queries the next `k` positions `dp[i + 1 .. i + k]`.",
        coreIdea:
          "Allocate `dp[0..n]` initialized to `0` (`dp[n] = 0`). Iterate `i` from `n - 1` down to `0`: maintain `blockMax = 0` as `j` scans from `i` to `min(n - 1, i + k - 1)`, updating `dp[i] = max(dp[i], blockMax * (j - i + 1) + dp[j + 1])`. Return `dp[0]`.",
        whyItWorks:
          "Evaluating `i` from right to left ensures every `dp[j + 1]` is finalized before `dp[i]` reads it, and incremental `blockMax` updates take `O(1)` per block length.",
        bruteForceBottleneck:
          "Repeatedly recomputes `solve(j + 1)` across overlapping partition paths.",
        eliminatedWork:
          "Caches each suffix result `dp[i]` once, cutting exponential branching down to `O(N * k)`.",
        techniqueUsed: "1D Front-Partition Bottom-Up DP",
        comparisonWithBruteForce:
          "Improves time from `O(k^N)` to `O(N * k)` while keeping space at `O(N)`.",
      },
      visual: {
        title: "1D DP Array on arr = [1, 15, 7, 9, 2, 5, 10], k = 3",
        caption: "Filling right-to-left yields dp = [84, 72, 57, 39, 30, 20, 10, 0].",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0:1", value: "dp=84", highlight: "success" },
            { index: "1:15", value: "dp=72" },
            { index: "2:7", value: "dp=57" },
            { index: "3:9", value: "dp=39", highlight: "accent" },
            { index: "4:2", value: "dp=30", highlight: "warn" },
            { index: "5:5", value: "dp=20" },
            { index: "6:10", value: "dp=10" },
            { index: "7:end", value: "dp=0" },
          ],
          pointers: [
            { label: "Answer dp[0]=84", cellIndex: 0, color: "success" },
          ],
          bracket: { from: 0, to: 2, label: "Block [1, 15, 7] => 15*3 + dp[3] = 45 + 39 = 84" },
        },
        components: [
          {
            label: "Suffix DP Array `dp[0..n]`",
            desc: "`dp[i]` stores maximum sum achievable over `arr[i..n-1]`.",
          },
          {
            label: "Bounded Block Sweep",
            desc: "Scans at most `k` steps ahead from `i`, updating `blockMax` incrementally.",
          },
        ],
        walkthroughSteps: [
          "Compute right-to-left: `dp[6] = 10`, `dp[5] = 20` (`[5, 10] -> 10*2`), `dp[4] = 30` (`[2, 5, 10] -> 10*3`).",
          "At `i = 3 (9)`: `len=1` gives `9 + dp[4] = 39`, beating `[9, 2]` (`18+20=38`) and `[9, 2, 5]` (`27+10=37`).",
          "At `i = 0`: `len=3` gives `15 * 3 + dp[3] = 45 + 39 = 84`, setting `dp[0] = 84`.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate `dp` of size `n + 1` initialized to `0` (`dp[n] = 0`).",
          "Iterate `i` from `n - 1` down to `0`.",
          "Initialize `blockMax = 0` and `best = 0`.",
          "For `j` from `i` to `min(n - 1, i + k - 1)`: update `blockMax = max(blockMax, arr[j])` and `best = max(best, blockMax * (j - i + 1) + dp[j + 1])`.",
          "Set `dp[i] = best`, and return `dp[0]`.",
        ],
        pseudocode: `function maxSumAfterPartitioning(arr, k):
    n = len(arr)
    dp = array(n + 1, 0)
    for i from n - 1 down to 0:
        blockMax = 0; best = 0
        for j from i to min(n - 1, i + k - 1):
            blockMax = max(blockMax, arr[j])
            best = max(best, blockMax * (j - i + 1) + dp[j + 1])
        dp[i] = best
    return dp[0]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxSumAfterPartitioning(vector<int>& arr, int k) {
        int n = static_cast<int>(arr.size());
        vector<long long> dp(n + 1, 0);

        for (int i = n - 1; i >= 0; --i) {
            long long blockMax = 0;
            long long best = 0;
            int limit = min(n, i + k);
            for (int j = i; j < limit; ++j) {
                blockMax = max(blockMax, static_cast<long long>(arr[j]));
                long long cand = blockMax * (j - i + 1) + dp[j + 1];
                best = max(best, cand);
            }
            dp[i] = best;
        }
        return static_cast<int>(dp[0]);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxSumAfterPartitioning(int[] arr, int k) {
        int n = arr.length;
        long[] dp = new long[n + 1];

        for (int i = n - 1; i >= 0; i--) {
            long blockMax = 0;
            long best = 0;
            int limit = Math.min(n, i + k);
            for (int j = i; j < limit; j++) {
                if (arr[j] > blockMax) blockMax = arr[j];
                long cand = blockMax * (j - i + 1) + dp[j + 1];
                if (cand > best) best = cand;
            }
            dp[i] = best;
        }
        return (int) dp[0];
    }
}`,
        lineByLineNotes: [
          "Computing `dp` from `n - 1` down to `0` keeps `dp[j + 1]` ready without needing a separate base loop.",
          "Using 64-bit `long long`/`long` prevents signed 32-bit overflow during intermediate `blockMax * len` products when `arr[j]` approaches `10^9`.",
        ],
        equivalenceNote:
          "Both C++ and Java compute identical 1D suffix DP states from `n - 1` down to `0`.",
      },
      complexity: {
        time: "O(N * k)",
        space: "O(N)",
        timeExplanation:
          "Each of the `N` indices checks at most `k` partition lengths in `O(1)` per length.",
        spaceExplanation:
          "Allocates a single 1D `dp` array of size `N + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Front-Partition Recursion",
          optimized: "Bottom-Up 1D Suffix DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(k^N)",
          optimized: "O(N * k)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly explores every block size choice.",
          optimized: "Solves `N <= 500` in under 250K operations with minimal code.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup even for small arrays.",
          optimized: "Uses `O(N)` array (can be further compressed to `O(k)` circular buffer if memory is tight).",
        },
      ],
      preferableReason:
        "1D Suffix DP eliminates exponential overlap and reduces `O(k^N)` to `O(N * k)` in clean linear space.",
      tradeoffNote:
        "Because `dp[i]` only depends on `dp[i + 1 .. i + k]`, a rolling array of size `k + 1` reduces space to `O(k)` if `k << N`.",
    },
    takeaways: {
      keyConcept:
        "Front-partitioning reduces contiguous subarray partition problems to a 1D DP scanning at most `k` steps ahead while tracking the running maximum.",
      algorithmicPattern: "1D Bounded Front-Partition DP",
      commonMistakes: [
        "Using 32-bit `int` for `blockMax * (j - i + 1)` when `arr[i]` can be up to `10^9`, causing signed overflow on intermediate candidates.",
        "Forgetting to update `blockMax` incrementally inside the `j` loop, accidentally re-scanning `[i..j]` and degrading to `O(N * k^2)`.",
      ],
      edgeCases: [
        "`k == 1`: no grouping allowed, returns sum of original array.",
        "`k == arr.length`: entire array can become one block, returning `n * max(arr)` (if all elements are non-negative).",
      ],
      interviewTips: [
        "Explain why `dp` only needs 1 dimension here (front-partitioning) compared to 2 dimensions in Matrix Chain Multiplication.",
        "Point out the `O(k)` rolling-buffer space optimization as a quick follow-up.",
      ],
      relatedProblemIds: [
        "palindrome-partitioning-ii-",
        "word-break",
        "matrix-chain-multiplication",
      ],
    },
  },
];

