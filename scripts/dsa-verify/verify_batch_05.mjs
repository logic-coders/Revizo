import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DSA_BATCH_05 } from "../../src/data/dsa/batches/batch-05.ts";

const HARNESSES = {
  "rearrange-array-elements-by-sign": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {2, 4, 5, -1, -3, -4},
        {1, -1, -3, -4, 2, 3},
        {-4, 4, -4, 4, -4, 4},
        {-10, 5}
    };
    for (auto c : cases) {
        cout << vecStr(sol.rearrangeArray(c)) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {2, 4, 5, -1, -3, -4},
            {1, -1, -3, -4, 2, 3},
            {-4, 4, -4, 4, -4, 4},
            {-10, 5}
        };
        for (int[] c : cases) {
            System.out.println(Arrays.toString(sol.rearrangeArray(c)));
        }
    }
}`,
    expected: [
      "[2, -1, 4, -3, 5, -4]",
      "[1, -1, 2, -3, 3, -4]",
      "[4, -4, 4, -4, 4, -4]",
      "[5, -10]",
    ],
  },

  "print-the-matrix-in-spiral-manner": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<vector<int>>> cases = {
        {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}},
        {{1, 2, 3, 4}, {5, 6, 7, 8}},
        {{1, 2}, {3, 4}, {5, 6}, {7, 8}},
        {{42}},
        {{10, 20, 30, 40}},
        {{10}, {20}, {30}, {40}}
    };
    for (auto c : cases) {
        cout << vecStr(sol.spiralOrder(c)) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][][] cases = {
            {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}},
            {{1, 2, 3, 4}, {5, 6, 7, 8}},
            {{1, 2}, {3, 4}, {5, 6}, {7, 8}},
            {{42}},
            {{10, 20, 30, 40}},
            {{10}, {20}, {30}, {40}}
        };
        for (int[][] c : cases) {
            System.out.println(sol.spiralOrder(c).toString());
        }
    }
}`,
    expected: [
      "[1, 2, 3, 6, 9, 8, 7, 4, 5]",
      "[1, 2, 3, 4, 8, 7, 6, 5]",
      "[1, 2, 4, 6, 8, 7, 5, 3]",
      "[42]",
      "[10, 20, 30, 40]",
      "[10, 20, 30, 40]",
    ],
  },

  "pascals-triangle-i": {
    cppMain: `
int main() {
    Solution sol;
    vector<pair<int,int>> cases = {{4, 2}, {5, 3}, {1, 1}, {6, 1}, {6, 6}, {30, 15}};
    for (auto [r, c] : cases) {
        cout << sol.pascalTriangleI(r, c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {{4, 2}, {5, 3}, {1, 1}, {6, 1}, {6, 6}, {30, 15}};
        for (int[] rc : cases) {
            System.out.println(sol.pascalTriangleI(rc[0], rc[1]));
        }
    }
}`,
    expected: ["3", "6", "1", "1", "1", "77558760"],
  },

  "pascals-triangle-ii": {
    cppMain: `
int main() {
    Solution sol;
    vector<int> cases = {4, 5, 1, 6};
    for (int r : cases) {
        cout << vecStr(sol.pascalTriangleII(r)) << "\\n";
    }
    auto r30 = sol.pascalTriangleII(30);
    cout << r30.size() << ":" << r30[0] << ":" << r30[14] << ":" << r30[29] << "\\n";
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[] cases = {4, 5, 1, 6};
        for (int r : cases) {
            System.out.println(Arrays.toString(sol.pascalTriangleII(r)));
        }
        int[] r30 = sol.pascalTriangleII(30);
        System.out.println(r30.length + ":" + r30[0] + ":" + r30[14] + ":" + r30[29]);
    }
}`,
    expected: [
      "[1, 3, 3, 1]",
      "[1, 4, 6, 4, 1]",
      "[1]",
      "[1, 5, 10, 10, 5, 1]",
      "30:1:77558760:1",
    ],
  },

  "pascals-triangle-iii": {
    cppMain: `
int main() {
    Solution sol;
    for (int n : {4, 5, 1, 3}) {
        cout << matStr(sol.pascalTriangleIII(n)) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        for (int n : new int[]{4, 5, 1, 3}) {
            System.out.println(sol.pascalTriangleIII(n).toString());
        }
    }
}`,
    expected: [
      "[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]",
      "[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]",
      "[[1]]",
      "[[1], [1, 1], [1, 2, 1]]",
    ],
  },

  "rotate-matrix-by-90-degrees": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<vector<int>>> cases = {
        {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}},
        {{0, 1, 1, 2}, {2, 0, 3, 1}, {4, 5, 0, 5}, {5, 6, 7, 0}},
        {{-9}},
        {{1, 2}, {3, 4}}
    };
    for (auto c : cases) {
        sol.rotateMatrix(c);
        cout << matStr(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][][] cases = {
            {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}},
            {{0, 1, 1, 2}, {2, 0, 3, 1}, {4, 5, 0, 5}, {5, 6, 7, 0}},
            {{-9}},
            {{1, 2}, {3, 4}}
        };
        for (int[][] c : cases) {
            sol.rotateMatrix(c);
            System.out.println(Arrays.deepToString(c));
        }
    }
}`,
    expected: [
      "[[7, 4, 1], [8, 5, 2], [9, 6, 3]]",
      "[[5, 4, 2, 0], [6, 5, 0, 1], [7, 0, 3, 1], [0, 5, 1, 2]]",
      "[[-9]]",
      "[[3, 1], [4, 2]]",
    ],
  },

  "set-matrix-zeroes": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<vector<int>>> cases = {
        {{1, 1, 1}, {1, 0, 1}, {1, 1, 1}},
        {{0, 1, 2, 0}, {3, 4, 5, 2}, {1, 3, 1, 5}},
        {{0}},
        {{1}},
        {{1, 0, 3}, {4, 5, 6}, {7, 8, 9}},
        {{1, 2, 3}, {0, 5, 6}, {7, 8, 9}}
    };
    for (auto c : cases) {
        sol.setZeroes(c);
        cout << matStr(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][][] cases = {
            {{1, 1, 1}, {1, 0, 1}, {1, 1, 1}},
            {{0, 1, 2, 0}, {3, 4, 5, 2}, {1, 3, 1, 5}},
            {{0}},
            {{1}},
            {{1, 0, 3}, {4, 5, 6}, {7, 8, 9}},
            {{1, 2, 3}, {0, 5, 6}, {7, 8, 9}}
        };
        for (int[][] c : cases) {
            sol.setZeroes(c);
            System.out.println(Arrays.deepToString(c));
        }
    }
}`,
    expected: [
      "[[1, 0, 1], [0, 0, 0], [1, 0, 1]]",
      "[[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]]",
      "[[0]]",
      "[[1]]",
      "[[0, 0, 0], [4, 0, 6], [7, 0, 9]]",
      "[[0, 2, 3], [0, 0, 0], [0, 8, 9]]",
    ],
  },

  "two-sum": {
    cppMain: `
int main() {
    Solution sol;
    vector<pair<vector<int>, int>> cases = {
        {{1, 6, 2, 10, 3}, 7},
        {{1, 3, 5, -7, 6, -3}, 0},
        {{3, 3}, 6},
        {{-6, 7, 1, -7, 6, 2}, 3}
    };
    for (auto& [nums, tgt] : cases) {
        auto ans = sol.twoSum(nums, tgt);
        sort(ans.begin(), ans.end());
        cout << vecStr(ans) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] arrs = {
            {1, 6, 2, 10, 3},
            {1, 3, 5, -7, 6, -3},
            {3, 3},
            {-6, 7, 1, -7, 6, 2}
        };
        int[] tgts = {7, 0, 6, 3};
        for (int i = 0; i < arrs.length; i++) {
            int[] ans = sol.twoSum(arrs[i], tgts[i]);
            Arrays.sort(ans);
            System.out.println(Arrays.toString(ans));
        }
    }
}`,
    expected: ["[0, 1]", "[1, 5]", "[0, 1]", "[2, 5]"],
  },

  "3-sum": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {2, -2, 0, 3, -3, 5},
        {2, -1, -1, 3, -1},
        {0},
        {0, 0, 0, 0},
        {8, -6, 5, 4}
    };
    for (auto c : cases) {
        auto ans = sol.threeSum(c);
        for (auto& t : ans) sort(t.begin(), t.end());
        sort(ans.begin(), ans.end());
        cout << matStr(ans) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {2, -2, 0, 3, -3, 5},
            {2, -1, -1, 3, -1},
            {0},
            {0, 0, 0, 0},
            {8, -6, 5, 4}
        };
        for (int[] c : cases) {
            List<List<Integer>> ans = sol.threeSum(c);
            for (List<Integer> t : ans) Collections.sort(t);
            ans.sort((a, b) -> {
                for (int i = 0; i < 3; i++) {
                    int cmp = Integer.compare(a.get(i), b.get(i));
                    if (cmp != 0) return cmp;
                }
                return 0;
            });
            System.out.println(ans.toString());
        }
    }
}`,
    expected: [
      "[[-3, -2, 5], [-3, 0, 3], [-2, 0, 2]]",
      "[[-1, -1, 2]]",
      "[]",
      "[[0, 0, 0]]",
      "[]",
    ],
  },

  "4-sum": {
    cppMain: `
int main() {
    Solution sol;
    vector<pair<vector<int>, int>> cases = {
        {{1, -2, 3, 5, 7, 9}, 7},
        {{7, -7, 1, 2, 14, 3}, 9},
        {{1, 1, 3, 4, -3}, 5},
        {{0, 0, 0, 0, 0}, 0},
        {{-5, -4, -3, -2, 1}, -14},
        {{1000000000, 1000000000, 1000000000, 1000000000}, -294967296}
    };
    for (auto& [nums, tgt] : cases) {
        auto ans = sol.fourSum(nums, tgt);
        for (auto& q : ans) sort(q.begin(), q.end());
        sort(ans.begin(), ans.end());
        cout << matStr(ans) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] arrs = {
            {1, -2, 3, 5, 7, 9},
            {7, -7, 1, 2, 14, 3},
            {1, 1, 3, 4, -3},
            {0, 0, 0, 0, 0},
            {-5, -4, -3, -2, 1},
            {1000000000, 1000000000, 1000000000, 1000000000}
        };
        int[] tgts = {7, 9, 5, 0, -14, -294967296};
        for (int i = 0; i < arrs.length; i++) {
            List<List<Integer>> ans = sol.fourSum(arrs[i], tgts[i]);
            for (List<Integer> q : ans) Collections.sort(q);
            ans.sort((a, b) -> {
                for (int k = 0; k < 4; k++) {
                    int cmp = Integer.compare(a.get(k), b.get(k));
                    if (cmp != 0) return cmp;
                }
                return 0;
            });
            System.out.println(ans.toString());
        }
    }
}`,
    expected: [
      "[[-2, 1, 3, 5]]",
      "[]",
      "[[-3, 1, 3, 4]]",
      "[[0, 0, 0, 0]]",
      "[[-5, -4, -3, -2]]",
      "[]",
    ],
  },

  "sort-an-array-of-0's-1's-and-2's": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {1, 0, 2, 1, 0},
        {0, 0, 1, 1, 1},
        {2},
        {2, 1, 0},
        {1, 1, 2, 2, 1}
    };
    for (auto c : cases) {
        sol.sortZeroOneTwo(c);
        cout << vecStr(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {1, 0, 2, 1, 0},
            {0, 0, 1, 1, 1},
            {2},
            {2, 1, 0},
            {1, 1, 2, 2, 1}
        };
        for (int[] c : cases) {
            sol.sortZeroOneTwo(c);
            System.out.println(Arrays.toString(c));
        }
    }
}`,
    expected: [
      "[0, 0, 1, 1, 2]",
      "[0, 0, 1, 1, 1]",
      "[2]",
      "[0, 1, 2]",
      "[1, 1, 1, 2, 2]",
    ],
  },

  "kadane's-algorithm": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {2, 3, 5, -2, 7, -4},
        {-2, -3, -7, -2, -10, -4},
        {-1, 2, 3, -1, 2, -6, 5},
        {-9}
    };
    for (auto c : cases) {
        cout << sol.maxSubArray(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {2, 3, 5, -2, 7, -4},
            {-2, -3, -7, -2, -10, -4},
            {-1, 2, 3, -1, 2, -6, 5},
            {-9}
        };
        for (int[] c : cases) {
            System.out.println(sol.maxSubArray(c));
        }
    }
}`,
    expected: ["15", "-2", "6", "-9"],
  },

  "next-permutation": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {1, 2, 3},
        {3, 2, 1},
        {1, 1, 5},
        {2, 3, 1, 3, 3},
        {5}
    };
    for (auto c : cases) {
        sol.nextPermutation(c);
        cout << vecStr(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {1, 2, 3},
            {3, 2, 1},
            {1, 1, 5},
            {2, 3, 1, 3, 3},
            {5}
        };
        for (int[] c : cases) {
            sol.nextPermutation(c);
            System.out.println(Arrays.toString(c));
        }
    }
}`,
    expected: [
      "[1, 3, 2]",
      "[1, 2, 3]",
      "[1, 5, 1]",
      "[2, 3, 3, 1, 3]",
      "[5]",
    ],
  },

  "majority-element-ii": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {1, 2, 1, 1, 3, 2},
        {1, 2, 1, 1, 3, 2, 2},
        {1, 2, 1, 1, 3, 2, 2, 3},
        {1, 2, 3, 4},
        {0, 0, 0},
        {0, 1},
        {INT_MIN, INT_MAX, INT_MIN, INT_MIN}
    };
    for (auto c : cases) {
        auto ans = sol.majorityElementTwo(c);
        sort(ans.begin(), ans.end());
        cout << vecStr(ans) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {1, 2, 1, 1, 3, 2},
            {1, 2, 1, 1, 3, 2, 2},
            {1, 2, 1, 1, 3, 2, 2, 3},
            {1, 2, 3, 4},
            {0, 0, 0},
            {0, 1},
            {Integer.MIN_VALUE, Integer.MAX_VALUE, Integer.MIN_VALUE, Integer.MIN_VALUE}
        };
        for (int[] c : cases) {
            List<Integer> ans = sol.majorityElementTwo(c);
            Collections.sort(ans);
            System.out.println(ans.toString());
        }
    }
}`,
    expected: [
      "[1]",
      "[1, 2]",
      "[1, 2]",
      "[]",
      "[0]",
      "[0, 1]",
      "[-2147483648]",
    ],
  },

  "find-the-repeating-and-missing-number": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {3, 5, 4, 1, 1},
        {1, 2, 3, 6, 7, 5, 7},
        {6, 5, 7, 1, 8, 6, 4, 3, 2},
        {1, 1},
        {2, 2}
    };
    // n = 2000 triggers 32-bit overflow in S2N (2.66e9 > INT_MAX) while staying fast for brute & opt
    vector<int> big(2000);
    for (int i = 0; i < 2000; ++i) big[i] = i + 1;
    big[1998] = 2000; // A = 2000, B = 1999
    cases.push_back(big);

    for (auto c : cases) {
        vector<int> orig = c;
        auto ans = sol.findMissingRepeatingNumbers(c);
        cout << vecStr(ans) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[] big = new int[2000];
        for (int i = 0; i < 2000; i++) big[i] = i + 1;
        big[1998] = 2000;
        int[][] cases = {
            {3, 5, 4, 1, 1},
            {1, 2, 3, 6, 7, 5, 7},
            {6, 5, 7, 1, 8, 6, 4, 3, 2},
            {1, 1},
            {2, 2},
            big
        };
        for (int[] c : cases) {
            int[] orig = c.clone();
            int[] ans = sol.findMissingRepeatingNumbers(c);
            if (!Arrays.equals(orig, c)) throw new RuntimeException("Input array modified!");
            System.out.println(Arrays.toString(ans));
        }
    }
}`,
    expected: ["[1, 2]", "[7, 4]", "[6, 9]", "[1, 2]", "[2, 1]", "[2000, 1999]"],
    optimizedExtraCpp: `
int main() {
    Solution sol;
    vector<int> maxN(100000);
    for (int i = 0; i < 100000; ++i) maxN[i] = i + 1;
    maxN[12344] = 98765; // A = 98765, B = 12345
    cout << vecStr(sol.findMissingRepeatingNumbers(maxN)) << "\\n";
    return 0;
}`,
    optimizedExtraJava: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[] maxN = new int[100000];
        for (int i = 0; i < 100000; i++) maxN[i] = i + 1;
        maxN[12344] = 98765;
        System.out.println(Arrays.toString(sol.findMissingRepeatingNumbers(maxN)));
    }
}`,
    optimizedExtraExpected: ["[98765, 12345]"],
  },

  "count-inversions": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {2, 3, 7, 1, 3, 5},
        {-10, -5, 6, 11, 15, 17},
        {9, 5, 4, 2},
        {5},
        {3, 3, 3},
        {5, 3, 3, 1}
    };
    for (auto c : cases) {
        cout << sol.numberOfInversions(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {2, 3, 7, 1, 3, 5},
            {-10, -5, 6, 11, 15, 17},
            {9, 5, 4, 2},
            {5},
            {3, 3, 3},
            {5, 3, 3, 1}
        };
        for (int[] c : cases) {
            System.out.println(sol.numberOfInversions(c));
        }
    }
}`,
    expected: ["5", "0", "6", "0", "0", "5"],
    optimizedExtraCpp: `
int main() {
    Solution sol;
    vector<int> big(100000);
    for (int i = 0; i < 100000; ++i) big[i] = 100000 - i;
    // 100000 * 99999 / 2 = 4999950000 > INT_MAX
    cout << sol.numberOfInversions(big) << "\\n";
    return 0;
}`,
    optimizedExtraJava: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[] big = new int[100000];
        for (int i = 0; i < 100000; i++) big[i] = 100000 - i;
        System.out.println(sol.numberOfInversions(big));
    }
}`,
    optimizedExtraExpected: ["4999950000"],
  },

  "reverse-pairs": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {6, 4, 1, 2, 7},
        {5, 4, 4, 3, 3},
        {6, 4, 4, 2, 2},
        {-5, -5},
        {2147483647, 2147483647, 2147483647, 2147483647},
        {2147483647, INT_MIN, 2147483647},
        {1}
    };
    for (auto c : cases) {
        cout << sol.reversePairs(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {6, 4, 1, 2, 7},
            {5, 4, 4, 3, 3},
            {6, 4, 4, 2, 2},
            {-5, -5},
            {2147483647, 2147483647, 2147483647, 2147483647},
            {2147483647, Integer.MIN_VALUE, 2147483647},
            {1}
        };
        for (int[] c : cases) {
            System.out.println(sol.reversePairs(c));
        }
    }
}`,
    expected: ["3", "0", "2", "1", "0", "1", "0"],
  },

  "maximum-product-subarray-in-an-array": {
    cppMain: `
int main() {
    Solution sol;
    vector<vector<int>> cases = {
        {4, 5, 3, 7, 1, 2},
        {-5, 0, -2},
        {1, -2, 3, 4, -4, -3},
        {-3},
        {-2, -3, -4},
        {0, 2, 0, -1, -2, -3}
    };
    for (auto c : cases) {
        cout << sol.maxProduct(c) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] cases = {
            {4, 5, 3, 7, 1, 2},
            {-5, 0, -2},
            {1, -2, 3, 4, -4, -3},
            {-3},
            {-2, -3, -4},
            {0, 2, 0, -1, -2, -3}
        };
        for (int[] c : cases) {
            System.out.println(sol.maxProduct(c));
        }
    }
}`,
    expected: ["840", "0", "144", "-3", "12", "6"],
  },

  "merge-two-sorted-arrays-without-extra-space": {
    cppMain: `
int main() {
    Solution sol;
    struct Case { vector<int> n1; int m; vector<int> n2; int n; };
    vector<Case> cases = {
        {{-5, -2, 4, 5, 0, 0, 0}, 4, {-3, 1, 8}, 3},
        {{0, 2, 7, 8, 0, 0, 0}, 4, {-7, -3, -1}, 3},
        {{1, 3, 5, 0, 0, 0, 0}, 3, {2, 4, 6, 7}, 4},
        {{0, 0}, 0, {-1, 5}, 2},
        {{4, 7}, 2, {}, 0}
    };
    for (auto c : cases) {
        sol.merge(c.n1, c.m, c.n2, c.n);
        cout << vecStr(c.n1) << "\\n";
    }
    return 0;
}`,
    javaMain: `
public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[][] n1s = {
            {-5, -2, 4, 5, 0, 0, 0},
            {0, 2, 7, 8, 0, 0, 0},
            {1, 3, 5, 0, 0, 0, 0},
            {0, 0},
            {4, 7}
        };
        int[] ms = {4, 4, 3, 0, 2};
        int[][] n2s = {
            {-3, 1, 8},
            {-7, -3, -1},
            {2, 4, 6, 7},
            {-1, 5},
            {}
        };
        int[] ns = {3, 3, 4, 2, 0};
        for (int i = 0; i < n1s.length; i++) {
            sol.merge(n1s[i], ms[i], n2s[i], ns[i]);
            System.out.println(Arrays.toString(n1s[i]));
        }
    }
}`,
    expected: [
      "[-5, -3, -2, 1, 4, 5, 8]",
      "[-7, -3, -1, 0, 2, 7, 8]",
      "[1, 2, 3, 4, 5, 6, 7]",
      "[-1, 5]",
      "[4, 7]",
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

static string vecStr(const vector<int>& v) {
    ostringstream os;
    os << "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i) os << ", ";
        os << v[i];
    }
    os << "]";
    return os.str();
}

static string matStr(const vector<vector<int>>& m) {
    ostringstream os;
    os << "[";
    for (size_t i = 0; i < m.size(); ++i) {
        if (i) os << ", ";
        os << vecStr(m[i]);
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
  execFileSync("g++", ["-std=c++17", "-O2", srcFile, "-o", binFile], { stdio: "pipe" });
  const out = execFileSync(binFile, [], { stdio: "pipe", encoding: "utf8" })
    .trimEnd()
    .split(/\r?\n/);
  if (JSON.stringify(out) !== JSON.stringify(expectedLines)) {
    throw new Error(`${label} C++ mismatch:\nExpected: ${JSON.stringify(expectedLines)}\nActual:   ${JSON.stringify(out)}`);
  }
}

function runJava(workDir, label, code, javaMain, expectedLines) {
  const jDir = path.join(workDir, label);
  fs.mkdirSync(jDir, { recursive: true });
  const javaFile = path.join(jDir, "Main.java");
  const fullSrc = `${code}\n\n${javaMain}\n`;
  fs.writeFileSync(javaFile, fullSrc, "utf8");
  execFileSync("javac", [javaFile], { stdio: "pipe" });
  const out = execFileSync("java", ["-cp", jDir, "Main"], { stdio: "pipe", encoding: "utf8" })
    .trimEnd()
    .split(/\r?\n/);
  if (JSON.stringify(out) !== JSON.stringify(expectedLines)) {
    throw new Error(`${label} Java mismatch:\nExpected: ${JSON.stringify(expectedLines)}\nActual:   ${JSON.stringify(out)}`);
  }
}

function main() {
  if (DSA_BATCH_05.length !== 19) {
    throw new Error(`Expected 19 problems in DSA_BATCH_05, got ${DSA_BATCH_05.length}`);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-verify-05-"));
  let passedImpls = 0;
  let passedProblems = 0;

  try {
    for (const problem of DSA_BATCH_05) {
      const h = HARNESSES[problem.id];
      if (!h) {
        throw new Error(`Missing test harness for problem '${problem.id}' (#${problem.sequenceNumber})`);
      }

      const tag = `p${problem.sequenceNumber}_${problem.id.replace(/[^a-z0-9]/gi, "_")}`;

      runCpp(tmpDir, `${tag}_brute_cpp`, problem.bruteForce.code.cpp, h.cppMain, h.expected);
      passedImpls++;
      runCpp(tmpDir, `${tag}_opt_cpp`, problem.optimized.code.cpp, h.cppMain, h.expected);
      passedImpls++;
      runJava(tmpDir, `${tag}_brute_java`, problem.bruteForce.code.java, h.javaMain, h.expected);
      passedImpls++;
      runJava(tmpDir, `${tag}_opt_java`, problem.optimized.code.java, h.javaMain, h.expected);
      passedImpls++;

      if (h.optimizedExtraCpp && h.optimizedExtraExpected) {
        runCpp(tmpDir, `${tag}_opt_extra_cpp`, problem.optimized.code.cpp, h.optimizedExtraCpp, h.optimizedExtraExpected);
      }
      if (h.optimizedExtraJava && h.optimizedExtraExpected) {
        runJava(tmpDir, `${tag}_opt_extra_java`, problem.optimized.code.java, h.optimizedExtraJava, h.optimizedExtraExpected);
      }

      passedProblems++;
      console.log(`PASS #${problem.sequenceNumber} ${problem.id} (4/4 implementations, ${h.expected.length} core cases${h.optimizedExtraExpected ? ` + ${h.optimizedExtraExpected.length} 100k stress` : ""})`);
    }
    console.log(`\nALL VERIFIED: ${passedProblems}/19 problems (${passedImpls}/76 C++/Java implementations compiled & passed identically).`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
