import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_23 } from "../../src/data/dsa/batches/batch-23";

const byId = new Map(DSA_BATCH_23.map((p) => [p.id, p]));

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

function cppIntMat(mat) {
  return `{${mat.map((row) => `{${row.join(", ")}}`).join(", ")}}`;
}

function javaIntArr(arr) {
  return `new int[]{${arr.join(", ")}}`;
}

function javaIntMat(mat) {
  return `new int[][]{${mat.map((row) => `{${row.join(", ")}}`).join(", ")}}`;
}

function javaIntList(arr) {
  return `Arrays.asList(${arr.join(", ")})`;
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
        StringBuilder sb = new StringBuilder("\\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\\\' || c == '"') sb.append('\\\\');
            sb.append(c);
        }
        sb.append("\\"");
        return sb.toString();
    }
`;

function runAll() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch23-"));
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

    // 435. Minimum cost to cut the stick
    {
      const cases = [
        { n: 7, cuts: [1, 3, 4, 5], exp: 16 },
        { n: 7, cuts: [1, 3, 6], exp: 14 },
        { n: 6, cuts: [1, 2, 5], exp: 12 },
        { n: 5, cuts: [2], exp: 5 },
        { n: 9, cuts: [5, 6, 1, 4, 2], exp: 22 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> cuts = ${cppIntVec(c.cuts)};
        cout << sol.minCost(${c.n}, cuts) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.minCost(${c.n}, ${javaIntList(c.cuts)}));`).join("\n")}
    }`;
      run4("minimum-cost-to-cut-the-stick", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 436. Different Ways to Evaluate a Boolean Expression
    {
      const cases = [
        { s: "T|T&F^T", exp: 4 },
        { s: "T^F|F", exp: 2 },
        { s: "T^F", exp: 1 },
        { s: "T", exp: 1 },
        { s: "F", exp: 0 },
        { s: "T&T&T^F", exp: 5 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.countTrue(${JSON.stringify(c.s)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.countTrue(${JSON.stringify(c.s)}));`).join("\n")}
    }`;
      run4(
        "different-ways-to-evaluate-a-boolean-expression",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 437. Trie Implementation and Operations
    {
      const sequences = [
        {
          ops: [
            ["insert", "apple"],
            ["search", "apple"],
            ["search", "app"],
            ["startsWith", "app"],
            ["insert", "app"],
            ["search", "app"],
          ],
          exp: [true, false, true, true],
        },
        {
          ops: [
            ["insert", "takeu"],
            ["insert", "banana"],
            ["startsWith", "bana"],
            ["search", "takeu"],
            ["startsWith", "takz"],
          ],
          exp: [true, true, false],
        },
        {
          ops: [
            ["insert", "caterpillar"],
            ["insert", "cat"],
            ["startsWith", "cat"],
            ["search", "cat"],
            ["search", "cater"],
          ],
          exp: [true, true, false],
        },
      ];
      const cppMain = sequences
        .map(
          (seq) => `    {
        Trie t;
${seq.ops
  .map(([fn, arg]) =>
    fn === "insert"
      ? `        t.insert(${JSON.stringify(arg)});`
      : `        cout << (t.${fn}(${JSON.stringify(arg)}) ? "true" : "false") << "\\n";`
  )
  .join("\n")}
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
${sequences
  .map(
    (seq, idx) => `        Trie t${idx} = new Trie();
${seq.ops
  .map(([fn, arg]) =>
    fn === "insert"
      ? `        t${idx}.insert(${JSON.stringify(arg)});`
      : `        System.out.println(t${idx}.${fn}(${JSON.stringify(arg)}));`
  )
  .join("\n")}`
  )
  .join("\n")}
    }`;
      const flatExp = sequences.flatMap((s) => s.exp);
      run4("trie-implementation-and-operations", cppMain, javaMain, (actual, exp, label) => assert.equal(actual, exp, label), flatExp);
    }

    // 438. Trie Implementation and Advanced Operations
    {
      const sequences = [
        {
          ops: [
            ["insert", "apple"],
            ["countWordsEqualTo", "apple"],
            ["insert", "app"],
            ["countWordsStartingWith", "app"],
            ["erase", "apple"],
            ["countWordsStartingWith", "app"],
            ["countWordsEqualTo", "apple"],
          ],
          exp: [1, 2, 1, 0],
        },
        {
          ops: [
            ["insert", "mango"],
            ["countWordsEqualTo", "apple"],
            ["insert", "app"],
            ["erase", "app"],
            ["countWordsStartingWith", "mango"],
            ["countWordsStartingWith", "app"],
          ],
          exp: [0, 1, 0],
        },
        {
          ops: [
            ["insert", "abcde"],
            ["insert", "fghij"],
            ["insert", "abcde"],
            ["erase", "bcde"], // non-existent erase guard
            ["erase", "abcde"],
            ["countWordsEqualTo", "abcde"],
            ["countWordsStartingWith", "fgh"],
          ],
          exp: [1, 1],
        },
      ];
      const cppMain = sequences
        .map(
          (seq) => `    {
        Trie t;
${seq.ops
  .map(([fn, arg]) =>
    fn === "insert" || fn === "erase"
      ? `        t.${fn}(${JSON.stringify(arg)});`
      : `        cout << t.${fn}(${JSON.stringify(arg)}) << "\\n";`
  )
  .join("\n")}
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
${sequences
  .map(
    (seq, idx) => `        Trie t${idx} = new Trie();
${seq.ops
  .map(([fn, arg]) =>
    fn === "insert" || fn === "erase"
      ? `        t${idx}.${fn}(${JSON.stringify(arg)});`
      : `        System.out.println(t${idx}.${fn}(${JSON.stringify(arg)}));`
  )
  .join("\n")}`
  )
  .join("\n")}
    }`;
      const flatExp = sequences.flatMap((s) => s.exp);
      run4(
        "trie-implementation-and-advanced-operations",
        cppMain,
        javaMain,
        (actual, exp, label) => assert.equal(actual, exp, label),
        flatExp
      );
    }

    // 439. Longest Word with All Prefixes
    {
      const cases = [
        { nums: ["n", "ni", "nin", "ninj", "ninja", "nil"], exp: "ninja" },
        { nums: ["ninja", "night", "nil"], exp: "None" },
        { nums: ["cat", "car", "cow", "c", "ca", "t", "r", "w"], exp: "car" },
        { nums: ["a", "b"], exp: "a" },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<string> v = ${cppStrVec(c.nums)};
        printJsonStr(sol.completeString(v));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtJsonStr(sol.completeString(${javaStrList(c.nums)})));`).join("\n")}
    }`;
      run4("longest-word-with-all-prefixes", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 440. Number of distinct substrings in a string
    {
      const cases = [
        { s: "aba", exp: 6 },
        { s: "abc", exp: 7 },
        { s: "aaabc", exp: 13 },
        { s: "aaaa", exp: 5 },
        { s: "z", exp: 2 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.countDistinctSubstring(${JSON.stringify(c.s)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.countDistinctSubstring(${JSON.stringify(c.s)}));`).join("\n")}
    }`;
      run4(
        "number-of-distinct-substrings-in-a-string",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 441. Maximum XOR of two numbers in an array
    {
      const cases = [
        { nums: [3, 9, 10, 5, 1], exp: 15 },
        { nums: [26, 49, 30, 15, 69], exp: 116 },
        { nums: [1, 2, 3, 4, 5, 6], exp: 7 },
        { nums: [0], exp: 0 },
        { nums: [14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70], exp: 127 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> v = ${cppIntVec(c.nums)};
        cout << sol.findMaximumXOR(v) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.findMaximumXOR(${javaIntArr(c.nums)}));`).join("\n")}
    }`;
      run4(
        "maximum-xor-of-two-numbers-in-an-array",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 442. Maximum Xor with an element from an array
    {
      const cases = [
        { nums: [4, 9, 2, 5, 0, 1], queries: [[3, 0], [3, 10], [7, 5], [7, 9]], exp: [3, 10, 7, 14] },
        { nums: [0, 1, 2, 3, 4], queries: [[3, 1], [1, 3], [5, 6]], exp: [3, 3, 7] },
        { nums: [5, 2, 4, 6, 6, 3], queries: [[12, 4], [8, 1], [6, 3]], exp: [15, -1, 5] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<int> nums = ${cppIntVec(c.nums)};
        vector<vector<int>> qs = ${cppIntMat(c.queries)};
        printVec(sol.maximizeXor(nums, qs));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtList(sol.maximizeXor(${javaIntArr(c.nums)}, ${javaIntMat(c.queries)})));`)
  .join("\n")}
    }`;
      run4(
        "maximum-xor-with-an-element-from-an-array",
        cppMain,
        javaMain,
        (actual, c, label) => assert.deepEqual(actual, c.exp, label),
        cases
      );
    }

    // 443. Reverse every word in a string
    {
      const cases = [
        { s: "welcome to the jungle", exp: "jungle the to welcome" },
        { s: " amazing coding skills ", exp: "skills coding amazing" },
        { s: "openAI is   innovative  ", exp: "innovative is openAI" },
        { s: "single", exp: "single" },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printJsonStr(sol.reverseWords(${JSON.stringify(c.s)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtJsonStr(sol.reverseWords(${JSON.stringify(c.s)})));`).join("\n")}
    }`;
      run4("reverse-every-word-in-a-string", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 444. Minimum number of bracket reversals to make an expression balanced
    {
      const cases = [
        { s: ")(())(((", exp: 3 },
        { s: "(()((()(())((", exp: -1 },
        { s: "((())())", exp: 0 },
        { s: ")(", exp: 2 },
        { s: "))))", exp: 2 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        cout << sol.countRev(${JSON.stringify(c.s)}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.countRev(${JSON.stringify(c.s)}));`).join("\n")}
    }`;
      run4(
        "minimum-number-of-bracket-reversals-to-make-an-expression-balanced",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 445. Count and say
    {
      const cases = [
        { n: 4, exp: "1211" },
        { n: 1, exp: "1" },
        { n: 5, exp: "111221" },
        { n: 6, exp: "312211" },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printJsonStr(sol.countAndSay(${c.n}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtJsonStr(sol.countAndSay(${c.n})));`).join("\n")}
    }`;
      run4("count-and-say", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 446. Rabin Karp Algorithm
    {
      const cases = [
        { pat: "abc", txt: "ababcabcababc", exp: [2, 5, 10] },
        { pat: "ll", txt: "hello", exp: [2] },
        { pat: "gh", txt: "abcdef", exp: [] },
        { pat: "aa", txt: "aaaa", exp: [0, 1, 2] },
        { pat: "abcd", txt: "ab", exp: [] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printVec(sol.search(${JSON.stringify(c.pat)}, ${JSON.stringify(c.txt)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtList(sol.search(${JSON.stringify(c.pat)}, ${JSON.stringify(c.txt)})));`)
  .join("\n")}
    }`;
      run4("rabin-karp-algorithm", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 447. Z function
    {
      const cases = [
        { text: "xyzabxyzabxyz", pattern: "xyz", exp: [0, 5, 10] },
        { text: "cabcdab", pattern: "abc", exp: [1] },
        { text: "aaabaaaabaaa", pattern: "aa", exp: [0, 1, 4, 5, 6, 9, 10] },
        { text: "short", pattern: "toolong", exp: [] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printVec(sol.search(${JSON.stringify(c.text)}, ${JSON.stringify(c.pattern)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtList(sol.search(${JSON.stringify(c.text)}, ${JSON.stringify(c.pattern)})));`)
  .join("\n")}
    }`;
      run4("z-function", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 448. KMP Algorithm or LPS array
    {
      const cases = [
        { pat: "abra", txt: "abracadabra", exp: [0, 7] },
        { pat: "abc", txt: "abcabcabc", exp: [0, 3, 6] },
        { pat: "aa", txt: "daad", exp: [1] },
        { pat: "xyz", txt: "ab", exp: [] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printVec(sol.search(${JSON.stringify(c.pat)}, ${JSON.stringify(c.txt)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtList(sol.search(${JSON.stringify(c.pat)}, ${JSON.stringify(c.txt)})));`)
  .join("\n")}
    }`;
      run4("kmp-algorithm-or-lps-array", cppMain, javaMain, (actual, c, label) => assert.deepEqual(actual, c.exp, label), cases);
    }

    // 449. Shortest Palindrome
    {
      const cases = [
        { s: "aacecaaa", exp: "aaacecaaa" },
        { s: "race", exp: "ecarace" },
        { s: "abcd", exp: "dcbabcd" },
        { s: "a", exp: "a" },
        { s: "aba", exp: "aba" },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printJsonStr(sol.shortestPalindrome(${JSON.stringify(c.s)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtJsonStr(sol.shortestPalindrome(${JSON.stringify(c.s)})));`).join("\n")}
    }`;
      run4("shortest-palindrome", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 450. Longest happy prefix
    {
      const cases = [
        { s: "ababab", exp: "abab" },
        { s: "aaaa", exp: "aaa" },
        { s: "abc", exp: "" },
        { s: "a", exp: "" },
        { s: "level", exp: "l" },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printJsonStr(sol.lps(${JSON.stringify(c.s)}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtJsonStr(sol.lps(${JSON.stringify(c.s)})));`).join("\n")}
    }`;
      run4("longest-happy-prefix", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    console.log(
      `Batch 23 verification PASSED: ${passedProblems}/16 problems, ${passedChecks} implementation-case assertions (Brute C++, Opt C++, Brute Java, Opt Java).`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

runAll();
