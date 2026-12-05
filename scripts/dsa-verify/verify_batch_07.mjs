import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_07 } from "../../src/data/dsa/batches/batch-07";

const byId = new Map(DSA_BATCH_07.map((p) => [p.id, p]));

const cpp1D = (arr) => `{${arr.join(", ")}}`;
const cpp2D = (mat) => `{${mat.map((r) => cpp1D(r)).join(", ")}}`;
const java1D = (arr) => `new int[]{${arr.join(", ")}}`;
const java2D = (mat) => `new int[][]{${mat.map((r) => java1D(r)).join(", ")}}`;

function parseIntLines(stdout) {
  return stdout
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.length > 0)
    .map((l) => Number.parseInt(l.trim(), 10));
}

function parseFloatLines(stdout) {
  return stdout
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.length > 0)
    .map((l) => Number.parseFloat(l.trim()));
}

function parsePairLines(stdout) {
  return stdout
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.length > 0)
    .map((l) => l.trim().split(/\s+/).map((x) => Number.parseInt(x, 10)));
}

function isPeak1D(arr, idx) {
  if (!Number.isInteger(idx) || idx < 0 || idx >= arr.length) return false;
  const gtLeft = idx === 0 || arr[idx] > arr[idx - 1];
  const gtRight = idx === arr.length - 1 || arr[idx] > arr[idx + 1];
  return gtLeft && gtRight;
}

function isPeak2D(mat, coord) {
  if (!Array.isArray(coord) || coord.length !== 2) return false;
  const [r, c] = coord;
  const n = mat.length;
  const m = mat[0].length;
  if (!Number.isInteger(r) || !Number.isInteger(c) || r < 0 || r >= n || c < 0 || c >= m) {
    return false;
  }
  const v = mat[r][c];
  const up = r === 0 || v > mat[r - 1][c];
  const down = r === n - 1 || v > mat[r + 1][c];
  const left = c === 0 || v > mat[r][c - 1];
  const right = c === m - 1 || v > mat[r][c + 1];
  return up && down && left && right;
}

function compileAndRunCpp(workDir, tag, solutionCode, mainBody) {
  const filePath = path.join(workDir, `${tag}.cpp`);
  const binPath = path.join(workDir, `${tag}.out`);
  const src = `${solutionCode}\n\nint main() {\n${mainBody}\n    return 0;\n}\n`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("g++", ["-std=c++17", "-O2", "-Wall", "-Wextra", filePath, "-o", binPath], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  return execFileSync(binPath, [], { encoding: "utf8", timeout: 15000 });
}

function compileAndRunJava(workDir, tag, solutionCode, mainBody) {
  const dir = path.join(workDir, `java_${tag}`);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, "Main.java");
  const normalized = solutionCode.replace(/^import\s+java\.util\.\*;\s*/m, "");
  const src = `import java.util.*;\n\n${normalized}\n\npublic class Main {\n    public static void main(String[] args) {\n${mainBody}\n    }\n}\n`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("javac", [filePath], { stdio: ["ignore", "pipe", "pipe"] });
  return execFileSync("java", ["-cp", dir, "Main"], { encoding: "utf8", timeout: 15000 });
}

const SPECS = [
  {
    id: "koko-eating-bananas",
    cases: [
      { label: "Sample 1", nums: [7, 15, 6, 3], h: 8, expected: 5 },
      { label: "Sample 2", nums: [25, 12, 8, 14, 19], h: 5, expected: 25 },
      { label: "Sample 3", nums: [3, 7, 6, 11], h: 8, expected: 4 },
      { label: "Edge single pile", nums: [100], h: 10, expected: 10 },
      {
        label: "Edge 64-bit total hours overflow",
        nums: Array.from({ length: 100 }, () => 30000000),
        h: 100000,
        expected: 30000,
      },
      { label: "Edge huge pile huge h", nums: [1000000000], h: 1000000000, expected: 1 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.nums)}; cout << sol.minimumRateToEatBananas(a${i}, ${c.h}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.nums)}; System.out.println(sol.minimumRateToEatBananas(a${i}, ${c.h})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "minimum-days-to-make-m-bouquets",
    cases: [
      { label: "Sample 1", nums: [7, 7, 7, 7, 13, 11, 12, 7], k: 3, m: 2, expected: 12 },
      { label: "Sample 2", nums: [1, 10, 3, 10, 2], k: 2, m: 3, expected: -1 },
      { label: "Sample 3", nums: [1, 10, 3, 10, 2], k: 1, m: 3, expected: 3 },
      { label: "Edge m*k 32-bit overflow", nums: [1, 2, 3, 4], k: 65536, m: 65536, expected: -1 },
      { label: "Edge single rose", nums: [5], k: 1, m: 1, expected: 5 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.nums)}; cout << sol.roseGarden(${c.nums.length}, a${i}, ${c.k}, ${c.m}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.nums)}; System.out.println(sol.roseGarden(${c.nums.length}, a${i}, ${c.k}, ${c.m})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "capacity-to-ship-packages-within-d-days",
    cases: [
      { label: "Sample 1", weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days: 5, expected: 15 },
      { label: "Sample 2", weights: [3, 2, 2, 4, 1, 4], days: 3, expected: 6 },
      { label: "Sample 3", weights: [10, 50, 50, 10], days: 2, expected: 60 },
      { label: "Edge days = 1", weights: [1, 2, 3, 4, 5], days: 1, expected: 15 },
      { label: "Edge days = n", weights: [5, 12, 7, 3], days: 4, expected: 12 },
      { label: "Edge single package", weights: [42], days: 1, expected: 42 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.weights)}; cout << sol.shipWithinDays(a${i}, ${c.days}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.weights)}; System.out.println(sol.shipWithinDays(a${i}, ${c.days})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "kth-missing-positive-number",
    cases: [
      { label: "Sample 1", arr: [3, 5, 7, 10], k: 6, expected: 9 },
      { label: "Sample 2", arr: [1, 4, 6, 8, 9], k: 3, expected: 5 },
      { label: "Sample 3", arr: [2, 3, 7, 11, 15], k: 5, expected: 8 },
      { label: "Edge k before first", arr: [5, 10, 15], k: 3, expected: 3 },
      { label: "Edge k beyond last", arr: [1, 2, 3], k: 4, expected: 7 },
      { label: "Edge single element", arr: [2], k: 1, expected: 1 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; cout << sol.findKthPositive(a${i}, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.arr)}; System.out.println(Solution.findKthPositive(a${i}, ${c.k})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "painters-partition",
    cases: [
      { label: "Sample 1", A: 2, B: 5, C: [1, 10], expected: 50 },
      { label: "Sample 2", A: 10, B: 1, C: [1, 8, 11, 3], expected: 11 },
      { label: "Sample 3", A: 3, B: 2, C: [5, 10, 30, 20], expected: 60 },
      { label: "Edge 64-bit B*sum & modulo", A: 1, B: 1000000, C: [5000, 5000], expected: 9997003 },
      { label: "Edge A > N", A: 5, B: 3, C: [4, 9], expected: 27 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.C)}; cout << sol.paint(${c.A}, ${c.B}, a${i}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.C)}; System.out.println(sol.paint(${c.A}, ${c.B}, a${i})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "aggressive-cows",
    cases: [
      { label: "Sample 1", nums: [0, 3, 4, 7, 10, 9], k: 4, expected: 3 },
      { label: "Sample 2", nums: [4, 2, 1, 3, 6], k: 2, expected: 5 },
      { label: "Sample 3", nums: [10, 1, 2, 7, 5], k: 3, expected: 4 },
      { label: "Edge duplicate stalls", nums: [5, 5, 10, 10], k: 2, expected: 5 },
      { label: "Edge all same stalls", nums: [4, 4, 4], k: 2, expected: 0 },
      { label: "Edge k = n", nums: [1, 4, 9, 15], k: 4, expected: 3 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.nums)}; cout << sol.aggressiveCows(a${i}, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.nums)}; System.out.println(sol.aggressiveCows(a${i}, ${c.k})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "book-allocation-problem",
    cases: [
      { label: "Sample 1", nums: [12, 34, 67, 90], m: 2, expected: 113 },
      { label: "Sample 2", nums: [25, 46, 28, 49, 24], m: 4, expected: 71 },
      { label: "Sample 3", nums: [15, 17, 20], m: 2, expected: 32 },
      { label: "Edge m > n", nums: [10, 20], m: 3, expected: -1 },
      { label: "Edge m = 1", nums: [10, 20, 30], m: 1, expected: 60 },
      { label: "Edge m = n", nums: [10, 20, 30], m: 3, expected: 30 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.nums)}; cout << sol.findPages(a${i}, ${c.m}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.nums)}; System.out.println(sol.findPages(a${i}, ${c.m})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "find-peak-element",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3, 4, 5, 6, 7, 8, 5, 1], exact: 7 },
      { label: "Sample 2 (multi-peak)", arr: [1, 2, 1, 3, 5, 6, 4] },
      { label: "Sample 3 (increasing)", arr: [-2, -1, 3, 4, 5], exact: 4 },
      { label: "Edge single INT_MIN", arr: [-2147483648], exact: 0 },
      { label: "Edge decreasing", arr: [9, 7, 5, 3, 1], exact: 0 },
      { label: "Edge 2 elements", arr: [2, 1], exact: 0 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; cout << sol.findPeakElement(a${i}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.arr)}; System.out.println(sol.findPeakElement(a${i})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) =>
      isPeak1D(c.arr, actual) && (c.exact === undefined || actual === c.exact),
    allowDifferentEquivalence: true,
  },
  {
    id: "median-of-2-sorted-arrays",
    cases: [
      { label: "Sample 1 (even)", a1: [2, 4, 6], a2: [1, 3, 5], expected: 3.5 },
      { label: "Sample 2 (odd)", a1: [2, 4, 6], a2: [1, 3], expected: 3.0 },
      { label: "Sample 3", a1: [2, 4, 5], a2: [1, 6], expected: 4.0 },
      { label: "Edge empty a1 odd", a1: [], a2: [7], expected: 7.0 },
      { label: "Edge empty a2 even", a1: [4, 9], a2: [], expected: 6.5 },
      { label: "Edge negative values", a1: [-10, -5, -1], a2: [1, 5, 10], expected: 0.0 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n    cout << fixed << setprecision(8);\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.a1)}; vector<int> b${i} = ${cpp1D(c.a2)}; cout << sol.median(a${i}, b${i}) << "\\n"; }`
        )
        .join("\n"),
    cppExtraHeaders: "#include <iomanip>\n",
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.a1)}; int[] b${i} = ${java1D(c.a2)}; System.out.printf(Locale.US, "%.8f%n", sol.median(a${i}, b${i})); }`
        )
        .join("\n"),
    parse: parseFloatLines,
    check: (c, actual) => Math.abs(actual - c.expected) <= 1e-5,
    floatTolerance: 1e-5,
  },
  {
    id: "kth-element-of-2-sorted-arrays",
    cases: [
      { label: "Sample 1", a: [2, 3, 6, 7, 9], b: [1, 4, 8, 10], k: 5, expected: 6 },
      { label: "Sample 2", a: [100, 112, 256, 349, 770], b: [72, 86, 113, 119, 265, 445, 892], k: 7, expected: 256 },
      { label: "Sample 3", a: [2, 3, 6], b: [7, 9], k: 4, expected: 7 },
      { label: "Edge k = 1", a: [2, 3, 6], b: [1, 9], k: 1, expected: 1 },
      { label: "Edge k = m + n", a: [2, 3, 6], b: [1, 9], k: 5, expected: 9 },
      { label: "Edge k > n disjoint", a: [1, 2, 3, 4], b: [10, 20], k: 5, expected: 10 },
      { label: "Edge empty a", a: [], b: [5, 8, 12], k: 2, expected: 8 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.a)}; vector<int> b${i} = ${cpp1D(c.b)}; cout << sol.kthElement(a${i}, b${i}, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.a)}; int[] b${i} = ${java1D(c.b)}; System.out.println(sol.kthElement(a${i}, b${i}, ${c.k})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "minimise-max-distance-to-gas-stations",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], k: 10, expected: 0.5 },
      { label: "Sample 2", arr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], k: 1, expected: 1.0 },
      { label: "Sample 3", arr: [3, 6, 12, 19, 33, 44, 67, 72, 89, 95], k: 2, expected: 14.0 },
      { label: "Edge k = 0", arr: [1, 5, 12, 14], k: 0, expected: 7.0 },
      { label: "Edge rational 1/3", arr: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], k: 18, expected: 1 / 3 },
      {
        label: "Edge large coordinates 10^9",
        arr: [0, 1, 2, 3, 4, 5, 6, 7, 8, 1000000000],
        k: 3,
        expected: 249999998.0,
      },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n    cout << fixed << setprecision(8);\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; cout << sol.minimiseMaxDistance(a${i}, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    cppExtraHeaders: "#include <iomanip>\n",
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.arr)}; System.out.printf(Locale.US, "%.8f%n", sol.minimiseMaxDistance(a${i}, ${c.k})); }`
        )
        .join("\n"),
    parse: parseFloatLines,
    check: (c, actual) => Math.abs(actual - c.expected) <= 1e-5,
    floatTolerance: 1e-5,
  },
  {
    id: "split-array---largest-sum",
    cases: [
      { label: "Sample 1", a: [1, 2, 3, 4, 5], k: 3, expected: 6 },
      { label: "Sample 2", a: [3, 5, 1], k: 3, expected: 5 },
      { label: "Sample 3", a: [1, 2, 3, 4, 5], k: 2, expected: 9 },
      { label: "Edge k = 1", a: [7, 2, 5, 10, 8], k: 1, expected: 32 },
      { label: "Edge single element", a: [42], k: 1, expected: 42 },
      { label: "Edge zeros", a: [0, 0, 5, 0], k: 2, expected: 5 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.a)}; cout << sol.largestSubarraySumMinimized(a${i}, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[] a${i} = ${java1D(c.a)}; System.out.println(sol.largestSubarraySumMinimized(a${i}, ${c.k})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "find-row-with-maximum-1's",
    cases: [
      { label: "Sample 1", mat: [[1, 1, 1], [0, 0, 1], [0, 0, 0]], expected: 0 },
      { label: "Sample 2", mat: [[0, 0], [0, 0]], expected: -1 },
      { label: "Sample 3 (tie)", mat: [[0, 0, 1], [0, 1, 1], [0, 1, 1]], expected: 1 },
      { label: "Edge 1x1 zero", mat: [[0]], expected: -1 },
      { label: "Edge 1x1 one", mat: [[1]], expected: 0 },
      { label: "Edge 1xM", mat: [[0, 0, 0, 1, 1]], expected: 0 },
      { label: "Edge Nx1", mat: [[0], [1], [1]], expected: 1 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<vector<int>> m${i} = ${cpp2D(c.mat)}; cout << sol.rowWithMax1s(m${i}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[][] m${i} = ${java2D(c.mat)}; System.out.println(sol.rowWithMax1s(m${i})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "search-in-a-2d-matrix",
    cases: [
      { label: "Sample 1", mat: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], target: 8, expected: 1 },
      { label: "Sample 2", mat: [[1, 2, 4], [6, 7, 8], [9, 10, 34]], target: 78, expected: 0 },
      { label: "Sample 3", mat: [[1, 2, 4], [6, 7, 8], [9, 10, 34]], target: 7, expected: 1 },
      { label: "Edge 1x1 found", mat: [[5]], target: 5, expected: 1 },
      { label: "Edge 1x1 missing", mat: [[5]], target: 4, expected: 0 },
      { label: "Edge 1xM negative", mat: [[-10, -3, 0, 7]], target: -10, expected: 1 },
      { label: "Edge Nx1", mat: [[1], [4], [9], [16]], target: 9, expected: 1 },
      { label: "Edge Nx1 missing", mat: [[1], [4], [9], [16]], target: 5, expected: 0 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<vector<int>> m${i} = ${cpp2D(c.mat)}; cout << (sol.searchMatrix(m${i}, ${c.target}) ? 1 : 0) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[][] m${i} = ${java2D(c.mat)}; System.out.println(sol.searchMatrix(m${i}, ${c.target}) ? 1 : 0); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "search-in-2d-matrix-ii",
    cases: [
      {
        label: "Sample 1",
        mat: [
          [1, 4, 7, 11, 15],
          [2, 5, 8, 12, 19],
          [3, 6, 9, 16, 22],
          [10, 13, 14, 17, 24],
          [18, 21, 23, 26, 30],
        ],
        target: 5,
        expected: 1,
      },
      {
        label: "Sample 2",
        mat: [
          [1, 4, 7, 11, 15],
          [2, 5, 8, 12, 19],
          [3, 6, 9, 16, 22],
          [10, 13, 14, 17, 24],
          [18, 21, 23, 26, 30],
        ],
        target: 20,
        expected: 0,
      },
      {
        label: "Sample 3",
        mat: [
          [1, 4, 7, 11, 15],
          [2, 5, 8, 12, 19],
          [3, 6, 9, 16, 22],
          [10, 13, 14, 17, 24],
          [18, 21, 23, 26, 30],
        ],
        target: 1,
        expected: 1,
      },
      {
        label: "Edge bottom-right corner",
        mat: [
          [1, 4, 7, 11, 15],
          [2, 5, 8, 12, 19],
          [3, 6, 9, 16, 22],
          [10, 13, 14, 17, 24],
          [18, 21, 23, 26, 30],
        ],
        target: 30,
        expected: 1,
      },
      { label: "Edge 1x1", mat: [[7]], target: 7, expected: 1 },
      { label: "Edge 1xM", mat: [[2, 4, 8]], target: 4, expected: 1 },
      { label: "Edge Nx1", mat: [[2], [4], [8]], target: 8, expected: 1 },
      { label: "Edge extremes", mat: [[-1000000000, 0], [5, 1000000000]], target: 1000000000, expected: 1 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<vector<int>> m${i} = ${cpp2D(c.mat)}; cout << (sol.searchMatrix(m${i}, ${c.target}) ? 1 : 0) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[][] m${i} = ${java2D(c.mat)}; System.out.println(sol.searchMatrix(m${i}, ${c.target}) ? 1 : 0); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  {
    id: "find-peak-element-ii",
    cases: [
      { label: "Sample 1", mat: [[10, 20, 15], [21, 30, 14], [7, 16, 32]] },
      { label: "Sample 2", mat: [[10, 7], [11, 17]], exact: [1, 1] },
      { label: "Sample 3", mat: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], exact: [2, 2] },
      { label: "Edge 1x1", mat: [[5]], exact: [0, 0] },
      { label: "Edge 1xM", mat: [[1, 5, 2, 4, 3]] },
      { label: "Edge Nx1", mat: [[10], [20], [5]], exact: [1, 0] },
      { label: "Edge skewed N>M", mat: [[1, 2], [4, 3], [5, 6], [8, 7], [1, 2]] },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<vector<int>> m${i} = ${cpp2D(c.mat)}; vector<int> r = sol.findPeakGrid(m${i}); cout << r[0] << " " << r[1] << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[][] m${i} = ${java2D(c.mat)}; int[] r = sol.findPeakGrid(m${i}); System.out.println(r[0] + " " + r[1]); }`
        )
        .join("\n"),
    parse: parsePairLines,
    check: (c, actual) =>
      isPeak2D(c.mat, actual) &&
      (c.exact === undefined || (actual[0] === c.exact[0] && actual[1] === c.exact[1])),
    allowDifferentEquivalence: true,
  },
  {
    id: "matrix-median",
    cases: [
      { label: "Sample 1", mat: [[1, 4, 9], [2, 5, 6], [3, 7, 8]], expected: 5 },
      { label: "Sample 2 (duplicates)", mat: [[1, 3, 8], [2, 3, 4], [1, 2, 5]], expected: 3 },
      { label: "Sample 3", mat: [[1, 4, 15], [2, 5, 6], [3, 8, 11]], expected: 5 },
      { label: "Edge 1x1", mat: [[42]], expected: 42 },
      { label: "Edge 1xM", mat: [[1, 3, 7, 9, 11]], expected: 7 },
      { label: "Edge Nx1", mat: [[9], [1], [5]], expected: 5 },
      { label: "Edge all equal", mat: [[3, 3, 3], [3, 3, 3], [3, 3, 3]], expected: 3 },
      {
        label: "Edge large 10^9 values",
        mat: [
          [1, 500000000, 1000000000],
          [2, 600000000, 999999999],
          [3, 4, 700000000],
        ],
        expected: 500000000,
      },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<vector<int>> m${i} = ${cpp2D(c.mat)}; cout << sol.findMedian(m${i}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[][] m${i} = ${java2D(c.mat)}; System.out.println(sol.findMedian(m${i})); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
];

function runVerification() {
  if (DSA_BATCH_07.length !== 17) {
    throw new Error(`Expected 17 problems in DSA_BATCH_07, found ${DSA_BATCH_07.length}`);
  }
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch07-"));
  let totalProblems = 0;
  let totalImplRuns = 0;
  let totalCaseAssertions = 0;
  const failures = [];

  try {
    for (const spec of SPECS) {
      const problem = byId.get(spec.id);
      if (!problem) {
        failures.push(`Missing problem in DSA_BATCH_07: ${spec.id}`);
        continue;
      }
      totalProblems++;
      const prevFailureCount = failures.length;
      const cppHeaderPrefix = `#include <iostream>\n${spec.cppExtraHeaders || ""}`;

      const targets = [
        {
          key: "bruteCpp",
          run: () =>
            compileAndRunCpp(
              workDir,
              `${spec.id}_brute`,
              cppHeaderPrefix + problem.bruteForce.code.cpp,
              spec.cppMain(spec.cases)
            ),
        },
        {
          key: "optCpp",
          run: () =>
            compileAndRunCpp(
              workDir,
              `${spec.id}_opt`,
              cppHeaderPrefix + problem.optimized.code.cpp,
              spec.cppMain(spec.cases)
            ),
        },
        {
          key: "bruteJava",
          run: () =>
            compileAndRunJava(
              workDir,
              `${spec.id.replace(/[^a-zA-Z0-9]/g, "_")}_brute`,
              problem.bruteForce.code.java,
              spec.javaMain(spec.cases)
            ),
        },
        {
          key: "optJava",
          run: () =>
            compileAndRunJava(
              workDir,
              `${spec.id.replace(/[^a-zA-Z0-9]/g, "_")}_opt`,
              problem.optimized.code.java,
              spec.javaMain(spec.cases)
            ),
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
                `[${spec.id}] ${t.key} failed on "${c.label}": got ${JSON.stringify(val)}, expected ${JSON.stringify(c.expected ?? c.exact ?? "valid")}`
              );
            }
          }
        } catch (err) {
          const stderr = err?.stderr ? String(err.stderr) : String(err);
          failures.push(`[${spec.id}] ${t.key} compile/runtime error: ${stderr}`);
        }
      }

      if (!spec.allowDifferentEquivalence && Object.keys(outputsByTarget).length === 4) {
        const ref = outputsByTarget.bruteCpp;
        for (const k of ["optCpp", "bruteJava", "optJava"]) {
          for (let i = 0; i < spec.cases.length; i++) {
            const a = ref[i];
            const b = outputsByTarget[k][i];
            const equal = spec.floatTolerance
              ? Math.abs(a - b) <= spec.floatTolerance
              : JSON.stringify(a) === JSON.stringify(b);
            if (!equal) {
              failures.push(
                `[${spec.id}] Equivalence mismatch bruteCpp vs ${k} on "${spec.cases[i].label}": ${a} vs ${b}`
              );
            }
          }
        }
      }
      if (failures.length === prevFailureCount) {
        console.log(`PASS #${problem.sequenceNumber} ${spec.id} (${spec.cases.length} cases x 4 impls)`);
      } else {
        console.error(`FAIL #${problem.sequenceNumber} ${spec.id}`);
      }
    }
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }

  if (failures.length > 0) {
    console.error(`\nBatch 07 verification FAILED (${failures.length} issues):`);
    for (const f of failures) console.error(" -", f);
    process.exit(1);
  }

  console.log(
    `\nBatch 07 verification PASSED: ${totalProblems} problems, ${totalImplRuns} compiled/executed implementations, ${totalCaseAssertions} test assertions.`
  );
}

runVerification();
