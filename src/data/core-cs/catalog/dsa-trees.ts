import { CoreCSTopic } from "@/types/core-cs";

export const DSA_TREES_TOPICS: CoreCSTopic[] = [
  {
    id: "dsa-t-trees",
    title: "4. Trees, Heaps, Tries & Range Trees",
    moduleId: "dsa-mod-trees",
    moduleTitle: "Module 4 · Trees, Heaps, Tries & Range Trees",
    summary:
      "Hierarchical tree anatomy, binary tree variants, memory representations, DFS/BFS traversals, BST operations, self-balancing AVL & Red-Black trees, heaps, tries, segment trees, and Fenwick BITs.",
    concepts: [
      {
        id: "dsa-tree-terminology",
        title: "Tree Data Structure & Core Terminology",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Tree Foundations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Tree** is a connected, acyclic hierarchical graph of $N$ **nodes** (vertices) joined by exactly $N - 1$ directed or undirected **edges**, designated around a single top **root** node.",
        whyItExists:
          "Linear arrays and linked lists model 1-D sequences poorly when data has natural containment or branching—such as file systems, HTML DOM trees, compiler ASTs, and database B-Tree indexes.",
        howItWorks:
          "- **Root**: The unique top node with zero incoming parent edges.\n- **Edge**: A link connecting a parent node to a child node; an $N$-node tree always has $N - 1$ edges.\n- **Internal Node vs Leaf**: An internal node has at least one child; a **leaf** (external node) has zero children.\n- **Subtree & Path**: Every child recursively heads its own smaller tree; the **path** between any two nodes is unique because cycles are forbidden.",
        keyDetails: [
          "**$N - 1$ Edge Invariant**: Every non-root node has exactly one parent, giving $N - 1$ edges across $N$ nodes.",
          "**Unique Simple Path**: Removing any single edge disconnects a tree into two components; adding any edge creates exactly one cycle.",
          "**Forest**: A disjoint collection of zero or more trees (an acyclic graph)."
        ],
        workedExample: {
          title: "Anatomy of a 7-Node Hierarchy",
          scenario: "Consider a tree rooted at `10` with children `20` and `30`; `20` has children `40`, `50`; `30` has children `60`, `70`.",
          expectedOutcome: "N = 7 nodes, E = 6 edges. Root = 10; Internal nodes = {10, 20, 30}; Leaves = {40, 50, 60, 70}; Subtree rooted at 20 has 3 nodes."
        },
        visual: {
          title: "7-Node Tree Anatomy (Root, Internal Nodes & Leaves)",
          caption: "Root 10 branches to internal nodes 20 and 30, terminating at leaves 40, 50, 60, and 70.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "10", x: 270, y: 36, label: "10", sub: "root", highlight: "accent" },
              { id: "20", x: 155, y: 110, label: "20", sub: "internal", highlight: "warn" },
              { id: "30", x: 385, y: 110, label: "30", sub: "internal", highlight: "warn" },
              { id: "40", x: 95, y: 185, label: "40", sub: "leaf", highlight: "success" },
              { id: "50", x: 215, y: 185, label: "50", sub: "leaf", highlight: "success" },
              { id: "60", x: 325, y: 185, label: "60", sub: "leaf", highlight: "success" },
              { id: "70", x: 445, y: 185, label: "70", sub: "leaf", highlight: "success" }
            ],
            edges: [
              { from: "10", to: "20", highlight: true },
              { from: "10", to: "30" },
              { from: "20", to: "40", highlight: true },
              { from: "20", to: "50" },
              { from: "30", to: "60" },
              { from: "30", to: "70" }
            ]
          },
          components: [
            { label: "Root (10)", desc: "Unique entry node with no parent." },
            { label: "Internal (20, 30)", desc: "Nodes with >= 1 child linking deeper levels." },
            { label: "Leaves (40..70)", desc: "Terminal nodes with 0 children." }
          ],
          walkthroughSteps: [
            "Start at Root `10` (0 incoming edges) and follow 2 edges down to internal nodes `20` and `30`.",
            "Internal nodes `20` and `30` branch into 4 terminal leaf nodes: `40`, `50`, `60`, and `70`.",
            "Count total nodes (7) and edges (6), confirming the invariant $E = N - 1$ and the unique path `10 -> 20 -> 40`."
          ]
        },
        examples: [
          {
            title: "Counting Nodes and Leaves Recursively in C++",
            description: "Decomposes total node count and leaf count over subtrees.",
            language: "cpp",
            code: `struct Node { int val; Node *left, *right; };

int countNodes(Node* root) {
    if (!root) return 0;
    return 1 + countNodes(root->left) + countNodes(root->right);
}

int countLeaves(Node* root) {
    if (!root) return 0;
    if (!root->left && !root->right) return 1;
    return countLeaves(root->left) + countLeaves(root->right);
}`,
            output: `For the 7-node example: countNodes = 7, countLeaves = 4, edges = 6`
          }
        ],
        complexity: {
          timeAverage: "O(N) for full structural inspection",
          space: "O(H) recursion stack where H is height",
          notes: "Space drops to O(log N) when balanced and rises to O(N) if skewed."
        },
        prosCons: {
          advantages: ["Models nested hierarchies naturally", "Guarantees unique paths with zero cycles"],
          disadvantages: ["Requires pointer chasing unless embedded in an implicit array"],
          useCases: ["File directories", "AST parsing", "Database indexing"]
        },
        examPoints: [
          "A tree with $N$ vertices ALWAYS has $N - 1$ edges; if a connected graph has $N$ edges, it contains at least one cycle.",
          "In a non-empty tree, there is always at least one leaf (specifically, any node at maximum depth is a leaf)."
        ],
        relatedConceptIds: ["dsa-tree-root-parent-child", "dsa-tree-height-depth", "dsa-tree-binary"],
        quickRevision: [
          {
            id: "qr-tree-term-1",
            type: "Conceptual",
            question: "A connected undirected graph has 19 vertices. Exactly how many edges must it have to be a valid tree?",
            answer: "18 edges ($N - 1$).",
            explanation: "Fewer than $N - 1$ edges disconnects the graph; more than $N - 1$ creates a cycle."
          },
          {
            id: "qr-tree-term-2",
            type: "Technical",
            question: "What distinguishes a forest from a tree?",
            answer: "A forest is an acyclic graph (possibly disconnected) made of one or more trees; a tree is a connected forest.",
            explanation: "Removing the root from a tree with $k$ children yields a forest of $k$ trees."
          }
        ]
      },
      {
        id: "dsa-tree-root-parent-child",
        title: "Root, Parent, Child, Siblings, Ancestors & Descendants",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Tree Foundations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "Relational tree terms define kinship along root-to-node paths: a node's **parent** is its immediate predecessor, **children** are its immediate successors, **siblings** share a parent, **ancestors** lie on the path to the root, and **descendants** lie inside its subtree.",
        whyItExists:
          "Algorithms like LCA, parent-pointer DSU, DOM event bubbling, and subtree DP rely on precise ancestor/descendant relationships rather than raw node indices.",
        howItWorks:
          "- **Parent & Child**: If directed edge `u -> v` exists, `u` is parent of `v` and `v` is child of `u`. Every non-root node has a unique parent.\n- **Siblings**: Two distinct nodes sharing the exact same parent.\n- **Ancestors**: All nodes on the unique path from the root down to a node (often excluding or explicitly noting the node itself).\n- **Descendants**: Every node reachable downward from `u`.",
        keyDetails: [
          "**Root Uniqueness**: Only the root has `parent == null`; every other node has in-degree 1 in a rooted tree.",
          "**Subtree Equivalence**: Node `v` is a descendant of `u` if and only if `u` is an ancestor of `v`, which holds iff `tin[u] <= tin[v] && tout[v] <= tout[u]` in Euler Tour."
        ],
        workedExample: {
          title: "Kinship Queries on Node 50",
          scenario: "In the tree rooted at `10` with `10 -> {20, 30}`, `20 -> {40, 50}`, and `50 -> {80}`:",
          expectedOutcome: "For node 50: Parent = 20, Sibling = 40, Child = 80, Ancestors = {10, 20}, Descendants = {80}."
        },
        visual: {
          title: "Relational Kinship Highlighted Around Node 50",
          caption: "Ancestors {10, 20} sit above 50, sibling 40 shares parent 20, and descendant 80 hangs below 50.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 230,
            nodes: [
              { id: "10", x: 270, y: 34, label: "10", sub: "ancestor", highlight: "accent" },
              { id: "20", x: 170, y: 98, label: "20", sub: "parent", highlight: "accent" },
              { id: "30", x: 370, y: 98, label: "30", sub: "uncle" },
              { id: "40", x: 100, y: 162, label: "40", sub: "sibling", highlight: "warn" },
              { id: "50", x: 240, y: 162, label: "50", sub: "target", highlight: "success" },
              { id: "80", x: 240, y: 212, label: "80", sub: "child", highlight: "success" }
            ],
            edges: [
              { from: "10", to: "20", highlight: true },
              { from: "10", to: "30" },
              { from: "20", to: "40" },
              { from: "20", to: "50", highlight: true },
              { from: "50", to: "80", highlight: true }
            ]
          },
          components: [
            { label: "Ancestors (10, 20)", desc: "Lie strictly on the root-to-50 path." },
            { label: "Sibling (40)", desc: "Shares immediate parent 20 with target 50." },
            { label: "Descendant (80)", desc: "Inside the subtree rooted at 50." }
          ],
          walkthroughSteps: [
            "Trace from root `10` down through `20` to `50`: `10` and `20` are ancestors of `50`, with `20` as immediate parent.",
            "Inspect `20`'s other outgoing edge to find `40`, making `40` and `50` siblings.",
            "Follow `50`'s outgoing edge down to `80`, identifying `80` as both child and descendant of `50`."
          ]
        },
        examples: [
          {
            title: "Checking Ancestor-Descendant via Euler Entry/Exit Times in Java",
            description: "O(1) ancestor query after one O(N) DFS precomputation.",
            language: "java",
            code: `boolean isAncestor(int u, int v, int[] tin, int[] tout) {
    return tin[u] <= tin[v] && tout[v] <= tout[u];
}`,
            output: `isAncestor(10, 80) -> true; isAncestor(40, 80) -> false`
          }
        ],
        complexity: {
          timeAverage: "O(1) with parent pointers or Euler tour intervals",
          space: "O(N) to store parent or interval arrays"
        },
        prosCons: {
          advantages: ["Enables upward navigation (parent pointers) and O(1) subtree containment checks"],
          disadvantages: ["Storing parent pointers adds 8 bytes per node on 64-bit systems"],
          useCases: ["LCA queries", "DOM tree traversal", "Subtree aggregation"]
        },
        examPoints: [
          "Siblings share the *same* parent—cousins share the same depth/grandparent, not the same parent.",
          "In a tree, a node `u` is an ancestor of `v` iff `tin[u] <= tin[v]` and `tout[u] >= tout[v]`."
        ],
        relatedConceptIds: ["dsa-tree-terminology", "dsa-tree-lca", "dsa-tree-degree"],
        quickRevision: [
          {
            id: "qr-tree-rel-1",
            type: "Conceptual",
            question: "Can a node in a rooted tree have more than one parent?",
            answer: "No. Having two parents would create two distinct paths from the root, forming a cycle (a DAG, not a tree).",
            explanation: "Unique parent per non-root node guarantees the $N - 1$ edge tree invariant."
          },
          {
            id: "qr-tree-rel-2",
            type: "Technical",
            question: "Are nodes `40` and `60` siblings if `20 -> 40` and `30 -> 60`, where `20` and `30` are children of `10`?",
            answer: "No, they are cousins (same depth/level), not siblings.",
            explanation: "Siblings must have the exact same immediate parent."
          }
        ]
      },
      {
        id: "dsa-tree-degree",
        title: "Degree of a Node & Degree of a Tree",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Tree Foundations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "In a rooted tree, the **degree of a node** is the number of children it has (its out-degree), while the **degree of the tree** is the maximum node degree across all nodes in the tree.",
        whyItExists:
          "Tree degree dictates node memory layout: fixed-degree trees (like binary trees of degree 2 or $m$-ary B-Trees of degree $m$) can use fixed-size child slots, whereas arbitrary-degree trees require dynamic child lists or First-Child/Next-Sibling links.",
        howItWorks:
          "- **Leaf Degree**: Always `0` in a rooted tree.\n- **Binary Tree Constraint**: Every node has degree $\\le 2$, so tree degree $\\le 2$.\n- **Sum of Degrees**: Across $N$ nodes in a rooted tree, $\\sum \\text{out-degree}(v) = N - 1$ because every edge points to one unique child.",
        keyDetails: [
          "**Rooted vs Unrooted Graph Degree**: In unrooted graph theory, degree counts all incident edges (parent + children). In rooted DSA trees, node degree means *number of children*.",
          "**Handshaking Sum**: $\\sum_{v} \\text{children}(v) = N - 1$."
        ],
        workedExample: {
          title: "Computing Node & Tree Degrees",
          scenario: "Root `A` has 3 children (`B`, `C`, `D`); `B` has 2 children (`E`, `F`); `C`, `D`, `E`, `F` have 0 children.",
          expectedOutcome: "deg(A) = 3, deg(B) = 2, deg(C)=deg(D)=deg(E)=deg(F) = 0. Tree degree = max = 3 (a 3-ary tree). Sum of degrees = 3 + 2 = 5 = 6 - 1."
        },
        visual: {
          title: "Node Degrees & Maximum Tree Degree (k = 3)",
          caption: "Node A has degree 3, Node B has degree 2, and leaves C, D, E, F have degree 0.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "A", x: 270, y: 38, label: "A", sub: "deg=3", highlight: "accent" },
              { id: "B", x: 130, y: 112, label: "B", sub: "deg=2", highlight: "warn" },
              { id: "C", x: 270, y: 112, label: "C", sub: "deg=0", highlight: "success" },
              { id: "D", x: 410, y: 112, label: "D", sub: "deg=0", highlight: "success" },
              { id: "E", x: 75, y: 186, label: "E", sub: "deg=0", highlight: "success" },
              { id: "F", x: 185, y: 186, label: "F", sub: "deg=0", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "B", highlight: true },
              { from: "A", to: "C", highlight: true },
              { from: "A", to: "D", highlight: true },
              { from: "B", to: "E" },
              { from: "B", to: "F" }
            ]
          },
          components: [
            { label: "Node A (deg=3)", desc: "Highest child count sets the tree degree to 3." },
            { label: "Node B (deg=2)", desc: "Internal node with two children E and F." },
            { label: "Leaves (deg=0)", desc: "C, D, E, F each have zero children." }
          ],
          walkthroughSteps: [
            "Count outgoing child pointers at root `A`: `B`, `C`, `D` gives `deg(A) = 3`.",
            "Count outgoing child pointers at `B`: `E`, `F` gives `deg(B) = 2`; remaining nodes have `deg = 0`.",
            "Take `max(3, 2, 0) = 3` for tree degree, and verify sum of child degrees `3 + 2 = 5 = N - 1`."
          ]
        },
        examples: [
          {
            title: "Finding Tree Degree of an N-ary Tree in C++",
            description: "Computes the maximum children vector size recursively.",
            language: "cpp",
            code: `struct TreeNode { int val; std::vector<TreeNode*> children; };

int treeDegree(TreeNode* root) {
    if (!root) return 0;
    int maxDeg = static_cast<int>(root->children.size());
    for (TreeNode* child : root->children) {
        maxDeg = std::max(maxDeg, treeDegree(child));
    }
    return maxDeg;
}`,
            output: `treeDegree(A) -> 3`
          }
        ],
        complexity: {
          timeWorst: "O(N)",
          space: "O(H)"
        },
        prosCons: {
          advantages: ["Bounding tree degree allows fixed-size child arrays like `Node* children[M]`"],
          disadvantages: ["Large fixed degree wastes sparse pointer memory on nodes with few children"],
          useCases: ["B-Tree order sizing", "Trie alphabet fan-out analysis", "Octrees / Quadtrees"]
        },
        examPoints: [
          "Always verify whether an exam question means *rooted* degree (children count, leaf = 0) or *graph* degree (children + parent, leaf = 1).",
          "In a rooted tree of $N$ nodes, the sum of all child degrees is always $N - 1$."
        ],
        relatedConceptIds: ["dsa-tree-terminology", "dsa-tree-binary", "dsa-tree-representation"],
        quickRevision: [
          {
            id: "qr-tree-deg-1",
            type: "Technical",
            question: "If a 12-node rooted tree has internal nodes of degree 3, 2, 4, and 2, how many leaves does it have?",
            answer: "8 leaves (wait—let's check: sum of degrees is $3+2+4+2 = 11 = 12 - 1$, so there are 4 internal nodes and $12 - 4 = 8$ leaves).",
            explanation: "Only internal nodes have degree $> 0$; all remaining $12 - 4 = 8$ nodes have degree 0 (leaves)."
          },
          {
            id: "qr-tree-deg-2",
            type: "Conceptual",
            question: "What is the maximum degree of any node in a Binary Tree?",
            answer: "2 (zero, one, or two children).",
            explanation: "A tree with any node having 3+ children is an $m$-ary tree, not a binary tree."
          }
        ]
      },
      {
        id: "dsa-tree-height-depth",
        title: "Depth, Height & Level of a Tree",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Tree Foundations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "The **depth** of a node is the number of edges on the path from the root down to that node (root depth = 0). The **height** of a node is the number of edges on the longest downward path from that node to a leaf (leaf height = 0; empty tree height = -1).",
        whyItExists:
          "Search, insertion, deletion, and recursion stack space in trees scale directly with height $H$—not total nodes $N$—making height the single most important performance metric for balanced vs skewed trees.",
        howItWorks:
          "- **Depth (Top-Down)**: `depth(root) = 0`; `depth(child) = depth(parent) + 1`.\n- **Level**: Commonly `level = depth + 1` (root at level 1) or `level = depth` depending on textbook—always check edge vs node convention.\n- **Height (Bottom-Up)**: `height(null) = -1`; `height(leaf) = 0`; `height(u) = 1 + max(height(left), height(right))`.\n- **Tree Height**: Equals `height(root)` and also equals `max(depth(leaf))`.",
        keyDetails: [
          "**Opposite Directions**: Depth increases going down from root; height increases going up from deepest leaf.",
          "**Node-Count Convention Warning**: Some curricula define a single-node tree height as `1` (`height(null) = 0`) instead of edge-count `0` (`height(null) = -1`). State the convention explicitly!"
        ],
        workedExample: {
          title: "Height vs Depth on an Asymmetric Tree",
          scenario: "Root `10` has left child `20` (leaf) and right child `30`; `30` has child `60`, and `60` has child `90`.",
          expectedOutcome: "Using edge convention: depth(10)=0, height(10)=3; depth(20)=1, height(20)=0; depth(30)=1, height(30)=2; depth(90)=3, height(90)=0."
        },
        visual: {
          title: "Depth (Root-Down) vs Height (Leaf-Up) Edge Convention",
          caption: "Node 20 and Node 30 sit at the same depth (d=1) yet have different heights (h=0 vs h=2).",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 230,
            nodes: [
              { id: "10", x: 270, y: 34, label: "10", sub: "d=0, h=3", highlight: "accent" },
              { id: "20", x: 160, y: 92, label: "20", sub: "d=1, h=0", highlight: "success" },
              { id: "30", x: 360, y: 92, label: "30", sub: "d=1, h=2", highlight: "warn" },
              { id: "60", x: 360, y: 152, label: "60", sub: "d=2, h=1", highlight: "warn" },
              { id: "90", x: 360, y: 208, label: "90", sub: "d=3, h=0", highlight: "success" }
            ],
            edges: [
              { from: "10", to: "20" },
              { from: "10", to: "30", highlight: true },
              { from: "30", to: "60", highlight: true },
              { from: "60", to: "90", highlight: true }
            ]
          },
          components: [
            { label: "Root 10 (d=0, h=3)", desc: "Longest path to leaf 90 spans 3 edges." },
            { label: "Node 20 (d=1, h=0)", desc: "Leaf at depth 1 has height 0." },
            { label: "Node 90 (d=3, h=0)", desc: "Deepest leaf sets overall tree height to 3." }
          ],
          walkthroughSteps: [
            "Measure depth downward from `10` (d=0): `20` and `30` are 1 edge away (d=1), `60` is d=2, `90` is d=3.",
            "Measure height upward from leaves: leaf `20` and leaf `90` have `h=0`.",
            "Propagate upward: `h(60) = 1`, `h(30) = 2`, and `h(10) = 1 + max(0, 2) = 3`."
          ]
        },
        examples: [
          {
            title: "Recursive Edge-Count Height in Java",
            description: "Returns -1 for null so a leaf returns 1 + max(-1, -1) = 0.",
            language: "java",
            code: `int height(Node root) {
    if (root == null) return -1;
    return 1 + Math.max(height(root.left), height(root.right));
}`,
            output: `height(node10) -> 3; height(node20) -> 0`
          }
        ],
        complexity: {
          timeWorst: "O(N)",
          space: "O(H)"
        },
        prosCons: {
          advantages: ["Single post-order recursion computes height of every subtree"],
          disadvantages: ["Ambiguity between edge-based (0) and node-based (1) leaf height causes off-by-one bugs"],
          useCases: ["AVL balance factors", "Tree diameter", "Recursion depth bounds"]
        },
        examPoints: [
          "Under edge convention: empty tree height = `-1`, single-node tree height = `0`. Under node convention: empty = `0`, single-node = `1`.",
          "Tree height always equals maximum node depth across all nodes, yet an individual node's depth + height does NOT always equal tree height (look at node `20`: 1 + 0 = 1 < 3)."
        ],
        relatedConceptIds: ["dsa-tree-terminology", "dsa-tree-balanced-binary", "dsa-tree-avl"],
        quickRevision: [
          {
            id: "qr-tree-hd-1",
            type: "Technical",
            question: "What is the minimum possible height (edge convention) of a binary tree with 15 nodes?",
            answer: "3 ($\lfloor \log_2 15 \rfloor = 3$).",
            explanation: "A perfect binary tree of height 3 holds $2^{3+1} - 1 = 15$ nodes."
          },
          {
            id: "qr-tree-hd-2",
            type: "Comparison",
            question: "Why does node `20` have `depth + height = 1` while node `30` has `depth + height = 3` in the worked example?",
            answer: "Only nodes lying on the *longest* root-to-leaf path satisfy `depth(u) + height(u) == height(root)`.",
            explanation: "Node `20` ends early at depth 1, whereas `30` lies on the longest path to `90`."
          }
        ]
      },
      {
        id: "dsa-tree-binary",
        title: "Binary Tree",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Binary Tree Variants",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Binary Tree** is a rooted ordered tree in which every node has at most **two children**, explicitly distinguished as the **left child** and the **right child**.",
        whyItExists:
          "Restricting branching to left/right simplifies node structs to two fixed pointers, unlocks $O(\\log N)$ binary decision paths, and enables expression parsing and heap indexing.",
        howItWorks:
          "- **Ordered Children**: A single left child is structurally distinct from a single right child.\n- **Max Nodes at Level $i$** (0-indexed): At most $2^i$ nodes.\n- **Max Nodes for Height $h$** (edge-based): $2^{h+1} - 1$ nodes.\n- **Recursive Definition**: Either empty (`null`) or `(value, leftBinaryTree, rightBinaryTree)`.",
        keyDetails: [
          "**Catalan Count**: There are $C_n = \\frac{1}{n+1}\\binom{2n}{n}$ structurally distinct unlabeled binary trees with $n$ nodes (for $n=3$, $C_3 = 5$).",
          "**Null Pointer Identity**: An $N$-node binary tree always has exactly $N + 1$ `null` child pointers (since $2N$ total slots minus $N - 1$ used edges = $N + 1$)."
        ],
        workedExample: {
          title: "Counting Null Pointers & Distinguishing Left vs Right",
          scenario: "Consider a 4-node binary tree: root `1` -> left `2`, right `3`; and `2` has right child `4` (no left child).",
          expectedOutcome: "4 nodes have 2*4 = 8 pointer slots. 3 edges are occupied; 8 - 3 = 5 slots are NULL. Swapping 4 to left of 2 yields a DIFFERENT binary tree."
        },
        visual: {
          title: "Ordered Left vs Right Subtrees (4 Nodes, 5 Null Slots)",
          caption: "Each node owns two ordered slots (L, R); 4 nodes use 3 edges and leave N+1 = 5 null pointers.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "1", x: 270, y: 38, label: "1", sub: "root", highlight: "accent" },
              { id: "2", x: 165, y: 110, label: "2", sub: "L of 1", highlight: "warn" },
              { id: "3", x: 375, y: 110, label: "3", sub: "R of 1", highlight: "success" },
              { id: "4", x: 225, y: 184, label: "4", sub: "R of 2", highlight: "accent" }
            ],
            edges: [
              { from: "1", to: "2", label: "L" },
              { from: "1", to: "3", label: "R" },
              { from: "2", to: "4", label: "R", highlight: true }
            ]
          },
          components: [
            { label: "Root (1)", desc: "Links to left child 2 and right child 3." },
            { label: "Node 2", desc: "Left slot is NULL; right slot points to 4." },
            { label: "Leaves (3, 4)", desc: "Both L and R slots are NULL (4 nulls + 1 on node 2 = 5)." }
          ],
          walkthroughSteps: [
            "Root `1` populates both L (`2`) and R (`3`) child slots.",
            "Node `2` leaves its L slot `NULL` and attaches `4` specifically to its R slot.",
            "Tally occupied edges (3) vs total pointer slots (2 * 4 = 8), leaving `8 - 3 = 5` null pointers."
          ]
        },
        examples: [
          {
            title: "Binary Tree Node Definition in C++ and Java",
            description: "Standard two-pointer heap node representation.",
            language: "cpp",
            code: `struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};`,
            output: `Allocates val + 2 pointers per node; root(1)->left(2)->right(4)`
          }
        ],
        complexity: {
          timeAverage: "O(N) for traversal",
          space: "O(N) for nodes + O(H) call stack"
        },
        prosCons: {
          advantages: ["Fixed 2-pointer node layout", "Foundation for BSTs, Heaps, AVL, Segment Trees"],
          disadvantages: ["Unconstrained binary trees can degenerate into O(N) height chains"],
          useCases: ["Expression trees", "Huffman coding trees", "Decision trees"]
        },
        examPoints: [
          "An $N$-node binary tree ALWAYS has $N + 1$ `NULL` links—this is why Threaded Binary Trees can reuse $N + 1$ empty pointers.",
          "Number of structurally distinct binary trees with $N$ nodes is the $N$-th Catalan number $\\frac{1}{N+1}\\binom{2N}{N}$."
        ],
        relatedConceptIds: ["dsa-tree-full-binary", "dsa-tree-complete-binary", "dsa-tree-perfect-binary"],
        quickRevision: [
          {
            id: "qr-tree-bin-1",
            type: "Technical",
            question: "How many `NULL` pointers exist in a linked binary tree of 25 nodes?",
            answer: "26 `NULL` pointers ($N + 1$).",
            explanation: "$25 \\times 2 = 50$ total pointer fields minus $25 - 1 = 24$ edges gives $26$ nulls."
          },
          {
            id: "qr-tree-bin-2",
            type: "Conceptual",
            question: "How many structurally distinct unlabeled binary trees exist with $n = 3$ nodes?",
            answer: "5 trees ($C_3 = \\frac{1}{4}\\binom{6}{3} = 5$).",
            explanation: "Root with (2,0), (0,2), (1,1), plus the two ways to shape a 2-node subtree."
          }
        ]
      },
      {
        id: "dsa-tree-full-binary",
        title: "Full (Strict) Binary Tree",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Binary Tree Variants",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Full Binary Tree** (also called a **Strict** or **Proper** Binary Tree) is a binary tree in which every node has either **0 children** (leaf) or **2 children** (internal node)—never just 1 child.",
        whyItExists:
          "Expression trees, Huffman prefix trees, and Segment Trees are naturally full binary trees because every operator or merged interval combines exactly two operands.",
        howItWorks:
          "- **Node Degree Rule**: For every node $u$, $\\text{deg}(u) \\in \\{0, 2\\}$.\n- **Leaf vs Internal Identity**: If there are $I$ internal nodes, there are exactly $L = I + 1$ leaves.\n- **Total Nodes**: $N = 2I + 1 = 2L - 1$, meaning every non-empty full binary tree has an **odd** number of nodes.",
        keyDetails: [
          "**$L = I + 1$ Theorem**: Every internal node splits one branch into two, increasing leaf count by +1.",
          "**Notice**: A Full Binary Tree does *not* have to be balanced or complete—one side can be arbitrarily deep as long as every internal node has 2 children."
        ],
        workedExample: {
          title: "Verifying L = I + 1 on a 7-Node Expression Tree",
          scenario: "Root `+` has children `a` (leaf) and `*`; `*` has children `b` and `-`; `-` has children `c` and `d`.",
          expectedOutcome: "Internal nodes I = {+, *, -} = 3; Leaves L = {a, b, c, d} = 4. Total N = 7 (odd) and L = I + 1 holds."
        },
        visual: {
          title: "Full (Strict) Binary Tree: Every Node Has 0 or 2 Children",
          caption: "Every internal node (+, *, -) branches to 2 children; tree is unbalanced yet strictly full (I=3, L=4).",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 230,
            nodes: [
              { id: "+", x: 230, y: 34, label: "+", sub: "deg=2", highlight: "accent" },
              { id: "a", x: 130, y: 98, label: "a", sub: "deg=0", highlight: "success" },
              { id: "*", x: 330, y: 98, label: "*", sub: "deg=2", highlight: "accent" },
              { id: "b", x: 245, y: 158, label: "b", sub: "deg=0", highlight: "success" },
              { id: "-", x: 415, y: 158, label: "-", sub: "deg=2", highlight: "accent" },
              { id: "c", x: 365, y: 210, label: "c", sub: "deg=0", highlight: "success" },
              { id: "d", x: 465, y: 210, label: "d", sub: "deg=0", highlight: "success" }
            ],
            edges: [
              { from: "+", to: "a" },
              { from: "+", to: "*" },
              { from: "*", to: "b" },
              { from: "*", to: "-" },
              { from: "-", to: "c" },
              { from: "-", to: "d" }
            ]
          },
          components: [
            { label: "Internal (+, *, -)", desc: "All 3 internal nodes have degree 2." },
            { label: "Leaves (a, b, c, d)", desc: "All 4 leaves have degree 0." }
          ],
          walkthroughSteps: [
            "Check root `+`: has 2 children (`a`, `*`) — valid.",
            "Check `a` (0 children) and `*` (2 children: `b`, `-`) — valid.",
            "Check `-` (2 children: `c`, `d`) — no node has 1 child, confirming `L = 4 = I + 1`."
          ]
        },
        examples: [
          {
            title: "Validating Full Binary Tree Property in Java",
            description: "Rejects any node where exactly one child is non-null.",
            language: "java",
            code: `boolean isFull(Node root) {
    if (root == null) return true;
    if (root.left == null && root.right == null) return true;
    if (root.left != null && root.right != null) {
        return isFull(root.left) && isFull(root.right);
    }
    return false;
}`,
            output: `isFull(plusRoot) -> true`
          }
        ],
        complexity: {
          timeWorst: "O(N)",
          space: "O(H)"
        },
        prosCons: {
          advantages: ["Zero wasted single-child chains; predictable L = I + 1 leaf count"],
          disadvantages: ["Can still be skewed/unbalanced of height (N-1)/2"],
          useCases: ["Binary expression ASTs", "Huffman coding trees", "Decision trees"]
        },
        examPoints: [
          "A full binary tree ALWAYS has an odd number of nodes ($2I + 1$), and $L = I + 1$.",
          "Do not confuse **Full** (0 or 2 children everywhere) with **Perfect** (all leaves at same level) or **Complete** (filled left-to-right)."
        ],
        relatedConceptIds: ["dsa-tree-binary", "dsa-tree-complete-binary", "dsa-tree-perfect-binary"],
        quickRevision: [
          {
            id: "qr-tree-full-1",
            type: "Technical",
            question: "A full binary tree has 15 leaves. How many total nodes does it contain?",
            answer: "29 total nodes ($I = L - 1 = 14$, so $N = 15 + 14 = 29$).",
            explanation: "Every full binary tree satisfies $N = 2L - 1$."
          },
          {
            id: "qr-tree-full-2",
            type: "Conceptual",
            question: "Can a full binary tree have height $h = 4$ with only 9 nodes?",
            answer: "Yes! Attach 2 children at each of the 4 levels along one spine ($2h + 1 = 9$ nodes).",
            explanation: "Fullness constrains node degrees to {0, 2}, not level balance."
          }
        ]
      },
      {
        id: "dsa-tree-complete-binary",
        title: "Complete Binary Tree",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Binary Tree Variants",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Complete Binary Tree** is a binary tree in which every level except possibly the last is completely filled, and all nodes in the last level are packed **as far left as possible** with zero gaps.",
        whyItExists:
          "Complete binary trees guarantee $O(\\log N)$ height AND map bijectively onto contiguous arrays (`left = 2i+1`, `right = 2i+2`) with zero wasted slots—making Binary Heaps blazingly fast.",
        howItWorks:
          "- **Level-Order Gap Test**: Perform BFS; once the first `null` child is encountered, every subsequent node popped from the queue must have zero children.\n- **Index Invariant**: In 0-based level-order array representation, all indices `0..N-1` are occupied contiguously.\n- **Height Bound**: Always $\\lfloor \\log_2 N \\rfloor$ (edge-based).",
        keyDetails: [
          "**One Child Allowed**: Unlike a Full Binary Tree, the *last* internal node in a Complete Binary Tree may have just ONE child—provided it is a **left** child.",
          "**Node Count Bounds**: Height $h$ holds between $2^h$ and $2^{h+1} - 1$ nodes."
        ],
        workedExample: {
          title: "6-Node Complete Tree vs Gap Violation",
          scenario: "Insert values 10, 20, 30, 40, 50, 60 level-by-level left-to-right.",
          expectedOutcome: "Indices 0..5 hold [10, 20, 30, 40, 50, 60]. Node 30 has only left child 60 (valid complete tree). Had 60 been right child of 30, it would NOT be complete."
        },
        visual: {
          title: "Complete Binary Tree (6 Nodes Packed Left-to-Right)",
          caption: "Levels 0 and 1 are full; level 2 fills left-to-right (40, 50, 60), leaving 30's right slot empty.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "10", x: 270, y: 36, label: "10", sub: "idx 0", highlight: "accent" },
              { id: "20", x: 155, y: 108, label: "20", sub: "idx 1", highlight: "accent" },
              { id: "30", x: 385, y: 108, label: "30", sub: "idx 2", highlight: "warn" },
              { id: "40", x: 95, y: 184, label: "40", sub: "idx 3", highlight: "success" },
              { id: "50", x: 215, y: 184, label: "50", sub: "idx 4", highlight: "success" },
              { id: "60", x: 325, y: 184, label: "60", sub: "idx 5", highlight: "success" }
            ],
            edges: [
              { from: "10", to: "20" },
              { from: "10", to: "30" },
              { from: "20", to: "40" },
              { from: "20", to: "50" },
              { from: "30", to: "60", highlight: true }
            ]
          },
          components: [
            { label: "Full Upper Levels (10,20,30)", desc: "Levels 0 and 1 are completely saturated." },
            { label: "Left-Packed Bottom (40,50,60)", desc: "Indices 3, 4, 5 fill contiguously with no gaps." },
            { label: "Node 30", desc: "Has only left child 60; right slot (idx 6) is vacant." }
          ],
          walkthroughSteps: [
            "Fill Level 0 (`10` at idx 0) and Level 1 (`20` at idx 1, `30` at idx 2).",
            "Fill Level 2 left-to-right: `20` gets `40` (idx 3) and `50` (idx 4); `30` gets `60` (idx 5).",
            "Verify BFS order `[10, 20, 30, 40, 50, 60]` encounters no non-null node after `30`'s missing right child."
          ]
        },
        examples: [
          {
            title: "BFS Completeness Check in C++",
            description: "Flags the first null child and fails if any non-null node follows it.",
            language: "cpp",
            code: `bool isCompleteTree(TreeNode* root) {
    std::queue<TreeNode*> q;
    q.push(root);
    bool seenNull = false;
    while (!q.empty()) {
        TreeNode* cur = q.front(); q.pop();
        if (!cur) {
            seenNull = true;
        } else {
            if (seenNull) return false;
            q.push(cur->left);
            q.push(cur->right);
        }
    }
    return true;
}`,
            output: `isCompleteTree(node10) -> true`
          }
        ],
        complexity: {
          timeWorst: "O(N)",
          space: "O(N) queue width (~N/2 leaves)"
        },
        prosCons: {
          advantages: ["Zero-overhead array storage (no pointers needed)", "Guaranteed O(log N) height"],
          disadvantages: ["Maintaining completeness during arbitrary middle insertions is expensive (used mainly for Heaps)"],
          useCases: ["Binary Min/Max Heaps", "Heap Sort", "Implicit tournament trees"]
        },
        examPoints: [
          "Every **Perfect** Binary Tree is Complete, and every **Complete** Binary Tree is Balanced—but a Complete Binary Tree is NOT necessarily Full (as seen with 6 nodes above).",
          "In a complete binary tree of $N$ nodes, indices $\\lfloor N/2 \\rfloor$ through $N-1$ (0-based) are all leaves."
        ],
        relatedConceptIds: ["dsa-tree-perfect-binary", "dsa-tree-array-rep", "dsa-tree-heap"],
        quickRevision: [
          {
            id: "qr-tree-comp-1",
            type: "Comparison",
            question: "Can a Complete Binary Tree have an even number of nodes?",
            answer: "Yes! For example, 2, 4, or 6 nodes (whereas a Full Binary Tree always has an odd node count).",
            explanation: "Whenever $N$ is even, the last internal node has only a left child."
          },
          {
            id: "qr-tree-comp-2",
            type: "Technical",
            question: "In an 11-node complete binary tree (0-indexed array), which index range holds ONLY leaf nodes?",
            answer: "Indices `5` through `10` ($\\lfloor 11/2 \\rfloor = 5$ to $10$).",
            explanation: "Index 4 has left child `2*4+1 = 9` and right child `10`; index 5 would need child `11 >= 11`."
          }
        ]
      },
      {
        id: "dsa-tree-perfect-binary",
        title: "Perfect Binary Tree",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Binary Tree Variants",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Perfect Binary Tree** is a binary tree in which every internal node has **exactly two children** AND every leaf node lies at the **exact same depth**.",
        whyItExists:
          "Perfect binary trees represent the theoretical upper bound of node density for a given height $h$, serving as the baseline for proving $\\Omega(\\log N)$ search lower bounds and analyzing Segment Trees.",
        howItWorks:
          "- **Total Nodes**: Exactly $N = 2^{h+1} - 1$ (edge height $h$) or $2^k - 1$ for $k$ levels.\n- **Leaf Count**: $L = 2^h = \\frac{N + 1}{2}$, meaning **more than half** of all nodes in a perfect tree sit at the bottom leaf level!\n- **Dual Inheritance**: Every Perfect Binary Tree is simultaneously **Full**, **Complete**, and **Balanced**.",
        keyDetails: [
          "**$O(N)$ Bottom-Up Build Intuition**: Because levels halve going up ($N/2 + N/4 + N/8 + \\dots$), total work across levels in Heapify is $O(N)$, not $O(N \\log N)$.",
          "**Rare Exact Sizes**: Only node counts $N \\in \\{1, 3, 7, 15, 31, 63, \\dots\\}$ can form a perfect binary tree."
        ],
        workedExample: {
          title: "7-Node Perfect Binary Tree (Height h = 2)",
          scenario: "Levels 0, 1, and 2 are completely saturated with values 1..7.",
          expectedOutcome: "Level 0 has 1 node, Level 1 has 2 nodes, Level 2 has 4 leaves. N = 2^(2+1) - 1 = 7, Internal I = 3, Leaves L = 4."
        },
        visual: {
          title: "Perfect Binary Tree (h = 2, N = 7, All Leaves at Depth 2)",
          caption: "Every internal node has 2 children and all 4 leaves lie uniformly on depth 2.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "1", x: 270, y: 36, label: "1", sub: "L0 (1)", highlight: "accent" },
              { id: "2", x: 155, y: 108, label: "2", sub: "L1", highlight: "accent" },
              { id: "3", x: 385, y: 108, label: "3", sub: "L1", highlight: "accent" },
              { id: "4", x: 95, y: 184, label: "4", sub: "L2 leaf", highlight: "success" },
              { id: "5", x: 215, y: 184, label: "5", sub: "L2 leaf", highlight: "success" },
              { id: "6", x: 325, y: 184, label: "6", sub: "L2 leaf", highlight: "success" },
              { id: "7", x: 445, y: 184, label: "7", sub: "L2 leaf", highlight: "success" }
            ],
            edges: [
              { from: "1", to: "2" },
              { from: "1", to: "3" },
              { from: "2", to: "4" },
              { from: "2", to: "5" },
              { from: "3", to: "6" },
              { from: "3", to: "7" }
            ]
          },
          components: [
            { label: "Level 0 & 1 (3 internal)", desc: "Every non-leaf has degree 2." },
            { label: "Level 2 (4 leaves)", desc: "All leaves share depth 2: L = (7+1)/2 = 4." }
          ],
          walkthroughSteps: [
            "Verify internal nodes `1, 2, 3` each own both left and right children.",
            "Verify leaves `4, 5, 6, 7` all sit at identical depth 2.",
            "Confirm $N = 1 + 2 + 4 = 2^3 - 1 = 7$ nodes."
          ]
        },
        examples: [
          {
            title: "Checking Perfect Binary Tree in O(N) Time (Java)",
            description: "Finds leftmost depth once, then checks every leaf matches it and every internal node has 2 children.",
            language: "java",
            code: `int leftDepth(Node root) {
    int d = 0;
    while (root != null) { d++; root = root.left; }
    return d;
}

boolean isPerfect(Node root, int targetDepth, int level) {
    if (root == null) return true;
    if (root.left == null && root.right == null) return targetDepth == level + 1;
    if (root.left == null || root.right == null) return false;
    return isPerfect(root.left, targetDepth, level + 1)
        && isPerfect(root.right, targetDepth, level + 1);
}`,
            output: `isPerfect(root1, 3, 0) -> true`
          }
        ],
        complexity: {
          timeWorst: "O(N)",
          space: "O(log N)"
        },
        prosCons: {
          advantages: ["Symmetric geometry; minimum possible height for N nodes"],
          disadvantages: ["Only exists for exact node counts 2^k - 1"],
          useCases: ["Segment tree recursion analysis", "Tournament brackets", "Asymptotic proofs"]
        },
        examPoints: [
          "In a perfect binary tree of height $h$, number of leaves = $2^h$ and number of internal nodes = $2^h - 1$ (so leaves always exceed internal nodes by 1).",
          "Some older Indian textbooks use 'Full Binary Tree' to mean 'Perfect Binary Tree'—watch context carefully (CLRS/LeetCode distinguish Full = 0/2 children vs Perfect = $2^{h+1}-1$ nodes)."
        ],
        relatedConceptIds: ["dsa-tree-full-binary", "dsa-tree-complete-binary", "dsa-tree-balanced-binary"],
        quickRevision: [
          {
            id: "qr-tree-perf-1",
            type: "Technical",
            question: "A perfect binary tree has 64 leaf nodes. What is its edge-based height $h$ and total node count $N$?",
            answer: "Height $h = 6$ ($2^6 = 64$), total nodes $N = 127$ ($2^7 - 1$).",
            explanation: "Leaves equal $2^h$ and total nodes equal $2L - 1$."
          },
          {
            id: "qr-tree-perf-2",
            type: "Conceptual",
            question: "Is every Perfect Binary Tree both Full and Complete?",
            answer: "Yes. Every internal node has 2 children (Full), and all levels are completely packed with zero gaps (Complete).",
            explanation: "Perfect is the strictest subset intersecting Full and Complete."
          }
        ]
      },
      {
        id: "dsa-tree-balanced-binary",
        title: "Height-Balanced Binary Tree",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Binary Tree Variants",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Height-Balanced Binary Tree** is a binary tree in which, for **every** node $u$, the heights of its left and right subtrees differ by at most 1: $|\\text{height}(u.\\text{left}) - \\text{height}(u.\\text{right})| \\le 1$.",
        whyItExists:
          "Without a balance invariant, inserting sorted keys into a BST degenerates search from $O(\\log N)$ to $O(N)$. Enforcing $|h_L - h_R| \\le 1$ guarantees $H = \\Theta(\\log N)$ even for worst-case Fibonacci trees.",
        howItWorks:
          "- **Balance Factor**: $\\text{BF}(u) = h(u.\\text{left}) - h(u.\\text{right}) \\in \\{-1, 0, +1\\}$.\n- **Recursive Verification**: A single bottom-up post-order DFS returns `-2` (sentinel) immediately when any subtree is unbalanced, running in $O(N)$ instead of naive $O(N^2)$.\n- **Worst-Case Node Count**: Minimum nodes for height $h$ satisfies $N(h) = 1 + N(h-1) + N(h-2)$, yielding $h < 1.44 \\log_2(N + 2)$.",
        keyDetails: [
          "**Every Node Check**: Checking only the root's $|h_L - h_R| \\le 1$ is a classic trap—an unbalanced subtree hidden inside left or right violates the invariant!",
          "**$O(N)$ vs $O(N^2)$ Trap**: Recomputing `height()` from scratch at every node takes $O(N^2)$ on skewed trees; returning height + validity bottom-up runs in $O(N)$."
        ],
        workedExample: {
          title: "Balanced vs Hidden Subtree Imbalance",
          scenario: "Root `10` has left child `5` (with left child `2`, no right child) and right child `15` (with left `12` and right `20`).",
          expectedOutcome: "At node 5: h(L)=0, h(R)=-1 -> |0 - (-1)| = 1 <= 1. At root 10: h(L)=1, h(R)=1 -> |1 - 1| = 0 <= 1. Valid height-balanced tree!"
        },
        visual: {
          title: "Height-Balanced Tree (All Balance Factors in {-1, 0, +1})",
          caption: "Every node tracks BF = h(L) - h(R); null child has h = -1.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "10", x: 270, y: 36, label: "10", sub: "BF=0", highlight: "success" },
              { id: "5", x: 155, y: 110, label: "5", sub: "BF=+1", highlight: "warn" },
              { id: "15", x: 385, y: 110, label: "15", sub: "BF=0", highlight: "success" },
              { id: "2", x: 95, y: 185, label: "2", sub: "BF=0", highlight: "success" },
              { id: "12", x: 325, y: 185, label: "12", sub: "BF=0", highlight: "success" },
              { id: "20", x: 445, y: 185, label: "20", sub: "BF=0", highlight: "success" }
            ],
            edges: [
              { from: "10", to: "5" },
              { from: "10", to: "15" },
              { from: "5", to: "2", highlight: true },
              { from: "15", to: "12" },
              { from: "15", to: "20" }
            ]
          },
          components: [
            { label: "Node 5 (BF=+1)", desc: "Left height 0 minus empty right height -1 equals +1 (valid)." },
            { label: "Root 10 (BF=0)", desc: "Both subtrees have height 1, so difference is 0." }
          ],
          walkthroughSteps: [
            "Leaves `2`, `12`, and `20` each return height `0` and `BF = 0`.",
            "Node `5` sees `h(L)=0`, `h(R)=-1`, computing `|0 - (-1)| = 1 <= 1`, returning height `1`.",
            "Root `10` sees `h(L)=1`, `h(R)=1`, confirming all balance factors lie inside `{-1, 0, +1}`."
          ]
        },
        examples: [
          {
            title: "Optimal O(N) Bottom-Up Balance Check in C++",
            description: "Returns -2 immediately if any subtree violates |hL - hR| <= 1.",
            language: "cpp",
            code: `int checkHeight(TreeNode* root) {
    if (!root) return -1;
    int lh = checkHeight(root->left);
    if (lh == -2) return -2;
    int rh = checkHeight(root->right);
    if (rh == -2 || std::abs(lh - rh) > 1) return -2;
    return 1 + std::max(lh, rh);
}

bool isBalanced(TreeNode* root) {
    return checkHeight(root) != -2;
}`,
            output: `isBalanced(node10) -> true`
          }
        ],
        complexity: {
          timeWorst: "O(N) bottom-up (avoiding O(N^2) top-down)",
          space: "O(H) = O(log N) if balanced"
        },
        prosCons: {
          advantages: ["Guarantees O(log N) height bound", "Single O(N) validation pass"],
          disadvantages: ["Restoring balance after insertion/deletion requires rotations (AVL)"],
          useCases: ["AVL Trees", "LeetCode 110", "Balanced query indexes"]
        },
        examPoints: [
          "Always write the **bottom-up** $O(N)$ check returning a sentinel (`-2` or `-1` under node-count convention), not the naive $O(N^2)$ top-down `height()` call.",
          "A height-balanced tree of $N$ nodes has height at most $1.44 \\log_2(N)$ (Fibonacci-tree worst case)."
        ],
        relatedConceptIds: ["dsa-tree-height-depth", "dsa-tree-avl", "dsa-tree-skewed-binary"],
        quickRevision: [
          {
            id: "qr-tree-bal-1",
            type: "Output-Based",
            question: "Root `A` has left height 2 and right height 2, yet its left child `B` has `h(L)=1, h(R)=-1` (wait: `|1 - (-1)| = 2`). Is `A` height-balanced?",
            answer: "No! Every single node—not just the root—must satisfy $|h_L - h_R| \\le 1$.",
            explanation: "Node `B` has balance factor +2, violating the global balance invariant."
          },
          {
            id: "qr-tree-bal-2",
            type: "Technical",
            question: "What is the time complexity of checking balance if you call `getHeight(left)` and `getHeight(right)` at every node top-down?",
            answer: "$O(N^2)$ in the worst case (skewed tree).",
            explanation: "Re-traversing subtrees at each level repeats $\\sum_{k=1}^{N} k = \\Theta(N^2)$ work."
          }
        ]
      },
      {
        id: "dsa-tree-skewed-binary",
        title: "Degenerate & Skewed Binary Trees",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Binary Tree Variants",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Degenerate (Pathological) Binary Tree** is a binary tree where every internal node has **only one child**. When all children lie consistently on one side, it is called a **Left-Skewed** or **Right-Skewed** binary tree.",
        whyItExists:
          "Understanding skewed trees explains *why* naive BSTs fail on sorted inputs: inserting `[10, 20, 30, 40]` builds a right-skewed chain that degrades every operation from $O(\\log N)$ to $O(N)$.",
        howItWorks:
          "- **Height Collapse**: With $N$ nodes, height reaches its maximum $H = N - 1$ (edge-based).\n- **Linked List Equivalence**: Only 1 node resides at each depth level $0..N-1$.\n- **Stack Overflow Risk**: Recursive DFS/traversal consumes $\\Theta(N)$ call-stack frames—dangerous for $N \\ge 10^5$.",
        keyDetails: [
          "**Sorted Input Hazard**: Inserting ascending or descending keys into an unbalanced BST produces a skewed tree.",
          "**Memory Penalty vs Linked List**: A skewed binary tree still allocates two child pointers per node instead of one, wasting $N + 1$ null slots."
        ],
        workedExample: {
          title: "Sorted BST Insertion Creating a Right-Skewed Tree",
          scenario: "Insert sorted keys [10, 20, 30, 40] sequentially into a standard unbalanced BST.",
          expectedOutcome: "10 -> R:20 -> R:30 -> R:40. Height H = 3 = N - 1. Searching for 40 visits all 4 nodes (O(N))."
        },
        visual: {
          title: "Right-Skewed Binary Tree (Height H = N - 1 = 3)",
          caption: "Sorted inserts [10, 20, 30, 40] leave all left pointers NULL and degenerate into a chain.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "10", x: 140, y: 34, label: "10", sub: "d=0", highlight: "warn" },
              { id: "20", x: 225, y: 90, label: "20", sub: "d=1", highlight: "warn" },
              { id: "30", x: 310, y: 146, label: "30", sub: "d=2", highlight: "warn" },
              { id: "40", x: 395, y: 200, label: "40", sub: "d=3", highlight: "pruned" }
            ],
            edges: [
              { from: "10", to: "20", label: "R", highlight: true },
              { from: "20", to: "30", label: "R", highlight: true },
              { from: "30", to: "40", label: "R", highlight: true }
            ]
          },
          components: [
            { label: "Spine 10->20->30->40", desc: "Every node has left=NULL and 1 right child." },
            { label: "Node 40 (d=3)", desc: "Max depth equals N - 1, identical to a linked list." }
          ],
          walkthroughSteps: [
            "Insert `10` as root; `20 > 10` goes right.",
            "Insert `30 > 20` right of `20`, then `40 > 30` right of `30`.",
            "Searching `40` now traverses all 4 nodes sequentially—O(N) worst-case performance."
          ]
        },
        examples: [
          {
            title: "Detecting Degenerate Binary Tree in Java",
            description: "Checks that no node has both left and right children simultaneously.",
            language: "java",
            code: `boolean isDegenerate(Node root) {
    while (root != null) {
        if (root.left != null && root.right != null) return false;
        root = (root.left != null) ? root.left : root.right;
    }
    return true;
}`,
            output: `isDegenerate(root10) -> true`
          }
        ],
        complexity: {
          timeWorst: "O(N) for search, insert, delete",
          space: "O(N) recursion stack depth"
        },
        prosCons: {
          advantages: ["Zero-cost detection of sorted worst-case benchmarks"],
          disadvantages: ["Worst-case O(N) lookup", "O(N) stack overflow risk in recursion"],
          useCases: ["Motivating AVL / Red-Black self-balancing trees", "Worst-case BST complexity analysis"]
        },
        examPoints: [
          "Maximum possible height of an $N$-node binary tree is $N - 1$ (achieved iff the tree is degenerate).",
          "A degenerate tree does NOT need to be strictly left-skewed or right-skewed—it can zig-zag (L then R then L) and still have height $N - 1$."
        ],
        relatedConceptIds: ["dsa-tree-balanced-binary", "dsa-tree-bst", "dsa-tree-avl"],
        quickRevision: [
          {
            id: "qr-tree-skew-1",
            type: "Scenario",
            question: "What happens if you insert 100,000 sorted timestamps into an unbalanced BST and then run recursive inorder traversal?",
            answer: "The BST becomes right-skewed of height 99,999, risking a `StackOverflowError` during recursion and $O(N)$ lookups.",
            explanation: "Each level pushes one call-stack frame; iterative traversal or AVL/Red-Black balancing prevents this."
          },
          {
            id: "qr-tree-skew-2",
            type: "Technical",
            question: "What is the minimum and maximum height (edge convention) of a binary tree with $N = 16$ nodes?",
            answer: "Minimum height = $\\lfloor \\log_2 16 \\rfloor = 4$; maximum height = $16 - 1 = 15$.",
            explanation: "Complete packing minimizes height; degenerate chaining maximizes height."
          }
        ]
      },
      {
        id: "dsa-tree-representation",
        title: "Tree Representation Overview (Array vs Linked vs FCNS)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Memory Representations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "Trees can be stored physically in memory either via **Sequential Array Indexing** (implicit parent/child arithmetic), **Explicit Linked Nodes** (`left`/`right` or `children[]` heap pointers), or **First-Child / Next-Sibling (FCNS)** encoding for arbitrary-degree trees.",
        whyItExists:
          "Choosing the wrong memory layout wastes massive RAM or destroys cache locality: arrays eliminate pointer overhead for heaps/complete trees, while linked nodes handle dynamic arbitrary shapes.",
        howItWorks:
          "- **Array Representation**: Best when tree is complete or nearly complete (`2i+1`, `2i+2`).\n- **Linked Nodes**: Each node carries data + child pointers; handles dynamic insertions/rotations in $O(1)$ pointer rewires.\n- **FCNS (Left-Child Right-Sibling)**: Converts any $m$-ary tree into a binary tree where `left` = first child and `right` = next sibling.",
        keyDetails: [
          "**FCNS Space Guarantee**: Every $N$-node general tree fits into exact 2-pointer binary nodes (`firstChild`, `nextSibling`) without variable-length vectors.",
          "**Cache Trade-off**: Contiguous arrays stream smoothly in CPU L1 cache; scattered heap nodes incur pointer-chasing cache misses."
        ],
        workedExample: {
          title: "Encoding a 3-Way General Tree via FCNS",
          scenario: "Root `A` has three children `B`, `C`, `D`; `B` has two children `E`, `F`.",
          expectedOutcome: "In FCNS: A.firstChild=B; B.nextSibling=C, C.nextSibling=D; B.firstChild=E, E.nextSibling=F. Every node needs only 2 pointers!"
        },
        visual: {
          title: "Three Ways to Represent Trees in RAM",
          caption: "Selecting between implicit arrays, heap-linked binary nodes, and FCNS general-tree encoding.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "arr",
                title: "Implicit Array",
                subtitle: "Contiguous RAM",
                items: ["left = 2i + 1", "right = 2i + 2", "0 pointer overhead"],
                tone: "success"
              },
              {
                id: "lnk",
                title: "Linked Nodes",
                subtitle: "Dynamic Heap",
                items: ["val + left + right", "O(1) AVL rotations", "Sparse-safe"],
                tone: "accent"
              },
              {
                id: "fcns",
                title: "FCNS Encoding",
                subtitle: "General N-ary Tree",
                items: ["left = firstChild", "right = nextSibling", "Fixed 2 pointers/node"],
                tone: "warn"
              }
            ],
            links: [
              { from: "arr", to: "lnk", label: "sparse / dynamic" },
              { from: "lnk", to: "fcns", label: "arbitrary degree" }
            ]
          },
          components: [
            { label: "Implicit Array", desc: "Optimal for Complete Binary Trees, Heaps, and Segment Trees." },
            { label: "Linked Nodes", desc: "Optimal for dynamic BSTs, AVL, Red-Black, and expression ASTs." },
            { label: "FCNS Encoding", desc: "Represents arbitrary fan-out trees with fixed 2-pointer nodes." }
          ],
          walkthroughSteps: [
            "Evaluate tree density: if complete/dense, select Implicit Array to drop all pointer overhead.",
            "If tree mutates shape dynamically via rotations or arbitrary splits, choose Linked Heap Nodes.",
            "If branching factor varies wildly across nodes, use FCNS (`firstChild`, `nextSibling`) to avoid empty vector allocations."
          ]
        },
        examples: [
          {
            title: "First-Child / Next-Sibling (FCNS) Traversal in C++",
            description: "Prints all children of any general tree node using fixed binary links.",
            language: "cpp",
            code: `struct FCNSNode {
    char val;
    FCNSNode *firstChild, *nextSibling;
};

void printChildren(FCNSNode* parent) {
    for (FCNSNode* c = parent->firstChild; c != nullptr; c = c->nextSibling) {
        std::cout << c->val << " ";
    }
}`,
            output: `printChildren(A) -> B C D`
          }
        ],
        complexity: {
          space: "Array: O(2^H) worst / O(N) complete; Linked & FCNS: O(N)",
          notes: "Array wastes exponential memory on skewed trees."
        },
        prosCons: {
          advantages: ["Matches physical storage to structural constraints cleanly"],
          disadvantages: ["Array resizing costs O(N); FCNS hides direct random child indexing"],
          useCases: ["Heaps (Array)", "AVL/BST (Linked)", "File systems / DOM (FCNS)"]
        },
        examPoints: [
          "FCNS converts any general forest into a unique Binary Tree where `root->right` chains sibling trees.",
          "Array representation of a right-skewed tree of $N$ nodes requires $\\approx 2^N$ array slots!"
        ],
        relatedConceptIds: ["dsa-tree-array-rep", "dsa-tree-linked-rep", "dsa-tree-complete-binary"],
        quickRevision: [
          {
            id: "qr-tree-rep-1",
            type: "Comparison",
            question: "Why is array representation disastrous for a 20-node skewed binary tree?",
            answer: "Node at depth 19 maps to index $2^{20} - 2 \\approx 1,048,574$, wasting over 1 million empty array slots for 20 nodes.",
            explanation: "Array indexing assumes dense completeness; skew leaves exponential gaps."
          },
          {
            id: "qr-tree-rep-2",
            type: "Technical",
            question: "In FCNS representation, what do `node->left` and `node->right` represent?",
            answer: "`left` points to `firstChild` and `right` points to `nextSibling`.",
            explanation: "All siblings form a singly-linked list along `right` pointers."
          }
        ]
      },
      {
        id: "dsa-tree-array-rep",
        title: "Array Representation of Binary Trees",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Memory Representations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "The **Array Representation** stores binary tree nodes sequentially in level-order inside a contiguous 1D array, computing parent and child positions in $O(1)$ via index arithmetic.",
        whyItExists:
          "By removing `left`, `right`, and `parent` pointer fields, array representation cuts memory overhead per integer element by 3×–4× and unlocks sequential prefetching for Binary Heaps and Segment Trees.",
        howItWorks:
          "- **0-Based Indexing** (C/C++/Java arrays): Root at `0`; `left(i) = 2*i + 1`; `right(i) = 2*i + 2`; `parent(i) = (i - 1) / 2` (for `i > 0`).\n- **1-Based Indexing** (Segment Trees / classic Heaps): Root at `1`; `left(i) = 2*i`; `right(i) = 2*i + 1`; `parent(i) = i / 2`.\n- **Gap Sentinel**: Sparse non-complete trees must place `null` / `-1` sentinels in unused slots.",
        keyDetails: [
          "**1-Based Bit-Shift Trick**: `2*i` is `(i << 1)`, `2*i + 1` is `(i << 1) | 1`, and `parent` is `(i >> 1)`.",
          "**Contiguous Advantage**: Level-order traversal is literally a linear `for (i = 0; i < n; i++)` loop with zero queue allocation!"
        ],
        workedExample: {
          title: "0-Based Parent/Child Arithmetic on [50, 30, 70, 20, 40, 60]",
          scenario: "Store complete tree `[50, 30, 70, 20, 40, 60]` at indices 0..5 and locate children/parent of `30` (idx 1) and `60` (idx 5).",
          expectedOutcome: "For idx 1 (30): left = 2(1)+1 = 3 (20), right = 2(1)+2 = 4 (40), parent = (1-1)/2 = 0 (50). For idx 5 (60): parent = (5-1)/2 = 2 (70)."
        },
        visual: {
          title: "0-Based Level-Order Array Mapping",
          caption: "Contiguous slots map root(0) -> left(2i+1), right(2i+2) with zero pointers.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "50", highlight: "accent" },
              { index: "1", value: "30", highlight: "warn" },
              { index: "2", value: "70", highlight: "dim" },
              { index: "3", value: "20", highlight: "success" },
              { index: "4", value: "40", highlight: "success" },
              { index: "5", value: "60", highlight: "dim" }
            ],
            pointers: [
              { label: "parent=(i-1)/2", cellIndex: 0, color: "accent" },
              { label: "i=1", cellIndex: 1, color: "warn" },
              { label: "2i+1", cellIndex: 3, color: "success" },
              { label: "2i+2", cellIndex: 4, color: "success" }
            ]
          },
          components: [
            { label: "Index 0 (50)", desc: "Root node; parent of indices 1 and 2." },
            { label: "Index 1 (30)", desc: "Current node `i=1`; computes children at `3` and `4`." },
            { label: "Indices 3, 4 (20, 40)", desc: "Left child `2*1+1=3` and right child `2*1+2=4`." }
          ],
          walkthroughSteps: [
            "Place root `50` at index `0`, level-1 nodes `30, 70` at indices `1, 2`.",
            "From index `i = 1` (`30`), compute `left = 2*1 + 1 = 3` (`20`) and `right = 2*1 + 2 = 4` (`40`).",
            "Verify reverse parent lookup from index `5` (`60`): `(5 - 1) / 2 = 2` (`70`)."
          ]
        },
        examples: [
          {
            title: "0-Based Index Navigation Helpers in C++",
            description: "O(1) parent/child navigation over std::vector<int>.",
            language: "cpp",
            code: `int parent(int i) { return (i - 1) / 2; }
int leftChild(int i) { return 2 * i + 1; }
int rightChild(int i) { return 2 * i + 2; }

// Array: [50, 30, 70, 20, 40, 60]
// leftChild(1) = 3 (20), rightChild(1) = 4 (40), parent(5) = 2 (70)`,
            output: `parent(5) = 2 -> value 70; leftChild(1) = 3 -> value 20`
          }
        ],
        complexity: {
          timeAverage: "O(1) parent/child lookup",
          space: "O(N) for complete trees; O(2^H) worst-case for arbitrary sparse trees"
        },
        prosCons: {
          advantages: ["Zero pointer bytes", "O(1) parent navigation without storing parent field", "L1 cache friendly"],
          disadvantages: ["Severe memory waste if tree is sparse or skewed", "Dynamic subtree splice/rotation is costly"],
          useCases: ["Binary Heaps", "Segment Trees (size 4N)", "Static complete trees"]
        },
        examPoints: [
          "Always check whether the exam problem uses **0-based** (`2i+1`, `2i+2`) or **1-based** (`2i`, `2i+1`) indexing!",
          "In 1-based indexing, `parent(i) = floor(i / 2)` works cleanly without `- 1`."
        ],
        relatedConceptIds: ["dsa-tree-complete-binary", "dsa-tree-representation", "dsa-tree-heap"],
        quickRevision: [
          {
            id: "qr-tree-arr-1",
            type: "Output-Based",
            question: "In a **1-based** array tree, node `X` sits at index `13`. What are its parent index and right-child index?",
            answer: "Parent index = `6` (`13 / 2`); Right child index = `27` (`2 * 13 + 1`).",
            explanation: "1-based arithmetic uses `i/2`, `2i`, and `2i+1`."
          },
          {
            id: "qr-tree-arr-2",
            type: "Output-Based",
            question: "In a **0-based** array tree of size 10, what is the parent index of the last node at index `9`?",
            answer: "Index `4` (`(9 - 1) / 2 = 4`).",
            explanation: "Verify forward: right child of index `4` is `2*4 + 2 = 10` (absent), left child is `2*4 + 1 = 9`."
          }
        ]
      },
      {
        id: "dsa-tree-linked-rep",
        title: "Linked Representation of Binary Trees",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Memory Representations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "The **Linked Representation** allocates each tree node as an independent heap object containing a data payload and explicit memory references (`left`, `right`, and optionally `parent`) pointing to its children.",
        whyItExists:
          "Dynamic search trees (BST, AVL, Red-Black) and expression ASTs grow unpredictably and perform $O(1)$ subtree rotations—operations that cannot be performed cheaply inside a rigid contiguous array.",
        howItWorks:
          "- **Struct/Class Layout**: `{ val, left, right }` (16–24 bytes per node on 64-bit C++).\n- **O(1) Structural Rewiring**: Rotating or transplanting an entire subtree of 10,000 nodes requires changing just 2–3 pointers.\n- **Dynamic Allocation**: Only existing nodes consume RAM—a skewed 1,000-node tree uses 1,000 nodes, not $2^{1000}$ array cells.",
        keyDetails: [
          "**Pointer Overhead**: On 64-bit machines, two pointers cost 16 bytes alongside a 4-byte `int` (plus 4 bytes alignment padding = 24 bytes in C++, ~32+ bytes in Java).",
          "**Memory Deallocation**: In C/C++, deleting a tree requires a **post-order** traversal (`delete left; delete right; delete root;`) to avoid dangling pointer reads."
        ],
        workedExample: {
          title: "Pointer Rewiring for Subtree Transplant",
          scenario: "Root `50` has left child `30` (with children `20`, `40`) and right child `70`.",
          expectedOutcome: "Each node sits at an arbitrary heap address (e.g., 0x100, 0x240, 0x380). Rotating 30 up to root modifies only 3 pointers in O(1) without touching nodes 20 or 70."
        },
        visual: {
          title: "Linked Heap Nodes with Explicit Left/Right Pointers",
          caption: "Non-contiguous heap objects linked by memory addresses; missing children store NULL.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "50", x: 270, y: 38, label: "50", sub: "0x100", highlight: "accent" },
              { id: "30", x: 165, y: 112, label: "30", sub: "0x240", highlight: "warn" },
              { id: "70", x: 375, y: 112, label: "70", sub: "0x380", highlight: "success" },
              { id: "20", x: 105, y: 185, label: "20", sub: "0x410", highlight: "success" },
              { id: "40", x: 225, y: 185, label: "40", sub: "0x520", highlight: "success" }
            ],
            edges: [
              { from: "50", to: "30", label: "L" },
              { from: "50", to: "70", label: "R" },
              { from: "30", to: "20", label: "L" },
              { from: "30", to: "40", label: "R" }
            ]
          },
          components: [
            { label: "Node 50 (0x100)", desc: "Stores payload 50, left=0x240, right=0x380." },
            { label: "Node 30 (0x240)", desc: "Stores left=0x410, right=0x520." },
            { label: "Leaves (70, 20, 40)", desc: "Store NULL (nullptr) in both child slots." }
          ],
          walkthroughSteps: [
            "Allocate root `50` at heap address `0x100`; assign `left = 0x240` (`30`) and `right = 0x380` (`70`).",
            "Node `30` independently stores `left = 0x410` (`20`) and `right = 0x520` (`40`).",
            "To free the entire tree safely in C++, destroy children `20, 40, 30, 70` in post-order before freeing `50`."
          ]
        },
        examples: [
          {
            title: "Safe Post-Order Tree Destruction in C++",
            description: "Frees subtrees before deleting the parent node to prevent use-after-free.",
            language: "cpp",
            code: `struct Node {
    int val;
    Node *left, *right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}`,
            output: `Frees nodes in order: 20, 40, 30, 70, 50`
          }
        ],
        complexity: {
          timeAverage: "O(1) pointer splice/rotation",
          space: "O(N) proportional strictly to actual node count"
        },
        prosCons: {
          advantages: ["Handles arbitrary skewed/sparse shapes in O(N) RAM", "O(1) subtree rotations"],
          disadvantages: ["Extra memory per node for pointers", "Poor CPU cache spatial locality across scattered heap allocations"],
          useCases: ["BST / AVL / Red-Black trees", "Parser ASTs", "Tries"]
        },
        examPoints: [
          "Deleting a linked tree in C/C++ MUST be done in **post-order** (delete children first, then root), never pre-order.",
          "In Java, node classes hold object references (`Node left, right`), and garbage collection reclaims unreachable subtrees automatically when root references drop."
        ],
        relatedConceptIds: ["dsa-tree-representation", "dsa-tree-array-rep", "dsa-tree-postorder"],
        quickRevision: [
          {
            id: "qr-tree-lnk-1",
            type: "Technical",
            question: "Which traversal order must you use in C/C++ to `delete` every node of a linked binary tree without dereferencing freed memory?",
            answer: "**Post-order** traversal (Left -> Right -> Delete Root).",
            explanation: "Pre-order would `delete root` before reading `root->left` and `root->right`."
          },
          {
            id: "qr-tree-lnk-2",
            type: "Comparison",
            question: "Why does a skewed 50-node tree favor Linked Representation over Array Representation?",
            answer: "Linked representation allocates 50 nodes, whereas Array representation needs $\\approx 2^{50}$ indices.",
            explanation: "Linked nodes allocate strictly per existing node regardless of shape."
          }
        ]
      },
      {
        id: "dsa-tree-preorder",
        title: "Preorder Traversal (Root → Left → Right)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Tree Traversals",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Preorder Traversal** is a Depth-First Search (DFS) order that processes the **Root** first, then recursively visits the **Left** subtree, and finally visits the **Right** subtree (`N-L-R`).",
        whyItExists:
          "Processing parents before children makes Preorder ideal for **serializing/cloning** a tree (reconstruct exact structure top-down), generating **prefix (Polish) expressions**, and printing indented directory listings.",
        howItWorks:
          "- **Recursive**: `visit(root); preorder(root.left); preorder(root.right);`\n- **Iterative Stack**: Push `root`. Pop `u`, record `u.val`, push `u.right` FIRST, then push `u.left` (so LIFO pops `left` before `right`!).\n- **Morris Preorder**: Achieves $O(1)$ extra space using temporary threaded links from inorder predecessors.",
        keyDetails: [
          "**Push Right Before Left**: The #1 iterative Preorder bug is pushing `left` first—which reverses traversal to `N-R-L`!",
          "**Reconstruction Identity**: Preorder + Inorder uniquely reconstructs any binary tree with distinct values."
        ],
        workedExample: {
          title: "Preorder Trace on Expression/Numeric Tree",
          scenario: "Root `1` has left `2` (children `4`, `5`) and right `3` (right child `6`).",
          expectedOutcome: "Preorder sequence: 1, 2, 4, 5, 3, 6."
        },
        visual: {
          title: "Preorder DFS Order: 1 → 2 → 4 → 5 → 3 → 6",
          caption: "Numbered visit steps (#1..#6) process each root immediately upon entry before descending left.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "1", x: 270, y: 36, label: "1", sub: "#1", highlight: "accent" },
              { id: "2", x: 155, y: 110, label: "2", sub: "#2", highlight: "success" },
              { id: "3", x: 385, y: 110, label: "3", sub: "#5", highlight: "warn" },
              { id: "4", x: 95, y: 185, label: "4", sub: "#3", highlight: "success" },
              { id: "5", x: 215, y: 185, label: "5", sub: "#4", highlight: "success" },
              { id: "6", x: 445, y: 185, label: "6", sub: "#6", highlight: "warn" }
            ],
            edges: [
              { from: "1", to: "2", highlight: true },
              { from: "1", to: "3" },
              { from: "2", to: "4", highlight: true },
              { from: "2", to: "5" },
              { from: "3", to: "6" }
            ]
          },
          components: [
            { label: "Entry (#1: 1)", desc: "Root 1 is recorded immediately before visiting subtrees." },
            { label: "Left Subtree (#2..#4)", desc: "Visits 2 -> 4 -> 5 completely before backtracking to 1." },
            { label: "Right Subtree (#5..#6)", desc: "Visits 3 -> 6 last." }
          ],
          walkthroughSteps: [
            "Visit root `1` (#1), descend left to `2` (#2), then left leaf `4` (#3).",
            "Backtrack to `2`, visit right leaf `5` (#4), finishing the entire left subtree of `1`.",
            "Backtrack to `1`, descend right to `3` (#5), and visit its right child `6` (#6): `[1, 2, 4, 5, 3, 6]`."
          ]
        },
        examples: [
          {
            title: "Iterative Stack-Based Preorder in Java",
            description: "Pushes right child before left child so stack pops left first.",
            language: "java",
            code: `List<Integer> preorderIterative(Node root) {
    List<Integer> res = new ArrayList<>();
    if (root == null) return res;
    Deque<Node> st = new ArrayDeque<>();
    st.push(root);
    while (!st.isEmpty()) {
        Node cur = st.pop();
        res.add(cur.val);
        if (cur.right != null) st.push(cur.right);
        if (cur.left != null) st.push(cur.left);
    }
    return res;
}`,
            output: `[1, 2, 4, 5, 3, 6]`
          }
        ],
        complexity: {
          timeWorst: "O(N)",
          space: "O(H) stack (O(1) with Morris)"
        },
        prosCons: {
          advantages: ["Preserves exact tree topology when serialized with null markers", "Simple iterative stack"],
          disadvantages: ["Does not produce sorted order on BSTs"],
          useCases: ["Tree cloning & serialization", "Prefix expressions", "Directory tree printing"]
        },
        examPoints: [
          "The first element of Preorder is ALWAYS the tree **root**.",
          "Preorder + Inorder uniquely determines a binary tree; Preorder + Postorder uniquely determines a *Full* Binary Tree only (not general binary trees)."
        ],
        relatedConceptIds: ["dsa-tree-pre-post-bst", "dsa-tree-in-pre-post-build", "dsa-tree-arrow-trick-expr", "dsa-tree-inorder"],
        quickRevision: [
          {
            id: "qr-tree-pre-1",
            type: "Output-Based",
            question: "In iterative Preorder using a stack, why must `cur.right` be pushed before `cur.left`?",
            answer: "Because a Stack is LIFO—pushing `right` first ensures `left` sits on top and is popped/visited before `right`.",
            explanation: "Reversing push order visits Root-Right-Left instead of Root-Left-Right."
          },
          {
            id: "qr-tree-pre-2",
            type: "Technical",
            question: "Does Preorder + Postorder uniquely reconstruct an arbitrary binary tree?",
            answer: "No. If a node has only 1 child, Preorder + Postorder cannot distinguish whether it is a left or right child (unless the tree is Full).",
            explanation: "E.g., Root A with left child B and Root A with right child B both give Preorder `AB` and Postorder `BA`."
          }
        ]
      },
      {
        id: "dsa-tree-inorder",
        title: "Inorder Traversal (Left → Root → Right)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Tree Traversals",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Inorder Traversal** is a Depth-First Search order that recursively visits the **Left** subtree, processes the **Root**, and finally visits the **Right** subtree (`L-N-R`).",
        whyItExists:
          "On a Binary Search Tree (BST), Inorder traversal visits all keys in **strictly non-decreasing sorted order**—powering range queries, $k$-th smallest element search, and BST validation.",
        howItWorks:
          "- **Recursive**: `inorder(root.left); visit(root); inorder(root.right);`\n- **Iterative Stack**: Walk left pushing nodes onto stack while `cur != null`; pop `cur`, record `cur.val`, then advance `cur = cur.right`.\n- **Infix Expressions**: Printing an expression AST in-order reproduces infix notation (with parentheses).",
        keyDetails: [
          "**BST Sorted Property**: Inorder on a valid BST always yields sorted ascending values in $O(N)$ time.",
          "**Reverse Inorder (`R-N-L`)**: Visiting right before left yields descending order—great for $k$-th largest element."
        ],
        workedExample: {
          title: "Inorder Trace Producing Sorted BST Sequence",
          scenario: "BST rooted at `40` with left `20` (children `10`, `30`) and right `60` (left child `50`).",
          expectedOutcome: "Inorder sequence: 10, 20, 30, 40, 50, 60 (sorted ascending!)."
        },
        visual: {
          title: "Inorder DFS Order (L → Root → R): 10 → 20 → 30 → 40 → 50 → 60",
          caption: "Numbered visit steps (#1..#6) output a valid BST in ascending sorted order.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "40", x: 270, y: 36, label: "40", sub: "#4", highlight: "accent" },
              { id: "20", x: 155, y: 110, label: "20", sub: "#2", highlight: "success" },
              { id: "60", x: 385, y: 110, label: "60", sub: "#6", highlight: "warn" },
              { id: "10", x: 95, y: 185, label: "10", sub: "#1", highlight: "success" },
              { id: "30", x: 215, y: 185, label: "30", sub: "#3", highlight: "success" },
              { id: "50", x: 325, y: 185, label: "50", sub: "#5", highlight: "warn" }
            ],
            edges: [
              { from: "40", to: "20", highlight: true },
              { from: "40", to: "60" },
              { from: "20", to: "10", highlight: true },
              { from: "20", to: "30" },
              { from: "60", to: "50" }
            ]
          },
          components: [
            { label: "Leftmost (#1: 10)", desc: "Descends all the way left before recording any node." },
            { label: "Root (#4: 40)", desc: "Recorded only after left subtree {10, 20, 30} finishes." },
            { label: "Right (#5..#6: 50, 60)", desc: "Visits left child 50 of 60 before 60 itself." }
          ],
          walkthroughSteps: [
            "Push `40 -> 20 -> 10` down the left spine; hit null, pop `10` (#1).",
            "Pop `20` (#2), visit right child `30` (#3), then pop root `40` (#4).",
            "Move to `60`, push `60`, descend left to `50` (#5), and finally pop `60` (#6)."
          ]
        },
        examples: [
          {
            title: "Iterative Inorder Traversal in C++",
            description: "Simulates the left-spine descent cleanly using an explicit stack.",
            language: "cpp",
            code: `std::vector<int> inorderIterative(TreeNode* root) {
    std::vector<int> res;
    std::stack<TreeNode*> st;
    TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        res.push_back(cur->val);
        cur = cur->right;
    }
    return res;
}`,
            output: `[10, 20, 30, 40, 50, 60]`
          }
        ],
        complexity: {
          timeWorst: "O(N)",
          space: "O(H) stack (O(1) via Morris threaded traversal)"
        },
        prosCons: {
          advantages: ["Outputs BST nodes in sorted order", "Partitions tree into left/right subtrees when paired with Preorder or Postorder"],
          disadvantages: ["Inorder alone does not uniquely identify a tree's shape"],
          useCases: ["BST sorted iteration", "K-th smallest in BST", "BST validation"]
        },
        examPoints: [
          "Morris Inorder Traversal visits all nodes in $O(N)$ time and **$O(1)$ auxiliary space** by temporarily threading each inorder predecessor's right pointer back to `cur`.",
          "In an expression tree, Inorder yields the infix expression (must wrap subtrees in parentheses to preserve precedence)."
        ],
        relatedConceptIds: ["dsa-tree-in-pre-post-build", "dsa-tree-arrow-trick-expr", "dsa-tree-preorder", "dsa-tree-postorder"],
        quickRevision: [
          {
            id: "qr-tree-in-1",
            type: "Output-Based",
            question: "Given Preorder `[A, B, D, E, C]` and Inorder `[D, B, E, A, C]`, which node is the root and what is in its left subtree?",
            answer: "Root is `A` (first in Preorder). Left of `A` in Inorder is `{D, B, E}`.",
            explanation: "Inorder splits the remaining nodes into left and right subtrees around the root."
          },
          {
            id: "qr-tree-in-2",
            type: "Technical",
            question: "How does Morris Inorder achieve $O(1)$ space without a stack or recursion?",
            answer: "It finds the rightmost node of `cur->left` (inorder predecessor) and sets `pred->right = cur` as a temporary return thread, removing it on the second visit.",
            explanation: "Each edge is traversed at most 3 times, keeping time $O(N)$."
          }
        ]
      },
      {
        id: "dsa-tree-postorder",
        title: "Postorder Traversal (Left → Right → Root)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Tree Traversals",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Postorder Traversal** is a Depth-First Search order that visits the **Left** subtree, then the **Right** subtree, and processes the **Root** last (`L-R-N`).",
        whyItExists:
          "Bottom-up tree computations—such as calculating subtree sizes, tree height, deleting nodes in C/C++, evaluating postfix (RPN) expression trees, and tree DP—require children's results before processing the parent.",
        howItWorks:
          "- **Recursive**: `postorder(root.left); postorder(root.right); visit(root);`\n- **Iterative Trick (Reverse Preorder)**: Run modified Preorder (`N-R-L` by pushing `left` before `right`) and reverse the resulting output list to obtain `L-R-N`!\n- **Single-Stack Iterative**: Track `lastVisited` pointer to avoid popping a parent before its right child finishes.",
        keyDetails: [
          "**Root Is Always Last**: The final element of a Postorder sequence is ALWAYS the tree root.",
          "**Postfix Evaluation**: Postorder over an arithmetic AST outputs Reverse Polish Notation, evaluable with a single stack and no parentheses."
        ],
        workedExample: {
          title: "Postorder Evaluation of Arithmetic AST",
          scenario: "Root `+` has left `3` and right `*`; `*` has left `4` and right `5` (representing `3 + 4 * 5`).",
          expectedOutcome: "Postorder sequence: 3, 4, 5, *, +. Stack evaluation yields 4 * 5 = 20, then 3 + 20 = 23."
        },
        visual: {
          title: "Postorder DFS Order (L → R → Root): 3 → 4 → 5 → * → +",
          caption: "Numbered visit steps (#1..#5) evaluate leaves and child subtrees before applying parent operators.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "+", x: 270, y: 36, label: "+", sub: "#5 (23)", highlight: "accent" },
              { id: "3", x: 165, y: 110, label: "3", sub: "#1", highlight: "success" },
              { id: "*", x: 375, y: 110, label: "*", sub: "#4 (20)", highlight: "warn" },
              { id: "4", x: 315, y: 185, label: "4", sub: "#2", highlight: "success" },
              { id: "5", x: 435, y: 185, label: "5", sub: "#3", highlight: "success" }
            ],
            edges: [
              { from: "+", to: "3" },
              { from: "+", to: "*" },
              { from: "*", to: "4", highlight: true },
              { from: "*", to: "5", highlight: true }
            ]
          },
          components: [
            { label: "Leaf 3 (#1)", desc: "Left operand of `+` visited first." },
            { label: "Subtree * (#2..#4)", desc: "Visits 4 (#2), 5 (#3), then operator * (#4) = 20." },
            { label: "Root + (#5)", desc: "Root operator runs last on 3 and 20 -> 23." }
          ],
          walkthroughSteps: [
            "Descend left from `+` to leaf `3` (#1).",
            "Descend right to `*`, then visit children `4` (#2) and `5` (#3) before evaluating `*` (#4 = 20).",
            "Finally evaluate root `+` (#5): `3 + 20 = 23`."
          ]
        },
        examples: [
          {
            title: "Iterative Postorder via Single Stack + lastVisited in C++",
            description: "Avoids reversing output by tracking whether the right child has already returned.",
            language: "cpp",
            code: `std::vector<int> postorderIterative(TreeNode* root) {
    std::vector<int> res;
    std::stack<TreeNode*> st;
    TreeNode *cur = root, *last = nullptr;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        TreeNode* top = st.top();
        if (top->right && top->right != last) {
            cur = top->right;
        } else {
            res.push_back(top->val);
            last = top;
            st.pop();
        }
    }
    return res;
}`,
            output: `For numeric nodes [1..6]: [4, 5, 2, 6, 3, 1]`
          }
        ],
        complexity: {
          timeWorst: "O(N)",
          space: "O(H)"
        },
        prosCons: {
          advantages: ["Natural dependency order for bottom-up DP, deletion, and expression evaluation"],
          disadvantages: ["Single-stack iterative version is trickier than Preorder/Inorder"],
          useCases: ["C++ tree destructor", "Height/Diameter/Subtree-sum DP", "RPN Postfix generation"]
        },
        examPoints: [
          "Postorder = reverse of (`Root -> Right -> Left` preorder). This 2-stack/reverse identity is heavily tested.",
          "Postorder + Inorder uniquely reconstructs any binary tree because Postorder reveals the root at the **end** of each segment."
        ],
        relatedConceptIds: ["dsa-tree-pre-post-bst", "dsa-tree-in-pre-post-build", "dsa-tree-arrow-trick-expr", "dsa-tree-preorder"],
        quickRevision: [
          {
            id: "qr-tree-post-1",
            type: "Output-Based",
            question: "Which traversal order prints the root of a binary tree as the very last element?",
            answer: "**Postorder** (`Left -> Right -> Root`).",
            explanation: "Both subtrees finish completely before the root is processed."
          },
          {
            id: "qr-tree-post-2",
            type: "Conceptual",
            question: "Why can you evaluate a Postorder expression tree without parentheses?",
            answer: "Each binary operator immediately follows its two operands in Reverse Polish Notation (RPN), so precedence is baked into position.",
            explanation: "A stack pops the top two operands whenever an operator token arrives."
          }
        ]
      },
      {
        id: "dsa-tree-level-order",
        title: "Level-Order Traversal (Breadth-First Search on Trees)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Tree Traversals",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Level-Order Traversal** visits tree nodes breadth-first, layer by layer from depth `0` (root) downward, processing all nodes left-to-right at depth $d$ before moving to depth $d + 1$ using a **FIFO Queue**.",
        whyItExists:
          "Problems needing minimum depth, level averages, right/left side views, zigzag traversal, or completeness verification must inspect levels synchronously rather than diving down a single branch.",
        howItWorks:
          "- **Queue Initialization**: Push `root` into a FIFO queue.\n- **Level-Batch Loop**: Capture `sz = q.size()` at the start of each level; pop exactly `sz` nodes, recording their values and enqueueing non-null `left` then `right` children.\n- **Termination**: Stops when the queue empties.",
        keyDetails: [
          "**Level Grouping (`sz = q.size()`)**: Freezing queue size per iteration separates levels cleanly without sentinel `null` markers.",
          "**Peak Queue Memory**: Unlike DFS ($O(H)$ space), BFS peak queue space equals maximum tree width—up to $N/2 = \\Theta(N)$ on a balanced/perfect bottom level!"
        ],
        workedExample: {
          title: "Level-by-Level Queue Trace",
          scenario: "Root `10` -> `{20, 30}`; `20` -> `{40, 50}`; `30` -> `{60}`.",
          expectedOutcome: "Level 0: [10]; Level 1: [20, 30]; Level 2: [40, 50, 60]. Flat order: 10, 20, 30, 40, 50, 60."
        },
        visual: {
          title: "Level-Order BFS Using a FIFO Queue",
          caption: "Queue snapshots show how freezing sz = q.size() isolates Levels 0, 1, and 2.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Init (Level 0)",
                statusNote: "sz=1; pop 10, push 20, 30",
                cells: [
                  { label: "Out: [10]", highlight: "accent" },
                  { label: "Queue: [20, 30]", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Level 1",
                statusNote: "sz=2; pop 20, 30; push children",
                cells: [
                  { label: "Out: [20, 30]", highlight: "accent" },
                  { label: "Queue: [40, 50, 60]", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Level 2 (Done)",
                statusNote: "sz=3; pop 40, 50, 60",
                cells: [
                  { label: "Out: [40, 50, 60]", highlight: "success" },
                  { label: "Queue: []", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Queue Snapshot", desc: "Always holds the frontier of the upcoming level." },
            { label: "Level Batch (sz)", desc: "Inner loop runs `sz` times so levels do not mix." }
          ],
          walkthroughSteps: [
            "Enqueue root `10`; `sz = 1` pops `10` (Level 0) and enqueues `20, 30`.",
            "Freeze `sz = 2`: pop `20` (enqueue `40, 50`) and `30` (enqueue `60`) to complete Level 1.",
            "Freeze `sz = 3`: pop `40, 50, 60` (all leaves), emptying the queue."
          ]
        },
        examples: [
          {
            title: "Level-Order Traversal Grouped by Level in Java",
            description: "Standard BFS template using ArrayDeque.",
            language: "java",
            code: `List<List<Integer>> levelOrder(Node root) {
    List<List<Integer>> levels = new ArrayList<>();
    if (root == null) return levels;
    Queue<Node> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int sz = q.size();
        List<Integer> row = new ArrayList<>(sz);
        for (int i = 0; i < sz; i++) {
            Node cur = q.poll();
            row.add(cur.val);
            if (cur.left != null) q.offer(cur.left);
            if (cur.right != null) q.offer(cur.right);
        }
        levels.add(row);
    }
    return levels;
}`,
            output: `[[10], [20, 30], [40, 50, 60]]`
          }
        ],
        complexity: {
          timeWorst: "O(N)",
          space: "O(W) = O(N) worst-case queue width on balanced trees"
        },
        prosCons: {
          advantages: ["Finds shallowest leaf/target immediately", "No recursion stack overflow risk"],
          disadvantages: ["Uses O(N) memory on wide balanced trees vs O(log N) for DFS"],
          useCases: ["Minimum depth of tree", "Right-side view", "Serializing complete trees"]
        },
        examPoints: [
          "BFS uses $O(N)$ space on a **perfect** tree (width = $N/2$) and $O(1)$ space on a **skewed** tree—exact opposite of DFS ($O(\\log N)$ vs $O(N)$)!",
          "Because trees have no cycles, level-order traversal on a tree does NOT need a `visited` set."
        ],
        relatedConceptIds: ["dsa-tree-arrow-trick-expr", "dsa-tree-preorder", "dsa-tree-complete-binary", "dsa-graph-bfs"],
        quickRevision: [
          {
            id: "qr-tree-lvl-1",
            type: "Comparison",
            question: "On a 1,023-node Perfect Binary Tree, which uses less extra memory: Recursive DFS or Queue-based Level-Order BFS?",
            answer: "Recursive DFS uses $O(\\log N) = 10$ stack frames; BFS queue holds up to $512$ nodes ($O(N)$).",
            explanation: "Balanced tree width grows exponentially ($N/2$) while height grows logarithmically."
          },
          {
            id: "qr-tree-lvl-2",
            type: "Technical",
            question: "Why does `int sz = q.size()` inside the outer `while` loop isolate individual tree levels?",
            answer: "At the boundary before processing level $d$, the queue contains ONLY nodes of level $d$; newly pushed children belong to level $d + 1$ and sit behind those `sz` elements.",
            explanation: "Capturing `sz` prevents reading newly appended level $d+1$ nodes during level $d$'s loop."
          }
        ]
      },
      {
        id: "dsa-tree-bst",
        title: "Binary Search Tree (BST) & Ordering Invariant",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Binary Search Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Binary Search Tree (BST)** is a binary tree obeying the global **ordering invariant**: for every node $x$, **all** keys in $x$'s left subtree are strictly smaller than $x.\\text{key}$, and **all** keys in $x$'s right subtree are strictly larger than $x.\\text{key}$.",
        whyItExists:
          "Sorted arrays support $O(\\log N)$ search yet suffer $O(N)$ insertion/deletion; linked lists support fast splice yet suffer $O(N)$ search. A BST bridges both—supporting dynamic ordered search, min/max, predecessor/successor, and range queries in $O(H)$.",
        howItWorks:
          "- **Global Subtree Rule**: Every descendant in `left` must be `< root->val` and every descendant in `right` must be `> root->val` (not just immediate children!).\n- **Inorder Sorted Output**: An Inorder traversal (`L-N-R`) always emits keys in sorted ascending order.\n- **Duplicate Convention**: Standard BSTs reject duplicates or store a `count` field (or route `<=` consistently left).",
        keyDetails: [
          "**Global vs Local Check**: Checking only `left.val < root.val < right.val` is wrong—for instance, `root=50, left=30, left.right=60` fails because `60 > 50`.",
          "**Height Sensitivity**: Average random-insert BST height is $O(\\log N)$, yet sorted insertions yield skewed height $O(N)$."
        ],
        workedExample: {
          title: "Valid BST Key Partitioning Around Root 50",
          scenario: "Root `50` has left subtree `{30, 20, 40}` and right subtree `{70, 60, 80}`.",
          expectedOutcome: "max(left) = 40 < 50 < 60 = min(right). Every subtree obeys the invariant, and Inorder yields [20, 30, 40, 50, 60, 70, 80]."
        },
        visual: {
          title: "BST Global Ordering Invariant: All Left < 50 < All Right",
          caption: "Every key inside the left subtree is bounded in (-∞, 50) and every key inside the right subtree in (50, +∞).",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "50", x: 270, y: 36, label: "50", sub: "(-∞, +∞)", highlight: "accent" },
              { id: "30", x: 155, y: 110, label: "30", sub: "< 50", highlight: "success" },
              { id: "70", x: 385, y: 110, label: "70", sub: "> 50", highlight: "warn" },
              { id: "20", x: 95, y: 185, label: "20", sub: "< 30", highlight: "success" },
              { id: "40", x: 215, y: 185, label: "40", sub: "(30, 50)", highlight: "success" },
              { id: "60", x: 325, y: 185, label: "60", sub: "(50, 70)", highlight: "warn" },
              { id: "80", x: 445, y: 185, label: "80", sub: "> 70", highlight: "warn" }
            ],
            edges: [
              { from: "50", to: "30" },
              { from: "50", to: "70" },
              { from: "30", to: "20" },
              { from: "30", to: "40" },
              { from: "70", to: "60" },
              { from: "70", to: "80" }
            ]
          },
          components: [
            { label: "Root 50", desc: "Strict pivot separating {20, 30, 40} and {60, 70, 80}." },
            { label: "Node 40", desc: "Greater than 30 yet MUST stay less than ancestor 50." }
          ],
          walkthroughSteps: [
            "Check left subtree `{20, 30, 40}`: all values are strictly `< 50`.",
            "Check right subtree `{60, 70, 80}`: all values are strictly `> 50`.",
            "Check inner node bounds: `40` lies inside `(30, 50)` and `60` lies inside `(50, 70)`."
          ]
        },
        examples: [
          {
            title: "Finding Minimum, Maximum & Inorder Successor in C++",
            description: "Minimum is leftmost node; successor of a node with a right child is min(right).",
            language: "cpp",
            code: `TreeNode* bstMin(TreeNode* root) {
    while (root && root->left) root = root->left;
    return root;
}

TreeNode* bstSuccessor(TreeNode* root, TreeNode* target) {
    if (target->right) return bstMin(target->right);
    TreeNode* succ = nullptr;
    while (root) {
        if (target->val < root->val) { succ = root; root = root->left; }
        else if (target->val > root->val) root = root->right;
        else break;
    }
    return succ;
}`,
            output: `bstMin(50) -> 20; bstSuccessor(50, 40) -> 50`
          }
        ],
        complexity: {
          timeAverage: "O(log N) for balanced BST",
          timeWorst: "O(N) when skewed",
          space: "O(N) storage, O(H) recursive stack"
        },
        prosCons: {
          advantages: ["Dynamic sorted order", "Supports rank/successor/range queries cleanly"],
          disadvantages: ["No self-balancing guarantee in vanilla BST"],
          useCases: ["In-memory ordered symbol tables", "Database range filters", "Base for AVL & Red-Black trees"]
        },
        examPoints: [
          "The BST property is a **global** ancestor bound (`min < val < max`), never just an immediate parent-child comparison.",
          "Inorder traversal of any valid BST visits keys in sorted ascending order."
        ],
        relatedConceptIds: ["dsa-tree-bst-insert", "dsa-tree-bst-search", "dsa-tree-bst-delete", "dsa-tree-bst-validate"],
        quickRevision: [
          {
            id: "qr-tree-bst-1",
            type: "Conceptual",
            question: "Which single traversal of a Binary Search Tree yields its keys in ascending sorted order?",
            answer: "**Inorder traversal** (`Left -> Root -> Right`).",
            explanation: "Every left key is smaller than the root and every right key is larger."
          },
          {
            id: "qr-tree-bst-2",
            type: "Technical",
            question: "How do you locate the **inorder predecessor** of a BST node `x` that has a non-null left subtree?",
            answer: "Step once into `x.left`, then follow `right` pointers as far as possible (maximum of the left subtree).",
            explanation: "That rightmost key in `x.left` is the largest key strictly smaller than `x`."
          }
        ]
      },
      {
        id: "dsa-tree-bst-insert",
        title: "BST Insertion",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Binary Search Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**BST Insertion** walks down from the root comparing the new key `k` against each visited node (`left` if `k < node.val`, `right` if `k > node.val`) until reaching a `null` child slot, where `k` is attached as a brand-new **leaf**.",
        whyItExists:
          "Unlike sorted arrays that must shift up to $N$ elements on every insert, a BST inserts a new key in $O(H)$ pointer comparisons without moving any existing node.",
        howItWorks:
          "- **Base Case**: If `node == null`, return `new Node(k)`.\n- **Recursive Descent**: If `k < node.val`, set `node.left = insert(node.left, k)`; else if `k > node.val`, set `node.right = insert(node.right, k)`.\n- **Iterative Pointer**: Keep `parent` trailing `cur` until `cur == null`, then wire `parent.left` or `parent.right` in $O(1)$ space.",
        keyDetails: [
          "**Always Inserts at a Leaf**: Vanilla BST insertion never restructures interior nodes; every newly inserted key enters as a leaf.",
          "**Insertion Order Determines Shape**: Inserting `[50, 30, 70]` builds a balanced tree, whereas `[30, 50, 70]` builds a right-skewed chain."
        ],
        workedExample: {
          title: "Inserting Key 45 into BST",
          scenario: "BST has root `50`, left `30` (children `20`, `40`), right `70`. Insert `45`.",
          expectedOutcome: "Compare 45 < 50 (go left -> 30); 45 > 30 (go right -> 40); 45 > 40 (right is null). Attach 45 as right child of 40."
        },
        visual: {
          title: "Inserting 45: Path 50 → 30 → 40 → Attach Right Leaf 45",
          caption: "BST insertion traces a single root-to-null path in O(H) time and attaches the new node as a leaf.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "50", x: 270, y: 34, label: "50", sub: "45 < 50", highlight: "accent" },
              { id: "30", x: 165, y: 95, label: "30", sub: "45 > 30", highlight: "accent" },
              { id: "70", x: 385, y: 95, label: "70" },
              { id: "20", x: 100, y: 158, label: "20" },
              { id: "40", x: 230, y: 158, label: "40", sub: "45 > 40", highlight: "warn" },
              { id: "45", x: 285, y: 208, label: "45", sub: "new leaf", highlight: "success" }
            ],
            edges: [
              { from: "50", to: "30", highlight: true },
              { from: "50", to: "70" },
              { from: "30", to: "20" },
              { from: "30", to: "40", highlight: true },
              { from: "40", to: "45", label: "new", dashed: true, highlight: true }
            ]
          },
          components: [
            { label: "Path (50 -> 30 -> 40)", desc: "Three O(1) key comparisons prune half the tree at each step." },
            { label: "Leaf 45", desc: "Attached at 40->right without disturbing existing nodes." }
          ],
          walkthroughSteps: [
            "Compare `45 < 50`: discard right subtree (`70`) and descend to `30`.",
            "Compare `45 > 30`: descend right to `40`; compare `45 > 40`: `40->right` is `null`.",
            "Allocate node `45` and link `40->right = 45`."
          ]
        },
        examples: [
          {
            title: "Iterative O(1)-Space BST Insertion in Java",
            description: "Avoids recursion stack overhead using parent tracking.",
            language: "java",
            code: `Node insert(Node root, int key) {
    Node node = new Node(key);
    if (root == null) return node;
    Node cur = root, parent = null;
    while (cur != null) {
        parent = cur;
        if (key < cur.val) cur = cur.left;
        else if (key > cur.val) cur = cur.right;
        else return root; // ignore duplicate
    }
    if (key < parent.val) parent.left = node;
    else parent.right = node;
    return root;
}`,
            output: `Attaches 45 as right child of 40`
          }
        ],
        complexity: {
          timeAverage: "O(log N)",
          timeWorst: "O(N) on skewed tree",
          space: "O(1) iterative / O(H) recursive"
        },
        prosCons: {
          advantages: ["Zero array shifting", "O(1) auxiliary memory iteratively"],
          disadvantages: ["Adversarial sorted input creates skewed O(N) insertion chains"],
          useCases: ["Dynamic symbol tables", "Building unbalanced reference BSTs"]
        },
        examPoints: [
          "Every new key inserted into a standard BST becomes a **leaf node**.",
          "Inserting $N$ sorted keys one by one into an empty unbalanced BST takes $\\Theta(N^2)$ total time ($1 + 2 + \\dots + (N-1)$)."
        ],
        relatedConceptIds: ["dsa-tree-bst", "dsa-tree-bst-search", "dsa-tree-avl"],
        quickRevision: [
          {
            id: "qr-tree-ins-1",
            type: "Technical",
            question: "What is the total time complexity to insert $N$ elements that arrive in strictly sorted order into an initially empty unbalanced BST?",
            answer: "$O(N^2)$ total time ($\\sum_{k=0}^{N-1} k = N(N-1)/2$).",
            explanation: "The $k$-th insertion walks down a skewed chain of length $k$."
          },
          {
            id: "qr-tree-ins-2",
            type: "Conceptual",
            question: "Does permuting the insertion order `[20, 30, 50]` vs `[50, 30, 20]` change the final shape of an unbalanced BST?",
            answer: "Yes! `[20, 30, 50]` forms a right-skewed chain, whereas `[50, 30, 20]` forms a left-skewed chain, and `[30, 20, 50]` is balanced.",
            explanation: "BST shape depends heavily on insertion order unless self-balancing rotations are applied."
          }
        ]
      },
      {
        id: "dsa-tree-bst-search",
        title: "BST Search",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Binary Search Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**BST Search** locates a target key `k` by repeatedly comparing `k` with the current node's key—returning on a match, descending **left** if `k < node.val`, or descending **right** if `k > node.val`—discarding an entire subtree at every step.",
        whyItExists:
          "Mimicking binary search over dynamic pointer trees delivers $O(\\log N)$ lookup on balanced trees while keeping dynamic insertions and deletions fast.",
        howItWorks:
          "- **Comparison Loop**: While `cur != null`: if `cur.val == k`, return `cur`; else `cur = (k < cur.val) ? cur.left : cur.right`.\n- **Miss Termination**: Reaches `null` along the exact leaf slot where `k` *would* have lived.\n- **Search Path Property**: Every key visited forms a strictly narrowing interval `[low, high]` around `k`.",
        keyDetails: [
          "**Valid Search Path Rule (Classic Exam Question)**: Any sequence of keys inspected when searching for `k` cannot jump back outside an ancestor bound (e.g., searching `363` cannot visit `925 -> 202 -> 911 -> 240 -> 912` because `912 > 911` after descending left of `911`!).",
          "**Tail-Recursive Optimization**: Iterative `while` loop runs in strict $O(1)$ space."
        ],
        workedExample: {
          title: "Searching for 60 vs Missing Key 35",
          scenario: "BST rooted at `50` with `30 -> {20, 40}` and `70 -> {60, 80}`.",
          expectedOutcome: "Search(60): 50 -> R:70 -> L:60 (Found in 3 probes). Search(35): 50 -> L:30 -> R:40 -> L:NULL (Not found in 3 probes)."
        },
        visual: {
          title: "BST Search Path for Key 60 (Prunes Left Subtree Immediately)",
          caption: "Comparing 60 > 50 discards {20, 30, 40}; comparing 60 < 70 discards {80}.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "50", x: 270, y: 36, label: "50", sub: "60 > 50", highlight: "accent" },
              { id: "30", x: 155, y: 110, label: "30", sub: "pruned", highlight: "pruned" },
              { id: "70", x: 385, y: 110, label: "70", sub: "60 < 70", highlight: "warn" },
              { id: "20", x: 95, y: 185, label: "20", highlight: "pruned" },
              { id: "40", x: 215, y: 185, label: "40", highlight: "pruned" },
              { id: "60", x: 325, y: 185, label: "60", sub: "FOUND", highlight: "success" },
              { id: "80", x: 445, y: 185, label: "80", highlight: "pruned" }
            ],
            edges: [
              { from: "50", to: "30", dashed: true },
              { from: "50", to: "70", highlight: true },
              { from: "30", to: "20", dashed: true },
              { from: "30", to: "40", dashed: true },
              { from: "70", to: "60", highlight: true },
              { from: "70", to: "80", dashed: true }
            ]
          },
          components: [
            { label: "Active Path (50 -> 70 -> 60)", desc: "Only 3 nodes touched out of 7." },
            { label: "Pruned Nodes (20,30,40,80)", desc: "Eliminated without visiting." }
          ],
          walkthroughSteps: [
            "Start at root `50`: `60 > 50`, so prune the entire left subtree `{20, 30, 40}` and move right to `70`.",
            "At `70`: `60 < 70`, so prune `{80}` and move left to `60`.",
            "At `60`: exact match `60 == 60` -> return node `60`."
          ]
        },
        examples: [
          {
            title: "Iterative O(1)-Space BST Search in C++",
            description: "Avoids recursion call frames cleanly.",
            language: "cpp",
            code: `TreeNode* searchBST(TreeNode* root, int target) {
    while (root && root->val != target) {
        root = (target < root->val) ? root->left : root->right;
    }
    return root;
}`,
            output: `searchBST(50, 60) -> Node(60); searchBST(50, 35) -> nullptr`
          }
        ],
        complexity: {
          timeBest: "O(1) if target is root",
          timeAverage: "O(log N)",
          timeWorst: "O(N) on skewed BST",
          space: "O(1) iterative"
        },
        prosCons: {
          advantages: ["O(1) space iterative search", "Prunes an entire subtree on every comparison"],
          disadvantages: ["Worst-case O(N) comparisons if tree is unbalanced"],
          useCases: ["Ordered dictionary lookups", "Floor/Ceil value queries"]
        },
        examPoints: [
          "GATE/Exam Favorite: Given a sequence of nodes examined while searching for key $k$, verify that every left turn sets an **upper bound** and every right turn sets a **lower bound** that no later node violates!",
          "Iterative BST search runs in $O(1)$ space; recursive search uses $O(H)$ stack space."
        ],
        relatedConceptIds: ["dsa-tree-bst", "dsa-tree-bst-insert", "dsa-tree-bst-delete"],
        quickRevision: [
          {
            id: "qr-tree-srch-1",
            type: "Output-Based",
            question: "Could `[10, 90, 20, 85, 30, 50]` be a valid BST probe sequence when searching for `50`?",
            answer: "Yes! Right of 10 (>10), Left of 90 (<90), Right of 20 (>20), Left of 85 (<85), Right of 30 (>30) -> 50.",
            explanation: "All bounds tighten monotonically: `(10, 90) -> (20, 85) -> (30, 85)` and `50` lies inside."
          },
          {
            id: "qr-tree-srch-2",
            type: "Output-Based",
            question: "Could `[10, 90, 20, 95, 50]` be a valid BST probe sequence when searching for `50`?",
            answer: "No! After turning left at `90` (because `50 < 90`), every future node must be `< 90`, so `95` is impossible.",
            explanation: "Turning left at `90` sets upper bound `< 90` for the entire remaining subtree."
          }
        ]
      },
      {
        id: "dsa-tree-bst-delete",
        title: "BST Deletion (0, 1, and 2 Children Cases)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Binary Search Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**BST Deletion** removes a target node `x` while preserving the global BST ordering invariant by handling **3 structural cases**: `0` children (leaf), `1` child (bypass splice), and `2` children (replace with **inorder successor** or **inorder predecessor**).",
        whyItExists:
          "Unlike insertion, deleting an interior node with two children leaves two detached subtrees that cannot both occupy a single parent slot—requiring a lawful replacement key from one subtree boundary.",
        howItWorks:
          "- **Case 1 (Leaf, 0 children)**: Simply return `null` (unlink and free).\n- **Case 2 (1 child)**: Replace `x` directly with its sole non-null child (`x.left` or `x.right`).\n- **Case 3 (2 children)**: Find `succ = min(x.right)` (inorder successor—guaranteed to have **no left child**!), copy `succ.val` into `x.val` (or rewire pointers), and recursively delete `succ` from `x.right` (which reduces to Case 1 or Case 2!).",
        keyDetails: [
          "**Successor Has At Most 1 Child**: Because `succ` is the leftmost node in `x.right`, `succ.left` is ALWAYS `null`—so deleting `succ` never triggers Case 3 again!",
          "**Symmetry**: Replacing with **Inorder Predecessor** (`max(x.left)`) is equally valid; alternating predecessor/successor avoids systematic height skew over long delete workloads."
        ],
        workedExample: {
          title: "Deleting Root 50 (2-Child Case) via Inorder Successor 60",
          scenario: "BST rooted at `50` with left `{30, 20, 40}` and right `{70, 60, 80}` (where `60` has right child `65`). Delete `50`.",
          expectedOutcome: "Inorder successor of 50 is min(right) = 60. Replace 50 with 60, then delete 60 (1-child case: splice 65 in place of 60). Inorder remains sorted: [20, 30, 40, 60, 65, 70, 80]."
        },
        visual: {
          title: "Deleting Node 50 (2 Children) via Inorder Successor 60",
          caption: "Copy min(right) = 60 into root 50, then splice 60's right child 65 up into 60's slot.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "60", x: 270, y: 34, label: "60 (was 50)", sub: "replaced", highlight: "success" },
              { id: "30", x: 155, y: 98, label: "30" },
              { id: "70", x: 385, y: 98, label: "70", highlight: "warn" },
              { id: "20", x: 95, y: 162, label: "20" },
              { id: "40", x: 215, y: 162, label: "40" },
              { id: "65", x: 325, y: 162, label: "65 (moved)", sub: "was 60->R", highlight: "accent" },
              { id: "80", x: 445, y: 162, label: "80" }
            ],
            edges: [
              { from: "60", to: "30" },
              { from: "60", to: "70", highlight: true },
              { from: "30", to: "20" },
              { from: "30", to: "40" },
              { from: "70", to: "65", highlight: true },
              { from: "70", to: "80" }
            ]
          },
          components: [
            { label: "New Root 60", desc: "Smallest key > 50 moves up, preserving < 60 and > 60." },
            { label: "Spliced 65", desc: "Old node 60 had left=null, so its sole right child 65 slides up cleanly." }
          ],
          walkthroughSteps: [
            "Target `50` has 2 children; descend into `50->right` (`70`) and go all the way left to find successor `60`.",
            "Overwrite `50`'s value with `60` (notice `40 < 60 < 65`, preserving global BST order).",
            "Delete duplicate `60` from `70->left`: since `60->left == null`, `70->left` adopts `65` directly."
          ]
        },
        examples: [
          {
            title: "Complete Recursive BST Deletion in Java",
            description: "Handles 0, 1, and 2 children cleanly using min(right).",
            language: "java",
            code: `Node deleteNode(Node root, int key) {
    if (root == null) return null;
    if (key < root.val) root.left = deleteNode(root.left, key);
    else if (key > root.val) root.right = deleteNode(root.right, key);
    else {
        if (root.left == null) return root.right;   // 0 or 1 right child
        if (root.right == null) return root.left;   // 1 left child
        Node succ = root.right;
        while (succ.left != null) succ = succ.left;
        root.val = succ.val;
        root.right = deleteNode(root.right, succ.val);
    }
    return root;
}`,
            output: `Root becomes 60; 70.left becomes 65; Inorder: [20, 30, 40, 60, 65, 70, 80]`
          }
        ],
        complexity: {
          timeAverage: "O(log N)",
          timeWorst: "O(N) on skewed tree",
          space: "O(H) recursion stack"
        },
        prosCons: {
          advantages: ["Preserves BST invariant in a single root-to-successor pass"],
          disadvantages: ["Repeatedly using only successor can slowly unbalance a vanilla BST (asymmetric deletion bias)"],
          useCases: ["Dynamic ordered sets", "Event-scheduler removal", "AVL/RB deletion base"]
        },
        examPoints: [
          "BST deletion is **non-commutative** in shape: deleting `A` then `B` (or choosing predecessor vs successor) can yield two different valid BST shapes.",
          "The inorder successor of a 2-child node ALWAYS has `left == null`, ensuring deletion never recurses into Case 3 twice."
        ],
        relatedConceptIds: ["dsa-tree-bst", "dsa-tree-bst-insert", "dsa-tree-avl"],
        quickRevision: [
          {
            id: "qr-tree-del-1",
            type: "Conceptual",
            question: "In the 2-child BST deletion case, why can the inorder successor NEVER have two children?",
            answer: "Because the inorder successor is the *leftmost* node in `target.right`, so its `left` pointer is guaranteed to be `null`.",
            explanation: "If it had a left child, that child would be smaller and thus the true successor."
          },
          {
            id: "qr-tree-del-2",
            type: "Output-Based",
            question: "If you delete root `50` from `[30, 50, 70]` using the **inorder predecessor** instead of successor, what becomes the new root?",
            answer: "`30` (the maximum key in the left subtree).",
            explanation: "Both inorder predecessor (`30`) and inorder successor (`70`) are valid replacements."
          }
        ]
      },
      {
        id: "dsa-tree-bst-validate",
        title: "Validating a Binary Search Tree",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Binary Search Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**BST Validation** determines whether a binary tree satisfies the strict global BST invariant (`minBound < node.val < maxBound` at every node), catching subtle deep-subtree violations that pass local parent-child checks.",
        whyItExists:
          "Checking only `left.val < root.val < right.val` is one of the most common interview bugs—it falsely accepts trees where a grandchild in the left subtree exceeds the root.",
        howItWorks:
          "- **Method 1 (Min/Max Interval Propagation)**: Pass `(minVal, maxVal)` down from root (`-INF, +INF`); going left narrows `maxVal = root.val`; going right narrows `minVal = root.val`. Use `long`/`Long` to prevent `INT_MIN`/`INT_MAX` overflow bugs!\n- **Method 2 (Inorder Monotonicity)**: Run Inorder DFS tracking `prev` node; if `cur.val <= prev.val`, return `false` immediately.",
        keyDetails: [
          "**32-Bit Edge Case Trap**: Using `Integer.MIN_VALUE` and `Integer.MAX_VALUE` as sentinels fails if a valid node actually holds `-2147483648` or `2147483647`! Use `long` (`Long.MIN_VALUE`) or nullable `TreeNode* minNode, maxNode` pointers.",
          "**Strict Inequality**: Standard BSTs forbid duplicates (`node.val <= min || node.val >= max` -> invalid)."
        ],
        workedExample: {
          title: "Catching a Deep Subtree Violation (Node 55 under Left Child 30)",
          scenario: "Root `50` -> left `30`, right `70`; `30` has right child `55`.",
          expectedOutcome: "Local check passes (`30 < 50`, `55 > 30`), yet interval check at `55` requires `(30, 50)` -> `55 >= 50` FAILS!"
        },
        visual: {
          title: "Interval Bounds Catch Deep Violation: 55 ∉ (30, 50)",
          caption: "Propagating (min, max) bounds catches node 55 even though 55 > 30 locally.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "50", x: 270, y: 36, label: "50", sub: "(-∞, +∞)", highlight: "accent" },
              { id: "30", x: 155, y: 110, label: "30", sub: "(-∞, 50)", highlight: "warn" },
              { id: "70", x: 385, y: 110, label: "70", sub: "(50, +∞)", highlight: "success" },
              { id: "20", x: 95, y: 185, label: "20", sub: "(-∞, 30)", highlight: "success" },
              { id: "55", x: 215, y: 185, label: "55 !", sub: "need (30,50)", highlight: "pruned" }
            ],
            edges: [
              { from: "50", to: "30", highlight: true },
              { from: "50", to: "70" },
              { from: "30", to: "20" },
              { from: "30", to: "55", label: "FAIL", dashed: true, highlight: true }
            ]
          },
          components: [
            { label: "Node 30 (-∞, 50)", desc: "Descending left from 50 caps upper bound at 50." },
            { label: "Node 55 (FAIL)", desc: "Descending right from 30 sets lower bound 30, giving (30, 50); 55 violates < 50." }
          ],
          walkthroughSteps: [
            "Start at root `50` with range `(-∞, +∞)` -> valid.",
            "Descend left to `30` with narrowed range `(-∞, 50)` -> valid.",
            "Descend right to `55` with range `(30, 50)`: `55 >= 50` fails validation immediately."
          ]
        },
        examples: [
          {
            title: "Overflow-Safe BST Validation with Node Bounds in C++",
            description: "Passes minNode/maxNode pointers so INT_MIN and INT_MAX work cleanly.",
            language: "cpp",
            code: `bool validate(TreeNode* node, TreeNode* minNode, TreeNode* maxNode) {
    if (!node) return true;
    if (minNode && node->val <= minNode->val) return false;
    if (maxNode && node->val >= maxNode->val) return false;
    return validate(node->left, minNode, node)
        && validate(node->right, node, maxNode);
}

bool isValidBST(TreeNode* root) {
    return validate(root, nullptr, nullptr);
}`,
            output: `isValidBST(badRoot50) -> false (caught at 55)`
          }
        ],
        complexity: {
          timeWorst: "O(N)",
          space: "O(H)"
        },
        prosCons: {
          advantages: ["Node-pointer bounds avoid integer overflow completely", "O(N) single pass"],
          disadvantages: ["Naive local-check implementation passes basic tests and fails deep violations"],
          useCases: ["LeetCode 98", "Deserialized index integrity verification"]
        },
        examPoints: [
          "Two valid $O(N)$ strategies: (1) top-down `(min, max)` bounds, or (2) inorder traversal checking `prev < cur` strictly.",
          "Never use `INT_MIN`/`INT_MAX` bounds directly on 32-bit `int`—either promote to `long long` or pass `TreeNode*` boundary pointers."
        ],
        relatedConceptIds: ["dsa-tree-bst", "dsa-tree-inorder", "dsa-tree-lca"],
        quickRevision: [
          {
            id: "qr-tree-val-1",
            type: "Output-Based",
            question: "What does a naive check `root->left->val < root->val < root->right->val` return for root `10`, left `5`, right `15`, and `5->right = 12`?",
            answer: "It falsely returns `true`, even though `12 > 10` is inside `10`'s left subtree!",
            explanation: "Local parent-child comparison misses ancestor upper/lower constraints."
          },
          {
            id: "qr-tree-val-2",
            type: "Technical",
            question: "If a single-node BST holds `val = 2147483647` (`INT_MAX`), why might `validate(root, INT_MIN, INT_MAX)` fail?",
            answer: "Strict check `node->val >= max` triggers `2147483647 >= INT_MAX` -> `false`!",
            explanation: "Use 64-bit `long` sentinels or nullable `TreeNode*` boundary pointers instead."
          }
        ]
      },
      {
        id: "dsa-tree-lca",
        title: "Lowest Common Ancestor (LCA) in Binary Trees & BSTs",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Binary Search Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "The **Lowest Common Ancestor (LCA)** of two nodes $p$ and $q$ in a rooted tree is the **deepest** node $w$ that has both $p$ and $q$ as descendants (allowing a node to be a descendant of itself).",
        whyItExists:
          "Distance between any two tree nodes reduces directly to $\\text{depth}(p) + \\text{depth}(q) - 2 \\cdot \\text{depth}(\\text{LCA}(p, q))$, powering tree path queries, phylogenetic analysis, and version-control merge bases.",
        howItWorks:
          "- **General Binary Tree ($O(N)$ Post-Order)**: If `root == null || root == p || root == q`, return `root`. Recurse `L = lca(left)`, `R = lca(right)`. If BOTH `L` and `R` are non-null, `root` is the split point (LCA)! Otherwise propagate whichever side is non-null.\n- **BST Optimization ($O(H)$ Time, $O(1)$ Space)**: While `cur != null`: if both `p, q < cur.val`, go left; if both `p, q > cur.val`, go right; the very first node where `p` and `q` split (or one equals `cur`) is the LCA!",
        keyDetails: [
          "**Self-Ancestry Rule**: If $p$ is already an ancestor of $q$, then $\\text{LCA}(p, q) = p$.",
          "**Binary Lifting ($O(\\log N)$ per Query)**: For static trees with $Q$ queries, precompute `up[v][k]` ($2^k$-th ancestor) in $O(N \\log N)$ to answer each LCA query in $O(\\log N)$."
        ],
        workedExample: {
          title: "LCA(20, 40) vs LCA(20, 60) in a BST",
          scenario: "BST rooted at `50` -> `{30, 70}`; `30` -> `{20, 40}`; `70` -> `{60, 80}`.",
          expectedOutcome: "For (20, 40): both < 50 -> move to 30; 20 < 30 < 40 splits -> LCA = 30. For (20, 60): 20 < 50 < 60 splits immediately at root -> LCA = 50."
        },
        visual: {
          title: "Lowest Common Ancestor Split Point: LCA(20, 40) = 30",
          caption: "Node 30 is the deepest node reachable upward from both 20 and 40 (50 is also common, yet shallower).",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "50", x: 270, y: 36, label: "50", sub: "common (d=0)" },
              { id: "30", x: 155, y: 110, label: "30", sub: "LCA (d=1)", highlight: "success" },
              { id: "70", x: 385, y: 110, label: "70" },
              { id: "20", x: 95, y: 185, label: "20", sub: "p", highlight: "accent" },
              { id: "40", x: 215, y: 185, label: "40", sub: "q", highlight: "accent" },
              { id: "60", x: 325, y: 185, label: "60" },
              { id: "80", x: 445, y: 185, label: "80" }
            ],
            edges: [
              { from: "50", to: "30" },
              { from: "50", to: "70" },
              { from: "30", to: "20", highlight: true },
              { from: "30", to: "40", highlight: true },
              { from: "70", to: "60" },
              { from: "70", to: "80" }
            ]
          },
          components: [
            { label: "Target Nodes (p=20, q=40)", desc: "Found in left and right subtrees of 30." },
            { label: "LCA Node 30", desc: "Deepest common ancestor where paths to 20 and 40 diverge." }
          ],
          walkthroughSteps: [
            "BST method starts at `50`: both `20` and `40` are `< 50`, so step left to `30`.",
            "At `30`: `20 < 30` and `40 > 30` diverge onto opposite subtrees.",
            "Return `30` as the Lowest Common Ancestor; path distance `20 <-> 40` is `(2-1)+(2-1) = 2` edges."
          ]
        },
        examples: [
          {
            title: "General Binary Tree LCA & BST LCA in C++",
            description: "O(N) general post-order vs O(H)/O(1)-space BST split.",
            language: "cpp",
            code: `// General Binary Tree: O(N) time, O(H) space
TreeNode* lcaBinaryTree(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    TreeNode* L = lcaBinaryTree(root->left, p, q);
    TreeNode* R = lcaBinaryTree(root->right, p, q);
    if (L && R) return root;
    return L ? L : R;
}

// BST Optimized: O(H) time, O(1) space
TreeNode* lcaBST(TreeNode* root, int p, int q) {
    while (root) {
        if (p < root->val && q < root->val) root = root->left;
        else if (p > root->val && q > root->val) root = root->right;
        else return root;
    }
    return nullptr;
}`,
            output: `lcaBST(50, 20, 40) -> 30`
          }
        ],
        complexity: {
          timeAverage: "BST: O(log N); General Tree: O(N); Binary Lifting: O(log N) after O(N log N) prep",
          space: "BST iterative: O(1); General Tree: O(H)"
        },
        prosCons: {
          advantages: ["O(1) space iterative solution on BSTs", "Turns tree path queries into simple depth subtraction"],
          disadvantages: ["General recursive LCA assumes both p and q exist in the tree"],
          useCases: ["Tree node distance queries", "Git common merge ancestor", "Network routing trees"]
        },
        examPoints: [
          "General Binary Tree LCA takes $\\Theta(N)$ time, whereas BST LCA takes only $O(H)$ time and $O(1)$ space.",
          "Distance between $u$ and $v$ in a weighted or unweighted tree = $\\text{dist}(u) + \\text{dist}(v) - 2 \\cdot \\text{dist}(\\text{LCA}(u, v))$."
        ],
        relatedConceptIds: ["dsa-tree-bst", "dsa-tree-root-parent-child", "dsa-tree-bst-validate"],
        quickRevision: [
          {
            id: "qr-tree-lca-1",
            type: "Technical",
            question: "What is $\\text{LCA}(30, 20)$ if `20` is a direct child of `30`?",
            answer: "`30` itself (by definition, a node is an ancestor of itself).",
            explanation: "Once recursion hits `30`, it immediately returns `30` without needing to search below."
          },
          {
            id: "qr-tree-lca-2",
            type: "Comparison",
            question: "Why can BST LCA run in $O(H)$ time and $O(1)$ space while general Binary Tree LCA needs $O(N)$ time?",
            answer: "Key ordering tells us deterministically whether both targets sit left, both sit right, or split at the current node—eliminating the need to explore both subtrees.",
            explanation: "General trees lack key ordering, forcing post-order inspection of up to all $N$ nodes."
          }
        ]
      },
      {
        id: "dsa-tree-avl",
        title: "AVL Tree (Adelson-Velsky & Landis Self-Balancing BST)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Self-Balancing Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **AVL Tree** is a self-balancing Binary Search Tree in which every node stores its height and strictly maintains a **Balance Factor** $\\text{BF}(u) = h(u.\\text{left}) - h(u.\\text{right}) \\in \\{-1, 0, +1\\}$ after every insertion and deletion.",
        whyItExists:
          "Standard BSTs collapse to $O(N)$ height on sorted input streams. AVL was the first dynamically balanced tree (1962), guaranteeing strict $O(\\log N)$ worst-case search, insertion, and deletion.",
        howItWorks:
          "- **Height Augmentation**: Every node caches `height` so `BF(u) = h(u.left) - h(u.right)` computes in $O(1)$.\n- **Bottom-Up Rebalancing**: After BST insert/delete, walk back up the ancestor path updating heights.\n- **Rotation Trigger**: The first ancestor whose `|BF| == 2` is rebalanced via one of 4 rotations (`LL`, `RR`, `LR`, `RL`).",
        keyDetails: [
          "**Insertion vs Deletion Rotations**: AVL **insertion** needs at most **1** single or double rotation (fixing the lowest unbalanced ancestor fixes every ancestor above it!). AVL **deletion** may require up to $O(\\log N)$ rotations all the way up to the root.",
          "**Fibonacci Height Bound**: Minimum nodes of height $h$ satisfy $N(h) = F_{h+3} - 1$, proving $h < 1.44 \\log_2(N + 2)$."
        ],
        workedExample: {
          title: "Tracking Balance Factors on Valid 5-Node AVL Tree",
          scenario: "Nodes `{30, 20, 40, 10}` form an AVL tree: `30` -> `{20, 40}`, and `20` -> `{10}`.",
          expectedOutcome: "Heights: h(10)=0, h(40)=0, h(20)=1 (BF=+1), h(30)=2 (BF = 1 - 0 = +1). All BF in {-1, 0, +1}. Inserting `5` makes BF(20)=+2, triggering a rotation!"
        },
        visual: {
          title: "AVL Tree with Cached Heights & Balance Factors",
          caption: "Every node stores height h; BF(u) = h(L) - h(R) remains strictly within {-1, 0, +1}.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "30", x: 270, y: 36, label: "30", sub: "h=2, BF=+1", highlight: "accent" },
              { id: "20", x: 165, y: 110, label: "20", sub: "h=1, BF=+1", highlight: "warn" },
              { id: "40", x: 375, y: 110, label: "40", sub: "h=0, BF=0", highlight: "success" },
              { id: "10", x: 105, y: 185, label: "10", sub: "h=0, BF=0", highlight: "success" }
            ],
            edges: [
              { from: "30", to: "20", highlight: true },
              { from: "30", to: "40" },
              { from: "20", to: "10", highlight: true }
            ]
          },
          components: [
            { label: "Node 30 (h=2, BF=+1)", desc: "Left h=1 minus right h=0 gives BF=+1 (valid)." },
            { label: "Node 20 (h=1, BF=+1)", desc: "Left h=0 minus null h=-1 gives BF=+1 (valid)." },
            { label: "Leaves (10, 40)", desc: "Height 0 and BF 0." }
          ],
          walkthroughSteps: [
            "Compute bottom-up heights: leaves `10` and `40` have `h = 0`, `null` has `h = -1`.",
            "At `20`: `BF = h(10) - h(null) = 0 - (-1) = +1` (safe).",
            "At `30`: `BF = h(20) - h(40) = 1 - 0 = +1` (safe); inserting `5` under `10` would push `BF(20)` to `+2`."
          ]
        },
        examples: [
          {
            title: "AVL Node Height & Balance Factor Helpers in C++",
            description: "O(1) height/balance accessors handling nullptr cleanly.",
            language: "cpp",
            code: `struct AVLNode {
    int key, height;
    AVLNode *left, *right;
    AVLNode(int k) : key(k), height(0), left(nullptr), right(nullptr) {}
};

int h(AVLNode* n) { return n ? n->height : -1; }
int getBF(AVLNode* n) { return n ? h(n->left) - h(n->right) : 0; }
void updateHeight(AVLNode* n) {
    if (n) n->height = 1 + std::max(h(n->left), h(n->right));
}`,
            output: `getBF(node30) = +1, height = 2`
          }
        ],
        complexity: {
          timeBest: "O(1) lookup at root",
          timeAverage: "O(log N) search, insert, delete",
          timeWorst: "O(log N) guaranteed",
          space: "O(N)"
        },
        prosCons: {
          advantages: ["Stricter balance (~1.44 log2 N) than Red-Black (~2 log2 N) -> faster lookups"],
          disadvantages: ["More rotations on frequent inserts/deletes than Red-Black trees", "Must store height/BF"],
          useCases: ["Read-heavy in-memory indexes", "Lookup tables with infrequent updates"]
        },
        examPoints: [
          "Minimum number of nodes in an AVL tree of height $h$ (edge-based): $N(0)=1, N(1)=2, N(2)=4, N(3)=7, N(h) = 1 + N(h-1) + N(h-2)$.",
          "AVL insertion requires at most **2 single rotations** (i.e., 1 double rotation) at ONE ancestor; AVL deletion may rotate at up to $O(\\log N)$ ancestors."
        ],
        relatedConceptIds: ["dsa-tree-avl-rotations", "dsa-tree-balanced-binary", "dsa-tree-red-black"],
        quickRevision: [
          {
            id: "qr-tree-avl-1",
            type: "Technical",
            question: "What is the minimum number of nodes required to build an AVL tree of edge-based height `h = 4`?",
            answer: "12 nodes ($N(0)=1, N(1)=2, N(2)=4, N(3)=7, N(4)=1+7+4=12$).",
            explanation: "Recurrence $N(h) = 1 + N(h-1) + N(h-2)$ counts the sparsest valid AVL tree."
          },
          {
            id: "qr-tree-avl-2",
            type: "Comparison",
            question: "Why does AVL insertion stop rebalancing after fixing the FIRST unbalanced ancestor, while deletion may continue upward?",
            answer: "After an insertion rotation, the rotated subtree returns to its **exact pre-insertion height**, so upper ancestors' balance factors remain unchanged; deletion can shrink subtree height by 1, propagating imbalance upward.",
            explanation: "Shrinking a subtree can push an ancestor's BF from $\\pm 1$ to $\\pm 2$."
          }
        ]
      },
      {
        id: "dsa-tree-avl-rotations",
        title: "AVL Rotations (LL, RR, LR & RL Cases)",
        difficulty: "Advanced",
        estimatedReadMins: 7,
        subtopic: "Self-Balancing Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**AVL Rotations** are $O(1)$ local pointer rewirings (**Right Rotate**, **Left Rotate**, and their **Left-Right / Right-Left** double combinations) that reduce subtree height while strictly preserving Inorder BST sequence.",
        whyItExists:
          "When an insert or delete pushes a node's Balance Factor to `+2` or `-2`, rotations restore $|\\text{BF}| \\le 1$ in constant pointer operations without rebuilding the tree.",
        howItWorks:
          "- **LL Imbalance (`BF > +1` and key in `left->left`)**: Perform **1 Right Rotation** on the unbalanced node `z`.\n- **RR Imbalance (`BF < -1` and key in `right->right`)**: Perform **1 Left Rotation** on `z`.\n- **LR Imbalance (`BF > +1` and key in `left->right`)**: **Left Rotate** `z->left`, then **Right Rotate** `z`.\n- **RL Imbalance (`BF < -1` and key in `right->left`)**: **Right Rotate** `z->right`, then **Left Rotate** `z`.",
        keyDetails: [
          "**Inorder Preservation**: Every rotation keeps `Inorder(before) == Inorder(after)`—only vertical parent-child hierarchy shifts!",
          "**Double Rotation Insight**: LR and RL first straighten a zig-zag (`<` or `>`) into a straight spine (`/` or `\\`), then apply the matching single rotation."
        ],
        workedExample: {
          title: "LR Double Rotation After Inserting 20 into [30, 10]",
          scenario: "Insert `30`, then `10` (left of 30), then `20` (right of 10). Node `30` now has BF = +2 (`LR` zig-zag: 30 -> L:10 -> R:20).",
          expectedOutcome: "Step 1: Left-Rotate(10) produces straight LL spine `30 -> L:20 -> L:10`. Step 2: Right-Rotate(30) yields balanced root `20` with left `10` and right `30` (all BF = 0)."
        },
        visual: {
          title: "BEFORE Rotation: Unbalanced LR Zig-Zag (30 → 10 → 20, BF(30) = +2)",
          caption: "Inserting 20 right of 10 violates AVL balance at root 30 (h_L=1, h_R=-1 => BF = +2).",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "30", x: 300, y: 36, label: "30", sub: "BF=+2 !", highlight: "pruned" },
              { id: "10", x: 185, y: 110, label: "10", sub: "BF=-1", highlight: "warn" },
              { id: "20", x: 260, y: 185, label: "20", sub: "inserted", highlight: "accent" }
            ],
            edges: [
              { from: "30", to: "10", label: "L", highlight: true },
              { from: "10", to: "20", label: "R", highlight: true }
            ]
          },
          components: [
            { label: "Node 30 (BF=+2)", desc: "Left height 1 minus empty right height -1 = +2 imbalance." },
            { label: "Zig-Zag (10 -> R:20)", desc: "Heavy child 10 leans right, requiring LR double rotation." }
          ],
          walkthroughSteps: [
            "Before rotation: `30` has `BF = +2` and left child `10` has `BF = -1` (opposite signs => LR case).",
            "Step 1 (Left-Rotate around `10`): `20` rises above `10`, straightening the spine into `30 -> L:20 -> L:10`.",
            "Step 2 (Right-Rotate around `30`): `20` rises to become root with `10` left and `30` right (see After diagram below)."
          ]
        },
        extraVisuals: [
          {
            title: "AFTER LR Double Rotation: Balanced AVL Tree (Root 20, All BF = 0)",
            caption: "Left-Rotate(10) followed by Right-Rotate(30) restores perfect balance while keeping Inorder [10, 20, 30].",
            spec: {
              kind: "tree",
              viewBoxWidth: 540,
              viewBoxHeight: 205,
              nodes: [
                { id: "20", x: 270, y: 42, label: "20", sub: "BF=0", highlight: "success" },
                { id: "10", x: 165, y: 135, label: "10", sub: "BF=0", highlight: "success" },
                { id: "30", x: 375, y: 135, label: "30", sub: "BF=0", highlight: "success" }
              ],
              edges: [
                { from: "20", to: "10", label: "L", highlight: true },
                { from: "20", to: "30", label: "R", highlight: true }
              ]
            },
            components: [
              { label: "New Root 20", desc: "Middle key promotes to parent of 10 and 30." },
              { label: "Balanced Leaves (10, 30)", desc: "Height dropped from 2 to 1; all BF = 0." }
            ],
            walkthroughSteps: [
              "State progression: `[30(L:10(R:20))]` --LeftRot(10)--> `[30(L:20(L:10))]` --RightRot(30)--> `[20(L:10, R:30)]`.",
              "Verify BST Inorder: Before `[10, 20, 30]` == After `[10, 20, 30]`.",
              "Verify AVL heights: `h(20)=1`, `BF(20)=0`, `BF(10)=0`, `BF(30)=0`."
            ]
          }
        ],
        examples: [
          {
            title: "Right & Left Rotation Primitives + LR Rebalance in C++",
            description: "Updates heights bottom-up (x then y) after pointer rotation.",
            language: "cpp",
            code: `AVLNode* rightRotate(AVLNode* y) {
    AVLNode* x = y->left;
    AVLNode* T2 = x->right;
    x->right = y;
    y->left = T2;
    updateHeight(y);
    updateHeight(x);
    return x;
}

AVLNode* leftRotate(AVLNode* x) {
    AVLNode* y = x->right;
    AVLNode* T2 = y->left;
    y->left = x;
    x->right = T2;
    updateHeight(x);
    updateHeight(y);
    return y;
}

// LR Case on node z:
// z->left = leftRotate(z->left);
// return rightRotate(z);`,
            output: `LR on [30, 10, 20] -> root 20 with children 10, 30`
          }
        ],
        complexity: {
          timeWorst: "O(1) per single or double rotation; O(log N) total insert/delete",
          space: "O(1) auxiliary pointers"
        },
        prosCons: {
          advantages: ["Restores strict height balance in O(1) pointer updates"],
          disadvantages: ["Must update old root height BEFORE new root height (ordering bug is common)"],
          useCases: ["AVL insertion & deletion", "Treaps / Splay tree rotations"]
        },
        examPoints: [
          "Always update the *demoted* child's height (`y` in `rightRotate`) BEFORE updating the *promoted* root's height (`x`).",
          "Double rotations (LR, RL) perform two single rotations—bringing the **grandchild** up to become the new subtree root."
        ],
        relatedConceptIds: ["dsa-tree-avl", "dsa-tree-red-black", "dsa-tree-bst-insert"],
        quickRevision: [
          {
            id: "qr-tree-rot-1",
            type: "Output-Based",
            question: "After inserting `10, 20, 30` sequentially into an empty AVL tree, which rotation fires and what is the resulting root?",
            answer: "**RR Single Left Rotation** around `10`, making `20` the root (`10` left, `30` right).",
            explanation: "Path `10 -> R:20 -> R:30` gives `BF(10) = -2` and `BF(20) = -1` (same-sign RR case)."
          },
          {
            id: "qr-tree-rot-2",
            type: "Technical",
            question: "In `rightRotate(y)` where `x = y->left` and `T2 = x->right`, where does subtree `T2` attach afterward?",
            answer: "`y->left = T2` (every key in `T2` satisfies `x < T2 < y`, so it moves to the left of `y`).",
            explanation: "Rotating preserves Inorder `[x.left, x, T2, y, y.right]`."
          }
        ]
      },
      {
        id: "dsa-tree-red-black",
        title: "Red-Black Tree",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "Self-Balancing Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Red-Black Tree** is a self-balancing BST storing **1 color bit** (`RED` or `BLACK`) per node and enforcing five invariants—most notably **no two adjacent red nodes** and **identical black-height** across every root-to-NIL path.",
        whyItExists:
          "AVL trees enforce rigid height differences (`<= 1`), triggering frequent rotations during write-heavy workloads. Red-Black trees relax balance to `height <= 2 * log2(N + 1)`, guaranteeing **at most 2 rotations on insert** and **at most 3 rotations on delete**, making them the standard choice for C++ `std::map` and Java `TreeMap`.",
        howItWorks:
          "The **5 Red-Black Properties**:\n1. Every node is either `RED` or `BLACK`.\n2. The **Root** is always `BLACK`.\n3. Every `NIL` leaf sentinel is `BLACK`.\n4. **Red Rule**: If a node is `RED`, both its children must be `BLACK` (no Red-Red edge).\n5. **Black-Height Rule**: Every simple path from any node $x$ to a descendant `NIL` leaf has the exact same number of `BLACK` nodes ($bh(x)$).",
        keyDetails: [
          "**$2 \\log_2(N+1)$ Height Bound**: Because no path can have consecutive Reds, the longest root-to-leaf path (alternating B-R-B-R) is at most $2\\times$ the shortest all-Black path, keeping height $O(\\log N)$.",
          "**Insert Fixup**: New nodes are always inserted `RED` (so Black-Height never breaks immediately); Red-Red conflicts are fixed via **recoloring** (if uncle is RED) or **1–2 rotations** (if uncle is BLACK)."
        ],
        workedExample: {
          title: "Verifying Black-Height on a 5-Node Red-Black Tree",
          scenario: "Root `20(B)` has left `10(B)` and right `30(B)`; `30(B)` has children `25(R)` and `35(R)`.",
          expectedOutcome: "Root 20 is BLACK; no RED node has a RED child; every path to NIL passes through exact Black-Height = 2 black nodes (excluding NIL, or 3 including NIL)."
        },
        visual: {
          title: "Red-Black Tree Invariants (Uniform Black-Height = 2)",
          caption: "Root 20(B) -> 10(B), 30(B) -> 25(R), 35(R): zero Red-Red adjacency and equal black count on every path.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "20", x: 270, y: 36, label: "20 (B)", sub: "bh=2", highlight: "accent" },
              { id: "10", x: 155, y: 110, label: "10 (B)", sub: "bh=1", highlight: "accent" },
              { id: "30", x: 385, y: 110, label: "30 (B)", sub: "bh=1", highlight: "accent" },
              { id: "25", x: 320, y: 185, label: "25 (R)", sub: "valid child", highlight: "pruned" },
              { id: "35", x: 450, y: 185, label: "35 (R)", sub: "valid child", highlight: "pruned" }
            ],
            edges: [
              { from: "20", to: "10" },
              { from: "20", to: "30" },
              { from: "30", to: "25", highlight: true },
              { from: "30", to: "35", highlight: true }
            ]
          },
          components: [
            { label: "Black Nodes (20, 10, 30)", desc: "Every path to NIL counts exactly 2 non-NIL Black nodes." },
            { label: "Red Leaves (25, 35)", desc: "Parent 30 is Black, obeying the No-Red-Red rule." }
          ],
          walkthroughSteps: [
            "Confirm Root `20` is `BLACK`.",
            "Confirm Red nodes `25(R)` and `35(R)` have Black parent `30(B)` and Black NIL children.",
            "Count Black nodes to NIL: `20->10->NIL` (2B) == `20->30->25->NIL` (2B) == `20->30->35->NIL` (2B)."
          ]
        },
        comparisonTable: {
          title: "AVL Tree vs Red-Black Tree",
          headers: ["Dimension", "AVL Tree", "Red-Black Tree"],
          rows: [
            ["Max Height", "1.44 log2(N+2) (stricter)", "2 log2(N+1) (slightly taller)"],
            ["Search Speed", "Slightly faster (shallower)", "O(log N), tiny extra depth"],
            ["Insert / Delete Rotations", "Insert <= 2; Delete up to O(log N)", "Insert <= 2; Delete <= 3 (O(1) rotations!)"],
            ["Real-World Adoption", "Read-heavy lookup indexes", "C++ std::map/set, Java TreeMap, Linux CFS"]
          ]
        },
        examples: [
          {
            title: "Standard Library Red-Black Trees in C++ & Java",
            description: "std::map and TreeMap guarantee O(log N) ordered operations via Red-Black trees.",
            language: "cpp",
            code: `#include <map>
// std::map uses a Red-Black Tree internally
std::map<int, std::string> rb;
rb[20] = "root";
rb[10] = "left";
rb[30] = "right"; // O(log N) balanced insert`,
            output: `Ordered iteration: 10->left, 20->root, 30->right`
          }
        ],
        complexity: {
          timeWorst: "O(log N) search, insert, delete; O(1) amortized/worst-case rotations",
          space: "O(N) + 1 bit color per node"
        },
        prosCons: {
          advantages: ["O(1) worst-case rotations (<= 2 on insert, <= 3 on delete)", "Fast write-heavy performance"],
          disadvantages: ["Complex deletion fixup cases", "Slightly taller than AVL for pure-read workloads"],
          useCases: ["C++ std::map / std::set", "Java TreeMap / HashMap bucket trees (>= 8 collisions)", "Linux Completely Fair Scheduler (CFS)"]
        },
        examPoints: [
          "Java 8+ `HashMap` converts linked collision buckets into **Red-Black Trees** once a bucket exceeds 8 nodes (`TREEIFY_THRESHOLD = 8`).",
          "Maximum height of a Red-Black tree with $N$ internal nodes is $2\\log_2(N + 1)$."
        ],
        relatedConceptIds: ["dsa-tree-avl", "dsa-tree-avl-rotations", "dsa-prog-collections-stl"],
        quickRevision: [
          {
            id: "qr-tree-rb-1",
            type: "Conceptual",
            question: "Why are newly inserted nodes in a Red-Black tree always colored `RED` initially?",
            answer: "Coloring a new node `RED` preserves the **Black-Height** invariant everywhere immediately, only potentially causing a local Red-Red violation fixable via recoloring or <= 2 rotations.",
            explanation: "Inserting `BLACK` would instantly violate the global Black-Height rule on that path."
          },
          {
            id: "qr-tree-rb-2",
            type: "Comparison",
            question: "Why do C++ `std::map` and Java `TreeMap` use Red-Black trees instead of AVL trees?",
            answer: "Red-Black trees bound deletion rebalancing to **at most 3 rotations**, whereas AVL deletion can trigger $O(\\log N)$ rotations up to the root.",
            explanation: "Faster updates make Red-Black superior for general-purpose read/write containers."
          }
        ]
      },
      {
        id: "dsa-tree-heap",
        title: "Binary Heap & Priority Queue Architecture",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Heaps & Priority Queues",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Binary Heap** is a **Complete Binary Tree** (stored compactly as a contiguous array) that satisfies the **Heap-Order Property**: every parent's key dominates its children's keys (`<=` in Min-Heap, `>=` in Max-Heap).",
        whyItExists:
          "BSTs maintain *full* sorted order at $O(\\log N)$ overhead per query; Priority Queues only ever ask for the single *extreme* element (min or max), which a Heap exposes at index `0` in **$O(1)$** with zero pointer memory!",
        howItWorks:
          "- **Structural Invariant**: Must always be a Complete Binary Tree (`0..N-1` contiguous).\n- **Heap-Order Invariant**: Only vertical parent-child ordering is enforced—siblings have NO ordering constraint between them!\n- **Core Mutations**: `push` appends at index `N` and **sifts up** ($O(\\log N)$); `pop` swaps root `0` with `N-1`, shrinks size, and **sifts down** ($O(\\log N)$).",
        keyDetails: [
          "**Partial Order Only**: Searching for an arbitrary key `k` in a heap still takes $O(N)$—heaps are NOT BSTs!",
          "**Cache Efficiency**: Zero pointers + contiguous array makes heaps much faster in practice than pointer-based balanced trees for priority queues."
        ],
        workedExample: {
          title: "Min-Heap Push(5) Sift-Up Trace",
          scenario: "Min-Heap `[10, 20, 15, 30]` receives `push(5)` at index 4.",
          expectedOutcome: "Append 5 at idx 4 (parent idx 1 = 20). 5 < 20 -> swap -> [10, 5, 15, 30, 20]. Parent of idx 1 is idx 0 (10). 5 < 10 -> swap -> [5, 10, 15, 30, 20]."
        },
        visual: {
          title: "Binary Heap Dual View: Complete Tree Stored in Contiguous Array",
          caption: "Root occupies index 0 for O(1) peek(); left/right links are pure arithmetic (2i+1, 2i+2).",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "5", highlight: "success" },
              { index: "1", value: "10", highlight: "accent" },
              { index: "2", value: "15", highlight: "dim" },
              { index: "3", value: "30", highlight: "dim" },
              { index: "4", value: "20", highlight: "warn" }
            ],
            pointers: [
              { label: "top/min", cellIndex: 0, color: "success" },
              { label: "sifted from", cellIndex: 4, color: "warn" }
            ]
          },
          components: [
            { label: "Index 0 (5)", desc: "Always holds global extremum for O(1) peek()." },
            { label: "Array Indices 1..4", desc: "Complete tree layout with zero null gaps or pointers." }
          ],
          walkthroughSteps: [
            "Append `5` at array end `idx = 4` (maintaining Complete Binary Tree shape).",
            "Compare `5` with `parent(4) = 1` (`20`): `5 < 20`, swap `5` up to index `1`.",
            "Compare `5` with `parent(1) = 0` (`10`): `5 < 10`, swap `5` to root index `0`."
          ]
        },
        examples: [
          {
            title: "Priority Queue Usage in C++ and Java",
            description: "Note: C++ priority_queue is Max-Heap by default; Java PriorityQueue is Min-Heap by default.",
            language: "cpp",
            code: `#include <queue>
// Max-Heap (default in C++)
std::priority_queue<int> maxPQ;
// Min-Heap in C++
std::priority_queue<int, std::vector<int>, std::greater<int>> minPQ;
minPQ.push(10); minPQ.push(20); minPQ.push(5);
// minPQ.top() == 5`,
            output: `minPQ.top() -> 5`
          }
        ],
        complexity: {
          timeBest: "O(1) peek(); O(1) average push",
          timeAverage: "O(log N) push / pop; O(N) buildHeap",
          timeWorst: "O(log N) push / pop; O(N) arbitrary search",
          space: "O(N) contiguous array"
        },
        prosCons: {
          advantages: ["O(1) extremum peek", "O(N) bottom-up build", "Zero pointer overhead"],
          disadvantages: ["O(N) search for arbitrary keys", "Standard heap lacks O(log N) arbitrary delete without index map"],
          useCases: ["Dijkstra & Prim algorithms", "Top-K streaming", "OS Task Schedulers", "Heap Sort"]
        },
        examPoints: [
          "**Language Default Trap**: C++ `std::priority_queue<int>` is a **MAX-Heap**, whereas Java `PriorityQueue<Integer>` and Python `heapq` are **MIN-Heaps**!",
          "Any sorted array in ascending order is already a valid Min-Heap, and any sorted array in descending order is already a valid Max-Heap."
        ],
        relatedConceptIds: ["dsa-tree-min-heap", "dsa-tree-max-heap", "dsa-tree-heapify", "dsa-tree-heap-sort"],
        quickRevision: [
          {
            id: "qr-tree-heap-1",
            type: "Comparison",
            question: "How does C++ `std::priority_queue<int>` differ by default from Java `PriorityQueue<Integer>`?",
            answer: "C++ defaults to a **Max-Heap** (largest on top); Java defaults to a **Min-Heap** (smallest on top).",
            explanation: "In C++, pass `std::greater<int>` for a Min-Heap; in Java, pass `Comparator.reverseOrder()` for a Max-Heap."
          },
          {
            id: "qr-tree-heap-2",
            type: "Technical",
            question: "Where can the **largest** element reside inside a Min-Heap of $N$ distinct elements?",
            answer: "At **any leaf** node (indices $\\lfloor N/2 \\rfloor$ to $N - 1$), because it cannot be an ancestor of any smaller element without violating Min-Heap order—Wait: no child can be smaller, so a larger element has no children, meaning it MUST be a leaf!",
            explanation: "Finding the max inside a Min-Heap therefore requires scanning all $\\lceil N/2 \\rceil$ leaves in $\\Theta(N)$ time."
          }
        ]
      },
      {
        id: "dsa-tree-min-heap",
        title: "Min-Heap",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Heaps & Priority Queues",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Min-Heap** is a complete binary tree where every parent key is **less than or equal to** its children's keys ($A[\\text{parent}(i)] \\le A[i]$), guaranteeing the global minimum sits at `A[0]`.",
        whyItExists:
          "Greedy graph algorithms (Dijkstra, Prim), Huffman coding, event-driven simulators, and Top-$K$ *largest* stream filters all repeatedly extract the minimum element in $O(\\log N)$.",
        howItWorks:
          "- **Extract-Min**: Save `A[0]`, move last element `A[n-1]` to `A[0]`, decrement size, and **sift down** by swapping with the **smaller** of the two children until `A[i] <= min(left, right)`.\n- **Decrease-Key**: Lower `A[i]` and **sift up** toward `0` while `A[i] < A[parent(i)]`.",
        keyDetails: [
          "**Top-K Largest Elements Trick**: Maintain a **Min-Heap of size $K$**! Whenever a new element exceeds `minHeap.peek()`, pop the smallest and push the new one—total time $O(N \\log K)$.",
          "**Duplicate Keys Allowed**: Parent `<=` child handles duplicate priorities cleanly."
        ],
        workedExample: {
          title: "Extract-Min on [10, 15, 20, 40, 30]",
          scenario: "Pop minimum `10` from Min-Heap `[10, 15, 20, 40, 30]`.",
          expectedOutcome: "Move last element 30 to root: [30, 15, 20, 40]. Smaller child of 30 is 15 (idx 1) -> swap -> [15, 30, 20, 40]. Children of 30 at idx 1: only 40 (idx 3), 30 <= 40 -> stop! Result: [15, 30, 20, 40]."
        },
        visual: {
          title: "Min-Heap Structure After Extract-Min (New Root = 15)",
          caption: "Every parent key <= both children; global minimum 15 sits at root index 0.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "15", x: 270, y: 36, label: "15", sub: "min (idx 0)", highlight: "success" },
              { id: "30", x: 165, y: 110, label: "30", sub: "sifted down", highlight: "warn" },
              { id: "20", x: 375, y: 110, label: "20", sub: "idx 2", highlight: "accent" },
              { id: "40", x: 105, y: 185, label: "40", sub: "idx 3", highlight: "accent" }
            ],
            edges: [
              { from: "15", to: "30", highlight: true },
              { from: "15", to: "20" },
              { from: "30", to: "40" }
            ]
          },
          components: [
            { label: "Root 15", desc: "Promoted from index 1 because 15 < 20 (smaller child)." },
            { label: "Node 30", desc: "Original last element settled at index 1 since 30 <= 40." }
          ],
          walkthroughSteps: [
            "Remove root `10` and place last leaf `30` temporarily at root index `0`.",
            "Compare `30` with children `15` (idx 1) and `20` (idx 2): smaller child is `15`, so swap `30` and `15`.",
            "At index `1`, `30`'s sole child is `40` (idx 3): `30 <= 40` holds, stopping sift-down."
          ]
        },
        examples: [
          {
            title: "Min-Heap Extract-Min & Sift-Down in Java",
            description: "Swaps with the smaller child at each downward step.",
            language: "java",
            code: `int extractMin(int[] h, int n) {
    int minVal = h[0];
    h[0] = h[--n];
    int i = 0;
    while (2 * i + 1 < n) {
        int left = 2 * i + 1, right = 2 * i + 2;
        int smallest = (right < n && h[right] < h[left]) ? right : left;
        if (h[i] <= h[smallest]) break;
        int tmp = h[i]; h[i] = h[smallest]; h[smallest] = tmp;
        i = smallest;
    }
    return minVal;
}`,
            output: `extractMin([10,15,20,40,30], 5) -> 10; heap=[15,30,20,40]`
          }
        ],
        complexity: {
          timeAverage: "O(1) peek, O(log N) push / extractMin",
          space: "O(N)"
        },
        prosCons: {
          advantages: ["O(1) min lookup", "Ideal for Top-K largest using O(K) RAM"],
          disadvantages: ["Cannot fetch max in better than O(N) scan"],
          useCases: ["Dijkstra shortest path", "Huffman encoding", "Merge K sorted lists"]
        },
        examPoints: [
          "To find the **$K$ largest** items from $N$ items, use a **Min-Heap** of size $K$ (not a Max-Heap!), achieving $O(N \\log K)$ time and $O(K)$ space.",
          "In a Min-Heap, the second-smallest element is ALWAYS at index `1` or index `2` (direct child of root)."
        ],
        relatedConceptIds: ["dsa-tree-heap", "dsa-tree-max-heap", "dsa-tree-heapify", "dsa-graph-dijkstra"],
        quickRevision: [
          {
            id: "qr-tree-minh-1",
            type: "Scenario",
            question: "Why does finding the Top-100 *largest* scores out of 10 million scores use a **Min-Heap** of size 100?",
            answer: "The Min-Heap root exposes the *threshold* (100th largest) in $O(1)$, letting you evict the smallest top-100 contender whenever a higher score arrives.",
            explanation: "Using a Max-Heap of size 10M would waste $O(N)$ memory instead of $O(K)$."
          },
          {
            id: "qr-tree-minh-2",
            type: "Technical",
            question: "Which indices in a 0-based Min-Heap can contain the **second-smallest** distinct key?",
            answer: "Only index `1` or index `2` (the two children of the root).",
            explanation: "Any deeper node must be greater than its parent at index 1 or 2."
          }
        ]
      },
      {
        id: "dsa-tree-max-heap",
        title: "Max-Heap",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Heaps & Priority Queues",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Max-Heap** is a complete binary tree where every parent key is **greater than or equal to** its children's keys ($A[\\text{parent}(i)] \\ge A[i]$), placing the global maximum at `A[0]`.",
        whyItExists:
          "In-place ascending **Heap Sort** builds a Max-Heap so each `extractMax` swaps the largest remaining item directly to the end of the array—plus OS priority schedulers and Top-$K$ *smallest* filters rely on Max-Heaps.",
        howItWorks:
          "- **Extract-Max**: Swap `A[0]` with `A[n-1]`, decrement active size, and **sift down** by swapping with the **larger** child while `A[i] < max(left, right)`.\n- **Increase-Key**: Raise `A[i]` and **sift up** toward `0` while `A[i] > A[parent(i)]`.",
        keyDetails: [
          "**In-Place Ascending Heap Sort**: Max-Heap gives ascending sort in-place (`A[0]` moves to `A[n-1]`), whereas Min-Heap produces descending order unless reversed.",
          "**Valid Max-Heap Verification**: Check `i = 0 .. (n/2 - 1)` that `A[i] >= A[2i+1]` (and `>= A[2i+2]` if present) in $O(N)$."
        ],
        workedExample: {
          title: "Inserting 95 into Max-Heap [80, 60, 70, 30, 50]",
          scenario: "Push `95` at index 5 (child of index 2 = `70`) and sift up.",
          expectedOutcome: "95 > 70 (idx 2) -> swap -> [80, 60, 95, 30, 50, 70]. Next, 95 > 80 (idx 0) -> swap -> [95, 60, 80, 30, 50, 70]."
        },
        visual: {
          title: "Max-Heap After Pushing 95 (Sifted Up: idx 5 → idx 2 → idx 0)",
          caption: "Every parent >= its children; maximum 95 sits at root index 0.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "95", x: 270, y: 36, label: "95", sub: "max (idx 0)", highlight: "success" },
              { id: "60", x: 155, y: 110, label: "60", sub: "idx 1" },
              { id: "80", x: 385, y: 110, label: "80", sub: "idx 2", highlight: "warn" },
              { id: "30", x: 95, y: 185, label: "30", sub: "idx 3" },
              { id: "50", x: 215, y: 185, label: "50", sub: "idx 4" },
              { id: "70", x: 325, y: 185, label: "70", sub: "idx 5", highlight: "accent" }
            ],
            edges: [
              { from: "95", to: "60" },
              { from: "95", to: "80", highlight: true },
              { from: "60", to: "30" },
              { from: "60", to: "50" },
              { from: "80", to: "70", highlight: true }
            ]
          },
          components: [
            { label: "New Root 95", desc: "Promoted from leaf index 5 through index 2 to 0." },
            { label: "Path (70 <- 80 <- 95)", desc: "Only ancestors along parent(i) = (i-1)/2 were touched." }
          ],
          walkthroughSteps: [
            "Append `95` at index `5`, whose parent is `(5-1)/2 = 2` (`70`).",
            "`95 > 70`, so swap `95` to index `2` (leaving `70` at index `5`).",
            "`95 > 80` (parent at index `0`), so swap `95` to root index `0`."
          ]
        },
        examples: [
          {
            title: "Max-Heap Push & Sift-Up in C++",
            description: "Appends at end and bubbles up while greater than parent.",
            language: "cpp",
            code: `void pushMaxHeap(std::vector<int>& h, int val) {
    h.push_back(val);
    int i = static_cast<int>(h.size()) - 1;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (h[i] <= h[p]) break;
        std::swap(h[i], h[p]);
        i = p;
    }
}`,
            output: `[80, 60, 70, 30, 50] + push(95) -> [95, 60, 80, 30, 50, 70]`
          }
        ],
        complexity: {
          timeAverage: "O(1) getMax, O(log N) push / extractMax",
          space: "O(N)"
        },
        prosCons: {
          advantages: ["Drives in-place ascending Heap Sort", "O(N log K) Top-K smallest"],
          disadvantages: ["O(N) to locate minimum element"],
          useCases: ["Heap Sort (ascending)", "Top-K smallest elements", "Max-priority OS scheduling"]
        },
        examPoints: [
          "To validate whether an array `A[0..n-1]` is a Max-Heap, loop only up to `n/2 - 1` (last non-leaf); checking leaves is redundant.",
          "Both `push` (sift-up) and `extractMax` (sift-down) take $O(\\log N)$ worst-case time."
        ],
        relatedConceptIds: ["dsa-tree-heap", "dsa-tree-min-heap", "dsa-tree-heap-sort"],
        quickRevision: [
          {
            id: "qr-tree-maxh-1",
            type: "Output-Based",
            question: "Is the array `[90, 50, 80, 45, 30, 85]` a valid Max-Heap?",
            answer: "No! Index `5` holds `85`, which is greater than its parent at index `(5-1)/2 = 2` (`80`).",
            explanation: "Every child must be `<=` its parent; `85 > 80` violates Max-Heap order."
          },
          {
            id: "qr-tree-maxh-2",
            type: "Conceptual",
            question: "Why do we use a Max-Heap (rather than a Min-Heap) for standard in-place ascending Heap Sort?",
            answer: "Popping the Max places the largest element directly into the back slot `A[n-1]`, growing the sorted suffix right-to-left without reversing.",
            explanation: "A Min-Heap puts the smallest element at `A[0]`, forcing either extra storage or a descending sort."
          }
        ]
      },
      {
        id: "dsa-tree-heapify",
        title: "Heapify & O(N) Bottom-Up Build-Heap",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Heaps & Priority Queues",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Heapify** (`siftDown`) restores the heap-order property at index `i` assuming its left and right subtrees are already valid heaps; **Bottom-Up Build-Heap** applies `heapify` from the last internal node `n/2 - 1` down to `0` to convert any unsorted array into a heap in **$O(N)$ linear time**.",
        whyItExists:
          "Inserting $N$ items one by one via sift-up takes $O(N \\log N)$, because the bottom $N/2$ leaves can each bubble $\\log N$ levels up. Bottom-up `heapify` skips leaves entirely and sifts mostly shallow subtrees, cutting total work to $O(N)$!",
        howItWorks:
          "- **Skip Leaves**: Indices `n/2 .. n-1` are 1-node trivial heaps already.\n- **Reverse Loop (`i = n/2 - 1` down to `0`)**: Calling `siftDown(i)` merges two already-heapified subtrees below `i`.\n- **Tight $\\Theta(N)$ Proof**: At height $h$, there are at most $\\lceil N / 2^{h+1} \\rceil$ nodes, each sifting down $\\le h$ steps: $\\sum_{h=0}^{\\log N} \\frac{N}{2^{h+1}} \\cdot h < N \\sum_{h=1}^{\\infty} \\frac{h}{2^h} = 2N = \\Theta(N)$.",
        keyDetails: [
          "**$O(N)$ vs $O(N \\log N)$ Classic Exam Question**: Floyd's bottom-up `buildHeap` runs in **linear $O(N)$** time, NOT $O(N \\log N)$!",
          "**Sift-Down vs Sift-Up**: Bottom-up works ONLY with `siftDown`; building top-down with `siftUp` degrades to $\\Theta(N \\log N)$."
        ],
        workedExample: {
          title: "Bottom-Up Max-Heapify on [10, 20, 15, 30, 40]",
          scenario: "Unsorted array `[10, 20, 15, 30, 40]` (n = 5). Last internal node is `5/2 - 1 = 1`.",
          expectedOutcome: "i=1 (val 20): children 30, 40 -> swap 20 & 40 -> [10, 40, 15, 30, 20]. i=0 (val 10): children 40, 15 -> swap 10 & 40 -> [40, 10, 15, 30, 20], then 10 swaps with 30 -> [40, 30, 15, 10, 20]."
        },
        visual: {
          title: "Floyd's Bottom-Up Build-Max-Heap: [10, 20, 15, 30, 40] → [40, 30, 15, 10, 20]",
          caption: "Leaves (idx 2..4) are skipped; only internal indices i=1 and i=0 run siftDown.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Input Array (n=5)",
                statusNote: "Leaves idx 2..4 already valid heaps",
                cells: [
                  { label: "0: 10", highlight: "dim" },
                  { label: "1: 20", highlight: "warn" },
                  { label: "2: 15", highlight: "dim" },
                  { label: "3: 30", highlight: "dim" },
                  { label: "4: 40", highlight: "dim" }
                ]
              },
              {
                stepTitle: "heapify(i=1)",
                statusNote: "Swap 20 with larger child 40 (idx 4)",
                cells: [
                  { label: "0: 10", highlight: "warn" },
                  { label: "1: 40", highlight: "success" },
                  { label: "2: 15", highlight: "dim" },
                  { label: "3: 30", highlight: "dim" },
                  { label: "4: 20", highlight: "accent" }
                ]
              },
              {
                stepTitle: "heapify(i=0) Done",
                statusNote: "10 swaps with 40, then with 30",
                cells: [
                  { label: "0: 40", highlight: "success" },
                  { label: "1: 30", highlight: "success" },
                  { label: "2: 15", highlight: "accent" },
                  { label: "3: 10", highlight: "warn" },
                  { label: "4: 20", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "i = 1 (val 20)", desc: "First internal node; 1 swap places 40 above 30 and 20." },
            { label: "i = 0 (val 10)", desc: "Root sifts down 2 levels through 40 and 30." }
          ],
          walkthroughSteps: [
            "Skip leaf indices `2, 3, 4` (`15, 30, 40`) since single nodes already satisfy heap order.",
            "Run `heapify(1)`: `20` swaps with larger child `40`, making subtree at `1` valid `[40, 30, 20]`.",
            "Run `heapify(0)`: `10` swaps with `40` (idx 1), then swaps with `30` (idx 3), yielding valid Max-Heap `[40, 30, 15, 10, 20]`."
          ]
        },
        examples: [
          {
            title: "Bottom-Up O(N) Max-Heapify in C++",
            description: "Recursive or iterative siftDown over indices n/2 - 1 down to 0.",
            language: "cpp",
            code: `void heapify(std::vector<int>& a, int n, int i) {
    while (true) {
        int largest = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < n && a[l] > a[largest]) largest = l;
        if (r < n && a[r] > a[largest]) largest = r;
        if (largest == i) break;
        std::swap(a[i], a[largest]);
        i = largest;
    }
}

void buildMaxHeap(std::vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = n / 2 - 1; i >= 0; --i) heapify(a, n, i);
}`,
            output: `buildMaxHeap({10, 20, 15, 30, 40}) -> {40, 30, 15, 10, 20}`
          }
        ],
        complexity: {
          timeAverage: "O(N) for buildHeap; O(log N) for single heapify(0)",
          timeWorst: "O(N) buildHeap (Floyd's algorithm)",
          space: "O(1) iterative"
        },
        prosCons: {
          advantages: ["Linear O(N) heap construction", "In-place O(1) extra space when iterative"],
          disadvantages: ["Not stable—equal keys can swap arbitrarily"],
          useCases: ["std::make_heap", "Heap Sort Phase 1", "Offline priority queue initialization"]
        },
        examPoints: [
          "Top-down insertion of $N$ elements takes $O(N \\log N)$; Floyd's bottom-up `buildHeap` takes **$O(N)$**.",
          "In a 0-based array of size $N$, the loop starts at `i = N / 2 - 1` (in 1-based indexing, `i = floor(N / 2)`)."
        ],
        relatedConceptIds: ["dsa-tree-heap", "dsa-tree-heap-sort", "dsa-tree-max-heap"],
        quickRevision: [
          {
            id: "qr-tree-hpf-1",
            type: "Technical",
            question: "Why does `buildHeap` run in $O(N)$ rather than $O(N \\log N)$?",
            answer: "Half the nodes (leaves) do 0 work, a quarter sift at most 1 level, an eighth at most 2 levels; the infinite series $\\sum h / 2^{h+1} = 1$, bounding total swaps by $O(N)$.",
            explanation: "Only the single root node can ever travel all $\\log N$ levels down."
          },
          {
            id: "qr-tree-hpf-2",
            type: "Output-Based",
            question: "For an array of size `N = 15` (0-indexed), what is the very first index `heapify` runs on?",
            answer: "Index `6` (`15 / 2 - 1 = 7 - 1 = 6`).",
            explanation: "Indices `7..14` are the 8 leaf nodes with no children."
          }
        ]
      },
      {
        id: "dsa-tree-heap-sort",
        title: "Heap Sort",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Heaps & Priority Queues",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Heap Sort** is a comparison-based, **in-place** sorting algorithm that first constructs a **Max-Heap** in $O(N)$ and then repeatedly swaps the maximum root `A[0]` with the end of the unsorted prefix `A[end]` and calls `heapify(0)` over the shrunk heap.",
        whyItExists:
          "Unlike Merge Sort ($O(N)$ extra space) and Quick Sort ($O(N^2)$ worst-case time), Heap Sort guarantees **$O(N \\log N)$ worst-case time** AND **$O(1)$ auxiliary space** simultaneously (forming the fallback inside C++ `std::sort` Introsort!).",
        howItWorks:
          "- **Phase 1 (Build Max-Heap)**: Call `heapify` from `n/2 - 1` down to `0` ($O(N)$).\n- **Phase 2 (Extract-Max Loop)**: For `end = n - 1` down to `1`: swap `A[0]` with `A[end]` (locking the max into its final sorted slot!), then call `heapify(A, end, 0)` to restore Max-Heap over `A[0..end-1]` ($O(N \\log N)$).",
        keyDetails: [
          "**Not Stable**: Swapping `A[0]` to `A[end]` jumps across unsorted elements, breaking relative order of equal keys.",
          "**Lower & Upper Bound Match**: Even on already-sorted or reverse-sorted inputs, Heap Sort runs in $\\Theta(N \\log N)$ (best = average = worst = $\\Theta(N \\log N)$ for distinct keys)."
        ],
        workedExample: {
          title: "Phase 2 Extractions on Max-Heap [40, 30, 15, 10, 20]",
          scenario: "After Phase 1 produces Max-Heap `[40, 30, 15, 10, 20]`, execute Phase 2 swaps and heapify.",
          expectedOutcome: "Swap 40<->20, heapify(4): [30, 20, 15, 10 | 40]. Swap 30<->10, heapify(3): [20, 10, 15 | 30, 40]. Swap 20<->15, heapify(2): [15, 10 | 20, 30, 40]. Swap 15<->10: [10, 15, 20, 30, 40]."
        },
        visual: {
          title: "Heap Sort Phase 2: Shrinking Max-Heap & Growing Sorted Suffix",
          caption: "Each extraction swaps A[0] to A[end] and restores the heap on the left prefix.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Built Max-Heap",
                statusNote: "end = 4; swap 40 <-> 20",
                cells: [
                  { label: "40", highlight: "warn" },
                  { label: "30", highlight: "accent" },
                  { label: "15", highlight: "accent" },
                  { label: "10", highlight: "accent" },
                  { label: "20", highlight: "warn" }
                ]
              },
              {
                stepTitle: "After 1st Extract + Heapify",
                statusNote: "40 locked; swap 30 <-> 10",
                cells: [
                  { label: "30", highlight: "warn" },
                  { label: "20", highlight: "accent" },
                  { label: "15", highlight: "accent" },
                  { label: "10", highlight: "warn" },
                  { label: "40", highlight: "success" }
                ]
              },
              {
                stepTitle: "After 2nd Extract + Heapify",
                statusNote: "30, 40 locked; continue down to end=1",
                cells: [
                  { label: "20", highlight: "accent" },
                  { label: "10", highlight: "accent" },
                  { label: "15", highlight: "accent" },
                  { label: "30", highlight: "success" },
                  { label: "40", highlight: "success" }
                ]
              },
              {
                stepTitle: "Final Sorted Array",
                statusNote: "All elements placed in-place",
                cells: [
                  { label: "10", highlight: "success" },
                  { label: "15", highlight: "success" },
                  { label: "20", highlight: "success" },
                  { label: "30", highlight: "success" },
                  { label: "40", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Unsorted Heap Prefix", desc: "Shrinks by 1 each iteration as heapify(0) runs." },
            { label: "Sorted Suffix (Green)", desc: "Grows from right to left in-place with O(1) extra memory." }
          ],
          walkthroughSteps: [
            "Start with Max-Heap `[40, 30, 15, 10, 20]`; swap `40` with `20` at `end = 4` and `heapify(4)` -> `[30, 20, 15, 10 | 40]`.",
            "Swap `30` with `10` at `end = 3` and `heapify(3)` -> `[20, 10, 15 | 30, 40]`.",
            "Repeat for `end = 2` and `end = 1` until sorted `[10, 15, 20, 30, 40]`."
          ]
        },
        examples: [
          {
            title: "In-Place Iterative Heap Sort in Java",
            description: "Uses O(1) extra memory with guaranteed O(N log N) runtime.",
            language: "java",
            code: `void heapSort(int[] a) {
    int n = a.length;
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, n, i);
    for (int end = n - 1; end > 0; end--) {
        int tmp = a[0]; a[0] = a[end]; a[end] = tmp;
        siftDown(a, end, 0);
    }
}

void siftDown(int[] a, int n, int i) {
    while (2 * i + 1 < n) {
        int l = 2 * i + 1, r = 2 * i + 2;
        int best = (r < n && a[r] > a[l]) ? r : l;
        if (a[i] >= a[best]) break;
        int tmp = a[i]; a[i] = a[best]; a[best] = tmp;
        i = best;
    }
}`,
            output: `[10, 15, 20, 30, 40]`
          }
        ],
        complexity: {
          timeBest: "O(N log N) (O(N) only if all keys equal)",
          timeAverage: "O(N log N)",
          timeWorst: "O(N log N) guaranteed",
          space: "O(1) iterative auxiliary space"
        },
        prosCons: {
          advantages: ["Strict O(N log N) worst-case + O(1) space", "Immune to QuickSort pivot attacks"],
          disadvantages: ["Not stable", "Poor CPU cache locality vs QuickSort due to strided 2i+1 jumps"],
          useCases: ["C++ Introsort fallback", "Memory-constrained embedded systems", "Partial K-largest sorting"]
        },
        examPoints: [
          "Heap Sort is **in-place** ($O(1)$ space iteratively) and **unstable**.",
          "QuickSort usually beats Heap Sort on average due to sequential cache locality, which is why C++ `std::sort` (Introsort) runs QuickSort first and switches to Heap Sort only if recursion exceeds $2\\log N$."
        ],
        relatedConceptIds: ["dsa-tree-heapify", "dsa-tree-max-heap", "dsa-tree-heap"],
        quickRevision: [
          {
            id: "qr-tree-hsort-1",
            type: "Comparison",
            question: "Compare Heap Sort, Merge Sort, and Quick Sort on (a) worst-case time, (b) extra space, and (c) stability.",
            answer: "Heap Sort: $O(N \\log N)$, $O(1)$, Unstable. Merge Sort: $O(N \\log N)$, $O(N)$, Stable. Quick Sort: $O(N^2)$, $O(\\log N)$, Unstable.",
            explanation: "Only Heap Sort achieves both $O(N \\log N)$ worst-case time and $O(1)$ space."
          },
          {
            id: "qr-tree-hsort-2",
            type: "Technical",
            question: "During Phase 2 of ascending Heap Sort on 8 elements, after 3 `extractMax` swaps, which elements are guaranteed to be in their final sorted positions?",
            answer: "The 3 largest elements sitting at indices `5`, `6`, and `7`.",
            explanation: "Each extraction places the next maximum at `A[end]` and excludes it from further heapify."
          }
        ]
      },
      {
        id: "dsa-tree-trie",
        title: "Trie (Prefix Tree)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Tries & Range Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Trie** (Retrieval / Prefix Tree) is an $m$-ary tree for storing strings where each edge represents a single character (typically `a`–`z`) and nodes share common prefixes along root-to-node paths, marking complete words with an `isEnd` flag.",
        whyItExists:
          "A hash map hashes an entire string in $O(L)$ and **cannot** answer prefix queries (`startsWith(\"app\")` or autocomplete) without scanning every key. A Trie searches, inserts, and matches prefixes in $O(L)$ independent of dictionary size $N$!",
        howItWorks:
          "- **Node Structure**: `TrieNode* children[26]` (or hash map for Unicode) + `bool isEnd` (+ optional `prefixCount`).\n- **Insert(`word`)**: Walk characters `c` of `word`; create missing child `cur->children[c - 'a']`, step forward, and set `cur->isEnd = true` at the final character.\n- **Search vs Prefix**: Both walk `word` in $O(L)$; `search` returns `cur->isEnd`, while `startsWith` returns `true` as soon as the path exists!",
        keyDetails: [
          "**$O(L)$ Lookup Independent of $N$**: Looking up a 5-letter word in a Trie of 10 million words still inspects at most 5 characters—with zero hash collisions!",
          "**Space Cost**: Fixed `children[26]` uses 26 pointers (208 bytes on 64-bit C++) per node; **Radix Trees (Compressed Tries)** merge single-child chains to slash RAM."
        ],
        workedExample: {
          title: "Storing {'cat', 'car', 'dog'} with Shared Prefix 'ca'",
          scenario: "Insert `'cat'`, `'car'`, and `'dog'` into an empty Trie.",
          expectedOutcome: "Root branches on 'c' and 'd'. Path 'c -> a' is shared; 'a' branches to 't' (isEnd=true) and 'r' (isEnd=true). 'd -> o -> g' (isEnd=true). startsWith('ca') = true, search('ca') = false."
        },
        visual: {
          title: "Trie Storing {'cat', 'car', 'dog'} (Shared 'c → a' Prefix)",
          caption: "Asterisk (*) marks isEnd = true; prefix 'ca' shares nodes 'c' and 'a' across 'cat' and 'car'.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "root", x: 270, y: 32, label: "root", sub: "start", highlight: "accent" },
              { id: "c", x: 170, y: 84, label: "c", highlight: "warn" },
              { id: "d", x: 370, y: 84, label: "d", highlight: "accent" },
              { id: "a", x: 170, y: 136, label: "a", sub: "shared", highlight: "warn" },
              { id: "o", x: 370, y: 136, label: "o" },
              { id: "t", x: 110, y: 192, label: "t*", sub: "cat", highlight: "success" },
              { id: "r", x: 230, y: 192, label: "r*", sub: "car", highlight: "success" },
              { id: "g", x: 370, y: 192, label: "g*", sub: "dog", highlight: "success" }
            ],
            edges: [
              { from: "root", to: "c", highlight: true },
              { from: "root", to: "d" },
              { from: "c", to: "a", highlight: true },
              { from: "d", to: "o" },
              { from: "a", to: "t", highlight: true },
              { from: "a", to: "r", highlight: true },
              { from: "o", to: "g" }
            ]
          },
          components: [
            { label: "Shared Prefix (c -> a)", desc: "Both 'cat' and 'car' reuse the same two nodes." },
            { label: "Word Terminators (t*, r*, g*)", desc: "isEnd=true distinguishes complete words from bare prefixes like 'ca'." }
          ],
          walkthroughSteps: [
            "Insert `'cat'`: allocate `root -> c -> a -> t` and mark `t.isEnd = true`.",
            "Insert `'car'`: reuse `c` and `a`, branch to `r` and mark `r.isEnd = true`.",
            "Query `startsWith('ca')` -> `true` (node `a` exists); query `search('ca')` -> `false` (`a.isEnd == false`)."
          ]
        },
        examples: [
          {
            title: "Standard 26-Way Trie Implementation in C++",
            description: "Supports insert, exact word search, and prefix matching in O(L).",
            language: "cpp",
            code: `struct TrieNode {
    TrieNode* child[26]{};
    bool isEnd = false;
};

class Trie {
    TrieNode* root = new TrieNode();
public:
    void insert(const std::string& w) {
        TrieNode* cur = root;
        for (char c : w) {
            int idx = c - 'a';
            if (!cur->child[idx]) cur->child[idx] = new TrieNode();
            cur = cur->child[idx];
        }
        cur->isEnd = true;
    }
    bool search(const std::string& w) {
        TrieNode* cur = root;
        for (char c : w) {
            cur = cur->child[c - 'a'];
            if (!cur) return false;
        }
        return cur->isEnd;
    }
};`,
            output: `search("cat") -> true; search("ca") -> false`
          }
        ],
        complexity: {
          timeAverage: "O(L) insert, search, startsWith (L = word length)",
          space: "O(Alphabet * TotalChars) worst case"
        },
        prosCons: {
          advantages: ["O(L) prefix & lexicographical sorting", "Zero hash collisions", "Independent of dictionary size N"],
          disadvantages: ["High pointer array memory overhead on sparse alphabets"],
          useCases: ["Search autocomplete", "IP longest-prefix routing", "Bitwise XOR-maximum tries", "Spell checkers"]
        },
        examPoints: [
          "Without `isEnd`, searching `'ca'` after inserting `'cat'` would falsely report `'ca'` as a word.",
          "Bitwise Tries (alphabet `{0, 1}`, height 31) solve maximum XOR pair queries in $O(32 \\cdot N)$ time."
        ],
        relatedConceptIds: ["dsa-tree-representation", "dsa-hash-intro", "dsa-tree-segment"],
        quickRevision: [
          {
            id: "qr-tree-trie-1",
            type: "Comparison",
            question: "When does a Trie beat a Hash Table for string storage?",
            answer: "For **prefix queries** (`startsWith`, autocomplete), lexicographical iteration, and guaranteed worst-case $O(L)$ lookup without hash collisions.",
            explanation: "Hash tables must scan all keys to find prefixes matching `'app*'`."
          },
          {
            id: "qr-tree-trie-2",
            type: "Technical",
            question: "How many nodes (excluding root) are created when inserting `{'tea', 'ten', 'to'}` into an empty Trie?",
            answer: "6 nodes (`t`, `e`, `a`, `n`, `o`, Wait: `t` (1), `e` (2), `a` (3), `n` (4), `o` (5) -> **5 nodes**!).",
            explanation: "`t` is shared by all three words, `e` is shared by `'tea'` and `'ten'`, plus leaves `'a'`, `'n'`, `'o'` = 5 nodes."
          }
        ]
      },
      {
        id: "dsa-tree-segment",
        title: "Segment Tree (Range Query & Update)",
        difficulty: "Advanced",
        estimatedReadMins: 7,
        subtopic: "Tries & Range Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Segment Tree** is a binary tree built over an array `A[0..N-1]` where each node stores an associative aggregate (Sum, Min, Max, GCD) over a contiguous subarray `[L, R]`, splitting `[L, mid]` left and `[mid+1, R]` right so both **range queries** and **point/range updates** run in **$O(\\log N)$**.",
        whyItExists:
          "Prefix-sum arrays answer range sums in $O(1)$ yet take $O(N)$ per point update (and fail completely for Range Minimum Queries on mutable arrays). Segment Trees balance both mutations and arbitrary associative range queries in $O(\\log N)$.",
        howItWorks:
          "- **Build ($O(N)$)**: Leaf `[i, i]` stores `A[i]`; internal node `[L, R]` stores `merge(leftChild, rightChild)` inside a `4 * N` array (1-based `2*node`, `2*node+1`).\n- **Point Update ($O(\\log N)$)**: Descend to leaf `idx`, update it, and recompute ancestor merges on return.\n- **Range Query `[ql, qr]` ($O(\\log N)$)**: (1) **Disjoint** (`R < ql || L > qr`) -> return identity (`0` for sum, `+INF` for min); (2) **Total Overlap** (`ql <= L && R <= qr`) -> return `tree[node]` immediately; (3) **Partial Overlap** -> recurse both halves and merge.",
        keyDetails: [
          "**Why `4 * N` Array Size?** When $N$ is not a power of 2, the next power of 2 is $< 2N$, and a perfect binary tree on $2N$ leaves has $2(2N) - 1 < 4N$ total nodes.",
          "**Lazy Propagation**: Defers range-add/assign updates inside a `lazy[]` array until children are actually visited, keeping **range updates** $O(\\log N)$ too!"
        ],
        workedExample: {
          title: "Range Sum Query [1..2] on Array [2, 5, 1, 4]",
          scenario: "Build Sum Segment Tree over `[2, 5, 1, 4]` (indices `0..3`), then query sum `[1..2]` (`5 + 1 = 6`).",
          expectedOutcome: "Root [0..3]=12 -> [0..1]=7 (leaves 2,5) and [2..3]=5 (leaves 1,4). Query [1..2] splits: [0..1] partially overlaps -> hits [1..1]=5; [2..3] partially overlaps -> hits [2..2]=1. Total = 5 + 1 = 6."
        },
        visual: {
          title: "Sum Segment Tree Over [2, 5, 1, 4] Querying Range [1..2]",
          caption: "Total overlap stops at [1..1]=5 and [2..2]=1 without scanning unrelated leaves [0..0] or [3..3].",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "03", x: 270, y: 36, label: "[0..3]=12", sub: "node 1", highlight: "accent" },
              { id: "01", x: 155, y: 110, label: "[0..1]=7", sub: "node 2", highlight: "warn" },
              { id: "23", x: 385, y: 110, label: "[2..3]=5", sub: "node 3", highlight: "warn" },
              { id: "00", x: 85, y: 185, label: "[0]=2", sub: "disjoint", highlight: "pruned" },
              { id: "11", x: 215, y: 185, label: "[1]=5", sub: "hit +5", highlight: "success" },
              { id: "22", x: 325, y: 185, label: "[2]=1", sub: "hit +1", highlight: "success" },
              { id: "33", x: 455, y: 185, label: "[3]=4", sub: "disjoint", highlight: "pruned" }
            ],
            edges: [
              { from: "03", to: "01", highlight: true },
              { from: "03", to: "23", highlight: true },
              { from: "01", to: "00", dashed: true },
              { from: "01", to: "11", highlight: true },
              { from: "23", to: "22", highlight: true },
              { from: "23", to: "33", dashed: true }
            ]
          },
          components: [
            { label: "Root [0..3]=12", desc: "Partial overlap with [1..2], recurses left and right." },
            { label: "Exact Hits [1]=5, [2]=1", desc: "Return immediately on total overlap; sum = 6." }
          ],
          walkthroughSteps: [
            "Start at `[0..3]=12` (`node 1`): partially overlaps `[1..2]`, recurse to `[0..1]` and `[2..3]`.",
            "On left `[0..1]`: `[0..0]` is disjoint (returns `0`), `[1..1]` totally overlaps `[1..2]` (returns `5`).",
            "On right `[2..3]`: `[2..2]` totally overlaps `[1..2]` (returns `1`), `[3..3]` is disjoint (returns `0`); answer = `5 + 1 = 6`."
          ]
        },
        examples: [
          {
            title: "Build, Point-Update & Range-Sum Query in C++",
            description: "1-based 4*N Segment Tree template.",
            language: "cpp",
            code: `struct SegTree {
    int n;
    std::vector<int> tree;
    SegTree(const std::vector<int>& a) : n(a.size()), tree(4 * n, 0) {
        build(a, 1, 0, n - 1);
    }
    void build(const std::vector<int>& a, int node, int l, int r) {
        if (l == r) { tree[node] = a[l]; return; }
        int mid = l + (r - l) / 2;
        build(a, 2 * node, l, mid);
        build(a, 2 * node + 1, mid + 1, r);
        tree[node] = tree[2 * node] + tree[2 * node + 1];
    }
    int query(int node, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return tree[node];
        int mid = l + (r - l) / 2;
        return query(2 * node, l, mid, ql, qr)
             + query(2 * node + 1, mid + 1, r, ql, qr);
    }
};`,
            output: `query(1, 0, 3, 1, 2) -> 6`
          }
        ],
        complexity: {
          timeAverage: "O(N) build; O(log N) query & point/lazy-range update",
          space: "O(4N) = O(N)"
        },
        prosCons: {
          advantages: ["Handles non-invertible ops like Range Min/Max/GCD", "Supports O(log N) lazy range updates"],
          disadvantages: ["4x memory & higher constant factor than Fenwick BIT"],
          useCases: ["Range Minimum/Maximum Query (RMQ)", "Dynamic interval updates (Lazy Prop)", "Sweep-line rectangle union"]
        },
        examPoints: [
          "Why does Segment Tree handle Range Minimum Query while Fenwick BIT usually cannot? Because `min` has **no inverse** (`min(0..R) - min(0..L-1)` is undefined)!",
          "Query visits at most **4 nodes per level**, proving strict $O(\\log N)$ query time."
        ],
        relatedConceptIds: ["dsa-tree-fenwick", "dsa-tree-array-rep", "dsa-tree-perfect-binary"],
        quickRevision: [
          {
            id: "qr-tree-seg-1",
            type: "Technical",
            question: "Why do we allocate an array of size `4 * N` for a recursive Segment Tree?",
            answer: "When $N$ is slightly above a power of 2 (e.g., $N = 2^k + 1$), rounding up to $2^{k+1} < 2N$ leaves makes the complete tree array use up to $2 \\cdot (2^{k+1}) - 1 < 4N$ slots.",
            explanation: "Iterative bottom-up Segment Trees can run in exact `2 * N` space."
          },
          {
            id: "qr-tree-seg-2",
            type: "Comparison",
            question: "When must you use a Segment Tree instead of a Prefix-Sum array?",
            answer: "Whenever the array undergoes **updates** interleaved with queries, or when querying **non-invertible** aggregates like Range Min/Max/GCD.",
            explanation: "Prefix sums require $O(N)$ rebuild on any single element change."
          }
        ]
      },
      {
        id: "dsa-tree-fenwick",
        title: "Fenwick Tree (Binary Indexed Tree / BIT)",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "Tries & Range Trees",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Fenwick Tree** (Binary Indexed Tree, BIT) is an implicit **1-indexed** array structure `bit[1..N]` where each cell `bit[i]` stores the partial aggregate of length `LSB(i) = i & (-i)` ending at index `i`, enabling **$O(\\log N)$** prefix queries and point updates in exact **$O(N)$** space.",
        whyItExists:
          "For invertible operations (Sum, XOR), a Segment Tree's `4N` memory and recursive code are overkill. Fenwick BIT uses just `N + 1` integers, zero recursion, and a 5-line bit-trick loop—running 2–3× faster in practice!",
        howItWorks:
          "- **Lowest Set Bit (`LSB(i)`)**: Computed in $O(1)$ via two's complement `i & (-i)`.\n- **Responsibility Range**: `bit[i]` covers `LSB(i)` elements: `[i - LSB(i) + 1 .. i]`.\n- **Prefix Sum (`query(i)`)**: Sum `bit[i]` and strip lowest set bit (`i -= i & (-i)`) down to `0` (`rangeSum(L, R) = query(R) - query(L - 1)`).\n- **Point Add (`add(i, delta)`)**: Add `delta` to `bit[i]` and climb to next covering ancestor (`i += i & (-i)`) while `i <= N`.",
        keyDetails: [
          "**Strict 1-Based Indexing**: `0 & (-0) == 0` causes an infinite loop! Always use indices `1..N`.",
          "**Invertibility Requirement**: Range `[L, R]` uses `prefix(R) - prefix(L - 1)`, so BIT supports Sum and XOR natively—NOT arbitrary Range Min/Max!"
        ],
        workedExample: {
          title: "BIT Coverage & Query(7) on Array [3, 2, -1, 6, 5, 4, -3, 3]",
          scenario: "Compute `prefixSum(7)` using 1-based BIT (`A[1..7]` = `[3, 2, -1, 6, 5, 4, -3]`).",
          expectedOutcome: "7 (111₂): bit[7] covers [7..7] (-3). 7 - (7&-7) = 6 (110₂): bit[6] covers [5..6] (5+4=9). 6 - (6&-6) = 4 (100₂): bit[4] covers [1..4] (3+2-1+6=10). Total = -3 + 9 + 10 = 16."
        },
        visual: {
          title: "1-Based Fenwick BIT Responsibility Ranges (query(7) = bit[7] + bit[6] + bit[4])",
          caption: "Each 1-based slot bit[i] aggregates LSB(i) = i & (-i) elements ending at i.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "1 (001)", value: "3", address: "[1..1]", highlight: "dim" },
              { index: "2 (010)", value: "5", address: "[1..2]", highlight: "dim" },
              { index: "3 (011)", value: "-1", address: "[3..3]", highlight: "dim" },
              { index: "4 (100)", value: "10", address: "[1..4]", highlight: "success" },
              { index: "5 (101)", value: "5", address: "[5..5]", highlight: "dim" },
              { index: "6 (110)", value: "9", address: "[5..6]", highlight: "success" },
              { index: "7 (111)", value: "-3", address: "[7..7]", highlight: "success" },
              { index: "8 (1000)", value: "19", address: "[1..8]", highlight: "warn" }
            ],
            pointers: [
              { label: "step3: i=4", cellIndex: 3, color: "success" },
              { label: "step2: i=6", cellIndex: 5, color: "success" },
              { label: "step1: i=7", cellIndex: 6, color: "accent" }
            ]
          },
          components: [
            { label: "bit[7] (-3)", desc: "LSB(7)=1 covers [7..7]; next i = 7 - 1 = 6." },
            { label: "bit[6] (9)", desc: "LSB(6)=2 covers [5..6]; next i = 6 - 2 = 4." },
            { label: "bit[4] (10)", desc: "LSB(4)=4 covers [1..4]; next i = 4 - 4 = 0 (stop)." }
          ],
          walkthroughSteps: [
            "Start `query(7)`: add `bit[7] = -3`, clear lowest set bit `7 - (7 & -7) = 6`.",
            "At `i = 6`: add `bit[6] = 9`, clear lowest set bit `6 - (6 & -6) = 4`.",
            "At `i = 4`: add `bit[4] = 10`, clear `4 - 4 = 0` -> stop and return `-3 + 9 + 10 = 16`."
          ]
        },
        examples: [
          {
            title: "Fenwick BIT (Point Add + Prefix Sum) in C++",
            description: "10-line iterative implementation using i & (-i).",
            language: "cpp",
            code: `struct Fenwick {
    int n;
    std::vector<long long> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}

    void add(int i, long long delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }

    long long prefixSum(int i) const {
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }

    long long rangeSum(int l, int r) const {
        return prefixSum(r) - prefixSum(l - 1);
    }
};`,
            output: `prefixSum(7) -> 16; add(5, +2) updates bit[5], bit[6], bit[8]`
          }
        ],
        complexity: {
          timeAverage: "O(log N) query & update; O(N) linear build possible",
          space: "O(N) exact (N + 1 slots)"
        },
        prosCons: {
          advantages: ["4x less RAM than Segment Tree", "Tiny iterative loop with tiny constant factor"],
          disadvantages: ["Requires invertible operations (cannot answer general mutable RMQ)", "Strictly 1-indexed"],
          useCases: ["Inversion count in arrays", "Dynamic prefix frequency tables", "2D range sums"]
        },
        examPoints: [
          "Query strips LSB (`i -= i & -i`), while Update climbs by adding LSB (`i += i & -i`).",
          "To build a BIT in $O(N)$ instead of $O(N \\log N)$: copy `A[1..N]` into `bit[1..N]`, then loop `i = 1..N`: `j = i + (i & -i); if (j <= N) bit[j] += bit[i];`."
        ],
        relatedConceptIds: ["dsa-tree-segment", "dsa-tree-array-rep"],
        quickRevision: [
          {
            id: "qr-tree-bit-1",
            type: "Output-Based",
            question: "In a 1-based Fenwick Tree of size `N = 16`, which `bit[]` indices are updated when calling `add(5, delta)`?",
            answer: "`5`, `6`, `8`, and `16` (`5 -> 5+1=6 -> 6+2=8 -> 8+8=16`).",
            explanation: "Each step adds `i & (-i)` until exceeding `N = 16`."
          },
          {
            id: "qr-tree-bit-2",
            type: "Comparison",
            question: "Why can't a standard Fenwick Tree replace a Segment Tree for dynamic Range Minimum Queries (RMQ)?",
            answer: "Range `[L, R]` in a BIT computes `prefix(R) - prefix(L - 1)`, which requires an inverse operator—`min` has no inverse!",
            explanation: "Sum (`-`) and XOR (`^`) are invertible; `min`/`max`/`gcd` are not."
          }
        ]
      }
    ]
  }
];
