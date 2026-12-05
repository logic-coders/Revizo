import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DSA_BATCH_11 } from "../../src/data/dsa/batches/batch-11";

const byId = new Map(DSA_BATCH_11.map((p) => [p.id, p]));

const cppIntLiteral = (n) => (n === -2147483648 ? "(-2147483647 - 1)" : String(n));
const cpp1D = (arr) => `{${arr.map(cppIntLiteral).join(", ")}}`;
const cpp2D = (mat) => `{${mat.map((r) => cpp1D(r)).join(", ")}}`;
const java1D = (arr) => `new int[]{${arr.join(", ")}}`;
const java2D = (mat) => `new int[][]{${mat.map((r) => java1D(r)).join(", ")}}`;

function parseJsonLines(stdout) {
  return stdout
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l.trim()));
}

function compileAndRunCpp(workDir, tag, solutionCode, mainBody, extraIncludes = "") {
  const filePath = path.join(workDir, `${tag}.cpp`);
  const binPath = path.join(workDir, `${tag}.out`);
  const src = `${solutionCode}

#include <algorithm>
#include <climits>
#include <iostream>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>
${extraIncludes}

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

function compileAndRunJava(workDir, tag, solutionCode, mainBody, javaNodeDef = "") {
  const dir = path.join(workDir, `java_${tag}`);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, "Main.java");
  const normalized = solutionCode.replace(/^import\s+java\.util\.\*;\s*/m, "");
  const src = `import java.util.*;

${javaNodeDef}

${normalized}

public class Main {
    public static void main(String[] args) {
${mainBody}
    }
}
`;
  fs.writeFileSync(filePath, src, "utf8");
  execFileSync("javac", [filePath], { stdio: ["ignore", "pipe", "pipe"] });
  return execFileSync("java", ["-cp", dir, "Main"], { encoding: "utf8", timeout: 15000 });
}

const JAVA_SLL_NODE = `
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
`;

const JAVA_CHILD_NODE = `
class ListNode {
    int val;
    ListNode next;
    ListNode child;
    ListNode() { val = 0; next = null; child = null; }
    ListNode(int data1) { val = data1; next = null; child = null; }
    ListNode(int data1, ListNode next1, ListNode next2) { val = data1; next = next1; child = next2; }
}
`;

const JAVA_RANDOM_NODE = `
class ListNode {
    int val;
    ListNode next;
    ListNode random;
    ListNode() { val = 0; next = null; random = null; }
    ListNode(int val) { this.val = val; next = null; random = null; }
    ListNode(int val, ListNode next, ListNode random) { this.val = val; this.next = next; this.random = random; }
}
`;

const JAVA_DLL_NODE = `
class ListNode {
    int val;
    ListNode next;
    ListNode prev;
    ListNode() { val = 0; next = null; prev = null; }
    ListNode(int data1) { val = data1; next = null; prev = null; }
    ListNode(int data1, ListNode next1, ListNode prev1) { val = data1; next = next1; prev = prev1; }
}
`;

function popcount32(n) {
  let u = n >>> 0;
  let c = 0;
  while (u !== 0) {
    u &= u - 1;
    c++;
  }
  return c;
}

const SPECS = [
  // #197
  {
    id: "find-the-starting-point-in-ll",
    cases: [
      { label: "Sample 1 (pos=1)", nums: [1, 2, 3, 4, 5], pos: 1, expected: 1 },
      { label: "Sample 2 (no cycle)", nums: [1, 3, 7, 4], pos: -1, expected: -1 },
      { label: "Sample 3 (pos=0)", nums: [6, 3, 7], pos: 0, expected: 0 },
      { label: "Edge empty", nums: [], pos: -1, expected: -1 },
      { label: "Edge 1 node no cycle", nums: [42], pos: -1, expected: -1 },
      { label: "Edge 1 node self-loop", nums: [42], pos: 0, expected: 0 },
      { label: "Edge duplicate vals pos=3", nums: [2, 2, 2, 2], pos: 3, expected: 3 },
    ],
    cppMain: (cases) => `
    auto runCase = [&](const vector<int>& nums, int pos) {
        vector<ListNode*> nodes;
        for (int v : nums) nodes.push_back(new ListNode(v));
        for (size_t i = 0; i + 1 < nodes.size(); ++i) nodes[i]->next = nodes[i + 1];
        if (pos >= 0 && !nodes.empty()) nodes.back()->next = nodes[pos];
        Solution sol;
        ListNode* head = nodes.empty() ? nullptr : nodes[0];
        ListNode* res = sol.findStartingPoint(head);
        int found = -1;
        if (res != nullptr) {
            found = -999;
            for (int i = 0; i < (int)nodes.size(); ++i) {
                if (nodes[i] == res) { found = i; break; }
            }
        }
        cout << found << "\\n";
    };
` + cases.map((c) => `    runCase(${cpp1D(c.nums)}, ${c.pos});`).join("\n"),
    javaMain: (cases) => `
        for (int idx = 0; idx < ${cases.length}; idx++) {}
` + cases.map((c, i) => `
        {
            int[] nums = ${java1D(c.nums)};
            int pos = ${c.pos};
            ListNode[] nodes = new ListNode[nums.length];
            for (int j = 0; j < nums.length; j++) nodes[j] = new ListNode(nums[j]);
            for (int j = 0; j + 1 < nodes.length; j++) nodes[j].next = nodes[j + 1];
            if (pos >= 0 && nodes.length > 0) nodes[nodes.length - 1].next = nodes[pos];
            Solution sol = new Solution();
            ListNode head = nodes.length == 0 ? null : nodes[0];
            ListNode res = sol.findStartingPoint(head);
            int found = -1;
            if (res != null) {
                found = -999;
                for (int j = 0; j < nodes.length; j++) {
                    if (nodes[j] == res) { found = j; break; }
                }
            }
            System.out.println(found);
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #198
  {
    id: "length-of-loop-in-ll",
    cases: [
      { label: "Sample 1 (len=4)", nums: [1, 2, 3, 4, 5], pos: 1, expected: 4 },
      { label: "Sample 2 (no cycle)", nums: [1, 3, 7, 4], pos: -1, expected: 0 },
      { label: "Sample 3 (pos=0, len=3)", nums: [6, 3, 7], pos: 0, expected: 3 },
      { label: "Edge empty", nums: [], pos: -1, expected: 0 },
      { label: "Edge 1 node no loop", nums: [9], pos: -1, expected: 0 },
      { label: "Edge 1 node self-loop", nums: [9], pos: 0, expected: 1 },
      { label: "Edge duplicate vals loop=2", nums: [5, 5, 5, 5, 5], pos: 3, expected: 2 },
    ],
    cppMain: (cases) => `
    auto runCase = [&](const vector<int>& nums, int pos) {
        vector<ListNode*> nodes;
        for (int v : nums) nodes.push_back(new ListNode(v));
        for (size_t i = 0; i + 1 < nodes.size(); ++i) nodes[i]->next = nodes[i + 1];
        if (pos >= 0 && !nodes.empty()) nodes.back()->next = nodes[pos];
        Solution sol;
        cout << sol.findLengthOfLoop(nodes.empty() ? nullptr : nodes[0]) << "\\n";
    };
` + cases.map((c) => `    runCase(${cpp1D(c.nums)}, ${c.pos});`).join("\n"),
    javaMain: (cases) => cases.map((c) => `
        {
            int[] nums = ${java1D(c.nums)};
            int pos = ${c.pos};
            ListNode[] nodes = new ListNode[nums.length];
            for (int j = 0; j < nums.length; j++) nodes[j] = new ListNode(nums[j]);
            for (int j = 0; j + 1 < nodes.length; j++) nodes[j].next = nodes[j + 1];
            if (pos >= 0 && nodes.length > 0) nodes[nodes.length - 1].next = nodes[pos];
            Solution sol = new Solution();
            System.out.println(sol.findLengthOfLoop(nodes.length == 0 ? null : nodes[0]));
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #199
  {
    id: "reverse-ll-in-group-of-given-size-k",
    cases: [
      { label: "Sample 1 (k=2)", nums: [1, 2, 3, 4, 5], k: 2, expected: [2, 1, 4, 3, 5] },
      { label: "Sample 2 (k=3)", nums: [1, 2, 3, 4, 5], k: 3, expected: [3, 2, 1, 4, 5] },
      { label: "Sample 3 (k=4)", nums: [6, 1, 2, 3, 4, 7], k: 4, expected: [3, 2, 1, 6, 4, 7] },
      { label: "Edge k=1", nums: [1, 2, 3], k: 1, expected: [1, 2, 3] },
      { label: "Edge k=n", nums: [10, 20, 30], k: 3, expected: [30, 20, 10] },
      { label: "Edge k>n", nums: [10, 20], k: 5, expected: [10, 20] },
      { label: "Edge single", nums: [7], k: 1, expected: [7] },
      { label: "Edge empty", nums: [], k: 3, expected: [] },
    ],
    cppMain: (cases) => `
    auto runCase = [&](const vector<int>& nums, int k) {
        vector<ListNode*> nodes;
        unordered_set<ListNode*> orig;
        for (int v : nums) {
            auto* n = new ListNode(v);
            nodes.push_back(n);
            orig.insert(n);
        }
        for (size_t i = 0; i + 1 < nodes.size(); ++i) nodes[i]->next = nodes[i + 1];
        Solution sol;
        ListNode* res = sol.reverseKGroup(nodes.empty() ? nullptr : nodes[0], k);
        vector<int> out;
        bool ok = true;
        unordered_set<ListNode*> seen;
        for (ListNode* p = res; p != nullptr; p = p->next) {
            if (!orig.count(p) || seen.count(p)) { ok = false; break; }
            seen.insert(p);
            out.push_back(p->val);
        }
        if (seen.size() != orig.size()) ok = false;
        cout << "{\\"ok\\":" << (ok ? "true" : "false") << ",\\"vals\\":[";
        for (size_t i = 0; i < out.size(); ++i) cout << (i ? "," : "") << out[i];
        cout << "]}\\n";
    };
` + cases.map((c) => `    runCase(${cpp1D(c.nums)}, ${c.k});`).join("\n"),
    javaMain: (cases) => cases.map((c) => `
        {
            int[] nums = ${java1D(c.nums)};
            int k = ${c.k};
            ListNode[] nodes = new ListNode[nums.length];
            HashSet<ListNode> orig = new HashSet<>();
            for (int j = 0; j < nums.length; j++) {
                nodes[j] = new ListNode(nums[j]);
                orig.add(nodes[j]);
            }
            for (int j = 0; j + 1 < nodes.length; j++) nodes[j].next = nodes[j + 1];
            Solution sol = new Solution();
            ListNode res = sol.reverseKGroup(nodes.length == 0 ? null : nodes[0], k);
            List<Integer> out = new ArrayList<>();
            boolean ok = true;
            HashSet<ListNode> seen = new HashSet<>();
            for (ListNode p = res; p != null; p = p.next) {
                if (!orig.contains(p) || !seen.add(p)) { ok = false; break; }
                out.add(p.val);
            }
            if (seen.size() != orig.size()) ok = false;
            StringBuilder sb = new StringBuilder();
            sb.append("{\\"ok\\":").append(ok).append(",\\"vals\\":[");
            for (int j = 0; j < out.size(); j++) {
                if (j > 0) sb.append(",");
                sb.append(out.get(j));
            }
            sb.append("]}");
            System.out.println(sb.toString());
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual.ok === true && JSON.stringify(actual.vals) === JSON.stringify(c.expected),
  },

  // #200
  {
    id: "rotate-a-ll",
    cases: [
      { label: "Sample 1 (k=2)", nums: [1, 2, 3, 4, 5], k: 2, expected: [4, 5, 1, 2, 3] },
      { label: "Sample 2 (k=4)", nums: [1, 2, 3, 4, 5], k: 4, expected: [2, 3, 4, 5, 1] },
      { label: "Sample 3 (k=7)", nums: [1, 2, 3, 4, 5], k: 7, expected: [4, 5, 1, 2, 3] },
      { label: "Edge k=0", nums: [1, 2, 3], k: 0, expected: [1, 2, 3] },
      { label: "Edge k=len", nums: [1, 2, 3, 4], k: 4, expected: [1, 2, 3, 4] },
      { label: "Edge single", nums: [99], k: 10, expected: [99] },
      { label: "Edge empty", nums: [], k: 5, expected: [] },
      { label: "Edge k=1001", nums: [1, 2, 3], k: 1001, expected: [2, 3, 1] },
    ],
    cppMain: (cases) => `
    auto runCase = [&](const vector<int>& nums, int k) {
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int v : nums) { tail->next = new ListNode(v); tail = tail->next; }
        Solution sol;
        ListNode* res = sol.rotateRight(dummy.next, k);
        cout << "[";
        int cnt = 0;
        for (ListNode* p = res; p != nullptr && cnt < 100; p = p->next, cnt++) {
            cout << (cnt ? "," : "") << p->val;
        }
        cout << "]\\n";
    };
` + cases.map((c) => `    runCase(${cpp1D(c.nums)}, ${c.k});`).join("\n"),
    javaMain: (cases) => cases.map((c) => `
        {
            int[] nums = ${java1D(c.nums)};
            ListNode dummy = new ListNode(0);
            ListNode tail = dummy;
            for (int v : nums) { tail.next = new ListNode(v); tail = tail.next; }
            Solution sol = new Solution();
            ListNode res = sol.rotateRight(dummy.next, ${c.k});
            StringBuilder sb = new StringBuilder("[");
            int cnt = 0;
            for (ListNode p = res; p != null && cnt < 100; p = p.next, cnt++) {
                if (cnt > 0) sb.append(",");
                sb.append(p.val);
            }
            sb.append("]");
            System.out.println(sb.toString());
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #201
  {
    id: "merge-sorted-lists-",
    cases: [
      { label: "Sample 1", a: [2, 4, 7, 9], b: [1, 2, 5, 6], expected: [1, 2, 2, 4, 5, 6, 7, 9] },
      { label: "Sample 2", a: [1, 2, 3, 4], b: [5, 6, 10], expected: [1, 2, 3, 4, 5, 6, 10] },
      { label: "Sample 3", a: [0, 2], b: [1, 3, 5, 6], expected: [0, 1, 2, 3, 5, 6] },
      { label: "Edge one empty", a: [], b: [-3, 0, 5], expected: [-3, 0, 5] },
      { label: "Edge both empty", a: [], b: [], expected: [] },
      { label: "Edge negatives + dups", a: [-5, -1, 0], b: [-5, 0, 2], expected: [-5, -5, -1, 0, 0, 2] },
    ],
    cppMain: (cases) => `
    auto build = [&](const vector<int>& v) {
        ListNode d(0); ListNode* t = &d;
        for (int x : v) { t->next = new ListNode(x); t = t->next; }
        return d.next;
    };
    auto runCase = [&](const vector<int>& a, const vector<int>& b) {
        Solution sol;
        ListNode* res = sol.mergeTwoLists(build(a), build(b));
        cout << "[";
        bool first = true;
        for (ListNode* p = res; p != nullptr; p = p->next) {
            cout << (first ? "" : ",") << p->val;
            first = false;
        }
        cout << "]\\n";
    };
` + cases.map((c) => `    runCase(${cpp1D(c.a)}, ${cpp1D(c.b)});`).join("\n"),
    javaMain: (cases) => cases.map((c) => `
        {
            int[] a = ${java1D(c.a)};
            int[] b = ${java1D(c.b)};
            ListNode d1 = new ListNode(0), t1 = d1;
            for (int x : a) { t1.next = new ListNode(x); t1 = t1.next; }
            ListNode d2 = new ListNode(0), t2 = d2;
            for (int x : b) { t2.next = new ListNode(x); t2 = t2.next; }
            Solution sol = new Solution();
            ListNode res = sol.mergeTwoLists(d1.next, d2.next);
            StringBuilder sb = new StringBuilder("[");
            boolean first = true;
            for (ListNode p = res; p != null; p = p.next) {
                if (!first) sb.append(",");
                sb.append(p.val);
                first = false;
            }
            sb.append("]");
            System.out.println(sb.toString());
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #202
  {
    id: "flattening-of-ll",
    cases: [
      {
        label: "Sample 1",
        cols: [[3], [2, 10], [1, 7, 11, 12], [4, 9], [5, 6, 8]],
        expected: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      },
      {
        label: "Sample 2",
        cols: [[4, 10], [2, 5, 20], [12, 13, 16, 17]],
        expected: [2, 4, 5, 10, 12, 13, 16, 17, 20],
      },
      {
        label: "Sample 3",
        cols: [[2, 4, 5], [1, 5], [5, 7, 8]],
        expected: [1, 2, 4, 5, 5, 5, 7, 8],
      },
      {
        label: "Edge single column",
        cols: [[1, 3, 9]],
        expected: [1, 3, 9],
      },
      {
        label: "Edge uneven columns",
        cols: [[100], [0, 1, 2, 3], [0], [50, 60]],
        expected: [0, 0, 1, 2, 3, 50, 60, 100],
      },
      {
        label: "Edge empty",
        cols: [],
        expected: [],
      },
    ],
    cppMain: (cases) => `
    auto runCase = [&](const vector<vector<int>>& cols) {
        ListNode* head = nullptr;
        ListNode* prevCol = nullptr;
        for (const auto& col : cols) {
            ListNode* colHead = new ListNode(col[0]);
            ListNode* cur = colHead;
            for (size_t i = 1; i < col.size(); ++i) {
                cur->child = new ListNode(col[i]);
                cur = cur->child;
            }
            if (head == nullptr) head = colHead;
            else prevCol->next = colHead;
            prevCol = colHead;
        }
        Solution sol;
        ListNode* res = sol.flattenLinkedList(head);
        bool ok = (res == head);
        vector<int> vals;
        for (ListNode* p = res; p != nullptr; p = p->child) {
            if (p->next != nullptr) ok = false;
            vals.push_back(p->val);
        }
        cout << "{\\"ok\\":" << (ok ? "true" : "false") << ",\\"vals\\":[";
        for (size_t i = 0; i < vals.size(); ++i) cout << (i ? "," : "") << vals[i];
        cout << "]}\\n";
    };
` + cases.map((c) => `    runCase(${cpp2D(c.cols)});`).join("\n"),
    javaMain: (cases) => cases.map((c) => `
        {
            int[][] cols = ${java2D(c.cols)};
            ListNode head = null, prevCol = null;
            for (int[] col : cols) {
                ListNode colHead = new ListNode(col[0]);
                ListNode cur = colHead;
                for (int j = 1; j < col.length; j++) {
                    cur.child = new ListNode(col[j]);
                    cur = cur.child;
                }
                if (head == null) head = colHead;
                else prevCol.next = colHead;
                prevCol = colHead;
            }
            Solution sol = new Solution();
            ListNode res = sol.flattenLinkedList(head);
            boolean ok = true;
            List<Integer> vals = new ArrayList<>();
            for (ListNode p = res; p != null; p = p.child) {
                if (p.next != null) ok = false;
                vals.add(p.val);
            }
            StringBuilder sb = new StringBuilder();
            sb.append("{\\"ok\\":").append(ok).append(",\\"vals\\":[");
            for (int j = 0; j < vals.size(); j++) {
                if (j > 0) sb.append(",");
                sb.append(vals.get(j));
            }
            sb.append("]}");
            System.out.println(sb.toString());
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual.ok === true && JSON.stringify(actual.vals) === JSON.stringify(c.expected),
  },

  // #203
  {
    id: "sort-ll",
    cases: [
      { label: "Sample 1", nums: [5, 6, 1, 2, 1], expected: [1, 1, 2, 5, 6] },
      { label: "Sample 2", nums: [6, 5, -1, -2, -3], expected: [-3, -2, -1, 5, 6] },
      { label: "Sample 3", nums: [-1, -2, -3, -1], expected: [-3, -2, -1, -1] },
      { label: "Edge empty", nums: [], expected: [] },
      { label: "Edge single", nums: [42], expected: [42] },
      { label: "Edge two reversed", nums: [10, -10], expected: [-10, 10] },
      { label: "Edge sorted", nums: [1, 2, 3, 4], expected: [1, 2, 3, 4] },
    ],
    cppMain: (cases) => `
    auto runCase = [&](const vector<int>& nums) {
        ListNode d(0); ListNode* t = &d;
        for (int v : nums) { t->next = new ListNode(v); t = t->next; }
        Solution sol;
        ListNode* res = sol.sortList(d.next);
        cout << "[";
        bool first = true;
        for (ListNode* p = res; p != nullptr; p = p->next) {
            cout << (first ? "" : ",") << p->val;
            first = false;
        }
        cout << "]\\n";
    };
` + cases.map((c) => `    runCase(${cpp1D(c.nums)});`).join("\n"),
    javaMain: (cases) => cases.map((c) => `
        {
            int[] nums = ${java1D(c.nums)};
            ListNode d = new ListNode(0), t = d;
            for (int v : nums) { t.next = new ListNode(v); t = t.next; }
            Solution sol = new Solution();
            ListNode res = sol.sortList(d.next);
            StringBuilder sb = new StringBuilder("[");
            boolean first = true;
            for (ListNode p = res; p != null; p = p.next) {
                if (!first) sb.append(",");
                sb.append(p.val);
                first = false;
            }
            sb.append("]");
            System.out.println(sb.toString());
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #204
  {
    id: "clone-a-ll-with-random-and-next-pointer",
    cases: [
      { label: "Sample 1", spec: [[1, -1], [2, 0], [3, 4], [4, 1], [5, 2]] },
      { label: "Sample 2", spec: [[5, -1], [3, -1], [2, 1], [1, 1]] },
      { label: "Sample 3", spec: [[-1, -1], [-2, -1], [-3, -1], [10, -1]] },
      { label: "Edge self-random 1 node", spec: [[7, 0]] },
      { label: "Edge mutual random cycle", spec: [[10, 1], [20, 0]] },
      { label: "Edge empty", spec: [] },
    ],
    cppMain: (cases) => `
    auto runCase = [&](const vector<vector<int>>& spec) {
        int n = (int)spec.size();
        vector<ListNode*> orig(n, nullptr);
        unordered_set<ListNode*> origSet;
        for (int i = 0; i < n; ++i) {
            orig[i] = new ListNode(spec[i][0]);
            origSet.insert(orig[i]);
        }
        for (int i = 0; i + 1 < n; ++i) orig[i]->next = orig[i + 1];
        for (int i = 0; i < n; ++i) {
            if (spec[i][1] >= 0) orig[i]->random = orig[spec[i][1]];
        }
        Solution sol;
        ListNode* res = sol.copyRandomList(n == 0 ? nullptr : orig[0]);
        bool deepOk = true;
        // Verify original list remained completely intact
        for (int i = 0; i < n; ++i) {
            if (orig[i]->next != (i + 1 < n ? orig[i + 1] : nullptr)) deepOk = false;
            if (orig[i]->random != (spec[i][1] >= 0 ? orig[spec[i][1]] : nullptr)) deepOk = false;
        }
        vector<ListNode*> copies;
        unordered_map<ListNode*, int> copyIdx;
        for (ListNode* p = res; p != nullptr && (int)copies.size() <= n + 2; p = p->next) {
            if (origSet.count(p) || copyIdx.count(p)) { deepOk = false; break; }
            copyIdx[p] = (int)copies.size();
            copies.push_back(p);
        }
        if ((int)copies.size() != n) deepOk = false;
        cout << "{\\"ok\\":" << (deepOk ? "true" : "false") << ",\\"out\\":[";
        for (int i = 0; i < (int)copies.size(); ++i) {
            int rIdx = -1;
            if (copies[i]->random != nullptr) {
                rIdx = copyIdx.count(copies[i]->random) ? copyIdx[copies[i]->random] : -999;
            }
            cout << (i ? "," : "") << "[" << copies[i]->val << "," << rIdx << "]";
        }
        cout << "]}\\n";
    };
` + cases.map((c) => `    runCase(${cpp2D(c.spec)});`).join("\n"),
    javaMain: (cases) => cases.map((c) => `
        {
            int[][] spec = ${java2D(c.spec)};
            int n = spec.length;
            ListNode[] orig = new ListNode[n];
            HashSet<ListNode> origSet = new HashSet<>();
            for (int i = 0; i < n; i++) {
                orig[i] = new ListNode(spec[i][0]);
                origSet.add(orig[i]);
            }
            for (int i = 0; i + 1 < n; i++) orig[i].next = orig[i + 1];
            for (int i = 0; i < n; i++) {
                if (spec[i][1] >= 0) orig[i].random = orig[spec[i][1]];
            }
            Solution sol = new Solution();
            ListNode res = sol.copyRandomList(n == 0 ? null : orig[0]);
            boolean deepOk = true;
            for (int i = 0; i < n; i++) {
                if (orig[i].next != (i + 1 < n ? orig[i + 1] : null)) deepOk = false;
                if (orig[i].random != (spec[i][1] >= 0 ? orig[spec[i][1]] : null)) deepOk = false;
            }
            List<ListNode> copies = new ArrayList<>();
            HashMap<ListNode, Integer> copyIdx = new HashMap<>();
            for (ListNode p = res; p != null && copies.size() <= n + 2; p = p.next) {
                if (origSet.contains(p) || copyIdx.containsKey(p)) { deepOk = false; break; }
                copyIdx.put(p, copies.size());
                copies.add(p);
            }
            if (copies.size() != n) deepOk = false;
            StringBuilder sb = new StringBuilder();
            sb.append("{\\"ok\\":").append(deepOk).append(",\\"out\\":[");
            for (int i = 0; i < copies.size(); i++) {
                if (i > 0) sb.append(",");
                int rIdx = -1;
                if (copies.get(i).random != null) {
                    rIdx = copyIdx.getOrDefault(copies.get(i).random, -999);
                }
                sb.append("[").append(copies.get(i).val).append(",").append(rIdx).append("]");
            }
            sb.append("]}");
            System.out.println(sb.toString());
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual.ok === true && JSON.stringify(actual.out) === JSON.stringify(c.spec),
  },

  // #205
  {
    id: "delete-all-occurrences-of-a-key-in-dll",
    cases: [
      { label: "Sample 1", nums: [1, 2, 3, 1, 4], target: 1, expected: [2, 3, 4] },
      { label: "Sample 2", nums: [2, 3, -1, 4, 2], target: 2, expected: [3, -1, 4] },
      { label: "Sample 3 (all deleted)", nums: [7, 7, 7, 7], target: 7, expected: [] },
      { label: "Edge consecutive head/mid/tail", nums: [5, 5, 1, 5, 5, 2, 5], target: 5, expected: [1, 2] },
      { label: "Edge not present", nums: [1, 2, 3], target: 9, expected: [1, 2, 3] },
      { label: "Edge empty", nums: [], target: 1, expected: [] },
    ],
    cppMain: (cases) => `
    auto runCase = [&](const vector<int>& nums, int target) {
        ListNode* head = nullptr;
        ListNode* tail = nullptr;
        for (int v : nums) {
            ListNode* n = new ListNode(v);
            if (!head) head = tail = n;
            else { tail->next = n; n->prev = tail; tail = n; }
        }
        Solution sol;
        ListNode* res = sol.deleteAllOccurrences(head, target);
        bool dllOk = true;
        vector<int> fwd, bwd;
        ListNode* last = nullptr;
        if (res != nullptr && res->prev != nullptr) dllOk = false;
        for (ListNode* p = res; p != nullptr; p = p->next) {
            if (p->next != nullptr && p->next->prev != p) dllOk = false;
            fwd.push_back(p->val);
            last = p;
        }
        for (ListNode* p = last; p != nullptr; p = p->prev) bwd.push_back(p->val);
        reverse(bwd.begin(), bwd.end());
        if (fwd != bwd) dllOk = false;
        cout << "{\\"ok\\":" << (dllOk ? "true" : "false") << ",\\"vals\\":[";
        for (size_t i = 0; i < fwd.size(); ++i) cout << (i ? "," : "") << fwd[i];
        cout << "]}\\n";
    };
` + cases.map((c) => `    runCase(${cpp1D(c.nums)}, ${c.target});`).join("\n"),
    javaMain: (cases) => cases.map((c) => `
        {
            int[] nums = ${java1D(c.nums)};
            ListNode head = null, tail = null;
            for (int v : nums) {
                ListNode n = new ListNode(v);
                if (head == null) head = tail = n;
                else { tail.next = n; n.prev = tail; tail = n; }
            }
            Solution sol = new Solution();
            ListNode res = sol.deleteAllOccurrences(head, ${c.target});
            boolean dllOk = true;
            List<Integer> fwd = new ArrayList<>(), bwd = new ArrayList<>();
            ListNode last = null;
            if (res != null && res.prev != null) dllOk = false;
            for (ListNode p = res; p != null; p = p.next) {
                if (p.next != null && p.next.prev != p) dllOk = false;
                fwd.add(p.val);
                last = p;
            }
            for (ListNode p = last; p != null; p = p.prev) bwd.add(p.val);
            Collections.reverse(bwd);
            if (!fwd.equals(bwd)) dllOk = false;
            StringBuilder sb = new StringBuilder();
            sb.append("{\\"ok\\":").append(dllOk).append(",\\"vals\\":[");
            for (int j = 0; j < fwd.size(); j++) {
                if (j > 0) sb.append(",");
                sb.append(fwd.get(j));
            }
            sb.append("]}");
            System.out.println(sb.toString());
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual.ok === true && JSON.stringify(actual.vals) === JSON.stringify(c.expected),
  },

  // #206
  {
    id: "remove-duplicated-from-sorted-dll",
    cases: [
      { label: "Sample 1", nums: [1, 1, 3, 3, 4, 5], expected: [1, 3, 4, 5] },
      { label: "Sample 2", nums: [1, 1, 1, 1, 1, 2], expected: [1, 2] },
      { label: "Sample 3", nums: [1, 2, 3], expected: [1, 2, 3] },
      { label: "Edge all equal", nums: [7, 7, 7], expected: [7] },
      { label: "Edge trailing dups + negatives", nums: [-5, -5, -1, 0, 0, 4, 4, 4], expected: [-5, -1, 0, 4] },
      { label: "Edge single", nums: [9], expected: [9] },
    ],
    cppMain: (cases) => `
    auto runCase = [&](const vector<int>& nums) {
        ListNode* head = nullptr;
        ListNode* tail = nullptr;
        for (int v : nums) {
            ListNode* n = new ListNode(v);
            if (!head) head = tail = n;
            else { tail->next = n; n->prev = tail; tail = n; }
        }
        Solution sol;
        ListNode* res = sol.removeDuplicates(head);
        bool dllOk = true;
        vector<int> fwd, bwd;
        ListNode* last = nullptr;
        if (res != nullptr && res->prev != nullptr) dllOk = false;
        for (ListNode* p = res; p != nullptr; p = p->next) {
            if (p->next != nullptr && p->next->prev != p) dllOk = false;
            fwd.push_back(p->val);
            last = p;
        }
        for (ListNode* p = last; p != nullptr; p = p->prev) bwd.push_back(p->val);
        reverse(bwd.begin(), bwd.end());
        if (fwd != bwd) dllOk = false;
        cout << "{\\"ok\\":" << (dllOk ? "true" : "false") << ",\\"vals\\":[";
        for (size_t i = 0; i < fwd.size(); ++i) cout << (i ? "," : "") << fwd[i];
        cout << "]}\\n";
    };
` + cases.map((c) => `    runCase(${cpp1D(c.nums)});`).join("\n"),
    javaMain: (cases) => cases.map((c) => `
        {
            int[] nums = ${java1D(c.nums)};
            ListNode head = null, tail = null;
            for (int v : nums) {
                ListNode n = new ListNode(v);
                if (head == null) head = tail = n;
                else { tail.next = n; n.prev = tail; tail = n; }
            }
            Solution sol = new Solution();
            ListNode res = sol.removeDuplicates(head);
            boolean dllOk = true;
            List<Integer> fwd = new ArrayList<>(), bwd = new ArrayList<>();
            ListNode last = null;
            if (res != null && res.prev != null) dllOk = false;
            for (ListNode p = res; p != null; p = p.next) {
                if (p.next != null && p.next.prev != p) dllOk = false;
                fwd.add(p.val);
                last = p;
            }
            for (ListNode p = last; p != null; p = p.prev) bwd.add(p.val);
            Collections.reverse(bwd);
            if (!fwd.equals(bwd)) dllOk = false;
            StringBuilder sb = new StringBuilder();
            sb.append("{\\"ok\\":").append(dllOk).append(",\\"vals\\":[");
            for (int j = 0; j < fwd.size(); j++) {
                if (j > 0) sb.append(",");
                sb.append(fwd.get(j));
            }
            sb.append("]}");
            System.out.println(sb.toString());
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual.ok === true && JSON.stringify(actual.vals) === JSON.stringify(c.expected),
  },

  // #207
  {
    id: "find-pairs-with-given-sum-in-doubly-linked-list",
    cases: [
      { label: "Sample 1", nums: [1, 2, 4, 5, 6, 8, 9], target: 7, expected: [[1, 6], [2, 5]] },
      { label: "Sample 2", nums: [1, 5, 6], target: 6, expected: [[1, 5]] },
      { label: "Sample 3", nums: [2, 3, 5, 9], target: 12, expected: [[3, 9]] },
      { label: "Sample none", nums: [1, 2, 3, 4], target: 10, expected: [] },
      { label: "Edge adjacent cross", nums: [1, 2, 3, 4], target: 5, expected: [[1, 4], [2, 3]] },
      { label: "Edge single node", nums: [5], target: 5, expected: [] },
      { label: "Edge empty", nums: [], target: 5, expected: [] },
    ],
    cppMain: (cases) => `
    auto runCase = [&](const vector<int>& nums, int target) {
        ListNode* head = nullptr;
        ListNode* tail = nullptr;
        for (int v : nums) {
            ListNode* n = new ListNode(v);
            if (!head) head = tail = n;
            else { tail->next = n; n->prev = tail; tail = n; }
        }
        Solution sol;
        auto res = sol.findPairsWithGivenSum(head, target);
        cout << "[";
        for (size_t i = 0; i < res.size(); ++i) {
            cout << (i ? "," : "") << "[" << res[i][0] << "," << res[i][1] << "]";
        }
        cout << "]\\n";
    };
` + cases.map((c) => `    runCase(${cpp1D(c.nums)}, ${c.target});`).join("\n"),
    javaMain: (cases) => cases.map((c) => `
        {
            int[] nums = ${java1D(c.nums)};
            ListNode head = null, tail = null;
            for (int v : nums) {
                ListNode n = new ListNode(v);
                if (head == null) head = tail = n;
                else { tail.next = n; n.prev = tail; tail = n; }
            }
            Solution sol = new Solution();
            List<List<Integer>> res = sol.findPairsWithGivenSum(head, ${c.target});
            StringBuilder sb = new StringBuilder("[");
            for (int j = 0; j < res.size(); j++) {
                if (j > 0) sb.append(",");
                sb.append("[").append(res.get(j).get(0)).append(",").append(res.get(j).get(1)).append("]");
            }
            sb.append("]");
            System.out.println(sb.toString());
        }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #208
  {
    id: "check-if-the-i-th-bit-is-set-or-not",
    cases: [
      { label: "Sample 1 (5, 0)", n: 5, i: 0, expected: true },
      { label: "Sample 2 (10, 1)", n: 10, i: 1, expected: true },
      { label: "Sample 3 (16, 3)", n: 16, i: 3, expected: false },
      { label: "Case 255 bit 7", n: 255, i: 7, expected: true },
      { label: "Edge i=31 (no UB)", n: 1, i: 31, expected: false },
      { label: "Edge 2^30 bit 30", n: 1073741824, i: 30, expected: true },
      { label: "Edge 10^9 bit 0", n: 1000000000, i: 0, expected: false },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c) => `    cout << (sol.checkIthBit(${c.n}, ${c.i}) ? "true" : "false") << "\\n";`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c) => `        System.out.println(sol.checkIthBit(${c.n}, ${c.i}));`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #209
  {
    id: "check-if-a-number-is-odd-or-not",
    cases: [
      { label: "Sample 1 (7)", n: 7, expected: true },
      { label: "Sample 2 (0)", n: 0, expected: false },
      { label: "Sample 3 (10000)", n: 10000, expected: false },
      { label: "Edge 1", n: 1, expected: true },
      { label: "Edge 9999", n: 9999, expected: true },
      { label: "Edge 2", n: 2, expected: false },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c) => `    cout << (sol.isOdd(${c.n}) ? "true" : "false") << "\\n";`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c) => `        System.out.println(sol.isOdd(${c.n}));`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #210
  {
    id: "check-if-a-number-is-power-of-2-or-not",
    cases: [
      { label: "Sample 1 (1)", n: 1, expected: true },
      { label: "Sample 2 (16)", n: 16, expected: true },
      { label: "Sample 3 (-8)", n: -8, expected: false },
      { label: "Case 3", n: 3, expected: false },
      { label: "Edge 0", n: 0, expected: false },
      { label: "Edge 2^30", n: 1073741824, expected: true },
      { label: "Edge INT_MAX", n: 2147483647, expected: false },
      { label: "Edge INT_MIN", n: -2147483648, expected: false },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c) => `    cout << (sol.isPowerOfTwo(${cppIntLiteral(c.n)}) ? "true" : "false") << "\\n";`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c) => `        System.out.println(sol.isPowerOfTwo(${c.n}));`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #211
  {
    id: "count-the-number-of-set-bits",
    cases: [
      { label: "Sample 1 (5)", n: 5, expected: 2 },
      { label: "Sample 2 (15)", n: 15, expected: 4 },
      { label: "Sample 3 (32)", n: 32, expected: 1 },
      { label: "Case 123456789", n: 123456789, expected: popcount32(123456789) },
      { label: "Edge 0", n: 0, expected: 0 },
      { label: "Edge 10^9", n: 1000000000, expected: popcount32(1000000000) },
      { label: "Edge 2^30 - 1", n: 1073741823, expected: 30 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c) => `    cout << sol.countSetBits(${c.n}) << "\\n";`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c) => `        System.out.println(sol.countSetBits(${c.n}));`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #212
  {
    id: "set-the-rightmost-unset-bit",
    cases: [
      { label: "Sample 1 (10)", n: 10, expected: 11 },
      { label: "Sample 2 (13)", n: 13, expected: 15 },
      { label: "Sample 3 (8)", n: 8, expected: 9 },
      { label: "Edge 7 (0111 -> 1111)", n: 7, expected: 15 },
      { label: "Edge 1 (1 -> 3)", n: 1, expected: 3 },
      { label: "Edge 10^9", n: 1000000000, expected: 1000000001 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c) => `    cout << sol.setRightmostUnsetBit(${c.n}) << "\\n";`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c) => `        System.out.println(sol.setRightmostUnsetBit(${c.n}));`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #213
  {
    id: "swap-two-numbers",
    cases: [
      { label: "Sample 1 (5, 10)", a: 5, b: 10, expected: [10, 5] },
      { label: "Sample 2 (-100, -200)", a: -100, b: -200, expected: [-200, -100] },
      { label: "Sample 3 (0, 99)", a: 0, b: 99, expected: [99, 0] },
      { label: "Case (-7, 3)", a: -7, b: 3, expected: [3, -7] },
      { label: "Edge (+/- 10^9)", a: 1000000000, b: -1000000000, expected: [-1000000000, 1000000000] },
      { label: "Edge equal (42, 42)", a: 42, b: 42, expected: [42, 42] },
    ],
    cppMain: (cases) => `
    Solution sol;
    int selfX = 77;
    sol.swap(selfX, selfX);
    if (selfX != 77) { cerr << "Self-alias failed!\\n"; return 1; }
` +
      cases.map((c, i) => `    { int a${i} = ${c.a}, b${i} = ${c.b}; sol.swap(a${i}, b${i}); cout << "[" << a${i} << "," << b${i} << "]\\n"; }`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c, i) => `        { int[] r${i} = sol.swap(${c.a}, ${c.b}); System.out.println("[" + r${i}[0] + "," + r${i}[1] + "]"); }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => JSON.stringify(actual) === JSON.stringify(c.expected),
  },

  // #214
  {
    id: "minimum-bit-flips-to-convert-number",
    cases: [
      { label: "Sample 1 (10 -> 7)", s: 10, g: 7, expected: 3 },
      { label: "Sample 2 (3 -> 4)", s: 3, g: 4, expected: 3 },
      { label: "Sample 3 (1 -> 7)", s: 1, g: 7, expected: 2 },
      { label: "Case (7 -> 15)", s: 7, g: 15, expected: 1 },
      { label: "Edge equal (42 -> 42)", s: 42, g: 42, expected: 0 },
      { label: "Edge (1 -> 10^9)", s: 1, g: 1000000000, expected: popcount32(1 ^ 1000000000) },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c) => `    cout << sol.minBitsFlip(${c.s}, ${c.g}) << "\\n";`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c) => `        System.out.println(sol.minBitsFlip(${c.s}, ${c.g}));`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #215
  {
    id: "single-number---i",
    cases: [
      { label: "Sample 1", nums: [1, 2, 2, 4, 3, 1, 4], expected: 3 },
      { label: "Sample 2", nums: [5], expected: 5 },
      { label: "Sample 3", nums: [1, 3, 10, 3, 5, 1, 5], expected: 10 },
      { label: "Edge zero unique", nums: [-300000, 0, -300000], expected: 0 },
      { label: "Edge negative unique", nums: [-10, -20, -10], expected: -20 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c, i) => `    { vector<int> a${i} = ${cpp1D(c.nums)}; cout << sol.singleNumber(a${i}) << "\\n"; }`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c, i) => `        { int[] a${i} = ${java1D(c.nums)}; System.out.println(sol.singleNumber(a${i})); }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },

  // #216
  {
    id: "single-number---ii",
    cases: [
      { label: "Sample 1", nums: [2, 2, 2, 3], expected: 3 },
      { label: "Sample 2", nums: [1, 0, 3, 0, 1, 1, 3, 3, 10, 0], expected: 10 },
      { label: "Sample 3", nums: [5, 0, 1, 10, 1, 1, 5, 5, 10, 10], expected: 0 },
      { label: "Case 3", nums: [1, 1, 1, 2, 3, 3, 3, 5, 5, 5], expected: 2 },
      { label: "Edge INT_MIN unique", nums: [7, 7, 7, -2147483648], expected: -2147483648 },
      { label: "Edge INT_MIN tripled + neg", nums: [-2147483648, -2147483648, -2147483648, -99], expected: -99 },
      { label: "Edge INT_MAX unique", nums: [0, 0, 0, 2147483647], expected: 2147483647 },
      { label: "Edge single INT_MIN", nums: [-2147483648], expected: -2147483648 },
    ],
    cppMain: (cases) =>
      `    Solution sol;\n` +
      cases.map((c, i) => `    { vector<int> a${i} = ${cpp1D(c.nums)}; cout << sol.singleNumber(a${i}) << "\\n"; }`).join("\n"),
    javaMain: (cases) =>
      `        Solution sol = new Solution();\n` +
      cases.map((c, i) => `        { int[] a${i} = ${java1D(c.nums)}; System.out.println(sol.singleNumber(a${i})); }`).join("\n"),
    parse: parseJsonLines,
    check: (c, actual) => actual === c.expected,
  },
];

function getJavaNodeDefForId(id) {
  if (id === "flattening-of-ll") return JAVA_CHILD_NODE;
  if (id === "clone-a-ll-with-random-and-next-pointer") return JAVA_RANDOM_NODE;
  if (
    id === "delete-all-occurrences-of-a-key-in-dll" ||
    id === "remove-duplicated-from-sorted-dll" ||
    id === "find-pairs-with-given-sum-in-doubly-linked-list"
  ) {
    return JAVA_DLL_NODE;
  }
  if (
    id === "find-the-starting-point-in-ll" ||
    id === "length-of-loop-in-ll" ||
    id === "reverse-ll-in-group-of-given-size-k" ||
    id === "rotate-a-ll" ||
    id === "merge-sorted-lists-" ||
    id === "sort-ll"
  ) {
    return JAVA_SLL_NODE;
  }
  return "";
}

function runVerification() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "dsa-batch11-"));
  const failures = [];
  let totalProblems = 0;
  let totalImplRuns = 0;
  let totalCaseAssertions = 0;

  try {
    for (const spec of SPECS) {
      const problem = byId.get(spec.id);
      if (!problem) {
        failures.push(`Missing problem in DSA_BATCH_11: ${spec.id}`);
        continue;
      }
      totalProblems++;
      const prevFailureCount = failures.length;
      const javaNodeDef = getJavaNodeDefForId(spec.id);
      const safeTag = spec.id.replace(/[^a-zA-Z0-9]/g, "_");
      const extraCppIncludes = spec.id === "find-the-starting-point-in-ll" || spec.id === "reverse-ll-in-group-of-given-size-k" || spec.id === "delete-all-occurrences-of-a-key-in-dll" || spec.id === "remove-duplicated-from-sorted-dll"
        ? "#include <algorithm>\n"
        : "";

      const targets = [
        {
          key: "bruteCpp",
          run: () => compileAndRunCpp(workDir, `${safeTag}_brute`, problem.bruteForce.code.cpp, spec.cppMain(spec.cases), extraCppIncludes),
        },
        {
          key: "optCpp",
          run: () => compileAndRunCpp(workDir, `${safeTag}_opt`, problem.optimized.code.cpp, spec.cppMain(spec.cases), extraCppIncludes),
        },
        {
          key: "bruteJava",
          run: () => compileAndRunJava(workDir, `${safeTag}_brute`, problem.bruteForce.code.java, spec.javaMain(spec.cases), javaNodeDef),
        },
        {
          key: "optJava",
          run: () => compileAndRunJava(workDir, `${safeTag}_opt`, problem.optimized.code.java, spec.javaMain(spec.cases), javaNodeDef),
        },
      ];

      if (Array.isArray(problem.intermediateApproaches)) {
        problem.intermediateApproaches.forEach((mid, idx) => {
          targets.push({
            key: `mid${idx}Cpp`,
            run: () => compileAndRunCpp(workDir, `${safeTag}_mid${idx}`, mid.code.cpp, spec.cppMain(spec.cases), extraCppIncludes),
          });
          targets.push({
            key: `mid${idx}Java`,
            run: () => compileAndRunJava(workDir, `${safeTag}_mid${idx}`, mid.code.java, spec.javaMain(spec.cases), javaNodeDef),
          });
        });
      }

      const outputsByTarget = {};
      for (const t of targets) {
        try {
          const stdout = t.run();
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

      if (Object.keys(outputsByTarget).length === targets.length) {
        const ref = outputsByTarget.bruteCpp;
        for (const t of targets) {
          if (t.key === "bruteCpp") continue;
          for (let i = 0; i < spec.cases.length; i++) {
            const a = ref[i];
            const b = outputsByTarget[t.key][i];
            if (JSON.stringify(a) !== JSON.stringify(b)) {
              failures.push(
                `[${spec.id}] Equivalence mismatch bruteCpp vs ${t.key} on "${spec.cases[i].label}": ${JSON.stringify(a)} vs ${JSON.stringify(b)}`
              );
            }
          }
        }
      }

      if (failures.length === prevFailureCount) {
        console.log(
          `PASS #${problem.sequenceNumber} ${spec.id} (${spec.cases.length} cases x ${targets.length} impls)`
        );
      } else {
        console.error(`FAIL #${problem.sequenceNumber} ${spec.id}`);
      }
    }
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }

  if (failures.length > 0) {
    console.error(`\nBatch 11 verification FAILED (${failures.length} issues):`);
    for (const f of failures) console.error(" -", f);
    process.exit(1);
  }

  console.log(
    `\nBatch 11 verification PASSED: ${totalProblems} problems, ${totalImplRuns} compiled/executed implementations, ${totalCaseAssertions} test assertions.`
  );
}

runVerification();
