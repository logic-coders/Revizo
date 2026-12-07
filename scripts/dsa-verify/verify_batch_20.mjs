import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_20 } from "../../src/data/dsa/batches/batch-20";

const byId = new Map(DSA_BATCH_20.map((p) => [p.id, p]));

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
#include <iostream>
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
  return execFileSync(binPath, [], { encoding: "utf8", timeout: 20000 });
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
  return execFileSync("java", ["-cp", dir, "Main"], { encoding: "utf8", timeout: 20000 });
}

function cppIntVec(arr) {
  return `{${arr.join(", ")}}`;
}

function cppIntMat(mat) {
  return `{${mat.map((row) => `{${row.join(", ")}}`).join(", ")}}`;
}

function cppStrMat(mat) {
  return `{${mat.map((row) => `{${row.map((s) => JSON.stringify(s)).join(", ")}}`).join(", ")}}`;
}

function javaIntArr(arr) {
  return `new int[]{${arr.join(", ")}}`;
}

function javaIntMat(mat) {
  return `new int[][]{${mat.map((row) => `{${row.join(", ")}}`).join(", ")}}`;
}

function javaIntList2D(edges) {
  const items = edges.map((e) => `Arrays.asList(${e.join(", ")})`);
  return `Arrays.asList(${items.join(", ")})`;
}

function javaStrList2D(mat) {
  const items = mat.map((row) => `Arrays.asList(${row.map((s) => JSON.stringify(s)).join(", ")})`);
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
    static String fmtList2D(List<List<Integer>> mat) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < mat.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(fmtList(mat.get(i)));
        }
        sb.append("]");
        return sb.toString();
    }
    static String fmtStrList2D(List<List<String>> mat) {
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

function runAll() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch20-"));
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

    // 375. Disjoint Set
    {
      const cases = [
        {
          n: 5,
          ops: [
            ["unionByRank", 0, 1],
            ["unionBySize", 2, 3],
            ["find", 0, 1],
            ["find", 0, 3],
          ],
          exp: [true, false],
        },
        {
          n: 3,
          ops: [
            ["unionBySize", 0, 1],
            ["unionBySize", 1, 2],
            ["find", 0, 2],
            ["find", 0, 1],
          ],
          exp: [true, true],
        },
        {
          n: 5,
          ops: [
            ["unionByRank", 0, 1],
            ["unionBySize", 3, 4],
            ["unionByRank", 1, 2],
            ["unionByRank", 0, 2],
            ["unionBySize", 2, 2],
            ["find", 0, 2],
            ["find", 1, 3],
            ["unionBySize", 2, 4],
            ["find", 0, 3],
          ],
          exp: [true, false, true],
        },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        DisjointSet ds(${c.n});
        vector<int> out;
${c.ops
  .map(([fn, u, v]) =>
    fn === "find" ? `        out.push_back(ds.find(${u}, ${v}) ? 1 : 0);` : `        ds.${fn}(${u}, ${v});`
  )
  .join("\n")}
        printVec(out);
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
${cases
  .map(
    (c, idx) => `        DisjointSet ds${idx} = new DisjointSet(${c.n});
        List<Integer> out${idx} = new ArrayList<>();
${c.ops
  .map(([fn, u, v]) =>
    fn === "find" ? `        out${idx}.add(ds${idx}.find(${u}, ${v}) ? 1 : 0);` : `        ds${idx}.${fn}(${u}, ${v});`
  )
  .join("\n")}
        System.out.println(fmtList(out${idx}));`
  )
  .join("\n")}
    }`;
      run4(
        "disjoint-set-",
        cppMain,
        javaMain,
        (actual, c, label) => {
          assert.deepEqual(
            actual.map((x) => x === 1),
            c.exp,
            label
          );
        },
        cases
      );
    }

    // 376. Find the MST weight
    {
      const buildAdj = (V, edges) => {
        const adj = Array.from({ length: V }, () => []);
        for (const [u, v, w] of edges) {
          adj[u].push([v, w]);
          adj[v].push([u, w]);
        }
        return adj;
      };
      const cases = [
        { V: 4, edges: [[0, 1, 1], [1, 2, 2], [2, 3, 3], [0, 3, 4]], exp: 6 },
        { V: 3, edges: [[0, 1, 5], [1, 2, 10], [2, 0, 15]], exp: 15 },
        { V: 2, edges: [[0, 1, 7], [0, 1, 3]], exp: 3 },
        { V: 5, edges: [[0, 1, 2], [0, 3, 6], [1, 2, 3], [1, 3, 8], [1, 4, 5], [2, 4, 7], [3, 4, 9]], exp: 16 },
      ].map((c) => ({ ...c, adj: buildAdj(c.V, c.edges) }));

      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> adj[${c.V}];
${c.adj.map((nbrs, u) => `        adj[${u}] = ${cppIntMat(nbrs)};`).join("\n")}
        cout << sol.spanningTree(${c.V}, adj) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map(
    (c, idx) => `        List<List<List<Integer>>> adj${idx} = new ArrayList<>();
${c.adj
  .map(
    (nbrs) =>
      `        adj${idx}.add(Arrays.asList(${nbrs.map(([v, w]) => `Arrays.asList(${v}, ${w})`).join(", ")}));`
  )
  .join("\n")}
        System.out.println(sol.spanningTree(${c.V}, adj${idx}));`
  )
  .join("\n")}
    }`;
      run4("find-the-mst-weight", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 377. Number of operations to make network connected
    {
      const cases = [
        { n: 4, edges: [[0, 1], [0, 2], [1, 2]], exp: 1 },
        { n: 9, edges: [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [4, 5], [5, 6], [7, 8]], exp: 2 },
        { n: 4, edges: [[0, 1]], exp: -1 },
        { n: 4, edges: [[0, 1], [1, 2], [2, 3]], exp: 0 },
        { n: 1, edges: [], exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> e = ${cppIntMat(c.edges)};
        cout << sol.solve(${c.n}, e) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.solve(${c.n}, ${javaIntMat(c.edges)}));`).join("\n")}
    }`;
      run4(
        "number-of-operations-to-make-network-connected",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 378. Accounts merge
    {
      const cases = [
        {
          accounts: [
            ["John", "johnsmith@mail.com", "john_newyork@mail.com"],
            ["John", "johnsmith@mail.com", "john00@mail.com"],
            ["Mary", "mary@mail.com"],
            ["John", "johnnybravo@mail.com"],
          ],
          exp: [
            ["John", "john00@mail.com", "john_newyork@mail.com", "johnsmith@mail.com"],
            ["Mary", "mary@mail.com"],
            ["John", "johnnybravo@mail.com"],
          ],
        },
        {
          accounts: [
            ["John", "j1@com", "j2@com", "j3@com"],
            ["John", "j4@com"],
            ["Raj", "r1@com", "r2@com"],
            ["John", "j1@com", "j5@com"],
            ["Raj", "r2@com", "r3@com"],
            ["Mary", "m1@com"],
          ],
          exp: [
            ["John", "j1@com", "j2@com", "j3@com", "j5@com"],
            ["John", "j4@com"],
            ["Raj", "r1@com", "r2@com", "r3@com"],
            ["Mary", "m1@com"],
          ],
        },
        {
          accounts: [
            ["Alice", "a1@m.com", "a2@m.com"],
            ["Alice", "a2@m.com", "a3@m.com"],
            ["Alice", "a3@m.com", "a4@m.com", "a4@m.com"],
          ],
          exp: [["Alice", "a1@m.com", "a2@m.com", "a3@m.com", "a4@m.com"]],
        },
      ];
      const norm = (groups) =>
        groups
          .map((g) => {
            const [name, ...emails] = g;
            const sorted = [...emails].sort();
            assert.deepEqual(emails, sorted, "emails inside merged account must be sorted");
            return [name, ...emails];
          })
          .sort((a, b) => a.join("\0").localeCompare(b.join("\0")));

      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printStrMat(sol.accountsMerge(${cppStrMat(c.accounts)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
${cases.map((c) => `        System.out.println(fmtStrList2D(Solution.accountsMerge(${javaStrList2D(c.accounts)})));`).join("\n")}
    }`;
      run4(
        "accounts-merge",
        cppMain,
        javaMain,
        (actual, c, label) => assert.deepEqual(norm(actual), norm(c.exp), label),
        cases
      );
    }

    // 379. Number of islands II
    {
      const cases = [
        { n: 4, m: 5, A: [[1, 1], [0, 1], [3, 3], [3, 4]], exp: [1, 1, 2, 2] },
        {
          n: 4,
          m: 5,
          A: [[0, 0], [0, 0], [1, 1], [1, 0], [0, 1], [0, 3], [1, 3], [0, 4], [3, 2], [2, 2], [1, 2], [0, 2]],
          exp: [1, 1, 2, 1, 1, 2, 2, 2, 3, 3, 1, 1],
        },
        { n: 2, m: 2, A: [[0, 0], [0, 1], [1, 0], [1, 1]], exp: [1, 1, 1, 1] },
        { n: 3, m: 3, A: [[0, 1], [1, 0], [2, 1], [1, 2], [1, 1]], exp: [1, 2, 3, 4, 1] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<vector<int>> A = ${cppIntMat(c.A)};
        printVec(sol.numOfIslands(${c.n}, ${c.m}, A));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtList(sol.numOfIslands(${c.n}, ${c.m}, ${javaIntMat(c.A)})));`).join("\n")}
    }`;
      run4(
        "number-of-islands-ii",
        cppMain,
        javaMain,
        (actual, c, label) => assert.deepEqual(actual, c.exp, label),
        cases
      );
    }

    // 380. Making a large island
    {
      const cases = [
        { grid: [[1, 0], [0, 1]], exp: 3 },
        { grid: [[1, 1], [1, 1]], exp: 4 },
        { grid: [[1, 1], [1, 0]], exp: 4 },
        { grid: [[0, 0], [0, 0]], exp: 1 },
        {
          grid: [
            [1, 1, 1],
            [1, 0, 1],
            [0, 0, 0],
          ],
          exp: 6,
        },
        { grid: [[1]], exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> g = ${cppIntMat(c.grid)};
        cout << sol.largestIsland(g) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.largestIsland(${javaIntMat(c.grid)}));`).join("\n")}
    }`;
      run4(
        "making-a-large-island",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 381. Most stones removed with same row or column
    {
      const cases = [
        { stones: [[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 2]], exp: 5 },
        { stones: [[0, 0], [0, 2], [1, 3], [3, 1], [3, 2], [4, 3]], exp: 4 },
        { stones: [[0, 0], [0, 2]], exp: 1 },
        { stones: [[0, 0]], exp: 0 },
        { stones: [[0, 0], [1, 1], [2, 2]], exp: 0 },
        { stones: [[10000, 10000], [10000, 0], [5, 0]], exp: 2 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> s = ${cppIntMat(c.stones)};
        cout << sol.maxRemove(s, ${c.stones.length}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.maxRemove(${javaIntMat(c.stones)}, ${c.stones.length}));`).join("\n")}
    }`;
      run4(
        "most-stones-removed-with-same-row-or-column",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 382. Kosaraju's algorithm
    {
      const cases = [
        { V: 5, adj: [[2, 3], [0], [1], [4], []], exp: 3 },
        { V: 8, adj: [[1], [2], [0, 3], [4], [5, 7], [6], [4, 7], []], exp: 4 },
        { V: 3, adj: [[1], [2], []], exp: 3 },
        { V: 1, adj: [[]], exp: 1 },
        { V: 4, adj: [[1], [0], [3], [2]], exp: 2 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> adj[${c.V}];
${c.adj.map((nbrs, u) => `        adj[${u}] = ${cppIntVec(nbrs)};`).join("\n")}
        cout << sol.kosaraju(${c.V}, adj) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map(
    (c, idx) => `        ArrayList<ArrayList<Integer>> adj${idx} = new ArrayList<>();
${c.adj.map((nbrs) => `        adj${idx}.add(new ArrayList<>(Arrays.asList(${nbrs.join(", ")})));`).join("\n")}
        System.out.println(sol.kosaraju(${c.V}, adj${idx}));`
  )
  .join("\n")}
    }`;
      run4("kosaraju's-algorithm", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 383. Bridges in graph
    {
      const cases = [
        { V: 4, E: [[0, 1], [1, 2], [2, 0], [1, 3]], exp: [[1, 3]] },
        { V: 3, E: [[0, 1], [1, 2], [2, 0]], exp: [] },
        { V: 2, E: [[0, 1]], exp: [[0, 1]] },
        { V: 6, E: [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 3]], exp: [[1, 3]] },
        { V: 4, E: [[0, 1], [1, 2], [2, 3]], exp: [[0, 1], [1, 2], [2, 3]] },
      ];
      const norm = (edges) =>
        edges
          .map(([a, b]) => (a < b ? [a, b] : [b, a]))
          .sort((x, y) => x[0] - y[0] || x[1] - y[1]);

      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<vector<int>> E = ${cppIntMat(c.E)};
        printMat(sol.criticalConnections(${c.V}, E));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtList2D(sol.criticalConnections(${c.V}, ${javaIntList2D(c.E)})));`)
  .join("\n")}
    }`;
      run4(
        "bridges-in-graph",
        cppMain,
        javaMain,
        (actual, c, label) => assert.deepEqual(norm(actual), norm(c.exp), label),
        cases
      );
    }

    // 384. Articulation point in graph
    {
      const cases = [
        { n: 7, adj: [[1, 2, 3], [0], [0, 3, 4, 5], [2, 0], [2, 6], [2, 6], [4, 5]], exp: [0, 2] },
        { n: 5, adj: [[1], [0, 4], [3, 4], [2, 4], [1, 2, 3]], exp: [1, 4] },
        { n: 3, adj: [[1, 2], [0, 2], [0, 1]], exp: [-1] },
        { n: 5, adj: [[0, 1], [0, 2], [1, 3], [2], []], exp: [1, 2] }, // self-loop at 0 + disconnected isolated node 4
        { n: 1, adj: [[]], exp: [-1] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<int> adj[${c.n}];
${c.adj.map((nbrs, u) => `        adj[${u}] = ${cppIntVec(nbrs)};`).join("\n")}
        printVec(sol.articulationPoints(${c.n}, adj));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map(
    (c, idx) => `        ArrayList<ArrayList<Integer>> adj${idx} = new ArrayList<>();
${c.adj.map((nbrs) => `        adj${idx}.add(new ArrayList<>(Arrays.asList(${nbrs.join(", ")})));`).join("\n")}
        System.out.println(fmtList(sol.articulationPoints(${c.n}, adj${idx})));`
  )
  .join("\n")}
    }`;
      run4(
        "articulation-point-in-graph",
        cppMain,
        javaMain,
        (actual, c, label) => assert.deepEqual(actual, c.exp, label),
        cases
      );
    }

    // 385. Climbing stairs
    {
      const cases = [
        { n: 2, exp: 2 },
        { n: 3, exp: 3 },
        { n: 1, exp: 1 },
        { n: 5, exp: 8 },
        { n: 20, exp: 10946 },
      ];
      const cppMain = cases.map((c) => `    { Solution sol; cout << sol.climbStairs(${c.n}) << "\\n"; }`).join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.climbStairs(${c.n}));`).join("\n")}
    }`;
      run4("climbing-stairs", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 386. Frog Jump
    {
      const cases = [
        { heights: [2, 1, 3, 5, 4], exp: 2 },
        { heights: [7, 5, 1, 2, 6], exp: 9 },
        { heights: [3, 10, 3, 11, 3], exp: 0 },
        { heights: [10], exp: 0 },
        { heights: [10, 20, 30, 10], exp: 20 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> h = ${cppIntVec(c.heights)};
        cout << sol.frogJump(h) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.frogJump(${javaIntArr(c.heights)}));`).join("\n")}
    }`;
      run4("frog-jump", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 387. Frog jump with K distances
    {
      const cases = [
        { heights: [10, 5, 20, 0, 15], k: 2, exp: 15 },
        { heights: [15, 4, 1, 14, 15], k: 3, exp: 2 },
        { heights: [15, 4, 1, 14, 15], k: 4, exp: 0 },
        { heights: [42], k: 3, exp: 0 },
        { heights: [10, 20, 10], k: 1, exp: 20 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> h = ${cppIntVec(c.heights)};
        cout << sol.frogJump(h, ${c.k}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.frogJump(${javaIntArr(c.heights)}, ${c.k}));`).join("\n")}
    }`;
      run4(
        "frog-jump-with-k-distances",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 388. Maximum sum of non adjacent elements
    {
      const cases = [
        { nums: [1, 2, 4], exp: 5 },
        { nums: [2, 1, 4, 9], exp: 11 },
        { nums: [1, 7, 16, 8], exp: 17 },
        { nums: [2, 1, 1, 2], exp: 4 },
        { nums: [9], exp: 9 },
        { nums: [0, 0, 0], exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.nums)};
        cout << sol.nonAdjacent(a) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.nonAdjacent(${javaIntArr(c.nums)}));`).join("\n")}
    }`;
      run4(
        "maximum-sum-of-non-adjacent-elements",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 389. House robber
    {
      const cases = [
        { money: [2, 1, 4, 9], exp: 10 },
        { money: [1, 5, 2, 1, 6], exp: 11 },
        { money: [9, 4, 1, 8], exp: 12 },
        { money: [7], exp: 7 },
        { money: [5, 9], exp: 9 },
        { money: [1, 2, 3, 1], exp: 4 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> m = ${cppIntVec(c.money)};
        cout << sol.houseRobber(m) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.houseRobber(${javaIntArr(c.money)}));`).join("\n")}
    }`;
      run4("house-robber", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 390. Ninja's training
    {
      const cases = [
        { matrix: [[10, 40, 70], [20, 50, 80], [30, 60, 90]], exp: 210 },
        { matrix: [[70, 40, 10], [180, 20, 5], [200, 60, 30]], exp: 290 },
        { matrix: [[20, 10, 10], [20, 10, 10], [20, 30, 10]], exp: 60 },
        { matrix: [[5, 100, 30]], exp: 100 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> mat = ${cppIntMat(c.matrix)};
        cout << sol.ninjaTraining(mat) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.ninjaTraining(${javaIntMat(c.matrix)}));`).join("\n")}
    }`;
      run4("ninja's-training", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 391. Grid unique paths
    {
      const cases = [
        { m: 3, n: 2, exp: 3 },
        { m: 2, n: 4, exp: 4 },
        { m: 3, n: 3, exp: 6 },
        { m: 1, n: 5, exp: 1 },
        { m: 1, n: 1, exp: 1 },
        { m: 7, n: 3, exp: 28 },
      ];
      const cppMain = cases
        .map((c) => `    { Solution sol; cout << sol.uniquePaths(${c.m}, ${c.n}) << "\\n"; }`)
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.uniquePaths(${c.m}, ${c.n}));`).join("\n")}
    }`;
      run4("grid-unique-paths", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 392. Unique paths II
    {
      const cases = [
        { matrix: [[0, 0, 0], [0, 1, 0], [0, 0, 0]], exp: 2 },
        { matrix: [[0, 0, 0], [0, 0, 1], [0, 1, 0]], exp: 0 },
        { matrix: [[0, 0, 0, 0], [0, 0, 1, 0]], exp: 1 },
        { matrix: [[1, 0], [0, 0]], exp: 0 },
        { matrix: [[0, 0], [0, 1]], exp: 0 },
        { matrix: [[0]], exp: 1 },
        { matrix: [[1]], exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> mat = ${cppIntMat(c.matrix)};
        cout << sol.uniquePathsWithObstacles(mat) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.uniquePathsWithObstacles(${javaIntMat(c.matrix)}));`).join("\n")}
    }`;
      run4("unique-paths-ii", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 393. Minimum Falling Path Sum
    {
      const cases = [
        { matrix: [[1, 2, 10, 4], [100, 3, 2, 1], [1, 1, 20, 2], [1, 2, 2, 1]], exp: 6 },
        { matrix: [[1, 4, 3, 1], [2, 3, -1, -1], [1, 1, -1, 8]], exp: -1 },
        { matrix: [[4, 3, 4], [4, 5, 1], [4, 6, 2], [4, 1, 4]], exp: 7 },
        { matrix: [[5, -2, 8]], exp: -2 },
        { matrix: [[2], [3], [4]], exp: 9 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> mat = ${cppIntMat(c.matrix)};
        cout << sol.minFallingPathSum(mat) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.minFallingPathSum(${javaIntMat(c.matrix)}));`).join("\n")}
    }`;
      run4(
        "minimum-falling-path-sum",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 394. Triangle
    {
      const cases = [
        { triangle: [[1], [1, 2], [1, 2, 4]], exp: 3 },
        { triangle: [[1], [4, 7], [4, 10, 50], [-50, 5, 6, -100]], exp: -42 },
        { triangle: [[3], [-1, 3], [-3, 2, 4], [8, 8, 1, -4]], exp: 5 },
        { triangle: [[-10]], exp: -10 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> tri = ${cppIntMat(c.triangle)};
        cout << sol.minTriangleSum(tri) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.minTriangleSum(${javaIntMat(c.triangle)}));`).join("\n")}
    }`;
      run4("triangle", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    console.log(
      `Batch 20 verification PASSED: ${passedProblems}/20 problems, ${passedChecks} implementation-case assertions (Brute C++, Opt C++, Brute Java, Opt Java).`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

runAll();
