import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_18 } from "../../src/data/dsa/batches/batch-18";

const byId = new Map(DSA_BATCH_18.map((p) => [p.id, p]));

function parseJsonLines(stdout) {
  return stdout
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l.trim()));
}

function compileAndRunCpp(workDir, tag, solutionCode, mainBody) {
  const filePath = path.join(workDir, `${tag}.cpp`);
  const binPath = path.join(workDir, `${tag}.out`);
  const src = `${solutionCode}

#include <algorithm>
#include <cmath>
#include <iostream>
#include <queue>
#include <string>
#include <vector>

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

function compileAndRunJava(workDir, tag, solutionCode, mainBody) {
  const dir = path.join(workDir, `java_${tag}`);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, "Main.java");
  const normalized = solutionCode.replace(/^import\s+java\.util\.\*;\s*/m, "");
  const src = `import java.util.*;

${normalized}

public class Main {
${mainBody}
}
`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("javac", [filePath], { stdio: ["ignore", "pipe", "pipe"] });
  return execFileSync("java", ["-cp", dir, "Main"], { encoding: "utf8", timeout: 15000 });
}

function cppIntVec(arr) {
  return `{${arr.join(", ")}}`;
}

function cppIntMat(mat) {
  return `{${mat.map((row) => `{${row.join(", ")}}`).join(", ")}}`;
}

function cppCharMat(mat) {
  return `{${mat.map((row) => `{${row.map((ch) => `'${ch}'`).join(", ")}}`).join(", ")}}`;
}

function javaIntArr(arr) {
  return `new int[]{${arr.join(", ")}}`;
}

function javaIntMat(mat) {
  return `new int[][]{${mat.map((row) => `{${row.join(", ")}}`).join(", ")}}`;
}

function javaCharMat(mat) {
  return `new char[][]{${mat.map((row) => `{${row.map((ch) => `'${ch}'`).join(", ")}}`).join(", ")}}`;
}

function javaIntList2D(edges) {
  const items = edges.map((e) => `Arrays.asList(${e.join(", ")})`);
  return `Arrays.asList(${items.join(", ")})`;
}

const CPP_PRINT_HELPERS = `
    auto printVec = [](const vector<int>& v) {
        cout << "[";
        for (size_t i = 0; i < v.size(); ++i) {
            if (i) cout << ",";
            cout << v[i];
        }
        cout << "]\\n";
    };
    auto printMat = [](const vector<vector<int>>& m) {
        cout << "[";
        for (size_t i = 0; i < m.size(); ++i) {
            if (i) cout << ",";
            cout << "[";
            for (size_t j = 0; j < m[i].size(); ++j) {
                if (j) cout << ",";
                cout << m[i][j];
            }
            cout << "]";
        }
        cout << "]\\n";
    };
    auto printCharMat = [](const vector<vector<char>>& m) {
        cout << "[";
        for (size_t i = 0; i < m.size(); ++i) {
            if (i) cout << ",";
            cout << "[";
            for (size_t j = 0; j < m[i].size(); ++j) {
                if (j) cout << ",";
                cout << "\\"" << m[i][j] << "\\"";
            }
            cout << "]";
        }
        cout << "]\\n";
    };
    (void)printVec;
    (void)printMat;
    (void)printCharMat;
`;

const JAVA_PRINT_HELPERS = `
    static String fmtList(List<Integer> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(list.get(i));
        }
        sb.append("]");
        return sb.toString();
    }
    static String fmtArr(int[] arr) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < arr.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(arr[i]);
        }
        sb.append("]");
        return sb.toString();
    }
    static String fmtMat(int[][] mat) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < mat.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(fmtArr(mat[i]));
        }
        sb.append("]");
        return sb.toString();
    }
    static String fmtCharMat(char[][] mat) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < mat.length; i++) {
            if (i > 0) sb.append(",");
            sb.append("[");
            for (int j = 0; j < mat[i].length; j++) {
                if (j > 0) sb.append(",");
                sb.append("\\"").append(mat[i][j]).append("\\"");
            }
            sb.append("]");
        }
        sb.append("]");
        return sb.toString();
    }
`;

function isValidTraversal(V, edges, dfs, bfs) {
  assert.equal(dfs.length, V);
  assert.equal(bfs.length, V);
  assert.equal(dfs[0], 0);
  assert.equal(bfs[0], 0);
  const sortedDfs = [...dfs].sort((a, b) => a - b);
  const sortedBfs = [...bfs].sort((a, b) => a - b);
  const expectedSet = Array.from({ length: V }, (_, i) => i);
  assert.deepEqual(sortedDfs, expectedSet);
  assert.deepEqual(sortedBfs, expectedSet);

  // Check BFS distances are non-decreasing from 0
  const adj = Array.from({ length: V }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const dist = Array(V).fill(-1);
  dist[0] = 0;
  const q = [0];
  for (let head = 0; head < q.length; head++) {
    const u = q[head];
    for (const v of adj[u]) {
      if (dist[v] === -1) {
        dist[v] = dist[u] + 1;
        q.push(v);
      }
    }
  }
  for (let i = 1; i < bfs.length; i++) {
    assert.ok(dist[bfs[i]] >= dist[bfs[i - 1]], "BFS level order violated");
  }
}

function isValidTopoOrder(V, adj, order) {
  assert.equal(order.length, V);
  const pos = new Map();
  for (let i = 0; i < V; i++) {
    assert.ok(order[i] >= 0 && order[i] < V, "vertex out of range");
    assert.ok(!pos.has(order[i]), "duplicate vertex in topo sort");
    pos.set(order[i], i);
  }
  for (let u = 0; u < V; u++) {
    for (const v of adj[u]) {
      assert.ok(pos.get(u) < pos.get(v), `edge ${u}->${v} violated in topo sort`);
    }
  }
}

function runAll() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch18-"));
  let passedProblems = 0;
  let passedChecks = 0;

  try {
    function run4(slug, cppMain, javaMain, validateCase, expectedCases) {
      const p = byId.get(slug);
      assert.ok(p, `Missing problem ${slug}`);
      for (const variant of ["bruteForce", "optimized"]) {
        const cppOut = parseJsonLines(compileAndRunCpp(workDir, `${slug}_${variant}_cpp`, p[variant].code.cpp, cppMain));
        const javaOut = parseJsonLines(compileAndRunJava(workDir, `${slug}_${variant}_java`, p[variant].code.java, javaMain));
        assert.equal(cppOut.length, expectedCases.length, `${slug}.${variant} cpp count`);
        assert.equal(javaOut.length, expectedCases.length, `${slug}.${variant} java count`);
        for (let i = 0; i < expectedCases.length; i++) {
          validateCase(cppOut[i], expectedCases[i], `${slug}.${variant}.cpp[${i}]`, variant);
          passedChecks++;
          validateCase(javaOut[i], expectedCases[i], `${slug}.${variant}.java[${i}]`, variant);
          passedChecks++;
        }
      }
      passedProblems++;
    }

    // 335. Hand of Straights
    {
      const cases = [
        { hand: [1, 2, 3, 6, 2, 3, 4, 7, 8], groupSize: 3, exp: true },
        { hand: [1, 2, 3, 4, 5], groupSize: 4, exp: false },
        { hand: [9, 9, 9], groupSize: 1, exp: true },
        { hand: [3, 3, 2, 2, 1, 1, 4, 4], groupSize: 4, exp: true },
        { hand: [1, 2, 4, 5], groupSize: 2, exp: true },
        { hand: [1, 2, 3, 5, 6, 7], groupSize: 3, exp: true },
        { hand: [1, 1, 2, 2], groupSize: 3, exp: false },
      ];
      const cppMain = cases
        .map(
          (c, i) => `
    {
        Solution sol;
        vector<int> h = ${cppIntVec(c.hand)};
        cout << (sol.isNStraightHand(h, ${c.groupSize}) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(sol.isNStraightHand(${javaIntArr(c.hand)}, ${c.groupSize}));`)
  .join("\n")}
    }`;
      run4("hand-of-straights", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 336. Design Twitter
    {
      const cases = [
        {
          ops: [
            ["postTweet", 1, 2],
            ["postTweet", 2, 6],
            ["getNewsFeed", 1],
            ["follow", 1, 2],
            ["getNewsFeed", 1],
            ["unfollow", 1, 2],
            ["postTweet", 1, 7],
            ["getNewsFeed", 1],
          ],
          exp: [[2], [6, 2], [7, 2]],
        },
        {
          ops: [
            ["follow", 2, 1],
            ["follow", 1, 2],
            ["postTweet", 1, 6],
            ["getNewsFeed", 1],
            ["getNewsFeed", 2],
            ["unfollow", 2, 1],
            ["getNewsFeed", 2],
          ],
          exp: [[6], [6], []],
        },
        {
          // Edge case: >10 tweets, unfollow nonexistent, re-follow
          ops: [
            ...Array.from({ length: 12 }, (_, idx) => ["postTweet", 1, 100 + idx]),
            ["unfollow", 1, 2],
            ["getNewsFeed", 1],
          ],
          exp: [[111, 110, 109, 108, 107, 106, 105, 104, 103, 102]],
        },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Twitter tw;
${c.ops
  .map(([fn, a, b]) =>
    fn === "getNewsFeed" ? `        printVec(tw.getNewsFeed(${a}));` : `        tw.${fn}(${a}, ${b});`
  )
  .join("\n")}
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
${cases
  .map(
    (c, idx) => `        Twitter tw${idx} = new Twitter();
${c.ops
  .map(([fn, a, b]) =>
    fn === "getNewsFeed"
      ? `        System.out.println(fmtList(tw${idx}.getNewsFeed(${a})));`
      : `        tw${idx}.${fn}(${a}, ${b});`
  )
  .join("\n")}`
  )
  .join("\n")}
    }`;
      const flatExp = cases.flatMap((c) => c.exp);
      run4("design-twitter", cppMain, javaMain, (actual, exp, label) => assert.deepEqual(actual, exp, label), flatExp);
    }

    // 337. Minimum Cost to Connect Sticks
    {
      const cases = [
        { sticks: [2, 4, 3], exp: 14 },
        { sticks: [1, 8, 3, 5], exp: 30 },
        { sticks: [5, 2, 1, 6], exp: 25 },
        { sticks: [5], exp: 0 },
        { sticks: [4, 4, 4, 4], exp: 32 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> s = ${cppIntVec(c.sticks)};
        cout << sol.connectSticks(s) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(sol.connectSticks(Arrays.asList(${c.sticks.join(", ")})));`)
  .join("\n")}
    }`;
      run4("minimum-cost-to-connect-sticks", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 338. Maximum Sum Combination
    {
      const cases = [
        { a: [7, 3], b: [1, 6], k: 2, exp: [13, 9] },
        { a: [3, 4, 5], b: [2, 6, 3], k: 2, exp: [11, 10] },
        { a: [2, 2], b: [5, 5], k: 2, exp: [7, 7] },
        { a: [1, 4, 2, 3], b: [2, 5, 1, 6], k: 4, exp: [10, 9, 9, 8] },
        { a: [10], b: [20], k: 1, exp: [30] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.a)};
        vector<int> b = ${cppIntVec(c.b)};
        printVec(sol.maxSumCombinations(a, b, ${c.k}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtArr(sol.maxSumCombinations(${javaIntArr(c.a)}, ${javaIntArr(c.b)}, ${c.k})));`)
  .join("\n")}
    }`;
      run4("maximum-sum-combination", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 339. Find Median from Data Stream
    {
      const cases = [
        {
          ops: [["addNum", 1], ["addNum", 2], ["addNum", 3], ["findMedian"]],
          exp: [2.0],
        },
        {
          ops: [["addNum", 1], ["addNum", 6], ["findMedian"], ["addNum", 3], ["findMedian"]],
          exp: [3.5, 3.0],
        },
        {
          ops: [["addNum", -5], ["findMedian"], ["addNum", -10], ["findMedian"], ["addNum", 0], ["findMedian"]],
          exp: [-5.0, -7.5, -5.0],
        },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        MedianFinder mf;
${c.ops
  .map(([fn, v]) => (fn === "findMedian" ? `        cout << mf.findMedian() << "\\n";` : `        mf.addNum(${v});`))
  .join("\n")}
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
${cases
  .map(
    (c, idx) => `        MedianFinder mf${idx} = new MedianFinder();
${c.ops
  .map(([fn, v]) => (fn === "findMedian" ? `        System.out.println(mf${idx}.findMedian());` : `        mf${idx}.addNum(${v});`))
  .join("\n")}`
  )
  .join("\n")}
    }`;
      const flatExp = cases.flatMap((c) => c.exp);
      run4(
        "find-median-from-data-stream",
        cppMain,
        javaMain,
        (actual, exp, label) => assert.ok(Math.abs(actual - exp) <= 1e-5, `${label}: ${actual} vs ${exp}`),
        flatExp
      );
    }

    // 340. Top K Frequent Elements
    {
      const cases = [
        { nums: [1, 1, 1, 2, 2, 3], k: 2, exp: [1, 2] },
        { nums: [4, 4, 6, 6, 7], k: 2, exp: [4, 6] },
        { nums: [-1, -1, -2, -2, -2, -3], k: 1, exp: [-2] },
        { nums: [1], k: 1, exp: [1] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<int> nums = ${cppIntVec(c.nums)};
        printVec(sol.topKFrequent(nums, ${c.k}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtArr(sol.topKFrequent(${javaIntArr(c.nums)}, ${c.k})));`)
  .join("\n")}
    }`;
      run4(
        "top-k-frequent-elements",
        cppMain,
        javaMain,
        (actual, c, label) => {
          const sa = [...actual].sort((x, y) => x - y);
          const se = [...c.exp].sort((x, y) => x - y);
          assert.deepEqual(sa, se, label);
        },
        cases
      );
    }

    // 341. Traversal Techniques
    {
      const cases = [
        {
          V: 5,
          edges: [[0, 2], [0, 3], [0, 1], [2, 4]],
          exactDfs: [0, 2, 4, 3, 1],
          exactBfs: [0, 2, 3, 1, 4],
        },
        {
          V: 4,
          edges: [[0, 1], [0, 3], [1, 2]],
          exactDfs: [0, 1, 2, 3],
          exactBfs: [0, 1, 3, 2],
        },
        {
          V: 3,
          edges: [[0, 1], [0, 2]],
          exactDfs: [0, 1, 2],
          exactBfs: [0, 1, 2],
        },
        {
          V: 1,
          edges: [],
          exactDfs: [0],
          exactBfs: [0],
        },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<vector<int>> edges = ${cppIntMat(c.edges)};
        auto d = sol.dfsOfGraph(${c.V}, edges);
        auto b = sol.bfsOfGraph(${c.V}, edges);
        cout << "[";
        cout << "["; for (size_t i=0;i<d.size();++i){ if(i) cout<<","; cout<<d[i]; } cout << "],";
        cout << "["; for (size_t i=0;i<b.size();++i){ if(i) cout<<","; cout<<b[i]; } cout << "]";
        cout << "]\\n";
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map(
    (c) => `        System.out.println("[" + fmtList(sol.dfsOfGraph(${c.V}, ${javaIntList2D(c.edges)})) + "," + fmtList(sol.bfsOfGraph(${c.V}, ${javaIntList2D(c.edges)})) + "]");`
  )
  .join("\n")}
    }`;
      run4(
        "traversal-techniques",
        cppMain,
        javaMain,
        (actual, c, label, variant) => {
          const [dfs, bfs] = actual;
          isValidTraversal(c.V, c.edges, dfs, bfs);
          if (variant === "optimized") {
            assert.deepEqual(dfs, c.exactDfs, `${label} exact dfs`);
            assert.deepEqual(bfs, c.exactBfs, `${label} exact bfs`);
          }
        },
        cases
      );
    }

    // 342. Connected Components
    {
      const cases = [
        { V: 4, edges: [[0, 1], [1, 2]], exp: 2 },
        { V: 7, edges: [[0, 1], [1, 2], [2, 3], [4, 5]], exp: 3 },
        { V: 5, edges: [[0, 1], [1, 2], [3, 4]], exp: 2 },
        { V: 4, edges: [], exp: 4 },
        { V: 1, edges: [], exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> edges = ${cppIntMat(c.edges)};
        cout << sol.findNumberOfComponent(${c.V}, edges) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(sol.findNumberOfComponent(${c.V}, ${javaIntList2D(c.edges)}));`)
  .join("\n")}
    }`;
      run4("connected-components", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 343. Number of provinces
    {
      const cases = [
        { adj: [[1, 0, 0, 1], [0, 1, 1, 0], [0, 1, 1, 0], [1, 0, 0, 1]], exp: 2 },
        { adj: [[1, 0, 1], [0, 1, 0], [1, 0, 1]], exp: 2 },
        { adj: [[1, 1], [1, 1]], exp: 1 },
        { adj: [[1]], exp: 1 },
        { adj: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], exp: 3 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.numProvinces(${cppIntMat(c.adj)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.numProvinces(${javaIntMat(c.adj)}));`).join("\n")}
    }`;
      run4("number-of-provinces", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 344. Number of islands (8-directional)
    {
      const cases = [
        {
          grid: [
            ["1", "1", "1", "0", "1"],
            ["1", "0", "0", "0", "0"],
            ["1", "1", "1", "0", "1"],
            ["0", "0", "0", "1", "1"],
          ],
          exp: 2,
        },
        {
          grid: [
            ["1", "0", "0", "0", "1"],
            ["0", "1", "0", "1", "0"],
            ["0", "0", "1", "0", "0"],
            ["0", "1", "0", "1", "0"],
          ],
          exp: 1,
        },
        {
          grid: [
            ["0", "0"],
            ["0", "0"],
          ],
          exp: 0,
        },
        {
          grid: [
            ["1", "0", "1"],
            ["0", "0", "0"],
            ["1", "0", "1"],
          ],
          exp: 4,
        },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<char>> g = ${cppCharMat(c.grid)};
        cout << sol.numIslands(g) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.numIslands(${javaCharMat(c.grid)}));`).join("\n")}
    }`;
      run4("number-of-islands", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 345. Flood fill algorithm
    {
      const cases = [
        {
          image: [[1, 1, 1], [1, 1, 0], [1, 0, 1]],
          sr: 1,
          sc: 1,
          newColor: 2,
          exp: [[2, 2, 2], [2, 2, 0], [2, 0, 1]],
        },
        {
          image: [[0, 1, 0], [1, 1, 0], [0, 0, 1]],
          sr: 2,
          sc: 2,
          newColor: 3,
          exp: [[0, 1, 0], [1, 1, 0], [0, 0, 3]],
        },
        {
          image: [[1, 1], [1, 0]],
          sr: 0,
          sc: 0,
          newColor: 1,
          exp: [[1, 1], [1, 0]],
        },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<vector<int>> img = ${cppIntMat(c.image)};
        printMat(sol.floodFill(img, ${c.sr}, ${c.sc}, ${c.newColor}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtMat(sol.floodFill(${javaIntMat(c.image)}, ${c.sr}, ${c.sc}, ${c.newColor})));`)
  .join("\n")}
    }`;
      run4("flood-fill-algorithm", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 346. Number of enclaves
    {
      const cases = [
        { grid: [[0, 0, 0, 0], [1, 0, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]], exp: 3 },
        { grid: [[0, 0, 0, 1], [0, 0, 0, 1], [0, 1, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0]], exp: 3 },
        { grid: [[0, 0, 0, 1], [0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]], exp: 4 },
        { grid: [[1, 1], [1, 1]], exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> g = ${cppIntMat(c.grid)};
        cout << sol.numberOfEnclaves(g) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.numberOfEnclaves(${javaIntMat(c.grid)}));`).join("\n")}
    }`;
      run4("number-of-enclaves", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 347. Rotten Oranges
    {
      const cases = [
        { grid: [[2, 1, 1], [0, 1, 1], [1, 0, 1]], exp: -1 },
        { grid: [[2, 1, 1], [1, 1, 0], [0, 1, 1]], exp: 4 },
        { grid: [[0, 1, 2], [0, 1, 2], [2, 1, 1]], exp: 1 },
        { grid: [[0, 2]], exp: 0 },
        { grid: [[1]], exp: -1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> g = ${cppIntMat(c.grid)};
        cout << sol.orangesRotting(g) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.orangesRotting(${javaIntMat(c.grid)}));`).join("\n")}
    }`;
      run4("rotten-oranges", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 348. Distance of nearest cell having one
    {
      const cases = [
        {
          grid: [[0, 1, 1, 0], [1, 1, 0, 0], [0, 0, 1, 1]],
          exp: [[1, 0, 0, 1], [0, 0, 1, 1], [1, 1, 0, 0]],
        },
        {
          grid: [[1, 0, 1], [1, 1, 0], [1, 0, 0]],
          exp: [[0, 1, 0], [0, 0, 1], [0, 1, 2]],
        },
        {
          grid: [[0, 0, 0], [0, 0, 0], [0, 0, 1]],
          exp: [[4, 3, 2], [3, 2, 1], [2, 1, 0]],
        },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printMat(sol.nearest(${cppIntMat(c.grid)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtMat(sol.nearest(${javaIntMat(c.grid)})));`).join("\n")}
    }`;
      run4("distance-of-nearest-cell-having-one", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 349. Surrounded Regions
    {
      const cases = [
        {
          mat: [["X", "X", "X", "X"], ["X", "O", "O", "X"], ["X", "X", "O", "X"], ["X", "O", "X", "X"]],
          exp: [["X", "X", "X", "X"], ["X", "X", "X", "X"], ["X", "X", "X", "X"], ["X", "O", "X", "X"]],
        },
        {
          mat: [["X", "X", "X"], ["X", "O", "X"], ["X", "X", "X"]],
          exp: [["X", "X", "X"], ["X", "X", "X"], ["X", "X", "X"]],
        },
        {
          mat: [["O"]],
          exp: [["O"]],
        },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printCharMat(sol.fill(${cppCharMat(c.mat)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtCharMat(sol.fill(${javaCharMat(c.mat)})));`).join("\n")}
    }`;
      run4("surrounded-regions", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 350. Number of distinct islands
    {
      const cases = [
        { grid: [[1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [0, 0, 0, 1, 1], [0, 0, 0, 1, 1]], exp: 1 },
        { grid: [[1, 1, 0, 1, 1], [1, 0, 0, 0, 0], [0, 0, 0, 0, 1], [1, 1, 0, 1, 1]], exp: 3 },
        { grid: [[1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 1, 1]], exp: 2 },
        { grid: [[0, 0], [0, 0]], exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> g = ${cppIntMat(c.grid)};
        cout << sol.countDistinctIslands(g) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.countDistinctIslands(${javaIntMat(c.grid)}));`).join("\n")}
    }`;
      run4("number-of-distinct-islands", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 351. Detect a cycle in an undirected graph
    {
      const cases = [
        { V: 6, adj: [[1, 3], [0, 2, 4], [1, 5], [0, 4], [1, 3, 5], [2, 4]], exp: true },
        { V: 4, adj: [[1, 2], [0], [0, 3], [2]], exp: false },
        { V: 4, adj: [[1, 2], [0, 2], [0, 1, 3], [2]], exp: true },
        { V: 5, adj: [[1], [0], [3, 4], [2, 4], [2, 3]], exp: true },
        { V: 1, adj: [[]], exp: false },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> adj[${c.V}];
${c.adj.map((nbrs, u) => `        adj[${u}] = ${cppIntVec(nbrs)};`).join("\n")}
        cout << (sol.isCycle(${c.V}, adj) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    @SuppressWarnings("unchecked")
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map(
    (c, idx) => `        List<Integer>[] adj${idx} = new List[${c.V}];
${c.adj.map((nbrs, u) => `        adj${idx}[${u}] = Arrays.asList(${nbrs.join(", ")});`).join("\n")}
        System.out.println(sol.isCycle(${c.V}, adj${idx}));`
  )
  .join("\n")}
    }`;
      run4("detect-a-cycle-in-an-undirected-graph", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 352. Bipartite graph
    {
      const cases = [
        { V: 4, edges: [[0, 1], [0, 3], [1, 2], [2, 3]], exp: true },
        { V: 4, edges: [[0, 1], [0, 2], [0, 3], [2, 1], [3, 2]], exp: false },
        { V: 5, edges: [[0, 1], [0, 3], [1, 2], [2, 4], [4, 3]], exp: false },
        { V: 5, edges: [[0, 1], [2, 3], [3, 4], [4, 2]], exp: false },
        { V: 3, edges: [], exp: true },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << (sol.isBipartite(${c.V}, ${cppIntMat(c.edges)}) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.isBipartite(${c.V}, ${javaIntList2D(c.edges)}));`).join("\n")}
    }`;
      run4("bipartite-graph", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 353. Topological sort or Kahn's algorithm
    {
      const cases = [
        { V: 6, adj: [[], [], [3], [1], [0, 1], [0, 2]] },
        { V: 4, adj: [[], [0], [0], [0]] },
        { V: 3, adj: [[1], [2], []] },
        { V: 3, adj: [[], [], []] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<int> adj[${c.V}];
${c.adj.map((nbrs, u) => `        adj[${u}] = ${cppIntVec(nbrs)};`).join("\n")}
        printVec(sol.topoSort(${c.V}, adj));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtArr(sol.topoSort(${c.V}, ${javaIntList2D(c.adj)})));`)
  .join("\n")}
    }`;
      run4(
        "topological-sort-or-kahns-algorithm",
        cppMain,
        javaMain,
        (actual, c, _label) => isValidTopoOrder(c.V, c.adj, actual),
        cases
      );
    }

    // 354. Detect a cycle in a directed graph
    {
      const cases = [
        { N: 6, adj: [[1], [2, 5], [3], [4], [1], []], exp: true },
        { N: 4, adj: [[1, 2], [2], [], [0, 2]], exp: false },
        { N: 3, adj: [[1], [2], [0]], exp: true },
        { N: 3, adj: [[1], [1], []], exp: true }, // self-loop at 1
        { N: 4, adj: [[1, 2], [3], [3], []], exp: false }, // diamond DAG
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> adj[${c.N}];
${c.adj.map((nbrs, u) => `        adj[${u}] = ${cppIntVec(nbrs)};`).join("\n")}
        cout << (sol.isCyclic(${c.N}, adj) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.isCyclic(${c.N}, ${javaIntList2D(c.adj)}));`).join("\n")}
    }`;
      run4("detect-a-cycle-in-a-directed-graph", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    console.log(
      `Batch 18 verification PASSED: ${passedProblems}/20 problems, ${passedChecks} implementation-case assertions (Brute C++, Opt C++, Brute Java, Opt Java).`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

runAll();
