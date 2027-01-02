import type { CoreCSFormulaItem } from "@/types/core-cs";

export const DSA_FORMULAS_TREES_GRAPHS: Record<string, CoreCSFormulaItem[]> = {
  // =========================================================================
  // TREES
  // =========================================================================
  "dsa-tree-terminology": [
    {
      id: "formula-dsa-tree-terminology-edges",
      name: "Edge Count in a Tree",
      formula: "E = n - 1",
      variables: "$E$ = total number of edges; $n$ = total number of vertices (nodes).",
      conditions: "Applies to any finite, non-empty, connected, acyclic undirected graph (tree) with $n \\ge 1$. For a forest with $k$ connected components, $E = n - k$.",
      derivation: "Every non-root node has exactly one parent and therefore contributes exactly one incoming edge from its parent. Since the root has no parent, $n - 1$ non-root nodes yield $n - 1$ edges.",
      example: "A tree with $n = 12$ nodes has $E = 12 - 1 = 11$ edges. A forest of $n = 12$ nodes and $k = 3$ trees has $E = 12 - 3 = 9$ edges.",
      examApplication: "GATE/SEBI staple: Given $n$ vertices and $E$ edges, immediately identify whether a graph is a tree, disconnected forest, or contains at least one cycle ($E \\ge n$)."
    },
    {
      id: "formula-dsa-tree-terminology-null-ptrs",
      name: "Null Pointers in a Binary Tree",
      formula: "N_{\\text{null}} = n + 1",
      variables: "$N_{\\text{null}}$ = number of `NULL` child pointers; $n$ = number of nodes in the binary tree.",
      conditions: "Applies to any linked binary tree representation where every node stores exactly 2 child pointers (`left` and `right`), for $n \\ge 0$.",
      derivation: "Total pointer fields across $n$ nodes = $2n$. Exactly $n - 1$ pointers are non-null (one per tree edge, pointing to each non-root node). Thus, $N_{\\text{null}} = 2n - (n - 1) = n + 1$.",
      example: "A binary tree with $n = 7$ nodes has $2 \\times 7 = 14$ total pointer slots: $6$ point to children and $7 + 1 = 8$ are `NULL`.",
      examApplication: "Frequently tested in GATE/UGC-NET to calculate wasted pointer memory or the number of threads in a threaded binary tree ($n + 1$ threads)."
    },
    {
      id: "formula-dsa-tree-terminology-catalan-unlabeled",
      name: "Number of Unlabeled Binary Trees (Catalan Number)",
      formula: "C_n = \\frac{1}{n + 1} \\binom{2n}{n}",
      variables: "$C_n$ = $n$-th Catalan number (structurally distinct unlabeled binary trees); $n$ = number of nodes.",
      conditions: "Valid for $n \\ge 0$ (with $C_0 = 1$). Left and right children are ordered (distinguished).",
      derivation: "Choosing 1 node as root leaves $n - 1$ nodes split as $i$ in the left subtree and $n - 1 - i$ in the right subtree, giving $C_n = \\sum_{i=0}^{n-1} C_i C_{n-1-i}$, whose closed form is $\\frac{1}{n+1}\\binom{2n}{n}$.",
      example: "For $n = 3$ nodes: $C_3 = \\frac{1}{4}\\binom{6}{3} = \\frac{20}{4} = 5$ distinct unlabeled binary trees. For $n = 4$: $C_4 = \\frac{1}{5}\\binom{8}{4} = 14$.",
      examApplication: "Direct GATE/ISRO MCQ: count distinct binary tree shapes, distinct BSTs on $n$ keys, or valid stack-permutation / parenthesization sequences."
    },
    {
      id: "formula-dsa-tree-terminology-catalan-labeled",
      name: "Number of Labeled Binary Trees",
      formula: "T_{\\text{labeled}}(n) = n! \\cdot C_n = \\frac{(2n)!}{(n + 1)!}",
      variables: "$T_{\\text{labeled}}(n)$ = count of distinct binary trees with $n$ distinct node labels; $C_n$ = $n$-th Catalan number.",
      conditions: "All $n$ node labels are distinct ($n \\ge 1$), and left/right child positions are ordered.",
      derivation: "Each of the $C_n$ unlabeled binary tree structures has $n$ distinct slots that can be assigned $n$ distinct labels in $n!$ ways. Simplifying: $n! \\cdot \\frac{(2n)!}{(n+1)n!n!} = \\frac{(2n)!}{(n+1)!}$.",
      example: "For $n = 3$ labeled nodes `{A, B, C}`: $T_{\\text{labeled}}(3) = 3! \\cdot C_3 = 6 \\times 5 = 30$ distinct labeled binary trees.",
      examApplication: "Watch the trap in exams: unlabeled binary trees = $C_n$ ($5$ for $n=3$), BSTs on 3 keys = $C_3$ ($5$), but labeled binary trees = $n! \\cdot C_n$ ($30$)."
    }
  ],

  "dsa-tree-height-depth": [
    {
      id: "formula-dsa-tree-height-depth-level",
      name: "Max and Min Nodes at Level L",
      formula: "1 \\le N_L \\le 2^L",
      variables: "$N_L$ = number of nodes at level $L$; $L$ = level index (root at $L = 0$).",
      conditions: "Applies to any non-empty binary tree using 0-based level indexing ($L \\ge 0$). If root is at level $1$, upper bound is $2^{L-1}$.",
      derivation: "At level $0$ (root), max nodes = $1 = 2^0$. Each node at level $L - 1$ can have at most 2 children, so level $L$ has at most $2 \\cdot 2^{L-1} = 2^L$ nodes; at least $1$ node exists if the tree reaches level $L$.",
      example: "At level $L = 4$ (0-based), a binary tree has at least $1$ node (skewed) and at most $2^4 = 16$ nodes (perfect).",
      examApplication: "Used to compute level-width bounds in BFS queue sizing and to verify whether a level-indexing convention in a question is 0-based or 1-based."
    },
    {
      id: "formula-dsa-tree-height-depth-nodes-by-h",
      name: "Max and Min Nodes in Binary Tree of Height h",
      formula: "h + 1 \\le n \\le 2^{h + 1} - 1",
      variables: "$n$ = total nodes; $h$ = height of the binary tree (edge convention: leaf height = $0$, empty tree = $-1$).",
      conditions: "Valid for any binary tree of height $h \\ge 0$. (Under node-count height $h' = h + 1$, bounds become $h' \\le n \\le 2^{h'} - 1$.)",
      derivation: "Minimum nodes occur in a skewed tree with 1 node per level from $0$ to $h$: $n_{\\min} = h + 1$. Maximum nodes occur in a perfect binary tree: $\\sum_{L=0}^{h} 2^L = 2^{h+1} - 1$.",
      example: "For height $h = 3$: $n_{\\min} = 3 + 1 = 4$ nodes (skewed chain), and $n_{\\max} = 2^{3+1} - 1 = 15$ nodes (perfect binary tree).",
      examApplication: "Classic GATE question: 'What are the minimum and maximum number of nodes in a binary tree of height $h$?' Always check edge vs node height convention."
    },
    {
      id: "formula-dsa-tree-height-depth-h-by-n",
      name: "Min and Max Height for n Nodes",
      formula: "\\lfloor \\log_2 n \\rfloor \\le h \\le n - 1",
      variables: "$h$ = tree height (edge convention); $n$ = number of nodes ($n \\ge 1$).",
      conditions: "Valid for any binary tree with $n \\ge 1$ nodes using edge-based height ($h_{\\text{single}} = 0$).",
      derivation: "Inverting $n \\le 2^{h+1} - 1$ gives $2^{h+1} \\ge n + 1 \\implies h \\ge \\lceil \\log_2(n+1) \\rceil - 1 = \\lfloor \\log_2 n \\rfloor$. Inverting $n \\ge h + 1$ gives $h \\le n - 1$.",
      example: "For $n = 10$ nodes: $h_{\\min} = \\lfloor \\log_2 10 \\rfloor = 3$ (complete tree), and $h_{\\max} = 10 - 1 = 9$ (skewed tree).",
      examApplication: "Establishes best-case $\\Theta(\\log n)$ vs worst-case $\\Theta(n)$ bounds for tree traversals, BST search, and recursion stack depth."
    }
  ],

  "dsa-tree-full-binary": [
    {
      id: "formula-dsa-tree-full-binary-leaves-internal",
      name: "Leaf vs Internal Node Relation (Full / Strict Binary Tree)",
      formula: "L = I + 1",
      variables: "$L$ = number of leaf nodes (degree 0); $I$ = number of internal nodes (degree 2).",
      conditions: "Applies to every non-empty full (strict/proper) binary tree where every node has either $0$ or $2$ children.",
      derivation: "Total nodes $n = L + I$, and total edges $E = n - 1 = L + I - 1$. Each internal node contributes 2 outgoing edges, so $E = 2I$. Equating: $2I = L + I - 1 \\implies L = I + 1$.",
      example: "A full binary tree with $I = 6$ internal nodes has $L = 6 + 1 = 7$ leaves and $n = 7 + 6 = 13$ total nodes.",
      examApplication: "High-frequency SEBI/GATE numerical: given any one of $L$, $I$, or $n$ in a strict binary tree, find the other two in seconds."
    },
    {
      id: "formula-dsa-tree-full-binary-total-nodes",
      name: "Total Nodes and Leaves in a Full Binary Tree",
      formula: "n = 2I + 1 = 2L - 1, \\qquad L = \\frac{n + 1}{2}",
      variables: "$n$ = total nodes; $I$ = internal nodes; $L$ = leaf nodes.",
      conditions: "Applies to any non-empty full (strict) binary tree. Notice $n$ is always odd.",
      derivation: "Substituting $L = I + 1$ into $n = L + I$ yields $n = 2I + 1$. Substituting $I = L - 1$ yields $n = 2L - 1$, so $L = (n + 1)/2$.",
      example: "A full binary tree with $n = 19$ nodes has $L = (19 + 1)/2 = 10$ leaves and $I = (19 - 1)/2 = 9$ internal nodes.",
      examApplication: "Used in tournament trees, Huffman coding trees (with $L$ symbols, tree has $2L - 1$ total nodes), and expression trees."
    },
    {
      id: "formula-dsa-tree-full-binary-kary",
      name: "General Full k-ary Tree Leaf Formula",
      formula: "L = (k - 1)I + 1",
      variables: "$L$ = number of leaf nodes; $I$ = number of internal nodes; $k$ = branching factor ($k \\ge 2$).",
      conditions: "Every internal node has exactly $k$ children (a strict/full $k$-ary tree), and $n = L + I \\ge 1$.",
      derivation: "Total edges $E = kI$ (from internal nodes) and also $E = n - 1 = L + I - 1$. Equating $kI = L + I - 1$ gives $L = (k - 1)I + 1$, and total nodes $n = kI + 1$.",
      example: "In a full 4-ary tree ($k = 4$) with $I = 5$ internal nodes: $L = (4 - 1)(5) + 1 = 16$ leaves and $n = 16 + 5 = 21$ total nodes.",
      examApplication: "Direct GATE/ISRO favorite: 'A full $k$-ary tree has $I$ internal nodes; how many leaves does it have?'"
    }
  ],

  "dsa-tree-complete-binary": [
    {
      id: "formula-dsa-tree-complete-binary-height",
      name: "Height of a Complete Binary Tree",
      formula: "h = \\lfloor \\log_2 n \\rfloor",
      variables: "$h$ = height (edge convention, root at depth 0); $n$ = number of nodes ($n \\ge 1$).",
      conditions: "Applies to any complete binary tree (all levels filled except possibly the last, which is filled left-to-right).",
      derivation: "A complete binary tree of height $h$ has at least $2^h$ nodes (level $h$ has $\\ge 1$ node) and at most $2^{h+1} - 1$ nodes. Thus $2^h \\le n < 2^{h+1} \\implies h = \\lfloor \\log_2 n \\rfloor$.",
      example: "For $n = 15$, $h = \\lfloor \\log_2 15 \\rfloor = 3$. For $n = 16$, a new level starts, so $h = \\lfloor \\log_2 16 \\rfloor = 4$.",
      examApplication: "Proves why binary heap operations (`insert`, `extractMin`) and heap-sort paths never exceed $\\lfloor \\log_2 n \\rfloor$ swaps."
    },
    {
      id: "formula-dsa-tree-complete-binary-array-indices",
      name: "0-Based Array Index Formulas",
      formula: "\\text{left}(i) = 2i + 1, \\quad \\text{right}(i) = 2i + 2, \\quad \\text{parent}(i) = \\lfloor \\frac{i - 1}{2} \\rfloor",
      variables: "$i$ = 0-based array index of a node ($0 \\le i < n$); `left(i)`, `right(i)`, `parent(i)` = child/parent indices.",
      conditions: "Valid when root is at index $0$; `left(i)` exists iff $2i + 1 < n$, `right(i)` exists iff $2i + 2 < n$, `parent(i)` exists iff $i > 0$. (For 1-based indexing: $2i$, $2i + 1$, $\\lfloor i/2 \\rfloor$.)",
      derivation: "Level $L$ begins at index $2^L - 1$ and holds $2^L$ nodes. Advancing $k$ positions in level $L$ advances $2k$ positions in level $L + 1$, giving $2i + 1$ and $2i + 2$.",
      example: "For node at index $i = 3$ (with $n = 10$): `left(3) = 7`, `right(3) = 8`, `parent(3) = ⌊2/2⌋ = 1`.",
      examApplication: "Essential for tracing heapify, priority queues, and segment trees in code-tracing MCQs; always check 0-based vs 1-based indexing."
    },
    {
      id: "formula-dsa-tree-complete-binary-leaf-range",
      name: "Leaf Index Range in a Complete Binary Tree (0-Based)",
      formula: "\\lfloor \\frac{n}{2} \\rfloor \\le i \\le n - 1",
      variables: "$i$ = 0-based array index of a leaf node; $n$ = total number of nodes ($n \\ge 1$).",
      conditions: "Applies to a complete binary tree stored in a 0-based array of size $n$. (In 1-based indexing, leaves span $\\lfloor n/2 \\rfloor + 1$ to $n$.)",
      derivation: "A node at index $i$ is a leaf iff it has no left child, i.e., $2i + 1 \\ge n \\iff i \\ge (n - 1)/2$. For integer $i$, the smallest such index is $\\lfloor n/2 \\rfloor$.",
      example: "For $n = 10$ (indices $0..9$), leaves are at indices $\\lfloor 10/2 \\rfloor = 5$ through $9$ (5 leaves: indices 5, 6, 7, 8, 9).",
      examApplication: "Explains why bottom-up `buildHeap` starts at index $\\lfloor n/2 \\rfloor - 1$ and skips all $\\lceil n/2 \\rceil$ leaves."
    }
  ],

  "dsa-tree-perfect-binary": [
    {
      id: "formula-dsa-tree-perfect-binary-nodes",
      name: "Exact Node Count in a Perfect Binary Tree",
      formula: "n = 2^{h + 1} - 1",
      variables: "$n$ = total number of nodes; $h$ = tree height (edge convention, root at height $h$, leaves at level $h$).",
      conditions: "All internal nodes have exactly 2 children and all leaves lie at the same depth $h \\ge 0$.",
      derivation: "Level $L$ has exactly $2^L$ nodes for $L = 0, 1, \\dots, h$. Summing the geometric series: $n = \\sum_{L=0}^{h} 2^L = 2^{h+1} - 1$.",
      example: "A perfect binary tree of height $h = 4$ has $n = 2^{4+1} - 1 = 31$ nodes.",
      examApplication: "Used to determine exact tree sizes for balanced tournament brackets and full-level binary trees."
    },
    {
      id: "formula-dsa-tree-perfect-binary-leaves",
      name: "Exact Leaf Count in a Perfect Binary Tree",
      formula: "L = 2^h = \\frac{n + 1}{2}",
      variables: "$L$ = number of leaf nodes; $h$ = height (edge convention); $n$ = total nodes.",
      conditions: "Applies to any perfect binary tree of height $h \\ge 0$.",
      derivation: "All leaves sit at the bottom-most level $L_{\\max} = h$, which contains $2^h$ nodes. Since $n = 2^{h+1} - 1$, $2^h = (n + 1)/2$.",
      example: "For $h = 4$ ($n = 31$ nodes): $L = 2^4 = 16$ leaves and $I = 16 - 1 = 15$ internal nodes.",
      examApplication: "Demonstrates that more than half of all nodes in a perfect binary tree are leaves, justifying $O(n)$ bottom-up heap construction."
    },
    {
      id: "formula-dsa-tree-perfect-binary-ipl",
      name: "Sum of Depths (Total Path Length) in a Perfect Binary Tree",
      formula: "\\sum_{v \\in T} d(v) = (h - 1) \\cdot 2^{h + 1} + 2 = \\Theta(n \\log n)",
      variables: "$d(v)$ = depth of node $v$ from root ($d(\\text{root}) = 0$); $h$ = tree height; $n = 2^{h+1} - 1$.",
      conditions: "Valid for a perfect binary tree of height $h \\ge 0$ under 0-based depth.",
      derivation: "Level $L$ has $2^L$ nodes each at depth $L$, so $\\sum_{L=0}^{h} L \\cdot 2^L$. Using $\\sum_{L=0}^{h} L x^L = \\frac{x(h x^{h+1} - (h+1)x^h + 1)}{(x-1)^2}$ at $x=2$ gives $(h-1)2^{h+1} + 2$.",
      example: "For $h = 2$ ($n = 7$ nodes): $0(1) + 1(2) + 2(4) = 10$. Formula: $(2 - 1) \\cdot 2^3 + 2 = 8 + 2 = 10$.",
      examApplication: "Used to compute average search depth in a balanced BST ($\\approx \\log_2 n - 1$) and total work in top-down heap construction."
    }
  ],

  "dsa-tree-bst": [
    {
      id: "formula-dsa-tree-bst-count",
      name: "Number of Structurally Distinct BSTs on n Keys",
      formula: "B(n) = C_n = \\frac{1}{n + 1} \\binom{2n}{n}",
      variables: "$B(n)$ = number of distinct Binary Search Trees possible with $n$ distinct keys; $C_n$ = $n$-th Catalan number.",
      conditions: "Keys are $n$ distinct totally ordered values ($n \\ge 0$).",
      derivation: "Any of the $n$ keys can be chosen as root (say rank $k$); the $k - 1$ smaller keys must go left and $n - k$ larger keys must go right, yielding the Catalan recurrence $B(n) = \\sum_{k=1}^{n} B(k-1)B(n-k) = C_n$.",
      example: "With keys `{10, 20, 30, 40}` ($n = 4$), there are $C_4 = \\frac{1}{5}\\binom{8}{4} = 14$ structurally distinct BSTs.",
      examApplication: "Classic GATE MCQ: 'How many distinct BSTs can be formed with $n$ distinct keys?' Answer is $C_n$, NOT $n! \\cdot C_n$ (since keys are constrained by BST order)."
    },
    {
      id: "formula-dsa-tree-bst-height",
      name: "Average vs Worst-Case Height of an Unbalanced BST",
      formula: "h_{\\text{avg}} = \\Theta(\\log n) \\approx 2.99 \\ln n, \\qquad h_{\\text{worst}} = n - 1",
      variables: "$h_{\\text{avg}}$ = expected height under random insertion order; $h_{\\text{worst}}$ = worst-case height; $n$ = number of keys.",
      conditions: "Average case assumes all $n!$ insertion permutations are equally likely; worst case occurs for sorted or reverse-sorted insertions.",
      derivation: "Randomly built BSTs mirror randomized Quicksort partition trees, giving expected height $\\approx 4.311 \\log_2 n$ (or $2.99 \\ln n$). Sorted input places each key as the sole child of the previous key, yielding a chain of height $n - 1$.",
      example: "For $n = 1024$ keys: a balanced/random BST has height $\\sim 10$ to $30$, whereas inserting sorted keys `1..1024` produces height $1023$.",
      examApplication: "Explains why plain BST operations degrade to $O(n)$ on sorted data and motivates self-balancing trees (AVL, Red-Black)."
    }
  ],

  "dsa-tree-avl": [
    {
      id: "formula-dsa-tree-avl-min-nodes",
      name: "Minimum Nodes in an AVL Tree of Height h",
      formula: "N(h) = N(h - 1) + N(h - 2) + 1, \\quad N(0) = 1, \\; N(1) = 2",
      variables: "$N(h)$ = minimum number of nodes in an AVL tree of height $h$ (edge convention).",
      conditions: "Valid for $h \\ge 2$ with edge-based height ($N(-1) = 0, N(0) = 1, N(1) = 2$). Note $N(h) = F_{h+3} - 1$ where $F_k$ is the $k$-th Fibonacci number.",
      derivation: "To minimize nodes at height $h$ while preserving $|h_L - h_R| \\le 1$, one subtree must have height $h - 1$ and the other height $h - 2$, each minimally populated, plus 1 root node.",
      example: "Sequence: $N(0)=1$, $N(1)=2$, $N(2)=4$, $N(3)=7$, $N(4)=12$, $N(5)=20$. An AVL tree of height $4$ needs at least $12$ nodes.",
      examApplication: "Extremely common GATE numerical: 'What is the minimum number of nodes in an AVL tree of height $h$?' or 'Maximum height of an AVL tree with $n$ nodes?'"
    },
    {
      id: "formula-dsa-tree-avl-max-height",
      name: "Maximum Height Upper Bound of an AVL Tree",
      formula: "h < 1.44 \\log_2(n + 2) - 0.328",
      variables: "$h$ = height of the AVL tree (edge convention); $n$ = number of nodes.",
      conditions: "Holds for all AVL trees with $n \\ge 1$ nodes; guarantees $h = O(\\log n)$.",
      derivation: "Since $N(h) = F_{h+3} - 1$ and $F_k \\approx \\frac{\\phi^k}{\\sqrt{5}}$ with golden ratio $\\phi = \\frac{1+\\sqrt{5}}{2} \\approx 1.618$, $n + 1 \\ge F_{h+3}$ yields $h < \\log_\\phi(n+2) - 0.328 \\approx 1.44 \\log_2(n+2) - 0.328$.",
      example: "For $n = 1000$ nodes: $h < 1.44 \\log_2(1002) - 0.328 \\approx 1.44(9.97) - 0.328 \\approx 14.03$, so max height is at most $14$.",
      examApplication: "Compare AVL ($1.44 \\log_2 n$) vs Red-Black ($2 \\log_2 n$): AVL is more strictly balanced (faster lookups), while Red-Black requires fewer rotations on insert/delete."
    }
  ],

  "dsa-tree-red-black": [
    {
      id: "formula-dsa-tree-red-black-bh",
      name: "Subtree Size Lower Bound via Black-Height",
      formula: "n(x) \\ge 2^{bh(x)} - 1",
      variables: "$n(x)$ = number of internal (data) nodes in subtree rooted at $x$; $bh(x)$ = black-height of $x$ (black nodes on any path from $x$ down to a `NIL` leaf, excluding $x$).",
      conditions: "Holds for every node $x$ in a valid Red-Black tree (CLRS convention where `NIL` leaves are black).",
      derivation: "By induction on height of $x$: if $x$ is `NIL`, $bh(x) = 0$ and $2^0 - 1 = 0$. Otherwise each child has black-height at least $bh(x) - 1$, giving $n(x) \\ge 2(2^{bh(x)-1} - 1) + 1 = 2^{bh(x)} - 1$.",
      example: "If the root has black-height $bh(\\text{root}) = 4$, the Red-Black tree must contain at least $2^4 - 1 = 15$ internal nodes.",
      examApplication: "Core lemma in CLRS used to prove the $O(\\log n)$ height bound of Red-Black trees."
    },
    {
      id: "formula-dsa-tree-red-black-height",
      name: "Red-Black Tree Maximum Height Bound",
      formula: "h \\le 2 \\log_2(n + 1)",
      variables: "$h$ = height of the Red-Black tree (edge count to `NIL` or deepest internal node); $n$ = number of internal nodes.",
      conditions: "Valid for all Red-Black trees with $n \\ge 1$ nodes.",
      derivation: "Since no two red nodes can be adjacent, at least half the nodes on any root-to-`NIL` path (excluding root) are black, so $bh(\\text{root}) \\ge h / 2$. Combining with $n \\ge 2^{bh} - 1 \\ge 2^{h/2} - 1$ gives $h \\le 2\\log_2(n + 1)$.",
      example: "For $n = 1023$ nodes: $h \\le 2 \\log_2(1024) = 2 \\times 10 = 20$.",
      examApplication: "Standard GATE/SEBI comparison: Red-Black max height is $2 \\log_2(n+1)$, guaranteeing $O(\\log n)$ search, insert, and delete."
    }
  ],

  "dsa-tree-heap": [
    {
      id: "formula-dsa-tree-heap-last-non-leaf",
      name: "Last Non-Leaf Node Index (0-Based)",
      formula: "i_{\\text{last}} = \\lfloor \\frac{n}{2} \\rfloor - 1",
      variables: "$i_{\\text{last}}$ = 0-based array index of the last internal (non-leaf) node; $n$ = number of elements in the heap.",
      conditions: "Valid for $n \\ge 2$ in a 0-based binary heap array. (For 1-based indexing, $i_{\\text{last}} = \\lfloor n/2 \\rfloor$.)",
      derivation: "The last element is at index $n - 1$. Its parent is the last node with at least one child: $\\text{parent}(n - 1) = \\lfloor ((n - 1) - 1)/2 \\rfloor = \\lfloor n/2 \\rfloor - 1$.",
      example: "For a heap of $n = 11$ elements (indices `0..10`), the last non-leaf is at index $\\lfloor 11/2 \\rfloor - 1 = 5 - 1 = 4$ (whose left child is $2(4)+1 = 9$ and right child is $10$).",
      examApplication: "Starting index for the bottom-up `buildHeap` loop (`for i = floor(n/2) - 1 downto 0`)."
    },
    {
      id: "formula-dsa-tree-heap-nodes-at-height",
      name: "Maximum Nodes at Height h in a Heap",
      formula: "N_h \\le \\lceil \\frac{n}{2^{h + 1}} \\rceil",
      variables: "$N_h$ = number of nodes at height $h$ (measured upward from leaves, so leaves have $h = 0$); $n$ = total heap size.",
      conditions: "Applies to any binary heap (complete binary tree) of $n \\ge 1$ elements, for $0 \\le h \\le \\lfloor \\log_2 n \\rfloor$.",
      derivation: "Every node at height $h$ roots a disjoint subtree with at least $2^h$ leaves/descendants at the bottom-most full levels, and at height $h = 0$ there are $\\lceil n/2 \\rceil$ leaves; induction on $h$ yields $\\lceil n / 2^{h+1} \\rceil$.",
      example: "In an $n = 16$ element heap: at $h = 0$ (leaves) there are $\\lceil 16/2 \\rceil = 8$ nodes; at $h = 1$, $\\lceil 16/4 \\rceil = 4$; at $h = 2$, $\\lceil 16/8 \\rceil = 2$; at $h = 3$, $\\lceil 16/16 \\rceil = 1$.",
      examApplication: "Key step in proving that bottom-up `buildHeap` runs in $\\Theta(n)$ rather than $O(n \\log n)$."
    }
  ],

  "dsa-tree-heapify": [
    {
      id: "formula-dsa-tree-heapify-build-bound",
      name: "Bottom-Up Build-Heap Tight Complexity Bound",
      formula: "T(n) = \\sum_{h=0}^{\\lfloor \\log_2 n \\rfloor} \\lceil \\frac{n}{2^{h + 1}} \\rceil \\cdot O(h) \\le 2n = O(n)",
      variables: "$T(n)$ = total work (sift-down swaps/comparisons) to build a heap of $n$ elements; $h$ = node height ($0$ for leaves).",
      conditions: "Applies to Floyd's bottom-up `buildHeap` using `siftDown` from index $\\lfloor n/2 \\rfloor - 1$ down to $0$. (Top-down repeated insertion takes $O(n \\log n)$.)",
      derivation: "At height $h$, at most $\\lceil n/2^{h+1} \\rceil$ nodes each sift down at most $h$ levels. Factoring $n$: $\\frac{n}{2} \\sum_{h=0}^{\\infty} \\frac{h}{2^h} = \\frac{n}{2} \\cdot 2 = n$ (plus ceiling terms $\\le 2n$), so $T(n) = \\Theta(n)$.",
      example: "For $n = 31$ nodes: $16$ leaves do $0$ work, $8$ nodes at $h=1$ do $\\le 8$, $4$ at $h=2$ do $\\le 8$, $2$ at $h=3$ do $\\le 6$, $1$ at $h=4$ does $\\le 4$; total $\\le 26 < 31$ steps.",
      examApplication: "One of the most frequently tested asymptotic proofs in GATE/SEBI: `buildHeap` is $O(n)$, while `heapSort` is $O(n \\log n)$ because of $n$ `extract` calls."
    }
  ],

  "dsa-tree-segment": [
    {
      id: "formula-dsa-tree-segment-size",
      name: "Segment Tree Array Size Bound",
      formula: "S_{\\text{exact}} = 2^{\\lceil \\log_2 n \\rceil + 1} - 1 < 4n",
      variables: "$S_{\\text{exact}}$ = array size needed for a 1-based complete-padded segment tree; $n$ = input array length.",
      conditions: "Applies to standard recursive segment trees stored in a 1-based array (`left = 2p`, `right = 2p + 1`) when $n$ is not a power of 2.",
      derivation: "Padding $n$ up to the next power of 2 gives $m = 2^{\\lceil \\log_2 n \\rceil} < 2n$ leaves. A perfect binary tree with $m$ leaves has $2m - 1$ nodes; since $m < 2n$, $2m - 1 < 4n$.",
      example: "For $n = 10$: $\\lceil \\log_2 10 \\rceil = 4$, so $m = 2^4 = 16$, and $S_{\\text{exact}} = 2(16) - 1 = 31 < 4(10) = 40$. Allocating `4 * n` is always safe.",
      examApplication: "Standard competitive programming and interview question: why do we allocate `4 * n` space for a segment tree instead of `2 * n`?"
    }
  ],

  "dsa-tree-fenwick": [
    {
      id: "formula-dsa-tree-fenwick-lowbit",
      name: "Fenwick Tree (BIT) Lowest Set Bit",
      formula: "\\text{lowbit}(i) = i \\& (-i)",
      variables: "$i$ = 1-based index in the Binary Indexed Tree ($1 \\le i \\le n$); $-i$ = two's complement negation (`~i + 1`).",
      conditions: "Requires 1-based indexing ($i \\ge 1$) and two's complement integer representation.",
      derivation: "In two's complement, `-i = ~i + 1` flips all bits of `i` and adds `1`, which turns all trailing zeros back to `0`, turns the rightmost `1` back to `1`, and leaves all higher bits inverted. Bitwise AND isolates that single lowest set bit $2^k$.",
      example: "For $i = 12$ (`1100` in binary): `-12` is `...11110100`, so `12 & -12 = 4` (`0100`). Thus `BIT[12]` stores the sum of $4$ elements: indices `9..12`. Next update index: $12 + 4 = 16$; next prefix-sum index: $12 - 4 = 8$.",
      examApplication: "Core identity for tracing Fenwick Tree `update(i += i & -i)` and `query(i -= i & -i)` in $O(\\log n)$ time and $O(n)$ space."
    }
  ],

  // =========================================================================
  // GRAPHS
  // =========================================================================
  "dsa-graph-vertices-edges": [
    {
      id: "formula-dsa-graph-vertices-edges-handshaking",
      name: "Handshaking Lemma (Undirected Graph)",
      formula: "\\sum_{v \\in V} deg(v) = 2|E|",
      variables: "$deg(v)$ = degree of vertex $v$ (each self-loop contributes $2$); $|E|$ = number of edges; $V$ = vertex set.",
      conditions: "Applies to any finite undirected graph (simple or multigraph).",
      derivation: "Every undirected edge $(u, v)$ has two endpoints, contributing $+1$ to $deg(u)$ and $+1$ to $deg(v)$ (or $+2$ if $u = v$). Summing over all vertices counts every edge twice.",
      example: "If a graph has 5 vertices with degrees `2, 2, 3, 3, 4`, the sum is $14$, so $|E| = 14 / 2 = 7$ edges.",
      examApplication: "GATE/SEBI staple: find $|E|$ from a degree sequence, or prove whether a given degree sequence is graphic."
    },
    {
      id: "formula-dsa-graph-vertices-edges-directed",
      name: "Directed Graph In-Degree and Out-Degree Sum",
      formula: "\\sum_{v \\in V} deg^+(v) = \\sum_{v \\in V} deg^-(v) = |E|",
      variables: "$deg^+(v)$ = out-degree of $v$; $deg^-(v)$ = in-degree of $v$; $|E|$ = number of directed edges.",
      conditions: "Applies to any finite directed graph (digraph).",
      derivation: "Every directed edge $u \\to v$ leaves one tail vertex ($+1$ to $deg^+(u)$) and enters one head vertex ($+1$ to $deg^-(v)$). Summing over all $v \\in V$ counts each edge once.",
      example: "In a digraph with $|E| = 9$ edges, the sum of all out-degrees is $9$ and the sum of all in-degrees is also $9$.",
      examApplication: "Used in verifying Kahn's topological sort initialization and checking consistency of directed degree sequences."
    },
    {
      id: "formula-dsa-graph-vertices-edges-odd",
      name: "Parity of Odd-Degree Vertices",
      formula: "|\\{v \\in V : deg(v) \\text{ is odd}\\}| \\equiv 0 \\pmod 2",
      variables: "$deg(v)$ = degree of vertex $v$ in an undirected graph $G = (V, E)$.",
      conditions: "Holds for every finite undirected graph.",
      derivation: "Split $\\sum deg(v) = \\sum_{\\text{even}} deg(v) + \\sum_{\\text{odd}} deg(v) = 2|E|$. Since $2|E|$ and $\\sum_{\\text{even}} deg(v)$ are even, $\\sum_{\\text{odd}} deg(v)$ must be even, which requires an even number of odd terms.",
      example: "A graph cannot have degree sequence `(3, 3, 3, 2, 2)` because there are $3$ (an odd number) vertices of odd degree.",
      examApplication: "Instant elimination trick in degree-sequence MCQs and Eulerian path/circuit existence checks ($0$ or $2$ odd-degree vertices)."
    }
  ],

  "dsa-graph-complete": [
    {
      id: "formula-dsa-graph-complete-undirected",
      name: "Maximum Edges in a Simple Undirected Graph (K_n)",
      formula: "|E|_{\\max} = \\binom{n}{2} = \\frac{n(n - 1)}{2}",
      variables: "$|E|_{\\max}$ = edge count of complete graph $K_n$; $n = |V|$ = number of vertices.",
      conditions: "Simple undirected graph (no self-loops, no parallel edges), $n \\ge 1$.",
      derivation: "Every unordered pair of distinct vertices can be connected by at most one edge, giving $\\binom{n}{2} = n(n - 1)/2$ edges. Equivalently, each of $n$ vertices has degree $n - 1$, so by Handshaking, $|E| = n(n-1)/2$.",
      example: "For $n = 6$ vertices: $K_6$ has $\\frac{6 \\times 5}{2} = 15$ edges.",
      examApplication: "Establishes the $O(V^2)$ upper bound on $|E|$ for dense graphs and tests whether $K_n$ is Eulerian ($n$ odd) or Hamiltonian ($n \\ge 3$)."
    },
    {
      id: "formula-dsa-graph-complete-directed",
      name: "Maximum Edges in a Simple Directed Graph",
      formula: "|E|_{\\max} = n(n - 1)",
      variables: "$|E|_{\\max}$ = maximum directed edges; $n = |V|$ = number of vertices.",
      conditions: "Simple directed graph (no self-loops; ordered pairs $(u, v)$ and $(v, u)$ are distinct).",
      derivation: "Each of the $n$ vertices can have a directed edge to every other $n - 1$ vertices, yielding $n(n - 1)$ ordered pairs.",
      example: "A complete simple digraph on $n = 6$ vertices has $6 \\times 5 = 30$ directed edges.",
      examApplication: "Distinguish carefully between simple undirected ($n(n-1)/2$) and simple directed ($n(n-1)$) in exam edge-bound questions."
    },
    {
      id: "formula-dsa-graph-complete-density",
      name: "Undirected Graph Density",
      formula: "D = \\frac{2|E|}{n(n - 1)}",
      variables: "$D$ = graph density ($0 \\le D \\le 1$); $|E|$ = actual edges; $n = |V|$ = vertices ($n \\ge 2$).",
      conditions: "Simple undirected graph with $n \\ge 2$. (For simple directed graphs, $D = \\frac{|E|}{n(n - 1)}$.)",
      derivation: "Density is the ratio of actual edges $|E|$ to maximum possible edges $\\frac{n(n-1)}{2}$, giving $\\frac{|E|}{n(n-1)/2} = \\frac{2|E|}{n(n-1)}$.",
      example: "A graph with $n = 5$ vertices and $|E| = 4$ edges has density $D = \\frac{2 \\times 4}{5 \\times 4} = \\frac{8}{20} = 0.4$ (sparse).",
      examApplication: "Guides representation choice: low $D$ (sparse, $|E| \\ll V^2$) favors Adjacency List; $D \\to 1$ (dense) favors Adjacency Matrix."
    }
  ],

  "dsa-graph-bipartite": [
    {
      id: "formula-dsa-graph-bipartite-max-edges",
      name: "Maximum Edges in a Bipartite Graph",
      formula: "|E|_{\\max} = \\lfloor \\frac{n^2}{4} \\rfloor = \\lfloor \\frac{n}{2} \\rfloor \\cdot \\lceil \\frac{n}{2} \\rceil",
      variables: "$|E|_{\\max}$ = maximum edges in an $n$-vertex simple bipartite graph; $n = |V|$.",
      conditions: "Simple undirected graph with no odd-length cycles; vertex set partitioned as $V = U \\cup W$ with $|U| + |W| = n$.",
      derivation: "A complete bipartite graph $K_{a, b}$ has $a \\cdot b$ edges where $a + b = n$. By AM-GM, $a(n - a)$ is maximized when $a = \\lfloor n/2 \\rfloor$ and $b = \\lceil n/2 \\rceil$, giving $\\lfloor n^2/4 \\rfloor$ (Mantel's theorem).",
      example: "For $n = 7$ vertices: balanced partition is $K_{3, 4}$, giving $\\lfloor 49/4 \\rfloor = 12$ max edges. For $n = 8$: $K_{4, 4}$ gives $16$ edges.",
      examApplication: "Frequent GATE question: 'What is the maximum number of edges in a bipartite graph on $n$ vertices?' (Answer: $\\lfloor n^2/4 \\rfloor$.)"
    }
  ],

  "dsa-graph-acyclic": [
    {
      id: "formula-dsa-graph-acyclic-dag-max",
      name: "Maximum Edges in a Directed Acyclic Graph (DAG)",
      formula: "|E|_{\\max} = \\frac{n(n - 1)}{2}",
      variables: "$|E|_{\\max}$ = maximum directed edges in an $n$-vertex DAG; $n = |V|$.",
      conditions: "Simple directed graph with no directed cycles ($n \\ge 1$).",
      derivation: "Every DAG admits a topological ordering $v_1, v_2, \\dots, v_n$ where all edges go strictly forward ($v_i \\to v_j$ with $i < j$). There are at most $\\binom{n}{2} = \\frac{n(n-1)}{2}$ such forward pairs.",
      example: "A 5-vertex DAG can have at most $\\frac{5 \\times 4}{2} = 10$ directed edges (forming a transitive tournament).",
      examApplication: "Contrasts with general digraphs ($n(n-1)$) and undirected forests ($n - 1$): a DAG can have $\\Theta(V^2)$ edges while remaining acyclic."
    }
  ],

  "dsa-graph-connected": [
    {
      id: "formula-dsa-graph-connected-min",
      name: "Minimum Edges for Connectivity",
      formula: "|E|_{\\min} = n - 1",
      variables: "$|E|_{\\min}$ = minimum edges required to connect $n$ vertices; $n = |V|$.",
      conditions: "Undirected graph with $n \\ge 1$ vertices; equality holds iff the graph is a tree.",
      derivation: "Starting with $n$ isolated components, each edge merges at most two components into one. Reaching $1$ component requires at least $n - 1$ merges.",
      example: "Connecting $n = 8$ servers in a single network requires at least $8 - 1 = 7$ links (a spanning tree).",
      examApplication: "Used in minimum-link network problems and as the base edge count for every Minimum Spanning Tree."
    },
    {
      id: "formula-dsa-graph-connected-disconnected-max",
      name: "Maximum Edges in a Disconnected Graph with k Components",
      formula: "|E|_{\\max} = \\frac{(n - k)(n - k + 1)}{2}",
      variables: "$|E|_{\\max}$ = maximum edges; $n = |V|$ vertices; $k$ = number of connected components ($1 \\le k \\le n$).",
      conditions: "Simple undirected graph with $n$ vertices split into $k$ components. For a disconnected graph ($k \\ge 2$), setting $k = 2$ gives $\\frac{(n-1)(n-2)}{2}$.",
      derivation: "To maximize edges across $k$ components, make $k - 1$ components isolated singletons (0 edges) and pack all remaining $n - (k - 1) = n - k + 1$ vertices into one clique $K_{n - k + 1}$, which has $\\binom{n - k + 1}{2}$ edges.",
      example: "For $n = 6$ vertices and $k = 2$ components (disconnected): $|E|_{\\max} = \\frac{(6-2)(6-2+1)}{2} = \\frac{4 \\times 5}{2} = 10$ (one $K_5$ plus one isolated vertex). Any graph with $6$ vertices and $11$ edges MUST be connected!",
      examApplication: "Classic GATE trap: 'What is the maximum number of edges in a disconnected simple graph on $n$ vertices?' Answer: $\\binom{n-1}{2} = \\frac{(n-1)(n-2)}{2}$."
    }
  ],

  "dsa-graph-mst": [
    {
      id: "formula-dsa-graph-mst-cayley",
      name: "Cayley's Formula (Spanning Trees of K_n)",
      formula: "\\tau(K_n) = n^{n - 2}",
      variables: "$\\tau(K_n)$ = number of distinct labeled spanning trees of the complete graph $K_n$; $n = |V|$.",
      conditions: "Valid for complete labeled graph $K_n$ with $n \\ge 2$ (and $n = 1$ gives $1$).",
      derivation: "Each labeled tree on $n$ vertices corresponds bijectively to a Prüfer sequence of length $n - 2$ over the alphabet $\\{1, \\dots, n\\}$, giving $n^{n-2}$ trees.",
      example: "For $K_4$ ($n = 4$): $\\tau(K_4) = 4^{4-2} = 4^2 = 16$ distinct spanning trees. For $K_5$: $5^3 = 125$.",
      examApplication: "Direct GATE/UGC-NET formula question: 'How many spanning trees does $K_n$ have?' (Note: for general graphs, use Kirchhoff's Matrix-Tree Theorem.)"
    },
    {
      id: "formula-dsa-graph-mst-edges",
      name: "MST Edge Count",
      formula: "|E_{\\text{MST}}| = |V| - 1",
      variables: "$|E_{\\text{MST}}|$ = number of edges in any spanning tree / Minimum Spanning Tree; $|V|$ = number of vertices.",
      conditions: "Graph $G = (V, E)$ must be connected and undirected ($|V| \\ge 1$). If $G$ has $k$ components, a minimum spanning forest has $|V| - k$ edges.",
      derivation: "A spanning tree connects all $|V|$ vertices without cycles, so by the tree edge-count theorem it has exactly $|V| - 1$ edges.",
      example: "For a connected weighted graph with $|V| = 9$ vertices and $|E| = 20$ edges, Kruskal's and Prim's algorithms both terminate after selecting exactly $9 - 1 = 8$ edges.",
      examApplication: "Early-stopping condition in Kruskal's algorithm: halt as soon as `edgesSelected === V - 1`."
    }
  ],

  "dsa-graph-representation": [
    {
      id: "formula-dsa-graph-representation-space",
      name: "Adjacency Matrix vs Adjacency List Space",
      formula: "S_{\\text{matrix}} = \\Theta(V^2), \\qquad S_{\\text{list}} = \\Theta(V + E)",
      variables: "$V = |V|$ = vertex count; $E = |E|$ = edge count.",
      conditions: "Standard unweighted or weighted storage. Adjacency list uses $V + 2E$ entries for undirected graphs and $V + E$ for directed graphs.",
      derivation: "An adjacency matrix stores a $V \\times V$ grid regardless of $E$. An adjacency list stores an array of $V$ head pointers plus one node per directed edge (or two per undirected edge).",
      example: "For a sparse graph with $V = 10{,}000$ and $E = 20{,}000$: matrix needs $10^8$ cells (~100 MB), whereas list needs $10{,}000 + 40{,}000 = 50{,}000$ entries (<1 MB).",
      examApplication: "Explains why BFS/DFS run in $O(V + E)$ with an adjacency list but $O(V^2)$ with an adjacency matrix."
    }
  ],

  "dsa-graph-dijkstra": [
    {
      id: "formula-dsa-graph-dijkstra-complexity",
      name: "Dijkstra's Algorithm Time Complexity",
      formula: "T_{\\text{heap}} = O((V + E) \\log V), \\qquad T_{\\text{matrix}} = O(V^2)",
      variables: "$V = |V|$ = vertices; $E = |E|$ = edges.",
      conditions: "Requires all edge weights $w(u, v) \\ge 0$. Binary min-heap + adjacency list gives $O((V + E)\\log V)$; unindexed array + adjacency matrix gives $O(V^2)$ (optimal for dense graphs where $E = \\Theta(V^2)$).",
      derivation: "Binary heap performs $V$ `extractMin` calls ($O(V \\log V)$) and up to $E$ `decreaseKey` / lazy pushes ($O(E \\log V)$). Without a heap, finding the min vertex takes $O(V)$ per step ($V^2$ total) plus $O(E)$ relaxations.",
      example: "For a sparse road network ($V = 10^5, E = 2 \\times 10^5$): binary heap takes $\\sim 3 \\times 10^5 \\log_2(10^5) \\approx 5 \\times 10^6$ ops vs $10^{10}$ ops for $O(V^2)$.",
      examApplication: "With a Fibonacci heap, amortized `decreaseKey` is $O(1)$, improving the bound to $O(E + V \\log V)$—a classic GATE comparison question."
    }
  ],

  "dsa-graph-bellman-ford": [
    {
      id: "formula-dsa-graph-bellman-ford-complexity",
      name: "Bellman-Ford Complexity & Max Simple Path Length",
      formula: "T(V, E) = O(V \\cdot E), \\qquad L_{\\max} = V - 1",
      variables: "$V = |V|$ = vertices; $E = |E|$ = edges; $L_{\\max}$ = maximum edges in any simple shortest path.",
      conditions: "Handles negative edge weights. Fails to produce finite shortest paths if a negative-weight cycle is reachable from the source.",
      derivation: "Any cycle-free path on $V$ vertices visits each vertex at most once and therefore has at most $V - 1$ edges. Relaxing all $E$ edges $V - 1$ times guarantees convergence; a $V$-th pass detects negative cycles.",
      example: "For $V = 6$ vertices and $E = 10$ edges: Bellman-Ford runs $6 - 1 = 5$ relaxation passes over $10$ edges ($50$ relaxations), plus $1$ pass ($10$ checks) to detect negative cycles.",
      examApplication: "Asked in GATE/SEBI: why $V - 1$ iterations are sufficient and how the $V$-th iteration detects negative-weight cycles."
    }
  ],

  "dsa-graph-floyd-warshall": [
    {
      id: "formula-dsa-graph-floyd-warshall-complexity",
      name: "Floyd-Warshall All-Pairs Shortest Path Complexity",
      formula: "T(V) = O(V^3), \\qquad S(V) = O(V^2)",
      variables: "$V = |V|$ = number of vertices.",
      conditions: "Computes all-pairs shortest paths (APSP) for directed/undirected weighted graphs with no negative-weight cycles (negative edges allowed).",
      derivation: "Dynamic programming recurrence $d^{(k)}[i][j] = \\min(d^{(k-1)}[i][j],\\; d^{(k-1)}[i][k] + d^{(k-1)}[k][j])$ runs 3 nested loops of size $V$ over a $V \\times V$ distance matrix.",
      example: "For $V = 100$ nodes, Floyd-Warshall performs $100^3 = 10^6$ relaxation steps using a $100 \\times 100$ matrix ($10{,}000$ entries).",
      examApplication: "Negative cycles are detected on the diagonal: if `dist[i][i] < 0` for any $i$ after completion, a negative cycle exists."
    }
  ],

  "dsa-graph-dsu": [
    {
      id: "formula-dsa-graph-dsu-ackermann",
      name: "Disjoint Set Union (DSU) Amortized Complexity",
      formula: "T_{\\text{amortized}}(m, n) = O(\\alpha(n))",
      variables: "$\\alpha(n)$ = inverse Ackermann function; $n$ = number of elements; $m$ = number of `find` / `union` operations.",
      conditions: "Achieved when **both** Path Compression (in `find`) and Union by Rank/Size (in `union`) are used together.",
      derivation: "Tarjan proved that $m$ operations on $n$ elements take $O(m \\cdot \\alpha(n))$ total time, where $\\alpha(n) = \\min\\{k \\ge 1 : A(k, k) \\ge n\\}$ grows so slowly that $\\alpha(n) \\le 4$ for any $n \\le 2^{2^{2^{65536}}}$.",
      example: "For $n = 10^9$ elements and $m = 10^9$ operations, $\\alpha(10^9) \\le 4$, making each `find`/`union` effectively $O(1)$ amortized.",
      examApplication: "Critical GATE distinction: Union by Rank alone gives $O(\\log n)$ per op; Path Compression alone gives $O(\\log n)$ amortized; **both together** give $O(\\alpha(n))$."
    }
  ]
};
