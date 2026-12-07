import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_22 } from "../../src/data/dsa/batches/batch-22";

const byId = new Map(DSA_BATCH_22.map((p) => [p.id, p]));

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

function cppStrVec(arr) {
  return `{${arr.map((s) => JSON.stringify(s)).join(", ")}}`;
}

function javaIntArr(arr) {
  return `new int[]{${arr.join(", ")}}`;
}

function javaStrArr(arr) {
  return `new String[]{${arr.map((s) => JSON.stringify(s)).join(", ")}}`;
}

function javaStrList(arr) {
  return `Arrays.asList(${arr.map((s) => JSON.stringify(s)).join(", ")})`;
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
    auto printJsonStr = [](const string& s) {
        cout << "\\"";
        for (char c : s) {
            if (c == '\\\\' || c == '\\"') cout << '\\\\';
            cout << c;
        }
        cout << "\\"\\n";
    };
    (void)printVec;
    (void)printJsonStr;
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
    static String fmtJsonStr(String s) {
        return "\\"" + s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\"";
    }
`;

function isSubsequence(sub, full) {
  let i = 0;
  for (let j = 0; j < full.length && i < sub.length; j++) {
    if (sub[i] === full[j]) i++;
  }
  return i === sub.length;
}

function verifyDivisibleSubset(actual, nums, expectedLen, label) {
  assert.equal(actual.length, expectedLen, `${label} length`);
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) || 0) + 1);
  for (const x of actual) {
    assert.ok((counts.get(x) || 0) > 0, `${label}: element ${x} not available in nums`);
    counts.set(x, counts.get(x) - 1);
  }
  for (let i = 0; i < actual.length; i++) {
    for (let j = i + 1; j < actual.length; j++) {
      assert.ok(
        actual[i] % actual[j] === 0 || actual[j] % actual[i] === 0,
        `${label}: pair (${actual[i]}, ${actual[j]}) not divisible`
      );
    }
  }
}

function runAll() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch22-"));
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

    // 415. Print Longest Increasing Subsequence
    {
      const cases = [
        { arr: [10, 22, 9, 33, 21, 50, 41, 60, 80], exp: [10, 22, 33, 50, 60, 80] },
        { arr: [1, 3, 2, 4, 6, 5], exp: [1, 3, 4, 6] },
        { arr: [5, 6, 1, 2, 3, 4, 7], exp: [1, 2, 3, 4, 7] },
        { arr: [1, 8, 2, 3, 9], exp: [1, 2, 3, 9] },
        { arr: [5, 4, 3, 2, 1], exp: [5] },
        { arr: [-10, -5, -10, 0, -2, 3], exp: [-10, -5, 0, 3] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        printVec(sol.longestIncreasingSubsequence(a));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtList(sol.longestIncreasingSubsequence(${javaIntArr(c.arr)})));`)
  .join("\n")}
    }`;
      run4("print-longest-increasing-subsequence", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 416. Largest Divisible Subset
    {
      const cases = [
        { nums: [3, 5, 10, 20], expLen: 3 },
        { nums: [16, 8, 2, 4, 32], expLen: 5 },
        { nums: [7, 14, 28, 3], expLen: 3 },
        { nums: [1, 2, 3], expLen: 2 },
        { nums: [4, 4, 8], expLen: 3 },
        { nums: [13], expLen: 1 },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printVec(sol.largestDivisibleSubset(${cppIntVec(c.nums)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtList(sol.largestDivisibleSubset(${javaIntArr(c.nums)})));`)
  .join("\n")}
    }`;
      run4(
        "largest-divisible-subset",
        cppMain,
        javaMain,
        (actual, c, label) => verifyDivisibleSubset(actual, c.nums, c.expLen, label),
        cases
      );
    }

    // 417. Longest String Chain
    {
      const cases = [
        { words: ["a", "ab", "abc", "abcd", "abcde"], exp: 5 },
        { words: ["dog", "dogs", "dots", "dot", "d", "do"], exp: 4 },
        { words: ["a", "aa", "aaa", "aaaa", "b", "bb", "bbb"], exp: 4 },
        { words: ["xbc", "pcxbcf", "xb", "cxbc", "pcxbc"], exp: 5 },
        { words: ["solo"], exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<string> w = ${cppStrVec(c.words)};
        cout << sol.longestStringChain(w) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.longestStringChain(${javaStrArr(c.words)}));`).join("\n")}
    }`;
      run4("longest-string-chain", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 418. Longest Bitonic Subsequence
    {
      const cases = [
        { arr: [5, 1, 4, 2, 3, 6, 8, 7], exp: 6 },
        { arr: [10, 20, 30, 40, 50, 40, 30, 20], exp: 8 },
        { arr: [12, 11, 10, 15, 18, 17, 16, 14], exp: 6 },
        { arr: [1, 2, 3, 4], exp: 4 },
        { arr: [4, 3, 2, 1], exp: 4 },
        { arr: [5, 5, 5], exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.LongestBitonicSequence(${cppIntVec(c.arr)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.LongestBitonicSequence(${javaIntArr(c.arr)}));`).join("\n")}
    }`;
      run4("longest-bitonic-subsequence", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 419. Number of Longest Increasing Subsequences
    {
      const cases = [
        { nums: [1, 3, 5, 4, 7], exp: 2 },
        { nums: [2, 2, 2, 2, 2], exp: 5 },
        { nums: [10, 9, 2, 5, 3, 7, 101, 18], exp: 4 },
        { nums: [1], exp: 1 },
        { nums: [5, 4, 3, 2], exp: 4 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.numberOfLIS(${cppIntVec(c.nums)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.numberOfLIS(${javaIntArr(c.nums)}));`).join("\n")}
    }`;
      run4("number-of-longest-increasing-subsequences", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 420. Longest common subsequence
    {
      const cases = [
        { s1: "bdefg", s2: "bfg", exp: 3 },
        { s1: "mnop", s2: "mnq", exp: 2 },
        { s1: "abc", s2: "dafb", exp: 2 },
        { s1: "xyz", s2: "abc", exp: 0 },
        { s1: "a", s2: "a", exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.lcs(${JSON.stringify(c.s1)}, ${JSON.stringify(c.s2)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.lcs(${JSON.stringify(c.s1)}, ${JSON.stringify(c.s2)}));`).join("\n")}
    }`;
      run4("longest-common-subsequence", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 421. Longest common substring
    {
      const cases = [
        { s1: "abcde", s2: "abfce", exp: 2 },
        { s1: "abcdxyz", s2: "xyzabcd", exp: 4 },
        { s1: "abcdef", s2: "ghijkl", exp: 0 },
        { s1: "aaaa", s2: "aaa", exp: 3 },
        { s1: "z", s2: "z", exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.longestCommonSubstr(${JSON.stringify(c.s1)}, ${JSON.stringify(c.s2)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.longestCommonSubstr(${JSON.stringify(c.s1)}, ${JSON.stringify(c.s2)}));`).join("\n")}
    }`;
      run4("longest-common-substring", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 422. Longest palindromic subsequence
    {
      const cases = [
        { s: "eeeme", exp: 4 },
        { s: "annb", exp: 2 },
        { s: "s", exp: 1 },
        { s: "bbbab", exp: 4 },
        { s: "abcd", exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.longestPalinSubseq(${JSON.stringify(c.s)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.longestPalinSubseq(${JSON.stringify(c.s)}));`).join("\n")}
    }`;
      run4("longest-palindromic-subsequence", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 423. Minimum insertions to make string palindrome
    {
      const cases = [
        { s: "abcaa", exp: 2 },
        { s: "ba", exp: 1 },
        { s: "madam", exp: 0 },
        { s: "abcd", exp: 3 },
        { s: "a", exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.minInsertion(${JSON.stringify(c.s)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.minInsertion(${JSON.stringify(c.s)}));`).join("\n")}
    }`;
      run4("minimum-insertions-to-make-string-palindrome", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 424. Minimum insertions or deletions to convert string A to B
    {
      const cases = [
        { s1: "kitten", s2: "sitting", exp: 5 },
        { s1: "flaw", s2: "lawn", exp: 2 },
        { s1: "abcdef", s2: "ghijkl", exp: 12 },
        { s1: "abc", s2: "abc", exp: 0 },
        { s1: "a", s2: "ab", exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.minOperations(${JSON.stringify(c.s1)}, ${JSON.stringify(c.s2)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.minOperations(${JSON.stringify(c.s1)}, ${JSON.stringify(c.s2)}));`).join("\n")}
    }`;
      run4("minimum-insertions-or-deletions-to-convert-string-a-to-b", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 425. Shortest common supersequence
    {
      const cases = [
        { s1: "mno", s2: "nop", expLen: 4 },
        { s1: "dynamic", s2: "program", expLen: 12 },
        { s1: "apple", s2: "orange", expLen: 9 },
        { s1: "abac", s2: "cab", expLen: 5 },
        { s1: "a", s2: "b", expLen: 2 },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printJsonStr(sol.shortestCommonSupersequence(${JSON.stringify(c.s1)}, ${JSON.stringify(c.s2)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtJsonStr(sol.shortestCommonSupersequence(${JSON.stringify(c.s1)}, ${JSON.stringify(c.s2)})));`).join("\n")}
    }`;
      run4(
        "shortest-common-supersequence",
        cppMain,
        javaMain,
        (actual, c, label) => {
          assert.equal(actual.length, c.expLen, `${label} scs length`);
          assert.ok(isSubsequence(c.s1, actual), `${label} contains s1`);
          assert.ok(isSubsequence(c.s2, actual), `${label} contains s2`);
        },
        cases
      );
    }

    // 426. Distinct subsequences
    {
      const cases = [
        { s: "axbxax", t: "axa", exp: 2 },
        { s: "babgbag", t: "bag", exp: 5 },
        { s: "abcde", t: "ace", exp: 1 },
        { s: "abc", t: "abcd", exp: 0 },
        { s: "aaaa", t: "aa", exp: 6 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.distinctSubsequences(${JSON.stringify(c.s)}, ${JSON.stringify(c.t)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.distinctSubsequences(${JSON.stringify(c.s)}, ${JSON.stringify(c.t)}));`).join("\n")}
    }`;
      run4("distinct-subsequences", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 427. Edit distance
    {
      const cases = [
        { s: "planet", t: "plan", exp: 2 },
        { s: "abcdefg", t: "azced", exp: 4 },
        { s: "saturday", t: "sunday", exp: 3 },
        { s: "abc", t: "abc", exp: 0 },
        { s: "a", t: "b", exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.editDistance(${JSON.stringify(c.s)}, ${JSON.stringify(c.t)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.editDistance(${JSON.stringify(c.s)}, ${JSON.stringify(c.t)}));`).join("\n")}
    }`;
      run4("edit-distance", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 428. Wildcard matching
    {
      const cases = [
        { str: "xaylmz", pat: "x?y*z", exp: true },
        { str: "xyza", pat: "x*z", exp: false },
        { str: "abc", pat: "a?c", exp: true },
        { str: "", pat: "***", exp: true },
        { str: "abc", pat: "", exp: false },
        { str: "adceb", pat: "*a*b", exp: true },
        { str: "acdcb", pat: "a*c?b", exp: false },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << (sol.wildCard(${JSON.stringify(c.str)}, ${JSON.stringify(c.pat)}) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.wildCard(${JSON.stringify(c.str)}, ${JSON.stringify(c.pat)}));`).join("\n")}
    }`;
      run4("wildcard-matching", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 429. Word Break
    {
      const cases = [
        { s: "takeuforward", dict: ["take", "forward", "you", "u"], exp: true },
        { s: "applepineapple", dict: ["apple"], exp: false },
        { s: "catsanddogs", dict: ["and", "dogs", "cats", "animals"], exp: true },
        { s: "dailycoding", dict: ["code", "daily", "coding"], exp: true },
        { s: "aaaaab", dict: ["a", "aa", "aaa"], exp: false },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<string> d = ${cppStrVec(c.dict)};
        cout << (sol.wordBreak(${JSON.stringify(c.s)}, d) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.wordBreak(${JSON.stringify(c.s)}, ${javaStrList(c.dict)}));`).join("\n")}
    }`;
      run4("word-break", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 430. Count Palindromic Subsequences
    {
      const cases = [
        { s: "abcd", exp: 4 },
        { s: "aab", exp: 4 },
        { s: "aaa", exp: 7 },
        { s: "bccb", exp: 9 },
        { s: "z", exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.countPalSubseq(${JSON.stringify(c.s)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.countPalSubseq(${JSON.stringify(c.s)}));`).join("\n")}
    }`;
      run4("count-palindromic-subsequences", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 431. Matrix chain multiplication
    {
      const cases = [
        { nums: [10, 15, 20, 25], exp: 8000 },
        { nums: [4, 2, 3], exp: 24 },
        { nums: [1, 2, 3, 4, 5], exp: 38 },
        { nums: [10, 20], exp: 0 },
        { nums: [40, 20, 30, 10, 30], exp: 26000 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> nums = ${cppIntVec(c.nums)};
        cout << sol.matrixMultiplication(nums) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.matrixMultiplication(${javaIntArr(c.nums)}));`).join("\n")}
    }`;
      run4("matrix-chain-multiplication", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 432. Burst balloons
    {
      const cases = [
        { nums: [3, 1, 5, 8], exp: 167 },
        { nums: [1, 2, 3, 4], exp: 40 },
        { nums: [1, 5], exp: 10 },
        { nums: [7], exp: 7 },
        { nums: [8, 3, 1, 9, 10], exp: 1053 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> nums = ${cppIntVec(c.nums)};
        cout << sol.maxCoins(nums) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.maxCoins(${javaIntArr(c.nums)}));`).join("\n")}
    }`;
      run4("burst-balloons", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 433. Palindrome partitioning II
    {
      const cases = [
        { s: "aab", exp: 1 },
        { s: "abaaba", exp: 0 },
        { s: "abcd", exp: 3 },
        { s: "a", exp: 0 },
        { s: "aabccbdee", exp: 3 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.minCut(${JSON.stringify(c.s)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.minCut(${JSON.stringify(c.s)}));`).join("\n")}
    }`;
      run4("palindrome-partitioning-ii-", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 434. Partition Array for Maximum Sum
    {
      const cases = [
        { arr: [1, 15, 7, 9, 2, 5, 10], k: 3, exp: 84 },
        { arr: [2, 2, 2, 2], k: 2, exp: 8 },
        { arr: [1, 4, 1, 5, 7, 3, 6, 1, 9, 9, 3], k: 4, exp: 83 },
        { arr: [1], k: 1, exp: 1 },
        { arr: [5, 10, 3], k: 3, exp: 30 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> arr = ${cppIntVec(c.arr)};
        cout << sol.maxSumAfterPartitioning(arr, ${c.k}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.maxSumAfterPartitioning(${javaIntArr(c.arr)}, ${c.k}));`).join("\n")}
    }`;
      run4("partition-array-for-maximum-sum", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    console.log(
      `Batch 22 equivalence tests PASSED: ${passedProblems}/20 problems, ${passedChecks} C++17 & Java 17 implementation checks.`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

runAll();
