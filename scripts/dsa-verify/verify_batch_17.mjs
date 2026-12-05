import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_17 } from "../../src/data/dsa/batches/batch-17";

const byId = new Map(DSA_BATCH_17.map((p) => [p.id, p]));

function parseJsonLines(stdout) {
  return stdout
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l.trim()));
}

function compileAndRunCpp(workDir, tag, solutionCode, mainBody, extraIncludes = "") {
  const filePath = path.join(workDir, `${tag}.cpp`);
  const binPath = path.join(workDir, `${tag}.out`);
  const src = `${solutionCode}

#include <algorithm>
#include <climits>
#include <iostream>
#include <queue>
#include <sstream>
#include <string>
#include <vector>
${extraIncludes}

int main() {
    using namespace std;
${mainBody}
    return 0;
}
`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync(
    "g++",
    ["-std=c++17", "-O2", "-Wall", "-Wextra", "-Werror", filePath, "-o", binPath],
    { stdio: ["ignore", "pipe", "pipe"] }
  );
  return execFileSync(binPath, [], { encoding: "utf8", timeout: 15000 });
}

function compileAndRunJava(workDir, tag, solutionCode, mainBody, javaNodeDef = "") {
  const dir = path.join(workDir, `java_${tag}`);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, "Main.java");
  const normalized = solutionCode.replace(/^import\s+java\.util\.\*;\s*/m, "");
  const src = `import java.util.*;

${javaNodeDef}

${normalized}

public class Main {
${mainBody}
}
`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("javac", [filePath], { stdio: ["ignore", "pipe", "pipe"] });
  return execFileSync("java", ["-cp", dir, "Main"], { encoding: "utf8", timeout: 15000 });
}

const JAVA_TREENODE_DATA = `
class TreeNode {
    int data;
    TreeNode left;
    TreeNode right;
    TreeNode(int val) { data = val; left = null; right = null; }
}
`;

const JAVA_LISTNODE_VAL = `
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
`;

const CPP_PRINT_HELPERS = `
    auto printVec = [](const vector<int>& v) {
        cout << "[";
        for (size_t i = 0; i < v.size(); ++i) {
            if (i) cout << ",";
            cout << v[i];
        }
        cout << "]\\n";
    };
    (void)printVec;
`;

const CPP_TREE_HELPERS_DATA = `
    const int NULL_TOK = INT_MIN;
    auto buildTree = [&](const vector<int>& vals) -> TreeNode* {
        if (vals.empty() || vals[0] == NULL_TOK) return nullptr;
        TreeNode* root = new TreeNode(vals[0]);
        queue<TreeNode*> q;
        q.push(root);
        size_t i = 1;
        while (!q.empty() && i < vals.size()) {
            TreeNode* cur = q.front();
            q.pop();
            if (i < vals.size() && vals[i] != NULL_TOK) {
                cur->left = new TreeNode(vals[i]);
                q.push(cur->left);
            }
            i++;
            if (i < vals.size() && vals[i] != NULL_TOK) {
                cur->right = new TreeNode(vals[i]);
                q.push(cur->right);
            }
            i++;
        }
        return root;
    };
    (void)buildTree;
${CPP_PRINT_HELPERS}
`;

const JAVA_PRINT_HELPERS = `
    static void printIntArray(int[] arr) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < arr.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(arr[i]);
        }
        sb.append("]");
        System.out.println(sb.toString());
    }

    static void printList(List<Integer> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(list.get(i));
        }
        sb.append("]");
        System.out.println(sb.toString());
    }
`;

const JAVA_TREE_HELPERS = `
    static TreeNode buildTree(Integer[] vals) {
        if (vals.length == 0 || vals[0] == null) return null;
        TreeNode root = new TreeNode(vals[0]);
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < vals.length) {
            TreeNode cur = q.poll();
            if (i < vals.length && vals[i] != null) {
                cur.left = new TreeNode(vals[i]);
                q.offer(cur.left);
            }
            i++;
            if (i < vals.length && vals[i] != null) {
                cur.right = new TreeNode(vals[i]);
                q.offer(cur.right);
            }
            i++;
        }
        return root;
    }
${JAVA_PRINT_HELPERS}
`;

const cppTreeLit = (arr) =>
  `{${arr.map((x) => (x === null ? "NULL_TOK" : String(x))).join(", ")}}`;
const javaTreeLit = (arr) =>
  `new Integer[]{${arr.map((x) => (x === null ? "null" : String(x))).join(", ")}}`;

function assertDeepEqual(actual, expected, ctx) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${ctx}: expected ${e}, got ${a}`);
  }
}

function isMinHeap(arr) {
  for (let i = 0; i < Math.floor(arr.length / 2); i++) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < arr.length && arr[i] > arr[l]) return false;
    if (r < arr.length && arr[i] > arr[r]) return false;
  }
  return true;
}

function isMaxHeap(arr) {
  for (let i = 0; i < Math.floor(arr.length / 2); i++) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < arr.length && arr[i] < arr[l]) return false;
    if (r < arr.length && arr[i] < arr[r]) return false;
  }
  return true;
}

function sortedCopy(arr) {
  return [...arr].sort((a, b) => a - b);
}

function testProblem(workDir, slug, expectedOutputs, runners, customAssert) {
  const prob = byId.get(slug);
  if (!prob) throw new Error(`Missing problem in DSA_BATCH_17: ${slug}`);

  for (const kind of ["bruteForce", "optimized"]) {
    const code = prob[kind].code;
    const cppOut = parseJsonLines(runners.runCpp(workDir, `${slug}_${kind}_cpp`, code.cpp));
    const javaOut = parseJsonLines(runners.runJava(workDir, `${slug}_${kind}_java`, code.java));
    if (customAssert) {
      customAssert(cppOut, `${slug} [${kind} C++]`, kind);
      customAssert(javaOut, `${slug} [${kind} Java]`, kind);
    } else {
      assertDeepEqual(cppOut, expectedOutputs, `${slug} [${kind} C++]`);
      assertDeepEqual(javaOut, expectedOutputs, `${slug} [${kind} Java]`);
    }
  }
}

function runAll() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch17-"));
  let passedProblems = 0;
  let passedChecks = 0;

  try {
    // 315. LCA in BST
    {
      const slug = "lca-in-bst";
      const cases = [
        { tree: [5, 3, 6, 2, 4, null, 7], p: 2, q: 4, ans: 3 },
        { tree: [5, 3, 6, 2, 4, null, 7], p: 2, q: 7, ans: 5 },
        { tree: [10, 5, 14, 1, 9, 11, 19], p: 1, q: 11, ans: 10 },
        { tree: [5, 3, 6, 2, 4, null, 7], p: 3, q: 4, ans: 3 }, // ancestor is LCA
        { tree: [1], p: 1, q: 1, ans: 1 }, // single node
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.ans),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_TREE_HELPERS_DATA}
               Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   TreeNode* root = buildTree(${cppTreeLit(c.tree)});
                   TreeNode* res = sol.lca(root, ${c.p}, ${c.q});
                   cout << (res ? res->data : -1) << "\\n";
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_TREE_HELPERS}
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       TreeNode root = buildTree(${javaTreeLit(c.tree)});
                       TreeNode res = sol.lca(root, ${c.p}, ${c.q});
                       System.out.println(res != null ? res.data : -1);
                   }`
                     )
                     .join("\n")}
               }`,
              JAVA_TREENODE_DATA
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #315 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 316. Construct a BST from a preorder traversal
    {
      const slug = "construct-a-bst-from-a-preorder-traversal";
      const cases = [
        [8, 5, 1, 7, 10, 12],
        [1, 3],
        [5, 3, 2, 4, 6, 7],
        [42],
        [1, 2, 3, 4, 5], // right skewed
        [5, 4, 3, 2, 1], // left skewed
      ];
      const expected = cases.map((pre) => ({
        validBst: true,
        preorder: pre,
      }));
      testProblem(
        workDir,
        slug,
        expected,
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `auto checkBst = [](auto& self, TreeNode* node, long long lo, long long hi) -> bool {
                   if (!node) return true;
                   if (node->data <= lo || node->data >= hi) return false;
                   return self(self, node->left, lo, node->data) && self(self, node->right, node->data, hi);
               };
               auto getPre = [](auto& self, TreeNode* node, vector<int>& out) -> void {
                   if (!node) return;
                   out.push_back(node->data);
                   self(self, node->left, out);
                   self(self, node->right, out);
               };
               Solution sol;
               ${cases
                 .map(
                   (pre) => `{
                   vector<int> v = {${pre.join(", ")}};
                   TreeNode* root = sol.bstFromPreorder(v);
                   bool ok = checkBst(checkBst, root, LLONG_MIN, LLONG_MAX);
                   vector<int> got;
                   getPre(getPre, root, got);
                   cout << "{\\"validBst\\":" << (ok ? "true" : "false") << ",\\"preorder\\":[";
                   for (size_t i = 0; i < got.size(); ++i) {
                       if (i) cout << ",";
                       cout << got[i];
                   }
                   cout << "]}\\n";
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `static boolean checkBst(TreeNode node, long lo, long hi) {
                   if (node == null) return true;
                   if (node.data <= lo || node.data >= hi) return false;
                   return checkBst(node.left, lo, node.data) && checkBst(node.right, node.data, hi);
               }
               static void getPre(TreeNode node, List<Integer> out) {
                   if (node == null) return;
                   out.add(node.data);
                   getPre(node.left, out);
                   getPre(node.right, out);
               }
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (pre) => `{
                       int[] v = new int[]{${pre.join(", ")}};
                       TreeNode root = sol.bstFromPreorder(v);
                       boolean ok = checkBst(root, Long.MIN_VALUE, Long.MAX_VALUE);
                       List<Integer> got = new ArrayList<>();
                       getPre(root, got);
                       StringBuilder sb = new StringBuilder("{\\"validBst\\":" + ok + ",\\"preorder\\":[");
                       for (int i = 0; i < got.size(); i++) {
                           if (i > 0) sb.append(",");
                           sb.append(got.get(i));
                       }
                       sb.append("]}");
                       System.out.println(sb.toString());
                   }`
                     )
                     .join("\n")}
               }`,
              JAVA_TREENODE_DATA
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #316 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 317. Inorder successor and predecessor in BST
    {
      const slug = "inorder-successor-and-predecessor-in-bst";
      const cases = [
        { tree: [5, 2, 10, 1, 4, 7, 12], key: 10, ans: [7, 12] },
        { tree: [5, 2, 10, 1, 4, 7, 12], key: 12, ans: [10, -1] },
        { tree: [5, 2, 10, 1, 4, 7, 12], key: 1, ans: [-1, 2] },
        { tree: [4, 1, 12, null, null, 5, 15], key: 5, ans: [4, 12] },
        { tree: [10], key: 10, ans: [-1, -1] },
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.ans),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_TREE_HELPERS_DATA}
               Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   TreeNode* root = buildTree(${cppTreeLit(c.tree)});
                   printVec(sol.succPredBST(root, ${c.key}));
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_TREE_HELPERS}
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       TreeNode root = buildTree(${javaTreeLit(c.tree)});
                       printList(sol.succPredBST(root, ${c.key}));
                   }`
                     )
                     .join("\n")}
               }`,
              JAVA_TREENODE_DATA
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #317 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 318. BST iterator
    {
      const slug = "bst-iterator";
      const expected = [
        [3, 7, true, 9, true, 15, true, 20, false],
        [3, 7, 9, true, 15, true],
        [42, false], // single node
        [1, true, 2, true, 3, true, 4, false], // right skewed
      ];
      testProblem(
        workDir,
        slug,
        expected,
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_TREE_HELPERS_DATA}
               {
                   BSTIterator it(buildTree({7, 3, 15, NULL_TOK, NULL_TOK, 9, 20}));
                   cout << "[" << it.next() << "," << it.next() << "," << (it.hasNext()?"true":"false")
                        << "," << it.next() << "," << (it.hasNext()?"true":"false")
                        << "," << it.next() << "," << (it.hasNext()?"true":"false")
                        << "," << it.next() << "," << (it.hasNext()?"true":"false") << "]\\n";
               }
               {
                   BSTIterator it(buildTree({7, 3, 15, NULL_TOK, NULL_TOK, 9, 20}));
                   cout << "[" << it.next() << "," << it.next() << "," << it.next()
                        << "," << (it.hasNext()?"true":"false") << "," << it.next()
                        << "," << (it.hasNext()?"true":"false") << "]\\n";
               }
               {
                   BSTIterator it(buildTree({42}));
                   cout << "[" << it.next() << "," << (it.hasNext()?"true":"false") << "]\\n";
               }
               {
                   BSTIterator it(buildTree({1, NULL_TOK, 2, NULL_TOK, 3, NULL_TOK, 4}));
                   cout << "[" << it.next() << "," << (it.hasNext()?"true":"false")
                        << "," << it.next() << "," << (it.hasNext()?"true":"false")
                        << "," << it.next() << "," << (it.hasNext()?"true":"false")
                        << "," << it.next() << "," << (it.hasNext()?"true":"false") << "]\\n";
               }`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_TREE_HELPERS}
               public static void main(String[] args) {
                   {
                       BSTIterator it = new BSTIterator(buildTree(new Integer[]{7, 3, 15, null, null, 9, 20}));
                       System.out.println("[" + it.next() + "," + it.next() + "," + it.hasNext()
                           + "," + it.next() + "," + it.hasNext()
                           + "," + it.next() + "," + it.hasNext()
                           + "," + it.next() + "," + it.hasNext() + "]");
                   }
                   {
                       BSTIterator it = new BSTIterator(buildTree(new Integer[]{7, 3, 15, null, null, 9, 20}));
                       System.out.println("[" + it.next() + "," + it.next() + "," + it.next()
                           + "," + it.hasNext() + "," + it.next() + "," + it.hasNext() + "]");
                   }
                   {
                       BSTIterator it = new BSTIterator(buildTree(new Integer[]{42}));
                       System.out.println("[" + it.next() + "," + it.hasNext() + "]");
                   }
                   {
                       BSTIterator it = new BSTIterator(buildTree(new Integer[]{1, null, 2, null, 3, null, 4}));
                       System.out.println("[" + it.next() + "," + it.hasNext()
                           + "," + it.next() + "," + it.hasNext()
                           + "," + it.next() + "," + it.hasNext()
                           + "," + it.next() + "," + it.hasNext() + "]");
                   }
               }`,
              JAVA_TREENODE_DATA
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #318 ${slug} (4 cases x 4 impls)`);
    }

    // 319. Two sum in BST
    {
      const slug = "two-sum-in-bst";
      const cases = [
        { tree: [5, 3, 6, 2, 4, null, 7], k: 9, ans: true },
        { tree: [5, 3, 6, 2, 4, null, 7], k: 14, ans: false },
        { tree: [5, 3, 6, 2, 4, null, 7], k: 12, ans: true }, // 5 + 7
        { tree: [6, 5, 7, 4, null, null, 10], k: 12, ans: true }, // 5 + 7
        { tree: [5], k: 10, ans: false }, // single node
        { tree: [-3, -5, 1], k: -8, ans: true }, // negative values
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.ans),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_TREE_HELPERS_DATA}
               Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   TreeNode* root = buildTree(${cppTreeLit(c.tree)});
                   cout << (sol.twoSumBST(root, ${c.k}) ? "true" : "false") << "\\n";
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_TREE_HELPERS}
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       TreeNode root = buildTree(${javaTreeLit(c.tree)});
                       System.out.println(sol.twoSumBST(root, ${c.k}));
                   }`
                     )
                     .join("\n")}
               }`,
              JAVA_TREENODE_DATA
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #319 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 320. Correct BST with two nodes swapped
    {
      const slug = "correct-bst-with-two-nodes-swapped";
      const cases = [
        { input: [1, 3, null, null, 2], expectedInorder: [1, 2, 3] },
        { input: [3, 1, 4, null, null, 2], expectedInorder: [1, 2, 3, 4] },
        { input: [5, 6, 7, 2, null, null, 10], expectedInorder: [2, 5, 6, 7, 10] },
        { input: [4, 2, 6, 1, 5, 3, 7], expectedInorder: [1, 2, 3, 4, 5, 6, 7] },
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.expectedInorder),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_TREE_HELPERS_DATA}
               auto getInorder = [](auto& self, TreeNode* node, vector<int>& out) -> void {
                   if (!node) return;
                   self(self, node->left, out);
                   out.push_back(node->data);
                   self(self, node->right, out);
               };
               Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   TreeNode* root = buildTree(${cppTreeLit(c.input)});
                   sol.recoverTree(root);
                   vector<int> got;
                   getInorder(getInorder, root, got);
                   printVec(got);
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_TREE_HELPERS}
               static void getInorder(TreeNode node, List<Integer> out) {
                   if (node == null) return;
                   getInorder(node.left, out);
                   out.add(node.data);
                   getInorder(node.right, out);
               }
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       TreeNode root = buildTree(${javaTreeLit(c.input)});
                       sol.recoverTree(root);
                       List<Integer> got = new ArrayList<>();
                       getInorder(root, got);
                       printList(got);
                   }`
                     )
                     .join("\n")}
               }`,
              JAVA_TREENODE_DATA
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #320 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 321. Largest BST in Binary Tree
    {
      const slug = "largest-bst-in-binary-tree";
      const cases = [
        { tree: [2, 1, 3], ans: 3 },
        { tree: [10, null, 20, null, 30, null, 40, null, 50], ans: 5 },
        { tree: [1, 2, 3, 4, null, 5, 6], ans: 1 },
        { tree: [10, 5, 15, 1, 8, null, 7], ans: 3 }, // left subtree [5, 1, 8]
        { tree: [2, 2, 2], ans: 1 }, // duplicates not strict BST
        { tree: [], ans: 0 },
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.ans),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_TREE_HELPERS_DATA}
               Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   TreeNode* root = buildTree(${cppTreeLit(c.tree)});
                   cout << sol.largestBST(root) << "\\n";
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_TREE_HELPERS}
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       TreeNode root = buildTree(${javaTreeLit(c.tree)});
                       System.out.println(sol.largestBST(root));
                   }`
                     )
                     .join("\n")}
               }`,
              JAVA_TREENODE_DATA
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #321 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 322. Heapify Algorithm
    {
      const slug = "heapify-algorithm";
      const cases = [
        { nums: [1, 4, 5, 5, 7, 6], ind: 5, val: 2, exact: [1, 4, 2, 5, 7, 5] },
        { nums: [2, 4, 3, 6, 5, 7, 8, 7], ind: 0, val: 7, exact: [3, 4, 7, 6, 5, 7, 8, 7] },
        { nums: [2, 6, 3, 8, 9, 4], ind: 3, val: 1, exact: [1, 2, 3, 6, 9, 4] },
        { nums: [10], ind: 0, val: -5, exact: [-5] },
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.exact),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_PRINT_HELPERS}
               Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   vector<int> v = {${c.nums.join(", ")}};
                   sol.heapify(v, ${c.ind}, ${c.val});
                   printVec(v);
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_PRINT_HELPERS}
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       int[] v = new int[]{${c.nums.join(", ")}};
                       sol.heapify(v, ${c.ind}, ${c.val});
                       printIntArray(v);
                   }`
                     )
                     .join("\n")}
               }`
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #322 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 323. Build heap from a given Array
    {
      const slug = "build-heap-from-a-given-array";
      const cases = [
        [6, 5, 2, 7, 1, 7],
        [2, 3, 4, 1, 7, 3, 9, 4, 6],
        [5, 4, 3, 2, 1],
        [-3, 10, -8, 0, -8, 4],
        [42],
      ];
      testProblem(
        workDir,
        slug,
        null,
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_PRINT_HELPERS}
               Solution sol;
               ${cases
                 .map(
                   (arr) => `{
                   vector<int> v = {${arr.join(", ")}};
                   sol.buildMinHeap(v);
                   printVec(v);
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_PRINT_HELPERS}
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (arr) => `{
                       int[] v = new int[]{${arr.join(", ")}};
                       sol.buildMinHeap(v);
                       printIntArray(v);
                   }`
                     )
                     .join("\n")}
               }`
            ),
        },
        (outputs, ctx) => {
          if (outputs.length !== cases.length) {
            throw new Error(`${ctx}: expected ${cases.length} outputs, got ${outputs.length}`);
          }
          outputs.forEach((out, idx) => {
            if (!isMinHeap(out)) {
              throw new Error(`${ctx} case ${idx}: not a valid min-heap: ${JSON.stringify(out)}`);
            }
            assertDeepEqual(sortedCopy(out), sortedCopy(cases[idx]), `${ctx} case ${idx} multiset`);
          });
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #323 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 324. Implement Min Heap
    {
      const slug = "implement-min-heap";
      const expected = [
        [1, 3, false, 10],
        [4, 2, false, 2],
        [true, 0, -5, -2, true], // empty & negative keys + re-initialize
      ];
      testProblem(
        workDir,
        slug,
        expected,
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `Solution sol;
               // Case 1
               sol.initializeHeap();
               sol.insert(4); sol.insert(1); sol.insert(10);
               int a1 = sol.getMin();
               int a2 = sol.heapSize();
               bool a3 = sol.isEmpty();
               sol.extractMin();
               sol.changeKey(0, 16);
               int a4 = sol.getMin();
               cout << "[" << a1 << "," << a2 << "," << (a3?"true":"false") << "," << a4 << "]\\n";
               // Case 2
               sol.initializeHeap();
               sol.insert(4); sol.insert(1); sol.extractMin();
               int b1 = sol.getMin();
               sol.insert(1);
               int b2 = sol.heapSize();
               bool b3 = sol.isEmpty();
               sol.extractMin();
               sol.changeKey(0, 2);
               int b4 = sol.getMin();
               cout << "[" << b1 << "," << b2 << "," << (b3?"true":"false") << "," << b4 << "]\\n";
               // Case 3
               sol.initializeHeap();
               bool c1 = sol.isEmpty();
               int c2 = sol.heapSize();
               sol.insert(-5); sol.insert(-2);
               int c3 = sol.getMin();
               sol.extractMin();
               int c4 = sol.getMin();
               sol.extractMin();
               bool c5 = sol.isEmpty();
               cout << "[" << (c1?"true":"false") << "," << c2 << "," << c3 << "," << c4 << "," << (c5?"true":"false") << "]\\n";`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `public static void main(String[] args) {
                   Solution sol = new Solution();
                   sol.initializeHeap();
                   sol.insert(4); sol.insert(1); sol.insert(10);
                   int a1 = sol.getMin();
                   int a2 = sol.heapSize();
                   boolean a3 = sol.isEmpty();
                   sol.extractMin();
                   sol.changeKey(0, 16);
                   int a4 = sol.getMin();
                   System.out.println("[" + a1 + "," + a2 + "," + a3 + "," + a4 + "]");

                   sol.initializeHeap();
                   sol.insert(4); sol.insert(1); sol.extractMin();
                   int b1 = sol.getMin();
                   sol.insert(1);
                   int b2 = sol.heapSize();
                   boolean b3 = sol.isEmpty();
                   sol.extractMin();
                   sol.changeKey(0, 2);
                   int b4 = sol.getMin();
                   System.out.println("[" + b1 + "," + b2 + "," + b3 + "," + b4 + "]");

                   sol.initializeHeap();
                   boolean c1 = sol.isEmpty();
                   int c2 = sol.heapSize();
                   sol.insert(-5); sol.insert(-2);
                   int c3 = sol.getMin();
                   sol.extractMin();
                   int c4 = sol.getMin();
                   sol.extractMin();
                   boolean c5 = sol.isEmpty();
                   System.out.println("[" + c1 + "," + c2 + "," + c3 + "," + c4 + "," + c5 + "]");
               }`
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #324 ${slug} (3 cases x 4 impls)`);
    }

    // 325. Implement Max Heap
    {
      const slug = "implement-max-heap";
      const expected = [
        [10, 3, false, 16],
        [1, 2, false, 2],
        [true, 10, 5, 5, true], // includes equal-children extractMax test
      ];
      testProblem(
        workDir,
        slug,
        expected,
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `Solution sol;
               // Case 1
               sol.initializeHeap();
               sol.insert(4); sol.insert(1); sol.insert(10);
               int a1 = sol.getMax();
               int a2 = sol.heapSize();
               bool a3 = sol.isEmpty();
               sol.extractMax();
               sol.changeKey(0, 16);
               int a4 = sol.getMax();
               cout << "[" << a1 << "," << a2 << "," << (a3?"true":"false") << "," << a4 << "]\\n";
               // Case 2
               sol.initializeHeap();
               sol.insert(4); sol.insert(1); sol.extractMax();
               int b1 = sol.getMax();
               sol.insert(4);
               int b2 = sol.heapSize();
               bool b3 = sol.isEmpty();
               sol.extractMax();
               sol.changeKey(0, 2);
               int b4 = sol.getMax();
               cout << "[" << b1 << "," << b2 << "," << (b3?"true":"false") << "," << b4 << "]\\n";
               // Case 3: equal left & right children
               sol.initializeHeap();
               bool c1 = sol.isEmpty();
               sol.insert(10); sol.insert(5); sol.insert(5); sol.insert(1);
               int c2 = sol.getMax();
               sol.extractMax();
               int c3 = sol.getMax();
               sol.extractMax();
               int c4 = sol.getMax();
               sol.extractMax(); sol.extractMax();
               bool c5 = sol.isEmpty();
               cout << "[" << (c1?"true":"false") << "," << c2 << "," << c3 << "," << c4 << "," << (c5?"true":"false") << "]\\n";`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `public static void main(String[] args) {
                   Solution sol = new Solution();
                   sol.initializeHeap();
                   sol.insert(4); sol.insert(1); sol.insert(10);
                   int a1 = sol.getMax();
                   int a2 = sol.heapSize();
                   boolean a3 = sol.isEmpty();
                   sol.extractMax();
                   sol.changeKey(0, 16);
                   int a4 = sol.getMax();
                   System.out.println("[" + a1 + "," + a2 + "," + a3 + "," + a4 + "]");

                   sol.initializeHeap();
                   sol.insert(4); sol.insert(1); sol.extractMax();
                   int b1 = sol.getMax();
                   sol.insert(4);
                   int b2 = sol.heapSize();
                   boolean b3 = sol.isEmpty();
                   sol.extractMax();
                   sol.changeKey(0, 2);
                   int b4 = sol.getMax();
                   System.out.println("[" + b1 + "," + b2 + "," + b3 + "," + b4 + "]");

                   sol.initializeHeap();
                   boolean c1 = sol.isEmpty();
                   sol.insert(10); sol.insert(5); sol.insert(5); sol.insert(1);
                   int c2 = sol.getMax();
                   sol.extractMax();
                   int c3 = sol.getMax();
                   sol.extractMax();
                   int c4 = sol.getMax();
                   sol.extractMax(); sol.extractMax();
                   boolean c5 = sol.isEmpty();
                   System.out.println("[" + c1 + "," + c2 + "," + c3 + "," + c4 + "," + c5 + "]");
               }`
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #325 ${slug} (3 cases x 4 impls)`);
    }

    // 326. Check if an array represents a min heap
    {
      const slug = "check-if-an-array-represents-a-min-heap-";
      const cases = [
        { nums: [10, 20, 30, 21, 23], ans: true },
        { nums: [10, 20, 30, 25, 15], ans: false },
        { nums: [1, 2, 1, 3], ans: true },
        { nums: [1, 1, 1, 1], ans: true },
        { nums: [5], ans: true },
        { nums: [1, 3, 2, 4, 5, 0], ans: false },
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.ans),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   vector<int> v = {${c.nums.join(", ")}};
                   cout << (sol.isHeap(v) ? "true" : "false") << "\\n";
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       int[] v = new int[]{${c.nums.join(", ")}};
                       System.out.println(sol.isHeap(v));
                   }`
                     )
                     .join("\n")}
               }`
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #326 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 327. Convert Min Heap to Max Heap
    {
      const slug = "convert-min-heap-to-max-heap";
      const cases = [
        [10, 20, 30, 21, 23],
        [-5, -4, -3, -2, -1],
        [2, 6, 3, 100, 120, 4, 5],
        [42],
        [1, 1, 1, 2],
      ];
      testProblem(
        workDir,
        slug,
        null,
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_PRINT_HELPERS}
               Solution sol;
               ${cases
                 .map(
                   (arr) => `{
                   vector<int> v = {${arr.join(", ")}};
                   printVec(sol.minToMaxHeap(v));
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_PRINT_HELPERS}
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (arr) => `{
                       int[] v = new int[]{${arr.join(", ")}};
                       printIntArray(sol.minToMaxHeap(v));
                   }`
                     )
                     .join("\n")}
               }`
            ),
        },
        (outputs, ctx) => {
          if (outputs.length !== cases.length) {
            throw new Error(`${ctx}: expected ${cases.length} outputs, got ${outputs.length}`);
          }
          outputs.forEach((out, idx) => {
            if (!isMaxHeap(out)) {
              throw new Error(`${ctx} case ${idx}: not a valid max-heap: ${JSON.stringify(out)}`);
            }
            assertDeepEqual(sortedCopy(out), sortedCopy(cases[idx]), `${ctx} case ${idx} multiset`);
          });
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #327 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 328. Heap Sort
    {
      const slug = "heap-sort";
      const cases = [
        [7, 4, 1, 5, 3],
        [5, 4, 4, 1, 1],
        [6, 2, 3, 1, 5],
        [-5, 0, -10, 3, -5],
        [9],
      ];
      testProblem(
        workDir,
        slug,
        cases.map((arr) => sortedCopy(arr)),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_PRINT_HELPERS}
               Solution sol;
               ${cases
                 .map(
                   (arr) => `{
                   vector<int> v = {${arr.join(", ")}};
                   sol.heapSort(v);
                   printVec(v);
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_PRINT_HELPERS}
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (arr) => `{
                       int[] v = new int[]{${arr.join(", ")}};
                       sol.heapSort(v);
                       printIntArray(v);
                   }`
                     )
                     .join("\n")}
               }`
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #328 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 329. K-th Largest element in an array
    {
      const slug = "k-th-largest-element-in-an-array";
      const cases = [
        { nums: [1, 2, 3, 4, 5], k: 2, ans: 4 },
        { nums: [-5, 4, 1, 2, -3], k: 5, ans: -5 },
        { nums: [11, 9, 8, 7, 3, 1], k: 4, ans: 7 },
        { nums: [3, 2, 3, 1, 2, 4, 5, 5, 6], k: 4, ans: 4 }, // duplicates
        { nums: [99], k: 1, ans: 99 },
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.ans),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   vector<int> v = {${c.nums.join(", ")}};
                   cout << sol.kthLargestElement(v, ${c.k}) << "\\n";
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       int[] v = new int[]{${c.nums.join(", ")}};
                       System.out.println(sol.kthLargestElement(v, ${c.k}));
                   }`
                     )
                     .join("\n")}
               }`
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #329 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 330. Kth largest element in a stream of running integers
    {
      const slug = "kth-largest-element-in-a-stream-of-running-integers";
      const cases = [
        { k: 3, init: [1, 2, 3, 4], adds: [5, 2, 7], ans: [3, 3, 4] },
        { k: 2, init: [5, 5, 5, 5], adds: [2, 6, 60], ans: [5, 5, 6] },
        { k: 4, init: [5, 1, 2, 7], adds: [8, 2, 6], ans: [2, 2, 5] },
        { k: 1, init: [], adds: [-3, -5, 0, -1], ans: [-3, -3, 0, 0] }, // k-1 == 0 initial
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.ans),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_PRINT_HELPERS}
               ${cases
                 .map(
                   (c) => `{
                   vector<int> init = {${c.init.join(", ")}};
                   KthLargest obj(${c.k}, init);
                   vector<int> out;
                   for (int x : vector<int>{${c.adds.join(", ")}}) out.push_back(obj.add(x));
                   printVec(out);
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_PRINT_HELPERS}
               public static void main(String[] args) {
                   ${cases
                     .map(
                       (c) => `{
                       KthLargest obj = new KthLargest(${c.k}, new int[]{${c.init.join(", ")}});
                       List<Integer> out = new ArrayList<>();
                       for (int x : new int[]{${c.adds.join(", ")}}) out.add(obj.add(x));
                       printList(out);
                   }`
                     )
                     .join("\n")}
               }`
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #330 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 331. Sort a K-Sorted Array
    {
      const slug = "sort-a-k-sorted-array";
      const cases = [
        { arr: [3, 1, 2, 5, 4, 7, 6], k: 2 },
        { arr: [4, 2, 3, 1, 6, 5], k: 3 },
        { arr: [10, 20, 30, 25, 35, 40], k: 1 },
        { arr: [1, 2, 3, 4], k: 0 }, // k = 0
        { arr: [3, 2, 1], k: 2 }, // k = n - 1
        { arr: [42], k: 0 },
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => sortedCopy(c.arr)),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_PRINT_HELPERS}
               Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   vector<int> v = {${c.arr.join(", ")}};
                   printVec(sol.sortKSortedArray(v, ${c.k}));
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_PRINT_HELPERS}
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       int[] v = new int[]{${c.arr.join(", ")}};
                       printIntArray(sol.sortKSortedArray(v, ${c.k}));
                   }`
                     )
                     .join("\n")}
               }`
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #331 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 332. Merge K sorted Lists
    {
      const slug = "merge-k-sorted-lists";
      const cases = [
        [[1, 2, 3, 4], [-4, -3], [-5, -3, 1, 2, 3, 4]],
        [[-5, -4, -1], [10, 11, 12]],
        [[10, 12], [10, 12], [10, 10, 12]],
        [[], [1, 5], []], // empty lists mixed in
      ];
      testProblem(
        workDir,
        slug,
        cases.map((lists) => sortedCopy(lists.flat())),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_PRINT_HELPERS}
               auto buildList = [](const vector<int>& vals) -> ListNode* {
                   ListNode dummy(0);
                   ListNode* tail = &dummy;
                   for (int x : vals) {
                       tail->next = new ListNode(x);
                       tail = tail->next;
                   }
                   return dummy.next;
               };
               auto listToVec = [](ListNode* h) -> vector<int> {
                   vector<int> out;
                   while (h) { out.push_back(h->val); h = h->next; }
                   return out;
               };
               Solution sol;
               ${cases
                 .map(
                   (lists) => `{
                   vector<ListNode*> heads;
                   ${lists.map((l) => `heads.push_back(buildList({${l.join(", ")}}));`).join("\n")}
                   printVec(listToVec(sol.mergeKSortedLists(heads)));
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_PRINT_HELPERS}
               static ListNode buildList(int[] vals) {
                   ListNode dummy = new ListNode(0);
                   ListNode tail = dummy;
                   for (int x : vals) {
                       tail.next = new ListNode(x);
                       tail = tail.next;
                   }
                   return dummy.next;
               }
               static List<Integer> listToVec(ListNode h) {
                   List<Integer> out = new ArrayList<>();
                   while (h != null) { out.add(h.val); h = h.next; }
                   return out;
               }
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (lists) => `{
                       List<ListNode> heads = new ArrayList<>();
                       ${lists.map((l) => `heads.add(buildList(new int[]{${l.join(", ")}}));`).join("\n")}
                       printList(listToVec(sol.mergeKSortedLists(heads)));
                   }`
                     )
                     .join("\n")}
               }`,
              JAVA_LISTNODE_VAL
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #332 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 333. Replace Elements by Their Rank
    {
      const slug = "replace-elements-by-their-rank";
      const cases = [
        { arr: [20, 15, 26, 2, 98, 6], ans: [4, 3, 5, 1, 6, 2] },
        { arr: [1, 5, 8, 15, 8, 25, 9], ans: [1, 2, 3, 5, 3, 6, 4] },
        { arr: [100, 100, 100], ans: [1, 1, 1] },
        { arr: [-1000000000, 0, 1000000000, -1000000000], ans: [1, 2, 3, 1] },
        { arr: [7], ans: [1] },
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.ans),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `${CPP_PRINT_HELPERS}
               Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   vector<int> v = {${c.arr.join(", ")}};
                   printVec(sol.replaceWithRank(v));
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `${JAVA_PRINT_HELPERS}
               public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       List<Integer> v = Arrays.asList(${c.arr.join(", ")});
                       printList(sol.replaceWithRank(v));
                   }`
                     )
                     .join("\n")}
               }`
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #333 ${slug} (${cases.length} cases x 4 impls)`);
    }

    // 334. Task Scheduler
    {
      const slug = "task-scheduler";
      const cases = [
        { tasks: ["A", "A", "A", "B", "B", "B"], n: 2, ans: 8 },
        { tasks: ["A", "C", "A", "B", "D", "B"], n: 1, ans: 6 },
        { tasks: ["A", "A", "A", "A", "B", "C", "D", "E", "F", "G"], n: 2, ans: 10 },
        { tasks: ["A", "A", "A", "B", "B", "B"], n: 3, ans: 10 },
        { tasks: ["A", "A", "A", "B", "B", "B"], n: 0, ans: 6 },
        { tasks: ["Z"], n: 10, ans: 1 },
      ];
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.ans),
        {
          runCpp: (dir, tag, code) =>
            compileAndRunCpp(
              dir,
              tag,
              code,
              `Solution sol;
               ${cases
                 .map(
                   (c) => `{
                   vector<char> t = {${c.tasks.map((ch) => `'${ch}'`).join(", ")}};
                   cout << sol.leastInterval(t, ${c.n}) << "\\n";
               }`
                 )
                 .join("\n")}`
            ),
          runJava: (dir, tag, code) =>
            compileAndRunJava(
              dir,
              tag,
              code,
              `public static void main(String[] args) {
                   Solution sol = new Solution();
                   ${cases
                     .map(
                       (c) => `{
                       char[] t = new char[]{${c.tasks.map((ch) => `'${ch}'`).join(", ")}};
                       System.out.println(sol.leastInterval(t, ${c.n}));
                   }`
                     )
                     .join("\n")}
               }`
            ),
        }
      );
      passedProblems++;
      passedChecks += 4;
      console.log(`PASS #334 ${slug} (${cases.length} cases x 4 impls)`);
    }

    console.log(
      `\nALL BATCH 17 VERIFICATION PASSED: ${passedProblems}/20 problems (${passedChecks}/80 compiled+executed implementations)`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

runAll();
