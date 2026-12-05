import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_07: DSACodingProblem[] = [
  {
    id: "koko-eating-bananas",
    sequenceNumber: 120,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--on-answers",
    topicTitle: "On answers",
    title: "Koko eating bananas",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Search on Answer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/koko-eating-bananas",
      leetcodeUrl: "https://leetcode.com/problems/koko-eating-bananas/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/koko-eating-bananas",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given `n` piles of bananas where `nums[i]` denotes the banana count in the `i`-th pile and an integer hour budget `h`, find the minimum integer eating speed `k` (bananas per hour) such that all bananas can be finished within `h` hours. In one hour, Koko picks one non-empty pile and eats up to `k` bananas; if the pile has fewer than `k` bananas, she eats the entire pile and rests for the remainder of that hour.",
      inputFormat:
        "An integer array `nums` of length `n` (`nums[i]` bananas per pile) and an integer `h` representing total available hours.",
      outputFormat:
        "Return a single integer representing the minimum eating rate `k` (bananas per hour) to finish all piles in at most `h` hours.",
      constraints: [
        "1 <= n <= 10^4",
        "n <= h <= 10^9",
        "1 <= nums[i] <= 10^9",
      ],
      examples: [
        {
          input: "n = 4, nums = [7, 15, 6, 3], h = 8",
          output: "5",
          explanation:
            "At speed k = 5: ceil(7/5) + ceil(15/5) + ceil(6/5) + ceil(3/5) = 2 + 3 + 2 + 1 = 8 hours <= 8. At speed 4, total hours = 2 + 4 + 2 + 1 = 9 > 8.",
        },
        {
          input: "n = 5, nums = [25, 12, 8, 14, 19], h = 5",
          output: "25",
          explanation:
            "Because n == h == 5, every pile must be finished in exactly 1 hour, forcing speed k to equal max(nums) = 25.",
        },
        {
          input: "n = 4, nums = [3, 7, 6, 11], h = 8",
          output: "4",
          explanation:
            "At speed k = 4: 1 + 2 + 2 + 3 = 8 hours <= 8, whereas k = 3 requires 1 + 3 + 2 + 4 = 10 hours.",
        },
      ],
      starterSignatureNote:
        "C++: `int minimumRateToEatBananas(vector<int> nums, int h)` | Java: `public int minimumRateToEatBananas(int[] nums, int h)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Search Over Candidate Eating Speeds",
      intuition: {
        thinking:
          "Since `n <= h`, eating at the maximum pile size `max(nums)` always takes exactly `n` hours (`<= h`), guaranteeing a valid answer inside `[1, max(nums)]`. Why not test every integer speed starting from `1` upward until the total hours fits within `h`?",
        coreIdea:
          "Iterate `k` sequentially from `1` to `max(nums)`. For each `k`, compute `totalHours = sum(ceil(nums[i] / k))` using integer ceiling `(pile + k - 1) / k` in 64-bit arithmetic, and return the very first `k` with `totalHours <= h`.",
        whyItWorks:
          "Testing candidate rates in strictly ascending order guarantees that the first feasible `k` encountered is the global minimum valid eating speed.",
      },
      visual: {
        title: "Linear Speed Scan on nums = [7, 15, 6, 3], h = 8",
        caption: "Each speed k from 1 upward evaluates ceiling hours across all 4 piles until totalHours <= 8.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "k = 1",
              statusNote: "hours = 7 + 15 + 6 + 3 = 31 > 8 (too slow)",
              cells: [
                { label: "k=1", highlight: "error" },
                { label: "hrs=31", highlight: "dim" },
              ],
            },
            {
              stepTitle: "k = 3",
              statusNote: "hours = 3 + 5 + 2 + 1 = 11 > 8 (too slow)",
              cells: [
                { label: "k=3", highlight: "warn" },
                { label: "hrs=11", highlight: "dim" },
              ],
            },
            {
              stepTitle: "k = 4",
              statusNote: "hours = 2 + 4 + 2 + 1 = 9 > 8 (too slow)",
              cells: [
                { label: "k=4", highlight: "warn" },
                { label: "hrs=9", highlight: "dim" },
              ],
            },
            {
              stepTitle: "k = 5",
              statusNote: "hours = 2 + 3 + 2 + 1 = 8 <= 8 -> return 5",
              cells: [
                { label: "k=5", highlight: "success" },
                { label: "hrs=8", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Candidate Speed k", desc: "Tested sequentially from 1 up to max(nums) = 15." },
          { label: "Total Hours Sum", desc: "64-bit accumulator of ceil(pile / k) across all piles." },
        ],
        walkthroughSteps: [
          "Find max(nums) = 15 to bound the upper limit of the speed search.",
          "Speeds k = 1..4 all exceed the 8-hour limit (k = 4 yields 9 hours).",
          "At k = 5, ceil(7/5)+ceil(15/5)+ceil(6/5)+ceil(3/5) = 8 <= 8, so linear search immediately returns 5.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `maxPile`, the maximum value in `nums`.",
          "Loop `k` from `1` to `maxPile`.",
          "Inside the loop, accumulate `totalHours += (pile + k - 1) / k` using a 64-bit integer (`long long` / `long`).",
          "As soon as `totalHours <= h`, return `k`.",
        ],
        pseudocode: `function minimumRateBrute(nums, h):
    maxPile = max(nums)
    for k = 1 to maxPile:
        totalHours = 0
        for pile in nums:
            totalHours += (pile + k - 1) / k
        if totalHours <= h:
            return k
    return maxPile`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    // Compute hours needed at eating speed k using 64-bit arithmetic to avoid overflow
    long long hoursRequired(const vector<int>& nums, int k) {
        long long total = 0;
        for (int pile : nums) {
            total += (static_cast<long long>(pile) + k - 1) / k;
        }
        return total;
    }

public:
    int minimumRateToEatBananas(vector<int> nums, int h) {
        int maxPile = *max_element(nums.begin(), nums.end());

        // Test speeds from 1 upward; first feasible speed is minimum
        for (int k = 1; k <= maxPile; ++k) {
            if (hoursRequired(nums, k) <= h) {
                return k;
            }
        }
        return maxPile;
    }
};`,
        java: `import java.util.*;

class Solution {
    // Compute hours needed at eating speed k using 64-bit long to prevent overflow
    private long hoursRequired(int[] nums, int k) {
        long total = 0;
        for (int pile : nums) {
            total += ((long) pile + k - 1) / k;
        }
        return total;
    }

    public int minimumRateToEatBananas(int[] nums, int h) {
        int maxPile = 0;
        for (int pile : nums) {
            maxPile = Math.max(maxPile, pile);
        }

        // Test speeds sequentially from 1 upward; first feasible speed is minimum
        for (int k = 1; k <= maxPile; k++) {
            if (hoursRequired(nums, k) <= h) {
                return k;
            }
        }
        return maxPile;
    }
}`,
        lineByLineNotes: [
          "Integer ceiling `(pile + k - 1) / k` avoids floating-point rounding inaccuracies from `ceil((double)pile / k)`.",
          "Casting `pile` to 64-bit `long long`/`long` prevents overflow both in `pile + k - 1` and when summing up to `10^4 * 10^9 = 10^13` hours.",
        ],
        equivalenceNote:
          "Both C++ and Java solutions evaluate `hoursRequired` for `k = 1..maxPile` with 64-bit accumulators and return identically.",
      },
      complexity: {
        time: "O(N * max(nums))",
        space: "O(1)",
        timeExplanation:
          "Up to `max(nums)` (up to `10^9`) candidate speeds are checked, each requiring an `O(N)` pass over all piles.",
        spaceExplanation:
          "Only scalar loop and accumulator variables are allocated.",
      },
    },
    optimized: {
      label: "Binary Search on Answer Space [1 .. max(nums)]",
      intuition: {
        thinking:
          "Increasing eating speed `k` can never increase the total hours needed—it is monotonically non-increasing. Thus the feasibility predicate `hoursRequired(k) <= h` transitions cleanly from `false` to `true` at the exact optimal speed.",
        bruteForceBottleneck:
          "Linearly stepping `k = 1, 2, ...` takes up to `10^9` outer iterations when `nums[i]` is large, far exceeding time limits.",
        coreIdea:
          "Binary search on `k` over `[1, max(nums)]`. Whenever `hoursRequired(mid) <= h`, record `mid` as a candidate answer and search left (`high = mid - 1`) for a smaller feasible speed; otherwise raise the lower bound (`low = mid + 1`).",
        eliminatedWork:
          "Reduces candidate speed checks from `max(nums)` (`<= 10^9`) to at most `ceil(log2(max(nums)))` (`<= 30`) iterations.",
        techniqueUsed: "Binary Search on Monotonic Answer Space (Lower-Bound Feasibility)",
        whyItWorks:
          "If Koko finishes in `<= h` hours at speed `mid`, she also finishes in `<= h` hours at any `k > mid`, so speeds above `mid` cannot be smaller valid answers. Conversely, if `mid` takes `> h` hours, no slower speed `k <= mid` can succeed.",
        comparisonWithBruteForce:
          "Replaces `O(N * max(nums))` exhaustive speed enumeration with `O(N * log(max(nums)))` logarithmic convergence while keeping `O(1)` auxiliary space.",
      },
      visual: {
        title: "Answer-Space Binary Search Trace on nums = [7, 15, 6, 3], h = 8",
        caption: "Search range [low..high] narrows from [1..15] to answer 5 in 4 mid evaluations.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [1..15]",
              statusNote: "mid = 8 -> hrs = 2+2+1+1 = 6 <= 8 -> ans = 8, high = 7",
              cells: [
                { label: "low=1", highlight: "dim" },
                { label: "mid=8", highlight: "success" },
                { label: "high=15", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 2: [1..7]",
              statusNote: "mid = 4 -> hrs = 2+4+2+1 = 9 > 8 -> low = 5",
              cells: [
                { label: "low=1", highlight: "dim" },
                { label: "mid=4", highlight: "warn" },
                { label: "high=7", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 3: [5..7]",
              statusNote: "mid = 6 -> hrs = 2+3+1+1 = 7 <= 8 -> ans = 6, high = 5",
              cells: [
                { label: "low=5", highlight: "accent" },
                { label: "mid=6", highlight: "success" },
                { label: "high=7", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 4: [5..5]",
              statusNote: "mid = 5 -> hrs = 2+3+2+1 = 8 <= 8 -> ans = 5, high = 4 (stop)",
              cells: [
                { label: "low=5", highlight: "success" },
                { label: "mid=5", highlight: "success" },
                { label: "ans=5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Search Interval [low..high]", desc: "Spans feasible speed candidates between 1 and max(nums)." },
          { label: "hrs(mid) <= h", desc: "Monotonic predicate deciding whether to move left (try slower) or right (speed up)." },
        ],
        walkthroughSteps: [
          "Start with low = 1, high = 15, ans = 15. Check mid = 8 -> 6 <= 8, tighten high = 7.",
          "Check mid = 4 -> 9 > 8 (too slow), discard [1..4] by setting low = 5.",
          "Check mid = 6 (7 <= 8, ans = 6, high = 5), then mid = 5 (8 <= 8, ans = 5, high = 4); loop terminates returning 5.",
        ],
      },
      algorithm: {
        steps: [
          "Set `low = 1`, `high = max(nums)`, and initialize `ans = high`.",
          "While `low <= high`, compute `mid = low + (high - low) / 2`.",
          "Compute 64-bit `totalHours` at speed `mid` (early-exit option if `totalHours > h`).",
          "If `totalHours <= h`, update `ans = mid` and set `high = mid - 1`; otherwise set `low = mid + 1`.",
          "Return `ans` when the search window closes.",
        ],
        pseudocode: `function minimumRateToEatBananas(nums, h):
    low = 1
    high = max(nums)
    ans = high
    while low <= high:
        mid = low + (high - low) / 2
        if hoursRequired(nums, mid) <= h:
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
    // Calculate total hours at speed k with 64-bit sum and early exit once > h
    bool canFinish(const vector<int>& nums, int k, int h) {
        long long total = 0;
        for (int pile : nums) {
            total += (static_cast<long long>(pile) + k - 1) / k;
            if (total > h) return false;
        }
        return true;
    }

public:
    int minimumRateToEatBananas(vector<int> nums, int h) {
        int low = 1;
        int high = *max_element(nums.begin(), nums.end());
        int ans = high;

        // Binary search for the smallest speed k that finishes within h hours
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (canFinish(nums, mid, h)) {
                ans = mid;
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
    // Check whether speed k finishes all piles within h hours using 64-bit sum
    private boolean canFinish(int[] nums, int k, int h) {
        long total = 0;
        for (int pile : nums) {
            total += ((long) pile + k - 1) / k;
            if (total > h) return false;
        }
        return true;
    }

    public int minimumRateToEatBananas(int[] nums, int h) {
        int low = 1;
        int high = 0;
        for (int pile : nums) {
            high = Math.max(high, pile);
        }
        int ans = high;

        // Binary search on eating speed [1..maxPile]
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (canFinish(nums, mid, h)) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Early return `if (total > h) return false` avoids unnecessary iterations and ensures `total` never exceeds `h + maxPile`.",
          "`low + (high - low) / 2` avoids signed 32-bit overflow even when `low + high > INT_MAX`.",
        ],
        equivalenceNote:
          "C++ and Java execute identical binary search bounds `[1, maxPile]` and 64-bit ceiling checks.",
      },
      complexity: {
        time: "O(N * log(max(nums)))",
        space: "O(1)",
        timeExplanation:
          "Binary search runs `O(log(max(nums)))` iterations (`<= 30` for `10^9`), and each feasibility check scans `N` piles in `O(N)`.",
        spaceExplanation:
          "Uses only constant scalar variables (`low`, `high`, `mid`, `ans`, `total`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan of eating speed `k = 1 .. max(nums)`",
          optimized: "Binary search on monotonic answer space `[1 .. max(nums)]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * max(nums))`",
          optimized: "`O(N * log(max(nums)))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial loop; finds small answers quickly when `k` is tiny",
          optimized: "Handles `nums[i] = 10^9` in at most 30 feasibility checks",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out (`~10^13` ops) when `max(nums)` reaches `10^9`",
          optimized: "Requires identifying monotonicity of `hoursRequired(k)`",
        },
      ],
      preferableReason:
        "Binary search slashes the `10^9` speed search down to at most 30 iterations with identical `O(1)` auxiliary memory.",
      tradeoffNote:
        "Because `n <= h` is guaranteed, `high = max(nums)` is always valid; if `h` could be smaller than `n`, you would first check impossibility before searching.",
    },
    takeaways: {
      keyConcept:
        "Whenever a problem asks for the minimum/maximum parameter `x` satisfying a monotonic constraint over `O(N)` verification, binary search directly over the range of `x`.",
      algorithmicPattern: "Binary Search on Answer Space (Minimization)",
      commonMistakes: [
        "Accumulating `totalHours` in a 32-bit `int` instead of `long long`/`long`, causing overflow when `n = 10^4` and `nums[i] = 10^9`.",
        "Using `pile / k` without ceiling rounding or floating-point `Math.ceil` with integer division `(pile / k)` inside the argument.",
      ],
      edgeCases: [
        "`n == h`: minimum speed equals `max(nums)`.",
        "Single pile `n = 1` with huge `nums[0] = 10^9` and `h = 10^9` -> answer is `1`.",
      ],
      interviewTips: [
        "Explain why `low = 1` (not `0`, which causes division by zero) and `high = max(nums)` (not `sum(nums)`, since you cannot eat two piles in one hour).",
        "Mention early termination inside `canFinish` once `total > h` as a clean practical micro-optimization.",
      ],
      relatedProblemIds: [
        "find-the-smallest-divisor",
        "minimum-days-to-make-m-bouquets",
        "capacity-to-ship-packages-within-d-days",
      ],
    },
  },

  {
    id: "minimum-days-to-make-m-bouquets",
    sequenceNumber: 121,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--on-answers",
    topicTitle: "On answers",
    title: "Minimum days to make M bouquets",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Search on Answer"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/minimum-days-to-make-m-bouquets",
      leetcodeUrl:
        "https://leetcode.com/problems/minimum-number-of-days-to-make-m-bouquets/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/minimum-days-to-make-m-bouquets",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You are given `n` roses in a row where `nums[i]` specifies the day on which the `i`-th rose blooms. Each bouquet requires `k` adjacent bloomed roses. Determine the minimum number of days needed to form at least `m` bouquets, or return `-1` if forming `m` bouquets is impossible.",
      inputFormat:
        "An integer `n`, an integer array `nums` of length `n` representing bloom days, integer `k` (adjacent roses per bouquet), and integer `m` (target bouquets).",
      outputFormat:
        "Return the minimum number of days to make at least `m` bouquets, or `-1` if impossible.",
      constraints: [
        "1 <= n <= 10^5",
        "1 <= nums[i] <= 10^9",
        "1 <= m <= 10^6",
        "1 <= k <= n",
      ],
      examples: [
        {
          input: "n = 8, nums = [7, 7, 7, 7, 13, 11, 12, 7], m = 2, k = 3",
          output: "12",
          explanation:
            "By day 12, bloomed positions form [B, B, B, B, ., B, B, B]: the first 4 adjacent bloomed roses yield 1 bouquet of 3, and the last 3 yield a second bouquet of 3.",
        },
        {
          input: "n = 5, nums = [1, 10, 3, 10, 2], m = 3, k = 2",
          output: "-1",
          explanation:
            "3 bouquets of 2 roses require 6 roses total, but only 5 roses exist in the garden.",
        },
        {
          input: "n = 5, nums = [1, 10, 3, 10, 2], m = 3, k = 1",
          output: "3",
          explanation:
            "By day 3, roses at indices 0 (day 1), 2 (day 3), and 4 (day 2) have bloomed, giving 3 bouquets of size 1.",
        },
      ],
      starterSignatureNote:
        "C++: `int roseGarden(int n, vector<int> nums, int k, int m)` | Java: `public int roseGarden(int n, int[] nums, int k, int m)` inside `class Solution`. Note `k` precedes `m` in the starter parameter list.",
    },
    bruteForce: {
      label: "Sequential Day-by-Day Simulation",
      intuition: {
        thinking:
          "First check if enough roses exist (`m * k <= n`). If so, waiting until `max(nums)` ensures every rose blooms, so the answer lies between `min(nums)` and `max(nums)`. Check each day `d` in ascending order until `m` bouquets become possible.",
        coreIdea:
          "Guard against impossibility via 64-bit check `(long)m * k > n`. Otherwise iterate `day` from `min(nums)` to `max(nums)`, greedily counting consecutive roses with `nums[i] <= day`, and return the first `day` producing at least `m` bouquets.",
        whyItWorks:
          "Evaluating every integer day from earliest bloom upward guarantees we encounter the minimum sufficient wait day first.",
      },
      visual: {
        title: "Day-by-Day Bloom Check on [7, 7, 7, 7, 13, 11, 12, 7], m=2, k=3",
        caption: "Only contiguous bloomed streaks of length >= 3 contribute bouquets; unbloomed roses reset the streak.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Day 7",
              statusNote: "Bloomed streak [0..3]=4 -> 1 bouquet, index 7=1 -> 0 bouquets (total 1 < 2)",
              cells: [
                { label: "7", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "13", highlight: "dim" },
                { label: "11", highlight: "dim" },
                { label: "12", highlight: "dim" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Day 11",
              statusNote: "Streaks: [0..3] (1 bqt) and [5] + [7] (not adjacent, 0 bqts) -> total 1 < 2",
              cells: [
                { label: "7", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "13", highlight: "dim" },
                { label: "11", highlight: "success" },
                { label: "12", highlight: "dim" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Day 12",
              statusNote: "Streaks: [0..3] (len 4 -> 1 bqt) and [5..7] (len 3 -> 1 bqt) -> total 2 >= 2!",
              cells: [
                { label: "7", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "13", highlight: "dim" },
                { label: "11", highlight: "success" },
                { label: "12", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Contiguous Streak cnt", desc: "Increments while nums[i] <= day and resets to 0 on unbloomed roses." },
          { label: "64-bit Guard (m * k > n)", desc: "Prevents integer overflow when m = 10^6 and k = 10^5." },
        ],
        walkthroughSteps: [
          "Verify (long)m * k = 6 <= n = 8 so making 2 bouquets is possible.",
          "Days 7 through 11 produce only 1 bouquet because index 6 (day 12) separates index 5 and index 7.",
          "On day 12, suffix [5..7] forms 3 consecutive bloomed roses, yielding 2 bouquets total -> return 12.",
        ],
      },
      algorithm: {
        steps: [
          "If `(long)m * k > n`, return `-1` immediately because total required roses exceed `n`.",
          "Find `minDay = min(nums)` and `maxDay = max(nums)`.",
          "For `day` from `minDay` to `maxDay`, count contiguous runs of `nums[i] <= day` and add `runLen / k` whenever a run ends.",
          "Return the first `day` where total bouquets `>= m`.",
        ],
        pseudocode: `function roseGardenBrute(n, nums, k, m):
    if m * k > n: return -1
    minDay = min(nums), maxDay = max(nums)
    for day = minDay to maxDay:
        if countBouquets(nums, day, k) >= m:
            return day
    return -1`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    bool canMake(const vector<int>& nums, int day, int k, int m) {
        int bouquets = 0;
        int consecutive = 0;
        for (int bloom : nums) {
            if (bloom <= day) {
                consecutive++;
                if (consecutive == k) {
                    bouquets++;
                    consecutive = 0;
                }
            } else {
                consecutive = 0;
            }
        }
        return bouquets >= m;
    }

public:
    int roseGarden(int n, vector<int> nums, int k, int m) {
        if (static_cast<long long>(m) * k > n) {
            return -1;
        }
        auto mm = minmax_element(nums.begin(), nums.end());
        int minDay = *mm.first;
        int maxDay = *mm.second;

        // Check every integer day from earliest bloom to latest bloom
        for (int day = minDay; day <= maxDay; ++day) {
            if (canMake(nums, day, k, m)) {
                return day;
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean canMake(int[] nums, int day, int k, int m) {
        int bouquets = 0;
        int consecutive = 0;
        for (int bloom : nums) {
            if (bloom <= day) {
                consecutive++;
                if (consecutive == k) {
                    bouquets++;
                    consecutive = 0;
                }
            } else {
                consecutive = 0;
            }
        }
        return bouquets >= m;
    }

    public int roseGarden(int n, int[] nums, int k, int m) {
        // Use 64-bit long so m * k (up to 10^11) cannot overflow 32-bit int
        if ((long) m * k > n) {
            return -1;
        }
        int minDay = nums[0], maxDay = nums[0];
        for (int bloom : nums) {
            minDay = Math.min(minDay, bloom);
            maxDay = Math.max(maxDay, bloom);
        }

        // Sequential day scan from minDay to maxDay
        for (int day = minDay; day <= maxDay; day++) {
            if (canMake(nums, day, k, m)) {
                return day;
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Resetting `consecutive = 0` immediately upon reaching `k` greedy-packs each bouquet as early as possible, maximizing total bouquets.",
          "Casting `m` to 64-bit `long long`/`long` in `m * k > n` is critical because `10^6 * 10^5 = 10^11` overflows signed 32-bit `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical impossibility checks and greedy contiguous counting across `[minDay..maxDay]`.",
      },
      complexity: {
        time: "O(N * (max(nums) - min(nums) + 1))",
        space: "O(1)",
        timeExplanation:
          "Up to `10^9` day values are simulated, each scanning all `N` roses.",
        spaceExplanation:
          "Only scalar counters and bounds are stored.",
      },
    },
    optimized: {
      label: "Binary Search on Day Range [min(nums) .. max(nums)]",
      intuition: {
        thinking:
          "As the waiting day `d` increases, roses only stay bloomed—never un-blooming—so the maximum number of bouquets achievable is monotonically non-decreasing in `d`.",
        bruteForceBottleneck:
          "Stepping day-by-day across `[1, 10^9]` wastes billions of checks on days where no new bouquets form.",
        coreIdea:
          "First reject impossible inputs when `(long long)m * k > n`. Then binary search `day` over `[min(nums), max(nums)]`: if `canMake(mid)` succeeds, store `ans = mid` and search left (`high = mid - 1`) for an earlier day; else move right (`low = mid + 1`).",
        eliminatedWork:
          "Shrinks day evaluations from `max(nums) - min(nums)` (`<= 10^9`) to at most `30` iterations.",
        techniqueUsed: "Binary Search on Answer + Greedy Contiguous Bouquet Packing",
        whyItWorks:
          "Because `canMake(d)` is false for all `d < ans` and true for all `d >= ans`, binary search finds the exact threshold day `ans` cleanly.",
        comparisonWithBruteForce:
          "Improves time from `O(N * (max - min))` to `O(N * log(max - min))` while keeping `O(1)` auxiliary space.",
      },
      visual: {
        title: "Binary Search on Days for [7, 7, 7, 7, 13, 11, 12, 7], m=2, k=3",
        caption: "Search range [low..high] contracts from [7..13] to day 12.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [7..13]",
              statusNote: "mid = 10 -> 1 bouquet < 2 -> low = 11",
              cells: [
                { label: "low=7", highlight: "dim" },
                { label: "mid=10", highlight: "warn" },
                { label: "high=13", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 2: [11..13]",
              statusNote: "mid = 12 -> 2 bouquets >= 2 -> ans = 12, high = 11",
              cells: [
                { label: "low=11", highlight: "dim" },
                { label: "mid=12", highlight: "success" },
                { label: "high=13", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 3: [11..11]",
              statusNote: "mid = 11 -> 1 bouquet < 2 -> low = 12 (> high) -> return 12",
              cells: [
                { label: "low=11", highlight: "dim" },
                { label: "mid=11", highlight: "warn" },
                { label: "ans=12", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Search Bounds [minDay..maxDay]", desc: "Smallest and largest bloom values present in nums." },
          { label: "Greedy Bouquet Counter", desc: "Counts adjacent bloomed groups of size k in O(N) time." },
        ],
        walkthroughSteps: [
          "Initial range [7..13], mid = 10 yields only 1 bouquet, so set low = 11.",
          "Mid = 12 makes 2 bouquets, recording ans = 12 and tightening high = 11.",
          "Mid = 11 yields only 1 bouquet, setting low = 12 > high and returning 12.",
        ],
      },
      algorithm: {
        steps: [
          "Check `if ((long)m * k > n) return -1;`.",
          "Initialize `low = min(nums)`, `high = max(nums)`, `ans = -1`.",
          "While `low <= high`, test `mid = low + (high - low) / 2` with the greedy contiguous streak counter.",
          "If bouquets `>= m`, record `ans = mid` and set `high = mid - 1`; else set `low = mid + 1`.",
          "Return `ans`.",
        ],
        pseudocode: `function roseGarden(n, nums, k, m):
    if m * k > n: return -1
    low = min(nums), high = max(nums), ans = -1
    while low <= high:
        mid = low + (high - low) / 2
        if canMake(nums, mid, k, m):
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
    bool canMake(const vector<int>& nums, int day, int k, int m) {
        int bouquets = 0;
        int consecutive = 0;
        for (int bloom : nums) {
            if (bloom <= day) {
                consecutive++;
                if (consecutive == k) {
                    bouquets++;
                    consecutive = 0;
                    if (bouquets >= m) return true;
                }
            } else {
                consecutive = 0;
            }
        }
        return bouquets >= m;
    }

public:
    int roseGarden(int n, vector<int> nums, int k, int m) {
        // Guard against m * k integer overflow when m <= 10^6 and k <= 10^5
        if (static_cast<long long>(m) * k > n) {
            return -1;
        }
        auto mm = minmax_element(nums.begin(), nums.end());
        int low = *mm.first;
        int high = *mm.second;
        int ans = -1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (canMake(nums, mid, k, m)) {
                ans = mid;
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
    private boolean canMake(int[] nums, int day, int k, int m) {
        int bouquets = 0;
        int consecutive = 0;
        for (int bloom : nums) {
            if (bloom <= day) {
                consecutive++;
                if (consecutive == k) {
                    bouquets++;
                    consecutive = 0;
                    if (bouquets >= m) return true;
                }
            } else {
                consecutive = 0;
            }
        }
        return bouquets >= m;
    }

    public int roseGarden(int n, int[] nums, int k, int m) {
        // Cast to long so m * k never overflows signed 32-bit int
        if ((long) m * k > n) {
            return -1;
        }
        int low = nums[0], high = nums[0];
        for (int bloom : nums) {
            low = Math.min(low, bloom);
            high = Math.max(high, bloom);
        }
        int ans = -1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (canMake(nums, mid, k, m)) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Early exit `if (bouquets >= m) return true` inside `canMake` skips scanning remaining roses once `m` bouquets are secured.",
          "Initializing `low = min(nums)` and `high = max(nums)` tightens the search range directly to actual bloom timestamps.",
        ],
        equivalenceNote:
          "Both C++ and Java share identical 64-bit impossibility checks, greedy streak packing, and binary search loop boundaries.",
      },
      complexity: {
        time: "O(N * log(max(nums) - min(nums) + 1))",
        space: "O(1)",
        timeExplanation:
          "At most `log2(10^9) ~ 30` binary search probes, each performing an `O(N)` greedy pass.",
        spaceExplanation:
          "No extra arrays or hash sets are allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Test every day sequentially from `min(nums)` to `max(nums)`",
          optimized: "Binary search over `[min(nums), max(nums)]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * (max - min + 1))`",
          optimized: "`O(N * log(max - min + 1))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple sequential check requiring no monotonicity reasoning",
          optimized: "Passes `10^9` bloom day ranges effortlessly in <= 30 probes",
        },
        {
          parameter: "Limitations",
          bruteForce: "TLE when bloom days are large (`10^9`)",
          optimized: "Must guard `m * k > n` with 64-bit multiplication first",
        },
      ],
      preferableReason:
        "Binary search turns up to `10^9` day checks into ~30 iterations while retaining `O(1)` memory.",
      tradeoffNote:
        "Note that `m * k` must be evaluated in 64-bit integers (`long long` / `long`) before comparing with `n`, because `m <= 10^6` and `k <= 10^5` overflow 32-bit `int`.",
    },
    takeaways: {
      keyConcept:
        "Contiguous grouping problems become greedy `O(N)` checks once a candidate threshold day `d` freezes which elements are active (`nums[i] <= d`).",
      algorithmicPattern: "Binary Search on Answer + Greedy Streak Reset",
      commonMistakes: [
        "Multiplying `m * k` as 32-bit `int`, causing overflow wrap-around and false feasibility on impossible inputs.",
        "Mixing up `k` and `m` because the starter signature passes `(n, nums, k, m)` while the problem prose introduces `m` before `k`.",
      ],
      edgeCases: [
        "`(long)m * k > n`: must return `-1` immediately.",
        "`k = 1`: becomes equivalent to the `m`-th smallest bloom day.",
      ],
      interviewTips: [
        "Highlight why resetting `consecutive = 0` at every unbloomed rose and upon hitting `k` is optimal: skipping any valid bouquet can never yield more bouquets later.",
        "Call out the parameter ordering `(n, nums, k, m)` explicitly before coding.",
      ],
      relatedProblemIds: [
        "koko-eating-bananas",
        "capacity-to-ship-packages-within-d-days",
        "find-the-smallest-divisor",
      ],
    },
  },

  {
    id: "capacity-to-ship-packages-within-d-days",
    sequenceNumber: 122,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--on-answers",
    topicTitle: "On answers",
    title: "Capacity to Ship Packages Within D Days",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Search on Answer"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/capacity-to-ship-packages-within-d-days",
      leetcodeUrl:
        "https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/capacity-to-ship-packages-within-d-days",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `weights` where `weights[i]` is the weight of the `i`-th package on a conveyor belt and an integer `days`, packages must be loaded in strict sequential order over at most `days` days. Each day's load cannot exceed the ship's weight capacity. Find the minimum possible ship capacity required to ship all packages within `days` days.",
      inputFormat:
        "An integer array `weights` of length `n` and an integer `days` (`1 <= days <= n`).",
      outputFormat:
        "Return the minimum integer ship capacity needed to ship all packages in order within `days` days.",
      constraints: [
        "1 <= days <= weights.length <= 5 * 10^4",
        "1 <= weights[i] <= 500",
      ],
      examples: [
        {
          input: "weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days = 5",
          output: "15",
          explanation:
            "With capacity 15, days pack as [1..5] (15), [6,7] (13), [8] (8), [9] (9), [10] (10) = 5 days. Capacity 14 requires 6 days.",
        },
        {
          input: "weights = [3, 2, 2, 4, 1, 4], days = 3",
          output: "6",
          explanation:
            "Capacity 6 splits packages into [3, 2] (5), [2, 4] (6), and [1, 4] (5) across 3 days.",
        },
        {
          input: "weights = [10, 50, 50, 10], days = 2",
          output: "60",
          explanation:
            "Day 1 takes [10, 50] (60) and Day 2 takes [50, 10] (60), fitting inside 2 days.",
        },
      ],
      starterSignatureNote:
        "C++: `int shipWithinDays(vector<int>& weights, int days)` | Java: `public int shipWithinDays(int[] weights, int days)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Search Over Capacities [max(weights) .. sum(weights)]",
      intuition: {
        thinking:
          "No package can be split, so the ship must hold at least `max(weights)`. Carrying everything in 1 day needs `sum(weights)`. Every valid capacity lies in `[max(weights), sum(weights)]`.",
        coreIdea:
          "Test each integer capacity `cap` from `max(weights)` upward. Greedily load consecutive packages onto the current day until adding the next package would exceed `cap`, starting a new day whenever needed, and return the first `cap` needing `<= days` days.",
        whyItWorks:
          "Testing capacities in increasing order stops at the smallest capacity capable of shipping all packages within `days`.",
      },
      visual: {
        title: "Sequential Capacity Check on [1..10], days = 5",
        caption: "Lower capacities overflow into 6+ days until capacity 15 fits in exactly 5 days.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "cap = 10",
              statusNote: "[1..4]=10, [5]=5, [6]=6, [7]=7, [8]=8, [9]=9, [10]=10 -> 7 days > 5",
              cells: [
                { label: "cap=10", highlight: "error" },
                { label: "daysUsed=7", highlight: "dim" },
              ],
            },
            {
              stepTitle: "cap = 14",
              statusNote: "[1..4]=10, [5,6]=11, [7]=7, [8]=8, [9]=9, [10]=10 -> 6 days > 5",
              cells: [
                { label: "cap=14", highlight: "warn" },
                { label: "daysUsed=6", highlight: "dim" },
              ],
            },
            {
              stepTitle: "cap = 15",
              statusNote: "[1..5]=15, [6,7]=13, [8], [9], [10] -> 5 days <= 5 (valid!)",
              cells: [
                { label: "cap=15", highlight: "success" },
                { label: "daysUsed=5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Lower Bound max(weights)", desc: "Smallest capacity able to carry the single heaviest package." },
          { label: "Greedy Day Packer", desc: "Packs maximal prefix per day without exceeding cap." },
        ],
        walkthroughSteps: [
          "Capacity starts at max(weights) = 10, which requires 7 days (> 5).",
          "Capacities 11 through 14 all exceed 5 days (14 still needs 6 days).",
          "At cap = 15, [1..5] ships on Day 1, leaving 4 days for [6,7], [8], [9], [10] -> return 15.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `low = max(weights)` and `high = sum(weights)` using 64-bit sums.",
          "For `cap` from `low` to `high`, simulate greedy day packing starting with `daysUsed = 1, load = 0`.",
          "If `load + w <= cap`, add `w` to `load`; otherwise increment `daysUsed` and reset `load = w`.",
          "Return the first `cap` with `daysUsed <= days`.",
        ],
        pseudocode: `function shipWithinDaysBrute(weights, days):
    low = max(weights), high = sum(weights)
    for cap = low to high:
        if daysNeeded(weights, cap) <= days:
            return cap
    return high`,
      },
      code: {
        cpp: `#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

class Solution {
private:
    int daysNeeded(const vector<int>& weights, long long cap) {
        int used = 1;
        long long load = 0;
        for (int w : weights) {
            if (load + w > cap) {
                used++;
                load = w;
            } else {
                load += w;
            }
        }
        return used;
    }

public:
    int shipWithinDays(vector<int>& weights, int days) {
        long long low = *max_element(weights.begin(), weights.end());
        long long high = accumulate(weights.begin(), weights.end(), 0LL);

        for (long long cap = low; cap <= high; ++cap) {
            if (daysNeeded(weights, cap) <= days) {
                return static_cast<int>(cap);
            }
        }
        return static_cast<int>(high);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int daysNeeded(int[] weights, long cap) {
        int used = 1;
        long load = 0;
        for (int w : weights) {
            if (load + w > cap) {
                used++;
                load = w;
            } else {
                load += w;
            }
        }
        return used;
    }

    public int shipWithinDays(int[] weights, int days) {
        long low = 0, high = 0;
        for (int w : weights) {
            low = Math.max(low, w);
            high += w;
        }

        for (long cap = low; cap <= high; cap++) {
            if (daysNeeded(weights, cap) <= days) {
                return (int) cap;
            }
        }
        return (int) high;
    }
}`,
        lineByLineNotes: [
          "`used` starts at `1` because loading the first package always consumes Day 1.",
          "Using `long long`/`long` for `low`, `high`, and `load` safeguards against overflow even if weights scale beyond `10^9`.",
        ],
        equivalenceNote:
          "Both C++ and Java sequentially check capacities `[max..sum]` with identical greedy day simulations.",
      },
      complexity: {
        time: "O(N * (sum(weights) - max(weights) + 1))",
        space: "O(1)",
        timeExplanation:
          "Each of up to `sum - max + 1` (`<= 2.5 * 10^7`) capacities performs an `O(N)` simulation, reaching `~10^12` operations.",
        spaceExplanation:
          "Only scalar variables are maintained.",
      },
    },
    optimized: {
      label: "Binary Search on Capacity [max(weights) .. sum(weights)]",
      intuition: {
        thinking:
          "Greater ship capacity can only pack the same or more packages per day, so `daysNeeded(cap)` is monotonically non-increasing in `cap`.",
        bruteForceBottleneck:
          "Testing every capacity sequentially performs millions of redundant `O(N)` simulations.",
        coreIdea:
          "Binary search `cap` in `[max(weights), sum(weights)]`. If `daysNeeded(mid) <= days`, record `ans = mid` and search left (`high = mid - 1`) for a tighter capacity; otherwise increase capacity (`low = mid + 1`).",
        eliminatedWork:
          "Cuts candidate capacity probes from up to `2.5 * 10^7` down to at most `25` (`log2(sum)`) iterations.",
        techniqueUsed: "Binary Search on Monotonic Answer Space + Greedy Partitioning",
        whyItWorks:
          "Packing as many packages into each day as `cap` permits minimizes total days for that capacity, and because required days fall monotonically as `cap` grows, binary search isolates the exact minimum capacity.",
        comparisonWithBruteForce:
          "Reduces `O(N * (sum - max))` time to `O(N * log(sum - max))` with zero extra space (`O(1)`).",
      },
      visual: {
        title: "Binary Search Capacity Trace on [1..10], days = 5",
        caption: "Initial range [10..55] converges to minimum capacity 15 in 5 steps.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [10..55]",
              statusNote: "mid = 32 -> 2 days <= 5 -> ans = 32, high = 31",
              cells: [
                { label: "low=10", highlight: "dim" },
                { label: "mid=32", highlight: "success" },
                { label: "high=55", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 2: [10..31]",
              statusNote: "mid = 20 -> 3 days <= 5 -> ans = 20, high = 19",
              cells: [
                { label: "low=10", highlight: "dim" },
                { label: "mid=20", highlight: "success" },
                { label: "high=31", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 3: [10..19]",
              statusNote: "mid = 14 -> 6 days > 5 -> low = 15",
              cells: [
                { label: "low=10", highlight: "dim" },
                { label: "mid=14", highlight: "warn" },
                { label: "high=19", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 4-5: [15..19] -> [15..16]",
              statusNote: "mid = 17 (4d), mid = 16 (5d), mid = 15 (5d) -> ans = 15",
              cells: [
                { label: "low=15", highlight: "success" },
                { label: "mid=15", highlight: "success" },
                { label: "ans=15", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Range [max..sum]", desc: "Exact span of all physically meaningful capacities." },
          { label: "daysNeeded(mid)", desc: "Returns minimum days to ship all packages at capacity mid." },
        ],
        walkthroughSteps: [
          "Range starts at [10..55]; mid = 32 and mid = 20 both ship well inside 5 days, lowering high to 19.",
          "Mid = 14 needs 6 days (> 5), lifting low to 15.",
          "Subrange [15..19] narrows through 17 -> 16 -> 15, confirming capacity 15 uses 5 days while 14 failed.",
        ],
      },
      algorithm: {
        steps: [
          "Set `low = max(weights)` and `high = sum(weights)` in 64-bit integers; `ans = high`.",
          "While `low <= high`, let `mid = low + (high - low) / 2`.",
          "Simulate greedy packing with capacity `mid` to count `daysUsed`.",
          "If `daysUsed <= days`, save `ans = mid` and move `high = mid - 1`; else move `low = mid + 1`.",
          "Return `(int)ans`.",
        ],
        pseudocode: `function shipWithinDays(weights, days):
    low = max(weights)
    high = sum(weights)
    ans = high
    while low <= high:
        mid = low + (high - low) / 2
        if daysNeeded(weights, mid) <= days:
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

class Solution {
private:
    int daysNeeded(const vector<int>& weights, long long cap) {
        int used = 1;
        long long load = 0;
        for (int w : weights) {
            if (load + w > cap) {
                used++;
                load = w;
            } else {
                load += w;
            }
        }
        return used;
    }

public:
    int shipWithinDays(vector<int>& weights, int days) {
        long long low = *max_element(weights.begin(), weights.end());
        long long high = accumulate(weights.begin(), weights.end(), 0LL);
        long long ans = high;

        // Binary search minimum valid ship capacity
        while (low <= high) {
            long long mid = low + (high - low) / 2;
            if (daysNeeded(weights, mid) <= days) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return static_cast<int>(ans);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int daysNeeded(int[] weights, long cap) {
        int used = 1;
        long load = 0;
        for (int w : weights) {
            if (load + w > cap) {
                used++;
                load = w;
            } else {
                load += w;
            }
        }
        return used;
    }

    public int shipWithinDays(int[] weights, int days) {
        long low = 0, high = 0;
        for (int w : weights) {
            low = Math.max(low, w);
            high += w;
        }
        long ans = high;

        // Binary search minimum valid ship capacity
        while (low <= high) {
            long mid = low + (high - low) / 2;
            if (daysNeeded(weights, mid) <= days) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return (int) ans;
    }
}`,
        lineByLineNotes: [
          "Notice `low = max(weights)` ensures every package satisfies `w <= mid`, so resetting `load = w` never exceeds `cap`.",
          "This problem shares the exact same contiguous partition structure as Book Allocation and Split Array Largest Sum.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical 64-bit range binary searches and greedy day simulations.",
      },
      complexity: {
        time: "O(N * log(sum(weights) - max(weights) + 1))",
        space: "O(1)",
        timeExplanation:
          "Binary search runs `O(log(sum))` (`<= 25`) steps, each performing an `O(N)` pass over `weights`.",
        spaceExplanation:
          "Constant auxiliary space for bounds and load counters.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan of capacities `[max..sum]`",
          optimized: "Binary search on capacity `[max..sum]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * (sum - max + 1))`",
          optimized: "`O(N * log(sum - max + 1))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple incremental loop",
          optimized: "Scales easily to `5 * 10^4` packages with `O(1)` memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "TLE when `sum(weights)` is millions",
          optimized: "Relies on contiguous order preservation",
        },
      ],
      preferableReason:
        "Binary search finds the exact minimum capacity in ~25 linear scans instead of millions.",
      tradeoffNote:
        "Greedy packing works specifically because packages cannot be reordered; if reordering were allowed, it would become NP-hard bin packing.",
    },
    takeaways: {
      keyConcept:
        "When items must stay in contiguous order across `D` partitions, the minimum possible partition capacity lies in `[max(item), sum(items)]` and can be binary searched.",
      algorithmicPattern: "Binary Search on Answer + Contiguous Greedy Partition",
      commonMistakes: [
        "Sorting `weights` first, which violates the conveyor-belt order constraint.",
        "Setting `low = 1` instead of `max(weights)`, allowing capacities smaller than individual packages.",
      ],
      edgeCases: [
        "`days == 1`: capacity must equal `sum(weights)`.",
        "`days == weights.length`: capacity equals `max(weights)`.",
      ],
      interviewTips: [
        "Explicitly point out the structural equivalence to Split Array Largest Sum and Book Allocation.",
        "Always initialize `used = 1` and verify `load + w > cap` resets `load = w` cleanly.",
      ],
      relatedProblemIds: [
        "split-array---largest-sum",
        "book-allocation-problem",
        "painters-partition",
      ],
    },
  },

  {
    id: "kth-missing-positive-number",
    sequenceNumber: 123,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--on-answers",
    topicTitle: "On answers",
    title: "Kth Missing Positive Number",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/kth-missing-positive-number",
      leetcodeUrl:
        "https://leetcode.com/problems/kth-missing-positive-number/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a strictly increasing array `arr` of positive integers and a positive integer `k`, return the `k`-th positive integer (starting from `1`) that is missing from `arr`.",
      inputFormat:
        "A strictly increasing array `arr` of positive integers and an integer `k`.",
      outputFormat:
        "Return the `k`-th missing positive integer.",
      constraints: [
        "1 <= arr.length <= 1000",
        "1 <= arr[i] <= 2000",
        "1 <= k <= 1000",
        "arr[i] < arr[j] for all 0 <= i < j < arr.length",
      ],
      examples: [
        {
          input: "arr = [3, 5, 7, 10], k = 6",
          output: "9",
          explanation:
            "Missing positives are [1, 2, 4, 6, 8, 9, 11, ...]; the 6th missing integer is 9.",
        },
        {
          input: "arr = [1, 4, 6, 8, 9], k = 3",
          output: "5",
          explanation:
            "Missing positives are [2, 3, 5, 7, 10, ...]; the 3rd missing integer is 5.",
        },
        {
          input: "arr = [2, 3, 7, 11, 15], k = 5",
          output: "8",
          explanation:
            "Missing positives are [1, 4, 5, 6, 8, 9, ...]; the 5th missing integer is 8.",
        },
      ],
      starterSignatureNote:
        "C++: `int findKthPositive(vector<int>& arr, int k)` | Java: `public static int findKthPositive(int[] arr, int k)` inside `class Solution` (preserve `static` in Java).",
    },
    bruteForce: {
      label: "Linear Shift Scan Over Array Elements",
      intuition: {
        thinking:
          "If `arr` were empty, the `k`-th missing positive would simply be `k`. Every array element `x <= ans` occupies a slot in `[1..ans]`, pushing the `k`-th missing number one position further right.",
        coreIdea:
          "Start with `ans = k` and scan `arr` from left to right. Whenever `arr[i] <= ans`, increment `ans` by 1 because that slot is taken by an existing array value; stop as soon as `arr[i] > ans`.",
        whyItWorks:
          "When the loop stops (or finishes), `ans` has been shifted by the exact count of array elements `<= ans`, so `ans - count(arr[j] <= ans) == k`, meaning `ans` is the exact `k`-th missing integer.",
      },
      visual: {
        title: "Linear Shift Scan on arr = [3, 5, 7, 10], k = 6",
        caption: "Each array value <= current ans pushes ans upward by 1.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start: ans = 6",
              statusNote: "Before scanning arr, assume 6th missing is 6",
              cells: [
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "10", highlight: "dim" },
                { label: "ans=6", highlight: "accent" },
              ],
            },
            {
              stepTitle: "See arr[0] = 3 <= 6",
              statusNote: "3 occupies a slot -> ans increments to 7",
              cells: [
                { label: "3", highlight: "success" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "10", highlight: "dim" },
                { label: "ans=7", highlight: "accent" },
              ],
            },
            {
              stepTitle: "See arr[1] = 5 <= 7",
              statusNote: "5 occupies a slot -> ans increments to 8",
              cells: [
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "dim" },
                { label: "10", highlight: "dim" },
                { label: "ans=8", highlight: "accent" },
              ],
            },
            {
              stepTitle: "See arr[2] = 7 <= 8",
              statusNote: "7 occupies a slot -> ans=9; next 10 > 9 -> stop, return 9",
              cells: [
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "success" },
                { label: "10", highlight: "warn" },
                { label: "ans=9", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Running Answer ans", desc: "Initialized to k and incremented once per occupied value <= ans." },
          { label: "Early Break Condition", desc: "Since arr is sorted, arr[i] > ans guarantees no further elements <= ans." },
        ],
        walkthroughSteps: [
          "Start with ans = 6. Elements 3, 5, and 7 are all <= current ans, bumping ans to 7, 8, and 9.",
          "At arr[3] = 10, 10 > 9, so no further array elements displace ans.",
          "Return ans = 9, leaving exactly 6 missing numbers {1, 2, 4, 6, 8, 9} <= 9.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans = k`.",
          "Iterate through each element `x` in `arr`.",
          "If `x <= ans`, increment `ans` by `1`; otherwise break out of the loop.",
          "Return `ans`.",
        ],
        pseudocode: `function findKthPositiveBrute(arr, k):
    ans = k
    for x in arr:
        if x <= ans:
            ans = ans + 1
        else:
            break
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int findKthPositive(vector<int>& arr, int k) {
        int ans = k;
        // Each present value <= ans shifts the kth missing value right by 1
        for (int x : arr) {
            if (x <= ans) {
                ans++;
            } else {
                break;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public static int findKthPositive(int[] arr, int k) {
        int ans = k;
        // Each present value <= ans shifts the kth missing value right by 1
        for (int x : arr) {
            if (x <= ans) {
                ans++;
            } else {
                break;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Breaking early when `x > ans` relies on `arr` being strictly increasing.",
          "Java preserves the `public static int` signature from the platform starter template.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical single-pass shift loop and return identically.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Inspects at most all `N` elements of `arr` once.",
        spaceExplanation:
          "Uses only one integer variable `ans`.",
      },
    },
    optimized: {
      label: "Binary Search on Missing Count Array `arr[i] - (i + 1)`",
      intuition: {
        thinking:
          "At any index `i`, ideally the value would be `i + 1` if nothing were missing. Therefore the exact number of positive integers missing before `arr[i]` is `arr[i] - (i + 1)`, which is monotonically non-decreasing with `i`.",
        bruteForceBottleneck:
          "Scanning `arr` element by element takes `O(N)` time and ignores the strict sorted order of `arr`.",
        coreIdea:
          "Binary search on indices `[0, n - 1]` to find the first index `low` where `arr[low] - (low + 1) >= k`. Once `low` and `high = low - 1` cross, exactly `low` array elements precede the `k`-th missing number, so the answer is `low + k`.",
        eliminatedWork:
          "Replaces up to `N` comparisons with `O(log N)` index probes.",
        techniqueUsed: "Binary Search on Implicit Prefix Missing Count",
        whyItWorks:
          "Let `high = low - 1` after the loop ends. Before `arr[high]`, there are `missing = arr[high] - (high + 1)` missing numbers, and we need `k - missing` more missing numbers after `arr[high]`: `arr[high] + (k - (arr[high] - high - 1)) = high + 1 + k = low + k`. This holds even when `high == -1` (`low == 0`, answer `k`) or `low == n` (answer `n + k`).",
        comparisonWithBruteForce:
          "Improves lookup from `O(N)` linear scan to `O(log N)` while retaining `O(1)` space.",
      },
      visual: {
        title: "Missing-Count Binary Search on arr = [3, 5, 7, 10], k = 6",
        caption: "Search range [0..3] finds first index where missing(i) = arr[i] - (i + 1) >= 6.",
        spec: {
          kind: "memory-array",
          bracket: { from: 0, to: 3, label: "missing[i] = arr[i] - (i + 1): [2, 3, 4, 6]" },
          cells: [
            { index: "0", value: "3 (m=2)", highlight: "dim" },
            { index: "1", value: "5 (m=3)", highlight: "warn" },
            { index: "2", value: "7 (m=4)", highlight: "warn" },
            { index: "3", value: "10 (m=6)", highlight: "success" },
          ],
          pointers: [
            { label: "high=2", cellIndex: 2, color: "warn" },
            { label: "low=3", cellIndex: 3, color: "success" },
          ],
        },
        components: [
          { label: "missing(i) = arr[i] - (i + 1)", desc: "Monotonically non-decreasing count of positive integers absent before arr[i]." },
          { label: "Closed-Form low + k", desc: "Once high < low, low equals the count of array elements strictly smaller than the kth missing number." },
        ],
        walkthroughSteps: [
          "Initial [low=0, high=3]: mid=1 gives arr[1]=5, missing=5-2=3 < 6 -> move low=2.",
          "Next [2..3]: mid=2 gives arr[2]=7, missing=7-3=4 < 6 -> move low=3.",
          "Final [3..3]: mid=3 gives arr[3]=10, missing=10-4=6 >= 6 -> move high=2. Loop ends with low=3 -> return low + k = 3 + 6 = 9.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `low = 0` and `high = arr.length - 1`.",
          "While `low <= high`, compute `mid = low + (high - low) / 2`.",
          "Compute `missing = arr[mid] - (mid + 1)`.",
          "If `missing < k`, set `low = mid + 1`; else set `high = mid - 1`.",
          "Return `low + k`.",
        ],
        pseudocode: `function findKthPositive(arr, k):
    low = 0, high = length(arr) - 1
    while low <= high:
        mid = low + (high - low) / 2
        missing = arr[mid] - (mid + 1)
        if missing < k:
            low = mid + 1
        else:
            high = mid - 1
    return low + k`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int findKthPositive(vector<int>& arr, int k) {
        int low = 0;
        int high = static_cast<int>(arr.size()) - 1;

        // Find smallest index where missing count arr[mid] - (mid + 1) >= k
        while (low <= high) {
            int mid = low + (high - low) / 2;
            int missing = arr[mid] - (mid + 1);
            if (missing < k) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return low + k;
    }
};`,
        java: `import java.util.*;

class Solution {
    public static int findKthPositive(int[] arr, int k) {
        int low = 0;
        int high = arr.length - 1;

        // Find smallest index where missing count arr[mid] - (mid + 1) >= k
        while (low <= high) {
            int mid = low + (high - low) / 2;
            int missing = arr[mid] - (mid + 1);
            if (missing < k) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return low + k;
    }
}`,
        lineByLineNotes: [
          "`missing = arr[mid] - (mid + 1)` computes how many integers in `[1..arr[mid]]` are missing without building any auxiliary array.",
          "`return low + k` handles all boundary positions (`low = 0`, interior, and `low = n`) uniformly without special `if` branches.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical `O(log N)` lower-bound binary searches and return `low + k`.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Halves the search interval `[0..N-1]` each iteration.",
        spaceExplanation:
          "Only constant index variables `low`, `high`, `mid`, and `missing` are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Single-pass linear shift (`if x <= ans: ans++`)",
          optimized: "Binary search on missing-count formula `arr[i] - (i + 1)`",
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
          bruteForce: "Zero math derivation required; stops early if `k` is small",
          optimized: "Asymptotically optimal `O(log N)` lookup for large sorted arrays",
        },
        {
          parameter: "Limitations",
          bruteForce: "Takes `O(N)` when `k` exceeds `arr[N - 1] - N`",
          optimized: "Requires deriving `missing = arr[i] - (i + 1)` and `low + k`",
        },
      ],
      preferableReason:
        "Binary search achieves `O(log N)` time with `O(1)` space and collapses all boundary cases into `low + k`.",
      tradeoffNote:
        "Even though `O(N)` linear scan already passes `N <= 1000`, interviewers specifically look for the `O(log N)` binary search follow-up.",
    },
    takeaways: {
      keyConcept:
        "For a strictly increasing positive array, the missing count before index `i` is `arr[i] - (i + 1)`, turning the problem into a lower-bound search followed by `low + k`.",
      algorithmicPattern: "Index-Offset Binary Search (`arr[i] - (i + 1)`)",
      commonMistakes: [
        "Off-by-one confusion between 0-based `i` and 1-based `i + 1` in `arr[i] - (i + 1)`.",
        "Forgetting to check when `k`-th missing lies before `arr[0]` (`low = 0` -> `0 + k`) or after `arr[n - 1]` (`low = n` -> `n + k`).",
      ],
      edgeCases: [
        "`arr = [5, 10, 15], k = 3` (answer `3` is strictly smaller than `arr[0]`).",
        "`arr = [1, 2, 3], k = 4` (answer `7` lies past the end of `arr`).",
      ],
      interviewTips: [
        "Show the algebraic simplification `arr[high] + (k - (arr[high] - (high + 1))) = high + 1 + k = low + k` on the whiteboard—interviewers love seeing why `low + k` works everywhere.",
        "Notice the Java starter uses `static`; preserve `public static int` in Java submissions.",
      ],
      relatedProblemIds: [
        "lower-bound-",
        "search-insert-position",
        "single-element-in-sorted-array",
      ],
    },
  },

  {
    id: "painters-partition",
    sequenceNumber: 124,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--on-answers",
    topicTitle: "On answers",
    title: "Painter's Partition",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/painters-partition",
      leetcodeUrl: "https://leetcode.com/problems/split-array-largest-sum/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You have `A` painters and an array `C` of `N` board lengths, where every painter takes `B` units of time per unit of board length. Each painter can paint only a contiguous block of whole boards (boards cannot be split). Find the minimum total time required to paint all boards, returned modulo `10000003`.",
      inputFormat:
        "Integer `A` (number of painters), integer `B` (time per unit length), and integer array `C` of length `N` (board lengths).",
      outputFormat:
        "Return `(minimum_time) % 10000003` as an integer.",
      constraints: [
        "1 <= A <= 1000",
        "1 <= B <= 10^6",
        "1 <= N <= 10^5",
        "1 <= C[i] <= 10^6",
      ],
      examples: [
        {
          input: "A = 2, B = 5, C = [1, 10]",
          output: "50",
          explanation:
            "Painter 1 paints board 1 (time 1*5 = 5), Painter 2 paints board 10 (time 10*5 = 50). Max time = 50 % 10000003 = 50.",
        },
        {
          input: "A = 10, B = 1, C = [1, 8, 11, 3]",
          output: "11",
          explanation:
            "Since painters >= boards, assign each board to its own painter. Max length is 11, so minimum time = 11.",
        },
        {
          input: "A = 3, B = 2, C = [5, 10, 30, 20]",
          output: "60",
          explanation:
            "Optimal partition of lengths is [5, 10] (15), [30] (30), [20] (20). Max length = 30 -> time = 30 * 2 = 60.",
        },
      ],
      starterSignatureNote:
        "C++: `int paint(int A, int B, vector<int>& C)` | Java: `public int paint(int A, int B, int[] C)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Search Over Max Board-Length Limit per Painter",
      intuition: {
        thinking:
          "Factoring out the constant time multiplier `B`, minimizing total painting time is identical to minimizing the largest contiguous board-length sum assigned to any painter, then multiplying that unit sum by `B` modulo `10000003`.",
        coreIdea:
          "Test every unit-length cap `limit` sequentially from `max(C)` up to `sum(C)`. Greedily count how many painters are required when no painter exceeds `limit` units; for the first `limit` needing `<= A` painters, return `((limit % 10000003) * (B % 10000003)) % 10000003`.",
        whyItWorks:
          "Every board is integral and `B > 0` scales all partition sums uniformly, so the smallest feasible board-length cap yields the exact minimum time.",
      },
      visual: {
        title: "Sequential Cap Scan on A=3, B=2, C=[5, 10, 30, 20]",
        caption: "Only once limit reaches max(C) = 30 can painters pack [5,10], [30], [20] using 3 painters.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "max(C) = 30 check",
              statusNote: "limit = 30: P1=[5,10](15), P2=[30](30), P3=[20](20) -> 3 painters <= 3",
              cells: [
                { label: "P1: 5+10=15", highlight: "success" },
                { label: "P2: 30", highlight: "success" },
                { label: "P3: 20", highlight: "success" },
              ],
            },
            {
              stepTitle: "Apply multiplier B = 2",
              statusNote: "minTime = (30 % 10000003) * (2 % 10000003) % 10000003 = 60",
              cells: [
                { label: "minLen=30", highlight: "accent" },
                { label: "B=2", highlight: "dim" },
                { label: "ans=60", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Unit Length Limit", desc: "Ranges from max(C) to sum(C), avoiding huge B-scaled numbers during partitioning." },
          { label: "Modulo 10000003", desc: "Applied only at the very end in 64-bit arithmetic, never before binary search comparisons." },
        ],
        walkthroughSteps: [
          "Compute max(C) = 30 and sum(C) = 65 in 64-bit integers.",
          "Testing limit = 30 partitions C into [5,10], [30], [20] using 3 painters <= A.",
          "Multiply unit limit 30 by B = 2 modulo 10000003 to return 60.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `low = max(C)` and `high = sum(C)` in 64-bit integers (`long long` / `long`).",
          "For `limit` from `low` to `high`, count painters needed greedily.",
          "When `paintersNeeded <= A`, break and multiply `(limit % 10000003) * (B % 10000003) % 10000003`.",
          "Return the result as `int`.",
        ],
        pseudocode: `function paintBrute(A, B, C):
    MOD = 10000003
    low = max(C), high = sum(C)
    for limit = low to high:
        if paintersNeeded(C, limit) <= A:
            return ((limit % MOD) * (B % MOD)) % MOD
    return ((high % MOD) * (B % MOD)) % MOD`,
      },
      code: {
        cpp: `#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

class Solution {
private:
    int paintersNeeded(const vector<int>& C, long long limit) {
        int painters = 1;
        long long current = 0;
        for (int len : C) {
            if (current + len > limit) {
                painters++;
                current = len;
            } else {
                current += len;
            }
        }
        return painters;
    }

public:
    int paint(int A, int B, vector<int>& C) {
        const long long MOD = 10000003LL;
        long long low = *max_element(C.begin(), C.end());
        long long high = accumulate(C.begin(), C.end(), 0LL);

        for (long long limit = low; limit <= high; ++limit) {
            if (paintersNeeded(C, limit) <= A) {
                return static_cast<int>(((limit % MOD) * (B % MOD)) % MOD);
            }
        }
        return static_cast<int>(((high % MOD) * (B % MOD)) % MOD);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int paintersNeeded(int[] C, long limit) {
        int painters = 1;
        long current = 0;
        for (int len : C) {
            if (current + len > limit) {
                painters++;
                current = len;
            } else {
                current += len;
            }
        }
        return painters;
    }

    public int paint(int A, int B, int[] C) {
        final long MOD = 10000003L;
        long low = 0, high = 0;
        for (int len : C) {
            low = Math.max(low, len);
            high += len;
        }

        for (long limit = low; limit <= high; limit++) {
            if (paintersNeeded(C, limit) <= A) {
                return (int) (((limit % MOD) * (B % MOD)) % MOD);
            }
        }
        return (int) (((high % MOD) * (B % MOD)) % MOD);
    }
}`,
        lineByLineNotes: [
          "Never apply `% 10000003` to `high`, `mid`, or `current`, because modulo breaks magnitude ordering during partition comparisons.",
          "Using 64-bit `long long`/`long` for `high` accommodates `N = 10^5` boards of length `10^6` (`sum = 10^11`).",
        ],
        equivalenceNote:
          "Both C++ and Java compute identical un-modulo'd board-length thresholds before taking `(limit % MOD) * (B % MOD) % MOD`.",
      },
      complexity: {
        time: "O(N * (sum(C) - max(C) + 1))",
        space: "O(1)",
        timeExplanation:
          "Up to `10^11` candidate limits are checked linearly in the worst case.",
        spaceExplanation:
          "Uses only constant scalar counters.",
      },
    },
    optimized: {
      label: "Binary Search on Unit Board Limit [max(C) .. sum(C)]",
      intuition: {
        thinking:
          "Increasing the maximum board length `limit` per painter can never increase the required number of painters, making feasibility monotonic.",
        bruteForceBottleneck:
          "Linear scanning over `sum(C)` up to `10^11` cannot complete anywhere near 1 second.",
        coreIdea:
          "Binary search `limit` over `[max(C), sum(C)]` in 64-bit integers. Whenever `paintersNeeded(C, mid) <= A`, save `ans = mid` and search lower (`high = mid - 1`); else raise `low = mid + 1`. Multiply final `ans` by `B` modulo `10000003`.",
        eliminatedWork:
          "Reduces `10^11` candidate unit checks to at most `37` (`log2(10^11)`) binary search steps.",
        techniqueUsed: "Binary Search on Answer + Factoring Constant Multiplier B",
        whyItWorks:
          "Because `B` is positive and common to all boards, minimizing `max_painter(sum_units * B)` is identical to `B * min(max_painter(sum_units))`, keeping all binary search arithmetic exact and modulo-free until the return line.",
        comparisonWithBruteForce:
          "Collapses `O(N * sum(C))` to `O(N * log(sum(C)))` in `O(1)` auxiliary space.",
      },
      visual: {
        title: "Binary Search on Painter Unit Limit for A=2, B=5, C=[1, 10]",
        caption: "Search over [max(C)=10 .. sum(C)=11] verifies limit 10 fits 2 painters -> returns 10 * 5 = 50.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [10..11]",
              statusNote: "mid = 10 -> P1=[1](1), P2=[10](10) -> 2 painters <= 2 -> ans=10, high=9",
              cells: [
                { label: "low=10", highlight: "success" },
                { label: "mid=10", highlight: "success" },
                { label: "high=11", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Final Multiply",
              statusNote: "Loop ends (low=10 > high=9) -> (10 % 10000003) * 5 % 10000003 = 50",
              cells: [
                { label: "ans=10", highlight: "accent" },
                { label: "B=5", highlight: "dim" },
                { label: "time=50", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Unit Bounds [max(C)..sum(C)]", desc: "64-bit integer interval where sum(C) can reach 10^11." },
          { label: "Final Modulo Step", desc: "Multiplies unit answer by B safely modulo 10000003." },
        ],
        walkthroughSteps: [
          "Set low = 10, high = 11, ans = 11.",
          "Mid = 10 partitions [1, 10] into [1] and [10] using 2 painters <= A = 2, updating ans = 10 and high = 9.",
          "Loop ends and returns (10 * 5) % 10000003 = 50.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize 64-bit `low = max(C)`, `high = sum(C)`, and `ans = high`.",
          "While `low <= high`, evaluate `mid = low + (high - low) / 2` via greedy painter count.",
          "If `paintersNeeded(C, mid) <= A`, store `ans = mid` and set `high = mid - 1`; else set `low = mid + 1`.",
          "Return `((ans % 10000003) * (B % 10000003)) % 10000003`.",
        ],
        pseudocode: `function paint(A, B, C):
    MOD = 10000003
    low = max(C), high = sum(C), ans = high
    while low <= high:
        mid = low + (high - low) / 2
        if paintersNeeded(C, mid) <= A:
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ((ans % MOD) * (B % MOD)) % MOD`,
      },
      code: {
        cpp: `#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

class Solution {
private:
    int paintersNeeded(const vector<int>& C, long long limit) {
        int painters = 1;
        long long current = 0;
        for (int len : C) {
            if (current + len > limit) {
                painters++;
                current = len;
            } else {
                current += len;
            }
        }
        return painters;
    }

public:
    int paint(int A, int B, vector<int>& C) {
        const long long MOD = 10000003LL;
        long long low = *max_element(C.begin(), C.end());
        long long high = accumulate(C.begin(), C.end(), 0LL);
        long long ans = high;

        // Binary search on total unit lengths, applying B and MOD only at the end
        while (low <= high) {
            long long mid = low + (high - low) / 2;
            if (paintersNeeded(C, mid) <= A) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return static_cast<int>(((ans % MOD) * (B % MOD)) % MOD);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int paintersNeeded(int[] C, long limit) {
        int painters = 1;
        long current = 0;
        for (int len : C) {
            if (current + len > limit) {
                painters++;
                current = len;
            } else {
                current += len;
            }
        }
        return painters;
    }

    public int paint(int A, int B, int[] C) {
        final long MOD = 10000003L;
        long low = 0, high = 0;
        for (int len : C) {
            low = Math.max(low, len);
            high += len;
        }
        long ans = high;

        // Binary search on total unit lengths, applying B and MOD only at the end
        while (low <= high) {
            long mid = low + (high - low) / 2;
            if (paintersNeeded(C, mid) <= A) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return (int) (((ans % MOD) * (B % MOD)) % MOD);
    }
}`,
        lineByLineNotes: [
          "Searching on unscaled board lengths keeps `high <= 10^11` instead of `10^17`, cleanly fitting 64-bit signed integers.",
          "Notice `A > N` is handled effortlessly: `low = max(C)` immediately satisfies `paintersNeeded <= N <= A`.",
        ],
        equivalenceNote:
          "Both C++ and Java use 64-bit `long long`/`long` for search bounds and modulo multiplication.",
      },
      complexity: {
        time: "O(N * log(sum(C) - max(C) + 1))",
        space: "O(1)",
        timeExplanation:
          "At most `37` binary search iterations for `sum(C) <= 10^11`, each doing an `O(N)` greedy pass.",
        spaceExplanation:
          "Uses only constant scalar variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan over unit limits `[max(C)..sum(C)]`",
          optimized: "Binary search over unit limits `[max(C)..sum(C)]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * (sum(C) - max(C) + 1))`",
          optimized: "`O(N * log(sum(C) - max(C) + 1))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal setup; easy to reason through small examples",
          optimized: "Handles `N = 10^5`, `C[i] = 10^6`, `B = 10^6` without overflow or TLE",
        },
        {
          parameter: "Limitations",
          bruteForce: "Takes up to `10^16` operations at maximum constraints",
          optimized: "Must avoid applying `% 10000003` before binary search completes",
        },
      ],
      preferableReason:
        "Binary search finds the exact minimum unit limit in `~37` linear passes and applies `* B % 10000003` safely once at the end.",
      tradeoffNote:
        "Unlike Book Allocation, `A > N` is valid here because unused painters simply paint 0 boards; if `A` boards were required per painter, `A > N` would return `-1`.",
    },
    takeaways: {
      keyConcept:
        "Factor out constant positive multipliers (`B`) and defer modulo arithmetic (`% 10000003`) until after binary search finds the exact minimum un-modulo'd board sum.",
      algorithmicPattern: "Binary Search on Answer + Greedy Contiguous Partition",
      commonMistakes: [
        "Using 32-bit `int` for `sum(C)` (`<= 10^11`) or `(ans * B)` (`<= 10^17`), causing silent overflow.",
        "Applying `% 10000003` during binary search comparisons, which destroys monotonicity.",
      ],
      edgeCases: [
        "`A > N`: minimum time is `max(C) * B % 10000003`.",
        "Single painter `A = 1` with large `sum(C)` and `B = 10^6`: tests 64-bit `ans % MOD * B % MOD`.",
      ],
      interviewTips: [
        "Explain why `A > N` does NOT return `-1` here (unlike Book Allocation where every student must receive at least one book).",
        "Point out factoring `B` out of the search space keeps numbers smaller and cleaner.",
      ],
      relatedProblemIds: [
        "book-allocation-problem",
        "split-array---largest-sum",
        "capacity-to-ship-packages-within-d-days",
      ],
    },
  },
  {
    id: "aggressive-cows",
    sequenceNumber: 125,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--faqs",
    topicTitle: "FAQs",
    title: "Aggressive Cows",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Search on Answer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/aggressive-cows",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/aggressive-cows",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `nums` of `n` stall positions along a straight line and `k` aggressive cows, assign each cow to a stall such that the minimum distance between any two cows is as large as possible. Return the largest achievable minimum distance.",
      inputFormat:
        "An integer array `nums` of stall coordinates (not necessarily sorted; positions may repeat) and an integer `k` denoting the number of cows.",
      outputFormat:
        "Return a single integer representing the maximum possible minimum distance between any two cows.",
      constraints: [
        "2 <= n <= 10^5",
        "2 <= k <= n",
        "0 <= nums[i] <= 10^9",
        "Stall positions may repeat",
      ],
      examples: [
        {
          input: "n = 6, k = 4, nums = [0, 3, 4, 7, 10, 9]",
          output: "3",
          explanation:
            "After sorting to [0, 3, 4, 7, 9, 10], placing cows at [0, 3, 7, 10] achieves pairwise gaps 3, 4, and 3, so minimum distance is 3. Minimum distance 4 is impossible.",
        },
        {
          input: "n = 5, k = 2, nums = [4, 2, 1, 3, 6]",
          output: "5",
          explanation:
            "Sorted positions are [1, 2, 3, 4, 6]. Placing the 2 cows at extreme stalls 1 and 6 gives distance 5.",
        },
        {
          input: "n = 5, k = 3, nums = [10, 1, 2, 7, 5]",
          output: "4",
          explanation:
            "Sorted positions are [1, 2, 5, 7, 10]. Placing cows at [1, 5, 10] achieves gaps 4 and 5, giving minimum distance 4.",
        },
      ],
      starterSignatureNote:
        "C++: `int aggressiveCows(vector<int> &nums, int k)` | Java: `public int aggressiveCows(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Sort Stalls + Linear Scan Over Candidate Minimum Distances",
      intuition: {
        thinking:
          "Sorting stall positions lets us greedily check whether a minimum spacing `d` is achievable: place the first cow at `nums[0]` and put each next cow at the earliest stall at least `d` units away.",
        coreIdea:
          "Sort `nums` ascending. Test candidate distances `d` starting from `1` up to `nums[n - 1] - nums[0]`. Once `canPlace(nums, k, d)` fails for some distance `d`, `d - 1` was the largest feasible minimum distance.",
        whyItWorks:
          "Because feasibility is downward-closed (if `d` works, every `d' < d` also works), scanning distances from `1` upward stops immediately at the exact maximum valid distance.",
      },
      visual: {
        title: "Greedy Placement Check on Sorted Stalls [0, 3, 4, 7, 9, 10], k = 4",
        caption: "Testing d = 1..4 finds distance 3 fits 4 cows ([0, 3, 7, 10]), while d = 4 places only 3 cows.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Sorted Stalls",
              statusNote: "Sort [0, 3, 4, 7, 10, 9] -> [0, 3, 4, 7, 9, 10]",
              cells: [
                { label: "0", highlight: "accent" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "9", highlight: "dim" },
                { label: "10", highlight: "dim" },
              ],
            },
            {
              stepTitle: "d = 3 (Feasible)",
              statusNote: "Placed at 0, 3 (+3), 7 (+4), 10 (+3) -> 4 cows >= 4",
              cells: [
                { label: "0*", highlight: "success" },
                { label: "3*", highlight: "success" },
                { label: "4", highlight: "dim" },
                { label: "7*", highlight: "success" },
                { label: "9", highlight: "dim" },
                { label: "10*", highlight: "success" },
              ],
            },
            {
              stepTitle: "d = 4 (Infeasible)",
              statusNote: "Placed at 0, 4 (+4), 9 (+5) -> only 3 cows < 4 -> return d - 1 = 3",
              cells: [
                { label: "0*", highlight: "warn" },
                { label: "3", highlight: "dim" },
                { label: "4*", highlight: "warn" },
                { label: "7", highlight: "dim" },
                { label: "9*", highlight: "warn" },
                { label: "10", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          { label: "Sorted Stall Coordinates", desc: "Required so greedy left-to-right placement always picks the nearest valid stall." },
          { label: "First Failure d", desc: "As soon as d fails, d - 1 is guaranteed to be the maximum feasible distance." },
        ],
        walkthroughSteps: [
          "Sort stalls into [0, 3, 4, 7, 9, 10]; maximum possible span is 10 - 0 = 10.",
          "Distances d = 1, 2, 3 all allow greedy placement of 4 cows (e.g., [0, 3, 7, 10] for d = 3).",
          "At d = 4, greedy placement stops at [0, 4, 9] with only 3 cows, so brute force returns 4 - 1 = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `nums` in non-decreasing order.",
          "Let `maxDist = nums[n - 1] - nums[0]`.",
          "For `d` from `1` to `maxDist`, simulate greedy placement: place cow 1 at `nums[0]`, and each subsequent cow whenever `nums[i] - lastPos >= d`.",
          "If fewer than `k` cows can be placed at distance `d`, return `d - 1`; if the loop completes, return `maxDist`.",
        ],
        pseudocode: `function aggressiveCowsBrute(nums, k):
    sort(nums)
    maxDist = nums[n - 1] - nums[0]
    for d = 1 to maxDist:
        if not canPlace(nums, k, d):
            return d - 1
    return maxDist`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    bool canPlace(const vector<int>& nums, int k, long long dist) {
        int cows = 1;
        long long lastPos = nums[0];
        for (size_t i = 1; i < nums.size(); ++i) {
            if (static_cast<long long>(nums[i]) - lastPos >= dist) {
                cows++;
                lastPos = nums[i];
                if (cows >= k) return true;
            }
        }
        return false;
    }

public:
    int aggressiveCows(vector<int> &nums, int k) {
        sort(nums.begin(), nums.end());
        long long maxDist = static_cast<long long>(nums.back()) - nums.front();

        // Linear scan upward; first infeasible distance d reveals answer d - 1
        for (long long d = 1; d <= maxDist; ++d) {
            if (!canPlace(nums, k, d)) {
                return static_cast<int>(d - 1);
            }
        }
        return static_cast<int>(maxDist);
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean canPlace(int[] nums, int k, long dist) {
        int cows = 1;
        long lastPos = nums[0];
        for (int i = 1; i < nums.length; i++) {
            if ((long) nums[i] - lastPos >= dist) {
                cows++;
                lastPos = nums[i];
                if (cows >= k) return true;
            }
        }
        return false;
    }

    public int aggressiveCows(int[] nums, int k) {
        Arrays.sort(nums);
        long maxDist = (long) nums[nums.length - 1] - nums[0];

        // Linear scan upward; first infeasible distance d reveals answer d - 1
        for (long d = 1; d <= maxDist; d++) {
            if (!canPlace(nums, k, d)) {
                return (int) (d - 1);
            }
        }
        return (int) maxDist;
    }
}`,
        lineByLineNotes: [
          "Returning `d - 1` when `d = 1` fails cleanly handles repeated stalls like `[5, 5], k = 2`, returning `0`.",
          "Sorting first is mandatory because `nums` arrives in arbitrary order.",
        ],
        equivalenceNote:
          "Both C++ and Java sort `nums` ascending and test candidate distances sequentially from `1` to `maxDist`.",
      },
      complexity: {
        time: "O(N log N + N * (max(nums) - min(nums)))",
        space: "O(1) auxiliary (ignoring sort stack)",
        timeExplanation:
          "Sorting takes `O(N log N)`, followed by up to `10^9` distance checks of `O(N)` each.",
        spaceExplanation:
          "In-place sorting plus constant placement variables.",
      },
    },
    optimized: {
      label: "Sort Stalls + Binary Search on Minimum Distance [0 .. span]",
      intuition: {
        thinking:
          "If `k` cows can be spaced at least `d` apart, they can trivially be spaced at least any smaller distance `d' < d`. That makes `canPlace(d)` monotonically true up to the optimal answer and false beyond it.",
        bruteForceBottleneck:
          "Linearly stepping `d = 1, 2, ...` across coordinate spans up to `10^9` times out immediately.",
        coreIdea:
          "Sort `nums`, then binary search `dist` in `[0, nums[n - 1] - nums[0]]`. Whenever `canPlace(mid)` is true, store `ans = mid` and push right (`low = mid + 1`) to maximize the minimum distance; otherwise pull left (`high = mid - 1`).",
        eliminatedWork:
          "Replaces up to `10^9` distance checks with at most `30` binary search iterations.",
        techniqueUsed: "Maximize-the-Minimum Binary Search on Sorted Coordinates",
        whyItWorks:
          "Placing the first cow at `nums[0]` and greedily taking the earliest stall `>= lastPos + mid` leaves the largest remaining suffix for subsequent cows, so if any placement exists for distance `mid`, the greedy one succeeds.",
        comparisonWithBruteForce:
          "Cuts post-sort complexity from `O(N * span)` down to `O(N * log(span))`, making total runtime `O(N log N + N log(span))`.",
      },
      visual: {
        title: "Maximize-Minimum Binary Search on [0, 3, 4, 7, 9, 10], k = 4",
        caption: "Unlike minimization problems, feasible mid pushes low = mid + 1 to find the largest valid distance.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [0..10]",
              statusNote: "mid = 5 -> placed at 0, 7 (only 2 cows < 4) -> high = 4",
              cells: [
                { label: "low=0", highlight: "dim" },
                { label: "mid=5", highlight: "warn" },
                { label: "high=10", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 2: [0..4]",
              statusNote: "mid = 2 -> placed at 0, 3, 7, 9 (4 cows) -> ans = 2, low = 3",
              cells: [
                { label: "low=0", highlight: "dim" },
                { label: "mid=2", highlight: "success" },
                { label: "high=4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 3: [3..4]",
              statusNote: "mid = 3 -> placed at 0, 3, 7, 10 (4 cows) -> ans = 3, low = 4",
              cells: [
                { label: "low=3", highlight: "accent" },
                { label: "mid=3", highlight: "success" },
                { label: "high=4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 4: [4..4]",
              statusNote: "mid = 4 -> placed at 0, 4, 9 (3 cows < 4) -> high = 3 (< low) -> return 3",
              cells: [
                { label: "low=4", highlight: "dim" },
                { label: "mid=4", highlight: "warn" },
                { label: "ans=3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Search Interval [0..max-min]", desc: "Starts at 0 to handle duplicate stall coordinates safely." },
          { label: "Feasible -> Move Right", desc: "Maximizes the minimum gap by setting low = mid + 1 when canPlace succeeds." },
        ],
        walkthroughSteps: [
          "Sort stalls and set [low=0, high=10]. Mid = 5 fails (2 cows), reducing high = 4.",
          "Mid = 2 succeeds -> ans = 2, low = 3. Mid = 3 succeeds -> ans = 3, low = 4.",
          "Mid = 4 places only 3 cows, setting high = 3 < low and returning ans = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `nums` ascending.",
          "Set `low = 0`, `high = nums[n - 1] - nums[0]`, and `ans = 0`.",
          "While `low <= high`, compute `mid = low + (high - low) / 2`.",
          "If greedy placement fits `>= k` cows at distance `mid`, save `ans = mid` and set `low = mid + 1`; otherwise set `high = mid - 1`.",
          "Return `ans`.",
        ],
        pseudocode: `function aggressiveCows(nums, k):
    sort(nums)
    low = 0, high = nums[n - 1] - nums[0], ans = 0
    while low <= high:
        mid = low + (high - low) / 2
        if canPlace(nums, k, mid):
            ans = mid
            low = mid + 1
        else:
            high = mid - 1
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    bool canPlace(const vector<int>& nums, int k, long long dist) {
        int cows = 1;
        long long lastPos = nums[0];
        for (size_t i = 1; i < nums.size(); ++i) {
            if (static_cast<long long>(nums[i]) - lastPos >= dist) {
                cows++;
                lastPos = nums[i];
                if (cows >= k) return true;
            }
        }
        return false;
    }

public:
    int aggressiveCows(vector<int> &nums, int k) {
        sort(nums.begin(), nums.end());
        long long low = 0;
        long long high = static_cast<long long>(nums.back()) - nums.front();
        long long ans = 0;

        // Maximize the minimum distance between any two cows
        while (low <= high) {
            long long mid = low + (high - low) / 2;
            if (canPlace(nums, k, mid)) {
                ans = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return static_cast<int>(ans);
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean canPlace(int[] nums, int k, long dist) {
        int cows = 1;
        long lastPos = nums[0];
        for (int i = 1; i < nums.length; i++) {
            if ((long) nums[i] - lastPos >= dist) {
                cows++;
                lastPos = nums[i];
                if (cows >= k) return true;
            }
        }
        return false;
    }

    public int aggressiveCows(int[] nums, int k) {
        Arrays.sort(nums);
        long low = 0;
        long high = (long) nums[nums.length - 1] - nums[0];
        long ans = 0;

        // Maximize the minimum distance between any two cows
        while (low <= high) {
            long mid = low + (high - low) / 2;
            if (canPlace(nums, k, mid)) {
                ans = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return (int) ans;
    }
}`,
        lineByLineNotes: [
          "Starting `low = 0` ensures repeated stall positions (where only `0` distance is feasible) still find `ans = 0` cleanly.",
          "Notice the direction flip vs minimization problems: here feasible `mid` sets `low = mid + 1` instead of `high = mid - 1`.",
        ],
        equivalenceNote:
          "Both C++ and Java sort `nums`, search `[0..max-min]`, and apply the identical greedy placement check.",
      },
      complexity: {
        time: "O(N log N + N * log(max(nums) - min(nums)))",
        space: "O(1) auxiliary (ignoring sort stack)",
        timeExplanation:
          "`O(N log N)` for sorting plus `O(log(10^9)) <= 30` greedy checks of `O(N)` each.",
        spaceExplanation:
          "Constant extra scalar variables beyond sorting.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Sort + linear scan of distances `1 .. max - min`",
          optimized: "Sort + binary search on distances `0 .. max - min`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N log N + N * (max - min))`",
          optimized: "`O(N log N + N * log(max - min))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary",
          optimized: "`O(1)` auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple ascending test up to first failure",
          optimized: "Handles coordinates up to `10^9` in `~30` greedy sweeps",
        },
        {
          parameter: "Limitations",
          bruteForce: "TLE (`10^14` ops) when stall span reaches `10^9`",
          optimized: "Mutates/sorts input `nums` unless copied first",
        },
      ],
      preferableReason:
        "Binary search lowers distance probing from `O(span)` to `O(log(span))`, matching the `O(N log N)` sort bottleneck.",
      tradeoffNote:
        "This is the canonical Maximize-the-Minimum binary search template: always sort first and push `low = mid + 1` when feasible.",
    },
    takeaways: {
      keyConcept:
        "When asked to maximize a minimum spacing across sorted positions, test feasibility greedily from left to right and binary search the spacing.",
      algorithmicPattern: "Binary Search on Answer (Maximize-the-Minimum)",
      commonMistakes: [
        "Forgetting to sort `nums` before running greedy placement.",
        "Updating `high = mid - 1` instead of `low = mid + 1` on success (confusing maximization with minimization).",
      ],
      edgeCases: [
        "Duplicate stall positions such as `[5, 5], k = 2` -> minimum distance is `0`.",
        "`k = 2`: optimal answer is always `max(nums) - min(nums)`.",
      ],
      interviewTips: [
        "Prove the greedy exchange argument in one sentence: placing a cow earlier than `nums[0]` is impossible, and choosing the leftmost stall `>= lastPos + d` never hurts remaining cows.",
        "Confirm whether modifying `nums` in-place via `sort` is allowed by the signature (`vector<int>&` / `int[]`).",
      ],
      relatedProblemIds: [
        "minimise-max-distance-to-gas-stations",
        "book-allocation-problem",
        "koko-eating-bananas",
      ],
    },
  },

  {
    id: "book-allocation-problem",
    sequenceNumber: 126,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--faqs",
    topicTitle: "FAQs",
    title: "Book Allocation Problem",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Search on Answer"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/book-allocation-problem",
      leetcodeUrl: "https://leetcode.com/problems/split-array-largest-sum/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/book-allocation-problem",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `nums` of `n` integers representing the page counts of `n` books and an integer `m` denoting the number of students, allocate all books contiguously such that every book goes to exactly one student and each student receives at least one book. Minimize the maximum number of pages assigned to any student, or return `-1` if allocation is impossible.",
      inputFormat:
        "An integer array `nums` of length `n` (page counts) and an integer `m` (number of students).",
      outputFormat:
        "Return the minimized maximum page load per student, or `-1` if `m > n`.",
      constraints: [
        "1 <= n, m <= 10^4",
        "1 <= nums[i] <= 10^5",
      ],
      examples: [
        {
          input: "nums = [12, 34, 67, 90], m = 2",
          output: "113",
          explanation:
            "Splitting as [12, 34, 67] (113 pages) and [90] (90 pages) achieves max load 113; every other split produces a higher maximum.",
        },
        {
          input: "nums = [25, 46, 28, 49, 24], m = 4",
          output: "71",
          explanation:
            "Splitting as [25, 46] (71), [28], [49], [24] assigns each of the 4 students at least 1 book with max pages 71.",
        },
        {
          input: "nums = [15, 17, 20], m = 2",
          output: "32",
          explanation:
            "Splitting as [15, 17] (32) and [20] (20) minimizes the maximum page assignment to 32.",
        },
      ],
      starterSignatureNote:
        "C++: `int findPages(vector<int> &nums, int m)` | Java: `public int findPages(int[] nums, int m)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Search Over Maximum Page Cap [max(nums) .. sum(nums)]",
      intuition: {
        thinking:
          "First, if `m > n`, some student must get 0 books, so return `-1`. Otherwise, every student can get at least one book, and the minimum possible max page cap lies between `max(nums)` (largest single book) and `sum(nums)` (one student gets everything).",
        coreIdea:
          "After guarding `m > n`, iterate `limit` from `max(nums)` up to `sum(nums)`. Greedily count how many students are needed when no student receives more than `limit` pages, and return the first `limit` requiring `<= m` students.",
        whyItWorks:
          "Whenever greedy packing uses `s <= m` students (and `m <= n`), any multi-book segment can always be split into single-book segments to give all `m` students >= 1 book without increasing the maximum page cap.",
      },
      visual: {
        title: "Sequential Page Cap Check on [12, 34, 67, 90], m = 2",
        caption: "At cap 90..112 greedy assignment needs 3 students (> 2); at cap 113 it drops to 2 students.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "limit = 90",
              statusNote: "[12, 34]=46, [67], [90] -> 3 students > 2 (fail)",
              cells: [
                { label: "S1: 12+34=46", highlight: "warn" },
                { label: "S2: 67", highlight: "warn" },
                { label: "S3: 90", highlight: "warn" },
              ],
            },
            {
              stepTitle: "limit = 112",
              statusNote: "12+34+67=113 > 112 -> still [12,34], [67], [90] -> 3 students > 2",
              cells: [
                { label: "limit=112", highlight: "warn" },
                { label: "students=3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "limit = 113",
              statusNote: "[12, 34, 67]=113, [90]=90 -> 2 students <= 2 -> return 113",
              cells: [
                { label: "S1: 12+34+67=113", highlight: "success" },
                { label: "S2: 90", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Impossibility Guard m > n", desc: "Returns -1 immediately when students outnumber books." },
          { label: "Greedy Page Accumulator", desc: "Counts students needed for a fixed per-student limit." },
        ],
        walkthroughSteps: [
          "Check m = 2 <= n = 4 so allocation is possible; range is [90..203].",
          "Caps 90..112 cannot merge 12 + 34 + 67 = 113, forcing 3 students (> 2).",
          "At limit = 113, Student 1 takes [12, 34, 67] and Student 2 takes [90], succeeding with 2 students.",
        ],
      },
      algorithm: {
        steps: [
          "If `m > n` (or `m <= 0`), return `-1`.",
          "Compute `low = max(nums)` and `high = sum(nums)` in 64-bit integers.",
          "For each `limit` from `low` to `high`, count students needed greedily.",
          "Return the first `limit` with `students <= m`.",
        ],
        pseudocode: `function findPagesBrute(nums, m):
    if m > length(nums): return -1
    low = max(nums), high = sum(nums)
    for limit = low to high:
        if studentsNeeded(nums, limit) <= m:
            return limit
    return high`,
      },
      code: {
        cpp: `#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

class Solution {
private:
    int studentsNeeded(const vector<int>& nums, long long limit) {
        int students = 1;
        long long pages = 0;
        for (int p : nums) {
            if (pages + p > limit) {
                students++;
                pages = p;
            } else {
                pages += p;
            }
        }
        return students;
    }

public:
    int findPages(vector<int> &nums, int m) {
        if (m <= 0 || m > static_cast<int>(nums.size())) {
            return -1;
        }
        long long low = *max_element(nums.begin(), nums.end());
        long long high = accumulate(nums.begin(), nums.end(), 0LL);

        for (long long limit = low; limit <= high; ++limit) {
            if (studentsNeeded(nums, limit) <= m) {
                return static_cast<int>(limit);
            }
        }
        return static_cast<int>(high);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int studentsNeeded(int[] nums, long limit) {
        int students = 1;
        long pages = 0;
        for (int p : nums) {
            if (pages + p > limit) {
                students++;
                pages = p;
            } else {
                pages += p;
            }
        }
        return students;
    }

    public int findPages(int[] nums, int m) {
        if (m <= 0 || m > nums.length) {
            return -1;
        }
        long low = 0, high = 0;
        for (int p : nums) {
            low = Math.max(low, p);
            high += p;
        }

        for (long limit = low; limit <= high; limit++) {
            if (studentsNeeded(nums, limit) <= m) {
                return (int) limit;
            }
        }
        return (int) high;
    }
}`,
        lineByLineNotes: [
          "The `m > nums.size()` check enforces the requirement that every student receives at least one book.",
          "Using `long long`/`long` prevents overflow on `high = sum(nums)` (`<= 10^9`).",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical impossibility checks and linear page-cap searches.",
      },
      complexity: {
        time: "O(N * (sum(nums) - max(nums) + 1))",
        space: "O(1)",
        timeExplanation:
          "Checks up to `10^9` page limits in the worst case, each taking an `O(N)` scan.",
        spaceExplanation:
          "Only scalar loop and accumulator variables are allocated.",
      },
    },
    optimized: {
      label: "Binary Search on Maximum Page Limit [max(nums) .. sum(nums)]",
      intuition: {
        thinking:
          "Raising the per-student page limit `limit` can never increase the minimum number of students needed, making `studentsNeeded(limit) <= m` monotonic.",
        bruteForceBottleneck:
          "Checking every integer page count from `max(nums)` to `sum(nums)` requires up to `10^9` scans.",
        coreIdea:
          "After returning `-1` if `m > n`, binary search `limit` over `[max(nums), sum(nums)]`. When `studentsNeeded(mid) <= m`, record `ans = mid` and try smaller limits (`high = mid - 1`); otherwise raise `low = mid + 1`.",
        eliminatedWork:
          "Reduces outer iterations from `sum(nums) - max(nums)` (`<= 10^9`) down to `<= 30`.",
        techniqueUsed: "Binary Search on Answer + Contiguous Greedy Allocation",
        whyItWorks:
          "Greedy allocation maximizes the number of contiguous books packed per student under `mid`, yielding the minimum possible student count for `mid`; monotonicity guarantees binary search finds the exact minimum feasible `mid`.",
        comparisonWithBruteForce:
          "Reduces time complexity from `O(N * sum(nums))` to `O(N * log(sum(nums)))` with identical `O(1)` space.",
      },
      visual: {
        title: "Binary Search Page-Cap Trace on [12, 34, 67, 90], m = 2",
        caption: "Search range [90..203] narrows directly to 113 in 7 probes.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [90..203]",
              statusNote: "mid = 146 -> [12,34,67](113), [90] -> 2 students <= 2 -> ans=146, high=145",
              cells: [
                { label: "low=90", highlight: "dim" },
                { label: "mid=146", highlight: "success" },
                { label: "high=203", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 2: [90..145]",
              statusNote: "mid = 117 -> [12,34,67](113), [90] -> 2 students <= 2 -> ans=117, high=116",
              cells: [
                { label: "low=90", highlight: "dim" },
                { label: "mid=117", highlight: "success" },
                { label: "high=145", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 3: [90..116]",
              statusNote: "mid = 103 -> 3 students > 2 -> low = 104",
              cells: [
                { label: "low=90", highlight: "dim" },
                { label: "mid=103", highlight: "warn" },
                { label: "high=116", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Converge -> ans = 113",
              statusNote: "mid = 110 (3s), mid = 113 (2s -> ans=113), mid = 111..112 (3s) -> return 113",
              cells: [
                { label: "low=113", highlight: "success" },
                { label: "mid=113", highlight: "success" },
                { label: "ans=113", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Bounds [max..sum]", desc: "Exact range of valid max-page assignments when m <= n." },
          { label: "studentsNeeded <= m", desc: "True whenever greedy assignment uses at most m students." },
        ],
        walkthroughSteps: [
          "Range initializes to [90..203]; mid = 146 and mid = 117 both succeed with 2 students, lowering high to 116.",
          "Mid = 103 requires 3 students (> 2), raising low to 104.",
          "Remaining checks converge directly onto limit = 113 (2 students) while 112 fails (3 students), returning 113.",
        ],
      },
      algorithm: {
        steps: [
          "Return `-1` immediately if `m <= 0 || m > nums.length`.",
          "Initialize 64-bit `low = max(nums)`, `high = sum(nums)`, and `ans = high`.",
          "While `low <= high`, evaluate `mid = low + (high - low) / 2`.",
          "If `studentsNeeded(nums, mid) <= m`, set `ans = mid` and `high = mid - 1`; otherwise set `low = mid + 1`.",
          "Return `(int)ans`.",
        ],
        pseudocode: `function findPages(nums, m):
    if m > length(nums): return -1
    low = max(nums), high = sum(nums), ans = high
    while low <= high:
        mid = low + (high - low) / 2
        if studentsNeeded(nums, mid) <= m:
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

class Solution {
private:
    int studentsNeeded(const vector<int>& nums, long long limit) {
        int students = 1;
        long long pages = 0;
        for (int p : nums) {
            if (pages + p > limit) {
                students++;
                pages = p;
            } else {
                pages += p;
            }
        }
        return students;
    }

public:
    int findPages(vector<int> &nums, int m) {
        if (m <= 0 || m > static_cast<int>(nums.size())) {
            return -1;
        }
        long long low = *max_element(nums.begin(), nums.end());
        long long high = accumulate(nums.begin(), nums.end(), 0LL);
        long long ans = high;

        // Binary search minimum valid upper bound on pages per student
        while (low <= high) {
            long long mid = low + (high - low) / 2;
            if (studentsNeeded(nums, mid) <= m) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return static_cast<int>(ans);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int studentsNeeded(int[] nums, long limit) {
        int students = 1;
        long pages = 0;
        for (int p : nums) {
            if (pages + p > limit) {
                students++;
                pages = p;
            } else {
                pages += p;
            }
        }
        return students;
    }

    public int findPages(int[] nums, int m) {
        if (m <= 0 || m > nums.length) {
            return -1;
        }
        long low = 0, high = 0;
        for (int p : nums) {
            low = Math.max(low, p);
            high += p;
        }
        long ans = high;

        // Binary search minimum valid upper bound on pages per student
        while (low <= high) {
            long mid = low + (high - low) / 2;
            if (studentsNeeded(nums, mid) <= m) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return (int) ans;
    }
}`,
        lineByLineNotes: [
          "Even if `studentsNeeded(nums, mid) < m` (e.g. `nums = [25, 46, 28, 49, 24], m = 4` at `mid = 71`), since `m <= n`, splitting multi-book groups always reaches exactly `m` students without raising the max load.",
          "Using `long long`/`long` for bounds eliminates overflow risks if book counts and page counts increase.",
        ],
        equivalenceNote:
          "Both C++ and Java share identical impossibility guards, 64-bit search ranges, and greedy student counters.",
      },
      complexity: {
        time: "O(N * log(sum(nums) - max(nums) + 1))",
        space: "O(1)",
        timeExplanation:
          "At most `30` iterations over `[max(nums), sum(nums)]`, each performing an `O(N)` pass.",
        spaceExplanation:
          "Constant auxiliary memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan of page caps `[max(nums)..sum(nums)]`",
          optimized: "Binary search on page caps `[max(nums)..sum(nums)]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * (sum - max + 1))`",
          optimized: "`O(N * log(sum - max + 1))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple ascending sweep",
          optimized: "Logarithmic convergence in <= 30 `O(N)` scans",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails time limits when `sum(nums)` is large (`10^9`)",
          optimized: "Must handle `m > n` impossibility explicitly before searching",
        },
      ],
      preferableReason:
        "Binary search slashes up to `10^9` cap checks down to `~30` scans with zero extra memory.",
      tradeoffNote:
        "Book Allocation is mathematically identical to Split Array Largest Sum once `m <= n` is satisfied, with the single extra condition that `m > n` returns `-1`.",
    },
    takeaways: {
      keyConcept:
        "Minimize-the-maximum contiguous partition problems collapse to binary search on `[max(arr), sum(arr)]` using a greedy partition counter.",
      algorithmicPattern: "Binary Search on Answer + Contiguous Partitioning",
      commonMistakes: [
        "Forgetting `if (m > nums.size()) return -1` when every student needs at least one book.",
        "Checking `studentsNeeded == m` instead of `studentsNeeded <= m`—an upper limit permitting fewer than `m` groups can always be refined into `m` non-empty groups when `n >= m`.",
      ],
      edgeCases: [
        "`m > nums.length`: allocation impossible -> return `-1`.",
        "`m == nums.length`: every student gets one book -> return `max(nums)`.",
      ],
      interviewTips: [
        "Be ready to explain why `studentsNeeded <= m` is sufficient when `m <= n`: you can split any student's multi-book contiguous allocation into single books until all `m` students hold at least one book.",
        "Highlight the direct correspondence with Painter's Partition and Capacity to Ship Packages.",
      ],
      relatedProblemIds: [
        "split-array---largest-sum",
        "painters-partition",
        "capacity-to-ship-packages-within-d-days",
      ],
    },
  },

  {
    id: "find-peak-element",
    sequenceNumber: 127,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--faqs",
    topicTitle: "FAQs",
    title: "Find peak element",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/find-peak-element",
      leetcodeUrl: "https://leetcode.com/problems/find-peak-element/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/find-a-peak-element-in-an-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` where adjacent elements are guaranteed distinct (`arr[i] != arr[i + 1]`), return the 0-based index of any peak element. An element `arr[i]` is a peak if it is strictly greater than both of its neighbors, treating out-of-bounds neighbors `arr[-1]` and `arr[n]` as negative infinity.",
      inputFormat:
        "An integer array `arr` of length `n` with `arr[i] != arr[i + 1]` for all valid `i`.",
      outputFormat:
        "Return the 0-based index of any peak element in `arr`.",
      constraints: [
        "1 <= arr.length <= 1000",
        "-2^31 <= arr[i] <= 2^31 - 1",
        "arr[i] != arr[i + 1] for all valid i",
        "arr[-1] = arr[n] = -infinity",
      ],
      examples: [
        {
          input: "arr = [1, 2, 3, 4, 5, 6, 7, 8, 5, 1]",
          output: "7",
          explanation:
            "arr[7] = 8 is strictly greater than arr[6] = 7 and arr[8] = 5.",
        },
        {
          input: "arr = [1, 2, 1, 3, 5, 6, 4]",
          output: "1",
          explanation:
            "Both index 1 (value 2) and index 5 (value 6) are valid peaks; any peak index is accepted.",
        },
        {
          input: "arr = [-2, -1, 3, 4, 5]",
          output: "4",
          explanation:
            "Strictly increasing array ends at index 4 (value 5), which exceeds arr[3] = 4 and the right sentinel -infinity.",
        },
      ],
      starterSignatureNote:
        "C++: `int findPeakElement(vector<int> &arr)` | Java: `public int findPeakElement(int[] arr)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Neighbor Check Across All Indices",
      intuition: {
        thinking:
          "Because `arr[-1] = arr[n] = -infinity` and adjacent elements are distinct, at least one maximum element in `arr` must be a peak. A single pass testing each element against its left and right neighbors is guaranteed to locate a peak.",
        coreIdea:
          "Scan `i` from `0` to `n - 1`. Check `(i == 0 || arr[i - 1] < arr[i])` and `(i == n - 1 || arr[i] > arr[i + 1])`; return the first index `i` satisfying both conditions.",
        whyItWorks:
          "Explicit boundary guards treat missing neighbors at indices `-1` and `n` as `-infinity` without needing sentinel values that could collide with `-2^31`.",
      },
      visual: {
        title: "Linear Peak Scan on arr = [1, 2, 3, 4, 5, 6, 7, 8, 5, 1]",
        caption: "Each index checks arr[i - 1] < arr[i] > arr[i + 1] until index 7 satisfies both.",
        spec: {
          kind: "memory-array",
          bracket: { from: 0, to: 9, label: "Scan i = 0..9 -> first peak at idx 7" },
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "2", highlight: "dim" },
            { index: "2", value: "3", highlight: "dim" },
            { index: "3", value: "4", highlight: "dim" },
            { index: "4", value: "5", highlight: "dim" },
            { index: "5", value: "6", highlight: "dim" },
            { index: "6", value: "7", highlight: "accent" },
            { index: "7", value: "8", highlight: "success" },
            { index: "8", value: "5", highlight: "accent" },
            { index: "9", value: "1", highlight: "dim" },
          ],
          pointers: [{ label: "peak (7<8>5)", cellIndex: 7, color: "success" }],
        },
        components: [
          { label: "Boundary Guard (i == 0 / n - 1)", desc: "Simulates -infinity sentinels cleanly even when values equal INT_MIN." },
          { label: "First Peak Found", desc: "Returns immediately once both neighbor inequalities hold." },
        ],
        walkthroughSteps: [
          "Indices 0..6 lie on a strictly ascending slope (arr[i] < arr[i + 1]), so none is a peak.",
          "At i = 7, arr[6] = 7 < arr[7] = 8 and arr[7] = 8 > arr[8] = 5.",
          "Both conditions hold, so linear scan returns index 7.",
        ],
      },
      algorithm: {
        steps: [
          "Iterate `i` from `0` to `n - 1`.",
          "Check `leftOk = (i == 0) || (arr[i - 1] < arr[i])`.",
          "Check `rightOk = (i == n - 1) || (arr[i] > arr[i + 1])`.",
          "If `leftOk && rightOk`, return `i`.",
        ],
        pseudocode: `function findPeakElementBrute(arr):
    n = length(arr)
    for i = 0 to n - 1:
        if (i == 0 or arr[i - 1] < arr[i]) and (i == n - 1 or arr[i] > arr[i + 1]):
            return i
    return 0`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int findPeakElement(vector<int> &arr) {
        int n = static_cast<int>(arr.size());
        for (int i = 0; i < n; ++i) {
            bool leftOk = (i == 0) || (arr[i - 1] < arr[i]);
            bool rightOk = (i == n - 1) || (arr[i] > arr[i + 1]);
            if (leftOk && rightOk) {
                return i;
            }
        }
        return 0;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findPeakElement(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n; i++) {
            boolean leftOk = (i == 0) || (arr[i - 1] < arr[i]);
            boolean rightOk = (i == n - 1) || (arr[i] > arr[i + 1]);
            if (leftOk && rightOk) {
                return i;
            }
        }
        return 0;
    }
}`,
        lineByLineNotes: [
          "Short-circuit OR `(i == 0) || ...` avoids out-of-bounds access at index `0` and `n - 1`.",
          "Comparing directly with `<` / `>` avoids sentinel overflow or collision with `-2^31` (`INT_MIN`).",
        ],
        equivalenceNote:
          "Both C++ and Java scan from left to right and return the first peak index.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Scans up to `N` elements in the worst case (when the peak is at `n - 1`).",
        spaceExplanation:
          "Constant auxiliary space.",
      },
    },
    optimized: {
      label: "Slope-Guided Binary Search on Interior Indices [1 .. n - 2]",
      intuition: {
        thinking:
          "Even though `arr` is unsorted, because `arr[n] = -infinity`, any element sitting on an upward slope (`arr[mid] > arr[mid - 1]`) guarantees a peak exists strictly to its right (`[mid+1..n-1]` either rises to `n - 1` or turns down at a peak!). Symmetrically, a downward slope guarantees a peak to its left.",
        bruteForceBottleneck:
          "Linear scan inspects every element in `O(N)` time instead of discarding half the array per probe.",
        coreIdea:
          "Handle `n == 1` and edge peaks (`arr[0] > arr[1]` or `arr[n - 1] > arr[n - 2]`) upfront so we never touch bounds inside the loop. Then binary search `low = 1 .. high = n - 2`: if `arr[mid]` exceeds both neighbors, return `mid`; if `arr[mid] > arr[mid - 1]`, move right (`low = mid + 1`); else move left (`high = mid - 1`).",
        eliminatedWork:
          "Eliminates half of remaining candidates on every probe, inspecting only `O(log N)` indices.",
        techniqueUsed: "Binary Search on Local Slope Direction",
        whyItWorks:
          "On any subrange `[low..high]` where `arr[low - 1] < arr[low]` or a peak is guaranteed inside, following the ascending neighbor (`arr[mid] < arr[mid + 1]` or `arr[mid - 1] > arr[mid]`) preserves the invariant that the remaining half must contain at least one local maximum.",
        comparisonWithBruteForce:
          "Drops worst-case time from `O(N)` to `O(log N)` while retaining `O(1)` space.",
      },
      visual: {
        title: "Slope Binary Search on [1, 2, 3, 4, 5, 6, 7, 8, 5, 1]",
        caption: "Edge checks fail (1 < 2, 1 < 5), so search runs in [1..8] following rising slopes to idx 7.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [low=1 .. high=8]",
              statusNote: "mid = 4 (val 5): arr[3]=4 < 5 < arr[5]=6 -> rising slope -> low = 5",
              cells: [
                { label: "idx1:2", highlight: "dim" },
                { label: "mid4:5", highlight: "accent" },
                { label: "idx8:5", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 2: [low=5 .. high=8]",
              statusNote: "mid = 6 (val 7): arr[5]=6 < 7 < arr[7]=8 -> rising slope -> low = 7",
              cells: [
                { label: "idx5:6", highlight: "dim" },
                { label: "mid6:7", highlight: "accent" },
                { label: "idx8:5", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 3: [low=7 .. high=8]",
              statusNote: "mid = 7 (val 8): arr[6]=7 < 8 > arr[8]=5 -> peak found at idx 7!",
              cells: [
                { label: "idx6:7", highlight: "dim" },
                { label: "mid7:8", highlight: "success" },
                { label: "idx8:5", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          { label: "Edge Pre-Checks", desc: "Handling idx 0 and idx n-1 upfront avoids boundary checks inside while(low <= high)." },
          { label: "Slope Decision", desc: "arr[mid] > arr[mid - 1] climbs right; otherwise descends/climbs left." },
        ],
        walkthroughSteps: [
          "Check endpoints: arr[0]=1 < arr[1]=2 and arr[9]=1 < arr[8]=5, so a peak lies in [1..8].",
          "At mid=4 (val 5 > val 4) and mid=6 (val 7 > val 6), ascending slopes push low right to 7.",
          "At mid=7 (val 8), 8 > 7 and 8 > 5, returning peak index 7 in 3 probes.",
        ],
      },
      algorithm: {
        steps: [
          "If `n == 1` return `0`; if `arr[0] > arr[1]` return `0`; if `arr[n - 1] > arr[n - 2]` return `n - 1`.",
          "Set `low = 1`, `high = n - 2`.",
          "While `low <= high`, let `mid = low + (high - low) / 2`.",
          "If `arr[mid] > arr[mid - 1] && arr[mid] > arr[mid + 1]`, return `mid`.",
          "Else if `arr[mid] > arr[mid - 1]`, move `low = mid + 1`; else move `high = mid - 1`.",
        ],
        pseudocode: `function findPeakElement(arr):
    n = length(arr)
    if n == 1: return 0
    if arr[0] > arr[1]: return 0
    if arr[n - 1] > arr[n - 2]: return n - 1
    low = 1, high = n - 2
    while low <= high:
        mid = low + (high - low) / 2
        if arr[mid] > arr[mid - 1] and arr[mid] > arr[mid + 1]:
            return mid
        else if arr[mid] > arr[mid - 1]:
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
    int findPeakElement(vector<int> &arr) {
        int n = static_cast<int>(arr.size());
        if (n == 1) return 0;
        if (arr[0] > arr[1]) return 0;
        if (arr[n - 1] > arr[n - 2]) return n - 1;

        // Interior range [1..n-2] guarantees mid-1 and mid+1 are always in bounds
        int low = 1;
        int high = n - 2;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] > arr[mid - 1] && arr[mid] > arr[mid + 1]) {
                return mid;
            }
            if (arr[mid] > arr[mid - 1]) {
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
    public int findPeakElement(int[] arr) {
        int n = arr.length;
        if (n == 1) return 0;
        if (arr[0] > arr[1]) return 0;
        if (arr[n - 1] > arr[n - 2]) return n - 1;

        // Interior range [1..n-2] guarantees mid-1 and mid+1 are always in bounds
        int low = 1;
        int high = n - 2;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] > arr[mid - 1] && arr[mid] > arr[mid + 1]) {
                return mid;
            }
            if (arr[mid] > arr[mid - 1]) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Pre-checking `n == 1`, index `0`, and index `n - 1` keeps the `while` loop free of index-out-of-bounds checks on `mid - 1` and `mid + 1`.",
          "Notice that if `arr[mid]` sits in a valley (`arr[mid - 1] > arr[mid] < arr[mid + 1]`), the `else` branch moves `high = mid - 1`, which still preserves a guaranteed peak on the left since `arr[0] < arr[1]`!",
        ],
        equivalenceNote:
          "Both C++ and Java return the exact same peak index via identical endpoint checks and slope binary search.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Binary search halves `[1..n-2]` in each iteration.",
        spaceExplanation:
          "Only scalar variables `low`, `high`, and `mid` are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan checking `arr[i - 1] < arr[i] > arr[i + 1]`",
          optimized: "Endpoint check + slope binary search in `[1 .. n - 2]`",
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
          bruteForce: "Simple one-loop check; always returns leftmost peak",
          optimized: "Asymptotically optimal `O(log N)` without sorting",
        },
        {
          parameter: "Limitations",
          bruteForce: "Visits every element up to the peak",
          optimized: "Can return a different valid peak index than linear scan when multiple peaks exist",
        },
      ],
      preferableReason:
        "Slope-guided binary search finds a guaranteed peak in `O(log N)` time with `O(1)` space even on completely unsorted arrays (as long as adjacent values differ).",
      tradeoffNote:
        "When an array contains multiple peaks (like `[1, 2, 1, 3, 5, 6, 4]`), linear scan returns `1` whereas binary search returns `5`; both satisfy the peak invariant.",
    },
    takeaways: {
      keyConcept:
        "Binary search works even on unsorted arrays whenever a local slope check guarantees the target property must hold in at least one half.",
      algorithmicPattern: "Slope-Invariant Binary Search",
      commonMistakes: [
        "Accessing `arr[mid - 1]` or `arr[mid + 1]` without handling `n == 1` or indices `0` and `n - 1` first.",
        "Forgetting what happens at a local minimum (valley): either half contains a peak when endpoints satisfy `arr[0] < arr[1]` and `arr[n - 2] > arr[n - 1]`.",
      ],
      edgeCases: [
        "Single element `arr = [x]` -> peak is index `0`.",
        "Strictly increasing or decreasing arrays -> peak is `n - 1` or `0` respectively, plus `INT_MIN` elements.",
      ],
      interviewTips: [
        "Explain why `else { high = mid - 1; }` works even at a local valley: since `arr[0] < arr[1]` was already ensured, the left segment starts going up and must peak before reaching `mid`.",
        "Ask if adjacent elements can be equal—if equal neighbors are allowed, `O(log N)` worst case degrades to `O(N)`.",
      ],
      relatedProblemIds: [
        "find-peak-element-ii",
        "single-element-in-sorted-array",
        "find-minimum-in-rotated-sorted-array",
      ],
    },
  },

  {
    id: "median-of-2-sorted-arrays",
    sequenceNumber: 128,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--faqs",
    topicTitle: "FAQs",
    title: "Median of 2 sorted arrays",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/median-of-2-sorted-arrays",
      leetcodeUrl: "https://leetcode.com/problems/median-of-two-sorted-arrays/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/median-of-2-sorted-arrays",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two sorted integer arrays `arr1` and `arr2` of sizes `m` and `n` respectively, return the median of the combined sorted sequence as a floating-point `double`. If `m + n` is odd, return the middle element; if `m + n` is even, return the average of the two middle elements.",
      inputFormat:
        "Two sorted integer arrays `arr1` (size `m`) and `arr2` (size `n`), where `1 <= m + n`.",
      outputFormat:
        "Return a `double` representing the median of the two sorted arrays.",
      constraints: [
        "0 <= m <= 1000",
        "0 <= n <= 1000",
        "1 <= m + n <= 2000",
        "-10^6 <= arr1[i], arr2[i] <= 10^6",
      ],
      examples: [
        {
          input: "arr1 = [2, 4, 6], arr2 = [1, 3, 5]",
          output: "3.5",
          explanation:
            "Merged sorted sequence is [1, 2, 3, 4, 5, 6] (even length 6). Average of middle two elements 3 and 4 is 3.5.",
        },
        {
          input: "arr1 = [2, 4, 6], arr2 = [1, 3]",
          output: "3.0",
          explanation:
            "Merged sorted sequence is [1, 2, 3, 4, 6] (odd length 5). Middle element is 3.0.",
        },
        {
          input: "arr1 = [2, 4, 5], arr2 = [1, 6]",
          output: "4.0",
          explanation:
            "Merged sorted sequence is [1, 2, 4, 5, 6] (length 5); middle element is 4.0.",
        },
      ],
      starterSignatureNote:
        "C++: `double median(vector<int> &arr1, vector<int> &arr2)` | Java: `public double median(int[] arr1, int[] arr2)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Two-Pointer Merge Array + Direct Middle Indexing",
      intuition: {
        thinking:
          "Since both arrays are already sorted, merging them with two pointers produces the full sorted array of length `m + n` in linear time, from which reading the median is immediate.",
        coreIdea:
          "Merge `arr1` and `arr2` into a `merged` array of size `total = m + n`. If `total` is odd, return `(double)merged[total / 2]`; if even, return `(merged[total / 2 - 1] + merged[total / 2]) / 2.0`.",
        whyItWorks:
          "The two-pointer merge preserves global sorted order across all `m + n` elements, placing the exact median element(s) at `total / 2` (and `total / 2 - 1`).",
      },
      visual: {
        title: "Merge Array Trace on arr1 = [2, 4, 6], arr2 = [1, 3, 5]",
        caption: "Two-pointer merge forms [1, 2, 3, 4, 5, 6] and averages indices 2 and 3.",
        spec: {
          kind: "memory-array",
          bracket: { from: 2, to: 3, label: "Even length 6 -> median = (3 + 4) / 2.0 = 3.5" },
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "2", highlight: "dim" },
            { index: "2", value: "3", highlight: "success" },
            { index: "3", value: "4", highlight: "success" },
            { index: "4", value: "5", highlight: "dim" },
            { index: "5", value: "6", highlight: "dim" },
          ],
          pointers: [
            { label: "mid-1", cellIndex: 2, color: "success" },
            { label: "mid", cellIndex: 3, color: "success" },
          ],
        },
        components: [
          { label: "Merged Buffer [0..m+n-1]", desc: "Stores all elements in sorted order using O(m + n) memory." },
          { label: "Parity Check (total % 2)", desc: "Even length averages indices total/2 - 1 and total/2; odd picks total/2." },
        ],
        walkthroughSteps: [
          "Compare front elements of [2, 4, 6] and [1, 3, 5] repeatedly to construct [1, 2, 3, 4, 5, 6].",
          "Total length is 6 (even), so middle indices are 2 (value 3) and 3 (value 4).",
          "Compute (3 + 4) / 2.0 = 3.5.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize two pointers `i = 0`, `j = 0` and an empty buffer `merged` of size `m + n`.",
          "Repeatedly append the smaller of `arr1[i]` and `arr2[j]`, then append any remaining tail elements.",
          "Let `total = m + n`. If `total % 2 == 1`, return `(double)merged[total / 2]`.",
          "Otherwise return `((double)merged[total / 2 - 1] + merged[total / 2]) / 2.0`.",
        ],
        pseudocode: `function medianBrute(arr1, arr2):
    merged = mergeSorted(arr1, arr2)
    total = length(merged)
    if total % 2 == 1:
        return double(merged[total / 2])
    return (merged[total / 2 - 1] + merged[total / 2]) / 2.0`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    double median(vector<int> &arr1, vector<int> &arr2) {
        int n1 = static_cast<int>(arr1.size());
        int n2 = static_cast<int>(arr2.size());
        vector<int> merged;
        merged.reserve(n1 + n2);

        int i = 0, j = 0;
        while (i < n1 && j < n2) {
            if (arr1[i] <= arr2[j]) {
                merged.push_back(arr1[i++]);
            } else {
                merged.push_back(arr2[j++]);
            }
        }
        while (i < n1) merged.push_back(arr1[i++]);
        while (j < n2) merged.push_back(arr2[j++]);

        int total = n1 + n2;
        if (total % 2 == 1) {
            return static_cast<double>(merged[total / 2]);
        }
        return (static_cast<double>(merged[total / 2 - 1]) + merged[total / 2]) / 2.0;
    }
};`,
        java: `import java.util.*;

class Solution {
    public double median(int[] arr1, int[] arr2) {
        int n1 = arr1.length;
        int n2 = arr2.length;
        int[] merged = new int[n1 + n2];

        int i = 0, j = 0, idx = 0;
        while (i < n1 && j < n2) {
            if (arr1[i] <= arr2[j]) {
                merged[idx++] = arr1[i++];
            } else {
                merged[idx++] = arr2[j++];
            }
        }
        while (i < n1) merged[idx++] = arr1[i++];
        while (j < n2) merged[idx++] = arr2[j++];

        int total = n1 + n2;
        if (total % 2 == 1) {
            return (double) merged[total / 2];
        }
        return ((double) merged[total / 2 - 1] + merged[total / 2]) / 2.0;
    }
}`,
        lineByLineNotes: [
          "Casting before addition `((double) a + b) / 2.0` prevents integer division truncation and 32-bit `int` sum overflow.",
          "Both `arr1` and `arr2` can be empty (`n1 == 0` or `n2 == 0`); the remaining loop handles that naturally.",
        ],
        equivalenceNote:
          "Both C++ and Java merge into a linear array of length `n1 + n2` and compute the exact floating-point median.",
      },
      complexity: {
        time: "O(m + n)",
        space: "O(m + n)",
        timeExplanation:
          "Every element across both arrays is visited once during merging.",
        spaceExplanation:
          "Allocates a `merged` buffer of size `m + n`.",
      },
    },
    optimized: {
      label: "Binary Search on Partition Cut of Smaller Array",
      intuition: {
        thinking:
          "Instead of merging elements, think of cutting the combined sorted list into a left half of size `left = (m + n + 1) / 2` and a right half of size `(m + n) - left`. Once we pick how many elements `mid1` come from `arr1`, `mid2 = left - mid1` elements must come from `arr2`!",
        bruteForceBottleneck:
          "Linearly merging takes `O(m + n)` time and `O(m + n)` auxiliary memory even though we only need the boundary around the middle cut.",
        coreIdea:
          "Always binary search `mid1` in `[0, n1]` on the smaller array (`n1 <= n2`), setting `mid2 = (n1 + n2 + 1) / 2 - mid1`. Let `l1, l2` be the max left elements and `r1, r2` be the min right elements (using `-INF`/`+INF` sentinels at boundaries). A valid partition satisfies `l1 <= r2 && l2 <= r1`; if `l1 > r2` shift `high = mid1 - 1`, else shift `low = mid1 + 1`.",
        eliminatedWork:
          "Never materializes the merged array and inspects only `O(log(min(m, n)))` cut positions.",
        techniqueUsed: "Binary Search on Cross-Array Partition Symmetry",
        whyItWorks:
          "Because `arr1` and `arr2` are individually sorted (`l1 <= r1` and `l2 <= r2` automatically), checking the two cross-inequalities `l1 <= r2` and `l2 <= r1` guarantees every element on the left half is `<=` every element on the right half. The median then depends solely on `max(l1, l2)` (and `min(r1, r2)` if `m + n` is even).",
        comparisonWithBruteForce:
          "Improves time from `O(m + n)` to `O(log(min(m, n)))` and space from `O(m + n)` to `O(1)`.",
      },
      visual: {
        title: "Partition Binary Search on arr1 = [2, 4, 6], arr2 = [1, 3, 5]",
        caption: "left = (3 + 3 + 1) / 2 = 3 elements needed on left side; binary search cuts arr1 at mid1 = 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Cut 1: mid1 = 1, mid2 = 2",
              statusNote: "Left=[2 | 1,3] l1=2,l2=3 | Right=[4,6 | 5] r1=4,r2=5 -> wait l1<=r2(2<=5) & l2<=r1(3<=4) VALID!",
              cells: [
                { label: "arr1 L:[2]", highlight: "success" },
                { label: "arr2 L:[1,3]", highlight: "success" },
                { label: "arr1 R:[4,6]", highlight: "accent" },
                { label: "arr2 R:[5]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Compute Median (total=6 even)",
              statusNote: "max(l1,l2) = max(2,3) = 3; min(r1,r2) = min(4,5) = 4 -> (3 + 4) / 2.0 = 3.5",
              cells: [
                { label: "maxLeft=3", highlight: "success" },
                { label: "minRight=4", highlight: "success" },
                { label: "median=3.5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Left Size = (n1 + n2 + 1) / 2", desc: "Gives left half 1 extra element when total is odd so max(l1, l2) is always the odd median." },
          { label: "Cross-Condition l1 <= r2 && l2 <= r1", desc: "Verifies global sortedness across the cut in O(1) time." },
        ],
        walkthroughSteps: [
          "Ensure arr1 is the smaller array (both size 3 here) and compute left = (3 + 3 + 1) / 2 = 3.",
          "First probe mid1 = (0 + 3) / 2 = 1 gives mid2 = 3 - 1 = 2, splitting arr1 into [2 | 4, 6] and arr2 into [1, 3 | 5].",
          "Cross checks l1=2 <= r2=5 and l2=3 <= r1=4 both pass immediately, yielding (max(2,3) + min(4,5)) / 2.0 = 3.5.",
        ],
      },
      algorithm: {
        steps: [
          "If `arr1.length > arr2.length`, recursively swap so `n1 <= n2` (ensuring `0 <= mid2 <= n2` for all `mid1` in `[0..n1]`).",
          "Set `left = (n1 + n2 + 1) / 2`, `low = 0`, `high = n1`.",
          "While `low <= high`, let `mid1 = low + (high - low) / 2` and `mid2 = left - mid1`.",
          "Assign `l1, l2` (`INT_MIN` if `mid == 0`) and `r1, r2` (`INT_MAX` if `mid == n`).",
          "If `l1 <= r2 && l2 <= r1`: return `max(l1, l2)` if `(n1 + n2)` is odd, else `(max(l1, l2) + min(r1, r2)) / 2.0`. Else if `l1 > r2`, set `high = mid1 - 1`; else set `low = mid1 + 1`.",
        ],
        pseudocode: `function median(arr1, arr2):
    if length(arr1) > length(arr2): return median(arr2, arr1)
    n1 = length(arr1), n2 = length(arr2)
    left = (n1 + n2 + 1) / 2
    low = 0, high = n1
    while low <= high:
        mid1 = low + (high - low) / 2
        mid2 = left - mid1
        l1 = arr1[mid1 - 1] if mid1 > 0 else -INF
        l2 = arr2[mid2 - 1] if mid2 > 0 else -INF
        r1 = arr1[mid1] if mid1 < n1 else +INF
        r2 = arr2[mid2] if mid2 < n2 else +INF
        if l1 <= r2 and l2 <= r1:
            if (n1 + n2) % 2 == 1: return double(max(l1, l2))
            return (max(l1, l2) + min(r1, r2)) / 2.0
        else if l1 > r2: high = mid1 - 1
        else: low = mid1 + 1
    return 0.0`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
public:
    double median(vector<int> &arr1, vector<int> &arr2) {
        if (arr1.size() > arr2.size()) {
            return median(arr2, arr1);
        }
        int n1 = static_cast<int>(arr1.size());
        int n2 = static_cast<int>(arr2.size());
        int total = n1 + n2;
        int left = (total + 1) / 2;

        int low = 0, high = n1;
        while (low <= high) {
            int mid1 = low + (high - low) / 2;
            int mid2 = left - mid1;

            int l1 = (mid1 > 0) ? arr1[mid1 - 1] : INT_MIN;
            int l2 = (mid2 > 0) ? arr2[mid2 - 1] : INT_MIN;
            int r1 = (mid1 < n1) ? arr1[mid1] : INT_MAX;
            int r2 = (mid2 < n2) ? arr2[mid2] : INT_MAX;

            if (l1 <= r2 && l2 <= r1) {
                if (total % 2 == 1) {
                    return static_cast<double>(max(l1, l2));
                }
                return (static_cast<double>(max(l1, l2)) + min(r1, r2)) / 2.0;
            } else if (l1 > r2) {
                high = mid1 - 1;
            } else {
                low = mid1 + 1;
            }
        }
        return 0.0;
    }
};`,
        java: `import java.util.*;

class Solution {
    public double median(int[] arr1, int[] arr2) {
        if (arr1.length > arr2.length) {
            return median(arr2, arr1);
        }
        int n1 = arr1.length;
        int n2 = arr2.length;
        int total = n1 + n2;
        int left = (total + 1) / 2;

        int low = 0, high = n1;
        while (low <= high) {
            int mid1 = low + (high - low) / 2;
            int mid2 = left - mid1;

            int l1 = (mid1 > 0) ? arr1[mid1 - 1] : Integer.MIN_VALUE;
            int l2 = (mid2 > 0) ? arr2[mid2 - 1] : Integer.MIN_VALUE;
            int r1 = (mid1 < n1) ? arr1[mid1] : Integer.MAX_VALUE;
            int r2 = (mid2 < n2) ? arr2[mid2] : Integer.MAX_VALUE;

            if (l1 <= r2 && l2 <= r1) {
                if (total % 2 == 1) {
                    return (double) Math.max(l1, l2);
                }
                return ((double) Math.max(l1, l2) + Math.min(r1, r2)) / 2.0;
            } else if (l1 > r2) {
                high = mid1 - 1;
            } else {
                low = mid1 + 1;
            }
        }
        return 0.0;
    }
}`,
        lineByLineNotes: [
          "Swapping so `n1 <= n2` guarantees `mid2 = left - mid1` is always inside `[0, n2]`, avoiding out-of-bounds reads on `arr2`.",
          "When `arr1` is empty (`n1 == 0`), `low = 0, high = 0`, `mid1 = 0, mid2 = left` cleanly evaluates the median of `arr2` in one step.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical smaller-array swaps, boundary sentinel checks, and partition binary searches.",
      },
      complexity: {
        time: "O(log(min(m, n)))",
        space: "O(1)",
        timeExplanation:
          "Binary search runs exclusively over the `n1 = min(m, n)` cut positions `[0..n1]`.",
        spaceExplanation:
          "Only constant index and boundary variables are used (tail-recursive swap occurs at most once).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two-pointer merge into auxiliary array of size `m + n`",
          optimized: "Binary search on partition cut of the shorter array",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(m + n)`",
          optimized: "`O(log(min(m, n)))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(m + n)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Intuitive and trivial to verify visually",
          optimized: "Optimal both in time and `O(1)` space; handles empty arrays seamlessly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates extra `O(m + n)` memory and touches every element",
          optimized: "Requires careful sentinel handling (`INT_MIN` / `INT_MAX`) at cut edges",
        },
      ],
      preferableReason:
        "Binary search on the partition cut achieves the theoretical optimum `O(log(min(m, n)))` time and `O(1)` space.",
      tradeoffNote:
        "An intermediate two-pointer counter without storing `merged` reduces brute-force space to `O(1)` while remaining `O(m + n)` time.",
    },
    takeaways: {
      keyConcept:
        "Finding the median of two sorted arrays reduces to partitioning both arrays so the combined left half has size `(m + n + 1) / 2` and `l1 <= r2 && l2 <= r1`.",
      algorithmicPattern: "Partition Binary Search Across Two Sorted Arrays",
      commonMistakes: [
        "Binary searching on the longer array instead of the shorter array, causing `mid2 = left - mid1` to go negative or exceed `n2`.",
        "Integer division `(max(l1, l2) + min(r1, r2)) / 2` instead of `/ 2.0`, truncating `.5` medians.",
      ],
      edgeCases: [
        "One array empty (`arr1 = [], arr2 = [1, 2]` or `arr2 = [4]`).",
        "All elements of `arr1` strictly smaller or strictly larger than `arr2` (`mid1 = n1` or `mid1 = 0`).",
      ],
      interviewTips: [
        "Explain why `left = (n1 + n2 + 1) / 2` puts the odd median into the left half (`max(l1, l2)`)—it unifies odd and even size formulas cleanly.",
        "Always point out generalizing this cut-size `left` to arbitrary `k` solves Kth Element of 2 Sorted Arrays directly.",
      ],
      relatedProblemIds: [
        "kth-element-of-2-sorted-arrays",
        "matrix-median",
        "find-peak-element",
      ],
    },
  },

  {
    id: "kth-element-of-2-sorted-arrays",
    sequenceNumber: 129,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--faqs",
    topicTitle: "FAQs",
    title: "Kth element of 2 sorted arrays",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/kth-element-of-2-sorted-arrays",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/kth-element-of-two-sorted-arrays",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two sorted integer arrays `a` and `b` of lengths `m` and `n` respectively and a 1-based rank `k`, find and return the `k`-th smallest element in the combined sorted sequence formed by merging `a` and `b`.",
      inputFormat:
        "Two sorted integer arrays `a` (size `m`) and `b` (size `n`), and a positive integer `k` satisfying `1 <= k <= m + n`.",
      outputFormat:
        "Return a single integer equal to the `k`-th element (1-indexed) of the merged sorted array.",
      constraints: [
        "1 <= m, n <= 10^4",
        "0 <= a[i], b[i] < 10^9",
        "1 <= k <= m + n",
      ],
      examples: [
        {
          input: "a = [2, 3, 6, 7, 9], b = [1, 4, 8, 10], k = 5",
          output: "6",
          explanation:
            "Merging a and b gives [1, 2, 3, 4, 6, 7, 8, 9, 10]. Its 5th element (1-based) is 6.",
        },
        {
          input: "a = [100, 112, 256, 349, 770], b = [72, 86, 113, 119, 265, 445, 892], k = 7",
          output: "256",
          explanation:
            "Merged array is [72, 86, 100, 112, 113, 119, 256, 265, 349, 445, 770, 892], whose 7th element is 256.",
        },
        {
          input: "a = [2, 3, 6], b = [7, 9], k = 4",
          output: "7",
          explanation:
            "Merged array is [2, 3, 6, 7, 9]; the 4th element is 7.",
        },
      ],
      starterSignatureNote:
        "C++: `int kthElement(vector<int> &a, vector<int>& b, int k)` | Java: `public int kthElement(int[] a, int[] b, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Two-Pointer Merge Buffer + Direct (k - 1) Lookup",
      intuition: {
        thinking:
          "Since `a` and `b` are already sorted in ascending order, merging them with two pointers produces the full combined sorted list in one linear pass.",
        coreIdea:
          "Merge `a` and `b` into an auxiliary array `merged` of size `m + n` using standard two-pointer comparison, then return `merged[k - 1]`.",
        whyItWorks:
          "Every merge step places the next smallest unconsumed element into its exact global sorted position, so index `k - 1` holds the `k`-th smallest value.",
      },
      visual: {
        title: "Full Two-Pointer Merge on a = [2, 3, 6, 7, 9], b = [1, 4, 8, 10], k = 5",
        caption: "Merged sorted array places the 5th element (1-based) at 0-based index 4.",
        spec: {
          kind: "memory-array",
          bracket: { from: 0, to: 4, label: "First k = 5 sorted elements -> max is 6" },
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "2", highlight: "dim" },
            { index: "2", value: "3", highlight: "dim" },
            { index: "3", value: "4", highlight: "dim" },
            { index: "4", value: "6", highlight: "success" },
            { index: "5", value: "7", highlight: "dim" },
            { index: "6", value: "8", highlight: "dim" },
            { index: "7", value: "9", highlight: "dim" },
            { index: "8", value: "10", highlight: "dim" },
          ],
          pointers: [
            { label: "k-1 (idx 4)", cellIndex: 4, color: "success" },
          ],
        },
        components: [
          { label: "Merged Buffer [0..m+n-1]", desc: "Holds all m + n elements in non-decreasing order." },
          { label: "Index k - 1", desc: "Converts 1-based rank k to 0-based array lookup." },
        ],
        walkthroughSteps: [
          "Compare a[i] and b[j] to append 1, 2, 3, 4, 6, 7, 8, 9, 10 in sorted order.",
          "Once merged, read index k - 1 = 4 directly to obtain 6.",
          "Any remaining elements after one array finishes are appended directly.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `i = 0`, `j = 0`, and an array `merged` to hold `m + n` elements.",
          "While both pointers are in bounds, append `min(a[i], b[j])` and advance that pointer.",
          "Copy any remaining tail from `a` or `b` into `merged`.",
          "Return `merged[k - 1]`.",
        ],
        pseudocode: `function kthElementBrute(a, b, k):
    merged = []
    i = 0, j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i]); i += 1
        else:
            merged.append(b[j]); j += 1
    append remaining elements of a and b
    return merged[k - 1]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int kthElement(vector<int> &a, vector<int>& b, int k) {
        int m = static_cast<int>(a.size());
        int n = static_cast<int>(b.size());
        vector<int> merged;
        merged.reserve(m + n);

        int i = 0, j = 0;
        while (i < m && j < n) {
            if (a[i] <= b[j]) {
                merged.push_back(a[i++]);
            } else {
                merged.push_back(b[j++]);
            }
        }
        while (i < m) merged.push_back(a[i++]);
        while (j < n) merged.push_back(b[j++]);

        return merged[k - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int kthElement(int[] a, int[] b, int k) {
        int m = a.length;
        int n = b.length;
        int[] merged = new int[m + n];

        int i = 0, j = 0, idx = 0;
        while (i < m && j < n) {
            if (a[i] <= b[j]) {
                merged[idx++] = a[i++];
            } else {
                merged[idx++] = b[j++];
            }
        }
        while (i < m) merged[idx++] = a[i++];
        while (j < n) merged[idx++] = b[j++];

        return merged[k - 1];
    }
}`,
        lineByLineNotes: [
          "Reserving/allocating `m + n` slots avoids dynamic reallocations during the merge.",
          "Using `a[i] <= b[j]` preserves stability and places equal values contiguously.",
        ],
        equivalenceNote:
          "Both C++ and Java merge `a` and `b` linearly and return the `(k - 1)`-th element.",
      },
      complexity: {
        time: "O(m + n)",
        space: "O(m + n)",
        timeExplanation:
          "Each element across both arrays is visited and copied exactly once.",
        spaceExplanation:
          "Allocates an auxiliary merged array of length `m + n`.",
      },
    },
    optimized: {
      label: "Partition Binary Search on Shorter Array [max(0, k - n) .. min(k, m)]",
      intuition: {
        thinking:
          "Finding the `k`-th smallest element is identical to partitioning both sorted arrays into a combined left prefix of exact size `k` and a right suffix of size `m + n - k`, such that every left element is `<=` every right element. Once that cut is valid, the `k`-th element is simply the maximum element on the left boundary.",
        bruteForceBottleneck:
          "Merging visits up to `m + n` elements and uses `O(m + n)` auxiliary memory even when we only need one rank `k`.",
        coreIdea:
          "Ensure `m <= n` by swapping if `a.size() > b.size()`. Binary search `mid1` (how many elements to take from `a`) within `[max(0, k - n), min(k, m)]`, setting `mid2 = k - mid1` from `b`. Check `l1 <= r2 && l2 <= r1`; when satisfied, return `max(l1, l2)`.",
        eliminatedWork:
          "Skips constructing the merged sequence altogether and halves the number of feasible cuts on the shorter array at each step.",
        techniqueUsed: "Bounded Partition Binary Search Across Two Sorted Arrays",
        whyItWorks:
          "Clamping `low = max(0, k - n)` and `high = min(k, m)` guarantees `0 <= mid2 = k - mid1 <= n`, so every probe examines a valid `k`-element left partition. Monotonicity of `a` and `b` ensures either `l1 > r2` (take fewer from `a`) or `l2 > r1` (take more from `a`) until the unique cross-inequality holds.",
        comparisonWithBruteForce:
          "Improves `O(m + n)` time and `O(m + n)` space to `O(log(min(m, n)))` time and `O(1)` space.",
      },
      visual: {
        title: "Partition Cut Search on a = [2, 3, 6, 7, 9], b = [1, 4, 8, 10], k = 5",
        caption: "Swapped to search shorter array b (m = 4, n = 5); bounds [max(0,5-5)..min(5,4)] = [0..4].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [0..4]",
              statusNote: "mid1 = 2 from b ([1,4]), mid2 = 3 from a ([2,3,6]) -> l1=4 <= r2=7, l2=6 <= r1=8 -> valid!",
              cells: [
                { label: "mid1=2 (b)", highlight: "success" },
                { label: "mid2=3 (a)", highlight: "success" },
                { label: "max(4,6)=6", highlight: "success" },
              ],
            },
            {
              stepTitle: "Left Partition (5 items)",
              statusNote: "b[0..1]=[1,4] and a[0..2]=[2,3,6] all <= right elements [7,9] and [8,10]",
              cells: [
                { label: "L: 1,4 | 2,3,6", highlight: "accent" },
                { label: "R: 8,10 | 7,9", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Boundary Output",
              statusNote: "5th smallest element is max(l1, l2) = max(4, 6) = 6",
              cells: [
                { label: "l1=4", highlight: "dim" },
                { label: "l2=6", highlight: "success" },
                { label: "ans=6", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Clamped Search Range", desc: "low = max(0, k - n) and high = min(k, m) prevent mid2 out-of-bounds." },
          { label: "Cross Boundaries (l1, l2, r1, r2)", desc: "INT_MIN / INT_MAX sentinels handle empty left or right halves cleanly." },
        ],
        walkthroughSteps: [
          "Since len(a)=5 > len(b)=4, recurse with shorter array b first so m = 4, n = 5.",
          "Compute search range low = max(0, 5 - 5) = 0, high = min(5, 4) = 4.",
          "First probe mid1 = 2 gives mid2 = 3; l1 = 4 <= r2 = 7 and l2 = 6 <= r1 = 8 immediately satisfies partition condition and returns max(4, 6) = 6.",
        ],
      },
      algorithm: {
        steps: [
          "If `a.size() > b.size()`, swap roles by calling `kthElement(b, a, k)` so `m <= n`.",
          "Set `low = max(0, k - n)` and `high = min(k, m)`.",
          "While `low <= high`, pick `mid1 = low + (high - low) / 2` and `mid2 = k - mid1`.",
          "Assign `l1, l2` (default `INT_MIN` when cut is 0) and `r1, r2` (default `INT_MAX` when cut is at array end).",
          "If `l1 <= r2 && l2 <= r1`, return `max(l1, l2)`; if `l1 > r2`, set `high = mid1 - 1`; else set `low = mid1 + 1`.",
        ],
        pseudocode: `function kthElement(a, b, k):
    if len(a) > len(b):
        return kthElement(b, a, k)
    m = len(a), n = len(b)
    low = max(0, k - n), high = min(k, m)
    while low <= high:
        mid1 = low + (high - low) / 2
        mid2 = k - mid1
        l1 = a[mid1 - 1] if mid1 > 0 else -INF
        l2 = b[mid2 - 1] if mid2 > 0 else -INF
        r1 = a[mid1] if mid1 < m else +INF
        r2 = b[mid2] if mid2 < n else +INF
        if l1 <= r2 and l2 <= r1:
            return max(l1, l2)
        if l1 > r2:
            high = mid1 - 1
        else:
            low = mid1 + 1
    return 0`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
public:
    int kthElement(vector<int> &a, vector<int>& b, int k) {
        if (a.size() > b.size()) {
            return kthElement(b, a, k);
        }
        int m = static_cast<int>(a.size());
        int n = static_cast<int>(b.size());

        // Clamp cut in shorter array a so mid2 = k - mid1 stays within [0, n]
        int low = max(0, k - n);
        int high = min(k, m);

        while (low <= high) {
            int mid1 = low + (high - low) / 2;
            int mid2 = k - mid1;

            int l1 = (mid1 > 0) ? a[mid1 - 1] : INT_MIN;
            int l2 = (mid2 > 0) ? b[mid2 - 1] : INT_MIN;
            int r1 = (mid1 < m) ? a[mid1] : INT_MAX;
            int r2 = (mid2 < n) ? b[mid2] : INT_MAX;

            if (l1 <= r2 && l2 <= r1) {
                return max(l1, l2);
            } else if (l1 > r2) {
                high = mid1 - 1;
            } else {
                low = mid1 + 1;
            }
        }
        return 0;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int kthElement(int[] a, int[] b, int k) {
        if (a.length > b.length) {
            return kthElement(b, a, k);
        }
        int m = a.length;
        int n = b.length;

        // Clamp cut in shorter array a so mid2 = k - mid1 stays within [0, n]
        int low = Math.max(0, k - n);
        int high = Math.min(k, m);

        while (low <= high) {
            int mid1 = low + (high - low) / 2;
            int mid2 = k - mid1;

            int l1 = (mid1 > 0) ? a[mid1 - 1] : Integer.MIN_VALUE;
            int l2 = (mid2 > 0) ? b[mid2 - 1] : Integer.MIN_VALUE;
            int r1 = (mid1 < m) ? a[mid1] : Integer.MAX_VALUE;
            int r2 = (mid2 < n) ? b[mid2] : Integer.MAX_VALUE;

            if (l1 <= r2 && l2 <= r1) {
                return Math.max(l1, l2);
            } else if (l1 > r2) {
                high = mid1 - 1;
            } else {
                low = mid1 + 1;
            }
        }
        return 0;
    }
}`,
        lineByLineNotes: [
          "Bounding `low = max(0, k - n)` handles cases where `k > n`, forcing at least `k - n` elements to be drawn from `a`.",
          "Bounding `high = min(k, m)` handles `k < m`, preventing `mid1 > k` (which would make `mid2` negative).",
        ],
        equivalenceNote:
          "Both C++ and Java enforce `m <= n`, clamp `[max(0, k - n), min(k, m)]`, and return `max(l1, l2)` at the valid cut.",
      },
      complexity: {
        time: "O(log(min(m, n)))",
        space: "O(1)",
        timeExplanation:
          "Binary search runs over an interval of length at most `min(k, m) - max(0, k - n) + 1 <= min(m, n) + 1`.",
        spaceExplanation:
          "Only constant index and boundary sentinel variables are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two-pointer merge into buffer of size `m + n`",
          optimized: "Binary search over partition size in shorter array",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(m + n)`",
          optimized: "`O(log(min(m, n)))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(m + n)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple linear merge; easy to trace all elements",
          optimized: "Logarithmic time with zero extra array allocation",
        },
        {
          parameter: "Limitations",
          bruteForce: "Scales linearly even when `k` is small and duplicates all elements in memory",
          optimized: "Requires exact `[max(0, k - n), min(k, m)]` search bounds to avoid invalid `mid2`",
        },
      ],
      preferableReason:
        "Partition binary search achieves `O(log(min(m, n)))` time and `O(1)` space by directly locating the `k`-element prefix split.",
      tradeoffNote:
        "An intermediate two-pointer counter stopping as soon as `k` elements are consumed trims brute force to `O(k)` time and `O(1)` space, still slower than `O(log(min(m, n)))` for large `k`.",
    },
    takeaways: {
      keyConcept:
        "Generalize median-partition binary search to arbitrary rank `k` by setting left partition size to `k` and clamping `mid1` in `[max(0, k - n), min(k, m)]`.",
      algorithmicPattern: "Partition Binary Search Across Two Sorted Arrays",
      commonMistakes: [
        "Setting `low = 0, high = m` without clamping to `[max(0, k - n), min(k, m)]`, allowing `mid2 = k - mid1` to become negative or exceed `n`.",
        "Returning `min(r1, r2)` instead of `max(l1, l2)` when the left partition has exact size `k`.",
      ],
      edgeCases: [
        "`k = 1` (minimum element overall) and `k = m + n` (maximum element overall).",
        "One array empty or all elements of `a` strictly greater than `b` (`k > n`).",
      ],
      interviewTips: [
        "Show how `k = (m + n + 1) / 2` recovers the odd-length median formula from Median of 2 Sorted Arrays.",
        "Explicitly derive the inequality `0 <= k - mid1 <= n` on the whiteboard to justify `low` and `high`.",
      ],
      relatedProblemIds: [
        "median-of-2-sorted-arrays",
        "matrix-median",
        "kth-missing-positive-number",
      ],
    },
  },

  {
    id: "minimise-max-distance-to-gas-stations",
    sequenceNumber: 130,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--faqs",
    topicTitle: "FAQs",
    title: "Minimize Max Distance to Gas Station",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Search on Answer"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/minimise-max-distance-to-gas-stations",
      leetcodeUrl:
        "https://leetcode.com/problems/minimize-max-distance-to-gas-station/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/minimize-maximum-distance-between-gas-stations",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a strictly increasing sorted array `arr` of `n` existing gas station positions along the X-axis and an integer `k`, add `k` new gas stations anywhere on the non-negative X-axis (including fractional coordinates) so that the maximum distance between any pair of adjacent stations is minimized. Return this minimized maximum distance within `1e-6` precision.",
      inputFormat:
        "A strictly increasing integer array `arr` of size `n` and an integer `k` denoting how many new gas stations must be placed.",
      outputFormat:
        "Return a floating-point value (`long double` in C++, `double` in Java) representing the minimum possible maximum adjacent distance.",
      constraints: [
        "10 <= n <= 5000",
        "0 <= arr[i] <= 10^9",
        "arr is strictly increasing",
        "0 <= k <= 10^5",
        "Answers within 1e-6 of the true value are accepted",
      ],
      examples: [
        {
          input: "n = 10, arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], k = 10",
          output: "0.50000",
          explanation:
            "Nine initial gaps each have length 1. Placing one new station at the midpoint of each of the 9 gaps shrinks every gap to 0.5; placing the 10th station either splits one gap further or sits at 10.5, leaving max adjacent distance = 0.5.",
        },
        {
          input: "n = 10, arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], k = 1",
          output: "1.00000",
          explanation:
            "With only 1 extra station and 9 unit gaps, at least 8 original unit gaps remain untouched, so the maximum distance stays 1.0.",
        },
        {
          input: "n = 10, arr = [3, 6, 12, 19, 33, 44, 67, 72, 89, 95], k = 2",
          output: "14.00000",
          explanation:
            "Initial gaps are [3, 6, 7, 14, 11, 23, 5, 17, 6]. Splitting gap 23 once (11.5) and gap 17 once (8.5) leaves 14 as the largest remaining gap.",
        },
      ],
      starterSignatureNote:
        "C++: `long double minimiseMaxDistance(vector<int> &arr, int k)` | Java: `public double minimiseMaxDistance(int[] arr, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Greedy Iterative Splitting of Current Largest Section",
      intuition: {
        thinking:
          "Placing a station outside `[arr[0], arr[n - 1]]` never shrinks any existing gap. Inside each existing gap `arr[i + 1] - arr[i]`, putting `c` stations evenly divides that gap into `c + 1` equal sub-intervals of length `(arr[i + 1] - arr[i]) / (c + 1)`. To reduce the global maximum gap, each next station should go into whichever gap currently has the largest sub-interval length.",
        coreIdea:
          "Maintain an array `howMany[n - 1]` initialized to `0`. Repeat `k` times: scan all `n - 1` gaps to find the index `maxInd` maximizing `(arr[i + 1] - arr[i]) / (howMany[i] + 1)`, and increment `howMany[maxInd]`. Finally return the maximum sub-interval length across all gaps.",
        whyItWorks:
          "Evenly spacing `c` stations inside a single interval minimizes its maximum sub-interval, and greedily reducing the global bottleneck gap one station at a time is optimal because marginal gap reductions are strictly decreasing.",
      },
      visual: {
        title: "Greedy Interval Splitting on arr = [1..10], k = 10",
        caption: "Track howMany[i] stations assigned to each unit interval [i, i+1].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initially (0 added)",
              statusNote: "All 9 gaps have howMany = 0 -> max sub-gap = 1.0",
              cells: [
                { label: "gaps=[1..1]", highlight: "dim" },
                { label: "max=1.0", highlight: "warn" },
              ],
            },
            {
              stepTitle: "After 9 stations",
              statusNote: "Each of the 9 gaps receives 1 midpoint station -> all sub-gaps drop to 0.5",
              cells: [
                { label: "howMany=[1..1]", highlight: "accent" },
                { label: "max=0.5", highlight: "success" },
              ],
            },
            {
              stepTitle: "10th station added",
              statusNote: "Gap 0 gets 2nd station (sub-gap 0.333); gaps 1..8 remain 0.5 -> global max = 0.5",
              cells: [
                { label: "gap0=0.333", highlight: "dim" },
                { label: "gaps1..8=0.5", highlight: "success" },
                { label: "ans=0.5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "howMany[0..n-2]", desc: "Counts how many new stations evenly divide interval i." },
          { label: "Bottleneck Scan", desc: "Finds the interval with the largest current section length each step." },
        ],
        walkthroughSteps: [
          "Initialize howMany[i] = 0 for all n - 1 adjacent intervals.",
          "For each of k = 10 new stations, scan all 9 intervals to pick the widest current section and increment its count.",
          "After all k placements, take max((arr[i+1] - arr[i]) / (howMany[i] + 1.0)) = 0.5.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 1`, return `0.0`.",
          "Create `howMany` of size `n - 1` filled with `0`.",
          "Repeat `k` times: find `maxInd` maximizing `(arr[i + 1] - arr[i]) / (howMany[i] + 1.0)` and increment `howMany[maxInd]`.",
          "Scan all `n - 1` intervals once more and return the largest `(arr[i + 1] - arr[i]) / (howMany[i] + 1.0)`.",
        ],
        pseudocode: `function minimiseMaxDistanceBrute(arr, k):
    n = len(arr)
    if n <= 1: return 0.0
    howMany = array of (n - 1) zeros
    for station = 1 to k:
        maxVal = -1, maxInd = -1
        for i = 0 to n - 2:
            secLen = (arr[i + 1] - arr[i]) / (howMany[i] + 1.0)
            if secLen > maxVal:
                maxVal = secLen; maxInd = i
        howMany[maxInd] += 1
    ans = 0.0
    for i = 0 to n - 2:
        ans = max(ans, (arr[i + 1] - arr[i]) / (howMany[i] + 1.0))
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    long double minimiseMaxDistance(vector<int> &arr, int k) {
        int n = static_cast<int>(arr.size());
        if (n <= 1) return 0.0L;

        vector<int> howMany(n - 1, 0);

        // Greedily add one station at a time into the currently widest sub-interval
        for (int gas = 1; gas <= k; ++gas) {
            long double maxSection = -1.0L;
            int maxInd = 0;
            for (int i = 0; i < n - 1; ++i) {
                long double diff = static_cast<long double>(arr[i + 1] - arr[i]);
                long double sectionLen = diff / static_cast<long double>(howMany[i] + 1);
                if (sectionLen > maxSection) {
                    maxSection = sectionLen;
                    maxInd = i;
                }
            }
            howMany[maxInd]++;
        }

        long double maxAns = 0.0L;
        for (int i = 0; i < n - 1; ++i) {
            long double diff = static_cast<long double>(arr[i + 1] - arr[i]);
            long double sectionLen = diff / static_cast<long double>(howMany[i] + 1);
            maxAns = max(maxAns, sectionLen);
        }
        return maxAns;
    }
};`,
        java: `import java.util.*;

class Solution {
    public double minimiseMaxDistance(int[] arr, int k) {
        int n = arr.length;
        if (n <= 1) return 0.0;

        int[] howMany = new int[n - 1];

        // Greedily add one station at a time into the currently widest sub-interval
        for (int gas = 1; gas <= k; gas++) {
            double maxSection = -1.0;
            int maxInd = 0;
            for (int i = 0; i < n - 1; i++) {
                double diff = (double) (arr[i + 1] - arr[i]);
                double sectionLen = diff / (howMany[i] + 1);
                if (sectionLen > maxSection) {
                    maxSection = sectionLen;
                    maxInd = i;
                }
            }
            howMany[maxInd]++;
        }

        double maxAns = 0.0;
        for (int i = 0; i < n - 1; i++) {
            double diff = (double) (arr[i + 1] - arr[i]);
            double sectionLen = diff / (howMany[i] + 1);
            maxAns = Math.max(maxAns, sectionLen);
        }
        return maxAns;
    }
}`,
        lineByLineNotes: [
          "Computing `diff / (howMany[i] + 1)` from the original gap avoids cumulative floating-point drift.",
          "If `k == 0`, the outer loop performs zero iterations and the final scan returns the original maximum gap.",
        ],
        equivalenceNote:
          "Both C++ (`long double`) and Java (`double`) greedily split the widest sub-interval `k` times and return identical values.",
      },
      complexity: {
        time: "O(k * n + n)",
        space: "O(n)",
        timeExplanation:
          "Each of the `k` placements performs an `O(n)` scan over all `n - 1` adjacent intervals.",
        spaceExplanation:
          "Stores the integer array `howMany` of size `n - 1`.",
      },
    },
    optimized: {
      label: "Continuous Binary Search on Maximum Distance [0 .. maxGap]",
      intuition: {
        thinking:
          "Given any candidate distance limit `dist > 0`, we can immediately calculate the minimum stations needed in every interval `[arr[i], arr[i + 1]]` so that no sub-gap exceeds `dist`: an interval of length `gap` requires `ceil(gap / dist) - 1` extra stations. Since fewer stations are needed as `dist` grows, the feasibility check `stationsRequired(dist) <= k` is monotonic.",
        bruteForceBottleneck:
          "Running `k` outer steps with `O(n)` inner scans hits `5 * 10^8` operations when `n = 5000` and `k = 10^5`.",
        coreIdea:
          "Binary search on real-valued `dist` in `[0.0, maxGap]`. In each iteration, evaluate `mid = (low + high) / 2.0` and sum `max(0, ceil(gap / mid) - 1)` across all intervals (exiting early if total `> k`). If total `> k`, raise `low = mid`; otherwise tighten `high = mid`. Stop once `high - low <= 1e-7` or after 100 bisection steps and return `high`.",
        eliminatedWork:
          "Replaces `k` (`<= 10^5`) iterative placements and the `O(n)` `howMany` array with ~50-100 `O(n)` feasibility passes in `O(1)` space.",
        techniqueUsed: "Real-Valued Binary Search on Answer Space",
        whyItWorks:
          "Because `ceil(gap / dist) - 1` is non-increasing in `dist`, `stationsRequired(dist) <= k` stays `false` below the optimal distance `d*` and `true` at or above `d*`. Capping bisection at `100` steps guarantees convergence well below `1e-6` even when `maxGap = 10^9` without risking floating-point ULP loops.",
        comparisonWithBruteForce:
          "Drops time from `O(k * n)` (`~5e8` ops) to `O(n * log(maxGap / eps))` (`~50 * n` ops) and cuts space from `O(n)` to `O(1)`.",
      },
      visual: {
        title: "Real-Valued Binary Search on arr = [1..10], k = 10",
        caption: "Bisection narrows [low, high] from [0.0, 1.0] down to 0.5.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [0.0 .. 1.0]",
              statusNote: "mid = 0.5 -> ceil(1/0.5)-1 = 1 per gap -> total = 9 <= 10 -> high = 0.5",
              cells: [
                { label: "low=0.0", highlight: "dim" },
                { label: "mid=0.5", highlight: "success" },
                { label: "high=0.5", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 2: [0.0 .. 0.5]",
              statusNote: "mid = 0.25 -> ceil(1/0.25)-1 = 3 per gap -> total = 27 > 10 -> low = 0.25",
              cells: [
                { label: "low=0.25", highlight: "warn" },
                { label: "mid=0.25", highlight: "warn" },
                { label: "high=0.5", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 3: [0.25 .. 0.5]",
              statusNote: "mid = 0.375 -> ceil(1/0.375)-1 = 2 per gap -> total = 18 > 10 -> low = 0.375",
              cells: [
                { label: "low=0.375", highlight: "warn" },
                { label: "mid=0.375", highlight: "warn" },
                { label: "high=0.5", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Converged (<= 1e-7)",
              statusNote: "low approaches 0.5 from below while high stays 0.5 -> return high = 0.5",
              cells: [
                { label: "low~0.5", highlight: "success" },
                { label: "high=0.5", highlight: "success" },
                { label: "ans=0.5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Feasibility Count", desc: "Each gap needs max(0, ceil(gap / dist) - 1) stations; early-exits when count > k." },
          { label: "Bounded Bisection", desc: "At most 100 iterations prevents floating-point infinite loops near ULP limits at 10^9." },
        ],
        walkthroughSteps: [
          "Initialize low = 0.0 and high = max adjacent gap (1.0 for [1..10]).",
          "At mid = 0.5, 9 stations suffice (<= 10), so high tightens to 0.5; smaller mids (0.25, 0.375, ...) require > 10 stations, pushing low toward 0.5.",
          "After high - low <= 1e-7, return high = 0.50000.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 1`, return `0.0`.",
          "Initialize `low = 0.0` and `high = max(arr[i + 1] - arr[i])` across `0 <= i < n - 1`.",
          "Run up to `100` iterations while `high - low > 1e-7`: set `mid = low + (high - low) / 2.0`.",
          "Count required stations `sum(max(0, ceil(gap / mid) - 1))` with early exit if `> k`.",
          "If required stations `> k`, set `low = mid`; else set `high = mid`. Return `high`.",
        ],
        pseudocode: `function stationsRequired(dist, arr, k):
    if dist <= 0: return k + 1
    cnt = 0
    for i = 0 to len(arr) - 2:
        gap = arr[i + 1] - arr[i]
        needed = ceil(gap / dist) - 1
        if needed > k: return k + 1
        cnt += max(0, needed)
        if cnt > k: return cnt
    return cnt

function minimiseMaxDistance(arr, k):
    if len(arr) <= 1: return 0.0
    low = 0.0, high = max adjacent difference in arr
    for iter = 1 to 100:
        if high - low <= 1e-7: break
        mid = low + (high - low) / 2.0
        if stationsRequired(mid, arr, k) > k:
            low = mid
        else:
            high = mid
    return high`,
      },
      code: {
        cpp: `#include <algorithm>
#include <cmath>
#include <vector>
using namespace std;

class Solution {
private:
    // Count extra stations needed so every sub-gap <= dist, capping early at k + 1
    long long stationsRequired(long double dist, const vector<int>& arr, int k) {
        if (dist <= 0.0L) return static_cast<long long>(k) + 1;
        long long cnt = 0;
        for (int i = 0; i + 1 < static_cast<int>(arr.size()); ++i) {
            long double gap = static_cast<long double>(arr[i + 1] - arr[i]);
            long double sections = ceil(gap / dist);
            if (sections - 1.0L > static_cast<long double>(k)) {
                return static_cast<long long>(k) + 1;
            }
            long long add = static_cast<long long>(sections) - 1;
            if (add > 0) cnt += add;
            if (cnt > k) return cnt;
        }
        return cnt;
    }

public:
    long double minimiseMaxDistance(vector<int> &arr, int k) {
        int n = static_cast<int>(arr.size());
        if (n <= 1) return 0.0L;

        long double low = 0.0L;
        long double high = 0.0L;
        for (int i = 0; i + 1 < n; ++i) {
            high = max(high, static_cast<long double>(arr[i + 1] - arr[i]));
        }

        // Fixed iteration cap prevents ULP precision stalls when high ~ 10^9
        for (int iter = 0; iter < 100 && (high - low) > 1e-7L; ++iter) {
            long double mid = low + (high - low) / 2.0L;
            if (stationsRequired(mid, arr, k) > k) {
                low = mid;
            } else {
                high = mid;
            }
        }
        return high;
    }
};`,
        java: `import java.util.*;

class Solution {
    // Count extra stations needed so every sub-gap <= dist, capping early at k + 1
    private long stationsRequired(double dist, int[] arr, int k) {
        if (dist <= 0.0) return (long) k + 1;
        long cnt = 0;
        for (int i = 0; i + 1 < arr.length; i++) {
            double gap = (double) (arr[i + 1] - arr[i]);
            double sections = Math.ceil(gap / dist);
            if (sections - 1.0 > (double) k) {
                return (long) k + 1;
            }
            long add = (long) sections - 1;
            if (add > 0) cnt += add;
            if (cnt > k) return cnt;
        }
        return cnt;
    }

    public double minimiseMaxDistance(int[] arr, int k) {
        int n = arr.length;
        if (n <= 1) return 0.0;

        double low = 0.0;
        double high = 0.0;
        for (int i = 0; i + 1 < n; i++) {
            high = Math.max(high, (double) (arr[i + 1] - arr[i]));
        }

        // Fixed iteration cap prevents ULP precision stalls when high ~ 10^9
        for (int iter = 0; iter < 100 && (high - low) > 1e-7; iter++) {
            double mid = low + (high - low) / 2.0;
            if (stationsRequired(mid, arr, k) > k) {
                low = mid;
            } else {
                high = mid;
            }
        }
        return high;
    }
}`,
        lineByLineNotes: [
          "Checking `sections - 1.0 > k` before casting to `long long`/`long` prevents integer overflow when `gap = 10^9` and `dist` is tiny.",
          "Returning `high` guarantees the returned threshold itself is feasible (`stationsRequired(high) <= k`), and within `1e-7` of `low`.",
        ],
        equivalenceNote:
          "Both C++ (`long double`) and Java (`double`) bisect `[0, maxGap]` using identical early-exit ceiling checks and iteration caps.",
      },
      complexity: {
        time: "O(n * log(maxGap / 10^-7))",
        space: "O(1)",
        timeExplanation:
          "At most `min(100, log2(maxGap / 1e-7))` (~50 for `10^9`) bisection steps, each performing one `O(n)` pass.",
        spaceExplanation:
          "Requires only constant scalar floating-point and counter variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Greedy iterative split of current maximum sub-gap",
          optimized: "Real-valued binary search on distance limit `dist`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(k * n + n)`",
          optimized: "`O(n * log(maxGap / eps))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(n)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Produces exact rational ratios without floating-point bisection",
          optimized: "Independent of `k`; easily handles `k = 10^5` in `O(1)` space",
        },
        {
          parameter: "Limitations",
          bruteForce: "TLE (`5 * 10^8` operations) when `n = 5000` and `k = 10^5`",
          optimized: "Must guard against FP ULP stalls and `gap / mid` integer cast overflow",
        },
      ],
      preferableReason:
        "Binary search on answer eliminates both the `O(k * n)` time bottleneck and the `O(n)` auxiliary array, finishing in constant space.",
      tradeoffNote:
        "An intermediate max-heap (priority queue) approach runs in `O(n log n + k log n)` time and `O(n)` space—faster than brute force for moderate `k`, yet still slower and heavier in memory than `O(1)`-space binary search when `k = 10^5`.",
    },
    takeaways: {
      keyConcept:
        "Binary search works seamlessly over continuous real domains by checking feasibility with `ceil(gap / dist) - 1` and capping either `(high - low) > eps` or iteration count.",
      algorithmicPattern: "Continuous Binary Search on Answer Space",
      commonMistakes: [
        "Using `while (high - low > 1e-9)` with 64-bit `double` when `arr[i] = 10^9`, which stalls because 1 ULP at `10^9` is `~2.4e-7`.",
        "Casting `gap / mid` directly to `int` without an early overflow guard, overflowing when `mid` is very small and `gap` is `10^9`.",
      ],
      edgeCases: [
        "`k = 0`: no stations added, must return original maximum adjacent gap.",
        "Large coordinate differences (`arr[i + 1] - arr[i] ~ 10^9`) combined with small `k` or large `k = 10^5`.",
      ],
      interviewTips: [
        "Mention all three rungs of the complexity ladder: greedy array `O(k*n)`, max-heap `O((n+k) log n)`, and binary search `O(n log(maxGap/eps))` with `O(1)` space.",
        "Explain why capping iterations (e.g., 100 steps) makes real-valued binary search immune to floating-point infinite loops.",
      ],
      relatedProblemIds: [
        "aggressive-cows",
        "split-array---largest-sum",
        "koko-eating-bananas",
      ],
    },
  },

  {
    id: "split-array---largest-sum",
    sequenceNumber: 131,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--faqs",
    topicTitle: "FAQs",
    title: "Split array - largest sum",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Dynamic Programming", "Arrays"],
    patternTags: ["Search on Answer"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/split-array---largest-sum",
      leetcodeUrl: "https://leetcode.com/problems/split-array-largest-sum/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/split-array-largest-sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `a` of length `n` and an integer `k`, partition `a` into `k` non-empty contiguous subarrays so that the largest sum among all `k` subarrays is as small as possible. Return this minimized maximum subarray sum.",
      inputFormat:
        "An integer array `a` of size `n` and an integer `k` (`1 <= k <= n`).",
      outputFormat:
        "Return an integer equal to the minimum possible largest subarray sum across a valid `k`-way contiguous split.",
      constraints: [
        "1 <= n <= 10^4",
        "1 <= k <= n",
        "1 <= a[i] <= 10^4",
      ],
      examples: [
        {
          input: "a = [1, 2, 3, 4, 5], k = 3",
          output: "6",
          explanation:
            "Splitting as [1, 2, 3] | [4] | [5] yields subarray sums 6, 4, and 5; the maximum sum is 6, which cannot be lowered further.",
        },
        {
          input: "a = [3, 5, 1], k = 3",
          output: "5",
          explanation:
            "Each element forms its own subarray ([3], [5], [1]), so the largest sum is max(3, 5, 1) = 5.",
        },
        {
          input: "a = [1, 2, 3, 4, 5], k = 2",
          output: "9",
          explanation:
            "Splitting into [1, 2, 3] and [4, 5] gives subarray sums 6 and 9, yielding a minimized largest sum of 9.",
        },
      ],
      starterSignatureNote:
        "C++: `int largestSubarraySumMinimized(vector<int> &a, int k)` | Java: `public int largestSubarraySumMinimized(int[] a, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Scan Over Maximum Subarray Sum [max(a) .. sum(a)]",
      intuition: {
        thinking:
          "Any valid split puts each element `a[i]` into some subarray, so the largest subarray sum is at least `max(a)` and at most `sum(a)`. For a fixed sum cap `limit`, greedily packing elements left-to-right into the current subarray before starting a new one tells us the minimum number of subarrays needed.",
        coreIdea:
          "Scan `limit` from `max(a)` upward to `sum(a)`. For each `limit`, greedily compute `countSubarrays(a, limit)`; return the first `limit` requiring `<= k` subarrays.",
        whyItWorks:
          "If a cap `limit` permits splitting `a` into `m <= k` subarrays, any multi-element subarray can be further divided until there are exactly `k` non-empty subarrays without exceeding `limit` (since elements are non-negative and `k <= n`).",
      },
      visual: {
        title: "Linear Cap Scan on a = [1, 2, 3, 4, 5], k = 3",
        caption: "Lowest possible limit starts at max(a) = 5; first valid cap is 6.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "limit = 5",
              statusNote: "Greedy splits: [1,2](3), [3](3), [4](4), [5](5) -> 4 subarrays > 3 (infeasible)",
              cells: [
                { label: "limit=5", highlight: "warn" },
                { label: "parts=4", highlight: "error" },
              ],
            },
            {
              stepTitle: "limit = 6",
              statusNote: "Greedy splits: [1,2,3](6), [4](4), [5](5) -> 3 subarrays <= 3 (return 6)",
              cells: [
                { label: "limit=6", highlight: "success" },
                { label: "parts=3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Lower Bound max(a) = 5", desc: "Smallest cap able to hold every single element alone." },
          { label: "Greedy Packing Helper", desc: "Starts a new subarray whenever curSum + x > limit." },
        ],
        walkthroughSteps: [
          "Compute low = max(a) = 5 and high = sum(a) = 15.",
          "Test limit = 5: requires 4 subarrays ([1,2], [3], [4], [5]) > k = 3.",
          "Test limit = 6: requires 3 subarrays ([1,2,3], [4], [5]) <= 3, so immediately return 6.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `low = max(a)` and `high = sum(a)` using 64-bit integer accumulation.",
          "Loop `limit` from `low` to `high`.",
          "Inside, greedily count `subarrays` needed so no subarray sum exceeds `limit`.",
          "Return the first `limit` where `subarrays <= k`.",
        ],
        pseudocode: `function countPartitions(a, maxSum):
    subarrays = 1, curSum = 0
    for x in a:
        if curSum + x <= maxSum:
            curSum += x
        else:
            subarrays += 1
            curSum = x
    return subarrays

function largestSubarraySumMinimizedBrute(a, k):
    low = max(a), high = sum(a)
    for limit = low to high:
        if countPartitions(a, limit) <= k:
            return limit
    return low`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int countPartitions(const vector<int>& a, long long maxSum) {
        int partitions = 1;
        long long currentSum = 0;
        for (int x : a) {
            if (currentSum + x <= maxSum) {
                currentSum += x;
            } else {
                partitions++;
                currentSum = x;
            }
        }
        return partitions;
    }

public:
    int largestSubarraySumMinimized(vector<int> &a, int k) {
        if (a.empty()) return 0;
        long long low = 0, high = 0;
        for (int x : a) {
            low = max(low, static_cast<long long>(x));
            high += x;
        }

        // Sequentially test candidate max subarray sums from max(a) up to sum(a)
        for (long long limit = low; limit <= high; ++limit) {
            if (countPartitions(a, limit) <= k) {
                return static_cast<int>(limit);
            }
        }
        return static_cast<int>(low);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int countPartitions(int[] a, long maxSum) {
        int partitions = 1;
        long currentSum = 0;
        for (int x : a) {
            if (currentSum + x <= maxSum) {
                currentSum += x;
            } else {
                partitions++;
                currentSum = x;
            }
        }
        return partitions;
    }

    public int largestSubarraySumMinimized(int[] a, int k) {
        if (a.length == 0) return 0;
        long low = 0, high = 0;
        for (int x : a) {
            low = Math.max(low, x);
            high += x;
        }

        // Sequentially test candidate max subarray sums from max(a) up to sum(a)
        for (long limit = low; limit <= high; limit++) {
            if (countPartitions(a, limit) <= k) {
                return (int) limit;
            }
        }
        return (int) low;
    }
}`,
        lineByLineNotes: [
          "Starting `low` at `max(a)` guarantees `x <= maxSum` whenever a new partition begins.",
          "Using 64-bit `long long`/`long` for `high` and `currentSum` prevents overflow if array sums grow large.",
        ],
        equivalenceNote:
          "Both C++ and Java greedily count required contiguous subarrays for each candidate limit and return the first feasible sum.",
      },
      complexity: {
        time: "O(n * (sum(a) - max(a) + 1))",
        space: "O(1)",
        timeExplanation:
          "Each candidate sum in `[max(a), sum(a)]` (up to `10^8`) takes an `O(n)` greedy scan.",
        spaceExplanation:
          "Only scalar loop and accumulator variables are used.",
      },
    },
    optimized: {
      label: "Binary Search on Maximum Subarray Sum [max(a) .. sum(a)]",
      intuition: {
        thinking:
          "Raising the allowed maximum subarray sum can only merge subarrays, never increase the minimum number of subarrays required. Thus `countPartitions(a, mid) <= k` is monotonically false below the optimal sum and monotonically true at or above it.",
        bruteForceBottleneck:
          "Incrementing `limit` by `1` across `[max(a), sum(a)]` takes up to `10^8` outer steps (`O(n * sum(a))` ~ `10^12` operations).",
        coreIdea:
          "Binary search `mid` across `[max(a), sum(a)]`. Whenever `countPartitions(a, mid) <= k`, store `mid` in `ans` and shrink `high = mid - 1` to look for a tighter maximum sum; otherwise raise `low = mid + 1`.",
        eliminatedWork:
          "Cuts candidate sum checks from up to `10^8` linear probes to `<= 27` binary search probes.",
        techniqueUsed: "Binary Search on Monotonic Answer Space (Minimax Partition)",
        whyItWorks:
          "Monotonicity guarantees that every value `< mid` is infeasible whenever `countPartitions(a, mid) > k`, and every value `> mid` is suboptimal whenever `countPartitions(a, mid) <= k`.",
        comparisonWithBruteForce:
          "Shrinks `O(n * sum(a))` time to `O(n * log(sum(a)))` while preserving `O(1)` memory.",
      },
      visual: {
        title: "Answer-Space Binary Search on a = [1, 2, 3, 4, 5], k = 3",
        caption: "Search space [5 .. 15] narrows to minimized largest sum 6 in 4 checks.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [5..15]",
              statusNote: "mid = 10 -> [1,2,3,4], [5] -> 2 parts <= 3 -> ans=10, high=9",
              cells: [
                { label: "low=5", highlight: "dim" },
                { label: "mid=10", highlight: "success" },
                { label: "high=15", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 2: [5..9]",
              statusNote: "mid = 7 -> [1,2,3], [4], [5] -> 3 parts <= 3 -> ans=7, high=6",
              cells: [
                { label: "low=5", highlight: "dim" },
                { label: "mid=7", highlight: "success" },
                { label: "high=9", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 3: [5..6]",
              statusNote: "mid = 5 -> [1,2], [3], [4], [5] -> 4 parts > 3 -> low=6",
              cells: [
                { label: "low=5", highlight: "dim" },
                { label: "mid=5", highlight: "warn" },
                { label: "high=6", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Iter 4: [6..6]",
              statusNote: "mid = 6 -> [1,2,3], [4], [5] -> 3 parts <= 3 -> ans=6, high=5 (done)",
              cells: [
                { label: "low=6", highlight: "success" },
                { label: "mid=6", highlight: "success" },
                { label: "ans=6", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Search Window [max(a)..sum(a)]", desc: "Initial window [5..15] spans exact range of feasible max sums." },
          { label: "Monotonic Predicate", desc: "countPartitions(mid) <= k decides whether to tighten high or raise low." },
        ],
        walkthroughSteps: [
          "Start with low = 5, high = 15, ans = 15; mid = 10 succeeds with 2 subarrays, narrowing window to [5..9].",
          "mid = 7 succeeds with 3 subarrays, narrowing to [5..6]; mid = 5 needs 4 subarrays (> 3), raising low = 6.",
          "Final probe mid = 6 succeeds with 3 subarrays and returns 6.",
        ],
      },
      algorithm: {
        steps: [
          "Compute 64-bit `low = max(a)` and `high = sum(a)`; set `ans = high`.",
          "While `low <= high`, compute `mid = low + (high - low) / 2`.",
          "Run greedy `countPartitions(a, mid)` (early-exiting if partitions exceed `k`).",
          "If `partitions <= k`, save `ans = mid` and set `high = mid - 1`; else set `low = mid + 1`.",
          "Return `ans` cast to `int`.",
        ],
        pseudocode: `function largestSubarraySumMinimized(a, k):
    low = max(a), high = sum(a), ans = high
    while low <= high:
        mid = low + (high - low) / 2
        if countPartitions(a, mid) <= k:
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
    bool canSplit(const vector<int>& a, int k, long long maxSum) {
        int partitions = 1;
        long long currentSum = 0;
        for (int x : a) {
            if (currentSum + x <= maxSum) {
                currentSum += x;
            } else {
                partitions++;
                if (partitions > k) return false;
                currentSum = x;
            }
        }
        return true;
    }

public:
    int largestSubarraySumMinimized(vector<int> &a, int k) {
        if (a.empty()) return 0;
        long long low = 0, high = 0;
        for (int x : a) {
            low = max(low, static_cast<long long>(x));
            high += x;
        }
        long long ans = high;

        // Binary search on the minimized maximum subarray sum
        while (low <= high) {
            long long mid = low + (high - low) / 2;
            if (canSplit(a, k, mid)) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return static_cast<int>(ans);
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean canSplit(int[] a, int k, long maxSum) {
        int partitions = 1;
        long currentSum = 0;
        for (int x : a) {
            if (currentSum + x <= maxSum) {
                currentSum += x;
            } else {
                partitions++;
                if (partitions > k) return false;
                currentSum = x;
            }
        }
        return true;
    }

    public int largestSubarraySumMinimized(int[] a, int k) {
        if (a.length == 0) return 0;
        long low = 0, high = 0;
        for (int x : a) {
            low = Math.max(low, x);
            high += x;
        }
        long ans = high;

        // Binary search on the minimized maximum subarray sum
        while (low <= high) {
            long mid = low + (high - low) / 2;
            if (canSplit(a, k, mid)) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return (int) ans;
    }
}`,
        lineByLineNotes: [
          "This code is structurally identical to Book Allocation (`findPages`) and Painter's Partition (`paint`) with `B = 1`.",
          "Returning `false` as soon as `partitions > k` avoids scanning the remainder of `a` for infeasible midpoints.",
        ],
        equivalenceNote:
          "Both C++ and Java use 64-bit bounds `[max(a), sum(a)]` and identical greedy `canSplit` verification.",
      },
      complexity: {
        time: "O(n * log(sum(a) - max(a) + 1))",
        space: "O(1)",
        timeExplanation:
          "Performs `O(log(sum(a)))` binary search steps, each running an `O(n)` greedy partition check.",
        spaceExplanation:
          "Uses only constant scalar state variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan of max subarray sum `[max(a) .. sum(a)]`",
          optimized: "Binary search on answer space `[max(a) .. sum(a)]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(n * (sum(a) - max(a) + 1))`",
          optimized: "`O(n * log(sum(a) - max(a) + 1))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple sequential check with no search bounds logic",
          optimized: "Logarithmic convergence in answer range; zero DP table needed",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out when `sum(a)` is up to `10^8`",
          optimized: "Requires non-negative array elements (`a[i] >= 0`) so greedy packing is monotonic",
        },
      ],
      preferableReason:
        "Binary search achieves `O(n * log(sum(a)))` time and `O(1)` space, beating even `O(k * n^2)` dynamic programming when elements are non-negative.",
      tradeoffNote:
        "Dynamic programming (`O(k * n^2)` time, `O(k * n)` space) works even if negative numbers were allowed, whereas binary search on answer relies on `a[i] >= 0` for prefix monotonicity.",
    },
    takeaways: {
      keyConcept:
        "Minimizing the largest contiguous subarray sum across `k` splits is the exact same mathematical model as Book Allocation and Capacity to Ship Packages.",
      algorithmicPattern: "Binary Search on Answer Space (Minimax Partition)",
      commonMistakes: [
        "Setting `low = 0` or `low = min(a)` instead of `max(a)`, which allows an individual element `a[i] > maxSum` to break the greedy splitter.",
        "Thinking `subarrays < k` is invalid—when `a[i] >= 0` and `k <= n`, any split with `< k` subarrays can always be subdivided further without raising the max sum.",
      ],
      edgeCases: [
        "`k = 1` (single subarray): answer is `sum(a)`.",
        "`k = n` (each element in its own subarray): answer is `max(a)`.",
      ],
      interviewTips: [
        "Note the equivalence with Book Allocation and Painter's Partition right away.",
        "Clarify that `a[i] >= 0` is what makes greedy feasibility monotonic; with negative elements, one would switch to DP.",
      ],
      relatedProblemIds: [
        "book-allocation-problem",
        "painters-partition",
        "capacity-to-ship-packages-within-d-days",
      ],
    },
  },

  {
    id: "find-row-with-maximum-1's",
    sequenceNumber: 132,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--2d-arrays",
    topicTitle: "2D Arrays",
    title: "Find row with maximum 1's",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/find-row-with-maximum-1's",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/find-the-row-with-maximum-1s-in-a-sorted-binary-matrix",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a non-empty `n x m` binary matrix `mat` containing only `0`s and `1`s where every row is sorted in non-decreasing order (`0`s followed by `1`s), find the 0-based index of the row containing the maximum number of `1`s. If multiple rows tie for the maximum count, return the smallest row index; if the matrix contains no `1`s at all, return `-1`.",
      inputFormat:
        "A 2D binary integer array `mat` of dimensions `n x m` where each row is sorted ascending.",
      outputFormat:
        "Return an integer: the smallest 0-based row index with the maximum count of `1`s, or `-1` if every entry is `0`.",
      constraints: [
        "n == mat.length",
        "m == mat[i].length",
        "1 <= n, m <= 100",
        "mat[i][j] is either 0 or 1",
        "Each row is sorted in ascending order",
      ],
      examples: [
        {
          input: "mat = [ [1, 1, 1], [0, 0, 1], [0, 0, 0] ]",
          output: "0",
          explanation:
            "Row 0 has 3 ones, Row 1 has 1 one, and Row 2 has 0 ones. Row 0 has the maximum count.",
        },
        {
          input: "mat = [ [0, 0], [0, 0] ]",
          output: "-1",
          explanation:
            "No 1 exists anywhere in the matrix, so return -1.",
        },
        {
          input: "mat = [ [0, 0, 1], [0, 1, 1], [0, 1, 1] ]",
          output: "1",
          explanation:
            "Row 1 and Row 2 tie with 2 ones each; the smaller index 1 is returned.",
        },
      ],
      starterSignatureNote:
        "C++: `int rowWithMax1s(vector<vector<int>> &mat)` | Java: `public int rowWithMax1s(int[][] mat)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Full Matrix Cell-by-Cell Sum Scan",
      intuition: {
        thinking:
          "Without leveraging row sorting, we can simply count the number of `1`s in each row by summing its elements and track the row index where the highest count first appears.",
        coreIdea:
          "Initialize `maxOnes = 0` and `bestRow = -1`. For each row `i = 0 .. n - 1`, sum `mat[i][j]` across all `m` columns. Update `maxOnes` and `bestRow = i` only on strict improvement (`cntOnes > maxOnes`).",
        whyItWorks:
          "Strict inequality `cntOnes > maxOnes` guarantees ties preserve the earliest (smallest) row index, while initializing `maxOnes = 0` ensures `-1` is returned when all rows sum to `0`.",
      },
      visual: {
        title: "Row-by-Row Summation on mat = [[1, 1, 1], [0, 0, 1], [0, 0, 0]]",
        caption: "Scan all n x m cells and keep the first row reaching maximum sum.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["Row 0 (sum=3)", "Row 1 (sum=1)", "Row 2 (sum=0)"],
          colHeaders: ["c0", "c1", "c2"],
          cells: [
            [
              { value: "1", highlight: "success" },
              { value: "1", highlight: "success" },
              { value: "1", highlight: "success" },
            ],
            [
              { value: "0", highlight: "dim" },
              { value: "0", highlight: "dim" },
              { value: "1", highlight: "accent" },
            ],
            [
              { value: "0", highlight: "dim" },
              { value: "0", highlight: "dim" },
              { value: "0", highlight: "dim" },
            ],
          ],
          footnote: "Row 0 attains maxOnes = 3; strict '>' comparison ensures ties keep smaller index.",
        },
        components: [
          { label: "maxOnes = 0, bestRow = -1", desc: "Default state handles matrices with zero 1s cleanly." },
          { label: "Strict Comparison >", desc: "Breaks ties in favor of the smallest row index." },
        ],
        walkthroughSteps: [
          "Row 0 sums to 3 > 0 -> update maxOnes = 3, bestRow = 0.",
          "Row 1 sums to 1 (not > 3) and Row 2 sums to 0 (not > 3).",
          "Return bestRow = 0.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `maxOnes = 0` and `bestRow = -1`.",
          "For each row `i` from `0` to `n - 1`, compute `cntOnes` by iterating `j = 0 .. m - 1`.",
          "If `cntOnes > maxOnes`, update `maxOnes = cntOnes` and `bestRow = i`.",
          "Return `bestRow`.",
        ],
        pseudocode: `function rowWithMax1sBrute(mat):
    maxOnes = 0, bestRow = -1
    for i = 0 to rows(mat) - 1:
        cntOnes = 0
        for j = 0 to cols(mat) - 1:
            cntOnes += mat[i][j]
        if cntOnes > maxOnes:
            maxOnes = cntOnes
            bestRow = i
    return bestRow`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int rowWithMax1s(vector<vector<int>> &mat) {
        int n = static_cast<int>(mat.size());
        if (n == 0) return -1;
        int m = static_cast<int>(mat[0].size());

        int maxOnes = 0;
        int bestRow = -1;
        for (int i = 0; i < n; ++i) {
            int cntOnes = 0;
            for (int j = 0; j < m; ++j) {
                cntOnes += mat[i][j];
            }
            if (cntOnes > maxOnes) {
                maxOnes = cntOnes;
                bestRow = i;
            }
        }
        return bestRow;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int rowWithMax1s(int[][] mat) {
        int n = mat.length;
        if (n == 0) return -1;
        int m = mat[0].length;

        int maxOnes = 0;
        int bestRow = -1;
        for (int i = 0; i < n; i++) {
            int cntOnes = 0;
            for (int j = 0; j < m; j++) {
                cntOnes += mat[i][j];
            }
            if (cntOnes > maxOnes) {
                maxOnes = cntOnes;
                bestRow = i;
            }
        }
        return bestRow;
    }
}`,
        lineByLineNotes: [
          "Summing `mat[i][j]` works since every cell is `0` or `1`.",
          "Initializing `maxOnes = 0` ensures a row with `0` ones never overwrites `bestRow = -1`.",
        ],
        equivalenceNote:
          "Both C++ and Java scan all `n * m` elements and return identical tie-broken row indices.",
      },
      complexity: {
        time: "O(n * m)",
        space: "O(1)",
        timeExplanation:
          "Visits every element in the `n x m` matrix once.",
        spaceExplanation:
          "Uses only scalar row counters and best-index trackers.",
      },
    },
    optimized: {
      label: "Per-Row Lower Bound Binary Search for First 1",
      intuition: {
        thinking:
          "Because each row consists of `0`s followed strictly by `1`s, finding how many `1`s are in row `i` only requires locating the index `firstOne` of the very first `1` (its lower bound for `1`). The count of `1`s in that row is immediately `m - firstOne`.",
        bruteForceBottleneck:
          "Scanning every column in every row takes `O(m)` time per row even though the row is sorted.",
        coreIdea:
          "For each row `i`, run binary search (`lowerBound(mat[i], 1)`) to find `firstOne` (defaulting to `m` if no `1` exists). Compute `cntOnes = m - firstOne` and update `bestRow = i` whenever `cntOnes > maxOnes`.",
        eliminatedWork:
          "Reduces per-row counting from `O(m)` linear traversal to `O(log m)` binary probes.",
        techniqueUsed: "Row-Wise Lower Bound Binary Search",
        whyItWorks:
          "In a sorted binary row `[0, ..., 0, 1, ..., 1]`, all indices `< firstOne` are `0` and all indices `>= firstOne` are `1`, so `m - firstOne` is exact.",
        comparisonWithBruteForce:
          "Cuts total time from `O(n * m)` to `O(n * log m)` while retaining `O(1)` auxiliary space.",
      },
      visual: {
        title: "Row-Wise Lower Bound(1) on mat = [[1, 1, 1], [0, 0, 1], [0, 0, 0]]",
        caption: "Each row computes firstOne via binary search and derives count = m - firstOne.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Row 0: [1, 1, 1]",
              statusNote: "lowerBound(1) = 0 -> count = 3 - 0 = 3 -> bestRow = 0",
              cells: [
                { label: "firstOne=0", highlight: "success" },
                { label: "ones=3", highlight: "success" },
                { label: "best=0", highlight: "success" },
              ],
            },
            {
              stepTitle: "Row 1: [0, 0, 1]",
              statusNote: "lowerBound(1) = 2 -> count = 3 - 2 = 1 <= 3 (keep best=0)",
              cells: [
                { label: "firstOne=2", highlight: "accent" },
                { label: "ones=1", highlight: "dim" },
                { label: "best=0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Row 2: [0, 0, 0]",
              statusNote: "lowerBound(1) = 3 (m) -> count = 3 - 3 = 0 -> return 0",
              cells: [
                { label: "firstOne=3", highlight: "warn" },
                { label: "ones=0", highlight: "dim" },
                { label: "ans=0", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "lowerBound(row, 1)", desc: "Returns smallest index j with row[j] >= 1, or m if all entries are 0." },
          { label: "Count Formula m - firstOne", desc: "Computes trailing 1s in O(1) after finding the transition boundary." },
        ],
        walkthroughSteps: [
          "Binary search Row 0 ([1, 1, 1]) -> firstOne = 0, giving 3 ones; update maxOnes = 3, bestRow = 0.",
          "Binary search Row 1 ([0, 0, 1]) -> firstOne = 2, giving 1 one (<= 3).",
          "Binary search Row 2 ([0, 0, 0]) -> firstOne = 3 (m), giving 0 ones; return bestRow = 0.",
        ],
      },
      algorithm: {
        steps: [
          "Write helper `lowerBound(row, target)` returning the smallest index `j` where `row[j] >= target`, or `m` if none.",
          "Initialize `maxOnes = 0` and `bestRow = -1`.",
          "For each row `i = 0 .. n - 1`, find `firstOne = lowerBound(mat[i], 1)` and `cntOnes = m - firstOne`.",
          "If `cntOnes > maxOnes`, update `maxOnes = cntOnes` and `bestRow = i`. Return `bestRow`.",
        ],
        pseudocode: `function lowerBound(row, m, x):
    low = 0, high = m - 1, ans = m
    while low <= high:
        mid = low + (high - low) / 2
        if row[mid] >= x:
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ans

function rowWithMax1s(mat):
    n = rows(mat), m = cols(mat)
    maxOnes = 0, bestRow = -1
    for i = 0 to n - 1:
        cntOnes = m - lowerBound(mat[i], m, 1)
        if cntOnes > maxOnes:
            maxOnes = cntOnes
            bestRow = i
    return bestRow`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    // Find index of first 1 in sorted binary row, or m if no 1 exists
    int lowerBoundOne(const vector<int>& row, int m) {
        int low = 0, high = m - 1;
        int ans = m;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (row[mid] >= 1) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }

public:
    int rowWithMax1s(vector<vector<int>> &mat) {
        int n = static_cast<int>(mat.size());
        if (n == 0) return -1;
        int m = static_cast<int>(mat[0].size());

        int maxOnes = 0;
        int bestRow = -1;
        for (int i = 0; i < n; ++i) {
            int cntOnes = m - lowerBoundOne(mat[i], m);
            if (cntOnes > maxOnes) {
                maxOnes = cntOnes;
                bestRow = i;
            }
        }
        return bestRow;
    }
};`,
        java: `import java.util.*;

class Solution {
    // Find index of first 1 in sorted binary row, or m if no 1 exists
    private int lowerBoundOne(int[] row, int m) {
        int low = 0, high = m - 1;
        int ans = m;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (row[mid] >= 1) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }

    public int rowWithMax1s(int[][] mat) {
        int n = mat.length;
        if (n == 0) return -1;
        int m = mat[0].length;

        int maxOnes = 0;
        int bestRow = -1;
        for (int i = 0; i < n; i++) {
            int cntOnes = m - lowerBoundOne(mat[i], m);
            if (cntOnes > maxOnes) {
                maxOnes = cntOnes;
                bestRow = i;
            }
        }
        return bestRow;
    }
}`,
        lineByLineNotes: [
          "Defaulting `ans = m` guarantees an all-zero row produces `m - m = 0` ones cleanly.",
          "You can also skip binary search on row `i` unless `mat[i][m - 1 - maxOnes] == 1` as an optional fast-path.",
        ],
        equivalenceNote:
          "Both C++ and Java compute `m - lowerBoundOne(mat[i], m)` per row and preserve smallest-index tie-breaking.",
      },
      complexity: {
        time: "O(n * log m)",
        space: "O(1)",
        timeExplanation:
          "Each of the `n` rows undergoes one binary search of `O(log m)` iterations.",
        spaceExplanation:
          "Uses only constant scalar index variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Full row-by-row summation across all `n * m` cells",
          optimized: "Per-row lower-bound binary search for the first `1`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(n * m)`",
          optimized: "`O(n * log m)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even if rows were unsorted",
          optimized: "Exponentially faster per row when `m` is large (`log m << m`)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes work reading leading `0`s and all trailing `1`s",
          optimized: "Assumes each row is sorted non-decreasingly (`0`s before `1`s)",
        },
      ],
      preferableReason:
        "Lower-bound binary search exploits row monotonicity to count `1`s in `O(log m)` per row while staying `O(1)` in space.",
      tradeoffNote:
        "A top-right staircase walk (`j` starts at `m - 1` and only moves left when seeing `1`, moving down row-by-row) runs in `O(n + m)` time; it beats `O(n log m)` when `n` is comparable to `m`, whereas `O(n log m)` is faster when rows are very wide (`m >> n`).",
    },
    takeaways: {
      keyConcept:
        "In a sorted binary array, the count of `1`s equals `length - lowerBound(1)` (or `length - upperBound(0)`).",
      algorithmicPattern: "Row-Wise Binary Search / Lower Bound in Sorted Matrix",
      commonMistakes: [
        "Using `>=` instead of `>` when updating `bestRow`, breaking ties toward the larger row index instead of the smaller one.",
        "Initializing `maxOnes = -1` and returning `0` when the matrix contains only `0`s instead of `-1`.",
      ],
      edgeCases: [
        "All-zero matrix (including `1 x 1` `[[0]]`) must return `-1`.",
        "Single-row (`1 x M`) or single-column (`N x 1`) matrices, and ties across multiple rows.",
      ],
      interviewTips: [
        "Mention both `O(n log m)` (lower bound per row) and `O(n + m)` (top-right staircase walk) and explain which wins under skewed dimensions.",
        "Point out the fast-path pruning check: row `i` can only beat `maxOnes` if `mat[i][m - 1 - maxOnes] == 1`.",
      ],
      relatedProblemIds: [
        "search-in-a-2d-matrix",
        "search-in-2d-matrix-ii",
        "matrix-median",
      ],
    },
  },

  {
    id: "search-in-a-2d-matrix",
    sequenceNumber: 133,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--2d-arrays",
    topicTitle: "2D Arrays",
    title: "Search in a 2D Matrix",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/search-in-a-2d-matrix",
      leetcodeUrl: "https://leetcode.com/problems/search-a-2d-matrix/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/search-in-sorted-2d-matrix",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x m` integer matrix `mat` where each row is sorted in non-decreasing order and the first integer of every row is strictly greater than the last integer of the preceding row, determine whether a given integer `target` exists in `mat`.",
      inputFormat:
        "A 2D integer matrix `mat` of size `n x m` satisfying global row-major sortedness, plus an integer `target`.",
      outputFormat:
        "Return a boolean (`true` if `target` appears in `mat`, otherwise `false`).",
      constraints: [
        "n == mat.length",
        "m == mat[i].length",
        "1 <= m, n <= 100",
        "-10^4 <= mat[i][j], target <= 10^4",
      ],
      examples: [
        {
          input: "mat = [ [1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12] ], target = 8",
          output: "true",
          explanation:
            "Target 8 resides at coordinates (1, 3).",
        },
        {
          input: "mat = [ [1, 2, 4], [6, 7, 8], [9, 10, 34] ], target = 78",
          output: "false",
          explanation:
            "78 is larger than every entry in mat and does not appear.",
        },
        {
          input: "mat = [ [1, 2, 4], [6, 7, 8], [9, 10, 34] ], target = 7",
          output: "true",
          explanation:
            "Target 7 exists at coordinates (1, 1).",
        },
      ],
      starterSignatureNote:
        "C++: `bool searchMatrix(vector<vector<int>> &mat, int target)` | Java: `public boolean searchMatrix(int[][] mat, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Exhaustive 2D Row-Major Traversal",
      intuition: {
        thinking:
          "Without using any ordering guarantees, checking every cell of the `n x m` grid sequentially is guaranteed to determine whether `target` exists.",
        coreIdea:
          "Iterate `i = 0 .. n - 1` and `j = 0 .. m - 1`, returning `true` immediately when `mat[i][j] == target`, and `false` after scanning the whole matrix.",
        whyItWorks:
          "Every entry in the matrix is compared against `target` at least once unless found earlier.",
      },
      visual: {
        title: "Sequential Scan on mat = [[1,2,3,4], [5,6,7,8], [9,10,11,12]], target = 8",
        caption: "Linearly inspects 8 cells row-by-row until hitting (1, 3) = 8.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["Row 0", "Row 1", "Row 2"],
          colHeaders: ["c0", "c1", "c2", "c3"],
          cells: [
            [
              { value: "1", highlight: "dim" },
              { value: "2", highlight: "dim" },
              { value: "3", highlight: "dim" },
              { value: "4", highlight: "dim" },
            ],
            [
              { value: "5", highlight: "dim" },
              { value: "6", highlight: "dim" },
              { value: "7", highlight: "dim" },
              { value: "8", highlight: "success" },
            ],
            [
              { value: "9", highlight: "dim" },
              { value: "10", highlight: "dim" },
              { value: "11", highlight: "dim" },
              { value: "12", highlight: "dim" },
            ],
          ],
          footnote: "Worst case inspects all n * m cells when target is absent.",
        },
        components: [
          { label: "Outer Row Loop", desc: "Steps through rows 0 .. n - 1 sequentially." },
          { label: "Early Match Return", desc: "Stops immediately upon finding mat[i][j] == target." },
        ],
        walkthroughSteps: [
          "Scan Row 0 ([1, 2, 3, 4])—none equals 8.",
          "Scan Row 1: compare 5, 6, 7, then match 8 at (1, 3).",
          "Return true without inspecting Row 2.",
        ],
      },
      algorithm: {
        steps: [
          "Loop `i` from `0` to `n - 1`.",
          "Inside, loop `j` from `0` to `m - 1`.",
          "If `mat[i][j] == target`, return `true`.",
          "Return `false` if no cell matches.",
        ],
        pseudocode: `function searchMatrixBrute(mat, target):
    for i = 0 to rows(mat) - 1:
        for j = 0 to cols(mat) - 1:
            if mat[i][j] == target:
                return true
    return false`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool searchMatrix(vector<vector<int>> &mat, int target) {
        int n = static_cast<int>(mat.size());
        if (n == 0) return false;
        int m = static_cast<int>(mat[0].size());

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < m; ++j) {
                if (mat[i][j] == target) return true;
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean searchMatrix(int[][] mat, int target) {
        int n = mat.length;
        if (n == 0) return false;
        int m = mat[0].length;

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                if (mat[i][j] == target) return true;
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Guards empty matrix (`n == 0`) before indexing `mat[0]`.",
          "Returns immediately on first match; worst case checks `n * m` elements.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical row-major sweeps returning `true` iff `target` is found.",
      },
      complexity: {
        time: "O(n * m)",
        space: "O(1)",
        timeExplanation:
          "Examines up to all `n * m` cells in the matrix.",
        spaceExplanation:
          "Uses only constant loop indices.",
      },
    },
    optimized: {
      label: "Virtual Flattened 1D Binary Search via (mid / m, mid % m)",
      intuition: {
        thinking:
          "Because every row is sorted and `mat[r][0] > mat[r - 1][m - 1]`, flattening all `n` rows end-to-end produces one strictly globally sorted 1D array of length `n * m`. We do not need to allocate that 1D array—we can translate any flat index `idx` back to 2D coordinates on the fly.",
        bruteForceBottleneck:
          "Linearly inspecting `n * m` cells ignores total sortedness across rows and columns.",
        coreIdea:
          "Binary search over flat index range `[0, n * m - 1]`. For each `mid`, compute `row = mid / m` and `col = mid % m`, compare `mat[row][col]` with `target`, and narrow `[low, high]` accordingly.",
        eliminatedWork:
          "Eliminates half of the entire matrix on every probe instead of scanning cell-by-cell.",
        techniqueUsed: "Coordinate-Mapped 1D Binary Search on Globally Sorted 2D Grid",
        whyItWorks:
          "For column count `m`, flat row-major index `idx = row * m + col` is a bijection between `[0, n * m - 1]` and `[0..n-1] x [0..m-1]` that preserves global ascending order.",
        comparisonWithBruteForce:
          "Improves `O(n * m)` time to `O(log(n * m))` with zero auxiliary space (`O(1)`).",
      },
      visual: {
        title: "Virtual 1D Binary Search on 3x4 Matrix, target = 8",
        caption: "Flat range [0..11] maps mid -> (mid / 4, mid % 4) directly.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [0..11]",
              statusNote: "mid = 5 -> (5/4, 5%4) = (1, 1) -> mat[1][1] = 6 < 8 -> low = 6",
              cells: [
                { label: "mid=5", highlight: "warn" },
                { label: "(1,1)=6", highlight: "dim" },
                { label: "low=6", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 2: [6..11]",
              statusNote: "mid = 8 -> (8/4, 8%4) = (2, 0) -> mat[2][0] = 9 > 8 -> high = 7",
              cells: [
                { label: "mid=8", highlight: "warn" },
                { label: "(2,0)=9", highlight: "dim" },
                { label: "high=7", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 3: [6..7]",
              statusNote: "mid = 6 -> (1, 2) = 7 < 8 -> low = 7",
              cells: [
                { label: "mid=6", highlight: "warn" },
                { label: "(1,2)=7", highlight: "dim" },
                { label: "low=7", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 4: [7..7]",
              statusNote: "mid = 7 -> (7/4, 7%4) = (1, 3) -> mat[1][3] = 8 == target -> true",
              cells: [
                { label: "mid=7", highlight: "success" },
                { label: "(1,3)=8", highlight: "success" },
                { label: "return true", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "row = mid / m, col = mid % m", desc: "Uses column count m (never row count n) as divisor/modulo." },
          { label: "Flat Range [0 .. n*m - 1]", desc: "Avoids building an actual O(n*m) flattened array." },
        ],
        walkthroughSteps: [
          "Set low = 0, high = 3 * 4 - 1 = 11.",
          "Probe mid = 5 -> (1, 1) = 6 < 8 -> low = 6; probe mid = 8 -> (2, 0) = 9 > 8 -> high = 7.",
          "Probe mid = 6 -> (1, 2) = 7 < 8 -> low = 7; probe mid = 7 -> (1, 3) = 8 == target -> return true.",
        ],
      },
      algorithm: {
        steps: [
          "If `n == 0` or `m == 0`, return `false`.",
          "Set `low = 0` and `high = n * m - 1`.",
          "While `low <= high`, compute `mid = low + (high - low) / 2`.",
          "Map `val = mat[mid / m][mid % m]`. If `val == target`, return `true`; if `val < target`, set `low = mid + 1`; else `high = mid - 1`.",
          "Return `false` if the window closes.",
        ],
        pseudocode: `function searchMatrix(mat, target):
    n = rows(mat), m = cols(mat)
    if n == 0 or m == 0: return false
    low = 0, high = n * m - 1
    while low <= high:
        mid = low + (high - low) / 2
        val = mat[mid / m][mid % m]
        if val == target:
            return true
        else if val < target:
            low = mid + 1
        else:
            high = mid - 1
    return false`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool searchMatrix(vector<vector<int>> &mat, int target) {
        int n = static_cast<int>(mat.size());
        if (n == 0) return false;
        int m = static_cast<int>(mat[0].size());
        if (m == 0) return false;

        long long low = 0;
        long long high = static_cast<long long>(n) * m - 1;

        // Treat the row-major matrix as a virtual sorted 1D array of size n * m
        while (low <= high) {
            long long mid = low + (high - low) / 2;
            int row = static_cast<int>(mid / m);
            int col = static_cast<int>(mid % m);
            int val = mat[row][col];

            if (val == target) {
                return true;
            } else if (val < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean searchMatrix(int[][] mat, int target) {
        int n = mat.length;
        if (n == 0) return false;
        int m = mat[0].length;
        if (m == 0) return false;

        long low = 0;
        long high = (long) n * m - 1;

        // Treat the row-major matrix as a virtual sorted 1D array of size n * m
        while (low <= high) {
            long mid = low + (high - low) / 2;
            int row = (int) (mid / m);
            int col = (int) (mid % m);
            int val = mat[row][col];

            if (val == target) {
                return true;
            } else if (val < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Computing `row = mid / m` and `col = mid % m` divides by column count `m`, not row count `n`.",
          "Using 64-bit `long long`/`long` for `high = n * m - 1` prevents overflow even on large matrices where `n * m` exceeds `2^31 - 1`.",
        ],
        equivalenceNote:
          "Both C++ and Java map flat binary search indices identically to `(mid / m, mid % m)`.",
      },
      complexity: {
        time: "O(log(n * m))",
        space: "O(1)",
        timeExplanation:
          "Single binary search over `n * m` virtual positions takes `O(log(n * m)) = O(log n + log m)` steps.",
        spaceExplanation:
          "Only scalar index variables are used—no 1D copy is allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested linear scan over all `n * m` cells",
          optimized: "Single flattened binary search using `mid / m` and `mid % m`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(n * m)`",
          optimized: "`O(log(n * m))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works on any matrix without sortedness preconditions",
          optimized: "Optimal single-pass logarithmic search with clean 1D logic",
        },
        {
          parameter: "Limitations",
          bruteForce: "Checks `O(n * m)` cells unnecessarily",
          optimized: "Requires `mat[r][0] > mat[r-1][m-1]` (fails on Matrix-II where rows overlap)",
        },
      ],
      preferableReason:
        "Virtual 1D binary search achieves the information-theoretic optimum `O(log(n * m))` time in `O(1)` memory.",
      tradeoffNote:
        "A two-step alternative first binary-searches the first column (or last column) to pick the single candidate row (`O(log n)`), then binary-searches inside that row (`O(log m)`), matching `O(log n + log m)` time while avoiding `n * m` multiplication.",
    },
    takeaways: {
      keyConcept:
        "A matrix whose row-major flattening is sorted maps directly to 1D binary search via `row = mid / cols` and `col = mid % cols`.",
      algorithmicPattern: "Virtual 1D Binary Search on Globally Sorted 2D Grid",
      commonMistakes: [
        "Dividing and taking modulo by `n` (rows) instead of `m` (columns) when unpacking `mid`.",
        "Multiplying `n * m` in 32-bit `int` on very large matrices without casting to 64-bit `long long`/`long`.",
      ],
      edgeCases: [
        "`1 x 1`, `1 x M`, and `N x 1` matrices (non-square dimensions catch `mid / n` bugs immediately).",
        "`target` strictly smaller than `mat[0][0]` or larger than `mat[n - 1][m - 1]`.",
      ],
      interviewTips: [
        "Contrast this problem (`mat[r][0] > mat[r-1][m-1]`) against Search in 2D Matrix II (`O(n + m)` staircase) where adjacent rows can overlap in value.",
        "Note that `mid / m` and `mid % m` can overflow only if `n * m` overflows—mention the 2-step binary search (`O(log n) + O(log m)`) as an overflow-free alternative.",
      ],
      relatedProblemIds: [
        "search-in-2d-matrix-ii",
        "find-row-with-maximum-1's",
        "matrix-median",
      ],
    },
  },

  {
    id: "search-in-2d-matrix-ii",
    sequenceNumber: 134,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--2d-arrays",
    topicTitle: "2D Arrays",
    title: "Search in 2D matrix - II",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/search-in-2d-matrix-ii",
      leetcodeUrl: "https://leetcode.com/problems/search-a-2d-matrix-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/search-in-a-row-and-column-wise-sorted-matrix",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x m` integer matrix `matrix` in which each row is sorted ascending left-to-right and each column is sorted ascending top-to-bottom (note that rows may overlap in value range), write an efficient algorithm to check whether `target` is present in `matrix`.",
      inputFormat:
        "A row-wise and column-wise sorted 2D integer matrix `matrix` of dimensions `n x m`, and an integer `target`.",
      outputFormat:
        "Return a boolean (`true` if `target` exists in `matrix`, otherwise `false`).",
      constraints: [
        "n == matrix.length",
        "m == matrix[i].length",
        "1 <= n, m <= 300",
        "-10^9 <= matrix[i][j], target <= 10^9",
        "Rows are sorted ascending; columns are sorted ascending",
      ],
      examples: [
        {
          input:
            "matrix = [ [1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30] ], target = 5",
          output: "true",
          explanation:
            "Target 5 is found at row 1, column 1.",
        },
        {
          input:
            "matrix = [ [1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30] ], target = 20",
          output: "false",
          explanation:
            "20 does not appear anywhere in the matrix.",
        },
        {
          input:
            "matrix = [ [1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30] ], target = 1",
          output: "true",
          explanation:
            "Target 1 resides at top-left cell (0, 0).",
        },
      ],
      starterSignatureNote:
        "C++: `bool searchMatrix(vector<vector<int>> &matrix, int target)` | Java: `public boolean searchMatrix(int[][] matrix, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Exhaustive 2D Nested Scan",
      intuition: {
        thinking:
          "Because adjacent rows can overlap in value (`matrix[1][0] = 2 < matrix[0][4] = 15`), flattened 1D binary search no longer applies. Scanning every cell sequentially guarantees correctness as a baseline.",
        coreIdea:
          "Traverse every cell `(i, j)` in row-major order and return `true` as soon as `matrix[i][j] == target`, or `false` if none matches.",
        whyItWorks:
          "Exhaustive inspection checks every valid coordinate regardless of overlapping row ranges.",
      },
      visual: {
        title: "Full Scan on 5x5 Row & Column Sorted Matrix, target = 5",
        caption: "Visits cells sequentially until reaching (1, 1) = 5.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r0", "r1", "r2", "r3", "r4"],
          colHeaders: ["c0", "c1", "c2", "c3", "c4"],
          cells: [
            [
              { value: "1", highlight: "dim" },
              { value: "4", highlight: "dim" },
              { value: "7", highlight: "dim" },
              { value: "11", highlight: "dim" },
              { value: "15", highlight: "dim" },
            ],
            [
              { value: "2", highlight: "dim" },
              { value: "5", highlight: "success" },
              { value: "8", highlight: "dim" },
              { value: "12", highlight: "dim" },
              { value: "19", highlight: "dim" },
            ],
            [
              { value: "3", highlight: "dim" },
              { value: "6", highlight: "dim" },
              { value: "9", highlight: "dim" },
              { value: "16", highlight: "dim" },
              { value: "22", highlight: "dim" },
            ],
            [
              { value: "10", highlight: "dim" },
              { value: "13", highlight: "dim" },
              { value: "14", highlight: "dim" },
              { value: "17", highlight: "dim" },
              { value: "24", highlight: "dim" },
            ],
            [
              { value: "18", highlight: "dim" },
              { value: "21", highlight: "dim" },
              { value: "23", highlight: "dim" },
              { value: "26", highlight: "dim" },
              { value: "30", highlight: "dim" },
            ],
          ],
          footnote: "Row 1 begins with 2 < Row 0 end 15, so flat 1D binary search is invalid here.",
        },
        components: [
          { label: "Row-Major Sweep", desc: "Checks all 5 entries in Row 0 before moving to Row 1." },
          { label: "Worst-Case Cost", desc: "Checks all n * m cells when target is absent (e.g. target = 20)." },
        ],
        walkthroughSteps: [
          "Scan all 5 columns of Row 0: [1, 4, 7, 11, 15].",
          "Move to Row 1: check 2, then match 5 at (1, 1).",
          "Return true.",
        ],
      },
      algorithm: {
        steps: [
          "Iterate `row` from `0` to `n - 1`.",
          "Iterate `col` from `0` to `m - 1`.",
          "If `matrix[row][col] == target`, return `true`.",
          "Return `false` after exhausting all cells.",
        ],
        pseudocode: `function searchMatrixBrute(matrix, target):
    for row = 0 to rows(matrix) - 1:
        for col = 0 to cols(matrix) - 1:
            if matrix[row][col] == target:
                return true
    return false`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool searchMatrix(vector<vector<int>> &matrix, int target) {
        int n = static_cast<int>(matrix.size());
        if (n == 0) return false;
        int m = static_cast<int>(matrix[0].size());

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < m; ++j) {
                if (matrix[i][j] == target) return true;
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int n = matrix.length;
        if (n == 0) return false;
        int m = matrix[0].length;

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                if (matrix[i][j] == target) return true;
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Checks `n == 0` before accessing `matrix[0].length`.",
          "Simple baseline that ignores row and column ordering.",
        ],
        equivalenceNote:
          "Both C++ and Java sweep all rows and columns identically until `target` is found or exhausted.",
      },
      complexity: {
        time: "O(n * m)",
        space: "O(1)",
        timeExplanation:
          "Visits up to all `n * m` elements in the matrix.",
        spaceExplanation:
          "Uses only constant index variables.",
      },
    },
    optimized: {
      label: "Top-Right Corner Staircase Elimination",
      intuition: {
        thinking:
          "Look at the four corners of the matrix: top-left `(0, 0)` has both right and down neighbors larger (ambiguous when `target` is larger), and bottom-right `(n - 1, m - 1)` has both left and up neighbors smaller. By contrast, top-right `(0, m - 1)` is the LARGEST element in row `0` and the SMALLEST element in column `m - 1`!",
        bruteForceBottleneck:
          "Scanning `n * m` cells ignores the two orthogonal sorted directions available at every cell.",
        coreIdea:
          "Start at top-right `(row = 0, col = m - 1)`. While inside the matrix (`row < n && col >= 0`): if `matrix[row][col] == target`, return `true`; if `matrix[row][col] > target`, eliminate the entire column `col` (`col--`); if `matrix[row][col] < target`, eliminate the entire row `row` (`row++`).",
        eliminatedWork:
          "Every single comparison discards either a whole remaining row or a whole remaining column, capping total comparisons at `n + m`.",
        techniqueUsed: "Staircase Elimination from Saddle Corner (Top-Right / Bottom-Left)",
        whyItWorks:
          "At `(row, col)`: everything to the left in `row` is `<= matrix[row][col]`, and everything below in `col` is `>= matrix[row][col]`. Hence `matrix[row][col] > target` guarantees `target` cannot lie anywhere downward in `col`, and `matrix[row][col] < target` guarantees `target` cannot lie anywhere leftward in `row`.",
        comparisonWithBruteForce:
          "Reduces `O(n * m)` time down to `O(n + m)` while keeping `O(1)` space.",
      },
      visual: {
        title: "Top-Right Staircase Search on 5x5 Matrix, target = 5",
        caption: "Starts at (0, 4) = 15 and eliminates columns/rows monotonically down to (1, 1) = 5.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Step 1: (0, 4) = 15",
              statusNote: "15 > 5 -> target cannot be in col 4 -> col--",
              cells: [
                { label: "(0,4)=15", highlight: "warn" },
                { label: "col=3", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Step 2: (0, 3) = 11",
              statusNote: "11 > 5 -> target cannot be in col 3 -> col--",
              cells: [
                { label: "(0,3)=11", highlight: "warn" },
                { label: "col=2", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Step 3: (0, 2) = 7",
              statusNote: "7 > 5 -> target cannot be in col 2 -> col--",
              cells: [
                { label: "(0,2)=7", highlight: "warn" },
                { label: "col=1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Step 4: (0, 1) = 4",
              statusNote: "4 < 5 -> target cannot be left in row 0 -> row++",
              cells: [
                { label: "(0,1)=4", highlight: "warn" },
                { label: "row=1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Step 5: (1, 1) = 5",
              statusNote: "5 == 5 -> match found -> return true",
              cells: [
                { label: "(1,1)=5", highlight: "success" },
                { label: "return true", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Start Corner (0, m - 1)", desc: "Minimum of last column and maximum of first row." },
          { label: "Monotonic Step (row++ / col--)", desc: "Each pointer moves in only one direction across the entire search." },
        ],
        walkthroughSteps: [
          "Begin at (0, 4) = 15: since 15 > 5, move left across (0, 3)=11 and (0, 2)=7 to (0, 1)=4.",
          "At (0, 1) = 4 < 5, discard the remainder of row 0 by moving down to (1, 1).",
          "At (1, 1), value equals 5 -> immediately return true in 5 steps.",
        ],
      },
      algorithm: {
        steps: [
          "If `n == 0` or `m == 0`, return `false`.",
          "Initialize `row = 0`, `col = m - 1`.",
          "While `row < n && col >= 0`:",
          "If `matrix[row][col] == target`, return `true`; if `matrix[row][col] > target`, decrement `col`; else increment `row`.",
          "Return `false` if the cursor exits the grid.",
        ],
        pseudocode: `function searchMatrix(matrix, target):
    n = rows(matrix), m = cols(matrix)
    if n == 0 or m == 0: return false
    row = 0, col = m - 1
    while row < n and col >= 0:
        if matrix[row][col] == target:
            return true
        else if matrix[row][col] > target:
            col -= 1
        else:
            row += 1
    return false`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool searchMatrix(vector<vector<int>> &matrix, int target) {
        int n = static_cast<int>(matrix.size());
        if (n == 0) return false;
        int m = static_cast<int>(matrix[0].size());
        if (m == 0) return false;

        int row = 0;
        int col = m - 1;

        // Top-right staircase: eliminate a column when > target, a row when < target
        while (row < n && col >= 0) {
            if (matrix[row][col] == target) {
                return true;
            } else if (matrix[row][col] > target) {
                col--;
            } else {
                row++;
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int n = matrix.length;
        if (n == 0) return false;
        int m = matrix[0].length;
        if (m == 0) return false;

        int row = 0;
        int col = m - 1;

        // Top-right staircase: eliminate a column when > target, a row when < target
        while (row < n && col >= 0) {
            if (matrix[row][col] == target) {
                return true;
            } else if (matrix[row][col] > target) {
                col--;
            } else {
                row++;
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Starting from bottom-left `(n - 1, 0)` is completely symmetric (`< target` moves right `col++`, `> target` moves up `row--`).",
          "No overflow can occur in comparisons because `matrix[row][col]` and `target` are compared directly.",
        ],
        equivalenceNote:
          "Both C++ and Java follow the exact same `(0, m - 1)` staircase path.",
      },
      complexity: {
        time: "O(n + m)",
        space: "O(1)",
        timeExplanation:
          "`row` increments at most `n` times and `col` decrements at most `m` times, bounding loop iterations by `n + m`.",
        spaceExplanation:
          "Uses only two scalar coordinates (`row`, `col`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested traversal checking every `(i, j)` cell",
          optimized: "Staircase search starting from top-right `(0, m - 1)`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(n * m)`",
          optimized: "`O(n + m)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works on unsorted matrices",
          optimized: "Linear in grid perimeter (`n + m`), zero binary-search overhead",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic `O(n * m)` on square matrices",
          optimized: "Requires both row-wise and column-wise ascending order",
        },
      ],
      preferableReason:
        "Top-right staircase elimination achieves optimal linear perimeter time `O(n + m)` in `O(1)` memory for square and balanced matrices.",
      tradeoffNote:
        "An intermediate row-wise binary search takes `O(n * log m)` time (`O(1)` space); if `n << m` (e.g., 5 rows of 10^6 columns), `O(n log m)` outperforms `O(n + m)`!",
    },
    takeaways: {
      keyConcept:
        "Start at a corner where one axis increases and the other decreases—`(0, m - 1)` or `(n - 1, 0)`—so each comparison cleanly prunes one whole row or column.",
      algorithmicPattern: "Saddle-Corner Staircase Search",
      commonMistakes: [
        "Applying flattened 1D binary search from Matrix-I, which fails whenever row `i + 1` starts smaller than the end of row `i`.",
        "Starting at top-left `(0, 0)` or bottom-right `(n - 1, m - 1)`, where both directions move toward larger (or smaller) values and prevent deterministic pruning.",
      ],
      edgeCases: [
        "Targets located at the four corners `(0, 0)`, `(0, m-1)`, `(n-1, 0)`, `(n-1, m-1)`.",
        "`1 x 1`, `1 x M`, and `N x 1` grids as well as negative values (`-10^9`).",
      ],
      interviewTips: [
        "Explicitly prove why `(0, m - 1)` and `(n - 1, 0)` work while `(0, 0)` and `(n - 1, m - 1)` do not.",
        "Compare `O(n + m)` staircase vs `O(n log m)` row binary search vs `O(log(n * m))` in Matrix-I.",
      ],
      relatedProblemIds: [
        "search-in-a-2d-matrix",
        "find-row-with-maximum-1's",
        "find-peak-element-ii",
      ],
    },
  },

  {
    id: "find-peak-element-ii",
    sequenceNumber: 135,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--2d-arrays",
    topicTitle: "2D Arrays",
    title: "Find Peak Element - II",
    difficulty: "Core",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/find-peak-element-ii",
      leetcodeUrl: "https://leetcode.com/problems/find-a-peak-element-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/find-peak-element-2d-matrix",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x m` integer matrix `mat` in which no two orthogonally adjacent cells have equal values, return the `[row, col]` coordinates of any 2D peak element—a cell strictly greater than all of its existing top, bottom, left, and right neighbors (treating cells outside the matrix boundary as `-1`).",
      inputFormat:
        "A 2D integer array `mat` of size `n x m` with no two adjacent cells equal.",
      outputFormat:
        "Return a 2-element integer array `[row, col]` pointing to any valid 2D peak cell.",
      constraints: [
        "n == mat.length",
        "m == mat[i].length",
        "1 <= m, n <= 500",
        "1 <= mat[i][j] <= 10^5",
        "No two adjacent cells are equal",
      ],
      examples: [
        {
          input: "mat = [[10, 20, 15], [21, 30, 14], [7, 16, 32]]",
          output: "[1, 1]",
          explanation:
            "mat[1][1] = 30 is strictly larger than all four neighbors (20, 16, 21, 14). Note [2, 2] (value 32) is also a valid 2D peak.",
        },
        {
          input: "mat = [[10, 7], [11, 17]]",
          output: "[1, 1]",
          explanation:
            "mat[1][1] = 17 exceeds left neighbor 11, top neighbor 7, and outer -1 perimeter cells.",
        },
        {
          input: "mat = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]",
          output: "[2, 2]",
          explanation:
            "mat[2][2] = 9 is greater than 6 (up), 8 (left), and outer -1 boundaries.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> findPeakGrid(vector<vector<int>>& mat)` | Java: `public int[] findPeakGrid(int[][] mat)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Exhaustive Four-Neighbor Verification",
      intuition: {
        thinking:
          "The global maximum element in any finite matrix is always a 2D peak, and checking every cell against its 4 orthogonal neighbors directly finds the first valid peak.",
        coreIdea:
          "Iterate over every `(i, j)` in `mat`, compare `mat[i][j]` against its up, down, left, and right in-bounds neighbors, and return `{i, j}` as soon as all four checks pass.",
        whyItWorks:
          "Every matrix has at least one 2D peak (for instance, its maximum element), so scanning all cells is guaranteed to locate a valid peak.",
      },
      visual: {
        title: "4-Neighbor Inspection on [[10, 20, 15], [21, 30, 14], [7, 16, 32]]",
        caption: "Cell (1, 1) = 30 passes strict > against 20 (up), 16 (down), 21 (left), 14 (right).",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r0", "r1", "r2"],
          colHeaders: ["c0", "c1", "c2"],
          cells: [
            [
              { value: "10", highlight: "dim" },
              { value: "20", highlight: "accent" },
              { value: "15", highlight: "dim" },
            ],
            [
              { value: "21", highlight: "accent" },
              { value: "30", highlight: "success" },
              { value: "14", highlight: "accent" },
            ],
            [
              { value: "7", highlight: "dim" },
              { value: "16", highlight: "accent" },
              { value: "32", highlight: "dim" },
            ],
          ],
          footnote: "First cell strictly greater than all existing neighbors is [1, 1].",
        },
        components: [
          { label: "4-Neighbor Check", desc: "Out-of-bounds sides automatically count as satisfied (perimeter -1)." },
          { label: "Early Peak Exit", desc: "Returns immediately on the first cell passing all 4 comparisons." },
        ],
        walkthroughSteps: [
          "Row 0 cells (10, 20, 15) each have a larger neighbor (21, 30, 20).",
          "At (1, 0)=21, right neighbor 30 is larger; next at (1, 1)=30, all 4 neighbors (20, 16, 21, 14) are smaller.",
          "Immediately return [1, 1].",
        ],
      },
      algorithm: {
        steps: [
          "Traverse `i = 0 .. n - 1` and `j = 0 .. m - 1`.",
          "Check `up` (`i == 0` or `mat[i][j] > mat[i-1][j]`), `down` (`i == n-1` or `mat[i][j] > mat[i+1][j]`), `left`, and `right`.",
          "Return `[i, j]` on the first cell where all four conditions hold.",
        ],
        pseudocode: `function findPeakGridBrute(mat):
    n = rows(mat), m = cols(mat)
    for i = 0 to n - 1:
        for j = 0 to m - 1:
            upOk = (i == 0) or (mat[i][j] > mat[i - 1][j])
            downOk = (i == n - 1) or (mat[i][j] > mat[i + 1][j])
            leftOk = (j == 0) or (mat[i][j] > mat[i][j - 1])
            rightOk = (j == m - 1) or (mat[i][j] > mat[i][j + 1])
            if upOk and downOk and leftOk and rightOk:
                return [i, j]
    return [-1, -1]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> findPeakGrid(vector<vector<int>>& mat) {
        int n = static_cast<int>(mat.size());
        int m = static_cast<int>(mat[0].size());

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < m; ++j) {
                bool upOk = (i == 0) || (mat[i][j] > mat[i - 1][j]);
                bool downOk = (i == n - 1) || (mat[i][j] > mat[i + 1][j]);
                bool leftOk = (j == 0) || (mat[i][j] > mat[i][j - 1]);
                bool rightOk = (j == m - 1) || (mat[i][j] > mat[i][j + 1]);
                if (upOk && downOk && leftOk && rightOk) {
                    return {i, j};
                }
            }
        }
        return {-1, -1};
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] findPeakGrid(int[][] mat) {
        int n = mat.length;
        int m = mat[0].length;

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                boolean upOk = (i == 0) || (mat[i][j] > mat[i - 1][j]);
                boolean downOk = (i == n - 1) || (mat[i][j] > mat[i + 1][j]);
                boolean leftOk = (j == 0) || (mat[i][j] > mat[i][j - 1]);
                boolean rightOk = (j == m - 1) || (mat[i][j] > mat[i][j + 1]);
                if (upOk && downOk && leftOk && rightOk) {
                    return new int[]{i, j};
                }
            }
        }
        return new int[]{-1, -1};
    }
}`,
        lineByLineNotes: [
          "Explicit boundary checks (`i == 0`, etc.) avoid relying on `-1` sentinel values if negative entries ever appeared.",
          "Wait-free early return exits on the first valid peak encountered.",
        ],
        equivalenceNote:
          "Both C++ and Java check all 4 orthogonal neighbors with identical boundary guards.",
      },
      complexity: {
        time: "O(n * m)",
        space: "O(1)",
        timeExplanation:
          "Worst case scans every `(i, j)` cell and performs 4 constant-time neighbor comparisons.",
        spaceExplanation:
          "Only constant scalar loop variables are used.",
      },
    },
    optimized: {
      label: "Binary Search Across Columns Using Column Maximum",
      intuition: {
        thinking:
          "In 1D Peak Element, checking a middle index lets us walk uphill into a half guaranteed to contain a peak. Extending that idea to 2D: if we examine the GLOBAL maximum cell `(maxRow, mid)` of middle column `mid`, it is automatically greater than its top and bottom neighbors! Now we only need to compare horizontally with left and right.",
        bruteForceBottleneck:
          "Checking every cell visits all `m` columns in `O(n * m)` time.",
        coreIdea:
          "Binary search over column range `[0, m - 1]`. For middle column `mid`, scan its `n` rows to find `maxRow = argmax_r mat[r][mid]`. Compare `mat[maxRow][mid]` with `left` (`mat[maxRow][mid - 1]`) and `right` (`mat[maxRow][mid + 1]`). If larger than both, return `{maxRow, mid}`; if smaller than `left`, search left (`high = mid - 1`); otherwise search right (`low = mid + 1`).",
        eliminatedWork:
          "Discards half of all remaining columns at every step, reducing inspected columns from `m` to `log2(m)`.",
        techniqueUsed: "Divide-and-Conquer Column Binary Search via Column Maxima",
        whyItWorks:
          "Suppose `mat[maxRow][mid] < mat[maxRow][mid - 1]`. Starting an uphill walk at `(maxRow, mid - 1)` can NEVER cross column `mid` because every entry in column `mid` is `<= mat[maxRow][mid] < mat[maxRow][mid - 1]`. Since any uphill walk in a finite grid must terminate at a peak, the left half `[low .. mid - 1]` is mathematically guaranteed to contain a valid 2D peak!",
        comparisonWithBruteForce:
          "Improves `O(n * m)` time to `O(n * log m)` while remaining `O(1)` in space.",
      },
      visual: {
        title: "Column Binary Search on [[10, 20, 15], [21, 30, 14], [7, 16, 32]]",
        caption: "Mid column 1 finds vertical peak (1, 1) = 30, which also beats left=21 and right=14.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: cols [0..2], mid = 1",
              statusNote: "Col 1 values = [20, 30, 16] -> column max at row 1 (val = 30)",
              cells: [
                { label: "midCol=1", highlight: "accent" },
                { label: "maxRow=1", highlight: "success" },
                { label: "val=30", highlight: "success" },
              ],
            },
            {
              stepTitle: "Horizontal Check at (1, 1)",
              statusNote: "left = mat[1][0] = 21 < 30, right = mat[1][2] = 14 < 30 -> peak confirmed!",
              cells: [
                { label: "L=21", highlight: "dim" },
                { label: "cur=30", highlight: "success" },
                { label: "R=14", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Result",
              statusNote: "Vertical neighbors (20, 16) < 30 by column max, horizontal (21, 14) < 30 -> return [1, 1]",
              cells: [
                { label: "return [1, 1]", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Column Max Row (maxRow)", desc: "Automatically guarantees mat[maxRow][mid] > top and bottom neighbors." },
          { label: "Horizontal Slope Decision", desc: "Moves left if left > cur, right if right > cur, guaranteeing a peak in the chosen half." },
        ],
        walkthroughSteps: [
          "Set low = 0, high = 2, giving mid = 1.",
          "Scan column 1 ([20, 30, 16]) to locate maxRow = 1 (value 30).",
          "Compare 30 against left = 21 and right = 14; since 30 > 21 and 30 > 14, immediately return [1, 1].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize column search bounds `low = 0`, `high = m - 1`.",
          "While `low <= high`, pick `mid = low + (high - low) / 2`.",
          "Find `maxRow` maximizing `mat[r][mid]` over `0 <= r < n`.",
          "Check `gtLeft = (mid == 0) || (mat[maxRow][mid] > mat[maxRow][mid - 1])` and `gtRight = (mid == m - 1) || (mat[maxRow][mid] > mat[maxRow][mid + 1])`.",
          "If both hold, return `[maxRow, mid]`; if `!gtLeft`, set `high = mid - 1`; else set `low = mid + 1`.",
        ],
        pseudocode: `function findPeakGrid(mat):
    n = rows(mat), m = cols(mat)
    low = 0, high = m - 1
    while low <= high:
        mid = low + (high - low) / 2
        maxRow = argmax over r in [0..n-1] of mat[r][mid]
        gtLeft = (mid == 0) or (mat[maxRow][mid] > mat[maxRow][mid - 1])
        gtRight = (mid == m - 1) or (mat[maxRow][mid] > mat[maxRow][mid + 1])
        if gtLeft and gtRight:
            return [maxRow, mid]
        else if not gtLeft:
            high = mid - 1
        else:
            low = mid + 1
    return [-1, -1]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    int findMaxRowInCol(const vector<vector<int>>& mat, int col) {
        int n = static_cast<int>(mat.size());
        int maxRow = 0;
        for (int r = 1; r < n; ++r) {
            if (mat[r][col] > mat[maxRow][col]) {
                maxRow = r;
            }
        }
        return maxRow;
    }

public:
    vector<int> findPeakGrid(vector<vector<int>>& mat) {
        int m = static_cast<int>(mat[0].size());
        int low = 0, high = m - 1;

        // Binary search on columns; vertical peak condition holds via column maximum
        while (low <= high) {
            int mid = low + (high - low) / 2;
            int maxRow = findMaxRowInCol(mat, mid);

            bool gtLeft = (mid == 0) || (mat[maxRow][mid] > mat[maxRow][mid - 1]);
            bool gtRight = (mid == m - 1) || (mat[maxRow][mid] > mat[maxRow][mid + 1]);

            if (gtLeft && gtRight) {
                return {maxRow, mid};
            } else if (!gtLeft) {
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return {-1, -1};
    }
};`,
        java: `import java.util.*;

class Solution {
    private int findMaxRowInCol(int[][] mat, int col) {
        int n = mat.length;
        int maxRow = 0;
        for (int r = 1; r < n; r++) {
            if (mat[r][col] > mat[maxRow][col]) {
                maxRow = r;
            }
        }
        return maxRow;
    }

    public int[] findPeakGrid(int[][] mat) {
        int m = mat[0].length;
        int low = 0, high = m - 1;

        // Binary search on columns; vertical peak condition holds via column maximum
        while (low <= high) {
            int mid = low + (high - low) / 2;
            int maxRow = findMaxRowInCol(mat, mid);

            boolean gtLeft = (mid == 0) || (mat[maxRow][mid] > mat[maxRow][mid - 1]);
            boolean gtRight = (mid == m - 1) || (mat[maxRow][mid] > mat[maxRow][mid + 1]);

            if (gtLeft && gtRight) {
                return new int[]{maxRow, mid};
            } else if (!gtLeft) {
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return new int[]{-1, -1};
    }
}`,
        lineByLineNotes: [
          "Because no two adjacent cells are equal, `mat[maxRow][mid]` is strictly greater than `mat[maxRow - 1][mid]` and `mat[maxRow + 1][mid]` whenever in bounds.",
          "Using boolean boundary guards (`mid == 0`, `mid == m - 1`) handles arbitrary integer ranges safely without sentinel collisions.",
        ],
        equivalenceNote:
          "Both C++ and Java binary search over columns `[0, m - 1]` using the column-maximum row index.",
      },
      complexity: {
        time: "O(n * log m)",
        space: "O(1)",
        timeExplanation:
          "Each of the `O(log m)` binary search iterations performs an `O(n)` scan of one column.",
        spaceExplanation:
          "Uses only constant scalar index variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Check all 4 neighbors across every `(i, j)` cell",
          optimized: "Binary search on columns using column-maximum element",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(n * m)`",
          optimized: "`O(n * log m)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial nested check; finds first peak in row-major order",
          optimized: "Avoids visiting most columns; scales smoothly when `m` is large",
        },
        {
          parameter: "Limitations",
          bruteForce: "Scans up to all `n * m` elements",
          optimized: "Slower than `O(m log n)` if `n >> m` unless you binary-search rows instead",
        },
      ],
      preferableReason:
        "Column binary search via column maxima cuts time from `O(n * m)` to `O(n * log m)` with `O(1)` auxiliary space.",
      tradeoffNote:
        "If the grid has many more rows than columns (`n >> m`), binary searching along rows and finding each middle row's maximum gives `O(m * log n)` time, achieving `O(min(n, m) * log(max(n, m)))` overall.",
    },
    takeaways: {
      keyConcept:
        "Selecting the maximum element of the middle column eliminates vertical violations automatically and isolates a barrier that traps an uphill walk in one horizontal half.",
      algorithmicPattern: "2D Divide-and-Conquer Binary Search via Barrier Maxima",
      commonMistakes: [
        "Picking the middle element `mat[n/2][mid]` instead of the column maximum `mat[maxRow][mid]`, which gives no guarantee against vertical barriers when moving left or right.",
        "Using `>=` instead of `>` for horizontal peak checks or forgetting boundary checks at `mid == 0` / `mid == m - 1`.",
      ],
      edgeCases: [
        "`1 x 1` matrix (`[[5]]` -> `[0, 0]`), `1 x M` row matrix, and `N x 1` column matrix.",
        "Strictly increasing grid where the unique peak sits at `[n - 1, m - 1]`.",
      ],
      interviewTips: [
        "Explain the barrier invariant clearly: why an uphill path starting at `mat[maxRow][mid - 1]` can never cross back through column `mid`.",
        "Mention flipping rows/columns when `n > m` to get `O(min(n, m) * log(max(n, m)))` time.",
      ],
      relatedProblemIds: [
        "find-peak-element",
        "search-in-2d-matrix-ii",
        "matrix-median",
      ],
    },
  },

  {
    id: "matrix-median",
    sequenceNumber: 136,
    moduleOrder: 5,
    moduleSlug: "binary-search",
    moduleTitle: "Binary Search",
    topicId: "binary-search--2d-arrays",
    topicTitle: "2D Arrays",
    title: "Matrix Median",
    difficulty: "Pro",
    topicTags: ["Binary Search", "Arrays"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/matrix-median",
      leetcodeUrl:
        "https://leetcode.com/problems/median-of-a-row-wise-sorted-matrix/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/median-of-a-row-wise-sorted-matrix",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an `N x M` integer matrix `matrix` where every individual row is sorted in non-decreasing order and `N * M` is guaranteed to be odd, find and return the overall median of all `N * M` elements in the matrix.",
      inputFormat:
        "A row-wise sorted 2D integer array `matrix` of dimensions `N x M` (`N * M` is odd).",
      outputFormat:
        "Return a single integer equal to the median (middle element at 0-based sorted rank `(N * M) / 2`).",
      constraints: [
        "N == matrix.length",
        "M == matrix[0].length",
        "1 <= N, M <= 10^5",
        "1 <= N * M <= 10^6",
        "1 <= matrix[i][j] <= 10^9",
        "N * M is odd",
      ],
      examples: [
        {
          input: "matrix = [ [1, 4, 9], [2, 5, 6], [3, 7, 8] ]",
          output: "5",
          explanation:
            "Sorted sequence of all 9 elements is [1, 2, 3, 4, 5, 6, 7, 8, 9]; the middle element at index 4 is 5.",
        },
        {
          input: "matrix = [ [1, 3, 8], [2, 3, 4], [1, 2, 5] ]",
          output: "3",
          explanation:
            "Sorted sequence is [1, 1, 2, 2, 3, 3, 4, 5, 8]; the 5th element (index 4) is 3.",
        },
        {
          input: "matrix = [ [1, 4, 15], [2, 5, 6], [3, 8, 11] ]",
          output: "5",
          explanation:
            "Sorted sequence is [1, 2, 3, 4, 5, 6, 8, 11, 15]; the middle value is 5.",
        },
      ],
      starterSignatureNote:
        "C++: `int findMedian(vector<vector<int>>&matrix)` | Java: `public int findMedian(int[][] matrix)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Flatten Matrix into 1D Array + Full Sort",
      intuition: {
        thinking:
          "Collecting all `N * M` matrix elements into one 1D buffer and sorting it gives direct access to the exact middle element at index `(N * M) / 2`.",
        coreIdea:
          "Copy every element of `matrix` into a 1D list `flat` of length `N * M`, sort `flat` in ascending order, and return `flat[(N * M) / 2]`.",
        whyItWorks:
          "Because `N * M` is odd, sorting places exactly `(N * M) / 2` elements on each side of index `(N * M) / 2`.",
      },
      visual: {
        title: "Flatten and Sort on matrix = [[1, 4, 9], [2, 5, 6], [3, 7, 8]]",
        caption: "Flattens 3x3 matrix into 9 sorted numbers and picks index 9 / 2 = 4.",
        spec: {
          kind: "memory-array",
          bracket: { from: 4, to: 4, label: "Middle index (9 / 2) = 4 -> value 5" },
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "2", highlight: "dim" },
            { index: "2", value: "3", highlight: "dim" },
            { index: "3", value: "4", highlight: "dim" },
            { index: "4", value: "5", highlight: "success" },
            { index: "5", value: "6", highlight: "dim" },
            { index: "6", value: "7", highlight: "dim" },
            { index: "7", value: "8", highlight: "dim" },
            { index: "8", value: "9", highlight: "dim" },
          ],
          pointers: [
            { label: "median (idx 4)", cellIndex: 4, color: "success" },
          ],
        },
        components: [
          { label: "Flattened Array [0..N*M-1]", desc: "Allocates O(N * M) extra memory to hold every entry." },
          { label: "Middle Index (N*M)/2", desc: "Direct lookup after O(N*M log(N*M)) sorting." },
        ],
        walkthroughSteps: [
          "Push all 9 matrix values into a 1D buffer: [1, 4, 9, 2, 5, 6, 3, 7, 8].",
          "Sort the buffer to obtain [1, 2, 3, 4, 5, 6, 7, 8, 9].",
          "Read index 9 / 2 = 4, returning 5.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate a 1D buffer `flat` of size `N * M`.",
          "Copy all elements `matrix[i][j]` into `flat`.",
          "Sort `flat` in non-decreasing order.",
          "Return `flat[(N * M) / 2]`.",
        ],
        pseudocode: `function findMedianBrute(matrix):
    flat = []
    for row in matrix:
        for val in row:
            flat.append(val)
    sort(flat)
    return flat[len(flat) / 2]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findMedian(vector<vector<int>>&matrix) {
        int n = static_cast<int>(matrix.size());
        int m = static_cast<int>(matrix[0].size());
        vector<int> flat;
        flat.reserve(static_cast<size_t>(n) * m);

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < m; ++j) {
                flat.push_back(matrix[i][j]);
            }
        }
        sort(flat.begin(), flat.end());
        return flat[(n * m) / 2];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findMedian(int[][] matrix) {
        int n = matrix.length;
        int m = matrix[0].length;
        int[] flat = new int[n * m];

        int idx = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                flat[idx++] = matrix[i][j];
            }
        }
        Arrays.sort(flat);
        return flat[(n * m) / 2];
    }
}`,
        lineByLineNotes: [
          "Reserving `n * m` elements avoids repeated heap growth while flattening.",
          "Does not utilize the fact that each row is already sorted.",
        ],
        equivalenceNote:
          "Both C++ and Java flatten, sort, and index `(n * m) / 2` identically.",
      },
      complexity: {
        time: "O(N * M * log(N * M))",
        space: "O(N * M)",
        timeExplanation:
          "Sorting all `N * M` flattened integers dominates the `O(N * M)` copy.",
        spaceExplanation:
          "Allocates an auxiliary array storing all `N * M` elements.",
      },
    },
    optimized: {
      label: "Value-Space Binary Search + Per-Row Upper Bound Counting",
      intuition: {
        thinking:
          "The median of an odd-sized multiset of length `N * M` is the smallest integer `x` such that strictly MORE than `req = (N * M) / 2` elements in the matrix are `<= x`. Because every row is sorted, counting how many elements in row `i` are `<= x` takes only `O(log M)` via `upperBound`!",
        bruteForceBottleneck:
          "Flattening and sorting requires `O(N * M)` auxiliary memory and `O(N * M log(N * M))` work even though rows are already sorted.",
        coreIdea:
          "Find global range `low = min(matrix[i][0])` and `high = max(matrix[i][M - 1])`. Binary search `mid` in `[low, high]`: sum `upperBound(matrix[i], mid)` across all `N` rows to get `cnt <= mid`. If `cnt <= req` (`req = (N * M) / 2`), raise `low = mid + 1`; otherwise shrink `high = mid - 1`. Return `low`.",
        eliminatedWork:
          "Avoids `O(N * M)` flattening memory and scans `N` rows in `O(N log M)` per value guess instead of sorting `N * M` elements.",
        techniqueUsed: "Binary Search on Value Space with Row-Wise Upper Bound",
        whyItWorks:
          "When `while (low <= high)` finishes, `low` is the exact smallest integer `v` whose count of matrix entries `<= v` exceeds `(N * M) / 2`. That smallest `v` MUST exist in the matrix (otherwise `v - 1` would have the exact same count `> req`, contradicting minimality) and accurately handles duplicate values.",
        comparisonWithBruteForce:
          "Eliminates `O(N * M)` auxiliary memory (`O(1)` space) and runs in `O(N * log M * log(maxVal - minVal))` time.",
      },
      visual: {
        title: "Value-Space Binary Search on [[1, 4, 9], [2, 5, 6], [3, 7, 8]]",
        caption: "Range [min=1 .. max=9], req = 9 / 2 = 4 (need smallest x with count(<= x) > 4).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: [1..9], mid = 5",
              statusNote: "counts <= 5 per row: [2, 2, 1] -> total = 5 > 4 -> high = 4",
              cells: [
                { label: "mid=5", highlight: "success" },
                { label: "cnt=5 (>4)", highlight: "success" },
                { label: "high=4", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 2: [1..4], mid = 2",
              statusNote: "counts <= 2 per row: [1, 1, 0] -> total = 2 <= 4 -> low = 3",
              cells: [
                { label: "mid=2", highlight: "warn" },
                { label: "cnt=2 (<=4)", highlight: "dim" },
                { label: "low=3", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 3: [3..4], mid = 3",
              statusNote: "counts <= 3 per row: [1, 1, 1] -> total = 3 <= 4 -> low = 4",
              cells: [
                { label: "mid=3", highlight: "warn" },
                { label: "cnt=3 (<=4)", highlight: "dim" },
                { label: "low=4", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Iter 4: [4..4], mid = 4",
              statusNote: "counts <= 4 per row: [2, 1, 1] -> total = 4 <= 4 -> low = 5 (> high=4) -> return 5",
              cells: [
                { label: "mid=4", highlight: "warn" },
                { label: "cnt=4 (<=4)", highlight: "dim" },
                { label: "ans=low=5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Value Range [minFirstCol .. maxLastCol]", desc: "Each row's minimum is at index 0 and maximum is at index M - 1." },
          { label: "countLessEqual(mid) > req", desc: "Strict '>' (not '>=') guarantees correctness even when the median repeats multiple times." },
        ],
        walkthroughSteps: [
          "Compute low = min(1, 2, 3) = 1, high = max(9, 6, 8) = 9, req = 9 / 2 = 4.",
          "Probe mid = 5 -> 5 elements <= 5 (> 4), so tighten high = 4.",
          "Probes mid = 2 (cnt=2), mid = 3 (cnt=3), mid = 4 (cnt=4) are all <= 4, pushing low to 5 where loop ends and returns 5.",
        ],
      },
      algorithm: {
        steps: [
          "Find `low = min(matrix[i][0])` and `high = max(matrix[i][M - 1])` across all `N` rows.",
          "Compute `req = (N * M) / 2`.",
          "While `low <= high`, let `mid = low + (high - low) / 2`.",
          "Sum `upperBound(matrix[i], mid)` across all rows `0 .. N - 1` to count elements `<= mid`.",
          "If `smallEqual <= req`, set `low = mid + 1`; else set `high = mid - 1`. Return `low`.",
        ],
        pseudocode: `function upperBound(row, x):
    low = 0, high = len(row) - 1, ans = len(row)
    while low <= high:
        mid = low + (high - low) / 2
        if row[mid] > x:
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ans

function findMedian(matrix):
    n = rows(matrix), m = cols(matrix)
    low = min(matrix[i][0] for all i)
    high = max(matrix[i][m - 1] for all i)
    req = (n * m) / 2
    while low <= high:
        mid = low + (high - low) / 2
        smallEqual = sum(upperBound(matrix[i], mid) for i in 0..n-1)
        if smallEqual <= req:
            low = mid + 1
        else:
            high = mid - 1
    return low`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
private:
    // Count how many elements in a sorted row are <= target (first index > target)
    int countLessEqual(const vector<int>& row, long long target) {
        int low = 0, high = static_cast<int>(row.size()) - 1;
        int ans = static_cast<int>(row.size());
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (row[mid] > target) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }

public:
    int findMedian(vector<vector<int>>&matrix) {
        int n = static_cast<int>(matrix.size());
        int m = static_cast<int>(matrix[0].size());

        long long low = LLONG_MAX;
        long long high = LLONG_MIN;
        for (int i = 0; i < n; ++i) {
            low = min(low, static_cast<long long>(matrix[i][0]));
            high = max(high, static_cast<long long>(matrix[i][m - 1]));
        }

        long long req = (static_cast<long long>(n) * m) / 2;

        // Find smallest value v such that count(element <= v) > (n * m) / 2
        while (low <= high) {
            long long mid = low + (high - low) / 2;
            long long smallEqual = 0;
            for (int i = 0; i < n; ++i) {
                smallEqual += countLessEqual(matrix[i], mid);
            }
            if (smallEqual <= req) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return static_cast<int>(low);
    }
};`,
        java: `import java.util.*;

class Solution {
    // Count how many elements in a sorted row are <= target (first index > target)
    private int countLessEqual(int[] row, long target) {
        int low = 0, high = row.length - 1;
        int ans = row.length;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (row[mid] > target) {
                ans = mid;
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }

    public int findMedian(int[][] matrix) {
        int n = matrix.length;
        int m = matrix[0].length;

        long low = Long.MAX_VALUE;
        long high = Long.MIN_VALUE;
        for (int i = 0; i < n; i++) {
            low = Math.min(low, matrix[i][0]);
            high = Math.max(high, matrix[i][m - 1]);
        }

        long req = ((long) n * m) / 2;

        // Find smallest value v such that count(element <= v) > (n * m) / 2
        while (low <= high) {
            long mid = low + (high - low) / 2;
            long smallEqual = 0;
            for (int i = 0; i < n; i++) {
                smallEqual += countLessEqual(matrix[i], mid);
            }
            if (smallEqual <= req) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return (int) low;
    }
}`,
        lineByLineNotes: [
          "Computing `low` and `high` exclusively from column `0` and column `m - 1` avoids scanning the whole matrix to bound the value range.",
          "Using 64-bit `long long`/`long` for `low`, `high`, and `mid` guards `high - low` against signed 32-bit overflow if negative values exist.",
        ],
        equivalenceNote:
          "Both C++ and Java use identical per-row upper-bound counting and value-space binary search.",
      },
      complexity: {
        time: "O(N * log(M) * log(maxVal - minVal))",
        space: "O(1)",
        timeExplanation:
          "Value-space search runs at most `log2(10^9) <= 30` steps; each step calls `O(log M)` `upperBound` across `N` rows.",
        spaceExplanation:
          "Only constant scalar bounds and accumulator variables are allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Flatten all `N * M` entries into 1D array and sort",
          optimized: "Value-space binary search with per-row `upperBound`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * M * log(N * M))`",
          optimized: "`O(N * log M * log(maxVal - minVal))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N * M)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even if rows were completely unsorted",
          optimized: "Uses zero extra memory and beats sorting dramatically when `M` is large",
        },
        {
          parameter: "Limitations",
          bruteForce: "Uses `O(N * M)` space (up to `10^6` elements) and ignores row sorting",
          optimized: "If `N = 10^5, M = 1`, `30 * N` passes can do more constant work than `O(N log N)` min-heap merge unless `M` is moderate",
        },
      ],
      preferableReason:
        "Binary search on value space cuts auxiliary memory from `O(N * M)` down to `O(1)` and exploits row-wise sortedness via `O(log M)` upper bounds.",
      tradeoffNote:
        "An `N`-way min-heap merge stops after `(N * M) / 2` pops in `O((N * M) log N)` time and `O(N)` space—never requiring `log(range)` dependence on value magnitude, though using `O(N)` heap space instead of `O(1)`.",
    },
    takeaways: {
      keyConcept:
        "When rows are individually sorted, you can binary search on the VALUE domain `[minVal, maxVal]` and count elements `<= mid` in `O(N * log M)` without sorting across rows.",
      algorithmicPattern: "Binary Search on Value Space + Upper Bound Counting",
      commonMistakes: [
        "Using `lowerBound` (`< mid`) instead of `upperBound` (`<= mid`), which fails whenever the median appears multiple times in the matrix.",
        "Thinking `low` could end on a value not in the matrix—since `low` is the smallest integer with `count(<= low) > (N*M)/2`, `low` must be present in the matrix.",
      ],
      edgeCases: [
        "`1 x 1` matrix (`[[42]]` -> `42`), `1 x M` single row, and `N x 1` single column (with odd `N` or `M`).",
        "All elements equal (`[[3, 3, 3], [3, 3, 3], [3, 3, 3]]` -> `3`) or heavy duplicates around the median.",
      ],
      interviewTips: [
        "Walk through Example 2 (`[[1,3,8],[2,3,4],[1,2,5]]`) in the interview to show why `upperBound` + `smallEqual <= req` lands cleanly on a duplicated median (`3`).",
        "Explain why `low` is guaranteed to exist inside the matrix by contradiction (`count(<= low - 1) <= req < count(<= low)` implies `low` appears at least once).",
      ],
      relatedProblemIds: [
        "median-of-2-sorted-arrays",
        "kth-element-of-2-sorted-arrays",
        "search-in-2d-matrix-ii",
      ],
    },
  },
];

