import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_19 } from "../../src/data/dsa/batches/batch-19";

const byId = new Map(DSA_BATCH_19.map((p) => [p.id, p]));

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
#include <array>
#include <climits>
#include <cmath>
#include <iostream>
#include <queue>
#include <string>
#include <utility>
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

function cppStrVec(arr) {
  return `{${arr.map((s) => JSON.stringify(s)).join(", ")}}`;
}

function javaIntArr(arr) {
  return `new int[]{${arr.join(", ")}}`;
}

function javaIntMat(mat) {
  return `new int[][]{${mat.map((row) => `{${row.join(", ")}}`).join(", ")}}`;
}

function javaStrArr(arr) {
  return `new String[]{${arr.map((s) => JSON.stringify(s)).join(", ")}}`;
}

function javaStrList(arr) {
  return `Arrays.asList(${arr.map((s) => JSON.stringify(s)).join(", ")})`;
}

function javaIntList2D(rows) {
  if (rows.length === 0) return "new ArrayList<>()";
  const items = rows.map((r) => `Arrays.asList(${r.join(", ")})`);
  return `Arrays.asList(${items.join(", ")})`;
}

function javaArrayList2D(rows) {
  const lines = rows.map((r) => `new ArrayList<>(Arrays.asList(${r.join(", ")}))`);
  if (lines.length === 0) return "new ArrayList<>()";
  return `new ArrayList<>(Arrays.asList(${lines.join(", ")}))`;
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
    auto printStrMat = [](const vector<vector<string>>& m) {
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
    (void)printStrMat;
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
    static String fmtStrMat(List<List<String>> mat) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < mat.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append("[");
            List<String> row = mat.get(i);
            for (int j = 0; j < row.size(); j++) {
                if (j > 0) sb.append(",");
                sb.append("\\"").append(row.get(j)).append("\\"");
            }
            sb.append("]");
        }
        sb.append("]");
        return sb.toString();
    }
`;

function isValidCourseOrder(N, arr, order, possible, label) {
  if (!possible) {
    assert.deepEqual(order, [], `${label}: expected empty order`);
    return;
  }
  assert.equal(order.length, N, `${label}: expected length ${N}`);
  const pos = new Map();
  for (let i = 0; i < order.length; i++) {
    assert.ok(order[i] >= 0 && order[i] < N, `${label}: node out of range`);
    assert.ok(!pos.has(order[i]), `${label}: duplicate node`);
    pos.set(order[i], i);
  }
  for (const [a, b] of arr) {
    assert.ok(pos.get(b) < pos.get(a), `${label}: prereq ${b} -> ${a} violated`);
  }
}

function isValidAlienOrder(dict, K, order, possible, label) {
  if (!possible) {
    assert.equal(order, "", `${label}: expected empty string`);
    return;
  }
  assert.equal(order.length, K, `${label}: expected length ${K}, got '${order}'`);
  const pos = new Map();
  for (let i = 0; i < order.length; i++) {
    const code = order.charCodeAt(i) - 97;
    assert.ok(code >= 0 && code < K, `${label}: char out of range`);
    assert.ok(!pos.has(order[i]), `${label}: duplicate char`);
    pos.set(order[i], i);
  }
  for (let i = 0; i < dict.length - 1; i++) {
    const w1 = dict[i];
    const w2 = dict[i + 1];
    const len = Math.min(w1.length, w2.length);
    let diff = false;
    for (let j = 0; j < len; j++) {
      if (w1[j] !== w2[j]) {
        assert.ok(pos.get(w1[j]) < pos.get(w2[j]), `${label}: order ${w1[j]} < ${w2[j]} violated`);
        diff = true;
        break;
      }
    }
    if (!diff) assert.ok(w1.length <= w2.length, `${label}: prefix order invalid`);
  }
}

function isValidShortestPathResult(n, edges, actual, expWeight, label) {
  if (expWeight === -1) {
    assert.deepEqual(actual, [-1], `${label}: expected [-1]`);
    return;
  }
  assert.ok(actual.length >= 2, `${label}: path too short`);
  assert.equal(actual[0], expWeight, `${label}: weight mismatch`);
  assert.equal(actual[1], 1, `${label}: must start at 1`);
  assert.equal(actual[actual.length - 1], n, `${label}: must end at ${n}`);
  const adj = new Map();
  for (const [u, v, w] of edges) {
    const k1 = `${u},${v}`;
    const k2 = `${v},${u}`;
    adj.set(k1, Math.min(adj.get(k1) ?? Infinity, w));
    adj.set(k2, Math.min(adj.get(k2) ?? Infinity, w));
  }
  let sum = 0;
  for (let i = 1; i < actual.length - 1; i++) {
    const w = adj.get(`${actual[i]},${actual[i + 1]}`);
    assert.ok(w !== undefined, `${label}: missing edge ${actual[i]}->${actual[i + 1]}`);
    sum += w;
  }
  assert.equal(sum, expWeight, `${label}: path sum mismatch`);
}

function runAll() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch19-"));
  let passedProblems = 0;
  let passedChecks = 0;

  try {
    function run4(slug, cppMain, javaMain, validateCase, expectedCases) {
      const p = byId.get(slug);
      assert.ok(p, `Missing problem ${slug}`);
      for (const variant of ["bruteForce", "optimized"]) {
        const cppOut = parseJsonLines(
          compileAndRunCpp(workDir, `${slug}_${variant}_cpp`, p[variant].code.cpp, cppMain)
        );
        const javaOut = parseJsonLines(
          compileAndRunJava(workDir, `${slug}_${variant}_java`, p[variant].code.java, javaMain)
        );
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

    // 355. Find eventual safe states
    {
      const cases = [
        { V: 7, adj: [[1, 2], [2, 3], [5], [0], [5], [], []], exp: [2, 4, 5, 6] },
        { V: 4, adj: [[1], [2], [0, 3], []], exp: [3] },
        { V: 4, adj: [[1, 2], [0, 2], [0, 1], []], exp: [3] },
        { V: 3, adj: [[1], [2], []], exp: [0, 1, 2] },
        { V: 2, adj: [[0], [0]], exp: [] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<int> adj[${c.V}];
${c.adj.map((nbrs, u) => `        adj[${u}] = ${cppIntVec(nbrs)};`).join("\n")}
        printVec(sol.eventualSafeNodes(${c.V}, adj));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtArr(sol.eventualSafeNodes(${c.V}, ${javaIntMat(c.adj)})));`).join("\n")}
    }`;
      run4("find-eventual-safe-states", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 356. Course Schedule I
    {
      const cases = [
        { N: 4, arr: [[1, 0], [2, 1], [3, 2]], exp: true },
        { N: 4, arr: [[0, 1], [3, 2], [1, 3], [3, 0]], exp: false },
        { N: 2, arr: [[1, 0]], exp: true },
        { N: 3, arr: [], exp: true },
        { N: 2, arr: [[1, 0], [0, 1]], exp: false },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << (sol.canFinish(${c.N}, ${cppIntMat(c.arr)}) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.canFinish(${c.N}, ${javaIntMat(c.arr)}));`).join("\n")}
    }`;
      run4("course-schedule-i", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 357. Course Schedule II
    {
      const cases = [
        { N: 4, arr: [[1, 0], [2, 1], [3, 2]], possible: true },
        { N: 4, arr: [[0, 1], [3, 2], [1, 3], [3, 0]], possible: false },
        { N: 2, arr: [[1, 0]], possible: true },
        { N: 3, arr: [], possible: true },
        { N: 2, arr: [[1, 0], [0, 1]], possible: false },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printVec(sol.findOrder(${c.N}, ${cppIntMat(c.arr)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtArr(sol.findOrder(${c.N}, ${javaIntMat(c.arr)})));`).join("\n")}
    }`;
      run4(
        "course-schedule-ii",
        cppMain,
        javaMain,
        (actual, c, label) => isValidCourseOrder(c.N, c.arr, actual, c.possible, label),
        cases
      );
    }

    // 358. Alien Dictionary
    {
      const cases = [
        { N: 5, K: 4, dict: ["baa", "abcd", "abca", "cab", "cad"], possible: true },
        { N: 3, K: 3, dict: ["caa", "aaa", "aab"], possible: true },
        { N: 3, K: 3, dict: ["abc", "bca", "cab"], possible: true },
        { N: 3, K: 2, dict: ["a", "b", "a"], possible: false },
        { N: 2, K: 2, dict: ["abc", "ab"], possible: false },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        string dict[] = ${cppStrVec(c.dict)};
        cout << "\\"" << sol.findOrder(dict, ${c.N}, ${c.K}) << "\\"\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println("\\"" + sol.findOrder(${javaStrArr(c.dict)}, ${c.N}, ${c.K}) + "\\"");`).join("\n")}
    }`;
      run4(
        "alient-dictionary",
        cppMain,
        javaMain,
        (actual, c, label) => isValidAlienOrder(c.dict, c.K, actual, c.possible, label),
        cases
      );
    }

    // 359. Shortest path in DAG
    {
      const cases = [
        { N: 4, M: 2, edges: [[0, 1, 2], [0, 2, 1]], exp: [0, 2, 1, -1] },
        {
          N: 6,
          M: 7,
          edges: [[0, 1, 2], [0, 4, 1], [4, 5, 4], [4, 2, 2], [1, 2, 3], [2, 3, 6], [5, 3, 1]],
          exp: [0, 2, 3, 6, 1, 5],
        },
        { N: 3, M: 3, edges: [[0, 1, 4], [0, 2, 2], [1, 2, 5]], exp: [0, 4, 2] },
        { N: 1, M: 0, edges: [], exp: [0] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<vector<int>> e = ${cppIntMat(c.edges)};
        printVec(sol.shortestPath(${c.N}, ${c.M}, e));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtArr(sol.shortestPath(${c.N}, ${c.M}, ${javaIntMat(c.edges)})));`).join("\n")}
    }`;
      run4("shortest-path-in-dag", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 360. Shortest path in undirected graph with unit weights
    {
      const cases = [
        {
          N: 9,
          M: 10,
          edges: [[0, 1], [0, 3], [3, 4], [4, 5], [5, 6], [1, 2], [2, 6], [6, 7], [7, 8], [6, 8]],
          exp: [0, 1, 2, 1, 2, 3, 3, 4, 4],
        },
        {
          N: 8,
          M: 10,
          edges: [[1, 0], [2, 1], [0, 3], [3, 7], [3, 4], [7, 4], [7, 6], [4, 5], [4, 6], [6, 5]],
          exp: [0, 1, 2, 1, 2, 3, 3, 2],
        },
        { N: 3, M: 1, edges: [[1, 2]], exp: [0, -1, -1] },
        { N: 1, M: 0, edges: [], exp: [0] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<vector<int>> e = ${cppIntMat(c.edges)};
        printVec(sol.shortestPath(e, ${c.N}, ${c.M}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtArr(sol.shortestPath(${javaIntMat(c.edges)}, ${c.N}, ${c.M})));`).join("\n")}
    }`;
      run4(
        "shortest-path-in-undirected-graph-with-unit-weights",
        cppMain,
        javaMain,
        (actual, c, label) => assert.deepEqual(actual, c.exp, label),
        cases
      );
    }

    // 361. Word ladder I
    {
      const cases = [
        { start: "der", target: "dfs", list: ["des", "der", "dfr", "dgt", "dfs"], exp: 3 },
        { start: "gedk", target: "geek", list: ["geek", "gefk"], exp: 2 },
        { start: "hit", target: "cog", list: ["hot", "dot", "dog", "lot", "log"], exp: 0 },
        { start: "hit", target: "cog", list: ["hot", "dot", "dog", "lot", "log", "cog"], exp: 5 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<string> wl = ${cppStrVec(c.list)};
        cout << sol.wordLadderLength(${JSON.stringify(c.start)}, ${JSON.stringify(c.target)}, wl) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map(
    (c) =>
      `        System.out.println(sol.wordLadderLength(${JSON.stringify(c.start)}, ${JSON.stringify(c.target)}, ${javaStrList(c.list)}));`
  )
  .join("\n")}
    }`;
      run4("word-ladder-i", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 362. Word ladder II
    {
      const cases = [
        {
          start: "der",
          target: "dfs",
          list: ["des", "der", "dfr", "dgt", "dfs"],
          exp: [
            ["der", "dfr", "dfs"],
            ["der", "des", "dfs"],
          ],
        },
        {
          start: "gedk",
          target: "geek",
          list: ["geek", "gefk"],
          exp: [["gedk", "geek"]],
        },
        {
          start: "abc",
          target: "xyz",
          list: ["abc", "ayc", "ayz", "xyz"],
          exp: [["abc", "ayc", "ayz", "xyz"]],
        },
        {
          start: "abc",
          target: "xyz",
          list: ["abc", "ayc"],
          exp: [],
        },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<string> wl = ${cppStrVec(c.list)};
        printStrMat(sol.findSequences(${JSON.stringify(c.start)}, ${JSON.stringify(c.target)}, wl));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map(
    (c) =>
      `        System.out.println(fmtStrMat(sol.findSequences(${JSON.stringify(c.start)}, ${JSON.stringify(c.target)}, ${javaStrList(c.list)})));`
  )
  .join("\n")}
    }`;
      run4(
        "word-ladder-ii",
        cppMain,
        javaMain,
        (actual, c, label) => {
          const norm = (m) => m.map((r) => r.join(",")).sort();
          assert.deepEqual(norm(actual), norm(c.exp), label);
        },
        cases
      );
    }

    // 363. Dijkstra's algorithm
    {
      const cases = [
        { V: 2, edges: [[0, 1, 9]], S: 0, exp: [0, 9] },
        { V: 3, edges: [[0, 1, 1], [0, 2, 6], [1, 2, 3]], S: 2, exp: [4, 3, 0] },
        { V: 4, edges: [[0, 1, 1], [0, 3, 2], [1, 2, 4], [2, 3, 3]], S: 0, exp: [0, 1, 5, 2] },
        { V: 3, edges: [[0, 1, 4]], S: 0, exp: [0, 4, 1000000000] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printVec(sol.dijkstra(${c.V}, ${cppIntMat(c.edges)}, ${c.S}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtArr(sol.dijkstra(${c.V}, ${javaArrayList2D(c.edges)}, ${c.S})));`).join("\n")}
    }`;
      run4("dijkstra's-algorithm", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 364. Print Shortest Path
    {
      const cases = [
        { n: 5, m: 6, edges: [[1, 2, 2], [2, 5, 5], [2, 3, 4], [1, 4, 1], [4, 3, 3], [3, 5, 1]], expW: 5 },
        { n: 4, m: 4, edges: [[1, 2, 2], [2, 3, 4], [1, 4, 1], [4, 3, 3]], expW: 1 },
        { n: 3, m: 1, edges: [[1, 2, 2]], expW: -1 },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<vector<int>> e = ${cppIntMat(c.edges)};
        printVec(sol.shortestPath(${c.n}, ${c.m}, e));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtList(sol.shortestPath(${c.n}, ${c.m}, ${javaIntMat(c.edges)})));`).join("\n")}
    }`;
      run4(
        "print-shortest-path-",
        cppMain,
        javaMain,
        (actual, c, label) => isValidShortestPathResult(c.n, c.edges, actual, c.expW, label),
        cases
      );
    }

    // 365. Shortest Distance in a Binary Maze
    {
      const cases = [
        {
          grid: [[1, 1, 1, 1], [1, 1, 0, 1], [1, 1, 1, 1], [1, 1, 0, 0], [1, 0, 0, 1]],
          src: [0, 1],
          dst: [2, 2],
          exp: 3,
        },
        {
          grid: [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1, 1, 0], [1, 0, 1, 0, 1]],
          src: [0, 0],
          dst: [3, 4],
          exp: -1,
        },
        { grid: [[1, 0, 1], [1, 1, 0], [1, 1, 1]], src: [0, 0], dst: [2, 2], exp: 4 },
        { grid: [[1]], src: [0, 0], dst: [0, 0], exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> g = ${cppIntMat(c.grid)};
        cout << sol.shortestPath(g, {${c.src[0]}, ${c.src[1]}}, {${c.dst[0]}, ${c.dst[1]}}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.shortestPath(${javaIntMat(c.grid)}, ${javaIntArr(c.src)}, ${javaIntArr(c.dst)}));`).join("\n")}
    }`;
      run4(
        "shortest-path-with-minimum-effort",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 366. Path with minimum effort
    {
      const cases = [
        { heights: [[1, 2, 2], [3, 8, 2], [5, 3, 5]], exp: 2 },
        { heights: [[1, 2, 3], [3, 8, 4], [5, 3, 5]], exp: 1 },
        {
          heights: [
            [1, 2, 1, 1, 1],
            [1, 2, 1, 2, 1],
            [1, 2, 1, 2, 1],
            [1, 2, 1, 2, 1],
            [1, 1, 1, 2, 1],
          ],
          exp: 0,
        },
        { heights: [[7]], exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> h = ${cppIntMat(c.heights)};
        cout << sol.MinimumEffort(h) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.MinimumEffort(${javaIntList2D(c.heights)}));`).join("\n")}
    }`;
      run4("path-with-minimum-effort", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 367. Cheapest flight within K stops
    {
      const cases = [
        { n: 4, flights: [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], src: 0, dst: 3, K: 1, exp: 700 },
        { n: 3, flights: [[0, 1, 100], [1, 2, 100], [0, 2, 500]], src: 0, dst: 2, K: 1, exp: 200 },
        { n: 3, flights: [[0, 1, 100], [1, 2, 100], [0, 2, 500]], src: 0, dst: 2, K: 0, exp: 500 },
        { n: 3, flights: [[0, 1, 100]], src: 0, dst: 2, K: 1, exp: -1 },
        { n: 4, flights: [[0, 1, 1], [0, 2, 5], [1, 2, 1], [2, 3, 1]], src: 0, dst: 3, K: 1, exp: 6 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> f = ${cppIntMat(c.flights)};
        cout << sol.CheapestFlight(${c.n}, f, ${c.src}, ${c.dst}, ${c.K}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.CheapestFlight(${c.n}, ${javaIntMat(c.flights)}, ${c.src}, ${c.dst}, ${c.K}));`).join("\n")}
    }`;
      run4("cheapest-flight-within-k-stops", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 368. Minimum multiplications to reach end
    {
      const cases = [
        { arr: [2, 5, 7], start: 3, end: 30, exp: 2 },
        { arr: [3, 4, 65], start: 7, end: 66175, exp: 4 },
        { arr: [3, 4, 65], start: 7, end: 21, exp: 1 },
        { arr: [2, 4], start: 2, end: 3, exp: -1 },
        { arr: [2, 3], start: 5, end: 5, exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << sol.minimumMultiplications(a, ${c.start}, ${c.end}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.minimumMultiplications(${javaIntArr(c.arr)}, ${c.start}, ${c.end}));`).join("\n")}
    }`;
      run4(
        "minimum-multiplications-to-reach-end",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 369. Number of ways to arrive at destination
    {
      const cases = [
        {
          n: 7,
          roads: [[0, 6, 7], [0, 1, 2], [1, 2, 3], [1, 3, 3], [6, 3, 3], [3, 5, 1], [6, 5, 1], [2, 5, 1], [0, 4, 5], [4, 6, 2]],
          exp: 4,
        },
        {
          n: 6,
          roads: [[0, 5, 8], [0, 2, 2], [0, 1, 1], [1, 3, 3], [1, 2, 3], [2, 5, 6], [3, 4, 2], [4, 5, 2]],
          exp: 3,
        },
        { n: 4, roads: [[0, 1, 10], [1, 2, 7], [2, 3, 4], [0, 3, 3]], exp: 1 },
        { n: 1, roads: [], exp: 1 },
        { n: 3, roads: [[0, 1, 1000000000], [1, 2, 1000000000], [0, 2, 2000000000]], exp: 2 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> r = ${cppIntMat(c.roads)};
        cout << sol.countPaths(${c.n}, r) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.countPaths(${c.n}, ${javaIntList2D(c.roads)}));`).join("\n")}
    }`;
      run4(
        "number-of-ways-to-arrive-at-destination",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 370. Bellman ford algorithm
    {
      const cases = [
        {
          V: 6,
          edges: [[3, 2, 6], [5, 3, 1], [0, 1, 5], [1, 5, -3], [1, 2, -2], [3, 4, -2], [2, 4, 3]],
          S: 0,
          exp: [0, 5, 3, 3, 1, 2],
        },
        { V: 2, edges: [[0, 1, 9]], S: 0, exp: [0, 9] },
        { V: 3, edges: [[0, 1, 5], [1, 0, 3], [1, 2, -1], [2, 0, 1]], S: 2, exp: [1, 6, 0] },
        { V: 3, edges: [[0, 1, 2], [1, 2, -4], [2, 0, 1]], S: 0, exp: [-1] },
        { V: 3, edges: [[0, 1, 4]], S: 0, exp: [0, 4, 1000000000] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<vector<int>> e = ${cppIntMat(c.edges)};
        printVec(sol.bellman_ford(${c.V}, e, ${c.S}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
${cases.map((c) => `        System.out.println(fmtArr(Solution.bellman_ford(${c.V}, ${javaArrayList2D(c.edges)}, ${c.S})));`).join("\n")}
    }`;
      run4("bellman-ford-algorithm", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 371. Floyd warshall algorithm
    {
      const cases = [
        {
          matrix: [[0, 2, -1, -1], [1, 0, 3, -1], [-1, -1, 0, 1], [3, 5, 4, 0]],
          exp: [[0, 2, 5, 6], [1, 0, 3, 4], [4, 6, 0, 1], [3, 5, 4, 0]],
        },
        { matrix: [[0, 25], [-1, 0]], exp: [[0, 25], [-1, 0]] },
        { matrix: [[0, 1, 43], [1, 0, 6], [-1, -1, 0]], exp: [[0, 1, 7], [1, 0, 6], [-1, -1, 0]] },
        { matrix: [[0]], exp: [[0]] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<vector<int>> m = ${cppIntMat(c.matrix)};
        sol.shortestDistance(m);
        printMat(m);
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map(
    (c, idx) => `        int[][] m${idx} = ${javaIntMat(c.matrix)};
        sol.shortestDistance(m${idx});
        System.out.println(fmtMat(m${idx}));`
  )
  .join("\n")}
    }`;
      run4("floyd-warshall-algorithm", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 372. Find the city with the smallest number of neighbors
    {
      const cases = [
        { n: 4, m: 4, edges: [[0, 1, 3], [1, 2, 1], [1, 3, 4], [2, 3, 1]], threshold: 4, exp: 3 },
        { n: 3, m: 2, edges: [[0, 1, 1], [0, 2, 3]], threshold: 2, exp: 2 },
        { n: 3, m: 3, edges: [[0, 1, 2], [1, 2, 1], [0, 2, 4]], threshold: 2, exp: 2 },
        { n: 4, m: 0, edges: [], threshold: 1, exp: 3 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> e = ${cppIntMat(c.edges)};
        cout << sol.findCity(${c.n}, ${c.m}, e, ${c.threshold}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.findCity(${c.n}, ${c.m}, ${javaIntMat(c.edges)}, ${c.threshold}));`).join("\n")}
    }`;
      run4(
        "find-the-city-with-the-smallest-number-of-neighbors",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 373. Network Delay Time
    {
      const cases = [
        { times: [[2, 1, 1], [2, 3, 1], [3, 4, 1]], n: 4, k: 2, exp: 2 },
        { times: [[1, 2, 1]], n: 2, k: 1, exp: 1 },
        { times: [[1, 2, 1]], n: 2, k: 2, exp: -1 },
        { times: [[1, 2, 1], [1, 3, 4], [2, 3, 1], [3, 4, 1], [2, 4, 7]], n: 4, k: 1, exp: 3 },
        { times: [], n: 1, k: 1, exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> t = ${cppIntMat(c.times)};
        cout << sol.networkDelayTime(t, ${c.n}, ${c.k}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.networkDelayTime(${javaIntMat(c.times)}, ${c.n}, ${c.k}));`).join("\n")}
    }`;
      run4("network-delay-time", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 374. Swim in Rising Water
    {
      const cases = [
        { grid: [[0, 2], [1, 3]], exp: 3 },
        {
          grid: [
            [0, 1, 2, 3, 4],
            [24, 23, 22, 21, 5],
            [12, 13, 14, 15, 16],
            [11, 17, 18, 19, 20],
            [10, 9, 8, 7, 6],
          ],
          exp: 16,
        },
        { grid: [[6, 1, 4], [2, 7, 3], [0, 5, 8]], exp: 8 },
        { grid: [[7]], exp: 7 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> g = ${cppIntMat(c.grid)};
        cout << sol.swimInWater(g) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.swimInWater(${javaIntMat(c.grid)}));`).join("\n")}
    }`;
      run4("swim-in-rising-water", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    console.log(
      `Batch 19 verification PASSED: ${passedProblems}/20 problems, ${passedChecks} implementation-case assertions (Brute C++, Opt C++, Brute Java, Opt Java).`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

runAll();
