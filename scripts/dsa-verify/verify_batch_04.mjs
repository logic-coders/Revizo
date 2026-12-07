import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DSA_BATCH_04 } from "../../src/data/dsa/batches/batch-04.ts";

const SORT_CASES_CPP = `
    vector<vector<int>> cases = {
        {7, 4, 1, 5, 3},
        {5, 4, 4, 1, 1},
        {42},
        {-5, 0, -10, 8, 3, -5},
        {1, 2, 3, 4, 5},
        {5, 4, 3, 2, 1}
    };`;

const SORT_CASES_JAVA = `
        int[][] cases = {
            {7, 4, 1, 5, 3},
            {5, 4, 4, 1, 1},
            {42},
            {-5, 0, -10, 8, 3, -5},
            {1, 2, 3, 4, 5},
            {5, 4, 3, 2, 1}
        };`;

const SORT_EXPECTED = [
  "[1, 3, 4, 5, 7]",
  "[1, 1, 4, 4, 5]",
  "[42]",
  "[-10, -5, -5, 0, 3, 8]",
  "[1, 2, 3, 4, 5]",
  "[1, 2, 3, 4, 5]",
];

function makeSortHarness(methodName) {
  return {
    cppMain: `
int main() {
    Solution sol;${SORT_CASES_CPP}
    for (auto c : cases) {
        cout << vecStr(sol.${methodName}(c)) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();${SORT_CASES_JAVA}
        for (int[] c : cases) {
            System.out.println(Arrays.toString(sol.${methodName}(c)));
        }
    }
}`,
    expected: SORT_EXPECTED,
  };
}

const HARNESSES = {
  "selection-sort": makeSortHarness("selectionSort"),
  "bubble-sort": makeSortHarness("bubbleSort"),
  "insertion-sorting": makeSortHarness("insertionSort"),
  "merge-sorting": makeSortHarness("mergeSort"),
  "quick-sorting": makeSortHarness("quickSort"),
  "recursive-bubble-sort": makeSortHarness("bubbleSort"),
  "recursive-insertion-sort": makeSortHarness("insertionSort"),

  "linear-search": {
    cppMain: `
int main() {
    Solution sol;
    vector<pair<vector<int>, int>> cases = {
        {{2, 3, 4, 5, 3}, 3},
        {{2, -4, 4, 0, 10}, 6},
        {{7}, 7},
        {{7}, 8},
        {{-5, -2, -5, 0}, -5}
    };
    for (auto [nums, target] : cases) {
        cout << sol.linearSearch(nums, target) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] arrs = {
            {2, 3, 4, 5, 3},
            {2, -4, 4, 0, 10},
            {7},
            {7},
            {-5, -2, -5, 0}
        };
        int[] targets = {3, 6, 7, 8, -5};
        for (int i = 0; i < arrs.length; i++) {
            System.out.println(sol.linearSearch(arrs[i], targets[i]));
        }
    }
}`,
    expected: ["1", "-1", "0", "-1", "0"],
  },

  "largest-element": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {3, 3, 6, 1},
        {3, 3, 0, 99, -40},
        {-10, -3, -50, -1},
        {42},
        {5, 5, 5}
    };
    for (auto c : cases) {
        cout << sol.largestElement(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {3, 3, 6, 1},
            {3, 3, 0, 99, -40},
            {-10, -3, -50, -1},
            {42},
            {5, 5, 5}
        };
        for (int[] c : cases) {
            System.out.println(sol.largestElement(c));
        }
    }
}`,
    expected: ["6", "99", "-1", "42", "5"],
  },

  "second-largest-element": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {8, 8, 7, 6, 5},
        {10, 10, 10, 10, 10},
        {1, 2},
        {9},
        {-10, -5, -5, -20},
        {3, 7, 1, 7, 6}
    };
    for (auto c : cases) {
        cout << sol.secondLargestElement(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {8, 8, 7, 6, 5},
            {10, 10, 10, 10, 10},
            {1, 2},
            {9},
            {-10, -5, -5, -20},
            {3, 7, 1, 7, 6}
        };
        for (int[] c : cases) {
            System.out.println(sol.secondLargestElement(c));
        }
    }
}`,
    expected: ["7", "-1", "1", "-1", "-10", "6"],
  },

  "maximum-consecutive-ones": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {1, 1, 0, 0, 1, 1, 1, 0},
        {0, 0, 0, 0, 0, 0, 0, 0},
        {1, 1, 1, 1},
        {0},
        {1},
        {1, 0, 1, 1, 0, 1}
    };
    for (auto c : cases) {
        cout << sol.findMaxConsecutiveOnes(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {1, 1, 0, 0, 1, 1, 1, 0},
            {0, 0, 0, 0, 0, 0, 0, 0},
            {1, 1, 1, 1},
            {0},
            {1},
            {1, 0, 1, 1, 0, 1}
        };
        for (int[] c : cases) {
            System.out.println(sol.findMaxConsecutiveOnes(c));
        }
    }
}`,
    expected: ["3", "0", "4", "0", "1", "2"],
  },

  "left-rotate-array-by-one": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {1, 2, 3, 4, 5},
        {-1, 0, 3, 6},
        {99},
        {4, 7}
    };
    for (auto c : cases) {
        sol.rotateArrayByOne(c);
        cout << vecStr(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {1, 2, 3, 4, 5},
            {-1, 0, 3, 6},
            {99},
            {4, 7}
        };
        for (int[] c : cases) {
            sol.rotateArrayByOne(c);
            System.out.println(Arrays.toString(c));
        }
    }
}`,
    expected: ["[2, 3, 4, 5, 1]", "[0, 3, 6, -1]", "[99]", "[7, 4]"],
  },

  "left-rotate-array": {
    cppMain: `
int main() {
    Solution sol;
    vector<pair<vector<int>, int>> cases = {
        {{1, 2, 3, 4, 5, 6}, 2},
        {{3, 4, 1, 5, 3, -5}, 8},
        {{1, 2, 3}, 0},
        {{1, 2, 3}, 3},
        {{42}, 5}
    };
    for (auto [nums, k] : cases) {
        sol.rotateArray(nums, k);
        cout << vecStr(nums) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] arrs = {
            {1, 2, 3, 4, 5, 6},
            {3, 4, 1, 5, 3, -5},
            {1, 2, 3},
            {1, 2, 3},
            {42}
        };
        int[] ks = {2, 8, 0, 3, 5};
        for (int i = 0; i < arrs.length; i++) {
            sol.rotateArray(arrs[i], ks[i]);
            System.out.println(Arrays.toString(arrs[i]));
        }
    }
}`,
    expected: [
      "[3, 4, 5, 6, 1, 2]",
      "[1, 5, 3, -5, 3, 4]",
      "[1, 2, 3]",
      "[1, 2, 3]",
      "[42]",
    ],
  },

  "move-zeros-to-end": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {0, 1, 4, 0, 5, 2},
        {0, 0, 0, 1, 3, -2},
        {1, 2, 3},
        {0, 0, 0},
        {0}
    };
    for (auto c : cases) {
        sol.moveZeroes(c);
        cout << vecStr(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {0, 1, 4, 0, 5, 2},
            {0, 0, 0, 1, 3, -2},
            {1, 2, 3},
            {0, 0, 0},
            {0}
        };
        for (int[] c : cases) {
            sol.moveZeroes(c);
            System.out.println(Arrays.toString(c));
        }
    }
}`,
    expected: [
      "[1, 4, 5, 2, 0, 0]",
      "[1, 3, -2, 0, 0, 0]",
      "[1, 2, 3]",
      "[0, 0, 0]",
      "[0]",
    ],
  },

  "remove-duplicates-from-sorted-array": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {0, 0, 3, 3, 5, 6},
        {-2, 2, 4, 4, 4, 4, 5, 5},
        {1},
        {7, 7, 7, 7},
        {1, 2, 3, 4}
    };
    for (auto c : cases) {
        int k = sol.removeDuplicates(c);
        vector<int> prefix(c.begin(), c.begin() + k);
        cout << k << ":" << vecStr(prefix) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {0, 0, 3, 3, 5, 6},
            {-2, 2, 4, 4, 4, 4, 5, 5},
            {1},
            {7, 7, 7, 7},
            {1, 2, 3, 4}
        };
        for (int[] c : cases) {
            int k = sol.removeDuplicates(c);
            int[] prefix = Arrays.copyOf(c, k);
            System.out.println(k + ":" + Arrays.toString(prefix));
        }
    }
}`,
    expected: [
      "4:[0, 3, 5, 6]",
      "4:[-2, 2, 4, 5]",
      "1:[1]",
      "1:[7]",
      "4:[1, 2, 3, 4]",
    ],
  },

  "find-missing-number": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {0, 2, 3, 1, 4},
        {0, 1, 2, 4, 5, 6},
        {1},
        {0},
        {3, 0, 1}
    };
    for (auto c : cases) {
        cout << sol.missingNumber(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {0, 2, 3, 1, 4},
            {0, 1, 2, 4, 5, 6},
            {1},
            {0},
            {3, 0, 1}
        };
        for (int[] c : cases) {
            System.out.println(sol.missingNumber(c));
        }
    }
}`,
    expected: ["5", "3", "0", "1", "2"],
  },

  "union-of-two-sorted-arrays": {
    cppMain: `
int main() {
    Solution sol;
    vector<pair<vector<int>, vector<int>>> cases = {
        {{1, 2, 3, 4, 5}, {1, 2, 7}},
        {{3, 4, 6, 7, 9, 9}, {1, 5, 7, 8, 8}},
        {{1, 1, 1}, {1, 1}},
        {{-5, -2, 0}, {-3, -2, 4}},
        {{}, {1, 2, 2}}
    };
    for (auto [a, b] : cases) {
        cout << vecStr(sol.unionArray(a, b)) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] a = {
            {1, 2, 3, 4, 5},
            {3, 4, 6, 7, 9, 9},
            {1, 1, 1},
            {-5, -2, 0},
            {}
        };
        int[][] b = {
            {1, 2, 7},
            {1, 5, 7, 8, 8},
            {1, 1},
            {-3, -2, 4},
            {1, 2, 2}
        };
        for (int i = 0; i < a.length; i++) {
            System.out.println(Arrays.toString(sol.unionArray(a[i], b[i])));
        }
    }
}`,
    expected: [
      "[1, 2, 3, 4, 5, 7]",
      "[1, 3, 4, 5, 6, 7, 8, 9]",
      "[1]",
      "[-5, -3, -2, 0, 4]",
      "[1, 2]",
    ],
  },

  "intersection-of-two-sorted-arrays": {
    cppMain: `
int main() {
    Solution sol;
    vector<pair<vector<int>, vector<int>>> cases = {
        {{1, 2, 2, 3, 5}, {1, 2, 7}},
        {{1, 2, 2, 3, 3, 3}, {2, 3, 3, 4, 5, 7}},
        {{1, 3, 5}, {2, 4, 6}},
        {{-4, -2, -2, 0}, {-2, -2, 0, 1}},
        {{}, {1, 2}}
    };
    for (auto [a, b] : cases) {
        cout << vecStr(sol.intersectionArray(a, b)) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] a = {
            {1, 2, 2, 3, 5},
            {1, 2, 2, 3, 3, 3},
            {1, 3, 5},
            {-4, -2, -2, 0},
            {}
        };
        int[][] b = {
            {1, 2, 7},
            {2, 3, 3, 4, 5, 7},
            {2, 4, 6},
            {-2, -2, 0, 1},
            {1, 2}
        };
        for (int i = 0; i < a.length; i++) {
            System.out.println(Arrays.toString(sol.intersectionArray(a[i], b[i])));
        }
    }
}`,
    expected: ["[1, 2]", "[2, 3, 3]", "[]", "[-2, -2, 0]", "[]"],
  },

  "majority-element-i": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {7, 0, 0, 1, 7, 7, 2, 7, 7},
        {1, 1, 1, 2, 1, 2},
        {42},
        {-3, -3, 5},
        {2, 2, 1, 1, 1, 2, 2}
    };
    for (auto c : cases) {
        cout << sol.majorityElement(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {7, 0, 0, 1, 7, 7, 2, 7, 7},
            {1, 1, 1, 2, 1, 2},
            {42},
            {-3, -3, 5},
            {2, 2, 1, 1, 1, 2, 2}
        };
        for (int[] c : cases) {
            System.out.println(sol.majorityElement(c));
        }
    }
}`,
    expected: ["7", "1", "42", "-3", "2"],
  },

  "leaders-in-an-array": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {1, 2, 5, 3, 1, 2},
        {-3, 4, 5, 1, -4, -5},
        {10},
        {5, 4, 3, 2, 1},
        {1, 2, 3, 4, 5},
        {3, 3, 3}
    };
    for (auto c : cases) {
        cout << vecStr(sol.leaders(c)) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {1, 2, 5, 3, 1, 2},
            {-3, 4, 5, 1, -4, -5},
            {10},
            {5, 4, 3, 2, 1},
            {1, 2, 3, 4, 5},
            {3, 3, 3}
        };
        for (int[] c : cases) {
            System.out.println(sol.leaders(c).toString());
        }
    }
}`,
    expected: [
      "[5, 3, 2]",
      "[5, 1, -4, -5]",
      "[10]",
      "[5, 4, 3, 2, 1]",
      "[5]",
      "[3]",
    ],
  },
};

const CPP_PREAMBLE = `#include <algorithm>
#include <climits>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

[[maybe_unused]] static string vecStr(const vector<int>& v) {
    ostringstream os;
    os << "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i) os << ", ";
        os << v[i];
    }
    os << "]";
    return os.str();
}
`;

function runCpp(workDir, label, code, cppMain, expectedLines) {
  const srcFile = path.join(workDir, `${label}.cpp`);
  const binFile = path.join(workDir, `${label}.out`);
  const fullSrc = `${code}\n\n${CPP_PREAMBLE}\n${cppMain}\n`;
  fs.writeFileSync(srcFile, fullSrc, "utf8");
  execFileSync(
    "g++",
    ["-std=c++17", "-O2", "-Wall", "-Wextra", "-Werror", srcFile, "-o", binFile],
    { stdio: "pipe" }
  );
  const out = execFileSync(binFile, [], { stdio: "pipe", encoding: "utf8", timeout: 15000 })
    .trimEnd()
    .split(/\r?\n/);
  if (JSON.stringify(out) !== JSON.stringify(expectedLines)) {
    throw new Error(
      `${label} C++ mismatch:\nExpected: ${JSON.stringify(expectedLines)}\nActual:   ${JSON.stringify(out)}`
    );
  }
}

function runJava(workDir, label, code, javaMain, expectedLines) {
  const jDir = path.join(workDir, label);
  fs.mkdirSync(jDir, { recursive: true });
  const javaFile = path.join(jDir, "Main.java");
  const normalized = code.replace(/^import\s+java\.util\.\*;\s*/m, "");
  const fullSrc = `import java.util.*;\n\n${normalized}\n\n${javaMain}\n`;
  fs.writeFileSync(javaFile, fullSrc, "utf8");
  execFileSync("javac", [javaFile], { stdio: "pipe" });
  const out = execFileSync("java", ["-cp", jDir, "Main"], {
    stdio: "pipe",
    encoding: "utf8",
    timeout: 15000,
  })
    .trimEnd()
    .split(/\r?\n/);
  if (JSON.stringify(out) !== JSON.stringify(expectedLines)) {
    throw new Error(
      `${label} Java mismatch:\nExpected: ${JSON.stringify(expectedLines)}\nActual:   ${JSON.stringify(out)}`
    );
  }
}

function main() {
  if (DSA_BATCH_04.length !== 20) {
    throw new Error(`Expected 20 problems in DSA_BATCH_04, got ${DSA_BATCH_04.length}`);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-verify-04-"));
  let passedImpls = 0;
  let passedProblems = 0;
  let passedChecks = 0;

  try {
    for (const problem of DSA_BATCH_04) {
      const h = HARNESSES[problem.id];
      if (!h) {
        throw new Error(
          `Missing test harness for problem '${problem.id}' (#${problem.sequenceNumber})`
        );
      }

      const tag = `p${problem.sequenceNumber}_${problem.id.replace(/[^a-z0-9]/gi, "_")}`;

      runCpp(tmpDir, `${tag}_brute_cpp`, problem.bruteForce.code.cpp, h.cppMain, h.expected);
      passedImpls++;
      passedChecks += h.expected.length;

      runCpp(tmpDir, `${tag}_opt_cpp`, problem.optimized.code.cpp, h.cppMain, h.expected);
      passedImpls++;
      passedChecks += h.expected.length;

      runJava(tmpDir, `${tag}_brute_java`, problem.bruteForce.code.java, h.javaMain, h.expected);
      passedImpls++;
      passedChecks += h.expected.length;

      runJava(tmpDir, `${tag}_opt_java`, problem.optimized.code.java, h.javaMain, h.expected);
      passedImpls++;
      passedChecks += h.expected.length;

      passedProblems++;
      console.log(
        `PASS #${problem.sequenceNumber} ${problem.id} (4/4 implementations, ${h.expected.length} cases)`
      );
    }
    console.log(
      `\nALL VERIFIED: ${passedProblems}/20 problems (${passedImpls}/80 C++/Java implementations, ${passedChecks} case assertions passed).`
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
