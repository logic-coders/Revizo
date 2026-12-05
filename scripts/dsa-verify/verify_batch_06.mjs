import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DSA_BATCH_06 } from "../../src/data/dsa/batches/batch-06.ts";

function cppVec(arr) {
  return `{${arr.join(", ")}}`;
}

function javaIntArr(arr) {
  return `new int[]{${arr.join(", ")}}`;
}

function javaArrList(arr) {
  return `new ArrayList<>(Arrays.asList(${arr.map((x) => String(x)).join(", ")}))`;
}

const TEST_SUITES = {
  "longest-consecutive-sequence-in-an-array": {
    type: "vecInt_to_int",
    method: "longestConsecutive",
    cases: [
      { label: "Sample 1", nums: [100, 4, 200, 1, 3, 2], expected: 4 },
      { label: "Sample 2", nums: [0, 3, 7, 2, 5, 8, 4, 6, 0, 1], expected: 9 },
      { label: "Sample 3", nums: [1, 9, 3, 10, 4, 20, 2], expected: 4 },
      { label: "Edge: Empty", nums: [], expected: 0 },
      { label: "Edge: Single", nums: [42], expected: 1 },
      { label: "Edge: Negatives & Duplicates", nums: [-3, -2, -2, -1, 0, 5], expected: 4 },
    ],
  },
  "longest-subarray-with-sum-k": {
    type: "vecInt_int_to_int",
    method: "longestSubarray",
    cases: [
      { label: "Sample 1", nums: [10, 5, 2, 7, 1, 9], k: 15, expected: 4 },
      { label: "Sample 2", nums: [-3, 2, 1], k: 6, expected: 0 },
      { label: "Sample 3", nums: [-1, 1, 1], k: 1, expected: 3 },
      { label: "Edge: Zero sum prefix", nums: [0, 0, 0, 1], k: 1, expected: 4 },
      { label: "Edge: Negative k", nums: [-2, -1, 2, 1], k: -3, expected: 2 },
    ],
  },
  "largest-subarray-with-sum-0": {
    type: "vecInt_to_int",
    method: "maxLen",
    cases: [
      { label: "Sample 1", nums: [15, -2, 2, -8, 1, 7, 10, 23], expected: 5 },
      { label: "Sample 2", nums: [2, 10, 4], expected: 0 },
      { label: "Sample 3", nums: [0, 0, 0, 0], expected: 4 },
      { label: "Edge: Full array sums 0", nums: [1, -1, 3, -3], expected: 4 },
      { label: "Edge: Single zero", nums: [0], expected: 1 },
    ],
  },
  "count-subarrays-with-given-sum": {
    type: "vecInt_int_to_int",
    method: "subarraySum",
    cases: [
      { label: "Sample 1", nums: [1, 1, 1], k: 2, expected: 2 },
      { label: "Sample 2", nums: [1, 2, 3], k: 3, expected: 2 },
      { label: "Sample 3", nums: [3, 1, 2, 4], k: 6, expected: 2 },
      { label: "Edge: Zeros", nums: [0, 0, 0], k: 0, expected: 6 },
      { label: "Edge: Negatives", nums: [1, -1, 0], k: 0, expected: 3 },
    ],
  },
  "count-subarrays-with-given-xor-k": {
    type: "vecInt_int_to_int",
    method: "subarraysWithXorK",
    cases: [
      { label: "Sample 1", nums: [4, 2, 2, 6, 4], k: 6, expected: 4 },
      { label: "Sample 2", nums: [5, 6, 7, 8, 9], k: 5, expected: 2 },
      { label: "Sample 3", nums: [5, 2, 9], k: 7, expected: 1 },
      { label: "Edge: Single element match", nums: [6], k: 6, expected: 1 },
      { label: "Edge: Repeating cancel", nums: [1, 1, 1, 1], k: 1, expected: 6 },
    ],
  },
  "search-x-in-sorted-array": {
    type: "vecInt_int_to_int",
    method: "search",
    cases: [
      { label: "Sample 1", nums: [-1, 0, 3, 5, 9, 12], k: 9, expected: 4 },
      { label: "Sample 2", nums: [-1, 0, 3, 5, 9, 12], k: 2, expected: -1 },
      { label: "Sample 3", nums: [-1, 0, 3, 5, 9, 12], k: -1, expected: 0 },
      { label: "Edge: Single hit", nums: [5], k: 5, expected: 0 },
      { label: "Edge: Single miss", nums: [5], k: -5, expected: -1 },
    ],
  },
  "lower-bound-": {
    type: "vecInt_int_to_int",
    method: "lowerBound",
    cases: [
      { label: "Sample 1", nums: [1, 2, 2, 3], k: 2, expected: 1 },
      { label: "Sample 2", nums: [3, 5, 8, 15, 19], k: 9, expected: 3 },
      { label: "Sample 3", nums: [3, 5, 8, 15, 19], k: 3, expected: 0 },
      { label: "Edge: All smaller", nums: [1, 2, 3], k: 10, expected: 3 },
      { label: "Edge: All greater", nums: [5, 6, 7], k: 1, expected: 0 },
    ],
  },
  "upper-bound": {
    type: "vecInt_int_to_int",
    method: "upperBound",
    cases: [
      { label: "Sample 1", nums: [1, 2, 2, 3], k: 2, expected: 3 },
      { label: "Sample 2", nums: [3, 5, 8, 15, 19], k: 9, expected: 3 },
      { label: "Sample 3", nums: [3, 5, 8, 15, 19], k: 3, expected: 1 },
      { label: "Edge: All <= x", nums: [1, 2, 2, 2], k: 2, expected: 4 },
      { label: "Edge: All > x", nums: [5, 6, 7], k: 4, expected: 0 },
    ],
  },
  "search-insert-position": {
    type: "vecInt_int_to_int",
    method: "searchInsert",
    cases: [
      { label: "Sample 1", nums: [1, 3, 5, 6], k: 5, expected: 2 },
      { label: "Sample 2", nums: [1, 3, 5, 6], k: 2, expected: 1 },
      { label: "Sample 3", nums: [1, 3, 5, 6], k: 7, expected: 4 },
      { label: "Edge: Before first", nums: [1, 3, 5, 6], k: 0, expected: 0 },
      { label: "Edge: Single element equal", nums: [5], k: 5, expected: 0 },
    ],
  },
  "floor-and-ceil-in-sorted-array": {
    type: "vecInt_int_to_pairArr",
    method: "getFloorAndCeil",
    cases: [
      { label: "Sample 1", nums: [3, 4, 4, 7, 8, 10], k: 5, expected: [4, 7] },
      { label: "Sample 2", nums: [3, 4, 4, 7, 8, 10], k: 8, expected: [8, 8] },
      { label: "Sample 3", nums: [2, 4, 6, 8, 10, 12, 14], k: 1, expected: [-1, 2] },
      { label: "Edge: Greater than max", nums: [2, 4, 6], k: 10, expected: [6, -1] },
      { label: "Edge: Single element match", nums: [5], k: 5, expected: [5, 5] },
    ],
  },
  "first-and-last-occurrence": {
    type: "vecInt_int_to_pairArr",
    method: "searchRange",
    cases: [
      { label: "Sample 1", nums: [5, 7, 7, 8, 8, 10], k: 8, expected: [3, 4] },
      { label: "Sample 2", nums: [5, 7, 7, 8, 8, 10], k: 6, expected: [-1, -1] },
      { label: "Sample 3", nums: [5, 7, 7, 8, 8, 10], k: 5, expected: [0, 0] },
      { label: "Edge: Empty array", nums: [], k: 0, expected: [-1, -1] },
      { label: "Edge: All identical", nums: [8, 8, 8, 8], k: 8, expected: [0, 3] },
    ],
  },
  "search-in-rotated-sorted-array-i": {
    type: "vecInt_int_to_int",
    method: "search",
    cases: [
      { label: "Sample 1", nums: [4, 5, 6, 7, 0, 1, 2], k: 0, expected: 4 },
      { label: "Sample 2", nums: [4, 5, 6, 7, 0, 1, 2], k: 3, expected: -1 },
      { label: "Sample 3", nums: [4, 5, 6, 7, 0, 1, 2], k: 5, expected: 1 },
      { label: "Edge: Unrotated", nums: [1, 2, 3, 4, 5], k: 4, expected: 3 },
      { label: "Edge: Single element miss", nums: [1], k: 0, expected: -1 },
    ],
  },
  "search-in-rotated-sorted-array-2": {
    type: "vecInt_int_to_bool",
    method: "searchInARotatedSortedArrayII",
    cases: [
      { label: "Sample 1", nums: [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k: 3, expected: true },
      { label: "Sample 2", nums: [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k: 10, expected: false },
      { label: "Sample 3", nums: [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k: 7, expected: true },
      { label: "Edge: Ambiguous ends", nums: [1, 0, 1, 1, 1], k: 0, expected: true },
      { label: "Edge: All equal miss", nums: [2, 2, 2, 2], k: 3, expected: false },
    ],
  },
  "find-minimum-in-rotated-sorted-array": {
    type: "vecInt_or_arrList_to_int",
    method: "findMin",
    cases: [
      { label: "Sample 1", nums: [4, 5, 6, 7, 0, 1, 2, 3], expected: 0 },
      { label: "Sample 2", nums: [3, 4, 5, 1, 2], expected: 1 },
      { label: "Sample 3", nums: [4, 5, 6, 7, -7, 1, 2, 3], expected: -7 },
      { label: "Edge: Unrotated", nums: [1, 2, 3, 4], expected: 1 },
      { label: "Edge: Two rotated", nums: [2, 1], expected: 1 },
      { label: "Edge: Single element", nums: [9], expected: 9 },
    ],
  },
  "find-out-how-many-times-the-array-is-rotated": {
    type: "vecInt_or_arrList_to_int",
    method: "findKRotation",
    cases: [
      { label: "Sample 1", nums: [4, 5, 6, 7, 0, 1, 2, 3], expected: 4 },
      { label: "Sample 2", nums: [3, 4, 5, 1, 2], expected: 3 },
      { label: "Sample 3", nums: [4, 5, 1, 2], expected: 2 },
      { label: "Edge: Unrotated (0)", nums: [1, 2, 3, 4, 5], expected: 0 },
      { label: "Edge: n-1 rotations", nums: [2, 3, 4, 5, 1], expected: 4 },
      { label: "Edge: Single element", nums: [10], expected: 0 },
    ],
  },
  "single-element-in-sorted-array": {
    type: "vecInt_to_int",
    method: "singleNonDuplicate",
    cases: [
      { label: "Sample 1", nums: [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6], expected: 4 },
      { label: "Sample 2", nums: [1, 1, 3, 5, 5], expected: 3 },
      { label: "Sample 3", nums: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7], expected: 7 },
      { label: "Edge: Single at index 0", nums: [-5, 1, 1, 2, 2], expected: -5 },
      { label: "Edge: Length 1", nums: [42], expected: 42 },
    ],
  },
  "count-occurrences-in-a-sorted-array": {
    type: "vecInt_int_to_int",
    method: "countOccurrences",
    cases: [
      { label: "Sample 1", nums: [0, 0, 1, 1, 1, 2, 3], k: 1, expected: 3 },
      { label: "Sample 2", nums: [5, 5, 5, 5, 5, 5], k: 5, expected: 6 },
      { label: "Sample 3", nums: [2, 4, 6, 8, 10], k: 3, expected: 0 },
      { label: "Edge: Sample case 3", nums: [1, 2, 2, 2, 3, 4, 4, 5], k: 4, expected: 2 },
      { label: "Edge: Single element hit", nums: [7], k: 7, expected: 1 },
    ],
  },
  "find-square-root-of-a-number": {
    type: "int_to_int",
    method: "floorSqrt",
    cases: [
      { label: "Sample 1", n: 36, expected: 6 },
      { label: "Sample 2", n: 28, expected: 5 },
      { label: "Sample 3", n: 0, expected: 0 },
      { label: "Edge: 1", n: 1, expected: 1 },
      { label: "Edge: 50", n: 50, expected: 7 },
      { label: "Edge: INT_MAX", n: 2147483647, expected: 46340 },
      { label: "Edge: Exact 46340^2", n: 2147395600, expected: 46340 },
      { label: "Edge: 46340^2 - 1", n: 2147395599, expected: 46339 },
    ],
  },
  "find-nth-root-of-a-number": {
    type: "twoInt_to_int",
    method: "NthRoot",
    cases: [
      { label: "Sample 1", a: 3, b: 27, expected: 3 },
      { label: "Sample 2", a: 4, b: 69, expected: -1 },
      { label: "Sample 3", a: 4, b: 81, expected: 3 },
      { label: "Edge: N=30, M=1", a: 30, b: 1, expected: 1 },
      { label: "Edge: N=30, M=10^9", a: 30, b: 1000000000, expected: -1 },
      { label: "Edge: N=1, M=50000", a: 1, b: 50000, expected: 50000 },
      { label: "Edge: N=3, M=10^9", a: 3, b: 1000000000, expected: 1000 },
    ],
  },
  "find-the-smallest-divisor": {
    type: "vecInt_int_to_int",
    method: "smallestDivisor",
    cases: [
      { label: "Sample 1", nums: [1, 2, 3, 4, 5], k: 8, expected: 3 },
      { label: "Sample 2", nums: [8, 4, 2, 3], k: 10, expected: 2 },
      { label: "Sample 3", nums: [8, 4, 2, 3], k: 4, expected: 8 },
      { label: "Edge: Single element", nums: [10], k: 1, expected: 10 },
      { label: "Edge: 32-bit sum overflow guard (sum > 2.15e9 at d=1)", nums: Array(2200).fill(1000000), k: 220000, expected: 10000 },
    ],
  },
};

function buildCppDriver(suite, cases) {
  const lines = [];
  lines.push("int main() {");
  lines.push("    Solution sol;");
  cases.forEach((c, idx) => {
    if (suite.type === "vecInt_to_int") {
      lines.push(`    { vector<int> a${idx} = ${cppVec(c.nums)}; int res = sol.${suite.method}(a${idx}); if (res != ${c.expected}) { cerr << "FAIL ${c.label}: got " << res << " expected ${c.expected}\\n"; return 1; } }`);
    } else if (suite.type === "vecInt_int_to_int") {
      lines.push(`    { vector<int> a${idx} = ${cppVec(c.nums)}; int res = sol.${suite.method}(a${idx}, ${c.k}); if (res != ${c.expected}) { cerr << "FAIL ${c.label}: got " << res << " expected ${c.expected}\\n"; return 1; } }`);
    } else if (suite.type === "vecInt_int_to_pairArr") {
      lines.push(`    { vector<int> a${idx} = ${cppVec(c.nums)}; vector<int> res = sol.${suite.method}(a${idx}, ${c.k}); vector<int> exp = ${cppVec(c.expected)}; if (res != exp) { cerr << "FAIL ${c.label}\\n"; return 1; } }`);
    } else if (suite.type === "vecInt_int_to_bool") {
      lines.push(`    { vector<int> a${idx} = ${cppVec(c.nums)}; bool res = sol.${suite.method}(a${idx}, ${c.k}); if (res != ${c.expected ? "true" : "false"}) { cerr << "FAIL ${c.label}\\n"; return 1; } }`);
    } else if (suite.type === "vecInt_or_arrList_to_int") {
      lines.push(`    { vector<int> a${idx} = ${cppVec(c.nums)}; int res = sol.${suite.method}(a${idx}); if (res != ${c.expected}) { cerr << "FAIL ${c.label}: got " << res << " expected ${c.expected}\\n"; return 1; } }`);
    } else if (suite.type === "int_to_int") {
      lines.push(`    { int res = sol.${suite.method}(${c.n}); if (res != ${c.expected}) { cerr << "FAIL ${c.label}: got " << res << " expected ${c.expected}\\n"; return 1; } }`);
    } else if (suite.type === "twoInt_to_int") {
      lines.push(`    { int res = sol.${suite.method}(${c.a}, ${c.b}); if (res != ${c.expected}) { cerr << "FAIL ${c.label}: got " << res << " expected ${c.expected}\\n"; return 1; } }`);
    }
  });
  lines.push("    return 0;");
  lines.push("}");
  return lines.join("\n");
}

function buildJavaDriver(suite, cases) {
  const lines = [];
  lines.push("public class Main {");
  lines.push("    public static void main(String[] args) {");
  lines.push("        Solution sol = new Solution();");
  cases.forEach((c, idx) => {
    if (suite.type === "vecInt_to_int") {
      lines.push(`        { int[] a${idx} = ${javaIntArr(c.nums)}; int res = sol.${suite.method}(a${idx}); if (res != ${c.expected}) throw new AssertionError("FAIL ${c.label}: got " + res + " expected ${c.expected}"); }`);
    } else if (suite.type === "vecInt_int_to_int") {
      lines.push(`        { int[] a${idx} = ${javaIntArr(c.nums)}; int res = sol.${suite.method}(a${idx}, ${c.k}); if (res != ${c.expected}) throw new AssertionError("FAIL ${c.label}: got " + res + " expected ${c.expected}"); }`);
    } else if (suite.type === "vecInt_int_to_pairArr") {
      lines.push(`        { int[] a${idx} = ${javaIntArr(c.nums)}; int[] res = sol.${suite.method}(a${idx}, ${c.k}); int[] exp = ${javaIntArr(c.expected)}; if (!Arrays.equals(res, exp)) throw new AssertionError("FAIL ${c.label}: got " + Arrays.toString(res)); }`);
    } else if (suite.type === "vecInt_int_to_bool") {
      lines.push(`        { int[] a${idx} = ${javaIntArr(c.nums)}; boolean res = sol.${suite.method}(a${idx}, ${c.k}); if (res != ${c.expected ? "true" : "false"}) throw new AssertionError("FAIL ${c.label}"); }`);
    } else if (suite.type === "vecInt_or_arrList_to_int") {
      lines.push(`        { ArrayList<Integer> a${idx} = ${javaArrList(c.nums)}; int res = sol.${suite.method}(a${idx}); if (res != ${c.expected}) throw new AssertionError("FAIL ${c.label}: got " + res + " expected ${c.expected}"); }`);
    } else if (suite.type === "int_to_int") {
      lines.push(`        { int res = sol.${suite.method}(${c.n}); if (res != ${c.expected}) throw new AssertionError("FAIL ${c.label}: got " + res + " expected ${c.expected}"); }`);
    } else if (suite.type === "twoInt_to_int") {
      lines.push(`        { int res = sol.${suite.method}(${c.a}, ${c.b}); if (res != ${c.expected}) throw new AssertionError("FAIL ${c.label}: got " + res + " expected ${c.expected}"); }`);
    }
  });
  lines.push("    }");
  lines.push("}");
  return lines.join("\n");
}

function normalizeJavaSource(javaCode) {
  const lines = javaCode.split(/\r?\n/);
  const imports = [];
  const body = [];
  for (const line of lines) {
    if (/^\s*import\s+/.test(line)) {
      imports.push(line.trim());
    } else {
      body.push(line);
    }
  }
  if (!imports.includes("import java.util.*;")) {
    imports.unshift("import java.util.*;");
  }
  return { imports: [...new Set(imports)].join("\n"), body: body.join("\n") };
}

function run() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "dsa-verify-06-"));
  let passedProblems = 0;
  let totalImplChecks = 0;
  const failures = [];

  try {
    if (DSA_BATCH_06.length !== 20) {
      throw new Error(`Expected 20 problems in DSA_BATCH_06, got ${DSA_BATCH_06.length}`);
    }

    for (const problem of DSA_BATCH_06) {
      const suite = TEST_SUITES[problem.id];
      if (!suite) {
        failures.push(`${problem.id}: missing test suite definition`);
        continue;
      }

      let problemOk = true;

      for (const kind of ["bruteForce", "optimized"]) {
        const approach = problem[kind];
        const cppCode = approach.code.cpp;
        const javaCode = approach.code.java;

        if (cppCode.includes("bits/stdc++.h")) {
          failures.push(`${problem.id}.${kind}.cpp: forbidden <bits/stdc++.h>`);
          problemOk = false;
        }
        if (/\bpublic\s+class\s+Solution\b/.test(javaCode)) {
          failures.push(`${problem.id}.${kind}.java: forbidden public class Solution`);
          problemOk = false;
        }

        // Compile and run C++17
        const cppDir = path.join(tmpRoot, `${problem.sequenceNumber}_${kind}_cpp`);
        fs.mkdirSync(cppDir, { recursive: true });
        const cppSource = `#include <iostream>\n#include <vector>\nusing namespace std;\n${cppCode}\n\n${buildCppDriver(suite, suite.cases)}\n`;
        const cppFile = path.join(cppDir, "main.cpp");
        const binFile = path.join(cppDir, "main");
        fs.writeFileSync(cppFile, cppSource, "utf8");
        try {
          execFileSync("g++", ["-std=c++17", "-O2", "-Wall", "-Wextra", cppFile, "-o", binFile], {
            stdio: "pipe",
          });
          execFileSync(binFile, [], { stdio: "pipe", timeout: 10000 });
          totalImplChecks++;
        } catch (err) {
          problemOk = false;
          failures.push(
            `${problem.id}.${kind}.cpp FAILED: ${err.stderr?.toString() || err.message}`,
          );
        }

        // Compile and run Java 17
        const javaDir = path.join(tmpRoot, `${problem.sequenceNumber}_${kind}_java`);
        fs.mkdirSync(javaDir, { recursive: true });
        const { imports, body } = normalizeJavaSource(javaCode);
        const javaSource = `${imports}\n\n${body}\n\n${buildJavaDriver(suite, suite.cases)}\n`;
        const javaFile = path.join(javaDir, "Main.java");
        fs.writeFileSync(javaFile, javaSource, "utf8");
        try {
          execFileSync("javac", [javaFile], { stdio: "pipe" });
          execFileSync("java", ["-cp", javaDir, "Main"], { stdio: "pipe", timeout: 10000 });
          totalImplChecks++;
        } catch (err) {
          problemOk = false;
          failures.push(
            `${problem.id}.${kind}.java FAILED: ${err.stderr?.toString() || err.message}`,
          );
        }
      }

      if (problemOk) {
        passedProblems++;
        console.log(`PASS #${problem.sequenceNumber} ${problem.id} (${suite.cases.length} cases x 4 impls)`);
      } else {
        console.log(`FAIL #${problem.sequenceNumber} ${problem.id}`);
      }
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }

  if (failures.length > 0) {
    console.error(`\nVerification FAILED (${failures.length} failures):`);
    for (const f of failures) console.error(" -", f);
    process.exit(1);
  }

  console.log(
    `\nALL PASSED: ${passedProblems}/20 problems, ${totalImplChecks}/80 compiled+executed implementations (Brute C++, Opt C++, Brute Java, Opt Java).`,
  );
}

run();
