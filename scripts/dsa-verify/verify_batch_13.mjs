import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_13 } from "../../src/data/dsa/batches/batch-13";

const byId = new Map(DSA_BATCH_13.map((p) => [p.id, p]));

const cppIntLiteral = (n) => (n === -2147483648 ? "(-2147483647 - 1)" : String(n));
const cpp1D = (arr) => `{${arr.map(cppIntLiteral).join(", ")}}`;
const java1D = (arr) => `new int[]{${arr.join(", ")}}`;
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

const cppJsonStrHelper = `
    auto printJsonStr = [](const string& s) {
        cout << "\\"";
        for (char c : s) {
            if (c == '\\\\' || c == '\\"') cout << '\\\\';
            cout << c;
        }
        cout << "\\"\\n";
    };
`;

const javaJsonStrHelper = `
        java.util.function.Consumer<String> printJsonStr = (s) -> {
            StringBuilder sb = new StringBuilder("\\"");
            for (int i = 0; i < s.length(); i++) {
                char c = s.charAt(i);
                if (c == '\\\\' || c == '"') sb.append('\\\\');
                sb.append(c);
            }
            sb.append("\\"");
            System.out.println(sb.toString());
        };
`;

function buildOpsCpp(className, cases) {
  return cases
    .map((c) => {
      const lines = ["    {", `        ${className} ds;`, '        cout << "[";', "        bool first = true;"];
      for (const [op, arg] of c.ops) {
        if (op === "push") {
          lines.push(`        ds.push(${arg});`);
          lines.push('        if (!first) cout << ","; first = false; cout << "null";');
        } else if (op === "pop" || op === "top" || op === "peek") {
          lines.push(`        if (!first) cout << ","; first = false; cout << ds.${op}();`);
        } else if (op === "isEmpty") {
          lines.push(
            '        if (!first) cout << ","; first = false; cout << (ds.isEmpty() ? "true" : "false");'
          );
        }
      }
      lines.push('        cout << "]\\n";', "    }");
      return lines.join("\n");
    })
    .join("\n");
}

function buildOpsJava(className, cases) {
  return cases
    .map((c) => {
      const lines = [
        "        {",
        `            ${className} ds = new ${className}();`,
        '            StringBuilder sb = new StringBuilder("[");',
        "            boolean first = true;",
      ];
      for (const [op, arg] of c.ops) {
        if (op === "push") {
          lines.push(`            ds.push(${arg});`);
          lines.push('            if (!first) sb.append(","); first = false; sb.append("null");');
        } else if (op === "pop" || op === "top" || op === "peek") {
          lines.push(`            if (!first) sb.append(","); first = false; sb.append(ds.${op}());`);
        } else if (op === "isEmpty") {
          lines.push('            if (!first) sb.append(","); first = false; sb.append(ds.isEmpty());');
        }
      }
      lines.push('            sb.append("]");', "            System.out.println(sb.toString());", "        }");
      return lines.join("\n");
    })
    .join("\n");
}

const SPECS = [
  // #235
  {
    id: "maximum-points-you-can-obtain-from-cards-",
    cases: [
      { label: "Sample 1", cardScore: [1, 2, 3, 4, 5, 6], k: 3, expected: 15 },
      { label: "Sample 2", cardScore: [5, 4, 1, 8, 7, 1, 3], k: 3, expected: 12 },
      { label: "Sample 3", cardScore: [9, 10, 1, 2, 3, 5], k: 5, expected: 29 },
      { label: "Edge k=1", cardScore: [100, 1, 2, 50], k: 1, expected: 100 },
      { label: "Edge k=n", cardScore: [2, 4, 6], k: 3, expected: 12 },
      { label: "Edge single", cardScore: [7], k: 1, expected: 7 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> a = ${cpp1D(c.cardScore)}; Solution sol; cout << sol.maxScore(a, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] a = ${java1D(c.cardScore)}; Solution sol = new Solution(); System.out.println(sol.maxScore(a, ${c.k})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #236
  {
    id: "longest-substring-without-repeating-characters",
    cases: [
      { label: "Sample 1", s: "abcddabac", expected: 4 },
      { label: "Sample 2", s: "aaabbbccc", expected: 2 },
      { label: "Sample 3", s: "aaaa", expected: 1 },
      { label: "Edge all unique", s: "abcdef", expected: 6 },
      { label: "Edge single", s: "z", expected: 1 },
      { label: "Edge empty", s: "", expected: 0 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { string s = ${cppStr(c.s)}; Solution sol; cout << sol.longestNonRepeatingSubstring(s) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { Solution sol = new Solution(); System.out.println(sol.longestNonRepeatingSubstring(${javaStr(c.s)})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #237
  {
    id: "max-consecutive-ones-iii",
    cases: [
      { label: "Sample 1", nums: [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k: 3, expected: 10 },
      { label: "Sample 2", nums: [0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1], k: 3, expected: 9 },
      { label: "Sample 3", nums: [1, 1, 0, 0, 1], k: 3, expected: 5 },
      { label: "Edge k=0", nums: [1, 0, 1, 1, 0, 1], k: 0, expected: 2 },
      { label: "Edge all zeros k=0", nums: [0, 0, 0], k: 0, expected: 0 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> a = ${cpp1D(c.nums)}; Solution sol; cout << sol.longestOnes(a, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] a = ${java1D(c.nums)}; Solution sol = new Solution(); System.out.println(sol.longestOnes(a, ${c.k})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #238
  {
    id: "fruit-into-baskets",
    cases: [
      { label: "Sample 1", fruits: [1, 2, 1], expected: 3 },
      { label: "Sample 2", fruits: [1, 2, 3, 2, 2], expected: 4 },
      { label: "Sample 3", fruits: [1, 2, 3, 4, 5], expected: 2 },
      { label: "Edge single", fruits: [0], expected: 1 },
      { label: "Edge all same", fruits: [2, 2, 2, 2], expected: 4 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    { vector<int> f = ${cpp1D(c.fruits)}; Solution sol; cout << sol.totalFruits(f) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] f = ${java1D(c.fruits)}; Solution sol = new Solution(); System.out.println(sol.totalFruits(f)); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #239
  {
    id: "longest-substring-with-at-most-k-distinct-characters",
    cases: [
      { label: "Sample 1", s: "aababbcaacc", k: 2, expected: 6 },
      { label: "Sample 2", s: "abcddefg", k: 3, expected: 4 },
      { label: "Sample 3", s: "abccab", k: 4, expected: 6 },
      { label: "Edge k=1", s: "aaabbbcc", k: 1, expected: 3 },
      { label: "Edge single", s: "a", k: 1, expected: 1 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { string s = ${cppStr(c.s)}; Solution sol; cout << sol.kDistinctChar(s, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { Solution sol = new Solution(); System.out.println(sol.kDistinctChar(${javaStr(c.s)}, ${c.k})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #240
  {
    id: "longest-repeating-character-replacement",
    cases: [
      { label: "Sample 1", s: "BAABAABBBAAA", k: 2, expected: 6 },
      { label: "Sample 2", s: "AABABBA", k: 1, expected: 4 },
      { label: "Sample 3", s: "ABCDEF", k: 1, expected: 2 },
      { label: "Edge k=0", s: "AAABBB", k: 0, expected: 3 },
      { label: "Edge single", s: "Z", k: 0, expected: 1 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { Solution sol; cout << sol.characterReplacement(${cppStr(c.s)}, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { Solution sol = new Solution(); System.out.println(sol.characterReplacement(${javaStr(c.s)}, ${c.k})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #241
  {
    id: "minimum-window-substring-",
    cases: [
      { label: "Sample 1", s: "ADOBECODEBANC", t: "ABC", expected: "BANC" },
      { label: "Sample 2", s: "a", t: "a", expected: "a" },
      { label: "Sample 3", s: "aAbBDdcC", t: "Bc", expected: "BDdc" },
      { label: "Edge no match", s: "abc", t: "abd", expected: "" },
      { label: "Edge duplicates", s: "aa", t: "aa", expected: "aa" },
      { label: "Edge s shorter than t", s: "a", t: "aa", expected: "" },
    ],
    cppMain: (cases) =>
      cppJsonStrHelper +
      cases
        .map(
          (c) => `    { Solution sol; printJsonStr(sol.minWindow(${cppStr(c.s)}, ${cppStr(c.t)})); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      javaJsonStrHelper +
      cases
        .map(
          (c) =>
            `        { Solution sol = new Solution(); printJsonStr.accept(sol.minWindow(${javaStr(c.s)}, ${javaStr(c.t)})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #242
  {
    id: "minimum-window-subsequence",
    cases: [
      { label: "Sample 1", s1: "abcdebdde", s2: "bde", expected: "bcde" },
      { label: "Sample 2", s1: "jmeqsiwvaovvnbstl", s2: "u", expected: "" },
      { label: "Sample 3", s1: "fhhjkeejkdjjs", s2: "jkj", expected: "jkdj" },
      { label: "Edge exact", s1: "abc", s2: "abc", expected: "abc" },
      { label: "Edge repeated chars", s1: "abbab", s2: "bb", expected: "bb" },
    ],
    cppMain: (cases) =>
      cppJsonStrHelper +
      cases
        .map(
          (c) => `    { Solution sol; printJsonStr(sol.minWindow(${cppStr(c.s1)}, ${cppStr(c.s2)})); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      javaJsonStrHelper +
      cases
        .map(
          (c) =>
            `        { Solution sol = new Solution(); printJsonStr.accept(sol.minWindow(${javaStr(c.s1)}, ${javaStr(c.s2)})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #243
  {
    id: "number-of-substrings-containing-all-three-characters",
    cases: [
      { label: "Sample 1", s: "abcba", expected: 5 },
      { label: "Sample 2", s: "ccabcc", expected: 8 },
      { label: "Sample 3", s: "abccba", expected: 7 },
      { label: "Edge missing c", s: "ababab", expected: 0 },
      { label: "Edge minimal", s: "cba", expected: 1 },
    ],
    cppMain: (cases) =>
      cases
        .map((c) => `    { Solution sol; cout << sol.numberOfSubstrings(${cppStr(c.s)}) << "\\n"; }`)
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) => `        { Solution sol = new Solution(); System.out.println(sol.numberOfSubstrings(${javaStr(c.s)})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #244
  {
    id: "binary-subarrays-with-sum",
    cases: [
      { label: "Sample 1", nums: [1, 1, 0, 1, 0, 0, 1], goal: 3, expected: 4 },
      { label: "Sample 2", nums: [0, 0, 0, 0, 1], goal: 0, expected: 10 },
      { label: "Sample 3", nums: [1, 0, 1, 0, 1], goal: 2, expected: 4 },
      { label: "Edge all zeros goal=0", nums: [0, 0, 0], goal: 0, expected: 6 },
      { label: "Edge all ones goal=0", nums: [1, 1], goal: 0, expected: 0 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> a = ${cpp1D(c.nums)}; Solution sol; cout << sol.numSubarraysWithSum(a, ${c.goal}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] a = ${java1D(c.nums)}; Solution sol = new Solution(); System.out.println(sol.numSubarraysWithSum(a, ${c.goal})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #245
  {
    id: "count-number-of-nice-subarrays",
    cases: [
      { label: "Sample 1", nums: [1, 1, 2, 1, 1], k: 3, expected: 2 },
      { label: "Sample 2", nums: [4, 8, 2], k: 1, expected: 0 },
      { label: "Sample 3", nums: [41, 3, 5], k: 2, expected: 2 },
      { label: "Edge even padding", nums: [2, 2, 1, 2, 1, 2], k: 2, expected: 6 },
      { label: "Edge single odd", nums: [7], k: 1, expected: 1 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> a = ${cpp1D(c.nums)}; Solution sol; cout << sol.numberOfOddSubarrays(a, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] a = ${java1D(c.nums)}; Solution sol = new Solution(); System.out.println(sol.numberOfOddSubarrays(a, ${c.k})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #246
  {
    id: "subarrays-with-k-different-integers",
    cases: [
      { label: "Sample 1", nums: [1, 2, 1, 2, 3], k: 2, expected: 7 },
      { label: "Sample 2", nums: [1, 2, 1, 3, 4], k: 3, expected: 3 },
      { label: "Sample 3", nums: [1, 1, 1, 1], k: 1, expected: 10 },
      { label: "Edge k > distinct", nums: [1, 2, 1], k: 3, expected: 0 },
      { label: "Edge single", nums: [5], k: 1, expected: 1 },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) =>
            `    { vector<int> a = ${cpp1D(c.nums)}; Solution sol; cout << sol.subarraysWithKDistinct(a, ${c.k}) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map(
          (c) =>
            `        { int[] a = ${java1D(c.nums)}; Solution sol = new Solution(); System.out.println(sol.subarraysWithKDistinct(a, ${c.k})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #247
  {
    id: "implement-stack-using-arrays",
    cases: [
      {
        label: "Sample 1",
        ops: [["push", 5], ["push", 10], ["top"], ["pop"], ["isEmpty"]],
        expected: [null, null, 10, 10, false],
      },
      {
        label: "Sample 2",
        ops: [["isEmpty"], ["push", 1], ["pop"], ["isEmpty"]],
        expected: [true, null, 1, true],
      },
      {
        label: "Sample 3",
        ops: [["isEmpty"]],
        expected: [true],
      },
      {
        label: "Edge resize > 16",
        ops: [
          ...Array.from({ length: 20 }, (_, i) => ["push", i + 1]),
          ["top"],
          ...Array.from({ length: 20 }, () => ["pop"]),
          ["isEmpty"],
        ],
        expected: [
          ...Array.from({ length: 20 }, () => null),
          20,
          ...Array.from({ length: 20 }, (_, i) => 20 - i),
          true,
        ],
      },
    ],
    cppMain: (cases) => buildOpsCpp("ArrayStack", cases),
    javaMain: (cases) => buildOpsJava("ArrayStack", cases),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #248
  {
    id: "implement-queue-using-arrays",
    cases: [
      {
        label: "Sample 1",
        ops: [["push", 5], ["push", 10], ["peek"], ["pop"], ["isEmpty"]],
        expected: [null, null, 5, 5, false],
      },
      {
        label: "Sample 2",
        ops: [["isEmpty"]],
        expected: [true],
      },
      {
        label: "Sample 3",
        ops: [["push", 1], ["pop"], ["isEmpty"]],
        expected: [null, 1, true],
      },
      {
        label: "Edge wrap-around & resize > 16",
        ops: [
          ...Array.from({ length: 10 }, (_, i) => ["push", i + 1]),
          ...Array.from({ length: 5 }, () => ["pop"]),
          ...Array.from({ length: 20 }, (_, i) => ["push", i + 11]),
          ["peek"],
          ...Array.from({ length: 25 }, () => ["pop"]),
          ["isEmpty"],
        ],
        expected: [
          ...Array.from({ length: 10 }, () => null),
          1, 2, 3, 4, 5,
          ...Array.from({ length: 20 }, () => null),
          6,
          ...Array.from({ length: 25 }, (_, i) => i + 6),
          true,
        ],
      },
    ],
    cppMain: (cases) => buildOpsCpp("ArrayQueue", cases),
    javaMain: (cases) => buildOpsJava("ArrayQueue", cases),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #249
  {
    id: "implement-stack-using-queue",
    cases: [
      {
        label: "Sample 1",
        ops: [["push", 4], ["push", 8], ["pop"], ["top"], ["isEmpty"]],
        expected: [null, null, 8, 4, false],
      },
      {
        label: "Sample 2",
        ops: [["isEmpty"]],
        expected: [true],
      },
      {
        label: "Sample 3",
        ops: [["push", 6], ["pop"], ["isEmpty"]],
        expected: [null, 6, true],
      },
      {
        label: "Edge interleaved",
        ops: [
          ["push", 1], ["push", 2], ["pop"],
          ["push", 3], ["push", 4], ["top"],
          ["pop"], ["pop"], ["pop"], ["isEmpty"],
        ],
        expected: [null, null, 2, null, null, 4, 4, 3, 1, true],
      },
    ],
    cppMain: (cases) => buildOpsCpp("QueueStack", cases),
    javaMain: (cases) => buildOpsJava("QueueStack", cases),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #250
  {
    id: "implement-queue-using-stack",
    cases: [
      {
        label: "Sample 1",
        ops: [["push", 4], ["push", 8], ["pop"], ["peek"], ["isEmpty"]],
        expected: [null, null, 4, 8, false],
      },
      {
        label: "Sample 2",
        ops: [["isEmpty"]],
        expected: [true],
      },
      {
        label: "Sample 3",
        ops: [["push", 6], ["pop"], ["isEmpty"]],
        expected: [null, 6, true],
      },
      {
        label: "Edge interleaved",
        ops: [
          ["push", 1], ["push", 2], ["pop"],
          ["push", 3], ["push", 4], ["peek"],
          ["pop"], ["pop"], ["pop"], ["isEmpty"],
        ],
        expected: [null, null, 1, null, null, 2, 2, 3, 4, true],
      },
    ],
    cppMain: (cases) => buildOpsCpp("StackQueue", cases),
    javaMain: (cases) => buildOpsJava("StackQueue", cases),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #251
  {
    id: "implement-stack-using-linkedlist",
    cases: [
      {
        label: "Sample 1",
        ops: [["push", 3], ["push", 7], ["pop"], ["top"], ["isEmpty"]],
        expected: [null, null, 7, 3, false],
      },
      {
        label: "Sample 2",
        ops: [["isEmpty"]],
        expected: [true],
      },
      {
        label: "Sample 3",
        ops: [["push", 2], ["pop"], ["isEmpty"]],
        expected: [null, 2, true],
      },
      {
        label: "Edge interleaved",
        ops: [
          ["push", 10], ["push", 20], ["pop"],
          ["push", 30], ["top"], ["pop"], ["pop"], ["isEmpty"],
        ],
        expected: [null, null, 20, null, 30, 30, 10, true],
      },
    ],
    cppMain: (cases) => buildOpsCpp("LinkedListStack", cases),
    javaMain: (cases) => buildOpsJava("LinkedListStack", cases),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #252
  {
    id: "implement-queue-using-linkedlist",
    cases: [
      {
        label: "Sample 1",
        ops: [["push", 3], ["push", 7], ["peek"], ["pop"], ["isEmpty"]],
        expected: [null, null, 3, 3, false],
      },
      {
        label: "Sample 2",
        ops: [["push", 2], ["pop"], ["isEmpty"]],
        expected: [null, 2, true],
      },
      {
        label: "Sample 3",
        ops: [["isEmpty"]],
        expected: [true],
      },
      {
        label: "Edge drain & refill",
        ops: [
          ["push", 1], ["pop"], ["isEmpty"],
          ["push", 9], ["push", 10], ["peek"],
          ["pop"], ["pop"], ["isEmpty"],
        ],
        expected: [null, 1, true, null, null, 9, 9, 10, true],
      },
    ],
    cppMain: (cases) => buildOpsCpp("LinkedListQueue", cases),
    javaMain: (cases) => buildOpsJava("LinkedListQueue", cases),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #253
  {
    id: "balanced-paranthesis",
    cases: [
      { label: "Sample 1", s: "()[{}()]", expected: true },
      { label: "Sample 2", s: "[()", expected: false },
      { label: "Sample 3", s: "{[()]}", expected: true },
      { label: "Edge mismatched crossing", s: "([)]", expected: false },
      { label: "Edge closing first", s: "]()" , expected: false },
      { label: "Edge empty", s: "", expected: true },
    ],
    cppMain: (cases) =>
      cases
        .map(
          (c) => `    { Solution sol; cout << (sol.isValid(${cppStr(c.s)}) ? "true" : "false") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      cases
        .map((c) => `        { Solution sol = new Solution(); System.out.println(sol.isValid(${javaStr(c.s)})); }`)
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #254
  {
    id: "infix-to-postfix-conversion",
    cases: [
      { label: "Sample 1", s: "a+b*c", expected: "abc*+" },
      { label: "Sample 2", s: "(a+b)*c", expected: "ab+c*" },
      { label: "Sample 3", s: "a+b*c^d-e^f*g+h", expected: "abcd^*+ef^g*-h+" },
      { label: "Edge right-assoc ^", s: "a^b^c", expected: "abc^^" },
      { label: "Edge nested parens", s: "((a+b)*(c-d))/e", expected: "ab+cd-*e/" },
      { label: "Edge single", s: "x", expected: "x" },
    ],
    cppMain: (cases) =>
      cppJsonStrHelper +
      cases
        .map((c) => `    { Solution sol; printJsonStr(sol.infixToPostfix(${cppStr(c.s)})); }`)
        .join("\n"),
    javaMain: (cases) =>
      javaJsonStrHelper +
      cases
        .map(
          (c) => `        { Solution sol = new Solution(); printJsonStr.accept(sol.infixToPostfix(${javaStr(c.s)})); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },
];

function runVerification() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "dsa-batch13-"));
  const failures = [];
  let totalProblems = 0;
  let totalImplRuns = 0;
  let totalCaseAssertions = 0;

  try {
    for (const spec of SPECS) {
      const problem = byId.get(spec.id);
      if (!problem) {
        failures.push(`Missing problem in DSA_BATCH_13: ${spec.id}`);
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
            const same = JSON.stringify(a) === JSON.stringify(b);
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
    console.error(`\nBatch 13 verification FAILED (${failures.length} issues):`);
    for (const f of failures) console.error(" -", f);
    process.exit(1);
  }

  console.log(
    `\nBatch 13 verification PASSED: ${totalProblems} problems, ${totalImplRuns} compiled/executed implementations, ${totalCaseAssertions} test assertions.`
  );
}

runVerification();
