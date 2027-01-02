import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_DSA_2: Record<string, McqUpgrade> = {
  "qr-dsa-stack-arr-1": {
    options: [
      "Linked lists require O(n) traversal to push at the head",
      "Contiguous arrays have better CPU cache locality and avoid per-push heap allocation overhead",
      "Array stacks never copy elements or resize under any implementation",
      "Arrays keep all stack elements permanently inside CPU registers",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-arr-2": {
    options: [
      "O(log n) amortized because capacity doubles on each resize",
      "O(n) amortized because copying takes linear time on resize",
      "Strict worst-case O(1) on every single push operation",
      "O(1) amortized (worst-case O(n) on the resize step itself)",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-stack-ll-1": {
    options: [
      "Popping at `tail` requires O(n) traversal to find the penultimate node, whereas popping at `head` is O(1)",
      "Inserting at `tail` is always O(n) even when a `tail` pointer is maintained",
      "Singly linked list nodes cannot be allocated near `tail` in heap memory",
      "`head` enforces LIFO order while `tail` automatically enforces FIFO order",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-stack-ll-2": {
    options: [
      "Dynamic array stack that doubles capacity when full",
      "Dynamic array stack that grows capacity by a fixed increment (+10)",
      "Linked-list-based stack (strict worst-case O(1) push)",
      "Sorted array stack using binary search on insertion",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-stack-ovf-1": {
    options: [
      "Call-stack overflow from 10^5 nested frames; replace recursion with an explicit iterative heap-allocated stack",
      "Heap exhaustion from tree nodes; switch from adjacency list to adjacency matrix",
      "Integer overflow in recursion depth tracking; switch `int` indices to `long`",
      "Excessive cache misses on skewed chains; convert DFS to mutual recursion",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-stack-ovf-2": {
    options: [
      "Calling `push()` when `top == N` (before bounds wrap around)",
      "Calling `pop()` when `top == -1`",
      "Calling `peek()` when `top == N - 1`",
      "Calling `push()` when `top == N - 1` (0-indexed array)",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-stack-und-1": {
    options: [
      "Only `pop()` when empty; `peek()` always returns a safe default value",
      "Both `pop()` and `peek()` (or `top()`) when invoked on an empty stack",
      "Only `push()` when the stack has reached capacity",
      "`isEmpty()`, `size()`, and `pop()` when the stack is empty",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-und-2": {
    options: [
      "At the 1st character (index 0, `'('`)",
      "At the 2nd character (index 1, the first `')'`)",
      "At the 3rd character (index 2, the second `')'`)",
      "No underflow occurs; the mismatch is detected only after scanning ends",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-stack-infix-1": {
    options: ["512", "64", "256", "36"],
    correctOptionIndex: 0,
  },
  "qr-dsa-stack-infix-2": {
    options: [
      "It reduces the total number of arithmetic operations required at runtime",
      "It converts all floating-point operations into integer instructions",
      "It eliminates parentheses and precedence lookahead, enabling linear stack-based evaluation",
      "It removes the need for both CPU registers and a runtime stack",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-stack-pre-1": {
    options: ["8", "3", "-3", "0"],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-pre-2": {
    options: [
      "`- A B * + C D`",
      "`A B - C D + *`",
      "`* + C D - A B`",
      "`* - A B + C D`",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-stack-post-1": {
    options: [
      "`A B C * + D -`",
      "`A B + C * D -`",
      "`A B + C D - *`",
      "`- * + A B C D`",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-post-2": {
    options: [
      "Operands are pushed and each operator executes on the top stack slots in one forward pass without precedence parsing",
      "Postfix bytecode cannot represent branches, loops, or method calls",
      "Postfix bytecode eliminates the operand stack entirely at runtime",
      "Infix bytecode requires two separate heaps to store intermediate values",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-stack-i2p-1": {
    options: [
      "`A B C - +` and `A B ^ C ^`",
      "`A B + C -` and `A B ^ C ^`",
      "`A B C - +` and `A B C ^ ^`",
      "`A B + C -` and `A B C ^ ^`",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-stack-i2p-2": {
    options: [
      "Both `(` and `)` are appended to the output after popping operators",
      "Operators above `(` are popped to output, then `(` is popped and discarded",
      "`(` stays on the stack until the entire expression finishes scanning",
      "Only the single top operator above `(` is popped, and `(` is written to output",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-peval-1": {
    options: ["6", "-1", "1", "2"],
    correctOptionIndex: 2,
  },
  "qr-dsa-stack-peval-2": {
    options: [
      "The right operand (`op2`) is popped first, and the left operand (`op1`) is popped second",
      "The left operand (`op1`) is popped first, and the right operand (`op2`) is popped second",
      "Pop order never matters because all postfix binary operators are commutative",
      "The operator is popped first, followed by the operands from left to right",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-stack-bp-1": {
    options: [
      "Multiple bracket types work with one O(1) counter per bracket type without a stack",
      "Even a single bracket type strictly requires an O(n) stack to catch `)(`",
      "A stack is needed only when bracket nesting depth exceeds 2",
      "A single bracket type (`()`) works with an O(1) counter; multiple types (`()[]{}`) require an O(n) stack",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-stack-bp-2": {
    options: [
      "`st.empty()` is true and `st.size()` is even",
      "`!st.empty()` (no underflow) and `st.top()` matches `c`",
      "`st.size() >= 2` and the bottom element matches `c`",
      "Only `st.top() == c` (no emptiness check needed)",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-mono-1": {
    options: [
      "The stack size is strictly capped at O(log n) elements at all times",
      "Binary search inside the `while` loop halves the stack on every step",
      "Each element is pushed once and popped at most once, bounding total inner-loop iterations to <= n",
      "The outer `for` loop executes only for strictly increasing values",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-stack-mono-2": {
    options: [
      "Indices let you look up values (`arr[idx]`), compute widths (`i - idx`), handle duplicates, and write to `ans[idx]`",
      "Raw values cannot be compared with `<` or `>` inside a stack",
      "Storing indices reduces space complexity from O(n) to O(1)",
      "Raw values prevent detecting monotonic ordering on sorted arrays",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-stack-nge-1": {
    options: [
      "`[8, -1, 3, 3, -1]`",
      "`[-1, 6, 8, 0, 1]`",
      "`[8, 8, 1, 3, -1]`",
      "`[8, -1, 1, 3, -1]`",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-stack-nge-2": {
    options: [
      "Monotonic increasing (bottom <= top)",
      "Monotonic decreasing (bottom >= top)",
      "Strictly alternating (zig-zag) order",
      "Min-heap partial order",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-pse-1": {
    options: [
      "`[-1, 1, 1, 1, 1, 1]`",
      "`[-1, 1, 6, 4, 10, 2]`",
      "`[-1, 1, 1, 4, 1, 2]`",
      "`[-1, 1, 1, 4, 2, 2]`",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-stack-pse-2": {
    options: [
      "An equal top element (`st.top() == arr[i]`) is not strictly smaller and must be popped to expose an earlier smaller value",
      "Using `>` causes an infinite loop whenever all elements are distinct",
      "Using `>=` guarantees the stack is empty after the loop finishes",
      "Using `>` ignores negative numbers during stack comparisons",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-queue-intro-1": {
    options: [
      "A Stack inserts at `FRONT` and deletes at `REAR`, while a Queue uses only `TOP`",
      "A Queue inserts at `FRONT` and deletes at `REAR`, while a Stack inserts at `REAR` and deletes at `FRONT`",
      "A Stack inserts and deletes at one end (`TOP`), whereas a Queue inserts at `REAR` and deletes at `FRONT`",
      "Both insert and delete exclusively at `REAR`, differing only in storage layout",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-queue-intro-2": {
    options: [
      "`poll()` throws `NoSuchElementException`, whereas `remove()` returns `null`",
      "`poll()` returns `null`, whereas `remove()` throws `NoSuchElementException`",
      "`poll()` blocks until an element arrives, whereas `remove()` returns `false`",
      "Both throw `EmptyStackException`, differing only in thread safety",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-queue-fifo-1": {
    options: [
      "14 (Catalan number C_4)",
      "24 (4!)",
      "4",
      "1 (only `1, 2, 3, 4`)",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-queue-fifo-2": {
    options: [
      "A LIFO Stack (or recursion call stack)",
      "A second FIFO Queue using a single pass",
      "A Min-Heap keyed by element value",
      "A Hash Set storing the dequeued elements",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-queue-enq-1": {
    options: [
      "Keep `front = -1` and increment only `rear` to `0`",
      "Set both `front = 0` and `rear = 0`",
      "Set `front = 0` and leave `rear = -1`",
      "Set `front = 1` and `rear = 0` to reserve slot `0`",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-queue-enq-2": {
    options: [
      "`front = 0`, `rear = 3`",
      "`front = -1`, `rear = 2`",
      "`front = 0`, `rear = 2`",
      "`front = 1`, `rear = 3`",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-queue-deq-1": {
    options: [
      "`ArrayList.remove(0)` shifts all n-1 remaining elements left, whereas a circular queue just advances `front`",
      "`ArrayList.remove(0)` reallocates a brand-new half-sized array on every call",
      "Circular array queues use a doubly linked list internally",
      "`ArrayList` performs a linear scan from the end to locate index `0`",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-queue-deq-2": {
    options: [
      "A memory leak occurs because `front` stays permanently reachable",
      "The queue enters circular mode and loops infinitely on the next `dequeue()`",
      "Only `size()` becomes stale; subsequent `enqueue()` calls still behave correctly",
      "`rear` becomes a dangling pointer to freed memory, corrupting the next `enqueue()`",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-queue-fr-1": {
    options: ["4", "5", "6", "3"],
    correctOptionIndex: 1,
  },
  "qr-dsa-queue-fr-2": {
    options: [
      "Always empty regardless of the shared index value",
      "Always full because `front` and `rear` have collided",
      "Empty if both are `-1`, or exactly 1 element if both are >= 0",
      "Exactly 2 elements remaining (one at `front` and one at `rear`)",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-queue-arr-1": {
    options: [
      "`rear == cap - 1` despite freed slots before `front`; shifting turns `dequeue()` into O(n), whereas modulo fixes it in O(1)",
      "`front == rear == -1` after clearing; shifting causes a null-pointer dereference",
      "Integer overflow in `front + rear`; shifting works only for linked-list queues",
      "Heap exhaustion before capacity is hit; shifting doubles memory consumption",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-queue-arr-2": {
    options: [
      "It guarantees strict worst-case O(1) insertion with zero resizing ever",
      "It is synchronized by default for multi-threaded producers and consumers",
      "It allows `null` elements and provides O(log n) binary search",
      "It uses a contiguous circular array with high cache locality and no per-node allocations or link pointers",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-queue-ll-1": {
    options: [
      "`rear->prev` points to `front`, enabling O(1) deletion at the head",
      "`rear->next` points directly to `front`, allowing O(1) enqueue after `rear` and O(1) dequeue of `rear->next`",
      "A single `front` pointer suffices because `front->next` gives the tail in O(1)",
      "Circular lists keep keys sorted so both ends are found via binary search",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-queue-ll-2": {
    options: [
      "Inserting at `head` (`rear`) requires O(n) pointer shifting",
      "Singly linked lists forbid using `head` for enqueue operations",
      "Deleting from `tail` (`front`) requires traversing n-1 nodes to update the previous node's `next` pointer (O(n))",
      "Heap fragmentation prevents allocating nodes at `head` during `enqueue()`",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-queue-circ-1": {
    options: [
      "4 (at indices 4, 5, 0, 1)",
      "3 (at indices 4, 5, 0)",
      "2 (`4 - 1 - 1`)",
      "5 (off-by-one wrap miscount)",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-queue-circ-2": {
    options: [
      "`(idx - 1) % N` overflows `int` when `idx` equals `0`",
      "In C++ and Java, `%` preserves the dividend's sign (e.g., `-1 % 6 == -1`), giving a negative index",
      "C++ and Java reject negative operands to `%` at compile time",
      "Adding `N` rounds `idx` to a power of two for bitwise masking",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-queue-pq-1": {
    options: [
      "C++ defaults to a Min-Heap; Java defaults to a Max-Heap",
      "Both C++ and Java default to a Min-Heap",
      "Both C++ and Java default to a Max-Heap",
      "C++ defaults to a Max-Heap; Java defaults to a Min-Heap",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-queue-pq-2": {
    options: [
      "Binary Heap supports O(1) arbitrary-element search, unlike a Sorted Array",
      "Sorted Array takes O(n) time just to peek the minimum or maximum element",
      "Binary Heap keeps both `insert` and `extract` at O(log n), whereas a Sorted Array pays O(n) shifting on `insert`",
      "Binary Heap keeps the array fully sorted for O(1) in-order traversal",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-queue-ird-1": {
    options: [
      "No — `3, 1, 2` cannot be generated by any deque variant",
      "No — after outputting `3`, `2` must appear before `1` since `deleteFront()` is disabled",
      "Only if `insertFront()` is used to place `1` ahead of `2`",
      "Yes — insert 1, 2, 3 at rear, then `deleteRear()` (3), `deleteFront()` (1), `deleteFront()` (2)",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-queue-ird-2": {
    options: [
      "`deleteRear()` (deletion at `REAR`)",
      "`insertRear()` (insertion at `REAR`)",
      "`insertFront()` (insertion at `FRONT`)",
      "`deleteFront()` (deletion at `FRONT`)",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-queue-ord-1": {
    options: [
      "`deleteRear()` (deletion at `REAR`)",
      "`insertFront()` (insertion at `FRONT`)",
      "`deleteFront()` (deletion at `FRONT`)",
      "`insertRear()` (insertion at `REAR`)",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-queue-ord-2": {
    options: [
      "Input-Restricted Deque (inserts only at `REAR`, deletes at both ends)",
      "Output-Restricted Deque (deletes only at `FRONT`, inserts at both ends)",
      "Standard FIFO Queue",
      "Binary Min-Heap Priority Queue",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-queue-ovf-1": {
    options: [
      "Linear: `size == N`; Circular: `front == rear` always signals overflow",
      "Linear: `front == N - 1`; Circular: `rear == 0`",
      "Both overflow strictly when `rear == N - 1`",
      "Linear: `rear == N - 1` (even if `0..front-1` are free); Circular: `size == N` (all N slots occupied)",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-queue-ovf-2": {
    options: [
      "Reliably throws `std::out_of_range`",
      "Returns a default-constructed value (e.g., `0` for `int`)",
      "Undefined behavior (crash or garbage read) because `std::queue` does not check for underflow",
      "Returns `nullptr` for all template element types",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-queue-app-1": {
    options: [
      "To prevent multiple parents from pushing duplicate copies of `v` into the queue, bloating memory and time",
      "Marking at dequeue time yields wrong shortest-path distances in unweighted graphs",
      "Marking at dequeue time turns BFS into DFS",
      "Queues reject duplicate vertices only when `visited[v]` is set after `pop()`",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-queue-app-2": {
    options: [
      "Shortest Job First (SJF) scheduling",
      "Round-Robin (RR) CPU scheduling",
      "Highest Response Ratio Next (HRRN) scheduling",
      "Non-preemptive Static Priority scheduling",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-term-1": {
    options: ["19", "17", "20", "18"],
    correctOptionIndex: 3,
  },
  "qr-tree-term-2": {
    options: [
      "A forest may contain cycles as long as each component has a designated root",
      "A tree is always directed, whereas a forest is always undirected",
      "A forest is an acyclic graph (possibly disconnected) of one or more trees; a tree is a connected forest",
      "A forest must contain at least two cycles linking its component trees",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-rel-1": {
    options: [
      "No — two parents create two distinct paths from the root, forming a cycle (DAG, not a tree)",
      "Yes — internal nodes may have two parents if no edge points back to the root",
      "Yes — only leaf nodes are restricted to a single parent",
      "Yes — in binary trees, every non-root node has two parents",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-rel-2": {
    options: [
      "Yes — any two nodes sharing the same depth are siblings",
      "No — they are cousins (same depth/level, different parents)",
      "Yes — because they share grandparent `10`",
      "No — they are ancestor and descendant",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-deg-1": {
    options: ["7", "9", "4", "8"],
    correctOptionIndex: 3,
  },
  "qr-tree-deg-2": {
    options: [
      "1",
      "3",
      "2 (zero, one, or two children)",
      "Unlimited (depends on tree height)",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-hd-1": {
    options: ["3", "4", "2", "7"],
    correctOptionIndex: 0,
  },
  "qr-tree-hd-2": {
    options: [
      "Node `20` must belong to a separate disconnected component",
      "Only nodes on the longest root-to-leaf path satisfy `depth(u) + height(u) == height(root)`",
      "`depth(u) + height(u)` always equals `height(root) - 2` for left children",
      "Height is defined from the root down to `u` rather than from `u` to its deepest leaf",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-bin-1": {
    options: ["25", "24", "50", "26"],
    correctOptionIndex: 3,
  },
  "qr-tree-bin-2": {
    options: ["6", "3", "5", "4"],
    correctOptionIndex: 2,
  },
  "qr-tree-full-1": {
    options: ["29", "30", "31", "28"],
    correctOptionIndex: 0,
  },
  "qr-tree-full-2": {
    options: [
      "No — a full binary tree of height 4 must have `2^(h+1) - 1 = 31` nodes",
      "Yes — attach 2 children at each of the 4 levels along one spine (`2h + 1 = 9` nodes)",
      "No — every full binary tree has an even number of nodes",
      "Yes — provided one internal node is allowed to have only 1 child",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-comp-1": {
    options: [
      "No — every complete binary tree always has an odd node count",
      "No — every level must be full, forcing `2^k - 1` nodes",
      "Only when the tree contains just the root node",
      "Yes — e.g., 2, 4, or 6 nodes (whereas a Full Binary Tree always has an odd count)",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-comp-2": {
    options: [
      "Indices `6` through `10`",
      "Indices `4` through `10`",
      "Indices `5` through `10`",
      "Indices `5` through `11`",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-perf-1": {
    options: [
      "`h = 6`, `N = 127`",
      "`h = 6`, `N = 128`",
      "`h = 7`, `N = 127`",
      "`h = 5`, `N = 63`",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-perf-2": {
    options: [
      "Full only, not Complete, because all leaves sit at the same depth",
      "Yes — every internal node has 2 children (Full) and all levels are packed with zero gaps (Complete)",
      "Complete only, not Full, because leaves have zero children",
      "Neither Full nor Complete unless the node count is even",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-bal-1": {
    options: [
      "Yes — only the root's balance factor determines height-balance",
      "Yes — `h(R) = -1` is ignored when computing `B`'s balance factor",
      "Cannot be determined without knowing whether keys satisfy BST order",
      "No — every single node (including `B`), not just the root, must satisfy `|h_L - h_R| <= 1`",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-bal-2": {
    options: [
      "O(N)",
      "O(N log N) worst case",
      "O(N^2) worst case (skewed tree)",
      "O(log N)",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-skew-1": {
    options: [
      "It becomes right-skewed of height 99,999, giving O(N) lookups and risking a `StackOverflowError`",
      "It stays balanced at height ~17 with O(log N) lookups",
      "Inorder traversal prints the timestamps in descending order",
      "Inserting sorted keys triggers an automatic O(N log N) rebalancing pass",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-skew-2": {
    options: [
      "Min height = 3; Max height = 15",
      "Min height = 4; Max height = 15",
      "Min height = 4; Max height = 16",
      "Min height = 5; Max height = 16",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-rep-1": {
    options: [
      "Parent-index lookup degrades from O(1) to O(N) in skewed arrays",
      "Array indexing fails completely for any tree deeper than 16 levels",
      "Skewed arrays duplicate every leaf node once per ancestor",
      "Depth 19 maps to index `2^20 - 2` (~1,048,574), wasting over 1 million empty slots for 20 nodes",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-rep-2": {
    options: [
      "`left` = `nextSibling`, `right` = `firstChild`",
      "`left` = `parent`, `right` = `firstChild`",
      "`left` = `firstChild`, `right` = `nextSibling`",
      "`left` = `lastChild`, `right` = `prevSibling`",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-arr-1": {
    options: [
      "Parent = 6, Right child = 27",
      "Parent = 6, Right child = 28",
      "Parent = 7, Right child = 27",
      "Parent = 6, Right child = 26",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-arr-2": {
    options: ["5", "4", "3", "6"],
    correctOptionIndex: 1,
  },
  "qr-tree-lnk-1": {
    options: [
      "Preorder (`Root -> Left -> Right`)",
      "Inorder (`Left -> Root -> Right`)",
      "Morris Inorder traversal",
      "Postorder (`Left -> Right -> Root`)",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-lnk-2": {
    options: [
      "Linked representation gives O(1) random access by depth, unlike arrays",
      "Array representation cannot hold more than 32 nodes in C++",
      "Linked representation allocates 50 nodes, whereas Array representation needs ~2^50 indices",
      "Linked representation automatically balances the tree to height 6",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-pre-1": {
    options: [
      "Because a Stack is LIFO — pushing `right` first ensures `left` sits on top and is popped before `right`",
      "Because Preorder visits `right` before `left`, so `left` must sit deeper",
      "Because pushing `left` first throws a null dereference when `right` is absent",
      "Because the stack automatically reverses the output order at the end",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-pre-2": {
    options: [
      "Yes — Preorder and Postorder uniquely determine every binary tree",
      "No — for single-child nodes it cannot distinguish a left child from a right child (unless the tree is Full)",
      "Only when the tree contains negative keys in BST order",
      "No — even adding Inorder cannot uniquely reconstruct a binary tree",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-in-1": {
    options: [
      "Root = `D`; Left subtree = `{B, E}`",
      "Root = `C`; Left subtree = `{A, B, D, E}`",
      "Root = `A`; Left subtree = `{B, D}`",
      "Root = `A`; Left subtree = `{D, B, E}`",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-in-2": {
    options: [
      "It copies all node values into a global static array before traversing",
      "It permanently converts the binary tree into a doubly linked list",
      "It sets the inorder predecessor's `right` pointer to `cur` as a temporary thread, removing it on revisit",
      "It overwrites each node's `left` pointer to point to its inorder successor",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-post-1": {
    options: [
      "Postorder (`Left -> Right -> Root`)",
      "Preorder (`Root -> Left -> Right`)",
      "Inorder (`Left -> Root -> Right`)",
      "Level-Order (BFS top-to-bottom)",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-post-2": {
    options: [
      "It places every operator before all operands for left-to-right folding",
      "Each binary operator immediately follows its two operands (RPN), so precedence is encoded by position",
      "Expression trees disallow mixing operators of different precedence",
      "Postorder evaluates operators alphabetically regardless of depth",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-lvl-1": {
    options: [
      "BFS queue (~10 nodes, O(log N)) uses less memory than Recursive DFS (~512 frames, O(N))",
      "Both use the same O(N) peak extra memory on a perfect binary tree",
      "Both use O(1) extra memory because the nodes are already linked",
      "Recursive DFS uses O(log N) = 10 stack frames, whereas the BFS queue holds up to 512 nodes (O(N))",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-lvl-2": {
    options: [
      "Without caching `sz`, `q.pop()` would dequeue newly pushed children from the front",
      "Caching `sz` bounds peak queue memory to O(log N)",
      "Before level `d` starts, the queue holds only level-`d` nodes; newly pushed level-`(d + 1)` children sit behind those `sz` items",
      "`q.size()` becomes undefined once elements are appended during traversal",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-bst-1": {
    options: [
      "Inorder (`Left -> Root -> Right`)",
      "Preorder (`Root -> Left -> Right`)",
      "Postorder (`Left -> Right -> Root`)",
      "Level-Order (BFS)",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-bst-2": {
    options: [
      "Step into `x.right`, then follow `left` pointers as far as possible",
      "Step into `x.left`, then follow `right` pointers as far as possible",
      "Step into `x.left`, then follow `left` pointers as far as possible",
      "Return `x.parent` immediately without inspecting `x.left`",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-ins-1": {
    options: ["O(N log N)", "O(N)", "O(log N)", "O(N^2)"],
    correctOptionIndex: 3,
  },
  "qr-tree-ins-2": {
    options: [
      "No — every permutation of the same keys produces an identical BST shape",
      "No — only the root changes while subtrees stay isomorphic",
      "Yes — `[20, 30, 50]` forms a right-skewed chain, whereas `[50, 30, 20]` forms a left-skewed chain",
      "Yes — `[20, 30, 50]` is balanced, whereas `[50, 30, 20]` is right-skewed",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-srch-1": {
    options: [
      "Yes — every probe stays strictly inside the narrowing `(lo, hi)` bounds toward `50`",
      "No — turning left at `90` forbids visiting `85` afterwards",
      "No — valid BST probe sequences must be strictly monotonic",
      "No — `30` cannot follow `85` after turning right at `20`",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-srch-2": {
    options: [
      "Yes — `95` is valid because `95 > 20`",
      "No — after turning left at `90`, all future keys must be `< 90`, so `95` is impossible",
      "No — `20` violates the lower bound set by `10`",
      "Yes — BST probe sequences may temporarily exceed an earlier ancestor",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-del-1": {
    options: [
      "It is always a leaf node with both `left` and `right` equal to `null`",
      "Its `right` pointer is guaranteed to be `null` because it is the maximum key",
      "Deletion rotates the successor down to a leaf before unlinking it",
      "It is the leftmost node in `target.right`, so its `left` pointer is guaranteed to be `null`",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-del-2": {
    options: ["`70`", "`null` (empty tree)", "`30`", "`40`"],
    correctOptionIndex: 2,
  },
  "qr-tree-val-1": {
    options: [
      "It falsely returns `true`, missing that `12 > 10` inside `10`'s left subtree",
      "It correctly returns `false` when checking node `5`",
      "It correctly returns `false` when checking root `10`",
      "It causes a null-pointer dereference on `5->left`",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-val-2": {
    options: [
      "`2147483647` overflows a signed 32-bit `int` and wraps to `INT_MIN`",
      "Recursion exceeds stack depth whenever `max == INT_MAX`",
      "A single-node tree is not a valid BST by definition",
      "Strict check `node->val >= max` evaluates `2147483647 >= INT_MAX` and returns `false`",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-queue-deque-1": {
    options: [
      "Store vertices in a Deque: push relaxed weight-0 edges to `front` and weight-1 edges to `back`",
      "Store vertices in a Deque: push relaxed weight-0 edges to `back` and weight-1 edges to `front`",
      "Use a Stack for weight-0 edges and a Min-Heap for weight-1 edges",
      "Skip weight-0 edges during BFS and relax them in a separate O(V^2) pass",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-queue-deque-2": {
    options: [
      "It needs `push_front()` to insert every incoming array element at the front",
      "It needs `pop_back()` to evict smaller candidates and `pop_front()` to expire out-of-window indices",
      "A Stack cannot store array indices alongside value comparisons",
      "A Deque supports O(log k) binary search directly on the current window maximum",
    ],
    correctOptionIndex: 1,
  },
};
