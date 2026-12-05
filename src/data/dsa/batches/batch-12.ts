import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_12: DSACodingProblem[] = [
  {
    id: "single-number---iii",
    sequenceNumber: 217,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--problems",
    topicTitle: "Problems",
    title: "Single Number - III",
    difficulty: "Pro",
    topicTags: ["Bit Manipulation", "Arrays"],
    patternTags: ["Bitwise XOR"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/single-number---iii",
      leetcodeUrl: "https://leetcode.com/problems/single-number-iii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/single-number-iii",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You are given an integer array `nums` in which every value appears exactly twice except for two distinct values that appear only once. Identify both unique integers and return them in ascending order (smaller value first, larger value second).",
      inputFormat:
        "An integer array `nums` of length `n` (`n >= 2`) containing pairs of duplicate integers and exactly two unique integers.",
      outputFormat:
        "Return a 2-element array `[a, b]` containing the two unique integers sorted in ascending order (`a < b`).",
      constraints: [
        "2 <= nums.length <= 10^5",
        "-3 * 10^5 <= nums[i] <= 3 * 10^5 (implementations also handle full 32-bit signed integers including INT_MIN)",
        "Every integer in nums appears twice except two distinct integers.",
      ],
      examples: [
        {
          input: "nums = [1, 2, 1, 3, 5, 2]",
          output: "[3, 5]",
          explanation:
            "The values 1 and 2 each appear twice; 3 and 5 appear once and are returned in ascending order [3, 5].",
        },
        {
          input: "nums = [-1, 0]",
          output: "[-1, 0]",
          explanation:
            "Both -1 and 0 appear once, and -1 < 0 so the sorted output is [-1, 0].",
        },
        {
          input: "nums = [1, 9, 1, 2, 8, 2]",
          output: "[8, 9]",
          explanation:
            "Values 1 and 2 cancel out in pairs, leaving 9 and 8, which are returned in ascending order [8, 9].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> singleNumber(vector<int>& nums)` | Java: `public int[] singleNumber(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Hash Map Frequency Counting",
      intuition: {
        thinking:
          "Since duplicates appear twice and unique elements appear once, counting how many times each value occurs immediately exposes the two elements with frequency 1.",
        coreIdea:
          "Traverse `nums` and record each integer's occurrence count in a hash map. Then iterate over the map entries to collect the two keys whose count equals 1, and order them ascending.",
        whyItWorks:
          "Every paired integer increments its counter to 2, while the two unique integers remain at count 1. Collecting all count-1 entries guarantees finding both targets without any assumptions on value range or sign.",
      },
      visual: {
        title: "Frequency Map Trace on [1, 2, 1, 3, 5, 2]",
        caption: "Hash map counts occurrences; filtering count == 1 yields 3 and 5.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 1: Count Frequencies",
              statusNote: "Insert each element into map",
              cells: [
                { label: "1 -> 2", highlight: "dim" },
                { label: "2 -> 2", highlight: "dim" },
                { label: "3 -> 1", highlight: "success" },
                { label: "5 -> 1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pass 2: Collect Count == 1",
              statusNote: "Extract unique keys",
              cells: [
                { label: "3 (freq 1)", highlight: "accent" },
                { label: "5 (freq 1)", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Sort Pair Ascending",
              statusNote: "Ensure ans[0] <= ans[1]",
              cells: [
                { label: "ans[0] = 3", highlight: "success" },
                { label: "ans[1] = 5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Frequency Table",
            desc: "Stores up to (N/2 + 1) distinct keys mapped to counts 1 or 2.",
          },
          {
            label: "Ascending Order Check",
            desc: "Swaps the two collected elements if the larger key appeared earlier during map iteration.",
          },
        ],
        walkthroughSteps: [
          "Scan [1, 2, 1, 3, 5, 2] and build counts: {1: 2, 2: 2, 3: 1, 5: 1}.",
          "Iterate over map entries and keep keys whose frequency equals 1: [3, 5].",
          "Swap if needed so the smaller integer precedes the larger one, returning [3, 5].",
        ],
      },
      algorithm: {
        steps: [
          "Create a hash map `freq` mapping each integer to its count.",
          "Iterate through `nums`, incrementing `freq[x]` for every element `x`.",
          "Collect every key `k` from `freq` where `freq[k] == 1` into a 2-element result.",
          "If `ans[0] > ans[1]`, swap them so the result is sorted in ascending order, then return `ans`.",
        ],
        pseudocode: `function singleNumber(nums):
    freq <- empty HashMap
    for x in nums:
        freq[x] <- freq.getOrDefault(x, 0) + 1
    ans <- []
    for (val, count) in freq:
        if count == 1:
            ans.append(val)
    if ans[0] > ans[1]:
        swap(ans[0], ans[1])
    return ans`,
      },
      code: {
        cpp: `#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> singleNumber(vector<int>& nums) {
        unordered_map<int, int> freq;
        freq.reserve(nums.size());

        for (int num : nums) {
            freq[num]++;
        }

        vector<int> ans;
        ans.reserve(2);
        for (const auto& entry : freq) {
            if (entry.second == 1) {
                ans.push_back(entry.first);
            }
        }

        // Problem requires ascending order in output
        if (ans.size() == 2 && ans[0] > ans[1]) {
            swap(ans[0], ans[1]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] singleNumber(int[] nums) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int num : nums) {
            freq.put(num, freq.getOrDefault(num, 0) + 1);
        }

        int[] ans = new int[2];
        int idx = 0;
        for (Map.Entry<Integer, Integer> entry : freq.entrySet()) {
            if (entry.getValue() == 1) {
                ans[idx++] = entry.getKey();
            }
        }

        // Ensure ascending order as required
        if (ans[0] > ans[1]) {
            int tmp = ans[0];
            ans[0] = ans[1];
            ans[1] = tmp;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Reserve bucket capacity upfront in C++ (`freq.reserve`) to minimize rehashing on `10^5` inputs.",
          "Because `unordered_map` and `HashMap` iterate in hash-bucket order rather than sorted order, explicitly compare and swap `ans[0]` and `ans[1]` before returning.",
        ],
        equivalenceNote:
          "Both C++ and Java hash every element to build frequency counts, extract the two count-1 keys, and sort the 2-element output ascending.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "One pass inserts `N` elements into the hash map in `O(1)` expected time per element, and a second pass scans `N/2 + 1` keys.",
        spaceExplanation: "The hash map stores `N/2 + 1` unique integers, requiring `O(N)` auxiliary heap space.",
      },
    },
    optimized: {
      label: "Bitwise XOR Partitioning via Rightmost Differentiating Bit",
      intuition: {
        thinking:
          "XORing all elements cancels every duplicate pair (`x ^ x = 0`), leaving `xorSum = a ^ b` where `a` and `b` are the two unique numbers. Since `a != b`, `xorSum` has at least one set bit where `a` and `b` differ. Grouping `nums` by that single bit separates `a` and `b` into different buckets while keeping every duplicate pair together.",
        coreIdea:
          "Compute `xorSum = XOR(nums)`. Isolate its rightmost set bit `diffBit` (using unsigned/64-bit arithmetic to avoid signed `INT_MIN` overflow). Partition all array elements into two XOR accumulators depending on whether `num & diffBit` is zero or nonzero, then sort the two resulting values ascending.",
        whyItWorks:
          "Because `a ^ b` has bit `k` set to `1`, exactly one of `a` and `b` has bit `k = 1` and the other has bit `k = 0`. Any duplicate pair `(x, x)` has identical bit `k`, so both copies enter the exact same bucket and cancel via `x ^ x = 0`, leaving `a` alone in one bucket and `b` alone in the other.",
        bruteForceBottleneck:
          "The frequency map solution allocates `O(N)` auxiliary memory to remember all `N/2 + 1` distinct keys.",
        eliminatedWork:
          "Replaces the hash table completely with two integer XOR accumulators and a single differentiating bit mask.",
        techniqueUsed: "Algebraic XOR cancellation + rightmost set-bit partitioning.",
        comparisonWithBruteForce:
          "Maintains `O(N)` time with better cache locality and zero hash collisions while reducing auxiliary space from `O(N)` down to `O(1)`.",
      },
      visual: {
        title: "XOR Partitioning Trace on [1, 2, 1, 3, 5, 2]",
        caption: "xorSum = 3 ^ 5 = 6 (binary 110); rightmost set bit = 2 (010) splits 3 and 5.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Step 1: Full XOR",
              statusNote: "Duplicates cancel: 1^1=0, 2^2=0",
              cells: [
                { label: "xorSum = 3 ^ 5 = 6 (0b110)", highlight: "accent" },
                { label: "diffBit = 6 & (~6 + 1) = 2 (0b010)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Step 2: Bucket Split on bit 1 (value 2)",
              statusNote: "Each pair stays in the same bucket",
              cells: [
                { label: "Bit 1 == 1: [2, 3, 2] -> XOR = 3", highlight: "success" },
                { label: "Bit 1 == 0: [1, 1, 5] -> XOR = 5", highlight: "success" },
              ],
            },
            {
              stepTitle: "Step 3: Order Ascending",
              statusNote: "3 < 5",
              cells: [
                { label: "Result: [3, 5]", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Differentiating Bit (diffBit)",
            desc: "Bitwise isolation of the lowest set bit in a ^ b; guaranteed nonzero because a != b.",
          },
          {
            label: "Dual XOR Buckets",
            desc: "bucketSet accumulates values with diffBit == 1 (yielding 3), and bucketUnset accumulates diffBit == 0 (yielding 5).",
          },
        ],
        walkthroughSteps: [
          "XOR all elements: 1^2^1^3^5^2 = 6 (binary 110), which equals 3 ^ 5.",
          "Extract rightmost set bit: 2 (binary 010), since 3 (011) has bit 1 set and 5 (101) has bit 1 clear.",
          "Partition elements by (num & 2): [2, 3, 2] XORs to 3 and [1, 1, 5] XORs to 5; return [3, 5].",
        ],
      },
      algorithm: {
        steps: [
          "Compute `xorSum` as the bitwise XOR of every integer in `nums` (using unsigned/64-bit representation to avoid signed overflow).",
          "Isolate the rightmost set bit: `diffBit = xorSum & (~xorSum + 1)` in unsigned 32-bit C++ or `(long) xorSum & -(long) xorSum` in Java.",
          "Initialize `bucketA = 0` and `bucketB = 0`.",
          "For each `num` in `nums`, XOR `num` into `bucketA` if `(num & diffBit) != 0`, else into `bucketB`.",
          "If `bucketA > bucketB`, swap them, and return `[bucketA, bucketB]`.",
        ],
        pseudocode: `function singleNumber(nums):
    xorSum <- 0
    for x in nums:
        xorSum <- xorSum XOR x
    diffBit <- xorSum AND (-xorSum)   // using unsigned / 64-bit arithmetic
    bucketA <- 0, bucketB <- 0
    for x in nums:
        if (x AND diffBit) != 0:
            bucketA <- bucketA XOR x
        else:
            bucketB <- bucketB XOR x
    return [min(bucketA, bucketB), max(bucketA, bucketB)]`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> singleNumber(vector<int>& nums) {
        // Use unsigned arithmetic so negating INT_MIN (0x80000000) is UB-free
        unsigned int xorSum = 0;
        for (int num : nums) {
            xorSum ^= static_cast<unsigned int>(num);
        }

        // Isolate rightmost set bit cleanly without signed overflow
        unsigned int diffBit = xorSum & (~xorSum + 1u);

        int bucketA = 0;
        int bucketB = 0;
        for (int num : nums) {
            if ((static_cast<unsigned int>(num) & diffBit) != 0u) {
                bucketA ^= num;
            } else {
                bucketB ^= num;
            }
        }

        if (bucketA > bucketB) {
            swap(bucketA, bucketB);
        }
        return {bucketA, bucketB};
    }
};`,
        java: `class Solution {
    public int[] singleNumber(int[] nums) {
        int xorSum = 0;
        for (int num : nums) {
            xorSum ^= num;
        }

        // Promote to 64-bit long before negation so Integer.MIN_VALUE stays exact
        long diffBit = (long) xorSum & -(long) xorSum;

        int bucketA = 0;
        int bucketB = 0;
        for (int num : nums) {
            if ((num & diffBit) != 0L) {
                bucketA ^= num;
            } else {
                bucketB ^= num;
            }
        }

        if (bucketA > bucketB) {
            int tmp = bucketA;
            bucketA = bucketB;
            bucketB = tmp;
        }
        return new int[]{bucketA, bucketB};
    }
}`,
        lineByLineNotes: [
          "In C++, casting to `unsigned int` and computing `xorSum & (~xorSum + 1u)` avoids undefined signed negation when `xorSum == INT_MIN` (`-2^31`).",
          "In Java, widening `xorSum` to `long` before `& -((long) xorSum)` cleanly isolates bit 31 when `xorSum == Integer.MIN_VALUE`, and `(num & diffBit)` tests sign-extended bit 31 accurately for negative ints.",
        ],
        equivalenceNote:
          "Both C++ unsigned bit operations and Java 64-bit masked bit tests isolate the identical differentiating bit and produce `[min(a, b), max(a, b)]`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Two sequential linear scans over `nums` perform constant-time bitwise operations per element.",
        spaceExplanation: "Only a fixed set of integer/unsigned bitmask variables is maintained beyond the 2-element return array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Hash Map Frequency Counting",
          optimized: "Bitwise XOR + Rightmost Set-Bit Bucketing",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) expected",
          optimized: "O(N) worst-case guaranteed",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Generalizes immediately if elements repeat k != 2 times",
          optimized: "Zero heap allocation, cache-friendly, deterministic latency",
        },
        {
          parameter: "Limitations",
          bruteForce: "High memory footprint and hash table overhead for 10^5 inputs",
          optimized: "Relies on every non-unique element appearing an even number of times",
        },
      ],
      preferableReason:
        "XOR partitioning achieves strict `O(1)` auxiliary space and deterministic `O(N)` time without hash table allocations or collisions.",
      tradeoffNote:
        "Use the hash map if duplicates could appear an odd number of times, since XOR cancellation only eliminates even-count duplicates.",
    },
    takeaways: {
      keyConcept:
        "The bitwise XOR of all elements isolates `a ^ b`; any set bit in `a ^ b` acts as a binary separator splitting `a` and `b` into disjoint subsets.",
      algorithmicPattern: "Bitwise XOR Cancellation & Bit-Mask Partitioning",
      commonMistakes: [
        "Negating signed `int xorSum` via `xorSum & -xorSum` in C++ triggers signed integer overflow UB when `xorSum == INT_MIN` (`-2^31`); use `unsigned int`.",
        "Forgetting to sort the 2-element output `[a, b]` fails platforms like takeUforward that require ascending order.",
      ],
      edgeCases: [
        "Negative numbers and `INT_MIN` (`-2147483648`) paired with `0` or `INT_MAX`.",
        "Minimum array length `n = 2` (e.g., `[-1, 0]`) where no duplicate pairs exist.",
      ],
      interviewTips: [
        "Always confirm with the interviewer whether output order matters (`[3, 5]` vs `[5, 3]`) and proactively return sorted pairs when unspecified.",
        "Derive why any set bit in `a ^ b` works—not just the rightmost bit—and explain why rightmost `x & (~x + 1)` is preferred for `O(1)` extraction.",
      ],
      relatedProblemIds: ["single-number---i", "single-number---ii", "xor-of-numbers-in-a-given-range"],
    },
  },

  {
    id: "divide-two-numbers-without-multiplication-and-division",
    sequenceNumber: 218,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--problems",
    topicTitle: "Problems",
    title: "Divide two numbers without multiplication and division",
    difficulty: "Core",
    topicTags: ["Bit Manipulation"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/divide-two-numbers-without-multiplication-and-division",
      leetcodeUrl: "https://leetcode.com/problems/divide-two-integers/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/divide-two-integers-without-multiplication-division-modulo",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two 32-bit signed integers `dividend` and `divisor` (`divisor != 0`), compute the integer quotient `dividend / divisor` truncated toward zero without using multiplication (`*`), division (`/`), or modulo (`%`) operators. Clamp any result outside the 32-bit signed range `[-2^31, 2^31 - 1]` to its nearest boundary (`2^31 - 1` on positive overflow).",
      inputFormat:
        "Two 32-bit signed integers `dividend` and `divisor` (`divisor != 0`).",
      outputFormat:
        "Return the truncated 32-bit signed integer quotient, clamped to `[INT_MIN, INT_MAX]`.",
      constraints: [
        "-2^31 <= dividend, divisor <= 2^31 - 1",
        "divisor != 0",
        "Multiplication (*), division (/), and modulo (%) operators are forbidden.",
      ],
      examples: [
        {
          input: "dividend = 10, divisor = 3",
          output: "3",
          explanation: "10 / 3 = 3.333..., which truncates toward zero to 3.",
        },
        {
          input: "dividend = 7, divisor = -3",
          output: "-2",
          explanation: "7 / -3 = -2.333..., which truncates toward zero to -2.",
        },
        {
          input: "dividend = 15, divisor = -5",
          output: "-3",
          explanation: "15 / -5 divides evenly to -3.",
        },
      ],
      starterSignatureNote:
        "C++: `int divide(int dividend, int divisor)` | Java: `public int divide(int dividend, int divisor)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Repeated Subtraction of Absolute Magnitudes",
      intuition: {
        thinking:
          "Integer division `|dividend| / |divisor|` asks how many complete copies of `|divisor|` fit inside `|dividend|`. The most direct way to count those copies without `*` or `/` is to subtract `|divisor|` from `|dividend|` one step at a time.",
        coreIdea:
          "Handle the single signed overflow case (`INT_MIN / -1 -> INT_MAX`) first, record whether the signs differ, convert both operands to 64-bit non-negative magnitudes, and count how many times `|divisor|` can be subtracted before the remainder drops below `|divisor|`.",
        whyItWorks:
          "Converting to non-negative 64-bit magnitudes prevents `-INT_MIN` 32-bit overflow and guarantees truncation toward zero simply by applying the XORed sign at the end.",
      },
      visual: {
        title: "Repeated Subtraction on dividend = 10, divisor = 3",
        caption: "Subtracting 3 repeatedly stops when remaining dividend < 3 after 3 steps.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start",
              statusNote: "Sign: (+)/(+) = +",
              cells: [
                { label: "rem = 10", highlight: "accent" },
                { label: "divisor = 3", highlight: "dim" },
                { label: "quotient = 0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Subtract #1 & #2",
              statusNote: "10 -> 7 -> 4",
              cells: [
                { label: "rem = 4", highlight: "warn" },
                { label: "quotient = 2", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Subtract #3 & Stop",
              statusNote: "4 - 3 = 1 < 3",
              cells: [
                { label: "rem = 1", highlight: "dim" },
                { label: "quotient = 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Overflow Pre-Check",
            desc: "Catches dividend = -2^31, divisor = -1 immediately because +2^31 exceeds INT_MAX.",
          },
          {
            label: "64-Bit Magnitudes",
            desc: "Widen operands before taking absolute values so |-2^31| = 2^31 is represented safely.",
          },
        ],
        walkthroughSteps: [
          "Verify operands are not (INT_MIN, -1); determine output sign via (dividend < 0) ^ (divisor < 0).",
          "Convert magnitudes to 64-bit: rem = 10, d = 3.",
          "Subtract 3 three times (10 -> 7 -> 4 -> 1 < 3) to obtain quotient 3.",
        ],
      },
      algorithm: {
        steps: [
          "If `dividend == INT_MIN && divisor == -1`, return `INT_MAX` immediately.",
          "Determine output sign: `negative = (dividend < 0) ^ (divisor < 0)`.",
          "Convert both `dividend` and `divisor` to 64-bit unsigned/long absolute values `rem` and `d`.",
          "Initialize `quotient = 0`; while `rem >= d`, subtract `d` from `rem` and increment `quotient`.",
          "Apply sign (`negative ? -quotient : quotient`) and return as 32-bit `int`.",
        ],
        pseudocode: `function divide(dividend, divisor):
    if dividend == INT_MIN and divisor == -1:
        return INT_MAX
    negative <- (dividend < 0) XOR (divisor < 0)
    rem <- abs64(dividend)
    d <- abs64(divisor)
    quotient <- 0
    while rem >= d:
        rem <- rem - d
        quotient <- quotient + 1
    return -quotient if negative else quotient`,
      },
      code: {
        cpp: `#include <climits>
#include <cstdlib>
using namespace std;

class Solution {
public:
    int divide(int dividend, int divisor) {
        // Only case whose mathematical quotient exceeds 32-bit signed range
        if (dividend == INT_MIN && divisor == -1) {
            return INT_MAX;
        }

        bool isNegative = (dividend < 0) ^ (divisor < 0);
        long long rem = llabs(static_cast<long long>(dividend));
        long long d = llabs(static_cast<long long>(divisor));

        long long quotient = 0;
        while (rem >= d) {
            rem -= d;
            quotient++;
        }

        long long result = isNegative ? -quotient : quotient;
        return static_cast<int>(result);
    }
};`,
        java: `class Solution {
    public int divide(int dividend, int divisor) {
        // Clamp the lone 32-bit signed overflow case (-2^31 / -1)
        if (dividend == Integer.MIN_VALUE && divisor == -1) {
            return Integer.MAX_VALUE;
        }

        boolean isNegative = (dividend < 0) ^ (divisor < 0);
        long rem = Math.abs((long) dividend);
        long d = Math.abs((long) divisor);

        long quotient = 0;
        while (rem >= d) {
            rem -= d;
            quotient++;
        }

        long result = isNegative ? -quotient : quotient;
        return (int) result;
    }
}`,
        lineByLineNotes: [
          "Using `llabs((long long)dividend)` / `Math.abs((long) dividend)` ensures taking the absolute value of `-2^31` never overflows 32-bit `int`.",
          "Unary negation (`-quotient`) sets the sign without using the forbidden `*` operator.",
        ],
        equivalenceNote:
          "C++ `long long` and Java `long` execute identical repeated subtractions on 64-bit magnitudes and clamp `INT_MIN / -1` to `INT_MAX`.",
      },
      complexity: {
        time: "O(|dividend / divisor|)",
        space: "O(1)",
        timeExplanation: "The loop runs once per unit of the quotient; when `dividend = INT_MIN` and `divisor = 1`, it executes `2^31` iterations and times out.",
        spaceExplanation: "Only constant-size scalar variables are used.",
      },
    },
    optimized: {
      label: "Binary Long Division via Bit-Shift Doubling",
      intuition: {
        thinking:
          "Subtracting `d` one unit at a time wastes billions of iterations when the quotient is large. Every positive quotient can be written in binary as a sum of powers of two (`2^k`), and multiplying `d` by `2^k` is simply `d << k`.",
        coreIdea:
          "Test bit positions `bit` from `31` down to `0` (representing `2^31` down to `2^0`). Whenever `(rem >> bit) >= d`, we know `d * 2^bit <= rem`, so we subtract `(d << bit)` from `rem` and add `(1 << bit)` to the quotient.",
        whyItWorks:
          "Checking `(rem >> bit) >= d` instead of `(d << bit) <= rem` prevents left-shifting `d` past 64 bits while computing the exact binary expansion of `floor(|dividend| / |divisor|)` from MSB to LSB in exactly 32 bit checks.",
        bruteForceBottleneck:
          "Repeated unit subtraction takes up to `2^31` iterations when `divisor` is small (`1` or `-1`).",
        eliminatedWork:
          "Collapses up to `2^31` subtractions into at most `32` bit-level chunks using powers of two.",
        techniqueUsed: "Binary bit-by-bit long division (MSB-to-LSB bit shift).",
        comparisonWithBruteForce:
          "Reduces worst-case runtime from `O(|dividend / divisor|)` (~2 billion ops) down to `O(32) = O(1)` operations with zero extra memory.",
      },
      visual: {
        title: "Binary Long Division on dividend = 10, divisor = 3",
        caption: "Only bits where (rem >> bit) >= 3 contribute: bit 1 (3<<1=6) and bit 0 (3<<0=3).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Bits 31..2",
              statusNote: "(10 >> 2) = 2 < 3 -> skip",
              cells: [
                { label: "rem = 10", highlight: "dim" },
                { label: "ans = 0 (0b00)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Bit 1 (2^1 = 2)",
              statusNote: "(10 >> 1) = 5 >= 3 -> subtract 3<<1 = 6",
              cells: [
                { label: "rem = 10 - 6 = 4", highlight: "accent" },
                { label: "ans += 2 -> 2 (0b10)", highlight: "success" },
              ],
            },
            {
              stepTitle: "Bit 0 (2^0 = 1)",
              statusNote: "(4 >> 0) = 4 >= 3 -> subtract 3<<0 = 3",
              cells: [
                { label: "rem = 4 - 3 = 1", highlight: "accent" },
                { label: "ans += 1 -> 3 (0b11)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Shift-Down Guard (rem >> bit >= d)",
            desc: "Tests whether d * 2^bit fits in rem without any risk of left-shift overflow.",
          },
          {
            label: "Binary Quotient Accumulator",
            desc: "Sets bit positions 31..0 of the quotient directly via 1LL << bit.",
          },
        ],
        walkthroughSteps: [
          "Clamp INT_MIN / -1 to INT_MAX and extract 64-bit magnitudes rem = 10, d = 3.",
          "Scan bit = 31 down to 0: first match at bit = 1 since (10 >> 1) = 5 >= 3; subtract 6 and add 2.",
          "Next match at bit = 0 since (4 >> 0) = 4 >= 3; subtract 3 and add 1; return +3.",
        ],
      },
      algorithm: {
        steps: [
          "Handle overflow: if `dividend == INT_MIN && divisor == -1`, return `INT_MAX`.",
          "Compute `isNegative = (dividend < 0) ^ (divisor < 0)` and 64-bit magnitudes `rem = |dividend|`, `d = |divisor|`.",
          "Initialize `quotient = 0`; loop `bit` from `31` down to `0`.",
          "If `(rem >> bit) >= d`, add `(1LL << bit)` to `quotient` and subtract `(d << bit)` from `rem`.",
          "Apply sign (`isNegative ? -quotient : quotient`) and return as 32-bit `int`.",
        ],
        pseudocode: `function divide(dividend, divisor):
    if dividend == INT_MIN and divisor == -1:
        return INT_MAX
    negative <- (dividend < 0) XOR (divisor < 0)
    rem <- abs64(dividend)
    d <- abs64(divisor)
    quotient <- 0
    for bit from 31 down to 0:
        if (rem >> bit) >= d:
            quotient <- quotient + (1 << bit)
            rem <- rem - (d << bit)
    return -quotient if negative else quotient`,
      },
      code: {
        cpp: `#include <climits>
#include <cstdlib>
using namespace std;

class Solution {
public:
    int divide(int dividend, int divisor) {
        if (dividend == INT_MIN && divisor == -1) {
            return INT_MAX;
        }

        bool isNegative = (dividend < 0) ^ (divisor < 0);
        long long rem = llabs(static_cast<long long>(dividend));
        long long d = llabs(static_cast<long long>(divisor));

        long long quotient = 0;
        for (int bit = 31; bit >= 0; --bit) {
            // Shifting rem right avoids any left-shift overflow on d
            if ((rem >> bit) >= d) {
                quotient += (1LL << bit);
                rem -= (d << bit);
            }
        }

        long long result = isNegative ? -quotient : quotient;
        if (result > INT_MAX) return INT_MAX;
        if (result < INT_MIN) return INT_MIN;
        return static_cast<int>(result);
    }
};`,
        java: `class Solution {
    public int divide(int dividend, int divisor) {
        if (dividend == Integer.MIN_VALUE && divisor == -1) {
            return Integer.MAX_VALUE;
        }

        boolean isNegative = (dividend < 0) ^ (divisor < 0);
        long rem = Math.abs((long) dividend);
        long d = Math.abs((long) divisor);

        long quotient = 0;
        for (int bit = 31; bit >= 0; bit--) {
            // Check (rem >> bit) >= d so (d << bit) is strictly <= rem <= 2^31
            if ((rem >> bit) >= d) {
                quotient += (1L << bit);
                rem -= (d << bit);
            }
        }

        long result = isNegative ? -quotient : quotient;
        if (result > Integer.MAX_VALUE) return Integer.MAX_VALUE;
        if (result < Integer.MIN_VALUE) return Integer.MIN_VALUE;
        return (int) result;
    }
}`,
        lineByLineNotes: [
          "Testing `(rem >> bit) >= d` guarantees `d << bit <= rem <= 2^31`, so `(d << bit)` never overflows a 64-bit signed integer.",
          "When `dividend == INT_MIN` and `divisor == 1`, `bit = 31` adds `1L << 31` (`2^31`), and `isNegative` negates it back to `-2^31` (`INT_MIN`), avoiding overflow.",
        ],
        equivalenceNote:
          "Both C++ `long long` and Java `long` run the exact same 32-iteration descending bit loop without `*`, `/`, or `%`.",
      },
      complexity: {
        time: "O(log |dividend|)",
        space: "O(1)",
        timeExplanation: "Loops cleanly over the fixed 32 bit positions (`O(32) = O(1)` for 32-bit integers).",
        spaceExplanation: "Uses only a constant number of 64-bit scalar variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeated Unit Subtraction",
          optimized: "Binary Long Division (MSB-to-LSB Shifts)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(|dividend / divisor|)",
          optimized: "O(log |dividend|) / O(32)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Immediately translates the definition of division into subtraction",
          optimized: "Handles INT_MIN / 1 in 32 iterations with zero overflow risk",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out (~2 * 10^9 steps) when divisor is 1 and |dividend| ~ 2^31",
          optimized: "Requires careful 64-bit magnitude conversion and shift-bound safety",
        },
      ],
      preferableReason:
        "Binary bit-shift division runs in at most 32 iterations even for `INT_MIN / 1`, eliminating the linear-in-quotient TLE.",
      tradeoffNote:
        "If an environment forbids 64-bit integers too, both `dividend` and `divisor` can be converted to negative integers instead of positive ones (since `INT_MIN` has wider range than `INT_MAX`).",
    },
    takeaways: {
      keyConcept:
        "Constructing the quotient bit by bit from bit 31 down to 0 via `(rem >> bit) >= d` avoids both multiplication/division operators and left-shift overflow.",
      algorithmicPattern: "Binary Lifting / Bit-by-Bit Long Division",
      commonMistakes: [
        "Calling `abs(INT_MIN)` in 32-bit `int` overflows silently back to `INT_MIN`; always cast to 64-bit (`long long` / `long`) before taking `abs`.",
        "Forgetting to clamp `dividend = INT_MIN, divisor = -1` produces `2^31`, which overflows 32-bit `int` to `INT_MIN` instead of `INT_MAX`.",
      ],
      edgeCases: [
        "`dividend = -2147483648, divisor = -1` must clamp to `2147483647`.",
        "`dividend = -2147483648, divisor = 1` must return `-2147483648`, and `dividend = 0` must return `0`.",
      ],
      interviewTips: [
        "Explain `(rem >> bit) >= d` as an overflow-proof reformulation of `rem >= (d << bit)`.",
        "If asked to solve strictly in 32-bit signed integers without 64-bit `long`, convert both operands to negative values (`-2^31` fits in signed 32-bit `int` while `+2^31` does not).",
      ],
      relatedProblemIds: ["single-number---iii", "power-set-bit-manipulation", "xor-of-numbers-in-a-given-range"],
    },
  },

  {
    id: "power-set-bit-manipulation",
    sequenceNumber: 219,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--problems",
    topicTitle: "Problems",
    title: "Power Set Bit Manipulation",
    difficulty: "Core",
    topicTags: ["Bit Manipulation"],
    patternTags: ["Bitmask Enumeration"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/power-set-bit-manipulation",
      leetcodeUrl: "https://leetcode.com/problems/subsets/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` containing unique elements, generate and return its entire power set (all `2^n` possible subsets). Each subset may appear in any order, and no duplicate subsets should be included.",
      inputFormat:
        "An array `nums` of `n` distinct integers (`1 <= n <= 10`).",
      outputFormat:
        "Return a 2D list containing all `2^n` distinct subsets of `nums`.",
      constraints: [
        "1 <= nums.length <= 10",
        "-10 <= nums[i] <= 10",
        "All elements in nums are distinct.",
      ],
      examples: [
        {
          input: "nums = [1, 2, 3]",
          output: "[[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]",
          explanation: "There are 2^3 = 8 subsets ranging from the empty subset [] to the full array [1, 2, 3].",
        },
        {
          input: "nums = [1, 2]",
          output: "[[], [1], [2], [1, 2]]",
          explanation: "All 2^2 = 4 subsets formed by independently choosing whether to include 1 and 2.",
        },
        {
          input: "nums = [0]",
          output: "[[], [0]]",
          explanation: "A single-element array produces 2^1 = 2 subsets: empty [] and [0].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> powerSet(vector<int>& nums)` | Java: `public List<List<Integer>> powerSet(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Recursive Backtracking (Pick / Skip Decision Tree)",
      intuition: {
        thinking:
          "At each index `i` in `nums`, we face a binary choice: either exclude `nums[i]` or include `nums[i]` in the current subset, then recurse to index `i + 1`. Reaching `i == n` completes one unique subset.",
        coreIdea:
          "Run a recursive DFS carrying the current index `idx` and a mutable `current` buffer. Branch into skipping `nums[idx]` and taking `nums[idx]` (pushing before recursion and popping on backtrack).",
        whyItWorks:
          "Because all elements of `nums` are distinct and every sequence of `n` binary choices maps bijectively to a subset, visiting every leaf of the `2^n`-leaf recursion tree produces every subset exactly once.",
      },
      visual: {
        title: "Pick / Skip Recursion Tree on [1, 2]",
        caption: "Each level branches into skip (left) or pick (right), yielding 4 leaves.",
        spec: {
          kind: "tree",
          viewBoxWidth: 520,
          viewBoxHeight: 240,
          nodes: [
            { id: "r", x: 260, y: 30, label: "idx=0 []", highlight: "accent" },
            { id: "s1", x: 140, y: 110, label: "idx=1 []" },
            { id: "p1", x: 380, y: 110, label: "idx=1 [1]" },
            { id: "l1", x: 70, y: 200, label: "[]", highlight: "success" },
            { id: "l2", x: 210, y: 200, label: "[2]", highlight: "success" },
            { id: "l3", x: 310, y: 200, label: "[1]", highlight: "success" },
            { id: "l4", x: 450, y: 200, label: "[1,2]", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "s1", label: "skip 1" },
            { from: "r", to: "p1", label: "pick 1" },
            { from: "s1", to: "l1", label: "skip 2" },
            { from: "s1", to: "l2", label: "pick 2" },
            { from: "p1", to: "l3", label: "skip 2" },
            { from: "p1", to: "l4", label: "pick 2" },
          ],
        },
        components: [
          {
            label: "Decision Depth",
            desc: "Recursion depth matches array index 0..n, allocating O(N) stack frames and current subset buffer.",
          },
          {
            label: "Leaf Snapshot",
            desc: "Copies current buffer into result only when idx == nums.length.",
          },
        ],
        walkthroughSteps: [
          "Start at idx = 0 with empty buffer [].",
          "Branch left (skip nums[0]) and right (push nums[0]), recursing to idx = 1.",
          "At idx == n, snapshot each leaf buffer into the output list and pop on return.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty 2D output list `res` and an empty temporary buffer `cur`.",
          "Define `dfs(idx)`: if `idx == n`, append a copy of `cur` to `res` and return.",
          "Recurse on `dfs(idx + 1)` (skip `nums[idx]`).",
          "Push `nums[idx]` into `cur`, recurse on `dfs(idx + 1)` (take `nums[idx]`), then pop `nums[idx]` from `cur`.",
          "Invoke `dfs(0)` and return `res`.",
        ],
        pseudocode: `function powerSet(nums):
    res <- []
    cur <- []
    function dfs(idx):
        if idx == len(nums):
            res.append(copy(cur))
            return
        dfs(idx + 1)
        cur.append(nums[idx])
        dfs(idx + 1)
        cur.pop()
    dfs(0)
    return res`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
    void dfs(int idx, const vector<int>& nums, vector<int>& cur, vector<vector<int>>& res) {
        if (idx == static_cast<int>(nums.size())) {
            res.push_back(cur);
            return;
        }
        // Branch 1: exclude nums[idx]
        dfs(idx + 1, nums, cur, res);

        // Branch 2: include nums[idx]
        cur.push_back(nums[idx]);
        dfs(idx + 1, nums, cur, res);
        cur.pop_back();
    }

public:
    vector<vector<int>> powerSet(vector<int>& nums) {
        vector<vector<int>> res;
        vector<int> cur;
        res.reserve(1 << nums.size());
        dfs(0, nums, cur, res);
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void dfs(int idx, int[] nums, List<Integer> cur, List<List<Integer>> res) {
        if (idx == nums.length) {
            res.add(new ArrayList<>(cur));
            return;
        }
        // Branch 1: skip nums[idx]
        dfs(idx + 1, nums, cur, res);

        // Branch 2: pick nums[idx]
        cur.add(nums[idx]);
        dfs(idx + 1, nums, cur, res);
        cur.remove(cur.size() - 1);
    }

    public List<List<Integer>> powerSet(int[] nums) {
        List<List<Integer>> res = new ArrayList<>(1 << nums.length);
        dfs(0, nums, new ArrayList<>(), res);
        return res;
    }
}`,
        lineByLineNotes: [
          "Pre-sizing `res` to `1 << nums.size()` avoids repeated vector/ArrayList reallocations during growth.",
          "Cloning `cur` (`new ArrayList<>(cur)` in Java, `res.push_back(cur)` copy in C++) ensures subsequent backtracks do not mutate already stored subsets.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical pick/skip recursion tree over `nums` and emit all `2^n` subsets.",
      },
      complexity: {
        time: "O(N * 2^N)",
        space: "O(N) auxiliary (O(N * 2^N) output)",
        timeExplanation: "Generates `2^N` leaves and copies up to `N` elements per leaf.",
        spaceExplanation: "Call stack depth and temporary buffer `cur` each require `O(N)` auxiliary space.",
      },
    },
    optimized: {
      label: "Iterative Bitmask Enumeration (0 to 2^N - 1)",
      intuition: {
        thinking:
          "Every `n`-bit integer `mask` from `0` to `2^n - 1` naturally encodes an independent include/exclude decision at each bit `i`: bit `i == 1` picks `nums[i]`, while bit `i == 0` skips it.",
        coreIdea:
          "Iterate `mask` from `0` to `(1 << n) - 1`. For each `mask`, inspect bits `i = 0 .. n - 1` and append `nums[i]` whenever `(mask & (1 << i)) != 0`.",
        whyItWorks:
          "The integers `0 .. 2^n - 1` enumerate every distinct `n`-bit binary string exactly once, forming a direct iterative bijection with the `2^n` subsets without recursion.",
        bruteForceBottleneck:
          "Recursive backtracking consumes `O(N)` call-stack frames and incurs `2^(N+1)` function call/return overheads.",
        eliminatedWork:
          "Eliminates recursion stack overhead and backtracking push/pop mutations by iterating directly over bitmask integers `0 .. (1 << n) - 1`.",
        techniqueUsed: "Iterative Bitmask Enumeration.",
        comparisonWithBruteForce:
          "Matches the optimal `O(N * 2^N)` output generation bound while removing recursion stack overhead (`O(1)` auxiliary space beyond output).",
      },
      visual: {
        title: "Bitmask Mapping on nums = [1, 2, 3]",
        caption: "Each 3-bit integer 0..7 maps bit i to inclusion of nums[i].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "mask = 0..3",
              statusNote: "bit 2 is 0 (3 excluded)",
              cells: [
                { label: "000 -> []", highlight: "dim" },
                { label: "001 -> [1]", highlight: "accent" },
                { label: "010 -> [2]", highlight: "accent" },
                { label: "011 -> [1, 2]", highlight: "success" },
              ],
            },
            {
              stepTitle: "mask = 4..7",
              statusNote: "bit 2 is 1 (3 included)",
              cells: [
                { label: "100 -> [3]", highlight: "accent" },
                { label: "101 -> [1, 3]", highlight: "success" },
                { label: "110 -> [2, 3]", highlight: "success" },
                { label: "111 -> [1, 2, 3]", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Bitmask Counter",
            desc: "Runs linearly from 0 to (1 << n) - 1; bit i governs nums[i].",
          },
          {
            label: "Bit Test (mask & (1 << i))",
            desc: "Tests membership in a single CPU bitwise AND instruction.",
          },
        ],
        walkthroughSteps: [
          "Compute total subsets = 1 << 3 = 8 for nums = [1, 2, 3].",
          "For mask = 5 (binary 101), bits 0 and 2 are set, producing subset [1, 3].",
          "Collect subsets across all 8 masks from 000 ([]) through 111 ([1, 2, 3]).",
        ],
      },
      algorithm: {
        steps: [
          "Compute `total = 1 << n` where `n = nums.length`.",
          "Initialize `res` with capacity `total`.",
          "Loop `mask` from `0` to `total - 1`.",
          "For each `mask`, create an empty `subset` and check `i = 0 .. n - 1`: if `(mask & (1 << i)) != 0`, append `nums[i]`.",
          "Append `subset` to `res` and return `res` after all masks finish.",
        ],
        pseudocode: `function powerSet(nums):
    n <- len(nums)
    total <- 1 << n
    res <- []
    for mask from 0 to total - 1:
        subset <- []
        for i from 0 to n - 1:
            if (mask AND (1 << i)) != 0:
                subset.append(nums[i])
        res.append(subset)
    return res`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> powerSet(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int total = 1 << n;
        vector<vector<int>> res;
        res.reserve(total);

        for (int mask = 0; mask < total; ++mask) {
            vector<int> subset;
            for (int i = 0; i < n; ++i) {
                if ((mask & (1 << i)) != 0) {
                    subset.push_back(nums[i]);
                }
            }
            res.push_back(std::move(subset));
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> powerSet(int[] nums) {
        int n = nums.length;
        int total = 1 << n;
        List<List<Integer>> res = new ArrayList<>(total);

        for (int mask = 0; mask < total; mask++) {
            List<Integer> subset = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0) {
                    subset.add(nums[i]);
                }
            }
            res.add(subset);
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "`1 << n` safely computes `2^n` within 32-bit `int` because constraints cap `n <= 10` (`2^10 = 1024`).",
          "`move(subset)` in C++ transfers vector ownership into `res` without extra element copies.",
        ],
        equivalenceNote:
          "Both C++ and Java iterate `mask` in `[0, 2^n)` and construct subsets in the exact order `[ [], [nums[0]], [nums[1]], [nums[0], nums[1]], ... ]`.",
      },
      complexity: {
        time: "O(N * 2^N)",
        space: "O(1) auxiliary (O(N * 2^N) output)",
        timeExplanation: "Iterates `2^N` masks and inspects `N` bits per mask.",
        spaceExplanation: "Eliminates recursion stack frames entirely; only the output list holds the `2^N` subsets.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive Pick/Skip Backtracking",
          optimized: "Iterative Bitmask Enumeration",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * 2^N)",
          optimized: "O(N * 2^N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N) auxiliary + output",
          optimized: "O(1) auxiliary + output",
        },
        {
          parameter: "Advantages",
          bruteForce: "Extends naturally to duplicate elements or pruning constraints (e.g., Subsets II, Combination Sum)",
          optimized: "Completely iterative, zero recursion overhead, trivial loop structure",
        },
        {
          parameter: "Limitations",
          bruteForce: "Stack frame overhead and extra push/pop calls",
          optimized: "Bound to n <= 30 (32-bit mask) or n <= 62 (64-bit mask), though 2^n already dominates before n = 25",
        },
      ],
      preferableReason:
        "Bitmask enumeration removes recursion overhead and expresses the `2^N` subset bijection concisely when `n <= 20`.",
      tradeoffNote:
        "When follow-ups introduce duplicate values (`nums = [1, 2, 2]`) or target-sum pruning, recursive backtracking is much easier to prune cleanly.",
    },
    takeaways: {
      keyConcept:
        "An `N`-bit integer `[0, 2^N - 1]` maps bit `i` directly to whether element `nums[i]` belongs to the subset.",
      algorithmicPattern: "Bitmask Enumeration",
      commonMistakes: [
        "Using `n` up to `31` or higher with `1 << n` in 32-bit `int` causes signed shift overflow; use `1L << n` if `n` approaches 30.",
        "Forgetting to clone the mutable buffer in backtracking leaves all output entries sharing the same empty list.",
      ],
      edgeCases: [
        "Single-element input `nums = [0]` must return `[[], [0]]` (including the empty subset).",
        "Negative integers like `[-10, 0, 10]` work identically since bitmasks index array positions, not element values.",
      ],
      interviewTips: [
        "Point out that bitmask enumeration naturally produces subsets of `nums` ordered by mask (`0..2^n - 1`) without stack recursion.",
        "Mention that checking `(mask >> i) & 1` or `mask & (1 << i)` are equivalent, and connect this trick to bitmask DP (`O(N * 2^N)`).",
      ],
      relatedProblemIds: [
        "single-number---iii",
        "xor-of-numbers-in-a-given-range",
        "divide-two-numbers-without-multiplication-and-division",
      ],
    },
  },

  {
    id: "xor-of-numbers-in-a-given-range",
    sequenceNumber: 220,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--problems",
    topicTitle: "Problems",
    title: "XOR of numbers in a given range",
    difficulty: "Core",
    topicTags: ["Bit Manipulation"],
    patternTags: ["Bitwise XOR"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/xor-of-numbers-in-a-given-range",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/xor-of-numbers-in-a-range-l-to-r",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given two positive integers `L` and `R` (`L <= R`), compute the cumulative bitwise XOR of every integer in the closed interval `[L, R]`, i.e., `L ^ (L + 1) ^ ... ^ R`.",
      inputFormat:
        "Two integers `l` and `r` satisfying `1 <= l <= r <= 10^9`.",
      outputFormat:
        "Return a single integer equal to the bitwise XOR of all integers from `l` to `r` inclusive.",
      constraints: [
        "1 <= L <= R <= 10^9",
      ],
      examples: [
        {
          input: "L = 3, R = 5",
          output: "2",
          explanation: "3 ^ 4 ^ 5 = (011 ^ 100 ^ 101)_2 = (010)_2 = 2.",
        },
        {
          input: "L = 1, R = 3",
          output: "0",
          explanation: "1 ^ 2 ^ 3 = (01 ^ 10 ^ 11)_2 = 0.",
        },
        {
          input: "L = 4, R = 10",
          output: "11",
          explanation:
            "4 ^ 5 ^ 6 ^ 7 = 0 and 8 ^ 9 ^ 10 = 11, so xorUpto(3) ^ xorUpto(10) = 0 ^ 11 = 11.",
        },
      ],
      starterSignatureNote:
        "C++: `int findRangeXOR(int l, int r)` | Java: `public int findRangeXOR(int l, int r)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Direct Linear Range XOR Loop",
      intuition: {
        thinking:
          "The problem literally asks for `L ^ (L + 1) ^ ... ^ R`. Accumulating XOR iteratively across every integer from `L` to `R` computes the definition directly.",
        coreIdea:
          "Initialize `ans = 0` and loop `i` from `l` to `r`, updating `ans ^= i` at each step.",
        whyItWorks:
          "Bitwise XOR is associative, so folding `i` sequentially from `l` to `r` yields the exact range XOR.",
      },
      visual: {
        title: "Sequential XOR Fold on L = 3, R = 5",
        caption: "Iterates directly over 3, 4, and 5 to compute 3 ^ 4 ^ 5 = 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 3",
              statusNote: "0 ^ 3",
              cells: [{ label: "ans = 3 (0b011)", highlight: "accent" }],
            },
            {
              stepTitle: "i = 4",
              statusNote: "3 ^ 4",
              cells: [{ label: "ans = 7 (0b111)", highlight: "warn" }],
            },
            {
              stepTitle: "i = 5",
              statusNote: "7 ^ 5",
              cells: [{ label: "ans = 2 (0b010)", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "Linear Counter",
            desc: "Steps through every integer i from L to R inclusive.",
          },
          {
            label: "XOR Accumulator",
            desc: "Folds each value directly into ans in O(1) space.",
          },
        ],
        walkthroughSteps: [
          "Start with ans = 0 and fold i = 3 -> ans = 3.",
          "Fold i = 4 -> 3 ^ 4 = 7.",
          "Fold i = 5 -> 7 ^ 5 = 2 and return 2.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans = 0`.",
          "Iterate `i` from `l` up to `r` (use `long long`/`long` loop index or handle `i == r` safely to avoid `INT_MAX` overflow).",
          "Update `ans ^= i` on each iteration.",
          "Return `ans`.",
        ],
        pseudocode: `function findRangeXOR(l, r):
    ans <- 0
    for i from l to r:
        ans <- ans XOR i
    return ans`,
      },
      code: {
        cpp: `class Solution {
public:
    int findRangeXOR(int l, int r) {
        int ans = 0;
        for (long long i = l; i <= r; ++i) {
            ans ^= static_cast<int>(i);
        }
        return ans;
    }
};`,
        java: `class Solution {
    public int findRangeXOR(int l, int r) {
        int ans = 0;
        for (long i = l; i <= r; i++) {
            ans ^= (int) i;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Using `long long` / `long` for the loop counter prevents `i++` overflow if `r == INT_MAX`.",
          "Each XOR step takes `O(1)`, but `r - l + 1` can reach `10^9` iterations.",
        ],
        equivalenceNote:
          "Both C++ and Java fold `i` from `l` to `r` with XOR and return identical results.",
      },
      complexity: {
        time: "O(R - L + 1)",
        space: "O(1)",
        timeExplanation: "Executes one XOR operation for each integer in `[L, R]`, which exceeds time limits when `R - L ~ 10^9`.",
        spaceExplanation: "Only scalar loop and accumulator variables are used.",
      },
    },
    optimized: {
      label: "Prefix XOR Modulo-4 Cycle Identity",
      intuition: {
        thinking:
          "Just like prefix sums allow computing a subarray sum in `O(1)` via `P(R) - P(L - 1)`, XOR is its own inverse (`x ^ x = 0`), so `XOR(L..R) = XOR(0..L-1) ^ XOR(0..R)`. Inspecting `XOR(0..n)` reveals a strict period-4 cycle.",
        coreIdea:
          "Define `xorUpto(n)` in `O(1)` using `n % 4`: returns `n` when `n % 4 == 0`, `1` when `n % 4 == 1`, `n + 1` when `n % 4 == 2`, and `0` when `n % 4 == 3`. Then return `xorUpto(l - 1) ^ xorUpto(r)`.",
        whyItWorks:
          "Every aligned block of 4 consecutive integers `[4k, 4k+1, 4k+2, 4k+3]` shares identical upper bits (canceling out in pairs) and has lower two bits `00 ^ 01 ^ 10 ^ 11 = 00`, so `XOR(0..4k+3) = 0`. Adding `4k`, `4k+1`, `4k+2` sequentially produces `4k`, `1`, and `4k+3`. Finally, `(0 ^ ... ^ (L-1)) ^ (0 ^ ... ^ R)` cancels `0 .. L-1` completely.",
        bruteForceBottleneck:
          "Iterating from `L` to `R` performs up to `10^9` steps when `R - L` is large.",
        eliminatedWork:
          "Replaces the `O(R - L)` loop with two constant-time modulo-4 lookups.",
        techniqueUsed: "Prefix XOR cancellation + modulo-4 periodicity.",
        comparisonWithBruteForce:
          "Reduces runtime from `O(R - L)` (`10^9` operations) down to strict `O(1)` arithmetic while keeping `O(1)` space.",
      },
      visual: {
        title: "Prefix XOR Period-4 Formula on L = 3, R = 5",
        caption: "XOR(3..5) = xorUpto(2) ^ xorUpto(5) = 3 ^ 1 = 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Modulo-4 Pattern for xorUpto(n)",
              statusNote: "n = 0..7 cycle",
              cells: [
                { label: "n%4==0 -> n", highlight: "dim" },
                { label: "n%4==1 -> 1", highlight: "dim" },
                { label: "n%4==2 -> n+1", highlight: "dim" },
                { label: "n%4==3 -> 0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Evaluate Prefix Boundaries",
              statusNote: "L - 1 = 2, R = 5",
              cells: [
                { label: "xorUpto(2): 2%4==2 -> 2+1 = 3", highlight: "accent" },
                { label: "xorUpto(5): 5%4==1 -> 1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Cancel [0..2]",
              statusNote: "xorUpto(2) ^ xorUpto(5)",
              cells: [{ label: "3 ^ 1 = 2", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "xorUpto(n) Helper",
            desc: "Evaluates 0 ^ 1 ^ ... ^ n in O(1) time via (n & 3).",
          },
          {
            label: "Self-Inverse Cancellation",
            desc: "Prefixes [0..L-1] cancel out when XORed with [0..R].",
          },
        ],
        walkthroughSteps: [
          "Compute xorUpto(L - 1) = xorUpto(2): 2 % 4 == 2, yielding 2 + 1 = 3.",
          "Compute xorUpto(R) = xorUpto(5): 5 % 4 == 1, yielding 1.",
          "Return xorUpto(2) ^ xorUpto(5) = 3 ^ 1 = 2.",
        ],
      },
      algorithm: {
        steps: [
          "Define helper `xorUpto(n)`: if `n < 0` return `0`; switch on `n % 4`: `0 -> n`, `1 -> 1`, `2 -> n + 1`, `3 -> 0`.",
          "Compute `prefixLeft = xorUpto(l - 1)`.",
          "Compute `prefixRight = xorUpto(r)`.",
          "Return `prefixLeft ^ prefixRight`.",
        ],
        pseudocode: `function xorUpto(n):
    if n % 4 == 0: return n
    if n % 4 == 1: return 1
    if n % 4 == 2: return n + 1
    return 0

function findRangeXOR(l, r):
    return xorUpto(l - 1) XOR xorUpto(r)`,
      },
      code: {
        cpp: `class Solution {
    int xorUpto(int n) {
        if (n < 0) return 0;
        switch (n & 3) {
            case 0: return n;
            case 1: return 1;
            case 2: return n + 1;
            default: return 0;
        }
    }

public:
    int findRangeXOR(int l, int r) {
        return xorUpto(l - 1) ^ xorUpto(r);
    }
};`,
        java: `class Solution {
    private int xorUpto(int n) {
        if (n < 0) return 0;
        return switch (n & 3) {
            case 0 -> n;
            case 1 -> 1;
            case 2 -> n + 1;
            default -> 0;
        };
    }

    public int findRangeXOR(int l, int r) {
        return xorUpto(l - 1) ^ xorUpto(r);
    }
}`,
        lineByLineNotes: [
          "`n & 3` computes `n % 4` cleanly for non-negative integers `n >= 0` (`l - 1 >= 0` since `l >= 1`).",
          "Including `if (n < 0) return 0;` guards even `l = 0` safely if ever called beyond the `1 <= L` constraint.",
        ],
        equivalenceNote:
          "Both C++ `switch` and Java 17 switch expression implement the identical 4-case prefix XOR reduction.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation: "Performs only two constant-time modulo-4 evaluations and one XOR.",
        spaceExplanation: "No arrays or extra memory allocations are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear Loop over [L, R]",
          optimized: "Prefix XOR Modulo-4 Cycle",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(R - L + 1)",
          optimized: "O(1)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero mathematical prerequisites; works on arbitrary non-contiguous lists",
          optimized: "Instantaneous even for R = 10^9 or 10^18",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out completely when R - L ~ 10^9",
          optimized: "Applies specifically to contiguous integer ranges",
        },
      ],
      preferableReason:
        "Prefix XOR with the mod-4 cycle solves arbitrary `10^9` ranges in constant `O(1)` time rather than timing out at a billion iterations.",
      tradeoffNote:
        "If `n` could reach `INT_MAX` (`2^31 - 1`), `(n & 3) == 2` never overflows because `INT_MAX % 4 == 3`, though using `long long`/`long` inside `xorUpto` guarantees safety up to `10^18`.",
    },
    takeaways: {
      keyConcept:
        "Consecutive blocks of 4 aligned integers `[4k .. 4k+3]` always XOR to `0`, making `XOR(0..n)` repeat on `n % 4`, and `XOR(L..R) = XOR(0..L-1) ^ XOR(0..R)`.",
      algorithmicPattern: "Prefix XOR & Modular Bit Periodicity",
      commonMistakes: [
        "Computing `xorUpto(l) ^ xorUpto(r)` instead of `xorUpto(l - 1) ^ xorUpto(r)` accidentally excludes `L` from the range.",
        "Forgetting to check `l == 1` (`xorUpto(0) = 0`) or assuming `n % 4 == 2` returns `2` instead of `n + 1`.",
      ],
      edgeCases: [
        "Single-element range `L == R` (e.g., `L = 10, R = 10`) must return `L` (`10`).",
        "Lower boundary `L = 1` evaluates `xorUpto(0) = 0` so result equals `xorUpto(R)`.",
      ],
      interviewTips: [
        "Write out `xorUpto(0)` through `xorUpto(7)` on the whiteboard first—the `[n, 1, n+1, 0]` cycle jumps right off the table and proves correctness cleanly.",
        "Mention how prefix-XOR acts identically to prefix-sum for range queries (`XOR` is its own inverse just like subtraction inverts addition).",
      ],
      relatedProblemIds: ["single-number---iii", "power-set-bit-manipulation", "single-number---i"],
    },
  },

  {
    id: "assign-cookies",
    sequenceNumber: 221,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--easy",
    topicTitle: "Easy",
    title: "Assign Cookies",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Dynamic Programming", "Arrays"],
    patternTags: ["Greedy Choice", "Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/assign-cookies",
      leetcodeUrl: "https://leetcode.com/problems/assign-cookies/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/assign-cookies",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "A teacher wants to distribute cookies to students such that each student receives at most one cookie. You are given two integer arrays: `Student`, where `Student[i]` is the minimum cookie size needed to satisfy student `i`, and `Cookie`, where `Cookie[j]` is the size of cookie `j`. Cookie `j` can satisfy student `i` if and only if `Cookie[j] >= Student[i]`. Return the maximum number of students who can be satisfied.",
      inputFormat:
        "Two integer arrays `Student` (`n` elements) and `Cookie` (`m` elements).",
      outputFormat:
        "Return an integer representing the maximum number of satisfied students.",
      constraints: [
        "1 <= Student.length <= 3 * 10^4",
        "0 <= Cookie.length <= 3 * 10^4",
        "1 <= Student[i], Cookie[j] <= 2^31 - 1",
      ],
      examples: [
        {
          input: "Student = [1, 2, 3], Cookie = [1, 1]",
          output: "1",
          explanation:
            "Both cookies have size 1, so only the student requiring size >= 1 can be satisfied; students needing 2 and 3 cannot.",
        },
        {
          input: "Student = [1, 2], Cookie = [1, 2, 3]",
          output: "2",
          explanation:
            "Cookie 1 satisfies student 1 and cookie 2 satisfies student 2, satisfying all 2 students.",
        },
        {
          input: "Student = [4, 5, 1], Cookie = [6, 4, 2]",
          output: "3",
          explanation:
            "Cookie 2 satisfies student 1, cookie 4 satisfies student 4, and cookie 6 satisfies student 5.",
        },
      ],
      starterSignatureNote:
        "C++: `int findMaximumCookieStudents(vector<int>& Student, vector<int>& Cookie)` | Java: `public int findMaximumCookieStudents(int[] Student, int[] Cookie)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Sort Students + Linear Scan for Smallest Valid Cookie",
      intuition: {
        thinking:
          "If we satisfy easier-to-please students first and never waste an oversized cookie when a smaller valid cookie exists, we preserve larger cookies for greedier students. Without sorting `Cookie`, we have to scan all unused cookies for each student to locate the tightest valid cookie.",
        coreIdea:
          "Sort `Student` ascending and track a `used` boolean array of size `m` for `Cookie`. For each student `s`, scan every cookie `j` to pick the smallest unused `Cookie[j] >= s` and mark it used.",
        whyItWorks:
          "By the greedy exchange argument, giving student `s` the smallest cookie `>= s` leaves strictly larger cookies available for students with larger greed thresholds, never reducing total matches.",
      },
      visual: {
        title: "Unsorted Cookie Scan on Student = [1, 2, 3], Cookie = [1, 1]",
        caption: "Student 1 takes first cookie of size 1; subsequent students find no cookie >= 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Student[0] = 1",
              statusNote: "Scan cookies -> smallest unused >= 1 is Cookie[0]=1",
              cells: [
                { label: "Cookie[0]=1 (USED)", highlight: "success" },
                { label: "Cookie[1]=1 (free)", highlight: "dim" },
                { label: "count = 1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Student[1] = 2",
              statusNote: "Scan cookies -> remaining [1] < 2 (no match)",
              cells: [
                { label: "Cookie[0] (used)", highlight: "dim" },
                { label: "Cookie[1]=1 < 2", highlight: "error" },
                { label: "count = 1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Student[2] = 3",
              statusNote: "No cookie >= 3 exists",
              cells: [{ label: "Final count = 1", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "Used Cookie Flags",
            desc: "Boolean array preventing any cookie from being assigned to multiple students.",
          },
          {
            label: "Linear Best-Fit Search",
            desc: "Scans all M cookies per student to find the minimum Cookie[j] >= Student[i].",
          },
        ],
        walkthroughSteps: [
          "Sort Student ascending ([1, 2, 3]) and initialize used = [false, false].",
          "For Student[0] = 1, scan Cookie and match Cookie[0] = 1 -> mark used, count = 1.",
          "For Student[1] = 2 and Student[2] = 3, remaining unused cookies are smaller -> return 1.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `Student` in ascending order and initialize a boolean array `used` of length `Cookie.size()` to `false`.",
          "Initialize `satisfied = 0`.",
          "For each greed factor `need` in sorted `Student`, scan all `j` from `0` to `m - 1`.",
          "Pick the index `bestIdx` of an unused cookie with `Cookie[j] >= need` that minimizes `Cookie[j]`.",
          "If `bestIdx` was found, mark `used[bestIdx] = true` and increment `satisfied`; otherwise stop or continue; return `satisfied`.",
        ],
        pseudocode: `function findMaximumCookieStudents(Student, Cookie):
    sort(Student)
    used <- array of false of size len(Cookie)
    satisfied <- 0
    for need in Student:
        bestIdx <- -1
        for j from 0 to len(Cookie) - 1:
            if not used[j] and Cookie[j] >= need:
                if bestIdx == -1 or Cookie[j] < Cookie[bestIdx]:
                    bestIdx <- j
        if bestIdx != -1:
            used[bestIdx] <- true
            satisfied <- satisfied + 1
    return satisfied`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findMaximumCookieStudents(vector<int>& Student, vector<int>& Cookie) {
        sort(Student.begin(), Student.end());
        int m = static_cast<int>(Cookie.size());
        vector<bool> used(m, false);
        int satisfied = 0;

        for (int need : Student) {
            int bestIdx = -1;
            for (int j = 0; j < m; ++j) {
                if (!used[j] && Cookie[j] >= need) {
                    if (bestIdx == -1 || Cookie[j] < Cookie[bestIdx]) {
                        bestIdx = j;
                    }
                }
            }
            if (bestIdx != -1) {
                used[bestIdx] = true;
                satisfied++;
            } else {
                // Since Student is sorted ascending, no larger greed can match either
                break;
            }
        }
        return satisfied;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findMaximumCookieStudents(int[] Student, int[] Cookie) {
        Arrays.sort(Student);
        int m = Cookie.length;
        boolean[] used = new boolean[m];
        int satisfied = 0;

        for (int need : Student) {
            int bestIdx = -1;
            for (int j = 0; j < m; j++) {
                if (!used[j] && Cookie[j] >= need) {
                    if (bestIdx == -1 || Cookie[j] < Cookie[bestIdx]) {
                        bestIdx = j;
                    }
                }
            }
            if (bestIdx != -1) {
                used[bestIdx] = true;
                satisfied++;
            } else {
                break;
            }
        }
        return satisfied;
    }
}`,
        lineByLineNotes: [
          "Once no unused cookie can satisfy `need`, breaking early is valid because all subsequent students have greed `>= need`.",
          "Explicitly tracks `used[m]` because `Cookie` itself is left unsorted.",
        ],
        equivalenceNote:
          "Both C++ and Java sort `Student` and scan `Cookie` linearly for the smallest unused valid cookie.",
      },
      complexity: {
        time: "O(N log N + N * M)",
        space: "O(M)",
        timeExplanation: "Sorting `Student` takes `O(N log N)`, and each student scans up to `M` cookies (`O(N * M)`).",
        spaceExplanation: "Allocates a boolean `used` array of size `M`.",
      },
    },
    optimized: {
      label: "Dual Sorting + Two-Pointer Greedy Matching",
      intuition: {
        thinking:
          "Instead of re-scanning all cookies for every student to find the smallest cookie `>= Student[i]`, sorting `Cookie` once places cookies in ascending order so a single forward pointer never needs to backtrack.",
        coreIdea:
          "Sort both `Student` and `Cookie` in non-decreasing order. Maintain two pointers `s` (current student) and `c` (current cookie). Whenever `Cookie[c] >= Student[s]`, match them (`s++`) and advance `c++`; otherwise discard cookie `c` (`c++`) because it is too small for student `s` and all remaining students.",
        whyItWorks:
          "Because `Student` is sorted ascending, if `Cookie[c] < Student[s]`, `Cookie[c]` is also strictly smaller than every `Student[k]` for `k > s`, so discarding it is lossless. And assigning the first `Cookie[c] >= Student[s]` uses the smallest feasible cookie for `s`, preserving larger cookies for later students.",
        bruteForceBottleneck:
          "Repeatedly scanning the unsorted `Cookie` array costs `O(N * M)` time and `O(M)` extra `used` memory.",
        eliminatedWork:
          "Replaces the `N` linear scans and `used[]` array with one `O(M log M)` sort and a single monotonic two-pointer sweep.",
        techniqueUsed: "Sort both arrays + monotonic two-pointer greedy sweep.",
        comparisonWithBruteForce:
          "Improves time from `O(N * M)` (up to `9 * 10^8`) to `O(N log N + M log M)` while reducing extra space from `O(M)` to `O(1)` auxiliary.",
      },
      visual: {
        title: "Two-Pointer Sweep on Student = [1, 2, 3], Cookie = [1, 1]",
        caption: "Both arrays sorted ascending; s advances on match, c advances every step.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "s=0", value: "S:1 vs C:1 ✓", highlight: "success" },
            { index: "s=1", value: "S:2 vs C:1 ✗", highlight: "warn" },
            { index: "end", value: "c==2 -> Ans=1", highlight: "accent" },
          ],
          pointers: [
            { label: "matched (s=1)", cellIndex: 0, color: "success" },
            { label: "c exhausted", cellIndex: 2, color: "warn" },
          ],
        },
        components: [
          {
            label: "Student Pointer (s)",
            desc: "Advances only when the current cookie satisfies Student[s], directly counting satisfied students.",
          },
          {
            label: "Cookie Pointer (c)",
            desc: "Advances unconditionally each iteration—either consumed in a match or permanently too small.",
          },
        ],
        walkthroughSteps: [
          "Sort Student = [1, 2, 3] and Cookie = [1, 1]; set s = 0, c = 0.",
          "Cookie[0] (1) >= Student[0] (1): match! Advance s -> 1 and c -> 1.",
          "Cookie[1] (1) < Student[1] (2): discard cookie, advance c -> 2; loop ends with answer s = 1.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `Student` and `Cookie` in non-decreasing order.",
          "Initialize `s = 0` (student index) and `c = 0` (cookie index).",
          "While `s < Student.size()` and `c < Cookie.size()`:",
          "If `Cookie[c] >= Student[s]`, increment `s` (student satisfied). Always increment `c`.",
          "Return `s`, which equals the total count of satisfied students.",
        ],
        pseudocode: `function findMaximumCookieStudents(Student, Cookie):
    sort(Student)
    sort(Cookie)
    s <- 0, c <- 0
    while s < len(Student) and c < len(Cookie):
        if Cookie[c] >= Student[s]:
            s <- s + 1
        c <- c + 1
    return s`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findMaximumCookieStudents(vector<int>& Student, vector<int>& Cookie) {
        sort(Student.begin(), Student.end());
        sort(Cookie.begin(), Cookie.end());

        int s = 0;
        int c = 0;
        int n = static_cast<int>(Student.size());
        int m = static_cast<int>(Cookie.size());

        while (s < n && c < m) {
            if (Cookie[c] >= Student[s]) {
                s++;
            }
            c++;
        }
        return s;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findMaximumCookieStudents(int[] Student, int[] Cookie) {
        Arrays.sort(Student);
        Arrays.sort(Cookie);

        int s = 0;
        int c = 0;
        while (s < Student.length && c < Cookie.length) {
            if (Cookie[c] >= Student[s]) {
                s++;
            }
            c++;
        }
        return s;
    }
}`,
        lineByLineNotes: [
          "Returning `s` directly works because `s` increments by 1 if and only if a student receives a cookie.",
          "Handles empty `Cookie` (`m == 0`) immediately because the `while (s < n && c < m)` loop skips cleanly and returns `0`.",
        ],
        equivalenceNote:
          "Both C++ `std::sort` and Java `Arrays.sort` run the exact same monotonic two-pointer loop returning `s`.",
      },
      complexity: {
        time: "O(N log N + M log M)",
        space: "O(1) auxiliary (O(log N + log M) sort stack)",
        timeExplanation: "Sorting both arrays dominates; the two-pointer scan takes `O(N + M)` linear steps.",
        spaceExplanation: "In-place sorting requires only stack recursion overhead (`O(log N + log M)`) and two scalar pointers.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Sort Students + Linear Cookie Scan",
          optimized: "Dual Sort + Two-Pointer Greedy Scan",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N + N * M)",
          optimized: "O(N log N + M log M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(M)",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Leaves Cookie array order untouched",
          optimized: "Easily clears 3 * 10^4 scale constraints in milliseconds",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic O(N * M) worst case times out for 3 * 10^4 arrays",
          optimized: "Mutates input array ordering when sorting in-place",
        },
      ],
      preferableReason:
        "Sorting both arrays lets a monotonic two-pointer scan match each student with the smallest viable cookie in `O(N log N + M log M)` time.",
      tradeoffNote:
        "If callers require preserving input arrays unchanged, copy them first (`O(N + M)` space) before sorting.",
    },
    takeaways: {
      keyConcept:
        "Satisfying the least-greedy remaining student with the smallest cookie that meets their threshold is always globally optimal by an exchange argument.",
      algorithmicPattern: "Greedy Exchange + Sort and Two-Pointer Scan",
      commonMistakes: [
        "Sorting descending and greedily failing when a mid-sized cookie isn't matched properly, or incrementing `s` even when `Cookie[c] < Student[s]`.",
        "Assuming `Cookie` is non-empty; constraints allow `Cookie.length == 0`.",
      ],
      edgeCases: [
        "Empty cookie array (`Cookie = []`) must return `0`.",
        "Large `Student[i]` / `Cookie[j]` values up to `2^31 - 1` (compare directly without subtracting `Cookie[c] - Student[s]` to avoid overflow).",
      ],
      interviewTips: [
        "State the exchange argument clearly: if an optimal solution gave student `s` a larger cookie `C2` while leaving a smaller valid cookie `C1 >= s` unused or on a greedier student `s'`, swapping `C1` and `C2` remains valid.",
        "Note that `Arrays.sort(int[])` in Java uses Dual-Pivot Quicksort (`O(N^2)` worst case only on crafted inputs, average `O(N log N)`).",
      ],
      relatedProblemIds: ["lemonade-change", "fractional-knapsack", "n-meetings-in-one-room"],
    },
  },

  {
    id: "lemonade-change",
    sequenceNumber: 222,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--easy",
    topicTitle: "Easy",
    title: "Lemonade Change",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Arrays"],
    patternTags: ["Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/lemonade-change",
      leetcodeUrl: "https://leetcode.com/problems/lemonade-change/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/lemonade-change",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "At a lemonade stand where each cup costs `$5`, customers stand in a queue and pay sequentially with a `$5`, `$10`, or `$20` bill. Starting with an empty cash register, each customer must immediately receive exact change using only the bills collected from prior customers. Given `bills`, return `true` if every customer can receive proper change, or `false` otherwise.",
      inputFormat:
        "An integer array `bills` of length `n` where each `bills[i]` is `5`, `10`, or `20`.",
      outputFormat:
        "Return `true` if exact change can be given to all customers in order, otherwise `false`.",
      constraints: [
        "1 <= bills.length <= 10^5",
        "bills[i] is 5, 10, or 20",
      ],
      examples: [
        {
          input: "bills = [5, 5, 10, 5, 20]",
          output: "true",
          explanation:
            "Collect two $5 bills, exchange $5 for customer 3's $10, collect another $5 (register: two $5, one $10), then give $10 + $5 change for the $20 bill.",
        },
        {
          input: "bills = [5, 5, 10, 10, 20]",
          output: "false",
          explanation:
            "After customer 4, the register holds zero $5 bills and two $10 bills, so it cannot form $15 change for the final $20.",
        },
        {
          input: "bills = [5, 5, 10, 20]",
          output: "true",
          explanation:
            "Register has one $5 and one $10 after customer 3, which pays $15 change to customer 4.",
        },
      ],
      starterSignatureNote:
        "C++: `bool lemonadeChange(vector<int>& bills)` | Java: `public boolean lemonadeChange(int[] bills)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Physical Cash Drawer List Simulation",
      intuition: {
        thinking:
          "Literally simulating a cash drawer keeps every received bill in a list. When a customer hands over `$10` or `$20`, we linearly search the drawer to pull out the required change bills and remove them.",
        coreIdea:
          "Maintain an explicit dynamic list `drawer` storing individual bills (`5`, `10`, `20`). For `$10`, search and erase one `5`. For `$20`, greedily search for `10 + 5` first (since `5` bills are strictly more versatile than `10` bills) and fall back to erasing three `5`s.",
        whyItWorks:
          "Every bill in the register is tracked individually in arrival order, and preferring `$10 + $5` over `$5 + $5 + $5` maximizes remaining `$5` bills that are needed for future `$10` customers.",
      },
      visual: {
        title: "Cash Drawer List Simulation on [5, 5, 10, 5, 20]",
        caption: "Each bill is stored individually in a vector/list and removed when given as change.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "After [5, 5]",
              statusNote: "Append two $5 bills",
              cells: [{ label: "drawer = [5, 5]", highlight: "dim" }],
            },
            {
              stepTitle: "Customer $10",
              statusNote: "Search & erase one 5, push 10",
              cells: [{ label: "drawer = [5, 10]", highlight: "accent" }],
            },
            {
              stepTitle: "Customer $5 -> Customer $20",
              statusNote: "Drawer [5, 10, 5] -> erase 10 & 5, push 20",
              cells: [
                { label: "Change $15 OK", highlight: "success" },
                { label: "drawer = [5, 20]", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Drawer Array",
            desc: "Explicitly stores every individual bill currently inside the cash box, including $20 bills.",
          },
          {
            label: "Linear Search & Erase",
            desc: "Scans drawer items sequentially to locate and remove $5 or $10 change bills.",
          },
        ],
        walkthroughSteps: [
          "Push first two $5 bills -> drawer = [5, 5].",
          "For $10, linearly find and remove a $5, append $10 -> drawer = [5, 10].",
          "Push $5 -> [5, 10, 5]; for $20, remove one $10 and one $5, leaving [5, 20] -> return true.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty list `drawer`.",
          "For each `bill` in `bills`:",
          "If `bill == 5`, append `5` to `drawer`.",
          "If `bill == 10`, linearly search for a `5` in `drawer`; if missing return `false`, otherwise erase it and append `10`.",
          "If `bill == 20`, search for a `10` and a `5`: if both exist, erase both; else search for three `5`s and erase all three (or return `false`); append `20`.",
          "Return `true` after all customers succeed.",
        ],
        pseudocode: `function lemonadeChange(bills):
    drawer <- empty list
    for bill in bills:
        if bill == 5:
            drawer.add(5)
        else if bill == 10:
            if not removeOne(drawer, 5): return false
            drawer.add(10)
        else:
            if contains(drawer, 10) and contains(drawer, 5):
                removeOne(drawer, 10)
                removeOne(drawer, 5)
            else if count(drawer, 5) >= 3:
                removeThree(drawer, 5)
            else:
                return false
            drawer.add(20)
    return true`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
    bool eraseBill(vector<int>& drawer, int val) {
        auto it = find(drawer.begin(), drawer.end(), val);
        if (it == drawer.end()) return false;
        drawer.erase(it);
        return true;
    }

public:
    bool lemonadeChange(vector<int>& bills) {
        vector<int> drawer;
        for (int bill : bills) {
            if (bill == 5) {
                drawer.push_back(5);
            } else if (bill == 10) {
                if (!eraseBill(drawer, 5)) return false;
                drawer.push_back(10);
            } else {
                auto it10 = find(drawer.begin(), drawer.end(), 10);
                auto it5 = find(drawer.begin(), drawer.end(), 5);
                if (it10 != drawer.end() && it5 != drawer.end()) {
                    eraseBill(drawer, 10);
                    eraseBill(drawer, 5);
                } else if (count(drawer.begin(), drawer.end(), 5) >= 3) {
                    for (int k = 0; k < 3; ++k) eraseBill(drawer, 5);
                } else {
                    return false;
                }
                drawer.push_back(20);
            }
        }
        return true;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean lemonadeChange(int[] bills) {
        List<Integer> drawer = new ArrayList<>();
        for (int bill : bills) {
            if (bill == 5) {
                drawer.add(5);
            } else if (bill == 10) {
                if (!drawer.remove(Integer.valueOf(5))) return false;
                drawer.add(10);
            } else {
                int idx10 = drawer.indexOf(10);
                int idx5 = drawer.indexOf(5);
                if (idx10 != -1 && idx5 != -1) {
                    drawer.remove(Integer.valueOf(10));
                    drawer.remove(Integer.valueOf(5));
                } else {
                    int fives = 0;
                    for (int b : drawer) {
                        if (b == 5) fives++;
                    }
                    if (fives < 3) return false;
                    for (int k = 0; k < 3; k++) {
                        drawer.remove(Integer.valueOf(5));
                    }
                }
                drawer.add(20);
            }
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Java uses `drawer.remove(Integer.valueOf(5))` to remove by bill value rather than index.",
          "Deleting from the middle of a `vector` or `ArrayList` shifts remaining elements in `O(N)` per bill.",
        ],
        equivalenceNote:
          "Both implementations simulate the exact bill drawer array, choosing `10 + 5` before `5 + 5 + 5` for `$20` bills.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation: "Each `find` and `erase` takes `O(N)` over the growing drawer list across `N` customers.",
        spaceExplanation: "Stores up to `N` bill entries inside `drawer`.",
      },
    },
    optimized: {
      label: "Two-Counter Greedy Denomination Tracking",
      intuition: {
        thinking:
          "Bills of the same denomination are indistinguishable, and `$20` bills can never be given back as change for any valid `$5`, `$10`, or `$20` payment. We only care how many `$5` and `$10` bills are currently on hand.",
        coreIdea:
          "Replace the entire bill list with two integer counters `five` and `ten`. Update them in `O(1)` per customer, greedily prioritizing `$10 + $5` over three `$5`s when making `$15` change for a `$20`.",
        whyItWorks:
          "`$5` bills can make change for both `$10` and `$20`, whereas `$10` bills can only help make change for `$20`. Any schedule that could succeed by paying `5+5+5` instead of `10+5` retains strictly fewer `$5` bills and more `$10` bills—Wait: `5` can substitute for `10` in a `$20` transaction (`5+5`), while `10` can never substitute for `5` in a `$10` transaction! Therefore keeping more `$5` bills strictly dominates keeping `$10` bills.",
        bruteForceBottleneck:
          "Storing all individual bills in a dynamic list requires `O(N)` space and `O(N)` search/shift work per customer.",
        eliminatedWork:
          "Collapses the entire cash drawer into two scalar counters `five` and `ten`, removing list allocations and linear searches.",
        techniqueUsed: "Greedy denomination priority + constant-state register counters.",
        comparisonWithBruteForce:
          "Improves runtime from `O(N^2)` to strict `O(N)` and reduces auxiliary space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "Constant-Counter State Trace on [5, 5, 10, 5, 20]",
        caption: "Only two integers (five, ten) track all usable change in O(1) space.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Bills 1 & 2: $5, $5",
              statusNote: "five += 1 twice",
              cells: [
                { label: "five = 2", highlight: "accent" },
                { label: "ten = 0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Bill 3: $10",
              statusNote: "five-- , ten++",
              cells: [
                { label: "five = 1", highlight: "warn" },
                { label: "ten = 1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Bill 4: $5 -> Bill 5: $20",
              statusNote: "(2, 1) -> give 10+5 -> (1, 0)",
              cells: [
                { label: "five = 1", highlight: "success" },
                { label: "ten = 0", highlight: "success" },
                { label: "Valid: true", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "five & ten Counters",
            desc: "Tracks exact counts of $5 and $10 bills; $20 bills need not be counted since they never serve as change.",
          },
          {
            label: "Greedy $15 Change Rule",
            desc: "Always consumes (ten >= 1 && five >= 1) before falling back to (five >= 3).",
          },
        ],
        walkthroughSteps: [
          "Receive 5, 5 -> five = 2, ten = 0.",
          "Receive 10 -> give one $5 -> five = 1, ten = 1.",
          "Receive 5 -> five = 2, ten = 1; receive 20 -> pay $10 + $5 -> five = 1, ten = 0 -> return true.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `five = 0` and `ten = 0`.",
          "Iterate through each `bill` in `bills`:",
          "If `bill == 5`, increment `five`.",
          "Else if `bill == 10`: if `five == 0` return `false`; decrement `five` and increment `ten`.",
          "Else (`bill == 20`): if `ten > 0 && five > 0`, decrement both `ten` and `five`; else if `five >= 3`, subtract `3` from `five`; else return `false`.",
          "Return `true`.",
        ],
        pseudocode: `function lemonadeChange(bills):
    five <- 0, ten <- 0
    for bill in bills:
        if bill == 5:
            five <- five + 1
        else if bill == 10:
            if five == 0: return false
            five <- five - 1
            ten <- ten + 1
        else:
            if ten > 0 and five > 0:
                ten <- ten - 1
                five <- five - 1
            else if five >= 3:
                five <- five - 3
            else:
                return false
    return true`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool lemonadeChange(vector<int>& bills) {
        int five = 0;
        int ten = 0;

        for (int bill : bills) {
            if (bill == 5) {
                five++;
            } else if (bill == 10) {
                if (five == 0) return false;
                five--;
                ten++;
            } else {
                // Prefer $10 + $5 over three $5 bills to preserve versatile $5 bills
                if (ten > 0 && five > 0) {
                    ten--;
                    five--;
                } else if (five >= 3) {
                    five -= 3;
                } else {
                    return false;
                }
            }
        }
        return true;
    }
};`,
        java: `class Solution {
    public boolean lemonadeChange(int[] bills) {
        int five = 0;
        int ten = 0;

        for (int bill : bills) {
            if (bill == 5) {
                five++;
            } else if (bill == 10) {
                if (five == 0) return false;
                five--;
                ten++;
            } else {
                // Consume $10 + $5 first so more $5 bills stay available for future $10 bills
                if (ten > 0 && five > 0) {
                    ten--;
                    five--;
                } else if (five >= 3) {
                    five -= 3;
                } else {
                    return false;
                }
            }
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "We never track `$20` bills because maximum change needed is `$15`, so a `$20` bill can never be returned.",
          "Returning `false` immediately on insufficient change handles `[10, ...]` or `[20, ...]` as first customer in `O(1)` time.",
        ],
        equivalenceNote:
          "Both C++ and Java maintain identical `five` and `ten` scalar counts with the greedy `$10 + $5` preference.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Single pass over `bills` executing `O(1)` arithmetic per customer.",
        spaceExplanation: "Uses only two integer variables (`five` and `ten`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Explicit Cash Drawer Array",
          optimized: "Greedy Two-Counter Tracking",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Models arbitrary cash denominations directly in memory",
          optimized: "Passes 10^5 inputs instantaneously with zero heap allocation",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic erasing cost times out on 10^5 inputs",
          optimized: "Specialized to the fixed {5, 10, 20} denomination set",
        },
      ],
      preferableReason:
        "Two scalar counters (`five` and `ten`) eliminate `O(N)` drawer storage and `O(N^2)` list shifts while preserving optimal change-making.",
      tradeoffNote:
        "If the problem generalized to arbitrary coin denominations where greedy fails (e.g., `$1, $3, $4`), DP or backtracking would be required, whereas fixed `{5, 10, 20}` satisfies the greedy property.",
    },
    takeaways: {
      keyConcept:
        "`$5` bills are strictly more flexible than `$10` bills; always spend `$10 + $5` before `5 + 5 + 5` when giving `$15` change.",
      algorithmicPattern: "Greedy Choice with Dominance Ordering",
      commonMistakes: [
        "Paying three `$5` bills before checking `ten > 0 && five > 0` fails when subsequent customers pay `$10`.",
        "Forgetting to check `five > 0` alongside `ten > 0` before making `$15` change (`$10` alone cannot make `$15`).",
      ],
      edgeCases: [
        "First customer pays `$10` or `$20` when register is empty -> immediately returns `false`.",
        "Large register of `ten >= 2, five == 0` still cannot give `$15` change (`2 * 10 = 20`, no `$5` available).",
      ],
      interviewTips: [
        "Explain why `$20` counts are irrelevant and prove why `ten + five` strictly dominates `3 * five` for `$15` change.",
        "Clarify that order in the queue cannot be rearranged—each customer must receive change immediately upon paying.",
      ],
      relatedProblemIds: ["assign-cookies", "fractional-knapsack", "jump-game---i"],
    },
  },

  {
    id: "fractional-knapsack",
    sequenceNumber: 223,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--easy",
    topicTitle: "Easy",
    title: "Fractional Knapsack",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Mathematics"],
    patternTags: ["Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/fractional-knapsack",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You are given `n` items where item `i` has value `val[i]` and weight `wt[i]`, along with a knapsack of weight capacity `capacity` (`cap`). Unlike 0/1 Knapsack, you may break any item and take an arbitrary continuous fraction of it. Compute and return the maximum total value that fits inside the knapsack.",
      inputFormat:
        "Arrays `val` and `wt` of length `n`, plus a capacity integer `capacity` (C++: `vector<long long>&, vector<long long>&, long long`; Java: `int[], int[], long`).",
      outputFormat:
        "Return a `double` equal to the maximum achievable total value (accurate to within 1e-6 / 6 decimal places).",
      constraints: [
        "1 <= n = val.length = wt.length <= 10^5",
        "1 <= capacity <= 10^9",
        "1 <= val[i], wt[i] <= 10000",
      ],
      examples: [
        {
          input: "val = [60, 100, 120], wt = [10, 20, 30], capacity = 50",
          output: "240.000000",
          explanation:
            "Value-to-weight ratios are [6.0, 5.0, 4.0]. Take full item 0 (w=10, v=60), full item 1 (w=20, v=100), and 20/30 of item 2 (w=20, v=80) for total 240.",
        },
        {
          input: "val = [60, 100], wt = [10, 20], capacity = 50",
          output: "160.000000",
          explanation: "Total weight 10 + 20 = 30 <= 50, so all items fit completely for total value 160.",
        },
        {
          input: "val = [10, 20, 30], wt = [5, 10, 15], capacity = 100",
          output: "60.000000",
          explanation: "All items fit completely (total weight 30 <= 100), yielding 10 + 20 + 30 = 60.",
        },
      ],
      starterSignatureNote:
        "C++: `double fractionalKnapsack(vector<long long>& val, vector<long long>& wt, long long capacity)` | Java: `public double fractionalKnapsack(int[] val, int[] wt, long cap)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Repeated Linear Scan for Highest Value-per-Weight Item",
      intuition: {
        thinking:
          "Every unit of weight inside the knapsack should earn as much value per unit weight (`val[i] / wt[i]`) as possible. Without pre-sorting, we can repeatedly scan all unused items to pick whichever remaining item offers the highest density.",
        coreIdea:
          "Track a boolean `used[n]` array. In each step while `rem > 0`, scan all unused indices to locate the best ratio `val[j] * wt[best] > val[best] * wt[j]` using 64-bit cross-multiplication, then pack either the entire item (`wt[best] <= rem`) or the fractional remainder `rem / wt[best]`.",
        whyItWorks:
          "Because items are divisible, replacing any unit of lower-density weight with a unit of higher-density weight strictly increases total value, so greedily exhausting the highest-ratio item is exact.",
      },
      visual: {
        title: "Repeated Best-Ratio Rounds on val=[60,100,120], wt=[10,20,30], cap=50",
        caption: "Each round scans all unused items to select the highest value/weight ratio.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Round 1: Scan All -> Best Ratio = 60/10 = 6.0",
              statusNote: "Take full item 0",
              cells: [
                { label: "rem: 50 -> 40", highlight: "accent" },
                { label: "total = 60", highlight: "success" },
              ],
            },
            {
              stepTitle: "Round 2: Scan Remaining -> Best Ratio = 100/20 = 5.0",
              statusNote: "Take full item 1",
              cells: [
                { label: "rem: 40 -> 20", highlight: "accent" },
                { label: "total = 160", highlight: "success" },
              ],
            },
            {
              stepTitle: "Round 3: Take 20/30 of Item 2 (ratio 4.0)",
              statusNote: "Knapsack full",
              cells: [
                { label: "rem = 0", highlight: "dim" },
                { label: "total = 160 + 80 = 240", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "64-Bit Cross-Multiplication",
            desc: "Compares val[j] * wt[best] > val[best] * wt[j] to eliminate floating-point rounding drift in ratio ordering.",
          },
          {
            label: "Full vs Fractional Split",
            desc: "Adds integer val[best] directly when wt[best] <= rem and computes ratio only once on the final partial item.",
          },
        ],
        walkthroughSteps: [
          "Scan all 3 items: item 0 (6.0) beats item 1 (5.0) and item 2 (4.0); take all 10kg (+60), rem = 40.",
          "Scan unused items 1 and 2: item 1 (5.0) wins; take all 20kg (+100), rem = 20.",
          "Take remaining capacity 20kg of item 2: 120 * (20 / 30) = 80 -> return 240.0.",
        ],
      },
      algorithm: {
        steps: [
          "If `capacity <= 0`, return `0.0` immediately.",
          "Allocate `used[n]` initialized to `false`, `rem = capacity`, and `total = 0.0`.",
          "Repeat while `rem > 0`: scan `j = 0 .. n - 1` to find the unused item `best` maximizing `val[j] / wt[j]` via `val[j] * wt[best] > val[best] * wt[j]`.",
          "If no unused item exists, break. Mark `used[best] = true`.",
          "If `wt[best] <= rem`, add `val[best]` directly and subtract `wt[best]` from `rem`; else add `val[best] * (rem / wt[best])` and break.",
          "Return `total`.",
        ],
        pseudocode: `function fractionalKnapsack(val, wt, capacity):
    if capacity <= 0: return 0.0
    used <- array of false (size n)
    rem <- capacity, total <- 0.0
    while rem > 0:
        best <- -1
        for j from 0 to n - 1:
            if not used[j] and (best == -1 or val[j] * wt[best] > val[best] * wt[j]):
                best <- j
        if best == -1: break
        used[best] <- true
        if wt[best] <= rem:
            total <- total + val[best]
            rem <- rem - wt[best]
        else:
            total <- total + val[best] * (double(rem) / wt[best])
            rem <- 0
    return total`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    double fractionalKnapsack(vector<long long>& val, vector<long long>& wt, long long capacity) {
        if (capacity <= 0 || val.empty()) return 0.0;

        int n = static_cast<int>(val.size());
        vector<bool> used(n, false);
        long long rem = capacity;
        double total = 0.0;

        while (rem > 0) {
            int best = -1;
            for (int j = 0; j < n; ++j) {
                if (!used[j]) {
                    if (best == -1 || val[j] * wt[best] > val[best] * wt[j]) {
                        best = j;
                    }
                }
            }
            if (best == -1) break;
            used[best] = true;

            if (wt[best] <= rem) {
                total += static_cast<double>(val[best]);
                rem -= wt[best];
            } else {
                total += static_cast<double>(val[best]) * (static_cast<double>(rem) / static_cast<double>(wt[best]));
                rem = 0;
            }
        }
        return total;
    }
};`,
        java: `class Solution {
    public double fractionalKnapsack(int[] val, int[] wt, long cap) {
        if (cap <= 0 || val.length == 0) return 0.0;

        int n = val.length;
        boolean[] used = new boolean[n];
        long rem = cap;
        double total = 0.0;

        while (rem > 0) {
            int best = -1;
            for (int j = 0; j < n; j++) {
                if (!used[j]) {
                    if (best == -1 || (long) val[j] * wt[best] > (long) val[best] * wt[j]) {
                        best = j;
                    }
                }
            }
            if (best == -1) break;
            used[best] = true;

            if (wt[best] <= rem) {
                total += val[best];
                rem -= wt[best];
            } else {
                total += (double) val[best] * ((double) rem / wt[best]);
                rem = 0;
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Cross-multiplying `(long) val[j] * wt[best] > (long) val[best] * wt[j]` establishes an exact rational order with zero floating-point inaccuracy.",
          "Adding `val[best]` directly when `wt[best] <= rem` avoids spurious fraction rounding on whole items.",
        ],
        equivalenceNote:
          "Both C++ and Java repeatedly pick the highest exact `val / wt` item via 64-bit cross-multiplication.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation: "Up to `N` selection rounds each scan all `N` items linearly.",
        spaceExplanation: "Stores the `used[N]` boolean array.",
      },
    },
    optimized: {
      label: "Sort by Value-to-Weight Density + Single Linear Pack",
      intuition: {
        thinking:
          "Since item value-to-weight ratios never change as capacity decreases, sorting all items once in descending order of `val[i] / wt[i]` puts every selection in order upfront.",
        coreIdea:
          "Build an index array `[0 .. n - 1]` and sort it descending by `val[i] / wt[i]` using integer cross-multiplication (`val[a] * wt[b] > val[b] * wt[a]`). Then sweep left to right, taking whole items while `wt[idx] <= rem` and at most one partial fraction at the end.",
        whyItWorks:
          "A single `O(N log N)` sort establishes a strict weak ordering of all items by density, and the subsequent single scan consumes whole items without rounding until capacity is exhausted.",
        bruteForceBottleneck:
          "Re-scanning all `N` items in every round costs `O(N^2)` operations when capacity accommodates many items.",
        eliminatedWork:
          "Replaces `N` linear maximum scans with one `O(N log N)` sort followed by an `O(N)` greedy fill.",
        techniqueUsed: "Exact cross-multiplied density sort + linear greedy packing.",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N^2)` (timing out for `n = 10^5`) down to `O(N log N)` while preserving identical exactness.",
      },
      visual: {
        title: "Density-Sorted Greedy Fill on val=[60,100,120], wt=[10,20,30], cap=50",
        caption: "Sort indices once by val/wt descending, then fill greedily in one pass.",
        spec: {
          kind: "table-transform",
          beforeTitle: "Input Items (Unsorted)",
          beforeHeaders: ["Idx", "val", "wt", "val/wt"],
          beforeRows: [
            ["0", "60", "10", "6.0"],
            ["1", "100", "20", "5.0"],
            ["2", "120", "30", "4.0"],
          ],
          afterTitle: "Sorted Greedy Pack (cap = 50)",
          afterTables: [
            {
              name: "Selection Trace",
              headers: ["Item", "Take Wt", "Add Val", "Rem Cap"],
              rows: [
                ["idx 0 (6.0)", "10 (full)", "60.0", "40"],
                ["idx 1 (5.0)", "20 (full)", "100.0", "20"],
                ["idx 2 (4.0)", "20 / 30", "80.0", "0 -> 240.0"],
              ],
            },
          ],
        },
        components: [
          {
            label: "Exact Rational Comparator",
            desc: "Orders indices a and b via val[a] * wt[b] > val[b] * wt[a] without float division truncation.",
          },
          {
            label: "Single Partial Break",
            desc: "At most one item is split fractionally, immediately exhausting rem = 0 and stopping the loop.",
          },
        ],
        walkthroughSteps: [
          "Sort indices by val[i] / wt[i] descending -> order [0 (6.0), 1 (5.0), 2 (4.0)].",
          "Pack full item 0 (+60, rem=40) and full item 1 (+100, rem=20).",
          "Take fraction 20/30 of item 2 (+80, rem=0), break, and return 240.0.",
        ],
      },
      algorithm: {
        steps: [
          "If `capacity <= 0`, return `0.0`.",
          "Create index array `order = [0, 1, ..., n - 1]`.",
          "Sort `order` descending by `val[idx] / wt[idx]` using 64-bit cross-multiplication `val[a] * wt[b] > val[b] * wt[a]`.",
          "Initialize `rem = capacity` and `total = 0.0`.",
          "For each `idx` in `order`: if `wt[idx] <= rem`, add `val[idx]` and subtract `wt[idx]` from `rem`; else add `val[idx] * ((double)rem / wt[idx])` and break.",
          "Return `total`.",
        ],
        pseudocode: `function fractionalKnapsack(val, wt, capacity):
    if capacity <= 0: return 0.0
    order <- [0 .. n - 1]
    sort order descending by (val[a] * wt[b] > val[b] * wt[a])
    rem <- capacity, total <- 0.0
    for idx in order:
        if wt[idx] <= rem:
            total <- total + val[idx]
            rem <- rem - wt[idx]
        else:
            total <- total + val[idx] * (double(rem) / wt[idx])
            break
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

class Solution {
public:
    double fractionalKnapsack(vector<long long>& val, vector<long long>& wt, long long capacity) {
        if (capacity <= 0 || val.empty()) return 0.0;

        int n = static_cast<int>(val.size());
        vector<int> order(n);
        iota(order.begin(), order.end(), 0);

        sort(order.begin(), order.end(), [&](int a, int b) {
            // Strict weak ordering: exact cross-multiplication in 64-bit
            return val[a] * wt[b] > val[b] * wt[a];
        });

        long long rem = capacity;
        double total = 0.0;
        for (int idx : order) {
            if (wt[idx] <= rem) {
                total += static_cast<double>(val[idx]);
                rem -= wt[idx];
            } else {
                total += static_cast<double>(val[idx]) * (static_cast<double>(rem) / static_cast<double>(wt[idx]));
                break;
            }
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public double fractionalKnapsack(int[] val, int[] wt, long cap) {
        if (cap <= 0 || val.length == 0) return 0.0;

        int n = val.length;
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; i++) {
            order[i] = i;
        }

        // Long.compare avoids 32-bit int subtraction overflow in comparator
        Arrays.sort(order, (a, b) -> Long.compare((long) val[b] * wt[a], (long) val[a] * wt[b]));

        long rem = cap;
        double total = 0.0;
        for (int idx : order) {
            if (wt[idx] <= rem) {
                total += val[idx];
                rem -= wt[idx];
            } else {
                total += (double) val[idx] * ((double) rem / wt[idx]);
                break;
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Java uses `Long.compare` rather than subtracting `(long) ... - (long) ...` and casting to `int`, preventing sign inversion if differences exceed `2^31 - 1`.",
          "Breaking immediately after taking one fractional piece handles large `n = 10^5` inputs cleanly with zero wasted iterations.",
        ],
        equivalenceNote:
          "Both C++ `std::sort` and Java `Arrays.sort` produce identical exact density orderings and single-pass floating sums.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation: "Sorting `N` item indices takes `O(N log N)` comparisons followed by an `O(N)` greedy sweep.",
        spaceExplanation: "Stores the `order` index array of size `N` so input arrays `val` and `wt` stay unmodified.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeated Unsorted Best-Ratio Scan",
          optimized: "Ratio-Sorted Index Array + Single Pass",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Avoids sorting if capacity fills after 1-2 items",
          optimized: "Scales cleanly to N = 10^5 and capacity = 10^9",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades to O(N^2) when all items fit or N is large",
          optimized: "Allocates O(N) auxiliary index/pair array to preserve inputs",
        },
      ],
      preferableReason:
        "Sorting once by exact cross-multiplied `val / wt` cuts time from `O(N^2)` to `O(N log N)` without any floating-point comparison error.",
      tradeoffNote:
        "Recall that Greedy only works here because fractions are allowed; for indivisible items (0/1 Knapsack), Dynamic Programming (`O(N * W)`) is required.",
    },
    takeaways: {
      keyConcept:
        "In Fractional Knapsack, greedily packing highest `value / weight` density items first is provably optimal, and cross-multiplication keeps ratio comparisons exact.",
      algorithmicPattern: "Greedy Density Ordering",
      commonMistakes: [
        "Using `int` division `val[i] / wt[i]` instead of `double` or 64-bit cross-multiplication truncates ratios (`60/40 == 50/40 == 1`) and breaks tie ordering.",
        "Multiplying `val[a] * wt[b]` in 32-bit `int` overflows if values/weights exceed `46340`, or forgetting `capacity == 0` guard.",
      ],
      edgeCases: [
        "`capacity == 0` must immediately return `0.0` without dividing or taking items.",
        "Total weight of all items is less than `capacity`: all items are packed whole with zero fractional division loss.",
      ],
      interviewTips: [
        "Contrast Fractional Knapsack (Greedy `O(N log N)`) with 0/1 Knapsack (DP `O(N * W)`) by giving a counterexample where greedy fails on indivisible items (e.g., `cap=50`, items `(w=30,v=120)` and `(w=20,v=100)` + `(w=30,v=100)`).",
        "Mention why integer cross-multiplication `(long) val[b] * wt[a]` is safer than `double` ratios when sorting.",
      ],
      relatedProblemIds: ["assign-cookies", "lemonade-change", "job-sequencing-problem"],
    },
  },

  {
    id: "jump-game---i",
    sequenceNumber: 224,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--easy",
    topicTitle: "Easy",
    title: "Jump Game - I",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Dynamic Programming", "Arrays"],
    patternTags: ["Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/jump-game---i",
      leetcodeUrl: "https://leetcode.com/problems/jump-game/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/jump-game",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You are given a 0-indexed integer array `nums` where `nums[i]` specifies the maximum number of steps you can jump forward from index `i`. Starting at index `0`, determine whether it is possible to reach the last index (`nums.length - 1`).",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^4`) with non-negative jump capacities.",
      outputFormat:
        "Return `true` if index `n - 1` is reachable from index `0`, otherwise `false`.",
      constraints: [
        "1 <= nums.length <= 10^4",
        "0 <= nums[i] <= 10^5",
      ],
      examples: [
        {
          input: "nums = [2, 3, 1, 1, 4]",
          output: "true",
          explanation: "Jump 1 step from index 0 to index 1, then 3 steps from index 1 to the last index 4.",
        },
        {
          input: "nums = [3, 2, 1, 0, 4]",
          output: "false",
          explanation: "Every reachable path stalls at index 3 where nums[3] == 0, preventing reaching index 4.",
        },
        {
          input: "nums = [5, 3, 2, 1, 0]",
          output: "true",
          explanation: "From index 0 (nums[0] = 5), you can jump up to 5 steps and immediately reach index 4.",
        },
      ],
      starterSignatureNote:
        "C++: `bool canJump(vector<int>& nums)` | Java: `public boolean canJump(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Bottom-Up Reachability Dynamic Programming",
      intuition: {
        thinking:
          "If we want to know whether index `n - 1` is reachable from index `0`, we can mark `reachable[0] = true` and propagate reachability forward from every reachable index `i` to all targets `i + 1 .. i + nums[i]`.",
        coreIdea:
          "Maintain a boolean DP array `dp[0 .. n - 1]` with `dp[0] = true`. For each `i`, if `dp[i]` is true, mark `dp[j] = true` for every `j` in `[i + 1, min(n - 1, i + nums[i])]`. Return `dp[n - 1]`.",
        whyItWorks:
          "Since jumps only move forward (`j > i`), computing `dp` left-to-right guarantees all predecessors of `i` have already been evaluated before deciding whether `i` can propagate further.",
      },
      visual: {
        title: "Bottom-Up Reachability DP on [2, 3, 1, 1, 4]",
        caption: "Each reachable index marks all forward indices within nums[i] steps.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0 (2)", value: "T", highlight: "success" },
            { index: "1 (3)", value: "T", highlight: "success" },
            { index: "2 (1)", value: "T", highlight: "success" },
            { index: "3 (1)", value: "T", highlight: "accent" },
            { index: "4 (4)", value: "T", highlight: "success" },
          ],
          pointers: [
            { label: "i=1 marks 2..4", cellIndex: 1, color: "accent" },
            { label: "target dp[4]=T", cellIndex: 4, color: "success" },
          ],
        },
        components: [
          {
            label: "DP Reachability Array",
            desc: "dp[k] is true iff index k can be reached via some sequence of valid jumps from 0.",
          },
          {
            label: "Forward Fan-Out Loop",
            desc: "Inner loop marks up to nums[i] future positions per reachable index i.",
          },
        ],
        walkthroughSteps: [
          "Initialize dp = [T, F, F, F, F].",
          "From i = 0 (nums[0]=2), mark dp[1] = T and dp[2] = T.",
          "From i = 1 (nums[1]=3), mark dp[2..4] = T; dp[4] becomes T so return true.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = nums.length`; create boolean array `dp` of size `n` initialized to `false`, with `dp[0] = true`.",
          "Iterate `i` from `0` to `n - 1`.",
          "If `!dp[i]`, skip `i` (or return `false`, since if `i` isn't reachable via earlier jumps no jump skips over `i` without first reaching `i`? Actually an earlier index could jump over `i`, so only skip `!dp[i]`!).",
          "Let `limit = min(n - 1, i + nums[i])`; for `j = i + 1` to `limit`, set `dp[j] = true`.",
          "If `dp[n - 1]` becomes `true`, return `true` early; return `dp[n - 1]` at the end.",
        ],
        pseudocode: `function canJump(nums):
    n <- len(nums)
    dp <- array of false (size n)
    dp[0] <- true
    for i from 0 to n - 1:
        if not dp[i]: continue
        limit <- min(n - 1, i + nums[i])
        for j from i + 1 to limit:
            dp[j] <- true
        if dp[n - 1]: return true
    return dp[n - 1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    bool canJump(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        vector<bool> dp(n, false);
        dp[0] = true;

        for (int i = 0; i < n; ++i) {
            if (!dp[i]) continue;
            int limit = min(n - 1, i + nums[i]);
            for (int j = i + 1; j <= limit; ++j) {
                dp[j] = true;
            }
            if (dp[n - 1]) return true;
        }
        return dp[n - 1];
    }
};`,
        java: `class Solution {
    public boolean canJump(int[] nums) {
        int n = nums.length;
        boolean[] dp = new boolean[n];
        dp[0] = true;

        for (int i = 0; i < n; i++) {
            if (!dp[i]) continue;
            int limit = Math.min(n - 1, i + nums[i]);
            for (int j = i + 1; j <= limit; j++) {
                dp[j] = true;
            }
            if (dp[n - 1]) return true;
        }
        return dp[n - 1];
    }
}`,
        lineByLineNotes: [
          "Clamping `limit = min(n - 1, i + nums[i])` prevents out-of-bounds writes when `nums[i]` is large (up to `10^5`).",
          "Whenever `dp[n - 1]` turns `true`, returning early saves remaining iterations on reachable arrays, though unreachable cases still scan up to `O(N^2)`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical forward DP state propagation over `dp[0 .. n - 1]`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation: "In cases like `[n, n-1, ..., 1, 0, 1]` that stall before the end, the inner loop marks `O(N)` entries across `O(N)` outer indices.",
        spaceExplanation: "Allocates the `dp` boolean array of length `N`.",
      },
    },
    optimized: {
      label: "Greedy Farthest-Reach Prefix Scan",
      intuition: {
        thinking:
          "Notice that the reachable indices from index `0` always form a contiguous prefix `[0 .. maxReach]`: if you can jump to `k`, you can also choose a shorter jump from the same index to land on any index `< k`. Thus we never need an entire `dp[]` array—only a single integer `maxReach`!",
        coreIdea:
          "Maintain `maxReach = 0` while scanning `i` from `0` to `n - 1`. If `i > maxReach`, index `i` (and everything beyond it) is unreachable, so return `false`. Otherwise extend `maxReach = max(maxReach, i + nums[i])`, returning `true` as soon as `maxReach >= n - 1`.",
        whyItWorks:
          "By induction, if `[0 .. maxReach]` is completely reachable after indices `0 .. i - 1`, and `i <= maxReach`, then index `i` is reachable and makes `[i .. i + nums[i]]` reachable too, keeping the reachable set a contiguous prefix `[0 .. max(maxReach, i + nums[i])]`.",
        bruteForceBottleneck:
          "Storing a boolean `dp[N]` array and repeatedly marking overlapping subintervals `[i+1 .. limit]` wastes `O(N^2)` time and `O(N)` memory.",
        eliminatedWork:
          "Replaces the `dp[]` array and inner marking loop with a single running maximum `maxReach`.",
        techniqueUsed: "Greedy prefix invariant (`maxReach` frontier).",
        comparisonWithBruteForce:
          "Drops time complexity from `O(N^2)` to `O(N)` and auxiliary space from `O(N)` down to `O(1)`.",
      },
      visual: {
        title: "Greedy maxReach Frontier on [2, 3, 1, 1, 4]",
        caption: "Prefix [0..maxReach] expands from 2 to 4 at index 1, immediately reaching the end.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "2 (reach 2)", highlight: "accent" },
            { index: "1", value: "3 (reach 4)", highlight: "success" },
            { index: "2", value: "1", highlight: "dim" },
            { index: "3", value: "1", highlight: "dim" },
            { index: "4", value: "4 (target)", highlight: "success" },
          ],
          pointers: [
            { label: "i = 1", cellIndex: 1, color: "accent" },
            { label: "maxReach = 4 >= n-1", cellIndex: 4, color: "success" },
          ],
          bracket: { from: 0, to: 4, label: "Contiguous Reachable Prefix [0..4]" },
        },
        components: [
          {
            label: "Reachable Prefix Invariant",
            desc: "Every index <= maxReach is guaranteed reachable; encountering i > maxReach immediately proves failure.",
          },
          {
            label: "Early Exit Check",
            desc: "Stops the scan the instant maxReach >= n - 1.",
          },
        ],
        walkthroughSteps: [
          "Start at i = 0 with maxReach = 0 -> i <= maxReach, update maxReach = max(0, 0 + 2) = 2.",
          "At i = 1 (1 <= 2), update maxReach = max(2, 1 + 3) = 4.",
          "Since maxReach (4) >= n - 1 (4), immediately return true.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `maxReach = 0` and let `n = nums.length`.",
          "Loop `i` from `0` to `n - 1`:",
          "If `i > maxReach`, return `false` (gap encountered before index `i`).",
          "Update `maxReach = max(maxReach, i + nums[i])`.",
          "If `maxReach >= n - 1`, return `true`.",
          "Return `true` after the loop.",
        ],
        pseudocode: `function canJump(nums):
    maxReach <- 0
    for i from 0 to len(nums) - 1:
        if i > maxReach:
            return false
        maxReach <- max(maxReach, i + nums[i])
        if maxReach >= len(nums) - 1:
            return true
    return true`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    bool canJump(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int maxReach = 0;

        for (int i = 0; i < n; ++i) {
            if (i > maxReach) {
                return false;
            }
            maxReach = max(maxReach, i + nums[i]);
            if (maxReach >= n - 1) {
                return true;
            }
        }
        return true;
    }
};`,
        java: `class Solution {
    public boolean canJump(int[] nums) {
        int n = nums.length;
        int maxReach = 0;

        for (int i = 0; i < n; i++) {
            if (i > maxReach) {
                return false;
            }
            maxReach = Math.max(maxReach, i + nums[i]);
            if (maxReach >= n - 1) {
                return true;
            }
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Checking `if (i > maxReach) return false;` BEFORE updating `maxReach` ensures we never use an unreachable index's jump length.",
          "Because `nums.length <= 10^4` and `nums[i] <= 10^5`, `i + nums[i]` fits easily inside 32-bit `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java track the identical scalar `maxReach` frontier with early success and failure exits.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Single forward scan across at most `N` array indices.",
        spaceExplanation: "Uses only a single scalar integer `maxReach`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Bottom-Up Reachability DP",
          optimized: "Greedy Farthest-Reach Frontier",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Generalizes directly if jumps could skip positions unevenly (non-contiguous ranges)",
          optimized: "Optimal single pass with O(1) memory and instant early termination",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic marking work on large unreachable arrays",
          optimized: "Relies on each jump covering a contiguous range [i+1 .. i+nums[i]]",
        },
      ],
      preferableReason:
        "Because every jump covers a contiguous interval `[i, i + nums[i]]`, tracking only the right boundary `maxReach` collapses DP into `O(N)` time and `O(1)` space.",
      tradeoffNote:
        "Note how Jump Game I only asks *whether* the end is reachable (`O(1)` state), while Jump Game II asks for the *minimum number of jumps* (requiring BFS level boundaries `[l, r]`).",
    },
    takeaways: {
      keyConcept:
        "Reachable indices starting from index 0 always form a contiguous prefix `[0 .. maxReach]`, so a single maximum reach boundary suffices.",
      algorithmicPattern: "Greedy Reachability Frontier",
      commonMistakes: [
        "Updating `maxReach` before checking `i > maxReach` falsely revives reachability from an unreachable island beyond a zero trap.",
        "Failing on single-element input `[0]` by requiring `nums[0] > 0` instead of recognizing index `0 == n - 1` is already reached.",
      ],
      edgeCases: [
        "Single-element array `nums = [0]` must return `true` (start == end).",
        "Array starting with `0` and length > 1 (`[0, 2, 3]`) stalls at `i = 1 > maxReach (0)` and returns `false`.",
      ],
      interviewTips: [
        "Also mention the backward-greedy alternative (shift `goal = n - 1` leftward whenever `i + nums[i] >= goal`), which runs in `O(N)` time and `O(1)` space too.",
        "Bridge directly into Jump Game II when asked: instead of one `maxReach`, maintain current jump window `[l, r]`.",
      ],
      relatedProblemIds: ["jump-game-ii", "assign-cookies", "lemonade-change"],
    },
  },

  {
    id: "shortest-job-first",
    sequenceNumber: 225,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--scheduling-and-interval-problems",
    topicTitle: "Scheduling and Interval Problems",
    title: "Shortest Job First",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Arrays"],
    patternTags: ["Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/shortest-job-first",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "All `n` processes arrive at time `0` with execution burst times given in array `bt`. Under the non-preemptive Shortest Job First (SJF) scheduling policy, the CPU always runs the waiting process with the smallest burst time next. A process's waiting time equals the sum of burst times of all processes executed before it. Compute and return the floor of the average waiting time across all `n` processes.",
      inputFormat:
        "An integer array `bt` of length `n` (`1 <= n <= 10^5`) representing process burst times.",
      outputFormat:
        "Return a 64-bit integer (`long long` / `long`) equal to `floor(totalWaitingTime / n)`.",
      constraints: [
        "1 <= n <= 10^5",
        "1 <= bt[i] <= 10^5",
      ],
      examples: [
        {
          input: "bt = [4, 1, 3, 7, 2]",
          output: "4",
          explanation:
            "Sorted execution order is [1, 2, 3, 4, 7], giving waiting times [0, 1, 3, 6, 10]. Total waiting time = 20, floor(20 / 5) = 4.",
        },
        {
          input: "bt = [1, 2, 3, 4]",
          output: "2",
          explanation:
            "Sorted order [1, 2, 3, 4] has waiting times [0, 1, 3, 6], total = 10, floor(10 / 4) = 2.",
        },
        {
          input: "bt = [9, 3, 1, 8, 2]",
          output: "4",
          explanation:
            "Sorted order [1, 2, 3, 8, 9] has waiting times [0, 1, 3, 6, 14], total = 24, floor(24 / 5) = 4.",
        },
      ],
      starterSignatureNote:
        "C++: `long long solve(vector<int>& bt)` | Java: `public long solve(int[] bt)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Repeated Linear Minimum Selection Simulation",
      intuition: {
        thinking:
          "Without pre-sorting `bt`, we can directly simulate the SJF dispatcher: at each CPU idle point, scan every unscheduled process to find the one with the minimum burst time, add the current clock time to `totalWait`, and advance the clock by its burst time.",
        coreIdea:
          "Maintain a `scheduled[n]` boolean array, `elapsed = 0`, and `totalWait = 0` (64-bit integers). Repeat `n` times: scan all `n` indices to find the smallest unscheduled `bt[j]`, accumulate `totalWait += elapsed`, advance `elapsed += bt[j]`, and mark `scheduled[j] = true`.",
        whyItWorks:
          "Simulating the SJF rule directly executes jobs in exact non-decreasing burst order, accumulating the waiting time prefix sum accurately in 64-bit arithmetic.",
      },
      visual: {
        title: "SJF Dispatch Gantt Timeline on bt = [4, 1, 3, 7, 2]",
        caption: "Each step scans all unscheduled jobs to pick the shortest remaining burst time.",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "CPU Time (units 0..17)",
          rows: [
            {
              lane: "CPU Schedule",
              segments: [
                { label: "1", startPct: 0, widthPct: 5.9, tone: "success" },
                { label: "2", startPct: 5.9, widthPct: 11.8, tone: "accent" },
                { label: "3", startPct: 17.7, widthPct: 17.6, tone: "warn" },
                { label: "4", startPct: 35.3, widthPct: 23.5, tone: "accent" },
                { label: "7", startPct: 58.8, widthPct: 41.2, tone: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Linear Min Dispatcher",
            desc: "Scans all N processes at each dispatch slot to pick the minimum unscheduled burst time.",
          },
          {
            label: "64-Bit Accumulators",
            desc: "elapsed and totalWait use 64-bit integers because totalWait can reach ~5 * 10^14.",
          },
        ],
        walkthroughSteps: [
          "Pick shortest job (1) at t=0: wait += 0, clock -> 1.",
          "Pick next shortest (2) at t=1: wait += 1, clock -> 3; then (3) at t=3: wait += 3, clock -> 6.",
          "Run (4) at t=6 (wait += 6) and (7) at t=10 (wait += 10): totalWait = 20, floor(20/5) = 4.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = bt.length`; allocate `used[n]` initialized to `false`.",
          "Initialize 64-bit integers `elapsed = 0` and `totalWait = 0`.",
          "Loop `step` from `0` to `n - 1`: linearly scan `j = 0 .. n - 1` for the unscheduled index `best` with minimal `bt[j]`.",
          "Mark `used[best] = true`, add `elapsed` to `totalWait`, and add `bt[best]` to `elapsed`.",
          "Return `totalWait / n`.",
        ],
        pseudocode: `function solve(bt):
    n <- len(bt)
    used <- array of false (size n)
    elapsed <- 0 (64-bit), totalWait <- 0 (64-bit)
    for step from 0 to n - 1:
        best <- -1
        for j from 0 to n - 1:
            if not used[j] and (best == -1 or bt[j] < bt[best]):
                best <- j
        used[best] <- true
        totalWait <- totalWait + elapsed
        elapsed <- elapsed + bt[best]
    return totalWait / n`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    long long solve(vector<int>& bt) {
        int n = static_cast<int>(bt.size());
        vector<bool> used(n, false);
        long long elapsed = 0;
        long long totalWait = 0;

        for (int step = 0; step < n; ++step) {
            int best = -1;
            for (int j = 0; j < n; ++j) {
                if (!used[j] && (best == -1 || bt[j] < bt[best])) {
                    best = j;
                }
            }
            used[best] = true;
            totalWait += elapsed;
            elapsed += bt[best];
        }
        return totalWait / n;
    }
};`,
        java: `class Solution {
    public long solve(int[] bt) {
        int n = bt.length;
        boolean[] used = new boolean[n];
        long elapsed = 0;
        long totalWait = 0;

        for (int step = 0; step < n; step++) {
            int best = -1;
            for (int j = 0; j < n; j++) {
                if (!used[j] && (best == -1 || bt[j] < bt[best])) {
                    best = j;
                }
            }
            used[best] = true;
            totalWait += elapsed;
            elapsed += bt[best];
        }
        return totalWait / n;
    }
}`,
        lineByLineNotes: [
          "`totalWait` and `elapsed` are 64-bit (`long long` / `long`) because with `n = 10^5` and `bt[i] = 10^5`, `totalWait` approaches `5 * 10^14`, far exceeding 32-bit `int`.",
          "Integer division `totalWait / n` naturally returns the exact floor since `totalWait >= 0` and `n > 0`.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical `O(N^2)` minimum selection with 64-bit prefix waiting-time accumulation.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation: "Selection-sort style scanning takes `N` passes of length `N`.",
        spaceExplanation: "Tracks `used[N]` boolean flags.",
      },
    },
    optimized: {
      label: "Sort Ascending + 64-Bit Prefix Waiting Sum",
      intuition: {
        thinking:
          "Because every process is already waiting at `t = 0`, SJF simply executes processes sorted in ascending order of burst time. Sorting `bt` once eliminates all repeated minimum scans.",
        coreIdea:
          "Sort `bt` ascending (`O(N log N)`). Then iterate through sorted `bt` once, adding `elapsed` to `totalWait` before adding `bt[i]` to `elapsed` (using 64-bit integers). Return `totalWait / n`.",
        whyItWorks:
          "In total waiting time `sum_{i=0..n-1} (n - 1 - i) * bt[i]`, earlier positions carry larger weights `(n - 1 - i)`. By the rearrangement inequality, pairing larger weights with smaller burst times strictly minimizes total (and therefore average) waiting time.",
        bruteForceBottleneck:
          "Re-scanning all `N` jobs at every step takes `O(N^2)` operations and allocates `used[N]`.",
        eliminatedWork:
          "Replaces repeated selection scans with a single `O(N log N)` sort and an `O(N)` prefix accumulation.",
        techniqueUsed: "Ascending Burst-Time Sort + Prefix Waiting Sum.",
        comparisonWithBruteForce:
          "Cuts runtime from `O(N^2)` (timing out at `n = 10^5`) to `O(N log N)` and drops auxiliary space to `O(1)` beyond sort stack.",
      },
      visual: {
        title: "Sorted SJF Execution Timeline on [4, 1, 3, 7, 2] -> [1, 2, 3, 4, 7]",
        caption: "Waiting times are prefix sums [0, 1, 3, 6, 10], summing to 20 -> 20/5 = 4.",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "Elapsed Time (t = 0..17)",
          rows: [
            {
              lane: "Sorted Order",
              segments: [
                { label: "bt=1 (w=0)", startPct: 0, widthPct: 5.9, tone: "success" },
                { label: "bt=2 (w=1)", startPct: 5.9, widthPct: 11.8, tone: "success" },
                { label: "bt=3 (w=3)", startPct: 17.7, widthPct: 17.6, tone: "accent" },
                { label: "bt=4 (w=6)", startPct: 35.3, widthPct: 23.5, tone: "warn" },
                { label: "bt=7 (w=10)", startPct: 58.8, widthPct: 41.2, tone: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Sorted Burst Sequence",
            desc: "Arranges [1, 2, 3, 4, 7] so smaller burst times precede larger ones, minimizing cumulative wait.",
          },
          {
            label: "Floor Division",
            desc: "totalWait / n = 20 / 5 = 4; integer division truncates cleanly toward floor for positive totals.",
          },
        ],
        walkthroughSteps: [
          "Sort bt ascending -> [1, 2, 3, 4, 7].",
          "Accumulate waiting times at each start: 0 + 1 + 3 + 6 + 10 = 20 (elapsed reaches 17).",
          "Return floor(20 / 5) = 4.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `bt` in non-decreasing order (`O(N log N)`).",
          "Initialize 64-bit `elapsed = 0` and `totalWait = 0`.",
          "For each burst time `t` in sorted `bt`: add `elapsed` to `totalWait`, then add `t` to `elapsed`.",
          "Return `totalWait / bt.length`.",
        ],
        pseudocode: `function solve(bt):
    sort(bt)
    elapsed <- 0 (64-bit), totalWait <- 0 (64-bit)
    for t in bt:
        totalWait <- totalWait + elapsed
        elapsed <- elapsed + t
    return totalWait / len(bt)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    long long solve(vector<int>& bt) {
        sort(bt.begin(), bt.end());

        long long elapsed = 0;
        long long totalWait = 0;
        for (int burst : bt) {
            totalWait += elapsed;
            elapsed += burst;
        }
        return totalWait / static_cast<long long>(bt.size());
    }
};`,
        java: `import java.util.*;

class Solution {
    public long solve(int[] bt) {
        Arrays.sort(bt);

        long elapsed = 0;
        long totalWait = 0;
        for (int burst : bt) {
            totalWait += elapsed;
            elapsed += burst;
        }
        return totalWait / bt.length;
    }
}`,
        lineByLineNotes: [
          "Updating `totalWait += elapsed` BEFORE `elapsed += burst` ensures the first process waits `0` units and the last process waits the sum of all previous bursts.",
          "Wait sum `totalWait` must be 64-bit (`long long` / `long`) even though individual elements of `bt` are 32-bit `int`.",
        ],
        equivalenceNote:
          "Both C++ `long long` and Java `long` run identical ascending sorts and 64-bit prefix wait accumulations.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(1) auxiliary (O(log N) sort stack)",
        timeExplanation: "Sorting `bt` takes `O(N log N)` time, followed by a single `O(N)` pass.",
        spaceExplanation: "In-place sort uses only `O(log N)` stack frames and two 64-bit accumulators.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeated Minimum Scan Simulation",
          optimized: "Sort Ascending + Prefix Waiting Sum",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Preserves original array order",
          optimized: "Handles 10^5 processes cleanly in one pass after sorting",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic scan times out for N = 10^5",
          optimized: "Sorts input array in-place (copy first if immutability is required)",
        },
      ],
      preferableReason:
        "Sorting upfront replaces repeated `O(N)` minimum searches with an `O(N log N)` sort and linear prefix scan while avoiding `O(N)` visited storage.",
      tradeoffNote:
        "When processes arrive at *different* release times rather than all at `t = 0`, a Min-Heap (Priority Queue) over currently available processes is needed instead of a single upfront sort.",
    },
    takeaways: {
      keyConcept:
        "When all jobs arrive at `t = 0`, Shortest Job First minimizes total waiting time by sorting burst times ascending and summing prefix times in 64-bit precision.",
      algorithmicPattern: "Greedy Exchange / Rearrangement Inequality Scheduling",
      commonMistakes: [
        "Using 32-bit `int` for `totalWait` or `elapsed` overflows on `N = 10^5, bt[i] = 10^5` (sum reaches `~5 * 10^14`).",
        "Returning average *turnaround time* (`waiting + burst`) instead of average *waiting time* (`elapsed` before running the job).",
      ],
      edgeCases: [
        "Single process `bt = [100]` waits `0` time -> returns `0`.",
        "Large arrays (`N = 10^5`, `bt[i] = 10^5`) require 64-bit `long long` / `long` for both `elapsed` and `totalWait`.",
      ],
      interviewTips: [
        "Prove optimality via an adjacent inversion swap: swapping `(a, b)` where `a > b` reduces the second job's waiting time while leaving all subsequent jobs' start times unchanged, strictly decreasing total wait by `a - b`.",
        "Mention the OS scheduling distinction between non-preemptive SJF (all arrive at 0) and SRTF (preemptive shortest remaining time first with staggered arrivals).",
      ],
      relatedProblemIds: ["job-sequencing-problem", "n-meetings-in-one-room", "minimum-number-of-platforms-required-for-a-railway"],
    },
  },

  {
    id: "job-sequencing-problem",
    sequenceNumber: 226,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--scheduling-and-interval-problems",
    topicTitle: "Scheduling and Interval Problems",
    title: "Job sequencing Problem",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Arrays"],
    patternTags: ["Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/job-sequencing-problem",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/job-sequencing-problem",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "You are given a 2D array `Jobs` of size `N x 3`, where `Jobs[i] = [JobID, Deadline, Profit]`. Every job requires exactly 1 unit of time to finish, only one job can execute at a time, and a job earns its `Profit` only if completed on or before `Deadline` (time slots `1, 2, ..., Deadline`). Find both the count of scheduled jobs and the maximum total profit achievable.",
      inputFormat:
        "A 2D integer array `Jobs` (`N` rows, each `[JobID, Deadline, Profit]`).",
      outputFormat:
        "Return a 2-element array `[count, maxProfit]` representing the number of jobs completed and the maximum total profit.",
      constraints: [
        "1 <= N <= 10^4",
        "1 <= Deadline <= N",
        "1 <= Profit <= 500",
      ],
      examples: [
        {
          input: "Jobs = [[1, 4, 20], [2, 1, 10], [3, 1, 40], [4, 1, 30]]",
          output: "[2, 60]",
          explanation:
            "Schedule Job 3 (profit 40) at slot t=1 and Job 1 (profit 20) within its deadline t<=4. Total jobs = 2, profit = 60.",
        },
        {
          input: "Jobs = [[1, 2, 100], [2, 1, 19], [3, 2, 27], [4, 1, 25], [5, 1, 15]]",
          output: "[2, 127]",
          explanation:
            "Schedule Job 1 (deadline 2, profit 100) at slot t=2 and Job 3 (deadline 2, profit 27) at slot t=1. Total profit = 127.",
        },
        {
          input: "Jobs = [[1, 1, 100], [2, 2, 200], [3, 3, 300], [4, 4, 400]]",
          output: "[4, 1000]",
          explanation:
            "Each job fits its own deadline slot (t=1, 2, 3, 4), earning 100 + 200 + 300 + 400 = 1000.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> JobScheduling(vector<vector<int>>& Jobs)` | Java: `public int[] JobScheduling(int[][] Jobs)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Sort by Profit Descending + Linear Latest-Slot Scan",
      intuition: {
        thinking:
          "To maximize total profit, higher-profit jobs deserve priority. Once we decide to include a job with deadline `d`, placing it as late as possible (`d`, `d - 1`, ..., `1`) leaves earlier slots open for tighter-deadline jobs.",
        coreIdea:
          "Sort `Jobs` by `Profit` descending. Maintain a `slotOccupied` array of size `min(maxDeadline, N) + 1`. For each job, linearly scan `t` backwards from `min(deadline, N)` down to `1` and assign the job to the first free slot.",
        whyItWorks:
          "Sorting by profit ensures no lower-profit job ever displaces a higher-profit one, and delaying each scheduled job to the latest free slot `<= deadline` preserves earlier slots `[1 .. t - 1]` for jobs that cannot be delayed.",
      },
      visual: {
        title: "Greedy Profit-Sorted Slot Allocation on Example 1",
        caption: "Sorted by profit: Job3(d=1,p=40), Job4(d=1,p=30), Job1(d=4,p=20), Job2(d=1,p=10).",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "Unit Time Slots (t = 1..4)",
          rows: [
            {
              lane: "Scheduled",
              segments: [
                { label: "Job3 (+40)", startPct: 0, widthPct: 25, tone: "success" },
                { label: "Job1 (+20)", startPct: 75, widthPct: 25, tone: "success" },
              ],
            },
            {
              lane: "Rejected (Full)",
              segments: [
                { label: "Job4 (30), Job2 (10)", startPct: 0, widthPct: 25, tone: "error" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Latest-Free-Slot Placement",
            desc: "Job1 (deadline 4) takes slot t=4 instead of t=1 so slots 1..3 stay free for tight-deadline jobs.",
          },
          {
            label: "Linear Backward Probe",
            desc: "Scans t = min(d, N) down to 1 for each job until an unoccupied slot is found.",
          },
        ],
        walkthroughSteps: [
          "Sort jobs by profit descending: Job3(1,40), Job4(1,30), Job1(4,20), Job2(1,10).",
          "Job3 claims slot t=1 (profit=40); Job4 (d=1) finds slot 1 taken and is skipped.",
          "Job1 (d=4) claims slot t=4 (profit=60); Job2 (d=1) is skipped -> return [2, 60].",
        ],
      },
      algorithm: {
        steps: [
          "Sort `Jobs` in descending order of `Jobs[i][2]` (profit).",
          "Determine `limit = min(N, maxDeadline)` and allocate `slot[limit + 1]` initialized to `false`.",
          "Initialize `count = 0`, `totalProfit = 0`.",
          "For each job `(id, deadline, profit)`: scan `t` from `min(deadline, limit)` down to `1`.",
          "At the first `t` where `!slot[t]`, set `slot[t] = true`, increment `count`, add `profit` to `totalProfit`, and break.",
          "Return `[count, totalProfit]`.",
        ],
        pseudocode: `function JobScheduling(Jobs):
    sort Jobs descending by Profit
    limit <- min(len(Jobs), max(Deadline))
    slot <- array of false (size limit + 1)
    count <- 0, maxProfit <- 0
    for (id, d, profit) in Jobs:
        for t from min(d, limit) down to 1:
            if not slot[t]:
                slot[t] <- true
                count <- count + 1
                maxProfit <- maxProfit + profit
                break
    return [count, maxProfit]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> JobScheduling(vector<vector<int>>& Jobs) {
        int n = static_cast<int>(Jobs.size());
        sort(Jobs.begin(), Jobs.end(), [](const vector<int>& a, const vector<int>& b) {
            return a[2] > b[2];
        });

        int maxD = 0;
        for (const auto& job : Jobs) {
            maxD = max(maxD, job[1]);
        }
        int limit = min(n, maxD);
        vector<bool> slot(limit + 1, false);

        int count = 0;
        int totalProfit = 0;
        for (const auto& job : Jobs) {
            int deadline = min(job[1], limit);
            for (int t = deadline; t >= 1; --t) {
                if (!slot[t]) {
                    slot[t] = true;
                    count++;
                    totalProfit += job[2];
                    break;
                }
            }
        }
        return {count, totalProfit};
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] JobScheduling(int[][] Jobs) {
        int n = Jobs.length;
        Arrays.sort(Jobs, (a, b) -> Integer.compare(b[2], a[2]));

        int maxD = 0;
        for (int[] job : Jobs) {
            maxD = Math.max(maxD, job[1]);
        }
        int limit = Math.min(n, maxD);
        boolean[] slot = new boolean[limit + 1];

        int count = 0;
        int totalProfit = 0;
        for (int[] job : Jobs) {
            int deadline = Math.min(job[1], limit);
            for (int t = deadline; t >= 1; t--) {
                if (!slot[t]) {
                    slot[t] = true;
                    count++;
                    totalProfit += job[2];
                    break;
                }
            }
        }
        return new int[]{count, totalProfit};
    }
}`,
        lineByLineNotes: [
          "Capping `limit = min(n, maxD)` prevents huge `slot` allocations even if deadlines exceed `N`, because at most `N` unit-time jobs can ever be scheduled.",
          "Scanning `t` downward from `min(job[1], limit)` to `1` implements latest-possible scheduling.",
        ],
        equivalenceNote:
          "Both C++ and Java sort jobs descending by profit and greedily claim the latest free slot `<= deadline`.",
      },
      complexity: {
        time: "O(N log N + N * D)",
        space: "O(D)",
        timeExplanation: "Sorting takes `O(N log N)`, and backward scanning up to `D = min(N, maxDeadline)` per job degrades to `O(N^2)` when many jobs share large deadlines.",
        spaceExplanation: "Stores the boolean slot array of size `D + 1 <= N + 1`.",
      },
    },
    optimized: {
      label: "Profit Sort + Disjoint Set Union (DSU) Slot Compression",
      intuition: {
        thinking:
          "In the linear slot scan, if slots `[100 .. 500]` are already filled, every subsequent job with deadline `500` wastes hundreds of steps walking backward through the same occupied block. A Disjoint Set Union (DSU) over time slots collapses occupied blocks so `find(d)` jumps straight to the latest free slot `<= d` in near-constant time.",
        coreIdea:
          "Maintain `parent[0 .. limit]` initialized to `parent[i] = i`, where `find(x)` returns the greatest free slot `<= x` (`0` means no free slot remains). When a job claims `avail = find(min(deadline, limit))`, merge `avail` with `avail - 1` via `parent[avail] = find(avail - 1)`.",
        whyItWorks:
          "Initially every slot `t` is free and points to itself (`parent[t] = t`). Once slot `avail` is filled, the latest free slot `<= avail` becomes identical to the latest free slot `<= avail - 1`. Path compression flattens long runs of occupied slots into `O(alpha(N))` jumps.",
        bruteForceBottleneck:
          "Repeatedly scanning backward across contiguous blocks of already-occupied slots takes `O(N^2)` time when deadlines cluster near `N`.",
        eliminatedWork:
          "Replaces the `O(D)` backward loop per job with `find()` path compression jumping past occupied slots directly.",
        techniqueUsed: "Greedy profit ordering + DSU next-free-slot path compression.",
        comparisonWithBruteForce:
          "Eliminates the `O(N^2)` slot-probing bottleneck, improving worst-case time from `O(N * D)` down to `O(N log N + N * alpha(D))`.",
      },
      visual: {
        title: "DSU Next-Free-Slot Jumps on Example 1",
        caption: "parent[avail] = find(avail - 1) redirects future queries straight past occupied slots.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init parent = [0, 1, 2, 3, 4]",
              statusNote: "Each slot points to itself (free)",
              cells: [
                { label: "0: sentinel", highlight: "dim" },
                { label: "1->1", highlight: "accent" },
                { label: "2->2", highlight: "accent" },
                { label: "3->3", highlight: "accent" },
                { label: "4->4", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Job3 (d=1, p=40) & Job4 (d=1, p=30)",
              statusNote: "Job3 takes 1, sets parent[1]=0; Job4 gets find(1)=0 (skip)",
              cells: [
                { label: "1->0 (full)", highlight: "warn" },
                { label: "count=1, profit=40", highlight: "success" },
              ],
            },
            {
              stepTitle: "Job1 (d=4, p=20) & Job2 (d=1, p=10)",
              statusNote: "Job1 gets find(4)=4, sets parent[4]=3; Job2 gets 0 (skip)",
              cells: [
                { label: "4->3", highlight: "accent" },
                { label: "Result: [2, 60]", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Sentinel Slot 0",
            desc: "find(d) == 0 cleanly signals that all slots in [1..d] are occupied without extra bounds checks.",
          },
          {
            label: "Path Compression",
            desc: "parent[x] = find(parent[x]) collapses filled intervals in amortized O(alpha(N)) time.",
          },
        ],
        walkthroughSteps: [
          "Sort jobs descending by profit and initialize parent[i] = i for i = 0..limit.",
          "Job3 queries find(1) -> 1: schedule at t=1 and link parent[1] = find(0) = 0; Job4 gets find(1) = 0 and skips.",
          "Job1 queries find(4) -> 4: schedule at t=4 and link parent[4] = find(3) = 3; return [2, 60].",
        ],
      },
      algorithm: {
        steps: [
          "Sort `Jobs` descending by profit (`Jobs[i][2]`).",
          "Compute `limit = min(N, maxDeadline)` and create `parent` of size `limit + 1` with `parent[i] = i`.",
          "Define iterative/recursive `find(x)` with path compression returning `x` if `parent[x] == x` else `parent[x] = find(parent[x])`.",
          "For each job `(id, deadline, profit)`: compute `avail = find(min(deadline, limit))`.",
          "If `avail > 0`, schedule the job (`count++`, `totalProfit += profit`) and set `parent[avail] = find(avail - 1)`.",
          "Return `[count, totalProfit]`.",
        ],
        pseudocode: `function JobScheduling(Jobs):
    sort Jobs descending by Profit
    limit <- min(len(Jobs), max(Deadline))
    parent <- [0, 1, ..., limit]
    function find(x):
        if parent[x] == x: return x
        parent[x] <- find(parent[x])
        return parent[x]
    count <- 0, maxProfit <- 0
    for (id, d, profit) in Jobs:
        avail <- find(min(d, limit))
        if avail > 0:
            count <- count + 1
            maxProfit <- maxProfit + profit
            parent[avail] <- find(avail - 1)
    return [count, maxProfit]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

class Solution {
    int findSlot(vector<int>& parent, int x) {
        // Iterative path compression avoids recursion depth concerns
        int root = x;
        while (parent[root] != root) {
            root = parent[root];
        }
        while (parent[x] != root) {
            int nxt = parent[x];
            parent[x] = root;
            x = nxt;
        }
        return root;
    }

public:
    vector<int> JobScheduling(vector<vector<int>>& Jobs) {
        int n = static_cast<int>(Jobs.size());
        sort(Jobs.begin(), Jobs.end(), [](const vector<int>& a, const vector<int>& b) {
            return a[2] > b[2];
        });

        int maxD = 0;
        for (const auto& job : Jobs) {
            maxD = max(maxD, job[1]);
        }
        int limit = min(n, maxD);
        vector<int> parent(limit + 1);
        iota(parent.begin(), parent.end(), 0);

        int count = 0;
        int totalProfit = 0;
        for (const auto& job : Jobs) {
            int avail = findSlot(parent, min(job[1], limit));
            if (avail > 0) {
                count++;
                totalProfit += job[2];
                parent[avail] = findSlot(parent, avail - 1);
            }
        }
        return {count, totalProfit};
    }
};`,
        java: `import java.util.*;

class Solution {
    private int findSlot(int[] parent, int x) {
        int root = x;
        while (parent[root] != root) {
            root = parent[root];
        }
        while (parent[x] != root) {
            int nxt = parent[x];
            parent[x] = root;
            x = nxt;
        }
        return root;
    }

    public int[] JobScheduling(int[][] Jobs) {
        int n = Jobs.length;
        Arrays.sort(Jobs, (a, b) -> Integer.compare(b[2], a[2]));

        int maxD = 0;
        for (int[] job : Jobs) {
            maxD = Math.max(maxD, job[1]);
        }
        int limit = Math.min(n, maxD);
        int[] parent = new int[limit + 1];
        for (int i = 0; i <= limit; i++) {
            parent[i] = i;
        }

        int count = 0;
        int totalProfit = 0;
        for (int[] job : Jobs) {
            int avail = findSlot(parent, Math.min(job[1], limit));
            if (avail > 0) {
                count++;
                totalProfit += job[2];
                parent[avail] = findSlot(parent, avail - 1);
            }
        }
        return new int[]{count, totalProfit};
    }
}`,
        lineByLineNotes: [
          "Iterative path compression inside `findSlot` prevents recursion stack overflow even if `limit = 10^4` or `10^5`.",
          "Uniting `parent[avail] = findSlot(parent, avail - 1)` preserves the directional invariant that `parent[x]` always points to the largest available slot `<= x`.",
        ],
        equivalenceNote:
          "Both C++ and Java sort jobs descending by profit and use identical iterative DSU slot compression.",
      },
      complexity: {
        time: "O(N log N + N * alpha(D))",
        space: "O(D)",
        timeExplanation: "Profit sorting takes `O(N log N)` and `N` DSU `find`/merge operations run in nearly `O(1)` amortized time each (`alpha(D) <= 4`).",
        spaceExplanation: "Stores the DSU `parent` array of size `D + 1 <= N + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Profit Sort + Linear Backward Scan",
          optimized: "Profit Sort + DSU Path Compression",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N + N * D)",
          optimized: "O(N log N + N * alpha(D))",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(D)",
          optimized: "O(D)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple nested loop with tiny constant factor for small D",
          optimized: "Avoids quadratic slot probing when all jobs have deadline = N",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(N^2) worst case when 10^4 jobs share large deadlines",
          optimized: "Slightly more setup code for DSU parent path compression",
        },
      ],
      preferableReason:
        "DSU path compression eliminates the `O(N * D)` linear probe bottleneck while keeping the exact greedy profit-sorted selection.",
      tradeoffNote:
        "Alternatively, sorting by *deadline ascending* and maintaining a Min-Heap of profits (evicting the lowest profit whenever `heap.size() > deadline`) also runs in `O(N log N)` time and `O(N)` space.",
    },
    takeaways: {
      keyConcept:
        "Process jobs in descending profit order and schedule each job in the latest unoccupied slot `<= deadline`; DSU path compression makes slot lookup amortized `O(1)`.",
      algorithmicPattern: "Greedy Matroid Scheduling + DSU Next-Available-Slot Compression",
      commonMistakes: [
        "Placing a job in the *earliest* slot `t = 1` instead of the *latest* free slot `<= deadline` blocks tighter-deadline jobs unnecessarily.",
        "Using `Jobs[i][0]` (JobID) as deadline or forgetting `Jobs[i]` layout is `[JobID, Deadline, Profit]`.",
      ],
      edgeCases: [
        "Multiple jobs all sharing deadline `1` (e.g., `[[1,1,10],[2,1,40],[3,1,30]]`): only the single highest-profit job `[2,1,40]` fits.",
        "Deadlines larger than `N`: clamping `min(deadline, N)` keeps DSU memory bounded by `O(N)`.",
      ],
      interviewTips: [
        "Explain both `O(N log N)` solutions: Profit-descending + DSU and Deadline-ascending + Min-Heap, noting how they are dual matroid greedy formulations.",
        "Mention why DSU directional merging (`parent[avail] = find(avail - 1)`) must NOT use union-by-rank, because the root MUST remain the largest free slot `<= x`.",
      ],
      relatedProblemIds: ["shortest-job-first", "n-meetings-in-one-room", "non-overlapping-intervals"],
    },
  },

  {
    id: "n-meetings-in-one-room",
    sequenceNumber: 227,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--scheduling-and-interval-problems",
    topicTitle: "Scheduling and Interval Problems",
    title: "N meetings in one room",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Arrays"],
    patternTags: ["Intervals / Scheduling"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/n-meetings-in-one-room",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/n-meetings-in-one-room",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You have a single meeting room and `N` candidate meetings defined by `start[i]` and `end[i]`. Only one meeting can occupy the room at any moment, and a meeting whose start time equals the previous meeting's end time (`start[j] == end[i]`) is considered overlapping and disallowed. Return the maximum number of meetings that can be scheduled in the room.",
      inputFormat:
        "Two integer arrays `start` and `end` of equal length `N` (`1 <= N <= 10^5`).",
      outputFormat:
        "Return an integer equal to the maximum number of mutually non-overlapping meetings (`start_next > end_prev`).",
      constraints: [
        "1 <= N <= 10^5",
        "0 <= start[i] < end[i] <= 10^5",
      ],
      examples: [
        {
          input: "start = [1, 3, 0, 5, 8, 5], end = [2, 4, 6, 7, 9, 9]",
          output: "4",
          explanation:
            "Select (1, 2), (3, 4), (5, 7), and (8, 9) for 4 meetings; (0, 6) and (5, 9) conflict.",
        },
        {
          input: "start = [10, 12, 20], end = [20, 25, 30]",
          output: "1",
          explanation:
            "Meeting (20, 30) starts at 20 when (10, 20) ends, which counts as overlapping under strict inequality; only 1 meeting fits.",
        },
        {
          input: "start = [1, 4, 6, 9], end = [2, 5, 7, 12]",
          output: "4",
          explanation:
            "Every start time strictly exceeds the preceding end time (4>2, 6>5, 9>7), so all 4 meetings fit.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxMeetings(vector<int>& start, vector<int>& end)` | Java: `public int maxMeetings(int[] start, int[] end)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Start-Sorted Longest Compatible Chain DP",
      intuition: {
        thinking:
          "Without realizing that sorting by end time makes the very first compatible meeting optimal, we can sort meetings by start time and compute for every meeting `i` the longest valid chain ending at `i` by checking all earlier compatible meetings `j`.",
        coreIdea:
          "Pair `(start[i], end[i])` and sort by `start` ascending. Let `dp[i]` be the maximum meetings ending with meeting `i` (`dp[i] = 1 + max_{j < i, m[j].end < m[i].start} dp[j]`). Return `max(dp)`.",
        whyItWorks:
          "Sorting by `start` ensures any valid predecessor meeting `j` (`end_j < start_i <= start_i`) appears strictly before `i` (`j < i`), so bottom-up DP explores every valid subset chain without missing any combination.",
      },
      visual: {
        title: "Candidate Meetings vs Selected Timeline on Example 1",
        caption: "Only strictly separated intervals (start > prevEnd) can join a valid chain.",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "Time (0..10)",
          rows: [
            {
              lane: "Chosen (4)",
              segments: [
                { label: "1..2", startPct: 10, widthPct: 10, tone: "success" },
                { label: "3..4", startPct: 30, widthPct: 10, tone: "success" },
                { label: "5..7", startPct: 50, widthPct: 20, tone: "success" },
                { label: "8..9", startPct: 80, widthPct: 10, tone: "success" },
              ],
            },
            {
              lane: "Blocked (2)",
              segments: [
                { label: "0..6", startPct: 0, widthPct: 60, tone: "error" },
                { label: "5..9", startPct: 62, widthPct: 36, tone: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "DP State dp[i]",
            desc: "Longest compatible chain ending at meeting i, initialized to 1.",
          },
          {
            label: "Strict Inequality Guard",
            desc: "Requires m[j].end < m[i].start so touching endpoints are rejected.",
          },
        ],
        walkthroughSteps: [
          "Sort meetings by start: (0,6), (1,2), (3,4), (5,7), (5,9), (8,9).",
          "Compute dp[i] = 1 + max compatible dp[j]: dp becomes [1, 1, 2, 3, 3, 4].",
          "Maximum across dp[] is 4 from chain (1,2)->(3,4)->(5,7)->(8,9).",
        ],
      },
      algorithm: {
        steps: [
          "Bundle each meeting as `(start[i], end[i])` and sort ascending by `start` (tie-break by `end`).",
          "Create `dp` array of size `N` initialized to `1`, and `best = 1`.",
          "For `i = 0 .. N - 1`, check all `j = 0 .. i - 1`: if `meetings[j].end < meetings[i].start`, update `dp[i] = max(dp[i], dp[j] + 1)`.",
          "Update `best = max(best, dp[i])` and return `best`.",
        ],
        pseudocode: `function maxMeetings(start, end):
    meetings <- [(start[i], end[i]) for i in 0..N-1]
    sort meetings by start ascending
    dp <- array of 1 (size N)
    best <- 1
    for i from 0 to N - 1:
        for j from 0 to i - 1:
            if meetings[j].end < meetings[i].start:
                dp[i] <- max(dp[i], dp[j] + 1)
        best <- max(best, dp[i])
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int maxMeetings(vector<int>& start, vector<int>& end) {
        int n = static_cast<int>(start.size());
        if (n == 0) return 0;

        vector<pair<int, int>> meetings(n);
        for (int i = 0; i < n; ++i) {
            meetings[i] = {start[i], end[i]};
        }
        sort(meetings.begin(), meetings.end());

        vector<int> dp(n, 1);
        int best = 1;
        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < i; ++j) {
                if (meetings[j].second < meetings[i].first) {
                    dp[i] = max(dp[i], dp[j] + 1);
                }
            }
            best = max(best, dp[i]);
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxMeetings(int[] start, int[] end) {
        int n = start.length;
        if (n == 0) return 0;

        int[][] meetings = new int[n][2];
        for (int i = 0; i < n; i++) {
            meetings[i][0] = start[i];
            meetings[i][1] = end[i];
        }
        Arrays.sort(meetings, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

        int[] dp = new int[n];
        Arrays.fill(dp, 1);
        int best = 1;

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (meetings[j][1] < meetings[i][0]) {
                    dp[i] = Math.max(dp[i], dp[j] + 1);
                }
            }
            best = Math.max(best, dp[i]);
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Strict `<` in `meetings[j][1] < meetings[i][0]` enforces that simultaneous end and start (`10..20` and `20..30`) overlap.",
          "Time complexity `O(N^2)` evaluates every pair `(j, i)` even though only the earliest-finishing compatible meeting matters.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical `O(N^2)` LIS-style interval DP after sorting by start time.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation: "Nested loop compares all `(j, i)` meeting pairs (`O(N^2)`).",
        spaceExplanation: "Stores the `(start, end)` pairs and `dp[N]` array.",
      },
    },
    optimized: {
      label: "Earliest-Finish-Time Activity Selection Greedy",
      intuition: {
        thinking:
          "To fit as many meetings as possible, freeing the meeting room as early as possible always gives subsequent meetings the maximum available room window. Choosing the earliest-ending meeting beats choosing the shortest duration or earliest start!",
        coreIdea:
          "Sort all meetings in ascending order of `end[i]` (tie-breaking by `start[i]` or index). Select the first meeting (`count = 1`, `lastEnd = m[0].end`), then scan forward and greedily accept any meeting whose `start > lastEnd`, updating `lastEnd = m[i].end`.",
        whyItWorks:
          "By the classic Activity Selection exchange argument, replacing the first meeting of any optimal schedule with the meeting having the minimum `end` time keeps all subsequent meetings compatible (since `earliestEnd <= optFirst.end < second.start`), yielding an equally large schedule.",
        bruteForceBottleneck:
          "Start-sorted DP considers every possible predecessor chain in `O(N^2)` time because earliest start can last arbitrarily long (e.g., `(0, 100)`).",
        eliminatedWork:
          "Sorting by `end` time eliminates the inner `j = 0 .. i - 1` DP loop completely, leaving a single `O(N)` pass.",
        techniqueUsed: "Earliest-Finish-Time Greedy (Activity Selection).",
        comparisonWithBruteForce:
          "Improves runtime from `O(N^2)` down to `O(N log N)` so `N = 10^5` runs cleanly within milliseconds.",
      },
      visual: {
        title: "Earliest-Finish Greedy Order on Example 1",
        caption: "Sorted by end time: (1,2), (3,4), (0,6), (5,7), (8,9), (5,9) -> picks 4 meetings.",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "Time (0..10)",
          rows: [
            {
              lane: "Accepted",
              segments: [
                { label: "(1,2)", startPct: 10, widthPct: 10, tone: "success" },
                { label: "(3,4)", startPct: 30, widthPct: 10, tone: "success" },
                { label: "(5,7)", startPct: 50, widthPct: 20, tone: "success" },
                { label: "(8,9)", startPct: 80, widthPct: 10, tone: "success" },
              ],
            },
            {
              lane: "Skipped",
              segments: [
                { label: "(0,6) 0<=4", startPct: 0, widthPct: 60, tone: "warn" },
                { label: "(5,9) 5<=7", startPct: 62, widthPct: 36, tone: "warn" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Finish-Time Sort Key",
            desc: "Orders candidates by end[i] ascending so earliest-freeing meetings come first.",
          },
          {
            label: "lastEnd Frontier",
            desc: "Tracks when the room becomes free; accepts next meeting iff start > lastEnd.",
          },
        ],
        walkthroughSteps: [
          "Sort by end time: [(1,2), (3,4), (0,6), (5,7), (8,9), (5,9)].",
          "Pick (1,2) -> lastEnd=2; pick (3,4) since 3>2 -> lastEnd=4; skip (0,6) since 0<=4.",
          "Pick (5,7) since 5>4 -> lastEnd=7; pick (8,9) since 8>7 -> lastEnd=9; skip (5,9) -> count = 4.",
        ],
      },
      algorithm: {
        steps: [
          "Pair each meeting `(end[i], start[i])` (or sort indices `0..N-1` by `end[i]` ascending).",
          "Sort ascending by `end` (breaking ties by `start` or original index).",
          "Select meeting `0`: `count = 1`, `lastEnd = meetings[0].end`.",
          "For `i = 1 .. N - 1`: if `meetings[i].start > lastEnd`, increment `count` and set `lastEnd = meetings[i].end`.",
          "Return `count`.",
        ],
        pseudocode: `function maxMeetings(start, end):
    meetings <- [(start[i], end[i]) for i in 0..N-1]
    sort meetings by end ascending
    count <- 1
    lastEnd <- meetings[0].end
    for i from 1 to N - 1:
        if meetings[i].start > lastEnd:
            count <- count + 1
            lastEnd <- meetings[i].end
    return count`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int maxMeetings(vector<int>& start, vector<int>& end) {
        int n = static_cast<int>(start.size());
        if (n == 0) return 0;

        vector<pair<int, int>> meetings(n);
        for (int i = 0; i < n; ++i) {
            meetings[i] = {end[i], start[i]};
        }
        // Sort by end time ascending
        sort(meetings.begin(), meetings.end());

        int count = 1;
        int lastEnd = meetings[0].first;
        for (int i = 1; i < n; ++i) {
            if (meetings[i].second > lastEnd) {
                count++;
                lastEnd = meetings[i].first;
            }
        }
        return count;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxMeetings(int[] start, int[] end) {
        int n = start.length;
        if (n == 0) return 0;

        int[][] meetings = new int[n][2];
        for (int i = 0; i < n; i++) {
            meetings[i][0] = start[i];
            meetings[i][1] = end[i];
        }
        // Sort ascending by meeting end time
        Arrays.sort(meetings, (a, b) -> Integer.compare(a[1], b[1]));

        int count = 1;
        int lastEnd = meetings[0][1];
        for (int i = 1; i < n; i++) {
            if (meetings[i][0] > lastEnd) {
                count++;
                lastEnd = meetings[i][1];
            }
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "In C++, storing `{end[i], start[i]}` lets default `std::sort` sort by `end` ascending with zero custom lambda overhead.",
          "Condition `meetings[i].start > lastEnd` is strictly greater than (`>`), matching the specification that boundary-touching meetings conflict.",
        ],
        equivalenceNote:
          "Both C++ and Java sort meetings by end time ascending and accept every meeting starting strictly after `lastEnd`.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation: "Sorting `N` meeting pairs takes `O(N log N)` time, followed by an `O(N)` linear scan.",
        spaceExplanation: "Allocates an array of `N` `(start, end)` pairs so input arrays remain unchanged.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Start-Sorted Interval DP",
          optimized: "Earliest-Finish-Time Greedy Selection",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Extends cleanly when meetings carry arbitrary weights (Weighted Interval Scheduling)",
          optimized: "Optimal O(N log N) solution passing 10^5 inputs easily",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic O(N^2) runtime times out for N = 10^5",
          optimized: "Only maximizes meeting count (unweighted); fails if meetings have different profits/weights",
        },
      ],
      preferableReason:
        "Sorting by end time makes the greedy choice optimal and drops time complexity from `O(N^2)` to `O(N log N)`.",
      tradeoffNote:
        "Notice the strict boundary rule here (`start > lastEnd`) versus Non-overlapping Intervals (`start >= lastEnd`). Always read interval boundary inclusivity carefully.",
    },
    takeaways: {
      keyConcept:
        "Maximizing the count of compatible intervals is solved by sorting by earliest finish time (`end[i]`) and accepting each interval with `start > lastEnd`.",
      algorithmicPattern: "Activity Selection / Earliest Finish Greedy",
      commonMistakes: [
        "Sorting by `start[i]` or shortest duration `(end[i] - start[i])`: a counterexample `[0,10], [8,12], [11,20]` shows shortest `[8,12]` gives 1 meeting while earliest-end `[0,10]` + `[11,20]` gives 2.",
        "Using `>=` instead of `>` when checking `start > lastEnd` breaks Example 2 (`[10,20]` and `[20,30]`).",
      ],
      edgeCases: [
        "Boundary-touching meetings (`end[i] == start[j]`) conflict and cannot both be attended.",
        "Single meeting (`N = 1`) must return `1`.",
      ],
      interviewTips: [
        "Give a 2-sentence counterexample explaining why neither earliest-start nor shortest-duration works, then prove earliest-finish via exchange.",
        "Contrast unweighted Activity Selection (`O(N log N)` greedy) with Weighted Interval Scheduling (`O(N log N)` DP + binary search).",
      ],
      relatedProblemIds: ["non-overlapping-intervals", "minimum-number-of-platforms-required-for-a-railway", "job-sequencing-problem"],
    },
  },

  {
    id: "non-overlapping-intervals",
    sequenceNumber: 228,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--scheduling-and-interval-problems",
    topicTitle: "Scheduling and Interval Problems",
    title: "Non-overlapping Intervals",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Arrays"],
    patternTags: ["Intervals / Scheduling", "Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/non-overlapping-intervals",
      leetcodeUrl: "https://leetcode.com/problems/non-overlapping-intervals/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/non-overlapping-intervals",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array of `N` intervals where `Intervals[i] = [start_i, end_i]`, find and return the minimum number of intervals that must be removed so that all remaining intervals are pairwise non-overlapping. Note that intervals that merely touch at an endpoint (such as `[1, 3]` and `[3, 4]`) are considered non-overlapping.",
      inputFormat:
        "A 2D integer array `Intervals` of shape `N x 2` (`1 <= N <= 10^5`).",
      outputFormat:
        "Return an integer denoting the minimum count of intervals to erase (`N - maxNonOverlappingCount`).",
      constraints: [
        "1 <= Intervals.length <= 10^5",
        "Intervals[i].length == 2",
        "0 <= start[i] < end[i] <= 10^5",
      ],
      examples: [
        {
          input: "Intervals = [[1, 2], [2, 3], [3, 4], [1, 3]]",
          output: "1",
          explanation:
            "Removing [1, 3] leaves [1, 2], [2, 3], [3, 4], which touch at endpoints without overlapping.",
        },
        {
          input: "Intervals = [[1, 3], [1, 4], [3, 5], [3, 4], [4, 5]]",
          output: "2",
          explanation:
            "Keep 3 non-overlapping intervals [1, 3], [3, 4], and [4, 5], removing 5 - 3 = 2 intervals ([1, 4] and [3, 5]).",
        },
        {
          input: "Intervals = [[1, 10], [1, 4], [3, 8], [3, 4], [4, 5]]",
          output: "3",
          explanation:
            "At most 2 non-overlapping intervals fit (e.g., [1, 4] and [4, 5]), requiring 5 - 2 = 3 removals.",
        },
      ],
      starterSignatureNote:
        "C++: `int MaximumNonOverlappingIntervals(vector<vector<int>>& Intervals)` | Java: `public int MaximumNonOverlappingIntervals(int[][] intervals)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Start-Sorted DP for Maximum Kept Intervals",
      intuition: {
        thinking:
          "Minimizing the number of removed intervals is identical to maximizing the number of non-overlapping intervals we keep (`removals = N - maxKept`). Sorting by start time lets dynamic programming find the longest compatible chain.",
        coreIdea:
          "Sort intervals by `start` ascending (`end` tie-break). Compute `dp[i]` as the maximum count of mutually non-overlapping intervals ending at interval `i` (`intervals[j][1] <= intervals[i][0]`), then return `N - max(dp)`.",
        whyItWorks:
          "Because intervals are sorted by `start`, all compatible predecessors `j` (`end_j <= start_i <= start_i`) appear before `i`, so DP computes the exact maximum compatible subset size.",
      },
      visual: {
        title: "Minimum Removals on [[1,2], [2,3], [3,4], [1,3]]",
        caption: "Keeping [1,2], [2,3], [3,4] leaves 3 intervals; removing [1,3] costs 1.",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "Coordinate Line (1..4)",
          rows: [
            {
              lane: "Kept (3)",
              segments: [
                { label: "[1,2]", startPct: 0, widthPct: 33.3, tone: "success" },
                { label: "[2,3]", startPct: 33.3, widthPct: 33.3, tone: "success" },
                { label: "[3,4]", startPct: 66.6, widthPct: 33.4, tone: "success" },
              ],
            },
            {
              lane: "Removed (1)",
              segments: [
                { label: "[1,3] removed", startPct: 0, widthPct: 66.6, tone: "error" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Complement Equivalence",
            desc: "minRemoved = N - maxKept turns erasure minimization into standard interval scheduling.",
          },
          {
            label: "Endpoint Touch Allowed",
            desc: "Compatibility allows intervals[j][1] <= intervals[i][0] (touching endpoints do not overlap).",
          },
        ],
        walkthroughSteps: [
          "Sort by start: [1,2], [1,3], [2,3], [3,4].",
          "Compute dp[0]=1, dp[1]=1, dp[2]=2 (via [1,2]), dp[3]=3 (via [2,3]) -> maxKept = 3.",
          "Return N - maxKept = 4 - 3 = 1.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = Intervals.length`; if `n <= 1`, return `0`.",
          "Sort a copy of `Intervals` ascending by `start` (then `end`).",
          "Initialize `dp` of size `n` to `1` and `maxKept = 1`.",
          "For `i = 0 .. n - 1`, scan `j = 0 .. i - 1`: if `sorted[j][1] <= sorted[i][0]`, update `dp[i] = max(dp[i], dp[j] + 1)`.",
          "Update `maxKept = max(maxKept, dp[i])` and return `n - maxKept`.",
        ],
        pseudocode: `function MaximumNonOverlappingIntervals(Intervals):
    n <- len(Intervals)
    if n <= 1: return 0
    sort Intervals by start ascending
    dp <- array of 1 (size n)
    maxKept <- 1
    for i from 0 to n - 1:
        for j from 0 to i - 1:
            if Intervals[j][1] <= Intervals[i][0]:
                dp[i] <- max(dp[i], dp[j] + 1)
        maxKept <- max(maxKept, dp[i])
    return n - maxKept`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int MaximumNonOverlappingIntervals(vector<vector<int>>& Intervals) {
        int n = static_cast<int>(Intervals.size());
        if (n <= 1) return 0;

        sort(Intervals.begin(), Intervals.end());
        vector<int> dp(n, 1);
        int maxKept = 1;

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < i; ++j) {
                if (Intervals[j][1] <= Intervals[i][0]) {
                    dp[i] = max(dp[i], dp[j] + 1);
                }
            }
            maxKept = max(maxKept, dp[i]);
        }
        return n - maxKept;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int MaximumNonOverlappingIntervals(int[][] intervals) {
        int n = intervals.length;
        if (n <= 1) return 0;

        Arrays.sort(intervals, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        int[] dp = new int[n];
        Arrays.fill(dp, 1);
        int maxKept = 1;

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (intervals[j][1] <= intervals[i][0]) {
                    dp[i] = Math.max(dp[i], dp[j] + 1);
                }
            }
            maxKept = Math.max(maxKept, dp[i]);
        }
        return n - maxKept;
    }
}`,
        lineByLineNotes: [
          "Uses `<=` in `intervals[j][1] <= intervals[i][0]` because touching intervals (`[1, 3]` and `[3, 4]`) do NOT overlap.",
          "Notice the method name `MaximumNonOverlappingIntervals` returns the *minimum removals* (`n - maxKept`), matching the problem specification.",
        ],
        equivalenceNote:
          "Both C++ and Java compute the identical DP maximum compatible chain and subtract from `n`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation: "Double nested loop checks all `O(N^2)` prior intervals.",
        spaceExplanation: "Stores the `dp[N]` length array.",
      },
    },
    optimized: {
      label: "Earliest-End-Time Greedy Interval Keeping",
      intuition: {
        thinking:
          "Since `minRemoved = N - maxKept`, maximizing `maxKept` is literally Activity Selection with inclusive endpoint touching (`start >= lastEnd`). Whenever two intervals overlap, keeping the one that ends earlier leaves maximum room for future intervals.",
        coreIdea:
          "Sort `Intervals` in ascending order of `end` (`Intervals[i][1]`). Keep `Intervals[0]` (`kept = 1`, `lastEnd = Intervals[0][1]`), then iterate `i = 1 .. n - 1`: if `Intervals[i][0] >= lastEnd`, keep it (`kept++`, `lastEnd = Intervals[i][1]`). Return `n - kept`.",
        whyItWorks:
          "Among any overlapping pair, keeping the interval with smaller `end` strictly dominates keeping the one with larger `end` because any future interval compatible with the longer tail is automatically compatible with the shorter tail.",
        bruteForceBottleneck:
          "DP compares all preceding intervals in `O(N^2)` time and allocates `dp[N]`.",
        eliminatedWork:
          "Sorting by `end` time guarantees only `lastEnd` matters, collapsing the `O(N)` inner loop and `dp[]` array into one scalar `lastEnd`.",
        techniqueUsed: "Earliest-Finish Greedy Interval Selection.",
        comparisonWithBruteForce:
          "Drops time from `O(N^2)` to `O(N log N)` and auxiliary space from `O(N)` down to `O(1)` (excluding sort stack).",
      },
      visual: {
        title: "End-Sorted Greedy Removal on [[1,2], [2,3], [3,4], [1,3]]",
        caption: "Sorted by end: [1,2], [2,3], [1,3], [3,4] -> [1,3] conflicts with lastEnd=3 and is dropped.",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "Coordinate Line (1..4)",
          rows: [
            {
              lane: "Greedy Scan",
              segments: [
                { label: "[1,2] keep", startPct: 0, widthPct: 33.3, tone: "success" },
                { label: "[2,3] keep", startPct: 33.3, widthPct: 33.3, tone: "success" },
                { label: "[3,4] keep", startPct: 66.6, widthPct: 33.4, tone: "success" },
              ],
            },
            {
              lane: "Conflict",
              segments: [
                { label: "[1,3] (1<3) drop", startPct: 0, widthPct: 66.6, tone: "error" },
              ],
            },
          ],
        },
        components: [
          {
            label: "lastEnd Anchor",
            desc: "Tracks end of the most recently kept interval; any interval with start < lastEnd overlaps and is counted as removed.",
          },
          {
            label: "Removal Count",
            desc: "Computed cleanly as n - kept (or incremented directly in the else branch).",
          },
        ],
        walkthroughSteps: [
          "Sort by end ascending: [1,2], [2,3], [1,3], [3,4].",
          "Keep [1,2] (lastEnd=2), keep [2,3] since 2>=2 (lastEnd=3), skip [1,3] since 1<3.",
          "Keep [3,4] since 3>=3 (kept=3) -> return 4 - 3 = 1.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 1`, return `0`.",
          "Sort `Intervals` in ascending order of `end` (`Intervals[i][1]`).",
          "Initialize `kept = 1` and `lastEnd = Intervals[0][1]`.",
          "For `i = 1 .. n - 1`: if `Intervals[i][0] >= lastEnd`, increment `kept` and update `lastEnd = Intervals[i][1]`.",
          "Return `n - kept`.",
        ],
        pseudocode: `function MaximumNonOverlappingIntervals(Intervals):
    if len(Intervals) <= 1: return 0
    sort Intervals by end ascending
    kept <- 1
    lastEnd <- Intervals[0][1]
    for i from 1 to len(Intervals) - 1:
        if Intervals[i][0] >= lastEnd:
            kept <- kept + 1
            lastEnd <- Intervals[i][1]
    return len(Intervals) - kept`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int MaximumNonOverlappingIntervals(vector<vector<int>>& Intervals) {
        int n = static_cast<int>(Intervals.size());
        if (n <= 1) return 0;

        sort(Intervals.begin(), Intervals.end(), [](const vector<int>& a, const vector<int>& b) {
            return a[1] < b[1];
        });

        int kept = 1;
        int lastEnd = Intervals[0][1];
        for (int i = 1; i < n; ++i) {
            if (Intervals[i][0] >= lastEnd) {
                kept++;
                lastEnd = Intervals[i][1];
            }
        }
        return n - kept;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int MaximumNonOverlappingIntervals(int[][] intervals) {
        int n = intervals.length;
        if (n <= 1) return 0;

        Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));

        int kept = 1;
        int lastEnd = intervals[0][1];
        for (int i = 1; i < n; i++) {
            if (intervals[i][0] >= lastEnd) {
                kept++;
                lastEnd = intervals[i][1];
            }
        }
        return n - kept;
    }
}`,
        lineByLineNotes: [
          "Comparator orders strictly by `end` (`a[1] < b[1]`); tie-breaking on `start` isn't required since any interval sharing `end` has `start < end`, though `Integer.compare` avoids overflow cleanly.",
          "Condition `Intervals[i][0] >= lastEnd` allows boundary touching (`[1, 3]` and `[3, 4]`).",
        ],
        equivalenceNote:
          "Both C++ and Java sort in-place by end coordinate and return `n - kept`.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(1) auxiliary (O(log N) sort stack)",
        timeExplanation: "Sorting `N` intervals takes `O(N log N)`, followed by an `O(N)` pass.",
        spaceExplanation: "In-place sort requires only `O(log N)` stack overhead plus two integers.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Start-Sorted Interval DP",
          optimized: "End-Sorted Greedy Keeping",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly adaptable to weighted removal costs",
          optimized: "Fastest possible comparison-based runtime and minimal memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic time fails on N = 10^5",
          optimized: "Mutates input interval order via in-place sort",
        },
      ],
      preferableReason:
        "Sorting by finish time turns minimum interval removals into Activity Selection in `O(N log N)` time and `O(1)` auxiliary space.",
      tradeoffNote:
        "Pay close attention to the method name `MaximumNonOverlappingIntervals` on takeUforward: despite its name, the problem explicitly expects the *minimum count removed* (`n - kept`), not `kept`!",
    },
    takeaways: {
      keyConcept:
        "Minimum removals to eliminate overlaps equals `N` minus the maximum non-overlapping subset, solved greedily by sorting on end coordinate ascending.",
      algorithmicPattern: "Interval Scheduling Complement (`N - Activity Selection`)",
      commonMistakes: [
        "Returning `kept` instead of `n - kept` due to the misleading starter method name `MaximumNonOverlappingIntervals`.",
        "Sorting by start coordinate and picking `min(lastEnd, intervals[i][1])` incorrectly without discarding overlaps cleanly, or using `>` instead of `>=` on boundary touches.",
      ],
      edgeCases: [
        "Identical duplicate intervals `[[1,2], [1,2], [1,2]]` must return `2` removals.",
        "Already disjoint touching intervals `[[1,2], [2,3], [3,4]]` require `0` removals.",
      ],
      interviewTips: [
        "Explain both equivalent mental models: (1) sort by end and count kept (`n - kept`), and (2) sort by start and on overlap increment removals while setting `lastEnd = min(lastEnd, curEnd)`.",
        "Explicitly verify with the interviewer whether touching endpoints (`[1,3]` and `[3,4]`) count as overlapping or non-overlapping.",
      ],
      relatedProblemIds: ["n-meetings-in-one-room", "merge-intervals", "insert-interval"],
    },
  },

  {
    id: "insert-interval",
    sequenceNumber: 229,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--scheduling-and-interval-problems",
    topicTitle: "Scheduling and Interval Problems",
    title: "Insert Interval",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Arrays"],
    patternTags: ["Intervals / Scheduling"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insert-interval",
      leetcodeUrl: "https://leetcode.com/problems/insert-interval/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/insert-interval",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You are given an array `Intervals` of non-overlapping intervals sorted in ascending order by start time, together with a single `newInterval = [start, end]`. Insert `newInterval` into `Intervals`, merging any intervals that touch or overlap, and return the resulting sorted, non-overlapping list of intervals.",
      inputFormat:
        "A 2D integer array `Intervals` (`N x 2`, `0 <= N <= 10^5`) and a 2-element interval `newInterval`.",
      outputFormat:
        "Return a 2D array containing the merged, non-overlapping intervals sorted by start time.",
      constraints: [
        "0 <= Intervals.length <= 10^5",
        "Intervals[i].length == 2, newInterval.length == 2",
        "0 <= start[i] < end[i] <= 10^7; 0 <= start < end <= 10^7",
        "Intervals is initially sorted ascending by start and pairwise non-overlapping.",
      ],
      examples: [
        {
          input: "Intervals = [[1, 3], [6, 9]], newInterval = [2, 5]",
          output: "[[1, 5], [6, 9]]",
          explanation: "[2, 5] overlaps [1, 3], merging them into [1, 5], while [6, 9] stays separate.",
        },
        {
          input: "Intervals = [[1, 2], [3, 5], [6, 7], [8, 10]], newInterval = [4, 8]",
          output: "[[1, 2], [3, 10]]",
          explanation: "[4, 8] overlaps [3, 5], [6, 7], and [8, 10], collapsing them into [3, 10].",
        },
        {
          input: "Intervals = [[1, 2], [3, 5], [6, 7], [8, 10]], newInterval = [1, 8]",
          output: "[[1, 10]]",
          explanation: "[1, 8] spans or touches every interval in the list, merging everything into [1, 10].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> insertNewInterval(vector<vector<int>>& Intervals, vector<int>& newInterval)` | Java: `public int[][] insertNewInterval(int[][] Intervals, int[] newInterval)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Append, Sort All Intervals, and Merge Overlapping",
      intuition: {
        thinking:
          "If we ignore the fact that `Intervals` is already sorted and non-overlapping, inserting `newInterval` reduces directly to the general Merge Intervals problem: append `newInterval`, sort all `N + 1` intervals by start time, and merge adjacent overlaps.",
        coreIdea:
          "Copy `Intervals`, append `newInterval`, sort the `N + 1` intervals lexicographically, and sweep once to merge any interval whose `start <= merged.back().end`.",
        whyItWorks:
          "Sorting all `N + 1` intervals places every intersecting interval contiguously, so a standard adjacent merge scan produces the exact sorted non-overlapping output.",
      },
      visual: {
        title: "Append + Sort + Merge on [[1,3], [6,9]] + [2,5]",
        caption: "Appending [2,5] and sorting puts [1,3] and [2,5] adjacent before merging to [1,5].",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "Coordinate Axis (0..10)",
          rows: [
            {
              lane: "Input + New",
              segments: [
                { label: "[1,3]", startPct: 10, widthPct: 20, tone: "accent" },
                { label: "[2,5]", startPct: 20, widthPct: 30, tone: "warn" },
                { label: "[6,9]", startPct: 60, widthPct: 30, tone: "dim" },
              ],
            },
            {
              lane: "After Merge",
              segments: [
                { label: "[1,5]", startPct: 10, widthPct: 40, tone: "success" },
                { label: "[6,9]", startPct: 60, widthPct: 30, tone: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Full Re-Sort",
            desc: "Sorts N + 1 intervals even though N of them were already sorted and disjoint.",
          },
          {
            label: "Overlap Merge",
            desc: "Combines [1, 3] and [2, 5] into [1, max(3, 5)] = [1, 5].",
          },
        ],
        walkthroughSteps: [
          "Append [2, 5] to get [[1,3], [6,9], [2,5]].",
          "Sort ascending by start -> [[1,3], [2,5], [6,9]].",
          "Merge [1,3] and [2,5] into [1,5], leaving [[1,5], [6,9]].",
        ],
      },
      algorithm: {
        steps: [
          "Copy `Intervals` into a new list `all` and append `newInterval`.",
          "Sort `all` by start coordinate ascending (tie-break by end).",
          "Initialize `merged` with `all[0]`.",
          "For each subsequent interval `cur`: if `cur[0] <= merged.back()[1]`, set `merged.back()[1] = max(merged.back()[1], cur[1])`; else push `cur`.",
          "Return `merged`.",
        ],
        pseudocode: `function insertNewInterval(Intervals, newInterval):
    all <- copy(Intervals) + [newInterval]
    sort all by start ascending
    merged <- [all[0]]
    for i from 1 to len(all) - 1:
        if all[i][0] <= merged.last[1]:
            merged.last[1] <- max(merged.last[1], all[i][1])
        else:
            merged.append(all[i])
    return merged`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> insertNewInterval(vector<vector<int>>& Intervals, vector<int>& newInterval) {
        vector<vector<int>> all = Intervals;
        all.push_back(newInterval);
        sort(all.begin(), all.end());

        vector<vector<int>> merged;
        merged.reserve(all.size());
        merged.push_back(all[0]);

        for (size_t i = 1; i < all.size(); ++i) {
            if (all[i][0] <= merged.back()[1]) {
                merged.back()[1] = max(merged.back()[1], all[i][1]);
            } else {
                merged.push_back(all[i]);
            }
        }
        return merged;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[][] insertNewInterval(int[][] Intervals, int[] newInterval) {
        int n = Intervals.length;
        int[][] all = new int[n + 1][2];
        for (int i = 0; i < n; i++) {
            all[i] = new int[]{Intervals[i][0], Intervals[i][1]};
        }
        all[n] = new int[]{newInterval[0], newInterval[1]};

        Arrays.sort(all, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

        List<int[]> merged = new ArrayList<>();
        merged.add(all[0]);
        for (int i = 1; i < all.length; i++) {
            int[] last = merged.get(merged.size() - 1);
            if (all[i][0] <= last[1]) {
                last[1] = Math.max(last[1], all[i][1]);
            } else {
                merged.add(all[i]);
            }
        }
        return merged.toArray(new int[merged.size()][]);
    }
}`,
        lineByLineNotes: [
          "Copying intervals before sorting avoids mutating caller-owned input buffers.",
          "Handles `Intervals = []` smoothly because `all` has size `1` (`[newInterval]`).",
        ],
        equivalenceNote:
          "Both C++ and Java clone `Intervals`, append `newInterval`, sort all `N + 1` intervals, and merge adjacent overlaps.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation: "Sorting `N + 1` intervals dominates the linear merge pass.",
        spaceExplanation: "Duplicates all `N` intervals alongside the output array.",
      },
    },
    optimized: {
      label: "Three-Phase Sorted Linear Partition Scan",
      intuition: {
        thinking:
          "`Intervals` is already sorted and pairwise disjoint, so relative to `newInterval = [ns, ne]`, every interval falls into one of three contiguous zones: strictly before `[ns, ne]`, overlapping `[ns, ne]`, or strictly after `[ns, ne]`.",
        coreIdea:
          "Scan `Intervals` in one pass across three consecutive loops: (1) append every interval ending before `ns` (`end < ns`), (2) expand `[ns, ne]` by absorbing every interval starting at or before `ne` (`start <= ne`) and append the merged `[ns, ne]`, and (3) append all remaining intervals.",
        whyItWorks:
          "Since `Intervals` is sorted ascending and disjoint, all intervals ending `< ns` precede any overlapping interval, all overlapping intervals satisfy `start <= ne` (after filtering `end < ns`), and all remaining intervals satisfy `start > ne`.",
        bruteForceBottleneck:
          "Copying and sorting `N + 1` intervals wastes `O(N log N)` work ignoring the given sorted non-overlapping property.",
        eliminatedWork:
          "Removes sorting completely and executes a single linear pass directly into the output list.",
        techniqueUsed: "Three-phase sorted interval sweep.",
        comparisonWithBruteForce:
          "Improves time complexity from `O(N log N)` to strict `O(N)` with `O(1)` auxiliary space beyond output.",
      },
      visual: {
        title: "Three-Phase Sweep on [[1,3], [6,9]] + [2,5]",
        caption: "Phase 1 skips none; Phase 2 merges [1,3] into [1,5]; Phase 3 emits [6,9].",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "Three-Phase Partition (0..10)",
          rows: [
            {
              lane: "Phase 2 Merge",
              segments: [
                { label: "[1,3] absorb", startPct: 10, widthPct: 20, tone: "warn" },
                { label: "new [2,5]", startPct: 20, widthPct: 30, tone: "accent" },
              ],
            },
            {
              lane: "Final Output",
              segments: [
                { label: "[1,5]", startPct: 10, widthPct: 40, tone: "success" },
                { label: "[6,9] (Phase 3)", startPct: 60, widthPct: 30, tone: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Phase 1 (Before)",
            desc: "Intervals[i][1] < ns guarantees zero overlap or touch with newInterval.",
          },
          {
            label: "Phase 2 (Overlap) & Phase 3 (After)",
            desc: "Expands [ns, ne] across every Intervals[i][0] <= ne, emits merged [ns, ne], then copies tail unchanged.",
          },
        ],
        walkthroughSteps: [
          "Phase 1: [1, 3] has end 3 >= ns (2), so Phase 1 stops at i = 0.",
          "Phase 2: [1, 3] has start 1 <= ne (5) -> merge to [1, 5]; [6, 9] has start 6 > 5 -> push [1, 5].",
          "Phase 3: Append remaining [6, 9], returning [[1, 5], [6, 9]].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `res`, `i = 0`, `n = Intervals.length`, and local copies `ns = newInterval[0], ne = newInterval[1]`.",
          "Phase 1: While `i < n && Intervals[i][1] < ns`, append `Intervals[i++]` to `res`.",
          "Phase 2: While `i < n && Intervals[i][0] <= ne`, set `ns = min(ns, Intervals[i][0])`, `ne = max(ne, Intervals[i][1])`, and increment `i`; then append `[ns, ne]`.",
          "Phase 3: While `i < n`, append `Intervals[i++]` to `res`.",
          "Return `res`.",
        ],
        pseudocode: `function insertNewInterval(Intervals, newInterval):
    res <- []
    i <- 0, n <- len(Intervals)
    ns <- newInterval[0], ne <- newInterval[1]
    while i < n and Intervals[i][1] < ns:
        res.append(Intervals[i])
        i <- i + 1
    while i < n and Intervals[i][0] <= ne:
        ns <- min(ns, Intervals[i][0])
        ne <- max(ne, Intervals[i][1])
        i <- i + 1
    res.append([ns, ne])
    while i < n:
        res.append(Intervals[i])
        i <- i + 1
    return res`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> insertNewInterval(vector<vector<int>>& Intervals, vector<int>& newInterval) {
        vector<vector<int>> res;
        int n = static_cast<int>(Intervals.size());
        res.reserve(n + 1);

        int ns = newInterval[0];
        int ne = newInterval[1];
        int i = 0;

        // Phase 1: strictly before newInterval
        while (i < n && Intervals[i][1] < ns) {
            res.push_back(Intervals[i++]);
        }

        // Phase 2: overlapping or touching newInterval
        while (i < n && Intervals[i][0] <= ne) {
            ns = min(ns, Intervals[i][0]);
            ne = max(ne, Intervals[i][1]);
            i++;
        }
        res.push_back({ns, ne});

        // Phase 3: strictly after merged interval
        while (i < n) {
            res.push_back(Intervals[i++]);
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[][] insertNewInterval(int[][] Intervals, int[] newInterval) {
        int n = Intervals.length;
        List<int[]> res = new ArrayList<>(n + 1);

        int ns = newInterval[0];
        int ne = newInterval[1];
        int i = 0;

        // Phase 1: strictly before newInterval
        while (i < n && Intervals[i][1] < ns) {
            res.add(Intervals[i++]);
        }

        // Phase 2: merge all overlapping intervals into [ns, ne]
        while (i < n && Intervals[i][0] <= ne) {
            ns = Math.min(ns, Intervals[i][0]);
            ne = Math.max(ne, Intervals[i][1]);
            i++;
        }
        res.add(new int[]{ns, ne});

        // Phase 3: strictly after merged interval
        while (i < n) {
            res.add(Intervals[i++]);
        }
        return res.toArray(new int[res.size()][]);
    }
}`,
        lineByLineNotes: [
          "Storing `ns` and `ne` in local integers preserves the caller's `newInterval` untouched.",
          "Notice Phase 2 compares `Intervals[i][0] <= ne` against the *original* `ne` (because `ne` only grows via `max`, and any absorbed interval had `end >= ns` from Phase 1).",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical single-index three-phase sweep in `O(N)` time.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1) auxiliary (O(N) output)",
        timeExplanation: "Index `i` increments from `0` to `N` monotonically across the three loops.",
        spaceExplanation: "Only scalar variables `i`, `ns`, `ne` are allocated beyond the output container.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Append + Sort All + Merge",
          optimized: "Three-Phase Sorted Linear Scan",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1) auxiliary + output",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even if input Intervals wasn't pre-sorted",
          optimized: "Optimal linear time with single-pass simplicity",
        },
        {
          parameter: "Limitations",
          bruteForce: "Unnecessary O(N log N) sorting overhead",
          optimized: "Assumes input Intervals is already sorted and non-overlapping",
        },
      ],
      preferableReason:
        "Leveraging the pre-sorted, non-overlapping invariant turns insertion into an `O(N)` three-phase linear sweep with no sorting overhead.",
      tradeoffNote:
        "If repeated insertions occur dynamically (`q` queries), replace the array with a balanced BST / `std::set` / `TreeMap` of disjoint intervals (`O(log N)` amortized per insertion).",
    },
    takeaways: {
      keyConcept:
        "Sorted non-overlapping intervals split cleanly around `newInterval` into strictly-before (`end < ns`), overlapping (`start <= ne`), and strictly-after (`start > ne`) phases.",
      algorithmicPattern: "Sorted Interval Partitioning (Three-Phase Sweep)",
      commonMistakes: [
        "Using `Intervals[i][1] <= ns` instead of `<` in Phase 1 fails to merge touching intervals like `[1, 3]` and `[3, 5]`.",
        "Forgetting to push `[ns, ne]` when `Intervals` is empty (`N == 0`) or when `newInterval` precedes/follows all intervals.",
      ],
      edgeCases: [
        "Empty `Intervals = []` -> must return `[newInterval]`.",
        "`newInterval` strictly before all (`[0, 1]` before `[[3, 5]]`) or strictly after all (`[8, 9]` after `[[3, 5]]`).",
      ],
      interviewTips: [
        "Walk through all 3 phases explicitly and verify empty-array and touching-boundary cases.",
        "If asked for `O(log N)` query lookup or repeated insertions, explain maintaining disjoint intervals in a `TreeMap<Integer, Integer>` keyed by start.",
      ],
      relatedProblemIds: ["merge-intervals", "non-overlapping-intervals", "minimum-number-of-platforms-required-for-a-railway"],
    },
  },

  {
    id: "merge-intervals",
    sequenceNumber: 230,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--scheduling-and-interval-problems",
    topicTitle: "Scheduling and Interval Problems",
    title: "Merge Intervals",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Arrays", "Sorting"],
    patternTags: ["Intervals / Scheduling", "Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/merge-intervals",
      leetcodeUrl: "https://leetcode.com/problems/merge-intervals/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/merge-overlapping-intervals",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a collection of inclusive intervals `intervals` where `intervals[i] = [start_i, end_i]` (with `start_i <= end_i`), merge all overlapping or touching intervals (`start_2 <= end_1 && start_1 <= end_2`) and return an array of the resulting disjoint intervals covering the same union.",
      inputFormat:
        "A 2D collection of integer intervals `intervals` (`1 <= N <= 10^4`; C++ `vector<vector<int>>&`, Java `List<List<Integer>>`).",
      outputFormat:
        "Return the list of merged non-overlapping intervals in any order (C++ `vector<vector<int>>`, Java `List<List<Integer>>`).",
      constraints: [
        "1 <= intervals.length <= 10^4",
        "intervals[i].length == 2",
        "0 <= start_i <= end_i <= 10^4",
      ],
      examples: [
        {
          input: "intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]",
          output: "[[1, 6], [8, 10], [15, 18]]",
          explanation: "[1, 3] and [2, 6] overlap (2 <= 3) and merge into [1, 6].",
        },
        {
          input: "intervals = [[1, 4], [4, 5]]",
          output: "[[1, 5]]",
          explanation: "Intervals touching at endpoint 4 share a common point and merge into [1, 5].",
        },
        {
          input: "intervals = [[1, 4], [5, 6]]",
          output: "[[1, 4], [5, 6]]",
          explanation: "4 < 5, so the two intervals are disjoint and remain separate.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> mergeIntervals(vector<vector<int>>& intervals)` | Java: `public List<List<Integer>> merge(List<List<Integer>> intervals)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Unsorted Connected-Component Overlap Expansion",
      intuition: {
        thinking:
          "Without sorting first, two intervals `[1, 4]` and `[6, 9]` might later be bridged by `[3, 7]`. We can still merge all overlapping components by starting from each unvisited interval `[s, e]` and repeatedly scanning all unvisited intervals to absorb anything intersecting `[s, e]` until no new intersection occurs.",
        coreIdea:
          "Maintain `used[n]`. For each unvisited `i`, initialize `[s, e] = intervals[i]`, then repeat scans over `j = 0 .. n - 1`: whenever `!used[j]` overlaps `[s, e]` (`intervals[j][0] <= e && intervals[j][1] >= s`), expand `s = min(s, start_j)`, `e = max(e, end_j)`, mark `used[j] = true`, and re-scan until a full pass adds nothing.",
        whyItWorks:
          "Each connected component of the interval intersection graph collapses to `[minStart, maxEnd]`, and repeating scans until stabilization finds every interval transitively reachable via overlaps.",
      },
      visual: {
        title: "Overlap Expansion on [[1,3], [2,6], [8,10], [15,18]]",
        caption: "Component starting at [1,3] absorbs [2,6] -> [1,6]; [8,10] and [15,18] stay separate.",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "Number Line (0..20)",
          rows: [
            {
              lane: "Input",
              segments: [
                { label: "[1,3]", startPct: 5, widthPct: 10, tone: "accent" },
                { label: "[2,6]", startPct: 10, widthPct: 20, tone: "warn" },
                { label: "[8,10]", startPct: 40, widthPct: 10, tone: "dim" },
                { label: "[15,18]", startPct: 75, widthPct: 15, tone: "dim" },
              ],
            },
            {
              lane: "Merged",
              segments: [
                { label: "[1,6]", startPct: 5, widthPct: 25, tone: "success" },
                { label: "[8,10]", startPct: 40, widthPct: 10, tone: "success" },
                { label: "[15,18]", startPct: 75, widthPct: 15, tone: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Overlap Test",
            desc: "Two intervals [a, b] and [c, d] intersect iff max(a, c) <= min(b, d), equivalently c <= b && d >= a.",
          },
          {
            label: "Fixed-Point Loop",
            desc: "Re-scans whenever [s, e] grows so transitive bridge intervals encountered earlier in the pass are caught.",
          },
        ],
        walkthroughSteps: [
          "Start component at [1, 3], scan others: [2, 6] overlaps -> expand to [1, 6], mark used.",
          "Re-scan finds no unvisited interval overlapping [1, 6] -> emit [1, 6].",
          "Repeat for unvisited [8, 10] and [15, 18] -> output [[1,6], [8,10], [15,18]].",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = intervals.length`; allocate `used[n]` initialized to `false`.",
          "For `i = 0 .. n - 1`: if `used[i]`, continue.",
          "Mark `used[i] = true`, set `s = intervals[i][0]`, `e = intervals[i][1]`.",
          "Loop while `changed`: scan `j = 0 .. n - 1`; if `!used[j]` and `intervals[j][0] <= e && intervals[j][1] >= s`, expand `s = min(s, start_j)`, `e = max(e, end_j)`, set `used[j] = true` and `changed = true`.",
          "Append `[s, e]` to `merged` and return `merged`.",
        ],
        pseudocode: `function mergeIntervals(intervals):
    used <- array of false (size n)
    merged <- []
    for i from 0 to n - 1:
        if used[i]: continue
        used[i] <- true
        s <- intervals[i][0], e <- intervals[i][1]
        repeat:
            changed <- false
            for j from 0 to n - 1:
                if not used[j] and intervals[j][0] <= e and intervals[j][1] >= s:
                    s <- min(s, intervals[j][0])
                    e <- max(e, intervals[j][1])
                    used[j] <- true
                    changed <- true
        until not changed
        merged.append([s, e])
    return merged`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> mergeIntervals(vector<vector<int>>& intervals) {
        int n = static_cast<int>(intervals.size());
        vector<bool> used(n, false);
        vector<vector<int>> merged;

        for (int i = 0; i < n; ++i) {
            if (used[i]) continue;
            used[i] = true;
            int s = intervals[i][0];
            int e = intervals[i][1];

            bool changed = true;
            while (changed) {
                changed = false;
                for (int j = 0; j < n; ++j) {
                    if (!used[j] && intervals[j][0] <= e && intervals[j][1] >= s) {
                        s = min(s, intervals[j][0]);
                        e = max(e, intervals[j][1]);
                        used[j] = true;
                        changed = true;
                    }
                }
            }
            merged.push_back({s, e});
        }
        return merged;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> merge(List<List<Integer>> intervals) {
        int n = intervals.size();
        boolean[] used = new boolean[n];
        List<List<Integer>> merged = new ArrayList<>();

        for (int i = 0; i < n; i++) {
            if (used[i]) continue;
            used[i] = true;
            int s = intervals.get(i).get(0);
            int e = intervals.get(i).get(1);

            boolean changed = true;
            while (changed) {
                changed = false;
                for (int j = 0; j < n; j++) {
                    if (!used[j]) {
                        int s2 = intervals.get(j).get(0);
                        int e2 = intervals.get(j).get(1);
                        if (s2 <= e && e2 >= s) {
                            s = Math.min(s, s2);
                            e = Math.max(e, e2);
                            used[j] = true;
                            changed = true;
                        }
                    }
                }
            }
            merged.add(Arrays.asList(s, e));
        }
        return merged;
    }
}`,
        lineByLineNotes: [
          "Requires no pre-sorting, so it preserves component discovery order while correctly catching out-of-order bridge intervals.",
          "Repeatedly scanning `0..n-1` whenever `[s, e]` expands results in `O(N^2)` worst-case runtime.",
        ],
        equivalenceNote:
          "Both C++ and Java expand overlap connected components to a fixed point without sorting.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation: "Up to `N` total passes across `N` intervals when disjoint or chaining merges occur.",
        spaceExplanation: "Stores the `used[N]` visited array plus the output intervals.",
      },
    },
    optimized: {
      label: "Sort by Start Time + Single Linear Sweep Merge",
      intuition: {
        thinking:
          "Why did merging without sorting require repeated scans? Because a late interval could bridge two earlier intervals. Once intervals are sorted by `start` ascending, every interval that can overlap the active merged block `[s, e]` appears immediately next in sorted order!",
        coreIdea:
          "Sort intervals ascending by `start` (`end` tie-break). Push the first interval into `merged`. For each subsequent interval `[s, e]`, if `s <= merged.back()[1]`, merge by updating `merged.back()[1] = max(merged.back()[1], e)`; otherwise start a new interval `[s, e]`.",
        whyItWorks:
          "Because `intervals` are sorted by `start`, any interval `k` starting after a gap (`intervals[k][0] > currentEnd`) also guarantees every later interval `m > k` has `intervals[m][0] >= intervals[k][0] > currentEnd`, so the previous block `[currentStart, currentEnd]` is permanently closed.",
        bruteForceBottleneck:
          "Checking pairwise intersections across unsorted intervals takes `O(N^2)` time.",
        eliminatedWork:
          "One `O(N log N)` sort aligns all intersecting intervals contiguously so only the single trailing interval in `merged` ever needs comparison.",
        techniqueUsed: "Start-time sorting + single-pass interval union.",
        comparisonWithBruteForce:
          "Improves runtime from `O(N^2)` to `O(N log N)` with clean `O(1)` extra space beyond sorting and output.",
      },
      visual: {
        title: "Sorted Linear Merge Trace on [[1,3], [2,6], [8,10], [15,18]]",
        caption: "Sorted by start: compare each interval solely against the tail of merged[].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init & Check [2, 6]",
              statusNote: "2 <= 3 (overlap) -> extend tail to max(3, 6) = 6",
              cells: [{ label: "merged = [[1, 6]]", highlight: "accent" }],
            },
            {
              stepTitle: "Check [8, 10]",
              statusNote: "8 > 6 (disjoint) -> append [8, 10]",
              cells: [{ label: "merged = [[1, 6], [8, 10]]", highlight: "warn" }],
            },
            {
              stepTitle: "Check [15, 18]",
              statusNote: "15 > 10 (disjoint) -> append [15, 18]",
              cells: [{ label: "Result: [[1, 6], [8, 10], [15, 18]]", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "Active Tail Interval",
            desc: "merged.back() holds the highest end time seen so far for the current contiguous union.",
          },
          {
            label: "Nested Interval Guard",
            desc: "Using max(merged.back()[1], cur[1]) avoids shrinking [1, 10] when absorbing [2, 3].",
          },
        ],
        walkthroughSteps: [
          "Sort intervals by start -> [[1,3], [2,6], [8,10], [15,18]]; push [1,3].",
          "[2,6]: 2 <= 3, extend [1,3] to [1,6].",
          "[8,10] and [15,18] start strictly past previous ends, appending separately -> [[1,6], [8,10], [15,18]].",
        ],
      },
      algorithm: {
        steps: [
          "If `intervals` is empty, return empty.",
          "Sort intervals ascending by `start` (then `end`).",
          "Initialize `merged` with the first interval `[start_0, end_0]`.",
          "For each subsequent `[s, e]`: if `s <= merged.back()[1]`, set `merged.back()[1] = max(merged.back()[1], e)`; else append `[s, e]`.",
          "Return `merged`.",
        ],
        pseudocode: `function mergeIntervals(intervals):
    sort intervals by start ascending
    merged <- [copy(intervals[0])]
    for i from 1 to len(intervals) - 1:
        if intervals[i][0] <= merged.last[1]:
            merged.last[1] <- max(merged.last[1], intervals[i][1])
        else:
            merged.append(copy(intervals[i]))
    return merged`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> mergeIntervals(vector<vector<int>>& intervals) {
        if (intervals.empty()) return {};

        sort(intervals.begin(), intervals.end());
        vector<vector<int>> merged;
        merged.reserve(intervals.size());
        merged.push_back(intervals[0]);

        for (size_t i = 1; i < intervals.size(); ++i) {
            if (intervals[i][0] <= merged.back()[1]) {
                merged.back()[1] = max(merged.back()[1], intervals[i][1]);
            } else {
                merged.push_back(intervals[i]);
            }
        }
        return merged;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> merge(List<List<Integer>> intervals) {
        if (intervals == null || intervals.isEmpty()) return new ArrayList<>();

        // Copy outer list so unmodifiable inputs can be sorted safely
        List<List<Integer>> sorted = new ArrayList<>(intervals);
        sorted.sort((a, b) -> {
            int cmp = Integer.compare(a.get(0), b.get(0));
            return cmp != 0 ? cmp : Integer.compare(a.get(1), b.get(1));
        });

        List<List<Integer>> merged = new ArrayList<>();
        merged.add(new ArrayList<>(Arrays.asList(sorted.get(0).get(0), sorted.get(0).get(1))));

        for (int i = 1; i < sorted.size(); i++) {
            int s = sorted.get(i).get(0);
            int e = sorted.get(i).get(1);
            List<Integer> last = merged.get(merged.size() - 1);
            if (s <= last.get(1)) {
                last.set(1, Math.max(last.get(1), e));
            } else {
                merged.add(new ArrayList<>(Arrays.asList(s, e)));
            }
        }
        return merged;
    }
}`,
        lineByLineNotes: [
          "In Java, copying `intervals` into `new ArrayList<>(intervals)` and wrapping entries in fresh `ArrayList` instances prevents `UnsupportedOperationException` if callers pass `List.of(...)`.",
          "Condition `s <= last.get(1)` merges touching endpoints (`[1, 4]` + `[4, 5]` -> `[1, 5]`).",
        ],
        equivalenceNote:
          "Both C++ (`vector<vector<int>>`) and Java (`List<List<Integer>>`) match exact platform signatures and return sorted disjoint intervals.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(1) auxiliary in C++ / O(N) outer copy in Java (+ O(N) output)",
        timeExplanation: "Sorting `N` intervals takes `O(N log N)` followed by a single `O(N)` merge pass.",
        spaceExplanation: "In-place sort + output container (`O(log N)` sort stack); Java allocates a shallow `O(N)` list reference copy to stay mutation-safe.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unsorted Fixed-Point Overlap Expansion",
          optimized: "Start-Sorted Single Linear Merge",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1) auxiliary (O(N) output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No sorting required",
          optimized: "Clean, fast O(N log N) sweep scaling to 10^5+ intervals",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic repeated scanning across 10^4 intervals",
          optimized: "Mutates C++ vector order unless copied first",
        },
      ],
      preferableReason:
        "Sorting by `start` guarantees overlapping intervals appear contiguously, reducing merging from `O(N^2)` graph traversal to `O(N log N)`.",
      tradeoffNote:
        "Always check `last.end = max(last.end, cur.end)` rather than unconditionally setting `last.end = cur.end`, otherwise nested intervals like `[1, 10]` followed by `[2, 3]` would wrongly shrink!",
    },
    takeaways: {
      keyConcept:
        "Sorting intervals by start coordinate makes every union block contiguous, requiring only a single comparison against the tail of the merged list.",
      algorithmicPattern: "Sort & Merge Intervals",
      commonMistakes: [
        "Overwriting `merged.back()[1] = intervals[i][1]` instead of `max(merged.back()[1], intervals[i][1])` shrinks nested intervals like `[1, 10]` + `[2, 5]` to `[1, 5]`.",
        "Using `<` instead of `<=` fails to merge touching intervals like `[1, 4]` and `[4, 5]`.",
      ],
      edgeCases: [
        "Fully nested intervals (`[[1, 10], [2, 3], [4, 5]]`) must collapse to `[[1, 10]]`.",
        "Zero-length point intervals (`[2, 2]` inside `[1, 3]` or `[2, 4]`) merge cleanly under `<=`.",
      ],
      interviewTips: [
        "Contrast sorting by *start* (Merge Intervals / Insert Interval) with sorting by *end* (Non-overlapping Intervals / N meetings).",
        "Point out that when `N` intervals have already-bounded small integer coordinates `[0..10^4]`, bucket/difference-array sweep can even achieve `O(N + M)`.",
      ],
      relatedProblemIds: ["insert-interval", "non-overlapping-intervals", "minimum-number-of-platforms-required-for-a-railway"],
    },
  },

  {
    id: "minimum-number-of-platforms-required-for-a-railway",
    sequenceNumber: 231,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--scheduling-and-interval-problems",
    topicTitle: "Scheduling and Interval Problems",
    title: "Minimum number of platforms required for a railway",
    difficulty: "Core",
    topicTags: ["Greedy Algorithms", "Mathematics"],
    patternTags: ["Intervals / Scheduling"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/minimum-number-of-platforms-required-for-a-railway",
      leetcodeUrl: "https://leetcode.com/problems/divide-intervals-into-minimum-number-of-groups/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/minimum-platforms-required-for-a-railway-station",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given the arrival times `Arrival` and departure times `Departure` of `N` trains visiting a railway station on the same day (`0000` to `2359`), determine the minimum number of platforms required so no train ever waits. A platform cannot host both a departing train and an arriving train at the exact same minute (`Arrival[i] == Departure[j]` requires separate platforms).",
      inputFormat:
        "Two integer arrays `Arrival` and `Departure` of length `N` (`1 <= N <= 10^5`, `0 <= Arrival[i] <= Departure[i] <= 2359`).",
      outputFormat:
        "Return an integer denoting the minimum number of platforms needed (maximum simultaneous trains).",
      constraints: [
        "1 <= N <= 10^5",
        "0 <= Arrival[i] <= Departure[i] <= 2359",
        "Equal arrival and departure times count as overlapping.",
      ],
      examples: [
        {
          input: "Arrival = [900, 940, 950, 1100, 1500, 1800], Departure = [910, 1200, 1120, 1130, 1900, 2000]",
          output: "3",
          explanation: "At time 1100, trains [940,1200], [950,1120], and [1100,1130] all occupy the station concurrently.",
        },
        {
          input: "Arrival = [900, 1100, 1235], Departure = [1000, 1200, 1240]",
          output: "1",
          explanation: "No two trains overlap in time, so 1 platform handles all three sequentially.",
        },
        {
          input: "Arrival = [900, 1000, 1200], Departure = [1000, 1200, 1240]",
          output: "2",
          explanation: "Train 1 departs at 1000 when train 2 arrives at 1000 (and similarly at 1200), requiring 2 platforms.",
        },
      ],
      starterSignatureNote:
        "C++: `int findPlatform(vector<int>& Arrival, vector<int>& Departure)` | Java: `public int findPlatform(int[] Arrival, int[] Departure)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Pairs Instant Occupancy Count at Each Arrival",
      intuition: {
        thinking:
          "The number of trains occupying the station can only reach a new peak at the exact moment a train arrives. Therefore, checking how many trains are present at every train's arrival instant `Arrival[i]` directly finds the peak platform demand.",
        coreIdea:
          "For each train `i`, count all trains `j` (including `i` itself) whose interval `[Arrival[j], Departure[j]]` contains `Arrival[i]`, i.e., `Arrival[j] <= Arrival[i] && Arrival[i] <= Departure[j]`. Return the maximum count over all `i`.",
        whyItWorks:
          "Because train intervals are closed (`[Arrival[j], Departure[j]]` since touching at `Arrival == Departure` requires two platforms), occupancy only steps upward at `Arrival[i]` points, so testing all `N` arrival timestamps never misses the maximum concurrency.",
      },
      visual: {
        title: "Platform Occupancy Timeline on Example 1",
        caption: "Peak simultaneous presence occurs at t = 1100 with 3 trains active across 3 platforms.",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "Time (900..2000)",
          rows: [
            {
              lane: "Platform 1",
              segments: [
                { label: "900-910", startPct: 0, widthPct: 4, tone: "accent" },
                { label: "940-1200", startPct: 5, widthPct: 24, tone: "success" },
                { label: "1500-1900", startPct: 54, widthPct: 36, tone: "accent" },
              ],
            },
            {
              lane: "Platform 2",
              segments: [
                { label: "950-1120", startPct: 6, widthPct: 16, tone: "warn" },
                { label: "1800-2000", startPct: 81, widthPct: 19, tone: "accent" },
              ],
            },
            {
              lane: "Platform 3",
              segments: [
                { label: "1100-1130 (Peak=3)", startPct: 18, widthPct: 8, tone: "error" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Closed-Interval Containment",
            desc: "Arrival[j] <= Arrival[i] <= Departure[j] treats exact boundary touch (1000 == 1000) as active overlap.",
          },
          {
            label: "Peak Arrival Sampling",
            desc: "Samples occupancy at every train's arrival minute and takes the global maximum.",
          },
        ],
        walkthroughSteps: [
          "At Arrival[0]=900: 1 train active -> count = 1.",
          "At Arrival[3]=1100: trains [940,1200], [950,1120], and [1100,1130] all contain 1100 -> count = 3.",
          "All remaining arrivals (1500, 1800) have <= 2 active trains -> return max = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = Arrival.length`; initialize `maxPlatforms = 0`.",
          "For `i = 0 .. n - 1`: set `count = 0`.",
          "For `j = 0 .. n - 1`: if `Arrival[j] <= Arrival[i] && Arrival[i] <= Departure[j]`, increment `count`.",
          "Update `maxPlatforms = max(maxPlatforms, count)`.",
          "Return `maxPlatforms`.",
        ],
        pseudocode: `function findPlatform(Arrival, Departure):
    maxPlatforms <- 0
    for i from 0 to N - 1:
        count <- 0
        for j from 0 to N - 1:
            if Arrival[j] <= Arrival[i] and Arrival[i] <= Departure[j]:
                count <- count + 1
        maxPlatforms <- max(maxPlatforms, count)
    return maxPlatforms`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findPlatform(vector<int>& Arrival, vector<int>& Departure) {
        int n = static_cast<int>(Arrival.size());
        int maxPlatforms = 0;

        for (int i = 0; i < n; ++i) {
            int active = 0;
            for (int j = 0; j < n; ++j) {
                // Closed check: simultaneous arrival and departure requires separate platforms
                if (Arrival[j] <= Arrival[i] && Arrival[i] <= Departure[j]) {
                    active++;
                }
            }
            maxPlatforms = max(maxPlatforms, active);
        }
        return maxPlatforms;
    }
};`,
        java: `class Solution {
    public int findPlatform(int[] Arrival, int[] Departure) {
        int n = Arrival.length;
        int maxPlatforms = 0;

        for (int i = 0; i < n; i++) {
            int active = 0;
            for (int j = 0; j < n; j++) {
                if (Arrival[j] <= Arrival[i] && Arrival[i] <= Departure[j]) {
                    active++;
                }
            }
            maxPlatforms = Math.max(maxPlatforms, active);
        }
        return maxPlatforms;
    }
}`,
        lineByLineNotes: [
          "Testing `Arrival[j] <= Arrival[i] <= Departure[j]` counts train `i` itself (`active >= 1` for `N >= 1`) and handles simultaneous arrivals cleanly.",
          "Runs cleanly in `O(1)` extra space, but takes `O(N^2)` comparisons.",
        ],
        equivalenceNote:
          "Both C++ and Java evaluate exact closed-interval concurrency at every train's arrival minute.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation: "Checks `N` intervals against `N` arrival timestamps (`O(N^2)`), which times out for `N = 10^5`.",
        spaceExplanation: "Uses only scalar counters.",
      },
    },
    optimized: {
      label: "Independent Arrival/Departure Sort + Two-Pointer Sweep-Line",
      intuition: {
        thinking:
          "Platform count at any moment depends only on *how many* trains have arrived minus *how many* have departed—not which specific departure belongs to which arrival! Sorting `Arrival` and `Departure` independently lets us walk chronologically through all arrival and departure events.",
        coreIdea:
          "Sort `Arrival` and `Departure` independently ascending. Use two pointers `i` (next arrival) and `j` (next departure): whenever `Arrival[i] <= Departure[j]`, a train arrives before (or at the same minute as) the earliest departure, so allocate a platform (`platforms++`, `i++`); otherwise a train vacates first (`platforms--`, `j++`). Track `maxPlatforms`.",
        whyItWorks:
          "Processing events in chronological order (`Arrival[i] <= Departure[j]` prioritizes arrivals over same-minute departures!) simulates the exact live platform occupancy across time without maintaining a min-heap.",
        bruteForceBottleneck:
          "Re-scanning all `N` trains for each arrival costs `O(N^2)` operations.",
        eliminatedWork:
          "Sorting both event streams reduces event simulation to a single `O(2N)` two-pointer merge sweep.",
        techniqueUsed: "Chronological Two-Pointer Sweep-Line.",
        comparisonWithBruteForce:
          "Improves runtime from `O(N^2)` down to `O(N log N)` while preserving `O(1)` auxiliary space beyond sorting.",
      },
      visual: {
        title: "Two-Pointer Chronological Sweep on Example 1",
        caption: "Sorted Arr=[900,940,950,1100,1500,1800], Dep=[910,1120,1130,1200,1900,2000].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "900 (Arr) -> 910 (Dep)",
              statusNote: "Arr 900<=910 (+1=1), then Arr 940>910 (-1=0)",
              cells: [
                { label: "900: plat=1", highlight: "accent" },
                { label: "910: plat=0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "940, 950, 1100 (All <= Dep 1120)",
              statusNote: "3 consecutive arrivals before earliest departure 1120",
              cells: [
                { label: "940: plat=1", highlight: "accent" },
                { label: "950: plat=2", highlight: "warn" },
                { label: "1100: plat=3 (MAX)", highlight: "success" },
              ],
            },
            {
              stepTitle: "1120, 1130, 1200 (Dep) -> 1500, 1800 (Arr)",
              statusNote: "Occupancy drops 3->0, then climbs 1->2 (<3)",
              cells: [{ label: "maxPlatforms = 3", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "Tie-Breaking Rule (<=)",
            desc: "Arrival[i] <= Departure[j] processes arrivals BEFORE departures at equal timestamps, enforcing separate platforms.",
          },
          {
            label: "Independent Sorting",
            desc: "Total active count never needs arrival-departure pairing—only chronological +1 and -1 events.",
          },
        ],
        walkthroughSteps: [
          "Sort Arrival = [900, 940, 950, 1100, 1500, 1800] and Departure = [910, 1120, 1130, 1200, 1900, 2000].",
          "Sweep i and j: 900(+1), 910(-1), 940(+1), 950(+1), 1100(+1) reaches peak 3 platforms.",
          "Remaining departures clear platforms before 1500 and 1800 arrive -> return 3.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `Arrival` ascending and `Departure` ascending independently.",
          "Initialize `i = 0`, `j = 0`, `platforms = 0`, `maxPlatforms = 0`.",
          "While `i < n && j < n`:",
          "If `Arrival[i] <= Departure[j]`: increment `platforms`, update `maxPlatforms = max(maxPlatforms, platforms)`, and advance `i++`.",
          "Else: decrement `platforms` and advance `j++`.",
          "Return `maxPlatforms`.",
        ],
        pseudocode: `function findPlatform(Arrival, Departure):
    sort(Arrival)
    sort(Departure)
    i <- 0, j <- 0, platforms <- 0, maxPlatforms <- 0
    while i < N and j < N:
        if Arrival[i] <= Departure[j]:
            platforms <- platforms + 1
            maxPlatforms <- max(maxPlatforms, platforms)
            i <- i + 1
        else:
            platforms <- platforms - 1
            j <- j + 1
    return maxPlatforms`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findPlatform(vector<int>& Arrival, vector<int>& Departure) {
        int n = static_cast<int>(Arrival.size());
        sort(Arrival.begin(), Arrival.end());
        sort(Departure.begin(), Departure.end());

        int i = 0, j = 0;
        int platforms = 0;
        int maxPlatforms = 0;

        while (i < n && j < n) {
            if (Arrival[i] <= Departure[j]) {
                platforms++;
                maxPlatforms = max(maxPlatforms, platforms);
                i++;
            } else {
                platforms--;
                j++;
            }
        }
        return maxPlatforms;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findPlatform(int[] Arrival, int[] Departure) {
        int n = Arrival.length;
        Arrays.sort(Arrival);
        Arrays.sort(Departure);

        int i = 0, j = 0;
        int platforms = 0;
        int maxPlatforms = 0;

        while (i < n && j < n) {
            if (Arrival[i] <= Departure[j]) {
                platforms++;
                maxPlatforms = Math.max(maxPlatforms, platforms);
                i++;
            } else {
                platforms--;
                j++;
            }
        }
        return maxPlatforms;
    }
}`,
        lineByLineNotes: [
          "Stopping the loop once `i == n` is safe because all remaining elements are only departures (`platforms` can only decrease).",
          "Using `<=` ensures an arrival at minute `t` increments `platforms` before a departure at minute `t` decrements it.",
        ],
        equivalenceNote:
          "Both C++ and Java sort `Arrival` and `Departure` independently and run the identical two-pointer sweep.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(1) auxiliary (O(log N) sort stack)",
        timeExplanation: "Sorting two arrays of size `N` takes `O(N log N)`, followed by at most `2N` pointer increments.",
        spaceExplanation: "Uses only four scalar integers beyond in-place sorting.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "All-Pairs Arrival Occupancy Check",
          optimized: "Independent Sort + Two-Pointer Sweep-Line",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not modify Arrival or Departure arrays",
          optimized: "Scales effortlessly to N = 10^5 trains",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic runtime times out for N = 10^5",
          optimized: "Breaks original (Arrival[i], Departure[i]) index pairing via in-place sort",
        },
      ],
      preferableReason:
        "Sorting arrival and departure timestamps separately turns a `O(N^2)` concurrency check into an `O(N log N)` chronological sweep without a min-heap.",
      tradeoffNote:
        "Because timestamps lie in `0..2359` (a bounded range of 2400 values), a prefix-sum difference array `diff[2361]` solves the problem in strict `O(N + 2400)` time if input arrays cannot be mutated.",
    },
    takeaways: {
      keyConcept:
        "Maximum simultaneous trains equals the peak prefix balance when arrivals (`+1`) and departures (`-1`) are sorted chronologically with ties favoring arrivals (`<=`).",
      algorithmicPattern: "Event Sweep-Line / Two-Pointer Interval Depth",
      commonMistakes: [
        "Sorting `(Arrival[i], Departure[i])` pairs together and sweeping with a single pointer fails unless a Min-Heap tracks departures; independent sorting avoids needing a heap entirely.",
        "Using strict `<` in `Arrival[i] < Departure[j]` misses Example 3 where simultaneous arrival and departure at `1000` require 2 platforms.",
      ],
      edgeCases: [
        "Train departing at the exact same minute another arrives (`[900, 1000]` and `[1000, 1200]`) -> requires `2` platforms.",
        "Zero-duration trains (`Arrival[i] == Departure[i]`) still occupy a platform at that minute.",
      ],
      interviewTips: [
        "Explain clearly why breaking the pairing between `Arrival[i]` and `Departure[i]` is safe: at any timestamp `t`, active occupancy equals `(# arrivals <= t) - (# departures < t)`.",
        "Mention the `O(N + T)` fixed-bucket difference-array alternative (`diff[arr]++, diff[dep + 1]--`) when timestamps are bounded by `2359`.",
      ],
      relatedProblemIds: ["n-meetings-in-one-room", "non-overlapping-intervals", "merge-intervals"],
    },
  },

  {
    id: "valid-paranthesis-checker",
    sequenceNumber: 232,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--hard",
    topicTitle: "Hard",
    title: "Valid Parenthesis Checker",
    difficulty: "Pro",
    topicTags: ["Greedy Algorithms", "Arrays"],
    patternTags: ["Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/valid-paranthesis-checker",
      leetcodeUrl: "https://leetcode.com/problems/valid-parenthesis-string/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s` consisting solely of `'('`, `')'`, and wildcard `'*'`, determine whether `s` can represent a valid balanced parenthesis string. Each `'*'` wildcard may independently be interpreted as `'('`, `')'`, or the empty string `\"\"`.",
      inputFormat:
        "A string `s` of length `n` (`1 <= n <= 10^4`) containing only characters `'('`, `')'`, and `'*'`.",
      outputFormat:
        "Return `true` if there exists a valid assignment for every `'*'`, otherwise `false`.",
      constraints: [
        "1 <= s.length <= 10^4",
        "s[i] is one of '(', ')', or '*'",
      ],
      examples: [
        {
          input: 's = "(*))"',
          output: "true",
          explanation: "Treating '*' as '(' yields \"(())\", which is balanced.",
        },
        {
          input: 's = "*(()"',
          output: "false",
          explanation: "Even treating '*' as '(' or empty cannot match the two unclosed '(' at the end.",
        },
        {
          input: 's = "(**()))"',
          output: "true",
          explanation: "Assigning the first '*' to '(' and the second '*' to empty yields \"((()))\", which is valid.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isValid(string s)` | Java: `public boolean isValid(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Bottom-Up State Reachability Dynamic Programming",
      intuition: {
        thinking:
          "Because each `'*'` branches into 3 choices (`+1`, `-1`, or `0` to the open-parenthesis balance), naive recursion explores `3^N` paths. Memoizing or tabulating over `(index, openCount)` collapses identical states since validity from `index` onward depends solely on the current `openCount`.",
        coreIdea:
          "Build a DP reachability table (rolling or 2D `dp[i][open]`) tracking whether `open` unmatched `'('` parentheses is reachable after prefix `s[0 .. i - 1]` without ever dropping below `0`. Return whether `open == 0` is reachable at `i == n`.",
        whyItWorks:
          "A parenthesis string is valid iff its running balance stays `>= 0` everywhere and ends at `0`. Tabulating every reachable balance `0 .. n` at each index explores all valid `'*'` interpretations without exponential blowup.",
      },
      visual: {
        title: "DP Reachable Balance Set on s = \"(*))\"",
        caption: "Each character transforms the set of reachable non-negative open balances.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start (i = 0) -> '('",
              statusNote: "0 -> {1}",
              cells: [{ label: "reachable = {1}", highlight: "accent" }],
            },
            {
              stepTitle: "i = 1: '*'",
              statusNote: "1 branches to 1-1=0, 1+0=1, 1+1=2",
              cells: [{ label: "reachable = {0, 1, 2}", highlight: "warn" }],
            },
            {
              stepTitle: "i = 2: ')' -> i = 3: ')'",
              statusNote: "{0,1,2} -> {0,1} -> {0} (valid!)",
              cells: [{ label: "reachable = {0} -> true", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "DP State (index, openCount)",
            desc: "Tracks every non-negative open balance achievable after prefix s[0..index-1].",
          },
          {
            label: "Non-Negative Guard",
            desc: "Any transition producing openCount < 0 is immediately discarded.",
          },
        ],
        walkthroughSteps: [
          "Initialize dp[0] = true (balance 0 before string starts).",
          "At '(': shift reachable balances +1 -> {1}; at '*': expand {1} to {0, 1, 2}.",
          "Two ')' shift reachable balances down twice: {0, 1, 2} -> {0, 1} -> {0}; dp[0] is true -> return true.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = s.length`; create boolean array `dp` of size `n + 1` with `dp[0] = true`.",
          "For each character `ch` in `s`, allocate `nextDp` of size `n + 1` initialized to `false`.",
          "For every `open = 0 .. n` where `dp[open]` is true:",
          "If `ch == '('` or `ch == '*'` (and `open + 1 <= n`), set `nextDp[open + 1] = true`; if `ch == ')'` or `ch == '*'` (and `open - 1 >= 0`), set `nextDp[open - 1] = true`; if `ch == '*'`, set `nextDp[open] = true`.",
          "Swap `dp = nextDp`. After scanning `s`, return `dp[0]`.",
        ],
        pseudocode: `function isValid(s):
    n <- len(s)
    dp <- boolean array[n + 1] with dp[0] = true
    for ch in s:
        nextDp <- boolean array[n + 1] (all false)
        for open from 0 to n:
            if not dp[open]: continue
            if (ch == '(' or ch == '*') and open + 1 <= n:
                nextDp[open + 1] <- true
            if (ch == ')' or ch == '*') and open - 1 >= 0:
                nextDp[open - 1] <- true
            if ch == '*':
                nextDp[open] <- true
        dp <- nextDp
    return dp[0]`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        int n = static_cast<int>(s.size());
        vector<bool> dp(n + 1, false);
        dp[0] = true;

        for (char ch : s) {
            vector<bool> nextDp(n + 1, false);
            for (int open = 0; open <= n; ++open) {
                if (!dp[open]) continue;
                if ((ch == '(' || ch == '*') && open + 1 <= n) {
                    nextDp[open + 1] = true;
                }
                if ((ch == ')' || ch == '*') && open - 1 >= 0) {
                    nextDp[open - 1] = true;
                }
                if (ch == '*') {
                    nextDp[open] = true;
                }
            }
            dp.swap(nextDp);
        }
        return dp[0];
    }
};`,
        java: `class Solution {
    public boolean isValid(String s) {
        int n = s.length();
        boolean[] dp = new boolean[n + 1];
        dp[0] = true;

        for (int i = 0; i < n; i++) {
            char ch = s.charAt(i);
            boolean[] nextDp = new boolean[n + 1];
            for (int open = 0; open <= n; open++) {
                if (!dp[open]) continue;
                if ((ch == '(' || ch == '*') && open + 1 <= n) {
                    nextDp[open + 1] = true;
                }
                if ((ch == ')' || ch == '*') && open - 1 >= 0) {
                    nextDp[open - 1] = true;
                }
                if (ch == '*') {
                    nextDp[open] = true;
                }
            }
            dp = nextDp;
        }
        return dp[0];
    }
}`,
        lineByLineNotes: [
          "Rolling 1D `dp` uses `O(N)` memory instead of `O(N^2)` 2D table while exploring the identical state space `(i, open)` in `O(N^2)` time.",
          "Bounds `open + 1 <= n` and `open - 1 >= 0` prevent out-of-range array access.",
        ],
        equivalenceNote:
          "Both C++ and Java tabulate all reachable open-parenthesis counts across every character of `s`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation: "Scans up to `N + 1` possible open balances for each of the `N` characters (`O(N^2)`), which risks TLE when `N = 10^4`.",
        spaceExplanation: "Maintains two boolean rolling arrays of size `N + 1`.",
      },
    },
    optimized: {
      label: "Greedy Min-Max Open Balance Interval [low, high]",
      intuition: {
        thinking:
          "Look closely at the reachable open-balance set in the DP trace above: `{1}` -> `{0, 1, 2}` -> `{0, 1}` -> `{0}`. Notice it is ALWAYS a contiguous interval of integers `[minOpen, maxOpen]` (or all values of the same parity? Wait—even better, `'*'` can be empty (`+0`), `'('` (`+1`), or `')'` (`-1`), so every step widens or shifts a single contiguous range `[minOpen, maxOpen]`!).",
        coreIdea:
          "Track only the minimum possible unmatched `'('` count `minOpen` and maximum possible unmatched `'('` count `maxOpen`. Update both at each character (`'('`: `+1, +1`; `')'`: `-1, -1`; `'*'`: `-1, +1`), clamp `minOpen = max(0, minOpen)`, and immediately return `false` if `maxOpen < 0`. At the end, return `minOpen == 0`.",
        whyItWorks:
          "By induction, if the valid achievable open counts form a contiguous range `[minOpen, maxOpen]`, then `'('` shifts it to `[minOpen+1, maxOpen+1]`, `')'` shifts and clips negative prefixes to `[max(0, minOpen-1), maxOpen-1]`, and `'*'` unions `{r-1, r, r+1}`, which is strictly the contiguous interval `[max(0, minOpen-1), maxOpen+1]`!",
        bruteForceBottleneck:
          "Explicitly scanning `0 .. N` balance states at every character takes `O(N^2)` time and `O(N)` array storage.",
        eliminatedWork:
          "Collapses the entire boolean DP array into its two endpoints `minOpen` and `maxOpen`.",
        techniqueUsed: "Contiguous DP-state compression (`[minOpen, maxOpen]` greedy range).",
        comparisonWithBruteForce:
          "Reduces time complexity from `O(N^2)` to `O(N)` and space from `O(N)` down to strict `O(1)`.",
      },
      visual: {
        title: "Greedy [minOpen, maxOpen] Interval Trace on s = \"(*))\"",
        caption: "Only two integers track the entire range of valid open-parenthesis balances.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i=0 '('",
              statusNote: "Both increment by 1",
              cells: [{ label: "[minOpen, maxOpen] = [1, 1]", highlight: "accent" }],
            },
            {
              stepTitle: "i=1 '*'",
              statusNote: "minOpen--, maxOpen++ -> clamp min >= 0",
              cells: [{ label: "[minOpen, maxOpen] = [0, 2]", highlight: "warn" }],
            },
            {
              stepTitle: "i=2 ')' -> i=3 ')'",
              statusNote: "[0,2] -> [-1->0, 1] -> [-1->0, 0]",
              cells: [{ label: "[0, 0] -> minOpen == 0 (true)", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "maxOpen < 0 Early Exit",
            desc: "Even converting every '*' so far into '(' cannot balance the prefix—guaranteed invalid.",
          },
          {
            label: "minOpen Clamp (>= 0)",
            desc: "Branches dropping below 0 are invalid and pruned by treating '*' as empty instead of ')'.",
          },
        ],
        walkthroughSteps: [
          "Start [0, 0]; see '(' -> [1, 1].",
          "See '*' -> [0, 2] (0 = treat '*' as ')', 2 = treat '*' as '(').",
          "See ')' -> clamp(-1 -> 0, 1) = [0, 1]; see ')' -> clamp(-1 -> 0, 0) = [0, 0]; return minOpen == 0 (true).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `minOpen = 0` and `maxOpen = 0`.",
          "For each character `ch` in `s`:",
          "If `ch == '('`, increment both `minOpen` and `maxOpen`.",
          "Else if `ch == ')'`, decrement both `minOpen` and `maxOpen`.",
          "Else (`ch == '*'`), decrement `minOpen` and increment `maxOpen`.",
          "If `maxOpen < 0`, immediately return `false`. Clamp `if (minOpen < 0) minOpen = 0`.",
          "After the loop, return `minOpen == 0`.",
        ],
        pseudocode: `function isValid(s):
    minOpen <- 0, maxOpen <- 0
    for ch in s:
        if ch == '(':
            minOpen <- minOpen + 1
            maxOpen <- maxOpen + 1
        else if ch == ')':
            minOpen <- minOpen - 1
            maxOpen <- maxOpen - 1
        else:
            minOpen <- minOpen - 1
            maxOpen <- maxOpen + 1
        if maxOpen < 0: return false
        if minOpen < 0: minOpen <- 0
    return minOpen == 0`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        int minOpen = 0;
        int maxOpen = 0;

        for (char ch : s) {
            if (ch == '(') {
                minOpen++;
                maxOpen++;
            } else if (ch == ')') {
                minOpen--;
                maxOpen--;
            } else {
                // '*' can behave as ')' (-1), "" (0), or '(' (+1)
                minOpen--;
                maxOpen++;
            }

            // Even treating every '*' as '(' produced too many ')'
            if (maxOpen < 0) return false;
            // Discard invalid negative balance branches (use '*' as "" or '(' instead)
            if (minOpen < 0) minOpen = 0;
        }
        return minOpen == 0;
    }
};`,
        java: `class Solution {
    public boolean isValid(String s) {
        int minOpen = 0;
        int maxOpen = 0;

        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '(') {
                minOpen++;
                maxOpen++;
            } else if (ch == ')') {
                minOpen--;
                maxOpen--;
            } else {
                minOpen--;
                maxOpen++;
            }

            if (maxOpen < 0) return false;
            if (minOpen < 0) minOpen = 0;
        }
        return minOpen == 0;
    }
}`,
        lineByLineNotes: [
          "Why does clamping `minOpen = 0` never introduce false positives? Because whenever `minOpen` reached `-1` via `')'` or `'*'`, either `'*'` was already converted to `\"\"` earlier or `maxOpen >= 0` guarantees some valid branch with balance `>= 0` exists.",
          "Returning `minOpen == 0` at the end verifies that balance `0` lies inside `[minOpen, maxOpen]`.",
        ],
        equivalenceNote:
          "Both C++ and Java track the exact same scalar interval `[minOpen, maxOpen]` in a single pass.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Single linear scan across `s` with `O(1)` work per character.",
        spaceExplanation: "Only two integer range bounds (`minOpen`, `maxOpen`) are maintained.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "DP Reachable Open-Count Table",
          optimized: "Greedy [minOpen, maxOpen] Range Tracking",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Easily adaptable if different bracket types (), [] are introduced",
          optimized: "Handles N = 10^4 instantaneously with zero heap memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic time exceeds fast limits on N = 10^4 strings",
          optimized: "Specific to single-bracket-type balance where reachable states form one interval",
        },
      ],
      preferableReason:
        "Because the reachable balance states at every prefix form a contiguous integer interval, tracking `[minOpen, maxOpen]` achieves `O(N)` time and `O(1)` space.",
      tradeoffNote:
        "Note an intuitive two-pass alternative: left-to-right checking `( + * >= )` and right-to-left checking `) + * >= (` is also `O(N)` time and `O(1)` space.",
    },
    takeaways: {
      keyConcept:
        "Wildcards turn open-bracket balance from a single integer into a contiguous interval `[minOpen, maxOpen]`, valid iff `maxOpen` stays `>= 0` throughout and `minOpen == 0` at the end.",
      algorithmicPattern: "Greedy Balance Range Compression",
      commonMistakes: [
        "Forgetting to check `if (maxOpen < 0) return false` *inside* the loop allows strings like `\")(\"` or `\"*(()\"` (Wait: `\")(\"` would clamp `minOpen` to 0 and pass if you don't exit when `maxOpen < 0`!).",
        "Returning `true` when `minOpen <= 0 && maxOpen >= 0` without clamping `minOpen` to `0` at every prefix fails on invalid prefix states.",
      ],
      edgeCases: [
        "All wildcards `\"***\"` -> valid (`minOpen = 0, maxOpen = 3`), returns `true`.",
        "Closing bracket first `\")(*\"` -> `maxOpen` drops to `-1` at index 0, immediately returns `false`.",
      ],
      interviewTips: [
        "Draw how `{1}` expands to `{0, 1, 2}` under `'*'` to prove visually why the DP reachable set never splits into disjoint gaps.",
        "Mention the two-stack (`leftStack`, `starStack` storing indices) alternative as an intuitive `O(N)`-space stepping stone before presenting `O(1)` `[minOpen, maxOpen]`.",
      ],
      relatedProblemIds: ["candy", "jump-game-ii", "lemonade-change"],
    },
  },

  {
    id: "candy",
    sequenceNumber: 233,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--hard",
    topicTitle: "Hard",
    title: "Candy",
    difficulty: "Pro",
    topicTags: ["Greedy Algorithms", "Arrays"],
    patternTags: ["Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/candy",
      leetcodeUrl: "https://leetcode.com/problems/candy/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/candy-distribution-problem",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "There are `n` children standing in a line, each assigned an integer score in `ratings`. Distribute candies to the children so that: (1) every child receives at least 1 candy, and (2) any child with a strictly higher rating than an adjacent neighbor receives strictly more candies than that neighbor. Compute and return the minimum total number of candies required.",
      inputFormat:
        "An integer array `ratings` of length `n` (`1 <= n <= 5 * 10^4`).",
      outputFormat:
        "Return an integer equal to the minimum total candies needed.",
      constraints: [
        "1 <= ratings.length <= 5 * 10^4",
        "0 <= ratings[i] <= 10^5",
      ],
      examples: [
        {
          input: "ratings = [1, 0, 5]",
          output: "5",
          explanation: "Candies allocated are [2, 1, 2], totaling 5.",
        },
        {
          input: "ratings = [1, 2, 2]",
          output: "4",
          explanation:
            "Candies allocated are [1, 2, 1]. Child 2 has equal rating to child 1, so 1 candy satisfies both rules.",
        },
        {
          input: "ratings = [1, 2, 1, 4, 5]",
          output: "9",
          explanation: "Candies allocated are [1, 2, 1, 2, 3], totaling 1 + 2 + 1 + 2 + 3 = 9.",
        },
      ],
      starterSignatureNote:
        "C++: `int candy(vector<int>& ratings)` | Java: `public int candy(int[] ratings)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Two-Pass Left & Right Neighbor Constraint Arrays",
      intuition: {
        thinking:
          "Each child's candy count is independently constrained from the left (`ratings[i] > ratings[i-1]`) and from the right (`ratings[i] > ratings[i+1]`). Satisfying left constraints alone in one left-to-right pass and right constraints alone in one right-to-left pass, then taking the pointwise maximum, satisfies both directions simultaneously.",
        coreIdea:
          "Allocate `left[n]` and `right[n]` initialized to `1`. Scan `i = 1 .. n - 1`: if `ratings[i] > ratings[i - 1]`, set `left[i] = left[i - 1] + 1`. Scan `i = n - 2 .. 0`: if `ratings[i] > ratings[i + 1]`, set `right[i] = right[i + 1] + 1`. Sum `max(left[i], right[i])`.",
        whyItWorks:
          "`left[i]` is the minimum candies forced by any rising chain ending at `i` from the left, and `right[i]` is the minimum forced by any falling chain starting at `i` to the right. Taking `max(left[i], right[i])` preserves every strict inequality on both sides using the tightest possible lower bound.",
      },
      visual: {
        title: "Two-Pass Left & Right Arrays on ratings = [1, 0, 5]",
        caption: "Pointwise max(left[i], right[i]) satisfies both left and right strict inequalities.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Left Pass (i -> i+1)",
              statusNote: "Only ratings[2]=5 > ratings[1]=0 increments",
              cells: [
                { label: "left[0] = 1", highlight: "dim" },
                { label: "left[1] = 1", highlight: "dim" },
                { label: "left[2] = 2", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Right Pass (i <- i+1)",
              statusNote: "Only ratings[0]=1 > ratings[1]=0 increments",
              cells: [
                { label: "right[0] = 2", highlight: "accent" },
                { label: "right[1] = 1", highlight: "dim" },
                { label: "right[2] = 1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Combine max(left[i], right[i])",
              statusNote: "Sum = 2 + 1 + 2",
              cells: [
                { label: "c[0]=2", highlight: "success" },
                { label: "c[1]=1", highlight: "success" },
                { label: "c[2]=2 -> Total 5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Left Prefix Chain Array",
            desc: "Enforces candies[i] >= candies[i-1] + 1 wherever ratings[i] > ratings[i-1].",
          },
          {
            label: "Right Suffix Chain Array",
            desc: "Enforces candies[i] >= candies[i+1] + 1 wherever ratings[i] > ratings[i+1].",
          },
        ],
        walkthroughSteps: [
          "Left-to-right pass computes left = [1, 1, 2].",
          "Right-to-left pass computes right = [2, 1, 1].",
          "Sum pointwise maxima: max(1,2) + max(1,1) + max(2,1) = 2 + 1 + 2 = 5.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = ratings.length`; if `n <= 1`, return `n`.",
          "Initialize `left[n]` and `right[n]` to `1`.",
          "Scan `i` from `1` to `n - 1`: if `ratings[i] > ratings[i - 1]`, set `left[i] = left[i - 1] + 1`.",
          "Scan `i` from `n - 2` down to `0`: if `ratings[i] > ratings[i + 1]`, set `right[i] = right[i + 1] + 1`.",
          "Sum `max(left[i], right[i])` over all `i` and return the total.",
        ],
        pseudocode: `function candy(ratings):
    n <- len(ratings)
    left <- array of 1 (size n), right <- array of 1 (size n)
    for i from 1 to n - 1:
        if ratings[i] > ratings[i - 1]:
            left[i] <- left[i - 1] + 1
    for i from n - 2 down to 0:
        if ratings[i] > ratings[i + 1]:
            right[i] <- right[i + 1] + 1
    total <- 0
    for i from 0 to n - 1:
        total <- total + max(left[i], right[i])
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int candy(vector<int>& ratings) {
        int n = static_cast<int>(ratings.size());
        if (n <= 1) return n;

        vector<int> left(n, 1);
        vector<int> right(n, 1);

        for (int i = 1; i < n; ++i) {
            if (ratings[i] > ratings[i - 1]) {
                left[i] = left[i - 1] + 1;
            }
        }
        for (int i = n - 2; i >= 0; --i) {
            if (ratings[i] > ratings[i + 1]) {
                right[i] = right[i + 1] + 1;
            }
        }

        int total = 0;
        for (int i = 0; i < n; ++i) {
            total += max(left[i], right[i]);
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int candy(int[] ratings) {
        int n = ratings.length;
        if (n <= 1) return n;

        int[] left = new int[n];
        int[] right = new int[n];
        Arrays.fill(left, 1);
        Arrays.fill(right, 1);

        for (int i = 1; i < n; i++) {
            if (ratings[i] > ratings[i - 1]) {
                left[i] = left[i - 1] + 1;
            }
        }
        for (int i = n - 2; i >= 0; i--) {
            if (ratings[i] > ratings[i + 1]) {
                right[i] = right[i + 1] + 1;
            }
        }

        int total = 0;
        for (int i = 0; i < n; i++) {
            total += Math.max(left[i], right[i]);
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Equal adjacent ratings (`ratings[i] == ratings[i - 1]`) reset the chain to `1` automatically because arrays start filled with `1`.",
          "Even `n = 5 * 10^4` strictly increasing ratings sum to `n * (n + 1) / 2 ~ 1.25 * 10^9`, fitting within signed 32-bit `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute two directional greedy passes and sum pointwise maxima.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Three linear passes over `ratings` take `O(N)` total time.",
        spaceExplanation: "Allocates two auxiliary arrays `left[N]` and `right[N]` of length `N`.",
      },
    },
    optimized: {
      label: "Single-Pass Peak-Valley Slope Counting",
      intuition: {
        thinking:
          "Any rating array decomposes into flat plateaus, ascending slopes, and descending slopes (mountains). Along a descending slope of length `k`, giving `1, 2, ..., k` candies from bottom to top yields the exact same sum as assigning `k, k-1, ..., 1` top-to-bottom—except at the shared peak, which must equal `max(upPeak, downPeak)`!",
        coreIdea:
          "Initialize `sum = 1` (for child `0`) and scan from `i = 1`: skip flat equals (`sum += 1`), walk ascending runs (`peak++`, `sum += peak`), then walk descending runs (`sum += down`, `down++`). Whenever `down > peak`, add `(down - peak)` so the peak receives `down` candies instead of `peak`.",
        whyItWorks:
          "Summing `1 + 2 + ... + (down - 1)` on the descent assigns `1` to the valley and increases upward toward the peak. If `down > peak`, the mountain peak only got `peak` from the ascent instead of `down` needed by the descent, so a single adjustment `sum += down - peak` bumps the peak to the exact `max(peak, down)` required!",
        bruteForceBottleneck:
          "Two-pass constraint arrays allocate `O(N)` auxiliary heap arrays and traverse the array three times.",
        eliminatedWork:
          "Eliminates both `left[]` and `right[]` arrays completely by accumulating triangular slope sums on the fly in a single pass.",
        techniqueUsed: "Single-pass monotonic mountain slope / peak-adjustment.",
        comparisonWithBruteForce:
          "Achieves the optimal `O(N)` single-pass runtime while reducing auxiliary memory from `O(N)` down to strict `O(1)`.",
      },
      visual: {
        title: "Single-Pass Slope Trace on ratings = [1, 0, 5]",
        caption: "Descent [1 -> 0] triggers down = 2 > peak = 1 (+1 peak fix); ascent [0 -> 5] adds peak = 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init Child 0 (rating=1)",
              statusNote: "Base candy = 1",
              cells: [{ label: "sum = 1, i = 1", highlight: "dim" }],
            },
            {
              stepTitle: "Descent 1 -> 0 (i=1)",
              statusNote: "peak=1, down adds 1 then down=2 > peak -> + (2-1)",
              cells: [
                { label: "down=1: sum += 1 -> 2", highlight: "warn" },
                { label: "down(2) > peak(1): sum += 1 -> 3", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Ascent 0 -> 5 (i=2)",
              statusNote: "peak starts 1 -> increments to 2",
              cells: [{ label: "sum += 2 -> Total = 5", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "Plateau Reset (==)",
            desc: "Equal neighbors share no ordering constraint, adding minimal 1 candy and advancing.",
          },
          {
            label: "Peak Adjustment (down - peak)",
            desc: "Corrects the shared peak whenever the descending side is taller than the ascending side.",
          },
        ],
        walkthroughSteps: [
          "Start with sum = 1 for index 0; at index 1, ratings[1] < ratings[0] so peak = 1, ascent skipped.",
          "Descent step adds down = 1 (sum = 2), increments down = 2; since down(2) > peak(1), add 2 - 1 = 1 (sum = 3).",
          "At index 2, ratings[2] > ratings[1] ascends: peak becomes 2, sum += 2 = 5; return 5.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 1`, return `n`.",
          "Initialize `sum = 1` and `i = 1`.",
          "While `i < n`: if `ratings[i] == ratings[i - 1]`, add `1` to `sum`, advance `i++`, and continue.",
          "Track ascending run: initialize `peak = 1`; while `i < n && ratings[i] > ratings[i - 1]`, increment `peak`, add `peak` to `sum`, and advance `i++`.",
          "Track descending run: initialize `down = 1`; while `i < n && ratings[i] < ratings[i - 1]`, add `down` to `sum`, increment `down`, and advance `i++`.",
          "If `down > peak`, add `(down - peak)` to `sum`. Return `sum`.",
        ],
        pseudocode: `function candy(ratings):
    n <- len(ratings)
    if n <= 1: return n
    sum <- 1, i <- 1
    while i < n:
        if ratings[i] == ratings[i - 1]:
            sum <- sum + 1
            i <- i + 1
            continue
        peak <- 1
        while i < n and ratings[i] > ratings[i - 1]:
            peak <- peak + 1
            sum <- sum + peak
            i <- i + 1
        down <- 1
        while i < n and ratings[i] < ratings[i - 1]:
            sum <- sum + down
            down <- down + 1
            i <- i + 1
        if down > peak:
            sum <- sum + (down - peak)
    return sum`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int candy(vector<int>& ratings) {
        int n = static_cast<int>(ratings.size());
        if (n <= 1) return n;

        int sum = 1;
        int i = 1;
        while (i < n) {
            if (ratings[i] == ratings[i - 1]) {
                sum += 1;
                i++;
                continue;
            }

            int peak = 1;
            while (i < n && ratings[i] > ratings[i - 1]) {
                peak++;
                sum += peak;
                i++;
            }

            int down = 1;
            while (i < n && ratings[i] < ratings[i - 1]) {
                sum += down;
                down++;
                i++;
            }

            // Adjust shared peak if descending chain exceeds ascending chain
            if (down > peak) {
                sum += (down - peak);
            }
        }
        return sum;
    }
};`,
        java: `class Solution {
    public int candy(int[] ratings) {
        int n = ratings.length;
        if (n <= 1) return n;

        int sum = 1;
        int i = 1;
        while (i < n) {
            if (ratings[i] == ratings[i - 1]) {
                sum += 1;
                i++;
                continue;
            }

            int peak = 1;
            while (i < n && ratings[i] > ratings[i - 1]) {
                peak++;
                sum += peak;
                i++;
            }

            int down = 1;
            while (i < n && ratings[i] < ratings[i - 1]) {
                sum += down;
                down++;
                i++;
            }

            // Bump peak height if down slope demands more than ascending peak
            if (down > peak) {
                sum += (down - peak);
            }
        }
        return sum;
    }
}`,
        lineByLineNotes: [
          "Notice the subtle order difference: in the ascent loop `peak++` precedes `sum += peak` (peak reached `upLen + 1`), whereas in the descent loop `sum += down` precedes `down++` (adding `1, 2, ..., downLen` and leaving `down == downLen + 1`).",
          "Because `down` ends at `downLen + 1` and `peak` ends at `upLen + 1`, `down > peak` checks whether the descent length strictly exceeds the ascent length, and `down - peak` adds the exact shortfall.",
        ],
        equivalenceNote:
          "Both C++ and Java implement the identical `O(N)` single-pass `peak`/`down` slope accumulation with `O(1)` extra space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Index `i` strictly advances on every inner and outer step, touching each element once.",
        spaceExplanation: "Uses only scalar counters (`sum`, `i`, `peak`, `down`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two-Pass Left & Right Arrays",
          optimized: "Single-Pass Peak-Valley Slope",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) (3 passes)",
          optimized: "O(N) (1 pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Very intuitive and easy to verify during an interview",
          optimized: "Zero auxiliary heap arrays and single sequential memory pass",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates 2*N integers on the heap",
          optimized: "Requires careful verification of peak vs down off-by-one invariants",
        },
      ],
      preferableReason:
        "The single-pass slope approach matches `O(N)` time while saving `O(N)` memory by recognizing that ascending and descending runs contribute triangular sums bridged by `max(peak, down)`.",
      tradeoffNote:
        "In an interview, start by presenting the crystal-clear Two-Pass array solution (`O(N)` space) to lock in correctness before optimizing space down to `O(1)` via slopes.",
    },
    takeaways: {
      keyConcept:
        "Neighbor constraints decompose into independent left-rising and right-falling chains whose peak takes `max(upPeak, downPeak)`.",
      algorithmicPattern: "Bidirectional Greedy / Single-Pass Monotonic Slope",
      commonMistakes: [
        "Giving equal adjacent neighbors `[1, 2, 2]` strictly increasing or equal candies (`[1, 2, 2] = 5`) instead of resetting child 2 back to `1` (`[1, 2, 1] = 4`).",
        "Mixing up pre-increment on `peak` vs post-increment on `down` in the `O(1)` slope loop, miscalculating the `down - peak` peak correction.",
      ],
      edgeCases: [
        "Strictly decreasing ratings `[5, 4, 3, 2, 1]` -> peak at index 0 starts with `peak = 1` and gets corrected by `down - peak` to `5`, summing to `15`.",
        "Flat plateau peaks `[1, 2, 3, 3, 2, 1]` -> equal neighbor resets `down` at the second `3` cleanly without distorting the left `3`.",
      ],
      interviewTips: [
        "Walk through `[1, 2, 3, 2, 1, 0]` (`up=3, down=4 -> peak adjusted from 3 to 4`) and `[1, 3, 2, 1, 2, 3]` (valley connects cleanly into the next up-slope) to prove the slope code has no off-by-one bugs.",
        "Note that `O(N)` space can also be halved to one `candies[]` array before going down to `O(1)` slope space.",
      ],
      relatedProblemIds: ["valid-paranthesis-checker", "jump-game-ii", "assign-cookies"],
    },
  },

  {
    id: "jump-game-ii",
    sequenceNumber: 234,
    moduleOrder: 10,
    moduleSlug: "greedy-algorithms",
    moduleTitle: "Greedy Algorithms",
    topicId: "greedy-algorithms--hard",
    topicTitle: "Hard",
    title: "Jump Game II",
    difficulty: "Pro",
    topicTags: ["Greedy Algorithms", "Dynamic Programming", "Arrays"],
    patternTags: ["Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/jump-game-ii",
      leetcodeUrl: "https://leetcode.com/problems/jump-game-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/jump-game-ii-minimum-jumps",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You are given a 0-indexed integer array `nums` of length `n` where `nums[i]` denotes the maximum forward jump distance from index `i`. Starting at index `0`, and assuming index `n - 1` is always reachable, compute and return the minimum number of jumps required to reach the last index (`n - 1`).",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^4`, `0 <= nums[i] <= 1000`).",
      outputFormat:
        "Return an integer equal to the minimum number of jumps needed to reach index `n - 1`.",
      constraints: [
        "1 <= nums.length <= 10^4",
        "0 <= nums[i] <= 1000",
        "It is guaranteed that index n - 1 is reachable from index 0.",
      ],
      examples: [
        {
          input: "nums = [2, 3, 1, 1, 4]",
          output: "2",
          explanation: "Jump from index 0 to index 1 (1 step), then jump 3 steps directly to index 4 (total 2 jumps).",
        },
        {
          input: "nums = [2, 3, 0, 1, 4]",
          output: "2",
          explanation: "Jump from index 0 to index 1, then from index 1 directly to index 4 (total 2 jumps).",
        },
        {
          input: "nums = [5, 9, 3, 2, 1, 0, 2, 3, 3, 1, 0, 0]",
          output: "3",
          explanation: "Jump 0 -> 1 (1 jump), 1 -> 8 (2 jumps), and 8 -> 11 (3 jumps).",
        },
      ],
      starterSignatureNote:
        "C++: `int jump(vector<int>& nums)` | Java: `public int jump(int[] nums)` (starter uses package-private `int jump(int[] nums)`) inside `class Solution`.",
    },
    bruteForce: {
      label: "Bottom-Up Minimum-Jumps Dynamic Programming",
      intuition: {
        thinking:
          "Starting from `dp[0] = 0`, every index `i` can transition forward to `j` in `[i + 1, min(n - 1, i + nums[i])]` using `dp[i] + 1` jumps. Computing `dp[k]` from left to right guarantees every incoming jump to `k` has been evaluated before `k` transitions onward.",
        coreIdea:
          "Allocate `dp[n]` initialized to infinity with `dp[0] = 0`. For each `i = 0 .. n - 1`, relax `dp[j] = min(dp[j], dp[i] + 1)` for all `j` in `[i + 1, min(n - 1, i + nums[i])]`. Return `dp[n - 1]`.",
        whyItWorks:
          "Since jumps only increase indices (`j > i`), the transition DAG is topologically ordered by index `0 .. n - 1`, so relaxing outgoing edges in index order computes exact shortest-path distances.",
      },
      visual: {
        title: "Minimum-Jump DP Array on [2, 3, 1, 1, 4]",
        caption: "dp[i] records minimum jumps to reach index i; index 1 relaxes dp[4] to 2.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0 (2)", value: "0", highlight: "accent" },
            { index: "1 (3)", value: "1", highlight: "success" },
            { index: "2 (1)", value: "1", highlight: "dim" },
            { index: "3 (1)", value: "2", highlight: "dim" },
            { index: "4 (4)", value: "2", highlight: "success" },
          ],
          pointers: [
            { label: "i=1 relaxes 2..4", cellIndex: 1, color: "accent" },
            { label: "dp[4] = 2", cellIndex: 4, color: "success" },
          ],
        },
        components: [
          {
            label: "DP Distance Array",
            desc: "dp[k] holds fewest jumps needed to reach index k from 0.",
          },
          {
            label: "Edge Relaxation Loop",
            desc: "Updates up to nums[i] downstream entries per index i.",
          },
        ],
        walkthroughSteps: [
          "Initialize dp = [0, INF, INF, INF, INF].",
          "i = 0 (nums[0]=2) sets dp[1] = 1, dp[2] = 1.",
          "i = 1 (nums[1]=3) updates dp[3] = 2 and dp[4] = 2 -> return dp[4] = 2.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = nums.length`; allocate `dp[n]` initialized to `INT_MAX`, with `dp[0] = 0`.",
          "For `i = 0 .. n - 2`: if `dp[i] == INT_MAX`, continue.",
          "Let `limit = min(n - 1, i + nums[i])`; for `j = i + 1` to `limit`, set `dp[j] = min(dp[j], dp[i] + 1)`.",
          "Return `dp[n - 1]`.",
        ],
        pseudocode: `function jump(nums):
    n <- len(nums)
    dp <- array of INF (size n), dp[0] <- 0
    for i from 0 to n - 2:
        if dp[i] == INF: continue
        for j from i + 1 to min(n - 1, i + nums[i]):
            dp[j] <- min(dp[j], dp[i] + 1)
    return dp[n - 1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
public:
    int jump(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        vector<int> dp(n, INT_MAX);
        dp[0] = 0;

        for (int i = 0; i < n - 1; ++i) {
            if (dp[i] == INT_MAX) continue;
            int limit = min(n - 1, i + nums[i]);
            for (int j = i + 1; j <= limit; ++j) {
                dp[j] = min(dp[j], dp[i] + 1);
            }
        }
        return dp[n - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int jump(int[] nums) {
        int n = nums.length;
        int[] dp = new int[n];
        Arrays.fill(dp, Integer.MAX_VALUE);
        dp[0] = 0;

        for (int i = 0; i < n - 1; i++) {
            if (dp[i] == Integer.MAX_VALUE) continue;
            int limit = Math.min(n - 1, i + nums[i]);
            for (int j = i + 1; j <= limit; j++) {
                dp[j] = Math.min(dp[j], dp[i] + 1);
            }
        }
        return dp[n - 1];
    }
}`,
        lineByLineNotes: [
          "Skipping unreachable positions (`dp[i] == INT_MAX`) avoids integer overflow on `dp[i] + 1` even if zero-traps appear.",
          "Handles `n == 1` smoothly because the loop `i < 0` never executes and returns `dp[0] = 0`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical bottom-up DAG relaxation in `O(N^2)` worst-case time.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation: "Up to `min(N, maxJump)` inner relaxations run for each of `N` outer indices (`O(N * min(N, 1000))`, degrading to `O(N^2)` if jumps scale with `N`).",
        spaceExplanation: "Allocates the `dp[N]` array.",
      },
    },
    optimized: {
      label: "Greedy BFS-Window Level Expansion [l, r]",
      intuition: {
        thinking:
          "Because every edge has unit cost (`1` jump), shortest paths correspond directly to BFS levels! Moreover, every BFS level in Jump Game is always a contiguous range `[l, r]` of indices reachable in exactly `jumps` jumps. Scanning `[l, r]` finds `farthest`, defining the exact next BFS level `[r + 1, farthest]`!",
        coreIdea:
          "Maintain the current jump frontier `[l, r]` initialized to `[0, 0]` and `jumps = 0`. While `r < n - 1`, scan `i` from `l` to `r` to compute `farthest = max(farthest, i + nums[i])`, then advance the window to `[r + 1, farthest]` and increment `jumps`.",
        whyItWorks:
          "Every index in `[l, r]` is reachable in `jumps` steps, and no index `> r` is reachable in `<= jumps` steps. Therefore `[r + 1, farthest]` is precisely the set of newly discovered indices reachable in `jumps + 1` steps—equivalent to BFS without a queue or visited array.",
        bruteForceBottleneck:
          "Repeatedly updating overlapping ranges `[i+1 .. i+nums[i]]` re-visits indices inside `[l, r]` multiple times and allocates `dp[N]`.",
        eliminatedWork:
          "Each index `i` enters exactly one `[l, r]` window and is scanned at most once across the entire run, eliminating both the `dp[]` array and redundant relaxations.",
        techniqueUsed: "Greedy Implicit BFS Level-Window (`[l, r]` frontier).",
        comparisonWithBruteForce:
          "Improves runtime from `O(N^2)` down to strict `O(N)` and reduces space from `O(N)` down to `O(1)`.",
      },
      visual: {
        title: "BFS Jump Levels [l, r] on [2, 3, 1, 1, 4]",
        caption: "Level 0: [0..0] -> Level 1: [1..2] -> Level 2: [3..4] reaches n-1 in 2 jumps.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0 (L0)", value: "2", highlight: "dim" },
            { index: "1 (L1)", value: "3 (1+3=4)", highlight: "accent" },
            { index: "2 (L1)", value: "1 (2+1=3)", highlight: "accent" },
            { index: "3 (L2)", value: "1", highlight: "success" },
            { index: "4 (L2)", value: "4 (target)", highlight: "success" },
          ],
          pointers: [
            { label: "L1: [1..2]", cellIndex: 1, color: "accent" },
            { label: "L2 reaches 4 (jumps=2)", cellIndex: 4, color: "success" },
          ],
          bracket: { from: 1, to: 2, label: "Jump 1 Window -> farthest = 4" },
        },
        components: [
          {
            label: "Current BFS Window [l, r]",
            desc: "Indices reachable in exactly `jumps` steps; every index is scanned once.",
          },
          {
            label: "Next Horizon (farthest)",
            desc: "max(i + nums[i]) over i in [l..r] defines the right boundary of jump (jumps + 1).",
          },
        ],
        walkthroughSteps: [
          "Start at window [0..0], jumps = 0. Scan i=0: farthest = 0 + 2 = 2 -> next window [1..2], jumps = 1.",
          "Window [1..2] (r=2 < 4): scan i=1 (1+3=4) and i=2 (2+1=3) -> farthest = 4.",
          "Advance window to [3..4], jumps = 2. Now r (4) >= n - 1 -> return 2.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `jumps = 0`, `l = 0`, `r = 0`, and `n = nums.length`.",
          "Loop while `r < n - 1`:",
          "Set `farthest = r` and scan `i` from `l` to `r`, updating `farthest = max(farthest, i + nums[i])`.",
          "If `farthest <= r`, break/return `-1` defensively (unreachable).",
          "Update `l = r + 1`, `r = farthest`, and increment `jumps`.",
          "Return `jumps`.",
        ],
        pseudocode: `function jump(nums):
    jumps <- 0, l <- 0, r <- 0
    while r < len(nums) - 1:
        farthest <- r
        for i from l to r:
            farthest <- max(farthest, i + nums[i])
        if farthest <= r:
            return -1
        l <- r + 1
        r <- farthest
        jumps <- jumps + 1
    return jumps`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int jump(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int jumps = 0;
        int l = 0;
        int r = 0;

        while (r < n - 1) {
            int farthest = r;
            for (int i = l; i <= r; ++i) {
                farthest = max(farthest, i + nums[i]);
            }
            if (farthest <= r) return -1;
            l = r + 1;
            r = farthest;
            jumps++;
        }
        return jumps;
    }
};`,
        java: `class Solution {
    public int jump(int[] nums) {
        int n = nums.length;
        int jumps = 0;
        int l = 0;
        int r = 0;

        while (r < n - 1) {
            int farthest = r;
            for (int i = l; i <= r; i++) {
                farthest = Math.max(farthest, i + nums[i]);
            }
            if (farthest <= r) return -1;
            l = r + 1;
            r = farthest;
            jumps++;
        }
        return jumps;
    }
}`,
        lineByLineNotes: [
          "Each index `i` belongs to at most one `[l, r]` interval before `l` skips past `r`, guaranteeing `O(N)` total inner-loop iterations.",
          "Defensive `if (farthest <= r) return -1;` protects against infinite loops if tested on an unreachable array outside guaranteed constraints.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical single-pass BFS-window `[l, r]` expansion in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "The `[l, r]` windows partition `[0 .. n - 1]` into disjoint ranges, so every index is examined at most once.",
        spaceExplanation: "Only four integer variables (`jumps`, `l`, `r`, `farthest`) are maintained.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Bottom-Up Minimum Jumps DP",
          optimized: "Greedy BFS-Window [l, r] Expansion",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Direct shortest-path DP template reusable for weighted jump costs",
          optimized: "Optimal single linear pass with zero extra memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "Slow nested edge relaxation and O(N) dp array",
          optimized: "Relies on every jump having equal cost (1) and contiguous reach intervals",
        },
      ],
      preferableReason:
        "Implicit BFS level windows `[l, r]` compress Jump Game II from `O(N^2)` DP into a strict `O(N)`-time, `O(1)`-space single scan.",
      tradeoffNote:
        "Contrast Jump Game I (`maxReach` single pointer for boolean reachability) with Jump Game II (`[l, r]` window boundaries counting BFS levels).",
    },
    takeaways: {
      keyConcept:
        "Because every jump costs 1 step and spans a contiguous range, BFS levels form disjoint contiguous intervals `[l, r]` advancing in `O(N)` total work.",
      algorithmicPattern: "Greedy Implicit BFS / Sliding Level Frontier",
      commonMistakes: [
        "Returning `1` instead of `0` for `n == 1` (`nums = [0]`): starting at the last index requires 0 jumps.",
        "Always jumping greedily to the index with the largest `nums[i]` rather than the largest `i + nums[i]` inside the current jump window `[l, r]`.",
      ],
      edgeCases: [
        "Single-element array `nums = [0]` -> `r = 0 < n - 1 (0)` is false, correctly returns `0`.",
        "Zero entries inside reachable ranges (`[2, 3, 0, 1, 4]`) are bypassed smoothly by scanning the entire window `[l, r]`.",
      ],
      interviewTips: [
        "Show the equivalent single-loop formulation (`curEnd`, `farthest`, `if (i == curEnd) { jumps++; curEnd = farthest; }` stopping at `i < n - 1`) and note how `[l, r]` makes the BFS analogy crystal clear.",
        "Explain why this fails if jumps could jump backward or have variable weights (where explicit BFS / Dijkstra is needed).",
      ],
      relatedProblemIds: ["jump-game---i", "candy", "valid-paranthesis-checker"],
    },
  },
];

