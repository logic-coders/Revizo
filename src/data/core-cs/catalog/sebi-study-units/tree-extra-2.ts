import type { CoreCSSubConceptUnit } from "@/types/core-cs";

export const TREE_EXTRA_2_UNITS: Record<string, CoreCSSubConceptUnit[]> = {
  "dsa-tree-representation": [
    {
      id: "su-t2a-1",
      title: "Array vs Linked vs First-Child-Next-Sibling (FCNS)",
      summary: [
        "- **Sequential (Array) representation**: stores level-order nodes in contiguous memory using index arithmetic (`2i+1`, `2i+2`), ideal for **complete/heap** trees.",
        "- **Linked representation**: each node holds `val` plus `left` and `right` pointers, supporting arbitrary shapes with zero wasted slots for missing subtrees.",
        "- **First-Child-Next-Sibling (FCNS)**: represents general `k`-ary trees using a fixed 2-pointer binary node (`firstChild`, `nextSibling`), avoiding variable-length child arrays.",
      ].join("\n"),
      keyTrap: "Choosing an array for a sparse or skewed binary tree wastes exponential memory (`2^n - 1` slots for `n` nodes), whereas linked nodes pay only `O(n)`.",
      mcq: {
        id: "su-t2a-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which tree representation is best suited when implementing a **binary min-heap** with `n` elements and frequent parent-child swaps?",
        options: [
          "Contiguous array representation",
          "Doubly linked node with parent pointer",
          "First-Child-Next-Sibling representation",
          "Adjacency list of child pointers",
        ],
        correctOptionIndex: 0,
        answer: "Contiguous array representation",
        explanation:
          "A binary heap is always a Complete Binary Tree (CBT), so an array stores all `n` nodes tightly with zero gaps, `O(1)` parent/child index arithmetic, and optimal cache locality.",
        optionExplanations: [
          "Correct: CBT guarantees zero wasted array slots and fast index math.",
          "Adds 3 pointers of overhead per node and loses contiguous cache locality.",
          "FCNS is designed for general `k`-ary trees, not binary heaps.",
          "Adjacency lists add dynamic allocation overhead unnecessary for a CBT.",
        ],
      },
    },
    {
      id: "su-t2a-2",
      title: "FCNS: Converting a k-ary Tree to a Binary Tree",
      summary: [
        "- Under **FCNS**, every `k`-ary node `u` maps to a binary node where `u.left = firstChild(u)` and `u.right = nextSibling(u)`.",
        "- Because the root of the `k`-ary tree has no siblings, the root of the resulting binary tree always has **`right == null`**.",
        "- **Preorder** of the `k`-ary tree matches **Preorder** of its FCNS binary tree; **Postorder** of the `k`-ary tree matches **Inorder** of the FCNS binary tree.",
      ].join("\n"),
      keyTrap: "In an FCNS binary tree, `u.right` is `u`'s next sibling at the SAME depth in the original `k`-ary tree—not `u`'s own child.",
      mcq: {
        id: "su-t2a-q2",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A general tree with root `R` having 3 children (`C1, C2, C3`) is converted to a binary tree using First-Child-Next-Sibling (FCNS). Which statement is ALWAYS true of the resulting binary tree?",
        options: [
          "R's right child is C2",
          "R's right child is null",
          "C1's left child is C2",
          "C3's left child is R",
        ],
        correctOptionIndex: 1,
        answer: "R's right child is null",
        explanation:
          "In FCNS, `left` points to the first child (`R.left = C1`) and `right` points to the next sibling (`C1.right = C2`, `C2.right = C3`). Since the root `R` has no siblings, `R.right` is always `null`.",
        optionExplanations: [
          "C2 is C1's next sibling (`C1.right = C2`), not R's right child.",
          "Correct: the global root has no siblings, so its `nextSibling` (`right`) pointer is always `null`.",
          "C2 is C1's sibling (`C1.right`), while `C1.left` points to C1's own first child.",
          "FCNS links never point upward to the parent.",
        ],
      },
    },
    {
      id: "su-t2a-3",
      title: "Memory Overhead of Pointer-Based Nodes",
      summary: [
        "- Each linked binary tree node stores `data` plus 2 pointers (`left`, `right`), costing `sizeof(T) + 2 * P` bytes (e.g., `4 + 16 = 20` bytes, often padded to `24` bytes on 64-bit systems).",
        "- For `n` nodes, pointers alone consume `2n * P` bytes, of which `(n + 1) * P` bytes are **`null` pointers** in a standard unthreaded tree.",
        "- With a small payload (e.g., `4`-byte `int` or `1`-byte `char`), pointer overhead exceeds actual data by `4x` to `16x`.",
      ].join("\n"),
      keyTrap: "Struct alignment padding on 64-bit architectures rounds a `4`-byte `int` + two `8`-byte pointers (`20` bytes) up to `24` bytes per node.",
      mcq: {
        id: "su-t2a-q3",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On a 64-bit system (8-byte pointers, 8-byte struct alignment), a linked binary tree stores 1,000 nodes with a 4-byte `int` key and `left`/`right` pointers. What is the minimum total memory for the node structs (excluding heap allocator headers)?",
        options: ["12,000 bytes", "16,000 bytes", "20,000 bytes", "24,000 bytes"],
        correctOptionIndex: 3,
        answer: "24,000 bytes",
        explanation:
          "Each node has `4` bytes (`int`) + `4` bytes padding + `8` bytes (`left`) + `8` bytes (`right`) = `24` bytes. For 1,000 nodes: `1000 * 24 = 24,000` bytes.",
        optionExplanations: [
          "Assumes 4-byte pointers instead of 8-byte 64-bit pointers.",
          "Counts only the two 8-byte pointers (`16` bytes) and omits the `int` field.",
          "Ignores 8-byte struct alignment padding (`4 + 8 + 8 = 20` pads to `24`).",
          "Correct: `24` bytes per aligned node × `1,000` nodes = `24,000` bytes.",
        ],
      },
    },
    {
      id: "su-t2a-4",
      title: "Cache Locality: Array vs Linked Tree",
      summary: [
        "- **Array-based trees** store nodes contiguously in memory, so hardware prefetchers and CPU cache lines (`64` bytes) bring neighboring level-order nodes together.",
        "- **Pointer-based trees** allocate each node separately on the heap; following `node->left` or `node->right` often triggers a **cache miss** (pointer chasing).",
        "- For read-heavy static trees (e.g., Eytzinger / BFS layout), array layouts can outperform pointer trees by `2x–5x` even with identical `O(log n)` comparisons.",
      ].join("\n"),
      keyTrap: "Big-O time (`O(log n)`) ignores constant factors; pointer chasing in linked trees causes far more L1/L2 cache misses than contiguous array indexing.",
      mcq: {
        id: "su-t2a-q4",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does an array-backed Complete Binary Tree (like a binary heap) typically outperform a pointer-linked binary tree on modern CPUs for the same `O(log n)` operations?",
        options: [
          "Array indexing takes `O(0)` CPU cycles whereas pointers require multiplication",
          "Contiguous storage improves spatial cache locality and reduces pointer-chasing cache misses",
          "Linked trees cannot support `O(log n)` height",
          "Arrays automatically balance themselves on every insertion",
        ],
        correctOptionIndex: 1,
        answer: "Contiguous storage improves spatial cache locality and reduces pointer-chasing cache misses",
        explanation:
          "Contiguous array elements share cache lines and benefit from hardware prefetching, whereas heap-allocated linked nodes are scattered in memory and suffer frequent cache misses.",
        optionExplanations: [
          "Array indexing still computes `base + idx * size`; the win is memory locality, not zero-cycle arithmetic.",
          "Correct: spatial locality and fewer cache misses drive the practical speedup.",
          "Balanced linked trees (AVL, Red-Black) also maintain `O(log n)` height.",
          "Arrays do not self-balance; heaps maintain completeness by appending at the end.",
        ],
      },
    },
    {
      id: "su-t2a-5",
      title: "Sparse & Skewed Tree Array Waste (2^n - 1)",
      summary: [
        "- A binary tree of height `h` (root at depth `0`, `h + 1` levels) requires an array of size `2^(h+1) - 1` in the worst case.",
        "- For a **right-skewed** tree of `n` nodes, `h = n - 1`, so the last node sits at index `2^n - 2` (0-based), forcing array size `2^n - 1`.",
        "- Thus, `n = 30` right-skewed nodes would demand `2^30 - 1 ≈ 1.07 billion` array slots—almost all empty `null` sentinels.",
      ].join("\n"),
      keyTrap: "Always check whether height `h` is counted in edges (`h = n - 1`, size `2^(h+1) - 1`) or levels (`L = n`, size `2^L - 1`).",
      mcq: {
        id: "su-t2a-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A right-skewed binary tree has `6` nodes. Using standard 0-based level-order array representation, what is the minimum array length required to store the deepest node?",
        options: ["12", "31", "63", "64"],
        correctOptionIndex: 2,
        answer: "63",
        explanation:
          "With 0-based indexing, the right child of `i` is `2i + 2`. Starting at root `0`, the 6 nodes sit at indices `0, 2, 6, 14, 30, 62`. Storing index `62` requires length `62 + 1 = 63 = 2^6 - 1`.",
        optionExplanations: [
          "`2 * 6 = 12` underestimates exponential index growth.",
          "`2^5 - 1 = 31` is the size for 5 nodes, not 6.",
          "Correct: `2^6 - 1 = 63` slots (indices `0..62`).",
          "`64 = 2^6` is 1 more than needed for 0-based indexing (needed only if 1-based with unused index `0`).",
        ],
      },
    },
    {
      id: "su-t2a-6",
      title: "Parent Pointer Trade-Off",
      summary: [
        "- Adding a `parent` pointer (`3` pointers per node) allows `O(1)` upward navigation to ancestors without maintaining an explicit stack or recursion.",
        "- Essential for **O(1)-space** inorder successor/predecessor queries from a given node pointer and bottom-up splay/RB-tree rotations.",
        "- Trade-off: `+50%` pointer memory (`3` pointers instead of `2`) and extra pointer-update code on every rotation, split, or deletion.",
      ].join("\n"),
      keyTrap: "Parent pointers do NOT reduce tree traversal space to `O(1)` unless you use state/prev-pointer logic to avoid revisiting subtrees.",
      mcq: {
        id: "su-t2a-q6",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the primary advantage of adding a `parent` pointer to each node in a linked Binary Search Tree?",
        options: [
          "It reduces worst-case search time from `O(n)` to `O(log n)`",
          "It enables finding a node's inorder successor from that node alone without starting from the root or using a stack",
          "It eliminates all `null` pointers in the tree",
          "It converts the tree into a Complete Binary Tree",
        ],
        correctOptionIndex: 1,
        answer: "It enables finding a node's inorder successor from that node alone without starting from the root or using a stack",
        explanation:
          "With a `parent` pointer, if a node has no right subtree, you can walk upward via `parent` until the node is a left child—requiring no root reference and `O(1)` extra space.",
        optionExplanations: [
          "Search time still depends on tree height `O(h)`, which remains `O(n)` if unbalanced.",
          "Correct: upward navigation in `O(1)` auxiliary space is the main benefit.",
          "Leaves still have `left == null` and `right == null`, and the root has `parent == null`.",
          "Pointer layout does not alter tree shape or completeness.",
        ],
      },
    },
    {
      id: "su-t2a-7",
      title: "Dynamic vs Static Size & Structural Flexibility",
      summary: [
        "- **Static array** representation fixes capacity at allocation; exceeding it requires allocating a larger array and copying `O(N)` elements.",
        "- **Linked representation** grows and shrinks node-by-node in `O(1)` per allocation/free and supports **subtree splicing/rotations** in `O(1)` pointer reassignments.",
        "- Moving an entire subtree in an array requires shifting/re-indexing up to `O(n)` elements, whereas in a linked tree it is a single pointer assignment.",
      ].join("\n"),
      keyTrap: "AVL / Red-Black rotations are `O(1)` ONLY on linked representations; on an array representation, rotating a subtree requires relocating `O(n)` nodes.",
      mcq: {
        id: "su-t2a-q7",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why are self-balancing BSTs (AVL, Red-Black trees) almost always implemented using linked nodes rather than an array?",
        options: [
          "Arrays cannot store sorted keys",
          "Tree rotations in linked nodes take `O(1)` pointer updates, whereas array-based rotations would require `O(n)` element relocations",
          "Linked nodes guarantee `O(1)` search time",
          "Arrays cannot represent left and right children",
        ],
        correctOptionIndex: 1,
        answer: "Tree rotations in linked nodes take `O(1)` pointer updates, whereas array-based rotations would require `O(n)` element relocations",
        explanation:
          "A rotation rewires only 3–4 pointers in a linked tree (`O(1)`). In an array, shifting a subtree up or down one level changes the level-order index of every node in that subtree (`O(n)`).",
        optionExplanations: [
          "Arrays easily store sorted keys (e.g., for binary search).",
          "Correct: `O(1)` structural rotations require pointer-based subtrees.",
          "BST search is `O(log n)` when balanced, never `O(1)` in general.",
          "Arrays represent children via `2i+1` and `2i+2`.",
        ],
      },
    },
  ],

  "dsa-tree-array-rep": [
    {
      id: "su-t2b-1",
      title: "0-Based Array Indexing Formulas",
      summary: [
        "- Root is stored at index **`0`**.",
        "- For node at index `i`: **Left child** = `2i + 1`, **Right child** = `2i + 2`.",
        "- **Parent** of non-root node `i` (`i > 0`) = `floor((i - 1) / 2)` (integer division `(i - 1) / 2`).",
      ].join("\n"),
      keyTrap: "Do not confuse 0-based parent `floor((i - 1) / 2)` with 1-based parent `floor(i / 2)`—for `i = 2` (right child of root `0`), `2 / 2 = 1` (wrong!), whereas `(2 - 1) / 2 = 0` (right!).",
      mcq: {
        id: "su-t2b-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a **0-based** array representation of a binary tree, a node is at index `i = 11`. What are the indices of its **parent** and **right child** respectively?",
        options: ["Parent = 5, Right = 23", "Parent = 5, Right = 24", "Parent = 6, Right = 24", "Parent = 5, Right = 22"],
        correctOptionIndex: 1,
        answer: "Parent = 5, Right = 24",
        explanation:
          "Using 0-based formulas: Parent = `floor((11 - 1) / 2) = 5`; Left child = `2(11) + 1 = 23`; Right child = `2(11) + 2 = 24`.",
        optionExplanations: [
          "`23` is the left child (`2*11 + 1`), not the right child.",
          "Correct: `floor((11 - 1)/2) = 5` and `2*11 + 2 = 24`.",
          "Uses 1-based formula `2*11 + 2` mixed with wrong parent `ceil(11/2) = 6`.",
          "`22` is `2*11`, which is the 0-child formula for 1-based indexing.",
        ],
      },
    },
    {
      id: "su-t2b-2",
      title: "1-Based Array Indexing Formulas",
      summary: [
        "- Index `0` is left unused (or stores tree size); the root sits at index **`1`**.",
        "- For node at index `i`: **Left child** = `2i`, **Right child** = `2i + 1`.",
        "- **Parent** of non-root node `i` (`i > 1`) = `floor(i / 2)` (simple right-shift `i >> 1`).",
      ].join("\n"),
      keyTrap: "In 1-based indexing, all **even** indices (`2, 4, 6, ...`) are left children and all **odd** indices (`3, 5, 7, ...` except root `1`) are right children—the exact opposite of 0-based indexing!",
      mcq: {
        id: "su-t2b-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a **1-based** array representation of a binary tree, what is the index of the **left child** of the parent of node at index `i = 15`?",
        options: ["7", "14", "15", "16"],
        correctOptionIndex: 1,
        answer: "14",
        explanation:
          "Parent of `i = 15` is `floor(15 / 2) = 7`. The left child of node `7` in 1-based indexing is `2 * 7 = 14` (so `15` is the right child of `7`, and `14` is its left sibling).",
        optionExplanations: [
          "`7` is the parent itself, not its left child.",
          "Correct: parent is `7`, left child of `7` is `2 * 7 = 14`.",
          "`15` is the right child (`2*7 + 1`) of `7`.",
          "`16` is the left child of `8`, not `7`.",
        ],
      },
    },
    {
      id: "su-t2b-3",
      title: "Sentinel `null` Gaps in Incomplete Trees",
      summary: [
        "- When a binary tree is NOT complete, missing nodes must still reserve index slots using a sentinel (e.g., `null` or `-1`) so child formulas `2i+1` / `2i+2` remain valid.",
        "- Example: Root `A` (`0`), no left child (`1 = null`), right child `B` (`2`), `B`'s left child `C` (`2*2 + 1 = 5`) -> `[A, null, B, null, null, C]`.",
        "- During traversal, encountering a sentinel stops recursion/iteration for that branch.",
      ].join("\n"),
      keyTrap: "You CANNOT compact/remove `null` gaps in an incomplete tree without breaking `2i+1` and `2i+2` child index arithmetic.",
      mcq: {
        id: "su-t2b-q3",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has root `10`, no left child of `10`, right child `20`, and `20` has left child `30`. What is its 0-based array representation (trimmed after the last non-null element)?",
        options: [
          "[10, 20, 30]",
          "[10, null, 20, 30]",
          "[10, null, 20, null, null, 30]",
          "[10, null, 20, null, 30]",
        ],
        correctOptionIndex: 2,
        answer: "[10, null, 20, null, null, 30]",
        explanation:
          "Index `0` = `10`; left child `1` = `null`; right child `2` = `20`. Children of `1` (`3, 4`) are `null`. Left child of `2` is `2*2 + 1 = 5` = `30`.",
        optionExplanations: [
          "Omits `null` placeholders, making `20` appear as `10`'s left child.",
          "Places `30` at index `3` (left child of index `1`, which does not exist).",
          "Correct: `20` is at `2`, and its left child `30` is at `2*2 + 1 = 5`.",
          "Places `30` at index `4` (right child of `1`).",
        ],
      },
    },
    {
      id: "su-t2b-4",
      title: "Right-Skewed Worst-Case Array Size (2^n - 1)",
      summary: [
        "- If every node only has a right child, node `k` (1-indexed from root `k=1`) sits at 1-based index `2^k - 1` (0-based index `2^k - 2`).",
        "- For `n` nodes, the maximum occupied 0-based index is `2^n - 2`, requiring an array of capacity **`2^n - 1`**.",
        "- By contrast, a **left-skewed** tree of `n` nodes occupies 0-based indices `0, 1, 3, 7, ..., 2^(n-1) - 1`, requiring `2^(n-1)` slots (half as much, still exponential).",
      ].join("\n"),
      keyTrap: "Left-skewed needs `2^(n-1)` slots while right-skewed needs `2^n - 1` slots—both are `Theta(2^n)`, but exact exam questions distinguish `2^(n-1)` vs `2^n - 1`!",
      mcq: {
        id: "su-t2b-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Compare the minimum 0-based array lengths needed for a **left-skewed** vs a **right-skewed** binary tree, each having `n = 5` nodes.",
        options: [
          "Left-skewed: 16, Right-skewed: 31",
          "Left-skewed: 15, Right-skewed: 31",
          "Left-skewed: 31, Right-skewed: 31",
          "Left-skewed: 16, Right-skewed: 32",
        ],
        correctOptionIndex: 0,
        answer: "Left-skewed: 16, Right-skewed: 31",
        explanation:
          "Left-skewed 0-based indices: `0, 1, 3, 7, 15` -> length `15 + 1 = 16 = 2^(5-1)`. Right-skewed 0-based indices: `0, 2, 6, 14, 30` -> length `30 + 1 = 31 = 2^5 - 1`.",
        optionExplanations: [
          "Correct: `2^4 = 16` for left-skewed and `2^5 - 1 = 31` for right-skewed.",
          "Forgets `+1` when converting max index `15` to array length `16`.",
          "Assumes both skewed trees end at index `30`.",
          "Adds an extra unused slot to the right-skewed 0-based array.",
        ],
      },
    },
    {
      id: "su-t2b-5",
      title: "Complete Binary Tree (CBT): Zero-Waste Tight Array",
      summary: [
        "- In a **Complete Binary Tree (CBT)**, all levels except possibly the last are completely filled, and the last level is filled strictly **left-to-right**.",
        "- Consequently, the `n` nodes occupy contiguous indices `0 .. n-1` (0-based) or `1 .. n` (1-based) with **zero `null` gaps**.",
        "- Memory utilization is `100%` (space `Theta(n)`), and checking existence of child `c` is simply `c < n`.",
      ].join("\n"),
      keyTrap: "A Full (strict) binary tree where every node has 0 or 2 children is NOT necessarily gap-free in an array—only a **Complete** binary tree guarantees zero array gaps.",
      mcq: {
        id: "su-t2b-q5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which class of binary trees guarantees **zero `null` gaps** when stored in a contiguous level-order array of length `n`?",
        options: [
          "Any Full (Strict) Binary Tree",
          "Any Balanced AVL Tree",
          "Complete Binary Tree (CBT)",
          "Skewed Binary Tree",
        ],
        correctOptionIndex: 2,
        answer: "Complete Binary Tree (CBT)",
        explanation:
          "A Complete Binary Tree fills every level left-to-right without holes, mapping its `n` nodes bijectively to indices `0 .. n-1`.",
        optionExplanations: [
          "A Full Binary Tree can be unbalanced (e.g., right child has 2 children while left child is a leaf), leaving `null` gaps.",
          "An AVL tree only bounds height difference by `1`; it need not be filled left-to-right.",
          "Correct: CBT guarantees contiguous indices `0 .. n-1` with no gaps.",
          "Skewed trees have the maximum possible `null` gaps (`O(2^n)`).",
        ],
      },
    },
    {
      id: "su-t2b-6",
      title: "Checking If a Node Is a Leaf in an Array CBT",
      summary: [
        "- In a 0-based CBT of `n` nodes (`0 .. n-1`), node `i` is an **internal node** iff it has at least a left child: `2i + 1 < n`, i.e. `i < floor(n / 2)`.",
        "- Therefore, **all leaves** sit at indices **`floor(n / 2) .. n - 1`** (0-based), and **`floor(n / 2) + 1 .. n`** (1-based).",
        "- This is why Floyd's `O(n)` `buildHeap` starts `heapifyDown` at index `floor(n / 2) - 1` and skips all leaves!",
      ].join("\n"),
      keyTrap: "For 0-based indexing with `n` nodes, the **last internal node** is `floor(n / 2) - 1` and the **first leaf** is `floor(n / 2)`—NOT `n / 2 + 1` (which is 1-based).",
      mcq: {
        id: "su-t2b-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A Complete Binary Tree with `n = 15` nodes is stored in a **0-based** array (`0..14`). Which index range contains **all** the leaf nodes?",
        options: ["6 to 14", "7 to 14", "8 to 14", "8 to 15"],
        correctOptionIndex: 1,
        answer: "7 to 14",
        explanation:
          "With `n = 15`, `floor(15 / 2) = 7`. Indices `0..6` have left child `2i+1 <= 13 < 15` (internal nodes), while `7..14` have `2i+1 >= 15` (leaves). Total leaves = `8`.",
        optionExplanations: [
          "Index `6` has children `13` and `14`, so it is an internal node.",
          "Correct: `floor(15 / 2) = 7`, so indices `7..14` are the 8 leaves.",
          "`8..15` is the 1-based leaf range (`floor(15/2)+1 .. 15`), not 0-based.",
          "Index `15` is out of bounds for a 0-based array of size `15`.",
        ],
      },
    },
    {
      id: "su-t2b-7",
      title: "Finding Sibling Index in Array Representation",
      summary: [
        "- **0-based** (`i > 0`): odd `i` is a **left** child -> right sibling is **`i + 1`**; even `i` is a **right** child -> left sibling is **`i - 1`** (if `< n`).",
        "- **1-based** (`i > 1`): even `i` is a **left** child -> right sibling is **`i + 1`**; odd `i` is a **right** child -> left sibling is **`i - 1`** (or `i ^ 1` via XOR!).",
        "- Always verify the sibling index is within bounds (`< n` for 0-based, `<= n` for 1-based) and non-null.",
      ].join("\n"),
      keyTrap: "Bitwise `i ^ 1` gives the sibling in **1-based** indexing (`2^1=3`, `3^1=2`), whereas in **0-based** indexing it pairs `(0,1)` and `(2,3)`—which is WRONG because `1` and `2` are siblings, not `0` and `1`!",
      mcq: {
        id: "su-t2b-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a **0-based** array binary tree of size `n = 12`, what is the sibling index of the node at index `i = 6`?",
        options: ["5", "7", "3", "2"],
        correctOptionIndex: 0,
        answer: "5",
        explanation:
          "In 0-based indexing, `i = 6` is even (`> 0`), so it is a right child of parent `floor((6-1)/2) = 2`. Its left sibling is `6 - 1 = 5` (left child of `2`: `2*2 + 1 = 5`).",
        optionExplanations: [
          "Correct: `5` and `6` share parent `2`.",
          "`7` is the left child of `3`, not the sibling of `6` (`6 ^ 1 = 7` only works in 1-based!).",
          "`3` is the uncle/cousin level, not sibling.",
          "`2` is the parent of `6`, not its sibling.",
        ],
      },
    },
  ],

  "dsa-tree-linked-rep": [
    {
      id: "su-t2c-1",
      title: "Standard Binary Tree Node Struct",
      summary: [
        "- A linked binary tree node is a self-referential struct/class: `struct Node { int val; Node* left; Node* right; };`.",
        "- An empty tree is represented by `root == nullptr` (or `null`), and leaf nodes have both `left == nullptr` and `right == nullptr`.",
        "- Unlike arrays, nodes can be scattered anywhere on the heap; the tree is accessed solely via its `root` pointer.",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: "struct Node {\n  int val;\n  Node* left;\n  Node* right;\n  Node(int v) : val(v), left(nullptr), right(nullptr) {}\n};",
      },
      keyTrap: "Uninitialized `left` and `right` pointers in C/C++ contain garbage addresses and cause undefined behavior/segfaults during traversal.",
      mcq: {
        id: "su-t2c-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a standard linked binary tree `Node`, what condition uniquely identifies a **leaf** node?",
        options: [
          "node->left == nullptr || node->right == nullptr",
          "node->left == nullptr && node->right == nullptr",
          "node->val == 0",
          "node != root",
        ],
        correctOptionIndex: 1,
        answer: "node->left == nullptr && node->right == nullptr",
        explanation:
          "A leaf node has zero children, meaning **both** `left` and `right` pointers must be `nullptr`.",
        optionExplanations: [
          "Using `||` also matches degree-1 internal nodes that have one child.",
          "Correct: both child pointers must be `nullptr`.",
          "Node values are independent of tree topology.",
          "A single-node tree has `root` itself as a leaf.",
        ],
      },
    },
    {
      id: "su-t2c-2",
      title: "Exact `n + 1` Null Pointers Proof",
      summary: [
        "- A binary tree with `n` nodes has **`2n`** total child pointer fields (`left` + `right`).",
        "- Every non-root node has exactly `1` incoming edge from its parent, so there are **`n - 1`** non-null child pointers.",
        "- Therefore, the number of **`null` pointers** is ALWAYS `2n - (n - 1) =` **`n + 1`**, regardless of tree shape (balanced, full, or skewed)!",
      ].join("\n"),
      keyTrap: "The `n + 1` null-pointer count holds for **every** binary tree of `n` nodes—even skewed trees—NOT just full or complete binary trees.",
      mcq: {
        id: "su-t2c-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A linked binary tree has `n = 25` nodes and height `12` (unbalanced). How many `null` child pointers exist in this tree?",
        options: ["13", "24", "25", "26"],
        correctOptionIndex: 3,
        answer: "26",
        explanation:
          "Total child pointers = `2 * 25 = 50`. Non-null pointers (edges) = `25 - 1 = 24`. Null pointers = `50 - 24 = 26` (`n + 1`), independent of height.",
        optionExplanations: [
          "`13` uses height `12 + 1`, which is wrong.",
          "`24 = n - 1` is the count of non-null pointers (edges).",
          "`25 = n` is off by 1.",
          "Correct: `n + 1 = 25 + 1 = 26` null pointers.",
        ],
      },
    },
    {
      id: "su-t2c-3",
      title: "Threaded Binary Tree: Reclaiming Null Pointers",
      summary: [
        "- A **Threaded Binary Tree (TBT)** replaces the `n + 1` wasted `null` pointers with **threads** pointing to the node's **inorder predecessor** (via `left`) and **inorder successor** (via `right`).",
        "- Two boolean flags (`lthread`, `rthread`) distinguish whether `left`/`right` is a real child link or a thread.",
        "- Benefit: **Inorder traversal** runs in `O(n)` time and **`O(1)` auxiliary space** (no recursion, no explicit stack).",
      ].join("\n"),
      keyTrap: "In a double-threaded binary tree of `n` nodes, `n - 1` of the `n + 1` null pointers become threads; the leftmost node's `left` and rightmost node's `right` remain `null` (or point to a dummy header).",
      mcq: {
        id: "su-t2c-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the primary purpose of replacing `null` pointers in a Threaded Binary Tree with threads?",
        options: [
          "To reduce search complexity in an arbitrary binary tree to `O(1)`",
          "To perform inorder traversal in `O(1)` auxiliary space without a stack or recursion",
          "To eliminate the need for a `root` pointer",
          "To allow array-based `2i+1` indexing on linked nodes",
        ],
        correctOptionIndex: 1,
        answer: "To perform inorder traversal in `O(1)` auxiliary space without a stack or recursion",
        explanation:
          "Threads directly link each node without a right child to its inorder successor, enabling stackless `O(1)`-space inorder traversal.",
        optionExplanations: [
          "Search still takes `O(h)` in a BST and `O(n)` in an unordered binary tree.",
          "Correct: threads replace the implicit/explicit traversal stack.",
          "Traversal still needs a starting pointer (root or dummy head).",
          "Threaded trees remain pointer-linked, not array-indexed.",
        ],
      },
    },
    {
      id: "su-t2c-4",
      title: "Space Per Node & Total Space Complexity",
      summary: [
        "- A linked tree of `n` nodes uses `Theta(n)` heap space: `n * (sizeof(val) + 2 * sizeof(ptr))` plus allocator metadata.",
        "- Unlike array representation (`O(2^h)` worst case), linked representation **never exceeds `O(n)`** even for maximally skewed trees.",
        "- However, for a dense Complete Binary Tree, a raw array of `val`s saves `2 * sizeof(ptr)` per node.",
      ].join("\n"),
      keyTrap: "Linked representation guarantees `O(n)` **storage** space, but recursive operations on a skewed linked tree still consume `O(n)` **call-stack** space.",
      mcq: {
        id: "su-t2c-q4",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement accurately compares the storage space of an `n`-node **skewed** binary tree in linked vs array representation?",
        options: [
          "Both use `O(n)` space",
          "Linked uses `O(n)` space; array uses `O(2^n)` space",
          "Linked uses `O(2^n)` space; array uses `O(n)` space",
          "Both use `O(n log n)` space",
        ],
        correctOptionIndex: 1,
        answer: "Linked uses `O(n)` space; array uses `O(2^n)` space",
        explanation:
          "A linked tree allocates only `n` node structs (`O(n)`). An array representation must reserve `null` slots up to index `2^n - 2`, taking `O(2^n)` space.",
        optionExplanations: [
          "Array representation blows up exponentially for skewed trees.",
          "Correct: `O(n)` for linked vs `O(2^n)` for array.",
          "Reverses the two representations.",
          "Neither representation has `O(n log n)` storage complexity.",
        ],
      },
    },
    {
      id: "su-t2c-5",
      title: "Dynamic Allocation & O(1) Insertion Given Parent",
      summary: [
        "- Once the target parent node `p` is known, inserting a new child takes **`O(1)`** time: allocate `new Node(x)` and assign `p->left = node` (or `p->right = node`).",
        "- Deleting a leaf node given its parent `p` is likewise `O(1)` (`delete p->left; p->left = nullptr;`).",
        "- Note: *finding* `p` in an arbitrary tree takes `O(n)`, or `O(h)` in a BST.",
      ].join("\n"),
      keyTrap: "Don't confuse `O(1)` pointer attachment (once parent is located) with `O(h)` or `O(n)` total insertion time (which includes searching for the parent).",
      mcq: {
        id: "su-t2c-q5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You already hold a pointer to node `p` in a linked binary tree, and `p->right == nullptr`. What is the time complexity to insert a new node `x` as the right child of `p`?",
        options: ["O(1)", "O(log n)", "O(h)", "O(n)"],
        correctOptionIndex: 0,
        answer: "O(1)",
        explanation:
          "Allocating one node and setting `p->right = new Node(x)` requires constant work independent of tree size `n` or height `h`.",
        optionExplanations: [
          "Correct: direct pointer assignment after allocation is `O(1)`.",
          "No search is needed since `p` is already given.",
          "Height `h` only matters when searching from the root.",
          "No shifting or array resizing is needed.",
        ],
      },
    },
    {
      id: "su-t2c-6",
      title: "Iterative Stack vs Recursion on Linked Trees",
      summary: [
        "- Recursive DFS on a linked tree uses the **program call stack**, taking `O(h)` space (`O(n)` worst-case for a skewed tree, risking **stack overflow** when `n > ~10^4`).",
        "- Converting to an **iterative explicit stack** (`std::stack<Node*>`) uses heap memory instead of the limited call stack, still `O(h)` space.",
        "- Only **Morris Traversal** (temporary threads) or **Threaded Binary Trees** achieve `O(1)` auxiliary traversal space.",
      ].join("\n"),
      keyTrap: "Replacing recursion with an explicit stack does NOT reduce Big-O auxiliary space (`O(h)` remains `O(h)`); it only avoids OS call-stack overflow.",
      mcq: {
        id: "su-t2c-q6",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A linked binary tree has `n = 100,000` nodes and is completely left-skewed. Why might a recursive inorder traversal crash while an iterative stack-based inorder traversal succeeds?",
        options: [
          "Iterative traversal uses `O(1)` auxiliary space",
          "Recursive traversal uses `100,000` OS call-stack frames, risking stack overflow, whereas an explicit stack allocates on the heap",
          "Recursive traversal takes `O(n^2)` time on skewed trees",
          "Iterative traversal skips null pointers automatically",
        ],
        correctOptionIndex: 1,
        answer: "Recursive traversal uses `100,000` OS call-stack frames, risking stack overflow, whereas an explicit stack allocates on the heap",
        explanation:
          "Both algorithms use `O(n)` space on a skewed tree, but the OS call stack is typically capped (e.g., 1–8 MB), whereas an explicit stack grows on the heap.",
        optionExplanations: [
          "An explicit stack still uses `O(h) = O(n)` space.",
          "Correct: call-stack size limit vs heap-allocated explicit stack.",
          "Both recursive and iterative traversals run in `O(n)` time.",
          "Both approaches handle null pointers identically.",
        ],
      },
    },
    {
      id: "su-t2c-7",
      title: "3-Pointer Node (With Parent Pointer)",
      summary: [
        "- A 3-pointer node stores `left`, `right`, and `parent` (`root->parent == nullptr`).",
        "- For `n` nodes, total pointers = `3n`, non-null pointers = `2(n - 1)` (child edges + parent edges), leaving **`n + 2` null pointers** (`n + 1` child nulls + `1` root parent null).",
        "- Used in Linux kernel `rb_node`, `std::map` (Red-Black tree) iterators (`++it` / `--it` in amortized `O(1)`), and LCA with parent pointers.",
      ].join("\n"),
      keyTrap: "A 3-pointer binary tree of `n` nodes has **`n + 2`** null pointers, NOT `n + 1`—don't forget `root->parent == nullptr`!",
      mcq: {
        id: "su-t2c-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a linked binary tree of `n = 10` nodes where **every node** stores `left`, `right`, and `parent` pointers, how many total `null` pointers exist?",
        options: ["10", "11", "12", "13"],
        correctOptionIndex: 2,
        answer: "12",
        explanation:
          "There are `n + 1 = 11` null child pointers plus `1` null `parent` pointer at the root, giving `n + 2 = 12` null pointers total.",
        optionExplanations: [
          "`10` misses both the extra leaf null and the root's null parent.",
          "`11 = n + 1` counts only child null pointers and forgets `root->parent == null`.",
          "Correct: `(n + 1) + 1 = n + 2 = 12`.",
          "Overcounts by 1.",
        ],
      },
    },
  ],

  "dsa-tree-preorder": [
    {
      id: "su-t2d-1",
      title: "Preorder (Root-Left-Right) Trace",
      summary: [
        "- **Preorder** visits **Root first**, then recursively traverses the **Left** subtree, then the **Right** subtree (`Root -> L -> R`).",
        "- Trace on root `10`, left `20` (children `40, 50`), right `30` (right child `60` with left `70`): `10 -> 20 -> 40 -> 50 -> 30 -> 60 -> 70`.",
        "- The **first** element of any subtree's Preorder slice is always that subtree's **root**.",
      ].join("\n"),
      keyTrap: "Preorder always finishes the **entire** left subtree before visiting the root's right child—never interleave levels.",
      mcq: {
        id: "su-t2d-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has root `A`, left child `B` (with left `D`, right `E`), and right child `C` (with left `F`, right `G`). What is its **Preorder** traversal?",
        options: [
          "D, B, E, A, F, C, G",
          "A, B, C, D, E, F, G",
          "A, B, D, E, C, F, G",
          "D, E, B, F, G, C, A",
        ],
        correctOptionIndex: 2,
        answer: "A, B, D, E, C, F, G",
        explanation:
          "Visit `A`, then Left subtree `B(D, E)` -> `B, D, E`, then Right subtree `C(F, G)` -> `C, F, G`. Combined: `A, B, D, E, C, F, G`.",
        optionExplanations: [
          "This is the Inorder traversal (`L -> Root -> R`).",
          "This is the Level-Order (BFS) traversal.",
          "Correct: `Root -> Left -> Right` yields `A, B, D, E, C, F, G`.",
          "This is the Postorder traversal (`L -> R -> Root`).",
        ],
      },
    },
    {
      id: "su-t2d-2",
      title: "BST Preorder -> Derive Postorder",
      summary: [
        "- A **BST's Preorder** alone uniquely determines the BST (since Inorder = sorted Preorder) and lets you derive **Postorder** directly!",
        "- **Rule**: `root = pre[0]`; elements `< root` form the **left** block, elements `> root` form the **right** block; output `Post(left) + Post(right) + [root]`.",
        "- Worked example: Pre `[30, 20, 10, 25, 40, 35, 50]` -> root `30`, L `[20, 10, 25]` (`10, 25, 20`), R `[40, 35, 50]` (`35, 50, 40`) -> Post `[10, 25, 20, 35, 50, 40, 30]`.",
      ].join("\n"),
      keyTrap: "Do NOT simply reverse Preorder to get Postorder—reversing `Root-L-R` gives `R-L-Root`, NOT `L-R-Root`!",
      mcq: {
        id: "su-t2d-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "The **Preorder** traversal of a Binary Search Tree (BST) is `[45, 25, 15, 35, 30, 60, 55, 70]`. What is its **Postorder** traversal?",
        options: [
          "[15, 30, 35, 25, 55, 70, 60, 45]",
          "[15, 35, 30, 25, 55, 70, 60, 45]",
          "[70, 55, 60, 30, 35, 15, 25, 45]",
          "[15, 25, 30, 35, 45, 55, 60, 70]",
        ],
        correctOptionIndex: 0,
        answer: "[15, 30, 35, 25, 55, 70, 60, 45]",
        explanation:
          "Root is `45`. Left `< 45` is `[25, 15, 35, 30]`: root `25`, left `15`, right `[35, 30]` (root `35`, left `30`), so Left Post = `[15, 30, 35, 25]`. Right `> 45` is `[60, 55, 70]`: root `60`, left `55`, right `70`, so Right Post = `[55, 70, 60]`. Append `45` -> `[15, 30, 35, 25, 55, 70, 60, 45]`.",
        optionExplanations: [
          "Correct: `30` is the left child of `35`, so `30` appears before `35` in Postorder.",
          "Puts `35` before `30`, which would mean `30` is visited after its parent `35`.",
          "Reverses Preorder (`R-L-Root`), which is not Postorder.",
          "This is the sorted Inorder traversal, not Postorder.",
        ],
      },
    },
    {
      id: "su-t2d-3",
      title: "BST Preorder -> Derive Inorder (Sorting)",
      summary: [
        "- Because a BST's Inorder traversal visits keys in **ascending sorted order**, sorting a BST's Preorder immediately yields its **Inorder**.",
        "- Once you have both Preorder and Inorder (with distinct keys), the tree structure is `100%` uniquely fixed.",
        "- Time: `O(n log n)` by sorting, or `O(n)` using a monotonic stack / value-bounds recursion.",
      ].join("\n"),
      keyTrap: "Sorting Preorder gives Inorder **only for a BST**—for a general binary tree, sorting Preorder has no relation to Inorder.",
      mcq: {
        id: "su-t2d-q3",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given ONLY the Preorder traversal `[50, 30, 20, 40, 80, 70, 90]` of a **Binary Search Tree**, which traversal is `[20, 30, 40, 50, 70, 80, 90]`?",
        options: ["Postorder", "Level-Order", "Inorder", "Reverse Preorder"],
        correctOptionIndex: 2,
        answer: "Inorder",
        explanation:
          "The Inorder traversal of any BST is always the ascending sorted order of its keys: `[20, 30, 40, 50, 70, 80, 90]`.",
        optionExplanations: [
          "Postorder would end with root `50`.",
          "Level-Order starts with root `50`, not `20`.",
          "Correct: sorting a BST's Preorder gives its Inorder.",
          "Reverse Preorder is `[90, 70, 80, 40, 20, 30, 50]`.",
        ],
      },
    },
    {
      id: "su-t2d-4",
      title: "Preorder + Inorder -> Derive Postorder",
      summary: [
        "- **Algorithm**: `pre[0]` is `root`; find `root` in `in` -> left slice of size `L`, right slice of size `R`.",
        "- Next `L` items of `pre` build the left subtree; remaining `R` items build the right subtree. Print `L`, `R`, then `root`.",
        "- Worked example: Pre `[1, 2, 4, 5, 3, 6]`, In `[4, 2, 5, 1, 3, 6]` -> `1` splits L `[4, 2, 5]` (`Post: 4, 5, 2`) and R `[3, 6]` (`Post: 6, 3`) -> Post `[4, 5, 2, 6, 3, 1]`.",
      ].join("\n"),
      keyTrap: "When slicing Preorder after finding `L` elements in Inorder, slice `pre[1 .. L]` for Left and `pre[L+1 .. end]` for Right—never use `root`'s value as a boundary in general binary trees.",
      mcq: {
        id: "su-t2d-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has **Preorder** `[A, B, D, H, E, C, F, G]` and **Inorder** `[D, H, B, E, A, F, C, G]`. What is its **Postorder** traversal?",
        options: [
          "H, D, E, B, F, G, C, A",
          "D, H, E, B, F, G, C, A",
          "H, D, B, E, F, C, G, A",
          "E, H, D, B, G, F, C, A",
        ],
        correctOptionIndex: 0,
        answer: "H, D, E, B, F, G, C, A",
        explanation:
          "Root `A` splits Inorder into L `[D, H, B, E]` (4) and R `[F, C, G]` (3). In L (Pre `[B, D, H, E]`): `B` has L `[D, H]` and R `[E]`; in `[D, H]`, Pre `[D, H]` & In `[D, H]` makes `H` the right child of `D`, so L Post = `H, D, E, B`. In R (`C` with L `F`, R `G`): R Post = `F, G, C`. Combined: `H, D, E, B, F, G, C, A`.",
        optionExplanations: [
          "Correct: `H` is `D`'s right child, so `H` precedes `D` in Postorder.",
          "Treats `D` as `H`'s child instead of `D` as root of `[D, H]`.",
          "Visits `B` before its right child `E`.",
          "Visits `E` before `D` and swaps `G` before `F`.",
        ],
      },
    },
    {
      id: "su-t2d-5",
      title: "Preorder + Postorder: Uniqueness Only for Full Binary Tree",
      summary: [
        "- **General binary tree**: Preorder + Postorder does **NOT** uniquely determine the tree! If a node has only 1 child, you cannot tell whether it is `left` or `right`.",
        "- Example: Pre `[1, 2]` and Post `[2, 1]` match BOTH (`2` is left of `1`) and (`2` is right of `1`).",
        "- **Full (Strict) Binary Tree** (every node has `0` or `2` children): Pre + Post **DOES** uniquely determine the tree, because `pre[1]` is always the left child's root and splits Postorder!",
      ].join("\n"),
      keyTrap: "A **Complete** Binary Tree also does not need `0` or `2` children at the last parent, whereas a **Full (Strict)** Binary Tree guarantees every internal node has `2` children—so Pre+Post is unique for Full Binary Trees.",
      mcq: {
        id: "su-t2d-q5",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given ONLY **Preorder** and **Postorder** traversals (with distinct node labels), when is the binary tree **uniquely** reconstructed?",
        options: [
          "Always, for any binary tree",
          "Only when the tree is a Full (Strict) Binary Tree where every internal node has 2 children",
          "Only when the tree is skewed",
          "Never, under any condition",
        ],
        correctOptionIndex: 1,
        answer: "Only when the tree is a Full (Strict) Binary Tree where every internal node has 2 children",
        explanation:
          "If a node can have 1 child, Pre+Post cannot distinguish left-child from right-child. In a Full Binary Tree (0 or 2 children per node), `pre[1]` is guaranteed to be the left subtree's root, which uniquely partitions Postorder.",
        optionExplanations: [
          "False: a 2-node tree `[1, 2]` / `[2, 1]` already has 2 valid trees.",
          "Correct: Full (0 or 2 children) removes the 1-child left/right ambiguity.",
          "Skewed trees have the maximum ambiguity (`2^(n-1)` trees share the same Pre+Post!).",
          "False: Full Binary Trees are uniquely reconstructible from Pre+Post.",
        ],
      },
    },
    {
      id: "su-t2d-6",
      title: "Iterative Preorder with Explicit Stack",
      summary: [
        "- Push `root` onto stack `st`. Loop while `st` is non-empty: pop `u`, process `u->val`, then push **`u->right` first**, then **`u->left`**.",
        "- Because a stack is **LIFO**, pushing `right` before `left` ensures `left` is on top and visited immediately next.",
        "- Time `O(n)`, auxiliary space `O(h)` (`O(n)` worst case).",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: "stack<Node*> st; if (root) st.push(root);\nwhile (!st.empty()) {\n  Node* u = st.top(); st.pop();\n  out.push_back(u->val);\n  if (u->right) st.push(u->right);\n  if (u->left)  st.push(u->left);\n}",
      },
      keyTrap: "Pushing `left` before `right` onto the stack produces `Root -> Right -> Left` (reverse postorder), NOT Preorder!",
      mcq: {
        id: "su-t2d-q6",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In an iterative Preorder traversal using a stack, a developer writes `if (u->left) st.push(u->left);` **before** `if (u->right) st.push(u->right);`. What order will the code output?",
        options: [
          "Preorder (Root-Left-Right)",
          "Inorder (Left-Root-Right)",
          "Root-Right-Left",
          "Postorder (Left-Right-Root)",
        ],
        correctOptionIndex: 2,
        answer: "Root-Right-Left",
        explanation:
          "Since the stack is LIFO, pushing `left` first and `right` second pops `right` first, producing `Root -> Right -> Left`.",
        optionExplanations: [
          "Preorder requires pushing `right` first so `left` is popped first.",
          "Inorder requires descending left before visiting the node.",
          "Correct: `right` is on top of the stack and is processed before `left`.",
          "Postorder visits the root last, not first.",
        ],
      },
    },
    {
      id: "su-t2d-7",
      title: "Prefix (Polish) Notation from Expression Tree",
      summary: [
        "- In an **Expression Tree**, internal nodes are operators (`+`, `-`, `*`, `/`) and leaves are operands.",
        "- **Preorder** traversal of an Expression Tree yields **Prefix (Polish) notation**, which needs **no parentheses**.",
        "- Example: `(a + b) * (c - d)` has root `*`, left `+ (a, b)`, right `- (c, d)` -> Preorder: `* + a b - c d`.",
      ].join("\n"),
      keyTrap: "Prefix notation evaluates **right-to-left** (when using a stack), unlike Postfix which evaluates left-to-right.",
      mcq: {
        id: "su-t2d-q7",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the **Preorder (Prefix)** traversal of the expression tree representing `((3 + 5) * 2) - 4`?",
        options: [
          "- * + 3 5 2 4",
          "* + 3 5 - 2 4",
          "3 5 + 2 * 4 -",
          "- + 3 5 * 2 4",
        ],
        correctOptionIndex: 0,
        answer: "- * + 3 5 2 4",
        explanation:
          "Root is `-`, left subtree is `*` (left `+` with `3, 5`; right `2`), right subtree is `4`. Reading `Root-L-R` gives `- * + 3 5 2 4`.",
        optionExplanations: [
          "Correct: `-` -> `*` -> `+ 3 5` -> `2` -> `4`.",
          "Makes `*` the root instead of the top-level `-`.",
          "This is Postfix (Postorder), not Prefix (Preorder).",
          "Changes the expression to `(3 + 5) - (2 * 4)`.",
        ],
      },
    },
    {
      id: "su-t2d-8",
      title: "Preorder Space Complexity: O(h) vs O(n)",
      summary: [
        "- Standard recursive or stack-based Preorder stores at most one frame/pointer per level along the current root-to-node path: **`O(h)`** auxiliary space.",
        "- **Balanced tree**: `h = O(log n)` -> `O(log n)` space.",
        "- **Skewed tree**: `h = n - 1` -> **`O(n)`** worst-case space (only Morris Preorder achieves `O(1)` space).",
      ].join("\n"),
      keyTrap: "If an exam asks for the **worst-case** auxiliary space of recursive Preorder on an `n`-node binary tree (without saying balanced), the answer is **`O(n)`**, not `O(log n)`.",
      mcq: {
        id: "su-t2d-q8",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the **worst-case** auxiliary space complexity of standard recursive Preorder traversal on an arbitrary binary tree with `n` nodes?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        correctOptionIndex: 2,
        answer: "O(n)",
        explanation:
          "Recursive Preorder uses `O(h)` call-stack space. In the worst case (a skewed tree), `h = n - 1`, so space complexity is `O(n)`.",
        optionExplanations: [
          "`O(1)` requires Morris traversal with temporary threads, not standard recursion.",
          "`O(log n)` is only for balanced trees, not arbitrary worst-case trees.",
          "Correct: skewed trees push `n` frames onto the call stack.",
          "Space never exceeds `O(n)`.",
        ],
      },
    },
  ],

  "dsa-tree-postorder": [
    {
      id: "su-t2e-1",
      title: "Postorder (Left-Right-Root) Trace",
      summary: [
        "- **Postorder** visits **Left** subtree first, then **Right** subtree, and **Root last** (`L -> R -> Root`).",
        "- Trace on root `10`, left `20` (children `40, 50`), right `30` (right child `60`): `40 -> 50 -> 20 -> 60 -> 30 -> 10`.",
        "- The **last** element of any subtree's Postorder slice is always that subtree's **root**.",
      ].join("\n"),
      keyTrap: "When a node has no left child (only a right child), do not visit the node before its right child—Postorder still visits `Right` before `Root`.",
      mcq: {
        id: "su-t2e-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has root `P`, left child `Q` (with left `S`, right `T`; and `T` has left `U`), and right child `R` (with right `V`). What is its **Postorder** traversal?",
        options: [
          "S, T, U, Q, V, R, P",
          "S, U, T, Q, V, R, P",
          "S, U, T, Q, R, V, P",
          "P, Q, S, T, U, R, V",
        ],
        correctOptionIndex: 1,
        answer: "S, U, T, Q, V, R, P",
        explanation:
          "Left of `P`: `S`, then `T`'s left `U` then `T`, then `Q` -> `S, U, T, Q`. Right of `P`: `V` then `R` -> `V, R`. Finally `P` -> `S, U, T, Q, V, R, P`.",
        optionExplanations: [
          "Visits `T` before its left child `U`.",
          "Correct: `L -> R -> Root` at every node yields `S, U, T, Q, V, R, P`.",
          "Visits `R` before its right child `V`.",
          "This is the Preorder traversal.",
        ],
      },
    },
    {
      id: "su-t2e-2",
      title: "BST Postorder -> Derive Preorder",
      summary: [
        "- A **BST's Postorder** uniquely determines the BST: `root = post[last]`; elements `< root` form the **left** block, elements `> root` form the **right** block.",
        "- Output **`[root] + Pre(left) + Pre(right)`**.",
        "- Worked example: Post `[10, 25, 20, 35, 50, 40, 30]` -> root `30`, L `[10, 25, 20]` (`20, 10, 25`), R `[35, 50, 40]` (`40, 35, 50`) -> Pre `[30, 20, 10, 25, 40, 35, 50]`.",
      ].join("\n"),
      keyTrap: "Don't reverse Postorder to get Preorder—reversing `L-R-Root` gives `Root-R-L`, swapping the left and right subtrees!",
      mcq: {
        id: "su-t2e-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "The **Postorder** traversal of a Binary Search Tree is `[5, 18, 15, 10, 35, 50, 40, 25]`. What is its **Preorder** traversal?",
        options: [
          "[25, 40, 50, 35, 10, 15, 18, 5]",
          "[25, 10, 5, 15, 18, 40, 35, 50]",
          "[25, 10, 5, 18, 15, 40, 35, 50]",
          "[5, 10, 15, 18, 25, 35, 40, 50]",
        ],
        correctOptionIndex: 1,
        answer: "[25, 10, 5, 15, 18, 40, 35, 50]",
        explanation:
          "Root is `25` (last). Left `< 25`: `[5, 18, 15, 10]` -> root `10`, left `5`, right `[18, 15]` (root `15`, right `18`) -> Left Pre `[10, 5, 15, 18]`. Right `> 25`: `[35, 50, 40]` -> root `40`, left `35`, right `50` -> Right Pre `[40, 35, 50]`. Combined: `[25, 10, 5, 15, 18, 40, 35, 50]`.",
        optionExplanations: [
          "Reverses Postorder (`Root-R-L`), putting right subtree before left.",
          "Correct: `15` is the root of `[18, 15]` and `18` is its right child.",
          "Places `18` before `15`, treating `18` as parent of `15`.",
          "This is the sorted Inorder traversal.",
        ],
      },
    },
    {
      id: "su-t2e-3",
      title: "Postorder + Inorder -> Derive Preorder",
      summary: [
        "- **Algorithm**: `post[last]` is `root`; find `root` in `in` -> left slice of size `L`, right slice of size `R`.",
        "- First `L` items of `post` (`post[0 .. L-1]`) belong to the left subtree; next `R` items (`post[L .. L+R-1]`) belong to the right subtree.",
        "- Worked example: Post `[4, 5, 2, 6, 3, 1]`, In `[4, 2, 5, 1, 3, 6]` -> `1` splits L `[4, 2, 5]` (`Pre: 2, 4, 5`) and R `[3, 6]` (`Pre: 3, 6`) -> Pre `[1, 2, 4, 5, 3, 6]`.",
      ].join("\n"),
      keyTrap: "When scanning Postorder from right-to-left to build the tree, you MUST recurse on the **Right** subtree BEFORE the **Left** subtree (because `post` ends with `..., R_root, root`).",
      mcq: {
        id: "su-t2e-q3",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given **Postorder** `[D, G, E, B, F, C, A]` and **Inorder** `[D, B, G, E, A, C, F]`, what is the **Preorder** traversal of this binary tree?",
        options: [
          "A, B, D, E, G, C, F",
          "A, B, D, G, E, C, F",
          "A, C, F, B, D, E, G",
          "A, B, E, G, D, C, F",
        ],
        correctOptionIndex: 0,
        answer: "A, B, D, E, G, C, F",
        explanation:
          "Root `A` splits Inorder into L `[D, B, G, E]` (4) and R `[C, F]` (2). In L (Post `[D, G, E, B]`): root `B`, L `[D]`, R `[G, E]` (Post `[G, E]` -> root `E`, left `G`), so L Pre = `B, D, E, G`. In R (Post `[F, C]`): root `C`, right `F`, so R Pre = `C, F`. Combined: `A, B, D, E, G, C, F`.",
        optionExplanations: [
          "Correct: `E` is root of `[G, E]` and `G` is its left child, so `E` precedes `G` in Preorder.",
          "Puts `G` before `E`, which would make `G` the parent of `E`.",
          "Visits the right subtree `C, F` before the left subtree.",
          "Visits `E, G` before `D`.",
        ],
      },
    },
    {
      id: "su-t2e-4",
      title: "Postorder + Inorder: Identifying Subtree Roots",
      summary: [
        "- Let `L` = number of nodes left of `root` in Inorder, `R` = number of nodes right of `root` in Inorder.",
        "- If `L > 0`, the **left subtree's root** is `post[L - 1]`. If `R > 0`, the **right subtree's root** is `post[L + R - 1]` (just before `root`).",
        "- This lets you answer \"Who is the left/right child of the root?\" in `O(n)` without reconstructing the entire tree.",
      ].join("\n"),
      keyTrap: "Do NOT assume `post[last - 1]` is always the right child of the root—if `R == 0` (no right subtree), `post[last - 1]` is the **left** child!",
      mcq: {
        id: "su-t2e-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has **Postorder** `[1, 3, 2, 5, 7, 6, 4]` and **Inorder** `[1, 2, 3, 4, 5, 6, 7]`. What are the roots of the **left** and **right** subtrees of the global root?",
        options: [
          "Left root = 2, Right root = 6",
          "Left root = 1, Right root = 5",
          "Left root = 3, Right root = 7",
          "Left root = 2, Right root = 5",
        ],
        correctOptionIndex: 0,
        answer: "Left root = 2, Right root = 6",
        explanation:
          "Global root is `4` (`post[6]`). In Inorder, `4` splits into `L = 3` (`[1, 2, 3]`) and `R = 3` (`[5, 6, 7]`). Left root = `post[L - 1] = post[2] = 2`. Right root = `post[L + R - 1] = post[5] = 6`.",
        optionExplanations: [
          "Correct: `post[2] = 2` and `post[5] = 6`.",
          "`1` and `5` are the first elements of the left/right Postorder slices (deepest leaves), not roots.",
          "`3` and `7` are the rightmost leaves of each subtree, not roots.",
          "`5` is the left child of `6`, not the right child of `4`.",
        ],
      },
    },
    {
      id: "su-t2e-5",
      title: "Bottom-Up Applications of Postorder",
      summary: [
        "- **Deleting/Freeing a tree**: you must free `left` and `right` children before freeing `root` (otherwise you lose child pointers / leak memory).",
        "- **Subtree aggregation**: computing tree `height`, `size`, `diameter`, or `subtree sum` requires children's answers before computing the parent's.",
        "- Dependency resolution (build systems, package uninstall) naturally follows Postorder.",
      ].join("\n"),
      keyTrap: "Freeing `root` in Preorder (`delete root; free(root->left);`) is a **use-after-free** bug unless you save `left` and `right` pointers first.",
      mcq: {
        id: "su-t2e-q5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which traversal order is naturally required to **deallocate (free)** every node of a linked binary tree without saving temporary child pointers?",
        options: ["Preorder", "Inorder", "Postorder", "Level-Order"],
        correctOptionIndex: 2,
        answer: "Postorder",
        explanation:
          "Postorder deletes `node->left` and `node->right` first, then deletes `node` itself—ensuring no node is freed while its children still need to be accessed.",
        optionExplanations: [
          "Preorder frees `node` before visiting `left` and `right`, causing use-after-free.",
          "Inorder frees `node` before visiting `right`, losing `node->right`.",
          "Correct: children are freed bottom-up before their parent.",
          "Level-Order visits and frees parents before their children.",
        ],
      },
    },
    {
      id: "su-t2e-6",
      title: "Postfix (RPN) from Expression Tree & Evaluation",
      summary: [
        "- **Postorder** traversal of an Expression Tree produces **Postfix (Reverse Polish) notation**, eliminating all parentheses.",
        "- **Evaluation** (left-to-right with a value stack): push operands; on operator `op`, pop `b` (top) then `a` (second), push `a op b`.",
        "- Watch non-commutative operators (`-`, `/`): the **first** popped value `b` is the **right** operand!",
      ].join("\n"),
      keyTrap: "When evaluating `a - b` or `a / b` in Postfix, popping `b` first and computing `b - a` instead of `a - b` reverses the subtraction/division!",
      mcq: {
        id: "su-t2e-q6",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the value of the Postfix (Postorder) expression `8 2 / 3 - 4 *`?",
        options: ["1", "4", "-4", "16"],
        correctOptionIndex: 1,
        answer: "4",
        explanation:
          "Trace left-to-right:\n- `8, 2, /` -> `8 / 2 = 4`\n- `4, 3, -` -> `4 - 3 = 1`\n- `1, 4, *` -> `1 * 4 = 4`.",
        optionExplanations: [
          "`1` is the intermediate value before multiplying by `4`.",
          "Correct: `((8 / 2) - 3) * 4 = (4 - 3) * 4 = 4`.",
          "`-4` comes from reversing `4 - 3` to `3 - 4`.",
          "`16` ignores `- 3` or miscomputes `(8 / 2) * 4`.",
        ],
      },
    },
    {
      id: "su-t2e-7",
      title: "Iterative Postorder: 2 Stacks vs 1 Stack + `prev`",
      summary: [
        "- **2-Stack method**: run modified Preorder (`Root -> R -> L`) using `s1` (push `left` then `right`) and push popped nodes into `s2`; popping `s2` reverses `Root-R-L` into **`L-R-Root`** (`O(n)` space).",
        "- **1-Stack + `prev` pointer**: descend left; peek `top`—if `top->right == null || top->right == prev`, pop & visit `top` and set `prev = top`; else move to `top->right` (`O(h)` space).",
        "- 1-Stack + `prev` is preferred when space must stay `O(h)` instead of `O(n)`.",
      ].join("\n"),
      keyTrap: "In the 2-Stack Postorder algorithm, `s1` pushes `left` BEFORE `right` (unlike iterative Preorder!) so `s1` pops `right` first, producing `Root-R-L` which `s2` then reverses to `L-R-Root`.",
      mcq: {
        id: "su-t2e-q7",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the **2-stack** iterative Postorder traversal, why does Stack 2 (`s2`) end up holding all `n` nodes (`O(n)` space) rather than `O(h)`?",
        options: [
          "Because `s2` stores the reversed `Root -> Right -> Left` sequence of the entire tree before popping",
          "Because `s2` stores every `null` pointer",
          "Because `s1` never pops any node",
          "Because Postorder always requires `O(n)` space even recursively",
        ],
        correctOptionIndex: 0,
        answer: "Because `s2` stores the reversed `Root -> Right -> Left` sequence of the entire tree before popping",
        explanation:
          "Stack 1 generates `Root -> Right -> Left` and pushes every visited node onto Stack 2, so Stack 2 accumulates all `n` nodes (`O(n)` space) before printing.",
        optionExplanations: [
          "Correct: `s2` buffers all `n` nodes to reverse `Root-R-L` into `L-R-Root`.",
          "Null pointers are not pushed onto `s2`.",
          "`s1` pops every node once.",
          "Recursive Postorder and 1-stack+`prev` Postorder use `O(h)` space.",
        ],
      },
    },
    {
      id: "su-t2e-8",
      title: "Why Postorder Alone Cannot Determine a General Binary Tree",
      summary: [
        "- Like Preorder, a single Postorder sequence `[B, A]` only tells you `A` is the root; `B` could be `A`'s **left** child OR **right** child.",
        "- In general, **`C_n = (1/(n+1)) * C(2n, n)`** (the `n`-th Catalan number) structurally distinct binary trees share the exact same Postorder label sequence.",
        "- You need **Inorder + Postorder** (general binary tree) or **BST property + Postorder** (BST) to reconstruct uniquely.",
      ].join("\n"),
      keyTrap: "Do not confuse \"`n` unlabeled binary trees\" (`C_n`) with \"`n` labeled trees sharing one Postorder\"—both equal `C_n` because Postorder fixes the label at each position once the shape is chosen.",
      mcq: {
        id: "su-t2e-q8",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many structurally distinct binary trees with `n = 3` distinct nodes can produce the **exact same** Postorder traversal `[1, 2, 3]`?",
        options: ["2", "3", "5", "6"],
        correctOptionIndex: 2,
        answer: "5",
        explanation:
          "For any fixed Postorder of `n` nodes, every valid binary tree shape of `n` nodes corresponds to one unique labeling. The number of shapes is the 3rd Catalan number `C_3 = (1/4) * C(6, 3) = 20 / 4 = 5`.",
        optionExplanations: [
          "`2` is `C_2` (for `n = 2`), not `n = 3`.",
          "Misses 2 of the 5 Catalan shapes.",
          "Correct: `C_3 = 5` distinct binary trees share Postorder `[1, 2, 3]`.",
          "`6 = 3!` counts permutations, not binary tree shapes.",
        ],
      },
    },
  ],

  "dsa-tree-level-order": [
    {
      id: "su-t2f-1",
      title: "BFS Queue Level-by-Level Trace",
      summary: [
        "- **Level-Order traversal** uses a **FIFO Queue**: enqueue `root`; while non-empty, dequeue `u`, visit `u`, then enqueue `u->left` and `u->right` (if non-null).",
        "- Nodes are visited in non-decreasing order of **depth** (`0, 1, 2, ...`) and **left-to-right** within each depth.",
        "- Trace on `1(2(4, 5), 3(null, 6))`: `q=[1]` -> pop `1`, push `2, 3` -> pop `2`, push `4, 5` -> pop `3`, push `6` -> output `1, 2, 3, 4, 5, 6`.",
      ].join("\n"),
      keyTrap: "Using a **Stack** instead of a Queue turns Level-Order into DFS (`Root-Right-Left`), NOT BFS.",
      mcq: {
        id: "su-t2f-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has root `10`, left child `20` (with right child `40`), and right child `30` (with left child `50`, right child `60`). What is its **Level-Order** traversal?",
        options: [
          "10, 20, 40, 30, 50, 60",
          "10, 20, 30, 40, 50, 60",
          "10, 30, 20, 60, 50, 40",
          "40, 20, 10, 50, 30, 60",
        ],
        correctOptionIndex: 1,
        answer: "10, 20, 30, 40, 50, 60",
        explanation:
          "Level 0: `[10]`; Level 1: `[20, 30]`; Level 2: `[40, 50, 60]`. Reading level-by-level left-to-right gives `10, 20, 30, 40, 50, 60`.",
        optionExplanations: [
          "This is Preorder (`Root-L-R`).",
          "Correct: visits depth 0, then depth 1, then depth 2.",
          "Visits right-to-left on each level.",
          "This is Inorder (`L-Root-R`).",
        ],
      },
    },
    {
      id: "su-t2f-2",
      title: "Max Queue Width: ceil(n/2) on CBT",
      summary: [
        "- The auxiliary space of Level-Order BFS is **`O(w)`**, where `w` is the maximum width (number of nodes at any single level).",
        "- On a **Complete / Full Binary Tree** of `n` nodes, the last level holds up to **`ceil(n / 2)`** leaves, so queue space is **`O(n)`** (`~n/2`).",
        "- On a **skewed** tree, width `w = 1`, so BFS queue space is **`O(1)`**—the exact opposite of DFS (`O(n)` on skewed, `O(log n)` on balanced)!",
      ].join("\n"),
      keyTrap: "Balanced tree: DFS uses `O(log n)` space while BFS uses `O(n)`. Skewed tree: DFS uses `O(n)` space while BFS uses `O(1)`!",
      mcq: {
        id: "su-t2f-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For a **Complete Binary Tree** with `n = 127` nodes, what is the maximum number of nodes present in the BFS queue at the start of the last level?",
        options: ["7", "32", "64", "127"],
        correctOptionIndex: 2,
        answer: "64",
        explanation:
          "A CBT with `127 = 2^7 - 1` nodes is a Perfect Binary Tree of 7 levels (`0..6`). Level `6` contains `2^6 = 64 = ceil(127 / 2)` leaves, which all sit in the queue at once.",
        optionExplanations: [
          "`7` is the number of levels (height + 1), not the max queue width.",
          "`32` is level 5's width, before the last level.",
          "Correct: `ceil(127 / 2) = 64`.",
          "`127` is the total node count across all 7 levels.",
        ],
      },
    },
    {
      id: "su-t2f-3",
      title: "Level-Count Loop (`size = q.size()`)",
      summary: [
        "- To group nodes into separate level arrays (`vector<vector<int>>`), snapshot **`int sz = q.size();`** before the inner `for` loop.",
        "- Process exactly `sz` nodes in the inner loop (their children are pushed for the *next* level, not counted in `sz`).",
        "- This avoids pushing `null` delimiters and cleanly tracks current depth `level`.",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: "while (!q.empty()) {\n  int sz = q.size();\n  vector<int> level;\n  for (int i = 0; i < sz; i++) {\n    Node* u = q.front(); q.pop();\n    level.push_back(u->val);\n    if (u->left) q.push(u->left);\n    if (u->right) q.push(u->right);\n  }\n  ans.push_back(level);\n}",
      },
      keyTrap: "Writing `for (int i = 0; i < q.size(); i++)` directly in the loop header re-evaluates `q.size()` as children are pushed and merges all levels into one!",
      mcq: {
        id: "su-t2f-q3",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A programmer writes `for (int i = 0; i < q.size(); i++)` instead of saving `int sz = q.size();` before the loop. What happens?",
        options: [
          "The loop terminates early after visiting only the root",
          "`q.size()` grows dynamically as children are pushed, merging multiple levels into a single `level` vector",
          "It causes an infinite loop even on a finite tree",
          "It visits nodes in right-to-left order",
        ],
        correctOptionIndex: 1,
        answer: "`q.size()` grows dynamically as children are pushed, merging multiple levels into a single `level` vector",
        explanation:
          "Each iteration pops 1 node (`-1`) and pushes up to 2 children (`+2`), so `q.size()` changes mid-loop and the `for` loop drains the entire tree into one `level`.",
        optionExplanations: [
          "It visits more nodes, not fewer, because `q.size()` increases.",
          "Correct: without snapshotting `sz`, level boundaries are lost.",
          "The tree is finite, so `q` eventually empties and terminates.",
          "Queue order remains left-to-right.",
        ],
      },
    },
    {
      id: "su-t2f-4",
      title: "Zigzag (Spiral) Level-Order Traversal",
      summary: [
        "- **Zigzag level order** alternates direction: Level `0` is **left-to-right**, Level `1` is **right-to-left**, Level `2` is **left-to-right**, etc.",
        "- **Cleanest implementation**: keep the standard BFS queue left-to-right, pre-allocate `vector<int> row(sz)`, and write at index `leftToRight ? i : (sz - 1 - i)`.",
        "- Alternative: 2 stacks (`s1` pushes `L` then `R`; `s2` pushes `R` then `L`), both `O(n)` time and `O(n)` space.",
      ].join("\n"),
      keyTrap: "When using a single Queue, NEVER change the enqueue order of `left`/`right` per level—always enqueue `left` then `right`, and only reverse the output placement!",
      mcq: {
        id: "su-t2f-q4",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For a Perfect Binary Tree with Level-Order `[1, 2, 3, 4, 5, 6, 7]`, what is its **Zigzag** (left-to-right on level 0, right-to-left on level 1) traversal?",
        options: [
          "[1, 2, 3, 7, 6, 5, 4]",
          "[1, 3, 2, 4, 5, 6, 7]",
          "[1, 3, 2, 7, 6, 5, 4]",
          "[1, 2, 3, 4, 5, 6, 7]",
        ],
        correctOptionIndex: 1,
        answer: "[1, 3, 2, 4, 5, 6, 7]",
        explanation:
          "Level 0 (L->R): `[1]`. Level 1 (R->L): `[3, 2]`. Level 2 (L->R): `[4, 5, 6, 7]`. Combined: `[1, 3, 2, 4, 5, 6, 7]`.",
        optionExplanations: [
          "Reverses level 2 instead of level 1.",
          "Correct: level 1 is reversed to `3, 2`, level 2 stays `4, 5, 6, 7`.",
          "Reverses both level 1 and level 2.",
          "Standard Level-Order without zigzag alternation.",
        ],
      },
    },
    {
      id: "su-t2f-5",
      title: "Right-Side & Left-Side View via Level-Order",
      summary: [
        "- **Left-side view**: the **first** node (`i == 0`) of each level in standard left-to-right BFS.",
        "- **Right-side view**: the **last** node (`i == sz - 1`) of each level in standard left-to-right BFS.",
        "- Works identically even when the rightmost node at a deeper level is inside the **left** subtree (e.g., right subtree is shallower).",
      ].join("\n"),
      keyTrap: "Walking only down `root->right` does NOT give the right-side view—if the left subtree is taller than the right subtree, the deeper levels' rightmost nodes come from the left subtree!",
      mcq: {
        id: "su-t2f-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has root `1`, left child `2` (with right child `4`, and `4` has left child `5`), and right child `3` (leaf). What is the **Right-Side View** of this tree?",
        options: ["[1, 3]", "[1, 3, 4, 5]", "[1, 2, 4, 5]", "[1, 3, 4]"],
        correctOptionIndex: 1,
        answer: "[1, 3, 4, 5]",
        explanation:
          "Levels: L0=`[1]` (last `1`), L1=`[2, 3]` (last `3`), L2=`[4]` (last `4`), L3=`[5]` (last `5`). Right-Side View = `[1, 3, 4, 5]`.",
        optionExplanations: [
          "Stops at leaf `3` and misses deeper nodes `4` and `5` visible from the right.",
          "Correct: last node of each level is `1, 3, 4, 5`.",
          "Picks `2` instead of `3` at level 1.",
          "Misses level 3 node `5`.",
        ],
      },
    },
    {
      id: "su-t2f-6",
      title: "Checking Complete Binary Tree via First-Null Rule",
      summary: [
        "- Run Level-Order BFS enqueueing **`null` children** too.",
        "- Once the **first `null`** is dequeued (`seenNull = true`), **no non-null node** may ever be dequeued afterward.",
        "- If a non-null node appears after a `null`, the tree has a hole and is **NOT** a Complete Binary Tree (`O(n)` time, `O(n)` space).",
      ].join("\n"),
      keyTrap: "Counting total nodes `n` is not enough; you must check that no non-null node follows a `null` in BFS order.",
      mcq: {
        id: "su-t2f-q6",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "During a Level-Order BFS (that enqueues `null` children) to test if a binary tree is **Complete**, when should the algorithm immediately return `false`?",
        options: [
          "As soon as the first `null` node is dequeued",
          "If a non-null node is dequeued after a `null` node has already been seen",
          "If a node has a left child but no right child",
          "If the tree height exceeds `log2(n)`",
        ],
        correctOptionIndex: 1,
        answer: "If a non-null node is dequeued after a `null` node has already been seen",
        explanation:
          "In a Complete Binary Tree, all non-null nodes are contiguous at the start of Level-Order; seeing any non-null node after a `null` proves a gap exists.",
        optionExplanations: [
          "The last level's leaves naturally produce `null` children at the end of BFS.",
          "Correct: a non-null node after `null` violates left-to-right completeness.",
          "A CBT is allowed to have one node with a left child and no right child.",
          "A CBT has height `floor(log2 n)`, which is a consequence, not the direct BFS rule.",
        ],
      },
    },
    {
      id: "su-t2f-7",
      title: "Finding Minimum Depth Faster Than DFS",
      summary: [
        "- **Minimum depth** is the number of nodes along the shortest path from `root` to the nearest **leaf**.",
        "- **Level-Order BFS** returns the exact depth the instant it encounters the **first leaf** (`left == null && right == null`), without exploring deeper subtrees.",
        "- By contrast, DFS must explore the entire tree (`O(n)`) even if the right child of the root is already a leaf!",
      ].join("\n"),
      keyTrap: "For a node with **one** child (`left == null`, `right != null`), `minDepth` is `1 + minDepth(right)`, NOT `1 + 0 = 1`—a null branch is NOT a leaf!",
      mcq: {
        id: "su-t2f-q7",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has `1,000,000` nodes in its left subtree (depth `20`) and a single leaf as `root->right` (depth `2`). Why is **Level-Order BFS** preferred over DFS for finding **minimum depth**?",
        options: [
          "BFS uses `O(1)` space on balanced trees",
          "BFS stops immediately at depth `2` upon seeing `root->right`, visiting only 3 nodes instead of 1,000,000",
          "DFS cannot compute minimum depth correctly",
          "BFS runs in `O(1)` worst-case time on all trees",
        ],
        correctOptionIndex: 1,
        answer: "BFS stops immediately at depth `2` upon seeing `root->right`, visiting only 3 nodes instead of 1,000,000",
        explanation:
          "BFS explores shallowest depths first, so it terminates as soon as the nearest leaf (`root->right`) is dequeued at level 2.",
        optionExplanations: [
          "BFS uses `O(n)` space on balanced trees.",
          "Correct: early termination at the shallowest leaf avoids traversing deep subtrees.",
          "DFS computes it correctly, just slower in the asymmetric case.",
          "Worst-case BFS is `O(n)` when all leaves are at the bottom.",
        ],
      },
    },
  ],

  "dsa-tree-bst-insert": [
    {
      id: "su-t2g-1",
      title: "Recursive vs Iterative O(1)-Space BST Insert",
      summary: [
        "- **Recursive insert**: `if (!root) return new Node(k); if (k < root->val) root->left = insert(root->left, k); else root->right = insert(root->right, k);` (`O(h)` stack space).",
        "- **Iterative insert**: walk `curr` down with a `prev` trailing pointer until `curr == nullptr`, then attach `new Node(k)` to `prev->left` or `prev->right` (**`O(1)`** auxiliary space).",
        "- Both run in **`O(h)`** time (`O(log n)` balanced, `O(n)` skewed).",
      ].join("\n"),
      keyTrap: "In iterative BST insert, if you don't track `prev` (the parent), when `curr` becomes `nullptr` you have lost the parent pointer needed to attach the new node!",
      mcq: {
        id: "su-t2g-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the auxiliary space complexity of **iterative** vs **recursive** insertion into an unbalanced BST of height `h`?",
        options: [
          "Iterative: O(h), Recursive: O(h)",
          "Iterative: O(1), Recursive: O(h)",
          "Iterative: O(1), Recursive: O(1)",
          "Iterative: O(log n), Recursive: O(n)",
        ],
        correctOptionIndex: 1,
        answer: "Iterative: O(1), Recursive: O(h)",
        explanation:
          "Iterative insertion uses only two pointers (`curr` and `prev`) in `O(1)` extra space, whereas recursion pushes `h + 1` frames onto the call stack (`O(h)`).",
        optionExplanations: [
          "Iterative insertion does not use a stack.",
          "Correct: `O(1)` for iterative vs `O(h)` call stack for recursive.",
          "Recursive insertion requires `O(h)` call-stack space.",
          "Unbalanced height `h` can be `n`, not `log n`.",
        ],
      },
    },
    {
      id: "su-t2g-2",
      title: "New Node Is Always Inserted as a Leaf",
      summary: [
        "- Standard (unbalanced) BST insertion walks down until hitting a **`null`** child pointer and places the new key there.",
        "- Therefore, every newly inserted key **always** starts as a **leaf node** (`left == null && right == null`)—existing internal nodes are never shifted.",
        "- Only self-balancing BSTs (AVL/RB) or Splay trees change internal positions via rotations after insertion.",
      ].join("\n"),
      keyTrap: "In a standard BST, inserting a key between `min` and `max` (e.g., `25` between `20` and `30`) still places `25` at a **leaf** at the bottom, never in the middle of an edge.",
      mcq: {
        id: "su-t2g-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a standard (non-self-balancing) Binary Search Tree, where is a newly inserted distinct key ALWAYS placed?",
        options: [
          "As a new root of the tree",
          "As a leaf node at the `null` link where the search terminated",
          "Spliced between its inorder predecessor and successor",
          "At the shallowest available `null` slot in level-order",
        ],
        correctOptionIndex: 1,
        answer: "As a leaf node at the `null` link where the search terminated",
        explanation:
          "BST insertion follows the search path until it reaches `null`, creating a new leaf node at that exact spot.",
        optionExplanations: [
          "Only root-insertion / Splay trees move new keys to the root.",
          "Correct: standard BST insert always attaches a new leaf.",
          "Standard BSTs never split existing edges or rewire internal nodes on insert.",
          "Level-order insertion is for heaps/CBTs, not BSTs.",
        ],
      },
    },
    {
      id: "su-t2g-3",
      title: "Duplicates Handling in BSTs",
      summary: [
        "- **Strict BST definition**: keys are **distinct**; inserting an existing key is a no-op (or updates its associated value).",
        "- **Multiset conventions** (when duplicates are allowed): consistently send `k == node->val` either always **right** (`k >= node->val`) or always **left** (`k <= node->val`), or store a `count` field at each node.",
        "- Storing a `count` field preserves `O(h)` height without creating long chains of equal keys.",
      ].join("\n"),
      keyTrap: "If a BST allows duplicates using `k >= node->val` (always right), then **search** for all occurrences cannot stop at the first match—it must continue into the right subtree.",
      mcq: {
        id: "su-t2g-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which duplicate-handling strategy in a BST avoids increasing the tree height `h` when the same key is inserted `10,000` times?",
        options: [
          "Always insert duplicates into the right subtree",
          "Always insert duplicates into the left subtree",
          "Maintain a `count` (frequency) field inside the existing node",
          "Alternate between left and right subtrees",
        ],
        correctOptionIndex: 2,
        answer: "Maintain a `count` (frequency) field inside the existing node",
        explanation:
          "Incrementing `node->count` keeps only one node per distinct key, so height does not grow with duplicate insertions.",
        optionExplanations: [
          "Creates a right-skewed chain of length `10,000`.",
          "Creates a left-skewed chain of length `10,000`.",
          "Correct: frequency counter keeps tree height unaffected by duplicates.",
          "Alternating breaks the BST invariant (`left < root < right` or `<=` / `>=`).",
        ],
      },
    },
    {
      id: "su-t2g-4",
      title: "Sorted Input Insertion -> Skewed O(n^2) Total",
      summary: [
        "- Inserting `n` keys in **strictly ascending** (or descending) order into an unbalanced BST creates a degenerate **skewed** tree (linked list) of height `n - 1`.",
        "- The `k`-th insertion (`1 <= k <= n`) traverses `k - 1` nodes, so total insertion work is `0 + 1 + 2 + ... + (n - 1) = n(n - 1) / 2 =` **`Theta(n^2)`**.",
        "- Even a **zig-zag** sorted order (`1, n, 2, n-1, ...`) produces a height-`n` degenerate chain!",
      ].join("\n"),
      keyTrap: "Not just ascending/descending! Alternating `min, max, min+1, max-1, ...` also produces a `Theta(n)`-height BST and `Theta(n^2)` total insertion time.",
      mcq: {
        id: "su-t2g-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Inserting `n` keys in **descending** order `[n, n-1, ..., 1]` one by one into an initially empty unbalanced BST takes what **total** time complexity?",
        options: ["Theta(n)", "Theta(n log n)", "Theta(n^2)", "Theta(2^n)"],
        correctOptionIndex: 2,
        answer: "Theta(n^2)",
        explanation:
          "Each new key is smaller than all previous keys, forming a left-skewed chain. Total comparisons = `0 + 1 + ... + (n - 1) = n(n - 1)/2 = Theta(n^2)`.",
        optionExplanations: [
          "Only inserting a single key into a 1-node tree is `O(1)`; `n` skewed inserts sum to `n(n-1)/2`.",
          "`Theta(n log n)` requires a balanced tree (AVL/Red-Black).",
          "Correct: `Theta(n^2)` total comparisons.",
          "Exponential time does not occur in BST insertion.",
        ],
      },
    },
    {
      id: "su-t2g-5",
      title: "Random Insert Expected O(log n) Height",
      summary: [
        "- If `n` distinct keys are inserted in a **uniformly random permutation** into a standard BST, the expected height is **`O(log n)`** (specifically `~4.311 ln n ≈ 2.988 log2 n`).",
        "- Average insertion and search time is therefore **`O(log n)`**, mirroring randomized Quicksort's expected recursion depth.",
        "- However, worst-case height remains **`O(n)`** if the input happens to be sorted or nearly sorted.",
      ].join("\n"),
      keyTrap: "Random BST height is `O(log n)` in **expectation**, NOT a worst-case guarantee—sorted inputs still trigger `O(n)` height.",
      mcq: {
        id: "su-t2g-q5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the **expected** height of an unbalanced BST constructed by inserting `n` distinct keys in a uniformly random order?",
        options: ["O(1)", "O(sqrt(n))", "O(log n)", "O(n)"],
        correctOptionIndex: 2,
        answer: "O(log n)",
        explanation:
          "By the same probabilistic analysis as Randomized Quicksort, a random insertion order yields expected height `Theta(log n)`.",
        optionExplanations: [
          "A binary tree of `n` nodes must have height at least `floor(log2 n)`.",
          "`O(sqrt(n))` is larger than the expected `O(log n)` height.",
          "Correct: expected height is `O(log n)`.",
          "`O(n)` is the worst-case height, not the expected height.",
        ],
      },
    },
    {
      id: "su-t2g-6",
      title: "Parent Pointer Tracking During Insert",
      summary: [
        "- In a 3-pointer BST (`left`, `right`, `parent`), iterative insert maintains `prev` (trailing `curr`).",
        "- After creating `Node* node = new Node(k)`, set **`node->parent = prev`**; if `prev == nullptr`, `root = node`.",
        "- This ensures `root->parent == nullptr` and every other node points back to its exact parent.",
      ].join("\n"),
      keyTrap: "When inserting into an **empty** BST (`root == nullptr`), `prev` is `nullptr`—you must handle `prev == nullptr` before dereferencing `prev->val`!",
      mcq: {
        id: "su-t2g-q6",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In an iterative BST insert with `prev` trailing `curr`, `curr` starts at `root` and `prev` starts at `nullptr`. After the `while (curr != nullptr)` loop ends, what must be checked first?",
        options: [
          "Whether `curr->val == key`",
          "Whether `prev == nullptr` (meaning the tree was empty and the new node becomes `root`)",
          "Whether `prev->left == prev->right`",
          "Whether `key < curr->val`",
        ],
        correctOptionIndex: 1,
        answer: "Whether `prev == nullptr` (meaning the tree was empty and the new node becomes `root`)",
        explanation:
          "If the tree was initially empty, the `while` loop never executes and `prev` remains `nullptr`. Checking `prev == nullptr` avoids a null-pointer dereference and sets `root`.",
        optionExplanations: [
          "`curr` is guaranteed `nullptr` after the `while (curr != nullptr)` loop!",
          "Correct: handles the empty-tree base case safely.",
          "Checks nothing useful and crashes if `prev == nullptr`.",
          "`curr` is `nullptr` after the loop, so `curr->val` segfaults.",
        ],
      },
    },
    {
      id: "su-t2g-7",
      title: "Different Insertion Orders: Same vs Different BST Shapes",
      summary: [
        "- Two different insertion orders produce the **exact same BST** iff their **level-order** (or **Preorder**) sequences are identical—i.e., every parent is inserted before its children.",
        "- Example: `[20, 10, 30]` and `[20, 30, 10]` produce the **same** BST (`20` root, `10` left, `30` right).",
        "- For a fixed BST of `n` nodes, the number of insertion permutations that build that exact shape is `n! / prod(subtree_size(u))`.",
      ].join("\n"),
      keyTrap: "Swapping the insertion order of siblings (`10` and `30` after `20`) gives the **same** BST, but inserting `10` before `20` gives a **different** BST (`10` becomes root).",
      mcq: {
        id: "su-t2g-q7",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which insertion sequence produces the **EXACT same** BST structure as inserting `[50, 30, 70, 20, 40]`?",
        options: [
          "[30, 50, 70, 20, 40]",
          "[50, 70, 30, 40, 20]",
          "[50, 20, 30, 40, 70]",
          "[20, 30, 40, 50, 70]",
        ],
        correctOptionIndex: 1,
        answer: "[50, 70, 30, 40, 20]",
        explanation:
          "In `[50, 30, 70, 20, 40]`, `50` is root, `30` is left of `50` (with children `20, 40`), and `70` is right of `50`. In `[50, 70, 30, 40, 20]`, `50` is inserted first, `30` before `20` and `40`, and `70` as right child of `50`—producing the identical tree!",
        optionExplanations: [
          "Makes `30` the root instead of `50`.",
          "Correct: every ancestor is still inserted before its descendants.",
          "Makes `20` the left child of `50`, with `30` as `20`'s right child.",
          "Makes `20` the root (right-skewed chain).",
        ],
      },
    },
  ],

  "dsa-tree-bst-search": [
    {
      id: "su-t2h-1",
      title: "Binary Comparison Pruning One Subtree",
      summary: [
        "- At each node `curr`, compare `key` with `curr->val`: if equal, return `curr`; if `key < curr->val`, discard the entire **right** subtree and move to `curr->left`; else discard **left** and move to `curr->right`.",
        "- Because **one whole subtree** is pruned at every step, search visits at most `h + 1` nodes (one root-to-leaf path), never `O(n)` unless skewed.",
        "- This relies strictly on the BST invariant: all keys in `left` `< curr->val <` all keys in `right`.",
      ].join("\n"),
      keyTrap: "The BST invariant must hold **globally** for all descendants in a subtree, not just immediate children (`left->val < root->val < right->val` is NOT sufficient).",
      mcq: {
        id: "su-t2h-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does searching for `key = 19` in a valid BST rooted at `20` never inspect any node in `20`'s right subtree?",
        options: [
          "Because the right subtree is always shorter than the left subtree",
          "Because every key in `20`'s right subtree is strictly greater than `20`, so `19` cannot exist there",
          "Because BST search checks leaves before internal nodes",
          "Because `19` is odd and `20` is even",
        ],
        correctOptionIndex: 1,
        answer: "Because every key in `20`'s right subtree is strictly greater than `20`, so `19` cannot exist there",
        explanation:
          "The global BST property guarantees every descendant in `root->right` is `> 20`, safely pruning the entire right subtree.",
        optionExplanations: [
          "Subtree heights are unrelated to key comparison pruning.",
          "Correct: global BST ordering eliminates the right subtree in one comparison.",
          "BST search starts at the root, not at leaves.",
          "Parity has nothing to do with BST search.",
        ],
      },
    },
    {
      id: "su-t2h-2",
      title: "BST Search Time: Best O(1), Avg O(log n), Worst O(n)",
      summary: [
        "- **Best case**: `O(1)` when the target key is at the **root**.",
        "- **Average case** (random/balanced BST): `O(log n)` comparisons.",
        "- **Worst case** (skewed BST, `h = n - 1`): **`O(n)`** comparisons.",
      ].join("\n"),
      keyTrap: "Don't automatically answer `O(log n)` for BST search—always check whether the question specifies a **balanced** BST or a **general/unbalanced** BST (worst case `O(n)`).",
      mcq: {
        id: "su-t2h-q2",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What are the **best-case** and **worst-case** time complexities of searching for a key in an unbalanced Binary Search Tree with `n` nodes?",
        options: [
          "Best: O(log n), Worst: O(n)",
          "Best: O(1), Worst: O(log n)",
          "Best: O(1), Worst: O(n)",
          "Best: O(log n), Worst: O(n log n)",
        ],
        correctOptionIndex: 2,
        answer: "Best: O(1), Worst: O(n)",
        explanation:
          "If the key is at the root, search finishes in `1` comparison (`O(1)`). In a skewed tree of `n` nodes, searching for the deepest node or a missing key takes `O(n)`.",
        optionExplanations: [
          "Best case is `O(1)` at the root, not `O(log n)`.",
          "Worst case of an unbalanced BST is `O(n)`, not `O(log n)`.",
          "Correct: `O(1)` best, `O(n)` worst.",
          "BST search never exceeds `O(n)`.",
        ],
      },
    },
    {
      id: "su-t2h-3",
      title: "Unsuccessful Search Terminates at Null",
      summary: [
        "- An **unsuccessful search** for key `k` follows the exact same path as inserting `k` and terminates upon reaching **`nullptr`**.",
        "- The last non-null node visited before `nullptr` is either the **floor** (if we went right) or the **ceil** (if we went left) of `k`.",
        "- In a skewed tree, an unsuccessful search still visits all `n` nodes (`O(n)`).",
      ].join("\n"),
      keyTrap: "A BST search can ONLY conclude a key is absent after reaching `nullptr`—never stop early at a leaf without checking its value.",
      mcq: {
        id: "su-t2h-q3",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A BST has root `50`, left `30` (`20, 40`), right `70` (`60, 80`). Which sequence of nodes is visited during an **unsuccessful** search for `35`?",
        options: [
          "50 -> 30 -> 40 -> null",
          "50 -> 30 -> 20 -> null",
          "50 -> 30 -> 40 -> 60 -> null",
          "50 -> 70 -> 60 -> null",
        ],
        correctOptionIndex: 0,
        answer: "50 -> 30 -> 40 -> null",
        explanation:
          "`35 < 50` (go left to `30`) -> `35 > 30` (go right to `40`) -> `35 < 40` (go left to `null`).",
        optionExplanations: [
          "Correct: `50 -> 30 -> 40 -> null`.",
          "`35 > 30`, so search goes right to `40`, not left to `20`.",
          "Search cannot jump from `40` to `60` in the right subtree.",
          "`35 < 50`, so search never enters `70`.",
        ],
      },
    },
    {
      id: "su-t2h-4",
      title: "Iterative vs Recursive Search Space: O(1) vs O(h)",
      summary: [
        "- **Iterative search** (`while (curr)`) is tail-iterative and requires **`O(1)`** auxiliary space.",
        "- **Recursive search** pushes a stack frame at each level, using **`O(h)`** space unless the compiler applies Tail Call Optimization (TCO).",
        "- For deep unbalanced BSTs, iterative search is both faster (no call overhead) and immune to stack overflow.",
      ].join("\n"),
      keyTrap: "Do not assume all languages optimize tail recursion—Python and Java do NOT perform TCO, so recursive BST search uses `O(h)` stack space there.",
      mcq: {
        id: "su-t2h-q4",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why is **iterative** BST search generally preferred over recursive BST search in production systems (e.g., C++/Java/Python)?",
        options: [
          "Iterative search has better Big-O time complexity (`O(1)` vs `O(h)`)",
          "Iterative search uses `O(1)` auxiliary space and avoids `O(h)` call-stack frames",
          "Recursive search cannot return boolean results",
          "Iterative search works even on unsorted binary trees",
        ],
        correctOptionIndex: 1,
        answer: "Iterative search uses `O(1)` auxiliary space and avoids `O(h)` call-stack frames",
        explanation:
          "Both take `O(h)` time, but iterative search uses constant `O(1)` space without risking stack overflow on tall trees.",
        optionExplanations: [
          "Both have `O(h)` time complexity.",
          "Correct: `O(1)` space vs `O(h)` call-stack space.",
          "Recursive search easily returns booleans or node pointers.",
          "Both require the BST property to prune subtrees.",
        ],
      },
    },
    {
      id: "su-t2h-5",
      title: "Floor, Ceil & Lower_Bound in a BST",
      summary: [
        "- **Floor(`k`)**: largest key in BST `<= k`. Walk down: if `curr->val == k` return `k`; if `curr->val < k`, record `ans = curr->val` and go **right**; else go **left**.",
        "- **Ceil(`k`) / `lower_bound(k)`**: smallest key in BST `>= k`. If `curr->val == k` return `k`; if `curr->val > k`, record `ans = curr->val` and go **left**; else go **right**.",
        "- Both run in **`O(h)`** time and **`O(1)`** iterative space.",
      ].join("\n"),
      keyTrap: "When computing `Floor(k)` and `curr->val < k`, you must **update `ans`** before moving right—otherwise if the right subtree has only keys `> k`, you'd lose `curr->val`!",
      mcq: {
        id: "su-t2h-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a BST containing keys `[10, 20, 30, 40, 50, 60]` (rooted at `30`, left `20(10, null)`, right `50(40, 60)`), what are `Floor(35)` and `Ceil(35)`?",
        options: [
          "Floor = 30, Ceil = 40",
          "Floor = 40, Ceil = 30",
          "Floor = 20, Ceil = 50",
          "Floor = 30, Ceil = 50",
        ],
        correctOptionIndex: 0,
        answer: "Floor = 30, Ceil = 40",
        explanation:
          "Start at `30 < 35` -> `floor = 30`, go right to `50 > 35` -> `ceil = 50`, go left to `40 > 35` -> `ceil = 40`, go left to `null`. Result: `Floor = 30, Ceil = 40`.",
        optionExplanations: [
          "Correct: largest `<= 35` is `30`, smallest `>= 35` is `40`.",
          "Swaps floor and ceil.",
          "Misses `30` and `40` along the search path.",
          "Fails to update `ceil` from `50` to `40` when visiting `40`.",
        ],
      },
    },
    {
      id: "su-t2h-6",
      title: "Predecessor vs Successor of a Key Not Present",
      summary: [
        "- For a key `k` **not** in the BST, its **inorder predecessor** is `Floor(k)` (largest key `< k`) and its **inorder successor** is `Ceil(k)` (smallest key `> k`).",
        "- Notice that the search path for `k` passes through **both** the predecessor and successor (as the last node where we turned right, and the last node where we turned left)!",
        "- Thus, finding both predecessor and successor for a missing key takes a single `O(h)` pass.",
      ].join("\n"),
      keyTrap: "If `k` is smaller than ALL keys in the BST, it has **no predecessor** (`null`), and its successor is the BST's minimum key.",
      mcq: {
        id: "su-t2h-q6",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "When searching for a key `k` that is **not present** in a BST, how can you identify its **inorder successor** directly from the root-to-null search path?",
        options: [
          "The last node where the search branched right",
          "The last node where the search branched left",
          "Always the parent of the null pointer",
          "Always the root of the BST",
        ],
        correctOptionIndex: 1,
        answer: "The last node where the search branched left",
        explanation:
          "Every time we branch left at node `u`, we know `u->val > k`. The deepest (last) such node `u` is the tightest upper bound on `k`, i.e., its inorder successor.",
        optionExplanations: [
          "The last node where we branched right (`u->val < k`) is the inorder **predecessor**.",
          "Correct: the deepest left-turn ancestor is the smallest key `> k`.",
          "If the search ends by branching right from `parent`, `parent < k`, so `parent` is the predecessor, not successor.",
          "Only true if `k` is the maximum key in the left subtree and `root` is the tightest upper bound.",
        ],
      },
    },
    {
      id: "su-t2h-7",
      title: "Why Sorted Array Binary Search Beats Unbalanced BST in Cache",
      summary: [
        "- Both **Binary Search** on a sorted array and search in a balanced BST run in **`O(log n)`** comparisons.",
        "- However, a sorted array has **zero pointer overhead** (`2 * ptr` saved per item) and high **spatial cache locality** in the final `~4` comparisons (which all land in the same `64`-byte cache line!).",
        "- Trade-off: sorted arrays cost `O(n)` to insert/delete, whereas BSTs support `O(log n)` dynamic updates.",
      ].join("\n"),
      keyTrap: "Binary search on a sorted array wins on **static read-only** lookups, but loses badly (`O(n)` shift) on frequent insertions/deletions.",
      mcq: {
        id: "su-t2h-q7",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For a **static** (read-only) dataset of `1,000,000` integers, why is **Binary Search on a sorted array** faster in practice than searching a balanced pointer-based BST?",
        options: [
          "Array binary search has `O(1)` time complexity",
          "Sorted arrays avoid pointer overhead and pointer-chasing cache misses, especially in the final steps within one cache line",
          "BST search cannot use binary comparisons",
          "Sorted arrays support `O(1)` insertions",
        ],
        correctOptionIndex: 1,
        answer: "Sorted arrays avoid pointer overhead and pointer-chasing cache misses, especially in the final steps within one cache line",
        explanation:
          "Contiguous array layout eliminates `2` pointers per element and keeps the last several binary-search probes inside a single L1 cache line.",
        optionExplanations: [
          "Binary search is `O(log n)`, not `O(1)`.",
          "Correct: zero pointer overhead and superior cache locality.",
          "BST search is literally binary comparison at each node.",
          "Sorted arrays require `O(n)` shifting on insert.",
        ],
      },
    },
  ],

  "dsa-tree-bst-delete": [
    {
      id: "su-t2i-1",
      title: "Case 1: Deleting a Leaf Node",
      summary: [
        "- If target node `u` has **no children** (`u->left == null && u->right == null`), simply unlink `u` from its parent (`nullptr`) and `delete u`.",
        "- No key replacement or subtree restructuring is needed; the BST invariant remains intact.",
        "- If `u` is also the `root`, `root` becomes `nullptr`.",
      ].join("\n"),
      keyTrap: "In recursive `Node* del(Node* root, int k)`, returning `nullptr` to the caller (`root->left = del(root->left, k)`) is what actually unlinks the leaf—calling `delete root` alone leaves a dangling pointer in the parent!",
      mcq: {
        id: "su-t2i-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "When deleting a **leaf** node `u` from a BST, what structural change is required?",
        options: [
          "Replace `u` with its inorder successor",
          "Replace `u` with its inorder predecessor",
          "Set the parent's pointer to `u` to `null` and free `u`",
          "Rotate `u` down to the root",
        ],
        correctOptionIndex: 2,
        answer: "Set the parent's pointer to `u` to `null` and free `u`",
        explanation:
          "A leaf has no subtrees to preserve, so unlinking it from its parent (`null`) and freeing it preserves the BST property.",
        optionExplanations: [
          "Inorder successor replacement is only needed for the 2-children case.",
          "Inorder predecessor replacement is only needed for the 2-children case.",
          "Correct: direct unlink and free.",
          "Standard BST deletion does not use rotations.",
        ],
      },
    },
    {
      id: "su-t2i-2",
      title: "Case 2: Deleting a Node with One Child (Bypass)",
      summary: [
        "- If `u` has **exactly one child** `c` (either `u->left != null` or `u->right != null`), bypass `u` by connecting `u`'s parent directly to `c`, then `delete u`.",
        "- Because all keys in `c`'s subtree already satisfy the BST bound relative to `u`'s parent, splicing `c` up preserves the BST invariant.",
        "- Edge case: if `u == root`, `root = c`.",
      ].join("\n"),
      keyTrap: "Do NOT copy `c->val` into `u` and leave `c`'s children unmoved unless you also recursively delete `c`—simply returning `c` to `u`'s parent is `O(1)` after finding `u`!",
      mcq: {
        id: "su-t2i-q2",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a BST, root `40` has left child `20` (which has only a right child `30`, and `30` has left child `25`) and right child `60`. After deleting `20`, what becomes `40->left`?",
        options: ["25", "30", "null", "60"],
        correctOptionIndex: 1,
        answer: "30",
        explanation:
          "`20` has only one child (`30`), so Case 2 bypasses `20` and links `40->left = 30` (keeping `25` attached as `30->left`).",
        optionExplanations: [
          "`25` is `30`'s left child and stays under `30`; `30` itself moves up.",
          "Correct: `30` (the sole child of `20`) replaces `20` under `40`.",
          "Setting `40->left = null` would drop `30` and `25` from the tree.",
          "`60` remains `40->right`.",
        ],
      },
    },
    {
      id: "su-t2i-3",
      title: "Case 3a: Two Children -> Inorder Successor",
      summary: [
        "- When `u` has **two children**, replace `u->val` with its **Inorder Successor** `s`: the **minimum** key in `u`'s **right** subtree (walk `u->right`, then `while (s->left) s = s->left`).",
        "- Then delete `s` from `u->right` (which is guaranteed to be Case 1 or Case 2).",
        "- Why valid? `s` is `> ` everything in `u->left` and `< ` everything else in `u->right`.",
      ].join("\n"),
      keyTrap: "Don't delete `s` from `root`—delete `s->val` starting at `u->right` (or unlink `s` directly via its parent) to avoid redundant root traversal.",
      mcq: {
        id: "su-t2i-q3",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a BST, root `50` has left subtree `[20, 30, 40]` and right subtree rooted at `70` (with `70->left = 60`, `60->right = 65`, `70->right = 80`). If we delete `50` using its **inorder successor**, which key replaces `50`?",
        options: ["40", "60", "65", "70"],
        correctOptionIndex: 1,
        answer: "60",
        explanation:
          "The inorder successor of `50` is the minimum of its right subtree: start at `70`, go left to `60` (`60->left == null`), so `60` replaces `50` (and `65` becomes `70->left`).",
        optionExplanations: [
          "`40` is the inorder **predecessor** (max of left subtree), not successor.",
          "Correct: `60` is the smallest key in `50`'s right subtree.",
          "`65` is larger than `60`, so it is not the minimum of the right subtree.",
          "`70` is larger than `60` and `65`.",
        ],
      },
    },
    {
      id: "su-t2i-4",
      title: "Case 3b: Two Children -> Inorder Predecessor",
      summary: [
        "- Equally valid alternative for Case 3: replace `u->val` with its **Inorder Predecessor** `p`: the **maximum** key in `u`'s **left** subtree (walk `u->left`, then `while (p->right) p = p->right`).",
        "- Then delete `p` from `u->left` (also guaranteed to have at most 1 child, since `p->right == null`).",
        "- Both inorder predecessor and inorder successor produce a valid BST, though the resulting shapes differ!",
      ].join("\n"),
      keyTrap: "Exams often state \"delete using inorder predecessor\" OR \"delete using inorder successor\"—read carefully, because they yield different trees!",
      mcq: {
        id: "su-t2i-q4",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A BST has root `50`, left child `30` (with `30->left = 20`, `30->right = 40`, `40->left = 35`), and right child `70`. If `50` is deleted using its **inorder predecessor**, which key replaces `50`?",
        options: ["30", "35", "40", "70"],
        correctOptionIndex: 2,
        answer: "40",
        explanation:
          "The inorder predecessor of `50` is the maximum of its left subtree: start at `30`, go right to `40` (`40->right == null`). Thus `40` replaces `50` (and `35` becomes `30->right`).",
        optionExplanations: [
          "`30` is smaller than `35` and `40`, so it is not the maximum of the left subtree.",
          "`35` is `40`'s left child (`35 < 40`).",
          "Correct: `40` is the rightmost (largest) node in `50`'s left subtree.",
          "`70` is the inorder successor, not predecessor.",
        ],
      },
    },
    {
      id: "su-t2i-5",
      title: "Why Inorder Successor Has At Most 1 Child",
      summary: [
        "- The inorder successor `s` of a 2-child node `u` is the **leftmost** node in `u->right`.",
        "- By definition of leftmost, **`s->left` MUST be `nullptr`** (otherwise `s->left` would be smaller than `s` and be the successor instead).",
        "- Since `s->left == nullptr`, `s` has **0 or 1** children (at most `s->right`), so deleting `s` never recurses into Case 3 again!",
      ].join("\n"),
      keyTrap: "Do NOT assume `s` is always a leaf—`s` can still have a **right** child (`s->right != nullptr`), which is why deleting `s` uses Case 1 or Case 2.",
      mcq: {
        id: "su-t2i-q5",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "When deleting a node `u` with two children using its inorder successor `s`, why is `s` guaranteed **never** to have two children?",
        options: [
          "Because `s` is always a leaf node",
          "Because `s` is the leftmost node in `u->right`, so `s->left` must be `null`",
          "Because `s` is always `u->right` itself",
          "Because `s->right` is always `null`",
        ],
        correctOptionIndex: 1,
        answer: "Because `s` is the leftmost node in `u->right`, so `s->left` must be `null`",
        explanation:
          "Since `s` is the minimum node in `u->right`, it cannot have a left child (`s->left == null`). It may still have a right child, so it has at most 1 child.",
        optionExplanations: [
          "False: `s` can have a right child (`s->right != null`), so it need not be a leaf.",
          "Correct: `s->left == null` guarantees at most 1 child (`s->right`).",
          "`s` can be arbitrarily deep in `u->right`'s left spine.",
          "`s->right` can be non-null; it is `s->left` that must be `null`.",
        ],
      },
    },
    {
      id: "su-t2i-6",
      title: "Non-Commutativity of Delete & Insert",
      summary: [
        "- BST operations are **order-dependent**: deleting `x` then inserting `x` (or deleting `x` then `y` vs `y` then `x`) does **not** necessarily produce the same tree shape.",
        "- Example: in `[20, 10, 30]`, deleting `20` (with successor `30`) gives root `30` with left `10`; re-inserting `20` places `20` as `10->right`, NOT back at the root!",
        "- Furthermore, asymmetric deletion (always picking successor) can gradually skew even a random BST over `Theta(n^2)` random insert/delete pairs.",
      ].join("\n"),
      keyTrap: "Even if the **set of keys** is identical after `delete(x)` followed by `insert(x)`, the **tree topology** usually changes because `insert(x)` always adds `x` at a leaf!",
      mcq: {
        id: "su-t2i-q6",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Start with BST `[20 (root), 10 (left), 30 (right)]`. Delete `20` (using inorder successor), then re-insert `20`. What is the resulting **Preorder** of the BST?",
        options: [
          "[20, 10, 30]",
          "[30, 10, 20]",
          "[30, 20, 10]",
          "[10, 20, 30]",
        ],
        correctOptionIndex: 1,
        answer: "[30, 10, 20]",
        explanation:
          "Deleting `20` replaces it with successor `30`, leaving root `30` and `30->left = 10`. Re-inserting `20` goes `20 < 30` (left to `10`), `20 > 10` (right of `10`). Preorder is `[30, 10, 20]`.",
        optionExplanations: [
          "Assumes `delete(20)` then `insert(20)` restores the original tree.",
          "Correct: `30` is root, `10` is `30->left`, `20` is `10->right`.",
          "Would mean `20` is `30->left` and `10` is `20->left`, which only happens if `20` were inserted before `10`.",
          "Would mean `10` is the root.",
        ],
      },
    },
    {
      id: "su-t2i-7",
      title: "Worst-Case Time Complexity of BST Delete: O(h) = O(n)",
      summary: [
        "- Finding the target node takes `O(h)` comparisons; in Case 3, finding the inorder successor/predecessor continues down to a leaf along the **same** root-to-leaf path, still **`O(h)`** total.",
        "- Unlinking or swapping the value takes `O(1)`, so total deletion time is **`O(h)`**.",
        "- In an unbalanced (skewed) BST, `h = n - 1`, so worst-case deletion is **`O(n)`** (`O(log n)` in AVL/Red-Black trees).",
      ].join("\n"),
      keyTrap: "Case 3 does NOT cost `O(h^2)`—finding `u` takes `d` steps and finding `s` takes at most `h - d` more steps, summing to `O(h)` total.",
      mcq: {
        id: "su-t2i-q7",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the **worst-case** time complexity of deleting a node (including Case 3 with two children) from an arbitrary unbalanced BST of `n` nodes and height `h`?",
        options: [
          "O(1)",
          "O(log n)",
          "O(h), which is O(n) in the worst case",
          "O(h^2)",
        ],
        correctOptionIndex: 2,
        answer: "O(h), which is O(n) in the worst case",
        explanation:
          "Searching for the node plus walking down to its inorder successor/predecessor visits at most `h + 1` nodes along a single path (`O(h)`), which is `O(n)` for a skewed tree.",
        optionExplanations: [
          "Finding the node and/or successor takes up to `O(h)` time.",
          "`O(log n)` only holds for balanced BSTs.",
          "Correct: `O(h)` = `O(n)` worst-case for unbalanced BSTs.",
          "The successor walk continues from `u` downward, never restarting from the root, so it is `O(h)`, not `O(h^2)`.",
        ],
      },
    },
  ],
};
