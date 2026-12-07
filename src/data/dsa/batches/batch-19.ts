import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_19: DSACodingProblem[] = [
  {
    id: "find-eventual-safe-states",
    sequenceNumber: 355,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems",
    topicTitle: "Hard Problems",
    title: "Find eventual safe states",
    difficulty: "Pro",
    topicTags: ["Graphs"],
    patternTags: ["Topological Ordering"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/find-eventual-safe-states",
      leetcodeUrl: "https://leetcode.com/problems/find-eventual-safe-states/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/find-eventual-safe-states",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a directed graph with V vertices labeled from 0 to V - 1 represented by an adjacency list adj, where adj[i] lists all directed neighbors of node i, identify every eventual safe node. A terminal node has no outgoing edges, and a node is safe if every possible path starting at it terminates at a terminal node. Return all safe nodes sorted in ascending order.",
      inputFormat:
        "An integer V denoting the number of vertices and an adjacency structure adj where adj[i] lists outgoing neighbors of vertex i.",
      outputFormat:
        "Return an array of all eventual safe vertex indices in strictly ascending order.",
      constraints: [
        "1 <= V <= 10^4",
        "0 <= adj[i].length <= V",
        "0 <= adj[i][j] <= V - 1",
        "adj[i] is sorted in strictly increasing order",
        "Self-loops and cycles may exist; total edges in [1, 4 * 10^4]",
      ],
      examples: [
        {
          input: "V = 4, adj = [[1], [2], [0, 3], []]",
          output: "[3]",
          explanation:
            "Node 3 has no outgoing edges so it is terminal and safe. Nodes 0, 1, and 2 participate in the cycle 0 -> 1 -> 2 -> 0, so a path from any of them can loop forever.",
        },
        {
          input: "V = 7, adj = [[1, 2], [2, 3], [5], [0], [5], [], []]",
          output: "[2, 4, 5, 6]",
          explanation:
            "Nodes 5 and 6 are terminal. Every path from 2 and 4 ends at 5. Nodes 0, 1, and 3 can cycle via 0 -> 1 -> 3 -> 0.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> eventualSafeNodes(int V, vector<int> adj[])` | Java: `public int[] eventualSafeNodes(int V, int[][] adj)`.",
    },
    bruteForce: {
      label: "Per-Vertex Cycle Detection DFS",
      intuition: {
        thinking:
          "A node fails to be safe if and only if at least one directed walk starting from it can enter a cycle (including a self-loop). If we examine each vertex individually, we can simply explore all paths starting at that vertex and test whether any back-edge to the active recursion path occurs.",
        coreIdea:
          "For each vertex `u` from `0` to `V - 1`, run a fresh DFS using a `vis` array (to avoid re-expanding the same DAG subgraph exponentially) and an `onPath` array (to flag active ancestors). If no cycle is reachable from `u`, append `u` to the result.",
        whyItWorks:
          "Every finite directed graph path either reaches a vertex with out-degree 0 or repeats a vertex and enters a cycle. Running a cycle-checking DFS per vertex accurately classifies whether `u` can reach any cycle.",
      },
      visual: {
        title: "Cycle-Reachability DFS on V = 4, adj = [[1], [2], [0, 3], []]",
        caption: "Nodes 0, 1, 2 reach the back-edge 2 -> 0; node 3 terminates immediately.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 360,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 70, y: 55, label: "0", sub: "unsafe", highlight: "warn" },
            { id: "1", x: 180, y: 55, label: "1", sub: "unsafe", highlight: "warn" },
            { id: "2", x: 180, y: 150, label: "2", sub: "back-edge", highlight: "warn" },
            { id: "3", x: 295, y: 150, label: "3", sub: "safe (out=0)", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "1", to: "2", highlight: true },
            { from: "2", to: "0", highlight: true, dashed: true },
            { from: "2", to: "3" },
          ],
        },
        components: [
          {
            label: "Active Path Stack (onPath)",
            desc: "Tracks vertices on the current DFS branch; seeing an `onPath` neighbor proves a cycle is reachable.",
          },
          {
            label: "Terminal Sink (Node 3)",
            desc: "Has zero outgoing neighbors, so DFS returns `false` (no cycle) and marks 3 safe.",
          },
        ],
        walkthroughSteps: [
          "Test u = 0: DFS visits 0 -> 1 -> 2 -> 0, hitting `onPath[0] == true`, so 0 is unsafe.",
          "Test u = 1 and u = 2: fresh DFS from each also reaches the 0 -> 1 -> 2 -> 0 cycle.",
          "Test u = 3: `adj[3]` is empty, DFS finds no cycle, and `3` is added to the safe list.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty result list `safeNodes`.",
          "Define `hasCycle(u, adj, vis, onPath)` that marks `vis[u] = true` and `onPath[u] = true`, recurses on unvisited neighbors, and returns `true` if any neighbor is on `onPath` or recursively finds a cycle.",
          "Clear `onPath[u] = false` before returning `false`.",
          "Loop `u` from `0` to `V - 1`; allocate fresh `vis` and `onPath` arrays and append `u` if `!hasCycle(u, ...)`. Return `safeNodes`.",
        ],
        pseudocode: `function eventualSafeNodes(V, adj):
    res = []
    for u from 0 to V - 1:
        vis = array(V, false)
        onPath = array(V, false)
        if not hasCycle(u, adj, vis, onPath):
            res.append(u)
    return res`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    bool hasCycle(int u, vector<int> adj[], vector<bool>& vis, vector<bool>& onPath) {
        vis[u] = true;
        onPath[u] = true;
        for (int v : adj[u]) {
            if (!vis[v]) {
                if (hasCycle(v, adj, vis, onPath)) return true;
            } else if (onPath[v]) {
                return true;
            }
        }
        onPath[u] = false;
        return false;
    }

public:
    vector<int> eventualSafeNodes(int V, vector<int> adj[]) {
        vector<int> safe;
        for (int u = 0; u < V; ++u) {
            // Re-run cycle detection independently from each candidate vertex
            vector<bool> vis(V, false);
            vector<bool> onPath(V, false);
            if (!hasCycle(u, adj, vis, onPath)) {
                safe.push_back(u);
            }
        }
        return safe;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean hasCycle(int u, int[][] adj, boolean[] vis, boolean[] onPath) {
        vis[u] = true;
        onPath[u] = true;
        for (int v : adj[u]) {
            if (!vis[v]) {
                if (hasCycle(v, adj, vis, onPath)) return true;
            } else if (onPath[v]) {
                return true;
            }
        }
        onPath[u] = false;
        return false;
    }

    public int[] eventualSafeNodes(int V, int[][] adj) {
        List<Integer> safe = new ArrayList<>();
        for (int u = 0; u < V; u++) {
            // Fresh traversal per vertex checks if u can reach any cycle
            boolean[] vis = new boolean[V];
            boolean[] onPath = new boolean[V];
            if (!hasCycle(u, adj, vis, onPath)) {
                safe.add(u);
            }
        }
        int[] res = new int[safe.size()];
        for (int i = 0; i < safe.size(); i++) res[i] = safe.get(i);
        return res;
    }
}`,
        lineByLineNotes: [
          "`vis` prevents exponential branching across diamond subgraphs within a single vertex check, while `onPath` distinguishes active ancestors from previously cleared branches.",
          "Iterating `u` from `0` to `V - 1` naturally produces the safe nodes in ascending order without an extra sort.",
        ],
        equivalenceNote:
          "Both C++ and Java run an identical per-vertex DFS cycle check and collect safe vertex indices in ascending order.",
      },
      complexity: {
        time: "O(V * (V + E))",
        space: "O(V)",
        timeExplanation:
          "Each of the V vertices triggers a DFS that may inspect up to O(V + E) vertices and edges.",
        spaceExplanation:
          "Allocates boolean `vis` and `onPath` arrays of size V plus recursion stack depth up to V.",
      },
    },
    optimized: {
      label: "Reverse Graph + Kahn's Topological BFS",
      intuition: {
        thinking:
          "Instead of asking whether a node can reach a cycle forward, reverse the perspective: terminal nodes (out-degree 0) are definitely safe, and any node whose outgoing edges all lead exclusively to already-proven safe nodes is also safe.",
        coreIdea:
          "Reverse all edges (`u -> v` becomes `v -> u`) and record each vertex's original out-degree as `outdeg[u]`. Run Kahn's BFS starting from all vertices with `outdeg[u] == 0`; whenever a safe node `curr` is popped, decrement `outdeg[prev]` for every predecessor `prev` in the reversed graph and enqueue `prev` if `outdeg[prev]` hits 0.",
        whyItWorks:
          "A node enters the queue if and only if all of its outgoing paths end at safe nodes. Any node on or leading into a cycle keeps `outdeg >= 1` permanently and is never enqueued.",
        bruteForceBottleneck:
          "Starting a fresh DFS from every vertex re-traverses shared subgraphs up to V times, costing O(V * (V + E)).",
        eliminatedWork:
          "Evaluates every edge and vertex at most once by propagating safety backward from terminal sinks.",
        techniqueUsed: "Graph Reversal + Kahn's Algorithm (BFS Topological Sort)",
        comparisonWithBruteForce:
          "Drops time complexity from quadratic-like O(V * (V + E)) to strictly linear O(V + E).",
      },
      visual: {
        title: "Reversed Graph & Out-Degree Propagation on V = 4",
        caption: "Only node 3 starts with outdeg=0; decrementing 2's outdeg leaves outdeg[2]=1 because 2->0 stays trapped.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 360,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 70, y: 55, label: "0", sub: "outdeg=1", highlight: "warn" },
            { id: "1", x: 180, y: 55, label: "1", sub: "outdeg=1", highlight: "warn" },
            { id: "2", x: 180, y: 150, label: "2", sub: "outdeg=2->1", highlight: "accent" },
            { id: "3", x: 295, y: 150, label: "3", sub: "outdeg=0 (safe)", highlight: "success" },
          ],
          edges: [
            { from: "1", to: "0" },
            { from: "2", to: "1" },
            { from: "0", to: "2", dashed: true },
            { from: "3", to: "2", highlight: true },
          ],
        },
        components: [
          {
            label: "Reversed Adjacency List (revAdj)",
            desc: "Stores `v -> u` so popping a safe node `v` immediately notifies all predecessors `u`.",
          },
          {
            label: "Safe Boolean Mask",
            desc: "Marks popped vertices `isSafe[u] = true` so scanning `0 .. V - 1` avoids sorting.",
          },
        ],
        walkthroughSteps: [
          "Compute out-degrees `[1, 1, 2, 0]` and build reversed edges `1->0, 2->1, 0->2, 3->2`.",
          "Enqueue vertex 3 (`outdeg[3] == 0`); mark `isSafe[3] = true`.",
          "Pop 3, inspect reversed neighbor 2: `outdeg[2]` drops from 2 to 1 (still > 0), queue empties.",
          "Collect indices where `isSafe[i] == true` -> `[3]`.",
        ],
      },
      algorithm: {
        steps: [
          "Create `revAdj` of size V and `outdeg` initialized to `adj[u].size()` for each `u`.",
          "For every edge `u -> v`, add `u` to `revAdj[v]`.",
          "Push all vertices `u` with `outdeg[u] == 0` into a queue `q`.",
          "While `q` is non-empty, pop `u`, mark `isSafe[u] = true`, and for each `prev` in `revAdj[u]`, decrement `outdeg[prev]`; if `outdeg[prev] == 0`, push `prev`.",
          "Scan `i` from `0` to `V - 1` and collect all `i` with `isSafe[i] == true`.",
        ],
        pseudocode: `function eventualSafeNodes(V, adj):
    revAdj = list of V empty lists
    outdeg = array(V, 0)
    for u from 0 to V - 1:
        outdeg[u] = length(adj[u])
        for v in adj[u]: revAdj[v].append(u)
    q = queue of all u where outdeg[u] == 0
    isSafe = array(V, false)
    while q not empty:
        u = q.pop()
        isSafe[u] = true
        for p in revAdj[u]:
            outdeg[p] -= 1
            if outdeg[p] == 0: q.push(p)
    return [i for i in 0..V-1 if isSafe[i]]`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> eventualSafeNodes(int V, vector<int> adj[]) {
        vector<vector<int>> revAdj(V);
        vector<int> outdeg(V, 0);
        for (int u = 0; u < V; ++u) {
            outdeg[u] = static_cast<int>(adj[u].size());
            for (int v : adj[u]) {
                revAdj[v].push_back(u);
            }
        }

        queue<int> q;
        for (int u = 0; u < V; ++u) {
            if (outdeg[u] == 0) q.push(u);
        }

        vector<bool> isSafe(V, false);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            isSafe[u] = true;
            for (int prev : revAdj[u]) {
                if (--outdeg[prev] == 0) {
                    q.push(prev);
                }
            }
        }

        vector<int> res;
        for (int u = 0; u < V; ++u) {
            if (isSafe[u]) res.push_back(u);
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] eventualSafeNodes(int V, int[][] adj) {
        List<List<Integer>> revAdj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) revAdj.add(new ArrayList<>());

        int[] outdeg = new int[V];
        for (int u = 0; u < V; u++) {
            outdeg[u] = adj[u].length;
            for (int v : adj[u]) {
                revAdj.get(v).add(u);
            }
        }

        Queue<Integer> q = new ArrayDeque<>();
        for (int u = 0; u < V; u++) {
            if (outdeg[u] == 0) q.offer(u);
        }

        boolean[] isSafe = new boolean[V];
        int safeCount = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            isSafe[u] = true;
            safeCount++;
            for (int prev : revAdj.get(u)) {
                if (--outdeg[prev] == 0) {
                    q.offer(prev);
                }
            }
        }

        int[] res = new int[safeCount];
        int idx = 0;
        for (int u = 0; u < V; u++) {
            if (isSafe[u]) res[idx++] = u;
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Building `revAdj` converts outgoing dependencies into incoming edges from terminal sinks.",
          "Using `isSafe` and collecting in a linear pass `0 .. V - 1` keeps total runtime O(V + E) instead of O(V log V + E).",
        ],
        equivalenceNote:
          "Both C++ and Java construct the exact reversed graph, propagate zero out-degree via a FIFO queue, and emit sorted safe vertices.",
      },
      complexity: {
        time: "O(V + E)",
        space: "O(V + E)",
        timeExplanation:
          "Reversing all E edges takes O(V + E), Kahn's BFS pops each vertex and inspects each reversed edge once, and final collection scans V entries.",
        spaceExplanation:
          "The reversed adjacency list holds E entries and the queue/arrays use O(V) auxiliary space.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Independent DFS cycle check per vertex",
          optimized: "Reversed graph + Kahn's topological BFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(V * (V + E))",
          optimized: "O(V + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No extra reversed adjacency list needed",
          optimized: "Linear time; non-recursive (immune to stack overflow)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Repeats graph traversals across vertices; TLE at V = 10^4",
          optimized: "Requires O(V + E) extra memory for reversed edges",
        },
      ],
      preferableReason:
        "With V up to 10^4 and E up to 4 * 10^4, O(V * (V + E)) exceeds time limits, whereas reversed Kahn's BFS solves the problem in linear O(V + E) time without recursion.",
      tradeoffNote:
        "3-color DFS with a global memoized state array also runs in O(V + E) time using only O(V) extra space, trading recursion stack depth for avoiding the reversed adjacency list.",
    },
    takeaways: {
      keyConcept:
        "A node is eventually safe iff it cannot reach any cycle; in the reversed graph, safe nodes form the exact set reachable by peeling zero-indegree vertices.",
      algorithmicPattern: "Reversed Graph Topological Pruning (Kahn's BFS)",
      commonMistakes: [
        "Confusing `visited` with `onPath` in DFS, which mistakenly treats DAG convergence as a cycle.",
        "Sorting the Kahn's output unnecessarily with O(V log V) when a boolean `isSafe[V]` scan yields ascending order in O(V).",
      ],
      edgeCases: [
        "Self-loops `u -> u` immediately make `u` unsafe (`outdeg[u] >= 1` never drops to 0).",
        "Graphs with zero terminal nodes return an empty array `[]`.",
      ],
      interviewTips: [
        "Explain both the 3-state DFS (0=unvisited, 1=visiting, 2=safe) and reversed Kahn's BFS, highlighting stack-safety of BFS.",
        "Note why `isSafe` filtering preserves sorted output order without sorting.",
      ],
      relatedProblemIds: ["course-schedule-i", "course-schedule-ii", "alient-dictionary"],
    },
  },
  {
    id: "course-schedule-i",
    sequenceNumber: 356,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems",
    topicTitle: "Hard Problems",
    title: "Course Schedule I",
    difficulty: "Pro",
    topicTags: ["Graphs"],
    patternTags: ["Topological Ordering"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/course-schedule-i",
      leetcodeUrl: "https://leetcode.com/problems/course-schedule/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/course-schedule-i",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "There are N courses labeled 0 to N - 1. Given an array arr of prerequisite pairs where arr[i] = [a, b] means course b must be completed before course a, determine whether it is possible to finish every course.",
      inputFormat:
        "An integer N representing total courses and a 2D array arr of [course, prerequisite] pairs.",
      outputFormat:
        "Return true if a valid completion order covering all N courses exists; otherwise return false.",
      constraints: [
        "1 <= N <= 2000",
        "0 <= arr.length <= 5000",
        "arr[i].length == 2",
        "0 <= arr[i][0], arr[i][1] < N",
        "All pairs in arr are unique",
      ],
      examples: [
        {
          input: "N = 4, arr = [[1, 0], [2, 1], [3, 2]]",
          output: "true",
          explanation:
            "Taking courses in order 0 -> 1 -> 2 -> 3 satisfies every prerequisite.",
        },
        {
          input: "N = 4, arr = [[0, 1], [3, 2], [1, 3], [3, 0]]",
          output: "false",
          explanation:
            "Courses 0, 1, and 3 form a directed dependency cycle (0 -> 3 -> 1 -> 0), making completion impossible.",
        },
      ],
      starterSignatureNote:
        "C++: `bool canFinish(int N, vector<vector<int>> arr)` | Java: `public boolean canFinish(int N, int[][] arr)`.",
    },
    bruteForce: {
      label: "Per-Course DFS Cycle Check",
      intuition: {
        thinking:
          "All courses can be finished if and only if the prerequisite dependency graph is acyclic (a DAG). Starting independently from each course lets us test whether its dependency chain ever loops back onto itself.",
        coreIdea:
          "Build directed edges `b -> a` for every `[a, b]`. For each vertex `s` in `0 .. N - 1`, run a fresh DFS with `vis` and `onPath` arrays; if any DFS encounters a vertex already in `onPath`, return `false`.",
        whyItWorks:
          "A finite directed graph admits a linear ordering iff it has no directed cycle. Testing reachability of a back-edge from every vertex guarantees any cycle in any component is detected.",
      },
      visual: {
        title: "Prerequisite Graph Check on N = 4, arr = [[1,0],[2,1],[3,2]]",
        caption: "Edges point from prerequisite b to dependent course a; a linear chain has no back-edges.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 380,
          viewBoxHeight: 150,
          nodes: [
            { id: "0", x: 50, y: 75, label: "0", sub: "prereq", highlight: "success" },
            { id: "1", x: 145, y: 75, label: "1", sub: "needs 0", highlight: "accent" },
            { id: "2", x: 240, y: 75, label: "2", sub: "needs 1", highlight: "accent" },
            { id: "3", x: 335, y: 75, label: "3", sub: "needs 2", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "1", to: "2", highlight: true },
            { from: "2", to: "3", highlight: true },
          ],
        },
        components: [
          {
            label: "Directed Edges (b -> a)",
            desc: "Each pair `[a, b]` adds an arrow from prerequisite `b` to course `a`.",
          },
          {
            label: "Active Recursion Mask (onPath)",
            desc: "Detects back-edges like `0 -> 3 -> 1 -> 0` in cyclic inputs.",
          },
        ],
        walkthroughSteps: [
          "Construct adjacency list: 0 -> [1], 1 -> [2], 2 -> [3], 3 -> [].",
          "Run DFS from 0: visits 0 -> 1 -> 2 -> 3 with no back-edge.",
          "Subsequent DFS runs from 1, 2, 3 also terminate cleanly; return `true`.",
        ],
      },
      algorithm: {
        steps: [
          "Build adjacency list `adj` where `[a, b]` adds directed edge `b -> a`.",
          "For `i` from `0` to `N - 1`, initialize fresh `vis` and `onPath` boolean arrays of size `N`.",
          "Run DFS from `i`; if an active ancestor on `onPath` is reached, return `false` immediately.",
          "If all `N` searches finish without finding a cycle, return `true`.",
        ],
        pseudocode: `function canFinish(N, arr):
    adj = adjacency list of size N
    for [a, b] in arr: adj[b].append(a)
    for i from 0 to N - 1:
        if hasCycle(i, adj, array(N, false), array(N, false)):
            return false
    return true`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    bool hasCycle(int u, const vector<vector<int>>& adj, vector<bool>& vis, vector<bool>& onPath) {
        vis[u] = true;
        onPath[u] = true;
        for (int v : adj[u]) {
            if (!vis[v]) {
                if (hasCycle(v, adj, vis, onPath)) return true;
            } else if (onPath[v]) {
                return true;
            }
        }
        onPath[u] = false;
        return false;
    }

public:
    bool canFinish(int N, vector<vector<int>> arr) {
        vector<vector<int>> adj(N);
        for (const auto& p : arr) {
            adj[p[1]].push_back(p[0]);
        }
        for (int i = 0; i < N; ++i) {
            vector<bool> vis(N, false);
            vector<bool> onPath(N, false);
            if (hasCycle(i, adj, vis, onPath)) return false;
        }
        return true;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean hasCycle(int u, List<List<Integer>> adj, boolean[] vis, boolean[] onPath) {
        vis[u] = true;
        onPath[u] = true;
        for (int v : adj.get(u)) {
            if (!vis[v]) {
                if (hasCycle(v, adj, vis, onPath)) return true;
            } else if (onPath[v]) {
                return true;
            }
        }
        onPath[u] = false;
        return false;
    }

    public boolean canFinish(int N, int[][] arr) {
        List<List<Integer>> adj = new ArrayList<>(N);
        for (int i = 0; i < N; i++) adj.add(new ArrayList<>());
        for (int[] p : arr) {
            adj.get(p[1]).add(p[0]);
        }
        for (int i = 0; i < N; i++) {
            if (hasCycle(i, adj, new boolean[N], new boolean[N])) {
                return false;
            }
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Pair `[a, b]` creates edge `b -> a` so prerequisites point toward unlocked courses.",
          "Resetting `onPath[u] = false` upon backtracking ensures sibling paths joining the same node are not flagged as cycles.",
        ],
        equivalenceNote:
          "Both C++ and Java share identical graph construction and per-vertex DFS cycle detection.",
      },
      complexity: {
        time: "O(N * (N + E))",
        space: "O(N + E)",
        timeExplanation:
          "Running a fresh DFS from each of the N vertices inspects up to O(N + E) edges per vertex.",
        spaceExplanation:
          "The adjacency list holds E edges and each DFS allocates O(N) state and call stack space.",
      },
    },
    optimized: {
      label: "Kahn's Algorithm (BFS Topological Sort)",
      intuition: {
        thinking:
          "Any course with zero remaining prerequisites can be taken immediately. Once taken, it satisfies one prerequisite for each dependent course, potentially freeing new courses to take next.",
        coreIdea:
          "Compute `indegree[a]` for every course while building edges `b -> a`. Enqueue all courses with `indegree == 0`, repeatedly pop a course, increment `completed`, and decrement the in-degree of its neighbors—enqueueing any that reach 0.",
        whyItWorks:
          "Every node outside or upstream of a cycle eventually drops to in-degree 0, whereas nodes inside or downstream of any cycle stay locked with `indegree >= 1`. Thus `completed == N` iff the graph is a DAG.",
        bruteForceBottleneck:
          "Re-running DFS from every vertex duplicates traversals across already-verified acyclic chains.",
        eliminatedWork:
          "Processes each course and each prerequisite edge strictly once in a single BFS pass.",
        techniqueUsed: "Kahn's Algorithm (Indegree Queue Topological Sort)",
        comparisonWithBruteForce:
          "Reduces worst-case runtime from O(N * (N + E)) to optimal O(N + E).",
      },
      visual: {
        title: "Kahn's Indegree Peel on N = 4, arr = [[1,0],[2,1],[3,2]]",
        caption: "Courses unlock sequentially as their prerequisite counts reach zero.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init indegree",
              statusNote: "Queue: [0]",
              cells: [
                { label: "0: indeg=0", highlight: "success" },
                { label: "1: indeg=1" },
                { label: "2: indeg=1" },
                { label: "3: indeg=1" },
              ],
            },
            {
              stepTitle: "Pop 0, then 1",
              statusNote: "completed=2, Queue: [2]",
              cells: [
                { label: "0: done", highlight: "dim" },
                { label: "1: done", highlight: "dim" },
                { label: "2: indeg=0", highlight: "success" },
                { label: "3: indeg=1" },
              ],
            },
            {
              stepTitle: "Pop 2, then 3",
              statusNote: "completed=4 == N -> true",
              cells: [
                { label: "0: done", highlight: "dim" },
                { label: "1: done", highlight: "dim" },
                { label: "2: done", highlight: "dim" },
                { label: "3: done", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Indegree Array",
            desc: "Tracks remaining prerequisites per course (`[0, 1, 1, 1]` initially).",
          },
          {
            label: "Completed Counter",
            desc: "Counts dequeued courses; returns `completed == N` at termination.",
          },
        ],
        walkthroughSteps: [
          "Initialize `indegree = [0, 1, 1, 1]` and enqueue course 0.",
          "Pop 0 (`completed = 1`), decrement `indegree[1]` to 0, enqueue 1.",
          "Continue through 2 and 3; `completed == 4 == N`, so return `true`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize adjacency list `adj` of size `N` and `indegree` array of zeros.",
          "For each pair `[a, b]` in `arr`, append `a` to `adj[b]` and increment `indegree[a]`.",
          "Push all vertices with `indegree[i] == 0` into queue `q`.",
          "Pop `u`, increment `completed`, and for each `v` in `adj[u]`, decrement `indegree[v]`; push `v` if `indegree[v] == 0`.",
          "Return `completed == N`.",
        ],
        pseudocode: `function canFinish(N, arr):
    adj = list of N empty lists
    indegree = array(N, 0)
    for [a, b] in arr:
        adj[b].append(a)
        indegree[a] += 1
    q = queue of i where indegree[i] == 0
    completed = 0
    while q not empty:
        u = q.pop()
        completed += 1
        for v in adj[u]:
            indegree[v] -= 1
            if indegree[v] == 0: q.push(v)
    return completed == N`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    bool canFinish(int N, vector<vector<int>> arr) {
        vector<vector<int>> adj(N);
        vector<int> indegree(N, 0);
        for (const auto& p : arr) {
            adj[p[1]].push_back(p[0]);
            ++indegree[p[0]];
        }

        queue<int> q;
        for (int i = 0; i < N; ++i) {
            if (indegree[i] == 0) q.push(i);
        }

        int completed = 0;
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            ++completed;
            for (int v : adj[u]) {
                if (--indegree[v] == 0) q.push(v);
            }
        }
        return completed == N;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean canFinish(int N, int[][] arr) {
        List<List<Integer>> adj = new ArrayList<>(N);
        for (int i = 0; i < N; i++) adj.add(new ArrayList<>());

        int[] indegree = new int[N];
        for (int[] p : arr) {
            adj.get(p[1]).add(p[0]);
            indegree[p[0]]++;
        }

        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < N; i++) {
            if (indegree[i] == 0) q.offer(i);
        }

        int completed = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            completed++;
            for (int v : adj.get(u)) {
                if (--indegree[v] == 0) q.offer(v);
            }
        }
        return completed == N;
    }
}`,
        lineByLineNotes: [
          "Every edge `[a, b]` increments `indegree[a]`, ensuring `a` cannot be enqueued until `b` is completed.",
          "Counting popped nodes (`completed == N`) directly confirms whether every course was scheduled.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical Kahn's BFS topological sorting in O(N + E) time.",
      },
      complexity: {
        time: "O(N + E)",
        space: "O(N + E)",
        timeExplanation:
          "Each vertex enters the queue at most once and each of the E prerequisite edges is relaxed once.",
        spaceExplanation:
          "Adjacency list stores E edges, while `indegree` and the BFS queue hold at most N vertices.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Per-vertex DFS cycle check",
          optimized: "Kahn's BFS Topological Sort",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * (N + E))",
          optimized: "O(N + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + E)",
          optimized: "O(N + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly answers cycle reachability per course",
          optimized: "Single linear pass; naturally extends to Course Schedule II",
        },
        {
          parameter: "Limitations",
          bruteForce: "Repeated traversals scale poorly as N approaches 2000",
          optimized: "Maintains explicit indegree array alongside adjacency list",
        },
      ],
      preferableReason:
        "Kahn's algorithm runs in linear O(N + E) time, avoids recursion overhead, and directly generalizes to returning a valid schedule.",
      tradeoffNote:
        "Global 3-color DFS also runs in O(N + E) if you prefer recursive cycle detection without an indegree array.",
    },
    takeaways: {
      keyConcept:
        "Finishing all courses is equivalent to verifying that the directed prerequisite graph is a DAG (no directed cycles).",
      algorithmicPattern: "Cycle Detection in Directed Graph / Kahn's BFS",
      commonMistakes: [
        "Reversing edge direction without adjusting whether you check `completed == N` (actually reversing all edges preserves cycles, though edge direction matters once an order is returned).",
        "Using `visited` alone without `onPath` in undirected-style DFS, which creates false positives on diamond DAGs.",
      ],
      edgeCases: [
        "Empty prerequisite list (`arr = []`) always returns `true`.",
        "Self-dependency `[x, x]` creates a 1-node cycle (`indegree[x] >= 1` forever) and returns `false`.",
      ],
      interviewTips: [
        "Clarify whether `arr[i] = [a, b]` means `b -> a` or `a -> b` before writing code.",
        "Mention that Kahn's algorithm simultaneously detects cycles and constructs a valid topological order.",
      ],
      relatedProblemIds: ["course-schedule-ii", "find-eventual-safe-states", "alient-dictionary"],
    },
  },
  {
    id: "course-schedule-ii",
    sequenceNumber: 357,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems",
    topicTitle: "Hard Problems",
    title: "Course Schedule II",
    difficulty: "Pro",
    topicTags: ["Graphs"],
    patternTags: ["Topological Ordering"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/course-schedule-ii",
      leetcodeUrl: "https://leetcode.com/problems/course-schedule-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/course-schedule-ii",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given N courses numbered 0 to N - 1 and prerequisite pairs arr where arr[i] = [a, b] requires taking course b before course a, return an ordering of all N courses that lets you complete them all. If multiple valid orderings exist, return any of them; if no valid ordering exists due to a cycle, return an empty array.",
      inputFormat:
        "An integer N and a 2D array arr of [course, prerequisite] pairs.",
      outputFormat:
        "Return an integer array of length N giving a valid topological schedule, or an empty array if impossible.",
      constraints: [
        "1 <= N <= 2000",
        "0 <= arr.length <= 5000",
        "arr[i].length == 2",
        "0 <= arr[i][0], arr[i][1] < N",
        "All pairs in arr are unique",
      ],
      examples: [
        {
          input: "N = 4, arr = [[1, 0], [2, 1], [3, 2]]",
          output: "[0, 1, 2, 3]",
          explanation:
            "Course 0 has no prerequisites, unlocking 1, which unlocks 2, which unlocks 3.",
        },
        {
          input: "N = 4, arr = [[0, 1], [3, 2], [1, 3], [3, 0]]",
          output: "[]",
          explanation:
            "Courses 0, 1, and 3 form a cycle so no valid schedule exists.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> findOrder(int N, vector<vector<int>> arr)` | Java: `public int[] findOrder(int N, int[][] arr)`.",
    },
    bruteForce: {
      label: "Repeated Zero-Indegree Linear Scan",
      intuition: {
        thinking:
          "Without using a queue to track ready courses, we can still build a valid schedule iteratively: in each round, scan all N courses from 0 to N - 1 to find one unscheduled course whose prerequisites are all satisfied (`indegree == 0`).",
        coreIdea:
          "Maintain `indegree[N]` and `used[N]`. Repeat N times: scan `i = 0 .. N - 1` for the first unused node with `indegree[i] == 0`. If none exists, a cycle blocks progress so return `[]`; otherwise mark `used[i]`, append `i` to `order`, and decrement `indegree` of its neighbors.",
        whyItWorks:
          "Picking any zero-indegree vertex preserves all remaining dependencies. If all N rounds find a vertex, every prerequisite precedes its dependent; if a round stalls, the remaining subgraph has minimum in-degree >= 1 and must contain a cycle.",
      },
      visual: {
        title: "Round-by-Round Zero-Indegree Selection on N = 4",
        caption: "Each round scans 0..3 to pick the next unlocked course.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Round 1: Pick 0",
              statusNote: "order = [0]",
              cells: [
                { label: "0: indeg=0*", highlight: "success" },
                { label: "1: indeg=1->0", highlight: "accent" },
                { label: "2: indeg=1" },
                { label: "3: indeg=1" },
              ],
            },
            {
              stepTitle: "Round 2: Pick 1",
              statusNote: "order = [0, 1]",
              cells: [
                { label: "0: used", highlight: "dim" },
                { label: "1: indeg=0*", highlight: "success" },
                { label: "2: indeg=1->0", highlight: "accent" },
                { label: "3: indeg=1" },
              ],
            },
            {
              stepTitle: "Rounds 3 & 4",
              statusNote: "order = [0, 1, 2, 3]",
              cells: [
                { label: "0: used", highlight: "dim" },
                { label: "1: used", highlight: "dim" },
                { label: "2: used", highlight: "dim" },
                { label: "3: picked", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Linear Indegree Scan",
            desc: "Searches all N vertices every round instead of maintaining a ready queue.",
          },
          {
            label: "Stall Detection",
            desc: "If `pick == -1` in any round, immediately returns an empty array.",
          },
        ],
        walkthroughSteps: [
          "Compute `indegree = [0, 1, 1, 1]` from edges `0->1, 1->2, 2->3`.",
          "Round 1 finds `indegree[0] == 0`, appends 0, decrements `indegree[1]`.",
          "Rounds 2..4 pick 1, 2, 3 in sequence and return `[0, 1, 2, 3]`.",
        ],
      },
      algorithm: {
        steps: [
          "Build adjacency list `adj` (`b -> a`) and compute `indegree[a]++` for all pairs `[a, b]`.",
          "Initialize `used[N] = false` and an empty `order` list.",
          "Loop `step` from `0` to `N - 1`: linearly find `pick` with `!used[pick] && indegree[pick] == 0`.",
          "If no such `pick` exists, return empty `[]`. Otherwise mark `used[pick] = true`, append `pick`, and decrement `indegree[v]` for `v` in `adj[pick]`.",
          "Return `order`.",
        ],
        pseudocode: `function findOrder(N, arr):
    adj = adjacency list of size N
    indegree = array(N, 0)
    for [a, b] in arr:
        adj[b].append(a)
        indegree[a] += 1
    used = array(N, false)
    order = []
    for step from 0 to N - 1:
        pick = first i with not used[i] and indegree[i] == 0
        if pick == -1: return []
        used[pick] = true
        order.append(pick)
        for v in adj[pick]: indegree[v] -= 1
    return order`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> findOrder(int N, vector<vector<int>> arr) {
        vector<vector<int>> adj(N);
        vector<int> indegree(N, 0);
        for (const auto& p : arr) {
            adj[p[1]].push_back(p[0]);
            ++indegree[p[0]];
        }

        vector<bool> used(N, false);
        vector<int> order;
        order.reserve(N);

        for (int step = 0; step < N; ++step) {
            int pick = -1;
            // Brute-force scan across all N vertices to find a ready course
            for (int i = 0; i < N; ++i) {
                if (!used[i] && indegree[i] == 0) {
                    pick = i;
                    break;
                }
            }
            if (pick == -1) return {};
            used[pick] = true;
            order.push_back(pick);
            for (int v : adj[pick]) {
                --indegree[v];
            }
        }
        return order;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] findOrder(int N, int[][] arr) {
        List<List<Integer>> adj = new ArrayList<>(N);
        for (int i = 0; i < N; i++) adj.add(new ArrayList<>());

        int[] indegree = new int[N];
        for (int[] p : arr) {
            adj.get(p[1]).add(p[0]);
            indegree[p[0]]++;
        }

        boolean[] used = new boolean[N];
        int[] order = new int[N];

        for (int step = 0; step < N; step++) {
            int pick = -1;
            // Scan all vertices for one with zero remaining prerequisites
            for (int i = 0; i < N; i++) {
                if (!used[i] && indegree[i] == 0) {
                    pick = i;
                    break;
                }
            }
            if (pick == -1) return new int[0];
            used[pick] = true;
            order[step] = pick;
            for (int v : adj.get(pick)) {
                indegree[v]--;
            }
        }
        return order;
    }
}`,
        lineByLineNotes: [
          "Scanning `0 .. N - 1` naturally breaks ties by picking the smallest-numbered ready course.",
          "Returning an empty array as soon as `pick == -1` cleanly rejects cyclic inputs.",
        ],
        equivalenceNote:
          "Both C++ and Java perform N linear scans over `indegree` and return the deterministic lexicographically-first schedule.",
      },
      complexity: {
        time: "O(N^2 + E)",
        space: "O(N + E)",
        timeExplanation:
          "Each of the N selection steps scans up to N vertices (`O(N^2)`), while edge relaxations total `O(E)`.",
        spaceExplanation:
          "Adjacency list stores E edges and auxiliary arrays hold O(N) elements.",
      },
    },
    optimized: {
      label: "Kahn's Queue-Based Topological Sort",
      intuition: {
        thinking:
          "Instead of scanning all N vertices repeatedly to find which in-degree became 0, we know the only vertices whose in-degree changed are the neighbors of the course we just completed.",
        coreIdea:
          "Maintain a FIFO queue of all courses currently at `indegree == 0`. Whenever decrementing `indegree[v]` reaches 0, push `v` directly into the queue and append popped vertices to `order`. If `order.size() != N`, return `[]`.",
        whyItWorks:
          "Every ready vertex enters the queue exactly once right when its last prerequisite finishes, preserving topological validity while eliminating the O(N) search per step.",
        bruteForceBottleneck:
          "Scanning all N vertices in every step wastes O(N^2) work checking already-used or blocked courses.",
        eliminatedWork:
          "Tracks ready courses explicitly in a queue, touching only affected neighbors on each step.",
        techniqueUsed: "Kahn's Algorithm with FIFO Queue",
        comparisonWithBruteForce:
          "Reduces runtime from O(N^2 + E) to optimal O(N + E).",
      },
      visual: {
        title: "Queue-Driven Schedule on N = 4, arr = [[1,0],[2,1],[3,2]]",
        caption: "Popping a course immediately enqueues newly unlocked dependents.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 380,
          viewBoxHeight: 150,
          nodes: [
            { id: "0", x: 50, y: 75, label: "0", sub: "step 1", highlight: "success" },
            { id: "1", x: 145, y: 75, label: "1", sub: "step 2", highlight: "accent" },
            { id: "2", x: 240, y: 75, label: "2", sub: "step 3", highlight: "accent" },
            { id: "3", x: 335, y: 75, label: "3", sub: "step 4", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "1", to: "2", highlight: true },
            { from: "2", to: "3", highlight: true },
          ],
        },
        components: [
          {
            label: "Ready Queue",
            desc: "Holds only courses whose `indegree` has dropped to 0.",
          },
          {
            label: "Schedule Buffer (order)",
            desc: "Appends each dequeued course; returns empty if `len(order) < N`.",
          },
        ],
        walkthroughSteps: [
          "Push 0 (`indegree[0] == 0`) into the queue.",
          "Pop 0 -> `order = [0]`, decrement `indegree[1]` to 0 -> push 1.",
          "Pop 1 -> 2 -> 3 in order; `order.size() == 4 == N`, return `[0, 1, 2, 3]`.",
        ],
      },
      algorithm: {
        steps: [
          "Build `adj` (`b -> a`) and compute `indegree[a]++` for all prerequisite pairs.",
          "Push all vertices with `indegree[i] == 0` into queue `q`.",
          "While `q` is non-empty, pop `u`, append `u` to `order`, and decrement `indegree[v]` for each `v` in `adj[u]`, pushing `v` if `indegree[v] == 0`.",
          "If `order.size() == N`, return `order`; otherwise return empty `[]`.",
        ],
        pseudocode: `function findOrder(N, arr):
    adj = adjacency list of size N
    indegree = array(N, 0)
    for [a, b] in arr:
        adj[b].append(a)
        indegree[a] += 1
    q = queue of i where indegree[i] == 0
    order = []
    while q not empty:
        u = q.pop()
        order.append(u)
        for v in adj[u]:
            indegree[v] -= 1
            if indegree[v] == 0: q.push(v)
    return order if length(order) == N else []`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> findOrder(int N, vector<vector<int>> arr) {
        vector<vector<int>> adj(N);
        vector<int> indegree(N, 0);
        for (const auto& p : arr) {
            adj[p[1]].push_back(p[0]);
            ++indegree[p[0]];
        }

        queue<int> q;
        for (int i = 0; i < N; ++i) {
            if (indegree[i] == 0) q.push(i);
        }

        vector<int> order;
        order.reserve(N);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(u);
            for (int v : adj[u]) {
                if (--indegree[v] == 0) q.push(v);
            }
        }
        if (static_cast<int>(order.size()) != N) return {};
        return order;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] findOrder(int N, int[][] arr) {
        List<List<Integer>> adj = new ArrayList<>(N);
        for (int i = 0; i < N; i++) adj.add(new ArrayList<>());

        int[] indegree = new int[N];
        for (int[] p : arr) {
            adj.get(p[1]).add(p[0]);
            indegree[p[0]]++;
        }

        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < N; i++) {
            if (indegree[i] == 0) q.offer(i);
        }

        int[] order = new int[N];
        int idx = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            order[idx++] = u;
            for (int v : adj.get(u)) {
                if (--indegree[v] == 0) q.offer(v);
            }
        }
        return idx == N ? order : new int[0];
    }
}`,
        lineByLineNotes: [
          "Java fills a pre-sized `int[N]` array using `idx` and checks `idx == N` at the end to return `new int[0]` on cycles.",
          "Using `queue` / `ArrayDeque` guarantees O(1) push/pop per vertex.",
        ],
        equivalenceNote:
          "Both C++ and Java return a valid topological ordering via Kahn's BFS or an empty array when a cycle exists.",
      },
      complexity: {
        time: "O(N + E)",
        space: "O(N + E)",
        timeExplanation:
          "Each vertex is enqueued/dequeued at most once and each directed edge is traversed once.",
        spaceExplanation:
          "Stores adjacency list of size E and `indegree`, queue, and `order` arrays of size N.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeated linear scan for zero indegree",
          optimized: "Kahn's Queue-based Topological Sort",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2 + E)",
          optimized: "O(N + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + E)",
          optimized: "O(N + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Always yields lexicographically smallest valid order naturally",
          optimized: "Optimal linear time O(N + E)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic N^2 scan overhead on sparse large graphs",
          optimized: "Needs a priority queue instead of FIFO if lexicographically smallest order is required",
        },
      ],
      preferableReason:
        "Since any valid topological order is accepted, Kahn's FIFO queue delivers optimal O(N + E) time cleanly.",
      tradeoffNote:
        "If a follow-up asks for the lexicographically smallest schedule, replacing the FIFO queue with a min-heap yields O((N + E) log N).",
    },
    takeaways: {
      keyConcept:
        "Maintaining an explicit frontier of zero-indegree vertices turns repeated O(N) scans into a single O(N + E) BFS pass.",
      algorithmicPattern: "Topological Sort (Kahn's Algorithm)",
      commonMistakes: [
        "Adding edges as `a -> b` instead of `b -> a`, which reverses the prerequisite order.",
        "Forgetting to return `[]` when `order.size() < N` (returning a partial schedule when a cycle exists).",
      ],
      edgeCases: [
        "No prerequisites (`arr = []`) returns `[0, 1, ..., N - 1]`.",
        "Single course (`N = 1, arr = []`) returns `[0]`.",
      ],
      interviewTips: [
        "Mention DFS post-order reversal as an alternative, noting you must also run cycle detection (`onPath`) alongside DFS.",
        "Highlight how substituting a min-heap in Kahn's algorithm produces the lexicographically smallest schedule.",
      ],
      relatedProblemIds: ["course-schedule-i", "find-eventual-safe-states", "alient-dictionary"],
    },
  },
  {
    id: "alient-dictionary",
    sequenceNumber: 358,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems",
    topicTitle: "Hard Problems",
    title: "Alien Dictionary",
    difficulty: "Pro",
    topicTags: ["Graphs", "Arrays", "Strings"],
    patternTags: ["Topological Ordering"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/alient-dictionary",
      leetcodeUrl: "https://leetcode.com/problems/alien-dictionary/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/alien-dictionary",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a sorted dictionary dict of N words using the first K lowercase English letters ('a' through 'a' + K - 1), determine a valid ordering of those K characters in the alien alphabet. If multiple valid orders exist, return any of them; if the word list is inconsistent (cycle or invalid prefix order), return an empty string \"\".",
      inputFormat:
        "An array of strings dict of length N, integer N, and integer K denoting the alphabet size.",
      outputFormat:
        "Return a string of length K representing a valid character order, or \"\" if no consistent ordering exists.",
      constraints: [
        "1 <= N <= 300",
        "1 <= K <= 26",
        "1 <= dict[i].length <= 50",
        "Words consist of the first K lowercase English letters",
      ],
      examples: [
        {
          input: 'N = 5, K = 4, dict = ["baa", "abcd", "abca", "cab", "cad"]',
          output: '"bdac"',
          explanation:
            "Adjacent word pairs yield b->a, d->a, a->c, and b->d. A valid topological order satisfying all four constraints is \"bdac\".",
        },
        {
          input: 'N = 3, K = 3, dict = ["caa", "aaa", "aab"]',
          output: '"cab"',
          explanation:
            "Comparing consecutive pairs gives c->a and a->b, yielding \"cab\".",
        },
      ],
      starterSignatureNote:
        "C++: `string findOrder(string dict[], int N, int K)` | Java: `public String findOrder(String [] dict, int N, int K)`.",
    },
    bruteForce: {
      label: "Pairwise Constraint Matrix + Repeated Indegree Scan",
      intuition: {
        thinking:
          "Every adjacent pair of words `dict[i]` and `dict[i + 1]` gives at most one precedence rule from their first mismatching position. Once those character constraints are recorded, we can repeatedly scan the K letters to pick an available letter with no unmet predecessors.",
        coreIdea:
          "Compare adjacent words `dict[i]` and `dict[i + 1]` (also catching invalid prefix cases where `dict[i]` is longer than `dict[i + 1]` and shares its full prefix). Store precedence in a `K x K` boolean matrix, then run K rounds scanning `0 .. K - 1` for an unused character with `indegree == 0`.",
        whyItWorks:
          "In a sorted dictionary, comparing all adjacent pairs captures every precedence relation implied by lexicographical sorting. A `K x K` matrix deduplicates repeated constraints cleanly, and K rounds either produce all K letters or expose a cycle.",
      },
      visual: {
        title: "Precedence Graph from dict = [\"baa\", \"abcd\", \"abca\", \"cab\", \"cad\"]",
        caption: "First differing characters of consecutive pairs induce directed constraints.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 360,
          viewBoxHeight: 190,
          nodes: [
            { id: "b", x: 60, y: 95, label: "b", sub: "indeg=0", highlight: "success" },
            { id: "d", x: 155, y: 45, label: "d", sub: "from cab<cad", highlight: "accent" },
            { id: "a", x: 230, y: 140, label: "a", sub: "from baa<abcd", highlight: "accent" },
            { id: "c", x: 315, y: 140, label: "c", sub: "from abca<cab", highlight: "success" },
          ],
          edges: [
            { from: "b", to: "a", highlight: true },
            { from: "b", to: "d", highlight: true },
            { from: "d", to: "a", highlight: true },
            { from: "a", to: "c", highlight: true },
          ],
        },
        components: [
          {
            label: "First Mismatch Extractor",
            desc: "Finds `b<a`, `d<a`, `a<c`, `b<d`; rejects longer-prefix-before-shorter-word.",
          },
          {
            label: "K x K Constraint Matrix",
            desc: "Avoids double-counting duplicate edges like `b -> a` when incrementing `indegree`.",
          },
        ],
        walkthroughSteps: [
          "Compare consecutive words to fill matrix edges `b->a`, `d->a`, `a->c`, `b->d`.",
          "Round 1 picks `b` (`indeg=0`), unlocking `d`; Round 2 picks `d`, unlocking `a`.",
          "Rounds 3 and 4 pick `a` and `c`, producing `\"bdac\"`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `mat[K][K]` to `false` and `indegree[K]` to `0`.",
          "For `i` from `0` to `N - 2`, find first index `j` where `dict[i][j] != dict[i+1][j]`.",
          "If no mismatch exists and `dict[i].size() > dict[i+1].size()`, return `\"\"`. Otherwise add edge `u -> v` if `!mat[u][v]`.",
          "Repeat `K` times: scan `0 .. K - 1` for an unused letter with `indegree == 0`; if none, return `\"\"`. Append letter and decrement neighbors' in-degrees.",
        ],
        pseudocode: `function findOrder(dict, N, K):
    mat = K x K matrix of false
    indegree = array(K, 0)
    for i from 0 to N - 2:
        w1 = dict[i], w2 = dict[i + 1]
        len = min(length(w1), length(w2))
        diff = false
        for j from 0 to len - 1:
            if w1[j] != w2[j]:
                u = w1[j] - 'a', v = w2[j] - 'a'
                if not mat[u][v]:
                    mat[u][v] = true
                    indegree[v] += 1
                diff = true
                break
        if not diff and length(w1) > length(w2): return ""
    ans = ""
    used = array(K, false)
    for step from 0 to K - 1:
        pick = first c in 0..K-1 with not used[c] and indegree[c] == 0
        if pick == -1: return ""
        used[pick] = true
        ans += char('a' + pick)
        for v from 0 to K - 1:
            if mat[pick][v]: indegree[v] -= 1
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    string findOrder(string dict[], int N, int K) {
        vector<vector<bool>> mat(K, vector<bool>(K, false));
        vector<int> indegree(K, 0);

        for (int i = 0; i < N - 1; ++i) {
            const string& w1 = dict[i];
            const string& w2 = dict[i + 1];
            int len = static_cast<int>(min(w1.size(), w2.size()));
            bool foundDiff = false;
            for (int j = 0; j < len; ++j) {
                if (w1[j] != w2[j]) {
                    int u = w1[j] - 'a';
                    int v = w2[j] - 'a';
                    if (!mat[u][v]) {
                        mat[u][v] = true;
                        ++indegree[v];
                    }
                    foundDiff = true;
                    break;
                }
            }
            if (!foundDiff && w1.size() > w2.size()) return "";
        }

        vector<bool> used(K, false);
        string ans;
        for (int step = 0; step < K; ++step) {
            int pick = -1;
            for (int c = 0; c < K; ++c) {
                if (!used[c] && indegree[c] == 0) {
                    pick = c;
                    break;
                }
            }
            if (pick == -1) return "";
            used[pick] = true;
            ans.push_back(static_cast<char>('a' + pick));
            for (int v = 0; v < K; ++v) {
                if (mat[pick][v]) --indegree[v];
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String findOrder(String[] dict, int N, int K) {
        boolean[][] mat = new boolean[K][K];
        int[] indegree = new int[K];

        for (int i = 0; i < N - 1; i++) {
            String w1 = dict[i];
            String w2 = dict[i + 1];
            int len = Math.min(w1.length(), w2.length());
            boolean foundDiff = false;
            for (int j = 0; j < len; j++) {
                if (w1.charAt(j) != w2.charAt(j)) {
                    int u = w1.charAt(j) - 'a';
                    int v = w2.charAt(j) - 'a';
                    if (!mat[u][v]) {
                        mat[u][v] = true;
                        indegree[v]++;
                    }
                    foundDiff = true;
                    break;
                }
            }
            if (!foundDiff && w1.length() > w2.length()) return "";
        }

        boolean[] used = new boolean[K];
        StringBuilder sb = new StringBuilder();
        for (int step = 0; step < K; step++) {
            int pick = -1;
            for (int c = 0; c < K; c++) {
                if (!used[c] && indegree[c] == 0) {
                    pick = c;
                    break;
                }
            }
            if (pick == -1) return "";
            used[pick] = true;
            sb.append((char) ('a' + pick));
            for (int v = 0; v < K; v++) {
                if (mat[pick][v]) indegree[v]--;
            }
        }
        return sb.toString();
    }
}`,
        lineByLineNotes: [
          "The `!foundDiff && w1.length() > w2.length()` guard catches invalid dictionaries like `[\"abc\", \"ab\"]` immediately.",
          "Checking `!mat[u][v]` prevents duplicate constraints from inflating `indegree[v]` multiple times.",
        ],
        equivalenceNote:
          "Both C++ and Java construct the exact `K x K` precedence matrix and emit the lexicographically earliest topological alphabet order.",
      },
      complexity: {
        time: "O(N * L + K^2)",
        space: "O(K^2)",
        timeExplanation:
          "Comparing N - 1 adjacent pairs of average length L takes O(N * L), and K rounds of K-element matrix scans take O(K^2).",
        spaceExplanation:
          "The `K x K` boolean matrix dominates auxiliary storage.",
      },
    },
    optimized: {
      label: "Adjacency List + Kahn's Queue Topological Sort",
      intuition: {
        thinking:
          "Instead of allocating a full `K x K` matrix and scanning all K letters in every step, we can keep an adjacency list of actual precedence edges and use Kahn's queue to process only ready letters and their outgoing edges.",
        coreIdea:
          "Extract directed edges `u -> v` from adjacent word pairs (catching invalid prefix orderings), store them in a sparse adjacency list `adj[K]`, and run Kahn's BFS queue. If the output string reaches length `K`, return it; otherwise a cycle exists so return `\"\"`.",
        whyItWorks:
          "Each extracted constraint corresponds to a directed edge, so a valid character ordering exists iff the graph is a DAG. Kahn's BFS visits every letter and outgoing edge exactly once.",
        bruteForceBottleneck:
          "Scanning `0 .. K - 1` for both zero-indegree selection and outgoing edge lookup performs O(K^2) matrix work even when the constraint graph is sparse.",
        eliminatedWork:
          "Avoids the `K x K` scan by iterating solely over present edges in `adj[u]` and maintaining ready letters in a FIFO queue.",
        techniqueUsed: "Sparse Directed Graph + Kahn's BFS Topological Sort",
        comparisonWithBruteForce:
          "Reduces graph processing from O(K^2) to O(K + E) where E <= min(N - 1, K^2).",
      },
      visual: {
        title: "Kahn's Queue Trace on [\"baa\", \"abcd\", \"abca\", \"cab\", \"cad\"]",
        caption: "Only letter 'b' starts at indegree 0; popping 'b' unlocks 'd', then 'a', then 'c'.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Extract edges",
              statusNote: "Edges: b->a, d->a, a->c, b->d",
              cells: [
                { label: "a: indeg=2" },
                { label: "b: indeg=0", highlight: "success" },
                { label: "c: indeg=1" },
                { label: "d: indeg=1" },
              ],
            },
            {
              stepTitle: "Pop b -> d",
              statusNote: "ans = \"bd\"",
              cells: [
                { label: "a: indeg=0", highlight: "success" },
                { label: "b: done", highlight: "dim" },
                { label: "c: indeg=1" },
                { label: "d: done", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pop a -> c",
              statusNote: "ans = \"bdac\" (len == 4 == K)",
              cells: [
                { label: "a: done", highlight: "dim" },
                { label: "b: done", highlight: "dim" },
                { label: "c: done", highlight: "success" },
                { label: "d: done", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Sparse Adjacency List (adj)",
            desc: "Holds at most N - 1 edges derived from adjacent word pairs.",
          },
          {
            label: "Length Check (ans.size() == K)",
            desc: "Returns `\"\"` whenever a cycle leaves characters unprocessed.",
          },
        ],
        walkthroughSteps: [
          "Compare pairs to build `b -> [a, d]`, `d -> [a]`, `a -> [c]` with indegrees `[2, 0, 1, 1]`.",
          "Enqueue `b`, pop `b` -> decrement `a` (1) and `d` (0), enqueue `d`.",
          "Pop `d` -> decrement `a` (0), enqueue `a`; pop `a` -> enqueue `c`; return `\"bdac\"`.",
        ],
      },
      algorithm: {
        steps: [
          "Create `adj` of size `K` and `indegree` of size `K`.",
          "Compare each adjacent pair `dict[i]`, `dict[i + 1]`: on first differing char `u != v`, push `v` to `adj[u]` and increment `indegree[v]`. If no difference and `dict[i].size() > dict[i + 1].size()`, return `\"\"`.",
          "Enqueue all `c` in `0 .. K - 1` with `indegree[c] == 0`.",
          "Run Kahn's BFS appending characters `'a' + u` to `ans`; return `ans` if `ans.size() == K`, else `\"\"`.",
        ],
        pseudocode: `function findOrder(dict, N, K):
    adj = list of K empty lists
    indegree = array(K, 0)
    for i from 0 to N - 2:
        w1 = dict[i], w2 = dict[i + 1]
        diff = false
        for j from 0 to min(length(w1), length(w2)) - 1:
            if w1[j] != w2[j]:
                adj[w1[j]-'a'].append(w2[j]-'a')
                indegree[w2[j]-'a'] += 1
                diff = true
                break
        if not diff and length(w1) > length(w2): return ""
    q = queue of c where indegree[c] == 0
    ans = ""
    while q not empty:
        u = q.pop()
        ans += char('a' + u)
        for v in adj[u]:
            indegree[v] -= 1
            if indegree[v] == 0: q.push(v)
    return ans if length(ans) == K else ""`,
      },
      code: {
        cpp: `#include <algorithm>
#include <queue>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    string findOrder(string dict[], int N, int K) {
        vector<vector<int>> adj(K);
        vector<int> indegree(K, 0);

        for (int i = 0; i < N - 1; ++i) {
            const string& w1 = dict[i];
            const string& w2 = dict[i + 1];
            int len = static_cast<int>(min(w1.size(), w2.size()));
            bool foundDiff = false;
            for (int j = 0; j < len; ++j) {
                if (w1[j] != w2[j]) {
                    int u = w1[j] - 'a';
                    int v = w2[j] - 'a';
                    adj[u].push_back(v);
                    ++indegree[v];
                    foundDiff = true;
                    break;
                }
            }
            if (!foundDiff && w1.size() > w2.size()) return "";
        }

        queue<int> q;
        for (int c = 0; c < K; ++c) {
            if (indegree[c] == 0) q.push(c);
        }

        string ans;
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            ans.push_back(static_cast<char>('a' + u));
            for (int v : adj[u]) {
                if (--indegree[v] == 0) q.push(v);
            }
        }
        return static_cast<int>(ans.size()) == K ? ans : "";
    }
};`,
        java: `import java.util.*;

class Solution {
    public String findOrder(String[] dict, int N, int K) {
        List<List<Integer>> adj = new ArrayList<>(K);
        for (int i = 0; i < K; i++) adj.add(new ArrayList<>());
        int[] indegree = new int[K];

        for (int i = 0; i < N - 1; i++) {
            String w1 = dict[i];
            String w2 = dict[i + 1];
            int len = Math.min(w1.length(), w2.length());
            boolean foundDiff = false;
            for (int j = 0; j < len; j++) {
                if (w1.charAt(j) != w2.charAt(j)) {
                    int u = w1.charAt(j) - 'a';
                    int v = w2.charAt(j) - 'a';
                    adj.get(u).add(v);
                    indegree[v]++;
                    foundDiff = true;
                    break;
                }
            }
            if (!foundDiff && w1.length() > w2.length()) return "";
        }

        Queue<Integer> q = new ArrayDeque<>();
        for (int c = 0; c < K; c++) {
            if (indegree[c] == 0) q.offer(c);
        }

        StringBuilder sb = new StringBuilder();
        while (!q.isEmpty()) {
            int u = q.poll();
            sb.append((char) ('a' + u));
            for (int v : adj.get(u)) {
                if (--indegree[v] == 0) q.offer(v);
            }
        }
        return sb.length() == K ? sb.toString() : "";
    }
}`,
        lineByLineNotes: [
          "Only the first mismatching index between `dict[i]` and `dict[i + 1]` is meaningful; we `break` immediately after adding it.",
          "Even duplicate edges in `adj` work fine with Kahn's algorithm because each copy of `v` in `adj[u]` decrements `indegree[v]` once when `u` pops.",
        ],
        equivalenceNote:
          "Both C++ and Java build the exact same sparse adjacency list and run Kahn's BFS topological sort.",
      },
      complexity: {
        time: "O(N * L + K + E)",
        space: "O(K + E)",
        timeExplanation:
          "Scanning N - 1 adjacent pairs takes O(N * L) where L is max word length, and Kahn's BFS takes O(K + E) where E <= N - 1.",
        spaceExplanation:
          "Adjacency list stores E <= N - 1 edges and `indegree` / queue store at most K vertices.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "K x K Matrix + Repeated Linear Scan",
          optimized: "Sparse Adjacency List + Kahn's Queue",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * L + K^2)",
          optimized: "O(N * L + K + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(K^2)",
          optimized: "O(K + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Deduplicates repeated constraints automatically",
          optimized: "Scales cleanly to sparse constraints and larger alphabets",
        },
        {
          parameter: "Limitations",
          bruteForce: "Always performs O(K^2) work regardless of edge count",
          optimized: "Allows parallel edges in `adj`, though Kahn's handles them cleanly",
        },
      ],
      preferableReason:
        "Sparse adjacency lists with Kahn's BFS achieve optimal linear O(N * L + K + E) time and minimal memory.",
      tradeoffNote:
        "For fixed lowercase alphabets (K <= 26), both approaches run in microseconds, though sparse Kahn's generalizes directly to Unicode or large token sets.",
    },
    takeaways: {
      keyConcept:
        "Adjacent words in a sorted dictionary yield precedence edges at their very first differing character; topological sorting recovers the alphabet.",
      algorithmicPattern: "Constraint Extraction + Topological Sort",
      commonMistakes: [
        "Forgetting the invalid prefix edge case (`\"abcd\"` appearing before `\"ab\"`), which has no mismatching character yet violates lexicographical order.",
        "Comparing every pair `(i, j)` instead of adjacent pairs `(i, i + 1)` — adjacent pairs already imply all transitive constraints and avoid O(N^2 * L) work.",
      ],
      edgeCases: [
        "Cyclic constraints like `[\"abc\", \"bca\", \"cab\"]` must return `\"\"`.",
        "Unconstrained characters (present in `0..K-1` without appearing in any edge) have `indegree == 0` and can appear anywhere in the valid order.",
      ],
      interviewTips: [
        "Always explicitly ask whether the dictionary only uses the first K letters or an arbitrary subset of letters.",
        "State the invalid prefix rule (`w1.size() > w2.size()` with `w2` as prefix of `w1`) up front—interviewers test for it.",
      ],
      relatedProblemIds: ["course-schedule-i", "course-schedule-ii", "find-eventual-safe-states"],
    },
  },
  {
    id: "shortest-path-in-dag",
    sequenceNumber: 359,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems",
    topicTitle: "Hard Problems",
    title: "Shortest path in DAG",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/shortest-path-in-dag",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/shortest-path-in-a-directed-acyclic-graph-dag",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a Directed Acyclic Graph (DAG) with N vertices labeled 0 to N - 1 and M weighted directed edges where edges[i] = [u, v, w], find the shortest path distance from source vertex 0 to every vertex 0 .. N - 1. Return -1 for any vertex that is unreachable from vertex 0.",
      inputFormat:
        "Integers N (vertices) and M (edges), and a 2D array edges where each entry is [u, v, weight].",
      outputFormat:
        "Return an integer array of size N where index i holds the shortest distance from 0 to i, or -1 if unreachable.",
      constraints: [
        "1 <= N, M <= 5 * 10^4",
        "0 <= edges[i][0], edges[i][1] < N",
        "1 <= edges[i][2] < 10^4",
      ],
      examples: [
        {
          input: "N = 4, M = 2, edges = [[0, 1, 2], [0, 2, 1]]",
          output: "[0, 2, 1, -1]",
          explanation:
            "Distances from 0: 0->1 costs 2, 0->2 costs 1, and vertex 3 has no incoming path so its distance is -1.",
        },
        {
          input:
            "N = 6, M = 7, edges = [[0,1,2],[0,4,1],[4,5,4],[4,2,2],[1,2,3],[2,3,6],[5,3,1]]",
          output: "[0, 2, 3, 6, 1, 5]",
          explanation:
            "Path 0->4->2 costs 1+2 = 3 (beating 0->1->2 cost 5), and 0->4->5->3 costs 1+4+1 = 6.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> shortestPath(int N, int M, vector<vector<int>> &edges)` | Java: `public int[] shortestPath(int N, int M, int[][] edges)`.",
    },
    bruteForce: {
      label: "Bellman-Ford N - 1 Edge Relaxation Passes",
      intuition: {
        thinking:
          "Without computing a topological order first, we do not know which edges belong earlier along paths from 0. However, every simple path in an N-vertex graph uses at most N - 1 edges, so relaxing all M edges N - 1 times guarantees every shortest path settles.",
        coreIdea:
          "Initialize `dist[0] = 0` and all other `dist[i] = INF`. Run up to `N - 1` rounds iterating over every edge `[u, v, w]` and updating `dist[v] = min(dist[v], dist[u] + w)` whenever `dist[u] != INF` (stopping early if a full pass makes no updates). Convert remaining `INF` values to `-1`.",
        whyItWorks:
          "Each relaxation pass extends correctly settled shortest paths by at least one edge along every path, so N - 1 passes suffice for all simple paths.",
      },
      visual: {
        title: "DAG Edge Relaxations on N = 4, edges = [[0,1,2],[0,2,1]]",
        caption: "Pass 1 relaxes edges out of 0; vertex 3 remains INF and becomes -1.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 360,
          viewBoxHeight: 180,
          nodes: [
            { id: "0", x: 65, y: 90, label: "0", sub: "d=0", highlight: "accent" },
            { id: "1", x: 185, y: 45, label: "1", sub: "d=2", highlight: "success" },
            { id: "2", x: 185, y: 135, label: "2", sub: "d=1", highlight: "success" },
            { id: "3", x: 300, y: 90, label: "3", sub: "d=-1", highlight: "warn" },
          ],
          edges: [
            { from: "0", to: "1", weight: "2", highlight: true },
            { from: "0", to: "2", weight: "1", highlight: true },
          ],
        },
        components: [
          {
            label: "Distance Array (dist)",
            desc: "Starts at `[0, INF, INF, INF]` and stabilizes to `[0, 2, 1, -1]`.",
          },
          {
            label: "Full-Edge Pass Loop",
            desc: "Re-scans all M edges up to N - 1 times regardless of DAG ordering.",
          },
        ],
        walkthroughSteps: [
          "Set `dist = [0, INF, INF, INF]`.",
          "Pass 1 checks `[0,1,2]` (`dist[1]=2`) and `[0,2,1]` (`dist[2]=1`).",
          "Pass 2 finds no improvements and breaks; convert `dist[3] = INF` to `-1`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `dist` of size `N` to `INF = 1e9`, with `dist[0] = 0`.",
          "Repeat up to `N - 1` times: iterate over all edges `[u, v, w]` and if `dist[u] != INF && dist[u] + w < dist[v]`, set `dist[v] = dist[u] + w`.",
          "Break early if an iteration performs zero updates.",
          "Replace every `INF` in `dist` with `-1` and return `dist`.",
        ],
        pseudocode: `function shortestPath(N, M, edges):
    dist = array(N, INF)
    dist[0] = 0
    for pass from 1 to N - 1:
        changed = false
        for [u, v, w] in edges:
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = true
        if not changed: break
    replace INF with -1 in dist
    return dist`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> shortestPath(int N, int M, vector<vector<int>>& edges) {
        (void)M;
        const int INF = 1e9;
        vector<int> dist(N, INF);
        dist[0] = 0;

        for (int pass = 0; pass < N - 1; ++pass) {
            bool changed = false;
            for (const auto& e : edges) {
                int u = e[0], v = e[1], w = e[2];
                if (dist[u] != INF && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    changed = true;
                }
            }
            if (!changed) break;
        }

        for (int i = 0; i < N; ++i) {
            if (dist[i] == INF) dist[i] = -1;
        }
        return dist;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] shortestPath(int N, int M, int[][] edges) {
        final int INF = (int) 1e9;
        int[] dist = new int[N];
        Arrays.fill(dist, INF);
        dist[0] = 0;

        for (int pass = 0; pass < N - 1; pass++) {
            boolean changed = false;
            for (int[] e : edges) {
                int u = e[0], v = e[1], w = e[2];
                if (dist[u] != INF && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    changed = true;
                }
            }
            if (!changed) break;
        }

        for (int i = 0; i < N; i++) {
            if (dist[i] == INF) dist[i] = -1;
        }
        return dist;
    }
}`,
        lineByLineNotes: [
          "The `dist[u] != INF` check prevents integer overflow and stops unreachable nodes from relaxing downstream edges.",
          "Casting `(void)M;` in C++ avoids unused-parameter compiler warnings while keeping the exact starter signature.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical Bellman-Ford relaxations with early termination and `-1` conversion.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N)",
        timeExplanation:
          "In the worst case (when edges appear in reverse path order), N - 1 passes scan all M edges.",
        spaceExplanation:
          "Uses only the `dist` array of size N beyond the input edge list.",
      },
    },
    optimized: {
      label: "Topological Sort + Single-Pass Relaxation",
      intuition: {
        thinking:
          "Because a DAG has no cycles, we can order all vertices topologically so every edge `u -> v` points forward. Once vertices are processed in topological order, when we arrive at `u`, every possible incoming path to `u` has already been relaxed!",
        coreIdea:
          "Build the weighted adjacency list, compute a topological ordering (using Kahn's BFS queue so it never risks recursion stack overflow even at `N = 50000`), then iterate through the topological sequence: for each reachable `u`, relax all outgoing edges `(u -> v, w)` once.",
        whyItWorks:
          "Topological order guarantees that all predecessors of `v` appear strictly before `v`. Therefore `dist[v]` receives its final shortest value before `v` ever relaxes its own outgoing edges.",
        bruteForceBottleneck:
          "Scanning all M edges up to N - 1 times repeats useless checks when edges are out of path order, costing O(N * M).",
        eliminatedWork:
          "Processes each vertex and edge strictly once by relaxing edges in dependency order.",
        techniqueUsed: "Kahn's Topological Sort + Linear DP Edge Relaxation",
        comparisonWithBruteForce:
          "Improves worst-case runtime from O(N * M) to optimal O(N + M), even supporting negative edge weights in a DAG.",
      },
      visual: {
        title: "Topological Relaxation Order on N = 6, M = 7",
        caption: "Processing vertices in topological order [0, 1, 4, 5, 2, 3] finalizes each distance in a single pass.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 400,
          viewBoxHeight: 190,
          nodes: [
            { id: "0", x: 45, y: 95, label: "0", sub: "d=0", highlight: "accent" },
            { id: "1", x: 145, y: 40, label: "1", sub: "d=2", highlight: "success" },
            { id: "4", x: 145, y: 150, label: "4", sub: "d=1", highlight: "success" },
            { id: "5", x: 250, y: 150, label: "5", sub: "d=5", highlight: "success" },
            { id: "2", x: 250, y: 40, label: "2", sub: "d=3", highlight: "success" },
            { id: "3", x: 355, y: 95, label: "3", sub: "d=6", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1", weight: "2" },
            { from: "0", to: "4", weight: "1", highlight: true },
            { from: "4", to: "5", weight: "4", highlight: true },
            { from: "4", to: "2", weight: "2", highlight: true },
            { from: "1", to: "2", weight: "3" },
            { from: "2", to: "3", weight: "6" },
            { from: "5", to: "3", weight: "1", highlight: true },
          ],
        },
        components: [
          {
            label: "Topological Order Queue",
            desc: "Orders all N nodes iteratively so no node is processed before its predecessors.",
          },
          {
            label: "Single-Pass Relaxation",
            desc: "Updates `dist[v] = min(dist[v], dist[u] + w)` in one linear sweep.",
          },
        ],
        walkthroughSteps: [
          "Compute topological order `[0, 1, 4, 5, 2, 3]` via Kahn's BFS.",
          "Relax from 0 (`d[1]=2, d[4]=1`), then 1 (`d[2]=5`), then 4 (`d[5]=5, d[2]=3`).",
          "Relax from 5 (`d[3]=6`), then 2 (`3+6=9 > 6`), and finally 3 -> `[0, 2, 3, 6, 1, 5]`.",
        ],
      },
      algorithm: {
        steps: [
          "Build weighted adjacency list `adj[N]` and `indegree[N]` from `edges`.",
          "Run Kahn's BFS to build `topoOrder` containing all `N` vertices.",
          "Initialize `dist[N]` to `INF` with `dist[0] = 0`.",
          "For each `u` in `topoOrder`: if `dist[u] != INF`, relax every `(v, w)` in `adj[u]` via `dist[v] = min(dist[v], dist[u] + w)`.",
          "Convert remaining `INF` values in `dist` to `-1` and return `dist`.",
        ],
        pseudocode: `function shortestPath(N, M, edges):
    adj = weighted adjacency list of size N
    indegree = array(N, 0)
    for [u, v, w] in edges:
        adj[u].append((v, w))
        indegree[v] += 1
    topo = kahnTopoSort(N, adj, indegree)
    dist = array(N, INF)
    dist[0] = 0
    for u in topo:
        if dist[u] != INF:
            for (v, w) in adj[u]:
                dist[v] = min(dist[v], dist[u] + w)
    replace INF with -1 in dist
    return dist`,
      },
      code: {
        cpp: `#include <algorithm>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> shortestPath(int N, int M, vector<vector<int>>& edges) {
        (void)M;
        vector<vector<pair<int, int>>> adj(N);
        vector<int> indegree(N, 0);
        for (const auto& e : edges) {
            adj[e[0]].push_back({e[1], e[2]});
            ++indegree[e[1]];
        }

        queue<int> q;
        for (int i = 0; i < N; ++i) {
            if (indegree[i] == 0) q.push(i);
        }

        vector<int> topo;
        topo.reserve(N);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            topo.push_back(u);
            for (const auto& edge : adj[u]) {
                if (--indegree[edge.first] == 0) q.push(edge.first);
            }
        }

        const int INF = 1e9;
        vector<int> dist(N, INF);
        dist[0] = 0;
        for (int u : topo) {
            if (dist[u] == INF) continue;
            for (const auto& edge : adj[u]) {
                int v = edge.first;
                int w = edge.second;
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                }
            }
        }

        for (int i = 0; i < N; ++i) {
            if (dist[i] == INF) dist[i] = -1;
        }
        return dist;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] shortestPath(int N, int M, int[][] edges) {
        List<List<int[]>> adj = new ArrayList<>(N);
        for (int i = 0; i < N; i++) adj.add(new ArrayList<>());
        int[] indegree = new int[N];
        for (int[] e : edges) {
            adj.get(e[0]).add(new int[]{e[1], e[2]});
            indegree[e[1]]++;
        }

        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < N; i++) {
            if (indegree[i] == 0) q.offer(i);
        }

        int[] topo = new int[N];
        int idx = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            topo[idx++] = u;
            for (int[] edge : adj.get(u)) {
                if (--indegree[edge[0]] == 0) q.offer(edge[0]);
            }
        }

        final int INF = (int) 1e9;
        int[] dist = new int[N];
        Arrays.fill(dist, INF);
        dist[0] = 0;

        for (int u : topo) {
            if (dist[u] == INF) continue;
            for (int[] edge : adj.get(u)) {
                int v = edge[0];
                int w = edge[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                }
            }
        }

        for (int i = 0; i < N; i++) {
            if (dist[i] == INF) dist[i] = -1;
        }
        return dist;
    }
}`,
        lineByLineNotes: [
          "Iterative Kahn's BFS computes the topological order without risking recursion stack overflow when `N = 5 * 10^4`.",
          "Skipping vertices with `dist[u] == INF` guarantees vertices unreachable from 0 never propagate bogus distances.",
        ],
        equivalenceNote:
          "Both C++ and Java compute Kahn's topological order and relax outgoing edges once in O(N + M).",
      },
      complexity: {
        time: "O(N + M)",
        space: "O(N + M)",
        timeExplanation:
          "Kahn's topological sort and the subsequent relaxation sweep each inspect every vertex and directed edge once.",
        spaceExplanation:
          "Adjacency list stores M pairs while `indegree`, queue, `topo`, and `dist` take O(N) space.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Bellman-Ford N - 1 edge passes",
          optimized: "Topological Sort + Single-Pass Relaxation",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N + M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N + M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No adjacency list allocation needed",
          optimized: "Strictly linear O(N + M); beats even Dijkstra's O((N+M) log N)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic O(N * M) times out when N, M reach 5 * 10^4",
          optimized: "Works only on acyclic graphs (DAGs)",
        },
      ],
      preferableReason:
        "Exploiting the DAG property via topological order drops shortest-path runtime to linear O(N + M), outperforming both Bellman-Ford and heap-based Dijkstra.",
      tradeoffNote:
        "Topological relaxation requires O(N + M) space to store the adjacency list, whereas edge-list Bellman-Ford uses O(N) space.",
    },
    takeaways: {
      keyConcept:
        "Ordering a DAG topologically ensures every predecessor of a node is finalized before the node itself is relaxed, yielding O(N + M) shortest paths.",
      algorithmicPattern: "Topological Sort + DAG Shortest Path DP",
      commonMistakes: [
        "Using `INF + w` without checking `dist[u] != INF`, causing integer overflow if `INF` is `INT_MAX`.",
        "Running recursive DFS topological sort without increasing stack limits when `N = 5 * 10^4`.",
      ],
      edgeCases: [
        "Vertices with in-degree 0 other than 0 are unreachable from source 0 and must return `-1`.",
        "Graph with M = 0 edges returns `[0, -1, -1, ...]`. ",
      ],
      interviewTips: [
        "Explain why topological DP beats Dijkstra (`O(V + E)` vs `O((V + E) log V)`) and even supports negative edge weights in a DAG.",
        "Also point out that nodes appearing before source `0` in topological order can safely be skipped via `dist[u] == INF`.",
      ],
      relatedProblemIds: [
        "shortest-path-in-undirected-graph-with-unit-weights",
        "dijkstra's-algorithm",
        "course-schedule-ii",
      ],
    },
  },
  {
    id: "shortest-path-in-undirected-graph-with-unit-weights",
    sequenceNumber: 360,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems",
    topicTitle: "Hard Problems",
    title: "Shortest path in undirected graph with unit weights",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/shortest-path-in-undirected-graph-with-unit-weights",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/shortest-path-in-an-unweighted-undirected-graph-using-bfs",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an undirected graph with N vertices numbered 0 to N - 1 and M unit-weight edges represented by a 2D array edges, compute the shortest distance from source vertex 0 to every vertex 0 .. N - 1. Return -1 for any vertex unreachable from 0.",
      inputFormat:
        "A 2D array edges of undirected pairs [u, v], integer N (vertices), and integer M (edges).",
      outputFormat:
        "Return an integer array of length N where entry i is the shortest distance from vertex 0 to vertex i, or -1 if unreachable.",
      constraints: [
        "1 <= N, M <= 10^4",
        "0 <= edges[i][j] <= N - 1",
      ],
      examples: [
        {
          input:
            "n = 9, m = 10, edges = [[0,1],[0,3],[3,4],[4,5],[5,6],[1,2],[2,6],[6,7],[7,8],[6,8]]",
          output: "[0, 1, 2, 1, 2, 3, 3, 4, 4]",
          explanation:
            "From 0: 1 and 3 are 1 hop away; 2 and 4 are 2 hops away; 5 and 6 are 3 hops away; 7 and 8 are 4 hops away.",
        },
        {
          input: "n = 3, m = 1, edges = [[1, 2]]",
          output: "[0, -1, -1]",
          explanation:
            "Vertices 1 and 2 are disconnected from vertex 0, so their distances remain -1.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> shortestPath(vector<vector<int>>& edges, int N, int M)` | Java: `public int[] shortestPath(int[][] edges, int N, int M)`.",
    },
    bruteForce: {
      label: "Iterative Bidirectional Edge Relaxation (Bellman-Ford)",
      intuition: {
        thinking:
          "Every unweighted undirected edge `{u, v}` acts like two directed edges `u -> v` and `v -> u` of weight 1. Without building an adjacency list or level-order queue, repeating relaxation passes over the edge list propagates shortest distances layer by layer.",
        coreIdea:
          "Initialize `dist[0] = 0` and all others to `INF`. Perform up to `N - 1` rounds checking both directions `(u -> v)` and `(v -> u)` for each edge in `edges`, updating `dist[b] = min(dist[b], dist[a] + 1)`. Exit early if no distance changes, and map remaining `INF` values to `-1`.",
        whyItWorks:
          "Every shortest simple path has length at most `N - 1` edges, so `N - 1` full sweeps settle all shortest distances regardless of edge ordering.",
      },
      visual: {
        title: "Unit-Weight Undirected Graph Trace on n = 9",
        caption: "Each relaxation pass pushes distances one unit outward from vertex 0.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 420,
          viewBoxHeight: 190,
          nodes: [
            { id: "0", x: 45, y: 95, label: "0", sub: "d=0", highlight: "accent" },
            { id: "1", x: 115, y: 45, label: "1", sub: "d=1", highlight: "success" },
            { id: "3", x: 115, y: 145, label: "3", sub: "d=1", highlight: "success" },
            { id: "2", x: 190, y: 45, label: "2", sub: "d=2", highlight: "warn" },
            { id: "4", x: 190, y: 145, label: "4", sub: "d=2", highlight: "warn" },
            { id: "5", x: 265, y: 145, label: "5", sub: "d=3" },
            { id: "6", x: 265, y: 45, label: "6", sub: "d=3" },
            { id: "7", x: 355, y: 145, label: "7", sub: "d=4" },
            { id: "8", x: 355, y: 45, label: "8", sub: "d=4" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "0", to: "3", highlight: true },
            { from: "1", to: "2" },
            { from: "3", to: "4" },
            { from: "4", to: "5" },
            { from: "5", to: "6" },
            { from: "2", to: "6" },
            { from: "6", to: "7" },
            { from: "6", to: "8" },
            { from: "7", to: "8" },
          ],
        },
        components: [
          {
            label: "Bidirectional Edge Check",
            desc: "Relaxes both `u -> v` and `v -> u` with unit weight 1 in each pass.",
          },
          {
            label: "Early-Exit Flag",
            desc: "Stops as soon as a full pass makes zero updates.",
          },
        ],
        walkthroughSteps: [
          "Set `dist[0] = 0`, all other vertices `INF`.",
          "First pass sets `dist[1] = 1, dist[3] = 1` and cascades through listed edges.",
          "Repeats until no distance improves, then converts `INF` entries to `-1`.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate `dist` of size `N` initialized to `INF = 1e9`, with `dist[0] = 0`.",
          "Run up to `N - 1` iterations: for every edge `[u, v]` in `edges`, relax `u -> v` and `v -> u` with weight `1`.",
          "Stop early if an iteration produces no relaxation.",
          "Replace any remaining `INF` values with `-1` and return `dist`.",
        ],
        pseudocode: `function shortestPath(edges, N, M):
    dist = array(N, INF)
    dist[0] = 0
    for pass from 1 to N - 1:
        changed = false
        for [u, v] in edges:
            if dist[u] != INF and dist[u] + 1 < dist[v]:
                dist[v] = dist[u] + 1
                changed = true
            if dist[v] != INF and dist[v] + 1 < dist[u]:
                dist[u] = dist[v] + 1
                changed = true
        if not changed: break
    replace INF with -1 in dist
    return dist`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> shortestPath(vector<vector<int>>& edges, int N, int M) {
        (void)M;
        const int INF = 1e9;
        vector<int> dist(N, INF);
        dist[0] = 0;

        for (int pass = 0; pass < N - 1; ++pass) {
            bool changed = false;
            for (const auto& e : edges) {
                int u = e[0], v = e[1];
                if (dist[u] != INF && dist[u] + 1 < dist[v]) {
                    dist[v] = dist[u] + 1;
                    changed = true;
                }
                if (dist[v] != INF && dist[v] + 1 < dist[u]) {
                    dist[u] = dist[v] + 1;
                    changed = true;
                }
            }
            if (!changed) break;
        }

        for (int i = 0; i < N; ++i) {
            if (dist[i] == INF) dist[i] = -1;
        }
        return dist;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] shortestPath(int[][] edges, int N, int M) {
        final int INF = (int) 1e9;
        int[] dist = new int[N];
        Arrays.fill(dist, INF);
        dist[0] = 0;

        for (int pass = 0; pass < N - 1; pass++) {
            boolean changed = false;
            for (int[] e : edges) {
                int u = e[0], v = e[1];
                if (dist[u] != INF && dist[u] + 1 < dist[v]) {
                    dist[v] = dist[u] + 1;
                    changed = true;
                }
                if (dist[v] != INF && dist[v] + 1 < dist[u]) {
                    dist[u] = dist[v] + 1;
                    changed = true;
                }
            }
            if (!changed) break;
        }

        for (int i = 0; i < N; i++) {
            if (dist[i] == INF) dist[i] = -1;
        }
        return dist;
    }
}`,
        lineByLineNotes: [
          "Both directions of `[u, v]` are tested per pass because the graph is undirected.",
          "`(void)M;` suppresses unused-parameter compiler warnings in C++.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical bidirectional Bellman-Ford passes with early termination.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N)",
        timeExplanation:
          "Up to N - 1 passes scan all M edges in the worst case.",
        spaceExplanation:
          "Stores only the `dist` array of length N.",
      },
    },
    optimized: {
      label: "Single-Source BFS with Queue",
      intuition: {
        thinking:
          "When every edge has identical weight 1, vertices discovered at distance `d` generate all vertices at distance `d + 1`. A FIFO queue explores vertices in strictly non-decreasing order of distance without needing a priority queue or repeated relaxation passes.",
        coreIdea:
          "Build an undirected adjacency list `adj[N]`, set `dist[0] = 0` and push `0` into a queue. Whenever `u` is popped, visit each neighbor `v` with `dist[v] == INF` (or `dist[u] + 1 < dist[v]`), assign `dist[v] = dist[u] + 1`, and enqueue `v`. Replace `INF` with `-1`.",
        whyItWorks:
          "Because the queue maintains distance-sorted order (`d` before `d + 1`), the very first time BFS reaches any vertex `v`, that path is guaranteed to be a shortest path.",
        bruteForceBottleneck:
          "Scanning all M edges repeatedly across up to N - 1 rounds wastes O(N * M) operations.",
        eliminatedWork:
          "Visits each reachable vertex and edge at most once in strict level order.",
        techniqueUsed: "Breadth-First Search (FIFO Queue)",
        comparisonWithBruteForce:
          "Improves worst-case runtime from O(N * M) to linear O(N + M).",
      },
      visual: {
        title: "BFS Distance Wavefronts on n = 9",
        caption: "Queue processes vertices in order of distance: {0} -> {1, 3} -> {2, 4} -> {6, 5} -> {7, 8}.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Level 0 & 1",
              statusNote: "Queue: [1, 3]",
              cells: [
                { label: "0: d=0", highlight: "accent" },
                { label: "1: d=1", highlight: "success" },
                { label: "3: d=1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Level 2 & 3",
              statusNote: "Queue: [6, 5]",
              cells: [
                { label: "2: d=2", highlight: "warn" },
                { label: "4: d=2", highlight: "warn" },
                { label: "6: d=3", highlight: "accent" },
                { label: "5: d=3", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Level 4",
              statusNote: "dist = [0,1,2,1,2,3,3,4,4]",
              cells: [
                { label: "7: d=4", highlight: "success" },
                { label: "8: d=4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Undirected Adjacency List",
            desc: "Stores both `u -> v` and `v -> u` for instant neighbor lookup.",
          },
          {
            label: "FIFO Queue",
            desc: "Guarantees vertices are expanded in monotonically increasing hop count.",
          },
        ],
        walkthroughSteps: [
          "Enqueue source `0` with `dist[0] = 0`.",
          "Pop `0` -> assign `dist[1] = 1, dist[3] = 1`; pop `1, 3` -> assign `dist[2] = 2, dist[4] = 2`.",
          "Continue through levels 3 (`5, 6`) and 4 (`7, 8`), returning `[0,1,2,1,2,3,3,4,4]`.",
        ],
      },
      algorithm: {
        steps: [
          "Build undirected adjacency list `adj[N]` from `edges`.",
          "Initialize `dist[N]` to `-1` (or `INF`), set `dist[0] = 0`, and push `0` into queue `q`.",
          "While `q` is non-empty, pop `u`; for each neighbor `v` in `adj[u]`, if `dist[v] == -1`, set `dist[v] = dist[u] + 1` and push `v`.",
          "Return `dist`.",
        ],
        pseudocode: `function shortestPath(edges, N, M):
    adj = list of N empty lists
    for [u, v] in edges:
        adj[u].append(v)
        adj[v].append(u)
    dist = array(N, -1)
    dist[0] = 0
    q = queue([0])
    while q not empty:
        u = q.pop()
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.push(v)
    return dist`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> shortestPath(vector<vector<int>>& edges, int N, int M) {
        (void)M;
        vector<vector<int>> adj(N);
        for (const auto& e : edges) {
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }

        vector<int> dist(N, -1);
        queue<int> q;
        dist[0] = 0;
        q.push(0);

        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (int v : adj[u]) {
                if (dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    q.push(v);
                }
            }
        }
        return dist;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] shortestPath(int[][] edges, int N, int M) {
        List<List<Integer>> adj = new ArrayList<>(N);
        for (int i = 0; i < N; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }

        int[] dist = new int[N];
        Arrays.fill(dist, -1);
        Queue<Integer> q = new ArrayDeque<>();
        dist[0] = 0;
        q.offer(0);

        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u)) {
                if (dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    q.offer(v);
                }
            }
        }
        return dist;
    }
}`,
        lineByLineNotes: [
          "Initializing `dist` directly to `-1` lets `-1` serve simultaneously as `unvisited` and the required unreachable return value.",
          "Assigning `dist[v] = dist[u] + 1` at enqueue time prevents duplicate queue insertions.",
        ],
        equivalenceNote:
          "Both C++ and Java construct the undirected adjacency list and run standard BFS from vertex 0.",
      },
      complexity: {
        time: "O(N + M)",
        space: "O(N + M)",
        timeExplanation:
          "Building the adjacency list takes O(N + M) and BFS visits each vertex once and each undirected edge twice.",
        spaceExplanation:
          "Stores 2M adjacency entries plus `dist` and queue of size up to N.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Bidirectional Bellman-Ford relaxation",
          optimized: "Single-Source BFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N + M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N + M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No adjacency list allocation",
          optimized: "Linear O(N + M); optimal for unweighted graphs",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic O(N * M) times out at N = 10^4",
          optimized: "Only optimal when all edge weights are equal",
        },
      ],
      preferableReason:
        "BFS visits every node and edge once in O(N + M), making it strictly faster than both Bellman-Ford and Dijkstra on unit-weight graphs.",
      tradeoffNote:
        "Requires O(N + M) memory for the adjacency list rather than scanning the flat edge list in-place.",
    },
    takeaways: {
      keyConcept:
        "In a unit-weight graph, BFS naturally explores nodes in exact non-decreasing distance order, giving shortest paths in O(V + E).",
      algorithmicPattern: "Breadth-First Search Shortest Path",
      commonMistakes: [
        "Marking `dist[v]` when popping instead of when pushing, which causes the same vertex to be enqueued multiple times.",
        "Adding only directed edges `u -> v` instead of both `u -> v` and `v -> u`.",
      ],
      edgeCases: [
        "Self-loops `[u, u]` or parallel edges `[u, v]` do not break BFS because `dist[v] == -1` fails once `v` is discovered.",
        "Disconnected components keep `-1`.",
      ],
      interviewTips: [
        "Explain why a plain FIFO queue replaces Dijkstra's min-heap whenever all edge weights are equal.",
        "Highlight initializing `dist` to `-1` to merge the visited check and unreachable sentinel.",
      ],
      relatedProblemIds: [
        "shortest-path-in-dag",
        "word-ladder-i",
        "dijkstra's-algorithm",
      ],
    },
  },
  {
    id: "word-ladder-i",
    sequenceNumber: 361,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems",
    topicTitle: "Hard Problems",
    title: "Word ladder I",
    difficulty: "Pro",
    topicTags: ["Graphs", "Strings", "Hashing"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/word-ladder-i",
      leetcodeUrl: "https://leetcode.com/problems/word-ladder/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/word-ladder",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two distinct lowercase words startWord and targetWord and a list wordList of unique equal-length words, find the number of words in the shortest transformation sequence from startWord to targetWord. Each step changes exactly one letter, every intermediate and final word must belong to wordList (startWord need not), and if no sequence exists return 0.",
      inputFormat:
        "Strings startWord and targetWord, and an array/list wordList of candidate words.",
      outputFormat:
        "Return an integer equal to the minimum number of words in a valid transformation sequence (including startWord and targetWord), or 0 if impossible.",
      constraints: [
        "1 <= wordList.length <= 100",
        "1 <= wordList[i].length <= 10",
        "startWord.length == targetWord.length == wordList[i].length",
        "All strings consist of lowercase English letters and startWord != targetWord",
      ],
      examples: [
        {
          input:
            'wordList = ["des", "der", "dfr", "dgt", "dfs"], startWord = "der", targetWord = "dfs"',
          output: "3",
          explanation:
            'Shortest sequence is "der" -> "dfr" -> "dfs" (or "der" -> "des" -> "dfs"), containing 3 words.',
        },
        {
          input: 'wordList = ["geek", "gefk"], startWord = "gedk", targetWord = "geek"',
          output: "2",
          explanation:
            'Single-character transformation "gedk" -> "geek" uses 2 words.',
        },
      ],
      starterSignatureNote:
        "C++: `int wordLadderLength(string startWord, string targetWord, vector<string> &wordList)` | Java: `public int wordLadderLength(String startWord, String targetWord, List<String> wordList)`.",
    },
    bruteForce: {
      label: "Pairwise Graph Construction + BFS",
      intuition: {
        thinking:
          "Each word is a vertex and two words share an undirected edge iff they differ in exactly one character position. Building that graph directly by comparing every pair of words lets us run standard unweighted BFS.",
        coreIdea:
          "Collect `startWord` and all entries of `wordList` into a node list (verifying `targetWord` exists in `wordList`). Compare every pair `(i, j)` in `O(N^2 * M)` time to add edges where Hamming distance equals 1, then run BFS from `startWord` to `targetWord`.",
        whyItWorks:
          "Once the word-adjacency graph is constructed explicitly, any shortest transformation sequence is a shortest unweighted path, which BFS finds reliably.",
      },
      visual: {
        title: "Word Graph Construction on [\"des\", \"der\", \"dfr\", \"dgt\", \"dfs\"]",
        caption: "Words differing in 1 letter are connected by edges; BFS finds distance 3 from \"der\" to \"dfs\".",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 380,
          viewBoxHeight: 200,
          nodes: [
            { id: "der", x: 65, y: 100, label: "der", sub: "len=1", highlight: "accent" },
            { id: "des", x: 185, y: 45, label: "des", sub: "len=2", highlight: "success" },
            { id: "dfr", x: 185, y: 155, label: "dfr", sub: "len=2", highlight: "success" },
            { id: "dfs", x: 305, y: 100, label: "dfs", sub: "len=3", highlight: "success" },
            { id: "dgt", x: 305, y: 180, label: "dgt", sub: "isolated", highlight: "warn" },
          ],
          edges: [
            { from: "der", to: "des", highlight: true },
            { from: "der", to: "dfr", highlight: true },
            { from: "des", to: "dfs", highlight: true },
            { from: "dfr", to: "dfs", highlight: true },
          ],
        },
        components: [
          {
            label: "Pairwise Hamming Comparator",
            desc: "Tests all N^2 pairs of words for exactly one mismatched index.",
          },
          {
            label: "Unweighted BFS",
            desc: "Finds the minimum word count from `startWord` index to `targetWord` index.",
          },
        ],
        walkthroughSteps: [
          "Locate `targetWord` (\"dfs\") in `wordList`; if absent, return 0.",
          "Compare all pairs: `der` connects to `des` and `dfr`; both connect to `dfs`.",
          "Run BFS from `der`: level 1 (`der`), level 2 (`des, dfr`), level 3 (`dfs`) -> return 3.",
        ],
      },
      algorithm: {
        steps: [
          "Check whether `targetWord` appears in `wordList`; if not, return `0`.",
          "Create `nodes = [startWord]` followed by every word in `wordList` not equal to `startWord`, tracking `targetIdx`.",
          "For all pairs `0 <= i < j < nodes.size()`, count differing positions; if count == 1, connect `i` and `j`.",
          "Run BFS from node `0` with `steps = 1`; return `steps` when `targetIdx` is reached, or `0` if unreachable.",
        ],
        pseudocode: `function wordLadderLength(startWord, targetWord, wordList):
    if targetWord not in wordList: return 0
    nodes = [startWord] + [w for w in wordList if w != startWord]
    build adj by comparing all pairs (i, j) for Hamming distance == 1
    q = queue([(0, 1)])
    vis[0] = true
    while q not empty:
        (u, len) = q.pop()
        if u == targetIdx: return len
        for v in adj[u]:
            if not vis[v]:
                vis[v] = true
                q.push((v, len + 1))
    return 0`,
      },
      code: {
        cpp: `#include <queue>
#include <string>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    bool oneDiff(const string& a, const string& b) {
        int diff = 0;
        for (size_t i = 0; i < a.size(); ++i) {
            if (a[i] != b[i] && ++diff > 1) return false;
        }
        return diff == 1;
    }

public:
    int wordLadderLength(string startWord, string targetWord, vector<string>& wordList) {
        int targetIdx = -1;
        vector<string> nodes = {startWord};
        for (const string& w : wordList) {
            if (w == startWord) continue;
            if (w == targetWord) targetIdx = static_cast<int>(nodes.size());
            nodes.push_back(w);
        }
        if (targetIdx == -1) return 0;

        int n = static_cast<int>(nodes.size());
        vector<vector<int>> adj(n);
        for (int i = 0; i < n; ++i) {
            for (int j = i + 1; j < n; ++j) {
                if (oneDiff(nodes[i], nodes[j])) {
                    adj[i].push_back(j);
                    adj[j].push_back(i);
                }
            }
        }

        vector<bool> vis(n, false);
        queue<pair<int, int>> q;
        vis[0] = true;
        q.push({0, 1});

        while (!q.empty()) {
            auto [u, steps] = q.front();
            q.pop();
            if (u == targetIdx) return steps;
            for (int v : adj[u]) {
                if (!vis[v]) {
                    vis[v] = true;
                    q.push({v, steps + 1});
                }
            }
        }
        return 0;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean oneDiff(String a, String b) {
        int diff = 0;
        for (int i = 0; i < a.length(); i++) {
            if (a.charAt(i) != b.charAt(i) && ++diff > 1) return false;
        }
        return diff == 1;
    }

    public int wordLadderLength(String startWord, String targetWord, List<String> wordList) {
        List<String> nodes = new ArrayList<>();
        nodes.add(startWord);
        int targetIdx = -1;
        for (String w : wordList) {
            if (w.equals(startWord)) continue;
            if (w.equals(targetWord)) targetIdx = nodes.size();
            nodes.add(w);
        }
        if (targetIdx == -1) return 0;

        int n = nodes.size();
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (oneDiff(nodes.get(i), nodes.get(j))) {
                    adj.get(i).add(j);
                    adj.get(j).add(i);
                }
            }
        }

        boolean[] vis = new boolean[n];
        Queue<int[]> q = new ArrayDeque<>();
        vis[0] = true;
        q.offer(new int[]{0, 1});

        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int u = cur[0], steps = cur[1];
            if (u == targetIdx) return steps;
            for (int v : adj.get(u)) {
                if (!vis[v]) {
                    vis[v] = true;
                    q.offer(new int[]{v, steps + 1});
                }
            }
        }
        return 0;
    }
}`,
        lineByLineNotes: [
          "De-duplicating `startWord` when building `nodes` guarantees `nodes[0]` represents `startWord` cleanly.",
          "`oneDiff` short-circuits as soon as a second mismatched character is seen.",
        ],
        equivalenceNote:
          "Both C++ and Java construct the exact same pairwise graph and return BFS hop count + 1.",
      },
      complexity: {
        time: "O(N^2 * M)",
        space: "O(N^2)",
        timeExplanation:
          "Checking all N*(N-1)/2 word pairs of length M dominates the O(N + E) BFS.",
        spaceExplanation:
          "In a dense graph of 1-letter neighbors, the explicit adjacency list can store up to O(N^2) edges.",
      },
    },
    optimized: {
      label: "Hash-Set BFS with 26-Letter Character Mutation",
      intuition: {
        thinking:
          "Words have short length M <= 10. Rather than comparing a word against all N dictionary words to discover edges, we can mutate each of its M characters through 'a'..'z' and look up candidate strings in an O(1)-average hash set.",
        coreIdea:
          "Store all `wordList` strings in a hash set `dict`. Starting from `(startWord, 1)` in a queue, pop `(word, steps)`, return `steps` if `word == targetWord`, and otherwise try replacing each index `i` with `'a'..'z'`. Whenever the mutated word is in `dict`, enqueue `(mutated, steps + 1)` and erase `mutated` from `dict` immediately.",
        whyItWorks:
          "Deleting a word from `dict` upon first discovery acts as a `visited` marker—no longer path can ever need that word again. Generating 26 * M neighbors avoids comparing against N words.",
        bruteForceBottleneck:
          "Pairwise edge construction takes O(N^2 * M) time and up to O(N^2) space, scaling poorly as N grows into thousands.",
        eliminatedWork:
          "Eliminates precomputing the O(N^2) edge graph by generating valid 1-edit neighbors on the fly via hash lookups.",
        techniqueUsed: "Implicit Graph BFS + HashSet Pruning",
        comparisonWithBruteForce:
          "Replaces O(N^2 * M) preprocessing with O(N * M^2 * 26) traversal and shrinks space from O(N^2) to O(N * M).",
      },
      visual: {
        title: "26-Letter Substitution BFS from \"der\" to \"dfs\"",
        caption: "Deleting matched words from the HashSet guarantees each dictionary word is visited at most once.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Step 1: Pop \"der\"",
              statusNote: "dict = {des, dfr, dgt, dfs}",
              cells: [
                { label: "der (len=1)", highlight: "accent" },
                { label: "des? hit!", highlight: "success" },
                { label: "dfr? hit!", highlight: "success" },
              ],
            },
            {
              stepTitle: "Step 2: Pop \"des\", \"dfr\"",
              statusNote: "dict = {dgt}",
              cells: [
                { label: "des (len=2)", highlight: "dim" },
                { label: "dfr (len=2)", highlight: "dim" },
                { label: "dfs? hit!", highlight: "success" },
              ],
            },
            {
              stepTitle: "Step 3: Pop \"dfs\"",
              statusNote: "Target matched -> return 3",
              cells: [
                { label: "dfs (len=3)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Dictionary HashSet (dict)",
            desc: "Erasing a word on enqueue prevents revisiting it at the same or deeper level.",
          },
          {
            label: "In-Place Char Mutation",
            desc: "Restores `word[i]` after testing `'a'..'z'` to avoid extra string allocations.",
          },
        ],
        walkthroughSteps: [
          "Insert `wordList` into `dict` and remove `startWord` if present; push `(\"der\", 1)`.",
          "Mutating `'e'->'f'` finds `\"dfr\"`, mutating `'r'->'s'` finds `\"des\"`; erase both and enqueue with `steps = 2`.",
          "Popping `\"des\"` mutates `'e'->'f'` to find `\"dfs\"` (`steps = 3`); popping `\"dfs\"` returns `3`.",
        ],
      },
      algorithm: {
        steps: [
          "Insert all words of `wordList` into a hash set `dict`; if `targetWord` is not in `dict`, return `0`.",
          "Erase `startWord` from `dict` if present and push `(startWord, 1)` into queue `q`.",
          "While `q` is non-empty, pop `(word, steps)`; if `word == targetWord`, return `steps`.",
          "For each index `i` in `0 .. M - 1` and each character `ch` in `'a'..'z'`, test mutated string: if in `dict`, erase it from `dict` and push `(mutated, steps + 1)`.",
          "If the queue empties without reaching `targetWord`, return `0`.",
        ],
        pseudocode: `function wordLadderLength(startWord, targetWord, wordList):
    dict = hashSet(wordList)
    if targetWord not in dict: return 0
    dict.remove(startWord)
    q = queue([(startWord, 1)])
    while q not empty:
        (word, steps) = q.pop()
        if word == targetWord: return steps
        for i from 0 to length(word) - 1:
            orig = word[i]
            for ch from 'a' to 'z':
                if ch == orig: continue
                word[i] = ch
                if word in dict:
                    dict.remove(word)
                    q.push((word, steps + 1))
            word[i] = orig
    return 0`,
      },
      code: {
        cpp: `#include <queue>
#include <string>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int wordLadderLength(string startWord, string targetWord, vector<string>& wordList) {
        unordered_set<string> dict(wordList.begin(), wordList.end());
        if (dict.find(targetWord) == dict.end()) return 0;
        dict.erase(startWord);

        queue<pair<string, int>> q;
        q.push({startWord, 1});

        while (!q.empty()) {
            auto [word, steps] = q.front();
            q.pop();
            if (word == targetWord) return steps;

            for (size_t i = 0; i < word.size(); ++i) {
                char orig = word[i];
                for (char ch = 'a'; ch <= 'z'; ++ch) {
                    if (ch == orig) continue;
                    word[i] = ch;
                    if (dict.erase(word)) {
                        q.push({word, steps + 1});
                    }
                }
                word[i] = orig;
            }
        }
        return 0;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int wordLadderLength(String startWord, String targetWord, List<String> wordList) {
        Set<String> dict = new HashSet<>(wordList);
        if (!dict.contains(targetWord)) return 0;
        dict.remove(startWord);

        Queue<String> q = new ArrayDeque<>();
        q.offer(startWord);
        int steps = 1;

        while (!q.isEmpty()) {
            int size = q.size();
            for (int s = 0; s < size; s++) {
                String word = q.poll();
                if (word.equals(targetWord)) return steps;
                char[] chars = word.toCharArray();
                for (int i = 0; i < chars.length; i++) {
                    char orig = chars[i];
                    for (char ch = 'a'; ch <= 'z'; ch++) {
                        if (ch == orig) continue;
                        chars[i] = ch;
                        String next = new String(chars);
                        if (dict.remove(next)) {
                            q.offer(next);
                        }
                    }
                    chars[i] = orig;
                }
            }
            steps++;
        }
        return 0;
    }
}`,
        lineByLineNotes: [
          "Checking `dict.contains(targetWord)` up front avoids an entire fruitless BFS when the target is missing.",
          "`dict.erase(word)` / `dict.remove(next)` atomically checks membership and marks the word visited.",
        ],
        equivalenceNote:
          "Both C++ and Java expand the implicit 26-branching BFS levels and prune visited words directly from the hash set.",
      },
      complexity: {
        time: "O(N * M^2 * 26)",
        space: "O(N * M)",
        timeExplanation:
          "At most N words enter the queue, each mutating M positions through 26 characters with O(M) string hashing/creation.",
        spaceExplanation:
          "The hash set and queue hold at most N strings of length M.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Explicit O(N^2) Pairwise Graph + BFS",
          optimized: "HashSet + 26-Letter Mutation BFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2 * M)",
          optimized: "O(N * M^2 * 26)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Faster if N is tiny and M is large",
          optimized: "Far faster and leaner on large word lists with short words (M <= 10)",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(N^2) edges consume excessive time and memory for large dictionaries",
          optimized: "26 * M branching adds constant overhead when M > N",
        },
      ],
      preferableReason:
        "In dictionary problems N grows much larger than word length M (<= 10), making 26-character hash lookups dramatically faster and O(N * M) in space.",
      tradeoffNote:
        "Bidirectional BFS from both `startWord` and `targetWord` further shrinks the search frontier in practice when dictionaries contain thousands of words.",
    },
    takeaways: {
      keyConcept:
        "Shortest transformation sequence is an unweighted shortest-path problem on an implicit graph where neighbors differ by one character.",
      algorithmicPattern: "Implicit Graph BFS + HashSet Visited Removal",
      commonMistakes: [
        "Returning edge count (`steps - 1`) instead of sequence word count (`steps`, including `startWord`).",
        "Failing to erase discovered words immediately from the hash set, causing exponential duplicate pushes.",
      ],
      edgeCases: [
        "`targetWord` absent from `wordList` must immediately return `0`.",
        "`startWord` already present inside `wordList` should be removed so BFS does not cycle back to it.",
      ],
      interviewTips: [
        "Compare `O(N^2 * M)` vs `O(N * M^2 * 26)` explicitly to justify choosing character mutation for short words.",
        "Offer bidirectional BFS as the natural follow-up optimization for very large dictionaries.",
      ],
      relatedProblemIds: [
        "word-ladder-ii",
        "shortest-path-in-undirected-graph-with-unit-weights",
        "minimum-multiplications-to-reach-end",
      ],
    },
  },
  {
    id: "word-ladder-ii",
    sequenceNumber: 362,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems",
    topicTitle: "Hard Problems",
    title: "Word ladder II",
    difficulty: "Pro",
    topicTags: ["Graphs", "Recursion & Backtracking", "Strings", "Hashing"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/word-ladder-ii",
      leetcodeUrl: "https://leetcode.com/problems/word-ladder-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/word-ladder-ii",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two distinct lowercase words beginWord and endWord and a dictionary wordList of unique equal-length words, return ALL shortest transformation sequences from beginWord to endWord. Each step changes a single letter into a word in wordList (beginWord need not be in wordList). Return an empty list if no valid transformation exists.",
      inputFormat:
        "Strings beginWord and endWord, and a list wordList of candidate dictionary words.",
      outputFormat:
        "Return a list of all shortest transformation sequences (each a list of strings from beginWord to endWord) in any order.",
      constraints: [
        "1 <= wordList.length <= 100",
        "1 <= wordList[i].length <= 10",
        "beginWord != endWord and all words have equal length",
      ],
      examples: [
        {
          input:
            'beginWord = "der", endWord = "dfs", wordList = ["des", "der", "dfr", "dgt", "dfs"]',
          output: '[["der", "dfr", "dfs"], ["der", "des", "dfs"]]',
          explanation:
            "Both sequences have the minimum length of 3 words and are valid single-letter paths.",
        },
        {
          input: 'beginWord = "gedk", endWord = "geek", wordList = ["geek", "gefk"]',
          output: '[["gedk", "geek"]]',
          explanation:
            'Only one shortest sequence of length 2 exists from "gedk" to "geek".',
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<string>> findSequences(string beginWord, string endWord, vector<string> &wordList)` | Java: `public List<List<String>> findSequences(String beginWord, String endWord, List<String> wordList)`.",
    },
    bruteForce: {
      label: "Path-Storing Level-by-Level BFS",
      intuition: {
        thinking:
          "Unlike Word Ladder I, we cannot delete a word from the dictionary the instant one path reaches it, because a second distinct path at the exact same BFS depth might also pass through that word. Instead, we can store full paths in the queue and delete newly used words only after an entire BFS level finishes.",
        coreIdea:
          "Queue whole paths starting with `[beginWord]`. Pop level by level: for the last word of each path, generate all valid 1-letter neighbors present in `dict`, push extended paths, and record the neighbors in `usedOnLevel`. After the level ends, erase everything in `usedOnLevel` from `dict`. Collect paths ending in `endWord` at the first level where `endWord` is reached.",
        whyItWorks:
          "All paths of length `L` are expanded together before words used at depth `L` are removed, guaranteeing every shortest path through shared intermediate nodes is preserved while longer paths are pruned.",
      },
      visual: {
        title: "Level-Batched Erasure BFS from \"der\" to \"dfs\"",
        caption: "Both [der, des] and [der, dfr] sit at level 2 before \"des\" and \"dfr\" are erased, letting both reach \"dfs\".",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 380,
          viewBoxHeight: 190,
          nodes: [
            { id: "der", x: 60, y: 95, label: "der", sub: "lvl 1", highlight: "accent" },
            { id: "des", x: 190, y: 45, label: "des", sub: "lvl 2", highlight: "warn" },
            { id: "dfr", x: 190, y: 145, label: "dfr", sub: "lvl 2", highlight: "warn" },
            { id: "dfs", x: 320, y: 95, label: "dfs", sub: "lvl 3 (2 paths)", highlight: "success" },
          ],
          edges: [
            { from: "der", to: "des", highlight: true },
            { from: "der", to: "dfr", highlight: true },
            { from: "des", to: "dfs", highlight: true },
            { from: "dfr", to: "dfs", highlight: true },
          ],
        },
        components: [
          {
            label: "Path Queue",
            desc: "Stores entire candidate prefixes `[beginWord, ..., curr]` inside the queue.",
          },
          {
            label: "usedOnLevel Buffer",
            desc: "Defers removing visited words from `dict` until the whole BFS depth finishes.",
          },
        ],
        walkthroughSteps: [
          "Level 1 expands `[der]`, generating `[der, des]` and `[der, dfr]`, then erases `des, dfr`.",
          "Level 2 expands both paths; both mutate into `dfs`, producing `[[der, des, dfs], [der, dfr, dfs]]`.",
          "Stop after Level 2 finishes because `endWord` was found.",
        ],
      },
      algorithm: {
        steps: [
          "Insert `wordList` into `dict`; if `endWord` is absent, return `[]`. Erase `beginWord`.",
          "Push `[beginWord]` into queue `q`.",
          "Process `q` strictly level by level (`sz = q.size()`): collect `usedOnLevel` words generated in this level.",
          "If a popped path ends at `endWord`, append it to `ans` and mark `found = true`. Otherwise generate all 1-char mutations present in `dict`, push extended paths, and add mutations to `usedOnLevel`.",
          "After each level, erase all words in `usedOnLevel` from `dict`. Break once `found` is `true`.",
        ],
        pseudocode: `function findSequences(beginWord, endWord, wordList):
    dict = hashSet(wordList)
    if endWord not in dict: return []
    dict.remove(beginWord)
    q = queue([[beginWord]])
    ans = []
    while q not empty and ans empty:
        sz = length(q)
        usedOnLevel = []
        for k from 1 to sz:
            path = q.pop()
            last = path.back()
            if last == endWord:
                ans.append(path)
                continue
            for each 1-char mutation next of last in dict:
                usedOnLevel.append(next)
                q.push(path + [next])
        for w in usedOnLevel: dict.remove(w)
    return ans`,
      },
      code: {
        cpp: `#include <queue>
#include <string>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<string>> findSequences(string beginWord, string endWord,
                                         vector<string>& wordList) {
        unordered_set<string> dict(wordList.begin(), wordList.end());
        vector<vector<string>> ans;
        if (dict.find(endWord) == dict.end()) return ans;
        dict.erase(beginWord);

        queue<vector<string>> q;
        q.push({beginWord});

        while (!q.empty() && ans.empty()) {
            int sz = static_cast<int>(q.size());
            vector<string> usedOnLevel;
            for (int k = 0; k < sz; ++k) {
                vector<string> path = q.front();
                q.pop();
                string last = path.back();
                if (last == endWord) {
                    ans.push_back(path);
                    continue;
                }
                for (size_t i = 0; i < last.size(); ++i) {
                    char orig = last[i];
                    for (char ch = 'a'; ch <= 'z'; ++ch) {
                        if (ch == orig) continue;
                        last[i] = ch;
                        if (dict.find(last) != dict.end()) {
                            usedOnLevel.push_back(last);
                            path.push_back(last);
                            q.push(path);
                            path.pop_back();
                        }
                    }
                    last[i] = orig;
                }
            }
            for (const string& w : usedOnLevel) {
                dict.erase(w);
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<String>> findSequences(String beginWord, String endWord, List<String> wordList) {
        Set<String> dict = new HashSet<>(wordList);
        List<List<String>> ans = new ArrayList<>();
        if (!dict.contains(endWord)) return ans;
        dict.remove(beginWord);

        Queue<List<String>> q = new ArrayDeque<>();
        q.offer(Arrays.asList(beginWord));

        while (!q.isEmpty() && ans.isEmpty()) {
            int sz = q.size();
            List<String> usedOnLevel = new ArrayList<>();
            for (int k = 0; k < sz; k++) {
                List<String> path = q.poll();
                String last = path.get(path.size() - 1);
                if (last.equals(endWord)) {
                    ans.add(path);
                    continue;
                }
                char[] chars = last.toCharArray();
                for (int i = 0; i < chars.length; i++) {
                    char orig = chars[i];
                    for (char ch = 'a'; ch <= 'z'; ch++) {
                        if (ch == orig) continue;
                        chars[i] = ch;
                        String next = new String(chars);
                        if (dict.contains(next)) {
                            usedOnLevel.add(next);
                            List<String> nextPath = new ArrayList<>(path);
                            nextPath.add(next);
                            q.offer(nextPath);
                        }
                    }
                    chars[i] = orig;
                }
            }
            for (String w : usedOnLevel) dict.remove(w);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Loop condition `ans.isEmpty()` halts BFS immediately after completing the shortest level containing `endWord`.",
          "Deleting `usedOnLevel` only after all `sz` paths of the current depth expand keeps multiple shortest paths into the same intermediate node alive.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical level-batched path-storing BFS to collect every shortest sequence.",
      },
      complexity: {
        time: "O(P * L * M + N * M^2 * 26)",
        space: "O(P * L * M)",
        timeExplanation:
          "Cloning full path vectors of length up to L into the queue multiplies by the number of candidate paths P explored across intermediate levels.",
        spaceExplanation:
          "The queue simultaneously stores all partial shortest-candidate paths rather than just single words.",
      },
    },
    optimized: {
      label: "Shortest-Distance BFS + Backward DFS Reconstruction",
      intuition: {
        thinking:
          "Copying full paths inside the BFS queue wastes massive memory and clones dead-end branches that never reach `endWord`. Instead, separate finding distances from reconstructing paths: first compute `dist[word]` with a lean word-only BFS, then backtrack strictly backwards from `endWord` to `beginWord`.",
        coreIdea:
          "Phase 1: Run standard word-only BFS from `beginWord` recording `dist[word]` in a hash map and erasing visited words immediately from `dict` until `endWord`'s level is reached. Phase 2: Run DFS backwards from `endWord` to `beginWord`, stepping only to 1-char mutations `prev` where `dist[prev] == dist[curr] - 1`, then reverse each path when `beginWord` is reached.",
        whyItWorks:
          "Backward DFS only walks along predecessors guaranteed to reach `beginWord` at distance `dist[curr] - 1`. Dead-end branches away from `endWord` are never touched during reconstruction, and no paths are ever copied into the BFS queue.",
        bruteForceBottleneck:
          "Storing and copying full path lists in the BFS queue explodes memory on diamond graphs and wastes work expanding branches that never reach `endWord`.",
        eliminatedWork:
          "Eliminates path cloning in BFS and never explores dead-end branches during DFS path reconstruction.",
        techniqueUsed: "Two-Phase Shortest-Path DAG (BFS Distance Map + Backward DFS)",
        comparisonWithBruteForce:
          "Drastically cuts BFS space from O(P * L * M) down to O(N * M) and only allocates lists for valid shortest answers.",
      },
      visual: {
        title: "Phase 1 Distance Map + Phase 2 Backward DFS",
        caption: "BFS sets dist={der:1, des:2, dfr:2, dfs:3}; backward DFS walks only edges with dist[prev]==dist[curr]-1.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 380,
          viewBoxHeight: 190,
          nodes: [
            { id: "dfs", x: 60, y: 95, label: "dfs", sub: "d=3 (start DFS)", highlight: "accent" },
            { id: "des", x: 190, y: 45, label: "des", sub: "d=2 (d-1)", highlight: "success" },
            { id: "dfr", x: 190, y: 145, label: "dfr", sub: "d=2 (d-1)", highlight: "success" },
            { id: "der", x: 320, y: 95, label: "der", sub: "d=1 (base)", highlight: "success" },
          ],
          edges: [
            { from: "dfs", to: "des", highlight: true },
            { from: "dfs", to: "dfr", highlight: true },
            { from: "des", to: "der", highlight: true },
            { from: "dfr", to: "der", highlight: true },
          ],
        },
        components: [
          {
            label: "Distance Map (dist)",
            desc: "Records exact shortest BFS depth from `beginWord` for every discovered word.",
          },
          {
            label: "Backward DFS Filter",
            desc: "Accepts neighbor `prev` iff `dist[prev] == dist[curr] - 1`, reversing at `beginWord`.",
          },
        ],
        walkthroughSteps: [
          "Phase 1 BFS records `dist[der]=1, dist[des]=2, dist[dfr]=2, dist[dfs]=3` and stops.",
          "Phase 2 DFS starts at `dfs` (d=3) -> explores `des` (d=2) -> `der` (d=1) -> records `[\"der\", \"des\", \"dfs\"]`.",
          "Backtracks to `dfs` -> explores `dfr` (d=2) -> `der` (d=1) -> records `[\"der\", \"dfr\", \"dfs\"]`.",
        ],
      },
      algorithm: {
        steps: [
          "Insert `wordList` into `dict`; if `endWord` is missing, return `[]`. Erase `beginWord`.",
          "Phase 1 BFS: set `dist[beginWord] = 1`, enqueue `beginWord`. Pop `word`, mutate each char `'a'..'z'`; if found in `dict`, erase it, set `dist[next] = dist[word] + 1`, and push `next`. Stop expanding once `endWord` is popped.",
          "If `endWord` is absent from `dist`, return `[]`.",
          "Phase 2 DFS: start from `curr = endWord` with `path = [endWord]`. When `curr == beginWord`, reverse a copy of `path` into `ans`. Otherwise try all 1-char mutations `prev` present in `dist` with `dist[prev] == dist[curr] - 1`.",
        ],
        pseudocode: `function findSequences(beginWord, endWord, wordList):
    dict = hashSet(wordList)
    if endWord not in dict: return []
    dict.remove(beginWord)
    dist = {beginWord: 1}
    q = queue([beginWord])
    while q not empty:
        word = q.pop()
        if word == endWord: break
        d = dist[word]
        for each 1-char mutation next of word in dict:
            dict.remove(next)
            dist[next] = d + 1
            q.push(next)
    if endWord not in dist: return []
    ans = []
    dfs(endWord, [endWord], dist, beginWord, ans)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <queue>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    void dfs(string curr, const string& beginWord,
             const unordered_map<string, int>& dist,
             vector<string>& path, vector<vector<string>>& ans) {
        if (curr == beginWord) {
            vector<string> seq(path.rbegin(), path.rend());
            ans.push_back(std::move(seq));
            return;
        }
        int curDist = dist.at(curr);
        for (size_t i = 0; i < curr.size(); ++i) {
            char orig = curr[i];
            for (char ch = 'a'; ch <= 'z'; ++ch) {
                if (ch == orig) continue;
                curr[i] = ch;
                auto it = dist.find(curr);
                if (it != dist.end() && it->second + 1 == curDist) {
                    path.push_back(curr);
                    dfs(curr, beginWord, dist, path, ans);
                    path.pop_back();
                }
            }
            curr[i] = orig;
        }
    }

public:
    vector<vector<string>> findSequences(string beginWord, string endWord,
                                         vector<string>& wordList) {
        unordered_set<string> dict(wordList.begin(), wordList.end());
        vector<vector<string>> ans;
        if (dict.find(endWord) == dict.end()) return ans;
        dict.erase(beginWord);

        unordered_map<string, int> dist;
        dist[beginWord] = 1;
        queue<string> q;
        q.push(beginWord);

        while (!q.empty()) {
            string word = q.front();
            q.pop();
            if (word == endWord) break;
            int d = dist[word];
            for (size_t i = 0; i < word.size(); ++i) {
                char orig = word[i];
                for (char ch = 'a'; ch <= 'z'; ++ch) {
                    if (ch == orig) continue;
                    word[i] = ch;
                    if (dict.erase(word)) {
                        dist[word] = d + 1;
                        q.push(word);
                    }
                }
                word[i] = orig;
            }
        }

        if (dist.find(endWord) == dist.end()) return ans;
        vector<string> path = {endWord};
        dfs(endWord, beginWord, dist, path, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void dfs(String curr, String beginWord, Map<String, Integer> dist,
                     List<String> path, List<List<String>> ans) {
        if (curr.equals(beginWord)) {
            List<String> seq = new ArrayList<>(path);
            Collections.reverse(seq);
            ans.add(seq);
            return;
        }
        int curDist = dist.get(curr);
        char[] chars = curr.toCharArray();
        for (int i = 0; i < chars.length; i++) {
            char orig = chars[i];
            for (char ch = 'a'; ch <= 'z'; ch++) {
                if (ch == orig) continue;
                chars[i] = ch;
                String prev = new String(chars);
                Integer prevDist = dist.get(prev);
                if (prevDist != null && prevDist + 1 == curDist) {
                    path.add(prev);
                    dfs(prev, beginWord, dist, path, ans);
                    path.remove(path.size() - 1);
                }
            }
            chars[i] = orig;
        }
    }

    public List<List<String>> findSequences(String beginWord, String endWord, List<String> wordList) {
        Set<String> dict = new HashSet<>(wordList);
        List<List<String>> ans = new ArrayList<>();
        if (!dict.contains(endWord)) return ans;
        dict.remove(beginWord);

        Map<String, Integer> dist = new HashMap<>();
        dist.put(beginWord, 1);
        Queue<String> q = new ArrayDeque<>();
        q.offer(beginWord);

        while (!q.isEmpty()) {
            String word = q.poll();
            if (word.equals(endWord)) break;
            int d = dist.get(word);
            char[] chars = word.toCharArray();
            for (int i = 0; i < chars.length; i++) {
                char orig = chars[i];
                for (char ch = 'a'; ch <= 'z'; ch++) {
                    if (ch == orig) continue;
                    chars[i] = ch;
                    String next = new String(chars);
                    if (dict.remove(next)) {
                        dist.put(next, d + 1);
                        q.offer(next);
                    }
                }
                chars[i] = orig;
            }
        }

        if (!dist.containsKey(endWord)) return ans;
        List<String> path = new ArrayList<>();
        path.add(endWord);
        dfs(endWord, beginWord, dist, path, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Stopping BFS as soon as `word == endWord` is popped is safe because all words at depth `< dist[endWord]` have already expanded and updated `dist`.",
          "Walking backwards from `endWord` to `beginWord` guarantees every DFS branch succeeds in producing a valid shortest sequence.",
        ],
        equivalenceNote:
          "Both C++ and Java compute identical `dist` maps in BFS and reconstruct all shortest paths backwards via DFS.",
      },
      complexity: {
        time: "O(N * M^2 * 26 + A * L * M)",
        space: "O(N * M + A * L * M)",
        timeExplanation:
          "BFS takes O(N * M^2 * 26); backward DFS only visits edges belonging to the A actual shortest sequences of length L.",
        spaceExplanation:
          "Stores the `dist` map of size <= N and output sequences of total size A * L.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Path-Storing Level-Batched BFS",
          optimized: "Word-Only BFS Distance Map + Backward DFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(P * L * M + N * M^2 * 26)",
          optimized: "O(N * M^2 * 26 + A * L * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(P * L * M)",
          optimized: "O(N * M + A * L * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Single-pass queue logic without separate DFS",
          optimized: "Passes strict LeetCode memory/time limits; zero dead-end backtracking",
        },
        {
          parameter: "Limitations",
          bruteForce: "Memory blowup from cloning paths inside queue",
          optimized: "Requires reversing collected paths at base case",
        },
      ],
      preferableReason:
        "Decoupling BFS distance discovery from backward DFS path reconstruction avoids cloning partial paths in the queue and eliminates dead-end search.",
      tradeoffNote:
        "In worst-case diamond graphs, the number of valid shortest sequences A itself can be exponential, which is bounded by output size.",
    },
    takeaways: {
      keyConcept:
        "To enumerate all shortest paths cleanly, run BFS to build a level-layered DAG (`dist[prev] + 1 == dist[curr]`), then backtrack backwards from the destination.",
      algorithmicPattern: "BFS Shortest-Path DAG + Backward DFS Enumeration",
      commonMistakes: [
        "Running forward DFS from `beginWord` on `dist[next] == dist[curr] + 1`, which still wastes exponential time on branches that never reach `endWord`.",
        "Forgetting to reverse the backward-collected path when hitting `beginWord`.",
      ],
      edgeCases: [
        "`endWord` unreachable or absent from `wordList` returns `[]`.",
        "`beginWord` missing from `wordList` must still work because only transformed words must reside in `wordList`.",
      ],
      interviewTips: [
        "Explain why walking *backwards* from `endWord` strictly visits valid shortest-path ancestors while walking *forwards* hits dead ends.",
        "Mention why `dict.erase(word)` inside Phase 1 does NOT lose any shortest paths: `dist[word]` is unique regardless of which parent discovered `word` first.",
      ],
      relatedProblemIds: ["word-ladder-i", "print-shortest-path-", "number-of-ways-to-arrive-at-destination"],
    },
  },
  {
    id: "dijkstra's-algorithm",
    sequenceNumber: 363,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Dijkstra's algorithm",
    difficulty: "Core",
    topicTags: ["Graphs", "Heaps"],
    patternTags: ["Shortest Path", "Priority Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/dijkstra's-algorithm",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/dijkstras-algorithm",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an undirected weighted graph with V vertices numbered 0 to V - 1 and an edge list edges where each entry is [u, v, weight] (non-negative weights), compute the shortest distance from source vertex S to every vertex 0 .. V - 1. If a vertex is unreachable from S, report its distance as 10^9.",
      inputFormat:
        "Integer V, edge list edges of [u, v, weight] triples, and integer source vertex S.",
      outputFormat:
        "Return an integer list/array of size V holding the shortest distance from S to each vertex, or 10^9 if unreachable.",
      constraints: [
        "1 <= V <= 10^4",
        "0 <= weight <= 10^4",
        "1 <= edges.length <= V * (V - 1) / 2",
        "0 <= S < V",
      ],
      examples: [
        {
          input: "V = 2, edges = [[0, 1, 9]], S = 0",
          output: "[0, 9]",
          explanation:
            "Distance from source 0 to itself is 0, and to vertex 1 is 9.",
        },
        {
          input: "V = 3, edges = [[0, 1, 1], [0, 2, 6], [1, 2, 3]], S = 2",
          output: "[4, 3, 0]",
          explanation:
            "Shortest path from 2 to 0 goes 2 -> 1 -> 0 (3 + 1 = 4); shortest path to 1 is direct (3).",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> dijkstra(int V, vector<vector<int>> edges, int S)` | Java: `public int[] dijkstra(int V, ArrayList<ArrayList<Integer>> edges, int S)`.",
    },
    bruteForce: {
      label: "Array-Scan Dijkstra (Without Priority Queue)",
      intuition: {
        thinking:
          "Dijkstra's greedy rule always settles the unvisited vertex with the smallest tentative distance. Without a heap, we can simply scan the `dist` array linearly in each of the V steps to locate that minimum unvisited vertex.",
        coreIdea:
          "Build an undirected weighted adjacency list from `edges`. Maintain `dist[V]` initialized to `10^9` (`dist[S] = 0`) and `vis[V] = false`. Repeat `V` times: linearly scan `0 .. V - 1` for the unvisited vertex `u` with smallest `dist[u]`, mark `vis[u] = true`, and relax all neighbors `(v, w)`.",
        whyItWorks:
          "Because all edge weights are non-negative, the unvisited vertex with minimum tentative distance cannot be improved via any other unvisited vertex, so its distance is final.",
      },
      visual: {
        title: "Array-Scan Dijkstra on V = 3, S = 2",
        caption: "Step 1 settles vertex 2 (d=0), Step 2 picks min unvisited vertex 1 (d=3) and relaxes 0 to 4.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 360,
          viewBoxHeight: 190,
          nodes: [
            { id: "2", x: 65, y: 95, label: "2 (S)", sub: "d=0", highlight: "accent" },
            { id: "1", x: 185, y: 150, label: "1", sub: "d=3", highlight: "success" },
            { id: "0", x: 295, y: 55, label: "0", sub: "6 -> 4", highlight: "success" },
          ],
          edges: [
            { from: "2", to: "1", weight: "3", highlight: true },
            { from: "1", to: "0", weight: "1", highlight: true },
            { from: "2", to: "0", weight: "6", dashed: true },
          ],
        },
        components: [
          {
            label: "Linear Minimum Scan",
            desc: "Loops `i = 0 .. V - 1` to choose the next closest unsettled vertex.",
          },
          {
            label: "Undirected Adjacency List",
            desc: "Converts flat `[u, v, w]` edges into both `u -> (v, w)` and `v -> (u, w)`.",
          },
        ],
        walkthroughSteps: [
          "Set `dist = [INF, INF, 0]` and `vis = [false, false, false]`.",
          "Iter 1 picks `u = 2`, relaxes `dist[1] = 3` and `dist[0] = 6`.",
          "Iter 2 picks `u = 1` (`3 < 6`), relaxes `dist[0] = min(6, 3 + 1) = 4`; Iter 3 settles `0`.",
        ],
      },
      algorithm: {
        steps: [
          "Construct undirected adjacency list `adj[V]` from `edges`.",
          "Initialize `dist[V]` to `10^9`, `dist[S] = 0`, and `vis[V] = false`.",
          "Repeat `V` times: scan `0 .. V - 1` for unvisited `u` minimizing `dist[u]`.",
          "If `u == -1` or `dist[u] == 10^9`, break. Otherwise mark `vis[u] = true` and relax each `(v, w)` in `adj[u]`.",
          "Return `dist`.",
        ],
        pseudocode: `function dijkstra(V, edges, S):
    adj = undirected weighted adj of size V
    dist = array(V, 10^9), dist[S] = 0
    vis = array(V, false)
    for step from 1 to V:
        u = unvisited vertex with smallest dist[u]
        if u == -1 or dist[u] == 10^9: break
        vis[u] = true
        for (v, w) in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> dijkstra(int V, vector<vector<int>> edges, int S) {
        const int INF = 1000000000;
        vector<vector<pair<int, int>>> adj(V);
        for (const auto& e : edges) {
            adj[e[0]].push_back({e[1], e[2]});
            adj[e[1]].push_back({e[0], e[2]});
        }

        vector<int> dist(V, INF);
        vector<bool> vis(V, false);
        dist[S] = 0;

        for (int step = 0; step < V; ++step) {
            int u = -1;
            for (int i = 0; i < V; ++i) {
                if (!vis[i] && (u == -1 || dist[i] < dist[u])) {
                    u = i;
                }
            }
            if (u == -1 || dist[u] == INF) break;
            vis[u] = true;
            for (const auto& edge : adj[u]) {
                int v = edge.first;
                int w = edge.second;
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                }
            }
        }
        return dist;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] dijkstra(int V, ArrayList<ArrayList<Integer>> edges, int S) {
        final int INF = 1000000000;
        List<List<int[]>> adj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) adj.add(new ArrayList<>());
        for (ArrayList<Integer> e : edges) {
            int u = e.get(0), v = e.get(1), w = e.get(2);
            adj.get(u).add(new int[]{v, w});
            adj.get(v).add(new int[]{u, w});
        }

        int[] dist = new int[V];
        Arrays.fill(dist, INF);
        boolean[] vis = new boolean[V];
        dist[S] = 0;

        for (int step = 0; step < V; step++) {
            int u = -1;
            for (int i = 0; i < V; i++) {
                if (!vis[i] && (u == -1 || dist[i] < dist[u])) {
                    u = i;
                }
            }
            if (u == -1 || dist[u] == INF) break;
            vis[u] = true;
            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                }
            }
        }
        return dist;
    }
}`,
        lineByLineNotes: [
          "Converting the flat `edges` list into `adj` prevents scanning all E edges on every settled vertex.",
          "Breaking when `dist[u] == INF` stops early if remaining vertices lie in disconnected components.",
        ],
        equivalenceNote:
          "Both C++ and Java implement classical O(V^2 + E) array-scan Dijkstra returning `10^9` for unreachable vertices.",
      },
      complexity: {
        time: "O(V^2 + E)",
        space: "O(V + E)",
        timeExplanation:
          "Selecting the minimum unvisited vertex scans V elements V times (`O(V^2)`), and edge relaxations run once per edge (`O(E)`).",
        spaceExplanation:
          "Adjacency list stores 2E entries while `dist` and `vis` take O(V) space.",
      },
    },
    optimized: {
      label: "Min-Heap (Priority Queue) Dijkstra",
      intuition: {
        thinking:
          "Scanning all V vertices linearly just to find the single closest unvisited vertex wastes O(V^2) time on sparse graphs. Storing `(dist, vertex)` pairs in a min-heap retrieves the minimum candidate in O(log V) time.",
        coreIdea:
          "Maintain a min-heap ordered by distance and initialize `dist[S] = 0` with `(0, S)` pushed onto the heap. Pop `(d, u)`: if `d > dist[u]`, skip it as stale; otherwise relax every neighbor `(v, w)`, pushing `(dist[v], v)` whenever `dist[u] + w < dist[v]`.",
        whyItWorks:
          "Because edges are non-negative, the smallest `(d, u)` in the heap that matches `dist[u]` is guaranteed final. Skipping stale entries (`d > dist[u]`) achieves lazy deletion without needing decrease-key.",
        bruteForceBottleneck:
          "Linearly scanning `dist[0 .. V - 1]` takes O(V^2), timing out on sparse graphs with `V = 10^4`.",
        eliminatedWork:
          "Replaces the O(V) minimum-finding scan per step with an O(log V) heap extraction.",
        techniqueUsed: "Min-Heap Priority Queue + Lazy Deletion",
        comparisonWithBruteForce:
          "Improves sparse-graph runtime from O(V^2 + E) to O((V + E) log V).",
      },
      visual: {
        title: "Min-Heap Dijkstra Trace on V = 3, S = 2",
        caption: "Heap pops (0, 2) -> pushes (3, 1), (6, 0) -> pops (3, 1) -> pushes improved (4, 0) -> skips stale (6, 0).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pop (0, 2)",
              statusNote: "Heap: [(3,1), (6,0)]",
              cells: [
                { label: "0: d=6", highlight: "warn" },
                { label: "1: d=3", highlight: "accent" },
                { label: "2: d=0", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pop (3, 1)",
              statusNote: "Relax 0: 3+1=4 < 6; Heap: [(4,0), (6,0)]",
              cells: [
                { label: "0: d=4", highlight: "success" },
                { label: "1: d=3", highlight: "dim" },
                { label: "2: d=0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pop (4, 0), skip (6, 0)",
              statusNote: "6 > dist[0]=4 (stale skipped)",
              cells: [
                { label: "0: d=4", highlight: "success" },
                { label: "1: d=3", highlight: "success" },
                { label: "2: d=0", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Min-Heap Priority Queue",
            desc: "Always surfaces the smallest `(distance, vertex)` pair in O(log V).",
          },
          {
            label: "Stale-Entry Guard (d > dist[u])",
            desc: "Discards outdated heap duplicates cleanly in O(1) without a `visited` array.",
          },
        ],
        walkthroughSteps: [
          "Push `(0, 2)` with `dist = [1e9, 1e9, 0]`.",
          "Pop `(0, 2)` -> relax `1` to 3 and `0` to 6, pushing `(3, 1)` and `(6, 0)`.",
          "Pop `(3, 1)` -> relax `0` to 4, pushing `(4, 0)`. Pop `(4, 0)` and discard stale `(6, 0)`.",
        ],
      },
      algorithm: {
        steps: [
          "Build undirected weighted adjacency list `adj[V]` from `edges`.",
          "Initialize `dist[V]` to `10^9`, set `dist[S] = 0`, and push `(0, S)` into a min-heap.",
          "While the heap is non-empty, pop `(d, u)`. If `d > dist[u]`, continue.",
          "For each `(v, w)` in `adj[u]`, if `d + w < dist[v]`, update `dist[v] = d + w` and push `(dist[v], v)`.",
          "Return `dist`.",
        ],
        pseudocode: `function dijkstra(V, edges, S):
    adj = undirected weighted adj of size V
    dist = array(V, 10^9), dist[S] = 0
    pq = MinHeap([(0, S)])
    while pq not empty:
        (d, u) = pq.pop()
        if d > dist[u]: continue
        for (v, w) in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                pq.push((dist[v], v))
    return dist`,
      },
      code: {
        cpp: `#include <functional>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> dijkstra(int V, vector<vector<int>> edges, int S) {
        const int INF = 1000000000;
        vector<vector<pair<int, int>>> adj(V);
        for (const auto& e : edges) {
            adj[e[0]].push_back({e[1], e[2]});
            adj[e[1]].push_back({e[0], e[2]});
        }

        vector<int> dist(V, INF);
        dist[S] = 0;
        using P = pair<int, int>;
        priority_queue<P, vector<P>, greater<P>> pq;
        pq.push({0, S});

        while (!pq.empty()) {
            auto [d, u] = pq.top();
            pq.pop();
            if (d > dist[u]) continue;
            for (const auto& edge : adj[u]) {
                int v = edge.first;
                int w = edge.second;
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    pq.push({dist[v], v});
                }
            }
        }
        return dist;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] dijkstra(int V, ArrayList<ArrayList<Integer>> edges, int S) {
        final int INF = 1000000000;
        List<List<int[]>> adj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) adj.add(new ArrayList<>());
        for (ArrayList<Integer> e : edges) {
            int u = e.get(0), v = e.get(1), w = e.get(2);
            adj.get(u).add(new int[]{v, w});
            adj.get(v).add(new int[]{u, w});
        }

        int[] dist = new int[V];
        Arrays.fill(dist, INF);
        dist[S] = 0;

        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.offer(new int[]{0, S});

        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int d = cur[0], u = cur[1];
            if (d > dist[u]) continue;
            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    pq.offer(new int[]{dist[v], v});
                }
            }
        }
        return dist;
    }
}`,
        lineByLineNotes: [
          "Pairing distance first (`{dist[v], v}`) lets `greater<pair<int,int>>` compare distances before vertex IDs.",
          "The `if (d > dist[u]) continue;` guard is critical to prevent re-expanding edges for outdated heap entries.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical Min-Heap Dijkstra with lazy deletion and return `10^9` for unreachable nodes.",
      },
      complexity: {
        time: "O((V + E) log V)",
        space: "O(V + E)",
        timeExplanation:
          "Each relaxation pushes at most one entry into the heap (at most E active entries), so heap operations cost O(E log E) = O(E log V).",
        spaceExplanation:
          "Adjacency list stores 2E entries, `dist` takes O(V), and the heap holds at most O(E) pairs.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Array-scan Dijkstra without heap",
          optimized: "Min-Heap (Priority Queue) Dijkstra",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(V^2 + E)",
          optimized: "O((V + E) log V)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V + E)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Avoids heap overhead on very dense graphs where E ~ V^2",
          optimized: "Dramatically faster on sparse graphs up to V = 10^4",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic time O(V^2) times out on large sparse graphs",
          optimized: "Fails if any edge weight is negative",
        },
      ],
      preferableReason:
        "Most interview and competitive graphs are sparse, where O((V + E) log V) easily beats O(V^2) while keeping implementation concise.",
      tradeoffNote:
        "On extremely dense graphs (E ~ V^2) with `V <= 2000`, array-scan Dijkstra can outperform a heap due to avoiding O(V^2 log V) heap pushes.",
    },
    takeaways: {
      keyConcept:
        "Greedy settlement of the closest unvisited node is valid iff all edge weights are non-negative; a min-heap accelerates minimum extraction to O(log V).",
      algorithmicPattern: "Greedy Shortest Path (Dijkstra's Algorithm)",
      commonMistakes: [
        "Omitting `if (d > dist[u]) continue;`, causing redundant O(E^2) neighbor loops.",
        "Using Dijkstra on graphs with negative-weight edges, where greedy settlement breaks.",
      ],
      edgeCases: [
        "Disconnected vertices must retain `10^9` (not `-1` here, matching the problem specification).",
        "Zero-weight edges (`weight == 0`) are valid and handled accurately by Dijkstra.",
      ],
      interviewTips: [
        "Explain why `d > dist[u]` replaces decrease-key in standard library heaps (`std::priority_queue`, `java.util.PriorityQueue`).",
        "Contrast `priority_queue` vs balanced BST (`std::set`) where `set` supports erasing stale entries eagerly at slightly higher constant cost.",
      ],
      relatedProblemIds: ["print-shortest-path-", "network-delay-time", "bellman-ford-algorithm"],
    },
  },
  {
    id: "print-shortest-path-",
    sequenceNumber: 364,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Print Shortest Path",
    difficulty: "Core",
    topicTags: ["Graphs", "Heaps"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/print-shortest-path-",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/print-shortest-path",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a 1-indexed undirected weighted graph with n vertices (1 to n) and m edges where edges[i] = [a, b, w], find the shortest path from vertex 1 to vertex n. If reachable, return a list whose first element is the total shortest path weight followed by the sequence of vertices from 1 to n; if unreachable, return [-1].",
      inputFormat:
        "Integers n and m, and a 2D array edges of [a, b, weight] triples (1-indexed vertices).",
      outputFormat:
        "Return a list [totalWeight, 1, ..., n] if vertex n is reachable from vertex 1, or [-1] otherwise.",
      constraints: [
        "2 <= n <= 10^4",
        "0 <= m <= 2 * 10^4",
        "1 <= a, b <= n",
        "1 <= w <= 10^5",
      ],
      examples: [
        {
          input:
            "n = 5, m = 6, edges = [[1,2,2], [2,5,5], [2,3,4], [1,4,1], [4,3,3], [3,5,1]]",
          output: "[5, 1, 4, 3, 5]",
          explanation:
            "Path 1 -> 4 -> 3 -> 5 has minimum total weight 1 + 3 + 1 = 5.",
        },
        {
          input: "n = 3, m = 1, edges = [[1, 2, 2]]",
          output: "[-1]",
          explanation:
            "Vertex 3 is unreachable from vertex 1, so return [-1].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> shortestPath(int n, int m, vector<vector<int>> &edges)` | Java: `public List<Integer> shortestPath(int n, int m, int[][] edges)`.",
    },
    bruteForce: {
      label: "Array-Scan Dijkstra with Parent Tracking",
      intuition: {
        thinking:
          "Computing only `dist[n]` is not enough—we must also reconstruct the actual vertex sequence from 1 to n. Whenever an edge `u -> v` improves `dist[v]`, recording `parent[v] = u` creates backward pointers all the way back to vertex 1.",
        coreIdea:
          "Build a 1-indexed adjacency list of size `n + 1`. Run array-scan Dijkstra (`O(n^2)`) from source `1`, updating `parent[v] = u` on every relaxation. Afterward, if `dist[n] == INF`, return `[-1]`; otherwise follow `parent` pointers from `n` back to `1`, reverse the sequence, and prepend `dist[n]`.",
        whyItWorks:
          "Because every vertex keeps its best predecessor whenever `dist[v]` strictly decreases, the final `parent` chain forms a shortest-path tree rooted at `1`.",
      },
      visual: {
        title: "Parent-Pointer Shortest-Path Tree on n = 5",
        caption: "Relaxing 1 -> 4 -> 3 -> 5 sets parent=[0, 1, 1, 4, 1, 3] and dist[5]=5.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 400,
          viewBoxHeight: 195,
          nodes: [
            { id: "1", x: 55, y: 95, label: "1", sub: "d=0, p=1", highlight: "accent" },
            { id: "2", x: 175, y: 40, label: "2", sub: "d=2, p=1" },
            { id: "4", x: 175, y: 150, label: "4", sub: "d=1, p=1", highlight: "success" },
            { id: "3", x: 265, y: 150, label: "3", sub: "d=4, p=4", highlight: "success" },
            { id: "5", x: 345, y: 95, label: "5", sub: "d=5, p=3", highlight: "success" },
          ],
          edges: [
            { from: "1", to: "2", weight: "2" },
            { from: "2", to: "5", weight: "5" },
            { from: "2", to: "3", weight: "4" },
            { from: "1", to: "4", weight: "1", highlight: true },
            { from: "4", to: "3", weight: "3", highlight: true },
            { from: "3", to: "5", weight: "1", highlight: true },
          ],
        },
        components: [
          {
            label: "Parent Array (parent[1..n])",
            desc: "Initialized to `parent[i] = i` so backtracking stops cleanly at `parent[1] == 1`.",
          },
          {
            label: "Reverse + Weight Prepend",
            desc: "Collects `[5, 3, 4, 1]`, reverses to `[1, 4, 3, 5]`, and prepends `5`.",
          },
        ],
        walkthroughSteps: [
          "Set `dist[1] = 0`, `parent[i] = i`, `vis = false`.",
          "Iter 1 picks 1 -> sets `dist[4]=1, parent[4]=1`; Iter 2 picks 4 -> sets `dist[3]=4, parent[3]=4`.",
          "Settle 3 -> sets `dist[5]=5, parent[5]=3`. Trace `5 -> 3 -> 4 -> 1` and return `[5, 1, 4, 3, 5]`.",
        ],
      },
      algorithm: {
        steps: [
          "Build 1-indexed undirected adjacency list `adj[n + 1]`.",
          "Initialize `dist[n + 1]` to `INF` (`dist[1] = 0`), `parent[i] = i`, and `vis[n + 1] = false`.",
          "Run `n` iterations picking unvisited `u` with minimum `dist[u]`, marking `vis[u] = true`, and relaxing neighbors while updating `parent[v] = u`.",
          "If `dist[n] == INF`, return `[-1]`.",
          "Walk `cur = n` back to `1` via `parent[cur]`, reverse the path, and insert `dist[n]` at the front.",
        ],
        pseudocode: `function shortestPath(n, m, edges):
    adj = 1-indexed weighted adj of size n + 1
    dist = array(n + 1, INF), dist[1] = 0
    parent = [0, 1, ..., n]
    vis = array(n + 1, false)
    for step from 1 to n:
        u = unvisited vertex in 1..n minimizing dist[u]
        if u == -1 or dist[u] == INF: break
        vis[u] = true
        for (v, w) in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                parent[v] = u
    if dist[n] == INF: return [-1]
    path = []
    cur = n
    while parent[cur] != cur:
        path.append(cur)
        cur = parent[cur]
    path.append(1)
    reverse(path)
    return [dist[n]] + path`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> shortestPath(int n, int m, vector<vector<int>>& edges) {
        (void)m;
        const long long INF = 1e15;
        vector<vector<pair<int, int>>> adj(n + 1);
        for (const auto& e : edges) {
            adj[e[0]].push_back({e[1], e[2]});
            adj[e[1]].push_back({e[0], e[2]});
        }

        vector<long long> dist(n + 1, INF);
        vector<int> parent(n + 1);
        vector<bool> vis(n + 1, false);
        for (int i = 1; i <= n; ++i) parent[i] = i;
        dist[1] = 0;

        for (int step = 0; step < n; ++step) {
            int u = -1;
            for (int i = 1; i <= n; ++i) {
                if (!vis[i] && (u == -1 || dist[i] < dist[u])) {
                    u = i;
                }
            }
            if (u == -1 || dist[u] == INF) break;
            vis[u] = true;
            for (const auto& edge : adj[u]) {
                int v = edge.first;
                int w = edge.second;
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    parent[v] = u;
                }
            }
        }

        if (dist[n] == INF) return {-1};
        vector<int> path;
        int cur = n;
        while (parent[cur] != cur) {
            path.push_back(cur);
            cur = parent[cur];
        }
        path.push_back(1);
        path.push_back(static_cast<int>(dist[n]));
        reverse(path.begin(), path.end());
        return path;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> shortestPath(int n, int m, int[][] edges) {
        final long INF = (long) 1e15;
        List<List<int[]>> adj = new ArrayList<>(n + 1);
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(new int[]{e[1], e[2]});
            adj.get(e[1]).add(new int[]{e[0], e[2]});
        }

        long[] dist = new long[n + 1];
        Arrays.fill(dist, INF);
        int[] parent = new int[n + 1];
        for (int i = 1; i <= n; i++) parent[i] = i;
        boolean[] vis = new boolean[n + 1];
        dist[1] = 0;

        for (int step = 0; step < n; step++) {
            int u = -1;
            for (int i = 1; i <= n; i++) {
                if (!vis[i] && (u == -1 || dist[i] < dist[u])) {
                    u = i;
                }
            }
            if (u == -1 || dist[u] == INF) break;
            vis[u] = true;
            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    parent[v] = u;
                }
            }
        }

        if (dist[n] == INF) return Collections.singletonList(-1);
        List<Integer> path = new ArrayList<>();
        int cur = n;
        while (parent[cur] != cur) {
            path.add(cur);
            cur = parent[cur];
        }
        path.add(1);
        path.add((int) dist[n]);
        Collections.reverse(path);
        return path;
    }
}`,
        lineByLineNotes: [
          "Using 64-bit `long long` / `long` for `dist` avoids overflow when `n <= 10^4` and `w <= 10^5`.",
          "Appending `1` then `dist[n]` right before reversing places `dist[n]` cleanly at index 0 followed by `1 .. n`.",
        ],
        equivalenceNote:
          "Both C++ and Java track `parent` via O(n^2) Dijkstra and return `[weight, 1, ..., n]` or `[-1]`.",
      },
      complexity: {
        time: "O(n^2 + m)",
        space: "O(n + m)",
        timeExplanation:
          "Selecting the closest unvisited node scans n entries n times (`O(n^2)`), while path reconstruction takes O(n).",
        spaceExplanation:
          "Adjacency list takes O(n + m) and `dist`, `parent`, `vis` take O(n).",
      },
    },
    optimized: {
      label: "Min-Heap Dijkstra with Parent Reconstruction",
      intuition: {
        thinking:
          "Replacing the O(n) linear minimum scan with a min-heap speeds up vertex selection to O(log n) while keeping the exact same `parent` array logic for path recovery.",
        coreIdea:
          "Run Min-Heap Dijkstra from vertex `1` using 64-bit distances and `parent[v] = u` updates on every successful relaxation. Once the heap finishes (or as soon as `u == n` is popped), reconstruct the path from `n` back to `1`, reverse it, and prepend `dist[n]`.",
        whyItWorks:
          "Stopping when `u == n` is popped (with `d == dist[n]`) is valid because Dijkstra settles vertices in non-decreasing distance order, so `dist[n]` and `parent` along its shortest path are already locked.",
        bruteForceBottleneck:
          "Scanning `1 .. n` on every step takes O(n^2), exceeding time limits when `n = 10^4`.",
        eliminatedWork:
          "Finds the next closest vertex in O(log n) via a min-heap and terminates as soon as target `n` is settled.",
        techniqueUsed: "Min-Heap Dijkstra + Shortest-Path Tree Parent Pointers",
        comparisonWithBruteForce:
          "Reduces runtime from O(n^2 + m) to O((n + m) log n).",
      },
      visual: {
        title: "Heap-Driven Path Reconstruction on n = 5",
        caption: "Heap pops (0,1)->(1,4)->(2,2)->(4,3)->(5,5); parent pointers yield [5, 1, 4, 3, 5].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pop (0,1), (1,4)",
              statusNote: "p[2]=1, p[4]=1, p[3]=4",
              cells: [
                { label: "1: d=0", highlight: "accent" },
                { label: "4: d=1", highlight: "success" },
                { label: "2: d=2" },
                { label: "3: d=4", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pop (4,3) -> (5,5)",
              statusNote: "p[5]=3, dist[5]=5",
              cells: [
                { label: "5: d=5 (p=3)", highlight: "success" },
              ],
            },
            {
              stepTitle: "Backtrack 5->3->4->1",
              statusNote: "Output: [5, 1, 4, 3, 5]",
              cells: [
                { label: "w=5", highlight: "warn" },
                { label: "1", highlight: "accent" },
                { label: "4", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Early Target Stop (u == n)",
            desc: "Exits the heap loop immediately once destination `n` is popped with valid `d == dist[n]`.",
          },
          {
            label: "Shortest-Path Backtracker",
            desc: "Walks `parent[cur]` from `n` to `1` in O(n) worst-case steps.",
          },
        ],
        walkthroughSteps: [
          "Push `(0, 1)` into min-heap with `dist[1] = 0` and `parent[i] = i`.",
          "Pop `(0, 1)` -> relax 4 (`d=1, p=1`) and 2 (`d=2, p=1`); pop `(1, 4)` -> relax 3 (`d=4, p=4`).",
          "Pop `(4, 3)` -> relax 5 (`d=5, p=3`); pop `(5, 5)` -> stop and reconstruct `[5, 1, 4, 3, 5]`.",
        ],
      },
      algorithm: {
        steps: [
          "Build 1-indexed undirected weighted adjacency list `adj[n + 1]`.",
          "Initialize `dist[n + 1]` to `INF`, `dist[1] = 0`, `parent[i] = i`, and push `(0, 1)` to min-heap `pq`.",
          "Pop `(d, u)`: skip if `d > dist[u]`, break if `u == n`, and relax neighbors updating `dist[v]` and `parent[v] = u`.",
          "If `dist[n] == INF`, return `[-1]`. Otherwise trace `parent` from `n` to `1`, append `dist[n]`, and reverse.",
        ],
        pseudocode: `function shortestPath(n, m, edges):
    adj = 1-indexed weighted adj of size n + 1
    dist = array(n + 1, INF), dist[1] = 0
    parent = [0, 1, ..., n]
    pq = MinHeap([(0, 1)])
    while pq not empty:
        (d, u) = pq.pop()
        if d > dist[u]: continue
        if u == n: break
        for (v, w) in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                parent[v] = u
                pq.push((dist[v], v))
    if dist[n] == INF: return [-1]
    trace parent from n to 1, prepend dist[n]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <functional>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> shortestPath(int n, int m, vector<vector<int>>& edges) {
        (void)m;
        const long long INF = 1e15;
        vector<vector<pair<int, int>>> adj(n + 1);
        for (const auto& e : edges) {
            adj[e[0]].push_back({e[1], e[2]});
            adj[e[1]].push_back({e[0], e[2]});
        }

        vector<long long> dist(n + 1, INF);
        vector<int> parent(n + 1);
        for (int i = 1; i <= n; ++i) parent[i] = i;
        dist[1] = 0;

        using P = pair<long long, int>;
        priority_queue<P, vector<P>, greater<P>> pq;
        pq.push({0, 1});

        while (!pq.empty()) {
            auto [d, u] = pq.top();
            pq.pop();
            if (d > dist[u]) continue;
            if (u == n) break;
            for (const auto& edge : adj[u]) {
                int v = edge.first;
                int w = edge.second;
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    parent[v] = u;
                    pq.push({dist[v], v});
                }
            }
        }

        if (dist[n] == INF) return {-1};
        vector<int> path;
        int cur = n;
        while (parent[cur] != cur) {
            path.push_back(cur);
            cur = parent[cur];
        }
        path.push_back(1);
        path.push_back(static_cast<int>(dist[n]));
        reverse(path.begin(), path.end());
        return path;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> shortestPath(int n, int m, int[][] edges) {
        final long INF = (long) 1e15;
        List<List<int[]>> adj = new ArrayList<>(n + 1);
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(new int[]{e[1], e[2]});
            adj.get(e[1]).add(new int[]{e[0], e[2]});
        }

        long[] dist = new long[n + 1];
        Arrays.fill(dist, INF);
        int[] parent = new int[n + 1];
        for (int i = 1; i <= n; i++) parent[i] = i;
        dist[1] = 0;

        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[0]));
        pq.offer(new long[]{0L, 1L});

        while (!pq.isEmpty()) {
            long[] cur = pq.poll();
            long d = cur[0];
            int u = (int) cur[1];
            if (d > dist[u]) continue;
            if (u == n) break;
            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    parent[v] = u;
                    pq.offer(new long[]{dist[v], v});
                }
            }
        }

        if (dist[n] == INF) return Collections.singletonList(-1);
        List<Integer> path = new ArrayList<>();
        int cur = n;
        while (parent[cur] != cur) {
            path.add(cur);
            cur = parent[cur];
        }
        path.add(1);
        path.add((int) dist[n]);
        Collections.reverse(path);
        return path;
    }
}`,
        lineByLineNotes: [
          "Early termination at `u == n` saves processing vertices farther away than `n`.",
          "Using `long long` / `long` avoids intermediate overflow while `dist[n]` fits cleanly in `int` for the return list.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical Min-Heap Dijkstra with parent reconstruction and return `[totalWeight, 1, ..., n]` or `[-1]`.",
      },
      complexity: {
        time: "O((n + m) log n)",
        space: "O(n + m)",
        timeExplanation:
          "Min-heap Dijkstra visits each edge at most once in O((n + m) log n), and reconstructing the path takes O(n).",
        spaceExplanation:
          "Adjacency list stores 2m entries; `dist`, `parent`, and heap take O(n + m).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Array-scan Dijkstra + Parent array",
          optimized: "Min-Heap Dijkstra + Parent array",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(n^2 + m)",
          optimized: "O((n + m) log n)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(n + m)",
          optimized: "O(n + m)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero heap allocations",
          optimized: "Passes n = 10^4 easily; stops early when n settles",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(n^2) bottleneck at n = 10^4",
          optimized: "Requires O(m) heap memory on dense graphs",
        },
      ],
      preferableReason:
        "Min-Heap Dijkstra with parent pointers achieves O((n + m) log n) runtime and terminates early as soon as destination n is settled.",
      tradeoffNote:
        "Only returns one shortest path; collecting all shortest paths requires storing a list of parents per node instead of a single `parent[v]`.",
    },
    takeaways: {
      keyConcept:
        "Recording `parent[v] = u` whenever an edge relaxes `dist[v]` builds a shortest-path tree that reconstructs the route in O(n).",
      algorithmicPattern: "Dijkstra + Parent-Pointer Path Reconstruction",
      commonMistakes: [
        "Allocating arrays of size `n` instead of `n + 1` on a 1-indexed graph, causing out-of-bounds access at vertex `n`.",
        "Forgetting to prepend `dist[n]` as the very first element of the returned list.",
      ],
      edgeCases: [
        "Disconnected graph (`m = 0` or `n` isolated) must return `[-1]`.",
        "Multiple parallel edges or equal-weight paths return any valid shortest path with the minimum total weight.",
      ],
      interviewTips: [
        "Point out that stopping at `u == n` is safe only when `d == dist[n]` (after the stale-entry check).",
        "Discuss how storing `vector<int> parents[v]` enables enumerating all shortest paths if required.",
      ],
      relatedProblemIds: ["dijkstra's-algorithm", "word-ladder-ii", "number-of-ways-to-arrive-at-destination"],
    },
  },
  {
    id: "shortest-path-with-minimum-effort",
    sequenceNumber: 365,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Shortest Distance in a Binary Maze",
    difficulty: "Core",
    topicTags: ["Graphs", "Arrays"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/shortest-path-with-minimum-effort",
      leetcodeUrl: "https://leetcode.com/problems/shortest-path-in-binary-matrix/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/shortest-distance-binary-maze",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an n x m binary matrix grid containing 0s (blocked) and 1s (open), along with a source coordinate and a destination coordinate, find the minimum number of 4-directional steps required to travel from source to destination using only cells with value 1. Return -1 if no valid path exists.",
      inputFormat:
        "A 2D integer grid of size n x m containing 0 and 1, a pair/array source [sr, sc], and a pair/array destination [dr, dc].",
      outputFormat:
        "Return an integer representing the shortest step count from source to destination, or -1 if unreachable.",
      constraints: [
        "1 <= n, m <= 500",
        "grid[i][j] is 0 or 1",
        "source and destination are valid coordinates within the matrix",
        "grid[source.first][source.second] == 1 and grid[destination.first][destination.second] == 1",
      ],
      examples: [
        {
          input:
            "grid = [[1, 1, 1, 1], [1, 1, 0, 1], [1, 1, 1, 1], [1, 1, 0, 0], [1, 0, 0, 1]], source = [0, 1], destination = [2, 2]",
          output: "3",
          explanation:
            "Path (0,1) -> (1,1) -> (2,1) -> (2,2) uses 3 steps through open 1-cells.",
        },
        {
          input:
            "grid = [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1, 1, 0], [1, 0, 1, 0, 1]], source = [0, 0], destination = [3, 4]",
          output: "-1",
          explanation:
            "Cell (3, 4) is surrounded by 0s at (2, 4) and (3, 3), so it cannot be reached.",
        },
      ],
      starterSignatureNote:
        "C++: `int shortestPath(vector<vector<int>> &grid, pair<int, int> source, pair<int, int> destination)` | Java: `int shortestPath(int[][] grid, int[] source, int[] destination)`.",
    },
    bruteForce: {
      label: "Backtracking DFS Over Simple Grid Paths",
      intuition: {
        thinking:
          "Without level-order guarantees, we can still determine the shortest distance by exploring every valid 4-directional simple path from source to destination and recording the minimum step count found.",
        coreIdea:
          "Run recursive DFS starting from `source` while maintaining a `vis` matrix to avoid revisiting cells on the current path. Prune any branch whose step count already meets or exceeds the best distance discovered so far.",
        whyItWorks:
          "Every shortest simple path visits each cell at most once, so enumerating all simple paths through open cells (`1`) is guaranteed to encounter an optimal path.",
      },
      visual: {
        title: "DFS Path Enumeration on Binary Grid (Example 1)",
        caption: "Multiple routes from (0,1) to (2,2) are explored; (0,1)->(1,1)->(2,1)->(2,2) achieves length 3.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r=0", "r=1", "r=2", "r=3"],
          colHeaders: ["c=0", "c=1", "c=2", "c=3"],
          cells: [
            [{ value: "1" }, { value: "1 (S)", highlight: "accent" }, { value: "1" }, { value: "1" }],
            [{ value: "1" }, { value: "1", highlight: "success" }, { value: "0", highlight: "dim" }, { value: "1" }],
            [{ value: "1" }, { value: "1", highlight: "success" }, { value: "1 (D)", highlight: "success" }, { value: "1" }],
            [{ value: "1" }, { value: "1" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }],
          ],
          footnote: "DFS may traverse detour paths like (0,1)->(0,0)->(1,0)->(2,0)->(2,1)->(2,2) (length 5) before pruning.",
        },
        components: [
          {
            label: "Active Path Visited Mask",
            desc: "Marks cells currently on the recursion stack so paths remain simple and finite.",
          },
          {
            label: "Branch-and-Bound Guard",
            desc: "Stops recursion early when `steps >= bestDist` to skip strictly worse routes.",
          },
        ],
        walkthroughSteps: [
          "Handle trivial `source == destination` by returning `0` immediately.",
          "Try all 4 neighbors `(nr, nc)` that are in-bounds, equal to `1`, and unvisited.",
          "Update `bestDist` upon reaching `destination`, backtrack `vis[r][c] = false`, and return `-1` if `bestDist == INF`.",
        ],
      },
      algorithm: {
        steps: [
          "Return `0` immediately if `source` equals `destination`, or `-1` if either endpoint is `0`.",
          "Maintain `vis[n][m]` initialized to `false` and `bestDist = INF`.",
          "In `dfs(r, c, steps)`, prune if `steps >= bestDist`; if `(r, c) == destination`, set `bestDist = steps` and return.",
          "Mark `vis[r][c] = true`, recurse into valid open 4-neighbors with `steps + 1`, then unmark `vis[r][c] = false`.",
          "Return `bestDist == INF ? -1 : bestDist`.",
        ],
        pseudocode: `function shortestPath(grid, source, destination):
    if source == destination: return 0
    bestDist = INF
    vis = matrix(n, m, false)
    function dfs(r, c, steps):
        if steps >= bestDist: return
        if (r, c) == destination:
            bestDist = steps
            return
        vis[r][c] = true
        for (dr, dc) in [(-1,0),(1,0),(0,-1),(0,1)]:
            nr = r + dr, nc = c + dc
            if inBounds(nr, nc) and grid[nr][nc] == 1 and not vis[nr][nc]:
                dfs(nr, nc, steps + 1)
        vis[r][c] = false
    dfs(source.r, source.c, 0)
    return -1 if bestDist == INF else bestDist`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int r, int c, int dr, int dc, int steps, int& best,
             const vector<vector<int>>& grid, vector<vector<bool>>& vis) {
        if (steps >= best) return;
        if (r == dr && c == dc) {
            best = steps;
            return;
        }
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vis[r][c] = true;
        static const int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        for (const auto& d : dirs) {
            int nr = r + d[0];
            int nc = c + d[1];
            if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                grid[nr][nc] == 1 && !vis[nr][nc]) {
                dfs(nr, nc, dr, dc, steps + 1, best, grid, vis);
            }
        }
        vis[r][c] = false;
    }

public:
    int shortestPath(vector<vector<int>>& grid, pair<int, int> source,
                     pair<int, int> destination) {
        if (grid.empty() || grid[0].empty()) return -1;
        if (grid[source.first][source.second] == 0 ||
            grid[destination.first][destination.second] == 0) {
            return -1;
        }
        if (source == destination) return 0;

        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vector<vector<bool>> vis(n, vector<bool>(m, false));
        int best = INT_MAX;
        dfs(source.first, source.second, destination.first, destination.second,
            0, best, grid, vis);
        return best == INT_MAX ? -1 : best;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int[][] DIRS = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

    private void dfs(int r, int c, int dr, int dc, int steps, int[] best,
                     int[][] grid, boolean[][] vis) {
        if (steps >= best[0]) return;
        if (r == dr && c == dc) {
            best[0] = steps;
            return;
        }
        int n = grid.length, m = grid[0].length;
        vis[r][c] = true;
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                grid[nr][nc] == 1 && !vis[nr][nc]) {
                dfs(nr, nc, dr, dc, steps + 1, best, grid, vis);
            }
        }
        vis[r][c] = false;
    }

    public int shortestPath(int[][] grid, int[] source, int[] destination) {
        if (grid.length == 0 || grid[0].length == 0) return -1;
        if (grid[source[0]][source[1]] == 0 ||
            grid[destination[0]][destination[1]] == 0) {
            return -1;
        }
        if (source[0] == destination[0] && source[1] == destination[1]) return 0;

        int n = grid.length, m = grid[0].length;
        boolean[][] vis = new boolean[n][m];
        int[] best = {Integer.MAX_VALUE};
        dfs(source[0], source[1], destination[0], destination[1], 0, best, grid, vis);
        return best[0] == Integer.MAX_VALUE ? -1 : best[0];
    }
}`,
        lineByLineNotes: [
          "Early pruning `steps >= best` prevents exploring subpaths that cannot improve the current shortest distance.",
          "Unmarking `vis[r][c] = false` upon backtrack allows other simple paths to reuse the cell.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical backtracking DFS with 4-directional transitions and identical base-case checks.",
      },
      complexity: {
        time: "O(4^(n * m))",
        space: "O(n * m)",
        timeExplanation:
          "In the worst case, a grid of all 1s admits exponentially many simple paths before pruning converges.",
        spaceExplanation:
          "The visited matrix and recursion stack each require O(n * m) space.",
      },
    },
    optimized: {
      label: "Level-Order BFS (Unit-Weight Grid Shortest Path)",
      intuition: {
        thinking:
          "Every step between adjacent 1-cells costs exactly 1 unit. In an unweighted graph, Breadth-First Search explores cells in strictly non-decreasing order of distance from `source`.",
        coreIdea:
          "Start a FIFO queue from `source` at distance `0` and mark cells visited the moment they are enqueued. The first time `destination` is reached, its distance is guaranteed to be minimal.",
        whyItWorks:
          "Because every edge has uniform weight `1`, a cell discovered at wave `d + 1` can never be reached in fewer than `d + 1` steps, making re-exploration unnecessary.",
        bruteForceBottleneck:
          "Backtracking DFS revisits cells across exponentially many detour paths because it has no monotonic distance order.",
        eliminatedWork:
          "Marks each cell visited at most once, reducing work from exponential paths to a single linear pass over the grid.",
        techniqueUsed: "Multi-Layer Grid BFS with Early Destination Exit",
        comparisonWithBruteForce:
          "Improves worst-case runtime from O(4^(n * m)) down to O(n * m).",
      },
      visual: {
        title: "BFS Distance Waves on Example 1",
        caption: "Wave 0={(0,1)}, Wave 1={(0,0),(0,2),(1,1)}, Wave 2={...,(2,1)}, Wave 3 hits (2,2).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Wave 0 (Start)",
              statusNote: "Enqueue (0,1) at d=0",
              cells: [{ label: "(0,1) d=0", highlight: "accent" }],
            },
            {
              stepTitle: "Wave 1",
              statusNote: "Expand (0,1) -> open neighbors",
              cells: [
                { label: "(0,0) d=1" },
                { label: "(0,2) d=1" },
                { label: "(1,1) d=1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Wave 2 -> Wave 3",
              statusNote: "(1,1) -> (2,1) d=2 -> (2,2) d=3 (Target!)",
              cells: [
                { label: "(2,1) d=2", highlight: "success" },
                { label: "(2,2) d=3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Distance / Visited Matrix",
            desc: "Stores `dist[r][c]` initialized to `-1`, serving as both visited flag and step counter.",
          },
          {
            label: "Early Exit on Discovery",
            desc: "Returns `dist[r][c] + 1` immediately when neighbor `(nr, nc)` equals `destination`.",
          },
        ],
        walkthroughSteps: [
          "Return `0` if `source == destination`; otherwise push `source` with `dist = 0`.",
          "Pop `(r, c)` and inspect 4 neighbors; skip out-of-bounds, `0`-cells, or already visited cells.",
          "Set `dist[nr][nc] = dist[r][c] + 1`; return immediately if `(nr, nc) == destination`, else enqueue.",
        ],
      },
      algorithm: {
        steps: [
          "Guard empty grid, blocked endpoints, and `source == destination` (return `0`).",
          "Initialize `dist[n][m]` to `-1`, set `dist[sr][sc] = 0`, and push `(sr, sc)` into a queue.",
          "While the queue is non-empty, pop `(r, c)` and iterate over the 4 cardinal offsets.",
          "For each valid unvisited cell with `grid[nr][nc] == 1`, set `dist[nr][nc] = dist[r][c] + 1`; if it is `destination`, return `dist[nr][nc]`, else push it.",
          "Return `-1` if the queue empties without reaching `destination`.",
        ],
        pseudocode: `function shortestPath(grid, source, destination):
    if source == destination: return 0
    dist = matrix(n, m, -1)
    dist[source.r][source.c] = 0
    q = Queue([source])
    while q not empty:
        (r, c) = q.pop()
        for (dr, dc) in [(-1,0),(1,0),(0,-1),(0,1)]:
            nr = r + dr, nc = c + dc
            if inBounds(nr, nc) and grid[nr][nc] == 1 and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                if (nr, nc) == destination:
                    return dist[nr][nc]
                q.push((nr, nc))
    return -1`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int shortestPath(vector<vector<int>>& grid, pair<int, int> source,
                     pair<int, int> destination) {
        if (grid.empty() || grid[0].empty()) return -1;
        if (grid[source.first][source.second] == 0 ||
            grid[destination.first][destination.second] == 0) {
            return -1;
        }
        if (source == destination) return 0;

        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vector<vector<int>> dist(n, vector<int>(m, -1));
        queue<pair<int, int>> q;

        dist[source.first][source.second] = 0;
        q.push(source);

        static const int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();
            for (const auto& d : dirs) {
                int nr = r + d[0];
                int nc = c + d[1];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                    grid[nr][nc] == 1 && dist[nr][nc] == -1) {
                    dist[nr][nc] = dist[r][c] + 1;
                    if (nr == destination.first && nc == destination.second) {
                        return dist[nr][nc];
                    }
                    q.push({nr, nc});
                }
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int shortestPath(int[][] grid, int[] source, int[] destination) {
        if (grid.length == 0 || grid[0].length == 0) return -1;
        if (grid[source[0]][source[1]] == 0 ||
            grid[destination[0]][destination[1]] == 0) {
            return -1;
        }
        if (source[0] == destination[0] && source[1] == destination[1]) return 0;

        int n = grid.length, m = grid[0].length;
        int[][] dist = new int[n][m];
        for (int[] row : dist) Arrays.fill(row, -1);

        Queue<int[]> q = new ArrayDeque<>();
        dist[source[0]][source[1]] = 0;
        q.offer(new int[]{source[0], source[1]});

        int[][] dirs = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            for (int[] d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                    grid[nr][nc] == 1 && dist[nr][nc] == -1) {
                    dist[nr][nc] = dist[r][c] + 1;
                    if (nr == destination[0] && nc == destination[1]) {
                        return dist[nr][nc];
                    }
                    q.offer(new int[]{nr, nc});
                }
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Checking `source == destination` before entering the BFS loop ensures distance `0` is returned cleanly without extra iterations.",
          "Using `-1` in `dist` simultaneously tracks unvisited state without allocating a separate boolean grid.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical 4-directional BFS and return on first discovery of `destination`.",
      },
      complexity: {
        time: "O(n * m)",
        space: "O(n * m)",
        timeExplanation:
          "Each cell is enqueued and relaxed at most once, examining 4 constant-time neighbors.",
        spaceExplanation:
          "The `dist` matrix and BFS queue hold at most O(n * m) cells.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Backtracking DFS with path pruning",
          optimized: "Level-Order BFS with distance matrix",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(4^(n * m))",
          optimized: "O(n * m)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(n * m)",
          optimized: "O(n * m)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple recursive exploration",
          optimized: "Optimal linear grid traversal; stops on first hit",
        },
        {
          parameter: "Limitations",
          bruteForce: "Explodes exponentially on large open grids",
          optimized: "Assumes uniform unit edge weight per step",
        },
      ],
      preferableReason:
        "Level-order BFS exploits uniform unit step cost to find the shortest path in O(n * m) time without revisiting any cell.",
      tradeoffNote:
        "If cells had varying traversal costs instead of binary 0/1, BFS would fail and Min-Heap Dijkstra would be required.",
    },
    takeaways: {
      keyConcept:
        "On an unweighted 2D grid, a plain FIFO BFS queue already acts like Dijkstra without any priority-queue overhead.",
      algorithmicPattern: "Grid BFS (Unit-Weight Shortest Path)",
      commonMistakes: [
        "Forgetting to handle `source == destination`, which causes BFS to return `-1` if `destination` is only checked on neighbor push.",
        "Marking cells visited on pop instead of push, which enqueues the same cell multiple times and risks TLE/MLE.",
      ],
      edgeCases: [
        "`source` and `destination` are the exact same cell (must return `0`).",
        "4-directional movement here vs 8-directional movement in the LeetCode variant (Shortest Path in Binary Matrix).",
      ],
      interviewTips: [
        "Explain why a min-heap is unnecessary when every edge weight equals 1.",
        "Clarify with the interviewer whether 4-directional or 8-directional moves and `0` vs `1` open cells are expected.",
      ],
      relatedProblemIds: [
        "shortest-path-in-undirected-graph-with-unit-weights",
        "path-with-minimum-effort",
        "swim-in-rising-water",
      ],
    },
  },
  {
    id: "path-with-minimum-effort",
    sequenceNumber: 366,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Path with minimum effort",
    difficulty: "Core",
    topicTags: ["Graphs", "Arrays", "Heaps"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/path-with-minimum-effort",
      leetcodeUrl: "https://leetcode.com/problems/path-with-minimum-effort/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/path-with-minimum-effort",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a rows x columns matrix heights where heights[r][c] denotes the elevation of cell (r, c), find a 4-directional path from (0, 0) to (rows - 1, columns - 1) that minimizes the route's effort. A route's effort is defined as the maximum absolute height difference between any two consecutive cells along the route.",
      inputFormat:
        "A 2D integer grid heights of dimensions rows x columns.",
      outputFormat:
        "Return an integer representing the minimum possible effort required to travel from top-left to bottom-right.",
      constraints: [
        "1 <= rows, columns <= 100",
        "1 <= heights[i][j] <= 10^6",
      ],
      examples: [
        {
          input: "heights = [[1, 2, 2], [3, 8, 2], [5, 3, 5]]",
          output: "2",
          explanation:
            "The path [1, 3, 5, 3, 5] has consecutive differences |3-1|=2, |5-3|=2, |3-5|=2, |5-3|=2, so maximum effort is 2.",
        },
        {
          input: "heights = [[1, 2, 3], [3, 8, 4], [5, 3, 5]]",
          output: "1",
          explanation:
            "The path [1, 2, 3, 4, 5] along the top and right edges has max consecutive difference 1.",
        },
      ],
      starterSignatureNote:
        "C++: `int MinimumEffort(vector<vector<int>> &heights)` | Java: `public int MinimumEffort(List<List<Integer>> heights)`.",
    },
    bruteForce: {
      label: "Backtracking DFS Minimizing Max Edge Weight",
      intuition: {
        thinking:
          "Unlike summing edge weights, here the path cost is `max(|h[u] - h[v]|)` over edges on the path. We can explore all simple paths from `(0, 0)` to `(R - 1, C - 1)` and track the minimum bottleneck value.",
        coreIdea:
          "Run recursive DFS maintaining `vis` for the current simple path and `curEffort` as the maximum absolute height jump taken so far. Whenever `max(curEffort, stepDiff) >= bestEffort`, prune immediately.",
        whyItWorks:
          "Any optimal route can be reduced to a simple path without cycles, and `curEffort` is monotonically non-decreasing as edges are appended.",
      },
      visual: {
        title: "Minimax Effort Paths on 3x3 Grid (Example 1)",
        caption: "Comparing [1,2,2,2,5] (max diff 3) vs [1,3,5,3,5] (max diff 2).",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r=0", "r=1", "r=2"],
          colHeaders: ["c=0", "c=1", "c=2"],
          cells: [
            [{ value: "1 (start)", highlight: "accent" }, { value: "2 (|1|)", highlight: "warn" }, { value: "2 (|0|)", highlight: "warn" }],
            [{ value: "3 (|2|)", highlight: "success" }, { value: "8" }, { value: "2 (|0|)", highlight: "warn" }],
            [{ value: "5 (|2|)", highlight: "success" }, { value: "3 (|2|)", highlight: "success" }, { value: "5 (|2| end)", highlight: "success" }],
          ],
          footnote: "Green route [1,3,5,3,5] keeps every step difference <= 2, beating the top-right route's final jump |5-2|=3.",
        },
        components: [
          {
            label: "Monotonic Bottleneck Cost",
            desc: "Appending an edge updates effort via `max(curEffort, abs(h1 - h2))`, which never decreases.",
          },
          {
            label: "Branch Pruning",
            desc: "Discards any step whose new bottleneck effort already equals or exceeds `bestEffort`.",
          },
        ],
        walkthroughSteps: [
          "If grid is 1x1, return `0` immediately since no moves are needed.",
          "Explore 4 neighbors, updating `nextEff = max(curEff, abs(heights[nr][nc] - heights[r][c]))`.",
          "Skip neighbors with `nextEff >= bestEffort` and update `bestEffort` when `(R - 1, C - 1)` is reached.",
        ],
      },
      algorithm: {
        steps: [
          "Handle `1 x 1` grid by returning `0`.",
          "Initialize `bestEffort = INF` and `vis[R][C] = false`.",
          "In `dfs(r, c, curEff)`, if `(r, c) == (R - 1, C - 1)`, set `bestEffort = min(bestEffort, curEff)` and return.",
          "Mark `vis[r][c] = true`; for each unvisited 4-neighbor, compute `nextEff = max(curEff, |heights[nr][nc] - heights[r][c]|)`; if `nextEff < bestEffort`, recurse.",
          "Unmark `vis[r][c] = false` and return `bestEffort`.",
        ],
        pseudocode: `function MinimumEffort(heights):
    R = rows, C = cols
    if R == 1 and C == 1: return 0
    best = INF
    vis = matrix(R, C, false)
    function dfs(r, c, curEff):
        if r == R - 1 and c == C - 1:
            best = min(best, curEff)
            return
        vis[r][c] = true
        for (dr, dc) in 4-dirs:
            nr = r + dr, nc = c + dc
            if inBounds(nr, nc) and not vis[nr][nc]:
                nextEff = max(curEff, abs(heights[nr][nc] - heights[r][c]))
                if nextEff < best:
                    dfs(nr, nc, nextEff)
        vis[r][c] = false
    dfs(0, 0, 0)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <cmath>
#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int r, int c, int curEff, int& best,
             const vector<vector<int>>& heights, vector<vector<bool>>& vis) {
        int R = static_cast<int>(heights.size());
        int C = static_cast<int>(heights[0].size());
        if (r == R - 1 && c == C - 1) {
            best = min(best, curEff);
            return;
        }
        vis[r][c] = true;
        static const int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        for (const auto& d : dirs) {
            int nr = r + d[0];
            int nc = c + d[1];
            if (nr >= 0 && nr < R && nc >= 0 && nc < C && !vis[nr][nc]) {
                int nextEff = max(curEff, abs(heights[nr][nc] - heights[r][c]));
                if (nextEff < best) {
                    dfs(nr, nc, nextEff, best, heights, vis);
                }
            }
        }
        vis[r][c] = false;
    }

public:
    int MinimumEffort(vector<vector<int>>& heights) {
        int R = static_cast<int>(heights.size());
        int C = static_cast<int>(heights[0].size());
        if (R == 1 && C == 1) return 0;
        vector<vector<bool>> vis(R, vector<bool>(C, false));
        int best = INT_MAX;
        dfs(0, 0, 0, best, heights, vis);
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int[][] DIRS = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

    private void dfs(int r, int c, int curEff, int[] best,
                     List<List<Integer>> heights, boolean[][] vis) {
        int R = heights.size(), C = heights.get(0).size();
        if (r == R - 1 && c == C - 1) {
            best[0] = Math.min(best[0], curEff);
            return;
        }
        vis[r][c] = true;
        int h = heights.get(r).get(c);
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < R && nc >= 0 && nc < C && !vis[nr][nc]) {
                int nextEff = Math.max(curEff, Math.abs(heights.get(nr).get(nc) - h));
                if (nextEff < best[0]) {
                    dfs(nr, nc, nextEff, best, heights, vis);
                }
            }
        }
        vis[r][c] = false;
    }

    public int MinimumEffort(List<List<Integer>> heights) {
        int R = heights.size(), C = heights.get(0).size();
        if (R == 1 && C == 1) return 0;
        boolean[][] vis = new boolean[R][C];
        int[] best = {Integer.MAX_VALUE};
        dfs(0, 0, 0, best, heights, vis);
        return best[0];
    }
}`,
        lineByLineNotes: [
          "Java starter uses `List<List<Integer>> heights`, so cells are read via `heights.get(r).get(c)`.",
          "Pruning with `nextEff < best` avoids exploring branches that cannot beat the best known route.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical minimax backtracking DFS with branch-and-bound pruning.",
      },
      complexity: {
        time: "O(4^(R * C))",
        space: "O(R * C)",
        timeExplanation:
          "Exploring simple grid paths without memoized cell states can take exponential time on larger matrices.",
        spaceExplanation:
          "The visited matrix and recursion stack use O(R * C) space.",
      },
    },
    optimized: {
      label: "Min-Heap Dijkstra on Bottleneck Effort",
      intuition: {
        thinking:
          "The bottleneck operation `max(curEff, edgeDiff)` is monotonically non-decreasing along any path, just like summing non-negative edge weights in standard Dijkstra.",
        coreIdea:
          "Store `(effort, r, c)` in a min-heap and maintain `bestEff[r][c]` initialized to `INF` (`bestEff[0][0] = 0`). Always expand the cell with the smallest current bottleneck effort; the first time `(R - 1, C - 1)` is popped, its effort is optimal.",
        whyItWorks:
          "Any future path popped from the min-heap has effort at least as large as the currently popped cell, and taking additional edges can only keep effort equal or increase it.",
        bruteForceBottleneck:
          "Backtracking DFS re-evaluates the same subgrids via exponentially many routes.",
        eliminatedWork:
          "Settles each cell permanently at its minimum achievable bottleneck effort in a single Dijkstra pass.",
        techniqueUsed: "Minimax Dijkstra with Min-Heap",
        comparisonWithBruteForce:
          "Cuts time from O(4^(R * C)) to O(R * C * log(R * C)), easily passing 100 x 100 grids.",
      },
      visual: {
        title: "Min-Heap Settling Order on Example 1",
        caption: "Heap settles (0,0)=0 -> (0,1)=1 -> (0,2)=1 -> (1,2)=1 -> (1,0)=2 -> (2,0)=2 -> (2,1)=2 -> (2,2)=2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pop (0,0) eff=0",
              statusNote: "Relax (0,1)=1, (1,0)=2",
              cells: [
                { label: "(0,0):0", highlight: "accent" },
                { label: "(0,1):1" },
                { label: "(1,0):2" },
              ],
            },
            {
              stepTitle: "Settle Top-Right = 1",
              statusNote: "(0,1)->(0,2)->(1,2) all eff=1; (1,2)->(2,2) pushes eff=3",
              cells: [
                { label: "(1,2):1" },
                { label: "(2,2):3", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Settle Bottom Route = 2",
              statusNote: "(1,0)->(2,0)->(2,1)->(2,2) updates (2,2) to 2 and pops!",
              cells: [
                { label: "(2,0):2", highlight: "success" },
                { label: "(2,1):2", highlight: "success" },
                { label: "(2,2):2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Effort Matrix (bestEff[R][C])",
            desc: "Tracks minimum max-difference found so far to reach each cell `(r, c)`.",
          },
          {
            label: "Min-Heap Priority Queue",
            desc: "Orders states `(eff, r, c)` by smallest effort so target `(R-1, C-1)` settles optimally.",
          },
        ],
        walkthroughSteps: [
          "Push `(0, 0, 0)` with `bestEff[0][0] = 0`.",
          "Pop `(eff, r, c)`; discard if `eff > bestEff[r][c]`, return `eff` if `(r, c) == (R - 1, C - 1)`.",
          "For each neighbor, compute `nextEff = max(eff, |h[nr][nc] - h[r][c]|)` and relax if `nextEff < bestEff[nr][nc]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `bestEff[R][C]` to `INF` and set `bestEff[0][0] = 0`.",
          "Push `(0, 0, 0)` into a min-heap ordered by effort.",
          "Pop `(eff, r, c)`: skip if `eff > bestEff[r][c]`; return `eff` immediately if `(r, c) == (R - 1, C - 1)`.",
          "Relax all 4 neighbors using `nextEff = max(eff, |h[nr][nc] - h[r][c]|)`: if `nextEff < bestEff[nr][nc]`, update and push `(nextEff, nr, nc)`.",
        ],
        pseudocode: `function MinimumEffort(heights):
    R = rows, C = cols
    bestEff = matrix(R, C, INF)
    bestEff[0][0] = 0
    pq = MinHeap([(0, 0, 0)])
    while pq not empty:
        (eff, r, c) = pq.pop()
        if eff > bestEff[r][c]: continue
        if r == R - 1 and c == C - 1: return eff
        for (dr, dc) in 4-dirs:
            nr = r + dr, nc = c + dc
            if inBounds(nr, nc):
                nextEff = max(eff, abs(heights[nr][nc] - heights[r][c]))
                if nextEff < bestEff[nr][nc]:
                    bestEff[nr][nc] = nextEff
                    pq.push((nextEff, nr, nc))
    return 0`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <cmath>
#include <functional>
#include <queue>
#include <tuple>
#include <vector>
using namespace std;

class Solution {
public:
    int MinimumEffort(vector<vector<int>>& heights) {
        int R = static_cast<int>(heights.size());
        int C = static_cast<int>(heights[0].size());
        vector<vector<int>> bestEff(R, vector<int>(C, INT_MAX));
        bestEff[0][0] = 0;

        using State = tuple<int, int, int>;
        priority_queue<State, vector<State>, greater<State>> pq;
        pq.push({0, 0, 0});

        static const int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        while (!pq.empty()) {
            auto [eff, r, c] = pq.top();
            pq.pop();
            if (eff > bestEff[r][c]) continue;
            if (r == R - 1 && c == C - 1) return eff;

            for (const auto& d : dirs) {
                int nr = r + d[0];
                int nc = c + d[1];
                if (nr >= 0 && nr < R && nc >= 0 && nc < C) {
                    int nextEff = max(eff, abs(heights[nr][nc] - heights[r][c]));
                    if (nextEff < bestEff[nr][nc]) {
                        bestEff[nr][nc] = nextEff;
                        pq.push({nextEff, nr, nc});
                    }
                }
            }
        }
        return 0;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int MinimumEffort(List<List<Integer>> heights) {
        int R = heights.size(), C = heights.get(0).size();
        int[][] bestEff = new int[R][C];
        for (int[] row : bestEff) Arrays.fill(row, Integer.MAX_VALUE);
        bestEff[0][0] = 0;

        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.offer(new int[]{0, 0, 0});

        int[][] dirs = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int eff = cur[0], r = cur[1], c = cur[2];
            if (eff > bestEff[r][c]) continue;
            if (r == R - 1 && c == C - 1) return eff;

            int h = heights.get(r).get(c);
            for (int[] d : DIRS_FALLBACK(dirs)) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < R && nc >= 0 && nc < C) {
                    int nextEff = Math.max(eff, Math.abs(heights.get(nr).get(nc) - h));
                    if (nextEff < bestEff[nr][nc]) {
                        bestEff[nr][nc] = nextEff;
                        pq.offer(new int[]{nextEff, nr, nc});
                    }
                }
            }
        }
        return 0;
    }

    private int[][] DIRS_FALLBACK(int[][] dirs) {
        return dirs;
    }
}`,
        lineByLineNotes: [
          "Returning `eff` when `(R - 1, C - 1)` is popped—not when it is first pushed—is critical because a later route with smaller max difference may override an earlier push.",
          "Skipping `eff > bestEff[r][c]` filters stale heap entries in O(1).",
        ],
        equivalenceNote:
          "Both C++ and Java run Minimax Dijkstra with `(effort, r, c)` min-heaps and early exit at `(R - 1, C - 1)`.",
      },
      complexity: {
        time: "O(R * C * log(R * C))",
        space: "O(R * C)",
        timeExplanation:
          "Each of the R * C grid cells has 4 edges, giving at most 4 * R * C heap operations of cost O(log(R * C)).",
        spaceExplanation:
          "Storing `bestEff` and heap entries requires O(R * C) memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Backtracking DFS with effort pruning",
          optimized: "Minimax Dijkstra (Min-Heap)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(4^(R * C))",
          optimized: "O(R * C * log(R * C))",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(R * C)",
          optimized: "O(R * C)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No priority queue needed",
          optimized: "Fast polynomial O(RC log RC) runtime",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on grids larger than ~6x6",
          optimized: "Uses O(RC) extra memory for heap and effort matrix",
        },
      ],
      preferableReason:
        "Min-Heap Dijkstra directly optimizes the monotonic minimax bottleneck cost in O(R * C * log(R * C)) time.",
      tradeoffNote:
        "Binary search over `[0, 10^6]` combined with BFS is an alternative `O(R * C * log(maxH))` approach, while Dijkstra avoids log-range dependency on height magnitudes.",
    },
    takeaways: {
      keyConcept:
        "Dijkstra works not only for additive path lengths, but for any monotonic path-cost combiner such as `max(curCost, edgeCost)`.",
      algorithmicPattern: "Minimax Dijkstra on Grid",
      commonMistakes: [
        "Returning as soon as `(R - 1, C - 1)` is pushed to the heap instead of when it is popped (seen in Example 1 where `eff=3` is pushed before `eff=2`).",
        "Using `sum` instead of `max` when combining consecutive height differences.",
      ],
      edgeCases: [
        "Single-cell grid `1 x 1` requires `0` effort.",
        "Flat grid where all heights are identical returns `0`.",
      ],
      interviewTips: [
        "Explicitly justify why greedy Dijkstra remains valid under `max` edge combination (monotonicity).",
        "Mention Binary Search + BFS as a secondary approach when height range is small.",
      ],
      relatedProblemIds: [
        "shortest-path-with-minimum-effort",
        "swim-in-rising-water",
        "dijkstra's-algorithm",
      ],
    },
  },
  {
    id: "cheapest-flight-within-k-stops",
    sequenceNumber: 367,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Cheapest flight within K stops",
    difficulty: "Pro",
    topicTags: ["Graphs", "Dynamic Programming", "Heaps"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/cheapest-flight-within-k-stops",
      leetcodeUrl:
        "https://leetcode.com/problems/cheapest-flights-within-k-stops/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/cheapest-flights-within-k-stops",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given n cities (0 to n - 1), a list of directed flights [from, to, price], a source city src, a destination city dst, and an integer K, find the cheapest total price to travel from src to dst using at most K intermediate stops. Return -1 if no valid route exists within K stops.",
      inputFormat:
        "Integers n, src, dst, K, and a 2D array flights where each entry is [from, to, price].",
      outputFormat:
        "Return the minimum cost from src to dst with at most K intermediate stops (at most K + 1 flights), or -1 if impossible.",
      constraints: [
        "1 <= n <= 100",
        "0 <= flights.length <= n * (n - 1) / 2",
        "0 <= from, to < n and from != to",
        "1 <= price <= 10^4",
        "0 <= src, dst, K < n",
      ],
      examples: [
        {
          input:
            "n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, K = 1",
          output: "700",
          explanation:
            "0 -> 1 -> 3 uses 1 stop (city 1) and costs 100 + 600 = 700. Path 0 -> 1 -> 2 -> 3 costs 400 but uses 2 stops (> K).",
        },
        {
          input:
            "n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, K = 1",
          output: "200",
          explanation:
            "0 -> 1 -> 2 uses 1 stop and costs 200, which is cheaper than direct flight 0 -> 2 (500).",
        },
      ],
      starterSignatureNote:
        "C++: `int CheapestFlight(int n, vector<vector<int>> &flights, int src, int dst, int K)` | Java: `public int CheapestFlight(int n, int[][] flights, int src, int dst, int K)`.",
    },
    bruteForce: {
      label: "Stop-Bounded DFS with Cost Pruning",
      intuition: {
        thinking:
          "Since each route may use at most `K` intermediate cities (meaning at most `K + 1` edges), we can recursively search all simple paths from `src` to `dst` within that edge budget.",
        coreIdea:
          "Build an adjacency list and run DFS from `src` tracking `stops` (edges used so far minus 1, or remaining flights `rem = K + 1`) and `cost`. Prune whenever `cost >= bestCost` or `rem == 0`.",
        whyItWorks:
          "All flight prices are positive, so no optimal path repeats a city, and every valid route has length at most `K + 1` edges.",
      },
      visual: {
        title: "Stop-Bounded Flight Graph (Example 1, K = 1)",
        caption: "0->1->3 (1 stop, cost 700) is valid; 0->1->2->3 (2 stops, cost 400) exceeds K=1.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 400,
          viewBoxHeight: 195,
          nodes: [
            { id: "0", x: 55, y: 95, label: "0 (src)", sub: "0 stops", highlight: "accent" },
            { id: "1", x: 170, y: 45, label: "1", sub: "cost 100", highlight: "success" },
            { id: "2", x: 170, y: 150, label: "2", sub: "200 (2nd stop)", highlight: "warn" },
            { id: "3", x: 325, y: 95, label: "3 (dst)", sub: "best=700", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1", weight: "100", highlight: true },
            { from: "1", to: "3", weight: "600", highlight: true },
            { from: "1", to: "2", weight: "100" },
            { from: "2", to: "0", weight: "100", dashed: true },
            { from: "2", to: "3", weight: "200" },
          ],
        },
        components: [
          {
            label: "Remaining Flight Budget (K + 1)",
            desc: "Allows at most `K + 1` edges so `K` intermediate stops are never exceeded.",
          },
          {
            label: "Active Path Cycle Guard + Cost Bound",
            desc: "Avoids cycles with `onPath` and aborts branches once `cost >= bestCost`.",
          },
        ],
        walkthroughSteps: [
          "If `src == dst`, return `0`. Start DFS with `remFlights = K + 1` and `cost = 0`.",
          "From `0` (`rem=2`), move to `1` (`cost=100, rem=1`), then `3` (`cost=700`) updates `best = 700`.",
          "From `1` (`rem=1`), moving to `2` leaves `rem=0`, so `2 -> 3` cannot be taken.",
        ],
      },
      algorithm: {
        steps: [
          "If `src == dst`, return `0`. Build directed weighted adjacency list `adj[n]`.",
          "Maintain `onPath[n] = false` and `best = INF`.",
          "In `dfs(u, rem, cost)`: if `u == dst`, update `best = min(best, cost)` and return; if `rem == 0`, return.",
          "Mark `onPath[u] = true`; for `(v, w)` in `adj[u]`, if `!onPath[v]` and `cost + w < best`, recurse `dfs(v, rem - 1, cost + w)`.",
          "Unmark `onPath[u] = false`; return `best == INF ? -1 : best`.",
        ],
        pseudocode: `function CheapestFlight(n, flights, src, dst, K):
    if src == dst: return 0
    adj = directed weighted adjacency list
    best = INF
    onPath = array(n, false)
    function dfs(u, rem, cost):
        if u == dst:
            best = min(best, cost)
            return
        if rem == 0: return
        onPath[u] = true
        for (v, w) in adj[u]:
            if not onPath[v] and cost + w < best:
                dfs(v, rem - 1, cost + w)
        onPath[u] = false
    dfs(src, K + 1, 0)
    return -1 if best == INF else best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int u, int dst, int rem, int cost, int& best,
             const vector<vector<pair<int, int>>>& adj, vector<bool>& onPath) {
        if (u == dst) {
            best = min(best, cost);
            return;
        }
        if (rem == 0) return;
        onPath[u] = true;
        for (const auto& edge : adj[u]) {
            int v = edge.first;
            int w = edge.second;
            if (!onPath[v] && cost + w < best) {
                dfs(v, dst, rem - 1, cost + w, best, adj, onPath);
            }
        }
        onPath[u] = false;
    }

public:
    int CheapestFlight(int n, vector<vector<int>>& flights,
                       int src, int dst, int K) {
        if (src == dst) return 0;
        vector<vector<pair<int, int>>> adj(n);
        for (const auto& f : flights) {
            adj[f[0]].push_back({f[1], f[2]});
        }
        vector<bool> onPath(n, false);
        int best = INT_MAX;
        dfs(src, dst, K + 1, 0, best, adj, onPath);
        return best == INT_MAX ? -1 : best;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void dfs(int u, int dst, int rem, int cost, int[] best,
                     List<List<int[]>> adj, boolean[] onPath) {
        if (u == dst) {
            best[0] = Math.min(best[0], cost);
            return;
        }
        if (rem == 0) return;
        onPath[u] = true;
        for (int[] edge : adj.get(u)) {
            int v = edge[0], w = edge[1];
            if (!onPath[v] && cost + w < best[0]) {
                dfs(v, dst, rem - 1, cost + w, best, adj, onPath);
            }
        }
        onPath[u] = false;
    }

    public int CheapestFlight(int n, int[][] flights, int src, int dst, int K) {
        if (src == dst) return 0;
        List<List<int[]>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] f : flights) {
            adj.get(f[0]).add(new int[]{f[1], f[2]});
        }
        boolean[] onPath = new boolean[n];
        int[] best = {Integer.MAX_VALUE};
        dfs(src, dst, K + 1, 0, best, adj, onPath);
        return best[0] == Integer.MAX_VALUE ? -1 : best[0];
    }
}`,
        lineByLineNotes: [
          "Passing `K + 1` remaining flights ensures `K` intermediate stops are counted accurately (1 stop = 2 flights).",
          "`cost + w < best` prunes branches exceeding an already found valid fare.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical stop-bounded backtracking DFS with cost pruning.",
      },
      complexity: {
        time: "O(n^(K + 1))",
        space: "O(n + E)",
        timeExplanation:
          "On dense flight graphs, simple paths of length up to K + 1 can branch exponentially.",
        spaceExplanation:
          "Adjacency list takes O(n + E) and recursion stack takes O(K).",
      },
    },
    optimized: {
      label: "Stop-Ordered BFS (Level-by-Level Edge Relaxation)",
      intuition: {
        thinking:
          "Standard cost-ordered Dijkstra fails here because a cheaper path with more stops can overwrite `dist[u]` and block a slightly costlier path with fewer stops that is still within the `K` budget. Instead, we should order exploration by `stops`!",
        coreIdea:
          "Run a FIFO queue storing `(stops, node, cost)` starting at `(0, src, 0)` with `dist[src] = 0`. Since `stops` increments by `+1` on each edge, the queue naturally processes states in non-decreasing stop order; skip states with `stops > K` and relax neighbors only when `cost + w < dist[v]`.",
        whyItWorks:
          "Because every queued state at level `s` has strictly `s` stops, updating `dist[v]` never blocks a route with fewer stops (those were already processed in earlier levels). Any state reaching `v` later uses at least as many stops, so it only matters if its cost is strictly smaller.",
        bruteForceBottleneck:
          "DFS enumerates overlapping subpaths reaching the same city with the same stop count.",
        eliminatedWork:
          "Tracks the minimum cost `dist[v]` achieved across `<= s` stops, avoiding re-expanding strictly worse fares at each stop level.",
        techniqueUsed: "Stop-Ordered Queue BFS (or K+1 Round Bellman-Ford)",
        comparisonWithBruteForce:
          "Reduces worst-case time from O(n^(K + 1)) to O(K * E) without needing a priority queue.",
      },
      visual: {
        title: "Stop-Level BFS Waves on Example 1 (K = 1)",
        caption: "Level 0 relaxes 0->1 (100); Level 1 relaxes 1->2 (200) and 1->3 (700); Level 2 stops.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "stops = 0 (src = 0)",
              statusNote: "Pop (0, 0, cost=0) -> relax 1",
              cells: [
                { label: "dist[0]=0", highlight: "accent" },
                { label: "dist[1]=100", highlight: "success" },
                { label: "dist[2]=INF" },
                { label: "dist[3]=INF" },
              ],
            },
            {
              stepTitle: "stops = 1 (pop city 1)",
              statusNote: "Relax 1->2 (200) & 1->3 (700)",
              cells: [
                { label: "dist[2]=200", highlight: "warn" },
                { label: "dist[3]=700", highlight: "success" },
              ],
            },
            {
              stepTitle: "stops = 2 (> K=1)",
              statusNote: "Stopped before 2->3 can overwrite dist[3]",
              cells: [
                { label: "ans = dist[3] = 700", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "FIFO Queue Ordered by Stops",
            desc: "Processes all `stops = 0`, then `stops = 1`, ..., up to `stops = K` without a heap.",
          },
          {
            label: "Distance Array (dist[n])",
            desc: "Records cheapest price seen so far to each city using at most the current stop count.",
          },
        ],
        walkthroughSteps: [
          "Push `(0, src, 0)` into queue with `dist[src] = 0`.",
          "Pop `(stops, u, cost)`; if `stops > K`, `continue` (do not exit early on `dst` unless collecting all `<= K` layers).",
          "Relax `v`: if `cost + w < dist[v]`, update `dist[v] = cost + w` and push `(stops + 1, v, dist[v])`.",
        ],
      },
      algorithm: {
        steps: [
          "Build directed weighted adjacency list `adj[n]`.",
          "Initialize `dist[n]` to `INF` with `dist[src] = 0`, and push `(0, src, 0)` into a FIFO queue.",
          "While queue is non-empty, pop `(stops, u, cost)`; if `stops > K`, `continue`.",
          "For each `(v, w)` in `adj[u]`, if `cost + w < dist[v]`, set `dist[v] = cost + w` and push `(stops + 1, v, dist[v])`.",
          "Return `dist[dst] == INF ? -1 : dist[dst]`.",
        ],
        pseudocode: `function CheapestFlight(n, flights, src, dst, K):
    adj = directed weighted adjacency list
    dist = array(n, INF)
    dist[src] = 0
    q = Queue([(0, src, 0)])
    while q not empty:
        (stops, u, cost) = q.pop()
        if stops > K: continue
        for (v, w) in adj[u]:
            if cost + w < dist[v]:
                dist[v] = cost + w
                q.push((stops + 1, v, dist[v]))
    return -1 if dist[dst] == INF else dist[dst]`,
      },
      code: {
        cpp: `#include <climits>
#include <queue>
#include <tuple>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int CheapestFlight(int n, vector<vector<int>>& flights,
                       int src, int dst, int K) {
        vector<vector<pair<int, int>>> adj(n);
        for (const auto& f : flights) {
            adj[f[0]].push_back({f[1], f[2]});
        }

        const int INF = INT_MAX;
        vector<int> dist(n, INF);
        dist[src] = 0;

        queue<tuple<int, int, int>> q;
        q.push({0, src, 0});

        while (!q.empty()) {
            auto [stops, u, cost] = q.front();
            q.pop();
            if (stops > K) continue;

            for (const auto& edge : adj[u]) {
                int v = edge.first;
                int w = edge.second;
                if (cost + w < dist[v]) {
                    dist[v] = cost + w;
                    q.push({stops + 1, v, dist[v]});
                }
            }
        }
        return dist[dst] == INF ? -1 : dist[dst];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int CheapestFlight(int n, int[][] flights, int src, int dst, int K) {
        List<List<int[]>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] f : flights) {
            adj.get(f[0]).add(new int[]{f[1], f[2]});
        }

        final int INF = Integer.MAX_VALUE;
        int[] dist = new int[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;

        Queue<int[]> q = new ArrayDeque<>();
        q.offer(new int[]{0, src, 0});

        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int stops = cur[0], u = cur[1], cost = cur[2];
            if (stops > K) continue;

            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (cost + w < dist[v]) {
                    dist[v] = cost + w;
                    q.offer(new int[]{stops + 1, v, dist[v]});
                }
            }
        }
        return dist[dst] == INF ? -1 : dist[dst];
    }
}`,
        lineByLineNotes: [
          "Carrying `cost` inside the queue tuple (not reading `dist[u]`) ensures edges relaxed at `stops + 1` don't pollute same-layer relaxations.",
          "Using `continue` instead of `break` on `stops > K` is safe and handles any queue ordering cleanly.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical stop-ordered BFS relaxation using a FIFO queue.",
      },
      complexity: {
        time: "O(K * E)",
        space: "O(n + E)",
        timeExplanation:
          "Each of the K + 1 stop layers relaxes edges at most once per improvement, bounding total work to O((K + 1) * E).",
        spaceExplanation:
          "Adjacency list stores E edges and `dist`/queue hold O(n + E) entries.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Stop-bounded DFS with pruning",
          optimized: "Stop-ordered BFS (FIFO queue)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(n^(K + 1))",
          optimized: "O(K * E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(n + E)",
          optimized: "O(n + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Tracks exact path without extra queue",
          optimized: "Polynomial time; avoids min-heap log factor",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup on cyclic dense flight graphs",
          optimized: "Must inspect all layers up to K rather than stopping at first dst visit",
        },
      ],
      preferableReason:
        "Ordering states by stop count in a FIFO queue avoids priority-queue pitfalls with constrained stops and runs in O(K * E) time.",
      tradeoffNote:
        "K + 1 rounds of Bellman-Ford using a cloned `temp` distance array achieves the same O(K * E) time and reduces auxiliary space to O(n) by skipping the adjacency list.",
    },
    takeaways: {
      keyConcept:
        "When shortest paths have a hop/stop constraint, ordering states by hop count (FIFO queue or K+1 Bellman-Ford rounds) is cleaner and safer than cost-only Dijkstra.",
      algorithmicPattern: "Stop-Constrained Shortest Path (Level BFS / Bounded Bellman-Ford)",
      commonMistakes: [
        "Using cost-only `dist[v]` in Dijkstra without tracking stops, which discards valid higher-cost paths that use fewer stops.",
        "Terminating the loop as soon as `dst` is first reached instead of finishing all routes within `K` stops.",
      ],
      edgeCases: [
        "`K = 0` allows only direct single-hop flights (`src -> dst`).",
        "`src == dst` returns `0` immediately.",
      ],
      interviewTips: [
        "Walk through a counterexample showing why naive cost-only Dijkstra fails when `K` is tight.",
        "Also mention the `K + 1` Bellman-Ford `prevDist` array solution as an O(n)-space alternative.",
      ],
      relatedProblemIds: [
        "bellman-ford-algorithm",
        "dijkstra's-algorithm",
        "network-delay-time",
      ],
    },
  },
  {
    id: "minimum-multiplications-to-reach-end",
    sequenceNumber: 368,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Minimum multiplications to reach end",
    difficulty: "Pro",
    topicTags: ["Graphs"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/minimum-multiplications-to-reach-end",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/minimum-multiplications-to-reach-end",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given integers start, end, and an array arr of n positive integers, in one step you may multiply the current value by any element arr[i] and take modulo 100000. Find the minimum number of multiplications needed to reach end from start, or return -1 if it is impossible.",
      inputFormat:
        "An integer array arr of size n, and two integers start and end.",
      outputFormat:
        "Return an integer denoting the minimum number of steps to transform start into end modulo 100000, or -1 if unreachable.",
      constraints: [
        "1 <= n <= 10^4",
        "1 <= arr[i] <= 10^4",
        "1 <= start, end < 10^5",
      ],
      examples: [
        {
          input: "arr = [2, 5, 7], start = 3, end = 30",
          output: "2",
          explanation:
            "Step 1: (3 * 2) % 100000 = 6. Step 2: (6 * 5) % 100000 = 30. Total = 2 steps.",
        },
        {
          input: "arr = [3, 4, 65], start = 7, end = 66175",
          output: "4",
          explanation:
            "7 -> 21 -> 63 -> 4095 -> 66175 (4095 * 65 = 266175; 266175 % 100000 = 66175).",
        },
      ],
      starterSignatureNote:
        "C++: `int minimumMultiplications(vector<int> &arr, int start, int end)` | Java: `public int minimumMultiplications(int[] arr, int start, int end)`.",
    },
    bruteForce: {
      label: "Min-Heap Dijkstra Over Modulo States",
      intuition: {
        thinking:
          "Because every multiplication is taken modulo `100000`, the reachable number space is bounded to `[0, 99999]`. Modeling each number as a graph vertex and each multiplication as a unit-weight directed edge lets us run Dijkstra's algorithm.",
        coreIdea:
          "Maintain `dist[100000]` initialized to `INF` (`dist[start] = 0`) and push `(0, start)` into a min-heap. Pop `(steps, val)`, generate `(val * x) % 100000` for each `x` in `arr`, and push improved step counts.",
        whyItWorks:
          "All edge weights are `+1`, so Dijkstra's greedy settlement guarantees the minimum step count when `val == end` is popped.",
      },
      visual: {
        title: "Implicit Modulo State Graph (Example 1: start=3, end=30)",
        caption: "Dijkstra relaxes 3 -> {6, 15, 21} at step 1, then reaches 30 at step 2.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 400,
          viewBoxHeight: 195,
          nodes: [
            { id: "3", x: 55, y: 95, label: "3", sub: "step 0", highlight: "accent" },
            { id: "6", x: 185, y: 40, label: "6", sub: "x2 (s=1)", highlight: "success" },
            { id: "15", x: 185, y: 95, label: "15", sub: "x5 (s=1)" },
            { id: "21", x: 185, y: 150, label: "21", sub: "x7 (s=1)" },
            { id: "30", x: 330, y: 40, label: "30", sub: "x5 (s=2)", highlight: "success" },
          ],
          edges: [
            { from: "3", to: "6", weight: "*2", highlight: true },
            { from: "3", to: "15", weight: "*5" },
            { from: "3", to: "21", weight: "*7" },
            { from: "6", to: "30", weight: "*5", highlight: true },
            { from: "15", to: "30", weight: "*2" },
          ],
        },
        components: [
          {
            label: "Modulo State Space (M = 100000)",
            desc: "Every reachable intermediate product folds into `[0, 99999]`.",
          },
          {
            label: "Min-Heap Priority Queue",
            desc: "Orders states by `(steps, value)`, adding an O(log M) push/pop factor.",
          },
        ],
        walkthroughSteps: [
          "Return `0` if `start == end`. Set `dist[start] = 0` and push `(0, start)`.",
          "Pop `(steps, val)`; if `val == end`, return `steps`.",
          "For each `x` in `arr`, compute `nxt = (val * x) % 100000` and push `(steps + 1, nxt)` if `steps + 1 < dist[nxt]`.",
        ],
      },
      algorithm: {
        steps: [
          "If `start == end`, return `0`.",
          "Initialize `dist[100000]` to `INF`, set `dist[start] = 0`, and push `(0, start)` to min-heap.",
          "While heap is non-empty, pop `(steps, val)`; skip if `steps > dist[val]`; if `val == end`, return `steps`.",
          "For each multiplier `x` in `arr`, compute `nxt = (val * x) % 100000`; if `steps + 1 < dist[nxt]`, update `dist[nxt]` and push `(steps + 1, nxt)`.",
          "Return `-1` if `end` is never reached.",
        ],
        pseudocode: `function minimumMultiplications(arr, start, end):
    if start == end: return 0
    MOD = 100000
    dist = array(MOD, INF)
    dist[start] = 0
    pq = MinHeap([(0, start)])
    while pq not empty:
        (steps, val) = pq.pop()
        if steps > dist[val]: continue
        if val == end: return steps
        for x in arr:
            nxt = (val * x) % MOD
            if steps + 1 < dist[nxt]:
                dist[nxt] = steps + 1
                pq.push((steps + 1, nxt))
    return -1`,
      },
      code: {
        cpp: `#include <climits>
#include <functional>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int minimumMultiplications(vector<int>& arr, int start, int end) {
        if (start == end) return 0;
        const int MOD = 100000;
        vector<int> dist(MOD, INT_MAX);
        dist[start] = 0;

        using P = pair<int, int>;
        priority_queue<P, vector<P>, greater<P>> pq;
        pq.push({0, start});

        while (!pq.empty()) {
            auto [steps, val] = pq.top();
            pq.pop();
            if (steps > dist[val]) continue;
            if (val == end) return steps;

            for (int x : arr) {
                int nxt = static_cast<int>((1LL * val * x) % MOD);
                if (steps + 1 < dist[nxt]) {
                    dist[nxt] = steps + 1;
                    pq.push({steps + 1, nxt});
                }
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int minimumMultiplications(int[] arr, int start, int end) {
        if (start == end) return 0;
        final int MOD = 100000;
        int[] dist = new int[MOD];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[start] = 0;

        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.offer(new int[]{0, start});

        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int steps = cur[0], val = cur[1];
            if (steps > dist[val]) continue;
            if (val == end) return steps;

            for (int x : arr) {
                int nxt = (int) (((long) val * x) % MOD);
                if (steps + 1 < dist[nxt]) {
                    dist[nxt] = steps + 1;
                    pq.offer(new int[]{steps + 1, nxt});
                }
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "64-bit multiplication `(1LL * val * x) % MOD` prevents overflow if `val * x` ever exceeds `2^31 - 1`.",
          "A `dist` array of size `100000` guarantees each residue is settled at most once.",
        ],
        equivalenceNote:
          "Both C++ and Java use Min-Heap Dijkstra over residues `0..99999` with identical early return.",
      },
      complexity: {
        time: "O(M * n * log M)",
        space: "O(M)",
        timeExplanation:
          "With M = 100000 states and n transitions per state, heap operations incur O(M * n * log M) worst-case time.",
        spaceExplanation:
          "Requires `dist` array and priority queue of size O(M) where M = 100000.",
      },
    },
    optimized: {
      label: "Unit-Weight BFS Over Modulo States",
      intuition: {
        thinking:
          "Every multiplication increases the step count by exactly `+1`. Using a min-heap when all transitions cost `1` wastes an `O(log M)` factor on every push and pop.",
        coreIdea:
          "Replace the priority queue with a simple FIFO queue. Because states are discovered in strictly non-decreasing step order, the first time any residue `nxt` is reached, its distance is already optimal—allowing immediate return upon generating `end`.",
        whyItWorks:
          "In a unit-weight graph, BFS naturally produces states ordered by step distance, preserving Dijkstra's optimality while running in O(1) per queue operation.",
        bruteForceBottleneck:
          "Min-Heap Dijkstra pays O(log 100000) per heap push/pop despite unit transition weights.",
        eliminatedWork:
          "Removes logarithmic heap overhead and exits immediately when `nxt == end` is generated instead of waiting to pop it.",
        techniqueUsed: "Implicit-Graph Unit-Weight BFS",
        comparisonWithBruteForce:
          "Drops the `log M` factor, reducing worst-case time from O(M * n * log M) to O(M * n).",
      },
      visual: {
        title: "FIFO BFS Layers on Modulo Graph (Example 1)",
        caption: "Layer 0: [3] -> Layer 1: [6, 15, 21] -> Layer 2 hits 30 on 6 * 5 and returns 2 immediately.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Step 0 (Queue: [3])",
              statusNote: "dist[3] = 0",
              cells: [{ label: "3 (d=0)", highlight: "accent" }],
            },
            {
              stepTitle: "Step 1 (Expand 3)",
              statusNote: "Enqueue 6, 15, 21 with d=1",
              cells: [
                { label: "6 (d=1)", highlight: "success" },
                { label: "15 (d=1)" },
                { label: "21 (d=1)" },
              ],
            },
            {
              stepTitle: "Step 2 (Expand 6)",
              statusNote: "(6 * 5) % 100000 = 30 == end -> return 2",
              cells: [
                { label: "12 (d=2)" },
                { label: "30 (d=2)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "FIFO Queue",
            desc: "Processes residues strictly layer-by-layer in O(1) amortized time per push/pop.",
          },
          {
            label: "Residue Distance Table (dist[100000])",
            desc: "Caps total pushes at 100000 regardless of how many edges enter each residue.",
          },
        ],
        walkthroughSteps: [
          "Return `0` if `start == end`; otherwise initialize `dist[start] = 0` and push `start`.",
          "Pop `val`, iterate `x` in `arr`, and compute `nxt = (val * x) % 100000`.",
          "If `dist[nxt] == -1`, set `dist[nxt] = dist[val] + 1`; return immediately if `nxt == end`, else enqueue `nxt`.",
        ],
      },
      algorithm: {
        steps: [
          "If `start == end`, return `0`.",
          "Create `dist[100000]` filled with `-1`, set `dist[start] = 0`, and push `start` into a FIFO queue.",
          "Pop `val`; for each `x` in `arr`, compute `nxt = (val * x) % 100000`.",
          "If `dist[nxt] == -1`, set `dist[nxt] = dist[val] + 1`; if `nxt == end`, return `dist[nxt]`, else push `nxt`.",
          "Return `-1` if the queue empties without hitting `end`.",
        ],
        pseudocode: `function minimumMultiplications(arr, start, end):
    if start == end: return 0
    MOD = 100000
    dist = array(MOD, -1)
    dist[start] = 0
    q = Queue([start])
    while q not empty:
        val = q.pop()
        for x in arr:
            nxt = (val * x) % MOD
            if dist[nxt] == -1:
                dist[nxt] = dist[val] + 1
                if nxt == end: return dist[nxt]
                q.push(nxt)
    return -1`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    int minimumMultiplications(vector<int>& arr, int start, int end) {
        if (start == end) return 0;
        const int MOD = 100000;
        vector<int> dist(MOD, -1);
        dist[start] = 0;

        queue<int> q;
        q.push(start);

        while (!q.empty()) {
            int val = q.front();
            q.pop();
            int nextStep = dist[val] + 1;
            for (int x : arr) {
                int nxt = static_cast<int>((1LL * val * x) % MOD);
                if (dist[nxt] == -1) {
                    dist[nxt] = nextStep;
                    if (nxt == end) return nextStep;
                    q.push(nxt);
                }
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int minimumMultiplications(int[] arr, int start, int end) {
        if (start == end) return 0;
        final int MOD = 100000;
        int[] dist = new int[MOD];
        Arrays.fill(dist, -1);
        dist[start] = 0;

        Queue<Integer> q = new ArrayDeque<>();
        q.offer(start);

        while (!q.isEmpty()) {
            int val = q.poll();
            int nextStep = dist[val] + 1;
            for (int x : arr) {
                int nxt = (int) (((long) val * x) % MOD);
                if (dist[nxt] == -1) {
                    dist[nxt] = nextStep;
                    if (nxt == end) return nextStep;
                    q.offer(nxt);
                }
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Since `dist[nxt] == -1` checks unvisited states, each of the `100000` residues enters the queue at most once.",
          "Returning `nextStep` immediately when `nxt == end` avoids scanning remaining multipliers or later layers.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical unit-weight BFS over `0..99999` with O(1) queue operations.",
      },
      complexity: {
        time: "O(M * n)",
        space: "O(M)",
        timeExplanation:
          "At most M = 100000 residues are popped from the queue, each scanning n multipliers in O(1) per step.",
        spaceExplanation:
          "Requires `dist` array and queue bounded by M = 100000.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Min-Heap Dijkstra on modulo states",
          optimized: "Unit-Weight FIFO BFS on modulo states",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(M * n * log M)",
          optimized: "O(M * n)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(M)",
          optimized: "O(M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Generalizes if multipliers had costs",
          optimized: "Zero heap overhead; exits on first hit of end",
        },
        {
          parameter: "Limitations",
          bruteForce: "Pays unnecessary O(log 100000) heap factor",
          optimized: "Only valid because every multiplication costs 1 step",
        },
      ],
      preferableReason:
        "BFS removes the logarithmic heap factor while guaranteeing minimum steps in O(M * n) time.",
      tradeoffNote:
        "If `arr` contains many duplicate elements, deduplicating `arr` upfront into unique residues modulo 100000 reduces the inner loop factor `n` significantly.",
    },
    takeaways: {
      keyConcept:
        "Numbers modulo `M` form a finite implicit graph of `M` nodes, turning arithmetic state transitions into shortest-path search.",
      algorithmicPattern: "Implicit State-Space BFS",
      commonMistakes: [
        "Forgetting to handle `start == end`, which should return `0` multiplications.",
        "Using `int` multiplication `val * x` without checking overflow when `val` and `x` are up to `10^5` and `10^4`.",
      ],
      edgeCases: [
        "`start == end` returns `0` immediately.",
        "`end` unreachable (for instance `start = 2`, `arr = [2, 4]`, `end = 3`) must terminate and return `-1`.",
      ],
      interviewTips: [
        "Identify the state space size `100000` upfront to prove the search is bounded.",
        "Explain why FIFO BFS strictly dominates Dijkstra here due to uniform `+1` step costs.",
      ],
      relatedProblemIds: [
        "shortest-path-in-undirected-graph-with-unit-weights",
        "word-ladder-i",
        "dijkstra's-algorithm",
      ],
    },
  },
  {
    id: "number-of-ways-to-arrive-at-destination",
    sequenceNumber: 369,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Number of ways to arrive at destination",
    difficulty: "Pro",
    topicTags: ["Graphs", "Dynamic Programming"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/number-of-ways-to-arrive-at-destination",
      leetcodeUrl:
        "https://leetcode.com/problems/number-of-ways-to-arrive-at-destination/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/number-of-ways-to-arrive-at-destination",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given n intersections numbered 0 to n - 1 connected by bidirectional weighted roads [u, v, time], determine how many distinct shortest-time paths exist from intersection 0 to intersection n - 1. Since the count can be large, return the result modulo 10^9 + 7.",
      inputFormat:
        "An integer n and a list/2D array roads of [u, v, time] triples representing undirected weighted edges.",
      outputFormat:
        "Return the number of shortest-time paths from 0 to n - 1 modulo 10^9 + 7.",
      constraints: [
        "1 <= n <= 200",
        "n - 1 <= roads.length <= n * (n - 1) / 2",
        "0 <= u, v <= n - 1 and u != v",
        "1 <= time <= 10^9",
        "Graph is connected with no parallel edges",
      ],
      examples: [
        {
          input:
            "n = 7, roads = [[0,6,7],[0,1,2],[1,2,3],[1,3,3],[6,3,3],[3,5,1],[6,5,1],[2,5,1],[0,4,5],[4,6,2]]",
          output: "4",
          explanation:
            "Minimum travel time is 7, achieved by 4 paths: 0->6, 0->4->6, 0->1->2->5->6, and 0->1->3->5->6.",
        },
        {
          input:
            "n = 6, roads = [[0,5,8],[0,2,2],[0,1,1],[1,3,3],[1,2,3],[2,5,6],[3,4,2],[4,5,2]]",
          output: "3",
          explanation:
            "Minimum travel time is 8 via 0->5, 0->2->5, and 0->1->3->4->5.",
        },
      ],
      starterSignatureNote:
        "C++: `int countPaths(int n, vector<vector<int>> &roads)` | Java: `public int countPaths(int n, List<List<Integer>> roads)`.",
    },
    bruteForce: {
      label: "Simple-Path DFS Counting Minimum-Time Routes",
      intuition: {
        thinking:
          "Without shortest-path DP, we can enumerate all simple paths from `0` to `n - 1`, compute their exact travel times using 64-bit arithmetic, and count how many tie for the smallest time.",
        coreIdea:
          "Run backtracking DFS with `vis[u]` and `curTime`. Whenever `curTime > bestTime`, prune; when `u == n - 1`, either reset `bestTime` and `count = 1` on a strict improvement, or increment `count` modulo `10^9 + 7` on a tie.",
        whyItWorks:
          "Because all road travel times are strictly positive (`>= 1`), cycles always increase travel time, so every optimal route is a simple path.",
      },
      visual: {
        title: "Four Shortest Routes on Example 1 (Time = 7)",
        caption: "DFS finds time=7 via 0->6, 0->4->6, 0->1->2->5->6, and 0->1->3->5->6.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 400,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 45, y: 100, label: "0", sub: "src", highlight: "accent" },
            { id: "1", x: 135, y: 40, label: "1", sub: "t=2" },
            { id: "2", x: 225, y: 25, label: "2", sub: "t=5" },
            { id: "3", x: 225, y: 75, label: "3", sub: "t=5" },
            { id: "5", x: 295, y: 50, label: "5", sub: "t=6" },
            { id: "4", x: 175, y: 165, label: "4", sub: "t=5" },
            { id: "6", x: 355, y: 110, label: "6", sub: "dst (4 ways)", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "6", weight: "7", highlight: true },
            { from: "0", to: "4", weight: "5", highlight: true },
            { from: "4", to: "6", weight: "2", highlight: true },
            { from: "0", to: "1", weight: "2", highlight: true },
            { from: "1", to: "2", weight: "3", highlight: true },
            { from: "1", to: "3", weight: "3", highlight: true },
            { from: "2", to: "5", weight: "1", highlight: true },
            { from: "3", to: "5", weight: "1", highlight: true },
            { from: "5", to: "6", weight: "1", highlight: true },
            { from: "6", to: "3", weight: "3", dashed: true },
          ],
        },
        components: [
          {
            label: "64-Bit Best Time Tracker",
            desc: "Avoids overflow when summing up to `n - 1` edges of weight `10^9`.",
          },
          {
            label: "Tie-Safe Pruning (`curTime > bestTime`)",
            desc: "Must allow `curTime == bestTime` to continue so all equal-cost shortest paths are counted.",
          },
        ],
        walkthroughSteps: [
          "Build adjacency list and start DFS from node `0` with `curTime = 0`.",
          "Prune only when `curTime > bestTime` (strictly greater, preserving ties).",
          "At `u == n - 1`, reset `count = 1` on `curTime < bestTime` or increment `count` on `curTime == bestTime`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n == 1`, return `1`.",
          "Build undirected weighted adjacency list `adj[n]`.",
          "Initialize `bestTime = INF` (64-bit), `count = 0`, `vis[n] = false`.",
          "In `dfs(u, curTime)`: prune if `curTime > bestTime`; if `u == n - 1`, update `bestTime` or increment `count` mod `10^9 + 7`.",
          "Otherwise mark `vis[u] = true`, recurse on unvisited neighbors, and unmark `vis[u] = false`.",
        ],
        pseudocode: `function countPaths(n, roads):
    adj = undirected weighted adjacency list
    bestTime = INF, count = 0
    vis = array(n, false)
    function dfs(u, curTime):
        if curTime > bestTime: return
        if u == n - 1:
            if curTime < bestTime:
                bestTime = curTime
                count = 1
            else:
                count = (count + 1) % MOD
            return
        vis[u] = true
        for (v, w) in adj[u]:
            if not vis[v]:
                dfs(v, curTime + w)
        vis[u] = false
    dfs(0, 0)
    return count`,
      },
      code: {
        cpp: `#include <climits>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    static constexpr long long MOD = 1000000007LL;

    void dfs(int u, int target, long long curTime, long long& bestTime,
             long long& count, const vector<vector<pair<int, int>>>& adj,
             vector<bool>& vis) {
        if (curTime > bestTime) return;
        if (u == target) {
            if (curTime < bestTime) {
                bestTime = curTime;
                count = 1;
            } else {
                count = (count + 1) % MOD;
            }
            return;
        }
        vis[u] = true;
        for (const auto& edge : adj[u]) {
            int v = edge.first;
            int w = edge.second;
            if (!vis[v]) {
                dfs(v, target, curTime + w, bestTime, count, adj, vis);
            }
        }
        vis[u] = false;
    }

public:
    int countPaths(int n, vector<vector<int>>& roads) {
        if (n == 1) return 1;
        vector<vector<pair<int, int>>> adj(n);
        for (const auto& r : roads) {
            adj[r[0]].push_back({r[1], r[2]});
            adj[r[1]].push_back({r[0], r[2]});
        }
        vector<bool> vis(n, false);
        long long bestTime = LLONG_MAX;
        long long count = 0;
        dfs(0, n - 1, 0, bestTime, count, adj, vis);
        return static_cast<int>(count);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final long MOD = 1_000_000_007L;

    private void dfs(int u, int target, long curTime, long[] bestTime,
                     long[] count, List<List<int[]>> adj, boolean[] vis) {
        if (curTime > bestTime[0]) return;
        if (u == target) {
            if (curTime < bestTime[0]) {
                bestTime[0] = curTime;
                count[0] = 1;
            } else {
                count[0] = (count[0] + 1) % MOD;
            }
            return;
        }
        vis[u] = true;
        for (int[] edge : adj.get(u)) {
            int v = edge[0], w = edge[1];
            if (!vis[v]) {
                dfs(v, target, curTime + w, bestTime, count, adj, vis);
            }
        }
        vis[u] = false;
    }

    public int countPaths(int n, List<List<Integer>> roads) {
        if (n == 1) return 1;
        List<List<int[]>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (List<Integer> r : roads) {
            int u = r.get(0), v = r.get(1), w = r.get(2);
            adj.get(u).add(new int[]{v, w});
            adj.get(v).add(new int[]{u, w});
        }
        boolean[] vis = new boolean[n];
        long[] bestTime = {Long.MAX_VALUE};
        long[] count = {0L};
        dfs(0, n - 1, 0L, bestTime, count, adj, vis);
        return (int) count[0];
    }
}`,
        lineByLineNotes: [
          "Java starter receives `List<List<Integer>> roads`, requiring `.get(0)`, `.get(1)`, `.get(2)`.",
          "Pruning strictly on `curTime > bestTime` preserves equal-length optimal paths for counting.",
        ],
        equivalenceNote:
          "Both C++ and Java run simple-path DFS with 64-bit travel time accumulation and modulo `10^9 + 7` counting.",
      },
      complexity: {
        time: "O(n!)",
        space: "O(n + m)",
        timeExplanation:
          "Enumerating simple paths in dense graphs with up to n = 200 vertices can grow factorially.",
        spaceExplanation:
          "Adjacency list stores 2m entries; visited array and recursion stack take O(n).",
      },
    },
    optimized: {
      label: "Min-Heap Dijkstra with Shortest-Path Count DP",
      intuition: {
        thinking:
          "Since all road times are positive, the shortest-path subgraph is a DAG ordered by `dist[u]`. Thus we can combine Dijkstra's greedy distance relaxation with DP path counting (`ways[u]`) on the fly.",
        coreIdea:
          "Maintain 64-bit `dist[n]` and `ways[n]` (`dist[0] = 0, ways[0] = 1`). When popping valid `(d, u)` from the min-heap, relaxing edge `(u, v, w)` does one of two things: if `d + w < dist[v]`, set `dist[v] = d + w` and `ways[v] = ways[u]` and push; if `d + w == dist[v]`, add `ways[v] = (ways[v] + ways[u]) % MOD` without pushing again.",
        whyItWorks:
          "When `u` is popped from the min-heap with `d == dist[u]`, all vertices with strictly smaller shortest distances that can feed into `u` have already been settled, so `ways[u]` is final before `u` propagates to its neighbors.",
        bruteForceBottleneck:
          "Simple-path DFS re-traverses shared suffixes (like `5 -> 6`) separately for each upstream branch.",
        eliminatedWork:
          "Aggregates counts at every intermediate intersection `v` in `ways[v]`, settling each node only once.",
        techniqueUsed: "Dijkstra + Shortest-Path DAG DP (`ways[]`)",
        comparisonWithBruteForce:
          "Reduces runtime from O(n!) to O((n + m) log n), handling n = 200 instantly.",
      },
      visual: {
        title: "DP Aggregation During Dijkstra on Example 1",
        caption: "ways[5] accumulates ways[2]+ways[3]=2; ways[6] accumulates 0(1) + 4(1) + 5(2) = 4.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Settle 0 (d=0), 1 (d=2)",
              statusNote: "ways[0]=1 -> ways[1]=1, ways[4]=1 (d=5), ways[6]=1 (d=7)",
              cells: [
                { label: "0: w=1", highlight: "accent" },
                { label: "1: w=1" },
                { label: "4: d=5,w=1" },
                { label: "6: d=7,w=1" },
              ],
            },
            {
              stepTitle: "Settle 2,3 (d=5) & 4 (d=5)",
              statusNote: "4->6 ties d=7 (ways[6]=2); 2->5 (d=6,w=1) & 3->5 ties d=6 (ways[5]=2)",
              cells: [
                { label: "5: d=6, w=2", highlight: "success" },
                { label: "6: d=7, w=2", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Settle 5 (d=6)",
              statusNote: "5->6 has 6+1==7 -> ways[6] = 2 + 2 = 4",
              cells: [
                { label: "6: d=7, ways=4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "64-Bit Distance Array (dist[n])",
            desc: "Must be `long long` / `long` because `n <= 200` and `time <= 10^9` can sum to `2 * 10^11`.",
          },
          {
            label: "Ways Array (ways[n] mod 10^9 + 7)",
            desc: "Resets to `ways[u]` on strict improvement and adds `ways[u]` on exact tie.",
          },
        ],
        walkthroughSteps: [
          "Set `dist[0] = 0`, `ways[0] = 1`, and push `(0, 0)` into min-heap.",
          "Pop `(d, u)`; skip if `d > dist[u]` (crucial so stale entries never double-count `ways`).",
          "Relax `(u, v, w)`: reset `ways[v] = ways[u]` on `<`, or add `ways[u]` on `==`.",
        ],
      },
      algorithm: {
        steps: [
          "Build undirected weighted adjacency list `adj[n]`.",
          "Initialize 64-bit `dist[n]` to `INF` (`dist[0] = 0`) and `ways[n]` to `0` (`ways[0] = 1`).",
          "Push `(0, 0)` into min-heap `pq`.",
          "Pop `(d, u)`: if `d > dist[u]`, `continue`. For `(v, w)` in `adj[u]`, if `d + w < dist[v]`, set `dist[v] = d + w`, `ways[v] = ways[u]`, and push `(dist[v], v)`; else if `d + w == dist[v]`, set `ways[v] = (ways[v] + ways[u]) % MOD`.",
          "Return `ways[n - 1]`.",
        ],
        pseudocode: `function countPaths(n, roads):
    adj = undirected weighted adjacency list
    dist = array(n, INF), ways = array(n, 0)
    dist[0] = 0, ways[0] = 1
    pq = MinHeap([(0, 0)])
    while pq not empty:
        (d, u) = pq.pop()
        if d > dist[u]: continue
        for (v, w) in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                ways[v] = ways[u]
                pq.push((dist[v], v))
            else if d + w == dist[v]:
                ways[v] = (ways[v] + ways[u]) % MOD
    return ways[n - 1]`,
      },
      code: {
        cpp: `#include <climits>
#include <functional>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int countPaths(int n, vector<vector<int>>& roads) {
        const long long MOD = 1000000007LL;
        const long long INF = LLONG_MAX / 4;
        vector<vector<pair<int, int>>> adj(n);
        for (const auto& r : roads) {
            adj[r[0]].push_back({r[1], r[2]});
            adj[r[1]].push_back({r[0], r[2]});
        }

        vector<long long> dist(n, INF);
        vector<long long> ways(n, 0);
        dist[0] = 0;
        ways[0] = 1;

        using P = pair<long long, int>;
        priority_queue<P, vector<P>, greater<P>> pq;
        pq.push({0, 0});

        while (!pq.empty()) {
            auto [d, u] = pq.top();
            pq.pop();
            if (d > dist[u]) continue;

            for (const auto& edge : adj[u]) {
                int v = edge.first;
                long long w = edge.second;
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    ways[v] = ways[u];
                    pq.push({dist[v], v});
                } else if (d + w == dist[v]) {
                    ways[v] = (ways[v] + ways[u]) % MOD;
                }
            }
        }
        return static_cast<int>(ways[n - 1]);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countPaths(int n, List<List<Integer>> roads) {
        final long MOD = 1_000_000_007L;
        final long INF = Long.MAX_VALUE / 4;
        List<List<int[]>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (List<Integer> r : roads) {
            int u = r.get(0), v = r.get(1), w = r.get(2);
            adj.get(u).add(new int[]{v, w});
            adj.get(v).add(new int[]{u, w});
        }

        long[] dist = new long[n];
        Arrays.fill(dist, INF);
        long[] ways = new long[n];
        dist[0] = 0;
        ways[0] = 1;

        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[0]));
        pq.offer(new long[]{0L, 0L});

        while (!pq.isEmpty()) {
            long[] cur = pq.poll();
            long d = cur[0];
            int u = (int) cur[1];
            if (d > dist[u]) continue;

            for (int[] edge : adj.get(u)) {
                int v = edge[0];
                long w = edge[1];
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    ways[v] = ways[u];
                    pq.offer(new long[]{dist[v], v});
                } else if (d + w == dist[v]) {
                    ways[v] = (ways[v] + ways[u]) % MOD;
                }
            }
        }
        return (int) ways[n - 1];
    }
}`,
        lineByLineNotes: [
          "64-bit `dist` (`LLONG_MAX / 4` / `Long.MAX_VALUE / 4`) prevents overflow when edge times up to `10^9` are summed.",
          "Notice that on `d + w == dist[v]`, we do NOT push `v` into `pq` again because `dist[v]` did not change.",
        ],
        equivalenceNote:
          "Both C++ and Java compute shortest distances and `ways[]` modulo `10^9 + 7` using identical Min-Heap Dijkstra logic.",
      },
      complexity: {
        time: "O((n + m) log n)",
        space: "O(n + m)",
        timeExplanation:
          "Min-heap Dijkstra processes each node once and each edge at most twice in O((n + m) log n) time.",
        spaceExplanation:
          "Adjacency list stores 2m entries; `dist`, `ways`, and heap take O(n + m).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Simple-path DFS counting optimal routes",
          optimized: "Min-Heap Dijkstra + DP path counter",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(n!)",
          optimized: "O((n + m) log n)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(n + m)",
          optimized: "O(n + m)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Finds actual route sets if needed",
          optimized: "Polynomial O((n + m) log n); aggregates shared suffixes",
        },
        {
          parameter: "Limitations",
          bruteForce: "Factorially slow for n > 15",
          optimized: "Requires strictly positive edge weights (or 0-edge DAG care)",
        },
      ],
      preferableReason:
        "Dijkstra with DP `ways[]` settles nodes in non-decreasing distance order, counting all shortest paths in O((n + m) log n).",
      tradeoffNote:
        "Requires 64-bit integers for `dist` even though `ways` is modulo `10^9 + 7`, because intermediate path durations reach ~2 * 10^11.",
    },
    takeaways: {
      keyConcept:
        "Dijkstra settles vertices in topological order of the shortest-path DAG, allowing path-count DP to run inside the relaxation loop.",
      algorithmicPattern: "Dijkstra + Shortest-Path DAG Counting",
      commonMistakes: [
        "Using 32-bit `int` for `dist`, causing silent overflow when `time_i = 10^9` and `n = 200`.",
        "Re-pushing `v` to the heap on `d + w == dist[v]` or omitting `if (d > dist[u]) continue;`, which double-counts `ways`.",
      ],
      edgeCases: [
        "`n = 1` with zero roads returns `1` way (already at destination).",
        "Two paths of equal weight arriving at an intermediate node before reaching `n - 1` must multiply cleanly via DP addition.",
      ],
      interviewTips: [
        "Explain why pushing on `==` is wrong (causes redundant work and stale-state confusion) while updating `ways[v]` in place works.",
        "Mention the 64-bit `dist` requirement immediately upon reading `time_i <= 10^9`.",
      ],
      relatedProblemIds: [
        "dijkstra's-algorithm",
        "print-shortest-path-",
        "network-delay-time",
      ],
    },
  },
  {
    id: "bellman-ford-algorithm",
    sequenceNumber: 370,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Bellman ford algorithm",
    difficulty: "Pro",
    topicTags: ["Graphs"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/bellman-ford-algorithm",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/bellman-ford-algorithm",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a directed weighted graph with V vertices (0 to V - 1), E directed edges [u, v, w] (where weights may be negative), and a source vertex S, find the shortest distance from S to every vertex. Use 10^9 for unreachable vertices, or return [-1] if a negative-weight cycle is reachable from S.",
      inputFormat:
        "An integer V, an edge list edges of [u, v, w] directed triples, and a source vertex S.",
      outputFormat:
        "Return an integer array of length V with shortest distances (10^9 if unreachable), or [-1] if a negative cycle exists.",
      constraints: [
        "1 <= V <= 500",
        "1 <= E <= V * (V - 1)",
        "-1000 <= w <= 1000",
        "0 <= S < V",
      ],
      examples: [
        {
          input:
            "V = 6, edges = [[3,2,6],[5,3,1],[0,1,5],[1,5,-3],[1,2,-2],[3,4,-2],[2,4,3]], S = 0",
          output: "[0, 5, 3, 3, 1, 2]",
          explanation:
            "0->1 (5), 0->1->2 (3), 0->1->5->3 (3), 0->1->5->3->4 (1), 0->1->5 (2).",
        },
        {
          input: "V = 2, edges = [[0, 1, 9]], S = 0",
          output: "[0, 9]",
          explanation: "Only edge 0 -> 1 exists with weight 9.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> bellman_ford(int V, vector<vector<int>>& edges, int S)` | Java: `static int[] bellman_ford(int V, ArrayList<ArrayList<Integer>> edges, int S)`.",
    },
    bruteForce: {
      label: "Standard V - 1 Full-Pass Bellman-Ford + V-th Cycle Check",
      intuition: {
        thinking:
          "Dijkstra fails when edges have negative weights because settling a vertex once does not prevent a later negative edge from lowering its distance. Relaxing all edges repeatedly handles negative weights without assuming greedy finality.",
        coreIdea:
          "Initialize `dist[S] = 0` and all other `dist[i] = INF`. Perform `V - 1` full passes over every edge `(u, v, w)`, relaxing `dist[v] = min(dist[v], dist[u] + w)` whenever `dist[u] != INF`. Run one `V`-th pass: if any edge still improves `dist[v]`, a negative cycle is reachable, so return `[-1]`.",
        whyItWorks:
          "Any shortest simple path in a `V`-vertex graph uses at most `V - 1` edges. After `k` passes, every shortest path of at most `k` edges is finalized; therefore any improvement on pass `V` implies a cycle of negative total weight.",
      },
      visual: {
        title: "Negative-Weight Relaxation on Example 1 (V = 6, S = 0)",
        caption: "Edge 1->5 (-3) and 3->4 (-2) settle multi-hop negative paths within V - 1 = 5 passes.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 400,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 45, y: 100, label: "0 (S)", sub: "d=0", highlight: "accent" },
            { id: "1", x: 130, y: 100, label: "1", sub: "d=5", highlight: "success" },
            { id: "2", x: 225, y: 40, label: "2", sub: "d=3", highlight: "success" },
            { id: "5", x: 225, y: 160, label: "5", sub: "d=2", highlight: "success" },
            { id: "3", x: 305, y: 120, label: "3", sub: "d=3", highlight: "success" },
            { id: "4", x: 365, y: 65, label: "4", sub: "d=1", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1", weight: "5", highlight: true },
            { from: "1", to: "2", weight: "-2", highlight: true },
            { from: "1", to: "5", weight: "-3", highlight: true },
            { from: "5", to: "3", weight: "1", highlight: true },
            { from: "3", to: "4", weight: "-2", highlight: true },
            { from: "3", to: "2", weight: "6" },
            { from: "2", to: "4", weight: "3" },
          ],
        },
        components: [
          {
            label: "Reachability Guard (`dist[u] != INF`)",
            desc: "Prevents unreachable negative edges from falsely relaxing `INF` down to `INF - w`.",
          },
          {
            label: "V-th Pass Cycle Detector",
            desc: "Checks whether any edge can still strictly decrease `dist[v]` after `V - 1` rounds.",
          },
        ],
        walkthroughSteps: [
          "Set `dist[0..V-1] = INF`, `dist[S] = 0`.",
          "Repeat `V - 1` times: iterate all `E` edges and relax reachable improvements.",
          "Scan all `E` edges once more: return `[-1]` if any relaxation occurs, else return `dist` (mapping `INF` to `10^9`).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize 64-bit `dist[V]` to `INF` (`1e15`), and set `dist[S] = 0`.",
          "Loop `V - 1` times over all edges `[u, v, w]`: if `dist[u] != INF && dist[u] + w < dist[v]`, set `dist[v] = dist[u] + w`.",
          "Run one more scan over all edges: if any `dist[u] != INF && dist[u] + w < dist[v]`, return `[-1]`.",
          "Convert remaining `INF` values to `1000000000` (`10^9`) and return the array.",
        ],
        pseudocode: `function bellman_ford(V, edges, S):
    INF_SENTINEL = 10^9
    dist = array(V, INF_LARGE)
    dist[S] = 0
    repeat V - 1 times:
        for (u, v, w) in edges:
            if dist[u] != INF_LARGE and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    for (u, v, w) in edges:
        if dist[u] != INF_LARGE and dist[u] + w < dist[v]:
            return [-1]
    replace INF_LARGE with 10^9 in dist
    return dist`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> bellman_ford(int V, vector<vector<int>>& edges, int S) {
        const long long INF = 1e15;
        vector<long long> dist(V, INF);
        dist[S] = 0;

        for (int iter = 0; iter < V - 1; ++iter) {
            for (const auto& e : edges) {
                int u = e[0], v = e[1], w = e[2];
                if (dist[u] != INF && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                }
            }
        }

        for (const auto& e : edges) {
            int u = e[0], v = e[1], w = e[2];
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                return {-1};
            }
        }

        vector<int> ans(V, 1000000000);
        for (int i = 0; i < V; ++i) {
            if (dist[i] != INF) ans[i] = static_cast<int>(dist[i]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public static int[] bellman_ford(int V,
                                     ArrayList<ArrayList<Integer>> edges, int S) {
        final long INF = (long) 1e15;
        long[] dist = new long[V];
        Arrays.fill(dist, INF);
        dist[S] = 0;

        for (int iter = 0; iter < V - 1; iter++) {
            for (ArrayList<Integer> e : edges) {
                int u = e.get(0), v = e.get(1), w = e.get(2);
                if (dist[u] != INF && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                }
            }
        }

        for (ArrayList<Integer> e : edges) {
            int u = e.get(0), v = e.get(1), w = e.get(2);
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                return new int[]{-1};
            }
        }

        int[] ans = new int[V];
        for (int i = 0; i < V; i++) {
            ans[i] = dist[i] == INF ? 1_000_000_000 : (int) dist[i];
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Java signature keeps `static int[] bellman_ford(int V, ArrayList<ArrayList<Integer>> edges, int S)` matching the platform starter.",
          "Using `1e15` internally and mapping `INF -> 10^9` at the end prevents any ambiguity with valid large distances.",
        ],
        equivalenceNote:
          "Both C++ and Java run V - 1 full Bellman-Ford passes plus a V-th negative-cycle verification pass.",
      },
      complexity: {
        time: "O(V * E)",
        space: "O(V)",
        timeExplanation:
          "Performs V - 1 full passes over all E edges (plus 1 cycle-check pass), always taking Theta(V * E) time.",
        spaceExplanation:
          "Maintains only the distance array of size V (no adjacency list needed).",
      },
    },
    optimized: {
      label: "Queue-Optimized Bellman-Ford (SPFA with Relax-Count Cycle Guard)",
      intuition: {
        thinking:
          "In standard Bellman-Ford, most edges checked in later passes originate from vertices whose `dist[u]` never changed since the previous pass.",
        coreIdea:
          "Build an adjacency list and maintain a FIFO queue of vertices whose `dist[u]` recently improved (`SPFA`). Only relax outgoing edges from popped vertices; track `relaxCount[v]` and immediately return `[-1]` if any vertex is relaxed `V` times.",
        whyItWorks:
          "A vertex `v` can only propagate improvements if `dist[v]` decreased. In any graph without reachable negative cycles, every shortest simple path has at most `V - 1` edges, so no vertex can be relaxed `V` or more times.",
        bruteForceBottleneck:
          "Blindly scans all `E` edges for all `V - 1` iterations even when distances converge in just 2 or 3 hops.",
        eliminatedWork:
          "Skips edges from unchanged or unreachable vertices and halts immediately upon detecting `relaxCount[v] >= V`.",
        techniqueUsed: "Shortest Path Faster Algorithm (Queue Bellman-Ford)",
        comparisonWithBruteForce:
          "Matches O(V * E) worst-case bound while achieving O(E) average runtime on sparse/typical graphs.",
      },
      visual: {
        title: "SPFA Queue Propagation on Example 1",
        caption: "Only nodes whose distances decrease enter the queue: 0 -> 1 -> (2, 5) -> 3 -> 4.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pop 0 -> Push 1",
              statusNote: "dist[1]=5, relaxCount[1]=1",
              cells: [
                { label: "0: d=0", highlight: "accent" },
                { label: "1: d=5", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pop 1 -> Push 2, 5",
              statusNote: "dist[2]=3, dist[5]=2; negative edges processed immediately",
              cells: [
                { label: "2: d=3", highlight: "success" },
                { label: "5: d=2", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pop 5 -> 3 -> 4",
              statusNote: "dist[3]=3, dist[4]=1; queue empties in 1 pass!",
              cells: [
                { label: "3: d=3", highlight: "success" },
                { label: "4: d=1", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "In-Queue Flag (`inQueue[V]`)",
            desc: "Prevents queuing duplicate copies of a vertex while it is already waiting to expand.",
          },
          {
            label: "Relaxation Counter (`relaxCount[V]`)",
            desc: "Triggers immediate `[-1]` return the moment `relaxCount[v] >= V`.",
          },
        ],
        walkthroughSteps: [
          "Build adjacency list and push `S` with `dist[S] = 0, inQueue[S] = true`.",
          "Pop `u`, set `inQueue[u] = false`, and relax outgoing edges `(u, v, w)`.",
          "On improvement, increment `relaxCount[v]`; return `[-1]` if `>= V`, else enqueue `v` if `!inQueue[v]`.",
        ],
      },
      algorithm: {
        steps: [
          "Build directed weighted adjacency list `adj[V]`.",
          "Initialize `dist[V]` to `INF` (`dist[S] = 0`), `relaxCount[V] = 0`, `inQueue[V] = false`, and push `S`.",
          "Pop `u` and set `inQueue[u] = false`. For `(v, w)` in `adj[u]`, if `dist[u] + w < dist[v]`, set `dist[v] = dist[u] + w`.",
          "Increment `relaxCount[v]`; if `relaxCount[v] >= V`, return `[-1]` immediately; if `!inQueue[v]`, push `v` and set `inQueue[v] = true`.",
          "Map remaining `INF` values to `10^9` and return.",
        ],
        pseudocode: `function bellman_ford(V, edges, S):
    adj = directed weighted adjacency list
    dist = array(V, INF_LARGE), dist[S] = 0
    inQueue = array(V, false), cnt = array(V, 0)
    q = Queue([S]), inQueue[S] = true
    while q not empty:
        u = q.pop(); inQueue[u] = false
        for (v, w) in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                cnt[v] += 1
                if cnt[v] >= V: return [-1]
                if not inQueue[v]:
                    q.push(v); inQueue[v] = true
    replace INF_LARGE with 10^9 in dist
    return dist`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> bellman_ford(int V, vector<vector<int>>& edges, int S) {
        const long long INF = 1e15;
        vector<vector<pair<int, int>>> adj(V);
        for (const auto& e : edges) {
            adj[e[0]].push_back({e[1], e[2]});
        }

        vector<long long> dist(V, INF);
        vector<int> cnt(V, 0);
        vector<bool> inQueue(V, false);
        dist[S] = 0;

        queue<int> q;
        q.push(S);
        inQueue[S] = true;

        while (!q.empty()) {
            int u = q.front();
            q.pop();
            inQueue[u] = false;

            for (const auto& edge : adj[u]) {
                int v = edge.first;
                int w = edge.second;
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    if (++cnt[v] >= V) return {-1};
                    if (!inQueue[v]) {
                        q.push(v);
                        inQueue[v] = true;
                    }
                }
            }
        }

        vector<int> ans(V, 1000000000);
        for (int i = 0; i < V; ++i) {
            if (dist[i] != INF) ans[i] = static_cast<int>(dist[i]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public static int[] bellman_ford(int V,
                                     ArrayList<ArrayList<Integer>> edges, int S) {
        final long INF = (long) 1e15;
        List<List<int[]>> adj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) adj.add(new ArrayList<>());
        for (ArrayList<Integer> e : edges) {
            adj.get(e.get(0)).add(new int[]{e.get(1), e.get(2)});
        }

        long[] dist = new long[V];
        Arrays.fill(dist, INF);
        int[] cnt = new int[V];
        boolean[] inQueue = new boolean[V];
        dist[S] = 0;

        Queue<Integer> q = new ArrayDeque<>();
        q.offer(S);
        inQueue[S] = true;

        while (!q.isEmpty()) {
            int u = q.poll();
            inQueue[u] = false;
            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    if (++cnt[v] >= V) return new int[]{-1};
                    if (!inQueue[v]) {
                        q.offer(v);
                        inQueue[v] = true;
                    }
                }
            }
        }

        int[] ans = new int[V];
        for (int i = 0; i < V; i++) {
            ans[i] = dist[i] == INF ? 1_000_000_000 : (int) dist[i];
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Notice `cnt[v]` increments on every relaxation of `v` (not just on queue push), guaranteeing termination if a negative cycle exists.",
          "Because SPFA starts strictly from `S`, negative cycles unreachable from `S` are ignored, matching standard `dist[u] != INF` Bellman-Ford.",
        ],
        equivalenceNote:
          "Both C++ and Java run SPFA with identical `cnt[v] >= V` negative-cycle exit and `10^9` unreachable sentinel.",
      },
      complexity: {
        time: "O(E) average, O(V * E) worst",
        space: "O(V + E)",
        timeExplanation:
          "Typically visits each edge a small constant number of times; worst-case adversarial graphs degrade to O(V * E).",
        spaceExplanation:
          "Stores adjacency list of size E plus O(V) arrays and queue.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Full V - 1 pass Bellman-Ford",
          optimized: "Queue-Optimized Bellman-Ford (SPFA)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(V * E) always",
          optimized: "O(E) average, O(V * E) worst",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero adjacency list needed; predictable O(V * E)",
          optimized: "Much faster on sparse graphs and early negative-cycle exit",
        },
        {
          parameter: "Limitations",
          bruteForce: "Always performs V - 1 full passes even after convergence",
          optimized: "Requires O(V + E) space and still O(V * E) on adversarial inputs",
        },
      ],
      preferableReason:
        "SPFA eliminates redundant scans over unchanged edges while detecting negative cycles immediately upon the V-th relaxation.",
      tradeoffNote:
        "For strictly tight memory or adversarial test cases designed to break SPFA, early-exit standard Bellman-Ford (breaking when a pass makes 0 updates) keeps O(V) space with deterministic runtime.",
    },
    takeaways: {
      keyConcept:
        "Shortest simple paths have at most `V - 1` edges, so any improvement after `V - 1` relaxations proves a reachable negative-weight cycle.",
      algorithmicPattern: "Bellman-Ford / SPFA Negative-Edge Shortest Path",
      commonMistakes: [
        "Relaxing edges where `dist[u] == INF` (`10^9`), which turns unreachable vertices into `10^9 - 5` via negative edges.",
        "Forgetting to return `[-1]` when a negative-weight cycle is detected on the V-th relaxation.",
      ],
      edgeCases: [
        "Disconnected negative cycle unreachable from `S` should not trigger `-1` because `S` cannot reach it.",
        "Unreachable positive vertices must keep sentinel value `10^9`.",
      ],
      interviewTips: [
        "Explain why `V - 1` passes suffice and why Dijkstra fails on negative edges (greedy settlement assumption breaks).",
        "Mention early-stopping Bellman-Ford and SPFA as practical speedups.",
      ],
      relatedProblemIds: [
        "cheapest-flight-within-k-stops",
        "floyd-warshall-algorithm",
        "dijkstra's-algorithm",
      ],
    },
  },
  {
    id: "floyd-warshall-algorithm",
    sequenceNumber: 371,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Floyd warshall algorithm",
    difficulty: "Pro",
    topicTags: ["Graphs"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/floyd-warshall-algorithm",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a directed weighted graph of n vertices (0 to n - 1) represented as an n x n adjacency matrix where matrix[i][j] gives the edge weight from i to j (or -1 if no direct edge exists), compute the all-pairs shortest path distances in-place. Unreachable pairs must remain -1.",
      inputFormat:
        "An n x n integer matrix where -1 represents absence of an edge and non-negative values represent edge weights.",
      outputFormat:
        "Modify matrix in-place so matrix[i][j] holds the shortest distance from vertex i to vertex j, or -1 if unreachable.",
      constraints: [
        "1 <= n <= 100",
        "-1 <= matrix[i][j] <= 1000",
      ],
      examples: [
        {
          input:
            "matrix = [[0, 2, -1, -1], [1, 0, 3, -1], [-1, -1, 0, 1], [3, 5, 4, 0]]",
          output:
            "[[0, 2, 5, 6], [1, 0, 3, 4], [4, 6, 0, 1], [3, 5, 4, 0]]",
          explanation:
            "Shortest path 0 -> 1 -> 2 -> 3 has cost 2 + 3 + 1 = 6, updating matrix[0][3] from -1 to 6.",
        },
        {
          input: "matrix = [[0, 25], [-1, 0]]",
          output: "[[0, 25], [-1, 0]]",
          explanation: "No indirect paths exist; 1 cannot reach 0 so matrix[1][0] remains -1.",
        },
      ],
      starterSignatureNote:
        "C++: `void shortestDistance(vector<vector<int>>& matrix)` | Java: `public void shortestDistance(int[][] matrix)`.",
    },
    bruteForce: {
      label: "All-Sources Bellman-Ford Over Adjacency Matrix",
      intuition: {
        thinking:
          "All-pairs shortest paths can be computed by solving single-source shortest paths independently from each vertex `s = 0 .. n - 1`. Using Bellman-Ford from each source handles arbitrary edges in the matrix.",
        coreIdea:
          "Extract all directed edges `(u, v, w)` where `matrix[u][v] != -1`. For each source `s`, run `n - 1` Bellman-Ford passes to compute `dist[0..n-1]`, then store results back into row `matrix[s]`.",
        whyItWorks:
          "Bellman-Ford correctly computes shortest paths from a fixed source `s` to all vertices in `n - 1` iterations, so repeating it across all `n` sources yields the complete distance matrix.",
      },
      visual: {
        title: "All-Pairs Distance Resolution (Example 1, n = 4)",
        caption: "Initial matrix has -1 for missing edges; repeated source passes fill indirect shortest paths.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["0", "1", "2", "3"],
          colHeaders: ["0", "1", "2", "3"],
          cells: [
            [{ value: "0" }, { value: "2" }, { value: "5 (0-1-2)", highlight: "success" }, { value: "6 (0-1-2-3)", highlight: "success" }],
            [{ value: "1" }, { value: "0" }, { value: "3" }, { value: "4 (1-2-3)", highlight: "success" }],
            [{ value: "4 (2-3-0)", highlight: "accent" }, { value: "6 (2-3-0-1)", highlight: "accent" }, { value: "0" }, { value: "1" }],
            [{ value: "3" }, { value: "5" }, { value: "4" }, { value: "0" }],
          ],
          footnote: "Highlighted cells were initially -1 and get resolved via 2-hop or 3-hop paths.",
        },
        components: [
          {
            label: "Edge List Extraction",
            desc: "Collects all `(u, v, matrix[u][v])` entries with `matrix[u][v] != -1` once upfront.",
          },
          {
            label: "Source-by-Source Row Writeback",
            desc: "Builds a temporary `res[n][n]` before copying back so earlier rows never mutate edges while later sources run.",
          },
        ],
        walkthroughSteps: [
          "Collect all directed edges `(u, v, w)` where `matrix[u][v] != -1`.",
          "For each source `s` in `0..n-1`, run `n - 1` Bellman-Ford passes into `dist`.",
          "Store `-1` for unreachable entries and copy `res` back into `matrix` in-place.",
        ],
      },
      algorithm: {
        steps: [
          "Extract all edges `(u, v, w)` where `matrix[u][v] != -1`.",
          "Allocate `res[n][n]` initialized to `-1`.",
          "For each source `s` from `0` to `n - 1`, run `n - 1` Bellman-Ford passes over the edge list starting from `dist[s] = 0`.",
          "Write `dist[j]` (or `-1` if `INF`) into `res[s][j]`, then copy `res` back into `matrix`.",
        ],
        pseudocode: `function shortestDistance(matrix):
    n = matrix.length
    edges = [(u, v, matrix[u][v]) for all u, v where matrix[u][v] != -1]
    res = matrix(n, n, -1)
    for s from 0 to n - 1:
        dist = array(n, INF_LARGE), dist[s] = 0
        repeat n - 1 times:
            for (u, v, w) in edges:
                if dist[u] != INF_LARGE and dist[u] + w < dist[v]:
                    dist[v] = dist[u] + w
        for j from 0 to n - 1:
            res[s][j] = -1 if dist[j] == INF_LARGE else dist[j]
    copy res into matrix`,
      },
      code: {
        cpp: `#include <array>
#include <vector>
using namespace std;

class Solution {
public:
    void shortestDistance(vector<vector<int>>& matrix) {
        int n = static_cast<int>(matrix.size());
        vector<array<int, 3>> edges;
        for (int u = 0; u < n; ++u) {
            for (int v = 0; v < n; ++v) {
                if (matrix[u][v] != -1 && u != v) {
                    edges.push_back({u, v, matrix[u][v]});
                }
            }
        }

        const long long INF = 1e15;
        vector<vector<int>> res(n, vector<int>(n, -1));
        for (int s = 0; s < n; ++s) {
            vector<long long> dist(n, INF);
            dist[s] = 0;
            for (int iter = 0; iter < n - 1; ++iter) {
                bool changed = false;
                for (const auto& e : edges) {
                    if (dist[e[0]] != INF && dist[e[0]] + e[2] < dist[e[1]]) {
                        dist[e[1]] = dist[e[0]] + e[2];
                        changed = true;
                    }
                }
                if (!changed) break;
            }
            for (int j = 0; j < n; ++j) {
                if (dist[j] != INF) res[s][j] = static_cast<int>(dist[j]);
            }
        }
        matrix = res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public void shortestDistance(int[][] matrix) {
        int n = matrix.length;
        List<int[]> edges = new ArrayList<>();
        for (int u = 0; u < n; u++) {
            for (int v = 0; v < n; v++) {
                if (matrix[u][v] != -1 && u != v) {
                    edges.add(new int[]{u, v, matrix[u][v]});
                }
            }
        }

        final long INF = (long) 1e15;
        int[][] res = new int[n][n];
        for (int[] row : res) Arrays.fill(row, -1);

        for (int s = 0; s < n; s++) {
            long[] dist = new long[n];
            Arrays.fill(dist, INF);
            dist[s] = 0;
            for (int iter = 0; iter < n - 1; iter++) {
                boolean changed = false;
                for (int[] e : edges) {
                    if (dist[e[0]] != INF && dist[e[0]] + e[2] < dist[e[1]]) {
                        dist[e[1]] = dist[e[0]] + e[2];
                        changed = true;
                    }
                }
                if (!changed) break;
            }
            for (int j = 0; j < n; j++) {
                if (dist[j] != INF) res[s][j] = (int) dist[j];
            }
        }

        for (int i = 0; i < n; i++) {
            System.arraycopy(res[i], 0, matrix[i], 0, n);
        }
    }
}`,
        lineByLineNotes: [
          "Results are staged in `res` before copying into `matrix` so updating row `0` does not corrupt edge weights read by later sources.",
          "Breaking early when `!changed` avoids redundant passes once distances from source `s` stabilize.",
        ],
        equivalenceNote:
          "Both C++ and Java compute all-pairs shortest distances via n Bellman-Ford runs and update `matrix` in place.",
      },
      complexity: {
        time: "O(n^2 * E) = O(n^4)",
        space: "O(n^2)",
        timeExplanation:
          "Running n-pass Bellman-Ford from each of n vertices over up to E = n^2 edges takes O(n^4) worst-case time.",
        spaceExplanation:
          "Extracted edge list and staging matrix `res` require O(n^2) space.",
      },
    },
    optimized: {
      label: "In-Place Floyd-Warshall Dynamic Programming",
      intuition: {
        thinking:
          "Instead of running `n` separate single-source searches, we can build shortest paths bottom-up by gradually expanding the set of allowed intermediate vertices `{0, ..., k}`.",
        coreIdea:
          "Convert `-1` entries to `INF` (`1e9`). Loop `k` from `0` to `n - 1` as the outermost loop, and for every pair `(i, j)`, relax `matrix[i][j] = min(matrix[i][j], matrix[i][k] + matrix[k][j])` whenever both legs are reachable. Finally convert any remaining `INF` back to `-1`.",
        whyItWorks:
          "By induction on `k`, after iteration `k`, `matrix[i][j]` holds the shortest path from `i` to `j` using only intermediate vertices in `{0..k}`. Allowing `k` as a midpoint either keeps the old best path or stitches `i -> ... -> k` and `k -> ... -> j`.",
        bruteForceBottleneck:
          "Running single-source Bellman-Ford from every vertex repeats overlapping intermediate subpaths in O(n^4) worst-case time.",
        eliminatedWork:
          "Shares all intermediate path computations across every `(i, j)` pair in a single `n^3` triple loop with zero extra memory.",
        techniqueUsed: "All-Pairs Shortest Path DP (Floyd-Warshall)",
        comparisonWithBruteForce:
          "Reduces dense-graph time from O(n^4) to O(n^3) and auxiliary space from O(n^2) to O(1).",
      },
      visual: {
        title: "Floyd-Warshall Pivot k = 1, 2 on Example 1",
        caption: "k=1 unlocks 0->1->2 (5); k=2 unlocks 0->2->3 (6) and 1->2->3 (4).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pivot k = 0",
              statusNote: "3->0->1 = 3+2 = 5 (already 5)",
              cells: [
                { label: "m[3][1]=5" },
                { label: "m[0][2]=-1" },
              ],
            },
            {
              stepTitle: "Pivot k = 1",
              statusNote: "0->1->2 = 2+3 = 5 updates m[0][2]",
              cells: [
                { label: "m[0][2]=5", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pivot k = 2, 3",
              statusNote: "k=2 fills m[0][3]=6, m[1][3]=4; k=3 fills m[2][0]=4, m[2][1]=6",
              cells: [
                { label: "m[0][3]=6", highlight: "success" },
                { label: "m[1][3]=4", highlight: "success" },
                { label: "m[2][0]=4", highlight: "accent" },
                { label: "m[2][1]=6", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Outermost Intermediate Pivot `k`",
            desc: "`k` MUST be the outermost loop so paths via `<= k` are finalized before `k` is used to bridge `i -> j`.",
          },
          {
            label: "In-Place Sentinel Conversion",
            desc: "Maps `-1 <-> 10^9` at start/end so `matrix` itself serves as the DP table.",
          },
        ],
        walkthroughSteps: [
          "Replace `-1` with `INF = 10^9` (leaving diagonal `matrix[i][i] = 0`).",
          "For `k = 0..n-1`, `i = 0..n-1`, `j = 0..n-1`: update `matrix[i][j]` via `k` if both legs != `INF`.",
          "Restore any remaining `INF` entries back to `-1`.",
        ],
      },
      algorithm: {
        steps: [
          "Convert every `matrix[i][j] == -1` to `INF = 10^9` (`matrix[i][i] = 0`).",
          "Loop intermediate vertex `k` from `0` to `n - 1`.",
          "For every `i` and `j` from `0` to `n - 1`, if `matrix[i][k] != INF` and `matrix[k][j] != INF`, set `matrix[i][j] = min(matrix[i][j], matrix[i][k] + matrix[k][j])`.",
          "Convert every remaining `INF` entry back to `-1`.",
        ],
        pseudocode: `function shortestDistance(matrix):
    n = matrix.length
    INF = 10^9
    for i from 0 to n - 1:
        for j from 0 to n - 1:
            if matrix[i][j] == -1: matrix[i][j] = INF
            if i == j: matrix[i][j] = 0
    for k from 0 to n - 1:
        for i from 0 to n - 1:
            for j from 0 to n - 1:
                if matrix[i][k] != INF and matrix[k][j] != INF:
                    matrix[i][j] = min(matrix[i][j], matrix[i][k] + matrix[k][j])
    for i from 0 to n - 1:
        for j from 0 to n - 1:
            if matrix[i][j] == INF: matrix[i][j] = -1`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    void shortestDistance(vector<vector<int>>& matrix) {
        int n = static_cast<int>(matrix.size());
        const int INF = 1000000000;

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < n; ++j) {
                if (matrix[i][j] == -1) matrix[i][j] = INF;
                if (i == j) matrix[i][j] = 0;
            }
        }

        for (int k = 0; k < n; ++k) {
            for (int i = 0; i < n; ++i) {
                if (matrix[i][k] == INF) continue;
                for (int j = 0; j < n; ++j) {
                    if (matrix[k][j] != INF) {
                        matrix[i][j] = min(matrix[i][j], matrix[i][k] + matrix[k][j]);
                    }
                }
            }
        }

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < n; ++j) {
                if (matrix[i][j] == INF) matrix[i][j] = -1;
            }
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void shortestDistance(int[][] matrix) {
        int n = matrix.length;
        final int INF = 1_000_000_000;

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (matrix[i][j] == -1) matrix[i][j] = INF;
                if (i == j) matrix[i][j] = 0;
            }
        }

        for (int k = 0; k < n; k++) {
            for (int i = 0; i < n; i++) {
                if (matrix[i][k] == INF) continue;
                for (int j = 0; j < n; j++) {
                    if (matrix[k][j] != INF) {
                        matrix[i][j] = Math.min(matrix[i][j], matrix[i][k] + matrix[k][j]);
                    }
                }
            }
        }

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (matrix[i][j] == INF) matrix[i][j] = -1;
            }
        }
    }
}`,
        lineByLineNotes: [
          "Skipping `matrix[i][k] == INF` before the innermost `j` loop gives a clean constant-factor speedup on sparse matrices.",
          "Because both legs are checked against `INF`, `matrix[i][k] + matrix[k][j]` never overflows 32-bit `int` (max sum <= `2 * 10^5`).",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical in-place O(n^3) Floyd-Warshall with O(1) auxiliary space.",
      },
      complexity: {
        time: "O(n^3)",
        space: "O(1)",
        timeExplanation:
          "Three nested loops of length n execute in Theta(n^3) time.",
        spaceExplanation:
          "Updates `matrix` completely in-place with no auxiliary matrices.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeated Bellman-Ford from each vertex",
          optimized: "In-place Floyd-Warshall DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(n^2 * E) = O(n^4)",
          optimized: "O(n^3)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(n^2)",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Handles sparse graphs with early stop",
          optimized: "Extremely concise 10-line triple loop, O(1) extra space",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(n^4) on dense graphs",
          optimized: "Always O(n^3) even on very sparse graphs",
        },
      ],
      preferableReason:
        "Floyd-Warshall solves all-pairs shortest paths in O(n^3) time with O(1) extra space directly on the adjacency matrix.",
      tradeoffNote:
        "If all weights are non-negative and the graph is sparse, running Dijkstra from each vertex (`O(n * (n + E) log n)`) beats O(n^3).",
    },
    takeaways: {
      keyConcept:
        "Looping over the intermediate pivot vertex `k` outermost decomposes all-pairs shortest paths into simple `O(n^3)` dynamic programming.",
      algorithmicPattern: "All-Pairs Shortest Path DP (Floyd-Warshall)",
      commonMistakes: [
        "Placing `k` as the innermost loop (`i, j, k`) instead of the outermost loop (`k, i, j`), which fails to chain multi-hop routes.",
        "Adding `INF + INF` without checking reachability, causing signed integer overflow or spurious updates.",
      ],
      edgeCases: [
        "Disjoint/one-way components must preserve `-1` after converting `INF` back.",
        "Self-loops or `n = 1` matrices (`[[0]]`) must keep `matrix[i][i] = 0` (unless negative cycles are checked).",
      ],
      interviewTips: [
        "Explain how checking `matrix[i][i] < 0` after the triple loop detects negative-weight cycles.",
        "Compare O(n^3) Floyd-Warshall against V-times Dijkstra (`O(V(V+E) log V)`) for sparse vs dense graphs.",
      ],
      relatedProblemIds: [
        "find-the-city-with-the-smallest-number-of-neighbors",
        "bellman-ford-algorithm",
        "dijkstra's-algorithm",
      ],
    },
  },
  {
    id: "find-the-city-with-the-smallest-number-of-neighbors",
    sequenceNumber: 372,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Find the city with the smallest number of neighbors",
    difficulty: "Pro",
    topicTags: ["Graphs", "Dynamic Programming"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/find-the-city-with-the-smallest-number-of-neighbors",
      leetcodeUrl:
        "https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/find-city-smallest-number-neighbors-threshold-distance",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given n cities numbered 0 to n - 1, m bidirectional weighted edges [from, to, weight], and an integer distanceThreshold, find the city that can reach the fewest other cities within a shortest path distance at most distanceThreshold. If multiple cities tie for the smallest reachable count, return the city with the greatest index.",
      inputFormat:
        "Integers n, m, and distanceThreshold, and a 2D array edges of [u, v, w] bidirectional edge triples.",
      outputFormat:
        "Return the index of the city with the fewest reachable neighbors within distanceThreshold (breaking ties by largest city number).",
      constraints: [
        "1 <= n <= 100",
        "1 <= m <= n * (n - 1) / 2",
        "0 <= from < to < n",
        "1 <= weight, distanceThreshold <= 10^4",
      ],
      examples: [
        {
          input:
            "n = 4, m = 4, edges = [[0,1,3],[1,2,1],[1,3,4],[2,3,1]], distanceThreshold = 4",
          output: "3",
          explanation:
            "Cities 0 and 3 each reach 2 neighbors within distance 4 (0->{1,2}, 3->{1,2}); tie-breaker picks largest index 3.",
        },
        {
          input:
            "n = 3, m = 2, edges = [[0,1,1],[0,2,3]], distanceThreshold = 2",
          output: "2",
          explanation:
            "City 0 reaches {1} (count 1), City 1 reaches {0} (count 1), City 2 reaches {} (count 0). Output is 2.",
        },
      ],
      starterSignatureNote:
        "C++: `int findCity(int n, int m, vector<vector<int>>& edges, int distanceThreshold)` | Java: `public int findCity(int n, int m, int edges[][], int distanceThreshold)`.",
    },
    bruteForce: {
      label: "Repeated Bellman-Ford From Every City",
      intuition: {
        thinking:
          "To count how many cities each city `s` can reach within `distanceThreshold`, we can compute single-source shortest distances independently from every `s = 0 .. n - 1`.",
        coreIdea:
          "For each city `s`, run `n - 1` Bellman-Ford passes over all `m` undirected edges (relaxing both directions `u -> v` and `v -> u`), count how many cities `j != s` satisfy `dist[j] <= distanceThreshold`, and track the city with minimum count (`<=` breaks ties in favor of larger `s`).",
        whyItWorks:
          "Bellman-Ford guarantees exact shortest distances from `s` in `n - 1` iterations, and iterating `s` from `0` to `n - 1` with `cnt <= bestCnt` naturally selects the greatest city index on ties.",
      },
      visual: {
        title: "Threshold Reachability Counts (Example 1, threshold = 4)",
        caption: "0 reaches {1,2} (2), 1 reaches {0,2,3} (3), 2 reaches {0,1,3} (3), 3 reaches {1,2} (2) -> max index 3.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 400,
          viewBoxHeight: 195,
          nodes: [
            { id: "0", x: 55, y: 95, label: "0", sub: "cnt=2", highlight: "warn" },
            { id: "1", x: 175, y: 45, label: "1", sub: "cnt=3" },
            { id: "2", x: 245, y: 145, label: "2", sub: "cnt=3" },
            { id: "3", x: 345, y: 95, label: "3", sub: "cnt=2 (tie win)", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1", weight: "3" },
            { from: "1", to: "2", weight: "1", highlight: true },
            { from: "2", to: "3", weight: "1", highlight: true },
            { from: "1", to: "3", weight: "4" },
          ],
        },
        components: [
          {
            label: "Bidirectional Edge Relaxation",
            desc: "Every edge `[u, v, w]` must relax both `u -> v` and `v -> u`.",
          },
          {
            label: "Tie-Breaking Comparator (`cnt <= bestCnt`)",
            desc: "Using `<=` while iterating `0 .. n - 1` automatically picks the largest city ID on ties.",
          },
        ],
        walkthroughSteps: [
          "Initialize `bestCnt = n + 1`, `bestCity = -1`.",
          "For `s = 0..n-1`, run Bellman-Ford (`n - 1` rounds) to get `dist[0..n-1]`.",
          "Count `j != s` with `dist[j] <= distanceThreshold`; update `bestCity = s` whenever `cnt <= bestCnt`.",
        ],
      },
      algorithm: {
        steps: [
          "Set `bestCnt = n + 1` and `bestCity = -1`.",
          "For each source city `s` from `0` to `n - 1`, initialize `dist[n]` to `INF` and `dist[s] = 0`.",
          "Run up to `n - 1` Bellman-Ford passes over `edges`, relaxing both `(u -> v)` and `(v -> u)`.",
          "Count `cnt` of cities `j != s` with `dist[j] <= distanceThreshold`; if `cnt <= bestCnt`, set `bestCnt = cnt` and `bestCity = s`.",
          "Return `bestCity`.",
        ],
        pseudocode: `function findCity(n, m, edges, distanceThreshold):
    bestCnt = n + 1, bestCity = -1
    for s from 0 to n - 1:
        dist = array(n, INF), dist[s] = 0
        repeat n - 1 times:
            for (u, v, w) in edges:
                dist[v] = min(dist[v], dist[u] + w)
                dist[u] = min(dist[u], dist[v] + w)
        cnt = count of j != s where dist[j] <= distanceThreshold
        if cnt <= bestCnt:
            bestCnt = cnt
            bestCity = s
    return bestCity`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findCity(int n, int m, vector<vector<int>>& edges,
                 int distanceThreshold) {
        (void)m;
        const int INF = 1000000000;
        int bestCnt = n + 1;
        int bestCity = -1;

        for (int s = 0; s < n; ++s) {
            vector<int> dist(n, INF);
            dist[s] = 0;
            for (int iter = 0; iter < n - 1; ++iter) {
                bool changed = false;
                for (const auto& e : edges) {
                    int u = e[0], v = e[1], w = e[2];
                    if (dist[u] != INF && dist[u] + w < dist[v]) {
                        dist[v] = dist[u] + w;
                        changed = true;
                    }
                    if (dist[v] != INF && dist[v] + w < dist[u]) {
                        dist[u] = dist[v] + w;
                        changed = true;
                    }
                }
                if (!changed) break;
            }
            int cnt = 0;
            for (int j = 0; j < n; ++j) {
                if (j != s && dist[j] <= distanceThreshold) ++cnt;
            }
            if (cnt <= bestCnt) {
                bestCnt = cnt;
                bestCity = s;
            }
        }
        return bestCity;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findCity(int n, int m, int[][] edges, int distanceThreshold) {
        final int INF = 1_000_000_000;
        int bestCnt = n + 1;
        int bestCity = -1;

        for (int s = 0; s < n; s++) {
            int[] dist = new int[n];
            Arrays.fill(dist, INF);
            dist[s] = 0;
            for (int iter = 0; iter < n - 1; iter++) {
                boolean changed = false;
                for (int[] e : edges) {
                    int u = e[0], v = e[1], w = e[2];
                    if (dist[u] != INF && dist[u] + w < dist[v]) {
                        dist[v] = dist[u] + w;
                        changed = true;
                    }
                    if (dist[v] != INF && dist[v] + w < dist[u]) {
                        dist[u] = dist[v] + w;
                        changed = true;
                    }
                }
                if (!changed) break;
            }
            int cnt = 0;
            for (int j = 0; j < n; j++) {
                if (j != s && dist[j] <= distanceThreshold) cnt++;
            }
            if (cnt <= bestCnt) {
                bestCnt = cnt;
                bestCity = s;
            }
        }
        return bestCity;
    }
}`,
        lineByLineNotes: [
          "Because `edges` are bidirectional, both `u -> v` and `v -> u` are checked in each relaxation loop.",
          "`INF = 10^9` safely prevents overflow since max path sum is `<= 100 * 10^4 = 10^6`.",
        ],
        equivalenceNote:
          "Both C++ and Java run n Bellman-Ford passes with identical tie-breaking logic.",
      },
      complexity: {
        time: "O(n^2 * m)",
        space: "O(n)",
        timeExplanation:
          "Runs n Bellman-Ford searches, each performing up to n - 1 scans over m edges.",
        spaceExplanation:
          "Uses only a single 1D `dist[n]` vector reused per city.",
      },
    },
    optimized: {
      label: "Floyd-Warshall All-Pairs Shortest Path",
      intuition: {
        thinking:
          "Since `n <= 100`, computing the entire `n x n` all-pairs shortest path matrix in one pass lets us count threshold neighbors for every city cleanly.",
        coreIdea:
          "Populate an `n x n` matrix `dist` with `INF` (`dist[i][i] = 0`) and bidirectional edge weights. Run Floyd-Warshall (`k, i, j`) to get all-pairs shortest distances, then scan each row `i` counting `j != i && dist[i][j] <= distanceThreshold`.",
        whyItWorks:
          "Floyd-Warshall finds exact shortest distances for every pair `(i, j)` in `O(n^3)` operations (`<= 10^6` for `n = 100`), avoiding `O(n^2 * m)` repeated edge scans on dense graphs.",
        bruteForceBottleneck:
          "Repeated Bellman-Ford takes up to O(n^4) operations when `m` approaches `n^2 / 2`.",
        eliminatedWork:
          "Shares all intermediate shortest-path subproblems across all cities in a single `O(n^3)` pass.",
        techniqueUsed: "Floyd-Warshall All-Pairs DP",
        comparisonWithBruteForce:
          "Improves dense-graph complexity from O(n^4) to O(n^3).",
      },
      visual: {
        title: "All-Pairs Distance Matrix (Example 1, Threshold = 4)",
        caption: "Rows 0 and 3 each have 2 off-diagonal entries <= 4; tie-breaker selects city 3.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["City 0", "City 1", "City 2", "City 3"],
          colHeaders: ["0", "1", "2", "3"],
          cells: [
            [{ value: "0" }, { value: "3", highlight: "warn" }, { value: "4", highlight: "warn" }, { value: "5" }],
            [{ value: "3" }, { value: "0" }, { value: "1" }, { value: "2" }],
            [{ value: "4" }, { value: "1" }, { value: "0" }, { value: "1" }],
            [{ value: "5" }, { value: "2", highlight: "success" }, { value: "1", highlight: "success" }, { value: "0" }],
          ],
          footnote: "Row 0 has 2 cells <= 4 (cities 1, 2); Row 3 also has 2 cells <= 4 (cities 1, 2) and wins tie-break.",
        },
        components: [
          {
            label: "Symmetric Matrix Initialization",
            desc: "Sets both `dist[u][v]` and `dist[v][u]` to `min(existing, w)`.",
          },
          {
            label: "Threshold Row Counter",
            desc: "Scans `j = 0..n-1` (`j != i`) and selects the greatest `i` achieving `minCount`.",
          },
        ],
        walkthroughSteps: [
          "Initialize `dist[n][n]` to `INF`, `dist[i][i] = 0`, and populate undirected edges.",
          "Run `k, i, j` Floyd-Warshall loop.",
          "Count `dist[i][j] <= distanceThreshold` per row `i` and return the winning city index.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `dist[n][n]` to `INF`, set `dist[i][i] = 0`, and fill `dist[u][v] = dist[v][u] = min(..., w)` for each edge.",
          "Run Floyd-Warshall triple loop (`k` outermost, then `i`, then `j`).",
          "Initialize `bestCnt = n + 1`, `bestCity = -1`.",
          "For `i = 0..n-1`, count `j != i` with `dist[i][j] <= distanceThreshold`; if `cnt <= bestCnt`, update `bestCnt = cnt` and `bestCity = i`.",
          "Return `bestCity`.",
        ],
        pseudocode: `function findCity(n, m, edges, distanceThreshold):
    dist = matrix(n, n, INF)
    for i from 0 to n - 1: dist[i][i] = 0
    for (u, v, w) in edges:
        dist[u][v] = min(dist[u][v], w)
        dist[v][u] = min(dist[v][u], w)
    for k from 0 to n - 1:
        for i from 0 to n - 1:
            for j from 0 to n - 1:
                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
    bestCnt = n + 1, bestCity = -1
    for i from 0 to n - 1:
        cnt = count of j != i where dist[i][j] <= distanceThreshold
        if cnt <= bestCnt:
            bestCnt = cnt; bestCity = i
    return bestCity`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findCity(int n, int m, vector<vector<int>>& edges,
                 int distanceThreshold) {
        (void)m;
        const int INF = 1000000000;
        vector<vector<int>> dist(n, vector<int>(n, INF));
        for (int i = 0; i < n; ++i) dist[i][i] = 0;
        for (const auto& e : edges) {
            dist[e[0]][e[1]] = min(dist[e[0]][e[1]], e[2]);
            dist[e[1]][e[0]] = min(dist[e[1]][e[0]], e[2]);
        }

        for (int k = 0; k < n; ++k) {
            for (int i = 0; i < n; ++i) {
                if (dist[i][k] == INF) continue;
                for (int j = 0; j < n; ++j) {
                    if (dist[k][j] != INF) {
                        dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
                    }
                }
            }
        }

        int bestCnt = n + 1;
        int bestCity = -1;
        for (int i = 0; i < n; ++i) {
            int cnt = 0;
            for (int j = 0; j < n; ++j) {
                if (i != j && dist[i][j] <= distanceThreshold) ++cnt;
            }
            if (cnt <= bestCnt) {
                bestCnt = cnt;
                bestCity = i;
            }
        }
        return bestCity;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findCity(int n, int m, int[][] edges, int distanceThreshold) {
        final int INF = 1_000_000_000;
        int[][] dist = new int[n][n];
        for (int i = 0; i < n; i++) {
            Arrays.fill(dist[i], INF);
            dist[i][i] = 0;
        }
        for (int[] e : edges) {
            dist[e[0]][e[1]] = Math.min(dist[e[0]][e[1]], e[2]);
            dist[e[1]][e[0]] = Math.min(dist[e[1]][e[0]], e[2]);
        }

        for (int k = 0; k < n; k++) {
            for (int i = 0; i < n; i++) {
                if (dist[i][k] == INF) continue;
                for (int j = 0; j < n; j++) {
                    if (dist[k][j] != INF) {
                        dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);
                    }
                }
            }
        }

        int bestCnt = n + 1;
        int bestCity = -1;
        for (int i = 0; i < n; i++) {
            int cnt = 0;
            for (int j = 0; j < n; j++) {
                if (i != j && dist[i][j] <= distanceThreshold) cnt++;
            }
            if (cnt <= bestCnt) {
                bestCnt = cnt;
                bestCity = i;
            }
        }
        return bestCity;
    }
}`,
        lineByLineNotes: [
          "Skipping `dist[i][k] == INF` avoids unnecessary inner-loop iterations on disconnected cities.",
          "`cnt <= bestCnt` ensures larger city numbers overwrite smaller ones when reachable neighbor counts tie.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical Floyd-Warshall DP followed by row-wise threshold counting.",
      },
      complexity: {
        time: "O(n^3)",
        space: "O(n^2)",
        timeExplanation:
          "Floyd-Warshall takes Theta(n^3) time, and counting reachable neighbors takes O(n^2).",
        spaceExplanation:
          "Stores the n x n shortest-distance matrix.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeated Bellman-Ford from each city",
          optimized: "Floyd-Warshall All-Pairs Shortest Path",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(n^2 * m)",
          optimized: "O(n^3)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(n)",
          optimized: "O(n^2)",
        },
        {
          parameter: "Advantages",
          bruteForce: "O(n) memory footprint",
          optimized: "O(n^3) handles dense graphs cleanly in ~10 lines",
        },
        {
          parameter: "Limitations",
          bruteForce: "Up to O(n^4) on dense graphs",
          optimized: "Uses O(n^2) memory",
        },
      ],
      preferableReason:
        "With `n <= 100`, Floyd-Warshall computes every pair's shortest distance cleanly in at most 10^6 operations.",
      tradeoffNote:
        "On very sparse graphs or small `distanceThreshold`, running Min-Heap Dijkstra from each city (stopping early when `d > distanceThreshold`) takes `O(n * (n + m) log n)` time and `O(n + m)` space.",
    },
    takeaways: {
      keyConcept:
        "Combining Floyd-Warshall all-pairs distances with a `<=` tie-breaking scan resolves threshold-neighbor queries cleanly.",
      algorithmicPattern: "All-Pairs Shortest Path + Threshold Aggregation",
      commonMistakes: [
        "Using `<` instead of `<=` when updating `bestCnt`, which breaks ties in favor of the smallest city index instead of the largest.",
        "Counting city `i` itself (`dist[i][i] = 0 <= threshold`), though skipping `i == j` avoids off-by-one confusion.",
      ],
      edgeCases: [
        "Isolated city with zero neighbors (`cnt = 0`) beats any city with reachable neighbors.",
        "Disconnected cities with `m = 0` return `n - 1` (all have count 0, greatest index wins).",
      ],
      interviewTips: [
        "Present Floyd-Warshall for `n <= 100` first, then mention threshold-pruned Dijkstra from each node as the sparse-graph alternative.",
        "Point out the `<=` vs `<` comparator for tie-breaking explicitly.",
      ],
      relatedProblemIds: [
        "floyd-warshall-algorithm",
        "dijkstra's-algorithm",
        "network-delay-time",
      ],
    },
  },
  {
    id: "network-delay-time",
    sequenceNumber: 373,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Network Delay Time",
    difficulty: "Core",
    topicTags: ["Graphs", "Heaps"],
    patternTags: ["Shortest Path", "Priority Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/network-delay-time",
      leetcodeUrl: "https://leetcode.com/problems/network-delay-time/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/network-delay-time",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You are given a directed weighted network of n nodes labeled 1 to n and an array times where times[i] = [u, v, w] denotes a directed signal delay of w from node u to node v. A signal starts at node k at time 0 and propagates simultaneously along outgoing edges. Return the minimum time for all n nodes to receive the signal, or -1 if any node is unreachable.",
      inputFormat:
        "A 2D array times of [u, v, w] triples, and integers n and k (1-indexed).",
      outputFormat:
        "Return the maximum shortest arrival time across nodes 1..n, or -1 if at least one node cannot be reached.",
      constraints: [
        "1 <= k <= n <= 100",
        "1 <= times.length <= 6000",
        "1 <= u, v <= n and u != v",
        "0 <= w <= 100",
      ],
      examples: [
        {
          input: "times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2",
          output: "2",
          explanation:
            "Node 2 receives at 0, nodes 1 and 3 at 1, and node 4 at 2. Maximum arrival time is 2.",
        },
        {
          input: "times = [[1,2,1]], n = 2, k = 1",
          output: "1",
          explanation: "Signal travels from 1 to 2 in 1 unit of time.",
        },
      ],
      starterSignatureNote:
        "C++: `int networkDelayTime(vector<vector<int>>& times, int n, int k)` | Java: `public int networkDelayTime(int[][] times, int n, int k)`.",
    },
    bruteForce: {
      label: "Bellman-Ford Edge Relaxation (n - 1 Passes)",
      intuition: {
        thinking:
          "All nodes receive the signal in parallel, so the time for every node to hear the signal is simply the maximum over all `1..n` of the shortest path from source `k`.",
        coreIdea:
          "Allocate a 1-indexed `dist[n + 1]` array initialized to `INF` (`dist[k] = 0`). Relax every directed edge `[u, v, w]` across `n - 1` passes, then return `max(dist[1..n])` or `-1` if any `dist[i] == INF`.",
        whyItWorks:
          "Since shortest simple paths in an `n`-node graph have at most `n - 1` edges, `n - 1` full relaxation passes guarantee exact shortest arrival times at all reachable nodes.",
      },
      visual: {
        title: "Signal Broadcast Graph (Example 1: n = 4, k = 2)",
        caption: "Arrivals: dist[2]=0, dist[1]=1, dist[3]=1, dist[4]=2 -> answer is max(dist) = 2.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 400,
          viewBoxHeight: 185,
          nodes: [
            { id: "2", x: 140, y: 95, label: "2 (k)", sub: "t=0", highlight: "accent" },
            { id: "1", x: 50, y: 95, label: "1", sub: "t=1", highlight: "success" },
            { id: "3", x: 245, y: 95, label: "3", sub: "t=1", highlight: "success" },
            { id: "4", x: 345, y: 95, label: "4", sub: "t=2 (max)", highlight: "warn" },
          ],
          edges: [
            { from: "2", to: "1", weight: "1", highlight: true },
            { from: "2", to: "3", weight: "1", highlight: true },
            { from: "3", to: "4", weight: "1", highlight: true },
          ],
        },
        components: [
          {
            label: "1-Indexed Distance Array (size n + 1)",
            desc: "Leaves index 0 unused so nodes `1..n` index directly without `-1` shifts.",
          },
          {
            label: "Broadcast Completion Time",
            desc: "Takes `max` over `dist[1..n]`, returning `-1` if any entry stays `INF`.",
          },
        ],
        walkthroughSteps: [
          "Set `dist[1..n] = INF`, `dist[k] = 0`.",
          "Repeat `n - 1` times: relax every `[u, v, w]` with early break if no change occurs.",
          "Scan `i = 1..n`: if `dist[i] == INF` return `-1`; else track `ans = max(ans, dist[i])`.",
        ],
      },
      algorithm: {
        steps: [
          "Create `dist[n + 1]` filled with `INF` and set `dist[k] = 0`.",
          "Loop `n - 1` times over `times`: if `dist[u] != INF && dist[u] + w < dist[v]`, set `dist[v] = dist[u] + w`.",
          "Scan `i = 1..n`: if any `dist[i] == INF`, return `-1`; otherwise return `max(dist[i])`.",
        ],
        pseudocode: `function networkDelayTime(times, n, k):
    dist = array(n + 1, INF), dist[k] = 0
    repeat n - 1 times:
        changed = false
        for (u, v, w) in times:
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = true
        if not changed: break
    ans = 0
    for i from 1 to n:
        if dist[i] == INF: return -1
        ans = max(ans, dist[i])
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        const int INF = INT_MAX;
        vector<int> dist(n + 1, INF);
        dist[k] = 0;

        for (int iter = 0; iter < n - 1; ++iter) {
            bool changed = false;
            for (const auto& t : times) {
                int u = t[0], v = t[1], w = t[2];
                if (dist[u] != INF && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    changed = true;
                }
            }
            if (!changed) break;
        }

        int ans = 0;
        for (int i = 1; i <= n; ++i) {
            if (dist[i] == INF) return -1;
            ans = max(ans, dist[i]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        final int INF = Integer.MAX_VALUE;
        int[] dist = new int[n + 1];
        Arrays.fill(dist, INF);
        dist[k] = 0;

        for (int iter = 0; iter < n - 1; iter++) {
            boolean changed = false;
            for (int[] t : times) {
                int u = t[0], v = t[1], w = t[2];
                if (dist[u] != INF && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    changed = true;
                }
            }
            if (!changed) break;
        }

        int ans = 0;
        for (int i = 1; i <= n; i++) {
            if (dist[i] == INF) return -1;
            ans = Math.max(ans, dist[i]);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Early-exit `if (!changed) break;` avoids wasting passes once the signal stabilizes.",
          "Notice `times` can have `w = 0`, which Bellman-Ford handles naturally.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical Bellman-Ford relaxation on 1-indexed nodes `1..n`.",
      },
      complexity: {
        time: "O(n * E)",
        space: "O(n)",
        timeExplanation:
          "Up to n - 1 iterations scanning all E = times.length edges takes O(n * E).",
        spaceExplanation:
          "Only the 1-indexed `dist` array of size n + 1 is allocated.",
      },
    },
    optimized: {
      label: "Min-Heap Dijkstra from Source k",
      intuition: {
        thinking:
          "Every edge delay `w` is non-negative (`w >= 0`), so Min-Heap Dijkstra can compute all shortest delays from `k` without scanning all `E` edges `n - 1` times.",
        coreIdea:
          "Build a 1-indexed directed adjacency list `adj[n + 1]`. Run Min-Heap Dijkstra starting from `(0, k)`, settling each reachable node once. Afterward, take the maximum of `dist[1..n]` (returning `-1` if any node remains `INF`).",
        whyItWorks:
          "With non-negative edge delays, Dijkstra pops nodes in non-decreasing arrival time order, guaranteeing every reachable node receives its minimum possible delay.",
        bruteForceBottleneck:
          "Bellman-Ford repeatedly scans every edge across up to `n - 1` iterations (`O(n * E)` = `6 * 10^5` worst case).",
        eliminatedWork:
          "Inspects each edge once when its source node is settled, achieving `O((n + E) log n)` runtime.",
        techniqueUsed: "Single-Source Dijkstra with Min-Heap",
        comparisonWithBruteForce:
          "Improves worst-case runtime from O(n * E) to O((n + E) log n).",
      },
      visual: {
        title: "Dijkstra Settlement Order on Example 1",
        caption: "Heap pops (0, 2) -> (1, 1) -> (1, 3) -> (2, 4); max settled delay = 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pop (0, node 2)",
              statusNote: "Relax 1 (t=1) and 3 (t=1)",
              cells: [
                { label: "2: t=0", highlight: "accent" },
                { label: "1: t=1", highlight: "success" },
                { label: "3: t=1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pop (1, 1) and (1, 3)",
              statusNote: "Node 3 relaxes 4 (t=2)",
              cells: [
                { label: "4: t=2", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Pop (2, node 4)",
              statusNote: "All 4 nodes reached -> max(dist[1..4]) = 2",
              cells: [
                { label: "Result = 2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Directed Adjacency List (adj[n + 1])",
            desc: "Only adds `u -> (v, w)` since signal propagation is strictly one-way.",
          },
          {
            label: "Max-Delay Aggregator",
            desc: "Iterates `1..n` after Dijkstra finishes to verify full coverage and find the slowest node.",
          },
        ],
        walkthroughSteps: [
          "Build 1-indexed directed adjacency list `adj[n + 1]`.",
          "Push `(0, k)` into min-heap with `dist[k] = 0` and run standard Dijkstra.",
          "Return `-1` if any `dist[1..n] == INF`, else return `max(dist[1..n])`.",
        ],
      },
      algorithm: {
        steps: [
          "Build 1-indexed directed weighted adjacency list `adj[n + 1]`.",
          "Initialize `dist[n + 1]` to `INF`, set `dist[k] = 0`, and push `(0, k)` into a min-heap.",
          "Pop `(d, u)`: skip if `d > dist[u]`, and relax outgoing neighbors `(v, w)` when `d + w < dist[v]`.",
          "After the heap empties, scan `1..n`: return `-1` if any `dist[i] == INF`, else return `max(dist[i])`.",
        ],
        pseudocode: `function networkDelayTime(times, n, k):
    adj = 1-indexed directed adj of size n + 1
    dist = array(n + 1, INF), dist[k] = 0
    pq = MinHeap([(0, k)])
    while pq not empty:
        (d, u) = pq.pop()
        if d > dist[u]: continue
        for (v, w) in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                pq.push((dist[v], v))
    ans = 0
    for i from 1 to n:
        if dist[i] == INF: return -1
        ans = max(ans, dist[i])
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <functional>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        const int INF = INT_MAX;
        vector<vector<pair<int, int>>> adj(n + 1);
        for (const auto& t : times) {
            adj[t[0]].push_back({t[1], t[2]});
        }

        vector<int> dist(n + 1, INF);
        dist[k] = 0;

        using P = pair<int, int>;
        priority_queue<P, vector<P>, greater<P>> pq;
        pq.push({0, k});

        while (!pq.empty()) {
            auto [d, u] = pq.top();
            pq.pop();
            if (d > dist[u]) continue;

            for (const auto& edge : adj[u]) {
                int v = edge.first;
                int w = edge.second;
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    pq.push({dist[v], v});
                }
            }
        }

        int ans = 0;
        for (int i = 1; i <= n; ++i) {
            if (dist[i] == INF) return -1;
            ans = max(ans, dist[i]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        final int INF = Integer.MAX_VALUE;
        List<List<int[]>> adj = new ArrayList<>(n + 1);
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int[] t : times) {
            adj.get(t[0]).add(new int[]{t[1], t[2]});
        }

        int[] dist = new int[n + 1];
        Arrays.fill(dist, INF);
        dist[k] = 0;

        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.offer(new int[]{0, k});

        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int d = cur[0], u = cur[1];
            if (d > dist[u]) continue;

            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    pq.offer(new int[]{dist[v], v});
                }
            }
        }

        int ans = 0;
        for (int i = 1; i <= n; i++) {
            if (dist[i] == INF) return -1;
            ans = Math.max(ans, dist[i]);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Wait until the entire Dijkstra run finishes before returning the maximum across `1..n`, or count settled distinct nodes.",
          "With `n <= 100` and `w <= 100`, maximum possible delay is `<= 10^4`, fitting comfortably in 32-bit `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java run Min-Heap Dijkstra on a 1-indexed directed graph and return `max(dist[1..n])` or `-1`.",
      },
      complexity: {
        time: "O((n + E) log n)",
        space: "O(n + E)",
        timeExplanation:
          "Min-heap Dijkstra processes each edge at most once in O((n + E) log n) time.",
        spaceExplanation:
          "Adjacency list stores E edges; `dist` and priority queue take O(n + E).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Bellman-Ford (n - 1 edge passes)",
          optimized: "Min-Heap Dijkstra from k",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(n * E)",
          optimized: "O((n + E) log n)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(n)",
          optimized: "O(n + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No adjacency list allocation",
          optimized: "Significantly faster on dense networks up to 6000 edges",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(n * E) slows down as edges grow",
          optimized: "Assumes non-negative edge delays (w >= 0)",
        },
      ],
      preferableReason:
        "All edge delays are non-negative, making Min-Heap Dijkstra optimal at O((n + E) log n).",
      tradeoffNote:
        "If `E` is nearly `n^2` (up to 6000 edges for `n = 100`), array-scan Dijkstra (`O(n^2 + E)`) avoids heap allocations altogether.",
    },
    takeaways: {
      keyConcept:
        "Simultaneous broadcast time equals the maximum single-source shortest path distance across all nodes.",
      algorithmicPattern: "Single-Source Shortest Path (Dijkstra)",
      commonMistakes: [
        "Treating `times` as undirected edges instead of strictly directed `u -> v` edges.",
        "Forgetting nodes are 1-indexed (`1..n`), causing index-0 errors or missing node `n`.",
      ],
      edgeCases: [
        "Single node `n = 1, k = 1` returns `0`.",
        "Directed edge `1 -> 2` with `k = 2` leaves node `1` unreachable and must return `-1`.",
      ],
      interviewTips: [
        "Point out that `w = 0` (instantaneous links) is valid in Dijkstra since `0 >= 0`.",
        "Note that tracking a `settledCount == n` lets you exit as soon as the last node settles.",
      ],
      relatedProblemIds: [
        "dijkstra's-algorithm",
        "bellman-ford-algorithm",
        "cheapest-flight-within-k-stops",
      ],
    },
  },
  {
    id: "swim-in-rising-water",
    sequenceNumber: 374,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--shortest-path-algorithms",
    topicTitle: "Shortest Path Algorithms",
    title: "Swim in Rising Water",
    difficulty: "Pro",
    topicTags: ["Graphs", "Arrays", "Heaps"],
    patternTags: ["Shortest Path"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/swim-in-rising-water",
      leetcodeUrl: "https://leetcode.com/problems/swim-in-rising-water/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an n x n matrix grid where grid[i][j] denotes the distinct elevation of cell (i, j), water depth at time t is t. You can move 4-directionally between adjacent cells instantaneously whenever both cells have elevations <= t. Starting at (0, 0), return the minimum time t required to reach (n - 1, n - 1).",
      inputFormat:
        "An n x n integer matrix grid containing unique elevations.",
      outputFormat:
        "Return an integer representing the earliest time t at which (n - 1, n - 1) is reachable from (0, 0).",
      constraints: [
        "n == grid.length == grid[i].length",
        "1 <= n <= 50",
        "0 <= grid[i][j] < n^2",
        "All values in grid are distinct",
      ],
      examples: [
        {
          input: "grid = [[0, 2], [1, 3]]",
          output: "3",
          explanation:
            "At t=2, {0, 1, 2} are flooded, but (1,1) has elevation 3. At t=3, all cells <= 3 are swimmable, so (1,1) is reachable.",
        },
        {
          input:
            "grid = [[0,1,2,3,4],[24,23,22,21,5],[12,13,14,15,16],[11,17,18,19,20],[10,9,8,7,6]]",
          output: "16",
          explanation:
            "Path 0->1->2->3->4->5->16->15->14->13->12->11->10->9->8->7->6 has max elevation 16.",
        },
      ],
      starterSignatureNote:
        "C++: `int swimInWater(vector<vector<int>>& grid)` | Java: `public int swimInWater(int[][] grid)`.",
    },
    bruteForce: {
      label: "Linear Water-Level Simulation with BFS Reachability",
      intuition: {
        thinking:
          "Because we can move instantaneously across any connected component of cells with elevation `<= t`, we only need to find the smallest integer `t` at which `(0, 0)` and `(n - 1, n - 1)` become connected.",
        coreIdea:
          "Start `t` at `max(grid[0][0], grid[n - 1][n - 1])` (since both endpoints must be submerged) and increment `t` one by one up to the maximum grid elevation. For each `t`, run a BFS from `(0, 0)` using only cells with `grid[r][c] <= t` and return the first `t` that reaches `(n - 1, n - 1)`.",
        whyItWorks:
          "Reachability is monotonic in `t`: testing every integer level from the minimum possible upward guarantees finding the exact earliest threshold `t`.",
      },
      visual: {
        title: "Flooding Simulation on 2x2 Grid (Example 1)",
        caption: "t=2 connects (0,0), (1,0), (0,1) but misses (1,1)=3; t=3 submerges (1,1) and connects the path.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "t = 0, 1",
              statusNote: "(0,0)=0 and (1,0)=1 flooded; (1,1)=3 dry",
              cells: [
                { label: "(0,0):0", highlight: "accent" },
                { label: "(1,0):1" },
                { label: "(1,1):3 blocked", highlight: "dim" },
              ],
            },
            {
              stepTitle: "t = 2",
              statusNote: "(0,1)=2 floods, (1,1)=3 still > 2",
              cells: [
                { label: "(0,1):2", highlight: "warn" },
                { label: "(1,1):3 blocked", highlight: "dim" },
              ],
            },
            {
              stepTitle: "t = 3 (Target Reached)",
              statusNote: "BFS reaches (1,1)=3 -> return 3",
              cells: [
                { label: "(1,1):3 flooded", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Lower Bound `max(start, end)`",
            desc: "Any valid `t` must submerge both `(0, 0)` and `(n - 1, n - 1)`.",
          },
          {
            label: "Threshold BFS Check",
            desc: "Verifies whether `(n - 1, n - 1)` is reachable using only cells `<= t`.",
          },
        ],
        walkthroughSteps: [
          "Handle `n == 1` by returning `grid[0][0]`.",
          "Iterate `t` from `max(grid[0][0], grid[n - 1][n - 1])` up to `maxGridVal`.",
          "Run BFS restricting moves to `grid[nr][nc] <= t`; return `t` on the first success.",
        ],
      },
      algorithm: {
        steps: [
          "Find `maxVal` across `grid`; set `low = max(grid[0][0], grid[n - 1][n - 1])`.",
          "If `n == 1`, return `grid[0][0]`.",
          "For `t` from `low` to `maxVal`, run BFS from `(0, 0)` visiting cells with `grid[r][c] <= t`.",
          "Return `t` immediately if BFS reaches `(n - 1, n - 1)`.",
        ],
        pseudocode: `function swimInWater(grid):
    n = grid.length
    if n == 1: return grid[0][0]
    low = max(grid[0][0], grid[n - 1][n - 1])
    high = max element in grid
    for t from low to high:
        if canReach(grid, t):
            return t
    return high`,
      },
      code: {
        cpp: `#include <algorithm>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    bool canReach(const vector<vector<int>>& grid, int t) {
        int n = static_cast<int>(grid.size());
        if (grid[0][0] > t) return false;
        vector<vector<bool>> vis(n, vector<bool>(n, false));
        queue<pair<int, int>> q;
        vis[0][0] = true;
        q.push({0, 0});
        static const int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();
            if (r == n - 1 && c == n - 1) return true;
            for (const auto& d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < n && nc >= 0 && nc < n &&
                    !vis[nr][nc] && grid[nr][nc] <= t) {
                    vis[nr][nc] = true;
                    q.push({nr, nc});
                }
            }
        }
        return false;
    }

public:
    int swimInWater(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        if (n == 1) return grid[0][0];
        int low = max(grid[0][0], grid[n - 1][n - 1]);
        int high = 0;
        for (const auto& row : grid) {
            for (int v : row) high = max(high, v);
        }
        for (int t = low; t <= high; ++t) {
            if (canReach(grid, t)) return t;
        }
        return high;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean canReach(int[][] grid, int t) {
        int n = grid.length;
        if (grid[0][0] > t) return false;
        boolean[][] vis = new boolean[n][n];
        Queue<int[]> q = new ArrayDeque<>();
        vis[0][0] = true;
        q.offer(new int[]{0, 0});
        int[][] dirs = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            if (r == n - 1 && c == n - 1) return true;
            for (int[] d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < n && nc >= 0 && nc < n &&
                    !vis[nr][nc] && grid[nr][nc] <= t) {
                    vis[nr][nc] = true;
                    q.offer(new int[]{nr, nc});
                }
            }
        }
        return false;
    }

    public int swimInWater(int[][] grid) {
        int n = grid.length;
        if (n == 1) return grid[0][0];
        int low = Math.max(grid[0][0], grid[n - 1][n - 1]);
        int high = 0;
        for (int[] row : grid) {
            for (int v : row) high = Math.max(high, v);
        }
        for (int t = low; t <= high; t++) {
            if (canReach(grid, t)) return t;
        }
        return high;
    }
}`,
        lineByLineNotes: [
          "Starting `t` at `max(grid[0][0], grid[n - 1][n - 1])` skips impossible water levels immediately.",
          "Scanning `high` from `grid` rather than hardcoding `n * n - 1` works even if test elevations are non-contiguous.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical linear threshold BFS simulation across `t = low .. high`.",
      },
      complexity: {
        time: "O(n^4)",
        space: "O(n^2)",
        timeExplanation:
          "Up to n^2 elevation levels are tested, each running an O(n^2) BFS over the grid.",
        spaceExplanation:
          "BFS uses O(n^2) space for `vis` and the queue.",
      },
    },
    optimized: {
      label: "Min-Heap Dijkstra Minimizing Maximum Path Elevation",
      intuition: {
        thinking:
          "Reaching `(n - 1, n - 1)` at minimum time `t` is equivalent to finding a path from `(0, 0)` to `(n - 1, n - 1)` whose maximum cell elevation is minimized.",
        coreIdea:
          "Push `(grid[0][0], 0, 0)` into a min-heap ordered by peak elevation along the path so far (`maxElev`). Repeatedly pop the cell with the smallest `maxElev`; once a cell is marked visited on push, the first time `(n - 1, n - 1)` is popped, return its `maxElev`.",
        whyItWorks:
          "Because elevations are non-negative and `max(t, grid[nr][nc])` is monotonically non-decreasing, Dijkstra always expands the globally lowest-elevation frontier first—meaning `(n - 1, n - 1)` is reached via its minimum bottleneck elevation.",
        bruteForceBottleneck:
          "Linearly testing every `t` repeats BFS up to `n^2` times (`O(n^4)`).",
        eliminatedWork:
          "Visits each grid cell at most once in a single heap-driven sweep (`O(n^2 log n)`).",
        techniqueUsed: "Minimax Dijkstra on Grid Elevations",
        comparisonWithBruteForce:
          "Improves runtime from O(n^4) down to O(n^2 log n).",
      },
      visual: {
        title: "Min-Heap Frontier Expansion on Example 1",
        caption: "Heap pops (0, 0,0) -> pushes (2, 0,1) & (1, 1,0) -> pops (1, 1,0) -> pushes (3, 1,1) -> pops (2, 0,1) -> pops (3, 1,1).",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r=0", "r=1"],
          colHeaders: ["c=0", "c=1"],
          cells: [
            [{ value: "0 (t=0)", highlight: "accent" }, { value: "2 (t=2)", highlight: "warn" }],
            [{ value: "1 (t=1)", highlight: "success" }, { value: "3 (t=3)", highlight: "success" }],
          ],
          footnote: "Every cell enters the min-heap at most once with peak elevation max(curMax, grid[nr][nc]).",
        },
        components: [
          {
            label: "Visited-on-Push Matrix",
            desc: "Because the min-heap expands lowest elevations first, the first push to `(nr, nc)` already has the smallest possible `max(t, grid[nr][nc])`!",
          },
          {
            label: "Target Pop Exit",
            desc: "Returns `t` immediately when `(r, c) == (n - 1, n - 1)`.",
          },
        ],
        walkthroughSteps: [
          "Mark `vis[0][0] = true` and push `(grid[0][0], 0, 0)` into min-heap.",
          "Pop `(t, r, c)`; if `(r, c) == (n - 1, n - 1)`, return `t`.",
          "For each unvisited 4-neighbor `(nr, nc)`, mark `vis[nr][nc] = true` and push `(max(t, grid[nr][nc]), nr, nc)`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `vis[n][n] = false`, mark `vis[0][0] = true`, and push `(grid[0][0], 0, 0)` into a min-heap.",
          "While heap is non-empty, pop `(t, r, c)`.",
          "If `r == n - 1 && c == n - 1`, return `t`.",
          "For each in-bounds unvisited 4-neighbor `(nr, nc)`, set `vis[nr][nc] = true` and push `(max(t, grid[nr][nc]), nr, nc)`.",
        ],
        pseudocode: `function swimInWater(grid):
    n = grid.length
    vis = matrix(n, n, false)
    vis[0][0] = true
    pq = MinHeap([(grid[0][0], 0, 0)])
    while pq not empty:
        (t, r, c) = pq.pop()
        if r == n - 1 and c == n - 1: return t
        for (nr, nc) in 4-neighbors(r, c):
            if not vis[nr][nc]:
                vis[nr][nc] = true
                pq.push((max(t, grid[nr][nc]), nr, nc))
    return -1`,
      },
      code: {
        cpp: `#include <algorithm>
#include <functional>
#include <queue>
#include <tuple>
#include <vector>
using namespace std;

class Solution {
public:
    int swimInWater(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        vector<vector<bool>> vis(n, vector<bool>(n, false));
        using State = tuple<int, int, int>;
        priority_queue<State, vector<State>, greater<State>> pq;

        vis[0][0] = true;
        pq.push({grid[0][0], 0, 0});

        static const int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        while (!pq.empty()) {
            auto [t, r, c] = pq.top();
            pq.pop();
            if (r == n - 1 && c == n - 1) return t;

            for (const auto& d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc]) {
                    vis[nr][nc] = true;
                    pq.push({max(t, grid[nr][nc]), nr, nc});
                }
            }
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int swimInWater(int[][] grid) {
        int n = grid.length;
        boolean[][] vis = new boolean[n][n];
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));

        vis[0][0] = true;
        pq.offer(new int[]{grid[0][0], 0, 0});

        int[][] dirs = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int t = cur[0], r = cur[1], c = cur[2];
            if (r == n - 1 && c == n - 1) return t;

            for (int[] d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc]) {
                    vis[nr][nc] = true;
                    pq.offer(new int[]{Math.max(t, grid[nr][nc]), nr, nc});
                }
            }
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Marking `vis[nr][nc] = true` on push works because the first neighbor to discover `(nr, nc)` comes from the smallest settled `t`, and `max(t, grid[nr][nc])` cannot be beaten later.",
          "The heap never holds more than `n^2` entries, keeping memory bounded.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical Minimax Dijkstra over cell elevations using `vis` on push.",
      },
      complexity: {
        time: "O(n^2 log n)",
        space: "O(n^2)",
        timeExplanation:
          "Each of the n^2 cells is pushed and popped from the min-heap once, costing O(log(n^2)) = O(log n) per cell.",
        spaceExplanation:
          "The visited matrix and min-heap each occupy O(n^2) space.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear threshold scan + BFS",
          optimized: "Min-Heap Dijkstra on peak elevation",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(n^4)",
          optimized: "O(n^2 log n)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(n^2)",
          optimized: "O(n^2)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No priority queue required",
          optimized: "Single pass O(n^2 log n); stops immediately at target",
        },
        {
          parameter: "Limitations",
          bruteForce: "Too slow as n approaches 50",
          optimized: "Requires heap ordering",
        },
      ],
      preferableReason:
        "Min-Heap Dijkstra directly expands the lowest reachable elevation frontier in a single O(n^2 log n) sweep.",
      tradeoffNote:
        "Binary Search on `[max(start, end), n^2 - 1]` + BFS achieves the exact same O(n^2 log n) asymptotic complexity, while Disjoint Set Union (sorting cells by elevation) also runs in `O(n^2 log n)`.",
    },
    takeaways: {
      keyConcept:
        "Minimizing the maximum cell elevation along a path is identical to Dijkstra with edge-weight-free `max(curT, grid[nr][nc])` transitions.",
      algorithmicPattern: "Minimax Dijkstra / Binary Search + BFS",
      commonMistakes: [
        "Initializing `t = 0` instead of `grid[0][0]` in Dijkstra, which misses the constraint that `(0, 0)` itself must be submerged.",
        "Forgetting to handle `n = 1` cleanly (returns `grid[0][0]`).",
      ],
      edgeCases: [
        "1 x 1 grid `[[7]]` must return `7` (not `0`).",
        "High starting elevation like `grid[0][0] = 10` forces waiting until `t >= 10` before any movement begins.",
      ],
      interviewTips: [
        "Explain why `vis[nr][nc] = true` on push is valid here (unlike general weighted Dijkstra), since the node's own elevation `grid[nr][nc]` is fixed and `t` is popped in non-decreasing order.",
        "Mention Binary Search + BFS and Kruskal/DSU by sorted cell elevation as clean alternatives.",
      ],
      relatedProblemIds: [
        "path-with-minimum-effort",
        "shortest-path-with-minimum-effort",
        "dijkstra's-algorithm",
      ],
    },
  },
];
