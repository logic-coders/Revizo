import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_14 } from "../../src/data/dsa/batches/batch-14";

const byId = new Map(DSA_BATCH_14.map((p) => [p.id, p]));

const cppIntLiteral = (n) => (n === -2147483648 ? "(-2147483647 - 1)" : String(n));
const cpp1D = (arr) => `{${arr.map(cppIntLiteral).join(", ")}}`;
const cpp2D = (mat) => `{${mat.map((r) => cpp1D(r)).join(", ")}}`;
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

const cppPrintOptVec = `
    auto printOptVec = [](const vector<pair<bool, int>>& v) {
        cout << "[";
        for (size_t i = 0; i < v.size(); ++i) {
            if (i) cout << ",";
            if (!v[i].first) cout << "null";
            else cout << v[i].second;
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

const javaPrintOptList = `
        java.util.function.Consumer<List<Integer>> printOptList = (list) -> {
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < list.size(); i++) {
                if (i > 0) sb.append(",");
                sb.append(list.get(i) == null ? "null" : list.get(i));
            }
            sb.append("]");
            System.out.println(sb.toString());
        };
`;

const SPECS = [
  // #255
  {
    id: "infix-to-prefix-conversion",
    cases: [
      { label: "Sample 1", s: "(a+b)*c", expected: "*+abc" },
      { label: "Sample 2", s: "a+b*c", expected: "+a*bc" },
      { label: "Sample 3", s: "((a-(b/c))*((a/k)-l))", expected: "*-a/bc-/akl" },
      { label: "Edge left-assoc", s: "a-b-c", expected: "--abc" },
      { label: "Edge right-assoc ^", s: "a^b^c", expected: "^a^bc" },
      { label: "Edge single operand", s: "x", expected: "x" },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `cout << "\\"" << sol.infixToPrefix(${cppStr(c.s)}) << "\\"\\n";`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println("\\"" + sol.infixToPrefix(${javaStr(c.s)}) + "\\"");`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #256
  {
    id: "prefix-to-infix-conversion",
    cases: [
      { label: "Sample 1", s: "+ab", expected: "(a+b)" },
      { label: "Sample 2", s: "*+ab-cd", expected: "((a+b)*(c-d))" },
      { label: "Sample 3", s: "^a*bc", expected: "(a^(b*c))" },
      { label: "Sample 4", s: "+a*+bc^de", expected: "(a+((b+c)*(d^e)))" },
      { label: "Edge single", s: "z", expected: "z" },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `cout << "\\"" << sol.prefixToInfix(${cppStr(c.s)}) << "\\"\\n";`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println("\\"" + sol.prefixToInfix(${javaStr(c.s)}) + "\\"");`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #257
  {
    id: "prefix-to-postfix-conversion",
    cases: [
      { label: "Sample 1", s: "+ab", expected: "ab+" },
      { label: "Sample 2", s: "*+ab-cd", expected: "ab+cd-*" },
      { label: "Sample 3", s: "^a*bc", expected: "abc*^" },
      { label: "Sample 4", s: "+a*+bc^de", expected: "abc+de^*+" },
      { label: "Edge single", s: "9", expected: "9" },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `cout << "\\"" << sol.prefixToPostfix(${cppStr(c.s)}) << "\\"\\n";`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println("\\"" + sol.prefixToPostfix(${javaStr(c.s)}) + "\\"");`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #258
  {
    id: "postfix-to-infix-conversion",
    cases: [
      { label: "Sample 1", s: "ab+", expected: "(a+b)" },
      { label: "Sample 2", s: "abc*+", expected: "(a+(b*c))" },
      { label: "Sample 3", s: "abc/-ak/l-*", expected: "((a-(b/c))*((a/k)-l))" },
      { label: "Edge non-commutative", s: "ab-cd/-", expected: "((a-b)-(c/d))" },
      { label: "Edge single", s: "m", expected: "m" },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `cout << "\\"" << sol.postToInfix(${cppStr(c.s)}) << "\\"\\n";`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println("\\"" + sol.postToInfix(${javaStr(c.s)}) + "\\"");`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #259
  {
    id: "postfix-to-prefix-conversion",
    cases: [
      { label: "Sample 1", s: "ab+", expected: "+ab" },
      { label: "Sample 2", s: "abc*+d-", expected: "-+a*bcd" },
      { label: "Sample 3", s: "xyz*+ab/-", expected: "-+x*yz/ab" },
      { label: "Edge single", s: "k", expected: "k" },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `cout << "\\"" << sol.postToPre(${cppStr(c.s)}) << "\\"\\n";`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println("\\"" + sol.postToPre(${javaStr(c.s)}) + "\\"");`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #260
  {
    id: "next-greater-element",
    cases: [
      { label: "Sample 1", arr: [1, 3, 2, 4], expected: [3, 4, 4, -1] },
      { label: "Sample 2", arr: [6, 8, 0, 1, 3], expected: [8, -1, 1, 3, -1] },
      { label: "Sample 3", arr: [1, 3, 2], expected: [3, -1, -1] },
      { label: "Edge duplicates & decreasing", arr: [5, 5, 4, 3], expected: [-1, -1, -1, -1] },
      { label: "Edge single", arr: [7], expected: [-1] },
    ],
    cppMain: (cases) => `
    ${cppPrintVec}
    Solution sol;
    ${cases.map((c) => `{ vector<int> a = ${cpp1D(c.arr)}; printVec(sol.nextLargerElement(a)); }`).join("\n    ")}
`,
    javaMain: (cases) => `
        ${javaPrintArr}
        Solution sol = new Solution();
        ${cases.map((c) => `printArr.accept(sol.nextLargerElement(${java1D(c.arr)}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #261
  {
    id: "next-greater-element---2",
    cases: [
      { label: "Sample 1", arr: [3, 10, 4, 2, 1, 2, 6, 1, 7, 2, 9], expected: [10, -1, 6, 6, 2, 6, 7, 7, 9, 9, 10] },
      { label: "Sample 2", arr: [5, 7, 1, 7, 6, 0], expected: [7, -1, 7, -1, 7, 5] },
      { label: "Sample 3", arr: [1, 2, 3, 4, 5], expected: [2, 3, 4, 5, -1] },
      { label: "Edge all equal", arr: [4, 4, 4], expected: [-1, -1, -1] },
      { label: "Edge single", arr: [9], expected: [-1] },
    ],
    cppMain: (cases) => `
    ${cppPrintVec}
    Solution sol;
    ${cases.map((c) => `{ vector<int> a = ${cpp1D(c.arr)}; printVec(sol.nextGreaterElements(a)); }`).join("\n    ")}
`,
    javaMain: (cases) => `
        ${javaPrintArr}
        Solution sol = new Solution();
        ${cases.map((c) => `printArr.accept(sol.nextGreaterElements(${java1D(c.arr)}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #262
  {
    id: "asteroid-collision",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3, -4, -2], expected: [-4, -2] },
      { label: "Sample 2", arr: [5, 10, -5, -10, 8, -8, -3, 12], expected: [5, 12] },
      { label: "Sample 3", arr: [10, 2, -5], expected: [10] },
      { label: "Edge diverge", arr: [-2, -1, 1, 2], expected: [-2, -1, 1, 2] },
      { label: "Edge full annihilation", arr: [8, -8], expected: [] },
    ],
    cppMain: (cases) => `
    ${cppPrintVec}
    Solution sol;
    ${cases.map((c) => `{ vector<int> a = ${cpp1D(c.arr)}; printVec(sol.asteroidCollision(a)); }`).join("\n    ")}
`,
    javaMain: (cases) => `
        ${javaPrintArr}
        Solution sol = new Solution();
        ${cases.map((c) => `printArr.accept(sol.asteroidCollision(${java1D(c.arr)}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #263
  {
    id: "sum-of-subarray-minimums",
    cases: [
      { label: "Sample 1", arr: [3, 1, 2, 5], expected: 18 },
      { label: "Sample 2", arr: [2, 3, 1], expected: 10 },
      { label: "Sample 3", arr: [11, 81, 94, 43, 3], expected: 444 },
      { label: "Edge duplicates [71,55,82,55]", arr: [71, 55, 82, 55], expected: 593 },
      { label: "Edge all equal", arr: [5, 5, 5, 5], expected: 50 },
      { label: "Edge large mod", arr: Array.from({ length: 100 }, () => 1000000), expected: 5000000000 % 1000000007 * 100 > 0 ? Number((5050n * 1000000n) % 1000000007n) : 0 },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `{ vector<int> a = ${cpp1D(c.arr)}; cout << sol.sumSubarrayMins(a) << "\\n"; }`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println(sol.sumSubarrayMins(${java1D(c.arr)}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #264
  {
    id: "sum-of-subarray-ranges",
    cases: [
      { label: "Sample 1", nums: [1, 2, 3], expected: 4 },
      { label: "Sample 2", nums: [1, 3, 3], expected: 4 },
      { label: "Sample 3", nums: [4, -2, -3, 4, 1], expected: 59 },
      { label: "Edge 64-bit extremes", nums: [-1000000000, 1000000000, -1000000000], expected: 6000000000 },
      { label: "Edge single", nums: [42], expected: 0 },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `{ vector<int> a = ${cpp1D(c.nums)}; cout << sol.subArrayRanges(a) << "\\n"; }`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println(sol.subArrayRanges(${java1D(c.nums)}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #265
  {
    id: "remove-k-digits",
    cases: [
      { label: "Sample 1", nums: "541892", k: 2, expected: "1892" },
      { label: "Sample 2", nums: "1002991", k: 3, expected: "21" },
      { label: "Sample 3", nums: "10", k: 2, expected: "0" },
      { label: "Edge leading zeros", nums: "10200", k: 1, expected: "200" },
      { label: "Edge ascending", nums: "12345", k: 2, expected: "123" },
      { label: "Edge all zeros result", nums: "1000", k: 1, expected: "0" },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `cout << "\\"" << sol.removeKdigits(${cppStr(c.nums)}, ${c.k}) << "\\"\\n";`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println("\\"" + sol.removeKdigits(${javaStr(c.nums)}, ${c.k}) + "\\"");`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #266
  {
    id: "next-smaller-element",
    cases: [
      { label: "Sample 1", arr: [4, 8, 5, 2, 25], expected: [2, 5, 2, -1, -1] },
      { label: "Sample 2", arr: [10, 9, 8, 7], expected: [9, 8, 7, -1] },
      { label: "Sample 3", arr: [1, 2, 3, 4, 5], expected: [-1, -1, -1, -1, -1] },
      { label: "Edge negatives & duplicates", arr: [3, 3, -1, -5], expected: [-1, -1, -5, -1] },
    ],
    cppMain: (cases) => `
    ${cppPrintVec}
    Solution sol;
    ${cases.map((c) => `{ vector<int> a = ${cpp1D(c.arr)}; printVec(sol.nextSmallerElements(a)); }`).join("\n    ")}
`,
    javaMain: (cases) => `
        ${javaPrintArr}
        Solution sol = new Solution();
        ${cases.map((c) => `printArr.accept(sol.nextSmallerElements(${java1D(c.arr)}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #267
  {
    id: "implement-min-stack",
    cases: [
      {
        label: "Sample 1",
        ops: [
          ["push", -2],
          ["push", 0],
          ["push", -3],
          ["getMin"],
          ["pop"],
          ["top"],
          ["getMin"],
        ],
        expected: [null, null, null, -3, null, 0, -2],
      },
      {
        label: "Sample 2",
        ops: [
          ["push", 5],
          ["push", 1],
          ["getMin"],
          ["push", 3],
          ["pop"],
          ["getMin"],
          ["top"],
        ],
        expected: [null, null, 1, null, null, 1, 1],
      },
      {
        label: "Edge INT_MAX & INT_MIN + empty-reset",
        ops: [
          ["push", 2147483647],
          ["push", -2147483648],
          ["top"],
          ["getMin"],
          ["pop"],
          ["top"],
          ["getMin"],
          ["pop"],
          ["push", -5],
          ["getMin"],
        ],
        expected: [null, null, -2147483648, -2147483648, null, 2147483647, 2147483647, null, null, -5],
      },
    ],
    cppMain: (cases) => `
    ${cppPrintOptVec}
    ${cases
      .map(
        (c) => `{
        MinStack ms;
        vector<pair<bool, int>> out;
        ${c.ops
          .map((op) => {
            if (op[0] === "push") return `ms.push(${cppIntLiteral(op[1])}); out.push_back({false, 0});`;
            if (op[0] === "pop") return `ms.pop(); out.push_back({false, 0});`;
            if (op[0] === "top") return `out.push_back({true, ms.top()});`;
            return `out.push_back({true, ms.getMin()});`;
          })
          .join("\n        ")}
        printOptVec(out);
    }`
      )
      .join("\n    ")}
`,
    javaMain: (cases) => `
        ${javaPrintOptList}
        ${cases
          .map(
            (c) => `{
            MinStack ms = new MinStack();
            List<Integer> out = new ArrayList<>();
            ${c.ops
              .map((op) => {
                if (op[0] === "push") return `ms.push(${op[1]}); out.add(null);`;
                if (op[0] === "pop") return `ms.pop(); out.add(null);`;
                if (op[0] === "top") return `out.add(ms.top());`;
                return `out.add(ms.getMin());`;
              })
              .join("\n            ")}
            printOptList.accept(out);
        }`
          )
          .join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #268
  {
    id: "sliding-window-maximum",
    cases: [
      { label: "Sample 1", arr: [4, 0, -1, 3, 5, 3, 6, 8], k: 3, expected: [4, 3, 5, 5, 6, 8] },
      { label: "Sample 2", arr: [20, 25], k: 2, expected: [25] },
      { label: "Sample 3", arr: [1, 3, -1, -3, 5, 3, 6, 7], k: 3, expected: [3, 3, 5, 5, 6, 7] },
      { label: "Edge k=1", arr: [7, -2, 4], k: 1, expected: [7, -2, 4] },
      { label: "Edge decreasing", arr: [9, 7, 5, 3, 1], k: 3, expected: [9, 7, 5] },
    ],
    cppMain: (cases) => `
    ${cppPrintVec}
    Solution sol;
    ${cases.map((c) => `{ vector<int> a = ${cpp1D(c.arr)}; printVec(sol.maxSlidingWindow(a, ${c.k})); }`).join("\n    ")}
`,
    javaMain: (cases) => `
        ${javaPrintArr}
        Solution sol = new Solution();
        ${cases.map((c) => `printArr.accept(sol.maxSlidingWindow(${java1D(c.arr)}, ${c.k}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #269
  {
    id: "trapping-rainwater",
    cases: [
      { label: "Sample 1", height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], expected: 6 },
      { label: "Sample 2", height: [4, 2, 0, 3, 2, 5], expected: 9 },
      { label: "Sample 3", height: [7, 4, 0, 9], expected: 10 },
      { label: "Edge monotonic", height: [1, 2, 3, 4], expected: 0 },
      { label: "Edge single bar", height: [5], expected: 0 },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `{ vector<int> h = ${cpp1D(c.height)}; cout << sol.trap(h) << "\\n"; }`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println(sol.trap(${java1D(c.height)}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #270
  {
    id: "largest-rectangle-in-a-histogram",
    cases: [
      { label: "Sample 1", heights: [2, 1, 5, 6, 2, 3], expected: 10 },
      { label: "Sample 2", heights: [3, 5, 1, 7, 5, 9], expected: 15 },
      { label: "Sample 3", heights: [2, 4], expected: 4 },
      { label: "Edge flat & zeros", heights: [0, 4, 4, 4, 0], expected: 12 },
      { label: "Edge single", heights: [7], expected: 7 },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `{ vector<int> h = ${cpp1D(c.heights)}; cout << sol.largestRectangleArea(h) << "\\n"; }`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println(sol.largestRectangleArea(${java1D(c.heights)}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #271
  {
    id: "maximum-rectangles",
    cases: [
      {
        label: "Sample 1",
        matrix: [
          [1, 0, 1, 0, 0],
          [1, 0, 1, 1, 1],
          [1, 1, 1, 1, 1],
          [1, 0, 0, 1, 0],
        ],
        expected: 6,
      },
      { label: "Sample 2", matrix: [[1]], expected: 1 },
      {
        label: "Sample 3",
        matrix: [
          [1, 0, 1, 0, 0],
          [1, 0, 1, 1, 1],
        ],
        expected: 3,
      },
      {
        label: "Edge all zeros",
        matrix: [
          [0, 0],
          [0, 0],
        ],
        expected: 0,
      },
      {
        label: "Edge all ones",
        matrix: [
          [1, 1, 1],
          [1, 1, 1],
        ],
        expected: 6,
      },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `{ vector<vector<int>> m = ${cpp2D(c.matrix)}; cout << sol.maximalAreaOfSubMatrixOfAll1(m) << "\\n"; }`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println(sol.maximalAreaOfSubMatrixOfAll1(${java2D(c.matrix)}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #272
  {
    id: "stock-span-problem",
    cases: [
      { label: "Sample 1", arr: [120, 100, 60, 80, 90, 110, 115], expected: [1, 1, 1, 2, 3, 5, 6] },
      { label: "Sample 2", arr: [15, 13, 12, 14, 16, 20], expected: [1, 1, 1, 3, 5, 6] },
      { label: "Sample 3", arr: [30, 20, 25, 28, 27, 29, 35, 40], expected: [1, 1, 2, 3, 1, 5, 7, 8] },
      { label: "Edge equal prices", arr: [50, 50, 50, 50], expected: [1, 2, 3, 4] },
    ],
    cppMain: (cases) => `
    ${cppPrintVec}
    Solution sol;
    ${cases.map((c) => `{ vector<int> a = ${cpp1D(c.arr)}; printVec(sol.stockSpan(a, ${c.arr.length})); }`).join("\n    ")}
`,
    javaMain: (cases) => `
        ${javaPrintArr}
        Solution sol = new Solution();
        ${cases.map((c) => `printArr.accept(sol.stockSpan(${java1D(c.arr)}, ${c.arr.length}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #273
  {
    id: "celebrity-problem",
    cases: [
      {
        label: "Sample 1",
        M: [
          [0, 1, 1, 0],
          [0, 0, 0, 0],
          [1, 1, 0, 0],
          [0, 1, 1, 0],
        ],
        expected: 1,
      },
      {
        label: "Sample 2",
        M: [
          [0, 1],
          [1, 0],
        ],
        expected: -1,
      },
      {
        label: "Sample 3",
        M: [
          [0, 1, 0],
          [0, 0, 0],
          [0, 1, 0],
        ],
        expected: 1,
      },
      { label: "Edge N=1", M: [[0]], expected: 0 },
      {
        label: "Edge nobody knows anyone N=3",
        M: [
          [0, 0, 0],
          [0, 0, 0],
          [0, 0, 0],
        ],
        expected: -1,
      },
    ],
    cppMain: (cases) => `
    Solution sol;
    ${cases.map((c) => `{ vector<vector<int>> m = ${cpp2D(c.M)}; cout << sol.celebrity(m) << "\\n"; }`).join("\n    ")}
`,
    javaMain: (cases) => `
        Solution sol = new Solution();
        ${cases.map((c) => `System.out.println(sol.celebrity(${java2D(c.M)}));`).join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #274
  {
    id: "lru-cache",
    cases: [
      {
        label: "Sample 1 (cap=2)",
        cap: 2,
        ops: [
          [1, 1, 1],
          [1, 2, 2],
          [2, 1],
          [1, 3, 3],
          [2, 2],
          [1, 4, 4],
          [2, 1],
          [2, 3],
          [2, 4],
        ],
        expected: [null, null, 1, null, -1, null, -1, 3, 4],
      },
      {
        label: "Sample 2 (cap=1)",
        cap: 1,
        ops: [
          [1, 1, 1],
          [1, 2, 2],
          [2, 1],
          [1, 3, 3],
          [2, 2],
          [1, 4, 4],
          [2, 3],
        ],
        expected: [null, null, -1, null, -1, null, -1],
      },
      {
        label: "Edge key update & no-false-eviction (cap=2)",
        cap: 2,
        ops: [
          [1, 1, 10],
          [1, 2, 20],
          [1, 1, 100],
          [1, 3, 30],
          [2, 1],
          [2, 2],
          [2, 3],
        ],
        expected: [null, null, null, null, 100, -1, 30],
      },
      {
        label: "Edge cap=1 update same key",
        cap: 1,
        ops: [
          [1, 5, 50],
          [1, 5, 99],
          [2, 5],
          [1, 6, 60],
          [2, 5],
          [2, 6],
        ],
        expected: [null, null, 99, null, -1, 60],
      },
    ],
    cppMain: (cases) => `
    ${cppPrintOptVec}
    ${cases
      .map(
        (c) => `{
        LRUCache cache(${c.cap});
        vector<pair<bool, int>> out;
        ${c.ops
          .map((op) =>
            op[0] === 1
              ? `cache.put(${op[1]}, ${op[2]}); out.push_back({false, 0});`
              : `out.push_back({true, cache.get(${op[1]})});`
          )
          .join("\n        ")}
        printOptVec(out);
    }`
      )
      .join("\n    ")}
`,
    javaMain: (cases) => `
        ${javaPrintOptList}
        ${cases
          .map(
            (c) => `{
            LRUCache cache = new LRUCache(${c.cap});
            List<Integer> out = new ArrayList<>();
            ${c.ops
              .map((op) =>
                op[0] === 1
                  ? `cache.put(${op[1]}, ${op[2]}); out.add(null);`
                  : `out.add(cache.get(${op[1]}));`
              )
              .join("\n            ")}
            printOptList.accept(out);
        }`
          )
          .join("\n        ")}
`,
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
];

function runVerification() {
  if (SPECS.length !== DSA_BATCH_14.length) {
    console.error(`Mismatch: SPECS has ${SPECS.length} entries, DSA_BATCH_14 has ${DSA_BATCH_14.length}`);
    process.exit(1);
  }

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch14-"));
  const failures = [];
  let totalProblems = 0;
  let totalImplRuns = 0;
  let totalCaseAssertions = 0;

  try {
    for (const spec of SPECS) {
      totalProblems++;
      const problem = byId.get(spec.id);
      if (!problem) {
        failures.push(`Missing problem in DSA_BATCH_14: ${spec.id}`);
        continue;
      }

      const prevFailureCount = failures.length;
      const safeTag = spec.id.replace(/[^a-zA-Z0-9_]/g, "_");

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
            if (JSON.stringify(a) !== JSON.stringify(b)) {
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
    console.error(`\nBatch 14 verification FAILED (${failures.length} issues):`);
    for (const f of failures) console.error(" -", f);
    process.exit(1);
  }

  console.log(
    `\nBatch 14 verification PASSED: ${totalProblems} problems, ${totalImplRuns} compiled/executed implementations, ${totalCaseAssertions} test assertions.`
  );
}

runVerification();
