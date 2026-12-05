import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_15 } from "../../src/data/dsa/batches/batch-15";

const byId = new Map(DSA_BATCH_15.map((p) => [p.id, p]));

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
  execFileSync("g++", ["-std=c++17", "-O2", "-Wall", "-Wextra", "-Werror", filePath, "-o", binPath], {
    stdio: ["ignore", "pipe", "pipe"],
  });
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

const JAVA_TREENODE_VAL = `
class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int x) { val = x; left = null; right = null; }
}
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
    auto printVec = [](const vector<int>& v) {
        cout << "[";
        for (size_t i = 0; i < v.size(); ++i) {
            if (i) cout << ",";
            cout << v[i];
        }
        cout << "]\\n";
    };
    auto printVec2D = [](const vector<vector<int>>& vv) {
        cout << "[";
        for (size_t i = 0; i < vv.size(); ++i) {
            if (i) cout << ",";
            cout << "[";
            for (size_t j = 0; j < vv[i].size(); ++j) {
                if (j) cout << ",";
                cout << vv[i][j];
            }
            cout << "]";
        }
        cout << "]\\n";
    };
    (void)printVec;
    (void)printVec2D;
`;

const CPP_TREE_HELPERS_VAL = CPP_TREE_HELPERS_DATA;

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

    static void printList(List<Integer> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(list.get(i));
        }
        sb.append("]");
        System.out.println(sb.toString());
    }

    static void printList2D(List<List<Integer>> lists) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < lists.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append("[");
            List<Integer> row = lists.get(i);
            for (int j = 0; j < row.size(); j++) {
                if (j > 0) sb.append(",");
                sb.append(row.get(j));
            }
            sb.append("]");
        }
        sb.append("]");
        System.out.println(sb.toString());
    }
`;

const cppTreeLit = (arr) =>
  `{${arr.map((x) => (x === null ? "NULL_TOK" : String(x))).join(", ")}}`;
const javaTreeLit = (arr) =>
  `new Integer[]{${arr.map((x) => (x === null ? "null" : String(x))).join(", ")}}`;

const cppVecLit = (arr) => `{${arr.join(", ")}}`;
const javaVecLit = (arr) => `new int[]{${arr.join(", ")}}`;

function assertDeepEqual(actual, expected, ctx) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${ctx}: expected ${e}, got ${a}`);
  }
}

function testProblem(workDir, slug, expectedOutputs, runners) {
  const prob = byId.get(slug);
  if (!prob) throw new Error(`Missing problem in DSA_BATCH_15: ${slug}`);

  for (const kind of ["bruteForce", "optimized"]) {
    const code = prob[kind].code;
    const cppOut = parseJsonLines(runners.runCpp(workDir, `${slug}_${kind}_cpp`, code.cpp));
    assertDeepEqual(cppOut, expectedOutputs, `${slug} [${kind} C++]`);

    const javaOut = parseJsonLines(runners.runJava(workDir, `${slug}_${kind}_java`, code.java));
    assertDeepEqual(javaOut, expectedOutputs, `${slug} [${kind} Java]`);
  }
}

function runAll() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch15-"));
  let passedProblems = 0;
  let passedChecks = 0;

  try {
    // 275. LFU Cache
    {
      const slug = "lfu-cache";
      const expected = [
        [1, -1, 3, -1, 3, 4],
        [10, -1, 20],
        [-1, -1],
        [15, -1, 30],
        [1, -1, 3],
      ];
      const cppMain = `
        auto printVec = [](const vector<int>& v) {
            cout << "[";
            for (size_t i = 0; i < v.size(); ++i) {
                if (i) cout << ",";
                cout << v[i];
            }
            cout << "]\\n";
        };
        {
            LFUCache c(2);
            c.put(1, 1); c.put(2, 2);
            vector<int> out;
            out.push_back(c.get(1));
            c.put(3, 3);
            out.push_back(c.get(2));
            out.push_back(c.get(3));
            c.put(4, 4);
            out.push_back(c.get(1));
            out.push_back(c.get(3));
            out.push_back(c.get(4));
            printVec(out);
        }
        {
            LFUCache c(1);
            c.put(1, 10);
            vector<int> out;
            out.push_back(c.get(1));
            c.put(2, 20);
            out.push_back(c.get(1));
            out.push_back(c.get(2));
            printVec(out);
        }
        {
            LFUCache c(0);
            c.put(1, 100);
            vector<int> out;
            out.push_back(c.get(1));
            c.put(2, 200);
            out.push_back(c.get(2));
            printVec(out);
        }
        {
            LFUCache c(2);
            c.put(1, 10); c.put(2, 20); c.put(1, 15); c.put(3, 30);
            printVec({c.get(1), c.get(2), c.get(3)});
        }
        {
            LFUCache c(2);
            c.put(1, 1); c.put(2, 2);
            c.get(2); c.get(1);
            c.put(3, 3);
            printVec({c.get(1), c.get(2), c.get(3)});
        }
      `;
      const javaMain = `
        static void printArr(int[] v) {
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < v.length; i++) {
                if (i > 0) sb.append(",");
                sb.append(v[i]);
            }
            sb.append("]");
            System.out.println(sb.toString());
        }
        public static void main(String[] args) {
            {
                LFUCache c = new LFUCache(2);
                c.put(1, 1); c.put(2, 2);
                int r1 = c.get(1);
                c.put(3, 3);
                int r2 = c.get(2);
                int r3 = c.get(3);
                c.put(4, 4);
                printArr(new int[]{r1, r2, r3, c.get(1), c.get(3), c.get(4)});
            }
            {
                LFUCache c = new LFUCache(1);
                c.put(1, 10);
                int r1 = c.get(1);
                c.put(2, 20);
                printArr(new int[]{r1, c.get(1), c.get(2)});
            }
            {
                LFUCache c = new LFUCache(0);
                c.put(1, 100);
                int r1 = c.get(1);
                c.put(2, 200);
                printArr(new int[]{r1, c.get(2)});
            }
            {
                LFUCache c = new LFUCache(2);
                c.put(1, 10); c.put(2, 20); c.put(1, 15); c.put(3, 30);
                printArr(new int[]{c.get(1), c.get(2), c.get(3)});
            }
            {
                LFUCache c = new LFUCache(2);
                c.put(1, 1); c.put(2, 2);
                c.get(2); c.get(1);
                c.put(3, 3);
                printArr(new int[]{c.get(1), c.get(2), c.get(3)});
            }
        }
      `;
      testProblem(workDir, slug, expected, {
        runCpp: (wd, tag, code) => compileAndRunCpp(wd, tag, code, cppMain),
        runJava: (wd, tag, code) => compileAndRunJava(wd, tag, code, javaMain),
      });
      passedProblems++;
      passedChecks += expected.length * 4;
    }

    // 276. Number of Greater Elements to the Right
    {
      const slug = "number-of-greater-elements-to-the-right";
      const cases = [
        { arr: [3, 4, 2, 7, 5, 8, 10, 6], idx: [0, 5], exp: [6, 1] },
        { arr: [1, 2, 3, 4, 1], idx: [0, 3], exp: [3, 0] },
        { arr: [5, 5, 5, 5], idx: [0, 2], exp: [0, 0] },
        { arr: [10, 3, 6, 1, 8, 2], idx: [1, 2, 4, 5, 1], exp: [2, 1, 0, 0, 2] },
        { arr: [42], idx: [0], exp: [0] },
      ];
      const cppMain = `
        auto printVec = [](const vector<int>& v) {
            cout << "[";
            for (size_t i = 0; i < v.size(); ++i) {
                if (i) cout << ",";
                cout << v[i];
            }
            cout << "]\\n";
        };
        Solution sol;
        ${cases
          .map(
            (c) => `{
            vector<int> a = ${cppVecLit(c.arr)};
            vector<int> q = ${cppVecLit(c.idx)};
            printVec(sol.count_NGE(a, q));
        }`
          )
          .join("\n")}
      `;
      const javaMain = `
        ${JAVA_TREE_HELPERS}
        public static void main(String[] args) {
            Solution sol = new Solution();
            ${cases
              .map(
                (c) =>
                  `printList(sol.count_NGE(${javaVecLit(c.arr)}, ${javaVecLit(c.idx)}));`
              )
              .join("\n")}
        }
      `;
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.exp),
        {
          runCpp: (wd, tag, code) => compileAndRunCpp(wd, tag, code, cppMain),
          runJava: (wd, tag, code) => compileAndRunJava(wd, tag, code, javaMain, JAVA_TREENODE_DATA),
        }
      );
      passedProblems++;
      passedChecks += cases.length * 4;
    }

    // Helper for single-tree problems returning List<Integer>
    const runSingleTree1D = (slug, method, cases) => {
      const cppMain = `
        ${CPP_TREE_HELPERS_DATA}
        Solution sol;
        ${cases
          .map(
            (c) => `{
            TreeNode* r = buildTree(${cppTreeLit(c.tree)});
            printVec(sol.${method}(r));
        }`
          )
          .join("\n")}
      `;
      const javaMain = `
        ${JAVA_TREE_HELPERS}
        public static void main(String[] args) {
            Solution sol = new Solution();
            ${cases
              .map((c) => `printList(sol.${method}(buildTree(${javaTreeLit(c.tree)})));`)
              .join("\n")}
        }
      `;
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.exp),
        {
          runCpp: (wd, tag, code) => compileAndRunCpp(wd, tag, code, cppMain),
          runJava: (wd, tag, code) => compileAndRunJava(wd, tag, code, javaMain, JAVA_TREENODE_DATA),
        }
      );
      passedProblems++;
      passedChecks += cases.length * 4;
    };

    // Helper for single-tree problems returning List<List<Integer>>
    const runSingleTree2D = (slug, method, cases) => {
      const cppMain = `
        ${CPP_TREE_HELPERS_DATA}
        Solution sol;
        ${cases
          .map(
            (c) => `{
            TreeNode* r = buildTree(${cppTreeLit(c.tree)});
            printVec2D(sol.${method}(r));
        }`
          )
          .join("\n")}
      `;
      const javaMain = `
        ${JAVA_TREE_HELPERS}
        public static void main(String[] args) {
            Solution sol = new Solution();
            ${cases
              .map((c) => `printList2D(sol.${method}(buildTree(${javaTreeLit(c.tree)})));`)
              .join("\n")}
        }
      `;
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.exp),
        {
          runCpp: (wd, tag, code) => compileAndRunCpp(wd, tag, code, cppMain),
          runJava: (wd, tag, code) => compileAndRunJava(wd, tag, code, javaMain, JAVA_TREENODE_DATA),
        }
      );
      passedProblems++;
      passedChecks += cases.length * 4;
    };

    // Helper for single-tree scalar (int or bool) problems
    const runSingleTreeScalar = (slug, method, cases, useValField = false) => {
      const cppHelpers = useValField ? CPP_TREE_HELPERS_VAL : CPP_TREE_HELPERS_DATA;
      const javaNodeDef = useValField ? JAVA_TREENODE_VAL : JAVA_TREENODE_DATA;
      const cppMain = `
        ${cppHelpers}
        Solution sol;
        ${cases
          .map(
            (c) => `{
            TreeNode* r = buildTree(${cppTreeLit(c.tree)});
            cout << boolalpha << sol.${method}(r) << "\\n";
        }`
          )
          .join("\n")}
      `;
      const javaMain = `
        ${JAVA_TREE_HELPERS}
        public static void main(String[] args) {
            Solution sol = new Solution();
            ${cases
              .map(
                (c) =>
                  `System.out.println(sol.${method}(buildTree(${javaTreeLit(c.tree)})));`
              )
              .join("\n")}
        }
      `;
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.exp),
        {
          runCpp: (wd, tag, code) => compileAndRunCpp(wd, tag, code, cppMain),
          runJava: (wd, tag, code) => compileAndRunJava(wd, tag, code, javaMain, javaNodeDef),
        }
      );
      passedProblems++;
      passedChecks += cases.length * 4;
    };

    // 277. Inorder Traversal
    runSingleTree1D("inorder-traversal", "inorder", [
      { tree: [1, 4, null, 4, 2], exp: [4, 4, 2, 1] },
      { tree: [1, null, 2, 3], exp: [1, 3, 2] },
      { tree: [5, 1, 2, 8, null, 4, 5, null, 6], exp: [8, 6, 1, 5, 4, 2, 5] },
      { tree: [10], exp: [10] },
      { tree: [], exp: [] },
    ]);

    // 278. Preorder Traversal
    runSingleTree1D("preorder-traversal", "preorder", [
      { tree: [1, 4, null, 4, 2], exp: [1, 4, 4, 2] },
      { tree: [1], exp: [1] },
      { tree: [5, 1, 2, 8, null, 4, 5, null, 6], exp: [5, 1, 8, 6, 2, 4, 5] },
      { tree: [], exp: [] },
    ]);

    // 279. Postorder Traversal
    runSingleTree1D("postorder-traversal", "postorder", [
      { tree: [1, 4, null, 4, 2], exp: [4, 2, 4, 1] },
      { tree: [1, null, 2, 3], exp: [3, 2, 1] },
      { tree: [5, 1, 2, 8, null, 4, 5, null, 6], exp: [6, 8, 1, 4, 5, 2, 5] },
      { tree: [7], exp: [7] },
      { tree: [], exp: [] },
    ]);

    // 280. Level Order Traversal
    runSingleTree2D("level-order-traversal", "levelOrder", [
      { tree: [3, 9, 20, null, null, 15, 7], exp: [[3], [9, 20], [15, 7]] },
      { tree: [1, 4, null, 4, 2], exp: [[1], [4], [4, 2]] },
      { tree: [], exp: [] },
      { tree: [42], exp: [[42]] },
    ]);

    // 281. Pre, Post, Inorder in one traversal -> [inorder, preorder, postorder]
    runSingleTree2D("pre,-post,-inorder-in-one-traversal", "treeTraversal", [
      {
        tree: [1, 3, 4, 5, 2, 7, 6],
        exp: [
          [5, 3, 2, 1, 7, 4, 6],
          [1, 3, 5, 2, 4, 7, 6],
          [5, 2, 3, 7, 6, 4, 1],
        ],
      },
      {
        tree: [1, 2, 3, null, null, null, 6],
        exp: [
          [2, 1, 3, 6],
          [1, 2, 3, 6],
          [2, 6, 3, 1],
        ],
      },
      { tree: [9], exp: [[9], [9], [9]] },
      { tree: [], exp: [[], [], []] },
    ]);

    // 282. Maximum Depth in BT
    runSingleTreeScalar("maximum-depth-in-bt", "maxDepth", [
      { tree: [1, 2, 3, null, null, null, 6], exp: 3 },
      { tree: [3, 9, 20, null, null, 15, 7], exp: 3 },
      { tree: [5, 1, 2, 8, null, null, 5, null, 4, null, null, 7], exp: 5 },
      { tree: [1], exp: 1 },
      { tree: [], exp: 0 },
    ]);

    // 283. Check if two trees are identical or not
    {
      const slug = "check-if-two-trees-are-identical-or-not";
      const cases = [
        { p: [1, 2, 3], q: [1, 2, 3], exp: true },
        { p: [1, 2, 1], q: [1, 1, 2], exp: false },
        { p: [1, 2], q: [1, null, 2], exp: false },
        { p: [], q: [], exp: true },
        { p: [1], q: [], exp: false },
      ];
      const cppMain = `
        ${CPP_TREE_HELPERS_DATA}
        Solution sol;
        ${cases
          .map(
            (c) => `{
            TreeNode* p = buildTree(${cppTreeLit(c.p)});
            TreeNode* q = buildTree(${cppTreeLit(c.q)});
            cout << boolalpha << sol.isSameTree(p, q) << "\\n";
        }`
          )
          .join("\n")}
      `;
      const javaMain = `
        ${JAVA_TREE_HELPERS}
        public static void main(String[] args) {
            Solution sol = new Solution();
            ${cases
              .map(
                (c) =>
                  `System.out.println(sol.isSameTree(buildTree(${javaTreeLit(c.p)}), buildTree(${javaTreeLit(c.q)})));`
              )
              .join("\n")}
        }
      `;
      testProblem(
        workDir,
        slug,
        cases.map((c) => c.exp),
        {
          runCpp: (wd, tag, code) => compileAndRunCpp(wd, tag, code, cppMain),
          runJava: (wd, tag, code) => compileAndRunJava(wd, tag, code, javaMain, JAVA_TREENODE_DATA),
        }
      );
      passedProblems++;
      passedChecks += cases.length * 4;
    }

    // 284. Check for balanced binary tree
    runSingleTreeScalar("check-for-balanced-binary-tree", "isBalanced", [
      { tree: [3, 9, 20, null, null, 15, 7], exp: true },
      { tree: [1, 2, null, null, 3], exp: false },
      { tree: [1, 2, 3, 4, 5, 6], exp: true },
      { tree: [1, 2, 2, 3, null, null, 3, 4, null, null, 4], exp: false },
      { tree: [], exp: true },
    ]);

    // 285. Diameter of Binary Tree
    runSingleTreeScalar("diameter-of-binary-tree", "diameterOfBinaryTree", [
      { tree: [1, 2, 3, 4, 5], exp: 3 },
      { tree: [1, 2, 3, null, 4, null, 5], exp: 4 },
      { tree: [1, 2, null, 3, 4, 5, null, null, 6], exp: 4 },
      { tree: [1], exp: 0 },
      { tree: [], exp: 0 },
    ]);

    // 286. Maximum path sum
    runSingleTreeScalar("maximum-path-sum-", "maxPathSum", [
      { tree: [20, 9, -10, null, null, 15, 7], exp: 34 },
      { tree: [-10, 9, 20, null, null, 15, 7], exp: 42 },
      { tree: [-3], exp: -3 },
      { tree: [-10, -20, -5], exp: -5 },
      { tree: [1, 2, -3, -4, null, 5, 8], exp: 10 },
    ]);

    // 287. Check for symmetrical BTs
    runSingleTreeScalar("check-for-symmetrical-bts", "isSymmetric", [
      { tree: [1, 2, 2, 3, 4, 4, 3], exp: true },
      { tree: [1, 2, 2, null, 3, null, 3], exp: false },
      { tree: [1, 2, 3], exp: false },
      { tree: [1], exp: true },
      { tree: [], exp: true },
    ]);

    // 288. Children Sum Property in Binary Tree (uses TreeNode.val!)
    runSingleTreeScalar(
      "children-sum-property-in-binary-tree",
      "checkChildrenSum",
      [
        { tree: [1, 4, 3, 5], exp: false },
        { tree: [10, 4, 6, 1, 3, 2, 4], exp: true },
        { tree: [7, -2, 9, null, null, 4, 5], exp: true },
        { tree: [35, 20, 15, 15, 5, 10, 5], exp: true },
        { tree: [5, 5, null], exp: true },
        { tree: [5, 3, null], exp: false },
        { tree: [42], exp: true },
      ],
      true
    );

    // 289. Zig Zag or Spiral Traversal
    runSingleTree2D("zig-zag-or-spiral-traversal", "zigzagLevelOrder", [
      { tree: [1, 2, 3, null, 4, 8, 5], exp: [[1], [3, 2], [4, 8, 5]] },
      { tree: [3, 9, 20, null, null, 15, 7], exp: [[3], [20, 9], [15, 7]] },
      { tree: [1], exp: [[1]] },
      { tree: [], exp: [] },
    ]);

    // 290. Boundary Traversal
    runSingleTree1D("boundary-traversal", "boundary", [
      { tree: [1, 2, 3, 4, 5, 6, 7, null, null, 8, 9], exp: [1, 2, 4, 8, 9, 6, 7, 3] },
      {
        tree: [1, 2, null, 4, 9, 6, 5, 3, null, null, null, null, null, 7, 8],
        exp: [1, 2, 4, 6, 5, 7, 8],
      },
      { tree: [1], exp: [1] },
      { tree: [1, null, 2, 3, 4], exp: [1, 3, 4, 2] },
      { tree: [], exp: [] },
    ]);

    // 291. Vertical Order Traversal
    runSingleTree2D("vertical-order-traversal", "verticalTraversal", [
      { tree: [3, 9, 20, null, null, 15, 7], exp: [[9], [3, 15], [20], [7]] },
      { tree: [1, 2, 3, 4, 5, 6, 7], exp: [[4], [2], [1, 5, 6], [3], [7]] },
      { tree: [1, 2, 3, 4, 6, 5, 7], exp: [[4], [2], [1, 5, 6], [3], [7]] },
      { tree: [1], exp: [[1]] },
      { tree: [], exp: [] },
    ]);

    // 292. Top View of BT
    runSingleTree1D("top-view-of-bt", "topView", [
      { tree: [1, 2, 3, 4, 5, 6, 7], exp: [4, 2, 1, 3, 7] },
      { tree: [10, 20, 30, 40, 60, 90, 100], exp: [40, 20, 10, 30, 100] },
      { tree: [1, 2, null, 3, 4, null, null, 5], exp: [3, 2, 1] },
      { tree: [1, 2, null, null, 3, null, 4], exp: [2, 1, 4] },
      { tree: [7], exp: [7] },
    ]);

    // 293. Bottom view of BT
    runSingleTree1D("bottom-view-of-bt", "bottomView", [
      { tree: [20, 8, 22, 5, 3, null, 25, null, null, 10, 14], exp: [5, 10, 3, 14, 25] },
      { tree: [20, 8, 22, 5, 3, 4, 25, null, null, 10, 14], exp: [5, 10, 4, 14, 25] },
      { tree: [10, 20, 30, 40, 60], exp: [40, 20, 60, 30] },
      { tree: [7], exp: [7] },
    ]);

    // 294. Right/Left View of BT
    runSingleTree1D("right-left-view-of-bt", "rightSideView", [
      { tree: [1, 2, 3, null, 5, null, 4], exp: [1, 3, 4] },
      { tree: [1, 2, 3, 6, 5, 8, 4], exp: [1, 3, 4] },
      { tree: [1, 2, 3, 4], exp: [1, 3, 4] },
      { tree: [5], exp: [5] },
      { tree: [], exp: [] },
    ]);

    console.log(
      `Batch 15 verification PASSED: ${passedProblems}/20 problems, ${passedChecks} implementation-case assertions (Brute C++, Opt C++, Brute Java, Opt Java).`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

runAll();
