import { CoreCSSubject } from "@/types/core-cs";
import { dsaTopicsPart2 } from "./dsa-part2";

export const dsaSubject: CoreCSSubject = {
  id: "core-cs-dsa",
  slug: "dsa",
  title: "Data Structures & Algorithms (DSA)",
  shortTitle: "Data Structures",
  icon: "🧱",
  color: "#6366f1",
  gradient: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
  tagline: "Memory layouts, arrays/strings, lists, stacks, queues, hashing, trees, heaps, tries, graphs & range structures.",
  description:
    "Build a rock-solid command over how data is structured in RAM, analyzed with asymptotic bounds, and manipulated efficiently across linear structures, trees, heaps, tries, graphs, and range trees in Java, C, and C++.",
  examWeightage: "30% Programming Concepts (Java/C/C++) + 10% Algorithms for Problem Solving",
  topics: [
    {
      id: "dsa-complexity-foundations",
      title: "1. Foundations & Asymptotic Complexity",
      summary: "Abstract Data Types, physical memory models, and Big-O, Omega, and Theta complexity notation.",
      concepts: [
        {
          id: "dsa-intro-adt",
          title: "Introduction to Data Structures & Abstract Data Types (ADTs)",
          difficulty: "Beginner",
          estimatedReadMins: 6,
          syllabusTags: ["Programming Concepts (30%)"],
          definition:
            "A **Data Structure** is a concrete way of organizing, storing, and managing data in memory so operations behave predictably. An **Abstract Data Type (ADT)** is a behavioral contract specifying *what* operations exist without exposing *how* memory is represented internally.",
          whyItExists:
            "Different workloads need wildly different guarantees (LIFO undo stacks vs O(1) dictionary lookups). Separating logical interface from concrete memory allows swapping implementations safely.",
          howItWorks:
            "- **Logical Interface (ADT)**: Defines signatures (`push`, `pop`, `peek`) and invariants.\n\n- **Concrete Representation**: Maps data either onto **contiguous arrays** (`base + i * stride`, high cache locality) or **heap-linked pointer nodes**.\n\n- **Classification**: Linear (`Array`, `LinkedList`, `Stack`, `Queue`) vs Non-Linear (`Tree`, `Trie`, `Heap`, `Graph`).",
          keyDetails: [
            "**Contiguous vs Linked Trade-off**: Arrays win random indexing & CPU L1 cache prefetch; Linked nodes avoid resize copies and support O(1) splice with an existing node pointer.",
            "**Java Abstraction**: `List<Integer>` is the ADT interface; `ArrayList` and `LinkedList` are concrete backing structures."
          ],
          diagram: {
            title: "ADT Contract vs Concrete Memory Layouts",
            ascii: `ADT: List (get, insert, remove)
   ├── Contiguous Array [10 | 20 | 30 | 40]   (baseAddr + i * 4 bytes, cache-friendly)
   └── Linked Nodes     [10|•]->[20|•]->[30|∅] (heap pointers, O(1) splice with node ref)`,
            caption: "An identical ADT contract can back onto radically different RAM structures."
          },
          comparisonTable: {
            title: "Linear vs Non-Linear Data Structures",
            headers: ["Dimension", "Linear (Array, List, Stack, Queue)", "Non-Linear (Tree, Heap, Graph)"],
            rows: [
              ["Ordering", "Sequential; single predecessor & successor", "Hierarchical or networked multi-branch links"],
              ["Memory Layout", "Contiguous array or single-chain pointers", "Linked nodes or array-encoded implicit indices"],
              ["Traversal", "Single loop in one pass", "Recursive DFS / Queue-based BFS"]
            ]
          },
          examples: [
            {
              title: "Encapsulating a Stack ADT in C++",
              description: "Callers invoke `push()`/`pop()` cleanly without touching internal vector storage.",
              language: "cpp",
              code: `class StackADT {
    std::vector<int> data;
public:
    void push(int x) { data.push_back(x); }
    int pop() { int top = data.back(); data.pop_back(); return top; }
    bool empty() const { return data.empty(); }
};`,
              output: `Allows replacing vector with deque or linked list without breaking callers.`
            }
          ],
          prosCons: {
            advantages: ["Decouples algorithm logic from low-level storage mechanics"],
            disadvantages: ["Blindly using interface methods like `list.get(i)` hides O(n) vs O(1) performance differences"],
            useCases: ["Java Collections Framework, C++ STL containers, database storage engine interfaces"]
          },
          quickRevision: [
            {
              id: "qr-dsa-adt-1",
              type: "Conceptual",
              question: "Why does `list.get(i)` inside a loop run cleanly on `ArrayList` yet collapse to $O(n^2)$ on `LinkedList` despite sharing the `List` ADT?",
              answer: "`ArrayList` indexes contiguously in $O(1)$, whereas `LinkedList` walks $i$ heap pointers per call ($O(n)$ -> $O(n^2)$ total).",
              explanation: "ADTs hide *implementation*, not asymptotic physics."
            },
            {
              id: "qr-dsa-adt-2",
              type: "Comparison",
              question: "On a 64-bit JVM/C++ runtime, why does a `LinkedList<Integer>` use roughly 5–6× more RAM per integer than an `int[]` array?",
              answer: "Each linked node stores two 8-byte pointers (`prev`, `next`) plus object header/alignment padding alongside the payload, whereas `int[]` packs pure 4-byte integers contiguously.",
              explanation: "Pointer overhead dominates small scalar element types."
            },
            {
              id: "qr-dsa-adt-3",
              type: "Scenario",
              question: "Which ADT fits best for: (a) Browser Back-Forward history, (b) CPU Round-Robin ready queue, and (c) Network Packet Shortest-Hop BFS?",
              answer: "(a) Two **Stacks** (Back & Forward); (b) **Queue** / Circular Buffer; (c) **Queue** (for BFS) over **Graph**.",
              explanation: "Matching access-order invariants (`LIFO`, `FIFO`, relational edges) picks the right ADT cleanly."
            }
          ]
        },
        {
          id: "dsa-complexity-notations",
          title: "Time & Space Complexity: Big O, Omega (Ω) & Theta (Θ)",
          difficulty: "Beginner",
          estimatedReadMins: 8,
          syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
          definition:
            "**Asymptotic Analysis** classifies runtime and auxiliary memory growth as $n \\to \\infty$: **Big-O ($O$)** gives an upper bound, **Big-Omega ($\\Omega$)** gives a lower bound, and **Big-Theta ($\\Theta$)** gives a tight bound when upper and lower growth match.",
          whyItExists:
            "Hardware-independent growth curves tell us immediately whether a solution handles 10 million records smoothly or times out.",
          howItWorks:
            "- **Big-O ($\\le$)**: $0 \\le f(n) \\le c \\cdot g(n)$ for $n \\ge n_0$.\n\n- **Big-Omega ($\\ge$)**: $f(n) \\ge c \\cdot g(n)$.\n\n- **Big-Theta ($=$)**: Tight match ($O(g)$ AND $\\Omega(g)$).\n\n- **Amortized Time**: Occasional $O(n)$ resize spikes averaged over $n$ operations yield $O(1)$ amortized per push (`vector`, `ArrayList`).",
          keyDetails: [
            "**Growth Order**: $O(1) < O(\\log n) < O(\\sqrt{n}) < O(n) < O(n \\log n) < O(n^2) < O(2^n) < O(n!)$.",
            "**Recursive Space Trap**: Even without heap arrays, recursion uses $O(\\text{maxDepth})$ stack space!"
          ],
          comparisonTable: {
            title: "Competitive Constraint -> Safe Complexity Guide (~10^8 ops/sec)",
            headers: ["Input Bound (N)", "Max Acceptable Complexity", "Typical Algorithms"],
            rows: [
              ["N <= 20", "O(2^n) or O(N!)", "Backtracking, Bitmask DP"],
              ["N <= 1,000", "O(N^2)", "2D DP, Floyd-Warshall (N<=400)"],
              ["N <= 10^5", "O(N log N)", "Sorting, Heap, Binary Search, Segment Tree"],
              ["N <= 10^7", "O(N) or O(log N)", "Two Pointers, Hashing, Mathematical closed form"]
            ]
          },
          examples: [
            {
              title: "Loop Complexity Tracing in C",
              description: "Contrasting multiplicative nested loops vs shrinking geometric loops.",
              language: "c",
              code: `// Pattern A: O(n log n)
for (int i = 0; i < n; i++)
    for (int j = n; j > 1; j /= 2) { /* log2(n) per outer */ }

// Pattern B: Theta(n)! Total = n + n/2 + n/4 + ... < 2n
for (int i = n; i > 0; i /= 2)
    for (int j = 0; j < i; j++) { /* sum = 2n */ }`,
              output: `Always sum inner iterations rather than multiplying loop counts blindly.`
            }
          ],
          prosCons: {
            advantages: ["Hardware-agnostic scalability comparison across algorithms"],
            disadvantages: ["Drops constant factors and cache-locality effects important on small N"],
            useCases: ["Pre-coding constraint sizing, worst-case SLA & DoS analysis"]
          },
          quickRevision: [
            {
              id: "qr-dsa-comp-1",
              type: "Output-Based",
              question: "What is the tight complexity $\\Theta(?)$ of `for (i = 1; i*i <= n; i++) for (j = 1; j <= i; j++) sum++;`?",
              answer: "$\\Theta(n)$ (`1 + 2 + ... + sqrt(n) ≈ n/2`).",
              explanation: "Outer stops at $\\sqrt{n}$, inner triangular sum yields $\\Theta((\\sqrt{n})^2) = \\Theta(n)$."
            },
            {
              id: "qr-dsa-comp-2",
              type: "Conceptual",
              question: "True or False: Saying *'Binary Search runs in $O(n^2)$ time'* is mathematically valid.",
              answer: "**True (mathematically valid, though loose)!** Big-O only denotes an *upper* bound ($\\le$); $\\Theta(\\log n)$ is the tight bound.",
              explanation: "Do not confuse Big-O ($O$) with worst-case vs tight bound ($\\Theta$)."
            },
            {
              id: "qr-dsa-comp-3",
              type: "Technical",
              question: "What is the Space Complexity of computing `fib(n)` naively via `return fib(n-1) + fib(n-2);`?",
              answer: "Time = $O(2^n)$, **Auxiliary Space = $O(n)$** (NOT $O(2^n)$!).",
              explanation: "At any single instant, the active call stack only reaches max depth $n$ because finished left branches pop before right branches execute."
            }
          ]
        }
      ]
    },
    {
      id: "dsa-arrays-strings-topic",
      title: "2. Arrays & Strings",
      summary: "Contiguous memory indexing, row-major matrices, dynamic array resizing, and immutable vs mutable strings.",
      concepts: [
        {
          id: "dsa-arrays-strings",
          title: "Arrays, 2D Matrices & Dynamic Resizing",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          syllabusTags: ["Programming Concepts (30%)"],
          definition:
            "An **Array** places identical items sequentially in memory enabling $O(1)$ base + offset indexing. **Dynamic Arrays** (`std::vector`, `ArrayList`) double backing capacity upon overflow to maintain $O(1)$ amortized append.",
          whyItExists:
            "Sequential cache lines make contiguous scans vastly faster than heap pointer-chasing structures.",
          howItWorks:
            "- **Address Math**: `A[i]` sits at `Base + i * sizeof(T)`.\n\n- **2D Row-Major Layout (C/C++/Java)**: Iterating inner columns (`matrix[r][c]`) walks sequential memory cleanly; column-major access skips rows causing cache misses.",
          keyDetails: [
            "**Amortized Resize Proof**: Doubling capacity `1 -> 2 -> 4 -> ... -> N` performs $\\le 2N$ total copy writes across $N$ pushes = $O(1)$ amortized!",
            "**Front Insert Cost**: Shifting $N$ items takes $O(N)$."
          ],
          diagram: {
            title: "Contiguous Memory & Cache Line Alignment",
            ascii: `Index:   [  0  ][  1  ][  2  ][  3  ][  4  ]
Value:   [ 10  ][ 20  ][ 30  ][ 40  ][ 50  ]
Addr:    0x100   0x104   0x108   0x10C   0x110  (+4 bytes per int)`,
            caption: "Contiguous 64-byte cache line prefetches adjacent slots automatically."
          },
          complexity: {
            timeBest: "O(1) random access / tail append",
            timeAverage: "O(1) amortized append, O(n) mid insert",
            timeWorst: "O(n) resize copy or front shift",
            space: "O(n) contiguous",
            notes: "Doubling capacity ensures O(1) amortized tail push."
          },
          examples: [
            {
              title: "Pointer Arithmetic Array Reversal in C",
              description: "Using pointer offsets `*(arr + l)` directly on contiguous RAM.",
              language: "c",
              code: `void reverseArray(int *arr, int n) {
    int l = 0, r = n - 1;
    while (l < r) {
        int tmp = *(arr + l);
        *(arr + l) = *(arr + r);
        *(arr + r) = tmp;
        l++; r--;
    }
}`,
              output: `Reverses array in-place in O(n) time and O(1) extra space.`
            }
          ],
          prosCons: {
            advantages: ["True O(1) random lookup and peak L1 cache performance"],
            disadvantages: ["O(n) front/middle insertions due to shifting"],
            useCases: ["Lookup tables, matrices, dynamic buffers, DP tables"]
          },
          quickRevision: [
            {
              id: "qr-dsa-arr-1",
              type: "Output-Based",
              question: "What does `int a[4] = {10, 20, 30, 40}; int *p = a + 1; printf(\"%d %d\", p[2], *(p-1));` output?",
              answer: "**`40 10`** (`p` points to `a[1]`, so `p[2] = a[3] = 40` and `*(p-1) = a[0] = 10`).",
              explanation: "Pointer arithmetic scales automatically by `sizeof(int)`."
            },
            {
              id: "qr-dsa-arr-2",
              type: "Technical",
              question: "Why does summing a $10000 \\times 10000$ C `int` matrix **row-by-row** run several times faster than summing **column-by-column** despite executing identical addition counts?",
              answer: "C allocates 2D arrays in **row-major order** — row traversal reads contiguous elements already loaded inside 64-byte L1 cache lines, whereas column jumps (`+40 KB/step`) cause constant L1/L2 cache misses!",
              explanation: "CPU spatial locality dramatically outweighs raw instruction counts."
            },
            {
              id: "qr-dsa-arr-3",
              type: "Comparison",
              question: "If a dynamic array grows by adding **+10 slots** on each overflow instead of **doubling (×2)** capacity, what happens to amortized append complexity across $N$ insertions?",
              answer: "It degrades cleanly from $O(1)$ amortized to **$O(n)$ per append ($O(n^2)$ total)**!",
              explanation: "Fixed additive growth forces $10 + 20 + 30 + \\dots + n = \\Theta(n^2)$ total copies across $n$ pushes."
            }
          ]
        },
        {
          id: "dsa-strings-internals",
          title: "Strings, Null-Termination & Immutability Mechanics",
          difficulty: "Beginner",
          estimatedReadMins: 6,
          syllabusTags: ["Programming Concepts (30%)"],
          definition:
            "A **String** is an ordered sequence of characters — implemented as a mutable `char[]` ending with `'\\0'` in C, a dynamic mutable buffer (`std::string`) with Small String Optimization (SSO) in C++, or an **immutable** object (`java.lang.String`) pooled in Java.",
          whyItExists:
            "Understanding null terminators, UTF-8/UTF-16 byte width, and Java String immutability eliminates buffer overflows and hidden $O(n^2)$ concatenation loops.",
          howItWorks:
            "- **C `'\\0'` Rule**: `\"abc\"` takes **4 bytes**; omitting `'\\0'` causes `strlen()` to read wildly out-of-bounds.\n\n- **Java String Concatenation Trap**: `s += ch` inside an $N$-iteration loop creates $N$ new intermediate strings copying $1 + 2 + \\dots + N = O(n^2)$ chars! Use `StringBuilder` ($O(n)$ amortized!).\n\n- **String Pool & Interning**: Java literals share references inside the heap String Pool (`\"abc\" == \"abc\"` vs `new String(\"abc\")` — always compare with `.equals()`!).",
          keyDetails: [
            "**C++ SSO (Small String Optimization)**: Short strings ($\le 15\\text{–}22$ chars) live directly inside the `std::string` stack struct with ZERO heap `malloc`!"
          ],
          examples: [
            {
              title: "O(n^2) String vs O(n) StringBuilder in Java",
              description: "Avoiding quadratic character copying when building large strings.",
              language: "java",
              code: `String buildFast(int n) {
    StringBuilder sb = new StringBuilder(n); // pre-sized mutable buffer
    for (int i = 0; i < n; i++) sb.append('a');
    return sb.toString();
}`,
              output: `Executes in O(n) total time instead of O(n^2) with s += 'a'.`
            }
          ],
          prosCons: {
            advantages: ["Immutable strings are thread-safe, hash-cacheable (`hashCode` computed once), and safe as `HashMap` keys"],
            disadvantages: ["Repeated loop concatenation without `StringBuilder` kills GC & latency"],
            useCases: ["HTTP/JSON parsing, Map keys, safe multi-threaded configuration sharing"]
          },
          quickRevision: [
            {
              id: "qr-dsa-str-1",
              type: "Output-Based",
              question: "In C, what do `sizeof(\"Hi\")` vs `strlen(\"Hi\")` return?",
              answer: "`sizeof(\"Hi\") = 3` (includes `'\\0'`), `strlen(\"Hi\") = 2` (stops before `'\\0'`).",
              explanation: "Allocating `malloc(strlen(s))` without `+ 1` is a classic C off-by-one buffer overflow!"
            },
            {
              id: "qr-dsa-str-2",
              type: "Comparison",
              question: "Why does `String s = \"a\" + \"b\";` compile efficiently while `for (...) s += x;` triggers quadratic slowdown in Java?",
              answer: "Compile-time literal concatenation folds at javac build time, whereas runtime `s += x` inside loops allocates a brand new `String` and copies all previous characters on every iteration!",
              explanation: "Always use an explicit `StringBuilder` when building strings across loops."
            },
            {
              id: "qr-dsa-str-3",
              type: "Conceptual",
              question: "How many distinct **substrings** (contiguous) vs **subsequences** exist for string `\"abc\"` ($n = 3$)?",
              answer: "$3(4)/2 + 1 = 7$ substrings (including empty `\"\"`) vs $2^3 = 8$ subsequences (`\"ac\"` is a subsequence, NOT a substring!).",
              explanation: "Substrings require strict contiguity; subsequences only preserve relative order."
            }
          ]
        }
      ]
    },
    {
      id: "dsa-lists-stacks-queues",
      title: "3. Linked Lists, Stacks & Queues",
      summary: "Pointer-linked nodes, cycle detection, LIFO stacks, monotonic stacks, and circular FIFO queues.",
      concepts: [
        {
          id: "dsa-linked-lists",
          title: "Linked Lists: Singly, Doubly, Circular & Fast/Slow Pointers",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          syllabusTags: ["Programming Concepts (30%)"],
          definition:
            "A **Linked List** connects heap-allocated nodes sequentially via explicit pointers (`next`, and `prev` in Doubly Linked Lists), enabling $O(1)$ insertion/deletion at known node positions without contiguous shifting.",
          whyItExists:
            "Splicing elements cleanly in LRU caches or free-lists without copying whole arrays.",
          howItWorks:
            "- **Singly vs Doubly**: Doubly Linked Lists keep `prev`, allowing $O(1)$ removal given *only* a pointer to the target node.\n\n- **Floyd's Cycle Detection**: Fast (+2) and Slow (+1) meet iff a cycle exists; resetting one pointer to `head` and stepping both +1 locates the exact cycle start!",
          keyDetails: [
            "**Dummy Head Trick**: Eliminates special null-handling on empty lists or head deletions."
          ],
          diagram: {
            title: "Doubly Linked List O(1) Removal",
            ascii: `Before: [A] <--> [X] <--> [B]
Rewire: A.next = B  |  B.prev = A  -> free(X)`,
            caption: "Only two neighbor pointers mutate."
          },
          complexity: {
            timeBest: "O(1) splice with node ref",
            timeAverage: "O(n) search",
            timeWorst: "O(n) search",
            space: "O(n) data + pointers"
          },
          examples: [
            {
              title: "Floyd's Cycle Detection (Java)",
              description: "Detects cycle in O(n) time and O(1) extra RAM.",
              language: "java",
              code: `boolean hasCycle(Node head) {
    Node slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}`,
              output: `O(1) space cycle detector.`
            }
          ],
          prosCons: {
            advantages: ["O(1) head/tail/known-node splices without resizing pauses"],
            disadvantages: ["No O(1) random index access; poor CPU cache locality"],
            useCases: ["LRU Caches (`HashMap` + `DoublyLinkedList`), OS kernel lists, adjacency chains"]
          },
          quickRevision: [
            {
              id: "qr-dsa-ll-1",
              type: "Comparison",
              question: "Why MUST an $O(1)$ LRU Cache use a **Doubly** Linked List instead of a Singly Linked List?",
              answer: "Deleting/promoting a middle node requires mutating `node.prev.next`, which a Singly Linked List cannot locate in $O(1)$ without walking from head.",
              explanation: "HashMap stores the `Node*` giving O(1) access to both `prev` and `next`."
            },
            {
              id: "qr-dsa-ll-2",
              type: "Technical",
              question: "In Floyd's algorithm, after `slow` and `fast` collide inside a cycle, why does resetting `slow = head` and advancing both by `+1` guarantee meeting at the **cycle entry node**?",
              answer: "Algebraically $2(L + x) = L + x + kC \\implies L = kC - x$, so walking distance $L$ from `head` and from the meeting point enters the cycle entry simultaneously!",
              explanation: "Zero HashSet memory needed."
            },
            {
              id: "qr-dsa-ll-3",
              type: "Scenario",
              question: "You hold *only* a pointer to middle node `X` in a **Singly Linked List** (not head, and not tail). Can you delete `X` in $O(1)$?",
              answer: "Yes — copy `X.next.val` into `X.val`, then bypass `X.next = X.next.next`!",
              explanation: "Fails only when `X` is the very last tail node (`X.next == null`)."
            }
          ]
        },
        {
          id: "dsa-stacks-core",
          title: "Stacks: LIFO Semantics, Monotonic Stack & Expression Parsing",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          syllabusTags: ["Programming Concepts (30%)"],
          definition:
            "A **Stack** is a **LIFO (Last-In-First-Out)** structure permitting `push`, `pop`, and `peek` strictly at one top end in $O(1)$ time, backing function call frames and **Monotonic Stack** next-greater algorithms.",
          whyItExists:
            "Tracks nested scopes, balanced parentheses, DFS backtracking, and nearest greater/smaller boundaries in linear passes.",
          howItWorks:
            "- **Infix -> Postfix**: Operators sit on an operator stack obeying precedence, turning `(A+B)*C` into parenthesis-free `A B + C *`.\n\n- **Monotonic Stack**: Pops violated smaller/larger indices cleanly -> solves Next Greater Element & Largest Rectangle in Histogram in $O(n)$.",
          keyDetails: [
            "**Avoid `java.util.Stack`**: Prefer `ArrayDeque` (unsynchronized contiguous ring buffer, ~2–3× faster!)."
          ],
          complexity: {
            timeBest: "O(1) push/pop/peek",
            timeAverage: "O(1)",
            timeWorst: "O(1) amortized",
            space: "O(n)"
          },
          examples: [
            {
              title: "Next Greater Element via Monotonic Stack (Java)",
              description: "Finds next greater neighbor for every element in single O(n) pass.",
              language: "java",
              code: `int[] nextGreater(int[] nums) {
    int[] res = new int[nums.length];
    Arrays.fill(res, -1);
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < nums.length; i++) {
        while (!st.isEmpty() && nums[st.peek()] < nums[i]) res[st.pop()] = nums[i];
        st.push(i);
    }
    return res;
}`,
              output: `[2, 1, 5, 3] -> [5, 5, -1, -1].`
            }
          ],
          prosCons: {
            advantages: ["Strict O(1) push/pop and effortless nested context tracking"],
            disadvantages: ["No middle lookup without popping elements"],
            useCases: ["Call stacks, undo/redo buffers, expression evaluators, Monotonic Histogram Max Area"]
          },
          quickRevision: [
            {
              id: "qr-dsa-st-1",
              type: "Output-Based",
              question: "Evaluate the Postfix expression **`5 3 + 8 2 - *`** using a stack.",
              answer: "**`48`** (`(5 + 3) * (8 - 2) = 8 * 6 = 48`).",
              explanation: "Push operands; each operator pops top two (`secondOp op firstOp`) and pushes the result."
            },
            {
              id: "qr-dsa-st-2",
              type: "Conceptual",
              question: "How do you implement a **`MinStack`** supporting `push`, `pop`, `top`, AND `getMin()` in strict **$O(1)$** time?",
              answer: "Store `(value, minSoFar)` pairs on each stack frame (or maintain a parallel `minStack` pushing whenever `x <= minStack.peek()`).",
              explanation: "Each stack level remembers the historical minimum up to that depth."
            },
            {
              id: "qr-dsa-st-3",
              type: "Technical",
              question: "Why does `ArrayDeque` outperform legacy `java.util.Stack` in single-threaded Java code?",
              answer: "`java.util.Stack` extends `Vector`, locking every single `push`/`pop` with `synchronized` mutex overhead; `ArrayDeque` is lock-free and cache-friendly.",
              explanation: "Always choose `Deque<T> stack = new ArrayDeque<>()`."
            }
          ]
        },
        {
          id: "dsa-stacks-queues",
          title: "Queues, Circular Buffers & Monotonic Deques",
          difficulty: "Intermediate",
          estimatedReadMins: 7,
          syllabusTags: ["Programming Concepts (30%)", "Algorithms for Problem Solving (10%)"],
          definition:
            "A **Queue** enforces **FIFO (First-In-First-Out)** arrival order; a **Circular Queue** wraps array indices modulo capacity (`(idx + 1) % cap`) to avoid $O(n)$ shifts; a **Deque** allows $O(1)$ operations at both ends (`Sliding Window Max`).",
          whyItExists:
            "Powers BFS queues, OS task buffers, printer/network queues, and Sliding Window Maximum in linear time.",
          howItWorks:
            "- **Circular Ring Buffer**: `(tail + 1) % cap` wraps smoothly back to freed index `0`.\n\n- **Monotonic Decreasing Deque**: Maintains candidate window maxima in decreasing order; drops out-of-window front indices and smaller back elements -> yields $O(n)$ Sliding Window Max!",
          keyDetails: [
            "**Queue Using Two Stacks**: `inbox` receives pushes ($O(1)$); `outbox` reverses `inbox` lazily ONLY when empty -> gives **$O(1)$ amortized** dequeue!"
          ],
          diagram: {
            title: "Circular Queue Ring Wrap-Around",
            ascii: `Array [0..4]: [ 50 | __ | 20 | 30 | 40 ]
                     ^tail     ^head
Enqueue 60 -> slot[1] = 60, tail = (1 + 1) % 5 = 2`,
            caption: "Zero shifting overhead on dequeue."
          },
          complexity: {
            timeBest: "O(1) enqueue/dequeue",
            timeAverage: "O(1)",
            timeWorst: "O(1) amortized",
            space: "O(n)"
          },
          examples: [
            {
              title: "Fixed-Capacity Circular Queue in C",
              description: "Uses explicit `count` to cleanly separate empty (`0`) from full (`CAP`).",
              language: "c",
              code: `typedef struct { int data[8], head, tail, count; } RingQ;
bool push(RingQ *q, int x) {
    if (q->count == 8) return false;
    q->data[q->tail] = x;
    q->tail = (q->tail + 1) % 8;
    q->count++;
    return true;
}`,
              output: `True O(1) bounded FIFO buffer.`
            }
          ],
          prosCons: {
            advantages: ["O(1) FIFO ring operations with zero heap fragmentation"],
            disadvantages: ["Fixed ring buffers reject writes once full unless resized dynamically"],
            useCases: ["BFS traversal, producer-consumer queues, Sliding Window Maximum, LMAX Disruptor"]
          },
          quickRevision: [
            {
              id: "qr-dsa-sq-1",
              type: "Scenario",
              question: "Why does a circular array queue need an extra `size` field (or 1 wasted sentinel slot) instead of just checking `head == tail`?",
              answer: "Without `size`, filling the buffer completely causes `tail` to wrap back onto `head`, making `full` indistinguishable from `empty` (`head == tail`)!",
              explanation: "Tracking `size` (0..cap) keeps empty and full checks trivial."
            },
            {
              id: "qr-dsa-sq-2",
              type: "Technical",
              question: "When implementing a FIFO Queue using two Stacks (`in` and `out`), why is `dequeue()` **$O(1)$ amortized** even though reversing `in -> out` costs $O(n)$?",
              answer: "Each element is pushed to `in`, moved ONCE to `out`, and popped ONCE from `out` = 3 ops lifetime total / $N$ -> $O(1)$ amortized!",
              explanation: "Crucially, ONLY transfer `in -> out` when `out` is completely empty."
            },
            {
              id: "qr-dsa-sq-3",
              type: "Comparison",
              question: "How does a **Monotonic Deque** solve Sliding Window Maximum faster than a TreeMap/Heap of size $K$?",
              answer: "Heap/TreeMap takes $O(n \\log K)$, whereas Monotonic Deque inserts/evicts each index at most once in strict **$O(n)$** time!",
              explanation: "Smaller elements older than a new larger element can never win future windows."
            }
          ]
        }
      ]
    },
    {
      id: "dsa-hashing",
      title: "4. Hashing & Hash Tables",
      summary: "Hash functions, chaining vs open addressing, tombstones, and dynamic rehashing.",
      concepts: [
        {
          id: "dsa-hash-tables",
          title: "Hashing, Hash Functions & Collision Resolution",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Programming Concepts (30%)", "Algorithms for Problem Solving (10%)"],
          definition:
            "A **Hash Table** maps arbitrary keys to array bucket indices via a deterministic hash function $h(k) \\bmod M$ for expected **$O(1)$** lookup/insert/delete, resolving **collisions** via Separate Chaining or Open Addressing.",
          whyItExists:
            "Turns arbitrary string/tuple keys into constant-time dictionary jumps.",
          howItWorks:
            "- **Separate Chaining**: Buckets point to linked lists (or Red-Black trees above length 8 in Java 8 `HashMap`).\n\n- **Open Addressing**: Stores entries directly in the flat array, probing linearly (`+1`), quadratically, or via **Double Hashing**.\n\n- **Load Factor & Rehash**: Exceeding threshold (e.g., `0.75`) doubles table size and re-hashes live keys.",
          keyDetails: [
            "**Tombstone Rule**: Open-addressed deletions must mark slots `DELETED` so probing searches don't halt early!",
            "**Java Contract**: Equal objects (`a.equals(b)`) MUST return identical `hashCode()`."
          ],
          comparisonTable: {
            title: "Separate Chaining vs Open Addressing",
            headers: ["Aspect", "Separate Chaining", "Open Addressing"],
            rows: [
              ["Storage", "Array + Linked/Tree buckets", "Single contiguous flat array"],
              ["Cache Locality", "Lower on collisions", "High (contiguous probe steps)"],
              ["Deletion", "Simple unlink", "Needs Tombstones"]
            ]
          },
          examples: [
            {
              title: "O(n) Two-Sum via HashMap (Java)",
              description: "Trades O(n) hash space to eliminate nested loops.",
              language: "java",
              code: `int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) return new int[] { seen.get(need), i };
        seen.put(nums[i], i);
    }
    return new int[] {};
}`,
              output: `Single O(n) linear scan.`
            }
          ],
          prosCons: {
            advantages: ["Expected O(1) dictionary operations for arbitrary keys"],
            disadvantages: ["No ordering / range queries; O(n) single-operation stall during full resize"],
            useCases: ["Memoization, deduplication, frequency maps, DB Hash Joins"]
          },
          quickRevision: [
            {
              id: "qr-dsa-hash-1",
              type: "Scenario",
              question: "Why does clearing a deleted slot to `EMPTY` instead of `DELETED` corrupt Linear Probing lookups?",
              answer: "Searches terminate on `EMPTY`, breaking probe chains for later colliding keys.",
              explanation: "`DELETED` tells searches to keep probing past recycled slots."
            },
            {
              id: "qr-dsa-hash-2",
              type: "Technical",
              question: "In Java 8+, how does `HashMap` prevent an $O(n)$ Hash-Flooding attack when many keys hash to the exact same bucket?",
              answer: "Once a bucket exceeds `TREEIFY_THRESHOLD = 8` (and total table capacity $\\ge 64$), `HashMap` converts that bucket's linked list into a balanced **Red-Black Tree** — bounding worst-case lookup to **$O(\\log n)$**!",
              explanation: "Shrinks back to a linked list if bucket size drops below 6."
            },
            {
              id: "qr-dsa-hash-3",
              type: "Comparison",
              question: "Which collision resolution strategy handles Load Factor $\\alpha > 1.0$ cleanly without failing?",
              answer: "**Separate Chaining** (buckets simply extend linked chains; Open Addressing stalls completely at $\\alpha = 1.0$ because zero empty slots remain!).",
              explanation: "Open addressing typically rehashes around $\\alpha = 0.5\\text{–}0.7$."
            }
          ]
        }
      ]
    },
    ...dsaTopicsPart2
  ]
};
