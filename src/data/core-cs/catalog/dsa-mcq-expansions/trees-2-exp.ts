import type { CoreCSRevisionQuestion } from "@/types/core-cs";

export const DSA_TREES_2_EXPANSIONS: Record<string, CoreCSRevisionQuestion[]> = {
  "dsa-tree-bst": [
    {
      id: "exp-tree-bst-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "How many structurally distinct Binary Search Trees can be formed using the 4 distinct keys {10, 20, 30, 40}?",
      options: ["12", "14", "16", "24"],
      correctOptionIndex: 1,
      answer: "14",
      explanation:
        "The number of structurally distinct BSTs on n distinct keys equals the n-th Catalan number C(n) = (1/(n+1)) * C(2n, n). For n = 4, C(4) = (1/5) * C(8, 4) = 70 / 5 = 14.",
    },
    {
      id: "exp-tree-bst-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "In a Binary Search Tree with distinct keys, suppose the preorder traversal is [50, 30, 20, 40, 70, 60, 80]. Which of the following is its postorder traversal?",
      options: [
        "[20, 40, 30, 60, 80, 70, 50]",
        "[20, 30, 40, 60, 70, 80, 50]",
        "[40, 20, 30, 80, 60, 70, 50]",
        "[20, 40, 60, 80, 30, 70, 50]",
      ],
      correctOptionIndex: 0,
      answer: "[20, 40, 30, 60, 80, 70, 50]",
      explanation:
        "In a BST, sorting the preorder sequence gives the unique inorder [20, 30, 40, 50, 60, 70, 80]. Root is 50; left subtree (30 with children 20, 40) yields postorder [20, 40, 30], and right subtree (70 with children 60, 80) yields [60, 80, 70], followed by 50.",
    },
    {
      id: "exp-tree-bst-5",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Which property holds true for EVERY Binary Search Tree (without duplicates) regardless of insertion order?",
      options: [
        "Its height is always O(log n)",
        "Its inorder traversal is strictly increasing",
        "Every internal node has exactly two children",
        "The smallest key is always at the deepest leaf",
      ],
      correctOptionIndex: 1,
      answer: "Its inorder traversal is strictly increasing",
      explanation:
        "An unbalanced BST can have O(n) height, internal nodes with one child, and a minimum key at the root (if inserted in ascending order). Only the sorted inorder property is invariant.",
    },
    {
      id: "exp-tree-bst-6",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "Given the postorder traversal [10, 25, 20, 45, 70, 60, 35] of a BST with distinct keys, what is the right child of the root?",
      options: ["20", "45", "60", "70"],
      correctOptionIndex: 2,
      answer: "60",
      explanation:
        "In postorder, the root is the last element (35). Elements less than 35 form the left subtree [10, 25, 20], and elements greater than 35 form the right subtree [45, 70, 60]. The last element of the right subtree postorder is its root, 60.",
    },
  ],

  "dsa-tree-bst-insert": [
    {
      id: "exp-tree-bst-insert-3",
      type: "Code-Tracing",
      difficulty: "Beginner",
      question:
        "If the keys [40, 20, 60, 10, 30, 50, 70] are inserted sequentially into an initially empty BST, what is the level-order (BFS) traversal of the resulting tree?",
      options: [
        "[40, 20, 60, 10, 30, 50, 70]",
        "[10, 20, 30, 40, 50, 60, 70]",
        "[40, 20, 10, 30, 60, 50, 70]",
        "[40, 60, 20, 70, 50, 30, 10]",
      ],
      correctOptionIndex: 0,
      answer: "[40, 20, 60, 10, 30, 50, 70]",
      explanation:
        "40 becomes the root, 20 and 60 become its left and right children, and 10, 30, 50, 70 fill level 2 left-to-right. Thus the insertion order itself matches the level-order traversal.",
    },
    {
      id: "exp-tree-bst-insert-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "What is the height (measured in edges) of the BST formed by inserting [15, 10, 20, 8, 12, 17, 25, 6] into an initially empty BST?",
      options: ["2", "3", "4", "7"],
      correctOptionIndex: 1,
      answer: "3",
      explanation:
        "Level 0: 15. Level 1: 10, 20. Level 2: 8, 12, 17, 25. Level 3: 6 (left child of 8). The longest root-to-leaf path (15 -> 10 -> 8 -> 6) has 3 edges.",
    },
    {
      id: "exp-tree-bst-insert-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "Where is a newly inserted distinct key ALWAYS placed in a standard (non-self-balancing) BST?",
      options: [
        "At the root, pushing the old root down",
        "As a new leaf node at the end of a search path",
        "Replacing the inorder predecessor of the target position",
        "At the shallowest available null pointer via BFS",
      ],
      correctOptionIndex: 1,
      answer: "As a new leaf node at the end of a search path",
      explanation:
        "Standard BST insertion follows the search path down until a null child pointer is reached and attaches the new key there as a leaf without restructuring existing nodes.",
    },
    {
      id: "exp-tree-bst-insert-6",
      type: "Assertion-Reasoning",
      difficulty: "Advanced",
      question:
        "Assertion (A): Inserting n distinct keys in random order into an unbalanced BST yields O(log n) expected height. Reason (R): Every permutation of n distinct keys is equally likely to produce a perfectly balanced tree.",
      options: [
        "Both A and R are true, and R is the correct explanation of A",
        "Both A and R are true, but R is NOT the correct explanation of A",
        "A is true, but R is false",
        "A is false, but R is true",
      ],
      correctOptionIndex: 2,
      answer: "A is true, but R is false",
      explanation:
        "Random BSTs have expected height O(log n) (specifically ~4.311 ln n), so A is true. However, R is false because random permutations do not make every tree perfectly balanced—they only make severe skewness exponentially unlikely.",
    },
  ],

  "dsa-tree-bst-search": [
    {
      id: "exp-tree-bst-search-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Suppose you search for key 363 in a BST containing numbers from 1 to 1000. Which of the following probe sequences CANNOT be a valid BST search path?",
      options: [
        "[2, 252, 401, 398, 330, 344, 397, 363]",
        "[924, 220, 911, 244, 898, 258, 362, 363]",
        "[925, 202, 911, 240, 912, 245, 363]",
        "[2, 399, 387, 219, 266, 382, 381, 278, 363]",
      ],
      correctOptionIndex: 2,
      answer: "[925, 202, 911, 240, 912, 245, 363]",
      explanation:
        "After probing 911 and going left to 240 (since 363 < 911), every subsequent node in that left subtree must be strictly less than 911. Probe 912 > 911 violates the BST invariant.",
    },
    {
      id: "exp-tree-bst-search-4",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "What is the space complexity of iterative BST search compared to recursive BST search on a tree of height H?",
      options: [
        "Iterative: O(H), Recursive: O(H)",
        "Iterative: O(1), Recursive: O(H)",
        "Iterative: O(1), Recursive: O(1)",
        "Iterative: O(log n), Recursive: O(n)",
      ],
      correctOptionIndex: 1,
      answer: "Iterative: O(1), Recursive: O(H)",
      explanation:
        "Iterative search only maintains a single cursor pointer (O(1) auxiliary space), whereas recursive search uses call stack frames proportional to the path length, up to O(H).",
    },
    {
      id: "exp-tree-bst-search-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "How do you find the smallest key in a BST that is greater than or equal to a target x (the ceiling of x) in O(H) time?",
      options: [
        "Perform an inorder traversal and stop at the first key >= x",
        "Whenever node.val >= x, record node as candidate and move left; otherwise move right",
        "Whenever node.val <= x, record node as candidate and move right; otherwise move left",
        "Find x first, then return its left child",
      ],
      correctOptionIndex: 1,
      answer:
        "Whenever node.val >= x, record node as candidate and move left; otherwise move right",
      explanation:
        "When node.val >= x, node is a valid ceiling candidate, and any tighter ceiling must lie in its left subtree. When node.val < x, the ceiling cannot be in the left subtree, so move right. This runs in O(H) time.",
    },
    {
      id: "exp-tree-bst-search-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "In a complete (or perfectly balanced) BST with 63 nodes, what is the maximum number of node comparisons needed to determine that a key is NOT present?",
      options: ["5", "6", "7", "32"],
      correctOptionIndex: 1,
      answer: "6",
      explanation:
        "A perfectly balanced binary tree with 63 = 2^6 - 1 nodes has 6 levels (depths 0 through 5). Any root-to-leaf search visits at most 6 nodes before hitting null.",
    },
  ],

  "dsa-tree-bst-delete": [
    {
      id: "exp-tree-bst-delete-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "When deleting a node with two children in a BST, how is its inorder successor located?",
      options: [
        "Move to the left child, then follow right pointers until null",
        "Move to the right child, then follow left pointers until null",
        "Walk up to the first ancestor reached from a left child",
        "Swap with the right child directly without descending",
      ],
      correctOptionIndex: 1,
      answer: "Move to the right child, then follow left pointers until null",
      explanation:
        "Because the node has two children, its right subtree is non-empty, so the smallest key larger than it is the leftmost node of its right subtree.",
    },
    {
      id: "exp-tree-bst-delete-4",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "In a BST with root 50, left child 30 (children 20, 40), and right child 70 (children 60, 80), you delete 50 using the inorder successor, and then delete 30 using the inorder successor. What are the new root and the replacement for 30?",
      options: [
        "Root: 60, replacement for 30: 40",
        "Root: 40, replacement for 30: 20",
        "Root: 60, replacement for 30: 20",
        "Root: 70, replacement for 30: 40",
      ],
      correctOptionIndex: 0,
      answer: "Root: 60, replacement for 30: 40",
      explanation:
        "The inorder successor of 50 is 60 (leftmost of right subtree 70), so 60 becomes the new root. The inorder successor of 30 is 40 (leftmost of right subtree 40), so 40 replaces 30.",
    },
    {
      id: "exp-tree-bst-delete-5",
      type: "Conceptual",
      difficulty: "Advanced",
      question:
        "If you repeatedly delete nodes from a BST by ALWAYS choosing the inorder successor (asymmetric deletion) over thousands of random insertions and deletions, what happens to the tree?",
      options: [
        "It remains perfectly balanced on average",
        "It tends to become slightly skewed, degrading average depth from O(log n) toward O(sqrt(n))",
        "It immediately degenerates into a sorted linked list in O(1) operations",
        "All leaf nodes move to depth 1",
      ],
      correctOptionIndex: 1,
      answer:
        "It tends to become slightly skewed, degrading average depth from O(log n) toward O(sqrt(n))",
      explanation:
        "Classic results (Hibbard's deletion asymmetry) show that always picking the successor (instead of alternating predecessor/successor) introduces bias over many updates, causing expected path length to grow toward Theta(sqrt(n)).",
    },
    {
      id: "exp-tree-bst-delete-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A student implements 2-child BST deletion by copying the inorder successor's value into node X, then deleting the successor using `successor.right = null`. What bug occurs?",
      options: [
        "The successor's left subtree is lost",
        "If the successor has a right child, that entire right subtree is dropped from the tree",
        "Node X becomes a duplicate of its left child",
        "The root pointer becomes null",
      ],
      correctOptionIndex: 1,
      answer:
        "If the successor has a right child, that entire right subtree is dropped from the tree",
      explanation:
        "An inorder successor has no left child, but it CAN have a right child. Deleting it must splice its right child into the successor's parent, not discard it with null.",
    },
  ],

  "dsa-tree-bst-validate": [
    {
      id: "exp-tree-bst-validate-3",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Which approach validates a BST in O(N) time and O(H) space WITHOUT using min/max value bounds?",
      options: [
        "Level-order traversal checking each level is sorted",
        "Inorder traversal tracking only the previously visited node and verifying prev.val < curr.val",
        "Preorder traversal checking parent > left and parent < right",
        "Postorder traversal checking subtree sizes",
      ],
      correctOptionIndex: 1,
      answer:
        "Inorder traversal tracking only the previously visited node and verifying prev.val < curr.val",
      explanation:
        "A binary tree is a valid BST (with distinct keys) if and only if its inorder traversal is strictly increasing. Tracking a single `prev` reference uses O(H) recursion stack space and avoids integer overflow traps.",
    },
    {
      id: "exp-tree-bst-validate-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A BST validation function checks `node.val > min && node.val < max` recursively, passing `min = -Infinity` and `max = +Infinity` (or `long` bounds). If duplicates are disallowed, what happens when a tree has root 10 and right child 10?",
      options: [
        "It returns true because 10 >= 10",
        "It returns false because 10 < 10 is false for the right child's strict lower bound",
        "It causes infinite recursion",
        "It throws a null pointer exception",
      ],
      correctOptionIndex: 1,
      answer:
        "It returns false because 10 < 10 is false for the right child's strict lower bound",
      explanation:
        "For the right child, `min` is updated to parent's value (10). The strict inequality `node.val > min` (10 > 10) evaluates to false, correctly rejecting duplicate keys.",
    },
    {
      id: "exp-tree-bst-validate-5",
      type: "Conceptual",
      difficulty: "Advanced",
      question:
        "Can a valid BST validation algorithm run in O(N) time and O(1) auxiliary space (including stack space)?",
      options: [
        "No, tree traversal always requires at least O(H) stack space",
        "Yes, using Morris Inorder Traversal to check strictly increasing order",
        "Yes, using iterative BFS with a queue",
        "No, unless the tree is complete",
      ],
      correctOptionIndex: 1,
      answer:
        "Yes, using Morris Inorder Traversal to check strictly increasing order",
      explanation:
        "Morris Inorder Traversal temporarily threads predecessor right pointers to visit nodes in inorder without recursion or a stack, achieving O(N) time and O(1) extra space (while restoring the tree).",
    },
    {
      id: "exp-tree-bst-validate-6",
      type: "Output-Based",
      difficulty: "Beginner",
      question:
        "Consider a binary tree with root 20, left child 10 (right child 25), and right child 30. What is the first node where a range-based validator `validate(node, min, max)` fails?",
      options: ["20", "10", "25", "30"],
      correctOptionIndex: 2,
      answer: "25",
      explanation:
        "Root 20 passes (-inf, +inf). Left child 10 passes (-inf, 20). Right child of 10 is 25, which receives bounds (10, 20) and fails because 25 < 20 is false.",
    },
  ],

  "dsa-tree-lca": [
    {
      id: "exp-tree-lca-3",
      type: "Code-Tracing",
      difficulty: "Beginner",
      question:
        "In a BST with root 50, left child 25 (children 10, 35), and right child 75 (children 60, 90), what is LCA(10, 35)?",
      options: ["50", "25", "10", "35"],
      correctOptionIndex: 1,
      answer: "25",
      explanation:
        "Starting at 50, both 10 and 35 are < 50, so move left to 25. At 25, 10 < 25 < 35, so the paths split here and 25 is the LCA.",
    },
    {
      id: "exp-tree-lca-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In a general Binary Tree (not a BST) where both target nodes p and q are guaranteed to exist, what does the standard recursive `lca(root, p, q)` return when `left` is non-null and `right` is null?",
      options: [
        "null",
        "root",
        "left",
        "q",
      ],
      correctOptionIndex: 2,
      answer: "left",
      explanation:
        "If only the left recursive call returns a non-null node, either both p and q are in the left subtree (so `left` is already their LCA) or only one of them was found there and `left` bubbles it up.",
    },
    {
      id: "exp-tree-lca-5",
      type: "Comparison",
      difficulty: "Advanced",
      question:
        "If you need to answer Q = 100,000 LCA queries on a static general Binary Tree of N = 100,000 nodes, which technique gives the fastest per-query time after preprocessing?",
      options: [
        "Running DFS from root for each query: O(N) per query",
        "Binary Lifting (2^k ancestor table) or Euler Tour + RMQ: O(log N) or O(1) per query after O(N log N) preprocessing",
        "Converting the tree to a BST: O(log N) per query",
        "Level-order BFS for each query: O(N) per query",
      ],
      correctOptionIndex: 1,
      answer:
        "Binary Lifting (2^k ancestor table) or Euler Tour + RMQ: O(log N) or O(1) per query after O(N log N) preprocessing",
      explanation:
        "Binary Lifting answers each LCA query in O(log N) with O(N log N) preprocessing; Euler Tour + Sparse Table RMQ answers in O(1) per query after O(N log N) preprocessing.",
    },
    {
      id: "exp-tree-lca-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "In a general Binary Tree where p or q might NOT exist in the tree, what bug occurs if you use the standard single-pass `lca(root, p, q)` that returns `root` immediately when `root == p || root == q`?",
      options: [
        "It always returns null",
        "If p exists in the tree and q does not, it falsely returns p as the LCA instead of null",
        "It enters an infinite loop",
        "It returns the root of the entire tree",
      ],
      correctOptionIndex: 1,
      answer:
        "If p exists in the tree and q does not, it falsely returns p as the LCA instead of null",
      explanation:
        "Returning `root` early when `root == p` assumes q is guaranteed to exist elsewhere. If q is absent, you must track two boolean flags (foundP, foundQ) across a full traversal.",
    },
  ],

  "dsa-tree-avl": [
    {
      id: "exp-tree-avl-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Using edge-based height (single node has height h = 0), what is the minimum number of nodes in an AVL tree of height h = 5?",
      options: ["12", "19", "20", "33"],
      correctOptionIndex: 2,
      answer: "20",
      explanation:
        "N(h) = 1 + N(h-1) + N(h-2) with N(0) = 1, N(1) = 2. Then N(2) = 4, N(3) = 7, N(4) = 12, N(5) = 1 + 12 + 7 = 20.",
    },
    {
      id: "exp-tree-avl-4",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "What is the maximum possible edge-based height of an AVL tree containing 20 nodes?",
      options: ["4", "5", "6", "19"],
      correctOptionIndex: 1,
      answer: "5",
      explanation:
        "Since the minimum number of nodes for height 5 is N(5) = 20 and for height 6 is N(6) = 1 + 20 + 12 = 33, an AVL tree with 20 nodes can have height at most 5.",
    },
    {
      id: "exp-tree-avl-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What are the only valid Balance Factors (height(left) - height(right)) for every node in a valid AVL tree?",
      options: [
        "{0, 1}",
        "{-1, 0, 1}",
        "{-2, -1, 0, 1, 2}",
        "Any integer as long as the root has balance factor 0",
      ],
      correctOptionIndex: 1,
      answer: "{-1, 0, 1}",
      explanation:
        "By definition, an AVL tree requires |height(left) - height(right)| <= 1 at every node, so the balance factor must be -1, 0, or +1.",
    },
    {
      id: "exp-tree-avl-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In the worst case, how many rotations can a single DELETION in an AVL tree of N nodes trigger?",
      options: [
        "At most 1 single or 1 double rotation",
        "Up to O(log N) rotations along the path to the root",
        "Up to O(N) rotations",
        "Zero rotations, because deletion only recolors nodes",
      ],
      correctOptionIndex: 1,
      answer: "Up to O(log N) rotations along the path to the root",
      explanation:
        "Unlike insertion (which restores the subtree's original height after 1 single/double rotation), deletion can shrink a subtree's height, propagating imbalances all the way up to the root in O(log N) steps.",
    },
  ],

  "dsa-tree-avl-rotations": [
    {
      id: "exp-tree-avl-rotations-3",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "You insert [30, 10, 20] into an initially empty AVL tree. Which imbalance case occurs at node 30, and what is the resulting root after rebalancing?",
      options: [
        "LL imbalance; root becomes 10",
        "LR imbalance (Left-Right); root becomes 20",
        "RL imbalance (Right-Left); root becomes 20",
        "RR imbalance; root becomes 30",
      ],
      correctOptionIndex: 1,
      answer: "LR imbalance (Left-Right); root becomes 20",
      explanation:
        "10 goes left of 30, and 20 goes right of 10, creating a Left-Right (LR) imbalance at 30. Left-rotating 10 then right-rotating 30 makes 20 the root with children 10 and 30.",
    },
    {
      id: "exp-tree-avl-rotations-4",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Insert [10, 20, 30, 40, 50, 25] sequentially into an initially empty AVL tree. What is the root of the final AVL tree?",
      options: ["20", "25", "30", "40"],
      correctOptionIndex: 2,
      answer: "30",
      explanation:
        "10, 20, 30 -> RR at 10 -> root 20 (10, 30). Insert 40, 50 -> RR at 30 -> 40 (30, 50) as right child of 20. Insert 25 -> goes left of 30; now 20 has BF = 1 - 3 = -2 (RL imbalance via 40->30). Rotating RL around 20 promotes 30 to root (left: 20 with 10, 25; right: 40 with 50).",
    },
    {
      id: "exp-tree-avl-rotations-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "When does an RL (Right-Left) double rotation occur in an AVL tree?",
      options: [
        "When a node has balance factor +2 and its left child has balance factor -1",
        "When a node has balance factor -2 and its right child has balance factor +1",
        "When a node has balance factor -2 and its right child has balance factor -1",
        "When both children have balance factor 0",
      ],
      correctOptionIndex: 1,
      answer:
        "When a node has balance factor -2 and its right child has balance factor +1",
      explanation:
        "Using BF = height(left) - height(right), BF = -2 means right-heavy, and right child having BF = +1 means its left subtree is taller—the Right-Left (RL) zig-zag case.",
    },
    {
      id: "exp-tree-avl-rotations-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Does a single left or right rotation in an AVL tree preserve the BST inorder sequence?",
      options: [
        "No, rotations change the inorder sequence",
        "Yes, rotations preserve the exact inorder sequence while changing parent-child heights",
        "Only right rotations preserve inorder; left rotations reverse it",
        "Only double rotations preserve inorder",
      ],
      correctOptionIndex: 1,
      answer:
        "Yes, rotations preserve the exact inorder sequence while changing parent-child heights",
      explanation:
        "Every tree rotation is a local structural change that keeps the relative left-to-right order of all nodes and subtrees intact, so the inorder traversal is strictly unchanged.",
    },
  ],

  "dsa-tree-red-black": [
    {
      id: "exp-tree-red-black-3",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Which of the following is NOT one of the 5 defining invariants of a valid Red-Black Tree?",
      options: [
        "Every node is either RED or BLACK",
        "The root is always BLACK",
        "No two RED nodes can be adjacent (a RED node cannot have a RED child)",
        "Every node's left and right subtrees have heights differing by at most 1",
      ],
      correctOptionIndex: 3,
      answer:
        "Every node's left and right subtrees have heights differing by at most 1",
      explanation:
        "Height difference <= 1 is the AVL invariant, not the Red-Black invariant. A Red-Black tree instead requires equal black-height on all root-to-NIL paths, allowing one path to be up to twice as long as another.",
    },
    {
      id: "exp-tree-red-black-4",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "If a Red-Black tree has black-height bh = 3 (counting BLACK nodes from root's children down to NIL leaves, excluding root or counting NIL as black—using standard CLRS definition where bh(x) counts black nodes on path from x to leaf excluding x), what is the minimum number of internal nodes in the tree?",
      options: ["3", "7", "15", "31"],
      correctOptionIndex: 1,
      answer: "7",
      explanation:
        "By the Red-Black subtree lemma, any subtree rooted at node x with black-height bh(x) has at least 2^(bh(x)) - 1 internal nodes. For bh = 3, 2^3 - 1 = 7 (an all-black complete tree of 3 levels).",
    },
    {
      id: "exp-tree-red-black-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "During Red-Black Tree insertion, when a newly inserted RED node has a RED parent AND a RED uncle, what action is taken?",
      options: [
        "Perform a single rotation immediately without recoloring",
        "Recolor parent and uncle to BLACK, recolor grandparent to RED, and move the check up to grandparent",
        "Delete the uncle node",
        "Recolor the newly inserted node to BLACK and stop",
      ],
      correctOptionIndex: 1,
      answer:
        "Recolor parent and uncle to BLACK, recolor grandparent to RED, and move the check up to grandparent",
      explanation:
        "The RED-uncle case (Case 1) is resolved purely by recoloring (parent & uncle -> BLACK, grandparent -> RED), preserving black-height and pushing any potential red-red violation up to the grandparent.",
    },
    {
      id: "exp-tree-red-black-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "What is the maximum height of a Red-Black Tree with N internal nodes?",
      options: [
        "log2(N)",
        "1.44 * log2(N + 2)",
        "2 * log2(N + 1)",
        "N",
      ],
      correctOptionIndex: 2,
      answer: "2 * log2(N + 1)",
      explanation:
        "Since at least half the nodes on any root-to-NIL path must be BLACK (no two consecutive REDs) and N >= 2^bh - 1, we have bh <= log2(N + 1) and height h <= 2 * bh <= 2 * log2(N + 1).",
    },
  ],

  "dsa-tree-heap": [
    {
      id: "exp-tree-heap-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "In a 0-indexed array representation of a Binary Heap, what are the indices of the parent, left child, and right child of node at index i?",
      options: [
        "Parent: i/2, Left: 2i, Right: 2i+1",
        "Parent: floor((i - 1) / 2), Left: 2i + 1, Right: 2i + 2",
        "Parent: floor(i / 2), Left: 2i + 1, Right: 2i + 2",
        "Parent: (i - 1) / 2, Left: 2i, Right: 2i + 1",
      ],
      correctOptionIndex: 1,
      answer: "Parent: floor((i - 1) / 2), Left: 2i + 1, Right: 2i + 2",
      explanation:
        "For 0-based indexing: root is at 0, its children are at 1 and 2 (2*0+1, 2*0+2), and for any i > 0, its parent is at floor((i - 1) / 2).",
    },
    {
      id: "exp-tree-heap-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "What is the time complexity of searching for an arbitrary key x in a Binary Heap of N elements?",
      options: ["O(1)", "O(log N)", "O(N)", "O(N log N)"],
      correctOptionIndex: 2,
      answer: "O(N)",
      explanation:
        "A binary heap only enforces the parent-child ordering property, not a left-vs-right BST ordering. Therefore, finding an arbitrary key requires scanning up to O(N) elements.",
    },
    {
      id: "exp-tree-heap-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which two properties define a Binary Heap?",
      options: [
        "BST ordering property and AVL balance factor",
        "Complete Binary Tree shape property and Heap-order property",
        "Full Binary Tree shape property and Red-Black coloring",
        "Strict left-to-right sorted level order",
      ],
      correctOptionIndex: 1,
      answer: "Complete Binary Tree shape property and Heap-order property",
      explanation:
        "A Binary Heap is always a Complete Binary Tree (all levels full except possibly the last, filled left-to-right) satisfying either min-heap or max-heap ordering.",
    },
    {
      id: "exp-tree-heap-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "In a Binary Heap with N = 15 elements stored in a 1-indexed array A[1..15], which indices correspond to leaf nodes?",
      options: [
        "Indices 8 through 15",
        "Indices 7 through 15",
        "Indices 9 through 15",
        "Indices 1 through 7",
      ],
      correctOptionIndex: 0,
      answer: "Indices 8 through 15",
      explanation:
        "In a 1-indexed heap of size N, internal nodes are 1..floor(N/2) = 1..7, and leaves are floor(N/2)+1..N = 8..15.",
    },
  ],

  "dsa-tree-min-heap": [
    {
      id: "exp-tree-min-heap-3",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Starting with an empty Min-Heap, you insert 10, 4, 15, 20, 1, and then perform one `extractMin()`. What is the array representation (0-indexed) of the Min-Heap right after `extractMin()`?",
      options: [
        "[4, 10, 15, 20]",
        "[4, 20, 15, 10]",
        "[1, 4, 15, 20]",
        "[4, 10, 20, 15]",
      ],
      correctOptionIndex: 0,
      answer: "[4, 10, 15, 20]",
      explanation:
        "After inserting 10, 4, 15, 20, 1, the Min-Heap is [1, 4, 15, 20, 10]. `extractMin()` removes 1, moves 10 to root: [10, 4, 15, 20], and sifts 10 down by swapping with smaller child 4 -> [4, 10, 15, 20].",
    },
    {
      id: "exp-tree-min-heap-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "You have K sorted arrays each of size M (total N = K * M elements) and want to merge them into a single sorted array using a Min-Heap. What is the optimal time complexity?",
      options: [
        "O(N log N)",
        "O(N log K)",
        "O(K log N)",
        "O(N * K)",
      ],
      correctOptionIndex: 1,
      answer: "O(N log K)",
      explanation:
        "Keep a Min-Heap of size K holding the current smallest unmerged element from each array. Each of the N elements is pushed and popped once, taking O(log K) per element, for O(N log K) total.",
    },
    {
      id: "exp-tree-min-heap-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What is the time complexity of `decreaseKey(i, newVal)` in a binary Min-Heap of N elements?",
      options: [
        "O(1)",
        "O(log N) via sift-up (bubble-up)",
        "O(log N) via sift-down",
        "O(N)",
      ],
      correctOptionIndex: 1,
      answer: "O(log N) via sift-up (bubble-up)",
      explanation:
        "Decreasing a key in a Min-Heap can only violate the heap property with its parent (not its children), so we sift it up toward the root in at most O(log N) swaps.",
    },
    {
      id: "exp-tree-min-heap-6",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "How many distinct Min-Heaps can be formed using the 4 distinct keys {1, 2, 3, 4}?",
      options: ["2", "3", "4", "6"],
      correctOptionIndex: 1,
      answer: "3",
      explanation:
        "1 must be at the root (index 0). Index 1 (left child) has a subtree of size 2, and index 2 (right child) has a subtree of size 1. Choose 2 of the remaining 3 keys for the left subtree: C(3, 2) = 3 ways (for each choice, the smaller key must sit at index 1 and the larger at index 3).",
    },
  ],

  "dsa-tree-max-heap": [
    {
      id: "exp-tree-max-heap-3",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Given the Max-Heap [95, 80, 70, 50, 60, 40, 30], what is the array after inserting 85?",
      options: [
        "[95, 85, 70, 80, 60, 40, 30, 50]",
        "[95, 80, 85, 50, 60, 40, 30, 70]",
        "[95, 80, 70, 85, 60, 40, 30, 50]",
        "[85, 95, 80, 70, 50, 60, 40, 30]",
      ],
      correctOptionIndex: 0,
      answer: "[95, 85, 70, 80, 60, 40, 30, 50]",
      explanation:
        "85 is appended at index 7 (left child of 50 at index 3). 85 > 50 -> swap (index 3). 85 > 80 (parent at index 1) -> swap (index 1). 85 < 95 (root) -> stop. Result: [95, 85, 70, 80, 60, 40, 30, 50].",
    },
    {
      id: "exp-tree-max-heap-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which of the following 0-indexed arrays represents a valid Max-Heap?",
      options: [
        "[50, 40, 30, 35, 45, 20]",
        "[50, 45, 30, 35, 40, 20]",
        "[50, 30, 45, 35, 40, 20]",
        "[50, 45, 30, 20, 40, 35]",
      ],
      correctOptionIndex: 1,
      answer: "[50, 45, 30, 35, 40, 20]",
      explanation:
        "In [50, 45, 30, 35, 40, 20]: 50 >= 45, 30; 45 >= 35, 40; 30 >= 20. Option 0 fails at 40 < 45; Option 2 fails at 30 < 35; Option 3 fails at 30 < 35.",
    },
    {
      id: "exp-tree-max-heap-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "Suppose you want to delete an arbitrary element at index i (not the root) from a Max-Heap of N elements. What is the standard O(log N) way to do it?",
      options: [
        "Set A[i] = -infinity and sift down",
        "Replace A[i] with the last element A[N-1], decrement size, and either sift up or sift down as needed",
        "Shift all elements A[i+1..N-1] left by one",
        "Rebuild the entire heap from scratch",
      ],
      correctOptionIndex: 1,
      answer:
        "Replace A[i] with the last element A[N-1], decrement size, and either sift up or sift down as needed",
      explanation:
        "Replacing A[i] with A[N-1] preserves the Complete Binary Tree shape. Since A[N-1] could be larger than A[parent(i)] or smaller than A[child], checking both directions (sift-up if larger than parent, else sift-down) restores the Max-Heap in O(log N).",
    },
    {
      id: "exp-tree-max-heap-6",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "In a Max-Heap of 10 distinct elements, where can the MINIMUM element be located?",
      options: [
        "Only at the last index (index 9)",
        "Only at index 1 or index 2",
        "At any leaf node (indices 5 through 9)",
        "At any internal node",
      ],
      correctOptionIndex: 2,
      answer: "At any leaf node (indices 5 through 9)",
      explanation:
        "Every internal node is strictly greater than its children in a Max-Heap of distinct elements, so the minimum element cannot be an internal node—it must be one of the leaves (indices floor(10/2) = 5 through 9).",
    },
  ],

  "dsa-tree-heapify": [
    {
      id: "exp-tree-heapify-3",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Compare building a heap of N elements via bottom-up `buildHeap` (Floyd's algorithm) vs inserting N elements one by one into an initially empty heap.",
      options: [
        "Both take Theta(N log N) worst-case time",
        "Bottom-up buildHeap takes O(N) worst-case time; N sequential insertions take O(N log N) worst-case time",
        "Bottom-up buildHeap takes O(N log N); N sequential insertions take O(N)",
        "Both take O(N) worst-case time",
      ],
      correctOptionIndex: 1,
      answer:
        "Bottom-up buildHeap takes O(N) worst-case time; N sequential insertions take O(N log N) worst-case time",
      explanation:
        "In bottom-up buildHeap, most nodes are near the bottom and sift down very few levels, summing to <= 2N comparisons (O(N)). Sequential insertions into an empty heap can sift up log(i) levels for each element, taking Theta(N log N) in the worst case (e.g., sorted input into a Max-Heap).",
    },
    {
      id: "exp-tree-heapify-4",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Given the 0-indexed array [3, 9, 2, 1, 4, 5], what is the resulting Max-Heap after running bottom-up `buildMaxHeap`?",
      options: [
        "[9, 4, 5, 1, 3, 2]",
        "[9, 5, 4, 3, 1, 2]",
        "[9, 4, 2, 1, 3, 5]",
        "[9, 3, 5, 1, 4, 2]",
      ],
      correctOptionIndex: 0,
      answer: "[9, 4, 5, 1, 3, 2]",
      explanation:
        "N=6, start at i=2: heapify(2) swaps 2 and 5 -> [3, 9, 5, 1, 4, 2]. i=1: 9 >= 1, 4 -> no swap. i=0: swap 3 and 9 -> [9, 3, 5, 1, 4, 2], then sift 3 down at i=1: swap 3 and 4 -> [9, 4, 5, 1, 3, 2].",
    },
    {
      id: "exp-tree-heapify-5",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "In Floyd's bottom-up `buildMaxHeap` on a complete binary tree of N = 2^h - 1 nodes, what is the exact tight upper bound on the total number of edges traversed (swaps) across all `heapify` calls?",
      options: [
        "N - log2(N + 1)",
        "N * log2(N)",
        "2 * N",
        "N / 2",
      ],
      correctOptionIndex: 0,
      answer: "N - log2(N + 1)",
      explanation:
        "Summing height * (number of nodes at that height) over all levels gives sum_{k=1..h-1} k * 2^(h-1-k) = 2^h - 1 - h = N - log2(N + 1) swaps.",
    },
    {
      id: "exp-tree-heapify-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A developer implements `buildMaxHeap` by looping `i` from `0` UP TO `floor(N/2) - 1` instead of DOWN FROM `floor(N/2) - 1` to `0`, calling `siftDown(i)` at each step. What goes wrong?",
      options: [
        "It still works correctly and runs in O(N)",
        "It fails to produce a valid Max-Heap because `siftDown(i)` assumes both child subtrees are already valid heaps",
        "It causes an out-of-bounds array access",
        "It produces a Min-Heap instead",
      ],
      correctOptionIndex: 1,
      answer:
        "It fails to produce a valid Max-Heap because `siftDown(i)` assumes both child subtrees are already valid heaps",
      explanation:
        "`siftDown(i)` only restores the heap property when the left and right subtrees of i are already heaps. Running top-down violates this precondition and can leave larger keys trapped below.",
    },
  ],

  "dsa-tree-heap-sort": [
    {
      id: "exp-tree-heap-sort-3",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Why is Heap Sort generally slower in practice than Quick Sort despite having a better O(N log N) worst-case time complexity?",
      options: [
        "Heap Sort uses O(N) extra memory",
        "Heap Sort has poor CPU cache locality because parent-child jumps (i -> 2i+1) access non-contiguous memory",
        "Heap Sort cannot sort negative integers",
        "Heap Sort's best-case time is O(N^2)",
      ],
      correctOptionIndex: 1,
      answer:
        "Heap Sort has poor CPU cache locality because parent-child jumps (i -> 2i+1) access non-contiguous memory",
      explanation:
        "Quick Sort scans contiguous subarrays sequentially, maximizing cache hits, whereas Heap Sort jumps across indices i -> 2i+1 -> 4i+3, causing frequent cache misses.",
    },
    {
      id: "exp-tree-heap-sort-4",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What is the best-case, average-case, and worst-case time complexity of Heap Sort on an array of N distinct elements?",
      options: [
        "Best: O(N), Average: O(N log N), Worst: O(N log N)",
        "Best: O(N log N), Average: O(N log N), Worst: O(N log N)",
        "Best: O(N log N), Average: O(N log N), Worst: O(N^2)",
        "Best: O(N), Average: O(N), Worst: O(N log N)",
      ],
      correctOptionIndex: 1,
      answer: "Best: O(N log N), Average: O(N log N), Worst: O(N log N)",
      explanation:
        "Even on an already-sorted array of distinct elements, Heap Sort builds the heap and performs N-1 extractions, each sifting a leaf down O(log N) levels, giving Theta(N log N) in all cases.",
    },
    {
      id: "exp-tree-heap-sort-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Is standard in-place Heap Sort a stable sorting algorithm?",
      options: [
        "Yes, because buildHeap preserves relative order",
        "No, because long-distance swaps between root and the end of the heap can reorder equal keys",
        "Yes, if implemented iteratively instead of recursively",
        "Only when using a Min-Heap",
      ],
      correctOptionIndex: 1,
      answer:
        "No, because long-distance swaps between root and the end of the heap can reorder equal keys",
      explanation:
        "Swapping A[0] with A[heapSize - 1] and sifting down moves elements across arbitrary distances without preserving the original relative order of equal keys.",
    },
    {
      id: "exp-tree-heap-sort-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "In C++'s `std::sort` (Introsort), why does the algorithm switch from Quick Sort to Heap Sort when recursion depth exceeds 2 * log2(N)?",
      options: [
        "To make `std::sort` stable",
        "To guarantee O(N log N) worst-case time and O(1) extra space while avoiding Quick Sort's O(N^2) worst case",
        "To improve cache locality on small arrays",
        "Because Heap Sort is faster than Insertion Sort on 10 elements",
      ],
      correctOptionIndex: 1,
      answer:
        "To guarantee O(N log N) worst-case time and O(1) extra space while avoiding Quick Sort's O(N^2) worst case",
      explanation:
        "Introsort combines Quick Sort's average-case speed with Heap Sort's guaranteed O(N log N) worst-case bound and O(1) in-place space when pathological pivots cause deep recursion.",
    },
  ],

  "dsa-tree-trie": [
    {
      id: "exp-tree-trie-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What is the time complexity to search for a string of length L in a Trie containing N strings over an alphabet of size Sigma (using an array of size Sigma per node)?",
      options: [
        "O(L * log N)",
        "O(L)",
        "O(N * L)",
        "O(L * Sigma)",
      ],
      correctOptionIndex: 1,
      answer: "O(L)",
      explanation:
        "With a direct-indexed child array of size Sigma at each node, each character transition takes O(1) time, so searching a string of length L takes O(L) time—completely independent of N.",
    },
    {
      id: "exp-tree-trie-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "Why might a naive Trie with a fixed 26-element pointer array per node be problematic for storing 100,000 long, non-overlapping strings?",
      options: [
        "Lookup time degrades to O(N)",
        "Memory overhead explodes because most of the 26 child pointers per node are null",
        "Tries cannot store strings of different lengths",
        "Deletion becomes impossible",
      ],
      correctOptionIndex: 1,
      answer:
        "Memory overhead explodes because most of the 26 child pointers per node are null",
      explanation:
        "Each node allocates 26 pointers (208 bytes on 64-bit systems) even if it has only 1 child. Compressed Tries (Radix/Patricia trees) or hash-map/sorted-array child maps mitigate this.",
    },
    {
      id: "exp-tree-trie-5",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A Trie stores 'apple' and 'app'. A developer deletes 'app' by freeing all nodes along the path 'a' -> 'p' -> 'p'. What bug occurs?",
      options: [
        "Memory leak on 'a'",
        "The prefix nodes for 'apple' are destroyed, breaking lookup for 'apple'",
        "'app' still returns true on search",
        "The root node becomes marked as end-of-word",
      ],
      correctOptionIndex: 1,
      answer:
        "The prefix nodes for 'apple' are destroyed, breaking lookup for 'apple'",
      explanation:
        "When deleting 'app', you must only unmark `isEndOfWord` at the second 'p' and only free nodes bottom-up if they have NO children and `isEndOfWord == false`.",
    },
    {
      id: "exp-tree-trie-6",
      type: "Multi-Concept",
      difficulty: "Advanced",
      question:
        "Which data structure solves 'Maximum XOR of Two Numbers in an Array' in O(N * B) time (where B is the bit-width, e.g., 32)?",
      options: [
        "A Binary Max-Heap",
        "A Bitwise Trie (binary trie of 0/1 bits from MSB to LSB)",
        "A Fenwick Tree",
        "An AVL Tree",
      ],
      correctOptionIndex: 1,
      answer: "A Bitwise Trie (binary trie of 0/1 bits from MSB to LSB)",
      explanation:
        "Inserting each number's 32-bit binary representation (MSB to LSB) into a 2-child Trie lets you greedily pick the opposite bit at each level in O(B) = O(1) time per number.",
    },
  ],

  "dsa-tree-segment": [
    {
      id: "exp-tree-segment-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What are the time complexities of (1) building a Segment Tree from an array of N elements, (2) a point update, and (3) a range query?",
      options: [
        "Build: O(N log N), Update: O(log N), Query: O(log N)",
        "Build: O(N), Update: O(log N), Query: O(log N)",
        "Build: O(N), Update: O(1), Query: O(log N)",
        "Build: O(N), Update: O(N), Query: O(1)",
      ],
      correctOptionIndex: 1,
      answer: "Build: O(N), Update: O(log N), Query: O(log N)",
      explanation:
        "A Segment Tree has 2N - 1 nodes, so bottom-up or recursive construction visits each node once in O(N). Both point updates and range queries visit at most O(log N) nodes.",
    },
    {
      id: "exp-tree-segment-4",
      type: "Conceptual",
      difficulty: "Advanced",
      question:
        "Why is Lazy Propagation used in a Segment Tree?",
      options: [
        "To reduce memory from 4N to N",
        "To support RANGE updates (e.g., add +5 to all elements in [L, R]) in O(log N) instead of O(N)",
        "To allow dynamic insertion of new elements at arbitrary indices",
        "To make point queries run in O(1) time",
      ],
      correctOptionIndex: 1,
      answer:
        "To support RANGE updates (e.g., add +5 to all elements in [L, R]) in O(log N) instead of O(N)",
      explanation:
        "Without lazy propagation, updating a range [L, R] would touch O(N) leaves. Lazy propagation defers updates on completely covered segments and pushes them down only when needed, keeping range updates O(log N).",
    },
    {
      id: "exp-tree-segment-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "During a range query [L, R] on a Segment Tree of size N, at most how many nodes are visited at ANY single level of the tree?",
      options: ["1", "2", "4", "log2(N)"],
      correctOptionIndex: 2,
      answer: "4",
      explanation:
        "At any level, at most 2 nodes can be partially overlapped (near L and near R) and at most 2 more can be completely covered siblings before returning, bounding visited nodes per level to 4 (hence O(4 log N) = O(log N) total).",
    },
    {
      id: "exp-tree-segment-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which property MUST the combine operation (e.g., +, min, max, gcd) satisfy to be valid in a standard Segment Tree?",
      options: [
        "It must be invertible (have an inverse like subtraction)",
        "It must be associative: (a op b) op c = a op (b op c)",
        "It must be strictly increasing",
        "It must be a bitwise operation",
      ],
      correctOptionIndex: 1,
      answer: "It must be associative: (a op b) op c = a op (b op c)",
      explanation:
        "Segment Trees combine disjoint sub-intervals into larger intervals, which requires associativity (forming a monoid with an identity element), NOT invertibility (unlike Fenwick Trees).",
    },
  ],

  "dsa-tree-fenwick": [
    {
      id: "exp-tree-fenwick-3",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "In a 1-based Fenwick Tree (Binary Indexed Tree), what does `i & (-i)` compute, and how is it used in `prefixSum(i)`?",
      options: [
        "It computes the highest set bit of i, and is added to i",
        "It isolates the lowest set bit (LSB) of i, and is subtracted from i (`i -= i & -i`) until i == 0",
        "It computes i / 2, and is multiplied by 2",
        "It clears all bits except the sign bit",
      ],
      correctOptionIndex: 1,
      answer:
        "It isolates the lowest set bit (LSB) of i, and is subtracted from i (`i -= i & -i`) until i == 0",
      explanation:
        "In two's complement, `i & (-i)` isolates the least significant 1-bit of i. `prefixSum(i)` accumulates `bit[i]` and strips the LSB (`i -= i & -i`) to jump to the next disjoint prefix range.",
    },
    {
      id: "exp-tree-fenwick-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "In a 1-based Fenwick Tree of size N = 16, which range of original array indices A[l..r] does `bit[12]` store the sum of?",
      options: [
        "A[1..12]",
        "A[9..12]",
        "A[11..12]",
        "A[12..12]",
      ],
      correctOptionIndex: 1,
      answer: "A[9..12]",
      explanation:
        "12 in binary is 1100_2, so its lowest set bit is 100_2 = 4. Therefore, `bit[12]` covers 4 elements ending at 12: A[12 - 4 + 1 .. 12] = A[9..12].",
    },
    {
      id: "exp-tree-fenwick-5",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "How does a Fenwick Tree compare to a Segment Tree for dynamic prefix/range sum queries on an array of size N?",
      options: [
        "Fenwick Tree uses 4N space; Segment Tree uses N space",
        "Fenwick Tree uses N + 1 space and has smaller constant factors; Segment Tree uses up to 4N space",
        "Fenwick Tree has O(N) point updates; Segment Tree has O(log N)",
        "Fenwick Tree cannot answer range sum queries [L, R]",
      ],
      correctOptionIndex: 1,
      answer:
        "Fenwick Tree uses N + 1 space and has smaller constant factors; Segment Tree uses up to 4N space",
      explanation:
        "A Fenwick Tree requires only a single 1-indexed array of size N + 1 and simple bitwise loops, making it roughly 4x more memory-efficient and faster in practice than a recursive Segment Tree for invertible prefix operations.",
    },
    {
      id: "exp-tree-fenwick-6",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "How do you compute a range sum `sum(L, R)` (1-indexed) using a Fenwick Tree?",
      options: [
        "prefixSum(R) + prefixSum(L)",
        "prefixSum(R) - prefixSum(L - 1)",
        "prefixSum(R) - prefixSum(L)",
        "bit[R] - bit[L - 1]",
      ],
      correctOptionIndex: 1,
      answer: "prefixSum(R) - prefixSum(L - 1)",
      explanation:
        "Because addition has an inverse (subtraction), the sum over [L, R] is `prefixSum(R) - prefixSum(L - 1)` in 2 * O(log N) = O(log N) time.",
    },
  ],
};
