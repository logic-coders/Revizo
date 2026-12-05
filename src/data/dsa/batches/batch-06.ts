import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_06: DSACodingProblem[] = [
  {
    id: "longest-consecutive-sequence-in-an-array",
    sequenceNumber: 100,
    moduleOrder: 4,
    moduleSlug: "hashing",
    moduleTitle: "Hashing",
    topicId: "hashing--faqs",
    topicTitle: "FAQs",
    title: "Longest Consecutive Sequence in an Array",
    difficulty: "Core",
    topicTags: ["Hashing", "Arrays", "Graphs"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/longest-consecutive-sequence-in-an-array",
      leetcodeUrl:
        "https://leetcode.com/problems/longest-consecutive-sequence/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/longest-consecutive-sequence-in-an-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an unsorted integer array `nums` of length `n`, return the length of the longest sequence of consecutive integer values (`x, x + 1, x + 2, ...`) that appear anywhere in `nums`, regardless of their relative order or duplicate occurrences.",
      inputFormat:
        "An integer array `nums` containing `n` integers (possibly unsorted, negative, or containing duplicates).",
      outputFormat:
        "Return a single integer representing the maximum length among all consecutive integer sequences present in `nums`.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^9 <= nums[i] <= 10^9",
      ],
      examples: [
        {
          input: "nums = [100, 4, 200, 1, 3, 2]",
          output: "4",
          explanation:
            "The elements 1, 2, 3, and 4 are all present in `nums` and form the longest consecutive sequence `[1, 2, 3, 4]` of length 4.",
        },
        {
          input: "nums = [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]",
          output: "9",
          explanation:
            "Ignoring the duplicate `0`, the integers `0..8` are all present, forming `[0, 1, 2, 3, 4, 5, 6, 7, 8]` of length 9.",
        },
        {
          input: "nums = [1, 9, 3, 10, 4, 20, 2]",
          output: "4",
          explanation:
            "The consecutive runs are `[1, 2, 3, 4]` (length 4), `[9, 10]` (length 2), and `[20]` (length 1); the longest has length 4.",
        },
      ],
      starterSignatureNote:
        "C++: `int longestConsecutive(vector<int>& nums)` | Java: `public int longestConsecutive(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Start From Every Element + Linear Search Extension",
      intuition: {
        thinking:
          "Without sorting or extra memory, how can we measure the longest consecutive streak starting at any given element `nums[i]`? We can test whether `nums[i] + 1`, `nums[i] + 2`, and so on exist by scanning the array each time.",
        coreIdea:
          "Iterate through each element `x = nums[i]` as a candidate sequence start, and repeatedly call a linear scan `contains(nums, nextVal)` while incrementing `nextVal = x + 1, x + 2, ...` to measure how far the streak extends.",
        whyItWorks:
          "Because every maximal consecutive sequence has a smallest element that appears in `nums`, testing every element as a potential start guarantees the longest sequence will be discovered and measured completely.",
      },
      visual: {
        title: "Brute Force Extension Trace on nums = [100, 4, 200, 1, 3, 2]",
        caption:
          "Each element triggers repeated linear scans for x + 1, x + 2, ... across the unsorted array.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start x = 100",
              statusNote: "linearSearch(101) = false -> streak = 1, best = 1",
              cells: [
                { label: "100", highlight: "accent" },
                { label: "4", highlight: "dim" },
                { label: "200", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Start x = 4 / 200",
              statusNote: "5 not found; 201 not found -> streak = 1, best = 1",
              cells: [
                { label: "100", highlight: "dim" },
                { label: "4", highlight: "warn" },
                { label: "200", highlight: "warn" },
                { label: "1", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Start x = 1",
              statusNote: "scans find 2 -> 3 -> 4 (5 missing) -> streak = 4, best = 4",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
              ],
            },
            {
              stepTitle: "Start x = 3, 2",
              statusNote: "Redundantly re-scans [3,4] (len 2) and [2,3,4] (len 3) -> best = 4",
              cells: [
                { label: "2 -> 3 -> 4 (len 3)", highlight: "warn" },
                { label: "Final best = 4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Outer Candidate Loop",
            desc: "Treats every nums[i] (even interior members like 2, 3, 4) as a candidate chain start.",
          },
          {
            label: "Linear Search Helper",
            desc: "Walks all n indices for every +1 step, costing O(N) per membership check.",
          },
        ],
        walkthroughSteps: [
          "Starting at 100, 4, and 200 fails immediately on the first probe (101, 5, 201), yielding length 1.",
          "Starting at 1 performs four full array scans to verify 2, 3, 4 exist and 5 does not, updating best to 4.",
          "Elements 3 and 2 wastefully re-scan suffixes [3, 4] and [2, 3, 4] because sequence starts are not filtered.",
        ],
      },
      algorithm: {
        steps: [
          "If `nums` is empty, return `0`; otherwise initialize `longest = 1`.",
          "For each element `x` in `nums`, set `curr = x` and `streak = 1`.",
          "While `curr < INT_MAX` and `linearSearch(nums, curr + 1)` returns `true`, increment `curr` and `streak`.",
          "Update `longest = max(longest, streak)` after each chain ends, then return `longest`.",
        ],
        pseudocode: `function longestConsecutiveBrute(nums):
    if nums is empty: return 0
    longest = 1
    for each x in nums:
        curr = x
        streak = 1
        while curr < INT_MAX and linearSearch(nums, curr + 1):
            curr = curr + 1
            streak = streak + 1
        longest = max(longest, streak)
    return longest`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
private:
    bool linearSearch(const vector<int>& nums, int target) {
        for (int val : nums) {
            if (val == target) return true;
        }
        return false;
    }

public:
    int longestConsecutive(vector<int>& nums) {
        if (nums.empty()) return 0;

        int longest = 1;
        // Probe consecutive extensions starting from every element
        for (int num : nums) {
            int curr = num;
            int streak = 1;
            while (curr < INT_MAX && linearSearch(nums, curr + 1)) {
                curr++;
                streak++;
            }
            longest = max(longest, streak);
        }
        return longest;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean linearSearch(int[] nums, int target) {
        for (int val : nums) {
            if (val == target) return true;
        }
        return false;
    }

    public int longestConsecutive(int[] nums) {
        if (nums.length == 0) return 0;

        int longest = 1;
        // Probe consecutive extensions starting from every element
        for (int num : nums) {
            int curr = num;
            int streak = 1;
            while (curr < Integer.MAX_VALUE && linearSearch(nums, curr + 1)) {
                curr++;
                streak++;
            }
            longest = Math.max(longest, streak);
        }
        return longest;
    }
}`,
        lineByLineNotes: [
          "The `curr < INT_MAX` / `Integer.MAX_VALUE` guard prevents signed integer overflow when incrementing `curr + 1` on boundary values.",
          "`linearSearch` scans the full array on every extension step, which causes severe redundant work when chains are long.",
        ],
        equivalenceNote:
          "Both C++ and Java solutions perform identical outer iterations and `linearSearch` calls with identical boundary guards.",
      },
      complexity: {
        time: "O(N^3)",
        space: "O(1)",
        timeExplanation:
          "In the worst case where `nums` is one consecutive sequence of length `N`, the inner `while` loop executes `O(N^2)` extension steps across all starting points and each step runs an `O(N)` linear search, giving `O(N^3)` worst-case time (and `O(N^2)` when streaks have constant length).",
        spaceExplanation:
          "Uses only scalar loop and streak counters without allocating auxiliary data structures.",
      },
    },
    optimized: {
      label: "Hash Set with Sequence-Start Filtering",
      intuition: {
        thinking:
          "Two inefficiencies hurt the brute force: `O(N)` membership checks and starting chains from interior elements like `2`, `3`, or `4` when `1` is already present. A hash set fixes lookups in `O(1)` average time, and checking `!set.contains(x - 1)` ensures we only walk each consecutive chain from its true smallest element.",
        bruteForceBottleneck:
          "Every `curr + 1` lookup costs `O(N)` linear time, and every intermediate member re-walks the suffix of its sequence.",
        coreIdea:
          "Insert all elements into an `unordered_set` / `HashSet`. Iterate over unique values `x` in the set; only when `x - 1` is absent in the set, expand `x + 1, x + 2, ...` forward via `O(1)` lookups to compute that chain's length.",
        eliminatedWork:
          "Replaces `O(N)` linear scans with `O(1)` hash lookups, deduplicates repeated numbers via set iteration, and skips all non-head elements so each sequence is traversed strictly once.",
        techniqueUsed: "Hash Set Membership + Sequence Head Identification",
        whyItWorks:
          "Every maximal consecutive sequence `[s, s+1, ..., e]` has a unique head `s` where `s - 1` is absent from the array. By expanding only from elements lacking `x - 1`, every element in the set is visited at most twice (once in the outer set loop and once during forward expansion of its single chain).",
        comparisonWithBruteForce:
          "Reduces worst-case time from `O(N^3)` (and `O(N log N)` for sorting) down to `O(N)` expected time at the cost of `O(N)` auxiliary hash set space.",
      },
      visual: {
        title: "Hash Set Sequence-Head Trace on nums = [100, 4, 200, 1, 3, 2]",
        caption:
          "Set = {1, 2, 3, 4, 100, 200}. Only elements whose predecessor (x - 1) is absent trigger chain expansion.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Build HashSet",
              statusNote: "Unique keys stored for O(1) lookup: {1, 2, 3, 4, 100, 200}",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "100", highlight: "accent" },
                { label: "200", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Check x = 2, 3, 4",
              statusNote: "Predecessors 1, 2, 3 exist in set -> SKIP immediately",
              cells: [
                { label: "2 (1 exists: skip)", highlight: "dim" },
                { label: "3 (2 exists: skip)", highlight: "dim" },
                { label: "4 (3 exists: skip)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Check x = 100 & 200",
              statusNote: "99 and 199 absent -> expand: 101 absent (len 1), 201 absent (len 1)",
              cells: [
                { label: "100 -> len 1", highlight: "warn" },
                { label: "200 -> len 1", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Check x = 1 (True Head)",
              statusNote: "0 absent -> walk 1 -> 2 -> 3 -> 4 (5 absent) -> streak = 4",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "best = 4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "HashSet Deduplication",
            desc: "Collapses duplicates and enables O(1) average predecessor/successor lookups.",
          },
          {
            label: "Head Check (!set.contains(x - 1))",
            desc: "Ensures interior elements (2, 3, 4) are skipped in O(1), visiting each chain once.",
          },
        ],
        walkthroughSteps: [
          "Insert all array elements into the hash set in O(N) expected time.",
          "Skip 2, 3, and 4 because their predecessors (1, 2, 3) exist in the set.",
          "Expand heads 100 (length 1), 200 (length 1), and 1 (length 4: 1 -> 2 -> 3 -> 4), returning 4.",
        ],
      },
      algorithm: {
        steps: [
          "If `nums` is empty, return `0`.",
          "Insert every element of `nums` into a hash set `st`.",
          "Iterate over each unique key `x` in `st`: if `x == INT_MIN` or `x - 1` is not in `st`, `x` starts a chain.",
          "Initialize `curr = x`, `streak = 1`, and while `curr < INT_MAX` and `curr + 1` is in `st`, increment both `curr` and `streak`.",
          "Update `longest = max(longest, streak)` and return `longest`.",
        ],
        pseudocode: `function longestConsecutive(nums):
    if nums is empty: return 0
    st = HashSet(nums)
    longest = 1
    for each x in st:
        if x == INT_MIN or (x - 1) not in st:
            curr = x
            streak = 1
            while curr < INT_MAX and (curr + 1) in st:
                curr = curr + 1
                streak = streak + 1
            longest = max(longest, streak)
    return longest`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        if (nums.empty()) return 0;

        // Store unique elements for O(1) average lookup
        unordered_set<int> st(nums.begin(), nums.end());
        int longest = 1;

        // Iterate over the deduplicated set so repeated duplicates are only checked once
        for (int x : st) {
            // Only expand from the start of a maximal consecutive run
            if (x == INT_MIN || st.find(x - 1) == st.end()) {
                int curr = x;
                int streak = 1;
                while (curr < INT_MAX && st.find(curr + 1) != st.end()) {
                    curr++;
                    streak++;
                }
                longest = max(longest, streak);
            }
        }
        return longest;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestConsecutive(int[] nums) {
        if (nums.length == 0) return 0;

        // Store unique elements for O(1) average lookup
        HashSet<Integer> set = new HashSet<>();
        for (int num : nums) {
            set.add(num);
        }

        int longest = 1;
        // Iterate over the deduplicated set so repeated duplicates are only checked once
        for (int x : set) {
            // Only expand from the start of a maximal consecutive run
            if (x == Integer.MIN_VALUE || !set.contains(x - 1)) {
                int curr = x;
                int streak = 1;
                while (curr < Integer.MAX_VALUE && set.contains(curr + 1)) {
                    curr++;
                    streak++;
                }
                longest = Math.max(longest, streak);
            }
        }
        return longest;
    }
}`,
        lineByLineNotes: [
          "Iterating over `st` / `set` rather than `nums` prevents duplicate values from triggering redundant `x - 1` probes.",
          "Checking `x == INT_MIN` before computing `x - 1` avoids signed integer underflow on extreme 32-bit inputs.",
          "The inner `while` loop advances across the entire array at most `N` times in total across all `x` in the set.",
        ],
        equivalenceNote:
          "Both C++ (`unordered_set<int>`) and Java (`HashSet<Integer>`) deduplicate elements, check sequence-head status via `x - 1`, and expand strictly forward.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Building the hash set takes `O(N)` expected time. Each unique element is inspected once in the outer loop and visited at most once inside the `while` loop during forward expansion from its sequence head, totaling `O(N)` average time.",
        spaceExplanation:
          "Stores at most `N` distinct integers in the hash set.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Test every element with `O(N)` linear search extensions",
          optimized: "Hash Set with `!contains(x - 1)` sequence-head filtering",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^3)` worst case (`O(N^2)` for bounded streaks)",
          optimized: "`O(N)` average (`O(N log N)` alternative via sorting)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary",
          optimized: "`O(N)` auxiliary for the hash set",
        },
        {
          parameter: "Advantages",
          bruteForce: "No extra heap allocations and leaves input untouched",
          optimized: "Linear expected time without modifying or sorting the input",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out quickly when `N = 10^5`",
          optimized: "Uses `O(N)` memory; hash collisions can degrade worst-case lookup",
        },
      ],
      preferableReason:
        "For `n <= 10^5`, the `O(N)` Hash Set approach runs orders of magnitude faster than brute force and avoids modifying the input array unlike sorting.",
      tradeoffNote:
        "If `O(1)` auxiliary space is mandated and mutating `nums` is permitted, sorting in `O(N log N)` time and scanning adjacent elements (skipping duplicates) is a clean middle ground; otherwise, the hash set provides optimal `O(N)` expected runtime.",
    },
    takeaways: {
      keyConcept:
        "Identify sequence heads using `!set.contains(x - 1)` so every maximal consecutive run is traversed exactly once in `O(N)` total work.",
      algorithmicPattern: "Hash Set Sequence-Head Expansion",
      commonMistakes: [
        "Iterating over `nums` instead of the deduplicated `set`—many duplicates of a sequence head cause `O(N^2)` repeated walks.",
        "Forgetting to check `!set.contains(x - 1)`, which degenerates the loop into `O(N^2)` by expanding from middle elements.",
        "In a sorting-based alternative, forgetting to skip equal elements (`nums[i] == nums[i - 1]`) instead of resetting the streak.",
      ],
      edgeCases: [
        "Empty array `[]` should return `0`.",
        "Array containing only duplicates `[5, 5, 5]` should return `1`.",
        "Negative values and mixed negative-to-positive sequences like `[-2, -1, 0, 1]`.",
      ],
      interviewTips: [
        "Explain the three-step progression clearly: linear-search brute force -> `O(N log N)` sort-and-scan -> `O(N)` hash set head-filtering.",
        "Walk through the amortized complexity proof: explain why the nested `for` + `while` still executes at most `2N` set lookups total.",
      ],
      relatedProblemIds: [
        "longest-subarray-with-sum-k",
        "largest-subarray-with-sum-0",
        "count-subarrays-with-given-sum",
      ],
    },
  },
  {
    id: "longest-subarray-with-sum-k",
    sequenceNumber: 101,
    moduleOrder: 4,
    moduleSlug: "hashing",
    moduleTitle: "Hashing",
    topicId: "hashing--faqs",
    topicTitle: "FAQs",
    title: "Longest subarray with sum K",
    difficulty: "Core",
    topicTags: ["Hashing", "Arrays"],
    patternTags: ["Prefix / Precomputation"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/longest-subarray-with-sum-k",
      leetcodeUrl:
        "https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/longest-subarray-with-sum-k",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an integer array `nums` of size `n` (which may contain positive, zero, and negative values) and an integer `k`, find the length of the longest contiguous subarray whose elements sum to `k`. Return `0` if no such subarray exists.",
      inputFormat:
        "An integer array `nums` of length `n` and a target integer `k`.",
      outputFormat:
        "Return a single integer equal to the maximum length among all contiguous subarrays summing to `k`, or `0` if none exist.",
      constraints: [
        "1 <= n <= 10^5",
        "-10^5 <= nums[i] <= 10^5",
        "-10^9 <= k <= 10^9",
      ],
      examples: [
        {
          input: "nums = [10, 5, 2, 7, 1, 9], k = 15",
          output: "4",
          explanation:
            "The subarray `[5, 2, 7, 1]` (indices 1..4) sums to `5 + 2 + 7 + 1 = 15` and has length 4, beating `[10, 5]` (length 2).",
        },
        {
          input: "nums = [-3, 2, 1], k = 6",
          output: "0",
          explanation:
            "Every contiguous subarray has sum in `[-3, 3]`, so none equals 6; output is 0.",
        },
        {
          input: "nums = [-1, 1, 1], k = 1",
          output: "3",
          explanation:
            "The entire array `[-1, 1, 1]` sums to `1` and has length 3.",
        },
      ],
      starterSignatureNote:
        "C++: `int longestSubarray(vector<int> &nums, int k)` | Java: `public int longestSubarray(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All Subarrays Nested Sum Scan",
      intuition: {
        thinking:
          "A contiguous subarray is uniquely determined by its start index `i` and end index `j >= i`. If we fix `i` and extend `j` rightward while accumulating the running sum, we inspect every possible subarray in `nums`.",
        coreIdea:
          "Use an outer loop for start `i = 0 .. n-1` and an inner loop for end `j = i .. n-1`, maintaining a 64-bit `sum` of `nums[i..j]`. Whenever `sum == k`, update `maxLen = max(maxLen, j - i + 1)`.",
        whyItWorks:
          "Every contiguous subarray `[i..j]` is enumerated exhaustively and checked against `k`, and using 64-bit summation prevents overflow when `nums[i]` values sum past 32-bit `int`.",
      },
      visual: {
        title: "Brute Force Subarray Scan on nums = [10, 5, 2, 7, 1, 9], k = 15",
        caption:
          "Each start index i extends j rightward to evaluate all n(n+1)/2 contiguous subarrays.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (starts at 10)",
              statusNote: "j=1 -> [10, 5] sum=15 (len 2); further j exceed 15",
              cells: [
                { label: "10", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "2", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "9", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 1 (starts at 5)",
              statusNote: "j=4 -> [5, 2, 7, 1] sum=15 (len 4) -> best = 4",
              cells: [
                { label: "10", highlight: "dim" },
                { label: "5", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "9", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 2..5",
              statusNote: "Max sums from i=2..5 are 19 (overshoots 15), 17, 10, 9 -> best stays 4",
              cells: [
                { label: "[2,7,1,9]=19", highlight: "warn" },
                { label: "[7,1,9]=17", highlight: "warn" },
                { label: "best = 4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Start Pointer i",
            desc: "Fixes the left endpoint of the contiguous subarray.",
          },
          {
            label: "Running Accumulator sum",
            desc: "Uses 64-bit integer so cumulative sums up to 10^10 never overflow.",
          },
        ],
        walkthroughSteps: [
          "From i = 0, adding j = 1 gives sum = 15 for [10, 5], setting best = 2.",
          "From i = 1, accumulating through j = 4 yields [5, 2, 7, 1] with sum = 15, updating best = 4.",
          "Remaining start indices i = 2..5 produce no match equal to 15 (we cannot early-break in general because negatives can reduce later sums).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `maxLen = 0` and `n = nums.size()`.",
          "For `i = 0` to `n - 1`, set 64-bit `sum = 0`.",
          "For `j = i` to `n - 1`, add `nums[j]` to `sum`; if `sum == k`, set `maxLen = max(maxLen, j - i + 1)`.",
          "Return `maxLen`.",
        ],
        pseudocode: `function longestSubarrayBrute(nums, k):
    maxLen = 0
    for i = 0 to n - 1:
        sum = 0 (64-bit)
        for j = i to n - 1:
            sum = sum + nums[j]
            if sum == k:
                maxLen = max(maxLen, j - i + 1)
    return maxLen`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int longestSubarray(vector<int> &nums, int k) {
        int n = static_cast<int>(nums.size());
        int maxLen = 0;

        // Enumerate every start index i and extend right endpoint j
        for (int i = 0; i < n; ++i) {
            long long sum = 0; // 64-bit avoids overflow up to 10^5 * 10^5 = 10^10
            for (int j = i; j < n; ++j) {
                sum += nums[j];
                if (sum == k) {
                    maxLen = max(maxLen, j - i + 1);
                }
            }
        }
        return maxLen;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestSubarray(int[] nums, int k) {
        int n = nums.length;
        int maxLen = 0;

        // Enumerate every start index i and extend right endpoint j
        for (int i = 0; i < n; i++) {
            long sum = 0; // 64-bit avoids overflow up to 10^5 * 10^5 = 10^10
            for (int j = i; j < n; j++) {
                sum += nums[j];
                if (sum == k) {
                    maxLen = Math.max(maxLen, j - i + 1);
                }
            }
        }
        return maxLen;
    }
}`,
        lineByLineNotes: [
          "We intentionally do NOT break when `sum > k` because `nums` can contain negative numbers that pull `sum` back down to `k` later.",
          "Using `long long` / `long` for `sum` prevents signed 32-bit overflow since `10^5 * 10^5 = 10^10 > 2^31 - 1`.",
        ],
        equivalenceNote:
          "Both C++ and Java implementations run the exact same `O(N^2)` nested enumeration with 64-bit accumulators.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Inspects all `N(N + 1) / 2` contiguous pairs `(i, j)` in constant work per pair.",
        spaceExplanation:
          "Uses only scalar index and accumulator variables.",
      },
    },
    optimized: {
      label: "Prefix Sum + Earliest-Index Hash Map",
      intuition: {
        thinking:
          "Since `nums` contains negatives and zeros, a sliding window cannot shrink deterministically. Instead, look at prefix sums: a subarray `(j, i]` sums to `k` iff `prefixSum[i] - prefixSum[j] == k`, meaning `prefixSum[j] == prefixSum[i] - k`. To maximize subarray length `i - j`, we only ever need the EARLIEST index `j` where `prefixSum[i] - k` appeared!",
        bruteForceBottleneck:
          "Re-summing `nums[i..j]` for every pair `(i, j)` repeats prefix work `O(N^2)` times.",
        coreIdea:
          "Sweep `i = 0..n-1` accumulating 64-bit `prefixSum`. Check whether `prefixSum - k` already exists in a hash map `firstIndex`; if so, `i - firstIndex[prefixSum - k]` is a valid subarray length. Insert `prefixSum -> i` into `firstIndex` ONLY if `prefixSum` is not yet stored (preserving the leftmost index, initialized with `firstIndex[0] = -1`).",
        eliminatedWork:
          "Eliminates the inner loop over `j` by looking up the complementary prefix sum in `O(1)` expected time.",
        techniqueUsed: "Prefix Sum Precomputation + Earliest-Occurrence Hash Map",
        whyItWorks:
          "With zeros and negatives, the same prefix sum can recur multiple times. Never overwriting an existing key in `firstIndex` guarantees `firstIndex[target]` always points to the smallest index `j`, maximizing `i - j`. Seeding `firstIndex[0] = -1` covers subarrays starting at index `0` cleanly.",
        comparisonWithBruteForce:
          "Drops runtime from `O(N^2)` to `O(N)` expected time using `O(N)` hash map space—and unlike two pointers, works seamlessly with negatives and zeros. (Note: if an input is guaranteed positive-only, two pointers achieves `O(N)` time in `O(1)` space.)",
      },
      visual: {
        title: "Prefix Sum Hash Map Trace on nums = [10, 5, 2, 7, 1, 9], k = 15",
        caption:
          "Seed map = {0: -1}. At each index i, look up prefixSum - 15 and record only first occurrences.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init & i = 0 (val=10)",
              statusNote: "pref=10, need 10-15=-5 (miss) -> store {10: 0}",
              cells: [
                { label: "0:-1", highlight: "dim" },
                { label: "10:0", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 1 (val=5)",
              statusNote: "pref=15, need 15-15=0 -> hit at -1! len=1-(-1)=2, best=2; store {15: 1}",
              cells: [
                { label: "0:-1 (hit!)", highlight: "success" },
                { label: "10:0", highlight: "dim" },
                { label: "15:1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 2, 3 (vals=2, 7)",
              statusNote: "i=2 pref=17 (need 2: miss); i=3 pref=24 (need 9: miss) -> store {17:2, 24:3}",
              cells: [
                { label: "17:2", highlight: "accent" },
                { label: "24:3", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 4 (val=1)",
              statusNote: "pref=25, need 25-15=10 -> hit at 0! len=4-0=4 -> best = 4",
              cells: [
                { label: "10:0 (hit!)", highlight: "success" },
                { label: "subarray [5,2,7,1]", highlight: "success" },
                { label: "best = 4", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 5 (val=9)",
              statusNote: "pref=34, need 34-15=19 (miss) -> final best = 4",
              cells: [
                { label: "34:5", highlight: "dim" },
                { label: "Final Answer = 4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "firstIndex[0] = -1 Seed",
            desc: "Allows subarrays starting at index 0 (where prefixSum == k) to evaluate length i - (-1) = i + 1.",
          },
          {
            label: "First-Seen Guard",
            desc: "Only inserts prefixSum if absent so zero-sum prefixes never overwrite an earlier, longer index.",
          },
        ],
        walkthroughSteps: [
          "At i = 1, prefixSum reaches 15; lookup(15 - 15 = 0) finds -1, yielding length 2 for [10, 5].",
          "At i = 4, prefixSum reaches 25; lookup(25 - 15 = 10) finds index 0, yielding [5, 2, 7, 1] of length 4 - 0 = 4.",
          "Index 5 gives prefixSum = 34 (needs 19, absent), finishing with maximum length 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize 64-bit `prefixSum = 0`, `maxLen = 0`, and hash map `firstIndex` with `firstIndex[0] = -1`.",
          "Loop `i` from `0` to `n - 1`: add `nums[i]` to `prefixSum`.",
          "Compute `need = prefixSum - k`; if `need` exists in `firstIndex`, update `maxLen = max(maxLen, i - firstIndex[need])`.",
          "If `prefixSum` is not yet in `firstIndex`, insert `firstIndex[prefixSum] = i`.",
          "Return `maxLen`.",
        ],
        pseudocode: `function longestSubarray(nums, k):
    firstIndex = { 0: -1 }
    prefixSum = 0 (64-bit)
    maxLen = 0
    for i = 0 to n - 1:
        prefixSum = prefixSum + nums[i]
        need = prefixSum - k
        if need in firstIndex:
            maxLen = max(maxLen, i - firstIndex[need])
        if prefixSum not in firstIndex:
            firstIndex[prefixSum] = i
    return maxLen`,
      },
      code: {
        cpp: `#include <algorithm>
#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    int longestSubarray(vector<int> &nums, int k) {
        unordered_map<long long, int> firstIndex;
        firstIndex[0] = -1; // Handles subarrays starting at index 0

        long long prefixSum = 0;
        int maxLen = 0;

        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            prefixSum += nums[i];
            long long need = prefixSum - static_cast<long long>(k);

            auto it = firstIndex.find(need);
            if (it != firstIndex.end()) {
                maxLen = max(maxLen, i - it->second);
            }

            // Preserve the earliest index so future subarrays are as long as possible
            if (firstIndex.find(prefixSum) == firstIndex.end()) {
                firstIndex[prefixSum] = i;
            }
        }
        return maxLen;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int longestSubarray(int[] nums, int k) {
        HashMap<Long, Integer> firstIndex = new HashMap<>();
        firstIndex.put(0L, -1); // Handles subarrays starting at index 0

        long prefixSum = 0;
        int maxLen = 0;

        for (int i = 0; i < nums.length; i++) {
            prefixSum += nums[i];
            long need = prefixSum - k;

            Integer prevIdx = firstIndex.get(need);
            if (prevIdx != null) {
                maxLen = Math.max(maxLen, i - prevIdx);
            }

            // Preserve the earliest index so future subarrays are as long as possible
            firstIndex.putIfAbsent(prefixSum, i);
        }
        return maxLen;
    }
}`,
        lineByLineNotes: [
          "Seeding `firstIndex[0] = -1` guarantees that if `prefixSum == 0` appears again later, `putIfAbsent` / `find == end` preserves `-1` rather than shrinking future lengths.",
          "Using `long long` / `Long` keys prevents key wraparound when cumulative sums reach `+-10^10`.",
        ],
        equivalenceNote:
          "Both C++ (`unordered_map<long long, int>`) and Java (`HashMap<Long, Integer>`) seed `0 -> -1`, query `prefixSum - k`, and store only the earliest occurrence of each prefix sum.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Performs one linear pass of `N` elements with `O(1)` expected hash map lookups and insertions per index.",
        spaceExplanation:
          "Stores at most `N + 1` distinct prefix sums in the hash map.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested start/end enumeration summing each subarray",
          optimized: "Prefix sum + earliest-index hash map",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)` expected",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary",
          optimized: "`O(N)` for prefix-index hash map",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero extra memory and trivial logic",
          optimized: "Handles negatives, zeros, and positives in linear time",
        },
        {
          parameter: "Limitations",
          bruteForce: "TLE at `N = 10^5`",
          optimized: "Consumes `O(N)` memory; unnecessary if array is guaranteed positive-only",
        },
      ],
      preferableReason:
        "Because `nums[i]` can be negative (`-10^5 <= nums[i] <= 10^5`), the prefix-sum hash map is the fastest possible general `O(N)` solution.",
      tradeoffNote:
        "If a follow-up restricts `nums[i] > 0` (or `>= 0`), a sliding window / two-pointer scan achieves `O(N)` time in `O(1)` space; once negative values are allowed, prefix monotonicity breaks and the `O(N)` hash map is required.",
    },
    takeaways: {
      keyConcept:
        "Track only the FIRST index where each 64-bit prefix sum appears so `i - firstIndex[prefixSum - k]` maximizes subarray length even with zeros and negatives.",
      algorithmicPattern: "Prefix Sum + Earliest-Index Hash Map",
      commonMistakes: [
        "Overwriting `firstIndex[prefixSum] = i` unconditionally, which shortens future matches when zeros or cancelling negatives repeat a prefix sum.",
        "Using two-pointer sliding window when negative numbers are allowed—shrinking on `sum > k` can skip valid longer subarrays containing negative elements ahead.",
        "Using 32-bit `int` for `prefixSum` when `N = 10^5` and `|nums[i]| <= 10^5` (`10^10` overflows `int`).",
      ],
      edgeCases: [
        "Entire array sums to `k`, e.g. `[-1, 1, 1], k = 1`, requiring `firstIndex[0] = -1`.",
        "Arrays with zeros `[2, 0, 0, 3], k = 3` where not overwriting earlier prefix sums yields length 3 (`[0, 0, 3]`) rather than 1.",
        "No matching subarray exists -> return `0`.",
      ],
      interviewTips: [
        "Immediately ask whether `nums[i]` can be negative or zero: positives-only -> Two Pointers `O(1)` space; negatives allowed -> Hash Map `O(N)` space.",
        "Walk through `[2, 0, 0, 3], k = 3` to prove why `putIfAbsent` is essential.",
      ],
      relatedProblemIds: [
        "largest-subarray-with-sum-0",
        "count-subarrays-with-given-sum",
        "count-subarrays-with-given-xor-k",
      ],
    },
  },
  {
    id: "largest-subarray-with-sum-0",
    sequenceNumber: 102,
    moduleOrder: 4,
    moduleSlug: "hashing",
    moduleTitle: "Hashing",
    topicId: "hashing--faqs",
    topicTitle: "FAQs",
    title: "Largest Subarray with Sum 0",
    difficulty: "Core",
    topicTags: ["Hashing", "Arrays"],
    patternTags: ["Prefix / Precomputation"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/largest-subarray-with-sum-0",
      leetcodeUrl:
        "https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/largest-subarray-with-sum-0",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an integer array `arr` of size `n` containing positive, negative, and zero elements, find and return the length of the longest contiguous subarray whose sum equals `0`. If no subarray sums to `0`, return `0`.",
      inputFormat:
        "An integer array `arr` of size `n`.",
      outputFormat:
        "Return an integer giving the length of the longest contiguous zero-sum subarray, or `0` if none exists.",
      constraints: [
        "1 <= arr.length <= 10^6",
        "-10^3 <= arr[i] <= 10^3",
      ],
      examples: [
        {
          input: "arr = [15, -2, 2, -8, 1, 7, 10, 23]",
          output: "5",
          explanation:
            "The subarray `[-2, 2, -8, 1, 7]` sums to `0` (`-2 + 2 - 8 + 1 + 7 = 0`) and has length 5, which is the longest zero-sum subarray.",
        },
        {
          input: "arr = [2, 10, 4]",
          output: "0",
          explanation:
            "All elements are strictly positive so no contiguous subarray can sum to 0.",
        },
        {
          input: "arr = [0, 0, 0, 0]",
          output: "4",
          explanation:
            "Every subarray sums to 0; the entire array of length 4 is the longest.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxLen(vector<int>& arr)` | Java: `public int maxLen(int[] arr)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Exhaustive Pairwise Subarray Sum Check",
      intuition: {
        thinking:
          "How can we guarantee we don't miss any zero-sum subarray without using extra memory? Test every `(i, j)` pair directly by summing `arr[i..j]` incrementally.",
        coreIdea:
          "Fix each starting index `i = 0 .. n-1`, accumulate `sum += arr[j]` as `j` scans from `i` to `n-1`, and update `best = max(best, j - i + 1)` whenever `sum == 0`.",
        whyItWorks:
          "Since every subarray has a unique `(i, j)` boundary pair, scanning all pairs checks every possible zero-sum candidate.",
      },
      visual: {
        title: "Brute Force Trace on arr = [15, -2, 2, -8, 1, 7, 10, 23]",
        caption:
          "Inner loop tests every subarray starting at i; only i = 1 hits sum = 0 with maximum length 5.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (start at 15)",
              statusNote: "Sums: 15, 13, 15, 7, 8, 15, 25, 48 -> never 0",
              cells: [
                { label: "15", highlight: "dim" },
                { label: "-2", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "-8", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "10", highlight: "dim" },
                { label: "23", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 1 (start at -2)",
              statusNote: "j=2: [-2,2]=0 (len 2); j=5: [-2,2,-8,1,7]=0 (len 5) -> best=5",
              cells: [
                { label: "15", highlight: "dim" },
                { label: "-2", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "-8", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "10", highlight: "dim" },
                { label: "23", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 2..7",
              statusNote: "Only shorter match [-8,1,7] (i=3..5, len 3) -> best remains 5",
              cells: [
                { label: "[-8,1,7] len=3", highlight: "warn" },
                { label: "Final best = 5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Nested Endpoint Loops",
            desc: "Tests all O(N^2) contiguous windows [i..j] without preprocessing.",
          },
          {
            label: "Zero-Sum Check (sum == 0)",
            desc: "Tracks j - i + 1 whenever positive and negative values cancel out completely.",
          },
        ],
        walkthroughSteps: [
          "Starting at index 0 stays positive throughout (minimum sum is 7), finding no zero-sum subarray.",
          "Starting at index 1 finds length 2 at j = 2 ([-2, 2]) and length 5 at j = 5 ([-2, 2, -8, 1, 7]).",
          "Starting at index 3 finds length 3 ([-8, 1, 7]), leaving the maximum at 5.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = 0` and `n = arr.size()`.",
          "For `i = 0` to `n - 1`, initialize 64-bit `sum = 0`.",
          "For `j = i` to `n - 1`, add `arr[j]` to `sum`; if `sum == 0`, set `best = max(best, j - i + 1)`.",
          "Return `best`.",
        ],
        pseudocode: `function maxLenBrute(arr):
    best = 0
    for i = 0 to n - 1:
        sum = 0
        for j = i to n - 1:
            sum = sum + arr[j]
            if sum == 0:
                best = max(best, j - i + 1)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxLen(vector<int>& arr) {
        int n = static_cast<int>(arr.size());
        int best = 0;

        // Check every contiguous subarray [i..j] for sum == 0
        for (int i = 0; i < n; ++i) {
            long long sum = 0;
            for (int j = i; j < n; ++j) {
                sum += arr[j];
                if (sum == 0) {
                    best = max(best, j - i + 1);
                }
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxLen(int[] arr) {
        int n = arr.length;
        int best = 0;

        // Check every contiguous subarray [i..j] for sum == 0
        for (int i = 0; i < n; i++) {
            long sum = 0;
            for (int j = i; j < n; j++) {
                sum += arr[j];
                if (sum == 0) {
                    best = Math.max(best, j - i + 1);
                }
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Each outer step resets `sum = 0` and re-accumulates from `i` to `n - 1`.",
          "At `n <= 10^6`, `N^2 / 2 ~ 5 * 10^11` operations far exceeds a 1-second judge time limit.",
        ],
        equivalenceNote:
          "Both C++ and Java solutions evaluate identical `(i, j)` pairs using 64-bit sums.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Nested loops execute `N(N + 1)/2` iterations with constant work per step.",
        spaceExplanation:
          "Only constant scalar variables are maintained.",
      },
    },
    optimized: {
      label: "Repeated Prefix Sum Hash Map",
      intuition: {
        thinking:
          "If the prefix sum up to index `j` equals `S`, and later at index `i > j` the prefix sum equals `S` again, what happened in between? Every element added from `j + 1` through `i` summed to `0`!",
        bruteForceBottleneck:
          "Enumerating all `(i, j)` pairs takes `O(N^2)` time, which times out completely when `N = 10^6`.",
        coreIdea:
          "Initialize a hash map `firstIdx` with `firstIdx[0] = -1`. Maintain running `prefixSum` as `i` moves left-to-right: if `prefixSum` already exists in `firstIdx`, update `best = max(best, i - firstIdx[prefixSum])`; otherwise store `firstIdx[prefixSum] = i`.",
        eliminatedWork:
          "Replaces the inner `O(N)` loop with a single `O(1)` hash-map lookup per index.",
        techniqueUsed: "Prefix Sum Equality + First-Index Retention",
        whyItWorks:
          "Zero-sum subarrays correspond 1-to-1 with repeated prefix sums (including repeated `0` relative to index `-1`). Keeping only the earliest index for each prefix sum maximizes `i - firstIdx[prefixSum]`.",
        comparisonWithBruteForce:
          "Shrinks time from `O(N^2)` (`~5*10^11` ops for `N=10^6`) to `O(N)` expected time using `O(N)` extra map space.",
      },
      visual: {
        title: "Repeated Prefix Sum Trace on arr = [15, -2, 2, -8, 1, 7, 10, 23]",
        caption:
          "Seed firstIdx = {0: -1}. Prefix sum 15 repeats at index 5 after first appearing at index 0, giving length 5 - 0 = 5.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (arr[0]=15)",
              statusNote: "pref=15 -> not seen -> store {0:-1, 15:0}",
              cells: [
                { label: "0:-1", highlight: "dim" },
                { label: "15:0", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 1 (arr[1]=-2)",
              statusNote: "pref=13 -> not seen -> store {13:1}",
              cells: [
                { label: "15:0", highlight: "dim" },
                { label: "13:1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 2 (arr[2]=2)",
              statusNote: "pref=15 -> REPEAT of 15:0! len = 2 - 0 = 2 -> best = 2",
              cells: [
                { label: "15:0 (hit!)", highlight: "success" },
                { label: "len = 2", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 3, 4 (vals=-8, 1)",
              statusNote: "pref=7 ({7:3}), then pref=8 ({8:4})",
              cells: [
                { label: "7:3", highlight: "accent" },
                { label: "8:4", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 5 (arr[5]=7)",
              statusNote: "pref=15 -> REPEAT of 15:0! len = 5 - 0 = 5 -> best = 5",
              cells: [
                { label: "15:0 (hit!)", highlight: "success" },
                { label: "[-2,2,-8,1,7]", highlight: "success" },
                { label: "best = 5", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 6, 7 (vals=10, 23)",
              statusNote: "pref=25, 48 (all new) -> final answer = 5",
              cells: [
                { label: "25:6", highlight: "dim" },
                { label: "48:7", highlight: "dim" },
                { label: "Final = 5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Prefix Repeat Rule",
            desc: "pref[i] == pref[j] implies subarray [j+1 .. i] sums to 0 with length i - j.",
          },
          {
            label: "Earliest Index Preservation",
            desc: "When 15 repeats at indices 2 and 5, keeping 15 -> 0 ensures length 5 - 0 = 5 instead of 5 - 2 = 3.",
          },
        ],
        walkthroughSteps: [
          "Index 0 records prefixSum 15 at index 0.",
          "Index 2 hits 15 again -> subarray [1..2] = [-2, 2] of length 2; index 0 is NOT overwritten.",
          "Index 5 hits 15 a third time -> subarray [1..5] = [-2, 2, -8, 1, 7] of length 5 - 0 = 5.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize hash map `firstIdx` with `firstIdx[0] = -1`, `prefixSum = 0`, and `best = 0`.",
          "Iterate `i = 0 .. n - 1`: add `arr[i]` to `prefixSum`.",
          "If `prefixSum` is in `firstIdx`, update `best = max(best, i - firstIdx[prefixSum])`.",
          "Else insert `firstIdx[prefixSum] = i`.",
          "Return `best`.",
        ],
        pseudocode: `function maxLen(arr):
    firstIdx = { 0: -1 }
    prefixSum = 0
    best = 0
    for i = 0 to n - 1:
        prefixSum = prefixSum + arr[i]
        if prefixSum in firstIdx:
            best = max(best, i - firstIdx[prefixSum])
        else:
            firstIdx[prefixSum] = i
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    int maxLen(vector<int>& arr) {
        unordered_map<long long, int> firstIdx;
        firstIdx[0] = -1; // Enables full-prefix zero-sum subarrays starting at index 0

        long long prefixSum = 0;
        int best = 0;

        for (int i = 0; i < static_cast<int>(arr.size()); ++i) {
            prefixSum += arr[i];
            auto it = firstIdx.find(prefixSum);
            if (it != firstIdx.end()) {
                best = max(best, i - it->second);
            } else {
                // Only record the earliest index for this prefix sum
                firstIdx[prefixSum] = i;
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxLen(int[] arr) {
        HashMap<Long, Integer> firstIdx = new HashMap<>();
        firstIdx.put(0L, -1); // Enables full-prefix zero-sum subarrays starting at index 0

        long prefixSum = 0;
        int best = 0;

        for (int i = 0; i < arr.length; i++) {
            prefixSum += arr[i];
            Integer prev = firstIdx.get(prefixSum);
            if (prev != null) {
                best = Math.max(best, i - prev);
            } else {
                // Only record the earliest index for this prefix sum
                firstIdx.put(prefixSum, i);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Note how clean `if (found) update best; else insert;` is when `k == 0`: unlike general `k`, the lookup key and insertion key are the exact same `prefixSum`!",
          "Because `0` is seeded at `-1`, an input like `[0, 0, 0, 0]` hits `firstIdx[0] = -1` at `i = 3`, returning `3 - (-1) = 4` without ever overwriting `-1`.",
        ],
        equivalenceNote:
          "Both C++ (`unordered_map<long long, int>`) and Java (`HashMap<Long, Integer>`) mirror the exact same lookup-or-insert logic.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Single pass over `N` elements with `O(1)` expected hash lookup/insert per step.",
        spaceExplanation:
          "Stores at most `N + 1` prefix sum entries in the hash map.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Check all `(i, j)` subarrays with nested loops",
          optimized: "Prefix sum earliest-index hash map (`k = 0` specialization)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)` expected",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary",
          optimized: "`O(N)` auxiliary for prefix hash map",
        },
        {
          parameter: "Advantages",
          bruteForce: "No heap allocation",
          optimized: "Easily passes `n <= 10^6` constraint in a single linear pass",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails completely for `n = 10^6`",
          optimized: "Requires `O(N)` memory; `unordered_map` may need reserving for anti-hash inputs",
        },
      ],
      preferableReason:
        "With `arr.length <= 10^6`, only an `O(N)` single-pass hash map algorithm satisfies standard time limits.",
      tradeoffNote:
        "This problem is the `k = 0` special case of Longest Subarray with Sum K; using `O(N)` hash space unlocks linear time without sorting or sacrificing negative-number support.",
    },
    takeaways: {
      keyConcept:
        "Whenever a running prefix sum repeats a value seen at index `j`, the subarray `(j, i]` sums to zero; retain only the earliest `j` to maximize length.",
      algorithmicPattern: "Prefix Sum Repeat Detection",
      commonMistakes: [
        "Updating `firstIdx[prefixSum] = i` when the prefix sum is already present—that throws away longer earlier matches.",
        "Forgetting to seed `firstIdx[0] = -1`, which misses zero-sum prefixes starting at index `0` like `[1, -1]`.",
      ],
      edgeCases: [
        "All zeros `[0, 0, 0, 0]` -> must return `4`.",
        "Single `0` element `[0]` -> must return `1`.",
        "Strictly positive or strictly negative array -> must return `0`.",
      ],
      interviewTips: [
        "Notice `k = 0` lets you combine the lookup and insert into a clean `if (seen) update; else put;` branch.",
        "Mention `longest-subarray-with-sum-k` as the immediate generalization when target is an arbitrary `k`.",
      ],
      relatedProblemIds: [
        "longest-subarray-with-sum-k",
        "count-subarrays-with-given-sum",
        "count-subarrays-with-given-xor-k",
      ],
    },
  },
  {
    id: "count-subarrays-with-given-sum",
    sequenceNumber: 103,
    moduleOrder: 4,
    moduleSlug: "hashing",
    moduleTitle: "Hashing",
    topicId: "hashing--faqs",
    topicTitle: "FAQs",
    title: "Count subarrays with given sum",
    difficulty: "Core",
    topicTags: ["Hashing", "Arrays"],
    patternTags: ["Prefix / Precomputation"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/count-subarrays-with-given-sum",
      leetcodeUrl:
        "https://leetcode.com/problems/subarray-sum-equals-k/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/count-subarrays-with-given-sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` and an integer `k`, count and return the total number of contiguous subarrays whose elements sum to `k`.",
      inputFormat:
        "An integer array `nums` of length `n` and an integer target `k`.",
      outputFormat:
        "Return an integer equal to the total count of contiguous subarrays with sum `k`.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-1000 <= nums[i] <= 1000",
        "-10^7 <= k <= 10^7",
      ],
      examples: [
        {
          input: "nums = [1, 1, 1], k = 2",
          output: "2",
          explanation:
            "Two contiguous subarrays sum to 2: `[1, 1]` at indices `[0..1]` and `[1, 1]` at indices `[1..2]`.",
        },
        {
          input: "nums = [1, 2, 3], k = 3",
          output: "2",
          explanation:
            "Subarrays `[1, 2]` (indices `0..1`) and `[3]` (index `2`) each sum to 3.",
        },
        {
          input: "nums = [3, 1, 2, 4], k = 6",
          output: "2",
          explanation:
            "Subarrays `[3, 1, 2]` (indices `0..2`) and `[2, 4]` (indices `2..3`) both sum to 6.",
        },
      ],
      starterSignatureNote:
        "C++: `int subarraySum(vector<int> &nums, int k)` | Java: `public int subarraySum(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All Subarrays Running-Sum Enumeration",
      intuition: {
        thinking:
          "How do we count every subarray with sum `k` without missing overlapping or zero-containing windows? Enumerate every `(i, j)` pair and increment a counter whenever `sum(nums[i..j]) == k`.",
        coreIdea:
          "For every start index `i = 0 .. n-1`, expand `j = i .. n-1`, add `nums[j]` into `sum`, and increment `count` every time `sum == k`.",
        whyItWorks:
          "Every distinct contiguous index range `[i..j]` is visited once and tested directly against `k`.",
      },
      visual: {
        title: "Brute Force Pair Enumeration on nums = [1, 1, 1], k = 2",
        caption:
          "Each pair [i..j] is summed explicitly; matches at [0..1] and [1..2] increment count to 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0: j = 0, 1, 2",
              statusNote: "[0..0]=1, [0..1]=2 (MATCH count=1), [0..2]=3",
              cells: [
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 1: j = 1, 2",
              statusNote: "[1..1]=1, [1..2]=2 (MATCH count=2)",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 2: j = 2",
              statusNote: "[2..2]=1 -> Total count = 2",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "count = 2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Start/End Nested Loops",
            desc: "Inspects all N(N+1)/2 index pairs without hashing.",
          },
          {
            label: "Match Counter",
            desc: "Does not stop when sum == k because subsequent negatives/zeros could reach k again.",
          },
        ],
        walkthroughSteps: [
          "Starting at i = 0 matches [0..1] = 2 (count = 1), then overshoots to 3 at j = 2.",
          "Starting at i = 1 matches [1..2] = 2 (count = 2).",
          "Starting at i = 2 gives sum = 1, returning total count = 2.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `count = 0` and `n = nums.size()`.",
          "For `i = 0` to `n - 1`, set `sum = 0`.",
          "For `j = i` to `n - 1`, add `nums[j]` to `sum`; if `sum == k`, increment `count`.",
          "Return `count`.",
        ],
        pseudocode: `function subarraySumBrute(nums, k):
    count = 0
    for i = 0 to n - 1:
        sum = 0
        for j = i to n - 1:
            sum = sum + nums[j]
            if sum == k:
                count = count + 1
    return count`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int subarraySum(vector<int> &nums, int k) {
        int n = static_cast<int>(nums.size());
        int count = 0;

        // Enumerate all contiguous subarrays [i..j]
        for (int i = 0; i < n; ++i) {
            long long sum = 0;
            for (int j = i; j < n; ++j) {
                sum += nums[j];
                if (sum == k) {
                    count++;
                }
            }
        }
        return count;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int subarraySum(int[] nums, int k) {
        int n = nums.length;
        int count = 0;

        // Enumerate all contiguous subarrays [i..j]
        for (int i = 0; i < n; i++) {
            long sum = 0;
            for (int j = i; j < n; j++) {
                sum += nums[j];
                if (sum == k) {
                    count++;
                }
            }
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "Unlike the longest-subarray variant, here we count EVERY index `j` where `sum == k`, never early-exiting.",
          "`O(N^2)` nested scans hit `~5 * 10^9` steps at `N = 10^5`.",
        ],
        equivalenceNote:
          "Both C++ and Java implementations run identical nested loops and increment `count` on exact matches.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Enumerates all `N(N + 1)/2` subarrays with constant work per pair.",
        spaceExplanation:
          "Requires only scalar loop and sum variables.",
      },
    },
    optimized: {
      label: "Prefix Sum + Frequency Hash Map",
      intuition: {
        thinking:
          "In Longest Subarray with Sum K we stored the earliest index of each prefix sum. Here we want the TOTAL COUNT of subarrays ending at `i` whose sum is `k`—which equals how many times `prefixSum - k` has occurred BEFORE index `i`!",
        bruteForceBottleneck:
          "Re-scanning earlier start positions `i` takes `O(N^2)` time overall.",
        coreIdea:
          "Maintain a frequency map `freq` seeded with `freq[0] = 1`. At each index `i`, update `prefixSum += nums[i]`, add `freq[prefixSum - k]` (if present) to `count`, and then increment `freq[prefixSum]++`.",
        eliminatedWork:
          "Replaces iterating over all earlier starting indices with a single `O(1)` frequency lookup of `prefixSum - k`.",
        techniqueUsed: "Prefix Sum + Frequency Counting Hash Map",
        whyItWorks:
          "Every prior prefix index `p < i` with `prefix[p] == prefix[i] - k` produces a distinct valid subarray `(p, i]` summing to `k`. Counting frequencies instead of storing a single index adds all valid start positions simultaneously—including multiple zeros or cancelling negatives. Updating `freq[prefixSum]` AFTER querying avoids counting empty subarrays when `k == 0`.",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N^2)` to `O(N)` expected time using `O(N)` hash map space.",
      },
      visual: {
        title: "Prefix Sum Frequency Map on nums = [1, 1, 1], k = 2",
        caption:
          "Seed freq = {0: 1}. Each step queries freq[prefixSum - 2] before incrementing freq[prefixSum].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init",
              statusNote: "freq = {0: 1}, prefixSum = 0, count = 0",
              cells: [
                { label: "0:1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 0 (nums[0]=1)",
              statusNote: "pref=1, need 1-2=-1 (freq=0) -> add 0, then freq[1]=1",
              cells: [
                { label: "0:1", highlight: "dim" },
                { label: "1:1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 1 (nums[1]=1)",
              statusNote: "pref=2, need 2-2=0 (freq=1!) -> count += 1 (1), then freq[2]=1",
              cells: [
                { label: "0:1 (hit!)", highlight: "success" },
                { label: "1:1", highlight: "dim" },
                { label: "2:1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 2 (nums[2]=1)",
              statusNote: "pref=3, need 3-2=1 (freq=1!) -> count += 1 (2), then freq[3]=1",
              cells: [
                { label: "1:1 (hit!)", highlight: "success" },
                { label: "3:1", highlight: "accent" },
                { label: "Total count = 2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "freq[0] = 1 Seed",
            desc: "Represents the empty prefix before index 0 so full-prefix matches (pref == k) count as 1.",
          },
          {
            label: "Query-Before-Insert Order",
            desc: "Ensures k = 0 never counts the current prefix against itself (an empty subarray).",
          },
        ],
        walkthroughSteps: [
          "At i = 0, prefixSum = 1 and need = -1 is absent; freq becomes {0:1, 1:1}.",
          "At i = 1, prefixSum = 2 queries freq[0] = 1, counting [1, 1] at [0..1].",
          "At i = 2, prefixSum = 3 queries freq[1] = 1, counting [1, 1] at [1..2] for total 2.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize frequency map `freq` with `freq[0] = 1`, `prefixSum = 0`, and `count = 0`.",
          "For each element `x` in `nums`, add `x` to `prefixSum`.",
          "Look up `prefixSum - k` in `freq`; if present, add its stored frequency to `count`.",
          "Increment `freq[prefixSum]` by `1`.",
          "Return `count`.",
        ],
        pseudocode: `function subarraySum(nums, k):
    freq = { 0: 1 }
    prefixSum = 0
    count = 0
    for each x in nums:
        prefixSum = prefixSum + x
        if (prefixSum - k) in freq:
            count = count + freq[prefixSum - k]
        freq[prefixSum] = freq.getOrDefault(prefixSum, 0) + 1
    return count`,
      },
      code: {
        cpp: `#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    int subarraySum(vector<int> &nums, int k) {
        unordered_map<long long, int> freq;
        freq[0] = 1; // One empty prefix of sum 0 before index 0

        long long prefixSum = 0;
        int count = 0;

        for (int num : nums) {
            prefixSum += num;
            long long need = prefixSum - static_cast<long long>(k);

            // Query prior prefix sums BEFORE inserting current prefixSum
            auto it = freq.find(need);
            if (it != freq.end()) {
                count += it->second;
            }
            freq[prefixSum]++;
        }
        return count;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int subarraySum(int[] nums, int k) {
        HashMap<Long, Integer> freq = new HashMap<>();
        freq.put(0L, 1); // One empty prefix of sum 0 before index 0

        long prefixSum = 0;
        int count = 0;

        for (int num : nums) {
            prefixSum += num;
            long need = prefixSum - k;

            // Query prior prefix sums BEFORE inserting current prefixSum
            count += freq.getOrDefault(need, 0);
            freq.put(prefixSum, freq.getOrDefault(prefixSum, 0) + 1);
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "Using `.find(need)` in C++ avoids inserting spurious zero-count entries for missing keys into `unordered_map`.",
          "Querying `need` before `freq[prefixSum]++` is mandatory when `k == 0`: otherwise `prefixSum - 0 == prefixSum` would falsely count an empty subarray at every index.",
        ],
        equivalenceNote:
          "Both C++ and Java accumulate 64-bit prefix sums, add prior frequencies of `prefixSum - k`, and then record `prefixSum`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Single pass over `N` elements with `O(1)` expected hash lookup and increment per element.",
        spaceExplanation:
          "At most `N + 1` distinct prefix sums are stored in the frequency map.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested start/end loops testing every subarray sum",
          optimized: "Prefix sum + frequency hash map (`freq[0] = 1`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)` expected",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary",
          optimized: "`O(N)` for frequency hash map",
        },
        {
          parameter: "Advantages",
          bruteForce: "No extra hash table memory",
          optimized: "Handles negatives, zeros, and multiple overlapping matches in `O(N)` time",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exceeds time limits for `N = 10^5`",
          optimized: "Uses `O(N)` auxiliary memory",
        },
      ],
      preferableReason:
        "The prefix-sum frequency map cuts runtime from `O(N^2)` down to `O(N)` expected time while natively supporting negative numbers and zeros.",
      tradeoffNote:
        "Notice the contrast with Longest Subarray with Sum K: maximizing length stores the FIRST index of each prefix sum, whereas counting subarrays stores the FREQUENCY of each prefix sum.",
    },
    takeaways: {
      keyConcept:
        "Store the frequency of every prefix sum seen so far; each occurrence of `prefixSum - k` marks a valid subarray ending at the current element.",
      algorithmicPattern: "Prefix Sum Frequency Hash Map",
      commonMistakes: [
        "Inserting `freq[prefixSum]++` BEFORE checking `freq[prefixSum - k]`—this breaks `k = 0` by counting empty subarrays.",
        "Forgetting `freq[0] = 1`, which misses every valid subarray starting at index `0`.",
        "Attempting a sliding window when `nums[i]` can be negative or zero.",
      ],
      edgeCases: [
        "`nums = [0, 0, 0], k = 0` -> must return `6` (`3 * 4 / 2` subarrays).",
        "Negative values producing multiple identical prefix sums, e.g., `[1, -1, 1, -1], k = 0` -> `4`.",
        "Single-element match `[5], k = 5` -> `1`.",
      ],
      interviewTips: [
        "Explicitly walk through `nums = [0, 0, 0], k = 0` to show why both `freq[0] = 1` and query-before-insert are essential.",
        "Contrast storing `firstIndex` (max length) vs `frequency` (total count) as the two classic prefix-sum map templates.",
      ],
      relatedProblemIds: [
        "longest-subarray-with-sum-k",
        "largest-subarray-with-sum-0",
        "count-subarrays-with-given-xor-k",
      ],
    },
  },
  {
    id: "count-subarrays-with-given-xor-k",
    sequenceNumber: 104,
    moduleOrder: 4,
    moduleSlug: "hashing",
    moduleTitle: "Hashing",
    topicId: "hashing--faqs",
    topicTitle: "FAQs",
    title: "Count subarrays with given xor K",
    difficulty: "Pro",
    topicTags: ["Hashing", "Bit Manipulation", "Arrays"],
    patternTags: ["Bitwise XOR"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/count-subarrays-with-given-xor-k",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/count-subarrays-with-a-given-xor-k",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an integer array `nums` and a target integer `k`, return the total number of contiguous subarrays whose bitwise XOR equals `k`.",
      inputFormat:
        "An integer array `nums` of length `n` and a positive integer `k`.",
      outputFormat:
        "Return an integer equal to the total number of contiguous subarrays with XOR equal to `k`.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "1 <= nums[i] <= 10^9",
        "1 <= k <= 10^9",
      ],
      examples: [
        {
          input: "nums = [4, 2, 2, 6, 4], k = 6",
          output: "4",
          explanation:
            "The 4 valid subarrays with XOR equal to 6 are `[4, 2]`, `[4, 2, 2, 6, 4]`, `[2, 2, 6]`, and `[6]`.",
        },
        {
          input: "nums = [5, 6, 7, 8, 9], k = 5",
          output: "2",
          explanation:
            "Only `[5]` (`5`) and `[5, 6, 7, 8, 9]` (`5^6^7^8^9 = 5`) have XOR equal to 5.",
        },
        {
          input: "nums = [5, 2, 9], k = 7",
          output: "1",
          explanation:
            "Subarray `[5, 2]` has `5 ^ 2 = 7`; no other subarray equals 7.",
        },
      ],
      starterSignatureNote:
        "C++: `int subarraysWithXorK(vector<int> &nums, int k)` | Java: `public int subarraysWithXorK(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All Subarrays Running-XOR Enumeration",
      intuition: {
        thinking:
          "Just like subarray sum, XOR accumulates sequentially from left to right. If we fix a starting index `i` and maintain `xr ^= nums[j]` as `j` moves right, we directly test every contiguous subarray's XOR against `k`.",
        coreIdea:
          "Use nested loops over `i = 0 .. n-1` and `j = i .. n-1`, computing `xr ^= nums[j]` incrementally and incrementing `count` whenever `xr == k`.",
        whyItWorks:
          "Every contiguous subarray `[i..j]` is checked once, and bitwise XOR never overflows 32-bit signed integers.",
      },
      visual: {
        title: "Brute Force XOR Trace on nums = [4, 2, 2, 6, 4], k = 6",
        caption:
          "Running XOR from each i finds 4 matches: [4,2], [4,2,2,6,4], [2,2,6], and [6].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (starts at 4)",
              statusNote: "j=1 -> 4^2=6 (HIT!), j=4 -> 4^2^2^6^4=6 (HIT!) -> count = 2",
              cells: [
                { label: "4", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "2", highlight: "accent" },
                { label: "6", highlight: "accent" },
                { label: "4", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 1 (starts at 2)",
              statusNote: "j=3 -> 2^2^6 = 6 (HIT!) -> count = 3",
              cells: [
                { label: "4", highlight: "dim" },
                { label: "2", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "6", highlight: "success" },
                { label: "4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 2, 3, 4",
              statusNote: "i=3, j=3 -> [6]=6 (HIT!) -> Total count = 4",
              cells: [
                { label: "[6] at idx 3", highlight: "success" },
                { label: "Total = 4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Nested Subarray Boundaries",
            desc: "Evaluates all N(N+1)/2 index windows [i..j].",
          },
          {
            label: "Running XOR xr",
            desc: "Updates in O(1) via xr ^= nums[j] without needing auxiliary storage.",
          },
        ],
        walkthroughSteps: [
          "From i = 0, [4, 2] gives 6 and the full array [4, 2, 2, 6, 4] cancels 2^2 and 4^4 to give 6 (count = 2).",
          "From i = 1, [2, 2, 6] gives 2^2^6 = 6 (count = 3).",
          "From i = 3, single element [6] gives 6 (count = 4).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `count = 0` and `n = nums.size()`.",
          "For `i = 0` to `n - 1`, initialize `xr = 0`.",
          "For `j = i` to `n - 1`, compute `xr ^= nums[j]`; if `xr == k`, increment `count`.",
          "Return `count`.",
        ],
        pseudocode: `function subarraysWithXorKBrute(nums, k):
    count = 0
    for i = 0 to n - 1:
        xr = 0
        for j = i to n - 1:
            xr = xr XOR nums[j]
            if xr == k:
                count = count + 1
    return count`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int subarraysWithXorK(vector<int> &nums, int k) {
        int n = static_cast<int>(nums.size());
        int count = 0;

        // Check every subarray [i..j] by running bitwise XOR
        for (int i = 0; i < n; ++i) {
            int xr = 0;
            for (int j = i; j < n; ++j) {
                xr ^= nums[j];
                if (xr == k) {
                    count++;
                }
            }
        }
        return count;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int subarraysWithXorK(int[] nums, int k) {
        int n = nums.length;
        int count = 0;

        // Check every subarray [i..j] by running bitwise XOR
        for (int i = 0; i < n; i++) {
            int xr = 0;
            for (int j = i; j < n; j++) {
                xr ^= nums[j];
                if (xr == k) {
                    count++;
                }
            }
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "Bitwise XOR operates strictly on 32-bit patterns and never overflows signed integers.",
          "Nested loops repeat prefix XOR tails `O(N^2)` times, exceeding time limits at `N = 10^5`.",
        ],
        equivalenceNote:
          "Both C++ and Java evaluate identical `(i, j)` subarray XORs in `O(N^2)` time.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Nested loops inspect all `N(N + 1)/2` subarrays.",
        spaceExplanation:
          "Only scalar variables `i`, `j`, `xr`, and `count` are allocated.",
      },
    },
    optimized: {
      label: "Prefix XOR + Frequency Hash Map",
      intuition: {
        thinking:
          "Bitwise XOR is its own inverse (`a ^ a = 0` and `a ^ 0 = a`). If `xr` is the prefix XOR of `nums[0..i]` and some prior prefix `nums[0..p]` has XOR `prev`, then the subarray `(p, i]` has XOR `xr ^ prev`! Setting `xr ^ prev == k` and XORing both sides by `k` yields `prev == xr ^ k`.",
        bruteForceBottleneck:
          "Testing every starting index `i` repeats XOR work in `O(N^2)` time.",
        coreIdea:
          "Maintain a hash map `freq` initialized with `freq[0] = 1` and running `xr = 0`. For each element, update `xr ^= nums[i]`, add `freq[xr ^ k]` (if present) to `count`, and then increment `freq[xr]++`.",
        eliminatedWork:
          "Replaces the inner loop over prior endpoints with a single `O(1)` lookup of the required prefix XOR `xr ^ k`.",
        techniqueUsed: "Self-Inverse Prefix XOR + Frequency Hash Map",
        whyItWorks:
          "Because `prefix[i] ^ prefix[p] == subarrayXOR(p + 1, i)`, there is a one-to-one algebraic equivalence between subarrays ending at `i` with XOR `k` and earlier prefixes with XOR `xr ^ k`. Seeding `freq[0] = 1` captures subarrays starting at index `0`.",
        comparisonWithBruteForce:
          "Improves runtime from `O(N^2)` to `O(N)` expected time at the cost of `O(N)` hash map storage.",
      },
      visual: {
        title: "Prefix XOR Frequency Map on nums = [4, 2, 2, 6, 4], k = 6",
        caption:
          "Seed freq = {0: 1}. At each index, add freq[xr ^ 6] to count, then record freq[xr]++.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (val=4)",
              statusNote: "xr=4, need=4^6=2 (miss) -> freq={0:1, 4:1}",
              cells: [
                { label: "0:1", highlight: "dim" },
                { label: "4:1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 1 (val=2)",
              statusNote: "xr=4^2=6, need=6^6=0 (freq=1!) -> count=1, freq[6]=1",
              cells: [
                { label: "0:1 (hit! [4,2])", highlight: "success" },
                { label: "6:1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 2 (val=2)",
              statusNote: "xr=6^2=4, need=4^6=2 (miss) -> freq[4] becomes 2",
              cells: [
                { label: "4:2", highlight: "accent" },
                { label: "6:1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 3 (val=6)",
              statusNote: "xr=4^6=2, need=2^6=4 (freq=2!) -> count+=2 (3!), freq[2]=1",
              cells: [
                { label: "4:2 (2 hits! [2,2,6] & [6])", highlight: "success" },
                { label: "2:1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 4 (val=4)",
              statusNote: "xr=2^4=6, need=6^6=0 (freq=1!) -> count+=1 (4!)",
              cells: [
                { label: "0:1 (hit! [4,2,2,6,4])", highlight: "success" },
                { label: "Final count = 4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Inverse Identity (need = xr ^ k)",
            desc: "Maps subarray XOR equality directly into a prior prefix XOR lookup.",
          },
          {
            label: "freq[0] = 1 Seed",
            desc: "Counts subarrays starting at index 0 whenever running xr equals k (so xr ^ k == 0).",
          },
        ],
        walkthroughSteps: [
          "At i = 1, xr = 6 and need = 0 matches the initial seed, counting [4, 2].",
          "At i = 3, xr = 2 and need = 4 has frequency 2 (from prefix ending at index 0 and index 2), counting both [2, 2, 6] and [6].",
          "At i = 4, xr = 6 matches freq[0] = 1, counting [4, 2, 2, 6, 4] for total 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `freq` map with `freq[0] = 1`, `xr = 0`, and `count = 0`.",
          "For each `num` in `nums`, update `xr ^= num`.",
          "Compute `need = xr ^ k`; if `need` exists in `freq`, add `freq[need]` to `count`.",
          "Increment `freq[xr]` by `1`.",
          "Return `count`.",
        ],
        pseudocode: `function subarraysWithXorK(nums, k):
    freq = { 0: 1 }
    xr = 0
    count = 0
    for each num in nums:
        xr = xr XOR num
        need = xr XOR k
        if need in freq:
            count = count + freq[need]
        freq[xr] = freq.getOrDefault(xr, 0) + 1
    return count`,
      },
      code: {
        cpp: `#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    int subarraysWithXorK(vector<int> &nums, int k) {
        unordered_map<int, int> freq;
        freq[0] = 1; // Empty prefix has XOR 0

        int xr = 0;
        int count = 0;

        for (int num : nums) {
            xr ^= num;
            int need = xr ^ k; // Since prev ^ xr == k <=> prev == xr ^ k

            auto it = freq.find(need);
            if (it != freq.end()) {
                count += it->second;
            }
            freq[xr]++;
        }
        return count;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int subarraysWithXorK(int[] nums, int k) {
        HashMap<Integer, Integer> freq = new HashMap<>();
        freq.put(0, 1); // Empty prefix has XOR 0

        int xr = 0;
        int count = 0;

        for (int num : nums) {
            xr ^= num;
            int need = xr ^ k; // Since prev ^ xr == k <=> prev == xr ^ k

            count += freq.getOrDefault(need, 0);
            freq.put(xr, freq.getOrDefault(xr, 0) + 1);
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "Unlike prefix sums, prefix XOR values remain strictly within 32-bit integers (`0 .. 2^31 - 1`) since inputs are non-negative `<= 10^9`.",
          "Querying `xr ^ k` before incrementing `freq[xr]` guarantees `k == 0` (in general inputs) never self-matches an empty subarray.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical XOR prefix transitions and frequency lookups.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Processes each of the `N` elements once with `O(1)` expected hash operations.",
        spaceExplanation:
          "Stores at most `N + 1` distinct prefix XORs in the frequency map.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested loops computing XOR of every `(i, j)` subarray",
          optimized: "Prefix XOR + frequency map looking up `xr ^ k`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)` expected",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary",
          optimized: "`O(N)` for prefix XOR hash map",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal code with zero extra allocations",
          optimized: "Optimal linear expected runtime suitable for `n = 10^5`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Too slow for `n = 10^5`",
          optimized: "Requires `O(N)` hash table memory",
        },
      ],
      preferableReason:
        "Using the self-inverse property of XOR turns the `O(N^2)` subarray search into the exact same `O(N)` prefix-frequency pattern as Subarray Sum Equals K.",
      tradeoffNote:
        "XOR never grows monotonically, so sliding-window heuristics cannot apply regardless of positive inputs; `O(N)` prefix XOR hashing is the canonical optimal solution.",
    },
    takeaways: {
      keyConcept:
        "Use `prefix[i] ^ prefix[p] = k  <=>  prefix[p] = prefix[i] ^ k` with a frequency map seeded at `freq[0] = 1`.",
      algorithmicPattern: "Prefix XOR Frequency Hash Map",
      commonMistakes: [
        "Looking up `xr - k` (subtraction) instead of `xr ^ k` (bitwise XOR) out of habit from sum problems.",
        "Omitting `freq[0] = 1`, missing subarrays starting at index `0`.",
      ],
      edgeCases: [
        "Single element matching `k`, e.g. `[6], k = 6` -> `1`.",
        "Pairs of identical numbers cancelling to `0` XOR, e.g. `[4, 4, 6], k = 6` -> `2` (`[4, 4, 6]` and `[6]`).",
      ],
      interviewTips: [
        "Derive `prev ^ k = xr => prev = xr ^ k` explicitly on the whiteboard in 10 seconds before coding.",
        "Point out the structural isomorphism with `count-subarrays-with-given-sum`: swapping `+`/`-` with `^`/`^` solves XOR cleanly.",
      ],
      relatedProblemIds: [
        "count-subarrays-with-given-sum",
        "longest-subarray-with-sum-k",
        "largest-subarray-with-sum-0",
      ],
    },
  },
  {
    id: "search-x-in-sorted-array",
    sequenceNumber: 105,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--fundamentals",
    topicTitle: "Fundamentals",
    title: "Search X in sorted array",
    difficulty: "Basic",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/search-x-in-sorted-array",
      leetcodeUrl: "https://leetcode.com/problems/binary-search/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/binary-search-algorithm",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a sorted 0-indexed array of integers `nums` in ascending order and an integer `target`, return the index of `target` if it exists in `nums`, or `-1` otherwise.",
      inputFormat:
        "An ascending sorted integer array `nums` and an integer `target`.",
      outputFormat:
        "Return the 0-based index of `target` in `nums`, or `-1` if `target` is absent.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^5 < nums[i], target < 10^5",
        "nums is sorted in ascending order",
      ],
      examples: [
        {
          input: "nums = [-1, 0, 3, 5, 9, 12], target = 9",
          output: "4",
          explanation: "9 appears at index 4 in `nums`.",
        },
        {
          input: "nums = [-1, 0, 3, 5, 9, 12], target = 2",
          output: "-1",
          explanation: "2 does not exist anywhere in `nums`, so return -1.",
        },
        {
          input: "nums = [-1, 0, 3, 5, 9, 12], target = -1",
          output: "0",
          explanation: "-1 is located at the very first index 0.",
        },
      ],
      starterSignatureNote:
        "C++: `int search(vector<int> &nums, int target)` | Java: `public int search(int[] nums, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Left-to-Right Linear Scan",
      intuition: {
        thinking:
          "If we ignore the sorted guarantee, the simplest way to find `target` is checking indices `0, 1, 2, ...` one by one until we hit `target` or reach the end.",
        coreIdea:
          "Iterate `i` from `0` to `n - 1`; return `i` immediately upon finding `nums[i] == target`, and return `-1` if the loop finishes without a match.",
        whyItWorks:
          "Checks every array element sequentially, guaranteeing correctness whether or not the array is sorted.",
      },
      visual: {
        title: "Linear Scan on nums = [-1, 0, 3, 5, 9, 12], target = 9",
        caption:
          "Sequential comparison inspects indices 0, 1, 2, 3 before matching target = 9 at index 4.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "-1", address: "!=9", highlight: "dim" },
            { index: "1", value: "0", address: "!=9", highlight: "dim" },
            { index: "2", value: "3", address: "!=9", highlight: "dim" },
            { index: "3", value: "5", address: "!=9", highlight: "dim" },
            { index: "4", value: "9", address: "match!", highlight: "success" },
            { index: "5", value: "12", address: "unvisited", highlight: "dim" },
          ],
          pointers: [{ label: "i (found)", cellIndex: 4, color: "success" }],
          bracket: { from: 0, to: 4, label: "Scanned prefix [0..4]" },
        },
        components: [
          {
            label: "Sequential Pointer i",
            desc: "Advances one index per step regardless of whether nums[i] is far smaller than target.",
          },
          {
            label: "Match at idx 4",
            desc: "Requires 5 comparisons for this 6-element input (or n comparisons if target is absent).",
          },
        ],
        walkthroughSteps: [
          "Compare target 9 against indices 0 (-1), 1 (0), 2 (3), and 3 (5) — all mismatches.",
          "Index 4 equals 9, returning 4 immediately.",
          "For an absent target like 2, all 6 indices are scanned before returning -1.",
        ],
      },
      algorithm: {
        steps: [
          "Loop `i` from `0` to `nums.size() - 1`.",
          "If `nums[i] == target`, return `i`.",
          "If loop completes, return `-1`.",
        ],
        pseudocode: `function searchBrute(nums, target):
    for i = 0 to n - 1:
        if nums[i] == target:
            return i
    return -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int search(vector<int> &nums, int target) {
        // Scan sequentially until target is found
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            if (nums[i] == target) {
                return i;
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int search(int[] nums, int target) {
        // Scan sequentially until target is found
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == target) {
                return i;
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Does not exploit the ascending order of `nums` at all.",
          "Early-returns as soon as `nums[i] == target`, costing `O(N)` worst case.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical single-loop sequential comparisons.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Inspects up to all `N` elements when `target` is near the end or missing.",
        spaceExplanation:
          "Uses only a single loop index variable.",
      },
    },
    optimized: {
      label: "Iterative Binary Search",
      intuition: {
        thinking:
          "Because `nums` is sorted ascending, checking the middle element `nums[mid]` tells us immediately which half can safely be discarded forever.",
        bruteForceBottleneck:
          "Linear scan discards only one element per comparison instead of half the remaining search window.",
        coreIdea:
          "Maintain an inclusive search interval `[low..high]` initialized to `[0..n-1]`. At each step compute `mid = low + (high - low) / 2`. If `nums[mid] == target`, return `mid`; if `nums[mid] < target`, shift `low = mid + 1`; otherwise shift `high = mid - 1`.",
        eliminatedWork:
          "Halves the search space on every failed comparison, reducing `10^5` inspections to at most `17` comparisons.",
        techniqueUsed: "Divide-and-Conquer Binary Search on Sorted Window",
        whyItWorks:
          "Ascending monotonicity ensures every element at `<= mid` is strictly smaller than `target` when `nums[mid] < target`, and every element at `>= mid` is strictly larger when `nums[mid] > target`. Thus `[low..high]` strictly shrinks and preserves `target` if it exists.",
        comparisonWithBruteForce:
          "Improves time from `O(N)` to `O(log N)` while retaining `O(1)` auxiliary space.",
      },
      visual: {
        title: "Binary Search Step 1 on nums = [-1, 0, 3, 5, 9, 12], target = 9",
        caption:
          "low=0, high=5 -> mid=2 (nums[2]=3 < 9), so discard [0..2] and jump to [3..5]; next mid=4 hits 9!",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "-1", address: "pruned", highlight: "dim" },
            { index: "1", value: "0", address: "pruned", highlight: "dim" },
            { index: "2", value: "3", address: "mid1 < 9", highlight: "warn" },
            { index: "3", value: "5", address: "low2", highlight: "accent" },
            { index: "4", value: "9", address: "mid2 == 9", highlight: "success" },
            { index: "5", value: "12", address: "high", highlight: "accent" },
          ],
          pointers: [
            { label: "low", cellIndex: 3, color: "accent" },
            { label: "mid2 (hit)", cellIndex: 4, color: "success" },
            { label: "high", cellIndex: 5, color: "accent" },
          ],
          bracket: { from: 3, to: 5, label: "Reduced Window after Step 1 [3..5]" },
        },
        components: [
          {
            label: "Overflow-Safe Midpoint",
            desc: "mid = low + (high - low) / 2 stays within [low, high] without summing low + high.",
          },
          {
            label: "Search Window [low..high]",
            desc: "Halves from 6 elements -> 3 elements -> exact hit in just 2 comparisons.",
          },
        ],
        walkthroughSteps: [
          "Initial window [0..5]: mid = 2 has nums[2] = 3 < 9, so low moves to 3.",
          "Reduced window [3..5]: mid = 4 has nums[4] = 9 == target, returning 4 immediately.",
          "If target = 2 instead, window shrinks [0..5] -> [0..1] -> [1..1] -> empty (low > high), returning -1.",
        ],
      },
      algorithm: {
        steps: [
          "Set `low = 0` and `high = nums.size() - 1`.",
          "While `low <= high`: compute `mid = low + (high - low) / 2`.",
          "If `nums[mid] == target`, return `mid`.",
          "If `nums[mid] < target`, set `low = mid + 1`; else set `high = mid - 1`.",
          "If the loop exits (`low > high`), return `-1`.",
        ],
        pseudocode: `function search(nums, target):
    low = 0, high = n - 1
    while low <= high:
        mid = low + (high - low) / 2
        if nums[mid] == target:
            return mid
        else if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int search(vector<int> &nums, int target) {
        int low = 0;
        int high = static_cast<int>(nums.size()) - 1;

        while (low <= high) {
            // Avoid potential overflow of (low + high) on huge indices
            int mid = low + (high - low) / 2;

            if (nums[mid] == target) {
                return mid;
            } else if (nums[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int search(int[] nums, int target) {
        int low = 0;
        int high = nums.length - 1;

        while (low <= high) {
            // Avoid potential overflow of (low + high) on huge indices
            int mid = low + (high - low) / 2;

            if (nums[mid] == target) {
                return mid;
            } else if (nums[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "`low + (high - low) / 2` guarantees no integer overflow even when `low + high > INT_MAX`.",
          "Using `low <= high` with `mid + 1` / `mid - 1` ensures the interval always shrinks and properly checks single-element windows (`low == high`).",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical iterative halving in `O(log N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Each iteration halves the active interval `[low..high]`, terminating in at most `floor(log2(N)) + 1` comparisons.",
        spaceExplanation:
          "Iterative implementation uses only three scalar indices (`low`, `high`, `mid`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear traversal from index `0` to `n - 1`",
          optimized: "Iterative Binary Search halving `[low..high]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works on unsorted arrays",
          optimized: "Exponentially faster on sorted arrays (`<= 17` probes for `N = 10^5`)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Scales linearly; ignores sorted structure",
          optimized: "Requires random-access sorted input",
        },
      ],
      preferableReason:
        "Binary Search achieves `O(log N)` time with zero extra memory (`O(1)` iterative space), dominating linear scan on every sorted input.",
      tradeoffNote:
        "Iterative binary search is strictly preferable to recursive binary search in production because recursion consumes `O(log N)` call-stack space.",
    },
    takeaways: {
      keyConcept:
        "Maintain an inclusive invariant `[low..high]` and shrink strictly via `mid + 1` or `mid - 1` with overflow-safe `mid = low + (high - low) / 2`.",
      algorithmicPattern: "Classic Iterative Binary Search",
      commonMistakes: [
        "Using `while (low < high)` together with `high = mid - 1`, which skips checking when `low == high`.",
        "Writing `(low + high) / 2`, which overflows 32-bit `int` when `low + high > 2^31 - 1`.",
        "Assigning `low = mid` or `high = mid` inside `while (low <= high)`, causing an infinite loop when `low == high`.",
      ],
      edgeCases: [
        "Single-element array `[5]` with `target = 5` (returns `0`) and `target = 2` (returns `-1`).",
        "Target smaller than `nums[0]` or larger than `nums[n - 1]`.",
      ],
      interviewTips: [
        "State your window invariant (`[low..high]` inclusive vs `[low..high)` half-open) before writing the `while` condition.",
        "Mention why iterative `O(1)` space beats recursive `O(log N)` stack frames.",
      ],
      relatedProblemIds: [
        "lower-bound-",
        "upper-bound",
        "search-insert-position",
      ],
    },
  },
  {
    id: "lower-bound-",
    sequenceNumber: 106,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--fundamentals",
    topicTitle: "Fundamentals",
    title: "Lower Bound",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/lower-bound-",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/lower-bound-in-sorted-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a sorted integer array `nums` (ascending order) and an integer `x`, find and return the lower bound index of `x`: the smallest index `i` such that `nums[i] >= x`. If every element in `nums` is strictly less than `x`, return `nums.length`.",
      inputFormat:
        "A sorted ascending integer array `nums` and an integer target `x`.",
      outputFormat:
        "Return the smallest valid 0-based index `i` with `nums[i] >= x`, or `nums.length` if none exists.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^5 < nums[i], x < 10^5",
        "nums is sorted in ascending order",
      ],
      examples: [
        {
          input: "nums = [1, 2, 2, 3], x = 2",
          output: "1",
          explanation:
            "Both indices 1 and 2 satisfy `nums[i] >= 2`; index 1 is the smallest such index.",
        },
        {
          input: "nums = [3, 5, 8, 15, 19], x = 9",
          output: "3",
          explanation:
            "`nums[3] = 15 >= 9` while `nums[2] = 8 < 9`, so index 3 is the lower bound.",
        },
        {
          input: "nums = [3, 5, 8, 15, 19], x = 3",
          output: "0",
          explanation:
            "`nums[0] = 3 >= 3`, so the smallest qualifying index is 0.",
        },
      ],
      starterSignatureNote:
        "C++: `int lowerBound(vector<int> &nums, int x)` | Java: `public int lowerBound(int[] nums, int x)` inside `class Solution`.",
    },
    bruteForce: {
      label: "First Qualifying Index Linear Scan",
      intuition: {
        thinking:
          "Because `nums` is sorted ascending, scanning from index `0` rightward encounters elements in non-decreasing order; the very first element greater than or equal to `x` must be the smallest index satisfying `nums[i] >= x`.",
        coreIdea:
          "Iterate `i = 0 .. n-1`; return `i` on the first `nums[i] >= x`. If the loop completes without returning, return `n`.",
        whyItWorks:
          "Left-to-right scanning visits indices in strictly increasing order `0, 1, 2, ...`, so the first hit is guaranteed to be the minimum index.",
      },
      visual: {
        title: "Linear Scan Lower Bound on nums = [1, 2, 2, 3], x = 2",
        caption:
          "Checks index 0 (1 < 2), then immediately matches nums[1] = 2 >= 2 and returns 1.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "1 < 2", highlight: "dim" },
            { index: "1", value: "2", address: "2 >= 2!", highlight: "success" },
            { index: "2", value: "2", address: "not visited", highlight: "dim" },
            { index: "3", value: "3", address: "not visited", highlight: "dim" },
          ],
          pointers: [{ label: "first >= x", cellIndex: 1, color: "success" }],
          bracket: { from: 0, to: 1, label: "Linear Scan stops at idx 1" },
        },
        components: [
          {
            label: "Sequential Check (nums[i] >= x)",
            desc: "Stops at the earliest index meeting >= x, naturally handling duplicate 2s.",
          },
          {
            label: "Default Fallback n",
            desc: "If every element is < x, returns nums.length after scanning all n positions.",
          },
        ],
        walkthroughSteps: [
          "Index 0 holds 1 < 2, so scanning advances.",
          "Index 1 holds 2 >= 2, immediately returning 1 (before index 2).",
          "In worst case (x > nums[n-1]), all n positions are scanned before returning n.",
        ],
      },
      algorithm: {
        steps: [
          "Loop `i` from `0` to `n - 1`.",
          "If `nums[i] >= x`, return `i` immediately.",
          "Return `n` if no element satisfies `nums[i] >= x`.",
        ],
        pseudocode: `function lowerBoundBrute(nums, x):
    for i = 0 to n - 1:
        if nums[i] >= x:
            return i
    return n`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int lowerBound(vector<int> &nums, int x) {
        int n = static_cast<int>(nums.size());
        // Return the first index whose value is >= x
        for (int i = 0; i < n; ++i) {
            if (nums[i] >= x) {
                return i;
            }
        }
        return n;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int lowerBound(int[] nums, int x) {
        int n = nums.length;
        // Return the first index whose value is >= x
        for (int i = 0; i < n; i++) {
            if (nums[i] >= x) {
                return i;
            }
        }
        return n;
    }
}`,
        lineByLineNotes: [
          "Returning `n` as the fallback when `x` exceeds all elements matches `std::lower_bound` semantics.",
          "Scanning linearly costs `O(N)` when `x` is near the right end or larger than `nums.back()`.",
        ],
        equivalenceNote:
          "Both C++ and Java run the exact same linear scan returning the earliest index with value `>= x` or `n`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Scans up to all `N` elements in the worst case.",
        spaceExplanation:
          "Uses only scalar index variables.",
      },
    },
    optimized: {
      label: "Binary Search Recording Candidate `ans`",
      intuition: {
        thinking:
          "The predicate `nums[i] >= x` is monotonic across a sorted array (`false, false, ..., false, true, true, ..., true`). We don't stop at the first `true` we stumble upon—instead, whenever `nums[mid] >= x`, we record `mid` as our best candidate so far and keep searching LEFT (`high = mid - 1`) for an even smaller index!",
        bruteForceBottleneck:
          "Linear scan inspects up to `N` elements one by one to locate the `false -> true` transition.",
        coreIdea:
          "Initialize `ans = n`, `low = 0`, `high = n - 1`. At `mid = low + (high - low) / 2`, if `nums[mid] >= x`, update `ans = mid` and push `high = mid - 1`; else push `low = mid + 1`. Return `ans`.",
        eliminatedWork:
          "Finds the `false -> true` boundary in `O(log N)` probes rather than `O(N)` sequential checks.",
        techniqueUsed: "Monotonic Predicate Binary Search (First True)",
        whyItWorks:
          "If `nums[mid] >= x`, every index `> mid` also has `nums[i] >= x` and cannot be smaller than `mid`, so discarding `[mid..high]` after recording `ans = mid` is lossless. Conversely, if `nums[mid] < x`, every index `<= mid` fails the predicate, so discarding `[low..mid]` is lossless.",
        comparisonWithBruteForce:
          "Reduces worst-case time from `O(N)` to `O(log N)` with identical `O(1)` auxiliary space.",
      },
      visual: {
        title: "Binary Search Lower Bound on nums = [1, 2, 2, 3], x = 2",
        caption:
          "Init ans=4, low=0, high=3 -> mid=1 hits 2>=2 (ans=1, high=0) -> mid=0 (1<2, low=1) -> loop ends, return 1.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "mid2 < 2", highlight: "warn" },
            { index: "1", value: "2", address: "mid1 >= 2 (ans=1)", highlight: "success" },
            { index: "2", value: "2", address: "pruned", highlight: "dim" },
            { index: "3", value: "3", address: "pruned", highlight: "dim" },
          ],
          pointers: [
            { label: "ans = 1", cellIndex: 1, color: "success" },
            { label: "mid2 (1<2)", cellIndex: 0, color: "warn" },
          ],
          bracket: { from: 0, to: 1, label: "Step 1 records ans=1, shrinks to [0..0]" },
        },
        components: [
          {
            label: "Candidate Register ans = n",
            desc: "Starts at n so if nums[mid] >= x is never true, n is returned automatically.",
          },
          {
            label: "Left-Biased Shrink (high = mid - 1)",
            desc: "Continues searching left after hitting 2 at index 1 to verify index 0 isn't also >= 2.",
          },
        ],
        walkthroughSteps: [
          "Initial [0..3]: mid = 1 finds nums[1] = 2 >= 2, saving ans = 1 and shrinking to [0..0].",
          "Window [0..0]: mid = 0 finds nums[0] = 1 < 2, moving low = 1.",
          "Now low (1) > high (0); loop terminates and returns ans = 1.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `n = nums.size()`, `low = 0`, `high = n - 1`, and `ans = n`.",
          "While `low <= high`: compute `mid = low + (high - low) / 2`.",
          "If `nums[mid] >= x`, record `ans = mid` and narrow left: `high = mid - 1`.",
          "Otherwise (`nums[mid] < x`), narrow right: `low = mid + 1`.",
          "Return `ans`.",
        ],
        pseudocode: `function lowerBound(nums, x):
    low = 0, high = n - 1, ans = n
    while low <= high:
        mid = low + (high - low) / 2
        if nums[mid] >= x:
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int lowerBound(vector<int> &nums, int x) {
        int n = static_cast<int>(nums.size());
        int low = 0;
        int high = n - 1;
        int ans = n; // Default when every element is strictly less than x

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] >= x) {
                ans = mid;       // Candidate found; look left for a smaller index
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int lowerBound(int[] nums, int x) {
        int n = nums.length;
        int low = 0;
        int high = n - 1;
        int ans = n; // Default when every element is strictly less than x

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] >= x) {
                ans = mid;       // Candidate found; look left for a smaller index
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Initializing `ans = n` cleanly handles the out-of-bounds case where all values are `< x` without needing a post-loop check.",
          "Note that `low` itself always converges to `ans` at loop termination, so returning `ans` (or `low`) produces the exact same index.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical candidate-tracking binary search matching C++ `std::lower_bound(nums.begin(), nums.end(), x) - nums.begin()`.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Search window `[low..high]` halves every step until `low > high`, executing at most `ceil(log2(N + 1))` steps.",
        spaceExplanation:
          "Uses constant scalar indices (`low`, `high`, `mid`, `ans`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan returning first `nums[i] >= x`",
          optimized: "Binary Search tracking smallest `mid` with `nums[mid] >= x`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple sequential check",
          optimized: "Logarithmic probes even with duplicate values and out-of-range targets",
        },
        {
          parameter: "Limitations",
          bruteForce: "Slow when `x` sits near the end of `10^5` elements",
          optimized: "Requires array to be sorted in ascending order",
        },
      ],
      preferableReason:
        "Binary Search finds the lower bound in `O(log N)` time with `O(1)` space and serves as the building block for Search Insert Position, Ceil, and First Occurrence.",
      tradeoffNote:
        "In competitive C++ you can invoke `lower_bound(nums.begin(), nums.end(), x) - nums.begin()`, while in interviews writing the 10-line explicit binary search demonstrates mastery of boundary invariants.",
    },
    takeaways: {
      keyConcept:
        "Lower Bound locates the first `true` index of the monotonic predicate `nums[i] >= x` by recording `ans = mid` and continuing left (`high = mid - 1`).",
      algorithmicPattern: "Binary Search Lower Bound (First True for >= x)",
      commonMistakes: [
        "Returning `mid` immediately when `nums[mid] == x`—this returns an arbitrary duplicate rather than the FIRST occurrence.",
        "Initializing `ans = -1` instead of `n`, breaking the specification when `x > nums[n - 1]`.",
      ],
      edgeCases: [
        "`x` smaller than `nums[0]` -> returns `0`.",
        "`x` larger than `nums[n - 1]` -> returns `n`.",
        "All elements equal `[2, 2, 2], x = 2` -> returns `0`.",
      ],
      interviewTips: [
        "Explain how changing just `>=` to `>` turns Lower Bound directly into Upper Bound.",
        "Highlight that Lower Bound directly solves Search Insert Position and Ceiling of `x`.",
      ],
      relatedProblemIds: [
        "upper-bound",
        "search-x-in-sorted-array",
        "search-insert-position",
        "first-and-last-occurrence",
      ],
    },
  },
  {
    id: "upper-bound",
    sequenceNumber: 107,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--fundamentals",
    topicTitle: "Fundamentals",
    title: "Upper Bound",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/upper-bound",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/upper-bound-in-sorted-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an ascending sorted integer array `nums` and an integer `x`, find and return the upper bound index of `x`: the smallest index `i` such that `nums[i] > x` (strictly greater than `x`). If no element exceeds `x`, return `nums.length`.",
      inputFormat:
        "An ascending sorted integer array `nums` and an integer target `x`.",
      outputFormat:
        "Return the smallest 0-based index `i` where `nums[i] > x`, or `nums.length` if all elements are `<= x`.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^5 < nums[i], x < 10^5",
        "nums is sorted in ascending order",
      ],
      examples: [
        {
          input: "nums = [1, 2, 2, 3], x = 2",
          output: "3",
          explanation:
            "Indices 0, 1, and 2 hold values `<= 2`; index 3 holds `3 > 2`, making 3 the upper bound.",
        },
        {
          input: "nums = [3, 5, 8, 15, 19], x = 9",
          output: "3",
          explanation:
            "`nums[3] = 15 > 9` while `nums[2] = 8 <= 9`, so index 3 is the smallest qualifying index.",
        },
        {
          input: "nums = [3, 5, 8, 15, 19], x = 3",
          output: "1",
          explanation:
            "`nums[0] = 3` is equal to 3 (not strictly greater), so index 1 (`nums[1] = 5 > 3`) is returned.",
        },
      ],
      starterSignatureNote:
        "C++: `int upperBound(vector<int> &nums, int x)` | Java: `public int upperBound(int[] nums, int x)` inside `class Solution`.",
    },
    bruteForce: {
      label: "First Strictly-Greater Linear Scan",
      intuition: {
        thinking:
          "Since `nums` is sorted from smallest to largest, walking from index `0` rightward will encounter the first element strictly greater than `x` at the smallest possible index.",
        coreIdea:
          "Iterate `i` from `0` to `n - 1`; return `i` at the first `nums[i] > x`. If the loop completes, return `n`.",
        whyItWorks:
          "Monotonic ascending order guarantees the earliest index with `nums[i] > x` encountered left-to-right is the global minimum qualifying index.",
      },
      visual: {
        title: "Linear Scan Upper Bound on nums = [1, 2, 2, 3], x = 2",
        caption:
          "Skips 1, 2, and 2 (since none is > 2) and returns index 3 on nums[3] = 3.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "1 <= 2", highlight: "dim" },
            { index: "1", value: "2", address: "2 <= 2", highlight: "dim" },
            { index: "2", value: "2", address: "2 <= 2", highlight: "dim" },
            { index: "3", value: "3", address: "3 > 2!", highlight: "success" },
          ],
          pointers: [{ label: "first > x", cellIndex: 3, color: "success" }],
          bracket: { from: 0, to: 3, label: "Sequential comparisons [0..3]" },
        },
        components: [
          {
            label: "Strict Inequality (nums[i] > x)",
            desc: "Values equal to x are skipped—distinguishing Upper Bound from Lower Bound.",
          },
          {
            label: "Fallback Return n",
            desc: "Returned when every element in nums is <= x.",
          },
        ],
        walkthroughSteps: [
          "Indices 0, 1, and 2 hold 1, 2, and 2 — all fail strict `> 2`.",
          "Index 3 holds 3 > 2, returning 3.",
          "Requires O(N) comparisons when x >= nums[n-1].",
        ],
      },
      algorithm: {
        steps: [
          "Scan `i = 0` to `n - 1`.",
          "If `nums[i] > x`, return `i` immediately.",
          "If no element is strictly greater than `x`, return `n`.",
        ],
        pseudocode: `function upperBoundBrute(nums, x):
    for i = 0 to n - 1:
        if nums[i] > x:
            return i
    return n`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int upperBound(vector<int> &nums, int x) {
        int n = static_cast<int>(nums.size());
        // Return the earliest index strictly greater than x
        for (int i = 0; i < n; ++i) {
            if (nums[i] > x) {
                return i;
            }
        }
        return n;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int upperBound(int[] nums, int x) {
        int n = nums.length;
        // Return the earliest index strictly greater than x
        for (int i = 0; i < n; i++) {
            if (nums[i] > x) {
                return i;
            }
        }
        return n;
    }
}`,
        lineByLineNotes: [
          "Only the strict `>` comparator distinguishes this from Lower Bound.",
          "Returns `n` when all elements are `<= x`.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical `O(N)` linear scans.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Inspects up to `N` elements sequentially when `x` is large.",
        spaceExplanation:
          "Only scalar loop counters are allocated.",
      },
    },
    optimized: {
      label: "Binary Search for First `nums[mid] > x`",
      intuition: {
        thinking:
          "Like Lower Bound, the boolean condition `nums[i] > x` is `false` for a prefix and `true` for a suffix. Whenever `nums[mid] > x`, `mid` might be the answer (so save `ans = mid`) and discard `[mid..high]` to look for an even earlier `>` element; otherwise `nums[mid] <= x`, so everything up to `mid` is disqualified and we push `low = mid + 1`.",
        bruteForceBottleneck:
          "Linear scan steps sequentially across all elements equal to or smaller than `x`.",
        coreIdea:
          "Initialize `ans = n`, `low = 0`, `high = n - 1`. At `mid = low + (high - low) / 2`, if `nums[mid] > x`, record `ans = mid` and set `high = mid - 1`; otherwise set `low = mid + 1`. Return `ans`.",
        eliminatedWork:
          "Jumps past entire runs of elements `<= x` in `O(log N)` probes.",
        techniqueUsed: "Monotonic Predicate Binary Search (First True for > x)",
        whyItWorks:
          "Strict `nums[mid] > x` implies all indices `> mid` are also `> x` and suboptimal, whereas `nums[mid] <= x` guarantees all indices `<= mid` cannot be the upper bound. The candidate `ans` always holds the tightest verified upper bound discovered so far.",
        comparisonWithBruteForce:
          "Drops time from `O(N)` to `O(log N)` while keeping `O(1)` auxiliary space.",
      },
      visual: {
        title: "Binary Search Upper Bound on nums = [1, 2, 2, 3], x = 2",
        caption:
          "Init ans=4, low=0, high=3 -> mid=1 (2<=2, low=2) -> mid=2 (2<=2, low=3) -> mid=3 (3>2, ans=3, high=2) -> return 3.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "pruned", highlight: "dim" },
            { index: "1", value: "2", address: "mid1 <= 2", highlight: "warn" },
            { index: "2", value: "2", address: "mid2 <= 2", highlight: "warn" },
            { index: "3", value: "3", address: "mid3 > 2 (ans=3)", highlight: "success" },
          ],
          pointers: [
            { label: "ans = 3", cellIndex: 3, color: "success" },
          ],
          bracket: { from: 3, to: 3, label: "Final Window [3..3] -> ans = 3" },
        },
        components: [
          {
            label: "Equal Elements Move Right",
            desc: "Because 2 <= 2, both mid=1 and mid=2 push low = mid + 1 past the duplicate block.",
          },
          {
            label: "Candidate ans = n",
            desc: "Preserves n as default return value if no element exceeds x.",
          },
        ],
        walkthroughSteps: [
          "Step 1 [0..3]: mid = 1 has nums[1] = 2 <= 2, so low becomes 2.",
          "Step 2 [2..3]: mid = 2 has nums[2] = 2 <= 2, so low becomes 3.",
          "Step 3 [3..3]: mid = 3 has nums[3] = 3 > 2, recording ans = 3 and setting high = 2; loop ends and returns 3.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `n = nums.size()`, `low = 0`, `high = n - 1`, and `ans = n`.",
          "While `low <= high`: compute `mid = low + (high - low) / 2`.",
          "If `nums[mid] > x`, set `ans = mid` and `high = mid - 1`.",
          "Else (`nums[mid] <= x`), set `low = mid + 1`.",
          "Return `ans`.",
        ],
        pseudocode: `function upperBound(nums, x):
    low = 0, high = n - 1, ans = n
    while low <= high:
        mid = low + (high - low) / 2
        if nums[mid] > x:
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int upperBound(vector<int> &nums, int x) {
        int n = static_cast<int>(nums.size());
        int low = 0;
        int high = n - 1;
        int ans = n; // Returned if every element is <= x

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] > x) {
                ans = mid;       // Valid upper bound; try finding an earlier one
                high = mid - 1;
            } else {
                low = mid + 1;   // nums[mid] <= x cannot be strictly greater than x
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int upperBound(int[] nums, int x) {
        int n = nums.length;
        int low = 0;
        int high = n - 1;
        int ans = n; // Returned if every element is <= x

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] > x) {
                ans = mid;       // Valid upper bound; try finding an earlier one
                high = mid - 1;
            } else {
                low = mid + 1;   // nums[mid] <= x cannot be strictly greater than x
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "The ONLY code difference from Lower Bound is `nums[mid] > x` instead of `nums[mid] >= x`.",
          "Together, `upperBound(nums, x) - lowerBound(nums, x)` directly gives the frequency count of `x` in `nums`.",
        ],
        equivalenceNote:
          "Both C++ and Java match C++ `std::upper_bound(nums.begin(), nums.end(), x) - nums.begin()`.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Search range halves on each step, requiring at most `ceil(log2(N + 1))` comparisons.",
        spaceExplanation:
          "Uses constant scalar index variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan checking `nums[i] > x`",
          optimized: "Binary Search tracking smallest `mid` where `nums[mid] > x`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Straightforward 4-line loop",
          optimized: "Skips duplicate blocks in logarithmic time",
        },
        {
          parameter: "Limitations",
          bruteForce: "Linearly slow for large sorted arrays",
          optimized: "Requires ascending sorted input",
        },
      ],
      preferableReason:
        "Binary search computes the exact upper bound in `O(log N)` time with `O(1)` extra space.",
      tradeoffNote:
        "Pair Upper Bound with Lower Bound to count occurrences or find insertion points after duplicates in `O(log N)` time.",
    },
    takeaways: {
      keyConcept:
        "Upper Bound is identical to Lower Bound except the predicate changes from `>= x` to strict `> x`, stepping past all elements equal to `x`.",
      algorithmicPattern: "Binary Search Upper Bound (First True for > x)",
      commonMistakes: [
        "Using `>= x` instead of `> x`, returning the first copy of `x` instead of the index right after the last `x`.",
        "Returning `ans = -1` instead of `n` when `x` is greater than or equal to the maximum element.",
      ],
      edgeCases: [
        "`x` equals the last element `[1, 2, 3], x = 3` -> returns `3` (`n`).",
        "All elements equal `[5, 5, 5], x = 5` -> returns `3`; with `x = 4` -> returns `0`.",
      ],
      interviewTips: [
        "Highlight the formula `occurrences(x) = upperBound(x) - lowerBound(x)`.",
        "Point out how `upperBound(x) - 1` yields the last index `<= x`.",
      ],
      relatedProblemIds: [
        "lower-bound-",
        "search-x-in-sorted-array",
        "count-occurrences-in-a-sorted-array",
      ],
    },
  },
  {
    id: "search-insert-position",
    sequenceNumber: 108,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--logic-building",
    topicTitle: "Logic Building",
    title: "Search insert position",
    difficulty: "Basic",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/search-insert-position",
      leetcodeUrl: "https://leetcode.com/problems/search-insert-position/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/search-insert-position",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a sorted ascending array `nums` of distinct integers and a value `target`, return the index of `target` if it is present in `nums`; otherwise return the 0-based index where `target` would be inserted to keep `nums` sorted.",
      inputFormat:
        "An ascending sorted array `nums` of distinct integers and an integer `target`.",
      outputFormat:
        "Return an integer giving the existing index of `target` or its sorted insertion index (`0 .. nums.length`).",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^5 <= nums[i] <= 10^5",
        "nums contains distinct values sorted in ascending order",
        "-10^5 <= target <= 10^5",
      ],
      examples: [
        {
          input: "nums = [1, 3, 5, 6], target = 5",
          output: "2",
          explanation: "5 already exists at index 2.",
        },
        {
          input: "nums = [1, 3, 5, 6], target = 2",
          output: "1",
          explanation:
            "Inserting 2 between 1 and 3 places it at index 1 (`[1, 2, 3, 5, 6]`).",
        },
        {
          input: "nums = [1, 3, 5, 6], target = 7",
          output: "4",
          explanation:
            "7 is larger than all elements, so it belongs at the end (index 4).",
        },
      ],
      starterSignatureNote:
        "C++: `int searchInsert(vector<int> &nums, int target)` | Java: `public int searchInsert(int[] nums, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Scan for First Element >= target",
      intuition: {
        thinking:
          "Walking left-to-right, the exact moment we see a number equal to or bigger than `target`, `target` either sits right there or must be inserted just before that element.",
        coreIdea:
          "Scan `i = 0 .. n-1`; return `i` on the first `nums[i] >= target`. If every element is smaller than `target`, return `n`.",
        whyItWorks:
          "With distinct sorted elements, the first element `>= target` is either `target` itself or the immediate successor after which `target` should precede.",
      },
      visual: {
        title: "Linear Scan on nums = [1, 3, 5, 6], target = 2",
        caption:
          "nums[0] = 1 < 2, then nums[1] = 3 >= 2 -> target = 2 inserts at index 1.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "1 < 2", highlight: "dim" },
            { index: "1", value: "3", address: "3 >= 2 (insert)", highlight: "success" },
            { index: "2", value: "5", address: "unvisited", highlight: "dim" },
            { index: "3", value: "6", address: "unvisited", highlight: "dim" },
          ],
          pointers: [{ label: "insert idx", cellIndex: 1, color: "success" }],
          bracket: { from: 0, to: 1, label: "Scan stops at first >= target" },
        },
        components: [
          {
            label: "Unified >= Condition",
            desc: "Handles both exact match (== target) and insertion spot (> target) in one comparison.",
          },
          {
            label: "End Fallback n",
            desc: "Appending past nums[n - 1] cleanly returns n.",
          },
        ],
        walkthroughSteps: [
          "For target = 2: index 0 has 1 < 2, index 1 has 3 >= 2, returning 1.",
          "For target = 5: indices 0, 1 fail (< 5), index 2 has 5 >= 5, returning 2.",
          "For target = 7: loop finishes all 4 elements and returns 4.",
        ],
      },
      algorithm: {
        steps: [
          "Loop `i = 0` to `n - 1`.",
          "If `nums[i] >= target`, return `i`.",
          "Return `n` if the loop finishes without returning.",
        ],
        pseudocode: `function searchInsertBrute(nums, target):
    for i = 0 to n - 1:
        if nums[i] >= target:
            return i
    return n`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int searchInsert(vector<int> &nums, int target) {
        int n = static_cast<int>(nums.size());
        // The first index >= target is either target itself or its sorted insertion point
        for (int i = 0; i < n; ++i) {
            if (nums[i] >= target) {
                return i;
            }
        }
        return n;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int searchInsert(int[] nums, int target) {
        int n = nums.length;
        // The first index >= target is either target itself or its sorted insertion point
        for (int i = 0; i < n; i++) {
            if (nums[i] >= target) {
                return i;
            }
        }
        return n;
    }
}`,
        lineByLineNotes: [
          "Notice that Search Insert Position is literally the definition of Lower Bound (`smallest i with nums[i] >= target`).",
          "Worst-case time is `O(N)` when `target` is larger than or equal to the rightmost elements.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical sequential lower-bound scans.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Scans up to all `N` elements sequentially.",
        spaceExplanation:
          "Uses only a scalar loop counter.",
      },
    },
    optimized: {
      label: "Lower-Bound Binary Search",
      intuition: {
        thinking:
          "If `target` is present, its unique index is the smallest index where `nums[i] >= target`. If `target` is absent, shifting elements starting at the smallest index `nums[i] > target` makes room at that exact index! So both cases reduce identically to Lower Bound!",
        bruteForceBottleneck:
          "Linear scan inspects up to `N` indices one element at a time.",
        coreIdea:
          "Maintain `low = 0`, `high = n - 1`, and `ans = n`. On each iteration, compute `mid = low + (high - low) / 2`. If `nums[mid] >= target`, record `ans = mid` and search left (`high = mid - 1`); else search right (`low = mid + 1`). Return `ans`.",
        eliminatedWork:
          "Skips half the remaining sorted window each step, finishing in `O(log N)` comparisons.",
        techniqueUsed: "Lower-Bound Binary Search",
        whyItWorks:
          "Whenever `nums[mid] == target`, because values are distinct, `nums[0..mid-1]` are all `< target` so subsequent steps only increase `low` until returning `mid`. When `target` is absent, `ans` converges to the smallest index exceeding `target` (or `n` if none).",
        comparisonWithBruteForce:
          "Speeds up search from `O(N)` to `O(log N)` using identical `O(1)` extra space.",
      },
      visual: {
        title: "Lower-Bound Binary Search on nums = [1, 3, 5, 6], target = 5",
        caption:
          "low=0, high=3 -> mid=1 (3<5 -> low=2) -> mid=2 (5>=5 -> ans=2, high=1) -> loop exits, return 2.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "pruned", highlight: "dim" },
            { index: "1", value: "3", address: "mid1 < 5", highlight: "warn" },
            { index: "2", value: "5", address: "mid2 >= 5 (ans=2)", highlight: "success" },
            { index: "3", value: "6", address: "pruned", highlight: "dim" },
          ],
          pointers: [
            { label: "ans = 2", cellIndex: 2, color: "success" },
          ],
          bracket: { from: 2, to: 3, label: "After Step 1: window [2..3]" },
        },
        components: [
          {
            label: "Unified Lower-Bound Rule",
            desc: "nums[mid] >= target updates ans = mid and shrinks left; nums[mid] < target moves low right.",
          },
          {
            label: "Convergence Property",
            desc: "At termination low == ans always holds, pointing to target or its exact insert slot.",
          },
        ],
        walkthroughSteps: [
          "For target = 5: Step 1 checks mid = 1 (3 < 5 -> low = 2); Step 2 checks mid = 2 (5 >= 5 -> ans = 2, high = 1); returns 2.",
          "For target = 2: Step 1 mid = 1 (3 >= 2 -> ans = 1, high = 0); Step 2 mid = 0 (1 < 2 -> low = 1); returns 1.",
          "For target = 7: ans never updates from default n = 4, returning 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `n = nums.size()`, `low = 0`, `high = n - 1`, and `ans = n`.",
          "While `low <= high`: compute `mid = low + (high - low) / 2`.",
          "If `nums[mid] >= target`, store `ans = mid` and move `high = mid - 1`.",
          "Else move `low = mid + 1`.",
          "Return `ans`.",
        ],
        pseudocode: `function searchInsert(nums, target):
    low = 0, high = n - 1, ans = n
    while low <= high:
        mid = low + (high - low) / 2
        if nums[mid] >= target:
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int searchInsert(vector<int> &nums, int target) {
        int n = static_cast<int>(nums.size());
        int low = 0;
        int high = n - 1;
        int ans = n; // Insert at end if target is greater than all elements

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] >= target) {
                ans = mid;       // Candidate found; check left half for tighter position
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int searchInsert(int[] nums, int target) {
        int n = nums.length;
        int low = 0;
        int high = n - 1;
        int ans = n; // Insert at end if target is greater than all elements

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] >= target) {
                ans = mid;       // Candidate found; check left half for tighter position
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Alternatively, you can return `mid` early on `nums[mid] == target` (since values are distinct) and return `low` after the loop.",
          "Keeping the clean `ans = n` Lower-Bound pattern avoids separate equality branching and works even if duplicates were present.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical Lower-Bound binary search returning `0..n`.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Halves the search interval each iteration (`<= 17` checks for `N = 10^5`).",
        spaceExplanation:
          "Only constant scalar indices are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan for first `nums[i] >= target`",
          optimized: "Lower-bound Binary Search",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimalist sequential loop",
          optimized: "Logarithmic time; naturally handles insert-at-0 and insert-at-n boundaries",
        },
        {
          parameter: "Limitations",
          bruteForce: "Linear time on large inputs",
          optimized: "Assumes ascending sorted array",
        },
      ],
      preferableReason:
        "Lower-Bound Binary Search solves both presence and sorted-insertion queries simultaneously in `O(log N)` time and `O(1)` space.",
      tradeoffNote:
        "If `target` is frequently present near the middle, adding an early `if (nums[mid] == target) return mid;` saves a couple of trailing iterations while keeping the worst-case bound `O(log N)`.",
    },
    takeaways: {
      keyConcept:
        "Search Insert Position IS Lower Bound: the smallest index `i` where `nums[i] >= target` (or `n` if none).",
      algorithmicPattern: "Lower-Bound Binary Search",
      commonMistakes: [
        "Returning `-1` instead of `low` / `ans` when `target` is not found.",
        "Confusing `<` vs `<=` and shifting `low` past the first element greater than `target`.",
      ],
      edgeCases: [
        "`target < nums[0]` (e.g. `target = 0` in `[1, 3, 5, 6]`) -> returns `0`.",
        "`target > nums[n - 1]` -> returns `n`.",
        "Single-element array `[5]` with `target = 2` (`0`), `5` (`0`), `8` (`1`).",
      ],
      interviewTips: [
        "Explicitly connect this problem to `lower-bound-`: recognizing standard primitives avoids reinventing binary search boundary conditions.",
        "Trace `target = 0` and `target = 7` on `[1, 3, 5, 6]` to verify both boundary indices (`0` and `n`).",
      ],
      relatedProblemIds: [
        "lower-bound-",
        "floor-and-ceil-in-sorted-array",
        "search-x-in-sorted-array",
      ],
    },
  },
  {
    id: "floor-and-ceil-in-sorted-array",
    sequenceNumber: 109,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--logic-building",
    topicTitle: "Logic Building",
    title: "Floor and Ceil in Sorted Array",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/floor-and-ceil-in-sorted-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an ascending sorted integer array `nums` and a target integer `x`, find both the **floor** of `x` (largest value in `nums` that is `<= x`) and the **ceil** of `x` (smallest value in `nums` that is `>= x`). If either does not exist, use `-1` for that value.",
      inputFormat:
        "A sorted ascending array `nums` and an integer `x`.",
      outputFormat:
        "Return a 2-element list/array `[floor, ceil]` (printed as `floor ceil` in sample output), using `-1` when a bound does not exist.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "0 < nums[i], x < 10^5",
        "nums is sorted in ascending order",
      ],
      examples: [
        {
          input: "nums = [3, 4, 4, 7, 8, 10], x = 5",
          output: "[4, 7]",
          explanation:
            "Largest value <= 5 is 4 (floor); smallest value >= 5 is 7 (ceil).",
        },
        {
          input: "nums = [3, 4, 4, 7, 8, 10], x = 8",
          output: "[8, 8]",
          explanation:
            "8 itself exists in `nums`, so both floor (<= 8) and ceil (>= 8) equal 8.",
        },
        {
          input: "nums = [2, 4, 6, 8, 10, 12, 14], x = 1",
          output: "[-1, 2]",
          explanation:
            "No element is <= 1 so floor is -1; smallest element >= 1 is 2.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> getFloorAndCeil(vector<int> nums, int x)` | Java: `public int[] getFloorAndCeil(int[] nums, int x)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Scan Tracking Max <= x and First >= x",
      intuition: {
        thinking:
          "Walking through `nums` from left to right, values increase monotonically: every value `<= x` becomes our new best floor, and the very first value `>= x` is our ceil.",
        coreIdea:
          "Initialize `floorVal = -1` and `ceilVal = -1`. Scan `nums[i]` left-to-right: if `nums[i] <= x`, set `floorVal = nums[i]`; if `nums[i] >= x` and `ceilVal == -1`, set `ceilVal = nums[i]`. Return `{floorVal, ceilVal}`.",
        whyItWorks:
          "Because `nums` is sorted ascending, the last value `<= x` encountered during a left-to-right sweep is the maximum value `<= x`, and the first value `>= x` encountered is the minimum value `>= x`.",
      },
      visual: {
        title: "Linear Scan Floor & Ceil on nums = [3, 4, 4, 7, 8, 10], x = 5",
        caption:
          "floorVal updates through 3 -> 4 -> 4 (values <= 5); ceilVal locks onto first >= 5 at 7.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "3", address: "3<=5 (flr=3)", highlight: "accent" },
            { index: "1", value: "4", address: "4<=5 (flr=4)", highlight: "accent" },
            { index: "2", value: "4", address: "4<=5 (flr=4)", highlight: "success" },
            { index: "3", value: "7", address: "7>=5 (ceil=7)", highlight: "warn" },
            { index: "4", value: "8", address: "skipped", highlight: "dim" },
            { index: "5", value: "10", address: "skipped", highlight: "dim" },
          ],
          pointers: [
            { label: "floor = 4", cellIndex: 2, color: "success" },
            { label: "ceil = 7", cellIndex: 3, color: "warn" },
          ],
          bracket: { from: 0, to: 3, label: "Transition between <= 5 and >= 5" },
        },
        components: [
          {
            label: "floorVal Tracker",
            desc: "Updates whenever nums[i] <= x; ends holding the largest value <= x (or -1 if none).",
          },
          {
            label: "ceilVal First-Hit Latch",
            desc: "Records the first value >= x and allows an immediate break once nums[i] > x.",
          },
        ],
        walkthroughSteps: [
          "Indices 0..2 (3, 4, 4) are all <= 5, updating floorVal to 4.",
          "Index 3 holds 7 >= 5, setting ceilVal = 7.",
          "Because nums is sorted, we can stop scanning once a value > x is reached, though worst-case (x > nums[n-1]) still scans all n elements.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `floorVal = -1` and `ceilVal = -1`.",
          "Iterate through each `val` in `nums`: if `val <= x`, assign `floorVal = val`.",
          "If `val >= x`, set `ceilVal = val` and `break` (remaining values are `>= val >= x`).",
          "Return `[floorVal, ceilVal]`.",
        ],
        pseudocode: `function getFloorAndCeilBrute(nums, x):
    floorVal = -1, ceilVal = -1
    for each val in nums:
        if val <= x:
            floorVal = val
        if val >= x:
            ceilVal = val
            break
    return [floorVal, ceilVal]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> getFloorAndCeil(vector<int> nums, int x) {
        int floorVal = -1;
        int ceilVal = -1;

        for (int val : nums) {
            if (val <= x) {
                floorVal = val;
            }
            if (val >= x) {
                ceilVal = val;
                break; // First element >= x is the smallest possible ceil
            }
        }
        return {floorVal, ceilVal};
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] getFloorAndCeil(int[] nums, int x) {
        int floorVal = -1;
        int ceilVal = -1;

        for (int val : nums) {
            if (val <= x) {
                floorVal = val;
            }
            if (val >= x) {
                ceilVal = val;
                break; // First element >= x is the smallest possible ceil
            }
        }
        return new int[]{floorVal, ceilVal};
    }
}`,
        lineByLineNotes: [
          "Notice that if `val == x`, BOTH `if (val <= x)` and `if (val >= x)` execute in the same iteration, correctly setting `[x, x]` before breaking.",
          "Breaking on `val >= x` halves average work, yet worst-case (`x > nums.back()`) still visits all `N` elements.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical early-breaking linear scans returning `{floorVal, ceilVal}`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Scans up to all `N` elements when `x` exceeds `nums[n - 1]`.",
        spaceExplanation:
          "Only two scalar output values are maintained.",
      },
    },
    optimized: {
      label: "Dual Binary Search (Floor <= x & Ceil >= x)",
      intuition: {
        thinking:
          "Ceil is literally Lower Bound's value (`smallest nums[mid] >= x`), while Floor is its symmetric mirror (`largest nums[mid] <= x`)! Running binary search finds each bound in `O(log N)` comparisons.",
        bruteForceBottleneck:
          "Linear scan steps through all elements smaller than `x`, taking `O(N)` worst-case time.",
        coreIdea:
          "Run two clean binary searches (or a single binary search updating `floorVal` when `nums[mid] <= x` and `ceilVal` when `nums[mid] >= x`): for floor, whenever `nums[mid] <= x`, save `floorVal = nums[mid]` and move right (`low = mid + 1`); for ceil, whenever `nums[mid] >= x`, save `ceilVal = nums[mid]` and move left (`high = mid - 1`).",
        eliminatedWork:
          "Replaces `O(N)` sequential stepping with `O(log N)` interval halving.",
        techniqueUsed: "Symmetric Floor & Ceil Binary Search",
        whyItWorks:
          "During a standard binary search for `x`: if `nums[mid] == x`, both floor and ceil equal `x`; if `nums[mid] < x`, `nums[mid]` is a valid floor candidate so we update `floorVal = nums[mid]` and push `low = mid + 1`; if `nums[mid] > x`, `nums[mid]` is a valid ceil candidate so we update `ceilVal = nums[mid]` and push `high = mid - 1`. Remarkably, a SINGLE `O(log N)` loop simultaneously computes both!",
        comparisonWithBruteForce:
          "Improves time complexity from `O(N)` to `O(log N)` in a single binary-search pass while maintaining `O(1)` auxiliary space.",
      },
      visual: {
        title: "Single-Pass Binary Search Floor & Ceil on nums = [3, 4, 4, 7, 8, 10], x = 5",
        caption:
          "mid=2 (4<5 -> flr=4, low=3) -> mid=4 (8>5 -> ceil=8, high=3) -> mid=3 (7>5 -> ceil=7, high=2) -> [4, 7].",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "3", address: "pruned", highlight: "dim" },
            { index: "1", value: "4", address: "pruned", highlight: "dim" },
            { index: "2", value: "4", address: "mid1<5: flr=4", highlight: "success" },
            { index: "3", value: "7", address: "mid3>5: ceil=7", highlight: "warn" },
            { index: "4", value: "8", address: "mid2>5: ceil=8", highlight: "dim" },
            { index: "5", value: "10", address: "pruned", highlight: "dim" },
          ],
          pointers: [
            { label: "floor = 4", cellIndex: 2, color: "success" },
            { label: "ceil = 7", cellIndex: 3, color: "warn" },
          ],
          bracket: { from: 2, to: 3, label: "Converged Floor (4) & Ceil (7)" },
        },
        components: [
          {
            label: "Left-Branch Floor Update",
            desc: "When nums[mid] < x, nums[mid] tightens floorVal before moving low = mid + 1.",
          },
          {
            label: "Right-Branch Ceil Update",
            desc: "When nums[mid] > x, nums[mid] tightens ceilVal before moving high = mid - 1.",
          },
        ],
        walkthroughSteps: [
          "Step 1 [0..5]: mid = 2 (4 < 5) sets floorVal = 4 and shrinks to [3..5].",
          "Step 2 [3..5]: mid = 4 (8 > 5) sets ceilVal = 8 and shrinks to [3..3].",
          "Step 3 [3..3]: mid = 3 (7 > 5) tightens ceilVal = 7 and exits with [4, 7].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `low = 0`, `high = n - 1`, `floorVal = -1`, `ceilVal = -1`.",
          "While `low <= high`: compute `mid = low + (high - low) / 2`.",
          "If `nums[mid] == x`, both bounds equal `x`, so return `[x, x]`.",
          "If `nums[mid] < x`, update `floorVal = nums[mid]` and set `low = mid + 1`.",
          "Else (`nums[mid] > x`), update `ceilVal = nums[mid]` and set `high = mid - 1`.",
          "Return `[floorVal, ceilVal]`.",
        ],
        pseudocode: `function getFloorAndCeil(nums, x):
    low = 0, high = n - 1
    floorVal = -1, ceilVal = -1
    while low <= high:
        mid = low + (high - low) / 2
        if nums[mid] == x:
            return [x, x]
        else if nums[mid] < x:
            floorVal = nums[mid]
            low = mid + 1
        else:
            ceilVal = nums[mid]
            high = mid - 1
    return [floorVal, ceilVal]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> getFloorAndCeil(vector<int> nums, int x) {
        int low = 0;
        int high = static_cast<int>(nums.size()) - 1;
        int floorVal = -1;
        int ceilVal = -1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == x) {
                return {x, x}; // Exact match is simultaneously floor and ceil
            } else if (nums[mid] < x) {
                floorVal = nums[mid]; // Tightest known value <= x
                low = mid + 1;
            } else {
                ceilVal = nums[mid];  // Tightest known value >= x
                high = mid - 1;
            }
        }
        return {floorVal, ceilVal};
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] getFloorAndCeil(int[] nums, int x) {
        int low = 0;
        int high = nums.length - 1;
        int floorVal = -1;
        int ceilVal = -1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == x) {
                return new int[]{x, x}; // Exact match is simultaneously floor and ceil
            } else if (nums[mid] < x) {
                floorVal = nums[mid]; // Tightest known value <= x
                low = mid + 1;
            } else {
                ceilVal = nums[mid];  // Tightest known value >= x
                high = mid - 1;
            }
        }
        return new int[]{floorVal, ceilVal};
    }
}`,
        lineByLineNotes: [
          "Because `nums[mid] < x` always yields a value strictly greater than any previous `floorVal` (we moved right from previous `low`), `floorVal` strictly improves whenever updated.",
          "Similarly, moving left (`high = mid - 1`) guarantees every new `ceilVal` is less than or equal to the prior `ceilVal`.",
          "Warning: this single-pass shortcut relies on returning VALUES, not indices—when duplicates exist and you need the FIRST/LAST *index* of `x`, separate Lower/Upper Bound searches are required.",
        ],
        equivalenceNote:
          "Both C++ and Java compute `[floorVal, ceilVal]` in a single `O(log N)` binary search loop.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Single binary search halves `[low..high]` on each iteration, running in at most `ceil(log2(N + 1))` steps.",
        spaceExplanation:
          "Uses only scalar integers (`low`, `high`, `mid`, `floorVal`, `ceilVal`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Single linear scan tracking `<= x` and first `>= x`",
          optimized: "Single-pass Binary Search tightening `floorVal` and `ceilVal`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple sequential sweep",
          optimized: "Finds both floor and ceil simultaneously in one `O(log N)` search",
        },
        {
          parameter: "Limitations",
          bruteForce: "Linear scan degrades for `N = 10^5`",
          optimized: "Returns values rather than exact duplicate boundary indices",
        },
      ],
      preferableReason:
        "Binary search computes both Floor and Ceil simultaneously in one `O(log N)` pass with zero auxiliary memory.",
      tradeoffNote:
        "Notice the subtlety: returning `[x, x]` early on `nums[mid] == x` works cleanly here because the problem asks for *values* (`floorVal, ceilVal`), whereas index-based queries like First/Last Occurrence must continue searching past `mid`.",
    },
    takeaways: {
      keyConcept:
        "During a standard binary search for `x`, every left-side probe (`nums[mid] < x`) tightens Floor while every right-side probe (`nums[mid] > x`) tightens Ceil.",
      algorithmicPattern: "Bidirectional Bound Tightening in Binary Search",
      commonMistakes: [
        "Returning indices (`mid`) instead of element values (`nums[mid]`) in `[floor, ceil]`.",
        "Forgetting `-1` defaults when `x < nums[0]` (floor missing) or `x > nums[n - 1]` (ceil missing).",
      ],
      edgeCases: [
        "`x < nums[0]` -> `[-1, nums[0]]`.",
        "`x > nums[n - 1]` -> `[nums[n - 1], -1]`.",
        "Exact match `x == nums[i]` -> `[x, x]`.",
      ],
      interviewTips: [
        "Explain why a single binary search loop handles both bounds here (each comparison tightens one bound and discards the worse side).",
        "Clarify that if `-1` could ever be a valid array element (in unconstrained integer arrays), you'd track `floorIdx = -1` and convert to value at the end!",
      ],
      relatedProblemIds: [
        "lower-bound-",
        "upper-bound",
        "search-insert-position",
        "first-and-last-occurrence",
      ],
    },
  },
  {
    id: "first-and-last-occurrence",
    sequenceNumber: 110,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--logic-building",
    topicTitle: "Logic Building",
    title: "First and last occurrence",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/first-and-last-occurrence",
      leetcodeUrl:
        "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/last-occurrence-in-a-sorted-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `nums` sorted in non-decreasing order and a `target` value, find and return the 0-based `[first, last]` index range where `target` appears. If `target` is not present in `nums`, return `[-1, -1]`.",
      inputFormat:
        "A non-decreasing integer array `nums` (possibly empty) and an integer `target`.",
      outputFormat:
        "Return a 2-element array `[firstIdx, lastIdx]`, or `[-1, -1]` if `target` is absent.",
      constraints: [
        "0 <= nums.length <= 10^5",
        "-10^9 <= nums[i] <= 10^9",
        "nums is sorted in non-decreasing order",
        "-10^9 <= target <= 10^9",
      ],
      examples: [
        {
          input: "nums = [5, 7, 7, 8, 8, 10], target = 8",
          output: "[3, 4]",
          explanation: "8 first appears at index 3 and last appears at index 4.",
        },
        {
          input: "nums = [5, 7, 7, 8, 8, 10], target = 6",
          output: "[-1, -1]",
          explanation: "6 does not appear anywhere in `nums`.",
        },
        {
          input: "nums = [5, 7, 7, 8, 8, 10], target = 5",
          output: "[0, 0]",
          explanation:
            "5 appears once at index 0, so both first and last indices are 0.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> searchRange(vector<int> &nums, int target)` | Java: `public int[] searchRange(int[] nums, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Scan Recording First and Last Match",
      intuition: {
        thinking:
          "Scanning left to right from `0` to `n - 1` naturally visits the first occurrence before all others and the last occurrence after all others.",
        coreIdea:
          "Initialize `first = -1` and `last = -1`. Loop `i = 0 .. n-1`: whenever `nums[i] == target`, set `if (first == -1) first = i;` and unconditionally update `last = i`. Return `{first, last}`.",
        whyItWorks:
          "The first match triggers `first == -1` once, locking `first`, while `last` continues updating until the rightmost match.",
      },
      visual: {
        title: "Linear Scan Range on nums = [5, 7, 7, 8, 8, 10], target = 8",
        caption:
          "first locks at index 3; last updates at 3 then 4 -> returns [3, 4].",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "5", address: "!= 8", highlight: "dim" },
            { index: "1", value: "7", address: "!= 8", highlight: "dim" },
            { index: "2", value: "7", address: "!= 8", highlight: "dim" },
            { index: "3", value: "8", address: "first=3, last=3", highlight: "success" },
            { index: "4", value: "8", address: "last=4", highlight: "success" },
            { index: "5", value: "10", address: "!= 8", highlight: "dim" },
          ],
          pointers: [
            { label: "first=3", cellIndex: 3, color: "success" },
            { label: "last=4", cellIndex: 4, color: "accent" },
          ],
          bracket: { from: 3, to: 4, label: "Matched Range [3..4]" },
        },
        components: [
          {
            label: "first Latch",
            desc: "Assigned only on the initial match (when first == -1).",
          },
          {
            label: "last Tracker",
            desc: "Overwritten on every match until target block ends.",
          },
        ],
        walkthroughSteps: [
          "Indices 0..2 fail equality with 8.",
          "Index 3 matches 8: first = 3, last = 3.",
          "Index 4 matches 8: first stays 3, last becomes 4; index 5 finishes and returns [3, 4].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `first = -1`, `last = -1`.",
          "Loop `i = 0` to `nums.size() - 1`: if `nums[i] == target`, set `if (first == -1) first = i;` and `last = i`.",
          "Return `[first, last]`.",
        ],
        pseudocode: `function searchRangeBrute(nums, target):
    first = -1, last = -1
    for i = 0 to n - 1:
        if nums[i] == target:
            if first == -1: first = i
            last = i
    return [first, last]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> searchRange(vector<int> &nums, int target) {
        int first = -1, last = -1;
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            if (nums[i] == target) {
                if (first == -1) first = i;
                last = i;
            }
        }
        return {first, last};
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] searchRange(int[] nums, int target) {
        int first = -1, last = -1;
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == target) {
                if (first == -1) first = i;
                last = i;
            }
        }
        return new int[]{first, last};
    }
}`,
        lineByLineNotes: [
          "Automatically returns `[-1, -1]` when `nums` is empty (`nums.length == 0`).",
          "Scans all `N` elements in `O(N)` time even when target sits at index 0.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same single linear scan returning `[first, last]`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Visits every index `0..N-1` in linear time.",
        spaceExplanation:
          "Uses only scalar index variables `first`, `last`, and `i`.",
      },
    },
    optimized: {
      label: "Two Directional Binary Searches (`findFirst` + `findLast`)",
      intuition: {
        thinking:
          "When `nums[mid] == target`, instead of stopping immediately, we can ask two separate questions: (1) Could `target` appear further LEFT? Record `first = mid` and set `high = mid - 1`. (2) Could `target` appear further RIGHT? Record `last = mid` and set `low = mid + 1`!",
        bruteForceBottleneck:
          "Linear scanning spends `O(N)` time walking past millions of non-target or duplicate elements.",
        coreIdea:
          "Run `findFirst(nums, target)`: binary search where on `nums[mid] == target` we save `first = mid` and push `high = mid - 1`. If `first == -1`, early-return `[-1, -1]`. Otherwise run `findLast(nums, target)` where on `nums[mid] == target` we save `last = mid` and push `low = mid + 1`.",
        eliminatedWork:
          "Locates both endpoints of an arbitrarily large duplicate block in `2 * O(log N)` probes instead of `O(N)` linear steps.",
        techniqueUsed: "Biased Binary Search (Left-Biased + Right-Biased)",
        whyItWorks:
          "When searching for the leftmost match, if `nums[mid] == target`, no index `> mid` can be earlier than `mid`, so cutting right (`high = mid - 1`) preserves correctness; symmetrically for the rightmost match, cutting left (`low = mid + 1`) finds the maximum matching index. (Alternatively, `[lowerBound(target), upperBound(target) - 1]` works identically.)",
        comparisonWithBruteForce:
          "Improves runtime from `O(N)` to `O(log N)` even if the entire array consists of `target` duplicates, while staying `O(1)` space.",
      },
      visual: {
        title: "Biased Binary Searches on nums = [5, 7, 7, 8, 8, 10], target = 8",
        caption:
          "findFirst shrinks left after hitting idx 4 -> idx 3; findLast pushes right from idx 3 -> idx 4.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "5", address: "pruned", highlight: "dim" },
            { index: "1", value: "7", address: "pruned", highlight: "dim" },
            { index: "2", value: "7", address: "< 8", highlight: "warn" },
            { index: "3", value: "8", address: "first = 3", highlight: "success" },
            { index: "4", value: "8", address: "last = 4", highlight: "success" },
            { index: "5", value: "10", address: "> 8", highlight: "warn" },
          ],
          pointers: [
            { label: "first = 3", cellIndex: 3, color: "success" },
            { label: "last = 4", cellIndex: 4, color: "accent" },
          ],
          bracket: { from: 3, to: 4, label: "Target Occurrence Block [3..4]" },
        },
        components: [
          {
            label: "findFirst (high = mid - 1 on hit)",
            desc: "Saves mid and forces search strictly left to isolate the leftmost 8.",
          },
          {
            label: "findLast (low = mid + 1 on hit)",
            desc: "Saves mid and forces search strictly right to isolate the rightmost 8.",
          },
        ],
        walkthroughSteps: [
          "findFirst on [0..5]: mid=2 (7<8 -> low=3) -> mid=4 (8==8 -> first=4, high=3) -> mid=3 (8==8 -> first=3, high=2) -> returns 3.",
          "Since first != -1, run findLast on [0..5]: mid=2 (7<8 -> low=3) -> mid=4 (8==8 -> last=4, low=5) -> mid=5 (10>8 -> high=4) -> returns 4.",
          "Combines both bounds into [3, 4] in O(log N) time.",
        ],
      },
      algorithm: {
        steps: [
          "Define `findBound(nums, target, findFirst)` using binary search `[0 .. n-1]`.",
          "On `nums[mid] == target`, record `ans = mid`; if `findFirst` is true set `high = mid - 1`, else set `low = mid + 1`.",
          "Call `first = findBound(nums, target, true)`; if `first == -1`, return `[-1, -1]` immediately.",
          "Call `last = findBound(nums, target, false)` and return `[first, last]`.",
        ],
        pseudocode: `function findBound(nums, target, findFirst):
    low = 0, high = n - 1, ans = -1
    while low <= high:
        mid = low + (high - low) / 2
        if nums[mid] == target:
            ans = mid
            if findFirst: high = mid - 1
            else: low = mid + 1
        else if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return ans

function searchRange(nums, target):
    first = findBound(nums, target, true)
    if first == -1: return [-1, -1]
    last = findBound(nums, target, false)
    return [first, last]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    int findBound(const vector<int>& nums, int target, bool findFirst) {
        int low = 0;
        int high = static_cast<int>(nums.size()) - 1;
        int ans = -1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) {
                ans = mid; // Valid match; keep biasing toward desired side
                if (findFirst) {
                    high = mid - 1;
                } else {
                    low = mid + 1;
                }
            } else if (nums[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
    }

public:
    vector<int> searchRange(vector<int> &nums, int target) {
        int first = findBound(nums, target, true);
        if (first == -1) return {-1, -1}; // Early exit skips second search when absent
        int last = findBound(nums, target, false);
        return {first, last};
    }
};`,
        java: `import java.util.*;

class Solution {
    private int findBound(int[] nums, int target, boolean findFirst) {
        int low = 0;
        int high = nums.length - 1;
        int ans = -1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) {
                ans = mid; // Valid match; keep biasing toward desired side
                if (findFirst) {
                    high = mid - 1;
                } else {
                    low = mid + 1;
                }
            } else if (nums[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
    }

    public int[] searchRange(int[] nums, int target) {
        int first = findBound(nums, target, true);
        if (first == -1) return new int[]{-1, -1}; // Early exit skips second search when absent
        int last = findBound(nums, target, false);
        return new int[]{first, last};
    }
}`,
        lineByLineNotes: [
          "Parameterizing `findBound(..., findFirst)` eliminates code duplication between left-bound and right-bound searches.",
          "If `nums` is empty (`size == 0`), `high = -1 < low = 0` skips the loop and returns `-1`, producing `[-1, -1]` without a special `if` guard.",
          "Early-returning when `first == -1` halves the work on absent targets.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical parameterized binary searches returning `[first, last]`.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Performs at most two `O(log N)` binary searches regardless of how many duplicates equal `target`.",
        spaceExplanation:
          "Constant scalar variables only.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan maintaining `first` and `last` indices",
          optimized: "Two biased binary searches (`findFirst`, `findLast`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimalist 1-loop code",
          optimized: "Guarantees `O(log N)` even when 100% of array equals `target`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Slow on large arrays",
          optimized: "Slightly more branching; requires sorted input",
        },
      ],
      preferableReason:
        "Two biased binary searches strictly satisfy the `O(log N)` time constraint even when the target repeats `O(N)` times (where expanding linearly outward from one binary-search hit would degrade to `O(N)`).",
      tradeoffNote:
        "Never find one occurrence with binary search and expand left/right with `while` loops—on `[8, 8, ..., 8]`, that naive expansion degrades back to `O(N)`. Always run two binary searches!",
    },
    takeaways: {
      keyConcept:
        "Do NOT stop when `nums[mid] == target`: store `ans = mid`, then bias `high = mid - 1` for the first occurrence and `low = mid + 1` for the last occurrence.",
      algorithmicPattern: "Biased Binary Search (First & Last Occurrence)",
      commonMistakes: [
        "Binary searching one hit and expanding linearly (`l--`, `r++`), which breaks the `O(log N)` guarantee on `[k, k, ..., k]`.",
        "Using `lowerBound(target)` without checking `lb == n || nums[lb] != target` before calling `upperBound(target) - 1`.",
        "Forgetting empty array input `nums = []` (must return `[-1, -1]`).",
      ],
      edgeCases: [
        "Empty array `[]` -> `[-1, -1]`.",
        "All elements equal to target `[8, 8, 8, 8], target = 8` -> `[0, 3]`.",
        "Single occurrence `[5, 7, 8], target = 5` -> `[0, 0]`.",
      ],
      interviewTips: [
        "Explicitly mention why linear expansion from a single hit fails `O(log N)` on duplicate-heavy arrays.",
        "Note that `Count Occurrences in a Sorted Array` is directly `last - first + 1` (or `0` when `first == -1`).",
      ],
      relatedProblemIds: [
        "count-occurrences-in-a-sorted-array",
        "lower-bound-",
        "upper-bound",
      ],
    },
  },
  {
    id: "search-in-rotated-sorted-array-i",
    sequenceNumber: 111,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--logic-building",
    topicTitle: "Logic Building",
    title: "Search in rotated sorted array-I",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Rotated Array Search"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/search-in-rotated-sorted-array-i",
      leetcodeUrl:
        "https://leetcode.com/problems/search-in-rotated-sorted-array/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/search-in-rotated-sorted-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` containing distinct elements that was originally sorted in ascending order and then rotated at some unknown pivot, find the 0-based index of target value `k` in `nums`. Return `-1` if `k` is not present.",
      inputFormat:
        "A rotated ascending array `nums` of distinct integers and an integer target `k`.",
      outputFormat:
        "Return the 0-based index of `k` if present, or `-1` otherwise.",
      constraints: [
        "1 <= nums.length <= 10^4",
        "-10^4 <= nums[i] <= 10^4",
        "All values of nums are unique",
        "nums is an ascending array that is possibly rotated",
        "-10^4 <= k <= 10^4",
      ],
      examples: [
        {
          input: "nums = [4, 5, 6, 7, 0, 1, 2], k = 0",
          output: "4",
          explanation: "0 is located at index 4.",
        },
        {
          input: "nums = [4, 5, 6, 7, 0, 1, 2], k = 3",
          output: "-1",
          explanation: "3 does not exist in `nums`, so return -1.",
        },
        {
          input: "nums = [4, 5, 6, 7, 0, 1, 2], k = 5",
          output: "1",
          explanation: "5 is located at index 1.",
        },
      ],
      starterSignatureNote:
        "C++: `int search(vector<int> &nums, int k)` | Java: `public int search(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Scan Across Rotated Segments",
      intuition: {
        thinking:
          "Rotation breaks global sorted order, so a naive solution ignores the pivot completely and checks every index sequentially.",
        coreIdea:
          "Iterate `i = 0 .. n-1`; return `i` if `nums[i] == k`, or `-1` after checking all indices.",
        whyItWorks:
          "Sequential equality checking makes no order assumptions and visits every position.",
      },
      visual: {
        title: "Linear Scan on nums = [4, 5, 6, 7, 0, 1, 2], k = 0",
        caption:
          "Inspects indices 0, 1, 2, 3 before matching target 0 at index 4.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "4", address: "!=0", highlight: "dim" },
            { index: "1", value: "5", address: "!=0", highlight: "dim" },
            { index: "2", value: "6", address: "!=0", highlight: "dim" },
            { index: "3", value: "7", address: "!=0", highlight: "dim" },
            { index: "4", value: "0", address: "match!", highlight: "success" },
            { index: "5", value: "1", address: "unvisited", highlight: "dim" },
            { index: "6", value: "2", address: "unvisited", highlight: "dim" },
          ],
          pointers: [{ label: "i=4 (hit)", cellIndex: 4, color: "success" }],
          bracket: { from: 0, to: 4, label: "Sequential Scan [0..4]" },
        },
        components: [
          {
            label: "Pivot-Agnostic Loop",
            desc: "Scans across the 7 -> 0 drop without leveraging sorted halves.",
          },
          {
            label: "O(N) Comparisons",
            desc: "Always checks up to N elements when k is near the end or missing.",
          },
        ],
        walkthroughSteps: [
          "Checks indices 0 (4), 1 (5), 2 (6), and 3 (7) against k = 0.",
          "Matches nums[4] = 0 and returns 4.",
          "For k = 3, visits all 7 elements before returning -1.",
        ],
      },
      algorithm: {
        steps: [
          "Iterate `i` from `0` to `n - 1`.",
          "If `nums[i] == k`, return `i`.",
          "Return `-1` if no match was found.",
        ],
        pseudocode: `function searchBrute(nums, k):
    for i = 0 to n - 1:
        if nums[i] == k:
            return i
    return -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int search(vector<int> &nums, int k) {
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            if (nums[i] == k) return i;
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int search(int[] nums, int k) {
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == k) return i;
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Completely ignores the two sorted subarrays created by rotating an ascending array.",
          "Takes `O(N)` worst-case comparisons.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical sequential linear scans.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Checks up to all `N` elements sequentially.",
        spaceExplanation:
          "Scalar loop variable only.",
      },
    },
    optimized: {
      label: "One-Pass Sorted-Half Binary Search",
      intuition: {
        thinking:
          "Wait: in ANY rotated sorted array split at `mid`, AT LEAST ONE of `[low..mid]` or `[mid..high]` MUST be strictly sorted (because the single pivot drop can sit in at most one half!). Once we identify the sorted half via `nums[low] <= nums[mid]`, we can test in `O(1)` whether `k` lies inside its `[min, max]` range—if yes, keep it; if no, discard it and search the other half!",
        bruteForceBottleneck:
          "Linear scan ignores the fact that every slice `[low..high]` has at least one sorted half.",
        coreIdea:
          "Initialize `low = 0`, `high = n - 1`. At `mid`: if `nums[mid] == k`, return `mid`. Otherwise check `nums[low] <= nums[mid]`: if true, `[low..mid]` is sorted—if `nums[low] <= k && k < nums[mid]`, set `high = mid - 1`, else `low = mid + 1`. If false, `[mid..high]` is sorted—if `nums[mid] < k && k <= nums[high]`, set `low = mid + 1`, else `high = mid - 1`.",
        eliminatedWork:
          "Eliminates half of the active window every step without needing a separate pass to locate the pivot.",
        techniqueUsed: "Sorted-Half Identification Binary Search",
        whyItWorks:
          "Because all elements are distinct and there is at most one rotation breakpoint (`nums[p] > nums[p+1]`), comparing `nums[low] <= nums[mid]` accurately partitions which side is breakpoint-free (sorted ascending). Boundary comparisons (`nums[low] <= k < nums[mid]` or `nums[mid] < k <= nums[high]`) are exact because a sorted segment contains `k` only within its closed range.",
        comparisonWithBruteForce:
          "Achieves `O(log N)` time in a single binary search pass with `O(1)` space, improving exponentially over `O(N)`.",
      },
      visual: {
        title: "Sorted-Half Binary Search on nums = [4, 5, 6, 7, 0, 1, 2], k = 0",
        caption:
          "Step 1: [4,5,6,7] is sorted (4 <= 7), but 0 not in [4..7] -> discard left, jump to [0, 1, 2] where mid=5 -> mid=4 hits 0!",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "4", address: "sorted [4..7]", highlight: "dim" },
            { index: "1", value: "5", address: "sorted [4..7]", highlight: "dim" },
            { index: "2", value: "6", address: "sorted [4..7]", highlight: "dim" },
            { index: "3", value: "7", address: "mid1 (0 not in [4..7])", highlight: "warn" },
            { index: "4", value: "0", address: "mid3 == 0 (hit)", highlight: "success" },
            { index: "5", value: "1", address: "mid2 (0 < 1)", highlight: "accent" },
            { index: "6", value: "2", address: "high", highlight: "accent" },
          ],
          pointers: [
            { label: "low2", cellIndex: 4, color: "success" },
            { label: "mid2", cellIndex: 5, color: "accent" },
            { label: "high", cellIndex: 6, color: "accent" },
          ],
          bracket: { from: 4, to: 6, label: "Right Half After Step 1 [4..6]" },
        },
        components: [
          {
            label: "Sorted-Half Check (nums[low] <= nums[mid])",
            desc: "4 <= 7 confirms [0..3] is sorted ascending; note <= handles low == mid.",
          },
          {
            label: "Range Exclusion",
            desc: "Since k=0 is not in [4..7], low jumps to mid + 1 = 4, leaving [0, 1, 2].",
          },
        ],
        walkthroughSteps: [
          "Step 1 [0..6]: mid = 3 (nums[3]=7). Left [4..7] is sorted, 0 not in [4..7) -> low = 4.",
          "Step 2 [4..6]: mid = 5 (nums[5]=1). Left [0..1] is sorted (0 <= 1) and 0 in [0..1) -> high = 4.",
          "Step 3 [4..4]: mid = 4 (nums[4]=0 == k) -> returns 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `low = 0` and `high = n - 1`.",
          "While `low <= high`: compute `mid = low + (high - low) / 2`. If `nums[mid] == k`, return `mid`.",
          "Check `if (nums[low] <= nums[mid])` (left half sorted): if `nums[low] <= k && k < nums[mid]`, set `high = mid - 1`; else `low = mid + 1`.",
          "Otherwise (right half `[mid..high]` sorted): if `nums[mid] < k && k <= nums[high]`, set `low = mid + 1`; else `high = mid - 1`.",
          "Return `-1` if `low > high`.",
        ],
        pseudocode: `function search(nums, k):
    low = 0, high = n - 1
    while low <= high:
        mid = low + (high - low) / 2
        if nums[mid] == k: return mid
        if nums[low] <= nums[mid]:
            if nums[low] <= k and k < nums[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            if nums[mid] < k and k <= nums[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int search(vector<int> &nums, int k) {
        int low = 0;
        int high = static_cast<int>(nums.size()) - 1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == k) return mid;

            // Identify which half around mid is strictly sorted
            if (nums[low] <= nums[mid]) {
                if (nums[low] <= k && k < nums[mid]) {
                    high = mid - 1;
                } else {
                    low = mid + 1;
                }
            } else {
                if (nums[mid] < k && k <= nums[high]) {
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int search(int[] nums, int k) {
        int low = 0;
        int high = nums.length - 1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == k) return mid;

            // Identify which half around mid is strictly sorted
            if (nums[low] <= nums[mid]) {
                if (nums[low] <= k && k < nums[mid]) {
                    high = mid - 1;
                } else {
                    low = mid + 1;
                }
            } else {
                if (nums[mid] < k && k <= nums[high]) {
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "The `<=` in `nums[low] <= nums[mid]` is crucial when `low == mid` (e.g., 2-element window `[3, 1]` looking for `k = 1`): if you wrote `<`, it would falsely enter the right-half branch.",
          "Works identically even when the array is rotated `0` times (fully sorted ascending).",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical sorted-half binary search logic in one pass.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Every step eliminates half of `[low..high]`, guaranteeing `O(log N)` comparisons.",
        spaceExplanation:
          "Uses only scalar index variables `low`, `high`, and `mid`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Sequential linear scan",
          optimized: "One-pass Binary Search isolating the sorted half",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even with arbitrary unsorted/duplicate inputs",
          optimized: "Single `O(log N)` pass without finding the pivot separately",
        },
        {
          parameter: "Limitations",
          bruteForce: "Linearly slow for large arrays",
          optimized: "Assumes distinct values (breaks on `nums[low] == nums[mid] == nums[high]`)",
        },
      ],
      preferableReason:
        "One-pass sorted-half binary search matches the optimal `O(log N)` bound cleanly in `O(1)` space and avoids two separate passes.",
      tradeoffNote:
        "If duplicates are permitted, `nums[low] == nums[mid] == nums[high]` hides which half is sorted; see `search-in-rotated-sorted-array-2` for the duplicate-trimming modification.",
    },
    takeaways: {
      keyConcept:
        "At any `mid` in a rotated sorted array with unique values, at least one half (`[low..mid]` or `[mid..high]`) is guaranteed sorted—check it first and test whether `k` falls in its bounds.",
      algorithmicPattern: "Sorted-Half Rotated Binary Search",
      commonMistakes: [
        "Using `nums[low] < nums[mid]` instead of `<=`: fails on 2-element windows `[3, 1]` where `low == mid`.",
        "Checking `k <= nums[high]` without `nums[mid] < k`—since the right half might not contain `k` even if `k <= nums[high]`.",
      ],
      edgeCases: [
        "2-element rotated array `[3, 1]` searching for `1` or `3`.",
        "Unrotated array (`0` rotations), e.g., `[1, 2, 3, 4, 5]`.",
        "1-element array `[1]` searching for `1` (`0`) and `0` (`-1`).",
      ],
      interviewTips: [
        "Walk through `[3, 1], k = 1` out loud to show why `nums[low] <= nums[mid]` uses `<=`.",
        "Explain why a single pass is cleaner than finding the pivot index first and binary searching one half.",
      ],
      relatedProblemIds: [
        "search-in-rotated-sorted-array-2",
        "find-minimum-in-rotated-sorted-array",
        "find-out-how-many-times-the-array-is-rotated",
      ],
    },
  },
  {
    id: "search-in-rotated-sorted-array-2",
    sequenceNumber: 112,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--logic-building",
    topicTitle: "Logic Building",
    title: "Search in rotated sorted array-II",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Rotated Array Search"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/search-in-rotated-sorted-array-2",
      leetcodeUrl:
        "https://leetcode.com/problems/search-in-rotated-sorted-array-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/search-in-rotated-sorted-array-ii",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a non-decreasing integer array `nums` (which may contain duplicate values) that has been rotated at some unknown pivot, and an integer `k`, return `true` if `k` exists in `nums` and `false` otherwise.",
      inputFormat:
        "A possibly duplicate-containing rotated sorted array `nums` and an integer target `k`.",
      outputFormat:
        "Return a boolean (`true` / `false`) indicating whether `k` is present in `nums`.",
      constraints: [
        "1 <= nums.length <= 10^4",
        "-10^4 <= nums[i] <= 10^4",
        "nums is guaranteed to be rotated at some pivot",
        "-10^4 <= k <= 10^4",
      ],
      examples: [
        {
          input: "nums = [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k = 3",
          output: "true",
          explanation: "3 appears in `nums` (at indices 4, 5, 6), so return true.",
        },
        {
          input: "nums = [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k = 10",
          output: "false",
          explanation: "10 does not exist in `nums`, so return false.",
        },
        {
          input: "nums = [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k = 7",
          output: "true",
          explanation: "7 is present at index 0, so return true.",
        },
      ],
      starterSignatureNote:
        "C++: `bool searchInARotatedSortedArrayII(vector<int> &nums, int k)` | Java: `public boolean searchInARotatedSortedArrayII(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Sequential Linear Search",
      intuition: {
        thinking:
          "Because duplicates can hide which half is sorted anyway, a simple sequential check tests `nums[i] == k` across every index without worrying about pivot ambiguity.",
        coreIdea:
          "Scan `i = 0 .. n-1`: return `true` as soon as `nums[i] == k`; return `false` if the loop completes.",
        whyItWorks:
          "Visits every array slot sequentially, regardless of duplicates or rotation position.",
      },
      visual: {
        title: "Linear Scan on nums = [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k = 3",
        caption:
          "Steps through 7, 8, 1, 2 before returning true at index 4.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "7", address: "!=3", highlight: "dim" },
            { index: "1", value: "8", address: "!=3", highlight: "dim" },
            { index: "2", value: "1", address: "!=3", highlight: "dim" },
            { index: "3", value: "2", address: "!=3", highlight: "dim" },
            { index: "4", value: "3", address: "match -> true", highlight: "success" },
            { index: "5", value: "3", address: "unvisited", highlight: "dim" },
            { index: "6", value: "3", address: "unvisited", highlight: "dim" },
            { index: "7", value: "4", address: "unvisited", highlight: "dim" },
            { index: "8", value: "5", address: "unvisited", highlight: "dim" },
            { index: "9", value: "6", address: "unvisited", highlight: "dim" },
          ],
          pointers: [{ label: "first 3", cellIndex: 4, color: "success" }],
          bracket: { from: 0, to: 4, label: "Sequential Check [0..4]" },
        },
        components: [
          {
            label: "Duplicate-Insensitive Check",
            desc: "Linear scan treats duplicates uniformly with O(N) worst-case cost.",
          },
          {
            label: "Boolean Early Return",
            desc: "Exits as soon as any copy of k is seen.",
          },
        ],
        walkthroughSteps: [
          "Checks indices 0 (7), 1 (8), 2 (1), 3 (2) -> none matches 3.",
          "Matches nums[4] = 3 and returns true immediately.",
          "For absent k = 10, scans all 10 elements before returning false.",
        ],
      },
      algorithm: {
        steps: [
          "For each element `x` in `nums`, check `if (x == k)`.",
          "If matched, return `true`.",
          "After scanning the whole array, return `false`.",
        ],
        pseudocode: `function searchIIBrute(nums, k):
    for each x in nums:
        if x == k:
            return true
    return false`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool searchInARotatedSortedArrayII(vector<int> &nums, int k) {
        for (int val : nums) {
            if (val == k) return true;
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean searchInARotatedSortedArrayII(int[] nums, int k) {
        for (int val : nums) {
            if (val == k) return true;
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Always `O(N)` whenever `k` is absent or near the end, even when duplicates are sparse.",
          "Does not exploit sorted halves at all.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical range-based linear scans.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Scans up to all `N` elements even when all values are distinct.",
        spaceExplanation:
          "Uses zero extra space.",
      },
    },
    optimized: {
      label: "Sorted-Half Binary Search with Ambiguous-Edge Shrinking",
      intuition: {
        thinking:
          "Why does Rotated Search I fail with duplicates? Take `[3, 1, 2, 3, 3, 3, 3]`, `k = 1`: `nums[low] == nums[mid] == nums[high] == 3`, so `nums[low] <= nums[mid]` holds even though the left half `[3, 1, 2, 3]` is NOT sorted! Yet since we already checked `nums[mid] != k`, BOTH `nums[low]` and `nums[high]` also cannot equal `k`—meaning we can safely trim `low++` and `high--` until the ambiguity disappears!",
        bruteForceBottleneck:
          "Linear scan takes `O(N)` on EVERY input, even when duplicates are rare or absent.",
        coreIdea:
          "Run binary search `[low..high]`. First check `if (nums[mid] == k) return true`. Next, if `nums[low] == nums[mid] && nums[mid] == nums[high]`, shrink both borders (`low++; high--; continue;`). Otherwise at least one half is guaranteed non-decreasing, so apply the exact same sorted-half decision as Part I!",
        eliminatedWork:
          "Restores `O(log N)` halving whenever `nums[low]`, `nums[mid]`, and `nums[high]` are not all identical, only shrinking by 2 when forced by identical boundary duplicates.",
        techniqueUsed: "Rotated Binary Search + Boundary Ambiguity Shrinking",
        whyItWorks:
          "If `nums[mid] != k` and `nums[low] == nums[mid] == nums[high]`, neither `nums[low]` nor `nums[high]` equals `k`, so dropping both ends never loses `k`. Once that triple equality stops holding, comparing `nums[low] <= nums[mid]` reliably identifies a sorted half (`[low..mid]` if true, `[mid..high]` if false) because no non-decreasing rotated array can violate monotonicity in both halves while having unequal endpoints.",
        comparisonWithBruteForce:
          "Runs in `O(log N)` average time (vs `O(N)` always for brute force), only degrading to `O(N)` in adversarial all-equal cases like `[3, 3, 3, 1, 3]` where no algorithm can avoid inspecting the repeated block.",
      },
      visual: {
        title: "Duplicate-Aware Binary Search on nums = [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k = 3",
        caption:
          "mid1=4 hits nums[4] = 3 == k immediately! On adversarial [3,1,3,3,3], low++ & high-- resolves 3==3==3.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "7", address: "low", highlight: "accent" },
            { index: "1", value: "8", address: "", highlight: "dim" },
            { index: "2", value: "1", address: "", highlight: "dim" },
            { index: "3", value: "2", address: "", highlight: "dim" },
            { index: "4", value: "3", address: "mid1 == 3!", highlight: "success" },
            { index: "5", value: "3", address: "", highlight: "dim" },
            { index: "6", value: "3", address: "", highlight: "dim" },
            { index: "7", value: "4", address: "", highlight: "dim" },
            { index: "8", value: "5", address: "", highlight: "dim" },
            { index: "9", value: "6", address: "high", highlight: "accent" },
          ],
          pointers: [
            { label: "low", cellIndex: 0, color: "accent" },
            { label: "mid1 (hit)", cellIndex: 4, color: "success" },
            { label: "high", cellIndex: 9, color: "accent" },
          ],
          bracket: { from: 0, to: 9, label: "Window [0..9] -> mid=4 matches 3" },
        },
        components: [
          {
            label: "Duplicate Guard (low == mid == high)",
            desc: "Checked AFTER nums[mid] == k, safely increments low and decrements high.",
          },
          {
            label: "Sorted-Half Elimination",
            desc: "Once endpoints differ (like 7 vs 6), standard O(log N) range halving resumes.",
          },
        ],
        walkthroughSteps: [
          "On [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k = 3: low = 0, high = 9, mid = 4 immediately hits nums[4] == 3 -> true.",
          "If searching for k = 7: mid=4 (3) has nums[0]=7 != 3; right [3..6] is sorted, 7 not in (3..6], so high=3 -> next mid=1 (8) -> low=0, high=0 -> hits 7!",
          "On [3, 1, 2, 3, 3, 3, 3], k = 1: triple equality shrinks [0..6] -> [1..5] where [1..2,3] resolves in O(log N).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `low = 0` and `high = n - 1`.",
          "While `low <= high`: compute `mid = low + (high - low) / 2`. If `nums[mid] == k`, return `true`.",
          "If `nums[low] == nums[mid] && nums[mid] == nums[high]`: increment `low`, decrement `high`, and `continue`.",
          "Else if `nums[low] <= nums[mid]`: if `nums[low] <= k && k < nums[mid]` set `high = mid - 1`, else `low = mid + 1`.",
          "Else: if `nums[mid] < k && k <= nums[high]` set `low = mid + 1`, else `high = mid - 1`.",
          "Return `false` if the loop exits.",
        ],
        pseudocode: `function searchInARotatedSortedArrayII(nums, k):
    low = 0, high = n - 1
    while low <= high:
        mid = low + (high - low) / 2
        if nums[mid] == k: return true
        if nums[low] == nums[mid] and nums[mid] == nums[high]:
            low = low + 1
            high = high - 1
            continue
        if nums[low] <= nums[mid]:
            if nums[low] <= k and k < nums[mid]: high = mid - 1
            else: low = mid + 1
        else:
            if nums[mid] < k and k <= nums[high]: low = mid + 1
            else: high = mid - 1
    return false`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool searchInARotatedSortedArrayII(vector<int> &nums, int k) {
        int low = 0;
        int high = static_cast<int>(nums.size()) - 1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == k) return true;

            // Cannot distinguish which half is sorted when all three equal; trim both ends safely
            if (nums[low] == nums[mid] && nums[mid] == nums[high]) {
                low++;
                high--;
                continue;
            }

            if (nums[low] <= nums[mid]) {
                if (nums[low] <= k && k < nums[mid]) {
                    high = mid - 1;
                } else {
                    low = mid + 1;
                }
            } else {
                if (nums[mid] < k && k <= nums[high]) {
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean searchInARotatedSortedArrayII(int[] nums, int k) {
        int low = 0;
        int high = nums.length - 1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == k) return true;

            // Cannot distinguish which half is sorted when all three equal; trim both ends safely
            if (nums[low] == nums[mid] && nums[mid] == nums[high]) {
                low++;
                high--;
                continue;
            }

            if (nums[low] <= nums[mid]) {
                if (nums[low] <= k && k < nums[mid]) {
                    high = mid - 1;
                } else {
                    low = mid + 1;
                }
            } else {
                if (nums[mid] < k && k <= nums[high]) {
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Notice that `if (nums[mid] == k) return true;` MUST precede the triple-equality check—otherwise if `low == mid == high` and `nums[mid] == k`, trimming `low++; high--;` would discard the sole copy of `k`!",
          "Because `nums[low] == nums[mid]` when `low == mid` also matches `nums[high]` only if `nums[low] == nums[high]`, trimming `low++, high--` crosses pointers (`low > high`) safely and exits.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical duplicate-trimming rotated binary search returning `bool`/`boolean`.",
      },
      complexity: {
        time: "O(log N) average, O(N) worst case",
        space: "O(1)",
        timeExplanation:
          "Every non-ambiguous step halves the search space (`O(log N)` average). Only when nearly all elements are identical (e.g. `[2, 2, 2, 1, 2]`) does `low++; high--;` shrink by 2 per step, taking `O(N / 2) = O(N)` worst-case time.",
        spaceExplanation:
          "Uses only constant scalar index variables (`low`, `high`, `mid`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan checking every element",
          optimized: "Rotated Binary Search + `low++, high--` on `nums[low] == nums[mid] == nums[high]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` always",
          optimized: "`O(log N)` average, `O(N)` worst case",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple linear pass",
          optimized: "Fast `O(log N)` halving whenever duplicates aren't uniformly blocking endpoints",
        },
        {
          parameter: "Limitations",
          bruteForce: "Always slow even on mostly distinct inputs",
          optimized: "Information-theoretically forced to `O(N)` on `[x, x, ..., y, ..., x]` inputs",
        },
      ],
      preferableReason:
        "Trimming ambiguous matching boundaries achieves `O(log N)` expected performance in typical rotated inputs with duplicates while matching the theoretical lower bound `O(N)` in pathological all-equal arrays.",
      tradeoffNote:
        "Interviewers frequently ask: 'Why can't we guarantee `O(log N)` worst case when duplicates exist?' Answer: in `[3, 3, ..., 3, 1, 3, ..., 3]`, finding where `1` hides requires examining up to `N/2` positions because `3` looks identical everywhere else.",
    },
    takeaways: {
      keyConcept:
        "Only the triple equality `nums[low] == nums[mid] == nums[high]` breaks sorted-half identification; shrink `low++` and `high--` AFTER confirming `nums[mid] != k`.",
      algorithmicPattern: "Rotated Binary Search with Duplicate Boundary Trimming",
      commonMistakes: [
        "Putting the `low == mid == high` trim BEFORE `if (nums[mid] == k) return true`—which drops the target when `low == high` and `nums[low] == k`.",
        "Only checking `nums[low] == nums[mid]` (missing `&& nums[mid] == nums[high]`): `[1, 1, 1, 2, 3]` has `low == mid`, yet right half `[1, 2, 3]` is clearly sorted!",
      ],
      edgeCases: [
        "`[1, 0, 1, 1, 1], k = 0` -> triple equality at step 1 shrinks `[0..4]` to `[1..3]` and finds `0`.",
        "All identical elements `[2, 2, 2, 2], k = 2` (`true`) and `k = 3` (`false`).",
        "Single-element array `[1], k = 1` (`true`).",
      ],
      interviewTips: [
        "Use `[3, 1, 2, 3, 3, 3, 3], k = 1` as your motivating counterexample for why Part I's code fails.",
        "Explain the information-theoretic `Omega(N)` worst-case proof clearly—it signals senior algorithmic depth.",
      ],
      relatedProblemIds: [
        "search-in-rotated-sorted-array-i",
        "find-minimum-in-rotated-sorted-array",
        "find-out-how-many-times-the-array-is-rotated",
      ],
    },
  },
  {
    id: "find-minimum-in-rotated-sorted-array",
    sequenceNumber: 113,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--logic-building",
    topicTitle: "Logic Building",
    title: "Find minimum in Rotated Sorted Array",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Rotated Array Search"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/find-minimum-in-rotated-sorted-array",
      leetcodeUrl:
        "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/find-minimum-in-rotated-sorted-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `arr` of size `n` consisting of unique integers originally sorted in ascending order and then rotated between `1` and `n` times, find and return the minimum element in `arr`.",
      inputFormat:
        "A rotated ascending array/list `arr` of `n` distinct integers.",
      outputFormat:
        "Return a single integer equal to the smallest value in `arr`.",
      constraints: [
        "n == arr.length",
        "1 <= n <= 10^4",
        "-10^4 <= arr[i] <= 10^4",
        "All integers of arr are unique",
        "arr is sorted and rotated between 1 and n times",
      ],
      examples: [
        {
          input: "arr = [4, 5, 6, 7, 0, 1, 2, 3]",
          output: "0",
          explanation: "The smallest element across all indices is 0 (at index 4).",
        },
        {
          input: "arr = [3, 4, 5, 1, 2]",
          output: "1",
          explanation: "The minimum element is 1 (at index 3).",
        },
        {
          input: "arr = [4, 5, 6, 7, -7, 1, 2, 3]",
          output: "-7",
          explanation: "The minimum element is -7 (negative integers are valid).",
        },
      ],
      starterSignatureNote:
        "C++: `int findMin(vector<int> &arr)` | Java: `public int findMin(ArrayList<Integer> arr)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Minimum Scan",
      intuition: {
        thinking:
          "Without using the sorted structure, scanning the array while keeping the running minimum visits every value once and returns the smallest.",
        coreIdea:
          "Initialize `ans = arr[0]`, loop `i = 1 .. n-1`, update `ans = min(ans, arr[i])`, and return `ans`.",
        whyItWorks:
          "Evaluates every element in `arr`, finding the global minimum regardless of rotation count or negative values.",
      },
      visual: {
        title: "Linear Scan Minimum on arr = [4, 5, 6, 7, 0, 1, 2, 3]",
        caption:
          "Tracks running minimum from 4 down to 0 at index 4, then finishes scanning 1, 2, 3.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "4", address: "min=4", highlight: "accent" },
            { index: "1", value: "5", address: "min=4", highlight: "dim" },
            { index: "2", value: "6", address: "min=4", highlight: "dim" },
            { index: "3", value: "7", address: "min=4", highlight: "dim" },
            { index: "4", value: "0", address: "min=0!", highlight: "success" },
            { index: "5", value: "1", address: "min=0", highlight: "dim" },
            { index: "6", value: "2", address: "min=0", highlight: "dim" },
            { index: "7", value: "3", address: "min=0", highlight: "dim" },
          ],
          pointers: [{ label: "global min", cellIndex: 4, color: "success" }],
          bracket: { from: 0, to: 7, label: "Full O(N) Scan [0..7]" },
        },
        components: [
          {
            label: "Running Minimum ans",
            desc: "Seeded with arr[0] (not 0 or magic constants) to handle negative values properly.",
          },
          {
            label: "Full Traversal",
            desc: "Must inspect every element if we do not stop at the rotation drop.",
          },
        ],
        walkthroughSteps: [
          "Starts with ans = arr[0] = 4.",
          "Indices 1..3 (5, 6, 7) leave ans = 4; index 4 updates ans = 0.",
          "Indices 5..7 leave ans = 0, returning 0 after N comparisons.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans = arr[0]`.",
          "Iterate `i` from `1` to `n - 1`.",
          "Update `ans = min(ans, arr[i])`.",
          "Return `ans`.",
        ],
        pseudocode: `function findMinBrute(arr):
    ans = arr[0]
    for i = 1 to n - 1:
        ans = min(ans, arr[i])
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findMin(vector<int> &arr) {
        int ans = arr[0];
        for (int i = 1; i < static_cast<int>(arr.size()); ++i) {
            ans = min(ans, arr[i]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findMin(ArrayList<Integer> arr) {
        int ans = arr.get(0);
        for (int i = 1; i < arr.size(); i++) {
            ans = Math.min(ans, arr.get(i));
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Java starter code accepts `ArrayList<Integer> arr` so element access uses `.get(i)` and `.size()`.",
          "Runs in `O(N)` comparisons without leveraging sorted halves.",
        ],
        equivalenceNote:
          "Both C++ (`vector<int>&`) and Java (`ArrayList<Integer>`) perform the same single linear pass.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Inspects all `N` elements sequentially.",
        spaceExplanation:
          "Only scalar `ans` and loop index `i`.",
      },
    },
    optimized: {
      label: "Sorted-Half Minimum Binary Search",
      intuition: {
        thinking:
          "Split `[low..high]` at `mid`: whichever half is sorted has its smallest element right at its leftmost index (`arr[low]` for `[low..mid]`, or `arr[mid]` for `[mid..high]`). Take that sorted half's minimum into `ans`, discard that entire sorted half immediately, and search the unsorted half where the pivot drop might hide! Bonus: if `arr[low] <= arr[high]`, the ENTIRE window is sorted so `arr[low]` is its minimum and we can `break` early!",
        bruteForceBottleneck:
          "Linear scan ignores sorted segments and inspects `O(N)` elements.",
        coreIdea:
          "Maintain `ans = INT_MAX`, `low = 0`, `high = n - 1`. While `low <= high`: if `arr[low] <= arr[high]`, set `ans = min(ans, arr[low])` and `break`. Otherwise compute `mid`: if `arr[low] <= arr[mid]`, update `ans = min(ans, arr[low])` and set `low = mid + 1`; else update `ans = min(ans, arr[mid])` and set `high = mid - 1`.",
        eliminatedWork:
          "Discards an entire sorted half in `O(1)` work after reading only its minimum element.",
        techniqueUsed: "Sorted-Half Minimum Extraction Binary Search",
        whyItWorks:
          "In a rotated unique sorted array, the global minimum is the unique element right after the drop (or `arr[0]` if unrotated). Whenever `[low..mid]` is sorted (`arr[low] <= arr[mid]`), every element in `(low..mid]` is strictly larger than `arr[low]`, so discarding `[low..mid]` after recording `arr[low]` cannot miss the global minimum. Symmetrically, when `[mid..high]` is sorted, `arr[mid]` is its minimum so discarding `[mid..high]` is lossless.",
        comparisonWithBruteForce:
          "Cuts time complexity from `O(N)` to `O(log N)` using identical `O(1)` extra space.",
      },
      visual: {
        title: "Sorted-Half Min Search on arr = [4, 5, 6, 7, 0, 1, 2, 3]",
        caption:
          "Step 1: [4,5,6,7] is sorted -> ans = min(INF, 4) = 4, low=4. Step 2: [0..3] has arr[4]<=arr[7] (sorted!) -> ans = min(4, 0) = 0, break!",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "4", address: "sorted [4..7] min", highlight: "warn" },
            { index: "1", value: "5", address: "pruned", highlight: "dim" },
            { index: "2", value: "6", address: "pruned", highlight: "dim" },
            { index: "3", value: "7", address: "mid1", highlight: "dim" },
            { index: "4", value: "0", address: "low2 <= high (min!)", highlight: "success" },
            { index: "5", value: "1", address: "sorted [0..3]", highlight: "accent" },
            { index: "6", value: "2", address: "sorted [0..3]", highlight: "accent" },
            { index: "7", value: "3", address: "high", highlight: "accent" },
          ],
          pointers: [
            { label: "low2 (min=0)", cellIndex: 4, color: "success" },
            { label: "high", cellIndex: 7, color: "accent" },
          ],
          bracket: { from: 4, to: 7, label: "Step 2 Sorted Window [4..7] -> Break with ans=0" },
        },
        components: [
          {
            label: "Sorted-Window Early Exit",
            desc: "arr[low] <= arr[high] means zero pivot inside [low..high], so arr[low] is minimum immediately.",
          },
          {
            label: "Sorted-Half Minimum Extraction",
            desc: "Captures arr[low] (or arr[mid]) before discarding that half, then searches the unsorted half.",
          },
        ],
        walkthroughSteps: [
          "Step 1 [0..7]: arr[0]=4 > arr[7]=3, mid=3 (7). Left [4..7] is sorted -> ans = 4, low = 4.",
          "Step 2 [4..7]: arr[4]=0 <= arr[7]=3 -> entire remaining window is sorted! ans = min(4, 0) = 0 and loop breaks immediately.",
          "Returns 0 in just 2 iterations!",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `low = 0`, `high = n - 1`, and `ans = INT_MAX`.",
          "While `low <= high`: if `arr[low] <= arr[high]`, update `ans = min(ans, arr[low])` and `break`.",
          "Compute `mid = low + (high - low) / 2`.",
          "If `arr[low] <= arr[mid]`, update `ans = min(ans, arr[low])` and advance `low = mid + 1`.",
          "Else update `ans = min(ans, arr[mid])` and retreat `high = mid - 1`.",
          "Return `ans`.",
        ],
        pseudocode: `function findMin(arr):
    low = 0, high = n - 1, ans = +INF
    while low <= high:
        if arr[low] <= arr[high]:
            ans = min(ans, arr[low])
            break
        mid = low + (high - low) / 2
        if arr[low] <= arr[mid]:
            ans = min(ans, arr[low])
            low = mid + 1
        else:
            ans = min(ans, arr[mid])
            high = mid - 1
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
public:
    int findMin(vector<int> &arr) {
        int low = 0;
        int high = static_cast<int>(arr.size()) - 1;
        int ans = INT_MAX;

        while (low <= high) {
            // If current window is already completely sorted, arr[low] is its minimum
            if (arr[low] <= arr[high]) {
                ans = min(ans, arr[low]);
                break;
            }

            int mid = low + (high - low) / 2;
            if (arr[low] <= arr[mid]) {
                // Left half [low..mid] is sorted; capture its minimum and search right
                ans = min(ans, arr[low]);
                low = mid + 1;
            } else {
                // Right half [mid..high] is sorted; capture its minimum and search left
                ans = min(ans, arr[mid]);
                high = mid - 1;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findMin(ArrayList<Integer> arr) {
        int low = 0;
        int high = arr.size() - 1;
        int ans = Integer.MAX_VALUE;

        while (low <= high) {
            int lowVal = arr.get(low);
            int highVal = arr.get(high);

            // If current window is already completely sorted, lowVal is its minimum
            if (lowVal <= highVal) {
                ans = Math.min(ans, lowVal);
                break;
            }

            int mid = low + (high - low) / 2;
            int midVal = arr.get(mid);

            if (lowVal <= midVal) {
                // Left half [low..mid] is sorted; capture its minimum and search right
                ans = Math.min(ans, lowVal);
                low = mid + 1;
            } else {
                // Right half [mid..high] is sorted; capture its minimum and search left
                ans = Math.min(ans, midVal);
                high = mid - 1;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Extracting `int lowVal`, `highVal`, `midVal` in Java avoids repeated `ArrayList.get()` calls and any `Integer` boxing issues.",
          "The `arr[low] <= arr[high]` check acts as a clean early-exit shortcut and also safely catches 1-element windows.",
          "Notice that if you also track the *index* of `ans`, this exact loop solves `find-out-how-many-times-the-array-is-rotated`!",
        ],
        equivalenceNote:
          "Both C++ (`vector<int>&`) and Java (`ArrayList<Integer>`) execute identical sorted-half extraction binary search.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Halves the window each iteration, often terminating even faster via the sorted-window `break`.",
        spaceExplanation:
          "Uses only constant scalar index and minimum variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan comparing every element",
          optimized: "Binary search extracting minimum from the sorted half",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works on any unsorted or duplicate array",
          optimized: "Logarithmic time with instant early exit on unrotated sub-windows",
        },
        {
          parameter: "Limitations",
          bruteForce: "Linear time",
          optimized: "Assumes distinct values (needs boundary shrink if duplicates exist)",
        },
      ],
      preferableReason:
        "Sorted-half minimum extraction delivers `O(log N)` time with `O(1)` space and directly generalizes to finding the rotation count.",
      tradeoffNote:
        "Alternatively, comparing `arr[mid]` against `arr[high]` with `while (low < high)` finds the minimum index directly in `O(log N)` as well; the `ans = min(...)` template is easier to generalize across rotated array variants.",
    },
    takeaways: {
      keyConcept:
        "In a rotated distinct sorted array, take the leftmost element of whichever half is sorted (`arr[low]` or `arr[mid]`), update `ans`, and discard that sorted half.",
      algorithmicPattern: "Sorted-Half Minimum Extraction Binary Search",
      commonMistakes: [
        "Updating `low = mid + 1` on `arr[low] <= arr[mid]` WITHOUT recording `ans = min(ans, arr[low])` first—on `[1, 2]` or `[4, 5, 1, 2, 3]`, skipping the sorted half's minimum loses the answer if `arr[low]` was the minimum.",
        "Using `<` instead of `<=` in `arr[low] <= arr[mid]` when `low == mid`.",
      ],
      edgeCases: [
        "Unrotated array (rotated `n` times): `[1, 2, 3, 4]` -> `arr[low] <= arr[high]` exits immediately on iteration 1 returning `1`.",
        "2-element rotated array `[2, 1]` -> returns `1`.",
        "Negative values like `[4, 5, 6, 7, -7, 1, 2, 3]` -> returns `-7`.",
      ],
      interviewTips: [
        "Mention the `arr[low] <= arr[high]` early-exit invariant—interviewers love seeing clean pruning.",
        "Point out immediately that tracking `minIdx` alongside `ans` solves Rotation Count with zero extra complexity.",
      ],
      relatedProblemIds: [
        "find-out-how-many-times-the-array-is-rotated",
        "search-in-rotated-sorted-array-i",
        "search-in-rotated-sorted-array-2",
      ],
    },
  },
  {
    id: "find-out-how-many-times-the-array-is-rotated",
    sequenceNumber: 114,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--logic-building",
    topicTitle: "Logic Building",
    title: "Find out how many times the array is rotated",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/find-out-how-many-times-the-array-is-rotated",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/rotation-count-sorted-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` of size `n` containing distinct values that were originally sorted in ascending order and then right-rotated between `0` and `n - 1` times, determine and return the exact number of right rotations performed.",
      inputFormat:
        "An array/list `nums` of `n` unique integers representing a right-rotated ascending sequence.",
      outputFormat:
        "Return a single integer in `[0, n - 1]` equal to the number of right rotations.",
      constraints: [
        "n == nums.length",
        "1 <= n <= 10^4",
        "-10^4 <= nums[i] <= 10^4",
        "All integers of nums are unique",
      ],
      examples: [
        {
          input: "nums = [4, 5, 6, 7, 0, 1, 2, 3]",
          output: "4",
          explanation:
            "The sorted array [0, 1, 2, 3, 4, 5, 6, 7] has its smallest element 0 shifted from index 0 to index 4, so 4 right rotations were performed.",
        },
        {
          input: "nums = [3, 4, 5, 1, 2]",
          output: "3",
          explanation:
            "The smallest element 1 sits at index 3, meaning [1, 2, 3, 4, 5] was rotated right 3 times.",
        },
        {
          input: "nums = [4, 5, 1, 2]",
          output: "2",
          explanation:
            "The minimum element 1 sits at index 2, so 2 right rotations were performed.",
        },
      ],
      starterSignatureNote:
        "C++: `int findKRotation(vector<int> &nums)` | Java: `public int findKRotation(ArrayList<Integer> nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Scan Tracking Minimum Index",
      intuition: {
        thinking:
          "Rotating a sorted ascending array right by `k` positions (`0 <= k < n`) moves its smallest element from index `0` to index `k`. Therefore, finding the rotation count is identical to finding the index of the minimum element.",
        coreIdea:
          "Initialize `minVal = nums[0]` and `minIdx = 0`, scan `i = 1 .. n - 1`, and whenever `nums[i] < minVal`, update both `minVal = nums[i]` and `minIdx = i`. Return `minIdx`.",
        whyItWorks:
          "Because every element is distinct and right rotation by `k` places the original index-0 element (the global minimum) at index `k`, the index of the global minimum equals `k` for every `0 <= k <= n - 1`.",
      },
      visual: {
        title: "Linear Minimum-Index Scan on nums = [4, 5, 6, 7, 0, 1, 2, 3]",
        caption:
          "Scans all 8 elements; minimum value 0 is discovered at index 4, giving k = 4 rotations.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "4", address: "min=4, idx=0", highlight: "accent" },
            { index: "1", value: "5", address: "min=4", highlight: "dim" },
            { index: "2", value: "6", address: "min=4", highlight: "dim" },
            { index: "3", value: "7", address: "min=4", highlight: "dim" },
            { index: "4", value: "0", address: "min=0, idx=4!", highlight: "success" },
            { index: "5", value: "1", address: "min=0", highlight: "dim" },
            { index: "6", value: "2", address: "min=0", highlight: "dim" },
            { index: "7", value: "3", address: "min=0", highlight: "dim" },
          ],
          pointers: [{ label: "minIdx = 4", cellIndex: 4, color: "success" }],
          bracket: { from: 0, to: 7, label: "Full O(N) Scan [0..7]" },
        },
        components: [
          {
            label: "minVal & minIdx Pair",
            desc: "Tracks both the smallest value seen so far and its 0-based position.",
          },
          {
            label: "Rotation Equivalence",
            desc: "An unrotated array leaves minIdx at 0; k right shifts move the minimum to index k.",
          },
        ],
        walkthroughSteps: [
          "Initialize minVal = 4 and minIdx = 0.",
          "Indices 1..3 (5, 6, 7) are larger than 4; index 4 has 0 < 4, updating minVal = 0 and minIdx = 4.",
          "Indices 5..7 leave minIdx = 4 unchanged and return 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `minVal = nums[0]` and `minIdx = 0`.",
          "Loop `i` from `1` to `n - 1`: if `nums[i] < minVal`, set `minVal = nums[i]` and `minIdx = i`.",
          "Return `minIdx`.",
        ],
        pseudocode: `function findKRotationBrute(nums):
    minVal = nums[0], minIdx = 0
    for i = 1 to n - 1:
        if nums[i] < minVal:
            minVal = nums[i]
            minIdx = i
    return minIdx`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int findKRotation(vector<int> &nums) {
        int n = static_cast<int>(nums.size());
        int minVal = nums[0];
        int minIdx = 0;

        for (int i = 1; i < n; ++i) {
            if (nums[i] < minVal) {
                minVal = nums[i];
                minIdx = i;
            }
        }
        return minIdx;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findKRotation(ArrayList<Integer> nums) {
        int n = nums.size();
        int minVal = nums.get(0);
        int minIdx = 0;

        for (int i = 1; i < n; i++) {
            if (nums.get(i) < minVal) {
                minVal = nums.get(i);
                minIdx = i;
            }
        }
        return minIdx;
    }
}`,
        lineByLineNotes: [
          "Java starter signature uses `ArrayList<Integer> nums`, accessed via `nums.get(i)` and `nums.size()`.",
          "Returning `minIdx` handles `0` rotations naturally when index `0` holds the smallest value.",
        ],
        equivalenceNote:
          "Both C++ (`vector<int>&`) and Java (`ArrayList<Integer>`) perform a single linear scan tracking the minimum value and index.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Examines all `N` elements once in a linear pass.",
        spaceExplanation:
          "Uses only constant scalar variables `minVal`, `minIdx`, and `i`.",
      },
    },
    optimized: {
      label: "Sorted-Half Minimum-Index Binary Search",
      intuition: {
        thinking:
          "Since the rotation count equals the index of the global minimum, we can adapt the rotated-array minimum binary search to carry the index alongside the minimum value. In any window `[low..high]`, if `nums[low] <= nums[high]` the window is completely sorted so `low` is its minimum index and we can stop immediately; otherwise at least one half around `mid` is sorted, so we compare its leftmost element (`nums[low]` or `nums[mid]`) against our best `minVal`, update `minIdx` if smaller, and discard that sorted half.",
        bruteForceBottleneck:
          "Linear scanning ignores sorted subarrays and checks all `O(N)` indices.",
        coreIdea:
          "Maintain `minVal`, `minIdx = -1`, `low = 0`, `high = n - 1`. While `low <= high`: if `nums[low] <= nums[high]`, consider `(nums[low], low)` and `break`. Else compute `mid`: if `nums[low] <= nums[mid]`, consider `(nums[low], low)` and move `low = mid + 1`; otherwise consider `(nums[mid], mid)` and move `high = mid - 1`.",
        eliminatedWork:
          "Eliminates an entire sorted half in `O(1)` time per step because every element to the right of a sorted half's leftmost element is strictly greater.",
        techniqueUsed: "Sorted-Half Minimum Extraction Binary Search",
        whyItWorks:
          "With distinct values, every half `[low..mid]` or `[mid..high]` that is sorted has its unique minimum at its left boundary (`low` or `mid`). Recording a smaller boundary candidate before discarding the sorted half guarantees the true global minimum index is captured in `O(log N)` steps.",
        comparisonWithBruteForce:
          "Cuts time complexity from `O(N)` to `O(log N)` while retaining `O(1)` auxiliary space.",
      },
      visual: {
        title: "Binary Search Rotation Count on nums = [4, 5, 6, 7, 0, 1, 2, 3]",
        caption:
          "Step 1 records minIdx=0 (val 4) from sorted left half [0..3], then moves low=4. Step 2 sees nums[4]<=nums[7], records minIdx=4 (val 0), and breaks!",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "4", address: "step1 min=4 (idx 0)", highlight: "warn" },
            { index: "1", value: "5", address: "pruned", highlight: "dim" },
            { index: "2", value: "6", address: "pruned", highlight: "dim" },
            { index: "3", value: "7", address: "mid1", highlight: "dim" },
            { index: "4", value: "0", address: "step2 min=0 (idx 4!)", highlight: "success" },
            { index: "5", value: "1", address: "sorted [4..7]", highlight: "accent" },
            { index: "6", value: "2", address: "sorted [4..7]", highlight: "accent" },
            { index: "7", value: "3", address: "high", highlight: "accent" },
          ],
          pointers: [
            { label: "low2 -> minIdx=4", cellIndex: 4, color: "success" },
            { label: "high", cellIndex: 7, color: "accent" },
          ],
          bracket: { from: 4, to: 7, label: "Step 2 Sorted Window [4..7] -> Break (k = 4)" },
        },
        components: [
          {
            label: "Sorted-Window Early Exit",
            desc: "When nums[low] <= nums[high], no pivot lies inside [low..high], so low is the window's minimum index.",
          },
          {
            label: "Candidate Index Capture",
            desc: "Updating minIdx alongside minVal preserves the exact position of the global minimum.",
          },
        ],
        walkthroughSteps: [
          "Iteration 1 [0..7]: nums[0]=4 > nums[7]=3, mid=3 (7). Left [0..3] is sorted (4 <= 7): minVal=4, minIdx=0, low=4.",
          "Iteration 2 [4..7]: nums[4]=0 <= nums[7]=3 -> entire window is sorted! 0 < 4 updates minVal=0, minIdx=4 and breaks.",
          "Returns minIdx = 4 rotations in 2 iterations.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `low = 0`, `high = n - 1`, `minVal = INT_MAX`, `minIdx = -1`.",
          "While `low <= high`: if `nums[low] <= nums[high]`, update `(minVal, minIdx)` with `(nums[low], low)` if `minIdx == -1 || nums[low] < minVal`, then `break`.",
          "Compute `mid = low + (high - low) / 2`.",
          "If `nums[low] <= nums[mid]`, update `(minVal, minIdx)` with `(nums[low], low)` if smaller, and set `low = mid + 1`.",
          "Else update `(minVal, minIdx)` with `(nums[mid], mid)` if smaller, and set `high = mid - 1`.",
          "Return `minIdx`.",
        ],
        pseudocode: `function findKRotation(nums):
    low = 0, high = n - 1
    minVal = +INF, minIdx = -1
    while low <= high:
        if nums[low] <= nums[high]:
            if minIdx == -1 or nums[low] < minVal:
                minVal = nums[low]
                minIdx = low
            break
        mid = low + (high - low) / 2
        if nums[low] <= nums[mid]:
            if minIdx == -1 or nums[low] < minVal:
                minVal = nums[low]
                minIdx = low
            low = mid + 1
        else:
            if minIdx == -1 or nums[mid] < minVal:
                minVal = nums[mid]
                minIdx = mid
            high = mid - 1
    return minIdx`,
      },
      code: {
        cpp: `#include <climits>
#include <vector>
using namespace std;

class Solution {
public:
    int findKRotation(vector<int> &nums) {
        int low = 0;
        int high = static_cast<int>(nums.size()) - 1;
        int minVal = INT_MAX;
        int minIdx = -1;

        while (low <= high) {
            // Sorted window shortcut: nums[low] is the minimum of [low..high]
            if (nums[low] <= nums[high]) {
                if (minIdx == -1 || nums[low] < minVal) {
                    minVal = nums[low];
                    minIdx = low;
                }
                break;
            }

            int mid = low + (high - low) / 2;
            if (nums[low] <= nums[mid]) {
                // Left half [low..mid] is sorted; capture nums[low] and move right
                if (minIdx == -1 || nums[low] < minVal) {
                    minVal = nums[low];
                    minIdx = low;
                }
                low = mid + 1;
            } else {
                // Right half [mid..high] is sorted; capture nums[mid] and move left
                if (minIdx == -1 || nums[mid] < minVal) {
                    minVal = nums[mid];
                    minIdx = mid;
                }
                high = mid - 1;
            }
        }
        return minIdx;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findKRotation(ArrayList<Integer> nums) {
        int low = 0;
        int high = nums.size() - 1;
        int minVal = Integer.MAX_VALUE;
        int minIdx = -1;

        while (low <= high) {
            int lowVal = nums.get(low);
            int highVal = nums.get(high);

            // Sorted window shortcut: lowVal is the minimum of [low..high]
            if (lowVal <= highVal) {
                if (minIdx == -1 || lowVal < minVal) {
                    minVal = lowVal;
                    minIdx = low;
                }
                break;
            }

            int mid = low + (high - low) / 2;
            int midVal = nums.get(mid);

            if (lowVal <= midVal) {
                // Left half [low..mid] is sorted; capture lowVal and move right
                if (minIdx == -1 || lowVal < minVal) {
                    minVal = lowVal;
                    minIdx = low;
                }
                low = mid + 1;
            } else {
                // Right half [mid..high] is sorted; capture midVal and move left
                if (minIdx == -1 || midVal < minVal) {
                    minVal = midVal;
                    minIdx = mid;
                }
                high = mid - 1;
            }
        }
        return minIdx;
    }
}`,
        lineByLineNotes: [
          "Guarding updates with `minIdx == -1 || val < minVal` works cleanly even if an element equals `INT_MAX`.",
          "Unrotated arrays (`nums[0] <= nums[n - 1]`) trigger the `break` on iteration 1 and return `0` in `O(1)` time.",
        ],
        equivalenceNote:
          "Both C++ (`vector<int>&`) and Java (`ArrayList<Integer>`) execute identical sorted-half minimum-index binary search.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Halves the search window on every iteration until reaching a sorted sub-window.",
        spaceExplanation:
          "Uses only constant scalar index and minimum-tracking variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan recording minimum index",
          optimized: "Binary search extracting minimum index from sorted half",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple 1-loop code; works even with duplicates",
          optimized: "Logarithmic time with instant `O(1)` early exit when unrotated",
        },
        {
          parameter: "Limitations",
          bruteForce: "Linear scan scales poorly for large `N`",
          optimized: "Requires distinct elements to identify the sorted half unambiguously",
        },
      ],
      preferableReason:
        "Binary search finds the minimum element's index in `O(log N)` time and `O(1)` space, turning the linear rotation scan into logarithmic work.",
      tradeoffNote:
        "Note that if duplicates were permitted, the minimum index alone is ambiguous without boundary shrinking (`low++`, `high--`), which degrades worst-case time to `O(N)`. With distinct values, `O(log N)` is strict.",
    },
    takeaways: {
      keyConcept:
        "The number of right rotations (`0 <= k <= n - 1`) in a distinct ascending rotated array is always the 0-based index of its minimum element.",
      algorithmicPattern: "Sorted-Half Minimum-Index Binary Search",
      commonMistakes: [
        "Updating `minVal` without updating `minIdx` inside the same `if` block—only overwrite `minIdx` when a strictly smaller value is found.",
        "Returning `n - minIdx` instead of `minIdx`: for right rotations `[4, 5, 6, 7, 0, 1, 2, 3]`, `0` moved right 4 steps to index `4`, so `minIdx` itself is the answer.",
      ],
      edgeCases: [
        "Unrotated array (`0` rotations), e.g., `[1, 2, 3, 4]` -> returns `0`.",
        "Single-element array `[10]` -> returns `0`.",
        "Rotated `n - 1` times, e.g., `[2, 3, 4, 1]` -> returns `3`.",
      ],
      interviewTips: [
        "Clarify whether rotation is right-rotation or left-rotation (for right rotation, count = `minIdx`; for left rotation, count = `(n - minIdx) % n`).",
        "Connect this directly to `Find minimum in Rotated Sorted Array`—the exact same invariant yields both the value and the rotation count.",
      ],
      relatedProblemIds: [
        "find-minimum-in-rotated-sorted-array",
        "search-in-rotated-sorted-array-i",
        "search-in-rotated-sorted-array-2",
      ],
    },
  },
  {
    id: "single-element-in-sorted-array",
    sequenceNumber: 115,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--logic-building",
    topicTitle: "Logic Building",
    title: "Single element in sorted array",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/single-element-in-sorted-array",
      leetcodeUrl:
        "https://leetcode.com/problems/single-element-in-a-sorted-array/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/single-element-in-a-sorted-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a sorted non-decreasing integer array `nums` in which every value appears exactly twice except for one unique element that appears once, find and return that single element.",
      inputFormat:
        "A non-decreasing integer array `nums` of odd length `n` containing paired duplicates and one single element.",
      outputFormat:
        "Return the unique integer that occurs only once in `nums`.",
      constraints: [
        "n == nums.length",
        "1 <= n <= 10^4",
        "-10^4 <= nums[i] <= 10^4",
      ],
      examples: [
        {
          input: "nums = [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6]",
          output: "4",
          explanation: "4 appears once at index 6 while 1, 2, 3, 5, and 6 each appear twice.",
        },
        {
          input: "nums = [1, 1, 3, 5, 5]",
          output: "3",
          explanation: "3 is the sole non-duplicate element in the array.",
        },
        {
          input: "nums = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7]",
          output: "7",
          explanation: "7 appears once at the very end of the array.",
        },
      ],
      starterSignatureNote:
        "C++: `int singleNonDuplicate(vector<int> &nums)` | Java: `public int singleNonDuplicate(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Adjacent-Neighbor Scan",
      intuition: {
        thinking:
          "Because `nums` is sorted, identical duplicates must sit right next to each other. The single element is therefore the only element that differs from both its left and right neighbors (or its sole neighbor when at index `0` or `n - 1`).",
        coreIdea:
          "Handle `n == 1` by returning `nums[0]`. Walk `i = 0 .. n - 1`: at `i == 0` check `nums[0] != nums[1]`; at `i == n - 1` check `nums[n - 1] != nums[n - 2]`; for interior indices check `nums[i] != nums[i - 1] && nums[i] != nums[i + 1]`.",
        whyItWorks:
          "In a sorted array where every other element occurs twice consecutively, only the isolated single element has no matching adjacent neighbor.",
      },
      visual: {
        title: "Adjacent-Neighbor Scan on nums = [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6]",
        caption:
          "Checks neighbors left-to-right until index 6 (value 4) matches neither nums[5]=3 nor nums[7]=5.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "== next", highlight: "dim" },
            { index: "1", value: "1", address: "== prev", highlight: "dim" },
            { index: "2", value: "2", address: "== next", highlight: "dim" },
            { index: "3", value: "2", address: "== prev", highlight: "dim" },
            { index: "4", value: "3", address: "== next", highlight: "dim" },
            { index: "5", value: "3", address: "== prev", highlight: "dim" },
            { index: "6", value: "4", address: "!=3 & !=5!", highlight: "success" },
            { index: "7", value: "5", address: "not reached", highlight: "dim" },
            { index: "8", value: "5", address: "not reached", highlight: "dim" },
            { index: "9", value: "6", address: "not reached", highlight: "dim" },
            { index: "10", value: "6", address: "not reached", highlight: "dim" },
          ],
          pointers: [{ label: "single = 4", cellIndex: 6, color: "success" }],
          bracket: { from: 0, to: 6, label: "Scans 0..6 Before Match" },
        },
        components: [
          {
            label: "Boundary Index Guards",
            desc: "Index 0 only compares right, index n - 1 only compares left, and n == 1 returns immediately.",
          },
          {
            label: "Interior Neighbor Test",
            desc: "nums[i] != nums[i - 1] && nums[i] != nums[i + 1] uniquely identifies the single value.",
          },
        ],
        walkthroughSteps: [
          "Indices 0..5 each match at least one adjacent duplicate.",
          "At index 6, nums[6] = 4 differs from both nums[5] = 3 and nums[7] = 5.",
          "Returns 4 immediately without scanning indices 7..10.",
        ],
      },
      algorithm: {
        steps: [
          "If `n == 1`, return `nums[0]`.",
          "Iterate `i` from `0` to `n - 1`.",
          "If `i == 0` and `nums[0] != nums[1]`, return `nums[0]`; if `i == n - 1` and `nums[n - 1] != nums[n - 2]`, return `nums[n - 1]`.",
          "Otherwise if `nums[i] != nums[i - 1] && nums[i] != nums[i + 1]`, return `nums[i]`.",
        ],
        pseudocode: `function singleNonDuplicateBrute(nums):
    if n == 1: return nums[0]
    for i = 0 to n - 1:
        if i == 0:
            if nums[0] != nums[1]: return nums[0]
        else if i == n - 1:
            if nums[n - 1] != nums[n - 2]: return nums[n - 1]
        else:
            if nums[i] != nums[i - 1] and nums[i] != nums[i + 1]:
                return nums[i]
    return -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int singleNonDuplicate(vector<int> &nums) {
        int n = static_cast<int>(nums.size());
        if (n == 1) return nums[0];

        for (int i = 0; i < n; ++i) {
            if (i == 0) {
                if (nums[0] != nums[1]) return nums[0];
            } else if (i == n - 1) {
                if (nums[n - 1] != nums[n - 2]) return nums[n - 1];
            } else {
                if (nums[i] != nums[i - 1] && nums[i] != nums[i + 1]) {
                    return nums[i];
                }
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int singleNonDuplicate(int[] nums) {
        int n = nums.length;
        if (n == 1) return nums[0];

        for (int i = 0; i < n; i++) {
            if (i == 0) {
                if (nums[0] != nums[1]) return nums[0];
            } else if (i == n - 1) {
                if (nums[n - 1] != nums[n - 2]) return nums[n - 1];
            } else {
                if (nums[i] != nums[i - 1] && nums[i] != nums[i + 1]) {
                    return nums[i];
                }
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "The `n == 1` early return guarantees `nums[1]` and `nums[n - 2]` are valid accesses whenever the loop executes.",
          "Alternative linear brute force: bitwise XOR (`ans ^= x`) also finds the unique element in `O(N)` time without needing sortedness.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical boundary checks and neighbor inequality comparisons.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Scans up to `N` elements until finding the single element with distinct neighbors.",
        spaceExplanation:
          "Uses only scalar index variables.",
      },
    },
    optimized: {
      label: "Index-Parity Binary Search on Interior `[1..n-2]`",
      intuition: {
        thinking:
          "Look at the index parity of pairs! BEFORE the single element, every duplicate pair occupies `(even, odd)` indices: `(0,1), (2,3), (4,5)`. Once the single element inserts a 1-element shift, every pair AFTER it occupies `(odd, even)` indices: `(7,8), (9,10)`. So at `mid`: if `mid` is odd and matches `nums[mid - 1]`, or `mid` is even and matches `nums[mid + 1]`, we are on the left side of the single element (`low = mid + 1`); otherwise we are on the right side (`high = mid - 1`)!",
        bruteForceBottleneck:
          "Linear neighbor (or XOR) scans take `O(N)` time and ignore the pair-alignment parity signal.",
        coreIdea:
          "Check `n == 1`, `nums[0] != nums[1]`, and `nums[n - 1] != nums[n - 2]` upfront so binary search operates strictly on `[1 .. n - 2]` without boundary conditions. At `mid`: return `nums[mid]` if it differs from both neighbors; else if `(mid % 2 == 1 && nums[mid] == nums[mid - 1]) || (mid % 2 == 0 && nums[mid] == nums[mid + 1])`, search right (`low = mid + 1`); else search left (`high = mid - 1`).",
        eliminatedWork:
          "Eliminates half the remaining elements on every probe using only `O(1)` index parity checks.",
        techniqueUsed: "Pair-Alignment Parity Binary Search",
        whyItWorks:
          "An even-length prefix of pairs starts at index `0` with pairs at `(2k, 2k+1)`. Inserting one single element at index `s` (which must be even) forces every subsequent pair to begin at an odd index `(2k+1, 2k+2)`. Hence checking which pair-alignment pattern holds at `mid` deterministically tells us whether `s > mid` or `s < mid`.",
        comparisonWithBruteForce:
          "Improves worst-case runtime from `O(N)` to `O(log N)` using the same `O(1)` extra space.",
      },
      visual: {
        title: "Parity Binary Search on nums = [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6]",
        caption:
          "Pairs before idx 6 sit at (even, odd); pairs after idx 6 sit at (odd, even). Binary search isolates idx 6 (val 4).",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "checked", highlight: "dim" },
            { index: "1", value: "1", address: "(0,1) even-odd", highlight: "dim" },
            { index: "2", value: "2", address: "even", highlight: "dim" },
            { index: "3", value: "2", address: "(2,3) even-odd", highlight: "dim" },
            { index: "4", value: "3", address: "even", highlight: "accent" },
            { index: "5", value: "3", address: "mid1 (5%2==1, ==[4])", highlight: "warn" },
            { index: "6", value: "4", address: "mid3 (single!)", highlight: "success" },
            { index: "7", value: "5", address: "mid2 (7%2==1, !=[6])", highlight: "warn" },
            { index: "8", value: "5", address: "(7,8) odd-even", highlight: "dim" },
            { index: "9", value: "6", address: "odd", highlight: "dim" },
            { index: "10", value: "6", address: "checked", highlight: "dim" },
          ],
          pointers: [
            { label: "mid1=5 (->R)", cellIndex: 5, color: "warn" },
            { label: "mid3=6 (ANS)", cellIndex: 6, color: "success" },
            { label: "mid2=7 (->L)", cellIndex: 7, color: "accent" },
          ],
          bracket: { from: 1, to: 9, label: "Interior Search Window [1..n-2]" },
        },
        components: [
          {
            label: "Left Half Pattern (even, odd)",
            desc: "Pairs align at (0,1), (2,3), (4,5) -> single element lies strictly to the right.",
          },
          {
            label: "Right Half Pattern (odd, even)",
            desc: "Pairs shift to (7,8), (9,10) -> single element lies strictly to the left.",
          },
        ],
        walkthroughSteps: [
          "Boundary checks confirm nums[0]==nums[1] and nums[10]==nums[9], setting low = 1, high = 9.",
          "Step 1: mid = 5 (odd), nums[5]==nums[4] (3==3) -> left half -> low = 6.",
          "Step 2: mid = 7 (odd), nums[7]!=nums[6] (5!=4) -> right half -> high = 6.",
          "Step 3: mid = 6 (4 != 3 && 4 != 5) -> returns 4 immediately.",
        ],
      },
      algorithm: {
        steps: [
          "Handle edge cases upfront: if `n == 1` return `nums[0]`; if `nums[0] != nums[1]` return `nums[0]`; if `nums[n - 1] != nums[n - 2]` return `nums[n - 1]`.",
          "Initialize `low = 1`, `high = n - 2`.",
          "While `low <= high`, compute `mid = low + (high - low) / 2`.",
          "If `nums[mid] != nums[mid - 1] && nums[mid] != nums[mid + 1]`, return `nums[mid]`.",
          "If `(mid % 2 == 1 && nums[mid] == nums[mid - 1]) || (mid % 2 == 0 && nums[mid] == nums[mid + 1])`, advance `low = mid + 1`; else move `high = mid - 1`.",
        ],
        pseudocode: `function singleNonDuplicate(nums):
    if n == 1: return nums[0]
    if nums[0] != nums[1]: return nums[0]
    if nums[n - 1] != nums[n - 2]: return nums[n - 1]
    low = 1, high = n - 2
    while low <= high:
        mid = low + (high - low) / 2
        if nums[mid] != nums[mid - 1] and nums[mid] != nums[mid + 1]:
            return nums[mid]
        if (mid % 2 == 1 and nums[mid] == nums[mid - 1]) or
           (mid % 2 == 0 and nums[mid] == nums[mid + 1]):
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int singleNonDuplicate(vector<int> &nums) {
        int n = static_cast<int>(nums.size());
        if (n == 1) return nums[0];
        if (nums[0] != nums[1]) return nums[0];
        if (nums[n - 1] != nums[n - 2]) return nums[n - 1];

        int low = 1;
        int high = n - 2;

        while (low <= high) {
            int mid = low + (high - low) / 2;

            // Found the isolated element that differs from both neighbors
            if (nums[mid] != nums[mid - 1] && nums[mid] != nums[mid + 1]) {
                return nums[mid];
            }

            // Pairs aligned at (even, odd) imply single element is strictly to the right
            if ((mid % 2 == 1 && nums[mid] == nums[mid - 1]) ||
                (mid % 2 == 0 && nums[mid] == nums[mid + 1])) {
                low = mid + 1;
            } else {
                // Pairs shifted to (odd, even) imply single element is strictly to the left
                high = mid - 1;
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int singleNonDuplicate(int[] nums) {
        int n = nums.length;
        if (n == 1) return nums[0];
        if (nums[0] != nums[1]) return nums[0];
        if (nums[n - 1] != nums[n - 2]) return nums[n - 1];

        int low = 1;
        int high = n - 2;

        while (low <= high) {
            int mid = low + (high - low) / 2;

            // Found the isolated element that differs from both neighbors
            if (nums[mid] != nums[mid - 1] && nums[mid] != nums[mid + 1]) {
                return nums[mid];
            }

            // Pairs aligned at (even, odd) imply single element is strictly to the right
            if ((mid % 2 == 1 && nums[mid] == nums[mid - 1]) ||
                (mid % 2 == 0 && nums[mid] == nums[mid + 1])) {
                low = mid + 1;
            } else {
                // Pairs shifted to (odd, even) imply single element is strictly to the left
                high = mid - 1;
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Pre-checking indices `0` and `n - 1` keeps `1 <= mid <= n - 2` always true inside the loop, preventing out-of-bounds access on `mid - 1` and `mid + 1`.",
          "Notice that `mid ^ 1` is a compact bitwise equivalent for checking the partner index (`even -> even + 1`, `odd -> odd - 1`).",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical boundary pruning and index-parity binary search.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Reduces the interior window `[1..n-2]` by half on each iteration.",
        spaceExplanation:
          "Uses only constant scalar index variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan comparing adjacent neighbors (or XOR)",
          optimized: "Index-parity binary search on `[1..n-2]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal setup; XOR works even on unsorted arrays",
          optimized: "Strictly logarithmic time exploiting sorted pair parity",
        },
        {
          parameter: "Limitations",
          bruteForce: "Inspects `O(N)` elements",
          optimized: "Requires sorted order (or at least contiguous pairs) and odd length",
        },
      ],
      preferableReason:
        "Index-parity binary search meets the strict `O(log N)` time expectation with `O(1)` space by noticing how one single element flips `(even, odd)` pair alignment to `(odd, even)`.",
      tradeoffNote:
        "If the array were unsorted, bitwise XOR (`O(N)`) would be optimal; because the array is sorted, binary search wins asymptotically at `O(log N)`.",
    },
    takeaways: {
      keyConcept:
        "Trimming the endpoints (`0` and `n - 1`) lets binary search run cleanly on `[1..n-2]` where `(even, odd)` pair alignment indicates the left half and `(odd, even)` indicates the right half.",
      algorithmicPattern: "Pair-Alignment Parity Binary Search",
      commonMistakes: [
        "Forgetting to check `n == 1` or `nums[0] != nums[1]` / `nums[n - 1] != nums[n - 2]` before accessing `nums[mid - 1]` and `nums[mid + 1]`.",
        "Mixing up `(mid % 2 == 1 && nums[mid] == nums[mid - 1])` with `nums[mid + 1]`—visualize indices `[0, 1]` before flipping signs.",
      ],
      edgeCases: [
        "Single element `[42]` -> `n == 1` returns `42`.",
        "Single element at index `0`, e.g., `[1, 2, 2, 3, 3]` -> returns `1`.",
        "Single element at index `n - 1`, e.g., `[1, 1, 2, 2, 7]` -> returns `7`.",
      ],
      interviewTips: [
        "Contrast `O(N)` XOR with `O(log N)` binary search right away—interviewers often ask for `O(log N)` specifically to test if you noticed the sorted property.",
        "Explain the `(even, odd)` -> `(odd, even)` parity shift using a quick 5-element example before coding.",
      ],
      relatedProblemIds: [
        "search-x-in-sorted-array",
        "first-and-last-occurrence",
        "find-peak-element",
      ],
    },
  },
  {
    id: "count-occurrences-in-a-sorted-array",
    sequenceNumber: 116,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--logic-building",
    topicTitle: "Logic Building",
    title: "Count Occurrences in a Sorted Array",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/count-occurrences-in-a-sorted-array",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/count-occurrences-in-a-sorted-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a non-decreasing sorted integer array `arr` and an integer `target`, count and return how many times `target` appears in `arr`.",
      inputFormat:
        "A sorted integer array `arr` of length `n` and an integer `target`.",
      outputFormat:
        "Return a non-negative integer representing the frequency of `target` in `arr`.",
      constraints: [
        "1 <= arr.length <= 10^6",
        "1 <= arr[i] <= 10^6",
        "1 <= target <= 10^6",
      ],
      examples: [
        {
          input: "arr = [0, 0, 1, 1, 1, 2, 3], target = 1",
          output: "3",
          explanation: "1 appears at indices 2, 3, and 4, for a total count of 3.",
        },
        {
          input: "arr = [5, 5, 5, 5, 5, 5], target = 5",
          output: "6",
          explanation: "All 6 elements equal 5.",
        },
        {
          input: "arr = [2, 4, 6, 8, 10], target = 3",
          output: "0",
          explanation: "3 does not exist in arr, so the count is 0.",
        },
      ],
      starterSignatureNote:
        "C++: `int countOccurrences(vector<int>& arr, int target)` | Java: `public int countOccurrences(int[] arr, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Frequency Counter",
      intuition: {
        thinking:
          "Counting occurrences of `target` without binary search simply iterates through every element in `arr` and increments a counter whenever `arr[i] == target`.",
        coreIdea:
          "Initialize `cnt = 0`, loop over every element `val` in `arr`, increment `cnt` when `val == target`, and return `cnt`.",
        whyItWorks:
          "Every index is examined exactly once, so `cnt` accumulates the exact frequency of `target`.",
      },
      visual: {
        title: "Linear Frequency Count on arr = [0, 0, 1, 1, 1, 2, 3], target = 1",
        caption:
          "Visits every element sequentially, incrementing cnt at indices 2, 3, and 4 -> returns 3.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "0", address: "cnt=0", highlight: "dim" },
            { index: "1", value: "0", address: "cnt=0", highlight: "dim" },
            { index: "2", value: "1", address: "cnt=1", highlight: "success" },
            { index: "3", value: "1", address: "cnt=2", highlight: "success" },
            { index: "4", value: "1", address: "cnt=3", highlight: "success" },
            { index: "5", value: "2", address: "cnt=3", highlight: "dim" },
            { index: "6", value: "3", address: "cnt=3", highlight: "dim" },
          ],
          pointers: [{ label: "matches (cnt=3)", cellIndex: 4, color: "success" }],
          bracket: { from: 0, to: 6, label: "Full O(N) Traversal" },
        },
        components: [
          {
            label: "Frequency Counter cnt",
            desc: "Starts at 0 and increments whenever arr[i] == target.",
          },
          {
            label: "Unsorted-Safe Scan",
            desc: "Does not exploit the contiguous sorted block property of target.",
          },
        ],
        walkthroughSteps: [
          "Indices 0 and 1 hold 0 != 1, leaving cnt = 0.",
          "Indices 2, 3, and 4 match 1, raising cnt to 1, 2, and 3.",
          "Indices 5 and 6 differ from 1; returns cnt = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `cnt = 0`.",
          "Iterate through each element `val` in `arr`: if `val == target`, increment `cnt`.",
          "Return `cnt`.",
        ],
        pseudocode: `function countOccurrencesBrute(arr, target):
    cnt = 0
    for each val in arr:
        if val == target:
            cnt = cnt + 1
    return cnt`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int countOccurrences(vector<int>& arr, int target) {
        int cnt = 0;
        for (int val : arr) {
            if (val == target) {
                ++cnt;
            }
        }
        return cnt;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countOccurrences(int[] arr, int target) {
        int cnt = 0;
        for (int val : arr) {
            if (val == target) {
                cnt++;
            }
        }
        return cnt;
    }
}`,
        lineByLineNotes: [
          "Range-based `for` loops in C++ and Java avoid off-by-one indexing.",
          "Performs `N` comparisons regardless of array order, taking `O(N)` time even when `N = 10^6`.",
        ],
        equivalenceNote:
          "Both C++ and Java iterate over every element once to count `target` matches.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Visits all `N` elements sequentially.",
        spaceExplanation:
          "Only scalar counter `cnt`.",
      },
    },
    optimized: {
      label: "First & Last Occurrence Binary Searches (`last - first + 1`)",
      intuition: {
        thinking:
          "Because `arr` is sorted, all occurrences of `target` form a single contiguous range `[first .. last]`. If we locate `first` via a left-biased binary search and `last` via a right-biased binary search, the count is simply `last - first + 1` (or `0` immediately when `first == -1`).",
        bruteForceBottleneck:
          "Linear scanning walks all `O(N)` elements (`10^6` iterations) when only two boundary indices determine the exact count.",
        coreIdea:
          "Run `first = findBound(arr, target, true)`. If `first == -1`, return `0` immediately. Otherwise run `last = findBound(arr, target, false)` and return `last - first + 1`.",
        eliminatedWork:
          "Skips checking every element inside and outside the matching block by jumping logarithmically straight to its left and right edges.",
        techniqueUsed: "Biased Binary Search (First & Last Occurrence / Bounds)",
        whyItWorks:
          "In a non-decreasing array, `arr[i] == target` holds if and only if `first <= i <= last`. The cardinality of the integer interval `[first .. last]` is `last - first + 1`. (Equivalently, `upperBound(target) - lowerBound(target)` yields the identical count.)",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N)` (~10^6 operations) to `O(log N)` (~40 operations) with `O(1)` space.",
      },
      visual: {
        title: "First & Last Occurrence Search on arr = [0, 0, 1, 1, 1, 2, 3], target = 1",
        caption:
          "findBound(first=true) returns 2; findBound(first=false) returns 4 -> count = 4 - 2 + 1 = 3.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "0", address: "< 1", highlight: "dim" },
            { index: "1", value: "0", address: "< 1", highlight: "warn" },
            { index: "2", value: "1", address: "first = 2", highlight: "success" },
            { index: "3", value: "1", address: "mid1 = 3", highlight: "accent" },
            { index: "4", value: "1", address: "last = 4", highlight: "success" },
            { index: "5", value: "2", address: "> 1", highlight: "warn" },
            { index: "6", value: "3", address: "> 1", highlight: "dim" },
          ],
          pointers: [
            { label: "first = 2", cellIndex: 2, color: "success" },
            { label: "last = 4", cellIndex: 4, color: "accent" },
          ],
          bracket: { from: 2, to: 4, label: "Count = 4 - 2 + 1 = 3" },
        },
        components: [
          {
            label: "Left-Biased Search (first)",
            desc: "On arr[mid] == target, records ans = mid and shrinks high = mid - 1 to reach index 2.",
          },
          {
            label: "Right-Biased Search (last)",
            desc: "On arr[mid] == target, records ans = mid and pushes low = mid + 1 to reach index 4.",
          },
        ],
        walkthroughSteps: [
          "Left-biased search: mid=3 (1 -> first=3, high=2) -> mid=1 (0<1 -> low=2) -> mid=2 (1 -> first=2, high=1) -> returns 2.",
          "Right-biased search (since first != -1): mid=3 (1 -> last=3, low=4) -> mid=5 (2>1 -> high=4) -> mid=4 (1 -> last=4, low=5) -> returns 4.",
          "Computes last - first + 1 = 4 - 2 + 1 = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Define `findBound(arr, target, findFirst)` to return the leftmost (`findFirst = true`) or rightmost (`findFirst = false`) index of `target`, or `-1` if absent.",
          "Compute `first = findBound(arr, target, true)`; if `first == -1`, return `0` immediately.",
          "Compute `last = findBound(arr, target, false)`.",
          "Return `last - first + 1`.",
        ],
        pseudocode: `function findBound(arr, target, findFirst):
    low = 0, high = n - 1, ans = -1
    while low <= high:
        mid = low + (high - low) / 2
        if arr[mid] == target:
            ans = mid
            if findFirst: high = mid - 1
            else: low = mid + 1
        else if arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return ans

function countOccurrences(arr, target):
    first = findBound(arr, target, true)
    if first == -1: return 0
    last = findBound(arr, target, false)
    return last - first + 1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    int findBound(const vector<int>& arr, int target, bool findFirst) {
        int low = 0;
        int high = static_cast<int>(arr.size()) - 1;
        int ans = -1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == target) {
                ans = mid; // Save match and bias further left/right
                if (findFirst) {
                    high = mid - 1;
                } else {
                    low = mid + 1;
                }
            } else if (arr[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
    }

public:
    int countOccurrences(vector<int>& arr, int target) {
        int first = findBound(arr, target, true);
        if (first == -1) return 0; // Target absent; skip second binary search
        int last = findBound(arr, target, false);
        return last - first + 1;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int findBound(int[] arr, int target, boolean findFirst) {
        int low = 0;
        int high = arr.length - 1;
        int ans = -1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == target) {
                ans = mid; // Save match and bias further left/right
                if (findFirst) {
                    high = mid - 1;
                } else {
                    low = mid + 1;
                }
            } else if (arr[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
    }

    public int countOccurrences(int[] arr, int target) {
        int first = findBound(arr, target, true);
        if (first == -1) return 0; // Target absent; skip second binary search
        int last = findBound(arr, target, false);
        return last - first + 1;
    }
}`,
        lineByLineNotes: [
          "Early-returning `0` when `first == -1` avoids running the second binary search on missing targets.",
          "Equivalently, `upperBound(arr, target) - lowerBound(arr, target)` produces the exact same result (even returning `0` naturally when absent).",
        ],
        equivalenceNote:
          "Both C++ and Java share the same parameterized `findBound` helper and return `last - first + 1`.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Runs at most two `O(log N)` binary searches regardless of how many times `target` repeats.",
        spaceExplanation:
          "Constant scalar variables only.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear traversal counting matches",
          optimized: "Two binary searches finding `first` and `last` indices",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works on unsorted arrays too",
          optimized: "Stays `O(log N)` even when `N = 10^6` and all elements equal `target`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Too slow if queried repeatedly on `10^6` elements",
          optimized: "Requires `arr` to be sorted",
        },
      ],
      preferableReason:
        "Running two biased binary searches handles up to `10^6` elements (and heavy duplicate blocks) in ~40 comparisons instead of `10^6` comparisons.",
      tradeoffNote:
        "Finding one hit with binary search and scanning outward with `while` loops degrades to `O(N)` on `[5, 5, ..., 5]`; always use two binary searches (or `upperBound - lowerBound`).",
    },
    takeaways: {
      keyConcept:
        "Frequency in a sorted array equals `last - first + 1` when `target` is present (`0` when `first == -1`), computed via two `O(log N)` binary searches.",
      algorithmicPattern: "Biased Binary Search (Lower/Upper Bound Difference)",
      commonMistakes: [
        "Returning `last - first + 1` without checking `if (first == -1) return 0;`—when both `first` and `last` are `-1`, `-1 - (-1) + 1` wrongly returns `1` instead of `0`!",
        "Expanding linearly around one binary-search hit, which breaks the `O(log N)` time bound on duplicate arrays.",
      ],
      edgeCases: [
        "Target absent (`[2, 4, 6, 8, 10], target = 3`) -> `first == -1` returns `0`.",
        "Entire array equals target (`[5, 5, 5, 5, 5, 5], target = 5`) -> `5 - 0 + 1 = 6`.",
        "Target appears once at either end (`[1, 2, 3], target = 1`) -> `0 - 0 + 1 = 1`.",
      ],
      interviewTips: [
        "Mention both equivalent formulations: `last - first + 1` (with `first == -1` guard) and `upperBound - lowerBound`.",
        "Explicitly highlight why linear expansion from a single binary search match fails `O(log N)` worst-case analysis.",
      ],
      relatedProblemIds: [
        "first-and-last-occurrence",
        "lower-bound-",
        "upper-bound",
      ],
    },
  },
  {
    id: "find-square-root-of-a-number",
    sequenceNumber: 117,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--on-answers",
    topicTitle: "On answers",
    title: "Find square root of a number",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Search on Answer"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/find-square-root-of-a-number",
      leetcodeUrl: "https://leetcode.com/problems/sqrtx/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/square-root-of-a-number",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a non-negative integer `n`, compute and return the floor of its square root (`floor(sqrt(n))`), i.e., the largest integer `x >= 0` satisfying `x * x <= n`, without using built-in floating-point square root functions.",
      inputFormat:
        "A single non-negative 32-bit integer `n` (`0 <= n <= 2^31 - 1`).",
      outputFormat:
        "Return a single integer equal to `floor(sqrt(n))`.",
      constraints: ["0 <= n <= 2^31 - 1"],
      examples: [
        {
          input: "n = 36",
          output: "6",
          explanation: "6 * 6 = 36 <= 36 and 7 * 7 = 49 > 36, so the square root is 6.",
        },
        {
          input: "n = 28",
          output: "5",
          explanation: "5 * 5 = 25 <= 28 while 6 * 6 = 36 > 28, so floor(sqrt(28)) is 5.",
        },
        {
          input: "n = 0",
          output: "0",
          explanation: "The square root of 0 is 0.",
        },
      ],
      starterSignatureNote:
        "C++: `int floorSqrt(int n)` | Java: `public int floorSqrt(int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Incremental Integer Squaring (`O(sqrt(N))`)",
      intuition: {
        thinking:
          "Starting from `i = 1`, we can test consecutive integers `1, 2, 3, ...` while `i * i <= n` holds. The last `i` that satisfies `i * i <= n` is by definition `floor(sqrt(n))`.",
        coreIdea:
          "Return `0` if `n <= 0`. Otherwise loop a 64-bit counter `i = 1, 2, ...` while `i * i <= n`, saving `ans = (int)i`, and stop as soon as `i * i > n`.",
        whyItWorks:
          "Since `f(i) = i^2` is strictly increasing for `i >= 0`, testing integers upward sequentially visits every candidate `i <= floor(sqrt(n))` and halts immediately at `floor(sqrt(n)) + 1`.",
      },
      visual: {
        title: "Incremental Square Trace on n = 36",
        caption:
          "Tests i = 1..6 sequentially until i = 7 exceeds 36 (7 * 7 = 49 > 36), returning ans = 6.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 1..3",
              statusNote: "1<=36, 4<=36, 9<=36 -> ans advances to 3",
              cells: [
                { label: "1^2 = 1", highlight: "dim" },
                { label: "2^2 = 4", highlight: "dim" },
                { label: "3^2 = 9", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 4..5",
              statusNote: "16<=36, 25<=36 -> ans advances to 5",
              cells: [
                { label: "4^2 = 16", highlight: "accent" },
                { label: "5^2 = 25", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 6 (Match)",
              statusNote: "36 <= 36 -> ans = 6",
              cells: [{ label: "6^2 = 36 <= 36 (ans=6)", highlight: "success" }],
            },
            {
              stepTitle: "i = 7 (Stop)",
              statusNote: "49 > 36 -> loop exits, returns 6",
              cells: [{ label: "7^2 = 49 > 36 (stop)", highlight: "error" }],
            },
          ],
        },
        components: [
          {
            label: "64-bit Loop Variable i",
            desc: "Must be long long / long so 46341 * 46341 does not overflow 32-bit int when n = 2^31 - 1.",
          },
          {
            label: "Monotonic Stopping Condition",
            desc: "Exits as soon as i^2 exceeds n without needing to iterate up to n.",
          },
        ],
        walkthroughSteps: [
          "Checks i = 1 through i = 5: squares 1, 4, 9, 16, 25 are all <= 36.",
          "At i = 6, 36 <= 36 updates ans = 6.",
          "At i = 7, 49 > 36 breaks the loop and returns 6.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 0`, return `0`.",
          "Initialize `ans = 0`.",
          "Iterate 64-bit integer `i` starting at `1` while `i * i <= n`: update `ans = (int)i`.",
          "Return `ans`.",
        ],
        pseudocode: `function floorSqrtBrute(n):
    if n <= 0: return 0
    ans = 0
    i = 1
    while i * i <= n:
        ans = i
        i = i + 1
    return ans`,
      },
      code: {
        cpp: `class Solution {
public:
    int floorSqrt(int n) {
        if (n <= 0) return 0;
        int ans = 0;
        // Use 64-bit i so i * i does not overflow 32-bit int near INT_MAX
        for (long long i = 1; i * i <= n; ++i) {
            ans = static_cast<int>(i);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int floorSqrt(int n) {
        if (n <= 0) return 0;
        int ans = 0;
        // Use 64-bit i so i * i does not overflow 32-bit int near Integer.MAX_VALUE
        for (long i = 1; i * i <= n; i++) {
            ans = (int) i;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Declaring `i` as `long long` (C++) / `long` (Java) prevents 32-bit signed overflow at `i = 46341` when `n = 2147483647`.",
          "Takes `O(sqrt(N))` steps (~46,341 iterations at `INT_MAX`), which is fast for small `n` but slower than `O(log N)`.",
        ],
        equivalenceNote:
          "Both C++ and Java safely iterate with a 64-bit candidate square check and return identical floor values.",
      },
      complexity: {
        time: "O(sqrt(N))",
        space: "O(1)",
        timeExplanation:
          "Loops from `1` up to `floor(sqrt(N)) + 1` before terminating.",
        spaceExplanation:
          "Uses only scalar loop variables.",
      },
    },
    optimized: {
      label: "Binary Search on Answer `[1..n]` (Overflow-Safe `1LL * mid * mid`)",
      intuition: {
        thinking:
          "The predicate `P(x) = (x^2 <= n)` is monotonic on `[1..n]`: it is `true` for every `x <= floor(sqrt(n))` and `false` for every `x > floor(sqrt(n))`. Binary searching `[1..n]` for the maximum `mid` where `1LL * mid * mid <= n` finds `floor(sqrt(n))` in ~31 iterations even for `n = 2^31 - 1`!",
        bruteForceBottleneck:
          "Stepping `i` by `1` wastes `O(sqrt(N))` probes (up to ~46,341 checks) instead of halving the candidate interval.",
        coreIdea:
          "If `n == 0` return `0`. Set `low = 1`, `high = n`, `ans = 1`. In each step compute `mid = low + (high - low) / 2` and `long long sq = 1LL * mid * mid`: if `sq <= n`, save `ans = mid` and push right (`low = mid + 1`); else push left (`high = mid - 1`).",
        eliminatedWork:
          "Halves the search space `[1..n]` every probe, reducing `46,341` checks to at most `31` checks at `INT_MAX`.",
        techniqueUsed: "Binary Search on Answer (Monotonic Feasibility Predicate)",
        whyItWorks:
          "Because `x^2` increases monotonically for `x >= 1`, whenever `mid^2 <= n` all values `< mid` are also feasible so we record `ans = mid` and search `[mid + 1 .. high]`; whenever `mid^2 > n`, all values `> mid` are infeasible so we discard `[mid .. high]`. Using `1LL * mid * mid` ensures `(2^31 - 1)^2 < 2^62 < LLONG_MAX`, avoiding any overflow.",
        comparisonWithBruteForce:
          "Improves runtime from `O(sqrt(N))` down to `O(log N)` with identical `O(1)` space and zero floating-point drift.",
      },
      visual: {
        title: "Binary Search on Answer for n = 36 ([low=1 .. high=36])",
        caption:
          "Halves [1..36] across mid = 18 -> 9 -> 4 -> 6 -> 7, locking ans = 6 in 5 probes.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1-2: [1..36] -> [1..17] -> [1..8]",
              statusNote: "mid=18 (324>36 -> high=17), mid=9 (81>36 -> high=8)",
              cells: [
                { label: "mid=18 (too big)", highlight: "error" },
                { label: "mid=9 (too big)", highlight: "error" },
                { label: "new range [1..8]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 3: [1..8], mid = 4",
              statusNote: "4 * 4 = 16 <= 36 -> ans = 4, low = 5",
              cells: [
                { label: "4^2 = 16 <= 36", highlight: "success" },
                { label: "ans = 4, [5..8]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 4: [5..8], mid = 6",
              statusNote: "6 * 6 = 36 <= 36 -> ans = 6, low = 7",
              cells: [
                { label: "6^2 = 36 <= 36", highlight: "success" },
                { label: "ans = 6, [7..8]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 5: [7..8], mid = 7",
              statusNote: "7 * 7 = 49 > 36 -> high = 6 (< low=7) -> return ans = 6",
              cells: [
                { label: "7^2 = 49 > 36", highlight: "error" },
                { label: "Final ans = 6", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "64-Bit Product 1LL * mid * mid",
            desc: "Since n <= 2^31 - 1, mid^2 <= 4.61 * 10^18, which always fits cleanly inside signed 64-bit integers.",
          },
          {
            label: "Best-Feasible Latch ans",
            desc: "Records mid only when sq <= n, holding the largest feasible integer when low crosses high.",
          },
        ],
        walkthroughSteps: [
          "Initializes low = 1, high = 36, ans = 1; mid = 18 and mid = 9 exceed 36, shrinking high to 8.",
          "mid = 4 gives 16 <= 36 (ans = 4, low = 5); mid = 6 gives 36 <= 36 (ans = 6, low = 7).",
          "mid = 7 gives 49 > 36, pushing high = 6 < low = 7 and returning ans = 6.",
        ],
      },
      algorithm: {
        steps: [
          "If `n == 0`, return `0`.",
          "Initialize `low = 1`, `high = n`, `ans = 1`.",
          "While `low <= high`, compute `mid = low + (high - low) / 2` and 64-bit `sq = 1LL * mid * mid`.",
          "If `sq <= n`, record `ans = mid` and set `low = mid + 1`; otherwise set `high = mid - 1`.",
          "Return `ans`.",
        ],
        pseudocode: `function floorSqrt(n):
    if n == 0: return 0
    low = 1, high = n, ans = 1
    while low <= high:
        mid = low + (high - low) / 2
        sq = (int64)mid * mid
        if sq <= n:
            ans = mid
            low = mid + 1
        else:
            high = mid - 1
    return ans`,
      },
      code: {
        cpp: `class Solution {
public:
    int floorSqrt(int n) {
        if (n == 0) return 0;

        int low = 1;
        int high = n;
        int ans = 1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            // Multiply in 64-bit to prevent signed 32-bit overflow when mid > 46340
            long long sq = 1LL * mid * mid;
            if (sq <= n) {
                ans = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int floorSqrt(int n) {
        if (n == 0) return 0;

        int low = 1;
        int high = n;
        int ans = 1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            // Multiply in 64-bit to prevent signed 32-bit overflow when mid > 46340
            long sq = (long) mid * mid;
            if (sq <= n) {
                ans = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Both `low + (high - low) / 2` and `1LL * mid * mid` (or `(long) mid * mid`) are required to make `n = 2147483647` completely overflow-safe.",
          "Even tighter alternative: set `high = min(n, 46340)` or compare `mid <= n / mid`, which avoids 64-bit multiplication altogether.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical 64-bit overflow-safe binary search on `[1..n]`.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Halves the `[1..N]` range on each step, requiring at most 31 iterations for `N <= 2^31 - 1`.",
        spaceExplanation:
          "Uses only constant scalar variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan testing `i * i <= n`",
          optimized: "Binary search on `[1..n]` with `1LL * mid * mid <= n`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(sqrt(N))`",
          optimized: "`O(log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple incremental loop",
          optimized: "Exponentially faster (~31 steps vs ~46k at `INT_MAX`) with zero float inaccuracy",
        },
        {
          parameter: "Limitations",
          bruteForce: "Tens of thousands of steps near `INT_MAX`",
          optimized: "Must guard `mid * mid` against 32-bit overflow",
        },
      ],
      preferableReason:
        "Binary search on answer drops runtime from `O(sqrt(N))` to `O(log N)` with `O(1)` space and exact integer arithmetic.",
      tradeoffNote:
        "Newton's integer method (`x = (x + n / x) / 2`) also converges in `O(log N)` steps, while binary search generalizes effortlessly to arbitrary monotonic predicates (like `Nth Root` and `Koko Eating Bananas`).",
    },
    takeaways: {
      keyConcept:
        "Binary search the monotonic answer space `[1..n]` using 64-bit multiplication (`1LL * mid * mid <= n`) or division (`mid <= n / mid`) to prevent 32-bit overflow.",
      algorithmicPattern: "Binary Search on Answer (Numeric Feasibility)",
      commonMistakes: [
        "Writing `int sq = mid * mid;`, which overflows 32-bit signed integers for `mid >= 46341` (triggering UB in C++ and wraparound in Java on `n = 2147483647`).",
        "Using `(low + high) / 2` instead of `low + (high - low) / 2` when `low` and `high` can sum past `INT_MAX`.",
        "Returning `mid` only on exact equality and missing non-perfect squares where `ans` holds the largest feasible `mid`.",
      ],
      edgeCases: [
        "`n = 0` -> returns `0`.",
        "`n = 1` -> returns `1`.",
        "`n = 2147483647` (`2^31 - 1`) -> returns `46340` cleanly without overflow.",
      ],
      interviewTips: [
        "Proactively mention overflow at `n = 2^31 - 1` (`46340^2 < 2^31 - 1 < 46341^2`) and show `1LL * mid * mid` or `mid <= n / mid`.",
        "Point out why avoiding `sqrt()` / `double` matters when extending to `64-bit` integers where 53-bit `double` mantissas lose precision.",
      ],
      relatedProblemIds: [
        "find-nth-root-of-a-number",
        "find-the-smallest-divisor",
        "koko-eating-bananas",
      ],
    },
  },
  {
    id: "find-nth-root-of-a-number",
    sequenceNumber: 118,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--on-answers",
    topicTitle: "On answers",
    title: "Find Nth root of a number",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Search on Answer"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/find-nth-root-of-a-number",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given two positive integers `N` and `M`, find the integer `N`-th root of `M`—that is, an integer `X` satisfying `X^N == M`. If no integer satisfies `X^N == M`, return `-1`.",
      inputFormat:
        "Two integers `N` (`1 <= N <= 30`) and `M` (`1 <= M <= 10^9`).",
      outputFormat:
        "Return the exact integer `X` such that `X^N == M`, or `-1` if `M` is not a perfect `N`-th power.",
      constraints: ["1 <= N <= 30", "1 <= M <= 10^9"],
      examples: [
        {
          input: "N = 3, M = 27",
          output: "3",
          explanation: "3^3 = 27, so the exact integer cube root of 27 is 3.",
        },
        {
          input: "N = 4, M = 69",
          output: "-1",
          explanation: "2^4 = 16 < 69 and 3^4 = 81 > 69, so no integer X satisfies X^4 = 69.",
        },
        {
          input: "N = 4, M = 81",
          output: "3",
          explanation: "3^4 = 81, so the 4th root of 81 is 3.",
        },
      ],
      starterSignatureNote:
        "C++: `int NthRoot(int N, int M)` | Java: `public int NthRoot(int N, int M)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Base Search with Overflow-Safe Bounded Power",
      intuition: {
        thinking:
          "Starting from `x = 1, 2, ...`, we can test each candidate base `x` by multiplying `1` by `x` up to `N` times, aborting early as soon as the running product would exceed `M`. If we ever hit `M` exactly after `N` multiplications, return `x`; once `x^N > M`, no larger integer can equal `M`, so return `-1`.",
        coreIdea:
          "Iterate `x` from `1` to `M`. Evaluate `comparePower(x, N, M)` using integer division capping (`if (ans > M / x) return 2;`): if it returns `1` (`x^N == M`), return `x`; if it returns `2` (`x^N > M`), stop immediately and return `-1`.",
        whyItWorks:
          "Since `x^N` grows strictly with `x >= 1`, the first `x` whose `N`-th power exceeds `M` proves no integer `N`-th root exists; meanwhile capping products via `ans > M / x` guarantees exact comparisons without floating-point `pow()` inaccuracy or integer overflow.",
      },
      visual: {
        title: "Bounded Linear Base Trace on N = 3, M = 27",
        caption:
          "Evaluates x = 1 (1 < 27), x = 2 (8 < 27), and x = 3 (27 == 27) via exact integer multiplication.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "x = 1",
              statusNote: "1 * 1 * 1 = 1 < 27 -> continue",
              cells: [{ label: "1^3 = 1 < 27", highlight: "dim" }],
            },
            {
              stepTitle: "x = 2",
              statusNote: "2 * 2 * 2 = 8 < 27 -> continue",
              cells: [{ label: "2^3 = 8 < 27", highlight: "accent" }],
            },
            {
              stepTitle: "x = 3 (Exact Match)",
              statusNote: "3 -> 9 -> 27 == 27 -> returns 3!",
              cells: [{ label: "3^3 = 27 == 27 (return 3)", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "Overflow-Safe comparePower(x, N, M)",
            desc: "Checks ans > M / x before each multiplication so ans never overflows even for N = 30.",
          },
          {
            label: "Early Exit on Overshoot",
            desc: "Stops the outer loop as soon as x^N > M instead of continuing all the way to M.",
          },
        ],
        walkthroughSteps: [
          "Tests x = 1: 1^3 = 1 < 27.",
          "Tests x = 2: 2^3 = 8 < 27.",
          "Tests x = 3: 3^3 = 27 == 27 -> returns 3 (and for M = 69, N = 4, x = 3 overshoots to 81 > 69 and immediately returns -1).",
        ],
      },
      algorithm: {
        steps: [
          "Write helper `comparePower(base, exp, limit)` starting with `ans = 1`: loop `exp` times; if `ans > limit / base`, return `2` (`> limit`); else multiply `ans *= base`. After loop return `1` if `ans == limit`, else `0`.",
          "Loop `x` from `1` to `M`: call `cmp = comparePower(x, N, M)`.",
          "If `cmp == 1`, return `x`; if `cmp == 2`, return `-1`.",
          "Return `-1` if loop finishes.",
        ],
        pseudocode: `function comparePower(base, exp, limit):
    ans = 1
    for i = 1 to exp:
        if ans > limit / base: return 2
        ans = ans * base
    if ans == limit: return 1
    return 0

function NthRootBrute(N, M):
    for x = 1 to M:
        cmp = comparePower(x, N, M)
        if cmp == 1: return x
        if cmp == 2: return -1
    return -1`,
      },
      code: {
        cpp: `class Solution {
private:
    // Returns 1 if base^exp == limit, 2 if > limit, 0 if < limit (overflow-safe)
    int comparePower(int base, int exp, int limit) {
        long long ans = 1;
        for (int i = 0; i < exp; ++i) {
            if (ans > limit / base) {
                return 2;
            }
            ans *= base;
        }
        return (ans == limit) ? 1 : 0;
    }

public:
    int NthRoot(int N, int M) {
        for (int x = 1; x <= M; ++x) {
            int cmp = comparePower(x, N, M);
            if (cmp == 1) return x;
            if (cmp == 2) return -1;
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    // Returns 1 if base^exp == limit, 2 if > limit, 0 if < limit (overflow-safe)
    private int comparePower(int base, int exp, int limit) {
        long ans = 1;
        for (int i = 0; i < exp; i++) {
            if (ans > limit / base) {
                return 2;
            }
            ans *= base;
        }
        return (ans == limit) ? 1 : 0;
    }

    public int NthRoot(int N, int M) {
        for (int x = 1; x <= M; x++) {
            int cmp = comparePower(x, N, M);
            if (cmp == 1) return x;
            if (cmp == 2) return -1;
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "The division check `ans > limit / base` ensures `ans * base` never exceeds `limit` (`<= 10^9`), making 64-bit and even 32-bit overflow impossible.",
          "When `N = 1`, `x` walks up to `M` (`10^9`), taking `O(M)` time in the worst case.",
        ],
        equivalenceNote:
          "Both C++ and Java use the exact same integer-division-capped `comparePower` helper and linear scan.",
      },
      complexity: {
        time: "O(M^(1/N) * N)",
        space: "O(1)",
        timeExplanation:
          "Tests integers `1 .. ceil(M^(1/N))` taking up to `O(N)` multiplications each; for `N = 1` this degrades to `O(M)` (`10^9` steps).",
        spaceExplanation:
          "Uses only constant scalar variables.",
      },
    },
    optimized: {
      label: "Binary Search on `[1..M]` with Capped Integer Power",
      intuition: {
        thinking:
          "Because `X^N` is strictly increasing for `X >= 1`, we can binary search `X` in `[1..M]`. The classic trap is calling `pow(mid, N)` or multiplying blindly in a loop: for `mid = 5 * 10^8` and `N = 30`, even a 64-bit `long long` overflows catastrophically! Instead, `comparePower(mid, N, M)` checks `if (ans > M / mid) return 2;` BEFORE every multiplication, stopping immediately without ever overflowing or using imprecise `double` arithmetic.",
        bruteForceBottleneck:
          "Stepping `x` linearly takes `O(M)` steps when `N = 1` (up to `10^9`) and `O(M^(1/N))` steps for `N = 2`.",
        coreIdea:
          "Binary search `mid` in `[1..M]` using `comparePower(mid, N, M)`: return `mid` if `1` (`mid^N == M`), set `high = mid - 1` if `2` (`mid^N > M`), or set `low = mid + 1` if `0` (`mid^N < M`). Return `-1` if the loop exits without an exact match.",
        eliminatedWork:
          "Tests only `O(log M)` candidate roots (~30 candidates for `M = 10^9`), and `comparePower` aborts oversized powers in as few as 1–2 multiplications.",
        techniqueUsed: "Binary Search on Answer + Overflow-Safe Bounded Exponentiation",
        whyItWorks:
          "For positive integers `ans, base, limit`, `ans * base > limit` is mathematically equivalent to `ans > floor(limit / base)`. Checking this invariant before multiplying keeps `ans <= limit` at every iteration, avoiding 64-bit overflow and floating-point `double` rounding drift simultaneously while deciding `low` vs `high` cleanly.",
        comparisonWithBruteForce:
          "Slashes search steps from `O(M^(1/N))` (up to `10^9` for `N = 1`) down to `O(log M)` (~30 steps), giving `O(N log M)` worst-case time and `O(1)` space.",
      },
      visual: {
        title: "Overflow-Safe Binary Search on Answer for N = 3, M = 27",
        caption:
          "Probes [1..27] at mid = 14 (aborts on 14*14 > 27), mid = 7 (aborts on 7*7 > 27), and mid = 3 (3^3 == 27)!",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [1..27], mid = 14",
              statusNote: "i=0: ans=14; i=1: 14 > 27/14 (1) -> early abort (ret 2) -> high = 13",
              cells: [
                { label: "mid = 14", highlight: "accent" },
                { label: "14 > 27/14 -> >M", highlight: "error" },
                { label: "range [1..13]", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 2: [1..13], mid = 7",
              statusNote: "i=0: ans=7; i=1: 7 > 27/7 (3) -> early abort (ret 2) -> high = 6",
              cells: [
                { label: "mid = 7", highlight: "accent" },
                { label: "7 > 27/7 -> >M", highlight: "error" },
                { label: "range [1..6]", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 3: [1..6], mid = 3",
              statusNote: "1 -> 3 -> 9 -> 27 == 27 -> comparePower returns 1 -> return 3!",
              cells: [
                { label: "mid = 3", highlight: "success" },
                { label: "3^3 = 27 == M", highlight: "success" },
                { label: "Output: 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Pre-Multiply Cap (ans > M / mid)",
            desc: "Halts multiplication the moment the next step would exceed M, preventing 64-bit overflow and double drift.",
          },
          {
            label: "Tri-State Comparison Result",
            desc: "0 (< M) pushes low = mid + 1; 2 (> M) pulls high = mid - 1; 1 (== M) returns mid immediately.",
          },
        ],
        walkthroughSteps: [
          "Starts with low = 1, high = 27. mid = 14 aborts on step 2 (14 > 27/14), narrowing to [1..13].",
          "mid = 7 aborts on step 2 (7 > 27/7), narrowing to [1..6].",
          "mid = 3 computes 1 -> 3 -> 9 -> 27 == 27 and immediately returns 3.",
        ],
      },
      algorithm: {
        steps: [
          "Define `comparePower(mid, N, M)` returning `1` (`== M`), `2` (`> M`), or `0` (`< M`) using `if (ans > M / mid) return 2;` before multiplying.",
          "Initialize `low = 1`, `high = M`.",
          "While `low <= high`, compute `mid = low + (high - low) / 2` and `cmp = comparePower(mid, N, M)`.",
          "If `cmp == 1` return `mid`; if `cmp == 2` set `high = mid - 1`; else set `low = mid + 1`.",
          "Return `-1` if no exact integer root exists.",
        ],
        pseudocode: `function comparePower(base, exp, limit):
    ans = 1
    for i = 1 to exp:
        if ans > limit / base: return 2
        ans = ans * base
    if ans == limit: return 1
    return 0

function NthRoot(N, M):
    low = 1, high = M
    while low <= high:
        mid = low + (high - low) / 2
        cmp = comparePower(mid, N, M)
        if cmp == 1: return mid
        else if cmp == 2: high = mid - 1
        else: low = mid + 1
    return -1`,
      },
      code: {
        cpp: `class Solution {
private:
    // Returns 1 if base^exp == limit, 2 if > limit, 0 if < limit without overflow or float drift
    int comparePower(int base, int exp, int limit) {
        long long ans = 1;
        for (int i = 0; i < exp; ++i) {
            if (ans > limit / base) {
                return 2;
            }
            ans *= base;
        }
        if (ans == limit) return 1;
        return 0;
    }

public:
    int NthRoot(int N, int M) {
        int low = 1;
        int high = M;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            int cmp = comparePower(mid, N, M);
            if (cmp == 1) {
                return mid;
            } else if (cmp == 2) {
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    // Returns 1 if base^exp == limit, 2 if > limit, 0 if < limit without overflow or float drift
    private int comparePower(int base, int exp, int limit) {
        long ans = 1;
        for (int i = 0; i < exp; i++) {
            if (ans > limit / base) {
                return 2;
            }
            ans *= base;
        }
        if (ans == limit) return 1;
        return 0;
    }

    public int NthRoot(int N, int M) {
        int low = 1;
        int high = M;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            int cmp = comparePower(mid, N, M);
            if (cmp == 1) {
                return mid;
            } else if (cmp == 2) {
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Pre-checking `ans > limit / base` beats `pow(mid, N)` in both safety (zero `long long` overflow at `N = 30, mid = 5e8`) and exactness (zero IEEE-754 `double` precision drift).",
          "Because `low >= 1`, `base` inside `comparePower` is always positive so division `limit / base` is always well-defined.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical `O(N log M)` integer-capped binary search on `[1..M]`.",
      },
      complexity: {
        time: "O(N log M)",
        space: "O(1)",
        timeExplanation:
          "Performs `O(log M)` binary search steps, each running at most `N` capped integer multiplications (often terminating much sooner on large `mid`).",
        spaceExplanation:
          "Uses only constant scalar variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan of `x = 1..M` with bounded power",
          optimized: "Binary search on `[1..M]` with capped integer power",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(M^(1/N) * N)` (up to `O(M)` at `N = 1`)",
          optimized: "`O(N log M)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Straightforward sequential search",
          optimized: "Passes `N = 1, M = 10^9` and `N = 30, M = 10^9` instantaneously without overflow or float drift",
        },
        {
          parameter: "Limitations",
          bruteForce: "TLE when `N = 1` and `M = 10^9`",
          optimized: "Requires careful capped multiplication (`ans > M / mid`) rather than `pow()`",
        },
      ],
      preferableReason:
        "Binary search with capped integer multiplication solves all combinations of `1 <= N <= 30` and `1 <= M <= 10^9` in microseconds with exact integer arithmetic.",
      tradeoffNote:
        "Using binary exponentiation (`log N` multiplications) inside `comparePower` would lower complexity to `O(log N * log M)`, though for `N <= 30` the simple linear power loop with `ans > M / mid` is cleaner and equally fast.",
    },
    takeaways: {
      keyConcept:
        "Never compute `mid^N` blindly with `pow()` or uncapped loops—use a pre-multiplication cap (`if (ans > M / mid) return 2;`) inside `O(log M)` binary search.",
      algorithmicPattern: "Binary Search on Answer + Bounded Exponentiation",
      commonMistakes: [
        "Using `double` `pow(mid, N)` or `pow(M, 1.0 / N)`, which suffers rounding errors and fails strict integer equality checks.",
        "Computing `ans = ans * mid` for all `N` steps without stopping early—for `N = 30, M = 10^9`, `(5 * 10^8)^30` overflows 64-bit `long long` after just 3 steps!",
      ],
      edgeCases: [
        "`N = 1, M = 10^9` -> exact root is `10^9` (`M` itself).",
        "`N = 30, M = 1` -> `1^30 == 1`, returns `1`.",
        "`N = 30, M = 10^9` -> `1^30 = 1 < 10^9 < 2^30 = 1073741824`, returns `-1` without overflowing.",
      ],
      interviewTips: [
        "Explicitly bring up why `long long` alone isn't enough when `N = 30` and `M = 10^9`, and explain the `ans > M / mid` pre-check.",
        "Mention returning early when `cmp == 1` vs returning `-1` if the integer root doesn't exist.",
      ],
      relatedProblemIds: [
        "find-square-root-of-a-number",
        "find-the-smallest-divisor",
        "koko-eating-bananas",
      ],
    },
  },
  {
    id: "find-the-smallest-divisor",
    sequenceNumber: 119,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--on-answers",
    topicTitle: "On answers",
    title: "Find the smallest divisor",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Search on Answer"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/find-the-smallest-divisor",
      leetcodeUrl:
        "https://leetcode.com/problems/find-the-smallest-divisor-given-a-threshold/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/maths-and-number-theory/find-the-smallest-divisor-given-a-threshold",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` and an integer threshold `limit`, find the smallest positive integer `divisor >= 1` such that summing `ceil(nums[i] / divisor)` over every element in `nums` produces a total less than or equal to `limit`.",
      inputFormat:
        "An array `nums` of positive integers (`1 <= nums.length <= 5 * 10^4`) and an integer `limit >= nums.length`.",
      outputFormat:
        "Return the smallest positive integer divisor whose ceiling-division sum does not exceed `limit`.",
      constraints: [
        "1 <= nums.length <= 5 * 10^4",
        "1 <= nums[i] <= 10^6",
        "nums.length <= limit <= 10^6",
      ],
      examples: [
        {
          input: "nums = [1, 2, 3, 4, 5], limit = 8",
          output: "3",
          explanation:
            "Divisor 1 gives sum 15; divisor 2 gives 1+1+2+2+3 = 9 > 8; divisor 3 gives 1+1+1+2+2 = 7 <= 8. Thus 3 is the smallest valid divisor.",
        },
        {
          input: "nums = [8, 4, 2, 3], limit = 10",
          output: "2",
          explanation:
            "Divisor 1 gives sum 17 > 10; divisor 2 gives 4 + 2 + 1 + 2 = 9 <= 10. Thus 2 is the smallest valid divisor.",
        },
        {
          input: "nums = [8, 4, 2, 3], limit = 4",
          output: "8",
          explanation:
            "Since limit equals nums.length (4), every ceil(nums[i] / d) must equal 1, requiring d >= max(nums) = 8.",
        },
      ],
      starterSignatureNote:
        "C++: `int smallestDivisor(vector<int> &nums, int limit)` | Java: `public int smallestDivisor(int[] nums, int limit)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Divisor Search (`1 .. max(nums)`)",
      intuition: {
        thinking:
          "Any divisor `d` greater than `max(nums)` makes every `ceil(nums[i] / d) == 1`, giving the exact same minimum sum `nums.length <= limit` as `d = max(nums)`. So the answer always lies in `[1 .. max(nums)]`, and testing `d = 1, 2, ...` upward returns the first valid divisor.",
        coreIdea:
          "Find `maxVal = max(nums)`. For each candidate `d = 1 .. maxVal`, compute the ceiling-division sum using exact integer arithmetic `(num + d - 1LL) / d` in a 64-bit accumulator; return the first `d` with `sum <= limit`.",
        whyItWorks:
          "Testing candidate divisors in strictly increasing order `1, 2, ..., maxVal` guarantees the very first `d` satisfying `sum <= limit` is the smallest feasible positive divisor.",
      },
      visual: {
        title: "Linear Divisor Scan on nums = [1, 2, 3, 4, 5], limit = 8",
        caption:
          "Tests d = 1 (sum 15 > 8), d = 2 (sum 9 > 8), and d = 3 (sum 7 <= 8), returning 3.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "d = 1",
              statusNote: "ceil quotients [1, 2, 3, 4, 5] -> sum = 15 > 8 (fail)",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "sum=15 > 8", highlight: "error" },
              ],
            },
            {
              stepTitle: "d = 2",
              statusNote: "ceil quotients [1, 1, 2, 2, 3] -> sum = 9 > 8 (fail)",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "sum=9 > 8", highlight: "error" },
              ],
            },
            {
              stepTitle: "d = 3 (Smallest Feasible)",
              statusNote: "ceil quotients [1, 1, 1, 2, 2] -> sum = 7 <= 8 -> return 3!",
              cells: [
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "sum=7 <= 8", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Exact Integer Ceiling (num + d - 1) / d",
            desc: "Computes ceil(num / d) purely in integer arithmetic without floating-point ceil().",
          },
          {
            label: "64-Bit Sum Accumulator",
            desc: "Uses long long / long because 5 * 10^4 elements up to 10^6 can sum to 5 * 10^10 > INT_MAX when d = 1.",
          },
        ],
        walkthroughSteps: [
          "Finds maxVal = 5 as the upper bound for candidate divisors.",
          "d = 1 yields sum 15 > 8; d = 2 yields sum 9 > 8.",
          "d = 3 yields sum 7 <= 8 and immediately returns 3.",
        ],
      },
      algorithm: {
        steps: [
          "Find `maxVal = max(nums)` across the array.",
          "For each candidate divisor `d` from `1` to `maxVal`:",
          "Accumulate 64-bit `sum += (num + d - 1) / d` over all elements `num` in `nums`.",
          "If `sum <= limit`, return `d` immediately.",
        ],
        pseudocode: `function smallestDivisorBrute(nums, limit):
    maxVal = max(nums)
    for d = 1 to maxVal:
        sum = 0
        for each num in nums:
            sum = sum + (num + d - 1) / d
        if sum <= limit:
            return d
    return maxVal`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int smallestDivisor(vector<int> &nums, int limit) {
        int maxVal = *max_element(nums.begin(), nums.end());

        for (int d = 1; d <= maxVal; ++d) {
            long long sum = 0;
            for (int num : nums) {
                sum += (num + d - 1LL) / d;
            }
            if (sum <= limit) {
                return d;
            }
        }
        return maxVal;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int smallestDivisor(int[] nums, int limit) {
        int maxVal = 0;
        for (int num : nums) {
            maxVal = Math.max(maxVal, num);
        }

        for (int d = 1; d <= maxVal; d++) {
            long sum = 0;
            for (int num : nums) {
                sum += (num + (long) d - 1) / d;
            }
            if (sum <= limit) {
                return d;
            }
        }
        return maxVal;
    }
}`,
        lineByLineNotes: [
          "`(num + d - 1LL) / d` computes integer ceiling cleanly without casting to `double`.",
          "Testing up to `maxVal = 10^6` across `5 * 10^4` elements yields `O(N * maxVal)` ~ `5 * 10^10` operations, timing out on large inputs.",
        ],
        equivalenceNote:
          "Both C++ and Java compute identical 64-bit ceiling sums over `d = 1..maxVal`.",
      },
      complexity: {
        time: "O(N * max(nums))",
        space: "O(1)",
        timeExplanation:
          "Can scan all `N` elements for each candidate divisor up to `max(nums)`.",
        spaceExplanation:
          "Uses only constant scalar variables.",
      },
    },
    optimized: {
      label: "Binary Search on Divisor Range `[1 .. max(nums)]`",
      intuition: {
        thinking:
          "As the divisor `d` increases, every term `ceil(nums[i] / d)` stays the same or shrinks, so `sum(d)` is monotonically non-increasing! Thus if `sum(mid) <= limit`, `mid` is feasible (and maybe an even smaller divisor works -> `high = mid - 1`); if `sum(mid) > limit`, `mid` is too small so we must increase the divisor (`low = mid + 1`).",
        bruteForceBottleneck:
          "Linearly stepping `d = 1, 2, ..., 10^6` computes up to `10^6` full array sums (`O(N * max(nums))`).",
        coreIdea:
          "Set `low = 1`, `high = max(nums)`, `ans = high`. Binary search `mid = low + (high - low) / 2`: compute `sum = sum((num + mid - 1LL) / mid)` in 64-bit integer; if `sum <= limit`, record `ans = mid` and push `high = mid - 1`; else push `low = mid + 1`.",
        eliminatedWork:
          "Reduces the number of divisor evaluations from `10^6` down to `log2(10^6) <= 20` evaluations.",
        techniqueUsed: "Binary Search on Answer (Monotonic Minimizing Predicate)",
        whyItWorks:
          "Because `sum(d)` decreases monotonically with `d` and `sum(max(nums)) == nums.length <= limit`, the feasible region `[d_min .. max(nums)]` is a suffix of `[1 .. max(nums)]`. Recording `ans = mid` whenever `sum <= limit` and narrowing left finds the exact minimum feasible divisor `d_min`.",
        comparisonWithBruteForce:
          "Drops time complexity from `O(N * max(nums))` (~5 * 10^10 ops) to `O(N log(max(nums)))` (~10^6 ops) using `O(1)` space.",
      },
      visual: {
        title: "Binary Search on Divisor [1..5] for nums = [1, 2, 3, 4, 5], limit = 8",
        caption:
          "Probes mid=3 (sum=7<=8 -> ans=3, high=2) -> mid=1 (sum=15>8 -> low=2) -> mid=2 (sum=9>8 -> low=3) -> returns 3.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [1..5], mid = 3",
              statusNote: "ceil [1,1,1,2,2] -> sum = 7 <= 8 -> ans = 3, high = 2",
              cells: [
                { label: "mid = 3", highlight: "success" },
                { label: "sum = 7 <= 8", highlight: "success" },
                { label: "ans = 3, [1..2]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 2: [1..2], mid = 1",
              statusNote: "ceil [1,2,3,4,5] -> sum = 15 > 8 -> low = 2",
              cells: [
                { label: "mid = 1", highlight: "warn" },
                { label: "sum = 15 > 8", highlight: "error" },
                { label: "range [2..2]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 3: [2..2], mid = 2",
              statusNote: "ceil [1,1,2,2,3] -> sum = 9 > 8 -> low = 3 (> high=2) -> return 3",
              cells: [
                { label: "mid = 2", highlight: "warn" },
                { label: "sum = 9 > 8", highlight: "error" },
                { label: "Final ans = 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Search Bounds [1 .. max(nums)]",
            desc: "1 is the smallest positive divisor; max(nums) yields minimum possible sum equal to nums.length.",
          },
          {
            label: "Helper sumByDivisor(nums, d)",
            desc: "Returns exact 64-bit ceiling sum in O(N) time without float rounding or 32-bit overflow.",
          },
        ],
        walkthroughSteps: [
          "Computes maxVal = 5; sets low = 1, high = 5, ans = 5.",
          "mid = 3 achieves sum = 7 <= 8, tightening ans = 3 and searching left [1..2].",
          "mid = 1 (sum = 15) and mid = 2 (sum = 9) both exceed limit 8, exiting with ans = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Find `maxVal = max(nums)`.",
          "Initialize `low = 1`, `high = maxVal`, `ans = maxVal`.",
          "While `low <= high`, compute `mid = low + (high - low) / 2` and 64-bit `sum = sumByDivisor(nums, mid)` using `(num + mid - 1) / mid`.",
          "If `sum <= limit`, save `ans = mid` and try smaller divisors (`high = mid - 1`); else increase divisor (`low = mid + 1`).",
          "Return `ans`.",
        ],
        pseudocode: `function sumByDivisor(nums, divisor):
    total = 0
    for each num in nums:
        total = total + (num + divisor - 1) / divisor
    return total

function smallestDivisor(nums, limit):
    low = 1
    high = max(nums)
    ans = high
    while low <= high:
        mid = low + (high - low) / 2
        if sumByDivisor(nums, mid) <= limit:
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    long long sumByDivisor(const vector<int>& nums, int divisor) {
        long long total = 0;
        for (int num : nums) {
            total += (num + divisor - 1LL) / divisor;
        }
        return total;
    }

public:
    int smallestDivisor(vector<int> &nums, int limit) {
        int low = 1;
        int high = *max_element(nums.begin(), nums.end());
        int ans = high;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (sumByDivisor(nums, mid) <= limit) {
                ans = mid; // Feasible divisor; search left for an even smaller one
                high = mid - 1;
            } else {
                low = mid + 1; // Sum exceeds limit; need a larger divisor
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private long sumByDivisor(int[] nums, int divisor) {
        long total = 0;
        for (int num : nums) {
            total += (num + (long) divisor - 1) / divisor;
        }
        return total;
    }

    public int smallestDivisor(int[] nums, int limit) {
        int low = 1;
        int high = 0;
        for (int num : nums) {
            high = Math.max(high, num);
        }
        int ans = high;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (sumByDivisor(nums, mid) <= limit) {
                ans = mid; // Feasible divisor; search left for an even smaller one
                high = mid - 1;
            } else {
                low = mid + 1; // Sum exceeds limit; need a larger divisor
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Returning `long long` / `long` from `sumByDivisor` prevents 32-bit overflow when `nums.length = 5 * 10^4`, `nums[i] = 10^6`, and `mid = 1` (`sum = 5 * 10^10`).",
          "Using `(num + divisor - 1LL) / divisor` keeps the entire calculation in exact integer arithmetic, avoiding floating-point `Math.ceil((double) num / divisor)`.",
        ],
        equivalenceNote:
          "Both C++ and Java use identical 64-bit integer ceiling sums inside binary search over `[1..max(nums)]`.",
      },
      complexity: {
        time: "O(N log(max(nums)))",
        space: "O(1)",
        timeExplanation:
          "Performs at most `ceil(log2(max(nums)))` (~20) binary search steps, each computing an `O(N)` ceiling sum.",
        spaceExplanation:
          "Uses only constant scalar accumulator and index variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan of divisors `1 .. max(nums)`",
          optimized: "Binary search on divisors `[1 .. max(nums)]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * max(nums))`",
          optimized: "`O(N log(max(nums)))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple sequential check",
          optimized: "Easily passes `N = 5 * 10^4, max = 10^6` in ~20 passes",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on large `max(nums)`",
          optimized: "Requires recognizing monotonic decreasing sum property",
        },
      ],
      preferableReason:
        "Binary search over `[1..max(nums)]` drops divisor evaluations from `10^6` to ~20, transforming a `5 * 10^10`-op TLE into an instant `O(N log M)` pass.",
      tradeoffNote:
        "You can even short-circuit inside `sumByDivisor` once `total > limit` to trim constant factors slightly further.",
    },
    takeaways: {
      keyConcept:
        "Because `sum(ceil(nums[i] / d))` is monotonically non-increasing in `d`, binary searching `[1..max(nums)]` finds the smallest feasible divisor in `O(N log(max(nums)))`.",
      algorithmicPattern: "Binary Search on Answer (Minimizing Monotonic Threshold)",
      commonMistakes: [
        "Using `int total = 0` inside `sumByDivisor`—when `nums.length = 5 * 10^4` and `nums[i] = 10^6`, `d = 1` produces a sum of `5 * 10^10`, overflowing 32-bit `int`!",
        "Starting binary search at `low = 0` instead of `low = 1`, which risks division by zero!",
        "Using `nums[i] / divisor` (floor) instead of `(nums[i] + divisor - 1) / divisor` (ceil).",
      ],
      edgeCases: [
        "`limit == nums.length` (`[8, 4, 2, 3], limit = 4`) -> requires `d = max(nums) = 8`.",
        "Large values (`50000` copies of `10^6` with `limit = 500000`) -> requires 64-bit `total` to avoid overflow at small `mid`.",
        "Single-element array `[10], limit = 1` -> returns `10`.",
      ],
      interviewTips: [
        "Verify both monotonicity (`d1 < d2 => sum(d1) >= sum(d2)`) and the search bounds (`1` to `max(nums)`) before coding.",
        "Always point out `long long` / `long` for the sum accumulator and exact integer ceiling `(x + d - 1) / d`.",
      ],
      relatedProblemIds: [
        "find-square-root-of-a-number",
        "find-nth-root-of-a-number",
        "koko-eating-bananas",
        "capacity-to-ship-packages-within-d-days",
      ],
    },
  },
];

