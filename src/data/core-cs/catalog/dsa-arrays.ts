import { CoreCSTopic } from "@/types/core-cs";

export const DSA_ARRAYS_TOPICS: CoreCSTopic[] = [
  {
    id: "dsa-t-arrays",
    title: "Arrays & Algorithmic Array Patterns",
    moduleId: "dsa-mod-arrays",
    moduleTitle: "Module 1 · Arrays & Algorithmic Array Patterns",
    summary:
      "Contiguous memory fundamentals, base+index addressing, static vs dynamic resizing, multidimensional layouts, and essential interview array patterns including prefix sums, difference arrays, Kadane's algorithm, two pointers, and sliding windows.",
    concepts: [
      // 1. Introduction to Arrays
      {
        id: "dsa-arr-intro",
        title: "Introduction to Arrays",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Array Memory & Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Array** is a fixed-size, linear collection of homogeneous elements stored in **contiguous physical or virtual memory addresses**, enabling constant-time $O(1)$ random access via an integer index.",
        whyItExists:
          "Storing 1,000 test scores in 1,000 separate scalar variables makes looping, sorting, and indexed lookup impossible. Grouping elements contiguously allows CPU hardware to compute any slot's address arithmetically and prefetch adjacent elements into L1 cache.",
        howItWorks:
          "- **Homogeneous Type**: Every element occupies the exact same byte width $w$ (e.g., 4 bytes for `int`, 8 bytes for `double`).\n\n- **Contiguous Allocation**: Slot $i+1$ sits immediately after slot $i$ with zero pointer overhead between elements.\n\n- **Zero-Based Indexing**: Index `0` represents offset `0` from the base address, making the index identical to the element offset.",
        keyDetails: [
          "**Cache Locality**: Sequential scans hit CPU cache lines (typically 64 bytes = 16 `int`s), yielding massive throughput over pointer-chasing structures.",
          "**Fixed Capacity (Static Arrays)**: Once allocated, a raw array's size cannot grow in place without allocating a larger block and copying.",
          "**Bounds Safety**: C/C++ raw arrays do not perform runtime bounds checking (`arr[10]` causes Undefined Behavior), whereas Java throws `ArrayIndexOutOfBoundsException`."
        ],
        workedExample: {
          title: "4-Byte Integer Array in RAM",
          scenario:
            "Declare `int scores[5] = {72, 85, 91, 64, 98}` starting at base address `0x1000` where `sizeof(int) = 4` bytes.",
          expectedOutcome:
            "The array occupies a single 20-byte block from `0x1000` through `0x1013`, allowing instant $O(1)$ lookup of `scores[3]` at `0x100C`."
        },
        visual: {
          title: "Contiguous 5-Element Integer Array",
          caption: "Each 4-byte slot sits adjacent in memory with zero per-element pointer metadata.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "72", address: "0x1000" },
              { index: "1", value: "85", address: "0x1004" },
              { index: "2", value: "91", address: "0x1008" },
              { index: "3", value: "64", address: "0x100C", highlight: "accent" },
              { index: "4", value: "98", address: "0x1010" }
            ],
            pointers: [
              { label: "base", cellIndex: 0, color: "success" },
              { label: "scores[3]", cellIndex: 3, color: "accent" }
            ],
            bracket: { from: 0, to: 4, label: "20 contiguous bytes (5 × 4B)" }
          },
          components: [
            { label: "Base Address", desc: "0x1000 marks index 0, the starting byte of the block." },
            { label: "Uniform Stride", desc: "Every cell advances by exactly +4 bytes (sizeof(int))." },
            { label: "Target Slot", desc: "scores[3] resolves directly to 0x1000 + 3×4 = 0x100C." }
          ],
          walkthroughSteps: [
            "OS/allocator reserves 20 contiguous bytes starting at 0x1000.",
            "Elements 72, 85, 91, 64, 98 are written sequentially every 4 bytes.",
            "Reading scores[3] jumps straight to 0x100C without scanning indices 0..2."
          ]
        },
        examples: [
          {
            title: "Fixed Array Access in C++",
            description: "Declares a 5-element array, prints base address and indexed element.",
            language: "cpp",
            code: `#include <iostream>
int main() {
    int scores[5] = {72, 85, 91, 64, 98};
    std::cout << "scores[3] = " << scores[3] << "\\n";
    std::cout << "bytes = " << sizeof(scores) << "\\n";
    return 0;
}`,
            output: `scores[3] = 64
bytes = 20`
          },
          {
            title: "Bounds-Checked Array in Java",
            description: "Java arrays track `.length` and guard against out-of-bounds indexing.",
            language: "java",
            code: `public class ArrayIntro {
    public static void main(String[] args) {
        int[] scores = {72, 85, 91, 64, 98};
        System.out.println("Length: " + scores.length);
        System.out.println("scores[3]: " + scores[3]);
    }
}`,
            output: `Length: 5
scores[3]: 64`
          }
        ],
        complexity: {
          timeBest: "O(1) access",
          timeAverage: "O(1) access, O(n) search",
          timeWorst: "O(1) access, O(n) insert/delete at front",
          space: "O(n)",
          notes: "Zero pointer memory overhead per element."
        },
        prosCons: {
          advantages: [
            "True O(1) random access by integer index.",
            "Excellent spatial locality and CPU cache line utilization.",
            "Minimal memory footprint with no next/prev pointer fields."
          ],
          disadvantages: [
            "Fixed capacity in static arrays; resizing requires full allocation + copy.",
            "Middle insertion/deletion takes O(n) due to element shifting."
          ],
          useCases: [
            "Lookup tables, frequency histograms, and matrix grids.",
            "Backing storage for heaps, hash tables, and dynamic lists."
          ]
        },
        examPoints: [
          "Contiguous memory + uniform element size is the exact reason random access is O(1).",
          "In C/C++, an array name `arr` decays to a pointer to its first element `&arr[0]` in most expressions, except inside `sizeof(arr)` and `&arr`."
        ],
        relatedConceptIds: ["dsa-arr-decl-init", "dsa-arr-memory-rep", "dsa-arr-vs-linked-list"],
        quickRevision: [
          {
            id: "qr-arr-intro-1",
            type: "Conceptual",
            question: "Why does an array require homogeneous data types?",
            answer: "So every element has the same byte stride w, allowing O(1) address calculation via Base + i * w.",
            explanation:
              "If elements had varying sizes, finding index i would require scanning preceding elements or storing an offset table."
          },
          {
            id: "qr-arr-intro-2",
            type: "Output-Based",
            question: "What does `sizeof(arr)` return in C++ for `int arr[5] = {1, 2};` on a 64-bit machine where `sizeof(int) == 4`?",
            codeSnippet: {
              language: "cpp",
              code: `int arr[5] = {1, 2};
std::cout << sizeof(arr);`
            },
            answer: "20",
            explanation:
              "`sizeof` measures total allocated bytes for all 5 slots (5 × 4 = 20), even though only 2 values were explicitly listed (remaining 3 are zero-initialized)."
          }
        ]
      },

      // 2. Array Declaration and Initialization
      {
        id: "dsa-arr-decl-init",
        title: "Array Declaration and Initialization",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Array Memory & Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Array declaration** reserves or names an array type and identifier, while **initialization** assigns starting values to its contiguous slots at compile time or runtime.",
        whyItExists:
          "Uninitialized stack arrays in C/C++ contain indeterminate garbage bytes, causing subtle security bugs and non-deterministic logic. Understanding default vs partial vs heap initialization prevents uninitialized reads.",
        howItWorks:
          "- **C/C++ Stack Uninitialized**: `int a[4];` leaves residual stack bits.\n\n- **C/C++ Partial Aggregate Init**: `int a[4] = {10, 20};` sets `a[0]=10, a[1]=20` and zero-initializes `a[2]=0, a[3]=0`.\n\n- **Java Allocation**: `new int[4]` allocates on the heap and **always** zero-initializes primitives (`0`, `false`, `'\\u0000'`) and `null`s object references.",
        keyDetails: [
          "**Size Inference**: `int a[] = {5, 10, 15};` lets the compiler deduce length `3` automatically.",
          "**C++ Heap Allocation**: `new int[4]()` value-initializes to `0`, whereas `new int[4]` leaves elements uninitialized.",
          "**Java Syntax**: `int[] a` is preferred over C-style `int a[]` because the type `int[]` stays grouped cleanly."
        ],
        workedExample: {
          title: "Partial Aggregate Initialization",
          scenario: "Execute `int a[5] = {12, 24};` on the stack in C++ and inspect all 5 slots.",
          expectedOutcome:
            "Slots 0 and 1 receive `12` and `24`, while slots 2, 3, and 4 are guaranteed to be `0`—not garbage."
        },
        visual: {
          title: "Partial Initialization State in int a[5] = {12, 24}",
          caption: "Explicitly supplied prefix values are followed by compiler-guaranteed zeroes.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "12", address: "0x2000", highlight: "success" },
              { index: "1", value: "24", address: "0x2004", highlight: "success" },
              { index: "2", value: "0", address: "0x2008", highlight: "accent" },
              { index: "3", value: "0", address: "0x200C", highlight: "accent" },
              { index: "4", value: "0", address: "0x2010", highlight: "accent" }
            ],
            pointers: [{ label: "zero-filled tail", cellIndex: 2, color: "accent" }]
          },
          components: [
            { label: "Explicit Prefix", desc: "Indices 0 and 1 hold 12 and 24 from the brace list." },
            { label: "Zero-Initialized Tail", desc: "Indices 2..4 are automatically zeroed by C/C++ aggregate rules." }
          ],
          walkthroughSteps: [
            "Compiler allocates 5 × 4 = 20 bytes on the stack starting at 0x2000.",
            "First two elements are populated with 12 and 24.",
            "Remaining three slots are zero-initialized to 0."
          ]
        },
        examples: [
          {
            title: "C++ Stack vs Zero-Initialized Arrays",
            description: "Shows partial brace-list initialization and `std::fill`.",
            language: "cpp",
            code: `#include <iostream>
#include <algorithm>
int main() {
    int a[5] = {12, 24}; // {12, 24, 0, 0, 0}
    int b[4];
    std::fill(b, b + 4, -1); // {-1, -1, -1, -1}
    std::cout << a[0] << ", " << a[4] << ", " << b[2] << "\\n";
    return 0;
}`,
            output: `12, 0, -1`
          },
          {
            title: "Java Array Declaration & Default Values",
            description: "Java guarantees deterministic defaults upon `new` allocation.",
            language: "java",
            code: `import java.util.Arrays;
public class DeclInit {
    public static void main(String[] args) {
        int[] zeros = new int[4];
        int[] primes = {2, 3, 5, 7};
        System.out.println(Arrays.toString(zeros));
        System.out.println(Arrays.toString(primes));
    }
}`,
            output: `[0, 0, 0, 0]
[2, 3, 5, 7]`
          }
        ],
        complexity: {
          timeBest: "O(1) uninitialized stack alloc",
          timeAverage: "O(n) zero/value-initialized",
          timeWorst: "O(n)",
          space: "O(n)",
          notes: "Zeroing n slots takes O(n) time even when written concisely as `new int[n]`."
        },
        prosCons: {
          advantages: [
            "Brace-list syntax makes small constant lookup tables concise and readable.",
            "Zero-initialization (`= {0}` in C++, `new int[n]` in Java) eliminates garbage-read bugs."
          ],
          disadvantages: [
            "In C/C++, writing `int a[5] = {1};` does NOT set all elements to 1—only `a[0]` becomes 1.",
            "Stack-allocated large arrays (e.g., `int a[10000000]`) can cause stack overflow."
          ],
          useCases: [
            "Frequency arrays (`int freq[26] = {0};`).",
            "Static lookup tables like `daysInMonth`."
          ]
        },
        examPoints: [
          "Trap: `int a[5] = {5};` initializes `a[0] = 5` and `a[1..4] = 0`, NOT all fives.",
          "In Java, `int[] a = new int[5];` is an object on the heap, and `a` is a reference on the stack."
        ],
        relatedConceptIds: ["dsa-arr-intro", "dsa-arr-memory-rep"],
        quickRevision: [
          {
            id: "qr-arr-decl-1",
            type: "Output-Based",
            question: "What are the contents of `arr` after `int arr[4] = {7};` in C?",
            codeSnippet: {
              language: "c",
              code: `int arr[4] = {7};`
            },
            answer: "{7, 0, 0, 0}",
            explanation: "Partial brace initialization sets the given prefix and zero-initializes all remaining elements."
          },
          {
            id: "qr-arr-decl-2",
            type: "Conceptual",
            question: "What is the default value of `boolean[] flags = new boolean[3];` in Java?",
            answer: "[false, false, false]",
            explanation: "Java always initializes heap arrays to type defaults: 0 for numbers, false for boolean, and null for references."
          }
        ]
      },

      // 3. Array Memory Representation & Base+Index Formula
      {
        id: "dsa-arr-memory-rep",
        title: "Array Memory Representation & Base+Index Formula",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Array Memory & Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "The memory address of element `arr[i]` in a 1D array is computed directly in $O(1)$ via the **Base + Index formula**: $\\text{Addr}(arr[i]) = B + (i - L) \\times w$, where $B$ is the base address, $L$ is the lower bound (usually $0$), and $w$ is element byte width.",
        whyItExists:
          "Without a closed-form arithmetic formula, locating the $k$-th item would require traversing $k$ links ($O(k)$). Single multiply-add hardware instructions make array indexing constant-time regardless of array length.",
        howItWorks:
          "- **Zero-Based ($L = 0$)**: $\\text{Addr}(arr[i]) = B + i \\times w$.\n\n- **General Lower Bound ($L$)**: Some languages/exam problems start indices at $L$ (e.g., 1-based indexing $L=1$), giving $B + (i - 1) \\times w$.\n\n- **Pointer Arithmetic Equivalence**: In C/C++, `arr[i]` is defined by the standard as `*(arr + i)`, where `+ i` automatically scales by `sizeof(*arr)`.",
        keyDetails: [
          "**Word-Width Scaling**: Adding `1` to an `int*` advances the byte address by `4` (not `1`), because pointer arithmetic scales by `sizeof(T)`.",
          "**Commutative Quirks in C**: Since `arr[i] == *(arr + i) == *(i + arr)`, `3[arr]` compiles identically to `arr[3]` in C/C++!",
          "**Alignment**: CPU hardware reads aligned addresses (multiples of 4 or 8) in a single memory bus cycle."
        ],
        workedExample: {
          title: "Computing Address of arr[4]",
          scenario:
            "Given `double arr[6]` starting at base address $B = 2000$ (decimal) with $w = 8$ bytes and 0-based indexing, find the starting byte address of `arr[4]`.",
          expectedOutcome:
            "$\\text{Addr}(arr[4]) = 2000 + (4 - 0) \\times 8 = 2032$."
        },
        visual: {
          title: "Address Calculation for double arr[6] (w = 8 bytes)",
          caption: "Each index step multiplies by w = 8 bytes from Base = 2000.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "1.5", address: "2000" },
              { index: "1", value: "2.5", address: "2008" },
              { index: "2", value: "3.5", address: "2016" },
              { index: "3", value: "4.5", address: "2024" },
              { index: "4", value: "5.5", address: "2032", highlight: "accent" },
              { index: "5", value: "6.5", address: "2040" }
            ],
            pointers: [
              { label: "B = 2000", cellIndex: 0, color: "success" },
              { label: "B + 4×8 = 2032", cellIndex: 4, color: "accent" }
            ]
          },
          components: [
            { label: "Base B = 2000", desc: "Byte address of arr[0]." },
            { label: "Offset 4 × 8 = 32", desc: "Four 8-byte doubles skipped." },
            { label: "Target 2032", desc: "arr[4] spans bytes 2032..2039." }
          ],
          walkthroughSteps: [
            "Start with base address B = 2000.",
            "Multiply index i = 4 by element size w = 8 to get byte offset 32.",
            "Add 2000 + 32 = 2032 to fetch arr[4] in one CPU instruction."
          ]
        },
        examples: [
          {
            title: "Pointer Arithmetic & Address Printing in C++",
            description: "Verifies exact byte offsets between consecutive `double` elements.",
            language: "cpp",
            code: `#include <iostream>
#include <cstdint>
int main() {
    double arr[6] = {1.5, 2.5, 3.5, 4.5, 5.5, 6.5};
    std::uintptr_t base = reinterpret_cast<std::uintptr_t>(&arr[0]);
    std::uintptr_t elem4 = reinterpret_cast<std::uintptr_t>(&arr[4]);
    std::cout << "Byte offset for index 4: " << (elem4 - base) << "\\n";
    std::cout << "3[arr] == arr[3]: " << 3[arr] << "\\n";
    return 0;
}`,
            output: `Byte offset for index 4: 32
3[arr] == arr[3]: 4.5`
          },
          {
            title: "Simulating Base+Index Formula in Java",
            description: "Computes logical byte offset since Java abstracts raw memory addresses.",
            language: "java",
            code: `public class BaseIndexFormula {
    static long computeAddress(long base, int index, int lowerBound, int width) {
        return base + (long) (index - lowerBound) * width;
    }
    public static void main(String[] args) {
        System.out.println("Addr(arr[4]) = " + computeAddress(2000, 4, 0, 8));
    }
}`,
            output: `Addr(arr[4]) = 2032`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1) auxiliary",
          notes: "Address arithmetic requires 1 subtraction, 1 multiplication, and 1 addition."
        },
        prosCons: {
          advantages: [
            "Constant-time element access regardless of array size (10 vs 10 million).",
            "Predictable strided memory access unlocks hardware prefetcher optimization."
          ],
          disadvantages: [
            "Invalid indices in C/C++ silently compute out-of-bounds addresses, risking memory corruption."
          ],
          useCases: [
            "Compiler code generation for `arr[i]`.",
            "Manual stride calculations in image buffers and flat tensors."
          ]
        },
        examPoints: [
          "Always verify whether the exam question specifies 0-based ($L=0$) or 1-based ($L=1$) indexing!",
          "For byte-addressable memory: $\\text{Addr}(A[i]) = B + (i - L) \\times \\text{size}$."
        ],
        relatedConceptIds: ["dsa-arr-intro", "dsa-arr-2d", "dsa-arr-updating"],
        quickRevision: [
          {
            id: "qr-arr-mem-1",
            type: "Technical",
            question: "An integer array `A[1..20]` (1-based) starts at address 500 with `sizeof(int) = 4`. What is the address of `A[13]`?",
            answer: "548",
            explanation: "Addr(A[13]) = 500 + (13 - 1) × 4 = 500 + 48 = 548."
          },
          {
            id: "qr-arr-mem-2",
            type: "Output-Based",
            question: "In C++, if `int a[4] = {10, 20, 30, 40};`, what does `2[a]` evaluate to?",
            codeSnippet: {
              language: "cpp",
              code: `int a[4] = {10, 20, 30, 40};
std::cout << 2[a];`
            },
            answer: "30",
            explanation: "Array subscript `x[y]` is defined as `*(x + y)`, so `2[a]` becomes `*(2 + a)` = `*(a + 2)` = `a[2]` = 30."
          }
        ]
      },

      // 4. Array Traversal
      {
        id: "dsa-arr-traversal",
        title: "Array Traversal",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Array Memory & Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Array Traversal** is the systematic visiting of every active element in an array exactly once—typically from index `0` to `n - 1` (or in reverse from `n - 1` to `0`)—to inspect, aggregate, or transform values.",
        whyItExists:
          "Almost every aggregate operation—computing sums, finding max/min, counting frequencies, or printing elements—requires visiting all $n$ elements sequentially.",
        howItWorks:
          "- **Index Loop**: Maintains an integer cursor `i` from `0` to `n - 1`, accessing `arr[i]`.\n\n- **Range-Based / Enhanced Loop**: Iterates directly over values (`for (int x : arr)`) when the index isn't needed.\n\n- **Cache Prefetching**: Sequential forward traversal triggers CPU hardware prefetchers to load upcoming cache lines before the loop reaches them.",
        keyDetails: [
          "**Strict Bounds**: Loop condition `i < n` (not `i <= n`) prevents off-by-one out-of-bounds access at `arr[n]`.",
          "**Reverse Traversal**: `for (int i = n - 1; i >= 0; i--)` visits tail-to-head; beware `size_t` underflow in C++ when `i` wraps below `0`!",
          "**Time & Space**: Always $\\Theta(n)$ time and $O(1)$ extra space."
        ],
        workedExample: {
          title: "Running Maximum During Single Pass",
          scenario: "Traverse `arr = [14, 39, 8, 52, 27]` (`n = 5`) to compute the maximum element.",
          expectedOutcome:
            "`maxVal` updates `14 -> 39 -> 52` and returns `52` after visiting all 5 slots once."
        },
        visual: {
          title: "Sequential Forward Traversal Trace (arr = [14, 39, 8, 52, 27])",
          caption: "Cursor i advances monotonically from 0 to 4, maintaining running maxVal.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "i = 0 (arr[0] = 14)",
                statusNote: "init maxVal = 14",
                cells: [
                  { label: "14", highlight: "accent" },
                  { label: "39" },
                  { label: "8" },
                  { label: "52" },
                  { label: "27" }
                ]
              },
              {
                stepTitle: "i = 1 (arr[1] = 39)",
                statusNote: "39 > 14 -> maxVal = 39",
                cells: [
                  { label: "14", highlight: "dim" },
                  { label: "39", highlight: "success" },
                  { label: "8" },
                  { label: "52" },
                  { label: "27" }
                ]
              },
              {
                stepTitle: "i = 2 (arr[2] = 8)",
                statusNote: "8 <= 39 -> maxVal = 39",
                cells: [
                  { label: "14", highlight: "dim" },
                  { label: "39", highlight: "success" },
                  { label: "8", highlight: "accent" },
                  { label: "52" },
                  { label: "27" }
                ]
              },
              {
                stepTitle: "i = 3 (arr[3] = 52)",
                statusNote: "52 > 39 -> maxVal = 52",
                cells: [
                  { label: "14", highlight: "dim" },
                  { label: "39", highlight: "dim" },
                  { label: "8", highlight: "dim" },
                  { label: "52", highlight: "success" },
                  { label: "27" }
                ]
              },
              {
                stepTitle: "i = 4 (arr[4] = 27)",
                statusNote: "done -> maxVal = 52",
                cells: [
                  { label: "14", highlight: "dim" },
                  { label: "39", highlight: "dim" },
                  { label: "8", highlight: "dim" },
                  { label: "52", highlight: "success" },
                  { label: "27", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Loop Cursor (i)", desc: "Visits indices 0 through n - 1 without skipping." },
            { label: "Accumulator (maxVal)", desc: "Tracks best seen element in O(1) register space." }
          ],
          walkthroughSteps: [
            "Initialize maxVal = arr[0] = 14 at i = 0.",
            "Compare each arr[i] against maxVal; update at i = 1 (39) and i = 3 (52).",
            "Terminate when i == n (5), returning 52."
          ]
        },
        examples: [
          {
            title: "Forward & Reverse Traversal in C++",
            description: "Computes array maximum and prints elements in reverse safely using signed `int`.",
            language: "cpp",
            code: `#include <iostream>
int main() {
    int arr[] = {14, 39, 8, 52, 27};
    int n = 5, maxVal = arr[0];
    for (int i = 1; i < n; ++i) {
        if (arr[i] > maxVal) maxVal = arr[i];
    }
    std::cout << "Max = " << maxVal << "\\nReverse: ";
    for (int i = n - 1; i >= 0; --i) std::cout << arr[i] << " ";
    return 0;
}`,
            output: `Max = 52
Reverse: 27 52 8 39 14`
          },
          {
            title: "Enhanced For-Each Traversal in Java",
            description: "Clean read-only scan over all elements.",
            language: "java",
            code: `public class ArrayTraversal {
    public static void main(String[] args) {
        int[] arr = {14, 39, 8, 52, 27};
        int sum = 0;
        for (int val : arr) sum += val;
        System.out.println("Sum = " + sum);
    }
}`,
            output: `Sum = 140`
          }
        ],
        complexity: {
          timeBest: "Θ(n)",
          timeAverage: "Θ(n)",
          timeWorst: "Θ(n)",
          space: "O(1)",
          notes: "Every element must be visited once, making traversal strictly linear."
        },
        prosCons: {
          advantages: [
            "Fastest possible sequential scan in hardware due to L1 cache prefetching.",
            "Zero extra memory beyond loop index and accumulator."
          ],
          disadvantages: [
            "Modifying array size during traversal is unsupported on raw arrays."
          ],
          useCases: [
            "Computing sum, average, min/max, and frequency counts.",
            "Printing or serializing contiguous buffers."
          ]
        },
        examPoints: [
          "Off-by-one bug: `i <= n` reads/writes 1 element past the array boundary.",
          "In C++, never write `for (size_t i = n - 1; i >= 0; --i)`—unsigned `size_t` wraps from `0` to `SIZE_MAX`, causing an infinite loop!"
        ],
        relatedConceptIds: ["dsa-arr-searching", "dsa-arr-updating", "dsa-arr-2d"],
        quickRevision: [
          {
            id: "qr-arr-trav-1",
            type: "Output-Based",
            question: "What goes wrong with `for (size_t i = 3; i >= 0; --i)` in C++?",
            codeSnippet: {
              language: "cpp",
              code: `for (size_t i = 3; i >= 0; --i) {
    std::cout << i << " ";
}`
            },
            answer: "Infinite loop due to unsigned integer underflow.",
            explanation: "`size_t` is unsigned, so `i >= 0` is always true. After `i = 0`, `--i` wraps to `SIZE_MAX`."
          },
          {
            id: "qr-arr-trav-2",
            type: "Conceptual",
            question: "Why is forward array traversal often faster than traversing a linked list of the same length?",
            answer: "Spatial locality and hardware cache prefetching.",
            explanation: "Contiguous array elements share 64-byte cache lines, whereas linked list nodes are scattered in heap memory."
          }
        ]
      },

      // 5. Array Insertion & Shifting
      {
        id: "dsa-arr-insertion",
        title: "Array Insertion & Shifting",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Array Memory & Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Array Insertion** places a new element at a target index `pos` ($0 \\le pos \\le n$) in an array with spare capacity ($n < \\text{capacity}$) by **right-shifting** all elements from `pos` to `n - 1` one slot forward.",
        whyItExists:
          "Because array elements occupy contiguous slots, inserting into the middle or front cannot simply splice a node—existing elements must vacate slot `pos` without overwriting data.",
        howItWorks:
          "- **Capacity Guard**: Verify `n < capacity`; otherwise overflow occurs.\n\n- **Right-to-Left Shift**: Loop `i` from `n - 1` down to `pos`, assigning `arr[i + 1] = arr[i]`.\n\n- **Write & Increment**: Set `arr[pos] = val` and `n = n + 1`.\n\n- **Appending at End (`pos == n`)**: Zero shifts occur ($O(1)$).",
        keyDetails: [
          "**Direction Matters**: Shifting left-to-right (`pos` toward `n-1`) would overwrite `arr[pos+1]` with `arr[pos]` repeatedly!",
          "**Best vs Worst Case**: Inserting at index `n` (end) is $O(1)$; inserting at index `0` shifts all $n$ elements ($O(n)$).",
          "**Logical vs Physical Size**: Track active count `n` separately from allocated `capacity`."
        ],
        workedExample: {
          title: "Insert 25 at Index 1",
          scenario:
            "Given array `[10, 20, 30, 40, _]` (`n = 4`, `capacity = 5`), insert `25` at `pos = 1`.",
          expectedOutcome:
            "Shift `40 -> idx 4`, `30 -> idx 3`, `20 -> idx 2`, then write `25` at `idx 1`. Result: `[10, 25, 20, 30, 40]` (`n = 5`)."
        },
        visual: {
          title: "Right-Shifting to Insert 25 at Index 1",
          caption: "Elements at indices 3, 2, 1 shift right in reverse order so nothing is overwritten.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Initial (n = 4, cap = 5)",
                statusNote: "Target pos = 1, val = 25",
                cells: [
                  { label: "10" },
                  { label: "20", highlight: "warn" },
                  { label: "30", highlight: "warn" },
                  { label: "40", highlight: "warn" },
                  { label: "_", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Shift arr[3] -> arr[4], arr[2] -> arr[3]",
                statusNote: "Moving right-to-left",
                cells: [
                  { label: "10" },
                  { label: "20", highlight: "warn" },
                  { label: "30" },
                  { label: "30", highlight: "accent" },
                  { label: "40", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Shift arr[1] -> arr[2]",
                statusNote: "Slot 1 is now safe to overwrite",
                cells: [
                  { label: "10" },
                  { label: "20", highlight: "dim" },
                  { label: "20", highlight: "accent" },
                  { label: "30" },
                  { label: "40" }
                ]
              },
              {
                stepTitle: "Write arr[1] = 25 (n = 5)",
                statusNote: "Insertion complete (3 shifts)",
                cells: [
                  { label: "10" },
                  { label: "25", highlight: "success" },
                  { label: "20" },
                  { label: "30" },
                  { label: "40" }
                ]
              }
            ]
          },
          components: [
            { label: "Tail Elements [1..3]", desc: "Shifted rightward starting from index n - 1 = 3." },
            { label: "Target Slot 1", desc: "Receives 25 after 20 safely moves to index 2." }
          ],
          walkthroughSteps: [
            "Verify n (4) < capacity (5) and 0 <= pos <= n.",
            "Copy arr[3]->arr[4], arr[2]->arr[3], and arr[1]->arr[2].",
            "Assign arr[1] = 25 and increment n to 5."
          ]
        },
        examples: [
          {
            title: "Insert at Position in C++",
            description: "Safely checks capacity and right-shifts from `n - 1` down to `pos`.",
            language: "cpp",
            code: `#include <iostream>
bool insertAt(int arr[], int& n, int cap, int pos, int val) {
    if (n >= cap || pos < 0 || pos > n) return false;
    for (int i = n - 1; i >= pos; --i) arr[i + 1] = arr[i];
    arr[pos] = val;
    ++n;
    return true;
}
int main() {
    int arr[5] = {10, 20, 30, 40}, n = 4;
    insertAt(arr, n, 5, 1, 25);
    for (int i = 0; i < n; ++i) std::cout << arr[i] << " ";
}`,
            output: `10 25 20 30 40 `
          },
          {
            title: "Insert at Position in Java",
            description: "Shifts tail elements right in a fixed-capacity buffer.",
            language: "java",
            code: `import java.util.Arrays;
public class ArrayInsert {
    static int insertAt(int[] arr, int n, int pos, int val) {
        if (n >= arr.length || pos < 0 || pos > n) return n;
        for (int i = n - 1; i >= pos; i--) arr[i + 1] = arr[i];
        arr[pos] = val;
        return n + 1;
    }
    public static void main(String[] args) {
        int[] arr = {10, 20, 30, 40, 0};
        int n = insertAt(arr, 4, 1, 25);
        System.out.println("n=" + n + " -> " + Arrays.toString(arr));
    }
}`,
            output: `n=5 -> [10, 25, 20, 30, 40]`
          }
        ],
        complexity: {
          timeBest: "O(1) at end (pos == n)",
          timeAverage: "O(n) (n/2 shifts)",
          timeWorst: "O(n) at index 0",
          space: "O(1)",
          notes: "Requires n - pos element shifts."
        },
        prosCons: {
          advantages: [
            "Preserves contiguous layout and O(1) random access after insertion.",
            "In-place shift requires zero auxiliary heap memory."
          ],
          disadvantages: [
            "O(n) cost for front/middle insertions makes arrays poor for frequent arbitrary-position inserts."
          ],
          useCases: [
            "Maintaining a small sorted array (e.g., insertion sort inner loop).",
            "Implementing `ArrayList.add(index, element)`."
          ]
        },
        examPoints: [
          "Exact number of shifts to insert at index `pos` in an `n`-element array is `n - pos`.",
          "If order doesn't matter, inserting at the end is O(1); if order matters, front insertion is O(n)."
        ],
        relatedConceptIds: ["dsa-arr-deletion", "dsa-arr-dynamic", "dsa-ll-insert-begin"],
        quickRevision: [
          {
            id: "qr-arr-ins-1",
            type: "Technical",
            question: "How many element shifts are needed to insert at index 2 in a 10-element array (with spare capacity)?",
            answer: "8 shifts",
            explanation: "Elements at indices 2 through 9 (10 - 2 = 8 elements) must shift one position right."
          },
          {
            id: "qr-arr-ins-2",
            type: "Scenario",
            question: "What happens if you shift left-to-right (`for i = pos to n-1: arr[i+1] = arr[i]`) during insertion?",
            answer: "Data loss: every element from `pos + 1` onward gets overwritten with `arr[pos]`.",
            explanation: "Right-shifting must start from the rightmost element `n - 1` down to `pos`."
          }
        ]
      },

      // 6. Array Deletion & Left-Shifting
      {
        id: "dsa-arr-deletion",
        title: "Array Deletion & Left-Shifting",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Array Memory & Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Array Deletion** removes the element at index `pos` ($0 \\le pos < n$) by **left-shifting** all subsequent elements `pos + 1` through `n - 1` one slot backward and decrementing the active size `n`.",
        whyItExists:
          "Leaving a physical hole inside a contiguous array breaks dense indexing and forces every future traversal to check sentinel values. Left-shifting closes the gap so indices `0..n-2` stay dense.",
        howItWorks:
          "- **Bounds Check**: Ensure `0 <= pos < n`.\n\n- **Left-to-Right Shift**: Loop `i` from `pos` up to `n - 2`, assigning `arr[i] = arr[i + 1]`.\n\n- **Shrink Count**: Decrement `n = n - 1` (optional: clear trailing slot `arr[n] = null` in Java to prevent object retention / memory leaks).\n\n- **Unordered Trick**: If element order does not matter, overwrite `arr[pos] = arr[n - 1]` and decrement `n` in $O(1)$!",
        keyDetails: [
          "**Direction Matters**: Left-shifting MUST iterate forward (`pos` to `n - 2`) so each source slot is copied before being overwritten.",
          "**Java Reference Leak Prevention**: In object arrays (`Object[]`), set `arr[n - 1] = null` after shrinking `n` so Garbage Collection can reclaim the removed object.",
          "**End Deletion**: Removing `pos == n - 1` requires `0` shifts ($O(1)$)."
        ],
        workedExample: {
          title: "Delete Element at Index 1",
          scenario: "Given `[10, 25, 20, 30, 40]` (`n = 5`), delete the element at `pos = 1` (`25`).",
          expectedOutcome:
            "Shift `20 -> idx 1`, `30 -> idx 2`, `40 -> idx 3`, then decrement `n = 4`. Active prefix is `[10, 20, 30, 40]`."
        },
        visual: {
          title: "Left-Shifting to Delete Index 1 (25)",
          caption: "Subsequent elements slide left from pos+1 to n-1, closing the gap.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Initial (n = 5)",
                statusNote: "Delete pos = 1 (value 25)",
                cells: [
                  { label: "10" },
                  { label: "25", highlight: "warn" },
                  { label: "20", highlight: "accent" },
                  { label: "30", highlight: "accent" },
                  { label: "40", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Copy arr[2] -> arr[1], arr[3] -> arr[2]",
                statusNote: "Moving left-to-right",
                cells: [
                  { label: "10" },
                  { label: "20", highlight: "success" },
                  { label: "30", highlight: "success" },
                  { label: "30" },
                  { label: "40" }
                ]
              },
              {
                stepTitle: "Copy arr[4] -> arr[3] & decrement n = 4",
                statusNote: "3 shifts complete; slot 4 is outside active n",
                cells: [
                  { label: "10" },
                  { label: "20" },
                  { label: "30" },
                  { label: "40", highlight: "success" },
                  { label: "_", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Deleted Slot 1", desc: "Overwritten immediately by arr[2] = 20." },
            { label: "Trailing Slot 4", desc: "Logically excluded once active size drops from 5 to 4." }
          ],
          walkthroughSteps: [
            "Validate 0 <= pos < n (1 < 5).",
            "Iterate i = 1, 2, 3 copying arr[i + 1] into arr[i].",
            "Decrement n from 5 to 4; active elements are [10, 20, 30, 40]."
          ]
        },
        examples: [
          {
            title: "Delete at Index in C++",
            description: "Performs `n - pos - 1` left-shifts and updates `n`.",
            language: "cpp",
            code: `#include <iostream>
bool deleteAt(int arr[], int& n, int pos) {
    if (pos < 0 || pos >= n) return false;
    for (int i = pos; i < n - 1; ++i) arr[i] = arr[i + 1];
    --n;
    return true;
}
int main() {
    int arr[5] = {10, 25, 20, 30, 40}, n = 5;
    deleteAt(arr, n, 1);
    for (int i = 0; i < n; ++i) std::cout << arr[i] << " ";
}`,
            output: `10 20 30 40 `
          },
          {
            title: "Order-Preserving vs O(1) Swap-Delete in Java",
            description: "Compares standard left-shift deletion with O(1) swap-with-last.",
            language: "java",
            code: `public class ArrayDelete {
    static int deleteOrdered(int[] arr, int n, int pos) {
        for (int i = pos; i < n - 1; i++) arr[i] = arr[i + 1];
        return n - 1;
    }
    static int deleteUnorderedO1(int[] arr, int n, int pos) {
        arr[pos] = arr[n - 1];
        return n - 1;
    }
    public static void main(String[] args) {
        int[] a = {10, 25, 20, 30, 40};
        int n = deleteOrdered(a, 5, 1);
        System.out.println("Ordered n=" + n + ", a[1]=" + a[1]);
        int[] b = {10, 25, 20, 30, 40};
        n = deleteUnorderedO1(b, 5, 1);
        System.out.println("Swap-delete n=" + n + ", b[1]=" + b[1]);
    }
}`,
            output: `Ordered n=4, a[1]=20
Swap-delete n=4, b[1]=40`
          }
        ],
        complexity: {
          timeBest: "O(1) at end (pos == n - 1)",
          timeAverage: "O(n)",
          timeWorst: "O(n) at index 0",
          space: "O(1)",
          notes: "Requires n - pos - 1 shifts for ordered deletion; O(1) if order can break."
        },
        prosCons: {
          advantages: [
            "Maintains contiguous packing with zero fragmentation.",
            "Swap-with-last optimization achieves O(1) deletion when order is irrelevant."
          ],
          disadvantages: [
            "Deleting near the beginning costs O(n) shifts.",
            "Does not automatically free heap memory in static arrays."
          ],
          useCases: [
            "Removing items from `ArrayList` or dynamic vectors.",
            "Swap-and-pop in game entity pools where order doesn't matter."
          ]
        },
        examPoints: [
          "Exact number of shifts to delete index `pos` from an `n`-element array is `n - pos - 1`.",
          "To delete in O(1) when order isn't required, copy `arr[n - 1]` into `arr[pos]` and decrement `n`."
        ],
        relatedConceptIds: ["dsa-arr-insertion", "dsa-ll-delete-begin", "dsa-ll-delete-value"],
        quickRevision: [
          {
            id: "qr-arr-del-1",
            type: "Technical",
            question: "How many shifts occur when deleting the first element (`pos = 0`) of an array of size `n`?",
            answer: "n - 1 shifts",
            explanation: "Indices 1 through n - 1 each move one slot left."
          },
          {
            id: "qr-arr-del-2",
            type: "Scenario",
            question: "How can you delete an element at index `k` from an unordered array in O(1) time?",
            answer: "Overwrite `arr[k] = arr[n - 1]` and decrement `n`.",
            explanation: "Because relative order isn't required, swapping in the last element avoids all shifting."
          }
        ]
      },

      // 7. Array Searching — Linear Search
      {
        id: "dsa-arr-searching",
        title: "Array Searching — Linear Search",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Array Memory & Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Linear Search** (Sequential Search) scans an array element by element from index `0` to `n - 1`, comparing each value against a `target` until a match is found or the array ends.",
        whyItExists:
          "Faster algorithms like Binary Search ($O(\\log n)$) strictly require the array to be sorted. On unsorted or streaming data, Linear Search is the simplest general-purpose lookup requiring zero preprocessing.",
        howItWorks:
          "- **Iterate**: Set `i = 0`.\n\n- **Compare**: If `arr[i] == target`, return `i` immediately (early exit).\n\n- **Exhaustion**: If the loop completes without a match, return `-1`.",
        keyDetails: [
          "**Works on Unsorted Data**: Needs no sorting or extra index structure.",
          "**Best / Average / Worst**: Best case $O(1)$ (target at index 0), Average $(n+1)/2$ comparisons = $O(n)$, Worst case $n$ comparisons = $O(n)$.",
          "**Sentinel Optimization**: Placing `target` in an extra slot `arr[n]` eliminates the `i < n` bounds check per iteration (rarely needed in modern branch-predicted CPUs)."
        ],
        workedExample: {
          title: "Search for Target 42",
          scenario: "Run Linear Search for `target = 42` on `arr = [18, 7, 42, 95, 11]`.",
          expectedOutcome:
            "Compares indices `0` (18 != 42), `1` (7 != 42), and `2` (42 == 42), returning index `2` after 3 comparisons."
        },
        visual: {
          title: "Linear Search Trace for Target = 42",
          caption: "Stops immediately on first match at index 2 without inspecting indices 3 and 4.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "18", highlight: "dim" },
              { index: "1", value: "7", highlight: "dim" },
              { index: "2", value: "42", highlight: "success" },
              { index: "3", value: "95" },
              { index: "4", value: "11" }
            ],
            pointers: [{ label: "match @ idx 2", cellIndex: 2, color: "success" }],
            bracket: { from: 0, to: 2, label: "3 comparisons made" }
          },
          components: [
            { label: "Scanned Mismatches", desc: "Indices 0 and 1 checked and skipped." },
            { label: "Early Return", desc: "Index 2 matches target 42, skipping 95 and 11." }
          ],
          walkthroughSteps: [
            "Check i = 0: 18 != 42.",
            "Check i = 1: 7 != 42.",
            "Check i = 2: 42 == 42 -> return 2 immediately."
          ]
        },
        examples: [
          {
            title: "Linear Search in C++",
            description: "Returns index of first occurrence or -1 if absent.",
            language: "cpp",
            code: `#include <iostream>
int linearSearch(const int arr[], int n, int target) {
    for (int i = 0; i < n; ++i) {
        if (arr[i] == target) return i;
    }
    return -1;
}
int main() {
    int arr[] = {18, 7, 42, 95, 11};
    std::cout << "Index of 42: " << linearSearch(arr, 5, 42) << "\\n";
    std::cout << "Index of 99: " << linearSearch(arr, 5, 99) << "\\n";
}`,
            output: `Index of 42: 2
Index of 99: -1`
          },
          {
            title: "Linear Search in Java",
            description: "Idiomatic early-return search over `int[]`.",
            language: "java",
            code: `public class LinearSearch {
    static int search(int[] arr, int target) {
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] == target) return i;
        }
        return -1;
    }
    public static void main(String[] args) {
        int[] arr = {18, 7, 42, 95, 11};
        System.out.println(search(arr, 42));
    }
}`,
            output: `2`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1)",
          notes: "Average comparisons for a successful uniform search is (n + 1) / 2."
        },
        prosCons: {
          advantages: [
            "Works on unsorted arrays with zero preprocessing cost.",
            "Very fast in practice on small arrays (n <= 32) due to cache locality and zero branching overhead."
          ],
          disadvantages: [
            "Slow O(n) scaling on large arrays compared to Binary Search O(log n) or Hash Table O(1)."
          ],
          useCases: [
            "Searching small or unsorted collections.",
            "One-off scans where sorting O(n log n) would cost more than one O(n) scan."
          ]
        },
        examPoints: [
          "If you only search an unsorted array ONCE, Linear Search O(n) beats Sorting O(n log n) + Binary Search O(log n).",
          "Average-case comparisons when target is present with equal probability at each index: $(n + 1)/2$."
        ],
        relatedConceptIds: ["dsa-arr-traversal", "dsa-ll-searching"],
        quickRevision: [
          {
            id: "qr-arr-search-1",
            type: "Comparison",
            question: "For a single search on an unsorted array of 10,000 integers, is Linear Search or Sort + Binary Search faster?",
            answer: "Linear Search (O(n) vs O(n log n)).",
            explanation: "Sorting takes O(n log n) work, which already exceeds a single O(n) linear scan."
          },
          {
            id: "qr-arr-search-2",
            type: "Technical",
            question: "What is the worst-case number of comparisons in Linear Search on an array of size n?",
            answer: "n comparisons (when target is at index n - 1 or not present).",
            explanation: "Every element must be checked before concluding absence."
          }
        ]
      },

      // 8. Array Updating in O(1)
      {
        id: "dsa-arr-updating",
        title: "Array Updating in O(1)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Array Memory & Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Array Updating** overwrites the element at a known index `i` (`arr[i] = newVal`) directly in memory in constant **$O(1)$ time** using the base+index address calculation.",
        whyItExists:
          "Unlike insertion or deletion, replacing an existing value at a fixed position does not change array length or displace neighbors—making arrays ideal for in-place state mutation and frequency counters.",
        howItWorks:
          "- **Bounds Validation**: Verify `0 <= i < n`.\n\n- **Address Resolution**: Hardware computes `B + i * w`.\n\n- **In-Place Store**: CPU writes `newVal` directly into that 4- or 8-byte memory word without touching any other slot.",
        keyDetails: [
          "**Update by Index vs Update by Value**: Updating at a known index `i` is $O(1)$, whereas finding an unknown value first before updating it costs $O(n)$ search + $O(1)$ write.",
          "**No Shifting**: Array length `n` remains unchanged.",
          "**In-Place Algorithms**: Algorithms like Dutch National Flag or reversal rely on $O(1)$ swaps (`arr[i] <-> arr[j]`)."
        ],
        workedExample: {
          title: "Direct Slot Overwrite at Index 2",
          scenario: "Given `arr = [5, 10, 15, 20]` at base `0x3000`, execute `arr[2] = 99`.",
          expectedOutcome:
            "Address `0x3008` is overwritten from `15` to `99` in a single write operation; array becomes `[5, 10, 99, 20]`."
        },
        visual: {
          title: "O(1) In-Place Update: arr[2] = 99",
          caption: "Only target address 0x3008 is mutated; neighbors stay untouched.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Before Update",
                statusNote: "arr[2] at 0x3008 holds 15",
                cells: [
                  { label: "0: 5" },
                  { label: "1: 10" },
                  { label: "2: 15", highlight: "warn" },
                  { label: "3: 20" }
                ]
              },
              {
                stepTitle: "Write arr[2] = 99",
                statusNote: "Direct store at 0x3000 + 2×4 = 0x3008",
                cells: [
                  { label: "0: 5" },
                  { label: "1: 10" },
                  { label: "2: 99", highlight: "success" },
                  { label: "3: 20" }
                ]
              }
            ]
          },
          components: [
            { label: "Target Slot 2", desc: "Mutated in place at 0x3008 without shifting." },
            { label: "Neighbor Slots", desc: "Indices 0, 1, 3 are never moved or read." }
          ],
          walkthroughSteps: [
            "Compute target address 0x3000 + 2 × 4 = 0x3008.",
            "Write 99 directly to 0x3008 in O(1) time.",
            "Active array size remains 4."
          ]
        },
        examples: [
          {
            title: "In-Place Update & Increment in C++",
            description: "Updates an index directly and demonstrates frequency counter updates.",
            language: "cpp",
            code: `#include <iostream>
int main() {
    int arr[4] = {5, 10, 15, 20};
    arr[2] = 99; // O(1) overwrite
    for (int x : arr) std::cout << x << " ";
}`,
            output: `5 10 99 20 `
          },
          {
            title: "Direct Index Mutation in Java",
            description: "Mutates an index safely with bounds guard.",
            language: "java",
            code: `import java.util.Arrays;
public class ArrayUpdate {
    static void updateAt(int[] arr, int idx, int val) {
        if (idx >= 0 && idx < arr.length) arr[idx] = val;
    }
    public static void main(String[] args) {
        int[] arr = {5, 10, 15, 20};
        updateAt(arr, 2, 99);
        System.out.println(Arrays.toString(arr));
    }
}`,
            output: `[5, 10, 99, 20]`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1)",
          notes: "Only O(1) when index is already known; finding a value first takes O(n)."
        },
        prosCons: {
          advantages: [
            "True O(1) mutation without shifts or allocations.",
            "Enables O(1) swaps and frequency counting (`freq[ch - 'a']++`)."
          ],
          disadvantages: [
            "On a sorted array, updating an arbitrary value may violate sorted order, requiring O(n) repositioning."
          ],
          useCases: [
            "Hash table bucket updates and DP table state transitions.",
            "In-place sorting swaps and histogram accumulation."
          ]
        },
        examPoints: [
          "Updating at a known index is O(1); updating a *given value* without knowing its index is O(n) due to search.",
          "Contrast with Singly Linked List: updating the `k`-th element takes O(k) traversal even though changing `.data` itself is O(1)."
        ],
        relatedConceptIds: ["dsa-arr-memory-rep", "dsa-arr-difference-array"],
        quickRevision: [
          {
            id: "qr-arr-upd-1",
            type: "Comparison",
            question: "Compare updating the k-th element in an array vs a linked list.",
            answer: "Array: O(1) via base+index; Linked List: O(k) to walk pointers to node k.",
            explanation: "Both overwrite the value in O(1) once reached, but reaching index k takes O(1) only in arrays."
          },
          {
            id: "qr-arr-upd-2",
            type: "Conceptual",
            question: "When does updating a value in an array take O(n) instead of O(1)?",
            answer: "When you must search by value first, or re-establish sorted order after modifying an element.",
            explanation: "Searching an unsorted array takes O(n), and shifting to keep a sorted array sorted takes O(n)."
          }
        ]
      },

      // 9. Two-Dimensional Arrays — Row vs Column Major
      {
        id: "dsa-arr-2d",
        title: "Two-Dimensional Arrays — Row vs Column Major",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Multidimensional & Dynamic Arrays",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **2D Array** $A[R][C]$ represents a grid of $R$ rows and $C$ columns linearized into 1D physical RAM using either **Row-Major Order** (C/C++/Java/Python—rows packed consecutively) or **Column-Major Order** (Fortran/MATLAB/R—columns packed consecutively).",
        whyItExists:
          "Computer RAM is strictly 1-dimensional (a flat line of byte addresses). Mapping 2D coordinates `(i, j)` onto linear addresses lets matrices live contiguously in memory, and knowing the layout governs cache performance.",
        howItWorks:
          "- **Row-Major Formula** (0-based): $\\text{Addr}(A[i][j]) = B + (i \\times C + j) \\times w$.\n\n- **Column-Major Formula** (0-based): $\\text{Addr}(A[i][j]) = B + (j \\times R + i) \\times w$.\n\n- **General Bounds** ($L_r..U_r$, $L_c..U_c$): $R = U_r - L_r + 1$, $C = U_c - L_c + 1$; Row-major uses $((i - L_r) \\times C + (j - L_c)) \\times w$.",
        keyDetails: [
          "**Cache Locality Trap**: In C/C++, iterating row-by-row (`for i: for j: A[i][j]`) walks sequential addresses (`+w` per step) and is vastly faster than column-by-column (`+C*w` stride per step).",
          "**Java 2D Arrays**: `int[][] grid` in Java is actually an *array of references to 1D row arrays* (jagged arrays possible), though each row is contiguous.",
          "**C/C++ 2D Parameters**: Passing `int mat[][4]` requires specifying column count `C` so the compiler knows the row stride `i * C`."
        ],
        workedExample: {
          title: "3×4 Integer Matrix Address Comparison",
          scenario:
            "Let $A[3][4]$ start at base $B = 1000$ with $w = 4$ bytes (0-based). Find $\\text{Addr}(A[2][1])$ under Row-Major vs Column-Major.",
          expectedOutcome:
            "Row-Major: $1000 + (2 \\times 4 + 1) \\times 4 = 1036$. Column-Major: $1000 + (1 \\times 3 + 2) \\times 4 = 1020$."
        },
        visual: {
          title: "2D Matrix A[3][4] Linearized in Row-Major vs Column-Major",
          caption: "Row-major packs Row 0, Row 1, Row 2 consecutively; Column-major packs Col 0, Col 1, Col 2, Col 3.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Row 0", "Row 1", "Row 2"],
            colHeaders: ["Col 0", "Col 1", "Col 2", "Col 3"],
            cells: [
              [{ value: "A[0][0] (1000)" }, { value: "A[0][1] (1004)" }, { value: "A[0][2] (1008)" }, { value: "A[0][3] (1012)" }],
              [{ value: "A[1][0] (1016)" }, { value: "A[1][1] (1020)" }, { value: "A[1][2] (1024)" }, { value: "A[1][3] (1028)" }],
              [{ value: "A[2][0] (1032)" }, { value: "A[2][1] (1036)", highlight: "accent" }, { value: "A[2][2] (1040)" }, { value: "A[2][3] (1044)" }]
            ],
            footnote: "Addresses shown are Row-Major (B = 1000, w = 4). In Column-Major, A[2][1] sits at 1000 + (1×3 + 2)×4 = 1020."
          },
          components: [
            { label: "Row-Major Stride", desc: "Moving right (+1 col) adds +4 bytes; moving down (+1 row) adds +16 bytes (C × w)." },
            { label: "Column-Major Stride", desc: "Moving down (+1 row) adds +4 bytes; moving right (+1 col) adds +12 bytes (R × w)." }
          ],
          walkthroughSteps: [
            "Row-Major skips 2 full rows (2 × 4 = 8 ints) plus 1 col = 9 ints -> 1000 + 36 = 1036.",
            "Column-Major skips 1 full col (1 × 3 = 3 ints) plus 2 rows = 5 ints -> 1000 + 20 = 1020.",
            "Traverse inner loop along the contiguous axis for optimal L1 cache hit rate."
          ]
        },
        comparisonTable: {
          title: "Row-Major vs Column-Major Order",
          headers: ["Aspect", "Row-Major Order", "Column-Major Order"],
          rows: [
            ["Languages", "C, C++, Java (per row), Python/NumPy default", "Fortran, MATLAB, R, Julia"],
            ["0-Based Formula", "B + (i × C + j) × w", "B + (j × R + i) × w"],
            ["Fastest Loop Nest", "Outer i (rows), Inner j (cols)", "Outer j (cols), Inner i (rows)"]
          ]
        },
        examples: [
          {
            title: "Row-Major Contiguous Matrix in C++",
            description: "Confirms contiguous row-major spacing across row boundaries.",
            language: "cpp",
            code: `#include <iostream>
int main() {
    int A[3][4] = {
        {1, 2, 3, 4},
        {5, 6, 7, 8},
        {9, 10, 11, 12}
    };
    long offset = &A[2][1] - &A[0][0];
    std::cout << "Element offset of A[2][1] = " << offset
              << " (" << offset * sizeof(int) << " bytes)\\n";
}`,
            output: `Element offset of A[2][1] = 9 (36 bytes)`
          },
          {
            title: "2D Array Row-Wise Sum in Java",
            description: "Demonstrates Java's array-of-arrays 2D traversal.",
            language: "java",
            code: `public class Matrix2D {
    public static void main(String[] args) {
        int[][] A = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}};
        int sum = 0;
        for (int i = 0; i < A.length; i++) {
            for (int j = 0; j < A[i].length; j++) sum += A[i][j];
        }
        System.out.println("Matrix sum = " + sum + ", A[2][1] = " + A[2][1]);
    }
}`,
            output: `Matrix sum = 78, A[2][1] = 10`
          }
        ],
        complexity: {
          timeBest: "O(1) cell access",
          timeAverage: "O(R × C) full traversal",
          timeWorst: "O(R × C)",
          space: "O(R × C)",
          notes: "Row-major inner-j loop avoids cache misses on large matrices."
        },
        prosCons: {
          advantages: [
            "O(1) coordinate lookup `(i, j)` for dense grids and matrices.",
            "C/C++ flat 2D blocks give single-allocation spatial locality."
          ],
          disadvantages: [
            "Wastes memory on sparse matrices (mostly zeroes).",
            "Wrong loop order causes severe cache thrashing on large grids."
          ],
          useCases: [
            "DP tables, adjacency matrices, grayscale/RGB images, and matrix multiplication."
          ]
        },
        examPoints: [
          "Row-major index formula is the most frequently tested COA/DSA calculation: check whether indices are 0-based or 1-based ($L_r, L_c$) before plugging into $B + ((i - L_r)C + (j - L_c))w$.",
          "Transposing or summing a C++ matrix row-by-row can be 5x–10x faster than column-by-column for large $N$ due to cache lines."
        ],
        relatedConceptIds: ["dsa-arr-memory-rep", "dsa-arr-multidim"],
        quickRevision: [
          {
            id: "qr-arr-2d-1",
            type: "Technical",
            question: "Given `int A[10][20]` at base 2000 (0-based, w = 4) in Column-Major order, what is the address of `A[3][5]`?",
            answer: "2212",
            explanation: "Column-Major uses R = 10: Addr = 2000 + (j × R + i) × w = 2000 + (5 × 10 + 3) × 4 = 2000 + 53 × 4 = 2212."
          },
          {
            id: "qr-arr-2d-2",
            type: "Comparison",
            question: "Why is `for (i) for (j) sum += M[i][j]` faster than `for (j) for (i) sum += M[i][j]` in C++?",
            answer: "C++ uses Row-Major layout, so incrementing j reads adjacent bytes within the same CPU cache line.",
            explanation: "Incrementing i in the inner loop jumps by C × sizeof(T) bytes each step, causing repeated cache misses."
          }
        ]
      },

      // 10. Multidimensional Arrays
      {
        id: "dsa-arr-multidim",
        title: "Multidimensional Arrays",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Multidimensional & Dynamic Arrays",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Multidimensional Array** generalizes 2D grids to $k \\ge 3$ dimensions $A[D_0][D_1]\\dots[D_{k-1}]$ (e.g., 3D RGB images or DP state tables), mapped onto flat 1D memory by cascading dimension strides.",
        whyItExists:
          "Real domains—volumetric voxels `(x, y, z)`, RGB color images `(height, width, channel)`, and multi-parameter DP `dp[i][j][state]`—naturally index by 3 or more orthogonal coordinates.",
        howItWorks:
          "- **3D Row-Major Formula** for $A[X][Y][Z]$: $\\text{Addr}(A[i][j][k]) = B + ((i \\times Y + j) \\times Z + k) \\times w$.\n\n- **Stride Vector**: Each axis $d$ has stride $S_d = \\prod_{m=d+1}^{k-1} D_m$, so flat offset is $\\sum_{d=0}^{k-1} i_d S_d$.\n\n- **Flat 1D Emulation**: High-performance C++/Java code often allocates a single `new int[X * Y * Z]` and indexes `i * Y * Z + j * Z + k` to avoid pointer-chasing in jagged arrays.",
        keyDetails: [
          "**Memory Explosion**: A `dp[500][500][500]` `int` array needs $1.25 \\times 10^8 \\times 4 \\approx 500$ MB—always multiply dimensions before allocating!",
          "**Jagged vs Rectangular**: In Java, `int[][][] cube = new int[3][4][5]` allocates multiple pointer arrays; a flat 1D buffer avoids indirection.",
          "**Trailing Dimensions**: In C/C++, all dimensions except the first must be compile-time constants when passing `int a[][4][5]`."
        ],
        workedExample: {
          title: "3D Tensor Address Calculation",
          scenario:
            "Given 3D `int tensor[2][3][4]` at base $B = 5000$ ($w = 4$ bytes, Row-Major), compute $\\text{Addr}(\\text{tensor}[1][2][3])$.",
          expectedOutcome:
            "Flat index $= (1 \\times 3 + 2) \\times 4 + 3 = 23$. Address $= 5000 + 23 \\times 4 = 5092$ (the very last element)."
        },
        visual: {
          title: "3D Tensor [2][3][4] Flattened by Strides",
          caption: "Depth slice i skips Y×Z = 12 elements; row j skips Z = 4 elements; col k steps by 1.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "s0",
                title: "Slice i = 0 (12 ints)",
                subtitle: "5000 .. 5044",
                items: ["Row 0: [0..3]", "Row 1: [4..7]", "Row 2: [8..11]"],
                tone: "neutral"
              },
              {
                id: "s1",
                title: "Slice i = 1 (12 ints)",
                subtitle: "5048 .. 5092",
                items: ["Row 0: [12..15]", "Row 1: [16..19]", "Row 2: [20..23] -> 5092"],
                tone: "accent"
              }
            ],
            links: [{ from: "s0", to: "s1", label: "stride = 3×4×4 = +48B" }]
          },
          components: [
            { label: "Outer Stride (i)", desc: "Y × Z = 12 elements (48 bytes per 2D plane)." },
            { label: "Middle Stride (j)", desc: "Z = 4 elements (16 bytes per row)." },
            { label: "Inner Stride (k)", desc: "1 element (4 bytes per step)." }
          ],
          walkthroughSteps: [
            "Skip i = 1 full 3×4 plane -> offset 12 elements.",
            "Skip j = 2 full rows of length 4 -> +8 elements (total 20).",
            "Advance k = 3 elements -> flat index 23, address 5000 + 23×4 = 5092."
          ]
        },
        examples: [
          {
            title: "Flattened 3D Array Indexing in C++",
            description: "Compares native `int a[2][3][4]` with flat 1D stride indexing.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
int main() {
    const int X = 2, Y = 3, Z = 4;
    std::vector<int> flat(X * Y * Z, 0);
    auto idx = [&](int i, int j, int k) { return (i * Y + j) * Z + k; };
    flat[idx(1, 2, 3)] = 777;
    std::cout << "Flat index: " << idx(1, 2, 3) << ", val: " << flat[23] << "\\n";
}`,
            output: `Flat index: 23, val: 777`
          },
          {
            title: "3D DP Table in Java",
            description: "Allocates and populates a 3D state grid cleanly.",
            language: "java",
            code: `public class Tensor3D {
    public static void main(String[] args) {
        int[][][] dp = new int[2][3][4];
        dp[1][2][3] = 777;
        System.out.println("dp[1][2][3] = " + dp[1][2][3]);
    }
}`,
            output: `dp[1][2][3] = 777`
          }
        ],
        complexity: {
          timeBest: "O(1) coordinate lookup",
          timeAverage: "O(∏ D_i) traversal",
          timeWorst: "O(∏ D_i)",
          space: "O(∏ D_i)",
          notes: "Memory grows multiplicatively with every added dimension."
        },
        prosCons: {
          advantages: [
            "Models multi-axis problems cleanly with O(1) state lookup.",
            "Flattened 1D representation eliminates pointer indirection and improves cache density."
          ],
          disadvantages: [
            "Easy to exceed RAM or time limits if product of dimensions exceeds ~10^7."
          ],
          useCases: [
            "3D DP (e.g., Best Time to Buy/Sell Stock with transactions & hold state).",
            "Image/video tensors and 3D voxel grids."
          ]
        },
        examPoints: [
          "Always verify total memory footprint before declaring multidimensional arrays: `X * Y * Z * sizeof(T)`.",
          "In Row-Major 3D, the rightmost index (`k`) changes fastest in consecutive memory."
        ],
        relatedConceptIds: ["dsa-arr-2d", "dsa-arr-memory-rep"],
        quickRevision: [
          {
            id: "qr-arr-multi-1",
            type: "Technical",
            question: "In Row-Major order, what is the flat 0-based index of `A[1][1][2]` in `A[3][4][5]`?",
            answer: "27",
            explanation: "((1 × 4) + 1) × 5 + 2 = 5 × 5 + 2 = 27."
          },
          {
            id: "qr-arr-multi-2",
            type: "Conceptual",
            question: "Why do high-performance Java/C++ engines often flatten a 3D `int[][][]` into a 1D `int[]`?",
            answer: "To avoid multiple pointer indirections and scattered heap allocations per sub-array.",
            explanation: "A single 1D allocation ensures all elements lie in one contiguous block."
          }
        ]
      },

      // 11. Dynamic Arrays — vector / ArrayList
      {
        id: "dsa-arr-dynamic",
        title: "Dynamic Arrays — vector / ArrayList",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Multidimensional & Dynamic Arrays",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Dynamic Array** (`std::vector` in C++, `ArrayList` in Java, `list` in Python) wraps a heap-allocated contiguous array with two metadata integers—`size` (active count) and `capacity` (allocated slots)—automatically growing when full.",
        whyItExists:
          "Raw static arrays force programmers to guess maximum size ahead of time (wasting RAM or overflowing). Dynamic arrays preserve $O(1)$ random access and cache locality while allowing unbounded `push_back` / `add` growth.",
        howItWorks:
          "- **Internal Header**: Holds three fields: `data` pointer to heap buffer, `size` (used elements), and `capacity` (total allocated slots).\n\n- **Fast Append**: When `size < capacity`, `push_back(x)` writes `data[size++] = x` in strict $O(1)$.\n\n- **Auto-Growth**: When `size == capacity`, it allocates a larger buffer (typically $2\\times$ or $1.5\\times$), copies/moves elements, frees the old block, and appends.",
        keyDetails: [
          "**Size vs Capacity**: `vec.size()` is the logical count; `vec.capacity()` is the physical heap allocation (`size <= capacity`).",
          "**Iterator / Pointer Invalidation (C++)**: Reallocation moves the buffer to a new heap address, invalidating all pointers, references, and iterators to `std::vector` elements!",
          "**Primitive Boxing Penalty (Java)**: `ArrayList<Integer>` stores heap `Integer` object references rather than raw `int`s, adding object header overhead."
        ],
        workedExample: {
          title: "Tracking size & capacity Across Appends",
          scenario:
            "Start with an empty dynamic array (`size = 0, capacity = 1`). Push `10`, `20`, `30` with doubling growth.",
          expectedOutcome:
            "Push 10 (`size=1, cap=1`), push 20 triggers grow (`cap=2, size=2`), push 30 triggers grow (`cap=4, size=3`) leaving 1 spare slot."
        },
        visual: {
          title: "Dynamic Array Header + Contiguous Heap Buffer",
          caption: "Logical size = 3 while physical heap capacity = 4 (index 3 is pre-allocated slack).",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "10", address: "heap+0", highlight: "success" },
              { index: "1", value: "20", address: "heap+4", highlight: "success" },
              { index: "2", value: "30", address: "heap+8", highlight: "success" },
              { index: "3", value: "_", address: "heap+12", highlight: "dim" }
            ],
            pointers: [
              { label: "size = 3", cellIndex: 2, color: "success" },
              { label: "cap = 4", cellIndex: 3, color: "accent" }
            ],
            bracket: { from: 0, to: 3, label: "Heap buffer (capacity = 4)" }
          },
          components: [
            { label: "Active Prefix [0..2]", desc: "Contains valid elements 10, 20, 30 (size = 3)." },
            { label: "Spare Capacity [3]", desc: "Next push_back(40) lands here in O(1) without reallocating." }
          ],
          walkthroughSteps: [
            "Allocate initial capacity 1; insert 10 (size=1, cap=1).",
            "Insert 20: full -> allocate cap 2, copy 10, write 20 (size=2, cap=2).",
            "Insert 30: full -> allocate cap 4, copy 10,20, write 30 (size=3, cap=4)."
          ]
        },
        examples: [
          {
            title: "std::vector size vs capacity in C++",
            description: "Observes doubling capacity growth and `reserve()` pre-allocation.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
int main() {
    std::vector<int> v;
    for (int x : {10, 20, 30, 40, 50}) {
        v.push_back(x);
        std::cout << "pushed " << x << " -> size=" << v.size()
                  << ", cap=" << v.capacity() << "\\n";
    }
}`,
            output: `pushed 10 -> size=1, cap=1
pushed 20 -> size=2, cap=2
pushed 30 -> size=3, cap=4
pushed 40 -> size=4, cap=4
pushed 50 -> size=5, cap=8`
          },
          {
            title: "Java ArrayList Operations",
            description: "Demonstrates `add`, `get`, `set`, and `ensureCapacity`.",
            language: "java",
            code: `import java.util.ArrayList;
public class DynamicArrayDemo {
    public static void main(String[] args) {
        ArrayList<Integer> list = new ArrayList<>(4);
        list.add(10); list.add(20); list.add(30);
        list.set(1, 25);
        System.out.println("size=" + list.size() + ", list=" + list);
    }
}`,
            output: `size=3, list=[10, 25, 30]`
          }
        ],
        complexity: {
          timeBest: "O(1) random access & append",
          timeAverage: "O(1) amortized append",
          timeWorst: "O(n) on resize append / front insert",
          space: "O(n) (up to ~2x slack)",
          notes: "Use `reserve(n)` / `ensureCapacity(n)` when final size is known to skip intermediate copies."
        },
        prosCons: {
          advantages: [
            "Combines O(1) indexed access with automatic heap growth.",
            "High cache locality compared to `std::list` or Java `LinkedList`."
          ],
          disadvantages: [
            "Occasional O(n) latency spikes during reallocation (avoidable via `reserve`).",
            "Front/middle insert and delete remain O(n) due to shifting."
          ],
          useCases: [
            "Default general-purpose sequence container in C++ (`std::vector`) and Java (`ArrayList`)."
          ]
        },
        examPoints: [
          "Java `ArrayList` grows by `1.5x` (`oldCap + (oldCap >> 1)`), while GCC/Clang `std::vector` grows by `2x` (MSVC uses `1.5x`).",
          "Never hold a pointer/iterator across `vector::push_back` unless `reserve()` guarantees no reallocation."
        ],
        relatedConceptIds: ["dsa-arr-resizing", "dsa-arr-vs-linked-list"],
        quickRevision: [
          {
            id: "qr-arr-dyn-1",
            type: "Technical",
            question: "What happens to pointers/iterators into a C++ `std::vector` when `push_back` triggers reallocation?",
            answer: "They are invalidated (dangling pointers).",
            explanation: "Reallocation allocates a new heap block, copies elements over, and frees the old block."
          },
          {
            id: "qr-arr-dyn-2",
            type: "Conceptual",
            question: "How does `vec.reserve(1000)` improve performance when pushing 1000 elements?",
            answer: "It pre-allocates capacity 1000 once, eliminating all intermediate O(n) reallocations and copies.",
            explanation: "Every push_back becomes a guaranteed worst-case O(1) write."
          }
        ]
      },

      // 12. Array Resizing & Amortized O(1) Doubling
      {
        id: "dsa-arr-resizing",
        title: "Array Resizing & Amortized O(1) Doubling",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Multidimensional & Dynamic Arrays",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Amortized $O(1)$ Doubling** proves that although an individual dynamic array resize copies $O(n)$ elements, doubling capacity (`newCap = 2 * oldCap`) ensures a sequence of $n$ appends performs at most $3n$ total element writes—averaging **$O(1)$ per append**.",
        whyItExists:
          "Growing capacity by a constant $+k$ (e.g., $+10$ slots each resize) costs $\\Theta(n^2)$ total copies over $n$ pushes ($O(n)$ amortized!). Multiplying capacity by a constant factor $c > 1$ spreads resize copies exponentially thinly.",
        howItWorks:
          "- **Doubling Schedule**: Resizes happen only at sizes $1, 2, 4, 8, \\dots, 2^k$.\n\n- **Aggregate Analysis**: Total copy work for $n$ insertions is $1 + 2 + 4 + \\dots + n/2 < n$, plus $n$ direct writes = $< 2n$ (or $\\le 3n$ in accounting tokens).\n\n- **Accounting (Banker's) Method**: Charge each insert **3 credits**: 1 pays for writing the new element, 1 saves for copying itself on the next resize, and 1 sponsors copying an already-present older element.",
        keyDetails: [
          "**Additive Growth Trap**: Growing by `+1` or `+100` each resize degrades $n$ appends to $\\Theta(n^2)$ total time!",
          "**Shrinking Hysteresis**: To avoid thrashing at a boundary (push/pop/push/pop), shrink capacity by half only when `size <= capacity / 4`, NOT `capacity / 2`.",
          "**Any Factor $c > 1$**: Both `1.5x` and `2x` yield $O(1)$ amortized append; `1.5x` reuses previously freed heap blocks better in memory allocators."
        ],
        workedExample: {
          title: "Total Copy Cost for 9 Appends (Doubling)",
          scenario: "Start with `cap = 1`, perform 9 `push_back` operations.",
          expectedOutcome:
            "Resizes copy `1 + 2 + 4 + 8 = 15` elements total plus `9` direct writes = `24` writes total ($\\approx 2.67$ writes/append $= O(1)$ amortized)."
        },
        visual: {
          title: "Resize Copy Spike vs Amortized Average Across 9 Appends",
          caption: "Copy spikes occur only at powers of 2, keeping total work bounded by < 3n.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Push #1 (cap 1)",
                statusNote: "0 copies, 1 write",
                cells: [{ label: "x1", highlight: "success" }]
              },
              {
                stepTitle: "Push #2 -> Resize 1->2",
                statusNote: "1 copy + 1 write",
                cells: [
                  { label: "x1", highlight: "warn" },
                  { label: "x2", highlight: "success" }
                ]
              },
              {
                stepTitle: "Push #3 -> Resize 2->4 (then #4 free)",
                statusNote: "2 copies + 2 writes",
                cells: [
                  { label: "x1", highlight: "warn" },
                  { label: "x2", highlight: "warn" },
                  { label: "x3", highlight: "success" },
                  { label: "x4", highlight: "success" }
                ]
              },
              {
                stepTitle: "Push #5 -> Resize 4->8 (then #6..#8 free)",
                statusNote: "4 copies + 4 writes",
                cells: [
                  { label: "x1", highlight: "dim" },
                  { label: "x2", highlight: "dim" },
                  { label: "x3", highlight: "dim" },
                  { label: "x4", highlight: "dim" },
                  { label: "x5..x8", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Geometric Resizes", desc: "1 + 2 + 4 + ... + n/2 forms a geometric series bounded by n." },
            { label: "Cheap Non-Resize Pushes", desc: "Half of all slots fill in strict O(1) with zero copies." }
          ],
          walkthroughSteps: [
            "Each resize doubles capacity, pushing the next resize twice as far away.",
            "Total elements copied across all resizes up to size n is strictly less than n.",
            "Dividing total work (< 2n writes) by n operations yields O(1) amortized time."
          ]
        },
        examples: [
          {
            title: "Custom Doubling Dynamic Array in C++",
            description: "Counts exact element copies during `n` appends to verify `< 2n`.",
            language: "cpp",
            code: `#include <iostream>
int main() {
    int cap = 1, size = 0, copies = 0;
    int* data = new int[cap];
    for (int i = 1; i <= 16; ++i) {
        if (size == cap) {
            int* next = new int[cap * 2];
            for (int j = 0; j < size; ++j) { next[j] = data[j]; ++copies; }
            delete[] data;
            data = next;
            cap *= 2;
        }
        data[size++] = i;
    }
    std::cout << "16 pushes -> copies = " << copies << ", cap = " << cap << "\\n";
    delete[] data;
}`,
            output: `16 pushes -> copies = 15, cap = 16`
          },
          {
            title: "Amortized Doubling Counter in Java",
            description: "Simulates capacity growth and tracks total copy operations.",
            language: "java",
            code: `public class ResizeAmortized {
    public static void main(String[] args) {
        int cap = 1, size = 0, copies = 0;
        for (int i = 0; i < 32; i++) {
            if (size == cap) { copies += size; cap *= 2; }
            size++;
        }
        System.out.println("32 appends -> total copies = " + copies + ", final cap = " + cap);
    }
}`,
            output: `32 appends -> total copies = 31, final cap = 32`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1) amortized",
          timeWorst: "O(n) single resize step",
          space: "O(n)",
          notes: "Shrink at size == capacity / 4 (halve capacity) to maintain O(1) amortized push + pop."
        },
        prosCons: {
          advantages: [
            "Amortized O(1) push_back without knowing n upfront.",
            "Simple math guarantees total copy overhead <= n."
          ],
          disadvantages: [
            "Worst-case single push is O(n), unsuitable for hard real-time microsecond latency loops without `reserve`."
          ],
          useCases: [
            "Analyzing `std::vector`, `ArrayList`, and dynamic hash table rehashing."
          ]
        },
        examPoints: [
          "Exam classic: Why not shrink by half when `size == capacity / 2`? Because alternating `push` and `pop` right at `capacity / 2` triggers $O(n)$ resize thrashing on EVERY operation! Shrink at `capacity / 4` instead.",
          "Additive growth (`cap += c`) gives $\\Theta(n^2)$ total time for $n$ appends; multiplicative growth (`cap *= 2`) gives $\\Theta(n)$."
        ],
        relatedConceptIds: ["dsa-arr-dynamic"],
        quickRevision: [
          {
            id: "qr-arr-res-1",
            type: "Technical",
            question: "What is the total time complexity of performing n appends on a dynamic array that grows capacity by +5 slots each time it fills?",
            answer: "Θ(n²)",
            explanation: "Resizes happen n/5 times, copying 5 + 10 + 15 + ... + n elements = Θ(n²)."
          },
          {
            id: "qr-arr-res-2",
            type: "Conceptual",
            question: "At what load threshold should a dynamic array halve its capacity on `pop_back` to preserve O(1) amortized bounds?",
            answer: "When size drops to capacity / 4 (25%).",
            explanation: "Halving at 50% causes thrashing if push/pop alternate right at the boundary; halving at 25% leaves a 50% buffer."
          }
        ]
      },

      // 13. Array Rotation via 3-Reversal
      {
        id: "dsa-arr-rotation",
        title: "Array Rotation via 3-Reversal",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Array Algorithms & Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Array Rotation via 3-Reversal** rotates an $n$-element array right (or left) by $k$ positions in **$O(n)$ time and $O(1)$ extra space** by decomposing the cyclic shift into three in-place range reversals.",
        whyItExists:
          "Rotating step-by-step $k$ times takes $O(n \\cdot k)$ time, while allocating a copy array `B[(i + k) % n] = A[i]` wastes $O(n)$ extra RAM. The 3-reversal trick achieves both optimal $O(n)$ time and $O(1)$ space cleanly.",
        howItWorks:
          "- **Normalize $k$**: Compute `k = k % n` (rotating by $n$ yields the original array; return early if `k == 0`).\n\n- **Right Rotation by $k$** (`[A | B]` $\\to$ `[B | A]` where $|B| = k$):\n  1. Reverse entire array `[0 .. n-1]` $\\to$ `[B^R | A^R]`.\n  2. Reverse prefix `[0 .. k-1]` $\\to$ `[B | A^R]`.\n  3. Reverse suffix `[k .. n-1]` $\\to$ `[B | A]`.\n\n- **Left Rotation by $k$**: Reverse `[0..k-1]`, reverse `[k..n-1]`, then reverse `[0..n-1]` (or simply right-rotate by `n - k`).",
        keyDetails: [
          "**Always Modulo `n`**: When $k \\ge n$ (e.g., $k = 10, n = 5$), failing to do `k %= n` causes out-of-bounds reversal indices!",
          "**In-Place Algebraic Identity**: $(A^R B^R)^R = B A$ works for any segment lengths.",
          "**Zero Extra Heap Memory**: Only two swap indices `l, r` and one temp variable."
        ],
        workedExample: {
          title: "Right-Rotate [1, 2, 3, 4, 5, 6, 7] by k = 3",
          scenario: "Rotate `nums = [1, 2, 3, 4, 5, 6, 7]` (`n = 7`) right by `k = 3`.",
          expectedOutcome:
            "Step 1 reverse all: `[7,6,5,4,3,2,1]`. Step 2 reverse `[0..2]`: `[5,6,7,4,3,2,1]`. Step 3 reverse `[3..6]`: `[5,6,7,1,2,3,4]`."
        },
        visual: {
          title: "3-Reversal Right Rotation (n = 7, k = 3)",
          caption: "Three linear two-pointer reversals transform [A | B] into [B | A] with O(1) extra space.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Original: A=[1,2,3,4] | B=[5,6,7]",
                statusNote: "k = 3 % 7 = 3",
                cells: [
                  { label: "1" },
                  { label: "2" },
                  { label: "3" },
                  { label: "4" },
                  { label: "5", highlight: "accent" },
                  { label: "6", highlight: "accent" },
                  { label: "7", highlight: "accent" }
                ]
              },
              {
                stepTitle: "1. Reverse [0..6]",
                statusNote: "Brings B to front (reversed)",
                cells: [
                  { label: "7", highlight: "accent" },
                  { label: "6", highlight: "accent" },
                  { label: "5", highlight: "accent" },
                  { label: "4", highlight: "warn" },
                  { label: "3", highlight: "warn" },
                  { label: "2", highlight: "warn" },
                  { label: "1", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. Reverse [0..2]",
                statusNote: "Restores order of B = [5,6,7]",
                cells: [
                  { label: "5", highlight: "success" },
                  { label: "6", highlight: "success" },
                  { label: "7", highlight: "success" },
                  { label: "4", highlight: "warn" },
                  { label: "3", highlight: "warn" },
                  { label: "2", highlight: "warn" },
                  { label: "1", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Reverse [3..6]",
                statusNote: "Restores order of A = [1,2,3,4]",
                cells: [
                  { label: "5", highlight: "success" },
                  { label: "6", highlight: "success" },
                  { label: "7", highlight: "success" },
                  { label: "1", highlight: "success" },
                  { label: "2", highlight: "success" },
                  { label: "3", highlight: "success" },
                  { label: "4", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Whole Reverse", desc: "Swaps blocks A and B positions while reversing both." },
            { label: "Subrange Reverses", desc: "Un-reverses [0..k-1] and [k..n-1] independently." }
          ],
          walkthroughSteps: [
            "Compute k = k % n = 3.",
            "Reverse [0..6] -> [7,6,5,4,3,2,1].",
            "Reverse [0..2] -> [5,6,7,...] and [3..6] -> [...,1,2,3,4]."
          ]
        },
        examples: [
          {
            title: "Right Rotation in C++",
            description: "Uses `std::reverse` on three iterator ranges in O(n) time, O(1) space.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
#include <algorithm>
void rotateRight(std::vector<int>& nums, int k) {
    int n = nums.size();
    if (n == 0) return;
    k %= n;
    std::reverse(nums.begin(), nums.end());
    std::reverse(nums.begin(), nums.begin() + k);
    std::reverse(nums.begin() + k, nums.end());
}
int main() {
    std::vector<int> a = {1, 2, 3, 4, 5, 6, 7};
    rotateRight(a, 3);
    for (int x : a) std::cout << x << " ";
}`,
            output: `5 6 7 1 2 3 4 `
          },
          {
            title: "Right Rotation in Java",
            description: "Custom in-place `reverse(arr, l, r)` helper.",
            language: "java",
            code: `import java.util.Arrays;
public class ArrayRotate {
    static void reverse(int[] a, int l, int r) {
        while (l < r) { int t = a[l]; a[l++] = a[r]; a[r--] = t; }
    }
    static void rotateRight(int[] a, int k) {
        int n = a.length;
        if (n == 0) return;
        k %= n;
        reverse(a, 0, n - 1);
        reverse(a, 0, k - 1);
        reverse(a, k, n - 1);
    }
    public static void main(String[] args) {
        int[] a = {1, 2, 3, 4, 5, 6, 7};
        rotateRight(a, 3);
        System.out.println(Arrays.toString(a));
    }
}`,
            output: `[5, 6, 7, 1, 2, 3, 4]`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1)",
          notes: "Each element is swapped at most twice (total ~n swaps)."
        },
        prosCons: {
          advantages: [
            "Optimal O(n) time and O(1) space—no auxiliary buffer needed.",
            "Very simple 6-line code compared to Juggling Algorithm (GCD cycles)."
          ],
          disadvantages: [
            "Writes each element twice (vs once in Juggling cyclic replacement), though cache locality often makes 3-reversal faster in practice."
          ],
          useCases: [
            "Cyclic shifts on arrays and strings (`rotate` in STL / interviews)."
          ]
        },
        examPoints: [
          "Don't forget `k = k % n` (and in C++, if `k` can be negative, `(k % n + n) % n`).",
          "Right-rotation reverses: `[0..n-1]`, `[0..k-1]`, `[k..n-1]`. Left-rotation reverses: `[0..k-1]`, `[k..n-1]`, `[0..n-1]`."
        ],
        relatedConceptIds: ["dsa-arr-two-pointer"],
        quickRevision: [
          {
            id: "qr-arr-rot-1",
            type: "Output-Based",
            question: "What are the 3 reversal ranges to LEFT-rotate `[10, 20, 30, 40, 50]` by `k = 2`?",
            answer: "Reverse [0..1], reverse [2..4], then reverse [0..4] -> [30, 40, 50, 10, 20].",
            explanation: "[20,10 | 30,40,50] -> [20,10 | 50,40,30] -> [30,40,50,10,20]."
          },
          {
            id: "qr-arr-rot-2",
            type: "Technical",
            question: "Why must we execute `k = k % n` before slicing reversal ranges?",
            answer: "To handle k >= n safely without out-of-bounds indices.",
            explanation: "Every n rotations return the array to its starting state, so only k mod n shifts matter."
          }
        ]
      },

      // 14. Prefix Sum Technique
      {
        id: "dsa-arr-prefix-sum",
        title: "Prefix Sum Technique",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Array Algorithms & Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Prefix Sum** array `pref` stores cumulative sums from index `0` up to each index (`pref[i] = arr[0] + ... + arr[i]`), turning any static range sum query `sum(L, R)` from $O(n)$ into **$O(1)$**.",
        whyItExists:
          "Answering $Q$ range-sum queries on an $n$-element array via naive loops costs $O(Q \\cdot n)$. Precomputing prefix sums once in $O(n)$ lets every query answer in $O(1)$, cutting total runtime to $O(n + Q)$.",
        howItWorks:
          "- **1-Based Padding Trick** (Recommended): Allocate `pref[n + 1]` with `pref[0] = 0` and `pref[i + 1] = pref[i] + arr[i]`.\n\n- **Range Query `sum(L, R)` (0-based inclusive)**: Compute `pref[R + 1] - pref[L]`—no `if (L == 0)` branch needed!\n\n- **HashMap Extension**: Combined with a hash map of seen prefix sums, counts subarrays summing to target $K$ in $O(n)$ (`pref[r] - pref[l] == K`).",
        keyDetails: [
          "**Static Arrays Only**: If point updates happen frequently, `pref` must be rebuilt in $O(n)$—switch to a Fenwick Tree (BIT) or Segment Tree for $O(\\log n)$ dynamic updates.",
          "**64-Bit Overflow**: Always use `long long` (C++) / `long` (Java) for `pref` when element sums can exceed $2 \\times 10^9$.",
          "**2D Prefix Sums**: $P[i][j]$ answers submatrix rectangle sums in $O(1)$ via inclusion-exclusion."
        ],
        workedExample: {
          title: "Query sum(1, 3) on [3, 1, 4, 2, 5]",
          scenario: "Build `pref` for `arr = [3, 1, 4, 2, 5]` and answer `sum(1, 3)` (indices 1..3).",
          expectedOutcome:
            "`pref = [0, 3, 4, 8, 10, 15]`. `sum(1, 3) = pref[4] - pref[1] = 10 - 3 = 7` (matching `1 + 4 + 2 = 7`)."
        },
        visual: {
          title: "1-Based Padded Prefix Sum Array for [3, 1, 4, 2, 5]",
          caption: "pref[0] = 0 eliminates boundary checks; sum(L, R) = pref[R + 1] - pref[L].",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "0", highlight: "dim" },
              { index: "1", value: "3", highlight: "warn" },
              { index: "2", value: "4" },
              { index: "3", value: "8" },
              { index: "4", value: "10", highlight: "success" },
              { index: "5", value: "15" }
            ],
            pointers: [
              { label: "pref[L=1]=3", cellIndex: 1, color: "warn" },
              { label: "pref[R+1=4]=10", cellIndex: 4, color: "success" }
            ],
            bracket: { from: 1, to: 4, label: "sum(1..3) = 10 - 3 = 7" }
          },
          components: [
            { label: "Dummy Zero pref[0]", desc: "Represents empty prefix so L = 0 works identically." },
            { label: "pref[4] - pref[1]", desc: "Subtracts prefix [0..0] from [0..3], leaving [1..3]." }
          ],
          walkthroughSteps: [
            "Initialize pref[0] = 0.",
            "Build pref[1..5] = [3, 4, 8, 10, 15] in one O(n) pass.",
            "Query sum(1, 3): pref[4] - pref[1] = 10 - 3 = 7 in O(1)."
          ]
        },
        examples: [
          {
            title: "Prefix Sum Range Query in C++",
            description: "Uses `long long` and 1-based padding for clean `sum(L, R)`.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
int main() {
    std::vector<int> arr = {3, 1, 4, 2, 5};
    int n = arr.size();
    std::vector<long long> pref(n + 1, 0);
    for (int i = 0; i < n; ++i) pref[i + 1] = pref[i] + arr[i];
    auto rangeSum = [&](int L, int R) { return pref[R + 1] - pref[L]; };
    std::cout << "sum(1, 3) = " << rangeSum(1, 3) << "\\n";
    std::cout << "sum(0, 4) = " << rangeSum(0, 4) << "\\n";
}`,
            output: `sum(1, 3) = 7
sum(0, 4) = 15`
          },
          {
            title: "Prefix Sum in Java",
            description: "Builds `long[] pref` and queries ranges in O(1).",
            language: "java",
            code: `public class PrefixSumDemo {
    public static void main(String[] args) {
        int[] arr = {3, 1, 4, 2, 5};
        long[] pref = new long[arr.length + 1];
        for (int i = 0; i < arr.length; i++) pref[i + 1] = pref[i] + arr[i];
        System.out.println("sum(1, 3) = " + (pref[4] - pref[1]));
        System.out.println("sum(0, 2) = " + (pref[3] - pref[0]));
    }
}`,
            output: `sum(1, 3) = 7
sum(0, 2) = 8`
          }
        ],
        complexity: {
          timeBest: "O(n) build, O(1) query",
          timeAverage: "O(n + Q) for Q queries",
          timeWorst: "O(n + Q)",
          space: "O(n)",
          notes: "Only optimal when array values don't change between queries."
        },
        prosCons: {
          advantages: [
            "Turns repeated O(n) range sum loops into O(1) subtraction.",
            "Powers Subarray Sum Equals K and Equilibrium Index problems."
          ],
          disadvantages: [
            "Point updates require O(n) rebuild (not suitable for interleaved updates & queries)."
          ],
          useCases: [
            "Immutable range sum queries, subarray sum equals K, and 2D submatrix sums."
          ]
        },
        examPoints: [
          "Padding `pref[0] = 0` (length `n + 1`) prevents off-by-one bugs at `L == 0`.",
          "Prefix sum is the exact inverse of the Difference Array (`pref` integrates, `diff` differentiates)."
        ],
        relatedConceptIds: ["dsa-arr-difference-array", "dsa-arr-kadane"],
        quickRevision: [
          {
            id: "qr-arr-pref-1",
            type: "Technical",
            question: "Using a 1-padded prefix array `pref[0..n]`, what is the formula for the inclusive sum of `arr[L..R]`?",
            answer: "pref[R + 1] - pref[L]",
            explanation: "pref[R + 1] sums arr[0..R] and pref[L] sums arr[0..L-1]."
          },
          {
            id: "qr-arr-pref-2",
            type: "Comparison",
            question: "When does Prefix Sum fail to maintain O(1) query + fast update, and what replaces it?",
            answer: "When updates and queries are interleaved; use a Fenwick Tree (BIT) or Segment Tree for O(log n) both.",
            explanation: "Mutating `arr[i]` invalidates every `pref[j]` for `j > i` in O(n)."
          }
        ]
      },

      // 15. Difference Array for Range Updates
      {
        id: "dsa-arr-difference-array",
        title: "Difference Array for Range Updates",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Array Algorithms & Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Difference Array** `diff` encodes consecutive element differences (`diff[0] = arr[0]`, `diff[i] = arr[i] - arr[i - 1]`), allowing any range addition `add(L, R, val)` to complete in **$O(1)$** via just two boundary edits.",
        whyItExists:
          "Executing $Q$ range increments `for i = L..R: arr[i] += val` takes $O(Q \\cdot n)$. Recording `+val` at `L` and `-val` at `R + 1` lets a single final prefix-sum pass reconstruct all updated values in $O(n + Q)$.",
        howItWorks:
          "- **Initialize**: Allocate `diff[n + 1]` initialized to `0` (or differences of starting array).\n\n- **Range Add `[L, R] += val` in $O(1)$**: Execute `diff[L] += val` and `diff[R + 1] -= val`.\n\n- **Materialize Final Array in $O(n)$**: Take running prefix sum of `diff[0..n-1]`.",
        keyDetails: [
          "**Extra Guard Slot (`n + 1`)**: Allocating length `n + 1` makes `diff[R + 1] -= val` safe even when `R == n - 1`, without an `if` branch.",
          "**Offline Batching**: Ideal when all $Q$ range updates happen before reading the final array.",
          "**Sweep-Line Equivalent**: Interval overlap problems (`max overlapping intervals` / `corporate flight bookings`) are difference arrays over time!"
        ],
        workedExample: {
          title: "Two Range Updates on Zero Array of Size 5",
          scenario: "Start with `[0, 0, 0, 0, 0]`. Apply `add(1, 3, +10)` and `add(2, 4, +5)`.",
          expectedOutcome:
            "`diff` becomes `[0, +10, +5, 0, -10, -5]`. Prefix sum of indices `0..4` yields `[0, 10, 15, 15, 5]`."
        },
        visual: {
          title: "Difference Array Boundary Edits -> Prefix Reconstruction",
          caption: "O(1) boundary impulses propagate across [L..R] during the single O(n) prefix pass.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. add(1, 3, +10)",
                statusNote: "diff[1] += 10, diff[4] -= 10",
                cells: [
                  { label: "0: 0" },
                  { label: "1: +10", highlight: "success" },
                  { label: "2: 0" },
                  { label: "3: 0" },
                  { label: "4: -10", highlight: "warn" },
                  { label: "5: 0", highlight: "dim" }
                ]
              },
              {
                stepTitle: "2. add(2, 4, +5)",
                statusNote: "diff[2] += 5, diff[5] -= 5",
                cells: [
                  { label: "0: 0" },
                  { label: "1: +10" },
                  { label: "2: +5", highlight: "success" },
                  { label: "3: 0" },
                  { label: "4: -10" },
                  { label: "5: -5", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Prefix Sum [0..4]",
                statusNote: "Reconstructed final array",
                cells: [
                  { label: "0", highlight: "accent" },
                  { label: "10", highlight: "accent" },
                  { label: "15", highlight: "accent" },
                  { label: "15", highlight: "accent" },
                  { label: "5", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Start Impulse (+val at L)", desc: "Turns ON +val for all indices >= L." },
            { label: "Stop Impulse (-val at R+1)", desc: "Cancels +val immediately after index R." }
          ],
          walkthroughSteps: [
            "add(1, 3, +10) sets diff[1] = +10 and diff[4] = -10.",
            "add(2, 4, +5) sets diff[2] = +5 and diff[5] = -5.",
            "Running prefix sum over diff[0..4] yields [0, 10, 15, 15, 5]."
          ]
        },
        examples: [
          {
            title: "Range Addition via Difference Array in C++",
            description: "Applies multiple range updates in O(1) each, then reconstructs in O(n).",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
int main() {
    int n = 5;
    std::vector<int> diff(n + 1, 0);
    auto rangeAdd = [&](int L, int R, int val) {
        diff[L] += val;
        diff[R + 1] -= val;
    };
    rangeAdd(1, 3, 10);
    rangeAdd(2, 4, 5);
    int run = 0;
    for (int i = 0; i < n; ++i) {
        run += diff[i];
        std::cout << run << " ";
    }
}`,
            output: `0 10 15 15 5 `
          },
          {
            title: "Range Addition in Java",
            description: "Demonstrates `diff[n + 1]` trick to avoid bounds checks on `R + 1`.",
            language: "java",
            code: `import java.util.Arrays;
public class DifferenceArrayDemo {
    public static void main(String[] args) {
        int n = 5;
        int[] diff = new int[n + 1];
        diff[1] += 10; diff[4] -= 10;
        diff[2] += 5;  diff[5] -= 5;
        int[] res = new int[n];
        int run = 0;
        for (int i = 0; i < n; i++) {
            run += diff[i];
            res[i] = run;
        }
        System.out.println(Arrays.toString(res));
    }
}`,
            output: `[0, 10, 15, 15, 5]`
          }
        ],
        complexity: {
          timeBest: "O(1) per update",
          timeAverage: "O(Q + n) total",
          timeWorst: "O(Q + n)",
          space: "O(n)",
          notes: "Only O(n) reconstruction is paid once after all Q updates."
        },
        prosCons: {
          advantages: [
            "Reduces Q range updates from O(Q·n) to O(Q + n).",
            "Simple 2-line update logic."
          ],
          disadvantages: [
            "Point queries mid-stream require O(n) prefix reconstruction (use Fenwick/Segment Tree for online interleaved queries)."
          ],
          useCases: [
            "Range Addition (LeetCode 370), Corporate Flight Bookings, Car Pooling, and Sweep-Line interval counting."
          ]
        },
        examPoints: [
          "Always allocate `diff` of size `n + 1` so `diff[R + 1] -= val` never overflows when `R == n - 1`.",
          "If starting from a non-zero array `A`, either compute `diff[i] = A[i] - A[i-1]` initially OR add `A[i]` after reconstructing delta sums."
        ],
        relatedConceptIds: ["dsa-arr-prefix-sum", "dsa-arr-updating"],
        quickRevision: [
          {
            id: "qr-arr-diff-1",
            type: "Technical",
            question: "Which two indices of a difference array `diff` are modified to add `val` to `[L, R]` inclusive?",
            answer: "`diff[L] += val` and `diff[R + 1] -= val`.",
            explanation: "Adding at L carries into [L..R], and subtracting at R + 1 cancels the carry from R + 1 onward."
          },
          {
            id: "qr-arr-diff-2",
            type: "Scenario",
            question: "If you need BOTH O(1)/O(log n) range updates AND arbitrary online point queries after each update, why is a plain Difference Array insufficient?",
            answer: "Reading a single updated value requires summing diff[0..i] in O(n). A Fenwick Tree over `diff` handles both in O(log n).",
            explanation: "A plain difference array shines when all updates finish before querying."
          }
        ]
      },

      // 16. Kadane's Algorithm
      {
        id: "dsa-arr-kadane",
        title: "Kadane's Algorithm",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Array Algorithms & Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Kadane's Algorithm** is a single-pass $O(n)$ dynamic programming technique that finds the **maximum-sum contiguous subarray** by tracking the best subarray sum ending at the current index (`currSum`).",
        whyItExists:
          "Checking all $n(n+1)/2$ subarrays takes $O(n^2)$ even with prefix sums. Kadane's insight discards any negative prefix sum immediately because extending a negative prefix only drags future elements down.",
        howItWorks:
          "- **State Definition**: Let `curr` = maximum subarray sum *ending at index `i`*, initialized to `arr[0]`.\n\n- **DP Transition**: At each `i >= 1`, `curr = max(arr[i], curr + arr[i])`—either start fresh at `arr[i]` or extend the previous subarray.\n\n- **Global Best**: Update `best = max(best, curr)` at every step.",
        keyDetails: [
          "**All-Negative Arrays Trap**: Initializing `best = 0` fails on `[-5, -2, -8]` (returns `0` instead of `-2`)! Always initialize `curr = best = arr[0]` and loop from `i = 1`.",
          "**1D Space Compression**: Because `dp[i]` depends only on `dp[i - 1]`, space drops from $O(n)$ to $O(1)$.",
          "**Tracking Subarray Indices**: Reset `tempStart = i` whenever `arr[i] > curr + arr[i]`, and save `[bestStart, bestEnd]` when `curr > best`."
        ],
        workedExample: {
          title: "Maximum Subarray Sum on [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
          scenario: "Run Kadane's algorithm over `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`.",
          expectedOutcome:
            "Resets at `1` and again at `4`; reaches `curr = 4 + (-1) + 2 + 1 = 6` at index `6`, yielding `best = 6` for subarray `[4, -1, 2, 1]`."
        },
        visual: {
          title: "Kadane's DP Trace on [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
          caption: "Negative curr prefixes are dropped whenever starting fresh at arr[i] is larger.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "i=0..2: [-2, 1, -3]",
                statusNote: "curr: -2 -> 1 (reset) -> -2; best = 1",
                cells: [
                  { label: "-2", highlight: "dim" },
                  { label: "1", highlight: "accent" },
                  { label: "-3", highlight: "dim" },
                  { label: "4" },
                  { label: "-1" },
                  { label: "2" },
                  { label: "1" }
                ]
              },
              {
                stepTitle: "i=3: arr[3]=4 > (-2 + 4)",
                statusNote: "Start fresh! curr = 4, best = 4",
                cells: [
                  { label: "-2", highlight: "dim" },
                  { label: "1", highlight: "dim" },
                  { label: "-3", highlight: "dim" },
                  { label: "4", highlight: "success" },
                  { label: "-1" },
                  { label: "2" },
                  { label: "1" }
                ]
              },
              {
                stepTitle: "i=4..6: extend [4, -1, 2, 1]",
                statusNote: "curr: 4 -> 3 -> 5 -> 6; best = 6",
                cells: [
                  { label: "-2", highlight: "dim" },
                  { label: "1", highlight: "dim" },
                  { label: "-3", highlight: "dim" },
                  { label: "4", highlight: "success" },
                  { label: "-1", highlight: "success" },
                  { label: "2", highlight: "success" },
                  { label: "1", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Local Choice (curr)", desc: "max(arr[i], curr + arr[i]) drops harmful negative prefixes." },
            { label: "Global Best (best)", desc: "Captures peak curr = 6 across subarray [4, -1, 2, 1]." }
          ],
          walkthroughSteps: [
            "Initialize curr = best = -2.",
            "At i=3 (val 4), curr + 4 = 2 < 4, so restart subarray at index 3 (curr = 4).",
            "Extend through -1, +2, +1 reaching peak curr = 6; final best = 6."
          ]
        },
        examples: [
          {
            title: "Kadane's Algorithm in C++ (Handles All-Negative)",
            description: "Computes max contiguous sum in O(n) time and O(1) space.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
#include <algorithm>
int maxSubArray(const std::vector<int>& nums) {
    int curr = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); ++i) {
        curr = std::max(nums[i], curr + nums[i]);
        best = std::max(best, curr);
    }
    return best;
}
int main() {
    std::cout << maxSubArray({-2, 1, -3, 4, -1, 2, 1, -5, 4}) << "\\n";
    std::cout << maxSubArray({-8, -3, -6}) << "\\n";
}`,
            output: `6
-3`
          },
          {
            title: "Kadane's Algorithm in Java",
            description: "Returns maximum subarray sum cleanly.",
            language: "java",
            code: `public class KadaneAlgo {
    static int maxSubArray(int[] nums) {
        int curr = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            curr = Math.max(nums[i], curr + nums[i]);
            best = Math.max(best, curr);
        }
        return best;
    }
    public static void main(String[] args) {
        int[] a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
        System.out.println("Max sum = " + maxSubArray(a));
    }
}`,
            output: `Max sum = 6`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1)",
          notes: "Optimal lower bound since every element must be inspected at least once."
        },
        prosCons: {
          advantages: [
            "Optimal O(n) time and O(1) space.",
            "Extends cleanly to circular max subarray (totalSum - minSubarray) and 2D max submatrix."
          ],
          disadvantages: [
            "Requires non-empty array if empty subarray isn't allowed; initialization bug is common."
          ],
          useCases: [
            "Maximum Subarray (LeetCode 53), Max Circular Subarray, and Best Time to Buy & Sell Stock."
          ]
        },
        examPoints: [
          "Never initialize `best = 0` when non-empty subarrays are required—an all-negative array like `[-5, -2]` must return `-2`, not `0`!",
          "Kadane's is 1D Dynamic Programming (`dp[i] = max(a[i], dp[i-1] + a[i])`), not pure greedy."
        ],
        relatedConceptIds: ["dsa-arr-prefix-sum", "dsa-arr-subarray-vs-subseq"],
        quickRevision: [
          {
            id: "qr-arr-kad-1",
            type: "Output-Based",
            question: "What does `maxSubArray({-10, -4, -7})` return if `curr = best = nums[0]`?",
            answer: "-4",
            explanation: "At i=1, curr = max(-4, -10 + -4) = -4, updating best from -10 to -4."
          },
          {
            id: "qr-arr-kad-2",
            type: "Conceptual",
            question: "When does Kadane's reset `curr` to start a new subarray at `nums[i]`?",
            answer: "Whenever `curr < 0` (equivalently `nums[i] > curr + nums[i]`).",
            explanation: "A negative running prefix strictly decreases the sum of any future extension."
          }
        ]
      },

      // 17. Two Pointer Technique
      {
        id: "dsa-arr-two-pointer",
        title: "Two Pointer Technique",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Array Algorithms & Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "The **Two Pointer Technique** uses two index cursors moving monotonically across an array—either from **opposite ends inward** (`left`, `right`) or in the **same direction** (`slow`, `fast`)—to prune redundant pairs and reduce $O(n^2)$ nested loops to **$O(n)$**.",
        whyItExists:
          "Checking all pairs `(i, j)` in brute force takes $O(n^2)$. When monotonic order (such as a sorted array) lets each comparison eliminate an entire row/column of candidate pairs, two pointers solve it in one linear pass.",
        howItWorks:
          "- **Opposite-Ends Pattern** (e.g., Sorted Two-Sum): Start `l = 0, r = n - 1`. If `a[l] + a[r] < target`, increment `l` (need larger sum); if `> target`, decrement `r`; else found!\n\n- **Same-Direction Read/Write Pattern** (e.g., Remove Duplicates In-Place): `slow` marks the next write position of unique values while `fast` scans every element forward.",
        keyDetails: [
          "**Sorted Precondition**: Opposite-end Two-Sum requires a sorted array; unsorted Two-Sum uses a HashMap instead.",
          "**Monotonic Progress**: `l` only increases and `r` only decreases—together they make at most $n$ moves ($O(n)$).",
          "**In-Place Partitioning**: Powers Dutch National Flag (3-way partition), Move Zeroes, and Container With Most Water."
        ],
        workedExample: {
          title: "Sorted Two-Sum for target = 16",
          scenario: "Given sorted `arr = [2, 5, 7, 11, 15]`, find two indices summing to `16`.",
          expectedOutcome:
            "`l=0, r=4` (`2+15=17 > 16` -> `r--`); `l=0, r=3` (`2+11=13 < 16` -> `l++`); `l=1, r=3` (`5+11=16`) -> return `(1, 3)`."
        },
        visual: {
          title: "Opposite-End Two Pointers on Sorted [2, 5, 7, 11, 15]",
          caption: "Each comparison eliminates either the smallest or largest remaining candidate in O(1).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 1: l=0 (2), r=4 (15)",
                statusNote: "2 + 15 = 17 > 16 -> decrement r",
                cells: [
                  { label: "2 [L]", highlight: "accent" },
                  { label: "5" },
                  { label: "7" },
                  { label: "11" },
                  { label: "15 [R]", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Step 2: l=0 (2), r=3 (11)",
                statusNote: "2 + 11 = 13 < 16 -> increment l",
                cells: [
                  { label: "2 [L]", highlight: "warn" },
                  { label: "5" },
                  { label: "7" },
                  { label: "11 [R]", highlight: "accent" },
                  { label: "15", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Step 3: l=1 (5), r=3 (11)",
                statusNote: "5 + 11 = 16 == target -> MATCH!",
                cells: [
                  { label: "2", highlight: "dim" },
                  { label: "5 [L]", highlight: "success" },
                  { label: "7" },
                  { label: "11 [R]", highlight: "success" },
                  { label: "15", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Left Pointer (L)", desc: "Moves strictly right when sum is too small." },
            { label: "Right Pointer (R)", desc: "Moves strictly left when sum is too large." }
          ],
          walkthroughSteps: [
            "Start L=0 (2) and R=4 (15); sum=17 > 16 so 15 cannot pair with anything >= 2 -> R--.",
            "Now L=0 (2) and R=3 (11); sum=13 < 16 so 2 cannot pair with anything <= 11 -> L++.",
            "Now L=1 (5) and R=3 (11); sum=16 == target -> return indices (1, 3)."
          ]
        },
        examples: [
          {
            title: "Sorted Two-Sum in C++",
            description: "Finds 0-based pair indices summing to `target` in O(n) time, O(1) space.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
#include <utility>
std::pair<int, int> twoSumSorted(const std::vector<int>& a, int target) {
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        int s = a[l] + a[r];
        if (s == target) return {l, r};
        if (s < target) ++l;
        else --r;
    }
    return {-1, -1};
}
int main() {
    auto p = twoSumSorted({2, 5, 7, 11, 15}, 16);
    std::cout << "(" << p.first << ", " << p.second << ")\\n";
}`,
            output: `(1, 3)`
          },
          {
            title: "In-Place Remove Duplicates (Slow/Fast Pointers) in Java",
            description: "Same-direction two pointers deduplicate a sorted array in O(n) time, O(1) space.",
            language: "java",
            code: `public class TwoPointersDemo {
    static int removeDuplicates(int[] nums) {
        if (nums.length == 0) return 0;
        int slow = 0;
        for (int fast = 1; fast < nums.length; fast++) {
            if (nums[fast] != nums[slow]) nums[++slow] = nums[fast];
        }
        return slow + 1;
    }
    public static void main(String[] args) {
        int[] a = {1, 1, 2, 2, 2, 3, 4, 4};
        int k = removeDuplicates(a);
        System.out.println("Unique count = " + k);
    }
}`,
            output: `Unique count = 4`
          }
        ],
        complexity: {
          timeBest: "O(1) if first pair matches",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1)",
          notes: "If array is unsorted and sorting O(n log n) is done first, total time is O(n log n)."
        },
        prosCons: {
          advantages: [
            "Eliminates O(n^2) nested loops down to O(n) with O(1) extra memory.",
            "Beats HashMap O(n) space on sorted inputs."
          ],
          disadvantages: [
            "Opposite-end pruning requires monotonic/sorted structure."
          ],
          useCases: [
            "Two Sum II, 3Sum, Container With Most Water, Palindrome check, and Removing Duplicates."
          ]
        },
        examPoints: [
          "Loop condition `while (l < r)` ensures we don't pair an element with itself (use `l <= r` only if self-pairing or palindrome center is intended).",
          "Total pointer advances across the entire loop never exceed `n`, proving O(n) complexity despite looking nested in variants like 3Sum (`O(n^2)`)."
        ],
        relatedConceptIds: ["dsa-arr-sliding-window", "dsa-arr-rotation", "dsa-ll-middle"],
        quickRevision: [
          {
            id: "qr-arr-tp-1",
            type: "Comparison",
            question: "Sorted Two-Sum vs Unsorted Two-Sum: which uses Two Pointers and which uses a Hash Map?",
            answer: "Sorted -> Two Pointers (O(n) time, O(1) space); Unsorted -> Hash Map (O(n) time, O(n) space).",
            explanation: "Sorting an unsorted array first takes O(n log n) and loses original indices unless paired."
          },
          {
            id: "qr-arr-tp-2",
            type: "Technical",
            question: "In the opposite-ends Two-Sum algorithm on sorted arrays, why is `l < r` used instead of `l <= r`?",
            answer: "Because a pair requires two distinct indices; `l == r` would add the same element twice.",
            explanation: "When l meets r without finding target, no valid pair exists."
          }
        ]
      },

      // 18. Sliding Window Technique
      {
        id: "dsa-arr-sliding-window",
        title: "Sliding Window Technique",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Array Algorithms & Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "The **Sliding Window Technique** maintains a contiguous subarray `[left .. right]` and incrementally updates window state (sum, frequency map, max) as `right` expands and `left` shrinks, solving contiguous subarray problems in **$O(n)$**.",
        whyItExists:
          "Recomputing sums or character counts from scratch for every contiguous window `[L..R]` repeats $O(k)$ or $O(n)$ work. Sliding incrementally adds the incoming element `arr[right]` and subtracts the outgoing element `arr[left]` in $O(1)$.",
        howItWorks:
          "- **Fixed-Size Window (length $k$)**: Expand `right` from `0` to `n - 1`; once `right >= k - 1`, record answer, then subtract `arr[right - k + 1]` before moving on.\n\n- **Variable-Size Window (e.g., shortest subarray with `sum >= S`, non-negative ints)**: Expand `right` to grow sum; while condition holds (`sum >= S`), record `minLen` and shrink `left++` subtracting `arr[left]`.",
        keyDetails: [
          "**Amortized O(n)**: Even though a `while` loop sits inside a `for` loop, `left` and `right` each advance at most `n` times total ($2n$ steps = $O(n)$).",
          "**Non-Negative Constraint (Variable Sum)**: Variable-size sum windows require non-negative numbers so shrinking `left` strictly decreases sum! (With negatives, use Prefix Sum + Monotonic Deque or HashMap.)",
          "**Window Length Formula**: Number of elements inside `[left .. right]` is always `right - left + 1`."
        ],
        workedExample: {
          title: "Maximum Sum Subarray of Fixed Size k = 3",
          scenario: "Find the maximum sum of any 3 consecutive elements in `arr = [2, 1, 5, 1, 3, 2]`.",
          expectedOutcome:
            "Windows: `[2,1,5]=8`, `[1,5,1]=7`, `[5,1,3]=9` (peak!), `[1,3,2]=6`. Maximum = `9`."
        },
        visual: {
          title: "Fixed Sliding Window (k = 3) on [2, 1, 5, 1, 3, 2]",
          caption: "Each slide adds one incoming right element and drops one outgoing left element in O(1).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Window [0..2]: sum = 8",
                statusNote: "best = 8",
                cells: [
                  { label: "2", highlight: "accent" },
                  { label: "1", highlight: "accent" },
                  { label: "5", highlight: "accent" },
                  { label: "1" },
                  { label: "3" },
                  { label: "2" }
                ]
              },
              {
                stepTitle: "Window [1..3]: -2 + 1 -> sum = 7",
                statusNote: "best = 8",
                cells: [
                  { label: "2", highlight: "dim" },
                  { label: "1", highlight: "accent" },
                  { label: "5", highlight: "accent" },
                  { label: "1", highlight: "accent" },
                  { label: "3" },
                  { label: "2" }
                ]
              },
              {
                stepTitle: "Window [2..4]: -1 + 3 -> sum = 9",
                statusNote: "best = 9 (new max!)",
                cells: [
                  { label: "2", highlight: "dim" },
                  { label: "1", highlight: "dim" },
                  { label: "5", highlight: "success" },
                  { label: "1", highlight: "success" },
                  { label: "3", highlight: "success" },
                  { label: "2" }
                ]
              },
              {
                stepTitle: "Window [3..5]: -5 + 2 -> sum = 6",
                statusNote: "final best = 9",
                cells: [
                  { label: "2", highlight: "dim" },
                  { label: "1", highlight: "dim" },
                  { label: "5", highlight: "dim" },
                  { label: "1", highlight: "accent" },
                  { label: "3", highlight: "accent" },
                  { label: "2", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Incoming Element", desc: "arr[right] added as window slides right." },
            { label: "Outgoing Element", desc: "arr[right - k] subtracted in O(1) without re-summing k items." }
          ],
          walkthroughSteps: [
            "Accumulate first k = 3 elements: 2 + 1 + 5 = 8.",
            "Slide right: drop 2, add 1 -> 7; drop 1, add 3 -> 9 (new best).",
            "Slide right once more: drop 5, add 2 -> 6; return best = 9."
          ]
        },
        examples: [
          {
            title: "Fixed & Variable Sliding Window in C++",
            description: "Computes max sum of size `k` and smallest subarray with `sum >= target`.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
#include <algorithm>
int maxWindowSum(const std::vector<int>& a, int k) {
    int win = 0, best = -1e9;
    for (int r = 0; r < (int)a.size(); ++r) {
        win += a[r];
        if (r >= k - 1) {
            best = std::max(best, win);
            win -= a[r - k + 1];
        }
    }
    return best;
}
int main() {
    std::cout << maxWindowSum({2, 1, 5, 1, 3, 2}, 3) << "\\n";
}`,
            output: `9`
          },
          {
            title: "Variable Sliding Window (Min Subarray >= Target) in Java",
            description: "Expands `right` and shrinks `left` while `sum >= target`.",
            language: "java",
            code: `public class SlidingWindowDemo {
    static int minSubArrayLen(int target, int[] nums) {
        int l = 0, sum = 0, best = Integer.MAX_VALUE;
        for (int r = 0; r < nums.length; r++) {
            sum += nums[r];
            while (sum >= target) {
                best = Math.min(best, r - l + 1);
                sum -= nums[l++];
            }
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }
    public static void main(String[] args) {
        System.out.println("Min len = " + minSubArrayLen(7, new int[]{2, 3, 1, 2, 4, 3}));
    }
}`,
            output: `Min len = 2`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1) for sums, O(k) or O(Σ) for frequency maps",
          notes: "Each element enters and leaves the window at most once."
        },
        prosCons: {
          advantages: [
            "Collapses O(n·k) or O(n²) contiguous subarray scans into O(n).",
            "Requires minimal extra state (sum integer or fixed 26/128 char array)."
          ],
          disadvantages: [
            "Variable-sum window breaks if negative numbers exist (shrinking may increase sum!)."
          ],
          useCases: [
            "Max sum of size k, Longest Substring Without Repeating Characters, Minimum Window Substring."
          ]
        },
        examPoints: [
          "Trap: Variable-size sum sliding window ONLY works when all numbers are non-negative. If negatives exist, use Prefix Sum + HashMap (exact sum) or Prefix Sum + Monotonic Deque (at-least sum).",
          "In a loop `for (r = 0..n-1)`, `l` and `r` never move backward, so total iterations of inner `while` across the entire run <= `n`."
        ],
        relatedConceptIds: ["dsa-arr-two-pointer", "dsa-arr-subarray-vs-subseq"],
        quickRevision: [
          {
            id: "qr-arr-sw-1",
            type: "Technical",
            question: "If a sliding window spans indices `l` through `r` inclusive, how many elements are inside the window?",
            answer: "r - l + 1",
            explanation: "For example, l = 2, r = 4 contains indices 2, 3, 4 -> 4 - 2 + 1 = 3 elements."
          },
          {
            id: "qr-arr-sw-2",
            type: "Scenario",
            question: "Why does the variable sliding window fail on `arr = [3, -2, 5]` when finding the longest subarray with sum <= 4?",
            answer: "Because of negative `-2`: shrinking `l` past `-2` INCREASES the sum instead of decreasing it, breaking monotonicity.",
            explanation: "Sliding window assumes expanding grows (or keeps monotone) and shrinking reduces the constraint metric."
          }
        ]
      },

      // 19. Subarray vs Subsequence
      {
        id: "dsa-arr-subarray-vs-subseq",
        title: "Subarray vs Subsequence",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Array Algorithms & Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Subarray** is a *contiguous* slice of an array (`arr[i..j]`), whereas a **Subsequence** preserves relative left-to-right order *without* requiring elements to be adjacent (obtained by deleting zero or more elements).",
        whyItExists:
          "Misreading 'subarray' as 'subsequence' (or vice versa) completely changes algorithm complexity and validity: contiguous subarrays use Kadane's/Sliding Window ($O(n)$), while subsequences use DP/Backtracking ($O(n^2)$ or $O(2^n)$).",
        howItWorks:
          "- **Subarray Count** ($n$ elements): Choose start $i$ and end $j \\ge i$ $\\implies \\frac{n(n+1)}{2}$ non-empty subarrays.\n\n- **Subsequence Count** ($n$ elements): Each element is independently either included or excluded $\\implies 2^n - 1$ non-empty subsequences ($2^n$ including empty).\n\n- **Containment**: Every subarray is a subsequence, and every subsequence is a subset (with order kept).",
        keyDetails: [
          "**Counts Explosion**: For $n = 20$, there are only $210$ subarrays, but $1,048,576$ subsequences!",
          "**Subarray Algorithms**: Sliding Window, Prefix Sum, Kadane's Algorithm.",
          "**Subsequence Algorithms**: Longest Increasing Subsequence (LIS), LCS, 0/1 Knapsack / Pick-Not-Pick recursion."
        ],
        workedExample: {
          title: "Subarrays vs Subsequences of [10, 20, 30]",
          scenario: "List all non-empty subarrays vs non-empty subsequences of `[10, 20, 30]` (`n = 3`).",
          expectedOutcome:
            "Subarrays (6): `[10], [20], [30], [10,20], [20,30], [10,20,30]`. Subsequences (7): all 6 subarrays PLUS `[10, 30]` (non-contiguous)."
        },
        visual: {
          title: "Contiguous Subarray vs Non-Contiguous Subsequence on [10, 20, 30, 40]",
          caption: "A subarray must be an unbroken slice; a subsequence may skip elements while preserving order.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Valid Subarray: [20, 30]",
                statusNote: "Contiguous slice indices 1..2 (also a subsequence)",
                cells: [
                  { label: "10", highlight: "dim" },
                  { label: "20", highlight: "success" },
                  { label: "30", highlight: "success" },
                  { label: "40", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Valid Subsequence ONLY: [10, 30, 40]",
                statusNote: "Skips 20 (NOT contiguous -> NOT a subarray)",
                cells: [
                  { label: "10", highlight: "accent" },
                  { label: "20", highlight: "dim" },
                  { label: "30", highlight: "accent" },
                  { label: "40", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Invalid for BOTH: [30, 10]",
                statusNote: "Violates original relative order (only a Subset)",
                cells: [
                  { label: "30", highlight: "warn" },
                  { label: "10", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Subarray", desc: "Contiguous + ordered (n(n+1)/2 non-empty)." },
            { label: "Subsequence", desc: "Ordered, gaps allowed (2^n - 1 non-empty)." },
            { label: "Subset", desc: "Unordered collection (order ignored)." }
          ],
          walkthroughSteps: [
            "Contiguous slice [20, 30] qualifies as both subarray and subsequence.",
            "Skipping 20 to form [10, 30, 40] is a valid subsequence, NOT a subarray.",
            "Reordering to [30, 10] breaks order, making it neither subarray nor subsequence."
          ]
        },
        comparisonTable: {
          title: "Subarray vs Subsequence vs Subset",
          headers: ["Property", "Subarray", "Subsequence", "Subset"],
          rows: [
            ["Contiguous required?", "Yes", "No", "No"],
            ["Relative order kept?", "Yes", "Yes", "No"],
            ["Total (inc. empty)", "n(n + 1)/2 + 1", "2^n", "2^n"],
            ["Typical Technique", "Sliding Window, Prefix Sum, Kadane", "DP (LIS/LCS), Backtracking", "Hashing, Bitmask, Backtracking"]
          ]
        },
        examples: [
          {
            title: "Enumerating All Subarrays (O(n²)) vs Subsequences (O(n·2ⁿ)) in C++",
            description: "Demonstrates nested slice loops vs bitmask pick/skip generation.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
int main() {
    std::vector<int> a = {10, 20, 30};
    int n = a.size();
    std::cout << "Subarrays (" << n*(n+1)/2 << "): ";
    for (int i = 0; i < n; ++i)
        for (int j = i; j < n; ++j) std::cout << "[" << i << ".." << j << "] ";
    std::cout << "\\nNon-empty Subsequences: " << ((1 << n) - 1) << "\\n";
}`,
            output: `Subarrays (6): [0..0] [0..1] [0..2] [1..1] [1..2] [2..2] 
Non-empty Subsequences: 7`
          },
          {
            title: "Generating All Subsequences via Bitmask in Java",
            description: "Uses bit `i` of `mask` in `1..(2^n - 1)` to decide pick/skip.",
            language: "java",
            code: `public class SubseqCount {
    public static void main(String[] args) {
        int[] a = {10, 20, 30};
        int n = a.length;
        for (int mask = 1; mask < (1 << n); mask++) {
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0) sb.append(a[i]).append(" ");
            }
            System.out.print(sb.toString().trim() + "] ");
        }
    }
}`,
            output: `[10] [20] [10 20] [30] [10 30] [20 30] [10 20 30] `
          }
        ],
        complexity: {
          timeBest: "O(n²) subarrays count, O(2ⁿ) subsequences count",
          timeAverage: "Enumerating subarrays: O(n²); subsequences: O(n·2ⁿ)",
          timeWorst: "O(n·2ⁿ)",
          space: "O(n) recursion stack",
          notes: "Many optimization problems avoid full enumeration via O(n) sliding window or O(n log n) DP."
        },
        prosCons: {
          advantages: [
            "Recognizing subarray vs subsequence immediately narrows down the right algorithm family."
          ],
          disadvantages: [
            "Confusing the two leads to wrong DP or invalid sliding-window logic."
          ],
          useCases: [
            "Subarray: Max Subarray Sum, Subarray Sum Equals K.",
            "Subsequence: Longest Increasing Subsequence (LIS), Longest Common Subsequence (LCS)."
          ]
        },
        examPoints: [
          "Exact count of non-empty subarrays of an array of length $n$ is $\\frac{n(n+1)}{2}$.",
          "Exact count of non-empty subsequences is $2^n - 1$ (assuming distinct elements or counting by index subsets)."
        ],
        relatedConceptIds: ["dsa-arr-kadane", "dsa-arr-sliding-window"],
        quickRevision: [
          {
            id: "qr-arr-sub-1",
            type: "Technical",
            question: "How many non-empty subarrays vs non-empty subsequences exist in an array of 4 distinct elements?",
            answer: "10 subarrays and 15 subsequences.",
            explanation: "Subarrays = 4×5/2 = 10; Subsequences = 2^4 - 1 = 15."
          },
          {
            id: "qr-arr-sub-2",
            type: "Comparison",
            question: "Is `[2, 9]` a subarray or subsequence of `[2, 5, 7, 9]`?",
            answer: "A subsequence only (not a subarray).",
            explanation: "2 and 9 are in order, but they are not contiguous in the original array."
          }
        ]
      },

      // 20. Array vs Linked List
      {
        id: "dsa-arr-vs-linked-list",
        title: "Array vs Linked List",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Array Algorithms & Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Array vs Linked List** contrasts **contiguous indexed storage** (arrays: $O(1)$ random access, high cache locality, $O(n)$ middle insert) against **pointer-linked heap nodes** (linked lists: $O(n)$ indexing, $O(1)$ splice given node pointer, zero resize copying).",
        whyItExists:
          "Choosing the wrong backing structure is one of the highest-impact performance mistakes in software engineering. Understanding memory layout, cache effects, and operation costs enables sound architectural decisions.",
        howItWorks:
          "- **Array**: One contiguous block (`B + i * w`). CPU prefetches 64-byte cache lines; resizing copies everything.\n\n- **Linked List**: Individually heap-allocated nodes (`[data | next]`). Inserting/deleting at head or a known node pointer just rewires 1–2 pointers without moving other elements.",
        keyDetails: [
          "**Cache Performance Gap**: Even for $O(n)$ sequential iteration, arrays routinely outperform linked lists by **5x–20x** due to L1/L2 cache misses on pointer chasing.",
          "**Memory Overhead**: A 4-byte `int` array uses 4 bytes/element; a 64-bit singly linked list node uses 4B int + 4B padding + 8B pointer = **16 bytes/element** (4x RAM!).",
          "**Binary Search**: Only efficient ($O(\\log n)$) on arrays; binary search on a linked list degrades to $O(n)$ because finding the midpoint takes $O(n)$ hops."
        ],
        workedExample: {
          title: "4-Integer Storage Footprint Comparison (64-bit JVM/C++)",
          scenario: "Store 4 `int` values `[10, 20, 30, 40]` in a contiguous array vs a singly linked list.",
          expectedOutcome:
            "Array occupies `16` contiguous bytes (`0x1000..0x100F`). Linked list allocates 4 separate heap nodes (`4 × 16 = 64` bytes + allocator headers) at scattered addresses."
        },
        visual: {
          title: "Contiguous Array vs Scattered Heap Linked List",
          caption: "Arrays pack values densely side-by-side; linked lists trade extra pointer bytes and cache locality for O(1) node splicing.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "arr",
                title: "Contiguous Array (16 bytes total)",
                subtitle: "0x1000 .. 0x100F (1 cache line)",
                items: ["[0]: 10 | [1]: 20 | [2]: 30 | [3]: 40", "O(1) random access; O(n) middle shift"],
                tone: "success"
              },
              {
                id: "ll",
                title: "Singly Linked List (4 separate heap allocations)",
                subtitle: "Scattered addresses: 0x4A10 -> 0x7F00 -> 0x2280 -> 0x91C0",
                items: ["[10 | 0x7F00] -> [20 | 0x2280] -> [30 | 0x91C0] -> [40 | null]", "O(n) index access; O(1) splice given node ptr"],
                tone: "accent"
              }
            ],
            links: [{ from: "arr", to: "ll", label: "Cache locality vs Pointer flexibility", bidirectional: true }]
          },
          components: [
            { label: "Contiguous Block", desc: "Zero pointer metadata; hardware prefetch friendly." },
            { label: "Heap-Linked Nodes", desc: "Each node stores next pointer(s), enabling O(1) head/node splice." }
          ],
          walkthroughSteps: [
            "Array places all 4 ints in one 16-byte contiguous span starting at 0x1000.",
            "Linked list scatters 4 nodes across heap addresses, storing a 64-bit pointer in every node.",
            "Pick Array by default; pick Linked List for O(1) head/tail/iterator splice (e.g., LRU cache)."
          ]
        },
        comparisonTable: {
          title: "Array (Dynamic) vs Singly Linked List",
          headers: ["Dimension", "Array / ArrayList / vector", "Singly Linked List"],
          rows: [
            ["Memory Layout", "Contiguous", "Non-contiguous heap nodes"],
            ["Random Access `get(i)`", "O(1)", "O(n)"],
            ["Insert / Delete at Head", "O(n) (shift)", "O(1)"],
            ["Insert at End", "O(1) amortized (or O(n) static)", "O(1) with tail, O(n) without"],
            ["Insert/Delete after known Node*", "O(n) (shift)", "O(1)"],
            ["Cache Locality", "Excellent", "Poor (pointer chasing)"],
            ["Memory Overhead / Node", "0 bytes (or slack)", "1 pointer (8B on 64-bit) + padding"]
          ]
        },
        examples: [
          {
            title: "Memory Footprint Contrast in C++",
            description: "Prints `sizeof` per element for raw `int` array vs `struct Node` on 64-bit.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; };
int main() {
    std::cout << "Array int size: " << sizeof(int) << " bytes\\n";
    std::cout << "Linked Node size: " << sizeof(Node) << " bytes\\n";
}`,
            output: `Array int size: 4 bytes
Linked Node size: 16 bytes`
          },
          {
            title: "ADT Usage in Java (ArrayList vs LinkedList)",
            description: "Both implement `List<Integer>` with radically different `get(i)` vs `addFirst` costs.",
            language: "java",
            code: `import java.util.*;
public class ArrayVsList {
    public static void main(String[] args) {
        List<Integer> arr = new ArrayList<>(List.of(10, 20, 30));
        LinkedList<Integer> ll = new LinkedList<>(List.of(10, 20, 30));
        arr.add(0, 5);   // O(n) shift
        ll.addFirst(5);  // O(1) pointer update
        System.out.println("Array: " + arr + ", get(2)=" + arr.get(2));
        System.out.println("List:  " + ll + ", get(2)=" + ll.get(2));
    }
}`,
            output: `Array: [5, 10, 20, 30], get(2)=20
List:  [5, 10, 20, 30], get(2)=20`
          }
        ],
        complexity: {
          timeBest: "Array O(1) index; List O(1) head/node splice",
          timeAverage: "Array faster in practice for traversal",
          timeWorst: "Array O(n) front insert; List O(n) index lookup",
          space: "Array: O(n); List: O(n) + pointer overhead",
          notes: "Prefer `std::vector` / `ArrayList` unless you specifically need O(1) splice with iterator stability."
        },
        prosCons: {
          advantages: [
            "Arrays dominate random access, binary search, sorting, and cache-bound workloads.",
            "Linked lists shine in O(1) LRU cache eviction (doubly linked list + hashmap) and pointer-stable queues."
          ],
          disadvantages: [
            "Linked lists cannot perform O(log n) Binary Search.",
            "Arrays require O(n) shifting for front/middle mutations."
          ],
          useCases: [
            "Arrays: default container, dynamic programming, heaps, hash buckets.",
            "Linked Lists: LRU/LFU caches, OS free lists, adjacency lists, undo chains."
          ]
        },
        examPoints: [
          "Inserting at an arbitrary *index `k`* in a linked list is STILL O(n) because walking to index `k - 1` takes O(k) steps! Only splicing given an already-held pointer is O(1).",
          "Binary search on a singly linked list takes O(n) time, not O(log n)."
        ],
        relatedConceptIds: ["dsa-arr-intro", "dsa-arr-dynamic", "dsa-ll-intro"],
        quickRevision: [
          {
            id: "qr-arr-vs-ll-1",
            type: "Comparison",
            question: "Why is Binary Search O(n) instead of O(log n) on a sorted Linked List?",
            answer: "Finding the middle node takes O(n) sequential pointer hops at each step.",
            explanation: "T(n) = T(n/2) + O(n) solves to O(n) by Master Theorem / geometric series."
          },
          {
            id: "qr-arr-vs-ll-2",
            type: "Conceptual",
            question: "What is the exact time complexity of inserting at index `k` in a singly linked list vs an array?",
            answer: "Both are O(n) worst-case!",
            explanation: "The array shifts (n - k) elements; the linked list traverses k pointers to reach the predecessor."
          }
        ]
      }
    ]
  }
];
