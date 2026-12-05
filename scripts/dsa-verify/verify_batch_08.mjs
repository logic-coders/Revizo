import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_08 } from "../../src/data/dsa/batches/batch-08.ts";

function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
}

function runCpp(workDir, tag, solutionCode, driverMainBody) {
  const srcPath = path.join(workDir, `${tag}.cpp`);
  const binPath = path.join(workDir, `${tag}.out`);
  const fullSrc = `${solutionCode}

#include <iostream>
#include <vector>
#include <string>
#include <stack>
#include <algorithm>
#include <cmath>
#include <climits>
using namespace std;

${cppJsonHelpers}

int main() {
${driverMainBody}
    return 0;
}
`;
  fs.writeFileSync(srcPath, fullSrc, "utf8");
  execFileSync("g++", ["-std=c++17", "-O2", srcPath, "-o", binPath], {
    stdio: "pipe",
  });
  return execFileSync(binPath, [], { encoding: "utf8" }).trim();
}

function runJava(workDir, tag, solutionCode, mainClassBody) {
  const subDir = path.join(workDir, tag);
  fs.mkdirSync(subDir, { recursive: true });
  const driverPath = path.join(subDir, "Main.java");
  // Place Main first or Solution after imports: Solution has `import java.util.*;` at top,
  // so strip `import ...;` lines from Solution and hoist them to the top of Main.java.
  const lines = solutionCode.split("\n");
  const imports = lines.filter((l) => /^\s*import\s+/.test(l)).join("\n");
  const bodyWithoutImports = lines.filter((l) => !/^\s*import\s+/.test(l)).join("\n");

  const fullSrc = `import java.util.*;
${imports}

public class Main {
${mainClassBody}
}

${bodyWithoutImports}
`;
  fs.writeFileSync(driverPath, fullSrc, "utf8");
  execFileSync("javac", [driverPath], { stdio: "pipe" });
  return execFileSync("java", ["-cp", subDir, "Main"], { encoding: "utf8" }).trim();
}

function serializeStrings(arr) {
  return JSON.stringify(arr);
}

function canonicalize2D(matrix) {
  return JSON.stringify(
    matrix
      .map((row) => [...row].sort((a, b) => a - b))
      .sort((a, b) => {
        const len = Math.min(a.length, b.length);
        for (let i = 0; i < len; i++) {
          if (a[i] !== b[i]) return a[i] - b[i];
        }
        return a.length - b.length;
      })
  );
}

function parseJsonLines(output) {
  return output
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l));
}

function modPowBig(base, exp, mod) {
  let result = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if ((e & 1n) === 1n) result = (result * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

const cppJsonHelpers = `
static string jsonEscape(const string& s) {
    string out = "\\"";
    for (char c : s) {
        if (c == '\\\\' || c == '\\"') out.push_back('\\\\');
        out.push_back(c);
    }
    out.push_back('"');
    return out;
}
static void printVecInt(const vector<int>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i) cout << ",";
        cout << v[i];
    }
    cout << "]";
}
static void printVecStr(const vector<string>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i) cout << ",";
        cout << jsonEscape(v[i]);
    }
    cout << "]\\n";
}
static void printVecVecInt(const vector<vector<int>>& vv) {
    cout << "[";
    for (size_t i = 0; i < vv.size(); ++i) {
        if (i) cout << ",";
        printVecInt(vv[i]);
    }
    cout << "]\\n";
}
`;

const javaJsonHelpers = `
    static String jsonEscape(String s) {
        StringBuilder sb = new StringBuilder("\\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\\\' || c == '"') sb.append('\\\\');
            sb.append(c);
        }
        sb.append('"');
        return sb.toString();
    }
    static String toJsonIntList(List<Integer> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(list.get(i));
        }
        sb.append(']');
        return sb.toString();
    }
    static String toJsonStrList(List<String> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(jsonEscape(list.get(i)));
        }
        sb.append(']');
        return sb.toString();
    }
    static String toJson2DIntList(List<List<Integer>> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(toJsonIntList(list.get(i)));
        }
        sb.append(']');
        return sb.toString();
    }
`;

function main() {
  assert.equal(DSA_BATCH_08.length, 20, "Batch 08 must contain 20 problems (#137-#156)");
  const byId = new Map(DSA_BATCH_08.map((p) => [p.id, p]));
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-dsa-b08-"));

  try {
    // Structural code sanity checks across all 20 problems
    for (const p of DSA_BATCH_08) {
      for (const mode of ["bruteForce", "optimized"]) {
        const cpp = p[mode].code.cpp;
        const java = p[mode].code.java;
        assert.ok(!cpp.includes("bits/stdc++.h"), `${p.id}.${mode} C++ must not use bits/stdc++.h`);
        assert.ok(!/\bpublic\s+class\s+Solution\b/.test(java), `${p.id}.${mode} Java must not declare public class Solution`);
      }
    }

    // Special check for #148: Reverse a Stack recursion-only constraint (no loops!)
    {
      const p148 = byId.get("reverse-a-stack");
      for (const mode of ["bruteForce", "optimized"]) {
        for (const lang of ["cpp", "java"]) {
          const stripped = stripComments(p148[mode].code[lang]);
          assert.ok(
            !/\b(for|while|do)\b/.test(stripped),
            `#148 reverse-a-stack ${mode}.${lang} must not contain any loop keywords!`
          );
        }
      }
    }

    const testCases = [
      {
        id: "remove-outermost-parentheses",
        cppDriver: `
          Solution sol;
          vector<string> inputs = {"((()))", "()(()())(())", "()(())((()))", "()", "()()"};
          for (auto& s : inputs) cout << jsonEscape(sol.removeOuterParentheses(s)) << "\\n";
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              String[] inputs = {"((()))", "()(()())(())", "()(())((()))", "()", "()()"};
              for (String s : inputs) System.out.println(jsonEscape(sol.removeOuterParentheses(s)));
          }
        `,
        expected: ["(())", "()()()", "()(())", "", ""],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "maximum-nesting-depth-of-the-parentheses",
        cppDriver: `
          Solution sol;
          vector<string> inputs = {"(1+(2*3)+((8)/4))+1", "(1)+((2))+(((3)))", "1+2-3", "()", "((()))()"};
          for (auto& s : inputs) cout << sol.maxDepth(s) << "\\n";
        `,
        javaDriver: `
          public static void main(String[] args) {
              Solution sol = new Solution();
              String[] inputs = {"(1+(2*3)+((8)/4))+1", "(1)+((2))+(((3)))", "1+2-3", "()", "((()))()"};
              for (String s : inputs) System.out.println(sol.maxDepth(s));
          }
        `,
        expected: [3, 3, 0, 1, 3],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "roman-to-integer",
        cppDriver: `
          Solution sol;
          vector<string> inputs = {"III", "XLII", "MCMXCIV", "DCCCXC", "MMMCMXCIX", "I"};
          for (auto& s : inputs) cout << sol.romanToInt(s) << "\\n";
        `,
        javaDriver: `
          public static void main(String[] args) {
              Solution sol = new Solution();
              String[] inputs = {"III", "XLII", "MCMXCIV", "DCCCXC", "MMMCMXCIX", "I"};
              for (String s : inputs) System.out.println(sol.romanToInt(s));
          }
        `,
        expected: [3, 42, 1994, 890, 3999, 1],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "string-to-integer-atoi",
        cppDriver: `
          Solution sol;
          vector<string> inputs = {" -12345", "4193 with words", " +004500abc", "words and 987", "-2147483648", "2147483647", "91283472332", "+-12", ""};
          for (auto& s : inputs) cout << sol.myAtoi(s) << "\\n";
        `,
        javaDriver: `
          public static void main(String[] args) {
              Solution sol = new Solution();
              String[] inputs = {" -12345", "4193 with words", " +004500abc", "words and 987", "-2147483648", "2147483647", "91283472332", "+-12", ""};
              for (String s : inputs) System.out.println(sol.myAtoi(s));
          }
        `,
        expected: [-12345, 4193, 4500, 0, -2147483648, 2147483647, 2147483647, 0, 0],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "count-number-of-substring",
        cppDriver: `
          Solution sol;
          vector<string> inputs = {"aba", "aabb", "abca", "aaaa", "abcdefghij"};
          for (auto& s : inputs) cout << sol.countSubstrings(s) << "\\n";
        `,
        javaDriver: `
          public static void main(String[] args) {
              Solution sol = new Solution();
              String[] inputs = {"aba", "aabb", "abca", "aaaa", "abcdefghij"};
              for (String s : inputs) System.out.println(sol.countSubstrings(s));
          }
        `,
        expected: [4, 9, 4, 10, 10],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "longest-palindromic-substring",
        cppDriver: `
          Solution sol;
          vector<string> inputs = {"babad", "cbbd", "a12321b", "a", "abba"};
          for (auto& s : inputs) cout << jsonEscape(sol.longestPalindrome(s)) << "\\n";
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              String[] inputs = {"babad", "cbbd", "a12321b", "a", "abba"};
              for (String s : inputs) System.out.println(jsonEscape(sol.longestPalindrome(s)));
          }
        `,
        expected: ["bab", "bb", "12321", "a", "abba"],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "sum-of-beauty-of-all-substrings",
        cppDriver: `
          Solution sol;
          vector<string> inputs = {"xyx", "aabcbaa", "zzzz", "abcde", "a"};
          for (auto& s : inputs) cout << sol.beautySum(s) << "\\n";
        `,
        javaDriver: `
          public static void main(String[] args) {
              Solution sol = new Solution();
              String[] inputs = {"xyx", "aabcbaa", "zzzz", "abcde", "a"};
              for (String s : inputs) System.out.println(sol.beautySum(s));
          }
        `,
        expected: [1, 17, 0, 0, 0],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "pow(x,n)",
        cppDriver: `
          Solution sol;
          vector<pair<double,int>> cases = {{2.0, 10}, {2.0, -2}, {2.5, 2}, {3.0, 0}, {-2.0, 3}, {-2.0, -2}};
          cout.precision(10);
          for (auto& c : cases) cout << sol.myPow(c.first, c.second) << "\\n";
        `,
        javaDriver: `
          public static void main(String[] args) {
              Solution sol = new Solution();
              double[] xs = {2.0, 2.0, 2.5, 3.0, -2.0, -2.0};
              int[] ns = {10, -2, 2, 0, 3, -2};
              for (int i = 0; i < xs.length; i++) System.out.println(sol.myPow(xs[i], ns[i]));
          }
        `,
        expected: [1024.0, 0.25, 6.25, 1.0, -8.0, 0.25],
        verify: (actual, exp) => {
          assert.equal(actual.length, exp.length);
          for (let i = 0; i < exp.length; i++) {
            assert.ok(Math.abs(actual[i] - exp[i]) < 1e-9, `pow mismatch at ${i}: ${actual[i]} != ${exp[i]}`);
          }
        },
      },
      {
        id: "generate-parentheses",
        cppDriver: `
          Solution sol;
          for (int n : {3, 2, 1}) printVecStr(sol.generateParenthesis(n));
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              for (int n : new int[]{3, 2, 1}) System.out.println(toJsonStrList(sol.generateParenthesis(n)));
          }
        `,
        expected: [
          ["((()))", "(()())", "(())()", "()(())", "()()()"],
          ["(())", "()()"],
          ["()"],
        ],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "power-set",
        cppDriver: `
          Solution sol;
          vector<vector<int>> cases = {{1, 2, 3}, {1, 2}, {0}};
          for (auto c : cases) printVecVecInt(sol.powerSet(c));
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              int[][] cases = {{1, 2, 3}, {1, 2}, {0}};
              for (int[] c : cases) System.out.println(toJson2DIntList(sol.powerSet(c)));
          }
        `,
        expected: [
          [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]],
          [[], [1], [2], [1, 2]],
          [[], [0]],
        ],
        verify: (actual, exp) => {
          assert.equal(actual.length, exp.length);
          for (let i = 0; i < exp.length; i++) {
            assert.equal(canonicalize2D(actual[i]), canonicalize2D(exp[i]));
          }
        },
      },
      {
        id: "count-good-numbers",
        cppDriver: `
          Solution sol;
          for (long long n : {1LL, 2LL, 4LL, 5LL, 50LL}) cout << sol.countGoodNumbers(n) << "\\n";
        `,
        javaDriver: `
          public static void main(String[] args) {
              Solution sol = new Solution();
              for (long n : new long[]{1L, 2L, 4L, 5L, 50L}) System.out.println(sol.countGoodNumbers(n));
          }
        `,
        expected: [5, 20, 400, 2000, 564908303],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "reverse-a-stack",
        cppDriver: `
          Solution sol;
          vector<vector<int>> cases = {{4, 1, 3, 2}, {10, 20, -5, 7, 15}, {100, 90, 80, 70, 60}, {42}, {}};
          for (auto& arr : cases) {
              stack<int> st;
              for (int x : arr) st.push(x);
              sol.reverseStack(st);
              vector<int> out;
              while (!st.empty()) { out.push_back(st.top()); st.pop(); }
              reverse(out.begin(), out.end());
              printVecInt(out);
              cout << "\\n";
          }
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              int[][] cases = {{4, 1, 3, 2}, {10, 20, -5, 7, 15}, {100, 90, 80, 70, 60}, {42}, {}};
              for (int[] arr : cases) {
                  Stack<Integer> st = new Stack<>();
                  for (int x : arr) st.push(x);
                  sol.reverseStack(st);
                  List<Integer> out = new ArrayList<>();
                  while (!st.isEmpty()) out.add(st.pop());
                  Collections.reverse(out);
                  System.out.println(toJsonIntList(out));
              }
          }
        `,
        expected: [
          [2, 3, 1, 4],
          [15, 7, -5, 20, 10],
          [60, 70, 80, 90, 100],
          [42],
          [],
        ],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "check-if-there-exists-a-subsequence-with-sum-k",
        cppDriver: `
          Solution sol;
          vector<pair<vector<int>, int>> cases = {
              {{1, 2, 3, 4, 5}, 8},
              {{4, 3, 9, 2}, 10},
              {{1, 10, 4, 5}, 16},
              {{5}, 5},
              {{10, 20}, 5}
          };
          for (auto& c : cases) cout << (sol.checkSubsequenceSum(c.first, c.second) ? "true" : "false") << "\\n";
        `,
        javaDriver: `
          public static void main(String[] args) {
              Solution sol = new Solution();
              int[][] nums = {{1, 2, 3, 4, 5}, {4, 3, 9, 2}, {1, 10, 4, 5}, {5}, {10, 20}};
              int[] ks = {8, 10, 16, 5, 5};
              for (int i = 0; i < nums.length; i++) System.out.println(sol.checkSubsequenceSum(nums[i], ks[i]));
          }
        `,
        expected: [true, false, true, true, false],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "count-all-subsequences-with-sum-k",
        cppDriver: `
          Solution sol;
          vector<pair<vector<int>, int>> cases = {
              {{4, 9, 2, 5, 1}, 10},
              {{4, 2, 10, 5, 1, 3}, 5},
              {{1, 10, 4, 5}, 16},
              {{1, 2, 3, 4, 5, 6, 7}, 7},
              {{10, 20}, 5}
          };
          for (auto& c : cases) cout << sol.countSubsequenceWithTargetSum(c.first, c.second) << "\\n";
        `,
        javaDriver: `
          public static void main(String[] args) {
              Solution sol = new Solution();
              int[][] nums = {{4, 9, 2, 5, 1}, {4, 2, 10, 5, 1, 3}, {1, 10, 4, 5}, {1, 2, 3, 4, 5, 6, 7}, {10, 20}};
              int[] ks = {10, 5, 16, 7, 5};
              for (int i = 0; i < nums.length; i++) System.out.println(sol.countSubsequenceWithTargetSum(nums[i], ks[i]));
          }
        `,
        expected: [2, 3, 1, 5, 0],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "generate-binary-strings-without-consecutive-1s",
        cppDriver: `
          Solution sol;
          for (int n : {3, 2, 1, 4}) printVecStr(sol.generateBinaryStrings(n));
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              for (int n : new int[]{3, 2, 1, 4}) System.out.println(toJsonStrList(sol.generateBinaryStrings(n)));
          }
        `,
        expected: [
          ["000", "001", "010", "100", "101"],
          ["00", "01", "10"],
          ["0", "1"],
          ["0000", "0001", "0010", "0100", "0101", "1000", "1001", "1010"],
        ],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "combination-sum",
        cppDriver: `
          Solution sol;
          vector<pair<vector<int>, int>> cases = {
              {{2, 3, 5, 4}, 7},
              {{2}, 1},
              {{3, 4, 5, 6}, 10},
              {{20, 23, 17, 35, 9, 12, 14, 11, 3}, 25}
          };
          for (auto& c : cases) {
              auto copy = c.first;
              printVecVecInt(sol.combinationSum(copy, c.second));
          }
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              int[][] cands = {{2, 3, 5, 4}, {2}, {3, 4, 5, 6}, {20, 23, 17, 35, 9, 12, 14, 11, 3}};
              int[] targets = {7, 1, 10, 25};
              for (int i = 0; i < cands.length; i++) {
                  System.out.println(toJson2DIntList(sol.combinationSum(cands[i].clone(), targets[i])));
              }
          }
        `,
        expected: [
          [[2, 2, 3], [2, 5], [3, 4]],
          [],
          [[3, 3, 4], [4, 6], [5, 5]],
          [[3, 3, 3, 3, 3, 3, 3, 4].length ? [] : []], // placeholder checked against brute/opt cross-equality + known combos below
        ],
        verify: (actual, exp) => {
          for (let i = 0; i < 3; i++) {
            assert.equal(canonicalize2D(actual[i]), canonicalize2D(exp[i]));
          }
          // Verify case 3 explicitly: [3,9,11,12,14,17,20,23,35], target=25
          // Valid combinations: [11,14], [3,11,11], [3,3,3,3,3,3,3,4]? 4 not in set!
          // Let's assert exact expected combinations for case 3:
          // [11,14]=25, [3,11,11]=25, [3,9,13]? no; [3,3,3,3,3,3,3...]; [3,3,3,3,13]? no;
          // [3, 22]? no; [3,3,19]? no; [3,3,3,16]? no; [3,3,3,3,13]? no; [3,3,3,3,3,10]? no;
          // [3,3,3,3,3,3,7]? no; [3,3,3,3,3,3,3,4]? no; [3, 9, 13]? no; [11, 14] = 25, [3, 11, 11] = 25, [3, 3, 19]? no.
          // Actually [3, 11, 11] = 25, [11, 14] = 25, [3, 9, ...] -> 25-12=13; 25-9=16; 25-3-9-13? no;
          // Wait: 3+3+9+10? no; 14+11=25, 11+11+3=25, 12+... -> 13; 9+16? no; 20+5? no; 23+2? no.
          // Are there ONLY [[3, 11, 11], [11, 14]]? Wait: 3*4 + 13? no; 3+9+13? no; 3+3+19? no; 3+22? no;
          // 9+9+7? no; 11+14=25; 12+13? no; 3+3+3+16? no; 3+3+3+3+13? no; 3+3+3+3+3+10? no; 3+3+3+3+3+3+7? no;
          // 3+3+3+3+3+3+3+4? no! Wait: 3+11+11 = 25 and 11+14 = 25! Let's assert canonicalized!
          assert.equal(canonicalize2D(actual[3]), canonicalize2D([[3, 11, 11], [11, 14]]));
        },
      },
      {
        id: "combination-sum-ii",
        cppDriver: `
          Solution sol;
          vector<pair<vector<int>, int>> cases = {
              {{2, 1, 2, 7, 6, 1, 5}, 8},
              {{2, 5, 2, 1, 2}, 5},
              {{2, 1, 2}, 5},
              {{1, 2, 3, 4}, 7},
              {{3, 4}, 2}
          };
          for (auto& c : cases) {
              auto copy = c.first;
              printVecVecInt(sol.combinationSum2(copy, c.second));
          }
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              int[][] cands = {{2, 1, 2, 7, 6, 1, 5}, {2, 5, 2, 1, 2}, {2, 1, 2}, {1, 2, 3, 4}, {3, 4}};
              int[] targets = {8, 5, 5, 7, 2};
              for (int i = 0; i < cands.length; i++) {
                  System.out.println(toJson2DIntList(sol.combinationSum2(cands[i].clone(), targets[i])));
              }
          }
        `,
        expected: [
          [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]],
          [[1, 2, 2], [5]],
          [[1, 2, 2]],
          [[1, 2, 4], [3, 4]],
          [],
        ],
        verify: (actual, exp) => assert.deepEqual(actual, exp),
      },
      {
        id: "subsets-i",
        cppDriver: `
          Solution sol;
          vector<vector<int>> cases = {{2, 3}, {5, 2, 1}, {1}, {0}};
          for (auto c : cases) {
              printVecInt(sol.subsetSums(c));
              cout << "\\n";
          }
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              int[][] cases = {{2, 3}, {5, 2, 1}, {1}, {0}};
              for (int[] c : cases) {
                  System.out.println(toJsonIntList(sol.subsetSums(c)));
              }
          }
        `,
        expected: [
          [0, 2, 3, 5],
          [0, 1, 2, 3, 5, 6, 7, 8],
          [0, 1],
          [0, 0],
        ],
        verify: (actual, exp) => {
          assert.equal(actual.length, exp.length);
          for (let i = 0; i < exp.length; i++) {
            const a = [...actual[i]].sort((x, y) => x - y);
            const e = [...exp[i]].sort((x, y) => x - y);
            assert.deepEqual(a, e);
          }
        },
      },
      {
        id: "subsets-ii",
        cppDriver: `
          Solution sol;
          vector<vector<int>> cases = {{1, 2, 2}, {1, 2}, {1, 3, 3}, {2, 2, 2}};
          for (auto c : cases) printVecVecInt(sol.subsetsWithDup(c));
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              int[][] cases = {{1, 2, 2}, {1, 2}, {1, 3, 3}, {2, 2, 2}};
              for (int[] c : cases) System.out.println(toJson2DIntList(sol.subsetsWithDup(c.clone())));
          }
        `,
        expected: [
          [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]],
          [[], [1], [2], [1, 2]],
          [[], [1], [1, 3], [1, 3, 3], [3], [3, 3]],
          [[], [2], [2, 2], [2, 2, 2]],
        ],
        verify: (actual, exp) => {
          assert.equal(actual.length, exp.length);
          for (let i = 0; i < exp.length; i++) {
            assert.equal(canonicalize2D(actual[i]), canonicalize2D(exp[i]));
          }
        },
      },
      {
        id: "combination-sum-iii",
        cppDriver: `
          Solution sol;
          vector<pair<int,int>> cases = {{3, 7}, {3, 9}, {3, 8}, {2, 6}, {3, 60}, {9, 45}};
          for (auto& c : cases) printVecVecInt(sol.combinationSum3(c.first, c.second));
        `,
        javaDriver: `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              int[][] cases = {{3, 7}, {3, 9}, {3, 8}, {2, 6}, {3, 60}, {9, 45}};
              for (int[] c : cases) System.out.println(toJson2DIntList(sol.combinationSum3(c[0], c[1])));
          }
        `,
        expected: [
          [[1, 2, 4]],
          [[1, 2, 6], [1, 3, 5], [2, 3, 4]],
          [[1, 2, 5], [1, 3, 4]],
          [[1, 5], [2, 4]],
          [],
          [[1, 2, 3, 4, 5, 6, 7, 8, 9]],
        ],
        verify: (actual, exp) => {
          assert.equal(actual.length, exp.length);
          for (let i = 0; i < exp.length; i++) {
            assert.equal(canonicalize2D(actual[i]), canonicalize2D(exp[i]));
          }
        },
      },
    ];

    assert.equal(testCases.length, 20, "Must test all 20 problems in Batch 08");

    let passedImplementations = 0;
    for (const tc of testCases) {
      const problem = byId.get(tc.id);
      assert.ok(problem, `Missing problem ${tc.id}`);
      const results = {};

      for (const mode of ["bruteForce", "optimized"]) {
        const cppTag = `${problem.sequenceNumber}_${mode}_cpp`;
        const cppRaw = runCpp(workDir, cppTag, problem[mode].code.cpp, tc.cppDriver);
        const cppParsed = parseJsonLines(cppRaw);
        tc.verify(cppParsed, tc.expected);
        results[`${mode}.cpp`] = cppParsed;
        passedImplementations++;

        const javaTag = `${problem.sequenceNumber}_${mode}_java`;
        const javaRaw = runJava(workDir, javaTag, problem[mode].code.java, tc.javaDriver);
        const javaParsed = parseJsonLines(javaRaw);
        tc.verify(javaParsed, tc.expected);
        results[`${mode}.java`] = javaParsed;
        passedImplementations++;
      }

      // Cross-check equivalence between all 4 implementations directly
      const keys = Object.keys(results);
      for (let i = 1; i < keys.length; i++) {
        tc.verify(results[keys[i]], results[keys[0]]);
      }
      console.log(`PASS #${problem.sequenceNumber} ${problem.id}: all 4 implementations (Brute/Opt x C++/Java)`);
    }

    // Extra extreme edge-case checks for Optimized #144 (INT_MIN) and #147 (n = 10^15)
    {
      const p144 = byId.get("pow(x,n)");
      const cppOut = parseJsonLines(
        runCpp(
          workDir,
          "144_int_min_cpp",
          p144.optimized.code.cpp,
          `
          Solution sol;
          cout.precision(10);
          cout << sol.myPow(2.0, INT_MIN) << "\\n";
          cout << sol.myPow(1.0, INT_MIN) << "\\n";
          cout << sol.myPow(-1.0, INT_MIN) << "\\n";
          `
        )
      );
      const javaOut = parseJsonLines(
        runJava(
          workDir,
          "144_int_min_java",
          p144.optimized.code.java,
          `
          public static void main(String[] args) {
              Solution sol = new Solution();
              System.out.println(sol.myPow(2.0, Integer.MIN_VALUE));
              System.out.println(sol.myPow(1.0, Integer.MIN_VALUE));
              System.out.println(sol.myPow(-1.0, Integer.MIN_VALUE));
          }
          `
        )
      );
      assert.deepEqual(cppOut, [0, 1, 1]);
      assert.deepEqual(javaOut, [0, 1, 1]);
      console.log("PASS #144 extreme INT_MIN edge cases (Opt C++ & Opt Java)");
    }

    {
      const p147 = byId.get("count-good-numbers");
      const MOD = 1000000007n;
      const n15 = 1000000000000000n;
      const expected15 = Number((modPowBig(5n, (n15 + 1n) / 2n, MOD) * modPowBig(4n, n15 / 2n, MOD)) % MOD);
      const cppOut = parseJsonLines(
        runCpp(
          workDir,
          "147_max_cpp",
          p147.optimized.code.cpp,
          `
          Solution sol;
          cout << sol.countGoodNumbers(1000000000000000LL) << "\\n";
          `
        )
      );
      const javaOut = parseJsonLines(
        runJava(
          workDir,
          "147_max_java",
          p147.optimized.code.java,
          `
          public static void main(String[] args) {
              Solution sol = new Solution();
              System.out.println(sol.countGoodNumbers(1000000000000000L));
          }
          `
        )
      );
      assert.deepEqual(cppOut, [expected15]);
      assert.deepEqual(javaOut, [expected15]);
      console.log(`PASS #147 extreme n=10^15 edge case (${expected15}) (Opt C++ & Opt Java)`);
    }

    // Extra large-duplicate stress test for #153 (combination-sum-ii) Optimized
    {
      const p153 = byId.get("combination-sum-ii");
      const cppOut = parseJsonLines(
        runCpp(
          workDir,
          "153_dup_cpp",
          p153.optimized.code.cpp,
          `
          Solution sol;
          vector<int> cands(30, 1);
          printVecVecInt(sol.combinationSum2(cands, 10));
          `
        )
      );
      const javaOut = parseJsonLines(
        runJava(
          workDir,
          "153_dup_java",
          p153.optimized.code.java,
          `
          ${javaJsonHelpers}
          public static void main(String[] args) {
              Solution sol = new Solution();
              int[] cands = new int[30];
              Arrays.fill(cands, 1);
              System.out.println(toJson2DIntList(sol.combinationSum2(cands, 10)));
          }
          `
        )
      );
      const tenOnes = [Array(10).fill(1)];
      assert.deepEqual(cppOut[0], tenOnes);
      assert.deepEqual(javaOut[0], tenOnes);
      console.log("PASS #153 30-duplicate stress case (Opt C++ & Opt Java)");
    }

    console.log(
      `\nALL VERIFICATION PASSED: ${testCases.length} problems, ${passedImplementations} compiled & executed implementations + extreme boundary checks.`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

main();
