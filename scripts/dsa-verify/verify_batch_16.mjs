import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_16 } from "../../src/data/dsa/batches/batch-16";

const byId = new Map(DSA_BATCH_16.map((p) => [p.id, p]));

const TREE_DATA_DEF_CPP = `
#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif
`;

const TREE_VAL_DEF_CPP = `
#ifndef DSA_TREENODE_VAL_DEFINED
#define DSA_TREENODE_VAL_DEFINED
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};
#endif
`;

const TREE_DATA_HELPERS_CPP = `
#include <algorithm>
#include <climits>
#include <iostream>
#include <queue>
#include <string>
#include <vector>

inline TreeNode* buildTree(const std::vector<std::string>& toks) {
    if (toks.empty() || toks[0] == "null") return nullptr;
    TreeNode* root = new TreeNode(std::stoi(toks[0]));
    std::queue<TreeNode*> q;
    q.push(root);
    size_t i = 1;
    while (!q.empty() && i < toks.size()) {
        TreeNode* curr = q.front();
        q.pop();
        if (i < toks.size() && toks[i] != "null") {
            curr->left = new TreeNode(std::stoi(toks[i]));
            q.push(curr->left);
        }
        i++;
        if (i < toks.size() && toks[i] != "null") {
            curr->right = new TreeNode(std::stoi(toks[i]));
            q.push(curr->right);
        }
        i++;
    }
    return root;
}

inline TreeNode* findNode(TreeNode* root, int target) {
    if (!root) return nullptr;
    if (root->data == target) return root;
    TreeNode* l = findNode(root->left, target);
    return l ? l : findNode(root->right, target);
}

inline std::vector<std::string> treeToLevelTokens(TreeNode* root) {
    std::vector<std::string> res;
    if (!root) return res;
    std::queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        TreeNode* curr = q.front();
        q.pop();
        if (curr) {
            res.push_back(std::to_string(curr->data));
            q.push(curr->left);
            q.push(curr->right);
        } else {
            res.push_back("null");
        }
    }
    while (!res.empty() && res.back() == "null") res.pop_back();
    return res;
}

inline void collectInorder(TreeNode* root, std::vector<int>& out) {
    if (!root) return;
    collectInorder(root->left, out);
    out.push_back(root->data);
    collectInorder(root->right, out);
}

inline bool checkValidBST(TreeNode* node, long long minB, long long maxB) {
    if (!node) return true;
    if (node->data <= minB || node->data >= maxB) return false;
    return checkValidBST(node->left, minB, node->data) &&
           checkValidBST(node->right, node->data, maxB);
}

inline void printIntVec(const std::vector<int>& v) {
    std::cout << "[";
    for (size_t i = 0; i < v.size(); i++) {
        if (i) std::cout << ",";
        std::cout << v[i];
    }
    std::cout << "]";
}

inline void printStrVec(const std::vector<std::string>& v) {
    std::cout << "[";
    for (size_t i = 0; i < v.size(); i++) {
        if (i) std::cout << ",";
        if (v[i] == "null") std::cout << "null";
        else std::cout << v[i];
    }
    std::cout << "]";
}
`;

const TREE_VAL_HELPERS_CPP = `
#include <algorithm>
#include <climits>
#include <iostream>
#include <queue>
#include <string>
#include <vector>

inline TreeNode* buildTree(const std::vector<std::string>& toks) {
    if (toks.empty() || toks[0] == "null") return nullptr;
    TreeNode* root = new TreeNode(std::stoi(toks[0]));
    std::queue<TreeNode*> q;
    q.push(root);
    size_t i = 1;
    while (!q.empty() && i < toks.size()) {
        TreeNode* curr = q.front();
        q.pop();
        if (i < toks.size() && toks[i] != "null") {
            curr->left = new TreeNode(std::stoi(toks[i]));
            q.push(curr->left);
        }
        i++;
        if (i < toks.size() && toks[i] != "null") {
            curr->right = new TreeNode(std::stoi(toks[i]));
            q.push(curr->right);
        }
        i++;
    }
    return root;
}

inline std::vector<int> readFlattened(TreeNode* root) {
    std::vector<int> vals;
    TreeNode* curr = root;
    int guard = 0;
    while (curr != nullptr) {
        if (curr->left != nullptr || ++guard > 10000) {
            return {-999999};
        }
        vals.push_back(curr->val);
        curr = curr->right;
    }
    return vals;
}

inline void printIntVec(const std::vector<int>& v) {
    std::cout << "[";
    for (size_t i = 0; i < v.size(); i++) {
        if (i) std::cout << ",";
        std::cout << v[i];
    }
    std::cout << "]";
}
`;

const TREE_DATA_DEF_JAVA = `
class TreeNode {
    int data;
    TreeNode left;
    TreeNode right;
    TreeNode(int val) { data = val; left = null; right = null; }
}
`;

const TREE_VAL_DEF_JAVA = `
class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int x) { val = x; left = null; right = null; }
}
`;

const TREE_DATA_HELPERS_JAVA = `
    static TreeNode buildTree(String[] toks) {
        if (toks.length == 0 || toks[0].equals("null")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(toks[0]));
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < toks.length) {
            TreeNode curr = q.poll();
            if (i < toks.length && !toks[i].equals("null")) {
                curr.left = new TreeNode(Integer.parseInt(toks[i]));
                q.offer(curr.left);
            }
            i++;
            if (i < toks.length && !toks[i].equals("null")) {
                curr.right = new TreeNode(Integer.parseInt(toks[i]));
                q.offer(curr.right);
            }
            i++;
        }
        return root;
    }

    static TreeNode findNode(TreeNode root, int target) {
        if (root == null) return null;
        if (root.data == target) return root;
        TreeNode l = findNode(root.left, target);
        return l != null ? l : findNode(root.right, target);
    }

    static List<String> treeToLevelTokens(TreeNode root) {
        List<String> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        while (!q.isEmpty()) {
            TreeNode curr = q.poll();
            if (curr != null) {
                res.add(String.valueOf(curr.data));
                q.offer(curr.left);
                q.offer(curr.right);
            } else {
                res.add("null");
            }
        }
        while (!res.isEmpty() && res.get(res.size() - 1).equals("null")) {
            res.remove(res.size() - 1);
        }
        return res;
    }

    static void collectInorder(TreeNode root, List<Integer> out) {
        if (root == null) return;
        collectInorder(root.left, out);
        out.add(root.data);
        collectInorder(root.right, out);
    }

    static boolean checkValidBST(TreeNode node, long minB, long maxB) {
        if (node == null) return true;
        if (node.data <= minB || node.data >= maxB) return false;
        return checkValidBST(node.left, minB, node.data) &&
               checkValidBST(node.right, node.data, maxB);
    }

    static String formatIntList(List<Integer> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(list.get(i));
        }
        sb.append("]");
        return sb.toString();
    }

    static String formatTokens(List<String> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(list.get(i));
        }
        sb.append("]");
        return sb.toString();
    }
`;

const TREE_VAL_HELPERS_JAVA = `
    static TreeNode buildTree(String[] toks) {
        if (toks.length == 0 || toks[0].equals("null")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(toks[0]));
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < toks.length) {
            TreeNode curr = q.poll();
            if (i < toks.length && !toks[i].equals("null")) {
                curr.left = new TreeNode(Integer.parseInt(toks[i]));
                q.offer(curr.left);
            }
            i++;
            if (i < toks.length && !toks[i].equals("null")) {
                curr.right = new TreeNode(Integer.parseInt(toks[i]));
                q.offer(curr.right);
            }
            i++;
        }
        return root;
    }

    static List<Integer> readFlattened(TreeNode root) {
        List<Integer> vals = new ArrayList<>();
        TreeNode curr = root;
        int guard = 0;
        while (curr != null) {
            if (curr.left != null || ++guard > 10000) {
                return Collections.singletonList(-999999);
            }
            vals.add(curr.val);
            curr = curr.right;
        }
        return vals;
    }

    static String formatIntList(List<Integer> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(list.get(i));
        }
        sb.append("]");
        return sb.toString();
    }
`;

function tokCpp(arr) {
  return `{${arr.map((x) => JSON.stringify(x === null ? "null" : String(x))).join(", ")}}`;
}

function tokJava(arr) {
  return `new String[]{${arr.map((x) => JSON.stringify(x === null ? "null" : String(x))).join(", ")}}`;
}

function intCpp(arr) {
  return `{${arr.join(", ")}}`;
}

function intJava(arr) {
  return `new int[]{${arr.join(", ")}}`;
}

function compileAndRunCpp(workDir, tag, solutionCode, mainBody, treeMode = "data") {
  const filePath = path.join(workDir, `${tag}.cpp`);
  const binPath = path.join(workDir, `${tag}.out`);
  const def = treeMode === "val" ? TREE_VAL_DEF_CPP : treeMode === "data" ? TREE_DATA_DEF_CPP : "";
  const helpers =
    treeMode === "val"
      ? TREE_VAL_HELPERS_CPP
      : treeMode === "data"
        ? TREE_DATA_HELPERS_CPP
        : "#include <iostream>\n#include <vector>\n#include <string>\n";
  const src = `${def}
${solutionCode}
${helpers}

int main() {
    using namespace std;
${mainBody}
    return 0;
}
`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("g++", ["-std=c++17", "-O2", "-Wall", "-Wextra", "-Werror", filePath, "-o", binPath], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  return execFileSync(binPath, [], { encoding: "utf8", timeout: 15000 });
}

function compileAndRunJava(workDir, tag, solutionCode, mainBody, treeMode = "data") {
  const dir = path.join(workDir, `java_${tag}`);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, "Main.java");
  const normalized = solutionCode.replace(/^import\s+java\.util\.\*;\s*/m, "");
  const def = treeMode === "val" ? TREE_VAL_DEF_JAVA : treeMode === "data" ? TREE_DATA_DEF_JAVA : "";
  const helpers =
    treeMode === "val" ? TREE_VAL_HELPERS_JAVA : treeMode === "data" ? TREE_DATA_HELPERS_JAVA : "";
  const src = `import java.util.*;

${def}
${normalized}

public class Main {
${helpers}
    public static void main(String[] args) {
${mainBody}
    }
}
`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("javac", [filePath], { stdio: ["ignore", "pipe", "pipe"] });
  return execFileSync("java", ["-cp", dir, "Main"], { encoding: "utf8", timeout: 15000 });
}

function parseJsonLines(stdout) {
  return stdout
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l.trim()));
}

function assertDeepEqual(actual, expected, label) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${label} mismatch:\n  expected: ${e}\n  actual:   ${a}`);
  }
}

const TESTS = [
  {
    id: "print-root-to-leaf-path-in-bt",
    treeMode: "data",
    cases: [
      { tree: [1, 2, 3, null, 5, null, 4], expected: [[1, 2, 5], [1, 3, 4]] },
      { tree: [1, 2, 3, 4, 5], expected: [[1, 2, 4], [1, 2, 5], [1, 3]] },
      { tree: [42], expected: [[42]] },
      { tree: [], expected: [] },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        auto ans = sol.allRootToLeaf(root);
        sort(ans.begin(), ans.end());
        cout << "[";
        for (size_t i = 0; i < ans.size(); i++) {
            if (i) cout << ",";
            printIntVec(ans[i]);
        }
        cout << "]\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            List<List<Integer>> ans = sol.allRootToLeaf(root);
            ans.sort((a, b) -> {
                for (int i = 0; i < Math.min(a.size(), b.size()); i++) {
                    int cmp = Integer.compare(a.get(i), b.get(i));
                    if (cmp != 0) return cmp;
                }
                return Integer.compare(a.size(), b.size());
            });
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < ans.size(); i++) {
                if (i > 0) sb.append(",");
                sb.append(formatIntList(ans.get(i)));
            }
            sb.append("]");
            System.out.println(sb.toString());
        }`
        )
        .join("\n"),
  },
  {
    id: "lca-in-bt",
    treeMode: "data",
    cases: [
      { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 1, expected: 3 },
      { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 4, expected: 5 },
      { tree: [1, 2, 3, null, 4, null, 5], p: 4, q: 5, expected: 1 },
      { tree: [1, 2], p: 1, q: 2, expected: 1 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        TreeNode* p = findNode(root, ${c.p});
        TreeNode* q = findNode(root, ${c.q});
        TreeNode* ans = sol.lowestCommonAncestor(root, p, q);
        cout << (ans ? ans->data : -999999) << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            TreeNode p = findNode(root, ${c.p});
            TreeNode q = findNode(root, ${c.q});
            TreeNode ans = sol.lowestCommonAncestor(root, p, q);
            System.out.println(ans != null ? ans.data : -999999);
        }`
        )
        .join("\n"),
  },
  {
    id: "maximum-width-of-bt",
    treeMode: "data",
    cases: [
      { tree: [1, 3, 2, 5, 3, null, 9], expected: 4 },
      { tree: [1, 3, 2, 5, null, null, 9, 6, null, 7], expected: 7 },
      { tree: [1], expected: 1 },
      { skewedDepth: 75, expected: 1 },
    ],
    cppMain: (cases) =>
      cases
        .map((c) =>
          c.skewedDepth
            ? `    {
        Solution sol;
        TreeNode* root = new TreeNode(1);
        TreeNode* cur = root;
        for (int i = 2; i <= ${c.skewedDepth}; i++) {
            cur->left = new TreeNode(i);
            cur = cur->left;
        }
        cout << sol.widthOfBinaryTree(root) << "\\n";
    }`
            : `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        cout << sol.widthOfBinaryTree(root) << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map((c) =>
          c.skewedDepth
            ? `        {
            Solution sol = new Solution();
            TreeNode root = new TreeNode(1);
            TreeNode cur = root;
            for (int i = 2; i <= ${c.skewedDepth}; i++) {
                cur.left = new TreeNode(i);
                cur = cur.left;
            }
            System.out.println(sol.widthOfBinaryTree(root));
        }`
            : `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            System.out.println(sol.widthOfBinaryTree(root));
        }`
        )
        .join("\n"),
  },
  {
    id: "print-all-nodes-at-a-distance-of-k-in-bt",
    treeMode: "data",
    cases: [
      { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target: 5, k: 2, expected: [1, 4, 7] },
      { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target: 5, k: 3, expected: [0, 8] },
      { tree: [1, 2, 3, 4, null, 5, 6], target: 6, k: 2, expected: [1, 5] },
      { tree: [1, 2, 3], target: 1, k: 0, expected: [1] },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        TreeNode* target = findNode(root, ${c.target});
        auto ans = sol.distanceK(root, target, ${c.k});
        sort(ans.begin(), ans.end());
        printIntVec(ans);
        cout << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            TreeNode target = findNode(root, ${c.target});
            List<Integer> ans = sol.distanceK(root, target, ${c.k});
            Collections.sort(ans);
            System.out.println(formatIntList(ans));
        }`
        )
        .join("\n"),
  },
  {
    id: "minimum-time-taken-to-burn-the-bt-from-a-given-node",
    treeMode: "data",
    cases: [
      { tree: [1, 2, 3, 4, null, 5, 6, null, 7], start: 1, expected: 3 },
      { tree: [1, 2, 3, null, 5, null, 4], start: 4, expected: 4 },
      { tree: [1, 2, 3, 4, 5, 6], start: 6, expected: 4 },
      { tree: [10], start: 10, expected: 0 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        cout << sol.timeToBurnTree(root, ${c.start}) << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            System.out.println(sol.timeToBurnTree(root, ${c.start}));
        }`
        )
        .join("\n"),
  },
  {
    id: "count-total-nodes-in-a-complete-bt",
    treeMode: "data",
    cases: [
      { tree: [1, 2, 3, 4, 5, 6], expected: 6 },
      { tree: [1, 2, 3, 4, 5, 6, 7, 8, 9], expected: 9 },
      { tree: [1, 2, 3, 4, 5, 6, 7], expected: 7 },
      { tree: [1], expected: 1 },
      { tree: [], expected: 0 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        cout << sol.countNodes(root) << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            System.out.println(sol.countNodes(root));
        }`
        )
        .join("\n"),
  },
  {
    id: "flatten-binary-tree-to-linked-list",
    treeMode: "val",
    cases: [
      { tree: [1, 2, 5, 3, 4, null, 6], expected: [1, 2, 3, 4, 5, 6] },
      { tree: [], expected: [] },
      { tree: [0], expected: [0] },
      { tree: [1, 2, 3, 4, null, null, 5], expected: [1, 2, 4, 3, 5] },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        sol.flatten(root);
        printIntVec(readFlattened(root));
        cout << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            sol.flatten(root);
            System.out.println(formatIntList(readFlattened(root)));
        }`
        )
        .join("\n"),
  },
  {
    id: "requirements-needed-to-construct-a-unique-bt",
    treeMode: "none",
    cases: [
      { a: 1, b: 2, expected: true },
      { a: 2, b: 2, expected: false },
      { a: 1, b: 3, expected: false },
      { a: 2, b: 3, expected: true },
      { a: 3, b: 2, expected: true },
      { a: 2, b: 1, expected: true },
      { a: 3, b: 1, expected: false },
      { a: 1, b: 1, expected: false },
      { a: 3, b: 3, expected: false },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        cout << (sol.uniqueBinaryTree(${c.a}, ${c.b}) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            System.out.println(sol.uniqueBinaryTree(${c.a}, ${c.b}) ? "true" : "false");
        }`
        )
        .join("\n"),
  },
  {
    id: "construct-a-bt-from-preorder-and-inorder",
    treeMode: "data",
    cases: [
      {
        preorder: [3, 9, 20, 15, 7],
        inorder: [9, 3, 15, 20, 7],
        expected: [3, 9, 20, null, null, 15, 7],
      },
      {
        preorder: [3, 4, 5, 6, 2, 9],
        inorder: [5, 4, 6, 3, 2, 9],
        expected: [3, 4, 2, 5, 6, null, 9],
      },
      {
        preorder: [1],
        inorder: [1],
        expected: [1],
      },
      {
        preorder: [1, 2, 3],
        inorder: [3, 2, 1],
        expected: [1, 2, null, 3],
      },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> pre = ${intCpp(c.preorder)};
        vector<int> in = ${intCpp(c.inorder)};
        TreeNode* root = sol.buildTree(pre, in);
        printStrVec(treeToLevelTokens(root));
        cout << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            int[] pre = ${intJava(c.preorder)};
            int[] in = ${intJava(c.inorder)};
            TreeNode root = sol.buildTree(pre, in);
            System.out.println(formatTokens(treeToLevelTokens(root)));
        }`
        )
        .join("\n"),
  },
  {
    id: "construct-a-bt-from-postorder-and-inorder",
    treeMode: "data",
    cases: [
      {
        inorder: [9, 3, 15, 20, 7],
        postorder: [9, 15, 7, 20, 3],
        expected: [3, 9, 20, null, null, 15, 7],
      },
      {
        inorder: [5, 4, 6, 3, 2, 9],
        postorder: [5, 6, 4, 9, 2, 3],
        expected: [3, 4, 2, 5, 6, null, 9],
      },
      {
        inorder: [1],
        postorder: [1],
        expected: [1],
      },
      {
        inorder: [1, 2, 3],
        postorder: [3, 2, 1],
        expected: [1, null, 2, null, 3],
      },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> in = ${intCpp(c.inorder)};
        vector<int> post = ${intCpp(c.postorder)};
        TreeNode* root = sol.buildTree(in, post);
        printStrVec(treeToLevelTokens(root));
        cout << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            int[] in = ${intJava(c.inorder)};
            int[] post = ${intJava(c.postorder)};
            TreeNode root = sol.buildTree(in, post);
            System.out.println(formatTokens(treeToLevelTokens(root)));
        }`
        )
        .join("\n"),
  },
  {
    id: "serialize-and-de-serialize-bt",
    treeMode: "data",
    cases: [
      { tree: [2, 1, 3], expected: [2, 1, 3] },
      { tree: [7, 3, 15, null, null, 9, 20], expected: [7, 3, 15, null, null, 9, 20] },
      { tree: [1, 4, null, 4, 2], expected: [1, 4, null, 4, 2] },
      { tree: [], expected: [] },
      { tree: [1, null, 2, null, 3], expected: [1, null, 2, null, 3] },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        string s = sol.serialize(root);
        TreeNode* rebuilt = sol.deserialize(s);
        printStrVec(treeToLevelTokens(rebuilt));
        cout << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            String s = sol.serialize(root);
            TreeNode rebuilt = sol.deserialize(s);
            System.out.println(formatTokens(treeToLevelTokens(rebuilt)));
        }`
        )
        .join("\n"),
  },
  {
    id: "morris-inorder-traversal-",
    treeMode: "data",
    cases: [
      { tree: [1, 4, null, 4, 2], expected: { ans: [4, 4, 2, 1], restored: [1, 4, null, 4, 2] } },
      { tree: [1, null, 2, 3], expected: { ans: [1, 3, 2], restored: [1, null, 2, 3] } },
      { tree: [1, 2, 3, null, 4, 5], expected: { ans: [2, 4, 1, 5, 3], restored: [1, 2, 3, null, 4, 5] } },
      { tree: [], expected: { ans: [], restored: [] } },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        auto ans = sol.getInorder(root);
        cout << "{\\"ans\\":";
        printIntVec(ans);
        cout << ",\\"restored\\":";
        printStrVec(treeToLevelTokens(root));
        cout << "}\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            List<Integer> ans = sol.getInorder(root);
            System.out.println("{\\"ans\\":" + formatIntList(ans) + ",\\"restored\\":" + formatTokens(treeToLevelTokens(root)) + "}");
        }`
        )
        .join("\n"),
  },
  {
    id: "morris-preorder-traversal-",
    treeMode: "data",
    cases: [
      { tree: [1, 4, null, 4, 2], expected: { ans: [1, 4, 4, 2], restored: [1, 4, null, 4, 2] } },
      { tree: [1], expected: { ans: [1], restored: [1] } },
      { tree: [1, 2, 3, null, 4, 5], expected: { ans: [1, 2, 4, 3, 5], restored: [1, 2, 3, null, 4, 5] } },
      { tree: [], expected: { ans: [], restored: [] } },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        auto ans = sol.preorder(root);
        cout << "{\\"ans\\":";
        printIntVec(ans);
        cout << ",\\"restored\\":";
        printStrVec(treeToLevelTokens(root));
        cout << "}\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            List<Integer> ans = sol.preorder(root);
            System.out.println("{\\"ans\\":" + formatIntList(ans) + ",\\"restored\\":" + formatTokens(treeToLevelTokens(root)) + "}");
        }`
        )
        .join("\n"),
  },
  {
    id: "search-in-bst",
    treeMode: "data",
    cases: [
      { tree: [4, 2, 7, 1, 3], val: 2, expected: [2, 1, 3] },
      { tree: [4, 2, 7, 1, 3], val: 5, expected: [] },
      { tree: [6, 4, 7, null, null, null, 10], val: 4, expected: [4] },
      { tree: [], val: 1, expected: [] },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        TreeNode* res = sol.searchBST(root, ${c.val});
        printStrVec(treeToLevelTokens(res));
        cout << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            TreeNode res = sol.searchBST(root, ${c.val});
            System.out.println(formatTokens(treeToLevelTokens(res)));
        }`
        )
        .join("\n"),
  },
  {
    id: "floor-and-ceil-in-a-bst",
    treeMode: "data",
    cases: [
      { tree: [8, 4, 12, 2, 6, 10, 14], key: 11, expected: [10, 12] },
      { tree: [8, 4, 12, 2, 6, 10, 14], key: 15, expected: [14, -1] },
      { tree: [8, 4, 12, 2, 6, 10, 14], key: 1, expected: [-1, 2] },
      { tree: [6, 4, 8, 3, null, 7, 9], key: 6, expected: [6, 6] },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        printIntVec(sol.floorCeilOfBST(root, ${c.key}));
        cout << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            System.out.println(formatIntList(sol.floorCeilOfBST(root, ${c.key})));
        }`
        )
        .join("\n"),
  },
  {
    id: "minimum-and-maximum-in-bst",
    treeMode: "val",
    cases: [
      { tree: [8, 3, 12, 1, 6, 10, 14], expected: [1, 14] },
      { tree: [20, 10, 30, 5, 15, 25, 40, null, 7], expected: [5, 40] },
      { tree: [42], expected: [42, 42] },
      { tree: [-1000000000, null, 1000000000], expected: [-1000000000, 1000000000] },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        printIntVec(sol.findMinMax(root));
        cout << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            int[] res = sol.findMinMax(root);
            List<Integer> list = new ArrayList<>();
            for (int x : res) list.add(x);
            System.out.println(formatIntList(list));
        }`
        )
        .join("\n"),
  },
  {
    id: "insert-a-given-node-in-bst",
    treeMode: "data",
    cases: [
      { tree: [4, 2, 7, 1, 3], val: 5, expected: { valid: true, inorder: [1, 2, 3, 4, 5, 7] } },
      {
        tree: [40, 20, 60, 10, 30, 50, 70],
        val: 25,
        expected: { valid: true, inorder: [10, 20, 25, 30, 40, 50, 60, 70] },
      },
      { tree: [], val: 10, expected: { valid: true, inorder: [10] } },
      { tree: [10, 5, 15], val: 1, expected: { valid: true, inorder: [1, 5, 10, 15] } },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        root = sol.insertIntoBST(root, ${c.val});
        vector<int> in;
        collectInorder(root, in);
        bool ok = checkValidBST(root, LLONG_MIN, LLONG_MAX);
        cout << "{\\"valid\\":" << (ok ? "true" : "false") << ",\\"inorder\\":";
        printIntVec(in);
        cout << "}\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            root = sol.insertIntoBST(root, ${c.val});
            List<Integer> in = new ArrayList<>();
            collectInorder(root, in);
            boolean ok = checkValidBST(root, Long.MIN_VALUE, Long.MAX_VALUE);
            System.out.println("{\\"valid\\":" + (ok ? "true" : "false") + ",\\"inorder\\":" + formatIntList(in) + "}");
        }`
        )
        .join("\n"),
  },
  {
    id: "delete-a-node-in-bst",
    treeMode: "data",
    cases: [
      { tree: [5, 3, 6, 2, 4, null, 7], key: 3, expected: { valid: true, inorder: [2, 4, 5, 6, 7] } },
      { tree: [5, 3, 6, 2, 4, null, 7], key: 0, expected: { valid: true, inorder: [2, 3, 4, 5, 6, 7] } },
      { tree: [5, 3, 6, 2, 4, null, 7], key: 5, expected: { valid: true, inorder: [2, 3, 4, 6, 7] } },
      { tree: [5], key: 5, expected: { valid: true, inorder: [] } },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        root = sol.deleteNode(root, ${c.key});
        vector<int> in;
        collectInorder(root, in);
        bool ok = checkValidBST(root, LLONG_MIN, LLONG_MAX);
        cout << "{\\"valid\\":" << (ok ? "true" : "false") << ",\\"inorder\\":";
        printIntVec(in);
        cout << "}\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            root = sol.deleteNode(root, ${c.key});
            List<Integer> in = new ArrayList<>();
            collectInorder(root, in);
            boolean ok = checkValidBST(root, Long.MIN_VALUE, Long.MAX_VALUE);
            System.out.println("{\\"valid\\":" + (ok ? "true" : "false") + ",\\"inorder\\":" + formatIntList(in) + "}");
        }`
        )
        .join("\n"),
  },
  {
    id: "kth-smallest-and-largest-element-in-bst",
    treeMode: "data",
    cases: [
      { tree: [3, 1, 4, null, 2], k: 1, expected: { ans: [1, 4], restored: [3, 1, 4, null, 2] } },
      {
        tree: [5, 3, 6, 2, null, null, null, 1],
        k: 3,
        expected: { ans: [3, 3], restored: [5, 3, 6, 2, null, null, null, 1] },
      },
      {
        tree: [10, 5, 14, 1, 9, 11, 19],
        k: 2,
        expected: { ans: [5, 14], restored: [10, 5, 14, 1, 9, 11, 19] },
      },
      { tree: [42], k: 1, expected: { ans: [42, 42], restored: [42] } },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        auto ans = sol.kLargesSmall(root, ${c.k});
        cout << "{\\"ans\\":";
        printIntVec(ans);
        cout << ",\\"restored\\":";
        printStrVec(treeToLevelTokens(root));
        cout << "}\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            List<Integer> ans = sol.kLargesSmall(root, ${c.k});
            System.out.println("{\\"ans\\":" + formatIntList(ans) + ",\\"restored\\":" + formatTokens(treeToLevelTokens(root)) + "}");
        }`
        )
        .join("\n"),
  },
  {
    id: "check-if-a-tree-is-a-bst-or-not",
    treeMode: "data",
    cases: [
      { tree: [5, 3, 6, 2, 4, null, 7], expected: true },
      { tree: [5, 3, 6, 4, 2, null, 7], expected: false },
      { tree: [5, 1, 6, null, null, 3, 7], expected: false },
      { tree: [2, 2, 2], expected: false },
      { tree: [2147483647], expected: true },
      { tree: [-2147483648], expected: true },
      { tree: [-2147483648, null, 2147483647], expected: true },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    {
        Solution sol;
        TreeNode* root = buildTree(${tokCpp(c.tree)});
        cout << (sol.isBST(root) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        {
            Solution sol = new Solution();
            TreeNode root = buildTree(${tokJava(c.tree)});
            System.out.println(sol.isBST(root) ? "true" : "false");
        }`
        )
        .join("\n"),
  },
];

function main() {
  if (TESTS.length !== DSA_BATCH_16.length) {
    throw new Error(`Expected ${DSA_BATCH_16.length} test suites, got ${TESTS.length}`);
  }

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch16-"));
  let totalChecks = 0;

  try {
    for (const suite of TESTS) {
      const problem = byId.get(suite.id);
      if (!problem) {
        throw new Error(`Missing problem in DSA_BATCH_16: ${suite.id}`);
      }

      const expectedOutputs = suite.cases.map((c) => c.expected);
      const cppMainBody = suite.cppMain(suite.cases);
      const javaMainBody = suite.javaMain(suite.cases);

      for (const variant of ["bruteForce", "optimized"]) {
        const approach = problem[variant];
        const cppTag = `${suite.id}_${variant}_cpp`.replace(/[^a-zA-Z0-9_]/g, "_");
        const javaTag = `${suite.id}_${variant}_java`.replace(/[^a-zA-Z0-9_]/g, "_");

        const cppStdout = compileAndRunCpp(
          workDir,
          cppTag,
          approach.code.cpp,
          cppMainBody,
          suite.treeMode
        );
        const cppActual = parseJsonLines(cppStdout);
        assertDeepEqual(cppActual, expectedOutputs, `${suite.id}.${variant}.cpp`);
        totalChecks += suite.cases.length;

        const javaStdout = compileAndRunJava(
          workDir,
          javaTag,
          approach.code.java,
          javaMainBody,
          suite.treeMode
        );
        const javaActual = parseJsonLines(javaStdout);
        assertDeepEqual(javaActual, expectedOutputs, `${suite.id}.${variant}.java`);
        totalChecks += suite.cases.length;
      }

      console.log(
        `[PASS] #${problem.sequenceNumber} ${suite.id} (${suite.cases.length} cases x 4 impls)`
      );
    }

    console.log(
      `\nALL PASSED: ${TESTS.length}/20 problems, ${TESTS.length * 4}/80 implementations compiled & verified (${totalChecks} total case assertions).`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

main();
