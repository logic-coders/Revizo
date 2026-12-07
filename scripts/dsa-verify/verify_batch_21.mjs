import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_21 } from "../../src/data/dsa/batches/batch-21";

const byId = new Map(DSA_BATCH_21.map((p) => [p.id, p]));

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

function javaIntArr(arr) {
  return `new int[]{${arr.join(", ")}}`;
}

function javaIntMat(mat) {
  return `new int[][]{${mat.map((row) => `{${row.join(", ")}}`).join(", ")}}`;
}

function runAll() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch21-"));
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
          validateCase(cppOut[i], expectedCases[i], `${slug}.${variant}.cpp[${i}]`);
          passedChecks++;
          validateCase(javaOut[i], expectedCases[i], `${slug}.${variant}.java[${i}]`);
          passedChecks++;
        }
      }
      passedProblems++;
    }

    // 395. Cherry pickup II
    {
      const cases = [
        { m: [[2, 1, 3], [4, 2, 5], [1, 6, 2], [7, 2, 8]], exp: 37 },
        { m: [[1, 4, 4, 1], [1, 2, 2, 1], [5, 6, 10, 11], [8, 1, 1, 1]], exp: 32 },
        { m: [[1, 2, 3], [5, 4, 6], [4, 4, 1]], exp: 23 },
        { m: [[5, 5], [5, 5]], exp: 20 },
        { m: [[10, 1], [1, 1]], exp: 13 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> mat = ${cppIntMat(c.m)};
        cout << sol.cherryPickup(mat) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.cherryPickup(${javaIntMat(c.m)}));`).join("\n")}
    }`;
      run4("cherry-pickup-ii", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 396. Count Square Submatrices with All Ones
    {
      const cases = [
        { m: [[1, 1, 1], [1, 1, 1], [0, 1, 1]], exp: 11 },
        { m: [[1, 0, 1, 1], [1, 1, 1, 1], [1, 1, 1, 0]], exp: 13 },
        { m: [[1, 1], [1, 1]], exp: 5 },
        { m: [[0, 0], [0, 0]], exp: 0 },
        { m: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], exp: 14 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<vector<int>> mat = ${cppIntMat(c.m)};
        cout << sol.countSquares(mat) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.countSquares(${javaIntMat(c.m)}));`).join("\n")}
    }`;
      run4(
        "count-square-submatrices-with-all-one",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 397. Best time to buy and sell stock
    {
      const cases = [
        { arr: [10, 7, 5, 8, 11, 9], exp: 6 },
        { arr: [5, 4, 3, 2, 1], exp: 0 },
        { arr: [3, 8, 1, 4, 6, 2], exp: 5 },
        { arr: [7], exp: 0 },
        { arr: [2, 2, 2], exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << sol.stockBuySell(a, ${c.arr.length}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.stockBuySell(${javaIntArr(c.arr)}, ${c.arr.length}));`).join("\n")}
    }`;
      run4(
        "best-time-to-buy-and-sell-stock",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 398. Best time to buy and sell stock II
    {
      const cases = [
        { arr: [9, 2, 6, 4, 7, 3], exp: 7 },
        { arr: [2, 3, 4, 5, 6], exp: 4 },
        { arr: [8, 6, 5, 4, 3], exp: 0 },
        { arr: [1], exp: 0 },
        { arr: [1, 5, 2, 8], exp: 10 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << sol.stockBuySell(a, ${c.arr.length}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.stockBuySell(${javaIntArr(c.arr)}, ${c.arr.length}));`).join("\n")}
    }`;
      run4(
        "best-time-to-buy-and-sell-stock-ii",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 399. Best time to buy and sell stock III
    {
      const cases = [
        { arr: [4, 2, 7, 1, 11, 5], exp: 15 },
        { arr: [1, 3, 2, 8, 4, 9], exp: 12 },
        { arr: [5, 7, 2, 10, 6, 9], exp: 11 },
        { arr: [5, 4, 3, 2, 1], exp: 0 },
        { arr: [1, 2, 3, 4, 5], exp: 4 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << sol.stockBuySell(a, ${c.arr.length}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.stockBuySell(${javaIntArr(c.arr)}, ${c.arr.length}));`).join("\n")}
    }`;
      run4(
        "best-time-to-buy-and-sell-stock-iii",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 400. Best time to buy and sell stock IV
    {
      const cases = [
        { arr: [3, 2, 6, 5, 0, 3], k: 2, exp: 7 },
        { arr: [1, 2, 4, 2, 5, 7, 2, 4, 9, 0], k: 3, exp: 15 },
        { arr: [1, 3, 2, 8, 4, 9], k: 2, exp: 12 },
        { arr: [1, 5, 2, 8], k: 0, exp: 0 },
        { arr: [1, 4, 2, 7, 3, 9], k: 10, exp: 14 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << sol.stockBuySell(a, ${c.arr.length}, ${c.k}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.stockBuySell(${javaIntArr(c.arr)}, ${c.arr.length}, ${c.k}));`).join("\n")}
    }`;
      run4(
        "best-time-to-buy-and-sell-stock-iv",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 401. Best time to buy and sell stock with transaction fees
    {
      const cases = [
        { arr: [1, 3, 4, 0, 2], fee: 1, exp: 3 },
        { arr: [1, 3, 2, 8, 4, 9], fee: 2, exp: 8 },
        { arr: [10, 3, 7, 5, 1, 3], fee: 3, exp: 1 },
        { arr: [1, 2, 3], fee: 5, exp: 0 },
        { arr: [1, 3, 5], fee: 2, exp: 2 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << sol.stockBuySell(a, ${c.arr.length}, ${c.fee}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.stockBuySell(${javaIntArr(c.arr)}, ${c.arr.length}, ${c.fee}));`).join("\n")}
    }`;
      run4(
        "best-time-to-buy-and-sell-stock-with-cooldown-and-transaction-fees",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 402. Best Time to Buy and Sell Stock with Cooldown
    {
      const cases = [
        { prices: [1, 2, 3, 0, 2], exp: 3 },
        { prices: [1], exp: 0 },
        { prices: [2, 1, 4], exp: 3 },
        { prices: [3, 2, 6, 5, 0, 3], exp: 7 },
        { prices: [5, 4, 3, 2], exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> p = ${cppIntVec(c.prices)};
        cout << sol.maxProfit(p) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.maxProfit(${javaIntArr(c.prices)}));`).join("\n")}
    }`;
      run4(
        "best-time-to-buy-and-sell-stock-with-cooldown",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 403. Subset sum equals to target
    {
      const cases = [
        { arr: [1, 2, 7, 3], target: 6, exp: true },
        { arr: [2, 3, 5], target: 6, exp: false },
        { arr: [7, 54, 4, 12, 15, 5], target: 9, exp: true },
        { arr: [5], target: 0, exp: true },
        { arr: [5, 6], target: 3, exp: false },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << (sol.isSubsetSum(a, ${c.target}) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.isSubsetSum(${javaIntArr(c.arr)}, ${c.target}));`).join("\n")}
    }`;
      run4(
        "subset-sum-equals-to-target",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 404. Partition equal subset sum
    {
      const cases = [
        { arr: [1, 10, 21, 10], exp: true },
        { arr: [1, 2, 3, 5], exp: false },
        { arr: [2, 2, 1, 1], exp: true },
        { arr: [4], exp: false },
        { arr: [1, 5, 11, 5], exp: true },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << (sol.equalPartition(${c.arr.length}, a) ? "true" : "false") << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.equalPartition(${c.arr.length}, ${javaIntArr(c.arr)}));`).join("\n")}
    }`;
      run4(
        "partition-equal-subset-sum",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 405. Partition a set into two subsets with minimum absolute sum difference
    {
      const cases = [
        { arr: [1, 7, 14, 5], exp: 1 },
        { arr: [3, 1, 6, 2, 2], exp: 0 },
        { arr: [2, 2, 2, 9], exp: 3 },
        { arr: [9], exp: 9 },
        { arr: [3, 9, 7, 3], exp: 2 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << sol.minDifference(a, ${c.arr.length}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.minDifference(${javaIntArr(c.arr)}, ${c.arr.length}));`).join("\n")}
    }`;
      run4(
        "partition-a-set-into-two-subsets-with-minimum-absolute-sum-difference",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 406. Count subsets with sum K
    {
      const cases = [
        { arr: [2, 3, 5, 16, 8, 10], k: 10, exp: 3 },
        { arr: [1, 2, 3, 4, 5], k: 5, exp: 3 },
        { arr: [2, 2, 2, 2], k: 4, exp: 6 },
        { arr: [0, 0, 1], k: 1, exp: 4 },
        { arr: [5, 6], k: 2, exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << sol.perfectSum(a, ${c.k}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.perfectSum(${javaIntArr(c.arr)}, ${c.k}));`).join("\n")}
    }`;
      run4(
        "count-subsets-with-sum-k",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 407. Count partitions with given difference
    {
      const cases = [
        { arr: [1, 1, 2, 3], diff: 1, exp: 3 },
        { arr: [1, 2, 3, 4], diff: 2, exp: 2 },
        { arr: [5, 2, 6, 4], diff: 3, exp: 1 },
        { arr: [0, 0, 1], diff: 1, exp: 4 },
        { arr: [1, 2], diff: 10, exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> a = ${cppIntVec(c.arr)};
        cout << sol.countPartitions(${c.arr.length}, ${c.diff}, a) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.countPartitions(${c.arr.length}, ${c.diff}, ${javaIntArr(c.arr)}));`).join("\n")}
    }`;
      run4(
        "count-partitions-with-given-difference",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    // 408. 0 and 1 Knapsack
    {
      const cases = [
        { wt: [10, 20, 30], val: [60, 100, 120], W: 50, exp: 220 },
        { wt: [5, 4, 6, 3], val: [10, 40, 30, 50], W: 10, exp: 90 },
        { wt: [1, 2, 3, 8, 7, 4], val: [20, 5, 10, 40, 15, 25], W: 10, exp: 60 },
        { wt: [10, 20], val: [5, 10], W: 5, exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> wt = ${cppIntVec(c.wt)};
        vector<int> val = ${cppIntVec(c.val)};
        cout << sol.knapsack01(wt, val, ${c.wt.length}, ${c.W}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.knapsack01(${javaIntArr(c.wt)}, ${javaIntArr(c.val)}, ${c.wt.length}, ${c.W}));`).join("\n")}
    }`;
      run4("0-and-1-knapsack", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 409. Minimum coins
    {
      const cases = [
        { coins: [1, 2, 5], amount: 11, exp: 3 },
        { coins: [2, 5], amount: 3, exp: -1 },
        { coins: [10], amount: 50, exp: 5 },
        { coins: [1, 3, 4], amount: 6, exp: 2 },
        { coins: [2], amount: 0, exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> coins = ${cppIntVec(c.coins)};
        cout << sol.MinimumCoins(coins, ${c.amount}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.MinimumCoins(${javaIntArr(c.coins)}, ${c.amount}));`).join("\n")}
    }`;
      run4("minimum-coins", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 410. Target sum
    {
      const cases = [
        { nums: [1, 2, 7, 1, 5], target: 4, exp: 2 },
        { nums: [1], target: 1, exp: 1 },
        { nums: [2, 1, 3, 1, 2], target: 2, exp: 0 },
        { nums: [0, 0, 0], target: 0, exp: 8 },
        { nums: [1], target: -1, exp: 1 },
        { nums: [1, 1], target: 5, exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> nums = ${cppIntVec(c.nums)};
        cout << sol.targetSum(${c.nums.length}, ${c.target}, nums) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.targetSum(${c.nums.length}, ${c.target}, ${javaIntArr(c.nums)}));`).join("\n")}
    }`;
      run4("target-sum", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 411. Coin change II
    {
      const cases = [
        { coins: [2, 4, 10], amount: 10, exp: 4 },
        { coins: [5], amount: 5, exp: 1 },
        { coins: [1, 2, 3, 5], amount: 5, exp: 6 },
        { coins: [2], amount: 3, exp: 0 },
        { coins: [1, 2], amount: 0, exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> coins = ${cppIntVec(c.coins)};
        cout << sol.count(coins, ${c.coins.length}, ${c.amount}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.count(${javaIntArr(c.coins)}, ${c.coins.length}, ${c.amount}));`).join("\n")}
    }`;
      run4("coin-change-ii", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 412. Unbounded knapsack
    {
      const cases = [
        { wt: [2, 4, 6], val: [5, 11, 13], W: 10, exp: 27 },
        { wt: [1, 3, 4, 5], val: [10, 40, 50, 70], W: 8, exp: 110 },
        { wt: [10, 20, 30], val: [60, 100, 120], W: 60, exp: 360 },
        { wt: [5], val: [10], W: 3, exp: 0 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> wt = ${cppIntVec(c.wt)};
        vector<int> val = ${cppIntVec(c.val)};
        cout << sol.unboundedKnapsack(wt, val, ${c.wt.length}, ${c.W}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.unboundedKnapsack(${javaIntArr(c.wt)}, ${javaIntArr(c.val)}, ${c.wt.length}, ${c.W}));`).join("\n")}
    }`;
      run4("unbounded-knapsack", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 413. Rod cutting problem
    {
      const cases = [
        { price: [1, 6, 8, 9, 10, 19, 7, 20], exp: 25 },
        { price: [1, 5, 8, 9], exp: 10 },
        { price: [5, 5, 8, 9, 10, 17, 17, 20], exp: 40 },
        { price: [7], exp: 7 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> p = ${cppIntVec(c.price)};
        cout << sol.rodCutting(p, ${c.price.length}) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.RodCutting(${javaIntArr(c.price)}, ${c.price.length}));`).join("\n")}
    }`;
      run4("rod-cutting-problem", cppMain, javaMain, (actual, c, label) => assert.equal(actual, c.exp, label), cases);
    }

    // 414. Longest Increasing Subsequence
    {
      const cases = [
        { nums: [10, 9, 2, 5, 3, 7, 101, 18], exp: 4 },
        { nums: [0, 1, 0, 3, 2, 3], exp: 4 },
        { nums: [7, 7, 7, 7, 7, 7, 7], exp: 1 },
        { nums: [-5, -2, -10, 0, 1], exp: 4 },
        { nums: [5, 4, 3, 2, 1], exp: 1 },
      ];
      const cppMain = cases
        .map(
          (c) => `    {
        Solution sol;
        vector<int> nums = ${cppIntVec(c.nums)};
        cout << sol.LIS(nums) << "\\n";
    }`
        )
        .join("\n");
      const javaMain = `
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(sol.LIS(${javaIntArr(c.nums)}));`).join("\n")}
    }`;
      run4(
        "longest-increasing-subsequence",
        cppMain,
        javaMain,
        (actual, c, label) => assert.equal(actual, c.exp, label),
        cases
      );
    }

    console.log(
      `Batch 21 verification PASSED: ${passedProblems}/20 problems (80/80 C++17+Java17 binaries compiled & ran), ${passedChecks} test assertions verified.`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

runAll();
