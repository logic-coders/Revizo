import type { CoreCSRevisionQuestion } from "@/types/core-cs";

export const DSA_TREES_1_EXPANSIONS: Record<string, CoreCSRevisionQuestion[]> = {
  "dsa-tree-terminology": [
    {
      id: "exp-tree-term-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "A connected acyclic graph (tree) has 25 vertices. How many edges does it contain?",
      options: ["23", "24", "25", "26"],
      correctOptionIndex: 1,
      answer: "24",
      explanation:
        "Any tree with N vertices has exactly N - 1 edges. For N = 25, the number of edges is 25 - 1 = 24."
    },
    {
      id: "exp-tree-term-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A forest consists of 4 disjoint trees and has a total of 30 nodes. How many edges are present in the forest?",
      options: ["25", "26", "27", "29"],
      correctOptionIndex: 1,
      answer: "26",
      explanation:
        "A forest with N nodes and k connected components (trees) has N - k edges. Thus, 30 - 4 = 26 edges."
    },
    {
      id: "exp-tree-term-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "In a rooted tree, what is the defining property of a leaf (external) node?",
      options: [
        "It has no parent",
        "It has no children",
        "It has exactly one child",
        "It is at level 1"
      ],
      correctOptionIndex: 1,
      answer: "It has no children",
      explanation:
        "A leaf (external) node has zero children (out-degree 0). Every node with at least one child is an internal node."
    },
    {
      id: "exp-tree-term-6",
      type: "Assertion-Reasoning",
      difficulty: "Intermediate",
      question:
        "Assertion (A): Between any two distinct nodes in a tree, there exists a unique simple path.\nReason (R): A tree is a connected graph that contains no cycles.",
      options: [
        "Both A and R are true, and R is the correct explanation of A",
        "Both A and R are true, but R is not the correct explanation of A",
        "A is true, but R is false",
        "A is false, but R is true"
      ],
      correctOptionIndex: 0,
      answer: "Both A and R are true, and R is the correct explanation of A",
      explanation:
        "Connectedness guarantees at least one path between any two vertices, and acyclicity guarantees at most one simple path (two distinct paths would form a cycle)."
    }
  ],

  "dsa-tree-root-parent-child": [
    {
      id: "exp-tree-rpc-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "In a non-empty rooted tree with N nodes, how many nodes have no parent?",
      options: ["0", "1", "2", "N - 1"],
      correctOptionIndex: 1,
      answer: "1",
      explanation:
        "Only the root node has no parent; every other node in a rooted tree has exactly one parent."
    },
    {
      id: "exp-tree-rpc-4",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Two distinct nodes X and Y in a rooted tree are called siblings if and only if:",
      options: [
        "They are at the same depth",
        "They have the same number of children",
        "They share the same immediate parent",
        "They are both leaf nodes"
      ],
      correctOptionIndex: 2,
      answer: "They share the same immediate parent",
      explanation:
        "Siblings are nodes that have the exact same parent. Nodes at the same depth with different parents are cousins, not siblings."
    },
    {
      id: "exp-tree-rpc-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "If node A is an ancestor of node B, and node B is an ancestor of node C in a rooted tree, which of the following MUST be true?",
      options: [
        "A is the parent of C",
        "A is an ancestor of C",
        "B and C are siblings",
        "C has greater height than A"
      ],
      correctOptionIndex: 1,
      answer: "A is an ancestor of C",
      explanation:
        "The ancestor relation is transitive: if A is on the path from root to B and B is on the path from root to C, then A lies on the path from root to C."
    },
    {
      id: "exp-tree-rpc-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "In a rooted tree with 18 nodes, if you sum the number of children of every node in the tree, what value do you get?",
      options: ["16", "17", "18", "19"],
      correctOptionIndex: 1,
      answer: "17",
      explanation:
        "Each edge connects a parent to one child, so the sum of children across all nodes equals the total number of edges, which is N - 1 = 18 - 1 = 17."
    }
  ],

  "dsa-tree-degree": [
    {
      id: "exp-tree-deg-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A rooted tree has 4 nodes of degree 3, 2 nodes of degree 2, 3 nodes of degree 1, and all remaining nodes are leaves (degree 0). How many leaf nodes are in this tree?",
      options: ["9", "10", "11", "12"],
      correctOptionIndex: 2,
      answer: "11",
      explanation:
        "Total edges = sum of out-degrees = 4(3) + 2(2) + 3(1) = 12 + 4 + 3 = 19. Total nodes N = edges + 1 = 20. Non-leaf nodes = 4 + 2 + 3 = 9, so leaves = 20 - 9 = 11."
    },
    {
      id: "exp-tree-deg-4",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What is the degree of a rooted tree?",
      options: [
        "The number of leaf nodes in the tree",
        "The maximum degree of any node in the tree",
        "The sum of degrees of all nodes in the tree",
        "The height of the root node"
      ],
      correctOptionIndex: 1,
      answer: "The maximum degree of any node in the tree",
      explanation:
        "The degree of a node is its number of children, and the degree of a tree is defined as the maximum degree among all its nodes."
    },
    {
      id: "exp-tree-deg-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "In a k-ary tree where every internal node has exact degree 4 and there are 10 internal nodes, how many leaf nodes exist?",
      options: ["30", "31", "39", "40"],
      correctOptionIndex: 1,
      answer: "31",
      explanation:
        "In a full k-ary tree with I internal nodes, total nodes N = k*I + 1 = 4(10) + 1 = 41. Leaves L = N - I = 41 - 10 = 31 (or (k - 1)*I + 1 = 30 + 1 = 31)."
    },
    {
      id: "exp-tree-deg-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Consider a node u (not the root) in a rooted tree with 3 children. What is its degree as a rooted tree node versus its graph-theoretic degree in the underlying undirected tree?",
      options: [
        "Tree degree = 3, undirected graph degree = 3",
        "Tree degree = 3, undirected graph degree = 4",
        "Tree degree = 4, undirected graph degree = 3",
        "Tree degree = 2, undirected graph degree = 3"
      ],
      correctOptionIndex: 1,
      answer: "Tree degree = 3, undirected graph degree = 4",
      explanation:
        "In a rooted tree, a node's degree counts only its children (3). In the underlying undirected graph, its parent edge also counts, giving graph degree 3 + 1 = 4."
    }
  ],

  "dsa-tree-height-depth": [
    {
      id: "exp-tree-hd-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "Using the standard edge-count convention (a single-node tree has height 0), what is the maximum number of nodes in a binary tree of height 4?",
      options: ["15", "16", "31", "32"],
      correctOptionIndex: 2,
      answer: "31",
      explanation:
        "A binary tree of height h (in edges) has at most 2^(h + 1) - 1 nodes. For h = 4, 2^5 - 1 = 32 - 1 = 31 nodes."
    },
    {
      id: "exp-tree-hd-4",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "Using the edge-count convention (root depth = 0, single-node tree height = 0), what is the minimum number of nodes in a binary tree of height 5?",
      options: ["5", "6", "10", "32"],
      correctOptionIndex: 1,
      answer: "6",
      explanation:
        "A binary tree of height h (in edges) requires at least h + 1 nodes (a single path of h edges from root to leaf). For h = 5, minimum nodes = 5 + 1 = 6."
    },
    {
      id: "exp-tree-hd-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "For any node u in a rooted tree T of height H, which relationship between depth(u) and height(u) always holds (using edge-count convention)?",
      options: [
        "depth(u) + height(u) = H",
        "depth(u) + height(u) <= H",
        "depth(u) + height(u) >= H",
        "depth(u) * height(u) <= H"
      ],
      correctOptionIndex: 1,
      answer: "depth(u) + height(u) <= H",
      explanation:
        "The longest path through u from the root to a leaf in u's subtree has length depth(u) + height(u), which cannot exceed the tree's maximum root-to-leaf path length H."
    },
    {
      id: "exp-tree-hd-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which statement accurately distinguishes the depth of a node from the height of a node?",
      options: [
        "Depth is measured from the node down to its deepest leaf; height is measured from the root down to the node",
        "Depth is measured from the root down to the node; height is measured from the node down to its deepest descendant leaf",
        "Depth and height are always equal for every internal node",
        "Depth is defined only for leaves, while height is defined only for the root"
      ],
      correctOptionIndex: 1,
      answer:
        "Depth is measured from the root down to the node; height is measured from the node down to its deepest descendant leaf",
      explanation:
        "Depth is the length of the path from the root to the node; height is the length of the longest path from the node to a leaf in its subtree."
    }
  ],

  "dsa-tree-binary": [
    {
      id: "exp-tree-bin-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "How many structurally distinct (unlabeled) binary trees can be formed with 4 nodes?",
      options: ["5", "12", "14", "24"],
      correctOptionIndex: 2,
      answer: "14",
      explanation:
        "The number of unlabeled binary trees with n nodes is the n-th Catalan number C_n = (1/(n+1)) * C(2n, n). For n = 4: C_4 = (1/5) * C(8, 4) = 70 / 5 = 14."
    },
    {
      id: "exp-tree-bin-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "How many distinct labeled binary trees can be constructed using 3 distinct keys {1, 2, 3}?",
      options: ["5", "6", "15", "30"],
      correctOptionIndex: 3,
      answer: "30",
      explanation:
        "With n distinct labels, there are n! * C_n labeled binary trees. For n = 3: C_3 = 5 and 3! = 6, giving 6 * 5 = 30 labeled binary trees."
    },
    {
      id: "exp-tree-bin-5",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "A binary tree has N = 15 nodes. Each node stores a left pointer and a right pointer. How many of those 30 pointer fields are NULL?",
      options: ["14", "15", "16", "17"],
      correctOptionIndex: 2,
      answer: "16",
      explanation:
        "A binary tree with N nodes has 2N total child pointers, of which N - 1 point to children. Therefore, 2N - (N - 1) = N + 1 = 16 pointers are NULL."
    },
    {
      id: "exp-tree-bin-6",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "In a binary tree, what distinguishes a left child from a right child when a node has only one child?",
      options: [
        "Nothing; both represent the exact same binary tree",
        "The position (left vs right) matters, so a single left child and a single right child form distinct binary trees",
        "A single child must always be placed on the left",
        "A single child is only allowed at the root"
      ],
      correctOptionIndex: 1,
      answer:
        "The position (left vs right) matters, so a single left child and a single right child form distinct binary trees",
      explanation:
        "A binary tree is an ordered tree of degree at most 2: left and right subtrees are ordered, so a node with only a left child differs structurally from one with only a right child."
    }
  ],

  "dsa-tree-full-binary": [
    {
      id: "exp-tree-full-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "A full (strictly) binary tree has 16 leaf nodes. How many total nodes does it have?",
      options: ["30", "31", "32", "33"],
      correctOptionIndex: 1,
      answer: "31",
      explanation:
        "In a full binary tree (every node has 0 or 2 children), the number of leaves L = I + 1. With L = 16, internal nodes I = 15, so total nodes = I + L = 15 + 16 = 31."
    },
    {
      id: "exp-tree-full-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Can a non-empty full (strictly) binary tree have an even number of total nodes?",
      options: [
        "Yes, whenever all levels are filled",
        "Yes, if the root has only one child",
        "No, the total number of nodes is always odd",
        "Only if the height is even"
      ],
      correctOptionIndex: 2,
      answer: "No, the total number of nodes is always odd",
      explanation:
        "Since L = I + 1, total nodes N = I + L = 2I + 1, which is always an odd integer for any non-empty full binary tree."
    },
    {
      id: "exp-tree-full-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "What is the maximum possible height (in edges) of a full binary tree with 11 nodes?",
      options: ["3", "4", "5", "10"],
      correctOptionIndex: 2,
      answer: "5",
      explanation:
        "To maximize height for N = 11 in a full binary tree, each internal node has one leaf and one internal child. With 2h + 1 = 11, the maximum height is h = 5 edges."
    },
    {
      id: "exp-tree-full-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which of the following is true regarding a full binary tree and a complete binary tree?",
      options: [
        "Every full binary tree is complete",
        "Every complete binary tree is full",
        "A tree can be full without being complete, and complete without being full",
        "Full and complete binary trees are identical definitions"
      ],
      correctOptionIndex: 2,
      answer:
        "A tree can be full without being complete, and complete without being full",
      explanation:
        "A zig-zag full binary tree (0 or 2 children per node) is not complete. A complete binary tree with an even number of nodes has one node with 1 child, so it is not full."
    }
  ],

  "dsa-tree-complete-binary": [
    {
      id: "exp-tree-comp-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "What is the height (in edges) of a complete binary tree containing 100 nodes?",
      options: ["5", "6", "7", "8"],
      correctOptionIndex: 1,
      answer: "6",
      explanation:
        "A complete binary tree with N nodes has height floor(log2(N)). Since 2^6 = 64 <= 100 < 128 = 2^7, floor(log2(100)) = 6."
    },
    {
      id: "exp-tree-comp-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "How many leaf nodes are present in a complete binary tree with 25 nodes?",
      options: ["12", "13", "14", "15"],
      correctOptionIndex: 1,
      answer: "13",
      explanation:
        "In a complete binary tree of N nodes, the number of leaves is ceil(N / 2). For N = 25, ceil(25 / 2) = 13 leaves (and 12 internal nodes)."
    },
    {
      id: "exp-tree-comp-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In a complete binary tree with an even number of nodes N (N >= 2), how many nodes have exactly one child?",
      options: ["0", "1", "2", "N / 2"],
      correctOptionIndex: 1,
      answer: "1",
      explanation:
        "When N is even, the last node at the bottom level is a left child without a right sibling, so its parent is the unique node with exactly 1 child."
    },
    {
      id: "exp-tree-comp-6",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "Why is a complete binary tree the standard structure for implementing a binary heap?",
      options: [
        "It guarantees all leaves are at the exact same depth",
        "It can be stored contiguously in an array with zero wasted slots between nodes",
        "It keeps all keys in sorted inorder sequence",
        "It eliminates the need for comparisons during insertion"
      ],
      correctOptionIndex: 1,
      answer:
        "It can be stored contiguously in an array with zero wasted slots between nodes",
      explanation:
        "Because every level is filled from left to right without gaps, a complete binary tree maps 1-to-1 onto indices 0..N-1 (or 1..N) of a dense array."
    }
  ],

  "dsa-tree-perfect-binary": [
    {
      id: "exp-tree-perf-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "A perfect binary tree has height 4 (counting edges, root at height 0). How many leaf nodes and total nodes does it have?",
      options: [
        "15 leaves and 31 total nodes",
        "16 leaves and 31 total nodes",
        "16 leaves and 32 total nodes",
        "8 leaves and 15 total nodes"
      ],
      correctOptionIndex: 1,
      answer: "16 leaves and 31 total nodes",
      explanation:
        "In a perfect binary tree of height h (edges), leaves = 2^h = 2^4 = 16, and total nodes = 2^(h+1) - 1 = 2^5 - 1 = 31."
    },
    {
      id: "exp-tree-perf-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "In a perfect binary tree with 63 total nodes, how many internal nodes are there?",
      options: ["30", "31", "32", "33"],
      correctOptionIndex: 1,
      answer: "31",
      explanation:
        "A perfect binary tree is also full, so L = I + 1 and I + L = 2I + 1 = 63, which gives I = 31 internal nodes and 32 leaves."
    },
    {
      id: "exp-tree-perf-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "In any perfect binary tree of height h >= 1, what fraction of all nodes are leaves?",
      options: [
        "Exactly 50%",
        "Strictly less than 50%",
        "Strictly more than 50%",
        "Exactly 25%"
      ],
      correctOptionIndex: 2,
      answer: "Strictly more than 50%",
      explanation:
        "Leaves = 2^h and internal nodes = 2^h - 1, so leaves always exceed internal nodes by 1 (2^h / (2^(h+1) - 1) > 1/2)."
    },
    {
      id: "exp-tree-perf-6",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Which statement correctly relates perfect, full, and complete binary trees?",
      options: [
        "Every perfect binary tree is both full and complete",
        "Every full binary tree is perfect",
        "Every complete binary tree is perfect",
        "A perfect binary tree can have leaves at two different depths"
      ],
      correctOptionIndex: 0,
      answer: "Every perfect binary tree is both full and complete",
      explanation:
        "In a perfect binary tree, all internal nodes have 2 children (full) and all levels are completely filled (complete), with all leaves at the same depth."
    }
  ],

  "dsa-tree-balanced-binary": [
    {
      id: "exp-tree-bal-3",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "What is the minimum number of nodes in a height-balanced (AVL) binary tree of height 4 (counting edges, where a single node has height 0)?",
      options: ["7", "11", "12", "15"],
      correctOptionIndex: 2,
      answer: "12",
      explanation:
        "Using N(h) = 1 + N(h-1) + N(h-2) with N(0) = 1, N(1) = 2: N(2) = 4, N(3) = 7, N(4) = 1 + 7 + 4 = 12."
    },
    {
      id: "exp-tree-bal-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "For a binary tree to be height-balanced in the AVL sense, which condition must hold?",
      options: [
        "Only the root must have |height(left) - height(right)| <= 1",
        "Every node in the tree must satisfy |height(left) - height(right)| <= 1",
        "All leaves must be at the exact same depth",
        "Every internal node must have two children"
      ],
      correctOptionIndex: 1,
      answer:
        "Every node in the tree must satisfy |height(left) - height(right)| <= 1",
      explanation:
        "Height balance is a recursive invariant: the balance factor of every node (not just the root) must be in {-1, 0, +1}."
    },
    {
      id: "exp-tree-bal-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What is the asymptotic worst-case height of a height-balanced binary tree with N nodes?",
      options: ["O(1)", "O(log N)", "O(sqrt(N))", "O(N)"],
      correctOptionIndex: 1,
      answer: "O(log N)",
      explanation:
        "Because the minimum number of nodes grows exponentially (Fibonacci-like) with height h, the height h is bounded by O(log N) (specifically <= 1.44 log2(N + 2))."
    },
    {
      id: "exp-tree-bal-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "Why do balanced binary search trees guarantee O(log N) search, insertion, and deletion time?",
      options: [
        "They store all keys in a contiguous sorted array",
        "They keep the longest root-to-leaf path bounded by O(log N)",
        "They use hash functions to jump directly to leaves",
        "They forbid duplicate subtrees"
      ],
      correctOptionIndex: 1,
      answer: "They keep the longest root-to-leaf path bounded by O(log N)",
      explanation:
        "BST operations traverse a single root-to-leaf path whose length is at most the tree height; keeping height O(log N) bounds the work per operation."
    }
  ],

  "dsa-tree-skewed-binary": [
    {
      id: "exp-tree-skew-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "How many distinct unlabeled degenerate (skewed/path-like) binary trees of height N - 1 can be formed with N = 5 nodes?",
      options: ["5", "8", "16", "32"],
      correctOptionIndex: 2,
      answer: "16",
      explanation:
        "Each of the N - 1 non-leaf nodes has exactly 1 child, which can be chosen as either left or right. Thus there are 2^(N - 1) = 2^4 = 16 such trees."
    },
    {
      id: "exp-tree-skew-4",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "A right-skewed binary tree has 12 nodes. What are its height (in edges) and number of leaf nodes?",
      options: [
        "Height 11, 1 leaf",
        "Height 12, 1 leaf",
        "Height 11, 6 leaves",
        "Height 10, 2 leaves"
      ],
      correctOptionIndex: 0,
      answer: "Height 11, 1 leaf",
      explanation:
        "A skewed tree of N = 12 nodes forms a single chain of 11 edges with only the bottommost node as a leaf."
    },
    {
      id: "exp-tree-skew-5",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "Inserting keys [10, 20, 30, 40, 50] in ascending order into an initially empty unbalanced Binary Search Tree produces what structure?",
      options: [
        "A complete binary tree",
        "A left-skewed binary tree",
        "A right-skewed binary tree",
        "A perfect binary tree"
      ],
      correctOptionIndex: 2,
      answer: "A right-skewed binary tree",
      explanation:
        "Each new key is larger than all previous keys, so it is always inserted as the right child of the current deepest node, creating a right-skewed chain."
    },
    {
      id: "exp-tree-skew-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "In terms of search time complexity, a skewed binary search tree of N nodes behaves like which data structure?",
      options: [
        "A hash table with O(1) lookup",
        "A singly linked list with O(N) lookup",
        "A min-heap with O(log N) lookup",
        "A B-tree with O(log N) lookup"
      ],
      correctOptionIndex: 1,
      answer: "A singly linked list with O(N) lookup",
      explanation:
        "With every internal node having only one child, searching from the root visits nodes sequentially along a chain of length N, taking O(N) time."
    }
  ],

  "dsa-tree-representation": [
    {
      id: "exp-tree-rep-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In the First-Child / Next-Sibling (Left-Child Right-Sibling) representation of a general rooted tree, what is always true about the root of the resulting binary tree?",
      options: [
        "Its left pointer is always NULL",
        "Its right pointer is always NULL",
        "Both left and right pointers are non-NULL",
        "It stores the parent pointer in its right field"
      ],
      correctOptionIndex: 1,
      answer: "Its right pointer is always NULL",
      explanation:
        "In Left-Child Right-Sibling representation, the right pointer points to the next sibling. Since the root of a single tree has no siblings, its right pointer is always NULL."
    },
    {
      id: "exp-tree-rep-4",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "When is an implicit array representation strongly preferred over a pointer-based linked representation for a binary tree?",
      options: [
        "When the tree is heavily skewed and sparse",
        "When the tree is complete or nearly complete, such as a binary heap",
        "When nodes are frequently split and merged across arbitrary subtrees",
        "When the maximum depth is unknown and unbounded"
      ],
      correctOptionIndex: 1,
      answer: "When the tree is complete or nearly complete, such as a binary heap",
      explanation:
        "Complete binary trees pack densely into an array with no wasted slots and zero pointer memory overhead, while skewed trees waste exponential array space."
    },
    {
      id: "exp-tree-rep-5",
      type: "Multi-Concept",
      difficulty: "Intermediate",
      question:
        "If a general tree with N nodes (each potentially having any number of children) is converted to a binary tree using Left-Child Right-Sibling representation, how many nodes does the binary tree have?",
      options: ["N - 1", "N", "2N", "N + 1"],
      correctOptionIndex: 1,
      answer: "N",
      explanation:
        "Left-Child Right-Sibling is a 1-to-1 node mapping: every node of the general tree becomes one node in the binary tree, only reinterpreting its two pointers."
    },
    {
      id: "exp-tree-rep-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A tree algorithm frequently needs to walk upward from an arbitrary leaf node to the root without maintaining an explicit recursion stack. Which node representation directly supports this?",
      options: [
        "Array representation without parent index",
        "Linked node storing only left and right child pointers",
        "Linked node storing left, right, and a parent pointer",
        "Adjacency matrix of leaves only"
      ],
      correctOptionIndex: 2,
      answer: "Linked node storing left, right, and a parent pointer",
      explanation:
        "Storing an explicit parent pointer in each node allows O(1) upward step traversal from any node back to the root without extra stack space."
    }
  ],

  "dsa-tree-array-rep": [
    {
      id: "exp-tree-arr-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "In a 0-indexed array representation of a binary tree, a node is stored at index 9. What are the indices of its parent and its right child?",
      options: [
        "Parent = 4, Right child = 19",
        "Parent = 4, Right child = 20",
        "Parent = 5, Right child = 20",
        "Parent = 3, Right child = 18"
      ],
      correctOptionIndex: 1,
      answer: "Parent = 4, Right child = 20",
      explanation:
        "For 0-indexed arrays, parent(i) = floor((i - 1) / 2) = floor(8 / 2) = 4, left(i) = 2i + 1 = 19, and right(i) = 2i + 2 = 20."
    },
    {
      id: "exp-tree-arr-4",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "In a 1-indexed array representation of a binary tree (root at index 1), a node is at index 14. Where are its parent and left child located?",
      options: [
        "Parent = 7, Left child = 28",
        "Parent = 6, Left child = 28",
        "Parent = 7, Left child = 29",
        "Parent = 7, Left child = 27"
      ],
      correctOptionIndex: 0,
      answer: "Parent = 7, Left child = 28",
      explanation:
        "For 1-indexed arrays, parent(i) = floor(i / 2) = 14 / 2 = 7, and left(i) = 2i = 28."
    },
    {
      id: "exp-tree-arr-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "What is the minimum array size required (using 1-based indexing) to store a right-skewed binary tree of 6 nodes?",
      options: ["6", "12", "31", "63"],
      correctOptionIndex: 3,
      answer: "63",
      explanation:
        "In a right-skewed tree of 6 nodes, the nodes occupy indices 1, 3, 7, 15, 31, and 63 (2^6 - 1 = 63). Thus an array of size at least 63 is needed."
    },
    {
      id: "exp-tree-arr-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A developer implements a 0-indexed binary heap using `parent = i / 2` (integer division) instead of `(i - 1) / 2`. For which node index `i` does this bug first compute the wrong parent?",
      options: ["i = 1", "i = 2", "i = 3", "i = 4"],
      correctOptionIndex: 1,
      answer: "i = 2",
      explanation:
        "At i = 1, 1/2 = 0 and (1-1)/2 = 0 (coincidentally matches). At i = 2 (right child of root 0), 2/2 = 1 instead of the true parent (2-1)/2 = 0."
    }
  ],

  "dsa-tree-linked-rep": [
    {
      id: "exp-tree-lnk-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A linked binary tree has 40 nodes, each containing `data`, `left`, and `right` fields. How many `left` or `right` pointer fields in the entire tree are NULL?",
      options: ["39", "40", "41", "42"],
      correctOptionIndex: 2,
      answer: "41",
      explanation:
        "Total child pointer fields = 2 * 40 = 80. Non-null child pointers equal the number of edges = 40 - 1 = 39. Thus NULL pointers = 80 - 39 = 41 (N + 1)."
    },
    {
      id: "exp-tree-lnk-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "How does a threaded binary tree make use of the NULL child pointers in a linked representation?",
      options: [
        "It leaves them NULL to mark leaf boundaries",
        "It points them to the root node for fast resets",
        "It stores inorder predecessor and successor links to allow stackless traversal",
        "It uses them to store node heights"
      ],
      correctOptionIndex: 2,
      answer:
        "It stores inorder predecessor and successor links to allow stackless traversal",
      explanation:
        "Threaded binary trees replace NULL left/right pointers with threads to inorder predecessors/successors, enabling O(1) auxiliary space traversal."
    },
    {
      id: "exp-tree-lnk-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Each node in a linked binary tree stores a 4-byte integer `data` and two 8-byte pointers (`left`, `right`), with no padding. What is the total memory used by pointers alone in a tree of 1,000 nodes?",
      options: ["8,000 bytes", "12,000 bytes", "16,000 bytes", "20,000 bytes"],
      correctOptionIndex: 2,
      answer: "16,000 bytes",
      explanation:
        "Each node has two 8-byte pointers = 16 bytes of pointer overhead per node. Across 1,000 nodes, pointers consume 16 * 1,000 = 16,000 bytes."
    },
    {
      id: "exp-tree-lnk-6",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What is the primary advantage of a linked representation over an array representation for arbitrary binary trees?",
      options: [
        "O(1) random access to the k-th level-order node",
        "Space usage is strictly proportional to the actual number of nodes N, even for skewed trees",
        "Zero pointer memory overhead per node",
        "Better CPU cache locality during heapify"
      ],
      correctOptionIndex: 1,
      answer:
        "Space usage is strictly proportional to the actual number of nodes N, even for skewed trees",
      explanation:
        "Linked representation allocates one node object per tree node (O(N) space regardless of shape), avoiding the exponential O(2^N) array waste on skewed trees."
    }
  ],

  "dsa-tree-preorder": [
    {
      id: "exp-tree-pre-3",
      type: "Output-Based",
      difficulty: "Beginner",
      question:
        "A binary tree has root 10; 10's children are 5 (left) and 15 (right); 5's children are 2 (left) and 7 (right); 15's right child is 20. What is its preorder traversal?",
      options: [
        "2, 5, 7, 10, 15, 20",
        "10, 5, 2, 7, 15, 20",
        "2, 7, 5, 20, 15, 10",
        "10, 5, 15, 2, 7, 20"
      ],
      correctOptionIndex: 1,
      answer: "10, 5, 2, 7, 15, 20",
      explanation:
        "Preorder visits Root -> Left -> Right: 10, then left subtree (5, 2, 7), then right subtree (15, 20)."
    },
    {
      id: "exp-tree-pre-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "Which task is most naturally solved using a preorder traversal?",
      options: [
        "Evaluating a postfix arithmetic expression",
        "Deleting/freeing every node of a tree safely from children to parent",
        "Creating a structural clone or prefix serialization of a binary tree",
        "Printing keys of a Binary Search Tree in sorted ascending order"
      ],
      correctOptionIndex: 2,
      answer: "Creating a structural clone or prefix serialization of a binary tree",
      explanation:
        "Preorder processes the root before its subtrees, making it ideal for cloning or serializing a tree top-down so the parent is created before its children."
    },
    {
      id: "exp-tree-pre-5",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "In an iterative preorder traversal using an explicit stack, after popping and visiting `curr`, in what order should `curr.left` and `curr.right` be pushed onto the stack?",
      options: [
        "Push `curr.left` first, then `curr.right`",
        "Push `curr.right` first, then `curr.left`",
        "Push both only if `curr` is a leaf",
        "Order does not matter for preorder"
      ],
      correctOptionIndex: 1,
      answer: "Push `curr.right` first, then `curr.left`",
      explanation:
        "Because a stack is LIFO, pushing `curr.right` before `curr.left` ensures `curr.left` is on top and gets popped and visited first."
    },
    {
      id: "exp-tree-pre-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What are the time and auxiliary space complexities of recursive preorder traversal on a binary tree with N nodes and height h?",
      options: [
        "Time O(N), Space O(1)",
        "Time O(N), Space O(h)",
        "Time O(N log N), Space O(N)",
        "Time O(h), Space O(N)"
      ],
      correctOptionIndex: 1,
      answer: "Time O(N), Space O(h)",
      explanation:
        "Every node is visited once (O(N) time), and the recursion call stack grows at most to the longest root-to-leaf path, which is O(h) space (O(N) worst case, O(log N) balanced)."
    }
  ],

  "dsa-tree-inorder": [
    {
      id: "exp-tree-in-3",
      type: "Output-Based",
      difficulty: "Beginner",
      question:
        "An expression tree has root `+`, left child `*` (with children `3` and `4`), and right child `5`. What does the inorder traversal produce (without parentheses)?",
      options: [
        "+ * 3 4 5",
        "3 * 4 + 5",
        "3 4 * 5 +",
        "+ 3 * 4 5"
      ],
      correctOptionIndex: 1,
      answer: "3 * 4 + 5",
      explanation:
        "Inorder visits Left -> Root -> Right: left subtree yields `3 * 4`, then root `+`, then right child `5`, producing `3 * 4 + 5`."
    },
    {
      id: "exp-tree-in-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Which pair of traversals is sufficient to uniquely reconstruct ANY binary tree (with distinct node values)?",
      options: [
        "Preorder and Postorder",
        "Inorder and Preorder",
        "Level-order and Postorder (without inorder)",
        "Preorder alone"
      ],
      correctOptionIndex: 1,
      answer: "Inorder and Preorder",
      explanation:
        "Preorder identifies the root, and Inorder partitions the remaining nodes into left and right subtrees. Preorder + Postorder is ambiguous when a node has only one child."
    },
    {
      id: "exp-tree-in-5",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "How does Morris Inorder Traversal achieve O(1) auxiliary space without recursion or an explicit stack?",
      options: [
        "By converting the tree into a min-heap in place",
        "By temporarily linking each node's inorder predecessor's right pointer back to the node, then restoring it",
        "By storing parent pointers in a separate hash map",
        "By performing level-order traversal from right to left"
      ],
      correctOptionIndex: 1,
      answer:
        "By temporarily linking each node's inorder predecessor's right pointer back to the node, then restoring it",
      explanation:
        "Morris traversal creates temporary right threads from a node's inorder predecessor back to the node, then removes them on the second visit, running in O(N) time and O(1) space."
    },
    {
      id: "exp-tree-in-6",
      type: "Multi-Concept",
      difficulty: "Intermediate",
      question:
        "A binary tree has inorder traversal `D B E A F C` and preorder traversal `A B D E C F`. What is the right child of node `A`?",
      options: ["B", "C", "E", "F"],
      correctOptionIndex: 1,
      answer: "C",
      explanation:
        "From preorder, `A` is the root. In inorder, `{D, B, E}` is the left subtree and `{F, C}` is the right subtree. The next root in preorder for `{F, C}` is `C`."
    }
  ],

  "dsa-tree-postorder": [
    {
      id: "exp-tree-post-3",
      type: "Output-Based",
      difficulty: "Beginner",
      question:
        "A binary tree has root `1`, left child `2` (with children `4` and `5`), and right child `3` (with right child `6`). What is its postorder traversal?",
      options: [
        "1, 2, 4, 5, 3, 6",
        "4, 2, 5, 1, 3, 6",
        "4, 5, 2, 6, 3, 1",
        "6, 3, 5, 4, 2, 1"
      ],
      correctOptionIndex: 2,
      answer: "4, 5, 2, 6, 3, 1",
      explanation:
        "Postorder visits Left -> Right -> Root: left subtree (4, 5, 2), then right subtree (6, 3), then root (1)."
    },
    {
      id: "exp-tree-post-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "Why is postorder traversal used when deallocating (freeing) all nodes of a binary tree in C/C++?",
      options: [
        "Because the root must be freed before accessing its children",
        "Because both child subtrees are freed before the parent node is freed, avoiding dangling pointer reads",
        "Because postorder uses O(1) stack space automatically",
        "Because postorder visits nodes in sorted order"
      ],
      correctOptionIndex: 1,
      answer:
        "Because both child subtrees are freed before the parent node is freed, avoiding dangling pointer reads",
      explanation:
        "To free a node safely, you need its `left` and `right` pointers first; postorder processes both children before freeing the parent."
    },
    {
      id: "exp-tree-post-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "If you perform a modified preorder traversal in the order Root -> Right -> Left and then reverse the output sequence, what traversal do you obtain?",
      options: [
        "Inorder",
        "Preorder",
        "Postorder",
        "Level-order"
      ],
      correctOptionIndex: 2,
      answer: "Postorder",
      explanation:
        "Reversing (Root, Right, Left) produces (Left, Right, Root), which is the exact definition of postorder traversal."
    },
    {
      id: "exp-tree-post-6",
      type: "Multi-Concept",
      difficulty: "Intermediate",
      question:
        "A binary tree has postorder `4 5 2 6 3 1` and inorder `4 2 5 1 3 6`. Which node is the root, and what is the left child of `3`?",
      options: [
        "Root is 1; left child of 3 is NULL",
        "Root is 1; left child of 3 is 6",
        "Root is 6; left child of 3 is 1",
        "Root is 4; left child of 3 is 6"
      ],
      correctOptionIndex: 0,
      answer: "Root is 1; left child of 3 is NULL",
      explanation:
        "The last element of postorder is `1` (root). In inorder, `{3, 6}` is the right subtree of `1`. Postorder for `{3, 6}` is `6 3`, so `3` is the subtree root and `6` appears after `3` in inorder, meaning `6` is the right child of `3` and its left child is NULL."
    }
  ],

  "dsa-tree-level-order": [
    {
      id: "exp-tree-lvl-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which auxiliary data structure is standardly used to implement iterative level-order traversal (BFS) of a binary tree?",
      options: [
        "Stack (LIFO)",
        "Queue (FIFO)",
        "Priority Queue (Min-Heap)",
        "Disjoint Set (Union-Find)"
      ],
      correctOptionIndex: 1,
      answer: "Queue (FIFO)",
      explanation:
        "A FIFO queue ensures nodes at depth d are dequeued and processed before any nodes at depth d + 1 are processed."
    },
    {
      id: "exp-tree-lvl-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "During level-order traversal of a perfect binary tree with 63 nodes, what is the maximum number of nodes present in the queue at the same time?",
      options: ["6", "16", "31", "32"],
      correctOptionIndex: 3,
      answer: "32",
      explanation:
        "The queue reaches its peak size when holding an entire level, specifically the widest level (the leaves). A perfect binary tree with 63 nodes has (63 + 1) / 2 = 32 leaves."
    },
    {
      id: "exp-tree-lvl-5",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "A binary tree has root `8`, left child `3` (children `1` and `6`), and right child `10` (right child `14`). What is its level-order traversal?",
      options: [
        "8, 3, 1, 6, 10, 14",
        "8, 3, 10, 1, 6, 14",
        "1, 3, 6, 8, 10, 14",
        "1, 6, 3, 14, 10, 8"
      ],
      correctOptionIndex: 1,
      answer: "8, 3, 10, 1, 6, 14",
      explanation:
        "Level 0: [8]; Level 1: [3, 10]; Level 2: [1, 6, 14]. Reading level by level left-to-right gives 8, 3, 10, 1, 6, 14."
    },
    {
      id: "exp-tree-lvl-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "For a balanced binary tree with N nodes, how does the worst-case auxiliary space of level-order traversal compare to recursive preorder traversal?",
      options: [
        "Level-order uses O(1) space; preorder uses O(N) space",
        "Level-order uses O(N) space; preorder uses O(log N) space",
        "Both use O(log N) space",
        "Level-order uses O(log N) space; preorder uses O(N) space"
      ],
      correctOptionIndex: 1,
      answer: "Level-order uses O(N) space; preorder uses O(log N) space",
      explanation:
        "In a balanced tree, level-order stores up to ~N/2 leaf nodes in the queue (O(N) space), whereas DFS (preorder) uses stack space proportional to height O(log N)."
    }
  ]
};
