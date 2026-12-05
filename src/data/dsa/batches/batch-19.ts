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
#include <vector>
using namespace std;

class Solution {
private:
    void dfs(string curr, const string& beginWord,
             const unordered_map<string, int>& dist,
             vector<string>& path, vector<vector<string>>& ans) {
        if (curr == beginWord) {
            vector<string> seq(path.rbegin(), path.rend());
            ans.push_back(move(seq));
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
];
