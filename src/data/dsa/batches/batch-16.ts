import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_16: DSACodingProblem[] = [
  {
    id: "print-root-to-leaf-path-in-bt",
    sequenceNumber: 295,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Print root to leaf path in BT",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/print-root-to-leaf-path-in-bt",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/print-root-to-leaf-path-in-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return all distinct root-to-leaf paths as lists of node values. A leaf is defined as any node whose left and right children are both `null`.",
      inputFormat:
        "Root pointer/reference `root` of a binary tree where each `TreeNode` stores an integer `data`.",
      outputFormat:
        "Return a 2D list/vector of integers where each inner list represents a path from `root` down to a leaf node.",
      constraints: [
        "1 <= Number of Nodes <= 3 * 10^3",
        "-10^3 <= Node.data <= 10^3",
      ],
      examples: [
        {
          input: "root = [1, 2, 3, null, 5, null, 4]",
          output: "[[1, 2, 5], [1, 3, 4]]",
          explanation:
            "Nodes 5 and 4 are the only leaves. The two paths from root 1 are 1 -> 2 -> 5 and 1 -> 3 -> 4.",
        },
        {
          input: "root = [1, 2, 3, 4, 5]",
          output: "[[1, 2, 4], [1, 2, 5], [1, 3]]",
          explanation:
            "Leaves are 4, 5, and 3, producing three root-to-leaf sequences.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> allRootToLeaf(TreeNode* root)` | Java: `public List<List<Integer>> allRootToLeaf(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Iterative BFS Carrying Full Path Copies",
      intuition: {
        thinking:
          "If we explore the tree level by level with a queue, each queued node does not natively remember the ancestors above it. A straightforward way to track paths without backtracking is to store a complete copy of the path from the root alongside every node in the queue.",
        coreIdea:
          "Enqueue pairs `(node, pathSoFar)`. Whenever a popped node has no left and no right child, append `pathSoFar` to `result`; otherwise create new extended path copies for each non-null child and enqueue them.",
        whyItWorks:
          "Each pair carries its exact prefix from `root` to `node`, so reaching a leaf immediately gives the full root-to-leaf path in order.",
      },
      visual: {
        title: "Queue Path-Copy BFS on [1, 2, 3, null, 5, null, 4]",
        caption: "Every queued node owns an independent prefix list copied from its parent.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 34, label: "1", sub: "[1]", highlight: "accent" },
            { id: "n2", x: 100, y: 104, label: "2", sub: "[1,2]", highlight: "warn" },
            { id: "n3", x: 260, y: 104, label: "3", sub: "[1,3]", highlight: "warn" },
            { id: "n5", x: 140, y: 174, label: "5", sub: "[1,2,5]", highlight: "success" },
            { id: "n4", x: 300, y: 174, label: "4", sub: "[1,3,4]", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n3" },
            { from: "n2", to: "n5", highlight: true },
            { from: "n3", to: "n4" },
          ],
        },
        components: [
          {
            label: "Queued Prefix Copy",
            desc: "Each node stores a cloned vector/list of ancestors rather than sharing one path buffer.",
          },
          {
            label: "Leaf Emission",
            desc: "Nodes 5 and 4 have both children null, so their carried paths are committed to output.",
          },
        ],
        walkthroughSteps: [
          "Push (1, [1]) into the queue.",
          "Pop (1, [1]); clone and enqueue (2, [1,2]) and (3, [1,3]).",
          "Pop (2, [1,2]) -> enqueue (5, [1,2,5]); pop (3, [1,3]) -> enqueue (4, [1,3,4]).",
          "Pop leaves 5 and 4 to collect [[1, 2, 5], [1, 3, 4]].",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return an empty list.",
          "Initialize a queue storing `(TreeNode, path)` and push `(root, [root.data])`.",
          "While the queue is non-empty, pop `(curr, path)`. If `curr` is a leaf, add `path` to `ans`.",
          "Otherwise, for each non-null child (`left`, `right`), clone `path`, append `child.data`, and enqueue `(child, childPath)`.",
        ],
        pseudocode: `function allRootToLeaf(root):
    if root == null: return []
    ans <- []
    q <- queue([(root, [root.data])])
    while q not empty:
        (curr, path) <- q.pop()
        if curr.left == null and curr.right == null:
            ans.append(path)
            continue
        if curr.left != null:
            q.push((curr.left, copy(path) + [curr.left.data]))
        if curr.right != null:
            q.push((curr.right, copy(path) + [curr.right.data]))
    return ans`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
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
public:
    vector<vector<int>> allRootToLeaf(TreeNode* root) {
        vector<vector<int>> ans;
        if (root == nullptr) return ans;

        queue<pair<TreeNode*, vector<int>>> q;
        q.push({root, {root->data}});

        while (!q.empty()) {
            auto [node, path] = std::move(q.front());
            q.pop();

            if (node->left == nullptr && node->right == nullptr) {
                ans.push_back(std::move(path));
                continue;
            }
            if (node->left != nullptr) {
                // Copy full prefix for the left child
                vector<int> leftPath = path;
                leftPath.push_back(node->left->data);
                q.push({node->left, std::move(leftPath)});
            }
            if (node->right != nullptr) {
                vector<int> rightPath = path;
                rightPath.push_back(node->right->data);
                q.push({node->right, std::move(rightPath)});
            }
        }
        return ans;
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
    private static class NodePath {
        TreeNode node;
        List<Integer> path;

        NodePath(TreeNode node, List<Integer> path) {
            this.node = node;
            this.path = path;
        }
    }

    public List<List<Integer>> allRootToLeaf(TreeNode root) {
        List<List<Integer>> ans = new ArrayList<>();
        if (root == null) return ans;

        Queue<NodePath> q = new ArrayDeque<>();
        q.offer(new NodePath(root, new ArrayList<>(Collections.singletonList(root.data))));

        while (!q.isEmpty()) {
            NodePath curr = q.poll();
            TreeNode node = curr.node;
            List<Integer> path = curr.path;

            if (node.left == null && node.right == null) {
                ans.add(path);
                continue;
            }
            if (node.left != null) {
                // Clone prefix list for left child
                List<Integer> leftPath = new ArrayList<>(path);
                leftPath.add(node.left.data);
                q.offer(new NodePath(node.left, leftPath));
            }
            if (node.right != null) {
                List<Integer> rightPath = new ArrayList<>(path);
                rightPath.add(node.right.data);
                q.offer(new NodePath(node.right, rightPath));
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Each queued item owns an independent list copy so sibling branches never overwrite each other.",
          "Leaf check `node.left == null && node.right == null` ensures internal single-child nodes are never emitted prematurely.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical level-order BFS with per-node path snapshots.",
      },
      complexity: {
        time: "O(N * H)",
        space: "O(N * H)",
        timeExplanation:
          "At each of the `N` nodes, copying its root-to-node prefix takes up to `O(H)` time where `H` is tree height.",
        spaceExplanation:
          "The BFS queue can hold up to `O(N)` entries simultaneously, each carrying a path of length up to `H`.",
      },
    },
    optimized: {
      label: "Recursive DFS with Single-Path Backtracking",
      intuition: {
        thinking:
          "Instead of duplicating the root-to-node prefix at every internal node, DFS explores one branch completely before moving to the next. That means a single mutable `path` buffer can represent the active root-to-current-node trail if we append on entry and pop on exit.",
        coreIdea:
          "Maintain one `path` vector/list by reference. On entering `node`, push `node.data`; if `node` is a leaf, snapshot `path` into `ans`; otherwise recurse into `left` and `right`, and finally pop `node.data` before returning.",
        whyItWorks:
          "DFS visits nodes in depth-first order and restores `path` after each subtree completes, so `path` always contains the exact ancestor chain of `node` without copying at internal nodes.",
        bruteForceBottleneck:
          "BFS clones the ancestor prefix at every internal node, consuming O(N * H) time and auxiliary queue memory even when paths share most of their prefixes.",
        eliminatedWork:
          "Eliminates intermediate path cloning completely—only leaves trigger a list copy, and internal nodes mutate a single shared buffer in O(1).",
        techniqueUsed: "Depth-First Search + Backtracking",
        comparisonWithBruteForce:
          "Reduces auxiliary working space from O(N * H) queue copies down to O(H) for the recursion stack and single active path (plus the unavoidable output list).",
      },
      visual: {
        title: "DFS Backtracking on [1, 2, 3, null, 5, null, 4]",
        caption: "Single `path` buffer grows down a branch and pops on return.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 34, label: "1", sub: "push 1", highlight: "accent" },
            { id: "n2", x: 100, y: 104, label: "2", sub: "push 2 -> pop", highlight: "warn" },
            { id: "n3", x: 260, y: 104, label: "3", sub: "push 3 -> pop", highlight: "warn" },
            { id: "n5", x: 140, y: 174, label: "5", sub: "emit [1,2,5]", highlight: "success" },
            { id: "n4", x: 300, y: 174, label: "4", sub: "emit [1,3,4]", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", label: "down", highlight: true },
            { from: "n2", to: "n5", label: "leaf", highlight: true },
            { from: "n1", to: "n3", label: "next" },
            { from: "n3", to: "n4", label: "leaf" },
          ],
        },
        components: [
          {
            label: "Shared Path Buffer",
            desc: "Stores at most `H` integers corresponding to the active recursion stack.",
          },
          {
            label: "Backtrack Pop",
            desc: "`path.pop_back()` / `path.remove(size - 1)` undoes `node.data` before exploring sibling branches.",
          },
        ],
        walkthroughSteps: [
          "Push 1 -> push 2 -> push 5; leaf reached, copy [1, 2, 5] into `ans`, then pop 5 and pop 2.",
          "Back at 1, `path` is [1]; descend right to 3 -> push 3 -> push 4; leaf reached, copy [1, 3, 4].",
          "Pop 4, pop 3, pop 1; return [[1, 2, 5], [1, 3, 4]].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize empty `ans` and empty active list `path`.",
          "In `dfs(node, path, ans)`: if `node == null`, return.",
          "Append `node.data` to `path`.",
          "If `node.left == null && node.right == null`, append a copy of `path` to `ans`; else recurse `dfs(node.left)` and `dfs(node.right)`.",
          "Pop the last element from `path` before returning from `dfs`.",
        ],
        pseudocode: `function allRootToLeaf(root):
    ans <- []
    path <- []
    dfs(node):
        if node == null: return
        path.push(node.data)
        if node.left == null and node.right == null:
            ans.append(copy(path))
        else:
            dfs(node.left)
            dfs(node.right)
        path.pop()
    dfs(root)
    return ans`,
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
    void dfs(TreeNode* node, vector<int>& path, vector<vector<int>>& ans) {
        if (node == nullptr) return;

        path.push_back(node->data);
        if (node->left == nullptr && node->right == nullptr) {
            // Snapshot active path only at true leaf nodes
            ans.push_back(path);
        } else {
            dfs(node->left, path, ans);
            dfs(node->right, path, ans);
        }
        path.pop_back();
    }

public:
    vector<vector<int>> allRootToLeaf(TreeNode* root) {
        vector<vector<int>> ans;
        vector<int> path;
        dfs(root, path, ans);
        return ans;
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
    private void dfs(TreeNode node, List<Integer> path, List<List<Integer>> ans) {
        if (node == null) return;

        path.add(node.data);
        if (node.left == null && node.right == null) {
            // Copy path only when reaching a leaf
            ans.add(new ArrayList<>(path));
        } else {
            dfs(node.left, path, ans);
            dfs(node.right, path, ans);
        }
        path.remove(path.size() - 1);
    }

    public List<List<Integer>> allRootToLeaf(TreeNode root) {
        List<List<Integer>> ans = new ArrayList<>();
        List<Integer> path = new ArrayList<>();
        dfs(root, path, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "In Java, `ans.add(new ArrayList<>(path))` is critical because adding `path` directly would store a reference that gets mutated during backtracking.",
          "Popping at the end of `dfs` executes unconditionally for both leaves and internal nodes, keeping `path` synchronized with the call stack.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical preorder DFS with O(1) push/pop backtracking and leaf-only path snapshots.",
      },
      complexity: {
        time: "O(N + L * H)",
        space: "O(H) auxiliary (excluding output)",
        timeExplanation:
          "Each of the `N` nodes is visited once in O(1), and copying paths at `L` leaves takes O(L * H) worst-case (at most O(N * H) across all leaves).",
        spaceExplanation:
          "Only the recursion stack and a single active `path` list of depth `H` are maintained outside the returned answer.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "BFS storing full path copy per queued node",
          optimized: "DFS with single shared path & backtracking",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * H) (copies path at every node)",
          optimized: "O(N + L * H) (copies path only at leaves)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * H) auxiliary queue memory",
          optimized: "O(H) auxiliary stack + path buffer",
        },
        {
          parameter: "Advantages",
          bruteForce: "Iterative; avoids call stack depth limits",
          optimized: "Zero redundant internal path copies; minimal memory footprint",
        },
        {
          parameter: "Limitations",
          bruteForce: "High memory pressure on wide or deep trees",
          optimized: "Uses recursion stack of depth H",
        },
      ],
      preferableReason:
        "Backtracking DFS shares one active path across all branches, avoiding O(N * H) intermediate allocations while naturally emitting paths in left-to-right order.",
      tradeoffNote:
        "If tree height could exceed stack limits (e.g., 10^5 skewed chain), convert the backtracking DFS to an explicit stack with enter/exit markers.",
    },
    takeaways: {
      keyConcept:
        "A leaf is a node with both `left == null` and `right == null`; backtracking lets one mutable path serve every root-to-leaf trail.",
      algorithmicPattern: "Tree DFS / Backtracking",
      commonMistakes: [
        "Treating `node == null` as a leaf and emitting duplicate paths from a single-child internal node's missing branch.",
        "Storing a reference to `path` in Java instead of `new ArrayList<>(path)`, causing all output lists to end up empty.",
      ],
      edgeCases: [
        "Single-node tree `[x]` -> returns `[[x]]`.",
        "Skewed tree with 1 leaf -> returns 1 path containing all nodes.",
        "Empty tree (`root == null`) -> returns `[]`.",
      ],
      interviewTips: [
        "Clarify that the output itself can require O(N * H) space in the worst case (e.g., a complete tree with N/2 leaves of depth log N), while auxiliary working space is O(H).",
        "Point out that pushing on entry and popping on exit keeps `path` invariant across all recursive calls.",
      ],
      relatedProblemIds: ["lca-in-bt", "print-all-nodes-at-a-distance-of-k-in-bt"],
    },
  },
  {
    id: "lca-in-bt",
    sequenceNumber: 296,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Lowest Common Ancestor in BT",
    difficulty: "Pro",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/lca-in-bt",
      leetcodeUrl: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/lowest-common-ancestor-in-a-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree and two distinct nodes `p` and `q` present in the tree, return their Lowest Common Ancestor (LCA) `TreeNode` reference—the deepest node that has both `p` and `q` as descendants (a node is allowed to be a descendant of itself).",
      inputFormat:
        "Root `TreeNode` `root` and target node pointers/references `p` and `q`. All node `data` values are unique.",
      outputFormat:
        "Return the `TreeNode` reference representing the lowest common ancestor of `p` and `q`.",
      constraints: [
        "2 <= Number of Nodes <= 10^5",
        "-10^6 <= TreeNode.data <= 10^6",
        "All node values in the tree are unique; p != q and both exist in the tree.",
      ],
      examples: [
        {
          input: "root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p = 5, q = 1",
          output: "3",
          explanation:
            "5 is in the left subtree of 3 and 1 is in the right subtree of 3, so 3 is their lowest common ancestor.",
        },
        {
          input: "root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p = 5, q = 4",
          output: "5",
          explanation:
            "4 lies in the subtree of 5, and a node is considered a descendant of itself, so LCA is 5.",
        },
      ],
      starterSignatureNote:
        "C++: `TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q)` | Java: `public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Root-to-Node Path Extraction and Prefix Comparison",
      intuition: {
        thinking:
          "An ancestor of both `p` and `q` is simply a node that appears on both the root-to-`p` path and the root-to-`q` path. The lowest (deepest) common ancestor must therefore be the last node before those two paths diverge.",
        coreIdea:
          "Run DFS twice to build `pathP` (from `root` to `p`) and `pathQ` (from `root` to `q`) as lists of `TreeNode` pointers. Walk an index `i` forward while `pathP[i] == pathQ[i]`, and return the last matching node.",
        whyItWorks:
          "Every ancestor of `p` is uniquely listed in order of increasing depth along `pathP` (and similarly for `q` in `pathQ`), so the final shared element is guaranteed to be the deepest common ancestor.",
      },
      visual: {
        title: "Comparing Root-to-Node Paths on Example 1 (p=5, q=1)",
        caption: "Path to 5 is [3, 5] and path to 1 is [3, 1]; they diverge after node 3.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 240,
          nodes: [
            { id: "n3", x: 180, y: 30, label: "3", sub: "LCA", highlight: "success" },
            { id: "n5", x: 100, y: 90, label: "5", sub: "p", highlight: "accent" },
            { id: "n1", x: 260, y: 90, label: "1", sub: "q", highlight: "warn" },
            { id: "n6", x: 55, y: 150, label: "6" },
            { id: "n2", x: 145, y: 150, label: "2" },
            { id: "n0", x: 215, y: 150, label: "0" },
            { id: "n8", x: 305, y: 150, label: "8" },
            { id: "n7", x: 120, y: 210, label: "7" },
            { id: "n4", x: 170, y: 210, label: "4" },
          ],
          edges: [
            { from: "n3", to: "n5", highlight: true },
            { from: "n3", to: "n1", highlight: true },
            { from: "n5", to: "n6" },
            { from: "n5", to: "n2" },
            { from: "n1", to: "n0" },
            { from: "n1", to: "n8" },
            { from: "n2", to: "n7" },
            { from: "n2", to: "n4" },
          ],
        },
        components: [
          {
            label: "Path P & Path Q",
            desc: "`pathP = [3, 5]` and `pathQ = [3, 1]` store node references from root down to each target.",
          },
          {
            label: "Divergence Index",
            desc: "Index 0 matches (`3 == 3`); index 1 differs (`5 != 1`), so `pathP[0]` (node 3) is returned.",
          },
        ],
        walkthroughSteps: [
          "DFS finds `p = 5` and records `pathP = [3, 5]`.",
          "DFS finds `q = 1` and records `pathQ = [3, 1]`.",
          "Compare element by element: `3 == 3` matches, then `5 != 1` diverges -> return node 3.",
        ],
      },
      algorithm: {
        steps: [
          "Write `findPath(node, target, path)` returning `true` if `target` is found in `node`'s subtree while appending nodes onto `path` (and popping on failure).",
          "Call `findPath(root, p, pathP)` and `findPath(root, q, pathQ)`.",
          "Iterate `i` from `0` to `min(pathP.size(), pathQ.size()) - 1` while `pathP[i] == pathQ[i]`, updating `lca = pathP[i]`.",
          "Return `lca`.",
        ],
        pseudocode: `function findPath(node, target, path):
    if node == null: return false
    path.push(node)
    if node == target: return true
    if findPath(node.left, target, path) or findPath(node.right, target, path):
        return true
    path.pop()
    return false

function lowestCommonAncestor(root, p, q):
    pathP, pathQ <- [], []
    findPath(root, p, pathP)
    findPath(root, q, pathQ)
    lca <- null
    for i from 0 to min(len(pathP), len(pathQ)) - 1:
        if pathP[i] == pathQ[i]: lca <- pathP[i]
        else: break
    return lca`,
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
    bool findPath(TreeNode* node, TreeNode* target, vector<TreeNode*>& path) {
        if (node == nullptr) return false;
        path.push_back(node);
        if (node == target) return true;
        if (findPath(node->left, target, path) || findPath(node->right, target, path)) {
            return true;
        }
        path.pop_back();
        return false;
    }

public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        vector<TreeNode*> pathP, pathQ;
        findPath(root, p, pathP);
        findPath(root, q, pathQ);

        TreeNode* lca = nullptr;
        int limit = static_cast<int>(min(pathP.size(), pathQ.size()));
        for (int i = 0; i < limit; i++) {
            if (pathP[i] == pathQ[i]) {
                lca = pathP[i];
            } else {
                break;
            }
        }
        return lca;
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
    private boolean findPath(TreeNode node, TreeNode target, List<TreeNode> path) {
        if (node == null) return false;
        path.add(node);
        if (node == target) return true;
        if (findPath(node.left, target, path) || findPath(node.right, target, path)) {
            return true;
        }
        path.remove(path.size() - 1);
        return false;
    }

    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        List<TreeNode> pathP = new ArrayList<>();
        List<TreeNode> pathQ = new ArrayList<>();
        findPath(root, p, pathP);
        findPath(root, q, pathQ);

        TreeNode lca = null;
        int limit = Math.min(pathP.size(), pathQ.size());
        for (int i = 0; i < limit; i++) {
            if (pathP.get(i) == pathQ.get(i)) {
                lca = pathP.get(i);
            } else {
                break;
            }
        }
        return lca;
    }
}`,
        lineByLineNotes: [
          "Comparing pointer/reference equality (`pathP[i] == pathQ[i]`) identifies the exact `TreeNode` instance rather than relying on value comparisons.",
          "If either `p` or `q` were missing (outside constraints), `lca` safely reflects the last common node or `null`.",
        ],
        equivalenceNote:
          "Both C++ and Java perform two path-finding DFS passes and a linear common-prefix scan.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H)",
        timeExplanation:
          "Two DFS traversals visit up to `2N` nodes and the path scan takes at most `H` steps.",
        spaceExplanation:
          "Stores two explicit `TreeNode` path lists of length up to `H` in addition to the `O(H)` recursion stack.",
      },
    },
    optimized: {
      label: "Single-Pass Postorder Recursive DFS",
      intuition: {
        thinking:
          "Can we decide at each node whether it is the LCA without storing root-to-node paths? Suppose a recursive call returns whichever of `p`, `q`, or their LCA exists in its subtree (or `null` if neither is present). Then a node where BOTH left and right calls return non-null must be the exact split point—the LCA!",
        coreIdea:
          "If `root == null || root == p || root == q`, return `root`. Otherwise compute `left = lca(root->left, p, q)` and `right = lca(root->right, p, q)`. If both `left` and `right` are non-null, return `root`; otherwise return whichever of `left` or `right` is non-null.",
        whyItWorks:
          "When `p` and `q` lie in different subtrees of `root`, one branch returns `p` and the other returns `q`, so `root` captures the split. When `p` is an ancestor of `q`, returning `p` immediately on hitting `p` bubbles `p` upward because the sibling branch returns `null`.",
        bruteForceBottleneck:
          "Requires two full tree passes plus explicit `pathP` and `pathQ` arrays storing up to `2H` pointers.",
        eliminatedWork:
          "Eliminates the second traversal and both explicit path vectors by bubbling found targets/LCAs directly through return values in a single postorder pass.",
        techniqueUsed: "Single-Pass Postorder Tree DFS",
        comparisonWithBruteForce:
          "Cuts tree traversals in half (1 pass vs 2 passes + scan) and eliminates `pathP`/`pathQ` allocations while keeping O(N) time and O(H) stack space.",
      },
      visual: {
        title: "Single-Pass Postorder Return Values (p=5, q=1)",
        caption: "Left call returns node 5, right call returns node 1, so root 3 sees both non-null and returns itself.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 240,
          nodes: [
            { id: "n3", x: 180, y: 30, label: "3", sub: "L=5,R=1 -> 3", highlight: "success" },
            { id: "n5", x: 100, y: 90, label: "5", sub: "hit p -> ret 5", highlight: "accent" },
            { id: "n1", x: 260, y: 90, label: "1", sub: "hit q -> ret 1", highlight: "accent" },
            { id: "n6", x: 55, y: 150, label: "6", highlight: "pruned" },
            { id: "n2", x: 145, y: 150, label: "2", highlight: "pruned" },
            { id: "n0", x: 215, y: 150, label: "0", highlight: "pruned" },
            { id: "n8", x: 305, y: 150, label: "8", highlight: "pruned" },
            { id: "n7", x: 120, y: 210, label: "7", highlight: "pruned" },
            { id: "n4", x: 170, y: 210, label: "4", highlight: "pruned" },
          ],
          edges: [
            { from: "n3", to: "n5", label: "ret 5", highlight: true },
            { from: "n3", to: "n1", label: "ret 1", highlight: true },
            { from: "n5", to: "n6", dashed: true },
            { from: "n5", to: "n2", dashed: true },
            { from: "n1", to: "n0", dashed: true },
            { from: "n1", to: "n8", dashed: true },
            { from: "n2", to: "n7", dashed: true },
            { from: "n2", to: "n4", dashed: true },
          ],
        },
        components: [
          {
            label: "Early Match Return",
            desc: "Seeing `root == p` or `root == q` immediately returns that node without descending further.",
          },
          {
            label: "Split Detection",
            desc: "At node 3, `left != null` (5) and `right != null` (1) identifies 3 as the LCA.",
          },
        ],
        walkthroughSteps: [
          "At root 3: recurse left to 5 -> `5 == p`, immediately return 5 (pruning 6, 2, 7, 4).",
          "Back at 3: recurse right to 1 -> `1 == q`, immediately return 1 (pruning 0, 8).",
          "At 3: both `left` and `right` are non-null -> return node 3 as the LCA.",
        ],
      },
      algorithm: {
        steps: [
          "Base case: if `root == null || root == p || root == q`, return `root`.",
          "Recursively compute `left = lowestCommonAncestor(root.left, p, q)` and `right = lowestCommonAncestor(root.right, p, q)`.",
          "If `left != null && right != null`, return `root` because `p` and `q` split into different branches here.",
          "Otherwise, return `left != null ? left : right`.",
        ],
        pseudocode: `function lowestCommonAncestor(root, p, q):
    if root == null or root == p or root == q:
        return root
    left <- lowestCommonAncestor(root.left, p, q)
    right <- lowestCommonAncestor(root.right, p, q)
    if left != null and right != null:
        return root
    return left if left != null else right`,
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
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        if (root == nullptr || root == p || root == q) {
            return root;
        }

        TreeNode* left = lowestCommonAncestor(root->left, p, q);
        TreeNode* right = lowestCommonAncestor(root->right, p, q);

        // Both targets found in distinct subtrees -> current node is the LCA
        if (left != nullptr && right != nullptr) {
            return root;
        }
        return (left != nullptr) ? left : right;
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
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) {
            return root;
        }

        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);

        // Split point where one subtree has p and the other has q
        if (left != null && right != null) {
            return root;
        }
        return (left != null) ? left : right;
    }
}`,
        lineByLineNotes: [
          "Returning immediately when `root == p` works even if `q` is inside `p`'s subtree, because the sibling branch returns `null` so `p` propagates all the way to the root.",
          "Note that this assumes both `p` and `q` actually exist in the tree (as guaranteed by the problem).",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical 10-line postorder recursion returning the LCA `TreeNode` directly.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack",
        timeExplanation: "Visits each node at most once in a single DFS pass.",
        spaceExplanation:
          "No extra arrays or hash maps are allocated; only call stack depth `H` is used (`O(log N)` balanced, `O(N)` skewed).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two DFS passes storing root-to-node paths + prefix scan",
          optimized: "Single-pass postorder recursive DFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) (2 passes + H scan)",
          optimized: "O(N) (1 pass, prunes below p/q)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) stack + O(H) two path vectors",
          optimized: "O(H) recursion stack only",
        },
        {
          parameter: "Advantages",
          bruteForce: "Explicitly handles the case where p or q might be absent if checked",
          optimized: "Half the traversals, minimal code, zero heap allocations",
        },
        {
          parameter: "Limitations",
          bruteForce: "Higher constant factor and extra path vector memory",
          optimized: "Assumes both p and q exist in the tree (otherwise returns whichever single node was found)",
        },
      ],
      preferableReason:
        "Single-pass postorder DFS is the canonical interview solution—it requires only 10 lines, zero auxiliary vectors, and half the work.",
      tradeoffNote:
        "If an interviewer asks what happens when `p` or `q` might not be in the tree, track two boolean flags `foundP`/`foundQ` alongside the single-pass DFS.",
    },
    takeaways: {
      keyConcept:
        "The LCA is the unique node where `p` and `q` either reside in opposite subtrees (`left != null && right != null`) or one equals the node itself.",
      algorithmicPattern: "Postorder Tree DFS",
      commonMistakes: [
        "Comparing `root->data == p->data` instead of pointer equality `root == p` (fails if a follow-up allows duplicate values).",
        "Forgetting that a node can be an ancestor of itself when `p` is above `q`.",
      ],
      edgeCases: [
        "One node is an ancestor of the other (Example 2: `p = 5, q = 4` -> returns `5`).",
        "One node is the root itself -> returns `root`.",
        "Minimal 2-node tree `[1, 2]` with `p = 1, q = 2` -> returns `1`.",
      ],
      interviewTips: [
        "Explain clearly why early return on `root == p` does NOT lose `q` when `q` is inside `p`'s subtree.",
        "Contrast this with LCA in a BST, where value ordering drops time from O(N) to O(H) and space to O(1).",
      ],
      relatedProblemIds: ["print-root-to-leaf-path-in-bt", "print-all-nodes-at-a-distance-of-k-in-bt"],
    },
  },
  {
    id: "maximum-width-of-bt",
    sequenceNumber: 297,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Maximum Width of BT",
    difficulty: "Pro",
    topicTags: ["Binary Trees"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-width-of-bt",
      leetcodeUrl: "https://leetcode.com/problems/maximum-width-of-binary-tree/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return the maximum width across all levels. The width of a level is the distance between its leftmost non-null node and rightmost non-null node (inclusive), counting any `null` gaps between them as if the tree were laid out in complete binary tree indexing.",
      inputFormat:
        "Root `TreeNode` `root` of a binary tree with `TreeNode.data` values.",
      outputFormat:
        "Return an integer (`long long int` in C++, `int` in Java per starter signatures) equal to the maximum width among all levels.",
      constraints: [
        "1 <= Number of Nodes <= 3000",
        "-1000 <= Node.data <= 1000",
      ],
      examples: [
        {
          input: "root = [1, 3, 2, 5, 3, null, 9]",
          output: "4",
          explanation:
            "Level 2 contains [5, 3, null, 9] between leftmost 5 and rightmost 9, giving width 4.",
        },
        {
          input: "root = [1, 3, 2, 5, null, null, 9, 6, null, 7]",
          output: "7",
          explanation:
            "At level 3, node 6 is at leftmost position 0 and node 7 is at rightmost position 6, spanning 7 slots [6, null, null, null, null, null, 7].",
        },
      ],
      starterSignatureNote:
        "C++: `long long int widthOfBinaryTree(TreeNode* root)` | Java: `public int widthOfBinaryTree(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Level-Order BFS with Explicit Null Padding",
      intuition: {
        thinking:
          "The problem defines level width by imagining all `null` gaps between the leftmost and rightmost non-null nodes are explicitly present. Directly simulating that layout via BFS means building each level's full slot array—including `null` placeholders—and trimming leading and trailing `null` entries.",
        coreIdea:
          "Keep a deque/list representing the current level from its first non-null node to its last non-null node. Its size is the level's width. Generate the next level by pushing both `left` and `right` children (including `null`s) for every slot, then trim leading and trailing `null`s.",
        whyItWorks:
          "Trimming leading/trailing `null`s guarantees the array spans strictly from the leftmost non-null node to the rightmost non-null node, so its length equals the exact level width.",
      },
      visual: {
        title: "Explicit Null-Padded Level Width on [1, 3, 2, 5, 3, null, 9]",
        caption: "Level 2 materializes all 4 slots [5, 3, null, 9] between leftmost 5 and rightmost 9.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 34, label: "1", sub: "w=1", highlight: "accent" },
            { id: "n3", x: 100, y: 104, label: "3", sub: "w=2", highlight: "warn" },
            { id: "n2", x: 260, y: 104, label: "2", sub: "w=2", highlight: "warn" },
            { id: "n5", x: 55, y: 174, label: "5", sub: "slot 0", highlight: "success" },
            { id: "n3b", x: 135, y: 174, label: "3", sub: "slot 1" },
            { id: "nNull", x: 225, y: 174, label: "null", sub: "slot 2", highlight: "pruned" },
            { id: "n9", x: 305, y: 174, label: "9", sub: "slot 3", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n3" },
            { from: "n1", to: "n2" },
            { from: "n3", to: "n5", highlight: true },
            { from: "n3", to: "n3b" },
            { from: "n2", to: "nNull", dashed: true },
            { from: "n2", to: "n9", highlight: true },
          ],
        },
        components: [
          {
            label: "Materialized Null Slot",
            desc: "Node 2's missing left child occupies slot 2 (`null`), contributing +1 to level width.",
          },
          {
            label: "Trimmed Span",
            desc: "Leading and trailing `null`s are stripped before measuring `level.size()`.",
          },
        ],
        walkthroughSteps: [
          "Level 0: [1] -> width = 1.",
          "Level 1: [3, 2] -> width = 2.",
          "Level 2: [5, 3, null, 9] -> no leading/trailing nulls, size = 4 -> maxWidth = 4.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `0`. Initialize deque `lvl = [root]` and `maxWidth = 0`.",
          "While `lvl` is non-empty: update `maxWidth = max(maxWidth, lvl.size())`.",
          "Build `nextLvl` by iterating over every `node` in `lvl`: if `node != null`, push `node.left` and `node.right`; if `node == null`, push two `null` placeholders.",
          "Pop `null` entries from both the front and back of `nextLvl`, then set `lvl = nextLvl`.",
        ],
        pseudocode: `function widthOfBinaryTree(root):
    if root == null: return 0
    lvl <- deque([root])
    maxW <- 0
    while lvl not empty:
        maxW <- max(maxW, len(lvl))
        nextLvl <- deque()
        for node in lvl:
            if node != null:
                nextLvl.pushBack(node.left)
                nextLvl.pushBack(node.right)
            else:
                nextLvl.pushBack(null)
                nextLvl.pushBack(null)
        while nextLvl not empty and nextLvl.front() == null: nextLvl.popFront()
        while nextLvl not empty and nextLvl.back() == null: nextLvl.popBack()
        lvl <- nextLvl
    return maxW`,
      },
      code: {
        cpp: `#include <algorithm>
#include <deque>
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
    long long int widthOfBinaryTree(TreeNode* root) {
        if (root == nullptr) return 0;

        deque<TreeNode*> lvl;
        lvl.push_back(root);
        long long int maxWidth = 0;

        while (!lvl.empty()) {
            maxWidth = max(maxWidth, static_cast<long long int>(lvl.size()));
            deque<TreeNode*> nextLvl;
            for (TreeNode* node : lvl) {
                if (node != nullptr) {
                    nextLvl.push_back(node->left);
                    nextLvl.push_back(node->right);
                } else {
                    // Explicit null slot expands into two null slots on the next level
                    nextLvl.push_back(nullptr);
                    nextLvl.push_back(nullptr);
                }
            }
            while (!nextLvl.empty() && nextLvl.front() == nullptr) nextLvl.pop_front();
            while (!nextLvl.empty() && nextLvl.back() == nullptr) nextLvl.pop_back();
            lvl.swap(nextLvl);
        }
        return maxWidth;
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
    public int widthOfBinaryTree(TreeNode root) {
        if (root == null) return 0;

        // LinkedList permits null elements to materialize internal gaps explicitly
        LinkedList<TreeNode> lvl = new LinkedList<>();
        lvl.add(root);
        int maxWidth = 0;

        while (!lvl.isEmpty()) {
            maxWidth = Math.max(maxWidth, lvl.size());
            LinkedList<TreeNode> nextLvl = new LinkedList<>();
            for (TreeNode node : lvl) {
                if (node != null) {
                    nextLvl.add(node.left);
                    nextLvl.add(node.right);
                } else {
                    nextLvl.add(null);
                    nextLvl.add(null);
                }
            }
            while (!nextLvl.isEmpty() && nextLvl.peekFirst() == null) nextLvl.removeFirst();
            while (!nextLvl.isEmpty() && nextLvl.peekLast() == null) nextLvl.removeLast();
            lvl = nextLvl;
        }
        return maxWidth;
    }
}`,
        lineByLineNotes: [
          "Java's `LinkedList` permits `null` elements (unlike `ArrayDeque`), allowing explicit null placeholders between leftmost and rightmost non-null nodes.",
          "Trimming leading and trailing `null`s prevents single-sided skewed trees from blowing up, though wide two-branch gaps still expand exponentially.",
        ],
        equivalenceNote:
          "Both C++ (`deque<TreeNode*>`) and Java (`LinkedList<TreeNode>`) materialize explicit null-padded levels and trim outer nulls.",
      },
      complexity: {
        time: "O(2^H) worst case",
        space: "O(2^H) worst case",
        timeExplanation:
          "When two outer branches stay alive across `H` levels, every `null` gap doubles per level, creating up to O(2^H) slots.",
        spaceExplanation:
          "Storing explicit `null` placeholders across the widest level requires O(W) = O(2^H) memory.",
      },
    },
    optimized: {
      label: "Indexed Level-Order BFS with Per-Level Normalization",
      intuition: {
        thinking:
          "Instead of physically storing `null` placeholders, assign each node its 0-based heap index: if a parent has index `idx`, its left child is `2 * idx + 1` and its right child is `2 * idx + 2`. Then a level's width is simply `lastIdx - firstIdx + 1`! To prevent `2 * idx` from overflowing 64-bit integers on deep skewed trees (up to depth 3000), subtract the level's minimum index `levelMin` from every node's index before doubling.",
        coreIdea:
          "Run BFS storing `(node, idx)` using `unsigned long long` (C++) / `long` (Java). At each level, let `levelMin` be the first node's index; normalize each node's index as `curId = idx - levelMin`, push children with `2 * curId + 1` and `2 * curId + 2`, and update `maxWidth = max(maxWidth, lastCurId + 1)`.",
        whyItWorks:
          "Subtracting `levelMin` shifts the leftmost node of every level to index `0`, so the indices in the next level only span `[0, 2 * width]`—completely eliminating exponential index growth on deep skewed trees while preserving exact relative distances.",
        bruteForceBottleneck:
          "Explicitly padding `null` nodes between leftmost and rightmost branches can materialize up to `2^H` placeholders, causing TLE/MLE on trees with `N <= 3000`.",
        eliminatedWork:
          "Eliminates all `null` placeholders by encoding gaps arithmetically in O(1) per node via normalized heap indices.",
        techniqueUsed: "Heap-Indexed BFS + Per-Level Base Normalization",
        comparisonWithBruteForce:
          "Drops worst-case time and space from exponential O(2^H) down to linear O(N) time and O(N) space.",
      },
      visual: {
        title: "Normalized Heap Indices on [1, 3, 2, 5, 3, null, 9]",
        caption: "Subtracting `levelMin` keeps indices compact (`0..3`) and width = `last - first + 1 = 4`.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 34, label: "1", sub: "cur=0", highlight: "accent" },
            { id: "n3", x: 100, y: 104, label: "3", sub: "id=1 -> cur=0", highlight: "warn" },
            { id: "n2", x: 260, y: 104, label: "2", sub: "id=2 -> cur=1", highlight: "warn" },
            { id: "n5", x: 60, y: 174, label: "5", sub: "cur=0 (first)", highlight: "success" },
            { id: "n3b", x: 140, y: 174, label: "3", sub: "cur=1" },
            { id: "n9", x: 300, y: 174, label: "9", sub: "cur=3 (last)", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n3", label: "2*0+1" },
            { from: "n1", to: "n2", label: "2*0+2" },
            { from: "n3", to: "n5", label: "2*0+1", highlight: true },
            { from: "n3", to: "n3b", label: "2*0+2" },
            { from: "n2", to: "n9", label: "2*1+2", highlight: true },
          ],
        },
        components: [
          {
            label: "Per-Level Offset (`levelMin`)",
            desc: "First node on level 1 has `id=1`; subtracting `levelMin=1` shifts level 1 to `[0, 1]`.",
          },
          {
            label: "Width Formula",
            desc: "On level 2, `first=0` (node 5) and `last=3` (node 9) yield `3 - 0 + 1 = 4`.",
          },
        ],
        walkthroughSteps: [
          "Level 0: (1, 0) -> `cur=0`, width = 1. Push (3, 1), (2, 2).",
          "Level 1: `levelMin = 1`. Node 3 gets `cur=0`, node 2 gets `cur=1` -> width = 2. Push (5, 1), (3, 2), (9, 4).",
          "Level 2: `levelMin = 1`. Node 5 gets `cur=0`, node 3 gets `cur=1`, node 9 gets `cur=3` -> width = 3 - 0 + 1 = 4.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `0`. Push `(root, 0)` into a BFS queue and set `maxWidth = 0`.",
          "For each level of size `sz`: record `levelMin = q.front().index`.",
          "Initialize `first = 0, last = 0`. Loop `i` from `0` to `sz - 1`: pop `(node, idx)` and compute `curId = idx - levelMin`.",
          "If `i == 0`, set `first = curId`; if `i == sz - 1`, set `last = curId`. Enqueue non-null children at `2 * curId + 1` and `2 * curId + 2`.",
          "Update `maxWidth = max(maxWidth, last - first + 1)`. After all levels, return `maxWidth`.",
        ],
        pseudocode: `function widthOfBinaryTree(root):
    if root == null: return 0
    q <- queue([(root, 0)])
    maxW <- 0
    while q not empty:
        sz <- len(q)
        levelMin <- q.front().idx
        first, last <- 0, 0
        for i from 0 to sz - 1:
            (node, idx) <- q.pop()
            curId <- idx - levelMin
            if i == 0: first <- curId
            if i == sz - 1: last <- curId
            if node.left != null: q.push((node.left, 2 * curId + 1))
            if node.right != null: q.push((node.right, 2 * curId + 2))
        maxW <- max(maxW, last - first + 1)
    return maxW`,
      },
      code: {
        cpp: `#include <algorithm>
#include <queue>
#include <utility>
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
    long long int widthOfBinaryTree(TreeNode* root) {
        if (root == nullptr) return 0;

        // Use unsigned long long to avoid signed overflow during 2 * curId + 2
        queue<pair<TreeNode*, unsigned long long>> q;
        q.push({root, 0ULL});
        unsigned long long maxWidth = 0;

        while (!q.empty()) {
            int sz = static_cast<int>(q.size());
            unsigned long long levelMin = q.front().second;
            unsigned long long first = 0, last = 0;

            for (int i = 0; i < sz; i++) {
                auto [node, rawId] = q.front();
                q.pop();
                unsigned long long curId = rawId - levelMin;

                if (i == 0) first = curId;
                if (i == sz - 1) last = curId;

                if (node->left != nullptr) {
                    q.push({node->left, 2ULL * curId + 1ULL});
                }
                if (node->right != nullptr) {
                    q.push({node->right, 2ULL * curId + 2ULL});
                }
            }
            maxWidth = max(maxWidth, last - first + 1ULL);
        }
        return static_cast<long long int>(maxWidth);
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
    private static class NodeIdx {
        TreeNode node;
        long idx;

        NodeIdx(TreeNode node, long idx) {
            this.node = node;
            this.idx = idx;
        }
    }

    public int widthOfBinaryTree(TreeNode root) {
        if (root == null) return 0;

        Queue<NodeIdx> q = new ArrayDeque<>();
        q.offer(new NodeIdx(root, 0L));
        long maxWidth = 0L;

        while (!q.isEmpty()) {
            int sz = q.size();
            long levelMin = q.peek().idx;
            long first = 0L, last = 0L;

            for (int i = 0; i < sz; i++) {
                NodeIdx curr = q.poll();
                // Normalize relative to leftmost node at this level
                long curId = curr.idx - levelMin;

                if (i == 0) first = curId;
                if (i == sz - 1) last = curId;

                if (curr.node.left != null) {
                    q.offer(new NodeIdx(curr.node.left, 2L * curId + 1L));
                }
                if (curr.node.right != null) {
                    q.offer(new NodeIdx(curr.node.right, 2L * curId + 2L));
                }
            }
            maxWidth = Math.max(maxWidth, last - first + 1L);
        }
        return (int) maxWidth;
    }
}`,
        lineByLineNotes: [
          "Using `unsigned long long` in C++ (and `long` in Java) together with `curId = rawId - levelMin` prevents signed integer overflow even on 3000-node skewed trees.",
          "Because `first` is always `0` after subtracting `levelMin`, `last - first + 1` simplifies cleanly to `last + 1` while staying readable.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical level-normalized indexed BFS; C++ returns `long long int` while Java casts the final answer to `int` matching the platform starter signature.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Every non-null node enters and leaves the BFS queue once with O(1) index arithmetic.",
        spaceExplanation: "The queue stores at most the widest level of actual nodes, bounded by O(N).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Explicit null-padded BFS",
          optimized: "Heap-indexed BFS with per-level base subtraction",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^H) worst case",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(2^H) worst case",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Literally materializes the complete-tree grid",
          optimized: "Linear time/space; immune to signed overflow on deep skewed trees",
        },
        {
          parameter: "Limitations",
          bruteForce: "Explodes exponentially when outer branches are deep",
          optimized: "Assumes final answer fits in 64-bit / 32-bit return type",
        },
      ],
      preferableReason:
        "Indexed BFS with `curId = rawId - levelMin` avoids both exponential null padding and integer overflow on deep trees.",
      tradeoffNote:
        "Note that you can also use DFS tracking `firstId[depth]` per level in O(N) time and O(H) space, though BFS makes `levelMin` normalization immediately intuitive.",
    },
    takeaways: {
      keyConcept:
        "Complete-tree child indexing (`2*i + 1`, `2*i + 2`) combined with subtracting `levelMin` at every level measures arbitrary null gaps in O(1) per node without overflow.",
      algorithmicPattern: "Level-Order BFS / Index Normalization",
      commonMistakes: [
        "Multiplying unnormalized `idx` by 2, which triggers signed 32-bit or 64-bit overflow at depth >= 31 / 63.",
        "Measuring width as `level.size()` instead of `last - first + 1`.",
      ],
      edgeCases: [
        "Single-node tree -> width `1`.",
        "Deep single-branch skewed tree (depth 100+) -> `curId` stays `0` at every level, width `1`.",
        "Two branches splitting only at the root with a missing inner subtree -> width grows by `2^k`.",
      ],
      interviewTips: [
        "Always explain WHY subtracting `levelMin` prevents overflow even when `N = 3000`.",
        "Mention why `unsigned long long` in C++ is safer than `long long` if a test has extreme level spans.",
      ],
      relatedProblemIds: ["lca-in-bt", "count-total-nodes-in-a-complete-bt"],
    },
  },
  {
    id: "print-all-nodes-at-a-distance-of-k-in-bt",
    sequenceNumber: 298,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Print all nodes at a distance of K in BT",
    difficulty: "Pro",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/print-all-nodes-at-a-distance-of-k-in-bt",
      leetcodeUrl: "https://leetcode.com/problems/all-nodes-distance-k-in-binary-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/nodes-distance-k-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, a `target` node reference, and a non-negative integer `k`, return a list of values of all nodes whose shortest edge distance from `target` is exactly `k` (in any order).",
      inputFormat:
        "Root `TreeNode` `root`, target `TreeNode` `target` present in the tree, and integer `k`.",
      outputFormat:
        "Return a list/vector of integers containing the `data` values of all nodes at distance `k` from `target`.",
      constraints: [
        "1 <= Number of Nodes <= 10^3",
        "-10^4 <= TreeNode.data <= 10^4",
        "All node values are unique.",
        "0 <= k <= 10^3",
      ],
      examples: [
        {
          input: "root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target = 5, k = 2",
          output: "[1, 4, 7]",
          explanation:
            "Nodes 7 and 4 are 2 edges below node 5; node 1 is reached by going up to 3 (1 edge) and down to 1 (2 edges).",
        },
        {
          input: "root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target = 5, k = 3",
          output: "[0, 8]",
          explanation:
            "Going up to 3 (1), down to 1 (2), and down to 0 and 8 (3) yields [0, 8].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> distanceK(TreeNode* root, TreeNode* target, int k)` | Java: `public List<Integer> distanceK(TreeNode root, TreeNode target, int k)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Parent Pointer Map + Radial BFS",
      intuition: {
        thinking:
          "In a standard binary tree, edges only point downward (`left` and `right`). If we also record each node's `parent` pointer, the tree turns into an undirected graph where finding all nodes at distance `k` from `target` is just a standard layer-by-layer BFS.",
        coreIdea:
          "Run an initial BFS/DFS from `root` to populate `parent[node] -> parentNode`. Then start a second BFS from `target` with a `visited` set, expanding to `left`, `right`, and `parent` for exactly `k` layers; the queue contents at step `k` form the answer.",
        whyItWorks:
          "With `parent` links available, every tree edge is traversable in both directions, and the `visited` set ensures BFS never oscillates back across an already-explored edge.",
      },
      visual: {
        title: "Parent-Pointer Radial BFS on Example 1 (target=5, k=2)",
        caption: "Adding upward parent links lets BFS step radially from 5 to [6,2,3] (d=1) and [7,4,1] (d=2).",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 240,
          nodes: [
            { id: "n3", x: 180, y: 30, label: "3", sub: "d=1", highlight: "warn" },
            { id: "n5", x: 100, y: 90, label: "5", sub: "target (d=0)", highlight: "accent" },
            { id: "n1", x: 260, y: 90, label: "1", sub: "d=2", highlight: "success" },
            { id: "n6", x: 55, y: 150, label: "6", sub: "d=1", highlight: "warn" },
            { id: "n2", x: 145, y: 150, label: "2", sub: "d=1", highlight: "warn" },
            { id: "n0", x: 215, y: 150, label: "0" },
            { id: "n8", x: 305, y: 150, label: "8" },
            { id: "n7", x: 120, y: 210, label: "7", sub: "d=2", highlight: "success" },
            { id: "n4", x: 170, y: 210, label: "4", sub: "d=2", highlight: "success" },
          ],
          edges: [
            { from: "n3", to: "n5", label: "parent", dashed: true, highlight: true },
            { from: "n3", to: "n1", highlight: true },
            { from: "n5", to: "n6" },
            { from: "n5", to: "n2", highlight: true },
            { from: "n1", to: "n0" },
            { from: "n1", to: "n8" },
            { from: "n2", to: "n7", highlight: true },
            { from: "n2", to: "n4", highlight: true },
          ],
        },
        components: [
          {
            label: "Parent Map",
            desc: "Maps every node to its parent (`parent[5] = 3`) so traversal can walk upward.",
          },
          {
            label: "Visited Set",
            desc: "Prevents `3 -> 5` or `2 -> 5` from revisiting already-burned layers.",
          },
        ],
        walkthroughSteps: [
          "Pass 1: record parent pointers (`parent[5] = 3`, `parent[2] = 5`, etc.).",
          "Pass 2, layer 0: start BFS at `[5]`, mark 5 visited.",
          "Layer 1: expand to `[6, 2, 3]`. Layer 2: expand to `[7, 4, 1]` -> stop at `dist == 2` and collect `[7, 4, 1]`.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null || target == null`, return `[]`.",
          "Traverse from `root` to build a hash map `parent[child] = node` for every node.",
          "Start a BFS queue with `target` and mark `target` in `visited`.",
          "Repeat `k` times: pop all `sz` nodes at the current distance and push their unvisited `left`, `right`, and `parent` neighbors.",
          "Collect the `data` values of all nodes remaining in the queue.",
        ],
        pseudocode: `function distanceK(root, target, k):
    if root == null or target == null: return []
    parent <- map()
    buildParents(root, parent)
    q <- queue([target])
    visited <- set([target])
    dist <- 0
    while q not empty and dist < k:
        sz <- len(q)
        for i from 0 to sz - 1:
            curr <- q.pop()
            for nxt in [curr.left, curr.right, parent[curr]]:
                if nxt != null and nxt not in visited:
                    visited.add(nxt)
                    q.push(nxt)
        dist += 1
    return [node.data for node in q]`,
      },
      code: {
        cpp: `#include <queue>
#include <unordered_map>
#include <unordered_set>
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
    void buildParents(TreeNode* root, unordered_map<TreeNode*, TreeNode*>& parent) {
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            TreeNode* curr = q.front();
            q.pop();
            if (curr->left != nullptr) {
                parent[curr->left] = curr;
                q.push(curr->left);
            }
            if (curr->right != nullptr) {
                parent[curr->right] = curr;
                q.push(curr->right);
            }
        }
    }

public:
    vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
        vector<int> ans;
        if (root == nullptr || target == nullptr || k < 0) return ans;

        unordered_map<TreeNode*, TreeNode*> parent;
        buildParents(root, parent);

        queue<TreeNode*> q;
        unordered_set<TreeNode*> visited;
        q.push(target);
        visited.insert(target);

        int dist = 0;
        while (!q.empty() && dist < k) {
            int sz = static_cast<int>(q.size());
            for (int i = 0; i < sz; i++) {
                TreeNode* curr = q.front();
                q.pop();
                if (curr->left != nullptr && visited.find(curr->left) == visited.end()) {
                    visited.insert(curr->left);
                    q.push(curr->left);
                }
                if (curr->right != nullptr && visited.find(curr->right) == visited.end()) {
                    visited.insert(curr->right);
                    q.push(curr->right);
                }
                auto pit = parent.find(curr);
                if (pit != parent.end() && visited.find(pit->second) == visited.end()) {
                    visited.insert(pit->second);
                    q.push(pit->second);
                }
            }
            dist++;
        }

        while (!q.empty()) {
            ans.push_back(q.front()->data);
            q.pop();
        }
        return ans;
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
    private void buildParents(TreeNode root, Map<TreeNode, TreeNode> parent) {
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            TreeNode curr = q.poll();
            if (curr.left != null) {
                parent.put(curr.left, curr);
                q.offer(curr.left);
            }
            if (curr.right != null) {
                parent.put(curr.right, curr);
                q.offer(curr.right);
            }
        }
    }

    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        List<Integer> ans = new ArrayList<>();
        if (root == null || target == null || k < 0) return ans;

        Map<TreeNode, TreeNode> parent = new HashMap<>();
        buildParents(root, parent);

        Queue<TreeNode> q = new ArrayDeque<>();
        Set<TreeNode> visited = new HashSet<>();
        q.offer(target);
        visited.add(target);

        int dist = 0;
        while (!q.isEmpty() && dist < k) {
            int sz = q.size();
            for (int i = 0; i < sz; i++) {
                TreeNode curr = q.poll();
                if (curr.left != null && visited.add(curr.left)) {
                    q.offer(curr.left);
                }
                if (curr.right != null && visited.add(curr.right)) {
                    q.offer(curr.right);
                }
                TreeNode p = parent.get(curr);
                if (p != null && visited.add(p)) {
                    q.offer(p);
                }
            }
            dist++;
        }

        while (!q.isEmpty()) {
            ans.add(q.poll().data);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Stopping the `while` loop as soon as `dist == k` leaves exact distance-`k` nodes sitting in `q` (which also handles `k == 0` naturally).",
          "Keying `parent` and `visited` by `TreeNode` reference works regardless of node value ranges.",
        ],
        equivalenceNote:
          "Both C++ and Java build the parent map via BFS and then perform a `k`-layer radial BFS from `target`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Building the parent map visits `N` nodes and the radial BFS visits at most `N` nodes.",
        spaceExplanation:
          "Requires O(N) space for the `parent` hash map, `visited` hash set, and BFS queue.",
      },
    },
    optimized: {
      label: "Single-Pass DFS Distance Unwinding (O(H) Auxiliary Space)",
      intuition: {
        thinking:
          "Do we really need an O(N) hash map and visited set? Notice that every node at distance `k` from `target` is either `k` steps below `target`, or `k - d` steps away via an ancestor that is `d` steps above `target` (into the opposite child subtree).",
        coreIdea:
          "Write a DFS `distToTarget(node)` that returns the edge distance from `node` down to `target` (or `-1` if `target` is not in `node`'s subtree). When `node == target`, collect all descendants `k` steps below `target` and return `1` to `node`'s parent. When a child returns `d >= 0`: if `d == k`, record `node.data`; otherwise collect descendants `k - d - 1` steps down the *other* child, and return `d + 1`.",
        whyItWorks:
          "Because the recursion stack already tracks the ancestor chain from `root` to `target`, unwinding automatically knows every ancestor's distance `d` from `target` and only explores the sibling subtree—never re-entering the subtree containing `target`!",
        bruteForceBottleneck:
          "Allocates O(N) heap memory for a `parent` map, a `visited` hash set, and BFS queues even when the tree is balanced (`H = log N`).",
        eliminatedWork:
          "Eliminates the parent hash map, the `visited` set, and the second full-tree BFS by leveraging recursion unwinding for upward distances.",
        techniqueUsed: "Tree DFS + Ancestor Distance Unwinding",
        comparisonWithBruteForce:
          "Maintains O(N) time while slashing auxiliary space from O(N) hash maps/queues down to O(H) recursion stack.",
      },
      visual: {
        title: "DFS Distance Unwinding on Example 1 (target=5, k=2)",
        caption: "Node 5 collects down k=2 -> [7, 4], returns d=1 to root 3, which collects k-1-1=0 down right child -> [1].",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 240,
          nodes: [
            { id: "n3", x: 180, y: 30, label: "3", sub: "d=1 -> right(0)", highlight: "warn" },
            { id: "n5", x: 100, y: 90, label: "5", sub: "target (ret 1)", highlight: "accent" },
            { id: "n1", x: 260, y: 90, label: "1", sub: "collect(0)", highlight: "success" },
            { id: "n6", x: 55, y: 150, label: "6", highlight: "pruned" },
            { id: "n2", x: 145, y: 150, label: "2" },
            { id: "n0", x: 215, y: 150, label: "0", highlight: "pruned" },
            { id: "n8", x: 305, y: 150, label: "8", highlight: "pruned" },
            { id: "n7", x: 120, y: 210, label: "7", sub: "down(2)", highlight: "success" },
            { id: "n4", x: 170, y: 210, label: "4", sub: "down(2)", highlight: "success" },
          ],
          edges: [
            { from: "n3", to: "n5", label: "ret d=1", highlight: true },
            { from: "n3", to: "n1", label: "rem=0", highlight: true },
            { from: "n5", to: "n6" },
            { from: "n5", to: "n2", highlight: true },
            { from: "n1", to: "n0", dashed: true },
            { from: "n1", to: "n8", dashed: true },
            { from: "n2", to: "n7", highlight: true },
            { from: "n2", to: "n4", highlight: true },
          ],
        },
        components: [
          {
            label: "`collectDown(node, rem)`",
            desc: "Recursively harvests nodes at exact downward depth `rem`, pruning immediately when `rem == 0`.",
          },
          {
            label: "Sibling Redirection",
            desc: "When left child returns `d = 1` to node 3, `collectDown(3.right, 2 - 1 - 1)` collects `[1]` directly.",
          },
        ],
        walkthroughSteps: [
          "DFS reaches `5 == target`: calls `collectDown(5, 2)`, capturing `[7, 4]`, and returns `1` to root `3`.",
          "Root `3` receives `leftDist = 1 < k (2)`, so it calls `collectDown(3.right, 2 - 1 - 1 = 0)`, capturing `[1]`.",
          "Returns `[7, 4, 1]` with zero hash maps or visited sets.",
        ],
      },
      algorithm: {
        steps: [
          "Write `collectDown(node, rem, ans)`: if `node == null || rem < 0`, return; if `rem == 0`, add `node.data` and return; else recurse on `left` and `right` with `rem - 1`.",
          "Write `dfs(node, target, k, ans)` returning edge distance from `node` to `target` (or `-1` if absent).",
          "If `node == target`: call `collectDown(node, k, ans)` and return `1`.",
          "Recurse `leftDist = dfs(node.left)`. If `leftDist != -1`: if `leftDist == k`, add `node.data`; else `collectDown(node.right, k - leftDist - 1, ans)`; return `leftDist + 1`.",
          "Symmetrically handle `rightDist = dfs(node.right)`; if neither contains `target`, return `-1`.",
        ],
        pseudocode: `function collectDown(node, rem, ans):
    if node == null or rem < 0: return
    if rem == 0:
        ans.append(node.data)
        return
    collectDown(node.left, rem - 1, ans)
    collectDown(node.right, rem - 1, ans)

function dfs(node, target, k, ans):
    if node == null: return -1
    if node == target:
        collectDown(node, k, ans)
        return 1
    ld <- dfs(node.left, target, k, ans)
    if ld != -1:
        if ld == k: ans.append(node.data)
        else: collectDown(node.right, k - ld - 1, ans)
        return ld + 1
    rd <- dfs(node.right, target, k, ans)
    if rd != -1:
        if rd == k: ans.append(node.data)
        else: collectDown(node.left, k - rd - 1, ans)
        return rd + 1
    return -1`,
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
    void collectDown(TreeNode* node, int rem, vector<int>& ans) {
        if (node == nullptr || rem < 0) return;
        if (rem == 0) {
            ans.push_back(node->data);
            return;
        }
        collectDown(node->left, rem - 1, ans);
        collectDown(node->right, rem - 1, ans);
    }

    // Returns distance from node to target + 1 (distance to parent), or -1 if absent
    int dfs(TreeNode* node, TreeNode* target, int k, vector<int>& ans) {
        if (node == nullptr) return -1;
        if (node == target) {
            collectDown(node, k, ans);
            return 1;
        }

        int leftDist = dfs(node->left, target, k, ans);
        if (leftDist != -1) {
            if (leftDist == k) {
                ans.push_back(node->data);
            } else {
                collectDown(node->right, k - leftDist - 1, ans);
            }
            return leftDist + 1;
        }

        int rightDist = dfs(node->right, target, k, ans);
        if (rightDist != -1) {
            if (rightDist == k) {
                ans.push_back(node->data);
            } else {
                collectDown(node->left, k - rightDist - 1, ans);
            }
            return rightDist + 1;
        }
        return -1;
    }

public:
    vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
        vector<int> ans;
        if (root == nullptr || target == nullptr || k < 0) return ans;
        dfs(root, target, k, ans);
        return ans;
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
    private void collectDown(TreeNode node, int rem, List<Integer> ans) {
        if (node == null || rem < 0) return;
        if (rem == 0) {
            ans.add(node.data);
            return;
        }
        collectDown(node.left, rem - 1, ans);
        collectDown(node.right, rem - 1, ans);
    }

    private int dfs(TreeNode node, TreeNode target, int k, List<Integer> ans) {
        if (node == null) return -1;
        if (node == target) {
            collectDown(node, k, ans);
            return 1;
        }

        int leftDist = dfs(node.left, target, k, ans);
        if (leftDist != -1) {
            if (leftDist == k) {
                ans.add(node.data);
            } else {
                // Target is leftDist edges below node; remaining budget into right child is k - leftDist - 1
                collectDown(node.right, k - leftDist - 1, ans);
            }
            return leftDist + 1;
        }

        int rightDist = dfs(node.right, target, k, ans);
        if (rightDist != -1) {
            if (rightDist == k) {
                ans.add(node.data);
            } else {
                collectDown(node.left, k - rightDist - 1, ans);
            }
            return rightDist + 1;
        }
        return -1;
    }

    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        List<Integer> ans = new ArrayList<>();
        if (root == null || target == null || k < 0) return ans;
        dfs(root, target, k, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Returning `1` when `node == target` directly tells the parent `node`'s distance from `target` is `1` edge, so `k - leftDist - 1` accounts for the 1 edge from `node` to `node.right`.",
          "When `leftDist > k`, `k - leftDist - 1 < 0`, so `collectDown` exits immediately in O(1).",
        ],
        equivalenceNote:
          "Both C++ and Java use pure O(H)-stack recursion without any hash maps or visited sets.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) auxiliary (excluding output)",
        timeExplanation:
          "Each node is visited at most twice (once searching for `target`, and at most once in `collectDown` on the opposite sibling subtree).",
        spaceExplanation:
          "Uses only O(H) recursion call stack space—no parent hash map, no `visited` set, and no BFS queue.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Parent-pointer map + radial BFS",
          optimized: "DFS ancestor distance unwinding",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N) (parent map + visited set + queue)",
          optimized: "O(H) recursion stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Easy to extend to multi-source queries or graph-like problems",
          optimized: "Zero hash map overhead; optimal O(log N) space on balanced trees",
        },
        {
          parameter: "Limitations",
          bruteForce: "High constant heap allocation for hash tables",
          optimized: "Careful off-by-one distance arithmetic required during unwinding",
        },
      ],
      preferableReason:
        "DFS distance unwinding saves O(N) hash-map and visited-set memory while visiting each node in a single clean traversal.",
      tradeoffNote:
        "On a pathologically skewed tree (`H = N`), both use O(N) space; in that case, parent-map BFS avoids recursion stack overflow.",
    },
    takeaways: {
      keyConcept:
        "Nodes at distance `k` from `target` split cleanly into downward descendants of `target` (`k` edges down) and sibling-subtree descendants of ancestors at distance `d < k` above `target`.",
      algorithmicPattern: "Tree DFS / Ancestor Unwinding vs Parent-Pointer BFS",
      commonMistakes: [
        "Off-by-one error when stepping across an ancestor into its sibling child (`k - d - 1`, not `k - d`).",
        "Forgetting `k == 0`, which should return `[target.data]` immediately.",
      ],
      edgeCases: [
        "`k == 0` -> returns `[target.data]`.",
        "`k` larger than maximum possible distance from `target` -> returns `[]`.",
        "`target == root` -> only downward nodes at depth `k` exist.",
      ],
      interviewTips: [
        "State both approaches upfront: parent-map BFS (easy to code, O(N) space) and DFS unwinding (O(H) space, zero hash maps).",
        "Verify the `k - d - 1` formula aloud with a 3-node example (`root=3, left=5, right=1, k=2`).",
      ],
      relatedProblemIds: ["minimum-time-taken-to-burn-the-bt-from-a-given-node", "lca-in-bt"],
    },
  },
  {
    id: "minimum-time-taken-to-burn-the-bt-from-a-given-node",
    sequenceNumber: 299,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Minimum time taken to burn the BT from a given Node",
    difficulty: "Pro",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/minimum-time-taken-to-burn-the-bt-from-a-given-node",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/minimum-time-burn-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree with unique node values and an integer `start` identifying the node set on fire at `t = 0`, determine the minimum time (in seconds) required to burn the entire tree if fire spreads every second from any burning node to its left child, right child, and parent.",
      inputFormat:
        "Root `TreeNode` `root` and integer `start` (guaranteed to exist in the tree).",
      outputFormat:
        "Return a single integer equal to the total seconds until every node in the tree has burned.",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "-10^5 <= TreeNode.data <= 10^5",
        "All node values are unique and `start` is present in the tree.",
      ],
      examples: [
        {
          input: "root = [1, 2, 3, 4, null, 5, 6, null, 7], start = 1",
          output: "3",
          explanation:
            "At t=1 nodes 2 and 3 burn; at t=2 nodes 4, 5, 6 burn; at t=3 node 7 burns.",
        },
        {
          input: "root = [1, 2, 3, null, 5, null, 4], start = 4",
          output: "4",
          explanation:
            "Fire travels 4 -> 3 (1s) -> 1 (2s) -> 2 (3s) -> 5 (4s).",
        },
      ],
      starterSignatureNote:
        "C++: `int timeToBurnTree(TreeNode* root, int start)` | Java: `public int timeToBurnTree(TreeNode root, int start)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Parent Map + Multi-Directional BFS",
      intuition: {
        thinking:
          "Since fire spreads in 1 second across any edge—down to children or up to parents—the minimum burn time is simply the maximum shortest-path distance from `start` to any node in the tree, i.e., the number of BFS waves starting at `start`.",
        coreIdea:
          "Run an initial traversal to map `parent[child] = node` and locate the `TreeNode* startNode` whose `data == start`. Then run BFS from `startNode` with a `visited` set, incrementing `time` whenever at least one new neighbor ignites in a wave.",
        whyItWorks:
          "Unweighted BFS explores nodes in strictly increasing order of distance from `start`, so the last wave index equals the farthest node's distance in seconds.",
      },
      visual: {
        title: "Fire Spread Waves on Example 1 (start = 1)",
        caption: "Wave 0: {1}, Wave 1: {2,3}, Wave 2: {4,5,6}, Wave 3: {7} -> total 3 seconds.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 240,
          nodes: [
            { id: "n1", x: 180, y: 30, label: "1", sub: "t=0", highlight: "accent" },
            { id: "n2", x: 100, y: 90, label: "2", sub: "t=1", highlight: "warn" },
            { id: "n3", x: 260, y: 90, label: "3", sub: "t=1", highlight: "warn" },
            { id: "n4", x: 60, y: 150, label: "4", sub: "t=2", highlight: "warn" },
            { id: "n5", x: 220, y: 150, label: "5", sub: "t=2", highlight: "warn" },
            { id: "n6", x: 300, y: 150, label: "6", sub: "t=2", highlight: "warn" },
            { id: "n7", x: 90, y: 210, label: "7", sub: "t=3", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n3" },
            { from: "n2", to: "n4", highlight: true },
            { from: "n3", to: "n5" },
            { from: "n3", to: "n6" },
            { from: "n4", to: "n7", highlight: true },
          ],
        },
        components: [
          {
            label: "Parent Pointer Map",
            desc: "Allows BFS to climb upward when `start` is not the root (as in Example 2).",
          },
          {
            label: "Wave Ignition Flag",
            desc: "`burnedAny` increments `seconds` only when a wave actually ignites at least one unburned neighbor.",
          },
        ],
        walkthroughSteps: [
          "Pass 1: record parent links and locate `startNode` with `data == 1`.",
          "t=0: queue `[1]` ignites `{2, 3}` -> `seconds = 1`.",
          "t=1: `{2, 3}` ignite `{4, 5, 6}` -> `seconds = 2`.",
          "t=2: `{4, 5, 6}` ignite `{7}` -> `seconds = 3`; `{7}` ignites nothing -> return `3`.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `0`.",
          "Run BFS from `root` to build `parent[child] = curr` and find `startNode` with `data == start`.",
          "Initialize `q = [startNode]`, `visited = {startNode}`, and `seconds = 0`.",
          "While `q` is non-empty: iterate `sz` nodes, pushing unvisited `left`, `right`, and `parent` neighbors. If any node was pushed in this wave, increment `seconds`.",
          "Return `seconds`.",
        ],
        pseudocode: `function timeToBurnTree(root, start):
    if root == null: return 0
    parent <- map()
    startNode <- buildParentsAndFind(root, start, parent)
    q <- queue([startNode])
    visited <- set([startNode])
    seconds <- 0
    while q not empty:
        burned <- false
        for i from 0 to len(q) - 1:
            curr <- q.pop()
            for nxt in [curr.left, curr.right, parent[curr]]:
                if nxt != null and nxt not in visited:
                    visited.add(nxt)
                    q.push(nxt)
                    burned <- true
        if burned: seconds += 1
    return seconds`,
      },
      code: {
        cpp: `#include <queue>
#include <unordered_map>
#include <unordered_set>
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
    int timeToBurnTree(TreeNode* root, int start) {
        if (root == nullptr) return 0;

        unordered_map<TreeNode*, TreeNode*> parent;
        TreeNode* startNode = nullptr;

        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            TreeNode* curr = q.front();
            q.pop();
            if (curr->data == start) startNode = curr;
            if (curr->left != nullptr) {
                parent[curr->left] = curr;
                q.push(curr->left);
            }
            if (curr->right != nullptr) {
                parent[curr->right] = curr;
                q.push(curr->right);
            }
        }
        if (startNode == nullptr) return 0;

        unordered_set<TreeNode*> visited;
        q.push(startNode);
        visited.insert(startNode);
        int seconds = 0;

        while (!q.empty()) {
            int sz = static_cast<int>(q.size());
            bool burned = false;
            for (int i = 0; i < sz; i++) {
                TreeNode* curr = q.front();
                q.pop();
                if (curr->left != nullptr && visited.find(curr->left) == visited.end()) {
                    visited.insert(curr->left);
                    q.push(curr->left);
                    burned = true;
                }
                if (curr->right != nullptr && visited.find(curr->right) == visited.end()) {
                    visited.insert(curr->right);
                    q.push(curr->right);
                    burned = true;
                }
                auto pit = parent.find(curr);
                if (pit != parent.end() && visited.find(pit->second) == visited.end()) {
                    visited.insert(pit->second);
                    q.push(pit->second);
                    burned = true;
                }
            }
            if (burned) seconds++;
        }
        return seconds;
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
    public int timeToBurnTree(TreeNode root, int start) {
        if (root == null) return 0;

        Map<TreeNode, TreeNode> parent = new HashMap<>();
        TreeNode startNode = null;

        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            TreeNode curr = q.poll();
            if (curr.data == start) startNode = curr;
            if (curr.left != null) {
                parent.put(curr.left, curr);
                q.offer(curr.left);
            }
            if (curr.right != null) {
                parent.put(curr.right, curr);
                q.offer(curr.right);
            }
        }
        if (startNode == null) return 0;

        Set<TreeNode> visited = new HashSet<>();
        q.offer(startNode);
        visited.add(startNode);
        int seconds = 0;

        while (!q.isEmpty()) {
            int sz = q.size();
            boolean burned = false;
            for (int i = 0; i < sz; i++) {
                TreeNode curr = q.poll();
                if (curr.left != null && visited.add(curr.left)) {
                    q.offer(curr.left);
                    burned = true;
                }
                if (curr.right != null && visited.add(curr.right)) {
                    q.offer(curr.right);
                    burned = true;
                }
                TreeNode p = parent.get(curr);
                if (p != null && visited.add(p)) {
                    q.offer(p);
                    burned = true;
                }
            }
            if (burned) seconds++;
        }
        return seconds;
    }
}`,
        lineByLineNotes: [
          "Only incrementing `seconds` when `burned == true` guarantees the final empty wave of leaf nodes does not add an extra +1.",
          "Both passes reuse the same queue cleanly after the parent map is constructed.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical two-pass parent-map construction + BFS wave simulation.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Both the parent-mapping traversal and the fire-spread BFS process each node once.",
        spaceExplanation:
          "Stores the `parent` hash map, `visited` hash set, and BFS queue, each up to size `N`.",
      },
    },
    optimized: {
      label: "Single-Pass Height & Distance DFS (O(H) Space)",
      intuition: {
        thinking:
          "When fire starts at `start`, the farthest node is either below `start` (taking `max(lh, rh)` seconds) or reached by climbing up to an ancestor `A` at distance `d` from `start` and diving down `A`'s opposite subtree of height `h_other` (taking `d + h_other` seconds). One bottom-up DFS can compute both subtree heights and distances to `start` simultaneously!",
        coreIdea:
          "Let `dfs(node)` return `(hasStart, val)`: if `hasStart` is `false`, `val` is the node-count height `1 + max(lh, rh)`; if `hasStart` is `true`, `val` is the edge distance from `node` down to `start` (`1` when `node->data == start`, meaning 1 edge to its parent). At `node == start`, update `maxTime = max(maxTime, max(lh, rh))`; at an ancestor where `start` is in one child at distance `d`, update `maxTime = max(maxTime, d + otherHeight)`.",
        whyItWorks:
          "Every node in the tree belongs either to `start`'s subtree or to the opposite subtree of some ancestor `A` of `start`, so checking `max(lh, rh)` at `start` and `d + otherHeight` at every ancestor covers 100% of farthest-node paths in one pass.",
        bruteForceBottleneck:
          "Allocates O(N) hash map, visited set, and queue objects and performs two full tree traversals.",
        eliminatedWork:
          "Eliminates the parent map, visited set, and second traversal completely by computing heights and burn distances bottom-up in one DFS.",
        techniqueUsed: "Single-Pass Bottom-Up Tree DP / DFS",
        comparisonWithBruteForce:
          "Cuts traversals from 2 to 1 and reduces auxiliary memory from O(N) hash maps to O(H) recursion stack.",
      },
      visual: {
        title: "Single-Pass Bottom-Up DFS on Example 1 (start = 1)",
        caption: "At root 1 (`start`), left height = 3 and right height = 2, giving maxTime = max(3, 2) = 3.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 240,
          nodes: [
            { id: "n1", x: 180, y: 30, label: "1", sub: "start: max(3,2)=3", highlight: "success" },
            { id: "n2", x: 100, y: 90, label: "2", sub: "h=3", highlight: "accent" },
            { id: "n3", x: 260, y: 90, label: "3", sub: "h=2", highlight: "warn" },
            { id: "n4", x: 60, y: 150, label: "4", sub: "h=2" },
            { id: "n5", x: 220, y: 150, label: "5", sub: "h=1" },
            { id: "n6", x: 300, y: 150, label: "6", sub: "h=1" },
            { id: "n7", x: 90, y: 210, label: "7", sub: "h=1" },
          ],
          edges: [
            { from: "n1", to: "n2", label: "h=3", highlight: true },
            { from: "n1", to: "n3", label: "h=2" },
            { from: "n2", to: "n4", highlight: true },
            { from: "n3", to: "n5" },
            { from: "n3", to: "n6" },
            { from: "n4", to: "n7", highlight: true },
          ],
        },
        components: [
          {
            label: "Height Return `(false, h)`",
            desc: "Subtrees without `start` return their height `h` (number of nodes along longest downward path).",
          },
          {
            label: "Distance Return `(true, d)`",
            desc: "Subtrees containing `start` return `d`, the edge count from `start` up to the parent calling this subtree.",
          },
        ],
        walkthroughSteps: [
          "Left subtree under 2 returns `(false, 3)` (`2 -> 4 -> 7`).",
          "Right subtree under 3 returns `(false, 2)` (`3 -> 5` and `3 -> 6`).",
          "At `1 == start`: `ans = max(3, 2) = 3` and returns `(true, 1)`.",
        ],
      },
      algorithm: {
        steps: [
          "Maintain `ans = 0`. Define `dfs(node)` returning `(found, val)` (or encode `dist` as negative integers `<= -1` and heights as `>= 0`).",
          "If `node == null`, return `(false, 0)`.",
          "Recurse `L = dfs(node.left)` and `R = dfs(node.right)`.",
          "If `node.data == start`: `ans = max(ans, max(L.val, R.val))`; return `(true, 1)`.",
          "If `L.found`: `ans = max(ans, L.val + R.val)`; return `(true, L.val + 1)`. Symmetrically if `R.found`: `ans = max(ans, R.val + L.val)`; return `(true, R.val + 1)`.",
          "Otherwise return `(false, 1 + max(L.val, R.val))`.",
        ],
        pseudocode: `function timeToBurnTree(root, start):
    ans <- 0
    dfs(node):
        if node == null: return (false, 0)
        (lFound, lVal) <- dfs(node.left)
        (rFound, rVal) <- dfs(node.right)
        if node.data == start:
            ans <- max(ans, max(lVal, rVal))
            return (true, 1)
        if lFound:
            ans <- max(ans, lVal + rVal)
            return (true, lVal + 1)
        if rFound:
            ans <- max(ans, rVal + lVal)
            return (true, rVal + 1)
        return (false, 1 + max(lVal, rVal))
    dfs(root)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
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
    // Returns {containsStart, distToParentIfFound_else_subtreeHeight}
    pair<bool, int> dfs(TreeNode* node, int start, int& ans) {
        if (node == nullptr) return {false, 0};

        auto [lFound, lVal] = dfs(node->left, start, ans);
        auto [rFound, rVal] = dfs(node->right, start, ans);

        if (node->data == start) {
            ans = max(ans, max(lVal, rVal));
            return {true, 1};
        }
        if (lFound) {
            // Fire reaches node in lVal seconds, then burns right subtree of height rVal
            ans = max(ans, lVal + rVal);
            return {true, lVal + 1};
        }
        if (rFound) {
            ans = max(ans, rVal + lVal);
            return {true, rVal + 1};
        }
        return {false, 1 + max(lVal, rVal)};
    }

public:
    int timeToBurnTree(TreeNode* root, int start) {
        int ans = 0;
        dfs(root, start, ans);
        return ans;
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
    private int ans;

    // Non-negative return = subtree height; negative return = -(edge distance from start to parent)
    private int dfs(TreeNode node, int start) {
        if (node == null) return 0;

        int l = dfs(node.left, start);
        int r = dfs(node.right, start);

        if (node.data == start) {
            ans = Math.max(ans, Math.max(l, r));
            return -1;
        }
        if (l < 0) {
            int dist = -l;
            ans = Math.max(ans, dist + r);
            return -(dist + 1);
        }
        if (r < 0) {
            int dist = -r;
            ans = Math.max(ans, dist + l);
            return -(dist + 1);
        }
        return 1 + Math.max(l, r);
    }

    public int timeToBurnTree(TreeNode root, int start) {
        ans = 0;
        dfs(root, start);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Java encodes `found` cleanly in the sign bit (`< 0` means `start` was found in that subtree) to avoid allocating `Pair` objects at every node.",
          "When `rVal == 0` (empty opposite subtree), `lVal + 0` still correctly accounts for the ancestor `node` itself burning at `lVal` seconds.",
        ],
        equivalenceNote:
          "Both C++ and Java compute subtree heights and burn distances in a single postorder pass using O(H) stack space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack",
        timeExplanation: "Every node is visited exactly once in a single postorder DFS.",
        spaceExplanation:
          "Zero hash maps, sets, or queues are created; only recursion stack frames up to tree height `H` are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Parent-pointer map + wave BFS",
          optimized: "Single-pass bottom-up height & distance DFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) (2 traversals)",
          optimized: "O(N) (1 traversal)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N) (map + set + queue)",
          optimized: "O(H) recursion stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mirrors the physical burning waves",
          optimized: "Single pass with zero heap-allocated hash structures",
        },
        {
          parameter: "Limitations",
          bruteForce: "Requires extra memory and two traversals",
          optimized: "Recursive depth H can overflow stack on deep skewed trees (>10^4)",
        },
      ],
      preferableReason:
        "Single-pass DFS eliminates the parent hash map, visited set, and second traversal while achieving O(H) auxiliary space.",
      tradeoffNote:
        "This problem is closely related to 'Nodes at Distance K': if you need a full list of nodes at each timestamp use BFS, whereas for just the maximum time single-pass DFS is leaner.",
    },
    takeaways: {
      keyConcept:
        "Minimum burn time equals the maximum graph distance from `start` to any node, computable either via parent-map BFS or by combining `start`-distance and opposite-subtree heights in one DFS.",
      algorithmicPattern: "Tree DFS / Bottom-Up Diameter-Style DP",
      commonMistakes: [
        "Counting the final wave when the queue empties of leaves, causing an off-by-one answer (+1 too high).",
        "Confusing node-count height with edge distance when adding `dist + otherHeight`.",
      ],
      edgeCases: [
        "Single-node tree `[1], start = 1` -> returns `0` seconds.",
        "`start` is a leaf node (Example 2) -> fire must climb to root and down the other side.",
        "`start` is the root -> burn time equals `maxHeight(root) - 1`.",
      ],
      interviewTips: [
        "Point out how encoding `found` as a negative distance in Java avoids `N` heap allocations during DFS.",
        "Walk through Example 2 (`start = 4`) to verify `dist + oppositeHeight` gives `4`.",
      ],
      relatedProblemIds: ["print-all-nodes-at-a-distance-of-k-in-bt", "lca-in-bt"],
    },
  },
  {
    id: "count-total-nodes-in-a-complete-bt",
    sequenceNumber: 300,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Count total nodes in a complete BT",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/count-total-nodes-in-a-complete-bt",
      leetcodeUrl: "https://leetcode.com/problems/count-complete-tree-nodes/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/count-nodes-in-a-complete-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a complete binary tree—where every level except possibly the last is completely filled and all nodes in the last level are as far left as possible—return the total number of nodes in the tree.",
      inputFormat:
        "Root `TreeNode` `root` of a guaranteed complete binary tree.",
      outputFormat:
        "Return a single integer equal to the total count of nodes in the tree.",
      constraints: [
        "1 <= Number of Nodes <= 5 * 10^4",
        "-10^5 <= TreeNode.data <= 10^5",
        "The tree is guaranteed to be complete.",
      ],
      examples: [
        {
          input: "root = [1, 2, 3, 4, 5, 6]",
          output: "6",
          explanation:
            "Levels 0 and 1 have 1 + 2 = 3 nodes, and level 2 has 3 left-aligned nodes [4, 5, 6], totaling 6.",
        },
        {
          input: "root = [1, 2, 3, 4, 5, 6, 7, 8, 9]",
          output: "9",
          explanation: "There are 9 nodes across 4 levels.",
        },
      ],
      starterSignatureNote:
        "C++: `int countNodes(TreeNode* root)` | Java: `public int countNodes(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Full Binary Tree DFS Traversal",
      intuition: {
        thinking:
          "Ignoring the completeness property, we can count the nodes in any binary tree simply by summing `1 + count(left) + count(right)` recursively across every node.",
        coreIdea:
          "If `root == null`, return `0`; otherwise return `1 + countNodes(root.left) + countNodes(root.right)`.",
        whyItWorks:
          "Every node contributes `1` exactly once when its recursive frame executes.",
      },
      visual: {
        title: "Full O(N) Traversal on [1, 2, 3, 4, 5, 6]",
        caption: "Visits all 6 nodes individually without leveraging the complete-tree structure.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 170, y: 32, label: "1", sub: "+1", highlight: "accent" },
            { id: "n2", x: 95, y: 102, label: "2", sub: "+1", highlight: "warn" },
            { id: "n3", x: 245, y: 102, label: "3", sub: "+1", highlight: "warn" },
            { id: "n4", x: 55, y: 172, label: "4", sub: "+1", highlight: "success" },
            { id: "n5", x: 135, y: 172, label: "5", sub: "+1", highlight: "success" },
            { id: "n6", x: 205, y: 172, label: "6", sub: "+1", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n3", highlight: true },
            { from: "n2", to: "n4", highlight: true },
            { from: "n2", to: "n5", highlight: true },
            { from: "n3", to: "n6", highlight: true },
          ],
        },
        components: [
          {
            label: "Exhaustive Visit",
            desc: "Every single node (1 through 6) is visited and counted one by one.",
          },
          {
            label: "Missed Property",
            desc: "Does not recognize that subtree rooted at 2 is already a perfect binary tree of height 2 (3 nodes).",
          },
        ],
        walkthroughSteps: [
          "Visit node 1, recurse left into 2 -> 4 (1), 5 (1), returning 3.",
          "Recurse right into 3 -> 6 (1), returning 2.",
          "Sum `1 + 3 + 2 = 6` after visiting all 6 nodes.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `0`.",
          "Recursively compute `leftCount = countNodes(root.left)`.",
          "Recursively compute `rightCount = countNodes(root.right)`.",
          "Return `1 + leftCount + rightCount`.",
        ],
        pseudocode: `function countNodes(root):
    if root == null: return 0
    return 1 + countNodes(root.left) + countNodes(root.right)`,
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
    int countNodes(TreeNode* root) {
        if (root == nullptr) return 0;
        return 1 + countNodes(root->left) + countNodes(root->right);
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
    public int countNodes(TreeNode root) {
        if (root == null) return 0;
        return 1 + countNodes(root.left) + countNodes(root.right);
    }
}`,
        lineByLineNotes: [
          "Simple postorder recursion visits every node once in O(N) time.",
          "Because the tree is complete, height `H = floor(log2 N) + 1`, keeping stack space O(log N).",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical 2-line postorder node counting.",
      },
      complexity: {
        time: "O(N)",
        space: "O(log N)",
        timeExplanation: "Visits every node in the tree regardless of completeness.",
        spaceExplanation: "Recursion depth on a complete tree of `N` nodes is `O(log N)`.",
      },
    },
    optimized: {
      label: "Sub-Linear Complete Subtree Height Formula (O((log N)^2))",
      intuition: {
        thinking:
          "In a complete binary tree, if the leftmost path height `lh` equals the rightmost path height `rh`, that entire subtree MUST be a perfect (full) binary tree with `2^lh - 1` nodes—we can compute its size in O(1) without visiting its interior! And even when `lh != rh`, at least one of its two children (`left` or `right`) is guaranteed to be a perfect binary tree!",
        coreIdea:
          "Compute `lh` by following `left` pointers from `root` and `rh` by following `right` pointers from `root`. If `lh == rh`, return `(1 << lh) - 1`. Otherwise return `1 + countNodes(root.left) + countNodes(root.right)`.",
        whyItWorks:
          "Because the last level is packed strictly from left to right, the boundary where the last level ends falls inside only ONE of `root.left` or `root.right`. The other child always has `lh == rh` and terminates immediately via `(1 << h) - 1`.",
        bruteForceBottleneck:
          "Visits every single node (`O(N)` time), ignoring the O(log N)-height perfect-subtree shortcut.",
        eliminatedWork:
          "Prunes entire perfect subtrees in O(log N) boundary-walk steps, visiting at most `O(log N)` subtrees overall.",
        techniqueUsed: "Complete Binary Tree Boundary Height Pruning",
        comparisonWithBruteForce:
          "Improves time complexity from O(N) down to sub-linear O((log N)^2)—for N = 50,000, roughly ~250 operations instead of 50,000.",
      },
      visual: {
        title: "Perfect Subtree Pruning on [1, 2, 3, 4, 5, 6]",
        caption: "At root 1, lh=3 != rh=2 -> split; left subtree at 2 has lh=2 == rh=2 -> returns (1<<2)-1 = 3 immediately!",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 170, y: 32, label: "1", sub: "lh=3, rh=2", highlight: "accent" },
            { id: "n2", x: 95, y: 102, label: "2", sub: "lh=2==rh -> 3", highlight: "success" },
            { id: "n3", x: 245, y: 102, label: "3", sub: "lh=2, rh=1", highlight: "warn" },
            { id: "n4", x: 55, y: 172, label: "4", highlight: "pruned" },
            { id: "n5", x: 135, y: 172, label: "5", highlight: "pruned" },
            { id: "n6", x: 205, y: 172, label: "6", sub: "lh=1==rh -> 1", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n3", highlight: true },
            { from: "n2", to: "n4", dashed: true },
            { from: "n2", to: "n5", dashed: true },
            { from: "n3", to: "n6", highlight: true },
          ],
        },
        components: [
          {
            label: "Perfect Subtree at 2",
            desc: "Leftmost height = 2 and rightmost height = 2, so nodes 4 and 5 don't need recursive calls.",
          },
          {
            label: "Recursive Descent at 3",
            desc: "Node 3 has `lh=2, rh=1`, so it recurses to 6 (`1`) and `null` (`0`), giving `1 + 1 + 0 = 2`.",
          },
        ],
        walkthroughSteps: [
          "At 1: `lh = 3` (1->2->4), `rh = 2` (1->3). `3 != 2`, so compute `1 + count(2) + count(3)`.",
          "At 2: `lh = 2` (2->4), `rh = 2` (2->5). `lh == rh` -> return `(1 << 2) - 1 = 3` without visiting 4 or 5.",
          "At 3: `lh = 2`, `rh = 1` -> recurse on 6 (returns 1) and null (returns 0) -> `count(3) = 2`. Total = `1 + 3 + 2 = 6`.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `0`.",
          "Compute `lh` by walking `curr = curr.left` from `root` and counting steps.",
          "Compute `rh` by walking `curr = curr.right` from `root` and counting steps.",
          "If `lh == rh`, return `(1 << lh) - 1`.",
          "Otherwise, return `1 + countNodes(root.left) + countNodes(root.right)`.",
        ],
        pseudocode: `function leftHeight(node):
    h <- 0
    while node != null: h += 1; node <- node.left
    return h

function rightHeight(node):
    h <- 0
    while node != null: h += 1; node <- node.right
    return h

function countNodes(root):
    if root == null: return 0
    lh <- leftHeight(root)
    rh <- rightHeight(root)
    if lh == rh: return (1 << lh) - 1
    return 1 + countNodes(root.left) + countNodes(root.right)`,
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
private:
    int leftHeight(TreeNode* node) {
        int h = 0;
        while (node != nullptr) {
            h++;
            node = node->left;
        }
        return h;
    }

    int rightHeight(TreeNode* node) {
        int h = 0;
        while (node != nullptr) {
            h++;
            node = node->right;
        }
        return h;
    }

public:
    int countNodes(TreeNode* root) {
        if (root == nullptr) return 0;

        int lh = leftHeight(root);
        int rh = rightHeight(root);

        // If leftmost and rightmost paths match, subtree is a perfect binary tree
        if (lh == rh) {
            return (1 << lh) - 1;
        }
        return 1 + countNodes(root->left) + countNodes(root->right);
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
    private int leftHeight(TreeNode node) {
        int h = 0;
        while (node != null) {
            h++;
            node = node.left;
        }
        return h;
    }

    private int rightHeight(TreeNode node) {
        int h = 0;
        while (node != null) {
            h++;
            node = node.right;
        }
        return h;
    }

    public int countNodes(TreeNode root) {
        if (root == null) return 0;

        int lh = leftHeight(root);
        int rh = rightHeight(root);

        // Perfect binary tree of height lh has (2^lh - 1) nodes
        if (lh == rh) {
            return (1 << lh) - 1;
        }
        return 1 + countNodes(root.left) + countNodes(root.right);
    }
}`,
        lineByLineNotes: [
          "`(1 << lh) - 1` computes `2^lh - 1` in O(1); since `N <= 5 * 10^4`, `lh <= 16`, so bit shifting never overflows signed 32-bit integers.",
          "At every split (`lh != rh`), one child immediately terminates at `lh == rh`, guaranteeing at most `O(log N)` active recursion levels.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical `O((log N)^2)` complete-tree height pruning.",
      },
      complexity: {
        time: "O((log N)^2)",
        space: "O(log N)",
        timeExplanation:
          "At most `O(log N)` recursive calls descend along the boundary path (because one child always short-circuits as a perfect tree), and each call spends `O(log N)` measuring `lh` and `rh`.",
        spaceExplanation: "Maximum recursion depth equals tree height `O(log N)`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Full O(N) DFS traversal",
          optimized: "Leftmost/rightmost height check + perfect-subtree formula",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O((log N)^2)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(log N)",
          optimized: "O(log N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works on any arbitrary binary tree",
          optimized: "Dramatically faster on large complete trees (sub-linear time)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Linear time even when tree is huge",
          optimized: "Relies strictly on the completeness invariant",
        },
      ],
      preferableReason:
        "Leveraging `lh == rh -> (1 << lh) - 1` achieves sub-linear O((log N)^2) time, the defining optimization expected for this problem.",
      tradeoffNote:
        "If a tree is NOT guaranteed to be complete, you must fall back to O(N) traversal because `lh == rh` no longer implies a full interior.",
    },
    takeaways: {
      keyConcept:
        "In a complete binary tree, at every split (`lh != rh`), at least one of the two subtrees is perfect (`lh == rh`) and resolves in O(log N) via `2^h - 1`.",
      algorithmicPattern: "Divide & Conquer / Structural Property Pruning",
      commonMistakes: [
        "Using `1 << lh - 1` without parentheses (in C++/Java `-` has higher precedence than `<<`, producing `1 << (lh - 1)`!).",
        "Applying this shortcut to non-complete binary trees.",
      ],
      edgeCases: [
        "Empty tree -> `0`.",
        "Single node `[1]` -> `lh = 1, rh = 1 -> (1 << 1) - 1 = 1`.",
        "Perfect binary tree `[1, 2, 3, 4, 5, 6, 7]` -> terminates immediately at root with `7`.",
      ],
      interviewTips: [
        "Prove the `O((log N)^2)` bound clearly: at each level only ONE child can have `lh != rh`, so the recursion tree is effectively a single path of length `log N`.",
        "Always parenthesize `(1 << lh) - 1` cleanly.",
      ],
      relatedProblemIds: ["maximum-width-of-bt", "serialize-and-de-serialize-bt"],
    },
  },
  {
    id: "flatten-binary-tree-to-linked-list",
    sequenceNumber: 301,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Flatten Binary Tree to Linked List",
    difficulty: "Pro",
    topicTags: ["Binary Trees", "Linked List", "Stack & Queues"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/flatten-binary-tree-to-linked-list",
      leetcodeUrl: "https://leetcode.com/problems/flatten-binary-tree-to-linked-list/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/flatten-binary-tree-to-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, rearrange the existing nodes in place into a right-skewed linked list matching the tree's preorder traversal (`Root -> Left -> Right`), setting every node's `left` pointer to `null` and `right` pointer to the next node in preorder without allocating new nodes.",
      inputFormat:
        "Root `TreeNode` `root` where each node stores `int val`, `TreeNode left`, and `TreeNode right`.",
      outputFormat:
        "Modify the tree in place (`void` return) so traversing `right` pointers yields the preorder sequence and every `left` is `null`.",
      constraints: [
        "0 <= Number of Nodes <= 2000",
        "-100 <= TreeNode.val <= 100",
      ],
      examples: [
        {
          input: "root = [1, 2, 5, 3, 4, null, 6]",
          output: "[1, null, 2, null, 3, null, 4, null, 5, null, 6]",
          explanation:
            "Preorder is 1 -> 2 -> 3 -> 4 -> 5 -> 6, which becomes the chain of `right` pointers with all `left` pointers null.",
        },
        {
          input: "root = []",
          output: "[]",
          explanation: "An empty tree remains empty.",
        },
      ],
      starterSignatureNote:
        "C++: `void flatten(TreeNode* root)` | Java: `public void flatten(TreeNode root)` — note this problem uses `TreeNode.val` (not `data`).",
    },
    bruteForce: {
      label: "Preorder Node Collection + Linear Re-Linking",
      intuition: {
        thinking:
          "If we do not have to rewire pointers on the fly, we can simply record every `TreeNode` pointer in preorder into an auxiliary array and then wire `nodes[i].left = null` and `nodes[i].right = nodes[i + 1]` in one simple loop.",
        coreIdea:
          "Run standard recursive preorder DFS storing `TreeNode*` references into `nodes`. Then iterate `i` from `0` to `nodes.size() - 2`, setting `nodes[i].left = nullptr` and `nodes[i].right = nodes[i + 1]`, and clear `nodes.back().left = nodes.back().right = nullptr`.",
        whyItWorks:
          "Because `nodes` already stores the exact original `TreeNode` pointers in preorder, overwriting `left` and `right` afterwards cannot corrupt any unvisited pointers.",
      },
      visual: {
        title: "Preorder Collection & Re-Linking on [1, 2, 5, 3, 4, null, 6]",
        caption: "Collect [1, 2, 3, 4, 5, 6] first, then chain right pointers linearly.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 32, label: "1", sub: "#1", highlight: "accent" },
            { id: "n2", x: 100, y: 102, label: "2", sub: "#2", highlight: "warn" },
            { id: "n5", x: 260, y: 102, label: "5", sub: "#5", highlight: "success" },
            { id: "n3", x: 60, y: 172, label: "3", sub: "#3", highlight: "warn" },
            { id: "n4", x: 140, y: 172, label: "4", sub: "#4", highlight: "warn" },
            { id: "n6", x: 300, y: 172, label: "6", sub: "#6", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n5" },
            { from: "n2", to: "n3", highlight: true },
            { from: "n2", to: "n4" },
            { from: "n5", to: "n6", highlight: true },
          ],
        },
        components: [
          {
            label: "Preorder Node Array",
            desc: "Holds `[1, 2, 3, 4, 5, 6]` pointers so original child links can be safely overwritten.",
          },
          {
            label: "Pointer Pass",
            desc: "Sets `nodes[i].left = null` and `nodes[i].right = nodes[i + 1]` for every consecutive pair.",
          },
        ],
        walkthroughSteps: [
          "Preorder DFS pushes pointers `[1, 2, 3, 4, 5, 6]` into `nodes`.",
          "Loop `i = 0..4`: wire `1->2->3->4->5->6` via `right` and null out every `left`.",
          "Null out `6->left` and `6->right` to terminate the list.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return.",
          "Collect all `TreeNode` references into `nodes` using preorder DFS (`node`, `left`, `right`).",
          "For `i` from `0` to `nodes.size() - 2`, set `nodes[i].left = null` and `nodes[i].right = nodes[i + 1]`.",
          "Set `nodes.back().left = null` and `nodes.back().right = null`.",
        ],
        pseudocode: `function flatten(root):
    if root == null: return
    nodes <- []
    preorder(node):
        if node == null: return
        nodes.append(node)
        preorder(node.left)
        preorder(node.right)
    preorder(root)
    for i from 0 to len(nodes) - 2:
        nodes[i].left <- null
        nodes[i].right <- nodes[i + 1]
    nodes[last].left <- null
    nodes[last].right <- null`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_VAL_DEFINED
#define DSA_TREENODE_VAL_DEFINED
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void preorder(TreeNode* node, vector<TreeNode*>& nodes) {
        if (node == nullptr) return;
        nodes.push_back(node);
        preorder(node->left, nodes);
        preorder(node->right, nodes);
    }

public:
    void flatten(TreeNode* root) {
        if (root == nullptr) return;
        vector<TreeNode*> nodes;
        preorder(root, nodes);

        for (size_t i = 0; i + 1 < nodes.size(); i++) {
            nodes[i]->left = nullptr;
            nodes[i]->right = nodes[i + 1];
        }
        nodes.back()->left = nullptr;
        nodes.back()->right = nullptr;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * class TreeNode {
 *     int val;
 *     TreeNode left, right;
 *     TreeNode(int x) { val = x; }
 * }
 */

class Solution {
    private void preorder(TreeNode node, List<TreeNode> nodes) {
        if (node == null) return;
        nodes.add(node);
        preorder(node.left, nodes);
        preorder(node.right, nodes);
    }

    public void flatten(TreeNode root) {
        if (root == null) return;
        List<TreeNode> nodes = new ArrayList<>();
        preorder(root, nodes);

        for (int i = 0; i + 1 < nodes.size(); i++) {
            TreeNode curr = nodes.get(i);
            curr.left = null;
            curr.right = nodes.get(i + 1);
        }
        TreeNode last = nodes.get(nodes.size() - 1);
        last.left = null;
        last.right = null;
    }
}`,
        lineByLineNotes: [
          "Uses `TreeNode.val` (not `data`) matching the problem's exact starter definition.",
          "No new `TreeNode` instances are allocated—only pointers to existing nodes are stored and re-linked.",
        ],
        equivalenceNote:
          "Both C++ and Java gather existing node references in preorder and rewire `left`/`right` pointers in a linear pass.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "One O(N) preorder traversal plus one O(N) re-linking loop.",
        spaceExplanation:
          "Stores all `N` node pointers in an auxiliary vector/list plus O(H) recursion stack.",
      },
    },
    optimized: {
      label: "Morris-Style In-Place Rewiring (O(1) Auxiliary Space)",
      intuition: {
        thinking:
          "In preorder traversal, after finishing the entire `curr.left` subtree, the very next node visited is `curr.right`. Where does `curr.left` end in preorder? At the rightmost node of `curr.left`! So we can splice `curr.right` directly onto that rightmost node's `right` pointer, move `curr.left` to `curr.right`, and advance `curr = curr.right` in strict O(1) space!",
        coreIdea:
          "Initialize `curr = root`. While `curr != null`: if `curr.left != null`, find the rightmost node `pred` in `curr.left`; link `pred.right = curr.right`, move `curr.right = curr.left`, and set `curr.left = null`. Then advance `curr = curr.right`.",
        whyItWorks:
          "Every node `curr` attaches its right subtree after the last preorder node of its left subtree before moving `curr` into `curr.left`, preserving exact preorder order across all depths without any stack or recursion.",
        bruteForceBottleneck:
          "Stores all `N` node pointers in an array and uses O(H) recursion stack space.",
        eliminatedWork:
          "Eliminates both the `O(N)` node list and `O(H)` call stack by splicing `curr.right` directly onto the left subtree's rightmost tail.",
        techniqueUsed: "Morris-Style In-Place Pointer Splicing",
        comparisonWithBruteForce:
          "Keeps O(N) time while cutting auxiliary space from O(N) down to strict O(1).",
      },
      visual: {
        title: "Morris-Style Preorder Splice on [1, 2, 5, 3, 4, null, 6]",
        caption: "At node 1, rightmost node of left subtree is 4; splice 4 -> 5, move 2 to 1.right, and null 1.left.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 32, label: "1", sub: "curr", highlight: "accent" },
            { id: "n2", x: 100, y: 102, label: "2", sub: "moves to 1.R", highlight: "warn" },
            { id: "n5", x: 260, y: 102, label: "5", sub: "spliced after 4", highlight: "success" },
            { id: "n3", x: 60, y: 172, label: "3" },
            { id: "n4", x: 140, y: 172, label: "4", sub: "pred", highlight: "success" },
            { id: "n6", x: 300, y: 172, label: "6" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n5", dashed: true },
            { from: "n2", to: "n3" },
            { from: "n2", to: "n4" },
            { from: "n4", to: "n5", label: "splice", dashed: true, highlight: true },
            { from: "n5", to: "n6" },
          ],
        },
        components: [
          {
            label: "Rightmost Tail (`pred`)",
            desc: "Found by walking `pred = curr.left` rightward until `pred.right == null`.",
          },
          {
            label: "Subtree Rotation",
            desc: "Sets `pred.right = curr.right`, `curr.right = curr.left`, and `curr.left = null`.",
          },
        ],
        walkthroughSteps: [
          "At `curr = 1`: `pred` of left subtree is `4`. Link `4.right = 5`, set `1.right = 2`, `1.left = null`.",
          "Advance `curr = 2`: `pred` of left subtree is `3`. Link `3.right = 4`, set `2.right = 3`, `2.left = null`.",
          "Advance through `3 -> 4 -> 5 -> 6` (all have `left == null`), yielding `1->2->3->4->5->6`.",
        ],
      },
      algorithm: {
        steps: [
          "Set `curr = root`.",
          "While `curr != null`: if `curr.left != null`, set `pred = curr.left` and walk `pred = pred.right` until `pred.right == null`.",
          "Splice `pred.right = curr.right`, move `curr.right = curr.left`, and clear `curr.left = null`.",
          "Advance `curr = curr.right`.",
        ],
        pseudocode: `function flatten(root):
    curr <- root
    while curr != null:
        if curr.left != null:
            pred <- curr.left
            while pred.right != null:
                pred <- pred.right
            pred.right <- curr.right
            curr.right <- curr.left
            curr.left <- null
        curr <- curr.right`,
      },
      code: {
        cpp: `#ifndef DSA_TREENODE_VAL_DEFINED
#define DSA_TREENODE_VAL_DEFINED
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    void flatten(TreeNode* root) {
        TreeNode* curr = root;
        while (curr != nullptr) {
            if (curr->left != nullptr) {
                TreeNode* pred = curr->left;
                while (pred->right != nullptr) {
                    pred = pred->right;
                }
                // Splice right subtree after the rightmost node of left subtree
                pred->right = curr->right;
                curr->right = curr->left;
                curr->left = nullptr;
            }
            curr = curr->right;
        }
    }
};`,
        java: `/**
 * Definition for a binary tree node.
 * class TreeNode {
 *     int val;
 *     TreeNode left, right;
 *     TreeNode(int x) { val = x; }
 * }
 */

class Solution {
    public void flatten(TreeNode root) {
        TreeNode curr = root;
        while (curr != null) {
            if (curr.left != null) {
                TreeNode pred = curr.left;
                while (pred.right != null) {
                    pred = pred.right;
                }
                // Attach original right subtree to tail of left subtree
                pred.right = curr.right;
                curr.right = curr.left;
                curr.left = null;
            }
            curr = curr.right;
        }
    }
}`,
        lineByLineNotes: [
          "Unlike Morris traversal (which restores temporary threads), here `pred->right = curr->right` is a permanent splice in the flattened list.",
          "Each node is visited at most twice (once by `curr` and at most once by a `pred` scan), keeping total time strictly O(N).",
        ],
        equivalenceNote:
          "Both C++ and Java flatten the binary tree in place in O(N) time and O(1) auxiliary space using `TreeNode.val`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "The outer loop moves `curr` rightward `N` times, and the inner `pred` pointer walks each right-leaning edge at most once across the entire run.",
        spaceExplanation: "Uses only two pointer variables (`curr` and `pred`) with zero recursion or stacks.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Preorder array collection + pointer relink",
          optimized: "Morris-style in-place right-tail splicing",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Very simple to write and verify",
          optimized: "True O(1) extra memory; meets the LC follow-up requirement",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates O(N) extra array + O(H) stack",
          optimized: "Mutates pointers destructively during traversal",
        },
      ],
      preferableReason:
        "Morris-style splicing achieves O(N) time and strict O(1) auxiliary space directly in place without recursion or stacks.",
      tradeoffNote:
        "Reverse-postorder recursion (`right -> left -> root` with a `prev` pointer) is another clean option taking O(H) stack space, whereas Morris splicing eliminates even the stack.",
    },
    takeaways: {
      keyConcept:
        "The rightmost node of `curr.left` is the immediate preorder predecessor of `curr.right`, allowing O(1)-space in-place splicing.",
      algorithmicPattern: "Morris-Style In-Place Tree Transformation",
      commonMistakes: [
        "Forgetting to set `curr.left = null` after moving `curr.left` to `curr.right`.",
        "Using `node.data` instead of `node.val` on this specific problem's `TreeNode` definition.",
      ],
      edgeCases: [
        "Empty tree `root == null` -> returns immediately without dereferencing.",
        "Single node `[0]` -> stays `[0]`.",
        "Already right-skewed tree -> `curr.left` is always `null`, passes through in N steps.",
      ],
      interviewTips: [
        "Explain the amortized O(N) argument for the `while (pred.right != null)` loop: once a node is traversed by `pred`, it lies on the main right spine and is never traversed by another `pred` scan.",
        "Also mention the reverse-postorder (`right, left, root` + `prev`) alternative if asked for a recursive solution.",
      ],
      relatedProblemIds: ["morris-preorder-traversal-", "morris-inorder-traversal-"],
    },
  },
  {
    id: "requirements-needed-to-construct-a-unique-bt",
    sequenceNumber: 302,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--construction-problems",
    topicTitle: "Construction Problems",
    title: "Requirements needed to construct a unique BT",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/requirements-needed-to-construct-a-unique-bt",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/requirements-needed-to-construct-a-unique-binary-tree",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given two integers `a` and `b` representing standard binary tree traversal types (`1` = Preorder, `2` = Inorder, `3` = Postorder), return `true` if the pair of traversals is sufficient to reconstruct a unique binary tree (with distinct node values), and `false` otherwise.",
      inputFormat:
        "Two integers `a` and `b` in `{1, 2, 3}`, where `1` denotes Preorder, `2` denotes Inorder, and `3` denotes Postorder.",
      outputFormat:
        "Return a boolean (`true` or `false`) indicating whether a unique binary tree can be reconstructed from traversals `a` and `b`.",
      constraints: [
        "1 <= a, b <= 3",
      ],
      examples: [
        {
          input: "a = 1, b = 2",
          output: "true",
          explanation:
            "Preorder (1) identifies the root of each subtree, and Inorder (2) partitions the remaining nodes into exact left and right subtrees.",
        },
        {
          input: "a = 2, b = 2",
          output: "false",
          explanation:
            "Two identical Inorder traversals carry no root-position information, so multiple distinct tree shapes share the same Inorder.",
        },
      ],
      starterSignatureNote:
        "C++: `bool uniqueBinaryTree(int a, int b)` | Java: `public boolean uniqueBinaryTree(int a, int b)`.",
    },
    bruteForce: {
      label: "Explicit Valid-Pair Table Lookup",
      intuition: {
        thinking:
          "Since there are only `3 x 3 = 9` possible ordered pairs `(a, b)` of traversal codes, we can enumerate the exact pairs known to yield a unique binary tree—namely `{Preorder, Inorder}` and `{Postorder, Inorder}` in either order—and scan that lookup list.",
        coreIdea:
          "Store the four valid pairs `{(1, 2), (2, 1), (2, 3), (3, 2)}` in a small table/array and iterate over it, returning `true` if `(a, b)` matches any entry and `false` otherwise.",
        whyItWorks:
          "Preorder+Postorder alone cannot disambiguate a single-child node (left child vs right child produce identical Preorder and Postorder), and identical traversals provide only one constraint; thus only the four listed pairs containing Inorder paired with a different traversal are valid.",
      },
      visual: {
        title: "Why Preorder (1) + Inorder (2) Uniquely Fixes Root & Subtrees",
        caption: "Preorder = [1, 2, 3], Inorder = [2, 1, 3] forces root 1 with left child 2 and right child 3.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 190,
          nodes: [
            { id: "n1", x: 160, y: 40, label: "1", sub: "Pre[0] = Root", highlight: "accent" },
            { id: "n2", x: 85, y: 130, label: "2", sub: "In left of 1", highlight: "success" },
            { id: "n3", x: 235, y: 130, label: "3", sub: "In right of 1", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", label: "L", highlight: true },
            { from: "n1", to: "n3", label: "R", highlight: true },
          ],
        },
        components: [
          {
            label: "Root Locator (Pre/Post)",
            desc: "Preorder places the root first; Postorder places the root last.",
          },
          {
            label: "Subtree Splitter (Inorder)",
            desc: "Inorder separates all left-subtree elements before the root from all right-subtree elements after it.",
          },
        ],
        walkthroughSteps: [
          "Receive pair `(a=1, b=2)` representing Preorder and Inorder.",
          "Scan the valid table `[(1,2), (2,1), (2,3), (3,2)]`.",
          "Match found at `(1, 2)` -> return `true`.",
        ],
      },
      algorithm: {
        steps: [
          "Define the list of valid pairs `valid = [(1, 2), (2, 1), (2, 3), (3, 2)]`.",
          "Loop over each `(x, y)` in `valid`.",
          "If `a == x && b == y`, return `true`.",
          "After the loop ends without a match, return `false`.",
        ],
        pseudocode: `function uniqueBinaryTree(a, b):
    valid <- [(1, 2), (2, 1), (2, 3), (3, 2)]
    for (x, y) in valid:
        if a == x and b == y:
            return true
    return false`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    bool uniqueBinaryTree(int a, int b) {
        const vector<pair<int, int>> validPairs = {
            {1, 2}, {2, 1}, {2, 3}, {3, 2}
        };
        for (const auto& p : validPairs) {
            if (p.first == a && p.second == b) {
                return true;
            }
        }
        return false;
    }
};`,
        java: `class Solution {
    public boolean uniqueBinaryTree(int a, int b) {
        int[][] validPairs = {{1, 2}, {2, 1}, {2, 3}, {3, 2}};
        for (int[] pair : validPairs) {
            if (pair[0] == a && pair[1] == b) {
                return true;
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Enumerating the 4 valid pairs directly encodes the graph-theoretic constraint without needing tree construction.",
          "Both `(1, 3)` (Preorder + Postorder) and `(x, x)` (duplicate traversals) are excluded cleanly.",
        ],
        equivalenceNote:
          "Both C++ and Java check `(a, b)` against the four valid traversal pairs.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation: "Checks at most 4 fixed pairs regardless of input.",
        spaceExplanation: "Uses a constant 4-element pair array.",
      },
    },
    optimized: {
      label: "Direct Invariant Formula (Inorder + Distinct Other)",
      intuition: {
        thinking:
          "Instead of allocating and looping over a table of pairs, notice the exact structural rule: reconstructing a unique arbitrary binary tree requires knowing BOTH the subtree root (given by Preorder `1` or Postorder `3`) AND how nodes split between left and right subtrees (given ONLY by Inorder `2`).",
        coreIdea:
          "Return `true` iff `a != b` and at least one of `a` or `b` equals `2` (while both lie in `[1, 3]`), i.e., `(a != b) && (a == 2 || b == 2)`.",
        whyItWorks:
          "Whenever one traversal is `2` (Inorder) and the other is distinct (`1` or `3`), we can recursively pick the root from Preorder/Postorder and split left/right subtrees in Inorder; without Inorder (`{1, 3}`), a tree like `1 -> left 2` vs `1 -> right 2` has identical Preorder `[1, 2]` and Postorder `[2, 1]`.",
        bruteForceBottleneck:
          "Allocates a pair list/vector on the stack/heap and iterates over 4 cases.",
        eliminatedWork:
          "Eliminates the lookup array and loop completely in favor of a single branchless boolean expression.",
        techniqueUsed: "Algebraic / Structural Invariant Check",
        comparisonWithBruteForce:
          "Reduces runtime to a single constant-time predicate with zero array allocation.",
      },
      visual: {
        title: "Ambiguity Counterexample Without Inorder: Preorder=[1,2], Postorder=[2,1]",
        caption: "Both `1 -> left(2)` and `1 -> right(2)` share Preorder [1,2] and Postorder [2,1]; only Inorder distinguishes them.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 190,
          nodes: [
            { id: "rA", x: 95, y: 40, label: "1", sub: "Tree A", highlight: "accent" },
            { id: "cA", x: 55, y: 130, label: "2", sub: "In=[2,1]", highlight: "warn" },
            { id: "rB", x: 245, y: 40, label: "1", sub: "Tree B", highlight: "accent" },
            { id: "cB", x: 285, y: 130, label: "2", sub: "In=[1,2]", highlight: "success" },
          ],
          edges: [
            { from: "rA", to: "cA", label: "left", highlight: true },
            { from: "rB", to: "cB", label: "right", highlight: true },
          ],
        },
        components: [
          {
            label: "Left-Child Ambiguity",
            desc: "Tree A (`1->left=2`) and Tree B (`1->right=2`) produce identical Preorder `[1,2]` and Postorder `[2,1]`.",
          },
          {
            label: "Inorder Disambiguation",
            desc: "Inorder is `[2,1]` for Tree A vs `[1,2]` for Tree B, making `a == 2 || b == 2` (with `a != b`) mandatory.",
          },
        ],
        walkthroughSteps: [
          "Check `a != b`: for `(1, 2)`, `1 != 2` is true.",
          "Check `a == 2 || b == 2`: `b == 2` is true.",
          "Both `a, b` are in `[1, 3]` -> return `true` in O(1) without loops.",
        ],
      },
      algorithm: {
        steps: [
          "Verify `a` and `b` are valid traversal codes (`1 <= a, b <= 3`).",
          "Check whether `a != b` and `(a == 2 || b == 2)`.",
          "Return the boolean result directly.",
        ],
        pseudocode: `function uniqueBinaryTree(a, b):
    return (1 <= a <= 3) and (1 <= b <= 3) and (a != b) and (a == 2 or b == 2)`,
      },
      code: {
        cpp: `class Solution {
public:
    bool uniqueBinaryTree(int a, int b) {
        if (a < 1 || a > 3 || b < 1 || b > 3) return false;
        // Unique reconstruction requires Inorder (2) paired with Preorder (1) or Postorder (3)
        return (a != b) && (a == 2 || b == 2);
    }
};`,
        java: `class Solution {
    public boolean uniqueBinaryTree(int a, int b) {
        if (a < 1 || a > 3 || b < 1 || b > 3) return false;
        // Inorder (2) plus one root-identifying traversal (1 or 3) uniquely defines the tree
        return (a != b) && (a == 2 || b == 2);
    }
}`,
        lineByLineNotes: [
          "Checking `a != b` immediately rejects `(2, 2)`, `(1, 1)`, and `(3, 3)`.",
          "Checking `a == 2 || b == 2` rejects `(1, 3)` and `(3, 1)` because Preorder + Postorder cannot distinguish single-child orientation.",
        ],
        equivalenceNote:
          "Both C++ and Java evaluate the exact same constant-time boolean invariant.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation: "Performs only primitive integer comparisons.",
        spaceExplanation: "Uses zero extra memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "4-pair lookup table scan",
          optimized: "Direct boolean invariant predicate",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(1) (up to 4 iterations)",
          optimized: "O(1) (single conditional)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) (4-element table)",
          optimized: "O(1) (zero allocation)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Explicitly lists every valid combination",
          optimized: "Zero heap/array allocation; directly expresses the mathematical rule",
        },
        {
          parameter: "Limitations",
          bruteForce: "Unnecessary array construction per call",
          optimized: "Relies on encoding `1=Pre, 2=In, 3=Post`",
        },
      ],
      preferableReason:
        "The direct predicate `(a != b) && (a == 2 || b == 2)` captures the fundamental theorem of binary tree reconstruction in one zero-allocation expression.",
      tradeoffNote:
        "Interesting follow-up: if the tree is guaranteed to be a *full* binary tree (every internal node has 0 or 2 children), then Preorder + Postorder CAN reconstruct it uniquely!",
    },
    takeaways: {
      keyConcept:
        "For general binary trees, Inorder is mandatory to split left vs right subtrees, and a distinct root-giving traversal (Preorder or Postorder) is needed to pick each root.",
      algorithmicPattern: "Tree Reconstruction Theory / Invariant Predicate",
      commonMistakes: [
        "Assuming Preorder + Postorder `(1, 3)` uniquely defines any binary tree (it fails whenever a node has only one child).",
        "Allowing `(2, 2)` by only checking `a == 2 || b == 2` without `a != b`.",
      ],
      edgeCases: [
        "`(1, 3)` or `(3, 1)` -> `false` (ambiguous single-child orientation).",
        "`(2, 2)` -> `false` (no root order information).",
        "`(2, 3)` or `(3, 2)` -> `true`.",
      ],
      interviewTips: [
        "Always draw the 2-node counterexample (`1->left=2` vs `1->right=2`) to prove why Preorder + Postorder is ambiguous.",
        "Mention the Full Binary Tree exception where `(1, 3)` becomes unique.",
      ],
      relatedProblemIds: [
        "construct-a-bt-from-preorder-and-inorder",
        "construct-a-bt-from-postorder-and-inorder",
      ],
    },
  },
  {
    id: "construct-a-bt-from-preorder-and-inorder",
    sequenceNumber: 303,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--construction-problems",
    topicTitle: "Construction Problems",
    title: "Construct a BT from Preorder and Inorder",
    difficulty: "Core",
    topicTags: ["Binary Trees", "Hashing"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/construct-a-bt-from-preorder-and-inorder",
      leetcodeUrl:
        "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/construct-a-binary-tree-from-preorder-and-inorder",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two integer arrays `preorder` and `inorder` representing the preorder and inorder traversals of the same binary tree with unique node values, construct and return the root of the binary tree.",
      inputFormat:
        "Two integer arrays/vectors `preorder` and `inorder` of equal length `N`, with unique elements.",
      outputFormat:
        "Return the root `TreeNode` of the reconstructed binary tree (using `TreeNode.data`).",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "-10^4 <= Node.data <= 10^4",
        "All node values are unique, and `preorder`/`inorder` describe the same valid tree.",
      ],
      examples: [
        {
          input: "preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7]",
          output: "[3, 9, 20, null, null, 15, 7]",
          explanation:
            "Root is 3 (`preorder[0]`). In `inorder`, [9] lies left of 3 and [15, 20, 7] lies right of 3; recursing builds left child 9 and right subtree rooted at 20.",
        },
        {
          input: "preorder = [3, 4, 5, 6, 2, 9], inorder = [5, 4, 6, 3, 2, 9]",
          output: "[3, 4, 2, 5, 6, null, 9]",
          explanation:
            "Root 3 splits inorder into left [5, 4, 6] (3 nodes) and right [2, 9] (2 nodes).",
        },
      ],
      starterSignatureNote:
        "C++: `TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder)` | Java: `public TreeNode buildTree(int[] preorder, int[] inorder)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Recursive Partitioning with Linear Inorder Scan",
      intuition: {
        thinking:
          "Preorder always begins with the root of the current subtree (`preorder[preStart]`). Once we know the root value, searching for that value inside `inorder[inStart..inEnd]` tells us the exact size `leftSize = inRoot - inStart` of the left subtree, splitting both arrays for recursion.",
        coreIdea:
          "At recursive state `(preStart, preEnd, inStart, inEnd)`, create `root = new TreeNode(preorder[preStart])`. Linearly scan `inorder` from `inStart` to `inEnd` to locate `inRoot` where `inorder[inRoot] == root.data`, compute `leftSize = inRoot - inStart`, and recurse for `root.left` and `root.right`.",
        whyItWorks:
          "Because values are unique, `inRoot` uniquely partitions `inorder` into `[inStart, inRoot - 1]` (left) and `[inRoot + 1, inEnd]` (right), and the corresponding `leftSize` elements immediately after `preStart` in `preorder` belong to the left subtree.",
      },
      visual: {
        title: "Preorder + Inorder Partitioning on Example 1",
        caption: "Root 3 splits inorder [9 | 3 | 15,20,7] into left size 1 and right size 3.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n3", x: 180, y: 34, label: "3", sub: "pre[0], in[1]", highlight: "accent" },
            { id: "n9", x: 95, y: 104, label: "9", sub: "L: in[0..0]", highlight: "success" },
            { id: "n20", x: 255, y: 104, label: "20", sub: "R: pre[2], in[3]", highlight: "warn" },
            { id: "n15", x: 205, y: 174, label: "15", sub: "in[2..2]", highlight: "success" },
            { id: "n7", x: 305, y: 174, label: "7", sub: "in[4..4]", highlight: "success" },
          ],
          edges: [
            { from: "n3", to: "n9", label: "size=1", highlight: true },
            { from: "n3", to: "n20", label: "size=3", highlight: true },
            { from: "n20", to: "n15" },
            { from: "n20", to: "n7" },
          ],
        },
        components: [
          {
            label: "Linear Root Scan",
            desc: "Scans `inorder[inStart..inEnd]` sequentially to locate `root.data`, costing up to `O(N)` per node.",
          },
          {
            label: "Slice Mapping",
            desc: "Left preorder slice is `[preStart + 1, preStart + leftSize]`; right slice is `[preStart + leftSize + 1, preEnd]`.",
          },
        ],
        walkthroughSteps: [
          "Root is `preorder[0] = 3`. Scan `inorder` to find `3` at `inRoot = 1` (`leftSize = 1`).",
          "Left call `(pre[1..1], in[0..0])` creates leaf `9`.",
          "Right call `(pre[2..4], in[2..4])` picks `20` at `in[3]`, creating `15` and `7`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `build(preStart, preEnd, inStart, inEnd)`: if `preStart > preEnd || inStart > inEnd`, return `null`.",
          "Create `root = new TreeNode(preorder[preStart])`.",
          "Scan `i` from `inStart` to `inEnd` until `inorder[i] == root.data`; set `inRoot = i` and `leftSize = inRoot - inStart`.",
          "Set `root.left = build(preStart + 1, preStart + leftSize, inStart, inRoot - 1)`.",
          "Set `root.right = build(preStart + leftSize + 1, preEnd, inRoot + 1, inEnd)` and return `root`.",
        ],
        pseudocode: `function build(preStart, preEnd, inStart, inEnd):
    if preStart > preEnd or inStart > inEnd: return null
    root <- TreeNode(preorder[preStart])
    inRoot <- inStart
    while inorder[inRoot] != root.data:
        inRoot += 1
    leftSize <- inRoot - inStart
    root.left <- build(preStart + 1, preStart + leftSize, inStart, inRoot - 1)
    root.right <- build(preStart + leftSize + 1, preEnd, inRoot + 1, inEnd)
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
    TreeNode* build(const vector<int>& preorder, int preStart, int preEnd,
                    const vector<int>& inorder, int inStart, int inEnd) {
        if (preStart > preEnd || inStart > inEnd) return nullptr;

        TreeNode* root = new TreeNode(preorder[preStart]);
        int inRoot = inStart;
        while (inRoot <= inEnd && inorder[inRoot] != root->data) {
            inRoot++;
        }
        int leftSize = inRoot - inStart;

        root->left = build(preorder, preStart + 1, preStart + leftSize,
                           inorder, inStart, inRoot - 1);
        root->right = build(preorder, preStart + leftSize + 1, preEnd,
                            inorder, inRoot + 1, inEnd);
        return root;
    }

public:
    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
        int n = static_cast<int>(preorder.size());
        return build(preorder, 0, n - 1, inorder, 0, n - 1);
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
    private TreeNode build(int[] preorder, int preStart, int preEnd,
                           int[] inorder, int inStart, int inEnd) {
        if (preStart > preEnd || inStart > inEnd) return null;

        TreeNode root = new TreeNode(preorder[preStart]);
        int inRoot = inStart;
        while (inRoot <= inEnd && inorder[inRoot] != root.data) {
            inRoot++;
        }
        int leftSize = inRoot - inStart;

        root.left = build(preorder, preStart + 1, preStart + leftSize,
                          inorder, inStart, inRoot - 1);
        root.right = build(preorder, preStart + leftSize + 1, preEnd,
                           inorder, inRoot + 1, inEnd);
        return root;
    }

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        int n = preorder.length;
        return build(preorder, 0, n - 1, inorder, 0, n - 1);
    }
}`,
        lineByLineNotes: [
          "Passing `const vector<int>&` and index bounds avoids copying sub-arrays at every recursive call.",
          "The linear `while` search inside `inorder` makes skewed trees degrade to quadratic time.",
        ],
        equivalenceNote:
          "Both C++ and Java use identical index-bounded recursive partitioning with linear `inorder` search.",
      },
      complexity: {
        time: "O(N^2) worst case",
        space: "O(H) recursion stack",
        timeExplanation:
          "On a right-skewed tree, finding `preorder[preStart]` at the start of `inorder` is O(1), but on a left-skewed tree where the root is at the end of `inorder`, each of the `N` calls scans `N, N-1, ..., 1` elements -> O(N^2).",
        spaceExplanation: "Recursion depth is bounded by tree height `H` (`O(N)` worst case).",
      },
    },
    optimized: {
      label: "Hash Map Indexed O(1) Inorder Lookup",
      intuition: {
        thinking:
          "The only expensive work in the recursive builder is linearly scanning `inorder` to locate `root.data`. Because all node values are unique, we can preprocess `inorder` into a hash map `inMap[val] = index` once upfront so every root lookup becomes O(1)!",
        coreIdea:
          "Populate `inMap[inorder[i]] = i` for all `0 <= i < N`. Run the exact same index-bounded recursion `(preStart, preEnd, inStart, inEnd)` replacing the linear scan with `int inRoot = inMap[root->data]`.",
        whyItWorks:
          "Precomputing value-to-index positions preserves identical partition boundaries while removing repeated linear scans across all `N` recursive calls.",
        bruteForceBottleneck:
          "Re-scans the `inorder` slice linearly inside every recursive node creation, causing O(N^2) worst-case runtime for `N = 10^4`.",
        eliminatedWork:
          "Eliminates repeated O(N) `inorder` searches completely via a single O(N) hash-map preprocessing pass.",
        techniqueUsed: "Hash Map Index Lookup + Divide & Conquer",
        comparisonWithBruteForce:
          "Improves worst-case runtime from O(N^2) down to O(N) in exchange for O(N) hash-map space.",
      },
      visual: {
        title: "O(1) Hash Map Lookup on Example 1",
        caption: "`inMap = {9:0, 3:1, 15:2, 20:3, 7:4}` resolves every `inRoot` index immediately.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n3", x: 180, y: 34, label: "3", sub: "inMap[3]=1", highlight: "accent" },
            { id: "n9", x: 95, y: 104, label: "9", sub: "inMap[9]=0", highlight: "success" },
            { id: "n20", x: 255, y: 104, label: "20", sub: "inMap[20]=3", highlight: "warn" },
            { id: "n15", x: 205, y: 174, label: "15", sub: "inMap[15]=2", highlight: "success" },
            { id: "n7", x: 305, y: 174, label: "7", sub: "inMap[7]=4", highlight: "success" },
          ],
          edges: [
            { from: "n3", to: "n9", label: "O(1)", highlight: true },
            { from: "n3", to: "n20", label: "O(1)", highlight: true },
            { from: "n20", to: "n15" },
            { from: "n20", to: "n7" },
          ],
        },
        components: [
          {
            label: "Inorder Index Map",
            desc: "Maps each unique node value to its 0-based position in `inorder` in O(N) preprocessing time.",
          },
          {
            label: "Disjoint Recursive Slices",
            desc: "Every node is created once with constant work, yielding strict O(N) total construction time.",
          },
        ],
        walkthroughSteps: [
          "Build `inMap = {9:0, 3:1, 15:2, 20:3, 7:4}` in one loop.",
          "Pick `3 = preorder[0]`, lookup `inRoot = inMap[3] = 1` in O(1), compute `leftSize = 1`.",
          "Construct left child `9` (`inMap[9]=0`) and right subtree `20 -> (15, 7)` in O(1) per node.",
        ],
      },
      algorithm: {
        steps: [
          "Build `inMap` mapping each `inorder[i]` to its index `i`.",
          "Define `build(preStart, preEnd, inStart, inEnd)`: if `preStart > preEnd || inStart > inEnd`, return `null`.",
          "Create `root = new TreeNode(preorder[preStart])` and fetch `inRoot = inMap[root.data]` in O(1).",
          "Compute `leftSize = inRoot - inStart`, recurse `root.left` on `[preStart + 1, preStart + leftSize]` and `[inStart, inRoot - 1]`, and `root.right` on `[preStart + leftSize + 1, preEnd]` and `[inRoot + 1, inEnd]`.",
          "Return `root`.",
        ],
        pseudocode: `function buildTree(preorder, inorder):
    inMap <- {inorder[i]: i for i in 0..len(inorder)-1}
    function build(preStart, preEnd, inStart, inEnd):
        if preStart > preEnd or inStart > inEnd: return null
        root <- TreeNode(preorder[preStart])
        inRoot <- inMap[root.data]
        leftSize <- inRoot - inStart
        root.left <- build(preStart + 1, preStart + leftSize, inStart, inRoot - 1)
        root.right <- build(preStart + leftSize + 1, preEnd, inRoot + 1, inEnd)
        return root
    return build(0, len(preorder)-1, 0, len(inorder)-1)`,
      },
      code: {
        cpp: `#include <unordered_map>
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
    TreeNode* build(const vector<int>& preorder, int preStart, int preEnd,
                    int inStart, int inEnd, const unordered_map<int, int>& inMap) {
        if (preStart > preEnd || inStart > inEnd) return nullptr;

        TreeNode* root = new TreeNode(preorder[preStart]);
        int inRoot = inMap.at(root->data);
        int leftSize = inRoot - inStart;

        root->left = build(preorder, preStart + 1, preStart + leftSize,
                           inStart, inRoot - 1, inMap);
        root->right = build(preorder, preStart + leftSize + 1, preEnd,
                            inRoot + 1, inEnd, inMap);
        return root;
    }

public:
    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
        unordered_map<int, int> inMap;
        int n = static_cast<int>(inorder.size());
        inMap.reserve(n);
        for (int i = 0; i < n; i++) {
            inMap[inorder[i]] = i;
        }
        return build(preorder, 0, n - 1, 0, n - 1, inMap);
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
    private TreeNode build(int[] preorder, int preStart, int preEnd,
                           int inStart, int inEnd, Map<Integer, Integer> inMap) {
        if (preStart > preEnd || inStart > inEnd) return null;

        TreeNode root = new TreeNode(preorder[preStart]);
        int inRoot = inMap.get(root.data);
        int leftSize = inRoot - inStart;

        root.left = build(preorder, preStart + 1, preStart + leftSize,
                          inStart, inRoot - 1, inMap);
        root.right = build(preorder, preStart + leftSize + 1, preEnd,
                           inRoot + 1, inEnd, inMap);
        return root;
    }

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        Map<Integer, Integer> inMap = new HashMap<>(inorder.length * 2);
        for (int i = 0; i < inorder.length; i++) {
            inMap.put(inorder[i], i);
        }
        return build(preorder, 0, preorder.length - 1, 0, inorder.length - 1, inMap);
    }
}`,
        lineByLineNotes: [
          "Reserving hash map capacity upfront prevents rehashing during initialization.",
          "Notice `inorder` itself is no longer needed inside `build()` once `inMap` provides `inRoot`.",
        ],
        equivalenceNote:
          "Both C++ and Java precompute `inMap` and reconstruct the tree in O(N) time and O(N) space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Building `inMap` takes O(N) expected time, and each of the `N` recursive calls executes O(1) work.",
        spaceExplanation:
          "Requires O(N) space for `inMap` plus O(H) for the recursion stack.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive partitioning with linear inorder scan",
          optimized: "Recursive partitioning with O(1) hash-map index lookup",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2) worst case",
          optimized: "O(N) expected",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) recursion stack",
          optimized: "O(N) hash map + O(H) stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "No extra hash map allocated",
          optimized: "Linear time even on skewed trees with N = 10^4",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic time on left-skewed trees",
          optimized: "Uses O(N) hash map memory",
        },
      ],
      preferableReason:
        "Hashing `inorder` indices eliminates the quadratic bottleneck on skewed trees while keeping the code clean and concise.",
      tradeoffNote:
        "There is also an O(N) time, O(H) space stack/Morris-style stopper algorithm (`build(stopVal)`) that avoids the hash map altogether when memory is tightly constrained.",
    },
    takeaways: {
      keyConcept:
        "Preorder gives the subtree root at `preStart`, while Inorder gives `leftSize = inRoot - inStart` to slice both arrays cleanly.",
      algorithmicPattern: "Divide & Conquer / Traversal Reconstruction",
      commonMistakes: [
        "Using `inRoot` directly as `leftSize` instead of `inRoot - inStart`, which breaks on every right subtree.",
        "Forgetting to handle `preStart > preEnd || inStart > inEnd` base cases when a node lacks a left or right child.",
      ],
      edgeCases: [
        "Single-node tree `preorder = [1], inorder = [1]` -> returns single node `1`.",
        "Left-skewed tree -> `inorder` is reverse of `preorder`; tests O(N) lookup speed.",
        "Right-skewed tree -> `inorder` equals `preorder`; every `left` call hits `inStart > inEnd`.",
      ],
      interviewTips: [
        "Write out the 4 slice indices (`preStart+1..preStart+leftSize`, `preStart+leftSize+1..preEnd`, etc.) on a small 5-node example before coding.",
        "Mention the `stopVal` O(H)-space optimization as a bonus if asked whether the hash map can be avoided.",
      ],
      relatedProblemIds: [
        "construct-a-bt-from-postorder-and-inorder",
        "requirements-needed-to-construct-a-unique-bt",
      ],
    },
  },
  {
    id: "construct-a-bt-from-postorder-and-inorder",
    sequenceNumber: 304,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--construction-problems",
    topicTitle: "Construction Problems",
    title: "Construct a BT from Postorder and Inorder",
    difficulty: "Core",
    topicTags: ["Binary Trees", "Hashing"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/construct-a-bt-from-postorder-and-inorder",
      leetcodeUrl:
        "https://leetcode.com/problems/construct-binary-tree-from-inorder-and-postorder-traversal/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two integer arrays `inorder` and `postorder` representing the inorder and postorder traversals of a binary tree with unique node values, reconstruct and return the root of the binary tree.",
      inputFormat:
        "Two integer arrays/vectors `inorder` (first parameter) and `postorder` (second parameter) of equal length `N`.",
      outputFormat:
        "Return the root `TreeNode` of the reconstructed binary tree (using `TreeNode.data`).",
      constraints: [
        "1 <= Number of Nodes <= 3000",
        "-10^4 <= Node.data <= 10^4",
        "All node values are unique, and `inorder`/`postorder` represent the same valid tree.",
      ],
      examples: [
        {
          input: "postorder = [9, 15, 7, 20, 3], inorder = [9, 3, 15, 20, 7]",
          output: "[3, 9, 20, null, null, 15, 7]",
          explanation:
            "Last element of postorder is root 3. Inorder splits into left [9] (size 1) and right [15, 20, 7] (size 3).",
        },
        {
          input: "postorder = [5, 6, 4, 9, 2, 3], inorder = [5, 4, 6, 3, 2, 9]",
          output: "[3, 4, 2, 5, 6, null, 9]",
          explanation:
            "Root 3 is at `postorder[5]`, splitting left [5, 4, 6] and right [2, 9].",
        },
      ],
      starterSignatureNote:
        "C++: `TreeNode* buildTree(vector<int>& inorder, vector<int>& postorder)` | Java: `public TreeNode buildTree(int[] inorder, int[] postorder)` (note `inorder` comes FIRST).",
    },
    bruteForce: {
      label: "Recursive Partitioning with Linear Inorder Scan",
      intuition: {
        thinking:
          "Postorder visits `Left -> Right -> Root`, so the root of the current subtree is always the LAST element (`postorder[postEnd]`). Finding that root inside `inorder[inStart..inEnd]` gives `leftSize = inRoot - inStart`, partitioning `postorder[postStart..postEnd - 1]` into left (`leftSize` elements) and right (the rest before `postEnd`).",
        coreIdea:
          "At `(inStart, inEnd, postStart, postEnd)`, create `root = new TreeNode(postorder[postEnd])`. Linearly scan `inorder[inStart..inEnd]` to find `inRoot`, set `leftSize = inRoot - inStart`, recurse `left` with `[inStart, inRoot - 1]` and `[postStart, postStart + leftSize - 1]`, and `right` with `[inRoot + 1, inEnd]` and `[postStart + leftSize, postEnd - 1]`.",
        whyItWorks:
          "Postorder places all `leftSize` nodes of the left subtree contiguously starting at `postStart`, followed immediately by all right-subtree nodes right before `postEnd`.",
      },
      visual: {
        title: "Postorder + Inorder Partitioning on Example 1",
        caption: "Root 3 (`post[4]`) splits inorder into left [9] (`post[0..0]`) and right [15,20,7] (`post[1..3]`).",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n3", x: 180, y: 34, label: "3", sub: "post[4], in[1]", highlight: "accent" },
            { id: "n9", x: 95, y: 104, label: "9", sub: "post[0..0]", highlight: "success" },
            { id: "n20", x: 255, y: 104, label: "20", sub: "post[3], in[3]", highlight: "warn" },
            { id: "n15", x: 205, y: 174, label: "15", sub: "post[1..1]", highlight: "success" },
            { id: "n7", x: 305, y: 174, label: "7", sub: "post[2..2]", highlight: "success" },
          ],
          edges: [
            { from: "n3", to: "n9", label: "L=1", highlight: true },
            { from: "n3", to: "n20", label: "R=3", highlight: true },
            { from: "n20", to: "n15" },
            { from: "n20", to: "n7" },
          ],
        },
        components: [
          {
            label: "Postorder Root Tail",
            desc: "`postorder[postEnd]` is always the root of the current `[inStart..inEnd]` subtree.",
          },
          {
            label: "Linear Search Cost",
            desc: "Scanning `inorder[inStart..inEnd]` linearly costs up to O(N) per call on skewed trees.",
          },
        ],
        walkthroughSteps: [
          "Root is `postorder[4] = 3`. Scan `inorder` to locate `3` at `inRoot = 1`, `leftSize = 1`.",
          "Left subtree uses `in[0..0]` and `post[0..0]` -> leaf `9`.",
          "Right subtree uses `in[2..4]` and `post[1..3]` -> root `20`, left `15`, right `7`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `build(inStart, inEnd, postStart, postEnd)`: if `inStart > inEnd || postStart > postEnd`, return `null`.",
          "Create `root = new TreeNode(postorder[postEnd])`.",
          "Linearly scan `inRoot` from `inStart` to `inEnd` until `inorder[inRoot] == root.data`.",
          "Let `leftSize = inRoot - inStart`. Recurse `root.left` on `in[inStart..inRoot-1]` and `post[postStart..postStart+leftSize-1]`.",
          "Recurse `root.right` on `in[inRoot+1..inEnd]` and `post[postStart+leftSize..postEnd-1]`, and return `root`.",
        ],
        pseudocode: `function build(inStart, inEnd, postStart, postEnd):
    if inStart > inEnd or postStart > postEnd: return null
    root <- TreeNode(postorder[postEnd])
    inRoot <- inStart
    while inorder[inRoot] != root.data:
        inRoot += 1
    leftSize <- inRoot - inStart
    root.left <- build(inStart, inRoot - 1, postStart, postStart + leftSize - 1)
    root.right <- build(inRoot + 1, inEnd, postStart + leftSize, postEnd - 1)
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
    TreeNode* build(const vector<int>& inorder, int inStart, int inEnd,
                    const vector<int>& postorder, int postStart, int postEnd) {
        if (inStart > inEnd || postStart > postEnd) return nullptr;

        TreeNode* root = new TreeNode(postorder[postEnd]);
        int inRoot = inStart;
        while (inRoot <= inEnd && inorder[inRoot] != root->data) {
            inRoot++;
        }
        int leftSize = inRoot - inStart;

        root->left = build(inorder, inStart, inRoot - 1,
                           postorder, postStart, postStart + leftSize - 1);
        root->right = build(inorder, inRoot + 1, inEnd,
                            postorder, postStart + leftSize, postEnd - 1);
        return root;
    }

public:
    TreeNode* buildTree(vector<int>& inorder, vector<int>& postorder) {
        int n = static_cast<int>(inorder.size());
        return build(inorder, 0, n - 1, postorder, 0, n - 1);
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
    private TreeNode build(int[] inorder, int inStart, int inEnd,
                           int[] postorder, int postStart, int postEnd) {
        if (inStart > inEnd || postStart > postEnd) return null;

        TreeNode root = new TreeNode(postorder[postEnd]);
        int inRoot = inStart;
        while (inRoot <= inEnd && inorder[inRoot] != root.data) {
            inRoot++;
        }
        int leftSize = inRoot - inStart;

        root.left = build(inorder, inStart, inRoot - 1,
                          postorder, postStart, postStart + leftSize - 1);
        root.right = build(inorder, inRoot + 1, inEnd,
                           postorder, postStart + leftSize, postEnd - 1);
        return root;
    }

    public TreeNode buildTree(int[] inorder, int[] postorder) {
        int n = inorder.length;
        return build(inorder, 0, n - 1, postorder, 0, n - 1);
    }
}`,
        lineByLineNotes: [
          "Respects the exact starter parameter order `(inorder, postorder)`.",
          "Notice the subtle index shift compared to Preorder+Inorder: `postStart..postStart+leftSize-1` for left and `postStart+leftSize..postEnd-1` for right.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical postorder-end partitioning with linear `inorder` scans.",
      },
      complexity: {
        time: "O(N^2) worst case",
        space: "O(H) recursion stack",
        timeExplanation:
          "Skewed trees where the root lies at one end of `inorder` repeatedly perform linear scans totaling `O(N^2)`.",
        spaceExplanation: "Call stack depth equals tree height `H` (`O(N)` worst case).",
      },
    },
    optimized: {
      label: "Hash Map Indexed O(1) Inorder Lookup",
      intuition: {
        thinking:
          "Just as in Preorder+Inorder reconstruction, indexing every value of `inorder` in a hash map beforehand turns every root-position lookup inside `inorder` from O(N) into O(1).",
        coreIdea:
          "Precompute `inMap[inorder[i]] = i` for `0 <= i < N`, then run the same postorder-tail recursion replacing the `while` loop with `inRoot = inMap[root.data]`.",
        whyItWorks:
          "Each node's index in `inorder` is fixed and unique, so `inMap` yields the exact same split point in O(1) expected time.",
        bruteForceBottleneck:
          "Repeated linear scans over `inorder` slices cause O(N^2) runtime on skewed trees.",
        eliminatedWork:
          "Eliminates all linear `inorder` searches using one O(N) preprocessing hash map.",
        techniqueUsed: "Hash Map Index Lookup + Divide & Conquer",
        comparisonWithBruteForce:
          "Improves worst-case runtime from O(N^2) to O(N) expected time using O(N) hash-map space.",
      },
      visual: {
        title: "O(1) Hash Map Postorder Construction on Example 1",
        caption: "`inMap` resolves `postorder[postEnd]` in O(1) at every step.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n3", x: 180, y: 34, label: "3", sub: "inMap[3]=1", highlight: "accent" },
            { id: "n9", x: 95, y: 104, label: "9", sub: "inMap[9]=0", highlight: "success" },
            { id: "n20", x: 255, y: 104, label: "20", sub: "inMap[20]=3", highlight: "warn" },
            { id: "n15", x: 205, y: 174, label: "15", sub: "inMap[15]=2", highlight: "success" },
            { id: "n7", x: 305, y: 174, label: "7", sub: "inMap[7]=4", highlight: "success" },
          ],
          edges: [
            { from: "n3", to: "n9", label: "O(1)", highlight: true },
            { from: "n3", to: "n20", label: "O(1)", highlight: true },
            { from: "n20", to: "n15" },
            { from: "n20", to: "n7" },
          ],
        },
        components: [
          {
            label: "Value-to-Index Map",
            desc: "`inMap` stores `inorder` positions once before recursion starts.",
          },
          {
            label: "Postorder Bounds",
            desc: "Left takes `leftSize` elements from `postStart`; right takes everything up to `postEnd - 1`.",
          },
        ],
        walkthroughSteps: [
          "Populate `inMap = {9:0, 3:1, 15:2, 20:3, 7:4}`.",
          "Pick `3 = post[4]`, `inRoot = inMap[3] = 1`, `leftSize = 1` -> left `[0..0]`, right `[1..3]`.",
          "Build `9`, `20`, `15`, and `7` in O(1) work per node.",
        ],
      },
      algorithm: {
        steps: [
          "Build hash map `inMap[inorder[i]] = i` for all `0 <= i < N`.",
          "Define `build(inStart, inEnd, postStart, postEnd)`: return `null` if `inStart > inEnd || postStart > postEnd`.",
          "Create `root = new TreeNode(postorder[postEnd])` and look up `inRoot = inMap[root.data]`.",
          "Compute `leftSize = inRoot - inStart`, attach `left` (`postStart..postStart+leftSize-1`) and `right` (`postStart+leftSize..postEnd-1`), and return `root`.",
        ],
        pseudocode: `function buildTree(inorder, postorder):
    inMap <- {inorder[i]: i for i in 0..len(inorder)-1}
    function build(inStart, inEnd, postStart, postEnd):
        if inStart > inEnd or postStart > postEnd: return null
        root <- TreeNode(postorder[postEnd])
        inRoot <- inMap[root.data]
        leftSize <- inRoot - inStart
        root.left <- build(inStart, inRoot - 1, postStart, postStart + leftSize - 1)
        root.right <- build(inRoot + 1, inEnd, postStart + leftSize, postEnd - 1)
        return root
    return build(0, len(inorder)-1, 0, len(postorder)-1)`,
      },
      code: {
        cpp: `#include <unordered_map>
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
    TreeNode* build(int inStart, int inEnd, const vector<int>& postorder,
                    int postStart, int postEnd, const unordered_map<int, int>& inMap) {
        if (inStart > inEnd || postStart > postEnd) return nullptr;

        TreeNode* root = new TreeNode(postorder[postEnd]);
        int inRoot = inMap.at(root->data);
        int leftSize = inRoot - inStart;

        root->left = build(inStart, inRoot - 1, postorder,
                           postStart, postStart + leftSize - 1, inMap);
        root->right = build(inRoot + 1, inEnd, postorder,
                            postStart + leftSize, postEnd - 1, inMap);
        return root;
    }

public:
    TreeNode* buildTree(vector<int>& inorder, vector<int>& postorder) {
        int n = static_cast<int>(inorder.size());
        unordered_map<int, int> inMap;
        inMap.reserve(n);
        for (int i = 0; i < n; i++) {
            inMap[inorder[i]] = i;
        }
        return build(0, n - 1, postorder, 0, n - 1, inMap);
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
    private TreeNode build(int inStart, int inEnd, int[] postorder,
                           int postStart, int postEnd, Map<Integer, Integer> inMap) {
        if (inStart > inEnd || postStart > postEnd) return null;

        TreeNode root = new TreeNode(postorder[postEnd]);
        int inRoot = inMap.get(root.data);
        int leftSize = inRoot - inStart;

        root.left = build(inStart, inRoot - 1, postorder,
                          postStart, postStart + leftSize - 1, inMap);
        root.right = build(inRoot + 1, inEnd, postorder,
                           postStart + leftSize, postEnd - 1, inMap);
        return root;
    }

    public TreeNode buildTree(int[] inorder, int[] postorder) {
        int n = inorder.length;
        Map<Integer, Integer> inMap = new HashMap<>(n * 2);
        for (int i = 0; i < n; i++) {
            inMap.put(inorder[i], i);
        }
        return build(0, n - 1, postorder, 0, n - 1, inMap);
    }
}`,
        lineByLineNotes: [
          "Preallocating `inMap` avoids resize overhead across up to 3000 insertions.",
          "Keeping `leftSize = inRoot - inStart` ensures left and right slice lengths always sum to `(inEnd - inStart)`.",
        ],
        equivalenceNote:
          "Both C++ and Java match the `(inorder, postorder)` signature and achieve linear-time reconstruction.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "O(N) to build `inMap` plus O(1) work per node across `N` nodes.",
        spaceExplanation: "O(N) for `inMap` plus O(H) for recursion stack.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear inorder scan inside each recursive step",
          optimized: "Precomputed inorder hash map + index slicing",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2) worst case",
          optimized: "O(N) expected",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) recursion stack",
          optimized: "O(N) hash map + O(H) stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero extra hash table memory",
          optimized: "Guaranteed linear runtime on arbitrary skewed trees",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic degradation on skewed inputs",
          optimized: "Assumes unique node values for the map key",
        },
      ],
      preferableReason:
        "Hashing `inorder` positions drops worst-case runtime from O(N^2) to O(N) with minimal extra code.",
      tradeoffNote:
        "Notice how `buildTree(inorder, postorder)` flips the argument order compared to `buildTree(preorder, inorder)`—always check the starter signature!",
    },
    takeaways: {
      keyConcept:
        "Postorder locates the root at `postEnd`; Inorder locates `leftSize = inRoot - inStart`, slicing `postorder` into `[postStart..postStart+leftSize-1]` and `[postStart+leftSize..postEnd-1]`.",
      algorithmicPattern: "Divide & Conquer / Traversal Reconstruction",
      commonMistakes: [
        "Swapping `inorder` and `postorder` parameters when writing from memory after solving Preorder+Inorder.",
        "Writing `postStart + leftSize` instead of `postStart + leftSize - 1` for the left child's inclusive `postEnd`.",
      ],
      edgeCases: [
        "Single-node tree `[1], [1]` -> returns single node `1`.",
        "Left-skewed tree -> right slice always hits `inStart > inEnd`.",
        "Negative values in `TreeNode.data` -> handled identically by hash map.",
      ],
      interviewTips: [
        "Double-check the inclusive bounds: `(postStart + leftSize - 1) - postStart + 1 == leftSize`.",
        "If implementing with a single `postIdx` pointer instead of `postStart/postEnd`, remember to build `root.right` BEFORE `root.left` because Postorder reverses as `Root -> Right -> Left`!",
      ],
      relatedProblemIds: [
        "construct-a-bt-from-preorder-and-inorder",
        "requirements-needed-to-construct-a-unique-bt",
      ],
    },
  },
  {
    id: "serialize-and-de-serialize-bt",
    sequenceNumber: 305,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--construction-problems",
    topicTitle: "Construction Problems",
    title: "Serialize and De-serialize BT",
    difficulty: "Pro",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/serialize-and-de-serialize-bt",
      leetcodeUrl: "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/serialize-and-deserialize-a-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Design `serialize(root)` and `deserialize(data)` methods to convert a binary tree into a compact string representation and faithfully reconstruct the exact original tree structure from that string.",
      inputFormat:
        "For `serialize`: root `TreeNode` `root`. For `deserialize`: encoded string `data` produced by `serialize`.",
      outputFormat:
        "`serialize` returns a `string`/`String`; `deserialize` returns the reconstructed root `TreeNode` (with `TreeNode.data`).",
      constraints: [
        "1 <= Number of Nodes <= 10^4 (implementations also handle empty trees safely)",
        "0 <= TreeNode.data <= 10^4 (implementations also handle negative values)",
      ],
      examples: [
        {
          input: "root = [2, 1, 3]",
          output: "[2, 1, 3]",
          explanation:
            "Serializing [2, 1, 3] and deserializing the resulting string reproduces the identical tree [2, 1, 3].",
        },
        {
          input: "root = [7, 3, 15, null, null, 9, 20]",
          output: "[7, 3, 15, null, null, 9, 20]",
          explanation:
            "Both null children of 3 and existing children of 15 are preserved unambiguously.",
        },
      ],
      starterSignatureNote:
        "C++: `class Solution` with `string serialize(TreeNode* root)` and `TreeNode* deserialize(string data)` | Java: `class Solution` with `public String serialize(TreeNode root)` and `public TreeNode deserialize(String data)`.",
    },
    bruteForce: {
      label: "Recursive Preorder DFS with Token Vector Splitting",
      intuition: {
        thinking:
          "A single preorder traversal cannot reconstruct a general tree unless missing `null` children are explicitly recorded. By emitting a sentinel `'#'` whenever we hit a `null` child, preorder uniquely determines every subtree without needing an inorder array!",
        coreIdea:
          "In `serialize`, run preorder DFS appending `node.data` or `'#'` separated by commas. In `deserialize`, split the string into a vector/array of tokens and consume them sequentially via a cursor index in recursive preorder.",
        whyItWorks:
          "Every non-null node consumes one value token followed recursively by its complete left subtree and complete right subtree, each terminated by `'#'` sentinels.",
      },
      visual: {
        title: "Preorder Sentinel Encoding on [2, 1, 3]",
        caption: "Preorder emits `2,1,#,#,3,#,#`, uniquely capturing both leaf boundaries.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 200,
          nodes: [
            { id: "n2", x: 170, y: 36, label: "2", sub: "tok[0]", highlight: "accent" },
            { id: "n1", x: 95, y: 116, label: "1", sub: "tok[1] -> #,#", highlight: "success" },
            { id: "n3", x: 245, y: 116, label: "3", sub: "tok[4] -> #,#", highlight: "success" },
          ],
          edges: [
            { from: "n2", to: "n1", label: "L", highlight: true },
            { from: "n2", to: "n3", label: "R", highlight: true },
          ],
        },
        components: [
          {
            label: "Null Sentinel (`#`)",
            desc: "Marks missing left/right children so Preorder alone becomes unambiguous even with duplicate values.",
          },
          {
            label: "Token Array Overhead",
            desc: "Splitting `data` creates an intermediate `O(N)` array of string tokens alongside `O(H)` call stack.",
          },
        ],
        walkthroughSteps: [
          "Preorder DFS on `[2, 1, 3]` emits `2,1,#,#,3,#,#`.",
          "`deserialize` splits tokens into `[\"2\",\"1\",\"#\",\"#\",\"3\",\"#\",\"#\"]`.",
          "Recursive builder reads `2`, builds left `1` (hits `#,#`), builds right `3` (hits `#,#`).",
        ],
      },
      algorithm: {
        steps: [
          "`serialize`: run preorder DFS; if `node == null`, append `\"#,\"`; else append `str(node.data) + \",\"` and recurse `left` then `right`.",
          "`deserialize`: split `data` on `','` into a token list `tokens`, and initialize `idx = 0`.",
          "In `build()`: read `tok = tokens[idx++]`. If `tok == \"#\"`, return `null`.",
          "Create `node = new TreeNode(int(tok))`, set `node.left = build()`, `node.right = build()`, and return `node`.",
        ],
        pseudocode: `function serialize(root):
    sb <- buffer()
    dfs(node):
        if node == null: sb.append("#,"); return
        sb.append(str(node.data) + ",")
        dfs(node.left)
        dfs(node.right)
    dfs(root)
    return sb.toString()

function deserialize(data):
    tokens <- split(data, ",")
    idx <- 0
    build():
        tok <- tokens[idx]; idx += 1
        if tok == "#": return null
        node <- TreeNode(int(tok))
        node.left <- build()
        node.right <- build()
        return node
    return build()`,
      },
      code: {
        cpp: `#include <sstream>
#include <string>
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
    void serDfs(TreeNode* node, string& out) {
        if (node == nullptr) {
            out += "#,";
            return;
        }
        out += to_string(node->data) + ",";
        serDfs(node->left, out);
        serDfs(node->right, out);
    }

    TreeNode* deserDfs(const vector<string>& tokens, int& idx) {
        if (idx >= static_cast<int>(tokens.size()) || tokens[idx] == "#") {
            idx++;
            return nullptr;
        }
        TreeNode* node = new TreeNode(stoi(tokens[idx++]));
        node->left = deserDfs(tokens, idx);
        node->right = deserDfs(tokens, idx);
        return node;
    }

public:
    string serialize(TreeNode* root) {
        if (root == nullptr) return "";
        string out;
        serDfs(root, out);
        return out;
    }

    TreeNode* deserialize(string data) {
        if (data.empty()) return nullptr;
        vector<string> tokens;
        stringstream ss(data);
        string item;
        while (getline(ss, item, ',')) {
            if (!item.empty()) tokens.push_back(item);
        }
        int idx = 0;
        return deserDfs(tokens, idx);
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
    private void serDfs(TreeNode node, StringBuilder sb) {
        if (node == null) {
            sb.append("#,");
            return;
        }
        sb.append(node.data).append(',');
        serDfs(node.left, sb);
        serDfs(node.right, sb);
    }

    private TreeNode deserDfs(String[] tokens, int[] idx) {
        if (idx[0] >= tokens.length || tokens[idx[0]].equals("#")) {
            idx[0]++;
            return null;
        }
        TreeNode node = new TreeNode(Integer.parseInt(tokens[idx[0]++]));
        node.left = deserDfs(tokens, idx);
        node.right = deserDfs(tokens, idx);
        return node;
    }

    public String serialize(TreeNode root) {
        if (root == null) return "";
        StringBuilder sb = new StringBuilder();
        serDfs(root, sb);
        return sb.toString();
    }

    public TreeNode deserialize(String data) {
        if (data == null || data.isEmpty()) return null;
        String[] tokens = data.split(",");
        int[] idx = new int[]{0};
        return deserDfs(tokens, idx);
    }
}`,
        lineByLineNotes: [
          "Returning `\"\"` for `root == null` ensures empty trees serialize cleanly and deserialize back to `null`.",
          "Using `StringBuilder` in Java avoids O(N^2) string concatenation during serialization, while `split(\",\")` still allocates an `O(N)` token array during deserialization.",
        ],
        equivalenceNote:
          "Both C++ and Java encode preorder with `#` sentinels and deserialize recursively via token arrays.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Visits each node and its null slots once (`2N + 1` tokens total).",
        spaceExplanation:
          "Uses O(N) for the serialized string, O(N) for the split token array, and O(H) recursion stack (`O(N)` on skewed trees).",
      },
    },
    optimized: {
      label: "Iterative Level-Order BFS with Trailing-Null Trimming & Zero-Split Cursor",
      intuition: {
        thinking:
          "Two improvements make serialization both more compact and stack-safe on skewed `10^4`-node trees: (1) use iterative level-order BFS and trim trailing `#` markers (just like LeetCode's compact `[1,2,3]` format), and (2) during `deserialize`, scan integers directly with an index cursor `pos` instead of allocating a `String[]`/`vector<string>` via `split()`.",
        coreIdea:
          "In `serialize`, run BFS pushing `left` and `right` (including `null`s into the queue as tokens), record the position of the last non-null value, and omit all trailing `#` markers. In `deserialize`, parse tokens directly from `data` using a `pos` cursor and link left/right children iteratively with a queue.",
        whyItWorks:
          "Trailing `#` markers at the bottom of the tree correspond to missing children of final leaves—stopping when `pos` reaches the end of `data` leaves those child pointers naturally `null` while cutting serialized length roughly in half.",
        bruteForceBottleneck:
          "Recursive DFS risks call-stack overflow on 10^4-deep skewed trees, emits all `N + 1` leaf `#` markers unconditionally, and `split()` allocates `2N` separate string objects.",
        eliminatedWork:
          "Eliminates recursion stack overhead, omits unnecessary trailing `#` sentinels for compactness, and parses numbers directly from `data` with zero intermediate `String` token allocations.",
        techniqueUsed: "Iterative BFS + Zero-Allocation Cursor Parsing",
        comparisonWithBruteForce:
          "Produces a strictly shorter encoded string, avoids recursion stack limits on deep trees, and cuts `deserialize` token-array allocations.",
      },
      visual: {
        title: "Compact BFS Encoding & Cursor Deserialization on [2, 1, 3]",
        caption: "BFS encodes [2, 1, 3] simply as `2,1,3` (no trailing `#` markers needed).",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 200,
          nodes: [
            { id: "n2", x: 170, y: 36, label: "2", sub: "cursor=0", highlight: "accent" },
            { id: "n1", x: 95, y: 116, label: "1", sub: "cursor=2", highlight: "success" },
            { id: "n3", x: 245, y: 116, label: "3", sub: "cursor=4", highlight: "success" },
          ],
          edges: [
            { from: "n2", to: "n1", label: "L", highlight: true },
            { from: "n2", to: "n3", label: "R", highlight: true },
          ],
        },
        components: [
          {
            label: "Compact Tail Trim",
            desc: "Tracks `lastValidLen` in the buffer so trailing `,#,#,...` are stripped after BFS finishes.",
          },
          {
            label: "Zero-Split Cursor",
            desc: "Reads signed integers directly from `data[pos]` without creating any `String[]` or `stringstream`.",
          },
        ],
        walkthroughSteps: [
          "`serialize`: BFS emits `2`, then `1,3`, then `#,#,#,#`; trimming back to `lastValidLen` yields compact `2,1,3`.",
          "`deserialize`: parse `2` at `pos=0` as root and enqueue `2`.",
          "Pop `2`: parse left `1`, parse right `3`; cursor hits end of string -> done!",
        ],
      },
      algorithm: {
        steps: [
          "`serialize`: if `root == null`, return `\"\"`. Use a BFS queue holding nullable `TreeNode*` and track `lastValidLen` whenever a non-null node is appended.",
          "Pop `curr`: if `curr != null`, append `curr.data` + `','`, update `lastValidLen`, and push `curr.left`, `curr.right`; else append `'#,'`.",
          "Truncate the string buffer to `lastValidLen` (removing trailing comma and trailing `#`s).",
          "`deserialize`: if `data` is empty, return `null`. Parse first token as `root`, push `root` onto a BFS queue.",
          "While queue non-empty and `pos < len(data)`: pop `curr`, parse next token for `curr.left` (if not `'#'` and in bounds, allocate node and enqueue), then parse next token for `curr.right`.",
        ],
        pseudocode: `function serialize(root):
    if root == null: return ""
    q <- queue([root])
    buf <- ""
    lastLen <- 0
    while q not empty:
        curr <- q.pop()
        if curr != null:
            if len(buf) > 0: buf += ","
            buf += str(curr.data)
            lastLen <- len(buf)
            q.push(curr.left)
            q.push(curr.right)
        else:
            buf += ",#"
    return buf[0..lastLen]`,
      },
      code: {
        cpp: `#include <queue>
#include <string>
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
    bool readNextToken(const string& data, size_t& pos, bool& isNull, int& val) {
        if (pos >= data.size()) return false;
        if (data[pos] == '#') {
            isNull = true;
            pos += 1;
            if (pos < data.size() && data[pos] == ',') pos++;
            return true;
        }
        isNull = false;
        int sign = 1;
        if (data[pos] == '-') {
            sign = -1;
            pos++;
        }
        int num = 0;
        while (pos < data.size() && data[pos] != ',') {
            num = num * 10 + (data[pos] - '0');
            pos++;
        }
        if (pos < data.size() && data[pos] == ',') pos++;
        val = sign * num;
        return true;
    }

public:
    string serialize(TreeNode* root) {
        if (root == nullptr) return "";

        string buf;
        queue<TreeNode*> q;
        q.push(root);
        size_t lastValidLen = 0;

        while (!q.empty()) {
            TreeNode* curr = q.front();
            q.pop();
            if (!buf.empty()) buf.push_back(',');
            if (curr != nullptr) {
                buf += to_string(curr->data);
                // Remember end position of the last non-null value to strip trailing '#'s
                lastValidLen = buf.size();
                q.push(curr->left);
                q.push(curr->right);
            } else {
                buf.push_back('#');
            }
        }
        buf.resize(lastValidLen);
        return buf;
    }

    TreeNode* deserialize(string data) {
        if (data.empty()) return nullptr;

        size_t pos = 0;
        bool isNull = false;
        int val = 0;
        if (!readNextToken(data, pos, isNull, val) || isNull) return nullptr;

        TreeNode* root = new TreeNode(val);
        queue<TreeNode*> q;
        q.push(root);

        while (!q.empty() && pos < data.size()) {
            TreeNode* curr = q.front();
            q.pop();

            if (readNextToken(data, pos, isNull, val) && !isNull) {
                curr->left = new TreeNode(val);
                q.push(curr->left);
            }
            if (readNextToken(data, pos, isNull, val) && !isNull) {
                curr->right = new TreeNode(val);
                q.push(curr->right);
            }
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
    public String serialize(TreeNode root) {
        if (root == null) return "";

        StringBuilder sb = new StringBuilder();
        // LinkedList allows null markers in BFS queue
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        int lastValidLen = 0;

        while (!q.isEmpty()) {
            TreeNode curr = q.poll();
            if (sb.length() > 0) sb.append(',');
            if (curr != null) {
                sb.append(curr.data);
                lastValidLen = sb.length();
                q.offer(curr.left);
                q.offer(curr.right);
            } else {
                sb.append('#');
            }
        }
        sb.setLength(lastValidLen);
        return sb.toString();
    }

    public TreeNode deserialize(String data) {
        if (data == null || data.isEmpty()) return null;

        int n = data.length();
        int[] pos = new int[]{0};
        Integer rootVal = nextToken(data, n, pos);
        if (rootVal == null) return null;

        TreeNode root = new TreeNode(rootVal);
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);

        while (!q.isEmpty() && pos[0] < n) {
            TreeNode curr = q.poll();
            Integer leftVal = nextToken(data, n, pos);
            if (leftVal != null) {
                curr.left = new TreeNode(leftVal);
                q.offer(curr.left);
            }
            Integer rightVal = nextToken(data, n, pos);
            if (rightVal != null) {
                curr.right = new TreeNode(rightVal);
                q.offer(curr.right);
            }
        }
        return root;
    }

    private Integer nextToken(String data, int n, int[] pos) {
        if (pos[0] >= n) return null;
        if (data.charAt(pos[0]) == '#') {
            pos[0]++;
            if (pos[0] < n && data.charAt(pos[0]) == ',') pos[0]++;
            return null;
        }
        int sign = 1;
        if (data.charAt(pos[0]) == '-') {
            sign = -1;
            pos[0]++;
        }
        int num = 0;
        while (pos[0] < n && data.charAt(pos[0]) != ',') {
            num = num * 10 + (data.charAt(pos[0]) - '0');
            pos[0]++;
        }
        if (pos[0] < n && data.charAt(pos[0]) == ',') pos[0]++;
        return sign * num;
    }
}`,
        lineByLineNotes: [
          "Tracking `lastValidLen` strips all trailing `,#` tokens in O(1) (`buf.resize(lastValidLen)` / `sb.setLength(lastValidLen)`), keeping the serialized string compact as requested.",
          "Note that BFS only enqueues children of non-null nodes, so even a 10^4-node skewed tree uses only `2N` tokens (never `2^N`).",
        ],
        equivalenceNote:
          "Both C++ and Java run identical compact BFS serialization and zero-split cursor deserialization.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each of the `N` nodes and at most `N + 1` null child slots is processed once in O(1) amortized time.",
        spaceExplanation:
          "BFS queue and output string require O(N) space without recursion stack or intermediate token arrays.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive Preorder DFS + string split token array",
          optimized: "Iterative BFS with trailing-null trimming + cursor parser",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N) (smaller constant factor)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N) string + O(N) split tokens + O(H) stack",
          optimized: "O(N) string + O(W) queue (no split array, no stack)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Very concise recursive logic",
          optimized: "Most compact output string; stack-safe on 10^4-deep skewed trees",
        },
        {
          parameter: "Limitations",
          bruteForce: "Emits all trailing `#`s; recursion stack risk on deep trees",
          optimized: "Slightly more parsing boilerplate for the cursor",
        },
      ],
      preferableReason:
        "Compact BFS with trailing-null trimming and zero-split cursor parsing directly satisfies the compactness requirement while staying immune to deep-tree stack overflow.",
      tradeoffNote:
        "Make sure `serialize` and `deserialize` always use the same traversal order (both Preorder or both Level-Order); mixing them corrupts reconstruction.",
    },
    takeaways: {
      keyConcept:
        "Recording explicit null markers (`#`) makes a single Preorder or Level-Order traversal uniquely invertible even when node values repeat.",
      algorithmicPattern: "Tree Serialization / Level-Order & Cursor Parsing",
      commonMistakes: [
        "Using `ArrayDeque` in Java for nullable BFS serialization (`ArrayDeque` forbids `null` elements—use `LinkedList` instead).",
        "Splitting without handling negative numbers or multi-digit integers properly.",
      ],
      edgeCases: [
        "Empty tree `root == null` -> `serialize` returns `\"\"`, `deserialize(\"\")` returns `null`.",
        "Tree with duplicate node values `[1, 1, 1]` -> preserved accurately.",
        "Deep right-skewed chain -> BFS emits only `O(N)` `#` markers (never exponential `2^N`).",
      ],
      interviewTips: [
        "Emphasize why `split()` can be avoided using a cursor index for faster, lower-memory deserialization.",
        "Clarify that Preorder + `#` works too, and explain why Postorder + `#` would require reversing or reading from the end.",
      ],
      relatedProblemIds: [
        "construct-a-bt-from-preorder-and-inorder",
        "count-total-nodes-in-a-complete-bt",
      ],
    },
  },
  {
    id: "morris-inorder-traversal-",
    sequenceNumber: 306,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--traversal-in-constant-space",
    topicTitle: "Traversal in Constant Space",
    title: "Morris Inorder Traversal",
    difficulty: "Pro",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/morris-inorder-traversal-",
      leetcodeUrl: "https://leetcode.com/problems/binary-tree-inorder-traversal/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/morris-inorder-traversal",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return its inorder traversal (`Left -> Root -> Right`) as a list of node values, aiming for O(1) auxiliary space without using recursion or an explicit stack.",
      inputFormat:
        "Root `TreeNode` `root` of a binary tree where each node holds `int data`.",
      outputFormat:
        "Return a list/vector of integers representing the inorder visit sequence.",
      constraints: [
        "1 <= Number of Nodes <= 100 (implementations also handle empty trees safely)",
        "-100 <= TreeNode.data <= 100",
      ],
      examples: [
        {
          input: "root = [1, 4, null, 4, 2]",
          output: "[4, 4, 2, 1]",
          explanation:
            "Left child 4 has left leaf 4 and right leaf 2 (`[4, 4, 2]`), followed by root 1.",
        },
        {
          input: "root = [1, null, 2, 3]",
          output: "[1, 3, 2]",
          explanation:
            "Root 1 has no left child, so 1 comes first; in right subtree 2, left child 3 precedes 2.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> getInorder(TreeNode* root)` | Java: `public List<Integer> getInorder(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Iterative Explicit Stack Inorder Traversal",
      intuition: {
        thinking:
          "To mimic inorder recursion iteratively, we push every ancestor onto an explicit stack while walking as far left as possible, then pop the top node, record its value, and shift to its right child.",
        coreIdea:
          "Maintain pointer `curr = root` and an explicit stack `st`. While `curr != null || !st.empty()`: push all left descendants onto `st`, pop `curr`, append `curr.data`, and set `curr = curr.right`.",
        whyItWorks:
          "The explicit stack suspends parent nodes in LIFO order until their entire left subtree has been visited, reproducing `Left -> Root -> Right` identically to recursion.",
      },
      visual: {
        title: "Explicit Stack Inorder on [1, 4, null, 4, 2]",
        caption: "Stack holds [1, 4, 4] on initial left descent before popping in inorder [4, 4, 2, 1].",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "#4 (stack)", highlight: "accent" },
            { id: "n4a", x: 100, y: 106, label: "4", sub: "#2 (stack)", highlight: "warn" },
            { id: "n4b", x: 50, y: 176, label: "4", sub: "#1 (pop)", highlight: "success" },
            { id: "n2", x: 150, y: 176, label: "2", sub: "#3 (pop)", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n4a", highlight: true },
            { from: "n4a", to: "n4b", highlight: true },
            { from: "n4a", to: "n2" },
          ],
        },
        components: [
          {
            label: "Explicit Stack",
            desc: "Stores O(H) pending ancestor pointers while descending left spines.",
          },
          {
            label: "Pop-and-Right Step",
            desc: "Popping a node marks completion of its left subtree, emits its value, and pivots to `curr.right`.",
          },
        ],
        walkthroughSteps: [
          "Push 1 -> 4 -> 4 (leaf) onto stack.",
          "Pop leaf 4 (#1), right is null; pop parent 4 (#2), move to right child 2.",
          "Push and pop 2 (#3); finally pop root 1 (#4) -> `[4, 4, 2, 1]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize empty stack `st`, result list `ans`, and `curr = root`.",
          "While `curr != null || !st.empty()`: push `curr` and set `curr = curr.left` until `curr == null`.",
          "Pop `curr` from `st`, append `curr.data` to `ans`, and set `curr = curr.right`.",
          "Return `ans`.",
        ],
        pseudocode: `function getInorder(root):
    ans <- []
    st <- stack()
    curr <- root
    while curr != null or st not empty:
        while curr != null:
            st.push(curr)
            curr <- curr.left
        curr <- st.pop()
        ans.append(curr.data)
        curr <- curr.right
    return ans`,
      },
      code: {
        cpp: `#include <stack>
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
public:
    vector<int> getInorder(TreeNode* root) {
        vector<int> ans;
        stack<TreeNode*> st;
        TreeNode* curr = root;

        while (curr != nullptr || !st.empty()) {
            while (curr != nullptr) {
                st.push(curr);
                curr = curr->left;
            }
            curr = st.top();
            st.pop();
            ans.push_back(curr->data);
            curr = curr->right;
        }
        return ans;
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
    public List<Integer> getInorder(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode curr = root;

        while (curr != null || !st.isEmpty()) {
            while (curr != null) {
                st.push(curr);
                curr = curr.left;
            }
            curr = st.pop();
            ans.add(curr.data);
            curr = curr.right;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Requires no recursion, avoiding call-stack overflow, yet still uses O(H) heap space for the explicit stack.",
          "Matches `getInorder` starter method name cleanly.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical explicit-stack iterative inorder traversal.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) auxiliary",
        timeExplanation: "Every node is pushed and popped once.",
        spaceExplanation: "Explicit stack grows up to tree height `H` (`O(N)` worst case on left-skewed trees).",
      },
    },
    optimized: {
      label: "Morris Inorder Traversal (O(1) Threaded Space)",
      intuition: {
        thinking:
          "Why does an explicit stack need O(H) space? Only to remember how to return to `curr` after finishing `curr.left`! The rightmost node `pred` of `curr.left` always has `pred.right == null`, so we can temporarily link `pred.right = curr` as a return bridge—and delete the bridge when we cross back to `curr`.",
        coreIdea:
          "Walk `curr = root`. If `curr.left == null`, emit `curr.data` and move `curr = curr.right`. Otherwise find the rightmost node `pred` in `curr.left` (stopping if `pred.right == null` or `pred.right == curr`): if `pred.right == null`, create thread `pred.right = curr` and go `curr = curr.left`; if `pred.right == curr`, erase thread (`pred.right = null`), emit `curr.data`, and go `curr = curr.right`.",
        whyItWorks:
          "First visit to `curr` creates the return thread before entering `curr.left`; second visit arrives via `pred.right == curr` right after the entire left subtree finishes, cleanly deletes the thread, emits `curr.data`, and moves to `curr.right`.",
        bruteForceBottleneck:
          "Allocates O(H) auxiliary memory for an explicit stack or recursion frames.",
        eliminatedWork:
          "Eliminates the explicit stack completely by storing return links inside unused null `right` pointers of inorder predecessors.",
        techniqueUsed: "Morris Threaded Binary Tree Traversal",
        comparisonWithBruteForce:
          "Retains O(N) time while cutting auxiliary space from O(H) down to strict O(1), leaving the original tree structure restored at termination.",
      },
      visual: {
        title: "Morris Thread Creation & Cleanup on [1, 4, null, 4, 2]",
        caption: "Temporary dashed thread 2 -> 1 returns control to root 1 after left subtree [4, 4, 2] finishes.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "curr", highlight: "accent" },
            { id: "n4a", x: 100, y: 106, label: "4", sub: "L", highlight: "warn" },
            { id: "n4b", x: 50, y: 176, label: "4", sub: "pred(4)", highlight: "success" },
            { id: "n2", x: 150, y: 176, label: "2", sub: "pred(1)", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n4a" },
            { from: "n4a", to: "n4b" },
            { from: "n4a", to: "n2" },
            { from: "n2", to: "n1", label: "thread", dashed: true, highlight: true },
          ],
        },
        components: [
          {
            label: "Inorder Predecessor Thread",
            desc: "Rightmost node of `curr.left` gets `pred.right = curr` before entering `curr.left`.",
          },
          {
            label: "Thread Removal & Emit",
            desc: "On returning to `curr` (`pred.right == curr`), `pred.right` is reset to `null` and `curr.data` is emitted.",
          },
        ],
        walkthroughSteps: [
          "At 1: link `2.right = 1`, step `curr = 4`.",
          "At 4: link `4(leaf).right = 4`, step `curr = 4(leaf)`; emit 4, follow thread to 4, cut thread, emit 4.",
          "Step right to 2: emit 2, follow thread `2.right` back to 1, cut `2.right = null`, emit 1 -> `[4, 4, 2, 1]`.",
        ],
      },
      algorithm: {
        steps: [
          "Set `curr = root` and `ans = []`.",
          "While `curr != null`: if `curr.left == null`, emit `curr.data` and advance `curr = curr.right`.",
          "Otherwise set `pred = curr.left` and advance `pred = pred.right` while `pred.right != null && pred.right != curr`.",
          "If `pred.right == null`, set `pred.right = curr` and `curr = curr.left`.",
          "Else (`pred.right == curr`), reset `pred.right = null`, emit `curr.data`, and set `curr = curr.right`.",
        ],
        pseudocode: `function getInorder(root):
    ans <- []
    curr <- root
    while curr != null:
        if curr.left == null:
            ans.append(curr.data)
            curr <- curr.right
        else:
            pred <- curr.left
            while pred.right != null and pred.right != curr:
                pred <- pred.right
            if pred.right == null:
                pred.right <- curr
                curr <- curr.left
            else:
                pred.right <- null
                ans.append(curr.data)
                curr <- curr.right
    return ans`,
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
    vector<int> getInorder(TreeNode* root) {
        vector<int> ans;
        TreeNode* curr = root;

        while (curr != nullptr) {
            if (curr->left == nullptr) {
                ans.push_back(curr->data);
                curr = curr->right;
            } else {
                TreeNode* pred = curr->left;
                while (pred->right != nullptr && pred->right != curr) {
                    pred = pred->right;
                }
                if (pred->right == nullptr) {
                    // Create temporary thread to return after left subtree finishes
                    pred->right = curr;
                    curr = curr->left;
                } else {
                    // Restore original tree pointer and emit curr
                    pred->right = nullptr;
                    ans.push_back(curr->data);
                    curr = curr->right;
                }
            }
        }
        return ans;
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
    public List<Integer> getInorder(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        TreeNode curr = root;

        while (curr != null) {
            if (curr.left == null) {
                ans.add(curr.data);
                curr = curr.right;
            } else {
                TreeNode pred = curr.left;
                while (pred.right != null && pred.right != curr) {
                    pred = pred.right;
                }
                if (pred.right == null) {
                    // Thread predecessor back to curr
                    pred.right = curr;
                    curr = curr.left;
                } else {
                    // Remove thread, visit curr, and move right
                    pred.right = null;
                    ans.add(curr.data);
                    curr = curr.right;
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "The `pred->right != curr` check terminates the inner walk on the second visit to `curr`.",
          "Always resetting `pred->right = nullptr` guarantees the tree is completely unmodified after `getInorder` returns.",
        ],
        equivalenceNote:
          "Both C++ and Java implement strict O(1) auxiliary space Morris Inorder Traversal with full tree restoration.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1) auxiliary",
        timeExplanation:
          "Each right-spine edge in a left subtree is traversed at most twice by `pred` (once to build the thread, once to remove it), yielding amortized O(N) total steps.",
        spaceExplanation: "Only two node pointers (`curr`, `pred`) are used besides the output vector.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Explicit stack iterative inorder",
          optimized: "Morris threaded inorder traversal",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) auxiliary stack",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Read-only on tree pointers; thread-safe for concurrent readers",
          optimized: "Zero stack memory; satisfies O(1) space constraint",
        },
        {
          parameter: "Limitations",
          bruteForce: "Consumes O(N) memory on skewed trees",
          optimized: "Temporarily mutates pointers mid-traversal",
        },
      ],
      preferableReason:
        "Morris Inorder Traversal hits the optimal O(N) time and O(1) auxiliary space bound while cleanly restoring every modified pointer.",
      tradeoffNote:
        "Never break early out of Morris traversal without cleaning up active threads, or you will leave cycles in the tree!",
    },
    takeaways: {
      keyConcept:
        "In Morris Inorder, `curr.data` is emitted either when `curr.left == null` OR on the SECOND visit to `curr` (when cutting the predecessor thread).",
      algorithmicPattern: "Morris Threaded Traversal (O(1) Space)",
      commonMistakes: [
        "Emitting `curr.data` when *creating* the thread instead of when *removing* it (that turns Inorder into Preorder!).",
        "Forgetting `pred.right != curr` in the `while` condition, causing an infinite cycle.",
      ],
      edgeCases: [
        "Empty tree `root == null` -> returns `[]`.",
        "Right-skewed tree -> `curr.left` is always `null`, never enters `else`.",
        "Left-skewed tree -> builds and cleans `N - 1` single-hop threads.",
      ],
      interviewTips: [
        "Be ready to prove amortized O(N) time: every edge belongs to the right spine of at most one node's left subtree, so `pred` traverses each edge at most twice.",
        "Highlight the exact one-line difference between Morris Inorder and Morris Preorder.",
      ],
      relatedProblemIds: ["morris-preorder-traversal-", "flatten-binary-tree-to-linked-list"],
    },
  },
  {
    id: "morris-preorder-traversal-",
    sequenceNumber: 307,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--traversal-in-constant-space",
    topicTitle: "Traversal in Constant Space",
    title: "Morris Preorder Traversal",
    difficulty: "Pro",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/morris-preorder-traversal-",
      leetcodeUrl: "https://leetcode.com/problems/binary-tree-preorder-traversal/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/morris-preorder-traversal",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return its preorder traversal (`Root -> Left -> Right`) as a list of node values, aiming for O(1) auxiliary space without recursion or an explicit stack.",
      inputFormat:
        "Root `TreeNode` `root` of a binary tree with `TreeNode.data` values.",
      outputFormat:
        "Return a list/vector of integers representing the preorder visit order.",
      constraints: [
        "1 <= Number of Nodes <= 100 (implementations also handle empty trees cleanly)",
        "-100 <= TreeNode.data <= 100",
      ],
      examples: [
        {
          input: "root = [1, 4, null, 4, 2]",
          output: "[1, 4, 4, 2]",
          explanation:
            "Visit root 1 first, then left child 4, then its left leaf 4, then its right leaf 2.",
        },
        {
          input: "root = [1]",
          output: "[1]",
          explanation: "Single root node yields [1].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> preorder(TreeNode* root)` | Java: `public List<Integer> preorder(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Iterative Explicit Stack Preorder Traversal",
      intuition: {
        thinking:
          "Preorder visits `Root -> Left -> Right`. Using an explicit stack, we pop and emit the current root immediately, then push its `right` child before its `left` child so that `left` is popped and processed first.",
        coreIdea:
          "Push `root` onto stack `st`. While `st` is non-empty: pop `curr`, append `curr.data`, push `curr.right` if non-null, and push `curr.left` if non-null.",
        whyItWorks:
          "LIFO ordering ensures `curr.left` sits on top of `curr.right`, processing the entire left subtree before popping `curr.right`.",
      },
      visual: {
        title: "Explicit Stack Preorder on [1, 4, null, 4, 2]",
        caption: "Pop 1 (#1) -> push 4 -> pop 4 (#2) -> push 2, 4 -> pop 4 (#3) -> pop 2 (#4).",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "#1", highlight: "accent" },
            { id: "n4a", x: 100, y: 106, label: "4", sub: "#2", highlight: "warn" },
            { id: "n4b", x: 50, y: 176, label: "4", sub: "#3", highlight: "success" },
            { id: "n2", x: 150, y: 176, label: "2", sub: "#4", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n4a", highlight: true },
            { from: "n4a", to: "n4b", highlight: true },
            { from: "n4a", to: "n2" },
          ],
        },
        components: [
          {
            label: "Right-Before-Left Push",
            desc: "Pushing `right` first puts `left` on top of the stack for immediate Root -> Left -> Right ordering.",
          },
          {
            label: "O(H) Stack Space",
            desc: "Stack stores up to O(N) deferred right subtrees in the worst case.",
          },
        ],
        walkthroughSteps: [
          "Push 1, pop 1 (#1); push left child 4.",
          "Pop 4 (#2); push right child 2, then left child 4.",
          "Pop leaf 4 (#3), then pop 2 (#4) -> `[1, 4, 4, 2]`.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`. Push `root` onto stack `st`.",
          "While `st` is non-empty: pop `curr` and append `curr.data` to `ans`.",
          "If `curr.right != null`, push `curr.right`.",
          "If `curr.left != null`, push `curr.left`.",
          "Return `ans`.",
        ],
        pseudocode: `function preorder(root):
    if root == null: return []
    ans <- []
    st <- stack([root])
    while st not empty:
        curr <- st.pop()
        ans.append(curr.data)
        if curr.right != null: st.push(curr.right)
        if curr.left != null: st.push(curr.left)
    return ans`,
      },
      code: {
        cpp: `#include <stack>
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
public:
    vector<int> preorder(TreeNode* root) {
        vector<int> ans;
        if (root == nullptr) return ans;

        stack<TreeNode*> st;
        st.push(root);
        while (!st.empty()) {
            TreeNode* curr = st.top();
            st.pop();
            ans.push_back(curr->data);
            if (curr->right != nullptr) st.push(curr->right);
            if (curr->left != nullptr) st.push(curr->left);
        }
        return ans;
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
    public List<Integer> preorder(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        if (root == null) return ans;

        Deque<TreeNode> st = new ArrayDeque<>();
        st.push(root);
        while (!st.isEmpty()) {
            TreeNode curr = st.pop();
            ans.add(curr.data);
            if (curr.right != null) st.push(curr.right);
            if (curr.left != null) st.push(curr.left);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Pushing `right` before `left` guarantees `left` is popped immediately after `curr`.",
          "Matches `preorder` starter method name cleanly.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical explicit-stack iterative preorder traversal.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) auxiliary (O(N) worst case)",
        timeExplanation: "Every node is pushed and popped once.",
        spaceExplanation: "Explicit stack holds deferred right children up to O(N) nodes.",
      },
    },
    optimized: {
      label: "Morris Preorder Traversal (O(1) Threaded Space)",
      intuition: {
        thinking:
          "Morris Preorder uses the exact same temporary predecessor-threading mechanism as Morris Inorder, with ONE tiny shift: in Preorder (`Root -> Left -> Right`), `curr` must be recorded on its FIRST visit—right when we create the thread `pred.right = curr`—not on its second visit when we delete the thread!",
        coreIdea:
          "Set `curr = root`. If `curr.left == null`, append `curr.data` and advance `curr = curr.right`. Else find rightmost `pred` in `curr.left`: if `pred.right == null`, create thread `pred.right = curr`, append `curr.data` NOW, and descend `curr = curr.left`; if `pred.right == curr`, delete thread (`pred.right = null`) and advance `curr = curr.right`.",
        whyItWorks:
          "Emitting `curr.data` when creating `pred.right = curr` outputs every node before its left subtree; when control returns via the thread, `curr` was already emitted so we simply remove the thread and jump into `curr.right`.",
        bruteForceBottleneck:
          "Uses O(H) / O(N) auxiliary stack memory to track deferred right subtrees.",
        eliminatedWork:
          "Eliminates the explicit stack completely using temporary predecessor threads that are restored cleanly before termination.",
        techniqueUsed: "Morris Threaded Binary Tree Preorder",
        comparisonWithBruteForce:
          "Achieves the same O(N) time with strict O(1) auxiliary space and leaves the tree unmodified.",
      },
      visual: {
        title: "Morris Preorder Emit-on-Thread-Creation on [1, 4, null, 4, 2]",
        caption: "Emit 1 when threading 2->1, emit 4 when threading 4->4, then emit 4 and 2.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "emit #1, thread 2->1", highlight: "accent" },
            { id: "n4a", x: 100, y: 106, label: "4", sub: "emit #2, thread 4->4", highlight: "warn" },
            { id: "n4b", x: 50, y: 176, label: "4", sub: "emit #3", highlight: "success" },
            { id: "n2", x: 150, y: 176, label: "2", sub: "emit #4", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n4a", highlight: true },
            { from: "n4a", to: "n4b", highlight: true },
            { from: "n4a", to: "n2" },
            { from: "n2", to: "n1", label: "cleanup", dashed: true },
          ],
        },
        components: [
          {
            label: "Emit Before Descending Left",
            desc: "`ans.push_back(curr.data)` happens in the `pred.right == null` branch right before `curr = curr.left`.",
          },
          {
            label: "Silent Thread Removal",
            desc: "In the `pred.right == curr` branch, we only reset `pred.right = null` and advance `curr = curr.right`.",
          },
        ],
        walkthroughSteps: [
          "At 1: `pred = 2`, set `2.right = 1`, emit `1`, move `curr = 4`.",
          "At 4: `pred = 4(leaf)`, set `4(leaf).right = 4`, emit `4`, move `curr = 4(leaf)`; emit `4`, return & cut thread, move to `2`.",
          "At 2: emit `2`, return via `2.right` to `1`, cut `2.right = null`, move `1.right` (null) -> `[1, 4, 4, 2]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `curr = root` and empty list `ans`.",
          "While `curr != null`: if `curr.left == null`, append `curr.data` and set `curr = curr.right`.",
          "Otherwise find rightmost `pred` in `curr.left` while `pred.right != null && pred.right != curr`.",
          "If `pred.right == null`: set `pred.right = curr`, append `curr.data` to `ans`, and move `curr = curr.left`.",
          "Else (`pred.right == curr`): reset `pred.right = null` and move `curr = curr.right`.",
        ],
        pseudocode: `function preorder(root):
    ans <- []
    curr <- root
    while curr != null:
        if curr.left == null:
            ans.append(curr.data)
            curr <- curr.right
        else:
            pred <- curr.left
            while pred.right != null and pred.right != curr:
                pred <- pred.right
            if pred.right == null:
                pred.right <- curr
                ans.append(curr.data)
                curr <- curr.left
            else:
                pred.right <- null
                curr <- curr.right
    return ans`,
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
    vector<int> preorder(TreeNode* root) {
        vector<int> ans;
        TreeNode* curr = root;

        while (curr != nullptr) {
            if (curr->left == nullptr) {
                ans.push_back(curr->data);
                curr = curr->right;
            } else {
                TreeNode* pred = curr->left;
                while (pred->right != nullptr && pred->right != curr) {
                    pred = pred->right;
                }
                if (pred->right == nullptr) {
                    // Emit root BEFORE descending into its left subtree
                    pred->right = curr;
                    ans.push_back(curr->data);
                    curr = curr->left;
                } else {
                    pred->right = nullptr;
                    curr = curr->right;
                }
            }
        }
        return ans;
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
    public List<Integer> preorder(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        TreeNode curr = root;

        while (curr != null) {
            if (curr.left == null) {
                ans.add(curr.data);
                curr = curr.right;
            } else {
                TreeNode pred = curr.left;
                while (pred.right != null && pred.right != curr) {
                    pred = pred.right;
                }
                if (pred.right == null) {
                    // Preorder records curr on first visit when threading
                    pred.right = curr;
                    ans.add(curr.data);
                    curr = curr.left;
                } else {
                    pred.right = null;
                    curr = curr.right;
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Moving `ans.push_back(curr->data)` from the `else` branch (Inorder) into the `if (pred->right == nullptr)` branch converts Morris Inorder directly into Morris Preorder.",
          "The tree's right pointers are completely restored before returning.",
        ],
        equivalenceNote:
          "Both C++ and Java execute O(1)-space Morris Preorder Traversal identically.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1) auxiliary",
        timeExplanation:
          "Amortized O(N) because every right-spine edge in a left subtree is visited at most twice by `pred`.",
        spaceExplanation: "Uses only two pointers (`curr`, `pred`) in addition to the output list.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Explicit stack iterative preorder",
          optimized: "Morris threaded preorder traversal",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) auxiliary stack",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not mutate tree pointers even temporarily",
          optimized: "Strict O(1) extra memory without recursion or stack",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(N) worst-case stack memory",
          optimized: "Temporarily modifies right pointers during traversal",
        },
      ],
      preferableReason:
        "Morris Preorder Traversal achieves O(N) time and strict O(1) auxiliary space simply by emitting `curr` when creating each predecessor thread.",
      tradeoffNote:
        "For read-only/concurrent trees, prefer explicit stack or recursion; for strict O(1) auxiliary space, Morris Preorder is optimal.",
    },
    takeaways: {
      keyConcept:
        "Moving the emission of `curr.data` from thread-removal (`pred.right == curr`) to thread-creation (`pred.right == null`) turns Morris Inorder into Morris Preorder.",
      algorithmicPattern: "Morris Threaded Traversal (O(1) Space)",
      commonMistakes: [
        "Emitting `curr.data` in BOTH branches (`pred.right == null` and `pred.right == curr`), duplicating internal nodes.",
        "Leaving `pred.right = curr` uncleaned when finishing a left subtree.",
      ],
      edgeCases: [
        "Single-node tree `[1]` -> `curr.left == null`, emits `[1]` immediately.",
        "Empty tree `root == null` -> returns `[]`.",
        "Left-skewed tree -> emits root-to-leaf order on thread creation, then unwinds cleanly.",
      ],
      interviewTips: [
        "Explain Morris Inorder and Morris Preorder side-by-side—interviewers love seeing that you understand why moving one line changes the traversal order.",
        "Mention that Morris Postorder can be done by running symmetric `Root -> Right -> Left` Morris and reversing the result (though reversing the output array is the standard trick).",
      ],
      relatedProblemIds: ["morris-inorder-traversal-", "flatten-binary-tree-to-linked-list"],
    },
  },
  {
    id: "search-in-bst",
    sequenceNumber: 308,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--theory-and-basics",
    topicTitle: "Theory and Basics",
    title: "Search in BST",
    difficulty: "Basic",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/search-in-bst",
      leetcodeUrl: "https://leetcode.com/problems/search-in-a-binary-search-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/search-in-a-binary-search-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a Binary Search Tree (BST) with unique values and a target integer `val`, find and return the `TreeNode` whose value equals `val` (representing the subtree rooted at that node). If no such node exists in the BST, return `null`.",
      inputFormat:
        "Root `TreeNode` `root` of a valid BST (`TreeNode.data`) and target integer `val`.",
      outputFormat:
        "Return the matching `TreeNode` reference, or `null` if `val` is absent.",
      constraints: [
        "1 <= Number of Nodes <= 5000",
        "1 <= TreeNode.data <= 10^7",
        "1 <= val <= 10^7",
        "All node values in the BST are unique.",
      ],
      examples: [
        {
          input: "root = [4, 2, 7, 1, 3], val = 2",
          output: "[2, 1, 3]",
          explanation:
            "Starting at 4, since 2 < 4 we move left to node 2, which matches `val = 2` and returns the subtree [2, 1, 3].",
        },
        {
          input: "root = [4, 2, 7, 1, 3], val = 5",
          output: "[]",
          explanation:
            "5 > 4 moves right to 7, then 5 < 7 moves left to null, so null is returned.",
        },
      ],
      starterSignatureNote:
        "C++: `TreeNode* searchBST(TreeNode* root, int val)` | Java: `public TreeNode searchBST(TreeNode root, int val)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "General Binary Tree DFS (Ignoring BST Order)",
      intuition: {
        thinking:
          "Treating the tree as an arbitrary unordered binary tree, we can search for `val` by recursively checking the current node and then exploring both its left and right subtrees until a match is found.",
        coreIdea:
          "If `root == null || root.data == val`, return `root`. Otherwise search `left = searchBST(root.left, val)`; if non-null return `left`, else return `searchBST(root.right, val)`.",
        whyItWorks:
          "Checking both subtrees guarantees every node is inspected until `val` is located or all `N` nodes are exhausted.",
      },
      visual: {
        title: "Unordered DFS Scan on [4, 2, 7, 1, 3], val = 2",
        caption: "Checks nodes without pruning the impossible right subtree (7) ahead of time.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n4", x: 170, y: 34, label: "4", sub: "!= 2", highlight: "warn" },
            { id: "n2", x: 95, y: 104, label: "2", sub: "match!", highlight: "success" },
            { id: "n7", x: 245, y: 104, label: "7", sub: "would scan if miss" },
            { id: "n1", x: 55, y: 174, label: "1" },
            { id: "n3", x: 135, y: 174, label: "3" },
          ],
          edges: [
            { from: "n4", to: "n2", highlight: true },
            { from: "n4", to: "n7" },
            { from: "n2", to: "n1" },
            { from: "n2", to: "n3" },
          ],
        },
        components: [
          {
            label: "Exhaustive Fallback",
            desc: "If `val` is in the right subtree or absent (e.g., `val = 5`), DFS explores every node in the entire left subtree first.",
          },
          {
            label: "Call Stack",
            desc: "Uses O(H) stack frames even though a single path search needs zero recursion.",
          },
        ],
        walkthroughSteps: [
          "At 4: `4 != 2`, recurse into `left` (node 2).",
          "At 2: `2 == 2` -> returns node 2 (had `val = 5`, it would also visit 1, 3, and 7).",
          "Returns subtree rooted at 2 (`[2, 1, 3]`).",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null || root.data == val`, return `root`.",
          "Recursively search `leftRes = searchBST(root.left, val)`.",
          "If `leftRes != null`, return `leftRes`.",
          "Otherwise return `searchBST(root.right, val)`.",
        ],
        pseudocode: `function searchBST(root, val):
    if root == null or root.data == val:
        return root
    leftRes <- searchBST(root.left, val)
    if leftRes != null: return leftRes
    return searchBST(root.right, val)`,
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
    TreeNode* searchBST(TreeNode* root, int val) {
        if (root == nullptr || root->data == val) return root;
        TreeNode* leftRes = searchBST(root->left, val);
        if (leftRes != nullptr) return leftRes;
        return searchBST(root->right, val);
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
    public TreeNode searchBST(TreeNode root, int val) {
        if (root == null || root.data == val) return root;
        TreeNode leftRes = searchBST(root.left, val);
        if (leftRes != null) return leftRes;
        return searchBST(root.right, val);
    }
}`,
        lineByLineNotes: [
          "Ignores the BST invariant (`left < root < right`), forcing O(N) work whenever `val` is absent or in the far right subtree.",
          "Consumes O(H) recursion stack frames.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical general binary-tree DFS searches.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H)",
        timeExplanation: "In the worst case (when `val` is absent), visits all `N` nodes.",
        spaceExplanation: "Recursion stack depth equals tree height `H`.",
      },
    },
    optimized: {
      label: "Iterative BST Binary-Search Descent (O(H) Time, O(1) Space)",
      intuition: {
        thinking:
          "In a BST, every node's left subtree has values strictly smaller than `node.data`, and its right subtree has values strictly larger. That lets us discard half the remaining tree at every step—just like binary search—using a simple `while` loop with O(1) space!",
        coreIdea:
          "Start `curr = root`. While `curr != null && curr.data != val`, set `curr = (val < curr.data) ? curr.left : curr.right`. Return `curr`.",
        whyItWorks:
          "If `val < curr.data`, `val` cannot possibly appear in `curr.right` (all >= `curr.data`), so descending strictly into `curr.left` (and symmetrically `curr.right`) visits at most one node per level.",
        bruteForceBottleneck:
          "Searches both subtrees (`O(N)` time) and uses `O(H)` recursion stack frames.",
        eliminatedWork:
          "Prunes the entire opposite subtree at every comparison and eliminates recursion stack overhead via an iterative pointer walk.",
        techniqueUsed: "BST Order Pruning + Iterative Descent",
        comparisonWithBruteForce:
          "Improves time from O(N) to O(H) (`O(log N)` balanced) and drops auxiliary space from O(H) down to strict O(1).",
      },
      visual: {
        title: "BST-Guided Search on [4, 2, 7, 1, 3], val = 2",
        caption: "Since 2 < 4, right subtree rooted at 7 is pruned immediately; next step hits 2.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n4", x: 170, y: 34, label: "4", sub: "2 < 4 -> L", highlight: "accent" },
            { id: "n2", x: 95, y: 104, label: "2", sub: "2 == 2!", highlight: "success" },
            { id: "n7", x: 245, y: 104, label: "7", sub: "pruned", highlight: "pruned" },
            { id: "n1", x: 55, y: 174, label: "1" },
            { id: "n3", x: 135, y: 174, label: "3" },
          ],
          edges: [
            { from: "n4", to: "n2", label: "<", highlight: true },
            { from: "n4", to: "n7", dashed: true },
            { from: "n2", to: "n1" },
            { from: "n2", to: "n3" },
          ],
        },
        components: [
          {
            label: "Directional Comparison",
            desc: "`val < curr.data` moves strictly left; `val > curr.data` moves strictly right.",
          },
          {
            label: "Single Pointer State",
            desc: "Only `curr` is maintained across iterations—no stack or queue needed.",
          },
        ],
        walkthroughSteps: [
          "Start at `curr = 4`: `2 < 4`, prune right subtree (7) and move `curr = 2`.",
          "At `curr = 2`: `2 == 2`, loop terminates immediately.",
          "Return node 2 (`[2, 1, 3]`).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `curr = root`.",
          "While `curr != null && curr.data != val`: if `val < curr.data`, set `curr = curr.left`; else `curr = curr.right`.",
          "Return `curr` (either the matching `TreeNode` or `null`).",
        ],
        pseudocode: `function searchBST(root, val):
    curr <- root
    while curr != null and curr.data != val:
        if val < curr.data:
            curr <- curr.left
        else:
            curr <- curr.right
    return curr`,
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
    TreeNode* searchBST(TreeNode* root, int val) {
        TreeNode* curr = root;
        while (curr != nullptr && curr->data != val) {
            curr = (val < curr->data) ? curr->left : curr->right;
        }
        return curr;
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
    public TreeNode searchBST(TreeNode root, int val) {
        TreeNode curr = root;
        while (curr != null && curr.data != val) {
            curr = (val < curr.data) ? curr.left : curr.right;
        }
        return curr;
    }
}`,
        lineByLineNotes: [
          "The ternary `(val < curr->data) ? curr->left : curr->right` executes one branch per level down the BST.",
          "When `val` is absent, `curr` naturally hits `nullptr` and returns `nullptr`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same 4-line iterative BST binary search.",
      },
      complexity: {
        time: "O(H)",
        space: "O(1)",
        timeExplanation:
          "Descends at most one node per tree level: `O(log N)` for a balanced BST and `O(N)` worst-case for a skewed chain.",
        spaceExplanation: "Uses only a single pointer `curr` without recursion.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "General binary tree DFS over all nodes",
          optimized: "Iterative BST-guided pointer descent",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(H) (O(log N) balanced)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) recursion stack",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even if the tree violates BST ordering",
          optimized: "Half the remaining tree pruned per step; zero stack space",
        },
        {
          parameter: "Limitations",
          bruteForce: "Linear scan misses BST binary search speedup",
          optimized: "Requires valid BST ordering invariant",
        },
      ],
      preferableReason:
        "Iterative BST search exploits the BST property to run in O(H) time and strict O(1) space.",
      tradeoffNote:
        "On a completely unbalanced (skewed) BST, `H = N` so time is still O(N), though iterative traversal prevents stack overflow.",
    },
    takeaways: {
      keyConcept:
        "Comparing `val` against `curr.data` turns tree search into a single root-to-node walk in O(H) time and O(1) space.",
      algorithmicPattern: "Binary Search Tree Descent",
      commonMistakes: [
        "Returning `curr.data` instead of the `TreeNode` pointer/reference itself.",
        "Using recursion unnecessarily and incurring O(H) stack space when an iterative `while` loop is 3 lines.",
      ],
      edgeCases: [
        "`root == null` -> returns `null`.",
        "`val` absent -> loop exits at `null` and returns `null`.",
        "`val == root.data` -> returns `root` immediately in O(1).",
      ],
      interviewTips: [
        "Always point out the space savings of iterative `while` over tail recursion (`O(1)` vs `O(H)`).",
        "Distinguish `O(log N)` average/balanced complexity from `O(H)` worst-case (`O(N)` skewed).",
      ],
      relatedProblemIds: ["floor-and-ceil-in-a-bst", "minimum-and-maximum-in-bst"],
    },
  },
  {
    id: "floor-and-ceil-in-a-bst",
    sequenceNumber: 309,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--theory-and-basics",
    topicTitle: "Theory and Basics",
    title: "Floor and Ceil in a BST",
    difficulty: "Core",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/floor-and-ceil-in-a-bst",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/floor-and-ceil-in-a-bst",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a Binary Search Tree and an integer `key`, find and return `[floor, ceil]`, where `floor` is the greatest node value `<= key` (or `-1` if none exists) and `ceil` is the smallest node value `>= key` (or `-1` if none exists).",
      inputFormat:
        "Root `TreeNode` `root` (`TreeNode.data`) and integer `key`.",
      outputFormat:
        "Return a 2-element list/vector `[floor, ceil]`.",
      constraints: [
        "1 <= Number of Nodes <= 5000",
        "1 <= TreeNode.data <= 10^7",
        "1 <= key <= 10^7",
      ],
      examples: [
        {
          input: "root = [8, 4, 12, 2, 6, 10, 14], key = 11",
          output: "[10, 12]",
          explanation:
            "Greatest value <= 11 in the BST is 10, and smallest value >= 11 is 12.",
        },
        {
          input: "root = [8, 4, 12, 2, 6, 10, 14], key = 15",
          output: "[14, -1]",
          explanation:
            "Greatest value <= 15 is 14; no node has value >= 15, so ceil is -1.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> floorCeilOfBST(TreeNode* root, int key)` | Java: `public List<Integer> floorCeilOfBST(TreeNode root, int key)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Inorder Sorted Flattening + Linear Scan",
      intuition: {
        thinking:
          "Because the inorder traversal of any BST produces all node values in sorted ascending order, we can collect all values via inorder traversal and then linearly find the largest element `<= key` and smallest element `>= key`.",
        coreIdea:
          "Perform inorder DFS to populate `sortedVals`. Initialize `floorVal = -1, ceilVal = -1`; scan `v` in `sortedVals`: if `v <= key`, update `floorVal = v`; if `v >= key && ceilVal == -1`, set `ceilVal = v`.",
        whyItWorks:
          "`sortedVals` is non-decreasing, so the last value `<= key` is the maximum `<= key` (floor), and the first value `>= key` is the minimum `>= key` (ceil).",
      },
      visual: {
        title: "Inorder Flattening on [8, 4, 12, 2, 6, 10, 14], key = 11",
        caption: "Traverses all 7 nodes into [2, 4, 6, 8, 10, 12, 14] before picking 10 and 12.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n8", x: 180, y: 32, label: "8", sub: "in[3]" },
            { id: "n4", x: 95, y: 102, label: "4", sub: "in[1]" },
            { id: "n12", x: 265, y: 102, label: "12", sub: "in[5] ceil", highlight: "success" },
            { id: "n2", x: 50, y: 172, label: "2", sub: "in[0]" },
            { id: "n6", x: 140, y: 172, label: "6", sub: "in[2]" },
            { id: "n10", x: 220, y: 172, label: "10", sub: "in[4] floor", highlight: "accent" },
            { id: "n14", x: 310, y: 172, label: "14", sub: "in[6]" },
          ],
          edges: [
            { from: "n8", to: "n4" },
            { from: "n8", to: "n12" },
            { from: "n4", to: "n2" },
            { from: "n4", to: "n6" },
            { from: "n12", to: "n10" },
            { from: "n12", to: "n14" },
          ],
        },
        components: [
          {
            label: "Full Inorder Array",
            desc: "Visits all `N` nodes and stores `[2, 4, 6, 8, 10, 12, 14]` in O(N) extra memory.",
          },
          {
            label: "Bound Scan",
            desc: "Last `v <= 11` gives `floor = 10`; first `v >= 11` gives `ceil = 12`.",
          },
        ],
        walkthroughSteps: [
          "Inorder DFS emits `[2, 4, 6, 8, 10, 12, 14]`.",
          "Scan elements `<= 11`: updates `floor = 2 -> 4 -> 6 -> 8 -> 10`.",
          "First element `>= 11` is `12` -> `ceil = 12`, returning `[10, 12]`.",
        ],
      },
      algorithm: {
        steps: [
          "Collect all node values into `vals` via inorder traversal.",
          "Initialize `floorVal = -1` and `ceilVal = -1`.",
          "Iterate `v` over `vals`: if `v <= key`, set `floorVal = v`; if `v >= key && ceilVal == -1`, set `ceilVal = v`.",
          "Return `{floorVal, ceilVal}`.",
        ],
        pseudocode: `function floorCeilOfBST(root, key):
    vals <- []
    inorder(root, vals)
    floorVal, ceilVal <- -1, -1
    for v in vals:
        if v <= key: floorVal <- v
        if v >= key and ceilVal == -1: ceilVal <- v
    return [floorVal, ceilVal]`,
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
    vector<int> floorCeilOfBST(TreeNode* root, int key) {
        vector<int> vals;
        inorder(root, vals);

        int floorVal = -1, ceilVal = -1;
        for (int v : vals) {
            if (v <= key) floorVal = v;
            if (v >= key && ceilVal == -1) ceilVal = v;
        }
        return {floorVal, ceilVal};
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

    public List<Integer> floorCeilOfBST(TreeNode root, int key) {
        List<Integer> vals = new ArrayList<>();
        inorder(root, vals);

        int floorVal = -1, ceilVal = -1;
        for (int v : vals) {
            if (v <= key) floorVal = v;
            if (v >= key && ceilVal == -1) ceilVal = v;
        }
        return Arrays.asList(floorVal, ceilVal);
    }
}`,
        lineByLineNotes: [
          "Uses `ceilVal == -1` safely because constraints guarantee `TreeNode.data >= 1`.",
          "Visits every node even though BST ordering can locate both bounds on one root-to-leaf path.",
        ],
        equivalenceNote:
          "Both C++ and Java flatten the BST via inorder traversal and scan for floor and ceil.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Inorder visits all `N` nodes and the linear scan touches up to `N` elements.",
        spaceExplanation: "Stores all `N` node values in `vals` plus O(H) recursion stack.",
      },
    },
    optimized: {
      label: "Single-Pass Iterative BST Search (O(H) Time, O(1) Space)",
      intuition: {
        thinking:
          "Whenever we stand at a node `curr` while binary-searching for `key`: if `curr.data == key`, then both `floor` and `ceil` equal `key`! If `curr.data < key`, `curr.data` is a candidate for `floor` (and we move right to seek an even larger value `<= key`). Symmetrically, if `curr.data > key`, `curr.data` is a candidate for `ceil` (and we move left to seek an even smaller value `>= key`).",
        coreIdea:
          "Maintain `curr = root`, `floorVal = -1`, `ceilVal = -1`. In a `while (curr != null)` loop: if `curr.data == key`, return `{key, key}`; if `curr.data < key`, set `floorVal = curr.data` and `curr = curr.right`; else set `ceilVal = curr.data` and `curr = curr.left`.",
        whyItWorks:
          "Moving right after seeing `curr.data < key` only encounters values larger than `curr.data`, so every successive `floorVal` assignment is strictly tighter (`closer to key`). Symmetrically, moving left after `curr.data > key` strictly tightens `ceilVal`.",
        bruteForceBottleneck:
          "Visits all `N` nodes and allocates an O(N) inorder array.",
        eliminatedWork:
          "Walks only one root-to-leaf path (`O(H)` steps) in O(1) space, computing both `floor` and `ceil` simultaneously.",
        techniqueUsed: "Single-Pass BST Binary Search",
        comparisonWithBruteForce:
          "Improves time from O(N) to O(H) (`O(log N)` balanced) and space from O(N) down to O(1).",
      },
      visual: {
        title: "Single-Pass Floor & Ceil Walk on Example 1 (key = 11)",
        caption: "Visits only 8 -> 12 -> 10, tightening floor to 10 and ceil to 12 in 3 steps.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n8", x: 180, y: 32, label: "8", sub: "8<11 -> floor=8", highlight: "warn" },
            { id: "n4", x: 95, y: 102, label: "4", highlight: "pruned" },
            { id: "n12", x: 265, y: 102, label: "12", sub: "12>11 -> ceil=12", highlight: "success" },
            { id: "n2", x: 50, y: 172, label: "2", highlight: "pruned" },
            { id: "n6", x: 140, y: 172, label: "6", highlight: "pruned" },
            { id: "n10", x: 220, y: 172, label: "10", sub: "10<11 -> floor=10", highlight: "accent" },
            { id: "n14", x: 310, y: 172, label: "14", highlight: "pruned" },
          ],
          edges: [
            { from: "n8", to: "n4", dashed: true },
            { from: "n8", to: "n12", label: ">", highlight: true },
            { from: "n4", to: "n2", dashed: true },
            { from: "n4", to: "n6", dashed: true },
            { from: "n12", to: "n10", label: "<", highlight: true },
            { from: "n12", to: "n14", dashed: true },
          ],
        },
        components: [
          {
            label: "Floor Update (`curr < key`)",
            desc: "Saves `curr.data` as the best `<= key` so far and descends right toward `key`.",
          },
          {
            label: "Ceil Update (`curr > key`)",
            desc: "Saves `curr.data` as the best `>= key` so far and descends left toward `key`.",
          },
        ],
        walkthroughSteps: [
          "At 8: `8 < 11` -> `floor = 8`, move right to 12.",
          "At 12: `12 > 11` -> `ceil = 12`, move left to 10.",
          "At 10: `10 < 11` -> `floor = 10`, move right to null -> return `[10, 12]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `floorVal = -1`, `ceilVal = -1`, and `curr = root`.",
          "While `curr != null`: if `curr.data == key`, return `{key, key}`.",
          "If `curr.data < key`, set `floorVal = curr.data` and advance `curr = curr.right`.",
          "Else (`curr.data > key`), set `ceilVal = curr.data` and advance `curr = curr.left`.",
          "Return `{floorVal, ceilVal}`.",
        ],
        pseudocode: `function floorCeilOfBST(root, key):
    floorVal, ceilVal <- -1, -1
    curr <- root
    while curr != null:
        if curr.data == key:
            return [key, key]
        if curr.data < key:
            floorVal <- curr.data
            curr <- curr.right
        else:
            ceilVal <- curr.data
            curr <- curr.left
    return [floorVal, ceilVal]`,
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
    vector<int> floorCeilOfBST(TreeNode* root, int key) {
        int floorVal = -1, ceilVal = -1;
        TreeNode* curr = root;

        while (curr != nullptr) {
            if (curr->data == key) {
                return {key, key};
            }
            if (curr->data < key) {
                floorVal = curr->data;
                curr = curr->right;
            } else {
                ceilVal = curr->data;
                curr = curr->left;
            }
        }
        return {floorVal, ceilVal};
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
    public List<Integer> floorCeilOfBST(TreeNode root, int key) {
        int floorVal = -1, ceilVal = -1;
        TreeNode curr = root;

        while (curr != null) {
            if (curr.data == key) {
                return Arrays.asList(key, key);
            }
            if (curr.data < key) {
                floorVal = curr.data;
                curr = curr.right;
            } else {
                ceilVal = curr.data;
                curr = curr.left;
            }
        }
        return Arrays.asList(floorVal, ceilVal);
    }
}`,
        lineByLineNotes: [
          "Combining floor and ceil into one `while` loop finds both bounds in a single root-to-leaf descent rather than two separate searches.",
          "When `key` matches a node exactly, returning `{key, key}` immediately avoids further traversal.",
        ],
        equivalenceNote:
          "Both C++ and Java find both `[floor, ceil]` in a single O(H) time, O(1) space pass.",
      },
      complexity: {
        time: "O(H)",
        space: "O(1)",
        timeExplanation: "Visits at most one node per tree level along a single root-to-leaf path.",
        spaceExplanation: "Maintains only three scalar/pointer variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Inorder traversal into sorted array + linear scan",
          optimized: "Single-pass iterative BST search tracking floor & ceil",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(H) (O(log N) balanced)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Easy to verify using sorted array logic",
          optimized: "Optimal single descent; zero extra allocations",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes O(N) space and visits unnecessary subtrees",
          optimized: "Requires valid BST ordering",
        },
      ],
      preferableReason:
        "Single-pass BST descent computes both `floor` and `ceil` simultaneously in O(H) time and O(1) space.",
      tradeoffNote:
        "Notice how `floorVal` only gets overwritten by strictly larger candidates (`curr.data < key` moving right), and `ceilVal` only by strictly smaller candidates (`curr.data > key` moving left).",
    },
    takeaways: {
      keyConcept:
        "During a binary search in a BST, every left turn tightens `ceil` and every right turn tightens `floor`.",
      algorithmicPattern: "Binary Search Tree / Lower-Upper Bound Walk",
      commonMistakes: [
        "Running two separate BST traversals when one single loop updates both `floor` and `ceil`.",
        "Forgetting to handle exact equality `curr.data == key` where both floor and ceil equal `key`.",
      ],
      edgeCases: [
        "`key` smaller than minimum BST element -> `floor = -1`, `ceil = minNode`.",
        "`key` larger than maximum BST element -> `floor = maxNode`, `ceil = -1` (Example 2).",
        "`key` exists in BST -> `[key, key]`.",
      ],
      interviewTips: [
        "Explain why `floorVal` doesn't need `max(floorVal, curr.data)`—the BST guarantees every subsequent right-child ancestor is already larger.",
        "Confirm with the interviewer what sentinel (`-1` vs `null`) to return when floor/ceil is missing.",
      ],
      relatedProblemIds: ["search-in-bst", "minimum-and-maximum-in-bst"],
    },
  },
  {
    id: "minimum-and-maximum-in-bst",
    sequenceNumber: 310,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--theory-and-basics",
    topicTitle: "Theory and Basics",
    title: "Minimum and Maximum in BST",
    difficulty: "Unspecified",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Binary Search Tree Extremes"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/minimum-and-maximum-in-bst",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a valid Binary Search Tree containing unique integers, return a 2-element array/vector `[minVal, maxVal]` holding the minimum and maximum values in the BST.",
      inputFormat:
        "Root `TreeNode` `root` where each node stores `int val`, `TreeNode left`, and `TreeNode right`.",
      outputFormat:
        "Return a 2-element `vector<int>` (C++) / `int[]` (Java) containing `[minVal, maxVal]`.",
      constraints: [
        "1 <= Number of Nodes <= 10^5",
        "-10^9 <= TreeNode.val <= 10^9",
        "All node values are unique and the tree is a valid BST.",
      ],
      examples: [
        {
          input: "root = [8, 3, 12, 1, 6, 10, 14]",
          output: "[1, 14]",
          explanation:
            "Walking leftmost reaches 1 (minimum) and walking rightmost reaches 14 (maximum).",
        },
        {
          input: "root = [20, 10, 30, 5, 15, 25, 40, null, 7]",
          output: "[5, 40]",
          explanation:
            "Leftmost node is 5 and rightmost node is 40.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> findMinMax(TreeNode* root)` | Java: `public int[] findMinMax(TreeNode root)` — note this problem uses `TreeNode.val` (not `data`) and returns `int[]` in Java.",
    },
    bruteForce: {
      label: "Full Tree DFS Computing Global Min and Max",
      intuition: {
        thinking:
          "Without using BST ordering, we can traverse every node in the tree via DFS and continuously update `minVal = min(minVal, node.val)` and `maxVal = max(maxVal, node.val)`.",
        coreIdea:
          "Initialize `minVal = root.val, maxVal = root.val`. Run DFS across all nodes updating both extremes, and return `{minVal, maxVal}`.",
        whyItWorks:
          "Every node in the tree is inspected once, so `minVal` and `maxVal` are guaranteed to reflect the true global extremes.",
      },
      visual: {
        title: "Full DFS Extreme Scan on [8, 3, 12, 1, 6, 10, 14]",
        caption: "Visits all 7 nodes including interior nodes 3, 6, 10 instead of only the outer spines.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n8", x: 180, y: 32, label: "8", sub: "min=8,max=8", highlight: "accent" },
            { id: "n3", x: 95, y: 102, label: "3", highlight: "warn" },
            { id: "n12", x: 265, y: 102, label: "12", highlight: "warn" },
            { id: "n1", x: 50, y: 172, label: "1", sub: "min=1", highlight: "success" },
            { id: "n6", x: 140, y: 172, label: "6", highlight: "warn" },
            { id: "n10", x: 220, y: 172, label: "10", highlight: "warn" },
            { id: "n14", x: 310, y: 172, label: "14", sub: "max=14", highlight: "success" },
          ],
          edges: [
            { from: "n8", to: "n3", highlight: true },
            { from: "n8", to: "n12", highlight: true },
            { from: "n3", to: "n1", highlight: true },
            { from: "n3", to: "n6", highlight: true },
            { from: "n12", to: "n10", highlight: true },
            { from: "n12", to: "n14", highlight: true },
          ],
        },
        components: [
          {
            label: "Exhaustive DFS",
            desc: "Visits every node in both left and right subtrees unconditionally.",
          },
          {
            label: "Global Trackers",
            desc: "Updates `minVal` and `maxVal` on every node visit.",
          },
        ],
        walkthroughSteps: [
          "Start at 8 with `minVal = 8, maxVal = 8`.",
          "Visit left subtree (3, 1, 6) -> `minVal = 1`.",
          "Visit right subtree (12, 10, 14) -> `maxVal = 14`, return `[1, 14]`.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `{}` / `new int[0]`.",
          "Initialize `minVal = root.val`, `maxVal = root.val`.",
          "Run DFS over every node, updating `minVal = min(minVal, node.val)` and `maxVal = max(maxVal, node.val)`.",
          "Return `{minVal, maxVal}`.",
        ],
        pseudocode: `function findMinMax(root):
    if root == null: return []
    minVal, maxVal <- root.val, root.val
    dfs(node):
        if node == null: return
        minVal <- min(minVal, node.val)
        maxVal <- max(maxVal, node.val)
        dfs(node.left)
        dfs(node.right)
    dfs(root)
    return [minVal, maxVal]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_VAL_DEFINED
#define DSA_TREENODE_VAL_DEFINED
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void dfs(TreeNode* node, int& minVal, int& maxVal) {
        if (node == nullptr) return;
        minVal = min(minVal, node->val);
        maxVal = max(maxVal, node->val);
        dfs(node->left, minVal, maxVal);
        dfs(node->right, minVal, maxVal);
    }

public:
    vector<int> findMinMax(TreeNode* root) {
        if (root == nullptr) return {};
        int minVal = root->val, maxVal = root->val;
        dfs(root, minVal, maxVal);
        return {minVal, maxVal};
    }
};`,
        java: `/**
 * Definition for a binary tree node.
 * class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 * }
 */

class Solution {
    private int minVal;
    private int maxVal;

    private void dfs(TreeNode node) {
        if (node == null) return;
        if (node.val < minVal) minVal = node.val;
        if (node.val > maxVal) maxVal = node.val;
        dfs(node.left);
        dfs(node.right);
    }

    public int[] findMinMax(TreeNode root) {
        if (root == null) return new int[0];
        minVal = root.val;
        maxVal = root.val;
        dfs(root);
        return new int[]{minVal, maxVal};
    }
}`,
        lineByLineNotes: [
          "Uses `TreeNode.val` and returns `int[]` in Java matching the exact starter signature.",
          "Visits all `N` nodes and risks stack overflow if a skewed tree has `10^5` nodes.",
        ],
        equivalenceNote:
          "Both C++ and Java visit every node via DFS to locate the global min and max.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H)",
        timeExplanation: "Visits all `N` nodes regardless of BST structure.",
        spaceExplanation: "Recursion stack depth reaches `H` (`O(N)` on skewed trees).",
      },
    },
    optimized: {
      label: "Leftmost & Rightmost Spine Walk (O(H) Time, O(1) Space)",
      intuition: {
        thinking:
          "In a BST, every node's smaller values live strictly in `left` and larger values live strictly in `right`. Therefore, the smallest value is simply the leftmost node (following `left` until `left == null`), and the largest value is the rightmost node (following `right` until `right == null`).",
        coreIdea:
          "Starting from `root`, walk `leftCurr = leftCurr.left` while `leftCurr.left != null` to get `minVal`, and walk `rightCurr = rightCurr.right` while `rightCurr.right != null` to get `maxVal`.",
        whyItWorks:
          "Any node with a non-null `left` child is strictly larger than everything in its `left` subtree, so the minimum can never be reached until `left == null` (and symmetrically for `right == null` and maximum).",
        bruteForceBottleneck:
          "Traverses all `N` interior nodes in O(N) time and consumes O(H) call stack memory (risking overflow at `N = 10^5`).",
        eliminatedWork:
          "Skips all interior subtrees completely—only touches nodes along the leftmost and rightmost boundaries iteratively in O(1) space.",
        techniqueUsed: "BST Boundary Spine Traversal",
        comparisonWithBruteForce:
          "Cuts time from O(N) to O(H) (`O(log N)` balanced) and eliminates recursion stack overhead (`O(1)` space).",
      },
      visual: {
        title: "Leftmost & Rightmost Spine Walk on [8, 3, 12, 1, 6, 10, 14]",
        caption: "Walks only 8 -> 3 -> 1 for min=1 and 8 -> 12 -> 14 for max=14; interior nodes 6 and 10 are untouched.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n8", x: 180, y: 32, label: "8", sub: "start", highlight: "accent" },
            { id: "n3", x: 95, y: 102, label: "3", sub: "left", highlight: "warn" },
            { id: "n12", x: 265, y: 102, label: "12", sub: "right", highlight: "warn" },
            { id: "n1", x: 50, y: 172, label: "1", sub: "min=1", highlight: "success" },
            { id: "n6", x: 140, y: 172, label: "6", highlight: "pruned" },
            { id: "n10", x: 220, y: 172, label: "10", highlight: "pruned" },
            { id: "n14", x: 310, y: 172, label: "14", sub: "max=14", highlight: "success" },
          ],
          edges: [
            { from: "n8", to: "n3", highlight: true },
            { from: "n8", to: "n12", highlight: true },
            { from: "n3", to: "n1", highlight: true },
            { from: "n3", to: "n6", dashed: true },
            { from: "n12", to: "n10", dashed: true },
            { from: "n12", to: "n14", highlight: true },
          ],
        },
        components: [
          {
            label: "Leftmost Descent",
            desc: "Follows `curr.left` until `curr.left == null` to obtain `minVal = 1`.",
          },
          {
            label: "Rightmost Descent",
            desc: "Follows `curr.right` until `curr.right == null` to obtain `maxVal = 14`.",
          },
        ],
        walkthroughSteps: [
          "Walk left from 8 -> 3 -> 1 (`1.left == null`) => `minVal = 1`.",
          "Walk right from 8 -> 12 -> 14 (`14.right == null`) => `maxVal = 14`.",
          "Return `[1, 14]` without touching interior nodes 6 or 10.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `{}` / `new int[0]`.",
          "Set `minNode = root`; while `minNode.left != null`, set `minNode = minNode.left`.",
          "Set `maxNode = root`; while `maxNode.right != null`, set `maxNode = maxNode.right`.",
          "Return `{minNode.val, maxNode.val}`.",
        ],
        pseudocode: `function findMinMax(root):
    if root == null: return []
    minNode <- root
    while minNode.left != null:
        minNode <- minNode.left
    maxNode <- root
    while maxNode.right != null:
        maxNode <- maxNode.right
    return [minNode.val, maxNode.val]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_VAL_DEFINED
#define DSA_TREENODE_VAL_DEFINED
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<int> findMinMax(TreeNode* root) {
        if (root == nullptr) return {};

        TreeNode* minNode = root;
        while (minNode->left != nullptr) {
            minNode = minNode->left;
        }

        TreeNode* maxNode = root;
        while (maxNode->right != nullptr) {
            maxNode = maxNode->right;
        }

        return {minNode->val, maxNode->val};
    }
};`,
        java: `/**
 * Definition for a binary tree node.
 * class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 * }
 */

class Solution {
    public int[] findMinMax(TreeNode root) {
        if (root == null) return new int[0];

        TreeNode minNode = root;
        while (minNode.left != null) {
            minNode = minNode.left;
        }

        TreeNode maxNode = root;
        while (maxNode.right != null) {
            maxNode = maxNode.right;
        }

        return new int[]{minNode.val, maxNode.val};
    }
}`,
        lineByLineNotes: [
          "Note that the leftmost node does NOT have to be a leaf—it can still have a right child (e.g., `5 -> right 7` in Example 2), which is strictly larger than `5`.",
          "Iterative `while` loops guarantee zero stack overflow even on a `10^5`-node skewed BST.",
        ],
        equivalenceNote:
          "Both C++ and Java walk the leftmost and rightmost spines iteratively using `TreeNode.val`.",
      },
      complexity: {
        time: "O(H)",
        space: "O(1)",
        timeExplanation:
          "Follows at most `H` left pointers and `H` right pointers (`O(log N)` balanced, `O(N)` skewed).",
        spaceExplanation: "Uses only two pointer variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Full binary-tree DFS over all N nodes",
          optimized: "Iterative leftmost & rightmost BST spine walk",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(H) (O(log N) balanced)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) recursion stack",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works on any binary tree without BST ordering",
          optimized: "Skips all interior subtrees; zero stack overflow risk",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(N) stack overflow risk on 10^5 skewed trees",
          optimized: "Assumes the input tree satisfies the BST property",
        },
      ],
      preferableReason:
        "Walking only the leftmost and rightmost spines leverages BST ordering for O(H) time and O(1) space.",
      tradeoffNote:
        "Remember that `minNode` is defined by `minNode.left == null`, NOT by being a leaf node—a common misconception on Example 2!",
    },
    takeaways: {
      keyConcept:
        "The minimum in a BST is the first node with `left == null` along the left spine; the maximum is the first node with `right == null` along the right spine.",
      algorithmicPattern: "BST Spine Traversal",
      commonMistakes: [
        "Stopping only at a leaf node instead of stopping when `left == null` (fails when `minNode` has a right child, like node 5 having right child 7).",
        "Using `node.data` instead of `node.val`, or returning `List<Integer>` instead of `int[]` in Java.",
      ],
      edgeCases: [
        "Single-node BST `[42]` -> returns `[42, 42]`.",
        "Right-skewed BST -> `min` is `root.val`, `max` is deepest right node.",
        "Minimum node has a non-null right child (Example 2: `5 -> right 7`) -> `5` is still the minimum!",
      ],
      interviewTips: [
        "Clarify that `left == null` (not leaf status) defines the leftmost node in a BST.",
        "Highlight why iterative loops are strongly preferred over recursion when `N <= 10^5`.",
      ],
      relatedProblemIds: ["search-in-bst", "floor-and-ceil-in-a-bst"],
    },
  },
  {
    id: "insert-a-given-node-in-bst",
    sequenceNumber: 311,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--medium",
    topicTitle: "Medium",
    title: "Insert a given node in BST",
    difficulty: "Core",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insert-a-given-node-in-bst",
      leetcodeUrl: "https://leetcode.com/problems/insert-into-a-binary-search-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/insert-into-a-binary-search-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a Binary Search Tree and an integer `val` that does not already exist in the tree, insert `val` into the BST so that the BST property remains valid, and return the `root` of the updated tree.",
      inputFormat:
        "Root `TreeNode` `root` (`TreeNode.data`) and integer `val` to insert.",
      outputFormat:
        "Return the root `TreeNode` of the BST containing `val`.",
      constraints: [
        "1 <= Number of Nodes <= 10^4 (implementations also handle empty `root == null` safely)",
        "-10^8 <= TreeNode.data, val <= 10^8",
        "All values are unique and `val` does not already exist in the original BST.",
      ],
      examples: [
        {
          input: "root = [4, 2, 7, 1, 3], val = 5",
          output: "[4, 2, 7, 1, 3, 5]",
          explanation:
            "5 > 4 descends right to 7, then 5 < 7 finds `7.left == null`, attaching 5 as the left child of 7.",
        },
        {
          input: "root = [40, 20, 60, 10, 30, 50, 70], val = 25",
          output: "[40, 20, 60, 10, 30, 50, 70, null, null, 25]",
          explanation:
            "25 < 40 -> 25 > 20 -> 25 < 30 attaches 25 as the left child of 30.",
        },
      ],
      starterSignatureNote:
        "C++: `TreeNode* insertIntoBST(TreeNode* root, int val)` | Java: `public TreeNode insertIntoBST(TreeNode root, int val)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Recursive BST Insertion (O(H) Call Stack)",
      intuition: {
        thinking:
          "The simplest way to insert into a BST is directly from its recursive definition: if the current subtree is `null`, return a new leaf `TreeNode(val)`; otherwise recurse into `root.left` if `val < root.data` or `root.right` if `val > root.data` and reassign the child link.",
        coreIdea:
          "If `root == null`, return `new TreeNode(val)`. If `val < root.data`, set `root.left = insertIntoBST(root.left, val)`; else set `root.right = insertIntoBST(root.right, val)`. Return `root`.",
        whyItWorks:
          "Walking down the search path preserves every existing node above the insertion point and attaches `new TreeNode(val)` at the exact vacant leaf slot where `val` belongs.",
      },
      visual: {
        title: "Recursive Leaf Attachment on [4, 2, 7, 1, 3], val = 5",
        caption: "Recurses 4 -> 7 -> null, creating node 5 and reassigning 7.left = 5 on unwind.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n4", x: 170, y: 34, label: "4", sub: "5 > 4 -> R", highlight: "accent" },
            { id: "n2", x: 95, y: 104, label: "2" },
            { id: "n7", x: 245, y: 104, label: "7", sub: "5 < 7 -> L", highlight: "warn" },
            { id: "n1", x: 55, y: 174, label: "1" },
            { id: "n3", x: 135, y: 174, label: "3" },
            { id: "n5", x: 205, y: 174, label: "5", sub: "new leaf", highlight: "success" },
          ],
          edges: [
            { from: "n4", to: "n2" },
            { from: "n4", to: "n7", highlight: true },
            { from: "n2", to: "n1" },
            { from: "n2", to: "n3" },
            { from: "n7", to: "n5", label: "attach", dashed: true, highlight: true },
          ],
        },
        components: [
          {
            label: "Call Stack Re-assignment",
            desc: "Every ancestor on the search path reassigns `root.left` or `root.right` as frames unwind.",
          },
          {
            label: "Leaf Slot Creation",
            desc: "Hitting `null` allocates `new TreeNode(val)` without restructuring existing subtrees.",
          },
        ],
        walkthroughSteps: [
          "At 4: `5 > 4` -> call `insertIntoBST(7, 5)`.",
          "At 7: `5 < 7` -> call `insertIntoBST(null, 5)` -> allocates `TreeNode(5)`.",
          "Unwind: `7.left = 5`, `4.right = 7`, return root `4`.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `new TreeNode(val)`.",
          "If `val < root.data`, assign `root.left = insertIntoBST(root.left, val)`.",
          "Else, assign `root.right = insertIntoBST(root.right, val)`.",
          "Return `root`.",
        ],
        pseudocode: `function insertIntoBST(root, val):
    if root == null:
        return TreeNode(val)
    if val < root.data:
        root.left <- insertIntoBST(root.left, val)
    else:
        root.right <- insertIntoBST(root.right, val)
    return root`,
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
    TreeNode* insertIntoBST(TreeNode* root, int val) {
        if (root == nullptr) {
            return new TreeNode(val);
        }
        if (val < root->data) {
            root->left = insertIntoBST(root->left, val);
        } else {
            root->right = insertIntoBST(root->right, val);
        }
        return root;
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
    public TreeNode insertIntoBST(TreeNode root, int val) {
        if (root == null) {
            return new TreeNode(val);
        }
        if (val < root.data) {
            root.left = insertIntoBST(root.left, val);
        } else {
            root.right = insertIntoBST(root.right, val);
        }
        return root;
    }
}`,
        lineByLineNotes: [
          "Clean 8-line recursive insertion, though it allocates O(H) stack frames along the descent path.",
          "Handles an initially empty tree (`root == null`) seamlessly.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical recursive BST leaf-slot insertion.",
      },
      complexity: {
        time: "O(H)",
        space: "O(H) recursion stack",
        timeExplanation: "Follows a single root-to-leaf path of length at most `H`.",
        spaceExplanation: "Recursion stack depth equals `H` (`O(N)` worst case on skewed trees).",
      },
    },
    optimized: {
      label: "Iterative O(1)-Space BST Insertion",
      intuition: {
        thinking:
          "Every BST insertion ends at a `null` child slot of some existing node. Instead of building O(H) stack frames just to re-assign unchanged parent links on unwind, we can walk down iteratively with a single `curr` pointer and attach `new TreeNode(val)` directly when the next child pointer is `null`!",
        coreIdea:
          "If `root == null`, return `new TreeNode(val)`. Loop with `curr = root`: if `val < curr.data`, either advance `curr = curr.left` or set `curr.left = new TreeNode(val)` and break when `curr.left == null`; symmetrically handle `curr.right` when `val > curr.data`. Return `root`.",
        whyItWorks:
          "Checking whether the target child slot is `null` before stepping into it avoids needing a separate `parent` pointer and attaches the new leaf directly in O(1) space.",
        bruteForceBottleneck:
          "Uses O(H) recursion call stack memory (up to 10^4 frames on a skewed BST) and repeatedly writes unchanged child pointers during unwinding.",
        eliminatedWork:
          "Eliminates the entire recursion call stack and redundant parent-child pointer rewrites via an iterative `curr` pointer.",
        techniqueUsed: "Iterative In-Place BST Leaf Insertion",
        comparisonWithBruteForce:
          "Matches O(H) time while cutting auxiliary space from O(H) stack frames down to strict O(1).",
      },
      visual: {
        title: "Iterative O(1) Leaf-Attach on [4, 2, 7, 1, 3], val = 5",
        caption: "Single pointer `curr` walks 4 -> 7, sees `7.left == null`, and attaches node 5 directly.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n4", x: 170, y: 34, label: "4", sub: "curr #1", highlight: "accent" },
            { id: "n2", x: 95, y: 104, label: "2", highlight: "pruned" },
            { id: "n7", x: 245, y: 104, label: "7", sub: "curr #2 (L==null)", highlight: "warn" },
            { id: "n1", x: 55, y: 174, label: "1", highlight: "pruned" },
            { id: "n3", x: 135, y: 174, label: "3", highlight: "pruned" },
            { id: "n5", x: 205, y: 174, label: "5", sub: "7.L = new(5)", highlight: "success" },
          ],
          edges: [
            { from: "n4", to: "n2", dashed: true },
            { from: "n4", to: "n7", highlight: true },
            { from: "n2", to: "n1", dashed: true },
            { from: "n2", to: "n3", dashed: true },
            { from: "n7", to: "n5", label: "attach", highlight: true },
          ],
        },
        components: [
          {
            label: "Lookahead Null Check",
            desc: "Inspects `curr.left == null` / `curr.right == null` before stepping so no `parent` pointer is required.",
          },
          {
            label: "Original Root Preserved",
            desc: "`root` never changes unless the tree was initially empty.",
          },
        ],
        walkthroughSteps: [
          "Set `curr = 4`: `5 > 4` and `4.right` (7) is non-null -> move `curr = 7`.",
          "At `curr = 7`: `5 < 7` and `7.left == null` -> set `7.left = TreeNode(5)` and break.",
          "Return `root` (4) in O(1) auxiliary space.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `new TreeNode(val)`.",
          "Set `curr = root`.",
          "Loop: if `val < curr.data`, if `curr.left != null` move `curr = curr.left`, else set `curr.left = new TreeNode(val)` and break.",
          "Else (`val > curr.data`), if `curr.right != null` move `curr = curr.right`, else set `curr.right = new TreeNode(val)` and break.",
          "Return `root`.",
        ],
        pseudocode: `function insertIntoBST(root, val):
    if root == null: return TreeNode(val)
    curr <- root
    while true:
        if val < curr.data:
            if curr.left != null: curr <- curr.left
            else: curr.left <- TreeNode(val); break
        else:
            if curr.right != null: curr <- curr.right
            else: curr.right <- TreeNode(val); break
    return root`,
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
    TreeNode* insertIntoBST(TreeNode* root, int val) {
        if (root == nullptr) return new TreeNode(val);

        TreeNode* curr = root;
        while (true) {
            if (val < curr->data) {
                if (curr->left != nullptr) {
                    curr = curr->left;
                } else {
                    curr->left = new TreeNode(val);
                    break;
                }
            } else {
                if (curr->right != nullptr) {
                    curr = curr->right;
                } else {
                    curr->right = new TreeNode(val);
                    break;
                }
            }
        }
        return root;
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
    public TreeNode insertIntoBST(TreeNode root, int val) {
        if (root == null) return new TreeNode(val);

        TreeNode curr = root;
        while (true) {
            if (val < curr.data) {
                if (curr.left != null) {
                    curr = curr.left;
                } else {
                    curr.left = new TreeNode(val);
                    break;
                }
            } else {
                if (curr.right != null) {
                    curr = curr.right;
                } else {
                    curr.right = new TreeNode(val);
                    break;
                }
            }
        }
        return root;
    }
}`,
        lineByLineNotes: [
          "The `while (true)` loop always terminates at a vacant leaf slot because all BST values are distinct and trees are finite.",
          "Uses zero recursion and zero extra pointers beyond `curr`.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical O(H) time, O(1) space iterative BST insertion.",
      },
      complexity: {
        time: "O(H)",
        space: "O(1)",
        timeExplanation: "Walks one root-to-leaf path of length at most `H` (`O(log N)` balanced).",
        spaceExplanation: "Only a single `curr` pointer is maintained.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive BST insertion",
          optimized: "Iterative O(1)-space BST insertion",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(H)",
          optimized: "O(H)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) recursion stack",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Ultra-concise 8-line implementation",
          optimized: "Zero recursion stack overhead; safe against deep skewed trees",
        },
        {
          parameter: "Limitations",
          bruteForce: "Stack overflow risk if H approaches 10^4–10^5",
          optimized: "Slightly more verbose lookahead checks",
        },
      ],
      preferableReason:
        "Iterative insertion achieves the exact same O(H) time while cutting auxiliary space from O(H) down to O(1).",
      tradeoffNote:
        "Because simple leaf attachment does not rebalance the BST, repeated sorted insertions can skew height toward O(N) unless self-balancing (AVL/Red-Black) rotations are applied.",
    },
    takeaways: {
      keyConcept:
        "Every new value in a non-balancing BST can always be inserted as a new leaf at the first `null` link encountered along a standard BST search.",
      algorithmicPattern: "Iterative BST Modification",
      commonMistakes: [
        "Overwriting `root` inside the iterative loop and forgetting to return the original `root`.",
        "Forgetting to return `new TreeNode(val)` when `root == null`.",
      ],
      edgeCases: [
        "Empty tree `root == null` -> returns `new TreeNode(val)`.",
        "`val` smaller than current minimum -> attaches as left child of leftmost node.",
        "`val` larger than current maximum -> attaches as right child of rightmost node.",
      ],
      interviewTips: [
        "Point out that multiple valid BST shapes exist (rotation-based root insertion vs leaf insertion), and leaf insertion is simplest in O(H) time.",
        "Explain why checking `curr.left != null` inside the loop avoids needing a separate `prev` parent pointer.",
      ],
      relatedProblemIds: ["delete-a-node-in-bst", "search-in-bst"],
    },
  },
  {
    id: "delete-a-node-in-bst",
    sequenceNumber: 312,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--medium",
    topicTitle: "Medium",
    title: "Delete a node in BST",
    difficulty: "Core",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/delete-a-node-in-bst",
      leetcodeUrl: "https://leetcode.com/problems/delete-node-in-a-bst/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/delete-node-in-a-bst",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a Binary Search Tree and a value `key`, delete the node with value `key` (if present) while preserving the BST ordering invariant, and return the updated `root` reference.",
      inputFormat:
        "Root `TreeNode` `root` (`TreeNode.data`) and integer `key`.",
      outputFormat:
        "Return the root `TreeNode` of any valid BST resulting from removing `key`.",
      constraints: [
        "1 <= Number of Nodes <= 10^4 (implementations also handle `root == null` safely)",
        "-10^8 <= TreeNode.data, key <= 10^8",
        "All node values in the BST are unique.",
      ],
      examples: [
        {
          input: "root = [5, 3, 6, 2, 4, null, 7], key = 3",
          output: "[5, 4, 6, 2, null, null, 7]",
          explanation:
            "Removing 3 replaces it with its inorder successor 4 (or splices 4 onto 2's right), yielding a valid BST with inorder [2, 4, 5, 6, 7].",
        },
        {
          input: "root = [5, 3, 6, 2, 4, null, 7], key = 0",
          output: "[5, 3, 6, 2, 4, null, 7]",
          explanation:
            "0 is not present in the BST, so the tree remains unchanged.",
        },
      ],
      starterSignatureNote:
        "C++: `TreeNode* deleteNode(TreeNode* root, int key)` | Java: `public TreeNode deleteNode(TreeNode root, int key)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Recursive BST Deletion via Inorder Successor Replacement",
      intuition: {
        thinking:
          "To delete a node in a BST recursively, first search left or right until `root.data == key`. If the target node has 0 or 1 child, simply return that child; if it has 2 children, replace `root.data` with the minimum value in `root.right` (its inorder successor) and recursively delete that successor from `root.right`.",
        coreIdea:
          "Recurse down by comparing `key` with `root.data`. On match: if `root.left == null` return `root.right`; if `root.right == null` return `root.left`; otherwise find leftmost node `succ` of `root.right`, assign `root.data = succ.data`, and set `root.right = deleteNode(root.right, succ.data)`.",
        whyItWorks:
          "The leftmost node of `root.right` is strictly greater than everything in `root.left` and strictly smaller than every remaining node in `root.right`, preserving the BST invariant across all three cases.",
      },
      visual: {
        title: "Recursive Successor Replacement on [5, 3, 6, 2, 4, null, 7], key = 3",
        caption: "Node 3 has two children (2, 4): copies successor 4 into 3 and deletes old leaf 4.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n5", x: 170, y: 34, label: "5", sub: "3 < 5 -> L", highlight: "accent" },
            { id: "n3", x: 95, y: 104, label: "3 -> 4", sub: "copy succ", highlight: "warn" },
            { id: "n6", x: 245, y: 104, label: "6" },
            { id: "n2", x: 55, y: 174, label: "2" },
            { id: "n4", x: 135, y: 174, label: "4", sub: "del succ", highlight: "success" },
            { id: "n7", x: 295, y: 174, label: "7" },
          ],
          edges: [
            { from: "n5", to: "n3", highlight: true },
            { from: "n5", to: "n6" },
            { from: "n3", to: "n2" },
            { from: "n3", to: "n4", label: "succ", highlight: true },
            { from: "n6", to: "n7" },
          ],
        },
        components: [
          {
            label: "0/1-Child Bypass",
            desc: "Returns `root.right` when `left == null`, or `root.left` when `right == null`.",
          },
          {
            label: "2-Child Successor Swap",
            desc: "Copies `succ.data` (`4`) into `root.data` and recursively deletes `succ` from `root.right`.",
          },
        ],
        walkthroughSteps: [
          "At 5: `3 < 5` -> recurse `deleteNode(3, 3)`.",
          "At 3: both children (2 and 4) exist -> find leftmost of `3.right`, which is `4`.",
          "Copy `4` into node `3`, then delete `4` from `3.right` (returns `null`) -> `[5, 4, 6, 2, null, null, 7]`.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `null`.",
          "If `key < root.data`, set `root.left = deleteNode(root.left, key)` and return `root`.",
          "If `key > root.data`, set `root.right = deleteNode(root.right, key)` and return `root`.",
          "Otherwise (`root.data == key`): if `root.left == null`, return `root.right`; if `root.right == null`, return `root.left`.",
          "Find leftmost node `succ` in `root.right`, set `root.data = succ.data`, and set `root.right = deleteNode(root.right, succ.data)`.",
        ],
        pseudocode: `function deleteNode(root, key):
    if root == null: return null
    if key < root.data:
        root.left <- deleteNode(root.left, key)
    else if key > root.data:
        root.right <- deleteNode(root.right, key)
    else:
        if root.left == null: return root.right
        if root.right == null: return root.left
        succ <- root.right
        while succ.left != null: succ <- succ.left
        root.data <- succ.data
        root.right <- deleteNode(root.right, succ.data)
    return root`,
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
    TreeNode* deleteNode(TreeNode* root, int key) {
        if (root == nullptr) return nullptr;

        if (key < root->data) {
            root->left = deleteNode(root->left, key);
        } else if (key > root->data) {
            root->right = deleteNode(root->right, key);
        } else {
            if (root->left == nullptr) return root->right;
            if (root->right == nullptr) return root->left;

            // Replace value with inorder successor (smallest in right subtree)
            TreeNode* succ = root->right;
            while (succ->left != nullptr) {
                succ = succ->left;
            }
            root->data = succ->data;
            root->right = deleteNode(root->right, succ->data);
        }
        return root;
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
    public TreeNode deleteNode(TreeNode root, int key) {
        if (root == null) return null;

        if (key < root.data) {
            root.left = deleteNode(root.left, key);
        } else if (key > root.data) {
            root.right = deleteNode(root.right, key);
        } else {
            if (root.left == null) return root.right;
            if (root.right == null) return root.left;

            TreeNode succ = root.right;
            while (succ.left != null) {
                succ = succ.left;
            }
            root.data = succ.data;
            root.right = deleteNode(root.right, succ.data);
        }
        return root;
    }
}`,
        lineByLineNotes: [
          "Uses O(H) recursion stack frames and overwrites `root->data` with `succ->data` rather than rewiring node pointers directly.",
          "Deleting `succ` via a second recursive call walks down the right subtree again, though still bounded by `H` total steps.",
        ],
        equivalenceNote:
          "Both C++ and Java execute standard recursive BST deletion using inorder successor replacement.",
      },
      complexity: {
        time: "O(H)",
        space: "O(H) recursion stack",
        timeExplanation:
          "Finding `key` and then finding & removing its successor both follow a single downward path of total length `<= H`.",
        spaceExplanation: "Call stack reaches up to depth `H` (`O(N)` worst case on skewed trees).",
      },
    },
    optimized: {
      label: "Iterative O(1)-Space Pointer Rewiring",
      intuition: {
        thinking:
          "Can we delete `key` iteratively in O(1) space without copying node values or recursing? Yes! Every value in `target.right` is strictly greater than every value in `target.left`—including the rightmost node `lastRight` of `target.left`. So we can simply attach `target.right` onto `lastRight.right` and replace `target` with `target.left`!",
        coreIdea:
          "Write a helper `removeTarget(node)` that returns `node.right` if `node.left == null`, `node.left` if `node.right == null`, or splices `lastRight(node.left).right = node.right` and returns `node.left`. Walk `curr` iteratively from `root`: if `root.data == key`, return `removeTarget(root)`; otherwise whenever `curr.left` or `curr.right` matches `key`, replace that child with `removeTarget(child)` and break.",
        whyItWorks:
          "Attaching `target.right` to `lastRight(target.left).right` keeps all elements of `target.left` before `target.right` in inorder without touching any node values or needing recursion.",
        bruteForceBottleneck:
          "Uses O(H) call stack memory and mutates `node.data` values (problematic if nodes hold external references or large payloads).",
        eliminatedWork:
          "Eliminates recursion call stack overhead and value copying completely via direct O(1)-space pointer rewiring.",
        techniqueUsed: "Iterative BST Pointer Rewiring",
        comparisonWithBruteForce:
          "Maintains O(H) time while cutting auxiliary space from O(H) down to strict O(1) and preserving node identities.",
      },
      visual: {
        title: "Iterative Pointer Rewiring on [5, 3, 6, 2, 4, null, 7], key = 3",
        caption: "Removes 3 by attaching 3.right (4) onto rightmost node of 3.left (2) and linking 5.left = 2.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n5", x: 170, y: 34, label: "5", sub: "5.L = 2", highlight: "accent" },
            { id: "n3", x: 95, y: 104, label: "3", sub: "removed", highlight: "pruned" },
            { id: "n6", x: 245, y: 104, label: "6" },
            { id: "n2", x: 55, y: 174, label: "2", sub: "lastRight", highlight: "success" },
            { id: "n4", x: 135, y: 174, label: "4", sub: "attach to 2.R", highlight: "warn" },
            { id: "n7", x: 295, y: 174, label: "7" },
          ],
          edges: [
            { from: "n5", to: "n3", dashed: true },
            { from: "n5", to: "n2", label: "new L", highlight: true },
            { from: "n5", to: "n6" },
            { from: "n2", to: "n4", label: "2.R=4", dashed: true, highlight: true },
            { from: "n6", to: "n7" },
          ],
        },
        components: [
          {
            label: "`removeTarget(node)`",
            desc: "Finds `lastRight` of `node.left`, sets `lastRight.right = node.right`, and returns `node.left`.",
          },
          {
            label: "Parent Lookahead Loop",
            desc: "Detects `curr.left.data == key` or `curr.right.data == key` from the parent so rewiring takes O(1).",
          },
        ],
        walkthroughSteps: [
          "Check root `5 != 3`. Since `3 < 5`, inspect `5.left` -> matches `key = 3`!",
          "Call `removeTarget(3)`: `lastRight` of `3.left` (node 2) gets `2.right = 4`, returning `2`.",
          "Set `5.left = 2` and break; resulting inorder `[2, 4, 5, 6, 7]` is a valid BST.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `null`. If `root.data == key`, return `removeTarget(root)`.",
          "Define `removeTarget(node)`: if `node.left == null`, return `node.right`; if `node.right == null`, return `node.left`.",
          "Otherwise find `lastRight = node.left` (`while (lastRight.right != null) lastRight = lastRight.right`), set `lastRight.right = node.right`, and return `node.left`.",
          "Walk `curr = root`: if `key < curr.data`, if `curr.left != null && curr.left.data == key` set `curr.left = removeTarget(curr.left)` and break, else `curr = curr.left`.",
          "Symmetrically if `key > curr.data`, check `curr.right`; return `root`.",
        ],
        pseudocode: `function removeTarget(node):
    if node.left == null: return node.right
    if node.right == null: return node.left
    lastRight <- node.left
    while lastRight.right != null:
        lastRight <- lastRight.right
    lastRight.right <- node.right
    return node.left

function deleteNode(root, key):
    if root == null: return null
    if root.data == key: return removeTarget(root)
    curr <- root
    while curr != null:
        if key < curr.data:
            if curr.left != null and curr.left.data == key:
                curr.left <- removeTarget(curr.left); break
            curr <- curr.left
        else:
            if curr.right != null and curr.right.data == key:
                curr.right <- removeTarget(curr.right); break
            curr <- curr.right
    return root`,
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
private:
    TreeNode* removeTarget(TreeNode* node) {
        if (node->left == nullptr) return node->right;
        if (node->right == nullptr) return node->left;

        TreeNode* lastRight = node->left;
        while (lastRight->right != nullptr) {
            lastRight = lastRight->right;
        }
        // Splice target's right subtree onto the rightmost node of its left subtree
        lastRight->right = node->right;
        return node->left;
    }

public:
    TreeNode* deleteNode(TreeNode* root, int key) {
        if (root == nullptr) return nullptr;
        if (root->data == key) return removeTarget(root);

        TreeNode* curr = root;
        while (curr != nullptr) {
            if (key < curr->data) {
                if (curr->left != nullptr && curr->left->data == key) {
                    curr->left = removeTarget(curr->left);
                    break;
                }
                curr = curr->left;
            } else {
                if (curr->right != nullptr && curr->right->data == key) {
                    curr->right = removeTarget(curr->right);
                    break;
                }
                curr = curr->right;
            }
        }
        return root;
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
    private TreeNode removeTarget(TreeNode node) {
        if (node.left == null) return node.right;
        if (node.right == null) return node.left;

        TreeNode lastRight = node.left;
        while (lastRight.right != null) {
            lastRight = lastRight.right;
        }
        // Attach target's right subtree after the largest node of its left subtree
        lastRight.right = node.right;
        return node.left;
    }

    public TreeNode deleteNode(TreeNode root, int key) {
        if (root == null) return null;
        if (root.data == key) return removeTarget(root);

        TreeNode curr = root;
        while (curr != null) {
            if (key < curr.data) {
                if (curr.left != null && curr.left.data == key) {
                    curr.left = removeTarget(curr.left);
                    break;
                }
                curr = curr.left;
            } else {
                if (curr.right != null && curr.right.data == key) {
                    curr.right = removeTarget(curr.right);
                    break;
                }
                curr = curr.right;
            }
        }
        return root;
    }
}`,
        lineByLineNotes: [
          "Handles deleting the `root` itself cleanly via `if (root->data == key) return removeTarget(root);`.",
          "Notice `removeTarget` runs in O(H_subtree) time with zero recursion and zero value mutations.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical iterative O(H) time, O(1) space BST deletion via pointer rewiring.",
      },
      complexity: {
        time: "O(H)",
        space: "O(1)",
        timeExplanation:
          "Locating `key` plus walking `lastRight` inside `target.left` traverses at most `H` edges down a single path.",
        spaceExplanation: "Uses only constant pointer variables (`curr`, `lastRight`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive inorder-successor value replacement",
          optimized: "Iterative O(1)-space left-rightmost pointer rewiring",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(H)",
          optimized: "O(H)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) recursion stack",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Keeps tree slightly more balanced by replacing with a leaf",
          optimized: "Strict O(1) space; never mutates node values/identities",
        },
        {
          parameter: "Limitations",
          bruteForce: "Uses O(H) call stack and copies node data",
          optimized: "Can increase local subtree height by attaching right subtree under left",
        },
      ],
      preferableReason:
        "Iterative pointer rewiring drops auxiliary memory to O(1) while cleanly handling missing keys, root deletion, and 2-child deletions.",
      tradeoffNote:
        "Both `[5, 4, 6, 2, null, null, 7]` (successor replacement) and `[5, 2, 6, null, 4, null, 7]` (pointer rewiring) are 100% valid BSTs accepted by online judges.",
    },
    takeaways: {
      keyConcept:
        "Deleting a BST node with two children reduces either to replacing its value with its inorder successor/predecessor or splicing its right subtree onto the rightmost node of its left subtree.",
      algorithmicPattern: "BST Structural Deletion / Pointer Rewiring",
      commonMistakes: [
        "Forgetting to check `root.data == key` before entering the parent-lookahead loop.",
        "Leaving `curr` un-updated or breaking out of the loop before checking `key` isn't present.",
      ],
      edgeCases: [
        "`key` does not exist in BST (Example 2) -> tree returned unchanged.",
        "Deleting the `root` itself -> returns new root cleanly.",
        "Single-node tree `[x]` with `key = x` -> returns `null`.",
      ],
      interviewTips: [
        "Mention both valid deletion strategies (successor value swap vs pointer splicing) and ask if minimizing tree height increase matters.",
        "Walk through the 3 cases (0 children, 1 child, 2 children) explicitly.",
      ],
      relatedProblemIds: ["insert-a-given-node-in-bst", "check-if-a-tree-is-a-bst-or-not"],
    },
  },
  {
    id: "kth-smallest-and-largest-element-in-bst",
    sequenceNumber: 313,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--medium",
    topicTitle: "Medium",
    title: "Kth Smallest and Largest element in BST",
    difficulty: "Core",
    topicTags: ["Binary Search Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/kth-smallest-and-largest-element-in-bst",
      leetcodeUrl: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/kth-smallest-and-largest-elements-in-a-bst",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a Binary Search Tree and a 1-indexed integer `k`, return a 2-element list/vector `[kthSmallest, kthLargest]` containing the `k`-th smallest and `k`-th largest node values in the BST.",
      inputFormat:
        "Root `TreeNode` `root` (`TreeNode.data`) and 1-indexed integer `k` (`1 <= k <= N`).",
      outputFormat:
        "Return `[kthSmallest, kthLargest]` as `vector<int>` (C++) / `List<Integer>` (Java).",
      constraints: [
        "1 <= k <= N <= 10^4",
        "0 <= TreeNode.data <= 10^5",
      ],
      examples: [
        {
          input: "root = [3, 1, 4, null, 2], k = 1",
          output: "[1, 4]",
          explanation:
            "Inorder is [1, 2, 3, 4], so the 1st smallest is 1 and the 1st largest is 4.",
        },
        {
          input: "root = [5, 3, 6, 2, null, null, null, 1], k = 3",
          output: "[3, 3]",
          explanation:
            "Inorder is [1, 2, 3, 5, 6]; the 3rd smallest is 3 and the 3rd largest is also 3.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> kLargesSmall(TreeNode* root, int k)` | Java: `public List<Integer> kLargesSmall(TreeNode root, int k)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Full Inorder Array Collection + Direct Indexing",
      intuition: {
        thinking:
          "Since an inorder traversal of a BST lists all `N` elements in sorted ascending order, storing the entire inorder traversal in an array `vals` lets us read the `k`-th smallest at `vals[k - 1]` and the `k`-th largest at `vals[N - k]`.",
        coreIdea:
          "Run recursive inorder DFS (`Left -> Root -> Right`) to append all values into `vals`, then return `{vals[k - 1], vals[vals.size() - k]}`.",
        whyItWorks:
          "In a sorted 0-indexed array of length `N`, the `k`-th smallest (1-indexed) sits at `k - 1` and the `k`-th largest sits at `N - k`.",
      },
      visual: {
        title: "Full Inorder Array on [3, 1, 4, null, 2], k = 1",
        caption: "Builds sorted array [1, 2, 3, 4] and reads vals[0]=1 and vals[3]=4.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n3", x: 170, y: 34, label: "3", sub: "vals[2]" },
            { id: "n1", x: 95, y: 104, label: "1", sub: "vals[0] (1st min)", highlight: "accent" },
            { id: "n4", x: 245, y: 104, label: "4", sub: "vals[3] (1st max)", highlight: "success" },
            { id: "n2", x: 135, y: 174, label: "2", sub: "vals[1]" },
          ],
          edges: [
            { from: "n3", to: "n1" },
            { from: "n3", to: "n4" },
            { from: "n1", to: "n2" },
          ],
        },
        components: [
          {
            label: "Sorted Inorder Array",
            desc: "Allocates `O(N)` array `vals = [1, 2, 3, 4]` to hold every element.",
          },
          {
            label: "Symmetric Indices",
            desc: "`vals[k - 1]` gives `k`-th smallest and `vals[N - k]` gives `k`-th largest.",
          },
        ],
        walkthroughSteps: [
          "Inorder DFS fills `vals = [1, 2, 3, 4]` (`N = 4`).",
          "Read `vals[1 - 1] = vals[0] = 1`.",
          "Read `vals[4 - 1] = vals[3] = 4`, returning `[1, 4]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize empty list `vals`.",
          "Run inorder DFS (`left`, `node.data`, `right`) to populate `vals`.",
          "Return `{vals[k - 1], vals[vals.size() - k]}`.",
        ],
        pseudocode: `function kLargesSmall(root, k):
    vals <- []
    inorder(root, vals)
    n <- len(vals)
    return [vals[k - 1], vals[n - k]]`,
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
    vector<int> kLargesSmall(TreeNode* root, int k) {
        vector<int> vals;
        inorder(root, vals);
        int n = static_cast<int>(vals.size());
        return {vals[k - 1], vals[n - k]};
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

    public List<Integer> kLargesSmall(TreeNode root, int k) {
        List<Integer> vals = new ArrayList<>();
        inorder(root, vals);
        int n = vals.size();
        return Arrays.asList(vals.get(k - 1), vals.get(n - k));
    }
}`,
        lineByLineNotes: [
          "Matches the exact `kLargesSmall` method name from the starter code.",
          "Stores all `N` values in memory plus `O(H)` recursion stack frames.",
        ],
        equivalenceNote:
          "Both C++ and Java collect the full sorted inorder array and index `[k - 1]` and `[n - k]`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Inorder traversal visits every node once.",
        spaceExplanation: "Stores `N` values in `vals` plus `O(H)` call stack.",
      },
    },
    optimized: {
      label: "Morris & Reverse-Morris Inorder Traversal (O(1) Space)",
      intuition: {
        thinking:
          "Instead of storing all `N` elements in an array, we can stream elements in ascending order using Morris Inorder (`Left -> Root -> Right`) to capture the `k`-th smallest, and stream elements in descending order using Reverse Morris Inorder (`Right -> Root -> Left`) to capture the `k`-th largest—all in O(1) auxiliary space!",
        coreIdea:
          "Run standard Morris Inorder counting `cnt++`; when `cnt == k`, record `kthSmall = curr.data` (letting the loop finish to restore all temporary threads!). Then run symmetric Reverse Morris Inorder (`Right -> Root -> Left`, threading `succ.left = curr`) counting `cnt++` to record `kthLarge` when `cnt == k`.",
        whyItWorks:
          "Reverse Morris Inorder mirrors standard Morris Inorder by swapping `left` and `right`, visiting nodes in exact descending order (`Right -> Root -> Left`) with zero stacks or arrays; finishing both loops guarantees every temporary thread is cleanly deleted.",
        bruteForceBottleneck:
          "Allocates an O(N) vector/list of all node values plus O(H) recursion stack frames.",
        eliminatedWork:
          "Eliminates both the O(N) value array and the O(H) recursion stack completely via O(1)-space Morris threading.",
        techniqueUsed: "Forward & Reverse Morris Inorder Traversal",
        comparisonWithBruteForce:
          "Reduces auxiliary space from O(N) down to strict O(1) while preserving O(N) worst-case time and leaving the tree unmodified.",
      },
      visual: {
        title: "Forward & Reverse Morris on [3, 1, 4, null, 2], k = 1",
        caption: "Forward Morris visits [1, 2, 3, 4] (1st=1); Reverse Morris visits [4, 3, 2, 1] (1st=4).",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n3", x: 170, y: 34, label: "3", sub: "thread target", highlight: "warn" },
            { id: "n1", x: 95, y: 104, label: "1", sub: "fwd #1 = 1", highlight: "accent" },
            { id: "n4", x: 245, y: 104, label: "4", sub: "rev #1 = 4", highlight: "success" },
            { id: "n2", x: 135, y: 174, label: "2", sub: "pred(3)" },
          ],
          edges: [
            { from: "n3", to: "n1", highlight: true },
            { from: "n3", to: "n4", highlight: true },
            { from: "n1", to: "n2" },
            { from: "n2", to: "n3", label: "fwd thread", dashed: true },
          ],
        },
        components: [
          {
            label: "Forward Morris (k-th Smallest)",
            desc: "Threads predecessor `2 -> 3`, visits `1` at `cnt=1`, and restores all threads before exiting.",
          },
          {
            label: "Reverse Morris (k-th Largest)",
            desc: "Descends right first; at `4`, `4.right == null`, so visits `4` immediately at `cnt=1`.",
          },
        ],
        walkthroughSteps: [
          "Forward Morris: thread `2.right = 3`, reach `1` (`1.left == null`) -> `cnt=1`, record `kthSmall = 1`; continue to clean `2.right = null`.",
          "Reverse Morris: `3.right` is `4`; thread `4.left = 3`, step to `4` (`4.right == null`) -> `cnt=1`, record `kthLarge = 4`; clean `4.left = null`.",
          "Return `[1, 4]` with strict O(1) extra memory.",
        ],
      },
      algorithm: {
        steps: [
          "Run Morris Inorder (`Left -> Root -> Right`) with `cnt = 0`; whenever a node is visited, increment `cnt` and if `cnt == k`, set `kthSmall = curr.data` (do NOT break mid-thread so all threads restore).",
          "Run Reverse Morris Inorder (`Right -> Root -> Left`) with `cnt = 0`: mirror `left`/`right` pointers, threading `succ.left = curr` on `curr.right`.",
          "Whenever Reverse Morris visits a node, increment `cnt` and if `cnt == k`, set `kthLarge = curr.data`.",
          "Return `{kthSmall, kthLarge}`.",
        ],
        pseudocode: `function kLargesSmall(root, k):
    kthSmall <- morrisKth(root, k, forward=true)
    kthLarge <- morrisKth(root, k, forward=false)
    return [kthSmall, kthLarge]`,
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
    int morrisKthSmallest(TreeNode* root, int k) {
        int cnt = 0, ans = -1;
        TreeNode* curr = root;
        while (curr != nullptr) {
            if (curr->left == nullptr) {
                if (++cnt == k) ans = curr->data;
                curr = curr->right;
            } else {
                TreeNode* pred = curr->left;
                while (pred->right != nullptr && pred->right != curr) {
                    pred = pred->right;
                }
                if (pred->right == nullptr) {
                    pred->right = curr;
                    curr = curr->left;
                } else {
                    pred->right = nullptr;
                    if (++cnt == k) ans = curr->data;
                    curr = curr->right;
                }
            }
        }
        return ans;
    }

    int morrisKthLargest(TreeNode* root, int k) {
        int cnt = 0, ans = -1;
        TreeNode* curr = root;
        while (curr != nullptr) {
            if (curr->right == nullptr) {
                if (++cnt == k) ans = curr->data;
                curr = curr->left;
            } else {
                TreeNode* succ = curr->right;
                while (succ->left != nullptr && succ->left != curr) {
                    succ = succ->left;
                }
                if (succ->left == nullptr) {
                    succ->left = curr;
                    curr = curr->right;
                } else {
                    succ->left = nullptr;
                    if (++cnt == k) ans = curr->data;
                    curr = curr->left;
                }
            }
        }
        return ans;
    }

public:
    vector<int> kLargesSmall(TreeNode* root, int k) {
        return {morrisKthSmallest(root, k), morrisKthLargest(root, k)};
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
    private int morrisKthSmallest(TreeNode root, int k) {
        int cnt = 0, ans = -1;
        TreeNode curr = root;
        while (curr != null) {
            if (curr.left == null) {
                if (++cnt == k) ans = curr.data;
                curr = curr.right;
            } else {
                TreeNode pred = curr.left;
                while (pred.right != null && pred.right != curr) {
                    pred = pred.right;
                }
                if (pred.right == null) {
                    pred.right = curr;
                    curr = curr.left;
                } else {
                    pred.right = null;
                    if (++cnt == k) ans = curr.data;
                    curr = curr.right;
                }
            }
        }
        return ans;
    }

    private int morrisKthLargest(TreeNode root, int k) {
        int cnt = 0, ans = -1;
        TreeNode curr = root;
        while (curr != null) {
            if (curr.right == null) {
                if (++cnt == k) ans = curr.data;
                curr = curr.left;
            } else {
                TreeNode succ = curr.right;
                while (succ.left != null && succ.left != curr) {
                    succ = succ.left;
                }
                if (succ.left == null) {
                    succ.left = curr;
                    curr = curr.right;
                } else {
                    succ.left = null;
                    if (++cnt == k) ans = curr.data;
                    curr = curr.left;
                }
            }
        }
        return ans;
    }

    public List<Integer> kLargesSmall(TreeNode root, int k) {
        return Arrays.asList(morrisKthSmallest(root, k), morrisKthLargest(root, k));
    }
}`,
        lineByLineNotes: [
          "Completing each Morris traversal after recording `ans` guarantees zero dangling thread pointers remain in the tree.",
          "Reverse Morris Inorder (`Right -> Root -> Left`) avoids needing to know `N` beforehand to find the `k`-th largest element.",
        ],
        equivalenceNote:
          "Both C++ and Java find both k-th smallest and k-th largest in O(N) time and strict O(1) auxiliary space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Two complete Morris traversals visit each edge at most a constant number of times (`O(N)` total).",
        spaceExplanation:
          "Uses only scalar counters and pointer variables—zero recursion stack and zero `O(N)` array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Inorder array collection + direct indexing",
          optimized: "Forward & Reverse Morris Inorder Traversal",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Single traversal; trivial indexing once collected",
          optimized: "Strict O(1) auxiliary space; safe against stack overflow",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates O(N) array + O(H) call stack",
          optimized: "Performs two passes and temporarily threads tree pointers",
        },
      ],
      preferableReason:
        "Forward and Reverse Morris Inorder eliminate both the O(N) array and O(H) recursion stack, achieving strict O(1) space.",
      tradeoffNote:
        "If `k` queries happen frequently on a dynamic BST, augment each `TreeNode` with `subtreeSize` to answer in O(H) per query.",
    },
    takeaways: {
      keyConcept:
        "Standard Morris Inorder yields sorted ascending order (`k`-th smallest), while mirrored Reverse Morris Inorder (`Right -> Root -> Left`) yields descending order (`k`-th largest) in O(1) space.",
      algorithmicPattern: "BST Order Statistics / Morris Traversal",
      commonMistakes: [
        "Breaking out of Morris traversal early as soon as `cnt == k`, which leaves temporary cycles in `pred.right`!",
        "Using 0-indexed `cnt == k` instead of 1-indexed `++cnt == k`.",
      ],
      edgeCases: [
        "`k = 1` -> returns `[minVal, maxVal]`.",
        "`k = N` -> returns `[maxVal, minVal]`.",
        "Odd `N` with `k = (N + 1) / 2` (Example 2) -> `kthSmallest == kthLargest`.",
      ],
      interviewTips: [
        "Explicitly mention why you should NOT `break` mid-Morris unless you clean up open threads.",
        "Also mention the Order-Statistic Tree (`subtreeSize` augmentation) follow-up for O(H) repeated queries.",
      ],
      relatedProblemIds: ["morris-inorder-traversal-", "check-if-a-tree-is-a-bst-or-not"],
    },
  },
  {
    id: "check-if-a-tree-is-a-bst-or-not",
    sequenceNumber: 314,
    moduleOrder: 14,
    moduleSlug: "binary-search-trees",
    moduleTitle: "Binary Search Trees",
    topicId: "binary-search-trees--medium",
    topicTitle: "Medium",
    title: "Check if a tree is a BST or not",
    difficulty: "Core",
    topicTags: ["Binary Search Trees", "Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/check-if-a-tree-is-a-bst-or-not",
      leetcodeUrl: "https://leetcode.com/problems/validate-binary-search-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/validate-binary-search-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return `true` if it is a valid Binary Search Tree (BST) and `false` otherwise. In a valid BST, every node's left subtree contains only values strictly less than the node's value, its right subtree contains only values strictly greater than the node's value, and both subtrees are valid BSTs.",
      inputFormat:
        "Root `TreeNode` `root` (`TreeNode.data`), where node values span the full 32-bit signed integer range.",
      outputFormat:
        "Return `true` if `root` is a valid BST, or `false` otherwise.",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "-2^31 <= TreeNode.data <= 2^31 - 1",
      ],
      examples: [
        {
          input: "root = [5, 3, 6, 2, 4, null, 7]",
          output: "true",
          explanation:
            "Every node respects strict BST bounds (e.g., 2 < 3 < 4 < 5 < 6 < 7).",
        },
        {
          input: "root = [5, 3, 6, 4, 2, null, 7]",
          output: "false",
          explanation:
            "Under node 3, left child 4 > 3 and right child 2 < 3 both violate the BST invariant.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isBST(TreeNode* root)` | Java: `public boolean isBST(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Full Inorder Collection & Strict Increasing Check",
      intuition: {
        thinking:
          "A binary tree is a valid BST with strict inequalities (`left < node < right`) if and only if its inorder traversal is strictly increasing. Collecting the full inorder sequence into an array lets us verify `vals[i] > vals[i - 1]` for every adjacent pair.",
        coreIdea:
          "Run inorder DFS to fill `vals`. Loop `i` from `1` to `vals.size() - 1`: if `vals[i] <= vals[i - 1]`, return `false`; otherwise return `true`.",
        whyItWorks:
          "Inorder visits every left subtree strictly before its root and every right subtree strictly after its root, so strict monotonicity across the entire sequence is equivalent to every ancestor-descendant inequality holding.",
      },
      visual: {
        title: "Inorder Monotonicity Check on [5, 3, 6, 2, 4, null, 7]",
        caption: "Collects full sequence [2, 3, 4, 5, 6, 7] and verifies 2 < 3 < 4 < 5 < 6 < 7.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n5", x: 170, y: 34, label: "5", sub: "in[3]", highlight: "accent" },
            { id: "n3", x: 95, y: 104, label: "3", sub: "in[1]", highlight: "success" },
            { id: "n6", x: 245, y: 104, label: "6", sub: "in[4]", highlight: "success" },
            { id: "n2", x: 55, y: 174, label: "2", sub: "in[0]", highlight: "success" },
            { id: "n4", x: 135, y: 174, label: "4", sub: "in[2]", highlight: "success" },
            { id: "n7", x: 295, y: 174, label: "7", sub: "in[5]", highlight: "success" },
          ],
          edges: [
            { from: "n5", to: "n3", highlight: true },
            { from: "n5", to: "n6", highlight: true },
            { from: "n3", to: "n2" },
            { from: "n3", to: "n4" },
            { from: "n6", to: "n7" },
          ],
        },
        components: [
          {
            label: "Inorder Sequence Buffer",
            desc: "Stores all `N` elements before checking adjacent pairs for `vals[i] > vals[i - 1]`.",
          },
          {
            label: "No Early Exit",
            desc: "Traverses the entire tree even if an ancestor violation occurs near the top.",
          },
        ],
        walkthroughSteps: [
          "Inorder DFS emits `[2, 3, 4, 5, 6, 7]`.",
          "Verify adjacent pairs: `2 < 3 < 4 < 5 < 6 < 7` all strictly increase.",
          "Return `true` (whereas `[5,3,6,4,2,null,7]` emits `[4,3,2,5,6,7]` and fails on `4 <= 3`).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize empty list `vals`.",
          "Perform inorder DFS appending every `node.data` to `vals`.",
          "Loop `i` from `1` to `vals.size() - 1`: if `vals[i] <= vals[i - 1]`, return `false`.",
          "Return `true`.",
        ],
        pseudocode: `function isBST(root):
    vals <- []
    inorder(root, vals)
    for i from 1 to len(vals) - 1:
        if vals[i] <= vals[i - 1]:
            return false
    return true`,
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
    bool isBST(TreeNode* root) {
        vector<int> vals;
        inorder(root, vals);
        for (size_t i = 1; i < vals.size(); i++) {
            if (vals[i] <= vals[i - 1]) return false;
        }
        return true;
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

    public boolean isBST(TreeNode root) {
        List<Integer> vals = new ArrayList<>();
        inorder(root, vals);
        for (int i = 1; i < vals.size(); i++) {
            if (vals.get(i) <= vals.get(i - 1)) return false;
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Uses strict `<=` rejection so duplicate values fail BST validation as specified.",
          "Allocates an O(N) `vals` array and cannot stop early on a root-level violation.",
        ],
        equivalenceNote:
          "Both C++ and Java verify strict monotonicity of the full inorder sequence.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Always traverses all `N` nodes and scans `N - 1` pairs.",
        spaceExplanation: "Stores all `N` values in `vals` plus `O(H)` call stack.",
      },
    },
    optimized: {
      label: "Top-Down 64-Bit Range-Bounded DFS (O(H) Space + Early Exit)",
      intuition: {
        thinking:
          "Checking only `node.left.data < node.data < node.right.data` locally is NOT enough—every descendant in `node.left` must also stay smaller than ALL ancestors above `node` that branched left! Passing an exclusive valid interval `(minBound, maxBound)` downward enforces every ancestor constraint in O(1) per node, using 64-bit `LLONG_MIN`/`LLONG_MAX` (`Long.MIN_VALUE`/`Long.MAX_VALUE`) so `-2^31` and `2^31 - 1` node values are never rejected.",
        coreIdea:
          "Define `validate(node, minBound, maxBound)`: if `node == null`, return `true`. If `node.data <= minBound || node.data >= maxBound`, return `false` immediately. Otherwise return `validate(node.left, minBound, node.data) && validate(node.right, node.data, maxBound)`. Start at `validate(root, LLONG_MIN, LLONG_MAX)`.",
        whyItWorks:
          "Each step down `left` narrows the upper bound to `node.data`, and each step down `right` narrows the lower bound to `node.data`, so every node is verified against the tightest bounds imposed by all its ancestors simultaneously.",
        bruteForceBottleneck:
          "Allocates an O(N) inorder array and traverses the entire tree even when the first branch already violates BST rules.",
        eliminatedWork:
          "Eliminates the O(N) array completely and short-circuits immediately on the first out-of-range node.",
        techniqueUsed: "Top-Down Interval Propagation with 64-Bit Bounds",
        comparisonWithBruteForce:
          "Reduces auxiliary space from O(N) to O(H) (`O(log N)` balanced) and short-circuits on invalid trees.",
      },
      visual: {
        title: "Top-Down Interval Bounds on [5, 3, 6, 2, 4, null, 7]",
        caption: "Each node verifies `minBound < data < maxBound` using 64-bit (-inf, +inf) initial limits.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n5", x: 170, y: 34, label: "5", sub: "(-inf, +inf)", highlight: "accent" },
            { id: "n3", x: 95, y: 104, label: "3", sub: "(-inf, 5)", highlight: "success" },
            { id: "n6", x: 245, y: 104, label: "6", sub: "(5, +inf)", highlight: "success" },
            { id: "n2", x: 55, y: 174, label: "2", sub: "(-inf, 3)", highlight: "success" },
            { id: "n4", x: 135, y: 174, label: "4", sub: "(3, 5)", highlight: "success" },
            { id: "n7", x: 295, y: 174, label: "7", sub: "(6, +inf)", highlight: "success" },
          ],
          edges: [
            { from: "n5", to: "n3", label: "<5", highlight: true },
            { from: "n5", to: "n6", label: ">5", highlight: true },
            { from: "n3", to: "n2", label: "<3" },
            { from: "n3", to: "n4", label: "(3,5)" },
            { from: "n6", to: "n7", label: ">6" },
          ],
        },
        components: [
          {
            label: "64-Bit Sentinels",
            desc: "`LLONG_MIN`/`LLONG_MAX` (C++) and `Long.MIN_VALUE`/`Long.MAX_VALUE` (Java) strictly enclose `[-2^31, 2^31 - 1]`.",
          },
          {
            label: "Ancestor Constraint Propagation",
            desc: "Node 4 receives `(3, 5)`, ensuring it is both `> 3` and `< 5` (catching deep ancestor violations).",
          },
        ],
        walkthroughSteps: [
          "Root 5 checked against `(LLONG_MIN, LLONG_MAX)` -> valid.",
          "Left child 3 checked against `(LLONG_MIN, 5)`; its children 2 and 4 checked against `(LLONG_MIN, 3)` and `(3, 5)`.",
          "Right child 6 checked against `(5, LLONG_MAX)`; 7 checked against `(6, LLONG_MAX)` -> returns `true`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `validate(node, minVal, maxVal)` using 64-bit signed integers.",
          "If `node == null`, return `true`.",
          "If `node.data <= minVal || node.data >= maxVal`, return `false`.",
          "Return `validate(node.left, minVal, node.data) && validate(node.right, node.data, maxVal)`.",
          "Invoke `validate(root, LLONG_MIN, LLONG_MAX)` (or `Long.MIN_VALUE, Long.MAX_VALUE`).",
        ],
        pseudocode: `function validate(node, minVal, maxVal):
    if node == null: return true
    if node.data <= minVal or node.data >= maxVal:
        return false
    return validate(node.left, minVal, node.data) and validate(node.right, node.data, maxVal)

function isBST(root):
    return validate(root, -INF64, +INF64)`,
      },
      code: {
        cpp: `#include <climits>
#include <limits>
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
    bool validate(TreeNode* node, long long minVal, long long maxVal) {
        if (node == nullptr) return true;
        if (node->data <= minVal || node->data >= maxVal) return false;
        return validate(node->left, minVal, node->data) &&
               validate(node->right, node->data, maxVal);
    }

public:
    bool isBST(TreeNode* root) {
        // 64-bit bounds ensure INT_MIN and INT_MAX node values pass boundary checks
        return validate(root, LLONG_MIN, LLONG_MAX);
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
    private boolean validate(TreeNode node, long minVal, long maxVal) {
        if (node == null) return true;
        if (node.data <= minVal || node.data >= maxVal) return false;
        return validate(node.left, minVal, node.data) &&
               validate(node.right, node.data, maxVal);
    }

    public boolean isBST(TreeNode root) {
        // 64-bit bounds handle Integer.MIN_VALUE and Integer.MAX_VALUE safely
        return validate(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }
}`,
        lineByLineNotes: [
          "Using 32-bit `INT_MIN`/`INT_MAX` would wrongly reject a single-node tree `[2147483647]` or `[-2147483648]` on the strict `<=`/`>=` check—64-bit bounds avoid that bug.",
          "Short-circuiting `&&` immediately aborts exploring `node->right` if `node->left` fails.",
        ],
        equivalenceNote:
          "Both C++ (`long long` with `LLONG_MIN`/`LLONG_MAX`) and Java (`long` with `Long.MIN_VALUE`/`Long.MAX_VALUE`) validate identical strict intervals.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack",
        timeExplanation:
          "Visits each node at most once in O(1) per call, stopping early as soon as a violation occurs.",
        spaceExplanation: "Uses only O(H) recursion stack frames with no O(N) auxiliary list.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Full inorder array + strict monotonicity loop",
          optimized: "Top-down 64-bit interval-bounded DFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) (always full pass)",
          optimized: "O(N) (early exit on violation)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(H) recursion stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Maps directly to sorted inorder property",
          optimized: "Zero array allocation; short-circuits immediately; handles INT_MIN/INT_MAX",
        },
        {
          parameter: "Limitations",
          bruteForce: "Extra O(N) list and no early exit",
          optimized: "Requires 64-bit bounds (or nullable bounds) to handle 32-bit extremes",
        },
      ],
      preferableReason:
        "Top-down 64-bit range propagation uses O(H) space, short-circuits on the first violation, and safely handles `INT_MIN`/`INT_MAX`.",
      tradeoffNote:
        "An iterative/Morris inorder comparison using only a single `prev` variable can even achieve O(1) space if needed, though range-bounded DFS is the clearest interview standard.",
    },
    takeaways: {
      keyConcept:
        "Validating a BST requires propagating global ancestor `(minBound, maxBound)` intervals downward—checking only immediate children fails on deep subtree violations (e.g., `5 -> left 3 -> right 6`).",
      algorithmicPattern: "Top-Down Range-Bounded Tree DFS",
      commonMistakes: [
        "Using `INT_MIN`/`INT_MAX` instead of `LLONG_MIN`/`LLONG_MAX`, failing when a node holds `-2^31` or `2^31 - 1`.",
        "Only checking `node.left.data < node.data < node.right.data` locally, missing violations against higher ancestors.",
      ],
      edgeCases: [
        "Single node with `[INT_MIN]` or `[INT_MAX]` -> must return `true`.",
        "Duplicate adjacent values `[2, 2]` -> must return `false` (strict inequalities).",
        "Local valid node that violates grandparent (`[5, 3, 6, 2, 7]`) -> `7` in left subtree of `5` fails `< 5`.",
      ],
      interviewTips: [
        "Always highlight why 64-bit bounds (or nullable `TreeNode* minNode, maxNode` pointers) are necessary for `[-2^31, 2^31 - 1]`.",
        "Give the `[5, 1, 6, null, null, 3, 7]` counterexample when explaining why local parent-child checks are insufficient.",
      ],
      relatedProblemIds: ["kth-smallest-and-largest-element-in-bst", "delete-a-node-in-bst"],
    },
  },
];

