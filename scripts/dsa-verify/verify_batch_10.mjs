import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_10 } from "../../src/data/dsa/batches/batch-10";

const byId = new Map(DSA_BATCH_10.map((p) => [p.id, p]));

const CPP_NODE_DEFS = {
  dllFull: `
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};`,
  dllMin: `
class ListNode {
public:
    int data;
    ListNode* prev;
    ListNode* next;
    ListNode(int val) : data(val), prev(nullptr), next(nullptr) {}
};`,
  sllData: `
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};`,
  sllVal: `
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};`,
};

const JAVA_NODE_DEFS = {
  dllFull: `
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}`,
  dllMin: `
class ListNode {
    int data;
    ListNode prev, next;
    ListNode(int val) {
        this.data = val;
        this.prev = null;
        this.next = null;
    }
}`,
  sllData: `
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}`,
  sllVal: `
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}`,
};

const CPP_HELPERS = {
  dllFull: `
ListNode* buildDll(const vector<int>& vals) {
    if (vals.empty()) return nullptr;
    ListNode* head = new ListNode(vals[0]);
    ListNode* tail = head;
    for (size_t i = 1; i < vals.size(); ++i) {
        ListNode* node = new ListNode(vals[i], tail, nullptr);
        tail->next = node;
        tail = node;
    }
    return head;
}
string dumpDll(ListNode* head) {
    if (!head) return "[]";
    if (head->prev != nullptr) return "ERR_HEAD_PREV";
    string out = "[";
    ListNode* curr = head;
    int steps = 0;
    while (curr) {
        if (++steps > 200000) return "ERR_CYCLE";
        if (curr->next && curr->next->prev != curr) return "ERR_BACKLINK";
        if (curr != head) out += ",";
        out += to_string(curr->data);
        curr = curr->next;
    }
    return out + "]";
}`,
  dllMin: `
ListNode* buildDllMin(const vector<int>& vals) {
    if (vals.empty()) return nullptr;
    ListNode* head = new ListNode(vals[0]);
    ListNode* tail = head;
    for (size_t i = 1; i < vals.size(); ++i) {
        ListNode* node = new ListNode(vals[i]);
        tail->next = node;
        node->prev = tail;
        tail = node;
    }
    return head;
}
string dumpDll(ListNode* head) {
    if (!head) return "[]";
    if (head->prev != nullptr) return "ERR_HEAD_PREV";
    string out = "[";
    ListNode* curr = head;
    int steps = 0;
    while (curr) {
        if (++steps > 200000) return "ERR_CYCLE";
        if (curr->next && curr->next->prev != curr) return "ERR_BACKLINK";
        if (curr != head) out += ",";
        out += to_string(curr->data);
        curr = curr->next;
    }
    return out + "]";
}`,
  sllData: `
ListNode* buildSllData(const vector<int>& vals) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    for (int v : vals) { tail->next = new ListNode(v); tail = tail->next; }
    return dummy.next;
}
string dumpSllData(ListNode* head) {
    if (!head) return "[]";
    string out = "[";
    ListNode* curr = head;
    int steps = 0;
    while (curr) {
        if (++steps > 200000) return "ERR_CYCLE";
        if (curr != head) out += ",";
        out += to_string(curr->data);
        curr = curr->next;
    }
    return out + "]";
}`,
  sllVal: `
ListNode* buildSllVal(const vector<int>& vals) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    for (int v : vals) { tail->next = new ListNode(v); tail = tail->next; }
    return dummy.next;
}
string dumpSllVal(ListNode* head) {
    if (!head) return "[]";
    string out = "[";
    ListNode* curr = head;
    int steps = 0;
    while (curr) {
        if (++steps > 200000) return "ERR_CYCLE";
        if (curr != head) out += ",";
        out += to_string(curr->val);
        curr = curr->next;
    }
    return out + "]";
}`,
};

const JAVA_HELPERS = {
  dllFull: `
    static ListNode buildDll(int[] vals) {
        if (vals.length == 0) return null;
        ListNode head = new ListNode(vals[0]);
        ListNode tail = head;
        for (int i = 1; i < vals.length; i++) {
            ListNode node = new ListNode(vals[i], tail, null);
            tail.next = node;
            tail = node;
        }
        return head;
    }
    static String dumpDll(ListNode head) {
        if (head == null) return "[]";
        if (head.prev != null) return "ERR_HEAD_PREV";
        StringBuilder sb = new StringBuilder("[");
        ListNode curr = head;
        int steps = 0;
        while (curr != null) {
            if (++steps > 200000) return "ERR_CYCLE";
            if (curr.next != null && curr.next.prev != curr) return "ERR_BACKLINK";
            if (curr != head) sb.append(",");
            sb.append(curr.data);
            curr = curr.next;
        }
        return sb.append("]").toString();
    }`,
  dllMin: `
    static ListNode buildDllMin(int[] vals) {
        if (vals.length == 0) return null;
        ListNode head = new ListNode(vals[0]);
        ListNode tail = head;
        for (int i = 1; i < vals.length; i++) {
            ListNode node = new ListNode(vals[i]);
            tail.next = node;
            node.prev = tail;
            tail = node;
        }
        return head;
    }
    static String dumpDll(ListNode head) {
        if (head == null) return "[]";
        if (head.prev != null) return "ERR_HEAD_PREV";
        StringBuilder sb = new StringBuilder("[");
        ListNode curr = head;
        int steps = 0;
        while (curr != null) {
            if (++steps > 200000) return "ERR_CYCLE";
            if (curr.next != null && curr.next.prev != curr) return "ERR_BACKLINK";
            if (curr != head) sb.append(",");
            sb.append(curr.data);
            curr = curr.next;
        }
        return sb.append("]").toString();
    }`,
  sllData: `
    static ListNode buildSllData(int[] vals) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) { tail.next = new ListNode(v); tail = tail.next; }
        return dummy.next;
    }
    static String dumpSllData(ListNode head) {
        if (head == null) return "[]";
        StringBuilder sb = new StringBuilder("[");
        ListNode curr = head;
        int steps = 0;
        while (curr != null) {
            if (++steps > 200000) return "ERR_CYCLE";
            if (curr != head) sb.append(",");
            sb.append(curr.data);
            curr = curr.next;
        }
        return sb.append("]").toString();
    }`,
  sllVal: `
    static ListNode buildSllVal(int[] vals) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) { tail.next = new ListNode(v); tail = tail.next; }
        return dummy.next;
    }
    static String dumpSllVal(ListNode head) {
        if (head == null) return "[]";
        StringBuilder sb = new StringBuilder("[");
        ListNode curr = head;
        int steps = 0;
        while (curr != null) {
            if (++steps > 200000) return "ERR_CYCLE";
            if (curr != head) sb.append(",");
            sb.append(curr.val);
            curr = curr.next;
        }
        return sb.append("]").toString();
    }`,
};

const cppVec = (arr) => `{${arr.join(", ")}}`;
const javaArr = (arr) => `new int[]{${arr.join(", ")}}`;
const fmtArr = (arr) => `[${arr.join(",")}]`;

function compileAndRunCpp(workDir, tag, nodeVariant, solutionCode, mainBody) {
  const filePath = path.join(workDir, `${tag}.cpp`);
  const binPath = path.join(workDir, `${tag}.out`);
  const src = `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\n#define DSA_NODE_DEFINED\n${CPP_NODE_DEFS[nodeVariant]}\n\n${solutionCode}\n\n${CPP_HELPERS[nodeVariant]}\n\nint main() {\n${mainBody}\n    return 0;\n}\n`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("g++", ["-std=c++17", "-O2", "-Wall", "-Wextra", filePath, "-o", binPath], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  return execFileSync(binPath, [], { encoding: "utf8", timeout: 15000 });
}

function compileStandaloneCppObj(workDir, tag, solutionCode) {
  const filePath = path.join(workDir, `${tag}_standalone.cpp`);
  const objPath = path.join(workDir, `${tag}_standalone.o`);
  fs.writeFileSync(filePath, `${solutionCode}\n`, "utf8");
  execFileSync("g++", ["-std=c++17", "-O2", "-Wall", "-Wextra", "-c", filePath, "-o", objPath], {
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function compileAndRunJava(workDir, tag, nodeVariant, solutionCode, mainBody) {
  const dir = path.join(workDir, `java_${tag}`);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, "Main.java");
  const normalized = solutionCode.replace(/^import\s+java\.util\.\*;\s*/m, "");
  const src = `import java.util.*;\n\n${JAVA_NODE_DEFS[nodeVariant]}\n\n${normalized}\n\npublic class Main {\n${JAVA_HELPERS[nodeVariant]}\n    public static void main(String[] args) {\n${mainBody}\n    }\n}\n`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("javac", [filePath], { stdio: ["ignore", "pipe", "pipe"] });
  return execFileSync("java", ["-cp", dir, "Main"], { encoding: "utf8", timeout: 15000 });
}

function parseLines(stdout) {
  return stdout
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.length > 0)
    .map((l) => l.trim());
}

const SPECS = [
  {
    id: "delete-tail-of-dll",
    variant: "dllFull",
    cases: [
      { label: "Sample 1", nums: [1, 2, 3], expected: "[1,2]" },
      { label: "Sample 2 single node", nums: [7], expected: "[]" },
      { label: "Sample 3 two nodes", nums: [2, 4], expected: "[2]" },
      { label: "Edge empty", nums: [], expected: "[]" },
      { label: "Edge 5 nodes", nums: [10, 20, 30, 40, 50], expected: "[10,20,30,40]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c, i) =>
            `    { ListNode* h = buildDll(${cppVec(c.nums)}); ListNode* r = sol.deleteTail(h); cout << (r == h ? dumpDll(r) : "ERR_REF") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c, i) =>
            `        { ListNode h = buildDll(${javaArr(c.nums)}); System.out.println(dumpDll(sol.deleteTail(h))); }`
        )
        .join("\n"),
  },
  {
    id: "delete-kth-element-of-dll",
    variant: "dllFull",
    cases: [
      { label: "Sample 1 k=2", nums: [2, 5, 7, 9], k: 2, expected: "[2,7,9]" },
      { label: "Sample 2 k=1", nums: [2, 5, 7], k: 1, expected: "[5,7]" },
      { label: "Sample 3 k=3", nums: [2, 5, 7], k: 3, expected: "[2,5]" },
      { label: "Edge single k=1", nums: [42], k: 1, expected: "[]" },
      { label: "Edge empty", nums: [], k: 1, expected: "[]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildDll(${cppVec(c.nums)}); ListNode* r = sol.deleteKthElement(h, ${c.k}); cout << (r == h ? dumpDll(r) : "ERR_REF") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildDll(${javaArr(c.nums)}); System.out.println(dumpDll(sol.deleteKthElement(h, ${c.k}))); }`
        )
        .join("\n"),
  },
  {
    id: "removing-given-node-in-dll",
    variant: "dllFull",
    cases: [
      { label: "Sample 1 mid", nums: [1, 3, 5], idx: 1, expected: "[1,5]" },
      { label: "Sample 2 tail", nums: [1, 3, 7], idx: 2, expected: "[1,3]" },
      { label: "Sample 3 2-node tail", nums: [1, 5], idx: 1, expected: "[1]" },
      { label: "Edge 4-node 2nd", nums: [10, 20, 30, 40], idx: 1, expected: "[10,30,40]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildDll(${cppVec(c.nums)}); ListNode* t = h; for (int s = 0; s < ${c.idx}; ++s) t = t->next; sol.deleteGivenNode(t); cout << dumpDll(h) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildDll(${javaArr(c.nums)}); ListNode t = h; for (int s = 0; s < ${c.idx}; s++) t = t.next; sol.deleteGivenNode(t); System.out.println(dumpDll(h)); }`
        )
        .join("\n"),
  },
  {
    id: "insert-node-before-head-in-dll",
    variant: "dllFull",
    cases: [
      { label: "Sample 1", nums: [1, 2, 3], x: 3, expected: "[3,1,2,3]" },
      { label: "Sample 2 single", nums: [5], x: 7, expected: "[7,5]" },
      { label: "Sample 3", nums: [2, 3], x: 10, expected: "[10,2,3]" },
      { label: "Edge empty", nums: [], x: 9, expected: "[9]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildDll(${cppVec(c.nums)}); cout << dumpDll(sol.insertBeforeHead(h, ${c.x})) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildDll(${javaArr(c.nums)}); System.out.println(dumpDll(sol.insertBeforeHead(h, ${c.x}))); }`
        )
        .join("\n"),
  },
  {
    id: "insert-node-before-tail-in-dll",
    variant: "dllFull",
    cases: [
      { label: "Sample 1", nums: [1, 2, 4], x: 3, expected: "[1,2,3,4]" },
      { label: "Sample 2 single", nums: [4], x: 6, expected: "[6,4]" },
      { label: "Sample 3 two nodes", nums: [4, 5], x: 6, expected: "[4,6,5]" },
      { label: "Edge empty", nums: [], x: 9, expected: "[9]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildDll(${cppVec(c.nums)}); cout << dumpDll(sol.insertBeforeTail(h, ${c.x})) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildDll(${javaArr(c.nums)}); System.out.println(dumpDll(sol.insertBeforeTail(h, ${c.x}))); }`
        )
        .join("\n"),
  },
  {
    id: "insert-node-before-kth-node-in-dll",
    variant: "dllFull",
    cases: [
      { label: "Sample 1 k=2", nums: [1, 3, 5], x: 7, k: 2, expected: "[1,7,3,5]" },
      { label: "Sample 2 k=1 single", nums: [5], x: 7, k: 1, expected: "[7,5]" },
      { label: "Sample 3 k=2", nums: [4, 5], x: 10, k: 2, expected: "[4,10,5]" },
      { label: "Edge k=1 multi", nums: [1, 2, 3], x: 9, k: 1, expected: "[9,1,2,3]" },
      { label: "Edge k=n", nums: [1, 2, 3], x: 9, k: 3, expected: "[1,2,9,3]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildDll(${cppVec(c.nums)}); cout << dumpDll(sol.insertBeforeKthPosition(h, ${c.x}, ${c.k})) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildDll(${javaArr(c.nums)}); System.out.println(dumpDll(sol.insertBeforeKthPosition(h, ${c.x}, ${c.k}))); }`
        )
        .join("\n"),
  },
  {
    id: "insert-before-given-node-in-dll",
    variant: "dllFull",
    cases: [
      { label: "Sample 1", nums: [1, 2, 6], idx: 2, x: 7, expected: "[1,2,7,6]" },
      { label: "Sample 2", nums: [7, 5, 15], idx: 1, x: 10, expected: "[7,10,5,15]" },
      { label: "Sample 3", nums: [7, 6, 5], idx: 2, x: 10, expected: "[7,6,10,5]" },
      { label: "Edge 2-node", nums: [1, 2], idx: 1, x: 99, expected: "[1,99,2]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildDll(${cppVec(c.nums)}); ListNode* t = h; for (int s = 0; s < ${c.idx}; ++s) t = t->next; sol.insertBeforeGivenNode(t, ${c.x}); cout << dumpDll(h) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildDll(${javaArr(c.nums)}); ListNode t = h; for (int s = 0; s < ${c.idx}; s++) t = t.next; sol.insertBeforeGivenNode(t, ${c.x}); System.out.println(dumpDll(h)); }`
        )
        .join("\n"),
  },
  {
    id: "delete-head-of-dll",
    variant: "dllFull",
    cases: [
      { label: "Sample 1", nums: [1, 2, 3], expected: "[2,3]" },
      { label: "Sample 2 single", nums: [7], expected: "[]" },
      { label: "Sample 3", nums: [2, 4], expected: "[4]" },
      { label: "Edge empty", nums: [], expected: "[]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildDll(${cppVec(c.nums)}); ListNode* r = sol.deleteHead(h); cout << (r == h ? dumpDll(r) : "ERR_REF") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildDll(${javaArr(c.nums)}); System.out.println(dumpDll(sol.deleteHead(h))); }`
        )
        .join("\n"),
  },
  {
    id: "reverse-a-doubly-linked-list",
    variant: "dllMin",
    cases: [
      { label: "Sample 1", nums: [10, 20, 30], expected: "[30,20,10]" },
      { label: "Sample 2", nums: [1, 3, 5, 7, 9], expected: "[9,7,5,3,1]" },
      { label: "Sample 3 single", nums: [42], expected: "[42]" },
      { label: "Edge 2-node", nums: [6, 8], expected: "[8,6]" },
      { label: "Edge empty", nums: [], expected: "[]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildDllMin(${cppVec(c.nums)}); cout << dumpDll(sol.reverseDLL(h)) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildDllMin(${javaArr(c.nums)}); System.out.println(dumpDll(sol.reverseDLL(h))); }`
        )
        .join("\n"),
  },
  {
    id: "add-two-numbers-in-ll",
    variant: "sllData",
    cases: [
      { label: "Sample 1", a: [5, 4], b: [4], expected: "[9,4]" },
      { label: "Sample 2", a: [4, 5, 6], b: [1, 2, 3], expected: "[5,7,9]" },
      { label: "Sample 3", a: [1], b: [8, 7], expected: "[9,7]" },
      { label: "Edge carry chain", a: [9, 9, 9], b: [1], expected: "[0,0,0,1]" },
      { label: "Edge zero + zero", a: [0], b: [0], expected: "[0]" },
      {
        label: "Edge 30-digit > 64-bit",
        a: Array(30).fill(9),
        b: [1],
        expected: fmtArr([...Array(30).fill(0), 1]),
      },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* a = buildSllData(${cppVec(c.a)}); ListNode* b = buildSllData(${cppVec(c.b)}); ListNode* r = sol.addTwoNumbers(a, b); cout << (a && b ? dumpSllData(r) : "ERR_MUTATED") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode a = buildSllData(${javaArr(c.a)}); ListNode b = buildSllData(${javaArr(c.b)}); System.out.println(dumpSllData(sol.addTwoNumbers(a, b))); }`
        )
        .join("\n"),
  },
  {
    id: "segregate-odd-and-even-nodes-in-ll",
    variant: "sllData",
    cases: [
      { label: "Sample 1", nums: [1, 2, 3, 4, 5], expected: "[1,3,5,2,4]" },
      { label: "Sample 2", nums: [4, 3, 2, 1], expected: "[4,2,3,1]" },
      { label: "Sample 3 single", nums: [1], expected: "[1]" },
      { label: "Edge 2-node", nums: [10, 20], expected: "[10,20]" },
      { label: "Edge empty", nums: [], expected: "[]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildSllData(${cppVec(c.nums)}); cout << dumpSllData(sol.oddEvenList(h)) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildSllData(${javaArr(c.nums)}); System.out.println(dumpSllData(sol.oddEvenList(h))); }`
        )
        .join("\n"),
  },
  {
    id: "sort-a-ll-of-0's-1's-and-2's",
    variant: "sllData",
    cases: [
      { label: "Sample 1", nums: [1, 0, 2, 0, 1], expected: "[0,0,1,1,2]" },
      { label: "Sample 2", nums: [1, 1, 1, 0], expected: "[0,1,1,1]" },
      { label: "Sample 3", nums: [2, 2, 1, 2], expected: "[1,2,2,2]" },
      { label: "Edge no 1s", nums: [2, 0, 2, 0], expected: "[0,0,2,2]" },
      { label: "Edge no 0s", nums: [2, 1, 2, 1], expected: "[1,1,2,2]" },
      { label: "Edge single", nums: [2], expected: "[2]" },
      { label: "Edge empty", nums: [], expected: "[]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildSllData(${cppVec(c.nums)}); ListNode* r = sol.sortList(h); cout << (r == h ? dumpSllData(r) : "ERR_REF") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildSllData(${javaArr(c.nums)}); System.out.println(dumpSllData(sol.sortList(h))); }`
        )
        .join("\n"),
  },
  {
    id: "remove-nth-node-from-the-back-of-the-ll",
    variant: "sllVal",
    cases: [
      { label: "Sample 1 n=2", nums: [1, 2, 3, 4, 5], n: 2, expected: "[1,2,3,5]" },
      { label: "Sample 2 head n=5", nums: [5, 4, 3, 2, 1], n: 5, expected: "[4,3,2,1]" },
      { label: "Sample 3 tail n=1", nums: [9, 8, 7], n: 1, expected: "[9,8]" },
      { label: "Edge single n=1", nums: [42], n: 1, expected: "[]" },
      { label: "Edge 2-node head", nums: [10, 20], n: 2, expected: "[20]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildSllVal(${cppVec(c.nums)}); cout << dumpSllVal(sol.removeNthFromEnd(h, ${c.n})) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildSllVal(${javaArr(c.nums)}); System.out.println(dumpSllVal(sol.removeNthFromEnd(h, ${c.n}))); }`
        )
        .join("\n"),
  },
  {
    id: "reverse-a-ll",
    variant: "sllVal",
    cases: [
      { label: "Sample 1", nums: [1, 2, 3, 4, 5], expected: "[5,4,3,2,1]" },
      { label: "Sample 2", nums: [6, 8], expected: "[8,6]" },
      { label: "Sample 3 single", nums: [1], expected: "[1]" },
      { label: "Edge empty", nums: [], expected: "[]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildSllVal(${cppVec(c.nums)}); cout << dumpSllVal(sol.reverseList(h)) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildSllVal(${javaArr(c.nums)}); System.out.println(dumpSllVal(sol.reverseList(h))); }`
        )
        .join("\n"),
  },
  {
    id: "add-one-to-a-number-represented-by-ll",
    variant: "sllVal",
    cases: [
      { label: "Sample 1", nums: [1, 2, 3], expected: "[1,2,4]" },
      { label: "Sample 2", nums: [9, 9], expected: "[1,0,0]" },
      { label: "Sample 3", nums: [9], expected: "[1,0]" },
      { label: "Edge all 9s", nums: [9, 9, 9], expected: "[1,0,0,0]" },
      { label: "Edge trailing 9s", nums: [1, 9, 9], expected: "[2,0,0]" },
      { label: "Edge zero", nums: [0], expected: "[1]" },
      { label: "Edge empty", nums: [], expected: "[1]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildSllVal(${cppVec(c.nums)}); cout << dumpSllVal(sol.addOne(h)) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildSllVal(${javaArr(c.nums)}); System.out.println(dumpSllVal(sol.addOne(h))); }`
        )
        .join("\n"),
  },
  {
    id: "find-middle-of-linked-list",
    variant: "sllVal",
    cases: [
      { label: "Sample 1 odd", nums: [3, 8, 7, 1, 3], expected: "7" },
      { label: "Sample 2 even", nums: [2, 9, 1, 4, 0, 4], expected: "4" },
      { label: "Sample 3 odd", nums: [3, 8, 1, 7, 0], expected: "1" },
      { label: "Edge single", nums: [5], expected: "5" },
      { label: "Edge 2-node", nums: [10, 20], expected: "20" },
      { label: "Edge empty", nums: [], expected: "null" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildSllVal(${cppVec(c.nums)}); ListNode* m = sol.middleOfLinkedList(h); cout << (m ? to_string(m->val) : "null") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildSllVal(${javaArr(c.nums)}); ListNode m = sol.middleOfLinkedList(h); System.out.println(m == null ? "null" : String.valueOf(m.val)); }`
        )
        .join("\n"),
  },
  {
    id: "delete-the-middle-node-in-ll",
    variant: "sllVal",
    cases: [
      { label: "Sample 1 odd", nums: [1, 2, 3, 4, 5], expected: "[1,2,4,5]" },
      { label: "Sample 2 even", nums: [7, 6, 5, 4], expected: "[7,6,4]" },
      { label: "Sample 3 single", nums: [7], expected: "[]" },
      { label: "Edge 2-node", nums: [1, 2], expected: "[1]" },
      { label: "Edge 3-node", nums: [1, 2, 3], expected: "[1,3]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildSllVal(${cppVec(c.nums)}); cout << dumpSllVal(sol.deleteMiddle(h)) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildSllVal(${javaArr(c.nums)}); System.out.println(dumpSllVal(sol.deleteMiddle(h))); }`
        )
        .join("\n"),
  },
  {
    id: "check-if-ll-is-palindrome-or-not",
    variant: "sllVal",
    cases: [
      { label: "Sample 1 true", nums: [3, 7, 5, 7, 3], expected: "true|[3,7,5,7,3]" },
      { label: "Sample 2 false", nums: [1, 1, 2, 1], expected: "false|[1,1,2,1]" },
      { label: "Sample 3 even true", nums: [9, 9, 9, 9], expected: "true|[9,9,9,9]" },
      { label: "Edge single", nums: [4], expected: "true|[4]" },
      { label: "Edge 2-node false", nums: [1, 2], expected: "false|[1,2]" },
      { label: "Edge empty", nums: [], expected: "true|[]" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildSllVal(${cppVec(c.nums)}); bool res = sol.isPalindrome(h); cout << (res ? "true" : "false") << "|" << dumpSllVal(h) << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildSllVal(${javaArr(c.nums)}); boolean res = sol.isPalindrome(h); System.out.println(res + "|" + dumpSllVal(h)); }`
        )
        .join("\n"),
  },
  {
    id: "find-the-intersection-point-of-y-ll",
    variant: "sllVal",
    cases: [
      { label: "Sample 1 Y-merge", prefA: [1, 2, 3], prefB: [7, 8], shared: [4, 5], expected: "4" },
      { label: "Sample 2 disjoint", prefA: [1, 2, 3], prefB: [8, 9], shared: [], expected: "null" },
      { label: "Sample 3 same head", prefA: [], prefB: [], shared: [4, 5, 6], expected: "4" },
      { label: "Edge disjoint equal vals", prefA: [4, 5, 6], prefB: [4, 5, 6], shared: [], expected: "null" },
      { label: "Edge intersect at tail", prefA: [1, 2], prefB: [], shared: [9], expected: "9" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* sh = buildSllVal(${cppVec(c.shared)}); ListNode* a = buildSllVal(${cppVec(c.prefA)}); ListNode* b = buildSllVal(${cppVec(c.prefB)}); if (a) { ListNode* t = a; while (t->next) t = t->next; t->next = sh; } else a = sh; if (b) { ListNode* t = b; while (t->next) t = t->next; t->next = sh; } else b = sh; ListNode* ans = sol.getIntersectionNode(a, b); cout << (ans == sh ? (ans ? to_string(ans->val) : "null") : "ERR_PTR") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode sh = buildSllVal(${javaArr(c.shared)}); ListNode a = buildSllVal(${javaArr(c.prefA)}); ListNode b = buildSllVal(${javaArr(c.prefB)}); if (a != null) { ListNode t = a; while (t.next != null) t = t.next; t.next = sh; } else a = sh; if (b != null) { ListNode t = b; while (t.next != null) t = t.next; t.next = sh; } else b = sh; ListNode ans = sol.getIntersectionNode(a, b); System.out.println(ans == sh ? (ans != null ? String.valueOf(ans.val) : "null") : "ERR_PTR"); }`
        )
        .join("\n"),
  },
  {
    id: "detect-a-loop-in-ll",
    variant: "sllVal",
    cases: [
      { label: "Sample 1 pos=1", nums: [1, 2, 3, 4, 5], pos: 1, expected: "true" },
      { label: "Sample 2 acyclic", nums: [1, 3, 7, 4], pos: -1, expected: "false" },
      { label: "Sample 3 pos=0", nums: [6, 3, 7], pos: 0, expected: "true" },
      { label: "Edge empty", nums: [], pos: -1, expected: "false" },
      { label: "Edge 1-node self loop", nums: [9], pos: 0, expected: "true" },
      { label: "Edge 1-node acyclic", nums: [9], pos: -1, expected: "false" },
      { label: "Edge dup vals acyclic", nums: [1, 2, 1], pos: -1, expected: "false" },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases
        .map(
          (c) =>
            `    { ListNode* h = buildSllVal(${cppVec(c.nums)}); if (h && ${c.pos} >= 0) { ListNode* entry = h; for (int i = 0; i < ${c.pos}; ++i) entry = entry->next; ListNode* tail = h; while (tail->next) tail = tail->next; tail->next = entry; } cout << (sol.hasCycle(h) ? "true" : "false") << "\\n"; }`
        )
        .join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases
        .map(
          (c) =>
            `        { ListNode h = buildSllVal(${javaArr(c.nums)}); if (h != null && ${c.pos} >= 0) { ListNode entry = h; for (int i = 0; i < ${c.pos}; i++) entry = entry.next; ListNode tail = h; while (tail.next != null) tail = tail.next; tail.next = entry; } System.out.println(sol.hasCycle(h)); }`
        )
        .join("\n"),
  },
];

function runVerification() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "revizo-dsa-b10-"));
  const failures = [];
  let totalProblems = 0;
  let totalImplRuns = 0;
  let totalStandaloneCompiles = 0;
  let totalCaseAssertions = 0;

  try {
    for (const spec of SPECS) {
      const problem = byId.get(spec.id);
      if (!problem) {
        failures.push(`Missing problem in DSA_BATCH_10: ${spec.id}`);
        continue;
      }
      totalProblems++;
      const prevFailureCount = failures.length;

      // Also verify each C++ snippet compiles standalone without DSA_NODE_DEFINED
      for (const [k, code] of [
        ["bruteCpp", problem.bruteForce.code.cpp],
        ["optCpp", problem.optimized.code.cpp],
      ]) {
        try {
          compileStandaloneCppObj(workDir, `${problem.sequenceNumber}_${k}`, code);
          totalStandaloneCompiles++;
        } catch (err) {
          const stderr = err?.stderr ? String(err.stderr) : String(err);
          failures.push(`[${spec.id}] ${k} standalone C++ compile error: ${stderr}`);
        }
      }

      const targets = [
        {
          key: "bruteCpp",
          run: () =>
            compileAndRunCpp(
              workDir,
              `${problem.sequenceNumber}_brute`,
              spec.variant,
              problem.bruteForce.code.cpp,
              spec.cppMain(spec.cases)
            ),
        },
        {
          key: "optCpp",
          run: () =>
            compileAndRunCpp(
              workDir,
              `${problem.sequenceNumber}_opt`,
              spec.variant,
              problem.optimized.code.cpp,
              spec.cppMain(spec.cases)
            ),
        },
        {
          key: "bruteJava",
          run: () =>
            compileAndRunJava(
              workDir,
              `${problem.sequenceNumber}_brute`,
              spec.variant,
              problem.bruteForce.code.java,
              spec.javaMain(spec.cases)
            ),
        },
        {
          key: "optJava",
          run: () =>
            compileAndRunJava(
              workDir,
              `${problem.sequenceNumber}_opt`,
              spec.variant,
              problem.optimized.code.java,
              spec.javaMain(spec.cases)
            ),
        },
      ];

      const outputsByTarget = {};
      for (const t of targets) {
        try {
          const stdout = t.run();
          totalImplRuns++;
          const parsed = parseLines(stdout);
          if (parsed.length !== spec.cases.length) {
            failures.push(
              `[${spec.id}] ${t.key}: expected ${spec.cases.length} lines, got ${parsed.length} (${stdout.trim()})`
            );
            continue;
          }
          outputsByTarget[t.key] = parsed;
          for (let i = 0; i < spec.cases.length; i++) {
            const c = spec.cases[i];
            const val = parsed[i];
            totalCaseAssertions++;
            if (val !== c.expected) {
              failures.push(
                `[${spec.id}] ${t.key} failed on "${c.label}": got ${val}, expected ${c.expected}`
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
            if (ref[i] !== outputsByTarget[k][i]) {
              failures.push(
                `[${spec.id}] Equivalence mismatch bruteCpp vs ${k} on "${spec.cases[i].label}": ${ref[i]} vs ${outputsByTarget[k][i]}`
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
    console.error(`\nBatch 10 verification FAILED (${failures.length} issues):`);
    for (const f of failures) console.error(" -", f);
    process.exit(1);
  }

  console.log(
    `\nBatch 10 verification PASSED: ${totalProblems} problems, ${totalImplRuns} compiled/executed implementations (+${totalStandaloneCompiles} standalone C++ builds), ${totalCaseAssertions} test assertions.`
  );
}

runVerification();
