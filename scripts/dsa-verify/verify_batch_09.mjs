import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_09 } from "../../src/data/dsa/batches/batch-09";

const byId = new Map(DSA_BATCH_09.map((p) => [p.id, p]));

const cpp1D = (arr) => `{${arr.join(", ")}}`;
const cpp2D = (mat) => `{${mat.map((r) => cpp1D(r)).join(", ")}}`;
const java1D = (arr) => `new int[]{${arr.join(", ")}}`;
const java2D = (mat) => `new int[][]{${mat.map((r) => java1D(r)).join(", ")}}`;
const cppChar2D = (rows) =>
  `{${rows.map((r) => `{${r.split("").map((ch) => `'${ch}'`).join(", ")}}`).join(", ")}}`;
const javaChar2D = (rows) =>
  `new char[][]{${rows.map((r) => `{${r.split("").map((ch) => `'${ch}'`).join(", ")}}`).join(", ")}}`;

const CPP_SLL_DATA = `
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};

static ListNode* buildSLL(const vector<int>& vals) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    for (int v : vals) {
        tail->next = new ListNode(v);
        tail = tail->next;
    }
    return dummy.next;
}

static void printSLL(ListNode* head) {
    cout << "[";
    bool first = true;
    for (ListNode* c = head; c != nullptr; c = c->next) {
        if (!first) cout << ",";
        cout << c->data;
        first = false;
    }
    cout << "]";
}

static void freeSLL(ListNode* head) {
    while (head != nullptr) {
        ListNode* nxt = head->next;
        delete head;
        head = nxt;
    }
}
`;

const JAVA_SLL_DATA = `
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }

    static ListNode build(int[] vals) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }

    static String serialize(ListNode head) {
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (ListNode c = head; c != null; c = c.next) {
            if (!first) sb.append(",");
            sb.append(c.data);
            first = false;
        }
        sb.append("]");
        return sb.toString();
    }
}
`;

const CPP_SLL_VAL = `
class ListNode {
public:
    int val;
    ListNode* next;
    ListNode(int value) : val(value), next(nullptr) {}
    ~ListNode() { delete next; }
};

static ListNode* buildSLLVal(const vector<int>& vals) {
    if (vals.empty()) return nullptr;
    ListNode* head = new ListNode(vals[0]);
    ListNode* tail = head;
    for (size_t i = 1; i < vals.size(); ++i) {
        tail->next = new ListNode(vals[i]);
        tail = tail->next;
    }
    return head;
}
`;

const JAVA_SLL_VAL = `
class ListNode {
    int val;
    ListNode next;
    ListNode(int value) { this.val = value; this.next = null; }

    static ListNode build(int[] vals) {
        if (vals.length == 0) return null;
        ListNode head = new ListNode(vals[0]);
        ListNode tail = head;
        for (int i = 1; i < vals.length; i++) {
            tail.next = new ListNode(vals[i]);
            tail = tail.next;
        }
        return head;
    }
}
`;

const CPP_DLL_DATA = `
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};

static string serializeAndCheckDLL(ListNode* head) {
    if (head == nullptr) return "[]|[]";
    if (head->prev != nullptr) return "BAD_HEAD_PREV";
    vector<int> fwd, bwd;
    ListNode* tail = nullptr;
    for (ListNode* c = head; c != nullptr; c = c->next) {
        fwd.push_back(c->data);
        if (c->next != nullptr && c->next->prev != c) return "BAD_LINK";
        if (c->next == nullptr) tail = c;
    }
    for (ListNode* c = tail; c != nullptr; c = c->prev) {
        bwd.push_back(c->data);
    }
    string s = "[";
    for (size_t i = 0; i < fwd.size(); ++i) { if (i) s += ","; s += to_string(fwd[i]); }
    s += "]|[";
    for (size_t i = 0; i < bwd.size(); ++i) { if (i) s += ","; s += to_string(bwd[i]); }
    s += "]";
    return s;
}

static void freeDLL(ListNode* head) {
    while (head != nullptr) {
        ListNode* nxt = head->next;
        delete head;
        head = nxt;
    }
}
`;

const JAVA_DLL_DATA = `
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() {}
    public ListNode(int data) { this.data = data; }
    public ListNode(int data, ListNode prev, ListNode next) {
        this.data = data; this.prev = prev; this.next = next;
    }

    static String serializeAndCheck(ListNode head) {
        if (head == null) return "[]|[]";
        if (head.prev != null) return "BAD_HEAD_PREV";
        List<Integer> fwd = new ArrayList<>();
        List<Integer> bwd = new ArrayList<>();
        ListNode tail = null;
        for (ListNode c = head; c != null; c = c.next) {
            fwd.add(c.data);
            if (c.next != null && c.next.prev != c) return "BAD_LINK";
            if (c.next == null) tail = c;
        }
        for (ListNode c = tail; c != null; c = c.prev) {
            bwd.add(c.data);
        }
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < fwd.size(); i++) { if (i > 0) sb.append(","); sb.append(fwd.get(i)); }
        sb.append("]|[");
        for (int i = 0; i < bwd.size(); i++) { if (i > 0) sb.append(","); sb.append(bwd.get(i)); }
        sb.append("]");
        return sb.toString();
    }
}
`;

function ensureCppHeaders(code) {
  const headers = [
    "#include <algorithm>",
    "#include <array>",
    "#include <climits>",
    "#include <iostream>",
    "#include <string>",
    "#include <utility>",
    "#include <vector>",
  ];
  const lines = code.split(/\r?\n/);
  const existing = new Set(lines.filter((l) => l.startsWith("#include")).map((l) => l.trim()));
  const missing = headers.filter((h) => !existing.has(h));
  return `${missing.join("\n")}\nusing namespace std;\n${code}`;
}

function compileAndRunCpp(workDir, tag, solutionCode, mainBody, extraPrefix = "") {
  const filePath = path.join(workDir, `${tag}.cpp`);
  const binPath = path.join(workDir, `${tag}.out`);
  const cleanSol = solutionCode
    .replace(/#include\s+<[^>]+>\s*/g, "")
    .replace(/using\s+namespace\s+std;\s*/g, "");
  const src = `${ensureCppHeaders("")}\n${extraPrefix}\n${cleanSol}\n\nint main() {\n${mainBody}\n    return 0;\n}\n`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("g++", ["-std=c++17", "-O2", "-Wall", "-Wextra", filePath, "-o", binPath], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  return execFileSync(binPath, [], { encoding: "utf8", timeout: 15000 });
}

function compileAndRunJava(workDir, tag, solutionCode, mainBody, extraPrefix = "") {
  const dir = path.join(workDir, `java_${tag}`);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, "Main.java");
  const normalized = solutionCode.replace(/^import\s+java\.util\.\*;\s*/m, "");
  const src = `import java.util.*;\n\n${extraPrefix}\n${normalized}\n\npublic class Main {\n    public static void main(String[] args) {\n${mainBody}\n    }\n}\n`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("javac", [filePath], { stdio: ["ignore", "pipe", "pipe"] });
  return execFileSync("java", ["-cp", dir, "Main"], { encoding: "utf8", timeout: 15000 });
}

const parseLines = (stdout) =>
  stdout
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.length > 0);

const parseJsonLines = (stdout) => parseLines(stdout).map((l) => JSON.parse(l));
const parseBoolLines = (stdout) => parseLines(stdout).map((l) => l.trim() === "true" || l.trim() === "1");
const parseIntLines = (stdout) => parseLines(stdout).map((l) => Number.parseInt(l.trim(), 10));

const sortedStrings = (arr) => [...arr].sort();
const sorted2DStrings = (arr) => [...arr].map((sub) => JSON.stringify(sub)).sort();

const CPP_JSON_HELPERS = `
static string escJson(const string& s) {
    string r = "\\"";
    for (char c : s) {
        if (c == '\\\\' || c == '"') r.push_back('\\\\');
        r.push_back(c);
    }
    r.push_back('"');
    return r;
}
static void printStrVec(const vector<string>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) cout << ","; cout << escJson(v[i]); }
    cout << "]\\n";
}
static void printStr2D(const vector<vector<string>>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i) cout << ",";
        cout << "[";
        for (size_t j = 0; j < v[i].size(); ++j) { if (j) cout << ","; cout << escJson(v[i][j]); }
        cout << "]";
    }
    cout << "]\\n";
}
`;

const JAVA_JSON_HELPERS = `
    static String escJson(String s) {
        return "\\"" + s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\"";
    }
    static void printStrList(List<String> v) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < v.size(); i++) { if (i > 0) sb.append(","); sb.append(escJson(v.get(i))); }
        sb.append("]");
        System.out.println(sb.toString());
    }
    static void printStr2D(List<List<String>> v) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < v.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append("[");
            for (int j = 0; j < v.get(i).size(); j++) {
                if (j > 0) sb.append(",");
                sb.append(escJson(v.get(i).get(j)));
            }
            sb.append("]");
        }
        sb.append("]");
        System.out.println(sb.toString());
    }
`;

const SPECS = [
  // #157
  {
    id: "letter-combinations-of-a-phone-number",
    cases: [
      { label: "Sample 1", digits: "34", expected: ["dg", "dh", "di", "eg", "eh", "ei", "fg", "fh", "fi"] },
      { label: "Sample 2", digits: "3", expected: ["d", "e", "f"] },
      { label: "Sample 3", digits: "8", expected: ["t", "u", "v"] },
      { label: "Edge empty", digits: "", expected: [] },
      { label: "Edge 4-letter keys 79", digits: "79", expected: ["pw","px","py","pz","qw","qx","qy","qz","rw","rx","ry","rz","sw","sx","sy","sz"] },
    ],
    cppPrefix: CPP_JSON_HELPERS,
    javaMainPrefix: JAVA_JSON_HELPERS,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c) => `    printStrVec(sol.letterCombinations("${c.digits}"));`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c) => `        printStrList(sol.letterCombinations("${c.digits}"));`).join("\n"),
    parse: parseJsonLines,
    canonicalize: sortedStrings,
    check: (c, actual) => JSON.stringify(sortedStrings(actual)) === JSON.stringify(sortedStrings(c.expected)),
  },
  // #158
  {
    id: "palindrome-partitioning",
    cases: [
      {
        label: "Sample 1",
        s: "aabaa",
        expected: [
          ["a", "a", "b", "a", "a"],
          ["a", "a", "b", "aa"],
          ["a", "aba", "a"],
          ["aa", "b", "a", "a"],
          ["aa", "b", "aa"],
          ["aabaa"],
        ],
      },
      { label: "Sample 2", s: "baa", expected: [["b", "a", "a"], ["b", "aa"]] },
      { label: "Sample 3", s: "ab", expected: [["a", "b"]] },
      { label: "Edge single", s: "z", expected: [["z"]] },
      { label: "Edge all equal aaa", s: "aaa", expected: [["a", "a", "a"], ["a", "aa"], ["aa", "a"], ["aaa"]] },
    ],
    cppPrefix: CPP_JSON_HELPERS,
    javaMainPrefix: JAVA_JSON_HELPERS,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c) => `    printStr2D(sol.partition("${c.s}"));`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c) => `        printStr2D(sol.partition("${c.s}"));`).join("\n"),
    parse: parseJsonLines,
    canonicalize: sorted2DStrings,
    check: (c, actual) => JSON.stringify(sorted2DStrings(actual)) === JSON.stringify(sorted2DStrings(c.expected)),
  },
  // #159
  {
    id: "word-search",
    cases: [
      { label: "Sample 1", board: ["ABCE", "SFCS", "ADEE"], word: "ABCCED", expected: true },
      { label: "Sample 2", board: ["ABCE", "SFCS", "ADEE"], word: "SEE", expected: true },
      { label: "Sample 3", board: ["ABCE", "SFCS", "ADEE"], word: "ABCB", expected: false },
      { label: "Edge 1x1 hit", board: ["Z"], word: "Z", expected: true },
      { label: "Edge 1x1 miss", board: ["Z"], word: "A", expected: false },
      { label: "Edge word longer than grid", board: ["AB", "CD"], word: "ABCDE", expected: false },
      { label: "Edge all A + rare B", board: ["AAAA", "AAAA", "AAAB"], word: "AAAAAAAAB", expected: true },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map((c, i) => {
          return (
            `    {\n` +
            `        vector<vector<char>> b${i} = ${cppChar2D(c.board)};\n` +
            `        auto orig${i} = b${i};\n` +
            `        bool ok = sol.exist(b${i}, "${c.word}");\n` +
            `        if (b${i} != orig${i}) { cout << "MUTATED\\n"; }\n` +
            `        else cout << (ok ? "true" : "false") << "\\n";\n` +
            `    }`
          );
        })
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map((c, i) => {
          return (
            `        {\n` +
            `            char[][] b${i} = ${javaChar2D(c.board)};\n` +
            `            char[][] orig${i} = ${javaChar2D(c.board)};\n` +
            `            boolean ok = sol.exist(b${i}, "${c.word}");\n` +
            `            boolean same = Arrays.deepEquals(b${i}, orig${i});\n` +
            `            System.out.println(same ? String.valueOf(ok) : "MUTATED");\n` +
            `        }`
          );
        })
        .join("\n"),
    parse: parseLines,
    check: (c, actual) => actual === String(c.expected),
  },
  // #160
  {
    id: "n-queen",
    cases: [
      {
        label: "Sample 1 (n=4)",
        n: 4,
        expectedCount: 2,
        expected: [
          [".Q..", "...Q", "Q...", "..Q."],
          ["..Q.", "Q...", "...Q", ".Q.."],
        ],
      },
      { label: "Sample 2 (n=2)", n: 2, expectedCount: 0, expected: [] },
      { label: "Sample 3 (n=1)", n: 1, expectedCount: 1, expected: [["Q"]] },
      { label: "Edge n=3", n: 3, expectedCount: 0, expected: [] },
      { label: "Edge n=5 (10 solutions)", n: 5, expectedCount: 10 },
      { label: "Edge n=8 (92 solutions)", n: 8, expectedCount: 92 },
    ],
    cppPrefix: CPP_JSON_HELPERS,
    javaMainPrefix: JAVA_JSON_HELPERS,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c) => `    printStr2D(sol.solveNQueens(${c.n}));`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c) => `        printStr2D(sol.solveNQueens(${c.n}));`).join("\n"),
    parse: parseJsonLines,
    canonicalize: sorted2DStrings,
    check: (c, actual) => {
      if (actual.length !== c.expectedCount) return false;
      for (const board of actual) {
        if (board.length !== c.n) return false;
        const cols = new Set(), d1 = new Set(), d2 = new Set();
        for (let r = 0; r < c.n; r++) {
          let rowQ = 0;
          for (let col = 0; col < c.n; col++) {
            if (board[r][col] === "Q") {
              rowQ++;
              if (cols.has(col) || d1.has(r - col) || d2.has(r + col)) return false;
              cols.add(col); d1.add(r - col); d2.add(r + col);
            }
          }
          if (rowQ !== 1) return false;
        }
      }
      if (c.expected) {
        return JSON.stringify(sorted2DStrings(actual)) === JSON.stringify(sorted2DStrings(c.expected));
      }
      return true;
    },
  },
  // #161
  {
    id: "rat-in-a-maze",
    cases: [
      {
        label: "Sample 1",
        grid: [[1,0,0,0],[1,1,0,1],[1,1,0,0],[0,1,1,1]],
        expected: ["DDRDRR", "DRDDRR"],
      },
      {
        label: "Sample 2",
        grid: [[1,0],[1,0]],
        expected: [],
      },
      {
        label: "Sample 3",
        grid: [[1,0,0],[1,1,0],[0,1,1]],
        expected: ["DRDR"],
      },
      {
        label: "Edge blocked start",
        grid: [[0,1],[1,1]],
        expected: [],
      },
      {
        label: "Edge open 2x2",
        grid: [[1,1],[1,1]],
        expected: ["DR", "RD"],
      },
    ],
    cppPrefix: CPP_JSON_HELPERS,
    javaMainPrefix: JAVA_JSON_HELPERS,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<vector<int>> g${i} = ${cpp2D(c.grid)}; auto orig${i} = g${i}; auto res = sol.findPath(g${i}); if (g${i} != orig${i}) cout << "[\\"MUTATED\\"]\\n"; else printStrVec(res); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { int[][] g${i} = ${java2D(c.grid)}; int[][] orig${i} = ${java2D(c.grid)}; List<String> res = sol.findPath(g${i}); if (!Arrays.deepEquals(g${i}, orig${i})) System.out.println("[\\"MUTATED\\"]"); else printStrList(res); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
  // #162
  {
    id: "m-coloring-problem",
    cases: [
      { label: "Sample 1", n: 4, m: 3, edges: [[0,1],[1,2],[2,3],[3,0],[0,2]], expected: true },
      { label: "Sample 2", n: 3, m: 2, edges: [[0,1],[1,2],[0,2]], expected: false },
      { label: "Sample 3", n: 5, m: 3, edges: [[0,1],[1,2],[0,2],[2,3],[2,4],[3,4]], expected: true },
      { label: "Edge K4 with 3 colors", n: 4, m: 3, edges: [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]], expected: false },
      { label: "Edge K4 with 4 colors", n: 4, m: 4, edges: [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]], expected: true },
      { label: "Edge no edges", n: 5, m: 1, edges: [], expected: true },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map((c, i) => `    { vector<vector<int>> e${i} = ${cpp2D(c.edges)}; cout << (sol.graphColoring(e${i}, ${c.m}, ${c.n}) ? 1 : 0) << "\\n"; }`)
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map((c, i) => `        { int[][] e${i} = ${java2D(c.edges)}; System.out.println(sol.graphColoring(e${i}, ${c.m}, ${c.n})); }`)
        .join("\n"),
    parse: parseBoolLines,
    check: (c, actual) => actual === c.expected,
  },
  // #163
  {
    id: "sudoko-solver",
    cases: [
      {
        label: "Sample 1",
        board: [
          "53..7....",
          "6..195...",
          ".98....6.",
          "8...6...3",
          "4..8.3..1",
          "7...2...6",
          ".6....28.",
          "...419..5",
          "....8..79",
        ],
        expected: [
          "534678912",
          "672195348",
          "198342567",
          "859761423",
          "426853791",
          "713924856",
          "961537284",
          "287419635",
          "345286179",
        ],
      },
      {
        label: "Sample 2",
        board: [
          "......7..",
          "7.5...9..",
          "...975431",
          "9...41..7",
          ".5.8.764.",
          ".7..2....",
          ".4.....69",
          "16.43....",
          "....623.4",
        ],
        expected: [
          "419386752",
          "735214986",
          "826975431",
          "983641527",
          "251897643",
          "674523198",
          "347158269",
          "162439875",
          "598762314",
        ],
      },
      {
        label: "Edge 17-clue sparse puzzle",
        board: [
          ".......1.",
          "4........",
          ".2.......",
          "....5.4.7",
          "..8...3..",
          "..1.9....",
          "3..4..2..",
          ".5.1.....",
          "...8.6...",
        ],
        expected: [
          "693784512",
          "487512936",
          "125963874",
          "932651487",
          "568247391",
          "741398625",
          "319475268",
          "856129743",
          "274836159",
        ],
      },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<vector<char>> b${i} = ${cppChar2D(c.board)}; sol.solveSudoku(b${i}); cout << "["; for(int r=0;r<9;r++){ if(r)cout<<","; cout<<"\\""; for(int col=0;col<9;col++)cout<<b${i}[r][col]; cout<<"\\""; } cout<<"]\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { char[][] b${i} = ${javaChar2D(c.board)}; sol.solveSudoku(b${i}); StringBuilder sb = new StringBuilder("["); for(int r=0;r<9;r++){ if(r>0)sb.append(","); sb.append("\\""); sb.append(new String(b${i}[r])); sb.append("\\""); } sb.append("]"); System.out.println(sb.toString()); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => {
      if (!Array.isArray(actual) || actual.length !== 9) return false;
      for (let r = 0; r < 9; r++) {
        for (let col = 0; col < 9; col++) {
          if (c.board[r][col] !== "." && actual[r][col] !== c.board[r][col]) return false;
        }
      }
      const target = "123456789";
      for (let i = 0; i < 9; i++) {
        if ([...actual[i]].sort().join("") !== target) return false;
        const colStr = actual.map((row) => row[i]).sort().join("");
        if (colStr !== target) return false;
        const br = 3 * Math.floor(i / 3), bc = 3 * (i % 3);
        const box = [];
        for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) box.push(actual[br + r][bc + col]);
        if (box.sort().join("") !== target) return false;
      }
      if (c.expected) return JSON.stringify(actual) === JSON.stringify(c.expected);
      return true;
    },
  },
  // #164
  {
    id: "expression-add-operators",
    cases: [
      { label: "Sample 1", s: "123", target: 6, expected: ["1+2+3", "1*2*3"] },
      { label: "Sample 2", s: "0232", target: 8, expected: ["0+2*3+2", "0+2+3*2"] },
      { label: "Sample 3", s: "02", target: 0, expected: ["0*2"] },
      { label: "Edge leading zero blocked", s: "02", target: 2, expected: ["0+2"] },
      { label: "Edge 105->5", s: "105", target: 5, expected: ["1*0+5", "10-5"] },
      { label: "Edge 00->0", s: "00", target: 0, expected: ["0+0", "0-0", "0*0"] },
      { label: "Edge 64-bit operand overflow", s: "2147483648", target: -2147483648, expected: [] },
      { label: "Edge exact INT_MAX", s: "2147483647", target: 2147483647, expected: ["2147483647"] },
      { label: "Edge impossible 10 digits", s: "3456237490", target: 9191, expected: [] },
    ],
    cppPrefix: CPP_JSON_HELPERS,
    javaMainPrefix: JAVA_JSON_HELPERS,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c) => `    printStrVec(sol.addOperators("${c.s}", ${c.target}));`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c) => `        printStrList(sol.addOperators("${c.s}", ${c.target}));`).join("\n"),
    parse: parseJsonLines,
    canonicalize: sortedStrings,
    check: (c, actual) => JSON.stringify(sortedStrings(actual)) === JSON.stringify(sortedStrings(c.expected)),
  },
  // #165
  {
    id: "traversal-in-linked-list",
    cases: [
      { label: "Sample 1", arr: [5, 4, 3, 1, 0], expected: [5, 4, 3, 1, 0] },
      { label: "Sample 2", arr: [1], expected: [1] },
      { label: "Sample 3", arr: [0, 2, 5], expected: [0, 2, 5] },
      { label: "Edge empty", arr: [], expected: [] },
      { label: "Edge length 500", arr: Array.from({ length: 500 }, (_, i) => i), expected: Array.from({ length: 500 }, (_, i) => i) },
    ],
    cppPrefix: CPP_SLL_DATA,
    javaPrefix: JAVA_SLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLL(a${i}); auto res = sol.LLTraversal(h); cout << "["; for(size_t j=0;j<res.size();j++){ if(j)cout<<","; cout<<res[j]; } cout<<"]\\n"; freeSLL(h); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); List<Integer> res = sol.LLTraversal(h); StringBuilder sb = new StringBuilder("["); for(int j=0;j<res.size();j++){ if(j>0)sb.append(","); sb.append(res.get(j)); } sb.append("]"); System.out.println(sb.toString()); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
  // #166
  {
    id: "deletion-of-the-head-of-ll",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3], expected: [2, 3] },
      { label: "Sample 2", arr: [1], expected: [] },
      { label: "Sample 3", arr: [7, 8], expected: [8] },
      { label: "Edge empty", arr: [], expected: [] },
    ],
    cppPrefix: CPP_SLL_DATA,
    javaPrefix: JAVA_SLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLL(a${i}); ListNode* r = sol.deleteHead(h); if (r != h) cout << "REF_MISMATCH\\n"; else { printSLL(r); cout << "\\n"; } freeSLL(r); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); System.out.println(ListNode.serialize(sol.deleteHead(h))); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
  // #167
  {
    id: "deletion-of-the-tail-of-ll",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3], expected: [1, 2] },
      { label: "Sample 2", arr: [1], expected: [] },
      { label: "Sample 3", arr: [7, 8], expected: [7] },
      { label: "Edge empty", arr: [], expected: [] },
    ],
    cppPrefix: CPP_SLL_DATA,
    javaPrefix: JAVA_SLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLL(a${i}); ListNode* r = sol.deleteTail(h); if (r != h) cout << "REF_MISMATCH\\n"; else { printSLL(r); cout << "\\n"; } freeSLL(r); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); System.out.println(ListNode.serialize(sol.deleteTail(h))); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
  // #168
  {
    id: "deletion-of-the-kth-element-of-ll",
    cases: [
      { label: "Sample 1", arr: [3, 4, 5], k: 2, expected: [3, 5] },
      { label: "Sample 2", arr: [1, 2, 3], k: 1, expected: [2, 3] },
      { label: "Sample 3", arr: [7, 7, 7], k: 3, expected: [7, 7] },
      { label: "Edge single node k=1", arr: [9], k: 1, expected: [] },
      { label: "Edge k > n", arr: [1, 2], k: 5, expected: [1, 2] },
    ],
    cppPrefix: CPP_SLL_DATA,
    javaPrefix: JAVA_SLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLL(a${i}); ListNode* r = sol.deleteKthNode(h, ${c.k}); if (r != h) cout << "REF_MISMATCH\\n"; else { printSLL(r); cout << "\\n"; } freeSLL(r); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); System.out.println(ListNode.serialize(sol.deleteKthNode(h, ${c.k}))); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
  // #169
  {
    id: "delete-the-element-with-value-x",
    cases: [
      { label: "Sample 1", arr: [3, 4, 5], x: 5, expected: [3, 4] },
      { label: "Sample 2", arr: [3, 4, 5], x: 7, expected: [3, 4, 5] },
      { label: "Sample 3", arr: [3, 4, 5], x: 3, expected: [4, 5] },
      { label: "Edge single match", arr: [9], x: 9, expected: [] },
      { label: "Edge middle", arr: [1, 2, 3, 4], x: 2, expected: [1, 3, 4] },
      { label: "Edge empty", arr: [], x: 1, expected: [] },
    ],
    cppPrefix: CPP_SLL_DATA,
    javaPrefix: JAVA_SLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLL(a${i}); ListNode* r = sol.deleteNodeWithValueX(h, ${c.x}); if (r != h) cout << "REF_MISMATCH\\n"; else { printSLL(r); cout << "\\n"; } freeSLL(r); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); System.out.println(ListNode.serialize(sol.deleteNodeWithValueX(h, ${c.x}))); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
  // #170
  {
    id: "insertion-at-the-head-of-ll",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3], x: 7, expected: [7, 1, 2, 3] },
      { label: "Sample 2", arr: [], x: 7, expected: [7] },
      { label: "Sample 3", arr: [1, 3], x: 4, expected: [4, 1, 3] },
      { label: "Edge zero value", arr: [5], x: 0, expected: [0, 5] },
    ],
    cppPrefix: CPP_SLL_DATA,
    javaPrefix: JAVA_SLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLL(a${i}); ListNode* r = sol.insertAtHead(h, ${c.x}); if (r != h) cout << "REF_MISMATCH\\n"; else { printSLL(r); cout << "\\n"; } freeSLL(r); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); System.out.println(ListNode.serialize(sol.insertAtHead(h, ${c.x}))); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
  // #171
  {
    id: "insertion-at-the-tail-of-ll",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3], x: 7, expected: [1, 2, 3, 7] },
      { label: "Sample 2", arr: [], x: 0, expected: [0] },
      { label: "Sample 3", arr: [5, 6], x: 8, expected: [5, 6, 8] },
      { label: "Edge single", arr: [1], x: 2, expected: [1, 2] },
    ],
    cppPrefix: CPP_SLL_DATA,
    javaPrefix: JAVA_SLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLL(a${i}); ListNode* r = sol.insertAtTail(h, ${c.x}); if (r != h) cout << "REF_MISMATCH\\n"; else { printSLL(r); cout << "\\n"; } freeSLL(r); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); System.out.println(ListNode.serialize(sol.insertAtTail(h, ${c.x}))); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
  // #172
  {
    id: "insertion-at-the-kth-position-of-ll",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3], x: 5, k: 2, expected: [1, 5, 2, 3] },
      { label: "Sample 2", arr: [], x: 7, k: 1, expected: [7] },
      { label: "Sample 3 (k = n + 1)", arr: [1, 2], x: 15, k: 3, expected: [1, 2, 15] },
      { label: "Edge k = 1 non-empty", arr: [1, 2, 3], x: 9, k: 1, expected: [9, 1, 2, 3] },
    ],
    cppPrefix: CPP_SLL_DATA,
    javaPrefix: JAVA_SLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLL(a${i}); ListNode* r = sol.insertAtKthPosition(h, ${c.x}, ${c.k}); if (r != h) cout << "REF_MISMATCH\\n"; else { printSLL(r); cout << "\\n"; } freeSLL(r); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); System.out.println(ListNode.serialize(sol.insertAtKthPosition(h, ${c.x}, ${c.k}))); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
  // #173
  {
    id: "insertion-before-the-value-x-in-ll",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3], x: 2, val: 5, expected: [1, 5, 2, 3] },
      { label: "Sample 2", arr: [1, 2, 3], x: 7, val: 5, expected: [1, 2, 3] },
      { label: "Sample 3", arr: [1], x: 1, val: 10, expected: [10, 1] },
      { label: "Edge before tail", arr: [1, 2, 3], x: 3, val: 9, expected: [1, 2, 9, 3] },
      { label: "Edge empty", arr: [], x: 1, val: 5, expected: [] },
    ],
    cppPrefix: CPP_SLL_DATA,
    javaPrefix: JAVA_SLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLL(a${i}); ListNode* r = sol.insertBeforeX(h, ${c.x}, ${c.val}); if (r != h) cout << "REF_MISMATCH\\n"; else { printSLL(r); cout << "\\n"; } freeSLL(r); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); System.out.println(ListNode.serialize(sol.insertBeforeX(h, ${c.x}, ${c.val}))); }`
        )
        .join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },
  // #174
  {
    id: "find-the-length-of-the-linked-list",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3, 4, 5], expected: 5 },
      { label: "Sample 2", arr: [8, 6], expected: 2 },
      { label: "Sample 3", arr: [1], expected: 1 },
      { label: "Edge empty", arr: [], expected: 0 },
      { label: "Edge 500 nodes", arr: Array.from({ length: 500 }, (_, i) => i), expected: 500 },
    ],
    cppPrefix: CPP_SLL_DATA,
    javaPrefix: JAVA_SLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLL(a${i}); cout << sol.getLength(h) << "\\n"; freeSLL(h); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); System.out.println(sol.getLength(h)); }`
        )
        .join("\n"),
    parse: parseIntLines,
    check: (c, actual) => actual === c.expected,
  },
  // #175
  {
    id: "search-in-linked-list",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3, 4], key: 3, expected: true },
      { label: "Sample 2", arr: [7, 8, 9, 10, 11], key: 5, expected: false },
      { label: "Sample 3", arr: [42], key: 42, expected: true },
      { label: "Edge tail match", arr: [100000, 99999, 12345, 678], key: 678, expected: true },
      { label: "Edge empty", arr: [], key: 1, expected: false },
    ],
    cppPrefix: CPP_SLL_VAL,
    javaPrefix: JAVA_SLL_VAL,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = buildSLLVal(a${i}); cout << (sol.searchKey(h, ${c.key}) ? 1 : 0) << "\\n"; delete h; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = ListNode.build(${java1D(c.arr)}); System.out.println(sol.searchKey(h, ${c.key})); }`
        )
        .join("\n"),
    parse: parseBoolLines,
    check: (c, actual) => actual === c.expected,
  },
  // #176
  {
    id: "convert-array-to-dll",
    cases: [
      { label: "Sample 1", arr: [1, 2, 3, 4], expected: "[1,2,3,4]|[4,3,2,1]" },
      { label: "Sample 2", arr: [7, 7], expected: "[7,7]|[7,7]" },
      { label: "Sample 3", arr: [3], expected: "[3]|[3]" },
      { label: "Edge empty", arr: [], expected: "[]|[]" },
      { label: "Edge 10 elements", arr: [10,20,30,40,50,60,70,80,90,100], expected: "[10,20,30,40,50,60,70,80,90,100]|[100,90,80,70,60,50,40,30,20,10]" },
    ],
    cppPrefix: CPP_DLL_DATA,
    javaPrefix: JAVA_DLL_DATA,
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { vector<int> a${i} = ${cpp1D(c.arr)}; ListNode* h = sol.arrayToDoublyLinkedList(a${i}); cout << serializeAndCheckDLL(h) << "\\n"; freeDLL(h); }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { List<Integer> a${i} = Arrays.asList(${c.arr.join(", ")}); ListNode h = sol.arrayToDoublyLinkedList(a${i}); System.out.println(ListNode.serializeAndCheck(h)); }`
        )
        .join("\n"),
    parse: parseLines,
    check: (c, actual) => actual === c.expected,
  },
];

function runVerification() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-batch09-"));
  const failures = [];
  let totalProblems = 0;
  let totalImplRuns = 0;
  let totalCaseAssertions = 0;

  try {
    for (const spec of SPECS) {
      const problem = byId.get(spec.id);
      if (!problem) {
        failures.push(`Missing problem in DSA_BATCH_09: ${spec.id}`);
        continue;
      }
      totalProblems++;
      const prevFailureCount = failures.length;

      const safeTag = spec.id.replace(/[^a-zA-Z0-9]/g, "_");
      const targets = [
        {
          key: "bruteCpp",
          run: () =>
            compileAndRunCpp(
              workDir,
              `${safeTag}_brute`,
              problem.bruteForce.code.cpp,
              spec.cppMain(spec.cases),
              spec.cppPrefix || ""
            ),
        },
        {
          key: "optCpp",
          run: () =>
            compileAndRunCpp(
              workDir,
              `${safeTag}_opt`,
              problem.optimized.code.cpp,
              spec.cppMain(spec.cases),
              spec.cppPrefix || ""
            ),
        },
        {
          key: "bruteJava",
          run: () =>
            compileAndRunJava(
              workDir,
              `${safeTag}_brute`,
              problem.bruteForce.code.java,
              spec.javaMain(spec.cases),
              spec.javaPrefix || ""
            ),
          javaMainPrefix: spec.javaMainPrefix,
        },
        {
          key: "optJava",
          run: () =>
            compileAndRunJava(
              workDir,
              `${safeTag}_opt`,
              problem.optimized.code.java,
              spec.javaMain(spec.cases),
              spec.javaPrefix || ""
            ),
          javaMainPrefix: spec.javaMainPrefix,
        },
      ];

      const outputsByTarget = {};
      for (const t of targets) {
        try {
          let stdout;
          if (t.key.endsWith("Java") && t.javaMainPrefix) {
            const dir = path.join(workDir, `java_${safeTag}_${t.key}`);
            fs.mkdirSync(dir, { recursive: true });
            const filePath = path.join(dir, "Main.java");
            const code = t.key === "bruteJava" ? problem.bruteForce.code.java : problem.optimized.code.java;
            const normalized = code.replace(/^import\s+java\.util\.\*;\s*/m, "");
            const src = `import java.util.*;\n\n${spec.javaPrefix || ""}\n${normalized}\n\npublic class Main {\n${t.javaMainPrefix}\n    public static void main(String[] args) {\n${spec.javaMain(spec.cases)}\n    }\n}\n`;
            fs.writeFileSync(filePath, src, "utf8");
            execFileSync("javac", [filePath], { stdio: ["ignore", "pipe", "pipe"] });
            stdout = execFileSync("java", ["-cp", dir, "Main"], { encoding: "utf8", timeout: 15000 });
          } else {
            stdout = t.run();
          }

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
                `[${spec.id}] ${t.key} failed on "${c.label}": got ${JSON.stringify(val)}, expected ${JSON.stringify(c.expected ?? "valid")}`
              );
            }
          }
        } catch (err) {
          const stderr = err?.stderr ? String(err.stderr) : String(err);
          failures.push(`[${spec.id}] ${t.key} compile/runtime error: ${stderr}`);
        }
      }

      if (Object.keys(outputsByTarget).length === 4) {
        const ref = outputsByTarget.bruteCpp;
        for (const k of ["optCpp", "bruteJava", "optJava"]) {
          for (let i = 0; i < spec.cases.length; i++) {
            const a = spec.canonicalize ? spec.canonicalize(ref[i]) : ref[i];
            const b = spec.canonicalize ? spec.canonicalize(outputsByTarget[k][i]) : outputsByTarget[k][i];
            if (JSON.stringify(a) !== JSON.stringify(b)) {
              failures.push(
                `[${spec.id}] Equivalence mismatch bruteCpp vs ${k} on "${spec.cases[i].label}": ${JSON.stringify(a)} vs ${JSON.stringify(b)}`
              );
            }
          }
        }
      }

      if (failures.length === prevFailureCount) {
        console.log(`PASS #${problem.sequenceNumber} ${spec.id} (${spec.cases.length} cases x 4 impls)`);
      } else {
        console.error(`FAIL #${problem.sequenceNumber} ${spec.id}`);
      }
    }
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }

  if (failures.length > 0) {
    console.error(`\nBatch 09 verification FAILED (${failures.length} issues):`);
    for (const f of failures) console.error(" -", f);
    process.exit(1);
  }

  console.log(
    `\nBatch 09 verification PASSED: ${totalProblems} problems, ${totalImplRuns} compiled/executed implementations, ${totalCaseAssertions} test assertions.`
  );
}

runVerification();
