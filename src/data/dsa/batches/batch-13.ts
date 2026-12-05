import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_13: DSACodingProblem[] = [
  {
    id: "maximum-points-you-can-obtain-from-cards-",
    sequenceNumber: 235,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--constant-window",
    topicTitle: "Constant Window",
    title: "Maximum Points You Can Obtain from Cards",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-points-you-can-obtain-from-cards-",
      leetcodeUrl: "https://leetcode.com/problems/maximum-points-you-can-obtain-from-cards/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/maximum-points-you-can-obtain-from-cards",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `cardScore` representing the point values of `N` cards arranged in a line and an integer `k`, pick exactly `k` cards by taking one card at a time from either the left end or the right end of the line. Return the maximum total score achievable.",
      inputFormat:
        "An integer array `cardScore` of length `N` and an integer `k` (`1 <= k <= N`).",
      outputFormat:
        "Return a single integer denoting the maximum sum obtainable by choosing `k` cards from the two ends.",
      constraints: [
        "1 <= cardScore.length <= 10^5",
        "1 <= cardScore[i] <= 10^4",
        "1 <= k <= cardScore.length",
      ],
      examples: [
        {
          input: "cardScore = [1, 2, 3, 4, 5, 6], k = 3",
          output: "15",
          explanation:
            "Taking all three cards from the right end yields 4 + 5 + 6 = 15, which beats every split that includes cards from the left.",
        },
        {
          input: "cardScore = [5, 4, 1, 8, 7, 1, 3], k = 3",
          output: "12",
          explanation:
            "Choosing two cards from the left (5 + 4) and one card from the right (3) achieves the highest total of 12.",
        },
        {
          input: "cardScore = [9, 10, 1, 2, 3, 5], k = 5",
          output: "29",
          explanation:
            "Leaving out only the minimum single card 1 in the interior leaves 9 + 10 + 2 + 3 + 5 = 29.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxScore(vector<int>& cardScore, int k)` | Java: `public int maxScore(int[] cardScore, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Exhaustive Prefix + Suffix Split Re-Summation",
      intuition: {
        thinking:
          "Any valid sequence of `k` picks from either the left or right end ends up taking some prefix of `i` cards (`0 <= i <= k`) and the remaining suffix of `k - i` cards.",
        coreIdea:
          "Loop `leftCount` from `0` to `k`. For each split, sum the first `leftCount` elements from index `0` and the last `k - leftCount` elements from index `N - 1` backward, keeping the maximum total.",
        whyItWorks:
          "Even though picks from the left and right can be interleaved in any order, the final set of chosen cards is always a contiguous prefix of length `i` unioned with a contiguous suffix of length `k - i`.",
      },
      visual: {
        title: "Prefix-Suffix Split Enumeration on [1, 2, 3, 4, 5, 6], k = 3",
        caption: "Each split (leftCount, rightCount) recomputes k additions independently.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Split (0L, 3R)",
              statusNote: "sum = 4 + 5 + 6 = 15 (best)",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "6", highlight: "success" },
              ],
            },
            {
              stepTitle: "Split (1L, 2R)",
              statusNote: "sum = 1 + 5 + 6 = 12",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "success" },
                { label: "6", highlight: "success" },
              ],
            },
            {
              stepTitle: "Split (2L, 1R)",
              statusNote: "sum = 1 + 2 + 6 = 9",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "success" },
              ],
            },
            {
              stepTitle: "Split (3L, 0R)",
              statusNote: "sum = 1 + 2 + 3 = 6",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "accent" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          { label: "Left Prefix", desc: "Takes the first i elements [0 .. i - 1] in O(i) time." },
          { label: "Right Suffix", desc: "Takes the last k - i elements [N - (k - i) .. N - 1] in O(k - i) time." },
        ],
        walkthroughSteps: [
          "Enumerate leftCount = 0, 1, 2, 3 for k = 3.",
          "Re-sum all k chosen cards from scratch on every split.",
          "Record the maximum sum across all k + 1 splits, yielding 15.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = 0` and let `n = cardScore.length`.",
          "For `leftCount` from `0` to `k`: compute `leftSum` by summing `cardScore[0 .. leftCount - 1]`.",
          "Compute `rightSum` by summing the last `k - leftCount` cards `cardScore[n - (k - leftCount) .. n - 1]`.",
          "Update `best = max(best, leftSum + rightSum)` and return `best`.",
        ],
        pseudocode: `function maxScoreBrute(cardScore, k):
    n = length(cardScore)
    best = 0
    for leftCount from 0 to k:
        sum = 0
        for i from 0 to leftCount - 1:
            sum += cardScore[i]
        for j from 0 to (k - leftCount) - 1:
            sum += cardScore[n - 1 - j]
        best = max(best, sum)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxScore(vector<int>& cardScore, int k) {
        int n = static_cast<int>(cardScore.size());
        if (k <= 0) return 0;

        int best = 0;
        // Try every split: i cards from the front, k - i cards from the back
        for (int leftCount = 0; leftCount <= k; ++leftCount) {
            int currentSum = 0;
            for (int i = 0; i < leftCount; ++i) {
                currentSum += cardScore[i];
            }
            int rightCount = k - leftCount;
            for (int j = 0; j < rightCount; ++j) {
                currentSum += cardScore[n - 1 - j];
            }
            best = max(best, currentSum);
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxScore(int[] cardScore, int k) {
        int n = cardScore.length;
        if (k <= 0) return 0;

        int best = 0;
        // Try every split: leftCount from start and k - leftCount from end
        for (int leftCount = 0; leftCount <= k; leftCount++) {
            int currentSum = 0;
            for (int i = 0; i < leftCount; i++) {
                currentSum += cardScore[i];
            }
            int rightCount = k - leftCount;
            for (int j = 0; j < rightCount; j++) {
                currentSum += cardScore[n - 1 - j];
            }
            best = Math.max(best, currentSum);
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "The outer loop fixes how many cards come from the left end (`0` through `k`), automatically determining `k - leftCount` from the right.",
          "The inner loops re-sum all `k` elements from scratch on each iteration, causing quadratic work when `k` is large.",
        ],
        equivalenceNote:
          "Both C++ and Java test all `k + 1` prefix-suffix partitions identically and return the exact maximum sum.",
      },
      complexity: {
        time: "O(k^2)",
        space: "O(1)",
        timeExplanation:
          "There are `k + 1` splits and each split sums `k` elements, giving `O(k^2)` operations (`O(N^2)` when `k = N`).",
        spaceExplanation:
          "Uses only constant scalar accumulators with no extra memory.",
      },
    },
    optimized: {
      label: "Constant-Size End-Boundary Sliding Window",
      intuition: {
        thinking:
          "Moving from split `(i, k - i)` to `(i - 1, k - i + 1)` changes only two cards: one leaves the left prefix and one enters the right suffix. Why re-sum the unchanged `k - 1` cards?",
        bruteForceBottleneck:
          "Recomputing the sum of `k` elements across `k + 1` splits takes `O(k^2)` time, which exceeds time limits when `k` approaches `10^5`.",
        coreIdea:
          "Start with the initial constant window of all `k` left cards (`leftSum = sum(cardScore[0 .. k-1])`, `rightSum = 0`). Then slide the split one step at a time: drop `cardScore[i]` from `leftSum` (`i = k - 1` down to `0`) and add `cardScore[rightIdx]` into `rightSum` (`rightIdx` moving left from `N - 1`).",
        eliminatedWork:
          "Eliminates the inner summation loops by updating the running total in `O(1)` per transition.",
        techniqueUsed: "Constant-Width Two-End Sliding Window",
        whyItWorks:
          "Every valid `k`-card selection is uniquely determined by how many cards are taken from the left (`0 .. k`). Updating `leftSum` and `rightSum` incrementally visits all `k + 1` states in exact sequence while maintaining the exact sum of the `k` selected cards.",
        comparisonWithBruteForce:
          "Reduces runtime from `O(k^2)` to `O(k)` (touching at most `2k` cards total, even faster than an `O(N)` full-array scan when `k << N`) while keeping `O(1)` space.",
      },
      visual: {
        title: "Constant Window Shift on cardScore = [1, 2, 3, 4, 5, 6], k = 3",
        caption: "Equivalently, minimizing the unchosen contiguous subarray of size N - k = 3 maximizes the remaining k cards.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "2", highlight: "dim" },
            { index: "2", value: "3", highlight: "dim" },
            { index: "3", value: "4", highlight: "success" },
            { index: "4", value: "5", highlight: "success" },
            { index: "5", value: "6", highlight: "success" },
          ],
          pointers: [
            { label: "leftDrop=-1", cellIndex: 0, color: "warn" },
            { label: "rightIdx=2", cellIndex: 3, color: "success" },
          ],
          bracket: {
            from: 0,
            to: 2,
            label: "Excluded middle window sum = 6 -> Max k-score = 21 - 6 = 15",
          },
        },
        components: [
          { label: "leftSum", desc: "Initial sum of first k cards [1, 2, 3] = 6, decremented right-to-left." },
          { label: "rightSum", desc: "Suffix sum grown from N - 1 leftward ([6] -> [5, 6] -> [4, 5, 6] = 15)." },
        ],
        walkthroughSteps: [
          "Compute initial leftSum = 1 + 2 + 3 = 6, best = 6.",
          "Drop 3, add 6 -> 3 + 6 = 9 (best = 9); drop 2, add 5 -> 1 + 11 = 12 (best = 12).",
          "Drop 1, add 4 -> 0 + 15 = 15 (best = 15); return 15.",
        ],
      },
      algorithm: {
        steps: [
          "If `k <= 0`, return `0`. Sum the first `k` elements into `leftSum` and set `best = leftSum`, `rightSum = 0`.",
          "If `k >= n`, return `leftSum` immediately.",
          "Set `rightIdx = n - 1` and loop `i` from `k - 1` down to `0`.",
          "Subtract `cardScore[i]` from `leftSum`, add `cardScore[rightIdx]` to `rightSum`, decrement `rightIdx`, and update `best = max(best, leftSum + rightSum)`.",
          "Return `best`.",
        ],
        pseudocode: `function maxScore(cardScore, k):
    n = length(cardScore)
    if k <= 0: return 0
    leftSum = 0
    for i from 0 to min(k, n) - 1:
        leftSum += cardScore[i]
    if k >= n: return leftSum
    best = leftSum
    rightSum = 0
    rightIdx = n - 1
    for i from k - 1 down to 0:
        leftSum -= cardScore[i]
        rightSum += cardScore[rightIdx]
        rightIdx -= 1
        best = max(best, leftSum + rightSum)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxScore(vector<int>& cardScore, int k) {
        int n = static_cast<int>(cardScore.size());
        if (k <= 0) return 0;

        int leftSum = 0;
        int limit = min(k, n);
        for (int i = 0; i < limit; ++i) {
            leftSum += cardScore[i];
        }
        if (k >= n) return leftSum;

        int best = leftSum;
        int rightSum = 0;
        int rightIdx = n - 1;

        // Slide one card off the left prefix and onto the right suffix at each step
        for (int i = k - 1; i >= 0; --i) {
            leftSum -= cardScore[i];
            rightSum += cardScore[rightIdx--];
            best = max(best, leftSum + rightSum);
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxScore(int[] cardScore, int k) {
        int n = cardScore.length;
        if (k <= 0) return 0;

        int leftSum = 0;
        int limit = Math.min(k, n);
        for (int i = 0; i < limit; i++) {
            leftSum += cardScore[i];
        }
        if (k >= n) return leftSum;

        int best = leftSum;
        int rightSum = 0;
        int rightIdx = n - 1;

        // Shift the k-card boundary across the two ends in O(1) per step
        for (int i = k - 1; i >= 0; i--) {
            leftSum -= cardScore[i];
            rightSum += cardScore[rightIdx--];
            best = Math.max(best, leftSum + rightSum);
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "The early return `if (k >= n) return leftSum;` handles picking all cards without sliding.",
          "With `N <= 10^5` and `cardScore[i] <= 10^4`, the maximum sum is `10^9`, fitting safely within 32-bit signed `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java slide the exact same `k`-card boundary from all-left to all-right in `O(k)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(k)",
        space: "O(1)",
        timeExplanation:
          "Builds the initial `k`-card sum in `O(k)` steps and executes `k` constant-time transitions.",
        spaceExplanation:
          "Maintains only scalar running sums and loop indices.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Re-sum every (i, k - i) prefix-suffix split",
          optimized: "Slide constant-width k-card boundary in O(1) per shift",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(k^2)`",
          optimized: "`O(k)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mirrors split enumeration without state transitions",
          optimized: "Skips interior elements entirely when k << N; handles N = 10^5 easily",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on large k (e.g. k = 5 * 10^4)",
          optimized: "Assumes card scores are picked only from ends (does not allow skipping middle picks for free)",
        },
      ],
      preferableReason:
        "Incremental boundary sliding cuts time complexity from `O(k^2)` to `O(k)` with zero extra space.",
      tradeoffNote:
        "An alternative `O(N)` formulation finds the minimum-sum contiguous window of length `N - k` and subtracts it from the total sum, which touches all `N` elements even when `k` is small.",
    },
    takeaways: {
      keyConcept:
        "Choosing `k` cards from both ends is equivalent to leaving a contiguous window of `N - k` cards untouched—or equivalently sliding a `k`-element wrap-around window.",
      algorithmicPattern: "Constant-Size Sliding Window / Complementary Subarray Minimization",
      commonMistakes: [
        "Using a greedy step that always picks `max(cardScore[left], cardScore[right])`—this fails when a huge card sits behind a small outer card (e.g., `[1, 100, 1, 2], k = 2`).",
        "Using `leftSum` and `rightSum` without checking `k == n`, where `rightIdx` could overlap `leftCount` if bounds aren't ordered properly.",
      ],
      edgeCases: [
        "`k == cardScore.length`: every card must be taken, so the answer is the sum of the entire array.",
        "`k == 1`: simply `max(cardScore[0], cardScore[n - 1])`.",
      ],
      interviewTips: [
        "Mention both the `O(k)` end-boundary slide and the `O(N)` complementary `totalSum - minWindow(N - k)` viewpoint.",
        "Point out why greedy two-pointer fails with a quick counterexample before presenting the sliding window.",
      ],
      relatedProblemIds: [
        "max-consecutive-ones-iii",
        "fruit-into-baskets",
        "binary-subarrays-with-sum",
      ],
    },
  },
  {
    id: "longest-substring-without-repeating-characters",
    sequenceNumber: 236,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--longest-and-smallest-window-problems",
    topicTitle: "Longest and Smallest Window Problems",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Core",
    topicTags: ["Strings", "Hashing"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-substring-without-repeating-characters",
      leetcodeUrl: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/longest-substring-without-repeating-characters",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s`, determine the length of the longest contiguous substring that contains no duplicate characters.",
      inputFormat: "A string `s` of length `N`.",
      outputFormat: "Return an integer representing the maximum length among all substrings with all unique characters.",
      constraints: [
        "1 <= s.length <= 5 * 10^4",
        "s contains English lowercase letters (solution handles general ASCII cleanly)",
      ],
      examples: [
        {
          input: 's = "abcddabac"',
          output: "4",
          explanation: 'The prefix "abcd" has 4 distinct characters; encountering the second "d" forces any longer window to repeat.',
        },
        {
          input: 's = "aaabbbccc"',
          output: "2",
          explanation: 'Unique-character substrings such as "ab" and "bc" have maximum length 2.',
        },
        {
          input: 's = "aaaa"',
          output: "1",
          explanation: "Since all characters are identical, every unique substring has length 1.",
        },
      ],
      starterSignatureNote:
        "C++: `int longestNonRepeatingSubstring(string& s)` | Java: `public int longestNonRepeatingSubstring(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Start-Anchored Substring Expansion with Seen Table",
      intuition: {
        thinking:
          "If we fix the starting index `i` of a substring and extend `j` rightward one character at a time, we can stop immediately as soon as `s[j]` has already appeared in `s[i .. j - 1]`.",
        coreIdea:
          "For every starting position `i` from `0` to `N - 1`, initialize a `256`-entry boolean `seen` array, advance `j` from `i` rightward while `!seen[s[j]]`, mark `seen[s[j]] = true`, and update `best = max(best, j - i + 1)`.",
        whyItWorks:
          "Every valid unique-character substring must begin at some index `i`. Extending until the first duplicate finds the longest valid substring anchored at `i`.",
      },
      visual: {
        title: 'Start-Anchored Scan on s = "abcddabac"',
        caption: "From i = 0, expansion succeeds through index 3 ('d') and breaks at index 4 ('d').",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 ('a')",
              statusNote: "stops at j = 4 ('d' repeats) -> len = 4",
              cells: [
                { label: "a", highlight: "success" },
                { label: "b", highlight: "success" },
                { label: "c", highlight: "success" },
                { label: "d", highlight: "success" },
                { label: "d", highlight: "error" },
              ],
            },
            {
              stepTitle: "i = 1 ('b')",
              statusNote: "stops at j = 4 ('d' repeats) -> len = 3",
              cells: [
                { label: "b", highlight: "accent" },
                { label: "c", highlight: "accent" },
                { label: "d", highlight: "accent" },
                { label: "d", highlight: "error" },
              ],
            },
            {
              stepTitle: "i = 4 ('d')",
              statusNote: "expands 'd','a','b' then breaks at second 'a' -> len = 3",
              cells: [
                { label: "d", highlight: "accent" },
                { label: "a", highlight: "accent" },
                { label: "b", highlight: "accent" },
                { label: "a", highlight: "error" },
              ],
            },
          ],
        },
        components: [
          { label: "Outer Anchor i", desc: "Tests every starting position 0 .. N - 1." },
          { label: "Seen Table", desc: "256-slot boolean mask reset for each anchor i." },
        ],
        walkthroughSteps: [
          'Anchor i = 0 reads "abcd" (len 4) and halts at index 4 ("d").',
          "Anchors i = 1, 2, 3 still re-scan up to index 4 unnecessarily.",
          "Maximum length recorded across all anchors is 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = 0`.",
          "For `i` from `0` to `n - 1`: allocate a `256`-slot boolean array `seen` initialized to `false`.",
          "For `j` from `i` to `n - 1`: if `seen[s[j]]` is `true`, break out of the inner loop.",
          "Otherwise mark `seen[s[j]] = true` and set `best = max(best, j - i + 1)`.",
          "Return `best`.",
        ],
        pseudocode: `function longestNonRepeatingBrute(s):
    best = 0
    for i from 0 to length(s) - 1:
        seen = array(256, false)
        for j from i to length(s) - 1:
            if seen[s[j]]: break
            seen[s[j]] = true
            best = max(best, j - i + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <string>
using namespace std;

class Solution {
public:
    int longestNonRepeatingSubstring(string& s) {
        int n = static_cast<int>(s.size());
        int best = 0;

        for (int i = 0; i < n; ++i) {
            array<bool, 256> seen{};
            for (int j = i; j < n; ++j) {
                unsigned char ch = static_cast<unsigned char>(s[j]);
                if (seen[ch]) break;
                seen[ch] = true;
                best = max(best, j - i + 1);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestNonRepeatingSubstring(String s) {
        int n = s.length();
        int best = 0;

        for (int i = 0; i < n; i++) {
            boolean[] seen = new boolean[256];
            for (int j = i; j < n; j++) {
                char ch = s.charAt(j);
                if (seen[ch]) break;
                seen[ch] = true;
                best = Math.max(best, j - i + 1);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Casting `s[j]` to `unsigned char` in C++ avoids negative array indexing on extended characters.",
          "Breaking on the first repeated character bounds inner expansion to at most the alphabet size on small alphabets, but still degrades on long unique prefixes or large character sets.",
        ],
        equivalenceNote:
          "Both C++ and Java check all candidate start positions using an identical 256-entry seen mask.",
      },
      complexity: {
        time: "O(N * min(N, Sigma))",
        space: "O(Sigma)",
        timeExplanation:
          "Each of the `N` anchors expands until a duplicate occurs, at most `min(N, Sigma)` steps (`O(N^2)` in general).",
        spaceExplanation:
          "Fixed `256`-entry boolean table per outer iteration (`O(1)` for bounded ASCII).",
      },
    },
    optimized: {
      label: "Sliding Window with Last-Seen Index Jump",
      intuition: {
        thinking:
          "When expanding `right` hits a duplicate `s[right]` whose previous position inside the current window is `p`, every start index `<= p` is guaranteed to include both copies of `s[right]`.",
        bruteForceBottleneck:
          "Restarting from `i + 1` re-scans characters already known to be distinct inside `[i + 1 .. right - 1]`.",
        coreIdea:
          "Maintain a `lastIdx[256]` table filled with `-1`. Advance `right` from `0` to `N - 1`: if `lastIdx[s[right]] >= left`, jump `left` directly to `lastIdx[s[right]] + 1` so the duplicate is expelled in `O(1)`. Update `lastIdx[s[right]] = right` and record `right - left + 1`.",
        eliminatedWork:
          "Eliminates both backward re-scanning and step-by-step left-pointer shrinking.",
        techniqueUsed: "Sliding Window with Direct Index Jumping",
        whyItWorks:
          "By invariant, `[left .. right - 1]` contains no duplicates. Checking `lastIdx[s[right]] >= left` ignores stale occurrences prior to `left`, and jumping `left` to `lastIdx[s[right]] + 1` restores uniqueness in a single `O(1)` step.",
        comparisonWithBruteForce:
          "Turns nested scanning into a strict single pass (`O(N)` instead of `O(N^2)`), visiting each index once.",
      },
      visual: {
        title: 'Last-Seen Jump Trace on s = "abcddabac"',
        caption: 'Active window [0..3] holds "abcd"; when right=4 sees "d" (lastIdx=3 >= left), left jumps directly to 4.',
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "a", highlight: "success" },
            { index: "1", value: "b", highlight: "success" },
            { index: "2", value: "c", highlight: "success" },
            { index: "3", value: "d", highlight: "success" },
            { index: "4", value: "d", highlight: "warn" },
            { index: "5", value: "a", highlight: "dim" },
            { index: "6", value: "b", highlight: "dim" },
            { index: "7", value: "a", highlight: "dim" },
            { index: "8", value: "c", highlight: "dim" },
          ],
          pointers: [
            { label: "left=0 -> 4", cellIndex: 0, color: "accent" },
            { label: "right=4 (dup d)", cellIndex: 4, color: "warn" },
          ],
          bracket: {
            from: 0,
            to: 3,
            label: 'Best unique window "abcd" (len = 4)',
          },
        },
        components: [
          { label: "lastIdx[256]", desc: "Records the most recent index seen for every ASCII character." },
          { label: "Monotonic left", desc: "Only moves forward when lastIdx[s[right]] >= left." },
        ],
        walkthroughSteps: [
          'Indices 0..3 ("a","b","c","d") have lastIdx = -1 -> window grows to [0..3], best = 4.',
          'At right = 4 ("d"), lastIdx["d"] = 3 >= left (0) -> left jumps to 3 + 1 = 4.',
          'Continue through index 8: "dabc" at [4..7] hits "a" at 7 (len 3); final answer = 4.',
        ],
      },
      algorithm: {
        steps: [
          "Create `lastIdx[256]` initialized to `-1`, and set `left = 0`, `best = 0`.",
          "Loop `right` from `0` to `n - 1`:",
          "If `lastIdx[s[right]] >= left`, move `left = lastIdx[s[right]] + 1`.",
          "Set `lastIdx[s[right]] = right` and update `best = max(best, right - left + 1)`.",
          "Return `best`.",
        ],
        pseudocode: `function longestNonRepeatingSubstring(s):
    lastIdx = array(256, -1)
    left = 0
    best = 0
    for right from 0 to length(s) - 1:
        ch = s[right]
        if lastIdx[ch] >= left:
            left = lastIdx[ch] + 1
        lastIdx[ch] = right
        best = max(best, right - left + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <string>
using namespace std;

class Solution {
public:
    int longestNonRepeatingSubstring(string& s) {
        array<int, 256> lastIdx;
        lastIdx.fill(-1);

        int left = 0;
        int best = 0;
        for (int right = 0; right < static_cast<int>(s.size()); ++right) {
            unsigned char ch = static_cast<unsigned char>(s[right]);
            // Only jump left forward if the previous occurrence lies inside [left..right-1]
            if (lastIdx[ch] >= left) {
                left = lastIdx[ch] + 1;
            }
            lastIdx[ch] = right;
            best = max(best, right - left + 1);
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestNonRepeatingSubstring(String s) {
        int[] lastIdx = new int[256];
        Arrays.fill(lastIdx, -1);

        int left = 0;
        int best = 0;
        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            // Ignore occurrences before left so left never moves backward
            if (lastIdx[ch] >= left) {
                left = lastIdx[ch] + 1;
            }
            lastIdx[ch] = right;
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "The condition `lastIdx[ch] >= left` prevents `left` from ever regressing backward when encountering a character whose last appearance was already evicted.",
          "Replacing a hash map with a `256`-int array gives `O(1)` deterministic cache-friendly lookups.",
        ],
        equivalenceNote:
          "Both C++ and Java execute an identical single pass with a 256-slot last-seen index array.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Every index `right` from `0` to `N - 1` is processed once with `O(1)` work.",
        spaceExplanation:
          "Uses a constant `256`-integer lookup table (`O(Sigma)` where `Sigma = 256`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested expansion from every index with reset seen[]",
          optimized: "Single-pass sliding window with lastIdx[] jump",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * min(N, Sigma))`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(Sigma)` (`O(1)` for ASCII)",
          optimized: "`O(Sigma)` (`O(1)` for ASCII)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal state reasoning per start index",
          optimized: "Strict single pass; zero inner loop",
        },
        {
          parameter: "Limitations",
          bruteForce: "Re-scans overlapping unique prefixes repeatedly",
          optimized: "Fixed 256-array assumes ASCII; Unicode requires a hash map",
        },
      ],
      preferableReason:
        "Jumping `left` directly via `lastIdx[ch] + 1` avoids both quadratic re-scans and inner-loop shrinking.",
      tradeoffNote:
        "For general Unicode inputs where code points exceed 255, substitute `unordered_map<char32_t, int>` / `HashMap<Character, Integer>` with `O(min(N, Sigma))` space.",
    },
    takeaways: {
      keyConcept:
        "Storing each character's latest index lets `left` leap directly past any duplicate inside the active window without shrinking one step at a time.",
      algorithmicPattern: "Variable-Length Sliding Window / Last-Seen Index Map",
      commonMistakes: [
        "Setting `left = lastIdx[ch] + 1` unconditionally without checking `lastIdx[ch] >= left`, which incorrectly moves `left` backward on stale characters (e.g., `\"abba\"`).",
        "Using size-`26` array (`s[i] - 'a'`) when inputs may contain digits, symbols, or uppercase letters.",
      ],
      edgeCases: [
        'Palindrome duplicates like `"abba"`: at the final `"a"`, `lastIdx[\'a\'] = 0 < left (2)`, so `left` must stay at `2`.',
        "Empty string `\"\"` or single character `\"z\"`: returns `0` and `1` respectively.",
      ],
      interviewTips: [
        "Walk through `\"abba\"` explicitly to justify why `left = max(left, lastIdx[ch] + 1)` is critical.",
        "Clarify character set size (lowercase vs full ASCII vs Unicode) before choosing `int[256]` vs `HashMap`.",
      ],
      relatedProblemIds: [
        "longest-substring-with-at-most-k-distinct-characters",
        "longest-repeating-character-replacement",
        "max-consecutive-ones-iii",
      ],
    },
  },
  {
    id: "max-consecutive-ones-iii",
    sequenceNumber: 237,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--longest-and-smallest-window-problems",
    topicTitle: "Longest and Smallest Window Problems",
    title: "Max Consecutive Ones III",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/max-consecutive-ones-iii",
      leetcodeUrl: "https://leetcode.com/problems/max-consecutive-ones-iii/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/max-consecutive-ones-iii",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a binary array `nums` consisting solely of `0`s and `1`s and an integer `k`, you may flip at most `k` zeros to ones. Return the maximum length of a contiguous subarray consisting entirely of `1`s after performing at most `k` flips.",
      inputFormat:
        "A binary integer array `nums` and a non-negative integer `k` (`0 <= k <= nums.length`).",
      outputFormat:
        "Return an integer representing the maximum number of consecutive `1`s obtainable.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "0 <= nums[i] <= 1",
        "0 <= k <= nums.length",
      ],
      examples: [
        {
          input: "nums = [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k = 3",
          output: "10",
          explanation:
            "Flipping the three zeros at indices 3, 4, and 5 yields ten consecutive ones covering indices [0 .. 9].",
        },
        {
          input: "nums = [0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1], k = 3",
          output: "9",
          explanation:
            "Flipping the zeros at indices 0, 1, and 5 creates nine consecutive ones across indices [0 .. 8].",
        },
        {
          input: "nums = [1, 1, 0, 0, 1], k = 3",
          output: "5",
          explanation: "There are only 2 zeros in total (<= 3), so all elements become 1.",
        },
      ],
      starterSignatureNote:
        "C++: `int longestOnes(vector<int>& nums, int k)` | Java: `public int longestOnes(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Subarray Zero-Count Scan",
      intuition: {
        thinking:
          "Flipping at most `k` zeros inside a subarray is identical to requiring that the subarray itself contains at most `k` zeros.",
        coreIdea:
          "For every start index `i`, scan `j` from `i` rightward while maintaining `zeros` in `nums[i .. j]`. Stop expanding `j` as soon as `zeros > k`, and update `best` whenever `zeros <= k`.",
        whyItWorks:
          "Since `zeros` only increases as `j` moves right, no extension beyond the `(k + 1)`-th zero starting at `i` can ever be valid.",
      },
      visual: {
        title: "Zero-Count Expansion from i = 0 on [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k = 3",
        caption: "Anchor i = 0 includes three zeros (indices 3, 4, 5) and halts upon hitting the 4th zero at index 10.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0, j = 0..9",
              statusNote: "zeros = 3 <= k -> len = 10",
              cells: [
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "0", highlight: "accent" },
                { label: "0", highlight: "accent" },
                { label: "0", highlight: "accent" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "0", highlight: "error" },
              ],
            },
            {
              stepTitle: "i = 1, j = 1..9",
              statusNote: "zeros = 3 <= k -> len = 9",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "1", highlight: "accent" },
                { label: "1", highlight: "accent" },
                { label: "0", highlight: "accent" },
                { label: "0", highlight: "accent" },
                { label: "0", highlight: "accent" },
                { label: "1", highlight: "accent" },
                { label: "1", highlight: "accent" },
                { label: "1", highlight: "accent" },
                { label: "1", highlight: "accent" },
                { label: "0", highlight: "error" },
              ],
            },
          ],
        },
        components: [
          { label: "Anchor i", desc: "Restarts zero count at 0 for each left boundary." },
          { label: "Zero Cutoff", desc: "Breaks immediately when zeros exceeds k." },
        ],
        walkthroughSteps: [
          "From i = 0, j reaches index 9 with zeros = 3, recording length 10.",
          "Index 10 triggers zeros = 4 > k, breaking out of inner loop.",
          "Subsequent anchors i = 1..10 re-traverse the same 1s and 0s redundantly.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = 0` and `n = nums.length`.",
          "For `i` from `0` to `n - 1`: set `zeros = 0`.",
          "For `j` from `i` to `n - 1`: if `nums[j] == 0`, increment `zeros`. If `zeros > k`, break.",
          "Update `best = max(best, j - i + 1)`.",
          "Return `best`.",
        ],
        pseudocode: `function longestOnesBrute(nums, k):
    best = 0
    for i from 0 to length(nums) - 1:
        zeros = 0
        for j from i to length(nums) - 1:
            if nums[j] == 0: zeros += 1
            if zeros > k: break
            best = max(best, j - i + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int longestOnes(vector<int>& nums, int k) {
        int n = static_cast<int>(nums.size());
        int best = 0;

        for (int i = 0; i < n; ++i) {
            int zeros = 0;
            for (int j = i; j < n; ++j) {
                if (nums[j] == 0) ++zeros;
                if (zeros > k) break;
                best = max(best, j - i + 1);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestOnes(int[] nums, int k) {
        int n = nums.length;
        int best = 0;

        for (int i = 0; i < n; i++) {
            int zeros = 0;
            for (int j = i; j < n; j++) {
                if (nums[j] == 0) zeros++;
                if (zeros > k) break;
                best = Math.max(best, j - i + 1);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Testing `zeros > k` before updating `best` guarantees even `k = 0` works properly when `nums[j] == 0`.",
          "All-ones arrays cause every outer index `i` to scan to `n - 1`, hitting quadratic time.",
        ],
        equivalenceNote:
          "Both C++ and Java translate the problem into longest subarray with at most `k` zeros using nested loops.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Worst case (e.g., all `1`s or `k >= N`) scans `N + (N - 1) + ... + 1 = O(N^2)` elements.",
        spaceExplanation:
          "Uses only scalar counters `zeros` and `best`.",
      },
    },
    optimized: {
      label: "Non-Shrinking Single-Pass Sliding Window",
      intuition: {
        thinking:
          "Since we only care about the maximum valid window length, once we find a valid window of size `L`, we never need to shrink our window smaller than `L`.",
        bruteForceBottleneck:
          "Re-scanning subarrays from every start index `i` wastes `O(N^2)` time when `N` reaches `10^5`.",
        coreIdea:
          "Expand `right` by 1 each iteration and count `zeros`. If `zeros > k`, advance `left` by exactly 1 (decrementing `zeros` if `nums[left] == 0`). Only update `best` when `zeros <= k`.",
        eliminatedWork:
          "Eliminates both the outer restart loop and even the inner `while` shrinking loop—each step executes `O(1)` instructions.",
        techniqueUsed: "Monotonic Non-Shrinking Sliding Window",
        whyItWorks:
          "If the window becomes invalid (`zeros > k`), shifting `left` once preserves its current width rather than shrinking it. Whenever a strictly longer valid window exists later, `zeros` will settle back `<= k` and let the window expand beyond `best`.",
        comparisonWithBruteForce:
          "Improves time from `O(N^2)` to a strict single-pass `O(N)` with `O(1)` extra space.",
      },
      visual: {
        title: "Sliding Window on [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k = 3",
        caption: "Window [0 .. 9] contains 3 zeros (flipped) and 7 ones -> length 10.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "success" },
            { index: "1", value: "1", highlight: "success" },
            { index: "2", value: "1", highlight: "success" },
            { index: "3", value: "0", highlight: "accent" },
            { index: "4", value: "0", highlight: "accent" },
            { index: "5", value: "0", highlight: "accent" },
            { index: "6", value: "1", highlight: "success" },
            { index: "7", value: "1", highlight: "success" },
            { index: "8", value: "1", highlight: "success" },
            { index: "9", value: "1", highlight: "success" },
            { index: "10", value: "0", highlight: "dim" },
          ],
          pointers: [
            { label: "left=0", cellIndex: 0, color: "accent" },
            { label: "right=9", cellIndex: 9, color: "success" },
          ],
          bracket: {
            from: 0,
            to: 9,
            label: "zeros = 3 <= k -> Max length = 10",
          },
        },
        components: [
          { label: "zeros Counter", desc: "Tracks number of 0s currently inside [left .. right]." },
          { label: "1-Step Shift", desc: "When zeros > k, shifts left by 1 so window width never decreases below best." },
        ],
        walkthroughSteps: [
          "Expand right from 0 to 9: zeros rises to 3 (<= k), raising best to 10.",
          "At right = 10 (value 0): zeros hits 4 > k, so left advances to 1 (nums[0]=1, zeros stays 4).",
          "Loop ends with best = 10 in a single O(N) pass.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `left = 0`, `zeros = 0`, `best = 0`.",
          "For `right` from `0` to `n - 1`: if `nums[right] == 0`, increment `zeros`.",
          "If `zeros > k`: if `nums[left] == 0`, decrement `zeros`; then increment `left`.",
          "If `zeros <= k`, update `best = max(best, right - left + 1)`.",
          "Return `best`.",
        ],
        pseudocode: `function longestOnes(nums, k):
    left = 0, zeros = 0, best = 0
    for right from 0 to length(nums) - 1:
        if nums[right] == 0: zeros += 1
        if zeros > k:
            if nums[left] == 0: zeros -= 1
            left += 1
        if zeros <= k:
            best = max(best, right - left + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int longestOnes(vector<int>& nums, int k) {
        int left = 0;
        int zeros = 0;
        int best = 0;

        for (int right = 0; right < static_cast<int>(nums.size()); ++right) {
            if (nums[right] == 0) ++zeros;

            // Shift left once instead of a while-loop so the window width never shrinks
            if (zeros > k) {
                if (nums[left] == 0) --zeros;
                ++left;
            }
            if (zeros <= k) {
                best = max(best, right - left + 1);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestOnes(int[] nums, int k) {
        int left = 0;
        int zeros = 0;
        int best = 0;

        for (int right = 0; right < nums.length; right++) {
            if (nums[right] == 0) zeros++;

            // Keep window non-shrinking; only update best when valid
            if (zeros > k) {
                if (nums[left] == 0) zeros--;
                left++;
            }
            if (zeros <= k) {
                best = Math.max(best, right - left + 1);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Notice `if (zeros <= k)` guards the `best` update so invalid windows carried forward at fixed size never inflate `best`.",
          "Even when `k == 0`, `left` catches up to `right + 1` on `0`s (`len = 0`) and begins fresh on `1`s.",
        ],
        equivalenceNote:
          "Both C++ and Java execute an identical single-pass non-shrinking sliding window in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Each element is visited once by `right` with constant work per step.",
        spaceExplanation:
          "Only integer counters (`left`, `zeros`, `best`) are maintained.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested start-end scan checking zeros <= k",
          optimized: "Single-pass non-shrinking sliding window",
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
          bruteForce: "Explicitly validates every contiguous slice",
          optimized: "Strict O(N) pass with no inner while-loop overhead",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exceeds time limit for N up to 10^5",
          optimized: "Non-shrinking window can temporarily hold > k zeros (requires guarding best update)",
        },
      ],
      preferableReason:
        "The single-pass sliding window reduces runtime from quadratic to strictly linear with zero extra space.",
      tradeoffNote:
        "If an interview follow-up also asks to return the exact start/end indices of a valid window at every step, swap `if (zeros > k)` for `while (zeros > k)` (still `O(2N) = O(N)`).",
    },
    takeaways: {
      keyConcept:
        "Reframe 'flip at most `k` zeros' as 'longest subarray containing at most `k` zeros'.",
      algorithmicPattern: "Non-Shrinking Longest-Window Sliding Pattern",
      commonMistakes: [
        "Forgetting `if (zeros <= k)` when using the non-shrinking `if (zeros > k)` trick, which would count an invalid window of size `best + 1`.",
        "Assuming `k >= 1`; when `k == 0`, the problem reduces to standard Max Consecutive Ones.",
      ],
      edgeCases: [
        "`k = 0`: returns the longest contiguous block of `1`s (or `0` if array is all zeros).",
        "`k >= count(0s)`: entire array length `N` is returned.",
      ],
      interviewTips: [
        "Explain both the `while (zeros > k)` (`O(2N)`) invariant and the `if (zeros > k)` (`O(N)` single-pass) optimization.",
        "Note that `nums` is streamed left-to-right cleanly if using `while` vs non-shrinking `if`.",
      ],
      relatedProblemIds: [
        "longest-substring-without-repeating-characters",
        "fruit-into-baskets",
        "longest-repeating-character-replacement",
      ],
    },
  },
  {
    id: "fruit-into-baskets",
    sequenceNumber: 238,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--longest-and-smallest-window-problems",
    topicTitle: "Longest and Smallest Window Problems",
    title: "Fruit Into Baskets",
    difficulty: "Core",
    topicTags: ["Arrays", "Hashing"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/fruit-into-baskets",
      leetcodeUrl: "https://leetcode.com/problems/fruit-into-baskets/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/fruit-into-baskets",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `fruits` where `fruits[i]` denotes the type of fruit produced by tree `i`, you have two baskets that can hold an unlimited quantity of at most one distinct fruit type each. Starting from any tree and moving continuously rightward until encountering a third fruit type, return the maximum total number of fruits you can collect.",
      inputFormat: "An integer array `fruits` of length `N`.",
      outputFormat: "Return the length of the longest contiguous subarray containing at most 2 distinct fruit types.",
      constraints: [
        "1 <= fruits.length <= 10^5",
        "0 <= fruits[i] < fruits.length",
      ],
      examples: [
        {
          input: "fruits = [1, 2, 1]",
          output: "3",
          explanation: "Only two distinct types (1 and 2) appear across the entire array, so all 3 fruits fit into the two baskets.",
        },
        {
          input: "fruits = [1, 2, 3, 2, 2]",
          output: "4",
          explanation: "Starting at index 1 picks [2, 3, 2, 2], which uses only types 2 and 3 for a total of 4 fruits.",
        },
        {
          input: "fruits = [1, 2, 3, 4, 5]",
          output: "2",
          explanation: "Every adjacent pair holds 2 distinct types, so at most 2 consecutive trees can be harvested.",
        },
      ],
      starterSignatureNote:
        "C++: `int totalFruits(vector<int>& fruits)` | Java: `public int totalFruits(int[] fruits)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Start-Anchored Distinct-Set Expansion",
      intuition: {
        thinking:
          "If we decide to start picking at tree `i`, we simply walk rightward tracking the distinct fruit types seen in a set until a third distinct type forces us to stop.",
        coreIdea:
          "For each starting index `i`, maintain an empty `set<int>`. Add `fruits[j]` for `j = i .. N - 1`; as soon as `set.size() > 2`, break; otherwise update `best = max(best, j - i + 1)`.",
        whyItWorks:
          "Because the rules allow stopping only upon meeting a third distinct fruit type, every valid harvest corresponds directly to a subarray with `<= 2` distinct elements.",
      },
      visual: {
        title: "Set-Based Expansion on fruits = [1, 2, 3, 2, 2]",
        caption: "Anchor i = 0 halts at index 2 (type 3); anchor i = 1 collects [2, 3, 2, 2] of length 4.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0, set = {1, 2}",
              statusNote: "stops at j = 2 (type 3 makes size 3) -> len = 2",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "error" },
                { label: "2", highlight: "dim" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 1, set = {2, 3}",
              statusNote: "reaches end -> len = 4 (best)",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Starting Tree i", desc: "Tries every candidate starting index 0 .. N - 1." },
          { label: "Distinct Set", desc: "Holds at most 3 keys before breaking." },
        ],
        walkthroughSteps: [
          "Anchor i = 0 puts {1, 2} in set and aborts at fruits[2] = 3 (length 2).",
          "Anchor i = 1 puts {2, 3} in set and sweeps through index 4 (length 4).",
          "Remaining anchors i = 2, 3, 4 yield shorter windows; returns 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = 0`.",
          "For `i` from `0` to `n - 1`: create an empty hash set `types`.",
          "For `j` from `i` to `n - 1`: insert `fruits[j]` into `types`. If `types.size() > 2`, break.",
          "Update `best = max(best, j - i + 1)`.",
          "Return `best`.",
        ],
        pseudocode: `function totalFruitsBrute(fruits):
    best = 0
    for i from 0 to length(fruits) - 1:
        types = empty set
        for j from i to length(fruits) - 1:
            types.add(fruits[j])
            if types.size() > 2: break
            best = max(best, j - i + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    int totalFruits(vector<int>& fruits) {
        int n = static_cast<int>(fruits.size());
        int best = 0;

        for (int i = 0; i < n; ++i) {
            unordered_set<int> types;
            for (int j = i; j < n; ++j) {
                types.insert(fruits[j]);
                if (types.size() > 2) break;
                best = max(best, j - i + 1);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int totalFruits(int[] fruits) {
        int n = fruits.length;
        int best = 0;

        for (int i = 0; i < n; i++) {
            Set<Integer> types = new HashSet<>();
            for (int j = i; j < n; j++) {
                types.add(fruits[j]);
                if (types.size() > 2) break;
                best = Math.max(best, j - i + 1);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "The hash set holds at most 3 distinct fruit IDs before breaking, keeping auxiliary space `O(1)`.",
          "When the input contains only 1 or 2 fruit types, the inner loop runs all the way to `n - 1` for every `i`, costing `O(N^2)` time.",
        ],
        equivalenceNote:
          "Both C++ and Java exhaustively test all subarrays with at most 2 distinct fruit types via nested loops.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Arrays with <= 2 distinct values cause `N * (N + 1) / 2` total iterations.",
        spaceExplanation:
          "The set never stores more than 3 entries before breaking.",
      },
    },
    optimized: {
      label: "Sliding Window with Fruit Frequency Map",
      intuition: {
        thinking:
          "Instead of throwing away all progress when a third fruit type appears, slide the left end forward just until one of the previous fruit types drops to zero count.",
        bruteForceBottleneck:
          "Re-scanning long alternating segments of 2 fruit types from every starting index degrades to `O(N^2)`.",
        coreIdea:
          "Maintain a frequency map `freq` for the active window `[left .. right]`. Add `fruits[right]` to `freq`. While `freq.size() > 2`, decrement `freq[fruits[left]]` (removing the key when its count hits `0`) and advance `left`. Update `best = max(best, right - left + 1)`.",
        eliminatedWork:
          "Reuses existing frequency counts inside `[left .. right]` so every element enters and leaves the window at most once.",
        techniqueUsed: "At-Most-2-Distinct Sliding Window",
        whyItWorks:
          "Because `freq` tracks exact multiplicity rather than mere presence, decrementing counts from `left` preserves all remaining occurrences of the surviving fruit types, keeping `[left .. right]` the longest valid window ending at `right`.",
        comparisonWithBruteForce:
          "Drops time from `O(N^2)` to `O(N)` while keeping space strictly `O(1)` (the map never exceeds 3 keys).",
      },
      visual: {
        title: "Sliding Window on fruits = [1, 2, 3, 2, 2]",
        caption: "Type 3 triggers eviction of type 1 at index 0, leaving active valid window [1 .. 4] = [2, 3, 2, 2].",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "2", highlight: "success" },
            { index: "2", value: "3", highlight: "accent" },
            { index: "3", value: "2", highlight: "success" },
            { index: "4", value: "2", highlight: "success" },
          ],
          pointers: [
            { label: "left=1", cellIndex: 1, color: "accent" },
            { label: "right=4", cellIndex: 4, color: "success" },
          ],
          bracket: {
            from: 1,
            to: 4,
            label: "freq={2: 3, 3: 1} (2 types) -> Max fruits = 4",
          },
        },
        components: [
          { label: "freq Map", desc: "Stores fruitType -> count in [left .. right]; size <= 3 always." },
          { label: "Eviction Loop", desc: "Advances left until freq.size() <= 2, deleting zero-count keys." },
        ],
        walkthroughSteps: [
          "Indices 0..1 fill freq = {1:1, 2:1}, best = 2.",
          "Index 2 (type 3) makes freq.size() == 3; evict fruits[0] = 1 -> freq = {2:1, 3:1}, left = 1.",
          "Indices 3..4 add two more 2s -> freq = {2:3, 3:1}, max length = 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `freq` map, `left = 0`, and `best = 0`.",
          "For `right` from `0` to `n - 1`: increment `freq[fruits[right]]`.",
          "While `freq.size() > 2`: decrement `freq[fruits[left]]`; if it becomes `0`, erase `fruits[left]` from `freq`; increment `left`.",
          "Update `best = max(best, right - left + 1)` and return `best`.",
        ],
        pseudocode: `function totalFruits(fruits):
    freq = empty map
    left = 0, best = 0
    for right from 0 to length(fruits) - 1:
        freq[fruits[right]] += 1
        while freq.size() > 2:
            freq[fruits[left]] -= 1
            if freq[fruits[left]] == 0:
                freq.erase(fruits[left])
            left += 1
        best = max(best, right - left + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    int totalFruits(vector<int>& fruits) {
        unordered_map<int, int> freq;
        int left = 0;
        int best = 0;

        for (int right = 0; right < static_cast<int>(fruits.size()); ++right) {
            ++freq[fruits[right]];
            while (freq.size() > 2) {
                int out = fruits[left++];
                if (--freq[out] == 0) {
                    freq.erase(out);
                }
            }
            best = max(best, right - left + 1);
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int totalFruits(int[] fruits) {
        Map<Integer, Integer> freq = new HashMap<>();
        int left = 0;
        int best = 0;

        for (int right = 0; right < fruits.length; right++) {
            freq.put(fruits[right], freq.getOrDefault(fruits[right], 0) + 1);
            while (freq.size() > 2) {
                int out = fruits[left++];
                int cnt = freq.get(out) - 1;
                if (cnt == 0) {
                    freq.remove(out);
                } else {
                    freq.put(out, cnt);
                }
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Erasing a key when its count drops to `0` is crucial because `freq.size()` counts active fruit types.",
          "Each pointer (`left` and `right`) moves monotonically from `0` to `n`, giving `<= 2n` map operations total.",
        ],
        equivalenceNote:
          "Both C++ and Java maintain an identical <=2-distinct sliding window with a frequency map.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Both `left` and `right` traverse the array once (`O(2N)` = `O(N)` expected time with hash map).",
        spaceExplanation:
          "At most 3 keys ever coexist in `freq` simultaneously.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Start-anchored distinct-set check per subarray",
          optimized: "Sliding window maintaining frequency map of <= 2 types",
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
          bruteForce: "Only needs set membership without counts",
          optimized: "Linear time even on long 2-type arrays; generalizes immediately to K baskets",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic runtime on 1-type or 2-type arrays",
          optimized: "Hash map incurs minor constant overhead compared to tracking two variables",
        },
      ],
      preferableReason:
        "Sliding window with a frequency map solves `N = 10^5` in `O(N)` time and `O(1)` space, and generalizes directly to `K` baskets.",
      tradeoffNote:
        "You can avoid hash maps entirely by tracking only the last two distinct types and the streak length of the latest type (`O(1)` zero-allocation), though the map pattern scales immediately to arbitrary `K`.",
    },
    takeaways: {
      keyConcept:
        "Fruit Into Baskets is simply 'Longest Subarray with at Most 2 Distinct Integers'.",
      algorithmicPattern: "At-Most-K Distinct Elements Sliding Window",
      commonMistakes: [
        "Decrementing `freq[out]` without removing the key when `freq[out] == 0`, causing `freq.size()` to stay > 2.",
        "Trying to reset `left` to `right - 1` directly when a 3rd type arrives—you must keep the consecutive streak of the immediately preceding type.",
      ],
      edgeCases: [
        "Single tree (`[7]`): returns `1`.",
        "Only 1 or 2 fruit types across the entire array: returns `fruits.length`.",
      ],
      interviewTips: [
        "State immediately that this reduces to Longest Subarray with At Most `K = 2` Distinct Elements.",
        "Mention the `O(1)` map-free variant tracking `(lastFruit, secondLastFruit, lastFruitStreak)` as a clean bonus optimization.",
      ],
      relatedProblemIds: [
        "longest-substring-with-at-most-k-distinct-characters",
        "subarrays-with-k-different-integers",
        "max-consecutive-ones-iii",
      ],
    },
  },
  {
    id: "longest-substring-with-at-most-k-distinct-characters",
    sequenceNumber: 239,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--longest-and-smallest-window-problems",
    topicTitle: "Longest and Smallest Window Problems",
    title: "Longest Substring With At Most K Distinct Characters",
    difficulty: "Pro",
    topicTags: ["Strings", "Hashing"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-substring-with-at-most-k-distinct-characters",
      leetcodeUrl: "https://leetcode.com/problems/longest-substring-with-at-most-k-distinct-characters/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/longest-substring-with-at-most-k-distinct-characters",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a string `s` and an integer `k`, find the length of the longest contiguous substring that contains at most `k` distinct characters.",
      inputFormat: "A string `s` of length `N` and an integer `k` (`1 <= k <= 26`).",
      outputFormat: "Return an integer equal to the length of the longest valid substring.",
      constraints: [
        "1 <= s.length <= 10^5",
        "1 <= k <= 26",
        "s consists of lowercase English letters",
      ],
      examples: [
        {
          input: 's = "aababbcaacc", k = 2',
          output: "6",
          explanation: 'The substring "aababb" has only 2 distinct characters ("a" and "b") and length 6.',
        },
        {
          input: 's = "abcddefg", k = 3',
          output: "4",
          explanation: 'The substring "bcdd" spans 4 characters using 3 distinct letters ("b", "c", "d").',
        },
        {
          input: 's = "abccab", k = 4',
          output: "6",
          explanation: "The whole string uses only 3 distinct letters (<= 4), so its full length 6 is valid.",
        },
      ],
      starterSignatureNote:
        "C++: `int kDistinctChar(string& s, int k)` | Java: `public int kDistinctChar(String s, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Start-Anchored Substring Scan with 256-Slot Frequency Mask",
      intuition: {
        thinking:
          "For every candidate starting position `i`, we can expand `j` rightward while counting distinct characters seen in `s[i .. j]`, stopping as soon as the distinct count exceeds `k`.",
        coreIdea:
          "Outer loop fixes `i = 0 .. N - 1` with `seen[256] = false` and `distinct = 0`. Inner loop advances `j` from `i` rightward, increments `distinct` on unseen characters, breaks when `distinct > k`, and records `j - i + 1`.",
        whyItWorks:
          "Because `distinct` is monotonically non-decreasing as `j` moves right, no substring starting at `i` beyond the `(k + 1)`-th distinct character can have `<= k` distinct letters.",
      },
      visual: {
        title: 'Anchored Scan on s = "aababbcaacc", k = 2',
        caption: "Anchor i = 0 keeps expanding across a, b until index 6 ('c') raises distinct to 3.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0, distinct = 2 {a, b}",
              statusNote: "breaks at j = 6 ('c') -> len = 6 (best)",
              cells: [
                { label: "a", highlight: "success" },
                { label: "a", highlight: "success" },
                { label: "b", highlight: "success" },
                { label: "a", highlight: "success" },
                { label: "b", highlight: "success" },
                { label: "b", highlight: "success" },
                { label: "c", highlight: "error" },
              ],
            },
            {
              stepTitle: "i = 5, distinct = 2 {b, c}",
              statusNote: "breaks at j = 7 ('a') -> len = 2",
              cells: [
                { label: "b", highlight: "accent" },
                { label: "c", highlight: "accent" },
                { label: "a", highlight: "error" },
              ],
            },
          ],
        },
        components: [
          { label: "seen[256]", desc: "Tracks unique ASCII bytes encountered from anchor i." },
          { label: "distinct Counter", desc: "Aborts expansion when distinct > k." },
        ],
        walkthroughSteps: [
          'From i = 0, indices 0..5 ("aababb") keep distinct == 2 -> length 6.',
          'Index 6 ("c") bumps distinct to 3 > 2, breaking inner scan.',
          "Remaining anchors repeat scans over the same characters; max is 6.",
        ],
      },
      algorithm: {
        steps: [
          "If `k <= 0`, return `0`. Initialize `best = 0`.",
          "For `i` from `0` to `n - 1`: reset `seen[256] = false` and `distinct = 0`.",
          "For `j` from `i` to `n - 1`: if `!seen[s[j]]`, mark `seen[s[j]] = true` and increment `distinct`. If `distinct > k`, break.",
          "Update `best = max(best, j - i + 1)` and return `best`.",
        ],
        pseudocode: `function kDistinctCharBrute(s, k):
    if k <= 0: return 0
    best = 0
    for i from 0 to length(s) - 1:
        seen = array(256, false)
        distinct = 0
        for j from i to length(s) - 1:
            if not seen[s[j]]:
                seen[s[j]] = true
                distinct += 1
            if distinct > k: break
            best = max(best, j - i + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <string>
using namespace std;

class Solution {
public:
    int kDistinctChar(string& s, int k) {
        if (k <= 0) return 0;
        int n = static_cast<int>(s.size());
        int best = 0;

        for (int i = 0; i < n; ++i) {
            array<bool, 256> seen{};
            int distinct = 0;
            for (int j = i; j < n; ++j) {
                unsigned char ch = static_cast<unsigned char>(s[j]);
                if (!seen[ch]) {
                    seen[ch] = true;
                    ++distinct;
                }
                if (distinct > k) break;
                best = max(best, j - i + 1);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int kDistinctChar(String s, int k) {
        if (k <= 0) return 0;
        int n = s.length();
        int best = 0;

        for (int i = 0; i < n; i++) {
            boolean[] seen = new boolean[256];
            int distinct = 0;
            for (int j = i; j < n; j++) {
                char ch = s.charAt(j);
                if (!seen[ch]) {
                    seen[ch] = true;
                    distinct++;
                }
                if (distinct > k) break;
                best = Math.max(best, j - i + 1);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Guarding `if (k <= 0) return 0;` ensures safe behavior even on edge inputs where `k = 0`.",
          "Whenever `s` uses `<= k` distinct characters overall (e.g., `k = 26` on lowercase strings), every anchor `i` runs all the way to `n - 1`.",
        ],
        equivalenceNote:
          "Both C++ and Java test every starting index `i` with an identical 256-slot seen array.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Nested loops inspect up to `N * (N + 1) / 2` substring endpoints when `k` exceeds the number of distinct letters.",
        spaceExplanation:
          "Fixed `256`-entry boolean mask.",
      },
    },
    optimized: {
      label: "Sliding Window with 256-Slot Frequency Table",
      intuition: {
        thinking:
          "By counting character frequencies inside `[left .. right]` in a fixed `256`-int array, we know in `O(1)` when a new character enters (`freq[ch]` transitions `0 -> 1`) or leaves completely (`freq[ch]` transitions `1 -> 0`).",
        bruteForceBottleneck:
          "Re-scanning overlapping suffixes from every `i` costs `O(N^2)` time for `N = 10^5`.",
        coreIdea:
          "Expand `right` from `0` to `N - 1`, incrementing `freq[s[right]]` and bumping `distinct` when it was `0`. While `distinct > k`, decrement `freq[s[left]]`, dropping `distinct` when it hits `0`, and advance `left`. Update `best = max(best, right - left + 1)`.",
        eliminatedWork:
          "Eliminates restarting the window at `i + 1` and avoids dynamic hash map overhead.",
        techniqueUsed: "Fixed-Alphabet At-Most-K Sliding Window",
        whyItWorks:
          "Since `left` and `right` never step backward, every character enters and leaves the window at most once, keeping `[left .. right]` the longest valid substring ending at `right`.",
        comparisonWithBruteForce:
          "Improves worst-case runtime from `O(N^2)` to `O(N)` with constant `O(1)` memory.",
      },
      visual: {
        title: 'Sliding Window on s = "aababbcaacc", k = 2',
        caption: 'Window [0 .. 5] ("aababb") holds {a: 3, b: 3}; index 6 ("c") shrinks left up to index 5.',
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "a", highlight: "success" },
            { index: "1", value: "a", highlight: "success" },
            { index: "2", value: "b", highlight: "success" },
            { index: "3", value: "a", highlight: "success" },
            { index: "4", value: "b", highlight: "success" },
            { index: "5", value: "b", highlight: "success" },
            { index: "6", value: "c", highlight: "warn" },
            { index: "7", value: "a", highlight: "dim" },
            { index: "8", value: "a", highlight: "dim" },
            { index: "9", value: "c", highlight: "dim" },
            { index: "10", value: "c", highlight: "dim" },
          ],
          pointers: [
            { label: "left=0", cellIndex: 0, color: "accent" },
            { label: "right=5", cellIndex: 5, color: "success" },
          ],
          bracket: {
            from: 0,
            to: 5,
            label: 'distinct = 2 {a, b} -> Best length = 6 ("aababb")',
          },
        },
        components: [
          { label: "freq[256] + distinct", desc: "Exact O(1) tracking of active characters without hashing." },
          { label: "Shrink While > k", desc: "Advances left until distinct returns to k." },
        ],
        walkthroughSteps: [
          'Indices 0..5 accumulate a:3, b:3 (distinct = 2), setting best = 6.',
          'Index 6 ("c") makes distinct = 3; left advances 0->5 evicting a,a,b,a,b until a drops to 0.',
          'Remaining segment "caacc" at [6..10] reaches length 5; final best = 6.',
        ],
      },
      algorithm: {
        steps: [
          "If `k <= 0`, return `0`. Initialize `freq[256] = {0}`, `distinct = 0`, `left = 0`, `best = 0`.",
          "For `right` from `0` to `n - 1`: if `freq[s[right]] == 0`, increment `distinct`. Increment `freq[s[right]]`.",
          "While `distinct > k`: decrement `freq[s[left]]`; if `freq[s[left]] == 0`, decrement `distinct`; increment `left`.",
          "Update `best = max(best, right - left + 1)` and return `best`.",
        ],
        pseudocode: `function kDistinctChar(s, k):
    if k <= 0: return 0
    freq = array(256, 0)
    distinct = 0, left = 0, best = 0
    for right from 0 to length(s) - 1:
        if freq[s[right]] == 0: distinct += 1
        freq[s[right]] += 1
        while distinct > k:
            freq[s[left]] -= 1
            if freq[s[left]] == 0: distinct -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <string>
using namespace std;

class Solution {
public:
    int kDistinctChar(string& s, int k) {
        if (k <= 0) return 0;

        array<int, 256> freq{};
        int distinct = 0;
        int left = 0;
        int best = 0;

        for (int right = 0; right < static_cast<int>(s.size()); ++right) {
            unsigned char inCh = static_cast<unsigned char>(s[right]);
            if (freq[inCh]++ == 0) {
                ++distinct;
            }
            while (distinct > k) {
                unsigned char outCh = static_cast<unsigned char>(s[left++]);
                if (--freq[outCh] == 0) {
                    --distinct;
                }
            }
            best = max(best, right - left + 1);
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int kDistinctChar(String s, int k) {
        if (k <= 0) return 0;

        int[] freq = new int[256];
        int distinct = 0;
        int left = 0;
        int best = 0;

        for (int right = 0; right < s.length(); right++) {
            char inCh = s.charAt(right);
            if (freq[inCh]++ == 0) {
                distinct++;
            }
            while (distinct > k) {
                char outCh = s.charAt(left++);
                if (--freq[outCh] == 0) {
                    distinct--;
                }
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "`if (freq[inCh]++ == 0)` increments `distinct` strictly when a character first enters the active window.",
          "Using `int[256]` avoids hash map boxing and bucket allocations.",
        ],
        equivalenceNote:
          "Both C++ and Java run the identical `O(N)` two-pointer frequency window over a 256-slot ASCII table.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Both `left` and `right` advance at most `N` times (`<= 2N` steps total).",
        spaceExplanation:
          "Uses only a constant `256`-int array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested start-end expansion tracking distinct count",
          optimized: "Two-pointer sliding window with 256-int frequency table",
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
          bruteForce: "Needs no removal logic",
          optimized: "Handles N = 10^5 in milliseconds; zero hash-table overhead",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades quadratically when distinct characters <= k",
          optimized: "Assumes ASCII character range (swap to hash map for full Unicode)",
        },
      ],
      preferableReason:
        "The sliding window maintains exact character counts in `O(1)` per character transition, slashing runtime from `O(N^2)` to `O(N)`.",
      tradeoffNote:
        "You can also swap the `while (distinct > k)` loop for a single `if (distinct > k)` step (guarding `best` updates with `distinct <= k`) to guarantee a strict single-pass inner-loop-free `O(N)` scan.",
    },
    takeaways: {
      keyConcept:
        "Generalizing Fruit Into Baskets from 2 to `K` simply tracks a `distinct` counter incremented on `0 -> 1` and decremented on `1 -> 0`.",
      algorithmicPattern: "At-Most-K Distinct Sliding Window",
      commonMistakes: [
        "Neglecting `k == 0`, which must immediately return `0` without trying to shrink past `right`.",
        "Forgetting to cast `char` to `unsigned char` in C++ when indexing `freq[256]`.",
      ],
      edgeCases: [
        "`k >= distinct characters in s`: entire string length `N` is valid.",
        "`k == 1`: reduces to the longest run of identical consecutive characters.",
      ],
      interviewTips: [
        "Explain how this template immediately feeds into `atMost(K) - atMost(K - 1)` for exact-`K` counting problems.",
        "Highlight the `if (distinct > k)` non-shrinking variant if asked how to handle streaming data where you cannot inspect `left` repeatedly in one step.",
      ],
      relatedProblemIds: [
        "fruit-into-baskets",
        "subarrays-with-k-different-integers",
        "longest-repeating-character-replacement",
      ],
    },
  },
  {
    id: "longest-repeating-character-replacement",
    sequenceNumber: 240,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--longest-and-smallest-window-problems",
    topicTitle: "Longest and Smallest Window Problems",
    title: "Longest Repeating Character Replacement",
    difficulty: "Pro",
    topicTags: ["Strings", "Hashing"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-repeating-character-replacement",
      leetcodeUrl: "https://leetcode.com/problems/longest-repeating-character-replacement/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/strings/longest-repeating-character-replacement",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an uppercase English string `s` and an integer `k`, you may replace up to `k` characters in `s` with any other uppercase English letter. Return the length of the longest substring that can be made to consist of a single repeating character.",
      inputFormat: "An uppercase string `s` of length `N` and an integer `k` (`0 <= k <= N`).",
      outputFormat: "Return the maximum achievable length of a uniform-character substring after at most `k` replacements.",
      constraints: [
        "1 <= s.length <= 10^5",
        "0 <= k <= s.length",
        "s consists only of uppercase English letters",
      ],
      examples: [
        {
          input: 's = "BAABAABBBAAA", k = 2',
          output: "6",
          explanation: 'Changing the two "B"s at indices 0 and 3 in "BAABAA" yields "AAAAAA" of length 6.',
        },
        {
          input: 's = "AABABBA", k = 1',
          output: "4",
          explanation: 'Changing the "A" at index 3 in "ABBA" produces "BBBB" of length 4.',
        },
        {
          input: 's = "ABCDEF", k = 1',
          output: "2",
          explanation: "With all distinct characters, changing 1 character next to another produces a run of length 2.",
        },
      ],
      starterSignatureNote:
        "C++: `int characterReplacement(string s, int k)` | Java: `public int characterReplacement(String s, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Substrings Majority-Frequency Check",
      intuition: {
        thinking:
          "To convert a substring `s[i .. j]` into one identical letter using the fewest replacements, you should always keep its most frequent character and replace all others.",
        coreIdea:
          "For every starting index `i`, maintain `freq[26]` and `maxFreq` while extending `j` rightward. The required replacements for `s[i .. j]` equals `(j - i + 1) - maxFreq`. If this exceeds `k`, break (since `len - maxFreq` never shrinks as `j` grows); otherwise update `best`.",
        whyItWorks:
          "Adding one character increases `len` by `1` and can raise `maxFreq` by at most `1`, so `len - maxFreq` is monotonically non-decreasing for a fixed `i`.",
      },
      visual: {
        title: 'Anchored Check on s = "AABABBA", k = 1',
        caption: "Each substring checks whether windowLen - maxFreq <= k.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'i = 0 ("AABA")',
              statusNote: "len = 4, maxFreq(A) = 3 -> 4 - 3 = 1 <= k",
              cells: [
                { label: "A", highlight: "success" },
                { label: "A", highlight: "success" },
                { label: "B", highlight: "accent" },
                { label: "A", highlight: "success" },
                { label: "B", highlight: "error" },
              ],
            },
            {
              stepTitle: 'i = 2 ("BABB")',
              statusNote: "len = 4, maxFreq(B) = 3 -> 4 - 3 = 1 <= k",
              cells: [
                { label: "B", highlight: "success" },
                { label: "A", highlight: "accent" },
                { label: "B", highlight: "success" },
                { label: "B", highlight: "success" },
                { label: "A", highlight: "error" },
              ],
            },
          ],
        },
        components: [
          { label: "Majority Counter", desc: "Tracks maxFreq among the 26 uppercase letters inside [i .. j]." },
          { label: "Cost Metric", desc: "Replacements needed = (j - i + 1) - maxFreq." },
        ],
        walkthroughSteps: [
          'Anchor i = 0 scans "AABA" (cost 1 <= 1, len 4) and halts at "AABAB" (cost 2 > 1).',
          'Anchor i = 2 scans "BABB" (cost 1 <= 1, len 4) and halts at "BABBA" (cost 2 > 1).',
          "Returns best = 4 after restarting from every i.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = 0`.",
          "For `i` from `0` to `n - 1`: reset `freq[26] = {0}` and `maxFreq = 0`.",
          "For `j` from `i` to `n - 1`: increment `freq[s[j] - 'A']` and set `maxFreq = max(maxFreq, freq[s[j] - 'A'])`.",
          "If `(j - i + 1) - maxFreq > k`, break; otherwise set `best = max(best, j - i + 1)`.",
          "Return `best`.",
        ],
        pseudocode: `function characterReplacementBrute(s, k):
    best = 0
    for i from 0 to length(s) - 1:
        freq = array(26, 0)
        maxFreq = 0
        for j from i to length(s) - 1:
            maxFreq = max(maxFreq, ++freq[s[j] - 'A'])
            if (j - i + 1) - maxFreq > k: break
            best = max(best, j - i + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <string>
using namespace std;

class Solution {
public:
    int characterReplacement(string s, int k) {
        int n = static_cast<int>(s.size());
        int best = 0;

        for (int i = 0; i < n; ++i) {
            array<int, 26> freq{};
            int maxFreq = 0;
            for (int j = i; j < n; ++j) {
                maxFreq = max(maxFreq, ++freq[s[j] - 'A']);
                if ((j - i + 1) - maxFreq > k) break;
                best = max(best, j - i + 1);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int characterReplacement(String s, int k) {
        int n = s.length();
        int best = 0;

        for (int i = 0; i < n; i++) {
            int[] freq = new int[26];
            int maxFreq = 0;
            for (int j = i; j < n; j++) {
                maxFreq = Math.max(maxFreq, ++freq[s.charAt(j) - 'A']);
                if ((j - i + 1) - maxFreq > k) break;
                best = Math.max(best, j - i + 1);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "`(j - i + 1) - maxFreq` is monotonically non-decreasing as `j` advances, so breaking early never misses a valid longer substring starting at `i`.",
          "For large `k` or repetitive strings, inner loops take quadratic work.",
        ],
        equivalenceNote:
          "Both C++ and Java check all candidate substrings from each start index using a 26-letter frequency array.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Nested loops inspect up to `O(N^2)` pairs when strings contain long valid runs.",
        spaceExplanation:
          "Fixed `26`-element frequency array.",
      },
    },
    optimized: {
      label: "Non-Shrinking Sliding Window with Historical maxFreq",
      intuition: {
        thinking:
          "Do we actually have to recompute `maxFreq` (which would take 26 iterations) every time `left` moves right?",
        bruteForceBottleneck:
          "Re-scanning from each anchor `i` spends `O(N^2)` work, and even a naive sliding window that recomputes `max(freq[0..25])` on shrink pays a `26x` multiplier.",
        coreIdea:
          "Track `maxFreq` as the highest single-letter frequency seen in *any* valid window so far. For each `right`, update `maxFreq = max(maxFreq, ++freq[s[right] - 'A'])`. If `(right - left + 1) - maxFreq > k`, shift `left` by 1 (`--freq[s[left++] - 'A']`) without lowering `maxFreq`. Update `best` when valid.",
        eliminatedWork:
          "Eliminates both the `O(N^2)` outer restarts and the `O(26)` scan on window shrinkage.",
        techniqueUsed: "Historical-MaxFreq Non-Shrinking Sliding Window",
        whyItWorks:
          "To beat a previously found valid length `best`, we must achieve a window of size `> best` whose true `maxFreq` satisfies `len - trueMaxFreq <= k`, meaning `trueMaxFreq` MUST exceed the old `maxFreq`. Therefore, keeping the historical `maxFreq` can never create a false positive longer than `best` while safely allowing expansion whenever `trueMaxFreq` grows.",
        comparisonWithBruteForce:
          "Achieves a true `O(N)` single-pass scan without any `26`-element rescan and uses `O(1)` space.",
      },
      visual: {
        title: 'Sliding Window on s = "BAABAABBBAAA", k = 2',
        caption: 'Window [0 .. 5] ("BAABAA") achieves maxFreq(A) = 4; 6 - 4 = 2 <= k -> length 6.',
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "B", highlight: "accent" },
            { index: "1", value: "A", highlight: "success" },
            { index: "2", value: "A", highlight: "success" },
            { index: "3", value: "B", highlight: "accent" },
            { index: "4", value: "A", highlight: "success" },
            { index: "5", value: "A", highlight: "success" },
            { index: "6", value: "B", highlight: "dim" },
            { index: "7", value: "B", highlight: "dim" },
            { index: "8", value: "B", highlight: "dim" },
            { index: "9", value: "A", highlight: "dim" },
            { index: "10", value: "A", highlight: "dim" },
            { index: "11", value: "A", highlight: "dim" },
          ],
          pointers: [
            { label: "left=0", cellIndex: 0, color: "accent" },
            { label: "right=5", cellIndex: 5, color: "success" },
          ],
          bracket: {
            from: 0,
            to: 5,
            label: "len=6, maxFreq(A)=4, swaps=6-4=2 <= k -> best=6",
          },
        },
        components: [
          { label: "maxFreq", desc: "High-water mark of a single character count; never needs decrementing." },
          { label: "Window Guard", desc: "Shifts left by 1 whenever (right - left + 1) - maxFreq > k." },
        ],
        walkthroughSteps: [
          'Expand right across "BAABAA": freq[A]=4, freq[B]=2 -> len 6 - 4 = 2 <= k -> best = 6.',
          'At right=6 ("B"), len=7, maxFreq=4 -> 7-4 = 3 > 2 -> left advances to 1 (drops B).',
          "Window shifts along indices 6..11 at width 6 without exceeding maxFreq 4; returns 6.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `freq[26] = {0}`, `left = 0`, `maxFreq = 0`, `best = 0`.",
          "For `right` from `0` to `n - 1`: increment `freq[s[right] - 'A']` and update `maxFreq = max(maxFreq, freq[s[right] - 'A'])`.",
          "If `(right - left + 1) - maxFreq > k`: decrement `freq[s[left] - 'A']` and increment `left`.",
          "If `(right - left + 1) - maxFreq <= k`, update `best = max(best, right - left + 1)`.",
          "Return `best`.",
        ],
        pseudocode: `function characterReplacement(s, k):
    freq = array(26, 0)
    left = 0, maxFreq = 0, best = 0
    for right from 0 to length(s) - 1:
        maxFreq = max(maxFreq, ++freq[s[right] - 'A'])
        if (right - left + 1) - maxFreq > k:
            freq[s[left] - 'A'] -= 1
            left += 1
        if (right - left + 1) - maxFreq <= k:
            best = max(best, right - left + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <string>
using namespace std;

class Solution {
public:
    int characterReplacement(string s, int k) {
        array<int, 26> freq{};
        int left = 0;
        int maxFreq = 0;
        int best = 0;

        for (int right = 0; right < static_cast<int>(s.size()); ++right) {
            maxFreq = max(maxFreq, ++freq[s[right] - 'A']);

            // Non-shrinking window: never decrement maxFreq since only larger maxFreq can beat best
            if ((right - left + 1) - maxFreq > k) {
                --freq[s[left] - 'A'];
                ++left;
            }
            if ((right - left + 1) - maxFreq <= k) {
                best = max(best, right - left + 1);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int characterReplacement(String s, int k) {
        int[] freq = new int[26];
        int left = 0;
        int maxFreq = 0;
        int best = 0;

        for (int right = 0; right < s.length(); right++) {
            maxFreq = Math.max(maxFreq, ++freq[s.charAt(right) - 'A']);

            // Shift left by 1 when replacements needed exceed k
            if ((right - left + 1) - maxFreq > k) {
                freq[s.charAt(left) - 'A']--;
                left++;
            }
            if ((right - left + 1) - maxFreq <= k) {
                best = Math.max(best, right - left + 1);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "`maxFreq` never needs to be recalculated on `left++` because an increased answer requires an even higher `maxFreq`.",
          "Notice that `if ((right - left + 1) - maxFreq <= k)` ensures `best` reflects only verified window expansions.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical single-pass `O(N)` sliding window with historical `maxFreq`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Single pass over `N` characters with constant `O(1)` updates per character.",
        spaceExplanation:
          "Constant `26`-integer array regardless of string length.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Start-anchored substring frequency scan",
          optimized: "Non-shrinking sliding window with historical maxFreq",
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
          bruteForce: "Always computes exact window majority count",
          optimized: "Strict O(N) without the 26x alphabet scan factor",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on N = 10^5",
          optimized: "Subtle proof required in interviews for why maxFreq is never decremented",
        },
      ],
      preferableReason:
        "Keeping historical `maxFreq` achieves an exact `O(N)` single-pass solution in `O(1)` space without scanning all 26 buckets.",
      tradeoffNote:
        "In an interview, first show the `while` + `26`-scan `O(26N)` sliding window if clearer, then optimize to non-decrementing `maxFreq` to remove the factor of 26.",
    },
    takeaways: {
      keyConcept:
        "A window `[left .. right]` is achievable with `<= k` replacements iff `windowLength - maxFreq <= k`.",
      algorithmicPattern: "Non-Shrinking Sliding Window / Majority Frequency Invariant",
      commonMistakes: [
        "Recomputing `maxFreq` wrongly as `freq[s[left]]` changes without checking the other 25 letters—either rescan all 26 or don't decrement `maxFreq` at all with a non-shrinking `if`.",
        "Using `while` with stale `maxFreq` when only an `if` is needed (actually `while` works too, though `if` is cleaner).",
      ],
      edgeCases: [
        "`k = 0`: simplifies to longest consecutive run of a single character.",
        "`k >= s.length`: entire string can be transformed into a single letter, returning `s.length`.",
      ],
      interviewTips: [
        "Be ready to prove why not decrementing `maxFreq` is mathematically sound: `best` only increases when `maxFreq` achieves a strictly new maximum.",
        "Explain the similarity to `Max Consecutive Ones III`—there only `0` flips to `1`, whereas here any minority character flips to the window's majority character.",
      ],
      relatedProblemIds: [
        "max-consecutive-ones-iii",
        "longest-substring-with-at-most-k-distinct-characters",
        "longest-substring-without-repeating-characters",
      ],
    },
  },
  {
    id: "minimum-window-substring-",
    sequenceNumber: 241,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--longest-and-smallest-window-problems",
    topicTitle: "Longest and Smallest Window Problems",
    title: "Minimum Window Substring",
    difficulty: "Pro",
    topicTags: ["Strings", "Hashing"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/minimum-window-substring-",
      leetcodeUrl: "https://leetcode.com/problems/minimum-window-substring/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/minimum-window-substring",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two strings `s` and `t`, return the shortest contiguous substring of `s` that contains every character of `t` with at least the same multiplicity (case-sensitive). If no substring of `s` covers all characters of `t`, return `\"\"`.",
      inputFormat: "Two strings `s` (length `n`) and `t` (length `m`) containing uppercase and lowercase English letters.",
      outputFormat: "Return the minimum-length covering substring of `s`, or `\"\"` if none exists.",
      constraints: [
        "1 <= n, m <= 10^5",
        "s and t consist of uppercase and lowercase English letters",
      ],
      examples: [
        {
          input: 's = "ADOBECODEBANC", t = "ABC"',
          output: '"BANC"',
          explanation: '"BANC" has length 4 and includes A, B, and C; no shorter window covers all three.',
        },
        {
          input: 's = "a", t = "a"',
          output: '"a"',
          explanation: "The single-character string itself covers t.",
        },
        {
          input: 's = "aAbBDdcC", t = "Bc"',
          output: '"BDdc"',
          explanation: 'Case sensitivity matters: "B" at index 3 through "c" at index 6 gives "BDdc" of length 4.',
        },
      ],
      starterSignatureNote:
        "C++: `string minWindow(string s, string t)` | Java: `public String minWindow(String s, String t)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Start-Anchored Forward Scan with Remaining Quota",
      intuition: {
        thinking:
          "For every potential starting position `i` in `s`, we can find the earliest ending index `j >= i` where all required character frequencies from `t` have been fulfilled.",
        coreIdea:
          "Fix `i = 0 .. n - 1`, initialize `need[256]` from `t` and `missing = m`. Scan `j` from `i` rightward: whenever `need[s[j]] > 0`, decrement `missing`, and always decrement `need[s[j]]`. As soon as `missing == 0`, record `(j - i + 1, i)` and break.",
        whyItWorks:
          "Once `missing` hits `0` at index `j`, extending `j` further from the same start `i` only produces strictly longer covering windows.",
      },
      visual: {
        title: 'Start-Anchored Covering Search on s = "ADOBECODEBANC", t = "ABC"',
        caption: "Anchor i = 0 reaches \"ADOBEC\" (len 6); anchor i = 9 reaches \"BANC\" (len 4).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 -> j = 5",
              statusNote: 'covers A,B,C -> "ADOBEC" (len 6)',
              cells: [
                { label: "A", highlight: "accent" },
                { label: "D", highlight: "dim" },
                { label: "O", highlight: "dim" },
                { label: "B", highlight: "accent" },
                { label: "E", highlight: "dim" },
                { label: "C", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 9 -> j = 12",
              statusNote: 'covers B,A,N,C -> "BANC" (len 4, best)',
              cells: [
                { label: "B", highlight: "success" },
                { label: "A", highlight: "success" },
                { label: "N", highlight: "dim" },
                { label: "C", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "need[256] Copy", desc: "Reinitialized from t's counts for every start index i." },
          { label: "Early Break", desc: "Stops inner loop as soon as missing == 0." },
        ],
        walkthroughSteps: [
          'Anchor i = 0 scans 6 chars to collect A, B, C ("ADOBEC").',
          'Anchors i = 6..9 eventually hit "BANC" at [9..12], improving bestLen from 6 to 4.',
          'Returns s.substr(9, 4) = "BANC".',
        ],
      },
      algorithm: {
        steps: [
          "If `t.empty()` or `s.length < t.length`, return `\"\"`. Precompute `baseNeed[256]` for `t`.",
          "Initialize `bestLen = n + 1`, `bestStart = -1`.",
          "For `i` from `0` to `n - 1`: copy `need = baseNeed` and set `missing = t.length`.",
          "For `j` from `i` to `n - 1`: if `need[s[j]] > 0`, decrement `missing`; decrement `need[s[j]]`. When `missing == 0`, update `(bestLen, bestStart)` if `j - i + 1 < bestLen`, then break.",
          "Return `bestStart == -1 ? \"\" : s.substr(bestStart, bestLen)`.",
        ],
        pseudocode: `function minWindowBrute(s, t):
    if length(t) == 0 or length(s) < length(t): return ""
    baseNeed = frequency array(256) of t
    bestLen = length(s) + 1, bestStart = -1
    for i from 0 to length(s) - 1:
        need = copy(baseNeed)
        missing = length(t)
        for j from i to length(s) - 1:
            if need[s[j]] > 0: missing -= 1
            need[s[j]] -= 1
            if missing == 0:
                if j - i + 1 < bestLen:
                    bestLen = j - i + 1
                    bestStart = i
                break
    return bestStart == -1 ? "" : s[bestStart .. bestStart + bestLen - 1]`,
      },
      code: {
        cpp: `#include <array>
#include <string>
using namespace std;

class Solution {
public:
    string minWindow(string s, string t) {
        int n = static_cast<int>(s.size());
        int m = static_cast<int>(t.size());
        if (m == 0 || n < m) return "";

        array<int, 256> baseNeed{};
        for (unsigned char ch : t) {
            ++baseNeed[ch];
        }

        int bestLen = n + 1;
        int bestStart = -1;
        for (int i = 0; i < n; ++i) {
            array<int, 256> need = baseNeed;
            int missing = m;
            for (int j = i; j < n; ++j) {
                unsigned char ch = static_cast<unsigned char>(s[j]);
                if (need[ch] > 0) --missing;
                --need[ch];
                if (missing == 0) {
                    if (j - i + 1 < bestLen) {
                        bestLen = j - i + 1;
                        bestStart = i;
                    }
                    break;
                }
            }
        }
        return bestStart == -1 ? "" : s.substr(bestStart, bestLen);
    }
};`,
        java: `import java.util.*;

class Solution {
    public String minWindow(String s, String t) {
        int n = s.length();
        int m = t.length();
        if (m == 0 || n < m) return "";

        int[] baseNeed = new int[256];
        for (int i = 0; i < m; i++) {
            baseNeed[t.charAt(i)]++;
        }

        int bestLen = n + 1;
        int bestStart = -1;
        for (int i = 0; i < n; i++) {
            int[] need = Arrays.copyOf(baseNeed, 256);
            int missing = m;
            for (int j = i; j < n; j++) {
                char ch = s.charAt(j);
                if (need[ch] > 0) missing--;
                need[ch]--;
                if (missing == 0) {
                    if (j - i + 1 < bestLen) {
                        bestLen = j - i + 1;
                        bestStart = i;
                    }
                    break;
                }
            }
        }
        return bestStart == -1 ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}`,
        lineByLineNotes: [
          "Decrementing `need[ch]` even past zero records surplus copies cleanly, while `missing` only counts actually needed characters.",
          "Whenever `t` contains a character absent from `s`, every anchor `i` scans all the way to `n - 1`.",
        ],
        equivalenceNote:
          "Both C++ and Java exhaustively test all anchors `i` with identical 256-entry deficit tables.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Worst-case input with no valid window scans `O(N^2)` characters.",
        spaceExplanation:
          "Fixed `256`-integer array copies (`O(1)`).",
      },
    },
    optimized: {
      label: "Expand-Until-Valid then Shrink-to-Tightest Sliding Window",
      intuition: {
        thinking:
          "Once `[left .. right]` covers all of `t`, we shouldn't throw away the window—we should peel off redundant leading characters at `left` until the window is on the brink of becoming invalid!",
        bruteForceBottleneck:
          "Re-scanning `[i + 1 .. j]` from scratch for each `i` repeats `O(N)` work per anchor.",
        coreIdea:
          "Build `need[256]` from `t` and set `missing = m`. Advance `right`: if `need[s[right]] > 0`, decrement `missing`, and always decrement `need[s[right]]`. Whenever `missing == 0`, shrink `left`: update `bestLen`/`bestStart`, increment `need[s[left]]`, and if `need[s[left]] > 0`, increment `missing`, stopping the inner loop to resume expanding `right`.",
        eliminatedWork:
          "Eliminates restarting `right` from `i + 1`—both pointers move strictly rightward once.",
        techniqueUsed: "Minimal Covering Sliding Window",
        whyItWorks:
          "Surplus characters (and non-`t` characters) stay `<= 0` in `need[]`. Incrementing `need[s[left]]` turns strictly positive ONLY when removing an essential character of `t` that had zero surplus left inside `[left .. right]`.",
        comparisonWithBruteForce:
          "Slashes time from `O(N^2)` to `O(N + M)` while keeping constant `O(1)` auxiliary space.",
      },
      visual: {
        title: 'Expand & Shrink Window on s = "ADOBECODEBANC", t = "ABC"',
        caption: 'After hitting missing == 0 at right = 12, shrinking left past surplus chars settles on [9 .. 12] = "BANC".',
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "A", highlight: "dim" },
            { index: "3", value: "B", highlight: "dim" },
            { index: "5", value: "C", highlight: "dim" },
            { index: "6", value: "O", highlight: "dim" },
            { index: "7", value: "D", highlight: "dim" },
            { index: "8", value: "E", highlight: "dim" },
            { index: "9", value: "B", highlight: "success" },
            { index: "10", value: "A", highlight: "success" },
            { index: "11", value: "N", highlight: "success" },
            { index: "12", value: "C", highlight: "success" },
          ],
          pointers: [
            { label: "left=9", cellIndex: 6, color: "accent" },
            { label: "right=12", cellIndex: 9, color: "success" },
          ],
          bracket: {
            from: 6,
            to: 9,
            label: 'Shortest valid window "BANC" (indices 9..12, len = 4)',
          },
        },
        components: [
          { label: "need[256]", desc: "Positive = still needed; 0 = exact; negative = surplus inside window." },
          { label: "Shrink Trigger", desc: "While missing == 0, record length and eject s[left] until missing becomes 1." },
        ],
        walkthroughSteps: [
          'Expand right to 5 ("ADOBEC") -> missing = 0 -> records len 6, then ejects "A" at 0 (missing = 1).',
          'Expand right to 10 ("CODEBA") -> missing = 0 -> shrinks past 1..5 to [6..10] -> ejects "C" at 5.',
          'Expand right to 12 ("C") -> shrinks left past O,D,E (all surplus <= 0) to left = 9 -> "BANC" (len = 4).',
        ],
      },
      algorithm: {
        steps: [
          "If `t.empty()` or `s.length < t.length`, return `\"\"`. Populate `need[256]` with frequencies of `t`.",
          "Set `left = 0`, `missing = t.length`, `bestLen = n + 1`, `bestStart = -1`.",
          "For `right` from `0` to `n - 1`: if `need[s[right]] > 0`, decrement `missing`; decrement `need[s[right]]`.",
          "While `missing == 0`: if `right - left + 1 < bestLen`, set `bestLen = right - left + 1` and `bestStart = left`. Increment `need[s[left]]`; if `need[s[left]] > 0`, increment `missing`; increment `left`.",
          "Return `bestStart == -1 ? \"\" : s.substr(bestStart, bestLen)`.",
        ],
        pseudocode: `function minWindow(s, t):
    if length(t) == 0 or length(s) < length(t): return ""
    need = array(256, 0)
    for ch in t: need[ch] += 1
    left = 0, missing = length(t)
    bestLen = length(s) + 1, bestStart = -1
    for right from 0 to length(s) - 1:
        if need[s[right]] > 0: missing -= 1
        need[s[right]] -= 1
        while missing == 0:
            if right - left + 1 < bestLen:
                bestLen = right - left + 1
                bestStart = left
            need[s[left]] += 1
            if need[s[left]] > 0: missing += 1
            left += 1
    return bestStart == -1 ? "" : s[bestStart .. bestStart + bestLen - 1]`,
      },
      code: {
        cpp: `#include <array>
#include <string>
using namespace std;

class Solution {
public:
    string minWindow(string s, string t) {
        int n = static_cast<int>(s.size());
        int m = static_cast<int>(t.size());
        if (m == 0 || n < m) return "";

        array<int, 256> need{};
        for (unsigned char ch : t) {
            ++need[ch];
        }

        int left = 0;
        int missing = m;
        int bestLen = n + 1;
        int bestStart = -1;

        for (int right = 0; right < n; ++right) {
            unsigned char inCh = static_cast<unsigned char>(s[right]);
            if (need[inCh] > 0) --missing;
            --need[inCh];

            // Contract left greedily while all characters of t remain covered
            while (missing == 0) {
                if (right - left + 1 < bestLen) {
                    bestLen = right - left + 1;
                    bestStart = left;
                }
                unsigned char outCh = static_cast<unsigned char>(s[left++]);
                ++need[outCh];
                if (need[outCh] > 0) ++missing;
            }
        }
        return bestStart == -1 ? "" : s.substr(bestStart, bestLen);
    }
};`,
        java: `import java.util.*;

class Solution {
    public String minWindow(String s, String t) {
        int n = s.length();
        int m = t.length();
        if (m == 0 || n < m) return "";

        int[] need = new int[256];
        for (int i = 0; i < m; i++) {
            need[t.charAt(i)]++;
        }

        int left = 0;
        int missing = m;
        int bestLen = n + 1;
        int bestStart = -1;

        for (int right = 0; right < n; right++) {
            char inCh = s.charAt(right);
            if (need[inCh] > 0) missing--;
            need[inCh]--;

            // Shrink from left until a required character from t becomes uncovered
            while (missing == 0) {
                if (right - left + 1 < bestLen) {
                    bestLen = right - left + 1;
                    bestStart = left;
                }
                char outCh = s.charAt(left++);
                need[outCh]++;
                if (need[outCh] > 0) missing++;
            }
        }
        return bestStart == -1 ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}`,
        lineByLineNotes: [
          "Characters not present in `t` start at `0` in `need[]`, dip negative on `right`, and return at most to `0` on `left++`, never triggering `need[outCh] > 0`.",
          "Storing only `(bestStart, bestLen)` and slicing once at the end avoids `O(N)` substring allocations inside the loop.",
        ],
        equivalenceNote:
          "Both C++ and Java track deficit counts across 256 ASCII slots in `O(N + M)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N + M)",
        space: "O(1)",
        timeExplanation:
          "Building `need` takes `O(M)` and each character of `s` is visited at most once by `right` and once by `left` (`O(2N)`).",
        spaceExplanation:
          "Fixed `256`-integer array plus scalar indices.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Restart anchor scan with copied need[] table",
          optimized: "Expand-then-shrink sliding window tracking missing count",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N + M)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple start-fixed break condition",
          optimized: "Optimal linear runtime even on N = 10^5; slices substring only once",
        },
        {
          parameter: "Limitations",
          bruteForce: "Unusable for large strings when covering window is rare or absent",
          optimized: "Requires careful surplus vs deficit accounting during contraction",
        },
      ],
      preferableReason:
        "Two-pointer contraction shrinks from the left without resetting `right`, achieving linear `O(N + M)` time and `O(1)` space.",
      tradeoffNote:
        "If `s` contains mostly irrelevant characters outside `t`, an optional pre-filtering step storing only `(index, char)` pairs for characters present in `t` can speed up the inner shrink loop further.",
    },
    takeaways: {
      keyConcept:
        "For *smallest* valid window problems, update the best answer inside the `while (valid)` shrinking loop—opposite to *longest* window problems where you shrink while invalid.",
      algorithmicPattern: "Smallest Covering Sliding Window (Expand until Valid, Shrink while Valid)",
      commonMistakes: [
        "Only using size-26 arrays when `s` and `t` contain both uppercase and lowercase letters (`'a'..'z'` and `'A'..'Z'`).",
        "Slicing `s.substr(...)` on every valid window instead of recording `(bestStart, bestLen)`, which degrades runtime back to `O(N^2)`.",
      ],
      edgeCases: [
        "`s.length < t.length` or missing character: immediately returns `\"\"`.",
        "Duplicate characters in `t` (e.g., `t = \"AA\"`): frequency counts (`need['A'] = 2`), not just boolean sets, must be satisfied.",
      ],
      interviewTips: [
        "Contrast Longest Window (`while (!valid) shrink; update;`) vs Smallest Window (`while (valid) { update; shrink; }`).",
        "Highlight recording `(bestStart, bestLen)` to avoid quadratic string copying.",
      ],
      relatedProblemIds: [
        "minimum-window-subsequence",
        "longest-substring-with-at-most-k-distinct-characters",
        "longest-substring-without-repeating-characters",
      ],
    },
  },
  {
    id: "minimum-window-subsequence",
    sequenceNumber: 242,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--longest-and-smallest-window-problems",
    topicTitle: "Longest and Smallest Window Problems",
    title: "Minimum Window Subsequence",
    difficulty: "Pro",
    topicTags: ["Strings", "Dynamic Programming"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/minimum-window-subsequence",
      leetcodeUrl: "https://leetcode.com/problems/minimum-window-subsequence/",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given two strings `s1` and `s2`, find the shortest contiguous substring of `s1` such that `s2` appears as a subsequence (preserving relative order) inside that substring. If no such window exists, return `\"\"`. When multiple windows share the minimum length, return the one with the smallest starting index.",
      inputFormat: "Two lowercase English strings `s1` (length `N`) and `s2` (length `M`).",
      outputFormat: "Return the leftmost shortest contiguous substring of `s1` containing `s2` as a subsequence, or `\"\"`.",
      constraints: [
        "1 <= s1.length <= 2 * 10^4",
        "1 <= s2.length <= 100",
        "s1 and s2 consist of lowercase English letters",
      ],
      examples: [
        {
          input: 's1 = "abcdebdde", s2 = "bde"',
          output: '"bcde"',
          explanation: 'Both "bcde" and "bdde" have length 4 and contain "bde" in order; "bcde" starts earlier so it wins.',
        },
        {
          input: 's1 = "jmeqsiwvaovvnbstl", s2 = "u"',
          output: '""',
          explanation: 'Character "u" never occurs in s1, so no covering window exists.',
        },
        {
          input: 's1 = "fhhjkeejkdjjs", s2 = "jkj"',
          output: '"jkdj"',
          explanation: 'The substring "jkdj" (indices 7..10) has length 4, beating "jkeej" (length 5).',
        },
      ],
      starterSignatureNote:
        "C++: `string minWindow(string s1, string s2)` | Java: `public String minWindow(String s1, String s2)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Start-Anchored Forward Subsequence Match",
      intuition: {
        thinking:
          "Unlike Minimum Window Substring, order matters here (`s2` must appear sequentially). If we fix a starting index `i` where `s1[i] == s2[0]`, the shortest window starting at `i` simply greedily matches `s2[0 .. M - 1]` as early as possible.",
        coreIdea:
          "For every index `i` with `s1[i] == s2[0]`, walk `j` forward from `i` matching `s2[k]` greedily. Once `k == M`, record `[i .. j]` if `j - i + 1 < bestLen` and break.",
        whyItWorks:
          "Greedily matching each `s2[k]` at its earliest appearance after `s2[k - 1]` yields the earliest possible ending index `j` for a fixed start `i`.",
      },
      visual: {
        title: 'Start-Anchored Subsequence Search on s1 = "abcdebdde", s2 = "bde"',
        caption: "Testing every start i with s1[i] == 'b' scans forward until all of 'bde' matches.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 1 ('b')",
              statusNote: 'matches b(1), d(3), e(4) -> "bcde" (len = 4, best)',
              cells: [
                { label: "a", highlight: "dim" },
                { label: "b", highlight: "success" },
                { label: "c", highlight: "accent" },
                { label: "d", highlight: "success" },
                { label: "e", highlight: "success" },
                { label: "b", highlight: "dim" },
                { label: "d", highlight: "dim" },
                { label: "d", highlight: "dim" },
                { label: "e", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 5 ('b')",
              statusNote: 'matches b(5), d(6), e(8) -> "bdde" (len = 4, tie ignored)',
              cells: [
                { label: "b", highlight: "accent" },
                { label: "d", highlight: "accent" },
                { label: "d", highlight: "dim" },
                { label: "e", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          { label: "Start Trigger", desc: "Only begins scanning when s1[i] == s2[0]." },
          { label: "Strict < Comparison", desc: "Updating only on len < bestLen preserves the leftmost tie." },
        ],
        walkthroughSteps: [
          'i = 1 ("b") matches "bde" at indices 1, 3, 4 -> "bcde" (len 4).',
          'i = 5 ("b") matches "bde" at indices 5, 6, 8 -> "bdde" (len 4, not strictly shorter).',
          'Returns "bcde".',
        ],
      },
      algorithm: {
        steps: [
          "If `s2.empty()` or `s1.length < s2.length`, return `\"\"`.",
          "Set `bestLen = n + 1`, `bestStart = -1`.",
          "For `i` from `0` to `n - 1`: if `s1[i] != s2[0]`, continue.",
          "Set `k = 0`; scan `j` from `i` to `n - 1`: if `s1[j] == s2[k]`, increment `k`. When `k == m`, update `(bestLen, bestStart)` if `j - i + 1 < bestLen`, and break.",
          "Return `bestStart == -1 ? \"\" : s1.substr(bestStart, bestLen)`.",
        ],
        pseudocode: `function minWindowBrute(s1, s2):
    n = length(s1), m = length(s2)
    if m == 0 or n < m: return ""
    bestLen = n + 1, bestStart = -1
    for i from 0 to n - 1:
        if s1[i] != s2[0]: continue
        k = 0
        for j from i to n - 1:
            if s1[j] == s2[k]: k += 1
            if k == m:
                if j - i + 1 < bestLen:
                    bestLen = j - i + 1
                    bestStart = i
                break
    return bestStart == -1 ? "" : s1[bestStart .. bestStart + bestLen - 1]`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    string minWindow(string s1, string s2) {
        int n = static_cast<int>(s1.size());
        int m = static_cast<int>(s2.size());
        if (m == 0 || n < m) return "";

        int bestLen = n + 1;
        int bestStart = -1;
        for (int i = 0; i < n; ++i) {
            if (s1[i] != s2[0]) continue;
            int k = 0;
            for (int j = i; j < n; ++j) {
                if (s1[j] == s2[k]) ++k;
                if (k == m) {
                    if (j - i + 1 < bestLen) {
                        bestLen = j - i + 1;
                        bestStart = i;
                    }
                    break;
                }
            }
        }
        return bestStart == -1 ? "" : s1.substr(bestStart, bestLen);
    }
};`,
        java: `import java.util.*;

class Solution {
    public String minWindow(String s1, String s2) {
        int n = s1.length();
        int m = s2.length();
        if (m == 0 || n < m) return "";

        int bestLen = n + 1;
        int bestStart = -1;
        for (int i = 0; i < n; i++) {
            if (s1.charAt(i) != s2.charAt(0)) continue;
            int k = 0;
            for (int j = i; j < n; j++) {
                if (s1.charAt(j) == s2.charAt(k)) k++;
                if (k == m) {
                    if (j - i + 1 < bestLen) {
                        bestLen = j - i + 1;
                        bestStart = i;
                    }
                    break;
                }
            }
        }
        return bestStart == -1 ? "" : s1.substring(bestStart, bestStart + bestLen);
    }
}`,
        lineByLineNotes: [
          "Skipping indices where `s1[i] != s2[0]` helps sparse inputs, yet fails on inputs like `s1 = \"aaa...b\", s2 = \"ac\"` where every `\"a\"` scans to the end.",
          "Using strict `<` in `j - i + 1 < bestLen` ensures ties always pick the smaller starting index `i`.",
        ],
        equivalenceNote:
          "Both C++ and Java scan forward from every occurrence of `s2[0]` in `s1`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "If `s1` consists mostly of `s2[0]` and `s2` fails to complete, every start index scans to the end of `s1`, costing `O(N^2)`.",
        spaceExplanation:
          "Uses only scalar loop variables.",
      },
    },
    optimized: {
      label: "Two-Pointer Forward Match + Backward Shrink",
      intuition: {
        thinking:
          "Suppose scanning forward from `0` finally finishes matching `s2` at `end`. Can there be a shorter subsequence ending at `end`? Yes—by matching `s2` *backwards* from `end` to find the rightmost valid `start`!",
        bruteForceBottleneck:
          "Brute force restarts from every occurrence of `s2[0]` even when hundreds of consecutive `s2[0]`s end at the very same `end` or fail altogether.",
        coreIdea:
          "Scan `i` forward with pointer `j` into `s2`. Once `j == M` at index `end = i`, reverse direction: decrement `i` leftward while decrementing `j` from `M - 1` down to `0` on matches until `j == -1`, locating the tightest `start = i + 1` ending at `end`. Record `[start .. end]` if shorter, then reset `j = 0` and resume at `i = start + 1`.",
        eliminatedWork:
          "Skips every failed prefix completely in one forward pass and jumps past redundant early starts via backward contraction.",
        techniqueUsed: "Forward-Match & Backward-Shrink Two-Pointer",
        whyItWorks:
          "Matching `s2` backwards from `end` greedily chooses the rightmost possible position for each character of `s2`, guaranteeing `start` is maximal (and thus `[start .. end]` is minimal among all windows ending at `end`). Resuming from `start + 1` guarantees no shorter later window is skipped, while strictly increasing `start` preserves leftmost tie-breaking.",
        comparisonWithBruteForce:
          "Avoids `O(N^2)` failed scans and reduces worst-case complexity to `O(N * M)` (practically near `O(N)`) in `O(1)` space.",
      },
      visual: {
        title: 'Forward Match + Backward Shrink on s1 = "abcdebdde", s2 = "bde"',
        caption: "Forward pass ends at e(4); backward pass contracts to rightmost b(1) -> [1 .. 4], then resumes at index 2.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "a", highlight: "dim" },
            { index: "1", value: "b", highlight: "success" },
            { index: "2", value: "c", highlight: "accent" },
            { index: "3", value: "d", highlight: "success" },
            { index: "4", value: "e", highlight: "success" },
            { index: "5", value: "b", highlight: "dim" },
            { index: "6", value: "d", highlight: "dim" },
            { index: "7", value: "d", highlight: "dim" },
            { index: "8", value: "e", highlight: "dim" },
          ],
          pointers: [
            { label: "start=1 (bwd)", cellIndex: 1, color: "success" },
            { label: "end=4 (fwd)", cellIndex: 4, color: "accent" },
          ],
          bracket: {
            from: 1,
            to: 4,
            label: 'Tightest window at end=4 is "bcde" (len=4); next scan starts at idx 2',
          },
        },
        components: [
          { label: "Forward Pointer (i, j)", desc: "Finds earliest end where s2 completes in order." },
          { label: "Backward Shrink", desc: "Walks left from end matching s2[M-1 .. 0] to maximize start." },
        ],
        walkthroughSteps: [
          "Forward scan from 0 matches b(1), d(3), e(4) -> end = 4.",
          "Backward shrink from 4 matches e(4), d(3), b(1) -> start = 1, len = 4 ('bcde').",
          "Resume forward scan from start + 1 = 2 -> next match at end = 8 shrinks to [5..8] ('bdde', len 4, tie ignored).",
        ],
      },
      algorithm: {
        steps: [
          "If `s2.empty()` or `s1.length < s2.length`, return `\"\"`. Initialize `i = 0`, `j = 0`, `bestLen = n + 1`, `bestStart = -1`.",
          "While `i < n`: if `s1[i] == s2[j]`, increment `j`.",
          "If `j == m`: set `end = i`, set `j = m - 1`, and while `j >= 0`, decrement `j` whenever `s1[i] == s2[j]` while decrementing `i` each step. Increment `i` once so `i = start`.",
          "If `end - i + 1 < bestLen`, update `bestLen = end - i + 1` and `bestStart = i`. Reset `j = 0`.",
          "Increment `i` (`i` advances to `start + 1` after a match) and continue until `i == n`. Return `bestStart == -1 ? \"\" : s1.substr(bestStart, bestLen)`.",
        ],
        pseudocode: `function minWindow(s1, s2):
    n = length(s1), m = length(s2)
    if m == 0 or n < m: return ""
    i = 0, j = 0, bestLen = n + 1, bestStart = -1
    while i < n:
        if s1[i] == s2[j]:
            j += 1
            if j == m:
                end = i
                j = m - 1
                while j >= 0:
                    if s1[i] == s2[j]: j -= 1
                    i -= 1
                i += 1
                if end - i + 1 < bestLen:
                    bestLen = end - i + 1
                    bestStart = i
                j = 0
        i += 1
    return bestStart == -1 ? "" : s1[bestStart .. bestStart + bestLen - 1]`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    string minWindow(string s1, string s2) {
        int n = static_cast<int>(s1.size());
        int m = static_cast<int>(s2.size());
        if (m == 0 || n < m) return "";

        int i = 0, j = 0;
        int bestLen = n + 1;
        int bestStart = -1;

        while (i < n) {
            if (s1[i] == s2[j]) {
                ++j;
                if (j == m) {
                    int end = i;
                    j = m - 1;
                    // Shrink backward to find the rightmost valid start for this end
                    while (j >= 0) {
                        if (s1[i] == s2[j]) --j;
                        --i;
                    }
                    ++i; // i is now the tightest start index
                    int winLen = end - i + 1;
                    if (winLen < bestLen) {
                        bestLen = winLen;
                        bestStart = i;
                    }
                    j = 0;
                }
            }
            ++i; // Moves to start + 1 on match, or next index during forward scan
        }
        return bestStart == -1 ? "" : s1.substr(bestStart, bestLen);
    }
};`,
        java: `import java.util.*;

class Solution {
    public String minWindow(String s1, String s2) {
        int n = s1.length();
        int m = s2.length();
        if (m == 0 || n < m) return "";

        int i = 0, j = 0;
        int bestLen = n + 1;
        int bestStart = -1;

        while (i < n) {
            if (s1.charAt(i) == s2.charAt(j)) {
                j++;
                if (j == m) {
                    int end = i;
                    j = m - 1;
                    // Walk backward from end to locate the tightest start
                    while (j >= 0) {
                        if (s1.charAt(i) == s2.charAt(j)) j--;
                        i--;
                    }
                    i++;
                    int winLen = end - i + 1;
                    if (winLen < bestLen) {
                        bestLen = winLen;
                        bestStart = i;
                    }
                    j = 0;
                }
            }
            i++;
        }
        return bestStart == -1 ? "" : s1.substring(bestStart, bestStart + bestLen);
    }
}`,
        lineByLineNotes: [
          "The backward loop `while (j >= 0)` is guaranteed to finish before `i < 0` because the preceding forward scan proved all `m` characters exist in order at indices `>= 0`.",
          "After `++i` restores `i` to `start`, the trailing `++i` at the bottom of the outer loop resumes the search at `start + 1`, never skipping overlapping better windows.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical forward-match and backward-shrink two-pointer pass in `O(1)` auxiliary space.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(1)",
        timeExplanation:
          "Each match triggers a backward shrink over the window, and `start` advances strictly per cycle; with `M <= 100` and `N <= 2 * 10^4`, worst-case total steps stay bounded by `O(N * M)` (and `O(N)` when matches don't heavily overlap).",
        spaceExplanation:
          "Uses only scalar integer indices—no DP table is allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Start-anchored forward subsequence scan per occurrence of s2[0]",
          optimized: "Two-pointer forward subsequence match + backward tightest-start shrink",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N * M)` (near `O(N)` on non-overlapping inputs)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple nested loops without backward pointer arithmetic",
          optimized: "Zero DP allocation and eliminates quadratic scans on failed matches",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails time limits on repeated false-start prefixes",
          optimized: "Worst case can revisit characters across consecutive overlapping matches",
        },
      ],
      preferableReason:
        "Forward matching paired with backward contraction finds the tightest start in `O(1)` space and avoids the `O(N^2)` failed-prefix trap.",
      tradeoffNote:
        "A rolling 1D DP array `dp[j]` (storing the largest starting index in `s1` covering `s2[0..j]`) guarantees strict `O(N * M)` deterministic time at the cost of `O(M)` space, or a `nextPos[N][26]` automaton improves queries to `O(26*N + N*M)`.",
    },
    takeaways: {
      keyConcept:
        "Subsequence ordering breaks standard frequency-map sliding windows; once a valid end is matched forward, matching backward from `end` isolates the tightest start.",
      algorithmicPattern: "Forward-Backward Two-Pointer Subsequence Window",
      commonMistakes: [
        "Resuming the next forward scan at `end + 1` instead of `start + 1`, which misses shorter overlapping windows (e.g., `s1 = \"abbcde\", s2 = \"bde\"` or `\"fhhjkeejkdjjs\", \"jkj\"`).",
        "Using `<=` instead of `<` when updating `bestLen`, which wrongly overwrites an earlier equal-length window with a later one.",
      ],
      edgeCases: [
        "`s2` has length 1: single character matches cleanly in `O(N)` (`winLen = 1`).",
        "`s2` never appears as a subsequence of `s1`: returns `\"\"` in a single `O(N)` pass.",
      ],
      interviewTips: [
        "Explain both the `O(1)`-space forward-backward two-pointer method and the `O(N * M)` DP recurrence `dp[i][j]`.",
        "Walk through why resuming at `start + 1` (never `end + 1`) is essential for correctness.",
      ],
      relatedProblemIds: [
        "minimum-window-substring-",
        "longest-substring-with-at-most-k-distinct-characters",
        "longest-substring-without-repeating-characters",
      ],
    },
  },
  {
    id: "number-of-substrings-containing-all-three-characters",
    sequenceNumber: 243,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--counting-subarrays-and-substrings-problems",
    topicTitle: "Counting Subarrays / Substrings Problems",
    title: "Number of Substrings Containing All Three Characters",
    difficulty: "Core",
    topicTags: ["Strings", "Hashing"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/number-of-substrings-containing-all-three-characters",
      leetcodeUrl: "https://leetcode.com/problems/number-of-substrings-containing-all-three-characters/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/count-substrings-containing-all-three-characters-a-b-and-c",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s` consisting exclusively of characters `'a'`, `'b'`, and `'c'`, return the total number of contiguous substrings that contain at least one `'a'`, at least one `'b'`, and at least one `'c'`.",
      inputFormat: "A string `s` composed solely of `'a'`, `'b'`, and `'c'`.",
      outputFormat: "Return an integer representing the count of substrings containing all three distinct characters.",
      constraints: [
        "1 <= s.length <= 5 * 10^4",
        "s[i] is 'a', 'b', or 'c'",
      ],
      examples: [
        {
          input: 's = "abcba"',
          output: "5",
          explanation: 'Valid substrings are "abc", "abcb", "abcba", "bcba", and "cba" (5 total).',
        },
        {
          input: 's = "ccabcc"',
          output: "8",
          explanation: 'Valid substrings are "ccab", "ccabc", "ccabcc", "cab", "cabc", "cabcc", "abc", and "abcc".',
        },
        {
          input: 's = "abccba"',
          output: "7",
          explanation: 'Valid substrings end at index 2 ("abc"), 3 ("abcc"), 4 ("abccb","bccb"? no, "abccb","bccba"? wait: endings give 1+1+1+4 = 7).',
        },
      ],
      starterSignatureNote:
        "C++: `int numberOfSubstrings(string s)` | Java: `public int numberOfSubstrings(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Substring Bitmask Enumeration",
      intuition: {
        thinking:
          "Checking all `(i, j)` substrings is trivial with a 3-bit mask (`1` for `'a'`, `2` for `'b'`, `4` for `'c'`): as soon as `mask == 7`, every substring starting at `i` and ending at `j` or later is valid.",
        coreIdea:
          "Loop `i = 0 .. N - 1` with `mask = 0`. Inner loop `j = i .. N - 1` sets `mask |= 1 << (s[j] - 'a')`. When `mask == 7`, add `N - j` to `total` and break.",
        whyItWorks:
          "If `s[i .. j]` already contains `'a'`, `'b'`, and `'c'`, appending extra characters up to `N - 1` keeps all three characters present, contributing `N - j` valid substrings.",
      },
      visual: {
        title: 'Start-Anchored Mask Scan on s = "abcba"',
        caption: "Anchor i = 0 hits mask 7 at j = 2 (adding 5 - 2 = 3 substrings); i = 1 hits at j = 4 (+1); i = 2 hits at j = 4 (+1).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 -> j = 2 (abc)",
              statusNote: "mask == 7 -> adds n - j = 3 ('abc','abcb','abcba')",
              cells: [
                { label: "a", highlight: "success" },
                { label: "b", highlight: "success" },
                { label: "c", highlight: "success" },
                { label: "b", highlight: "accent" },
                { label: "a", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 1 -> j = 4 (bcba)",
              statusNote: "mask == 7 -> adds n - j = 1 ('bcba')",
              cells: [
                { label: "b", highlight: "success" },
                { label: "c", highlight: "success" },
                { label: "b", highlight: "dim" },
                { label: "a", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 2 -> j = 4 (cba)",
              statusNote: "mask == 7 -> adds n - j = 1 ('cba')",
              cells: [
                { label: "c", highlight: "success" },
                { label: "b", highlight: "success" },
                { label: "a", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "3-Bit Mask", desc: "Bit 0 = 'a', Bit 1 = 'b', Bit 2 = 'c'; mask == 7 means all three seen." },
          { label: "Suffix Count (N - j)", desc: "Short-circuits remaining j values once mask hits 7." },
        ],
        walkthroughSteps: [
          "Anchor i = 0 completes mask 7 at j = 2 -> adds 5 - 2 = 3 substrings.",
          "Anchor i = 1 completes mask 7 at j = 4 -> adds 5 - 4 = 1 substring.",
          "Anchor i = 2 completes mask 7 at j = 4 -> adds 5 - 4 = 1 substring; total = 5.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `total = 0`.",
          "For `i` from `0` to `n - 1`: set `mask = 0`.",
          "For `j` from `i` to `n - 1`: set `mask |= 1 << (s[j] - 'a')`.",
          "If `mask == 7`, add `(n - j)` to `total` and break.",
          "Return `total`.",
        ],
        pseudocode: `function numberOfSubstringsBrute(s):
    n = length(s), total = 0
    for i from 0 to n - 1:
        mask = 0
        for j from i to n - 1:
            mask |= 1 << (s[j] - 'a')
            if mask == 7:
                total += n - j
                break
    return total`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    int numberOfSubstrings(string s) {
        int n = static_cast<int>(s.size());
        int total = 0;

        for (int i = 0; i < n; ++i) {
            int mask = 0;
            for (int j = i; j < n; ++j) {
                mask |= (1 << (s[j] - 'a'));
                if (mask == 7) {
                    total += (n - j);
                    break;
                }
            }
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int numberOfSubstrings(String s) {
        int n = s.length();
        int total = 0;

        for (int i = 0; i < n; i++) {
            int mask = 0;
            for (int j = i; j < n; j++) {
                mask |= (1 << (s.charAt(j) - 'a'));
                if (mask == 7) {
                    total += (n - j);
                    break;
                }
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Using `mask == 7` checks presence of `'a'`, `'b'`, and `'c'` in a single integer comparison.",
          "On strings with long runs of only two characters (e.g., `25000` `'a'`s followed by `'bc'`), the inner loop takes `O(N^2)` work.",
        ],
        equivalenceNote:
          "Both C++ and Java check all start indices with an identical 3-bit mask and `N - j` suffix break.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "When one of the three characters is missing or appears only near the end, nested loops inspect `O(N^2)` pairs.",
        spaceExplanation:
          "Uses only scalar integers.",
      },
    },
    optimized: {
      label: "Rightmost Minimum-Last-Seen Window Counting",
      intuition: {
        thinking:
          "Fix the ending index `i` instead of the start! Which start indices `L <= i` form a valid substring `s[L .. i]` containing `'a'`, `'b'`, and `'c'`?",
        bruteForceBottleneck:
          "Iterating every start `i` re-scans long segments missing the third character over and over.",
        coreIdea:
          "Maintain `last[3] = {-1, -1, -1}` storing the latest index seen for `'a'`, `'b'`, and `'c'`. At each `i`, update `last[s[i] - 'a'] = i`. Let `minLast = min(last[0], last[1], last[2])`. If `minLast != -1`, then `[minLast .. i]` is the tightest valid window ending at `i`, so every start `0, 1, ..., minLast` is valid—adding `minLast + 1` substrings!",
        eliminatedWork:
          "Eliminates the nested loop entirely by counting all valid prefixes ending at `i` in `O(1)` time.",
        techniqueUsed: "Ending-Anchored Last-Seen Window Counting",
        whyItWorks:
          "Any substring `s[L .. i]` contains all three characters iff `L <= last['a']`, `L <= last['b']`, and `L <= last['c']`—equivalently `0 <= L <= min(last['a'], last['b'], last['c'])`, which gives exactly `minLast + 1` choices for `L`.",
        comparisonWithBruteForce:
          "Cuts runtime from `O(N^2)` to a single-pass `O(N)` while maintaining `O(1)` space.",
      },
      visual: {
        title: 'Last-Seen Counting on s = "abcba"',
        caption: "At i = 4 ('a'), last = {a:4, b:3, c:2} -> minLast = 2 -> valid starts {0, 1, 2} add 3 substrings.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "a", highlight: "accent" },
            { index: "1", value: "b", highlight: "accent" },
            { index: "2", value: "c", highlight: "success" },
            { index: "3", value: "b", highlight: "success" },
            { index: "4", value: "a", highlight: "success" },
          ],
          pointers: [
            { label: "minLast=2 (c)", cellIndex: 2, color: "success" },
            { label: "i=4 (a)", cellIndex: 4, color: "accent" },
          ],
          bracket: {
            from: 2,
            to: 4,
            label: 'Tightest window [2..4] "cba" -> + (2 + 1) = +3 valid starts ending at i=4',
          },
        },
        components: [
          { label: "last[3]", desc: "Tracks latest positions of 'a', 'b', 'c' up to index i." },
          { label: "minLast + 1", desc: "Every start index in [0 .. minLast] covers [minLast .. i]." },
        ],
        walkthroughSteps: [
          "i = 0 ('a'), i = 1 ('b'): minLast = -1 -> +0.",
          "i = 2 ('c'): last = {0,1,2}, minLast = 0 -> +1 ('abc').",
          "i = 3 ('b'): last = {0,3,2}, minLast = 0 -> +1 ('abcb'); i = 4 ('a'): last = {4,3,2}, minLast = 2 -> +3; total = 5.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `last = {-1, -1, -1}` and `total = 0`.",
          "For `i` from `0` to `n - 1`: set `last[s[i] - 'a'] = i`.",
          "Compute `minLast = min(last[0], last[1], last[2])`.",
          "If `minLast != -1`, add `(minLast + 1)` to `total`.",
          "Return `total`.",
        ],
        pseudocode: `function numberOfSubstrings(s):
    last = [-1, -1, -1]
    total = 0
    for i from 0 to length(s) - 1:
        last[s[i] - 'a'] = i
        minLast = min(last[0], last[1], last[2])
        if minLast != -1:
            total += minLast + 1
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <string>
using namespace std;

class Solution {
public:
    int numberOfSubstrings(string s) {
        array<int, 3> last = {-1, -1, -1};
        int total = 0;

        for (int i = 0; i < static_cast<int>(s.size()); ++i) {
            last[s[i] - 'a'] = i;
            int minLast = min({last[0], last[1], last[2]});
            if (minLast != -1) {
                // Every start index in [0 .. minLast] includes all three chars up to i
                total += minLast + 1;
            }
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int numberOfSubstrings(String s) {
        int[] last = {-1, -1, -1};
        int total = 0;

        for (int i = 0; i < s.length(); i++) {
            last[s.charAt(i) - 'a'] = i;
            int minLast = Math.min(last[0], Math.min(last[1], last[2]));
            if (minLast != -1) {
                // Substrings [0..i], [1..i], ..., [minLast..i] all contain a, b, and c
                total += minLast + 1;
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Even if `minLast == -1`, checking `if (minLast != -1)` prevents adding `0` needlessly—actually `(-1) + 1 == 0` too, making the guard even clearer.",
          "With `N <= 5 * 10^4`, the maximum answer `~1.25 * 10^9` fits comfortably inside signed 32-bit `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same single-pass `minLast + 1` accumulator in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Single pass through `s` performing three `min` comparisons per character.",
        spaceExplanation:
          "Fixed 3-element `last` array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Start-anchored bitmask scan summing (N - j) suffixes",
          optimized: "End-anchored minLast + 1 prefix counting in one pass",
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
          bruteForce: "Intuitive forward early-exit",
          optimized: "Strict O(N) pass with just 3 integer variables",
        },
        {
          parameter: "Limitations",
          bruteForce: "Slow when one of a, b, or c appears near the end",
          optimized: "Counting min(last[]) is O(1) only for small fixed alphabet (3 chars)",
        },
      ],
      preferableReason:
        "Tracking the three latest indices computes the exact number of valid substrings ending at each position in `O(1)` time per index.",
      tradeoffNote:
        "If generalized to `K` required characters (`K` arbitrary), use the shrinkable two-pointer window adding `(n - right)` whenever all `K` characters are present instead of taking `min` across a `K`-sized array.",
    },
    takeaways: {
      keyConcept:
        "If `[minLast .. i]` is the smallest window ending at `i` that contains all three characters, then ALL `minLast + 1` prefixes `[0 .. i], [1 .. i], ..., [minLast .. i]` are also valid.",
      algorithmicPattern: "At-Least-All-Required Counting / Last-Seen Index",
      commonMistakes: [
        "Adding only `1` instead of `minLast + 1` (or `n - right`) when a valid window is discovered.",
        "Using `atMost(3) - atMost(2)` unnecessarily when `last[3]` solves it in one clean pass.",
      ],
      edgeCases: [
        "String contains fewer than 3 distinct characters (e.g., `\"aaaa\"` or `\"abab\"`): `minLast` remains `-1`, returns `0`.",
        "Shortest valid string `\"abc\"`, `\"cba\"`: returns `1`.",
      ],
      interviewTips: [
        "Explain both the `last[3]` end-anchored view (`+= minLast + 1`) and the two-pointer start-anchored view (`+= n - right` while shrinking `left`).",
        "Check overflow bounds (`N * (N + 1) / 2` for `N = 5 * 10^4` is `~1.25e9 < 2^31 - 1`).",
      ],
      relatedProblemIds: [
        "binary-subarrays-with-sum",
        "count-number-of-nice-subarrays",
        "subarrays-with-k-different-integers",
      ],
    },
  },
  {
    id: "binary-subarrays-with-sum",
    sequenceNumber: 244,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--counting-subarrays-and-substrings-problems",
    topicTitle: "Counting Subarrays / Substrings Problems",
    title: "Binary Subarrays With Sum",
    difficulty: "Core",
    topicTags: ["Arrays", "Hashing"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/binary-subarrays-with-sum",
      leetcodeUrl: "https://leetcode.com/problems/binary-subarrays-with-sum/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/binary-subarrays-with-sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a binary array `nums` (containing only `0`s and `1`s) and an integer `goal`, return the total number of non-empty contiguous subarrays whose element sum equals `goal`.",
      inputFormat: "A binary array `nums` of length `N` and an integer `goal` (`0 <= goal <= N`).",
      outputFormat: "Return the count of non-empty subarrays summing to `goal`.",
      constraints: [
        "1 <= nums.length <= 3 * 10^4",
        "0 <= goal <= nums.length",
        "nums[i] is either 0 or 1",
      ],
      examples: [
        {
          input: "nums = [1, 1, 0, 1, 0, 0, 1], goal = 3",
          output: "4",
          explanation: "The four subarrays with sum 3 are [1,1,0,1], [1,1,0,1,0], [1,1,0,1,0,0], and [1,0,1,0,0,1].",
        },
        {
          input: "nums = [0, 0, 0, 0, 1], goal = 0",
          output: "10",
          explanation: "Every non-empty subarray inside the prefix of four 0s sums to 0: 4 * 5 / 2 = 10.",
        },
        {
          input: "nums = [1, 0, 1, 0, 1], goal = 2",
          output: "4",
          explanation: "Valid subarrays are [1,0,1], [1,0,1,0], [0,1,0,1], and [1,0,1] (last three elements).",
        },
      ],
      starterSignatureNote:
        "C++: `int numSubarraysWithSum(vector<int>& nums, int goal)` | Java: `public int numSubarraysWithSum(int[] nums, int goal)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Subarray Sum Enumeration",
      intuition: {
        thinking:
          "Because every element is non-negative (`0` or `1`), accumulating sums from each start index `i` can stop as soon as the sum exceeds `goal`.",
        coreIdea:
          "Outer loop fixes `i = 0 .. N - 1` with `sum = 0`. Inner loop advances `j` from `i` to `N - 1`, adds `nums[j]`, increments `count` whenever `sum == goal`, and breaks if `sum > goal`.",
        whyItWorks:
          "Adding only `0` or `1` never decreases `sum`, so once `sum > goal` for a start `i`, no longer extension can ever sum back down to `goal`.",
      },
      visual: {
        title: "Subarray Sum Scan on nums = [1, 1, 0, 1, 0, 0, 1], goal = 3",
        caption: "From i = 0, zeros extend valid sum = 3 across j = 3, 4, 5 before breaking at j = 6 (sum = 4).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0, j = 3..5",
              statusNote: "sum == 3 -> 3 matches ([0..3], [0..4], [0..5]); breaks at j=6",
              cells: [
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "0", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "0", highlight: "accent" },
                { label: "0", highlight: "accent" },
                { label: "1", highlight: "error" },
              ],
            },
            {
              stepTitle: "i = 1, j = 6",
              statusNote: "sum == 3 -> 1 match ([1..6])",
              cells: [
                { label: "1", highlight: "success" },
                { label: "0", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "0", highlight: "success" },
                { label: "0", highlight: "success" },
                { label: "1", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Running Sum", desc: "Reset to 0 at every left endpoint i." },
          { label: "Non-Negative Break", desc: "Terminates inner loop when sum > goal." },
        ],
        walkthroughSteps: [
          "Anchor i = 0 hits sum 3 at indices 3, 4, 5 (+3) and stops at 6 (sum 4).",
          "Anchor i = 1 hits sum 3 at index 6 (+1); anchors 2..6 never reach 3.",
          "Total count = 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `count = 0`.",
          "For `i` from `0` to `n - 1`: set `sum = 0`.",
          "For `j` from `i` to `n - 1`: add `nums[j]` to `sum`. If `sum > goal`, break. If `sum == goal`, increment `count`.",
          "Return `count`.",
        ],
        pseudocode: `function numSubarraysWithSumBrute(nums, goal):
    count = 0
    for i from 0 to length(nums) - 1:
        sum = 0
        for j from i to length(nums) - 1:
            sum += nums[j]
            if sum > goal: break
            if sum == goal: count += 1
    return count`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int numSubarraysWithSum(vector<int>& nums, int goal) {
        int n = static_cast<int>(nums.size());
        int count = 0;

        for (int i = 0; i < n; ++i) {
            int sum = 0;
            for (int j = i; j < n; ++j) {
                sum += nums[j];
                if (sum > goal) break;
                if (sum == goal) ++count;
            }
        }
        return count;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int numSubarraysWithSum(int[] nums, int goal) {
        int n = nums.length;
        int count = 0;

        for (int i = 0; i < n; i++) {
            int sum = 0;
            for (int j = i; j < n; j++) {
                sum += nums[j];
                if (sum > goal) break;
                if (sum == goal) count++;
            }
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "Breaking when `sum > goal` handles `goal = 0` safely too—as soon as a `1` is encountered, the inner loop stops.",
          "An array of `3 * 10^4` zeros with `goal = 0` forces `~4.5 * 10^8` inner steps.",
        ],
        equivalenceNote:
          "Both C++ and Java count all matching subarrays via identical start-anchored loops.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Long stretches of zeros (or large `goal`) make inner loops scan up to `O(N^2)` pairs.",
        spaceExplanation:
          "Uses only constant scalar counters.",
      },
    },
    optimized: {
      label: "atMost(goal) - atMost(goal - 1) Sliding Window",
      intuition: {
        thinking:
          "Why does a standard single sliding window struggle to count subarrays with *exact* sum `goal` when `0`s are present? Because advancing `left` past `0`s doesn't change the sum, making the valid range of `left` ambiguous! Counting `sum <= goal` eliminates that ambiguity.",
        bruteForceBottleneck:
          "Prefix-sum + hash map solves it in `O(N)` time but requires `O(N)` extra memory; nested loops use `O(1)` space but `O(N^2)` time.",
        coreIdea:
          "Write a helper `atMost(nums, target)` that counts subarrays with sum `<= target` using a standard sliding window (`count += right - left + 1` whenever `sum <= target`; returns `0` if `target < 0`). Then `exact(goal) = atMost(goal) - atMost(goal - 1)`!",
        eliminatedWork:
          "Avoids `O(N)` prefix hash maps and `O(N^2)` enumeration by running two linear `O(1)`-space windows.",
        techniqueUsed: "Inclusion-Exclusion via atMost(K) - atMost(K - 1)",
        whyItWorks:
          "Because every subarray sum is an integer, `{sum == goal} = {sum <= goal} \\ {sum <= goal - 1}`. And because `nums[i] >= 0`, `sum` is monotonic in window expansion, so for any `right`, all starts in `[left .. right]` have `sum <= target`.",
        comparisonWithBruteForce:
          "Runs in `O(N)` time (two linear scans) with `O(1)` space—strictly beating `O(N^2)` time and improving upon prefix-sum's `O(N)` space.",
      },
      visual: {
        title: "atMost(3) - atMost(2) on nums = [1, 1, 0, 1, 0, 0, 1], goal = 3",
        caption: "At right = 5 (idx 5), atMost(3) keeps left=0 (adding 6 subarrays) while atMost(2) shrinks to left=1 (adding 5) -> +1 match at index 5.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "accent" },
            { index: "1", value: "1", highlight: "success" },
            { index: "2", value: "0", highlight: "success" },
            { index: "3", value: "1", highlight: "success" },
            { index: "4", value: "0", highlight: "success" },
            { index: "5", value: "0", highlight: "success" },
            { index: "6", value: "1", highlight: "dim" },
          ],
          pointers: [
            { label: "left_atMost(3)=0", cellIndex: 0, color: "accent" },
            { label: "left_atMost(2)=1", cellIndex: 1, color: "warn" },
            { label: "right=5", cellIndex: 5, color: "success" },
          ],
          bracket: {
            from: 0,
            to: 5,
            label: "atMost(3)=27 - atMost(2)=23 -> Exact sum 3 count = 4",
          },
        },
        components: [
          { label: "atMost(target) Helper", desc: "Shrinks left while sum > target, adding (right - left + 1) per step." },
          { label: "Negative Guard", desc: "When goal == 0, atMost(-1) immediately returns 0." },
        ],
        walkthroughSteps: [
          "atMost([1,1,0,1,0,0,1], 3): window lengths at right=0..6 are 1+2+3+4+5+6+6 = 27.",
          "atMost([1,1,0,1,0,0,1], 2): window lengths at right=0..6 are 1+2+3+3+4+5+5 = 23.",
          "Subtracting 27 - 23 yields exact count = 4.",
        ],
      },
      algorithm: {
        steps: [
          "Define `atMost(nums, target)`: if `target < 0`, return `0`.",
          "Initialize `left = 0`, `sum = 0`, `count = 0`.",
          "For `right` from `0` to `n - 1`: add `nums[right]` to `sum`. While `sum > target`, subtract `nums[left]` and increment `left`. Add `(right - left + 1)` to `count`.",
          "Return `atMost(nums, goal) - atMost(nums, goal - 1)`.",
        ],
        pseudocode: `function atMost(nums, target):
    if target < 0: return 0
    left = 0, sum = 0, count = 0
    for right from 0 to length(nums) - 1:
        sum += nums[right]
        while sum > target:
            sum -= nums[left]
            left += 1
        count += right - left + 1
    return count

function numSubarraysWithSum(nums, goal):
    return atMost(nums, goal) - atMost(nums, goal - 1)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    int atMost(const vector<int>& nums, int target) {
        if (target < 0) return 0;
        int left = 0;
        int sum = 0;
        int count = 0;

        for (int right = 0; right < static_cast<int>(nums.size()); ++right) {
            sum += nums[right];
            while (sum > target) {
                sum -= nums[left++];
            }
            // All subarrays [left..right], [left+1..right], ..., [right..right] have sum <= target
            count += right - left + 1;
        }
        return count;
    }

public:
    int numSubarraysWithSum(vector<int>& nums, int goal) {
        return atMost(nums, goal) - atMost(nums, goal - 1);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int atMost(int[] nums, int target) {
        if (target < 0) return 0;
        int left = 0;
        int sum = 0;
        int count = 0;

        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];
            while (sum > target) {
                sum -= nums[left++];
            }
            // Count every non-empty suffix inside [left .. right]
            count += right - left + 1;
        }
        return count;
    }

    public int numSubarraysWithSum(int[] nums, int goal) {
        return atMost(nums, goal) - atMost(nums, goal - 1);
    }
}`,
        lineByLineNotes: [
          "The `if (target < 0) return 0;` guard is essential when `goal == 0` because `goal - 1` is `-1`.",
          "With `N <= 3 * 10^4`, `atMost` reaches at most `N * (N + 1) / 2 ~ 4.5 * 10^8`, well inside 32-bit signed `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java implement the identical `atMost(goal) - atMost(goal - 1)` sliding-window difference.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Each of the two `atMost` calls performs one sliding-window pass where `left` and `right` advance at most `N` times (`O(4N) = O(N)`).",
        spaceExplanation:
          "Only scalar counters (`left`, `sum`, `count`) are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested start-end sum enumeration",
          optimized: "atMost(goal) - atMost(goal - 1) sliding window difference",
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
          bruteForce: "Direct sum check without decomposition",
          optimized: "Linear time AND constant space (beats O(N)-space prefix-sum hash map)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Slow on all-zero arrays when goal = 0",
          optimized: "Relies on non-negative elements (`nums[i] >= 0`) so sum increases monotonically",
        },
      ],
      preferableReason:
        "`atMost(goal) - atMost(goal - 1)` attains optimal `O(N)` time while saving the `O(N)` hash map space of prefix sums.",
      tradeoffNote:
        "If `nums` could contain negative integers (`-1`s), `atMost` monotonicity breaks—you must then use Prefix Sum + Hash Map (`O(N)` time, `O(N)` space).",
    },
    takeaways: {
      keyConcept:
        "Exact-`K` counting on non-negative arrays reduces cleanly to `atMost(K) - atMost(K - 1)` using a monotonic sliding window.",
      algorithmicPattern: "atMost(K) - atMost(K - 1) Exact Subarray Counting",
      commonMistakes: [
        "Forgetting `if (target < 0) return 0;` inside `atMost`, causing an infinite `while (sum > -1)` loop or out-of-bounds read when `goal == 0`.",
        "Trying to count exact sums in a single sliding window—leading `0`s cause valid subarrays to be undercounted unless you track a second `left` pointer or use `atMost` subtraction.",
      ],
      edgeCases: [
        "`goal = 0` on `[0, 0, 0, 0, 1]`: `atMost(0)` counts `1 + 2 + 3 + 4 + 0 = 10`, `atMost(-1)` returns `0`.",
        "`goal > sum(nums)`: both `atMost(goal)` and `atMost(goal - 1)` equal `N * (N + 1) / 2`, yielding `0`.",
      ],
      interviewTips: [
        "Highlight why `O(1)` space beats the `O(N)` prefix-sum map when `nums` is binary/non-negative, and point out where prefix-sum is still needed (when negative numbers appear).",
        "Explicitly verify the `goal = 0` trace during walkthroughs.",
      ],
      relatedProblemIds: [
        "count-number-of-nice-subarrays",
        "subarrays-with-k-different-integers",
        "number-of-substrings-containing-all-three-characters",
      ],
    },
  },
  {
    id: "count-number-of-nice-subarrays",
    sequenceNumber: 245,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--counting-subarrays-and-substrings-problems",
    topicTitle: "Counting Subarrays / Substrings Problems",
    title: "Count number of Nice subarrays",
    difficulty: "Pro",
    topicTags: ["Arrays", "Hashing", "Mathematics"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/count-number-of-nice-subarrays",
      leetcodeUrl: "https://leetcode.com/problems/count-number-of-nice-subarrays/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/count-nice-subarrays",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` and an integer `k`, a contiguous subarray is called *nice* if it contains exactly `k` odd numbers. Return the total number of nice subarrays in `nums`.",
      inputFormat: "An integer array `nums` of length `N` and an integer `k` (`1 <= k <= N`).",
      outputFormat: "Return an integer equal to the number of subarrays containing exactly `k` odd integers.",
      constraints: [
        "1 <= nums.length <= 5 * 10^4",
        "1 <= nums[i] <= 10^5",
        "1 <= k <= nums.length",
      ],
      examples: [
        {
          input: "nums = [1, 1, 2, 1, 1], k = 3",
          output: "2",
          explanation: "The two subarrays containing exactly 3 odd numbers are [1, 1, 2, 1] and [1, 2, 1, 1].",
        },
        {
          input: "nums = [4, 8, 2], k = 1",
          output: "0",
          explanation: "There are no odd numbers in the array, so no nice subarray exists.",
        },
        {
          input: "nums = [41, 3, 5], k = 2",
          output: "2",
          explanation: "Every number is odd, so the two length-2 subarrays [41, 3] and [3, 5] each contain 2 odds.",
        },
      ],
      starterSignatureNote:
        "C++: `int numberOfOddSubarrays(vector<int>& nums, int k)` | Java: `public int numberOfOddSubarrays(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Subarray Odd-Parity Scan",
      intuition: {
        thinking:
          "Since even numbers contribute `0` odds and odd numbers contribute `1` odd, counting odds in `nums[i .. j]` never decreases as `j` grows.",
        coreIdea:
          "For every starting index `i`, maintain `odds = 0` and advance `j` rightward: increment `odds` whenever `(nums[j] & 1) == 1`. If `odds > k`, break; if `odds == k`, increment `count`.",
        whyItWorks:
          "Once `odds` exceeds `k` for a given `i`, extending `j` further can never reduce the odd count back to `k`.",
      },
      visual: {
        title: "Odd-Count Scan on nums = [1, 1, 2, 1, 1], k = 3",
        caption: "i = 0 hits odds = 3 at j = 3 and breaks at j = 4; i = 1 hits odds = 3 at j = 4.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0, j = 0..3",
              statusNote: "odds == 3 -> [1, 1, 2, 1] (+1); breaks at j = 4",
              cells: [
                { label: "1 (odd)", highlight: "success" },
                { label: "1 (odd)", highlight: "success" },
                { label: "2 (even)", highlight: "accent" },
                { label: "1 (odd)", highlight: "success" },
                { label: "1 (odd)", highlight: "error" },
              ],
            },
            {
              stepTitle: "i = 1, j = 1..4",
              statusNote: "odds == 3 -> [1, 2, 1, 1] (+1)",
              cells: [
                { label: "1 (odd)", highlight: "success" },
                { label: "2 (even)", highlight: "accent" },
                { label: "1 (odd)", highlight: "success" },
                { label: "1 (odd)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Parity Check", desc: "(nums[j] & 1) converts odd -> 1 and even -> 0." },
          { label: "Early Cutoff", desc: "Breaks inner scan when odds > k." },
        ],
        walkthroughSteps: [
          "Anchor i = 0 scans indices 0..3 (odds = 3 -> +1), aborts at index 4 (odds = 4).",
          "Anchor i = 1 scans indices 1..4 (odds = 3 -> +1).",
          "Anchors 2, 3, 4 cannot collect 3 odds; total = 2.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `count = 0`.",
          "For `i` from `0` to `n - 1`: set `odds = 0`.",
          "For `j` from `i` to `n - 1`: add `(nums[j] & 1)` to `odds`. If `odds > k`, break. If `odds == k`, increment `count`.",
          "Return `count`.",
        ],
        pseudocode: `function numberOfOddSubarraysBrute(nums, k):
    count = 0
    for i from 0 to length(nums) - 1:
        odds = 0
        for j from i to length(nums) - 1:
            odds += nums[j] & 1
            if odds > k: break
            if odds == k: count += 1
    return count`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int numberOfOddSubarrays(vector<int>& nums, int k) {
        int n = static_cast<int>(nums.size());
        int count = 0;

        for (int i = 0; i < n; ++i) {
            int odds = 0;
            for (int j = i; j < n; ++j) {
                odds += (nums[j] & 1);
                if (odds > k) break;
                if (odds == k) ++count;
            }
        }
        return count;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int numberOfOddSubarrays(int[] nums, int k) {
        int n = nums.length;
        int count = 0;

        for (int i = 0; i < n; i++) {
            int odds = 0;
            for (int j = i; j < n; j++) {
                odds += (nums[j] & 1);
                if (odds > k) break;
                if (odds == k) count++;
            }
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "Bitwise `(nums[j] & 1)` returns `1` for any odd integer (even if negative in general) and `0` for even integers.",
          "An array of all even numbers causes all `N * (N + 1) / 2` pairs to be checked.",
        ],
        equivalenceNote:
          "Both C++ and Java check all subarrays with identical odd-parity accumulation.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "When odds are sparse (e.g., mostly even numbers), every start `i` scans through to the end of `nums`.",
        spaceExplanation:
          "Only scalar counters are used.",
      },
    },
    optimized: {
      label: "Parity Transformation + atMost(k) - atMost(k - 1) Sliding Window",
      intuition: {
        thinking:
          "If we replace every even number with `0` and every odd number with `1` conceptually (`nums[i] & 1`), counting subarrays with `k` odd numbers becomes *literally identical* to Binary Subarrays With Sum `k`!",
        bruteForceBottleneck:
          "Nested scanning over long runs of even numbers wastes `O(N^2)` operations.",
        coreIdea:
          "Compute `atMost(nums, k) - atMost(nums, k - 1)`, where `atMost(nums, target)` uses a sliding window counting `odds += (nums[right] & 1)` and shrinking `left` while `odds > target`, summing `(right - left + 1)` at each `right`.",
        eliminatedWork:
          "Eliminates quadratic subarray scans and avoids `O(N)` prefix-parity hash maps.",
        techniqueUsed: "Parity Reduction + atMost(K) - atMost(K - 1)",
        whyItWorks:
          "Subarrays with at most `k` odd numbers minus subarrays with at most `k - 1` odd numbers leaves strictly those with exact odd count `k`. Because `nums[i] & 1 >= 0`, `atMost` counts every valid start in `[left .. right]` in `O(1)` per right step.",
        comparisonWithBruteForce:
          "Improves runtime from `O(N^2)` to `O(N)` in `O(1)` extra space without mutating the input array.",
      },
      visual: {
        title: "Parity Reduction + atMost(3) - atMost(2) on [1, 1, 2, 1, 1], k = 3",
        caption: "Parity bits [1, 1, 0, 1, 1]: atMost(3) = 14 minus atMost(2) = 12 gives 2 nice subarrays.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1 (p=1)", highlight: "success" },
            { index: "1", value: "1 (p=1)", highlight: "success" },
            { index: "2", value: "2 (p=0)", highlight: "accent" },
            { index: "3", value: "1 (p=1)", highlight: "success" },
            { index: "4", value: "1 (p=1)", highlight: "dim" },
          ],
          pointers: [
            { label: "left=0", cellIndex: 0, color: "accent" },
            { label: "right=3", cellIndex: 3, color: "success" },
          ],
          bracket: {
            from: 0,
            to: 3,
            label: "atMost(3)=14 - atMost(2)=12 -> Exact k=3 nice subarrays = 2",
          },
        },
        components: [
          { label: "Parity Projection", desc: "Reads (nums[x] & 1) on the fly with zero array mutation." },
          { label: "atMost Subtraction", desc: "Isolates exact odd count k from <= k minus <= k - 1." },
        ],
        walkthroughSteps: [
          "atMost([1,1,0,1,1], 3) adds lengths 1+2+3+4+4 = 14.",
          "atMost([1,1,0,1,1], 2) adds lengths 1+2+3+3+3 = 12.",
          "Difference 14 - 12 = 2 matches [1,1,2,1] and [1,2,1,1].",
        ],
      },
      algorithm: {
        steps: [
          "Define `atMost(nums, target)`: if `target < 0`, return `0`.",
          "Set `left = 0`, `odds = 0`, `count = 0`.",
          "For `right` from `0` to `n - 1`: add `(nums[right] & 1)` to `odds`; while `odds > target`, subtract `(nums[left] & 1)` and increment `left`; add `(right - left + 1)` to `count`.",
          "Return `atMost(nums, k) - atMost(nums, k - 1)`.",
        ],
        pseudocode: `function atMost(nums, target):
    if target < 0: return 0
    left = 0, odds = 0, count = 0
    for right from 0 to length(nums) - 1:
        odds += nums[right] & 1
        while odds > target:
            odds -= nums[left] & 1
            left += 1
        count += right - left + 1
    return count

function numberOfOddSubarrays(nums, k):
    return atMost(nums, k) - atMost(nums, k - 1)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    int atMost(const vector<int>& nums, int target) {
        if (target < 0) return 0;
        int left = 0;
        int odds = 0;
        int count = 0;

        for (int right = 0; right < static_cast<int>(nums.size()); ++right) {
            odds += (nums[right] & 1);
            while (odds > target) {
                odds -= (nums[left++] & 1);
            }
            // All suffixes of [left .. right] contain at most target odd elements
            count += right - left + 1;
        }
        return count;
    }

public:
    int numberOfOddSubarrays(vector<int>& nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int atMost(int[] nums, int target) {
        if (target < 0) return 0;
        int left = 0;
        int odds = 0;
        int count = 0;

        for (int right = 0; right < nums.length; right++) {
            odds += (nums[right] & 1);
            while (odds > target) {
                odds -= (nums[left++] & 1);
            }
            // Count every subarray ending at right with <= target odd integers
            count += right - left + 1;
        }
        return count;
    }

    public int numberOfOddSubarrays(int[] nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }
}`,
        lineByLineNotes: [
          "Computing `(nums[x] & 1)` inline preserves `nums` read-only and avoids allocating a binary copy.",
          "With `N <= 5 * 10^4`, `N * (N + 1) / 2 ~ 1.25 * 10^9`, fitting comfortably in 32-bit signed `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java apply the exact parity mapping `x & 1` with `atMost(k) - atMost(k - 1)`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Runs two linear sliding-window passes (`O(N)` total).",
        spaceExplanation:
          "Constant scalar counters only.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested subarray scan counting odd elements",
          optimized: "Parity projection + atMost(k) - atMost(k - 1) sliding window",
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
          bruteForce: "Simple parity check without inclusion-exclusion",
          optimized: "O(N) time and O(1) space without hash maps or input mutation",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on N = 5 * 10^4",
          optimized: "Two passes instead of a single prefix-parity map pass",
        },
      ],
      preferableReason:
        "Projecting `nums[i]` onto `{0, 1}` via `& 1` reduces the problem directly to Binary Subarrays With Sum in `O(N)` time and `O(1)` space.",
      tradeoffNote:
        "An alternative one-pass `O(N)`-time, `O(1)`-space gap-multiplier method counts even gaps between every `k`-th odd index, though `atMost(k) - atMost(k - 1)` is much simpler and less error-prone.",
    },
    takeaways: {
      keyConcept:
        "Recognizing parity equivalence (`odd -> 1, even -> 0`) immediately maps Nice Subarrays onto Binary Subarrays With Sum.",
      algorithmicPattern: "Parity Projection + atMost(K) - atMost(K - 1)",
      commonMistakes: [
        "Using `nums[i] % 2 == 1` on potentially negative numbers in languages where `-3 % 2 == -1`—using `(nums[i] & 1)` works for all signed integers.",
        "Modifying `nums` in-place when caller expects an unmodified array.",
      ],
      edgeCases: [
        "Fewer than `k` odd numbers in the entire array (e.g., `[4, 8, 2], k = 1`): `atMost(k)` and `atMost(k - 1)` both return `N*(N+1)/2`, so difference is `0`.",
        "All odd elements (`[41, 3, 5], k = 2`): returns `N - k + 1`.",
      ],
      interviewTips: [
        "Explicitly point out the reduction to Binary Subarrays With Sum right away—interviewers love pattern recognition.",
        "Also mention the single-pass `even-gap` counting approach if asked for a strict one-pass `O(1)`-space solution.",
      ],
      relatedProblemIds: [
        "binary-subarrays-with-sum",
        "subarrays-with-k-different-integers",
        "number-of-substrings-containing-all-three-characters",
      ],
    },
  },
  {
    id: "subarrays-with-k-different-integers",
    sequenceNumber: 246,
    moduleOrder: 11,
    moduleSlug: "sliding-window-and-2-pointer",
    moduleTitle: "Sliding Window / 2 Pointer",
    topicId: "sliding-window-and-2-pointer--counting-subarrays-and-substrings-problems",
    topicTitle: "Counting Subarrays / Substrings Problems",
    title: "Subarrays with K Different Integers",
    difficulty: "Pro",
    topicTags: ["Arrays", "Hashing"],
    patternTags: ["Sliding Window"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/subarrays-with-k-different-integers",
      leetcodeUrl: "https://leetcode.com/problems/subarrays-with-k-different-integers/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/subarrays-with-k-different-integers",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` and an integer `k`, return the number of *good* subarrays of `nums`, where a good subarray is a contiguous subarray containing *exactly* `k` distinct integers.",
      inputFormat: "An integer array `nums` of length `N` and an integer `k` (`1 <= k <= N`).",
      outputFormat: "Return the total count of contiguous subarrays having exactly `k` distinct values.",
      constraints: [
        "1 <= nums.length <= 2 * 10^4",
        "1 <= nums[i], k <= nums.length",
      ],
      examples: [
        {
          input: "nums = [1, 2, 1, 2, 3], k = 2",
          output: "7",
          explanation: "The 7 good subarrays are [1,2], [2,1], [1,2], [2,3], [1,2,1], [2,1,2], and [1,2,1,2].",
        },
        {
          input: "nums = [1, 2, 1, 3, 4], k = 3",
          output: "3",
          explanation: "The 3 subarrays with exactly 3 distinct integers are [1,2,1,3], [2,1,3], and [1,3,4].",
        },
        {
          input: "nums = [1, 1, 1, 1], k = 1",
          output: "10",
          explanation: "Every contiguous subarray has only 1 distinct integer, giving 4 * 5 / 2 = 10.",
        },
      ],
      starterSignatureNote:
        "C++: `int subarraysWithKDistinct(vector<int>& nums, int k)` | Java: `public int subarraysWithKDistinct(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Subarray Distinct-Set Counting",
      intuition: {
        thinking:
          "Fix a starting index `i` and scan `j` rightward while adding `nums[j]` to a set. Once the set holds `k` items, count the subarray; as soon as a `(k + 1)`-th item arrives, stop.",
        coreIdea:
          "For every start `i = 0 .. N - 1`, initialize an empty `unordered_set` / `HashSet`. For `j = i .. N - 1`, insert `nums[j]`: if `set.size() > k`, break; if `set.size() == k`, increment `count`.",
        whyItWorks:
          "The number of distinct elements in `nums[i .. j]` is monotonically non-decreasing as `j` increases, so breaking above `k` never misses a valid subarray anchored at `i`.",
      },
      visual: {
        title: "Distinct-Set Scan on nums = [1, 2, 1, 2, 3], k = 2",
        caption: "Anchor i = 0 counts 3 good subarrays ([1,2], [1,2,1], [1,2,1,2]) before index 4 ('3') breaks it.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0, set = {1, 2}",
              statusNote: "j = 1, 2, 3 -> +3 matches; breaks at j = 4 (val 3)",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "error" },
              ],
            },
            {
              stepTitle: "i = 1..3",
              statusNote: "i=1 gives +2 ([2,1], [2,1,2]); i=2 gives +1 ([1,2]); i=3 gives +1 ([2,3])",
              cells: [
                { label: "2", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Hash Set", desc: "Rebuilt for every starting index i; stops once size > k." },
          { label: "Exact Match Counter", desc: "Increments whenever set.size() == k." },
        ],
        walkthroughSteps: [
          "Anchor i = 0 collects [1,2], [1,2,1], [1,2,1,2] (+3) and stops at 3.",
          "Anchor i = 1 collects [2,1], [2,1,2] (+2); i = 2 collects [1,2] (+1); i = 3 collects [2,3] (+1).",
          "Total across all starts = 3 + 2 + 1 + 1 = 7.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `count = 0`.",
          "For `i` from `0` to `n - 1`: create an empty hash set `seen`.",
          "For `j` from `i` to `n - 1`: insert `nums[j]` into `seen`. If `seen.size() > k`, break. If `seen.size() == k`, increment `count`.",
          "Return `count`.",
        ],
        pseudocode: `function subarraysWithKDistinctBrute(nums, k):
    count = 0
    for i from 0 to length(nums) - 1:
        seen = empty set
        for j from i to length(nums) - 1:
            seen.add(nums[j])
            if seen.size() > k: break
            if seen.size() == k: count += 1
    return count`,
      },
      code: {
        cpp: `#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    int subarraysWithKDistinct(vector<int>& nums, int k) {
        int n = static_cast<int>(nums.size());
        int count = 0;

        for (int i = 0; i < n; ++i) {
            unordered_set<int> seen;
            for (int j = i; j < n; ++j) {
                seen.insert(nums[j]);
                if (static_cast<int>(seen.size()) > k) break;
                if (static_cast<int>(seen.size()) == k) ++count;
            }
        }
        return count;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int subarraysWithKDistinct(int[] nums, int k) {
        int n = nums.length;
        int count = 0;

        for (int i = 0; i < n; i++) {
            Set<Integer> seen = new HashSet<>();
            for (int j = i; j < n; j++) {
                seen.add(nums[j]);
                if (seen.size() > k) break;
                if (seen.size() == k) count++;
            }
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "Breaking early on `seen.size() > k` bounds the set size to `k + 1` elements.",
          "Arrays with `<= k` distinct values across `2 * 10^4` elements still trigger `O(N^2)` hash insertions.",
        ],
        equivalenceNote:
          "Both C++ and Java exhaustively evaluate subarrays starting at each `i` using a hash set.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(K)",
        timeExplanation:
          "Up to `O(N^2)` inner iterations when distinct values remain `<= k` across long ranges.",
        spaceExplanation:
          "The hash set stores at most `k + 1` elements at once.",
      },
    },
    optimized: {
      label: "atMost(k) - atMost(k - 1) Distinct-Integer Sliding Window",
      intuition: {
        thinking:
          "Just like Binary Subarrays With Sum, duplicates inside a window prevent a standard single sliding window from counting exact-`k` distinct subarrays cleanly—both `left` and `left + 1` could preserve `k` distinct items! Counting `<= k` distinct removes that ambiguity completely.",
        bruteForceBottleneck:
          "Re-checking all subarrays from every `i` costs `O(N^2)` operations.",
        coreIdea:
          "Implement `atMost(nums, target)` (returning `0` if `target <= 0`) using a frequency map and two pointers: add `nums[right]` to `freq`, shrink `left` while `freq.size() > target` (deleting zero-count keys), and add `(right - left + 1)` to `count`. Return `atMost(nums, k) - atMost(nums, k - 1)`.",
        eliminatedWork:
          "Replaces `O(N^2)` nested hash-set constructions with two linear passes.",
        techniqueUsed: "atMost(K) - atMost(K - 1) Exact Distinct Counting",
        whyItWorks:
          "Every subarray with `<= target` distinct integers ending at `right` begins at some index in `[left .. right]`. Subtracting subarrays with `<= k - 1` distinct integers from those with `<= k` leaves strictly those with `== k` distinct integers.",
        comparisonWithBruteForce:
          "Lowers runtime from `O(N^2)` to expected `O(N)` while keeping space at `O(K)`.",
      },
      visual: {
        title: "atMost(2) - atMost(1) on nums = [1, 2, 1, 2, 3], k = 2",
        caption: "atMost(2) counts 12 subarrays; atMost(1) counts 5 single-type subarrays -> 12 - 5 = 7 good subarrays.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "success" },
            { index: "1", value: "2", highlight: "success" },
            { index: "2", value: "1", highlight: "success" },
            { index: "3", value: "2", highlight: "success" },
            { index: "4", value: "3", highlight: "dim" },
          ],
          pointers: [
            { label: "left_atMost(2)=0", cellIndex: 0, color: "accent" },
            { label: "right=3", cellIndex: 3, color: "success" },
          ],
          bracket: {
            from: 0,
            to: 3,
            label: "atMost(2)=12 - atMost(1)=5 -> Exact 2-distinct count = 7",
          },
        },
        components: [
          { label: "freq Map", desc: "Holds at most k + 1 keys inside the active window [left .. right]." },
          { label: "atMost Difference", desc: "Converts non-monotonic exact-k into two monotonic <= k windows." },
        ],
        walkthroughSteps: [
          "atMost([1,2,1,2,3], 2): right=0..3 stay at left=0 (1+2+3+4=10); right=4 shrinks to left=3 (+2) -> 12.",
          "atMost([1,2,1,2,3], 1): each element forms only a length-1 single-distinct window -> 1+1+1+1+1 = 5.",
          "Subtracting 12 - 5 gives exact 2-distinct count = 7.",
        ],
      },
      algorithm: {
        steps: [
          "Define `atMost(nums, target)`: if `target <= 0`, return `0`.",
          "Initialize `freq` map, `left = 0`, `count = 0`.",
          "For `right` from `0` to `n - 1`: increment `freq[nums[right]]`. While `freq.size() > target`, decrement `freq[nums[left]]` (erasing when `0`) and increment `left`. Add `(right - left + 1)` to `count`.",
          "Return `atMost(nums, k) - atMost(nums, k - 1)`.",
        ],
        pseudocode: `function atMost(nums, target):
    if target <= 0: return 0
    freq = empty map
    left = 0, count = 0
    for right from 0 to length(nums) - 1:
        freq[nums[right]] += 1
        while freq.size() > target:
            out = nums[left]
            freq[out] -= 1
            if freq[out] == 0: freq.erase(out)
            left += 1
        count += right - left + 1
    return count

function subarraysWithKDistinct(nums, k):
    return atMost(nums, k) - atMost(nums, k - 1)`,
      },
      code: {
        cpp: `#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
private:
    int atMost(const vector<int>& nums, int target) {
        if (target <= 0) return 0;
        unordered_map<int, int> freq;
        int left = 0;
        int count = 0;

        for (int right = 0; right < static_cast<int>(nums.size()); ++right) {
            ++freq[nums[right]];
            while (static_cast<int>(freq.size()) > target) {
                int out = nums[left++];
                if (--freq[out] == 0) {
                    freq.erase(out);
                }
            }
            // All subarrays ending at right with start >= left have <= target distinct values
            count += right - left + 1;
        }
        return count;
    }

public:
    int subarraysWithKDistinct(vector<int>& nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int atMost(int[] nums, int target) {
        if (target <= 0) return 0;
        Map<Integer, Integer> freq = new HashMap<>();
        int left = 0;
        int count = 0;

        for (int right = 0; right < nums.length; right++) {
            freq.put(nums[right], freq.getOrDefault(nums[right], 0) + 1);
            while (freq.size() > target) {
                int out = nums[left++];
                int cnt = freq.get(out) - 1;
                if (cnt == 0) {
                    freq.remove(out);
                } else {
                    freq.put(out, cnt);
                }
            }
            // Add all valid non-empty subarrays ending at right
            count += right - left + 1;
        }
        return count;
    }

    public int subarraysWithKDistinct(int[] nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }
}`,
        lineByLineNotes: [
          "Guarding `if (target <= 0) return 0;` cleanly handles `k == 1` (`k - 1 == 0`) with zero map work.",
          "Using a hash map works seamlessly even if values exceed `nums.length` in edge tests, while holding at most `target + 1` keys.",
        ],
        equivalenceNote:
          "Both C++ and Java apply the identical `atMost(k) - atMost(k - 1)` sliding-window difference with a frequency map.",
      },
      complexity: {
        time: "O(N)",
        space: "O(K)",
        timeExplanation:
          "Two sliding-window passes each advance `left` and `right` `N` times (`O(N)` expected with hash map).",
        spaceExplanation:
          "At most `k + 1` distinct keys live in the active window's frequency map simultaneously.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested subarray distinct-set enumeration",
          optimized: "atMost(k) - atMost(k - 1) frequency-map sliding window",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(K)`",
          optimized: "`O(K)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Only tests membership without decrement/erase",
          optimized: "Linear runtime across all k; passes N = 2 * 10^4 effortlessly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic runtime on low-diversity arrays",
          optimized: "Performs two linear passes unless rewritten with 3-pointer tracking",
        },
      ],
      preferableReason:
        "`atMost(k) - atMost(k - 1)` cuts time from `O(N^2)` to `O(N)` cleanly using the exact same `atMost-K` helper from Longest Substring With At Most K Distinct Characters.",
      tradeoffNote:
        "If `1 <= nums[i] <= N` is strictly guaranteed, replacing the hash map with an `int[N + 1]` frequency array removes hashing overhead at the cost of `O(N)` space; alternatively, a single-pass 3-pointer window (`leftNear`, `leftFar`, `right`) computes the result in one pass.",
    },
    takeaways: {
      keyConcept:
        "Whenever direct two-pointer contraction cannot count *exact* `K` due to internal duplicates, decompose `exact(K) = atMost(K) - atMost(K - 1)`.",
      algorithmicPattern: "atMost(K) - atMost(K - 1) Exact Counting",
      commonMistakes: [
        "Decrementing frequency in the map without removing zero-count entries, leaving `freq.size()` inflated.",
        "Forgetting `target <= 0` when `k = 1`, where `atMost(0)` should return `0`.",
      ],
      edgeCases: [
        "`k = 1` on `[1, 1, 1, 1]`: `atMost(1) = 10`, `atMost(0) = 0` -> returns `10`.",
        "`k > total distinct elements in nums`: both `atMost(k)` and `atMost(k - 1)` equal `N*(N+1)/2` -> returns `0`.",
      ],
      interviewTips: [
        "Show the connection across #244, #245, and #246: all three use `atMost(K) - atMost(K - 1)`.",
        "If asked for a single-pass streaming version, explain the 3-pointer (`leftFar`, `leftNear`, `right`) invariant where `leftNear` tracks the minimal valid window start.",
      ],
      relatedProblemIds: [
        "longest-substring-with-at-most-k-distinct-characters",
        "binary-subarrays-with-sum",
        "count-number-of-nice-subarrays",
      ],
    },
  },
  {
    id: "implement-stack-using-arrays",
    sequenceNumber: 247,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--implementation",
    topicTitle: "Implementation",
    title: "Implement Stack using Arrays",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/implement-stack-using-arrays",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/implement-a-stack-using-an-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Implement a Last-In-First-Out (LIFO) stack backed by an array by completing the `ArrayStack` class supporting `push(int x)`, `pop()`, `top()`, and `isEmpty()` operations. Return `-1` when `pop()` or `top()` is invoked on an empty stack.",
      inputFormat:
        "A sequence of method calls against `ArrayStack` (`ArrayStack()`, `push(x)`, `pop()`, `top()`, `isEmpty()`).",
      outputFormat:
        "Return the corresponding value for `pop()`, `top()`, and `isEmpty()`, maintaining strict LIFO ordering.",
      constraints: [
        "1 <= numbers of calls made <= 100",
        "1 <= x <= 100",
      ],
      examples: [
        {
          input: 'operations = ["ArrayStack", "push", "push", "top", "pop", "isEmpty"], nums = [[], [5], [10], [], [], []]',
          output: "[null, null, null, 10, 10, false]",
          explanation: "Pushing 5 then 10 places 10 on top; top() reads 10, pop() removes and returns 10, leaving 5 so isEmpty() is false.",
        },
        {
          input: 'operations = ["ArrayStack", "isEmpty", "push", "pop", "isEmpty"], nums = [[], [], [1], [], []]',
          output: "[null, true, null, 1, true]",
          explanation: "The stack starts empty (true), pushes and pops 1, and returns to empty (true).",
        },
        {
          input: 'operations = ["ArrayStack", "isEmpty"], nums = [[], []]',
          output: "[null, true]",
          explanation: "A newly initialized stack contains zero elements.",
        },
      ],
      starterSignatureNote:
        "C++ / Java: `class ArrayStack` with constructor `ArrayStack()`, `void push(int x)`, `int pop()`, `int top()`, and `bool`/`boolean isEmpty()`.",
    },
    bruteForce: {
      label: "Front-Pinned Array Stack (Shift on Push & Pop)",
      intuition: {
        thinking:
          "If we always keep the stack top pinned at index `0` of an array, `top()` and `isEmpty()` become immediate lookups at index `0`, at the expense of shifting existing elements on every mutation.",
        coreIdea:
          "Store stack elements at indices `[0 .. size - 1]` with the top element always at `arr[0]`. On `push(x)`, shift `[0 .. size - 1]` right by one slot (growing capacity if full) and write `arr[0] = x`. On `pop()`, capture `arr[0]` and shift `[1 .. size - 1]` left by one slot.",
        whyItWorks:
          "Because the newest element is always inserted at index `0` and removed from index `0`, the array stays strictly ordered from top (`0`) to bottom (`size - 1`).",
      },
      visual: {
        title: "Front-Pinned Array Shift on push(5), push(10)",
        caption: "Placing top at index 0 forces existing elements [5] to shift right when 10 is pushed.",
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "arr[0]: 10 (shifted others right)", highlight: true },
            { label: "arr[1]: 5" },
          ],
        },
        components: [
          { label: "Index 0 Top", desc: "Always holds the newest element, requiring right/left element shifts." },
          { label: "Size Counter", desc: "Tracks active stack depth inside the backing array." },
        ],
        walkthroughSteps: [
          "push(5): writes 5 at arr[0], size = 1.",
          "push(10): shifts arr[0] -> arr[1], then writes 10 at arr[0], size = 2.",
          "pop(): reads arr[0] = 10, shifts arr[1] -> arr[0], size = 1.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate a backing array `arr` (initial capacity `16`) and initialize `sz = 0`.",
          "On `push(x)`: double `arr` if `sz == capacity`; shift `arr[i] = arr[i - 1]` for `i = sz` down to `1`; store `arr[0] = x` and increment `sz`.",
          "On `pop()`: if `sz == 0`, return `-1`; save `val = arr[0]`, shift `arr[i] = arr[i + 1]` for `i = 0 .. sz - 2`, decrement `sz`, return `val`.",
          "On `top()`: return `sz == 0 ? -1 : arr[0]`. On `isEmpty()`: return `sz == 0`.",
        ],
        pseudocode: `class ArrayStackBrute:
    arr = array(16), sz = 0
    push(x):
        if sz == capacity(arr): resize(arr, capacity(arr) * 2)
        for i from sz down to 1: arr[i] = arr[i - 1]
        arr[0] = x
        sz += 1
    pop():
        if sz == 0: return -1
        val = arr[0]
        for i from 0 to sz - 2: arr[i] = arr[i + 1]
        sz -= 1
        return val
    top(): return sz == 0 ? -1 : arr[0]
    isEmpty(): return sz == 0`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class ArrayStack {
private:
    vector<int> arr;
    int sz;

public:
    ArrayStack() : arr(16), sz(0) {}

    void push(int x) {
        if (sz == static_cast<int>(arr.size())) {
            arr.resize(arr.size() * 2);
        }
        // Keep the top pinned at index 0 by shifting existing items right
        for (int i = sz; i > 0; --i) {
            arr[i] = arr[i - 1];
        }
        arr[0] = x;
        ++sz;
    }

    int pop() {
        if (sz == 0) return -1;
        int val = arr[0];
        for (int i = 0; i + 1 < sz; ++i) {
            arr[i] = arr[i + 1];
        }
        --sz;
        return val;
    }

    int top() {
        if (sz == 0) return -1;
        return arr[0];
    }

    bool isEmpty() {
        return sz == 0;
    }
};`,
        java: `import java.util.*;

class ArrayStack {
    private int[] arr;
    private int sz;

    public ArrayStack() {
        arr = new int[16];
        sz = 0;
    }

    public void push(int x) {
        if (sz == arr.length) {
            arr = Arrays.copyOf(arr, arr.length * 2);
        }
        // Shift elements rightward so newest element resides at index 0
        for (int i = sz; i > 0; i--) {
            arr[i] = arr[i - 1];
        }
        arr[0] = x;
        sz++;
    }

    public int pop() {
        if (sz == 0) return -1;
        int val = arr[0];
        for (int i = 0; i + 1 < sz; i++) {
            arr[i] = arr[i + 1];
        }
        sz--;
        return val;
    }

    public int top() {
        if (sz == 0) return -1;
        return arr[0];
    }

    public boolean isEmpty() {
        return sz == 0;
    }
}`,
        lineByLineNotes: [
          "Both `push` and `pop` execute a full `O(N)` loop shifting elements to maintain index `0` as the stack top.",
          "Capacity doubling prevents overflow even if calls exceed the initial 16-element buffer.",
        ],
        equivalenceNote:
          "Both C++ and Java expose identical `ArrayStack` signatures using index-0 shifting.",
      },
      complexity: {
        time: "O(N) per push/pop",
        space: "O(N)",
        timeExplanation:
          "Shifting `sz` elements on every `push` and `pop` takes `O(N)` time per mutation; `top()` and `isEmpty()` are `O(1)`.",
        spaceExplanation:
          "Backing array scales proportionally to the peak number of stored items `N`.",
      },
    },
    optimized: {
      label: "Tail-Indexed Contiguous Array Stack (O(1) Operations)",
      intuition: {
        thinking:
          "Why shift elements at index `0` when the *end* of an array already allows appending and removing elements without touching anything before it?",
        bruteForceBottleneck:
          "Front-pinning forces `O(N)` memory shifts on every `push` and `pop`, costing `O(N^2)` over `N` pushes.",
        coreIdea:
          "Maintain a backing array `arr` and an integer index `topIdx = -1`. Push writes to `arr[++topIdx]` (doubling capacity only when full), `pop()` reads `arr[topIdx--]`, `top()` returns `arr[topIdx]`, and `isEmpty()` checks `topIdx == -1`.",
        eliminatedWork:
          "Eliminates all element shifting during `push` and `pop`.",
        techniqueUsed: "Tail-Pointer Contiguous Array Stack",
        whyItWorks:
          "Placing the stack top at the highest occupied index `topIdx` ensures new elements land in unused slot `topIdx + 1` and removals merely decrement `topIdx`, leaving all underlying elements untouched.",
        comparisonWithBruteForce:
          "Improves `push` from `O(N)` to amortized `O(1)` and `pop` from `O(N)` to worst-case `O(1)`.",
      },
      visual: {
        title: "Tail-Indexed ArrayStack Trace: push(5), push(10), top(), pop()",
        caption: "topIdx advances from -1 -> 0 -> 1 on pushes, then drops to 0 on pop() with zero element shifts.",
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "10 (arr[1], topIdx=1)", highlight: true },
            { label: "5 (arr[0])" },
          ],
        },
        components: [
          { label: "topIdx Pointer", desc: "Initialized to -1; index of the current LIFO top element." },
          { label: "Doubling Buffer", desc: "Resizes 2x only when topIdx + 1 == capacity, giving O(1) amortized push." },
        ],
        walkthroughSteps: [
          "push(5): topIdx becomes 0, arr[0] = 5.",
          "push(10): topIdx becomes 1, arr[1] = 10.",
          "top() reads arr[1] = 10; pop() returns arr[1] = 10 and decrements topIdx to 0; isEmpty() returns false.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize backing array `arr` (capacity `16`) and `topIdx = -1`.",
          "On `push(x)`: if `topIdx + 1 == arr.length`, double `arr`'s capacity; increment `topIdx` and write `arr[topIdx] = x`.",
          "On `pop()`: if `topIdx == -1`, return `-1`; return `arr[topIdx--]`.",
          "On `top()`: return `topIdx == -1 ? -1 : arr[topIdx]`. On `isEmpty()`: return `topIdx == -1`.",
        ],
        pseudocode: `class ArrayStack:
    arr = array(16), topIdx = -1
    push(x):
        if topIdx + 1 == capacity(arr): resize(arr, capacity(arr) * 2)
        topIdx += 1
        arr[topIdx] = x
    pop():
        if topIdx == -1: return -1
        val = arr[topIdx]
        topIdx -= 1
        return val
    top(): return topIdx == -1 ? -1 : arr[topIdx]
    isEmpty(): return topIdx == -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class ArrayStack {
private:
    vector<int> arr;
    int topIdx;

public:
    ArrayStack() : arr(16), topIdx(-1) {}

    void push(int x) {
        if (topIdx + 1 == static_cast<int>(arr.size())) {
            arr.resize(arr.size() * 2);
        }
        arr[++topIdx] = x;
    }

    int pop() {
        if (topIdx == -1) return -1;
        return arr[topIdx--];
    }

    int top() {
        if (topIdx == -1) return -1;
        return arr[topIdx];
    }

    bool isEmpty() {
        return topIdx == -1;
    }
};`,
        java: `import java.util.*;

class ArrayStack {
    private int[] arr;
    private int topIdx;

    public ArrayStack() {
        arr = new int[16];
        topIdx = -1;
    }

    public void push(int x) {
        if (topIdx + 1 == arr.length) {
            arr = Arrays.copyOf(arr, arr.length * 2);
        }
        arr[++topIdx] = x;
    }

    public int pop() {
        if (topIdx == -1) return -1;
        return arr[topIdx--];
    }

    public int top() {
        if (topIdx == -1) return -1;
        return arr[topIdx];
    }

    public boolean isEmpty() {
        return topIdx == -1;
    }
}`,
        lineByLineNotes: [
          "Pre-increment `arr[++topIdx] = x` advances `topIdx` before writing, while post-decrement `return arr[topIdx--]` reads before shrinking.",
          "Geometric `2x` doubling ensures `N` consecutive pushes cost `O(N)` total copy work—`O(1)` amortized per `push`.",
        ],
        equivalenceNote:
          "Both C++ and Java implement exact `topIdx`-based array storage with identical boundary checks.",
      },
      complexity: {
        time: "O(1) amortized push, O(1) pop/top/isEmpty",
        space: "O(N)",
        timeExplanation:
          "All reads/writes touch only `arr[topIdx]`, with occasional geometric `2x` resizes amortizing to `O(1)` per `push`.",
        spaceExplanation:
          "Contiguous buffer holds `O(N)` space where `N` is peak stack size.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Front-pinned top at index 0 with element shifting",
          optimized: "Tail-indexed topIdx pointer at array end",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` per push and pop",
          optimized: "Amortized `O(1)` push; strict `O(1)` pop/top/isEmpty",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Top element is always fixed at index 0",
          optimized: "Zero element shifting and cache-friendly sequential growth",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic cost across a sequence of pushes",
          optimized: "Occasional O(N) spike when dynamically doubling capacity (unless fixed capacity suffices)",
        },
      ],
      preferableReason:
        "Growing the stack toward the tail of the array eliminates every shift operation, yielding `O(1)` stack operations.",
      tradeoffNote:
        "If an upper capacity bound `C` (e.g., `C = 1000`) is guaranteed upfront, a fixed-size array avoids dynamic resizing spikes altogether, making every operation strict worst-case `O(1)`.",
    },
    takeaways: {
      keyConcept:
        "Stacks should always place their top at the *back* of a contiguous array (`topIdx`) rather than index `0` to avoid `O(N)` shifting.",
      algorithmicPattern: "Contiguous Array Stack / Dynamic Capacity Doubling",
      commonMistakes: [
        "Calling `pop()` or `top()` when `topIdx == -1` without an empty guard, reading `arr[-1]` out of bounds.",
        "Preallocating too small a fixed array without resize logic when call counts grow dynamically.",
      ],
      edgeCases: [
        "`isEmpty()`, `pop()`, `top()` on a brand-new empty stack: returns `true`, `-1`, `-1`.",
        "Interleaved `push`/`pop` cycles crossing initial capacity `16`: geometric resizing preserves LIFO order.",
      ],
      interviewTips: [
        "Clarify whether capacity is fixed (bounded stack) or dynamically resizable (`vector` / `Arrays.copyOf`) and what error behavior is expected on underflow.",
        "Briefly prove why `2x` doubling gives amortized `O(1)` `push` via the potential/accounting method.",
      ],
      relatedProblemIds: [
        "implement-queue-using-arrays",
        "implement-stack-using-linkedlist",
        "implement-stack-using-queue",
      ],
    },
  },
  {
    id: "implement-queue-using-arrays",
    sequenceNumber: 248,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--implementation",
    topicTitle: "Implementation",
    title: "Implement Queue using Arrays",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/implement-queue-using-arrays",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/implement-a-queue-using-an-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Implement a First-In-First-Out (FIFO) queue backed by an array via the `ArrayQueue` class supporting `push(int x)`, `pop()`, `peek()`, and `isEmpty()`. Return `-1` if `pop()` or `peek()` is called on an empty queue.",
      inputFormat:
        "A list of operations and argument tuples on `ArrayQueue` (`ArrayQueue()`, `push(x)`, `pop()`, `peek()`, `isEmpty()`).",
      outputFormat:
        "Return the front element on `pop()` and `peek()`, and boolean emptiness on `isEmpty()`, preserving FIFO ordering.",
      constraints: [
        "1 <= numbers of calls made <= 100",
        "1 <= x <= 100",
      ],
      examples: [
        {
          input: 'operations = ["ArrayQueue", "push", "push", "peek", "pop", "isEmpty"], nums = [[], [5], [10], [], [], []]',
          output: "[null, null, null, 5, 5, false]",
          explanation: "5 enters before 10; peek() returns 5, pop() removes and returns 5, and 10 remains so isEmpty() is false.",
        },
        {
          input: 'operations = ["ArrayQueue", "isEmpty"], nums = [[]]',
          output: "[null, true]",
          explanation: "An empty queue returns true.",
        },
        {
          input: 'operations = ["ArrayQueue", "push", "pop", "isEmpty"], nums = [[], [1], [], []]',
          output: "[null, null, 1, true]",
          explanation: "After pushing and popping 1, the queue becomes empty again.",
        },
      ],
      starterSignatureNote:
        "C++ / Java: `class ArrayQueue` with `ArrayQueue()`, `void push(int x)`, `int pop()`, `int peek()`, and `bool`/`boolean isEmpty()`.",
    },
    bruteForce: {
      label: "Linear-Shift Array Queue (Shift on Dequeue)",
      intuition: {
        thinking:
          "Appending new items to the back of an array is trivial in `O(1)`, and removing from index `0` can simply shift all remaining elements left by one index.",
        coreIdea:
          "Store active items in `arr[0 .. sz - 1]` with the front fixed at `arr[0]`. `push(x)` writes `arr[sz++] = x` (doubling capacity if needed); `pop()` saves `arr[0]` and shifts `arr[1 .. sz - 1]` left into `arr[0 .. sz - 2]`.",
        whyItWorks:
          "Index `0` always holds the earliest unpopped item, maintaining strict FIFO semantics.",
      },
      visual: {
        title: "Linear-Shift Queue on push(5), push(10), pop()",
        caption: "Dequeueing 5 from arr[0] forces arr[1] (10) to shift left to arr[0].",
        spec: {
          kind: "stack-queue",
          mode: "queue",
          frontLabel: "arr[0]=5 (front)",
          rearLabel: "arr[1]=10 (rear)",
          items: [
            { label: "5 (pop shifts rest left)", highlight: true },
            { label: "10" },
          ],
        },
        components: [
          { label: "Fixed Front (idx 0)", desc: "Reads front directly but shifts O(N) elements on pop()." },
          { label: "Rear Append (idx sz)", desc: "Writes incoming elements in O(1) amortized." },
        ],
        walkthroughSteps: [
          "push(5), push(10): array holds [5, 10] with sz = 2.",
          "peek() reads arr[0] = 5 without modifying sz.",
          "pop() saves 5, shifts 10 left to arr[0], sets sz = 1, returns 5.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize backing array `arr` (capacity `16`) and `sz = 0`.",
          "On `push(x)`: double `arr` if `sz == capacity`; write `arr[sz++] = x`.",
          "On `pop()`: if `sz == 0`, return `-1`; save `val = arr[0]`, shift `arr[i] = arr[i + 1]` for `i = 0 .. sz - 2`, decrement `sz`, return `val`.",
          "On `peek()`: return `sz == 0 ? -1 : arr[0]`. On `isEmpty()`: return `sz == 0`.",
        ],
        pseudocode: `class ArrayQueueBrute:
    arr = array(16), sz = 0
    push(x):
        if sz == capacity(arr): resize(arr, capacity(arr) * 2)
        arr[sz] = x
        sz += 1
    pop():
        if sz == 0: return -1
        val = arr[0]
        for i from 0 to sz - 2: arr[i] = arr[i + 1]
        sz -= 1
        return val
    peek(): return sz == 0 ? -1 : arr[0]
    isEmpty(): return sz == 0`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class ArrayQueue {
private:
    vector<int> arr;
    int sz;

public:
    ArrayQueue() : arr(16), sz(0) {}

    void push(int x) {
        if (sz == static_cast<int>(arr.size())) {
            arr.resize(arr.size() * 2);
        }
        arr[sz++] = x;
    }

    int pop() {
        if (sz == 0) return -1;
        int val = arr[0];
        // Shift every remaining element left so the next front lands at index 0
        for (int i = 0; i + 1 < sz; ++i) {
            arr[i] = arr[i + 1];
        }
        --sz;
        return val;
    }

    int peek() {
        if (sz == 0) return -1;
        return arr[0];
    }

    bool isEmpty() {
        return sz == 0;
    }
};`,
        java: `import java.util.*;

class ArrayQueue {
    private int[] arr;
    private int sz;

    public ArrayQueue() {
        arr = new int[16];
        sz = 0;
    }

    public void push(int x) {
        if (sz == arr.length) {
            arr = Arrays.copyOf(arr, arr.length * 2);
        }
        arr[sz++] = x;
    }

    public int pop() {
        if (sz == 0) return -1;
        int val = arr[0];
        for (int i = 0; i + 1 < sz; i++) {
            arr[i] = arr[i + 1];
        }
        sz--;
        return val;
    }

    public int peek() {
        if (sz == 0) return -1;
        return arr[0];
    }

    public boolean isEmpty() {
        return sz == 0;
    }
}`,
        lineByLineNotes: [
          "`pop()` pays `O(N)` shifting cost every time an element is dequeued.",
          "While `push` is fast, a workload alternating `N` pushes and `N` pops takes `O(N^2)` total time.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical FIFO behavior by shifting elements left upon `pop()`.",
      },
      complexity: {
        time: "O(1) push, O(N) pop",
        space: "O(N)",
        timeExplanation:
          "Appending at `sz` takes amortized `O(1)`, while shifting `sz - 1` items on `pop()` takes `O(N)`.",
        spaceExplanation:
          "Dynamic backing array uses `O(N)` memory for `N` queued elements.",
      },
    },
    optimized: {
      label: "Circular Ring-Buffer Array Queue (Modular Wrap-Around)",
      intuition: {
        thinking:
          "Instead of shifting all remaining elements left when `pop()` removes `arr[0]`, simply advance a `front` index forward—and wrap around to index `0` modulo `capacity` when reaching the end of the array!",
        bruteForceBottleneck:
          "Shifting `sz - 1` array slots on every `pop()` wastes `O(N)` time per dequeue (`O(N^2)` overall).",
        coreIdea:
          "Maintain a ring buffer `arr` of capacity `cap`, starting index `front = 0`, and item count `count = 0`. The rear write index is `(front + count) % cap`. `push(x)` writes `arr[(front + count) % cap] = x` (unwrapping into a `2 * cap` buffer only when `count == cap`). `pop()` reads `arr[front]` and advances `front = (front + 1) % cap`.",
        eliminatedWork:
          "Eliminates the `O(N)` shift loop inside `pop()` completely.",
        techniqueUsed: "Circular Ring Buffer with Modular Indexing",
        whyItWorks:
          "Modular arithmetic `(idx + 1) % cap` logically connects index `cap - 1` back to `0`, reusing vacated front slots immediately without moving existing elements.",
        comparisonWithBruteForce:
          "Drops `pop()` from `O(N)` to strict `O(1)` while keeping `push` amortized `O(1)` and space `O(N)`.",
      },
      visual: {
        title: "Circular Ring-Buffer Queue Trace: push(5), push(10), peek(), pop()",
        caption: "front advances modulo cap on pop(), while (front + count) % cap wraps enqueue positions.",
        spec: {
          kind: "stack-queue",
          mode: "circular-queue",
          frontLabel: "front=0 (5)",
          rearLabel: "rear=(0+2)%cap=2",
          items: [
            { label: "5 (front)", highlight: true },
            { label: "10" },
          ],
        },
        components: [
          { label: "front & count", desc: "Unambiguously separates empty (count==0) from full (count==cap)." },
          { label: "Ring Unwrap on Grow", desc: "Copies arr[(front + i) % cap] sequentially when resizing 2x." },
        ],
        walkthroughSteps: [
          "push(5): writes arr[(0+0)%16] = 5, count = 1.",
          "push(10): writes arr[(0+1)%16] = 10, count = 2.",
          "peek() reads arr[0] = 5; pop() reads arr[0] = 5, moves front = (0+1)%16 = 1, count = 1; isEmpty() returns false.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `arr` of capacity `cap = 16`, `front = 0`, and `count = 0`.",
          "On `push(x)`: if `count == cap`, allocate `newArr` of size `2 * cap`, copy `arr[(front + i) % cap]` into `newArr[i]` for `i = 0 .. count - 1`, set `arr = newArr`, `front = 0`, `cap *= 2`. Write `arr[(front + count) % cap] = x` and increment `count`.",
          "On `pop()`: if `count == 0`, return `-1`; save `val = arr[front]`, update `front = (front + 1) % cap`, decrement `count`, return `val`.",
          "On `peek()`: return `count == 0 ? -1 : arr[front]`. On `isEmpty()`: return `count == 0`.",
        ],
        pseudocode: `class ArrayQueue:
    arr = array(16), cap = 16, front = 0, count = 0
    push(x):
        if count == cap:
            newArr = array(cap * 2)
            for i from 0 to count - 1: newArr[i] = arr[(front + i) % cap]
            arr = newArr, front = 0, cap *= 2
        rear = (front + count) % cap
        arr[rear] = x
        count += 1
    pop():
        if count == 0: return -1
        val = arr[front]
        front = (front + 1) % cap
        count -= 1
        return val
    peek(): return count == 0 ? -1 : arr[front]
    isEmpty(): return count == 0`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class ArrayQueue {
private:
    vector<int> arr;
    int cap;
    int front;
    int count;

public:
    ArrayQueue() : arr(16), cap(16), front(0), count(0) {}

    void push(int x) {
        if (count == cap) {
            vector<int> nextArr(cap * 2);
            for (int i = 0; i < count; ++i) {
                nextArr[i] = arr[(front + i) % cap];
            }
            arr = std::move(nextArr);
            front = 0;
            cap *= 2;
        }
        int rear = (front + count) % cap;
        arr[rear] = x;
        ++count;
    }

    int pop() {
        if (count == 0) return -1;
        int val = arr[front];
        front = (front + 1) % cap;
        --count;
        return val;
    }

    int peek() {
        if (count == 0) return -1;
        return arr[front];
    }

    bool isEmpty() {
        return count == 0;
    }
};`,
        java: `import java.util.*;

class ArrayQueue {
    private int[] arr;
    private int cap;
    private int front;
    private int count;

    public ArrayQueue() {
        cap = 16;
        arr = new int[cap];
        front = 0;
        count = 0;
    }

    public void push(int x) {
        if (count == cap) {
            int[] nextArr = new int[cap * 2];
            for (int i = 0; i < count; i++) {
                nextArr[i] = arr[(front + i) % cap];
            }
            arr = nextArr;
            front = 0;
            cap *= 2;
        }
        int rear = (front + count) % cap;
        arr[rear] = x;
        count++;
    }

    public int pop() {
        if (count == 0) return -1;
        int val = arr[front];
        front = (front + 1) % cap;
        count--;
        return val;
    }

    public int peek() {
        if (count == 0) return -1;
        return arr[front];
    }

    public boolean isEmpty() {
        return count == 0;
    }
}`,
        lineByLineNotes: [
          "Tracking `count` alongside `front` removes the classic `front == rear` ambiguity between empty and full states.",
          "Notice that resizing copies elements in circular logical order `(front + i) % cap` into indices `0 .. count - 1`, resetting `front = 0`.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical circular ring-buffer semantics with modular wrap-around and dynamic doubling.",
      },
      complexity: {
        time: "O(1) amortized push, O(1) pop/peek/isEmpty",
        space: "O(N)",
        timeExplanation:
          "`pop`, `peek`, and `isEmpty` perform strict `O(1)` arithmetic; `push` is amortized `O(1)` across capacity doublings.",
        spaceExplanation:
          "Buffer size stays within `O(N)` of peak active queue occupancy.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Index-0 front with O(N) left-shift on pop()",
          optimized: "Circular ring buffer using modular wrap-around",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` per pop; `O(1)` amortized push",
          optimized: "Amortized `O(1)` push; strict `O(1)` pop/peek/isEmpty",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "No modular arithmetic or wrap-around unrolling needed",
          optimized: "Zero shifting on dequeue; reuses freed slots immediately",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades to O(N^2) under interleaved push/pop workloads",
          optimized: "Careful unwrap required if backing array is ever resized",
        },
      ],
      preferableReason:
        "Circular modular indexing turns `pop()` from `O(N)` into `O(1)` while keeping memory contiguous and cache-friendly.",
      tradeoffNote:
        "If `push` simply incremented `rear` without wrapping (never reclaiming vacated front slots), memory would grow proportionally to total lifetime pushes rather than current queue size; circular indexing solves both time and space.",
    },
    takeaways: {
      keyConcept:
        "A circular buffer wraps `(front + 1) % cap` and `(front + count) % cap` so both enqueue and dequeue run in `O(1)` without shifting elements.",
      algorithmicPattern: "Circular Ring Buffer / Modular Array Indexing",
      commonMistakes: [
        "Using `Arrays.copyOf(arr, cap * 2)` on a wrapped ring buffer without unwrapping from `front`—this scrambles elements whenever `front > 0`.",
        "Advancing `front++` without modulo `% cap` or forgetting to distinguish `empty` vs `full` when `front == rear`.",
      ],
      edgeCases: [
        "Empty queue `pop()` / `peek()`: returns `-1` and leaves `front = 0, count = 0` untouched.",
        "Wrap-around followed by resize: e.g., push 12, pop 8, push 12 more triggers resize when `front != 0`; unwrapping keeps FIFO intact.",
      ],
      interviewTips: [
        "Explain why tracking `count` eliminates the wasted sentinel slot typically needed when comparing `front` and `rear`.",
        "Demonstrate the unwrapping step during capacity doubling explicitly—interviewers frequently test this bug.",
      ],
      relatedProblemIds: [
        "implement-stack-using-arrays",
        "implement-queue-using-linkedlist",
        "implement-queue-using-stack",
      ],
    },
  },
  {
    id: "implement-stack-using-queue",
    sequenceNumber: 249,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--implementation",
    topicTitle: "Implementation",
    title: "Implement Stack using Queue",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/implement-stack-using-queue",
      leetcodeUrl: "https://leetcode.com/problems/implement-stack-using-queues/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Implement a Last-In-First-Out (LIFO) stack using only FIFO queue operations by completing `QueueStack` with `push(int x)`, `pop()`, `top()`, and `isEmpty()` methods (returning `-1` on underflow).",
      inputFormat:
        "A sequence of method calls against `QueueStack` (`QueueStack()`, `push(x)`, `pop()`, `top()`, `isEmpty()`).",
      outputFormat:
        "Return the expected LIFO output for `pop()`, `top()`, and `isEmpty()`.",
      constraints: [
        "1 <= numbers of calls made <= 100",
        "1 <= x <= 100",
      ],
      examples: [
        {
          input: 'operations = ["QueueStack", "push", "push", "pop", "top", "isEmpty"], nums = [[], [4], [8], [], [], []]',
          output: "[null, null, null, 8, 4, false]",
          explanation: "4 is pushed, then 8 is pushed on top; pop() returns 8, top() sees 4, and isEmpty() is false.",
        },
        {
          input: 'operations = ["QueueStack", "isEmpty"], nums = [[]]',
          output: "[null, true]",
          explanation: "An empty QueueStack reports true for isEmpty().",
        },
        {
          input: 'operations = ["QueueStack", "push", "pop", "isEmpty"], nums = [[], [6], [], []]',
          output: "[null, null, 6, true]",
          explanation: "Pushing 6 and immediately popping leaves the stack empty.",
        },
      ],
      starterSignatureNote:
        "C++ / Java: `class QueueStack` with `QueueStack()`, `void push(int x)`, `int pop()`, `int top()`, and `bool`/`boolean isEmpty()`.",
    },
    bruteForce: {
      label: "Two-Queue Eager Reversal on Every Push",
      intuition: {
        thinking:
          "A FIFO queue puts newly pushed elements at the back, whereas a stack needs the newest element at the front. With a helper queue `q2`, we can insert `x` into `q2` first and then pour all older items from `q1` behind it.",
        coreIdea:
          "Maintain two queues `q1` and `q2`. On `push(x)`, enqueue `x` into `q2`, drain all elements of `q1` into `q2`, then swap `q1` and `q2`. Because `q1`'s front is now always the newest element, `pop()` and `top()` simply read `q1.front()` in `O(1)`.",
        whyItWorks:
          "Every existing item in `q1` moves behind `x` inside `q2` in identical relative order, preserving LIFO order from `q1`'s front to back.",
      },
      visual: {
        title: "Two-Queue Transfer on push(4), push(8)",
        caption: "push(8) places 8 at the front of q2, appends 4 from q1, and swaps q1 <-> q2.",
        spec: {
          kind: "stack-queue",
          mode: "queue",
          frontLabel: "q1 front (LIFO top = 8)",
          rearLabel: "q1 rear (bottom = 4)",
          items: [
            { label: "8 (pushed to q2 first)", highlight: true },
            { label: "4 (drained from q1)" },
          ],
        },
        components: [
          { label: "Primary Queue q1", desc: "Maintains elements ordered newest-at-front to oldest-at-back." },
          { label: "Helper Queue q2", desc: "Temporary buffer receiving x first before draining q1." },
        ],
        walkthroughSteps: [
          "push(4): q2 = [4], q1 empty -> swap -> q1 = [4].",
          "push(8): q2 = [8], drain q1 -> q2 = [8, 4] -> swap -> q1 = [8, 4].",
          "pop() dequeues 8 from q1 in O(1); top() reads 4 in O(1).",
        ],
      },
      algorithm: {
        steps: [
          "Maintain two queues `q1` and `q2`.",
          "On `push(x)`: push `x` into `q2`. While `q1` is non-empty, pop from `q1` and push into `q2`. Swap `q1` and `q2`.",
          "On `pop()`: if `q1` is empty, return `-1`; otherwise return and remove `q1.front()`.",
          "On `top()`: if `q1` is empty, return `-1`; otherwise return `q1.front()`. On `isEmpty()`: return `q1.empty()`.",
        ],
        pseudocode: `class QueueStackBrute:
    q1 = queue(), q2 = queue()
    push(x):
        q2.push(x)
        while not q1.empty():
            q2.push(q1.front()); q1.pop()
        swap(q1, q2)
    pop():
        if q1.empty(): return -1
        val = q1.front(); q1.pop(); return val
    top(): return q1.empty() ? -1 : q1.front()
    isEmpty(): return q1.empty()`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
using namespace std;

class QueueStack {
private:
    queue<int> q1;
    queue<int> q2;

public:
    QueueStack() {}

    void push(int x) {
        q2.push(x);
        while (!q1.empty()) {
            q2.push(q1.front());
            q1.pop();
        }
        swap(q1, q2);
    }

    int pop() {
        if (q1.empty()) return -1;
        int val = q1.front();
        q1.pop();
        return val;
    }

    int top() {
        if (q1.empty()) return -1;
        return q1.front();
    }

    bool isEmpty() {
        return q1.empty();
    }
};`,
        java: `import java.util.*;

class QueueStack {
    private Queue<Integer> q1 = new ArrayDeque<>();
    private Queue<Integer> q2 = new ArrayDeque<>();

    public QueueStack() {}

    public void push(int x) {
        q2.offer(x);
        while (!q1.isEmpty()) {
            q2.offer(q1.poll());
        }
        Queue<Integer> tmp = q1;
        q1 = q2;
        q2 = tmp;
    }

    public int pop() {
        if (q1.isEmpty()) return -1;
        return q1.poll();
    }

    public int top() {
        if (q1.isEmpty()) return -1;
        return q1.peek();
    }

    public boolean isEmpty() {
        return q1.isEmpty();
    }
}`,
        lineByLineNotes: [
          "Swapping `q1` and `q2` takes `O(1)` (pointer/handle swap) rather than copying elements back.",
          "Uses two separate queue instances when a single queue can achieve the exact same rotation in place.",
        ],
        equivalenceNote:
          "Both C++ and Java implement two-queue LIFO ordering identically.",
      },
      complexity: {
        time: "O(N) push, O(1) pop/top/isEmpty",
        space: "O(N) across two queues",
        timeExplanation:
          "Each `push(x)` transfers all `N` existing elements from `q1` to `q2`; `pop`, `top`, and `isEmpty` are `O(1)`.",
        spaceExplanation:
          "Stores `N` elements plus a second auxiliary queue object.",
      },
    },
    optimized: {
      label: "Single-Queue Cyclic Self-Rotation",
      intuition: {
        thinking:
          "Why allocate a second queue `q2` just to move existing elements behind `x`? A single queue can drain its own front elements directly onto its own back!",
        bruteForceBottleneck:
          "Maintaining two separate queues duplicates container overhead and violates the single-queue problem constraint.",
        coreIdea:
          "Keep a single queue `q`. On `push(x)`, record `sz = q.size()`, push `x` to the back of `q`, and then rotate `sz` times: dequeue from front and immediately re-enqueue to back. Now `x` sits at `q.front()`, so `pop()`, `top()`, and `isEmpty()` are all `O(1)`.",
        eliminatedWork:
          "Eliminates the auxiliary queue `q2` completely while maintaining identical time complexity.",
        techniqueUsed: "Single-Queue Cyclic Self-Rotation",
        whyItWorks:
          "Rotating the `sz` older items past `x` places `x` at the front while keeping all `sz` older items in the exact same LIFO order right behind `x`.",
        comparisonWithBruteForce:
          "Matches `O(N)` push and `O(1)` pop/top while cutting container count from two queues to strictly one.",
      },
      visual: {
        title: "Single-Queue Cyclic Rotation on push(4), push(8)",
        caption: "After pushing 8 behind [4], rotating sz = 1 item moves 4 behind 8 -> q = [8, 4].",
        spec: {
          kind: "stack-queue",
          mode: "queue",
          frontLabel: "q.front() = 8 (top)",
          rearLabel: "q.back() = 4",
          items: [
            { label: "8 (newest at front)", highlight: true },
            { label: "4 (rotated to rear)" },
          ],
        },
        components: [
          { label: "Single Queue q", desc: "Holds stack ordered from top (front) to bottom (back)." },
          { label: "sz-Count Rotation", desc: "Moves exactly the pre-existing sz elements behind x." },
        ],
        walkthroughSteps: [
          "push(4): sz = 0 -> q.push(4), 0 rotations -> q = [4].",
          "push(8): sz = 1 -> q.push(8) ([4, 8]), rotate 1 item -> q = [8, 4].",
          "pop() returns 8 in O(1); top() returns 4 in O(1); isEmpty() is false.",
        ],
      },
      algorithm: {
        steps: [
          "Maintain a single queue `q`.",
          "On `push(x)`: record `sz = q.size()`, enqueue `x` into `q`, and loop `sz` times pushing `q.front()` to the back and popping the front.",
          "On `pop()`: if `q.empty()`, return `-1`; otherwise return and remove `q.front()`.",
          "On `top()`: return `q.empty() ? -1 : q.front()`. On `isEmpty()`: return `q.empty()`.",
        ],
        pseudocode: `class QueueStack:
    q = queue()
    push(x):
        sz = q.size()
        q.push(x)
        repeat sz times:
            q.push(q.front())
            q.pop()
    pop():
        if q.empty(): return -1
        val = q.front(); q.pop(); return val
    top(): return q.empty() ? -1 : q.front()
    isEmpty(): return q.empty()`,
      },
      code: {
        cpp: `#include <queue>
using namespace std;

class QueueStack {
private:
    queue<int> q;

public:
    QueueStack() {}

    void push(int x) {
        int sz = static_cast<int>(q.size());
        q.push(x);
        // Rotate the sz older elements behind the newly pushed element x
        for (int i = 0; i < sz; ++i) {
            q.push(q.front());
            q.pop();
        }
    }

    int pop() {
        if (q.empty()) return -1;
        int val = q.front();
        q.pop();
        return val;
    }

    int top() {
        if (q.empty()) return -1;
        return q.front();
    }

    bool isEmpty() {
        return q.empty();
    }
};`,
        java: `import java.util.*;

class QueueStack {
    private Queue<Integer> q = new ArrayDeque<>();

    public QueueStack() {}

    public void push(int x) {
        int sz = q.size();
        q.offer(x);
        // Move all previously queued elements behind x so x reaches the front
        for (int i = 0; i < sz; i++) {
            q.offer(q.poll());
        }
    }

    public int pop() {
        if (q.isEmpty()) return -1;
        return q.poll();
    }

    public int top() {
        if (q.isEmpty()) return -1;
        return q.peek();
    }

    public boolean isEmpty() {
        return q.isEmpty();
    }
}`,
        lineByLineNotes: [
          "Capturing `sz = q.size()` *before* pushing `x` guarantees the newly appended `x` stops right at the front after `sz` rotations.",
          "Using `ArrayDeque` in Java avoids `LinkedList` per-node object allocations.",
        ],
        equivalenceNote:
          "Both C++ and Java fulfill the single-queue specification via identical `sz`-step cyclic rotation.",
      },
      complexity: {
        time: "O(N) push, O(1) pop/top/isEmpty",
        space: "O(N)",
        timeExplanation:
          "`push(x)` rotates `N` items in `O(N)` time, while `pop`, `top`, and `isEmpty` execute in `O(1)` time.",
        spaceExplanation:
          "Uses strictly a single queue containing `N` elements.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two queues (q1, q2) with eager drain and swap",
          optimized: "Single queue with cyclic self-rotation",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` push; `O(1)` pop/top/isEmpty",
          optimized: "`O(N)` push; `O(1)` pop/top/isEmpty",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` across two queue objects",
          optimized: "`O(N)` inside one single queue",
        },
        {
          parameter: "Advantages",
          bruteForce: "Explicit separation of incoming and existing elements",
          optimized: "Uses strictly one queue; cleaner memory footprint",
        },
        {
          parameter: "Limitations",
          bruteForce: "Needs a second queue container",
          optimized: "Push remains O(N) because FIFO cannot prepend in O(1)",
        },
      ],
      preferableReason:
        "Single-queue self-rotation satisfies the one-queue constraint with less container overhead and equally fast `O(1)` `pop`/`top`.",
      tradeoffNote:
        "Unlike implementing a queue with stacks (which achieves amortized `O(1)` for all operations), a stack built solely from standard FIFO queues fundamentally requires `O(N)` on either `push` or `pop`.",
    },
    takeaways: {
      keyConcept:
        "Rotating a queue by `q.size()` after appending `x` turns the newest element into `q.front()` using only one FIFO queue.",
      algorithmicPattern: "Queue-to-Stack Simulation via Cyclic Rotation",
      commonMistakes: [
        "Capturing `sz = q.size()` *after* `q.push(x)`, which rotates `x` right back to the rear!",
        "Assuming amortized `O(1)` is achievable like StackQueue—FIFO queues cannot reverse elements lazily in `O(1)`.",
      ],
      edgeCases: [
        "Pushing into an empty queue (`sz = 0`): rotation loop runs 0 times cleanly.",
        "`pop()` or `top()` on empty stack: returns `-1` safely.",
      ],
      interviewTips: [
        "Contrast this directly with `StackQueue`: explain why two stacks can amortize to `O(1)`, whereas FIFO queues preserve order and need `O(N)` on either `push` or `pop`.",
        "Note the alternative trade-off where `push` is `O(1)` and `pop`/`top` rotate `N - 1` items in `O(N)`.",
      ],
      relatedProblemIds: [
        "implement-queue-using-stack",
        "implement-stack-using-arrays",
        "implement-stack-using-linkedlist",
      ],
    },
  },
  {
    id: "implement-queue-using-stack",
    sequenceNumber: 250,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--implementation",
    topicTitle: "Implementation",
    title: "Implement Queue using Stack",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/implement-queue-using-stack",
      leetcodeUrl: "https://leetcode.com/problems/implement-queue-using-stacks/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/implement-a-queue-using-stacks",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Implement a First-In-First-Out (FIFO) queue using two LIFO stacks by completing `StackQueue` supporting `push(int x)`, `pop()`, `peek()`, and `isEmpty()` (returning `-1` on empty `pop()` or `peek()`).",
      inputFormat:
        "A sequence of operations and inputs on `StackQueue` (`StackQueue()`, `push(x)`, `pop()`, `peek()`, `isEmpty()`).",
      outputFormat:
        "Return the front queue element for `pop()` / `peek()`, and boolean emptiness for `isEmpty()`.",
      constraints: [
        "1 <= numbers of calls made <= 100",
        "1 <= x <= 100",
      ],
      examples: [
        {
          input: 'operations = ["StackQueue", "push", "push", "pop", "peek", "isEmpty"], nums = [[], [4], [8], [], [], []]',
          output: "[null, null, null, 4, 8, false]",
          explanation: "4 enters before 8; pop() dequeues 4, peek() views 8, and isEmpty() is false.",
        },
        {
          input: 'operations = ["StackQueue", "isEmpty"], nums = [[]]',
          output: "[null, true]",
          explanation: "Initially empty queue returns true.",
        },
        {
          input: 'operations = ["StackQueue", "push", "pop", "isEmpty"], nums = [[], [6], [], []]',
          output: "[null, null, 6, true]",
          explanation: "After pushing and popping 6, the queue is empty.",
        },
      ],
      starterSignatureNote:
        "C++ / Java: `class StackQueue` with `StackQueue()`, `void push(int x)`, `int pop()`, `int peek()`, and `bool`/`boolean isEmpty()`.",
    },
    bruteForce: {
      label: "Eager Two-Stack Transfer on Every Push",
      intuition: {
        thinking:
          "If we always maintain `s1` with the oldest item on top, `pop()` and `peek()` are trivial `O(1)`. To place a newly pushed `x` at the *bottom* of `s1`, we can temporarily pour `s1` into `s2`, push `x` onto `s1`, and pour `s2` back.",
        coreIdea:
          "Maintain two stacks `s1` and `s2`. On `push(x)`, move every element from `s1` to `s2`, push `x` onto `s1`, and move every element from `s2` back onto `s1`. `pop()` and `peek()` read `s1.top()` directly.",
        whyItWorks:
          "Pouring `s1 -> s2 -> s1` reverses twice, keeping all older items in identical order *above* `x` on `s1`.",
      },
      visual: {
        title: "Eager Double-Transfer on push(4), push(8)",
        caption: "Every push pours s1 into s2 and back so the oldest element stays pinned on top of s1.",
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "4 (s1 top = oldest)", highlight: true },
            { label: "8 (pushed under 4 via s2)" },
          ],
        },
        components: [
          { label: "Primary Stack s1", desc: "Always keeps FIFO front at top." },
          { label: "Scratch Stack s2", desc: "Receives s1 elements temporarily during every push(x)." },
        ],
        walkthroughSteps: [
          "push(4): s1 = [4].",
          "push(8): move 4 to s2, push 8 to s1, move 4 back -> s1 = [top: 4, bottom: 8].",
          "pop() returns 4 in O(1); peek() returns 8 in O(1); isEmpty() is false.",
        ],
      },
      algorithm: {
        steps: [
          "Maintain stacks `s1` and `s2`.",
          "On `push(x)`: while `!s1.empty()`, pop from `s1` and push onto `s2`. Push `x` onto `s1`. While `!s2.empty()`, pop from `s2` and push onto `s1`.",
          "On `pop()`: if `s1.empty()`, return `-1`; pop and return `s1.top()`.",
          "On `peek()`: return `s1.empty() ? -1 : s1.top()`. On `isEmpty()`: return `s1.empty()`.",
        ],
        pseudocode: `class StackQueueBrute:
    s1 = stack(), s2 = stack()
    push(x):
        while not s1.empty(): s2.push(s1.pop())
        s1.push(x)
        while not s2.empty(): s1.push(s2.pop())
    pop(): return s1.empty() ? -1 : s1.pop()
    peek(): return s1.empty() ? -1 : s1.top()
    isEmpty(): return s1.empty()`,
      },
      code: {
        cpp: `#include <stack>
using namespace std;

class StackQueue {
private:
    stack<int> s1;
    stack<int> s2;

public:
    StackQueue() {}

    void push(int x) {
        // Pour s1 -> s2, place x at the bottom of s1, then restore s2 -> s1
        while (!s1.empty()) {
            s2.push(s1.top());
            s1.pop();
        }
        s1.push(x);
        while (!s2.empty()) {
            s1.push(s2.top());
            s2.pop();
        }
    }

    int pop() {
        if (s1.empty()) return -1;
        int val = s1.top();
        s1.pop();
        return val;
    }

    int peek() {
        if (s1.empty()) return -1;
        return s1.top();
    }

    bool isEmpty() {
        return s1.empty();
    }
};`,
        java: `import java.util.*;

class StackQueue {
    private Deque<Integer> s1 = new ArrayDeque<>();
    private Deque<Integer> s2 = new ArrayDeque<>();

    public StackQueue() {}

    public void push(int x) {
        while (!s1.isEmpty()) {
            s2.push(s1.pop());
        }
        s1.push(x);
        while (!s2.isEmpty()) {
            s1.push(s2.pop());
        }
    }

    public int pop() {
        if (s1.isEmpty()) return -1;
        return s1.pop();
    }

    public int peek() {
        if (s1.isEmpty()) return -1;
        return s1.peek();
    }

    public boolean isEmpty() {
        return s1.isEmpty();
    }
}`,
        lineByLineNotes: [
          "Every `push(x)` performs `2 * N` stack transfers eagerly, even if `pop()` or `peek()` isn't called between pushes.",
          "Using `ArrayDeque` as a stack in Java is preferred over legacy synchronized `java.util.Stack`.",
        ],
        equivalenceNote:
          "Both C++ and Java eagerly rebalance two stacks on every `push(x)` to maintain FIFO order at `s1` top.",
      },
      complexity: {
        time: "O(N) push, O(1) pop/peek",
        space: "O(N)",
        timeExplanation:
          "`push(x)` transfers all `N` elements back and forth (`O(N)` per push), causing `O(N^2)` for `N` pushes.",
        spaceExplanation:
          "Stores `N` items across `s1` and `s2`.",
      },
    },
    optimized: {
      label: "Lazy Input/Output Stack Transfer (Amortized O(1) Operations)",
      intuition: {
        thinking:
          "Instead of eagerly transferring elements back and forth on every `push(x)`, batch the reversal! Push into an `inStack` in `O(1)`, and flip `inStack` into `outStack` *only* when `outStack` runs dry.",
        bruteForceBottleneck:
          "Eager transfer moves the same older elements over and over on consecutive `push` calls (`O(N^2)` total).",
        coreIdea:
          "Use two stacks: `inStack` and `outStack`. `push(x)` simply calls `inStack.push(x)`. On `pop()` or `peek()`, if `outStack` is empty, pour all elements of `inStack` into `outStack` (reversing their order once). Then read/pop from `outStack`. `isEmpty()` checks `inStack.empty() && outStack.empty()`.",
        eliminatedWork:
          "Eliminates repeated round-trips: each element moves from `inStack` to `outStack` at most once across its entire lifetime!",
        techniqueUsed: "Amortized Lazy Two-Stack Queue",
        whyItWorks:
          "Elements in `outStack` are already ordered oldest-at-top; new pushes wait safely in `inStack` without disturbing `outStack` until `outStack` becomes empty, at which point pouring `inStack` reverses the next batch into exact FIFO order.",
        comparisonWithBruteForce:
          "Lowers total work over `N` operations from `O(N^2)` to `O(N)`—giving **amortized `O(1)`** time for EVERY operation (`push`, `pop`, `peek`, `isEmpty`).",
      },
      visual: {
        title: "Lazy Two-Stack Queue Trace: push(4), push(8), pop(), peek()",
        caption: "push(4), push(8) push onto inStack in O(1); pop() lazily reverses [8,4] -> outStack=[4,8] once.",
        spec: {
          kind: "stack-queue",
          mode: "queue",
          frontLabel: "outStack top = 4 (oldest)",
          rearLabel: "inStack -> reversed once",
          items: [
            { label: "4 (outStack top)", highlight: true },
            { label: "8 (outStack below 4)" },
          ],
        },
        components: [
          { label: "inStack", desc: "Receives all push(x) calls in strict O(1)." },
          { label: "outStack", desc: "Serves peek() and pop(); refilled from inStack only when empty." },
        ],
        walkthroughSteps: [
          "push(4), push(8): both land in inStack = [top: 8, 4] in O(1) each.",
          "pop(): outStack is empty, so pour inStack -> outStack = [top: 4, 8]; pop returns 4.",
          "peek(): outStack non-empty -> returns outStack.top() = 8 directly in O(1); isEmpty() is false.",
        ],
      },
      algorithm: {
        steps: [
          "Maintain two stacks `inStack` and `outStack`.",
          "On `push(x)`: push `x` onto `inStack`.",
          "Helper `shift()`: if `outStack` is empty, pop every element from `inStack` and push onto `outStack`.",
          "On `pop()`: call `shift()`; if `outStack` is still empty, return `-1`; pop and return `outStack.top()`.",
          "On `peek()`: call `shift()`; return `outStack.empty() ? -1 : outStack.top()`. On `isEmpty()`: return `inStack.empty() && outStack.empty()`.",
        ],
        pseudocode: `class StackQueue:
    inStack = stack(), outStack = stack()
    shift():
        if outStack.empty():
            while not inStack.empty():
                outStack.push(inStack.pop())
    push(x): inStack.push(x)
    pop():
        shift()
        return outStack.empty() ? -1 : outStack.pop()
    peek():
        shift()
        return outStack.empty() ? -1 : outStack.top()
    isEmpty(): return inStack.empty() and outStack.empty()`,
      },
      code: {
        cpp: `#include <stack>
using namespace std;

class StackQueue {
private:
    stack<int> inStack;
    stack<int> outStack;

    void shift() {
        if (outStack.empty()) {
            while (!inStack.empty()) {
                outStack.push(inStack.top());
                inStack.pop();
            }
        }
    }

public:
    StackQueue() {}

    void push(int x) {
        inStack.push(x);
    }

    int pop() {
        shift();
        if (outStack.empty()) return -1;
        int val = outStack.top();
        outStack.pop();
        return val;
    }

    int peek() {
        shift();
        if (outStack.empty()) return -1;
        return outStack.top();
    }

    bool isEmpty() {
        return inStack.empty() && outStack.empty();
    }
};`,
        java: `import java.util.*;

class StackQueue {
    private Deque<Integer> inStack = new ArrayDeque<>();
    private Deque<Integer> outStack = new ArrayDeque<>();

    public StackQueue() {}

    private void shift() {
        if (outStack.isEmpty()) {
            while (!inStack.isEmpty()) {
                outStack.push(inStack.pop());
            }
        }
    }

    public void push(int x) {
        inStack.push(x);
    }

    public int pop() {
        shift();
        if (outStack.isEmpty()) return -1;
        return outStack.pop();
    }

    public int peek() {
        shift();
        if (outStack.isEmpty()) return -1;
        return outStack.peek();
    }

    public boolean isEmpty() {
        return inStack.isEmpty() && outStack.isEmpty();
    }
}`,
        lineByLineNotes: [
          "The crucial condition `if (outStack.empty())` inside `shift()` prevents pouring `inStack` prematurely onto existing older elements in `outStack`.",
          "Notice `isEmpty()` must verify *both* `inStack` and `outStack` are empty.",
        ],
        equivalenceNote:
          "Both C++ and Java share the exact lazy `shift()` design delivering amortized `O(1)` operations.",
      },
      complexity: {
        time: "Amortized O(1) push/pop/peek, O(1) isEmpty",
        space: "O(N)",
        timeExplanation:
          "Each element is pushed to `inStack` once, transferred at most once to `outStack`, and popped once—3 stack actions per element -> `O(1)` amortized.",
        spaceExplanation:
          "Stores `N` elements partitioned across `inStack` and `outStack`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Eager two-way transfer on every push",
          optimized: "Lazy input/output stack transfer only when outStack empties",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` push; `O(1)` pop/peek",
          optimized: "Amortized `O(1)` for all operations (`O(N)` worst-case single pop)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Every individual pop/peek is strict worst-case O(1)",
          optimized: "N operations always finish in O(N) total time instead of O(N^2)",
        },
        {
          parameter: "Limitations",
          bruteForce: "N consecutive pushes cost O(N^2)",
          optimized: "An individual pop/peek right after many pushes takes O(N) latency spike",
        },
      ],
      preferableReason:
        "Lazy transfer moves every item between stacks at most once, slashing `N`-operation sequence time from `O(N^2)` to `O(N)`.",
      tradeoffNote:
        "In hard real-time systems that cannot tolerate a single `O(N)` latency spike on `pop()`, you would prefer a real circular queue or linked list, though in standard amortized algorithm workloads lazy `inStack`/`outStack` is optimal.",
    },
    takeaways: {
      keyConcept:
        "Reversing a LIFO stack twice restores FIFO order—and batching the reversal lazily inside `shift()` amortizes every operation to `O(1)`.",
      algorithmicPattern: "Lazy Two-Stack Amortized Queue",
      commonMistakes: [
        "Pouring `inStack` into `outStack` even when `outStack` is non-empty, which places newer items on top of older ones and breaks FIFO!",
        "Forgetting to check both `inStack.empty() && outStack.empty()` inside `isEmpty()`.",
      ],
      edgeCases: [
        "Alternating `push`, `push`, `pop`, `push`, `peek`: newly pushed item stays in `inStack` while `outStack` still serves older items first.",
        "Calling `pop()` or `peek()` on an empty queue: returns `-1` safely.",
      ],
      interviewTips: [
        "Prove amortized `O(1)` cleanly via the aggregate/accounting method: each element experiences 1 `inStack.push`, <= 1 `inStack -> outStack` move, and 1 `outStack.pop`.",
        "Discuss the worst-case vs amortized trade-off between eager `O(N)` push and lazy `O(1)` amortized operations.",
      ],
      relatedProblemIds: [
        "implement-stack-using-queue",
        "implement-queue-using-arrays",
        "implement-queue-using-linkedlist",
      ],
    },
  },
  {
    id: "implement-stack-using-linkedlist",
    sequenceNumber: 251,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--implementation",
    topicTitle: "Implementation",
    title: "Implement stack using Linkedlist",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/implement-stack-using-linkedlist",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/implement-a-stack-using-a-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Implement a Last-In-First-Out (LIFO) stack backed by a singly linked list inside `LinkedListStack`, supporting `push(int x)`, `pop()`, `top()`, and `isEmpty()` (returning `-1` on empty `pop()` or `top()`).",
      inputFormat:
        "A sequence of method calls against `LinkedListStack` (`LinkedListStack()`, `push(x)`, `pop()`, `top()`, `isEmpty()`).",
      outputFormat:
        "Return the expected LIFO output for `pop()`, `top()`, and `isEmpty()`.",
      constraints: [
        "1 <= numbers of calls made <= 100",
        "1 <= x <= 100",
      ],
      examples: [
        {
          input: 'operations = ["LinkedListStack", "push", "push", "pop", "top", "isEmpty"], nums = [[], [3], [7], [], [], []]',
          output: "[null, null, null, 7, 3, false]",
          explanation: "7 was pushed last so pop() removes and returns 7, leaving 3 at top() and isEmpty() false.",
        },
        {
          input: 'operations = ["LinkedListStack", "isEmpty"], nums = [[]]',
          output: "[null, true]",
          explanation: "A newly constructed stack starts empty.",
        },
        {
          input: 'operations = ["LinkedListStack", "push", "pop", "isEmpty"], nums = [[], [2], [], []]',
          output: "[null, null, 2, true]",
          explanation: "Pushing and popping 2 restores an empty stack.",
        },
      ],
      starterSignatureNote:
        "C++ / Java: `class LinkedListStack` with `LinkedListStack()`, `void push(int x)`, `int pop()`, `int top()`, and `bool`/`boolean isEmpty()`.",
    },
    bruteForce: {
      label: "Tail-Insertion Singly Linked List Stack",
      intuition: {
        thinking:
          "If someone models a stack literally from bottom (`head`) to top (`tail`) using only a `head` pointer, every operation has to walk the singly linked list from `head` to reach the tail.",
        coreIdea:
          "Maintain only `head` pointing to the *bottom* node of the stack. `push(x)` traverses to the end and appends a new node, `pop()` traverses to the second-to-last node to detach and delete the tail, and `top()` traverses to the final node to read its value.",
        whyItWorks:
          "Appending and removing from the same tail end yields strict LIFO behavior, though walking from `head` costs linear time.",
      },
      visual: {
        title: "Tail-Walk LinkedListStack on push(3), push(7), pop()",
        caption: "Walking from bottom head (3) to tail (7) on every push, pop, and top takes O(N) steps.",
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "7 (tail = top, O(N) walk)", highlight: true },
            { label: "3 (head = bottom)" },
          ],
        },
        components: [
          { label: "Bottom Head Pointer", desc: "Only reference stored; requires O(N) traversal to reach the stack top." },
          { label: "Tail Detachment", desc: "pop() tracks prev -> curr until curr.next == null." },
        ],
        walkthroughSteps: [
          "push(3): head = Node(3).",
          "push(7): walk from head(3) to tail, link 3 -> 7.",
          "pop(): walk 3 -> 7 keeping prev=3, unlink 7, delete 7, return 7.",
        ],
      },
      algorithm: {
        steps: [
          "Maintain `Node* head = nullptr` (bottom of stack).",
          "On `push(x)`: allocate `Node(x)`. If `head == null`, set `head = node`; else walk `curr` until `curr.next == null` and set `curr.next = node`.",
          "On `pop()`: if `head == null`, return `-1`. If `head.next == null`, save `head.val`, free `head`, set `head = null`, return value. Otherwise walk `prev`/`curr` to the tail, unlink `prev.next = null`, free `curr`, return `curr.val`.",
          "On `top()`: if `head == null`, return `-1`; walk to tail and return `curr.val`. On `isEmpty()`: return `head == null`.",
        ],
        pseudocode: `class LinkedListStackBrute:
    head = null
    push(x):
        node = new Node(x)
        if head == null: head = node; return
        curr = head
        while curr.next != null: curr = curr.next
        curr.next = node
    pop():
        if head == null: return -1
        if head.next == null:
            v = head.val; head = null; return v
        curr = head
        while curr.next.next != null: curr = curr.next
        v = curr.next.val
        curr.next = null
        return v
    top():
        if head == null: return -1
        curr = head
        while curr.next != null: curr = curr.next
        return curr.val
    isEmpty(): return head == null`,
      },
      code: {
        cpp: `#include <cstddef>
using namespace std;

class LinkedListStack {
private:
    struct Node {
        int val;
        Node* next;
        Node(int x) : val(x), next(nullptr) {}
    };

    Node* head;

public:
    LinkedListStack() : head(nullptr) {}

    ~LinkedListStack() {
        while (head != nullptr) {
            Node* nxt = head->next;
            delete head;
            head = nxt;
        }
    }

    void push(int x) {
        Node* node = new Node(x);
        if (head == nullptr) {
            head = node;
            return;
        }
        Node* curr = head;
        while (curr->next != nullptr) {
            curr = curr->next;
        }
        curr->next = node;
    }

    int pop() {
        if (head == nullptr) return -1;
        if (head->next == nullptr) {
            int val = head->val;
            delete head;
            head = nullptr;
            return val;
        }
        Node* curr = head;
        while (curr->next->next != nullptr) {
            curr = curr->next;
        }
        int val = curr->next->val;
        delete curr->next;
        curr->next = nullptr;
        return val;
    }

    int top() {
        if (head == nullptr) return -1;
        Node* curr = head;
        while (curr->next != nullptr) {
            curr = curr->next;
        }
        return curr->val;
    }

    bool isEmpty() {
        return head == nullptr;
    }
};`,
        java: `import java.util.*;

class LinkedListStack {
    private static class Node {
        int val;
        Node next;
        Node(int val) { this.val = val; }
    }

    private Node head;

    public LinkedListStack() {
        head = null;
    }

    public void push(int x) {
        Node node = new Node(x);
        if (head == null) {
            head = node;
            return;
        }
        Node curr = head;
        while (curr.next != null) {
            curr = curr.next;
        }
        curr.next = node;
    }

    public int pop() {
        if (head == null) return -1;
        if (head.next == null) {
            int val = head.val;
            head = null;
            return val;
        }
        Node curr = head;
        while (curr.next.next != null) {
            curr = curr.next;
        }
        int val = curr.next.val;
        curr.next = null;
        return val;
    }

    public int top() {
        if (head == null) return -1;
        Node curr = head;
        while (curr.next != null) {
            curr = curr.next;
        }
        return curr.val;
    }

    public boolean isEmpty() {
        return head == null;
    }
}`,
        lineByLineNotes: [
          "Nesting `struct Node` / `static class Node` privately inside `LinkedListStack` keeps node definitions self-contained without global name collisions.",
          "In C++, freeing popped nodes in `pop()` and remaining nodes in `~LinkedListStack()` ensures zero memory leaks.",
        ],
        equivalenceNote:
          "Both C++ and Java expose identical tail-walking linked stack behavior.",
      },
      complexity: {
        time: "O(N) per push/pop/top",
        space: "O(N)",
        timeExplanation:
          "Every `push`, `pop`, and `top` walks the entire `N`-node singly linked list to reach the tail.",
        spaceExplanation:
          "Allocates one heap node per currently stacked item.",
      },
    },
    optimized: {
      label: "Head-Insertion Singly Linked List Stack (Strict O(1))",
      intuition: {
        thinking:
          "A singly linked list supports `O(1)` insertion AND `O(1)` deletion exclusively at `head`. Orienting the stack so `head` IS the stack top turns every stack operation into `O(1)`!",
        bruteForceBottleneck:
          "Placing the stack top at the tail of a singly linked list wastes `O(N)` traversal steps on every `push`, `pop`, and `top`.",
        coreIdea:
          "Store `head` as the *top* of the stack. `push(x)` creates a new node pointing `node->next = head` and updates `head = node`. `pop()` saves `head->val`, advances `head = head->next`, and frees the old head. `top()` simply returns `head->val`.",
        eliminatedWork:
          "Eliminates all list traversals completely.",
        techniqueUsed: "Head-Top Linked Stack",
        whyItWorks:
          "Prepending to `head` makes the newest node immediately accessible at `head`, and unlinking `head` exposes the previous node directly via `head->next`—matching LIFO semantics in `O(1)` worst-case time.",
        comparisonWithBruteForce:
          "Improves `push`, `pop`, and `top` from `O(N)` down to strict worst-case `O(1)` with identical `O(N)` node memory.",
      },
      visual: {
        title: "Head-Top LinkedListStack on push(3), push(7), pop()",
        caption: "push(7) links 7 -> 3 and sets head = 7; pop() returns 7 and restores head = 3 in O(1).",
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "7 (head = top, O(1))", highlight: true },
            { label: "3 (head.next)" },
          ],
        },
        components: [
          { label: "head Pointer", desc: "Always points directly to the current LIFO top node." },
          { label: "O(1) Prepend/Unlink", desc: "No traversal ever occurs on any stack operation." },
        ],
        walkthroughSteps: [
          "push(3): node(3).next = null, head = node(3).",
          "push(7): node(7).next = node(3), head = node(7).",
          "pop(): reads 7, shifts head = node(3), deletes node(7); top() returns 3 in O(1).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `head = null`.",
          "On `push(x)`: allocate `node = new Node(x, head)` and set `head = node`.",
          "On `pop()`: if `head == null`, return `-1`; save `val = head.val`, advance `head = head.next`, delete old head, and return `val`.",
          "On `top()`: return `head == null ? -1 : head.val`. On `isEmpty()`: return `head == null`.",
        ],
        pseudocode: `class LinkedListStack:
    head = null
    push(x):
        node = new Node(x)
        node.next = head
        head = node
    pop():
        if head == null: return -1
        val = head.val
        old = head
        head = head.next
        delete old
        return val
    top(): return head == null ? -1 : head.val
    isEmpty(): return head == null`,
      },
      code: {
        cpp: `#include <cstddef>
using namespace std;

class LinkedListStack {
private:
    struct Node {
        int val;
        Node* next;
        Node(int x, Node* nxt) : val(x), next(nxt) {}
    };

    Node* head;

public:
    LinkedListStack() : head(nullptr) {}

    ~LinkedListStack() {
        while (head != nullptr) {
            Node* nxt = head->next;
            delete head;
            head = nxt;
        }
    }

    void push(int x) {
        // Prepend at head so head always points to the stack top in O(1)
        head = new Node(x, head);
    }

    int pop() {
        if (head == nullptr) return -1;
        Node* victim = head;
        int val = victim->val;
        head = head->next;
        delete victim;
        return val;
    }

    int top() {
        if (head == nullptr) return -1;
        return head->val;
    }

    bool isEmpty() {
        return head == nullptr;
    }
};`,
        java: `import java.util.*;

class LinkedListStack {
    private static class Node {
        int val;
        Node next;
        Node(int val, Node next) {
            this.val = val;
            this.next = next;
        }
    }

    private Node head;

    public LinkedListStack() {
        head = null;
    }

    public void push(int x) {
        // Prepend new node at head for O(1) LIFO insertion
        head = new Node(x, head);
    }

    public int pop() {
        if (head == null) return -1;
        int val = head.val;
        head = head.next;
        return val;
    }

    public int top() {
        if (head == null) return -1;
        return head.val;
    }

    public boolean isEmpty() {
        return head == null;
    }
}`,
        lineByLineNotes: [
          "Constructing `new Node(x, head)` directly links `next` to the old top before updating `head`.",
          "Every operation is strict worst-case `O(1)`—no capacity doubling spikes ever happen.",
        ],
        equivalenceNote:
          "Both C++ and Java prepend and unlink strictly at `head` in `O(1)` time per operation.",
      },
      complexity: {
        time: "O(1) per operation",
        space: "O(N)",
        timeExplanation:
          "`push`, `pop`, `top`, and `isEmpty` all perform a constant number of pointer operations.",
        spaceExplanation:
          "Allocates exactly one node per live element (`O(N)` total).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Bottom-headed singly linked list walking to tail",
          optimized: "Top-headed singly linked list prepending at head",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` push/pop/top",
          optimized: "Strict `O(1)` push/pop/top/isEmpty",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Matches intuitive bottom-up visual ordering",
          optimized: "Worst-case O(1) operations with no resize spikes or wasted capacity",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic runtime over N operations",
          optimized: "Extra per-node pointer overhead and poorer cache locality than ArrayStack",
        },
      ],
      preferableReason:
        "Pointing `head` at the top of the stack aligns singly linked list strengths (`O(1)` head insert/delete) directly with LIFO semantics.",
      tradeoffNote:
        "Compare `LinkedListStack` (strict worst-case `O(1)`, zero wasted buffer space, pointer overhead per node) with `ArrayStack` (amortized `O(1)` push, superior CPU cache locality).",
    },
    takeaways: {
      keyConcept:
        "In a singly linked list, always place the stack `top` at `head`—never at the tail—so `push`, `pop`, and `top` run in strict `O(1)`.",
      algorithmicPattern: "Head-Top Linked Stack",
      commonMistakes: [
        "Appending at the tail of a singly linked list (even with a `tail` pointer, `pop()` still needs `O(N)` to find the predecessor of `tail`!).",
        "In C++, forgetting `delete victim` in `pop()` or forgetting a destructor, causing memory leaks.",
      ],
      edgeCases: [
        "Popping the single element: `head` becomes `nullptr`/`null`, so `isEmpty()` returns `true`.",
        "Calling `pop()` or `top()` when empty: safely returns `-1`.",
      ],
      interviewTips: [
        "Point out why adding a `tail` pointer STILL fails to make tail-based `pop()` `O(1)` on a *singly* linked list—only head-insertion gives `O(1)` for both `push` and `pop`.",
        "Discuss cache locality vs strict worst-case `O(1)` latency when comparing `ArrayStack` and `LinkedListStack`.",
      ],
      relatedProblemIds: [
        "implement-queue-using-linkedlist",
        "implement-stack-using-arrays",
        "implement-stack-using-queue",
      ],
    },
  },
  {
    id: "implement-queue-using-linkedlist",
    sequenceNumber: 252,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--implementation",
    topicTitle: "Implementation",
    title: "Implement queue using Linkedlist",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/implement-queue-using-linkedlist",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Implement a First-In-First-Out (FIFO) queue using a singly linked list in `LinkedListQueue`, supporting `push(int x)`, `pop()`, `peek()`, and `isEmpty()` (returning `-1` when `pop()` or `peek()` is called on an empty queue).",
      inputFormat:
        "A sequence of method calls against `LinkedListQueue` (`LinkedListQueue()`, `push(x)`, `pop()`, `peek()`, `isEmpty()`).",
      outputFormat:
        "Return the expected FIFO output for `pop()`, `peek()`, and `isEmpty()`.",
      constraints: [
        "1 <= numbers of calls made <= 100",
        "1 <= x <= 100",
      ],
      examples: [
        {
          input: 'operations = ["LinkedListQueue", "push", "push", "peek", "pop", "isEmpty"], nums = [[], [3], [7], [], [], []]',
          output: "[null, null, null, 3, 3, false]",
          explanation: "3 enters first; peek() sees 3, pop() removes and returns 3, leaving 7 so isEmpty() is false.",
        },
        {
          input: 'operations = ["LinkedListQueue", "push", "pop", "isEmpty"], nums = [[], [2], [], []]',
          output: "[null, null, 2, true]",
          explanation: "After enqueueing and dequeueing 2, the queue becomes empty.",
        },
        {
          input: 'operations = ["LinkedListQueue", "isEmpty"], nums = [[]]',
          output: "[null, true]",
          explanation: "A newly initialized queue reports true for isEmpty().",
        },
      ],
      starterSignatureNote:
        "C++ / Java: `class LinkedListQueue` with `LinkedListQueue()`, `void push(int x)`, `int pop()`, `int peek()`, and `bool`/`boolean isEmpty()`.",
    },
    bruteForce: {
      label: "Head-Only Singly Linked List Queue (Traverse to Enqueue)",
      intuition: {
        thinking:
          "With only a `head` pointer representing the front of the queue, dequeueing (`pop()`) and `peek()` are immediate `O(1)` operations at `head`, but appending a new node at the rear requires walking the entire chain.",
        coreIdea:
          "Maintain only `front` (`head`). `pop()` and `peek()` inspect/unlink `front` in `O(1)`. `push(x)` traverses from `front` to the last node and links `last.next = new Node(x)`.",
        whyItWorks:
          "Appending at the tail and removing from `front` preserves strict FIFO order.",
      },
      visual: {
        title: "Head-Only LinkedListQueue on push(3), push(7)",
        caption: "Without a rear pointer, push(7) must walk from front (3) to link 3 -> 7.",
        spec: {
          kind: "stack-queue",
          mode: "queue",
          frontLabel: "front (O(1) pop/peek)",
          rearLabel: "tail (O(N) walk on push)",
          items: [
            { label: "3 (front)", highlight: true },
            { label: "7 (appended after walk)" },
          ],
        },
        components: [
          { label: "front Pointer", desc: "Allows O(1) peek() and pop() directly at head." },
          { label: "Tail Traversal", desc: "Walks all N nodes on every push(x)." },
        ],
        walkthroughSteps: [
          "push(3): front = Node(3).",
          "push(7): start at front(3), walk to tail, link 3 -> 7.",
          "peek() reads 3 in O(1); pop() advances front to 7 and frees 3 in O(1).",
        ],
      },
      algorithm: {
        steps: [
          "Maintain `front = null`.",
          "On `push(x)`: allocate `node = new Node(x)`. If `front == null`, set `front = node`; else walk `curr` to `curr.next == null` and attach `curr.next = node`.",
          "On `pop()`: if `front == null`, return `-1`; save `front.val`, advance `front = front.next`, delete old node, return value.",
          "On `peek()`: return `front == null ? -1 : front.val`. On `isEmpty()`: return `front == null`.",
        ],
        pseudocode: `class LinkedListQueueBrute:
    front = null
    push(x):
        node = new Node(x)
        if front == null: front = node; return
        curr = front
        while curr.next != null: curr = curr.next
        curr.next = node
    pop():
        if front == null: return -1
        val = front.val; old = front; front = front.next; delete old
        return val
    peek(): return front == null ? -1 : front.val
    isEmpty(): return front == null`,
      },
      code: {
        cpp: `#include <cstddef>
using namespace std;

class LinkedListQueue {
private:
    struct Node {
        int val;
        Node* next;
        Node(int x) : val(x), next(nullptr) {}
    };

    Node* front;

public:
    LinkedListQueue() : front(nullptr) {}

    ~LinkedListQueue() {
        while (front != nullptr) {
            Node* nxt = front->next;
            delete front;
            front = nxt;
        }
    }

    void push(int x) {
        Node* node = new Node(x);
        if (front == nullptr) {
            front = node;
            return;
        }
        Node* curr = front;
        while (curr->next != nullptr) {
            curr = curr->next;
        }
        curr->next = node;
    }

    int pop() {
        if (front == nullptr) return -1;
        Node* victim = front;
        int val = victim->val;
        front = front->next;
        delete victim;
        return val;
    }

    int peek() {
        if (front == nullptr) return -1;
        return front->val;
    }

    bool isEmpty() {
        return front == nullptr;
    }
};`,
        java: `import java.util.*;

class LinkedListQueue {
    private static class Node {
        int val;
        Node next;
        Node(int val) { this.val = val; }
    }

    private Node front;

    public LinkedListQueue() {
        front = null;
    }

    public void push(int x) {
        Node node = new Node(x);
        if (front == null) {
            front = node;
            return;
        }
        Node curr = front;
        while (curr.next != null) {
            curr = curr.next;
        }
        curr.next = node;
    }

    public int pop() {
        if (front == null) return -1;
        int val = front.val;
        front = front.next;
        return val;
    }

    public int peek() {
        if (front == null) return -1;
        return front.val;
    }

    public boolean isEmpty() {
        return front == null;
    }
}`,
        lineByLineNotes: [
          "Lacking a `rear` pointer forces every `push(x)` to traverse all existing nodes in `O(N)` time.",
          "Unlike `LinkedListStack`, a queue pops from `front` and pushes at `rear`, so keeping both endpoints accessible is key.",
        ],
        equivalenceNote:
          "Both C++ and Java expose identical head-only singly linked queue logic.",
      },
      complexity: {
        time: "O(N) push, O(1) pop/peek/isEmpty",
        space: "O(N)",
        timeExplanation:
          "`push(x)` walks `N` nodes to find the tail; `pop`, `peek`, and `isEmpty` run in `O(1)`.",
        spaceExplanation:
          "One heap node per active item in the queue.",
      },
    },
    optimized: {
      label: "Dual-Pointer (Front + Rear) Singly Linked List Queue",
      intuition: {
        thinking:
          "Because a queue only ever *appends* at the tail (`push`) and *removes* from the head (`pop`)—never deleting from the tail—a single extra `rear` pointer eliminates the `O(N)` traversal completely!",
        bruteForceBottleneck:
          "Walking from `front` to the tail on every `push(x)` turns `N` consecutive pushes into `O(N^2)` work.",
        coreIdea:
          "Track both `front` and `rear` pointers. `push(x)` links `rear.next = node` and advances `rear = node` in `O(1)` (handling `front == null` by setting both `front = rear = node`). `pop()` advances `front = front.next` in `O(1)`, critically resetting `rear = null` when `front` becomes `null`.",
        eliminatedWork:
          "Eliminates the `O(N)` tail-finding loop inside `push(x)`.",
        techniqueUsed: "Front + Rear Pointer Linked Queue",
        whyItWorks:
          "`front` exposes the oldest element for `O(1)` `peek`/`pop`, while `rear` exposes the newest element for `O(1)` `push` without ever needing backward `prev` pointers.",
        comparisonWithBruteForce:
          "Improves `push` from `O(N)` to strict worst-case `O(1)` while keeping `pop`, `peek`, and `isEmpty` `O(1)`.",
      },
      visual: {
        title: "Front + Rear LinkedListQueue on push(3), push(7), peek(), pop()",
        caption: "Both front (3) and rear (7) are maintained directly, making enqueue and dequeue O(1).",
        spec: {
          kind: "stack-queue",
          mode: "queue",
          frontLabel: "front = Node(3)",
          rearLabel: "rear = Node(7)",
          items: [
            { label: "3 (front -> next)", highlight: true },
            { label: "7 (rear -> null)", highlight: true },
          ],
        },
        components: [
          { label: "front Pointer", desc: "Head of the list where peek() and pop() operate in O(1)." },
          { label: "rear Pointer", desc: "Tail of the list where push(x) links new nodes in O(1)." },
        ],
        walkthroughSteps: [
          "push(3): queue empty -> front = rear = Node(3).",
          "push(7): rear.next = Node(7), rear = Node(7) in O(1).",
          "peek() returns 3; pop() removes 3 and advances front = Node(7); if front hits null, rear also resets to null.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `front = null` and `rear = null`.",
          "On `push(x)`: allocate `node = new Node(x)`. If `rear == null`, set `front = rear = node`; else set `rear.next = node` and `rear = node`.",
          "On `pop()`: if `front == null`, return `-1`; save `val = front.val`, advance `front = front.next`; if `front == null`, set `rear = null`; delete old front and return `val`.",
          "On `peek()`: return `front == null ? -1 : front.val`. On `isEmpty()`: return `front == null`.",
        ],
        pseudocode: `class LinkedListQueue:
    front = null, rear = null
    push(x):
        node = new Node(x)
        if rear == null:
            front = rear = node
        else:
            rear.next = node
            rear = node
    pop():
        if front == null: return -1
        val = front.val
        old = front
        front = front.next
        if front == null: rear = null
        delete old
        return val
    peek(): return front == null ? -1 : front.val
    isEmpty(): return front == null`,
      },
      code: {
        cpp: `#include <cstddef>
using namespace std;

class LinkedListQueue {
private:
    struct Node {
        int val;
        Node* next;
        Node(int x) : val(x), next(nullptr) {}
    };

    Node* front;
    Node* rear;

public:
    LinkedListQueue() : front(nullptr), rear(nullptr) {}

    ~LinkedListQueue() {
        while (front != nullptr) {
            Node* nxt = front->next;
            delete front;
            front = nxt;
        }
        rear = nullptr;
    }

    void push(int x) {
        Node* node = new Node(x);
        if (rear == nullptr) {
            front = rear = node;
            return;
        }
        rear->next = node;
        rear = node;
    }

    int pop() {
        if (front == nullptr) return -1;
        Node* victim = front;
        int val = victim->val;
        front = front->next;
        // Reset rear when popping the final element so rear never dangles
        if (front == nullptr) {
            rear = nullptr;
        }
        delete victim;
        return val;
    }

    int peek() {
        if (front == nullptr) return -1;
        return front->val;
    }

    bool isEmpty() {
        return front == nullptr;
    }
};`,
        java: `import java.util.*;

class LinkedListQueue {
    private static class Node {
        int val;
        Node next;
        Node(int val) { this.val = val; }
    }

    private Node front;
    private Node rear;

    public LinkedListQueue() {
        front = null;
        rear = null;
    }

    public void push(int x) {
        Node node = new Node(x);
        if (rear == null) {
            front = rear = node;
            return;
        }
        rear.next = node;
        rear = node;
    }

    public int pop() {
        if (front == null) return -1;
        int val = front.val;
        front = front.next;
        // Clear rear when the queue becomes empty to avoid stale references
        if (front == null) {
            rear = null;
        }
        return val;
    }

    public int peek() {
        if (front == null) return -1;
        return front.val;
    }

    public boolean isEmpty() {
        return front == null;
    }
}`,
        lineByLineNotes: [
          "The guard `if (front == nullptr) rear = nullptr;` in `pop()` is the most important invariant: without it, a subsequent `push(x)` after draining the queue would write to a deleted/stale `rear` node!",
          "All four queue operations run in strict worst-case `O(1)` time.",
        ],
        equivalenceNote:
          "Both C++ and Java maintain identical `front` and `rear` invariants with safe empty-transition cleanup.",
      },
      complexity: {
        time: "O(1) per operation",
        space: "O(N)",
        timeExplanation:
          "`push`, `pop`, `peek`, and `isEmpty` execute in strict `O(1)` constant steps.",
        spaceExplanation:
          "Allocates exactly one node per queued item (`O(N)`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Head-only singly linked list traversing to tail on push",
          optimized: "Front + Rear pointer singly linked list",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` push; `O(1)` pop/peek/isEmpty",
          optimized: "Strict `O(1)` for all operations",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "One pointer fewer to synchronize on empty transitions",
          optimized: "Optimal worst-case O(1) across every operation with unbounded growth",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades to O(N^2) over N consecutive enqueues",
          optimized: "Requires resetting rear to null when the last node is popped",
        },
      ],
      preferableReason:
        "Keeping a `rear` pointer drops enqueueing from `O(N)` to `O(1)` with only one extra reference variable.",
      tradeoffNote:
        "Notice why a `tail` pointer makes `LinkedListQueue` `O(1)` while a `tail` pointer *cannot* make tail-based `LinkedListStack` `O(1)`: a queue only appends at `tail`, whereas a stack would need to *delete* at `tail`.",
    },
    takeaways: {
      keyConcept:
        "A singly linked list supports `O(1)` insertion at `rear` and `O(1)` removal at `front`, making `front` + `rear` pointers ideal for a queue.",
      algorithmicPattern: "Dual-Ended Singly Linked Queue",
      commonMistakes: [
        "Forgetting `if (front == nullptr) rear = nullptr;` when popping the last node—causing use-after-free in C++ or broken chaining on the next `push` in Java.",
        "Returning `0` or crashing instead of `-1` when `pop()` or `peek()` is called on an empty queue.",
      ],
      edgeCases: [
        "Drain to empty and refill (`push(2)`, `pop()`, `push(5)`, `peek()`): resetting `rear = null` ensures `push(5)` re-initializes `front = rear = Node(5)` cleanly.",
        "Empty queue `peek()` and `pop()`: both safely return `-1`.",
      ],
      interviewTips: [
        "Walk explicitly through the single-node pop transition (`front` becomes null -> `rear` must also become null).",
        "Compare `LinkedListQueue` (strict worst-case `O(1)`, heap node per item) vs circular `ArrayQueue` (amortized `O(1)` if dynamic, contiguous memory).",
      ],
      relatedProblemIds: [
        "implement-stack-using-linkedlist",
        "implement-queue-using-arrays",
        "implement-queue-using-stack",
      ],
    },
  },
  {
    id: "balanced-paranthesis",
    sequenceNumber: 253,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--implementation",
    topicTitle: "Implementation",
    title: "Balanced Paranthesis",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Strings"],
    patternTags: ["Parentheses Matching"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/balanced-paranthesis",
      leetcodeUrl: "https://leetcode.com/problems/valid-parentheses/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/check-balanced-parentheses-using-a-stack",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `str` containing only the bracket characters `'('`, `')'`, `'{'`, `'}'`, `'['`, and `']'`, determine whether the parentheses are balanced—every opening bracket must be closed by the exact corresponding type in proper Last-In-First-Out nesting order. Return `true` if balanced and `false` otherwise.",
      inputFormat: "A string `str` consisting solely of `'()[]{}'` characters.",
      outputFormat: "Return `true` if `str` is validly nested and closed, otherwise `false`.",
      constraints: [
        "1 <= str.length <= 10^4",
        "str consists only of parentheses characters '()[]{}'",
      ],
      examples: [
        {
          input: 'str = "()[{}()]"',
          output: "true",
          explanation: "Every opening bracket matches its corresponding closing bracket in valid LIFO nesting order.",
        },
        {
          input: 'str = "[()"',
          output: "false",
          explanation: "After matching '()', '[' remains unclosed at the end.",
        },
        {
          input: 'str = "{[()]}"',
          output: "true",
          explanation: "Nested brackets close cleanly from innermost '()' outward through '[]' and '{}'.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isValid(string str)` | Java: `public boolean isValid(String str)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Iterative Adjacent-Pair Reduction",
      intuition: {
        thinking:
          "Any valid bracket string must contain at least one innermost adjacent matching pair `\"()\"`, `\"{}\"`, or `\"[]\"` that encloses nothing. Removing such pairs iteratively should eventually collapse a balanced string down to `\"\"`.",
        coreIdea:
          "Repeatedly scan `str` building a reduced string that deletes adjacent matching pairs `\"()\"`, `\"[]\"`, `\"{}\"`. Stop once a pass performs zero removals, and return `str.empty()`.",
        whyItWorks:
          "By induction on length, every non-empty valid bracket string has an innermost matched pair `() / [] / {}` with nothing inside it; removing it leaves another valid string of length `N - 2`.",
      },
      visual: {
        title: 'Iterative Pair Reduction on "{[()]}"',
        caption: 'Innermost pairs collapse layer by layer: "{[()]}" -> "{[]}" -> "{}" -> "".',
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 1: Remove '()'",
              statusNote: '"{[()]}" -> "{[]}"',
              cells: [
                { label: "{", highlight: "accent" },
                { label: "[", highlight: "accent" },
                { label: "(", highlight: "success" },
                { label: ")", highlight: "success" },
                { label: "]", highlight: "accent" },
                { label: "}", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pass 2: Remove '[]'",
              statusNote: '"{[]}" -> "{}"',
              cells: [
                { label: "{", highlight: "accent" },
                { label: "[", highlight: "success" },
                { label: "]", highlight: "success" },
                { label: "}", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pass 3: Remove '{}'",
              statusNote: '"{}" -> "" -> valid (true)',
              cells: [{ label: "(empty)", highlight: "success" }],
            },
          ],
        },
        components: [
          { label: "Adjacent Pair Filter", desc: "Skips i and i + 1 whenever cur[i..i+1] is (), [], or {}." },
          { label: "Fixed-Point Loop", desc: "Halts when a pass shrinks nothing; valid iff empty." },
        ],
        walkthroughSteps: [
          'Pass 1 deletes "()" inside "{[()]}" producing "{[]}".',
          'Pass 2 deletes "[]" producing "{}".',
          'Pass 3 deletes "{}" leaving "" -> returns true.',
        ],
      },
      algorithm: {
        steps: [
          "If `str.length` is odd, return `false` immediately.",
          "Set `cur = str` and loop while `true`: create an empty string `next`.",
          "Scan `i` from `0` to `cur.length - 1`: if `i + 1 < cur.length` and `cur[i..i+1]` is `\"()\"`, `\"[]\"`, or `\"{}\"`, increment `i` by `2` (skipping the pair); else append `cur[i]` to `next` and advance `i` by `1`.",
          "If `next.length == cur.length`, break; otherwise set `cur = next`.",
          "Return `cur.empty()`.",
        ],
        pseudocode: `function isValidBrute(str):
    if length(str) % 2 == 1: return false
    cur = str
    while true:
        next = ""
        i = 0
        while i < length(cur):
            if i + 1 < length(cur) and isPair(cur[i], cur[i + 1]):
                i += 2
            else:
                next += cur[i]
                i += 1
        if length(next) == length(cur): break
        cur = next
    return length(cur) == 0`,
      },
      code: {
        cpp: `#include <string>
#include <utility>
using namespace std;

class Solution {
private:
    bool isPair(char a, char b) {
        return (a == '(' && b == ')') ||
               (a == '[' && b == ']') ||
               (a == '{' && b == '}');
    }

public:
    bool isValid(string str) {
        if (str.size() % 2 == 1) return false;
        string cur = str;

        while (true) {
            string next;
            next.reserve(cur.size());
            size_t i = 0;
            while (i < cur.size()) {
                if (i + 1 < cur.size() && isPair(cur[i], cur[i + 1])) {
                    i += 2;
                } else {
                    next.push_back(cur[i]);
                    ++i;
                }
            }
            if (next.size() == cur.size()) break;
            cur = std::move(next);
        }
        return cur.empty();
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean isPair(char a, char b) {
        return (a == '(' && b == ')') ||
               (a == '[' && b == ']') ||
               (a == '{' && b == '}');
    }

    public boolean isValid(String str) {
        if (str.length() % 2 == 1) return false;
        String cur = str;

        while (true) {
            StringBuilder next = new StringBuilder();
            int i = 0;
            while (i < cur.length()) {
                if (i + 1 < cur.length() && isPair(cur.charAt(i), cur.charAt(i + 1))) {
                    i += 2;
                } else {
                    next.append(cur.charAt(i));
                    i++;
                }
            }
            if (next.length() == cur.length()) break;
            cur = next.toString();
        }
        return cur.isEmpty();
    }
}`,
        lineByLineNotes: [
          "The early odd-length check rejects strings like `\"[()\"` in `O(1)` before scanning.",
          "Deeply nested expressions like `\"(((...)))\"` remove only one outermost/innermost pair per pass, taking `N / 2` passes -> `O(N^2)`.",
        ],
        equivalenceNote:
          "Both C++ and Java repeatedly collapse adjacent matching bracket pairs until reaching a fixed point.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Up to `N / 2` passes each scanning up to `N` characters yields `O(N^2)` worst-case runtime.",
        spaceExplanation:
          "Constructs reduced string buffers of size `O(N)`.",
      },
    },
    optimized: {
      label: "Single-Pass Explicit Stack Matching",
      intuition: {
        thinking:
          "The most recently opened, still-unclosed bracket MUST be the very next bracket to close. That is the exact definition of Last-In-First-Out (LIFO)!",
        bruteForceBottleneck:
          "Multi-pass string reduction scans nested outer layers repeatedly (`O(N^2)`).",
        coreIdea:
          "Scan `str` once left-to-right with a character stack. Whenever an opening bracket (`'('`, `'{'`, `'['`) appears, push it (or its expected closing partner!). Whenever a closing bracket appears, verify the stack is non-empty and its top matches, popping it; otherwise immediately return `false`. At the end, return `stack.empty()`.",
        eliminatedWork:
          "Eliminates repeated passes over unclosed brackets—every character is pushed or popped at most once.",
        techniqueUsed: "LIFO Stack Bracket Matching",
        whyItWorks:
          "A stack automatically tracks the nesting hierarchy: the top always holds the deepest unclosed opening bracket waiting to be matched before any enclosing bracket can close.",
        comparisonWithBruteForce:
          "Improves runtime from `O(N^2)` to a single-pass `O(N)` with identical `O(N)` auxiliary space.",
      },
      visual: {
        title: 'Stack Trace on str = "()[{}()]" (at index 3, inside "{}")',
        caption: "Opening brackets push onto the stack; matching closers pop immediately until stack empties.",
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "'{' (top, expects '}')", highlight: true },
            { label: "'[' (waiting for ']')" },
          ],
        },
        components: [
          { label: "Expected-Closer Stack", desc: "Pushing ')', ']', '}' on open lets closer check st.top() == ch directly." },
          { label: "Final Empty Guard", desc: "Ensures leftover unclosed openers like '[()' return false." },
        ],
        walkthroughSteps: [
          "Indices 0..1 '()': push ')', then ')' matches & pops -> stack empty.",
          "Indices 2..3 '[{': push ']', then push '}' -> stack top is '}'.",
          "Indices 4..7 '}()]': '}' pops '}', '()' pushes & pops ')', ']' pops ']' -> stack empty -> true.",
        ],
      },
      algorithm: {
        steps: [
          "If `str.length` is odd, return `false`.",
          "Initialize an empty character stack `st`.",
          "For each character `ch` in `str`: if `ch == '('` push `')'`; else if `ch == '['` push `']'`; else if `ch == '{'` push `'}'`.",
          "Otherwise (closing bracket): if `st.empty()` or `st.top() != ch`, return `false`; pop `st`.",
          "Return `st.empty()`.",
        ],
        pseudocode: `function isValid(str):
    if length(str) % 2 == 1: return false
    st = empty stack
    for ch in str:
        if ch == '(': st.push(')')
        else if ch == '[': st.push(']')
        else if ch == '{': st.push('}')
        else:
            if st.empty() or st.top() != ch: return false
            st.pop()
    return st.empty()`,
      },
      code: {
        cpp: `#include <stack>
#include <string>
using namespace std;

class Solution {
public:
    bool isValid(string str) {
        if (str.size() % 2 == 1) return false;
        stack<char> st;

        for (char ch : str) {
            if (ch == '(') {
                st.push(')');
            } else if (ch == '[') {
                st.push(']');
            } else if (ch == '{') {
                st.push('}');
            } else {
                if (st.empty() || st.top() != ch) return false;
                st.pop();
            }
        }
        return st.empty();
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isValid(String str) {
        if (str.length() % 2 == 1) return false;
        Deque<Character> st = new ArrayDeque<>();

        for (int i = 0; i < str.length(); i++) {
            char ch = str.charAt(i);
            if (ch == '(') {
                st.push(')');
            } else if (ch == '[') {
                st.push(']');
            } else if (ch == '{') {
                st.push('}');
            } else {
                if (st.isEmpty() || st.pop() != ch) return false;
            }
        }
        return st.isEmpty();
    }
}`,
        lineByLineNotes: [
          "Pushing the *expected* closing bracket (`')'`, `']'`, `'}'`) simplifies the closing branch to a single equality test `st.top() != ch`.",
          "In C++, `string` itself can even act as `st` (`push_back`/`back`/`pop_back`) for lower memory overhead.",
        ],
        equivalenceNote:
          "Both C++ and Java validate bracket matching in a single linear pass using identical expected-closer stacks.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each of the `N` characters is pushed and/or popped at most once in `O(1)` time.",
        spaceExplanation:
          "Worst case (e.g., `\"((([[[{{{...\"`) holds up to `N` opening brackets on the stack (actually exits early if > `N/2` on odd or unclosed, still `O(N)`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeatedly collapse adjacent matching pairs in-place",
          optimized: "Single-pass LIFO stack matching expected closing brackets",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Requires no stack data structure",
          optimized: "Single pass, fails fast on first mismatch, handles streaming input",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades quadratically on nested expressions",
          optimized: "Needs O(N) auxiliary stack (O(1) counter only works for a single bracket type)",
        },
      ],
      preferableReason:
        "Stack matching visits every character once and aborts immediately upon the first mismatched or unmatched closer.",
      tradeoffNote:
        "If the alphabet only had one bracket type (`'('` and `')'`), an integer balance counter reduces space to `O(1)`, but with 3 distinct bracket types a stack of `O(N)` is fundamentally required to remember nesting order.",
    },
    takeaways: {
      keyConcept:
        "Multiple bracket types require a LIFO stack—simple counters fail on interleaved invalid strings like `\"([)]\"`.",
      algorithmicPattern: "LIFO Stack Parentheses Validation",
      commonMistakes: [
        "Calling `st.top()` / `st.pop()` on a closing bracket before checking `st.empty()`, causing undefined behavior on inputs like `\")(\"`. ",
        "Returning `true` right after the loop instead of `st.empty()`, which misses leftover unclosed opening brackets like `\"[()\"`.",
      ],
      edgeCases: [
        "Odd-length string (`\"(\"` or `\"[()\"`): cannot possibly balance, rejected immediately.",
        "Closing bracket first (`\")]\"`): `st.empty()` catches mismatch on the very first character.",
      ],
      interviewTips: [
        "Explain why a single counter (`openCount++`/`openCount--`) fails on `\"([)]\"` even when counts for each bracket type are zero.",
        "Mention pushing expected closers as a clean trick that avoids writing a 3-way `switch` on pop.",
      ],
      relatedProblemIds: [
        "implement-stack-using-arrays",
        "implement-stack-using-linkedlist",
        "infix-to-postfix-conversion",
      ],
    },
  },
  {
    id: "infix-to-postfix-conversion",
    sequenceNumber: 254,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--expression-conversions",
    topicTitle: "Prefix, Infix and Postfix Conversions",
    title: "Infix to Postfix Conversion",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Expression Evaluation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/infix-to-postfix-conversion",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a syntactically valid, properly parenthesized infix arithmetic expression `s` containing single-character operands (alphanumeric letters/digits), parentheses `'('`/`')'`, and binary operators `+`, `-`, `*`, `/`, and `^` (without whitespace), convert `s` into its equivalent postfix (Reverse Polish) notation string.",
      inputFormat:
        "A string `s` representing a valid infix expression with no whitespace.",
      outputFormat:
        "Return the equivalent postfix expression string obeying standard operator precedence (`^` > `*`, `/` > `+`, `-`) and associativity (`^` right-associative; others left-associative).",
      constraints: [
        "1 <= expression.length <= 10^4",
        "The expression is syntactically valid and properly parenthesized",
        "Operands are single characters without whitespace",
        "All operators are binary (+, -, *, /, ^)",
      ],
      examples: [
        {
          input: 's = "a+b*c"',
          output: '"abc*+"',
          explanation: "Multiplication (*) has higher precedence than addition (+), so b * c converts to bc* before adding a.",
        },
        {
          input: 's = "(a+b)*c"',
          output: '"ab+c*"',
          explanation: "Parentheses force a + b to evaluate first as ab+, which then multiplies with c.",
        },
        {
          input: 's = "a+b*c^d-e^f*g+h"',
          output: '"abcd^*+ef^g*-h+"',
          explanation: "Exponentiation (^) binds tightest, followed by * and /, and finally left-associative + and -.",
        },
      ],
      starterSignatureNote:
        "C++: `string infixToPostfix(string s)` | Java: `public String infixToPostfix(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Recursive Lowest-Precedence Expression-Tree Splitting",
      intuition: {
        thinking:
          "In any parenthesized infix expression, the *last* operator to execute is always the lowest-precedence operator sitting outside all parentheses (at parenthesis balance `0`). Splitting at that root operator builds the expression tree recursively, whose post-order traversal is the postfix expression!",
        coreIdea:
          "Write `solve(s, l, r)`: first strip matching outer parentheses that wrap the entire slice `[l .. r]`. If `l == r`, return the single operand. Otherwise scan `[l .. r]` tracking parenthesis depth `bal`: among operators at `bal == 0`, pick the lowest-precedence split point (rightmost for left-associative `+ - * /`, leftmost for right-associative `^`). Return `solve(l, split - 1) + solve(split + 1, r) + s[split]`.",
        whyItWorks:
          "Splitting at the root operator of the expression tree recursively converts left and right subtrees into postfix and appends the root operator last—which defines post-order (postfix) traversal.",
      },
      visual: {
        title: 'Expression-Tree Split on s = "a+b*c"',
        caption: "Lowest-precedence outer operator '+' splits into 'a' and 'b*c', then '*' yields 'a' + 'bc*' + '+'.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 200,
          nodes: [
            { id: "plus", x: 210, y: 30, label: "+ (split 1)", highlight: "accent" },
            { id: "a", x: 110, y: 105, label: "a", highlight: "success" },
            { id: "mul", x: 310, y: 105, label: "* (split 2)", highlight: "accent" },
            { id: "b", x: 245, y: 175, label: "b", highlight: "success" },
            { id: "c", x: 375, y: 175, label: "c", highlight: "success" },
          ],
          edges: [
            { from: "plus", to: "a" },
            { from: "plus", to: "mul" },
            { from: "mul", to: "b" },
            { from: "mul", to: "c" },
          ],
        },
        components: [
          { label: "Outer Paren Stripper", desc: "Peels (...) only when depth stays > 0 until index r." },
          { label: "Precedence Root Finder", desc: "Picks rightmost lowest-prec left-assoc op, or leftmost '^'." },
        ],
        walkthroughSteps: [
          'Slice "a+b*c" finds outer "+" at index 1 (prec 1 < prec("*")=2).',
          'Left subtree "a" returns "a"; right subtree "b*c" splits at "*" returning "bc*".',
          'Concatenates "a" + "bc*" + "+" = "abc*+".',
        ],
      },
      algorithm: {
        steps: [
          "Define `prec(op)`: `'^' -> 3`, `'*','/' -> 2`, `'+','-' -> 1`.",
          "In `solve(s, l, r)`: while `s[l] == '('` and `s[r] == ')'` and parenthesis balance stays `> 0` for all `i in [l .. r - 1]`, increment `l` and decrement `r`.",
          "If `l == r`, return `s[l]`.",
          "Scan `i` from `l` to `r` tracking `bal`; at `bal == 0` for operator `c`, update `splitIdx = i` whenever `prec(c) < minPrec` or `(prec(c) == minPrec && c != '^')`.",
          "Return `solve(s, l, splitIdx - 1) + solve(s, splitIdx + 1, r) + s[splitIdx]`.",
        ],
        pseudocode: `function solve(s, l, r):
    while l < r and s[l] == '(' and s[r] == ')' and wrapsEntireSlice(s, l, r):
        l += 1; r -= 1
    if l == r: return string(s[l])
    bal = 0, minPrec = 4, splitIdx = -1
    for i from l to r:
        if s[i] == '(': bal += 1
        else if s[i] == ')': bal -= 1
        else if bal == 0 and isOperator(s[i]):
            p = prec(s[i])
            if p < minPrec or (p == minPrec and s[i] != '^'):
                minPrec = p; splitIdx = i
    return solve(s, l, splitIdx - 1) + solve(s, splitIdx + 1, r) + s[splitIdx]`,
      },
      code: {
        cpp: `#include <cctype>
#include <string>
using namespace std;

class Solution {
private:
    int prec(char op) {
        if (op == '^') return 3;
        if (op == '*' || op == '/') return 2;
        if (op == '+' || op == '-') return 1;
        return 0;
    }

    string solve(const string& s, int l, int r) {
        while (l < r && s[l] == '(' && s[r] == ')') {
            int bal = 0;
            bool wrapsAll = true;
            for (int i = l; i < r; ++i) {
                if (s[i] == '(') ++bal;
                else if (s[i] == ')') --bal;
                if (bal == 0) {
                    wrapsAll = false;
                    break;
                }
            }
            if (wrapsAll) {
                ++l;
                --r;
            } else {
                break;
            }
        }

        if (l > r) return "";
        if (l == r) return string(1, s[l]);

        int bal = 0;
        int minPrec = 4;
        int splitIdx = -1;
        for (int i = l; i <= r; ++i) {
            char c = s[i];
            if (c == '(') ++bal;
            else if (c == ')') --bal;
            else if (bal == 0 && !isalnum(static_cast<unsigned char>(c))) {
                int p = prec(c);
                // Rightmost for left-associative ops; leftmost for right-associative '^'
                if (p < minPrec || (p == minPrec && c != '^')) {
                    minPrec = p;
                    splitIdx = i;
                }
            }
        }
        if (splitIdx == -1) return "";
        return solve(s, l, splitIdx - 1) + solve(s, splitIdx + 1, r) + s[splitIdx];
    }

public:
    string infixToPostfix(string s) {
        if (s.empty()) return "";
        return solve(s, 0, static_cast<int>(s.size()) - 1);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int prec(char op) {
        if (op == '^') return 3;
        if (op == '*' || op == '/') return 2;
        if (op == '+' || op == '-') return 1;
        return 0;
    }

    private String solve(String s, int l, int r) {
        while (l < r && s.charAt(l) == '(' && s.charAt(r) == ')') {
            int bal = 0;
            boolean wrapsAll = true;
            for (int i = l; i < r; i++) {
                char c = s.charAt(i);
                if (c == '(') bal++;
                else if (c == ')') bal--;
                if (bal == 0) {
                    wrapsAll = false;
                    break;
                }
            }
            if (wrapsAll) {
                l++;
                r--;
            } else {
                break;
            }
        }

        if (l > r) return "";
        if (l == r) return String.valueOf(s.charAt(l));

        int bal = 0;
        int minPrec = 4;
        int splitIdx = -1;
        for (int i = l; i <= r; i++) {
            char c = s.charAt(i);
            if (c == '(') bal++;
            else if (c == ')') bal--;
            else if (bal == 0 && !Character.isLetterOrDigit(c)) {
                int p = prec(c);
                if (p < minPrec || (p == minPrec && c != '^')) {
                    minPrec = p;
                    splitIdx = i;
                }
            }
        }
        if (splitIdx == -1) return "";
        return solve(s, l, splitIdx - 1) + solve(s, splitIdx + 1, r) + s.charAt(splitIdx);
    }

    public String infixToPostfix(String s) {
        if (s.isEmpty()) return "";
        return solve(s, 0, s.length() - 1);
    }
}`,
        lineByLineNotes: [
          "Checking `wrapsAll` before peeling `( ... )` ensures expressions like `(a+b)*(c+d)` never wrongly strip outer parens.",
          "Deeply nested or left-skewed chains (`a+b+c+...`) repeatedly scan substrings of length `N, N-2, ...`, taking `O(N^2)` time.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical recursive lowest-precedence tree splitting.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Each level scans the current slice `[l .. r]` linearly; unbalanced expressions like `a+b+c+...` or `(((a)))` recurse `O(N)` deep, yielding `O(N^2)` work.",
        spaceExplanation:
          "Call stack depth plus intermediate string slices can reach `O(N)` (`O(N^2)` string allocations in skewed cases).",
      },
    },
    optimized: {
      label: "Single-Pass Shunting-Yard Operator Stack",
      intuition: {
        thinking:
          "Instead of searching globally for the lowest-precedence split repeatedly, read left-to-right once: emit operands immediately, and delay operators on a stack until a lower-or-equal precedence operator (or `')'`) forces them out!",
        bruteForceBottleneck:
          "Recursive substring rescanning spends `O(N^2)` time and `O(N)` recursion stack on long expressions (`10^4` chars).",
        coreIdea:
          "Iterate `ch` through `s` with an operator stack `st` and output builder `ans`: (1) if `ch` is an operand, append to `ans`; (2) if `'('`, push `'('`; (3) if `')'`, pop and append until `'('`, then discard `'('`; (4) if operator `ch`, while `st` is non-empty, `st.top() != '('`, and `(prec(st.top()) > prec(ch) || (prec(st.top()) == prec(ch) && ch != '^'))`, pop `st.top()` to `ans`, then push `ch`. Finally drain `st` into `ans`.",
        eliminatedWork:
          "Eliminates repeated scans and recursive slicing—every token enters and exits the stack at most once.",
        techniqueUsed: "Dijkstra's Shunting-Yard Operator Stack",
        whyItWorks:
          "The operator stack holds pending operators strictly ordered by increasing precedence inside the current parenthesized scope. An incoming operator only flushes higher-precedence (or equal left-associative) operators that must evaluate before it, while `'('` acts as a protective barrier.",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N^2)` to a single-pass `O(N)` with `O(N)` space.",
      },
      visual: {
        title: 'Shunting-Yard Operator Stack on s = "a+b*c" (at c)',
        caption: "Since prec('*') = 2 > prec('+') = 1, '*' stacks above '+' until end-of-string flushes '*' then '+'.",
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "'*' (prec 2, pops first -> bc*)", highlight: true },
            { label: "'+' (prec 1, pops second -> abc*+)" },
          ],
        },
        components: [
          { label: "Operator Stack st", desc: "Buffers operators & '(' waiting for higher-priority terms to finish." },
          { label: "Output Buffer ans", desc: "Receives operands immediately and popped operators in postfix order." },
        ],
        walkthroughSteps: [
          "Read 'a' -> ans = 'a'; '+' -> st = ['+']; 'b' -> ans = 'ab'.",
          "Read '*': prec('*')=2 > prec('+')=1 -> push '*' onto st = ['*', '+']; 'c' -> ans = 'abc'.",
          "End of string: drain stack -> pop '*' then '+' -> ans = 'abc*+'.",
        ],
      },
      algorithm: {
        steps: [
          "Define `prec(op)`: `'^' -> 3`, `'*','/' -> 2`, `'+','-' -> 1`, else `0`.",
          "Initialize empty operator stack `st` and output string `ans`.",
          "Scan `ch` in `s`: if `isalnum(ch)`, append `ch` to `ans`. Else if `ch == '('`, push `'('`. Else if `ch == ')'`, pop and append from `st` until `st.top() == '('`, then pop `'('`.",
          "Else (`ch` is an operator): while `!st.empty() && st.top() != '(' && (prec(st.top()) > prec(ch) || (prec(st.top()) == prec(ch) && ch != '^'))`, append `st.top()` and pop; then push `ch`.",
          "After the loop, pop and append all remaining operators in `st`, then return `ans`.",
        ],
        pseudocode: `function infixToPostfix(s):
    st = empty stack
    ans = ""
    for ch in s:
        if isOperand(ch):
            ans += ch
        else if ch == '(':
            st.push('(')
        else if ch == ')':
            while not st.empty() and st.top() != '(':
                ans += st.pop()
            st.pop()
        else:
            while not st.empty() and st.top() != '(' and
                  (prec(st.top()) > prec(ch) or (prec(st.top()) == prec(ch) and ch != '^')):
                ans += st.pop()
            st.push(ch)
    while not st.empty():
        ans += st.pop()
    return ans`,
      },
      code: {
        cpp: `#include <cctype>
#include <stack>
#include <string>
using namespace std;

class Solution {
private:
    int prec(char op) {
        if (op == '^') return 3;
        if (op == '*' || op == '/') return 2;
        if (op == '+' || op == '-') return 1;
        return 0;
    }

public:
    string infixToPostfix(string s) {
        stack<char> st;
        string ans;
        ans.reserve(s.size());

        for (char ch : s) {
            if (isalnum(static_cast<unsigned char>(ch))) {
                ans.push_back(ch);
            } else if (ch == '(') {
                st.push(ch);
            } else if (ch == ')') {
                while (!st.empty() && st.top() != '(') {
                    ans.push_back(st.top());
                    st.pop();
                }
                if (!st.empty()) st.pop();
            } else {
                // Pop strictly higher precedence, or equal precedence when left-associative
                while (!st.empty() && st.top() != '(' &&
                       (prec(st.top()) > prec(ch) || (prec(st.top()) == prec(ch) && ch != '^'))) {
                    ans.push_back(st.top());
                    st.pop();
                }
                st.push(ch);
            }
        }

        while (!st.empty()) {
            ans.push_back(st.top());
            st.pop();
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int prec(char op) {
        if (op == '^') return 3;
        if (op == '*' || op == '/') return 2;
        if (op == '+' || op == '-') return 1;
        return 0;
    }

    public String infixToPostfix(String s) {
        Deque<Character> st = new ArrayDeque<>();
        StringBuilder ans = new StringBuilder(s.length());

        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (Character.isLetterOrDigit(ch)) {
                ans.append(ch);
            } else if (ch == '(') {
                st.push(ch);
            } else if (ch == ')') {
                while (!st.isEmpty() && st.peek() != '(') {
                    ans.append(st.pop());
                }
                if (!st.isEmpty()) st.pop();
            } else {
                // Flush higher-precedence ops, or equal-precedence ops except right-associative '^'
                while (!st.isEmpty() && st.peek() != '(' &&
                       (prec(st.peek()) > prec(ch) || (prec(st.peek()) == prec(ch) && ch != '^'))) {
                    ans.append(st.pop());
                }
                st.push(ch);
            }
        }

        while (!st.isEmpty()) {
            ans.append(st.pop());
        }
        return ans.toString();
    }
}`,
        lineByLineNotes: [
          "The `ch != '^'` distinction ensures right-associativity for exponentiation: `a^b^c` evaluates as `a^(b^c)` (`abc^^`) instead of `(a^b)^c` (`ab^c^`).",
          "Using `StringBuilder` / `string::reserve` keeps output construction strictly `O(N)` instead of `O(N^2)` string concatenation.",
        ],
        equivalenceNote:
          "Both C++ and Java execute Dijkstra's Shunting-Yard operator stack in a single linear pass.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each character of `s` is pushed onto and popped from the operator stack at most once.",
        spaceExplanation:
          "Operator stack and output builder hold at most `O(N)` characters.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive lowest-precedence AST splitting",
          optimized: "Single-pass Shunting-Yard operator stack",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Explicitly mirrors expression parse tree structure",
          optimized: "Linear O(N) runtime, non-recursive, handles N = 10^4 easily",
        },
        {
          parameter: "Limitations",
          bruteForce: "Rescans expression substrings at every tree split",
          optimized: "Requires careful associativity guard (`ch != '^'`) on ties",
        },
      ],
      preferableReason:
        "Shunting-Yard converts infix expressions in one iterative `O(N)` pass without recursive rescanning or stack overflow risk.",
      tradeoffNote:
        "Notice how reversing the infix string (swapping `'('` and `')'`), applying a nearly identical postfix pass, and reversing the result produces Prefix notation as well!",
    },
    takeaways: {
      keyConcept:
        "Operands always retain their relative left-to-right order between infix and postfix; only operators and parentheses are reordered via a precedence stack.",
      algorithmicPattern: "Shunting-Yard Operator Precedence Stack",
      commonMistakes: [
        "Popping `st.top() == '^'` when another `'^'` arrives, which breaks right-associativity (`a^b^c` -> `ab^c^` instead of `abc^^`).",
        "Forgetting to check `st.top() != '('` or failing to pop the matching `'('` when encountering `')'`.",
      ],
      edgeCases: [
        "Single operand `\"a\"`: immediately returns `\"a\"` with an empty operator stack.",
        "Chained exponentiation `\"a^b^c\"`: right-associativity produces `\"abc^^\"`.",
      ],
      interviewTips: [
        "Always confirm whether `^` should be treated as right-associative (standard mathematical rule) before writing the tie-break condition.",
        "Explain how this same routine extends cleanly to multi-digit numbers or infix-to-prefix conversion.",
      ],
      relatedProblemIds: [
        "balanced-paranthesis",
        "infix-to-prefix-conversion",
        "postfix-to-infix-conversion",
      ],
    },
  },
];
