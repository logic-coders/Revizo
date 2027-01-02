import type { CoreCSSubConceptUnit } from "@/types/core-cs";

export const TREE_EXTRA_3_UNITS: Record<string, CoreCSSubConceptUnit[]> = {
  "dsa-tree-bst-validate": [
    {
      id: "su-t3a-1",
      title: "Local `left < root < right` Check Bug & Counterexample",
      summary: [
        "- Checking only `node.left.val < node.val < node.right.val` at each node is **insufficient** for BST validity.",
        "- A node deep inside the left subtree can be smaller than its immediate parent yet **greater than the global root**, violating the global BST invariant.",
        "- Every node in `root.left` must be strictly less than `root.val`, and every node in `root.right` must be strictly greater than `root.val`.",
      ].join("\n"),
      keyTrap: "A tree where every node satisfies `left.val < node.val < right.val` locally can still fail global BST ordering.",
      mcq: {
        id: "su-t3a-q1",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Consider a binary tree with root `10`, left child `5`, right child `15`, and `5` having right child `12`. Why does a naive check `left.val < node.val < right.val` wrongly return `true`?",
        options: [
          "Because `12 > 5` is locally valid at node `5`, even though `12 > 10` violates the root's left-subtree upper bound",
          "Because `15` has no children, so the recursion terminates early at the right subtree",
          "Because `5 < 10 < 15` is only checked when the tree is complete",
          "Because BSTs allow any node in the left subtree to exceed the root if it is a right child",
        ],
        correctOptionIndex: 0,
        answer:
          "Because `12 > 5` is locally valid at node `5`, even though `12 > 10` violates the root's left-subtree upper bound",
        explanation:
          "At root `10`, `5 < 10 < 15` holds. At node `5`, `5 < 12` holds locally. However, `12` lies in the left subtree of `10`, where every key must be `< 10`.",
        optionExplanations: [
          "Correct: `12` satisfies its immediate parent `5` (`5 < 12`) but violates ancestor `10` (`12 < 10` is false).",
          "Leaf nodes return `true` as a base case; that is expected and not the bug.",
          "Local parent-child comparison does not depend on completeness.",
          "No node in the left subtree of `10` may be greater than `10`.",
        ],
      },
    },
    {
      id: "su-t3a-2",
      title: "Top-Down `[min, max]` Range Invariant",
      summary: [
        "- Pass an allowed open interval `(minBound, maxBound)` down the recursion from root `(-∞, +∞)`.",
        "- Moving to `node.left` narrows the upper bound: `(minBound, node.val)`.",
        "- Moving to `node.right` narrows the lower bound: `(node.val, maxBound)`; time is `O(n)` and stack space is `O(h)`.",
      ].join("\n"),
      codeSnippet: {
        language: "java",
        code: "boolean isValid(Node root, long min, long max) {\n  if (root == null) return true;\n  if (root.val <= min || root.val >= max) return false;\n  return isValid(root.left, min, root.val)\n      && isValid(root.right, root.val, max);\n}",
      },
      keyTrap: "Always narrow `max` to `root.val` when going left and `min` to `root.val` when going right—never widen inherited bounds.",
      mcq: {
        id: "su-t3a-q2",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In top-down BST validation starting with `(-∞, +∞)` at root `20`, we move right to `30`, then left to `25`. What valid open interval `(min, max)` is enforced at node `25`?",
        options: ["(-∞, 30)", "(20, 30)", "(20, +∞)", "(25, 30)"],
        correctOptionIndex: 1,
        answer: "(20, 30)",
        explanation:
          "At root `20`: `(-∞, +∞)`. Going right to `30` sets `min = 20` -> `(20, +∞)`. Going left to `25` sets `max = 30` -> `(20, 30)`.",
        optionExplanations: [
          "Loses the lower bound `20` inherited from going right at the root.",
          "Correct: `min` comes from ancestor `20` (went right) and `max` from parent `30` (went left).",
          "Fails to tighten `max` to `30` on the left branch.",
          "The bound at a node is determined by its ancestors, not its own value.",
        ],
      },
    },
    {
      id: "su-t3a-3",
      title: "Strict Inequality `<` vs `<=` Duplicate Rule",
      summary: [
        "- Standard textbook/exam BST definition requires **strict** ordering: `left < root < right` (no duplicate keys).",
        "- Using `root.val < min || root.val > max` instead of `<=` and `>=` falsely accepts duplicates equal to an ancestor.",
        "- If a problem allows duplicates (e.g., `left <= root < right`), only one side permits equality—never both.",
      ].join("\n"),
      keyTrap: "Using `< min` or `> max` instead of `<= min` or `>= max` silently allows duplicate keys along a branch.",
      mcq: {
        id: "su-t3a-q3",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Under the strict BST definition (no duplicates allowed), a tree has root `10` and left child `10`. What happens if the range check uses `if (node.val < min || node.val > max) return false;`?",
        options: [
          "It throws a `NullPointerException` on the leaf",
          "It correctly rejects the tree as invalid",
          "It wrongly accepts the tree because `10 > 10` is `false`",
          "It enters infinite recursion on the left child",
        ],
        correctOptionIndex: 2,
        answer: "It wrongly accepts the tree because `10 > 10` is `false`",
        explanation:
          "At the left child `10`, `max` is `10`. Evaluating `10 > 10` yields `false`, so the duplicate is wrongly accepted. The strict check must be `node.val >= max`.",
        optionExplanations: [
          "Null children hit the base case `if (node == null) return true;` safely.",
          "It fails to reject the duplicate because `>` is not `>=`.",
          "Correct: `node.val == max` slips past `node.val > max`.",
          "The left child's own children are `null`, so recursion terminates normally.",
        ],
      },
    },
    {
      id: "su-t3a-4",
      title: "`INT_MIN` / `INT_MAX` and `long` Boundary Trap",
      summary: [
        "- Using `Integer.MIN_VALUE` and `Integer.MAX_VALUE` as initial `min`/`max` fails when a valid BST contains `INT_MIN` or `INT_MAX` as node keys.",
        "- With strict `node.val <= min || node.val >= max`, a single-node tree `[2147483647]` fails because `INT_MAX >= INT_MAX` is `true`.",
        "- Fix: pass `Long.MIN_VALUE` / `Long.MAX_VALUE` (64-bit `long`) or nullable `Integer` bounds (`null` represents `±∞`).",
      ].join("\n"),
      keyTrap: "Initializing bounds with 32-bit `INT_MIN`/`INT_MAX` rejects valid single-node BSTs storing `2147483647` or `-2147483648`.",
      mcq: {
        id: "su-t3a-q4",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does `isValid(root, Integer.MIN_VALUE, Integer.MAX_VALUE)` with `if (root.val <= min || root.val >= max) return false;` fail on a valid 1-node tree `[2147483647]`?",
        options: [
          "Because `2147483647` overflows 32-bit signed `int` when stored in `Node.val`",
          "Because `Integer.MIN_VALUE` is larger than `0` in two's complement",
          "Because `root.left` is evaluated before checking `root.val`",
          "Because `root.val >= max` evaluates `2147483647 >= 2147483647` to `true`",
        ],
        correctOptionIndex: 3,
        answer: "Because `root.val >= max` evaluates `2147483647 >= 2147483647` to `true`",
        explanation:
          "`2147483647` equals `Integer.MAX_VALUE`, so `root.val >= max` triggers `false` even though a 1-node tree is always a valid BST. Using `long` bounds (`Long.MIN_VALUE`, `Long.MAX_VALUE`) solves this.",
        optionExplanations: [
          "`2147483647` is `2^31 - 1`, which fits in a 32-bit signed `int`.",
          "`Integer.MIN_VALUE` is `-2147483648`, which is negative.",
          "The boundary check runs before the recursive calls.",
          "Correct: equality with the sentinel `INT_MAX` triggers false rejection.",
        ],
      },
    },
    {
      id: "su-t3a-5",
      title: "Inorder Strictly Increasing Property (`O(1)` Space with `prev`)",
      summary: [
        "- A binary tree is a valid strict BST **if and only if** its inorder traversal (`Left -> Root -> Right`) is **strictly increasing**.",
        "- Instead of storing the full `O(n)` inorder array, maintain a single `prev` pointer/reference to the previously visited node.",
        "- With **Morris Inorder Traversal** + `prev`, BST validation runs in `O(n)` time and `O(1)` auxiliary space (recursive/iterative stack uses `O(h)`).",
      ].join("\n"),
      keyTrap: "Do not initialize `prev` to `INT_MIN`; initialize `prev = null` (or a boolean `hasPrev`) so `INT_MIN` keys are handled safely.",
      mcq: {
        id: "su-t3a-q5",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the minimum auxiliary space complexity to validate a BST of `n` nodes and height `h` using inorder traversal with a `prev` pointer?",
        options: [
          "`O(1)` using Morris inorder traversal, or `O(h)` using recursion/explicit stack",
          "`O(n)` always, because all visited nodes must be compared",
          "`O(log n)` always, even for skewed trees",
          "`O(n^2)` because each node is compared with all previous nodes",
        ],
        correctOptionIndex: 0,
        answer: "`O(1)` using Morris inorder traversal, or `O(h)` using recursion/explicit stack",
        explanation:
          "Tracking only `prev` avoids storing the `O(n)` traversal array. Standard recursion or an explicit stack uses `O(h)` space, while Morris traversal threads right pointers temporarily for `O(1)` auxiliary space.",
        optionExplanations: [
          "Correct: `prev` holds only 1 node, and Morris traversal eliminates the `O(h)` stack.",
          "Storing the full array is unnecessary when only `prev` is needed.",
          "In a skewed tree (`h = n`), recursion/stack uses `O(n)` space, not `O(log n)`.",
          "Each node is compared only with its immediate inorder predecessor `prev`.",
        ],
      },
    },
    {
      id: "su-t3a-6",
      title: "Recovering Two Swapped Nodes in a BST",
      summary: [
        "- If exactly two nodes in a BST are swapped, the inorder sequence shows either **1** inversion (adjacent nodes in inorder) or **2** inversions (non-adjacent).",
        "- Scan inorder with `prev`: at the **first** violation (`prev.val >= curr.val`), record `first = prev` and `second = curr`.",
        "- At a **second** violation (if any), update `second = curr`; finally swap `first.val` and `second.val` in `O(n)` time.",
      ].join("\n"),
      keyTrap: "When the two swapped nodes are adjacent in inorder (only 1 inversion), `second` must already be set to `curr` at the first violation.",
      mcq: {
        id: "su-t3a-q6",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A valid BST's inorder sequence was `[1, 2, 3, 4, 5]`. After swapping two nodes, the inorder sequence becomes `[1, 4, 3, 2, 5]`. Which pair of `(first, second)` nodes is identified by the inorder scan?",
        options: [
          "`first = 4, second = 3`",
          "`first = 4, second = 2`",
          "`first = 3, second = 2`",
          "`first = 1, second = 5`",
        ],
        correctOptionIndex: 1,
        answer: "`first = 4, second = 2`",
        explanation:
          "In `[1, 4, 3, 2, 5]`: first inversion is `(4, 3)` -> `first = 4, second = 3`. Second inversion is `(3, 2)` -> `second` updates to `2`. Swapping `4` and `2` restores `[1, 2, 3, 4, 5]`.",
        optionExplanations: [
          "Misses the second inversion `(3, 2)` which updates `second` from `3` to `2`.",
          "Correct: `first` is the larger element of the first drop (`4`), and `second` is the smaller element of the second drop (`2`).",
          "Takes `first` from the second inversion instead of the first.",
          "Neither `1` nor `5` participates in an inversion.",
        ],
      },
    },
    {
      id: "su-t3a-7",
      title: "Valid BST from Preorder Using Monotonic Stack",
      summary: [
        "- A sequence `pre[]` of `n` distinct keys can be the **preorder** traversal of a BST iff no element after a right-branch pop is smaller than the popped `lowerBound`.",
        "- Maintain a decreasing stack of ancestors and `lowerBound = -∞`. For each `x` in `pre`: if `x < lowerBound`, return `false`.",
        "- While `!stack.isEmpty() && x > stack.peek()`, pop into `lowerBound = stack.pop()`, then push `x`. Runs in `O(n)` time and `O(n)` space.",
      ].join("\n"),
      keyTrap: "Once a node `p` is popped because we entered its right subtree, `lowerBound` becomes `p`—any later key `< p` violates BST ordering.",
      mcq: {
        id: "su-t3a-q7",
        type: "Code-Tracing",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which of the following sequences CANNOT be the preorder traversal of any valid Binary Search Tree?",
        options: [
          "`[5, 2, 1, 3, 6]`",
          "`[40, 30, 35, 80, 100]`",
          "`[5, 2, 6, 1, 7]`",
          "`[10, 5, 1, 7, 40, 50]`",
        ],
        correctOptionIndex: 2,
        answer: "`[5, 2, 6, 1, 7]`",
        explanation:
          "Trace `[5, 2, 6, 1, 7]`: push `5`, push `2`. On `6`, pop `2` then `5`, so `lowerBound = 5` (we are in `5`'s right subtree). Next element `1 < 5`, which is invalid.",
        optionExplanations: [
          "Valid BST: root `5`, left `[2, 1, 3]`, right `[6]`.",
          "Valid BST: root `40`, left `[30, 35]`, right `[80, 100]`.",
          "Correct: `1` appears after `6` (right subtree of `5`), yet `1 < 5`.",
          "Valid BST: root `10`, left `[5, 1, 7]`, right `[40, 50]`.",
        ],
      },
    },
  ],

  "dsa-tree-lca": [
    {
      id: "su-t3b-1",
      title: "LCA Definition (Node Can Be Its Own Ancestor)",
      summary: [
        "- The **Lowest Common Ancestor (LCA)** of two nodes `p` and `q` in a rooted tree `T` is the deepest node `x` that has both `p` and `q` as descendants.",
        "- By definition, **a node is considered a descendant of itself**.",
        "- Therefore, if `p` is an ancestor of `q`, then `LCA(p, q) = p`.",
      ].join("\n"),
      keyTrap: "Do not return `parent(p)` when `p` is an ancestor of `q`; `p` itself is the LCA.",
      mcq: {
        id: "su-t3b-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a binary tree rooted at `1`, node `2` is the left child of `1`, and node `4` is the left child of `2`. What is `LCA(2, 4)`?",
        options: ["1", "4", "null", "2"],
        correctOptionIndex: 3,
        answer: "2",
        explanation:
          "Since a node is an ancestor of itself, `2` is an ancestor of both `2` and `4` and is deeper than `1`. Thus `LCA(2, 4) = 2`.",
        optionExplanations: [
          "`1` is a common ancestor, but `2` is deeper (lowest).",
          "`4` is not an ancestor of `2`.",
          "Both nodes exist in the tree, so their LCA is defined.",
          "Correct: `2` is an ancestor of itself and of `4`.",
        ],
      },
    },
    {
      id: "su-t3b-2",
      title: "General Binary Tree Recursive `O(n)` Postorder",
      summary: [
        "- In a general binary tree (no BST ordering), search both subtrees recursively: `left = lca(root.left, p, q)` and `right = lca(root.right, p, q)`.",
        "- Base case: if `root == null || root == p || root == q`, return `root`.",
        "- If both `left != null` and `right != null`, `root` is the LCA; otherwise return the non-null side (`O(n)` time, `O(h)` space).",
      ].join("\n"),
      codeSnippet: {
        language: "java",
        code: "Node lca(Node root, Node p, Node q) {\n  if (root == null || root == p || root == q) return root;\n  Node L = lca(root.left, p, q);\n  Node R = lca(root.right, p, q);\n  if (L != null && R != null) return root;\n  return L != null ? L : R;\n}",
      },
      keyTrap: "This recursive pattern assumes **both `p` and `q` exist** in the tree; if `q` is missing, it returns `p` instead of `null`.",
      mcq: {
        id: "su-t3b-q2",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the standard postorder `lca(root, p, q)` function that returns `root` immediately when `root == p || root == q`, what does it return if `p` is in the tree and `q` is NOT in the tree?",
        options: [
          "`p`",
          "`null`",
          "`root`",
          "Throws a stack overflow error",
        ],
        correctOptionIndex: 0,
        answer: "`p`",
        explanation:
          "When recursion hits `p`, it immediately returns `p`. Since `q` is nowhere in the tree, the other branch returns `null`, so `L != null ? L : R` propagates `p` all the way to the top.",
        optionExplanations: [
          "Correct: returning `p` early without verifying `q` exists causes `p` to be returned.",
          "It only returns `null` if neither `p` nor `q` is found.",
          "Unless `root == p`, `root` is not returned because one side is `null`.",
          "The recursion terminates normally at `null` leaves.",
        ],
      },
    },
    {
      id: "su-t3b-3",
      title: "BST `O(h)` Split Condition (`p < root < q`)",
      summary: [
        "- In a **BST**, use key comparisons to navigate in `O(h)` time and `O(1)` iterative space (no need to visit both subtrees).",
        "- If both `p.val < root.val` and `q.val < root.val`, the LCA lies in `root.left`.",
        "- If both `p.val > root.val` and `q.val > root.val`, move to `root.right`; otherwise (split point or match), `root` is the LCA.",
      ].join("\n"),
      keyTrap: "BST LCA takes `O(h)` = `O(n)` worst-case on a skewed BST and `O(log n)` only when the BST is balanced.",
      mcq: {
        id: "su-t3b-q3",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a BST with root `20`, left child `8` (children `4, 12`), right child `22`, and `12` having children `10, 14`, what is the worst-case time complexity of finding `LCA(p, q)` in any BST of `n` nodes and height `h`?",
        options: ["`O(1)`", "`O(h)`", "`O(n log n)`", "`O(h^2)`"],
        correctOptionIndex: 1,
        answer: "`O(h)`",
        explanation:
          "Each iteration moves one level down the BST (either left or right) without backtracking, taking at most `h + 1` steps, i.e., `O(h)` time (`O(log n)` if balanced, `O(n)` if skewed).",
        optionExplanations: [
          "Requires traversing down from the root to the split node.",
          "Correct: follows a single root-to-LCA path of length at most `h`.",
          "No sorting or repeated traversals are needed.",
          "Each node on the path is visited only once.",
        ],
      },
    },
    {
      id: "su-t3b-4",
      title: "Path-Comparison Method",
      summary: [
        "- Find the root-to-`p` path and root-to-`q` path using DFS (`O(n)` time, `O(h)` space per path).",
        "- Walk both paths simultaneously from index `0` (the root) while `pathP[i] == pathQ[i]`.",
        "- The **last matching node** before the paths diverge is `LCA(p, q)`.",
      ].join("\n"),
      keyTrap: "If one path is a prefix of the other (e.g., `[1, 2]` and `[1, 2, 4]`), the loop ends at the shorter path's last node (`2`), which is the LCA.",
      mcq: {
        id: "su-t3b-q4",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given root-to-node paths `path(p) = [1, 3, 7, 12]` and `path(q) = [1, 3, 8, 15, 20]`, what is `LCA(p, q)`?",
        options: ["1", "7", "3", "8"],
        correctOptionIndex: 2,
        answer: "3",
        explanation:
          "Comparing index by index: index `0` matches (`1`), index `1` matches (`3`), index `2` diverges (`7 != 8`). The last common node is `3`.",
        optionExplanations: [
          "`1` is a common ancestor, but `3` is deeper.",
          "`7` is not on `path(q)`.",
          "Correct: `3` is the last matching node before the paths diverge.",
          "`8` is not on `path(p)`.",
        ],
      },
    },
    {
      id: "su-t3b-5",
      title: "Parent Pointers & Two-Pointer Y-Intersection",
      summary: [
        "- When nodes store `parent` pointers (no root needed), finding `LCA(p, q)` reduces to finding the **intersection of two singly linked lists**.",
        "- Two pointers `a = p`, `b = q` step upward via `.parent`; when `a` reaches `null` (above root), redirect `a = q` (and `b` to `p`).",
        "- Both pointers travel `depth(p) + depth(q) - depth(LCA)` edges and meet at `LCA(p, q)` in `O(h)` time and `O(1)` extra space.",
      ].join("\n"),
      keyTrap: "This works in `O(1)` auxiliary space without a HashSet of visited ancestors, even when `p` and `q` are at different depths.",
      mcq: {
        id: "su-t3b-q5",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a tree where every node has a `parent` pointer, you run two pointers `a = p, b = q`, advancing to `.parent` and wrapping `a` to `q` (and `b` to `p`) upon hitting `null`. What are the time and extra space complexities?",
        options: [
          "`O(n)` time, `O(n)` space",
          "`O(h^2)` time, `O(1)` space",
          "`O(log n)` time, `O(log n)` space",
          "`O(h)` time, `O(1)` space",
        ],
        correctOptionIndex: 3,
        answer: "`O(h)` time, `O(1)` space",
        explanation:
          "Each pointer traverses at most `depth(p) + depth(q) <= 2h` steps before meeting at the LCA, using only two pointer variables (`O(1)` extra space).",
        optionExplanations: [
          "Does not visit the whole tree or store a visited set.",
          "Each pointer traverses each path at most once, so `O(h)` not `O(h^2)`.",
          "In a skewed tree, `h = n`, not `log n`; also space is `O(1)`.",
          "Correct: Y-intersection trick runs in `O(h)` time and `O(1)` extra space.",
        ],
      },
    },
    {
      id: "su-t3b-6",
      title: "Binary Lifting (`2^k` Ancestor Table) for `O(log n)` Queries",
      summary: [
        "- Precompute `up[u][k]` = the `2^k`-th ancestor of node `u` using `up[u][k] = up[up[u][k-1]][k-1]` (`O(n log n)` time & space).",
        "- For `LCA(u, v)`: first lift the deeper node up by `depth[u] - depth[v]` using binary decomposition of the difference.",
        "- If `u != v`, lift both `u` and `v` together for `k = log2(n)` down to `0` whenever `up[u][k] != up[v][k]`; then return `up[u][0]` in `O(log n)` per query.",
      ].join("\n"),
      keyTrap: "Always lift from the largest `k` down to `0` when `up[u][k] != up[v][k]` so you stop **just below** the LCA, then take `up[u][0]`.",
      mcq: {
        id: "su-t3b-q6",
        type: "Technical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For a tree of `n` nodes answering `Q` online LCA queries, what are the preprocessing and per-query time complexities of **Binary Lifting**?",
        options: [
          "Preprocessing `O(n log n)`, Query `O(log n)`",
          "Preprocessing `O(n)`, Query `O(log n)`",
          "Preprocessing `O(n log n)`, Query `O(1)`",
          "Preprocessing `O(n^2)`, Query `O(1)`",
        ],
        correctOptionIndex: 0,
        answer: "Preprocessing `O(n log n)`, Query `O(log n)`",
        explanation:
          "Building the `n x ceil(log2 n)` `up` table takes `O(n log n)` time and space. Each LCA query performs at most `2 * log2(n)` jumps, taking `O(log n)` time.",
        optionExplanations: [
          "Correct: `O(n log n)` DP table build and `O(log n)` binary-jump query.",
          "Building the `2^k` ancestor table for all `n` nodes requires `O(n log n)`, not `O(n)`.",
          "`O(1)` query is Euler Tour + Sparse Table RMQ, not Binary Lifting.",
          "`O(n^2)` is brute-force pairwise precomputation.",
        ],
      },
    },
    {
      id: "su-t3b-7",
      title: "Euler Tour + RMQ for `O(1)` LCA Queries",
      summary: [
        "- Record an **Euler Tour** of length `2n - 1` (each node pushed on entry and after each child returns) along with each entry's `depth` and `first[u]` index.",
        "- `LCA(u, v)` is simply the node with **minimum depth** in the Euler Tour subarray `[first[u], first[v]]`.",
        "- With a **Sparse Table** for RMQ, preprocessing takes `O(n log n)` and each LCA query answers in **`O(1)`** time.",
      ].join("\n"),
      keyTrap: "Ensure `first[u] <= first[v]` before querying the RMQ range `[first[u], first[v]]` (swap `u` and `v` if `first[u] > first[v]`).",
      mcq: {
        id: "su-t3b-q7",
        type: "Conceptual",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the Euler Tour + Sparse Table RMQ reduction for LCA on an `n`-node tree, what is the length of the Euler tour array (recording a node on entry and after returning from each child) and the query time?",
        options: [
          "Length `n`, query time `O(log n)`",
          "Length `2n - 1`, query time `O(1)`",
          "Length `2n`, query time `O(log n)`",
          "Length `n^2`, query time `O(1)`",
        ],
        correctOptionIndex: 1,
        answer: "Length `2n - 1`, query time `O(1)`",
        explanation:
          "An `n`-node tree has `n - 1` edges; each edge is traversed twice (down and up) plus the initial root visit, giving `2(n - 1) + 1 = 2n - 1` entries. Sparse Table RMQ answers min-depth in `O(1)`.",
        optionExplanations: [
          "Length `n` omits return visits to parent nodes, which are required for the RMQ reduction.",
          "Correct: `2n - 1` tour entries and `O(1)` idempotent Sparse Table RMQ.",
          "There are `2(n - 1) + 1 = 2n - 1` entries, and Sparse Table RMQ is `O(1)`.",
          "Euler tour is linear in `n`, not quadratic.",
        ],
      },
    },
  ],

  "dsa-tree-avl-rotations": [
    {
      id: "su-t3c-1",
      title: "Balance Factor `BF = h(L) - h(R)` Invariant",
      summary: [
        "- In an **AVL tree**, every node `x` maintains `BF(x) = height(x.left) - height(x.right)` in `{-1, 0, +1}`.",
        "- Convention: `height(null) = -1` (or `0` if leaf has height `1`; the difference `h(L) - h(R)` is identical).",
        "- If `BF(x) = +2`, `x` is **left-heavy** (LL or LR); if `BF(x) = -2`, `x` is **right-heavy** (RR or RL).",
      ].join("\n"),
      keyTrap: "An AVL tree with `n` nodes has height bounded by `O(log n)` (specifically `< 1.44 log2(n + 2) - 0.328`).",
      mcq: {
        id: "su-t3c-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In an AVL tree where a leaf has height `0` and `null` has height `-1`, a node `X` has a left subtree of height `3` and a right subtree of height `1`. What is `BF(X)` and is `X` balanced?",
        options: [
          "`BF = -2`, right-heavy (unbalanced)",
          "`BF = +2`, balanced",
          "`BF = +2`, left-heavy (unbalanced)",
          "`BF = +3`, left-heavy (unbalanced)",
        ],
        correctOptionIndex: 2,
        answer: "`BF = +2`, left-heavy (unbalanced)",
        explanation:
          "`BF(X) = h(L) - h(R) = 3 - 1 = +2`. Since `|BF| > 1`, `X` is unbalanced and left-heavy (needs LL or LR rotation).",
        optionExplanations: [
          "Reverses the formula as `h(R) - h(L)`.",
          "Only `{-1, 0, +1}` are balanced; `+2` is unbalanced.",
          "Correct: `3 - 1 = +2`, violating `|BF| <= 1`.",
          "Forgot to subtract `h(R) = 1`.",
        ],
      },
    },
    {
      id: "su-t3c-2",
      title: "LL Single Right Rotation Trace",
      summary: [
        "- **LL imbalance**: `BF(z) = +2` and `BF(z.left) >= 0` (inserted into **L**eft child's **L**eft subtree).",
        "- Fix with a **single right rotation** at `z`: `y = z.left` becomes the new root of the subtree.",
        "- `z` becomes `y.right`, and `y`'s old right subtree `T2` is reattached as `z.left`.",
      ].join("\n"),
      keyTrap: "Never drop `y`'s original right subtree `T2`—it moves to `z.left` because `y < T2 < z`.",
      mcq: {
        id: "su-t3c-q2",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An AVL tree has root `30`, left child `20`, right child `40`, and `20` has left child `10` and right child `25`. After inserting `5` (causing LL imbalance at `30`), a single right rotation is performed at `30`. What are the new root and the left child of `30`?",
        options: [
          "New root `20`, left child of `30` is `10`",
          "New root `25`, left child of `30` is `20`",
          "New root `10`, left child of `30` is `25`",
          "New root `20`, left child of `30` is `25`",
        ],
        correctOptionIndex: 3,
        answer: "New root `20`, left child of `30` is `25`",
        explanation:
          "Before rotation: `30` (`BF = +2`), `20` (`BF = +1`). Right-rotating at `30` promotes `20` to root, makes `30` the right child of `20`, and moves `20`'s old right child `25` to `30.left`.",
        optionExplanations: [
          "`10` stays as `20.left`, not `30.left`.",
          "`20` becomes the root, not `25`.",
          "`10` is too deep to become the root in a single rotation at `30`.",
          "Correct: `20` becomes root and its old right child `25` becomes `30.left`.",
        ],
      },
    },
    {
      id: "su-t3c-3",
      title: "RR Single Left Rotation Trace",
      summary: [
        "- **RR imbalance**: `BF(z) = -2` and `BF(z.right) <= 0` (inserted into **R**ight child's **R**ight subtree).",
        "- Fix with a **single left rotation** at `z`: `y = z.right` becomes the new root.",
        "- `z` becomes `y.left`, and `y`'s old left subtree `T2` is reattached as `z.right`.",
      ].join("\n"),
      keyTrap: "When `BF(z.right) == 0` (possible during deletion), a single RR rotation still restores balance.",
      mcq: {
        id: "su-t3c-q3",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Insert keys `10, 20, 30` sequentially into an initially empty AVL tree. Which rotation is triggered and what is the resulting preorder traversal?",
        options: [
          "Single left rotation at `10`; preorder `20, 10, 30`",
          "Single right rotation at `10`; preorder `20, 10, 30`",
          "Single left rotation at `20`; preorder `10, 20, 30`",
          "LR double rotation at `10`; preorder `20, 30, 10`",
        ],
        correctOptionIndex: 0,
        answer: "Single left rotation at `10`; preorder `20, 10, 30`",
        explanation:
          "Inserting `10 -> 20 -> 30` creates a right-skewed chain (`BF(10) = -2`, `BF(20) = -1`, RR case). A single left rotation at `10` makes `20` root with left `10` and right `30` (preorder `20, 10, 30`).",
        optionExplanations: [
          "Correct: RR case at `10` triggers left rotation, yielding root `20` with children `10, 30`.",
          "Right rotation is for LL, not RR.",
          "Imbalance occurs at `10` (`BF = -2`), not `20` (`BF = -1`).",
          "LR is for left-right zig-zag, not right-right.",
        ],
      },
    },
    {
      id: "su-t3c-4",
      title: "LR Double Rotation (`Left` then `Right`) Exact Root & Children",
      summary: [
        "- **LR imbalance**: `BF(z) = +2` and `BF(y = z.left) = -1` (inserted into **L**eft child's **R**ight subtree, headed by `x = y.right`).",
        "- **Step 1**: Left-rotate `y` (bringing `x` up). **Step 2**: Right-rotate `z` (promoting `x` to root).",
        "- Result: `x` is the new root; `y` is `x.left` (keeping `x`'s old left child as `y.right`), and `z` is `x.right` (keeping `x`'s old right child as `z.left`).",
      ].join("\n"),
      keyTrap: "In an LR rotation at `z -> y -> x`, the grandchild `x` (not `y`) becomes the new subtree root.",
      mcq: {
        id: "su-t3c-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In an AVL subtree rooted at `z = 30` (right `40`), `y = 10` (left `5`), and `x = 20` (left `15`, right `25`), an insertion under `x` causes LR imbalance at `30`. After the LR double rotation, what are the new root and the children of `10` and `30`?",
        options: [
          "Root `10`; `30` has left `25` and right `40`",
          "Root `20`; `10` has `(5, 15)` and `30` has `(25, 40)`",
          "Root `20`; `10` has `(5, 25)` and `30` has `(15, 40)`",
          "Root `25`; `10` has `(5, 15)` and `30` has `(20, 40)`",
        ],
        correctOptionIndex: 1,
        answer: "Root `20`; `10` has `(5, 15)` and `30` has `(25, 40)`",
        explanation:
          "LR promotes `x = 20` to root with `y = 10` as left child and `z = 30` as right child. `x`'s old left (`15`) becomes `10.right`, and `x`'s old right (`25`) becomes `30.left`.",
        optionExplanations: [
          "`10` is `y`; LR promotes grandchild `x = 20`, not `y`.",
          "Correct: `20` becomes root, `15` attaches to `10.right`, `25` attaches to `30.left`.",
          "Swaps `15` and `25`, which would break BST ordering (`25 > 20`, `15 < 20`).",
          "`25` is a child of `x`, not `x` itself.",
        ],
      },
    },
    {
      id: "su-t3c-5",
      title: "RL Double Rotation (`Right` then `Left`) Exact Root & Children",
      summary: [
        "- **RL imbalance**: `BF(z) = -2` and `BF(y = z.right) = +1` (inserted into **R**ight child's **L**eft subtree, headed by `x = y.left`).",
        "- **Step 1**: Right-rotate `y` (bringing `x` up). **Step 2**: Left-rotate `z` (promoting `x` to root).",
        "- Result: `x` is the new root; `z` is `x.left` (taking `x.left` as `z.right`), and `y` is `x.right` (taking `x.right` as `y.left`).",
      ].join("\n"),
      keyTrap: "Do not confuse LR and RL order: LR = **Left** at child then **Right** at root; RL = **Right** at child then **Left** at root.",
      mcq: {
        id: "su-t3c-q5",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Insert `15, 30, 20` sequentially into an empty AVL tree. Which rotation sequence is performed and what is the final root?",
        options: [
          "Single left rotation at `15`; root `30`",
          "Left rotation at `30`, then right rotation at `15`; root `20`",
          "Right rotation at `30`, then left rotation at `15`; root `20`",
          "Single right rotation at `30`; root `15`",
        ],
        correctOptionIndex: 2,
        answer: "Right rotation at `30`, then left rotation at `15`; root `20`",
        explanation:
          "Inserting `15 -> 30 -> 20` creates `BF(15) = -2` and `BF(30) = +1` (RL case). Right-rotating at `30` aligns `15 - 20 - 30`, and left-rotating at `15` makes `20` the root.",
        optionExplanations: [
          "A single left rotation at `15` would leave `20` as `30.left` and `15` unbalanced.",
          "That is LR order, which applies to left-heavy trees.",
          "Correct: RL double rotation (right at `30`, then left at `15`) promotes `20`.",
          "Single right rotation at `30` alone leaves `15 -> 20 -> 30` skewed.",
        ],
      },
    },
    {
      id: "su-t3c-6",
      title: "Rotations Preserve Inorder Sequence & BST Property",
      summary: [
        "- Every AVL rotation (single or double) is a **local pointer restructuring** in `O(1)` time.",
        "- Because `T1 < y < T2 < z < T3` before and after rotation, the **inorder traversal is 100% invariant**.",
        "- Therefore, rotations restore height balance without ever violating the BST search property.",
      ].join("\n"),
      keyTrap: "Rotations change **level-order**, **preorder**, and **postorder**, but **never** change the **inorder** sequence.",
      mcq: {
        id: "su-t3c-q6",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which tree traversal sequence is guaranteed to remain **identical** before and after any AVL single or double rotation?",
        options: [
          "Preorder",
          "Postorder",
          "Level-order",
          "Inorder",
        ],
        correctOptionIndex: 3,
        answer: "Inorder",
        explanation:
          "Rotations preserve the relative left-to-right BST ordering of all nodes and subtrees, so the inorder traversal is strictly unchanged.",
        optionExplanations: [
          "Preorder changes because the subtree root changes.",
          "Postorder changes because the subtree root moves.",
          "Level-order changes because node depths change.",
          "Correct: inorder (`Left -> Root -> Right`) is invariant under all BST rotations.",
        ],
      },
    },
    {
      id: "su-t3c-7",
      title: "Insertion (Max 1 Rotation) vs Deletion (`O(log n)` Cascading Rotations)",
      summary: [
        "- **AVL Insertion**: Fixing the **first** unbalanced ancestor (`|BF| = 2`) with 1 single or 1 double rotation restores the subtree's **original height**, so no higher ancestor needs rotation (**O(1) rotations**).",
        "- **AVL Deletion**: A rotation at an ancestor may **reduce** that subtree's height by 1, propagating `|BF| = 2` upward all the way to the root.",
        "- Thus, deletion can require up to **`O(log n)`** rotations along the root path (though total time for both insert and delete remains `O(log n)`).",
      ].join("\n"),
      keyTrap: "Both AVL insert and delete take `O(log n)` time, but **only insertion** is guaranteed to stop after at most 1 (single or double) rotation.",
      mcq: {
        id: "su-t3c-q7",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the worst case on an `n`-node AVL tree, what is the maximum number of rotations (counting a double rotation as 1 rebalancing step) required for **insertion** vs **deletion**?",
        options: [
          "Insertion: `O(1)` (at most 1); Deletion: `O(log n)`",
          "Insertion: `O(log n)`; Deletion: `O(1)`",
          "Insertion: `O(1)`; Deletion: `O(1)`",
          "Insertion: `O(n)`; Deletion: `O(log n)`",
        ],
        correctOptionIndex: 0,
        answer: "Insertion: `O(1)` (at most 1); Deletion: `O(log n)`",
        explanation:
          "After an insertion, one single or double rotation restores the unbalanced subtree's pre-insertion height, stopping propagation. After a deletion, rebalancing can shrink subtree height by 1, triggering up to `O(log n)` rotations up to the root.",
        optionExplanations: [
          "Correct: insertion stops after 1 rebalancing step; deletion may cascade up the `O(log n)` path.",
          "Reverses insertion and deletion behavior.",
          "Deletion can require multiple cascading rotations.",
          "Tree height is `O(log n)`, never requiring `O(n)` rotations.",
        ],
      },
    },
  ],

  "dsa-tree-min-heap": [
    {
      id: "su-t3d-1",
      title: "Min-Heap Structural & Order Invariant (`parent <= children`)",
      summary: [
        "- A binary **min-heap** is a **complete binary tree** stored in a contiguous array where `arr[parent] <= arr[child]` for every node.",
        "- For 0-based index `i`: `left = 2i + 1`, `right = 2i + 2`, `parent = ⌊(i - 1) / 2⌋`.",
        "- For 1-based index `i`: `left = 2i`, `right = 2i + 1`, `parent = ⌊i / 2⌋`.",
      ].join("\n"),
      keyTrap: "A min-heap only orders **parent-to-child**—siblings have **no** required order (left child can be larger than right child).",
      mcq: {
        id: "su-t3d-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which of the following 0-indexed arrays represents a valid binary **min-heap**?",
        options: [
          "`[5, 10, 8, 12, 7, 15]`",
          "`[5, 12, 8, 15, 14, 10]`",
          "`[5, 8, 10, 4, 12, 15]`",
          "`[10, 5, 8, 12, 14, 15]`",
        ],
        correctOptionIndex: 1,
        answer: "`[5, 12, 8, 15, 14, 10]`",
        explanation:
          "Check `[5, 12, 8, 15, 14, 10]`: `5 <= 12, 8`; `12 <= 15, 14`; `8 <= 10`. Every parent is `<=` its children. Note that `12 > 8` is allowed because sibling order is unconstrained.",
        optionExplanations: [
          "At index `1` (`10`), right child index `4` is `7 < 10`, violating min-heap.",
          "Correct: all parent-child pairs satisfy `parent <= child`.",
          "At index `1` (`8`), left child index `3` is `4 < 8`, violating min-heap.",
          "Root `10` is greater than its children `5` and `8`.",
        ],
      },
    },
    {
      id: "su-t3d-2",
      title: "`peekMin` `O(1)` vs `extractMin` `O(log n)`",
      summary: [
        "- `peekMin()` simply returns `arr[0]` in **`O(1)`** time without modifying the heap.",
        "- `extractMin()` removes `arr[0]`, moves the **last element** `arr[n - 1]` to `arr[0]`, decrements `n`, and calls `siftDown(0)`.",
        "- `siftDown(0)` swaps with the **smaller** child until the heap property holds, taking **`O(log n)`** worst-case time.",
      ].join("\n"),
      keyTrap: "Never shift all elements left (`arr[0] = arr[1]...`) on `extractMin`; that takes `O(n)` and breaks the complete-tree structure.",
      mcq: {
        id: "su-t3d-q2",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a binary min-heap of `n` elements, what are the worst-case time complexities of `peekMin()` and `extractMin()`?",
        options: [
          "`peekMin`: `O(1)`, `extractMin`: `O(1)`",
          "`peekMin`: `O(log n)`, `extractMin`: `O(log n)`",
          "`peekMin`: `O(1)`, `extractMin`: `O(log n)`",
          "`peekMin`: `O(1)`, `extractMin`: `O(n)`",
        ],
        correctOptionIndex: 2,
        answer: "`peekMin`: `O(1)`, `extractMin`: `O(log n)`",
        explanation:
          "`peekMin` reads `arr[0]` in `O(1)`. `extractMin` swaps `arr[0]` with `arr[n-1]` and sifts down at most `⌊log2 n⌋` levels in `O(log n)` time.",
        optionExplanations: [
          "`extractMin` must restore the heap invariant via `siftDown`, which takes `O(log n)`.",
          "`peekMin` reads index `0` directly in `O(1)`.",
          "Correct: `O(1)` read at root, `O(log n)` siftDown on extraction.",
          "`extractMin` only walks one root-to-leaf path of length `O(log n)`, not `O(n)`.",
        ],
      },
    },
    {
      id: "su-t3d-3",
      title: "`insert` + `siftUp` Trace",
      summary: [
        "- `insert(x)` appends `x` at index `n` (preserving completeness) and increments `n`.",
        "- `siftUp(i)` compares `arr[i]` with `arr[parent(i)]` and swaps while `i > 0 && arr[i] < arr[parent(i)]`.",
        "- Worst-case time is `O(log n)`, while average insertion time on random keys is `O(1)`.",
      ].join("\n"),
      keyTrap: "Always swap with `parent` during `siftUp`, never with a sibling.",
      mcq: {
        id: "su-t3d-q3",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given the 0-indexed min-heap `[5, 10, 15, 20, 12]`, what is the resulting array after inserting `7`?",
        options: [
          "`[5, 7, 15, 20, 12, 10]`",
          "`[5, 10, 15, 20, 12, 7]`",
          "`[7, 10, 5, 20, 12, 15]`",
          "`[5, 10, 7, 20, 12, 15]`",
        ],
        correctOptionIndex: 3,
        answer: "`[5, 10, 7, 20, 12, 15]`",
        explanation:
          "Append `7` at index `5`. Parent is `⌊(5 - 1)/2⌋ = 2` (value `15`). Since `7 < 15`, swap indices `5` and `2` -> `[5, 10, 7, 20, 12, 15]`. Next parent is index `0` (`5 <= 7`), so stop.",
        optionExplanations: [
          "Swapped with index `1` (`10`) instead of parent index `2` (`15`).",
          "Forgot to `siftUp` `7` above `15`.",
          "Incorrectly swapped `7` past `5`.",
          "Correct: `7` swaps with `15` at index `2` and stops below `5`.",
        ],
      },
    },
    {
      id: "su-t3d-4",
      title: "`decreaseKey` Operation in `O(log n)`",
      summary: [
        "- Decreasing a key at index `i` to a smaller value `newVal < arr[i]` can only violate the **parent** invariant (`arr[i] < arr[parent]`), never children.",
        "- Set `arr[i] = newVal` and call `siftUp(i)` in **`O(log n)`** time.",
        "- Crucial in **Dijkstra's** and **Prim's** algorithms when relaxing an edge to a vertex already in the priority queue.",
      ].join("\n"),
      keyTrap: "In a min-heap, `decreaseKey` calls `siftUp`, whereas `increaseKey` calls `siftDown`.",
      mcq: {
        id: "su-t3d-q4",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a min-heap, after updating `arr[i]` to a strictly **smaller** value (`decreaseKey`), which repair operation restores the heap property and in what time?",
        options: [
          "`siftUp(i)` in `O(log n)`",
          "`siftDown(i)` in `O(log n)`",
          "Full `buildHeap` in `O(n)`",
          "`siftUp(i)` in `O(1)` worst case",
        ],
        correctOptionIndex: 0,
        answer: "`siftUp(i)` in `O(log n)`",
        explanation:
          "Making `arr[i]` smaller preserves `arr[i] <= children`, so only ancestors can be violated. `siftUp(i)` bubbles `arr[i]` upward in `O(log n)` worst-case time.",
        optionExplanations: [
          "Correct: smaller value may violate `parent <= arr[i]`, fixed by `siftUp(i)`.",
          "`siftDown` is used when a key increases, not decreases.",
          "Rebuilding the entire heap is unnecessary.",
          "Worst case bubbles all the way to the root, which is `O(log n)`.",
        ],
      },
    },
    {
      id: "su-t3d-5",
      title: "Finding Maximum Element in a Min-Heap Requires `O(n)`",
      summary: [
        "- In a min-heap, the maximum element **must reside at a leaf** (any internal node is `<=` its children).",
        "- A complete binary tree of `n` nodes has `⌈n / 2⌉` leaves at indices `⌊n / 2⌋` through `n - 1`.",
        "- Because leaves have no relative order among themselves, finding the maximum requires scanning all `⌈n / 2⌉` leaves in **`Θ(n)`** time.",
      ].join("\n"),
      keyTrap: "Do NOT assume the maximum is at `arr[n - 1]`—the last element is just the rightmost leaf, not necessarily the largest.",
      mcq: {
        id: "su-t3d-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the tightest worst-case time complexity to find the **maximum** element in an `n`-element binary **min-heap**?",
        options: ["`O(1)`", "`O(n)`", "`O(log n)`", "`O(n log n)`"],
        correctOptionIndex: 1,
        answer: "`O(n)`",
        explanation:
          "The maximum must be one of the `⌈n/2⌉` leaf nodes (indices `⌊n/2⌋ .. n - 1`), which are unordered relative to one another. Scanning all leaves takes `Θ(n)` time.",
        optionExplanations: [
          "Only the minimum is at `arr[0]` in `O(1)`.",
          "Correct: scanning `⌈n/2⌉` unordered leaves is `Θ(n)`.",
          "No binary-search-like pruning is possible across unrelated subtrees.",
          "Scanning leaves is a single linear pass, not `O(n log n)`.",
        ],
      },
    },
    {
      id: "su-t3d-6",
      title: "Finding `k`-th Largest Element Using a Size-`k` Min-Heap",
      summary: [
        "- To find the **`k`-th largest** element in a stream or array of `n` items, maintain a **min-heap of size `k`**.",
        "- Push each element; whenever heap size exceeds `k`, `extractMin()` removes the smallest of the `k + 1` candidates.",
        "- After processing all `n` items, `peekMin()` is the `k`-th largest in **`O(n log k)`** time and **`O(k)`** space.",
      ].join("\n"),
      keyTrap: "Use a **min-heap** of size `k` for `k`-th **largest** (not a max-heap of size `k`, which would evict the largest elements!).",
      mcq: {
        id: "su-t3d-q6",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You need to find the `k`-th **largest** element in a stream of `n` numbers (`k << n`) using only `O(k)` auxiliary memory. Which approach is optimal?",
        options: [
          "Maintain a max-heap of size `k` and pop whenever size > `k`",
          "Maintain a min-heap of size `n` and pop `k` times",
          "Maintain a min-heap of size `k` and pop whenever size > `k`; answer is `peekMin()`",
          "Sort the stream in place",
        ],
        correctOptionIndex: 2,
        answer:
          "Maintain a min-heap of size `k` and pop whenever size > `k`; answer is `peekMin()`",
        explanation:
          "A size-`k` min-heap keeps the `k` largest seen elements, with the smallest among them (the `k`-th largest overall) at the root. Time is `O(n log k)` and space is `O(k)`.",
        optionExplanations: [
          "Popping from a max-heap would discard the largest elements.",
          "Uses `O(n)` space, violating the `O(k)` memory constraint.",
          "Correct: `O(n log k)` time and `O(k)` space.",
          "Cannot sort an unbounded stream in `O(k)` space.",
        ],
      },
    },
    {
      id: "su-t3d-7",
      title: "Java `PriorityQueue` Default Min-Heap Semantics",
      summary: [
        "- In Java (`java.util.PriorityQueue<E>`), natural ordering makes it a **min-heap** by default (`poll()` returns the smallest element).",
        "- `peek()` is `O(1)`, `offer()` / `poll()` are `O(log n)`, and `contains(o)` / `remove(o)` are **`O(n)`**.",
        "- To turn `PriorityQueue` into a max-heap, pass `Collections.reverseOrder()` or `(a, b) -> Integer.compare(b, a)` (avoid `b - a` due to integer overflow!).",
      ].join("\n"),
      keyTrap: "Java `PriorityQueue` is a **min-heap** by default, whereas C++ `std::priority_queue` is a **max-heap** by default.",
      mcq: {
        id: "su-t3d-q7",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In Java, `PriorityQueue<Integer> pq = new PriorityQueue<>();` has `30, 10, 20` added via `offer()`. What does `pq.poll() + \",\" + pq.peek()` return?",
        options: ["30,20", "30,10", "20,10", "10,20"],
        correctOptionIndex: 3,
        answer: "10,20",
        explanation:
          "Java's `PriorityQueue` is a min-heap by default. `poll()` removes and returns the minimum `10`, and `peek()` returns the new minimum `20`.",
        optionExplanations: [
          "Assumes max-heap order (which is C++'s default, not Java's).",
          "Does not follow heap extraction order.",
          "Neither min-heap nor max-heap returns `20` first.",
          "Correct: `poll()` returns `10`, leaving `20` as the next minimum.",
        ],
      },
    },
  ],

  "dsa-tree-max-heap": [
    {
      id: "su-t3e-1",
      title: "Max-Heap Invariant (`parent >= children`)",
      summary: [
        "- A binary **max-heap** is a complete binary tree where `arr[parent] >= arr[child]` for every node.",
        "- The global maximum is always at `arr[0]` (`peekMax()` in `O(1)`).",
        "- Like min-heaps, max-heaps have no ordering constraint between left and right siblings or between nodes at the same level.",
      ].join("\n"),
      keyTrap: "A sorted **descending** array is always a valid max-heap, but a valid max-heap is NOT necessarily sorted descending.",
      mcq: {
        id: "su-t3e-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement about a valid 0-indexed binary **max-heap** `arr[0..n-1]` is ALWAYS true?",
        options: [
          "For every `i > 0`, `arr[i] <= arr[i - 1]`",
          "For every `i > 0`, `arr[i] <= arr[(i - 1) / 2]`",
          "`arr[2i + 1] >= arr[2i + 2]` for all internal nodes `i`",
          "The second largest element is always at `arr[1]`",
        ],
        correctOptionIndex: 1,
        answer: "For every `i > 0`, `arr[i] <= arr[(i - 1) / 2]`",
        explanation:
          "The max-heap invariant only requires every node `i > 0` to be `<=` its parent at `⌊(i - 1) / 2⌋`. The second largest element can be at either `arr[1]` or `arr[2]`.",
        optionExplanations: [
          "Level-order array is not required to be sorted descending.",
          "Correct: every child is `<=` its parent.",
          "Left child does not have to be `>=` right child.",
          "The second largest element could be at `arr[2]` (right child of root).",
        ],
      },
    },
    {
      id: "su-t3e-2",
      title: "`extractMax` Root-Last Swap + `siftDown` Trace",
      summary: [
        "- `extractMax()` saves `arr[0]`, moves `arr[n - 1]` to `arr[0]`, reduces `n` by `1`, and calls `siftDown(0)`.",
        "- `siftDown(i)` picks the **larger** of `left` and `right` children; if that child `> arr[i]`, swap and continue downward.",
        "- Worst-case time is `O(log n)` and auxiliary space is `O(1)` (iterative `siftDown`).",
      ].join("\n"),
      keyTrap: "Always compare `arr[i]` against the **larger** child—swapping with the smaller child would immediately violate `parent >= otherChild`.",
      mcq: {
        id: "su-t3e-q2",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given the 0-indexed max-heap `[50, 30, 40, 10, 20, 15]`, what is the array immediately after one `extractMax()` call?",
        options: [
          "`[40, 30, 15, 10, 20]`",
          "`[30, 40, 15, 10, 20]`",
          "`[40, 30, 20, 10, 15]`",
          "`[40, 20, 30, 10, 15]`",
        ],
        correctOptionIndex: 0,
        answer: "`[40, 30, 15, 10, 20]`",
        explanation:
          "Remove `50`, place last element `15` at root -> `[15, 30, 40, 10, 20]`. Children of `0` are `30` and `40`; larger is `40` (index `2`). Swap `0` and `2` -> `[40, 30, 15, 10, 20]`. Index `2` has no children in size `5`, so stop.",
        optionExplanations: [
          "Correct: `15` moves to root and swaps with larger child `40`.",
          "Swapped `15` with `30`, leaving `30 < 40` at root.",
          "Illegal swap between non-parent/child indices `15` and `20`.",
          "Swapped nodes across unrelated subtrees.",
        ],
      },
    },
    {
      id: "su-t3e-3",
      title: "`increaseKey` vs `decreaseKey` in a Max-Heap",
      summary: [
        "- **`increaseKey(i, newVal)`** (`newVal > arr[i]`): can only violate parent `>= arr[i]`, so run **`siftUp(i)`** in `O(log n)`.",
        "- **`decreaseKey(i, newVal)`** (`newVal < arr[i]`): can only violate `arr[i] >= children`, so run **`siftDown(i)`** in `O(log n)`.",
        "- Notice this is the exact mirror of a min-heap.",
      ].join("\n"),
      keyTrap: "In a max-heap, **increase** goes **up** (`siftUp`), while **decrease** goes **down** (`siftDown`).",
      mcq: {
        id: "su-t3e-q3",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a binary **max-heap**, if `arr[i]` is **decreased** to a smaller value (`decreaseKey`), which helper restores the heap property?",
        options: [
          "`siftUp(i)`",
          "`siftDown(i)`",
          "Both `siftUp(i)` and `siftDown(i)`",
          "No repair is needed",
        ],
        correctOptionIndex: 1,
        answer: "`siftDown(i)`",
        explanation:
          "A smaller value at `i` still satisfies `parent >= arr[i]`, but may become smaller than its children. `siftDown(i)` restores `arr[i] >= children` in `O(log n)`.",
        optionExplanations: [
          "`siftUp` is needed for `increaseKey`, not `decreaseKey`.",
          "Correct: decreasing a key in a max-heap may violate child invariants, repaired by `siftDown(i)`.",
          "Only downward children can be violated.",
          "Children larger than the new value would violate max-heap order.",
        ],
      },
    },
    {
      id: "su-t3e-4",
      title: "Deleting an Arbitrary Index `i` from a Max-Heap",
      summary: [
        "- **Method 1 (`+∞` + `extractMax`)**: Call `increaseKey(i, +∞)` (`siftUp` to root in `O(log n)`), then `extractMax()` (`O(log n)`).",
        "- **Method 2 (Swap with last)**: Replace `arr[i] = arr[n - 1]`, decrement `n`, then run `siftUp(i)` if `arr[i] > arr[parent]` else `siftDown(i)`.",
        "- Both methods delete an arbitrary index `i` in **`O(log n)`** time (finding index `i` by value still takes `O(n)` unless indexed via a HashMap).",
      ].join("\n"),
      keyTrap: "When replacing `arr[i]` with `arr[n - 1]`, `arr[n - 1]` could be **greater** than `arr[parent(i)]`—so you must check `siftUp(i)` as well as `siftDown(i)`!",
      mcq: {
        id: "su-t3e-q4",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "To delete index `i` from a max-heap, a student replaces `arr[i]` with `arr[n - 1]`, decrements `n`, and **only** calls `siftDown(i)`. Why is this buggy?",
        options: [
          "`siftDown(i)` takes `O(n)` time when called on an internal node",
          "It deletes `arr[n - 1]` instead of `arr[i]`",
          "`arr[n - 1]` might be larger than `arr[parent(i)]`, requiring `siftUp(i)` instead",
          "`arr[i]` is always a leaf, so `siftDown` does nothing",
        ],
        correctOptionIndex: 2,
        answer:
          "`arr[n - 1]` might be larger than `arr[parent(i)]`, requiring `siftUp(i)` instead",
        explanation:
          "Because `arr[n - 1]` comes from another branch of the heap, it can be larger than `arr[parent(i)]`. Calling only `siftDown(i)` leaves the parent-child violation above `i` unrepaired.",
        optionExplanations: [
          "`siftDown(i)` is always `O(log n)`.",
          "Overwriting `arr[i]` with `arr[n - 1]` and reducing `n` does remove the old `arr[i]`.",
          "Correct: `arr[n - 1]` can exceed `arr[parent(i)]`, so `siftUp(i)` must be checked.",
          "`i` can be any internal index.",
        ],
      },
    },
    {
      id: "su-t3e-5",
      title: "Finding Minimum in a Max-Heap Takes `O(n)`",
      summary: [
        "- By symmetry with min-heaps, the minimum element of a max-heap **must be a leaf** (at indices `⌊n/2⌋` to `n - 1`).",
        "- Since leaves are unordered relative to each other, finding the minimum requires scanning all `⌈n/2⌉` leaves in **`Θ(n)`** time.",
        "- If you need both `O(1)` min and `O(1)` max, use a **Min-Max Heap** or a balanced BST / dual-heap with lazy deletion.",
      ].join("\n"),
      keyTrap: "Neither `arr[n - 1]` nor `arr[1]` is guaranteed to be the minimum of a max-heap.",
      mcq: {
        id: "su-t3e-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a 0-indexed max-heap of `n = 15` elements, which index range is guaranteed to contain the **minimum** element?",
        options: [
          "Indices `0` to `6`",
          "Index `14` only",
          "Indices `1` to `2`",
          "Indices `7` to `14`",
        ],
        correctOptionIndex: 3,
        answer: "Indices `7` to `14`",
        explanation:
          "The leaves of a `15`-element 0-indexed heap start at `⌊15 / 2⌋ = 7` and end at `14` (`8` leaves). Every internal node (`0..6`) is `>=` its children, so the minimum must be in `7..14`.",
        optionExplanations: [
          "Indices `0..6` are internal nodes, each `>=` at least one leaf.",
          "`arr[14]` is just one leaf; any leaf in `7..14` can hold the minimum.",
          "Indices `1` and `2` are internal nodes at depth `1`.",
          "Correct: `⌊15/2⌋ = 7` to `n - 1 = 14` are all leaf indices.",
        ],
      },
    },
    {
      id: "su-t3e-6",
      title: "Finding `k`-th Smallest Element with a Size-`k` Max-Heap",
      summary: [
        "- To find the **`k`-th smallest** element in an array/stream of `n` items, maintain a **max-heap of size `k`**.",
        "- Push each element; if heap size exceeds `k`, `extractMax()` evicts the largest of the `k + 1` elements.",
        "- After all `n` items, `peekMax()` is the `k`-th smallest in **`O(n log k)`** time and **`O(k)`** space.",
      ].join("\n"),
      keyTrap: "Use a **max-heap** of size `k` for `k`-th **smallest** (evicting the largest keeps the `k` smallest!).",
      mcq: {
        id: "su-t3e-q6",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You process `[7, 10, 4, 3, 20, 15]` left-to-right using a **max-heap of size `k = 3`** to find the `3`rd smallest element. What is in the heap after processing all 6 elements?",
        options: [
          "`{7, 4, 3}` with root `7`",
          "`{20, 15, 10}` with root `20`",
          "`{3, 4, 7}` with root `3`",
          "`{10, 7, 4}` with root `10`",
        ],
        correctOptionIndex: 0,
        answer: "`{7, 4, 3}` with root `7`",
        explanation:
          "After `[7, 10, 4]`, heap has `{10, 7, 4}`. On `3`, push `3` and pop max `10` -> `{7, 4, 3}`. On `20` and `15`, pushing and popping max immediately evicts `20` and `15`. Root is `7` (`3`rd smallest).",
        optionExplanations: [
          "Correct: the max-heap retains the 3 smallest elements `{7, 4, 3}` with `7` at the root.",
          "That is the 3 largest elements (what a min-heap of size 3 would retain).",
          "A max-heap has `7` at the root, not `3`.",
          "`3` is smaller than `10`, so `10` is evicted.",
        ],
      },
    },
    {
      id: "su-t3e-7",
      title: "C++ `std::priority_queue` Default Max-Heap",
      summary: [
        "- In C++ STL (`<queue>`), `std::priority_queue<int>` is a **max-heap** by default (`top()` returns the largest element).",
        "- `push()` and `pop()` run in `O(log n)`; `top()` runs in `O(1)`.",
        "- To create a min-heap in C++, specify the container and comparator: `priority_queue<int, vector<int>, greater<int>>`.",
      ].join("\n"),
      keyTrap: "C++ `std::priority_queue` defaults to `std::less<T>` (max-heap), whereas Java `PriorityQueue` defaults to natural min-heap.",
      mcq: {
        id: "su-t3e-q7",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which C++ STL declaration creates a **min-heap** of `int`s using `std::priority_queue`?",
        options: [
          "`priority_queue<int> pq;`",
          "`priority_queue<int, vector<int>, greater<int>> pq;`",
          "`priority_queue<int, greater<int>> pq;`",
          "`priority_queue<int, vector<int>, less<int>> pq;`",
        ],
        correctOptionIndex: 1,
        answer: "`priority_queue<int, vector<int>, greater<int>> pq;`",
        explanation:
          "`std::priority_queue<T, Container, Compare>` defaults to `vector<T>` and `less<T>` (max-heap). Passing `greater<int>` as the 3rd template argument flips it to a min-heap.",
        optionExplanations: [
          "Defaults to a max-heap.",
          "Correct: requires the underlying container `vector<int>` as the 2nd parameter before `greater<int>`.",
          "Fails to compile because the 2nd template parameter must be the container type.",
          "`less<int>` explicitly creates a max-heap.",
        ],
      },
    },
  ],

  "dsa-tree-heapify": [
    {
      id: "su-t3f-1",
      title: "`siftDown` `O(log n)` vs `siftUp` `O(log n)`",
      summary: [
        "- **`siftDown(i)`**: pushes an element down toward the leaves by swapping with the larger (max-heap) or smaller (min-heap) child. Cost at height `h` is **`O(h)`** (`O(log n)` worst case).",
        "- **`siftUp(i)`**: pulls an element up toward the root by swapping with its parent. Cost at depth `d` is **`O(d)`** (`O(log n)` worst case).",
        "- Key difference for building a heap: **most nodes have small height `h`** (near leaves) but **large depth `d`**, which is why `siftDown`-based bottom-up build is `O(n)` while `siftUp`-based top-down build is `O(n log n)`.",
      ].join("\n"),
      keyTrap: "Both `siftDown` and `siftUp` are `O(log n)` for a single call, but their **sum over all `n` nodes** differs (`O(n)` vs `O(n log n)`).",
      mcq: {
        id: "su-t3f-q1",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does Floyd's bottom-up heap construction use `siftDown` instead of `siftUp`?",
        options: [
          "A single `siftDown` call is `O(1)` whereas `siftUp` is `O(log n)`",
          "`siftUp` cannot be implemented iteratively",
          "Most nodes lie near the bottom of the tree (small height `h`, large depth `d`), so `siftDown` travels short distances on most nodes",
          "`siftDown` skips the root node completely",
        ],
        correctOptionIndex: 2,
        answer:
          "Most nodes lie near the bottom of the tree (small height `h`, large depth `d`), so `siftDown` travels short distances on most nodes",
        explanation:
          "Half of all nodes are leaves (`h = 0`, 0 swaps in `siftDown`), a quarter have `h = 1`, etc. By contrast, leaves have maximum depth `d = log n` in `siftUp`.",
        optionExplanations: [
          "In the worst case (at the root), `siftDown` is `O(log n)`, not `O(1)`.",
          "`siftUp` is easily implemented with a simple `while (i > 0)` loop.",
          "Correct: `siftDown` work is proportional to height `h`, which is `0` or `1` for 75% of nodes.",
          "The root (`i = 0`) is the last node heapified by `siftDown`.",
        ],
      },
    },
    {
      id: "su-t3f-2",
      title: "Starting Index `⌊n/2⌋ - 1` (Skipping Leaves)",
      summary: [
        "- In a 0-indexed complete binary tree of `n` nodes, all indices `>= ⌊n / 2⌋` are **leaves** (zero children).",
        "- Every 1-node leaf subtree trivially satisfies the heap invariant.",
        "- Therefore, Floyd's `buildHeap` starts at the last non-leaf index **`i = ⌊n / 2⌋ - 1`** and loops down to `0`.",
      ].join("\n"),
      keyTrap: "For 1-indexed arrays (`1..n`), the last non-leaf index is `⌊n / 2⌋`; for 0-indexed arrays (`0..n-1`), it is `⌊n / 2⌋ - 1`.",
      mcq: {
        id: "su-t3f-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a 0-indexed array of `n = 12` elements, at which index does Floyd's bottom-up `buildHeap` algorithm **begin** calling `siftDown`?",
        options: ["`6`", "`11`", "`4`", "`5`"],
        correctOptionIndex: 3,
        answer: "`5`",
        explanation:
          "The last non-leaf node in a 0-indexed array of size `12` is `⌊12 / 2⌋ - 1 = 6 - 1 = 5`. Its left child is `2(5) + 1 = 11` (the last element).",
        optionExplanations: [
          "Index `6` has left child `2(6) + 1 = 13 >= 12`, so `6` is a leaf.",
          "`11` is the last leaf.",
          "`4` skips internal node `5`.",
          "Correct: `⌊12 / 2⌋ - 1 = 5` is the last internal node.",
        ],
      },
    },
    {
      id: "su-t3f-3",
      title: "Step-by-Step Dry Run on a Small Array",
      summary: [
        "- Dry-run `buildMaxHeap([4, 10, 3, 5, 1])` (`n = 5`, start `i = ⌊5/2⌋ - 1 = 1`):",
        "- `i = 1` (`10`): children `3` (`5`) and `4` (`1`); `10 >= 5` -> no swap (`[4, 10, 3, 5, 1]`).",
        "- `i = 0` (`4`): swap with larger child `10` at `1` -> `[10, 4, 3, 5, 1]`, then `siftDown(1)` swaps `4` with `5` at `3` -> **`[10, 5, 3, 4, 1]`**.",
      ].join("\n"),
      keyTrap: "After swapping `arr[i]` down into a child, you MUST continue `siftDown` recursively/iteratively at that child's index.",
      mcq: {
        id: "su-t3f-q3",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the resulting 0-indexed max-heap after running Floyd's bottom-up `buildMaxHeap` on `[4, 10, 3, 5, 1]`?",
        options: [
          "`[10, 5, 3, 4, 1]`",
          "`[10, 4, 3, 5, 1]`",
          "`[10, 5, 4, 3, 1]`",
          "`[10, 5, 3, 1, 4]`",
        ],
        correctOptionIndex: 0,
        answer: "`[10, 5, 3, 4, 1]`",
        explanation:
          "`i = 1` (`10 >= 5, 1`) does nothing. `i = 0` (`4`) swaps with `10` -> `[10, 4, 3, 5, 1]`, and continuing `siftDown(1)` swaps `4` with `5` -> `[10, 5, 3, 4, 1]`.",
        optionExplanations: [
          "Correct: `4` sifts down through `10` and `5` to index `3`.",
          "Stopped `siftDown` after 1 swap, leaving `4 < 5` at index `1`.",
          "Swapped `3` and `4`, which are not parent-child.",
          "`4` was at index `3` (left child of `1`), not index `4`.",
        ],
      },
    },
    {
      id: "su-t3f-4",
      title: "`O(n)` Tight Sum Proof (`Σ ⌈n / 2^(h+1)⌉ · h <= 2n`)",
      summary: [
        "- At height `h` (counting up from leaves at `h = 0`), there are at most `⌈n / 2^(h+1)⌉` nodes.",
        "- Each node at height `h` performs at most `h` swaps during `siftDown`.",
        "- Total work `<= Σ_{h=0}^{⌊log n⌋} ⌈n / 2^(h+1)⌉ · h <= n · Σ_{h=1}^∞ h / 2^(h+1) = n · (1) = O(n)` (using `Σ h / 2^h = 2`).",
      ].join("\n"),
      keyTrap: "A loose bound of `n` nodes times `O(log n)` per node gives `O(n log n)`, which is valid as an upper bound but NOT tight—the tight bound is `Θ(n)`.",
      mcq: {
        id: "su-t3f-q4",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the tight `O(n)` proof of `buildHeap`, total `siftDown` work is bounded by `n · Σ_{h=1}^∞ (h / 2^(h+1))`. What does the infinite series `Σ_{h=1}^∞ (h / 2^h)` evaluate to?",
        options: ["`1`", "`2`", "`4`", "`log2 n`"],
        correctOptionIndex: 1,
        answer: "`2`",
        explanation:
          "Using `Σ_{h=1}^∞ h·x^h = x / (1 - x)^2` with `x = 1/2`: `(1/2) / (1/4) = 2`. Dividing by `2` for `2^(h+1)` gives `n · 1 = O(n)` (or `<= 2n` comparisons).",
        optionExplanations: [
          "`1` is the value of `Σ_{h=1}^∞ (h / 2^(h+1))`, not `Σ (h / 2^h)`.",
          "Correct: `Σ_{h=1}^∞ h / 2^h = 2`.",
          "Overestimates the geometric-arithmetic series.",
          "The infinite series converges to a constant (`2`), independent of `n`.",
        ],
      },
    },
    {
      id: "su-t3f-5",
      title: "Why `n` Repeated Insertions Takes `O(n log n)` Instead of `O(n)`",
      summary: [
        "- Building a heap via `n` repeated `insert()` calls runs `siftUp` on each element as it arrives.",
        "- The last `n / 2` elements inserted sit at depth `⌊log2 n⌋` and can each travel **`Θ(log n)`** steps upward in the worst case (e.g., inserting sorted ascending keys into a max-heap).",
        "- Summing `(n / 2) · Θ(log n)` yields **`Θ(n log n)`** worst-case time, strictly slower than `O(n)` bottom-up `buildHeap`.",
      ].join("\n"),
      keyTrap: "Inserting `1, 2, ..., n` one-by-one into a max-heap is the classic `Θ(n log n)` worst-case input for top-down heap construction.",
      mcq: {
        id: "su-t3f-q5",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the worst-case time complexity of building a max-heap by inserting `n` elements one by one using `insert()` (`siftUp`), compared to Floyd's bottom-up `buildHeap` (`siftDown`)?",
        options: [
          "Repeated `insert`: `O(n)`; Floyd's `buildHeap`: `O(n log n)`",
          "Both take `O(n log n)`",
          "Repeated `insert`: `O(n log n)`; Floyd's `buildHeap`: `O(n)`",
          "Both take `O(n)`",
        ],
        correctOptionIndex: 2,
        answer: "Repeated `insert`: `O(n log n)`; Floyd's `buildHeap`: `O(n)`",
        explanation:
          "Repeated `insert()` can push the bottom `n/2` elements up `log n` levels (`Θ(n log n)`), whereas Floyd's `buildHeap` sums `h / 2^(h+1)` to `O(n)`.",
        optionExplanations: [
          "Reverses the two complexities.",
          "Floyd's bottom-up `buildHeap` is tightly `Θ(n)`.",
          "Correct: top-down `siftUp` is `O(n log n)` worst case; bottom-up `siftDown` is `O(n)`.",
          "Repeated `insert()` is `Θ(n log n)` in the worst case (e.g., ascending input into a max-heap).",
        ],
      },
    },
    {
      id: "su-t3f-6",
      title: "Recursive vs Iterative `siftDown` Space (`O(log n)` vs `O(1)`)",
      summary: [
        "- **Recursive `siftDown(i)`** uses call-stack space proportional to the tree height: **`O(log n)`**.",
        "- **Iterative `siftDown(i)`** uses a `while` loop updating `i = largest` in place with **`O(1)`** auxiliary space.",
        "- In-place Heap Sort (`O(1)` total extra space) requires **iterative** `siftDown`.",
      ].join("\n"),
      keyTrap: "Using recursive `heapify()` inside Heap Sort degrades its auxiliary space from `O(1)` to `O(log n)`.",
      mcq: {
        id: "su-t3f-q6",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the auxiliary space complexity of `buildHeap` when `siftDown` is implemented **recursively** vs **iteratively**?",
        options: [
          "Recursive: `O(n)`, Iterative: `O(1)`",
          "Recursive: `O(log n)`, Iterative: `O(log n)`",
          "Recursive: `O(1)`, Iterative: `O(1)`",
          "Recursive: `O(log n)`, Iterative: `O(1)`",
        ],
        correctOptionIndex: 3,
        answer: "Recursive: `O(log n)`, Iterative: `O(1)`",
        explanation:
          "Recursive `siftDown` can recurse at most `⌊log2 n⌋` levels deep (`O(log n)` stack frames). Iterative `siftDown` uses only constant loop variables (`O(1)`).",
        optionExplanations: [
          "Heap height is `O(log n)`, not `O(n)`.",
          "Iterative `siftDown` uses no recursion stack.",
          "Recursive calls allocate stack frames up to tree height `O(log n)`.",
          "Correct: `O(log n)` stack space vs `O(1)` iterative space.",
        ],
      },
    },
    {
      id: "su-t3f-7",
      title: "Checking If an Array Is Already a Valid Heap in `O(n)`",
      summary: [
        "- To verify whether `arr[0..n-1]` is a valid max-heap (or min-heap), check every internal node `i` from `0` to `⌊n / 2⌋ - 1`.",
        "- Verify `arr[i] >= arr[2i + 1]` and (if `2i + 2 < n`) `arr[i] >= arr[2i + 2]`.",
        "- Because each of the `⌊n / 2⌋` internal nodes is checked in `O(1)` time, verification takes **`O(n)`** time and **`O(1)`** space.",
      ].join("\n"),
      keyTrap: "Always guard the right child check with `2i + 2 < n` because the last internal node may have only a left child (when `n` is even).",
      mcq: {
        id: "su-t3f-q7",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A function checks `arr[i] >= arr[2*i + 1] && arr[i] >= arr[2*i + 2]` for `i = 0` to `n/2 - 1` to validate a 0-indexed max-heap of size `n`. For which `n` does this cause an out-of-bounds access?",
        options: [
          "Any **even** `n >= 2` (at `i = n/2 - 1`)",
          "Any **odd** `n >= 3`",
          "Only `n = 1`",
          "Never, because `2*(n/2 - 1) + 2 == n` is never reached",
        ],
        correctOptionIndex: 0,
        answer: "Any **even** `n >= 2` (at `i = n/2 - 1`)",
        explanation:
          "When `n` is even and `i = n/2 - 1`, `2*i + 2 = n`, which is out of bounds for `0..n-1`. A guard `2*i + 2 < n` is required.",
        optionExplanations: [
          "Correct: at `i = n/2 - 1` with even `n`, `2*i + 2 = n` (invalid index).",
          "For odd `n`, `i = ⌊n/2⌋ - 1 = (n - 3)/2`, so `2*i + 2 = n - 1 < n` (in bounds).",
          "For `n = 1`, `n/2 - 1 = -1`, so the loop does not execute.",
          "When `n` is even, `2*(n/2 - 1) + 2 = n` IS evaluated and accesses `arr[n]`.",
        ],
      },
    },
  ],

  "dsa-tree-heap-sort": [
    {
      id: "su-t3g-1",
      title: "Two-Phase Heap Sort Algorithm",
      summary: [
        "- **Phase 1 (Build Max-Heap)**: Convert `arr[0..n-1]` into a max-heap in `O(n)` using bottom-up `siftDown`.",
        "- **Phase 2 (`n - 1` Extractions)**: For `end = n - 1` down to `1`, swap `arr[0]` (current max) with `arr[end]`, then call `siftDown(0)` on heap size `end`.",
        "- Sorting ascending uses a **max-heap** (placing largest elements at the back); sorting descending uses a **min-heap**.",
      ].join("\n"),
      keyTrap: "Heap Sort uses a **max-heap** for **ascending** sort—not a min-heap (which would require a separate output array).",
      mcq: {
        id: "su-t3g-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "To sort an array in **ascending** order **in-place** using Heap Sort, which heap type is built in Phase 1 and why?",
        options: [
          "Min-heap, because the smallest element is placed at index `0` and stays fixed",
          "Max-heap, because each extraction swaps the largest remaining element to the end of the array",
          "Min-heap, because `siftDown` only works on min-heaps",
          "Max-heap, because building a min-heap takes `O(n log n)`",
        ],
        correctOptionIndex: 1,
        answer:
          "Max-heap, because each extraction swaps the largest remaining element to the end of the array",
        explanation:
          "Swapping the max at `arr[0]` into `arr[end]` grows the sorted suffix from right to left in-place while shrinking the heap prefix `arr[0..end-1]`.",
        optionExplanations: [
          "If you fix `arr[0]`, the remaining `arr[1..n-1]` is no longer a valid 0-indexed heap.",
          "Correct: max-heap places the maximum at the back (`end = n-1 .. 1`) in-place.",
          "`siftDown` works identically on both min-heaps and max-heaps.",
          "Building either a min-heap or max-heap takes `O(n)`.",
        ],
      },
    },
    {
      id: "su-t3g-2",
      title: "Exact Array Trace After First 2 Extractions",
      summary: [
        "- Starting from max-heap `[10, 5, 3, 4, 1]` (`n = 5`):",
        "- **Extraction 1** (`end = 4`): swap `10` & `1` -> `[1, 5, 3, 4 | 10]`; `siftDown(0)` on size `4` swaps `1` with `5`, then `1` with `4` -> `[5, 4, 3, 1 | 10]`.",
        "- **Extraction 2** (`end = 3`): swap `5` & `1` -> `[1, 4, 3 | 5, 10]`; `siftDown(0)` on size `3` swaps `1` with `4` -> **`[4, 1, 3, 5, 10]`**.",
      ].join("\n"),
      keyTrap: "Always restrict `siftDown` to the current heap size `end`—never touch the already-sorted elements at indices `>= end`.",
      mcq: {
        id: "su-t3g-q2",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Phase 1 of Heap Sort produces the max-heap `[10, 5, 3, 4, 1]`. What is the exact array after the **first 2** extract-max steps of Phase 2?",
        options: [
          "`[4, 3, 1, 5, 10]`",
          "`[5, 4, 3, 1, 10]`",
          "`[4, 1, 3, 5, 10]`",
          "`[3, 4, 1, 5, 10]`",
        ],
        correctOptionIndex: 2,
        answer: "`[4, 1, 3, 5, 10]`",
        explanation:
          "Step 1 puts `10` at index `4` and sifts `1` down -> `[5, 4, 3, 1, 10]`. Step 2 swaps `5` and `1` -> `[1, 4, 3, 5, 10]`, then sifts `1` down with larger child `4` -> `[4, 1, 3, 5, 10]`.",
        optionExplanations: [
          "Index `1` (`1`) cannot swap with index `2` (`3`); they are siblings, not parent-child.",
          "That is the state after only 1 extraction.",
          "Correct: `5` and `10` are sorted at the end, and `[4, 1, 3]` is the remaining max-heap.",
          "Incorrectly sifted `1` with `3` instead of larger child `4`.",
        ],
      },
    },
    {
      id: "su-t3g-3",
      title: "Guaranteed `Θ(n log n)` Best, Average, and Worst Case",
      summary: [
        "- Unlike Quick Sort (`O(n^2)` worst case), Heap Sort's time is **`Θ(n log n)`** in the **best, average, and worst** cases (when keys are distinct).",
        "- Phase 1 takes `O(n)`; Phase 2 performs `n - 1` `siftDown` calls, each costing at most `O(log n)`.",
        "- Even on an already-sorted array, Phase 1 rearranges it into a max-heap and Phase 2 still runs `n - 1` extractions (`Θ(n log n)`).",
      ].join("\n"),
      keyTrap: "Heap Sort is NOT adaptive: an already-sorted array still takes `Θ(n log n)` (only all-equal keys take `O(n)`).",
      mcq: {
        id: "su-t3g-q3",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What are the best-case and worst-case time complexities of Heap Sort on an array of `n` **distinct** elements?",
        options: [
          "Best: `O(n)`, Worst: `O(n log n)`",
          "Best: `O(n log n)`, Worst: `O(n^2)`",
          "Best: `O(n)`, Worst: `O(n^2)`",
          "Best: `Θ(n log n)`, Worst: `Θ(n log n)`",
        ],
        correctOptionIndex: 3,
        answer: "Best: `Θ(n log n)`, Worst: `Θ(n log n)`",
        explanation:
          "With distinct keys, every `extractMax` swaps a small leaf element to the root, which must sift down `Θ(log n)` levels on average/best/worst case, giving `Θ(n log n)` across all cases.",
        optionExplanations: [
          "Heap Sort is not adaptive to pre-sorted distinct inputs.",
          "Heap Sort never degrades to `O(n^2)`.",
          "Neither bound matches Heap Sort.",
          "Correct: guaranteed `Θ(n log n)` in best, average, and worst cases.",
        ],
      },
    },
    {
      id: "su-t3g-4",
      title: "Strict `O(1)` Auxiliary Space (In-Place)",
      summary: [
        "- With iterative `siftDown`, Heap Sort sorts completely **in-place** using **`O(1)`** auxiliary memory.",
        "- By comparison, Merge Sort needs `O(n)` auxiliary space (for arrays) and Quick Sort needs `O(log n)` average / `O(n)` worst-case recursion stack.",
        "- This makes Heap Sort ideal for memory-constrained embedded systems requiring a strict `O(n log n)` worst-case guarantee.",
      ].join("\n"),
      keyTrap: "Heap Sort is the only standard comparison sort that achieves both **`O(n log n)` worst-case time** and **`O(1)` auxiliary space**.",
      mcq: {
        id: "su-t3g-q4",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which comparison-based sorting algorithm guarantees **`O(n log n)` worst-case time** while using only **`O(1)` auxiliary space** (with iterative implementation)?",
        options: [
          "Heap Sort",
          "Merge Sort",
          "Quick Sort",
          "Counting Sort",
        ],
        correctOptionIndex: 0,
        answer: "Heap Sort",
        explanation:
          "Iterative Heap Sort uses `O(1)` extra space and guarantees `O(n log n)` worst-case time. Merge Sort needs `O(n)` space, Quick Sort has `O(n^2)` worst-case time and `O(log n)` stack space, and Counting Sort is non-comparison.",
        optionExplanations: [
          "Correct: Heap Sort combines `O(n log n)` worst-case time with `O(1)` space.",
          "Standard array Merge Sort requires `O(n)` auxiliary space.",
          "Quick Sort has `O(n^2)` worst-case time and `O(log n)` stack space.",
          "Counting Sort is not a comparison-based sort and uses `O(n + k)` space.",
        ],
      },
    },
    {
      id: "su-t3g-5",
      title: "Why Heap Sort Is Unstable with Equal Keys",
      summary: [
        "- **Stability** means equal keys preserve their original relative order after sorting.",
        "- Heap Sort is **unstable** because long-distance swaps (root `0` swapped with `end`, and `siftDown` jumps `i -> 2i + 1`) reorder equal keys across unrelated subtrees.",
        "- Example: `[(2, a), (2, b), (1, c)]` -> Phase 1 keeps `(2, a)` at root; Extraction 1 swaps `(2, a)` to the very end, placing `(2, a)` **after** `(2, b)`!",
      ].join("\n"),
      keyTrap: "Even if you use strict `>` instead of `>=` in `siftDown`, Heap Sort remains unstable due to root-to-`end` swaps.",
      mcq: {
        id: "su-t3g-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Trace Heap Sort on `[(2, a), (2, b), (1, c)]` (already a valid max-heap by key). What is the final sorted order?",
        options: [
          "`[(1, c), (2, a), (2, b)]`",
          "`[(1, c), (2, b), (2, a)]`",
          "`[(2, a), (2, b), (1, c)]`",
          "`[(2, b), (1, c), (2, a)]`",
        ],
        correctOptionIndex: 1,
        answer: "`[(1, c), (2, b), (2, a)]`",
        explanation:
          "Extraction 1 swaps root `(2, a)` with last `(1, c)` -> `[(1, c), (2, b) | (2, a)]`, then `siftDown` swaps `(1, c)` with `(2, b)` -> `[(2, b), (1, c) | (2, a)]`. Extraction 2 swaps `(2, b)` with `(1, c)` -> `[(1, c), (2, b), (2, a)]`, reversing `(a, b)`!",
        optionExplanations: [
          "Assumes stability, which Heap Sort lacks.",
          "Correct: `(2, a)` is placed at the last index first, ending up after `(2, b)`.",
          "Leaves the array unsorted.",
          "Not sorted ascending by key.",
        ],
      },
    },
    {
      id: "su-t3g-6",
      title: "Poor CPU Cache Locality vs Quick Sort",
      summary: [
        "- Although both Heap Sort and Quick Sort are `O(n log n)` average time, **Quick Sort is typically 2-3x faster in practice**.",
        "- Quick Sort scans memory **sequentially** (`i++`, `j--`), maximizing CPU **L1/L2 cache line hits** and hardware prefetching.",
        "- Heap Sort jumps between `i`, `2i + 1`, and `2i + 2` (stride doubles every level), causing frequent **cache misses**.",
      ].join("\n"),
      keyTrap: "Big-O ignores constant factors; cache-line misses make Heap Sort's constant factor noticeably larger than Quick Sort's.",
      mcq: {
        id: "su-t3g-q6",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does Quick Sort usually outperform Heap Sort in wall-clock speed on large in-memory arrays despite Heap Sort's better worst-case Big-O?",
        options: [
          "Quick Sort performs fewer comparisons on all inputs",
          "Heap Sort has `O(n)` auxiliary memory allocation overhead",
          "Quick Sort exhibits sequential spatial locality (cache-friendly), whereas Heap Sort jumps across `i` and `2i + 1` (cache misses)",
          "Heap Sort cannot be implemented for primitive integer arrays",
        ],
        correctOptionIndex: 2,
        answer:
          "Quick Sort exhibits sequential spatial locality (cache-friendly), whereas Heap Sort jumps across `i` and `2i + 1` (cache misses)",
        explanation:
          "Quick Sort's partition scans contiguous memory, benefiting from cache lines and prefetchers. Heap Sort's parent-to-child strides (`i -> 2i + 1`) jump across memory pages and cause cache misses.",
        optionExplanations: [
          "Quick Sort can perform more comparisons on poor pivots.",
          "Heap Sort uses `O(1)` auxiliary space.",
          "Correct: spatial cache locality is the primary practical advantage of Quick Sort.",
          "Heap Sort works directly on primitive arrays.",
        ],
      },
    },
    {
      id: "su-t3g-7",
      title: "Introsort Depth-Limit Fallback",
      summary: [
        "- **Introsort** (used in C++ `std::sort`) combines Quick Sort, Heap Sort, and Insertion Sort.",
        "- It starts with Quick Sort for cache speed, but tracks recursion depth; if depth exceeds **`2 · ⌊log2 n⌋`**, it switches that subarray to **Heap Sort**.",
        "- This guarantees **`O(n log n)` worst-case time** (preventing Quick Sort's `O(n^2)` blowup) while keeping Quick Sort's average-case speed.",
      ].join("\n"),
      keyTrap: "Introsort falls back to **Heap Sort** (not Merge Sort) when recursion depth exceeds `2 log2 n` so auxiliary space stays `O(log n)`.",
      mcq: {
        id: "su-t3g-q7",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In **Introsort** (such as C++ `std::sort`), which algorithm does it switch to when Quick Sort's recursion depth exceeds `2 · ⌊log2 n⌋`?",
        options: [
          "Merge Sort",
          "Radix Sort",
          "Bubble Sort",
          "Heap Sort",
        ],
        correctOptionIndex: 3,
        answer: "Heap Sort",
        explanation:
          "Introsort switches to Heap Sort on deep recursion to guarantee `O(n log n)` worst-case time in-place without `O(n)` extra memory.",
        optionExplanations: [
          "Merge Sort would require `O(n)` extra space.",
          "Radix Sort is non-comparison and not used in generic comparison `std::sort`.",
          "Bubble Sort is `O(n^2)`.",
          "Correct: Heap Sort bounds the worst case to `O(n log n)` in `O(1)` extra space.",
        ],
      },
    },
  ],

  "dsa-tree-fenwick": [
    {
      id: "su-t3h-1",
      title: "`lowbit(i) = i & -i` Two's Complement Binary Trick",
      summary: [
        "- A **Fenwick Tree (Binary Indexed Tree / BIT)** relies on `lowbit(i) = i & -i`, which isolates the **lowest set bit** (rightmost `1`) of `i`.",
        "- In two's complement, `-i = (~i) + 1`, which flips all bits to the left of the rightmost `1` and keeps the rightmost `1` and trailing `0`s intact.",
        "- `bit[i]` stores the sum of the range `[i - lowbit(i) + 1, i]` of length `lowbit(i)`.",
      ].join("\n"),
      keyTrap: "`i & -i` is a power of 2 (not the bit position itself!): for `i = 12` (`1100_2`), `lowbit(12) = 4`, not `2`.",
      mcq: {
        id: "su-t3h-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For `i = 12`, what is `i & -i` and which 1-based input array range does `bit[12]` store?",
        options: [
          "`4`, covering `[9, 12]`",
          "`2`, covering `[11, 12]`",
          "`4`, covering `[8, 12]`",
          "`8`, covering `[5, 12]`",
        ],
        correctOptionIndex: 0,
        answer: "`4`, covering `[9, 12]`",
        explanation:
          "`12 = 1100_2`, `-12 = ...11110100_2`, so `12 & -12 = 0100_2 = 4`. Thus `bit[12]` covers `4` elements ending at `12`: `[12 - 4 + 1, 12] = [9, 12]`.",
        optionExplanations: [
          "Correct: `lowbit(12) = 4`, so `bit[12]` sums `arr[9..12]`.",
          "`2` is the 0-based bit position, not `2^2 = 4`.",
          "`[8, 12]` has length `5`, not `4`.",
          "`8` is the highest set bit of `12`, not the lowest.",
        ],
      },
    },
    {
      id: "su-t3h-2",
      title: "1-Based Indexing Mandatory (Infinite Loop at `0`)",
      summary: [
        "- Fenwick Trees **must use 1-based indexing** (`1..n`), with `bit[0]` unused.",
        "- If you call `pointAdd(0, delta)`, `0 + (0 & -0) = 0 + 0 = 0`, causing an **infinite loop**!",
        "- Similarly, `prefixSum(i)` terminates specifically when `i` reaches `0` (`while (i > 0)`).",
      ].join("\n"),
      keyTrap: "Never pass `i = 0` to `pointAdd(i, delta)` in a BIT—`0 + (0 & 0) = 0` loops forever.",
      mcq: {
        id: "su-t3h-q2",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does a Fenwick Tree require 1-based indexing (`1..n`) instead of 0-based indexing (`0..n-1`)?",
        options: [
          "Because `0 & -0` is undefined in C++ and Java",
          "Because at `i = 0`, `i += (i & -i)` evaluates to `0`, causing an infinite loop in `pointAdd`",
          "Because `bit[0]` is reserved to store the total sum of the array",
          "Because `lowbit(i)` is negative for even indices",
        ],
        correctOptionIndex: 1,
        answer:
          "Because at `i = 0`, `i += (i & -i)` evaluates to `0`, causing an infinite loop in `pointAdd`",
        explanation:
          "Since `0 & -0 = 0`, `i += i & -i` never advances past `0` when `i = 0`. Using 1-based indices ensures `i & -i >= 1` for all `i in [1..n]`.",
        optionExplanations: [
          "`0 & -0` is well-defined and equals `0`.",
          "Correct: `0 + (0 & -0) = 0` never reaches `> n`.",
          "`bit[0]` is simply an unused sentinel; total sum is `prefixSum(n)`.",
          "`i & -i` is always positive for `i >= 1`.",
        ],
      },
    },
    {
      id: "su-t3h-3",
      title: "`prefixSum(i)` Loop (`i -= i & -i`)",
      summary: [
        "- To compute `prefixSum(i) = arr[1] + ... + arr[i]`, accumulate `bit[i]` and strip the lowest set bit: `i -= i & -i` while `i > 0`.",
        "- Each step clears one `1`-bit from `i`, so the loop runs at most `popcount(i) <= ⌊log2 n⌋ + 1` times.",
        "- Time complexity is **`O(log n)`** and auxiliary space is **`O(1)`**.",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: "int prefixSum(int i) {\n  int s = 0;\n  for (; i > 0; i -= i & -i) s += bit[i];\n  return s;\n}",
      },
      keyTrap: "`prefixSum` **subtracts** `i & -i` (`i -= i & -i`), whereas `pointAdd` **adds** `i & -i` (`i += i & -i`).",
      mcq: {
        id: "su-t3h-q3",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which exact sequence of `bit[]` indices is summed by `prefixSum(7)` in a 1-indexed Fenwick Tree?",
        options: [
          "`bit[7], bit[5], bit[1]`",
          "`bit[7], bit[4], bit[2], bit[1]`",
          "`bit[7], bit[6], bit[4]`",
          "`bit[7], bit[8]`",
        ],
        correctOptionIndex: 2,
        answer: "`bit[7], bit[6], bit[4]`",
        explanation:
          "`7` (`111_2`, lowbit `1`) -> `7 - 1 = 6` (`110_2`, lowbit `2`) -> `6 - 2 = 4` (`100_2`, lowbit `4`) -> `4 - 4 = 0` (stop). Summed: `bit[7] + bit[6] + bit[4]`.",
        optionExplanations: [
          "Subtracting `lowbit(7) = 1` gives `6`, not `5`.",
          "Confuses `7`'s binary bits with the `prefixSum` sequence.",
          "Correct: `7 -> 6 -> 4 -> 0`.",
          "Adding `i & -i` is for `pointAdd`, not `prefixSum`.",
        ],
      },
    },
    {
      id: "su-t3h-4",
      title: "`pointAdd(i, delta)` Loop (`i += i & -i`)",
      summary: [
        "- To add `delta` to `arr[i]`, update every `bit[j]` whose range contains `i`.",
        "- Those indices are generated by `for (; i <= n; i += i & -i) bit[i] += delta;`.",
        "- Each step carries `i` upward to a strictly higher power of `2` suffix, taking **`O(log n)`** time.",
      ].join("\n"),
      keyTrap: "Always bound `pointAdd` with `i <= n` (inclusive of `n` since 1-based!), not `i < n`.",
      mcq: {
        id: "su-t3h-q4",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a 1-indexed Fenwick Tree of size `n = 8`, which `bit[]` indices are updated when calling `pointAdd(3, delta)`?",
        options: [
          "`bit[3], bit[6]`",
          "`bit[3], bit[5], bit[7]`",
          "`bit[3], bit[4], bit[6], bit[8]`",
          "`bit[3], bit[4], bit[8]`",
        ],
        correctOptionIndex: 3,
        answer: "`bit[3], bit[4], bit[8]`",
        explanation:
          "`3` (`011_2`, lowbit `1`) -> `3 + 1 = 4` (`100_2`, lowbit `4`) -> `4 + 4 = 8` (`1000_2`, lowbit `8`) -> `8 + 8 = 16 > 8` (stop). Updated: `3, 4, 8`.",
        optionExplanations: [
          "Does not follow `i += i & -i` (`3 + 1 = 4`, not `6`).",
          "Increments by `2` instead of `i & -i`.",
          "`4 + 4 = 8`, so `6` is skipped.",
          "Correct: `3 -> 4 -> 8`.",
        ],
      },
    },
    {
      id: "su-t3h-5",
      title: "Range Sum `[L, R] = prefixSum(R) - prefixSum(L - 1)`",
      summary: [
        "- Because addition is **invertible** (has subtraction), any range sum `[L, R]` (`1 <= L <= R <= n`) equals `prefixSum(R) - prefixSum(L - 1)`.",
        "- Each range query makes 2 `prefixSum` calls, running in **`O(log n)`** time.",
        "- When `L = 1`, `prefixSum(0)` returns `0`, cleanly yielding `prefixSum(R)`.",
      ].join("\n"),
      keyTrap: "Subtract `prefixSum(L - 1)`, NOT `prefixSum(L)`—otherwise `arr[L]` is excluded from the range `[L, R]`.",
      mcq: {
        id: "su-t3h-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using a Fenwick Tree, how is the inclusive range sum `arr[L] + ... + arr[R]` (`1 <= L <= R <= n`) computed and in what time?",
        options: [
          "`prefixSum(R) - prefixSum(L - 1)` in `O(log n)`",
          "`prefixSum(R) - prefixSum(L)` in `O(log n)`",
          "`bit[R] - bit[L - 1]` in `O(1)`",
          "`prefixSum(R) + prefixSum(L - 1)` in `O(log n)`",
        ],
        correctOptionIndex: 0,
        answer: "`prefixSum(R) - prefixSum(L - 1)` in `O(log n)`",
        explanation:
          "`prefixSum(R)` sums `1..R` and `prefixSum(L - 1)` sums `1..(L-1)`. Their difference is `L..R`, computed in `2 * O(log n) = O(log n)` time.",
        optionExplanations: [
          "Correct: `prefixSum(R) - prefixSum(L - 1)` includes `arr[L]` and runs in `O(log n)`.",
          "Excludes `arr[L]` from the sum.",
          "`bit[i]` only stores a partial block of length `i & -i`, not the full prefix `1..i`.",
          "Adds the prefix twice instead of subtracting it.",
        ],
      },
    },
    {
      id: "su-t3h-6",
      title: "`O(n)` Linear Build vs `O(n log n)` Build",
      summary: [
        "- Calling `pointAdd(i, arr[i])` for `i = 1..n` builds a BIT in `O(n log n)` time.",
        "- **Linear `O(n)` build**: copy `bit[i] = arr[i]` for `1..n`, then for `i = 1..n`, set `j = i + (i & -i)` and if `j <= n`, do `bit[j] += bit[i]`.",
        "- Each node passes its accumulated sum to its **immediate parent** `j` in the Fenwick tree once, taking **`O(n)`** time.",
      ].join("\n"),
      keyTrap: "In the `O(n)` build, only add `bit[i]` to its **immediate** parent `j = i + (i & -i)`—do not loop `j` all the way to `n`.",
      mcq: {
        id: "su-t3h-q6",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How can a Fenwick Tree of size `n` be initialized from an array `arr[1..n]` in **`O(n)`** time instead of `O(n log n)`?",
        options: [
          "Call `pointAdd(i, arr[i])` in reverse from `n` down to `1`",
          "Initialize `bit[i] = arr[i]`, then for `i = 1..n` add `bit[i]` only to its immediate parent `j = i + (i & -i)` (if `j <= n`)",
          "Initialize `bit[i] = arr[i]`, then for `i = 1..n` add `bit[i]` to `bit[i - (i & -i)]`",
          "A Fenwick Tree cannot be built faster than `O(n log n)`",
        ],
        correctOptionIndex: 1,
        answer:
          "Initialize `bit[i] = arr[i]`, then for `i = 1..n` add `bit[i]` only to its immediate parent `j = i + (i & -i)` (if `j <= n`)",
        explanation:
          "Processing `i` from `1` to `n` ensures `bit[i]` is already finalized before it is added once to its immediate parent `i + (i & -i)`, yielding `O(n)` total work.",
        optionExplanations: [
          "Calling `pointAdd` for all `n` elements in any order still takes `O(n log n)`.",
          "Correct: single-parent propagation in `i = 1..n` order takes `O(n)` time.",
          "`i - (i & -i)` is the `prefixSum` ancestor, not the update parent.",
          "`O(n)` construction is standard via immediate-parent propagation.",
        ],
      },
    },
    {
      id: "su-t3h-7",
      title: "Fenwick Tree (BIT) vs Segment Tree",
      summary: [
        "- **Space**: BIT uses **`n + 1`** slots (`O(n)` with tiny constant); Segment Tree uses up to **`4n`** slots.",
        "- **Invertibility**: Standard BIT requires an **invertible** operation (like `+` / `-` or `XOR`) to answer `[L, R]` via `query(R) - query(L - 1)`.",
        "- **General RMQ**: `min(L, R)` and `max(L, R)` are **not invertible**, so general range-min/max queries with updates require a **Segment Tree**.",
      ].join("\n"),
      keyTrap: "A standard Fenwick Tree CANNOT answer arbitrary `[L, R]` range minimum/maximum queries with point updates because `min`/`max` lack an inverse.",
      mcq: {
        id: "su-t3h-q7",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which problem requires a **Segment Tree** rather than a standard single **Fenwick Tree (BIT)**?",
        options: [
          "Point updates and prefix sum queries `[1, R]`",
          "Point updates and range XOR queries `[L, R]`",
          "Point updates and arbitrary range minimum queries `min(L, R)`",
          "Point updates and range sum queries `[L, R]`",
        ],
        correctOptionIndex: 2,
        answer: "Point updates and arbitrary range minimum queries `min(L, R)`",
        explanation:
          "Addition and XOR are invertible (`sum(L, R) = pre(R) - pre(L-1)`, `xor(L, R) = pre(R) ^ pre(L-1)`). `min` is non-invertible, so a standard BIT cannot compute `min(L, R)` from prefixes.",
        optionExplanations: [
          "BIT handles prefix sums natively in `O(log n)`.",
          "XOR is self-inverse (`a ^ a = 0`), so BIT handles range XOR.",
          "Correct: `min` has no inverse operation, requiring a Segment Tree.",
          "Range sum is invertible via subtraction.",
        ],
      },
    },
  ],
};
