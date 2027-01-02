import type { CoreCSSubConceptUnit } from "@/types/core-cs";

export const TREE_EXTRA_1_UNITS: Record<string, CoreCSSubConceptUnit[]> = {
  "dsa-tree-terminology": [
    {
      id: "su-t1a-1",
      title: "Edge Count in a Connected Tree (E = n - 1)",
      summary: [
        "- Every non-empty tree with `n` vertices is a **connected acyclic graph** with exact edge count `E = n - 1`.",
        "- Each non-root node has **exactly one parent**, contributing one incoming edge; the root has none.",
        "- Removing any single edge disconnects the tree into two components; adding any edge creates a unique cycle.",
      ].join("\n"),
      keyTrap: "Do not confuse `n - 1` edges with `n` vertices when computing adjacency list sizes or BFS/DFS edge relaxations.",
      mcq: {
        id: "su-t1a-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A connected acyclic graph (tree) has `47` vertices. How many edges does it contain?",
        options: ["46", "45", "47", "48"],
        correctOptionIndex: 0,
        answer: "46",
        explanation:
          "Every tree on `n` vertices has `n - 1` edges because each of the `n - 1` non-root nodes has a unique parent edge. For `n = 47`, `E = 47 - 1 = 46`.",
        optionExplanations: [
          "Correct: `E = n - 1 = 47 - 1 = 46`.",
          "`45 = n - 2` would correspond to a forest of 2 trees, not a single connected tree.",
          "`47 = n` would introduce a cycle (a unicyclic graph).",
          "`48 = n + 1` is the count of null pointers in a binary tree, not edges.",
        ],
      },
    },
    {
      id: "su-t1a-2",
      title: "Edges in a Forest of k Trees (E = n - k)",
      summary: [
        "- A **forest** is a disjoint union of `k` trees (`k >= 1`) with no cycles.",
        "- Summing `(n_i - 1)` across all `k` trees gives total edges `E = n - k`, where `n = Σ n_i`.",
        "- Conversely, an acyclic graph with `n` vertices and `E` edges has `k = n - E` connected components.",
      ].join("\n"),
      keyTrap: "Even isolated single-vertex trees count toward `k` in `E = n - k`; never ignore components of size 1.",
      mcq: {
        id: "su-t1a-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An undirected acyclic graph (forest) has `30` vertices and `23` edges. How many trees (connected components) are in this forest?",
        options: ["7", "6", "8", "24"],
        correctOptionIndex: 0,
        answer: "7",
        explanation:
          "In any forest with `n` vertices, `E` edges, and `k` trees, `E = n - k`. Rearranging gives `k = n - E = 30 - 23 = 7`.",
        optionExplanations: [
          "Correct: `k = 30 - 23 = 7` connected tree components.",
          "`6` trees would yield `30 - 6 = 24` edges.",
          "`8` trees would yield `30 - 8 = 22` edges.",
          "`24` confuses `E + 1` (single-tree vertex count) with component count.",
        ],
      },
    },
    {
      id: "su-t1a-3",
      title: "Null Pointers in a Binary Tree (n + 1)",
      summary: [
        "- A binary tree with `n` nodes has `2n` total child pointer fields (`left` and `right` per node).",
        "- Exactly `n - 1` pointers point to non-root child nodes (one per edge).",
        "- Therefore, the number of `NULL` pointers is `2n - (n - 1) = n + 1`.",
      ].join("\n"),
      keyTrap: "Threaded binary trees specifically repurpose these `n + 1` null pointers into inorder predecessor/successor threads.",
      mcq: {
        id: "su-t1a-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A linked representation of a binary tree has `18` nodes, each storing `left` and `right` child pointers. How many child pointers are `NULL`?",
        options: ["17", "18", "36", "19"],
        correctOptionIndex: 3,
        answer: "19",
        explanation:
          "Total pointer slots = `2n = 36`. Non-null child pointers = edges = `n - 1 = 17`. Remaining `NULL` pointers = `36 - 17 = 19` (`n + 1`).",
        optionExplanations: [
          "`17 = n - 1` is the count of non-null child pointers (edges).",
          "`18 = n` undercounts by 1.",
          "`36 = 2n` is the total number of pointer fields, not the null ones.",
          "Correct: `n + 1 = 18 + 1 = 19` null pointers regardless of tree shape.",
        ],
      },
    },
    {
      id: "su-t1a-4",
      title: "Unlabeled Binary Trees via Catalan Numbers (C_n)",
      summary: [
        "- The number of structurally distinct **unlabeled** binary trees on `n` nodes is the `n`-th Catalan number: `C_n = (1 / (n + 1)) * C(2n, n)`.",
        "- Small values to memorize: `C_0 = 1, C_1 = 1, C_2 = 2, C_3 = 5, C_4 = 14, C_5 = 42`.",
        "- `C_n` also counts valid parenthesizations of `n` pairs and distinct BST shapes on `n` distinct keys.",
      ].join("\n"),
      keyTrap: "Read carefully whether nodes are **unlabeled** (`C_n`) or **labeled** (`n! * C_n`); BSTs on `n` fixed keys have only `C_n` shapes because key order is fixed.",
      mcq: {
        id: "su-t1a-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many structurally distinct unlabeled binary trees can be formed with `4` nodes?",
        options: ["5", "12", "42", "14"],
        correctOptionIndex: 3,
        answer: "14",
        explanation:
          "Using the Catalan formula `C_4 = C(8, 4) / (4 + 1) = 70 / 5 = 14`.",
        optionExplanations: [
          "`5` is `C_3`, the count for `3` nodes.",
          "`12` is an arbitrary distractor not equal to any Catalan number.",
          "`42` is `C_5`, the count for `5` nodes.",
          "Correct: `C_4 = 14` distinct unlabeled binary trees.",
        ],
      },
    },
    {
      id: "su-t1a-5",
      title: "Labeled Binary Trees (n! * C_n)",
      summary: [
        "- For each of the `C_n` unlabeled binary tree shapes on `n` nodes, any of the `n!` permutations of `n` distinct labels can be assigned to the positions.",
        "- Thus, the total number of **labeled** binary trees is `n! * C_n = (2n)! / (n + 1)!`.",
        "- For `n = 3`: `3! * C_3 = 6 * 5 = 30` labeled binary trees.",
      ].join("\n"),
      keyTrap: "Do NOT multiply by `n!` for Binary Search Trees on `n` given keys—BST ordering fixes the labels for each shape (`C_n` only).",
      mcq: {
        id: "su-t1a-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many distinct **labeled** binary trees can be constructed using `3` distinct keys `{A, B, C}` (without any BST ordering constraint)?",
        options: ["5", "6", "15", "30"],
        correctOptionIndex: 3,
        answer: "30",
        explanation:
          "There are `C_3 = 5` unlabeled binary tree shapes on 3 nodes, and `3! = 6` ways to assign `{A, B, C}` to the 3 positions, giving `5 * 6 = 30` labeled binary trees.",
        optionExplanations: [
          "`5 = C_3` counts only unlabeled binary trees (or valid BSTs on 3 keys).",
          "`6 = 3!` ignores the 5 distinct tree topologies.",
          "`15` miscomputes `C_3 * 3` instead of `C_3 * 3!`.",
          "Correct: `3! * C_3 = 6 * 5 = 30`.",
        ],
      },
    },
    {
      id: "su-t1a-6",
      title: "Node Degree vs Graph Edge Incidence",
      summary: [
        "- In rooted trees (DSA convention), a node's **degree** is its number of **children** (out-degree), NOT including its parent edge.",
        "- In undirected graph theory, a vertex's degree counts all incident edges (children + 1 parent edge for non-root nodes).",
        "- A leaf in a rooted tree has DSA degree `0`, even though its graph-theoretic degree is `1` (for `n > 1`).",
      ].join("\n"),
      keyTrap: "Always check context: DSA tree problems define degree as **number of children**; graph handshaking `Σdeg = 2E` uses undirected incident edges.",
      mcq: {
        id: "su-t1a-q6",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In standard DSA rooted-tree terminology, what is the degree of a non-root leaf node `X` that has a parent and no children?",
        options: ["0", "1", "2", "Undefined"],
        correctOptionIndex: 0,
        answer: "0",
        explanation:
          "In rooted-tree terminology used in Data Structures, the degree of a node equals its number of children. A leaf has no children, so its degree is `0`.",
        optionExplanations: [
          "Correct: rooted-tree degree counts children only, so a leaf has degree `0`.",
          "`1` is the undirected graph degree (counting the parent edge), not the rooted-tree degree.",
          "`2` would mean two children.",
          "Tree node degree is always well-defined as a non-negative integer.",
        ],
      },
    },
    {
      id: "su-t1a-7",
      title: "Leaf vs Internal Node Definitions",
      summary: [
        "- A **leaf (external) node** has `0` children; an **internal node** has at least `1` child.",
        "- In a single-node tree (`n = 1`), the root itself has `0` children, so it is a **leaf** (and `I = 0`, `L = 1`).",
        "- For every tree, `n = I + L` partitions all vertices cleanly into internal and leaf nodes.",
      ].join("\n"),
      keyTrap: "The root is an internal node only when `n >= 2`; when `n = 1`, the root is a leaf.",
      mcq: {
        id: "su-t1a-q7",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Consider a tree consisting of a single node `R` (`n = 1`). Which statement is true under standard tree definitions?",
        options: [
          "`R` is a leaf node because it has `0` children.",
          "`R` is an internal node because it is the root.",
          "`R` is neither a leaf nor an internal node.",
          "The tree has `0` leaves and `1` internal node.",
        ],
        correctOptionIndex: 0,
        answer: "`R` is a leaf node because it has `0` children.",
        explanation:
          "Being a leaf depends solely on having `0` children. Since `R` has no children, `R` is a leaf (`L = 1, I = 0`), satisfying `L = (k-1)I + 1 = 1`.",
        optionExplanations: [
          "Correct: zero children defines a leaf node, even when that node is the root.",
          "Root status and internal status are independent; a root with 0 children is a leaf.",
          "Every node in a tree is either a leaf (`0` children) or internal (`>= 1` child).",
          "This contradicts `n = I + L` and `0`-child leaf definition.",
        ],
      },
    },
  ],

  "dsa-tree-root-parent-child": [
    {
      id: "su-t1b-1",
      title: "Root In-Degree 0 and Unique Parent Property",
      summary: [
        "- A rooted tree designates one special node as the **root**, which has **in-degree 0** (no parent).",
        "- Every other node `v != root` has **in-degree 1** (a unique parent `parent(v)`).",
        "- If a directed graph has a node with in-degree `>= 2` or two nodes with in-degree `0`, it cannot be a single rooted tree.",
      ].join("\n"),
      keyTrap: "A DAG where two paths merge into one node (`in-degree >= 2`) is NOT a tree, even if it has a single root and no cycles.",
      mcq: {
        id: "su-t1b-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a directed rooted tree of `n >= 2` nodes (edges directed from parent to child), which in-degree profile holds?",
        options: [
          "Exactly one node has in-degree `0`, and all other `n - 1` nodes have in-degree `1`.",
          "Every node has in-degree `1`.",
          "At least one node has in-degree `0`, and leaves have in-degree `2`.",
          "The root has in-degree `1`, and leaves have in-degree `0`.",
        ],
        correctOptionIndex: 0,
        answer: "Exactly one node has in-degree `0`, and all other `n - 1` nodes have in-degree `1`.",
        explanation:
          "With edges directed parent → child, the root has no parent (in-degree `0`), and every other node has exactly one parent (in-degree `1`).",
        optionExplanations: [
          "Correct: unique root (`in-degree = 0`) and unique parent for every non-root (`in-degree = 1`).",
          "If every node had in-degree `1`, there would be `n` edges and a directed cycle.",
          "Having multiple in-degree-0 nodes gives a forest; in-degree `2` breaks the tree property.",
          "Reverses root/leaf and confuses in-degree with out-degree.",
        ],
      },
    },
    {
      id: "su-t1b-2",
      title: "Unique Simple Path Between Any Two Nodes",
      summary: [
        "- Because a tree is connected and acyclic, there exists a **unique simple path** from the root to any node `u`.",
        "- More generally, between **any two nodes** `u` and `v` in a tree, there is **exactly one simple path**.",
        "- Adding even a single extra edge between `u` and `v` creates a second path and therefore a cycle.",
      ].join("\n"),
      keyTrap: "Uniqueness applies to **simple paths** (no repeated vertices); if backtracking were allowed, infinitely many walks would exist.",
      mcq: {
        id: "su-t1b-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which property is equivalent to an undirected graph `T` being a tree?",
        options: [
          "Between every pair of distinct vertices `u` and `v`, there is a **unique** simple path.",
          "Between every pair of distinct vertices `u` and `v`, there is at most one simple path and possibly none.",
          "Every vertex has degree at least `2`.",
          "There is a simple cycle passing through the root.",
        ],
        correctOptionIndex: 0,
        answer: "Between every pair of distinct vertices `u` and `v`, there is a **unique** simple path.",
        explanation:
          "Existence of a path for every pair means `T` is connected; uniqueness of the simple path means `T` is acyclic. Together, connected + acyclic defines a tree.",
        optionExplanations: [
          "Correct: existence gives connectivity and uniqueness gives acyclicity.",
          "Allowing zero paths describes a forest, which need not be connected.",
          "In a finite graph where every vertex has degree `>= 2`, a cycle must exist.",
          "Trees are acyclic by definition.",
        ],
      },
    },
    {
      id: "su-t1b-3",
      title: "Ancestors vs Proper Ancestors (and Descendants)",
      summary: [
        "- Every node on the path from the `root` to `u` (including `root` and `u` itself) is an **ancestor** of `u`.",
        "- A **proper ancestor** of `u` is an ancestor strictly above `u` (excluding `u` itself).",
        "- Symmetrically, `u` is a **proper descendant** of every proper ancestor of `u`; a node at depth `d` has `d + 1` ancestors and `d` proper ancestors.",
      ].join("\n"),
      keyTrap: "Check whether the question says **ancestor** (includes self) or **proper ancestor** (excludes self)—that off-by-1 is a classic exam trap.",
      mcq: {
        id: "su-t1b-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a rooted tree, node `X` is at depth `4` (where the root is at depth `0`). How many **proper ancestors** does `X` have?",
        options: ["4", "3", "5", "Cannot be determined without knowing the tree's height"],
        correctOptionIndex: 0,
        answer: "4",
        explanation:
          "The path from the root (depth 0) to `X` (depth 4) contains `5` nodes: `root, a1, a2, a3, X`. Excluding `X` itself leaves `4` proper ancestors.",
        optionExplanations: [
          "Correct: `depth(X) = 4` equals the exact count of proper ancestors.",
          "`3` excludes both `X` and the root.",
          "`5` is the total number of ancestors (including `X` itself).",
          "Proper ancestor count depends only on `depth(X)`, not on total tree height.",
        ],
      },
    },
    {
      id: "su-t1b-4",
      title: "Subtree Size Recurrence (1 + left + right)",
      summary: [
        "- The **subtree** rooted at `u` consists of `u` and all of its descendants.",
        "- Its size satisfies `size(u) = 1 + Σ size(c)` over all children `c` of `u` (for binary trees: `1 + size(u.left) + size(u.right)`).",
        "- Base case: `size(null) = 0`, and every leaf `v` has `size(v) = 1`.",
      ].join("\n"),
      keyTrap: "Do not forget the `+ 1` for node `u` itself, and remember a leaf's subtree size is `1` (not `0`).",
      mcq: {
        id: "su-t1b-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a binary tree, root `R` has left child `A` and right child `B`. `A` has `4` descendants, and `B` is a leaf. What is the subtree size of `R`?",
        options: ["5", "6", "7", "8"],
        correctOptionIndex: 2,
        answer: "7",
        explanation:
          "Subtree size of `A` = `1 + 4 = 5` (including `A` itself). Subtree size of leaf `B` = `1`. Therefore, `size(R) = 1 + 5 + 1 = 7`.",
        optionExplanations: [
          "`5` forgets to count `R` and `B`.",
          "`6` forgets either `A` itself or `R` itself.",
          "Correct: `1 (R) + (1 + 4) (A's subtree) + 1 (B) = 7`.",
          "`8` double-counts one of the nodes.",
        ],
      },
    },
    {
      id: "su-t1b-5",
      title: "Siblings vs Cousins",
      summary: [
        "- **Siblings**: two distinct nodes that share the **same immediate parent**.",
        "- **Cousins**: two nodes at the **same depth** whose parents are **different** (often first cousins: same depth, different parents, same grandparent).",
        "- Both siblings and cousins lie on the same level, so siblings are at depth `d` with `parent(u) = parent(v)`, while cousins have `parent(u) != parent(v)`.",
      ].join("\n"),
      keyTrap: "A node is never its own sibling, and nodes at **different** depths are neither siblings nor cousins.",
      mcq: {
        id: "su-t1b-q5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a rooted tree, nodes `P` and `Q` are at depth `3`. `P`'s parent is `A` and `Q`'s parent is `B` (`A != B`), where `A` and `B` are children of `R`. What is the relationship between `P` and `Q`?",
        options: [
          "`P` and `Q` are cousins.",
          "`P` and `Q` are siblings.",
          "`P` is an ancestor of `Q`.",
          "`P` and `Q` are unrelated because they are in different subtrees of `R`.",
        ],
        correctOptionIndex: 0,
        answer: "`P` and `Q` are cousins.",
        explanation:
          "`P` and `Q` are at the same depth (`3`) with different parents (`A != B`) that are siblings (both children of `R`), which is the exact definition of cousins.",
        optionExplanations: [
          "Correct: same depth, different parents.",
          "Siblings must share the exact same immediate parent.",
          "Two distinct nodes at the same depth cannot have an ancestor-descendant relationship.",
          "In tree terminology, same-depth nodes with different parents are explicitly called cousins.",
        ],
      },
    },
    {
      id: "su-t1b-6",
      title: "External (Leaf) vs Internal Nodes in Subtrees",
      summary: [
        "- A node with no children is an **external node** (leaf); any node with `>= 1` child is an **internal node**.",
        "- Every node in a tree is the root of a subtree; a leaf's subtree has size `1` and height `0`.",
        "- Removing all leaves from a tree of `n >= 2` nodes leaves a tree consisting exclusively of the original internal nodes.",
      ].join("\n"),
      keyTrap: "When you strip all leaves from a tree, some formerly internal nodes may *become* new leaves in the reduced tree.",
      mcq: {
        id: "su-t1b-q6",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "If all `L` leaf nodes are deleted from a rooted tree `T` having `I >= 1` internal nodes, which statement about the remaining graph `T'` is ALWAYS true?",
        options: [
          "`T'` is still a single connected tree with `I` nodes.",
          "`T'` is disconnected into `L` components.",
          "`T'` has no leaves.",
          "`T'` has `I - 1` nodes because the root is also deleted.",
        ],
        correctOptionIndex: 0,
        answer: "`T'` is still a single connected tree with `I` nodes.",
        explanation:
          "Deleting leaves never disconnects any path between internal nodes (since leaves have no children to pass through). Since `I >= 1`, the root survives, leaving a single tree on the `I` internal nodes.",
        optionExplanations: [
          "Correct: `T'` remains a connected tree of size `I`.",
          "Leaves are endpoints of paths, so deleting them cannot disconnect internal nodes.",
          "Every non-empty finite tree has at least one leaf, so `T'` must have at least one leaf.",
          "Since `I >= 1`, the root has at least one child and is therefore internal, so it is not deleted.",
        ],
      },
    },
    {
      id: "su-t1b-7",
      title: "Distance Between Two Nodes via LCA",
      summary: [
        "- The **Lowest Common Ancestor (LCA)** of `u` and `v` is the deepest node that is an ancestor of both `u` and `v`.",
        "- The unique simple path between `u` and `v` goes up from `u` to `LCA(u, v)` and down to `v`.",
        "- Therefore, `dist(u, v) = depth(u) + depth(v) - 2 * depth(LCA(u, v))`.",
      ].join("\n"),
      keyTrap: "Do NOT forget the factor of `2` in `- 2 * depth(LCA)`—the shared prefix from root to LCA is counted in *both* `depth(u)` and `depth(v)`.",
      mcq: {
        id: "su-t1b-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a rooted tree, `depth(u) = 5`, `depth(v) = 4`, and `depth(LCA(u, v)) = 2`. What is the edge distance `dist(u, v)`?",
        options: ["5", "6", "7", "9"],
        correctOptionIndex: 0,
        answer: "5",
        explanation:
          "`dist(u, v) = depth(u) + depth(v) - 2 * depth(LCA(u, v)) = 5 + 4 - 2(2) = 9 - 4 = 5` edges.",
        optionExplanations: [
          "Correct: `5 + 4 - 2 * 2 = 5`.",
          "`6` comes from subtracting `depth(LCA)` once instead of twice (`5 + 4 - 2 = 7`, or miscalculation).",
          "`7 = 5 + 4 - 2` forgets the factor of `2` on `depth(LCA)`.",
          "`9 = 5 + 4` assumes `LCA` is the root at depth `0`.",
        ],
      },
    },
  ],

  "dsa-tree-degree": [
    {
      id: "su-t1c-1",
      title: "Node Degree Equals Children Count",
      summary: [
        "- In a rooted tree, `deg(v)` is the number of **subtrees** (children) directly attached to `v`.",
        "- A leaf has `deg(v) = 0`; a unary node has `deg(v) = 1`; a binary node with both children has `deg(v) = 2`.",
        "- Summing node degrees over all `n` nodes in a rooted tree gives `Σ deg(v) = n - 1` (each non-root node is counted once as a child).",
      ].join("\n"),
      keyTrap: "Rooted-tree degree sum is `n - 1`, whereas undirected graph degree sum is `2(n - 1)`.",
      mcq: {
        id: "su-t1c-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a rooted tree with `12` nodes, we compute `deg(v)` as the number of children of `v` for each node. What is `Σ deg(v)` across all `12` nodes?",
        options: ["11", "12", "22", "24"],
        correctOptionIndex: 0,
        answer: "11",
        explanation:
          "Each node except the root is a child of exactly one parent. Hence the sum of child counts equals the number of edges, `n - 1 = 12 - 1 = 11`.",
        optionExplanations: [
          "Correct: `Σ children(v) = E = n - 1 = 11`.",
          "`12` mistakenly counts the root as someone's child.",
          "`22 = 2(n - 1)` is the sum of *undirected* graph degrees (counting both parent and child incident edges).",
          "`24 = 2n` has no basis in tree degree sums.",
        ],
      },
    },
    {
      id: "su-t1c-2",
      title: "Degree of a Tree (Maximum Node Degree)",
      summary: [
        "- The **degree of a tree** is `max_{v in T} deg(v)`, the maximum number of children any single node has.",
        "- A binary tree is a tree of degree at most `2`; a ternary tree has degree at most `3`.",
        "- A tree with `n = 1` node has degree `0`.",
      ].join("\n"),
      keyTrap: "A binary tree can have degree `0`, `1`, or `2`—saying 'binary tree' means max degree `<= 2`, not that every node has 2 children.",
      mcq: {
        id: "su-t1c-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A rooted tree `T` has nodes whose child counts are `{0, 0, 0, 1, 2, 3, 1}`. What is the **degree of tree `T`**?",
        options: ["1", "2", "3", "7"],
        correctOptionIndex: 2,
        answer: "3",
        explanation:
          "The degree of a tree is defined as the maximum degree (number of children) among all its nodes: `max(0, 0, 0, 1, 2, 3, 1) = 3`.",
        optionExplanations: [
          "`1` is the average/median-like degree, not the tree degree.",
          "`2` ignores the node with `3` children.",
          "Correct: `max(deg(v)) = 3`.",
          "`7` is the sum of child counts (`n - 1` for `n = 8` nodes), not the degree of the tree.",
        ],
      },
    },
    {
      id: "su-t1c-3",
      title: "Handshaking Lemma in Trees (Σdeg = 2(n - 1))",
      summary: [
        "- Viewing a tree as an **undirected graph**, every edge contributes `1` to each of its two endpoints.",
        "- By the Handshaking Lemma, `Σ deg_graph(v) = 2E = 2(n - 1)`.",
        "- This identity immediately tells you the sum of incident-edge degrees without knowing the tree's shape.",
      ].join("\n"),
      keyTrap: "Distinguish `deg_graph(v)` (incident edges, sums to `2n - 2`) from `children(v)` (sums to `n - 1`).",
      mcq: {
        id: "su-t1c-q3",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An undirected tree has `2` vertices of graph-degree `4`, `3` vertices of graph-degree `3`, `4` vertices of graph-degree `2`, and all remaining `k` vertices have graph-degree `1`. Find `k`.",
        options: ["7", "8", "9", "10"],
        correctOptionIndex: 2,
        answer: "9",
        explanation:
          "Total vertices `n = 2 + 3 + 4 + k = 9 + k`. By Handshaking in trees, `Σ deg(v) = 2(n - 1)`: `2(4) + 3(3) + 4(2) + k = 2(8 + k)` → `25 + k = 16 + 2k` → `k = 9`.",
        optionExplanations: [
          "`7` gives `Σdeg = 32 != 2(16 - 1) = 30`.",
          "`8` gives `Σdeg = 33 != 2(17 - 1) = 32`.",
          "Correct: `k = 9` (`n = 18`, `Σdeg = 34 = 2 * 17`).",
          "`10` gives `Σdeg = 35 != 2(19 - 1) = 36`.",
        ],
      },
    },
    {
      id: "su-t1c-4",
      title: "Strict k-ary Tree Leaf Formula: L = (k - 1)I + 1",
      summary: [
        "- In a **strict (full) k-ary tree**, every internal node has **exactly `k` children**.",
        "- Equating total nodes `n = I + L` with edge count `n = kI + 1` (root + `k` children per internal node) gives `I + L = kI + 1`.",
        "- Solving for leaves yields `L = (k - 1)I + 1`, and `n = kI + 1`.",
      ].join("\n"),
      keyTrap: "This exact formula `L = (k - 1)I + 1` holds ONLY when every internal node has **exactly** `k` children (not 'at most `k`').",
      mcq: {
        id: "su-t1c-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A strict `4`-ary (quad) tree (every internal node has exactly `4` children) has `10` internal nodes. How many leaf nodes does it have?",
        options: ["31", "30", "40", "41"],
        correctOptionIndex: 0,
        answer: "31",
        explanation:
          "Using `L = (k - 1)I + 1` with `k = 4` and `I = 10`: `L = (4 - 1)(10) + 1 = 30 + 1 = 31`.",
        optionExplanations: [
          "Correct: `L = 3 * 10 + 1 = 31` (total nodes `n = 41`).",
          "`30 = (k - 1)I` forgets the `+ 1`.",
          "`40 = kI` counts total child edges, not leaves.",
          "`41 = kI + 1` is the total number of nodes `n = I + L`, not the leaf count.",
        ],
      },
    },
    {
      id: "su-t1c-5",
      title: "Binary Tree Leaf vs Degree-2 Relation (n0 = n2 + 1)",
      summary: [
        "- In **any** binary tree (even non-full), let `n_0`, `n_1`, `n_2` be the counts of nodes with `0`, `1`, and `2` children.",
        "- Total nodes: `n = n_0 + n_1 + n_2`. Total edges: `n - 1 = 0*n_0 + 1*n_1 + 2*n_2`.",
        "- Subtracting gives `n_0 = n_2 + 1`—completely independent of `n_1`!",
      ].join("\n"),
      keyTrap: "Degree-1 nodes (`n_1`) cancel out completely when relating leaves (`n_0`) to degree-2 nodes (`n_2`).",
      mcq: {
        id: "su-t1c-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has `12` nodes of degree `2` and `9` nodes of degree `1`. How many leaf nodes (degree `0`) does it have?",
        options: ["13", "10", "21", "22"],
        correctOptionIndex: 0,
        answer: "13",
        explanation:
          "In any binary tree, `n_0 = n_2 + 1`, regardless of `n_1`. With `n_2 = 12`, `n_0 = 12 + 1 = 13`.",
        optionExplanations: [
          "Correct: `n_0 = n_2 + 1 = 12 + 1 = 13`.",
          "`10 = n_1 + 1` wrongly uses `n_1` instead of `n_2`.",
          "`21 = n_2 + n_1` adds internal node counts instead of applying `n_2 + 1`.",
          "`22 = n_2 + n_1 + 1` mistakenly includes `n_1`.",
        ],
      },
    },
    {
      id: "su-t1c-6",
      title: "Generalized Leaf Relation in Arbitrary k-ary Trees",
      summary: [
        "- For any tree with node counts `n_0, n_1, ..., n_k` by child count: `n = Σ n_i` and `n - 1 = Σ i * n_i`.",
        "- Solving for `n_0` (leaves): `n_0 = 1 + Σ_{i=2..k} (i - 1) * n_i`.",
        "- For a ternary tree (`k = 3`): `n_0 = 1 + n_2 + 2 * n_3` (again, `n_1` cancels out!).",
      ].join("\n"),
      keyTrap: "Notice the coefficient `(i - 1)`: degree-3 nodes contribute `+2` to the leaf count, not `+3`.",
      mcq: {
        id: "su-t1c-q6",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A rooted ternary tree (max degree `3`) has `4` nodes with `3` children, `5` nodes with `2` children, and `7` nodes with `1` child. How many leaf nodes does it have?",
        options: ["10", "21", "18", "14"],
        correctOptionIndex: 3,
        answer: "14",
        explanation:
          "Using `n_0 = 1 + n_2 + 2 * n_3`: `n_0 = 1 + 5 + 2(4) = 1 + 5 + 8 = 14`. (Check: `n = 14+7+5+4 = 30`, edges = `0+7+10+12 = 29 = n - 1`.)",
        optionExplanations: [
          "`10 = 1 + 5 + 4` uses coefficient `1` instead of `2` for `n_3`.",
          "`21` mistakenly adds `n_1 = 7` into the formula.",
          "`18 = 1 + 5 + 3(4)` uses coefficient `3` instead of `(3 - 1) = 2`.",
          "Correct: `n_0 = 1 + 5 + 2(4) = 14`.",
        ],
      },
    },
    {
      id: "su-t1c-7",
      title: "Maximum Children Constraint & Tree Validity",
      summary: [
        "- A **k-ary tree** enforces `0 <= children(v) <= k` for every node `v`.",
        "- In a binary tree (`k = 2`), every node has at most `2` children AND left/right positions are **ordered** (a single left child differs from a single right child).",
        "- In a general tree (unordered), child order does not matter and degree is unbounded.",
      ].join("\n"),
      keyTrap: "Binary trees are **ordered** trees: a root with one left child and a root with one right child are two **distinct** binary trees.",
      mcq: {
        id: "su-t1c-q7",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many distinct unlabeled **binary trees** exist on `2` nodes vs distinct unlabeled **rooted unordered trees** on `2` nodes?",
        options: [
          "1 binary tree, 1 rooted unordered tree",
          "3 binary trees, 2 rooted unordered trees",
          "2 binary trees, 2 rooted unordered trees",
          "2 binary trees, 1 rooted unordered tree",
        ],
        correctOptionIndex: 3,
        answer: "2 binary trees, 1 rooted unordered tree",
        explanation:
          "In a binary tree, left and right child slots are distinct, so the second node can be either a left child or a right child (`C_2 = 2` trees). In an unordered rooted tree, there is only 1 way to attach a single child.",
        optionExplanations: [
          "Underestimates binary trees by ignoring left vs right distinction.",
          "Neither count is `3` for `n = 2`.",
          "Overcounts rooted unordered trees on 2 nodes.",
          "Correct: `2` binary trees (left-child vs right-child) vs `1` rooted unordered tree.",
        ],
      },
    },
  ],

  "dsa-tree-height-depth": [
    {
      id: "su-t1d-1",
      title: "Edge-Based vs Node-Based Height Convention",
      summary: [
        "- **Edge-based convention (standard in CLRS / GATE / SEBI)**: height = max edges from node to a leaf; single-node tree has `h = 0`, empty tree has `h = -1`.",
        "- **Node-based convention**: height = max nodes on root-to-leaf path; single-node tree has `h = 1`, empty tree has `h = 0`.",
        "- Always check the question's base case (`h(single node) = 0` vs `1`) before plugging into `2^(h+1)-1` vs `2^h - 1`!",
      ].join("\n"),
      keyTrap: "Using `2^(h+1) - 1` when `h` is node-based (or `2^h - 1` when `h` is edge-based) causes a 2x error.",
      mcq: {
        id: "su-t1d-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Under the standard **edge-based** height convention (`height(empty) = -1`), what is the height of a tree containing only a single root node?",
        options: ["-1", "2", "1", "0"],
        correctOptionIndex: 3,
        answer: "0",
        explanation:
          "In the edge-based convention, height counts the number of edges on the longest root-to-leaf path. A single node has 0 edges to itself, so its height is `0`.",
        optionExplanations: [
          "`-1` is the height of an empty tree (`NULL`).",
          "`2` would require at least 2 edges (3 nodes in a chain).",
          "`1` is the node-based height of a single-node tree.",
          "Correct: a single-node tree has `0` edges, hence height `0`.",
        ],
      },
    },
    {
      id: "su-t1d-2",
      title: "Root Depth 0 vs Node Height",
      summary: [
        "- **Depth(v)** is measured **top-down** from the root: `depth(root) = 0`, and `depth(child) = depth(parent) + 1`.",
        "- **Height(v)** is measured **bottom-up** from the deepest leaf in `v`'s subtree: `height(leaf) = 0`.",
        "- The **height of the tree** equals `height(root)` = `max_{v} depth(v)`, though for an arbitrary internal node `v`, `depth(v) + height(v) <= height(tree)`.",
      ].join("\n"),
      keyTrap: "`depth(v) + height(v)` equals `height(tree)` ONLY if `v` lies on a longest root-to-leaf path.",
      mcq: {
        id: "su-t1d-q2",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a tree of height `5` (edge-based), node `X` has `depth(X) = 2`. What can we conclude about `height(X)`?",
        options: [
          "`height(X)` must be `3`.",
          "`height(X)` must be `2`.",
          "`height(X) >= 3`.",
          "`height(X) <= 3`.",
        ],
        correctOptionIndex: 3,
        answer: "`height(X) <= 3`.",
        explanation:
          "Any path from root through `X` to a leaf in `X`'s subtree has length `depth(X) + height(X) <= height(tree) = 5`, so `height(X) <= 5 - 2 = 3`. It equals `3` only if `X` is on a deepest path.",
        optionExplanations: [
          "False if `X` is a leaf or in a shorter branch (then `height(X) < 3`).",
          "`height(X)` is independent of `depth(X)` except for the upper bound `5 - depth(X)`.",
          "Having `height(X) > 3` at depth `2` would make the tree height `> 5`.",
          "Correct: `depth(X) + height(X) <= 5` implies `height(X) <= 3`.",
        ],
      },
    },
    {
      id: "su-t1d-3",
      title: "Maximum Nodes at Level L (2^L)",
      summary: [
        "- Root is at **level `0`** (depth `0`), which has at most `2^0 = 1` node.",
        "- Each node at level `L` can have at most `2` children at level `L + 1`.",
        "- By induction, the maximum number of nodes at level `L` in a binary tree is `2^L` (edge-based level `L >= 0`).",
      ].join("\n"),
      keyTrap: "If a question numbers the root as level `1`, the formula shifts to `2^(L - 1)`.",
      mcq: {
        id: "su-t1d-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the maximum number of nodes possible at level `5` of a binary tree (where the root is at level `0`)?",
        options: ["16", "31", "32", "63"],
        correctOptionIndex: 2,
        answer: "32",
        explanation:
          "With root at level `0`, level `L` has at most `2^L` nodes. For `L = 5`, `2^5 = 32`.",
        optionExplanations: [
          "`16 = 2^4` corresponds to level `4` (or level `5` if root is level `1`).",
          "`31 = 2^5 - 1` is the total nodes in levels `0..4`, not level `5` alone.",
          "Correct: `2^5 = 32` nodes at level `5`.",
          "`63 = 2^6 - 1` is the total nodes in levels `0..5`.",
        ],
      },
    },
    {
      id: "su-t1d-4",
      title: "Maximum Nodes in Binary Tree of Height h (2^(h+1) - 1)",
      summary: [
        "- Summing the maximum nodes across levels `0` through `h`: `1 + 2 + 4 + ... + 2^h = 2^(h + 1) - 1`.",
        "- This maximum is achieved if and only if the binary tree is **perfect**.",
        "- For `h = 3` (edge-based): `2^(3+1) - 1 = 15` nodes.",
      ].join("\n"),
      keyTrap: "Double-check `h` convention: edge-based `h` gives `2^(h+1) - 1`; node-based `h` gives `2^h - 1`.",
      mcq: {
        id: "su-t1d-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the maximum number of nodes in a binary tree of edge-based height `4` (`height(single node) = 0`)?",
        options: ["15", "16", "31", "32"],
        correctOptionIndex: 2,
        answer: "31",
        explanation:
          "Maximum nodes for edge-based height `h` is `2^(h + 1) - 1`. For `h = 4`, `2^5 - 1 = 31`.",
        optionExplanations: [
          "`15 = 2^4 - 1` would be correct for node-based height `4` (or edge-based height `3`).",
          "`16 = 2^4` is the max nodes at level `4` alone.",
          "Correct: `2^(4 + 1) - 1 = 31`.",
          "`32 = 2^5` forgets `- 1`.",
        ],
      },
    },
    {
      id: "su-t1d-5",
      title: "Minimum Nodes in Binary Tree of Height h (h + 1)",
      summary: [
        "- To reach edge-based height `h`, there must be at least one path of `h` edges from root to a leaf.",
        "- A path of `h` edges contains `h + 1` vertices (a skewed chain).",
        "- Thus, the minimum number of nodes in a binary tree of height `h` is `h + 1`.",
      ].join("\n"),
      keyTrap: "For a **strict/full** binary tree, the minimum nodes for height `h` is `2h + 1`, NOT `h + 1`!",
      mcq: {
        id: "su-t1d-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the minimum number of nodes in a general binary tree of edge-based height `6`?",
        options: ["6", "127", "13", "7"],
        correctOptionIndex: 3,
        answer: "7",
        explanation:
          "A chain of `h = 6` edges has `h + 1 = 7` nodes, which is the minimum possible to achieve height `6`.",
        optionExplanations: [
          "`6` is the number of edges, not nodes (`6` nodes give max height `5`).",
          "`127 = 2^7 - 1` is the *maximum* number of nodes, not the minimum.",
          "`13 = 2h + 1` is the minimum for a *strict/full* binary tree, not a general binary tree.",
          "Correct: `h + 1 = 6 + 1 = 7` nodes.",
        ],
      },
    },
    {
      id: "su-t1d-6",
      title: "Minimum Height for n Nodes (floor(log2 n))",
      summary: [
        "- Since `n <= 2^(h + 1) - 1`, we have `n + 1 <= 2^(h + 1)`, so `h + 1 >= ceil(log2(n + 1))`.",
        "- Equivalently, for `n >= 1`, the minimum edge-based height is `h_min = ⌊log2 n⌋ = ⌈log2(n + 1)⌉ - 1`.",
        "- Example: for `n = 8`, `⌊log2 8⌋ = 3`; for `n = 7`, `⌊log2 7⌋ = 2`.",
      ].join("\n"),
      keyTrap: "Notice `n = 8` requires height `3`, whereas `n = 7` fits in height `2` (`2^(2+1) - 1 = 7`).",
      mcq: {
        id: "su-t1d-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the minimum possible edge-based height of a binary tree containing `20` nodes?",
        options: ["3", "19", "5", "4"],
        correctOptionIndex: 3,
        answer: "4",
        explanation:
          "`h_min = ⌊log2(20)⌋ = 4` (since `2^4 = 16 <= 20 < 32 = 2^5`). Height `3` holds at most `15` nodes, while height `4` holds up to `31` nodes.",
        optionExplanations: [
          "Height `3` holds at most `2^4 - 1 = 15` nodes, which cannot fit `20` nodes.",
          "`19 = n - 1` is the *maximum* height, not the minimum.",
          "`5 = ⌈log2 20⌉` is the node-based minimum height, not edge-based.",
          "Correct: `⌊log2 20⌋ = 4`.",
        ],
      },
    },
    {
      id: "su-t1d-7",
      title: "Maximum Height for n Nodes (n - 1)",
      summary: [
        "- The tallest binary tree on `n` nodes places exactly `1` node at each level `0, 1, ..., n - 1` (a skewed tree).",
        "- Its edge-based height is `h_max = n - 1`.",
        "- Consequently, for any binary tree on `n >= 1` nodes: `⌊log2 n⌋ <= h <= n - 1`.",
      ].join("\n"),
      keyTrap: "In a **strict** binary tree on `n` nodes (where `n` is odd), max height is `(n - 1) / 2`, NOT `n - 1`.",
      mcq: {
        id: "su-t1d-q7",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For a general binary tree with `15` nodes, what is the range `[h_min, h_max]` of its possible edge-based heights?",
        options: ["[3, 7]", "[4, 15]", "[4, 14]", "[3, 14]"],
        correctOptionIndex: 3,
        answer: "[3, 14]",
        explanation:
          "`h_min = ⌊log2 15⌋ = 3` (perfect tree of 15 nodes has height 3), and `h_max = n - 1 = 14` (skewed tree).",
        optionExplanations: [
          "`7 = (15 - 1)/2` is `h_max` for a *strict* binary tree, not a general binary tree.",
          "`[4, 15]` is the node-based height range, not edge-based.",
          "`4` is node-based `h_min`, mixed with edge-based `h_max = 14`.",
          "Correct: `h_min = 3` and `h_max = 14`.",
        ],
      },
    },
  ],

  "dsa-tree-full-binary": [
    {
      id: "su-t1e-1",
      title: "Full (Strict) Binary Tree Definition (0 or 2 Children)",
      summary: [
        "- A **full (strict) binary tree** requires every node to have **either `0` or `2` children**—no node may have degree `1` (`n_1 = 0`).",
        "- Note: Some textbooks (e.g., older US texts) call a *perfect* tree 'full'; in GATE/SEBI/CLRS, **full = strict (`0` or `2` children)**.",
        "- A single-node tree (`0` children) is trivially a full binary tree.",
      ].join("\n"),
      keyTrap: "Always verify whether 'full' means strict (`0 or 2 children`, standard in GATE/SEBI) vs perfect (`all levels full`).",
      mcq: {
        id: "su-t1e-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which condition defines a **strict (full) binary tree** in standard competitive CS exams?",
        options: [
          "All leaves must be at the same depth.",
          "Every internal node has exactly `1` child.",
          "All levels except possibly the last are completely filled from left to right.",
          "Every node has either `0` or `2` children.",
        ],
        correctOptionIndex: 3,
        answer: "Every node has either `0` or `2` children.",
        explanation:
          "A strict/full binary tree forbids degree-1 nodes: every node is either a leaf (`0` children) or has both left and right children (`2` children).",
        optionExplanations: [
          "That defines a *perfect* binary tree.",
          "That describes a *skewed* or degenerate tree.",
          "That defines a *complete* binary tree.",
          "Correct: `0` or `2` children per node.",
        ],
      },
    },
    {
      id: "su-t1e-2",
      title: "Leaf-Internal Identity: L = I + 1",
      summary: [
        "- In a strict binary tree, `n_1 = 0`, so `n = I + L` and `n - 1 = 2I`.",
        "- Equating `I + L = 2I + 1` gives `L = I + 1`: there is always **1 more leaf than internal nodes**.",
        "- Induction proof intuition: starting from 1 leaf (`L=1, I=0`), turning a leaf into an internal node with 2 children changes `(I, L)` by `(+1, +1)`, preserving `L - I = 1`.",
      ].join("\n"),
      keyTrap: "`L = I + 1` holds for ALL strict binary trees regardless of whether they are balanced or skewed.",
      mcq: {
        id: "su-t1e-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A strict binary tree has `19` leaf nodes. How many internal nodes does it have?",
        options: ["17", "20", "19", "18"],
        correctOptionIndex: 3,
        answer: "18",
        explanation:
          "In a strict binary tree, `L = I + 1`, so `I = L - 1 = 19 - 1 = 18`.",
        optionExplanations: [
          "`17 = L - 2` undercounts by 1.",
          "`20 = L + 1` reverses the relation (`I` and `L` swapped).",
          "`19 = L` forgets that leaves outnumber internal nodes by `1`.",
          "Correct: `I = L - 1 = 18` (total nodes = `37`).",
        ],
      },
    },
    {
      id: "su-t1e-3",
      title: "Total Nodes Always Odd (n = 2I + 1)",
      summary: [
        "- Substituting `L = I + 1` into `n = I + L` yields `n = 2I + 1` (and `n = 2L - 1`).",
        "- Because `2I + 1` is always odd, a strict binary tree can **never** have an even number of nodes.",
        "- Equivalently, every strict binary tree with `n` nodes has `n_1 = 0` and odd `n`.",
      ].join("\n"),
      keyTrap: "If an exam asks for a strict binary tree with `10` or `16` nodes, it is impossible—`n` must be odd.",
      mcq: {
        id: "su-t1e-q3",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which of the following node counts CANNOT be the total number of nodes in a strict (full) binary tree?",
        options: ["1", "7", "14", "25"],
        correctOptionIndex: 2,
        answer: "14",
        explanation:
          "Every strict binary tree has `n = 2I + 1` nodes, which is always odd. `14` is even and therefore impossible.",
        optionExplanations: [
          "`1 = 2(0) + 1` is valid (single-node tree).",
          "`7 = 2(3) + 1` is valid.",
          "Correct: `14` is even, violating `n = 2I + 1`.",
          "`25 = 2(12) + 1` is valid.",
        ],
      },
    },
    {
      id: "su-t1e-4",
      title: "Internal and Leaf Counts from Total Nodes n",
      summary: [
        "- Given total nodes `n` (odd) in a strict binary tree:",
        "- Internal nodes: `I = (n - 1) / 2`.",
        "- Leaf nodes: `L = (n + 1) / 2`.",
      ].join("\n"),
      keyTrap: "Notice `L + I = (n+1)/2 + (n-1)/2 = n`, and `L - I = 1`.",
      mcq: {
        id: "su-t1e-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A strict binary tree has `63` nodes in total. How many leaf nodes and internal nodes does it have?",
        options: [
          "31 leaves, 32 internal nodes",
          "31 leaves, 31 internal nodes",
          "33 leaves, 30 internal nodes",
          "32 leaves, 31 internal nodes",
        ],
        correctOptionIndex: 3,
        answer: "32 leaves, 31 internal nodes",
        explanation:
          "`L = (n + 1) / 2 = 64 / 2 = 32` leaves, and `I = (n - 1) / 2 = 62 / 2 = 31` internal nodes.",
        optionExplanations: [
          "Swaps leaves and internal nodes (`L` must be `I + 1`, not `I - 1`).",
          "`31 + 31 = 62 != 63`.",
          "Gives `L - I = 3`, violating `L = I + 1`.",
          "Correct: `32` leaves and `31` internal nodes.",
        ],
      },
    },
    {
      id: "su-t1e-5",
      title: "Max vs Min Height of Strict Binary Tree on n Nodes",
      summary: [
        "- **Minimum height** (balanced/complete packing): `h_min = ⌊log2 n⌋`.",
        "- **Maximum height** (strict caterpillar—one internal node per level, each with one leaf and one internal child): `h_max = (n - 1) / 2 = I`.",
        "- Conversely, for a given height `h`, a strict binary tree has `2h + 1 <= n <= 2^(h+1) - 1` nodes.",
      ].join("\n"),
      keyTrap: "Do NOT answer `n - 1` for `h_max` of a strict binary tree—a skewed chain has degree-1 nodes, which are forbidden in a strict tree!",
      mcq: {
        id: "su-t1e-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the **maximum** possible edge-based height of a strict (full) binary tree with `15` nodes?",
        options: ["3", "14", "8", "7"],
        correctOptionIndex: 3,
        answer: "7",
        explanation:
          "To maximize height while keeping every internal node of degree `2`, put 1 internal node at each level `0..I-1` with a leaf sibling. Thus `h_max = I = (n - 1) / 2 = (15 - 1) / 2 = 7`.",
        optionExplanations: [
          "`3` is the *minimum* height for `15` nodes.",
          "`14 = n - 1` requires degree-1 nodes, which are not allowed in a strict binary tree.",
          "`8 = (n + 1) / 2` is the leaf count / node-based max height.",
          "Correct: `h_max = (15 - 1) / 2 = 7`.",
        ],
      },
    },
    {
      id: "su-t1e-6",
      title: "Generalized Strict k-ary Tree (L = (k-1)I + 1)",
      summary: [
        "- Extending strictness to `k`-ary trees: every internal node has **exactly `k` children**.",
        "- Total nodes `n = kI + 1`, so `n mod k = 1` always (e.g., strict ternary trees only have `1, 4, 7, 10, ...` nodes).",
        "- Leaves `L = (k - 1)I + 1`, and `I = (n - 1) / k`.",
      ].join("\n"),
      keyTrap: "Given `n` and `k`, check `(n - 1) % k === 0` first to confirm a strict `k`-ary tree of size `n` can even exist.",
      mcq: {
        id: "su-t1e-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A strict `3`-ary (ternary) tree has `25` nodes in total. How many leaf nodes does it have?",
        options: ["8", "16", "17", "19"],
        correctOptionIndex: 2,
        answer: "17",
        explanation:
          "First find internal nodes: `I = (n - 1) / k = (25 - 1) / 3 = 8`. Then `L = n - I = 25 - 8 = 17` (or `L = (3 - 1)(8) + 1 = 17`).",
        optionExplanations: [
          "`8` is the number of internal nodes `I`, not leaves.",
          "`16 = (k - 1)I` misses the `+ 1`.",
          "Correct: `I = 8` and `L = 17`.",
          "`19` does not satisfy `L = 2I + 1` for `I = 8`.",
        ],
      },
    },
    {
      id: "su-t1e-7",
      title: "Preorder + Postorder Uniqueness on Full Binary Trees",
      summary: [
        "- In a **general** binary tree, `Preorder + Postorder` does **NOT** uniquely determine the tree (a single child could be left or right).",
        "- In a **full (strict) binary tree**, every non-leaf has **both** a left and right child, eliminating that ambiguity!",
        "- Thus, `Preorder + Postorder` (with distinct labels) **uniquely reconstructs** any full binary tree.",
      ].join("\n"),
      keyTrap: "Uniqueness of `Preorder + Postorder` requires **full/strict** binary tree + distinct labels; without strictness, it fails even for `n = 2`.",
      mcq: {
        id: "su-t1e-q7",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given only the **Preorder** and **Postorder** traversals (with distinct node values), when is the binary tree uniquely reconstructible?",
        options: [
          "Always, for every binary tree.",
          "Never, because Inorder is always required.",
          "When the tree is known to be a **full (strict) binary tree** (every node has `0` or `2` children).",
          "Only when the tree is skewed.",
        ],
        correctOptionIndex: 2,
        answer: "When the tree is known to be a **full (strict) binary tree** (every node has `0` or `2` children).",
        explanation:
          "In a full binary tree, the element right after `root` in Preorder is guaranteed to be the left child's root (if `root` is not a leaf), and locating it in Postorder partitions the left and right subtrees uniquely.",
        optionExplanations: [
          "False for general binary trees (e.g., `[A, B]` Pre and `[B, A]` Post match two trees).",
          "False: Inorder is not needed if the tree is guaranteed to be full/strict.",
          "Correct: strictness removes the single-child left-vs-right ambiguity.",
          "Skewed trees have degree-1 nodes, which are maximally ambiguous under Pre+Post.",
        ],
      },
    },
  ],

  "dsa-tree-complete-binary": [
    {
      id: "su-t1f-1",
      title: "Complete Binary Tree (CBT) Definition",
      summary: [
        "- A **Complete Binary Tree (CBT)** has all levels `0 .. h-1` **completely filled**, and the last level `h` filled **strictly from left to right** without gaps.",
        "- No node at level `h - 1` can have a right child without a left child, nor can a node to the right have children while a node to its left has fewer than 2.",
        "- Every **perfect** binary tree is a CBT, but a CBT need not be full (it can have one degree-1 node).",
      ].join("\n"),
      keyTrap: "Do NOT confuse **Complete** (left-packed last level) with **Full** (`0` or `2` children): a CBT can have `n` even (one degree-1 node), whereas a Full tree cannot.",
      mcq: {
        id: "su-t1f-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement accurately describes a **Complete Binary Tree (CBT)**?",
        options: [
          "Every node has `0` or `2` children, regardless of depth.",
          "All levels are completely filled except possibly the last, which is filled from left to right.",
          "All leaves are at the exact same depth.",
          "The height difference between left and right subtrees is at most `1`, with gaps allowed on the last level.",
        ],
        correctOptionIndex: 1,
        answer: "All levels are completely filled except possibly the last, which is filled from left to right.",
        explanation:
          "By definition, a CBT packs nodes level-by-level from top to bottom and left to right, leaving no gaps in array representation.",
        optionExplanations: [
          "Defines a *full/strict* binary tree, not a CBT.",
          "Correct: defines a Complete Binary Tree.",
          "Defines a *perfect* binary tree (a special case of CBT).",
          "Describes a *height-balanced* tree, not a CBT (CBTs allow no gaps on the last level).",
        ],
      },
    },
    {
      id: "su-t1f-2",
      title: "Height of a Complete Binary Tree (floor(log2 n))",
      summary: [
        "- Because all levels `0 .. h - 1` are full before level `h` begins, a CBT always achieves the **minimum possible height** for `n` nodes.",
        "- Edge-based height: `h = ⌊log2 n⌋` for all `n >= 1`.",
        "- This guarantees `O(log n)` height for binary heaps and heap-sort operations.",
      ].join("\n"),
      keyTrap: "For `n = 16`, `⌊log2 16⌋ = 4` (node `16` starts level `4` as the leftmost leaf).",
      mcq: {
        id: "su-t1f-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the edge-based height of a Complete Binary Tree with `n = 100` nodes?",
        options: ["5", "6", "7", "99"],
        correctOptionIndex: 1,
        answer: "6",
        explanation:
          "`h = ⌊log2(100)⌋ = 6`, since `2^6 = 64 <= 100 < 128 = 2^7`. Levels `0..5` hold `63` nodes, and the remaining `37` nodes sit at level `6`.",
        optionExplanations: [
          "Height `5` holds at most `2^6 - 1 = 63` nodes.",
          "Correct: `⌊log2 100⌋ = 6`.",
          "`7 = ⌈log2 100⌉` is the node-based height, not edge-based.",
          "`99 = n - 1` is the height of a skewed tree, not a CBT.",
        ],
      },
    },
    {
      id: "su-t1f-3",
      title: "0-Based Array Index Formulas",
      summary: [
        "- Storing a CBT level-by-level in a **0-based** array `A[0 .. n-1]`:",
        "- `left(i) = 2i + 1`, `right(i) = 2i + 2` (valid if `< n`).",
        "- `parent(i) = ⌊(i - 1) / 2⌋` for `i > 0`.",
      ].join("\n"),
      keyTrap: "In 0-based indexing, `parent(i)` is `⌊(i - 1) / 2⌋`, NOT `⌊i / 2⌋` (for example, `parent(2) = ⌊1/2⌋ = 0`, whereas `2/2 = 1`).",
      mcq: {
        id: "su-t1f-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a **0-based** array representation of a Complete Binary Tree, what are the indices of the **parent** and **right child** of the node at index `i = 6` (assuming they exist)?",
        options: [
          "Parent `3`, Right child `13`",
          "Parent `2`, Right child `14`",
          "Parent `2`, Right child `13`",
          "Parent `3`, Right child `14`",
        ],
        correctOptionIndex: 1,
        answer: "Parent `2`, Right child `14`",
        explanation:
          "For 0-based indexing: `parent(6) = ⌊(6 - 1) / 2⌋ = ⌊5 / 2⌋ = 2`, and `right(6) = 2(6) + 2 = 14`.",
        optionExplanations: [
          "Uses 1-based formulas (`⌊6/2⌋ = 3`, `2*6 + 1 = 13`) on a 0-based index.",
          "Correct: `parent = 2`, `right = 14`.",
          "Correct parent `2`, but `13` is the *left* child (`2*6 + 1`).",
          "`3` is 1-based parent; `14` is 0-based right child.",
        ],
      },
    },
    {
      id: "su-t1f-4",
      title: "1-Based Array Index Formulas",
      summary: [
        "- Storing a CBT level-by-level in a **1-based** array `A[1 .. n]` (root at index `1`):",
        "- `left(i) = 2i`, `right(i) = 2i + 1` (valid if `<= n`).",
        "- `parent(i) = ⌊i / 2⌋` for `i > 1` (clean bit-shift `i >> 1`).",
      ].join("\n"),
      keyTrap: "Always check whether the array starts at index `0` or `1` before applying child/parent formulas.",
      mcq: {
        id: "su-t1f-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a **1-based** array representation of a Complete Binary Tree (`root` at index `1`), a node is at index `11`. What are its **parent** and **left child** indices?",
        options: [
          "Parent `5`, Left child `22`",
          "Parent `5`, Left child `23`",
          "Parent `6`, Left child `22`",
          "Parent `5`, Left child `21`",
        ],
        correctOptionIndex: 0,
        answer: "Parent `5`, Left child `22`",
        explanation:
          "For 1-based indexing: `parent(11) = ⌊11 / 2⌋ = 5` and `left(11) = 2 * 11 = 22`.",
        optionExplanations: [
          "Correct: `parent(11) = 5`, `left(11) = 22`.",
          "`23 = 2i + 1` is the *right* child, not the left child.",
          "`6` rounds up instead of taking the floor.",
          "`21` is neither `2i` nor `2i + 1`.",
        ],
      },
    },
    {
      id: "su-t1f-5",
      title: "Leaf Indices in a CBT Array (floor(n/2) .. n-1)",
      summary: [
        "- In a **0-based** CBT array of `n` nodes, node `i` is a leaf iff `2i + 1 >= n`, i.e., `i >= ⌊n / 2⌋`.",
        "- Thus, internal nodes occupy indices `0 .. ⌊n/2⌋ - 1`, and **leaves occupy `⌊n/2⌋ .. n - 1`**.",
        "- In **1-based** indexing (`1 .. n`), leaves occupy `⌊n/2⌋ + 1 .. n` (total leaves = `⌈n / 2⌉`).",
      ].join("\n"),
      keyTrap: "Notice that in BOTH 0-based and 1-based indexing, the exact **count** of leaves in a CBT is `⌈n / 2⌉`.",
      mcq: {
        id: "su-t1f-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A Complete Binary Tree with `n = 11` nodes is stored in a **0-based** array `A[0..10]`. Which index range contains **all and only** the leaf nodes?",
        options: ["A[4..10]", "A[5..10]", "A[6..10]", "A[5..11]"],
        correctOptionIndex: 1,
        answer: "A[5..10]",
        explanation:
          "In 0-based indexing, leaves start at `⌊n / 2⌋ = ⌊11 / 2⌋ = 5` and end at `n - 1 = 10`. Notice `2(4)+1 = 9 < 11` (so index `4` has children), while `2(5)+1 = 11 >= 11` (leaf).",
        optionExplanations: [
          "Index `4` has children at `9` and `10`, so it is an internal node.",
          "Correct: `A[5..10]` (`6 = ⌈11/2⌉` leaves).",
          "Misses leaf at index `5` (`2*5 + 1 = 11` is out of bounds).",
          "Index `11` is out of bounds for a 0-based array of size `11`.",
        ],
      },
    },
    {
      id: "su-t1f-6",
      title: "Number of Degree-1 Nodes in a CBT (0 if n odd, 1 if n even)",
      summary: [
        "- Because a CBT fills left-to-right, at most **one** internal node (the last internal node) can have only a left child and no right child.",
        "- If `n` is **odd**, every internal node has `2` children → **`0` nodes of degree 1** (the CBT is also full/strict!).",
        "- If `n` is **even**, the last internal node has only a left child → **exactly `1` node of degree 1**.",
      ].join("\n"),
      keyTrap: "This is a classic GATE/SEBI question: a CBT can NEVER have 2 or more degree-1 nodes.",
      mcq: {
        id: "su-t1f-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many nodes of degree `1` (having exactly one child) exist in a Complete Binary Tree with `n = 24` nodes?",
        options: ["0", "1", "2", "12"],
        correctOptionIndex: 1,
        answer: "1",
        explanation:
          "In a CBT of `n` nodes, the number of degree-1 nodes is `0` when `n` is odd and `1` when `n` is even. Since `n = 24` is even, node `12` (1-based) has only left child `24` and no right child, giving `1` degree-1 node.",
        optionExplanations: [
          "`0` occurs only when `n` is odd.",
          "Correct: `n = 24` is even, so there is exactly `1` degree-1 node.",
          "A CBT can never have more than `1` degree-1 node.",
          "`12` is the total number of internal nodes (or leaves), not degree-1 nodes.",
        ],
      },
    },
    {
      id: "su-t1f-7",
      title: "Heap & Array Storage Advantage of CBTs",
      summary: [
        "- Because a CBT has **zero gaps** in level-order, it maps bijectively onto a contiguous array `A[0..n-1]` with **zero wasted slots**.",
        "- This eliminates `2n` child pointers per node (`O(n)` pointer memory saved) and improves **CPU cache locality**.",
        "- Binary Heaps (`Build-Heap` in `O(n)` bottom-up from `⌊n/2⌋ - 1` down to `0`) rely directly on this CBT property.",
      ].join("\n"),
      keyTrap: "Array representation is space-optimal ONLY for complete (or near-complete) trees; for skewed trees it wastes `O(2^n)` space.",
      mcq: {
        id: "su-t1f-q7",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why are Binary Heaps implemented as **Complete Binary Trees** stored in a contiguous array rather than arbitrary balanced BSTs?",
        options: [
          "A CBT guarantees sorted inorder traversal in the array.",
          "A CBT has no gaps in level-order, allowing implicit parent/child arithmetic with zero wasted array slots and no pointer overhead.",
          "A CBT supports `O(1)` arbitrary key search.",
          "A CBT is always a perfect binary tree.",
        ],
        correctOptionIndex: 1,
        answer: "A CBT has no gaps in level-order, allowing implicit parent/child arithmetic with zero wasted array slots and no pointer overhead.",
        explanation:
          "Packing nodes left-to-right with no gaps ensures all `n` nodes fit in `n` contiguous array cells with `O(1)` index arithmetic (`2i+1`, `2i+2`) and `O(log n)` height.",
        optionExplanations: [
          "Heaps do NOT maintain sorted inorder; level-order array is not sorted.",
          "Correct: zero gaps, zero pointer overhead, and `O(log n)` height.",
          "Searching an arbitrary key in a heap takes `O(n)`, not `O(1)`.",
          "A CBT is perfect only when `n = 2^(h+1) - 1`.",
        ],
      },
    },
  ],

  "dsa-tree-perfect-binary": [
    {
      id: "su-t1g-1",
      title: "Perfect Binary Tree Definition (All Leaves at Same Level)",
      summary: [
        "- A **Perfect Binary Tree** has every internal node with **2 children** AND **all leaves at the exact same level `h`**.",
        "- Every level `L` (`0 <= L <= h`) is completely saturated with `2^L` nodes.",
        "- Note: `n` can ONLY take values of the form `2^(h + 1) - 1` (`1, 3, 7, 15, 31, ...`).",
      ].join("\n"),
      keyTrap: "Do not call a tree 'perfect' just because all leaves are at the same depth—internal nodes must also all have `2` children (e.g., a single root-to-leaf chain has one leaf at depth `h`, not all internal nodes degree 2).",
      mcq: {
        id: "su-t1g-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which of the following node counts CANNOT be the size of a **Perfect Binary Tree**?",
        options: ["7", "15", "21", "31"],
        correctOptionIndex: 2,
        answer: "21",
        explanation:
          "A perfect binary tree of edge-based height `h` has exactly `2^(h + 1) - 1` nodes (`1, 3, 7, 15, 31, 63, ...`). `21` is not one less than a power of 2.",
        optionExplanations: [
          "`7 = 2^3 - 1` (`h = 2`).",
          "`15 = 2^4 - 1` (`h = 3`).",
          "Correct: `21 + 1 = 22` is not a power of 2.",
          "`31 = 2^5 - 1` (`h = 4`).",
        ],
      },
    },
    {
      id: "su-t1g-2",
      title: "Exact Nodes: n = 2^(h+1) - 1",
      summary: [
        "- Summing `2^0 + 2^1 + ... + 2^h` gives `n = 2^(h + 1) - 1` (edge-based `h`).",
        "- Inverting for height: `h = log2(n + 1) - 1`.",
        "- Example: `h = 5` gives `2^6 - 1 = 63` nodes.",
      ].join("\n"),
      keyTrap: "Always check edge-based (`2^(h+1) - 1`) vs node-based (`2^h - 1`) height before computing.",
      mcq: {
        id: "su-t1g-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A Perfect Binary Tree has `127` nodes. What is its edge-based height `h`?",
        options: ["5", "6", "7", "8"],
        correctOptionIndex: 1,
        answer: "6",
        explanation:
          "`2^(h + 1) - 1 = 127` → `2^(h + 1) = 128 = 2^7` → `h + 1 = 7` → `h = 6`.",
        optionExplanations: [
          "`h = 5` gives `2^6 - 1 = 63` nodes.",
          "Correct: `h = 6` gives `2^7 - 1 = 127` nodes.",
          "`7` is the node-based height (`log2(128)`), not edge-based.",
          "`h = 8` gives `511` nodes.",
        ],
      },
    },
    {
      id: "su-t1g-3",
      title: "Exact Leaves: L = 2^h (More Than Half of All Nodes)",
      summary: [
        "- All `2^h` nodes at the bottom level `h` are leaves, and no node at levels `0 .. h - 1` is a leaf.",
        "- Therefore, `L = 2^h = (n + 1) / 2`.",
        "- Notice that **more than half** of all nodes in a perfect binary tree reside on the bottom level alone!",
      ].join("\n"),
      keyTrap: "This `L > n / 2` property explains why bottom-up `Build-Heap` is `O(n)`—half the nodes have height `0` and do zero work!",
      mcq: {
        id: "su-t1g-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a Perfect Binary Tree of edge-based height `h = 4`, how many leaf nodes exist and what fraction of the total nodes do they represent?",
        options: [
          "15 leaves out of 31 nodes",
          "16 leaves out of 31 nodes",
          "16 leaves out of 32 nodes",
          "31 leaves out of 63 nodes",
        ],
        correctOptionIndex: 1,
        answer: "16 leaves out of 31 nodes",
        explanation:
          "For `h = 4`, `L = 2^4 = 16` leaves and `n = 2^5 - 1 = 31` total nodes (`16 / 31 > 50%`).",
        optionExplanations: [
          "`15` is the number of *internal* nodes (`2^4 - 1`), not leaves.",
          "Correct: `L = 2^4 = 16` out of `n = 31`.",
          "Total nodes in a perfect tree is always odd (`31`), never `32`.",
          "Corresponds to `h = 5` internal vs total, not `h = 4` leaves.",
        ],
      },
    },
    {
      id: "su-t1g-4",
      title: "Internal Nodes in Perfect Tree: I = 2^h - 1",
      summary: [
        "- Every node at levels `0 .. h - 1` is an internal node of degree `2`.",
        "- Count of internal nodes: `I = 2^0 + ... + 2^(h - 1) = 2^h - 1 = (n - 1) / 2`.",
        "- Consistent with strict trees: `L - I = 2^h - (2^h - 1) = 1`.",
      ].join("\n"),
      keyTrap: "Internal nodes form a perfect binary tree of height `h - 1`.",
      mcq: {
        id: "su-t1g-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A Perfect Binary Tree has `64` leaf nodes. How many **internal** nodes does it have?",
        options: ["62", "63", "64", "127"],
        correctOptionIndex: 1,
        answer: "63",
        explanation:
          "Since `L = 2^h = 64` (`h = 6`), the number of internal nodes is `I = 2^h - 1 = 64 - 1 = 63` (equivalently `I = L - 1 = 63`).",
        optionExplanations: [
          "`62` undercounts by 1.",
          "Correct: `I = L - 1 = 63`.",
          "`64` equals the leaf count, not internal count.",
          "`127 = 64 + 63` is the total number of nodes `n`.",
        ],
      },
    },
    {
      id: "su-t1g-5",
      title: "Sum of Node Heights: n - (h + 1)",
      summary: [
        "- In a perfect binary tree of height `h`, there are `2^(h - k)` nodes at height `k` (`0 <= k <= h`).",
        "- Summing node heights: `Σ_{k=0..h} k * 2^(h - k) = 2^(h + 1) - 1 - (h + 1) = n - (h + 1)`.",
        "- This exact `O(n)` bound proves `Build-Heap` takes `O(n)` worst-case time!",
      ].join("\n"),
      keyTrap: "Do NOT confuse **sum of node heights** (`n - h - 1 = O(n)`) with **sum of node depths** (`O(n log n)`).",
      mcq: {
        id: "su-t1g-q5",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a Perfect Binary Tree of edge-based height `h = 3` (`n = 15` nodes), what is the **sum of the heights** of all `15` nodes?",
        options: ["11", "12", "15", "34"],
        correctOptionIndex: 0,
        answer: "11",
        explanation:
          "Direct count: `8` leaves at height `0` (`0`), `4` nodes at height `1` (`4`), `2` nodes at height `2` (`4`), `1` root at height `3` (`3`). Sum = `0 + 4 + 4 + 3 = 11`, matching `n - (h + 1) = 15 - 4 = 11`.",
        optionExplanations: [
          "Correct: `15 - (3 + 1) = 11`.",
          "`12 = 15 - 3` forgets the `+ 1` in `(h + 1)`.",
          "`15` is the node count `n`, not the sum of heights.",
          "`34` is the sum of node *depths* (`0*1 + 1*2 + 2*4 + 3*8 = 34`).",
        ],
      },
    },
    {
      id: "su-t1g-6",
      title: "Every Perfect Tree is Both Full and Complete",
      summary: [
        "- **Perfect => Full (Strict)**: every node at levels `0..h-1` has `2` children, and every node at level `h` has `0` children.",
        "- **Perfect => Complete**: all levels `0..h-1` are full and level `h` is completely filled from left to right.",
        "- **Converse is FALSE**: a tree can be Full without being Complete, or Complete without being Full (when `n` is even).",
      ].join("\n"),
      keyTrap: "Venn diagram: `Perfect = Full ∩ Complete` when all leaves are at the same depth (note: a Full+Complete tree with `n = 5` is NOT perfect!).",
      mcq: {
        id: "su-t1g-q6",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement about the relationship between **Full (Strict)**, **Complete**, and **Perfect** binary trees is TRUE?",
        options: [
          "Every Complete binary tree is Perfect.",
          "Every Full binary tree is Complete.",
          "Every Perfect binary tree is both Full and Complete.",
          "A binary tree that is both Full and Complete must be Perfect.",
        ],
        correctOptionIndex: 2,
        answer: "Every Perfect binary tree is both Full and Complete.",
        explanation:
          "A Perfect tree has all nodes of degree 0 or 2 (Full) and all levels completely filled left-to-right (Complete). However, a 5-node CBT (root, two children, and 2 leaves under the left child) is both Full and Complete, yet NOT Perfect.",
        optionExplanations: [
          "False: a 4-node CBT is Complete but not Perfect.",
          "False: a skewed strict tree (zig-zag) is Full but not Complete.",
          "Correct: Perfect implies both Full and Complete.",
          "False: a 5-node CBT is both Full and Complete, yet its leaves are at depths 1 and 2 (not Perfect).",
        ],
      },
    },
    {
      id: "su-t1g-7",
      title: "Internal Path Length (IPL) Intuition",
      summary: [
        "- **Internal Path Length (IPL)** is the sum of depths of all internal nodes (or all nodes, depending on convention) from the root.",
        "- In a perfect binary tree of `n` nodes, every level `d` has `2^d` nodes, so `Σ d * 2^d = (h - 1) * 2^(h + 1) + 2 = Θ(n log n)`.",
        "- Average node depth is `≈ h - 1 = Θ(log n)`, which is why balanced/perfect search trees have `O(log n)` average lookup.",
      ].join("\n"),
      keyTrap: "Total depth sum over all `n` nodes is `Θ(n log n)`, whereas total height sum is `Θ(n)`.",
      mcq: {
        id: "su-t1g-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a Perfect Binary Tree of edge-based height `h = 2` (`7` nodes), what is the sum of the **depths** of all `7` nodes (root at depth `0`)?",
        options: ["4", "8", "10", "12"],
        correctOptionIndex: 2,
        answer: "10",
        explanation:
          "Depth `0`: `1 * 0 = 0`. Depth `1`: `2 * 1 = 2`. Depth `2`: `4 * 2 = 8`. Total sum of depths = `0 + 2 + 8 = 10`.",
        optionExplanations: [
          "`4 = n - (h + 1) = 7 - 3` is the sum of node *heights*, not depths.",
          "`8` counts only the 4 leaves at depth 2, ignoring depth-1 nodes.",
          "Correct: `0 + 2 + 8 = 10`.",
          "`12` overcounts depth-1 or root depth.",
        ],
      },
    },
  ],

  "dsa-tree-balanced-binary": [
    {
      id: "su-t1h-1",
      title: "Height-Balanced Definition (|h(L) - h(R)| <= 1)",
      summary: [
        "- A binary tree is **height-balanced** (AVL property) if for **every** node `v`, the balance factor `BF(v) = h(v.left) - h(v.right)` satisfies `|BF(v)| <= 1`.",
        "- Notice this must hold **recursively at every node**, not just at the root!",
        "- Empty subtree has height `-1` (edge-based), so a leaf has `BF = (-1) - (-1) = 0`.",
      ].join("\n"),
      keyTrap: "Checking `|h(root.left) - h(root.right)| <= 1` ONLY at the root is insufficient—a subtree could still be skewed inside.",
      mcq: {
        id: "su-t1h-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which condition is necessary and sufficient for a binary tree `T` to be **height-balanced**?",
        options: [
          "Only the root satisfies `|h(root.left) - h(root.right)| <= 1`.",
          "Every node `v` in `T` satisfies `|h(v.left) - h(v.right)| <= 1`.",
          "All leaves are at the same depth or differ by at most `0`.",
          "Every node has `0` or `2` children.",
        ],
        correctOptionIndex: 1,
        answer: "Every node `v` in `T` satisfies `|h(v.left) - h(v.right)| <= 1`.",
        explanation:
          "Height balance is a recursive invariant: every single node's left and right subtrees must differ in height by at most `1`.",
        optionExplanations: [
          "Checking only the root allows arbitrarily skewed subtrees inside.",
          "Correct: the `|h(L) - h(R)| <= 1` invariant must hold at every node.",
          "That describes a perfect tree; height-balanced trees allow leaves at different depths.",
          "Strictness (`0` or `2` children) does not imply height balance.",
        ],
      },
    },
    {
      id: "su-t1h-2",
      title: "Why O(log n) Height Matters for BST Operations",
      summary: [
        "- Standard BST `search`, `insert`, and `delete` follow a single root-to-node path, taking `O(h)` time.",
        "- Maintaining height balance keeps `h = O(log n)` even under adversarial sorted insertions.",
        "- For `n = 10^6`, `O(log n)` means `~20` comparisons instead of `1,000,000` in a skewed tree.",
      ].join("\n"),
      keyTrap: "BST operations are `O(h)`, NOT automatically `O(log n)`—only **balanced** BSTs guarantee `O(log n)` worst-case time.",
      mcq: {
        id: "su-t1h-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the primary algorithmic benefit of maintaining a height-balanced BST (like AVL or Red-Black) over a plain BST?",
        options: [
          "It reduces inorder traversal from `O(n)` to `O(log n)`.",
          "It guarantees `O(log n)` worst-case height, keeping search, insert, and delete `O(log n)` even for sorted input.",
          "It eliminates the need for pointers using a gap-free array.",
          "It reduces space complexity from `O(n)` to `O(1)`.",
        ],
        correctOptionIndex: 1,
        answer: "It guarantees `O(log n)` worst-case height, keeping search, insert, and delete `O(log n)` even for sorted input.",
        explanation:
          "Plain BSTs degrade to `h = n - 1` (`O(n)` operations) on sorted inputs. Self-balancing enforces `h = O(log n)`, bounding all path-based operations to `O(log n)`.",
        optionExplanations: [
          "Inorder traversal visits all `n` nodes, so it is always `Θ(n)`.",
          "Correct: worst-case `h = O(log n)` bounds search/insert/delete.",
          "Height-balanced BSTs are still pointer-based (not gap-free CBTs).",
          "Storing `n` keys always requires `O(n)` space.",
        ],
      },
    },
    {
      id: "su-t1h-3",
      title: "AVL vs Red-Black vs Weight-Balanced Height Bounds",
      summary: [
        "- **AVL tree**: strict height balance `|h(L)-h(R)| <= 1` → `h <= 1.44 * log2(n + 2) - 0.328`.",
        "- **Red-Black tree**: black-height invariant → `h <= 2 * log2(n + 1)` (looser height, fewer rotations on insert/delete).",
        "- **Weight-balanced tree**: subtree sizes differ by constant factor → also `h = O(log n)`.",
      ].join("\n"),
      keyTrap: "AVL trees have **smaller** height (faster lookups) than Red-Black trees, while Red-Black trees do **fewer rotations** on average (faster updates).",
      mcq: {
        id: "su-t1h-q3",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Comparing an **AVL tree** and a **Red-Black tree** on the same `n` keys, which statement is TRUE?",
        options: [
          "Red-Black trees have a tighter worst-case height bound (~1.44 log2 n) than AVL trees (~2 log2 n).",
          "AVL trees have a tighter worst-case height bound (~1.44 log2 n) than Red-Black trees (~2 log2 n), giving slightly faster lookups.",
          "Both AVL and Red-Black trees can have height `O(sqrt(n))` in the worst case.",
          "AVL trees require `O(log n)` rotations per insertion, whereas Red-Black trees require `O(n)`.",
        ],
        correctOptionIndex: 1,
        answer: "AVL trees have a tighter worst-case height bound (~1.44 log2 n) than Red-Black trees (~2 log2 n), giving slightly faster lookups.",
        explanation:
          "AVL's strict `|BF| <= 1` yields `h <= ~1.44 log2(n)`, whereas Red-Black's black-height rule allows paths up to `2 * log2(n + 1)`. Both do `O(1)` rotations on insert (and Red-Black does `O(1)` on delete too, vs `O(log n)` on AVL delete).",
        optionExplanations: [
          "Swaps the bounds of AVL and Red-Black trees.",
          "Correct: AVL is more strictly balanced (`1.44 log2 n` vs `2 log2 n`).",
          "Both guarantee `O(log n)` worst-case height.",
          "AVL insertion needs at most `O(1)` rotations (1 single or 1 double rotation); Red-Black also needs at most 2 rotations on insert.",
        ],
      },
    },
    {
      id: "su-t1h-4",
      title: "Checking Balance: O(n) Bottom-Up vs O(n^2) Naive",
      summary: [
        "- **Naive top-down check**: calls `height(left)` and `height(right)` at every node → `T(n) = 2T(n/2) + O(n)` (balanced) or `T(n) = T(n-1) + O(n)` (skewed) = `O(n^2)` worst case!",
        "- **Optimal bottom-up postorder**: each recursive call returns either the subtree's height (`>= 0`) or `-2` (sentinel for 'unbalanced').",
        "- Visiting each node once gives **`O(n)` time** and `O(h)` stack space.",
      ].join("\n"),
      keyTrap: "Computing `height()` separately at each node turns an `O(n)` postorder check into `O(n^2)` on skewed trees.",
      mcq: {
        id: "su-t1h-q4",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the worst-case time complexity of checking whether a binary tree of `n` nodes is height-balanced using (i) naive top-down `height()` calls vs (ii) single-pass bottom-up postorder?",
        options: [
          "(i) O(n log n), (ii) O(n)",
          "(i) O(n^2), (ii) O(n)",
          "(i) O(n), (ii) O(log n)",
          "(i) O(n^2), (ii) O(n log n)",
        ],
        correctOptionIndex: 1,
        answer: "(i) O(n^2), (ii) O(n)",
        explanation:
          "Naive top-down recomputes heights repeatedly, taking `n + (n-1) + ... + 1 = O(n^2)` on a skewed tree. Bottom-up postorder computes height and checks balance in a single `O(n)` pass.",
        optionExplanations: [
          "`O(n log n)` is only the *best/balanced* case of the naive approach, not the worst case.",
          "Correct: `O(n^2)` naive worst case vs `O(n)` optimal bottom-up.",
          "You cannot verify all `n` nodes in `O(log n)` time.",
          "Single-pass postorder visits each node once (`O(n)`), not `O(n log n)`.",
        ],
      },
    },
    {
      id: "su-t1h-5",
      title: "Minimum Nodes in Height-Balanced Tree: N(h) = N(h-1) + N(h-2) + 1",
      summary: [
        "- To build the **sparsest** height-balanced (AVL) tree of edge-based height `h`, give the root one subtree of height `h - 1` and the other of height `h - 2`.",
        "- Recurrence: `N(h) = N(h - 1) + N(h - 2) + 1`, with base cases `N(0) = 1`, `N(1) = 2` (or `N(-1) = 0`).",
        "- Closed form: `N(h) = F_{h + 3} - 1` (Fibonacci minus 1): `1, 2, 4, 7, 12, 20, ...` for `h = 0, 1, 2, 3, 4, 5`.",
      ].join("\n"),
      keyTrap: "Do NOT forget the `+ 1` for the root in `N(h) = N(h-1) + N(h-2) + 1`—without `+ 1`, you get Fibonacci numbers instead of AVL node counts!",
      mcq: {
        id: "su-t1h-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the **minimum** number of nodes required to form a height-balanced (AVL) binary tree of edge-based height `4` (`N(0) = 1, N(1) = 2`)?",
        options: ["7", "11", "12", "20"],
        correctOptionIndex: 2,
        answer: "12",
        explanation:
          "Using `N(h) = N(h - 1) + N(h - 2) + 1`:\n`N(0) = 1`, `N(1) = 2`, `N(2) = 2 + 1 + 1 = 4`, `N(3) = 4 + 2 + 1 = 7`, `N(4) = 7 + 4 + 1 = 12`.",
        optionExplanations: [
          "`7` is `N(3)` (for height `3`), not height `4`.",
          "`11` omits the `+ 1` at the final step.",
          "Correct: `N(4) = 7 + 4 + 1 = 12`.",
          "`20` is `N(5)` (for height `5`).",
        ],
      },
    },
    {
      id: "su-t1h-6",
      title: "Degenerate vs Balanced Tree Comparison",
      summary: [
        "- **Degenerate (skewed) tree**: `h = n - 1`, `O(n)` search/insert/delete, `O(n)` recursion stack.",
        "- **Height-balanced tree**: `h = O(log n)`, `O(log n)` search/insert/delete, `O(log n)` recursion stack.",
        "- Both store `n` nodes in `O(n)` heap memory, but differ exponentially in height.",
      ].join("\n"),
      keyTrap: "Heap memory for nodes is `O(n)` in both; only **height** and **recursion stack space** drop from `O(n)` to `O(log n)`.",
      mcq: {
        id: "su-t1h-q6",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "When comparing a **height-balanced BST** and a **degenerate BST** of `n` nodes, which metric remains `Θ(n)` in **both**?",
        options: [
          "Worst-case search time",
          "Worst-case recursion stack space for search",
          "Total memory required to store all `n` tree nodes",
          "Maximum root-to-leaf path length",
        ],
        correctOptionIndex: 2,
        answer: "Total memory required to store all `n` tree nodes",
        explanation:
          "Both trees contain `n` nodes, so total node storage is `Θ(n)` in both. Search time, search recursion stack, and max path length are `Θ(log n)` in balanced vs `Θ(n)` in degenerate.",
        optionExplanations: [
          "Search time is `O(log n)` vs `O(n)`.",
          "Search stack space is `O(log n)` vs `O(n)`.",
          "Correct: storing `n` nodes always takes `Θ(n)` memory.",
          "Max path length (height) is `O(log n)` vs `O(n)`.",
        ],
      },
    },
    {
      id: "su-t1h-7",
      title: "When Rebalancing Triggers (|BF| = 2)",
      summary: [
        "- After an insertion or deletion, we walk back up to the root updating heights.",
        "- Rebalancing (single LL/RR rotation or double LR/RL rotation) triggers at the **lowest ancestor** whose balance factor becomes `+2` or `-2`.",
        "- A single insertion requires **at most 1** single/double rotation to restore balance; deletion may require `O(log n)` rotations up the path.",
      ].join("\n"),
      keyTrap: "Insertion in an AVL tree needs at most `1` rotation (single or double) and stops, whereas deletion may propagate imbalances all the way to the root.",
      mcq: {
        id: "su-t1h-q7",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Insert `10, 20, 30` sequentially into an initially empty AVL tree. At which step does rebalancing trigger, and which rotation restores balance?",
        options: [
          "After `20`; Left-Right (LR) rotation at `10`.",
          "After `30`; Left (RR) rotation at `10`.",
          "After `30`; Right (LL) rotation at `30`.",
          "No rotation is needed because `|h(L) - h(R)| <= 1` holds.",
        ],
        correctOptionIndex: 1,
        answer: "After `30`; Left (RR) rotation at `10`.",
        explanation:
          "After `10, 20, 30` (all right-child insertions), node `10` has `h(L) = -1, h(R) = 1` → `BF(10) = -2` (Right-Right case). A single Left rotation at `10` makes `20` the root with children `10` and `30`.",
        optionExplanations: [
          "After `20`, `BF(10) = -1`, which is still balanced.",
          "Correct: `BF(10) = -2` triggers a single Left (RR) rotation at `10`.",
          "Node `30` is a leaf (`BF = 0`); the imbalance is at `10`.",
          "`|-1 - 1| = 2 > 1`, so balance is violated at `10`.",
        ],
      },
    },
  ],

  "dsa-tree-skewed-binary": [
    {
      id: "su-t1i-1",
      title: "Left-Skewed vs Right-Skewed Binary Trees",
      summary: [
        "- A **left-skewed** binary tree has every node's right child `NULL` (all edges go left).",
        "- A **right-skewed** binary tree has every node's left child `NULL` (all edges go right).",
        "- More generally, a **degenerate (pathological)** binary tree has every internal node of degree `1` (possibly zig-zagging left and right).",
      ].join("\n"),
      keyTrap: "Every skewed tree is degenerate, and every degenerate tree on `n` nodes has height `n - 1` (acting like a singly linked list).",
      mcq: {
        id: "su-t1i-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which structural property characterizes a **right-skewed** binary tree of `n >= 1` nodes?",
        options: [
          "Every node has `2` children except the rightmost leaf.",
          "Every node's `left` pointer is `NULL`, and the tree forms a single chain of right children.",
          "Every node's `right` pointer is `NULL`.",
          "The right subtree of the root is perfect while the left is empty.",
        ],
        correctOptionIndex: 1,
        answer: "Every node's `left` pointer is `NULL`, and the tree forms a single chain of right children.",
        explanation:
          "In a right-skewed binary tree, no node has a left child (`left == NULL` everywhere), so all `n` nodes lie on a single rightmost path.",
        optionExplanations: [
          "Describes a strict/caterpillar tree, not a right-skewed tree.",
          "Correct: all `left` pointers are `NULL`.",
          "Describes a *left-skewed* binary tree.",
          "A right-skewed tree cannot have degree-2 nodes in its right subtree.",
        ],
      },
    },
    {
      id: "su-t1i-2",
      title: "Height of a Skewed Binary Tree (n - 1)",
      summary: [
        "- Because each level `0, 1, ..., n - 1` contains **exactly 1 node**, a skewed tree of `n` nodes has `n - 1` edges.",
        "- Thus, its edge-based height is `h = n - 1` (the maximum possible for any tree on `n` nodes).",
        "- It has `n - 1` internal nodes of degree `1`, `0` nodes of degree `2`, and `1` leaf (`n_0 = n_2 + 1 = 0 + 1 = 1`).",
      ].join("\n"),
      keyTrap: "Even a skewed tree satisfies `n_0 = n_2 + 1` (`1 = 0 + 1`) and has `n + 1` null pointers!",
      mcq: {
        id: "su-t1i-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A left-skewed binary tree has `25` nodes. How many leaf nodes and what edge-based height does it have?",
        options: [
          "1 leaf, height 24",
          "1 leaf, height 25",
          "12 leaves, height 24",
          "24 leaves, height 24",
        ],
        correctOptionIndex: 0,
        answer: "1 leaf, height 24",
        explanation:
          "A skewed tree is a single chain: only the bottommost node has 0 children (`1` leaf), and `25` nodes connected in a chain have `25 - 1 = 24` edges (height `24`).",
        optionExplanations: [
          "Correct: `1` leaf and edge-based height `n - 1 = 24`.",
          "`25` is the node-based height, not edge-based.",
          "Skewed trees never have multiple leaves.",
          "`24` is the number of *internal* nodes, not leaves.",
        ],
      },
    },
    {
      id: "su-t1i-3",
      title: "Sorted / Reverse-Sorted BST Insert Cause",
      summary: [
        "- Inserting **strictly increasing** keys (`1, 2, 3, ..., n`) into an unbalanced BST produces a **right-skewed** tree.",
        "- Inserting **strictly decreasing** keys (`n, n-1, ..., 1`) produces a **left-skewed** tree.",
        "- Inserting keys in **alternating** order (`1, n, 2, n-1, ...`) produces a **zig-zag degenerate** tree (still height `n - 1`!).",
      ].join("\n"),
      keyTrap: "It is not just sorted order—alternating min/max (`1, 10, 2, 9, ...`) also creates a degenerate `O(n)`-height BST!",
      mcq: {
        id: "su-t1i-q3",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Keys `[50, 40, 30, 20, 10]` are inserted sequentially into an initially empty **unbalanced** Binary Search Tree. What shape does the resulting BST have?",
        options: [
          "A complete binary tree of height 2",
          "A right-skewed binary tree of height 4",
          "A left-skewed binary tree of height 4",
          "A full binary tree of 5 nodes",
        ],
        correctOptionIndex: 2,
        answer: "A left-skewed binary tree of height 4",
        explanation:
          "Each subsequent key is smaller than all previous keys, so each new node is attached as the left child of the previous node, forming a left-skewed chain of height `5 - 1 = 4`.",
        optionExplanations: [
          "Unbalanced BSTs do not rebalance on sorted insertions.",
          "Ascending order produces right-skewed; descending produces left-skewed.",
          "Correct: strictly descending keys create a left-skewed BST of height `4`.",
          "A left-skewed tree has degree-1 nodes, so it is not full.",
        ],
      },
    },
    {
      id: "su-t1i-4",
      title: "Search, Insert, Delete Degrade to O(n)",
      summary: [
        "- Because a skewed BST has height `n - 1`, searching for the leaf (or an absent key at the bottom) traverses all `n` nodes.",
        "- Insertion and deletion likewise require `O(n)` comparisons in the worst case.",
        "- Building a skewed BST from `n` sorted keys takes `1 + 2 + ... + (n - 1) = Θ(n^2)` total time!",
      ].join("\n"),
      keyTrap: "Building a BST of `n` sorted keys takes `O(n^2)` time, NOT `O(n)` (each insert walks the full chain so far).",
      mcq: {
        id: "su-t1i-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the total time complexity to **construct** an unbalanced BST by inserting `n` keys that are already sorted in ascending order?",
        options: ["O(n)", "O(n log n)", "O(n^2)", "O(2^n)"],
        correctOptionIndex: 2,
        answer: "O(n^2)",
        explanation:
          "Inserting the `i`-th sorted key walks down the existing right-skewed chain of `i - 1` nodes. Total work = `Σ_{i=1..n} (i - 1) = n(n - 1)/2 = Θ(n^2)`.",
        optionExplanations: [
          "`O(n)` would require `O(1)` per insert, which is impossible without a tail pointer.",
          "`O(n log n)` holds for balanced BSTs or random insertion order, not sorted order.",
          "Correct: `1 + 2 + ... + (n - 1) = Θ(n^2)`.",
          "`O(2^n)` is exponential and far too large.",
        ],
      },
    },
    {
      id: "su-t1i-5",
      title: "Recursion Stack Overflow Risk (O(n) Space)",
      summary: [
        "- Recursive tree traversals (Preorder, Inorder, Postorder) and recursive BST search use call-stack space proportional to `O(h)`.",
        "- On a balanced tree, `h = O(log n)` uses negligible stack frames (e.g., ~20 frames for `n = 10^6`).",
        "- On a skewed tree, `h = n - 1`, requiring **`O(n)` stack frames**—often causing a **Stack Overflow** for large `n`!",
      ].join("\n"),
      keyTrap: "Recursive DFS/traversal space complexity is `O(h)`, which is `O(n)` worst-case (skewed), NOT `O(log n)`.",
      mcq: {
        id: "su-t1i-q5",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A recursive Inorder traversal works fine on balanced trees of `100,000` nodes, but crashes with a `StackOverflowError` when given a right-skewed tree of `100,000` nodes. Why?",
        options: [
          "Recursive Inorder takes `O(n^2)` auxiliary space on skewed trees.",
          "Call-stack depth equals tree height `h`: `~17` frames when balanced vs `100,000` frames when skewed.",
          "Inorder traversal enters an infinite loop on right-skewed trees.",
          "Right-skewed trees have `2^n` nodes in memory.",
        ],
        correctOptionIndex: 1,
        answer: "Call-stack depth equals tree height `h`: `~17` frames when balanced vs `100,000` frames when skewed.",
        explanation:
          "The recursion stack holds at most `h + 1` active frames. For a skewed tree of `100,000` nodes, `100,000` nested stack frames exceed typical thread stack limits.",
        optionExplanations: [
          "Recursion stack space is `O(h) = O(n)`, not `O(n^2)`.",
          "Correct: `O(h)` stack space blows up from `O(log n)` to `O(n)`.",
          "Trees are acyclic, so traversal always terminates.",
          "The tree still has `n` nodes; only an *array* representation would need `2^n - 1` slots.",
        ],
      },
    },
    {
      id: "su-t1i-6",
      title: "Array Representation Space Explosion (2^n - 1 Trap!)",
      summary: [
        "- If you store a binary tree using 1-based CBT indexing (`left = 2i, right = 2i + 1`), a node at depth `d` can sit at index up to `2^(d + 1) - 1`.",
        "- For a **right-skewed** tree of `n` nodes, the `n`-th node is at depth `n - 1` and index `2^n - 1`!",
        "- Thus, static array representation of a skewed tree wastes **`2^n - 1` space** (`O(2^n)`) to store just `n` nodes.",
      ].join("\n"),
      keyTrap: "This is why linked node representation (`left, right` pointers) is mandatory for general/skewed trees; array representation is ONLY for CBTs/Heaps.",
      mcq: {
        id: "su-t1i-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A **right-skewed** binary tree with `n = 6` nodes is stored in a 1-based array using standard heap indexing (`left = 2i, right = 2i + 1`). What is the **minimum array size** needed?",
        options: ["6", "12", "31", "63"],
        correctOptionIndex: 3,
        answer: "63",
        explanation:
          "The root is at index `1`, its right child at `3`, then `7`, `15`, `31`, and the 6th node at `2^6 - 1 = 63`. Thus `63` array slots are required for just `6` nodes.",
        optionExplanations: [
          "`6` slots only work for a Complete Binary Tree, not a skewed tree.",
          "`12` is far too small to reach index `63`.",
          "`31 = 2^5 - 1` only reaches the 5th node (depth 4).",
          "Correct: `2^6 - 1 = 63` array slots.",
        ],
      },
    },
    {
      id: "su-t1i-7",
      title: "Number of Skewed/Degenerate Binary Trees on n Nodes (2^(n-1))",
      summary: [
        "- In a **degenerate** binary tree of `n` nodes (every non-leaf has exactly `1` child, so height is `n - 1`), each of the `n - 1` internal nodes independently chooses **left** or **right**.",
        "- Therefore, there are `2^(n - 1)` distinct unlabeled degenerate binary trees on `n` nodes.",
        "- Only `2` of these (`all-left` and `all-right`) are strictly left-skewed or right-skewed (for `n >= 2`).",
      ].join("\n"),
      keyTrap: "Notice that for `n = 3`, `2^(3-1) = 4` of the `C_3 = 5` unlabeled binary trees are degenerate (all except the balanced 3-node tree)!",
      mcq: {
        id: "su-t1i-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many structurally distinct unlabeled **degenerate** binary trees (height `n - 1`, where every internal node has `1` child) exist on `n = 5` nodes?",
        options: ["2", "8", "16", "42"],
        correctOptionIndex: 2,
        answer: "16",
        explanation:
          "Each of the `n - 1 = 4` internal nodes has `2` choices (left child or right child), giving `2^(5 - 1) = 2^4 = 16` distinct degenerate binary trees.",
        optionExplanations: [
          "`2` counts only the purely left-skewed and purely right-skewed trees, omitting zig-zag degenerate trees.",
          "`8 = 2^3` corresponds to `n = 4` nodes.",
          "Correct: `2^(5 - 1) = 16` degenerate binary trees.",
          "`42 = C_5` is the total number of *all* unlabeled binary trees on `5` nodes.",
        ],
      },
    },
  ],
};
