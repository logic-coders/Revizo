import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_17: DSACodingProblem[] = [
  {
    id: "lca-in-bst",
    sequenceNumber: 315,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--medium",
    topicTitle: "Medium",
    title: "LCA in BST",
    difficulty: "Core",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/lca-in-bst",
      leetcodeUrl:
        "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/lowest-common-ancestor-of-a-binary-search-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the root of a Binary Search Tree (BST) with unique node values and two integer values `p` and `q` that are guaranteed to exist in the tree, return the Lowest Common Ancestor (LCA) node of `p` and `q`. A node is allowed to be a descendant of itself, so if one target is an ancestor of the other, that ancestor is the LCA.",
      inputFormat:
        "A `TreeNode` pointer/reference `root` representing the BST (each node holds `data`), along with two integers `p` and `q`.",
      outputFormat:
        "Return the `TreeNode` corresponding to the lowest common ancestor of `p` and `q`.",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "1 <= Node.val <= 10^5",
        "All values in the BST are unique.",
        "Both p and q are guaranteed to exist in the BST.",
      ],
      examples: [
        {
          input: "root = [5, 3, 6, 2, 4, null, 7], p = 2, q = 4",
          output: "3",
          explanation:
            "Starting at root 5, both 2 and 4 are less than 5, so we move to 3. At node 3, 2 < 3 < 4, so the paths split and 3 is their lowest common ancestor.",
        },
        {
          input: "root = [5, 3, 6, 2, 4, null, 7], p = 2, q = 7",
          output: "5",
          explanation:
            "At root 5, 2 < 5 and 7 > 5, so 2 lies in the left subtree and 7 lies in the right subtree. Thus 5 is the LCA.",
        },
      ],
      starterSignatureNote:
        "C++: `TreeNode* lca(TreeNode* root, int p, int q)` (`TreeNode` uses `int data`) | Java: `public TreeNode lca(TreeNode root, int p, int q)` (`TreeNode` uses `int data`).",
    },
    bruteForce: {
      label: "Root-to-Node Path Recording & Prefix Comparison",
      intuition: {
        thinking:
          "Ignoring BST ordering, the lowest common ancestor of two nodes in any binary tree is simply the last node shared by their paths starting from the root.",
        coreIdea:
          "Record the root-to-node path for `p` in one list of `TreeNode` references and the root-to-node path for `q` in a second list. Scan both lists from index 0 simultaneously until the nodes diverge; the last matching node is the LCA.",
        whyItWorks:
          "Every node in a tree has a unique simple path from the root. Any common ancestor must appear in both root-to-node paths, and since paths are ordered top-down, the deepest common ancestor is the last index where both paths agree.",
      },
      visual: {
        title: "Root-to-Node Path Comparison for p=2, q=4",
        caption: "Both paths share [5, 3] before splitting to 2 and 4.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Path to p = 2",
              statusNote: "Root -> Left -> Left",
              cells: [
                { label: "5", highlight: "accent" },
                { label: "3", highlight: "success" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Path to q = 4",
              statusNote: "Root -> Left -> Right",
              cells: [
                { label: "5", highlight: "accent" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Last Common Prefix Node",
              statusNote: "Index 1 matches (3), Index 2 differs (2 != 4)",
              cells: [
                { label: "5 (common)", highlight: "accent" },
                { label: "3 (LCA)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Path Buffers",
            desc: "Two vectors/lists storing pointers along the path from root to p and root to q.",
          },
          {
            label: "Prefix Matcher",
            desc: "Advances an index i while pathP[i] == pathQ[i] and returns pathP[i - 1].",
          },
        ],
        walkthroughSteps: [
          "Traverse down to locate p=2, recording path [5, 3, 2].",
          "Traverse down to locate q=4, recording path [5, 3, 4].",
          "Compare element by element: index 0 (5 == 5), index 1 (3 == 3), index 2 (2 != 4).",
          "Return the last identical node at index 1, which is node 3.",
        ],
      },
      algorithm: {
        steps: [
          "Write a helper `findPath(node, target, path)` that searches the tree (using BST ordering or DFS) and records nodes along the root-to-target path.",
          "Invoke `findPath(root, p, pathP)` and `findPath(root, q, pathQ)`.",
          "Iterate `i` from `0` up to `min(pathP.size(), pathQ.size()) - 1` while `pathP[i] == pathQ[i]`.",
          "Return the last equal node encountered (or `nullptr` if `root` is null).",
        ],
        pseudocode: `function lca(root, p, q):
    if root == null: return null
    pathP <- pathFromRoot(root, p)
    pathQ <- pathFromRoot(root, q)
    ans <- null
    i <- 0
    while i < size(pathP) and i < size(pathQ) and pathP[i] == pathQ[i]:
        ans <- pathP[i]
        i <- i + 1
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    bool findPath(TreeNode* node, int target, vector<TreeNode*>& path) {
        if (node == nullptr) return false;
        path.push_back(node);
        if (node->data == target) return true;
        if (findPath(node->left, target, path) || findPath(node->right, target, path)) {
            return true;
        }
        path.pop_back();
        return false;
    }

public:
    TreeNode* lca(TreeNode* root, int p, int q) {
        if (root == nullptr) return nullptr;
        vector<TreeNode*> pathP, pathQ;
        if (!findPath(root, p, pathP) || !findPath(root, q, pathQ)) {
            return nullptr;
        }
        TreeNode* ancestor = nullptr;
        size_t limit = min(pathP.size(), pathQ.size());
        for (size_t i = 0; i < limit; ++i) {
            if (pathP[i] == pathQ[i]) {
                ancestor = pathP[i];
            } else {
                break;
            }
        }
        return ancestor;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private boolean findPath(TreeNode node, int target, List<TreeNode> path) {
        if (node == null) return false;
        path.add(node);
        if (node.data == target) return true;
        if (findPath(node.left, target, path) || findPath(node.right, target, path)) {
            return true;
        }
        path.remove(path.size() - 1);
        return false;
    }

    public TreeNode lca(TreeNode root, int p, int q) {
        if (root == null) return null;
        List<TreeNode> pathP = new ArrayList<>();
        List<TreeNode> pathQ = new ArrayList<>();
        if (!findPath(root, p, pathP) || !findPath(root, q, pathQ)) {
            return null;
        }
        TreeNode ancestor = null;
        int limit = Math.min(pathP.size(), pathQ.size());
        for (int i = 0; i < limit; i++) {
            if (pathP.get(i) == pathQ.get(i)) {
                ancestor = pathP.get(i);
            } else {
                break;
            }
        }
        return ancestor;
    }
}`,
        lineByLineNotes: [
          "`findPath` performs standard backtracking DFS so it works even without exploiting BST ordering, popping nodes that do not lead to `target`.",
          "Comparing node pointers (`pathP[i] == pathQ[i]`) finds the deepest common ancestor before the two root-to-node paths diverge.",
        ],
        equivalenceNote:
          "Both C++ and Java implementations compare node references along stored root-to-node paths and return `nullptr`/`null` if either target is missing.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "General DFS may visit all N nodes twice (once for p and once for q), followed by a prefix scan of at most N pointers.",
        spaceExplanation:
          "Storing both paths and the recursion call stack can take up to O(N) space in a skewed tree.",
      },
    },
    optimized: {
      label: "Iterative BST Split-Point Walk",
      intuition: {
        thinking:
          "In a BST, every node's value immediately tells us whether a target lies in its left subtree, right subtree, or at the node itself—no full-tree DFS or path storage is needed.",
        coreIdea:
          "Start a pointer `cur` at `root`. While `cur` is non-null: if both `p` and `q` are strictly smaller than `cur->data`, step left; if both are strictly greater than `cur->data`, step right; otherwise, `p` and `q` split into different branches (or one equals `cur->data`), so `cur` is the LCA.",
        whyItWorks:
          "Because every node in `cur`'s left subtree is `< cur->data` and every node in `cur`'s right subtree is `> cur->data`, the first node where `p` and `q` do not fall onto the same side must be their lowest common ancestor.",
        bruteForceBottleneck:
          "General binary tree DFS ignores BST ordering, visiting unrelated subtrees and allocating two O(H) path lists.",
        eliminatedWork:
          "Eliminates exploring irrelevant subtrees, eliminates path arrays, and removes recursion stack overhead via a single while loop.",
        techniqueUsed: "Iterative BST Value-Guided Descent",
        comparisonWithBruteForce:
          "Reduces time from O(N) to O(H) (O(log N) on balanced BSTs) and drops auxiliary space from O(N) to O(1).",
      },
      visual: {
        title: "BST Split-Point Walk on [5, 3, 6, 2, 4, null, 7] (p=2, q=4)",
        caption: "Both 2 and 4 < 5 -> move left to 3; 2 < 3 < 4 -> split point found at 3.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n5", x: 210, y: 36, label: "5", sub: "2,4 < 5", highlight: "accent" },
            { id: "n3", x: 120, y: 112, label: "3", sub: "LCA", highlight: "success" },
            { id: "n6", x: 300, y: 112, label: "6", highlight: "pruned" },
            { id: "n2", x: 70, y: 190, label: "2", sub: "p", highlight: "warn" },
            { id: "n4", x: 170, y: 190, label: "4", sub: "q", highlight: "warn" },
            { id: "n7", x: 350, y: 190, label: "7", highlight: "pruned" },
          ],
          edges: [
            { from: "n5", to: "n3", highlight: true },
            { from: "n5", to: "n6", dashed: true },
            { from: "n3", to: "n2", highlight: true },
            { from: "n3", to: "n4", highlight: true },
            { from: "n6", to: "n7", dashed: true },
          ],
        },
        components: [
          {
            label: "Pruned Subtree (6, 7)",
            desc: "Skipped immediately because both p=2 and q=4 are strictly smaller than 5.",
          },
          {
            label: "Split Node (3)",
            desc: "Since 2 < 3 and 4 > 3, paths diverge here, making 3 the lowest common ancestor.",
          },
        ],
        walkthroughSteps: [
          "Start at cur = 5: both 2 < 5 and 4 < 5, so prune the right subtree and step to cur = 3.",
          "At cur = 3: 2 < 3 while 4 > 3, so p and q cannot both lie in one subtree.",
          "Return node 3 immediately as the LCA without visiting any other nodes.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `TreeNode* cur = root`.",
          "Loop while `cur != nullptr`:",
          "If `p < cur->data && q < cur->data`, move `cur = cur->left`.",
          "Else if `p > cur->data && q > cur->data`, move `cur = cur->right`.",
          "Else return `cur` (either `p` and `q` lie on opposite sides or one equals `cur->data`).",
        ],
        pseudocode: `function lca(root, p, q):
    cur <- root
    while cur != null:
        if p < cur.data and q < cur.data:
            cur <- cur.left
        else if p > cur.data and q > cur.data:
            cur <- cur.right
        else:
            return cur
    return null`,
      },
      code: {
        cpp: `#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    TreeNode* lca(TreeNode* root, int p, int q) {
        TreeNode* cur = root;
        while (cur != nullptr) {
            if (p < cur->data && q < cur->data) {
                cur = cur->left;
            } else if (p > cur->data && q > cur->data) {
                cur = cur->right;
            } else {
                // Split point reached, or one target equals cur->data
                return cur;
            }
        }
        return nullptr;
    }
};`,
        java: `/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public TreeNode lca(TreeNode root, int p, int q) {
        TreeNode cur = root;
        while (cur != null) {
            if (p < cur.data && q < cur.data) {
                cur = cur.left;
            } else if (p > cur.data && q > cur.data) {
                cur = cur.right;
            } else {
                // Split point reached, or one target equals cur.data
                return cur;
            }
        }
        return null;
    }
}`,
        lineByLineNotes: [
          "Both `p < cur->data && q < cur->data` and `p > cur->data && q > cur->data` guarantee we only descend when both nodes strictly share the same subtree.",
          "The `else` branch covers both `min(p,q) < cur->data < max(p,q)` and `cur->data == p || cur->data == q`, returning `cur` in O(1) space.",
        ],
        equivalenceNote:
          "Both C++ and Java use identical iterative pointer descent with O(1) extra memory and no recursion.",
      },
      complexity: {
        time: "O(H)",
        space: "O(1)",
        timeExplanation:
          "Follows a single root-to-split-point path of length at most the tree height H (O(log N) balanced, O(N) skewed).",
        spaceExplanation:
          "Only a single pointer `cur` is maintained iteratively.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Root-to-node DFS path recording + prefix comparison",
          optimized: "Iterative BST value-guided split-point walk",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(H) (O(log N) balanced, O(N) skewed)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N) for path lists and recursion stack",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works for arbitrary binary trees without BST ordering",
          optimized: "Single-pass, zero extra memory, prunes whole subtrees",
        },
        {
          parameter: "Limitations",
          bruteForce: "Ignores BST invariant and allocates extra path storage",
          optimized: "Assumes BST property and that both p and q exist in the tree",
        },
      ],
      preferableReason:
        "The iterative BST split-point walk directly leverages the BST invariant to locate the LCA in O(H) time and constant O(1) auxiliary space.",
      tradeoffNote:
        "If p or q were NOT guaranteed to exist in the BST, the iterative split-point method would need an extra O(H) search to verify existence, whereas path recording checks existence automatically.",
    },
    takeaways: {
      keyConcept:
        "In a BST, the LCA of two existing nodes is the first node along the search path from root whose value lies inclusively between `min(p, q)` and `max(p, q)`.",
      algorithmicPattern: "BST Property-Guided Descent (Split-Point Detection)",
      commonMistakes: [
        "Forgetting that a node can be its own descendant, so when `cur->data == p` or `cur->data == q`, `cur` itself is the LCA.",
        "Using `<=` instead of `<` when deciding whether to descend left/right, which wrongly skips past `cur` when one target equals `cur->data`.",
      ],
      edgeCases: [
        "One target is an ancestor of the other (e.g., `p = 3, q = 4` -> returns `3`).",
        "Completely skewed BST (height H = N), where iterative descent avoids stack overflow unlike recursion.",
      ],
      interviewTips: [
        "Prefer the iterative `while (cur != nullptr)` loop over recursion to guarantee O(1) space even on skewed trees.",
        "Clarify with the interviewer whether `p` and `q` are guaranteed to exist in the BST; if not, verify membership first.",
      ],
      relatedProblemIds: [
        "inorder-successor-and-predecessor-in-bst",
        "construct-a-bst-from-a-preorder-traversal",
        "two-sum-in-bst",
      ],
    },
  },
  {
    id: "construct-a-bst-from-a-preorder-traversal",
    sequenceNumber: 316,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--medium",
    topicTitle: "Medium",
    title: "Construct a BST from a preorder traversal",
    difficulty: "Core",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/construct-a-bst-from-a-preorder-traversal",
      leetcodeUrl:
        "https://leetcode.com/problems/construct-binary-search-tree-from-preorder-traversal/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/construct-a-bst-from-a-preorder-traversal",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `preorder` representing the preorder traversal (Root -> Left -> Right) of a Binary Search Tree with unique values, reconstruct the BST and return its root node.",
      inputFormat:
        "An array/vector of unique integers `preorder`.",
      outputFormat:
        "Return the root `TreeNode` of the reconstructed BST.",
      constraints: [
        "1 <= preorder.length <= 100",
        "1 <= preorder[i] <= 1000",
        "All values in preorder are unique.",
      ],
      examples: [
        {
          input: "preorder = [8, 5, 1, 7, 10, 12]",
          output: "[8, 5, 10, 1, 7, null, 12]",
          explanation:
            "8 is the root. Values < 8 ([5, 1, 7]) form the left subtree with root 5, and values > 8 ([10, 12]) form the right subtree with root 10.",
        },
        {
          input: "preorder = [1, 3]",
          output: "[1, null, 3]",
          explanation:
            "1 is the root, there are no elements < 1, and 3 becomes the right child of 1.",
        },
      ],
      starterSignatureNote:
        "C++: `TreeNode* bstFromPreorder(vector<int>& preorder)` (`TreeNode` uses `int data`) | Java: `public TreeNode bstFromPreorder(int[] preorder)` (`TreeNode` uses `int data`).",
    },
    bruteForce: {
      label: "Sequential BST Insertion from Root",
      intuition: {
        thinking:
          "Because preorder visits a parent before either of its children, inserting elements of `preorder` from left to right into an initially empty BST naturally places every parent before its descendants.",
        coreIdea:
          "Create the root from `preorder[0]`, then for every subsequent value `x` in `preorder`, walk down from `root` comparing `x` against each node's `data` to insert `x` at the matching null leaf slot.",
        whyItWorks:
          "In preorder, every ancestor of a node appears earlier in the array, so when `x` is inserted, its exact parent is already present in the tree and BST comparisons guide `x` to its unique valid position.",
      },
      visual: {
        title: "Sequential Insertion for [8, 5, 1, 7, 10, 12]",
        caption: "Each element walks down from root 8 until reaching an empty child pointer.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Insert 8, then 5",
              statusNote: "5 < 8 -> left of 8",
              cells: [
                { label: "root=8", highlight: "accent" },
                { label: "8.left=5", highlight: "success" },
              ],
            },
            {
              stepTitle: "Insert 1, then 7",
              statusNote: "Both < 8; 1 < 5 (left), 7 > 5 (right)",
              cells: [
                { label: "5.left=1", highlight: "success" },
                { label: "5.right=7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Insert 10, then 12",
              statusNote: "10 > 8 (right); 12 > 10 (right)",
              cells: [
                { label: "8.right=10", highlight: "accent" },
                { label: "10.right=12", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Root Anchor",
            desc: "preorder[0] becomes the permanent root of the BST.",
          },
          {
            label: "BST Insert Walk",
            desc: "Traverses down from root for each remaining element, spending up to O(H) steps per insert.",
          },
        ],
        walkthroughSteps: [
          "Create root = 8.",
          "Insert 5 (5 < 8 -> left of 8), then 1 (1 < 8, 1 < 5 -> left of 5), then 7 (7 < 8, 7 > 5 -> right of 5).",
          "Insert 10 (10 > 8 -> right of 8) and 12 (12 > 8, 12 > 10 -> right of 10).",
        ],
      },
      algorithm: {
        steps: [
          "If `preorder` is empty, return `nullptr`.",
          "Create `root = new TreeNode(preorder[0])`.",
          "For `i` from `1` to `preorder.size() - 1`, call an iterative `insert(root, preorder[i])` helper.",
          "In `insert`, step left when `val < cur->data` and right when `val > cur->data` until an empty child slot is found, then attach `new TreeNode(val)`.",
        ],
        pseudocode: `function bstFromPreorder(preorder):
    if preorder is empty: return null
    root <- new TreeNode(preorder[0])
    for i from 1 to size(preorder) - 1:
        cur <- root
        while true:
            if preorder[i] < cur.data:
                if cur.left == null:
                    cur.left <- new TreeNode(preorder[i])
                    break
                cur <- cur.left
            else:
                if cur.right == null:
                    cur.right <- new TreeNode(preorder[i])
                    break
                cur <- cur.right
    return root`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void insertNode(TreeNode* root, int val) {
        TreeNode* cur = root;
        while (true) {
            if (val < cur->data) {
                if (cur->left == nullptr) {
                    cur->left = new TreeNode(val);
                    return;
                }
                cur = cur->left;
            } else {
                if (cur->right == nullptr) {
                    cur->right = new TreeNode(val);
                    return;
                }
                cur = cur->right;
            }
        }
    }

public:
    TreeNode* bstFromPreorder(vector<int>& preorder) {
        if (preorder.empty()) return nullptr;
        TreeNode* root = new TreeNode(preorder[0]);
        for (size_t i = 1; i < preorder.size(); ++i) {
            insertNode(root, preorder[i]);
        }
        return root;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void insertNode(TreeNode root, int val) {
        TreeNode cur = root;
        while (true) {
            if (val < cur.data) {
                if (cur.left == null) {
                    cur.left = new TreeNode(val);
                    return;
                }
                cur = cur.left;
            } else {
                if (cur.right == null) {
                    cur.right = new TreeNode(val);
                    return;
                }
                cur = cur.right;
            }
        }
    }

    public TreeNode bstFromPreorder(int[] preorder) {
        if (preorder == null || preorder.length == 0) return null;
        TreeNode root = new TreeNode(preorder[0]);
        for (int i = 1; i < preorder.length; i++) {
            insertNode(root, preorder[i]);
        }
        return root;
    }
}`,
        lineByLineNotes: [
          "Each call to `insertNode` walks strictly down from `root` to attach `preorder[i]` as a new leaf.",
          "Using an iterative `while (true)` loop avoids extra recursion depth during insertion.",
        ],
        equivalenceNote:
          "Both C++ and Java implementations perform identical iterative top-down BST insertions.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1) auxiliary (O(N) for the output tree)",
        timeExplanation:
          "On a skewed BST (sorted or reverse-sorted preorder), inserting the i-th element traverses i nodes, totaling 1 + 2 + ... + (N-1) = O(N^2).",
        spaceExplanation:
          "Iterative insertion uses only constant extra variables beyond the constructed tree nodes.",
      },
    },
    optimized: {
      label: "Upper-Bound Guided Single-Pass Recursion",
      intuition: {
        thinking:
          "Instead of restarting from the root for every element, we can advance a single global index `idx` through `preorder` once, passing down an upper bound that tells each subtree when to stop consuming elements.",
        coreIdea:
          "Maintain a shared index `idx` and pass an upper limit `bound` (initially `+infinity`). If `idx == n` or `preorder[idx] > bound`, the current subtree has no more nodes and returns `null`. Otherwise, create `node = preorder[idx++]`, build `node.left` with upper bound `node.data`, and build `node.right` with the inherited `bound`.",
        whyItWorks:
          "Preorder visits Root, then the entire Left subtree (all values strictly `< node.data`), then the entire Right subtree (all values `< bound` and `> node.data`). Because all elements `< node.data` are consumed before `node.right` begins, a single upper bound is sufficient to separate left, right, and ancestor boundaries.",
        bruteForceBottleneck:
          "Top-down insertion re-walks from the root for every node, repeating O(N) comparisons in skewed trees.",
        eliminatedWork:
          "Eliminates repeated root-to-leaf descents by visiting and allocating each element of `preorder` exactly once.",
        techniqueUsed: "Single-Pass Upper-Bound Preorder Recursion",
        comparisonWithBruteForce:
          "Improves worst-case time from O(N^2) to O(N) while using only O(H) recursion stack space.",
      },
      visual: {
        title: "Upper-Bound Recursion on [8, 5, 1, 7, 10, 12]",
        caption: "Each recursive frame carries the maximum allowed value for its subtree.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n8", x: 210, y: 36, label: "8", sub: "bound=INF", highlight: "accent" },
            { id: "n5", x: 120, y: 112, label: "5", sub: "bound=8", highlight: "success" },
            { id: "n10", x: 300, y: 112, label: "10", sub: "bound=INF", highlight: "success" },
            { id: "n1", x: 70, y: 190, label: "1", sub: "bound=5", highlight: "warn" },
            { id: "n7", x: 170, y: 190, label: "7", sub: "bound=8", highlight: "warn" },
            { id: "n12", x: 350, y: 190, label: "12", sub: "bound=INF", highlight: "warn" },
          ],
          edges: [
            { from: "n8", to: "n5", label: "<8", highlight: true },
            { from: "n8", to: "n10", label: "<INF", highlight: true },
            { from: "n5", to: "n1", label: "<5", highlight: true },
            { from: "n5", to: "n7", label: "<8", highlight: true },
            { from: "n10", to: "n12", label: "<INF", highlight: true },
          ],
        },
        components: [
          {
            label: "Cursor (idx)",
            desc: "Monotonically advances from 0 to N - 1 as each node is allocated once.",
          },
          {
            label: "Upper Bound (bound)",
            desc: "Restricts left children to < parent.data and right children to < ancestor's bound.",
          },
        ],
        walkthroughSteps: [
          "Consume 8 (bound=INF); recurse left with bound=8.",
          "Consume 5 (5<8); recurse left with bound=5 -> consumes 1, then 7 > 5 stops 1's children and 5's left.",
          "Back at 5, recurse right with bound=8 -> consumes 7 (7<8); 10 > 8 terminates 5's subtree.",
          "Back at 8, recurse right with bound=INF -> consumes 10 and 12.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `idx = 0` (passed by reference in C++, or a 1-element array `int[] idx = {0}` in Java).",
          "Define `build(preorder, idx, bound)`:",
          "Base check: if `idx == preorder.length || preorder[idx] > bound`, return `nullptr`.",
          "Create `TreeNode* node = new TreeNode(preorder[idx++])`.",
          "Assign `node->left = build(preorder, idx, node->data)` and `node->right = build(preorder, idx, bound)`, then return `node`.",
        ],
        pseudocode: `function build(preorder, idx, bound):
    if idx == size(preorder) or preorder[idx] > bound:
        return null
    root <- new TreeNode(preorder[idx])
    idx <- idx + 1
    root.left <- build(preorder, idx, root.data)
    root.right <- build(preorder, idx, bound)
    return root

function bstFromPreorder(preorder):
    idx <- 0
    return build(preorder, idx, +INFINITY)`,
      },
      code: {
        cpp: `#include <climits>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    TreeNode* build(const vector<int>& preorder, size_t& idx, long long bound) {
        if (idx >= preorder.size() || static_cast<long long>(preorder[idx]) > bound) {
            return nullptr;
        }
        TreeNode* node = new TreeNode(preorder[idx++]);
        node->left = build(preorder, idx, static_cast<long long>(node->data));
        node->right = build(preorder, idx, bound);
        return node;
    }

public:
    TreeNode* bstFromPreorder(vector<int>& preorder) {
        size_t idx = 0;
        return build(preorder, idx, LLONG_MAX);
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private TreeNode build(int[] preorder, int[] idx, long bound) {
        if (idx[0] >= preorder.length || preorder[idx[0]] > bound) {
            return null;
        }
        TreeNode node = new TreeNode(preorder[idx[0]++]);
        node.left = build(preorder, idx, node.data);
        node.right = build(preorder, idx, bound);
        return node;
    }

    public TreeNode bstFromPreorder(int[] preorder) {
        if (preorder == null || preorder.length == 0) return null;
        int[] idx = new int[]{0};
        return build(preorder, idx, Long.MAX_VALUE);
    }
}`,
        lineByLineNotes: [
          "Using `LLONG_MAX` / `Long.MAX_VALUE` as the initial upper bound avoids overflow issues even if node values reach `INT_MAX`.",
          "Each call either returns `null` immediately or advances `idx` by 1, bounding total recursive calls to at most `2N + 1`.",
        ],
        equivalenceNote:
          "C++ passes `idx` by reference (`size_t&`) and Java passes a mutable 1-element `int[] idx` wrapper; both execute the exact same recursion.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H)",
        timeExplanation:
          "Each element is visited once to construct its node, and each node makes at most two recursive calls that immediately fail the bound check.",
        spaceExplanation:
          "Recursion stack depth is bounded by the height H of the resulting BST (O(log N) balanced, O(N) skewed).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Sequential BST insertion from root",
          optimized: "Single-pass upper-bound guided recursion",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) auxiliary",
          optimized: "O(H) recursion stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero recursion stack and very easy to trace",
          optimized: "Optimal linear O(N) construction time",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades to quadratic time on monotonic inputs",
          optimized: "Uses O(N) stack frames on a completely skewed input",
        },
      ],
      preferableReason:
        "Upper-bound recursion builds the unique BST in optimal O(N) time by tracking a single advancing cursor and subtree ceiling.",
      tradeoffNote:
        "An iterative monotonic-stack variant achieves the same O(N) time and O(H) space without call-stack recursion if stack overflow on huge N is a concern.",
    },
    takeaways: {
      keyConcept:
        "Unlike a general binary tree (which needs both preorder and inorder), a BST's sorted invariant uniquely determines left vs. right subtrees from preorder alone using a single upper bound.",
      algorithmicPattern: "Preorder Construction with Upper-Bound Pruning",
      commonMistakes: [
        "Passing `INT_MAX` when inputs could include `INT_MAX` (use `long long`/`Long.MAX_VALUE` as sentinel).",
        "Sorting `preorder` to get `inorder` and running general tree reconstruction, which costs O(N log N) instead of O(N).",
      ],
      edgeCases: [
        "Strictly increasing `preorder` (right-skewed BST) or strictly decreasing `preorder` (left-skewed BST).",
        "Single-node array `preorder = [x]`.",
      ],
      interviewTips: [
        "Explain why a lower bound is unnecessary during preorder construction: all elements belonging to the left subtree are strictly smaller than `root->data` and are consumed before the right recursive call begins.",
        "Also mention the alternative O(N) monotonic stack approach if asked for an iterative version.",
      ],
      relatedProblemIds: [
        "lca-in-bst",
        "inorder-successor-and-predecessor-in-bst",
        "correct-bst-with-two-nodes-swapped",
      ],
    },
  },
  {
    id: "inorder-successor-and-predecessor-in-bst",
    sequenceNumber: 317,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--medium",
    topicTitle: "Medium",
    title: "Inorder successor and predecessor in BST",
    difficulty: "Core",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/inorder-successor-and-predecessor-in-bst",
      leetcodeUrl: "https://leetcode.com/problems/inorder-successor-in-bst/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/inorder-successor-and-predecessor-in-a-bst",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given the root of a Binary Search Tree (BST) with unique node values and an integer `key` present in the BST, find the inorder predecessor (largest value strictly smaller than `key`) and the inorder successor (smallest value strictly greater than `key`). Return them as a two-element list `[predecessor, successor]`, using `-1` whenever either does not exist.",
      inputFormat:
        "A `TreeNode` `root` representing the BST and an integer `key`.",
      outputFormat:
        "Return a list/vector of two integers `[predecessor, successor]`, with `-1` for a missing predecessor or successor.",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "1 <= Node.val <= 10^5",
        "All node values in the BST are unique.",
        "key is present in the BST.",
      ],
      examples: [
        {
          input: "root = [5, 2, 10, 1, 4, 7, 12], key = 10",
          output: "[7, 12]",
          explanation:
            "Inorder traversal is [1, 2, 4, 5, 7, 10, 12]. Immediately before 10 is 7 (predecessor) and immediately after 10 is 12 (successor).",
        },
        {
          input: "root = [5, 2, 10, 1, 4, 7, 12], key = 12",
          output: "[10, -1]",
          explanation:
            "12 is the maximum value in the BST, so its predecessor is 10 and there is no successor (-1).",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> succPredBST(TreeNode* root, int key)` | Java: `List<Integer> succPredBST(TreeNode root, int key)` (returning `[predecessor, successor]`).",
    },
    bruteForce: {
      label: "Full Inorder Traversal + Binary Search",
      intuition: {
        thinking:
          "The inorder traversal of a BST lists all node values in sorted ascending order, so the predecessor and successor of `key` are simply the neighbors immediately to the left and right of `key` in that sorted sequence.",
        coreIdea:
          "Collect the entire inorder traversal into an array `vals`, locate the index `idx` of `key` using binary search, and return `[idx > 0 ? vals[idx - 1] : -1, idx + 1 < n ? vals[idx + 1] : -1]`.",
        whyItWorks:
          "Inorder traversal visits nodes in strictly increasing order for a BST with unique keys, so adjacent array entries are exact inorder predecessors and successors.",
      },
      visual: {
        title: "Inorder Sequence Lookup for key = 10",
        caption: "Sorted inorder sequence exposes predecessor at idx - 1 and successor at idx + 1.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "2", highlight: "dim" },
            { index: "2", value: "4", highlight: "dim" },
            { index: "3", value: "5", highlight: "dim" },
            { index: "4", value: "7", highlight: "success" },
            { index: "5", value: "10", highlight: "accent" },
            { index: "6", value: "12", highlight: "warn" },
          ],
          pointers: [
            { label: "pred", cellIndex: 4, color: "success" },
            { label: "key", cellIndex: 5, color: "accent" },
            { label: "succ", cellIndex: 6, color: "warn" },
          ],
        },
        components: [
          {
            label: "Sorted Inorder Array",
            desc: "Stores all N BST values in ascending order via DFS.",
          },
          {
            label: "Neighbor Lookup",
            desc: "Finds key at index 5 and reads index 4 (7) and index 6 (12).",
          },
        ],
        walkthroughSteps: [
          "Run inorder DFS on [5, 2, 10, 1, 4, 7, 12] to produce [1, 2, 4, 5, 7, 10, 12].",
          "Binary search locates key = 10 at index 5.",
          "Return [vals[4], vals[6]] = [7, 12].",
        ],
      },
      algorithm: {
        steps: [
          "Perform a recursive inorder traversal (`left -> root -> right`) to store all values in `vals`.",
          "Use binary search (`lower_bound`) to find the index `idx` where `vals[idx] == key` (or where `key` would appear).",
          "Set `pred = (idx > 0) ? vals[idx - 1] : -1` and `succ = (idx + 1 < n) ? vals[idx + 1] : -1`.",
          "Return `{pred, succ}`.",
        ],
        pseudocode: `function succPredBST(root, key):
    vals <- []
    inorder(root, vals)
    idx <- lowerBound(vals, key)
    pred <- -1
    succ <- -1
    if idx > 0: pred <- vals[idx - 1]
    if idx < size(vals) and vals[idx] == key:
        if idx + 1 < size(vals): succ <- vals[idx + 1]
    else if idx < size(vals):
        succ <- vals[idx]
    return [pred, succ]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void inorder(TreeNode* node, vector<int>& vals) {
        if (node == nullptr) return;
        inorder(node->left, vals);
        vals.push_back(node->data);
        inorder(node->right, vals);
    }

public:
    vector<int> succPredBST(TreeNode* root, int key) {
        vector<int> vals;
        inorder(root, vals);
        auto it = lower_bound(vals.begin(), vals.end(), key);
        int idx = static_cast<int>(it - vals.begin());
        int n = static_cast<int>(vals.size());
        int pred = (idx > 0) ? vals[idx - 1] : -1;
        int succ = -1;
        if (idx < n && vals[idx] == key) {
            if (idx + 1 < n) succ = vals[idx + 1];
        } else if (idx < n) {
            succ = vals[idx];
        }
        return {pred, succ};
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void inorder(TreeNode node, List<Integer> vals) {
        if (node == null) return;
        inorder(node.left, vals);
        vals.add(node.data);
        inorder(node.right, vals);
    }

    public List<Integer> succPredBST(TreeNode root, int key) {
        List<Integer> vals = new ArrayList<>();
        inorder(root, vals);
        int lo = 0, hi = vals.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (vals.get(mid) < key) lo = mid + 1;
            else hi = mid;
        }
        int n = vals.size();
        int pred = (lo > 0) ? vals.get(lo - 1) : -1;
        int succ = -1;
        if (lo < n && vals.get(lo) == key) {
            if (lo + 1 < n) succ = vals.get(lo + 1);
        } else if (lo < n) {
            succ = vals.get(lo);
        }
        return Arrays.asList(pred, succ);
    }
}`,
        lineByLineNotes: [
          "Using `lower_bound` handles both `key` present in the BST and the edge case where `key` might not exist.",
          "Remember the return order specified by the samples is `[predecessor, successor]`.",
        ],
        equivalenceNote:
          "Both C++ and Java collect the inorder array and run identical lower-bound binary search.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Inorder traversal visits every node in O(N), followed by O(log N) binary search.",
        spaceExplanation:
          "Requires O(N) space for the `vals` array plus O(H) for recursion.",
      },
    },
    optimized: {
      label: "Iterative BST Predecessor & Successor Search",
      intuition: {
        thinking:
          "We do not need to materialize all N values just to find the largest value `< key` and the smallest value `> key`. Walking down from the root directly narrows down the tightest bounds.",
        coreIdea:
          "Run two O(H) iterative walks from `root`: (1) for predecessor, whenever `cur->data < key`, record `pred = cur->data` and move right to look for a larger candidate still `< key`; otherwise move left; (2) for successor, whenever `cur->data > key`, record `succ = cur->data` and move left to look for a smaller candidate still `> key`; otherwise move right.",
        whyItWorks:
          "Every step discards half the remaining search space using the BST invariant. Whenever we take a right turn during the predecessor walk, `cur->data` is strictly smaller than `key` and larger than all previous right-turn candidates, so the final recorded value is the exact maximum `< key` (and symmetrically for successor).",
        bruteForceBottleneck:
          "Full inorder traversal visits all N nodes and allocates an O(N) array even though the tree height is H.",
        eliminatedWork:
          "Skips every subtree outside the search paths to `key` and removes the O(N) array and recursion stack.",
        techniqueUsed: "Dual Iterative BST Bound Search",
        comparisonWithBruteForce:
          "Improves time from O(N) to O(H) and auxiliary space from O(N) to O(1).",
      },
      visual: {
        title: "Iterative BST Bound Search on [5, 2, 10, 1, 4, 7, 12], key=10",
        caption: "Pred walk updates 5 -> 7; Succ walk updates 12.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n5", x: 210, y: 36, label: "5", sub: "pred=5", highlight: "accent" },
            { id: "n2", x: 110, y: 112, label: "2", highlight: "pruned" },
            { id: "n10", x: 310, y: 112, label: "10", sub: "key", highlight: "warn" },
            { id: "n1", x: 60, y: 190, label: "1", highlight: "pruned" },
            { id: "n4", x: 160, y: 190, label: "4", highlight: "pruned" },
            { id: "n7", x: 260, y: 190, label: "7", sub: "pred=7", highlight: "success" },
            { id: "n12", x: 360, y: 190, label: "12", sub: "succ=12", highlight: "success" },
          ],
          edges: [
            { from: "n5", to: "n2", dashed: true },
            { from: "n5", to: "n10", highlight: true },
            { from: "n2", to: "n1", dashed: true },
            { from: "n2", to: "n4", dashed: true },
            { from: "n10", to: "n7", highlight: true },
            { from: "n10", to: "n12", highlight: true },
          ],
        },
        components: [
          {
            label: "Predecessor Search",
            desc: "Tracks largest node < key: visits 5 (pred=5, right), 10 (>=10, left), 7 (pred=7, right->null).",
          },
          {
            label: "Successor Search",
            desc: "Tracks smallest node > key: visits 5 (<=10, right), 10 (<=10, right), 12 (succ=12, left->null).",
          },
        ],
        walkthroughSteps: [
          "Predecessor walk starts at 5: 5 < 10 -> pred=5, go right to 10; 10 >= 10 -> go left to 7; 7 < 10 -> pred=7, go right -> null.",
          "Successor walk starts at 5: 5 <= 10 -> go right to 10; 10 <= 10 -> go right to 12; 12 > 10 -> succ=12, go left -> null.",
          "Return [7, 12] in O(H) time and O(1) extra space.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `pred = -1`, `succ = -1`.",
          "Walk `cur = root` for predecessor: while `cur != nullptr`, if `cur->data < key`, set `pred = cur->data` and `cur = cur->right`; else `cur = cur->left`.",
          "Reset `cur = root` for successor: while `cur != nullptr`, if `cur->data > key`, set `succ = cur->data` and `cur = cur->left`; else `cur = cur->right`.",
          "Return `[pred, succ]`.",
        ],
        pseudocode: `function succPredBST(root, key):
    pred <- -1
    cur <- root
    while cur != null:
        if cur.data < key:
            pred <- cur.data
            cur <- cur.right
        else:
            cur <- cur.left

    succ <- -1
    cur <- root
    while cur != null:
        if cur.data > key:
            succ <- cur.data
            cur <- cur.left
        else:
            cur <- cur.right

    return [pred, succ]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<int> succPredBST(TreeNode* root, int key) {
        int pred = -1;
        TreeNode* cur = root;
        while (cur != nullptr) {
            if (cur->data < key) {
                pred = cur->data;
                cur = cur->right;
            } else {
                cur = cur->left;
            }
        }

        int succ = -1;
        cur = root;
        while (cur != nullptr) {
            if (cur->data > key) {
                succ = cur->data;
                cur = cur->left;
            } else {
                cur = cur->right;
            }
        }

        return {pred, succ};
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public List<Integer> succPredBST(TreeNode root, int key) {
        int pred = -1;
        TreeNode cur = root;
        while (cur != null) {
            if (cur.data < key) {
                pred = cur.data;
                cur = cur.right;
            } else {
                cur = cur.left;
            }
        }

        int succ = -1;
        cur = root;
        while (cur != null) {
            if (cur.data > key) {
                succ = cur.data;
                cur = cur.left;
            } else {
                cur = cur.right;
            }
        }

        return Arrays.asList(pred, succ);
    }
}`,
        lineByLineNotes: [
          "Using strict `<` for predecessor ensures that when `cur->data == key`, we descend left to pick up the rightmost node in `key`'s left subtree (if any).",
          "Using strict `>` for successor ensures that when `cur->data == key`, we descend right to pick up the leftmost node in `key`'s right subtree (if any).",
        ],
        equivalenceNote:
          "Both C++ and Java run the exact same two iterative O(H) loops and return `[pred, succ]`.",
      },
      complexity: {
        time: "O(H)",
        space: "O(1)",
        timeExplanation:
          "Two root-to-leaf passes along the height of the BST, each taking at most O(H) steps.",
        spaceExplanation:
          "Uses only scalar integers and a single traversal pointer `cur`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Full inorder traversal into sorted array + binary search",
          optimized: "Two iterative BST bound searches (pred & succ)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(H)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple conceptually; easily answers many queries via cached array",
          optimized: "Optimal single-query time and constant auxiliary memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates O(N) array and visits the entire tree",
          optimized: "Requires O(H) per query; degrades to O(N) time on skewed BSTs",
        },
      ],
      preferableReason:
        "Dual iterative BST bound search finds both predecessor and successor directly in O(H) time and O(1) space without building an auxiliary array.",
      tradeoffNote:
        "You can also fuse both searches into a single pass (updating `pred` on `< key`, `succ` on `> key`, and on `== key` finding `max(left)` and `min(right)`), which shares the upper path to `key` with the same O(H) asymptotic bound.",
    },
    takeaways: {
      keyConcept:
        "Predecessor is the tightest lower candidate (`< key`) encountered while descending, and successor is the tightest upper candidate (`> key`).",
      algorithmicPattern: "BST Floor / Ceil Variant (Strict Bounds)",
      commonMistakes: [
        "Returning `[successor, predecessor]` instead of `[predecessor, successor]`.",
        "Stopping as soon as `cur->data == key` without descending into `key`'s left/right subtrees.",
      ],
      edgeCases: [
        "`key` is the minimum node in the BST -> predecessor is `-1`.",
        "`key` is the maximum node in the BST -> successor is `-1`.",
        "Single-node BST -> returns `[-1, -1]`.",
      ],
      interviewTips: [
        "Notice how clean the two separate `while` loops are: they work identically even if `key` is NOT present in the tree and never need special-case subtree min/max helpers.",
        "Verify whether missing predecessor/successor should return `-1` or `null` according to the problem signature.",
      ],
      relatedProblemIds: [
        "lca-in-bst",
        "bst-iterator",
        "two-sum-in-bst",
      ],
    },
  },
  {
    id: "bst-iterator",
    sequenceNumber: 318,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--faqs",
    topicTitle: "FAQs",
    title: "BST iterator",
    difficulty: "Core",
    topicTags: ["Binary Search Trees"],
    patternTags: [
      "Tree DFS / Recursive Decomposition",
      "Simulation / Implementation",
    ],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/bst-iterator",
      leetcodeUrl:
        "https://leetcode.com/problems/binary-search-tree-iterator/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/binary-search-tree-iterator",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Implement the `BSTIterator` class that represents an iterator over the inorder (ascending) traversal of a Binary Search Tree (BST). It must support `BSTIterator(root)` to initialize the iterator, `next()` to return the next smallest integer in the BST, and `hasNext()` to return whether at least one unvisited element remains.",
      inputFormat:
        "A `TreeNode` `root` passed to `BSTIterator(root)`, followed by a sequence of `next()` and `hasNext()` method calls.",
      outputFormat:
        "`next()` returns the next integer in ascending inorder sequence; `hasNext()` returns a boolean (`true` if elements remain, else `false`).",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "0 <= Node.val <= 10^5",
        "At most 10^4 calls will be made to next() and hasNext().",
        "next() is always called when hasNext() is true.",
      ],
      examples: [
        {
          input:
            '["BSTIterator", "next", "next", "hasNext", "next", "hasNext", "next", "hasNext", "next", "hasNext"]\nroot = [7, 3, 15, null, null, 9, 20]',
          output: "[3, 7, true, 9, true, 15, true, 20, false]",
          explanation:
            "Inorder sequence is [3, 7, 9, 15, 20]. Each call to next() yields the next value in ascending order until 20, after which hasNext() returns false.",
        },
        {
          input:
            '["BSTIterator", "next", "next", "next", "hasNext", "next", "hasNext"]\nroot = [7, 3, 15, null, null, 9, 20]',
          output: "[3, 7, 9, true, 15, true]",
          explanation:
            "After returning 3, 7, and 9, nodes 15 and 20 remain so hasNext() returns true; after returning 15, node 20 remains so hasNext() still returns true.",
        },
      ],
      starterSignatureNote:
        "C++: `class BSTIterator { public: BSTIterator(TreeNode* root); bool hasNext(); int next(); };` (`TreeNode` uses `int data`) | Java: `class BSTIterator` with identical public methods.",
    },
    bruteForce: {
      label: "Precomputed Full Inorder Array",
      intuition: {
        thinking:
          "If memory proportional to the entire tree is acceptable, we can flatten the BST into its sorted inorder array inside the constructor and serve `next()` and `hasNext()` via a simple array cursor.",
        coreIdea:
          "Run a full recursive inorder traversal during `BSTIterator(root)` to populate `vals`, initialize `pos = 0`, return `pos < vals.size()` in `hasNext()`, and return `vals[pos++]` in `next()`.",
        whyItWorks:
          "Inorder traversal of a BST produces all values in ascending order. Advancing `pos` sequentially reproduces the exact iterator contract in O(1) per call.",
      },
      visual: {
        title: "Flattened Inorder Array Buffer for [7, 3, 15, null, null, 9, 20]",
        caption: "Constructor pre-builds the entire array; cursor pos advances on each next().",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "3", highlight: "dim" },
            { index: "1", value: "7", highlight: "dim" },
            { index: "2", value: "9", highlight: "accent" },
            { index: "3", value: "15", highlight: "success" },
            { index: "4", value: "20", highlight: "success" },
          ],
          pointers: [{ label: "pos", cellIndex: 2, color: "accent" }],
        },
        components: [
          {
            label: "Precomputed Array",
            desc: "Stores all N inorder values upfront inside the constructor.",
          },
          {
            label: "Cursor (pos)",
            desc: "Tracks the next index to return; hasNext() checks pos < N.",
          },
        ],
        walkthroughSteps: [
          "Constructor runs DFS to store [3, 7, 9, 15, 20] and sets pos = 0.",
          "First two next() calls return 3 and 7, advancing pos to 2.",
          "hasNext() checks 2 < 5 -> true; subsequent calls yield 9, 15, 20, then pos == 5 -> hasNext() is false.",
        ],
      },
      algorithm: {
        steps: [
          "In `BSTIterator(root)`, run `inorder(root, vals)` to collect all node values in ascending order and set `pos = 0`.",
          "In `hasNext()`, return `pos < vals.size()`.",
          "In `next()`, return `vals[pos++]`.",
        ],
        pseudocode: `class BSTIterator:
    vals <- []
    pos <- 0

    constructor(root):
        inorder(root, vals)

    hasNext():
        return pos < size(vals)

    next():
        val <- vals[pos]
        pos <- pos + 1
        return val`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class BSTIterator {
private:
    vector<int> vals;
    size_t pos;

    void inorder(TreeNode* node) {
        if (node == nullptr) return;
        inorder(node->left);
        vals.push_back(node->data);
        inorder(node->right);
    }

public:
    BSTIterator(TreeNode* root) : pos(0) {
        inorder(root);
    }

    bool hasNext() {
        return pos < vals.size();
    }

    int next() {
        return vals[pos++];
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class BSTIterator {
    private final List<Integer> vals = new ArrayList<>();
    private int pos = 0;

    private void inorder(TreeNode node) {
        if (node == null) return;
        inorder(node.left);
        vals.add(node.data);
        inorder(node.right);
    }

    public BSTIterator(TreeNode root) {
        inorder(root);
    }

    public boolean hasNext() {
        return pos < vals.size();
    }

    public int next() {
        return vals.get(pos++);
    }
}`,
        lineByLineNotes: [
          "The constructor eagerly visits every node in the tree, paying O(N) time and O(N) memory upfront.",
          "`next()` and `hasNext()` become single array index operations.",
        ],
        equivalenceNote:
          "Both C++ and Java pre-populate an array/list in the constructor and advance a cursor on `next()`.",
      },
      complexity: {
        time: "O(N) constructor, O(1) next() and hasNext()",
        space: "O(N)",
        timeExplanation:
          "Full inorder traversal visits all N nodes once at construction; subsequent iterator calls take O(1).",
        spaceExplanation:
          "Stores all N node values in `vals` regardless of how many `next()` calls are ever made.",
      },
    },
    optimized: {
      label: "Controlled Stack-Based Lazy Inorder Traversal",
      intuition: {
        thinking:
          "An iterator should pause and resume recursion on demand rather than computing all N elements upfront. By explicitly simulating the call stack with only left-spine ancestors, we only store O(H) nodes at any moment.",
        coreIdea:
          "Maintain an explicit stack of `TreeNode` pointers. Helper `pushLeft(node)` pushes `node` and all of its left children onto the stack. Constructor calls `pushLeft(root)`. `hasNext()` returns `!st.empty()`. `next()` pops the top node `cur`, calls `pushLeft(cur->right)`, and returns `cur->data`.",
        whyItWorks:
          "The top of the stack is always the leftmost unvisited node. Once it is popped and yielded, its left subtree is already exhausted, so the next smallest elements lie in `cur->right` (its leftmost chain) followed by the remaining ancestors already on the stack.",
        bruteForceBottleneck:
          "Eagerly stores all N values in an array, violating the O(H) space requirement and doing O(N) work upfront even if only a few `next()` calls occur.",
        eliminatedWork:
          "Eliminates storing visited or unreached nodes by keeping only the active root-to-current left spine on the stack.",
        techniqueUsed: "Lazy Iterative Inorder with Explicit Stack",
        comparisonWithBruteForce:
          "Reduces auxiliary space from O(N) to O(H) while keeping amortized O(1) time per `next()` and strict O(1) `hasNext()`.",
      },
      visual: {
        title: "Lazy Left-Spine Stack on [7, 3, 15, null, null, 9, 20]",
        caption: "Stack holds only the active left chain; popping 7 pushes 15 then 9.",
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "15 (ancestor)", highlight: false },
            { label: "9 (top -> next)", highlight: true },
          ],
          frontLabel: "Top of Stack after next() returns 7",
        },
        components: [
          {
            label: "Left-Spine Stack",
            desc: "Initially holds [7, 3]. Popping 3 yields 3; popping 7 yields 7 and triggers pushLeft(15) -> [15, 9].",
          },
          {
            label: "pushLeft(node)",
            desc: "Walks node -> node.left -> ... pushing at most H nodes across the active path.",
          },
        ],
        walkthroughSteps: [
          "Constructor calls pushLeft(7): stack = [7, 3] (top = 3).",
          "next() pops 3 (right is null) -> returns 3; stack = [7].",
          "next() pops 7 and calls pushLeft(15): pushes 15 and 9 -> returns 7; stack = [15, 9].",
          "Subsequent next() calls yield 9, then 15 (pushLeft(20)), then 20; stack becomes empty so hasNext() returns false.",
        ],
      },
      algorithm: {
        steps: [
          "Define `pushLeft(node)`: while `node != nullptr`, push `node` onto stack `st` and set `node = node->left`.",
          "In `BSTIterator(root)`: call `pushLeft(root)`.",
          "In `hasNext()`: return `!st.empty()`.",
          "In `next()`: pop `TreeNode* cur` from `st`, invoke `pushLeft(cur->right)`, and return `cur->data`.",
        ],
        pseudocode: `class BSTIterator:
    st <- empty stack

    pushLeft(node):
        while node != null:
            st.push(node)
            node <- node.left

    constructor(root):
        pushLeft(root)

    hasNext():
        return not st.empty()

    next():
        cur <- st.pop()
        pushLeft(cur.right)
        return cur.data`,
      },
      code: {
        cpp: `#include <stack>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class BSTIterator {
private:
    stack<TreeNode*> st;

    void pushLeft(TreeNode* node) {
        while (node != nullptr) {
            st.push(node);
            node = node->left;
        }
    }

public:
    BSTIterator(TreeNode* root) {
        pushLeft(root);
    }

    bool hasNext() {
        return !st.empty();
    }

    int next() {
        TreeNode* cur = st.top();
        st.pop();
        pushLeft(cur->right);
        return cur->data;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class BSTIterator {
    private final Deque<TreeNode> st = new ArrayDeque<>();

    private void pushLeft(TreeNode node) {
        while (node != null) {
            st.push(node);
            node = node.left;
        }
    }

    public BSTIterator(TreeNode root) {
        pushLeft(root);
    }

    public boolean hasNext() {
        return !st.isEmpty();
    }

    public int next() {
        TreeNode cur = st.pop();
        pushLeft(cur.right);
        return cur.data;
    }
}`,
        lineByLineNotes: [
          "Each node in the BST is pushed onto the stack once and popped once across the entire traversal.",
          "In Java, `ArrayDeque` is preferred over legacy `Stack` because it is non-synchronized and faster.",
        ],
        equivalenceNote:
          "Both C++ (`std::stack`) and Java (`ArrayDeque`) maintain the exact same lazy left-spine stack invariant.",
      },
      complexity: {
        time: "Amortized O(1) for next(), O(1) for hasNext()",
        space: "O(H)",
        timeExplanation:
          "Although a single `next()` call may push O(H) nodes, each of the N nodes is pushed and popped at most once across all calls, giving O(N) / N = O(1) amortized time per `next()`.",
        spaceExplanation:
          "The stack stores only nodes along one root-to-leaf path (at most H pointers).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Eager full inorder traversal stored in an array",
          optimized: "Controlled lazy left-spine stack",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) constructor, O(1) next()/hasNext()",
          optimized: "Amortized O(1) next(), O(1) hasNext()",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(H)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Strict worst-case O(1) per next() after construction",
          optimized: "Meets O(H) space constraint and lazily avoids visiting unused nodes",
        },
        {
          parameter: "Limitations",
          bruteForce: "Uses O(N) memory and traverses entire tree upfront",
          optimized: "Worst-case single next() step takes O(H) time (amortized O(1))",
        },
      ],
      preferableReason:
        "Controlled lazy stack traversal achieves amortized O(1) per step while using only O(H) auxiliary space, making it scalable and reusable as a building block for dual-pointer BST algorithms.",
      tradeoffNote:
        "Morris traversal could achieve O(1) space without a stack, but temporarily mutating child pointers inside a paused iterator leaves the tree malformed between `next()` calls.",
    },
    takeaways: {
      keyConcept:
        "Simulating inorder recursion lazily with a stack of left-spine nodes reduces iterator memory from O(N) to O(H).",
      algorithmicPattern: "Controlled Stack-Based BST Iterator",
      commonMistakes: [
        "Forgetting to call `pushLeft(cur->right)` after popping `cur` in `next()`, skipping right subtrees.",
        "Modifying tree pointers permanently or failing to handle `root == nullptr`.",
      ],
      edgeCases: [
        "Single-node BST: `hasNext()` is true once, then false.",
        "Left-skewed tree of height N: constructor pushes all N nodes, `next()` pops in O(1) each.",
      ],
      interviewTips: [
        "Explain the amortized O(1) argument clearly: every node is pushed once and popped once over the lifetime of the iterator.",
        "Highlight how reversing `pushLeft` into `pushRight` creates a descending BST iterator used in `Two Sum in BST`.",
      ],
      relatedProblemIds: [
        "two-sum-in-bst",
        "inorder-successor-and-predecessor-in-bst",
        "correct-bst-with-two-nodes-swapped",
      ],
    },
  },
  {
    id: "two-sum-in-bst",
    sequenceNumber: 319,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--faqs",
    topicTitle: "FAQs",
    title: "Two sum in BST",
    difficulty: "Core",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/two-sum-in-bst",
      leetcodeUrl: "https://leetcode.com/problems/two-sum-iv-input-is-a-bst/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/two-sum-in-bst",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the root of a Binary Search Tree (BST) and an integer target `k`, determine whether there exist two distinct nodes in the BST whose values sum to `k`. Return `true` if such a pair exists, otherwise return `false`.",
      inputFormat:
        "A `TreeNode` `root` representing the BST and an integer `k`.",
      outputFormat:
        "Return `true` if any two distinct nodes satisfy `node1.data + node2.data == k`, else `false`.",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "-10^4 <= Node.val <= 10^4",
        "-10^5 <= k <= 10^5",
      ],
      examples: [
        {
          input: "root = [5, 3, 6, 2, 4, null, 7], k = 9",
          output: "true",
          explanation:
            "Pairs such as (2, 7), (3, 6), and (4, 5) exist in the BST and sum to 9.",
        },
        {
          input: "root = [5, 3, 6, 2, 4, null, 7], k = 14",
          output: "false",
          explanation:
            "No two distinct nodes in [2, 3, 4, 5, 6, 7] sum to 14 (7 cannot be paired with itself).",
        },
      ],
      starterSignatureNote:
        "C++: `bool twoSumBST(TreeNode* root, int k)` (`TreeNode` uses `int data`) | Java: `public boolean twoSumBST(TreeNode root, int k)` (`TreeNode` uses `int data`).",
    },
    bruteForce: {
      label: "Inorder Array + Classic Two Pointers",
      intuition: {
        thinking:
          "Because the inorder traversal of a BST is a sorted array, flattening the BST reduces Two Sum in BST directly to the classic Two Sum on a Sorted Array problem.",
        coreIdea:
          "Collect all node values into a sorted list `vals` using inorder DFS, then place pointers `l = 0` and `r = n - 1`. Compute `sum = vals[l] + vals[r]`: return `true` if `sum == k`, increment `l` if `sum < k`, or decrement `r` if `sum > k`.",
        whyItWorks:
          "Monotonicity of the sorted inorder sequence guarantees that incrementing `l` strictly increases the sum and decrementing `r` strictly decreases the sum without skipping any valid pair.",
      },
      visual: {
        title: "Sorted Inorder Array Two-Pointer Scan (k = 9)",
        caption: "l=0 (val 2) and r=5 (val 7) immediately match target 9.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "2", highlight: "success" },
            { index: "1", value: "3", highlight: "dim" },
            { index: "2", value: "4", highlight: "dim" },
            { index: "3", value: "5", highlight: "dim" },
            { index: "4", value: "6", highlight: "dim" },
            { index: "5", value: "7", highlight: "success" },
          ],
          pointers: [
            { label: "l", cellIndex: 0, color: "accent" },
            { label: "r", cellIndex: 5, color: "warn" },
          ],
        },
        components: [
          {
            label: "Inorder Buffer",
            desc: "Sorted vector of all N BST node values.",
          },
          {
            label: "Converging Pointers (l, r)",
            desc: "Strict condition l < r prevents pairing a single node with itself.",
          },
        ],
        walkthroughSteps: [
          "Inorder traversal extracts [2, 3, 4, 5, 6, 7].",
          "Initialize l = 0 (2) and r = 5 (7).",
          "2 + 7 == 9 matches k, so return true immediately.",
        ],
      },
      algorithm: {
        steps: [
          "Traverse the BST inorder to append all node values to `vals`.",
          "Set `l = 0` and `r = vals.size() - 1`.",
          "While `l < r`: compute `sum = vals[l] + vals[r]`. If `sum == k` return `true`; if `sum < k` increment `l`; else decrement `r`.",
          "Return `false` if the pointers meet without finding `k`.",
        ],
        pseudocode: `function twoSumBST(root, k):
    vals <- []
    inorder(root, vals)
    l <- 0
    r <- size(vals) - 1
    while l < r:
        s <- vals[l] + vals[r]
        if s == k: return true
        if s < k: l <- l + 1
        else: r <- r - 1
    return false`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void inorder(TreeNode* node, vector<int>& vals) {
        if (node == nullptr) return;
        inorder(node->left, vals);
        vals.push_back(node->data);
        inorder(node->right, vals);
    }

public:
    bool twoSumBST(TreeNode* root, int k) {
        vector<int> vals;
        inorder(root, vals);
        int l = 0;
        int r = static_cast<int>(vals.size()) - 1;
        while (l < r) {
            int sum = vals[l] + vals[r];
            if (sum == k) return true;
            if (sum < k) {
                ++l;
            } else {
                --r;
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void inorder(TreeNode node, List<Integer> vals) {
        if (node == null) return;
        inorder(node.left, vals);
        vals.add(node.data);
        inorder(node.right, vals);
    }

    public boolean twoSumBST(TreeNode root, int k) {
        List<Integer> vals = new ArrayList<>();
        inorder(root, vals);
        int l = 0;
        int r = vals.size() - 1;
        while (l < r) {
            int sum = vals.get(l) + vals.get(r);
            if (sum == k) return true;
            if (sum < k) {
                l++;
            } else {
                r--;
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "The strict `l < r` guard ensures two distinct nodes are summed (important when `k = 2 * node.data`).",
          "Handles negative node values and negative `k` seamlessly.",
        ],
        equivalenceNote:
          "Both C++ and Java flatten the BST via inorder DFS and run two converging pointers.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Inorder DFS takes O(N) time and the two-pointer scan takes at most O(N) steps.",
        spaceExplanation:
          "Stores all N node values in `vals` in addition to the O(H) recursion stack.",
      },
    },
    optimized: {
      label: "Dual BST Iterators (Forward + Reverse Inorder)",
      intuition: {
        thinking:
          "Instead of materializing the full sorted array of size N, we can simulate the left and right array pointers lazily directly over the BST using one ascending iterator and one descending iterator.",
        coreIdea:
          "Instantiate two `BSTIterator` helpers: `leftIt` (isReverse = false, pushing left spines for ascending `next()`) and `rightIt` (isReverse = true, pushing right spines for descending `next()`). Pull `l = leftIt.next()` and `r = rightIt.next()`, and while `l < r`, compare `l + r` to `k`, advancing `leftIt` if `< k` or `rightIt` if `> k`.",
        whyItWorks:
          "Each iterator maintains only O(H) nodes on its stack and yields the sorted sequence from opposite ends in amortized O(1) per step. Stopping when `l >= r` guarantees the two pointers never cross or pair the same node with itself.",
        bruteForceBottleneck:
          "Stores every single node value in an O(N) array even though two pointers only ever need the current smallest and largest active elements.",
        eliminatedWork:
          "Eliminates the O(N) auxiliary value array and can terminate early before touching the middle of the tree.",
        techniqueUsed: "Dual Lazy BST Iterators (Two Pointers in O(H) Space)",
        comparisonWithBruteForce:
          "Maintains O(N) worst-case time while reducing auxiliary space from O(N) down to O(H).",
      },
      visual: {
        title: "Dual Forward & Reverse BST Iterators on [5, 3, 6, 2, 4, null, 7], k=14",
        caption: "Forward stack yields 2..7 while reverse stack yields 7..2 until l >= r.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n5", x: 210, y: 36, label: "5", highlight: "accent" },
            { id: "n3", x: 120, y: 112, label: "3", sub: "fwd", highlight: "success" },
            { id: "n6", x: 300, y: 112, label: "6", sub: "rev", highlight: "warn" },
            { id: "n2", x: 70, y: 190, label: "2", sub: "l", highlight: "success" },
            { id: "n4", x: 170, y: 190, label: "4", highlight: "pruned" },
            { id: "n7", x: 350, y: 190, label: "7", sub: "r", highlight: "warn" },
          ],
          edges: [
            { from: "n5", to: "n3", highlight: true },
            { from: "n5", to: "n6", highlight: true },
            { from: "n3", to: "n2", highlight: true },
            { from: "n3", to: "n4", dashed: true },
            { from: "n6", to: "n7", highlight: true },
          ],
        },
        components: [
          {
            label: "Forward Iterator (l)",
            desc: "Holds left spine [5, 3, 2], yielding 2, 3, 4, 5, 6, 7 in ascending order.",
          },
          {
            label: "Reverse Iterator (r)",
            desc: "Holds right spine [5, 6, 7], yielding 7, 6, 5, 4, 3, 2 in descending order.",
          },
        ],
        walkthroughSteps: [
          "Initial pull: l = 2, r = 7 -> 2 + 7 = 9 < 14, so advance l to 3, then 4, then 5, then 6.",
          "At l = 6, r = 7 -> 6 + 7 = 13 < 14, so advance l to 7.",
          "Now l = 7 and r = 7 (l < r is false), so loop exits and returns false.",
        ],
      },
      algorithm: {
        steps: [
          "Create a reusable `BSTIter` helper parameterized by `reverse`: if `reverse` is false, push left chain and descend `cur->right` on `next()`; if `reverse` is true, push right chain and descend `cur->left` on `next()`.",
          "If `root == nullptr`, return `false`.",
          "Initialize `leftIt(root, false)` and `rightIt(root, true)`.",
          "Fetch `int l = leftIt.next()` and `int r = rightIt.next()`.",
          "While `l < r`: if `l + r == k`, return `true`; if `l + r < k`, set `l = leftIt.next()`; else set `r = rightIt.next()`.",
          "Return `false` once `l >= r`.",
        ],
        pseudocode: `function twoSumBST(root, k):
    if root == null: return false
    leftIt <- BSTIter(root, reverse=false)
    rightIt <- BSTIter(root, reverse=true)
    l <- leftIt.next()
    r <- rightIt.next()
    while l < r:
        s <- l + r
        if s == k: return true
        if s < k: l <- leftIt.next()
        else: r <- rightIt.next()
    return false`,
      },
      code: {
        cpp: `#include <stack>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    class BSTIter {
        stack<TreeNode*> st;
        bool reverse;

        void pushBranch(TreeNode* node) {
            while (node != nullptr) {
                st.push(node);
                node = reverse ? node->right : node->left;
            }
        }

    public:
        BSTIter(TreeNode* root, bool isReverse) : reverse(isReverse) {
            pushBranch(root);
        }

        int next() {
            TreeNode* cur = st.top();
            st.pop();
            pushBranch(reverse ? cur->left : cur->right);
            return cur->data;
        }
    };

public:
    bool twoSumBST(TreeNode* root, int k) {
        if (root == nullptr) return false;
        BSTIter leftIt(root, false);
        BSTIter rightIt(root, true);
        int l = leftIt.next();
        int r = rightIt.next();
        while (l < r) {
            int sum = l + r;
            if (sum == k) return true;
            if (sum < k) {
                l = leftIt.next();
            } else {
                r = rightIt.next();
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private static class BSTIter {
        private final Deque<TreeNode> st = new ArrayDeque<>();
        private final boolean reverse;

        BSTIter(TreeNode root, boolean reverse) {
            this.reverse = reverse;
            pushBranch(root);
        }

        private void pushBranch(TreeNode node) {
            while (node != null) {
                st.push(node);
                node = reverse ? node.right : node.left;
            }
        }

        int next() {
            TreeNode cur = st.pop();
            pushBranch(reverse ? cur.left : cur.right);
            return cur.data;
        }
    }

    public boolean twoSumBST(TreeNode root, int k) {
        if (root == null) return false;
        BSTIter leftIt = new BSTIter(root, false);
        BSTIter rightIt = new BSTIter(root, true);
        int l = leftIt.next();
        int r = rightIt.next();
        while (l < r) {
            int sum = l + r;
            if (sum == k) return true;
            if (sum < k) {
                l = leftIt.next();
            } else {
                r = rightIt.next();
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "A single `BSTIter` helper parameterized by `reverse` handles both forward and backward inorder traversals without duplicating stack logic.",
          "Because `l < r` always holds while inside the loop and every BST has at least one value, `leftIt` and `rightIt` never exhaust their stacks before `l >= r`.",
        ],
        equivalenceNote:
          "Both C++ and Java share the exact same `BSTIter` class and two-pointer loop.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H)",
        timeExplanation:
          "Both iterators amortize to O(1) per `next()` call and together perform at most N steps until `l >= r`.",
        spaceExplanation:
          "Each of the two stacks holds at most H node pointers simultaneously.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Inorder array flattening + two pointers",
          optimized: "Forward + reverse lazy BST iterators",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(H) (O(log N) balanced)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Very concise and easy to debug",
          optimized: "Avoids O(N) heap allocation and exits early on match",
        },
        {
          parameter: "Limitations",
          bruteForce: "Always traverses and stores all N nodes upfront",
          optimized: "Assumes distinct BST node values when comparing `l < r` directly",
        },
      ],
      preferableReason:
        "Dual BST iterators preserve O(N) time while shrinking auxiliary memory from O(N) to O(H) by streaming smallest and largest elements on demand.",
      tradeoffNote:
        "If a BST allowed duplicate values, comparing `leftNode != rightNode` instead of `l < r` (or returning `l <= r` carefully when nodes differ) prevents falsely terminating on equal duplicate values.",
    },
    takeaways: {
      keyConcept:
        "Combining a forward BSTIterator and a reverse BSTIterator lifts the sorted-array two-pointer pattern directly onto a BST in O(H) space.",
      algorithmicPattern: "Dual-Stack BST Two Pointers",
      commonMistakes: [
        "Using `l <= r` instead of `l < r`, which falsely returns `true` when `k = 2 * x` for a single node `x`.",
        "Using a HashSet in DFS: while O(N) time, it uses O(N) space and ignores the BST ordering entirely.",
      ],
      edgeCases: [
        "Single-node BST (`[5], k = 10`) -> must return `false`.",
        "Negative values and negative target `k` (e.g., `[-3, -5, 1], k = -8`).",
      ],
      interviewTips: [
        "Present the inorder+two-pointer solution first, then propose replacing the array with two lazy `BSTIterator` stacks to optimize space from O(N) to O(H).",
        "Parameterizing `BSTIterator` with `bool isReverse` shows clean, non-duplicated design.",
      ],
      relatedProblemIds: [
        "bst-iterator",
        "lca-in-bst",
        "inorder-successor-and-predecessor-in-bst",
      ],
    },
  },
  {
    id: "correct-bst-with-two-nodes-swapped",
    sequenceNumber: 320,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--faqs",
    topicTitle: "FAQs",
    title: "Correct BST with two nodes swapped",
    difficulty: "Pro",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/correct-bst-with-two-nodes-swapped",
      leetcodeUrl:
        "https://leetcode.com/problems/recover-binary-search-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/recover-binary-search-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the root of a Binary Search Tree (BST) in which the values of exactly two nodes have been mistakenly swapped, restore the tree to a valid BST by fixing those two values without altering the tree's pointer structure.",
      inputFormat:
        "A `TreeNode` `root` representing the corrupted BST (`TreeNode` stores `int data`).",
      outputFormat:
        "Modify the tree in-place so its inorder traversal becomes strictly sorted; nothing is returned (`void`).",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "-2^31 <= Node.val <= 2^31 - 1",
      ],
      examples: [
        {
          input: "root = [1, 3, null, null, 2]",
          output: "[3, 1, null, null, 2]",
          explanation:
            "Inorder is [3, 2, 1] instead of [1, 2, 3]. Swapping values 1 and 3 restores a valid BST.",
        },
        {
          input: "root = [3, 1, 4, null, null, 2]",
          output: "[2, 1, 4, null, null, 3]",
          explanation:
            "Inorder is [1, 3, 2, 4] instead of [1, 2, 3, 4]. Swapping 3 and 2 restores the BST.",
        },
      ],
      starterSignatureNote:
        "C++: `void recoverTree(TreeNode* root)` (`TreeNode` uses `int data`) | Java: `public void recoverTree(TreeNode root)` (`TreeNode` uses `int data`).",
    },
    bruteForce: {
      label: "Inorder Extract, Sort, and Rewrite",
      intuition: {
        thinking:
          "Because the tree's pointer topology is already fixed, the values placed at each inorder position must simply equal the sorted sequence of all node values.",
        coreIdea:
          "Perform a first inorder traversal to collect all node values into an array `vals`, sort `vals`, and run a second inorder traversal that overwrites `node->data = vals[idx++]`.",
        whyItWorks:
          "Sorting restores the unique sorted inorder sequence of the BST, and writing it back in inorder order fixes whichever two nodes were swapped without changing any links.",
      },
      visual: {
        title: "Sort & Rewrite Inorder Values on [3, 1, 4, null, null, 2]",
        caption: "Inorder [1, 3, 2, 4] is sorted to [1, 2, 3, 4] and written back in-order.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "1. Collect Inorder Values",
              statusNote: "3 > 2 inversion detected",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "3", highlight: "warn" },
                { label: "2", highlight: "warn" },
                { label: "4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "2. Sort Array",
              statusNote: "O(N log N)",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "3. Overwrite Inorder Positions",
              statusNote: "Structure unchanged",
              cells: [
                { label: "left=1", highlight: "dim" },
                { label: "root=2", highlight: "success" },
                { label: "r.left=3", highlight: "success" },
                { label: "right=4", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Value Array (vals)",
            desc: "Holds all N node values collected during the first inorder pass.",
          },
          {
            label: "Inorder Rewriter",
            desc: "Second inorder pass updates each node's `data` field in place.",
          },
        ],
        walkthroughSteps: [
          "First inorder pass collects [1, 3, 2, 4].",
          "Sorting yields [1, 2, 3, 4].",
          "Second inorder pass assigns 1 -> left, 2 -> root, 3 -> right.left, 4 -> right.",
        ],
      },
      algorithm: {
        steps: [
          "Collect all node values into `vals` via inorder DFS.",
          "Sort `vals` in ascending order.",
          "Maintain an index `idx = 0` and run a second inorder DFS, setting `node->data = vals[idx++]` at each visited node.",
        ],
        pseudocode: `function recoverTree(root):
    vals <- []
    collectInorder(root, vals)
    sort(vals)
    idx <- 0
    writeInorder(root, vals, idx)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void collect(TreeNode* node, vector<int>& vals) {
        if (node == nullptr) return;
        collect(node->left, vals);
        vals.push_back(node->data);
        collect(node->right, vals);
    }

    void rewrite(TreeNode* node, const vector<int>& vals, size_t& idx) {
        if (node == nullptr) return;
        rewrite(node->left, vals, idx);
        node->data = vals[idx++];
        rewrite(node->right, vals, idx);
    }

public:
    void recoverTree(TreeNode* root) {
        vector<int> vals;
        collect(root, vals);
        sort(vals.begin(), vals.end());
        size_t idx = 0;
        rewrite(root, vals, idx);
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void collect(TreeNode node, List<Integer> vals) {
        if (node == null) return;
        collect(node.left, vals);
        vals.add(node.data);
        collect(node.right, vals);
    }

    private void rewrite(TreeNode node, List<Integer> vals, int[] idx) {
        if (node == null) return;
        rewrite(node.left, vals, idx);
        node.data = vals.get(idx[0]++);
        rewrite(node.right, vals, idx);
    }

    public void recoverTree(TreeNode root) {
        List<Integer> vals = new ArrayList<>();
        collect(root, vals);
        Collections.sort(vals);
        rewrite(root, vals, new int[]{0});
    }
}`,
        lineByLineNotes: [
          "Two simple inorder passes preserve the exact tree topology while repairing all swapped values.",
          "Works even if more than two nodes were out of order, though at the cost of O(N log N) time and O(N) memory.",
        ],
        equivalenceNote:
          "Both C++ and Java sort the extracted inorder list and rewrite values on a second pass.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Collecting and rewriting take O(N) each, dominated by sorting the N values in O(N log N).",
        spaceExplanation:
          "Stores all N values in `vals` alongside the O(H) recursion stack.",
      },
    },
    optimized: {
      label: "Morris Inorder Traversal with Inversion Pointers",
      intuition: {
        thinking:
          "Swapping two elements in a sorted sequence creates either one adjacent inversion (e.g. [1, 3, 2, 4]) or two separated inversions (e.g. [3, 2, 1]). We can detect those two exact nodes in one inorder pass using Morris threading in O(1) extra space.",
        coreIdea:
          "Walk the BST in inorder using Morris Traversal (temporarily linking the inorder predecessor's `right` pointer to `cur`, then restoring it). Track `prev`, `first`, `middle`, and `last`. Whenever `prev->data > cur->data`: if `first` is null, record `first = prev` and `middle = cur`; else record `last = cur`. After traversal completes (ensuring all threads are removed), swap `first->data` with `(last ? last : middle)->data`.",
        whyItWorks:
          "If the swapped nodes are adjacent in inorder, only one inversion occurs (`first` and `middle` are the swapped pair). If they are non-adjacent, the first inversion marks the larger misplaced node (`first = prev`) and the second inversion marks the smaller misplaced node (`last = cur`). Morris traversal visits nodes in exact inorder without recursion or a stack.",
        bruteForceBottleneck:
          "Extracts and sorts an O(N) array even though only two nodes are out of place.",
        eliminatedWork:
          "Eliminates sorting, eliminates the O(N) value array, and removes recursion stack overhead via Morris threading.",
        techniqueUsed: "O(1)-Space Morris Inorder Inversion Detection",
        comparisonWithBruteForce:
          "Improves time from O(N log N) to O(N) and reduces auxiliary space from O(N) to strict O(1).",
      },
      visual: {
        title: "Inorder Inversion Detection on [1, 3, null, null, 2]",
        caption: "Inorder [3, 2, 1] produces two inversions: (3 > 2) and (2 > 1).",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n1", x: 210, y: 36, label: "1", sub: "last (swap)", highlight: "success" },
            { id: "n3", x: 120, y: 112, label: "3", sub: "first (swap)", highlight: "warn" },
            { id: "n2", x: 170, y: 190, label: "2", sub: "middle", highlight: "accent" },
          ],
          edges: [
            { from: "n1", to: "n3", highlight: true },
            { from: "n3", to: "n2", highlight: true },
          ],
        },
        components: [
          {
            label: "First Inversion (3 > 2)",
            desc: "Sets first = node(3) and middle = node(2).",
          },
          {
            label: "Second Inversion (2 > 1)",
            desc: "Sets last = node(1). Because last is non-null, swap first(3) and last(1).",
          },
        ],
        walkthroughSteps: [
          "Morris visits 3 (prev=null), then 2: 3 > 2 -> first=3, middle=2.",
          "Morris visits 1: 2 > 1 -> last=1.",
          "Finish Morris loop so all temporary predecessor threads are cleaned up.",
          "Swap first->data (3) and last->data (1) -> tree becomes [3, 1, null, null, 2].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `cur = root`, `prev = first = middle = last = nullptr`.",
          "Run Morris Inorder loop while `cur != nullptr`:",
          "If `cur->left == nullptr`: check inversion (`prev != nullptr && prev->data > cur->data`), update `first/middle/last`, set `prev = cur`, move `cur = cur->right`.",
          "Else find rightmost node `pred` in `cur->left` (while `pred->right != nullptr && pred->right != cur`).",
          "If `pred->right == nullptr`: set `pred->right = cur` and `cur = cur->left`; else restore `pred->right = nullptr`, check inversion with `prev`, set `prev = cur`, move `cur = cur->right`.",
          "After the loop finishes, if `first && last`, swap `first->data` and `last->data`; else if `first && middle`, swap `first->data` and `middle->data`.",
        ],
        pseudocode: `function recoverTree(root):
    cur <- root
    prev, first, middle, last <- null, null, null, null
    while cur != null:
        if cur.left == null:
            if prev != null and prev.data > cur.data:
                if first == null: first <- prev; middle <- cur
                else: last <- cur
            prev <- cur
            cur <- cur.right
        else:
            pred <- cur.left
            while pred.right != null and pred.right != cur:
                pred <- pred.right
            if pred.right == null:
                pred.right <- cur
                cur <- cur.left
            else:
                pred.right <- null
                if prev != null and prev.data > cur.data:
                    if first == null: first <- prev; middle <- cur
                    else: last <- cur
                prev <- cur
                cur <- cur.right
    if first != null and last != null: swap(first.data, last.data)
    else if first != null and middle != null: swap(first.data, middle.data)`,
      },
      code: {
        cpp: `#include <utility>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void recordInversion(TreeNode* prev, TreeNode* cur,
                         TreeNode*& first, TreeNode*& middle, TreeNode*& last) {
        if (prev != nullptr && prev->data > cur->data) {
            if (first == nullptr) {
                first = prev;
                middle = cur;
            } else {
                last = cur;
            }
        }
    }

public:
    void recoverTree(TreeNode* root) {
        TreeNode* cur = root;
        TreeNode* prev = nullptr;
        TreeNode* first = nullptr;
        TreeNode* middle = nullptr;
        TreeNode* last = nullptr;

        while (cur != nullptr) {
            if (cur->left == nullptr) {
                recordInversion(prev, cur, first, middle, last);
                prev = cur;
                cur = cur->right;
            } else {
                TreeNode* pred = cur->left;
                while (pred->right != nullptr && pred->right != cur) {
                    pred = pred->right;
                }
                if (pred->right == nullptr) {
                    pred->right = cur;
                    cur = cur->left;
                } else {
                    pred->right = nullptr;
                    recordInversion(prev, cur, first, middle, last);
                    prev = cur;
                    cur = cur->right;
                }
            }
        }

        if (first != nullptr && last != nullptr) {
            swap(first->data, last->data);
        } else if (first != nullptr && middle != nullptr) {
            swap(first->data, middle->data);
        }
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public void recoverTree(TreeNode root) {
        TreeNode cur = root;
        TreeNode prev = null;
        TreeNode first = null;
        TreeNode middle = null;
        TreeNode last = null;

        while (cur != null) {
            if (cur.left == null) {
                if (prev != null && prev.data > cur.data) {
                    if (first == null) {
                        first = prev;
                        middle = cur;
                    } else {
                        last = cur;
                    }
                }
                prev = cur;
                cur = cur.right;
            } else {
                TreeNode pred = cur.left;
                while (pred.right != null && pred.right != cur) {
                    pred = pred.right;
                }
                if (pred.right == null) {
                    pred.right = cur;
                    cur = cur.left;
                } else {
                    pred.right = null;
                    if (prev != null && prev.data > cur.data) {
                        if (first == null) {
                            first = prev;
                            middle = cur;
                        } else {
                            last = cur;
                        }
                    }
                    prev = cur;
                    cur = cur.right;
                }
            }
        }

        if (first != null && last != null) {
            int tmp = first.data;
            first.data = last.data;
            last.data = tmp;
        } else if (first != null && middle != null) {
            int tmp = first.data;
            first.data = middle.data;
            middle.data = tmp;
        }
    }
}`,
        lineByLineNotes: [
          "Never exit the Morris loop early—even after finding `last`—so every temporary `pred->right = cur` thread is cleanly reverted to `nullptr`.",
          "Using `first`, `middle`, and `last` handles both adjacent swapped nodes (1 inversion) and non-adjacent swapped nodes (2 inversions).",
        ],
        equivalenceNote:
          "Both C++ and Java execute O(1)-space Morris inorder traversal with identical inversion tracking.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Each tree edge is traversed at most 3 times during Morris traversal (once down, once to create the thread, once to remove it).",
        spaceExplanation:
          "Only five pointer variables (`cur`, `prev`, `first`, `middle`, `last`, `pred`) are used without any stack or recursion.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Inorder value extraction, sort, and rewrite",
          optimized: "Morris inorder traversal tracking first/middle/last inversions",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial to verify and works even if multiple values are scrambled",
          optimized: "Achieves optimal linear time and true constant O(1) space",
        },
        {
          parameter: "Limitations",
          bruteForce: "Extra O(N log N) sort and O(N) buffer",
          optimized: "Temporarily mutates right pointers during traversal (not thread-safe for concurrent readers)",
        },
      ],
      preferableReason:
        "Morris inorder with inversion tracking satisfies the classic O(1) space follow-up in a single O(N) pass.",
      tradeoffNote:
        "If concurrent read safety matters or O(H) stack space is acceptable, recursive inorder tracking `prev/first/middle/last` avoids temporarily mutating child pointers.",
    },
    takeaways: {
      keyConcept:
        "Swapping two nodes in a sorted sequence creates either one adjacent inversion `(first, middle)` or two inversions whose endpoints are `(first, last)`.",
      algorithmicPattern: "Morris Inorder + Inversion Pair Tracking",
      commonMistakes: [
        "Breaking out of Morris traversal early when `last` is found, leaving cyclic temporary threads in the tree.",
        "Handling only two inversions and forgetting the adjacent-swap case where only one inversion occurs.",
      ],
      edgeCases: [
        "Adjacent nodes in inorder are swapped (e.g., `[1, 3, 2]` -> `first=3, middle=2, last=null`).",
        "Root node itself is one of the two swapped nodes (e.g., `[1, 3, null, null, 2]`).",
        "Node values at `INT_MIN` / `INT_MAX` (comparing `prev != nullptr` avoids sentinel overflow).",
      ],
      interviewTips: [
        "Walk through both cases (adjacent vs. non-adjacent swaps) on a concrete 4-element sorted array `[1, 2, 3, 4]` before coding.",
        "Explain why `prev != nullptr` is safer than initializing `prevVal = INT_MIN` when values span the full 32-bit range.",
      ],
      relatedProblemIds: [
        "bst-iterator",
        "two-sum-in-bst",
        "largest-bst-in-binary-tree",
      ],
    },
  },
  {
    id: "largest-bst-in-binary-tree",
    sequenceNumber: 321,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--faqs",
    topicTitle: "FAQs",
    title: "Largest BST in Binary Tree",
    difficulty: "Pro",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/largest-bst-in-binary-tree",
      leetcodeUrl: "https://leetcode.com/problems/largest-bst-subtree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/largest-bst-in-binary-tree",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given the root of a general Binary Tree, find and return the number of nodes in the largest subtree (including possibly the entire tree) that forms a valid Binary Search Tree (BST). A single leaf node is always a valid BST of size 1.",
      inputFormat:
        "A `TreeNode` `root` representing a binary tree (`TreeNode` stores `int data`).",
      outputFormat:
        "Return an integer equal to the maximum size (node count) among all valid BST subtrees.",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "1 <= Node.val <= 10^5",
      ],
      examples: [
        {
          input: "root = [2, 1, 3]",
          output: "3",
          explanation:
            "The entire tree has 1 < 2 < 3 and both children are valid BSTs, so the largest BST size is 3.",
        },
        {
          input: "root = [10, null, 20, null, 30, null, 40, null, 50]",
          output: "5",
          explanation:
            "The right-skewed chain 10 -> 20 -> 30 -> 40 -> 50 satisfies strict BST ordering, giving size 5.",
        },
        {
          input: "root = [1, 2, 3, 4, null, 5, 6]",
          output: "1",
          explanation:
            "Node 2 has left child 4 > 2 (invalid), node 3 has right child 6 and left child 5 > 3 (invalid), and root 1 has left child 2 > 1 (invalid), so only single-node leaves form valid BSTs of size 1.",
        },
      ],
      starterSignatureNote:
        "C++: `int largestBST(TreeNode* root)` (`TreeNode` uses `int data`) | Java: `public int largestBST(TreeNode root)` (`TreeNode` uses `int data`).",
    },
    bruteForce: {
      label: "Top-Down BST Validation at Every Subtree",
      intuition: {
        thinking:
          "If we know how to check whether a given subtree is a valid BST and how to count its nodes, we can test every node as a candidate BST root.",
        coreIdea:
          "For each node `u` in the tree, run `isValidBST(u, -INF, +INF)`. If `u` is a valid BST, count its nodes with `countNodes(u)` and return it immediately (since no proper subtree of `u` can be larger than `u` itself). Otherwise, take `max(largestBST(u->left), largestBST(u->right))`.",
        whyItWorks:
          "Testing strict `(minBound, maxBound)` ranges recursively verifies the BST property across every node in `u`'s subtree, and descending only when `u` fails explores every maximal valid BST subtree.",
      },
      visual: {
        title: "Top-Down Subtree Checks on [1, 2, 3, 4, null, 5, 6]",
        caption: "Root 1 fails BST validation, forcing recursive checks on subtrees 2 and 3.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n1", x: 210, y: 36, label: "1", sub: "not BST", highlight: "warn" },
            { id: "n2", x: 115, y: 112, label: "2", sub: "not BST", highlight: "warn" },
            { id: "n3", x: 305, y: 112, label: "3", sub: "not BST", highlight: "warn" },
            { id: "n4", x: 65, y: 190, label: "4", sub: "size=1", highlight: "success" },
            { id: "n5", x: 255, y: 190, label: "5", sub: "size=1", highlight: "success" },
            { id: "n6", x: 355, y: 190, label: "6", sub: "size=1", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2" },
            { from: "n1", to: "n3" },
            { from: "n2", to: "n4" },
            { from: "n3", to: "n5" },
            { from: "n3", to: "n6" },
          ],
        },
        components: [
          {
            label: "isValidBST(u, lo, hi)",
            desc: "Verifies strict range lo < u.data < hi recursively down u's subtree.",
          },
          {
            label: "Fallback Recursion",
            desc: "When u fails validation, recurses into u.left and u.right and takes the max.",
          },
        ],
        walkthroughSteps: [
          "Check root 1: left child 2 > 1 fails validation.",
          "Check left subtree 2: left child 4 > 2 fails validation -> check leaf 4 -> valid BST of size 1.",
          "Check right subtree 3: left child 5 > 3 fails validation -> leaves 5 and 6 each have size 1.",
          "Maximum valid BST size across the tree is 1.",
        ],
      },
      algorithm: {
        steps: [
          "Write `isValidBST(node, lo, hi)`: return `true` if `node == nullptr`, `false` if `node->data <= lo || node->data >= hi`, else `isValidBST(node->left, lo, node->data) && isValidBST(node->right, node->data, hi)`.",
          "Write `countNodes(node)`: returns `0` if null, else `1 + countNodes(left) + countNodes(right)`.",
          "In `largestBST(root)`: if `root == nullptr` return `0`; if `isValidBST(root, -INF, +INF)` return `countNodes(root)`; else return `max(largestBST(root->left), largestBST(root->right))`.",
        ],
        pseudocode: `function largestBST(root):
    if root == null: return 0
    if isValidBST(root, -INF, +INF):
        return countNodes(root)
    return max(largestBST(root.left), largestBST(root.right))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    bool isValidBST(TreeNode* node, long long lo, long long hi) {
        if (node == nullptr) return true;
        long long val = node->data;
        if (val <= lo || val >= hi) return false;
        return isValidBST(node->left, lo, val) && isValidBST(node->right, val, hi);
    }

    int countNodes(TreeNode* node) {
        if (node == nullptr) return 0;
        return 1 + countNodes(node->left) + countNodes(node->right);
    }

public:
    int largestBST(TreeNode* root) {
        if (root == nullptr) return 0;
        if (isValidBST(root, LLONG_MIN, LLONG_MAX)) {
            return countNodes(root);
        }
        return max(largestBST(root->left), largestBST(root->right));
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private boolean isValidBST(TreeNode node, long lo, long hi) {
        if (node == null) return true;
        long val = node.data;
        if (val <= lo || val >= hi) return false;
        return isValidBST(node.left, lo, val) && isValidBST(node.right, val, hi);
    }

    private int countNodes(TreeNode node) {
        if (node == null) return 0;
        return 1 + countNodes(node.left) + countNodes(node.right);
    }

    public int largestBST(TreeNode root) {
        if (root == null) return 0;
        if (isValidBST(root, Long.MIN_VALUE, Long.MAX_VALUE)) {
            return countNodes(root);
        }
        return Math.max(largestBST(root.left), largestBST(root.right));
    }
}`,
        lineByLineNotes: [
          "Using `LLONG_MIN`/`Long.MIN_VALUE` and `LLONG_MAX`/`Long.MAX_VALUE` avoids edge bugs when node values equal `INT_MIN` or `INT_MAX`.",
          "Whenever a subtree is already a valid BST, returning `countNodes(root)` avoids checking its smaller children.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the same top-down BST validation and node count recursion.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(H)",
        timeExplanation:
          "In a degenerate tree where every node fails BST validation near its leaves, validating each of the N subtrees repeats O(N) work, totaling O(N^2).",
        spaceExplanation:
          "Recursion stack depth is at most the height H of the binary tree.",
      },
    },
    optimized: {
      label: "Bottom-Up Postorder Summary Tuple (min, max, maxSize)",
      intuition: {
        thinking:
          "Instead of re-validating subtrees from the top down, a single postorder traversal can compute whether each subtree is a BST directly from its left and right children's `(min, max, maxSize)` summaries.",
        coreIdea:
          "For every node, return a struct `Info(minVal, maxVal, maxSize)`. For a null child, return `(+INF, -INF, 0)`. At `node`: if `left.maxVal < node->data && node->data < right.minVal`, then both subtrees are valid BSTs and `node` joins them into a valid BST of size `1 + left.maxSize + right.maxSize`, with range `[min(node->data, left.minVal), max(node->data, right.maxVal)]`. Otherwise, propagate `(-INF, +INF, max(left.maxSize, right.maxSize))` so no ancestor can treat this invalid subtree as a BST.",
        whyItWorks:
          "A tree rooted at `node` is a BST if and only if both subtrees are BSTs and `max(left) < node->data < min(right)`. Setting `minVal = -INF, maxVal = +INF` whenever a subtree is NOT a BST guarantees `left.maxVal < ancestor->data` and `ancestor->data < right.minVal` will automatically fail for every ancestor above it.",
        bruteForceBottleneck:
          "Top-down validation visits lower subtrees repeatedly when higher ancestors fail the BST property.",
        eliminatedWork:
          "Evaluates every node once in postorder, sharing min/max bounds and subtree sizes bottom-up.",
        techniqueUsed: "Bottom-Up Postorder Tree DP (Range Tuple)",
        comparisonWithBruteForce:
          "Improves worst-case time from O(N^2) to O(N) while maintaining O(H) stack space.",
      },
      visual: {
        title: "Bottom-Up Postorder Summaries on [3, 1, 4, null, null, 2]",
        caption: "Leaves return [val, val, 1]; root 3 detects 3 < 2 violation via right.minVal=2.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n3", x: 210, y: 36, label: "3", sub: "[-INF,+INF,2]", highlight: "warn" },
            { id: "n1", x: 120, y: 112, label: "1", sub: "[1,1,1]", highlight: "accent" },
            { id: "n4", x: 300, y: 112, label: "4", sub: "[2,4,2]", highlight: "success" },
            { id: "n2", x: 250, y: 190, label: "2", sub: "[2,2,1]", highlight: "success" },
          ],
          edges: [
            { from: "n3", to: "n1", highlight: true },
            { from: "n3", to: "n4", highlight: true },
            { from: "n4", to: "n2", highlight: true },
          ],
        },
        components: [
          {
            label: "Null Sentinel (+INF, -INF, 0)",
            desc: "Neutral identity element so leaf nodes trivially satisfy left.max < leaf < right.min.",
          },
          {
            label: "Invalid Sentinel (-INF, +INF, best)",
            desc: "Carries the largest BST size upward while poisoning BST checks for all ancestors.",
          },
        ],
        walkthroughSteps: [
          "Leaf 1 returns [1, 1, 1]; leaf 2 returns [2, 2, 1].",
          "Node 4 checks 2 < 4 < +INF (valid) and returns [2, 4, 2].",
          "Root 3 checks 1 < 3 < 2 (false!), so it returns [-INF, +INF, max(1, 2) = 2].",
        ],
      },
      algorithm: {
        steps: [
          "Define `NodeInfo { long long minVal, maxVal; int maxSize; }`.",
          "Base case `node == nullptr`: return `{LLONG_MAX, LLONG_MIN, 0}`.",
          "Recursively compute `left = dfs(node->left)` and `right = dfs(node->right)`.",
          "If `left.maxVal < node->data && node->data < right.minVal`: return `{min((long long)node->data, left.minVal), max((long long)node->data, right.maxVal), 1 + left.maxSize + right.maxSize}`.",
          "Else return `{LLONG_MIN, LLONG_MAX, max(left.maxSize, right.maxSize)}`.",
        ],
        pseudocode: `function dfs(node):
    if node == null:
        return (+INF, -INF, 0)
    left <- dfs(node.left)
    right <- dfs(node.right)
    if left.maxVal < node.data and node.data < right.minVal:
        return (min(node.data, left.minVal), max(node.data, right.maxVal), 1 + left.maxSize + right.maxSize)
    return (-INF, +INF, max(left.maxSize, right.maxSize))

function largestBST(root):
    return dfs(root).maxSize`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    struct NodeInfo {
        long long minVal;
        long long maxVal;
        int maxSize;
    };

    NodeInfo dfs(TreeNode* node) {
        if (node == nullptr) {
            return {LLONG_MAX, LLONG_MIN, 0};
        }
        NodeInfo left = dfs(node->left);
        NodeInfo right = dfs(node->right);

        long long val = node->data;
        if (left.maxVal < val && val < right.minVal) {
            return {
                min(val, left.minVal),
                max(val, right.maxVal),
                1 + left.maxSize + right.maxSize
            };
        }
        return {LLONG_MIN, LLONG_MAX, max(left.maxSize, right.maxSize)};
    }

public:
    int largestBST(TreeNode* root) {
        return dfs(root).maxSize;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private static class NodeInfo {
        long minVal;
        long maxVal;
        int maxSize;

        NodeInfo(long minVal, long maxVal, int maxSize) {
            this.minVal = minVal;
            this.maxVal = maxVal;
            this.maxSize = maxSize;
        }
    }

    private NodeInfo dfs(TreeNode node) {
        if (node == null) {
            return new NodeInfo(Long.MAX_VALUE, Long.MIN_VALUE, 0);
        }
        NodeInfo left = dfs(node.left);
        NodeInfo right = dfs(node.right);

        long val = node.data;
        if (left.maxVal < val && val < right.minVal) {
            return new NodeInfo(
                Math.min(val, left.minVal),
                Math.max(val, right.maxVal),
                1 + left.maxSize + right.maxSize
            );
        }
        return new NodeInfo(Long.MIN_VALUE, Long.MAX_VALUE, Math.max(left.maxSize, right.maxSize));
    }

    public int largestBST(TreeNode root) {
        return dfs(root).maxSize;
    }
}`,
        lineByLineNotes: [
          "Empty subtrees return `(LLONG_MAX, LLONG_MIN, 0)` so any finite `val` satisfies `left.maxVal < val < right.minVal` and `min(val, LLONG_MAX) == val`.",
          "Invalid subtrees return `(LLONG_MIN, LLONG_MAX, best)` which guarantees every ancestor sees `left.maxVal == LLONG_MAX` or `right.minVal == LLONG_MIN` and rejects merging.",
        ],
        equivalenceNote:
          "Both C++ and Java use identical 64-bit sentinel tuples in a single bottom-up postorder traversal.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H)",
        timeExplanation:
          "Each node is visited once in postorder and performs O(1) tuple work.",
        spaceExplanation:
          "Uses O(H) recursion stack space (O(log N) balanced, O(N) skewed).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Top-down BST validation and node counting at each node",
          optimized: "Bottom-up postorder tuple `(minVal, maxVal, maxSize)`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H)",
          optimized: "O(H)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly reuses standard `isValidBST` helper",
          optimized: "Optimal single-pass linear time with clean sentinel invariants",
        },
        {
          parameter: "Limitations",
          bruteForce: "Re-traverses lower subtrees repeatedly when upper roots fail",
          optimized: "Requires careful distinction between null sentinel (+INF,-INF) and invalid sentinel (-INF,+INF)",
        },
      ],
      preferableReason:
        "Bottom-up postorder tuple aggregation avoids all redundant subtree scans, solving the problem in optimal O(N) time.",
      tradeoffNote:
        "If the tree is empty, `dfs(nullptr)` naturally returns `maxSize = 0` without needing special wrapper logic.",
    },
    takeaways: {
      keyConcept:
        "A subtree is a valid BST iff both children are valid BSTs and `left.max < root.data < right.min`; encoding invalidity as `(-INF, +INF)` eliminates needing an extra boolean flag.",
      algorithmicPattern: "Bottom-Up Postorder Tree DP",
      commonMistakes: [
        "Swapping the two sentinels: null subtrees must return `(+INF, -INF, 0)`, whereas invalid subtrees must return `(-INF, +INF, best)`.",
        "Allowing `<=` instead of `<` when checking `left.maxVal < val && val < right.minVal`, which wrongly accepts duplicate keys in a strict BST.",
      ],
      edgeCases: [
        "Entire tree is invalid except single-node leaves (answer = 1).",
        "Null root (answer = 0) or single-node tree (answer = 1).",
        "Equal values along an edge like `[2, 2, 2]` -> must return 1, not 3.",
      ],
      interviewTips: [
        "Always verify with a 1-node tree `[5]` to double-check that your null sentinel produces `min=5, max=5, size=1`.",
        "Mention how the exact same tuple easily extends to LeetCode 1373 (Maximum Sum BST in Binary Tree) by adding `sum` and `maxSum`.",
      ],
      relatedProblemIds: [
        "correct-bst-with-two-nodes-swapped",
        "construct-a-bst-from-a-preorder-traversal",
        "lca-in-bst",
      ],
    },
  },
  {
    id: "heapify-algorithm",
    sequenceNumber: 322,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--theory-and-implementation",
    topicTitle: "Theory and Implementation",
    title: "Heapify Algorithm",
    difficulty: "Core",
    topicTags: ["Heaps"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/heapify-algorithm",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an integer array `nums` representing a valid 0-indexed binary min-heap, along with an index `ind` and a new value `val`, replace `nums[ind]` with `val` and restore the min-heap invariant in-place.",
      inputFormat:
        "An integer array/vector `nums` (0-indexed min-heap), an integer index `ind` (`0 <= ind < nums.length`), and an integer `val`.",
      outputFormat:
        "Modify `nums` in-place so that it satisfies the min-heap property (`nums[i] <= nums[2*i + 1]` and `nums[i] <= nums[2*i + 2]` for all valid indices); return nothing (`void`).",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "0 <= ind < nums.length",
        "-10^4 <= val <= 10^4",
        "nums initially represents a valid min-heap.",
      ],
      examples: [
        {
          input: "nums = [1, 4, 5, 5, 7, 6], ind = 5, val = 2",
          output: "[1, 4, 2, 5, 7, 5]",
          explanation:
            "Updating index 5 to 2 gives [1, 4, 5, 5, 7, 2]. Since 2 < parent nums[2] = 5, we swap indices 5 and 2 to obtain [1, 4, 2, 5, 7, 5].",
        },
        {
          input: "nums = [2, 4, 3, 6, 5, 7, 8, 7], ind = 0, val = 7",
          output: "[3, 4, 7, 6, 5, 7, 8, 7]",
          explanation:
            "Updating index 0 to 7 gives [7, 4, 3, 6, 5, 7, 8, 7]. The smaller child of index 0 is nums[2] = 3 < 7, so we swap them; 7 <= children 7, 8 so sifting stops.",
        },
      ],
      starterSignatureNote:
        "C++: `void heapify(vector<int>& nums, int ind, int val)` | Java: `public void heapify(int[] nums, int ind, int val)`.",
    },
    bruteForce: {
      label: "Iterative Full-Array Violation Repair Loop",
      intuition: {
        thinking:
          "Without tracking whether `val` moved up or down along a single tree path, we can repeatedly scan all internal parent nodes in the array and swap any parent that is larger than its smaller child until the entire array satisfies the min-heap property.",
        coreIdea:
          "Set `nums[ind] = val`, then run a loop over `i = 0 .. n/2 - 1` finding the smallest among `i`, `2*i + 1`, and `2*i + 2` and swapping whenever a child is smaller than `nums[i]`. Repeat passes until a full pass performs zero swaps.",
        whyItWorks:
          "Each pass repairs any parent-child violation one level upward. Since the tree height is O(log N) and only one node was modified, every violation is guaranteed to settle within O(log N) passes.",
      },
      visual: {
        title: "Full-Array Scan Repair on [1, 4, 5, 5, 7, 6], ind=5, val=2",
        caption: "Pass scans i=0, 1, 2 and detects violation at parent i=2 (5 > 2).",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "4", highlight: "dim" },
            { index: "2", value: "5 -> 2", highlight: "success" },
            { index: "3", value: "5", highlight: "dim" },
            { index: "4", value: "7", highlight: "dim" },
            { index: "5", value: "2 -> 5", highlight: "accent" },
          ],
          pointers: [
            { label: "parent", cellIndex: 2, color: "success" },
            { label: "ind", cellIndex: 5, color: "accent" },
          ],
        },
        components: [
          {
            label: "Internal Node Scanner",
            desc: "Inspects indices 0 through n/2 - 1 on each pass to detect parent > child inversions.",
          },
          {
            label: "Convergence Flag",
            desc: "Repeats full passes until no swaps occur across the whole array.",
          },
        ],
        walkthroughSteps: [
          "Write nums[5] = 2 -> [1, 4, 5, 5, 7, 2].",
          "Pass 1 checks i=0 (1<=4,5), i=1 (4<=5,7), i=2 (5>2 -> swap with idx 5) -> [1, 4, 2, 5, 7, 5].",
          "Pass 2 checks i=0..2, finds zero violations, and terminates.",
        ],
      },
      algorithm: {
        steps: [
          "Assign `nums[ind] = val`.",
          "Repeat until `swapped == false`: set `swapped = false`, and for `i = 0` to `n / 2 - 1`, find the index `smallest` among `i`, `2*i + 1`, and `2*i + 2` (if in bounds).",
          "If `smallest != i`, swap `nums[i]` and `nums[smallest]` and set `swapped = true`.",
        ],
        pseudocode: `function heapify(nums, ind, val):
    nums[ind] <- val
    n <- size(nums)
    do:
        swapped <- false
        for i from 0 to n / 2 - 1:
            smallest <- i
            if 2*i + 1 < n and nums[2*i + 1] < nums[smallest]: smallest <- 2*i + 1
            if 2*i + 2 < n and nums[2*i + 2] < nums[smallest]: smallest <- 2*i + 2
            if smallest != i:
                swap(nums[i], nums[smallest])
                swapped <- true
    while swapped`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    void heapify(vector<int>& nums, int ind, int val) {
        nums[ind] = val;
        int n = static_cast<int>(nums.size());
        bool swapped = true;
        while (swapped) {
            swapped = false;
            for (int i = 0; i < n / 2; ++i) {
                int smallest = i;
                int left = 2 * i + 1;
                int right = 2 * i + 2;
                if (left < n && nums[left] < nums[smallest]) smallest = left;
                if (right < n && nums[right] < nums[smallest]) smallest = right;
                if (smallest != i) {
                    swap(nums[i], nums[smallest]);
                    swapped = true;
                }
            }
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void heapify(int[] nums, int ind, int val) {
        nums[ind] = val;
        int n = nums.length;
        boolean swapped = true;
        while (swapped) {
            swapped = false;
            for (int i = 0; i < n / 2; i++) {
                int smallest = i;
                int left = 2 * i + 1;
                int right = 2 * i + 2;
                if (left < n && nums[left] < nums[smallest]) smallest = left;
                if (right < n && nums[right] < nums[smallest]) smallest = right;
                if (smallest != i) {
                    int tmp = nums[i];
                    nums[i] = nums[smallest];
                    nums[smallest] = tmp;
                    swapped = true;
                }
            }
        }
    }
}`,
        lineByLineNotes: [
          "Scanning `0 .. n/2 - 1` checks all non-leaf parents without indexing past `n`.",
          "If an upward bubble occurs near a leaf, each full O(N) pass advances it at most one tree level higher, costing O(N log N) overall.",
        ],
        equivalenceNote:
          "Both C++ and Java run the exact same pass-until-fixed min-heap repair loop.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(1)",
        timeExplanation:
          "Each pass touches N/2 internal nodes, and bubbling a decreased leaf up to the root takes up to log2(N) passes.",
        spaceExplanation:
          "Modifies `nums` completely in-place using only scalar loop variables.",
      },
    },
    optimized: {
      label: "Targeted Sift-Up / Sift-Down Along Affected Path",
      intuition: {
        thinking:
          "Changing a single element `nums[ind] = val` in a valid min-heap can only violate the heap property along the ancestor path above `ind` (if `val` became smaller) or along a root-to-leaf path below `ind` (if `val` became larger).",
        coreIdea:
          "Save `oldVal = nums[ind]` and set `nums[ind] = val`. If `val < oldVal`, run `siftUp(ind)` comparing against parent `(i - 1) / 2`; otherwise (when `val > oldVal`), run `siftDown(ind)` swapping with the smaller of children `2*i + 1` and `2*i + 2`.",
        whyItWorks:
          "Every other subtree not on `ind`'s ancestor or descendant chain already satisfies the min-heap invariant. Moving `ind` strictly upward (on decrease) or downward (on increase) restores all parent-child inequalities in at most `H = floor(log2 N)` swaps.",
        bruteForceBottleneck:
          "Scans all N/2 internal nodes repeatedly even though only one ancestor-or-descendant chain is disturbed.",
        eliminatedWork:
          "Visits only the O(log N) nodes along the single path above or below `ind`.",
        techniqueUsed: "Directed Sift-Up / Sift-Down Heapify",
        comparisonWithBruteForce:
          "Improves time complexity from O(N log N) to O(log N) while keeping O(1) auxiliary space.",
      },
      visual: {
        title: "Sift-Up vs. Sift-Down on Example 1 (ind=5, val=2) & Example 2 (ind=0, val=7)",
        caption: "Example 1 decreases 6->2 (siftUp 5->2); Example 2 increases 2->7 (siftDown 0->2).",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n0", x: 210, y: 36, label: "1", sub: "idx 0", highlight: "pruned" },
            { id: "n1", x: 115, y: 112, label: "4", sub: "idx 1", highlight: "pruned" },
            { id: "n2", x: 305, y: 112, label: "5 -> 2", sub: "idx 2", highlight: "success" },
            { id: "n3", x: 65, y: 190, label: "5", sub: "idx 3", highlight: "pruned" },
            { id: "n4", x: 165, y: 190, label: "7", sub: "idx 4", highlight: "pruned" },
            { id: "n5", x: 265, y: 190, label: "2 -> 5", sub: "idx 5", highlight: "accent" },
          ],
          edges: [
            { from: "n0", to: "n1", dashed: true },
            { from: "n0", to: "n2", highlight: true },
            { from: "n1", to: "n3", dashed: true },
            { from: "n1", to: "n4", dashed: true },
            { from: "n2", to: "n5", label: "swap", highlight: true },
          ],
        },
        components: [
          {
            label: "Sift-Up (val < oldVal)",
            desc: "Compares idx with parent (idx - 1) / 2 and swaps while smaller.",
          },
          {
            label: "Sift-Down (val > oldVal)",
            desc: "Compares idx with smaller child in {2*idx+1, 2*idx+2} and swaps while larger.",
          },
        ],
        walkthroughSteps: [
          "Save oldVal = nums[5] = 6 and set nums[5] = 2.",
          "Since 2 < 6, call siftUp(5): parent is (5 - 1)/2 = 2 (value 5 > 2) -> swap indices 5 and 2.",
          "At index 2, parent is (2 - 1)/2 = 0 (value 1 <= 2) -> stop. Array is [1, 4, 2, 5, 7, 5].",
        ],
      },
      algorithm: {
        steps: [
          "Store `oldVal = nums[ind]` and update `nums[ind] = val`.",
          "If `val < oldVal`, run `siftUp(nums, ind)`: while `ind > 0`, let `parent = (ind - 1) / 2`; if `nums[ind] < nums[parent]`, swap them and set `ind = parent`, else break.",
          "Else if `val > oldVal`, run `siftDown(nums, ind)`: while true, find `smallest` among `ind`, `2*ind + 1`, `2*ind + 2`; if `smallest != ind`, swap and set `ind = smallest`, else break.",
        ],
        pseudocode: `function heapify(nums, ind, val):
    oldVal <- nums[ind]
    nums[ind] <- val
    if val < oldVal:
        while ind > 0:
            p <- (ind - 1) / 2
            if nums[ind] < nums[p]:
                swap(nums[ind], nums[p])
                ind <- p
            else: break
    else if val > oldVal:
        n <- size(nums)
        while true:
            smallest <- ind
            l <- 2*ind + 1; r <- 2*ind + 2
            if l < n and nums[l] < nums[smallest]: smallest <- l
            if r < n and nums[r] < nums[smallest]: smallest <- r
            if smallest != ind:
                swap(nums[ind], nums[smallest])
                ind <- smallest
            else: break`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    void siftUp(vector<int>& nums, int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (nums[i] < nums[parent]) {
                swap(nums[i], nums[parent]);
                i = parent;
            } else {
                break;
            }
        }
    }

    void siftDown(vector<int>& nums, int i) {
        int n = static_cast<int>(nums.size());
        while (true) {
            int smallest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < n && nums[left] < nums[smallest]) smallest = left;
            if (right < n && nums[right] < nums[smallest]) smallest = right;
            if (smallest != i) {
                swap(nums[i], nums[smallest]);
                i = smallest;
            } else {
                break;
            }
        }
    }

public:
    void heapify(vector<int>& nums, int ind, int val) {
        int oldVal = nums[ind];
        nums[ind] = val;
        if (val < oldVal) {
            siftUp(nums, ind);
        } else if (val > oldVal) {
            siftDown(nums, ind);
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    private void siftUp(int[] nums, int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (nums[i] < nums[parent]) {
                int tmp = nums[i];
                nums[i] = nums[parent];
                nums[parent] = tmp;
                i = parent;
            } else {
                break;
            }
        }
    }

    private void siftDown(int[] nums, int i) {
        int n = nums.length;
        while (true) {
            int smallest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < n && nums[left] < nums[smallest]) smallest = left;
            if (right < n && nums[right] < nums[smallest]) smallest = right;
            if (smallest != i) {
                int tmp = nums[i];
                nums[i] = nums[smallest];
                nums[smallest] = tmp;
                i = smallest;
            } else {
                break;
            }
        }
    }

    public void heapify(int[] nums, int ind, int val) {
        int oldVal = nums[ind];
        nums[ind] = val;
        if (val < oldVal) {
            siftUp(nums, ind);
        } else if (val > oldVal) {
            siftDown(nums, ind);
        }
    }
}`,
        lineByLineNotes: [
          "Comparing `val` against `oldVal` cleanly dispatches either `siftUp` or `siftDown` (and skips work entirely if `val == oldVal`).",
          "Note that `siftDown` always compares against both children and picks the smaller child so the parent remains `<=` both children after swapping.",
        ],
        equivalenceNote:
          "Both C++ and Java implement iterative `siftUp` and `siftDown` in O(1) extra space.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation:
          "Either `siftUp` walks up to the root or `siftDown` walks down to a leaf, touching at most floor(log2 N) levels.",
        spaceExplanation:
          "Both helpers are iterative and mutate `nums` in-place with O(1) extra memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeated full-array parent-child repair scans",
          optimized: "Directed sift-up or sift-down along affected path",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Needs no prior assumption on whether val increased or decreased",
          optimized: "Optimal logarithmic time touching only ancestors or descendants of `ind`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Scans unaffected subtrees repeatedly",
          optimized: "Assumes `nums` was already a valid min-heap before updating `nums[ind]`",
        },
      ],
      preferableReason:
        "Directed `siftUp`/`siftDown` leverages the existing min-heap invariant to restore the heap property in O(log N) time and O(1) space.",
      tradeoffNote:
        "If `nums` were not guaranteed to be a valid min-heap beforehand, you would need Floyd's O(N) bottom-up `buildMinHeap` instead of single-index `heapify`.",
    },
    takeaways: {
      keyConcept:
        "Decreasing a key in a min-heap can only break the parent relationship (requiring sift-up), while increasing a key can only break child relationships (requiring sift-down).",
      algorithmicPattern: "Binary Heap Sift-Up / Sift-Down",
      commonMistakes: [
        "Only implementing `siftDown` and forgetting `siftUp` when `val < oldVal` (Example 1 explicitly tests `siftUp`).",
        "Using `(i - 1) / 2` without guarding `i > 0` (in C++/Java `-1 / 2 == 0`, which still compares `nums[0] < nums[0]`, but `i > 0` makes termination explicit).",
      ],
      edgeCases: [
        "`ind = 0` with `val` larger than both children (sift-down).",
        "`ind = n - 1` with `val` smaller than all ancestors (sift-up to root).",
        "`val == nums[ind]` (zero swaps required).",
      ],
      interviewTips: [
        "Write iterative `siftUp` and `siftDown` helpers rather than recursive ones so auxiliary space stays strictly O(1).",
        "Be ready to show how `changeKey` in a full Min-Heap implementation uses this exact `siftUp`/`siftDown` dispatch.",
      ],
      relatedProblemIds: [
        "build-heap-from-a-given-array",
        "implement-min-heap",
        "check-if-an-array-represents-a-min-heap-",
      ],
    },
  },
  {
    id: "build-heap-from-a-given-array",
    sequenceNumber: 323,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--theory-and-implementation",
    topicTitle: "Theory and Implementation",
    title: "Build heap from a given Array",
    difficulty: "Core",
    topicTags: ["Heaps", "Arrays"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/build-heap-from-a-given-array",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an arbitrary integer array `nums`, rearrange its elements in-place so that `nums` represents a valid 0-indexed binary min-heap (each node `i` satisfies `nums[i] <= nums[2*i + 1]` and `nums[i] <= nums[2*i + 2]` whenever those child indices exist).",
      inputFormat:
        "An integer array/vector `nums` of length N.",
      outputFormat:
        "Rearrange `nums` in-place into a valid min-heap; return nothing (`void`).",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
      ],
      examples: [
        {
          input: "nums = [6, 5, 2, 7, 1, 7]",
          output: "[1, 5, 2, 7, 6, 7]",
          explanation:
            "After bottom-up heapification: nums[0]=1 <= nums[1]=5, nums[2]=2; nums[1]=5 <= nums[3]=7, nums[4]=6; nums[2]=2 <= nums[5]=7.",
        },
        {
          input: "nums = [2, 3, 4, 1, 7, 3, 9, 4, 6]",
          output: "[1, 2, 3, 3, 7, 4, 9, 4, 6]",
          explanation:
            "Every parent index i is less than or equal to both of its children 2*i+1 and 2*i+2.",
        },
      ],
      starterSignatureNote:
        "C++: `void buildMinHeap(vector<int>& nums)` | Java: `public void buildMinHeap(int[] nums)`.",
    },
    bruteForce: {
      label: "Top-Down Incremental Insertion (Sift-Up)",
      intuition: {
        thinking:
          "We can treat the prefix `nums[0..i-1]` as an already valid min-heap and insert `nums[i]` into it one element at a time by sifting `nums[i]` up toward index 0.",
        coreIdea:
          "Loop `i` from `1` to `n - 1` and run `siftUp(nums, i)` so each newly revealed element rises until it is greater than or equal to its parent.",
        whyItWorks:
          "By induction, after processing `i`, `nums[0..i]` is a valid min-heap. Repeating up to `n - 1` converts the entire array into a valid min-heap.",
      },
      visual: {
        title: "Top-Down Sift-Up Prefix Expansion on [6, 5, 2, 7, 1, 7]",
        caption: "Each new index i sifts upward through an expanding prefix heap.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i=1 (val=5) & i=2 (val=2)",
              statusNote: "5 swaps with 6; 2 swaps with 5",
              cells: [
                { label: "2", highlight: "success" },
                { label: "6", highlight: "dim" },
                { label: "5", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i=3 (val=7) & i=4 (val=1)",
              statusNote: "1 bubbles up 4 -> 1 -> 0",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "accent" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "6", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i=5 (val=7)",
              statusNote: "7 >= parent 5 -> done",
              cells: [
                { label: "1", highlight: "success" },
                { label: "2", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "6", highlight: "dim" },
                { label: "7", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Prefix Heap nums[0..i]",
            desc: "Maintains the min-heap invariant on the prefix before advancing i.",
          },
          {
            label: "Bottom-Heavy Work",
            desc: "The N/2 leaves sit at maximum depth log2(N), so most elements sift up the deepest paths.",
          },
        ],
        walkthroughSteps: [
          "Start with 1-element heap [6].",
          "Insert 5 (swaps with 6 -> [5,6]), then 2 (swaps with 5 -> [2,6,5]).",
          "Insert 7 (stays), 1 (sifts from idx 4 -> idx 1 -> idx 0), and 7 (stays).",
        ],
      },
      algorithm: {
        steps: [
          "For `i` from `1` to `nums.length - 1`:",
          "Set `cur = i`. While `cur > 0`, compute `parent = (cur - 1) / 2`.",
          "If `nums[cur] < nums[parent]`, swap them and set `cur = parent`; else break.",
        ],
        pseudocode: `function buildMinHeap(nums):
    for i from 1 to size(nums) - 1:
        cur <- i
        while cur > 0:
            p <- (cur - 1) / 2
            if nums[cur] < nums[p]:
                swap(nums[cur], nums[p])
                cur <- p
            else:
                break`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    void buildMinHeap(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        for (int i = 1; i < n; ++i) {
            int cur = i;
            while (cur > 0) {
                int parent = (cur - 1) / 2;
                if (nums[cur] < nums[parent]) {
                    swap(nums[cur], nums[parent]);
                    cur = parent;
                } else {
                    break;
                }
            }
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void buildMinHeap(int[] nums) {
        int n = nums.length;
        for (int i = 1; i < n; i++) {
            int cur = i;
            while (cur > 0) {
                int parent = (cur - 1) / 2;
                if (nums[cur] < nums[parent]) {
                    int tmp = nums[cur];
                    nums[cur] = nums[parent];
                    nums[parent] = tmp;
                    cur = parent;
                } else {
                    break;
                }
            }
        }
    }
}`,
        lineByLineNotes: [
          "Top-down construction performs O(log i) work for each of the N/2 leaves at the bottom level, causing O(N log N) worst-case time.",
          "Mutates `nums` completely in-place with O(1) extra space.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical incremental top-down `siftUp` loops.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(1)",
        timeExplanation:
          "The N/2 nodes in the bottom half of the tree can each travel O(log N) levels up on reverse-sorted input, summing to Theta(N log N).",
        spaceExplanation:
          "Only scalar index variables are allocated.",
      },
    },
    optimized: {
      label: "Floyd's Bottom-Up Heapify (Sift-Down from Last Non-Leaf)",
      intuition: {
        thinking:
          "Leaves already satisfy the min-heap property trivially because they have no children! If we build heaps bottom-up starting from the last internal node `n/2 - 1` down to `0`, most nodes travel only 0 or 1 steps instead of log N steps.",
        coreIdea:
          "Iterate `i` from `n / 2 - 1` down to `0` and call `siftDown(nums, n, i)`. When `siftDown` runs at `i`, both its left and right subtrees are already valid min-heaps, so pushing `nums[i]` down merges them into a valid min-heap rooted at `i`.",
        whyItWorks:
          "At height `h` above the leaves, there are at most `ceil(N / 2^(h+1))` nodes and each takes at most `h` swaps. Summing `sum_{h=1..log N} h * (N / 2^(h+1)) <= N * sum(h / 2^(h+1)) = O(N)` proves strict linear time!",
        bruteForceBottleneck:
          "Top-down `siftUp` pushes the N/2 deepest leaves up to O(log N) height, costing O(N log N).",
        eliminatedWork:
          "Skips all ceil(N/2) leaves completely and bounds work on deeper levels so total comparisons and swaps are strictly linear O(N).",
        techniqueUsed: "Floyd's Bottom-Up Linear Heap Construction",
        comparisonWithBruteForce:
          "Reduces worst-case time from O(N log N) to O(N) while keeping O(1) auxiliary space.",
      },
      visual: {
        title: "Floyd's Bottom-Up Heapify on [6, 5, 2, 7, 1, 7]",
        caption: "Starts at last internal node i = 6/2 - 1 = 2 and works upward to i = 0.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n0", x: 210, y: 36, label: "6 -> 1", sub: "i=0", highlight: "success" },
            { id: "n1", x: 115, y: 112, label: "5 -> 1 -> 5", sub: "i=1", highlight: "accent" },
            { id: "n2", x: 305, y: 112, label: "2", sub: "i=2", highlight: "accent" },
            { id: "n3", x: 65, y: 190, label: "7", sub: "leaf", highlight: "pruned" },
            { id: "n4", x: 165, y: 190, label: "1 -> 6", sub: "leaf", highlight: "warn" },
            { id: "n5", x: 265, y: 190, label: "7", sub: "leaf", highlight: "pruned" },
          ],
          edges: [
            { from: "n0", to: "n1", highlight: true },
            { from: "n0", to: "n2", highlight: true },
            { from: "n1", to: "n3" },
            { from: "n1", to: "n4", highlight: true },
            { from: "n2", to: "n5" },
          ],
        },
        components: [
          {
            label: "Leaves (i >= n/2)",
            desc: "Indices 3, 4, 5 are single-node heaps already and require zero siftDown calls.",
          },
          {
            label: "Internal Nodes (n/2-1 .. 0)",
            desc: "i=2 (2<=7), i=1 (swaps 5 with 1), i=0 (6 swaps with 1, then swaps with 5) -> [1, 5, 2, 7, 6, 7].",
          },
        ],
        walkthroughSteps: [
          "i = 2 (val 2): child 7 >= 2 -> stays [6, 5, 2, 7, 1, 7].",
          "i = 1 (val 5): smaller child is idx 4 (val 1 < 5) -> swap -> [6, 1, 2, 7, 5, 7].",
          "i = 0 (val 6): smaller child is idx 1 (val 1) -> swap -> [1, 6, 2, 7, 5, 7]; then 6 swaps with child idx 4 (val 5) -> [1, 5, 2, 7, 6, 7].",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = nums.length`.",
          "Loop `i` from `n / 2 - 1` down to `0`.",
          "Call `siftDown(nums, n, i)`: compare `nums[cur]` with `2*cur + 1` and `2*cur + 2`, swap with the smaller child if strictly smaller, and continue downward until `nums[cur]` is smallest or reaches a leaf.",
        ],
        pseudocode: `function siftDown(nums, n, i):
    while true:
        smallest <- i
        l <- 2*i + 1
        r <- 2*i + 2
        if l < n and nums[l] < nums[smallest]: smallest <- l
        if r < n and nums[r] < nums[smallest]: smallest <- r
        if smallest != i:
            swap(nums[i], nums[smallest])
            i <- smallest
        else:
            break

function buildMinHeap(nums):
    n <- size(nums)
    for i from n / 2 - 1 down to 0:
        siftDown(nums, n, i)`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    void siftDown(vector<int>& nums, int n, int i) {
        while (true) {
            int smallest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < n && nums[left] < nums[smallest]) smallest = left;
            if (right < n && nums[right] < nums[smallest]) smallest = right;
            if (smallest != i) {
                swap(nums[i], nums[smallest]);
                i = smallest;
            } else {
                break;
            }
        }
    }

public:
    void buildMinHeap(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        for (int i = n / 2 - 1; i >= 0; --i) {
            siftDown(nums, n, i);
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    private void siftDown(int[] nums, int n, int i) {
        while (true) {
            int smallest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < n && nums[left] < nums[smallest]) smallest = left;
            if (right < n && nums[right] < nums[smallest]) smallest = right;
            if (smallest != i) {
                int tmp = nums[i];
                nums[i] = nums[smallest];
                nums[smallest] = tmp;
                i = smallest;
            } else {
                break;
            }
        }
    }

    public void buildMinHeap(int[] nums) {
        int n = nums.length;
        for (int i = n / 2 - 1; i >= 0; i--) {
            siftDown(nums, n, i);
        }
    }
}`,
        lineByLineNotes: [
          "Indices `n / 2` through `n - 1` have `2 * i + 1 >= n`, so they are leaves and never need `siftDown`.",
          "Using an iterative `siftDown` guarantees O(1) space without recursion stack overhead.",
        ],
        equivalenceNote:
          "Both C++ and Java execute Floyd's bottom-up `siftDown` loop identically.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Because half of the remaining nodes are 1 level above leaves, a quarter are 2 levels up, etc., total work sums to sum(h * N / 2^(h+1)) <= N = O(N).",
        spaceExplanation:
          "Sifts elements in-place using iterative loops with constant extra memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Top-down incremental sift-up from index 1 to N - 1",
          optimized: "Floyd's bottom-up sift-down from index N/2 - 1 down to 0",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mirrors streaming insertion",
          optimized: "Tight linear O(N) bound and skips all ceil(N/2) leaves",
        },
        {
          parameter: "Limitations",
          bruteForce: "Performs unnecessary O(log N) hops on bottom-level leaves",
          optimized: "Requires all N elements to be available upfront in an array",
        },
      ],
      preferableReason:
        "Floyd's bottom-up heapify builds a valid min-heap in strict O(N) time and O(1) extra space whenever the full array is given upfront.",
      tradeoffNote:
        "If elements arrive one at a time in a stream rather than in a pre-filled array, incremental `insert` (`siftUp`) must be used instead, costing O(log N) per arrival.",
    },
    takeaways: {
      keyConcept:
        "Building a heap bottom-up with `siftDown` from `n/2 - 1` down to `0` takes O(N) time—not O(N log N)—because exponentially fewer nodes sit near the root.",
      algorithmicPattern: "Floyd's Linear-Time Bottom-Up Heapify",
      commonMistakes: [
        "Looping forward `0 .. n/2 - 1` with `siftDown` instead of backward `n/2 - 1 .. 0`, which breaks the invariant that child subtrees are already heaps.",
        "Confusing `0`-based (`2*i+1, 2*i+2, lastInternal = n/2 - 1`) and `1`-based (`2*i, 2*i+1, lastInternal = n/2`) index math.",
      ],
      edgeCases: [
        "Single-element array `nums = [x]` (`n/2 - 1 == -1`, loop runs 0 times).",
        "Already reverse-sorted array with negative numbers and duplicates.",
      ],
      interviewTips: [
        "Be prepared to derive why `buildMinHeap` is O(N) using the geometric series `sum_{h=1}^{\\infty} h / 2^{h+1} = 1`.",
        "Highlight that `std::make_heap` in C++ and `new PriorityQueue<>(collection)` in Java both use this exact O(N) Floyd algorithm.",
      ],
      relatedProblemIds: [
        "heapify-algorithm",
        "convert-min-heap-to-max-heap",
        "heap-sort",
      ],
    },
  },
  {
    id: "implement-min-heap",
    sequenceNumber: 324,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--theory-and-implementation",
    topicTitle: "Theory and Implementation",
    title: "Implement Min Heap",
    difficulty: "Core",
    topicTags: ["Heaps"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/implement-min-heap",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Design and implement a Min-Heap data structure inside `class Solution` supporting seven operations: `initializeHeap()` to reset the heap, `insert(key)` to add a value, `getMin()` to return the minimum element, `extractMin()` to remove the minimum element, `heapSize()` to return the current number of elements, `isEmpty()` to check whether the heap is empty, and `changeKey(index, new_val)` to update the 0-indexed element at `index` while preserving the min-heap invariant.",
      inputFormat:
        "A sequence of method calls to `initializeHeap()`, `insert(key)`, `changeKey(index, new_val)`, `extractMin()`, `isEmpty()`, `getMin()`, and `heapSize()`.",
      outputFormat:
        "`getMin()` and `heapSize()` return integers; `isEmpty()` returns a boolean; mutating methods return `void`.",
      constraints: [
        "1 <= total operations <= 10^5",
        "-10^5 <= key, new_val <= 10^5",
        "0 <= index < current heapSize() on changeKey calls",
      ],
      examples: [
        {
          input:
            'operations = ["initializeHeap","insert","insert","insert","getMin","heapSize","isEmpty","extractMin","changeKey","getMin"]\nargs = [[],[4],[1],[10],[],[],[],[],[0,16],[]]',
          output: "[1, 3, false, 10]",
          explanation:
            "After inserting 4, 1, 10, getMin=1, heapSize=3, isEmpty=false. extractMin removes 1 leaving [4, 10]; changeKey(0, 16) sets index 0 to 16 and sifts down to [10, 16], so getMin=10.",
        },
        {
          input:
            'operations = ["initializeHeap","insert","insert","extractMin","getMin","insert","heapSize","isEmpty","extractMin","changeKey","getMin"]\nargs = [[],[4],[1],[],[],[1],[],[],[],[0,2],[]]',
          output: "[4, 2, false, 2]",
          explanation:
            "Insert 4, 1 -> extractMin removes 1 (getMin=4). Insert 1 -> heapSize=2, isEmpty=false -> extractMin removes 1 leaving [4]. changeKey(0, 2) updates 4 to 2 -> getMin=2.",
        },
      ],
      starterSignatureNote:
        "C++: `class Solution` with `initializeHeap()`, `insert(int key)`, `changeKey(int index, int new_val)`, `extractMin()`, `isEmpty()`, `getMin()`, `heapSize()` | Java: `class Solution` with identical public methods (`changeKey(int index, int newVal)`).",
    },
    bruteForce: {
      label: "Sorted Dynamic Array Backing",
      intuition: {
        thinking:
          "Keeping the underlying dynamic array sorted in ascending order makes `getMin()`, `heapSize()`, and `isEmpty()` trivial O(1) operations, at the cost of linear shifts on `insert`, `extractMin`, and `changeKey`.",
        coreIdea:
          "Maintain an ascending sorted vector/list `arr`. `getMin()` returns `arr[0]`. `insert(key)` inserts at its sorted index in O(N). `extractMin()` removes `arr[0]` in O(N). `changeKey(index, new_val)` replaces `arr[index]` and bubbles it left or right to restore sorted order in O(N).",
        whyItWorks:
          "Any ascending sorted array is automatically a valid min-heap (`arr[i] <= arr[2i+1]` and `arr[2i+2]`), and `arr[0]` is always the global minimum.",
      },
      visual: {
        title: "Sorted Array Min-Heap Operations on Case 1",
        caption: "Sorted array gives O(1) getMin() at index 0 but shifts elements on insert/extract.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "insert(4), insert(1), insert(10)",
              statusNote: "Sorted order: [1, 4, 10]",
              cells: [
                { label: "0: 1 (min)", highlight: "success" },
                { label: "1: 4", highlight: "dim" },
                { label: "2: 10", highlight: "dim" },
              ],
            },
            {
              stepTitle: "extractMin()",
              statusNote: "Erase index 0, shift left -> [4, 10]",
              cells: [
                { label: "0: 4 (min)", highlight: "success" },
                { label: "1: 10", highlight: "dim" },
              ],
            },
            {
              stepTitle: "changeKey(0, 16)",
              statusNote: "Update 4->16, bubble right -> [10, 16]",
              cells: [
                { label: "0: 10 (min)", highlight: "success" },
                { label: "1: 16", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Sorted Array Store",
            desc: "Keeps elements sorted ascending so arr[0] is always the minimum.",
          },
          {
            label: "Linear Shift / Re-Insertion",
            desc: "Maintains sorted order in O(N) on insert, extractMin, and changeKey.",
          },
        ],
        walkthroughSteps: [
          "initializeHeap() clears the backing array.",
          "insert(4), insert(1), insert(10) place elements in sorted order [1, 4, 10]; getMin()=1, heapSize()=3, isEmpty()=false.",
          "extractMin() erases arr[0] leaving [4, 10]; changeKey(0, 16) moves 16 past 10 -> [10, 16]; getMin()=10.",
        ],
      },
      algorithm: {
        steps: [
          "`initializeHeap()`: clear `arr`.",
          "`insert(key)`: find the sorted insertion position via linear/binary search and insert `key` in O(N).",
          "`extractMin()`: if `!arr.empty()`, erase `arr[0]` (shifting remaining elements left).",
          "`changeKey(index, new_val)`: set `arr[index] = new_val` and bubble left or right until sorted.",
          "`getMin()` returns `arr[0]`; `heapSize()` returns `arr.size()`; `isEmpty()` returns `arr.empty()`.",
        ],
        pseudocode: `class MinHeapBrute:
    arr <- []
    initializeHeap(): arr.clear()
    insert(key): insert key into sorted arr
    extractMin(): remove arr[0] from arr
    changeKey(index, newVal):
        arr[index] <- newVal
        shift arr[index] left or right to keep sorted
    getMin(): return arr[0]
    heapSize(): return size(arr)
    isEmpty(): return size(arr) == 0`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    vector<int> arr;

public:
    void initializeHeap() {
        arr.clear();
    }

    void insert(int key) {
        auto pos = lower_bound(arr.begin(), arr.end(), key);
        arr.insert(pos, key);
    }

    void changeKey(int index, int new_val) {
        if (index < 0 || index >= static_cast<int>(arr.size())) return;
        arr[index] = new_val;
        while (index > 0 && arr[index] < arr[index - 1]) {
            swap(arr[index], arr[index - 1]);
            --index;
        }
        int n = static_cast<int>(arr.size());
        while (index + 1 < n && arr[index] > arr[index + 1]) {
            swap(arr[index], arr[index + 1]);
            ++index;
        }
    }

    void extractMin() {
        if (!arr.empty()) {
            arr.erase(arr.begin());
        }
    }

    bool isEmpty() {
        return arr.empty();
    }

    int getMin() {
        return arr.empty() ? -1 : arr[0];
    }

    int heapSize() {
        return static_cast<int>(arr.size());
    }
};`,
        java: `import java.util.*;

class Solution {
    private List<Integer> arr = new ArrayList<>();

    public void initializeHeap() {
        arr.clear();
    }

    public void insert(int key) {
        int pos = Collections.binarySearch(arr, key);
        if (pos < 0) pos = -pos - 1;
        arr.add(pos, key);
    }

    public void changeKey(int index, int newVal) {
        if (index < 0 || index >= arr.size()) return;
        arr.set(index, newVal);
        while (index > 0 && arr.get(index) < arr.get(index - 1)) {
            Collections.swap(arr, index, index - 1);
            index--;
        }
        while (index + 1 < arr.size() && arr.get(index) > arr.get(index + 1)) {
            Collections.swap(arr, index, index + 1);
            index++;
        }
    }

    public void extractMin() {
        if (!arr.isEmpty()) {
            arr.remove(0);
        }
    }

    public boolean isEmpty() {
        return arr.isEmpty();
    }

    public int getMin() {
        return arr.isEmpty() ? -1 : arr.get(0);
    }

    public int heapSize() {
        return arr.size();
    }
}`,
        lineByLineNotes: [
          "Every insertion and front-removal shifts O(N) elements in memory.",
          "Guards against empty heap on `extractMin` and `getMin`.",
        ],
        equivalenceNote:
          "Both C++ and Java maintain a sorted dynamic array with identical boundary checks.",
      },
      complexity: {
        time: "O(N) insert, extractMin, changeKey; O(1) getMin, heapSize, isEmpty",
        space: "O(N)",
        timeExplanation:
          "Inserting into the middle or erasing index 0 of a dynamic array shifts up to N elements.",
        spaceExplanation:
          "Stores the N active elements in a contiguous list.",
      },
    },
    optimized: {
      label: "Array-Backed Binary Min-Heap with Sift-Up & Sift-Down",
      intuition: {
        thinking:
          "A complete binary tree needs no node pointers—we can map parent and child indices arithmetically inside a dynamic array (`parent = (i - 1) / 2`, `left = 2*i + 1`, `right = 2*i + 2`) so only partial tree order is maintained.",
        coreIdea:
          "Store heap elements in `arr`. `insert(key)` appends to the end and calls `siftUp`. `extractMin()` swaps `arr[0]` with `arr.back()`, pops the back in O(1), and calls `siftDown(0)`. `changeKey(index, new_val)` updates `arr[index]` and calls `siftUp` if decreased or `siftDown` if increased.",
        whyItWorks:
          "Maintaining only the weak parent `<=` child invariant instead of total sorted order limits every mutation to one root-to-leaf path of height `log2(N)`, while still keeping the global minimum pinned at `arr[0]`.",
        bruteForceBottleneck:
          "Total sorting shifts O(N) contiguous elements on every insert or extract.",
        eliminatedWork:
          "Replaces O(N) array shifts with O(log N) tree swaps along a single path of height log N.",
        techniqueUsed: "0-Indexed Implicit Binary Min-Heap",
        comparisonWithBruteForce:
          "Speeds up `insert`, `extractMin`, and `changeKey` from O(N) to O(log N) while keeping `getMin`, `heapSize`, and `isEmpty` at O(1).",
      },
      visual: {
        title: "Implicit Binary Min-Heap Trace on Case 1",
        caption: "extractMin swaps root 1 with 10 and sifts down; changeKey(0, 16) sifts 16 down.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "After insert(4), insert(1), insert(10)",
              statusNote: "1 sifted up to root",
              cells: [
                { label: "0: 1 (min)", highlight: "success" },
                { label: "1: 4", highlight: "dim" },
                { label: "2: 10", highlight: "dim" },
              ],
            },
            {
              stepTitle: "extractMin()",
              statusNote: "Swap 1<->10, pop 1, siftDown(0): 10 swaps with 4",
              cells: [
                { label: "0: 4 (min)", highlight: "success" },
                { label: "1: 10", highlight: "accent" },
              ],
            },
            {
              stepTitle: "changeKey(0, 16)",
              statusNote: "16 > 10 -> siftDown(0) swaps 16 and 10",
              cells: [
                { label: "0: 10 (min)", highlight: "success" },
                { label: "1: 16", highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          {
            label: "siftUp(i)",
            desc: "Moves a smaller key toward root via parent = (i - 1) / 2 in O(log N).",
          },
          {
            label: "siftDown(i)",
            desc: "Moves a larger key toward leaves by swapping with the smaller child in O(log N).",
          },
        ],
        walkthroughSteps: [
          "insert(4) -> [4]; insert(1) sifts up -> [1, 4]; insert(10) -> [1, 4, 10].",
          "getMin()=1, heapSize()=3, isEmpty()=false.",
          "extractMin() swaps 1 and 10, pops back -> [10, 4], sifts 10 down -> [4, 10].",
          "changeKey(0, 16) sets arr[0]=16, sifts down past 10 -> [10, 16]; getMin()=10.",
        ],
      },
      algorithm: {
        steps: [
          "`initializeHeap()`: clear `arr`.",
          "`insert(key)`: push `key` to back of `arr` and call `siftUp(arr.size() - 1)`.",
          "`extractMin()`: if `arr` is empty return; assign `arr[0] = arr.back()`, pop back, and if `!arr.empty()` call `siftDown(0)`.",
          "`changeKey(index, new_val)`: save `old = arr[index]`, set `arr[index] = new_val`; if `new_val < old` call `siftUp(index)`, else if `new_val > old` call `siftDown(index)`.",
          "`getMin()` returns `arr[0]`, `heapSize()` returns `arr.size()`, `isEmpty()` returns `arr.empty()`.",
        ],
        pseudocode: `class MinHeap:
    arr <- []
    initializeHeap(): arr.clear()
    insert(key):
        arr.push(key)
        siftUp(size(arr) - 1)
    extractMin():
        if arr is empty: return
        arr[0] <- arr.back()
        arr.pop()
        if not empty: siftDown(0)
    changeKey(index, newVal):
        old <- arr[index]
        arr[index] <- newVal
        if newVal < old: siftUp(index)
        else if newVal > old: siftDown(index)
    getMin(): return arr[0]
    heapSize(): return size(arr)
    isEmpty(): return size(arr) == 0`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    vector<int> arr;

    void siftUp(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (arr[i] < arr[parent]) {
                swap(arr[i], arr[parent]);
                i = parent;
            } else {
                break;
            }
        }
    }

    void siftDown(int i) {
        int n = static_cast<int>(arr.size());
        while (true) {
            int smallest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < n && arr[left] < arr[smallest]) smallest = left;
            if (right < n && arr[right] < arr[smallest]) smallest = right;
            if (smallest != i) {
                swap(arr[i], arr[smallest]);
                i = smallest;
            } else {
                break;
            }
        }
    }

public:
    void initializeHeap() {
        arr.clear();
    }

    void insert(int key) {
        arr.push_back(key);
        siftUp(static_cast<int>(arr.size()) - 1);
    }

    void changeKey(int index, int new_val) {
        if (index < 0 || index >= static_cast<int>(arr.size())) return;
        int oldVal = arr[index];
        arr[index] = new_val;
        if (new_val < oldVal) {
            siftUp(index);
        } else if (new_val > oldVal) {
            siftDown(index);
        }
    }

    void extractMin() {
        if (arr.empty()) return;
        arr[0] = arr.back();
        arr.pop_back();
        if (!arr.empty()) {
            siftDown(0);
        }
    }

    bool isEmpty() {
        return arr.empty();
    }

    int getMin() {
        return arr.empty() ? -1 : arr[0];
    }

    int heapSize() {
        return static_cast<int>(arr.size());
    }
};`,
        java: `import java.util.*;

class Solution {
    private List<Integer> arr = new ArrayList<>();

    private void siftUp(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (arr.get(i) < arr.get(parent)) {
                Collections.swap(arr, i, parent);
                i = parent;
            } else {
                break;
            }
        }
    }

    private void siftDown(int i) {
        int n = arr.size();
        while (true) {
            int smallest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < n && arr.get(left) < arr.get(smallest)) smallest = left;
            if (right < n && arr.get(right) < arr.get(smallest)) smallest = right;
            if (smallest != i) {
                Collections.swap(arr, i, smallest);
                i = smallest;
            } else {
                break;
            }
        }
    }

    public void initializeHeap() {
        arr.clear();
    }

    public void insert(int key) {
        arr.add(key);
        siftUp(arr.size() - 1);
    }

    public void changeKey(int index, int newVal) {
        if (index < 0 || index >= arr.size()) return;
        int oldVal = arr.get(index);
        arr.set(index, newVal);
        if (newVal < oldVal) {
            siftUp(index);
        } else if (newVal > oldVal) {
            siftDown(index);
        }
    }

    public void extractMin() {
        if (arr.isEmpty()) return;
        int last = arr.remove(arr.size() - 1);
        if (!arr.isEmpty()) {
            arr.set(0, last);
            siftDown(0);
        }
    }

    public boolean isEmpty() {
        return arr.isEmpty();
    }

    public int getMin() {
        return arr.isEmpty() ? -1 : arr.get(0);
    }

    public int heapSize() {
        return arr.size();
    }
}`,
        lineByLineNotes: [
          "In `extractMin()`, popping the last element first and placing it at index 0 (only if the heap is non-empty afterward) cleanly handles the single-element heap case.",
          "`changeKey` dispatches `siftUp` or `siftDown` based on whether the key decreased or increased.",
        ],
        equivalenceNote:
          "Both C++ and Java implement all 7 Min-Heap methods using a contiguous dynamic array and iterative sift helpers.",
      },
      complexity: {
        time: "O(log N) insert, extractMin, changeKey; O(1) getMin, heapSize, isEmpty",
        space: "O(N)",
        timeExplanation:
          "Each mutating operation executes at most one `siftUp` or `siftDown` traversal of length <= log2(N).",
        spaceExplanation:
          "Stores only the N heap elements with no per-node child pointers.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Sorted dynamic array with linear element shifting",
          optimized: "0-indexed implicit binary min-heap with siftUp/siftDown",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) insert/extractMin/changeKey, O(1) getMin",
          optimized: "O(log N) insert/extractMin/changeKey, O(1) getMin",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "All elements remain globally sorted at all times",
          optimized: "Scales cleanly to 10^5 operations via logarithmic updates",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out under 10^5 insertions/extractions (O(N^2) total)",
          optimized: "Only the root is guaranteed to be minimum; arbitrary lookup by value is O(N)",
        },
      ],
      preferableReason:
        "The array-backed binary min-heap achieves O(log N) for every mutating operation and O(1) for `getMin`, making 10^5 operations effortlessly fast.",
      tradeoffNote:
        "For heavy decrease-key workloads (e.g. dense graph Dijkstra), Fibonacci heaps improve amortized `changeKey`/`insert` to O(1), though binary heaps remain faster in practice due to cache locality.",
    },
    takeaways: {
      keyConcept:
        "An implicit binary heap stores a complete binary tree flat in an array using `parent = (i - 1) / 2`, `left = 2*i + 1`, `right = 2*i + 2`, achieving O(log N) updates with excellent cache locality.",
      algorithmicPattern: "Implicit Array-Backed Binary Min-Heap",
      commonMistakes: [
        "Calling `siftDown(0)` after popping the last element when the heap just became empty.",
        "Forgetting to check both `new_val < oldVal` (siftUp) and `new_val > oldVal` (siftDown) in `changeKey`.",
      ],
      edgeCases: [
        "Extracting from a 1-element heap (becomes empty cleanly).",
        "`initializeHeap()` called multiple times on the same `Solution` instance.",
      ],
      interviewTips: [
        "Explain why `arr[0] = arr.back(); arr.pop_back();` avoids O(N) front-shift when removing the minimum.",
        "Note that `std::priority_queue` and Java `PriorityQueue` do not expose `changeKey(index, val)`, which is why custom heap arrays are required for indexed updates.",
      ],
      relatedProblemIds: [
        "implement-max-heap",
        "heapify-algorithm",
        "build-heap-from-a-given-array",
      ],
    },
  },
  {
    id: "implement-max-heap",
    sequenceNumber: 325,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--theory-and-implementation",
    topicTitle: "Theory and Implementation",
    title: "Implement Max Heap",
    difficulty: "Core",
    topicTags: ["Heaps"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/implement-max-heap",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Design and implement a Max-Heap data structure inside `class Solution` supporting seven operations: `initializeHeap()`, `insert(key)`, `getMax()`, `extractMax()`, `heapSize()`, `isEmpty()`, and `changeKey(index, new_val)`. When sifting down during `extractMax()`, if both left and right children share the maximum value, break ties by swapping with the LEFT child.",
      inputFormat:
        "A sequence of method calls to `initializeHeap()`, `insert(key)`, `changeKey(index, new_val)`, `extractMax()`, `isEmpty()`, `getMax()`, and `heapSize()`.",
      outputFormat:
        "`getMax()` and `heapSize()` return integers; `isEmpty()` returns a boolean; mutating methods return `void`.",
      constraints: [
        "1 <= total operations <= 10^5",
        "-10^5 <= key, new_val <= 10^5",
        "0 <= index < current heapSize() on changeKey calls",
        "When left and right children are equal during extractMax, swap with the left child.",
      ],
      examples: [
        {
          input:
            'operations = ["initializeHeap","insert","insert","insert","getMax","heapSize","isEmpty","extractMax","changeKey","getMax"]\nargs = [[],[4],[1],[10],[],[],[],[],[0,16],[]]',
          output: "[10, 3, false, 16]",
          explanation:
            "After inserting 4, 1, 10, max is 10, size is 3, isEmpty is false. extractMax removes 10 leaving [4, 1]. changeKey(0, 16) sets index 0 to 16 -> getMax returns 16.",
        },
        {
          input:
            'operations = ["initializeHeap","insert","insert","extractMax","getMax","insert","heapSize","isEmpty","extractMax","changeKey","getMax"]\nargs = [[],[4],[1],[],[],[4],[],[],[],[0,2],[]]',
          output: "[1, 2, false, 2]",
          explanation:
            "Insert 4, 1 -> extractMax removes 4 leaving [1] (getMax=1). Insert 4 -> size=2, isEmpty=false -> extractMax removes 4 leaving [1]. changeKey(0, 2) updates 1 to 2 -> getMax=2.",
        },
      ],
      starterSignatureNote:
        "C++: `class Solution` with `initializeHeap()`, `insert(int key)`, `changeKey(int index, int new_val)`, `extractMax()`, `isEmpty()`, `getMax()`, `heapSize()` | Java: `class Solution` with identical public methods (`changeKey(int index, int newVal)`).",
    },
    bruteForce: {
      label: "Descending Sorted Dynamic Array Backing",
      intuition: {
        thinking:
          "Storing elements in descending sorted order guarantees `arr[0]` is always the maximum, letting `getMax()`, `heapSize()`, and `isEmpty()` run in O(1) while mutations shift elements linearly.",
        coreIdea:
          "Maintain `arr` sorted in descending order. `insert(key)` locates the descending insertion index and inserts in O(N). `extractMax()` removes `arr[0]` in O(N). `changeKey(index, new_val)` replaces `arr[index]` and bubbles it left or right to preserve descending order.",
        whyItWorks:
          "A descending array satisfies `arr[i] >= arr[2*i+1]` and `arr[i] >= arr[2*i+2]` everywhere, and `arr[0]` always holds the maximum element.",
      },
      visual: {
        title: "Descending Sorted Array Max-Heap on Case 1",
        caption: "arr[0] always holds the maximum; extractMax removes index 0 by shifting left.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "insert(4), insert(1), insert(10)",
              statusNote: "Descending: [10, 4, 1]",
              cells: [
                { label: "0: 10 (max)", highlight: "success" },
                { label: "1: 4", highlight: "dim" },
                { label: "2: 1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "extractMax()",
              statusNote: "Remove index 0 -> [4, 1]",
              cells: [
                { label: "0: 4 (max)", highlight: "success" },
                { label: "1: 1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "changeKey(0, 16)",
              statusNote: "Update 4->16 -> [16, 1]",
              cells: [
                { label: "0: 16 (max)", highlight: "success" },
                { label: "1: 1", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Descending Array Store",
            desc: "Keeps maximum element at index 0 at all times.",
          },
          {
            label: "Linear Re-Ordering",
            desc: "Shifts elements on insert, extractMax, and changeKey in O(N) time.",
          },
        ],
        walkthroughSteps: [
          "insert(4), insert(1), insert(10) produces [10, 4, 1]; getMax()=10, heapSize()=3, isEmpty()=false.",
          "extractMax() removes 10 -> [4, 1].",
          "changeKey(0, 16) sets index 0 to 16 -> [16, 1]; getMax()=16.",
        ],
      },
      algorithm: {
        steps: [
          "`initializeHeap()`: clear `arr`.",
          "`insert(key)`: find the first index where `arr[pos] <= key` and insert `key` there.",
          "`extractMax()`: if `!arr.empty()`, erase `arr[0]`.",
          "`changeKey(index, new_val)`: set `arr[index] = new_val` and swap left/right with neighbors to keep descending order.",
          "`getMax()` returns `arr[0]`; `heapSize()` returns `arr.size()`; `isEmpty()` returns `arr.empty()`.",
        ],
        pseudocode: `class MaxHeapBrute:
    arr <- []
    initializeHeap(): arr.clear()
    insert(key): insert key into descending arr
    extractMax(): remove arr[0]
    changeKey(index, newVal):
        arr[index] <- newVal
        bubble left/right to keep descending order
    getMax(): return arr[0]
    heapSize(): return size(arr)
    isEmpty(): return size(arr) == 0`,
      },
      code: {
        cpp: `#include <algorithm>
#include <functional>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    vector<int> arr;

public:
    void initializeHeap() {
        arr.clear();
    }

    void insert(int key) {
        auto pos = lower_bound(arr.begin(), arr.end(), key, greater<int>());
        arr.insert(pos, key);
    }

    void changeKey(int index, int new_val) {
        if (index < 0 || index >= static_cast<int>(arr.size())) return;
        arr[index] = new_val;
        while (index > 0 && arr[index] > arr[index - 1]) {
            swap(arr[index], arr[index - 1]);
            --index;
        }
        int n = static_cast<int>(arr.size());
        while (index + 1 < n && arr[index] < arr[index + 1]) {
            swap(arr[index], arr[index + 1]);
            ++index;
        }
    }

    void extractMax() {
        if (!arr.empty()) {
            arr.erase(arr.begin());
        }
    }

    bool isEmpty() {
        return arr.empty();
    }

    int getMax() {
        return arr.empty() ? -1 : arr[0];
    }

    int heapSize() {
        return static_cast<int>(arr.size());
    }
};`,
        java: `import java.util.*;

class Solution {
    private List<Integer> arr = new ArrayList<>();

    public void initializeHeap() {
        arr.clear();
    }

    public void insert(int key) {
        int lo = 0, hi = arr.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr.get(mid) > key) lo = mid + 1;
            else hi = mid;
        }
        arr.add(lo, key);
    }

    public void changeKey(int index, int newVal) {
        if (index < 0 || index >= arr.size()) return;
        arr.set(index, newVal);
        while (index > 0 && arr.get(index) > arr.get(index - 1)) {
            Collections.swap(arr, index, index - 1);
            index--;
        }
        while (index + 1 < arr.size() && arr.get(index) < arr.get(index + 1)) {
            Collections.swap(arr, index, index + 1);
            index++;
        }
    }

    public void extractMax() {
        if (!arr.isEmpty()) {
            arr.remove(0);
        }
    }

    public boolean isEmpty() {
        return arr.isEmpty();
    }

    public int getMax() {
        return arr.isEmpty() ? -1 : arr.get(0);
    }

    public int heapSize() {
        return arr.size();
    }
}`,
        lineByLineNotes: [
          "Maintaining descending order requires O(N) shifting on `insert` and `extractMax`.",
          "`getMax()` is O(1) because the largest value sits at index 0.",
        ],
        equivalenceNote:
          "Both C++ and Java maintain a descending dynamic array with identical boundary checks.",
      },
      complexity: {
        time: "O(N) insert, extractMax, changeKey; O(1) getMax, heapSize, isEmpty",
        space: "O(N)",
        timeExplanation:
          "Vector/ArrayList insertions and front erasures shift up to N elements.",
        spaceExplanation:
          "Stores the N active elements in a contiguous array.",
      },
    },
    optimized: {
      label: "Array-Backed Binary Max-Heap with Left-Child Tie-Breaking",
      intuition: {
        thinking:
          "By reversing the comparison direction of a Min-Heap so every parent is `>=` both children, the global maximum stays at index 0 while all updates run along a single root-to-leaf path in O(log N) time.",
        coreIdea:
          "Store elements in `arr`. `siftUp(i)` swaps upward while `arr[i] > arr[(i-1)/2]`. `siftDown(i)` checks `left` first with `>` (`if (arr[left] > arr[largest]) largest = left`) and `right` second with strict `>` (`if (arr[right] > arr[largest]) largest = right`). Because strict `>` does not overwrite `largest` when `arr[right] == arr[left]`, equal children naturally break ties in favor of the LEFT child.",
        whyItWorks:
          "Parent `>=` children guarantees `arr[0]` is always the maximum. Checking `left` before `right` with strict `>` enforces the tie-breaking rule automatically while costing only O(log N) swaps per update.",
        bruteForceBottleneck:
          "Maintaining full descending sorted order shifts O(N) elements per update.",
        eliminatedWork:
          "Maintains only partial heap order, replacing O(N) array shifts with O(log N) tree swaps.",
        techniqueUsed: "0-Indexed Implicit Binary Max-Heap",
        comparisonWithBruteForce:
          "Reduces `insert`, `extractMax`, and `changeKey` from O(N) to O(log N) while keeping `getMax`, `heapSize`, and `isEmpty` at O(1).",
      },
      visual: {
        title: "Implicit Binary Max-Heap & Left-Child Tie-Break Rule",
        caption: "If left and right children tie as maximum, strict '>' keeps left as swap target.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "insert(4), insert(1), insert(10)",
              statusNote: "10 sifts up to root",
              cells: [
                { label: "0: 10 (max)", highlight: "success" },
                { label: "1: 1", highlight: "dim" },
                { label: "2: 4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "extractMax()",
              statusNote: "Swap 10<->4, pop 10, siftDown(0): 4 >= 1",
              cells: [
                { label: "0: 4 (max)", highlight: "success" },
                { label: "1: 1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "changeKey(0, 16)",
              statusNote: "16 > old 4 -> siftUp(0) -> stays root",
              cells: [
                { label: "0: 16 (max)", highlight: "success" },
                { label: "1: 1", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "siftUp(i)",
            desc: "Swaps arr[i] with parent (i - 1) / 2 while arr[i] > arr[parent].",
          },
          {
            label: "siftDown(i) Tie-Breaker",
            desc: "Checks left with '>' then right with strict '>', so equal children pick left.",
          },
        ],
        walkthroughSteps: [
          "insert(4) -> [4], insert(1) -> [4, 1], insert(10) sifts up -> [10, 1, 4].",
          "getMax()=10, heapSize()=3, isEmpty()=false.",
          "extractMax() puts 4 at index 0 -> [4, 1]; 4 >= 1 so siftDown(0) stops.",
          "changeKey(0, 16) sets arr[0]=16; getMax()=16.",
        ],
      },
      algorithm: {
        steps: [
          "`initializeHeap()`: clear `arr`.",
          "`insert(key)`: append `key` and run `siftUp(arr.size() - 1)` while `arr[i] > arr[(i-1)/2]`.",
          "`extractMax()`: if empty return; move `arr.back()` to `arr[0]`, pop back, and if non-empty call `siftDown(0)`.",
          "`siftDown(i)`: set `largest = i`; check `left` with `arr[left] > arr[largest]`, then `right` with `arr[right] > arr[largest]`; swap if `largest != i`.",
          "`changeKey(index, new_val)`: save `oldVal`, set `arr[index] = new_val`; call `siftUp` if `new_val > oldVal`, or `siftDown` if `new_val < oldVal`.",
        ],
        pseudocode: `class MaxHeap:
    arr <- []
    initializeHeap(): arr.clear()
    insert(key):
        arr.push(key)
        siftUp(size(arr) - 1)
    extractMax():
        if arr is empty: return
        arr[0] <- arr.back()
        arr.pop()
        if not empty: siftDown(0)
    changeKey(index, newVal):
        old <- arr[index]
        arr[index] <- newVal
        if newVal > old: siftUp(index)
        else if newVal < old: siftDown(index)
    getMax(): return arr[0]
    heapSize(): return size(arr)
    isEmpty(): return size(arr) == 0`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    vector<int> arr;

    void siftUp(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (arr[i] > arr[parent]) {
                swap(arr[i], arr[parent]);
                i = parent;
            } else {
                break;
            }
        }
    }

    void siftDown(int i) {
        int n = static_cast<int>(arr.size());
        while (true) {
            int largest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < n && arr[left] > arr[largest]) largest = left;
            // Strict '>' keeps left child when arr[left] == arr[right]
            if (right < n && arr[right] > arr[largest]) largest = right;
            if (largest != i) {
                swap(arr[i], arr[largest]);
                i = largest;
            } else {
                break;
            }
        }
    }

public:
    void initializeHeap() {
        arr.clear();
    }

    void insert(int key) {
        arr.push_back(key);
        siftUp(static_cast<int>(arr.size()) - 1);
    }

    void changeKey(int index, int new_val) {
        if (index < 0 || index >= static_cast<int>(arr.size())) return;
        int oldVal = arr[index];
        arr[index] = new_val;
        if (new_val > oldVal) {
            siftUp(index);
        } else if (new_val < oldVal) {
            siftDown(index);
        }
    }

    void extractMax() {
        if (arr.empty()) return;
        arr[0] = arr.back();
        arr.pop_back();
        if (!arr.empty()) {
            siftDown(0);
        }
    }

    bool isEmpty() {
        return arr.empty();
    }

    int getMax() {
        return arr.empty() ? -1 : arr[0];
    }

    int heapSize() {
        return static_cast<int>(arr.size());
    }
};`,
        java: `import java.util.*;

class Solution {
    private List<Integer> arr = new ArrayList<>();

    private void siftUp(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (arr.get(i) > arr.get(parent)) {
                Collections.swap(arr, i, parent);
                i = parent;
            } else {
                break;
            }
        }
    }

    private void siftDown(int i) {
        int n = arr.size();
        while (true) {
            int largest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < n && arr.get(left) > arr.get(largest)) largest = left;
            // Strict '>' keeps left child when left and right values are equal
            if (right < n && arr.get(right) > arr.get(largest)) largest = right;
            if (largest != i) {
                Collections.swap(arr, i, largest);
                i = largest;
            } else {
                break;
            }
        }
    }

    public void initializeHeap() {
        arr.clear();
    }

    public void insert(int key) {
        arr.add(key);
        siftUp(arr.size() - 1);
    }

    public void changeKey(int index, int newVal) {
        if (index < 0 || index >= arr.size()) return;
        int oldVal = arr.get(index);
        arr.set(index, newVal);
        if (newVal > oldVal) {
            siftUp(index);
        } else if (newVal < oldVal) {
            siftDown(index);
        }
    }

    public void extractMax() {
        if (arr.isEmpty()) return;
        int last = arr.remove(arr.size() - 1);
        if (!arr.isEmpty()) {
            arr.set(0, last);
            siftDown(0);
        }
    }

    public boolean isEmpty() {
        return arr.isEmpty();
    }

    public int getMax() {
        return arr.isEmpty() ? -1 : arr.get(0);
    }

    public int heapSize() {
        return arr.size();
    }
}`,
        lineByLineNotes: [
          "Notice `changeKey` direction is flipped compared to Min-Heap: increasing a key (`new_val > oldVal`) triggers `siftUp`, while decreasing triggers `siftDown`.",
          "Using strict `>` when checking `right` guarantees that equal children always select `left`.",
        ],
        equivalenceNote:
          "Both C++ and Java implement all 7 Max-Heap operations with identical left-child tie-breaking.",
      },
      complexity: {
        time: "O(log N) insert, extractMax, changeKey; O(1) getMax, heapSize, isEmpty",
        space: "O(N)",
        timeExplanation:
          "Every `siftUp` or `siftDown` traverses at most the binary heap height log2(N).",
        spaceExplanation:
          "Stores the N heap keys in a contiguous dynamic array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Descending sorted array with linear shifting",
          optimized: "0-indexed implicit binary max-heap with siftUp/siftDown",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) mutations, O(1) getMax",
          optimized: "O(log N) mutations, O(1) getMax",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Keeps elements totally ordered",
          optimized: "Logarithmic updates and O(1) peak lookup",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(N) shifts per insert/extract fail large constraints",
          optimized: "Only `arr[0]` is guaranteed global max; second max could be at index 1 or 2",
        },
      ],
      preferableReason:
        "Implicit binary max-heap delivers O(log N) updates and O(1) maximum queries with contiguous memory layout.",
      tradeoffNote:
        "If you ever need both `getMin` and `getMax` simultaneously in O(1), a Min-Max Heap or balanced BST (`std::multiset` / `TreeMap`) is required instead of a single max-heap.",
    },
    takeaways: {
      keyConcept:
        "A Max-Heap mirrors a Min-Heap by inverting comparisons (`>` instead of `<`), so key increases sift up and key decreases sift down.",
      algorithmicPattern: "Implicit Array-Backed Binary Max-Heap",
      commonMistakes: [
        "Forgetting to flip `changeKey`: in a max-heap, increasing a key sifts UP, not down.",
        "Using `>=` instead of `>` on the right child check, which swaps with the right child on ties and violates the left-child tie-break requirement.",
      ],
      edgeCases: [
        "Equal left and right children during `extractMax()`.",
        "Negative values and repeated calls to `initializeHeap()`.",
      ],
      interviewTips: [
        "Always check whether equal children have a specified tie-breaking rule if array structure is inspected.",
        "Point out that `siftDown` in a max-heap is the exact subroutine reused in in-place Heap Sort.",
      ],
      relatedProblemIds: [
        "implement-min-heap",
        "convert-min-heap-to-max-heap",
        "heap-sort",
      ],
    },
  },
  {
    id: "check-if-an-array-represents-a-min-heap-",
    sequenceNumber: 326,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--theory-and-implementation",
    topicTitle: "Theory and Implementation",
    title: "Check if an array represents a min heap",
    difficulty: "Core",
    topicTags: ["Heaps"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/check-if-an-array-represents-a-min-heap-",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a 0-indexed integer array `nums` representing a complete binary tree in level order, determine whether `nums` satisfies the binary min-heap property (every node's value is less than or equal to all values in its subtrees). Return `true` if it is a valid min-heap, otherwise `false`.",
      inputFormat:
        "An integer array/vector `nums`.",
      outputFormat:
        "Return `true` if `nums` represents a valid min-heap, else `false`.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "The array represents a complete binary tree.",
      ],
      examples: [
        {
          input: "nums = [10, 20, 30, 21, 23]",
          output: "true",
          explanation:
            "10 <= 20, 30 and 20 <= 21, 23. Every parent is less than or equal to its children.",
        },
        {
          input: "nums = [10, 20, 30, 25, 15]",
          output: "false",
          explanation:
            "At index 1, parent value 20 is greater than its right child nums[4] = 15, violating the min-heap invariant.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isHeap(vector<int>& nums)` | Java: `public boolean isHeap(int[] nums)`.",
    },
    bruteForce: {
      label: "Verify Full Ancestor Chain for Every Node",
      intuition: {
        thinking:
          "By definition, a min-heap requires every node `i` to be greater than or equal to all of its ancestors all the way up to the root.",
        coreIdea:
          "For every index `i` from `1` to `n - 1`, walk upward through its ancestors `p = (cur - 1) / 2` up to index `0` and verify `nums[p] <= nums[cur]`. If any ancestor is larger, return `false`.",
        whyItWorks:
          "Checking all ancestor-descendant pairs directly enforces the recursive subtree-minimum definition of a min-heap.",
      },
      visual: {
        title: "Ancestor Chain Verification on [10, 20, 30, 25, 15]",
        caption: "Walking upward from index 4 (val 15) immediately detects ancestor 20 > 15.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "10", highlight: "dim" },
            { index: "1", value: "20", highlight: "warn" },
            { index: "2", value: "30", highlight: "dim" },
            { index: "3", value: "25", highlight: "dim" },
            { index: "4", value: "15", highlight: "accent" },
          ],
          pointers: [
            { label: "ancestor", cellIndex: 1, color: "warn" },
            { label: "cur", cellIndex: 4, color: "accent" },
          ],
        },
        components: [
          {
            label: "Upward Ancestor Walk",
            desc: "For each index i, repeatedly computes parent = (cur - 1) / 2 up to root 0.",
          },
          {
            label: "Early Exit",
            desc: "Returns false immediately on the first pair with nums[parent] > nums[i].",
          },
        ],
        walkthroughSteps: [
          "Check i=1 (20 >= 10), i=2 (30 >= 10), i=3 (25 >= 20 >= 10).",
          "At i=4 (15): parent is index 1 (val 20) -> 20 > 15 violates min-heap -> return false.",
        ],
      },
      algorithm: {
        steps: [
          "Loop `i` from `1` to `nums.size() - 1`.",
          "Set `cur = i`. While `cur > 0`, compute `parent = (cur - 1) / 2`.",
          "If `nums[parent] > nums[i]`, return `false`. Set `cur = parent`.",
          "If all nodes pass, return `true`.",
        ],
        pseudocode: `function isHeap(nums):
    for i from 1 to size(nums) - 1:
        cur <- i
        while cur > 0:
            p <- (cur - 1) / 2
            if nums[p] > nums[i]: return false
            cur <- p
    return true`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool isHeap(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        for (int i = 1; i < n; ++i) {
            int cur = i;
            while (cur > 0) {
                int parent = (cur - 1) / 2;
                if (nums[parent] > nums[i]) {
                    return false;
                }
                cur = parent;
            }
        }
        return true;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isHeap(int[] nums) {
        int n = nums.length;
        for (int i = 1; i < n; i++) {
            int cur = i;
            while (cur > 0) {
                int parent = (cur - 1) / 2;
                if (nums[parent] > nums[i]) {
                    return false;
                }
                cur = parent;
            }
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "For every index `i`, the inner while loop checks up to `log2(N)` ancestors redundantly.",
          "Uses O(1) extra space and exits as soon as any violation is spotted.",
        ],
        equivalenceNote:
          "Both C++ and Java check all upward ancestor paths in O(N log N) time.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(1)",
        timeExplanation:
          "Each of the N nodes has depth up to log2(N), so walking all ancestors takes O(N log N) comparisons on valid heaps.",
        spaceExplanation:
          "Only constant loop indices are maintained.",
      },
    },
    optimized: {
      label: "Single-Pass Internal-Node Parent-Child Check",
      intuition: {
        thinking:
          "Because `<=` is transitive, if every parent is `<=` its immediate left and right children, then by induction every ancestor is automatically `<=` all of its descendants!",
        coreIdea:
          "Iterate `i` only over internal (non-leaf) nodes `0` through `n / 2 - 1`. Verify `nums[i] <= nums[2*i + 1]` and (when `2*i + 2 < n`) `nums[i] <= nums[2*i + 2]`. Return `false` on the first violation, or `true` if the loop finishes.",
        whyItWorks:
          "Indices `n / 2` through `n - 1` have no children. Checking immediate children of every internal node establishes local `parent <= child` across the entire tree, which by transitivity implies the global min-heap property.",
        bruteForceBottleneck:
          "Repeatedly walks all the way up to the root for every node, re-checking upper edges O(N) times.",
        eliminatedWork:
          "Checks each parent-child edge exactly once, examining only `n / 2` internal nodes.",
        techniqueUsed: "Transitive Parent-Child Edge Scan",
        comparisonWithBruteForce:
          "Improves worst-case time from O(N log N) to O(N) (specifically `n/2` iterations) with O(1) space.",
      },
      visual: {
        title: "Internal Node Edge Check on [10, 20, 30, 21, 23]",
        caption: "Only internal indices 0 and 1 need checking against their immediate children.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n0", x: 210, y: 36, label: "10", sub: "i=0", highlight: "success" },
            { id: "n1", x: 120, y: 112, label: "20", sub: "i=1", highlight: "success" },
            { id: "n2", x: 300, y: 112, label: "30", sub: "leaf", highlight: "accent" },
            { id: "n3", x: 70, y: 190, label: "21", sub: "leaf", highlight: "accent" },
            { id: "n4", x: 170, y: 190, label: "23", sub: "leaf", highlight: "accent" },
          ],
          edges: [
            { from: "n0", to: "n1", label: "10<=20", highlight: true },
            { from: "n0", to: "n2", label: "10<=30", highlight: true },
            { from: "n1", to: "n3", label: "20<=21", highlight: true },
            { from: "n1", to: "n4", label: "20<=23", highlight: true },
          ],
        },
        components: [
          {
            label: "Internal Nodes (0 .. n/2 - 1)",
            desc: "Only indices with at least one child (i=0 and i=1 for n=5).",
          },
          {
            label: "Immediate Child Checks",
            desc: "Verifies left = 2*i+1 and optional right = 2*i+2 without recursion.",
          },
        ],
        walkthroughSteps: [
          "n = 5, so check internal indices i = 0 and i = 1 (n/2 - 1 = 1).",
          "At i = 0: 10 <= nums[1]=20 and 10 <= nums[2]=30 (ok).",
          "At i = 1: 20 <= nums[3]=21 and 20 <= nums[4]=23 (ok). Return true.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = nums.size()`.",
          "Loop `i` from `0` to `n / 2 - 1`:",
          "Compute `left = 2 * i + 1` and `right = 2 * i + 2`.",
          "If `nums[i] > nums[left]` return `false`.",
          "If `right < n && nums[i] > nums[right]` return `false`.",
          "Return `true` after checking all internal nodes.",
        ],
        pseudocode: `function isHeap(nums):
    n <- size(nums)
    for i from 0 to n / 2 - 1:
        left <- 2*i + 1
        right <- 2*i + 2
        if nums[i] > nums[left]: return false
        if right < n and nums[i] > nums[right]: return false
    return true`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool isHeap(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        for (int i = 0; i < n / 2; ++i) {
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (nums[i] > nums[left]) return false;
            if (right < n && nums[i] > nums[right]) return false;
        }
        return true;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isHeap(int[] nums) {
        int n = nums.length;
        for (int i = 0; i < n / 2; i++) {
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (nums[i] > nums[left]) return false;
            if (right < n && nums[i] > nums[right]) return false;
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Since `i < n / 2`, `2 * i + 1` is always strictly `< n`, so `left < n` holds automatically (while `right < n` still requires a bounds check for even `n`).",
          "Iterates at most `n / 2` times and returns immediately upon the first violation.",
        ],
        equivalenceNote:
          "Both C++ and Java run the exact same O(N) internal-node loop with O(1) space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Checks at most n / 2 internal nodes, performing at most 2 comparisons per node.",
        spaceExplanation:
          "Uses only scalar index variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Verify all ancestors for every element",
          optimized: "Single pass over internal nodes checking immediate children",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly verifies transitive ancestor inequalities",
          optimized: "Optimal linear time touching each edge once; skips all leaves",
        },
        {
          parameter: "Limitations",
          bruteForce: "Repeats ancestor comparisons near the root O(N) times",
          optimized: "None—strictly dominates ancestor walk in every metric",
        },
      ],
      preferableReason:
        "Checking only immediate children of internal nodes (`0 .. n/2 - 1`) proves global min-heap validity in O(N) time and O(1) space by transitivity.",
      tradeoffNote:
        "Equivalently, checking `nums[(i - 1) / 2] <= nums[i]` for `i = 1 .. n - 1` also takes O(N) time and avoids computing `2*i + 1` and `2*i + 2` bounds.",
    },
    takeaways: {
      keyConcept:
        "Because `<=` is transitive, checking `nums[i] <= nums[left]` and `nums[i] <= nums[right]` for the `n / 2` internal nodes is both necessary and sufficient for a valid min-heap.",
      algorithmicPattern: "Internal-Node Heap Property Verification",
      commonMistakes: [
        "Forgetting to check `right < n` when `n` is even (the last internal node has only a left child).",
        "Using strict `<` instead of `<=` when comparing parent to children, wrongly rejecting heaps with duplicate values.",
      ],
      edgeCases: [
        "Single-element array `[x]` (`n/2 == 0` -> returns `true`).",
        "Even-length array such as `[1, 2, 1, 3]` where node 1 has left child 3 and no right child.",
        "Duplicate values equal to parent (valid in a min-heap).",
      ],
      interviewTips: [
        "State explicitly why checking leaves `i >= n/2` is redundant and why `right < n` matters for even `n`.",
        "Note that the exact same loop with `<` instead of `>` validates a Max-Heap.",
      ],
      relatedProblemIds: [
        "heapify-algorithm",
        "build-heap-from-a-given-array",
        "convert-min-heap-to-max-heap",
      ],
    },
  },
  {
    id: "convert-min-heap-to-max-heap",
    sequenceNumber: 327,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--theory-and-implementation",
    topicTitle: "Theory and Implementation",
    title: "Convert Min Heap to Max Heap",
    difficulty: "Core",
    topicTags: ["Heaps"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/convert-min-heap-to-max-heap",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an integer array `nums` representing a valid 0-indexed binary min-heap, convert it into a valid 0-indexed binary max-heap and return the resulting array. Any valid max-heap permutation of `nums` is accepted.",
      inputFormat:
        "An integer array/vector `nums` currently satisfying the min-heap property.",
      outputFormat:
        "Return an integer array/vector containing the same elements rearranged into a valid max-heap.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "nums initially represents a valid min-heap.",
      ],
      examples: [
        {
          input: "nums = [10, 20, 30, 21, 23]",
          output: "[30, 23, 10, 21, 20]",
          explanation:
            "Every parent is >= its children: 30 >= 23, 10 and 23 >= 21, 20 (multiple valid max-heaps exist, such as [30, 21, 23, 10, 20]).",
        },
        {
          input: "nums = [-5, -4, -3, -2, -1]",
          output: "[-1, -2, -3, -4, -5]",
          explanation:
            "-1 >= -2, -3 and -2 >= -4, -5, forming a valid max-heap even with negative integers.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> minToMaxHeap(vector<int> nums)` | Java: `public int[] minToMaxHeap(int[] nums)`.",
    },
    bruteForce: {
      label: "Top-Down Max-Heap Insertion / Descending Sort",
      intuition: {
        thinking:
          "Since any max-heap arrangement of the elements is valid, we can ignore the input's existing min-heap structure and either sort the elements in descending order or insert them one-by-one into a fresh max-heap via `siftUp`.",
        coreIdea:
          "Run top-down `siftUp` from index `1` to `n - 1` treating `nums[0..i]` as a growing max-heap (swapping upward while `nums[cur] > nums[(cur - 1) / 2]`), then return `nums`.",
        whyItWorks:
          "Every prefix `nums[0..i]` maintains the max-heap invariant (`parent >= child`), so by `i = n - 1` the entire array is a valid max-heap.",
      },
      visual: {
        title: "Top-Down Max-Heap Sift-Up on [10, 20, 30, 21, 23]",
        caption: "Each index sifts upward to restore max-heap ordering on the growing prefix.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i=1 (20) & i=2 (30)",
              statusNote: "20 > 10 -> swap; 30 > 20 -> swap",
              cells: [
                { label: "30", highlight: "success" },
                { label: "10", highlight: "dim" },
                { label: "20", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i=3 (21)",
              statusNote: "21 > parent 10 -> swap with idx 1",
              cells: [
                { label: "30", highlight: "success" },
                { label: "21", highlight: "accent" },
                { label: "20", highlight: "dim" },
                { label: "10", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i=4 (23)",
              statusNote: "23 > parent 21 -> swap with idx 1",
              cells: [
                { label: "30", highlight: "success" },
                { label: "23", highlight: "accent" },
                { label: "20", highlight: "dim" },
                { label: "10", highlight: "dim" },
                { label: "21", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Prefix Max-Heap",
            desc: "Expands from size 1 to size N by sifting each new index up.",
          },
          {
            label: "O(N log N) Cost",
            desc: "Because a min-heap has its largest values at the leaves, almost all bottom-half leaves sift up multiple levels.",
          },
        ],
        walkthroughSteps: [
          "Prefix [10] -> insert 20 -> [20, 10] -> insert 30 -> [30, 10, 20].",
          "Insert 21 (parent 10 < 21) -> [30, 21, 20, 10].",
          "Insert 23 (parent 21 < 23) -> [30, 23, 20, 10, 21], a valid max-heap.",
        ],
      },
      algorithm: {
        steps: [
          "For `i` from `1` to `nums.length - 1`:",
          "Set `cur = i`. While `cur > 0`, let `parent = (cur - 1) / 2`.",
          "If `nums[cur] > nums[parent]`, swap them and set `cur = parent`; else break.",
          "Return `nums`.",
        ],
        pseudocode: `function minToMaxHeap(nums):
    for i from 1 to size(nums) - 1:
        cur <- i
        while cur > 0:
            p <- (cur - 1) / 2
            if nums[cur] > nums[p]:
                swap(nums[cur], nums[p])
                cur <- p
            else:
                break
    return nums`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> minToMaxHeap(vector<int> nums) {
        int n = static_cast<int>(nums.size());
        for (int i = 1; i < n; ++i) {
            int cur = i;
            while (cur > 0) {
                int parent = (cur - 1) / 2;
                if (nums[cur] > nums[parent]) {
                    swap(nums[cur], nums[parent]);
                    cur = parent;
                } else {
                    break;
                }
            }
        }
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] minToMaxHeap(int[] nums) {
        int[] res = Arrays.copyOf(nums, nums.length);
        int n = res.length;
        for (int i = 1; i < n; i++) {
            int cur = i;
            while (cur > 0) {
                int parent = (cur - 1) / 2;
                if (res[cur] > res[parent]) {
                    int tmp = res[cur];
                    res[cur] = res[parent];
                    res[parent] = tmp;
                    cur = parent;
                } else {
                    break;
                }
            }
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "In Java, `Arrays.copyOf` avoids mutating the caller's input array unexpectedly while returning a fresh max-heap array (in C++, `nums` is already passed by value).",
          "In a min-heap, the largest elements reside near the leaves, which forces top-down `siftUp` to do maximum upward work.",
        ],
        equivalenceNote:
          "Both C++ and Java run top-down max-heap `siftUp` and return the converted array.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(1) auxiliary (O(N) for returned copy)",
        timeExplanation:
          "Since a min-heap tends to place large keys in the bottom half, each of the N/2 leaves can sift up O(log N) levels.",
        spaceExplanation:
          "Only scalar indices are used besides the output array.",
      },
    },
    optimized: {
      label: "Floyd's Bottom-Up Max-Heapify",
      intuition: {
        thinking:
          "Converting a min-heap to a max-heap is mathematically identical to building a max-heap from an arbitrary array! Running Floyd's bottom-up `maxHeapify` ignores the old min-heap order and builds a valid max-heap in strict O(N) time.",
        coreIdea:
          "Loop `i` from `n / 2 - 1` down to `0` and apply `siftDownMax(nums, n, i)` so each element sinks below any larger child until every subtree is a valid max-heap.",
        whyItWorks:
          "Every leaf (`i >= n / 2`) is already a valid 1-node max-heap. Sifting down from `n / 2 - 1` to `0` processes `N/4` nodes at height 1, `N/8` at height 2, etc., bounding total operations by `O(N)`.",
        bruteForceBottleneck:
          "Top-down `siftUp` (or descending sort) spends O(N log N) time moving bottom-level leaves upward.",
        eliminatedWork:
          "Skips all ceil(N/2) leaf nodes completely and bounds total swaps across internal nodes to O(N).",
        techniqueUsed: "Floyd's Bottom-Up Max-Heap Construction",
        comparisonWithBruteForce:
          "Improves time complexity from O(N log N) to O(N) with O(1) auxiliary space.",
      },
      visual: {
        title: "Bottom-Up Max-Heapify on [10, 20, 30, 21, 23]",
        caption: "i=1 swaps 20 with 23 -> [10, 23, 30, 21, 20]; i=0 swaps 10 with 30 -> [30, 23, 10, 21, 20].",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "n0", x: 210, y: 36, label: "30", sub: "idx 0", highlight: "success" },
            { id: "n1", x: 115, y: 112, label: "23", sub: "idx 1", highlight: "accent" },
            { id: "n2", x: 305, y: 112, label: "10", sub: "idx 2", highlight: "warn" },
            { id: "n3", x: 65, y: 190, label: "21", sub: "idx 3", highlight: "pruned" },
            { id: "n4", x: 165, y: 190, label: "20", sub: "idx 4", highlight: "pruned" },
          ],
          edges: [
            { from: "n0", to: "n1", highlight: true },
            { from: "n0", to: "n2", highlight: true },
            { from: "n1", to: "n3" },
            { from: "n1", to: "n4", highlight: true },
          ],
        },
        components: [
          {
            label: "siftDownMax at i=1",
            desc: "Compares 20 with children 21, 23 -> swaps 20 with 23 -> [10, 23, 30, 21, 20].",
          },
          {
            label: "siftDownMax at i=0",
            desc: "Compares 10 with children 23, 30 -> swaps 10 with 30 -> [30, 23, 10, 21, 20].",
          },
        ],
        walkthroughSteps: [
          "n = 5, last internal node is n/2 - 1 = 1.",
          "i = 1 (val 20): larger child is idx 4 (val 23) -> swap -> [10, 23, 30, 21, 20].",
          "i = 0 (val 10): larger child is idx 2 (val 30) -> swap -> [30, 23, 10, 21, 20].",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = nums.length`.",
          "For `i` from `n / 2 - 1` down to `0`, run `siftDownMax(nums, n, i)`.",
          "In `siftDownMax`, pick `largest` among `i`, `2*i + 1`, and `2*i + 2`; if `largest != i`, swap and repeat downward.",
          "Return the resulting array.",
        ],
        pseudocode: `function siftDownMax(nums, n, i):
    while true:
        largest <- i
        l <- 2*i + 1
        r <- 2*i + 2
        if l < n and nums[l] > nums[largest]: largest <- l
        if r < n and nums[r] > nums[largest]: largest <- r
        if largest != i:
            swap(nums[i], nums[largest])
            i <- largest
        else:
            break

function minToMaxHeap(nums):
    n <- size(nums)
    for i from n / 2 - 1 down to 0:
        siftDownMax(nums, n, i)
    return nums`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    void siftDownMax(vector<int>& nums, int n, int i) {
        while (true) {
            int largest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < n && nums[left] > nums[largest]) largest = left;
            if (right < n && nums[right] > nums[largest]) largest = right;
            if (largest != i) {
                swap(nums[i], nums[largest]);
                i = largest;
            } else {
                break;
            }
        }
    }

public:
    vector<int> minToMaxHeap(vector<int> nums) {
        int n = static_cast<int>(nums.size());
        for (int i = n / 2 - 1; i >= 0; --i) {
            siftDownMax(nums, n, i);
        }
        return nums;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void siftDownMax(int[] nums, int n, int i) {
        while (true) {
            int largest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < n && nums[left] > nums[largest]) largest = left;
            if (right < n && nums[right] > nums[largest]) largest = right;
            if (largest != i) {
                int tmp = nums[i];
                nums[i] = nums[largest];
                nums[largest] = tmp;
                i = largest;
            } else {
                break;
            }
        }
    }

    public int[] minToMaxHeap(int[] nums) {
        int[] res = Arrays.copyOf(nums, nums.length);
        int n = res.length;
        for (int i = n / 2 - 1; i >= 0; i--) {
            siftDownMax(res, n, i);
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Surprisingly, converting a min-heap into a max-heap does not gain an asymptotic speedup from the prior min-heap structure—Floyd's bottom-up O(N) build is already information-theoretically optimal!",
          "Both negative and duplicate elements are handled identically by strict `>` comparisons.",
        ],
        equivalenceNote:
          "Both C++ and Java apply Floyd's bottom-up max-heapify in O(N) time.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1) auxiliary (O(N) for returned copy)",
        timeExplanation:
          "Bottom-up `siftDownMax` performs O(N) total operations summed across all internal levels.",
        spaceExplanation:
          "Iterative `siftDownMax` requires only constant auxiliary variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Top-down incremental max-heap sift-up",
          optimized: "Floyd's bottom-up max-heapify (sift-down)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) auxiliary",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple prefix invariant",
          optimized: "Optimal linear O(N) conversion time",
        },
        {
          parameter: "Limitations",
          bruteForce: "Pays O(log N) per leaf even though half the elements are leaves",
          optimized: "Produces one valid max-heap, not necessarily descending sorted order",
        },
      ],
      preferableReason:
        "Floyd's bottom-up `siftDownMax` converts any array (including a min-heap) into a valid max-heap in optimal O(N) time.",
      tradeoffNote:
        "No algorithm can beat O(N) because every element must be inspected at least once.",
    },
    takeaways: {
      keyConcept:
        "Converting a min-heap to a max-heap reduces directly to Floyd's O(N) bottom-up `buildMaxHeap` starting from `n / 2 - 1` down to `0`.",
      algorithmicPattern: "Floyd's Bottom-Up Max-Heapify",
      commonMistakes: [
        "Sorting the array in descending order and thinking O(N log N) is required.",
        "Calling `siftDownMax` from `0` up to `n/2 - 1` instead of `n/2 - 1` down to `0`.",
      ],
      edgeCases: [
        "All negative elements (e.g., `[-5, -4, -3, -2, -1]` -> `[-1, -2, -3, -4, -5]`).",
        "Single-element array `[42]` -> returns `[42]`.",
      ],
      interviewTips: [
        "Explain clearly why the original min-heap property doesn't beat O(N)—every element still needs to be placed relative to its new max-heap children, so O(N) is optimal.",
        "Remember that multiple valid max-heaps exist for the same input.",
      ],
      relatedProblemIds: [
        "build-heap-from-a-given-array",
        "check-if-an-array-represents-a-min-heap-",
        "heap-sort",
      ],
    },
  },
  {
    id: "heap-sort",
    sequenceNumber: 328,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--theory-and-implementation",
    topicTitle: "Theory and Implementation",
    title: "Heap Sort",
    difficulty: "Pro",
    topicTags: ["Heaps", "Sorting", "Arrays"],
    patternTags: ["Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/heap-sort",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/heap-sort",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, sort its elements in non-decreasing order in-place using the Heap Sort algorithm. Modify `nums` directly without returning anything.",
      inputFormat:
        "An integer array/vector `nums` (may contain duplicates and negative integers).",
      outputFormat:
        "Sort `nums` in-place in non-decreasing order; return nothing (`void`).",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "nums[i] may contain duplicate values.",
      ],
      examples: [
        {
          input: "nums = [7, 4, 1, 5, 3]",
          output: "[1, 3, 4, 5, 7]",
          explanation:
            "Building a max-heap gives [7, 5, 1, 4, 3]; repeatedly swapping the root with the end of the unsorted prefix and sifting down yields [1, 3, 4, 5, 7].",
        },
        {
          input: "nums = [5, 4, 4, 1, 1]",
          output: "[1, 1, 4, 4, 5]",
          explanation:
            "Duplicate values are preserved and ordered non-decreasingly as 1 <= 1 <= 4 <= 4 <= 5.",
        },
      ],
      starterSignatureNote:
        "C++: `void heapSort(vector<int>& nums)` | Java: `public void heapSort(int[] nums)`.",
    },
    bruteForce: {
      label: "Auxiliary Min-Heap Priority Queue Extraction",
      intuition: {
        thinking:
          "The most direct way to sort with a heap is to push every element into a standard library min-heap (`priority_queue`) and pop them back out into `nums` from index `0` to `n - 1`.",
        coreIdea:
          "Insert all N elements of `nums` into an auxiliary min-heap, then overwrite `nums[0..n-1]` by popping the minimum element N times.",
        whyItWorks:
          "A min-heap always yields the smallest remaining element at its root, so N consecutive extractions produce the sorted non-decreasing sequence.",
      },
      visual: {
        title: "Auxiliary Min-Heap Sort on [7, 4, 1, 5, 3]",
        caption: "All N elements are copied into a separate priority queue and popped back in order.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "1. Push all into Min-Heap",
              statusNote: "O(N) extra memory",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "accent" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "dim" },
              ],
            },
            {
              stepTitle: "2. Pop N times back into nums",
              statusNote: "Writes sorted output",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Auxiliary Min-Heap",
            desc: "Extra priority queue storing a copy of all N integers.",
          },
          {
            label: "Sequential Writeback",
            desc: "Overwrites nums[i] with each popped minimum from i = 0 to N - 1.",
          },
        ],
        walkthroughSteps: [
          "Push 7, 4, 1, 5, 3 into a min-heap priority queue.",
          "Pop elements one by one: 1, 3, 4, 5, 7 and assign them back to nums[0..4].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an auxiliary min-heap `pq` and insert all elements of `nums`.",
          "For `i` from `0` to `nums.size() - 1`, read `pq.top()` and assign it to `nums[i]`.",
          "Pop the top element from `pq` after each assignment until the array is fully overwritten in sorted order.",
        ],
        pseudocode: `function heapSort(nums):
    pq <- minHeap(nums)
    for i from 0 to size(nums) - 1:
        nums[i] <- pq.extractMin()`,
      },
      code: {
        cpp: `#include <functional>
#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    void heapSort(vector<int>& nums) {
        priority_queue<int, vector<int>, greater<int>> pq(nums.begin(), nums.end());
        for (size_t i = 0; i < nums.size(); ++i) {
            nums[i] = pq.top();
            pq.pop();
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void heapSort(int[] nums) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int x : nums) {
            pq.offer(x);
        }
        for (int i = 0; i < nums.length; i++) {
            nums[i] = pq.poll();
        }
    }
}`,
        lineByLineNotes: [
          "Uses O(N) auxiliary heap memory instead of sorting in-place inside `nums`.",
          "Clean and short, making it ideal as a baseline before implementing true O(1)-space in-place Heap Sort.",
        ],
        equivalenceNote:
          "Both C++ (`priority_queue` with `greater<int>`) and Java (`PriorityQueue`) extract elements into `nums` in ascending order.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Building the heap takes O(N) (or O(N log N) with repeated offers) and N pops take O(N log N).",
        spaceExplanation:
          "Allocates an auxiliary priority queue holding all N elements.",
      },
    },
    optimized: {
      label: "In-Place Max-Heap Sort (Build + Shrink Prefix)",
      intuition: {
        thinking:
          "To sort in ascending order in O(1) extra space, we build a **Max-Heap** inside `nums` (not a Min-Heap!) so the largest element is at `nums[0]` and can be swapped directly into its final slot at the end of the array.",
        coreIdea:
          "Phase 1: Build a max-heap over `nums[0..n-1]` bottom-up in O(N) time. Phase 2: For `end = n - 1` down to `1`, swap `nums[0]` (the maximum of the remaining heap) with `nums[end]`, shrink the heap boundary to `end`, and call `siftDownMax(nums, end, 0)`.",
        whyItWorks:
          "After each swap, `nums[end..n-1]` holds the largest `n - end` elements in sorted order, while `nums[0..end-1]` only violates the max-heap invariant at index 0, which `siftDownMax` repairs in O(log N) time without touching the sorted suffix.",
        bruteForceBottleneck:
          "Allocates a separate O(N) priority queue to hold elements while extracting.",
        eliminatedWork:
          "Eliminates the O(N) auxiliary buffer by partitioning `nums` itself into `[active max-heap | sorted suffix]`.",
        techniqueUsed: "In-Place Max-Heap Sort",
        comparisonWithBruteForce:
          "Matches O(N log N) guaranteed worst-case time while reducing auxiliary space from O(N) down to strict O(1).",
      },
      visual: {
        title: "In-Place Max-Heap Sort on [7, 4, 1, 5, 3]",
        caption: "Builds max-heap [7, 5, 1, 4, 3], then repeatedly swaps root to end and sifts down.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Phase 1: Build Max-Heap",
              statusNote: "O(N) Floyd heapify",
              cells: [
                { label: "7", highlight: "accent" },
                { label: "5", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "end=4: Swap 7<->3, siftDown(0)",
              statusNote: "7 locked at idx 4; heap=[5,4,1,3]",
              cells: [
                { label: "5", highlight: "accent" },
                { label: "4", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "end=3: Swap 5<->3, siftDown(0)",
              statusNote: "5 locked at idx 3; heap=[4,3,1]",
              cells: [
                { label: "4", highlight: "accent" },
                { label: "3", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
            {
              stepTitle: "After end=2, 1",
              statusNote: "Sorted array complete",
              cells: [
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Active Heap Prefix [0..end-1]",
            desc: "Max-heap whose size shrinks by 1 on every iteration.",
          },
          {
            label: "Sorted Suffix [end..n-1]",
            desc: "Grows from right to left as each extracted maximum is locked in place.",
          },
        ],
        walkthroughSteps: [
          "Build max-heap in-place: [7, 4, 1, 5, 3] -> [7, 5, 1, 4, 3].",
          "Swap nums[0]=7 with nums[4]=3 -> [3, 5, 1, 4 | 7], siftDown(0, size=4) -> [5, 4, 1, 3 | 7].",
          "Repeat for end=3, 2, 1 to place 5, 4, 3 in order, leaving [1, 3, 4, 5, 7].",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = nums.length`. If `n <= 1`, return.",
          "Phase 1 (Build Max-Heap): loop `i` from `n / 2 - 1` down to `0`, calling `siftDownMax(nums, n, i)`.",
          "Phase 2 (Extract & Sort): loop `end` from `n - 1` down to `1`: swap `nums[0]` and `nums[end]`, then call `siftDownMax(nums, end, 0)`.",
        ],
        pseudocode: `function siftDownMax(nums, heapSize, i):
    while true:
        largest <- i
        l <- 2*i + 1; r <- 2*i + 2
        if l < heapSize and nums[l] > nums[largest]: largest <- l
        if r < heapSize and nums[r] > nums[largest]: largest <- r
        if largest != i:
            swap(nums[i], nums[largest])
            i <- largest
        else:
            break

function heapSort(nums):
    n <- size(nums)
    for i from n / 2 - 1 down to 0:
        siftDownMax(nums, n, i)
    for end from n - 1 down to 1:
        swap(nums[0], nums[end])
        siftDownMax(nums, end, 0)`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    void siftDownMax(vector<int>& nums, int heapSize, int i) {
        while (true) {
            int largest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < heapSize && nums[left] > nums[largest]) largest = left;
            if (right < heapSize && nums[right] > nums[largest]) largest = right;
            if (largest != i) {
                swap(nums[i], nums[largest]);
                i = largest;
            } else {
                break;
            }
        }
    }

public:
    void heapSort(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        for (int i = n / 2 - 1; i >= 0; --i) {
            siftDownMax(nums, n, i);
        }
        for (int end = n - 1; end > 0; --end) {
            swap(nums[0], nums[end]);
            siftDownMax(nums, end, 0);
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    private void siftDownMax(int[] nums, int heapSize, int i) {
        while (true) {
            int largest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            if (left < heapSize && nums[left] > nums[largest]) largest = left;
            if (right < heapSize && nums[right] > nums[largest]) largest = right;
            if (largest != i) {
                int tmp = nums[i];
                nums[i] = nums[largest];
                nums[largest] = tmp;
                i = largest;
            } else {
                break;
            }
        }
    }

    public void heapSort(int[] nums) {
        int n = nums.length;
        for (int i = n / 2 - 1; i >= 0; i--) {
            siftDownMax(nums, n, i);
        }
        for (int end = n - 1; end > 0; end--) {
            int tmp = nums[0];
            nums[0] = nums[end];
            nums[end] = tmp;
            siftDownMax(nums, end, 0);
        }
    }
}`,
        lineByLineNotes: [
          "Notice `siftDownMax` accepts `heapSize = end` (the shrinking prefix length) so it never disturbs already sorted elements at indices `>= end`.",
          "Using iterative `siftDownMax` ensures strictly O(1) space—unlike Merge Sort (O(N)) or Quicksort (O(log N) stack).",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical two-phase in-place Max-Heap Sort.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(1)",
        timeExplanation:
          "Phase 1 runs in O(N), and Phase 2 executes N - 1 calls to `siftDownMax` of cost O(log N) each, guaranteeing O(N log N) in best, average, and worst cases.",
        spaceExplanation:
          "All swaps and iterative sifts happen strictly inside `nums` using O(1) extra memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Auxiliary min-heap priority queue extraction",
          optimized: "In-place max-heap build + shrink-prefix extraction",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(N log N) guaranteed worst-case",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial using built-in PriorityQueue",
          optimized: "True O(1) space and immune to adversarial O(N^2) inputs",
        },
        {
          parameter: "Limitations",
          bruteForce: "Doubles memory usage with an extra O(N) heap",
          optimized: "Unstable sort and less cache-friendly than Quicksort on large arrays",
        },
      ],
      preferableReason:
        "In-place Max-Heap Sort achieves guaranteed O(N log N) worst-case time in O(1) auxiliary space, which is why C++ `std::sort` (Introsort) falls back to Heap Sort when Quicksort recursion deepens.",
      tradeoffNote:
        "Heap Sort is NOT stable (equal elements can swap relative positions). If stability is required, Merge Sort or Timsort is preferred despite O(N) auxiliary memory.",
    },
    takeaways: {
      keyConcept:
        "Sorting in ascending order in-place requires a **Max-Heap** (not a Min-Heap) so each extracted maximum swaps directly into the growing sorted suffix at the end.",
      algorithmicPattern: "Two-Phase In-Place Heap Sort",
      commonMistakes: [
        "Passing `nums.size()` instead of `end` into `siftDownMax`, which corrupts the already sorted suffix.",
        "Trying to sort ascending in-place with a Min-Heap, which leaves the smallest element at index 0 and forces O(N) shifts to keep the prefix sorted.",
      ],
      edgeCases: [
        "Single-element array `[x]` (`end = 0`, extraction loop skipped).",
        "All duplicate elements `[5, 5, 5, 5]` and already-sorted or reverse-sorted arrays.",
      ],
      interviewTips: [
        "Explain clearly why Max-Heap -> ascending sort and Min-Heap -> descending sort.",
        "Contrast Heap Sort against Quicksort (O(N^2) worst case, O(log N) stack, better cache locality) and Merge Sort (O(N) space, stable).",
      ],
      relatedProblemIds: [
        "build-heap-from-a-given-array",
        "convert-min-heap-to-max-heap",
        "k-th-largest-element-in-an-array",
      ],
    },
  },
  {
    id: "k-th-largest-element-in-an-array",
    sequenceNumber: 329,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--theory-and-implementation",
    topicTitle: "Theory and Implementation",
    title: "K-th Largest element in an array",
    difficulty: "Pro",
    topicTags: ["Heaps", "Arrays"],
    patternTags: ["Top K Elements", "Priority Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/k-th-largest-element-in-an-array",
      leetcodeUrl:
        "https://leetcode.com/problems/kth-largest-element-in-an-array/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/k-th-largest-element-in-an-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an unsorted integer array `nums` and an integer `k` (`1 <= k <= nums.length`), return the `k`-th largest element in sorted descending order (counting duplicates, not the `k`-th distinct element).",
      inputFormat:
        "An integer array/vector `nums` and an integer `k`.",
      outputFormat:
        "Return an integer equal to the `k`-th largest value in `nums`.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-1000 <= nums[i] <= 1000",
        "1 <= k <= nums.length",
      ],
      examples: [
        {
          input: "nums = [1, 2, 3, 4, 5], k = 2",
          output: "4",
          explanation:
            "In descending order [5, 4, 3, 2, 1], the 2nd largest element is 4.",
        },
        {
          input: "nums = [-5, 4, 1, 2, -3], k = 5",
          output: "-5",
          explanation:
            "In descending order [4, 2, 1, -3, -5], the 5th largest (overall minimum) element is -5.",
        },
      ],
      starterSignatureNote:
        "C++: `int kthLargestElement(vector<int>& nums, int k)` | Java: `public int kthLargestElement(int[] nums, int k)`.",
    },
    bruteForce: {
      label: "Full Array Sort & Index Lookup",
      intuition: {
        thinking:
          "Sorting the entire array immediately places every order statistic at a known index.",
        coreIdea:
          "Copy `nums` (or sort in-place) in non-decreasing order and return `sorted[n - k]`.",
        whyItWorks:
          "In ascending order, the largest element sits at `n - 1`, the 2nd largest at `n - 2`, and generally the `k`-th largest at `n - k`.",
      },
      visual: {
        title: "Full Sort Lookup on [1, 2, 3, 4, 5], k = 2",
        caption: "After sorting ascending, index n - k = 5 - 2 = 3 holds the 2nd largest element (4).",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "2", highlight: "dim" },
            { index: "2", value: "3", highlight: "dim" },
            { index: "3", value: "4", highlight: "success" },
            { index: "4", value: "5", highlight: "accent" },
          ],
          pointers: [{ label: "n - k = 3", cellIndex: 3, color: "success" }],
        },
        components: [
          {
            label: "Sorted Array",
            desc: "Orders all N elements completely even though only the top k matter.",
          },
          {
            label: "Direct Offset (n - k)",
            desc: "Reads the k-th largest value in O(1) after sorting.",
          },
        ],
        walkthroughSteps: [
          "Sort a copy of nums into ascending order.",
          "Compute target index n - k = 5 - 2 = 3.",
          "Return sorted[3] = 4.",
        ],
      },
      algorithm: {
        steps: [
          "Copy `nums` into `sorted` (to avoid mutating caller input if unnecessary).",
          "Sort `sorted` in ascending order.",
          "Return `sorted[sorted.size() - k]`.",
        ],
        pseudocode: `function kthLargestElement(nums, k):
    sorted <- copy(nums)
    sort(sorted)
    return sorted[size(sorted) - k]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int kthLargestElement(vector<int>& nums, int k) {
        vector<int> sorted(nums);
        sort(sorted.begin(), sorted.end());
        return sorted[static_cast<size_t>(sorted.size()) - static_cast<size_t>(k)];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int kthLargestElement(int[] nums, int k) {
        int[] sorted = Arrays.copyOf(nums, nums.length);
        Arrays.sort(sorted);
        return sorted[sorted.length - k];
    }
}`,
        lineByLineNotes: [
          "Sorting a copy preserves the input array while taking O(N log N) time and O(N) space.",
          "Returns `sorted[n - k]` directly.",
        ],
        equivalenceNote:
          "Both C++ and Java sort a copy of the array and index `n - k`.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N) (or O(log N) if sorted in-place)",
        timeExplanation:
          "Comparison sorting takes O(N log N) work across all N elements.",
        spaceExplanation:
          "Cloning `nums` uses O(N) space (in-place `sort` still uses O(log N) recursion stack).",
      },
    },
    optimized: {
      label: "Fixed-Size Min-Heap of Size K",
      intuition: {
        thinking:
          "To find the `k`-th largest element, we only ever need to remember the `k` largest elements seen so far—any element smaller than the `k`-th largest can be discarded immediately.",
        coreIdea:
          "Maintain a Min-Heap `pq` of capacity `k`. For each `x` in `nums`, push `x` into `pq`; whenever `pq.size() > k`, pop the minimum element. After scanning all N elements, the top of `pq` is the smallest of the `k` largest elements, which is exact `k`-th largest.",
        whyItWorks:
          "Popping the smallest whenever size exceeds `k` guarantees `pq` always holds the `k` largest values encountered so far. At the end, the minimum among those `k` largest values is precisely the `k`-th largest element in the array.",
        bruteForceBottleneck:
          "Full sorting orders all `N - k` smaller elements unnecessarily and copies/stores all N elements.",
        eliminatedWork:
          "Maintains a heap of size at most `k`, reducing heap operations to O(log k) and memory to O(k).",
        techniqueUsed: "Size-K Min-Heap (Top-K Streaming Filter)",
        comparisonWithBruteForce:
          "Improves time from O(N log N) to O(N log k) and auxiliary space from O(N) to O(k).",
      },
      visual: {
        title: "Size-K Min-Heap on [-5, 4, 1, 2, -3], k = 5 (and [1, 2, 3, 4, 5], k = 2)",
        caption: "On [1, 2, 3, 4, 5] with k=2, heap keeps only the 2 largest [4, 5] -> top is 4.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Push 1, 2 (size == k=2)",
              statusNote: "Min-heap root = 1",
              cells: [
                { label: "top: 1", highlight: "accent" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Push 3 -> Pop 1",
              statusNote: "Size exceeded 2, evicted 1",
              cells: [
                { label: "top: 2", highlight: "accent" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Push 4 -> Pop 2; Push 5 -> Pop 3",
              statusNote: "Top of size-2 min-heap = 4",
              cells: [
                { label: "top: 4 (k-th)", highlight: "success" },
                { label: "5", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Min-Heap (size <= k)",
            desc: "Root is always the k-th largest among processed elements.",
          },
          {
            label: "Eviction Gate",
            desc: "Only pushes when x > pq.top() once size == k, skipping unnecessary heapify work.",
          },
        ],
        walkthroughSteps: [
          "Push first k=2 elements [1, 2]; min-heap top is 1.",
          "See 3 > 1: push 3, pop 1 -> heap has [2, 3].",
          "See 4 > 2: push 4, pop 2 -> [3, 4]; see 5 > 3: push 5, pop 3 -> [4, 5].",
          "Return pq.top() = 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty Min-Heap `pq`.",
          "Iterate through each `x` in `nums`:",
          "If `pq.size() < k`, push `x` into `pq`.",
          "Else if `x > pq.top()`, pop `pq.top()` and push `x`.",
          "Return `pq.top()`.",
        ],
        pseudocode: `function kthLargestElement(nums, k):
    pq <- empty MinHeap
    for x in nums:
        if size(pq) < k:
            pq.push(x)
        else if x > pq.top():
            pq.pop()
            pq.push(x)
    return pq.top()`,
      },
      code: {
        cpp: `#include <functional>
#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    int kthLargestElement(vector<int>& nums, int k) {
        priority_queue<int, vector<int>, greater<int>> minHeap;
        size_t limit = static_cast<size_t>(k);
        for (int x : nums) {
            if (minHeap.size() < limit) {
                minHeap.push(x);
            } else if (x > minHeap.top()) {
                minHeap.pop();
                minHeap.push(x);
            }
        }
        return minHeap.top();
    }
};`,
        java: `import java.util.*;

class Solution {
    public int kthLargestElement(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int x : nums) {
            if (minHeap.size() < k) {
                minHeap.offer(x);
            } else if (x > minHeap.peek()) {
                minHeap.poll();
                minHeap.offer(x);
            }
        }
        return minHeap.peek();
    }
}`,
        lineByLineNotes: [
          "Checking `x > minHeap.top()` before pushing avoids pushing elements already smaller than the current k-th largest.",
          "Does not mutate `nums` and uses only O(k) extra memory.",
        ],
        equivalenceNote:
          "Both C++ and Java maintain a size-k min-heap (`greater<int>` / `PriorityQueue`) and return its root.",
      },
      complexity: {
        time: "O(N log k)",
        space: "O(k)",
        timeExplanation:
          "Each of the N elements performs at most one O(log k) heap push/pop.",
        spaceExplanation:
          "The min-heap never holds more than `k` integers at once.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Sort full array and read index n - k",
          optimized: "Size-k min-heap keeping top k elements",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(N log k)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(k)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple one-liner using standard sort",
          optimized: "Works on streaming data, avoids mutating input, and excels when k << N",
        },
        {
          parameter: "Limitations",
          bruteForce: "Sorts all N elements even when k = 1 or k = 5",
          optimized: "When k ~ N, O(N log N) is similar to sorting (Quickselect gives O(N) average)",
        },
      ],
      preferableReason:
        "A size-k min-heap handles both static arrays and unbounded streams in O(N log k) time and O(k) space with guaranteed worst-case bounds.",
      tradeoffNote:
        "Randomized Quickselect (`nth_element` in C++) achieves O(N) average time and O(1) space, but can degrade to O(N^2) worst case on pathological pivots and requires mutating random-access arrays.",
    },
    takeaways: {
      keyConcept:
        "Use a **Min-Heap** of size `k` for the `k`-th **largest** element (and a Max-Heap of size `k` for the `k`-th smallest) so the root serves as the eviction threshold.",
      algorithmicPattern: "Size-K Min-Heap (Top-K Pattern)",
      commonMistakes: [
        "Using a Max-Heap instead of a Min-Heap, which forces storing all N elements (O(N) space) and popping k times.",
        "Deduplicating elements (e.g., putting into a Set), whereas k-th largest counts duplicate values.",
      ],
      edgeCases: [
        "`k = 1` (global maximum) and `k = nums.length` (global minimum).",
        "All negative numbers or all equal elements.",
      ],
      interviewTips: [
        "Discuss all three approaches in interviews: Sort O(N log N), Min-Heap O(N log k) for streaming/immutable input, and Quickselect O(N) average for in-memory arrays.",
        "Note that if `k > N / 2`, finding the `(N - k + 1)`-th smallest with a max-heap further bounds heap size to `N / 2`.",
      ],
      relatedProblemIds: [
        "kth-largest-element-in-a-stream-of-running-integers",
        "heap-sort",
        "sort-a-k-sorted-array",
      ],
    },
  },
  {
    id: "kth-largest-element-in-a-stream-of-running-integers",
    sequenceNumber: 330,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Kth largest element in a stream of running integers",
    difficulty: "Pro",
    topicTags: ["Heaps", "Binary Search Trees"],
    patternTags: ["Top K Elements", "Priority Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/kth-largest-element-in-a-stream-of-running-integers",
      leetcodeUrl:
        "https://leetcode.com/problems/kth-largest-element-in-a-stream/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/kth-largest-element-stream",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Design a class `KthLargest` that tracks the `k`-th largest integer (in sorted order, counting duplicates) in a growing stream of numbers. Implement `KthLargest(int k, int[] nums)` to initialize with `k` and the initial stream `nums`, and `int add(int val)` to append `val` to the stream and return the current `k`-th largest element.",
      inputFormat:
        "Constructor receives integer `k` and initial array `nums`; each `add(val)` receives an integer `val`.",
      outputFormat:
        "`add(int val)` returns an integer equal to the current `k`-th largest element in the stream.",
      constraints: [
        "1 <= Number of add calls <= 1000",
        "-10^4 <= val, nums[i] <= 10^4",
        "1 <= k <= 10^4",
        "k - 1 <= nums.length <= 10^3",
        "The stream contains at least k elements after any add(val) call.",
      ],
      examples: [
        {
          input: "KthLargest(3, [1, 2, 3, 4]), add(5), add(2), add(7)",
          output: "[null, 3, 3, 4]",
          explanation:
            "Stream [1,2,3,4,5] -> 3rd largest is 3; [1,2,2,3,4,5] -> 3; [1,2,2,3,4,5,7] -> 4.",
        },
        {
          input: "KthLargest(2, [5, 5, 5, 5]), add(2), add(6), add(60)",
          output: "[null, 5, 5, 6]",
          explanation:
            "Duplicates count individually: [5,5,5,5,2] -> 2nd largest is 5; [...,6] -> 5; [...,6,60] -> 6.",
        },
      ],
      starterSignatureNote:
        "C++: `class KthLargest { public: KthLargest(int k, vector<int>& nums); int add(int val); };` | Java: `class KthLargest` with identical public constructor and `add` method.",
    },
    bruteForce: {
      label: "Append and Re-Sort Full Stream History",
      intuition: {
        thinking:
          "If we keep every integer seen so far in a dynamic list, each `add(val)` can append `val`, sort the entire list, and return the `k`-th element from the end.",
        coreIdea:
          "Store `nums` in a vector/list `stream`. On `add(val)`, append `val`, sort `stream` in ascending order, and return `stream[stream.size() - k]`.",
        whyItWorks:
          "Re-sorting all elements guarantees `stream[n - k]` is always the exact `k`-th largest value seen so far.",
      },
      visual: {
        title: "Full Stream Re-Sorting on KthLargest(3, [1, 2, 3, 4])",
        caption: "Each add(val) appends and sorts the entire growing stream.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "add(5) -> sort",
              statusNote: "n=5, k=3 -> idx n-k=2 -> 3",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3 (k-th)", highlight: "success" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "accent" },
              ],
            },
            {
              stepTitle: "add(2) -> sort",
              statusNote: "n=6, k=3 -> idx n-k=3 -> 3",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "accent" },
                { label: "2", highlight: "dim" },
                { label: "3 (k-th)", highlight: "success" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
              ],
            },
            {
              stepTitle: "add(7) -> sort",
              statusNote: "n=7, k=3 -> idx n-k=4 -> 4",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "4 (k-th)", highlight: "success" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Unbounded Stream List",
            desc: "Stores all initial and added elements forever (O(N + M) memory).",
          },
          {
            label: "Full Sort per Query",
            desc: "Re-sorts the growing list on every add(val) call.",
          },
        ],
        walkthroughSteps: [
          "Initialize stream = [1, 2, 3, 4].",
          "add(5): sort [1,2,3,4,5], index 5-3=2 returns 3.",
          "add(2): sort [1,2,2,3,4,5], index 6-3=3 returns 3.",
          "add(7): sort [1,2,2,3,4,5,7], index 7-3=4 returns 4.",
        ],
      },
      algorithm: {
        steps: [
          "In `KthLargest(k, nums)`: save `this.k = k` and copy all elements of `nums` into `stream`.",
          "In `add(val)`: append `val` to the end of `stream`.",
          "Sort `stream` in non-decreasing order and return `stream[stream.size() - k]`.",
        ],
        pseudocode: `class KthLargest:
    k, stream <- k, copy(nums)
    add(val):
        stream.push(val)
        sort(stream)
        return stream[size(stream) - k]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class KthLargest {
private:
    int k;
    vector<int> stream;

public:
    KthLargest(int k, vector<int>& nums) : k(k), stream(nums) {}

    int add(int val) {
        stream.push_back(val);
        sort(stream.begin(), stream.end());
        return stream[stream.size() - static_cast<size_t>(k)];
    }
};`,
        java: `import java.util.*;

class KthLargest {
    private final int k;
    private final List<Integer> stream = new ArrayList<>();

    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) {
            stream.add(x);
        }
    }

    public int add(int val) {
        stream.add(val);
        Collections.sort(stream);
        return stream.get(stream.size() - k);
    }
}`,
        lineByLineNotes: [
          "Stores the entire stream history indefinitely and re-sorts on every `add`.",
          "Works cleanly on small call counts, but becomes slow when thousands of `add` calls arrive.",
        ],
        equivalenceNote:
          "Both C++ and Java store all elements and re-sort on every `add(val)`.",
      },
      complexity: {
        time: "O(M * S log S) total, where S = N + M",
        space: "O(N + M)",
        timeExplanation:
          "Each of the M `add` calls sorts up to N + M elements in O((N + M) log(N + M)).",
        spaceExplanation:
          "Retains every integer ever inserted into the stream.",
      },
    },
    optimized: {
      label: "Bounded Min-Heap of Size K",
      intuition: {
        thinking:
          "Because elements only enter the stream and are never deleted, any element smaller than the current `k`-th largest can NEVER become the `k`-th largest in the future—it can be discarded forever!",
        coreIdea:
          "Maintain a Min-Heap `minHeap` of maximum size `k`. In the constructor, feed all initial `nums` through `add` (pushing and popping whenever `size > k`). On `add(val)`, push `val` if `size < k` or `val > minHeap.top()` (popping the old top), then return `minHeap.top()`.",
        whyItWorks:
          "At all times after initialization and any `add` call (where stream size >= k), `minHeap` holds the exact `k` largest values in the stream so far, making its root `minHeap.top()` the `k`-th largest element in O(1) lookup.",
        bruteForceBottleneck:
          "Keeps all `N + M` historical values and re-sorts the entire stream on every single `add`.",
        eliminatedWork:
          "Discards all elements below the top `k` immediately and replaces O(S log S) sorts with a single O(log k) heap update.",
        techniqueUsed: "Size-K Min-Heap Streaming Top-K",
        comparisonWithBruteForce:
          "Reduces `add(val)` from O(S log S) to O(log k) and memory from O(N + M) down to O(k).",
      },
      visual: {
        title: "Size-3 Min-Heap Stream Trace on KthLargest(3, [1, 2, 3, 4])",
        caption: "Heap drops 1 initially; keeps [2,3,4], then [3,4,5] -> [3,4,5] -> [4,5,7].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init with [1, 2, 3, 4], k=3",
              statusNote: "Evict 1; keep top 3",
              cells: [
                { label: "top: 2", highlight: "accent" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "add(5) then add(2)",
              statusNote: "5 evicts 2; 2 <= top(3) ignored",
              cells: [
                { label: "top: 3", highlight: "success" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "accent" },
              ],
            },
            {
              stepTitle: "add(7)",
              statusNote: "7 > 3 -> evicts 3; returns top=4",
              cells: [
                { label: "top: 4", highlight: "success" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Bounded Min-Heap (cap=k)",
            desc: "Never stores more than k elements regardless of stream length.",
          },
          {
            label: "Threshold Filter",
            desc: "Any incoming value <= minHeap.top() when full is ignored in O(1) time.",
          },
        ],
        walkthroughSteps: [
          "Constructor inserts 1, 2, 3, 4 and evicts 1 -> minHeap = [2, 3, 4].",
          "add(5): 5 > 2 -> pop 2, push 5 -> [3, 4, 5], returns 3.",
          "add(2): size == 3 and 2 <= 3 -> ignored, returns 3.",
          "add(7): 7 > 3 -> pop 3, push 7 -> [4, 5, 7], returns 4.",
        ],
      },
      algorithm: {
        steps: [
          "Store `k` and initialize an empty Min-Heap `minHeap`.",
          "In `KthLargest(k, nums)`: iterate over `nums` and push via the same size-`k` retention helper.",
          "In `add(val)`: if `minHeap.size() < k`, push `val`; else if `val > minHeap.top()`, pop `minHeap` and push `val`.",
          "Return `minHeap.top()`.",
        ],
        pseudocode: `class KthLargest:
    k <- k
    minHeap <- empty MinHeap

    constructor(k, nums):
        for x in nums:
            pushBounded(x)

    pushBounded(val):
        if size(minHeap) < k:
            minHeap.push(val)
        else if val > minHeap.top():
            minHeap.pop()
            minHeap.push(val)

    add(val):
        pushBounded(val)
        return minHeap.top()`,
      },
      code: {
        cpp: `#include <functional>
#include <queue>
#include <vector>
using namespace std;

class KthLargest {
private:
    size_t k;
    priority_queue<int, vector<int>, greater<int>> minHeap;

    void pushBounded(int val) {
        if (minHeap.size() < k) {
            minHeap.push(val);
        } else if (val > minHeap.top()) {
            minHeap.pop();
            minHeap.push(val);
        }
    }

public:
    KthLargest(int k, vector<int>& nums) : k(static_cast<size_t>(k)) {
        for (int x : nums) {
            pushBounded(x);
        }
    }

    int add(int val) {
        pushBounded(val);
        return minHeap.top();
    }
};`,
        java: `import java.util.*;

class KthLargest {
    private final int k;
    private final PriorityQueue<Integer> minHeap = new PriorityQueue<>();

    private void pushBounded(int val) {
        if (minHeap.size() < k) {
            minHeap.offer(val);
        } else if (val > minHeap.peek()) {
            minHeap.poll();
            minHeap.offer(val);
        }
    }

    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) {
            pushBounded(x);
        }
    }

    public int add(int val) {
        pushBounded(val);
        return minHeap.peek();
    }
}`,
        lineByLineNotes: [
          "Extracting `pushBounded(int val)` avoids duplicating the size-k heap logic between constructor and `add`.",
          "Remember `k - 1 <= nums.length`, so `minHeap` may temporarily have `k - 1` elements after construction and reaches size `k` on the very first `add`.",
        ],
        equivalenceNote:
          "Both C++ and Java share the exact same `pushBounded` min-heap pattern.",
      },
      complexity: {
        time: "O(N log k) constructor, O(log k) per add()",
        space: "O(k)",
        timeExplanation:
          "Constructor pushes at most N items into a heap of size <= k, and each `add(val)` does at most one O(log k) pop and push.",
        spaceExplanation:
          "Only the top `k` elements are kept in memory regardless of stream length.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Store full stream and re-sort on every add()",
          optimized: "Fixed-capacity size-k min-heap",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(S log S) per add()",
          optimized: "O(N log k) init, O(log k) per add()",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + M)",
          optimized: "O(k)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial implementation",
          optimized: "Constant O(k) memory footprint and logarithmic query updates for infinite streams",
        },
        {
          parameter: "Limitations",
          bruteForce: "Unbounded memory growth and quadratic total time",
          optimized: "Cannot dynamically change k downward or handle element removals",
        },
      ],
      preferableReason:
        "A bounded size-k min-heap handles unbounded streams in O(k) space and O(log k) per arrival.",
      tradeoffNote:
        "Notice the constructor constraint `k - 1 <= nums.length`: you must NOT access `minHeap.top()` inside the constructor when `nums.length == k - 1`.",
    },
    takeaways: {
      keyConcept:
        "In an append-only stream, keeping only the `k` largest elements inside a Min-Heap discards irrelevant small elements forever and answers `add(val)` in O(log k).",
      algorithmicPattern: "Streaming Top-K with Size-K Min-Heap",
      commonMistakes: [
        "Assuming `nums.length >= k` in the constructor when `nums.length` can be `k - 1` (e.g. `k = 1, nums = []`).",
        "Using a Max-Heap, which cannot discard small elements from the bottom without losing track of the `k`-th largest.",
      ],
      edgeCases: [
        "Initial `nums` is empty with `k = 1` (`nums.length == k - 1`).",
        "Repeated duplicate values equal to the current `k`-th largest.",
      ],
      interviewTips: [
        "Explain why elements `< minHeap.top()` can be safely discarded in an append-only stream (ranks can only shift up, never down).",
        "If deletions from the stream were also required, mention switching to a balanced BST (order-statistic tree).",
      ],
      relatedProblemIds: [
        "k-th-largest-element-in-an-array",
        "sort-a-k-sorted-array",
        "merge-k-sorted-lists",
      ],
    },
  },
  {
    id: "sort-a-k-sorted-array",
    sequenceNumber: 331,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Sort a K-Sorted Array",
    difficulty: "Unspecified",
    topicTags: ["Heaps"],
    patternTags: [],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/sort-a-k-sorted-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` and a non-negative integer `k` such that every element in `arr` is at most `k` positions away from its target index in the sorted array, sort `arr` in non-decreasing order and return the sorted array.",
      inputFormat:
        "An integer array/vector `arr` of length N and an integer `k` (`0 <= k < arr.size()`).",
      outputFormat:
        "Return an integer array/vector sorted in non-decreasing order.",
      constraints: [
        "1 <= arr.size() <= 10^5",
        "0 <= k < arr.size()",
        "1 <= arr[i] <= 10^5",
      ],
      examples: [
        {
          input: "arr = [3, 1, 2, 5, 4, 7, 6], k = 2",
          output: "[1, 2, 3, 4, 5, 6, 7]",
          explanation:
            "Every element is within 2 indices of its sorted slot. Using a min-heap window of size k+1 = 3 extracts [1, 2, 3, 4, 5, 6, 7].",
        },
        {
          input: "arr = [4, 2, 3, 1, 6, 5], k = 3",
          output: "[1, 2, 3, 4, 5, 6]",
          explanation:
            "Each element is at most 3 positions away from its sorted position, e.g. 1 at index 3 moves to index 0.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> sortKSortedArray(vector<int>& arr, int k)` | Java: `public int[] sortKSortedArray(int[] arr, int k)`.",
    },
    bruteForce: {
      label: "General-Purpose Full Comparison Sort",
      intuition: {
        thinking:
          "A standard comparison sort guarantees the correct sorted output without needing to rely on the `k`-sorted displacement bound.",
        coreIdea:
          "Copy `arr` into `res` and sort `res` completely using the standard library `sort`.",
        whyItWorks:
          "General comparison sorting orders any permutation of elements in non-decreasing order.",
      },
      visual: {
        title: "General Sort Ignoring K-Bounded Displacement",
        caption: "Treats [3, 1, 2, 5, 4, 7, 6] as completely unsorted in O(N log N).",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "success" },
            { index: "1", value: "2", highlight: "success" },
            { index: "2", value: "3", highlight: "success" },
            { index: "3", value: "4", highlight: "success" },
            { index: "4", value: "5", highlight: "success" },
            { index: "5", value: "6", highlight: "success" },
            { index: "6", value: "7", highlight: "success" },
          ],
        },
        components: [
          {
            label: "Full Comparison Sort",
            desc: "Compares elements globally at O(N log N) cost without exploiting k.",
          },
          {
            label: "Missed Opportunity",
            desc: "When k << N (e.g., k=3, N=10^5), log N (~17) is much larger than log k (~2).",
          },
        ],
        walkthroughSteps: [
          "Copy arr = [3, 1, 2, 5, 4, 7, 6].",
          "Run standard O(N log N) sort -> [1, 2, 3, 4, 5, 6, 7].",
        ],
      },
      algorithm: {
        steps: [
          "Copy `arr` into `res`.",
          "Sort `res` in non-decreasing order.",
          "Return `res`.",
        ],
        pseudocode: `function sortKSortedArray(arr, k):
    res <- copy(arr)
    sort(res)
    return res`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> sortKSortedArray(vector<int>& arr, int k) {
        (void)k;
        vector<int> res(arr);
        sort(res.begin(), res.end());
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] sortKSortedArray(int[] arr, int k) {
        int[] res = Arrays.copyOf(arr, arr.length);
        Arrays.sort(res);
        return res;
    }
}`,
        lineByLineNotes: [
          "Explicitly ignores `k`, performing O(N log N) comparisons regardless of how nearly-sorted `arr` is.",
          "Preserves the caller's input array by sorting a copy.",
        ],
        equivalenceNote:
          "Both C++ and Java sort a cloned copy of `arr` in O(N log N) time.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N) for output copy (O(log N) sort stack)",
        timeExplanation:
          "Comparison sort does O(N log N) work because it does not leverage the `k`-sorted guarantee.",
        spaceExplanation:
          "Allocates the returned array of size N.",
      },
    },
    optimized: {
      label: "Sliding-Window Min-Heap of Size (k + 1)",
      intuition: {
        thinking:
          "If every element is at most `k` positions away from its final sorted index, then the smallest element overall (destined for index `0`) MUST lie within `arr[0..k]`!",
        coreIdea:
          "Push the first `min(k + 1, n)` elements into a Min-Heap `minHeap`. Repeatedly pop the minimum element into `res` and push the next element `arr[i]` (`i` from `k + 1` to `n - 1`). Finally, drain any remaining elements from `minHeap` into `res`.",
        whyItWorks:
          "By induction, once `res[0..t-1]` has been placed, the element destined for index `t` must originally sit at index `<= t + k`. Since all elements up to `t + k` have already been pushed into `minHeap` and `res[0..t-1]` have been removed, the minimum element currently in `minHeap` is guaranteed to be `sorted[t]`!",
        bruteForceBottleneck:
          "Full sorting pays O(log N) per element instead of exploiting the bounded displacement `k`.",
        eliminatedWork:
          "Restricts the active candidate pool at any time from N elements down to `k + 1` elements inside a Min-Heap.",
        techniqueUsed: "Sliding Window of Size (k + 1) with Min-Heap",
        comparisonWithBruteForce:
          "Improves time from O(N log N) to O(N log k) using only O(k) auxiliary heap space.",
      },
      visual: {
        title: "Size-(k+1) Min-Heap Window on [3, 1, 2, 5, 4, 7, 6], k = 2",
        caption: "Window of size 3 always contains the next smallest sorted element.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Push arr[0..2] = [3, 1, 2]",
              statusNote: "k+1 = 3 elements; top = 1",
              cells: [
                { label: "top: 1", highlight: "success" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pop 1 -> out[0]; Push arr[3]=5",
              statusNote: "Heap=[2, 3, 5]; top = 2",
              cells: [
                { label: "top: 2", highlight: "success" },
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pop 2 -> out[1]; Push arr[4]=4",
              statusNote: "Heap=[3, 4, 5]; top = 3",
              cells: [
                { label: "top: 3", highlight: "success" },
                { label: "4", highlight: "accent" },
                { label: "5", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Min-Heap Window (size <= k + 1)",
            desc: "Holds all candidates that could possibly belong at the next output position.",
          },
          {
            label: "Output Vector",
            desc: "Receives each popped minimum in guaranteed sorted non-decreasing order.",
          },
        ],
        walkthroughSteps: [
          "Push first k+1 = 3 elements [3, 1, 2] into minHeap.",
          "For i = 3..6: pop min (1, 2, 3, 4) into result and push arr[i] (5, 4, 7, 6).",
          "Drain remaining elements from minHeap (5, 6, 7) to finish [1, 2, 3, 4, 5, 6, 7].",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = arr.length` and `window = min(n, k + 1)`.",
          "Push `arr[0 .. window - 1]` into a Min-Heap `minHeap`.",
          "For `i` from `window` to `n - 1`: pop `minHeap.top()` into `res`, then push `arr[i]`.",
          "Drain the remaining elements from `minHeap` into `res` and return `res`.",
        ],
        pseudocode: `function sortKSortedArray(arr, k):
    n <- size(arr)
    minHeap <- empty MinHeap
    window <- min(n, k + 1)
    for i from 0 to window - 1:
        minHeap.push(arr[i])
    res <- []
    for i from window to n - 1:
        res.push(minHeap.pop())
        minHeap.push(arr[i])
    while not minHeap.empty():
        res.push(minHeap.pop())
    return res`,
      },
      code: {
        cpp: `#include <algorithm>
#include <functional>
#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> sortKSortedArray(vector<int>& arr, int k) {
        int n = static_cast<int>(arr.size());
        priority_queue<int, vector<int>, greater<int>> minHeap;
        int window = min(n, k + 1);
        for (int i = 0; i < window; ++i) {
            minHeap.push(arr[i]);
        }

        vector<int> res;
        res.reserve(n);
        for (int i = window; i < n; ++i) {
            res.push_back(minHeap.top());
            minHeap.pop();
            minHeap.push(arr[i]);
        }

        while (!minHeap.empty()) {
            res.push_back(minHeap.top());
            minHeap.pop();
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] sortKSortedArray(int[] arr, int k) {
        int n = arr.length;
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        int window = Math.min(n, k + 1);
        for (int i = 0; i < window; i++) {
            minHeap.offer(arr[i]);
        }

        int[] res = new int[n];
        int idx = 0;
        for (int i = window; i < n; i++) {
            res[idx++] = minHeap.poll();
            minHeap.offer(arr[i]);
        }

        while (!minHeap.isEmpty()) {
            res[idx++] = minHeap.poll();
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Using `min(n, k + 1)` cleanly guards against `k == n - 1` or `k == 0`.",
          "In `k == 0`, `window = 1` so each element is immediately popped right after being pushed, preserving sorted order in O(N) time.",
        ],
        equivalenceNote:
          "Both C++ and Java slide a size-(k + 1) min-heap across `arr` to produce the sorted array.",
      },
      complexity: {
        time: "O(N log k)",
        space: "O(k) auxiliary (O(N) for returned array)",
        timeExplanation:
          "Each element enters and leaves a min-heap of size at most `k + 1` once, costing O(log(k + 1)) per element (O(N) when `k == 0`).",
        spaceExplanation:
          "The priority queue holds at most `k + 1` integers at any time.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "General comparison sort over full array",
          optimized: "Sliding min-heap of size k + 1",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(N log k)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N) output copy",
          optimized: "O(k) heap + O(N) output",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not depend on the k-sorted precondition",
          optimized: "Exploits k-sorted locality for near-linear runtime when k is small",
        },
        {
          parameter: "Limitations",
          bruteForce: "Ignores bounded displacement",
          optimized: "Assumes the input strictly satisfies the k-sorted invariant",
        },
      ],
      preferableReason:
        "The size-(k + 1) min-heap directly turns the `k`-sorted guarantee into an O(N log k) algorithm that runs much faster than O(N log N) whenever `k << N`.",
      tradeoffNote:
        "Insertion sort also runs in O(N * k) on k-sorted arrays with O(1) space, which beats O(N log k) for tiny `k` (e.g., `k <= 8`) but loses when `k` is moderate (e.g., `k = 500`).",
    },
    takeaways: {
      keyConcept:
        "Because every element is within `k` positions of its sorted rank, the next smallest element is always among the next `k + 1` unseen items—tracked cleanly by a Min-Heap of size `k + 1`.",
      algorithmicPattern: "Bounded-Window Min-Heap Sort",
      commonMistakes: [
        "Initializing the heap with `k` elements instead of `k + 1` (if the minimum element starts at index `k`, it would miss index `0`!).",
        "Not clamping `window = min(n, k + 1)`, causing out-of-bounds reads when `k = n - 1`.",
      ],
      edgeCases: [
        "`k = 0` (already sorted array).",
        "`k = n - 1` (window covers entire array).",
        "Single-element array `arr = [x], k = 0`.",
      ],
      interviewTips: [
        "Prove why `k + 1` (not `k`) is the minimum required window size using a concrete example like `[2, 3, 1], k = 2`.",
        "Compare O(N log k) heap sort against O(N * k) insertion sort to show asymptotic awareness across different regimes of `k`.",
      ],
      relatedProblemIds: [
        "k-th-largest-element-in-an-array",
        "kth-largest-element-in-a-stream-of-running-integers",
        "merge-k-sorted-lists",
      ],
    },
  },
  {
    id: "merge-k-sorted-lists",
    sequenceNumber: 332,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Merge K sorted Lists",
    difficulty: "Pro",
    topicTags: ["Heaps", "Linked List"],
    patternTags: ["K-way Merge", "Priority Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/merge-k-sorted-lists",
      leetcodeUrl: "https://leetcode.com/problems/merge-k-sorted-lists/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/merge-k-sorted-linked-lists",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array/list `heads` containing the heads of `k` individually sorted singly linked lists (in non-decreasing order), merge all `k` lists into a single sorted singly linked list and return its head.",
      inputFormat:
        "In C++, `vector<ListNode*>& head`; in Java, `List<ListNode> heads` (`ListNode` stores `int val` and `ListNode next`).",
      outputFormat:
        "Return the head `ListNode` of the merged sorted linked list (or `nullptr`/`null` if all lists are empty).",
      constraints: [
        "2 <= k <= 100",
        "1 <= number of nodes in each list <= 100",
        "-1000 <= node.val <= 1000",
        "Each input linked list is sorted in non-decreasing order.",
      ],
      examples: [
        {
          input: "heads = [[1, 2, 3, 4], [-4, -3], [-5, -3, 1, 2, 3, 4]]",
          output: "[-5, -4, -3, -3, 1, 1, 2, 2, 3, 3, 4, 4]",
          explanation:
            "All 12 nodes across the 3 sorted lists are merged in non-decreasing order.",
        },
        {
          input: "heads = [[-5, -4, -1], [10, 11, 12]]",
          output: "[-5, -4, -1, 10, 11, 12]",
          explanation:
            "All elements of list 1 precede list 2.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* mergeKSortedLists(vector<ListNode*>& head)` (`ListNode` uses `int val`) | Java: `public ListNode mergeKSortedLists(List<ListNode> heads)` (`ListNode` uses `int val`).",
    },
    bruteForce: {
      label: "Collect All Node Values, Sort, and Rebuild List",
      intuition: {
        thinking:
          "If we ignore the fact that each of the `k` lists is already sorted, we can dump every node value into an array, sort the array, and construct a fresh sorted linked list.",
        coreIdea:
          "Traverse all `k` linked lists, pushing every `node->val` into a vector/list `vals`. Sort `vals` in ascending order, then build a new singly linked list via a dummy head.",
        whyItWorks:
          "Sorting the multiset of all N node values produces the exact global ascending order regardless of how the lists were partitioned.",
      },
      visual: {
        title: "Collect-and-Sort Baseline on 3 Lists",
        caption: "Flattens all N nodes into a single array, sorts O(N log N), and rebuilds.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "1. Collect all values",
              statusNote: "Ignores existing per-list order",
              cells: [
                { label: "1,2,3,4", highlight: "dim" },
                { label: "-4,-3", highlight: "dim" },
                { label: "-5,-3,1,2,3,4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "2. Sort N values",
              statusNote: "O(N log N)",
              cells: [
                { label: "-5", highlight: "accent" },
                { label: "-4", highlight: "accent" },
                { label: "-3,-3", highlight: "dim" },
                { label: "1,1,2,2,3,3,4,4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "3. Allocate new ListNodes",
              statusNote: "O(N) extra space",
              cells: [
                { label: "-5 -> -4 -> ... -> 4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Flattened Array (vals)",
            desc: "Stores all N node values across all k lists.",
          },
          {
            label: "Dummy-Head Builder",
            desc: "Allocates N fresh ListNode objects in sorted order.",
          },
        ],
        walkthroughSteps: [
          "Iterate through each list in heads and push all values into vals.",
          "Sort vals in ascending order.",
          "Create new ListNode chain from sorted vals and return dummy.next.",
        ],
      },
      algorithm: {
        steps: [
          "Create an empty array `vals`.",
          "For each list head in `heads`, walk `cur` until null and append `cur->val` to `vals`.",
          "Sort `vals` in ascending order.",
          "Build a new linked list from `vals` using a `dummy` node and return `dummy.next`.",
        ],
        pseudocode: `function mergeKSortedLists(heads):
    vals <- []
    for h in heads:
        cur <- h
        while cur != null:
            vals.push(cur.val)
            cur <- cur.next
    sort(vals)
    dummy <- new ListNode(0)
    tail <- dummy
    for v in vals:
        tail.next <- new ListNode(v)
        tail <- tail.next
    return dummy.next`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_LISTNODE_DEFINED
#define DSA_LISTNODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    ListNode* mergeKSortedLists(vector<ListNode*>& head) {
        vector<int> vals;
        for (ListNode* h : head) {
            ListNode* cur = h;
            while (cur != nullptr) {
                vals.push_back(cur->val);
                cur = cur->next;
            }
        }
        sort(vals.begin(), vals.end());
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int v : vals) {
            tail->next = new ListNode(v);
            tail = tail->next;
        }
        return dummy.next;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for singly Linked List
 * class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() { val = 0; next = null; }
 *     ListNode(int data1) { val = data1; next = null; }
 *     ListNode(int data1, ListNode next1) { val = data1; next = next1; }
 * }
 */

class Solution {
    public ListNode mergeKSortedLists(List<ListNode> heads) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode h : heads) {
            ListNode cur = h;
            while (cur != null) {
                vals.add(cur.val);
                cur = cur.next;
            }
        }
        Collections.sort(vals);
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Collects all N values and ignores the fact that each individual list is already sorted.",
          "Allocates N new `ListNode` objects plus an O(N) value array.",
        ],
        equivalenceNote:
          "Both C++ and Java gather all values, sort them, and construct a new linked list.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Collecting takes O(N), sorting all N values takes O(N log N), and rebuilding takes O(N).",
        spaceExplanation:
          "Stores all N values in `vals` and allocates N new list nodes.",
      },
    },
    optimized: {
      label: "K-Way Merge with Min-Heap of Active List Heads",
      intuition: {
        thinking:
          "Because each of the `k` lists is already sorted, the global smallest unmerged node must always be the front node of one of those `k` lists!",
        coreIdea:
          "Insert every non-null head from `heads` into a Min-Heap ordered by `node->val`. Repeatedly pop the smallest node `smallest`, stitch it onto `tail->next`, and if `smallest->next != nullptr`, push `smallest->next` into the Min-Heap. Set `tail->next = nullptr` at the end.",
        whyItWorks:
          "At every step, the Min-Heap contains at most one active frontier node per list (`<= k` nodes total). Popping the minimum frontier node and advancing that list's pointer maintains the exact global sorted order while reusing the existing `ListNode` links.",
        bruteForceBottleneck:
          "Sorting all N values discards the pre-sorted structure and allocates O(N) extra memory.",
        eliminatedWork:
          "Compares only among the `k` frontier heads per node (O(log k) instead of O(log N)) and relinks nodes in-place without creating new `ListNode`s.",
        techniqueUsed: "K-Way Merge via Size-K Min-Heap",
        comparisonWithBruteForce:
          "Improves time from O(N log N) to O(N log k) and auxiliary space from O(N) down to O(k).",
      },
      visual: {
        title: "K-Way Min-Heap Merge on [[1,2,3,4], [-4,-3], [-5,-3,1,2,3,4]]",
        caption: "Heap holds at most 1 frontier node per list (size <= 3), always popping the smallest.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init Min-Heap with 3 heads",
              statusNote: "Frontier: [-5, -4, 1]",
              cells: [
                { label: "top: -5 (L3)", highlight: "success" },
                { label: "-4 (L2)", highlight: "accent" },
                { label: "1 (L1)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pop -5 -> Push L3.next (-3)",
              statusNote: "Out: [-5]; Frontier: [-4, -3, 1]",
              cells: [
                { label: "top: -4 (L2)", highlight: "success" },
                { label: "-3 (L3)", highlight: "accent" },
                { label: "1 (L1)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pop -4 -> Push L2.next (-3)",
              statusNote: "Out: [-5, -4]; Frontier: [-3, -3, 1]",
              cells: [
                { label: "top: -3 (L2)", highlight: "success" },
                { label: "-3 (L3)", highlight: "accent" },
                { label: "1 (L1)", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Frontier Min-Heap (size <= k)",
            desc: "Orders active ListNode pointers by their integer `val`.",
          },
          {
            label: "In-Place Tail Relinking",
            desc: "Appends each popped ListNode directly to `tail->next` without allocating nodes.",
          },
        ],
        walkthroughSteps: [
          "Push non-null list heads 1 (L1), -4 (L2), -5 (L3) into minHeap.",
          "Pop -5 (L3), attach to tail, and push L3.next (-3).",
          "Pop -4 (L2), attach to tail, and push L2.next (-3); repeat until heap is empty.",
          "Set tail.next = null and return dummy.next.",
        ],
      },
      algorithm: {
        steps: [
          "Define a Min-Heap comparator ordering `ListNode` pointers by `a->val < b->val` (in C++ `priority_queue` comparator, `return a->val > b->val` creates a min-heap).",
          "Push every non-null `h` from `heads` into `minHeap`.",
          "Create `dummy(0)` and `tail = &dummy`.",
          "While `!minHeap.empty()`: pop `node`, set `tail->next = node`, advance `tail = node`, and if `node->next != nullptr`, push `node->next`.",
          "Set `tail->next = nullptr` and return `dummy.next`.",
        ],
        pseudocode: `function mergeKSortedLists(heads):
    minHeap <- empty MinHeap ordered by node.val
    for h in heads:
        if h != null: minHeap.push(h)
    dummy <- new ListNode(0)
    tail <- dummy
    while not minHeap.empty():
        node <- minHeap.pop()
        tail.next <- node
        tail <- node
        if node.next != null:
            minHeap.push(node.next)
    tail.next <- null
    return dummy.next`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

#ifndef DSA_LISTNODE_DEFINED
#define DSA_LISTNODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
private:
    struct CompareNode {
        bool operator()(const ListNode* a, const ListNode* b) const {
            return a->val > b->val;
        }
    };

public:
    ListNode* mergeKSortedLists(vector<ListNode*>& head) {
        priority_queue<ListNode*, vector<ListNode*>, CompareNode> minHeap;
        for (ListNode* h : head) {
            if (h != nullptr) {
                minHeap.push(h);
            }
        }

        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (!minHeap.empty()) {
            ListNode* node = minHeap.top();
            minHeap.pop();
            tail->next = node;
            tail = tail->next;
            if (node->next != nullptr) {
                minHeap.push(node->next);
            }
        }
        tail->next = nullptr;
        return dummy.next;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for singly Linked List
 * class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() { val = 0; next = null; }
 *     ListNode(int data1) { val = data1; next = null; }
 *     ListNode(int data1, ListNode next1) { val = data1; next = next1; }
 * }
 */

class Solution {
    public ListNode mergeKSortedLists(List<ListNode> heads) {
        if (heads == null || heads.isEmpty()) return null;
        PriorityQueue<ListNode> minHeap = new PriorityQueue<>(
            Comparator.comparingInt(node -> node.val)
        );
        for (ListNode h : heads) {
            if (h != null) {
                minHeap.offer(h);
            }
        }

        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        while (!minHeap.isEmpty()) {
            ListNode node = minHeap.poll();
            tail.next = node;
            tail = tail.next;
            if (node.next != null) {
                minHeap.offer(node.next);
            }
        }
        tail.next = null;
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "C++ `priority_queue` is a max-heap by default, so `CompareNode` returns `a->val > b->val` to keep the smallest `val` on top.",
          "Using `Comparator.comparingInt(node -> node.val)` in Java avoids integer subtraction overflow (`a.val - b.val`).",
        ],
        equivalenceNote:
          "Both C++ and Java reuse input `ListNode` objects in-place via a size-k frontier Min-Heap.",
      },
      complexity: {
        time: "O(N log k)",
        space: "O(k)",
        timeExplanation:
          "Each of the N total nodes across all k lists is pushed into and popped from a min-heap of size <= k once, taking O(log k) per node.",
        spaceExplanation:
          "Only the min-heap of up to `k` frontier node pointers is allocated; nodes are relinked in-place.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Collect all values, sort O(N log N), and allocate new nodes",
          optimized: "K-way merge using a Min-Heap of at most k active heads",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(N log k)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(k)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not require custom node comparators",
          optimized: "Optimal O(N log k) runtime and O(k) auxiliary memory with zero node allocation",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails to exploit pre-sorted lists and duplicates all nodes in memory",
          optimized: "Mutates the `next` pointers of the input lists in-place",
        },
      ],
      preferableReason:
        "K-way merge via a Min-Heap of size `k` achieves optimal O(N log k) time and O(k) auxiliary space by maintaining only one frontier pointer per list.",
      tradeoffNote:
        "Divide-and-conquer pairwise merging (like Merge Sort on the `k` lists) also achieves O(N log k) time and O(1) iterative space (or O(log k) recursive space) without a heap, though the Min-Heap generalizes directly to external disk/stream K-way merges.",
    },
    takeaways: {
      keyConcept:
        "In a K-way merge of sorted sequences, a Min-Heap of size `k` tracks only the active head of each sequence, selecting the next global minimum in O(log k).",
      algorithmicPattern: "K-Way Merge (Min-Heap Frontier)",
      commonMistakes: [
        "Pushing `nullptr`/`null` list heads into the priority queue (must guard `if (h != nullptr)`).",
        "Reversing the C++ `priority_queue` comparator direction (`<` yields a max-heap, whereas `>` yields a min-heap).",
      ],
      edgeCases: [
        "`heads` is empty or contains only `null` lists -> return `null`.",
        "Lists of vastly unequal lengths or containing negative/duplicate values.",
      ],
      interviewTips: [
        "Use `Comparator.comparingInt` (or `Integer.compare`) in Java rather than `a.val - b.val` to eliminate subtraction overflow risks.",
        "Also mention the divide-and-conquer pairwise merge alternative (`O(N log k)` time, `O(1)` iterative space).",
      ],
      relatedProblemIds: [
        "sort-a-k-sorted-array",
        "kth-largest-element-in-a-stream-of-running-integers",
        "k-th-largest-element-in-an-array",
      ],
    },
  },
  {
    id: "replace-elements-by-their-rank",
    sequenceNumber: 333,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Replace Elements by Their Rank",
    difficulty: "Core",
    topicTags: ["Heaps", "Sorting"],
    patternTags: ["Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/replace-elements-by-their-rank",
      leetcodeUrl: "https://leetcode.com/problems/rank-transform-of-an-array/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/replace-elements-by-their-rank",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array/list `arr` of N integers, replace every element with its 1-based rank in the array, preserving the original element order. Rank is defined by position in the sorted list of unique values: smaller values get smaller ranks, and duplicate values share the same rank.",
      inputFormat:
        "In C++, `vector<int>& arr`; in Java, `List<Integer> arr`.",
      outputFormat:
        "Return a vector/list of integers of length N where index `i` holds the 1-based rank of `arr[i]`.",
      constraints: [
        "1 <= N <= 10^5",
        "-10^9 <= arr[i] <= 10^9",
      ],
      examples: [
        {
          input: "arr = [20, 15, 26, 2, 98, 6]",
          output: "[4, 3, 5, 1, 6, 2]",
          explanation:
            "Sorted unique values are [2, 6, 15, 20, 26, 98] -> ranks 1..6, mapped back to original positions.",
        },
        {
          input: "arr = [1, 5, 8, 15, 8, 25, 9]",
          output: "[1, 2, 3, 5, 3, 6, 4]",
          explanation:
            "Sorted unique values are [1, 5, 8, 9, 15, 25]. Both occurrences of 8 receive rank 3.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> replaceWithRank(vector<int>& arr)` | Java: `public List<Integer> replaceWithRank(List<Integer> arr)`.",
    },
    bruteForce: {
      label: "Per-Element Distinct Smaller Count",
      intuition: {
        thinking:
          "The 1-based rank of `arr[i]` is literally `1 + (number of distinct elements strictly smaller than arr[i])`.",
        coreIdea:
          "For each index `i`, scan every index `j` in `arr`; whenever `arr[j] < arr[i]`, insert `arr[j]` into a hash set `smaller`. Set `ans[i] = smaller.size() + 1`.",
        whyItWorks:
          "Inserting strictly smaller values into a set automatically deduplicates duplicates, so `smaller.size()` equals the exact 0-based index of `arr[i]` in the sorted unique array.",
      },
      visual: {
        title: "Distinct Smaller-Element Counting on [1, 5, 8, 15, 8, 25, 9]",
        caption: "For arr[2]=8, smaller distinct set is {1, 5} (size 2) -> rank = 2 + 1 = 3.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1 (<8)", highlight: "success" },
            { index: "1", value: "5 (<8)", highlight: "success" },
            { index: "2", value: "8 (target)", highlight: "accent" },
            { index: "3", value: "15", highlight: "dim" },
            { index: "4", value: "8", highlight: "dim" },
            { index: "5", value: "25", highlight: "dim" },
            { index: "6", value: "9", highlight: "dim" },
          ],
          pointers: [{ label: "i=2 (rank 3)", cellIndex: 2, color: "accent" }],
        },
        components: [
          {
            label: "Per-Element HashSet",
            desc: "Collects distinct values strictly smaller than arr[i] during an inner O(N) scan.",
          },
          {
            label: "Quadratic Cost",
            desc: "Repeats an O(N) scan and set insertion for every one of the N indices.",
          },
        ],
        walkthroughSteps: [
          "For i=0 (val 1): 0 smaller elements -> rank 1.",
          "For i=1 (val 5): smaller set {1} -> rank 2.",
          "For i=2 and i=4 (val 8): smaller set {1, 5} -> rank 3.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans` of size N.",
          "For `i` from `0` to `N - 1`: create an empty hash set `smaller`.",
          "For `j` from `0` to `N - 1`: if `arr[j] < arr[i]`, insert `arr[j]` into `smaller`.",
          "Set `ans[i] = smaller.size() + 1`, then return `ans`.",
        ],
        pseudocode: `function replaceWithRank(arr):
    n <- size(arr)
    ans <- array of size n
    for i from 0 to n - 1:
        smaller <- empty HashSet
        for j from 0 to n - 1:
            if arr[j] < arr[i]:
                smaller.insert(arr[j])
        ans[i] <- size(smaller) + 1
    return ans`,
      },
      code: {
        cpp: `#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> replaceWithRank(vector<int>& arr) {
        size_t n = arr.size();
        vector<int> ans(n);
        for (size_t i = 0; i < n; ++i) {
            unordered_set<int> smaller;
            for (size_t j = 0; j < n; ++j) {
                if (arr[j] < arr[i]) {
                    smaller.insert(arr[j]);
                }
            }
            ans[i] = static_cast<int>(smaller.size()) + 1;
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> replaceWithRank(List<Integer> arr) {
        int n = arr.size();
        List<Integer> ans = new ArrayList<>(Collections.nCopies(n, 0));
        for (int i = 0; i < n; i++) {
            Set<Integer> smaller = new HashSet<>();
            int target = arr.get(i);
            for (int j = 0; j < n; j++) {
                if (arr.get(j) < target) {
                    smaller.add(arr.get(j));
                }
            }
            ans.set(i, smaller.size() + 1);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Uses direct `<` comparison, avoiding overflow when values span `[-10^9, 10^9]`.",
          "Repeats O(N) scanning for each index, giving O(N^2) worst-case runtime.",
        ],
        equivalenceNote:
          "Both C++ and Java count distinct strictly smaller values per element using a hash set.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Nested loops execute N^2 comparisons and up to O(N^2) hash set insertions.",
        spaceExplanation:
          "The temporary `smaller` hash set can hold up to N - 1 distinct elements.",
      },
    },
    optimized: {
      label: "Min-Heap of (Value, Original Index) Pairs",
      intuition: {
        thinking:
          "If we extract `(arr[i], i)` pairs in ascending value order using a Min-Heap, consecutive equal values appear side-by-side so we can assign ranks sequentially and write directly to `ans[i]` without needing a separate hash map!",
        coreIdea:
          "Push all `(arr[i], i)` pairs into a Min-Heap ordered by value (O(N) heapify). Track `rank = 0` and `hasPrev = false`. As we pop `(val, idx)` from the Min-Heap, if `!hasPrev || val != prevVal`, increment `rank` and update `prevVal = val`; then write `ans[idx] = rank`.",
        whyItWorks:
          "Popping from the Min-Heap visits elements in non-decreasing order. Tracking `prevVal` guarantees duplicate values receive the exact same `rank`, and storing `idx` places each rank back into its original array position in O(1).",
        bruteForceBottleneck:
          "Recomputes the count of smaller elements from scratch for every element in O(N^2).",
        eliminatedWork:
          "Processes all elements in a single ascending heap extraction pass, eliminating repeated pairwise comparisons.",
        techniqueUsed: "Value-Index Min-Heap Rank Assignment",
        comparisonWithBruteForce:
          "Reduces time from O(N^2) to O(N log N) while keeping O(N) auxiliary space.",
      },
      visual: {
        title: "Min-Heap (val, idx) Rank Assignment on [20, 15, 26, 2, 98, 6]",
        caption: "Pops in ascending order (2,3) -> (6,5) -> (15,1) -> (20,0) -> (26,2) -> (98,4).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "1. Build Min-Heap of (val, idx)",
              statusNote: "Root is smallest value (2, idx=3)",
              cells: [
                { label: "(2, idx 3)", highlight: "success" },
                { label: "(6, idx 5)", highlight: "dim" },
                { label: "(15, idx 1)", highlight: "dim" },
                { label: "(20, idx 0)", highlight: "dim" },
                { label: "(26, idx 2)", highlight: "dim" },
                { label: "(98, idx 4)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "2. Pop & assign rank to ans[idx]",
              statusNote: "rank increments only when val != prevVal",
              cells: [
                { label: "ans[3]=1", highlight: "success" },
                { label: "ans[5]=2", highlight: "success" },
                { label: "ans[1]=3", highlight: "success" },
                { label: "ans[0]=4", highlight: "accent" },
                { label: "ans[2]=5", highlight: "accent" },
                { label: "ans[4]=6", highlight: "accent" },
              ],
            },
            {
              stepTitle: "3. Final output in original order",
              statusNote: "Ranks for [20, 15, 26, 2, 98, 6]",
              cells: [
                { label: "4", highlight: "accent" },
                { label: "3", highlight: "accent" },
                { label: "5", highlight: "accent" },
                { label: "1", highlight: "success" },
                { label: "6", highlight: "accent" },
                { label: "2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "(val, idx) Min-Heap",
            desc: "Builds in O(N) and yields pairs in ascending order of val.",
          },
          {
            label: "Duplicate Guard (hasPrev)",
            desc: "Avoids sentinel collisions when values can be negative (up to -10^9).",
          },
        ],
        walkthroughSteps: [
          "Construct pairs [(20,0), (15,1), (26,2), (2,3), (98,4), (6,5)] inside a Min-Heap.",
          "Pop (2, 3): hasPrev is false -> rank = 1, ans[3] = 1.",
          "Pop (6, 5): 6 != 2 -> rank = 2, ans[5] = 2; continue through (98, 4) -> rank = 6.",
          "Return ans = [4, 3, 5, 1, 6, 2].",
        ],
      },
      algorithm: {
        steps: [
          "Build a Min-Heap `pq` of `(arr[i], i)` pairs for all `0 <= i < N` (in O(N) via bottom-up heap construction).",
          "Initialize `ans` of length N, `rank = 0`, `hasPrev = false`, `prevVal = 0`.",
          "While `!pq.empty()`: pop `(val, idx)`; if `!hasPrev || val != prevVal`, increment `rank`, set `prevVal = val`, `hasPrev = true`; set `ans[idx] = rank`.",
          "Return `ans`.",
        ],
        pseudocode: `function replaceWithRank(arr):
    n <- size(arr)
    pq <- minHeap of (arr[i], i) for i in 0..n-1
    ans <- array of size n
    rank <- 0
    hasPrev <- false
    prevVal <- 0
    while not pq.empty():
        (val, idx) <- pq.pop()
        if not hasPrev or val != prevVal:
            rank <- rank + 1
            prevVal <- val
            hasPrev <- true
        ans[idx] <- rank
    return ans`,
      },
      code: {
        cpp: `#include <functional>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> replaceWithRank(vector<int>& arr) {
        size_t n = arr.size();
        vector<pair<int, int>> items;
        items.reserve(n);
        for (size_t i = 0; i < n; ++i) {
            items.emplace_back(arr[i], static_cast<int>(i));
        }
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq(
            greater<pair<int, int>>(), std::move(items)
        );

        vector<int> ans(n);
        int rank = 0;
        bool hasPrev = false;
        int prevVal = 0;
        while (!pq.empty()) {
            auto [val, idx] = pq.top();
            pq.pop();
            if (!hasPrev || val != prevVal) {
                ++rank;
                prevVal = val;
                hasPrev = true;
            }
            ans[static_cast<size_t>(idx)] = rank;
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> replaceWithRank(List<Integer> arr) {
        int n = arr.size();
        PriorityQueue<int[]> pq = new PriorityQueue<>(
            (a, b) -> Integer.compare(a[0], b[0])
        );
        for (int i = 0; i < n; i++) {
            pq.offer(new int[]{arr.get(i), i});
        }

        List<Integer> ans = new ArrayList<>(Collections.nCopies(n, 0));
        int rank = 0;
        boolean hasPrev = false;
        int prevVal = 0;
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            int val = top[0];
            int idx = top[1];
            if (!hasPrev || val != prevVal) {
                rank++;
                prevVal = val;
                hasPrev = true;
            }
            ans.set(idx, rank);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "In Java, `Integer.compare(a[0], b[0])` prevents integer overflow for values near `+-10^9` (never use `a[0] - b[0]`).",
          "Using `hasPrev` avoids hardcoding an arbitrary sentinel like `prevVal = -1` that could collide with real negative input values.",
        ],
        equivalenceNote:
          "Both C++ and Java sort `(value, index)` pairs via a Min-Heap and map duplicate values to the same 1-based rank.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Heap construction takes O(N) (or O(N log N) pushes) and popping all N elements takes O(N log N).",
        spaceExplanation:
          "Stores N `(val, idx)` pairs in the priority queue plus the N-element output array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Per-element hash set counting distinct smaller values",
          optimized: "Min-Heap of (value, index) pairs with sequential rank assignment",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Needs no sorting or pair wrappers",
          optimized: "Handles N = 10^5 effortlessly without needing a separate hash map",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out for N > 10^4",
          optimized: "Requires O(N) auxiliary storage for pairs",
        },
      ],
      preferableReason:
        "Ordering `(value, index)` pairs via a Min-Heap (or sorting `(value, index)` pairs directly) runs in O(N log N) and handles duplicates cleanly in one pass.",
      tradeoffNote:
        "Sorting a vector of `(value, index)` pairs directly with `std::sort` / `Arrays.sort` has the same O(N log N) complexity and often slightly lower constant factors than a PriorityQueue due to cache locality.",
    },
    takeaways: {
      keyConcept:
        "Pairing each element with its original index lets you order values while writing 1-based ranks directly back to their original positions.",
      algorithmicPattern: "Coordinate Compression / Value-Index Ranking",
      commonMistakes: [
        "Subtracting `a[0] - b[0]` in a comparator when inputs range over `[-10^9, 10^9]`, causing signed 32-bit overflow!",
        "Incrementing rank unconditionally for duplicate values instead of checking `val != prevVal`.",
      ],
      edgeCases: [
        "All elements identical (e.g. `[100, 100, 100]` -> `[1, 1, 1]`).",
        "Negative values (`[-10^9, 0, 10^9]` -> `[1, 2, 3]`).",
      ],
      interviewTips: [
        "Mention coordinate compression—this exact pattern maps arbitrary huge/negative values onto compact indices `1..U` for Fenwick trees and segment trees.",
        "Always use `Integer.compare` in Java comparators to avoid overflow bugs.",
      ],
      relatedProblemIds: [
        "sort-a-k-sorted-array",
        "heap-sort",
        "k-th-largest-element-in-an-array",
      ],
    },
  },
  {
    id: "task-scheduler",
    sequenceNumber: 334,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Task Scheduler",
    difficulty: "Core",
    topicTags: ["Heaps", "Greedy Algorithms", "Hashing", "Arrays"],
    patternTags: ["Priority Queue", "Greedy Choice", "Frequency Counting"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/task-scheduler",
      leetcodeUrl: "https://leetcode.com/problems/task-scheduler/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/task-scheduler",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `tasks` of uppercase English letters (`'A'` to `'Z'`) representing CPU jobs of duration 1 interval each, and a non-negative cooldown `n` requiring at least `n` intervals between two executions of the same task letter, return the minimum total number of CPU intervals needed to finish all tasks (intervals may execute a ready task or stay idle).",
      inputFormat:
        "A character array/vector `tasks` and an integer `n`.",
      outputFormat:
        "Return an integer equal to the minimum total CPU intervals required to complete all tasks.",
      constraints: [
        "1 <= tasks.length <= 10^4",
        "tasks[i] is an uppercase English letter from 'A' to 'Z'",
        "0 <= n <= 100",
      ],
      examples: [
        {
          input: 'tasks = ["A","A","A","B","B","B"], n = 2',
          output: "8",
          explanation:
            "One optimal schedule is A -> B -> idle -> A -> B -> idle -> A -> B, totaling 8 intervals.",
        },
        {
          input: 'tasks = ["A","C","A","B","D","B"], n = 1',
          output: "6",
          explanation:
            "A -> B -> C -> D -> A -> B completes all 6 tasks with zero idle slots.",
        },
      ],
      starterSignatureNote:
        "C++: `int leastInterval(vector<char>& tasks, int n)` | Java: `public int leastInterval(char[] tasks, int n)`.",
    },
    bruteForce: {
      label: "Tick-by-Tick Greedy Cooldown Simulation",
      intuition: {
        thinking:
          "At each discrete CPU clock tick `t = 0, 1, 2, ...`, if we greedily pick whichever eligible task (not on cooldown) has the largest remaining count, we avoid creating bottlenecks later.",
        coreIdea:
          "Maintain `rem[26]` (remaining task counts) and `readyAt[26]` (earliest tick each letter can run next, initially 0). At each tick `t`, scan the 26 letters to select the `best` with `rem[c] > 0 && readyAt[c] <= t` maximizing `rem[c]`. If found, decrement `rem[c]`, decrement `remaining`, and set `readyAt[c] = t + n + 1`; otherwise the CPU idles at tick `t`.",
        whyItWorks:
          "Scheduling the highest-remaining-frequency eligible task at every tick minimizes future idle gaps, and stepping tick-by-tick explicitly models every busy and idle CPU interval.",
      },
      visual: {
        title: 'Tick-by-Tick Simulation on ["A","A","A","B","B","B"], n = 2',
        caption: "At each tick, picks the highest-remaining ready task (or idles if both cooling).",
        spec: {
          kind: "gantt-timeline",
          axisLabel: "CPU Intervals (t = 0 .. 7)",
          rows: [
            {
              lane: "CPU Schedule",
              segments: [
                { label: "A", startPct: 0, widthPct: 12.5, tone: "accent" },
                { label: "B", startPct: 12.5, widthPct: 12.5, tone: "success" },
                { label: "idle", startPct: 25, widthPct: 12.5, tone: "dim" },
                { label: "A", startPct: 37.5, widthPct: 12.5, tone: "accent" },
                { label: "B", startPct: 50, widthPct: 12.5, tone: "success" },
                { label: "idle", startPct: 62.5, widthPct: 12.5, tone: "dim" },
                { label: "A", startPct: 75, widthPct: 12.5, tone: "accent" },
                { label: "B", startPct: 87.5, widthPct: 12.5, tone: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Cooldown Array (readyAt[26])",
            desc: "Tracks when each task letter becomes eligible again (t + n + 1).",
          },
          {
            label: "Tick Loop",
            desc: "Advances t by 1 per interval until remaining == 0.",
          },
        ],
        walkthroughSteps: [
          "t=0: A and B both have rem=3, pick A -> rem[A]=2, readyAt[A]=3.",
          "t=1: A is cooling (readyAt=3), pick B -> rem[B]=2, readyAt[B]=4.",
          "t=2: both cooling -> CPU idles; repeat until t=8 when all 6 tasks finish.",
        ],
      },
      algorithm: {
        steps: [
          "Count frequencies into `rem[26]`, set `readyAt[26]` to `0`, and `remaining = tasks.length`.",
          "Initialize `time = 0`.",
          "While `remaining > 0`: scan `c = 0..25` for `rem[c] > 0 && readyAt[c] <= time` with maximum `rem[c]`.",
          "If a task `best` is found, decrement `rem[best]`, decrement `remaining`, and set `readyAt[best] = time + n + 1`.",
          "Increment `time` by 1 and repeat; return `time`.",
        ],
        pseudocode: `function leastInterval(tasks, n):
    rem[26] <- frequency counts of tasks
    readyAt[26] <- all 0
    remaining <- size(tasks)
    time <- 0
    while remaining > 0:
        best <- -1
        for c from 0 to 25:
            if rem[c] > 0 and readyAt[c] <= time:
                if best == -1 or rem[c] > rem[best]:
                    best <- c
        if best != -1:
            rem[best] <- rem[best] - 1
            remaining <- remaining - 1
            readyAt[best] <- time + n + 1
        time <- time + 1
    return time`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        int rem[26] = {0};
        int readyAt[26] = {0};
        for (char ch : tasks) {
            ++rem[ch - 'A'];
        }

        int remaining = static_cast<int>(tasks.size());
        int time = 0;
        while (remaining > 0) {
            int best = -1;
            for (int c = 0; c < 26; ++c) {
                if (rem[c] > 0 && readyAt[c] <= time) {
                    if (best == -1 || rem[c] > rem[best]) {
                        best = c;
                    }
                }
            }
            if (best != -1) {
                --rem[best];
                --remaining;
                readyAt[best] = time + n + 1;
            }
            ++time;
        }
        return time;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] rem = new int[26];
        int[] readyAt = new int[26];
        for (char ch : tasks) {
            rem[ch - 'A']++;
        }

        int remaining = tasks.length;
        int time = 0;
        while (remaining > 0) {
            int best = -1;
            for (int c = 0; c < 26; c++) {
                if (rem[c] > 0 && readyAt[c] <= time) {
                    if (best == -1 || rem[c] > rem[best]) {
                        best = c;
                    }
                }
            }
            if (best != -1) {
                rem[best]--;
                remaining--;
                readyAt[best] = time + n + 1;
            }
            time++;
        }
        return time;
    }
}`,
        lineByLineNotes: [
          "Simulates every CPU slot explicitly, including idle ticks when all remaining tasks are on cooldown.",
          "Total runtime scales proportionally to `T * 26`, where `T` can be up to `(n + 1) * N`.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical 26-letter tick-by-tick cooldown simulation.",
      },
      complexity: {
        time: "O(T * 26) = O(N * n)",
        space: "O(1)",
        timeExplanation:
          "Simulates up to `T <= N * (n + 1)` ticks and scans 26 task buckets per tick.",
        spaceExplanation:
          "Uses fixed-size arrays of length 26.",
      },
    },
    optimized: {
      label: "Greedy Max-Frequency Frame Formula",
      intuition: {
        thinking:
          "Only the most frequent task(s) force idle slots! If the highest frequency is `maxFreq`, those `maxFreq` copies partition the timeline into `maxFreq - 1` gaps of length `n + 1` plus a final partial frame containing every task tied at `maxFreq`.",
        coreIdea:
          "Count `freq[26]`, find `maxFreq = max(freq[c])`, and count `countMax` = number of letters with `freq[c] == maxFreq`. The minimum frame-aligned length is `(maxFreq - 1) * (n + 1) + countMax`. Since we also must execute every task at least once, return `max((int)tasks.size(), (maxFreq - 1) * (n + 1) + countMax)`.",
        whyItWorks:
          "Placing the `maxFreq` copies of the most frequent task at distance `n + 1` leaves `maxFreq - 1` frames of width `n + 1`, plus `countMax` trailing slots for tasks tied at `maxFreq`. All remaining tasks have frequency `<= maxFreq - 1`, so they fit cleanly round-robin into the `maxFreq - 1` frames without violating cooldowns; if total tasks exceed the frame capacity, zero idle slots are needed and `tasks.size()` is exact.",
        bruteForceBottleneck:
          "Ticks through every busy and idle CPU interval one by one, taking O(N * n) time when cooldown `n` is large.",
        eliminatedWork:
          "Computes the exact schedule length directly from frequency counts in a single O(N) pass with zero simulation loops.",
        techniqueUsed: "Greedy Frequency Frame Lower-Bound Formula",
        comparisonWithBruteForce:
          "Reduces runtime from O(N * n) to strict O(N) independent of `n`, while keeping O(1) auxiliary space.",
      },
      visual: {
        title: "Greedy Frame Layout on [A,A,A,B,B,B], n = 2 (maxFreq=3, countMax=2)",
        caption: "(maxFreq - 1) = 2 frames of width (n + 1) = 3, plus final tail of size countMax = 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Frame 1 (width n + 1 = 3)",
              statusNote: "Starts with A, B; 1 idle slot left",
              cells: [
                { label: "A", highlight: "accent" },
                { label: "B", highlight: "success" },
                { label: "idle", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Frame 2 (width n + 1 = 3)",
              statusNote: "Starts with A, B; 1 idle slot left",
              cells: [
                { label: "A", highlight: "accent" },
                { label: "B", highlight: "success" },
                { label: "idle", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Final Tail (countMax = 2)",
              statusNote: "Total = max(6, 2*3 + 2) = 8",
              cells: [
                { label: "A", highlight: "accent" },
                { label: "B", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Frame Width (n + 1)",
            desc: "Minimum spacing between two occurrences of the bottleneck task.",
          },
          {
            label: "tasks.size() Lower Bound",
            desc: "Handles overflow when extra distinct tasks fill all idle slots completely.",
          },
        ],
        walkthroughSteps: [
          "Count frequencies: freq[A]=3, freq[B]=3 -> maxFreq=3, countMax=2.",
          "Frame formula gives (3 - 1) * (2 + 1) + 2 = 8.",
          "Return max(tasks.size()=6, 8) = 8.",
        ],
      },
      algorithm: {
        steps: [
          "Count occurrences of each `'A'..'Z'` into `freq[26]`.",
          "Find `maxFreq = max(freq[c])` across `c = 0..25`.",
          "Count `countMax` = number of letters with `freq[c] == maxFreq`.",
          "Return `max((int)tasks.size(), (maxFreq - 1) * (n + 1) + countMax)`.",
        ],
        pseudocode: `function leastInterval(tasks, n):
    freq[26] <- frequency of each task
    maxFreq <- max(freq)
    countMax <- count of letters with freq[c] == maxFreq
    frameLen <- (maxFreq - 1) * (n + 1) + countMax
    return max(size(tasks), frameLen)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        int freq[26] = {0};
        for (char ch : tasks) {
            ++freq[ch - 'A'];
        }
        int maxFreq = 0;
        for (int f : freq) {
            maxFreq = max(maxFreq, f);
        }
        int countMax = 0;
        for (int f : freq) {
            if (f == maxFreq) ++countMax;
        }
        int frameLen = (maxFreq - 1) * (n + 1) + countMax;
        return max(static_cast<int>(tasks.size()), frameLen);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] freq = new int[26];
        for (char ch : tasks) {
            freq[ch - 'A']++;
        }
        int maxFreq = 0;
        for (int f : freq) {
            maxFreq = Math.max(maxFreq, f);
        }
        int countMax = 0;
        for (int f : freq) {
            if (f == maxFreq) countMax++;
        }
        int frameLen = (maxFreq - 1) * (n + 1) + countMax;
        return Math.max(tasks.length, frameLen);
    }
}`,
        lineByLineNotes: [
          "Computes `maxFreq` and `countMax` in fixed 26-iteration loops after a single O(N) pass over `tasks`.",
          "Taking `max(tasks.length, frameLen)` handles both idle-constrained inputs (`n` large) and zero-idle saturated inputs (`n = 0` or many distinct tasks).",
        ],
        equivalenceNote:
          "Both C++ and Java compute the identical O(N) closed-form greedy schedule length.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Single pass over `tasks` (length N) plus two constant 26-iteration loops.",
        spaceExplanation:
          "Uses only a constant 26-element frequency array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Tick-by-tick cooldown simulation",
          optimized: "Greedy max-frequency frame length formula",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * n)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly produces a concrete valid execution order",
          optimized: "Optimal O(N) time independent of cooldown n",
        },
        {
          parameter: "Limitations",
          bruteForce: "Runtime scales linearly with cooldown n",
          optimized: "Returns only the minimum interval count, not the task sequence itself",
        },
      ],
      preferableReason:
        "The greedy max-frequency frame formula calculates the exact minimum CPU intervals in O(N) time and O(1) space regardless of how large cooldown `n` is.",
      tradeoffNote:
        "If an interviewer asks to output the actual execution schedule rather than just its length, use a Max-Heap of remaining frequencies paired with a cooldown queue (O(N log 26) = O(N) per non-idle step, skipping idle gaps directly when the heap is empty).",
    },
    takeaways: {
      keyConcept:
        "The most frequent tasks anchor `(maxFreq - 1)` cooldown frames of width `(n + 1)`, plus a final partial frame of size `countMax`; any remaining tasks fill idle slots or expand total length to `tasks.length`.",
      algorithmicPattern: "Greedy Frequency Framing / Max-Heap Scheduling",
      commonMistakes: [
        "Forgetting `max(tasks.length, frameLen)`, which undercounts when there are enough distinct tasks to fill all idle slots and overflow frames.",
        "Adding `+ 1` instead of `+ countMax` at the end when multiple tasks tie for `maxFreq`.",
      ],
      edgeCases: [
        "`n = 0` (zero cooldown -> answer is always `tasks.length`).",
        "All tasks identical (`['A','A','A'], n = 2` -> `(3-1)*(2+1) + 1 = 7`).",
        "Many distinct tasks exceeding frame width (Example 2 & Case 3 -> answer equals `tasks.length`).",
      ],
      interviewTips: [
        "Know both the Max-Heap + cooldown queue simulation (great if asked to reconstruct the schedule) and the O(N) greedy formula (cleanest for count-only).",
        "Illustrate the frame formula visually with blocks of size `n + 1` so the `max(tasks.length, ...)` bound is immediately obvious.",
      ],
      relatedProblemIds: [
        "kth-largest-element-in-a-stream-of-running-integers",
        "k-th-largest-element-in-an-array",
        "merge-k-sorted-lists",
      ],
    },
  },
];

