import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_12 } from "../../src/data/dsa/batches/batch-12";

const byId = new Map(DSA_BATCH_12.map((p) => [p.id, p]));

const cppIntLiteral = (n) => (n === -2147483648 ? "(-2147483647 - 1)" : String(n));
const cpp1D = (arr) => `{${arr.map(cppIntLiteral).join(", ")}}`;
const cpp2D = (mat) => `{${mat.map((r) => cpp1D(r)).join(", ")}}`;
const cpp1DLL = (arr) => `{${arr.map((n) => `${n}LL`).join(", ")}}`;
const java1D = (arr) => `new int[]{${arr.join(", ")}}`;
const java2D = (mat) => `new int[][]{${mat.map((r) => java1D(r)).join(", ")}}`;
const cppStr = (s) => JSON.stringify(s);
const javaStr = (s) => JSON.stringify(s);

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
#include <iomanip>
#include <iostream>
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

function compileAndRunJava(workDir, tag, solutionCode, mainBody) {
  const dir = path.join(workDir, `java_${tag}`);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, "Main.java");
  const normalized = solutionCode.replace(/^import\s+java\.util\.\*;\s*/m, "");
  const src = `import java.util.*;

${normalized}

public class Main {
    public static void main(String[] args) {
${mainBody}
    }
}
`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("javac", [filePath], { stdio: ["ignore", "pipe", "pipe"] });
  return execFileSync("java", ["-cp", dir, "Main"], { encoding: "utf8", timeout: 15000 });
}

const cppPrintVec = `
    auto printVec = [](const vector<int>& v) {
        cout << "[";
        for (size_t i = 0; i < v.size(); ++i) {
            if (i) cout << ",";
            cout << v[i];
        }
        cout << "]\\n";
    };
`;

const cppPrintVec2D = `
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
`;

const javaPrintArr = `
        java.util.function.Consumer<int[]> printArr = (arr) -> {
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < arr.length; i++) {
                if (i > 0) sb.append(",");
                sb.append(arr[i]);
            }
            sb.append("]");
            System.out.println(sb.toString());
        };
`;

const javaPrintMat = `
        java.util.function.Consumer<int[][]> printMat = (mat) -> {
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < mat.length; i++) {
                if (i > 0) sb.append(",");
                sb.append("[");
                for (int j = 0; j < mat[i].length; j++) {
                    if (j > 0) sb.append(",");
                    sb.append(mat[i][j]);
                }
                sb.append("]");
            }
            sb.append("]");
            System.out.println(sb.toString());
        };
`;

const javaPrintList2D = `
        java.util.function.Consumer<List<List<Integer>>> printList2D = (mat) -> {
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < mat.size(); i++) {
                if (i > 0) sb.append(",");
                sb.append("[");
                for (int j = 0; j < mat.get(i).size(); j++) {
                    if (j > 0) sb.append(",");
                    sb.append(mat.get(i).get(j));
                }
                sb.append("]");
            }
            sb.append("]");
            System.out.println(sb.toString());
        };
`;

const SPECS = [
  // #217
  {
    id: "single-number---iii",
    cases: [
      { label: "Sample 1", nums: [1, 2, 1, 3, 5, 2], expected: [3, 5] },
      { label: "Sample 2", nums: [-1, 0], expected: [-1, 0] },
      { label: "Sample 3", nums: [1, 9, 1, 2, 8, 2], expected: [8, 9] },
      { label: "Edge INT_MIN & INT_MAX", nums: [-2147483648, 2147483647, 5, 5], expected: [-2147483648, 2147483647] },
      { label: "Edge INT_MIN & 0", nums: [0, -2147483648, 7, 7], expected: [-2147483648, 0] },
      { label: "Edge negatives", nums: [-10, -20, -10, -5], expected: [-20, -5] },
    ],
    cppMain: (cases) =>
      cppPrintVec +
      cases
        .map(
          (c) => `    { vector<int> a = ${cpp1D(c.nums)}; Solution sol; printVec(sol.singleNumber(a)); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      javaPrintArr +
      cases
        .map(
          (c) => `        { int[] a = ${java1D(c.nums)}; Solution sol = new Solution(); printArr.accept(sol.singleNumber(a)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #218
  {
    id: "divide-two-numbers-without-multiplication-and-division",
    cases: [
      { label: "Sample 1", dividend: 10, divisor: 3, expected: 3 },
      { label: "Sample 2", dividend: 7, divisor: -3, expected: -2 },
      { label: "Sample 3", dividend: 15, divisor: -5, expected: -3 },
      { label: "Edge INT_MIN / -1", dividend: -2147483648, divisor: -1, expected: 2147483647 },
      { label: "Edge INT_MIN / INT_MIN", dividend: -2147483648, divisor: -2147483648, expected: 1 },
      { label: "Edge INT_MAX / INT_MIN", dividend: 2147483647, divisor: -2147483648, expected: 0 },
      { label: "Edge INT_MIN / 100000", dividend: -2147483648, divisor: 100000, expected: -21474 },
      { label: "Edge INT_MAX / 100000", dividend: 2147483647, divisor: 100000, expected: 21474 },
      { label: "Edge 0 / -5", dividend: 0, divisor: -5, expected: 0 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { Solution sol; cout << sol.divide(${cppIntLiteral(c.dividend)}, ${cppIntLiteral(c.divisor)}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { Solution sol = new Solution(); System.out.println(sol.divide(${c.dividend}, ${c.divisor})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #219
  {
    id: "power-set-bit-manipulation",
    cases: [
      {
        label: "Sample 1",
        nums: [1, 2, 3],
        expected: [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]],
      },
      {
        label: "Sample 2",
        nums: [1, 2],
        expected: [[], [1], [1, 2], [2]],
      },
      { label: "Sample 3", nums: [0], expected: [[], [0]] },
      {
        label: "Edge negatives",
        nums: [-10, 0, 10],
        expected: [[], [-10], [-10, 0], [-10, 0, 10], [-10, 10], [0], [0, 10], [10]],
      },
    ],
    cppMain: (cases) =>
      cppPrintVec2D +
      cases
        .map(
          (c) => `    {
        vector<int> a = ${cpp1D(c.nums)};
        Solution sol;
        auto res = sol.powerSet(a);
        sort(res.begin(), res.end());
        printVec2D(res);
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      javaPrintList2D +
      cases
        .map(
          (c) => `        {
            int[] a = ${java1D(c.nums)};
            Solution sol = new Solution();
            List<List<Integer>> res = new ArrayList<>(sol.powerSet(a));
            res.sort((x, y) -> {
                int len = Math.min(x.size(), y.size());
                for (int i = 0; i < len; i++) {
                    int cmp = Integer.compare(x.get(i), y.get(i));
                    if (cmp != 0) return cmp;
                }
                return Integer.compare(x.size(), y.size());
            });
            printList2D.accept(res);
        }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #220
  {
    id: "xor-of-numbers-in-a-given-range",
    cases: [
      { label: "Sample 1 (3..5)", l: 3, r: 5, expected: 2 },
      { label: "Sample 2 (1..3)", l: 1, r: 3, expected: 0 },
      { label: "Sample 3 (4..10)", l: 4, r: 10, expected: 11 },
      { label: "Edge L=R=1", l: 1, r: 1, expected: 1 },
      { label: "Edge L=R=5", l: 5, r: 5, expected: 5 },
      { label: "Edge 1..4", l: 1, r: 4, expected: 4 },
      { label: "Edge 1000..1007", l: 1000, r: 1007, expected: 0 },
    ],
    cppMain: (cases) =>
      cases
        .map((c) => `    { Solution sol; cout << sol.findRangeXOR(${c.l}, ${c.r}) << "\\n"; }`)
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map((c) => `        { Solution sol = new Solution(); System.out.println(sol.findRangeXOR(${c.l}, ${c.r})); }`)
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #221
  {
    id: "assign-cookies",
    cases: [
      { label: "Sample 1", s: [1, 2, 3], c: [1, 1], expected: 1 },
      { label: "Sample 2", s: [1, 2], c: [1, 2, 3], expected: 2 },
      { label: "Sample 3", s: [4, 5, 1], c: [6, 4, 2], expected: 3 },
      { label: "Edge empty cookies", s: [1, 2], c: [], expected: 0 },
      { label: "Edge none satisfied", s: [10, 9, 8], c: [5, 6, 7], expected: 0 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> st = ${cpp1D(c.s)}; vector<int> ck = ${cpp1D(c.c)}; Solution sol; cout << sol.findMaximumCookieStudents(st, ck) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] st = ${java1D(c.s)}; int[] ck = ${java1D(c.c)}; Solution sol = new Solution(); System.out.println(sol.findMaximumCookieStudents(st, ck)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #222
  {
    id: "lemonade-change",
    cases: [
      { label: "Sample 1", bills: [5, 5, 10, 5, 20], expected: true },
      { label: "Sample 2", bills: [5, 5, 10, 10, 20], expected: false },
      { label: "Sample 3", bills: [5, 5, 10, 20], expected: true },
      { label: "Edge starts with 10", bills: [10, 5], expected: false },
      { label: "Edge 20 via 3x5", bills: [5, 5, 5, 20], expected: true },
      { label: "Edge empty", bills: [], expected: true },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> b = ${cpp1D(c.bills)}; Solution sol; cout << (sol.lemonadeChange(b) ? "true" : "false") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] b = ${java1D(c.bills)}; Solution sol = new Solution(); System.out.println(sol.lemonadeChange(b)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #223
  {
    id: "fractional-knapsack",
    cases: [
      { label: "Sample 1", val: [60, 100, 120], wt: [10, 20, 30], cap: 50, expected: 240.0 },
      { label: "Sample 2", val: [60, 100], wt: [10, 20], cap: 50, expected: 160.0 },
      { label: "Sample 3", val: [10, 20, 30], wt: [5, 10, 15], cap: 100, expected: 60.0 },
      { label: "Edge fractional", val: [10, 20], wt: [3, 7], cap: 5, expected: 10 + (2 / 7) * 20 },
      { label: "Edge zero cap", val: [50, 20], wt: [10, 5], cap: 0, expected: 0.0 },
    ],
    cppMain: (cases) =>
      `    cout << fixed << setprecision(9);\n` +
      cases
        .map(
          (c) =>
            `    { vector<long long> v = ${cpp1DLL(c.val)}; vector<long long> w = ${cpp1DLL(c.wt)}; Solution sol; cout << sol.fractionalKnapsack(v, w, ${c.cap}LL) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] v = ${java1D(c.val)}; int[] w = ${java1D(c.wt)}; Solution sol = new Solution(); System.out.printf(Locale.US, "%.9f%n", sol.fractionalKnapsack(v, w, ${c.cap}L)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => Math.abs(actual - c.expected) <= 1e-6,
    equiv: (a, b) => Math.abs(a - b) <= 1e-6,
  },

  // #224
  {
    id: "jump-game---i",
    cases: [
      { label: "Sample 1", nums: [2, 3, 1, 1, 4], expected: true },
      { label: "Sample 2", nums: [3, 2, 1, 0, 4], expected: false },
      { label: "Sample 3", nums: [5, 3, 2, 1, 0], expected: true },
      { label: "Edge single zero", nums: [0], expected: true },
      { label: "Edge two stuck", nums: [0, 1], expected: false },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> a = ${cpp1D(c.nums)}; Solution sol; cout << (sol.canJump(a) ? "true" : "false") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] a = ${java1D(c.nums)}; Solution sol = new Solution(); System.out.println(sol.canJump(a)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #225
  {
    id: "shortest-job-first",
    cases: [
      { label: "Sample 1", bt: [4, 1, 3, 7, 2], expected: 4 },
      { label: "Sample 2", bt: [1, 2, 3, 4], expected: 2 },
      { label: "Sample 3", bt: [9, 3, 1, 8, 2], expected: 4 },
      { label: "Edge single", bt: [10], expected: 0 },
      { label: "Edge equal", bt: [5, 5, 5], expected: 5 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> a = ${cpp1D(c.bt)}; Solution sol; cout << sol.solve(a) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        { int[] a = ${java1D(c.bt)}; Solution sol = new Solution(); System.out.println(sol.solve(a)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #226
  {
    id: "job-sequencing-problem",
    cases: [
      { label: "Sample 1", jobs: [[1, 4, 20], [2, 1, 10], [3, 1, 40], [4, 1, 30]], expected: [2, 60] },
      { label: "Sample 2", jobs: [[1, 2, 100], [2, 1, 19], [3, 2, 27], [4, 1, 25], [5, 1, 15]], expected: [2, 127] },
      { label: "Sample 3", jobs: [[1, 1, 100], [2, 2, 200], [3, 3, 300], [4, 4, 400]], expected: [4, 1000] },
      { label: "Edge large deadline", jobs: [[1, 100, 50], [2, 100, 60]], expected: [2, 110] },
    ],
    cppMain: (cases) =>
      cppPrintVec +
      cases
        .map(
          (c) =>
            `    { vector<vector<int>> j = ${cpp2D(c.jobs)}; Solution sol; printVec(sol.JobScheduling(j)); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      javaPrintArr +
      cases
        .map(
          (c) =>
            `        { int[][] j = ${java2D(c.jobs)}; Solution sol = new Solution(); printArr.accept(sol.JobScheduling(j)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #227
  {
    id: "n-meetings-in-one-room",
    cases: [
      { label: "Sample 1", s: [1, 3, 0, 5, 8, 5], e: [2, 4, 6, 7, 9, 9], expected: 4 },
      { label: "Sample 2", s: [10, 12, 20], e: [20, 25, 30], expected: 1 },
      { label: "Sample 3", s: [1, 4, 6, 9], e: [2, 5, 7, 12], expected: 4 },
      { label: "Edge single", s: [5], e: [10], expected: 1 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> st = ${cpp1D(c.s)}; vector<int> en = ${cpp1D(c.e)}; Solution sol; cout << sol.maxMeetings(st, en) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] st = ${java1D(c.s)}; int[] en = ${java1D(c.e)}; Solution sol = new Solution(); System.out.println(sol.maxMeetings(st, en)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #228
  {
    id: "non-overlapping-intervals",
    cases: [
      { label: "Sample 1", intervals: [[1, 2], [2, 3], [3, 4], [1, 3]], expected: 1 },
      { label: "Sample 2", intervals: [[1, 3], [1, 4], [3, 5], [3, 4], [4, 5]], expected: 2 },
      { label: "Sample 3", intervals: [[1, 10], [1, 4], [3, 8], [3, 4], [4, 5]], expected: 3 },
      { label: "Edge negatives", intervals: [[-5, -2], [-3, 0], [0, 2]], expected: 1 },
      { label: "Edge single", intervals: [[1, 5]], expected: 0 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<vector<int>> iv = ${cpp2D(c.intervals)}; Solution sol; cout << sol.MaximumNonOverlappingIntervals(iv) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[][] iv = ${java2D(c.intervals)}; Solution sol = new Solution(); System.out.println(sol.MaximumNonOverlappingIntervals(iv)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #229
  {
    id: "insert-interval",
    cases: [
      { label: "Sample 1", intervals: [[1, 3], [6, 9]], nw: [2, 5], expected: [[1, 5], [6, 9]] },
      { label: "Sample 2", intervals: [[1, 2], [3, 5], [6, 7], [8, 10]], nw: [4, 8], expected: [[1, 2], [3, 10]] },
      { label: "Sample 3", intervals: [[1, 2], [3, 5], [6, 7], [8, 10]], nw: [1, 8], expected: [[1, 10]] },
      { label: "Edge empty", intervals: [], nw: [5, 7], expected: [[5, 7]] },
      { label: "Edge prepend", intervals: [[3, 5], [8, 10]], nw: [1, 2], expected: [[1, 2], [3, 5], [8, 10]] },
    ],
    cppMain: (cases) =>
      cppPrintVec2D +
      cases
        .map(
          (c) =>
            `    { vector<vector<int>> iv = ${cpp2D(c.intervals)}; vector<int> nw = ${cpp1D(c.nw)}; Solution sol; printVec2D(sol.insertNewInterval(iv, nw)); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      javaPrintMat +
      cases
        .map(
          (c) =>
            `        { int[][] iv = ${java2D(c.intervals)}; int[] nw = ${java1D(c.nw)}; Solution sol = new Solution(); printMat.accept(sol.insertNewInterval(iv, nw)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #230
  {
    id: "merge-intervals",
    cases: [
      { label: "Sample 1", intervals: [[1, 3], [2, 6], [8, 10], [15, 18]], expected: [[1, 6], [8, 10], [15, 18]] },
      { label: "Sample 2", intervals: [[1, 4], [4, 5]], expected: [[1, 5]] },
      { label: "Sample 3", intervals: [[1, 4], [5, 6]], expected: [[1, 4], [5, 6]] },
      { label: "Edge unsorted & nested", intervals: [[5, 10], [1, 3], [2, 6], [6, 7]], expected: [[1, 10]] },
      { label: "Edge single", intervals: [[4, 4]], expected: [[4, 4]] },
    ],
    cppMain: (cases) =>
      cppPrintVec2D +
      cases
        .map(
          (c) => `    {
        vector<vector<int>> iv = ${cpp2D(c.intervals)};
        Solution sol;
        auto res = sol.mergeIntervals(iv);
        sort(res.begin(), res.end());
        printVec2D(res);
    }`
        )
        .join("\n"),
    javaMain: (cases) =>
      javaPrintList2D +
      cases
        .map(
          (c) => `        {
            int[][] raw = ${java2D(c.intervals)};
            List<List<Integer>> iv = new ArrayList<>();
            for (int[] row : raw) iv.add(Arrays.asList(row[0], row[1]));
            Solution sol = new Solution();
            List<List<Integer>> res = new ArrayList<>(sol.merge(iv));
            res.sort((a, b) -> {
                int cmp = Integer.compare(a.get(0), b.get(0));
                return cmp != 0 ? cmp : Integer.compare(a.get(1), b.get(1));
            });
            printList2D.accept(res);
        }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #231
  {
    id: "minimum-number-of-platforms-required-for-a-railway",
    cases: [
      {
        label: "Sample 1",
        arr: [900, 940, 950, 1100, 1500, 1800],
        dep: [910, 1200, 1120, 1130, 1900, 2000],
        expected: 3,
      },
      { label: "Sample 2", arr: [900, 1100, 1235], dep: [1000, 1200, 1240], expected: 1 },
      { label: "Sample 3", arr: [900, 1000, 1200], dep: [1000, 1200, 1240], expected: 2 },
      { label: "Edge unsorted", arr: [1100, 900, 940], dep: [1130, 1200, 1120], expected: 3 },
      { label: "Edge single", arr: [900], dep: [905], expected: 1 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> ar = ${cpp1D(c.arr)}; vector<int> dp = ${cpp1D(c.dep)}; Solution sol; cout << sol.findPlatform(ar, dp) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] ar = ${java1D(c.arr)}; int[] dp = ${java1D(c.dep)}; Solution sol = new Solution(); System.out.println(sol.findPlatform(ar, dp)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #232
  {
    id: "valid-paranthesis-checker",
    cases: [
      { label: "Sample 1", s: "(*))", expected: true },
      { label: "Sample 2", s: "*(()", expected: false },
      { label: "Sample 3", s: "(**()))", expected: true },
      { label: "Edge empty", s: "", expected: true },
      { label: "Edge stars", s: "***", expected: true },
      { label: "Edge reversed", s: ")(", expected: false },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { Solution sol; cout << (sol.isValid(${cppStr(c.s)}) ? "true" : "false") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map((c) => `        { Solution sol = new Solution(); System.out.println(sol.isValid(${javaStr(c.s)})); }`)
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #233
  {
    id: "candy",
    cases: [
      { label: "Sample 1", ratings: [1, 0, 5], expected: 5 },
      { label: "Sample 2", ratings: [1, 2, 2], expected: 4 },
      { label: "Sample 3", ratings: [1, 2, 1, 4, 5], expected: 9 },
      { label: "Edge single", ratings: [7], expected: 1 },
      { label: "Edge valley/peak", ratings: [1, 3, 2, 2, 1], expected: 7 },
      { label: "Edge decreasing", ratings: [5, 4, 3, 2, 1], expected: 15 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    { vector<int> r = ${cpp1D(c.ratings)}; Solution sol; cout << sol.candy(r) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        { int[] r = ${java1D(c.ratings)}; Solution sol = new Solution(); System.out.println(sol.candy(r)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #234
  {
    id: "jump-game-ii",
    cases: [
      { label: "Sample 1", nums: [2, 3, 1, 1, 4], expected: 2 },
      { label: "Sample 2", nums: [2, 3, 0, 1, 4], expected: 2 },
      { label: "Sample 3", nums: [5, 9, 3, 2, 1, 0, 2, 3, 3, 1, 0, 0], expected: 3 },
      { label: "Edge single", nums: [0], expected: 0 },
      { label: "Edge two", nums: [1, 0], expected: 1 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    { vector<int> a = ${cpp1D(c.nums)}; Solution sol; cout << sol.jump(a) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        { int[] a = ${java1D(c.nums)}; Solution sol = new Solution(); System.out.println(sol.jump(a)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },
];

function runVerification() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "dsa-batch12-"));
  const failures = [];
  let totalProblems = 0;
  let totalImplRuns = 0;
  let totalCaseAssertions = 0;

  try {
    for (const spec of SPECS) {
      const problem = byId.get(spec.id);
      if (!problem) {
        failures.push(`Missing problem in DSA_BATCH_12: ${spec.id}`);
        continue;
      }
      totalProblems++;
      const prevFailureCount = failures.length;
      const safeTag = spec.id.replace(/[^a-zA-Z0-9]/g, "_");

      const targets = [
        {
          key: "bruteCpp",
          run: () => compileAndRunCpp(workDir, `${safeTag}_brute`, problem.bruteForce.code.cpp, spec.cppMain(spec.cases)),
        },
        {
          key: "optCpp",
          run: () => compileAndRunCpp(workDir, `${safeTag}_opt`, problem.optimized.code.cpp, spec.cppMain(spec.cases)),
        },
        {
          key: "bruteJava",
          run: () => compileAndRunJava(workDir, `${safeTag}_brute`, problem.bruteForce.code.java, spec.javaMain(spec.cases)),
        },
        {
          key: "optJava",
          run: () => compileAndRunJava(workDir, `${safeTag}_opt`, problem.optimized.code.java, spec.javaMain(spec.cases)),
        },
      ];

      const outputsByTarget = {};
      for (const t of targets) {
        try {
          const stdout = t.run();
          totalImplRuns++;
          const parsed = spec.parse(stdout);
          if (parsed.length !== spec.cases.length) {
            failures.push(
              `[${spec.id}] ${t.key}: expected ${spec.cases.length} output lines, got ${parsed.length} (${stdout.trim()})`
            );
            continue;
          }
          outputsByTarget[t.key] = parsed;
          for (let i = 0; i < spec.cases.length; i++) {
            const c = spec.cases[i];
            const val = parsed[i];
            totalCaseAssertions++;
            if (!spec.check(c, val)) {
              failures.push(
                `[${spec.id}] ${t.key} failed on "${c.label}": got ${JSON.stringify(val)}, expected ${JSON.stringify(c.expected)}`
              );
            }
          }
        } catch (err) {
          const stderr = err?.stderr ? String(err.stderr) : String(err);
          failures.push(`[${spec.id}] ${t.key} compile/runtime error: ${stderr}`);
        }
      }

      if (Object.keys(outputsByTarget).length === targets.length) {
        const ref = outputsByTarget.bruteCpp;
        for (const t of targets) {
          if (t.key === "bruteCpp") continue;
          for (let i = 0; i < spec.cases.length; i++) {
            const a = ref[i];
            const b = outputsByTarget[t.key][i];
            const same = spec.equiv ? spec.equiv(a, b) : JSON.stringify(a) === JSON.stringify(b);
            if (!same) {
              failures.push(
                `[${spec.id}] Equivalence mismatch bruteCpp vs ${t.key} on "${spec.cases[i].label}": ${JSON.stringify(a)} vs ${JSON.stringify(b)}`
              );
            }
          }
        }
      }

      if (failures.length === prevFailureCount) {
        console.log(`PASS #${problem.sequenceNumber} ${spec.id} (${spec.cases.length} cases x ${targets.length} impls)`);
      } else {
        console.error(`FAIL #${problem.sequenceNumber} ${spec.id}`);
      }
    }
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }

  if (failures.length > 0) {
    console.error(`\nBatch 12 verification FAILED (${failures.length} issues):`);
    for (const f of failures) console.error(" -", f);
    process.exit(1);
  }

  console.log(
    `\nBatch 12 verification PASSED: ${totalProblems} problems, ${totalImplRuns} compiled/executed implementations, ${totalCaseAssertions} test assertions.`
  );
}

runVerification();
