import { CoreCSTopic } from "@/types/core-cs";

export const ALGO_STRINGS_MATH_NP_ANALYTICS_TOPICS: CoreCSTopic[] = [
  {
    id: "algo-t-search-sort-strings",
    title: "Searching, Sorting & String Matching",
    moduleId: "algo-mod-classical",
    moduleTitle: "Module 3 · Searching, Sorting & String Matching",
    summary:
      "Logarithmic binary search, comparison vs non-comparison sorting lower bounds, Merge Sort vs QuickSort trade-offs, and exact string matching via Naive, KMP, Rabin-Karp, and Boyer-Moore.",
    concepts: [
      {
        id: "algo-binary-search",
        title: "Binary Search & Monotonic Search Spaces",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Searching Algorithms",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        interactiveType: "binary-search",
        definition:
          "Binary Search locates a target key (or boundary predicate) inside a sorted or monotonic search space in $O(\\log n)$ time by repeatedly halving the active interval $[\\text{low}, \\text{high}]$.",
        whyItExists:
          "Linear scanning wastes $O(n)$ comparisons even when order already tells us which half cannot contain the answer; halving reduces searching 1 billion elements from $10^9$ steps to at most 30 steps.",
        howItWorks:
          "Maintain inclusive bounds `low = 0` and `high = n - 1`. At each iteration while `low <= high`, compute overflow-safe midpoint `mid = low + (high - low) / 2`. Compare `A[mid]` with `target`: if equal, return `mid`; if `A[mid] < target`, discard the entire left half via `low = mid + 1`; otherwise discard the right half via `high = mid - 1`. Beyond arrays, Binary Search on Answer searches any monotonic boolean predicate `F, F, ..., T, T`.",
        keyDetails: [
          "Precondition: random-access indexing O(1) AND monotonic/sorted ordering (Binary Search on a singly linked list degrades to O(n)).",
          "Overflow-safe midpoint: always write `low + (high - low) / 2`, NOT `(low + high) / 2` (which overflows 32-bit signed int when low + high > 2^31 - 1).",
          "Lower-bound / upper-bound variants find the FIRST or LAST occurrence of duplicates by continuing to shrink bounds after a match.",
          "Recurrence: T(n) = T(n/2) + Θ(1) -> Θ(log₂ n) worst-case comparisons."
        ],
        workedExample: {
          title: "Tracing Binary Search on [10, 20, 30, 40, 50, 60, 70] for Target = 50",
          scenario:
            "Search sorted 7-element array A = [10, 20, 30, 40, 50, 60, 70] (indices 0..6) for Target = 50.",
          expectedOutcome:
            "Iter 1: low=0, high=6 -> mid=3 (A[3]=40 < 50) -> low=4. Iter 2: low=4, high=6 -> mid=5 (A[5]=60 > 50) -> high=4. Iter 3: low=4, high=4 -> mid=4 (A[4]=50 == 50) -> Found at index 4!"
        },
        visual: {
          title: "Binary Search Step-by-Step Index Reduction (Target = 50)",
          caption: "Active window shrinks from [0..6] to [4..6] to [4..4], locating 50 at index 4 in 3 probes.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 1 · Initial Window [0..6], mid = 3",
                statusNote: "A[3] = 40 < 50 -> set low = 4",
                cells: [
                  { label: "0:10", highlight: "dim" },
                  { label: "1:20", highlight: "dim" },
                  { label: "2:30", highlight: "dim" },
                  { label: "3:40 (mid)", highlight: "warn" },
                  { label: "4:50", highlight: "accent" },
                  { label: "5:60", highlight: "accent" },
                  { label: "6:70", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Step 2 · Reduced Window [4..6], mid = 5",
                statusNote: "A[5] = 60 > 50 -> set high = 4",
                cells: [
                  { label: "0:10", highlight: "dim" },
                  { label: "1:20", highlight: "dim" },
                  { label: "2:30", highlight: "dim" },
                  { label: "3:40", highlight: "dim" },
                  { label: "4:50 (low)", highlight: "accent" },
                  { label: "5:60 (mid)", highlight: "warn" },
                  { label: "6:70", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Step 3 · Final Window [4..4], mid = 4",
                statusNote: "A[4] = 50 == Target -> FOUND at index 4!",
                cells: [
                  { label: "0:10", highlight: "dim" },
                  { label: "1:20", highlight: "dim" },
                  { label: "2:30", highlight: "dim" },
                  { label: "3:40", highlight: "dim" },
                  { label: "4:50 (MATCH)", highlight: "success" },
                  { label: "5:60", highlight: "dim" },
                  { label: "6:70", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Midpoint Probe", desc: "Always tests the middle index of [low..high] to guarantee balanced 50% pruning." },
            { label: "Left Discard (low=mid+1)", desc: "40 < 50 eliminates indices 0..3 in one comparison." },
            { label: "Right Discard (high=mid-1)", desc: "60 > 50 eliminates indices 5..6, isolating index 4." }
          ],
          walkthroughSteps: [
            "Initialize low = 0, high = 6 on [10, 20, 30, 40, 50, 60, 70]; mid = 3 probes A[3] = 40 < 50.",
            "Advance low = 3 + 1 = 4 so active search space shrinks to [4..6] ([50, 60, 70]); mid = 5 probes A[5] = 60 > 50.",
            "Pull high = 5 - 1 = 4 so active window narrows to [4..4]; mid = 4 matches A[4] = 50 and returns index 4."
          ]
        },
        examples: [
          {
            title: "Overflow-Safe Binary Search (Java)",
            description: "Iterative O(log n) time, O(1) space implementation returning exact index or -1.",
            language: "java",
            code: `public class BinarySearchDemo {
    public static int binarySearch(int[] arr, int target) {
        int low = 0, high = arr.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] a = {10, 20, 30, 40, 50, 60, 70};
        System.out.println("Index of 50: " + binarySearch(a, 50));
    }
}`,
            output: "Index of 50: 4"
          }
        ],
        complexity: {
          timeBest: "Θ(1)",
          timeAverage: "Θ(log n)",
          timeWorst: "Θ(log n)",
          space: "O(1) iterative / O(log n) recursive",
          notes: "Comparison lower bound for searching an arbitrary sorted array of n elements is Ω(log n)."
        },
        prosCons: {
          advantages: [
            "Logarithmic speed: 1 million elements require at most 20 comparisons.",
            "Generalizes to Binary Search on Answer (e.g., minimum capacity to ship packages)."
          ],
          disadvantages: [
            "Requires sorted order and O(1) random access; costly if data receives frequent unsorted insertions."
          ],
          useCases: [
            "Database B-tree node lookups, lower_bound/upper_bound range queries, and monotonic optimization."
          ]
        },
        examPoints: [
          "Always use `low + (high - low) / 2` to prevent integer overflow when `low + high > INT_MAX`.",
          "Maximum comparisons for unsuccessful Binary Search on n elements is ⌊log₂ n⌋ + 1.",
          "Ternary Search on a sorted array uses 2 comparisons per 1/3 reduction -> 2 log₃ n ≈ 1.26 log₂ n comparisons, which is SLOWER than Binary Search!"
        ],
        relatedConceptIds: ["algo-divide-and-conquer", "algo-best-avg-worst", "algo-sorting-paradigms"],
        quickRevision: [
          {
            id: "algo-rev-bs-1",
            type: "Output-Based",
            question: "What is the maximum number of comparisons needed by Binary Search on a sorted array of 1,024 elements?",
            answer: "11 comparisons (⌊log₂ 1024⌋ + 1 = 10 + 1 = 11).",
            explanation:
              "Each comparison at least halves the remaining candidates: 1024 -> 511 -> 255 -> 127 -> 63 -> 31 -> 15 -> 7 -> 3 -> 1 -> 0."
          },
          {
            id: "algo-rev-bs-2",
            type: "Comparison",
            question: "Why does Binary Search beat Ternary Search for finding an element in a sorted array?",
            answer: "Binary Search makes 1 comparison per halving (log₂ n), whereas Ternary Search makes 2 comparisons per 3-way split (2·log₃ n ≈ 1.26·log₂ n).",
            explanation:
              "Ternary Search is designed for finding the extremum of a unimodal function, not sorted-array key lookup."
          }
        ]
      },
      {
        id: "algo-sorting-paradigms",
        title: "Sorting Paradigms, Stability & Decision-Tree Lower Bound",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Sorting Theory",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        interactiveType: "sorting",
        definition:
          "Sorting algorithms arrange records by a key order and are classified by mechanism (comparison vs non-comparison), **stability** (preserving relative order of equal keys), **in-place** memory ($O(1)$ extra space), and **adaptivity** ($O(n)$ on nearly sorted inputs).",
        whyItExists:
          "No single sorting algorithm dominates every workload: understanding the $\\Omega(n \\log n)$ comparison lower bound explains when linear-time Counting/Radix Sort applies and why stability matters for multi-key database sorts.",
        howItWorks:
          "Any **comparison-based** sort can be modeled as a binary decision tree where internal nodes compare $a_i \\le a_j$ and leaves represent the $n!$ distinct permutations of input indices. A binary tree with at least $n!$ leaves must have height $h \\ge \\lceil \\log_2(n!) \\rceil = \\Omega(n \\log n)$ by Stirling's approximation. **Non-comparison** sorts (Counting, Radix, Bucket) bypass this lower bound by exploiting integer ranges or digit structure directly via array indexing.",
        keyDetails: [
          "Comparison Lower Bound: EVERY comparison sort takes Ω(n log n) comparisons in the worst and average case.",
          "Stable sorts: Insertion Sort, Bubble Sort, Merge Sort, Counting Sort, Radix Sort, Timsort.",
          "Unstable sorts (in standard form): Selection Sort, QuickSort, Heap Sort (long-distance swaps jump equal keys).",
          "Adaptive sorts: Insertion Sort and Timsort run in O(n) on already-sorted or k-nearly-sorted arrays (O(n + I), where I = inversions)."
        ],
        workedExample: {
          title: "Decision-Tree Lower Bound for n = 3 Elements & Stability Check",
          scenario:
            "Draw the comparison decision tree for 3 distinct elements [a, b, c] (3! = 6 permutations) and verify stability on [(Bob, 85), (Ada, 90), (Cal, 85)].",
          expectedOutcome:
            "A binary decision tree of height 3 has at most 2³ = 8 leaves (>= 6 permutations), so at least ⌈log₂ 6⌉ = 3 comparisons are required in the worst case. A stable sort keeps (Bob, 85) before (Cal, 85)."
        },
        visual: {
          title: "Comparison Decision Tree for n = 3 Elements (3! = 6 Permutations)",
          caption: "Binary outcomes at each comparison require tree height >= ⌈log₂(n!)⌉ = Ω(n log n) in the worst case.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "n1", x: 265, y: 35, label: "a ≤ b ?", sub: "depth 0", highlight: "accent" },
              { id: "n2", x: 145, y: 95, label: "b ≤ c ?", sub: "a ≤ b", highlight: "accent" },
              { id: "n3", x: 390, y: 95, label: "a ≤ c ?", sub: "b < a", highlight: "accent" },
              { id: "l1", x: 65, y: 162, label: "[a,b,c]", sub: "leaf (2 cmp)", highlight: "success" },
              { id: "n4", x: 195, y: 162, label: "a ≤ c ?", sub: "need 3rd cmp", highlight: "warn" },
              { id: "l2", x: 335, y: 162, label: "[b,a,c]", sub: "leaf (2 cmp)", highlight: "success" },
              { id: "n5", x: 455, y: 162, label: "b ≤ c ?", sub: "need 3rd cmp", highlight: "warn" },
              { id: "l3", x: 145, y: 210, label: "[a,c,b]", highlight: "success" },
              { id: "l4", x: 245, y: 210, label: "[c,a,b]", highlight: "success" },
              { id: "l5", x: 405, y: 210, label: "[b,c,a]", highlight: "success" },
              { id: "l6", x: 500, y: 210, label: "[c,b,a]", highlight: "success" }
            ],
            edges: [
              { from: "n1", to: "n2", label: "Y" },
              { from: "n1", to: "n3", label: "N" },
              { from: "n2", to: "l1", label: "Y" },
              { from: "n2", to: "n4", label: "N" },
              { from: "n3", to: "l2", label: "Y" },
              { from: "n3", to: "n5", label: "N" },
              { from: "n4", to: "l3", label: "Y" },
              { from: "n4", to: "l4", label: "N" },
              { from: "n5", to: "l5", label: "Y" },
              { from: "n5", to: "l6", label: "N" }
            ]
          },
          components: [
            { label: "Internal Nodes", desc: "Binary comparison tests (a ≤ b?) branching Yes/No." },
            { label: "Leaves (6 total)", desc: "Every one of the n! = 6 possible sorted permutations must appear as a reachable leaf." },
            { label: "Tree Height = 3", desc: "Since 2^2 = 4 < 6 <= 8 = 2^3, worst-case path length is at least ⌈log₂(3!)⌉ = 3." }
          ],
          walkthroughSteps: [
            "Compare a <= b at the root, splitting 6 permutations into two groups of 3.",
            "Test b <= c (left) or a <= c (right); lucky paths [a,b,c] and [b,a,c] finish in 2 comparisons.",
            "The remaining 2 permutations in each branch require a 3rd comparison (height = 3 = ⌈log₂ 6⌉)."
          ]
        },
        examples: [
          {
            title: "Stable Counting Sort for Small Integer Keys (Python)",
            description: "Sorts pairs by score while preserving original relative order of equal scores in O(n + k).",
            language: "python",
            code: `def stable_counting_sort(records, max_key):
    count = [0] * (max_key + 1)
    for _, key in records:
        count[key] += 1
    for i in range(1, max_key + 1):
        count[i] += count[i - 1]
    out = [None] * len(records)
    for name, key in reversed(records): # reverse loop preserves stability!
        count[key] -= 1
        out[count[key]] = (name, key)
    return out

data = [("Bob", 2), ("Ada", 3), ("Cal", 2)]
print(stable_counting_sort(data, 3))`,
            output: "[('Bob', 2), ('Cal', 2), ('Ada', 3)]"
          }
        ],
        comparisonTable: {
          title: "Sorting Paradigms Comparison",
          headers: ["Algorithm", "Best / Avg / Worst", "Space", "Stable?", "In-Place?"],
          rows: [
            ["Insertion Sort", "O(n) / O(n²) / O(n²)", "O(1)", "Yes", "Yes"],
            ["Merge Sort", "O(n log n) all cases", "O(n)", "Yes", "No"],
            ["QuickSort", "O(n log n) / O(n log n) / O(n²)", "O(log n)", "No", "Yes"],
            ["Heap Sort", "O(n log n) all cases", "O(1)", "No", "Yes"],
            ["Counting / Radix Sort", "O(n + k) / O(d(n + b))", "O(n + k)", "Yes", "No"]
          ]
        },
        prosCons: {
          advantages: [
            "Non-comparison sorts achieve O(n) linear time when keys are bounded integers or fixed-length strings.",
            "Stability guarantees multi-column sorting (sort by secondary key, then primary key)."
          ],
          disadvantages: [
            "Counting/Radix Sort fail or consume excessive memory when key universe k >> n."
          ],
          useCases: [
            "Python/Java object sorting (Timsort: stable hybrid Merge+Insertion), C++ std::sort (Introsort: Quick+Heap+Insertion)."
          ]
        },
        examPoints: [
          "Radix Sort MUST use a STABLE subroutine (usually Counting Sort) on each digit from least-significant to most-significant; unstable inner sort breaks it!",
          "Insertion Sort takes Θ(n + I) time, where I is the number of inversions in the input.",
          "Minimum comparisons to sort 4 elements = ⌈log₂(4!)⌉ = ⌈log₂ 24⌉ = 5 comparisons."
        ],
        relatedConceptIds: ["algo-merge-vs-quick-sort", "dsa-tree-heap-sort", "algo-binary-search"],
        quickRevision: [
          {
            id: "algo-rev-sp-1",
            type: "Technical",
            question: "Why does Radix Sort require its digit-level sorting pass to be stable?",
            answer: "Stability preserves the ordering established by earlier (less-significant) digit passes when higher digits tie.",
            explanation:
              "Without stability, sorting by the tens digit scrambles ties already ordered by the ones digit."
          },
          {
            id: "algo-rev-sp-2",
            type: "Output-Based",
            question: "What is the information-theoretic minimum number of comparisons required to sort 5 distinct numbers in the worst case?",
            answer: "7 comparisons (⌈log₂(5!)⌉ = ⌈log₂ 120⌉ = 7).",
            explanation:
              "Since 2⁶ = 64 < 120 <= 128 = 2⁷, any binary decision tree with 120 leaves has height at least 7."
          }
        ]
      },
      {
        id: "algo-merge-vs-quick-sort",
        title: "Merge Sort vs QuickSort: Design & Trade-Offs",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Sorting Trade-Offs",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Merge Sort and QuickSort are both $\\Theta(n \\log n)$ Divide-and-Conquer sorting algorithms that sit at opposite ends of the design spectrum: Merge Sort guarantees worst-case balance using $O(n)$ extra memory, whereas QuickSort partitions in-place with superior cache locality and $O(n^2)$ worst-case risk.",
        whyItExists:
          "Choosing between them (or combining them in Introsort/Timsort) illustrates real-world engineering trade-offs among worst-case bounds, auxiliary RAM, stability, linked-list friendliness, and CPU cache performance.",
        howItWorks:
          "**Merge Sort** divides blindly at midpoint `mid = (l+r)/2` in $O(1)$ and performs all ordering work during the $O(n)$ **Combine (Merge)** step using an auxiliary array. **QuickSort** performs all ordering work *before* recursing via an $O(n)$ **Divide (Partition)** step (Lomuto or Hoare) around a pivot, leaving two disjoint subarrays requiring zero combine work. Hybrid **Introsort** starts with QuickSort and switches to Heap Sort if recursion depth exceeds $2\\log_2 n$.",
        keyDetails: [
          "Cache Locality: QuickSort scans contiguous in-place segments and beats Merge Sort by ~2x in RAM for primitives.",
          "Stability & Linked Lists: Merge Sort is naturally stable and runs in O(1) extra space on linked lists (no random access needed!).",
          "Worst-case QuickSort O(n²) occurs on already-sorted / reverse-sorted arrays with naive first/last pivot; mitigated by Random Pivot, Median-of-Three, or 3-Way Partitioning (for duplicates).",
          "Space nuance: QuickSort still uses O(log n) average (O(n) worst-case) stack frames — tail-call elimination on the larger partition bounds stack strictly to O(log n)."
        ],
        workedExample: {
          title: "Lomuto Partition Trace in QuickSort on [10, 80, 30, 90, 40, 50, 70]",
          scenario:
            "Choose last element pivot = 70 (index 6) and scan j = 0..5 keeping boundary i for elements <= 70.",
          expectedOutcome:
            "Elements <= 70 (10, 30, 40, 50) swap leftward into indices 0..3; final pivot swap places 70 at index 4 -> [10, 30, 40, 50, 70, 90, 80]."
        },
        visual: {
          title: "QuickSort Lomuto Partitioning (Pivot = 70) vs Balanced Split",
          caption: "Lomuto places all elements <= 70 left of boundary i, locking pivot 70 into its final sorted index 4.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Initial Array (pivot = 70 at idx 6)",
                statusNote: "Boundary i = -1",
                cells: [
                  { label: "10", highlight: "dim" },
                  { label: "80", highlight: "dim" },
                  { label: "30", highlight: "dim" },
                  { label: "90", highlight: "dim" },
                  { label: "40", highlight: "dim" },
                  { label: "50", highlight: "dim" },
                  { label: "70 (P)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "After Scanning j = 0..3",
                statusNote: "10, 30 <= 70 moved left; 80, 90 shifted right",
                cells: [
                  { label: "10", highlight: "success" },
                  { label: "30", highlight: "success" },
                  { label: "80", highlight: "warn" },
                  { label: "90", highlight: "warn" },
                  { label: "40", highlight: "dim" },
                  { label: "50", highlight: "dim" },
                  { label: "70 (P)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "After j = 4..5 & Final Pivot Swap (idx 4 <-> idx 6)",
                statusNote: "70 locked at final index 4; recurse [0..3] & [5..6]",
                cells: [
                  { label: "10", highlight: "success" },
                  { label: "30", highlight: "success" },
                  { label: "40", highlight: "success" },
                  { label: "50", highlight: "success" },
                  { label: "70 (FIXED)", highlight: "accent" },
                  { label: "90", highlight: "warn" },
                  { label: "80", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Left Partition (≤ 70)", desc: "[10, 30, 40, 50] collected in-place without extra array allocation." },
            { label: "Fixed Pivot (70)", desc: "Lands at its exact final sorted rank (index 4) in O(n) comparisons." },
            { label: "Merge Sort Contrast", desc: "Merge Sort would split blindly at idx 3 -> [10,80,30,90] & [40,50,70], sorting then merging in O(n) buffer." }
          ],
          walkthroughSteps: [
            "Pick pivot = 70 (A[6]) with boundary i = -1.",
            "j=0 (10<=70): swap(0,0); j=1 (80>70): skip; j=2 (30<=70): swap(1,2) -> [10,30,80,90,40,50,70].",
            "j=4 (40<=70) and j=5 (50<=70) swap into indices 2 and 3, advancing i to 3.",
            "Swap pivot A[6]=70 with A[i+1]=A[4] -> [10, 30, 40, 50, 70, 90, 80] and recurse independently."
          ]
        },
        examples: [
          {
            title: "QuickSort with Tail-Call Optimization & Randomized Pivot (C++)",
            description: "Recurses only on smaller half to guarantee O(log n) worst-case stack space.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
#include <cstdlib>
using namespace std;

int partitionLomuto(vector<int>& a, int l, int r) {
    int pivotIdx = l + rand() % (r - l + 1);
    swap(a[pivotIdx], a[r]);
    int pivot = a[r], i = l - 1;
    for (int j = l; j < r; j++) {
        if (a[j] <= pivot) swap(a[++i], a[j]);
    }
    swap(a[i + 1], a[r]);
    return i + 1;
}

void quickSort(vector<int>& a, int l, int r) {
    while (l < r) {
        int p = partitionLomuto(a, l, r);
        if (p - l < r - p) { quickSort(a, l, p - 1); l = p + 1; }
        else               { quickSort(a, p + 1, r); r = p - 1; }
    }
}

int main() {
    vector<int> a = {10, 80, 30, 90, 40, 50, 70};
    quickSort(a, 0, a.size() - 1);
    for (int x : a) cout << x << " ";
    return 0;
}`,
            output: "10 30 40 50 70 80 90 "
          }
        ],
        comparisonTable: {
          title: "Merge Sort vs QuickSort vs Heap Sort",
          headers: ["Metric", "Merge Sort", "QuickSort", "Heap Sort"],
          rows: [
            ["Worst-Case Time", "Θ(n log n)", "Θ(n²) (mitigated by Introsort)", "Θ(n log n)"],
            ["Average-Case Speed", "Good (extra copying)", "Fastest (cache-friendly)", "Slower (random heap jumps)"],
            ["Extra Space", "O(n) array (O(1) linked list)", "O(log n) stack", "O(1) truly in-place"],
            ["Stability", "Stable", "Unstable", "Unstable"],
            ["External / Disk Sort", "Ideal (sequential streams)", "Poor", "Poor"]
          ]
        },
        prosCons: {
          advantages: [
            "Merge Sort: guaranteed O(n log n), stable, best for linked lists and external disk sorting.",
            "QuickSort: minimal memory footprint and fastest empirical speed on in-memory arrays."
          ],
          disadvantages: [
            "Merge Sort needs O(n) buffer on arrays; standard QuickSort degrades to O(n²) on adversarial inputs or all-equal arrays without 3-way partitioning."
          ],
          useCases: [
            "Merge Sort: database external merge-join, Python Timsort, Java Object Arrays.sort.",
            "QuickSort: C qsort / Java primitive Arrays.sort / C++ Introsort."
          ]
        },
        examPoints: [
          "On a singly linked list, Merge Sort runs in O(n log n) time and O(log n) stack space (NO O(n) buffer needed!).",
          "Hoare's partition scheme performs roughly 3x fewer swaps on average than Lomuto's scheme and handles duplicate arrays better.",
          "With all identical elements [5, 5, 5, 5, 5], naive Lomuto QuickSort runs in Θ(n²) worst-case time unless 3-way (Dutch National Flag) partitioning is used!"
        ],
        relatedConceptIds: ["algo-sorting-paradigms", "algo-randomized-algorithms", "dsa-tree-heap-sort"],
        quickRevision: [
          {
            id: "algo-rev-mq-1",
            type: "Scenario",
            question: "Which sorting algorithm is preferred for sorting a 10 GB file on disk that cannot fit in 1 GB RAM?",
            answer: "External Multi-Way Merge Sort.",
            explanation:
              "Merge Sort reads and merges sorted runs sequentially from disk, avoiding random disk seeks that cripple QuickSort and Heap Sort."
          },
          {
            id: "algo-rev-mq-2",
            type: "Technical",
            question: "What triggers Introsort (used in C++ std::sort) to switch from QuickSort to Heap Sort?",
            answer: "When QuickSort recursion depth exceeds 2·⌊log₂ n⌋.",
            explanation:
              "This guarantees O(n log n) worst-case runtime while keeping QuickSort's fast average-case speed."
          }
        ]
      },
      {
        id: "algo-string-matching",
        title: "Exact String Matching & Naive Pattern Search",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "String Matching",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Exact string matching finds all starting shifts $s \\in [0, n - m]$ where a pattern $P[0..m-1]$ occurs contiguously inside a text $T[0..n-1]$.",
        whyItExists:
          "Substring search underpins text editors, DNA sequence alignment, intrusion detection signatures, and compilers; analyzing the Naive $O(nm)$ baseline reveals exactly what redundant work KMP, Rabin-Karp, and Boyer-Moore eliminate.",
        howItWorks:
          "The Naive string matcher slides a window of length $m$ across all $n - m + 1$ valid shifts $s = 0, 1, \\dots, n - m$, comparing $T[s + j]$ with $P[j]$ from left to right. On the first mismatch at $j$, it resets $j = 0$ and increments $s$ by $1$, completely forgetting the prefix characters $T[s..s+j-1]$ it just successfully matched!",
        keyDetails: [
          "Worst-case Naive complexity is Θ((n - m + 1)·m) = Θ(nm), triggered by repetitive inputs like T = 'AAAA...AB' and P = 'AAAB'.",
          "Best/Random-text average case of Naive matching is O(n) when alphabet size |Σ| >= 2 because most shifts fail on the 1st or 2nd character.",
          "Zero preprocessing time O(1) and zero auxiliary space O(1), making Naive competitive for tiny patterns when text isn't repetitive.",
          "Three optimization paths: (1) Prefix-failure automata -> KMP O(n+m), (2) Rolling hash -> Rabin-Karp O(n+m) avg, (3) Right-to-left skip -> Boyer-Moore O(n/m) sublinear best."
        ],
        workedExample: {
          title: "Naive Matching of P = 'ABAB' in T = 'ABACABAB'",
          scenario:
            "Slide P (m = 4) over T (n = 8) across shifts s = 0..4 and count character comparisons.",
          expectedOutcome:
            "s=0: matches 'ABA', fails at j=3 ('C'!='B', 4 cmps). s=1,2,3: fail immediately at j=0 or j=1 (1+1+1 cmps). s=4: matches 'ABAB' (4 cmps). Total = 11 comparisons; match at index 4."
        },
        visual: {
          title: "Naive Sliding Shift Trace: P = 'ABAB' in T = 'ABACABAB'",
          caption: "Naive matching discards matched prefix 'ABA' at s=0 and re-checks every single intermediate shift s=1, 2, 3.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Shift s = 0: Mismatch at j = 3 ('C' ≠ 'B')",
                statusNote: "4 comparisons wasted; Naive forgets 'ABA' and shifts by +1",
                cells: [
                  { label: "0:A ✓", highlight: "success" },
                  { label: "1:B ✓", highlight: "success" },
                  { label: "2:A ✓", highlight: "success" },
                  { label: "3:C ≠ B", highlight: "warn" },
                  { label: "4:A", highlight: "dim" },
                  { label: "5:B", highlight: "dim" },
                  { label: "6:A", highlight: "dim" },
                  { label: "7:B", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Shifts s = 1, 2, 3: Re-scanning Already-Read Characters",
                statusNote: "s=1 ('B'≠'A'), s=2 ('A'=='A','C'≠'B'), s=3 ('C'≠'A')",
                cells: [
                  { label: "0:A", highlight: "dim" },
                  { label: "1:B ✗", highlight: "warn" },
                  { label: "2:A ✗", highlight: "warn" },
                  { label: "3:C ✗", highlight: "warn" },
                  { label: "4:A", highlight: "dim" },
                  { label: "5:B", highlight: "dim" },
                  { label: "6:A", highlight: "dim" },
                  { label: "7:B", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Shift s = 4: Full Match Found!",
                statusNote: "Matches T[4..7] = 'ABAB' in 4 comparisons",
                cells: [
                  { label: "0:A", highlight: "dim" },
                  { label: "1:B", highlight: "dim" },
                  { label: "2:A", highlight: "dim" },
                  { label: "3:C", highlight: "dim" },
                  { label: "4:A ✓", highlight: "success" },
                  { label: "5:B ✓", highlight: "success" },
                  { label: "6:A ✓", highlight: "success" },
                  { label: "7:B ✓", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Shift s = 0", desc: "Matches 3 characters ('ABA') before hitting 'C' != 'B'." },
            { label: "Redundant Shifts s = 1..3", desc: "Naive algorithm re-reads T[1..3] because it stores no pattern state." },
            { label: "Match s = 4", desc: "Succeeds across indices 4..7." }
          ],
          walkthroughSteps: [
            "At s = 0, compare P[0..3] with T[0..3]: 'A','B','A' match, then T[3]='C' fails against P[3]='B'.",
            "Naive advances by 1 to s = 1 ('B'!='A'), s = 2 ('AC'!='AB'), and s = 3 ('C'!='A'), doing needless re-reads.",
            "At s = 4, all 4 characters T[4..7] match P = 'ABAB', reporting valid shift 4."
          ]
        },
        examples: [
          {
            title: "Naive String Matcher (C)",
            description: "Zero-preprocessing exact substring finder.",
            language: "c",
            code: `#include <stdio.h>
#include <string.h>

void naiveSearch(const char *T, const char *P) {
    int n = strlen(T), m = strlen(P);
    for (int s = 0; s <= n - m; s++) {
        int j = 0;
        while (j < m && T[s + j] == P[j]) j++;
        if (j == m) printf("Pattern found at shift %d\\n", s);
    }
}

int main() {
    naiveSearch("ABACABAB", "ABAB");
    return 0;
}`,
            output: "Pattern found at shift 4"
          }
        ],
        comparisonTable: {
          title: "Exact String Matching Algorithms Overview",
          headers: ["Algorithm", "Preprocessing", "Matching Time", "Space", "Core Idea"],
          rows: [
            ["Naive", "O(1)", "O(nm) worst / O(n) avg", "O(1)", "Slide by +1 and rescan"],
            ["KMP", "Θ(m)", "Θ(n)", "Θ(m)", "LPS prefix-suffix fallback (never backtracks text i)"],
            ["Rabin-Karp", "Θ(m)", "O(n+m) avg / O(nm) worst", "O(1)", "Rolling modular polynomial hash"],
            ["Boyer-Moore", "Θ(m + |Σ|)", "O(n/m) best / O(nm) worst", "O(m + |Σ|)", "Right-to-left scan + Bad-Char & Good-Suffix skips"]
          ]
        },
        prosCons: {
          advantages: [
            "Zero preprocessing cost and O(1) memory.",
            "Fast on short patterns over uniform random text."
          ],
          disadvantages: [
            "Degrades to Θ(nm) on repetitive texts (e.g., genomic 'AAAA...' or binary strings)."
          ],
          useCases: [
            "Short single-pattern scans and baseline comparison against KMP/Boyer-Moore."
          ]
        },
        examPoints: [
          "Worst-case number of comparisons for Naive search is m(n - m + 1), occurring when T = aⁿ and P = a^(m-1)b.",
          "When all characters in P are distinct, Naive search actually runs in O(n) total comparisons (why? after matching k chars, you can safely jump by k!)."
        ],
        relatedConceptIds: ["algo-kmp", "algo-rabin-karp", "algo-boyer-moore", "dsa-arr-sliding-window"],
        quickRevision: [
          {
            id: "algo-rev-sm-1",
            type: "Technical",
            question: "What input pair triggers the worst-case Θ(nm) comparisons in Naive string matching?",
            answer: "Repetitive text and pattern such as T = 'AAAAAAAAAB' (n chars) and P = 'AAAB' (m chars).",
            explanation:
              "Every shift matches the first m - 1 characters before failing on the last character, doing m comparisons per shift."
          },
          {
            id: "algo-rev-sm-2",
            type: "Conceptual",
            question: "If all characters in pattern P are distinct, how fast does a smart shift after mismatch run?",
            answer: "O(n) time, because a mismatch at index j allows jumping the shift forward by max(1, j).",
            explanation:
              "No prefix of P[0..j-1] can match P[0] when all characters are unique."
          }
        ]
      },
      {
        id: "algo-kmp",
        title: "Knuth-Morris-Pratt (KMP) Algorithm & LPS Array",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "String Matching",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "The Knuth-Morris-Pratt (KMP) algorithm searches a pattern $P$ of length $m$ in a text $T$ of length $n$ in strict worst-case $\\Theta(n + m)$ time by precomputing a Longest Proper Prefix-Suffix (LPS / $\\pi$) table so text index $i$ never moves backward.",
        whyItExists:
          "Naive matching stalls to $O(nm)$ on repetitive DNA/binary strings because it re-scans matched text characters after every mismatch; KMP reuses the already-matched prefix of $P$ in guaranteed linear time, making it immune to adversarial inputs.",
        howItWorks:
          "First, compute `LPS[0..m-1]` in $\\Theta(m)$ time, where `LPS[k]` is the length of the longest **proper** prefix of `P[0..k]` that is also a suffix of `P[0..k]` (so `LPS[0] = 0`). During matching, keep text pointer `i` and pattern pointer `j`: if `T[i] == P[j]`, advance both `i++`, `j++`. On mismatch (`T[i] != P[j]`), if `j > 0`, simply fall back `j = LPS[j - 1]` without decrementing `i`; if `j == 0`, advance `i++`. Amortized analysis proves `j` increases at most $n$ times, bounding total fallbacks to $n$.",
        keyDetails: [
          "Text pointer i is strictly non-decreasing (streaming-friendly: works on files/sockets without buffering the whole text!).",
          "Proper prefix means strictly shorter than the substring itself (e.g., for 'ABA', proper prefixes are '', 'A', 'AB'; longest prefix-suffix is 'A' -> LPS = 1).",
          "In LPS construction, if P[i] != P[len] and len > 0, you MUST loop/fallback `len = LPS[len - 1]`, NOT `len = 0`!",
          "Total runtime: Θ(m) preprocessing + Θ(n) search = Θ(n + m) worst-case, regardless of alphabet size."
        ],
        workedExample: {
          title: "KMP Search with P = 'ABABC' inside T = 'ABABDABABC'",
          scenario:
            "Build LPS for P = 'ABABC' and trace matching against T = 'ABABDABABC' across mismatches.",
          expectedOutcome:
            "LPS('ABABC') = [0, 0, 1, 2, 0]. At i=4, j=4 ('D' != 'C'), KMP jumps j = LPS[3] = 2 (keeping 'AB'!), checks T[4]='D' != P[2]='A' -> j=0 -> i=5. Then T[5..9] matches 'ABABC', reporting match at index 5."
        },
        visual: {
          title: "KMP LPS Fallback Trace: P = 'ABABC' in T = 'ABABDABABC'",
          caption: "Text index i never moves backward; mismatch at j=4 reuses matched suffix 'AB' via j = LPS[3] = 2.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Precompute LPS Table for P = 'ABABC'",
                statusNote: "P[0..3]='ABAB' has proper prefix=suffix 'AB' (len 2)",
                cells: [
                  { label: "0:A -> 0", highlight: "dim" },
                  { label: "1:B -> 0", highlight: "dim" },
                  { label: "2:A -> 1", highlight: "accent" },
                  { label: "3:B -> 2", highlight: "success" },
                  { label: "4:C -> 0", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Match i=0..3, Mismatch at i=4, j=4 ('D' ≠ 'C')",
                statusNote: "Fallback j = LPS[3] = 2 (keep 'AB' aligned at T[2..3])",
                cells: [
                  { label: "T[0]:A", highlight: "dim" },
                  { label: "T[1]:B", highlight: "dim" },
                  { label: "T[2]:A (reuse)", highlight: "accent" },
                  { label: "T[3]:B (reuse)", highlight: "accent" },
                  { label: "T[4]:D ≠ C", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Compare T[4]='D' vs P[2]='A' -> j=LPS[1]=0 -> i=5",
                statusNote: "Advance i=5..9 -> matches P[0..4] = 'ABABC'!",
                cells: [
                  { label: "5:A ✓", highlight: "success" },
                  { label: "6:B ✓", highlight: "success" },
                  { label: "7:A ✓", highlight: "success" },
                  { label: "8:B ✓", highlight: "success" },
                  { label: "9:C ✓ (idx 5)", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "LPS[3] = 2", desc: "Longest proper prefix of 'ABAB' that is also a suffix is 'AB' of length 2." },
            { label: "Zero Text Backtrack", desc: "i stays at 4 during j = 4 -> 2 -> 0 transitions." },
            { label: "Amortized O(n) Proof", desc: "Each while-fallback decreases j >= 1, and j only increases when i advances (<= n times)." }
          ],
          walkthroughSteps: [
            "Compute LPS for 'ABABC': 'A'->0, 'AB'->0, 'ABA'->1 ('A'), 'ABAB'->2 ('AB'), 'ABABC'->0.",
            "Match T[0..3]='ABAB' against P[0..3]; at i=4, T[4]='D' mismatches P[4]='C'.",
            "Set j = LPS[3] = 2 (no need to re-compare T[2..3]='AB'); T[4]='D' != P[2]='A', so j = LPS[1] = 0, then i increments to 5.",
            "T[5..9] matches P[0..4] cleanly, outputting start index 5."
          ]
        },
        examples: [
          {
            title: "KMP LPS & Search Implementation (Python)",
            description: "Complete Θ(n + m) KMP algorithm printing LPS array and match indices.",
            language: "python",
            code: `def build_lps(P):
    lps = [0] * len(P)
    length, i = 0, 1
    while i < len(P):
        if P[i] == P[length]:
            length += 1
            lps[i] = length
            i += 1
        elif length > 0:
            length = lps[length - 1]
        else:
            lps[i] = 0
            i += 1
    return lps

def kmp_search(T, P):
    lps = build_lps(P)
    print("LPS:", lps)
    i = j = 0
    while i < len(T):
        if T[i] == P[j]:
            i += 1; j += 1
            if j == len(P):
                print("Match at index:", i - j)
                j = lps[j - 1]
        elif j > 0:
            j = lps[j - 1]
        else:
            i += 1

kmp_search("ABABDABABC", "ABABC")`,
            output: `LPS: [0, 0, 1, 2, 0]
Match at index: 5`
          }
        ],
        complexity: {
          timeBest: "Θ(n + m)",
          timeAverage: "Θ(n + m)",
          timeWorst: "Θ(n + m)",
          space: "Θ(m) for LPS array",
          notes: "Worst-case linear time independent of alphabet size |Σ|."
        },
        prosCons: {
          advantages: [
            "Strict Θ(n + m) worst-case guarantee (immune to pathological inputs).",
            "Processes text strictly left-to-right (ideal for network streams)."
          ],
          disadvantages: [
            "Always inspects every text character (at least n comparisons), unlike Boyer-Moore which can skip characters."
          ],
          useCases: [
            "Worst-case real-time text scanning, finding smallest repeating period of a string (n - LPS[n-1] if it divides n)."
          ]
        },
        examPoints: [
          "Smallest period of string S of length n: if n % (n - LPS[n-1]) == 0, then S repeats a block of length n - LPS[n-1]!",
          "For P = 'AAAA', LPS = [0, 1, 2, 3]; for P = 'ABCDE', LPS = [0, 0, 0, 0, 0].",
          "KMP never decrements text pointer i; at most 2n comparisons occur during search."
        ],
        relatedConceptIds: ["algo-string-matching", "algo-boyer-moore", "algo-rabin-karp"],
        quickRevision: [
          {
            id: "algo-rev-kmp-1",
            type: "Output-Based",
            question: "Compute the LPS (prefix function) array for the pattern P = 'AABAAAB'.",
            answer: "[0, 1, 0, 1, 2, 2, 3].",
            explanation:
              "P[0..5]='AABAAA': at index 5, 'AA' matches 'AA' (not 'AAA', so fallback len 3->1->2 gives 2!); at index 6, 'AAB' matches 'AAB' -> 3."
          },
          {
            id: "algo-rev-kmp-2",
            type: "Technical",
            question: "Why is KMP worst-case time Θ(n + m) even though the inner fallback `j = LPS[j - 1]` sits inside the outer loop?",
            answer: "Each fallback decreases j by at least 1, and j can only be incremented at most n times (once per i++).",
            explanation:
              "By potential-method amortized analysis, total fallbacks across the entire search cannot exceed n."
          }
        ]
      },
      {
        id: "algo-rabin-karp",
        title: "Rabin-Karp Rolling Hash Algorithm",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "String Matching",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Rabin-Karp uses a polynomial **rolling hash** to convert each $m$-character window of $T$ into a numeric fingerprint in $O(1)$ amortized update time, performing exact character comparisons only when hashes match.",
        whyItExists:
          "Hashing turns string comparison into an $O(1)$ integer check, and unlike KMP or Boyer-Moore, Rabin-Karp naturally generalizes to **2D pattern matching** (finding a matrix inside a larger matrix) and **multi-pattern** plagiarism detection.",
        howItWorks:
          "Treat strings over alphabet size $d$ as base-$d$ integers modulo a large prime $q$. Precompute $h = d^{m-1} \\bmod q$, pattern hash $p$, and first window hash $t_0$ via Horner's rule in $\\Theta(m)$. At shift $s$: if $t_s == p$, verify character-by-character `T[s..s+m-1] == P` to guard against hash collisions (**spurious hits**). Then slide to $t_{s+1}$ in $O(1)$: $t_{s+1} = (d(t_s - T[s]\\cdot h) + T[s+m]) \\bmod q$ (keeping positive remainder).",
        keyDetails: [
          "Average / Expected time: O(n + m) when prime q is large enough that spurious hits occur with probability ~1/q.",
          "Worst-case time: Θ(nm) if every window collides modulo q (e.g., adversarial collisions or tiny q).",
          "Using double hashing (two independent primes q₁, q₂) slashes collision probability below 10⁻¹⁸.",
          "Horner's rule avoids exponentiation overflow when computing initial hashes."
        ],
        workedExample: {
          title: "Rolling Hash Trace for P = '37' in T = '261537' (d = 10, q = 11)",
          scenario:
            "Use base d = 10, modulus q = 11, high multiplier h = 10^(2-1) mod 11 = 10. Pattern hash p = 37 mod 11 = 4.",
          expectedOutcome:
            "s=0 ('26'): hash=4 == p -> Spurious Hit! s=1 ('61'): hash=6. s=2 ('15'): hash=4 == p -> Spurious Hit! s=3 ('53'): hash=9. s=4 ('37'): hash=4 == p -> Exact Match at index 4!"
        },
        visual: {
          title: "Rabin-Karp Rolling Hash Windows (P = '37', h(P) = 4 mod 11)",
          caption: "O(1) sliding update t_{s+1} = (10(t_s - T[s]·10) + T[s+2]) mod 11 flags collisions ('26', '15') vs exact match ('37').",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "s = 0: Window '26'",
                statusNote: "26 mod 11 = 4 == p -> Check chars: '26' ≠ '37' (Spurious Hit)",
                cells: [
                  { label: "26 (h=4)", highlight: "warn" },
                  { label: "1", highlight: "dim" },
                  { label: "5", highlight: "dim" },
                  { label: "3", highlight: "dim" },
                  { label: "7", highlight: "dim" }
                ]
              },
              {
                stepTitle: "s = 1 ('61') -> s = 2 ('15')",
                statusNote: "61 mod 11 = 6 (skip); 15 mod 11 = 4 -> Spurious Hit ('15' ≠ '37')",
                cells: [
                  { label: "2", highlight: "dim" },
                  { label: "61 (h=6)", highlight: "dim" },
                  { label: "15 (h=4)", highlight: "warn" },
                  { label: "3", highlight: "dim" },
                  { label: "7", highlight: "dim" }
                ]
              },
              {
                stepTitle: "s = 3 ('53') -> s = 4 ('37')",
                statusNote: "53 mod 11 = 9 (skip); 37 mod 11 = 4 -> Verify '37' == '37' MATCH!",
                cells: [
                  { label: "2", highlight: "dim" },
                  { label: "6", highlight: "dim" },
                  { label: "1", highlight: "dim" },
                  { label: "53 (h=9)", highlight: "dim" },
                  { label: "37 (h=4) ✓", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Rolling Update O(1)", desc: "Subtracts outgoing digit T[s]·h, shifts left ×d, adds incoming digit T[s+m]." },
            { label: "Spurious Hit", desc: "Distinct substrings ('26', '15') sharing hash 4 mod 11; rejected by char-by-char check." },
            { label: "Exact Match", desc: "Window '37' at s = 4 passes both hash and character equality." }
          ],
          walkthroughSteps: [
            "Compute pattern hash p = 37 mod 11 = 4 and window s=0 hash t₀ = 26 mod 11 = 4 (spurious hit).",
            "Roll to s=1 ('61'): (10*(4 - 2*10) + 1) mod 11 = 6 ≠ 4 (instant skip without char comparison).",
            "Roll to s=2 ('15'): hash = 4 (spurious hit rejected); roll to s=3 ('53'): hash = 9 (skip).",
            "Roll to s=4 ('37'): hash = 4 matches p and character check confirms '37' == '37' at index 4."
          ]
        },
        examples: [
          {
            title: "Rabin-Karp Matcher Counting Spurious Hits (Python)",
            description: "Implements modular rolling hash matching the d=10, q=11 worked example.",
            language: "python",
            code: `def rabin_karp(T, P, d=10, q=11):
    n, m = len(T), len(P)
    h = pow(d, m - 1, q)
    p = t = 0
    for i in range(m):
        p = (d * p + int(P[i])) % q
        t = (d * t + int(T[i])) % q
    for s in range(n - m + 1):
        if p == t:
            if T[s:s+m] == P:
                print(f"s={s}: EXACT MATCH ('{T[s:s+m]}')")
            else:
                print(f"s={s}: Spurious hit ('{T[s:s+m]}', hash={t})")
        if s < n - m:
            t = (d * (t - int(T[s]) * h) + int(T[s + m])) % q

rabin_karp("261537", "37")`,
            output: `s=0: Spurious hit ('26', hash=4)
s=2: Spurious hit ('15', hash=4)
s=4: EXACT MATCH ('37')`
          }
        ],
        complexity: {
          timeBest: "O(n + m)",
          timeAverage: "O(n + m)",
          timeWorst: "O(nm) (if all shifts collide)",
          space: "O(1) (O(k) for k-pattern hash set)",
          notes: "Using a random prime q or double-hashing prevents adversarial hash-flooding collisions."
        },
        prosCons: {
          advantages: [
            "Extends effortlessly to k-pattern search (store pattern hashes in a HashSet) and 2D grid matching.",
            "Simple O(1) space and clean sliding-window arithmetic."
          ],
          disadvantages: [
            "Worst-case O(nm) under heavy hash collisions; requires modulo/overflow care in C/C++/Java."
          ],
          useCases: [
            "Plagiarism detection (MOSS / document fingerprinting), bioinformatics k-mer lookup, and 2D submatrix search."
          ]
        },
        examPoints: [
          "Classic GATE question: count spurious hits in Rabin-Karp for numeric T, P, and modulus q (never forget to subtract actual matches from total hash hits!).",
          "Always handle negative intermediate values in C/Java modulo via `((t % q) + q) % q`.",
          "Rabin-Karp beats KMP when searching for a dictionary of k patterns of the same length simultaneously."
        ],
        relatedConceptIds: ["algo-string-matching", "algo-modular-arithmetic", "dsa-arr-sliding-window"],
        quickRevision: [
          {
            id: "algo-rev-rk-1",
            type: "Output-Based",
            question: "For T = '31415926535', P = '26', and q = 11 (base 10), how many spurious hits occur?",
            answer: "3 spurious hits (and 1 exact match).",
            explanation:
              "26 mod 11 = 4. Two-digit windows mod 11: 31(9), 14(3), 41(8), 15(4 - spurious), 59(4 - spurious), 92(4 - spurious), 26(4 - EXACT), 65(10), 53(9), 35(2). Total hash=4 windows: 4, minus 1 exact = 3 spurious."
          },
          {
            id: "algo-rev-rk-2",
            type: "Scenario",
            question: "Why is Rabin-Karp preferred over KMP for multi-pattern plagiarism detection?",
            answer: "A single rolling scan of the document checks hashes against a hash set of all k patterns in O(1) per window.",
            explanation:
              "KMP would need to run k separate scans or build an Aho-Corasick automaton, whereas Rabin-Karp hashes the text once."
          }
        ]
      },
      {
        id: "algo-boyer-moore",
        title: "Boyer-Moore Algorithm (Bad Character & Good Suffix)",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "String Matching",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "Boyer-Moore scans the pattern from **right to left** at each alignment and combines two preprocessing heuristics — **Bad Character** and **Good Suffix** — to leap over large portions of text without inspecting every character.",
        whyItExists:
          "In natural-language and large-alphabet search, scanning left-to-right wastes time reading every character even when the last character of a window doesn't appear anywhere in the pattern; Boyer-Moore achieves sublinear $O(n/m)$ best-case speed.",
        howItWorks:
          "Align `P[0..m-1]` at shift `s` and compare indices `j = m - 1` down to `0`. Upon a mismatch at `T[s + j] != P[j]`: (1) **Bad Character Rule**: look up `last[T[s + j]]` (rightmost position of mismatched text char in `P`, or `-1` if absent) and shift by `max(1, j - last[T[s + j]])`. (2) **Good Suffix Rule**: if a suffix `P[j+1..m-1]` matched before failing, shift to align the next occurrence of that suffix inside `P` (or a matching prefix of `P`). Take the maximum of both shifts.",
        keyDetails: [
          "Sublinear O(n/m) best/typical runtime when pattern tail characters rarely appear in text (standard in GNU `grep`).",
          "Right-to-left comparison is essential: if T[s + m - 1] isn't in P at all, we skip all m characters after a SINGLE comparison!",
          "Simplified Boyer-Moore-Horspool uses only the Bad Character shift keyed on T[s + m - 1], saving Good Suffix complexity.",
          "With Galil's rule + Good Suffix, worst-case time is O(n + m) (or O(nm) without Good Suffix)."
        ],
        workedExample: {
          title: "Boyer-Moore Bad-Character Skips for P = 'TCAT' in T = 'GCTCGTCAT'",
          scenario:
            "Precompute last['T']=3, last['C']=1, last['A']=2 (others = -1). Match P (m=4) in T (n=9) right-to-left.",
          expectedOutcome:
            "s=0 ('GCTC'): T[3]='C' != P[3]='T' -> shift = 3 - last['C'] = 3 - 1 = +2. s=2 ('TCGT'): T[5]='T'==P[3], then T[4]='G' != P[2]='A' -> 'G' absent (-1), shift = 2 - (-1) = +3. s=5 ('TCAT'): all 4 chars match right-to-left -> Match at index 5 in just 7 comparisons!"
        },
        visual: {
          title: "Boyer-Moore Right-to-Left Shifts: P = 'TCAT' in T = 'GCTCGTCAT'",
          caption: "Comparing from the right tail enables multi-character leaps (+2 then +3) straight to index 5.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "s = 0 ('GCTC' vs 'TCAT'): Check j = 3 -> 'C' ≠ 'T'",
                statusNote: "last['C'] = 1 in P -> shift = max(1, 3 - 1) = +2",
                cells: [
                  { label: "0:G", highlight: "dim" },
                  { label: "1:C", highlight: "dim" },
                  { label: "2:T", highlight: "dim" },
                  { label: "3:C ≠ T", highlight: "warn" },
                  { label: "4:G", highlight: "dim" },
                  { label: "5:T", highlight: "dim" },
                  { label: "6:C", highlight: "dim" },
                  { label: "7:A", highlight: "dim" },
                  { label: "8:T", highlight: "dim" }
                ]
              },
              {
                stepTitle: "s = 2 ('TCGT' vs 'TCAT'): j=3 ✓, j=2 -> 'G' ≠ 'A'",
                statusNote: "'G' not in P (last=-1) -> shift = 2 - (-1) = +3",
                cells: [
                  { label: "0:G", highlight: "dim" },
                  { label: "1:C", highlight: "dim" },
                  { label: "2:T", highlight: "dim" },
                  { label: "3:C", highlight: "dim" },
                  { label: "4:G ≠ A", highlight: "warn" },
                  { label: "5:T ✓", highlight: "accent" },
                  { label: "6:C", highlight: "dim" },
                  { label: "7:A", highlight: "dim" },
                  { label: "8:T", highlight: "dim" }
                ]
              },
              {
                stepTitle: "s = 5 ('TCAT' vs 'TCAT'): j = 3, 2, 1, 0 all match!",
                statusNote: "MATCH at index 5 in only 7 total character probes",
                cells: [
                  { label: "0:G", highlight: "dim" },
                  { label: "1:C", highlight: "dim" },
                  { label: "2:T", highlight: "dim" },
                  { label: "3:C", highlight: "dim" },
                  { label: "4:G", highlight: "dim" },
                  { label: "5:T ✓", highlight: "success" },
                  { label: "6:C ✓", highlight: "success" },
                  { label: "7:A ✓", highlight: "success" },
                  { label: "8:T ✓", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Right-to-Left Probe", desc: "Mismatching early at j = m - 1 yields maximum skip distance." },
            { label: "Bad-Char Jump (+2)", desc: "Aligns T[3]='C' directly under P[1]='C' in one jump." },
            { label: "Absent-Char Jump (+3)", desc: "'G' does not exist in 'TCAT', jumping completely past index 4." }
          ],
          walkthroughSteps: [
            "Precompute last-occurrence positions for P='TCAT': T->3, A->2, C->1.",
            "At s=0, compare rightmost j=3: T[3]='C' != P[3]='T'. Shift by 3 - 1 = 2 to s=2.",
            "At s=2, j=3 matches ('T'=='T'), then j=2 mismatches T[4]='G' != P[2]='A'. Since 'G' is absent, shift by 2 - (-1) = 3 to s=5.",
            "At s=5, right-to-left checks j=3,2,1,0 all succeed, reporting match at index 5."
          ]
        },
        examples: [
          {
            title: "Boyer-Moore Bad-Character Search (Python)",
            description: "Clean Bad-Character implementation demonstrating right-to-left skips.",
            language: "python",
            code: `def boyer_moore_bad_char(T, P):
    n, m = len(T), len(P)
    last = {ch: idx for idx, ch in enumerate(P)}
    s = 0
    while s <= n - m:
        j = m - 1
        while j >= 0 and P[j] == T[s + j]:
            j -= 1
        if j < 0:
            print("Match at shift:", s)
            s += (m - last.get(T[s + m], -1)) if s + m < n else 1
        else:
            s += max(1, j - last.get(T[s + j], -1))

boyer_moore_bad_char("GCTCGTCAT", "TCAT")`,
            output: "Match at shift: 5"
          }
        ],
        complexity: {
          timeBest: "O(n / m) (sublinear!)",
          timeAverage: "O(n / m) on large alphabets",
          timeWorst: "O(nm) Bad-Char only / O(n + m) with Good Suffix + Galil rule",
          space: "O(|Σ| + m)",
          notes: "Fastest in practice for long patterns over ASCII/UTF-8 text."
        },
        prosCons: {
          advantages: [
            "Sublinear O(n/m) performance — longer patterns actually run FASTER!",
            "Industry workhorse behind `grep` and modern text editors."
          ],
          disadvantages: [
            "Full Good Suffix table construction is intricate; degrades on tiny binary alphabets unless Good Suffix is included."
          ],
          useCases: [
            "Command-line search (`grep`), IDE find-in-files, and antivirus/IDS signature scanning."
          ]
        },
        examPoints: [
          "Unlike KMP and Naive, Boyer-Moore compares the pattern RIGHT-TO-LEFT (`j = m - 1` down to `0`).",
          "Bad Character shift alone can be negative if `last[ch] > j`, which is why `max(1, j - last[ch])` is mandatory!",
          "Longer patterns allow larger skips in Boyer-Moore -> best-case Ω(n/m) comparisons."
        ],
        relatedConceptIds: ["algo-string-matching", "algo-kmp", "algo-rabin-karp"],
        quickRevision: [
          {
            id: "algo-rev-bm-1",
            type: "Conceptual",
            question: "Why does Boyer-Moore achieve O(n/m) best-case time instead of Ω(n)?",
            answer: "By scanning right-to-left, a mismatch on T[s+m-1] not in P skips all m characters in a single comparison.",
            explanation:
              "For example, searching for a 10-char pattern across text that lacks its last character inspects only 1 out of every 10 characters."
          },
          {
            id: "algo-rev-bm-2",
            type: "Technical",
            question: "Why must Bad Character shift compute `max(1, j - last[T[s+j]])` rather than just `j - last[T[s+j]]`?",
            answer: "If the mismatched character appears in P to the RIGHT of j (last > j), `j - last` would be negative or zero and move the pattern backward!",
            explanation:
              "Using `max(1, ...)` guarantees forward progress; Good Suffix handles larger valid shifts when Bad Character gives 1."
          }
        ]
      }
    ]
  },
  {
    id: "algo-t-graph-number-theory",
    title: "Graph Algorithms & Number Theory",
    moduleId: "algo-mod-classical",
    moduleTitle: "Module 3 · Searching, Sorting & String Matching",
    summary:
      "Algorithmic graph design (DAG topological sorting, shortest-path selection, MST cut property) paired with classical number theory (GCD, Euclidean & Extended Euclidean, modular arithmetic, primality, and Sieve of Eratosthenes).",
    concepts: [
      {
        id: "algo-graph-algorithms",
        title: "Algorithmic Graph Paradigms & Topological Sort",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Graph Algorithms",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Graph algorithms model pairwise relationships $G = (V, E)$ to solve connectivity, ordering (Topological Sort), shortest-path, spanning-tree, and network-flow problems in polynomial time.",
        whyItExists:
          "Software build dependency graphs, task schedulers, compiler instruction DAGs, and road networks naturally form graphs where choosing the right algorithmic paradigm ($O(V+E)$ traversal vs $O(E \\log V)$ greedy vs $O(V^3)$ DP) prevents timeouts.",
        howItWorks:
          "For Directed Acyclic Graphs (DAGs), **Kahn's Topological Sort** computes every vertex's `inDegree`, pushes all vertices with `inDegree == 0` into a queue, and repeatedly pops a vertex `u`, appends it to the ordering, and decrements `inDegree[v]` for each outgoing edge `u -> v` (enqueuing `v` when `inDegree[v]` hits `0`). If fewer than `|V|` vertices are output, the graph contains a directed cycle.",
        keyDetails: [
          "Topological ordering exists IF AND ONLY IF the directed graph is a DAG (acyclic).",
          "BFS/DFS/Kahn's all run in O(V + E) on adjacency lists vs O(V²) on adjacency matrices.",
          "Cycle detection: undirected graphs check visited parent != neighbor; directed graphs track 3 colors (White/Gray/Black) in DFS or Kahn's processed count < V.",
          "Strongly Connected Components (Kosaraju / Tarjan) condense any directed graph into a DAG of SCCs in O(V + E)."
        ],
        workedExample: {
          title: "Kahn's Topological Ordering on a 5-Task Build DAG",
          scenario:
            "Tasks with prerequisites: A->C, B->C, C->D, D->E (initial in-degrees: A=0, B=0, C=2, D=1, E=1).",
          expectedOutcome:
            "Queue starts with [A, B]. Pop A (C inDeg->1); pop B (C inDeg->0, push C); pop C (D inDeg->0, push D); pop D (E inDeg->0, push E); pop E -> Topological order [A, B, C, D, E]."
        },
        visual: {
          title: "5-Node Dependency DAG & Kahn's In-Degree Reduction",
          caption: "Vertices enter the execution queue only once all prerequisite incoming edges have been resolved (inDeg = 0).",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "A", x: 80, y: 55, label: "A", sub: "in=0 (1st)", highlight: "success" },
              { id: "B", x: 80, y: 155, label: "B", sub: "in=0 (2nd)", highlight: "success" },
              { id: "C", x: 225, y: 105, label: "C", sub: "in=2 -> 0", highlight: "accent" },
              { id: "D", x: 350, y: 105, label: "D", sub: "in=1 -> 0", highlight: "accent" },
              { id: "E", x: 465, y: 105, label: "E", sub: "in=1 -> 0", highlight: "warn" }
            ],
            edges: [
              { from: "A", to: "C", highlight: true },
              { from: "B", to: "C", highlight: true },
              { from: "C", to: "D", highlight: true },
              { from: "D", to: "E", highlight: true }
            ]
          },
          components: [
            { label: "Zero In-Degree Sources (A, B)", desc: "No prerequisites; both start inside Kahn's FIFO queue." },
            { label: "Dependency Gate (C)", desc: "Waits until BOTH A and B finish (inDeg drops 2 -> 1 -> 0)." },
            { label: "Linear Chain (D -> E)", desc: "Unlocked sequentially in strict O(V + E) time." }
          ],
          walkthroughSteps: [
            "Compute in-degrees: A=0, B=0, C=2, D=1, E=1; initialize queue with [A, B].",
            "Pop A -> decrement C from 2 to 1 (not ready yet); pop B -> decrement C to 0 -> enqueue C.",
            "Pop C -> unlock D (in=0); pop D -> unlock E (in=0); final valid build order is [A, B, C, D, E]."
          ]
        },
        examples: [
          {
            title: "Kahn's Topological Sort & Cycle Detector (Python)",
            description: "O(V + E) queue-based topological ordering.",
            language: "python",
            code: `from collections import deque

def topo_sort(n, edges):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque([i for i in range(n) if indeg[i] == 0])
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []

names = ["A", "B", "C", "D", "E"]
res = topo_sort(5, [(0,2), (1,2), (2,3), (3,4)])
print("Order:", [names[i] for i in res])`,
            output: "Order: ['A', 'B', 'C', 'D', 'E']"
          }
        ],
        complexity: {
          timeBest: "O(V + E)",
          timeAverage: "O(V + E)",
          timeWorst: "O(V + E)",
          space: "O(V + E)",
          notes: "Assumes adjacency-list representation; adjacency matrix requires O(V²)."
        },
        prosCons: {
          advantages: [
            "Kahn's algorithm detects directed cycles automatically without recursion stack overflow.",
            "Using a Min-Heap instead of a FIFO queue produces the lexicographically smallest topological order in O((V+E) log V)."
          ],
          disadvantages: [
            "Topological ordering is not unique when multiple nodes simultaneously have in-degree 0."
          ],
          useCases: [
            "Course prerequisite scheduling, Makefile/Gradle build pipelines, and DAG shortest/longest paths."
          ]
        },
        examPoints: [
          "A directed graph has a topological ordering IF AND ONLY IF it is a DAG (zero directed cycles).",
          "In DFS-based topological sort, push vertices onto the stack in reverse POST-ORDER (finish time descending).",
          "See also foundational BFS/DFS queue-stack mechanics in DSA."
        ],
        relatedConceptIds: ["dsa-graph-bfs", "algo-shortest-path-algorithms", "algo-mst-algorithms"],
        quickRevision: [
          {
            id: "algo-rev-ga-1",
            type: "Technical",
            question: "How does Kahn's algorithm detect a directed cycle in O(V + E) time?",
            answer: "If the final topological order contains fewer than |V| vertices, a cycle exists.",
            explanation:
              "Vertices inside or downstream of a cycle never reach in-degree 0, so they are never enqueued."
          },
          {
            id: "algo-rev-ga-2",
            type: "Conceptual",
            question: "What is the time complexity of finding Strongly Connected Components (SCCs) using Kosaraju's or Tarjan's algorithm?",
            answer: "O(V + E) with adjacency lists.",
            explanation:
              "Kosaraju runs two DFS passes (on G and transpose G^T); Tarjan runs one DFS pass tracking discovery/low-link values."
          }
        ]
      },
      {
        id: "algo-shortest-path-algorithms",
        title: "Shortest Path Algorithms: Dijkstra vs Bellman-Ford vs Floyd-Warshall",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Graph Algorithms",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Shortest-path algorithms compute minimum-weight paths between vertices, selecting among BFS, Dijkstra, DAG Relaxation, Bellman-Ford, or Floyd-Warshall depending on edge-weight signs, graph density, and single-source vs all-pairs queries.",
        whyItExists:
          "Applying the wrong shortest-path algorithm causes silent wrong answers (Dijkstra on negative edges) or unnecessary slowness (Floyd-Warshall $O(V^3)$ when $O(V+E)$ BFS or $O((V+E)\\log V)$ Dijkstra suffices).",
        howItWorks:
          "(1) **Unweighted**: BFS finds shortest paths in $O(V+E)$. (2) **DAGs (any weights)**: Relax edges in topological order in $O(V+E)$. (3) **Non-negative weights**: Dijkstra greedily finalizes the closest unsettled vertex via a Min-Heap in $O((V+E)\\log V)$. (4) **Arbitrary weights (negative edges allowed)**: Bellman-Ford relaxes ALL $|E|$ edges $|V|-1$ times in $O(VE)$; a $|V|$-th relaxation that still shrinks any distance proves a reachable **negative-weight cycle**. (5) **All-Pairs**: Floyd-Warshall DP evaluates `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])` over intermediate nodes $k = 1..V$ in $O(V^3)$.",
        keyDetails: [
          "Dijkstra's greedy invariant ('popped node is final') breaks whenever negative edges allow a later detour to lower an already-popped node's distance.",
          "Bellman-Ford needs at most V - 1 passes because any simple shortest path has at most V - 1 edges.",
          "Adding a constant +K to every edge does NOT preserve shortest paths because paths with more edges get penalized more than shorter-hop paths (use Johnson's reweighting instead!).",
          "Floyd-Warshall detects negative cycles if any diagonal entry dist[i][i] < 0 after completion."
        ],
        workedExample: {
          title: "Why Dijkstra Fails & Bellman-Ford Succeeds on Negative Edge C -> B (-4)",
          scenario:
            "Directed graph with source A: A->B (weight 3), A->C (weight 5), and C->B (weight -4).",
          expectedOutcome:
            "Dijkstra pops B (dist=3) BEFORE C (dist=5) and freezes dist[B]=3, missing A->C->B = 5 + (-4) = 1. Bellman-Ford performs V-1 = 2 full edge-relaxation passes and correctly finds dist[B] = 1."
        },
        visual: {
          title: "Negative-Edge Trap: Dijkstra (dist[B]=3) vs Bellman-Ford (dist[B]=1)",
          caption: "Negative edge C -> B (-4) invalidates Dijkstra's greedy finality once B is popped before C.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 500,
            viewBoxHeight: 205,
            nodes: [
              { id: "A", x: 95, y: 105, label: "A (src)", sub: "dist = 0", highlight: "accent" },
              { id: "B", x: 375, y: 50, label: "B", sub: "Dijk:3 | BF:1", highlight: "success" },
              { id: "C", x: 375, y: 165, label: "C", sub: "dist = 5", highlight: "warn" }
            ],
            edges: [
              { from: "A", to: "B", weight: "3", dashed: true },
              { from: "A", to: "C", weight: "5", highlight: true },
              { from: "C", to: "B", weight: "-4", highlight: true }
            ]
          },
          components: [
            { label: "Direct Edge A -> B (3)", desc: "Dijkstra sees B at 3 < C at 5, pops B first, and never updates B again." },
            { label: "Negative Detour A -> C -> B", desc: "Costs 5 + (-4) = 1, beating direct edge 3." },
            { label: "Bellman-Ford Pass 2", desc: "Relaxes C -> B using dist[C] = 5 to update dist[B] = min(3, 5 - 4) = 1." }
          ],
          walkthroughSteps: [
            "Initialize dist = {A: 0, B: ∞, C: ∞}. Pass 1 relaxes A->B (dist[B]=3) and A->C (dist[C]=5).",
            "Dijkstra's priority queue pops B (3 < 5) and locks it forever, returning wrong answer 3.",
            "Bellman-Ford Pass 2 relaxes all edges again: C->B gives 5 + (-4) = 1 < 3, updating dist[B] = 1."
          ]
        },
        examples: [
          {
            title: "Bellman-Ford Shortest Paths & Negative Cycle Check (Python)",
            description: "Computes exact distances on graphs with negative edges in O(V·E).",
            language: "python",
            code: `def bellman_ford(n, edges, src):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    for u, v, w in edges:
        if dist[u] != INF and dist[u] + w < dist[v]:
            return None # Negative cycle!
    return dist

# 0=A, 1=B, 2=C
print("BF distances:", bellman_ford(3, [(0,1,3), (0,2,5), (2,1,-4)], 0))`,
            output: "BF distances: [0, 1, 5]"
          }
        ],
        comparisonTable: {
          title: "Shortest Path Algorithms Decision Matrix",
          headers: ["Algorithm", "Problem Scope", "Negative Edges?", "Time Complexity"],
          rows: [
            ["BFS", "Single-Source Unweighted", "N/A (unit edges)", "O(V + E)"],
            ["DAG Topological DP", "Single-Source DAG", "Yes (no cycles)", "O(V + E)"],
            ["Dijkstra (Min-Heap)", "Single-Source Non-Neg", "NO (fails)", "O((V + E) log V)"],
            ["Bellman-Ford", "Single-Source General", "Yes + detects neg cycles", "O(V · E)"],
            ["Floyd-Warshall", "All-Pairs General", "Yes (diag < 0 = neg cycle)", "O(V³)"]
          ]
        },
        prosCons: {
          advantages: [
            "Clear trade-off hierarchy lets you always pick the fastest sound algorithm for your graph constraints."
          ],
          disadvantages: [
            "Longest simple path in general graphs with positive cycles is NP-hard (cannot just negate weights and run Dijkstra/BF!)."
          ],
          useCases: [
            "GPS routing & OSPF (Dijkstra), financial arbitrage detection (Bellman-Ford), and dense all-pairs routing tables (Floyd-Warshall)."
          ]
        },
        examPoints: [
          "Trap: Adding a constant +M to all edges to make them non-negative for Dijkstra CHANGES the shortest path (e.g., 1-edge path of weight 5 vs 2-edge path of weights 2+2 after +10 becomes 15 vs 24!).",
          "Floyd-Warshall checks negative cycles by inspecting `dist[i][i] < 0` on the main diagonal.",
          "Review step-by-step Dijkstra Min-Heap mechanics in `dsa-graph-dijkstra`."
        ],
        relatedConceptIds: ["dsa-graph-dijkstra", "dsa-graph-bfs", "algo-dynamic-programming"],
        quickRevision: [
          {
            id: "algo-rev-sp-a1",
            type: "Scenario",
            question: "Why can't you fix negative edges for Dijkstra simply by adding +100 to every edge weight?",
            answer: "Paths with more edges gain +100 per edge, unfairly penalizing multi-hop optimal paths.",
            explanation:
              "For example, a 1-hop path of cost 5 becomes 105, while a 2-hop path (3 + 1 = 4) becomes 204 > 105."
          },
          {
            id: "algo-rev-sp-a2",
            type: "Technical",
            question: "In Floyd-Warshall, what condition after V iterations indicates a negative-weight cycle?",
            answer: "At least one diagonal entry dist[i][i] < 0.",
            explanation:
              "A negative distance from vertex i back to itself means a negative cycle passes through i."
          }
        ]
      },
      {
        id: "algo-mst-algorithms",
        title: "Minimum Spanning Trees: Cut Property, Prim vs Kruskal",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Graph Algorithms",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "A Minimum Spanning Tree (MST) of a connected, undirected, weighted graph $G=(V,E)$ is an acyclic subset of $|V|-1$ edges connecting all vertices with minimum total weight.",
        whyItExists:
          "Designing minimum-cost fiber, electrical, or cluster networks requires connecting $V$ nodes without redundant cycles; the **Cut** and **Cycle** properties prove greedy edge selection optimal.",
        howItWorks:
          "MST optimality rests on two theorems: (1) **Cut Property**: for any partition $(S, V \\setminus S)$ of vertices, the unique minimum-weight crossing edge MUST belong to every MST. (2) **Cycle Property**: the strictly heaviest edge on any cycle CANNOT belong to any MST. **Kruskal's** sorts edges globally ($O(E \\log E)$) and adds light edges that don't form cycles via Disjoint Set Union (DSU), excelling on sparse graphs. **Prim's** grows one connected tree from a root using a priority queue ($O((V+E)\\log V)$ binary heap, or $O(V^2)$ array for dense graphs).",
        keyDetails: [
          "Every spanning tree on V vertices has strictly V - 1 edges.",
          "If all edge weights are distinct, the MST is UNIQUE; if weights tie, multiple MSTs can share the same minimum total weight.",
          "Unlike shortest paths, adding a constant +K to EVERY edge weight DOES preserve the MST (since every spanning tree has exactly V - 1 edges, total weight shifts by +(V-1)K uniformly!).",
          "Prim vs Kruskal: Kruskal wins on sparse graphs (E ≈ V) or pre-sorted edges; Prim (adjacency matrix) wins on dense graphs (E ≈ V²) in O(V²)."
        ],
        workedExample: {
          title: "Applying the Cut Property on a 4-Node Network",
          scenario:
            "Undirected weighted edges: A-B(1), A-C(4), B-C(2), B-D(5), C-D(3).",
          expectedOutcome:
            "Cut {A} vs {B,C,D} selects A-B(1). Cut {A,B} vs {C,D} has crossing edges A-C(4), B-C(2), B-D(5) -> minimum is B-C(2). Cut {A,B,C} vs {D} selects C-D(3). MST = {A-B, B-C, C-D}, total weight = 1 + 2 + 3 = 6."
        },
        visual: {
          title: "MST Edges Selected via Cut Property (Total Weight = 6)",
          caption: "Solid highlighted edges {A-B(1), B-C(2), C-D(3)} form the unique MST; dashed edges {A-C(4), B-D(5)} are heaviest on their cycles.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 500,
            viewBoxHeight: 205,
            nodes: [
              { id: "A", x: 110, y: 55, label: "A", highlight: "accent" },
              { id: "B", x: 110, y: 155, label: "B", highlight: "success" },
              { id: "C", x: 375, y: 55, label: "C", highlight: "success" },
              { id: "D", x: 375, y: 155, label: "D", highlight: "accent" }
            ],
            edges: [
              { from: "A", to: "B", weight: "1", highlight: true },
              { from: "B", to: "C", weight: "2", highlight: true },
              { from: "C", to: "D", weight: "3", highlight: true },
              { from: "A", to: "C", weight: "4", dashed: true },
              { from: "B", to: "D", weight: "5", dashed: true }
            ]
          },
          components: [
            { label: "Cycle A-B-C", desc: "Heaviest edge A-C(4) is excluded by Cycle Property." },
            { label: "Cut {A,B} | {C,D}", desc: "Minimum crossing edge B-C(2) is guaranteed in MST by Cut Property." },
            { label: "Total MST Weight = 6", desc: "Contains |V|-1 = 3 edges spanning A, B, C, D." }
          ],
          walkthroughSteps: [
            "Start with vertex A: cut {A} | {B,C,D} has crossing edges A-B(1) and A-C(4); pick minimum A-B(1).",
            "Expand cut to {A,B} | {C,D}: minimum crossing edge among {4, 2, 5} is B-C(2).",
            "Expand cut to {A,B,C} | {D}: minimum crossing edge between B-D(5) and C-D(3) is C-D(3), completing MST of weight 6."
          ]
        },
        examples: [
          {
            title: "Kruskal's MST with Union-Find Path Compression (Python)",
            description: "Sorts edges and adds lightest non-cycle edges in O(E log E).",
            language: "python",
            code: `def kruskal_mst(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total, chosen = 0, []
    for w, u, v in sorted(edges):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
            chosen.append((u, v, w))
    return total, chosen

# 0:A, 1:B, 2:C, 3:D
edges = [(1,0,1), (4,0,2), (2,1,2), (5,1,3), (3,2,3)]
print(kruskal_mst(4, edges))`,
            output: "(6, [(0, 1, 1), (1, 2, 2), (2, 3, 3)])"
          }
        ],
        comparisonTable: {
          title: "Prim's vs Kruskal's MST Design Comparison",
          headers: ["Criterion", "Prim's Algorithm", "Kruskal's Algorithm"],
          rows: [
            ["Growth Strategy", "Vertex-centric (grows 1 connected tree)", "Edge-centric (merges forest via DSU)"],
            ["Data Structure", "Priority Queue (Min-Heap)", "Sorting + Disjoint Set Union (DSU)"],
            ["Time (Sparse E ≈ V)", "O((V + E) log V)", "O(E log E)"],
            ["Time (Dense E ≈ V²)", "O(V²) without heap (Faster!)", "O(V² log V)"],
            ["Disconnected Graph", "Spans only start component", "Finds Minimum Spanning Forest automatically"]
          ]
        },
        prosCons: {
          advantages: [
            "Provably exact greedy optimization in near-linear time.",
            "Negative edge weights work seamlessly in BOTH Prim and Kruskal (unlike Dijkstra!)."
          ],
          disadvantages: [
            "MST minimizes total edge sum, NOT pairwise root-to-node shortest paths (Shortest-Path Tree ≠ MST)."
          ],
          useCases: [
            "Network cable layout, single-linkage hierarchical clustering, and TSP 2-approximation."
          ]
        },
        examPoints: [
          "Does MST still work with negative edge weights? YES — both Prim and Kruskal work unmodified with negative weights!",
          "Multiplying every edge by positive c > 0 or adding any constant +K preserves the exact same set of MSTs.",
          "See detailed step-by-step data structure traces in `dsa-graph-prim` and `dsa-graph-kruskal`."
        ],
        relatedConceptIds: ["dsa-graph-prim", "dsa-graph-kruskal", "algo-greedy-method"],
        quickRevision: [
          {
            id: "algo-rev-mst-1",
            type: "Comparison",
            question: "If a graph is dense (|E| ≈ |V|²), which MST algorithm is asymptotically faster and why?",
            answer: "Prim's algorithm implemented with a simple array (no heap) in O(V²).",
            explanation:
              "Kruskal's must sort O(V²) edges in O(V² log V), whereas array-based Prim's scans V vertices V times in O(V²)."
          },
          {
            id: "algo-rev-mst-2",
            type: "Conceptual",
            question: "If every edge weight in a graph is increased by +10, can the Minimum Spanning Tree change?",
            answer: "No — the MST remains identical.",
            explanation:
              "Every spanning tree has exactly V - 1 edges, so every candidate spanning tree's weight increases by the exact same amount 10(V - 1)."
          }
        ]
      },
      {
        id: "algo-gcd",
        title: "Greatest Common Divisor (GCD), LCM & Bézout's Identity",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Number Theory",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "The Greatest Common Divisor $\\gcd(a, b)$ is the largest positive integer dividing both $a$ and $b$; by **Bézout's Identity**, it equals the smallest positive linear combination $ax + by$ over integers $x, y \\in \\mathbb{Z}$.",
        whyItExists:
          "GCD underpins fraction reduction, coprimality checks ($\\gcd(a,n)=1$) required for RSA public-key encryption, modular inverses, and solving linear Diophantine equations $ax + by = c$.",
        howItWorks:
          "Mathematically, if $a = \\prod p_i^{\\alpha_i}$ and $b = \\prod p_i^{\\beta_i}$, then $\\gcd(a,b) = \\prod p_i^{\\min(\\alpha_i, \\beta_i)}$ and $\\text{lcm}(a,b) = \\prod p_i^{\\max(\\alpha_i, \\beta_i)}$. Since $\\min + \\max = \\alpha_i + \\beta_i$, the product identity $\\gcd(a,b) \\cdot \\text{lcm}(a,b) = |a \\cdot b|$ holds universally (compute LCM as `(a / gcd(a, b)) * b` to prevent overflow!). By Bézout's Identity, $ax + by = c$ has integer solutions iff $\\gcd(a, b) \\mid c$.",
        keyDetails: [
          "Base conventions: gcd(a, 0) = |a| for a != 0, and gcd(0, 0) = 0.",
          "Coprime (relatively prime): a and b are coprime iff gcd(a, b) = 1.",
          "Overflow-safe LCM formula: `(a / gcd(a, b)) * b` — divide BEFORE multiplying!",
          "Bézout's Identity: ∃ x, y ∈ ℤ such that a·x + b·y = gcd(a, b)."
        ],
        workedExample: {
          title: "GCD, LCM, and Bézout Witness for (48, 18)",
          scenario:
            "Compute gcd(48, 18), lcm(48, 18), and an integer pair (x, y) satisfying 48x + 18y = gcd(48, 18).",
          expectedOutcome:
            "48 = 2⁴·3¹, 18 = 2¹·3² -> gcd = 2¹·3¹ = 6. lcm = (48 / 6) × 18 = 8 × 18 = 144. Bézout witness: 48(-1) + 18(3) = -48 + 54 = 6."
        },
        visual: {
          title: "Three Perspectives on GCD(48, 18) = 6",
          caption: "Prime-exponent min/max duality, overflow-safe LCM, and linear Diophantine Bézout witness.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "pf",
                title: "Prime Powers",
                subtitle: "min vs max exponents",
                items: ["48 = 2⁴ · 3¹", "18 = 2¹ · 3²", "GCD = 2¹ · 3¹ = 6"],
                tone: "accent"
              },
              {
                id: "lcm",
                title: "Overflow-Safe LCM",
                subtitle: "a·b / gcd(a,b)",
                items: ["(48 / 6) × 18", "= 8 × 18 = 144", "Avoids 48×18 first"],
                tone: "success"
              },
              {
                id: "bezout",
                title: "Bézout's Identity",
                subtitle: "ax + by = gcd(a,b)",
                items: ["48x + 18y = 6", "x = -1, y = 3", "Diophantine solvability"],
                tone: "warn"
              }
            ],
            links: [
              { from: "pf", to: "lcm", label: "min + max" },
              { from: "pf", to: "bezout", label: "Linear combo" }
            ]
          },
          components: [
            { label: "Prime Factorization", desc: "Theoretically illuminating, but O(√n) factoring is too slow for large integers." },
            { label: "LCM Division First", desc: "Dividing a by gcd(a, b) before multiplying by b avoids 32/64-bit overflow." },
            { label: "Bézout Witness", desc: "Exists for any integers and proves existence of modular inverses when gcd(a, m) = 1." }
          ],
          walkthroughSteps: [
            "Factorize 48 = 2⁴·3¹ and 18 = 2¹·3²; take minimum exponents (2¹, 3¹) to get gcd = 6.",
            "Compute lcm(48, 18) safely as (48 // 6) * 18 = 8 * 18 = 144.",
            "Verify Bézout's Identity: 48(-1) + 18(3) = 6, meaning 48x + 18y = c is solvable iff 6 divides c."
          ]
        },
        examples: [
          {
            title: "Overflow-Safe GCD & LCM Utility (C++)",
            description: "Computes GCD and LCM dividing before multiplication.",
            language: "cpp",
            code: `#include <iostream>
using namespace std;

long long gcd(long long a, long long b) {
    return b == 0 ? a : gcd(b, a % b);
}

long long lcm(long long a, long long b) {
    return (a / gcd(a, b)) * b;
}

int main() {
    cout << "GCD(48,18)=" << gcd(48, 18) << ", LCM(48,18)=" << lcm(48, 18) << endl;
    return 0;
}`,
            output: "GCD(48,18)=6, LCM(48,18)=144"
          }
        ],
        complexity: {
          notes: "Prime factorization takes O(√n), whereas Euclidean Algorithm finds GCD in O(log(min(a, b))) without factoring!"
        },
        prosCons: {
          advantages: [
            "GCD × LCM = a × b solves multi-number synchronization and period problems cleanly.",
            "Bézout's Identity gives an exact iff condition for solving integer linear equations."
          ],
          disadvantages: [
            "Computing GCD via prime factorization is intractable for 2048-bit numbers; always use Euclid's algorithm."
          ],
          useCases: [
            "RSA key validation (gcd(e, φ(n)) = 1), periodic scheduling, and fraction normalization."
          ]
        },
        examPoints: [
          "Linear Diophantine equation ax + by = c has integer solutions IF AND ONLY IF gcd(a, b) divides c.",
          "Does gcd(a, b, c) · lcm(a, b, c) = a · b · c hold for 3 numbers? NO! Counterexample: (2, 2, 2) -> gcd=2, lcm=2, 2×2=4 ≠ 8.",
          "Compute `(a / gcd(a, b)) * b` instead of `(a * b) / gcd(a, b)` to avoid integer overflow."
        ],
        relatedConceptIds: ["algo-euclidean-algorithm", "algo-modular-arithmetic", "algo-prime-algorithms"],
        quickRevision: [
          {
            id: "algo-rev-gcd-1",
            type: "Technical",
            question: "When does the Diophantine equation 12x + 18y = c have an integer solution (x, y)?",
            answer: "If and only if c is a multiple of gcd(12, 18) = 6.",
            explanation:
              "By Bézout's Identity, every integer combination of 12 and 18 is divisible by 6, and multiples of 6 can always be formed."
          },
          {
            id: "algo-rev-gcd-2",
            type: "Comparison",
            question: "Why is prime factorization a poor algorithm for computing gcd(a, b) on 1024-bit integers?",
            answer: "Factoring takes sub-exponential/exponential time, whereas Euclidean division runs in O(log(min(a,b))) time.",
            explanation:
              "RSA cryptography literally relies on factoring being hard while GCD remains instant."
          }
        ]
      },
      {
        id: "algo-euclidean-algorithm",
        title: "Euclidean & Extended Euclidean Algorithm",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Number Theory",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "The Euclidean Algorithm computes $\\gcd(a, b)$ in $O(\\log(\\min(a, b)))$ time via repeated remainder reduction $\\gcd(a, b) = \\gcd(b, a \\bmod b)$; the **Extended Euclidean Algorithm** simultaneously computes Bézout coefficients $(x, y)$ such that $ax + by = \\gcd(a, b)$.",
        whyItExists:
          "Finding modular multiplicative inverses ($a^{-1} \\bmod m$, essential in RSA decryption and competitive combinatorics when $m$ is not prime) requires solving $ax + my = 1$ — exactly what Extended Euclid produces in logarithmic time.",
        howItWorks:
          "Because $a = q \\cdot b + r$, any integer dividing both $a$ and $b$ also divides $r = a - qb$, proving $\\gcd(a, b) = \\gcd(b, a \\bmod b)$ down to $\\gcd(g, 0) = g$. By **Lamé's Theorem**, consecutive Fibonacci numbers $(F_{k+1}, F_k)$ trigger the worst-case number of steps, bounding iterations to at most $5 \\times (\\text{digits of } \\min(a,b))$, i.e., $O(\\log \\min(a, b))$. Extended Euclid reverses the recursion: if $b x_1 + (a \\bmod b) y_1 = g$, substituting $a \\bmod b = a - \\lfloor a/b \\rfloor b$ yields $x = y_1$ and $y = x_1 - \\lfloor a/b \\rfloor y_1$.",
        keyDetails: [
          "Worst-case input pair for Euclid's algorithm: consecutive Fibonacci numbers (e.g., gcd(55, 34) takes 8 divisions).",
          "In every two steps, the larger argument drops by at least half (a mod b < a/2 when b <= a/2, or next step leaves a - b < a/2).",
          "Modular inverse a⁻¹ mod m exists iff gcd(a, m) = 1; Extended Euclid gives x, so inverse is ((x % m) + m) % m.",
          "Iterative Extended Euclid runs in O(log min(a,b)) time and O(1) auxiliary space."
        ],
        workedExample: {
          title: "Extended Euclidean Trace on (252, 105)",
          scenario:
            "Compute gcd(252, 105) and Bézout coefficients (x, y) such that 252x + 105y = gcd(252, 105).",
          expectedOutcome:
            "252 = 2·105 + 42 -> 105 = 2·42 + 21 -> 42 = 2·21 + 0, so gcd = 21. Back-substituting: 21 = 105 - 2·42 = 105 - 2(252 - 2·105) = (-2)·252 + 5·105 (x = -2, y = 5)."
        },
        visual: {
          title: "Euclidean Remainder Reduction & Back-Substitution for (252, 105)",
          caption: "Forward division shrinks remainders to 21; backward unwinding recovers Bézout pair (-2, 5).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 1: gcd(252, 105)",
                statusNote: "252 = 2 · 105 + 42",
                cells: [
                  { label: "a = 252", highlight: "dim" },
                  { label: "b = 105", highlight: "accent" },
                  { label: "r = 42", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Step 2: gcd(105, 42)",
                statusNote: "105 = 2 · 42 + 21",
                cells: [
                  { label: "a = 105", highlight: "dim" },
                  { label: "b = 42", highlight: "accent" },
                  { label: "r = 21", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Step 3: gcd(42, 21) -> Base gcd(21, 0)",
                statusNote: "42 = 2 · 21 + 0 -> GCD = 21",
                cells: [
                  { label: "a = 21", highlight: "success" },
                  { label: "b = 0", highlight: "success" },
                  { label: "GCD = 21", highlight: "success" }
                ]
              },
              {
                stepTitle: "Extended Back-Substitution",
                statusNote: "21 = 105 - 2(252 - 2·105) = (-2)·252 + 5·105",
                cells: [
                  { label: "x = -2", highlight: "accent" },
                  { label: "y = 5", highlight: "accent" },
                  { label: "-504 + 525 = 21", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Modulo Step", desc: "Replaces (a, b) with (b, a % b) while preserving exact set of common divisors." },
            { label: "Termination (b == 0)", desc: "Returns a = 21 as the GCD." },
            { label: "Coefficient Unwind", desc: "x = y₁, y = x₁ - (a // b) * y₁ recovers (-2, 5)." }
          ],
          walkthroughSteps: [
            "Divide 252 by 105: quotient 2, remainder 42 -> reduce to (105, 42).",
            "Divide 105 by 42: quotient 2, remainder 21 -> reduce to (42, 21).",
            "Divide 42 by 21: remainder 0 -> base case (21, 0) yields gcd = 21 (x₀=1, y₀=0).",
            "Unwind backward: (42,21) -> (x=0, y=1); (105,42) -> (x=1, y=-2); (252,105) -> (x=-2, y=5)."
          ]
        },
        examples: [
          {
            title: "Extended Euclidean Algorithm & Modular Inverse (Python)",
            description: "Returns (gcd, x, y) and solves modular inverse for coprime inputs.",
            language: "python",
            code: `def ext_gcd(a, b):
    if b == 0:
        return a, 1, 0
    g, x1, y1 = ext_gcd(b, a % b)
    return g, y1, x1 - (a // b) * y1

g, x, y = ext_gcd(252, 105)
print(f"gcd={g}, x={x}, y={y}, check={252*x + 105*y}")

# Modular inverse of 3 mod 11:
g2, inv, _ = ext_gcd(3, 11)
print("3^-1 mod 11 =", inv % 11 if g2 == 1 else None)`,
            output: `gcd=21, x=-2, y=5, check=21
3^-1 mod 11 = 4`
          }
        ],
        complexity: {
          timeBest: "O(1) (when b divides a)",
          timeAverage: "O(log(min(a, b)))",
          timeWorst: "O(log(min(a, b))) (Lamé's Theorem: consecutive Fibonacci numbers)",
          space: "O(log min(a, b)) recursive / O(1) iterative",
          notes: "At most ⌈log_φ(√5 · min(a, b))⌉ divisions."
        },
        prosCons: {
          advantages: [
            "Computes GCD and modular inverses in tiny logarithmic steps even for 4096-bit cryptographic keys.",
            "Works for ANY modulus m (prime or composite) as long as gcd(a, m) = 1."
          ],
          disadvantages: [
            "Division/modulo hardware instructions are slightly costlier per bit than Stein's Binary GCD (shift-and-subtract)."
          ],
          useCases: [
            "Computing RSA private exponent d ≡ e⁻¹ (mod φ(n)), Chinese Remainder Theorem (CRT), and Diophantine solvers."
          ]
        },
        examPoints: [
          "Lamé's Theorem: The worst-case inputs for Euclid's algorithm are consecutive Fibonacci numbers (F_{k+1}, F_k), requiring k - 1 steps.",
          "Extended Euclid works for composite moduli (like RSA's φ(n)), whereas Fermat's a^(p-2) mod p ONLY works when modulus p is prime!"
        ],
        relatedConceptIds: ["algo-gcd", "algo-modular-arithmetic", "algo-prime-algorithms"],
        quickRevision: [
          {
            id: "algo-rev-euc-1",
            type: "Technical",
            question: "Which class of input pairs maximizes the number of divisions in the Euclidean Algorithm (Lamé's Theorem)?",
            answer: "Consecutive Fibonacci numbers (F_{k+1}, F_k).",
            explanation:
              "Every remainder step produces the next smaller Fibonacci number because every quotient equals 1 until the end."
          },
          {
            id: "algo-rev-euc-2",
            type: "Output-Based",
            question: "Use Extended Euclid to find the modular inverse of 7 modulo 26.",
            answer: "15 (since 7 × 15 = 105 = 4 × 26 + 1 ≡ 1 mod 26).",
            explanation:
              "26 = 3·7 + 5; 7 = 1·5 + 2; 5 = 2·2 + 1 -> 1 = 5 - 2(7-5) = 3(26-3·7) - 2·7 = 3·26 - 11·7 -> (-11) mod 26 = 15."
          }
        ]
      },
      {
        id: "algo-modular-arithmetic",
        title: "Modular Arithmetic, Binary Exponentiation & Fermat's Theorem",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Number Theory",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Modular arithmetic performs addition, subtraction, and multiplication modulo $m$ ($a \\equiv b \\pmod m$ iff $m \\mid (a - b)$), enabling fast $O(\\log e)$ **Binary Exponentiation** and modular division via **Fermat's Little Theorem**.",
        whyItExists:
          "Powers like $3^{10^9}$ overflow 64-bit integers and take $10^9$ loop iterations naively; modular reduction keeps numbers bounded below $m$ while binary squaring cuts exponentiation from $O(e)$ to $O(\\log e)$.",
        howItWorks:
          "Congruence preserves $+, -, \\times$: $(a \\circ b) \\bmod m = ((a \\bmod m) \\circ (b \\bmod m)) \\bmod m$, NEVER division directly! To compute $a^e \\bmod m$ via **Binary Exponentiation**, scan the binary bits of $e$: initialize `res = 1`, `base = a % m`; whenever the least significant bit of `e` is `1`, multiply `res = (res * base) % m`, then square `base = (base * base) % m` and shift `e >>= 1`. For prime modulus $p$ with $p \\nmid a$, **Fermat's Little Theorem** states $a^{p-1} \\equiv 1 \\pmod p$, so $a^{-1} \\equiv a^{p-2} \\pmod p$.",
        keyDetails: [
          "Division Warning: (a / b) mod m != ((a mod m) / (b mod m)) mod m! Instead compute (a * b⁻¹) mod m.",
          "Negative Modulo in C/C++/Java: `((a - b) % m + m) % m` prevents negative results.",
          "Fermat's Little Theorem: a^(p-1) ≡ 1 (mod p) for prime p and gcd(a, p) = 1. Generalized by Euler's Theorem: a^φ(n) ≡ 1 (mod n) for coprime a, n.",
          "Exponent Reduction Trap: to reduce a^(b^c) mod p (prime p), reduce exponent b^c modulo (p - 1), NOT modulo p!"
        ],
        workedExample: {
          title: "Computing 3^13 mod 7 via Binary Exponentiation & Fermat Check",
          scenario:
            "Evaluate 3^13 mod 7 using binary decomposition 13 = (1101)₂ = 8 + 4 + 1.",
          expectedOutcome:
            "Bit 0 (1): res=3, base=2; Bit 1 (0): res=3, base=4; Bit 2 (1): res=(3·4)%7=5, base=2; Bit 3 (1): res=(5·2)%7=3. Answer = 3. Fermat check: 3^6 ≡ 1 (mod 7) -> 3^13 = (3^6)^2 · 3^1 ≡ 3 (mod 7)."
        },
        visual: {
          title: "Binary Exponentiation State Trace: 3^13 mod 7 (13 = 1101₂)",
          caption: "Each loop squares `base mod 7` and multiplies into `res` only when exponent bit `e & 1 == 1`.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Bit 0: e = 13 (odd, bit=1)",
                statusNote: "res = (1 × 3) % 7 = 3; square base -> 3² % 7 = 2",
                cells: [
                  { label: "bit = 1", highlight: "success" },
                  { label: "base = 3 -> 2", highlight: "accent" },
                  { label: "res = 3", highlight: "success" }
                ]
              },
              {
                stepTitle: "Bit 1: e = 6 (even, bit=0)",
                statusNote: "skip multiply; square base -> 2² % 7 = 4",
                cells: [
                  { label: "bit = 0", highlight: "dim" },
                  { label: "base = 2 -> 4", highlight: "accent" },
                  { label: "res = 3", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Bit 2: e = 3 (odd, bit=1)",
                statusNote: "res = (3 × 4) % 7 = 5; square base -> 4² % 7 = 2",
                cells: [
                  { label: "bit = 1", highlight: "success" },
                  { label: "base = 4 -> 2", highlight: "accent" },
                  { label: "res = 5", highlight: "success" }
                ]
              },
              {
                stepTitle: "Bit 3: e = 1 (odd, bit=1) -> Halt (e=0)",
                statusNote: "res = (5 × 2) % 7 = 3 -> Final Answer = 3",
                cells: [
                  { label: "bit = 1", highlight: "success" },
                  { label: "base = 2", highlight: "dim" },
                  { label: "res = 3 (DONE)", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Accumulator `res`", desc: "Multiplies powers 3¹ · 3⁴ · 3⁸ ≡ 3 · 4 · 2 ≡ 3 (mod 7)." },
            { label: "Repeated Squaring `base`", desc: "Generates 3¹, 3², 3⁴, 3⁸ mod 7 in O(log e) multiplications." },
            { label: "Fermat Shortcut", desc: "For prime p=7, reducing exponent 13 mod (7-1)=6 immediately gives 3¹ = 3." }
          ],
          walkthroughSteps: [
            "Start with res = 1, base = 3, e = 13 (binary 1101).",
            "Bit 0 is 1: multiply res = 3, square base = 9 mod 7 = 2, shift e = 6.",
            "Bit 1 is 0: keep res = 3, square base = 4, shift e = 3.",
            "Bit 2 is 1: res = 12 mod 7 = 5, base = 16 mod 7 = 2, e = 1; Bit 3 is 1: res = 10 mod 7 = 3, e = 0 -> return 3."
          ]
        },
        examples: [
          {
            title: "Modular Binary Exponentiation & Fermat Inverse (C++)",
            description: "Computes a^e mod m and p-prime modular inverse using 64-bit safe arithmetic.",
            language: "cpp",
            code: `#include <iostream>
using namespace std;

long long modPow(long long a, long long e, long long m) {
    long long res = 1;
    a %= m;
    while (e > 0) {
        if (e & 1) res = (res * a) % m;
        a = (a * a) % m;
        e >>= 1;
    }
    return res;
}

int main() {
    cout << "3^13 mod 7 = " << modPow(3, 13, 7) << endl;
    cout << "3^-1 mod 7 = " << modPow(3, 7 - 2, 7) << endl; // 3 * 5 = 15 ≡ 1 mod 7
    return 0;
}`,
            output: `3^13 mod 7 = 3
3^-1 mod 7 = 5`
          }
        ],
        complexity: {
          timeBest: "O(log e)",
          timeAverage: "O(log e)",
          timeWorst: "O(log e)",
          space: "O(1)",
          notes: "For large 64-bit moduli m > 2^32, cast intermediate `(res * a)` to `__int128` in C++ to avoid overflow."
        },
        prosCons: {
          advantages: [
            "Reduces exponentiation from O(e) to O(log e), making 1000-bit RSA encryption practical.",
            "Modulo at every step prevents arithmetic overflow."
          ],
          disadvantages: [
            "Fermat's inverse a^(p-2) mod p ONLY works when p is prime and p does not divide a."
          ],
          useCases: [
            "RSA / Diffie-Hellman cryptography, nCr mod 10⁹+7 combinatorics, and matrix exponentiation for O(log n) Fibonacci."
          ]
        },
        examPoints: [
          "To compute (a^(b^c)) mod p for prime p (with p ∤ a), compute exp = b^c mod (p - 1), then a^exp mod p!",
          "Euler's Totient φ(p·q) = (p-1)(q-1) for distinct primes p, q — the mathematical engine behind RSA.",
          "NEVER compute `(a / b) % p`; compute `(a % p) * modPow(b, p - 2, p) % p`."
        ],
        relatedConceptIds: ["algo-euclidean-algorithm", "algo-rabin-karp", "algo-prime-algorithms"],
        quickRevision: [
          {
            id: "algo-rev-mod-1",
            type: "Output-Based",
            question: "What is 2^100 mod 11?",
            answer: "1.",
            explanation:
              "By Fermat's Little Theorem, since 11 is prime, 2^10 ≡ 1 (mod 11). Thus 2^100 = (2^10)^10 ≡ 1^10 = 1 (mod 11)."
          },
          {
            id: "algo-rev-mod-2",
            type: "Technical",
            question: "Why does `modPow(b, p - 2, p)` fail to find b⁻¹ mod p when p = 15?",
            answer: "15 is composite, not prime, so Fermat's Little Theorem does not hold.",
            explanation:
              "For composite moduli (when gcd(b, m) = 1), you must use Extended Euclidean Algorithm or b^(φ(m)-1) mod m."
          }
        ]
      },
      {
        id: "algo-prime-algorithms",
        title: "Primality Testing: Trial Division, Fermat & Miller-Rabin",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Number Theory",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "Primality testing determines whether an integer $n > 1$ has no positive divisors other than $1$ and $n$, progressing from deterministic $O(\\sqrt{n})$ Trial Division to randomized $O(k \\log^3 n)$ Miller-Rabin testing.",
        whyItExists:
          "Checking a 2048-bit RSA prime via $O(\\sqrt{n})$ trial division would take $> 10^{300}$ operations (longer than the age of the universe); probabilistic Miller-Rabin certifies 2048-bit primes in milliseconds.",
        howItWorks:
          "**Trial Division**: every composite $n$ has a prime factor $\\le \\sqrt{n}$; checking $2, 3$ and $6k \\pm 1$ up to $\\sqrt{n}$ takes $O(\\sqrt{n})$ time (still exponential in bit-length $\\log n$). **Fermat Test**: picks random base $a$ and checks $a^{n-1} \\equiv 1 \\pmod n$, but is fooled by **Carmichael numbers** (e.g., $561 = 3\\cdot 11\\cdot 17$) for all coprime $a$. **Miller-Rabin** writes $n - 1 = 2^s \\cdot d$ ($d$ odd) and checks whether $a^d \\equiv 1 \\pmod n$ OR $a^{2^r d} \\equiv -1 \\pmod n$ for some $0 \\le r < s$, exploiting the fact that primes have NO non-trivial square roots of $1$ modulo $n$ (catching Carmichael numbers with probability $\\ge 3/4$ per witness).",
        keyDetails: [
          "Trial Division O(√n) is ONLY efficient up to n ≈ 10¹⁴; it is exponential O(2^(b/2)) in the number of input bits b = log₂ n!",
          "Carmichael numbers (smallest: 561 = 3 × 11 × 17) fool Fermat's test on every coprime base a.",
          "Miller-Rabin error bound: at most 1/4 per random base a (regardless of whether n is Carmichael!); 20 rounds give error < 4^-20 ≈ 10^-12.",
          "AKS Primality Test (2002) proved PRIMES is in deterministic polynomial time P (Õ((log n)^6)), though Miller-Rabin remains much faster in practice."
        ],
        workedExample: {
          title: "Testing n = 29 (Trial Division) vs Catching Carmichael n = 561 (Miller-Rabin)",
          scenario:
            "Test n = 29 by Trial Division and show how Miller-Rabin catches n = 561 with base a = 2 even though 561 is a Carmichael number.",
          expectedOutcome:
            "For n = 29: √29 ≈ 5.38; test divisors 2, 3, 5 -> none divide 29 -> Prime. For n = 561: 560 = 2⁴ · 35 (s=4, d=35). 2^35 mod 561 = 263; squaring gives 263² mod 561 = 166 -> 166² = 67 -> 67² = 1 (reached 1 without passing through -1 = 560!), proving 561 is Composite!"
        },
        visual: {
          title: "Evolution of Primality Testing Algorithms",
          caption: "From O(√n) deterministic division to O(k log³ n) Miller-Rabin catching Carmichael numbers.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "td",
                title: "Trial Division",
                subtitle: "O(√n) Deterministic",
                items: ["Test 2, 3, 6k±1 ≤ √n", "n=29: check 2,3,5 -> Prime", "Too slow for >10¹⁵"],
                tone: "neutral"
              },
              {
                id: "fermat",
                title: "Fermat Test",
                subtitle: "Check a^(n-1) ≡ 1",
                items: ["O(k log³ n) fast", "TRAP: Carmichael 561", "Fails all coprime bases!"],
                tone: "warn"
              },
              {
                id: "mr",
                title: "Miller-Rabin",
                subtitle: "n - 1 = 2^s · d",
                items: ["Checks non-trivial √1", "561 (a=2): 67² ≡ 1 (≠ -1)", "Error ≤ (1/4)^k -> Composite!"],
                tone: "success"
              }
            ],
            links: [
              { from: "td", to: "fermat", label: "Poly in log n" },
              { from: "fermat", to: "mr", label: "Fix Carmichael flaw" }
            ]
          },
          components: [
            { label: "6k ± 1 Wheel", desc: "All primes > 3 have form 6k ± 1, cutting Trial Division checks by 3×." },
            { label: "Carmichael 561", desc: "Composite number passing a^560 ≡ 1 (mod 561) for every gcd(a, 561)=1." },
            { label: "Non-trivial √1", desc: "67 ≠ ±1 yet 67² ≡ 1 (mod 561) proves 561 splits into factors (gcd(67-1, 561)=33)." }
          ],
          walkthroughSteps: [
            "Trial Division checks divisors <= √n: for n = 29, testing 2, 3, 5 suffices to prove primality.",
            "Fermat's test scales to cryptographic sizes via modular exponentiation, but Carmichael number 561 deceives it.",
            "Miller-Rabin factors 561 - 1 = 16 × 35, computes 2^35 mod 561 = 263, and squares: 263 -> 166 -> 67 -> 1.",
            "Hitting 1 from 67 (neither +1 nor -1 ≡ 560) violates prime field rules and proves 561 is composite."
          ]
        },
        examples: [
          {
            title: "Deterministic-for-64bit Miller-Rabin & 6k±1 Trial Division (Python)",
            description: "Demonstrates both Trial Division (n=29) and Miller-Rabin catching Carmichael 561.",
            language: "python",
            code: `def is_prime_trial(n):
    if n <= 3: return n > 1
    if n % 2 == 0 or n % 3 == 0: return False
    i = 5
    while i * i <= n:
        if n % i == 0 or n % (i + 2) == 0:
            return False
        i += 6
    return True

def is_prime_miller_rabin(n, bases=(2, 3, 5, 7, 11)):
    if n < 2: return False
    for p in bases:
        if n == p: return True
        if n % p == 0: return False
    s, d = 0, n - 1
    while d % 2 == 0:
        s += 1; d //= 2
    for a in bases:
        x = pow(a, d, n)
        if x == 1 or x == n - 1: continue
        for _ in range(s - 1):
            x = (x * x) % n
            if x == n - 1: break
        else:
            return False
    return True

print("29 trial:", is_prime_trial(29), "| 561 MR:", is_prime_miller_rabin(561))`,
            output: "29 trial: True | 561 MR: False"
          }
        ],
        complexity: {
          notes:
            "Trial Division: O(√n) (exponential in log n bits). Miller-Rabin: O(k log³ n) Monte Carlo (or deterministic for all 64-bit ints using fixed 7–12 prime bases!)."
        },
        prosCons: {
          advantages: [
            "Miller-Rabin handles 2048-bit numbers in milliseconds with vanishingly small error.",
            "Fixed bases [2, 325, 9375, 28178, 450775, 9780504, 1795265022] make Miller-Rabin 100% deterministic for ALL 64-bit integers!"
          ],
          disadvantages: [
            "Trial division is infeasible above ~10¹⁵; Fermat test is unsafe without Miller-Rabin's square-root check."
          ],
          useCases: [
            "RSA / Diffie-Hellman prime generation, competitive programming 64-bit primality checks."
          ]
        },
        examPoints: [
          "Why is O(√n) Trial Division NOT polynomial time in input size? Because input size is b = ⌊log₂ n⌋ + 1 bits, so √n = 2^(b/2) is exponential in b!",
          "561 = 3 × 11 × 17 is the smallest Carmichael number (fools Fermat test, caught by Miller-Rabin).",
          "PRIMES ∈ P was proved unconditionally in 2002 by Agrawal–Kayal–Saxena (AKS)."
        ],
        relatedConceptIds: ["algo-randomized-algorithms", "algo-modular-arithmetic", "algo-sieve-eratosthenes"],
        quickRevision: [
          {
            id: "algo-rev-pr-1",
            type: "Technical",
            question: "Is O(√n) Trial Division a polynomial-time algorithm in complexity theory?",
            answer: "No — it is exponential in the bit-length b = log₂ n of the input (O(2^(b/2))).",
            explanation:
              "Complexity is always measured against input representation length (bits), not numeric magnitude n."
          },
          {
            id: "algo-rev-pr-2",
            type: "Conceptual",
            question: "What property of prime moduli does Miller-Rabin check that Fermat's test misses?",
            answer: "That 1 has no non-trivial square roots modulo a prime p (only +1 and -1 mod p square to 1).",
            explanation:
              "Finding x ≠ ±1 with x² ≡ 1 (mod n) immediately proves n is composite (since n | (x-1)(x+1) without dividing either)."
          }
        ]
      },
      {
        id: "algo-sieve-eratosthenes",
        title: "Sieve of Eratosthenes",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Number Theory",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "The Sieve of Eratosthenes generates all prime numbers up to $n$ in $O(n \\log \\log n)$ time by iteratively marking multiples of each discovered prime $p \\le \\sqrt{n}$ starting from $p^2$.",
        whyItExists:
          "Testing every number from $2$ to $n$ individually via Trial Division takes $O(n\\sqrt{n})$ time; batch-crossing multiples eliminates division instructions completely and runs in nearly linear time.",
        howItWorks:
          "Allocate a boolean array `isPrime[0..n]` initialized to `true` for indices `2..n`. Loop `p = 2` up to `⌊√n⌋`: if `isPrime[p]` is still `true`, then `p` is prime, so mark `isPrime[m] = false` for `m = p², p² + p, p² + 2p, ..., <= n`. Starting at `p²` is valid because every smaller composite multiple `k·p` (`k < p`) already has a prime factor `<= k < p` and was crossed out earlier! After the loop, every remaining `true` index in `2..n` is prime.",
        keyDetails: [
          "Starting inner loop at p² (not 2p) avoids redundant work and lets outer loop stop at p <= √n.",
          "Time complexity: ∑_{p <= √n} (n/p) = n · ∑ (1/p) = Θ(n log log n) via Mertens' Theorem (sum of reciprocals of primes diverges as log log n).",
          "Space complexity: O(n) bits (or O(√n) with Segmented Sieve for ranges up to 10¹²!).",
          "Linear Sieve (Euler's Sieve) marks each composite exactly once by its smallest prime factor in Θ(n) time."
        ],
        workedExample: {
          title: "Sieving Primes Up to n = 20",
          scenario:
            "Execute Sieve of Eratosthenes on [2..20] stopping outer loop at ⌊√20⌋ = 4.",
          expectedOutcome:
            "p=2: cross 4,6,8,10,12,14,16,18,20. p=3: cross 9,12(done),15,18(done). p=4 is already crossed; loop stops since 5²=25 > 20. Remaining primes: [2, 3, 5, 7, 11, 13, 17, 19] (8 primes)."
        },
        visual: {
          title: "Sieve of Eratosthenes Execution on [2..20] (Stop at √20 ≈ 4.47)",
          caption: "Crossing multiples from p² upward leaves the 8 primes ≤ 20 unmarked.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "p = 2 (mark from 2² = 4: 4,6,8,10,12,14,16,18,20)",
                statusNote: "All even numbers > 2 eliminated",
                cells: [
                  { label: "2 ★", highlight: "success" },
                  { label: "3", highlight: "accent" },
                  { label: "4 ✗", highlight: "dim" },
                  { label: "5", highlight: "accent" },
                  { label: "6 ✗", highlight: "dim" },
                  { label: "7", highlight: "accent" },
                  { label: "8 ✗", highlight: "dim" },
                  { label: "9", highlight: "accent" },
                  { label: "10..20 (evens ✗)", highlight: "dim" }
                ]
              },
              {
                stepTitle: "p = 3 (mark from 3² = 9: 9, 15; 12 & 18 already crossed)",
                statusNote: "Next unmarked is 5, and 5² = 25 > 20 -> STOP!",
                cells: [
                  { label: "2 ★", highlight: "success" },
                  { label: "3 ★", highlight: "success" },
                  { label: "5", highlight: "accent" },
                  { label: "7", highlight: "accent" },
                  { label: "9 ✗(3²)", highlight: "warn" },
                  { label: "11", highlight: "accent" },
                  { label: "13", highlight: "accent" },
                  { label: "15 ✗(3·5)", highlight: "warn" },
                  { label: "17, 19", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Final Primes ≤ 20 (8 Primes)",
                statusNote: "All remaining unmarked numbers are certified prime",
                cells: [
                  { label: "2", highlight: "success" },
                  { label: "3", highlight: "success" },
                  { label: "5", highlight: "success" },
                  { label: "7", highlight: "success" },
                  { label: "11", highlight: "success" },
                  { label: "13", highlight: "success" },
                  { label: "17", highlight: "success" },
                  { label: "19", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Start at p²", desc: "6 = 2×3 was already crossed by p=2, so p=3 starts safely at 3² = 9." },
            { label: "Bound √n = 4", desc: "Once p² > 20 (at p=5), every composite ≤ 20 already had a factor ≤ 4." },
            { label: "Harmonic Prime Sum", desc: "Total inner steps ≈ n(1/2 + 1/3 + 1/5 + ...) = Θ(n log log n)." }
          ],
          walkthroughSteps: [
            "Initialize 2..20 as candidate primes; p=2 is prime, cross multiples starting at 4 (4, 6, ..., 20).",
            "Next unmarked is p=3; cross odd multiples starting at 3² = 9 (9, 15 — 12 and 18 are already marked).",
            "4 is marked; at p=5, 5² = 25 > 20 so outer loop terminates, yielding [2, 3, 5, 7, 11, 13, 17, 19]."
          ]
        },
        examples: [
          {
            title: "Sieve of Eratosthenes (C++)",
            description: "O(n log log n) prime generator starting inner markings at p*p.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
using namespace std;

vector<int> sieve(int n) {
    vector<bool> isPrime(n + 1, true);
    isPrime[0] = isPrime[1] = false;
    for (int p = 2; p * p <= n; p++) {
        if (isPrime[p]) {
            for (int m = p * p; m <= n; m += p)
                isPrime[m] = false;
        }
    }
    vector<int> primes;
    for (int i = 2; i <= n; i++)
        if (isPrime[i]) primes.push_back(i);
    return primes;
}

int main() {
    for (int p : sieve(20)) cout << p << " ";
    return 0;
}`,
            output: "2 3 5 7 11 13 17 19 "
          }
        ],
        complexity: {
          timeBest: "Θ(n log log n)",
          timeAverage: "Θ(n log log n)",
          timeWorst: "Θ(n log log n)",
          space: "O(n) (O(√n) with Segmented Sieve)",
          notes: "For n = 10⁷, log₂ log₂(10⁷) ≈ 4.5 — essentially linear in practice."
        },
        prosCons: {
          advantages: [
            "Blazingly fast Θ(n log log n) generation of all primes up to ~10⁸ with zero divisions.",
            "Smallest Prime Factor (SPF) variant factors arbitrary numbers ≤ n in O(log n) per query."
          ],
          disadvantages: [
            "Standard O(n) boolean array exceeds RAM for n >= 10⁹ unless converted into a Segmented Sieve."
          ],
          useCases: [
            "Precomputing prime tables, fast O(log n) prime factorization via SPF, and Segmented Sieve on intervals [L, R]."
          ]
        },
        examPoints: [
          "Time complexity of Sieve of Eratosthenes is O(n log log n), NOT O(n log n)!",
          "Watch out for integer overflow in `p * p` in C++/Java when n approaches 10⁵ (`10^5 * 10^5 = 10^10 > INT_MAX`).",
          "Segmented Sieve finds primes in [L, R] (even when R = 10¹²) in O((R - L + 1) log log R + √R) time and O(√R + R - L) space."
        ],
        relatedConceptIds: ["algo-prime-algorithms", "algo-gcd", "algo-analysis"],
        quickRevision: [
          {
            id: "algo-rev-sev-1",
            type: "Technical",
            question: "Why can the Sieve of Eratosthenes start marking multiples of prime p at p² instead of 2p?",
            answer: "Every multiple k·p with 2 ≤ k < p already has a prime factor ≤ k < p and was already marked earlier.",
            explanation:
              "For instance, when p = 5, 2·5=10 was marked at p=2 and 3·5=15 was marked at p=3, so 25 is the first unmarked multiple."
          },
          {
            id: "algo-rev-sev-2",
            type: "Technical",
            question: "What series gives the Sieve of Eratosthenes its Θ(n log log n) runtime?",
            answer: "The sum of reciprocals of primes ∑_{p ≤ n} (n / p) = Θ(n log log n) (Mertens' Theorem).",
            explanation:
              "Unlike the full harmonic sum ∑(1/k) = Θ(log n), restricting to primes converges much slower to Θ(log log n)."
          }
        ]
      }
    ]
  },
  {
    id: "algo-t-np-complexity",
    title: "Complexity Theory (P vs NP)",
    moduleId: "algo-mod-np",
    moduleTitle: "Module 4 · Complexity Theory (P vs NP)",
    summary:
      "Formal decision-problem classes: P (deterministic polynomial solvable), NP (polynomial verifiable), NP-Hard (via polynomial reductions), NP-Complete (Cook-Levin & Karp reductions), and tractability boundaries.",
    concepts: [
      {
        id: "algo-p-vs-np",
        title: "Complexity Classes P and NP",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Complexity Classes",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "**P** is the class of decision problems solvable by a deterministic Turing machine in polynomial time $O(n^k)$, whereas **NP** is the class of decision problems whose 'YES' instances possess a polynomial-length certificate verifiable in deterministic polynomial time.",
        whyItExists:
          "Separating 'easy to solve from scratch' ($P$) from 'easy to verify once a solution is handed to you' ($NP$) explains why tasks like Shortest Path run in milliseconds while puzzles like Sudoku or 3-SAT resist all known fast solvers.",
        howItWorks:
          "Every problem in $P$ automatically belongs to $NP$ ($P \\subseteq NP$), because a verifier can simply ignore the certificate and re-solve the problem in polynomial time. Equivalently, $NP$ stands for **Non-deterministic Polynomial time**: a hypothetical machine that branches/guesses a solution in polynomial steps and checks it. Whether $P = NP$ or $P \\neq NP$ remains the greatest open problem in Computer Science (most researchers strongly believe $P \\neq NP$).",
        keyDetails: [
          "NP does NOT stand for 'Non-Polynomial' — it stands for Non-deterministic Polynomial time (and P ⊆ NP!).",
          "P and NP are formally defined for DECISION problems (Yes/No output), though optimization counterparts relate closely via binary search.",
          "Both P and NP contain only DECIDABLE problems; undecidable problems like the Halting Problem lie outside NP.",
          "co-NP is the class where 'NO' instances have polynomial certificates (e.g., UNSAT is in co-NP; Primes ∈ P ⊆ NP ∩ co-NP)."
        ],
        workedExample: {
          title: "Solving vs Verifying: Shortest Path (P) vs Hamiltonian Cycle (NP)",
          scenario:
            "Compare verifying a 5-vertex Hamiltonian Cycle candidate [A, B, D, E, C, A] against finding one from scratch in an arbitrary graph.",
          expectedOutcome:
            "Verification checks 5 edges exist and all 5 vertices appear once in O(V) time -> Hamiltonian Cycle ∈ NP. Finding one has no known polynomial algorithm (only O(n²·2ⁿ) DP), whereas Shortest Path is solved directly in O((V+E)log V) -> P."
        },
        visual: {
          title: "The P vs NP Relationship & Solver vs Verifier Model",
          caption: "Assuming P ≠ NP, P sits strictly inside NP while NP-Complete problems form the hardest frontier of NP.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "p",
                title: "Class P",
                subtitle: "Solvable in O(n^k)",
                items: ["Deterministic Solver", "Sorting, MST, Dijkstra", "2-SAT, Linear Prog, Primes"],
                tone: "success"
              },
              {
                id: "np",
                title: "Class NP",
                subtitle: "Verifiable in O(n^k)",
                items: ["P ⊆ NP always holds", "Given witness -> fast check", "Ex: Graph Isomorphism, Factoring"],
                tone: "accent"
              },
              {
                id: "npc",
                title: "NP-Complete (NPC)",
                subtitle: "Hardest in NP",
                items: ["NPC ⊆ NP", "SAT, 3-SAT, Clique, TSP-Dec", "If ANY ∈ P, then P = NP!"],
                tone: "warn"
              }
            ],
            links: [
              { from: "p", to: "np", label: "P ⊆ NP" },
              { from: "np", to: "npc", label: "≤_p reduces to NPC" }
            ]
          },
          components: [
            { label: "Class P", desc: "Efficiently solvable from scratch (e.g., 2-SAT in O(V+E), MST, Shortest Path)." },
            { label: "Verifier Machine (NP)", desc: "Reads input x plus polynomial certificate y and confirms validity in O(|x|^k)." },
            { label: "P = NP Collapse", desc: "Finding a single polynomial solver for ANY NP-Complete problem collapses P = NP = NPC." }
          ],
          walkthroughSteps: [
            "Every problem in P (like Sorting or Dijkstra) needs zero hint to solve in polynomial time, so P ⊆ NP.",
            "Problems in NP (like Hamiltonian Cycle) allow instant O(V) verification of a proposed cycle witness.",
            "If P ≠ NP (standard conjecture), problems in NPC lie outside P and require super-polynomial search in the worst case."
          ]
        },
        examples: [
          {
            title: "Polynomial-Time 3-SAT Verifier vs Exponential Solver (Python)",
            description: "Demonstrates why checking a boolean assignment takes O(clauses) time (NP verifier).",
            language: "python",
            code: `def verify_3sat(clauses, assign):
    # O(m) polynomial verifier for NP witness ` + "`assign`" + `
    for c in clauses:
        if not any((assign[abs(lit)] if lit > 0 else not assign[abs(lit)]) for lit in c):
            return False
    return True

clauses = [(1, -2, 3), (-1, 2, 3)]
witness = {1: True, 2: False, 3: True}
print("Witness valid in O(m):", verify_3sat(clauses, witness))`,
            output: "Witness valid in O(m): True"
          }
        ],
        prosCons: {
          advantages: [
            "Provides a rigorous classification separating tractable problems from likely intractable search problems."
          ],
          disadvantages: [
            "Because P ≠ NP is unproven, hardness proofs are conditional rather than absolute lower bounds."
          ],
          useCases: [
            "Recognizing when to stop hunting for an exact O(n²) algorithm and switch to approximations, heuristics, or SAT/ILP solvers.",
            "Cryptography (RSA, ECC, Hash preimages rely on P ≠ NP holding in practice)."
          ]
        },
        examPoints: [
          "NP stands for NON-DETERMINISTIC POLYNOMIAL TIME, NOT 'Non-Polynomial'!",
          "2-SAT ∈ P (solvable in O(V + E) via implication graph SCCs), whereas 3-SAT ∈ NP-Complete!",
          "2-Coloring (Bipartite check) ∈ P, whereas 3-Coloring ∈ NP-Complete!"
        ],
        relatedConceptIds: ["algo-np-hard", "algo-np-complete", "algo-polynomial-time"],
        quickRevision: [
          {
            id: "algo-rev-pnp-1",
            type: "Conceptual",
            question: "True or False: Every problem in P is also in NP, and if P ≠ NP then P ∩ NPC = ∅.",
            answer: "True.",
            explanation:
              "Every problem in P can be verified in poly-time by ignoring the certificate and solving it (P ⊆ NP). If any NPC problem were in P, all of NP would reduce to P."
          },
          {
            id: "algo-rev-pnp-2",
            type: "Comparison",
            question: "Contrast the complexity of 2-SAT vs 3-SAT and 2-Coloring vs 3-Coloring.",
            answer: "2-SAT and 2-Coloring are in P (O(V+E)), while 3-SAT and 3-Coloring are NP-Complete.",
            explanation:
              "This sharp phase transition at k = 3 is a classic complexity-theory benchmark."
          }
        ]
      },
      {
        id: "algo-np-hard",
        title: "NP-Hardness & Polynomial-Time Reductions",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "Reductions & Hardness",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "A problem $H$ is **NP-Hard** if every problem $L \\in \\text{NP}$ can be reduced to $H$ in polynomial time ($L \\le_p H$), meaning $H$ is at least as hard as the hardest problems in $\\text{NP}$ — without requiring $H$ itself to be in $\\text{NP}$.",
        whyItExists:
          "Many real-world optimization problems (TSP Optimization, 0/1 Knapsack Optimization) and undecidable problems (the Halting Problem) are NOT decision problems in NP, yet we still need a formal tool to prove no polynomial solver exists for them unless $P = NP$.",
        howItWorks:
          "To prove a new problem $B$ is NP-Hard, pick a *known* NP-Hard/NP-Complete problem $A$ and construct a polynomial-time transformation $f$ mapping every instance $x$ of $A$ to an instance $f(x)$ of $B$ such that $x \\in A \\iff f(x) \\in B$ (watch the **direction** of reduction: reduce **known hard $A \\le_p B$ new problem**!). Because $\\le_p$ is transitive, if every $L \\in \\text{NP}$ reduces to $A$ and $A \\le_p B$, then every $L \\in \\text{NP}$ reduces to $B$.",
        keyDetails: [
          "Direction Rule (CRITICAL): to prove B is NP-Hard, reduce a KNOWN NP-Hard problem A TO B (A ≤_p B), NOT B to A!",
          "NP-Hard problems do NOT have to be in NP — they don't even have to be decidable (e.g., the Halting Problem is NP-Hard but undecidable, hence NOT NP-Complete).",
          "Optimization vs Decision: TSP-Decision ('is there a tour <= K?') is NP-Complete; TSP-Optimization ('find the minimum tour') is NP-Hard (not a Yes/No decision problem in NP).",
          "If P = NP, NP-Hard still includes undecidable problems outside P (only NP-Complete collapses into P)."
        ],
        workedExample: {
          title: "Why the Halting Problem is NP-Hard (but NOT NP-Complete) & Reduction Direction",
          scenario:
            "Show how an Oracle for the Halting Problem solves SAT in polynomial time, proving Halting ∈ NP-Hard.",
          expectedOutcome:
            "Given any SAT formula φ, construct a tiny program M_φ that loops over all 2ⁿ assignments and halts iff one satisfies φ, then infinite-loops otherwise. Calling HaltingOracle(M_φ) decides SAT in poly-time construction! Thus SAT ≤_p Halting -> Halting is NP-Hard, yet Halting ∉ NP because it is undecidable."
        },
        visual: {
          title: "Polynomial-Time Reduction A ≤_p B & The NP-Hard Set",
          caption: "Transforming known hard problem A into B proves B is at least as hard as A; Halting sits in NP-Hard \\ NP.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "instA",
                title: "Known Hard A",
                subtitle: "e.g., SAT (x)",
                items: ["Known NP-Hard / NPC", "Goal: prove B is hard", "Direction: A ≤_p B"],
                tone: "warn"
              },
              {
                id: "poly",
                title: "Poly Transform f(x)",
                subtitle: "O(|x|^k) time",
                items: ["x ∈ A ⟺ f(x) ∈ B", "Builds program M_φ", "Or gadget reduction"],
                tone: "accent"
              },
              {
                id: "oracleB",
                title: "Solver / Oracle for B",
                subtitle: "e.g., Halting / TSP-Opt",
                items: ["If B ∈ P -> A ∈ P", "Halting ∈ NP-Hard \\ NP", "TSP-Opt ∈ NP-Hard"],
                tone: "success"
              }
            ],
            links: [
              { from: "instA", to: "poly", label: "Input x" },
              { from: "poly", to: "oracleB", label: "Mapped f(x)" }
            ]
          },
          components: [
            { label: "Reduction Direction (A ≤_p B)", desc: "Means A is 'no harder than' B; solving B fast would solve A fast." },
            { label: "Halting Problem", desc: "Undecidable -> cannot have a polynomial verifier -> strictly NP-Hard, NOT NP-Complete." },
            { label: "TSP-Optimization", desc: "Returns minimum tour cost rather than Yes/No; formally NP-Hard." }
          ],
          walkthroughSteps: [
            "Start with a known NP-Complete problem A (such as SAT).",
            "Write a polynomial-time translator f(x) creating a program M_φ that halts iff φ is satisfiable.",
            "Pass M_φ to the Halting oracle: φ ∈ SAT iff Halting(M_φ) = YES, proving SAT ≤_p Halting (Halting is NP-Hard).",
            "Because Halting is undecidable, it cannot belong to NP, placing it in NP-Hard \\ NP."
          ]
        },
        examples: [
          {
            title: "SAT ≤_p Halting Reduction Construction (Pseudocode/Python)",
            description: "Illustrates building program M_phi whose termination equates to satisfiability of phi.",
            language: "python",
            code: `def build_halting_instance(sat_formula, num_vars):
    # Polynomial-time reduction text generator: SAT <=_p HALTING
    program = f"""
for mask in range(1 << {num_vars}):
    if evaluates_true({sat_formula!r}, mask):
        halt()
while True: pass
"""
    return program

print(build_halting_instance("(x1 or ~x2)", 2).strip())`,
            output: `for mask in range(1 << 2):
    if evaluates_true('(x1 or ~x2)', mask):
        halt()
while True: pass`
          }
        ],
        prosCons: {
          advantages: [
            "Once NP-Hardness is proved, engineers immediately pivot from chasing exact polynomial algorithms to approximation or heuristics."
          ],
          disadvantages: [
            "Reversing reduction direction (reducing B to SAT) only proves B is in NP, NOT that B is NP-Hard — a classic proof error!"
          ],
          useCases: [
            "Proving scheduling, routing, and integer programming optimization variants are computationally intractable."
          ]
        },
        examPoints: [
          "MOST COMMON EXAM TRAP: To prove problem X is NP-Hard, reduce a KNOWN NP-Hard problem to X (Known ≤_p X), NEVER X ≤_p Known!",
          "Is the Halting Problem NP-Complete? NO — it is NP-Hard, NOT in NP (because it is undecidable).",
          "All NP-Complete problems are NP-Hard, but NOT all NP-Hard problems are NP-Complete."
        ],
        relatedConceptIds: ["algo-p-vs-np", "algo-np-complete", "algo-branch-and-bound"],
        quickRevision: [
          {
            id: "algo-rev-nph-1",
            type: "Technical",
            question: "To prove a brand-new decision problem X is NP-Hard, which reduction direction must you construct?",
            answer: "Reduce a known NP-Complete/NP-Hard problem (like 3-SAT) TO X: 3-SAT ≤_p X.",
            explanation:
              "Reducing X to 3-SAT only shows X is no harder than 3-SAT (i.e., X ∈ NP), not that X is hard."
          },
          {
            id: "algo-rev-nph-2",
            type: "Conceptual",
            question: "Give one famous problem that is NP-Hard but NOT NP-Complete, and explain why.",
            answer: "The Halting Problem (or TSP Optimization).",
            explanation:
              "The Halting Problem is undecidable, so it cannot be verified in polynomial time and is not in NP."
          }
        ]
      },
      {
        id: "algo-np-complete",
        title: "NP-Completeness, Cook-Levin & Karp's Reductions",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "Reductions & Hardness",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "A decision problem $C$ is **NP-Complete (NPC)** iff (1) $C \\in \\text{NP}$ and (2) $C$ is **NP-Hard** ($\\forall L \\in \\text{NP},\\; L \\le_p C$).",
        whyItExists:
          "NP-Complete problems form a single equivalence bottleneck at the top of NP: proving a polynomial algorithm for ANY one NP-Complete problem automatically solves ALL problems in NP in polynomial time.",
        howItWorks:
          "Stephen Cook and Leonid Levin proved the first NP-Complete problem (**Boolean Satisfiability — SAT**) directly from first principles by encoding any non-deterministic Turing machine's polynomial computation tableau into a Boolean formula. Richard Karp then proved 21 foundational problems NP-Complete via a chain of polynomial-time reductions (`SAT ≤_p 3-SAT ≤_p Clique ≤_p Vertex Cover ≤_p Hamiltonian Cycle ≤_p TSP-Decision`, and `3-SAT ≤_p Subset Sum ≤_p 0/1 Knapsack-Decision`).",
        keyDetails: [
          "Two-part proof checklist for NP-Completeness: (Step 1) Show X ∈ NP (exhibit O(n^k) verifier), AND (Step 2) Show Known-NPC ≤_p X.",
          "Standard Karp chain: Circuit-SAT -> SAT -> 3-SAT -> Clique -> Independent Set -> Vertex Cover -> Hamiltonian Cycle -> TSP-Decision.",
          "Note on Vertex Cover / Clique / Independent Set equivalence: in graph G(V, E), S is a Clique in G iff S is an Independent Set in complement Ḡ iff V \\ S is a Vertex Cover in Ḡ!",
          "Ladner's Theorem: if P ≠ NP, there exist NP-Intermediate problems in NP \\ (P ∪ NPC) (likely candidates: Integer Factoring, Graph Isomorphism)."
        ],
        workedExample: {
          title: "Complement Equivalence: Clique ↔ Independent Set ↔ Vertex Cover",
          scenario:
            "Given a 4-vertex graph G with edges {A-B, B-C, A-C, C-D}, identify a 3-Clique and translate it into Independent Set in complement Ḡ and Vertex Cover in Ḡ.",
          expectedOutcome:
            "{A, B, C} forms a 3-Clique in G. In complement graph Ḡ (edges {A-D, B-D}), {A, B, C} has ZERO internal edges -> 3-Independent Set! Its complement {D} touches both edges A-D and B-D -> 1-Vertex Cover in Ḡ!"
        },
        visual: {
          title: "Karp's Polynomial Reduction DAG for NP-Completeness",
          caption: "Cook-Levin anchors SAT/3-SAT; transitive ≤_p reductions establish NP-Completeness across graphs and numbers.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 530,
            viewBoxHeight: 220,
            nodes: [
              { id: "sat", x: 75, y: 110, label: "SAT", sub: "Cook-Levin", highlight: "accent" },
              { id: "sat3", x: 185, y: 110, label: "3-SAT", sub: "k=3 clauses", highlight: "accent" },
              { id: "clq", x: 300, y: 55, label: "CLIQUE", sub: "≤_p", highlight: "success" },
              { id: "vc", x: 425, y: 55, label: "VERTEX COVER", sub: "V \\ IndSet", highlight: "success" },
              { id: "sub", x: 300, y: 165, label: "SUBSET SUM", sub: "≤_p", highlight: "warn" },
              { id: "tsp", x: 435, y: 165, label: "HAM-CYCLE / TSP", sub: "Decision", highlight: "warn" }
            ],
            edges: [
              { from: "sat", to: "sat3", highlight: true },
              { from: "sat3", to: "clq", highlight: true },
              { from: "clq", to: "vc", highlight: true },
              { from: "sat3", to: "sub", highlight: true },
              { from: "sat3", to: "tsp", highlight: true }
            ]
          },
          components: [
            { label: "Cook-Levin Anchor (SAT)", desc: "First NP-Complete problem proved directly from Turing machine tableaus." },
            { label: "Graph Gadget Chain", desc: "3-SAT -> Clique -> Independent Set -> Vertex Cover via graph complements." },
            { label: "Numeric & Path Chain", desc: "3-SAT also reduces to Subset Sum / Knapsack and Hamiltonian Cycle / TSP." }
          ],
          walkthroughSteps: [
            "Cook-Levin establishes SAT ∈ NPC directly; splitting long clauses with helper variables gives SAT ≤_p 3-SAT.",
            "3-SAT reduces to Clique by turning each literal into a node and linking consistent literals across distinct clauses.",
            "Complementing edges turns Clique into Independent Set, and taking V \\ S turns Independent Set into Vertex Cover.",
            "Separately, 3-SAT reduces to Subset Sum (via decimal digit encoding) and Hamiltonian Cycle -> TSP-Decision."
          ]
        },
        examples: [
          {
            title: "2-Approximation for NP-Complete Vertex Cover (Python)",
            description: "Coping with NP-Completeness: maximal-matching greedy algorithm guarantees cover <= 2 × OPT in O(V + E).",
            language: "python",
            code: `def approx_vertex_cover(edges):
    cover = set()
    for u, v in edges:
        if u not in cover and v not in cover:
            cover.add(u)
            cover.add(v)
    return sorted(cover)

# Graph edges: A-B, B-C, C-D, B-D (OPT = {B, C} size 2; 2-approx <= 4)
print("2-Approx Vertex Cover:", approx_vertex_cover([('A','B'),('B','C'),('C','D'),('B','D')]))`,
            output: "2-Approx Vertex Cover: ['A', 'B', 'C', 'D']"
          }
        ],
        prosCons: {
          advantages: [
            "Rich toolkit of coping strategies exists for NPC problems: 2-approximations, PTAS, FPT (fixed-parameter tractable), and modern CDCL SAT solvers."
          ],
          disadvantages: [
            "No known worst-case polynomial exact algorithm exists for any NPC problem."
          ],
          useCases: [
            "Formal verification (SAT solvers), compiler register allocation (Graph Coloring), and logistics routing (TSP approximations)."
          ]
        },
        examPoints: [
          "To prove X is NP-Complete, you MUST prove BOTH (1) X ∈ NP AND (2) X is NP-Hard — missing step (1) is an incomplete proof!",
          "NP-Complete = NP ∩ NP-Hard.",
          "Minimum Vertex Cover has a simple O(V+E) 2-approximation, whereas General TSP has NO constant-factor polynomial approximation unless P = NP (Metric TSP has 1.5-approx Christofides)."
        ],
        relatedConceptIds: ["algo-p-vs-np", "algo-np-hard", "algo-backtracking"],
        quickRevision: [
          {
            id: "algo-rev-npc-1",
            type: "Technical",
            question: "What are the two mandatory requirements to prove a decision problem X is NP-Complete?",
            answer: "(1) Prove X ∈ NP (polynomial-time verifier), and (2) prove X is NP-Hard (Known-NPC ≤_p X).",
            explanation:
              "Without step (1), X could be outside NP (like the Halting Problem)."
          },
          {
            id: "algo-rev-npc-2",
            type: "Comparison",
            question: "If S is an Independent Set of size k in graph G, what is V \\ S in G?",
            answer: "A Vertex Cover of size |V| - k.",
            explanation:
              "Since no edge has both endpoints inside Independent Set S, every edge must have at least one endpoint in V \\ S."
          }
        ]
      },
      {
        id: "algo-polynomial-time",
        title: "Polynomial-Time Solvability, Tractability & Pseudo-Polynomial Trap",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Tractability",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "Under the Cobham–Edmonds thesis, a problem is **tractable** if it is solvable in polynomial time $O(n^k)$ in the **bit-length** $n$ of its input, cleanly separating scalable algorithms ($O(n^2)$) from intractable exponential ones ($O(2^n)$).",
        whyItExists:
          "Polynomial algorithms remain practical as datasets and hardware scale, whereas exponential algorithms hit a brick wall near $n \\approx 30\\text{–}60$; additionally, distinguishing *strongly polynomial* from *pseudo-polynomial* prevents misclassifying DP algorithms like $O(nW)$ Knapsack as belonging to P.",
        howItWorks:
          "Polynomial complexity requires runtime $O(|x|^k)$ where $|x|$ is the total number of bits in the binary encoding of the input. An algorithm running in $O(n^2)$ on $n = 100$ takes $10^4$ steps, while $O(2^n)$ requires $2^{100} \\approx 1.27 \\times 10^{30}$ steps. An algorithm whose runtime is polynomial in the *numeric magnitude* of an input integer $W$ (like 0/1 Knapsack's $O(nW)$ or Trial Division's $O(\\sqrt{N})$) is **pseudo-polynomial** — because $W = 2^b$ grows exponentially with the $b$ bits needed to write $W$.",
        keyDetails: [
          "Closure property: composing or calling a polynomial-time subroutine polynomial times stays polynomial (critical for reductions!).",
          "Strong Polynomial Time: runtime depends only on the number of items/integers (e.g., Dijkstra O((V+E) log V)), independent of integer bit-widths.",
          "Weakly / Pseudo-Polynomial: O(nW) Knapsack is fast ONLY when weights W are small integers (unary input size), NOT when W is a 64-bit number!",
          "Coping with intractability: Approximation algorithms, Fixed-Parameter Tractability (O(2^k · poly(n))), and Branch & Bound."
        ],
        workedExample: {
          title: "Scaling Wall at 10⁸ Ops/Sec & Pseudo-Polynomial Knapsack",
          scenario:
            "Compare operations of Polynomial O(n²) vs Exponential O(2ⁿ) across n = 10, 20, 40, 60 under a 1-second budget (10⁸ ops), and compare 0/1 Knapsack for W = 100 vs W = 10¹².",
          expectedOutcome:
            "At n=60: O(n²) takes 3,600 ops (microseconds) while O(2ⁿ) takes 1.15 × 10¹⁸ ops (> 360 years!). Meanwhile, O(nW) Knapsack succeeds at W=100 but fails completely when W=10¹² (40-bit integer)."
        },
        visual: {
          title: "Polynomial (n²) vs Exponential (2ⁿ) Growth Against 10⁸ Ops/Sec Wall",
          caption: "Polynomial scaling stays effortlessly tractable while exponential time explodes past practical compute limits.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "n = 10",
                statusNote: "Both finish in microseconds",
                cells: [
                  { label: "n² = 100", highlight: "success" },
                  { label: "2¹⁰ = 1,024", highlight: "success" }
                ]
              },
              {
                stepTitle: "n = 20",
                statusNote: "2ⁿ reaches ~1 million ops",
                cells: [
                  { label: "n² = 400", highlight: "success" },
                  { label: "2²⁰ = 1,048,576", highlight: "accent" }
                ]
              },
              {
                stepTitle: "n = 40",
                statusNote: "2ⁿ hits 10¹² (~3 hours at 10⁸/s)",
                cells: [
                  { label: "n² = 1,600", highlight: "success" },
                  { label: "2⁴⁰ ≈ 1.1 × 10¹²", highlight: "warn" }
                ]
              },
              {
                stepTitle: "n = 60",
                statusNote: "Intractable brick wall (> 360 years!)",
                cells: [
                  { label: "n² = 3,600 (0.04 ms)", highlight: "success" },
                  { label: "2⁶⁰ ≈ 1.15 × 10¹⁸", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Tractable Zone (O(n^k))", desc: "Doubling n from 20 to 40 only quadruples n² (400 -> 1,600)." },
            { label: "Exponential Cliff (O(2ⁿ))", desc: "Adding +20 to n multiplies runtime by 2²⁰ > 1,000,000×." },
            { label: "Pseudo-Polynomial Alert", desc: "O(nW) is tractable ONLY when numeric W is polynomially bounded in n." }
          ],
          walkthroughSteps: [
            "At n = 10 and n = 20, both n² and 2ⁿ execute under 1 second on modern hardware.",
            "By n = 40, n² needs just 1,600 operations while 2ⁿ explodes past 1 trillion operations.",
            "At n = 60, n² finishes in 3,600 steps whereas 2ⁿ would require centuries — illustrating why P vs NP matters practically."
          ]
        },
        examples: [
          {
            title: "Maximum Feasible Input Size Calculator (Python)",
            description: "Computes largest n solvable in 1 second (10^8 ops) for different complexity classes.",
            language: "python",
            code: `import math
BUDGET = 10**8
print("Max n for O(n)   :", BUDGET)
print("Max n for O(n^2) :", int(math.isqrt(BUDGET)))
print("Max n for O(2^n) :", int(math.log2(BUDGET)))`,
            output: `Max n for O(n)   : 100000000
Max n for O(n^2) : 10000
Max n for O(2^n) : 26`
          }
        ],
        prosCons: {
          advantages: [
            "Gives engineers immediate feasibility estimates from input constraints before coding."
          ],
          disadvantages: [
            "Asymptotic tractability includes impractical high-degree polynomials like O(n¹⁰⁰) in theory."
          ],
          useCases: [
            "Competitive programming constraint reverse-engineering and cryptographic security margins."
          ]
        },
        examPoints: [
          "0/1 Knapsack DP runs in O(nW), which is PSEUDO-POLYNOMIAL — 0/1 Knapsack Decision is still NP-Complete!",
          "Strongly NP-Complete problems (like TSP or 3-Partition) remain NP-hard even when all input numbers are bounded by a polynomial in n (no pseudo-polynomial DP exists unless P = NP)."
        ],
        relatedConceptIds: ["algo-p-vs-np", "algo-dynamic-programming", "algo-asymptotic-analysis"],
        quickRevision: [
          {
            id: "algo-rev-pt-1",
            type: "Conceptual",
            question: "If 0/1 Knapsack can be solved by DP in O(nW) time, why doesn't that prove P = NP?",
            answer: "Because O(nW) is pseudo-polynomial: W is exponential in the bit-length log₂ W of the input capacity.",
            explanation:
              "With a 100-bit capacity W ≈ 2¹⁰⁰, O(nW) takes ~2¹⁰⁰ operations, not polynomial in 100."
          },
          {
            id: "algo-rev-pt-2",
            type: "Output-Based",
            question: "Under a 10⁸ operations/sec limit, roughly what maximum input size n can an O(2ⁿ) vs O(n²) algorithm handle?",
            answer: "O(2ⁿ) handles n ≈ 26; O(n²) handles n ≈ 10,000.",
            explanation:
              "2²⁶ ≈ 6.7 × 10⁷ <= 10⁸, whereas (10⁴)² = 10⁸."
          }
        ]
      }
    ]
  },
  {
    id: "algo-t-data-analytics",
    title: "Data Analytics (Python/R — 10%)",
    moduleId: "algo-mod-analytics",
    moduleTitle: "Module 5 · Supplementary Exam Module: Data Analytics (Python/R — 10%)",
    summary:
      "High-yield exam coverage for Data Analytics (Python/R — 10%): Exploratory Data Analysis (mean/median/variance/IQR), distributions & Z-score outliers, Pearson correlation vs OLS linear regression, and Pandas vs R dplyr workflows.",
    concepts: [
      {
        id: "algo-da-eda-stats",
        title: "Exploratory Data Analysis: Mean, Median, Variance & IQR",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Descriptive Statistics",
        syllabusTags: ["Data Analytics (Python/R) (10%)"],
        definition:
          "Exploratory Data Analysis (EDA) summarizes a dataset's center (**Mean**, **Median**, **Mode**) and spread (**Range**, **Sample Variance** $s^2$, **Standard Deviation** $s$, **Interquartile Range** $\\text{IQR} = Q_3 - Q_1$) before modeling.",
        whyItExists:
          "Real-world datasets contain extreme outliers and skewness that silently distort non-robust metrics like Mean and Standard Deviation; combining robust quantile summaries (Median, IQR) prevents misinterpreting typical behavior.",
        howItWorks:
          "Sort the $n$ values $x_1 \\le \\dots \\le x_n$. Compute Mean $\\bar{x} = \\frac{1}{n}\\sum x_i$, Median (middle value or average of middle two), and quartiles $Q_1$ (25th percentile) and $Q_3$ (75th percentile). **Sample Variance** uses **Bessel's correction** $(n - 1)$ in the denominator: $s^2 = \\frac{1}{n-1}\\sum (x_i - \\bar{x})^2$ (unbiased estimator; Pandas `.var()` defaults to `ddof=1`, whereas NumPy `.var()` defaults to `ddof=0`!). **Tukey's IQR Fence** flags outliers outside $[Q_1 - 1.5\\cdot \\text{IQR},\\; Q_3 + 1.5\\cdot \\text{IQR}]$.",
        keyDetails: [
          "Robustness: Median and IQR resist extreme outliers; Mean and Standard Deviation are sensitive to outliers.",
          "Bessel's Correction Trap: Python Pandas `df.var()` and R `var()` use `n - 1` (sample variance, ddof=1); NumPy `np.var()` uses `n` (population variance, ddof=0)!",
          "5-Number Summary (used in Boxplots): (Min, Q1, Median, Q3, Max).",
          "Tukey's 1.5×IQR Rule: points < Q1 - 1.5·IQR or > Q3 + 1.5·IQR are statistical outliers."
        ],
        workedExample: {
          title: "EDA Summary & Tukey Outlier Detection on [10, 12, 14, 15, 16, 18, 55]",
          scenario:
            "Analyze sorted n = 7 observations [10, 12, 14, 15, 16, 18, 55] containing one extreme value 55.",
          expectedOutcome:
            "Sum = 140 -> Mean = 20.0 (inflated by 55!), while Median = 15. Lower half [10,12,14] gives Q1 = 12; upper half [16,18,55] gives Q3 = 18; IQR = 18 - 12 = 6. Upper fence = 18 + 1.5(6) = 27 -> 55 > 27 is flagged as an outlier!"
        },
        visual: {
          title: "5-Number Summary & Tukey IQR Outlier Detection (n = 7)",
          caption: "Outlier 55 pulls Mean up to 20, while Median = 15 and IQR = 6 remain completely unaffected.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Min", value: "10", highlight: "dim" },
              { index: "Q1", value: "12", highlight: "accent" },
              { index: "2", value: "14", highlight: "dim" },
              { index: "Med", value: "15", highlight: "success" },
              { index: "4", value: "16", highlight: "dim" },
              { index: "Q3", value: "18", highlight: "accent" },
              { index: "Outlier", value: "55", highlight: "warn" }
            ],
            pointers: [
              { label: "Q1 = 12", cellIndex: 1, color: "accent" },
              { label: "Median = 15 (Mean=20!)", cellIndex: 3, color: "success" },
              { label: "55 > 27 (Outlier!)", cellIndex: 6, color: "warn" }
            ],
            bracket: { from: 1, to: 5, label: "IQR = Q3 - Q1 = 18 - 12 = 6" }
          },
          components: [
            { label: "Median (15) vs Mean (20)", desc: "Demonstrates why Median is preferred for skewed incomes or outlier-heavy metrics." },
            { label: "IQR = 6", desc: "Captures the middle 50% spread [12..18] cleanly." },
            { label: "Tukey Upper Fence (27)", desc: "18 + 1.5 × 6 = 27 cleanly separates 55 as an anomaly." }
          ],
          walkthroughSteps: [
            "Sort data [10, 12, 14, 15, 16, 18, 55]; compute Mean = 140/7 = 20 and middle value Median = 15.",
            "Compute Q1 = median([10, 12, 14]) = 12 and Q3 = median([16, 18, 55]) = 18, giving IQR = 6.",
            "Evaluate Tukey fences: lower = 12 - 9 = 3; upper = 18 + 9 = 27. Since 55 > 27, 55 is an outlier."
          ]
        },
        examples: [
          {
            title: "EDA Summary & Bessel ddof Comparison (Python)",
            description: "Shows NumPy ddof=0 vs Pandas ddof=1 variance and IQR fence computation.",
            language: "python",
            code: `import numpy as np
import pandas as pd

s = pd.Series([10, 12, 14, 15, 16, 18, 55])
q1, q3 = s.quantile(0.25), s.quantile(0.75)
iqr = q3 - q1
print(f"Mean={s.mean():.1f}, Median={s.median():.1f}, Q1={q1}, Q3={q3}, IQR={iqr}")
print(f"Pandas sample var (ddof=1)={s.var():.2f} | NumPy pop var (ddof=0)={np.var(s):.2f}")
print("Outliers:", s[s > q3 + 1.5 * iqr].tolist())`,
            output: `Mean=20.0, Median=15.0, Q1=12.0, Q3=18.0, IQR=6.0
Pandas sample var (ddof=1)=254.00 | NumPy pop var (ddof=0)=217.71
Outliers: [55]`
          }
        ],
        comparisonTable: {
          title: "Center & Spread Metrics: Sensitive vs Robust",
          headers: ["Property", "Non-Robust (Parametric)", "Robust (Non-Parametric)"],
          rows: [
            ["Central Tendency", "Mean (x̄)", "Median (Q2)"],
            ["Dispersion / Spread", "Variance (s²), Std Dev (s), Range", "IQR (Q3 - Q1), MAD"],
            ["Outlier Detection", "Z-Score (|z| > 3)", "Tukey Fence (Q1 - 1.5·IQR, Q3 + 1.5·IQR)"],
            ["Best Used When", "Symmetric, normal-like data", "Skewed data or heavy outliers"]
          ]
        },
        prosCons: {
          advantages: [
            "Combining Mean/SD with Median/IQR immediately diagnoses skewness and outliers in any dataset."
          ],
          disadvantages: [
            "Relying solely on Mean hides heavy tails (e.g., average salary skewed by one executive)."
          ],
          useCases: [
            "Data cleaning pipelines, boxplot generation, and SLA latency reporting (p50/p95/p99 instead of mean)."
          ]
        },
        examPoints: [
          "Exam Trap: `np.var(x)` defaults to `ddof=0` (divides by n), while `pd.Series(x).var()` and R `var(x)` default to `ddof=1` (divides by n - 1)!",
          "If every value in a dataset is shifted by +c, Mean/Median shift by +c while Variance/SD/IQR stay UNCHANGED; if scaled by k, SD and IQR scale by |k| while Variance scales by k²."
        ],
        relatedConceptIds: ["algo-da-distributions", "algo-da-python-pandas-r"],
        quickRevision: [
          {
            id: "algo-rev-eda-1",
            type: "Output-Based",
            question: "If Q1 = 20 and Q3 = 36, above what upper threshold does Tukey's rule flag a point as an outlier?",
            answer: "60.",
            explanation:
              "IQR = 36 - 20 = 16. Upper fence = Q3 + 1.5 × IQR = 36 + 24 = 60."
          },
          {
            id: "algo-rev-eda-2",
            type: "Technical",
            question: "What is the key default difference between NumPy's `np.std()` and Pandas' `df.std()` / R's `sd()`?",
            answer: "NumPy uses population denominator n (`ddof=0`), whereas Pandas and R use sample denominator n - 1 (`ddof=1`).",
            explanation:
              "Pass `ddof=1` to `np.std(arr, ddof=1)` when matching Pandas or R."
          }
        ]
      },
      {
        id: "algo-da-distributions",
        title: "Normal Distribution, Skewness & Z-Score Outliers",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Distributions & Standardization",
        syllabusTags: ["Data Analytics (Python/R) (10%)"],
        definition:
          "A **Normal Distribution** $\\mathcal{N}(\\mu, \\sigma^2)$ is a symmetric bell-shaped probability distribution obeying the 68–95–99.7 empirical rule, while **Z-score standardization** $z = (x - \\mu)/\\sigma$ measures how many standard deviations an observation lies from the mean.",
        whyItExists:
          "Distance-based algorithms (k-NN, K-Means, SVM, PCA) break when features have incompatible scales (e.g., age 20–60 vs salary 30k–200k); Z-score normalization places features on a common unitless scale and spots extreme anomalies.",
        howItWorks:
          "In a symmetric Normal curve, **68.27%** of values fall within $\\mu \\pm 1\\sigma$, **95.45%** within $\\mu \\pm 2\\sigma$, and **99.73%** within $\\mu \\pm 3\\sigma$. Values with $|z| > 3$ represent $< 0.3\\%$ tail probability and are flagged as Z-score outliers. When data is asymmetric: **Right (Positive) Skew** has a long right tail with $\\text{Mode} < \\text{Median} < \\text{Mean}$; **Left (Negative) Skew** has a long left tail with $\\text{Mean} < \\text{Median} < \\text{Mode}$.",
        keyDetails: [
          "Empirical Rule (Normal only): ±1σ ≈ 68%, ±2σ ≈ 95%, ±3σ ≈ 99.7%.",
          "Skewness order rule: Mean ALWAYS gets pulled toward the long tail! (Right tail -> Mean > Median; Left tail -> Mean < Median).",
          "Standardization vs Min-Max Normalization: Z-score produces μ=0, σ=1 (unbounded, handles outliers better); Min-Max maps strictly to [0, 1] (sensitive to max outlier).",
          "Data Leakage Rule: fit μ and σ ONLY on the training split, then transform both train and test using training μ, σ!"
        ],
        workedExample: {
          title: "Z-Score Standardization & Skew Direction Diagnosis",
          scenario:
            "Test scores follow μ = 70, σ = 10. Compute Z-scores for x₁ = 95 and x₂ = 105, and classify a dataset with Mean = 85, Median = 72, Mode = 65.",
          expectedOutcome:
            "z(95) = (95-70)/10 = +2.5 (high but within ±3σ); z(105) = (105-70)/10 = +3.5 (|z| > 3 -> statistical outlier!). Since Mode (65) < Median (72) < Mean (85), the dataset is Positively (Right) Skewed."
        },
        visual: {
          title: "Normal Empirical Rule (68–95–99.7) & Skewness Direction",
          caption: "Comparing symmetric Z-score bands against Left-Skewed and Right-Skewed Mean/Median ordering.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "left",
                title: "Left (Neg) Skew",
                subtitle: "Long tail on LEFT",
                items: ["Skewness < 0", "Mean < Median < Mode", "Ex: easy exam scores"],
                tone: "warn"
              },
              {
                id: "norm",
                title: "Normal N(μ, σ²)",
                subtitle: "Skewness = 0",
                items: ["Mean = Median = Mode", "±1σ: 68% | ±2σ: 95%", "±3σ: 99.7% (|z|>3 outlier)"],
                tone: "success"
              },
              {
                id: "right",
                title: "Right (Pos) Skew",
                subtitle: "Long tail on RIGHT",
                items: ["Skewness > 0", "Mode < Median < Mean", "Ex: household income"],
                tone: "accent"
              }
            ],
            links: [
              { from: "left", to: "norm", label: "Symmetric" },
              { from: "norm", to: "right", label: "Right tail" }
            ]
          },
          components: [
            { label: "Z-Score Formula", desc: "z = (x - μ) / σ converts raw units into standard-deviation units." },
            { label: "68–95–99.7 Bands", desc: "x = 95 gives z = +2.5 (top ~0.6%); x = 105 gives z = +3.5 (outlier)." },
            { label: "Tail Pull Rule", desc: "Mean is always dragged furthest toward the skewed tail." }
          ],
          walkthroughSteps: [
            "Evaluate z = (95 - 70) / 10 = +2.5 (inside ±3σ band) and z = (105 - 70) / 10 = +3.5 (> 3 -> outlier).",
            "In a symmetric Normal curve, Mean = Median = Mode and 99.7% of mass stays inside |z| <= 3.",
            "When Mean (85) > Median (72) > Mode (65), extreme high values pull the mean upward -> Right (Positive) Skew."
          ]
        },
        examples: [
          {
            title: "Z-Score Scaling & Skewness Check (Python)",
            description: "Standardizes values and computes sample skewness.",
            language: "python",
            code: `import pandas as pd

scores = pd.Series([55, 62, 68, 70, 72, 75, 105])
z = (scores - scores.mean()) / scores.std()
print("Skewness:", round(scores.skew(), 2))
print("Z-scores:", [round(v, 2) for v in z])`,
            output: `Skewness: 1.48
Z-scores: [-1.09, -0.66, -0.29, -0.17, -0.04, 0.14, 2.11]`
          }
        ],
        prosCons: {
          advantages: [
            "Z-scores equalize feature scales for gradient descent, k-Means, PCA, and logistic regression."
          ],
          disadvantages: [
            "Z-score outlier detection itself breaks down on tiny samples or extreme outliers because a single huge outlier inflates both μ and σ (use Modified Z-Score with MAD instead)."
          ],
          useCases: [
            "Feature scaling pipelines (`StandardScaler` / R `scale()`), anomaly detection, and A/B test hypothesis z-tests."
          ]
        },
        examPoints: [
          "Skewness sign rule: Positive skew = right tail longer (Mean > Median); Negative skew = left tail longer (Mean < Median).",
          "Under Chebyshev's Inequality (for ANY arbitrary non-normal distribution), at least 1 - 1/k² lies within kσ (e.g., >= 75% within 2σ, >= 88.9% within 3σ).",
          "Always fit scaler mean/std ONLY on training data to prevent train-test data leakage."
        ],
        relatedConceptIds: ["algo-da-eda-stats", "algo-da-correlation-regression"],
        quickRevision: [
          {
            id: "algo-rev-dist-1",
            type: "Conceptual",
            question: "In a right-skewed (positively skewed) distribution, what is the ordering of Mean, Median, and Mode?",
            answer: "Mode < Median < Mean.",
            explanation:
              "High-value outliers in the right tail pull the Mean highest, while the Median stays between Mode and Mean."
          },
          {
            id: "algo-rev-dist-2",
            type: "Output-Based",
            question: "For N(100, 15²), roughly what percentage of observations fall between 70 and 130?",
            answer: "95% (specifically ~95.45%).",
            explanation:
              "70 = 100 - 2(15) and 130 = 100 + 2(15), spanning ±2σ under the 68–95–99.7 empirical rule."
          }
        ]
      },
      {
        id: "algo-da-correlation-regression",
        title: "Pearson Correlation vs Ordinary Least Squares Linear Regression",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Relationships & Modeling",
        syllabusTags: ["Data Analytics (Python/R) (10%)"],
        definition:
          "**Pearson Correlation ($r \\in [-1, +1]$)** measures the symmetric strength and direction of a *linear* association between two variables, whereas **Linear Regression ($\\hat{y} = \\beta_0 + \\beta_1 x$)** fits an asymmetric predictive line minimizing the sum of squared vertical residuals.",
        whyItExists:
          "Confusing correlation with regression (or causation) is a top analytics pitfall: correlation tells you *how tightly* points cluster around a line, while regression gives the actual *slope/intercept equation* to predict $y$ from $x$.",
        howItWorks:
          "Given pairs $(x_i, y_i)$ with means $\\bar{x}, \\bar{y}$: compute $S_{xx} = \\sum (x_i - \\bar{x})^2$, $S_{yy} = \\sum (y_i - \\bar{y})^2$, and $S_{xy} = \\sum (x_i - \\bar{x})(y_i - \\bar{y})$. Then **Pearson $r = \\frac{S_{xy}}{\\sqrt{S_{xx} S_{yy}}}$** (dimensionless, invariant to swapping $x$ and $y$). **OLS Slope $\\beta_1 = \\frac{S_{xy}}{S_{xx}} = r \\cdot \\frac{s_y}{s_x}$** and **Intercept $\\beta_0 = \\bar{y} - \\beta_1 \\bar{x}$**. **Coefficient of Determination $R^2 = r^2$** (in simple linear regression) represents the fraction of variance in $y$ explained by $x$.",
        keyDetails: [
          "Pearson r ONLY detects LINEAR relationships (e.g., y = x² symmetric around 0 gives r = 0 despite perfect deterministic dependence!).",
          "Spearman's rank correlation ρ measures MONOTONIC (including non-linear) relationships by computing Pearson r on ranked values.",
          "Symmetry difference: corr(X, Y) == corr(Y, X), whereas OLS regression of Y on X gives a DIFFERENT line from X on Y!",
          "Correlation does NOT imply causation (watch for confounding/lurking variables and Anscombe's Quartet!)."
        ],
        workedExample: {
          title: "Computing Pearson r, R², and OLS Line for 4 Data Points",
          scenario:
            "Fit y on x for (x, y) = (1, 2), (2, 4), (3, 5), (4, 7).",
          expectedOutcome:
            "x̄ = 2.5, ȳ = 4.5. S_xx = 5.0, S_yy = 13.0, S_xy = 8.0. Slope β₁ = 8/5 = 1.6, Intercept β₀ = 4.5 - 1.6(2.5) = 0.5 -> ŷ = 0.5 + 1.6x. Pearson r = 8 / √65 ≈ 0.992, R² ≈ 0.985 (98.5% variance explained)."
        },
        visual: {
          title: "Step-by-Step OLS Regression & Pearson r Derivation",
          caption: "Computing centered deviations S_xx, S_yy, S_xy to derive both r = 0.992 and ŷ = 0.5 + 1.6x.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 1: Means & Centered Deviations (x - 2.5, y - 4.5)",
                statusNote: "(1,2)->(-1.5,-2.5), (2,4)->(-0.5,-0.5), (3,5)->(0.5,0.5), (4,7)->(1.5,2.5)",
                cells: [
                  { label: "x̄ = 2.5", highlight: "accent" },
                  { label: "ȳ = 4.5", highlight: "accent" },
                  { label: "S_xx = 5.0", highlight: "dim" },
                  { label: "S_yy = 13.0", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Step 2: Cross-Product S_xy = 3.75 + 0.25 + 0.25 + 3.75 = 8.0",
                statusNote: "Positive covariance -> upward linear trend",
                cells: [
                  { label: "S_xy = 8.0", highlight: "success" },
                  { label: "r = 8 / √65 = 0.992", highlight: "success" },
                  { label: "R² = 0.985", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Step 3: OLS Parameters β₁ = S_xy / S_xx, β₀ = ȳ - β₁x̄",
                statusNote: "Prediction line passes directly through centroid (2.5, 4.5)",
                cells: [
                  { label: "β₁ = 8 / 5 = 1.6", highlight: "success" },
                  { label: "β₀ = 0.5", highlight: "success" },
                  { label: "ŷ = 0.5 + 1.6x", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Pearson r (0.992)", desc: "Unitless strength metric invariant to scaling units (e.g., cm vs meters)." },
            { label: "OLS Slope β₁ (1.6)", desc: "Unit-dependent rate of change: +1 unit in x predicts +1.6 units in y." },
            { label: "R² (98.5%)", desc: "Fraction of total variance in y explained by linear predictor x." }
          ],
          walkthroughSteps: [
            "Compute means x̄ = 2.5 and ȳ = 4.5, then sum squared deviations S_xx = 5.0 and S_yy = 13.0.",
            "Sum cross-products S_xy = 8.0 to obtain Pearson r = 8 / √(5·13) ≈ 0.992 and R² = r² ≈ 0.985.",
            "Compute slope β₁ = 8.0 / 5.0 = 1.6 and intercept β₀ = 4.5 - 1.6(2.5) = 0.5, yielding ŷ = 0.5 + 1.6x."
          ]
        },
        examples: [
          {
            title: "OLS Regression & Pearson/Spearman Correlation (Python)",
            description: "Computes exact OLS coefficients, Pearson r, and R² matching the worked example.",
            language: "python",
            code: `import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.0, 4.0, 5.0, 7.0])
r = np.corrcoef(x, y)[0, 1]
b1, b0 = np.polyfit(x, y, 1)
print(f"Pearson r={r:.4f}, R^2={r**2:.4f}")
print(f"OLS Line: y_hat = {b0:.2f} + {b1:.2f}*x")`,
            output: `Pearson r=0.9923, R^2=0.9846
OLS Line: y_hat = 0.50 + 1.60*x`
          }
        ],
        comparisonTable: {
          title: "Pearson r vs Spearman ρ vs Linear Regression",
          headers: ["Metric / Model", "Range / Output", "Swapping X ↔ Y?", "Captures Non-Linear Monotonic?"],
          rows: [
            ["Pearson Correlation (r)", "Scalar in [-1, +1]", "Identical (Symmetric)", "No (linear only)"],
            ["Spearman Rank (ρ)", "Scalar in [-1, +1]", "Identical (Symmetric)", "Yes (rank-based)"],
            ["OLS Linear Regression", "Equation ŷ = β₀ + β₁x", "Different equation!", "No (unless features transformed)"]
          ]
        },
        prosCons: {
          advantages: [
            "Closed-form O(n) formulas with interpretable slope, unitless r, and variance-explained R²."
          ],
          disadvantages: [
            "Sensitive to high-leverage outliers; linear model fails on curved relationships (Anscombe's Quartet)."
          ],
          useCases: [
            "Feature collinearity screening (VIF / correlation heatmap), forecasting trends, and baseline regression."
          ]
        },
        examPoints: [
          "The OLS regression line ALWAYS passes through the sample centroid (x̄, ȳ).",
          "In simple linear regression, R² = r²; if r = -0.8, then R² = 0.64 (64% of variance explained).",
          "Anscombe's Quartet proves four wildly different scatterplots can share the exact same mean, variance, r = 0.816, and regression line — always visualize before fitting!"
        ],
        relatedConceptIds: ["algo-da-eda-stats", "algo-da-distributions", "algo-da-python-pandas-r"],
        quickRevision: [
          {
            id: "algo-rev-cr-1",
            type: "Output-Based",
            question: "If Pearson correlation r = -0.9, s_x = 2, and s_y = 10, what is the OLS regression slope β₁ of y on x?",
            answer: "β₁ = -4.5.",
            explanation:
              "β₁ = r · (s_y / s_x) = (-0.9) × (10 / 2) = -4.5."
          },
          {
            id: "algo-rev-cr-2",
            type: "Conceptual",
            question: "Can two variables have Pearson correlation r = 0 yet be 100% functionally dependent?",
            answer: "Yes — e.g., y = x² for x ∈ {-2, -1, 0, 1, 2} has r = 0.",
            explanation:
              "Pearson r measures only LINEAR association; symmetric non-linear curves cancel positive and negative slopes to r = 0."
          }
        ]
      },
      {
        id: "algo-da-python-pandas-r",
        title: "Python Pandas DataFrames vs R dplyr Pipelines",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Python & R Tooling",
        syllabusTags: ["Data Analytics (Python/R) (10%)"],
        definition:
          "**Pandas** (Python) and **dplyr / tidyverse** (R) are vectorized tabular data-manipulation frameworks providing high-level verbs for filtering rows, selecting/mutating columns, handling missing values, and split-apply-combine group aggregations.",
        whyItExists:
          "Python row-by-row `for` loops are orders of magnitude slower than C/Vectorized columnar operations; mastering equivalent Pandas and R `dplyr` idioms is directly tested in the 10% Data Analytics exam section.",
        howItWorks:
          "Both frameworks implement **Split–Apply–Combine** over tidy DataFrames (rows = observations, columns = variables): (1) **Row Filtering**: Pandas `df[df['sal'] > 50000]` or `.query()` vs R `filter(sal > 50000)`. (2) **Column Selection / Creation**: Pandas `df[['dept', 'sal']]`, `.assign()` vs R `select()`, `mutate()`. (3) **Indexing Trap**: Pandas `.loc[row_label, col_label]` is label-based (**inclusive** end slice!) while `.iloc[row_pos, col_pos]` is 0-based positional (**exclusive** end slice); R indices are **1-based**! (4) **Aggregation**: Pandas `df.groupby('dept').agg(...)` vs R `group_by(dept) %>% summarise(...)`.",
        keyDetails: [
          "Indexing Trap: Python is 0-based (`.iloc[0:2]` excludes index 2; `.loc['a':'c']` INCLUDES 'c'!), whereas R indexing is 1-based (`df[1:2, ]` includes row 2!).",
          "Missing values: Python uses `NaN` / `None` (`isna()`, `fillna()`, `dropna()`); R uses `NA` (`is.na()`, `na.omit()`, `coalesce()`, and requires `na.rm = TRUE` in `mean(x, na.rm = TRUE)`!).",
          "Pandas default `groupby('k')` drops `NaN` keys unless `dropna=False`; R `group_by(k)` keeps `NA` as a separate group.",
          "Method chaining in Pandas (`df.query(...).groupby(...).agg(...)`) mirrors R's pipe (`%>%` or native `|>`)."
        ],
        workedExample: {
          title: "Split-Apply-Combine Pipeline on Employee Salary Table",
          scenario:
            "Given 4 employees: (Eng, Alice, 90000), (Eng, Bob, 100000), (Sales, Carol, 60000), (Sales, Dave, 45000), filter salary > 50000 and compute headcount + average salary per department.",
          expectedOutcome:
            "Dave (45000) is filtered out. Remaining 3 rows group into 2 department rows: Eng (headcount=2, avg_sal=95000) and Sales (headcount=1, avg_sal=60000)."
        },
        visual: {
          title: "DataFrame Split-Apply-Combine Transformation (Pandas / dplyr)",
          caption: "Filtering `salary > 50000`, grouping by `dept`, and aggregating headcount + mean salary.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input Table: employees (4 rows)",
            beforeHeaders: ["dept", "emp", "salary"],
            beforeRows: [
              ["Eng", "Alice", "90000"],
              ["Eng", "Bob", "100000"],
              ["Sales", "Carol", "60000"],
              ["Sales", "Dave", "45000 (filtered out)"]
            ],
            afterTitle: "Output After filter + groupby/summarise",
            afterTables: [
              {
                name: "dept_summary (2 rows)",
                headers: ["dept", "headcount", "avg_salary"],
                rows: [
                  ["Eng", "2", "95000.0"],
                  ["Sales", "1", "60000.0"]
                ]
              }
            ]
          },
          components: [
            { label: "Filter Verb", desc: "Pandas `df[df['salary'] > 50000]` / R `filter(salary > 50000)` drops Dave." },
            { label: "Group Split", desc: "Partitions remaining rows into `Eng` (2 rows) and `Sales` (1 row)." },
            { label: "Aggregate", desc: "Pandas `.agg(headcount=('emp','count'), avg_salary=('salary','mean'))` vs R `summarise()`." }
          ],
          walkthroughSteps: [
            "Read the 4-row raw DataFrame with columns (dept, emp, salary).",
            "Apply predicate `salary > 50000` to drop Dave (45000), leaving 3 rows.",
            "Group by `dept` and compute count + mean salary, emitting Eng (2, 95000.0) and Sales (1, 60000.0)."
          ]
        },
        examples: [
          {
            title: "Python Pandas Vectorized Pipeline",
            description: "Filters, groups, and aggregates using named aggregation in Pandas.",
            language: "python",
            code: `import pandas as pd

df = pd.DataFrame({
    "dept": ["Eng", "Eng", "Sales", "Sales"],
    "emp": ["Alice", "Bob", "Carol", "Dave"],
    "salary": [90000, 100000, 60000, 45000],
})

summary = (
    df[df["salary"] > 50000]
    .groupby("dept", as_index=False)
    .agg(headcount=("emp", "count"), avg_salary=("salary", "mean"))
)
print(summary.to_string(index=False))`,
            output: ` dept  headcount  avg_salary
  Eng          2     95000.0
Sales          1     60000.0`
          },
          {
            title: "R dplyr Equivalent Pipeline",
            description: "Exact same split-apply-combine transformation written in R tidyverse syntax.",
            language: "text",
            code: `library(dplyr)

summary <- employees %>%
  filter(salary > 50000) %>%
  group_by(dept) %>%
  summarise(
    headcount  = n(),
    avg_salary = mean(salary, na.rm = TRUE),
    .groups = "drop"
  )`,
            output: `# A tibble: 2 x 3
  dept  headcount avg_salary
  <chr>     <int>      <dbl>
1 Eng           2      95000
2 Sales         1      60000`
          }
        ],
        comparisonTable: {
          title: "Python Pandas vs R dplyr Quick Exam Cheat Sheet",
          headers: ["Operation", "Python (Pandas)", "R (dplyr / base)"],
          rows: [
            ["Filter rows", "df[df['x'] > 5] / df.query('x > 5')", "filter(df, x > 5)"],
            ["Select columns", "df[['a', 'b']]", "select(df, a, b)"],
            ["New/update col", "df.assign(z = df['x']*2)", "mutate(df, z = x * 2)"],
            ["Sort rows", "df.sort_values('x', ascending=False)", "arrange(df, desc(x))"],
            ["Group & Aggregate", "df.groupby('k').agg(m=('x','mean'))", "group_by(k) %>% summarise(m=mean(x))"],
            ["Mean with missing", "df['x'].mean() (skips NaN by default!)", "mean(df$x, na.rm = TRUE) (returns NA by default!)"]
          ]
        },
        prosCons: {
          advantages: [
            "Vectorized C/C++ backends make columnar Pandas and R pipelines 50–100x faster than Python/R loops.",
            "Declarative verb syntax maps 1-to-1 with SQL SELECT / WHERE / GROUP BY / HAVING."
          ],
          disadvantages: [
            "Subtle semantic traps between Pandas and R (`na.rm` default, `.loc` inclusive slicing, 0-based vs 1-based indexing)."
          ],
          useCases: [
            "ETL preprocessing, feature engineering, SQL-to-Python/R analytics migration, and exploratory reporting."
          ]
        },
        examPoints: [
          "Classic Python vs R exam trap: Pandas `s.mean()` SKIPS `NaN` by default (`skipna=True`), whereas R `mean(v)` RETURNS `NA` unless you pass `na.rm = TRUE`!",
          "In Pandas, `df.loc[0:2]` includes label `2` (3 rows if 0,1,2 labels), while `df.iloc[0:2]` excludes position `2` (only 2 rows)!",
          "In Pandas boolean filtering with multiple conditions, parentheses and bitwise operators `&` / `|` are MANDATORY: `df[(df['a'] > 1) & (df['b'] < 5)]` (using `and` raises ValueError!)."
        ],
        relatedConceptIds: ["algo-da-eda-stats", "algo-da-correlation-regression"],
        quickRevision: [
          {
            id: "algo-rev-pr-r1",
            type: "Output-Based",
            question: "What does `mean(c(10, 20, NA))` return in R vs `pd.Series([10, 20, None]).mean()` in Python Pandas?",
            answer: "R returns NA; Python Pandas returns 15.0.",
            explanation:
              "R requires `na.rm = TRUE` to ignore missing values, whereas Pandas defaults to `skipna=True`."
          },
          {
            id: "algo-rev-pr-r2",
            type: "Technical",
            question: "Why does `df[df['a'] > 1 and df['b'] < 5]` fail in Pandas, and how do you fix it?",
            answer: "Python's `and` expects a scalar boolean, not a Series; use `&` with parentheses: `df[(df['a'] > 1) & (df['b'] < 5)]`.",
            explanation:
              "Parentheses are required because `&` has higher operator precedence than `>` and `<` in Python."
          }
        ]
      }
    ]
  }
];
