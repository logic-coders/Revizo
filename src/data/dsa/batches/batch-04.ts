import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_04: DSACodingProblem[] = [
  {
    id: "selection-sort",
    sequenceNumber: 61,
    moduleOrder: 2,
    moduleSlug: "sorting",
    moduleTitle: "Sorting",
    topicId: "sorting--algorithms",
    topicTitle: "Algorithms",
    title: "Selection Sort",
    difficulty: "Core",
    topicTags: ["Sorting", "Arrays"],
    patternTags: ["Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/selection-sort",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/selection-sort-algorithm",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You are given an integer array `nums`. Rearrange its elements in non-decreasing order using the Selection Sort algorithm and return the sorted array. Non-decreasing order means every element is greater than or equal to every element before it, so duplicate values remain adjacent.",
      inputFormat:
        "An integer array `nums` of length `n` containing positive, negative, or duplicate integers.",
      outputFormat:
        "Return the integer array `nums` sorted in non-decreasing order.",
      constraints: [
        "1 <= nums.length <= 10^3",
        "-10^4 <= nums[i] <= 10^4",
        "nums[i] may contain duplicate values",
      ],
      examples: [
        {
          input: "nums = [7, 4, 1, 5, 3]",
          output: "[1, 3, 4, 5, 7]",
          explanation:
            "Repeatedly selecting the minimum from the remaining elements yields 1, then 3, 4, 5, and 7, satisfying 1 <= 3 <= 4 <= 5 <= 7.",
        },
        {
          input: "nums = [5, 4, 4, 1, 1]",
          output: "[1, 1, 4, 4, 5]",
          explanation:
            "Duplicates are preserved in non-decreasing order: 1 <= 1 <= 4 <= 4 <= 5.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> selectionSort(vector<int>& nums)` | Java: `public int[] selectionSort(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Out-of-Place Selection Sort with Auxiliary Array",
      intuition: {
        thinking:
          "How do we implement the selection principle—always picking the smallest remaining number next—without worrying about shifting or overwriting elements inside `nums`? Just keep a boolean `used` marker per index and copy each selected minimum into a fresh output array.",
        coreIdea:
          "Allocate a `result` array and a `used` boolean array of size `n`. For each of the `n` output slots, scan all indices `0..n-1` for the smallest element whose `used[j]` flag is still `false`, mark it used, append it to `result`, and finally copy `result` back into `nums`.",
        whyItWorks:
          "Every element is picked exactly once in non-decreasing order of value because each round chooses the global minimum among all unpicked elements.",
      },
      visual: {
        title: "Out-of-Place Selection Sort Trace on nums = [7, 4, 1, 5, 3]",
        caption: "Each pass finds the smallest unused element in nums and appends it to result[].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initial",
              statusNote: "used = [F, F, F, F, F], result = []",
              cells: [
                { label: "7", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pick 1 (idx 2)",
              statusNote: "min unused = 1 -> result = [1]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "used[2]=T", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pick 2 (idx 4)",
              statusNote: "min unused = 3 -> result = [1, 3]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "used[4]=T", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pick 3 (idx 1)",
              statusNote: "min unused = 4 -> result = [1, 3, 4]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "used[1]=T", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pick 4 & 5",
              statusNote: "min unused = 5 then 7 -> copy result back to nums",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "used[] bitmask", desc: "Prevents picking the same index more than once across rounds." },
          { label: "result[] buffer", desc: "Stores the selected minimums in sorted order before copying back." },
        ],
        walkthroughSteps: [
          "Round 1 scans all 5 elements, locates 1 at index 2, sets used[2] = true, and appends 1.",
          "Round 2 skips index 2, finds 3 at index 4, marks used[4] = true, and appends 3.",
          "Rounds 3 to 5 select 4, 5, and 7 in order, then write [1, 3, 4, 5, 7] back into nums.",
        ],
      },
      algorithm: {
        steps: [
          "Create `result` of size `n` and boolean array `used` of size `n` initialized to `false`.",
          "Repeat `n` times (for output position `k = 0 .. n - 1`): scan `j = 0 .. n - 1` to find `minIdx` with `!used[j]` and smallest `nums[j]`.",
          "Mark `used[minIdx] = true` and assign `result[k] = nums[minIdx]`.",
          "Copy `result` into `nums` and return `nums`.",
        ],
        pseudocode: `function selectionSortBrute(nums):
    n = length(nums)
    result = array of size n
    used = array of size n filled with false
    for k = 0 to n - 1:
        minIdx = -1
        for j = 0 to n - 1:
            if not used[j] and (minIdx == -1 or nums[j] < nums[minIdx]):
                minIdx = j
        used[minIdx] = true
        result[k] = nums[minIdx]
    nums = copy(result)
    return nums`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> selectionSort(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        vector<int> result(n);
        vector<bool> used(n, false);

        // Select the k-th smallest element by scanning all unused positions
        for (int k = 0; k < n; ++k) {
            int minIdx = -1;
            for (int j = 0; j < n; ++j) {
                if (!used[j] && (minIdx == -1 || nums[j] < nums[minIdx])) {
                    minIdx = j;
                }
            }
            used[minIdx] = true;
            result[k] = nums[minIdx];
        }

        // Write sorted output back into nums so both reference and return value are sorted
        nums = result;
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] selectionSort(int[] nums) {
        int n = nums.length;
        int[] result = new int[n];
        boolean[] used = new boolean[n];

        // Select the k-th smallest element by scanning all unused positions
        for (int k = 0; k < n; k++) {
            int minIdx = -1;
            for (int j = 0; j < n; j++) {
                if (!used[j] && (minIdx == -1 || nums[j] < nums[minIdx])) {
                    minIdx = j;
                }
            }
            used[minIdx] = true;
            result[k] = nums[minIdx];
        }

        // Copy sorted values back into nums and return it
        System.arraycopy(result, 0, nums, 0, n);
        return nums;
    }
}`,
        lineByLineNotes: [
          "Initializing `minIdx = -1` avoids relying on magic sentinel values like `INT_MAX` and safely handles negative values.",
          "Scanning `j` from `0` to `n - 1` every pass costs full `N^2` checks regardless of how many items remain.",
          "Copying `result` back into `nums` preserves in-place signature expectations while returning the sorted array.",
        ],
        equivalenceNote:
          "Both C++ and Java implementations perform identical `n^2` scan comparisons, mark `used[minIdx]`, and copy `result` back into `nums`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Each of the N passes scans all N positions (`N * N` inner loop iterations), regardless of input order.",
        spaceExplanation:
          "Allocates both an `N`-element `result` array and an `N`-element `used` array.",
      },
    },
    optimized: {
      label: "In-Place Selection Sort (Direct Suffix Swap)",
      intuition: {
        thinking:
          "Instead of copying minimums into a second array, swap each suffix minimum directly into index `i` so `nums[0..i]` holds the finalized sorted prefix in place.",
        bruteForceBottleneck:
          "The out-of-place version allocates `O(N)` auxiliary memory (`result` and `used`) and re-scans already selected positions on every pass.",
        coreIdea:
          "Partition `nums` implicitly into a sorted prefix `nums[0..i-1]` and an unsorted suffix `nums[i..n-1]`. Find the minimum index `minIdx` inside `[i..n-1]` and swap it directly into slot `i`.",
        eliminatedWork:
          "Eliminates the `result` and `used` arrays (`O(N)` memory) and shrinks the scan window from `N` to `N - i` elements, cutting comparisons in half and skipping redundant self-swaps when `minIdx == i`.",
        techniqueUsed: "In-Place Two-Region Partitioning + Minimum Selection",
        whyItWorks:
          "At the start of pass `i`, `nums[0..i-1]` already holds the `i` smallest elements in sorted order. Placing the minimum of `nums[i..n-1]` at index `i` extends the sorted prefix invariant to `i + 1` while keeping all remaining unsorted elements in `[i+1..n-1]`.",
        comparisonWithBruteForce:
          "Both are `O(N^2)` in worst-case comparisons because Selection Sort must always inspect the unsorted suffix, but in-place Selection Sort drops auxiliary space from `O(N)` to `O(1)` and halves total comparisons from `N^2` to `N(N-1)/2`.",
      },
      visual: {
        title: "In-Place Selection Sort Trace on nums = [7, 4, 1, 5, 3]",
        caption: "Green cells form the finalized sorted prefix; yellow marks the selected minimum swapped into position i.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass i = 0",
              statusNote: "min in [0..4] is 1 at idx 2 -> swap(nums[0], nums[2])",
              cells: [
                { label: "1", highlight: "success" },
                { label: "4", highlight: "dim" },
                { label: "7", highlight: "warn" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pass i = 1",
              statusNote: "min in [1..4] is 3 at idx 4 -> swap(nums[1], nums[4])",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "7", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "4", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Pass i = 2",
              statusNote: "min in [2..4] is 4 at idx 4 -> swap(nums[2], nums[4])",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Pass i = 3",
              statusNote: "min in [3..4] is 5 at idx 3 -> minIdx == i, no swap needed",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Sorted Prefix [0..i-1]", desc: "Elements finalized in their permanent sorted positions." },
          { label: "Unsorted Suffix [i..n-1]", desc: "Remaining window scanned to locate minIdx for position i." },
        ],
        walkthroughSteps: [
          "Pass i = 0 scans [7, 4, 1, 5, 3], finds minimum 1 at index 2, and swaps index 0 with 2.",
          "Pass i = 1 scans [4, 7, 5, 3], finds 3 at index 4, and swaps index 1 with 4.",
          "Pass i = 2 swaps 7 and 4; pass i = 3 sees 5 already at index 3 (minIdx == i), leaving [1, 3, 4, 5, 7].",
        ],
      },
      algorithm: {
        steps: [
          "Loop `i` from `0` to `n - 2` (the last element is automatically in place once `n - 1` elements are fixed).",
          "Initialize `minIdx = i` and scan `j` from `i + 1` to `n - 1`; whenever `nums[j] < nums[minIdx]`, update `minIdx = j`.",
          "If `minIdx != i`, swap `nums[i]` and `nums[minIdx]`.",
          "Return `nums` after all passes complete.",
        ],
        pseudocode: `function selectionSort(nums):
    n = length(nums)
    for i = 0 to n - 2:
        minIdx = i
        for j = i + 1 to n - 1:
            if nums[j] < nums[minIdx]:
                minIdx = j
        if minIdx != i:
            swap(nums[i], nums[minIdx])
    return nums`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> selectionSort(vector<int>& nums) {
        int n = static_cast<int>(nums.size());

        // Place the smallest remaining element at index i in each pass
        for (int i = 0; i < n - 1; ++i) {
            int minIdx = i;
            for (int j = i + 1; j < n; ++j) {
                if (nums[j] < nums[minIdx]) {
                    minIdx = j;
                }
            }
            // Skip self-swap when nums[i] is already the suffix minimum
            if (minIdx != i) {
                swap(nums[i], nums[minIdx]);
            }
        }
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] selectionSort(int[] nums) {
        int n = nums.length;

        // Place the smallest remaining element at index i in each pass
        for (int i = 0; i < n - 1; i++) {
            int minIdx = i;
            for (int j = i + 1; j < n; j++) {
                if (nums[j] < nums[minIdx]) {
                    minIdx = j;
                }
            }
            // Skip self-swap when nums[i] is already the suffix minimum
            if (minIdx != i) {
                int temp = nums[i];
                nums[i] = nums[minIdx];
                nums[minIdx] = temp;
            }
        }
        return nums;
    }
}`,
        lineByLineNotes: [
          "The outer loop stops at `n - 2` because a 1-element suffix `[n-1..n-1]` is trivially sorted.",
          "Using strict `<` (`nums[j] < nums[minIdx]`) avoids unnecessary swaps among equal values, though swapping long-distance can still change relative order of equal keys (Selection Sort is not stable).",
          "At most `n - 1` swaps occur overall, making Selection Sort attractive when array writes (like EEPROM/flash writes) are much costlier than reads.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical index loops and perform the same conditional swap when `minIdx != i`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Total comparisons equal `(N-1) + (N-2) + ... + 1 = N(N-1)/2 = Theta(N^2)` in best, average, and worst cases.",
        spaceExplanation:
          "Only constant scalar indices (`i`, `j`, `minIdx`, `temp`) are used; all swaps happen in place.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Out-of-place selection with `used[]` + `result[]` buffer",
          optimized: "In-place selection swapping `minIdx` into sorted prefix boundary `i`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)` (`N^2` comparisons)",
          optimized: "`O(N^2)` (`N(N-1)/2` comparisons)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary (`result` + `used`)",
          optimized: "`O(1)` auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not overwrite input elements until the final copy",
          optimized: "Zero heap allocations, half the comparisons, at most `N - 1` swaps",
        },
        {
          parameter: "Limitations",
          bruteForce: "Extra `O(N)` memory and double the comparisons",
          optimized: "Still `O(N^2)` even on already-sorted arrays; not stable",
        },
      ],
      preferableReason:
        "In-place Selection Sort achieves the same asymptotic `O(N^2)` bound with half as many comparisons, zero extra heap memory (`O(1)` space), and at most `N - 1` swaps.",
      tradeoffNote:
        "Selection Sort cannot beat `O(N^2)` comparisons because finding the minimum of an unsorted suffix always requires scanning every element in it; however, its `O(N)` total swaps make it uniquely write-efficient compared to Bubble or Insertion Sort.",
    },
    takeaways: {
      keyConcept:
        "Maintain an invariant where `nums[0..i-1]` holds the `i` smallest elements in final sorted order by selecting the minimum of `nums[i..n-1]`.",
      algorithmicPattern: "In-Place Prefix Extension via Suffix Minimum Selection",
      commonMistakes: [
        "Swapping inside the inner `j` loop every time a smaller value is found instead of recording `minIdx` and swapping once per pass.",
        "Forgetting that Selection Sort is NOT stable by default (swapping `[4a, 4b, 1]` moves `4a` past `4b`).",
      ],
      edgeCases: [
        "Single-element array `nums = [x]` (outer loop `i < n - 1` executes 0 times and returns `[x]`).",
        "All identical or negative values (strict `<` avoids swaps when equal; no `INT_MAX` sentinel pitfalls).",
      ],
      interviewTips: [
        "Highlight the `O(N)` swap bound: if memory writes are extremely expensive compared to reads, Selection Sort outperforms Insertion and Bubble Sort in swap count.",
        "Clarify why best-case time is still `Omega(N^2)`—unlike Insertion or adaptive Bubble Sort, Selection Sort has no early-exit condition.",
      ],
      relatedProblemIds: ["bubble-sort", "insertion-sorting", "recursive-bubble-sort"],
    },
  },

  {
    id: "bubble-sort",
    sequenceNumber: 62,
    moduleOrder: 2,
    moduleSlug: "sorting",
    moduleTitle: "Sorting",
    topicId: "sorting--algorithms",
    topicTitle: "Algorithms",
    title: "Bubble Sort",
    difficulty: "Core",
    topicTags: ["Sorting", "Arrays"],
    patternTags: ["Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/bubble-sort",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/bubble-sort-algorithm",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, sort the elements in non-decreasing order using the Bubble Sort algorithm and return the sorted array. In each pass, adjacent out-of-order elements are compared and swapped so larger elements gradually drift to the end.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 1000`).",
      outputFormat:
        "Return the sorted integer array `nums` in non-decreasing order.",
      constraints: [
        "1 <= nums.length <= 10^3",
        "-10^4 <= nums[i] <= 10^4",
        "nums[i] may contain duplicate values",
      ],
      examples: [
        {
          input: "nums = [7, 4, 1, 5, 3]",
          output: "[1, 3, 4, 5, 7]",
          explanation:
            "Adjacent swaps bubble 7 to index 4, then 5 to index 3, then 4 to index 2, and finally 3 to index 1.",
        },
        {
          input: "nums = [5, 4, 4, 1, 1]",
          output: "[1, 1, 4, 4, 5]",
          explanation:
            "Strict `>` comparison only swaps strictly out-of-order pairs, keeping equal elements in place until sorted.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> bubbleSort(vector<int>& nums)` | Java: `public int[] bubbleSort(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Unoptimized Fixed-Pass Bubble Sort (No Early Exit)",
      intuition: {
        thinking:
          "The most direct translation of adjacent swapping checks every adjacent pair `(j, j + 1)` across the full array and repeats that pass `n - 1` times so even the furthest-displaced element can travel across the entire array.",
        coreIdea:
          "Run `n - 1` outer passes; inside each pass, compare every adjacent pair `j = 0 .. n - 2` and swap whenever `nums[j] > nums[j + 1]`, without checking if the array is already sorted or shrinking the sorted tail.",
        whyItWorks:
          "Each pass moves at least the largest misordered element to its final position, so after `n - 1` passes all `n` elements are guaranteed to be sorted.",
      },
      visual: {
        title: "Unoptimized Bubble Sort Full-Range Passes on nums = [7, 4, 1, 5, 3]",
        caption: "Every pass checks all pairs j = 0..3 even after the rightmost elements have settled.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start",
              statusNote: "Unsorted input, 4 passes scheduled",
              cells: [
                { label: "7", highlight: "warn" },
                { label: "4", highlight: "warn" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "After Pass 1",
              statusNote: "7 bubbled to end (4 adjacent checks)",
              cells: [
                { label: "4", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "After Pass 2",
              statusNote: "5 bubbled to idx 3 (still checked up to idx 4)",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "After Pass 3",
              statusNote: "4 bubbled to idx 2",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "After Pass 4",
              statusNote: "Redundant pass 4 still runs 4 comparisons",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Full Range j = 0..n-2", desc: "Re-compares elements already locked into the sorted suffix." },
          { label: "Fixed n-1 Passes", desc: "Executes Pass 4 even though the array was already sorted after Pass 3." },
        ],
        walkthroughSteps: [
          "Pass 1 swaps 7 rightward across 4, 1, 5, and 3, locking 7 at index 4.",
          "Passes 2 and 3 fix 5, 4, 3, and 1 in order, yet still compare against the settled tail.",
          "Pass 4 performs 4 useless comparisons with zero swaps because there is no early-exit flag.",
        ],
      },
      algorithm: {
        steps: [
          "Run outer loop `pass = 0` to `n - 2`.",
          "In each pass, run inner loop `j = 0` to `n - 2`.",
          "If `nums[j] > nums[j + 1]`, swap `nums[j]` and `nums[j + 1]`.",
          "Return `nums` after all `n - 1` passes finish.",
        ],
        pseudocode: `function bubbleSortBrute(nums):
    n = length(nums)
    for pass = 0 to n - 2:
        for j = 0 to n - 2:
            if nums[j] > nums[j + 1]:
                swap(nums[j], nums[j + 1])
    return nums`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> bubbleSort(vector<int>& nums) {
        int n = static_cast<int>(nums.size());

        // Fixed n - 1 passes checking every adjacent pair unconditionally
        for (int pass = 0; pass < n - 1; ++pass) {
            for (int j = 0; j < n - 1; ++j) {
                if (nums[j] > nums[j + 1]) {
                    swap(nums[j], nums[j + 1]);
                }
            }
        }
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] bubbleSort(int[] nums) {
        int n = nums.length;

        // Fixed n - 1 passes checking every adjacent pair unconditionally
        for (int pass = 0; pass < n - 1; pass++) {
            for (int j = 0; j < n - 1; j++) {
                if (nums[j] > nums[j + 1]) {
                    int temp = nums[j];
                    nums[j] = nums[j + 1];
                    nums[j + 1] = temp;
                }
            }
        }
        return nums;
    }
}`,
        lineByLineNotes: [
          "The inner boundary `j < n - 1` checks `nums[j]` and `nums[j + 1]`, avoiding out-of-bounds access at index `n`.",
          "Strict `>` preserves relative order of equal keys (making Bubble Sort stable).",
          "Without a `swapped` flag or shrinking bound, even `[1, 2, 3, 4, 5]` performs `(n - 1)^2` comparisons.",
        ],
        equivalenceNote:
          "C++ and Java loops have identical bounds `(n - 1) * (n - 1)` and swap adjacent elements strictly when `nums[j] > nums[j + 1]`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Always performs `(N - 1)^2` comparisons across best, average, and worst cases.",
        spaceExplanation:
          "Swaps elements in place using only constant loop variables.",
      },
    },
    optimized: {
      label: "Adaptive Bubble Sort (Shrinking Boundary + Early Exit)",
      intuition: {
        thinking:
          "Since each bubble pass locks one more element at the tail and an unchanged pass proves the array is already sorted, shrink the loop bound and exit early on zero swaps.",
        bruteForceBottleneck:
          "Unoptimized Bubble Sort wastes ~50% of comparisons re-checking the sorted suffix and keeps looping when zero swaps occur on an already sorted array.",
        coreIdea:
          "After pass `i`, the largest `i + 1` elements are already locked at `nums[n-i-1 .. n-1]`, so stop the inner loop at `n - 2 - i`. Also track a `swapped` boolean: if an entire pass performs zero swaps, the array is sorted—break immediately.",
        eliminatedWork:
          "Cuts worst-case comparisons in half (`N(N-1)/2` instead of `(N-1)^2`) and drops best-case time on already-sorted inputs from `O(N^2)` to `O(N)`.",
        techniqueUsed: "Shrinking Unsorted Prefix + Early-Exit `swapped` Flag",
        whyItWorks:
          "If `nums[j] <= nums[j + 1]` holds for every adjacent pair `j = 0..n-2-i`, transitivity guarantees `nums[0] <= nums[1] <= ... <= nums[n-1-i]`, so no further swaps can ever happen.",
        comparisonWithBruteForce:
          "Both use `O(1)` space and `O(N^2)` worst-case time, but the adaptive version halves worst-case comparisons and finishes sorted arrays in a single `O(N)` pass.",
      },
      visual: {
        title: "Adaptive Bubble Sort Trace on nums = [7, 4, 1, 5, 3]",
        caption: "Inner scan bound shrinks each pass, and swapped=false halts after Pass 3 (no Pass 4 wasted).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 0 (j=0..3)",
              statusNote: "swapped = true -> 7 locked at idx 4",
              cells: [
                { label: "4", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pass 1 (j=0..2)",
              statusNote: "swapped = true -> 5 locked at idx 3",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pass 2 (j=0..1)",
              statusNote: "swapped = true (4 & 3 swap) -> [1, 3, 4] sorted",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "warn" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pass 3 (j=0..0)",
              statusNote: "1 <= 3 -> swapped = false -> BREAK EARLY!",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Shrinking Bound n-1-i", desc: "Ignores the finalized sorted suffix on subsequent passes." },
          { label: "swapped Flag", desc: "Detects sorted state in one pass and terminates early." },
        ],
        walkthroughSteps: [
          "Pass 0 checks indices 0..3 and locks 7 at index 4.",
          "Pass 1 checks only 0..2 and locks 5; Pass 2 checks only 0..1 and swaps 4 with 3.",
          "Pass 3 checks index 0 vs 1 (`1 <= 3`), observes `swapped == false`, and exits immediately.",
        ],
      },
      algorithm: {
        steps: [
          "Iterate `i` from `0` to `n - 2`.",
          "Set `swapped = false` before scanning `j = 0` to `n - 2 - i`.",
          "Whenever `nums[j] > nums[j + 1]`, swap them and set `swapped = true`.",
          "If `!swapped`, break out of the outer loop early and return `nums`.",
        ],
        pseudocode: `function bubbleSort(nums):
    n = length(nums)
    for i = 0 to n - 2:
        swapped = false
        for j = 0 to n - 2 - i:
            if nums[j] > nums[j + 1]:
                swap(nums[j], nums[j + 1])
                swapped = true
        if not swapped:
            break
    return nums`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> bubbleSort(vector<int>& nums) {
        int n = static_cast<int>(nums.size());

        for (int i = 0; i < n - 1; ++i) {
            bool swapped = false;
            // Suffix [n - i .. n - 1] is already in final sorted order
            for (int j = 0; j < n - 1 - i; ++j) {
                if (nums[j] > nums[j + 1]) {
                    swap(nums[j], nums[j + 1]);
                    swapped = true;
                }
            }
            // No swaps in a full pass implies the array is already sorted
            if (!swapped) {
                break;
            }
        }
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] bubbleSort(int[] nums) {
        int n = nums.length;

        for (int i = 0; i < n - 1; i++) {
            boolean swapped = false;
            // Suffix [n - i .. n - 1] is already in final sorted order
            for (int j = 0; j < n - 1 - i; j++) {
                if (nums[j] > nums[j + 1]) {
                    int temp = nums[j];
                    nums[j] = nums[j + 1];
                    nums[j + 1] = temp;
                    swapped = true;
                }
            }
            // No swaps in a full pass implies the array is already sorted
            if (!swapped) {
                break;
            }
        }
        return nums;
    }
}`,
        lineByLineNotes: [
          "The inner condition `j < n - 1 - i` shrinks the active scan window by 1 every pass.",
          "`swapped` resets to `false` at the start of every pass; forgetting to reset it inside the outer loop disables early exit.",
          "Stability is preserved because `nums[j] > nums[j + 1]` is strict.",
        ],
        equivalenceNote:
          "C++ and Java use identical inner loop bounds `n - 1 - i` and early-exit `swapped` guard.",
      },
      complexity: {
        time: "O(N^2) worst / O(N) best",
        space: "O(1)",
        timeExplanation:
          "Sorted input triggers early exit after `N - 1` comparisons (`O(N)`). Reverse-sorted input requires `N(N-1)/2` comparisons (`O(N^2)`).",
        spaceExplanation:
          "Performs all adjacent swaps in place with only `i`, `j`, `swapped`, and `temp`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Fixed `n - 1` passes over full `0..n-2` range",
          optimized: "Shrinking inner bound `n - 1 - i` with early-exit `swapped` flag",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)` best, average, and worst",
          optimized: "`O(N)` best (sorted), `O(N^2)` average/worst",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal control logic with two plain nested loops",
          optimized: "Linear `O(N)` on nearly/fully sorted data; halves worst-case checks; stable",
        },
        {
          parameter: "Limitations",
          bruteForce: "Always performs `(N - 1)^2` comparisons even on sorted arrays",
          optimized: "Still `O(N^2)` with many swaps on reverse-sorted arrays",
        },
      ],
      preferableReason:
        "Adding a shrinking tail bound and a single boolean `swapped` check unlocks `O(N)` best-case time and cuts worst-case comparisons in half at zero extra space cost.",
      tradeoffNote:
        "Even adaptive Bubble Sort performs more array writes than Insertion Sort on unsorted arrays because each inversion takes a full 3-write swap rather than a 1-write shift.",
    },
    takeaways: {
      keyConcept:
        "Bubble Sort builds the sorted region from right to left by bubbling the largest remaining element via adjacent swaps, and becomes `O(N)` adaptive with a `swapped` flag.",
      algorithmicPattern: "Adjacent Inversion Swapping with Early-Exit Detection",
      commonMistakes: [
        "Using `nums[j] >= nums[j + 1]` instead of `>`, which breaks stability and causes redundant swaps on duplicates.",
        "Declaring `swapped` outside the outer loop instead of resetting it to `false` on every pass.",
      ],
      edgeCases: [
        "Already sorted array `[1, 2, 3, 4]` exits cleanly in 1 pass.",
        "Single-element `[42]` or all-equal `[5, 5, 5]` array handles 0 swaps cleanly.",
      ],
      interviewTips: [
        "Always include the `swapped` optimization in interviews—omitting it is the most common reason interviewers deduct points on Bubble Sort.",
        "Mention that Bubble Sort is stable (`>`), unlike Selection Sort.",
      ],
      relatedProblemIds: ["recursive-bubble-sort", "selection-sort", "insertion-sorting"],
    },
  },

  {
    id: "insertion-sorting",
    sequenceNumber: 63,
    moduleOrder: 2,
    moduleSlug: "sorting",
    moduleTitle: "Sorting",
    topicId: "sorting--algorithms",
    topicTitle: "Algorithms",
    title: "Insertion Sorting",
    difficulty: "Core",
    topicTags: ["Sorting", "Arrays"],
    patternTags: ["Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insertion-sorting",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/insertion-sort-algorithm",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, sort it in non-decreasing order using the Insertion Sort algorithm and return the sorted array. Insertion Sort grows a sorted prefix one element at a time by placing each new element into its proper sorted slot among preceding elements.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 1000`).",
      outputFormat:
        "Return the sorted integer array `nums` in non-decreasing order.",
      constraints: [
        "1 <= nums.length <= 10^3",
        "-10^4 <= nums[i] <= 10^4",
        "nums[i] may contain duplicate values",
      ],
      examples: [
        {
          input: "nums = [7, 4, 1, 5, 3]",
          output: "[1, 3, 4, 5, 7]",
          explanation:
            "Inserting 4 before 7 yields [4, 7]; inserting 1 yields [1, 4, 7]; inserting 5 yields [1, 4, 5, 7]; inserting 3 yields [1, 3, 4, 5, 7].",
        },
        {
          input: "nums = [5, 4, 4, 1, 1]",
          output: "[1, 1, 4, 4, 5]",
          explanation:
            "Each element is inserted strictly before elements greater than itself, preserving non-decreasing order.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> insertionSort(vector<int>& nums)` | Java: `public int[] insertionSort(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Out-of-Place Insertion into Auxiliary Sorted Array",
      intuition: {
        thinking:
          "Think of sorting a hand of playing cards onto a second table: pick the next card from `nums`, scan your sorted hand from left to right to locate where it belongs, shift the right tail of the hand by one slot, and drop the card in.",
        coreIdea:
          "Maintain an auxiliary array `sorted` of length `n`. For each `i = 0..n-1`, linearly find the first position `pos` in `sorted[0..i-1]` where `sorted[pos] > nums[i]`, shift `sorted[pos..i-1]` right by 1, insert `nums[i]` at `sorted[pos]`, and copy `sorted` back into `nums`.",
        whyItWorks:
          "By induction, after step `i`, `sorted[0..i]` contains the first `i + 1` elements in non-decreasing order. After `i = n - 1`, all `n` elements are sorted.",
      },
      visual: {
        title: "Out-of-Place Insertion Sort Trace on nums = [7, 4, 1, 5, 3]",
        caption: "Each nums[i] is placed into sorted[0..i] via forward position search and tail shift.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (key = 7)",
              statusNote: "sorted[0] = 7",
              cells: [{ label: "7", highlight: "success" }],
            },
            {
              stepTitle: "i = 1 (key = 4)",
              statusNote: "pos = 0 -> shift 7 right -> insert 4",
              cells: [
                { label: "4", highlight: "warn" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 2 (key = 1)",
              statusNote: "pos = 0 -> shift [4, 7] right -> insert 1",
              cells: [
                { label: "1", highlight: "warn" },
                { label: "4", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 3 (key = 5)",
              statusNote: "pos = 2 (after 4) -> shift 7 right -> insert 5",
              cells: [
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "warn" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 4 (key = 3)",
              statusNote: "pos = 1 -> shift [4, 5, 7] right -> copy sorted back to nums",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "warn" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "sorted[] Auxiliary Buffer", desc: "Holds the growing sorted prefix separately from nums." },
          { label: "Forward Pos Scan", desc: "Finds insertion point left-to-right before shifting tail right." },
        ],
        walkthroughSteps: [
          "Insert 7 into sorted[0], then find pos=0 for 4 and shift 7 right to get [4, 7].",
          "Find pos=0 for 1 and shift [4, 7] right; find pos=2 for 5 and shift 7 right.",
          "Insert 3 at pos=1, yielding [1, 3, 4, 5, 7], then copy sorted back into nums.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate an auxiliary array `sorted` of size `n`.",
          "For `i = 0` to `n - 1`: set `pos = 0`; while `pos < i && sorted[pos] <= nums[i]`, increment `pos`.",
          "Shift elements `sorted[j - 1]` to `sorted[j]` for `j = i` down to `pos + 1`.",
          "Assign `sorted[pos] = nums[i]`. After the loop, copy `sorted` back into `nums` and return `nums`.",
        ],
        pseudocode: `function insertionSortBrute(nums):
    n = length(nums)
    sorted = array of size n
    for i = 0 to n - 1:
        pos = 0
        while pos < i and sorted[pos] <= nums[i]:
            pos = pos + 1
        for j = i downto pos + 1:
            sorted[j] = sorted[j - 1]
        sorted[pos] = nums[i]
    nums = copy(sorted)
    return nums`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> insertionSort(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        vector<int> sorted(n);

        for (int i = 0; i < n; ++i) {
            int pos = 0;
            // Scan left-to-right to keep equal elements in original order (<=)
            while (pos < i && sorted[pos] <= nums[i]) {
                ++pos;
            }
            // Shift sorted[pos .. i - 1] right by one slot
            for (int j = i; j > pos; --j) {
                sorted[j] = sorted[j - 1];
            }
            sorted[pos] = nums[i];
        }

        nums = sorted;
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] insertionSort(int[] nums) {
        int n = nums.length;
        int[] sorted = new int[n];

        for (int i = 0; i < n; i++) {
            int pos = 0;
            // Scan left-to-right to keep equal elements in original order (<=)
            while (pos < i && sorted[pos] <= nums[i]) {
                pos++;
            }
            // Shift sorted[pos .. i - 1] right by one slot
            for (int j = i; j > pos; j--) {
                sorted[j] = sorted[j - 1];
            }
            sorted[pos] = nums[i];
        }

        System.arraycopy(sorted, 0, nums, 0, n);
        return nums;
    }
}`,
        lineByLineNotes: [
          "Using `<=` when advancing `pos` places `nums[i]` AFTER existing equal elements, preserving stability.",
          "Searching forward from `0` to `pos` always performs `O(N^2)` work even on an already-sorted array because `pos` travels all the way to `i` every iteration.",
          "Allocating `sorted` doubles memory usage compared to in-place shifting.",
        ],
        equivalenceNote:
          "C++ and Java share identical insertion-point scanning, right-shifting, and final copy-back semantics.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Forward scan + right shift always visits `i` elements on iteration `i`, summing to `N(N-1)/2 = Theta(N^2)` even on already-sorted arrays.",
        spaceExplanation:
          "Requires an `N`-element auxiliary `sorted` array plus the final copy-back.",
      },
    },
    optimized: {
      label: "In-Place Key-Shift Insertion Sort",
      intuition: {
        thinking:
          "Keep the sorted prefix inside `nums[0..i-1]` itself, hold `key = nums[i]` in a local variable, and shift only elements strictly greater than `key` rightward from the back.",
        bruteForceBottleneck:
          "The out-of-place version allocates `O(N)` extra space and scans forward from index `0` on every step, causing sorted arrays to still run in `O(N^2)`.",
        coreIdea:
          "Use `nums[0..i-1]` itself as the sorted prefix! Hold `key = nums[i]` in a register and scan backwards (`j = i - 1` down to `0`), shifting any element `nums[j] > key` one slot right (`nums[j + 1] = nums[j]`). Stop immediately when `nums[j] <= key` and drop `key` into `nums[j + 1]`.",
        eliminatedWork:
          "Eliminates the `O(N)` auxiliary array AND skips unnecessary comparisons on already-sorted suffixes—making sorted inputs run in `O(N)` time with 1 write per shift instead of 3-write swaps.",
        techniqueUsed: "In-Place Backward Shift with Early Stop",
        whyItWorks:
          "Because `nums[0..i-1]` is already sorted, the moment we hit `nums[j] <= key` from the right, every element to the left of `j` is also `<= key`. Shifting elements `> key` opens the exact hole `j + 1` for `key`.",
        comparisonWithBruteForce:
          "Reduces auxiliary space from `O(N)` to `O(1)` and improves best-case time on sorted arrays from `O(N^2)` to `O(N)` while keeping worst-case `O(N^2)`.",
      },
      visual: {
        title: "In-Place Key-Shift Insertion Sort on nums = [7, 4, 1, 5, 3]",
        caption: "Backward scan stops immediately upon hitting an element <= key, dropping key into the opened hole.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 1, key = 4",
              statusNote: "7 > 4 -> shift 7 right -> place 4 at idx 0",
              cells: [
                { label: "4", highlight: "warn" },
                { label: "7", highlight: "success" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 2, key = 1",
              statusNote: "7 > 1, 4 > 1 -> shift both -> place 1 at idx 0",
              cells: [
                { label: "1", highlight: "warn" },
                { label: "4", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 3, key = 5",
              statusNote: "7 > 5 -> shift 7; 4 <= 5 STOP! -> place 5 at idx 2",
              cells: [
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "warn" },
                { label: "7", highlight: "success" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 4, key = 3",
              statusNote: "shift 7, 5, 4; 1 <= 3 STOP! -> place 3 at idx 1",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "warn" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "key Register", desc: "Holds nums[i] safely while elements > key shift one slot right." },
          { label: "Backward Early-Stop Guard", desc: "Halts inner loop immediately when nums[j] <= key." },
        ],
        walkthroughSteps: [
          "At i = 1 (key = 4), shift 7 to index 1 and write 4 at index 0.",
          "At i = 2 (key = 1), shift 7 and 4 right and write 1 at index 0.",
          "At i = 3 (key = 5), only 7 shifts before stopping at 4 <= 5; at i = 4 (key = 3), 7, 5, and 4 shift before stopping at 1 <= 3.",
        ],
      },
      algorithm: {
        steps: [
          "Iterate `i` from `1` to `n - 1` (`nums[0..0]` is trivially sorted).",
          "Save `key = nums[i]` and initialize `j = i - 1`.",
          "While `j >= 0 && nums[j] > key`, shift `nums[j + 1] = nums[j]` and decrement `j`.",
          "Place `nums[j + 1] = key`. Return `nums` after the outer loop.",
        ],
        pseudocode: `function insertionSort(nums):
    n = length(nums)
    for i = 1 to n - 1:
        key = nums[i]
        j = i - 1
        while j >= 0 and nums[j] > key:
            nums[j + 1] = nums[j]
            j = j - 1
        nums[j + 1] = key
    return nums`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> insertionSort(vector<int>& nums) {
        int n = static_cast<int>(nums.size());

        // Grow sorted prefix [0..i-1] by shifting larger items right for key
        for (int i = 1; i < n; ++i) {
            int key = nums[i];
            int j = i - 1;
            while (j >= 0 && nums[j] > key) {
                nums[j + 1] = nums[j];
                --j;
            }
            nums[j + 1] = key;
        }
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] insertionSort(int[] nums) {
        int n = nums.length;

        // Grow sorted prefix [0..i-1] by shifting larger items right for key
        for (int i = 1; i < n; i++) {
            int key = nums[i];
            int j = i - 1;
            while (j >= 0 && nums[j] > key) {
                nums[j + 1] = nums[j];
                j--;
            }
            nums[j + 1] = key;
        }
        return nums;
    }
}`,
        lineByLineNotes: [
          "Checking `j >= 0` BEFORE `nums[j] > key` relies on short-circuit evaluation to prevent negative-index access.",
          "Strict `nums[j] > key` stops shifting upon reaching an equal element, guaranteeing Insertion Sort is stable.",
          "Holding `key` uses 1 assignment per shifted element instead of 3 assignments per swap.",
        ],
        equivalenceNote:
          "C++ and Java use identical index loops, short-circuit `j >= 0 && nums[j] > key` check, and key insertion at `j + 1`.",
      },
      complexity: {
        time: "O(N^2) worst / O(N) best",
        space: "O(1)",
        timeExplanation:
          "Best case (already sorted) makes `N - 1` comparisons and 0 shifts (`O(N)`). Reverse-sorted input shifts `1 + 2 + ... + (N - 1) = N(N - 1)/2` times (`O(N^2)`).",
        spaceExplanation:
          "In-place sorting using only scalar variables `i`, `j`, and `key`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Out-of-place insertion into auxiliary `sorted[]` via forward scan",
          optimized: "In-place backward shift with early termination",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)` best, average, and worst",
          optimized: "`O(N)` best (sorted), `O(N^2)` average/worst",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary",
          optimized: "`O(1)` auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple left-to-right mental model on a separate array",
          optimized: "In-place, stable, `O(N)` on nearly sorted data, low constant factor",
        },
        {
          parameter: "Limitations",
          bruteForce: "Extra `O(N)` space and always `O(N^2)` even on sorted arrays",
          optimized: "Degrades to `O(N^2)` when input has `Theta(N^2)` inversions",
        },
      ],
      preferableReason:
        "In-place key-shift Insertion Sort drops auxiliary space to `O(1)` and scans backwards so already-sorted or nearly-sorted inputs terminate in `O(N)` time.",
      tradeoffNote:
        "Even though asymptotic worst-case time is `O(N^2)`, Insertion Sort has tiny overhead and excels on small subarrays (`n <= 32`)—which is why industrial hybrid sorts (Timsort, std::sort Introsort) switch to Insertion Sort at small partition sizes.",
    },
    takeaways: {
      keyConcept:
        "Shift elements strictly greater than `key` one step right from the end of the sorted prefix so `key` lands in its exact ordered position without extra space.",
      algorithmicPattern: "In-Place Prefix Extension via Backward Shift",
      commonMistakes: [
        "Reversing the `while` guard to `nums[j] > key && j >= 0`, which triggers an out-of-bounds read at `j = -1`.",
        "Using `nums[j] >= key` instead of `>`, which breaks stability on equal keys.",
      ],
      edgeCases: [
        "Single-element array `nums = [x]` skips loop (`i = 1 < 1` is false) and returns `[x]`.",
        "Already sorted array `[1, 2, 3, 4]` performs `n - 1` comparisons and 0 shifts.",
      ],
      interviewTips: [
        "Mention why Insertion Sort runs in `O(N + I)` where `I` is the number of inversions—making it linear on nearly sorted streams.",
        "Explain why shifting via `key` is faster in practice than adjacent swapping (one-third as many array writes).",
      ],
      relatedProblemIds: ["recursive-insertion-sort", "bubble-sort", "selection-sort"],
    },
  },

  {
    id: "merge-sorting",
    sequenceNumber: 64,
    moduleOrder: 2,
    moduleSlug: "sorting",
    moduleTitle: "Sorting",
    topicId: "sorting--algorithms",
    topicTitle: "Algorithms",
    title: "Merge Sorting",
    difficulty: "Core",
    topicTags: ["Sorting", "Arrays"],
    patternTags: ["Divide and Conquer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/merge-sorting",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/merge-sort-algorithm",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, sort it in non-decreasing order using the Merge Sort algorithm and return the sorted array. Merge Sort recursively divides the array into two halves, sorts each half, and merges the two sorted halves back together.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^6`).",
      outputFormat:
        "Return the sorted integer array `nums` in non-decreasing order.",
      constraints: [
        "1 <= nums.length <= 10^6",
        "-10^4 <= nums[i] <= 10^4",
        "nums[i] may contain duplicate values",
      ],
      examples: [
        {
          input: "nums = [7, 4, 1, 5, 3]",
          output: "[1, 3, 4, 5, 7]",
          explanation:
            "Splits into [7, 4, 1] and [5, 3], recursively sorts them to [1, 4, 7] and [3, 5], and merges to [1, 3, 4, 5, 7].",
        },
        {
          input: "nums = [5, 4, 4, 1, 1]",
          output: "[1, 1, 4, 4, 5]",
          explanation:
            "Using <= when comparing left and right elements preserves the relative order of duplicate values.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> mergeSort(vector<int>& nums)` | Java: `public int[] mergeSort(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Per-Call Subarray-Allocating Merge Sort",
      intuition: {
        thinking:
          "The most straightforward textbook implementation treats each `merge(low, mid, high)` call independently: copy the left half into a fresh temporary array, copy the right half into a second fresh array, and merge them back into `nums[low..high]`.",
        coreIdea:
          "Recursively divide `[low..high]` at `mid`. On every `merge` call, allocate two separate buffers `leftArr` and `rightArr`, copy `nums[low..mid]` and `nums[mid+1..high]`, merge them via two pointers, and unconditionally execute `merge` even if the two halves are already ordered.",
        whyItWorks:
          "Splitting reduces the problem size by half at every level until 1-element segments (trivially sorted) are reached, and the two-pointer merge combines two sorted subarrays into one sorted subarray.",
      },
      visual: {
        title: "Merge Sort Divide & Merge Tree on nums = [7, 4, 1, 5, 3]",
        caption: "Each merge step allocates fresh left/right arrays and combines sorted subranges.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Divide Root",
              statusNote: "Split [7, 4, 1, 5, 3] at mid = 2",
              cells: [
                { label: "[7, 4, 1]", highlight: "accent" },
                { label: "[5, 3]", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Base Singletons",
              statusNote: "Subarrays of length 1 are trivially sorted",
              cells: [
                { label: "[7]", highlight: "dim" },
                { label: "[4]", highlight: "dim" },
                { label: "[1]", highlight: "dim" },
                { label: "[5]", highlight: "dim" },
                { label: "[3]", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Bottom Merges",
              statusNote: "merge([7],[4])->[4,7], then merge([4,7],[1])->[1,4,7]; right->[3,5]",
              cells: [
                { label: "[1, 4, 7]", highlight: "accent" },
                { label: "[3, 5]", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Final Merge",
              statusNote: "Allocates left[3] + right[2], merges with <= into nums",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Per-Call left[] & right[]", desc: "Newly heap-allocated at each of the O(N) merge calls." },
          { label: "Two-Pointer Merge", desc: "Compares head of left[] and right[], taking <= from left first." },
        ],
        walkthroughSteps: [
          "Split [7, 4, 1, 5, 3] down to 1-element slices [7], [4], [1], [5], [3].",
          "Merge [7] and [4] into [4, 7], then merge [4, 7] with [1] into [1, 4, 7]; merge [5] and [3] into [3, 5].",
          "Finally merge [1, 4, 7] and [3, 5] into [1, 3, 4, 5, 7].",
        ],
      },
      algorithm: {
        steps: [
          "Define `sortRange(nums, low, high)`: if `low >= high`, return.",
          "Compute `mid = low + (high - low) / 2` and recursively sort `[low..mid]` and `[mid+1..high]`.",
          "In `merge(nums, low, mid, high)`, allocate `left` of size `mid - low + 1` and `right` of size `high - mid`, and copy both slices.",
          "Use pointers `i = 0`, `j = 0`, `k = low` to write the smaller of `left[i]` and `right[j]` (favoring `left[i]` on equality) back into `nums[k++]`, then flush leftovers.",
        ],
        pseudocode: `function mergeSortBrute(nums, low, high):
    if low >= high: return
    mid = low + (high - low) / 2
    mergeSortBrute(nums, low, mid)
    mergeSortBrute(nums, mid + 1, high)
    left = copy(nums[low .. mid])
    right = copy(nums[mid + 1 .. high])
    merge left and right back into nums[low .. high]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
    void merge(vector<int>& nums, int low, int mid, int high) {
        int n1 = mid - low + 1;
        int n2 = high - mid;
        // Allocate new heap buffers on every merge call
        vector<int> left(n1), right(n2);
        for (int i = 0; i < n1; ++i) left[i] = nums[low + i];
        for (int j = 0; j < n2; ++j) right[j] = nums[mid + 1 + j];

        int i = 0, j = 0, k = low;
        while (i < n1 && j < n2) {
            // <= keeps Merge Sort stable for duplicate keys
            if (left[i] <= right[j]) {
                nums[k++] = left[i++];
            } else {
                nums[k++] = right[j++];
            }
        }
        while (i < n1) nums[k++] = left[i++];
        while (j < n2) nums[k++] = right[j++];
    }

    void sortRange(vector<int>& nums, int low, int high) {
        if (low >= high) return;
        int mid = low + (high - low) / 2;
        sortRange(nums, low, mid);
        sortRange(nums, mid + 1, high);
        merge(nums, low, mid, high);
    }

public:
    vector<int> mergeSort(vector<int>& nums) {
        if (!nums.empty()) {
            sortRange(nums, 0, static_cast<int>(nums.size()) - 1);
        }
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void merge(int[] nums, int low, int mid, int high) {
        int n1 = mid - low + 1;
        int n2 = high - mid;
        // Allocate new heap arrays on every merge call
        int[] left = new int[n1];
        int[] right = new int[n2];
        for (int i = 0; i < n1; i++) left[i] = nums[low + i];
        for (int j = 0; j < n2; j++) right[j] = nums[mid + 1 + j];

        int i = 0, j = 0, k = low;
        while (i < n1 && j < n2) {
            if (left[i] <= right[j]) {
                nums[k++] = left[i++];
            } else {
                nums[k++] = right[j++];
            }
        }
        while (i < n1) nums[k++] = left[i++];
        while (j < n2) nums[k++] = right[j++];
    }

    private void sortRange(int[] nums, int low, int high) {
        if (low >= high) return;
        int mid = low + (high - low) / 2;
        sortRange(nums, low, mid);
        sortRange(nums, mid + 1, high);
        merge(nums, low, mid, high);
    }

    public int[] mergeSort(int[] nums) {
        if (nums.length > 0) {
            sortRange(nums, 0, nums.length - 1);
        }
        return nums;
    }
}`,
        lineByLineNotes: [
          "Computing `mid = low + (high - low) / 2` avoids signed 32-bit overflow even on huge index ranges.",
          "Calling `vector`/`new int[]` inside `merge` performs `2N - 2` heap allocations per sort—expensive when `N = 10^6`.",
          "Using `left[i] <= right[j]` guarantees stability when equal elements appear.",
        ],
        equivalenceNote:
          "Both C++ and Java divide `[low..high]` identically and allocate two temporary arrays per merge step.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N) live / O(N log N) total allocations",
        timeExplanation:
          "Depth is `log2(N)` levels and each level merges `N` elements total, giving `Theta(N log N)` regardless of input order.",
        spaceExplanation:
          "At most `O(N)` temporary memory is live at once plus `O(log N)` call stack, though `O(N log N)` cumulative bytes are allocated and freed across all calls.",
      },
    },
    optimized: {
      label: "Single-Scratch-Buffer Merge Sort with Sorted-Boundary Skip",
      intuition: {
        thinking:
          "Reuse one pre-allocated scratch buffer across all recursive merges and skip the merge step altogether whenever `nums[mid] <= nums[mid + 1]` already holds.",
        bruteForceBottleneck:
          "Allocating new arrays inside every `merge()` causes millions of allocator/GC calls for `N = 10^6`, and merging already-ordered halves (`nums[mid] <= nums[mid + 1]`) does completely redundant copying.",
        coreIdea:
          "Pre-allocate ONE reusable `temp` buffer of size `n` before recursion starts, and before calling `merge(nums, temp, low, mid, high)`, check `if (nums[mid] <= nums[mid + 1]) return;` to skip merging halves that are already sorted relative to each other.",
        eliminatedWork:
          "Replaces `O(N)` separate heap allocations with 1 single allocation and skips all copying/merging whenever `nums[mid] <= nums[mid+1]` (giving `O(N)` best-case time on sorted arrays).",
        techniqueUsed: "Single Pre-Allocated Scratch Array + Ordered-Boundary Short-Circuit",
        whyItWorks:
          "Since `[low..mid]` and `[mid+1..high]` are already sorted individually, `nums[mid] <= nums[mid + 1]` proves the maximum of the left half is `<=` the minimum of the right half, so `[low..high]` is already globally sorted!",
        comparisonWithBruteForce:
          "Drastically cuts heap/GC overhead from `O(N)` allocations to 1 allocation and improves best-case time from `Theta(N log N)` to `O(N)` while keeping worst-case `O(N log N)`.",
      },
      visual: {
        title: "Single-Buffer Merge Sort with Skip Check on nums = [7, 4, 1, 5, 3]",
        caption: "One shared temp[0..4] buffer handles every merge; sorted boundaries skip copying.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pre-allocate temp",
              statusNote: "1 buffer of size 5 reused across all recursion frames",
              cells: [
                { label: "_", highlight: "dim" },
                { label: "_", highlight: "dim" },
                { label: "_", highlight: "dim" },
                { label: "_", highlight: "dim" },
                { label: "_", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Merge Left Half",
              statusNote: "7 > 4 & 7 > 1 -> merge into temp[0..2] -> [1, 4, 7]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Merge Right Half",
              statusNote: "5 > 3 -> merge into temp[3..4] -> [3, 5]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "3", highlight: "warn" },
                { label: "5", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Root Check & Merge",
              statusNote: "nums[2]=7 > nums[3]=3 -> merge via temp[0..4] -> write back",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Shared temp[n] Buffer", desc: "Allocated once at root; slice temp[low..high] stores merged order." },
          { label: "nums[mid] <= nums[mid+1]", desc: "O(1) boundary check skips entire merge when halves are already ordered." },
        ],
        walkthroughSteps: [
          "Allocate temp of length 5 once before calling recursive sortRange.",
          "Merge subranges directly into temp[low..high] and copy back into nums[low..high].",
          "Before any merge, test nums[mid] <= nums[mid+1]; on sorted data every merge is skipped in O(1).",
        ],
      },
      algorithm: {
        steps: [
          "Allocate a single array `temp` of length `n`.",
          "In `sortRange(nums, temp, low, high)`: return if `low >= high`; split at `mid` and sort `[low..mid]` and `[mid+1..high]`.",
          "If `nums[mid] <= nums[mid + 1]`, return immediately without merging.",
          "Otherwise merge `nums[low..mid]` and `nums[mid+1..high]` into `temp[low..high]`, then copy `temp[low..high]` back to `nums[low..high]`.",
        ],
        pseudocode: `function mergeSort(nums):
    temp = array of size length(nums)
    sortRange(nums, temp, 0, length(nums) - 1)
    return nums

function sortRange(nums, temp, low, high):
    if low >= high: return
    mid = low + (high - low) / 2
    sortRange(nums, temp, low, mid)
    sortRange(nums, temp, mid + 1, high)
    if nums[mid] <= nums[mid + 1]: return
    merge [low..mid] and [mid+1..high] into temp[low..high]
    copy temp[low..high] back into nums[low..high]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
    void merge(vector<int>& nums, vector<int>& temp, int low, int mid, int high) {
        int i = low;
        int j = mid + 1;
        int k = low;

        // Merge directly into the shared scratch buffer temp[low..high]
        while (i <= mid && j <= high) {
            if (nums[i] <= nums[j]) {
                temp[k++] = nums[i++];
            } else {
                temp[k++] = nums[j++];
            }
        }
        while (i <= mid) temp[k++] = nums[i++];
        while (j <= high) temp[k++] = nums[j++];

        for (int idx = low; idx <= high; ++idx) {
            nums[idx] = temp[idx];
        }
    }

    void sortRange(vector<int>& nums, vector<int>& temp, int low, int high) {
        if (low >= high) return;
        int mid = low + (high - low) / 2;
        sortRange(nums, temp, low, mid);
        sortRange(nums, temp, mid + 1, high);
        // Short-circuit: if max(left) <= min(right), range is already sorted
        if (nums[mid] <= nums[mid + 1]) return;
        merge(nums, temp, low, mid, high);
    }

public:
    vector<int> mergeSort(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        if (n <= 1) return nums;
        vector<int> temp(n);
        sortRange(nums, temp, 0, n - 1);
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void merge(int[] nums, int[] temp, int low, int mid, int high) {
        int i = low;
        int j = mid + 1;
        int k = low;

        // Merge directly into the shared scratch buffer temp[low..high]
        while (i <= mid && j <= high) {
            if (nums[i] <= nums[j]) {
                temp[k++] = nums[i++];
            } else {
                temp[k++] = nums[j++];
            }
        }
        while (i <= mid) temp[k++] = nums[i++];
        while (j <= high) temp[k++] = nums[j++];

        System.arraycopy(temp, low, nums, low, high - low + 1);
    }

    private void sortRange(int[] nums, int[] temp, int low, int high) {
        if (low >= high) return;
        int mid = low + (high - low) / 2;
        sortRange(nums, temp, low, mid);
        sortRange(nums, temp, mid + 1, high);
        // Short-circuit: if max(left) <= min(right), range is already sorted
        if (nums[mid] <= nums[mid + 1]) return;
        merge(nums, temp, low, mid, high);
    }

    public int[] mergeSort(int[] nums) {
        int n = nums.length;
        if (n <= 1) return nums;
        int[] temp = new int[n];
        sortRange(nums, temp, 0, n - 1);
        return nums;
    }
}`,
        lineByLineNotes: [
          "Allocating `temp` once outside `sortRange` guarantees `O(1)` heap allocations total regardless of `N` up to `10^6`.",
          "The `if (nums[mid] <= nums[mid + 1]) return;` guard preserves exact `O(N log N)` worst-case behavior while turning already-sorted inputs into `O(N)` total work (recursion visits `2N - 1` nodes doing `O(1)` per node).",
          "Stability is preserved by `nums[i] <= nums[j]`.",
        ],
        equivalenceNote:
          "C++ passes `vector<int>& temp` by reference while Java passes `int[] temp`; both reuse indices `[low..high]` in place with identical control flow.",
      },
      complexity: {
        time: "O(N log N) worst / O(N) best",
        space: "O(N)",
        timeExplanation:
          "Worst and average cases perform `Theta(N log N)` comparisons and copies; already-sorted inputs skip every `merge()` call, taking only `O(N)` recursive traversal time.",
        spaceExplanation:
          "Uses exactly one `N`-element scratch array (`O(N)`) plus `O(log N)` recursion frames.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Allocate new `left[]` and `right[]` inside every recursive `merge()`",
          optimized: "Single pre-allocated `temp[]` buffer + `nums[mid] <= nums[mid+1]` skip",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`Theta(N log N)` always",
          optimized: "`O(N log N)` worst/avg, `O(N)` best (sorted)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` live (`O(N log N)` cumulative heap allocations)",
          optimized: "`O(N)` single allocation + `O(log N)` stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Self-contained `merge()` signature without an external buffer",
          optimized: "10x lower allocator/GC pressure for `N = 10^6`; adaptive on sorted data; stable",
        },
        {
          parameter: "Limitations",
          bruteForce: "Severe allocation churn for large `N = 10^6`",
          optimized: "Still requires `O(N)` auxiliary scratch memory (not `O(1)` in-place)",
        },
      ],
      preferableReason:
        "Passing a single reusable scratch buffer eliminates `O(N)` heap allocations per sort, and the `nums[mid] <= nums[mid + 1]` check cuts out redundant merges on sorted segments.",
      tradeoffNote:
        "Merge Sort guarantees `O(N log N)` worst-case time and stability, making it ideal for linked lists (`O(1)` space) and objects; for primitive arrays under tight memory budgets, Randomized QuickSort avoids the `O(N)` buffer.",
    },
    takeaways: {
      keyConcept:
        "Divide the array recursively into halves and merge sorted halves in `O(N)` linear time while reusing one pre-allocated scratch array.",
      algorithmicPattern: "Divide and Conquer + Two-Pointer Sorted Merge",
      commonMistakes: [
        "Using `<` instead of `<=` during merge (`left[i] < right[j]`), which breaks Merge Sort's stability.",
        "Writing `mid = (low + high) / 2` instead of `low + (high - low) / 2`, or passing `temp` by value in C++ (causing `O(N^2)` copying!).",
      ],
      edgeCases: [
        "`nums.length == 1` returns immediately without allocating `temp`.",
        "Large `N = 10^6` with repeated values or already-sorted arrays runs comfortably within time/memory limits.",
      ],
      interviewTips: [
        "Note that passing `temp` by reference in C++ is critical—passing `vector<int> temp` by value turns Merge Sort into `O(N^2)`!",
        "Explain how Merge Sort naturally underpins inversion counting and external sorting.",
      ],
      relatedProblemIds: ["quick-sorting", "selection-sort", "insertion-sorting"],
    },
  },

  {
    id: "quick-sorting",
    sequenceNumber: 65,
    moduleOrder: 2,
    moduleSlug: "sorting",
    moduleTitle: "Sorting",
    topicId: "sorting--algorithms",
    topicTitle: "Algorithms",
    title: "Quick Sorting",
    difficulty: "Core",
    topicTags: ["Sorting", "Arrays"],
    patternTags: ["Divide and Conquer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/quick-sorting",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/quick-sort-algorithm",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, sort it in non-decreasing order using the Quick Sort algorithm and return the sorted array. Quick Sort selects a pivot element, partitions the remaining elements relative to the pivot, and recursively sorts the partitions.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`).",
      outputFormat:
        "Return the sorted integer array `nums` in non-decreasing order.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "nums[i] may contain duplicate values",
      ],
      examples: [
        {
          input: "nums = [7, 4, 1, 5, 3]",
          output: "[1, 3, 4, 5, 7]",
          explanation:
            "Partitioning around a pivot separates smaller elements to the left and larger elements to the right until all subranges reach length <= 1.",
        },
        {
          input: "nums = [5, 4, 4, 1, 1]",
          output: "[1, 1, 4, 4, 5]",
          explanation:
            "Equal elements are partitioned cleanly so duplicates do not cause quadratic degradation or infinite recursion.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> quickSort(vector<int>& nums)` | Java: `public int[] quickSort(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Out-of-Place Fixed-Pivot 3-Way QuickSort",
      intuition: {
        thinking:
          "How can we write QuickSort without careful in-place pointer invariants? Pick the first element as the pivot, scatter elements into three temporary lists (`less`, `equal`, `greater`), recursively sort `less` and `greater`, and concatenate.",
        coreIdea:
          "Select `pivot = nums[0]` deterministically, allocate three auxiliary lists (`less`, `equal`, `greater`), sort `less` and `greater` recursively, and stitch `[sorted(less), equal, sorted(greater)]` back together.",
        whyItWorks:
          "All values strictly smaller than `pivot` end up before `equal` and all strictly greater values end up after `equal`, while recursive calls shrink strictly in size (avoiding infinite loops on duplicates).",
      },
      visual: {
        title: "Out-of-Place Fixed-Pivot QuickSort on nums = [7, 4, 1, 5, 3]",
        caption: "Choosing nums[0] as fixed pivot creates unbalanced partitions when the first item is an extreme value.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pivot = 7",
              statusNote: "less=[4, 1, 5, 3], equal=[7], greater=[] (lopsided 4 vs 0!)",
              cells: [
                { label: "less: [4, 1, 5, 3]", highlight: "warn" },
                { label: "eq: [7]", highlight: "accent" },
                { label: "gt: []", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pivot = 4 (on less)",
              statusNote: "less=[1, 3], equal=[4], greater=[5]",
              cells: [
                { label: "less: [1, 3]", highlight: "accent" },
                { label: "eq: [4]", highlight: "success" },
                { label: "gt: [5]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pivot = 1 (on [1,3])",
              statusNote: "less=[], equal=[1], greater=[3]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
              ],
            },
            {
              stepTitle: "Concatenate",
              statusNote: "Reassemble [1, 3, 4, 5] + [7]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Fixed Pivot nums[0]", desc: "Hits O(N^2) worst-case and O(N) stack depth on sorted/reverse-sorted arrays." },
          { label: "Temporary Buckets", desc: "Allocates new less/equal/greater lists at every recursive node." },
        ],
        walkthroughSteps: [
          "Pivot 7 splits [7, 4, 1, 5, 3] into an unbalanced left bucket of 4 items and an empty right bucket.",
          "Pivot 4 splits [4, 1, 5, 3] into [1, 3], [4], and [5]; pivot 1 splits [1, 3] into [1] and [3].",
          "Concatenating sorted buckets yields [1, 3, 4, 5, 7], at the cost of extra heap allocations.",
        ],
      },
      algorithm: {
        steps: [
          "If `nums.length <= 1`, return `nums`.",
          "Pick `pivot = nums[0]` and create three auxiliary arrays: `less`, `equal`, `greater`.",
          "Partition every element `x` in `nums` into `less` (`x < pivot`), `equal` (`x == pivot`), or `greater` (`x > pivot`).",
          "Recursively sort `less` and `greater`, copy `less + equal + greater` back into `nums`, and return `nums`.",
        ],
        pseudocode: `function quickSortBrute(nums):
    if length(nums) <= 1: return nums
    pivot = nums[0]
    less, equal, greater = empty lists
    for x in nums:
        if x < pivot: less.add(x)
        else if x == pivot: equal.add(x)
        else: greater.add(x)
    quickSortBrute(less)
    quickSortBrute(greater)
    nums = less + equal + greater
    return nums`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
    vector<int> sortHelper(const vector<int>& arr) {
        if (arr.size() <= 1) return arr;

        int pivot = arr[0];
        vector<int> less, equal, greater;
        for (int x : arr) {
            if (x < pivot) less.push_back(x);
            else if (x == pivot) equal.push_back(x);
            else greater.push_back(x);
        }

        less = sortHelper(less);
        greater = sortHelper(greater);

        vector<int> combined;
        combined.reserve(arr.size());
        combined.insert(combined.end(), less.begin(), less.end());
        combined.insert(combined.end(), equal.begin(), equal.end());
        combined.insert(combined.end(), greater.begin(), greater.end());
        return combined;
    }

public:
    vector<int> quickSort(vector<int>& nums) {
        nums = sortHelper(nums);
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int[] sortHelper(int[] arr) {
        if (arr.length <= 1) return arr;

        int pivot = arr[0];
        List<Integer> less = new ArrayList<>();
        List<Integer> equal = new ArrayList<>();
        List<Integer> greater = new ArrayList<>();
        for (int x : arr) {
            if (x < pivot) less.add(x);
            else if (x == pivot) equal.add(x);
            else greater.add(x);
        }

        int[] sortedLess = sortHelper(toIntArray(less));
        int[] sortedGreater = sortHelper(toIntArray(greater));

        int[] combined = new int[arr.length];
        int idx = 0;
        for (int x : sortedLess) combined[idx++] = x;
        for (int x : equal) combined[idx++] = x;
        for (int x : sortedGreater) combined[idx++] = x;
        return combined;
    }

    private int[] toIntArray(List<Integer> list) {
        int[] res = new int[list.size()];
        for (int i = 0; i < list.size(); i++) res[i] = list.get(i);
        return res;
    }

    public int[] quickSort(int[] nums) {
        int[] sorted = sortHelper(nums);
        System.arraycopy(sorted, 0, nums, 0, nums.length);
        return nums;
    }
}`,
        lineByLineNotes: [
          "Picking `arr[0]` is deterministic, so an already-sorted input `[1, 2, ..., N]` creates `N` degenerate partitions (`O(N^2)` time and `O(N)` stack depth).",
          "Allocating `less`, `equal`, `greater` on every call uses `O(N)` extra heap memory per recursion level.",
          "Grouping `equal` separately keeps all-duplicate inputs fast, but fails to prevent `O(N^2)` on sorted distinct inputs.",
        ],
        equivalenceNote:
          "C++ and Java allocate three partition buckets using `arr[0]` as pivot and copy the sorted result back into `nums`.",
      },
      complexity: {
        time: "O(N^2) worst / O(N log N) average",
        space: "O(N log N) average / O(N^2) worst heap + O(N) stack",
        timeExplanation:
          "Sorted or reverse-sorted inputs peel only 1 element per pass (`N + (N-1) + ... + 1 = Theta(N^2)`). Random inputs split evenly (`O(N log N)`).",
        spaceExplanation:
          "Temporary `less`/`equal`/`greater` buckets plus recursion stack frames consume `O(N)` to `O(N^2)` total memory.",
      },
    },
    optimized: {
      label: "In-Place Randomized Hoare QuickSort (Tail-Call Bounded Stack)",
      intuition: {
        thinking:
          "Eliminate extra partition arrays and sorted-input `O(N^2)` vulnerability by swapping a random pivot to `nums[low]`, running in-place Hoare partitioning, and recursing only on the smaller side.",
        bruteForceBottleneck:
          "Fixed-pivot out-of-place QuickSort suffers `O(N^2)` worst-case runtime (causing TLE and stack overflow when `N = 10^5` is sorted) and wastes `O(N)` heap space per level.",
        coreIdea:
          "Pick a random pivot in `[low..high]`, swap it into `nums[low]`, and run Hoare's two-pointer partition (`i` scans right for `>= pivot`, `j` scans left for `<= pivot`, swapping out-of-place pairs) in place. Recurse strictly on the smaller side and loop on the larger side.",
        eliminatedWork:
          "Eliminates all auxiliary heap arrays (`O(1)` heap space), defeats adversarial sorted inputs via randomization (`O(N log N)` expected time), and caps call-stack depth at `<= log2(N)` even in the worst case.",
        techniqueUsed: "Randomized Pivot + In-Place Hoare Partition + Smaller-First Tail Recursion",
        whyItWorks:
          "Swapping the random element into `nums[low]` guarantees `low <= j < high` upon termination, so both `[low..j]` and `[j+1..high]` strictly shrink. Hoare pointers stop on equal elements and swap them symmetrically, splitting all-duplicate arrays `50/50` instead of `N-1/0`. Recursing only on the smaller half ensures the stack height is at most `log2(N)`.",
        comparisonWithBruteForce:
          "Drops heap allocation from `O(N)` down to `O(1)`, caps stack frames at `O(log N)` instead of `O(N)`, and handles `10^5` sorted, reverse-sorted, and all-equal inputs cleanly.",
      },
      visual: {
        title: "In-Place Randomized Hoare QuickSort on nums = [7, 4, 1, 5, 3]",
        caption: "Random pivot (say 4 at idx 1) swapped to low; i and j converge inward in O(1) extra space.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pivot = 4 -> low",
              statusNote: "Swap random idx 1 (4) with idx 0 (7) -> [4, 7, 1, 5, 3]",
              cells: [
                { label: "4 (p)", highlight: "accent" },
                { label: "7", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Hoare Swap 1",
              statusNote: "i stops at idx 0 (4 >= 4), j stops at idx 4 (3 <= 4) -> swap(0, 4)",
              cells: [
                { label: "3", highlight: "warn" },
                { label: "7", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "4", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Hoare Swap 2 & Cross",
              statusNote: "i=1 (7>=4), j=2 (1<=4) -> swap(1,2); next i=2 >= j=1 -> split j=1!",
              cells: [
                { label: "3", highlight: "accent" },
                { label: "1", highlight: "accent" },
                { label: "7", highlight: "warn" },
                { label: "5", highlight: "warn" },
                { label: "4", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Sort Subranges",
              statusNote: "Recurse smaller [0..1] -> [1, 3]; loop larger [2..4] -> [4, 5, 7]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Random Pivot -> nums[low]", desc: "Prevents adversarial O(N^2) splits and guarantees low <= j < high." },
          { label: "Hoare Pointers (i, j)", desc: "Converge in place and split duplicates evenly across halves." },
          { label: "Smaller-Half Recursion", desc: "Bounds recursion stack depth strictly to O(log N)." },
        ],
        walkthroughSteps: [
          "Pick a random pivot in [low..high] and swap it to index low (`4` into idx 0).",
          "Hoare pointers i and j swap out-of-place elements until crossing at j = 1, leaving <= 4 on [0..1] and >= 4 on [2..4].",
          "Recurse on the smaller subrange [0..1] and iterate on [2..4], completing [1, 3, 4, 5, 7] in place.",
        ],
      },
      algorithm: {
        steps: [
          "While `low < high`: pick a random index `p` in `[low..high]` and swap `nums[low]` with `nums[p]`.",
          "Run Hoare partition with `pivot = nums[low]`, `i = low - 1`, `j = high + 1`: advance `i` while `nums[i] < pivot`, decrement `j` while `nums[j] > pivot`; if `i >= j`, break with split index `j`, else swap `nums[i]` and `nums[j]`.",
          "Compare `(j - low)` vs `(high - j - 1)`: recursively sort the smaller subrange and update `low` or `high` to loop over the larger subrange.",
          "Return `nums`.",
        ],
        pseudocode: `function quickSort(nums):
    sortRange(nums, 0, length(nums) - 1)
    return nums

function sortRange(nums, low, high):
    while low < high:
        p = randomInt(low, high)
        swap(nums[low], nums[p])
        j = hoarePartition(nums, low, high)
        if j - low < high - (j + 1):
            sortRange(nums, low, j)
            low = j + 1
        else:
            sortRange(nums, j + 1, high)
            high = j`,
      },
      code: {
        cpp: `#include <random>
#include <utility>
#include <vector>
using namespace std;

class Solution {
    mt19937 rng{42};

    int hoarePartition(vector<int>& nums, int low, int high) {
        // Place random pivot at nums[low] so j is strictly < high upon return
        uniform_int_distribution<int> dist(low, high);
        swap(nums[low], nums[dist(rng)]);

        int pivot = nums[low];
        int i = low - 1;
        int j = high + 1;
        while (true) {
            do { ++i; } while (nums[i] < pivot);
            do { --j; } while (nums[j] > pivot);
            if (i >= j) return j;
            swap(nums[i], nums[j]);
        }
    }

    void sortRange(vector<int>& nums, int low, int high) {
        // Tail-call elimination: recurse on smaller half, iterate on larger half
        while (low < high) {
            int p = hoarePartition(nums, low, high);
            if (p - low < high - (p + 1)) {
                sortRange(nums, low, p);
                low = p + 1;
            } else {
                sortRange(nums, p + 1, high);
                high = p;
            }
        }
    }

public:
    vector<int> quickSort(vector<int>& nums) {
        if (!nums.empty()) {
            sortRange(nums, 0, static_cast<int>(nums.size()) - 1);
        }
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    private final Random rng = new Random(42);

    private int hoarePartition(int[] nums, int low, int high) {
        // Place random pivot at nums[low] so j is strictly < high upon return
        int randIdx = low + rng.nextInt(high - low + 1);
        int tmp = nums[low];
        nums[low] = nums[randIdx];
        nums[randIdx] = tmp;

        int pivot = nums[low];
        int i = low - 1;
        int j = high + 1;
        while (true) {
            do { i++; } while (nums[i] < pivot);
            do { j--; } while (nums[j] > pivot);
            if (i >= j) return j;
            int swapTmp = nums[i];
            nums[i] = nums[j];
            nums[j] = swapTmp;
        }
    }

    private void sortRange(int[] nums, int low, int high) {
        // Tail-call elimination: recurse on smaller half, iterate on larger half
        while (low < high) {
            int p = hoarePartition(nums, low, high);
            if (p - low < high - (p + 1)) {
                sortRange(nums, low, p);
                low = p + 1;
            } else {
                sortRange(nums, p + 1, high);
                high = p;
            }
        }
    }

    public int[] quickSort(int[] nums) {
        if (nums.length > 0) {
            sortRange(nums, 0, nums.length - 1);
        }
        return nums;
    }
}`,
        lineByLineNotes: [
          "Swapping the random pivot into `nums[low]` BEFORE Hoare's loop is mathematically essential: because `nums[low] == pivot`, `i` stops at `low` on the first iteration, guaranteeing `low <= j < high` and preventing infinite recursion.",
          "Notice Hoare splits `[low..p]` and `[p+1..high]` (inclusive of `p`), unlike Lomuto which excludes the pivot index.",
          "Tail-call elimination bounds recursion stack height to `<= log2(N)` (~17 frames for `N = 10^5`).",
        ],
        equivalenceNote:
          "Both C++ (`mt19937`) and Java (`Random`) use identical Hoare partitioning and smaller-half tail recursion.",
      },
      complexity: {
        time: "O(N log N) expected",
        space: "O(log N) stack / O(1) heap",
        timeExplanation:
          "Randomized pivot gives `O(N log N)` expected time across all input permutations (including sorted, reverse-sorted, and all-equal `10^5` inputs).",
        spaceExplanation:
          "Zero heap allocations (`O(1)` auxiliary array space) and at most `log2(N)` active stack frames due to smaller-half recursion.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Out-of-place fixed-pivot (`nums[0]`) 3-way partition",
          optimized: "In-place Randomized Hoare QuickSort with smaller-half tail recursion",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)` worst (sorted), `O(N log N)` avg",
          optimized: "`O(N log N)` expected (resistant to sorted/duplicate inputs)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N log N)`..`O(N^2)` heap allocations + `O(N)` stack",
          optimized: "`O(1)` heap + `O(log N)` worst-case stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple bucket partitioning; handles duplicates cleanly",
          optimized: "Cache-friendly, in-place, stack-safe for `N = 10^5`, handles duplicates without degradation",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails `N = 10^5` sorted inputs due to quadratic runtime and memory",
          optimized: "Not stable; theoretical `O(N^2)` worst case has negligible probability under random pivot",
        },
      ],
      preferableReason:
        "Randomized Hoare partitioning combined with smaller-half recursion makes QuickSort genuinely `O(1)` heap-space, immune to sorted/all-equal adversarial inputs, and safe against stack overflow for `N = 10^5`.",
      tradeoffNote:
        "QuickSort outperforms Merge Sort in cache locality and memory footprint on primitive arrays, though Merge Sort is preferable when stability or guaranteed worst-case `O(N log N)` is strictly required.",
    },
    takeaways: {
      keyConcept:
        "Partition in place with two converging Hoare pointers around a randomized pivot placed at `nums[low]`, and recurse only on the smaller half.",
      algorithmicPattern: "Randomized Divide and Conquer + Hoare Two-Pointer Partition",
      commonMistakes: [
        "Using Hoare partition with an arbitrary value `pivot = nums[random]` WITHOUT swapping it to `nums[low]` first—this can return `j == high` and cause infinite recursion on `[1, 2]`.",
        "Using deterministic Lomuto partition (`pivot = nums[high]`) on sorted or all-duplicate `10^5` arrays, triggering `O(N^2)` TLE and stack overflow.",
      ],
      edgeCases: [
        "All-duplicate arrays like `[4, 4, 4, 4]` (Hoare swaps equal elements symmetrically so splits stay balanced).",
        "Already-sorted or reverse-sorted `10^5`-element arrays (random pivot + smaller-half recursion stay `O(N log N)` time and `O(log N)` stack).",
      ],
      interviewTips: [
        "Explain why Hoare's scheme averages 3x fewer swaps than Lomuto's scheme and handles equal elements gracefully.",
        "Mention tail-call optimization (looping on the larger half) as the standard trick to guarantee `O(log N)` stack depth.",
      ],
      relatedProblemIds: ["merge-sorting", "selection-sort", "insertion-sorting"],
    },
  },
  {
    id: "recursive-bubble-sort",
    sequenceNumber: 66,
    moduleOrder: 2,
    moduleSlug: "sorting",
    moduleTitle: "Sorting",
    topicId: "sorting--algorithms",
    topicTitle: "Algorithms",
    title: "Recursive Bubble Sort",
    difficulty: "Core",
    topicTags: ["Sorting", "Arrays", "Recursion & Backtracking"],
    patternTags: ["Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/recursive-bubble-sort",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, sort it in non-decreasing order using the Recursive Bubble Sort algorithm and return the sorted array. Instead of an iterative outer pass loop, each pass reduces the active prefix size recursively until the prefix length reaches 1. Built-in sorting helpers are forbidden.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 1000`).",
      outputFormat:
        "Return the sorted integer array `nums` in non-decreasing order.",
      constraints: [
        "1 <= nums.length <= 10^3",
        "-10^4 <= nums[i] <= 10^4",
        "Must implement Bubble Sort recursively without built-in sort helpers",
      ],
      examples: [
        {
          input: "nums = [7, 4, 1, 5, 3]",
          output: "[1, 3, 4, 5, 7]",
          explanation:
            "Recursion depth n=5 bubbles 7 to index 4; depth n=4 bubbles 5 to index 3; n=3 bubbles 4 to index 2; n=2 orders [1, 3].",
        },
        {
          input: "nums = [5, 4, 4, 1, 1]",
          output: "[1, 1, 4, 4, 5]",
          explanation:
            "Adjacent swaps with strict > move larger elements rightward recursively while preserving duplicate ordering.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> bubbleSort(vector<int>& nums)` | Java: `public int[] bubbleSort(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Unconditional Recursive Bubble Sort (No Early Exit)",
      intuition: {
        thinking:
          "How do we turn iterative Bubble Sort into a recursive function? Replace the outer `i` loop with a recursive function `bubbleRec(nums, n)` that executes one adjacent-swap sweep over `0..n-2` and then recurses on `n - 1`.",
        coreIdea:
          "At size `n`, bubble the maximum of `nums[0..n-1]` to `nums[n - 1]` via one adjacent pass, then unconditionally call `bubbleRec(nums, n - 1)` down to base case `n <= 1`.",
        whyItWorks:
          "After the pass over `[0..n-1]`, `nums[n - 1]` is guaranteed to hold the largest element of the prefix. Solving the smaller subproblem of size `n - 1` completes the sort by mathematical induction.",
      },
      visual: {
        title: "Unconditional Recursive Bubble Sort on nums = [7, 4, 1, 5, 3]",
        caption: "Recursion unconditionally descends from n=5 all the way to n=1 even after array is sorted at n=3.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Call n = 5",
              statusNote: "Pass j=0..3 bubbles 7 to idx 4 -> recurse(4)",
              cells: [
                { label: "4", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Call n = 4",
              statusNote: "Pass j=0..2 bubbles 5 to idx 3 -> recurse(3)",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Call n = 3",
              statusNote: "Pass j=0..1 bubbles 4 to idx 2 -> recurse(2)",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Call n = 2 -> n = 1",
              statusNote: "Zero swaps in n=2 pass, yet still recurses to n=1 base case",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Active Prefix Size n", desc: "Shrinks by 1 on every recursive frame until n <= 1." },
          { label: "Unconditional Descent", desc: "Always creates n - 1 stack frames even on sorted arrays." },
        ],
        walkthroughSteps: [
          "Frame n=5 sweeps j=0..3, sliding 7 into index 4 and calling n=4.",
          "Frame n=4 places 5 at index 3; frame n=3 swaps 4 and 3 to place 4 at index 2.",
          "Frame n=2 compares 1 and 3 with no swap and still descends to base case n=1.",
        ],
      },
      algorithm: {
        steps: [
          "Define `bubbleRec(nums, n)`: if `n <= 1`, return (base case).",
          "Scan `j` from `0` to `n - 2`; if `nums[j] > nums[j + 1]`, swap them.",
          "Recursively invoke `bubbleRec(nums, n - 1)`.",
          "In `bubbleSort(nums)`, call `bubbleRec(nums, nums.length)` and return `nums`.",
        ],
        pseudocode: `function bubbleRecBrute(nums, n):
    if n <= 1: return
    for j = 0 to n - 2:
        if nums[j] > nums[j + 1]:
            swap(nums[j], nums[j + 1])
    bubbleRecBrute(nums, n - 1)`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
    void bubbleRec(vector<int>& nums, int n) {
        // Base case: single-element prefix is sorted
        if (n <= 1) return;

        for (int j = 0; j < n - 1; ++j) {
            if (nums[j] > nums[j + 1]) {
                swap(nums[j], nums[j + 1]);
            }
        }
        // Unconditionally recurse even if no swaps happened
        bubbleRec(nums, n - 1);
    }

public:
    vector<int> bubbleSort(vector<int>& nums) {
        bubbleRec(nums, static_cast<int>(nums.size()));
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void bubbleRec(int[] nums, int n) {
        // Base case: single-element prefix is sorted
        if (n <= 1) return;

        for (int j = 0; j < n - 1; j++) {
            if (nums[j] > nums[j + 1]) {
                int temp = nums[j];
                nums[j] = nums[j + 1];
                nums[j + 1] = temp;
            }
        }
        // Unconditionally recurse even if no swaps happened
        bubbleRec(nums, n - 1);
    }

    public int[] bubbleSort(int[] nums) {
        bubbleRec(nums, nums.length);
        return nums;
    }
}`,
        lineByLineNotes: [
          "Base case `n <= 1` handles both `n == 1` and empty edge inputs safely.",
          "Without a `swapped` flag, an already sorted array of length `1000` still opens `1000` stack frames and performs `499,500` comparisons.",
          "Strict `>` preserves stability.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical recursive frames `n -> n - 1` with `O(N)` call stack depth.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Recurrence `T(N) = T(N - 1) + (N - 1)` solves to `N(N - 1)/2 = Theta(N^2)` for all inputs.",
        spaceExplanation:
          "Recursion depth reaches `N` call stack frames before hitting the base case.",
      },
    },
    optimized: {
      label: "Adaptive Recursive Bubble Sort (Early-Exit Swap Check)",
      intuition: {
        thinking:
          "If an entire recursive sweep over `0..n-2` triggers zero adjacent swaps, the remaining prefix is already ordered so recursion can return immediately.",
        bruteForceBottleneck:
          "Unconditional recursion keeps opening stack frames down to `n = 1` even when the prefix `nums[0..n-1]` is already in sorted order.",
        coreIdea:
          "Track a local `swapped` flag inside each recursive call `bubbleRec(nums, n)`. If the single pass over `0..n-2` performs zero swaps, return immediately instead of making the recursive call on `n - 1`.",
        eliminatedWork:
          "Short-circuits recursion as soon as the prefix becomes sorted—reducing both time (`O(N)`) and recursion stack depth (`O(1)`) on already-sorted inputs.",
        techniqueUsed: "Tail Recursion + Early-Exit `swapped` Pruning",
        whyItWorks:
          "Zero adjacent inversions over `nums[0..n-1]` implies `nums[0] <= nums[1] <= ... <= nums[n-1]`, so all remaining recursive calls `n - 1 .. 1` would perform zero swaps and can be pruned cleanly.",
        comparisonWithBruteForce:
          "Improves best-case runtime from `O(N^2)` to `O(N)` and best-case stack usage from `O(N)` to `O(1)` while retaining identical `O(N^2)` worst-case bounds.",
      },
      visual: {
        title: "Adaptive Recursive Bubble Sort on nums = [7, 4, 1, 5, 3]",
        caption: "Early-exit guard detects zero swaps at n=2 and returns without opening n=1 frame (or at depth 1 on sorted arrays).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Frame n = 5",
              statusNote: "swapped = true -> 7 settled at idx 4 -> recurse(4)",
              cells: [
                { label: "4", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Frame n = 4",
              statusNote: "swapped = true -> 5 settled at idx 3 -> recurse(3)",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Frame n = 3",
              statusNote: "swapped = true (4 & 3) -> prefix [1, 3, 4] sorted -> recurse(2)",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "warn" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Frame n = 2 (Pruned!)",
              statusNote: "1 <= 3 -> swapped = false -> RETURN IMMEDIATELY!",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Local swapped Boolean", desc: "Tracks whether any adjacent inversion was fixed in the current frame." },
          { label: "Base & Early-Return Gate", desc: "Halts recursion if n <= 1 OR if !swapped after the sweep." },
        ],
        walkthroughSteps: [
          "Frames n=5, n=4, and n=3 perform swaps and recurse with size reduced by 1.",
          "Frame n=2 verifies 1 <= 3 with swapped=false and returns immediately without recursing to n=1.",
          "If the original array were already sorted, frame n=5 itself would return after 1 pass (O(N) time, O(1) stack).",
        ],
      },
      algorithm: {
        steps: [
          "In `bubbleRec(nums, n)`: return if `n <= 1`.",
          "Initialize `swapped = false`, then scan `j = 0 .. n - 2`; swap `nums[j]` and `nums[j + 1]` if `nums[j] > nums[j + 1]` and set `swapped = true`.",
          "If `!swapped`, return early.",
          "Otherwise call `bubbleRec(nums, n - 1)`.",
        ],
        pseudocode: `function bubbleRec(nums, n):
    if n <= 1: return
    swapped = false
    for j = 0 to n - 2:
        if nums[j] > nums[j + 1]:
            swap(nums[j], nums[j + 1])
            swapped = true
    if not swapped: return
    bubbleRec(nums, n - 1)`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
    void bubbleRec(vector<int>& nums, int n) {
        if (n <= 1) return;

        bool swapped = false;
        for (int j = 0; j < n - 1; ++j) {
            if (nums[j] > nums[j + 1]) {
                swap(nums[j], nums[j + 1]);
                swapped = true;
            }
        }
        // Early return when array is already sorted
        if (!swapped) return;

        bubbleRec(nums, n - 1);
    }

public:
    vector<int> bubbleSort(vector<int>& nums) {
        bubbleRec(nums, static_cast<int>(nums.size()));
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void bubbleRec(int[] nums, int n) {
        if (n <= 1) return;

        boolean swapped = false;
        for (int j = 0; j < n - 1; j++) {
            if (nums[j] > nums[j + 1]) {
                int temp = nums[j];
                nums[j] = nums[j + 1];
                nums[j + 1] = temp;
                swapped = true;
            }
        }
        // Early return when array is already sorted
        if (!swapped) return;

        bubbleRec(nums, n - 1);
    }

    public int[] bubbleSort(int[] nums) {
        bubbleRec(nums, nums.length);
        return nums;
    }
}`,
        lineByLineNotes: [
          "The early return `if (!swapped) return;` prevents redundant deeper recursive frames once sorted.",
          "Because `bubbleRec(nums, n - 1)` is the last statement, C++ compilers with `-O2` tail-call optimization can reuse the stack frame (`O(1)` stack in release builds, `O(N)` unoptimized).",
          "Constraints `n <= 1000` ensure recursion never overflows the call stack.",
        ],
        equivalenceNote:
          "C++ and Java mirror each other line for line with `swapped` early termination before recursive tail call.",
      },
      complexity: {
        time: "O(N^2) worst / O(N) best",
        space: "O(N) worst / O(1) best",
        timeExplanation:
          "Sorted array triggers `!swapped` in the very first frame (`N - 1` comparisons = `O(N)`). Reverse-sorted array executes `N - 1` recursive passes (`O(N^2)`).",
        spaceExplanation:
          "Sorted array opens only 1 recursive frame (`O(1)` stack), whereas reverse-sorted requires `O(N)` stack frames.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unconditional recursive outer pass `n -> n - 1` down to `1`",
          optimized: "Recursive outer pass pruned via `if (!swapped) return`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)` in all cases",
          optimized: "`O(N)` best (sorted), `O(N^2)` average/worst",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` call stack always",
          optimized: "`O(1)` best call stack, `O(N)` worst call stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Clean recursive structure mirroring standard Bubble Sort",
          optimized: "Prunes sorted suffixes early, saving both time and stack frames",
        },
        {
          parameter: "Limitations",
          bruteForce: "No early termination; wastes stack space on sorted data",
          optimized: "Still `O(N)` stack space on reverse-sorted arrays compared to iterative Bubble Sort's `O(1)`",
        },
      ],
      preferableReason:
        "Checking `if (!swapped) return` gives the recursive version linear `O(N)` best-case runtime and `O(1)` best-case stack depth while preserving identical worst-case guarantees.",
      tradeoffNote:
        "Iterative Bubble Sort should always be preferred over Recursive Bubble Sort in production because recursion adds `O(N)` stack overhead without reducing asymptotic comparisons.",
    },
    takeaways: {
      keyConcept:
        "Replace the outer pass loop of Bubble Sort with recursion on prefix length `n`, and halt recursion immediately whenever a pass completes with zero swaps.",
      algorithmicPattern: "Recursive Prefix Shrink + Early-Exit Pruning",
      commonMistakes: [
        "Forgetting base case `if (n <= 1) return;` causing infinite recursion / `StackOverflowError`.",
        "Failing to pass `nums` by reference in C++ (`vector<int>&`), causing updates in deeper frames to be lost.",
      ],
      edgeCases: [
        "Single element `nums = [9]` immediately hits `n <= 1` base case.",
        "Already sorted array returns at frame 1 (`n = length`) via `!swapped`.",
      ],
      interviewTips: [
        "Point out that Recursive Bubble Sort is tail-recursive, yet iterative Bubble Sort saves `O(N)` stack space reliably across languages without TCO guarantees (like Java).",
        "If asked to eliminate even the inner `for` loop, add a second index parameter `recInner(nums, j, n)`.",
      ],
      relatedProblemIds: ["bubble-sort", "recursive-insertion-sort", "selection-sort"],
    },
  },

  {
    id: "recursive-insertion-sort",
    sequenceNumber: 67,
    moduleOrder: 2,
    moduleSlug: "sorting",
    moduleTitle: "Sorting",
    topicId: "sorting--algorithms",
    topicTitle: "Algorithms",
    title: "Recursive Insertion Sort",
    difficulty: "Core",
    topicTags: ["Sorting", "Arrays", "Recursion & Backtracking"],
    patternTags: ["Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/recursive-insertion-sort",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, sort it in non-decreasing order using the Recursive Insertion Sort algorithm and return the sorted array. Both the outer traversal and the inner insertion step must be implemented strictly using recursion—no `for`/`while` loops or built-in sort helpers are allowed.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 1000`).",
      outputFormat:
        "Return the sorted integer array `nums` in non-decreasing order.",
      constraints: [
        "1 <= nums.length <= 10^3",
        "-10^4 <= nums[i] <= 10^4",
        "Must NOT use any loops (for / while / do-while) or built-in sorting functions",
      ],
      examples: [
        {
          input: "nums = [7, 4, 1, 5, 3]",
          output: "[1, 3, 4, 5, 7]",
          explanation:
            "Recursively sort prefix up to index i - 1, then recursively shift/place nums[i] into its sorted spot.",
        },
        {
          input: "nums = [5, 4, 4, 1, 1]",
          output: "[1, 1, 4, 4, 5]",
          explanation:
            "Pure recursive insertion places duplicate 4s and 1s cleanly in non-decreasing order.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> insertionSort(vector<int>& nums)` | Java: `public int[] insertionSort(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Loop-Free Recursive Swap-Based Insertion (No Early Break)",
      intuition: {
        thinking:
          "Since loops are forbidden completely, we need two recursive functions: one outer recursion advancing `i` across `1..n-1` (or sorting `[0..i]` after `[0..i-1]`), and one inner recursion walking `j` from `i` down to `1`. Without an early-stop optimization, the inner helper keeps scanning all the way down to `j = 1` performing pairwise swaps whenever out of order.",
        coreIdea:
          "Recursively sort `nums[0..i-1]`, then call `bubbleLeft(nums, i)` which swaps `nums[j-1]` and `nums[j]` if `nums[j - 1] > nums[j]` and unconditionally recurses on `j - 1` until `j <= 0`.",
        whyItWorks:
          "Even though it continues comparing down to index `0`, swapping any inversion `nums[j-1] > nums[j]` as `j` walks leftward guarantees `nums[i]` settles at its sorted slot inside `nums[0..i]`.",
      },
      visual: {
        title: "Loop-Free Recursive Swap Insertion (No Early Stop) on nums = [7, 4, 1, 5, 3]",
        caption: "Inner helper bubbleLeft(j) walks all the way to j = 0 even when prefix elements are already <= key.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 1 (4 vs 7)",
              statusNote: "swap(0, 1) -> j=0 stop -> [4, 7]",
              cells: [
                { label: "4", highlight: "warn" },
                { label: "7", highlight: "success" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 2 (place 1)",
              statusNote: "swap(1,2)->[4,1,7], swap(0,1)->[1,4,7]",
              cells: [
                { label: "1", highlight: "warn" },
                { label: "4", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 3 (place 5)",
              statusNote: "swap(2,3)->[1,4,5,7]; STILL checks j=2 (4<=5) and j=1 (1<=4)!",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "4", highlight: "accent" },
                { label: "5", highlight: "warn" },
                { label: "7", highlight: "success" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 4 (place 3)",
              statusNote: "swaps 3 past 7, 5, 4 -> [1, 3, 4, 5, 7]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "warn" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Outer sortPrefix(i)", desc: "Recursively sorts [0..i-1] before inserting index i." },
          { label: "Unconditional bubbleLeft(j)", desc: "Walks j -> j-1 -> ... -> 0 via swaps without stopping early." },
        ],
        walkthroughSteps: [
          "sortPrefix(4) recurses down to index 0, then inserts indices 1, 2, 3, and 4 on unwinding.",
          "Inserting 5 at i=3 swaps with 7, then unnecessarily continues checking (4, 5) and (1, 4).",
          "Inserting 3 swaps leftward past 7, 5, and 4 using 3 writes per swap, producing [1, 3, 4, 5, 7].",
        ],
      },
      algorithm: {
        steps: [
          "Define `bubbleLeft(nums, j)`: if `j <= 0`, return.",
          "If `nums[j - 1] > nums[j]`, swap `nums[j - 1]` and `nums[j]`.",
          "Unconditionally recurse `bubbleLeft(nums, j - 1)`.",
          "Define `sortRec(nums, idx)`: if `idx >= n`, return; call `bubbleLeft(nums, idx)`; then recurse `sortRec(nums, idx + 1)`.",
        ],
        pseudocode: `function bubbleLeft(nums, j):
    if j <= 0: return
    if nums[j - 1] > nums[j]:
        swap(nums[j - 1], nums[j])
    bubbleLeft(nums, j - 1)

function sortRecBrute(nums, idx):
    if idx >= length(nums): return
    bubbleLeft(nums, idx)
    sortRecBrute(nums, idx + 1)`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
    // Loop-free recursive helper walking all the way down to index 0
    void bubbleLeft(vector<int>& nums, int j) {
        if (j <= 0) return;
        if (nums[j - 1] > nums[j]) {
            swap(nums[j - 1], nums[j]);
        }
        bubbleLeft(nums, j - 1);
    }

    void sortRec(vector<int>& nums, int idx) {
        if (idx >= static_cast<int>(nums.size())) return;
        bubbleLeft(nums, idx);
        sortRec(nums, idx + 1);
    }

public:
    vector<int> insertionSort(vector<int>& nums) {
        sortRec(nums, 1);
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    // Loop-free recursive helper walking all the way down to index 0
    private void bubbleLeft(int[] nums, int j) {
        if (j <= 0) return;
        if (nums[j - 1] > nums[j]) {
            int temp = nums[j - 1];
            nums[j - 1] = nums[j];
            nums[j] = temp;
        }
        bubbleLeft(nums, j - 1);
    }

    private void sortRec(int[] nums, int idx) {
        if (idx >= nums.length) return;
        bubbleLeft(nums, idx);
        sortRec(nums, idx + 1);
    }

    public int[] insertionSort(int[] nums) {
        sortRec(nums, 1);
        return nums;
    }
}`,
        lineByLineNotes: [
          "Contains zero `for`, `while`, or `do-while` loops, satisfying the strict recursion-only constraint.",
          "Calling `bubbleLeft(nums, j - 1)` unconditionally performs `O(N^2)` comparisons even on already-sorted arrays.",
          "Max combined call-stack depth is `2 * n` (`<= 2000` for `n <= 1000`), well within standard JVM/C++ stack limits.",
        ],
        equivalenceNote:
          "C++ and Java use identical pure-recursive `sortRec` and `bubbleLeft` functions with zero loops.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Unconditional `bubbleLeft(idx)` makes `idx` comparisons at step `idx`, summing to `N(N - 1)/2 = Theta(N^2)` in all cases.",
        spaceExplanation:
          "Outer plus inner recursion stack reaches `O(N)` frames simultaneously.",
      },
    },
    optimized: {
      label: "Loop-Free Recursive Key-Shift Insertion Sort (Early Termination)",
      intuition: {
        thinking:
          "Keep both outer and inner steps strictly loop-free via recursion, but replace unconditional swaps with a recursive `shiftAndInsert(j, key)` that halts immediately when `nums[j] <= key`.",
        bruteForceBottleneck:
          "The naive recursive version wastes `O(N^2)` comparisons on already-sorted arrays by continuing down to index `0`, and performs 3 memory writes per inversion via `swap()`.",
        coreIdea:
          "Recursively advance `idx` from `1` to `n - 1`. At each step, capture `key = nums[idx]` and call `shiftAndInsert(nums, idx - 1, key)`: if `j < 0 || nums[j] <= key`, write `nums[j + 1] = key` and return immediately; otherwise shift `nums[j + 1] = nums[j]` (1 write) and recurse on `j - 1`.",
        eliminatedWork:
          "Stops inner recursion the instant `nums[j] <= key` (`O(N)` time on sorted arrays) and cuts memory writes per shift from 3 down to 1—all with zero loops.",
        techniqueUsed: "Loop-Free Recursive Key-Shift + Early-Stop Guard",
        whyItWorks:
          "Because `nums[0..idx-1]` is already sorted, `nums[j] <= key` guarantees every element before `j` is also `<= key`, so shifting stops and `j + 1` is the exact insertion position for `key`.",
        comparisonWithBruteForce:
          "Both are strictly loop-free and `O(N)` recursion stack, while key-shift with early termination achieves `O(N)` best-case time and 3x fewer writes during shifts.",
      },
      visual: {
        title: "Loop-Free Recursive Key-Shift (Early Stop) on nums = [7, 4, 1, 5, 3]",
        caption: "shiftAndInsert stops immediately once nums[j] <= key, cutting redundant checks and 3-way swaps.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "idx = 1, key = 4",
              statusNote: "shift 7 -> j=-1 stop -> write 4 at idx 0",
              cells: [
                { label: "4", highlight: "warn" },
                { label: "7", highlight: "success" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "idx = 2, key = 1",
              statusNote: "shift 7, 4 -> j=-1 stop -> write 1 at idx 0",
              cells: [
                { label: "1", highlight: "warn" },
                { label: "4", highlight: "success" },
                { label: "7", highlight: "success" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "idx = 3, key = 5",
              statusNote: "shift 7; nums[1]=4 <= 5 EARLY STOP -> write 5 at idx 2",
              cells: [
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "warn" },
                { label: "7", highlight: "success" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "idx = 4, key = 3",
              statusNote: "shift 7, 5, 4; nums[0]=1 <= 3 EARLY STOP -> write 3 at idx 1",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "warn" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "shiftAndInsert(j, key)", desc: "Shifts nums[j] right once per inversion and drops key on stop." },
          { label: "Early-Stop Base Case", desc: "Terminates recursion immediately when j < 0 or nums[j] <= key." },
        ],
        walkthroughSteps: [
          "Recurse idx = 1 -> 2 -> 3 -> 4 after placing each key into the sorted prefix [0..idx-1].",
          "For key = 5, shift 7 to index 3 and stop immediately upon seeing 4 <= 5.",
          "For key = 3, shift 7, 5, 4 one slot each and stop at 1 <= 3, leaving [1, 3, 4, 5, 7].",
        ],
      },
      algorithm: {
        steps: [
          "Define `shiftAndInsert(nums, j, key)`: if `j < 0 || nums[j] <= key`, set `nums[j + 1] = key` and return.",
          "Otherwise set `nums[j + 1] = nums[j]` and recurse `shiftAndInsert(nums, j - 1, key)`.",
          "Define `sortRec(nums, idx)`: if `idx >= nums.length`, return; call `shiftAndInsert(nums, idx - 1, nums[idx])`; recurse `sortRec(nums, idx + 1)`.",
          "Invoke `sortRec(nums, 1)` and return `nums`.",
        ],
        pseudocode: `function shiftAndInsert(nums, j, key):
    if j < 0 or nums[j] <= key:
        nums[j + 1] = key
        return
    nums[j + 1] = nums[j]
    shiftAndInsert(nums, j - 1, key)

function sortRec(nums, idx):
    if idx >= length(nums): return
    shiftAndInsert(nums, idx - 1, nums[idx])
    sortRec(nums, idx + 1)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
    // Purely recursive shift-and-insert with zero loops and early stop
    void shiftAndInsert(vector<int>& nums, int j, int key) {
        if (j < 0 || nums[j] <= key) {
            nums[j + 1] = key;
            return;
        }
        nums[j + 1] = nums[j];
        shiftAndInsert(nums, j - 1, key);
    }

    void sortRec(vector<int>& nums, int idx) {
        if (idx >= static_cast<int>(nums.size())) return;
        shiftAndInsert(nums, idx - 1, nums[idx]);
        sortRec(nums, idx + 1);
    }

public:
    vector<int> insertionSort(vector<int>& nums) {
        sortRec(nums, 1);
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    // Purely recursive shift-and-insert with zero loops and early stop
    private void shiftAndInsert(int[] nums, int j, int key) {
        if (j < 0 || nums[j] <= key) {
            nums[j + 1] = key;
            return;
        }
        nums[j + 1] = nums[j];
        shiftAndInsert(nums, j - 1, key);
    }

    private void sortRec(int[] nums, int idx) {
        if (idx >= nums.length) return;
        shiftAndInsert(nums, idx - 1, nums[idx]);
        sortRec(nums, idx + 1);
    }

    public int[] insertionSort(int[] nums) {
        sortRec(nums, 1);
        return nums;
    }
}`,
        lineByLineNotes: [
          "Uses ZERO `for` or `while` loops anywhere in the file, strictly complying with the prompt constraint.",
          "Checking `j < 0` before `nums[j] <= key` prevents out-of-bounds reads via short-circuit OR.",
          "Using `nums[j] <= key` stops shifting at duplicates, preserving stability.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical loop-free `shiftAndInsert` and `sortRec` methods.",
      },
      complexity: {
        time: "O(N^2) worst / O(N) best",
        space: "O(N)",
        timeExplanation:
          "Already-sorted array triggers immediate base-case return at every `idx` (`O(N)`). Reverse-sorted array shifts `N(N - 1)/2` times (`O(N^2)`).",
        spaceExplanation:
          "Call-stack depth reaches `N` for `sortRec` plus up to `N` for `shiftAndInsert` (`O(N)` stack space).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Loop-free recursive swap insertion down to index `0`",
          optimized: "Loop-free recursive key-shift with early stop (`nums[j] <= key`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)` always",
          optimized: "`O(N)` best (sorted), `O(N^2)` worst",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` recursion stack",
          optimized: "`O(N)` recursion stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Satisfies strict no-loop rule via simple recursive swaps",
          optimized: "No loops, `O(N)` on sorted arrays, 3x fewer writes per shift, stable",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes `O(N^2)` work on sorted inputs and 3x array writes",
          optimized: "Uses `O(N)` stack frames unlike iterative Insertion Sort's `O(1)` space",
        },
      ],
      preferableReason:
        "Replacing unconditional swaps with recursive key-shift + early stop gives `O(N)` best-case runtime and 3x fewer memory writes while still obeying the strict zero-loop rule.",
      tradeoffNote:
        "Because Java and unoptimized builds lack guaranteed tail-call elimination, `n <= 1000` is safe for recursive Insertion Sort, whereas `n = 10^5` would require iterative Insertion Sort or an `O(N log N)` algorithm.",
    },
    takeaways: {
      keyConcept:
        "Eliminate both outer and inner loops by combining `sortRec(nums, idx)` with a recursive `shiftAndInsert(nums, j, key)` helper that stops immediately once `nums[j] <= key`.",
      algorithmicPattern: "Pure Recursion (Outer Prefix Advance + Inner Early-Stop Shift)",
      commonMistakes: [
        "Leaving an iterative `while (j >= 0 && ...)` loop inside the recursive outer function—violating the prompt's explicit no-loop rule.",
        "Writing `nums[j] <= key || j < 0` in the wrong order, causing an out-of-bounds read at `j = -1`.",
      ],
      edgeCases: [
        "Single-element array `nums = [x]` stops immediately at `sortRec(nums, 1)` because `1 >= 1`.",
        "Reverse-sorted array of length `1000` stays safely under stack limits (`depth <= 2000`).",
      ],
      interviewTips: [
        "Read constraints carefully: TUF distinguishes Recursive Bubble Sort (outer recursion allowed) from Recursive Insertion Sort (no `for`/`while` loops allowed at all).",
        "Point out how iterative Insertion Sort reduces the `O(N)` stack overhead here down to `O(1)`.",
      ],
      relatedProblemIds: ["insertion-sorting", "recursive-bubble-sort", "merge-sorting"],
    },
  },

  {
    id: "linear-search",
    sequenceNumber: 68,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--fundamentals",
    topicTitle: "Fundamentals",
    title: "Linear Search",
    difficulty: "Basic",
    topicTags: ["Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/linear-search",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/linear-search-algorithm",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an integer array `nums` and an integer `target`, return the smallest `0`-based index where `target` appears in `nums`. If `target` is not present anywhere in the array, return `-1`.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`) and an integer `target`.",
      outputFormat:
        "Return a single integer: the first index `i` such that `nums[i] == target`, or `-1` if not found.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "-10^4 <= target <= 10^4",
      ],
      examples: [
        {
          input: "nums = [2, 3, 4, 5, 3], target = 3",
          output: "1",
          explanation:
            "Although 3 appears at indices 1 and 4, the smallest 0-based index is 1.",
        },
        {
          input: "nums = [2, -4, 4, 0, 10], target = 6",
          output: "-1",
          explanation:
            "None of the array elements equal 6, so -1 is returned.",
        },
      ],
      starterSignatureNote:
        "C++: `int linearSearch(vector<int>& nums, int target)` | Java: `public int linearSearch(int nums[], int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Full-Array Scan Collecting All Matching Indices",
      intuition: {
        thinking:
          "If we want to be completely sure we find every occurrence and pick the smallest index, we might scan the whole array from index `0` to `n - 1`, record every matching index into a list, and return the first element of that list (or `-1` if empty).",
        coreIdea:
          "Traverse all `n` elements unconditionally, push every index `i` where `nums[i] == target` into a `matches` array, and return `matches[0]` if non-empty, else `-1`.",
        whyItWorks:
          "Scanning left-to-right appends matching indices in strictly increasing order, so `matches[0]` is guaranteed to be the smallest matching index.",
      },
      visual: {
        title: "Full-Scan Collecting Matches on nums = [2, 3, 4, 5, 3], target = 3",
        caption: "Scans all 5 elements and buffers matching indices [1, 4] even after index 1 was already found.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "2", highlight: "dim" },
            { index: "1", value: "3", address: "match #1", highlight: "success" },
            { index: "2", value: "4", highlight: "dim" },
            { index: "3", value: "5", highlight: "dim" },
            { index: "4", value: "3", address: "match #2", highlight: "warn" },
          ],
          pointers: [
            { label: "matches[0]=1", cellIndex: 1, color: "success" },
            { label: "wasted scan", cellIndex: 4, color: "warn" },
          ],
          bracket: { from: 0, to: 4, label: "Always scans all N elements -> matches = [1, 4]" },
        },
        components: [
          { label: "matches[] List", desc: "Buffers every matching index across the array, wasting up to O(N) memory." },
          { label: "Full Traversal", desc: "Visits indices 2, 3, 4 even though index 1 was already the answer." },
        ],
        walkthroughSteps: [
          "Check index 0 (2 != 3); check index 1 (3 == 3) -> append 1 to matches.",
          "Continue scanning indices 2 and 3, then at index 4 append 4 to matches -> matches = [1, 4].",
          "Return matches[0] = 1 after inspecting the entire array.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty list `matches`.",
          "Loop `i` from `0` to `n - 1`: if `nums[i] == target`, append `i` to `matches`.",
          "If `matches` is empty, return `-1`; otherwise return `matches[0]`.",
        ],
        pseudocode: `function linearSearchBrute(nums, target):
    matches = []
    for i = 0 to length(nums) - 1:
        if nums[i] == target:
            matches.add(i)
    if matches is empty:
        return -1
    return matches[0]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int linearSearch(vector<int>& nums, int target) {
        vector<int> matches;
        // Unnecessarily collects every matching index across the entire array
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            if (nums[i] == target) {
                matches.push_back(i);
            }
        }
        return matches.empty() ? -1 : matches[0];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int linearSearch(int nums[], int target) {
        List<Integer> matches = new ArrayList<>();
        // Unnecessarily collects every matching index across the entire array
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == target) {
                matches.add(i);
            }
        }
        return matches.isEmpty() ? -1 : matches.get(0);
    }
}`,
        lineByLineNotes: [
          "Allocating `matches` takes `O(N)` heap space when all `10^5` elements equal `target`.",
          "Scanning past the first match wastes CPU cycles whenever `target` appears early in `nums`.",
          "Checking `matches.empty()` / `matches.isEmpty()` cleanly returns `-1` when `target` is absent.",
        ],
        equivalenceNote:
          "Both C++ (`vector<int>`) and Java (`ArrayList<Integer>`) accumulate all matching indices before returning the first.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Always scans all `N` elements even if `target` sits at index `0` (`Omega(N)` best and worst case).",
        spaceExplanation:
          "If every element equals `target`, `matches` stores all `N` indices (`O(N)` extra space).",
      },
    },
    optimized: {
      label: "Early-Exit Single-Pass Linear Search",
      intuition: {
        thinking:
          "Scanning from index `0` rightward already visits candidate indices in increasing order, so returning immediately on the first match finds the smallest index in `O(1)` extra space.",
        bruteForceBottleneck:
          "Collecting all matching indices wastes `O(N)` heap space and keeps scanning after the smallest index has already been found.",
        coreIdea:
          "Scan `nums` left-to-right (`i = 0 .. n - 1`). Because indices strictly increase, the very first index `i` where `nums[i] == target` IS the smallest index—return `i` immediately! Only return `-1` if the loop finishes without a match.",
        eliminatedWork:
          "Eliminates the auxiliary `matches` list (`O(N) -> O(1)` space) and stops scanning immediately on the first hit (`O(1)` best-case time).",
        techniqueUsed: "Single-Pass Sequential Scan with Early Return",
        whyItWorks:
          "Left-to-right iteration inspects indices in strictly increasing order `0, 1, 2, ...`, so the first match encountered is mathematically guaranteed to have the smallest index. In an unsorted array, `Omega(N)` worst-case time is optimal because any element could hold `target`.",
        comparisonWithBruteForce:
          "Drops auxiliary memory from `O(N)` to `O(1)` and improves best-case runtime from `O(N)` to `O(1)` while matching the information-theoretic `O(N)` worst-case lower bound.",
      },
      visual: {
        title: "Early-Exit Linear Search on nums = [2, 3, 4, 5, 3], target = 3",
        caption: "Returns index 1 immediately upon matching nums[1] == 3; indices 2..4 are never visited.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "2", address: "miss", highlight: "dim" },
            { index: "1", value: "3", address: "HIT -> return 1", highlight: "success" },
            { index: "2", value: "4", address: "skipped", highlight: "dim" },
            { index: "3", value: "5", address: "skipped", highlight: "dim" },
            { index: "4", value: "3", address: "skipped", highlight: "dim" },
          ],
          pointers: [{ label: "i=1 (return!)", cellIndex: 1, color: "success" }],
          bracket: { from: 0, to: 1, label: "Scanned prefix [0..1] only" },
        },
        components: [
          { label: "Pointer i", desc: "Scans indices 0, 1, ... left to right." },
          { label: "Early Return", desc: "Exits function immediately at i = 1 without inspecting indices 2..4." },
        ],
        walkthroughSteps: [
          "i = 0: nums[0] = 2 != 3, advance to i = 1.",
          "i = 1: nums[1] = 3 == 3, immediately return 1.",
          "Indices 2, 3, and 4 are skipped completely; if loop ends unseen, return -1.",
        ],
      },
      algorithm: {
        steps: [
          "Iterate `i` from `0` to `n - 1`.",
          "If `nums[i] == target`, immediately return `i`.",
          "After the loop finishes without returning, return `-1`.",
        ],
        pseudocode: `function linearSearch(nums, target):
    for i = 0 to length(nums) - 1:
        if nums[i] == target:
            return i
    return -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int linearSearch(vector<int>& nums, int target) {
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            // Left-to-right scan guarantees the first match is the smallest index
            if (nums[i] == target) {
                return i;
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int linearSearch(int nums[], int target) {
        for (int i = 0; i < nums.length; i++) {
            // Left-to-right scan guarantees the first match is the smallest index
            if (nums[i] == target) {
                return i;
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Early `return i` makes best-case time `O(1)` when `nums[0] == target` and cuts average-case work in half for hits.",
          "Zero extra allocations (`O(1)` space).",
          "Handles negative targets and duplicates effortlessly.",
        ],
        equivalenceNote:
          "C++ and Java use identical index loops, immediate return on `nums[i] == target`, and `-1` fallback.",
      },
      complexity: {
        time: "O(N) worst / O(1) best",
        space: "O(1)",
        timeExplanation:
          "Best case (`target` at index `0`) checks 1 element (`O(1)`). Worst case (`target` absent or at `n - 1`) checks all `N` elements (`O(N)`).",
        spaceExplanation:
          "Only loop variable `i` is allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Full pass collecting all matching indices in `matches[]`",
          optimized: "Single-pass scan with immediate `return i` on first hit",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` always",
          optimized: "`O(1)` best, `O(N)` worst/average",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` worst case",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Captures every occurrence index if all matches were needed",
          optimized: "Optimal for unsorted single-query search; zero memory overhead; early exit",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes `O(N)` heap space and scans past the answer",
          optimized: "Cannot beat `O(N)` worst-case unless array is sorted (Binary Search) or indexed (Hash Map)",
        },
      ],
      preferableReason:
        "Early-return linear search hits the theoretical optimum (`O(1)` extra space, `O(1)` best-case, `O(N)` worst-case) for searching an arbitrary unsorted array without preprocessing.",
      tradeoffNote:
        "Sorting the array first would cost `O(N log N)` and destroy original indices unless `(value, index)` pairs are stored—making linear scan strictly superior for a single search query on unsorted data.",
    },
    takeaways: {
      keyConcept:
        "Scan indices `0..n-1` sequentially and return on the first match; for unsorted data without preprocessing, `O(N)` worst-case is optimal.",
      algorithmicPattern: "Sequential Scan with Early Return",
      commonMistakes: [
        "Overwriting `ans = i` without breaking/returning—which returns the LAST occurrence instead of the SMALLEST index!",
        "Using an enhanced `for-each` loop without tracking the `0`-based index.",
      ],
      edgeCases: [
        "`target` appears multiple times (`[2, 3, 4, 5, 3]`) -> must return `1`, not `4`.",
        "Single-element array matching (`[7], 7 -> 0`) or missing (`[7], 3 -> -1`), plus negative numbers.",
      ],
      interviewTips: [
        "Mention when to upgrade: if the array is sorted, use Binary Search (`O(log N)`); if queried repeatedly (`Q` queries) on static unsorted data, preprocess into a hash map `(value -> firstIndex)` in `O(N)` for `O(1)` queries.",
        "State clearly why `O(N)` worst-case cannot be improved for a single query on unsorted data (adversary argument).",
      ],
      relatedProblemIds: ["largest-element", "second-largest-element", "maximum-consecutive-ones"],
    },
  },

  {
    id: "largest-element",
    sequenceNumber: 69,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--fundamentals",
    topicTitle: "Fundamentals",
    title: "Largest Element",
    difficulty: "Basic",
    topicTags: ["Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/largest-element",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/find-the-largest-element-in-an-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, find and return the maximum element value present in the array. The array is non-empty and may contain negative numbers as well as duplicates.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`, `-10^4 <= nums[i] <= 10^4`).",
      outputFormat:
        "Return a single integer equal to the largest value in `nums`.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "nums may contain duplicate elements",
      ],
      examples: [
        {
          input: "nums = [3, 3, 6, 1]",
          output: "6",
          explanation:
            "Among 3, 3, 6, and 1, the maximum value is 6.",
        },
        {
          input: "nums = [3, 3, 0, 99, -40]",
          output: "99",
          explanation:
            "99 is strictly larger than all other elements including 3, 0, and -40.",
        },
      ],
      starterSignatureNote:
        "C++: `int largestElement(vector<int>& nums)` | Java: `public int largestElement(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Sort Copy & Return Last Element",
      intuition: {
        thinking:
          "If the array were sorted in ascending order, where would the largest number live? Always at the very last index `n - 1`!",
        coreIdea:
          "Copy `nums` into a working array (to avoid mutating the caller's array unexpectedly), sort it in ascending order using library sort, and return the element at `n - 1`.",
        whyItWorks:
          "In a sorted non-decreasing sequence `a[0] <= a[1] <= ... <= a[n-1]`, `a[n-1]` is greater than or equal to every element in the array.",
      },
      visual: {
        title: "Sort-Based Largest Element on nums = [3, 3, 6, 1]",
        caption: "Sorting the copy places the maximum element 6 at index 3, costing O(N log N) work.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Copy Input",
              statusNote: "copy = [3, 3, 6, 1]",
              cells: [
                { label: "3", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "6", highlight: "dim" },
                { label: "1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Sort Ascending",
              statusNote: "O(N log N) comparisons to order entire array",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "6", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pick Last Index",
              statusNote: "Return copy[n - 1] = 6",
              cells: [{ label: "max = 6", highlight: "success" }],
            },
          ],
        },
        components: [
          { label: "Copy Buffer", desc: "Duplicates nums in O(N) space so caller's array remains intact." },
          { label: "Full Sort", desc: "Orders all N elements even though only the single maximum is needed." },
        ],
        walkthroughSteps: [
          "Clone [3, 3, 6, 1] into a temporary buffer.",
          "Run O(N log N) sort to transform it into [1, 3, 3, 6].",
          "Read and return the last element copy[3] = 6.",
        ],
      },
      algorithm: {
        steps: [
          "Create a copy `sortedNums` of `nums`.",
          "Sort `sortedNums` in ascending order (`std::sort` / `Arrays.sort`).",
          "Return `sortedNums[n - 1]`.",
        ],
        pseudocode: `function largestElementBrute(nums):
    sortedNums = copy(nums)
    sort(sortedNums)
    return sortedNums[length(sortedNums) - 1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int largestElement(vector<int>& nums) {
        // Sort a copy so the input array is not mutated unexpectedly
        vector<int> sortedNums = nums;
        sort(sortedNums.begin(), sortedNums.end());
        return sortedNums.back();
    }
};`,
        java: `import java.util.*;

class Solution {
    public int largestElement(int[] nums) {
        // Sort a copy so the input array is not mutated unexpectedly
        int[] sortedNums = nums.clone();
        Arrays.sort(sortedNums);
        return sortedNums[sortedNums.length - 1];
    }
}`,
        lineByLineNotes: [
          "Cloning before sorting avoids side effects on `nums`, costing `O(N)` extra space.",
          "Sorting performs `O(N log N)` work even though ordering the remaining `N - 1` elements is completely unnecessary.",
          "Constraints guarantee `n >= 1`, so `back()` / `[length - 1]` is always valid.",
        ],
        equivalenceNote:
          "C++ `std::sort` and Java `Arrays.sort` both take `O(N log N)` worst-case time on copied arrays before returning the last index.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Sorting `N` elements requires `Theta(N log N)` comparisons.",
        spaceExplanation:
          "Cloning `nums` uses `O(N)` auxiliary space (plus `O(log N)` sort recursion stack).",
      },
    },
    optimized: {
      label: "Single-Pass Running Maximum",
      intuition: {
        thinking:
          "Track a single running champion variable initialized to `nums[0]` and compare each subsequent element once—avoiding any sorting or array copy.",
        bruteForceBottleneck:
          "Sorting establishes a total order over all `N` elements (`O(N log N)`), whereas finding the maximum only needs one running champion.",
        coreIdea:
          "Assume `maxVal = nums[0]` is the champion. Walk through `i = 1..n-1`; whenever `nums[i] > maxVal`, crown `nums[i]` as the new `maxVal`. Return `maxVal` at the end.",
        eliminatedWork:
          "Eliminates sorting and array cloning completely—reducing time from `O(N log N)` to `O(N)` and space from `O(N)` to `O(1)`.",
        techniqueUsed: "Single-Pass Running Maximum Variable",
        whyItWorks:
          "By induction over `i`, after visiting `nums[0..i]`, `maxVal` equals `max(nums[0..i])`. After index `n - 1`, `maxVal` is guaranteed to equal the global maximum.",
        comparisonWithBruteForce:
          "Linearly optimal `O(N)` time (every element must be inspected once) and `O(1)` space, versus `O(N log N)` time and `O(N)` space for sorting.",
      },
      visual: {
        title: "Single-Pass Running Max Trace on nums = [3, 3, 6, 1]",
        caption: "Maintains running champion maxVal across indices 0..3 in O(1) space.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "3", address: "init max=3", highlight: "accent" },
            { index: "1", value: "3", address: "3<=3, max=3", highlight: "dim" },
            { index: "2", value: "6", address: "6>3 -> max=6", highlight: "success" },
            { index: "3", value: "1", address: "1<=6, max=6", highlight: "dim" },
          ],
          pointers: [{ label: "maxVal = 6", cellIndex: 2, color: "success" }],
          bracket: { from: 0, to: 3, label: "Single linear scan -> return 6" },
        },
        components: [
          { label: "maxVal = nums[0]", desc: "Safely initializes champion to an actual element (avoids 0 bug on negatives)." },
          { label: "Single Scan i=1..n-1", desc: "Updates maxVal strictly when nums[i] > maxVal." },
        ],
        walkthroughSteps: [
          "Initialize maxVal = nums[0] = 3.",
          "i=1: 3 > 3 is false (maxVal stays 3); i=2: 6 > 3 is true -> update maxVal = 6.",
          "i=3: 1 > 6 is false; loop terminates and returns 6.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `maxVal = nums[0]`.",
          "Iterate `i` from `1` to `n - 1`: if `nums[i] > maxVal`, set `maxVal = nums[i]`.",
          "Return `maxVal`.",
        ],
        pseudocode: `function largestElement(nums):
    maxVal = nums[0]
    for i = 1 to length(nums) - 1:
        if nums[i] > maxVal:
            maxVal = nums[i]
    return maxVal`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int largestElement(vector<int>& nums) {
        // Initialize from nums[0] so all-negative arrays work properly
        int maxVal = nums[0];
        for (int i = 1; i < static_cast<int>(nums.size()); ++i) {
            if (nums[i] > maxVal) {
                maxVal = nums[i];
            }
        }
        return maxVal;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int largestElement(int[] nums) {
        // Initialize from nums[0] so all-negative arrays work properly
        int maxVal = nums[0];
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] > maxVal) {
                maxVal = nums[i];
            }
        }
        return maxVal;
    }
}`,
        lineByLineNotes: [
          "Initializing `maxVal = nums[0]` (instead of `0`) ensures all-negative inputs like `[-4, -3, -8]` return `-3`, not `0`.",
          "Strictly linear `O(N)` scan with zero extra memory or array mutation.",
          "For `n = 1`, the loop `i < 1` does not run and `nums[0]` is returned immediately.",
        ],
        equivalenceNote:
          "C++ and Java execute identical `1..n-1` single-pass scans with `O(1)` extra space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Inspects every element once (`N - 1` comparisons), which is optimal since any unread element could be the maximum.",
        spaceExplanation:
          "Uses only one integer variable `maxVal` and loop index `i`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Clone & sort array, return last element",
          optimized: "Single-pass running maximum initialized to `nums[0]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N log N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly exposes sorted order if needed for follow-up queries",
          optimized: "Asymptotically optimal in both time (`O(N)`) and space (`O(1)`), non-mutating",
        },
        {
          parameter: "Limitations",
          bruteForce: "Over-solves the problem with `O(N log N)` sorting and `O(N)` memory",
          optimized: "Only extracts the single largest value (not k-th largest without generalization)",
        },
      ],
      preferableReason:
        "A single pass tracking `maxVal` achieves optimal `O(N)` time and `O(1)` space without mutating or duplicating the input.",
      tradeoffNote:
        "If an interviewer later asks for the `k`-th largest element for small `k`, extend this single-pass tracking (`secondLargest`) or switch to a size-`k` min-heap / Quickselect.",
    },
    takeaways: {
      keyConcept:
        "Initialize `maxVal = nums[0]` and maintain the running maximum across one linear scan.",
      algorithmicPattern: "Single-Pass Extremum Tracking",
      commonMistakes: [
        "Initializing `maxVal = 0`, which returns `0` erroneously on all-negative inputs like `[-10, -3, -5]`.",
        "Sorting the input directly (`sort(nums)`) when `O(N)` linear scan suffices and mutating `nums` was unintended.",
      ],
      edgeCases: [
        "All-negative array `[-4, -3, -8]` -> returns `-3`.",
        "Single element `[-100]` or all duplicates `[5, 5, 5]` -> returns `-100` / `5`.",
      ],
      interviewTips: [
        "Explain why `O(N)` is a strict lower bound on unsorted arrays: skipping even 1 element could miss the global maximum.",
        "Naturally transitions into `Second Largest Element` (tracking two state variables in one pass).",
      ],
      relatedProblemIds: ["second-largest-element", "linear-search", "leaders-in-an-array"],
    },
  },

  {
    id: "second-largest-element",
    sequenceNumber: 70,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--fundamentals",
    topicTitle: "Fundamentals",
    title: "Second Largest Element",
    difficulty: "Basic",
    topicTags: ["Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/second-largest-element",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/second-largest-element",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, find and return the second-largest distinct element value in the array. If every element in the array is identical or the array has only one element (so no strictly smaller second-largest value exists), return `-1`.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`, `-10^4 <= nums[i] <= 10^4`).",
      outputFormat:
        "Return the second-largest distinct integer in `nums`, or `-1` if no such element exists.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "nums may contain duplicate elements",
      ],
      examples: [
        {
          input: "nums = [8, 8, 7, 6, 5]",
          output: "7",
          explanation:
            "The largest distinct value is 8, and the next strictly smaller distinct value is 7.",
        },
        {
          input: "nums = [10, 10, 10, 10, 10]",
          output: "-1",
          explanation:
            "Every element equals 10, so there is no second-largest distinct value; return -1.",
        },
      ],
      starterSignatureNote:
        "C++: `int secondLargestElement(vector<int>& nums)` | Java: `public int secondLargestElement(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Sort Copy & Backward Scan for First Distinct Value",
      intuition: {
        thinking:
          "If we sort a copy of `nums`, duplicates of the maximum gather together at the end. Walking backwards from index `n - 2` until we see the first element strictly smaller than the maximum immediately reveals the second-largest value.",
        coreIdea:
          "Copy and sort `nums` in ascending order, set `largest = sorted[n - 1]`, scan `i = n - 2` down to `0`, and return the first `sorted[i] < largest` (or `-1` if the scan reaches `0` without finding one).",
        whyItWorks:
          "Sorting orders elements monotonically, so the largest element smaller than `largest` must appear at the rightmost index `i` where `sorted[i] < largest`.",
      },
      visual: {
        title: "Sort & Reverse Scan on nums = [8, 8, 7, 6, 5]",
        caption: "After O(N log N) sorting, scan backward past duplicate 8s to find 7.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Sort Copy",
              statusNote: "sorted = [5, 6, 7, 8, 8], largest = 8",
              cells: [
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "8", highlight: "dim" },
                { label: "8", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 3 (val = 8)",
              statusNote: "8 == largest -> skip duplicate 8",
              cells: [
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "8", highlight: "warn" },
                { label: "8", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 2 (val = 7)",
              statusNote: "7 < 8 -> return 7!",
              cells: [
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "dim" },
                { label: "7", highlight: "success" },
                { label: "8", highlight: "accent" },
                { label: "8", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          { label: "Sorted Copy", desc: "Orders elements in O(N log N) time and O(N) space." },
          { label: "Backward Distinct Check", desc: "Skips duplicate copies of largest until sorted[i] < largest." },
        ],
        walkthroughSteps: [
          "Copy [8, 8, 7, 6, 5] and sort into [5, 6, 7, 8, 8]; largest = 8.",
          "Check i=3: sorted[3] = 8 equals largest, so keep scanning left.",
          "Check i=2: sorted[2] = 7 < 8, immediately return 7.",
        ],
      },
      algorithm: {
        steps: [
          "Copy `nums` into `sortedNums` and sort ascending.",
          "Let `n = sortedNums.length` and `largest = sortedNums[n - 1]`.",
          "Loop `i` from `n - 2` down to `0`: if `sortedNums[i] < largest`, return `sortedNums[i]`.",
          "If loop completes, return `-1`.",
        ],
        pseudocode: `function secondLargestBrute(nums):
    sortedNums = copy(nums)
    sort(sortedNums)
    largest = sortedNums[length(sortedNums) - 1]
    for i = length(sortedNums) - 2 downto 0:
        if sortedNums[i] < largest:
            return sortedNums[i]
    return -1`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int secondLargestElement(vector<int>& nums) {
        vector<int> sortedNums = nums;
        sort(sortedNums.begin(), sortedNums.end());

        int n = static_cast<int>(sortedNums.size());
        int largest = sortedNums[n - 1];
        // Walk backwards to skip duplicates of the maximum
        for (int i = n - 2; i >= 0; --i) {
            if (sortedNums[i] < largest) {
                return sortedNums[i];
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int secondLargestElement(int[] nums) {
        int[] sortedNums = nums.clone();
        Arrays.sort(sortedNums);

        int n = sortedNums.length;
        int largest = sortedNums[n - 1];
        // Walk backwards to skip duplicates of the maximum
        for (int i = n - 2; i >= 0; i--) {
            if (sortedNums[i] < largest) {
                return sortedNums[i];
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Never assume `sortedNums[n - 2]` is the answer because `[10, 10, 10]` or `[8, 8, 7]` has duplicate maximums.",
          "Copying and sorting costs `O(N log N)` time and `O(N)` space.",
          "Handles negative inputs cleanly because we return `-1` only when no strictly smaller element exists.",
        ],
        equivalenceNote:
          "C++ and Java clone `nums`, sort in ascending order, and scan backward for the first value strictly less than `largest`.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Dominated by sorting `N` elements (`O(N log N)`), followed by an `O(N)` backward scan.",
        spaceExplanation:
          "Cloning the array allocates `O(N)` extra space.",
      },
    },
    optimized: {
      label: "Single-Pass Dual-Max Tracking",
      intuition: {
        thinking:
          "Maintain both `largest` and `secondLargest` (plus `hasSecond`) in one scan: demote `largest` whenever beaten, or update `secondLargest` for distinct values strictly below `largest`.",
        bruteForceBottleneck:
          "Sorting wastes `O(N log N)` time and `O(N)` space merely to learn the top two distinct values.",
        coreIdea:
          "Track two variables simultaneously in one pass: `largest = nums[0]` and `secondLargest = INT_MIN` (plus a boolean or sentinel check since values are `>= -10^4`). Whenever a new element beats `largest`, demote the old `largest` to `secondLargest` before updating `largest`. Otherwise, if it is strictly smaller than `largest` and greater than `secondLargest`, update `secondLargest`.",
        eliminatedWork:
          "Eliminates sorting and auxiliary copies completely, finding both `largest` and `secondLargest` in a single `O(N)` scan using `O(1)` memory.",
        techniqueUsed: "Single-Pass Two-Variable Champion Tracking",
        whyItWorks:
          "Maintaining `secondLargest < largest` at every step means any strict increase in `largest` automatically shifts the previous `largest` into the runner-up slot, while any intermediate distinct value `secondLargest < x < largest` upgrades the runner-up directly. Checking `x < largest` ensures duplicates of `largest` never overwrite `secondLargest`.",
        comparisonWithBruteForce:
          "Improves time from `O(N log N)` to `O(N)` and space from `O(N)` to `O(1)`—in just one pass (even faster than a two-pass max-then-second-max scan).",
      },
      visual: {
        title: "Single-Pass Dual-Max Trace on nums = [8, 8, 7, 6, 5]",
        caption: "Tracks (largest, secondLargest) in one scan without sorting or mutating nums.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "8", address: "L=8, S=-INF", highlight: "accent" },
            { index: "1", value: "8", address: "8==L -> ignore", highlight: "dim" },
            { index: "2", value: "7", address: "7<L & >S -> S=7", highlight: "success" },
            { index: "3", value: "6", address: "6<S -> ignore", highlight: "dim" },
            { index: "4", value: "5", address: "5<S -> ignore", highlight: "dim" },
          ],
          pointers: [
            { label: "largest = 8", cellIndex: 0, color: "accent" },
            { label: "second = 7", cellIndex: 2, color: "success" },
          ],
          bracket: { from: 0, to: 4, label: "Single O(N) pass -> return 7" },
        },
        components: [
          { label: "largest", desc: "Initialized to nums[0]; whenever beaten, its old value becomes secondLargest." },
          { label: "secondLargest", desc: "Initialized to INT_MIN (-2^31); updated only for distinct values < largest." },
        ],
        walkthroughSteps: [
          "Start at i=0: largest = 8, secondLargest = INT_MIN.",
          "i=1: nums[1]=8 equals largest, so ignore to keep secondLargest distinct; i=2: 7 < 8 and 7 > INT_MIN -> secondLargest = 7.",
          "i=3,4: 6 and 5 are <= 7, so secondLargest remains 7 -> return 7.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `largest = nums[0]`, `secondLargest = INT_MIN` (or track `hasSecond = false`).",
          "For `i = 1` to `n - 1`: if `nums[i] > largest`, set `secondLargest = largest` and `largest = nums[i]`.",
          "Else if `nums[i] < largest && (!hasSecond || nums[i] > secondLargest)`, set `secondLargest = nums[i]` and `hasSecond = true` (Note: setting `secondLargest = largest` on upgrade also sets `hasSecond = true`).",
          "Return `hasSecond ? secondLargest : -1`.",
        ],
        pseudocode: `function secondLargestElement(nums):
    largest = nums[0]
    secondLargest = 0
    hasSecond = false
    for i = 1 to length(nums) - 1:
        if nums[i] > largest:
            secondLargest = largest
            largest = nums[i]
            hasSecond = true
        else if nums[i] < largest and (not hasSecond or nums[i] > secondLargest):
            secondLargest = nums[i]
            hasSecond = true
    return hasSecond ? secondLargest : -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int secondLargestElement(vector<int>& nums) {
        int largest = nums[0];
        int secondLargest = -1;
        bool hasSecond = false;

        for (int i = 1; i < static_cast<int>(nums.size()); ++i) {
            if (nums[i] > largest) {
                // Previous largest becomes the strict second largest
                secondLargest = largest;
                largest = nums[i];
                hasSecond = true;
            } else if (nums[i] < largest && (!hasSecond || nums[i] > secondLargest)) {
                // Strictly smaller than largest and beats current runner-up
                secondLargest = nums[i];
                hasSecond = true;
            }
        }
        return hasSecond ? secondLargest : -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int secondLargestElement(int[] nums) {
        int largest = nums[0];
        int secondLargest = -1;
        boolean hasSecond = false;

        for (int i = 1; i < nums.length; i++) {
            if (nums[i] > largest) {
                // Previous largest becomes the strict second largest
                secondLargest = largest;
                largest = nums[i];
                hasSecond = true;
            } else if (nums[i] < largest && (!hasSecond || nums[i] > secondLargest)) {
                // Strictly smaller than largest and beats current runner-up
                secondLargest = nums[i];
                hasSecond = true;
            }
        }
        return hasSecond ? secondLargest : -1;
    }
}`,
        lineByLineNotes: [
          "Using an explicit `hasSecond` boolean avoids any ambiguity when `-1` itself is a valid element inside negative arrays like `[-5, -1, -1]`!",
          "Checking `nums[i] < largest` in the `else if` prevents duplicate maximums (`[8, 8, 7]`) from corrupting `secondLargest` with `8`.",
          "Completes in strictly one pass with zero extra memory.",
        ],
        equivalenceNote:
          "C++ and Java use identical `largest`, `secondLargest`, and `hasSecond` state transitions.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Visits each element exactly once in a single linear pass (`N - 1` iterations).",
        spaceExplanation:
          "Uses only three scalar variables (`largest`, `secondLargest`, `hasSecond`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Clone & sort array, scan backward past duplicate maxes",
          optimized: "Single-pass dual tracking (`largest`, `secondLargest`, `hasSecond`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N log N)`",
          optimized: "`O(N)` (strictly 1 pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial to generalize to k-th distinct largest if sorted",
          optimized: "Optimal linear time, constant space, safe on all-negative and duplicate arrays",
        },
        {
          parameter: "Limitations",
          bruteForce: "Sorts entire array and copies `N` items unnecessarily",
          optimized: "Tracking fixed variables scales only up to small fixed ranks (top 2 or top 3)",
        },
      ],
      preferableReason:
        "Dual-variable tracking finds the second-largest element in a single `O(N)` scan and `O(1)` space without sorting or extra allocations.",
      tradeoffNote:
        "Using `hasSecond` makes the solution work even if `INT_MIN` (`-2^31`) appeared in the array on unrestricted 32-bit inputs—making it strictly safer than sentinel `-1` or `INT_MIN` initialization.",
    },
    takeaways: {
      keyConcept:
        "Demote `largest` to `secondLargest` on a new maximum, and update `secondLargest` only for values strictly less than `largest`.",
      algorithmicPattern: "Single-Pass Dual-Extremum Tracking",
      commonMistakes: [
        "Initializing `secondLargest = -1` without a `hasSecond` flag—on `nums = [-5, -10]`, `-1 > -10` incorrectly returns `-1` instead of `-10`!",
        "Allowing `nums[i] == largest` to update `secondLargest` (missing the `nums[i] < largest` guard), which wrongly returns `8` for `[8, 8, 7]`.",
      ],
      edgeCases: [
        "All elements equal (`[10, 10, 10]`) or single element (`[5]`) -> `hasSecond` stays `false`, returning `-1`.",
        "Negative arrays like `[-5, -1, -10]` -> returns `-5`, and `[-2, -1]` -> returns `-2`.",
      ],
      interviewTips: [
        "Demonstrate the single-pass approach right away rather than a two-pass approach; interviewers specifically look for the demotion rule (`second = largest; largest = x`).",
        "Point out the `hasSecond` guard so your solution handles arbitrary signed 32-bit integers including `-1` and `INT_MIN`.",
      ],
      relatedProblemIds: ["largest-element", "linear-search", "leaders-in-an-array"],
    },
  },
  {
    id: "maximum-consecutive-ones",
    sequenceNumber: 71,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--fundamentals",
    topicTitle: "Fundamentals",
    title: "Maximum Consecutive Ones",
    difficulty: "Basic",
    topicTags: ["Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-consecutive-ones",
      leetcodeUrl: "https://leetcode.com/problems/max-consecutive-ones/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/maximum-consecutive-ones-in-a-binary-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a binary array `nums` consisting strictly of `0`s and `1`s, return the maximum length of a contiguous subarray containing only `1`s.",
      inputFormat:
        "A binary integer array `nums` of length `n` (`1 <= n <= 10^5`, `nums[i] in {0, 1}`).",
      outputFormat:
        "Return a single integer equal to the maximum number of consecutive `1`s.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "nums[i] is either 0 or 1",
      ],
      examples: [
        {
          input: "nums = [1, 1, 0, 0, 1, 1, 1, 0]",
          output: "3",
          explanation:
            "Indices [0..1] form a streak of length 2, and indices [4..6] form a longer streak of length 3.",
        },
        {
          input: "nums = [0, 0, 0, 0, 0, 0, 0, 0]",
          output: "0",
          explanation:
            "There are no 1s in the array, so the maximum consecutive streak is 0.",
        },
      ],
      starterSignatureNote:
        "C++: `int findMaxConsecutiveOnes(vector<int>& nums)` | Java: `public int findMaxConsecutiveOnes(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Ones Subarray Enumeration",
      intuition: {
        thinking:
          "What is the most literal brute-force translation of 'longest contiguous block of 1s'? Try every possible starting index `i` and walk rightward until you hit a `0` or the end of the array, tracking the longest run.",
        coreIdea:
          "For every start index `i = 0..n-1`, extend `j = i..n-1` while `nums[j] == 1`, recording `maxLen = max(maxLen, j - i + 1)`.",
        whyItWorks:
          "Every maximal contiguous block of `1`s starts at some index `i`, so enumerating all starts guarantees finding the global longest run.",
      },
      visual: {
        title: "Subarray Enumeration on nums = [1, 1, 0, 0, 1, 1, 1, 0]",
        caption: "Each start index redundantly re-scans overlapping 1s already covered by earlier starts.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start i = 0",
              statusNote: "Extends [0..1] -> length 2 (stops at idx 2 = 0)",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "1", highlight: "accent" },
                { label: "0", highlight: "error" },
                { label: "0", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Start i = 1 (Redundant)",
              statusNote: "Extends [1..1] -> length 1 (already inside [0..1])",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "1", highlight: "warn" },
                { label: "0", highlight: "error" },
                { label: "0", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Start i = 4",
              statusNote: "Extends [4..6] -> length 3 (best = 3)",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "0", highlight: "error" },
              ],
            },
            {
              stepTitle: "Starts i = 5, 6 (Redundant)",
              statusNote: "Re-scans suffixes [5..6]=2 and [6..6]=1 before returning 3",
              cells: [
                { label: "max = 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Outer Start Index i", desc: "Tries every index even inside an existing block of 1s." },
          { label: "Inner Extend j", desc: "Walks right until nums[j] == 0, repeating O(N^2) work on all-1s." },
        ],
        walkthroughSteps: [
          "Starting at i=0 reaches length 2; starting at i=1 needlessly re-scans index 1.",
          "Starts at i=2 and i=3 break immediately on 0; start i=4 reaches length 3.",
          "Starts at i=5 and i=6 re-scan shorter tails of the same streak, leading to O(N^2) work on all-1 inputs.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `maxLen = 0`.",
          "For `i = 0` to `n - 1`: loop `j = i` to `n - 1`; if `nums[j] == 0`, break; else update `maxLen = max(maxLen, j - i + 1)`.",
          "Return `maxLen`.",
        ],
        pseudocode: `function findMaxConsecutiveOnesBrute(nums):
    maxLen = 0
    for i = 0 to length(nums) - 1:
        for j = i to length(nums) - 1:
            if nums[j] == 0: break
            maxLen = max(maxLen, j - i + 1)
    return maxLen`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findMaxConsecutiveOnes(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int maxLen = 0;

        // Try extending a 1s streak starting at every index i
        for (int i = 0; i < n; ++i) {
            for (int j = i; j < n; ++j) {
                if (nums[j] == 0) break;
                maxLen = max(maxLen, j - i + 1);
            }
        }
        return maxLen;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findMaxConsecutiveOnes(int[] nums) {
        int n = nums.length;
        int maxLen = 0;

        // Try extending a 1s streak starting at every index i
        for (int i = 0; i < n; i++) {
            for (int j = i; j < n; j++) {
                if (nums[j] == 0) break;
                maxLen = Math.max(maxLen, j - i + 1);
            }
        }
        return maxLen;
    }
}`,
        lineByLineNotes: [
          "When `nums` consists of `10^5` consecutive `1`s, the inner loop performs `5 * 10^9` steps and times out.",
          "Re-scanning from `i + 1` inside a contiguous run of `1`s can never beat starting at `i`.",
          "If all elements are `0`, `maxLen` stays `0`.",
        ],
        equivalenceNote:
          "C++ and Java execute identical `O(N^2)` nested subarray extension loops.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "On an array of all `1`s, the nested loops execute `N(N + 1)/2 = Theta(N^2)` iterations.",
        spaceExplanation:
          "Uses only scalar variables `i`, `j`, and `maxLen`.",
      },
    },
    optimized: {
      label: "Single-Pass Streak Counter",
      intuition: {
        thinking:
          "Because maximal blocks of `1`s are separated by `0`s, track a running `currStreak` counter that increments on `1` and resets to `0` on `0` in a single pass.",
        bruteForceBottleneck:
          "Nested loops restart counting inside every sub-streak of `1`s, causing `O(N^2)` overlapping work.",
        coreIdea:
          "Maximal blocks of `1`s are disjoint and separated by `0`s! Maintain `currStreak`: increment it on `1` (updating `maxStreak`), and reset `currStreak = 0` immediately upon hitting `0`.",
        eliminatedWork:
          "Processes each element exactly once—eliminating all overlapping rescans and dropping worst-case time from `O(N^2)` to `O(N)`.",
        techniqueUsed: "Single-Pass Running Streak Counter",
        whyItWorks:
          "A `0` cleanly resets the active run of `1`s, so every maximal contiguous segment `[l..r]` of `1`s counts from `1` up to `r - l + 1` once and is captured by `maxStreak`.",
        comparisonWithBruteForce:
          "Speeds up worst-case runtime from `O(N^2)` (`10^10` ops on `N = 10^5`) to `O(N)` (`10^5` ops) while keeping `O(1)` space.",
      },
      visual: {
        title: "Single-Pass Streak Counter on nums = [1, 1, 0, 0, 1, 1, 1, 0]",
        caption: "Increments currStreak on 1s and resets to 0 on 0s, peaking at maxStreak = 3.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "cur=1, max=1", highlight: "accent" },
            { index: "1", value: "1", address: "cur=2, max=2", highlight: "accent" },
            { index: "2", value: "0", address: "reset cur=0", highlight: "warn" },
            { index: "3", value: "0", address: "reset cur=0", highlight: "dim" },
            { index: "4", value: "1", address: "cur=1, max=2", highlight: "success" },
            { index: "5", value: "1", address: "cur=2, max=2", highlight: "success" },
            { index: "6", value: "1", address: "cur=3, max=3", highlight: "success" },
            { index: "7", value: "0", address: "reset cur=0", highlight: "warn" },
          ],
          pointers: [{ label: "peak = 3", cellIndex: 6, color: "success" }],
          bracket: { from: 4, to: 6, label: "Longest streak = 3" },
        },
        components: [
          { label: "currStreak", desc: "Tracks length of active trailing 1s; resets to 0 on any 0." },
          { label: "maxStreak", desc: "Records the global peak reached by currStreak." },
        ],
        walkthroughSteps: [
          "Indices 0..1 push currStreak to 2 (maxStreak = 2); indices 2..3 reset currStreak to 0.",
          "Indices 4..6 increment currStreak through 1, 2, 3, raising maxStreak to 3.",
          "Index 7 resets currStreak to 0; loop finishes and returns maxStreak = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `currStreak = 0` and `maxStreak = 0`.",
          "Loop over each element `x` in `nums`: if `x == 1`, increment `currStreak` and set `maxStreak = max(maxStreak, currStreak)`.",
          "Else (`x == 0`), reset `currStreak = 0`.",
          "Return `maxStreak`.",
        ],
        pseudocode: `function findMaxConsecutiveOnes(nums):
    currStreak = 0
    maxStreak = 0
    for x in nums:
        if x == 1:
            currStreak = currStreak + 1
            maxStreak = max(maxStreak, currStreak)
        else:
            currStreak = 0
    return maxStreak`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findMaxConsecutiveOnes(vector<int>& nums) {
        int currStreak = 0;
        int maxStreak = 0;

        for (int x : nums) {
            if (x == 1) {
                ++currStreak;
                maxStreak = max(maxStreak, currStreak);
            } else {
                // Any 0 ends the current contiguous run of 1s
                currStreak = 0;
            }
        }
        return maxStreak;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findMaxConsecutiveOnes(int[] nums) {
        int currStreak = 0;
        int maxStreak = 0;

        for (int x : nums) {
            if (x == 1) {
                currStreak++;
                if (currStreak > maxStreak) {
                    maxStreak = currStreak;
                }
            } else {
                // Any 0 ends the current contiguous run of 1s
                currStreak = 0;
            }
        }
        return maxStreak;
    }
}`,
        lineByLineNotes: [
          "Updating `maxStreak` immediately on every `1` guarantees we capture a streak ending at the very last index without needing a post-loop `max` check.",
          "Runs in strictly one pass with `O(1)` memory, easily passing `N = 10^5`.",
          "Works identically for streaming inputs where array elements arrive one by one.",
        ],
        equivalenceNote:
          "C++ and Java share identical single-pass streak tracking and reset logic.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Each element is visited exactly once in `O(1)` time per element.",
        spaceExplanation:
          "Uses only two integer counters (`currStreak` and `maxStreak`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested start-and-extend enumeration for all `i <= j`",
          optimized: "Single-pass streak counter resetting on `0`",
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
          bruteForce: "Brute-force enumerates every valid all-1s subarray directly",
          optimized: "Optimal `O(N)` streaming runtime, `O(1)` memory, handles `N = 10^5` effortlessly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on long runs of `1`s (`10^5` all-1s = `5 * 10^9` steps)",
          optimized: "Specific to exact consecutive `1`s; if `k` zero-flips are allowed, upgrade to sliding window",
        },
      ],
      preferableReason:
        "Resetting a single counter on `0` processes each array element once, reducing worst-case time from `O(N^2)` to `O(N)` with constant space.",
      tradeoffNote:
        "Notice this streak pattern is the base case of Kadane's algorithm and Sliding Window (`Max Consecutive Ones III` when `k > 0` zeros can be flipped).",
    },
    takeaways: {
      keyConcept:
        "Disjoint streaks of `1`s separated by `0`s require only a running counter that increments on `1` and resets on `0`.",
      algorithmicPattern: "Single-Pass Running Streak Counter",
      commonMistakes: [
        "Only updating `maxStreak` inside the `else` (`x == 0`) branch and forgetting to update it after the loop when the array ends with `1`s!",
        "Using nested loops, which TLEs when `nums` is `[1, 1, ..., 1]` of length `10^5`.",
      ],
      edgeCases: [
        "All zeros `[0, 0, 0]` -> returns `0`.",
        "All ones `[1, 1, 1, 1]` -> updates `maxStreak` on the fly to `4` without hitting any `0`.",
      ],
      interviewTips: [
        "Updating `maxStreak` inside `if (x == 1)` avoids the classic bug where a trailing streak at the end of the array is missed.",
        "Be ready for the standard follow-up: 'What if you can flip at most K zeros?' -> Sliding Window `[left..right]` tracking `zeroCount <= k`.",
      ],
      relatedProblemIds: ["linear-search", "largest-element", "move-zeros-to-end"],
    },
  },

  {
    id: "left-rotate-array-by-one",
    sequenceNumber: 72,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--fundamentals",
    topicTitle: "Fundamentals",
    title: "Left Rotate Array by One",
    difficulty: "Basic",
    topicTags: ["Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/left-rotate-array-by-one",
      leetcodeUrl: "https://leetcode.com/problems/rotate-array/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/left-rotate-array-by-one",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, rotate its elements to the left by one position in place. Every element `nums[i]` (`i >= 1`) shifts to index `i - 1`, and the original first element `nums[0]` moves to the last index `n - 1`. Modify `nums` directly without returning anything.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`).",
      outputFormat:
        "Modify `nums` in place so it represents the left-rotated array by 1 step.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
      ],
      examples: [
        {
          input: "nums = [1, 2, 3, 4, 5]",
          output: "[2, 3, 4, 5, 1]",
          explanation:
            "Elements [2, 3, 4, 5] shift left by 1 slot, and the original first element 1 wraps to the back.",
        },
        {
          input: "nums = [-1, 0, 3, 6]",
          output: "[0, 3, 6, -1]",
          explanation:
            "0, 3, 6 move to indices 0, 1, 2 while -1 moves from index 0 to index 3.",
        },
      ],
      starterSignatureNote:
        "C++: `void rotateArrayByOne(vector<int>& nums)` | Java: `public void rotateArrayByOne(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Auxiliary Shifted Array Copy",
      intuition: {
        thinking:
          "Writing directly into `nums[i - 1] = nums[i]` raises a worry: won't overwriting `nums[0]` destroy its value before we can place it at the end? The easiest workaround is writing all shifted values into a separate `temp` array first.",
        coreIdea:
          "Allocate a fresh array `temp` of length `n`, copy `temp[i - 1] = nums[i]` for `i = 1..n-1`, place `temp[n - 1] = nums[0]`, and copy `temp` back into `nums`.",
        whyItWorks:
          "Reading strictly from the untouched `nums` while writing into `temp` prevents any read-after-write conflict.",
      },
      visual: {
        title: "Auxiliary Copy Left Rotation on nums = [1, 2, 3, 4, 5]",
        caption: "Allocates a duplicate 5-element temp array before copying shifted elements back into nums.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Original nums",
              statusNote: "Allocate temp[5]",
              cells: [
                { label: "1", highlight: "warn" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Fill temp[0..3]",
              statusNote: "temp[i-1] = nums[i] for i = 1..4",
              cells: [
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "accent" },
                { label: "4", highlight: "accent" },
                { label: "5", highlight: "accent" },
                { label: "_", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Place & Copy Back",
              statusNote: "temp[4] = nums[0] = 1 -> overwrite nums with temp",
              cells: [
                { label: "2", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "1", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "temp[n] Buffer", desc: "Consumes O(N) auxiliary memory to hold shifted positions." },
          { label: "Copy-Back Pass", desc: "Performs an extra N-element write back into nums." },
        ],
        walkthroughSteps: [
          "Allocate temp of size 5 and copy nums[1..4] into temp[0..3].",
          "Write nums[0] = 1 into temp[4].",
          "Copy temp = [2, 3, 4, 5, 1] back into nums.",
        ],
      },
      algorithm: {
        steps: [
          "If `nums.length <= 1`, return.",
          "Allocate `temp` of size `n`.",
          "For `i = 1` to `n - 1`, set `temp[i - 1] = nums[i]`, then set `temp[n - 1] = nums[0]`.",
          "Copy `temp` back into `nums`.",
        ],
        pseudocode: `function rotateArrayByOneBrute(nums):
    n = length(nums)
    if n <= 1: return
    temp = array of size n
    for i = 1 to n - 1:
        temp[i - 1] = nums[i]
    temp[n - 1] = nums[0]
    nums = copy(temp)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    void rotateArrayByOne(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        if (n <= 1) return;

        vector<int> temp(n);
        for (int i = 1; i < n; ++i) {
            temp[i - 1] = nums[i];
        }
        temp[n - 1] = nums[0];
        nums = temp;
    }
};`,
        java: `import java.util.*;

class Solution {
    public void rotateArrayByOne(int[] nums) {
        int n = nums.length;
        if (n <= 1) return;

        int[] temp = new int[n];
        for (int i = 1; i < n; i++) {
            temp[i - 1] = nums[i];
        }
        temp[n - 1] = nums[0];
        System.arraycopy(temp, 0, nums, 0, n);
    }
}`,
        lineByLineNotes: [
          "Requires `O(N)` extra space and two linear memory passes (`temp` fill + copy-back).",
          "Early `n <= 1` guard keeps single-element arrays safe.",
          "Modifies `nums` in place via final assignment/copy.",
        ],
        equivalenceNote:
          "Both C++ and Java create an `n`-element `temp` array, populate shifted elements, and overwrite `nums`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Copies `N` elements into `temp` and `N` elements back into `nums` (`2N = O(N)`).",
        spaceExplanation:
          "Allocates an auxiliary `temp` array of size `N`.",
      },
    },
    optimized: {
      label: "In-Place Left Shift with Single Temp Variable",
      intuition: {
        thinking:
          "Only `nums[0]` gets overwritten when shifting `nums[1..n-1]` left—so save `first = nums[0]` in one variable, shift forward in place, and write `first` at `n - 1`.",
        bruteForceBottleneck:
          "Allocating an entire `N`-element buffer just to preserve `nums[0]` wastes `O(N)` space and doubles memory writes.",
        coreIdea:
          "Save ONLY `first = nums[0]` in a single scalar variable! Now slot `0` is free to receive `nums[1]`, slot `1` receives `nums[2]`, and so on left-to-right (`nums[i - 1] = nums[i]`). Finally drop `first` into `nums[n - 1]`.",
        eliminatedWork:
          "Eliminates the `O(N)` temporary array and second copy pass—doing everything in 1 pass with `O(1)` auxiliary space.",
        techniqueUsed: "Single-Variable Buffer + Left-to-Right In-Place Shift",
        whyItWorks:
          "Because every element moves left by 1 (`i -> i - 1`), scanning `i` from `1` up to `n - 1` ALWAYS reads `nums[i]` before slot `i` gets overwritten by `nums[i + 1]`!",
        comparisonWithBruteForce:
          "Cuts auxiliary memory from `O(N)` down to `O(1)` and performs half as many memory writes.",
      },
      visual: {
        title: "In-Place Left Shift Trace on nums = [1, 2, 3, 4, 5]",
        caption: "Only first = nums[0] = 1 needs temporary storage; left-to-right shift overwrites safely.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "2", address: "<- nums[1]", highlight: "accent" },
            { index: "1", value: "3", address: "<- nums[2]", highlight: "accent" },
            { index: "2", value: "4", address: "<- nums[3]", highlight: "accent" },
            { index: "3", value: "5", address: "<- nums[4]", highlight: "accent" },
            { index: "4", value: "1", address: "<- first=1", highlight: "success" },
          ],
          pointers: [
            { label: "save first=1", cellIndex: 0, color: "warn" },
            { label: "place at n-1", cellIndex: 4, color: "success" },
          ],
          bracket: { from: 0, to: 4, label: "1-pass in-place left shift -> O(1) space" },
        },
        components: [
          { label: "Scalar first = nums[0]", desc: "Preserves index 0 in a CPU register while shifting." },
          { label: "Forward Shift i=1..n-1", desc: "Writes nums[i-1] = nums[i] safely before nums[i] is overwritten." },
        ],
        walkthroughSteps: [
          "Save first = nums[0] = 1.",
          "Loop i = 1..4: nums[0]=2, nums[1]=3, nums[2]=4, nums[3]=5.",
          "Set nums[4] = first = 1, leaving [2, 3, 4, 5, 1] in O(1) space.",
        ],
      },
      algorithm: {
        steps: [
          "If `nums.length <= 1`, return.",
          "Save `first = nums[0]`.",
          "Iterate `i` from `1` to `n - 1` and assign `nums[i - 1] = nums[i]`.",
          "Assign `nums[n - 1] = first`.",
        ],
        pseudocode: `function rotateArrayByOne(nums):
    n = length(nums)
    if n <= 1: return
    first = nums[0]
    for i = 1 to n - 1:
        nums[i - 1] = nums[i]
    nums[n - 1] = first`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    void rotateArrayByOne(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        if (n <= 1) return;

        // Save the outgoing front element before shifting left
        int first = nums[0];
        for (int i = 1; i < n; ++i) {
            nums[i - 1] = nums[i];
        }
        nums[n - 1] = first;
    }
};`,
        java: `import java.util.*;

class Solution {
    public void rotateArrayByOne(int[] nums) {
        int n = nums.length;
        if (n <= 1) return;

        // Save the outgoing front element before shifting left
        int first = nums[0];
        for (int i = 1; i < n; i++) {
            nums[i - 1] = nums[i];
        }
        nums[n - 1] = first;
    }
}`,
        lineByLineNotes: [
          "Scanning `i` forward (`1 -> n - 1`) is essential for LEFT shift; a RIGHT shift would require scanning backward (`n - 1 -> 1`)!",
          "Takes `O(1)` auxiliary space (`first` and `i`).",
          "For `n = 1`, `if (n <= 1) return;` leaves the single element unchanged.",
        ],
        equivalenceNote:
          "C++ and Java execute identical `first` caching, forward shift loop, and wrap-around assignment.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Shifts `N - 1` elements once in a single linear loop (`O(N)`).",
        spaceExplanation:
          "Uses only one temporary integer `first`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Allocate `temp[n]`, copy shifted values, overwrite `nums`",
          optimized: "Cache `first = nums[0]`, shift `1..n-1` left in place, write `first` at end",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (`2N` writes)",
          optimized: "`O(N)` (`N` writes)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Avoids reasoning about in-place overwrite direction",
          optimized: "Strict `O(1)` in-place space and half as many memory writes",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails strict in-place `O(1)` space constraint",
          optimized: "Only handles rotation by 1; rotating by arbitrary `k` needs reversal algorithm",
        },
      ],
      preferableReason:
        "Saving just `nums[0]` allows a single forward shift pass with `O(1)` extra space and half the array writes.",
      tradeoffNote:
        "Contrast left vs right shift direction: left shift scans forward (`1 -> n - 1`) after saving `nums[0]`; right shift scans backward (`n - 1 -> 1`) after saving `nums[n - 1]`.",
    },
    takeaways: {
      keyConcept:
        "Save the single evicted element `nums[0]`, shift `nums[1..n-1]` one slot left sequentially, and place `nums[0]` at `nums[n - 1]`.",
      algorithmicPattern: "In-Place Cyclic Shift by 1",
      commonMistakes: [
        "Forgetting to save `nums[0]` before overwriting it with `nums[1]`.",
        "Iterating backward (`n - 1` down to `1`) during a left shift—which overwrites the entire array with `nums[n - 1]`!",
      ],
      edgeCases: [
        "Single-element array `[42]` remains `[42]` after rotating left by 1.",
        "Negative and duplicate values (`[-1, 0, 3, 6]`) shift without special handling.",
      ],
      interviewTips: [
        "Notice this is the `k = 1` building block for `Left Rotate Array by K Places`.",
        "Explain why shift direction (left-to-right vs right-to-left) avoids clobbering unread data.",
      ],
      relatedProblemIds: ["left-rotate-array", "move-zeros-to-end", "largest-element"],
    },
  },

  {
    id: "left-rotate-array",
    sequenceNumber: 73,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--fundamentals",
    topicTitle: "Fundamentals",
    title: "Left Rotate Array by K Places",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/left-rotate-array",
      leetcodeUrl: "https://leetcode.com/problems/rotate-array/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/left-rotate-array-by-k-places",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` and a non-negative integer `k`, rotate the array to the left by `k` steps in place. Notice that `k` can be larger than `nums.length`, so rotating by `n` steps brings the array back to its original state.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`) and an integer `k` (`0 <= k <= 10^5`).",
      outputFormat:
        "Modify `nums` in place so every element shifts left by `k` positions cyclically.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "0 <= k <= 10^5",
      ],
      examples: [
        {
          input: "nums = [1, 2, 3, 4, 5, 6], k = 2",
          output: "[3, 4, 5, 6, 1, 2]",
          explanation:
            "Step 1 produces [2, 3, 4, 5, 6, 1]; step 2 produces [3, 4, 5, 6, 1, 2].",
        },
        {
          input: "nums = [3, 4, 1, 5, 3, -5], k = 8",
          output: "[1, 5, 3, -5, 3, 4]",
          explanation:
            "Since length n = 6, rotating by k = 8 is equivalent to rotating by 8 % 6 = 2 steps left.",
        },
      ],
      starterSignatureNote:
        "C++: `void rotateArray(vector<int>& nums, int k)` | Java: `public void rotateArray(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Repeat Single-Step Left Rotation (k % n) Times",
      intuition: {
        thinking:
          "We already know how to rotate an array left by 1 place in `O(1)` space! So why not normalize `k = k % n` and simply call single-step left rotation `k` times?",
        coreIdea:
          "Reduce `k %= n`. Repeat `k` times: cache `first = nums[0]`, shift `nums[1..n-1]` left by 1, and set `nums[n - 1] = first`.",
        whyItWorks:
          "Rotating left by `n` is the identity transformation, so rotating by `k` equals rotating by `k % n`, and applying 1-step left rotation `k % n` times shifts every index cyclically by `k`.",
      },
      visual: {
        title: "Repeated 1-Step Rotation on nums = [1, 2, 3, 4, 5, 6], k = 2",
        caption: "Each of the k = 2 steps performs a full O(N) left shift of all elements.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initial (k % 6 = 2)",
              statusNote: "Start state",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Step 1 (N shifts)",
              statusNote: "Save 1 -> shift [2..6] -> place 1 at end",
              cells: [
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "accent" },
                { label: "4", highlight: "accent" },
                { label: "5", highlight: "accent" },
                { label: "6", highlight: "accent" },
                { label: "1", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Step 2 (N shifts)",
              statusNote: "Save 2 -> shift [3..1] -> place 2 at end",
              cells: [
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "6", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "k %= n Reduction", desc: "Prevents pointless multiples of full n-rotations." },
          { label: "k Nested Shifts", desc: "Moves every element k times individually (O(N * k) total writes)." },
        ],
        walkthroughSteps: [
          "Compute effective steps k = 2 % 6 = 2.",
          "Rotation 1 moves 1 to the end: [2, 3, 4, 5, 6, 1] (6 writes).",
          "Rotation 2 moves 2 to the end: [3, 4, 5, 6, 1, 2] (6 more writes; O(N^2) when k ~ N/2).",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = nums.length`. If `n <= 1`, return.",
          "Normalize `k = k % n`; if `k == 0`, return.",
          "Repeat `k` times: save `first = nums[0]`, shift `nums[i - 1] = nums[i]` for `i = 1..n-1`, and set `nums[n - 1] = first`.",
        ],
        pseudocode: `function rotateArrayBrute(nums, k):
    n = length(nums)
    if n <= 1: return
    k = k mod n
    for step = 1 to k:
        first = nums[0]
        for i = 1 to n - 1:
            nums[i - 1] = nums[i]
        nums[n - 1] = first`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    void rotateArray(vector<int>& nums, int k) {
        int n = static_cast<int>(nums.size());
        if (n <= 1) return;
        k %= n;

        // Repeat single-step left rotation k times
        for (int step = 0; step < k; ++step) {
            int first = nums[0];
            for (int i = 1; i < n; ++i) {
                nums[i - 1] = nums[i];
            }
            nums[n - 1] = first;
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void rotateArray(int[] nums, int k) {
        int n = nums.length;
        if (n <= 1) return;
        k %= n;

        // Repeat single-step left rotation k times
        for (int step = 0; step < k; step++) {
            int first = nums[0];
            for (int i = 1; i < n; i++) {
                nums[i - 1] = nums[i];
            }
            nums[n - 1] = first;
        }
    }
}`,
        lineByLineNotes: [
          "Reducing `k %= n` guarantees `0 <= k < n`, yet when `n = 10^5` and `k = 50000`, `5 * 10^9` shifts still cause TLE.",
          "Uses `O(1)` extra space, trading time for simplicity.",
          "If `k` is a multiple of `n`, `k % n == 0` and the outer loop runs 0 times.",
        ],
        equivalenceNote:
          "C++ and Java perform identical modulo reduction followed by `k` in-place 1-step rotations.",
      },
      complexity: {
        time: "O(N * (k % N)) / O(N^2) worst",
        space: "O(1)",
        timeExplanation:
          "Each of `k % N` iterations shifts `N - 1` elements, reaching `Theta(N^2)` when `k % N ~ N / 2`.",
        spaceExplanation:
          "Rotates in place using only scalar `first` and loop counters.",
      },
    },
    optimized: {
      label: "Three-Reversal Algorithm (In-Place Reversal Trick)",
      intuition: {
        thinking:
          "Treat the array as prefix `A` (size `k % n`) followed by suffix `B`; reversing `A`, reversing `B`, and reversing the entire array yields `BA` in place.",
        bruteForceBottleneck:
          "Shifting element-by-element moves each item `k` times (`O(N * k)`), whereas caching a slice of `k` elements uses `O(k)` extra space.",
        coreIdea:
          "Write the array as two blocks: `A = nums[0..k-1]` and `B = nums[k..n-1]`. Left rotation transforms `AB` into `BA`. Using string/array reversal `rev(X)` where `rev(AB) = rev(B)rev(A)`, simply reverse `A`, reverse `B`, and reverse the whole array: `rev(rev(A) + rev(B)) = BA`!",
        eliminatedWork:
          "Places every element directly into its rotated target via at most 2 swaps—eliminating both the `O(N^2)` repeated shift loop and any `O(k)` temporary array.",
        techniqueUsed: "Three-Step Two-Pointer Reversal (`rev(A)`, `rev(B)`, `rev(AB)`)",
        whyItWorks:
          "Reversing `A` flips its internal order (`rev(A)`), reversing `B` flips `B`'s internal order (`rev(B)`), and reversing the full concatenation `[rev(A)][rev(B)]` swaps the two blocks while restoring each block's internal order back to `B` followed by `A`.",
        comparisonWithBruteForce:
          "Drops worst-case time from `O(N^2)` (`5 * 10^9` ops) to `O(N)` (`~N` swaps total) while keeping `O(1)` auxiliary space!",
      },
      visual: {
        title: "Three-Reversal Left Rotation on nums = [1, 2, 3, 4, 5, 6], k = 2",
        caption: "Block A=[1, 2], Block B=[3, 4, 5, 6]: reverse A, reverse B, reverse all -> BA.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Partition A | B",
              statusNote: "k = 2 % 6 = 2 -> A = [1, 2], B = [3, 4, 5, 6]",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "warn" },
                { label: "4", highlight: "warn" },
                { label: "5", highlight: "warn" },
                { label: "6", highlight: "warn" },
              ],
            },
            {
              stepTitle: "1. Reverse A [0..1]",
              statusNote: "[1, 2] -> [2, 1]",
              cells: [
                { label: "2", highlight: "accent" },
                { label: "1", highlight: "accent" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "dim" },
              ],
            },
            {
              stepTitle: "2. Reverse B [2..5]",
              statusNote: "[3, 4, 5, 6] -> [6, 5, 4, 3]",
              cells: [
                { label: "2", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "6", highlight: "warn" },
                { label: "5", highlight: "warn" },
                { label: "4", highlight: "warn" },
                { label: "3", highlight: "warn" },
              ],
            },
            {
              stepTitle: "3. Reverse All [0..5]",
              statusNote: "rev([2, 1, 6, 5, 4, 3]) -> [3, 4, 5, 6, 1, 2]!",
              cells: [
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "6", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "reverse(0, k-1)", desc: "Flips first k elements (Block A) in place." },
          { label: "reverse(k, n-1)", desc: "Flips remaining n - k elements (Block B) in place." },
          { label: "reverse(0, n-1)", desc: "Restores order of B before A in a single full-array reversal." },
        ],
        walkthroughSteps: [
          "Reduce k = 2 % 6 = 2, splitting into A=[1, 2] and B=[3, 4, 5, 6].",
          "Reverse [0..1] -> [2, 1, 3, 4, 5, 6], then reverse [2..5] -> [2, 1, 6, 5, 4, 3].",
          "Reverse [0..5] -> [3, 4, 5, 6, 1, 2] in O(N) time and O(1) extra space.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `n = nums.length`; if `n <= 1`, return. Set `k = k % n`; if `k == 0`, return.",
          "Helper `reverseRange(nums, l, r)`: while `l < r`, swap `nums[l++]` and `nums[r--]`.",
          "Call `reverseRange(nums, 0, k - 1)`.",
          "Call `reverseRange(nums, k, n - 1)`, then `reverseRange(nums, 0, n - 1)`.",
        ],
        pseudocode: `function rotateArray(nums, k):
    n = length(nums)
    if n <= 1: return
    k = k mod n
    if k == 0: return
    reverseRange(nums, 0, k - 1)
    reverseRange(nums, k, n - 1)
    reverseRange(nums, 0, n - 1)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
    void reverseRange(vector<int>& nums, int left, int right) {
        while (left < right) {
            swap(nums[left++], nums[right--]);
        }
    }

public:
    void rotateArray(vector<int>& nums, int k) {
        int n = static_cast<int>(nums.size());
        if (n <= 1) return;

        // Rotating by n steps is a no-op
        k %= n;
        if (k == 0) return;

        // Transform AB -> BA via rev(rev(A) + rev(B))
        reverseRange(nums, 0, k - 1);
        reverseRange(nums, k, n - 1);
        reverseRange(nums, 0, n - 1);
    }
};`,
        java: `import java.util.*;

class Solution {
    private void reverseRange(int[] nums, int left, int right) {
        while (left < right) {
            int temp = nums[left];
            nums[left] = nums[right];
            nums[right] = temp;
            left++;
            right--;
        }
    }

    public void rotateArray(int[] nums, int k) {
        int n = nums.length;
        if (n <= 1) return;

        // Rotating by n steps is a no-op
        k %= n;
        if (k == 0) return;

        // Transform AB -> BA via rev(rev(A) + rev(B))
        reverseRange(nums, 0, k - 1);
        reverseRange(nums, k, n - 1);
        reverseRange(nums, 0, n - 1);
    }
}`,
        lineByLineNotes: [
          "Computing `k %= n` FIRST prevents out-of-bounds access inside `reverseRange(nums, 0, k - 1)` when `k >= n` (e.g., `k = 8, n = 6`).",
          "Note LeetCode #189 asks for RIGHT rotation by `k` (reverse `[0..n-1]`, `[0..k-1]`, `[k..n-1]`), whereas TUF asks for LEFT rotation by `k` (`[0..k-1]`, `[k..n-1]`, `[0..n-1]`).",
          "Every element participates in at most 2 swaps (`<= N` swaps total), strictly `O(N)` time and `O(1)` space.",
        ],
        equivalenceNote:
          "C++ and Java define identical two-pointer `reverseRange` helpers and invoke the exact same three-reversal sequence.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Reversing `[0..k-1]` (`k/2` swaps), `[k..n-1]` (`(N-k)/2` swaps), and `[0..n-1]` (`N/2` swaps) performs at most `N` swaps total (`O(N)`).",
        spaceExplanation:
          "Only constant two-pointer variables `left`, `right`, `temp` are allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeat single-step left rotation `(k % n)` times",
          optimized: "Three-reversal algorithm: `rev(0..k-1)`, `rev(k..n-1)`, `rev(0..n-1)`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * (k % N))` (`O(N^2)` worst)",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mimics step-by-step rotation definition",
          optimized: "Optimal `O(N)` time AND `O(1)` space; handles `N = 10^5, k = 10^5` effortlessly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out when both `N` and `k % N` are large (`10^5`)",
          optimized: "Requires careful distinction between left-rotate and right-rotate reversal order",
        },
      ],
      preferableReason:
        "The three-reversal algorithm achieves optimal `O(N)` time and `O(1)` space simultaneously, beating both the `O(N^2)` repeated-shift brute force and `O(k)` temporary-slice buffering.",
      tradeoffNote:
        "For RIGHT rotation by `k` (LeetCode 189), you can either reverse the whole array FIRST (`rev(0..n-1)`, `rev(0..k-1)`, `rev(k..n-1)`) or convert right rotation by `k` into left rotation by `n - (k % n)`.",
    },
    takeaways: {
      keyConcept:
        "Left rotation by `k % n` moves prefix `A[0..k-1]` after suffix `B[k..n-1]`, which is accomplished in place by reversing `A`, reversing `B`, and reversing the entire array.",
      algorithmicPattern: "In-Place Array Reversal (`rev(rev(A) + rev(B)) = BA`)",
      commonMistakes: [
        "Forgetting `k %= n` before passing `k - 1` to `reverseRange`, causing index-out-of-bounds crash when `k > n`.",
        "Mixing up left-rotation reversals (`[0..k-1], [k..n-1], [0..n-1]`) with right-rotation reversals (`[0..n-1], [0..k-1], [k..n-1]`).",
      ],
      edgeCases: [
        "`k = 0` or `k` is an exact multiple of `n` (early return leaves `nums` untouched).",
        "`n = 1` with `k = 10^5` (`k % 1 == 0`, returns immediately without error).",
      ],
      interviewTips: [
        "Always check whether the interviewer means LEFT or RIGHT rotation before writing the three reversals!",
        "You can also mention cyclic juggling (`gcd(n, k)` cycles) as an alternative `O(N)` time / `O(1)` space method, though three reversals has simpler cache-friendly code.",
      ],
      relatedProblemIds: ["left-rotate-array-by-one", "move-zeros-to-end", "remove-duplicates-from-sorted-array"],
    },
  },

  {
    id: "move-zeros-to-end",
    sequenceNumber: 74,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--logic-building",
    topicTitle: "Logic Building",
    title: "Move Zeros to End",
    difficulty: "Basic",
    topicTags: ["Arrays"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/move-zeros-to-end",
      leetcodeUrl: "https://leetcode.com/problems/move-zeroes/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/move-zeros-to-the-end-of-an-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, move all occurrences of `0` to the end of the array while preserving the relative order of all non-zero elements. This rearrangement must be performed strictly in place without allocating a copy of the array.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`, `-10^4 <= nums[i] <= 10^4`).",
      outputFormat:
        "Modify `nums` in place so all non-zero elements retain their original relative order followed by all `0`s.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "Must modify the array in place without making an auxiliary copy",
      ],
      examples: [
        {
          input: "nums = [0, 1, 4, 0, 5, 2]",
          output: "[1, 4, 5, 2, 0, 0]",
          explanation:
            "Non-zero values 1, 4, 5, 2 stay in their original relative order at indices 0..3, and both 0s sit at the end.",
        },
        {
          input: "nums = [0, 0, 0, 1, 3, -2]",
          output: "[1, 3, -2, 0, 0, 0]",
          explanation:
            "Negative non-zero values like -2 stay in place relative to 1 and 3 while all three zeros move to indices 3..5.",
        },
      ],
      starterSignatureNote:
        "C++: `void moveZeroes(vector<int>& nums)` | Java: `public void moveZeroes(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Auxiliary Non-Zero Collection Buffer",
      intuition: {
        thinking:
          "Ignoring the in-place space restriction for a moment, the simplest mental model is to gather every non-zero number into a separate list in order, write them back to the front of `nums`, and fill the rest with `0`s.",
        coreIdea:
          "Collect all `nums[i] != 0` into a temporary vector `nonZeros`, copy `nonZeros` into `nums[0..m-1]`, and pad `nums[m..n-1]` with `0`.",
        whyItWorks:
          "Scanning `nums` left-to-right preserves the exact relative order of non-zero elements, and padding the remainder with `0` places all zeros at the back.",
      },
      visual: {
        title: "Auxiliary Buffer Zero-Move on nums = [0, 1, 4, 0, 5, 2]",
        caption: "Extracts non-zeros into extra buffer [1, 4, 5, 2], writes back, and pads trailing zeros.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Input nums",
              statusNote: "Scan for non-zeros",
              cells: [
                { label: "0", highlight: "warn" },
                { label: "1", highlight: "accent" },
                { label: "4", highlight: "accent" },
                { label: "0", highlight: "warn" },
                { label: "5", highlight: "accent" },
                { label: "2", highlight: "accent" },
              ],
            },
            {
              stepTitle: "nonZeros Buffer",
              statusNote: "Allocates extra array of up to N elements: [1, 4, 5, 2]",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "4", highlight: "accent" },
                { label: "5", highlight: "accent" },
                { label: "2", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Write Back & Pad 0s",
              statusNote: "Copy [1, 4, 5, 2] to [0..3], fill [4..5] with 0",
              cells: [
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "0", highlight: "dim" },
                { label: "0", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          { label: "nonZeros[] Buffer", desc: "Requires up to O(N) auxiliary memory when array has few zeros." },
          { label: "Zero-Fill Suffix", desc: "Writes 0 into indices [nonZeros.size() .. n - 1]." },
        ],
        walkthroughSteps: [
          "Pass 1 skips 0s and pushes 1, 4, 5, 2 into nonZeros[].",
          "Pass 2 writes nonZeros[0..3] back to nums[0..3].",
          "Pass 3 fills nums[4..5] with 0, producing [1, 4, 5, 2, 0, 0] at O(N) space cost.",
        ],
      },
      algorithm: {
        steps: [
          "Create an auxiliary array `nonZeros`.",
          "Scan `nums`; push every `x != 0` into `nonZeros`.",
          "Write `nonZeros[0..m-1]` back into `nums[0..m-1]`.",
          "Fill `nums[m..n-1]` with `0`.",
        ],
        pseudocode: `function moveZeroesBrute(nums):
    nonZeros = []
    for x in nums:
        if x != 0:
            nonZeros.add(x)
    m = length(nonZeros)
    for i = 0 to m - 1:
        nums[i] = nonZeros[i]
    for i = m to length(nums) - 1:
        nums[i] = 0`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    void moveZeroes(vector<int>& nums) {
        vector<int> nonZeros;
        nonZeros.reserve(nums.size());
        for (int x : nums) {
            if (x != 0) {
                nonZeros.push_back(x);
            }
        }

        int m = static_cast<int>(nonZeros.size());
        for (int i = 0; i < m; ++i) {
            nums[i] = nonZeros[i];
        }
        for (int i = m; i < static_cast<int>(nums.size()); ++i) {
            nums[i] = 0;
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void moveZeroes(int[] nums) {
        int n = nums.length;
        int[] nonZeros = new int[n];
        int m = 0;
        for (int x : nums) {
            if (x != 0) {
                nonZeros[m++] = x;
            }
        }

        for (int i = 0; i < m; i++) {
            nums[i] = nonZeros[i];
        }
        for (int i = m; i < n; i++) {
            nums[i] = 0;
        }
    }
}`,
        lineByLineNotes: [
          "Allocates `O(N)` auxiliary storage, violating the prompt's strict in-place `O(1)` space requirement.",
          "Performs two full traversals of `nums`.",
          "Handles negative non-zero values properly because the test is `x != 0`, not `x > 0`.",
        ],
        equivalenceNote:
          "C++ and Java collect non-zero elements in order into an auxiliary container and overwrite `nums` in a second pass.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Scans `N` elements to extract non-zeros and writes `N` positions back (`2N = O(N)`).",
        spaceExplanation:
          "Allocates `O(N)` temporary memory for `nonZeros`.",
      },
    },
    optimized: {
      label: "In-Place Two-Pointer Compaction (Slow / Fast Pointers)",
      intuition: {
        thinking:
          "Keep a `writeIdx` pointing to the next non-zero destination slot while `readIdx` scans ahead, swapping every non-zero element left in `O(1)` space.",
        bruteForceBottleneck:
          "Storing non-zeros in a separate array wastes `O(N)` extra memory even though the prefix of `nums` itself can store them!",
        coreIdea:
          "Maintain two pointers: `writeIdx` (slow) points to the next index ready for a non-zero value (so `nums[writeIdx .. readIdx-1]` holds only `0`s), and `readIdx` (fast) scans `0..n-1`. Whenever `nums[readIdx] != 0`, swap `nums[writeIdx]` with `nums[readIdx]` and advance `writeIdx`.",
        eliminatedWork:
          "Eliminates the `O(N)` temporary buffer completely and finishes in a single linear pass (`O(1)` space).",
        techniqueUsed: "Same-Direction Slow/Fast Two-Pointer In-Place Partitioning",
        whyItWorks:
          "Invariant: at step `readIdx`, `nums[0..writeIdx-1]` contains all non-zeros seen so far in original relative order, and `nums[writeIdx..readIdx-1]` contains only `0`s. Swapping a new non-zero at `readIdx` with `nums[writeIdx]` (either itself if no zero was seen yet, or a `0`) preserves both invariants in `O(1)`.",
        comparisonWithBruteForce:
          "Retains `O(N)` runtime while cutting auxiliary space from `O(N)` down to `O(1)` and doing only one pass (skipping self-swaps when `writeIdx == readIdx`).",
      },
      visual: {
        title: "In-Place Slow/Fast Pointer Trace on nums = [0, 1, 4, 0, 5, 2]",
        caption: "writeIdx tracks the earliest zero slot; fast readIdx swaps every non-zero backward in one pass.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "read=0 (val=0)",
              statusNote: "0 skipped -> write=0 stays on 0",
              cells: [
                { label: "0 (w)", highlight: "warn" },
                { label: "1", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "read=1 (val=1)",
              statusNote: "1!=0 -> swap(w=0, r=1) -> write=1",
              cells: [
                { label: "1", highlight: "success" },
                { label: "0 (w)", highlight: "warn" },
                { label: "4", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "read=2 (val=4), read=3 (val=0)",
              statusNote: "swap(1, 2) -> write=2; read=3 is 0 so skip",
              cells: [
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "0 (w)", highlight: "warn" },
                { label: "0", highlight: "warn" },
                { label: "5", highlight: "dim" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "read=4 (5), read=5 (2)",
              statusNote: "swap(2, 4) then swap(3, 5) -> [1, 4, 5, 2, 0, 0]!",
              cells: [
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "0", highlight: "dim" },
                { label: "0", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          { label: "writeIdx (slow)", desc: "Marks the start of the zero block (and next non-zero destination)." },
          { label: "readIdx (fast)", desc: "Inspects every element once from 0 to n - 1." },
        ],
        walkthroughSteps: [
          "read=0 sees 0, leaving writeIdx at 0; read=1 sees 1, swaps with writeIdx=0 -> [1, 0, 4, 0, 5, 2].",
          "read=2 swaps 4 into index 1 (writeIdx=2); read=3 skips 0.",
          "read=4 swaps 5 into index 2 and read=5 swaps 2 into index 3, leaving [1, 4, 5, 2, 0, 0].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `writeIdx = 0`.",
          "Iterate `readIdx` from `0` to `n - 1`.",
          "Whenever `nums[readIdx] != 0`: if `writeIdx != readIdx`, swap `nums[writeIdx]` and `nums[readIdx]`; increment `writeIdx`.",
        ],
        pseudocode: `function moveZeroes(nums):
    writeIdx = 0
    for readIdx = 0 to length(nums) - 1:
        if nums[readIdx] != 0:
            if writeIdx != readIdx:
                swap(nums[writeIdx], nums[readIdx])
            writeIdx = writeIdx + 1`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    void moveZeroes(vector<int>& nums) {
        int writeIdx = 0;
        for (int readIdx = 0; readIdx < static_cast<int>(nums.size()); ++readIdx) {
            if (nums[readIdx] != 0) {
                // Skip self-swap when no zero has been encountered yet
                if (writeIdx != readIdx) {
                    swap(nums[writeIdx], nums[readIdx]);
                }
                ++writeIdx;
            }
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void moveZeroes(int[] nums) {
        int writeIdx = 0;
        for (int readIdx = 0; readIdx < nums.length; readIdx++) {
            if (nums[readIdx] != 0) {
                // Skip self-swap when no zero has been encountered yet
                if (writeIdx != readIdx) {
                    int temp = nums[writeIdx];
                    nums[writeIdx] = nums[readIdx];
                    nums[readIdx] = temp;
                }
                writeIdx++;
            }
        }
    }
}`,
        lineByLineNotes: [
          "Checking `writeIdx != readIdx` avoids unnecessary writes when the array starts with many non-zeros (or has zero `0`s).",
          "Strictly `O(1)` auxiliary space and a single pass through `nums`.",
          "Unlike two opposite-end pointers (which would reverse/scramble non-zero relative order!), same-direction pointers preserve exact relative order.",
        ],
        equivalenceNote:
          "C++ and Java implement identical same-direction `writeIdx`/`readIdx` pointers with conditional swap.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Single pass over `N` elements with at most one `O(1)` swap per non-zero element.",
        spaceExplanation:
          "Uses only two pointer indices (`writeIdx`, `readIdx`) and a temporary swap variable.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Collect non-zeros in auxiliary array, copy back, pad zeros",
          optimized: "In-place same-direction two-pointer (`writeIdx` / `readIdx`) compaction",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (2 passes)",
          optimized: "`O(N)` (1 pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Easy two-step extraction",
          optimized: "Meets strict in-place `O(1)` space requirement, single pass, minimizes writes",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails in-place `O(1)` space constraint",
          optimized: "Performs swaps on each non-zero after the first zero (alternative: overwrite prefix then fill tail zeros for even fewer writes when zeros dominate)",
        },
      ],
      preferableReason:
        "Same-direction two pointers move all zeros to the end in one `O(N)` pass and `O(1)` space while strictly preserving non-zero order.",
      tradeoffNote:
        "If an array is almost all zeros (e.g., 99% zeros), overwriting `nums[writeIdx++] = nums[readIdx]` and zero-filling `nums[writeIdx..n-1]` uses slightly fewer writes (`N` writes vs `3 * nonZeros` writes for swaps); both are `O(N)` time and `O(1)` space, and swap-compaction avoids touching leading non-zeros when `writeIdx == readIdx`.",
    },
    takeaways: {
      keyConcept:
        "Use two same-direction pointers (`writeIdx`, `readIdx`) so `nums[0..writeIdx-1]` holds all seen non-zeros in original order while zeros naturally slide right.",
      algorithmicPattern: "Same-Direction Two-Pointer In-Place Partitioning",
      commonMistakes: [
        "Using opposite-end pointers (`left = 0`, `right = n - 1` swapping non-zeros from the right)—that scrambles the relative order of non-zero elements!",
        "Checking `nums[i] > 0` instead of `nums[i] != 0`, which mishandles negative numbers like `-2`.",
      ],
      edgeCases: [
        "All zeros `[0, 0, 0]` (`writeIdx` stays 0, array unchanged) or no zeros `[1, 2, 3]` (`writeIdx == readIdx`, zero swaps).",
        "Single-element `[0]` or `[5]` returns unchanged in `O(1)`.",
      ],
      interviewTips: [
        "Explain why opposite-end QuickSort-style partitioning fails the relative-order constraint here, motivating same-direction slow/fast pointers.",
        "Mention the `writeIdx != readIdx` guard to avoid redundant self-writes on arrays with no leading zeros.",
      ],
      relatedProblemIds: ["remove-duplicates-from-sorted-array", "left-rotate-array", "union-of-two-sorted-arrays"],
    },
  },

  {
    id: "remove-duplicates-from-sorted-array",
    sequenceNumber: 75,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--logic-building",
    topicTitle: "Logic Building",
    title: "Remove duplicates from sorted array",
    difficulty: "Basic",
    topicTags: ["Arrays"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/remove-duplicates-from-sorted-array",
      leetcodeUrl: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/remove-duplicates-from-a-sorted-array-in-place",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` sorted in non-decreasing order, remove duplicate occurrences in place so each distinct value appears once in the first `k` slots of `nums`, maintaining their original order. Return `k`, the count of unique elements; values beyond index `k - 1` do not matter.",
      inputFormat:
        "A non-decreasing integer array `nums` of length `n` (`1 <= n <= 10^5`, `-10^4 <= nums[i] <= 10^4`).",
      outputFormat:
        "Return integer `k`, with `nums[0..k-1]` modified in place to contain the `k` unique elements in ascending order.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "nums is sorted in non-decreasing order",
      ],
      examples: [
        {
          input: "nums = [0, 0, 3, 3, 5, 6]",
          output: "4 (nums prefix = [0, 3, 5, 6])",
          explanation:
            "There are 4 unique values (0, 3, 5, 6), placed into nums[0..3]; the remaining 2 slots can hold any value.",
        },
        {
          input: "nums = [-2, 2, 4, 4, 4, 4, 5, 5]",
          output: "4 (nums prefix = [-2, 2, 4, 5])",
          explanation:
            "The 4 distinct elements -2, 2, 4, 5 occupy nums[0..3] in sorted order.",
        },
      ],
      starterSignatureNote:
        "C++: `int removeDuplicates(vector<int>& nums)` | Java: `public int removeDuplicates(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Ordered Set Deduplication",
      intuition: {
        thinking:
          "How do we extract unique values in sorted order if we temporarily ignore the sorted property and in-place constraint? Drop every element into an ordered set (`std::set` / `TreeSet`), which automatically deduplicates and keeps sorted order, then copy back into `nums`.",
        coreIdea:
          "Insert every element of `nums` into an ordered balanced-BST set (`set<int>` / `TreeSet<Integer>`), write the `k` elements from the set back into `nums[0..k-1]`, and return `k`.",
        whyItWorks:
          "A balanced binary search tree set stores only unique keys and iterates over them in strictly increasing order, matching the required prefix `nums[0..k-1]`.",
      },
      visual: {
        title: "Ordered Set Deduplication on nums = [0, 0, 3, 3, 5, 6]",
        caption: "Balanced BST inserts each value in O(log N) and writes unique keys back into nums[0..3].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Insert into Set",
              statusNote: "Duplicate 0 and 3 discarded by BST insert (O(N log N))",
              cells: [
                { label: "0", highlight: "accent" },
                { label: "0 (dup)", highlight: "dim" },
                { label: "3", highlight: "accent" },
                { label: "3 (dup)", highlight: "dim" },
                { label: "5", highlight: "accent" },
                { label: "6", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Ordered Set Contents",
              statusNote: "TreeSet = {0, 3, 5, 6} (size k = 4)",
              cells: [
                { label: "0", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "6", highlight: "success" },
              ],
            },
            {
              stepTitle: "Write Prefix Back",
              statusNote: "nums[0..3] = [0, 3, 5, 6], return k = 4",
              cells: [
                { label: "0", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "6", highlight: "success" },
                { label: "_", highlight: "dim" },
                { label: "_", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          { label: "std::set / TreeSet", desc: "Balances and deduplicates keys at O(log N) per insertion." },
          { label: "Overwrite Prefix", desc: "Copies the k unique keys back into nums[0..k-1]." },
        ],
        walkthroughSteps: [
          "Insert all 6 elements into an ordered set, yielding {0, 3, 5, 6}.",
          "Iterate through the set and write values into nums[0], nums[1], nums[2], nums[3].",
          "Return set size k = 4; costs O(N log N) time and O(N) extra memory.",
        ],
      },
      algorithm: {
        steps: [
          "Create an ordered set `seen` (`set<int>` in C++ / `TreeSet<Integer>` in Java).",
          "Insert every element of `nums` into `seen`.",
          "Iterate `idx = 0` over `seen`, writing `nums[idx++] = val`.",
          "Return `idx` (equals `seen.size()`).",
        ],
        pseudocode: `function removeDuplicatesBrute(nums):
    seen = OrderedSet()
    for x in nums:
        seen.insert(x)
    idx = 0
    for val in seen:
        nums[idx] = val
        idx = idx + 1
    return idx`,
      },
      code: {
        cpp: `#include <set>
#include <vector>
using namespace std;

class Solution {
public:
    int removeDuplicates(vector<int>& nums) {
        // Ordered set deduplicates and maintains ascending order
        set<int> uniqueVals(nums.begin(), nums.end());
        int idx = 0;
        for (int val : uniqueVals) {
            nums[idx++] = val;
        }
        return idx;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int removeDuplicates(int[] nums) {
        // TreeSet deduplicates and iterates in sorted order
        Set<Integer> uniqueVals = new TreeSet<>();
        for (int x : nums) {
            uniqueVals.add(x);
        }
        int idx = 0;
        for (int val : uniqueVals) {
            nums[idx++] = val;
        }
        return idx;
    }
}`,
        lineByLineNotes: [
          "Using an ordered set completely ignores the fact that `nums` is ALREADY sorted, paying `O(N log N)` tree overhead and `O(N)` heap nodes.",
          "Fails strict in-place `O(1)` auxiliary space constraints.",
          "Produces the right answer for any input order, sorted or not.",
        ],
        equivalenceNote:
          "C++ `std::set` and Java `TreeSet` are both Red-Black tree sets yielding `O(N log N)` runtime and identical prefix output.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Inserting `N` elements into a Red-Black tree costs `O(N log N)` total, plus `O(N)` to write back.",
        spaceExplanation:
          "Stores up to `N` unique values inside tree nodes (`O(N)` heap space).",
      },
    },
    optimized: {
      label: "In-Place Slow/Fast Two-Pointer Deduplication",
      intuition: {
        thinking:
          "Because `nums` is sorted, duplicate copies sit contiguously—so comparing `nums[fast]` against `nums[slow]` lets us compact unique values in one pass and `O(1)` space.",
        bruteForceBottleneck:
          "A balanced tree set wastes `O(N log N)` time and `O(N)` heap memory because it fails to exploit that `nums` is already sorted (where equal elements are guaranteed to be adjacent!).",
        coreIdea:
          "Because `nums` is sorted, all duplicates of a value sit together. Keep `slow = 0` pointing to the last confirmed unique element. Scan `fast = 1..n-1`; whenever `nums[fast] != nums[slow]`, you found a brand-new unique value—advance `slow++` and write `nums[slow] = nums[fast]`. Return `slow + 1`.",
        eliminatedWork:
          "Eliminates the tree structure, `log N` comparisons, and `O(N)` heap nodes—running in one linear pass (`O(N)`) and `O(1)` space.",
        techniqueUsed: "Same-Direction Two-Pointer In-Place Write Compaction",
        whyItWorks:
          "Since `nums` is non-decreasing, `nums[fast] != nums[slow]` means `nums[fast] > nums[slow]` and therefore `nums[fast]` has never appeared in `nums[0..slow]`. Advancing `slow` and copying `nums[fast]` extends the unique sorted prefix by 1.",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N log N)` to `O(N)` and eliminates `O(N)` tree allocations completely (`O(1)` space).",
      },
      visual: {
        title: "In-Place Slow/Fast Deduplication on nums = [0, 0, 3, 3, 5, 6]",
        caption: "slow marks the tail of the unique prefix; fast discovers the next strictly larger value.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "fast=1 (0 == 0)",
              statusNote: "Duplicate 0 -> skip; slow=0",
              cells: [
                { label: "0 (s)", highlight: "success" },
                { label: "0 (f)", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "dim" },
              ],
            },
            {
              stepTitle: "fast=2 (3 != 0)",
              statusNote: "New unique 3 -> slow=1, nums[1] = 3",
              cells: [
                { label: "0", highlight: "success" },
                { label: "3 (s)", highlight: "success" },
                { label: "3 (f)", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "dim" },
              ],
            },
            {
              stepTitle: "fast=3 (3 == 3), fast=4 (5 != 3)",
              statusNote: "Skip idx 3; slow=2, nums[2] = 5",
              cells: [
                { label: "0", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "5 (s)", highlight: "success" },
                { label: "3", highlight: "dim" },
                { label: "5 (f)", highlight: "dim" },
                { label: "6", highlight: "dim" },
              ],
            },
            {
              stepTitle: "fast=5 (6 != 5)",
              statusNote: "slow=3, nums[3] = 6 -> return slow + 1 = 4!",
              cells: [
                { label: "0", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "6 (s)", highlight: "success" },
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          { label: "slow Pointer", desc: "Always points to the end of the deduplicated prefix [0..slow]." },
          { label: "fast Pointer", desc: "Scans indices 1..n-1 comparing against nums[slow]." },
        ],
        walkthroughSteps: [
          "Start with slow = 0 (nums[0] = 0); fast = 1 sees duplicate 0 and skips.",
          "fast = 2 finds 3 != 0, increments slow to 1 and sets nums[1] = 3; fast = 3 skips duplicate 3.",
          "fast = 4 places 5 at nums[2], fast = 5 places 6 at nums[3], returning slow + 1 = 4.",
        ],
      },
      algorithm: {
        steps: [
          "If `nums` is empty, return `0`.",
          "Initialize `slow = 0`.",
          "Iterate `fast` from `1` to `n - 1`: whenever `nums[fast] != nums[slow]`, increment `slow` and assign `nums[slow] = nums[fast]`.",
          "Return `slow + 1`.",
        ],
        pseudocode: `function removeDuplicates(nums):
    if length(nums) == 0: return 0
    slow = 0
    for fast = 1 to length(nums) - 1:
        if nums[fast] != nums[slow]:
            slow = slow + 1
            nums[slow] = nums[fast]
    return slow + 1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int removeDuplicates(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        if (n == 0) return 0;

        // slow tracks the index of the last unique element kept
        int slow = 0;
        for (int fast = 1; fast < n; ++fast) {
            if (nums[fast] != nums[slow]) {
                ++slow;
                nums[slow] = nums[fast];
            }
        }
        return slow + 1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int removeDuplicates(int[] nums) {
        int n = nums.length;
        if (n == 0) return 0;

        // slow tracks the index of the last unique element kept
        int slow = 0;
        for (int fast = 1; fast < n; fast++) {
            if (nums[fast] != nums[slow]) {
                slow++;
                nums[slow] = nums[fast];
            }
        }
        return slow + 1;
    }
}`,
        lineByLineNotes: [
          "Notice we overwrite `nums[slow] = nums[fast]` directly instead of swapping—we don't care what values remain past index `k - 1`.",
          "Returning `slow + 1` converts the 0-based last unique index into the count of unique elements.",
          "If all elements are distinct, `slow` increments along with `fast` (`O(N)` reads, `O(N)` writes; you can optionally guard `if (slow != fast)` to skip self-writes).",
        ],
        equivalenceNote:
          "C++ and Java share identical `slow`/`fast` index logic and return `slow + 1`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Single pass (`fast` runs `1 .. N - 1`) doing `O(1)` work per element.",
        spaceExplanation:
          "Uses only two scalar pointer indices (`slow` and `fast`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Insert into `set`/`TreeSet` and copy unique values back",
          optimized: "In-place same-direction `slow` / `fast` pointers",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N log N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even if input array were unsorted",
          optimized: "Exploits sorted property for optimal `O(N)` time and `O(1)` space",
        },
        {
          parameter: "Limitations",
          bruteForce: "Ignores sorted input; fails `O(1)` in-place space constraint",
          optimized: "Assumes equal elements are already grouped contiguously (sorted input)",
        },
      ],
      preferableReason:
        "Two-pointer in-place deduplication exploits the sorted array property to achieve optimal `O(N)` time and `O(1)` auxiliary space without any tree allocations.",
      tradeoffNote:
        "This pattern generalizes easily: to allow at most `m` duplicates (`Remove Duplicates from Sorted Array II` where `m = 2`), simply compare `nums[fast] != nums[slow - m]` for `slow >= m`!",
    },
    takeaways: {
      keyConcept:
        "In a sorted array, all duplicates are adjacent—so comparing `nums[fast]` against `nums[slow]` detects every new unique value in one linear scan.",
      algorithmicPattern: "Sorted Two-Pointer In-Place Deduplication",
      commonMistakes: [
        "Returning `slow` instead of `slow + 1` (off-by-one bug).",
        "Using `nums[fast] != nums[fast - 1]` vs `nums[fast] != nums[slow]`—both work if `nums[fast - 1]` wasn't overwritten yet, EXCEPT if you write to `nums[slow]` in place, comparing against `nums[slow]` is immune to any overwrite hazard!",
      ],
      edgeCases: [
        "All elements identical `[7, 7, 7, 7]` -> `slow` stays `0`, returns `1`.",
        "Single element `[42]` -> loop skips, returns `1`.",
      ],
      interviewTips: [
        "Always check against `nums[slow]` rather than `nums[fast - 1]` so your mental model scales directly to 'allow at most 2 duplicates' (`nums[fast] != nums[slow - 2]`).",
        "Clarify that elements past index `k - 1` are intentionally left untouched since only `nums[0..k-1]` is verified.",
      ],
      relatedProblemIds: ["move-zeros-to-end", "union-of-two-sorted-arrays", "intersection-of-two-sorted-arrays"],
    },
  },
  {
    id: "find-missing-number",
    sequenceNumber: 76,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--logic-building",
    topicTitle: "Logic Building",
    title: "Find missing number",
    difficulty: "Basic",
    topicTags: ["Arrays", "Bit Manipulation"],
    patternTags: ["Bitwise XOR"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/find-missing-number",
      leetcodeUrl: "https://leetcode.com/problems/missing-number/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/missing-number-solutions",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` of length `n` containing `n` distinct integers chosen from the range `[0, n]` (inclusive), find and return the single integer in `[0, n]` that is missing from `nums`.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^4`) with distinct values in `0..n`.",
      outputFormat:
        "Return the unique missing integer in `[0, n]`.",
      constraints: [
        "n == nums.length",
        "1 <= n <= 10^4",
        "0 <= nums[i] <= n",
        "All elements of nums are distinct",
      ],
      examples: [
        {
          input: "nums = [0, 2, 3, 1, 4]",
          output: "5",
          explanation:
            "With n = 5, the complete range [0..5] has 6 numbers; 0, 1, 2, 3, 4 are present, leaving 5 missing.",
        },
        {
          input: "nums = [0, 1, 2, 4, 5, 6]",
          output: "3",
          explanation:
            "With n = 6, 3 is the only value in [0..6] absent from nums.",
        },
      ],
      starterSignatureNote:
        "C++: `int missingNumber(vector<int>& nums)` | Java: `public int missingNumber(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Presence Check for Every Value in [0..n]",
      intuition: {
        thinking:
          "We know the answer lies somewhere in `0, 1, 2, ..., n`. The most direct check tests every candidate integer `v = 0..n` one by one by scanning `nums` to see if `v` appears.",
        coreIdea:
          "For each candidate `v` from `0` to `n`, linearly scan `nums[0..n-1]` setting `found = true` on match; return the first `v` for which `found` remains `false`.",
        whyItWorks:
          "Since `nums` contains `n` unique values from `[0..n]`, exactly one candidate `v` in `0..n` will fail to appear.",
      },
      visual: {
        title: "Candidate-by-Candidate Linear Search on nums = [0, 2, 3, 1, 4]",
        caption: "Tests candidate v = 0, 1, 2, 3, 4, 5 individually via a full scan of nums.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "v = 0..2",
              statusNote: "0 found at idx 0, 1 found at idx 3, 2 found at idx 1",
              cells: [
                { label: "v=0: HIT", highlight: "dim" },
                { label: "v=1: HIT", highlight: "dim" },
                { label: "v=2: HIT", highlight: "dim" },
              ],
            },
            {
              stepTitle: "v = 3..4",
              statusNote: "3 found at idx 2, 4 found at idx 4",
              cells: [
                { label: "v=3: HIT", highlight: "dim" },
                { label: "v=4: HIT", highlight: "dim" },
              ],
            },
            {
              stepTitle: "v = 5",
              statusNote: "Scans all 5 elements -> found = false -> return 5!",
              cells: [
                { label: "v=5: MISSING!", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Candidate Loop v=0..n", desc: "Enumerates every integer in the expected range [0..n]." },
          { label: "Inner Linear Probe", desc: "Scans up to N elements per candidate, costing O(N^2) overall." },
        ],
        walkthroughSteps: [
          "Test v = 0, 1, 2, 3, 4; each scans nums until locating a match.",
          "Test v = 5; inner loop finishes all 5 comparisons with found = false.",
          "Return 5 after O(N^2) total comparisons.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = nums.length`.",
          "For `v = 0` to `n`: set `found = false`, scan every `x` in `nums`, and if `x == v`, set `found = true` and break.",
          "If `!found`, return `v`.",
          "Fallback return `-1` (unreachable under constraints).",
        ],
        pseudocode: `function missingNumberBrute(nums):
    n = length(nums)
    for v = 0 to n:
        found = false
        for x in nums:
            if x == v:
                found = true
                break
        if not found:
            return v
    return -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int missingNumber(vector<int>& nums) {
        int n = static_cast<int>(nums.size());

        // Test every candidate value in [0..n] with a linear scan
        for (int v = 0; v <= n; ++v) {
            bool found = false;
            for (int x : nums) {
                if (x == v) {
                    found = true;
                    break;
                }
            }
            if (!found) {
                return v;
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int missingNumber(int[] nums) {
        int n = nums.length;

        // Test every candidate value in [0..n] with a linear scan
        for (int v = 0; v <= n; v++) {
            boolean found = false;
            for (int x : nums) {
                if (x == v) {
                    found = true;
                    break;
                }
            }
            if (!found) {
                return v;
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "The outer loop runs `v` up to `n` inclusive (`v <= n`), since `n` itself can be the missing number.",
          "Using `break` avoids checking the rest of `nums` once `v` is found, yet worst-case work remains `Theta(N^2)`.",
          "Uses `O(1)` extra space without modifying `nums`.",
        ],
        equivalenceNote:
          "C++ and Java execute identical `0..n` candidate probes with inner linear search.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Checking `N + 1` candidates with up to `N` comparisons each takes `Theta(N^2)` in the worst case.",
        spaceExplanation:
          "Uses only scalar loop variables and boolean `found`.",
      },
    },
    optimized: {
      label: "Bitwise XOR Cancellation",
      intuition: {
        thinking:
          "Exploit `a ^ a = 0`: XORing every integer in `0..n` together with every value in `nums` cancels all `n` present elements, leaving only the missing value.",
        bruteForceBottleneck:
          "Probing every value `0..n` individually repeats `O(N)` scans `N + 1` times (`O(N^2)`), while hashing `seen[n+1]` costs `O(N)` extra space.",
        coreIdea:
          "Remember two XOR identities: `a ^ a = 0` and `a ^ 0 = a`, and XOR is commutative & associative! XOR together EVERY number in `[0..n]` AND every element in `nums`. Every present value appears twice (once from index range `[0..n]`, once from `nums`) and cancels to `0`, leaving ONLY the missing number!",
        eliminatedWork:
          "Eliminates the nested `O(N)` lookup loop and any `O(N)` visited array—solving the problem in a single pass (`O(N)` time, `O(1)` space) with zero overflow risk.",
        techniqueUsed: "Bitwise XOR Self-Inverse Cancellation",
        whyItWorks:
          "Because `nums` has `n` distinct items from `{0, 1, ..., n}` with one missing value `m`, `XOR(0..n) ^ XOR(nums) = m ^ (all present values XORed twice) = m ^ 0 = m`.",
        comparisonWithBruteForce:
          "Drops time from `O(N^2)` (`10^8` ops for `N = 10^4`) down to a single `O(N)` pass (`10^4` ops) while preserving `O(1)` space and preventing integer overflow unlike Gauss's sum formula.",
      },
      visual: {
        title: "Bitwise XOR Cancellation on nums = [0, 2, 3, 1, 4] (n = 5)",
        caption: "Initialize xorVal = 5; fold in i ^ nums[i] for i = 0..4 so matching pairs cancel to 0.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "0", address: "5 ^ (0^0) = 5", highlight: "dim" },
            { index: "1", value: "2", address: "5 ^ (1^2) = 6", highlight: "accent" },
            { index: "2", value: "3", address: "6 ^ (2^3) = 7", highlight: "accent" },
            { index: "3", value: "1", address: "7 ^ (3^1) = 5", highlight: "warn" },
            { index: "4", value: "4", address: "5 ^ (4^4) = 5", highlight: "success" },
          ],
          pointers: [{ label: "final xorVal = 5", cellIndex: 4, color: "success" }],
          bracket: { from: 0, to: 4, label: "All pairs {0,1,2,3,4} cancel -> 5 remains!" },
        },
        components: [
          { label: "xorVal = n", desc: "Seeds the n-th index value before iterating i = 0..n-1." },
          { label: "i ^ nums[i]", desc: "Combines range value i and array element nums[i] in one pass." },
        ],
        walkthroughSteps: [
          "Start with xorVal = n = 5.",
          "Step through i = 0..4 updating xorVal ^= i ^ nums[i]: 0s, 1s, 2s, 3s, and 4s each appear twice and cancel.",
          "Only 5 has no partner in nums, so xorVal finishes at 5.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `xorVal = n` (covering value `n` from `[0..n]`).",
          "Iterate `i` from `0` to `n - 1`: update `xorVal ^= i ^ nums[i]`.",
          "Return `xorVal`.",
        ],
        pseudocode: `function missingNumber(nums):
    n = length(nums)
    xorVal = n
    for i = 0 to n - 1:
        xorVal = xorVal XOR i XOR nums[i]
    return xorVal`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int missingNumber(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int xorVal = n;

        // Every value in [0..n] except the missing one cancels out via a ^ a = 0
        for (int i = 0; i < n; ++i) {
            xorVal ^= i ^ nums[i];
        }
        return xorVal;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int missingNumber(int[] nums) {
        int n = nums.length;
        int xorVal = n;

        // Every value in [0..n] except the missing one cancels out via a ^ a = 0
        for (int i = 0; i < n; i++) {
            xorVal ^= i ^ nums[i];
        }
        return xorVal;
    }
}`,
        lineByLineNotes: [
          "Seeding `xorVal = n` ensures all `n + 1` numbers `{0, 1, ..., n}` are included even though indices only cover `0 .. n - 1`.",
          "Unlike Gauss sum (`n * (n + 1) / 2 - sum`), bitwise XOR NEVER overflows 32-bit signed integers even if `n` were `10^9`!",
          "Runs in strictly one pass with zero array modifications.",
        ],
        equivalenceNote:
          "C++ and Java execute identical `xorVal ^= i ^ nums[i]` accumulation across `0..n-1`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Performs one pass of `N` iterations with two constant-time XOR instructions per iteration.",
        spaceExplanation:
          "Uses only scalar integers `n`, `i`, and `xorVal`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear scan of `nums` for each candidate `v` in `0..n`",
          optimized: "Single-pass bitwise XOR cancellation over `[0..n]` and `nums`",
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
          bruteForce: "Direct brute-force presence check",
          optimized: "Optimal `O(N)` time, `O(1)` space, 1 pass, zero integer-overflow risk",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic `O(N^2)` runtime",
          optimized: "Assumes distinct values in `[0..n]` with exactly one missing (would not isolate two missing numbers without bit-splitting)",
        },
      ],
      preferableReason:
        "Bitwise XOR solves Missing Number in a single `O(N)` pass and `O(1)` space while completely avoiding the 32-bit overflow trap of the `n * (n + 1) / 2` sum formula.",
      tradeoffNote:
        "Both XOR and Gauss's Sum Formula achieve `O(N)` time and `O(1)` space, yet interviewers prefer XOR because `n * (n + 1)` overflows 32-bit `int` for `n >= 65536` unless cast to `long` / `long long`.",
    },
    takeaways: {
      keyConcept:
        "XORing all indices `0..n` with all elements of `nums` cancels every paired value (`x ^ x = 0`), leaving only the unpaired missing integer.",
      algorithmicPattern: "Bitwise XOR Cancellation",
      commonMistakes: [
        "Forgetting to include `n` in the XOR (`xorVal = 0` instead of `xorVal = n`), which drops `n` from the expected range `[0..n]`.",
        "Using `n * (n + 1) / 2` in 32-bit `int` when `n >= 10^5` without casting to 64-bit `long long` / `long`.",
      ],
      edgeCases: [
        "Missing `0` (e.g. `nums = [1, 2, 3]`) -> returns `0`; missing `n` (e.g. `nums = [0, 1, 2]`) -> returns `3`.",
        "Single-element arrays `[0]` -> returns `1`, `[1]` -> returns `0`.",
      ],
      interviewTips: [
        "Explicitly compare XOR against Sum Formula (`n*(n+1)/2`) and point out overflow immunity as XOR's practical edge.",
        "Mention the natural follow-up: if TWO numbers are missing (`Find Repeating and Missing Number`), split on the rightmost set bit of `xorAll`.",
      ],
      relatedProblemIds: ["remove-duplicates-from-sorted-array", "linear-search", "majority-element-i"],
    },
  },

  {
    id: "union-of-two-sorted-arrays",
    sequenceNumber: 77,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--logic-building",
    topicTitle: "Logic Building",
    title: "Union of two sorted arrays",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/union-of-two-sorted-arrays",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/union-of-two-sorted-arrays",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given two non-decreasing sorted integer arrays `nums1` and `nums2`, return a sorted array in ascending order containing the set union of both arrays. Every distinct value present in `nums1`, `nums2`, or both must appear exactly once in the result.",
      inputFormat:
        "Two sorted integer arrays `nums1` and `nums2` of lengths `n` and `m` (`1 <= n, m <= 1000`).",
      outputFormat:
        "Return an ascending array of distinct integers representing `nums1 U nums2`.",
      constraints: [
        "1 <= nums1.length, nums2.length <= 10^3",
        "-10^4 <= nums1[i], nums2[i] <= 10^4",
        "Both nums1 and nums2 are sorted in non-decreasing order",
      ],
      examples: [
        {
          input: "nums1 = [1, 2, 3, 4, 5], nums2 = [1, 2, 7]",
          output: "[1, 2, 3, 4, 5, 7]",
          explanation:
            "Common values 1 and 2 appear once, followed by 3, 4, 5 from nums1 and 7 from nums2 in sorted order.",
        },
        {
          input: "nums1 = [3, 4, 6, 7, 9, 9], nums2 = [1, 5, 7, 8, 8]",
          output: "[1, 3, 4, 5, 6, 7, 8, 9]",
          explanation:
            "Duplicates inside each array (9, 8) and across arrays (7) are deduplicated cleanly in ascending order.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> unionArray(vector<int>& nums1, vector<int>& nums2)` | Java: `public int[] unionArray(int[] nums1, int[] nums2)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Ordered Set Union (Tree Set Merge)",
      intuition: {
        thinking:
          "How can we get sorted distinct elements from two arrays without caring about two-pointer edge cases? Throw every element of both arrays into an ordered balanced-BST set (`std::set` / `TreeSet`) and read the set out into the output array.",
        coreIdea:
          "Insert all elements from `nums1` and `nums2` into an ordered set, which automatically removes duplicates and keeps keys sorted, then convert the set into the output array.",
        whyItWorks:
          "A balanced BST set implements the exact mathematical set union in sorted iteration order.",
      },
      visual: {
        title: "Ordered Set Union on nums1 = [1, 2, 3, 4, 5], nums2 = [1, 2, 7]",
        caption: "Inserts all 8 elements into balanced BST at O(log(N+M)) per insert, discarding duplicate 1 and 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Insert nums1",
              statusNote: "set = {1, 2, 3, 4, 5}",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "accent" },
                { label: "4", highlight: "accent" },
                { label: "5", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Insert nums2 = [1, 2, 7]",
              statusNote: "1 & 2 collide as duplicates; 7 added -> {1, 2, 3, 4, 5, 7}",
              cells: [
                { label: "1 (dup)", highlight: "dim" },
                { label: "2 (dup)", highlight: "dim" },
                { label: "7 (new)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Copy Set to Result",
              statusNote: "Output = [1, 2, 3, 4, 5, 7]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "std::set / TreeSet", desc: "Performs O(log K) balanced tree lookup/insert for each input element." },
          { label: "Result Export", desc: "Copies sorted unique elements out into vector/int[]." },
        ],
        walkthroughSteps: [
          "Insert [1, 2, 3, 4, 5] into the ordered set.",
          "Insert [1, 2, 7]; 1 and 2 are deduplicated while 7 inserts cleanly.",
          "Dump the set into result [1, 2, 3, 4, 5, 7] in O((N + M) log(N + M)) time.",
        ],
      },
      algorithm: {
        steps: [
          "Create an ordered set `st` (`set<int>` / `TreeSet<Integer>`).",
          "Insert every element of `nums1` and `nums2` into `st`.",
          "Allocate output array of size `st.size()` and copy all elements from `st` in order.",
          "Return the output array.",
        ],
        pseudocode: `function unionArrayBrute(nums1, nums2):
    st = OrderedSet()
    for x in nums1: st.insert(x)
    for y in nums2: st.insert(y)
    return array(st)`,
      },
      code: {
        cpp: `#include <set>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> unionArray(vector<int>& nums1, vector<int>& nums2) {
        // Ordered set deduplicates and sorts, ignoring that inputs are already sorted
        set<int> unionSet;
        for (int x : nums1) unionSet.insert(x);
        for (int y : nums2) unionSet.insert(y);
        return vector<int>(unionSet.begin(), unionSet.end());
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] unionArray(int[] nums1, int[] nums2) {
        // TreeSet deduplicates and maintains sorted order
        Set<Integer> unionSet = new TreeSet<>();
        for (int x : nums1) unionSet.add(x);
        for (int y : nums2) unionSet.add(y);

        int[] result = new int[unionSet.size()];
        int idx = 0;
        for (int val : unionSet) {
            result[idx++] = val;
        }
        return result;
    }
}`,
        lineByLineNotes: [
          "Throws away the given sorted property, paying `O((N + M) log(N + M))` tree comparisons and `O(N + M)` tree-node heap allocations.",
          "Even if `nums1` and `nums2` had `10^5` elements, two-pointer merge would dominate in speed and memory.",
          "Cleanly deduplicates repeated elements inside either input array.",
        ],
        equivalenceNote:
          "C++ `std::set` and Java `TreeSet` both construct a Red-Black tree of unique sorted keys before converting to `vector<int>` / `int[]`.",
      },
      complexity: {
        time: "O((N + M) log(N + M))",
        space: "O(N + M)",
        timeExplanation:
          "Inserting `N + M` items into a balanced BST of up to `N + M` unique elements costs `O((N + M) log(N + M))`.",
        spaceExplanation:
          "Tree nodes require `O(N + M)` auxiliary memory in addition to the output array.",
      },
    },
    optimized: {
      label: "Sorted Two-Pointer Merge with Tail Deduplication",
      intuition: {
        thinking:
          "Because both inputs are sorted, merge them like Merge Sort with two pointers `i` and `j`, only appending a value if it differs from the last value already placed in `res`.",
        bruteForceBottleneck:
          "Using a Red-Black tree set ignores that both arrays are already sorted, paying an extra `log(N + M)` factor and `O(N + M)` extra node memory.",
        coreIdea:
          "Run a standard Merge-Sort-style two-pointer scan (`i` on `nums1`, `j` on `nums2`), always picking the smaller candidate `val`. Before appending `val` to `result`, simply check `result.empty() || result.back() != val`! After one array finishes, drain the other array with the exact same tail check.",
        eliminatedWork:
          "Eliminates the tree structure and `log(N + M)` overhead—running in optimal linear `O(N + M)` time and `O(1)` extra space (excluding the required output array).",
        techniqueUsed: "Sorted Two-Pointer Merge + Last-Appended Duplicate Guard",
        whyItWorks:
          "Because we process elements from `nums1` and `nums2` in non-decreasing order, all occurrences of any value `val` arrive consecutively. Thus checking ONLY `result.back() != val` is sufficient to guarantee global uniqueness!",
        comparisonWithBruteForce:
          "Improves runtime from `O((N + M) log(N + M))` to `O(N + M)` and eliminates `O(N + M)` intermediate tree storage.",
      },
      visual: {
        title: "Two-Pointer Sorted Union on nums1 = [1, 2, 3, 4, 5], nums2 = [1, 2, 7]",
        caption: "Picks smaller head between i and j and appends only if != result.back().",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i=0 (1) vs j=0 (1)",
              statusNote: "1 <= 1 -> append 1 -> i=1; then 2<=1 no, j=0 (1) == back(1) skip -> j=1",
              cells: [
                { label: "1", highlight: "success" },
              ],
            },
            {
              stepTitle: "i=1 (2) vs j=1 (2)",
              statusNote: "2 <= 2 -> append 2 -> i=2; j=1 (2) == back(2) skip -> j=2",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
              ],
            },
            {
              stepTitle: "i=2..4 (3, 4, 5) vs j=2 (7)",
              statusNote: "3<7, 4<7, 5<7 -> append 3, 4, 5 -> i reaches end (5)",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "3", highlight: "accent" },
                { label: "4", highlight: "accent" },
                { label: "5", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Drain nums2 (j=2 -> 7)",
              statusNote: "7 != back(5) -> append 7 -> [1, 2, 3, 4, 5, 7]!",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          { label: "Pointers i, j", desc: "Advance monotonically through nums1 and nums2 in one pass." },
          { label: "Tail Guard (back != val)", desc: "Prevents intra-array and cross-array duplicates in O(1)." },
        ],
        walkthroughSteps: [
          "Start i=0, j=0: pick 1 from nums1 -> result=[1]; next j=0 (1) equals result.back(), so skip it.",
          "Pick 2 from nums1 -> result=[1, 2]; skip duplicate 2 in nums2.",
          "Append 3, 4, 5 while nums1[i] < nums2[j]=7; finally drain 7 from nums2 -> [1, 2, 3, 4, 5, 7].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `i = 0`, `j = 0`, and dynamic list `res`.",
          "Helper `appendUnique(res, val)`: if `res` is empty or `res.back() != val`, append `val`.",
          "While `i < n1 && j < n2`: if `nums1[i] <= nums2[j]`, call `appendUnique(res, nums1[i++])`; else call `appendUnique(res, nums2[j++])`.",
          "While `i < n1`, `appendUnique(res, nums1[i++])`; while `j < n2`, `appendUnique(res, nums2[j++])`. Return `res`.",
        ],
        pseudocode: `function unionArray(nums1, nums2):
    i = 0, j = 0
    res = []
    while i < len(nums1) and j < len(nums2):
        if nums1[i] <= nums2[j]:
            if res is empty or res.back() != nums1[i]:
                res.add(nums1[i])
            i = i + 1
        else:
            if res is empty or res.back() != nums2[j]:
                res.add(nums2[j])
            j = j + 1
    while i < len(nums1):
        if res is empty or res.back() != nums1[i]: res.add(nums1[i])
        i = i + 1
    while j < len(nums2):
        if res is empty or res.back() != nums2[j]: res.add(nums2[j])
        j = j + 1
    return res`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
    void appendIfUnique(vector<int>& res, int val) {
        if (res.empty() || res.back() != val) {
            res.push_back(val);
        }
    }

public:
    vector<int> unionArray(vector<int>& nums1, vector<int>& nums2) {
        int n1 = static_cast<int>(nums1.size());
        int n2 = static_cast<int>(nums2.size());
        int i = 0, j = 0;
        vector<int> res;
        res.reserve(n1 + n2);

        while (i < n1 && j < n2) {
            if (nums1[i] <= nums2[j]) {
                appendIfUnique(res, nums1[i++]);
            } else {
                appendIfUnique(res, nums2[j++]);
            }
        }
        // Drain remaining suffix from whichever array is unfinished
        while (i < n1) appendIfUnique(res, nums1[i++]);
        while (j < n2) appendIfUnique(res, nums2[j++]);

        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void appendIfUnique(List<Integer> res, int val) {
        if (res.isEmpty() || res.get(res.size() - 1) != val) {
            res.add(val);
        }
    }

    public int[] unionArray(int[] nums1, int[] nums2) {
        int n1 = nums1.length;
        int n2 = nums2.length;
        int i = 0, j = 0;
        List<Integer> res = new ArrayList<>();

        while (i < n1 && j < n2) {
            if (nums1[i] <= nums2[j]) {
                appendIfUnique(res, nums1[i++]);
            } else {
                appendIfUnique(res, nums2[j++]);
            }
        }
        // Drain remaining suffix from whichever array is unfinished
        while (i < n1) appendIfUnique(res, nums1[i++]);
        while (j < n2) appendIfUnique(res, nums2[j++]);

        int[] ans = new int[res.size()];
        for (int k = 0; k < res.size(); k++) {
            ans[k] = res.get(k);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Extracting `appendIfUnique` handles BOTH intra-array duplicates (like `[3, 4, 4, 4]`) and cross-array duplicates cleanly in one check.",
          "Note `while (i < n1)` and `while (j < n2)` MUST also use `appendIfUnique`—forgetting deduplication in the drain loops would leak duplicates from a tail like `[7, 7, 8, 8]`!",
          "In Java, converting `List<Integer>` to `int[]` matches the exact `public int[] unionArray` return signature.",
        ],
        equivalenceNote:
          "C++ and Java execute identical two-pointer merge loops with `appendIfUnique` guarding every push.",
      },
      complexity: {
        time: "O(N + M)",
        space: "O(1) auxiliary (O(N + M) for output)",
        timeExplanation:
          "Each pointer `i` and `j` advances monotonically at most `N` and `M` times respectively (`O(N + M)` total).",
        spaceExplanation:
          "Requires `O(1)` working variables (`i`, `j`) beyond the output array of size up to `N + M`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Ordered tree set (`std::set` / `TreeSet`) inserting both arrays",
          optimized: "Sorted two-pointer merge with `res.back() != val` tail guard",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O((N + M) log(N + M))`",
          optimized: "`O(N + M)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N + M)` extra tree + output",
          optimized: "`O(1)` auxiliary (`O(N + M)` output only)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Handles unsorted inputs too without preprocessing",
          optimized: "Asymptotically optimal linear time and minimal memory overhead",
        },
        {
          parameter: "Limitations",
          bruteForce: "Extra `log(N + M)` factor and heavy heap tree-node allocation",
          optimized: "Relies strictly on both arrays being pre-sorted in non-decreasing order",
        },
      ],
      preferableReason:
        "Two-pointer merge exploits the sorted order of both arrays to achieve optimal `O(N + M)` linear time and eliminates intermediate tree nodes.",
      tradeoffNote:
        "Always check whether duplicates can exist inside a single input array (`[3, 4, 4, 4]`); checking `res.back() != val` in BOTH the merge loop AND the trailing drain loops guarantees no duplicate ever slips through.",
    },
    takeaways: {
      keyConcept:
        "Merge two sorted arrays with two pointers in non-decreasing order and guard every push with `res.empty() || res.back() != val`.",
      algorithmicPattern: "Sorted Two-Pointer Merge + Tail Deduplication",
      commonMistakes: [
        "Deduplicating inside the main `while (i < n1 && j < n2)` loop but forgetting to deduplicate in the leftover drain loops (`while (i < n1)` / `while (j < n2)`).",
        "Using `nums1[i] < nums2[j]` vs `<=` and forgetting to advance the pointer when equal.",
      ],
      edgeCases: [
        "Duplicates at the tail of one array after the other finishes (e.g., `[3, 4, 4, 4]` and `[6, 7, 7]`).",
        "Identical arrays `[1, 1, 1]` and `[1, 1]` -> returns `[1]`; disjoint arrays -> returns all distinct items merged.",
      ],
      interviewTips: [
        "Point out that `O(N + M)` space for the returned union array is unavoidable as output space, while extra auxiliary working space is `O(1)` in C++ (or `ArrayList` staging in Java).",
        "Compare directly with Intersection of Two Sorted Arrays (where common elements appear `min(x, y)` times instead of deduplicating).",
      ],
      relatedProblemIds: ["intersection-of-two-sorted-arrays", "remove-duplicates-from-sorted-array", "move-zeros-to-end"],
    },
  },

  {
    id: "intersection-of-two-sorted-arrays",
    sequenceNumber: 78,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--logic-building",
    topicTitle: "Logic Building",
    title: "Intersection of two sorted arrays",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/intersection-of-two-sorted-arrays",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/intersection-of-two-arrays",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two non-decreasing sorted integer arrays `nums1` and `nums2`, return their multiset intersection in sorted order. If an element appears `x` times in `nums1` and `y` times in `nums2`, it must appear `min(x, y)` times in the output array.",
      inputFormat:
        "Two sorted integer arrays `nums1` and `nums2` of lengths `n1` and `n2` (`1 <= n1, n2 <= 1000`).",
      outputFormat:
        "Return a sorted integer array containing each shared element `min(freq1, freq2)` times.",
      constraints: [
        "1 <= nums1.length, nums2.length <= 10^3",
        "-10^4 <= nums1[i], nums2[i] <= 10^4",
        "Both nums1 and nums2 are sorted in non-decreasing order",
      ],
      examples: [
        {
          input: "nums1 = [1, 2, 2, 3, 5], nums2 = [1, 2, 7]",
          output: "[1, 2]",
          explanation:
            "1 appears once in both arrays; 2 appears twice in nums1 and once in nums2, so min(2, 1) = 1 occurrence of 2 is included.",
        },
        {
          input: "nums1 = [1, 2, 2, 3, 3, 3], nums2 = [2, 3, 3, 4, 5, 7]",
          output: "[2, 3, 3]",
          explanation:
            "2 occurs min(2, 1) = 1 time and 3 occurs min(3, 2) = 2 times across both arrays.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> intersectionArray(vector<int>& nums1, vector<int>& nums2)` | Java: `public int[] intersectionArray(int[] nums1, int[] nums2)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Nested Loop Matching with Visited Tracking on nums2",
      intuition: {
        thinking:
          "To pair up each element `nums1[i]` with at most one matching copy in `nums2`, loop over every `nums1[i]` and search `nums2` for the first unused match, marking that `nums2[j]` slot as consumed.",
        coreIdea:
          "Maintain a boolean `visited` array of size `n2`. For each `nums1[i]`, scan `nums2[0..n2-1]`: if `nums1[i] == nums2[j]` and `!visited[j]`, mark `visited[j] = true`, append `nums1[i]`, and break; if `nums2[j] > nums1[i]`, break early because `nums2` is sorted.",
        whyItWorks:
          "Each occurrence in `nums2` can be paired at most once via `visited[j]`, so an element occurring `x` times in `nums1` and `y` times in `nums2` pairs `min(x, y)` times in sorted order of `nums1`.",
      },
      visual: {
        title: "Nested Loop + Visited Array on nums1 = [1, 2, 2, 3, 5], nums2 = [1, 2, 7]",
        caption: "Marks matched indices in visited[] so the second 2 in nums1 cannot reuse nums2[1].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i=0 (val=1)",
              statusNote: "Matches j=0 (1) -> visited[0]=T -> ans=[1]",
              cells: [
                { label: "1 (T)", highlight: "success" },
                { label: "2 (F)", highlight: "dim" },
                { label: "7 (F)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i=1 (val=2)",
              statusNote: "Matches j=1 (2) -> visited[1]=T -> ans=[1, 2]",
              cells: [
                { label: "1 (T)", highlight: "dim" },
                { label: "2 (T)", highlight: "success" },
                { label: "7 (F)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i=2 (val=2 again)",
              statusNote: "j=1 already visited! j=2 (7>2) breaks -> no match",
              cells: [
                { label: "1 (T)", highlight: "dim" },
                { label: "2 (T used)", highlight: "warn" },
                { label: "7 (>2)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i=3 (3), i=4 (5)",
              statusNote: "Scans nums2 each time; 7 > 3 and 7 > 5 -> final [1, 2]",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "visited[n2] Array", desc: "Prevents matching the same copy in nums2 twice." },
          { label: "Repeated Scan of nums2", desc: "Restarts j from 0 for every i, causing O(N1 * N2) work." },
        ],
        walkthroughSteps: [
          "i=0 matches nums2[0]=1 and sets visited[0]=true; i=1 matches nums2[1]=2 and sets visited[1]=true.",
          "i=2 (second 2) scans past visited[1]=true and exits at 7 > 2 without appending.",
          "i=3 and i=4 restart scanning from j=0, yielding final output [1, 2] in O(N1 * N2) time.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize boolean `visited[n2]` to `false` and empty list `ans`.",
          "For each `i = 0 .. n1 - 1`: loop `j = 0 .. n2 - 1`.",
          "If `nums1[i] == nums2[j] && !visited[j]`, mark `visited[j] = true`, push `nums1[i]` to `ans`, and break.",
          "Else if `nums2[j] > nums1[i]`, break. Return `ans`.",
        ],
        pseudocode: `function intersectionArrayBrute(nums1, nums2):
    visited = array of size len(nums2) filled with false
    ans = []
    for i = 0 to len(nums1) - 1:
        for j = 0 to len(nums2) - 1:
            if nums1[i] == nums2[j] and not visited[j]:
                visited[j] = true
                ans.add(nums1[i])
                break
            if nums2[j] > nums1[i]:
                break
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> intersectionArray(vector<int>& nums1, vector<int>& nums2) {
        int n2 = static_cast<int>(nums2.size());
        vector<bool> visited(n2, false);
        vector<int> ans;

        for (int x : nums1) {
            for (int j = 0; j < n2; ++j) {
                if (x == nums2[j] && !visited[j]) {
                    visited[j] = true;
                    ans.push_back(x);
                    break;
                }
                if (nums2[j] > x) {
                    break;
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] intersectionArray(int[] nums1, int[] nums2) {
        int n2 = nums2.length;
        boolean[] visited = new boolean[n2];
        List<Integer> ans = new ArrayList<>();

        for (int x : nums1) {
            for (int j = 0; j < n2; j++) {
                if (x == nums2[j] && !visited[j]) {
                    visited[j] = true;
                    ans.add(x);
                    break;
                }
                if (nums2[j] > x) {
                    break;
                }
            }
        }

        int[] res = new int[ans.size()];
        for (int k = 0; k < ans.size(); k++) {
            res[k] = ans.get(k);
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Restarting `j` at `0` re-scans already matched prefix elements of `nums2` on every `x`, costing `O(N1 * N2)` worst-case time.",
          "Requires an `O(N2)` `visited` array just to prevent double-counting.",
          "Breaking when `nums2[j] > x` prunes strictly larger suffixes, though equal/smaller prefixes still repeat.",
        ],
        equivalenceNote:
          "C++ and Java use identical `visited` flag arrays and nested loops with early break when `nums2[j] > x`.",
      },
      complexity: {
        time: "O(N1 * N2)",
        space: "O(N2) auxiliary (+ output)",
        timeExplanation:
          "If all elements of `nums1` exceed or match the end of `nums2`, every `x` scans up to `N2` items (`Theta(N1 * N2)`).",
        spaceExplanation:
          "Allocates an auxiliary `visited` boolean array of size `N2`.",
      },
    },
    optimized: {
      label: "Sorted Two-Pointer Lockstep Scan",
      intuition: {
        thinking:
          "Advance two pointers `i` and `j` forward in lockstep across both sorted arrays, appending and advancing BOTH pointers whenever `nums1[i] == nums2[j]`.",
        bruteForceBottleneck:
          "Resetting `j = 0` on every `nums1[i]` ignores that `nums1` is monotonic, forcing `O(N1 * N2)` work and an `O(N2)` `visited` array.",
        coreIdea:
          "Maintain two non-decreasing pointers `i = 0` (`nums1`) and `j = 0` (`nums2`): if `nums1[i] < nums2[j]`, advance `i++` (since `nums1[i]` is smaller than all remaining `nums2[j..]`); if `nums1[i] > nums2[j]`, advance `j++`; if `nums1[i] == nums2[j]`, record `nums1[i]` and advance BOTH `i++` and `j++`!",
        eliminatedWork:
          "Eliminates nested rescanning AND the `visited` array completely—advancing both pointers monotonically ensures `min(x, y)` pairs in `O(N1 + N2)` time and `O(1)` extra space.",
        techniqueUsed: "Sorted Two-Pointer Lockstep Matching",
        whyItWorks:
          "Whenever `nums1[i] == nums2[j]`, advancing BOTH `i` and `j` permanently consumes that matched pair, guaranteeing the exact same pairing as `visited[]` without backtracking; if a value has `x` copies in `nums1` and `y` copies in `nums2`, `min(x, y)` matches occur before the shorter block exhausts and the remaining copies skip automatically.",
        comparisonWithBruteForce:
          "Cuts time from `O(N1 * N2)` to `O(N1 + N2)` and drops the `O(N2)` `visited` array to `O(1)` auxiliary space.",
      },
      visual: {
        title: "Two-Pointer Lockstep Intersection on nums1 = [1, 2, 2, 3, 5], nums2 = [1, 2, 7]",
        caption: "Both pointers march strictly forward without ever resetting or needing a visited[] array.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i=0 (1) == j=0 (1)",
              statusNote: "Match! push 1 -> i=1, j=1",
              cells: [
                { label: "1", highlight: "success" },
              ],
            },
            {
              stepTitle: "i=1 (2) == j=1 (2)",
              statusNote: "Match! push 2 -> i=2, j=2",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
              ],
            },
            {
              stepTitle: "i=2 (2) < j=2 (7)",
              statusNote: "2 < 7 -> i=3; then 3 < 7 -> i=4; then 5 < 7 -> i=5 (END!)",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "i < nums1.length", desc: "Advances when nums1[i] < nums2[j] or on match." },
          { label: "j < nums2.length", desc: "Advances when nums1[i] > nums2[j] or on match." },
        ],
        walkthroughSteps: [
          "i=0, j=0: nums1[0]=1 == nums2[0]=1 -> append 1, advance i=1, j=1.",
          "i=1, j=1: nums1[1]=2 == nums2[1]=2 -> append 2, advance i=2, j=2.",
          "i=2..4 (2, 3, 5) are all < nums2[2]=7, so i advances cleanly to 5 and the loop terminates with [1, 2].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `i = 0`, `j = 0`, and empty list `ans`.",
          "While `i < n1 && j < n2`:",
          "  - If `nums1[i] < nums2[j]`: increment `i`.",
          "  - Else if `nums1[i] > nums2[j]`: increment `j`.",
          "  - Else (`nums1[i] == nums2[j]`): append `nums1[i]` to `ans`, and increment both `i` and `j`.",
          "Return `ans`.",
        ],
        pseudocode: `function intersectionArray(nums1, nums2):
    i = 0, j = 0
    ans = []
    while i < len(nums1) and j < len(nums2):
        if nums1[i] < nums2[j]:
            i = i + 1
        else if nums1[i] > nums2[j]:
            j = j + 1
        else:
            ans.add(nums1[i])
            i = i + 1
            j = j + 1
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> intersectionArray(vector<int>& nums1, vector<int>& nums2) {
        int n1 = static_cast<int>(nums1.size());
        int n2 = static_cast<int>(nums2.size());
        int i = 0, j = 0;
        vector<int> ans;

        while (i < n1 && j < n2) {
            if (nums1[i] < nums2[j]) {
                ++i;
            } else if (nums1[i] > nums2[j]) {
                ++j;
            } else {
                // Match consumes one copy from each array, yielding min(x, y) occurrences
                ans.push_back(nums1[i]);
                ++i;
                ++j;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] intersectionArray(int[] nums1, int[] nums2) {
        int n1 = nums1.length;
        int n2 = nums2.length;
        int i = 0, j = 0;
        List<Integer> ans = new ArrayList<>();

        while (i < n1 && j < n2) {
            if (nums1[i] < nums2[j]) {
                i++;
            } else if (nums1[i] > nums2[j]) {
                j++;
            } else {
                // Match consumes one copy from each array, yielding min(x, y) occurrences
                ans.add(nums1[i]);
                i++;
                j++;
            }
        }

        int[] res = new int[ans.size()];
        for (int k = 0; k < ans.size(); k++) {
            res[k] = ans.get(k);
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Advancing BOTH `i` and `j` on `==` is what yields multiplicity `min(x, y)` as required (do NOT add a `res.back() != nums1[i]` deduplication guard here!).",
          "Terminates immediately as soon as EITHER array finishes—no draining loops needed because unshared tail elements cannot intersect.",
          "Handles negative numbers (`-45`, `-50`) and disjoint arrays cleanly.",
        ],
        equivalenceNote:
          "C++ and Java share identical two-pointer comparison logic and match advancement (`++i; ++j;`).",
      },
      complexity: {
        time: "O(N1 + N2)",
        space: "O(1) auxiliary (O(min(N1, N2)) output)",
        timeExplanation:
          "Every iteration advances `i`, `j`, or both by 1, so the loop executes at most `N1 + N2` steps.",
        spaceExplanation:
          "Uses only two scalar pointers `i` and `j` beyond the output array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested scan with `visited[n2]` tracking paired copies",
          optimized: "Sorted two-pointer lockstep scan advancing `i`, `j`, or both",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N1 * N2)`",
          optimized: "`O(N1 + N2)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N2)` auxiliary (+ output)",
          optimized: "`O(1)` auxiliary (+ output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even if `nums1` were unsorted",
          optimized: "Optimal linear time, zero `visited` buffer, handles multiplicity natively",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic runtime and extra `visited` array",
          optimized: "Requires both arrays to be sorted; if one array is tiny (`N1 << N2`), binary search (`O(N1 log N2)`) can be faster",
        },
      ],
      preferableReason:
        "Lockstep two pointers exploit sorted ordering to eliminate both quadratic re-scans (`O(N1 * N2) -> O(N1 + N2)`) and the `visited` array (`O(N2) -> O(1)`).",
      tradeoffNote:
        "Carefully distinguish between LeetCode #349 (unique intersection—requires skipping duplicates) and LeetCode #350 / TUF Intersection of Two Sorted Arrays (multiset intersection—`min(x, y)` occurrences!).",
    },
    takeaways: {
      keyConcept:
        "Use lockstep two pointers (`<`, `>`, `==`) advancing both pointers on equality so each shared value appears `min(freq1, freq2)` times in `O(N1 + N2)` time.",
      algorithmicPattern: "Sorted Two-Pointer Lockstep Intersection",
      commonMistakes: [
        "Incorrectly deduplicating the output (`if (ans.back() != nums1[i])`), which fails Example 2 (`[2, 3, 3]`) when duplicates appear in both arrays!",
        "Forgetting to advance BOTH `i` and `j` on `nums1[i] == nums2[j]` (advancing only one creates infinite loops or wrong counts).",
      ],
      edgeCases: [
        "Disjoint arrays (`[1, 2, 2, 3]` and `[4, 5, 7]`) -> returns `[]` cleanly.",
        "Multiple copies in both arrays with negatives (`[-45, -45, 0, 0, 2]` and `[-50, -45, 0, 0, 5, 7]`) -> returns `[-45, 0, 0]`.",
      ],
      interviewTips: [
        "Always clarify with the interviewer: 'Should duplicates in both arrays appear once (set intersection) or `min(x, y)` times (multiset intersection)?'",
        "Mention the follow-up: 'What if `nums1` has 5 elements and `nums2` has 10^9 elements?' -> Binary search (with lower-bound advance) runs in `O(N1 log N2)`.",
      ],
      relatedProblemIds: ["union-of-two-sorted-arrays", "remove-duplicates-from-sorted-array", "move-zeros-to-end"],
    },
  },

  {
    id: "majority-element-i",
    sequenceNumber: 79,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Majority Element-I",
    difficulty: "Core",
    topicTags: ["Arrays", "Hashing"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/majority-element-i",
      leetcodeUrl: "https://leetcode.com/problems/majority-element/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/majority-element-n-by-2",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` of size `n`, find and return the majority element—defined as the element that appears strictly more than `floor(n / 2)` times. The problem guarantees that a majority element always exists in `nums`.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`, `-10^4 <= nums[i] <= 10^4`) guaranteed to contain a majority element.",
      outputFormat:
        "Return the single majority integer value.",
      constraints: [
        "n == nums.length",
        "1 <= n <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "One value is guaranteed to appear > n / 2 times",
      ],
      examples: [
        {
          input: "nums = [7, 0, 0, 1, 7, 7, 2, 7, 7]",
          output: "7",
          explanation:
            "7 appears 5 times in an array of length 9, and 5 > 9 / 2 (4).",
        },
        {
          input: "nums = [1, 1, 1, 2, 1, 2]",
          output: "1",
          explanation:
            "1 appears 4 times out of 6 elements, and 4 > 6 / 2 (3).",
        },
      ],
      starterSignatureNote:
        "C++: `int majorityElement(vector<int>& nums)` | Java: `public int majorityElement(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Nested Frequency Counting",
      intuition: {
        thinking:
          "How can we check which number appears more than `n / 2` times without extra memory like a hash map? Pick each element `nums[i]` one by one and count how many times it appears across the whole array.",
        coreIdea:
          "For each index `i = 0..n-1`, scan `j = 0..n-1` counting `count` where `nums[j] == nums[i]`; return `nums[i]` as soon as `count > n / 2`.",
        whyItWorks:
          "Because the majority element appears at least `floor(n / 2) + 1` times, testing elements sequentially is guaranteed to reach a copy of the majority element and observe `count > n / 2`.",
      },
      visual: {
        title: "Nested Frequency Counting on nums = [7, 0, 0, 1, 7, 7, 2, 7, 7]",
        caption: "Counts occurrences for nums[0] = 7 across all 9 slots (hits 5 > 4); worst case scans N^2 if majority starts late.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "7", address: "cnt=1", highlight: "success" },
            { index: "1", value: "0", address: "!=7", highlight: "dim" },
            { index: "2", value: "0", address: "!=7", highlight: "dim" },
            { index: "3", value: "1", address: "!=7", highlight: "dim" },
            { index: "4", value: "7", address: "cnt=2", highlight: "success" },
            { index: "5", value: "7", address: "cnt=3", highlight: "success" },
            { index: "6", value: "2", address: "!=7", highlight: "dim" },
            { index: "7", value: "7", address: "cnt=4", highlight: "success" },
            { index: "8", value: "7", address: "cnt=5 > 4", highlight: "success" },
          ],
          pointers: [{ label: "test i=0 (7)", cellIndex: 0, color: "accent" }],
          bracket: { from: 0, to: 8, label: "Each outer i triggers full N scan (O(N^2) worst case)" },
        },
        components: [
          { label: "Outer Candidate i", desc: "Picks nums[i] to count (if majority first appears at index n/2, performs N/2 full scans)." },
          { label: "Inner Counter j", desc: "Scans 0..n-1 counting matches against nums[i]." },
        ],
        walkthroughSteps: [
          "Test i = 0 (nums[0] = 7): inner loop finds 5 matches across indices 0, 4, 5, 7, 8.",
          "Since 5 > 9 / 2 (= 4), return 7 (on an input like [0, 1, 2, 3, 7, 7, 7, 7, 7], it scans ~5*9 times).",
          "In general for N = 10^5, scanning N/2 distinct prefixes takes Theta(N^2) operations.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = nums.length`.",
          "For `i = 0` to `n - 1`: set `count = 0`.",
          "For `j = 0` to `n - 1`: if `nums[j] == nums[i]`, increment `count`.",
          "If `count > n / 2`, return `nums[i]`.",
        ],
        pseudocode: `function majorityElementBrute(nums):
    n = length(nums)
    for i = 0 to n - 1:
        count = 0
        for j = 0 to n - 1:
            if nums[j] == nums[i]:
                count = count + 1
        if count > n / 2:
            return nums[i]
    return -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int majorityElement(vector<int>& nums) {
        int n = static_cast<int>(nums.size());

        // Count occurrences of each candidate element via nested linear scan
        for (int i = 0; i < n; ++i) {
            int count = 0;
            for (int j = 0; j < n; ++j) {
                if (nums[j] == nums[i]) {
                    ++count;
                }
            }
            if (count > n / 2) {
                return nums[i];
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int majorityElement(int[] nums) {
        int n = nums.length;

        // Count occurrences of each candidate element via nested linear scan
        for (int i = 0; i < n; i++) {
            int count = 0;
            for (int j = 0; j < n; j++) {
                if (nums[j] == nums[i]) {
                    count++;
                }
            }
            if (count > n / 2) {
                return nums[i];
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Notice that if `floor(n / 2)` distinct non-majority items precede the majority element, the outer loop inspects all `n / 2` prefixes, doing `Theta(N^2)` work.",
          "Requires `O(1)` extra space, whereas a Hash Map improves time to `O(N)` at the cost of `O(N)` memory.",
          "Can time out when `N = 10^5`.",
        ],
        equivalenceNote:
          "C++ and Java execute identical `O(N^2)` nested frequency-counting loops.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "When `n/2 - 1` distinct minority elements precede the majority element, `(n/2) * n = Theta(N^2)` comparisons occur.",
        spaceExplanation:
          "Only scalar loop and counter variables are allocated.",
      },
    },
    optimized: {
      label: "Boyer-Moore Majority Voting Algorithm",
      intuition: {
        thinking:
          "Cancel pairs of unequal elements as you scan: since the true majority occurs strictly more than `n / 2` times, it cannot be cancelled out and survives as `candidate`.",
        bruteForceBottleneck:
          "Nested frequency counting takes `O(N^2)` time, while a Hash Map uses `O(N)` auxiliary memory.",
        coreIdea:
          "Imagine pairing off every occurrence of the majority element against a DIFFERENT element and cancelling both out! Because the majority element occurs `> n / 2` times, even if EVERY non-majority element cancels one majority vote, at least one majority copy MUST survive! Track `candidate` and net balance `votes`: when `votes == 0`, adopt the current element as `candidate` with `votes = 1`; otherwise `+1` on match, `-1` on mismatch.",
        eliminatedWork:
          "Eliminates both nested `O(N^2)` rescans and the `O(N)` hash table—solving the problem in a single `O(N)` scan and `O(1)` space!",
        techniqueUsed: "Boyer-Moore Majority Vote Cancellation",
        whyItWorks:
          "Every time `votes` drops back to `0`, the discarded prefix had equal counts of `candidate` and non-`candidate` (at most half of that prefix was the true majority element!). By induction, the true majority element MUST still be a strict majority of the remaining suffix, so it is guaranteed to end up as `candidate`.",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N^2)` down to `O(N)` while keeping `O(1)` space—beating even Hash Map's `O(N)` space!",
      },
      visual: {
        title: "Boyer-Moore Voting Trace on nums = [7, 0, 0, 1, 7, 7, 2, 7, 7]",
        caption: "Balanced prefix [7, 0] cancels (votes=0); [0, 1] cancels (votes=0); remaining suffix locks candidate = 7.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "idx 0..1: 7, 0",
              statusNote: "cand=7 (v=1), then 0!=7 -> v=0 (prefix [7,0] neutralized!)",
              cells: [
                { label: "7 (v=1)", highlight: "accent" },
                { label: "0 (v=0)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "idx 2..3: 0, 1",
              statusNote: "v==0 -> cand=0 (v=1), then 1!=0 -> v=0 (prefix [0,1] neutralized!)",
              cells: [
                { label: "0 (v=1)", highlight: "warn" },
                { label: "1 (v=0)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "idx 4..6: 7, 7, 2",
              statusNote: "cand=7 (v=1 -> v=2), then 2!=7 -> v=1",
              cells: [
                { label: "7 (v=1)", highlight: "success" },
                { label: "7 (v=2)", highlight: "success" },
                { label: "2 (v=1)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "idx 7..8: 7, 7",
              statusNote: "7==7 -> v=2 -> v=3 -> Final candidate = 7!",
              cells: [
                { label: "7 (v=2)", highlight: "success" },
                { label: "7 (v=3)", highlight: "success" },
                { label: "Winner: 7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "candidate", desc: "Holds the surviving element whose net vote balance is positive." },
          { label: "votes Counter", desc: "Increments on match, decrements on mismatch; triggers new candidate at 0." },
        ],
        walkthroughSteps: [
          "Indices 0..1 pair 7 with 0 (votes returns to 0); indices 2..3 pair 0 with 1 (votes returns to 0).",
          "Index 4 adopts candidate = 7 (votes=1); index 5 makes votes=2; index 6 cancels 1 vote with 2 (votes=1).",
          "Indices 7 and 8 push votes to 3; loop completes and returns candidate = 7 in O(N) time and O(1) space.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `candidate = 0` and `votes = 0`.",
          "For each `x` in `nums`:",
          "  - If `votes == 0`, set `candidate = x` and `votes = 1`.",
          "  - Else if `x == candidate`, increment `votes`.",
          "  - Else decrement `votes`.",
          "Return `candidate` (guaranteed majority under problem constraints; add a verification count pass if existence is not guaranteed).",
        ],
        pseudocode: `function majorityElement(nums):
    candidate = 0
    votes = 0
    for x in nums:
        if votes == 0:
            candidate = x
            votes = 1
        else if x == candidate:
            votes = votes + 1
        else:
            votes = votes - 1
    return candidate`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int majorityElement(vector<int>& nums) {
        int candidate = 0;
        int votes = 0;

        // Boyer-Moore cancellation: non-majority elements cancel out pairwise
        for (int x : nums) {
            if (votes == 0) {
                candidate = x;
                votes = 1;
            } else if (x == candidate) {
                ++votes;
            } else {
                --votes;
            }
        }
        return candidate;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int majorityElement(int[] nums) {
        int candidate = 0;
        int votes = 0;

        // Boyer-Moore cancellation: non-majority elements cancel out pairwise
        for (int x : nums) {
            if (votes == 0) {
                candidate = x;
                votes = 1;
            } else if (x == candidate) {
                votes++;
            } else {
                votes--;
            }
        }
        return candidate;
    }
}`,
        lineByLineNotes: [
          "Single-pass `O(N)` runtime and `O(1)` space—optimal in both dimensions.",
          "Note that if a majority element were NOT guaranteed (e.g., `[1, 2, 3]`), Boyer-Moore's candidate could be a non-majority element (`3`), so you would run a second `O(N)` pass to verify `count(candidate) > n / 2`.",
          "Works identically for negative numbers (`[-1, -1, -1, -1]`) because `votes == 0` assigns `candidate = x` on iteration 0.",
        ],
        equivalenceNote:
          "C++ and Java execute identical Boyer-Moore vote tracking over every element of `nums`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Inspects each element once in a single linear pass with constant work per item.",
        spaceExplanation:
          "Stores only two integer variables: `candidate` and `votes`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested loop counting frequency of each element",
          optimized: "Boyer-Moore Majority Voting (`candidate` + `votes` cancellation)",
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
          bruteForce: "Verifies exact count > n/2 directly",
          optimized: "Simultaneously optimal `O(N)` time and `O(1)` space (beats Hash Map's `O(N)` memory)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails time limit for `N = 10^5`",
          optimized: "Needs a second `O(N)` verification pass if a majority element is not guaranteed by input constraints",
        },
      ],
      preferableReason:
        "Boyer-Moore Voting achieves the theoretical optimum of `O(N)` time and `O(1)` space without sorting (`O(N log N)`) or hashing (`O(N)` space).",
      tradeoffNote:
        "This exact voting cancellation generalizes to `Majority Element II` (`> n/3` occurrences): track at most 2 candidates + 2 vote counters, plus a mandatory verification pass!",
    },
    takeaways: {
      keyConcept:
        "Cancel pairs of distinct elements via `votes` tracking—since the majority appears `> n/2` times, it cannot be completely cancelled.",
      algorithmicPattern: "Boyer-Moore Voting Cancellation",
      commonMistakes: [
        "Assuming Boyer-Moore outputs a valid majority even when the problem does NOT guarantee a majority exists (without a verification pass, `[1, 2, 3]` outputs `3`).",
        "Returning `candidate` early when `votes > 0` mid-loop instead of letting the entire array vote.",
      ],
      edgeCases: [
        "Single element `[-1]` or all identical `[-1, -1, -1, -1]` -> `votes` stays positive and returns `-1`.",
        "Majority appears only in the second half (`[1, 2, 3, 7, 7, 7, 7]`) -> cancellation drops `votes` back to 0 so `7` takes over cleanly.",
      ],
      interviewTips: [
        "Walk through the progression clearly: Brute `O(N^2)` -> Sorting `O(N log N)` (`nums[n/2]`) -> HashMap `O(N)` time / `O(N)` space -> Boyer-Moore `O(N)` time / `O(1)` space.",
        "Explicitly ask or confirm whether the array is guaranteed to contain a majority element (`> n/2`), noting the optional verification pass.",
      ],
      relatedProblemIds: ["leaders-in-an-array", "find-missing-number", "largest-element"],
    },
  },

  {
    id: "leaders-in-an-array",
    sequenceNumber: 80,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Leaders in an Array",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/leaders-in-an-array",
      leetcodeUrl: "https://leetcode.com/problems/buildings-with-an-ocean-view/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/leaders-in-an-array",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an integer array `nums`, return a list of all leader elements in the order they appear in `nums`. An element `nums[i]` is a leader if it is strictly greater than every element to its right (`nums[j]` for all `j > i`). Consequently, the rightmost element `nums[n - 1]` is always a leader.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`, `-10^4 <= nums[i] <= 10^4`).",
      outputFormat:
        "Return a list/vector of leader integers in their original left-to-right order in `nums`.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
      ],
      examples: [
        {
          input: "nums = [1, 2, 5, 3, 1, 2]",
          output: "[5, 3, 2]",
          explanation:
            "5 > max([3, 1, 2]), 3 > max([1, 2]), and 2 is rightmost. 1 and 2 at indices 0, 1 are blocked by 5; 1 at index 4 is < 2.",
        },
        {
          input: "nums = [-3, 4, 5, 1, -4, -5]",
          output: "[5, 1, -4, -5]",
          explanation:
            "Rightmost -5 is a leader; -4 > -5; 1 > -4; 5 > 1; 4 and -3 are <= 5, so output is [5, 1, -4, -5].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> leaders(vector<int>& nums)` | Java: `public List<Integer> leaders(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Nested Right-Suffix Verification",
      intuition: {
        thinking:
          "How do we test whether `nums[i]` is strictly greater than every element to its right? Just scan all indices `j > i` to check if any right-side element is greater than or equal to `nums[i]`!",
        coreIdea:
          "For each `i = 0..n-1`, assume `isLeader = true` and scan `j = i+1..n-1`. If any `nums[j] >= nums[i]`, mark `isLeader = false` and break. If `isLeader` holds after the inner loop, append `nums[i]`.",
        whyItWorks:
          "Directly checks the definition (`nums[i] > nums[j]` for all `j > i`) in left-to-right order, so leaders are naturally collected in input order.",
      },
      visual: {
        title: "Right-Suffix Scan per Element on nums = [1, 2, 5, 3, 1, 2]",
        caption: "Checks every right element j > i individually, taking O(N^2) comparisons when decreasing.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i=0 (1) & i=1 (2)",
              statusNote: "Blocked early by 2 / 5 -> not leaders",
              cells: [
                { label: "1 (X)", highlight: "error" },
                { label: "2 (X)", highlight: "error" },
                { label: "5", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i=2 (val = 5)",
              statusNote: "Scans 3, 1, 2 -> all < 5 -> LEADER!",
              cells: [
                { label: "5", highlight: "success" },
                { label: "> 3, 1, 2", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i=3 (3), i=4 (1), i=5 (2)",
              statusNote: "3 > 1, 2 (LEADER); 1 < 2 (X); 2 rightmost (LEADER) -> [5, 3, 2]",
              cells: [
                { label: "5", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Outer Index i", desc: "Tests candidate leader nums[i] left-to-right." },
          { label: "Inner Check j > i", desc: "Re-scans suffix [i+1..n-1] repeatedly (O(N^2) on strictly decreasing arrays)." },
        ],
        walkthroughSteps: [
          "i=0 (1) and i=1 (2) fail immediately on larger elements to their right.",
          "i=2 (5) scans [3, 1, 2] and passes; i=3 (3) scans [1, 2] and passes.",
          "i=4 (1) fails against 2; i=5 (2) passes trivially -> [5, 3, 2].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize empty list `ans`.",
          "For `i = 0` to `n - 1`: set `isLeader = true`.",
          "For `j = i + 1` to `n - 1`: if `nums[j] >= nums[i]`, set `isLeader = false` and break.",
          "If `isLeader`, append `nums[i]` to `ans`. Return `ans`.",
        ],
        pseudocode: `function leadersBrute(nums):
    ans = []
    for i = 0 to len(nums) - 1:
        isLeader = true
        for j = i + 1 to len(nums) - 1:
            if nums[j] >= nums[i]:
                isLeader = false
                break
        if isLeader:
            ans.add(nums[i])
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> leaders(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        vector<int> ans;

        for (int i = 0; i < n; ++i) {
            bool isLeader = true;
            for (int j = i + 1; j < n; ++j) {
                // Leader must be STRICTLY greater than every element to its right
                if (nums[j] >= nums[i]) {
                    isLeader = false;
                    break;
                }
            }
            if (isLeader) {
                ans.push_back(nums[i]);
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> leaders(int[] nums) {
        int n = nums.length;
        List<Integer> ans = new ArrayList<>();

        for (int i = 0; i < n; i++) {
            boolean isLeader = true;
            for (int j = i + 1; j < n; j++) {
                // Leader must be STRICTLY greater than every element to its right
                if (nums[j] >= nums[i]) {
                    isLeader = false;
                    break;
                }
            }
            if (isLeader) {
                ans.add(nums[i]);
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "The condition `nums[j] >= nums[i]` disqualifies duplicates (`[5, 5]` has only the rightmost `5` as leader).",
          "On a strictly decreasing array `[10^5, ..., 2, 1]`, EVERY `i` scans all `j > i` without breaking—performing `5 * 10^9` operations and timing out.",
          "Preserves left-to-right order directly.",
        ],
        equivalenceNote:
          "C++ (`vector<int>`) and Java (`List<Integer>`) perform identical `O(N^2)` right-suffix verifications.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1) auxiliary (+ output)",
        timeExplanation:
          "On a strictly decreasing array, no inner loop ever breaks early, costing `N(N - 1)/2 = Theta(N^2)` comparisons.",
        spaceExplanation:
          "Uses only scalar loop variables beyond the output list.",
      },
    },
    optimized: {
      label: "Right-to-Left Running Suffix Maximum + Reverse",
      intuition: {
        thinking:
          "Scan from right to left keeping a single `maxRight` running maximum; any element strictly greater than `maxRight` is a leader, then reverse at the end to restore input order.",
        bruteForceBottleneck:
          "Checking `nums[i] > nums[j]` for every `j > i` re-computes `max(nums[i+1..n-1])` from scratch for every index `i`!",
        coreIdea:
          "`nums[i]` is strictly greater than EVERY element to its right if and only if `nums[i] > max(nums[i+1..n-1])`! Scan from RIGHT to LEFT (`n - 1` down to `0`), maintaining just one variable `maxRight`. Start with `maxRight = nums[n - 1]` (always a leader). Whenever `nums[i] > maxRight`, push `nums[i]` and update `maxRight = nums[i]`. Finally reverse `ans` to restore left-to-right order.",
        eliminatedWork:
          "Eliminates the inner suffix scan completely—each element is compared once in `O(N)` time and `O(1)` auxiliary space.",
        techniqueUsed: "Right-to-Left Suffix Maximum Scan + Output Reversal",
        whyItWorks:
          "Maintaining `maxRight = max(nums[i+1..n-1])` as `i` moves leftward answers 'is `nums[i]` strictly greater than all elements to its right?' in `O(1)`. Reversing the collected list restores exact left-to-right order (note leaders are strictly decreasing left-to-right!).",
        comparisonWithBruteForce:
          "Speeds up worst-case runtime from `O(N^2)` (`10^10` ops on `N = 10^5`) to `O(N)` (`10^5` ops) while using `O(1)` extra space.",
      },
      visual: {
        title: "Right-to-Left Suffix Max Scan on nums = [1, 2, 5, 3, 1, 2]",
        caption: "Scans backward keeping maxRight: pushes 2, skips 1, pushes 3, pushes 5, skips 2 & 1 -> reverse -> [5, 3, 2].",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "1 <= 5 skip", highlight: "dim" },
            { index: "1", value: "2", address: "2 <= 5 skip", highlight: "dim" },
            { index: "2", value: "5", address: "5 > 3 -> push, max=5", highlight: "success" },
            { index: "3", value: "3", address: "3 > 2 -> push, max=3", highlight: "success" },
            { index: "4", value: "1", address: "1 <= 2 skip", highlight: "dim" },
            { index: "5", value: "2", address: "init push, max=2", highlight: "success" },
          ],
          pointers: [
            { label: "scan <- right", cellIndex: 5, color: "accent" },
            { label: "last leader=5", cellIndex: 2, color: "success" },
          ],
          bracket: { from: 0, to: 5, label: "Collected [2, 3, 5] -> reverse -> [5, 3, 2]" },
        },
        components: [
          { label: "maxRight Variable", desc: "Holds max(nums[i+1..n-1]) in O(1) as scan moves right-to-left." },
          { label: "Final Reverse", desc: "Flips collected decreasing-order leaders into original left-to-right order." },
        ],
        walkthroughSteps: [
          "Start at rightmost idx 5 (2): push 2 into ans = [2], set maxRight = 2.",
          "idx 4 (1 <= 2) skipped; idx 3 (3 > 2) pushed & maxRight=3; idx 2 (5 > 3) pushed & maxRight=5.",
          "idx 1 (2 <= 5) and idx 0 (1 <= 5) skipped; reverse [2, 3, 5] -> [5, 3, 2] in O(N) time.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans` with `nums[n - 1]` and set `maxRight = nums[n - 1]`.",
          "Iterate `i` from `n - 2` down to `0`.",
          "If `nums[i] > maxRight`, append `nums[i]` to `ans` and update `maxRight = nums[i]`.",
          "Reverse `ans` (`reverse(ans.begin(), ans.end())` / `Collections.reverse(ans)`) and return `ans`.",
        ],
        pseudocode: `function leaders(nums):
    n = length(nums)
    ans = [nums[n - 1]]
    maxRight = nums[n - 1]
    for i = n - 2 downto 0:
        if nums[i] > maxRight:
            ans.add(nums[i])
            maxRight = nums[i]
    reverse(ans)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> leaders(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        vector<int> ans;
        if (n == 0) return ans;

        // Rightmost element is always a leader
        int maxRight = nums[n - 1];
        ans.push_back(maxRight);

        // Scan right-to-left tracking the suffix maximum
        for (int i = n - 2; i >= 0; --i) {
            if (nums[i] > maxRight) {
                ans.push_back(nums[i]);
                maxRight = nums[i];
            }
        }

        // Restore original left-to-right appearance order
        reverse(ans.begin(), ans.end());
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> leaders(int[] nums) {
        int n = nums.length;
        List<Integer> ans = new ArrayList<>();
        if (n == 0) return ans;

        // Rightmost element is always a leader
        int maxRight = nums[n - 1];
        ans.add(maxRight);

        // Scan right-to-left tracking the suffix maximum
        for (int i = n - 2; i >= 0; i--) {
            if (nums[i] > maxRight) {
                ans.add(nums[i]);
                maxRight = nums[i];
            }
        }

        // Restore original left-to-right appearance order
        Collections.reverse(ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Initializing `maxRight = nums[n - 1]` avoids `INT_MIN` assumptions and automatically includes the rightmost element.",
          "Strict `nums[i] > maxRight` ensures `[5, 5]` returns only `[5]` rather than `[5, 5]`.",
          "Reversing `ans` takes `O(K) <= O(N)` time and `O(1)` extra space while keeping the overall solution `O(N)`.",
        ],
        equivalenceNote:
          "C++ (`std::reverse` on `vector<int>`) and Java (`Collections.reverse` on `List<Integer>`) perform identical single backward passes and output reversals.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1) auxiliary (+ output)",
        timeExplanation:
          "One backward scan (`N - 1` steps) plus reversing at most `N` elements (`<= N / 2` swaps) takes `O(N)` total.",
        spaceExplanation:
          "Only `maxRight` and loop counter `i` are allocated beyond the required output list.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested check comparing each `nums[i]` against all `nums[i+1..n-1]`",
          optimized: "Right-to-left running `maxRight` scan + reverse output",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary (+ output)",
          optimized: "`O(1)` auxiliary (+ output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Produces leaders directly in left-to-right order without reversing",
          optimized: "Optimal linear time `O(N)` even on `10^5` strictly decreasing arrays",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out (`O(N^2)`) on strictly decreasing inputs of size `10^5`",
          optimized: "Requires reversing collected leaders at the end (or building output backward)",
        },
      ],
      preferableReason:
        "Tracking the running suffix maximum from right to left reduces worst-case complexity from `O(N^2)` to `O(N)` with `O(1)` auxiliary space.",
      tradeoffNote:
        "Notice this exact pattern solves LeetCode #1762 (`Buildings With an Ocean View`, except it returns indices instead of values) and relates to Next Greater Element / monotonic stacks.",
    },
    takeaways: {
      keyConcept:
        "`nums[i]` is strictly greater than all elements to its right iff `nums[i] > max(nums[i+1..n-1])`—computed effortlessly in one right-to-left scan.",
      algorithmicPattern: "Right-to-Left Running Suffix Maximum",
      commonMistakes: [
        "Using `nums[i] >= maxRight` instead of `>`—equal elements to the right invalidate leadership (`[5, 5]` has only `[5]`).",
        "Returning `ans` directly without reversing, which outputs leaders in reverse (increasing) order `[2, 3, 5]` instead of `[5, 3, 2]`.",
      ],
      edgeCases: [
        "All identical elements `[4, 4, 4]` -> only rightmost `4` is returned (`[4]`).",
        "Strictly decreasing `[9, 5, 2, -1]` -> every element is a leader (`[9, 5, 2, -1]`); strictly increasing `[1, 2, 3]` -> only `[3]`.",
      ],
      interviewTips: [
        "Highlight the structural property: leaders are always strictly decreasing from left to right!",
        "Note how `maxRight = nums[n - 1]` works seamlessly for all-negative arrays like `[-30, -10]` without sentinel traps.",
      ],
      relatedProblemIds: ["majority-element-i", "largest-element", "second-largest-element"],
    },
  },
];
