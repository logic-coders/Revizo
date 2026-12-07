import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_24 } from "../../src/data/dsa/batches/batch-24";

const byId = new Map(DSA_BATCH_24.map((p) => [p.id, p]));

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
  execFileSync(
    "g++",
    ["-std=c++17", "-O2", "-Wall", "-Wextra", "-Werror", filePath, "-o", binPath],
    { stdio: ["ignore", "pipe", "pipe"] }
  );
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
    (void)printVec;
    (void)printMat;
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
    static String fmtMat(List<List<Integer>> mat) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < mat.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(fmtList(mat.get(i)));
        }
        sb.append("]");
        return sb.toString();
    }
`;

function runAll() {
  assert.equal(DSA_BATCH_24.length, 3, "Expected 3 problems in DSA_BATCH_24");
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch24-"));
  let passedProblems = 0;
  let passedImpls = 0;
  let passedChecks = 0;

  try {
    function run4(slug, cppMain, javaMain, expectedOutputs) {
      const p = byId.get(slug);
      assert.ok(p, `Missing problem ${slug}`);
      for (const variant of ["bruteForce", "optimized"]) {
        const cppOut = parseJsonLines(
          compileAndRunCpp(workDir, `${slug}_${variant}_cpp`, p[variant].code.cpp, cppMain)
        );
        passedImpls++;
        const javaOut = parseJsonLines(
          compileAndRunJava(workDir, `${slug}_${variant}_java`, p[variant].code.java, javaMain)
        );
        passedImpls++;
        assert.equal(cppOut.length, expectedOutputs.length, `${slug}.${variant} cpp count`);
        assert.equal(javaOut.length, expectedOutputs.length, `${slug}.${variant} java count`);
        for (let i = 0; i < expectedOutputs.length; i++) {
          assert.deepEqual(cppOut[i], expectedOutputs[i], `${slug}.${variant}.cpp[${i}]`);
          passedChecks++;
          assert.deepEqual(javaOut[i], expectedOutputs[i], `${slug}.${variant}.java[${i}]`);
          passedChecks++;
        }
      }
      passedProblems++;
      console.log(`PASS #${p.sequenceNumber} ${slug} (4/4 implementations, ${expectedOutputs.length} cases)`);
    }

    // 451. Print all primes till N
    {
      const cases = [
        { n: 7, exp: [2, 3, 5, 7] },
        { n: 2, exp: [2] },
        { n: 10, exp: [2, 3, 5, 7] },
        { n: 3, exp: [2, 3] },
        { n: 30, exp: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29] },
        { n: 1, exp: [] },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        printVec(sol.primeTillN(${c.n}));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases.map((c) => `        System.out.println(fmtList(sol.primeTillN(${c.n})));`).join("\n")}
    }`;
      run4(
        "print-all-primes-till-n",
        cppMain,
        javaMain,
        cases.map((c) => c.exp)
      );
    }

    // 452. Prime factorisation of a Number
    {
      const cases = [
        {
          queries: [2, 3, 4, 5, 6],
          exp: [[2], [3], [2, 2], [5], [2, 3]],
        },
        {
          queries: [7, 12, 18],
          exp: [[7], [2, 2, 3], [2, 3, 3]],
        },
        {
          queries: [15, 20],
          exp: [[3, 5], [2, 2, 5]],
        },
        {
          queries: [16, 100, 997, 199999],
          exp: [[2, 2, 2, 2], [2, 2, 5, 5], [997], [199999]],
        },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<int> q = {${c.queries.join(", ")}};
        printMat(sol.primeFactors(q));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map((c) => `        System.out.println(fmtMat(sol.primeFactors(new int[]{${c.queries.join(", ")}})));`)
  .join("\n")}
    }`;
      run4(
        "prime-factorisation-of-a-number",
        cppMain,
        javaMain,
        cases.map((c) => c.exp)
      );
    }

    // 453. Count primes in range L to R
    {
      const cases = [
        {
          queries: [[2, 5], [4, 7]],
          exp: [3, 2],
        },
        {
          queries: [[1, 7], [3, 7]],
          exp: [4, 3],
        },
        {
          queries: [[1, 10], [10, 20]],
          exp: [4, 4],
        },
        {
          queries: [[1, 1], [2, 2], [4, 4], [7, 7], [1, 100]],
          exp: [0, 1, 0, 1, 25],
        },
      ];
      const cppMain = `${CPP_PRINT_HELPERS}
${cases
  .map(
    (c) => `    {
        Solution sol;
        vector<vector<int>> q = {${c.queries.map((p) => `{${p[0]}, ${p[1]}}`).join(", ")}};
        printVec(sol.primesInRange(q));
    }`
  )
  .join("\n")}`;
      const javaMain = `${JAVA_PRINT_HELPERS}
    public static void main(String[] args) {
        Solution sol = new Solution();
${cases
  .map(
    (c) => `        {
            ArrayList<int[]> q = new ArrayList<>();
${c.queries.map((p) => `            q.add(new int[]{${p[0]}, ${p[1]}});`).join("\n")}
            System.out.println(fmtList(sol.primesInRange(q)));
        }`
  )
  .join("\n")}
    }`;
      run4(
        "count-primes-in-range-l-to-r",
        cppMain,
        javaMain,
        cases.map((c) => c.exp)
      );
    }

    console.log(
      `\nALL VERIFIED: ${passedProblems}/3 problems (${passedImpls}/12 C++/Java implementations, ${passedChecks} case assertions passed).`
    );
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

runAll();
