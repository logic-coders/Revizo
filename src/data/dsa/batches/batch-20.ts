import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_20: DSACodingProblem[] = [
  {
    id: "disjoint-set-",
    sequenceNumber: 375,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--minimum-spanning-tree",
    topicTitle: "Minimum Spanning Tree",
    title: "Disjoint Set",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Disjoint Set Union", "Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/disjoint-set-",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/disjoint-set-union",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Implement a Disjoint Set (Union-Find) data structure for `n` elements labeled `0` through `n - 1` supporting connectivity queries via `find(u, v)` and set merging via both `unionByRank(u, v)` and `unionBySize(u, v)`.",
      inputFormat:
        "An integer `n` passed to the `DisjointSet(int n)` constructor, followed by a sequence of calls to `unionByRank(u, v)`, `unionBySize(u, v)`, and `find(u, v)` where `0 <= u, v < n`.",
      outputFormat:
        "For each `find(u, v)` query, return `true` if `u` and `v` currently belong to the same connected set and `false` otherwise.",
      constraints: [
        "1 <= n <= 10^4",
        "0 <= u, v < n",
        "At most 5 * 10^4 calls will be made to unionByRank, unionBySize, and find",
      ],
      examples: [
        {
          input:
            "DisjointSet(5), unionByRank(0, 1), unionBySize(2, 3), find(0, 1), find(0, 3)",
          output: "[true, false]",
          explanation:
            "After merging {0, 1} and {2, 3}, nodes 0 and 1 share a component (true) while 0 and 3 remain disconnected (false).",
        },
        {
          input:
            "DisjointSet(3), unionBySize(0, 1), unionBySize(1, 2), find(0, 2), find(0, 1)",
          output: "[true, true]",
          explanation:
            "Merging {0, 1} and then {1, 2} places 0, 1, and 2 in a single set, so both connectivity checks return true.",
        },
      ],
      starterSignatureNote:
        "C++: `class DisjointSet` with `DisjointSet(int n)`, `bool find(int u, int v)`, `void unionByRank(int u, int v)`, `void unionBySize(int u, int v)` | Java: `class DisjointSet` with matching `public` constructor and methods.",
    },
    bruteForce: {
      label: "Naive Parent-Pointer Quick-Union (No Compression or Balancing)",
      intuition: {
        thinking:
          "Each set can be represented as a rooted tree where every node stores a single `parent` pointer initialized to itself. To check if two elements are in the same set, walk up their parent chains until reaching their roots.",
        coreIdea:
          "Maintain only `parent[i] = i`. Both `unionByRank(u, v)` and `unionBySize(u, v)` find the roots of `u` and `v` and unconditionally attach one root under the other without checking height or size, and `findRoot` traverses without path compression.",
        whyItWorks:
          "Two elements belong to the same set if and only if walking upward along `parent` reaches the same root representative.",
      },
      visual: {
        title: "Unbalanced Quick-Union Chain on n = 5",
        caption: "Repeatedly attaching the smaller tree under the deeper or arbitrary root can form a linear chain.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 210,
          nodes: [
            { id: "n3", x: 110, y: 36, label: "3", sub: "root", highlight: "warn" },
            { id: "n2", x: 110, y: 102, label: "2", sub: "parent=3" },
            { id: "n1", x: 110, y: 168, label: "1", sub: "parent=2", highlight: "accent" },
            { id: "n0", x: 260, y: 36, label: "0", sub: "root", highlight: "success" },
            { id: "n4", x: 260, y: 102, label: "4", sub: "parent=0" },
          ],
          edges: [
            { from: "n3", to: "n2", highlight: true },
            { from: "n2", to: "n1", highlight: true },
            { from: "n0", to: "n4" },
          ],
        },
        components: [
          {
            label: "Parent Pointer Tree",
            desc: "Without balancing, `union(1, 2)` then `union(2, 3)` creates a chain `1 -> 2 -> 3` of height `O(N)`.",
          },
          {
            label: "Uncompressed Traversal",
            desc: "Every `find(1, 0)` re-walks `1 -> 2 -> 3` from scratch in linear time.",
          },
        ],
        walkthroughSteps: [
          "Initialize `parent[i] = i` for `i = 0..4`.",
          "Arbitrarily link `parent[1] = 2`, then `parent[2] = 3` without tracking rank or size.",
          "Calling `find(1, 4)` walks all ancestors of `1` up to `3` and all ancestors of `4` up to `0`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `parent[i] = i` for all `0 <= i < n`.",
          "Define `findRoot(x)` to iteratively follow `x = parent[x]` while `parent[x] != x`, then return `x`.",
          "In `find(u, v)`, return `findRoot(u) == findRoot(v)`.",
          "In `unionByRank(u, v)` and `unionBySize(u, v)`, locate `pu = findRoot(u)` and `pv = findRoot(v)`; if `pu != pv`, set `parent[pu] = pv`.",
        ],
        pseudocode: `class DisjointSet:
    constructor(n):
        parent = [0, 1, ..., n - 1]
    findRoot(x):
        while parent[x] != x:
            x = parent[x]
        return x
    find(u, v):
        return findRoot(u) == findRoot(v)
    unionByRank(u, v):
        pu = findRoot(u); pv = findRoot(v)
        if pu != pv: parent[pu] = pv
    unionBySize(u, v):
        unionByRank(u, v)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class DisjointSet {
private:
    vector<int> parent;

    int findRoot(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

public:
    DisjointSet(int n) : parent(n) {
        for (int i = 0; i < n; ++i) {
            parent[i] = i;
        }
    }

    bool find(int u, int v) {
        return findRoot(u) == findRoot(v);
    }

    void unionByRank(int u, int v) {
        int pu = findRoot(u);
        int pv = findRoot(v);
        if (pu != pv) {
            // Naive link without rank heuristic can form skewed chains
            parent[pu] = pv;
        }
    }

    void unionBySize(int u, int v) {
        int pu = findRoot(u);
        int pv = findRoot(v);
        if (pu != pv) {
            parent[pu] = pv;
        }
    }
};`,
        java: `import java.util.*;

class DisjointSet {
    private final int[] parent;

    public DisjointSet(int n) {
        parent = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
        }
    }

    private int findRoot(int x) {
        while (parent[x] != x) {
            x = parent[x];
        }
        return x;
    }

    public boolean find(int u, int v) {
        return findRoot(u) == findRoot(v);
    }

    public void unionByRank(int u, int v) {
        int pu = findRoot(u);
        int pv = findRoot(v);
        if (pu != pv) {
            // Naive link without rank balancing
            parent[pu] = pv;
        }
    }

    public void unionBySize(int u, int v) {
        int pu = findRoot(u);
        int pv = findRoot(v);
        if (pu != pv) {
            parent[pu] = pv;
        }
    }
}`,
        lineByLineNotes: [
          "Iterative `while (parent[x] != x)` avoids call-stack overflow if skewed chains reach depth `10^4`.",
          "Both union methods skip self-merges when `pu == pv` so cycles are never introduced in `parent`.",
        ],
        equivalenceNote:
          "Both C++ and Java maintain an unbalanced `parent` forest with identical root-walking traversal.",
      },
      complexity: {
        time: "O(N) per operation worst-case",
        space: "O(N)",
        timeExplanation:
          "Without rank/size balancing or path compression, `N - 1` adversarial unions can create a chain of length `N`, making subsequent `findRoot` calls `O(N)`.",
        spaceExplanation: "Stores a single `parent` array of length `N`.",
      },
    },
    optimized: {
      label: "Path Compression + Union by Rank & Union by Size",
      intuition: {
        thinking:
          "Two complementary optimizations keep DSU trees ultra-flat: always attach the shallower or smaller tree under the deeper or larger root, and flatten visited paths directly to the root on every lookup.",
        coreIdea:
          "Store `parent`, `rank`, and `size` arrays. In `findUPar(node)`, recursively compress `parent[node] = findUPar(parent[node])`. In `unionByRank`, attach the lower-rank root under the higher-rank root (incrementing rank only on ties). In `unionBySize`, attach the smaller-size root under the larger-size root and add sizes.",
        whyItWorks:
          "Balancing keeps tree height `O(log N)` even before path compression, and path compression flattens traversed chains so amortized time per operation drops to inverse Ackermann `O(alpha(N))`.",
        bruteForceBottleneck:
          "Arbitrary linking creates degenerate `O(N)` height chains that must be traversed repeatedly.",
        eliminatedWork:
          "Prevents deep trees via rank/size heuristics and eliminates repeated ancestor walks via path compression.",
        techniqueUsed: "Disjoint Set Union with Path Compression and Union by Rank / Size",
        comparisonWithBruteForce:
          "Reduces per-operation complexity from `O(N)` worst-case to `O(alpha(N))` amortized (~constant in practice for `N <= 10^4`).",
      },
      visual: {
        title: "Balanced DSU Forest on Example 1: unionByRank(0,1), unionBySize(2,3)",
        caption: "Path compression points visited nodes directly to their component root while rank/size keeps heights bounded.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 190,
          nodes: [
            { id: "r0", x: 95, y: 40, label: "0", sub: "rank=1, sz=2", highlight: "success" },
            { id: "r1", x: 95, y: 130, label: "1", sub: "parent=0", highlight: "accent" },
            { id: "r2", x: 225, y: 40, label: "2", sub: "rank=1, sz=2", highlight: "success" },
            { id: "r3", x: 225, y: 130, label: "3", sub: "parent=2", highlight: "accent" },
            { id: "r4", x: 330, y: 40, label: "4", sub: "rank=0, sz=1", highlight: "warn" },
          ],
          edges: [
            { from: "r0", to: "r1", highlight: true },
            { from: "r2", to: "r3", highlight: true },
          ],
        },
        components: [
          {
            label: "Parent & Rank/Size Arrays",
            desc: "Tracks root representatives alongside `rank` (height upper bound) and `size` (component cardinality).",
          },
          {
            label: "Path Compression",
            desc: "Every `findUPar(x)` rewires visited ancestors straight to the root, flattening future queries.",
          },
        ],
        walkthroughSteps: [
          "Initialize `parent[i] = i`, `rank[i] = 0`, `size[i] = 1` for `i = 0..4`.",
          "`unionByRank(0, 1)`: `rank[0] == rank[1] == 0`, so attach `1` under `0` and increment `rank[0] = 1` (also `size[0] += size[1]`).",
          "`unionBySize(2, 3)`: `size[2] == size[3] == 1`, so attach `3` under `2` and set `size[2] = 2`.",
          "`find(0, 1)` returns `true` (`0 == 0`); `find(0, 3)` returns `false` (`0 != 2`).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `parent[i] = i`, `rank[i] = 0`, and `size[i] = 1` for `0 <= i < n`.",
          "Implement `findUPar(node)`: if `parent[node] == node`, return `node`; otherwise set `parent[node] = findUPar(parent[node])` and return it.",
          "In `unionByRank(u, v)`, find `ulpU = findUPar(u)` and `ulpV = findUPar(v)`; if equal, return. Attach the smaller-rank root under the larger-rank root; on equal ranks, attach `ulpV` under `ulpU` and increment `rank[ulpU]` (keeping `size` synchronized as well).",
          "In `unionBySize(u, v)`, find `ulpU` and `ulpV`; if equal, return. Attach the smaller-size root under the larger-size root and add its size to the new root (updating `rank` if equal height).",
          "In `find(u, v)`, return `findUPar(u) == findUPar(v)`.",
        ],
        pseudocode: `class DisjointSet:
    constructor(n):
        parent = [0..n-1]; rank = [0]*n; size = [1]*n
    findUPar(node):
        if parent[node] == node: return node
        parent[node] = findUPar(parent[node])
        return parent[node]
    find(u, v):
        return findUPar(u) == findUPar(v)
    unionByRank(u, v):
        pu = findUPar(u); pv = findUPar(v)
        if pu == pv: return
        if rank[pu] < rank[pv]: parent[pu] = pv; size[pv] += size[pu]
        else if rank[pv] < rank[pu]: parent[pv] = pu; size[pu] += size[pv]
        else: parent[pv] = pu; rank[pu] += 1; size[pu] += size[pv]
    unionBySize(u, v):
        pu = findUPar(u); pv = findUPar(v)
        if pu == pv: return
        if size[pu] < size[pv]: parent[pu] = pv; size[pv] += size[pu]
        else: parent[pv] = pu; size[pu] += size[pv]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class DisjointSet {
private:
    vector<int> parent;
    vector<int> rank;
    vector<int> size;

    int findUPar(int node) {
        if (parent[node] == node) return node;
        return parent[node] = findUPar(parent[node]);
    }

public:
    DisjointSet(int n) : parent(n), rank(n, 0), size(n, 1) {
        for (int i = 0; i < n; ++i) {
            parent[i] = i;
        }
    }

    bool find(int u, int v) {
        return findUPar(u) == findUPar(v);
    }

    void unionByRank(int u, int v) {
        int pu = findUPar(u);
        int pv = findUPar(v);
        if (pu == pv) return;

        if (rank[pu] < rank[pv]) {
            parent[pu] = pv;
            size[pv] += size[pu];
        } else if (rank[pv] < rank[pu]) {
            parent[pv] = pu;
            size[pu] += size[pv];
        } else {
            parent[pv] = pu;
            ++rank[pu];
            size[pu] += size[pv];
        }
    }

    void unionBySize(int u, int v) {
        int pu = findUPar(u);
        int pv = findUPar(v);
        if (pu == pv) return;

        if (size[pu] < size[pv]) {
            parent[pu] = pv;
            size[pv] += size[pu];
        } else {
            parent[pv] = pu;
            size[pu] += size[pv];
            if (rank[pu] == rank[pv]) {
                ++rank[pu];
            }
        }
    }
};`,
        java: `import java.util.*;

class DisjointSet {
    private final int[] parent;
    private final int[] rank;
    private final int[] size;

    public DisjointSet(int n) {
        parent = new int[n];
        rank = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    private int findUPar(int node) {
        if (parent[node] == node) return node;
        return parent[node] = findUPar(parent[node]);
    }

    public boolean find(int u, int v) {
        return findUPar(u) == findUPar(v);
    }

    public void unionByRank(int u, int v) {
        int pu = findUPar(u);
        int pv = findUPar(v);
        if (pu == pv) return;

        if (rank[pu] < rank[pv]) {
            parent[pu] = pv;
            size[pv] += size[pu];
        } else if (rank[pv] < rank[pu]) {
            parent[pv] = pu;
            size[pu] += size[pv];
        } else {
            parent[pv] = pu;
            rank[pu]++;
            size[pu] += size[pv];
        }
    }

    public void unionBySize(int u, int v) {
        int pu = findUPar(u);
        int pv = findUPar(v);
        if (pu == pv) return;

        if (size[pu] < size[pv]) {
            parent[pu] = pv;
            size[pv] += size[pu];
        } else {
            parent[pv] = pu;
            size[pu] += size[pv];
            if (rank[pu] == rank[pv]) {
                rank[pu]++;
            }
        }
    }
}`,
        lineByLineNotes: [
          "Updating `size` inside `unionByRank` too ensures mixed sequences of `unionByRank` and `unionBySize` calls remain consistent.",
          "With balanced heights bounded by `O(log N)`, recursive `findUPar` uses negligible stack depth (`<= 14` frames for `n <= 10^4`).",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical path compression and rank/size heuristics, keeping mixed union calls consistent.",
      },
      complexity: {
        time: "O(alpha(N)) amortized per operation",
        space: "O(N)",
        timeExplanation:
          "Combining path compression with union by rank or size yields `O(alpha(N))` amortized time per operation, where `alpha` is the inverse Ackermann function (`<= 4` for any practical `N`).",
        spaceExplanation:
          "Maintains `parent`, `rank`, and `size` arrays of size `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unbalanced Quick-Union without Path Compression",
          optimized: "Path Compression + Union by Rank / Size",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) worst-case per operation",
          optimized: "O(alpha(N)) amortized per operation",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal state: requires only a single `parent` array.",
          optimized: "Near-constant time per query/merge even for 5 * 10^4+ operations.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades to `O(Q * N)` (~5 * 10^8 steps) on skewed union chains.",
          optimized: "Stores two extra integer arrays (`rank` and `size`) alongside `parent`.",
        },
      ],
      preferableReason:
        "Path compression paired with union by rank or size guarantees near-`O(1)` amortized performance across `5 * 10^4` operations.",
      tradeoffNote:
        "In most problems, you choose either union by size (convenient when component sizes are queried) or union by rank; maintaining both is only needed when the API exposes both methods.",
    },
    takeaways: {
      keyConcept:
        "Union-Find represents dynamic equivalence classes as flat trees using path compression and balanced linking.",
      algorithmicPattern: "Disjoint Set Union (Union-Find)",
      commonMistakes: [
        "Updating `size` or `rank` before checking `if (pu == pv) return;`, which corrupts component sizes when merging elements already in the same set.",
        "Calling `findRoot(u) == findRoot(v)` on raw `parent[u] == parent[v]` instead of finding ultimate roots after path compression.",
      ],
      edgeCases: [
        "Calling `unionByRank(u, u)` or merging two elements already in the same component must be a no-op.",
        "Mixing `unionByRank` and `unionBySize` on the same `DisjointSet` instance requires keeping `size` accurate during rank-based merges.",
      ],
      interviewTips: [
        "State both optimizations clearly: union by rank/size limits tree height to `O(log N)`, and path compression drops amortized cost to `O(alpha(N))`.",
        "Prefer `unionBySize` when problems ask for component sizes (such as Making a Large Island).",
      ],
      relatedProblemIds: [
        "find-the-mst-weight",
        "number-of-operations-to-make-network-connected",
        "accounts-merge",
      ],
    },
  },
  {
    id: "find-the-mst-weight",
    sequenceNumber: 376,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--minimum-spanning-tree",
    topicTitle: "Minimum Spanning Tree",
    title: "Find the MST weight",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Disjoint Set Union", "Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/find-the-mst-weight",
      leetcodeUrl: "https://leetcode.com/problems/connecting-cities-with-minimum-cost/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/find-the-mst-weight",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a connected, undirected, weighted graph with `V` vertices (`0` to `V - 1`) represented by an adjacency list `adj`, where `adj[u]` holds `[v, w]` pairs, compute the sum of edge weights in a Minimum Spanning Tree (MST).",
      inputFormat:
        "An integer `V` and an adjacency list `adj` of size `V`, where each element `adj[u]` contains `[v, w]` pairs denoting an undirected edge `(u, v)` with weight `w`.",
      outputFormat:
        "Return a single integer equal to the total weight of the Minimum Spanning Tree.",
      constraints: [
        "2 <= V <= 10^3",
        "V - 1 <= E <= 10^4",
        "1 <= w <= 10^5",
      ],
      examples: [
        {
          input:
            "V = 4, adj = [[[1, 1], [3, 4]], [[0, 1], [2, 2]], [[1, 2], [3, 3]], [[0, 4], [2, 3]]]",
          output: "6",
          explanation:
            "Choosing edges (0,1) w=1, (1,2) w=2, and (2,3) w=3 connects all 4 vertices with minimum cost 1 + 2 + 3 = 6.",
        },
        {
          input:
            "V = 3, adj = [[[1, 5], [2, 15]], [[0, 5], [2, 10]], [[0, 15], [1, 10]]]",
          output: "15",
          explanation:
            "Choosing edges (0,1) w=5 and (1,2) w=10 spans all 3 vertices for total cost 15.",
        },
      ],
      starterSignatureNote:
        "C++: `int spanningTree(int V, vector<vector<int>> adj[])` | Java: `public int spanningTree(int V, List<List<List<Integer>>> adj)`.",
    },
    bruteForce: {
      label: "Kruskal's Greedy with Naive DFS Cycle Detection",
      intuition: {
        thinking:
          "Kruskal's greedy principle picks edges in ascending order of weight, skipping any edge whose endpoints are already connected. Without a Disjoint Set, we can test connectivity directly by traversing the partially built MST.",
        coreIdea:
          "Extract all edges `(w, u, v)` from `adj`, sort them by weight `w`, and grow an `mstAdj` list. Before adding `(u, v)`, run a DFS from `u` in `mstAdj` to check whether `v` is already reachable; if not, add the edge and accumulate `w`.",
        whyItWorks:
          "By the MST cut property, the lightest edge crossing any cut that does not form a cycle is safe to include in an MST.",
      },
      visual: {
        title: "Cycle Check Before Adding Edge (0, 3, w=4) on Example 1",
        caption: "After adding (0,1)=1, (1,2)=2, and (2,3)=3, DFS from 0 reaches 3 so (0,3)=4 is rejected.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 360,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 70, y: 50, label: "0", highlight: "success" },
            { id: "1", x: 240, y: 50, label: "1", highlight: "success" },
            { id: "2", x: 240, y: 150, label: "2", highlight: "success" },
            { id: "3", x: 70, y: 150, label: "3", highlight: "warn" },
          ],
          edges: [
            { from: "0", to: "1", weight: "1", highlight: true },
            { from: "1", to: "2", weight: "2", highlight: true },
            { from: "2", to: "3", weight: "3", highlight: true },
            { from: "0", to: "3", weight: "4", dashed: true },
          ],
        },
        components: [
          {
            label: "Sorted Edge List",
            desc: "Processes edges in weight order: (0,1,1), (1,2,2), (2,3,3), (0,3,4).",
          },
          {
            label: "DFS Reachability Test",
            desc: "Walks `mstAdj` from `u` to `v` before accepting each candidate edge.",
          },
        ],
        walkthroughSteps: [
          "Collect unique edges with `u < v` and sort by weight: `(0,1,1), (1,2,2), (2,3,3), (0,3,4)`.",
          "Accept `(0,1)`, `(1,2)`, `(2,3)` because DFS shows endpoints are disconnected; MST weight = `1 + 2 + 3 = 6`.",
          "Test `(0,3)`: DFS visits `0 -> 1 -> 2 -> 3`, confirming a cycle, so skip `(0,3)` and return `6`.",
        ],
      },
      algorithm: {
        steps: [
          "Flatten `adj` into a list of unique undirected edges `(w, u, v)` for `u < v`.",
          "Sort the edge list in non-decreasing order of `w`.",
          "Maintain `mstAdj` of size `V`, `totalWeight = 0`, and `edgesAdded = 0`.",
          "For each `(w, u, v)`, run DFS on `mstAdj` from `u` to check if `v` is reachable. If not reachable, add `(u, v)` to `mstAdj`, add `w` to `totalWeight`, increment `edgesAdded`, and stop early once `edgesAdded == V - 1`.",
        ],
        pseudocode: `function spanningTree(V, adj):
    edges = [(w, u, v) for u in 0..V-1 for [v, w] in adj[u] if u < v]
    sort(edges by w)
    mstAdj = empty adjacency list of size V
    total = 0; added = 0
    for (w, u, v) in edges:
        if not canReachDFS(mstAdj, u, v):
            addEdge(mstAdj, u, v)
            total += w; added += 1
            if added == V - 1: break
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <tuple>
#include <vector>
using namespace std;

class Solution {
private:
    bool canReach(int u, int target, const vector<vector<int>>& mstAdj, vector<bool>& vis) {
        if (u == target) return true;
        vis[u] = true;
        for (int nxt : mstAdj[u]) {
            if (!vis[nxt] && canReach(nxt, target, mstAdj, vis)) {
                return true;
            }
        }
        return false;
    }

public:
    int spanningTree(int V, vector<vector<int>> adj[]) {
        vector<tuple<int, int, int>> edges;
        for (int u = 0; u < V; ++u) {
            for (const auto& e : adj[u]) {
                int v = e[0];
                int w = e[1];
                if (u < v) {
                    edges.emplace_back(w, u, v);
                }
            }
        }
        sort(edges.begin(), edges.end());

        vector<vector<int>> mstAdj(V);
        int totalWeight = 0;
        int added = 0;
        for (const auto& [w, u, v] : edges) {
            vector<bool> vis(V, false);
            if (!canReach(u, v, mstAdj, vis)) {
                mstAdj[u].push_back(v);
                mstAdj[v].push_back(u);
                totalWeight += w;
                if (++added == V - 1) break;
            }
        }
        return totalWeight;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean canReach(int u, int target, List<List<Integer>> mstAdj, boolean[] vis) {
        if (u == target) return true;
        vis[u] = true;
        for (int nxt : mstAdj.get(u)) {
            if (!vis[nxt] && canReach(nxt, target, mstAdj, vis)) {
                return true;
            }
        }
        return false;
    }

    public int spanningTree(int V, List<List<List<Integer>>> adj) {
        List<int[]> edges = new ArrayList<>();
        for (int u = 0; u < V; u++) {
            for (List<Integer> e : adj.get(u)) {
                int v = e.get(0);
                int w = e.get(1);
                if (u < v) {
                    edges.add(new int[]{w, u, v});
                }
            }
        }
        edges.sort(Comparator.comparingInt(a -> a[0]));

        List<List<Integer>> mstAdj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) mstAdj.add(new ArrayList<>());

        int totalWeight = 0;
        int added = 0;
        for (int[] e : edges) {
            int w = e[0], u = e[1], v = e[2];
            boolean[] vis = new boolean[V];
            if (!canReach(u, v, mstAdj, vis)) {
                mstAdj.get(u).add(v);
                mstAdj.get(v).add(u);
                totalWeight += w;
                if (++added == V - 1) break;
            }
        }
        return totalWeight;
    }
}`,
        lineByLineNotes: [
          "Filtering `u < v` avoids processing both `(u, v)` and `(v, u)` copies from the undirected adjacency list.",
          "Breaking once `added == V - 1` avoids unnecessary DFS checks over remaining heavy edges.",
        ],
        equivalenceNote:
          "Both C++ and Java extract `u < v` edges, sort ascending by weight, and run recursive DFS on `mstAdj` to reject cycle-forming edges.",
      },
      complexity: {
        time: "O(E log E + E * V)",
        space: "O(V + E)",
        timeExplanation:
          "Sorting `E` edges takes `O(E log E)`, and each of the `E` candidate checks traverses up to `V - 1` MST edges in `O(V)` time.",
        spaceExplanation:
          "Stores `E` sorted edges and the partial MST adjacency list of size `O(V)`.",
      },
    },
    optimized: {
      label: "Kruskal's Algorithm with Disjoint Set Union",
      intuition: {
        thinking:
          "Replacing the per-edge DFS connectivity query with a Disjoint Set Union (Union-Find) reduces each cycle test from `O(V)` graph traversal to `O(alpha(V))` amortized time.",
        coreIdea:
          "Extract and sort all edges `(w, u, v)` by weight, then scan them once using a DSU with path compression and union by rank/size. Whenever `findUPar(u) != findUPar(v)`, union them and add `w` to the MST sum.",
        whyItWorks:
          "DSU tracks connected components dynamically as MST edges are added, so `findUPar(u) == findUPar(v)` is true if and only if adding `(u, v)` would create a cycle.",
        bruteForceBottleneck:
          "Running a fresh `O(V)` DFS on `mstAdj` for every edge costs `O(E * V)` overall.",
        eliminatedWork:
          "Replaces repeated `O(V)` tree traversals with `O(alpha(V))` amortized DSU lookups and merges.",
        techniqueUsed: "Kruskal's Greedy MST + Disjoint Set Union",
        comparisonWithBruteForce:
          "Eliminates the `O(E * V)` cycle-detection bottleneck, bringing total runtime down to `O(E log E)`.",
      },
      visual: {
        title: "Kruskal's + DSU Component Merges on Example 1",
        caption: "DSU merges {0,1}, {0,1,2}, and {0,1,2,3} in O(alpha(V)) per edge; (0,3,4) shares root 0 and is skipped.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init DSU (V=4)",
              statusNote: "mstWeight = 0",
              cells: [
                { label: "0:{0}", highlight: "dim" },
                { label: "1:{1}", highlight: "dim" },
                { label: "2:{2}", highlight: "dim" },
                { label: "3:{3}", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pick (0,1, w=1)",
              statusNote: "mstWeight = 1",
              cells: [
                { label: "0,1 -> root 0", highlight: "success" },
                { label: "2:{2}", highlight: "dim" },
                { label: "3:{3}", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pick (1,2, w=2)",
              statusNote: "mstWeight = 3",
              cells: [
                { label: "0,1,2 -> root 0", highlight: "success" },
                { label: "3:{3}", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pick (2,3, w=3), Skip (0,3, w=4)",
              statusNote: "mstWeight = 6 (done)",
              cells: [
                { label: "0,1,2,3 -> root 0", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Sorted Edge Array",
            desc: "Orders all `E` undirected edges ascending by weight `w`.",
          },
          {
            label: "DSU Forest",
            desc: "Tests `findUPar(u) != findUPar(v)` in near-`O(1)` time before merging components.",
          },
        ],
        walkthroughSteps: [
          "Collect unique edges `(w, u, v)` where `u < v` and sort by `w`.",
          "Process `(0,1,1)` -> roots differ -> union and add `1`.",
          "Process `(1,2,2)` and `(2,3,3)` -> union and add `2 + 3`, reaching `V - 1 = 3` edges and total weight `6`.",
        ],
      },
      algorithm: {
        steps: [
          "Collect all edges `(w, u, v)` from `adj` with `u < v` and sort them ascending by `w`.",
          "Initialize a Disjoint Set Union structure of size `V` with path compression and union by size.",
          "Iterate through sorted edges: if `dsu.findUPar(u) != dsu.findUPar(v)`, call `dsu.unite(u, v)`, add `w` to `mstWeight`, and increment `edgesUsed`.",
          "Stop early once `edgesUsed == V - 1` and return `mstWeight`.",
        ],
        pseudocode: `function spanningTree(V, adj):
    edges = [(w, u, v) for u in 0..V-1 for [v, w] in adj[u] if u < v]
    sort(edges by w)
    dsu = DSU(V)
    mstWeight = 0; used = 0
    for (w, u, v) in edges:
        if dsu.findUPar(u) != dsu.findUPar(v):
            dsu.unite(u, v)
            mstWeight += w
            used += 1
            if used == V - 1: break
    return mstWeight`,
      },
      code: {
        cpp: `#include <algorithm>
#include <tuple>
#include <vector>
using namespace std;

class Solution {
private:
    struct DSU {
        vector<int> parent, sz;
        DSU(int n) : parent(n), sz(n, 1) {
            for (int i = 0; i < n; ++i) parent[i] = i;
        }
        int find(int x) {
            return parent[x] == x ? x : parent[x] = find(parent[x]);
        }
        bool unite(int u, int v) {
            int pu = find(u), pv = find(v);
            if (pu == pv) return false;
            if (sz[pu] < sz[pv]) swap(pu, pv);
            parent[pv] = pu;
            sz[pu] += sz[pv];
            return true;
        }
    };

public:
    int spanningTree(int V, vector<vector<int>> adj[]) {
        vector<tuple<int, int, int>> edges;
        for (int u = 0; u < V; ++u) {
            for (const auto& e : adj[u]) {
                int v = e[0];
                int w = e[1];
                if (u < v) {
                    edges.emplace_back(w, u, v);
                }
            }
        }
        sort(edges.begin(), edges.end());

        DSU dsu(V);
        int mstWeight = 0;
        int edgesUsed = 0;
        for (const auto& [w, u, v] : edges) {
            if (dsu.unite(u, v)) {
                mstWeight += w;
                if (++edgesUsed == V - 1) break;
            }
        }
        return mstWeight;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class DSU {
        final int[] parent;
        final int[] size;

        DSU(int n) {
            parent = new int[n];
            size = new int[n];
            for (int i = 0; i < n; i++) {
                parent[i] = i;
                size[i] = 1;
            }
        }

        int find(int x) {
            if (parent[x] == x) return x;
            return parent[x] = find(parent[x]);
        }

        boolean unite(int u, int v) {
            int pu = find(u);
            int pv = find(v);
            if (pu == pv) return false;
            if (size[pu] < size[pv]) {
                int tmp = pu;
                pu = pv;
                pv = tmp;
            }
            parent[pv] = pu;
            size[pu] += size[pv];
            return true;
        }
    }

    public int spanningTree(int V, List<List<List<Integer>>> adj) {
        List<int[]> edges = new ArrayList<>();
        for (int u = 0; u < V; u++) {
            for (List<Integer> e : adj.get(u)) {
                int v = e.get(0);
                int w = e.get(1);
                if (u < v) {
                    edges.add(new int[]{w, u, v});
                }
            }
        }
        edges.sort(Comparator.comparingInt(a -> a[0]));

        DSU dsu = new DSU(V);
        int mstWeight = 0;
        int edgesUsed = 0;
        for (int[] e : edges) {
            if (dsu.unite(e[1], e[2])) {
                mstWeight += e[0];
                if (++edgesUsed == V - 1) break;
            }
        }
        return mstWeight;
    }
}`,
        lineByLineNotes: [
          "`dsu.unite(u, v)` combines root comparison and union-by-size into a single boolean check.",
          "Once `edgesUsed == V - 1`, a complete spanning tree has been formed and the loop terminates early.",
        ],
        equivalenceNote:
          "Both C++ and Java sort deduplicated `u < v` edges and drive Kruskal's greedy loop using an identical DSU helper.",
      },
      complexity: {
        time: "O(E log E)",
        space: "O(V + E)",
        timeExplanation:
          "Sorting `E` edges takes `O(E log E)`, and performing up to `E` DSU `unite` checks takes `O(E * alpha(V))`, dominated by the sort.",
        spaceExplanation:
          "Stores `E` edges for sorting plus `O(V)` DSU `parent` and `size` arrays.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Kruskal + DFS Cycle Detection per Edge",
          optimized: "Kruskal + Disjoint Set Union (Path Compression + Size)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(E log E + E * V)",
          optimized: "O(E log E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V + E)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Requires no Union-Find data structure.",
          optimized: "Fast `O(alpha(V))` cycle checks; scales effortlessly to `E = 10^4`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Up to `10^7` operations when many edges fail cycle checks.",
          optimized: "Must extract and sort all edges up front (unlike Prim's heap on `adj`).",
        },
      ],
      preferableReason:
        "Kruskal's algorithm with DSU cuts cycle checking from `O(V)` to `O(alpha(V))`, making sorting the only super-linear step.",
      tradeoffNote:
        "Prim's algorithm with a min-heap achieves `O(E log V)` directly on `adj` without extracting edges; Kruskal's is often simpler when edges are already listed or DSU is reused.",
    },
    takeaways: {
      keyConcept:
        "A Minimum Spanning Tree greedily adds the lightest edges that connect previously disjoint components.",
      algorithmicPattern: "Kruskal's MST + Disjoint Set Union",
      commonMistakes: [
        "Adding both `(u, v)` and `(v, u)` from the adjacency list unnecessarily (still works with DSU, but doubles sort work and memory).",
        "Using `int` overflow if edge weights were larger (`10^5 * 10^3 = 10^8` fits in 32-bit `int` here, though `long` is needed if `V * w > 2 * 10^9`).",
      ],
      edgeCases: [
        "Parallel edges between the same pair `(u, v)`: keeping `u < v` preserves both, and DSU picks the lighter one first and ignores the heavier duplicate.",
        "Minimal tree with `V = 2, E = 1`: loop adds 1 edge and breaks cleanly.",
      ],
      interviewTips: [
        "Compare Kruskal (`O(E log E)`, edge-centric, uses DSU) with Prim (`O(E log V)`, vertex-centric, uses min-heap) and state when each shines (sparse vs dense graphs).",
        "Mention the cut property to justify why Kruskal's greedy edge selection is provably optimal.",
      ],
      relatedProblemIds: [
        "disjoint-set-",
        "number-of-operations-to-make-network-connected",
        "most-stones-removed-with-same-row-or-column",
      ],
    },
  },
  {
    id: "number-of-operations-to-make-network-connected",
    sequenceNumber: 377,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems-ii",
    topicTitle: "Hard Problems II",
    title: "Number of operations to make network connected",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Disjoint Set Union"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/number-of-operations-to-make-network-connected",
      leetcodeUrl:
        "https://leetcode.com/problems/number-of-operations-to-make-network-connected/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given `n` computers numbered `0` to `n - 1` and an array `Edge` of undirected cables `[a, b]`, you may unplug any existing cable and reconnect it between any two computers in one operation. Return the minimum number of operations needed to make all computers connected, or `-1` if impossible.",
      inputFormat:
        "An integer `n` and a 2D array `Edge` where `Edge[i] = [a, b]` represents a cable connecting computers `a` and `b`.",
      outputFormat:
        "Return the minimum number of cable-rewiring operations required to connect all `n` computers, or `-1` if there are too few cables.",
      constraints: [
        "1 <= n <= 10^4",
        "1 <= Edge.length <= 10^4",
        "Edge[i].length == 2",
      ],
      examples: [
        {
          input: "n = 4, Edge = [[0, 1], [0, 2], [1, 2]]",
          output: "1",
          explanation:
            "Nodes {0, 1, 2} form one component with redundant cable (1, 2), and node {3} is isolated. Rewiring (1, 2) to (2, 3) connects all 4 nodes in 1 operation.",
        },
        {
          input:
            "n = 9, Edge = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [4, 5], [5, 6], [7, 8]]",
          output: "2",
          explanation:
            "There are 3 connected components ({0,1,2,3}, {4,5,6}, {7,8}) and enough redundant cables in the first component to link all 3 components using 2 operations.",
        },
      ],
      starterSignatureNote:
        "C++: `int solve(int n, vector<vector<int>> &Edge)` | Java: `public int solve(int n, int[][] Edge)`.",
    },
    bruteForce: {
      label: "Iterative Edge-Relaxation Component Labeling",
      intuition: {
        thinking:
          "Connecting `C` disjoint components into one requires `C - 1` cables, which is feasible if and only if total cables `m >= n - 1`. Without building an adjacency list or DSU, we can propagate component IDs across all edges repeatedly until convergence.",
        coreIdea:
          "First check `m < n - 1` to return `-1`. Otherwise, initialize `comp[i] = i` and repeat up to `n - 1` rounds: for every edge `[u, v]`, merge both endpoints' labels to `min(comp[u], comp[v])`, stopping early when a full pass makes no change. Count distinct labels `C` and return `C - 1`.",
        whyItWorks:
          "Each pass propagates the minimum vertex ID in every component by at least one hop, so after convergence all vertices in the same component share their smallest vertex ID.",
      },
      visual: {
        title: "Component Labeling on Example 1: n = 4, Edge = [[0,1],[0,2],[1,2]]",
        caption: "2 components remain ({0,1,2} and {3}); with 3 >= 4 - 1 cables, 2 - 1 = 1 operation connects the graph.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 360,
          viewBoxHeight: 190,
          nodes: [
            { id: "0", x: 90, y: 50, label: "0", sub: "comp=0", highlight: "success" },
            { id: "1", x: 190, y: 50, label: "1", sub: "comp=0", highlight: "success" },
            { id: "2", x: 140, y: 140, label: "2", sub: "comp=0", highlight: "success" },
            { id: "3", x: 290, y: 95, label: "3", sub: "comp=3", highlight: "warn" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "0", to: "2", highlight: true },
            { from: "1", to: "2", dashed: true },
          ],
        },
        components: [
          {
            label: "Label Array comp[0..n-1]",
            desc: "Starts as `[0, 1, 2, 3]` and converges to `[0, 0, 0, 3]`.",
          },
          {
            label: "Feasibility Guard",
            desc: "A tree over `n` vertices requires `n - 1` edges; fewer edges immediately return `-1`.",
          },
        ],
        walkthroughSteps: [
          "Check `Edge.size() == 3 >= n - 1 == 3`, so enough cables exist.",
          "Relax `[0,1]`, `[0,2]`, `[1,2]`: `comp[0]=comp[1]=comp[2]=0`, while `comp[3]=3`.",
          "Count 2 distinct component IDs (`0` and `3`); return `2 - 1 = 1`.",
        ],
      },
      algorithm: {
        steps: [
          "If `Edge.size() < n - 1`, return `-1` because no spanning tree can exist.",
          "Initialize `comp[i] = i` for `0 <= i < n`.",
          "Repeat up to `n - 1` times: iterate over every `[u, v]` in `Edge`; if `comp[u] != comp[v]`, assign both `min(comp[u], comp[v])` and mark `changed = true`. Break early if `!changed`.",
          "Re-propagate or note that path-length propagation stabilizes in `<= n - 1` passes; count distinct values `comp[i] == i` (or distinct labels in a set) and return `components - 1`.",
        ],
        pseudocode: `function solve(n, Edge):
    if length(Edge) < n - 1: return -1
    comp = [0..n-1]
    for iter from 1 to n - 1:
        changed = false
        for [u, v] in Edge:
            m = min(comp[u], comp[v])
            if comp[u] != m or comp[v] != m:
                comp[u] = m; comp[v] = m; changed = true
        if not changed: break
    return countDistinct(comp) - 1`,
      },
      code: {
        cpp: `#include <algorithm>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    int solve(int n, vector<vector<int>>& Edge) {
        if (static_cast<int>(Edge.size()) < n - 1) return -1;

        vector<int> comp(n);
        for (int i = 0; i < n; ++i) comp[i] = i;

        for (int iter = 0; iter < n - 1; ++iter) {
            bool changed = false;
            for (const auto& e : Edge) {
                int m = min(comp[e[0]], comp[e[1]]);
                if (comp[e[0]] != m || comp[e[1]] != m) {
                    comp[e[0]] = m;
                    comp[e[1]] = m;
                    changed = true;
                }
            }
            if (!changed) break;
        }

        unordered_set<int> roots(comp.begin(), comp.end());
        return static_cast<int>(roots.size()) - 1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int solve(int n, int[][] Edge) {
        if (Edge.length < n - 1) return -1;

        int[] comp = new int[n];
        for (int i = 0; i < n; i++) comp[i] = i;

        for (int iter = 0; iter < n - 1; iter++) {
            boolean changed = false;
            for (int[] e : Edge) {
                int m = Math.min(comp[e[0]], comp[e[1]]);
                if (comp[e[0]] != m || comp[e[1]] != m) {
                    comp[e[0]] = m;
                    comp[e[1]] = m;
                    changed = true;
                }
            }
            if (!changed) break;
        }

        Set<Integer> roots = new HashSet<>();
        for (int c : comp) roots.add(c);
        return roots.size() - 1;
    }
}`,
        lineByLineNotes: [
          "Early exit when `!changed` avoids extra passes on shallow graphs while still handling path graphs of diameter `n - 1`.",
          "Using a hash set over `comp` guarantees accurate component counting without assuming `comp[i] == i`.",
        ],
        equivalenceNote:
          "Both C++ and Java check `m < n - 1`, propagate minimum labels over all edges until convergence, and return `distinctComponents - 1`.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N)",
        timeExplanation:
          "On a long path of `N` vertices, propagating the smallest label across `M` edges can take up to `N - 1` passes, costing `O(N * M)` worst-case time.",
        spaceExplanation: "Stores the `comp` array and distinct-root set of size `O(N)`.",
      },
    },
    optimized: {
      label: "Disjoint Set Union Counting Redundant Edges & Components",
      intuition: {
        thinking:
          "Every edge either joins two previously disconnected components (reducing the component count by 1) or connects two vertices already in the same component (making it a redundant extra cable).",
        coreIdea:
          "Run a single pass over `Edge` with DSU. Track `extraEdges` whenever `find(u) == find(v)` and decrement `components` (starting at `n`) whenever a union succeeds. After all edges, we need `components - 1` operations; return `components - 1` if `extraEdges >= components - 1`, else `-1`.",
        whyItWorks:
          "A connected graph on `n` nodes has `n - 1` spanning edges; any remaining edges beyond the `n - components` spanning forest edges are cycle edges that can be safely detached without disconnecting their components.",
        bruteForceBottleneck:
          "Repeatedly sweeping `Edge` up to `N` times to propagate component IDs takes `O(N * M)` time.",
        eliminatedWork:
          "Processes each edge exactly once in `O(alpha(N))` amortized time via DSU path compression and union by size.",
        techniqueUsed: "Disjoint Set Union (Single-Pass Component & Cycle Edge Counter)",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N * M)` (~10^8 ops) to nearly linear `O(N + M * alpha(N))` (~10^4 ops) with `O(N)` memory.",
      },
      visual: {
        title: "DSU Component & Extra-Edge Accounting on Example 2 (n = 9)",
        caption: "2 redundant cables in component {0,1,2,3} suffice to link the 3 components in 2 operations.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start (n = 9)",
              statusNote: "components=9, extra=0",
              cells: [
                { label: "{0}..{8}", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Process [0,1],[0,2],[0,3]",
              statusNote: "components=6, extra=0",
              cells: [
                { label: "{0,1,2,3}", highlight: "success" },
                { label: "{4}..{8}", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Process [1,2],[2,3] (Cycle Edges)",
              statusNote: "components=6, extra=2",
              cells: [
                { label: "[1,2] extra!", highlight: "warn" },
                { label: "[2,3] extra!", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Process [4,5],[5,6] & [7,8]",
              statusNote: "components=3, extra=2 -> ans = 2",
              cells: [
                { label: "{0,1,2,3}", highlight: "success" },
                { label: "{4,5,6}", highlight: "accent" },
                { label: "{7,8}", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Component Counter",
            desc: "Starts at `n` and decrements by 1 on every successful cross-component union.",
          },
          {
            label: "Extra Cable Counter",
            desc: "Increments whenever an edge connects two vertices already sharing a DSU root.",
          },
        ],
        walkthroughSteps: [
          "Initialize `components = 9`, `extra = 0`.",
          "Unions `[0,1], [0,2], [0,3]` drop `components` to `6`; cycle edges `[1,2], [2,3]` increment `extra` to `2`.",
          "Unions `[4,5], [5,6], [7,8]` drop `components` to `3`; since `extra (2) >= components - 1 (2)`, return `2`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize DSU of size `n`, `components = n`, and `extraEdges = 0`.",
          "For each `[u, v]` in `Edge`, attempt `unite(u, v)`.",
          "If `u` and `v` already share the same root, increment `extraEdges`; otherwise merge them and decrement `components`.",
          "Let `needed = components - 1`. If `extraEdges >= needed`, return `needed`; otherwise return `-1`.",
        ],
        pseudocode: `function solve(n, Edge):
    dsu = DSU(n)
    components = n; extra = 0
    for [u, v] in Edge:
        if dsu.unite(u, v):
            components -= 1
        else:
            extra += 1
    needed = components - 1
    return extra >= needed ? needed : -1`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    struct DSU {
        vector<int> parent, sz;
        DSU(int n) : parent(n), sz(n, 1) {
            for (int i = 0; i < n; ++i) parent[i] = i;
        }
        int find(int x) {
            return parent[x] == x ? x : parent[x] = find(parent[x]);
        }
        bool unite(int u, int v) {
            int pu = find(u), pv = find(v);
            if (pu == pv) return false;
            if (sz[pu] < sz[pv]) swap(pu, pv);
            parent[pv] = pu;
            sz[pu] += sz[pv];
            return true;
        }
    };

public:
    int solve(int n, vector<vector<int>>& Edge) {
        DSU dsu(n);
        int components = n;
        int extraEdges = 0;

        for (const auto& e : Edge) {
            if (dsu.unite(e[0], e[1])) {
                --components;
            } else {
                ++extraEdges;
            }
        }

        int needed = components - 1;
        return extraEdges >= needed ? needed : -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class DSU {
        final int[] parent;
        final int[] size;

        DSU(int n) {
            parent = new int[n];
            size = new int[n];
            for (int i = 0; i < n; i++) {
                parent[i] = i;
                size[i] = 1;
            }
        }

        int find(int x) {
            if (parent[x] == x) return x;
            return parent[x] = find(parent[x]);
        }

        boolean unite(int u, int v) {
            int pu = find(u);
            int pv = find(v);
            if (pu == pv) return false;
            if (size[pu] < size[pv]) {
                int tmp = pu;
                pu = pv;
                pv = tmp;
            }
            parent[pv] = pu;
            size[pu] += size[pv];
            return true;
        }
    }

    public int solve(int n, int[][] Edge) {
        DSU dsu = new DSU(n);
        int components = n;
        int extraEdges = 0;

        for (int[] e : Edge) {
            if (dsu.unite(e[0], e[1])) {
                components--;
            } else {
                extraEdges++;
            }
        }

        int needed = components - 1;
        return extraEdges >= needed ? needed : -1;
    }
}`,
        lineByLineNotes: [
          "Counting `extraEdges` directly during DSU merges avoids relying on an external `Edge.length >= n - 1` shortcut—both checks are algebraically equivalent.",
          "Does not build an adjacency list, keeping memory strictly `O(N)`.",
        ],
        equivalenceNote:
          "Both C++ and Java run an identical single-pass DSU counting `components` and `extraEdges`.",
      },
      complexity: {
        time: "O(N + M * alpha(N))",
        space: "O(N)",
        timeExplanation:
          "Initializing `n` DSU nodes takes `O(N)` and processing `M` edges takes `O(M * alpha(N))` amortized time.",
        spaceExplanation: "Only `parent` and `size` arrays of length `N` are allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Iterative Edge-Relaxation Component Labeling",
          optimized: "Single-Pass Disjoint Set Union",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N + M * alpha(N))",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Uses a flat array without recursion.",
          optimized: "Single pass over `Edge` with near-constant per-edge cost and no adjacency list.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on long chain graphs (`N, M = 10^4`).",
          optimized: "Requires DSU helper class.",
        },
      ],
      preferableReason:
        "DSU determines connected components and redundant cables in a single `O(N + M * alpha(N))` pass using only `O(N)` auxiliary space.",
      tradeoffNote:
        "DFS/BFS also achieves `O(N + M)` time, but requires `O(N + M)` space for an adjacency list, whereas DSU streams the edge list directly in `O(N)` space.",
    },
    takeaways: {
      keyConcept:
        "Connecting `C` components requires `C - 1` edges, and every non-spanning cycle edge is a reusable extra edge.",
      algorithmicPattern: "Disjoint Set Union (Connected Components & Cycle Counting)",
      commonMistakes: [
        "Returning `extraEdges` instead of `components - 1` (you want the minimum operations, not total spare cables).",
        "Forgetting to check `Edge.length < n - 1` (or `extraEdges < components - 1`) to return `-1`.",
      ],
      edgeCases: [
        "Already connected graph (`components == 1`): returns `0` operations.",
        "Disconnected graph with fewer than `n - 1` edges (e.g., `n = 4, Edge = [[0, 1]]`): returns `-1`.",
      ],
      interviewTips: [
        "Prove why `extraEdges >= components - 1` is mathematically equivalent to `m >= n - 1`: `m = (n - components) + extraEdges`, so `m >= n - 1 <=> extraEdges >= components - 1`.",
        "Highlight why DSU beats DFS/BFS on space (`O(N)` vs `O(N + M)`) when edges are already provided as an edge list.",
      ],
      relatedProblemIds: [
        "disjoint-set-",
        "find-the-mst-weight",
        "most-stones-removed-with-same-row-or-column",
      ],
    },
  },
  {
    id: "accounts-merge",
    sequenceNumber: 378,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems-ii",
    topicTitle: "Hard Problems II",
    title: "Accounts merge",
    difficulty: "Core",
    topicTags: ["Graphs", "Strings", "Hashing"],
    patternTags: ["Disjoint Set Union"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/accounts-merge",
      leetcodeUrl: "https://leetcode.com/problems/accounts-merge/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given `accounts` where `accounts[i]` begins with a person's name followed by one or more email addresses, merge any two accounts that share at least one common email (even transitively). Return each merged account as `[name, sorted_emails...]`; accounts with the same name but no shared emails represent distinct people and stay separate.",
      inputFormat:
        "A list of string lists `accounts`, where `accounts[i][0]` is a name and `accounts[i][1..]` are email addresses belonging to that account.",
      outputFormat:
        "Return a list of merged accounts, where each entry starts with the owner's name followed by all unique emails in lexicographically sorted order.",
      constraints: [
        "1 <= N <= 1000",
        "2 <= accounts[i].length <= 15",
        "1 <= accounts[i][j].length <= 30",
        "accounts[i][0] consists of English letters",
      ],
      examples: [
        {
          input:
            'accounts = [["John","johnsmith@mail.com","john_newyork@mail.com"],["John","johnsmith@mail.com","john00@mail.com"],["Mary","mary@mail.com"],["John","johnnybravo@mail.com"]]',
          output:
            '[["John","john00@mail.com","john_newyork@mail.com","johnsmith@mail.com"],["Mary","mary@mail.com"],["John","johnnybravo@mail.com"]]',
          explanation:
            "Accounts 0 and 1 share `johnsmith@mail.com`, so they merge with sorted unique emails; accounts 2 and 3 share no emails and remain separate.",
        },
        {
          input:
            'accounts = [["John","j1@com","j2@com","j3@com"],["John","j4@com"],["Raj","r1@com","r2@com"],["John","j1@com","j5@com"],["Raj","r2@com","r3@com"],["Mary","m1@com"]]',
          output:
            '[["John","j1@com","j2@com","j3@com","j5@com"],["John","j4@com"],["Raj","r1@com","r2@com","r3@com"],["Mary","m1@com"]]',
          explanation:
            "Accounts 0 & 3 merge via `j1@com`, and accounts 2 & 4 merge via `r2@com`; account 1 stays separate despite sharing the name John.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<string>> accountsMerge(vector<vector<string>> accounts)` | Java: `public static List<List<String>> accountsMerge(List<List<String>> accounts)`.",
    },
    bruteForce: {
      label: "Pairwise Account Intersection Graph + DFS",
      intuition: {
        thinking:
          "Two accounts belong to the same person if they share an email directly or through a chain of other accounts. We can check every pair of accounts `(i, j)` for any shared email to build an account-level graph, then DFS each component.",
        coreIdea:
          "Convert each account `i`'s emails into a set `emailSets[i]`. For every pair `0 <= i < j < N`, if `emailSets[i]` and `emailSets[j]` intersect, add an undirected edge `(i, j)`. Run DFS over account nodes `0..N-1` to union all email sets in each component, sort, and emit `[name, ...emails]`.",
        whyItWorks:
          "Transitivity of shared emails corresponds exactly to reachability in the account-intersection graph.",
      },
      visual: {
        title: "Account-Level Intersection Graph on Example 1",
        caption: "Accounts 0 and 1 share johnsmith@mail.com, forming one connected component while accounts 2 and 3 are isolated.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 380,
          viewBoxHeight: 180,
          nodes: [
            { id: "a0", x: 75, y: 60, label: "Acc 0 (John)", sub: "johnsmith, john_ny", highlight: "success" },
            { id: "a1", x: 245, y: 60, label: "Acc 1 (John)", sub: "johnsmith, john00", highlight: "success" },
            { id: "a2", x: 95, y: 145, label: "Acc 2 (Mary)", sub: "mary@mail", highlight: "accent" },
            { id: "a3", x: 265, y: 145, label: "Acc 3 (John)", sub: "johnnybravo", highlight: "warn" },
          ],
          edges: [
            { from: "a0", to: "a1", weight: "johnsmith", highlight: true },
          ],
        },
        components: [
          {
            label: "Per-Account Email Sets",
            desc: "Stores unique emails per account index for intersection tests.",
          },
          {
            label: "Component DFS",
            desc: "Collects all emails across connected accounts into an ordered set.",
          },
        ],
        walkthroughSteps: [
          "Build email sets for accounts 0, 1, 2, and 3.",
          "Pair `(0, 1)` shares `johnsmith@mail.com`, adding edge `0 - 1`; all other pairs are disjoint.",
          "DFS on component `{0, 1}` sorts `{john00, john_newyork, johnsmith}` under `John`; emit `Mary` and second `John` separately.",
        ],
      },
      algorithm: {
        steps: [
          "For each account `i`, store its emails (`accounts[i][1..]`) in a hash set `emailSets[i]`.",
          "For every pair `i < j`, check if any email in `emailSets[i]` exists in `emailSets[j]`; if so, add edge `(i, j)` to `adj`.",
          "Run DFS across unvisited accounts `0..N-1` to gather all emails of a connected component into a sorted set (automatically deduplicating and sorting).",
          "Prepend `accounts[start][0]` to the sorted emails and append to `result`.",
        ],
        pseudocode: `function accountsMerge(accounts):
    N = length(accounts)
    emailSets = [set(acc[1..]) for acc in accounts]
    adj = graph of N nodes
    for i from 0 to N - 1:
        for j from i + 1 to N - 1:
            if emailSets[i] intersects emailSets[j]:
                add undirected edge (i, j)
    vis = [false]*N; result = []
    for i from 0 to N - 1:
        if not vis[i]:
            merged = sorted empty set
            dfsCollect(i, adj, vis, emailSets, merged)
            result.append([accounts[i][0]] + list(merged))
    return result`,
      },
      code: {
        cpp: `#include <set>
#include <string>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int u, const vector<vector<int>>& adj, vector<bool>& vis,
             const vector<unordered_set<string>>& emailSets, set<string>& merged) {
        vis[u] = true;
        for (const string& em : emailSets[u]) {
            merged.insert(em);
        }
        for (int v : adj[u]) {
            if (!vis[v]) {
                dfs(v, adj, vis, emailSets, merged);
            }
        }
    }

public:
    vector<vector<string>> accountsMerge(vector<vector<string>> accounts) {
        int n = static_cast<int>(accounts.size());
        vector<unordered_set<string>> emailSets(n);
        for (int i = 0; i < n; ++i) {
            for (int j = 1; j < static_cast<int>(accounts[i].size()); ++j) {
                emailSets[i].insert(accounts[i][j]);
            }
        }

        vector<vector<int>> adj(n);
        for (int i = 0; i < n; ++i) {
            for (int j = i + 1; j < n; ++j) {
                for (const string& em : emailSets[i]) {
                    if (emailSets[j].count(em)) {
                        adj[i].push_back(j);
                        adj[j].push_back(i);
                        break;
                    }
                }
            }
        }

        vector<bool> vis(n, false);
        vector<vector<string>> result;
        for (int i = 0; i < n; ++i) {
            if (!vis[i]) {
                set<string> merged;
                dfs(i, adj, vis, emailSets, merged);
                vector<string> entry;
                entry.push_back(accounts[i][0]);
                for (const string& em : merged) {
                    entry.push_back(em);
                }
                result.push_back(std::move(entry));
            }
        }
        return result;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int u, List<List<Integer>> adj, boolean[] vis,
                            List<Set<String>> emailSets, TreeSet<String> merged) {
        vis[u] = true;
        merged.addAll(emailSets.get(u));
        for (int v : adj.get(u)) {
            if (!vis[v]) {
                dfs(v, adj, vis, emailSets, merged);
            }
        }
    }

    public static List<List<String>> accountsMerge(List<List<String>> accounts) {
        int n = accounts.size();
        List<Set<String>> emailSets = new ArrayList<>(n);
        for (List<String> acc : accounts) {
            Set<String> s = new HashSet<>();
            for (int j = 1; j < acc.size(); j++) {
                s.add(acc.get(j));
            }
            emailSets.add(s);
        }

        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());

        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                for (String em : emailSets.get(i)) {
                    if (emailSets.get(j).contains(em)) {
                        adj.get(i).add(j);
                        adj.get(j).add(i);
                        break;
                    }
                }
            }
        }

        boolean[] vis = new boolean[n];
        List<List<String>> result = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (!vis[i]) {
                TreeSet<String> merged = new TreeSet<>();
                dfs(i, adj, vis, emailSets, merged);
                List<String> entry = new ArrayList<>();
                entry.add(accounts.get(i).get(0));
                entry.addAll(merged);
                result.add(entry);
            }
        }
        return result;
    }
}`,
        lineByLineNotes: [
          "`accounts[i][0]` is valid for every account in a component since same-person accounts always share the same name.",
          "Breaking out of the inner intersection loop on the first shared email avoids adding duplicate edges.",
        ],
        equivalenceNote:
          "Both C++ and Java construct an `O(N^2)` account intersection graph and collect sorted emails per component via DFS.",
      },
      complexity: {
        time: "O(N^2 * K + M log M)",
        space: "O(N^2 + M)",
        timeExplanation:
          "Comparing all `O(N^2)` pairs of accounts with up to `K` emails each costs `O(N^2 * K)` (where `M <= N * K` is total emails), plus `O(M log M)` to sort merged emails.",
        spaceExplanation:
          "The account adjacency list can contain up to `O(N^2)` edges alongside `O(M)` email strings.",
      },
    },
    optimized: {
      label: "Disjoint Set Union Mapped by Email Ownership",
      intuition: {
        thinking:
          "Instead of comparing every pair of accounts, let a hash map remember the first account index that owns each email. Whenever another account lists the same email, union those two account indices immediately.",
        coreIdea:
          "Maintain `emailToAccount` map and a DSU of size `N`. Scan every email in account `i`: if unseen, record `emailToAccount[email] = i`; if already seen at `owner`, call `dsu.unite(i, owner)`. Afterwards, bucket every unique email into `grouped[dsu.find(owner)]`, sort each bucket, and prepend `accounts[root][0]`.",
        whyItWorks:
          "Any shared email immediately bridges its two accounts in the DSU, so transitive chains merge automatically without explicit pairwise comparisons.",
        bruteForceBottleneck:
          "Testing all `O(N^2)` account pairs for overlapping emails scales poorly when `N = 1000`.",
        eliminatedWork:
          "Replaces `O(N^2)` pairwise intersection checks with `O(1)` average hash-map lookups per email.",
        techniqueUsed: "Disjoint Set Union + Hash Map Email-to-Account Indexing",
        comparisonWithBruteForce:
          "Drops account-linking work from `O(N^2 * K)` to `O(M * alpha(N))` and graph space from `O(N^2)` to `O(N + M)`.",
      },
      visual: {
        title: "Email-to-Account Map + DSU on Example 1",
        caption: "Seeing johnsmith@mail.com twice unions account 1 with account 0; grouping by DSU root builds sorted output.",
        spec: {
          kind: "table-transform",
          beforeTitle: "Pass 1: Email -> First Account & DSU Union",
          beforeHeaders: ["Email", "First Owner", "Current Acc", "DSU Action"],
          beforeRows: [
            ["johnsmith@mail.com", "0", "0", "map[email] = 0"],
            ["john_newyork@mail.com", "0", "0", "map[email] = 0"],
            ["johnsmith@mail.com", "0", "1", "unite(1, 0) -> root 0"],
            ["john00@mail.com", "1", "1", "map[email] = 1"],
            ["mary@mail.com", "2", "2", "map[email] = 2"],
            ["johnnybravo@mail.com", "3", "3", "map[email] = 3"],
          ],
          afterTitle: "Pass 2: Bucket by DSU Root & Sort",
          afterTables: [
            {
              name: "Merged Accounts",
              headers: ["Root", "Name", "Sorted Emails"],
              rows: [
                ["0", "John", "john00@mail.com, john_newyork@mail.com, johnsmith@mail.com"],
                ["2", "Mary", "mary@mail.com"],
                ["3", "John", "johnnybravo@mail.com"],
              ],
            },
          ],
        },
        components: [
          {
            label: "emailToAcc Hash Map",
            desc: "Maps each unique email string to the first account index where it appeared.",
          },
          {
            label: "DSU over Account Indices [0..N-1]",
            desc: "Unions account `i` with `emailToAcc[email]` and groups all unique emails by `find(owner)`.",
          },
        ],
        walkthroughSteps: [
          "Account 0 registers `johnsmith` and `john_newyork` with owner `0`.",
          "Account 1 sees `johnsmith` already owned by `0`, so `dsu.unite(1, 0)` merges accounts `0` and `1`; `john00` maps to `1`.",
          "Iterate through `emailToAcc` entries (each email appears once!), append to `grouped[dsu.find(owner)]`, sort each group, and prepend `accounts[root][0]`.",
        ],
      },
      algorithm: {
        steps: [
          "Create a DSU of size `N` and an empty map `emailToAcc`.",
          "For each account `i` from `0` to `N - 1` and each email `em` in `accounts[i][1..]`: if `em` is not in `emailToAcc`, store `emailToAcc[em] = i`; otherwise call `dsu.unite(i, emailToAcc[em])`.",
          "Create `merged[N]` as a list of email lists. Iterate over `(em, owner)` in `emailToAcc` and append `em` to `merged[dsu.find(owner)]` (deduplicating automatically).",
          "For each `i` where `merged[i]` is non-empty, sort `merged[i]`, build `[accounts[i][0], ...merged[i]]`, and add it to the answer.",
        ],
        pseudocode: `function accountsMerge(accounts):
    N = length(accounts)
    dsu = DSU(N)
    emailToAcc = {}
    for i from 0 to N - 1:
        for em in accounts[i][1..]:
            if em not in emailToAcc: emailToAcc[em] = i
            else: dsu.unite(i, emailToAcc[em])
    merged = array of N empty lists
    for (em, owner) in emailToAcc:
        merged[dsu.find(owner)].append(em)
    res = []
    for i from 0 to N - 1:
        if merged[i] not empty:
            sort(merged[i])
            res.append([accounts[i][0]] + merged[i])
    return res`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    struct DSU {
        vector<int> parent, sz;
        DSU(int n) : parent(n), sz(n, 1) {
            for (int i = 0; i < n; ++i) parent[i] = i;
        }
        int find(int x) {
            return parent[x] == x ? x : parent[x] = find(parent[x]);
        }
        void unite(int u, int v) {
            int pu = find(u), pv = find(v);
            if (pu == pv) return;
            if (sz[pu] < sz[pv]) swap(pu, pv);
            parent[pv] = pu;
            sz[pu] += sz[pv];
        }
    };

public:
    vector<vector<string>> accountsMerge(vector<vector<string>> accounts) {
        int n = static_cast<int>(accounts.size());
        DSU dsu(n);
        unordered_map<string, int> emailToAcc;

        for (int i = 0; i < n; ++i) {
            for (int j = 1; j < static_cast<int>(accounts[i].size()); ++j) {
                const string& email = accounts[i][j];
                auto it = emailToAcc.find(email);
                if (it == emailToAcc.end()) {
                    emailToAcc[email] = i;
                } else {
                    dsu.unite(i, it->second);
                }
            }
        }

        vector<vector<string>> merged(n);
        for (const auto& kv : emailToAcc) {
            int root = dsu.find(kv.second);
            merged[root].push_back(kv.first);
        }

        vector<vector<string>> result;
        for (int i = 0; i < n; ++i) {
            if (merged[i].empty()) continue;
            sort(merged[i].begin(), merged[i].end());
            vector<string> entry;
            entry.reserve(merged[i].size() + 1);
            entry.push_back(accounts[i][0]);
            for (const string& email : merged[i]) {
                entry.push_back(email);
            }
            result.push_back(std::move(entry));
        }
        return result;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class DSU {
        final int[] parent;
        final int[] size;

        DSU(int n) {
            parent = new int[n];
            size = new int[n];
            for (int i = 0; i < n; i++) {
                parent[i] = i;
                size[i] = 1;
            }
        }

        int find(int x) {
            if (parent[x] == x) return x;
            return parent[x] = find(parent[x]);
        }

        void unite(int u, int v) {
            int pu = find(u);
            int pv = find(v);
            if (pu == pv) return;
            if (size[pu] < size[pv]) {
                int tmp = pu;
                pu = pv;
                pv = tmp;
            }
            parent[pv] = pu;
            size[pu] += size[pv];
        }
    }

    public static List<List<String>> accountsMerge(List<List<String>> accounts) {
        int n = accounts.size();
        DSU dsu = new DSU(n);
        Map<String, Integer> emailToAcc = new HashMap<>();

        for (int i = 0; i < n; i++) {
            List<String> acc = accounts.get(i);
            for (int j = 1; j < acc.size(); j++) {
                String email = acc.get(j);
                Integer owner = emailToAcc.get(email);
                if (owner == null) {
                    emailToAcc.put(email, i);
                } else {
                    dsu.unite(i, owner);
                }
            }
        }

        List<List<String>> merged = new ArrayList<>(n);
        for (int i = 0; i < n; i++) merged.add(new ArrayList<>());

        for (Map.Entry<String, Integer> entry : emailToAcc.entrySet()) {
            int root = dsu.find(entry.getValue());
            merged.get(root).add(entry.getKey());
        }

        List<List<String>> result = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (merged.get(i).isEmpty()) continue;
            Collections.sort(merged.get(i));
            List<String> acc = new ArrayList<>();
            acc.add(accounts.get(i).get(0));
            acc.addAll(merged.get(i));
            result.add(acc);
        }
        return result;
    }
}`,
        lineByLineNotes: [
          "Iterating over `emailToAcc` instead of `accounts` in Pass 2 guarantees every email is added at most once, handling duplicate emails within an account cleanly.",
          "`accountsMerge` in Java matches the starter signature (`static`) while keeping `public` visibility.",
        ],
        equivalenceNote:
          "Both C++ and Java map each unique email to its first account owner, union conflicting owners with DSU, and sort each root bucket.",
      },
      complexity: {
        time: "O(M * L * alpha(N) + M * L log M)",
        space: "O(M * L + N)",
        timeExplanation:
          "Where `M` is total emails (`<= 15,000`) and `L` is max email length (`<= 30`): hashing takes `O(M * L)` average, DSU operations take `O(M * alpha(N))`, and sorting buckets takes `O(M * L log M)`.",
        spaceExplanation:
          "Stores `M` email strings in `emailToAcc` and `merged`, plus `O(N)` DSU arrays.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Pairwise Account Intersection Graph + DFS",
          optimized: "DSU + Email-to-Account Hash Map",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2 * K + M log M)",
          optimized: "O(M * L * alpha(N) + M * L log M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N^2 + M)",
          optimized: "O(M * L + N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Direct graph modeling between accounts.",
          optimized: "Avoids quadratic account-pair scans and scales linearly with total emails before sorting.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic in `N` when checking all pairs of accounts.",
          optimized: "Relies on hash-map lookups over email strings.",
        },
      ],
      preferableReason:
        "Indexing each email to its first owning account via a hash map lets DSU merge transitive email chains in one linear pass.",
      tradeoffNote:
        "An email-to-email adjacency list + DFS has the same asymptotic bound as DSU, but DSU avoids building adjacency lists for every email.",
    },
    takeaways: {
      keyConcept:
        "Treat accounts as DSU nodes and use a hash map `email -> accountId` to detect shared-email edges without pairwise comparisons.",
      algorithmicPattern: "Disjoint Set Union + Hash Map Grouping",
      commonMistakes: [
        "Grouping or merging by account name—two distinct people frequently share the exact same name.",
        "Forgetting to deduplicate emails when the same email appears multiple times inside one input account or across merged accounts.",
      ],
      edgeCases: [
        "Same name with completely disjoint emails (e.g., two Johns): must output separate entries.",
        "Chain merge where account 0 shares email A with account 1 and account 1 shares email B with account 2: DSU connects 0, 1, and 2 transitively.",
      ],
      interviewTips: [
        "Explain why iterating over `emailToAcc` in the second pass naturally deduplicates emails before sorting.",
        "Note that string comparison contributes a factor of email length `L` to hash and sort costs.",
      ],
      relatedProblemIds: [
        "disjoint-set-",
        "number-of-operations-to-make-network-connected",
        "most-stones-removed-with-same-row-or-column",
      ],
    },
  },
  {
    id: "number-of-islands-ii",
    sequenceNumber: 379,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems-ii",
    topicTitle: "Hard Problems II",
    title: "Number of islands II",
    difficulty: "Pro",
    topicTags: ["Graphs", "Arrays", "Hashing"],
    patternTags: ["Disjoint Set Union"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/number-of-islands-ii",
      leetcodeUrl: "https://leetcode.com/problems/number-of-islands-ii/",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Start with an `n x m` grid of water (`0`s). Given `k` operations `A[i] = [row, col]` that turn cell `(row, col)` into land (`1`), return an array of length `k` recording the total number of 4-directionally connected islands after each operation.",
      inputFormat:
        "Integers `n` (rows) and `m` (columns), and a list `A` of `k` `[r, c]` coordinate pairs (`0 <= r < n`, `0 <= c < m`).",
      outputFormat:
        "Return an integer list/vector of size `k` where the `i`-th element is the number of distinct islands after applying `A[0..i]`.",
      constraints: [
        "1 <= n, m <= 1000",
        "1 <= k <= 10^4",
        "0 <= A[i][0] < n",
        "0 <= A[i][1] < m",
      ],
      examples: [
        {
          input: "n = 4, m = 5, A = [[1, 1], [0, 1], [3, 3], [3, 4]]",
          output: "[1, 1, 2, 2]",
          explanation:
            "(1,1) creates island 1; (0,1) merges with (1,1) keeping 1 island; (3,3) creates a second island; (3,4) merges with (3,3) keeping 2 islands.",
        },
        {
          input:
            "n = 4, m = 5, A = [[0,0],[0,0],[1,1],[1,0],[0,1],[0,3],[1,3],[0,4],[3,2],[2,2],[1,2],[0,2]]",
          output: "[1, 1, 2, 1, 1, 2, 2, 2, 3, 3, 1, 1]",
          explanation:
            "Duplicate operation [0,0] leaves count at 1; later [1,0] and [1,2] bridge existing components and reduce the island count.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> numOfIslands(int n, int m, vector<vector<int>> &A)` | Java: `public List<Integer> numOfIslands(int n, int m, int[][] A)`.",
    },
    bruteForce: {
      label: "Full Grid BFS Count After Each Land Addition",
      intuition: {
        thinking:
          "The most direct way to track islands dynamically is to update the grid cell to `1` on each operation and run a fresh BFS/DFS across the entire `n x m` grid to count connected components.",
        coreIdea:
          "Maintain an `n x m` integer matrix `grid` initialized to `0`. For each operation `[r, c]`, set `grid[r][c] = 1`, then sweep every cell `(i, j)` with a `vis` array and launch a 4-directional BFS for each unvisited `1` to count islands.",
        whyItWorks:
          "Recomputing connected components from scratch after every mutation guarantees an exact island count, even when operations repeat existing land cells or bridge multiple islands.",
      },
      visual: {
        title: "Grid State After All 4 Operations of Example 1 (4 x 5)",
        caption: "Brute force scans all 20 cells after every operation; (0,1)-(1,1) and (3,3)-(3,4) form 2 final islands.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r0", "r1", "r2", "r3"],
          colHeaders: ["c0", "c1", "c2", "c3", "c4"],
          cells: [
            [{ value: "0", highlight: "dim" }, { value: "1", highlight: "success" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }],
            [{ value: "0", highlight: "dim" }, { value: "1", highlight: "success" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }],
            [{ value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }],
            [{ value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "1", highlight: "accent" }, { value: "1", highlight: "accent" }],
          ],
          footnote: "Islands: {(0,1),(1,1)} and {(3,3),(3,4)} -> count = 2.",
        },
        components: [
          {
            label: "Mutable Land Grid",
            desc: "Stores `0` (water) or `1` (land) updated in `O(1)` per operation.",
          },
          {
            label: "Full-Grid BFS",
            desc: "Re-scans all `n * m` cells on every operation to count connected components.",
          },
        ],
        walkthroughSteps: [
          "Op 1 `[1,1]`: mark `grid[1][1]=1`; full scan finds 1 island -> `[1]`.",
          "Op 2 `[0,1]`: mark `grid[0][1]=1`; BFS links `(0,1)-(1,1)` -> `[1, 1]`.",
          "Op 3 `[3,3]` and Op 4 `[3,4]`: full scans find 2 islands after each -> `[1, 1, 2, 2]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `grid[n][m]` to `0` and an empty `ans` list.",
          "For each `[r, c]` in `A`, set `grid[r][c] = 1`.",
          "Initialize `vis[n][m]` to `false` and `count = 0`; iterate over all `(i, j)`.",
          "When `grid[i][j] == 1 && !vis[i][j]`, increment `count` and run 4-directional BFS to mark its entire island visited.",
          "Append `count` to `ans`.",
        ],
        pseudocode: `function numOfIslands(n, m, A):
    grid = n x m zeros
    ans = []
    for [r, c] in A:
        grid[r][c] = 1
        vis = n x m false; count = 0
        for i in 0..n-1:
            for j in 0..m-1:
                if grid[i][j] == 1 and not vis[i][j]:
                    count += 1
                    bfsMark(grid, vis, i, j)
        ans.append(count)
    return ans`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> numOfIslands(int n, int m, vector<vector<int>>& A) {
        vector<vector<int>> grid(n, vector<int>(m, 0));
        vector<int> ans;
        ans.reserve(A.size());
        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};

        for (const auto& op : A) {
            grid[op[0]][op[1]] = 1;
            vector<vector<bool>> vis(n, vector<bool>(m, false));
            int count = 0;

            for (int i = 0; i < n; ++i) {
                for (int j = 0; j < m; ++j) {
                    if (grid[i][j] == 1 && !vis[i][j]) {
                        ++count;
                        queue<pair<int, int>> q;
                        q.emplace(i, j);
                        vis[i][j] = true;
                        while (!q.empty()) {
                            auto [r, c] = q.front();
                            q.pop();
                            for (int d = 0; d < 4; ++d) {
                                int nr = r + dr[d], nc = c + dc[d];
                                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                                    grid[nr][nc] == 1 && !vis[nr][nc]) {
                                    vis[nr][nc] = true;
                                    q.emplace(nr, nc);
                                }
                            }
                        }
                    }
                }
            }
            ans.push_back(count);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> numOfIslands(int n, int m, int[][] A) {
        int[][] grid = new int[n][m];
        List<Integer> ans = new ArrayList<>(A.length);
        int[] dr = {-1, 1, 0, 0};
        int[] dc = {0, 0, -1, 1};

        for (int[] op : A) {
            grid[op[0]][op[1]] = 1;
            boolean[][] vis = new boolean[n][m];
            int count = 0;

            for (int i = 0; i < n; i++) {
                for (int j = 0; j < m; j++) {
                    if (grid[i][j] == 1 && !vis[i][j]) {
                        count++;
                        Queue<int[]> q = new ArrayDeque<>();
                        q.offer(new int[]{i, j});
                        vis[i][j] = true;
                        while (!q.isEmpty()) {
                            int[] cur = q.poll();
                            for (int d = 0; d < 4; d++) {
                                int nr = cur[0] + dr[d];
                                int nc = cur[1] + dc[d];
                                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                                    grid[nr][nc] == 1 && !vis[nr][nc]) {
                                    vis[nr][nc] = true;
                                    q.offer(new int[]{nr, nc});
                                }
                            }
                        }
                    }
                }
            }
            ans.add(count);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Re-marking an already-land cell leaves `grid` unchanged and naturally yields the identical component count.",
          "Iterative `queue` / `ArrayDeque` avoids recursion depth limits on `1000 x 1000` grids.",
        ],
        equivalenceNote:
          "Both C++ and Java run an identical full-grid BFS per land addition to count 4-connected islands.",
      },
      complexity: {
        time: "O(K * N * M)",
        space: "O(N * M)",
        timeExplanation:
          "Each of the `K` operations scans the entire `N x M` grid (`10^4 * 10^6 = 10^10` worst case).",
        spaceExplanation:
          "Uses `grid`, `vis`, and BFS queue bounded by `O(N * M)`.",
      },
    },
    optimized: {
      label: "Online Disjoint Set Union on Flattened Grid Indices",
      intuition: {
        thinking:
          "Turning one water cell into land can only affect its 4 immediate neighbors. Instead of re-scanning the entire grid, treat each cell `(r, c)` as node `r * m + c` in a DSU and update the island count incrementally.",
        coreIdea:
          "Maintain `vis[n][m]` and `count = 0`. For each `[r, c]`, if `vis[r][c]` is already true, push `count` unchanged. Otherwise mark `vis[r][c] = true`, increment `count`, and inspect its 4 neighbors `(nr, nc)`: if neighbor is land and `dsu.unite(r*m+c, nr*m+nc)` succeeds, decrement `count` by 1.",
        whyItWorks:
          "A new land cell initially starts as 1 isolated island (`count++`). Every merge with a distinct adjacent island component reduces total components by exactly 1.",
        bruteForceBottleneck:
          "Re-traversing all `N * M` cells after every single query wastes `O(N * M)` work per update.",
        eliminatedWork:
          "Examines only the 4 adjacent cells of the newly added land cell via `O(alpha(N * M))` DSU merges.",
        techniqueUsed: "Online Disjoint Set Union on 2D Flattened Coordinates",
        comparisonWithBruteForce:
          "Reduces runtime from `O(K * N * M)` to `O(N * M + K * alpha(N * M))`, easily passing `1000 x 1000` grids with `10^4` queries.",
      },
      visual: {
        title: "Incremental DSU Count Updates on Example 1 (4 x 5)",
        caption: "Cell (r, c) maps to node r * 5 + c; count increases on new land and decreases on each distinct neighbor union.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Op 1: [1,1] (id=6)",
              statusNote: "count = 1",
              cells: [
                { label: "new land (6)", highlight: "success" },
                { label: "0 land neighbors", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Op 2: [0,1] (id=1)",
              statusNote: "count = 1 -> +1 -1 = 1",
              cells: [
                { label: "new land (1)", highlight: "accent" },
                { label: "unite(1, 6)", highlight: "success" },
              ],
            },
            {
              stepTitle: "Op 3: [3,3] (id=18)",
              statusNote: "count = 2",
              cells: [
                { label: "new land (18)", highlight: "success" },
                { label: "0 land neighbors", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Op 4: [3,4] (id=19)",
              statusNote: "count = 2 -> +1 -1 = 2",
              cells: [
                { label: "new land (19)", highlight: "accent" },
                { label: "unite(19, 18)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Flattened Index Mapping",
            desc: "Converts 2D coordinates `(r, c)` into 1D DSU ID `r * m + c` in `[0, n * m - 1]`.",
          },
          {
            label: "Duplicate Guard `vis[r][c]`",
            desc: "Immediately preserves the current `count` if `(r, c)` was already turned into land earlier.",
          },
        ],
        walkthroughSteps: [
          "Add `(1,1)` -> `count = 1`.",
          "Add `(0,1)` -> `count = 2`, then adjacent `(1,1)` merges with `(0,1)` -> `count = 1`.",
          "Add `(3,3)` -> `count = 2`; add `(3,4)` -> `count = 3`, then merges with `(3,3)` -> `count = 2`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize a DSU of size `n * m`, a boolean matrix `vis[n][m]` set to `false`, and `count = 0`.",
          "For each `[r, c]` in `A`: if `vis[r][c]` is `true`, append `count` to `ans` and continue.",
          "Set `vis[r][c] = true` and increment `count`. Compute `node = r * m + c`.",
          "For each 4-directional neighbor `(nr, nc)` that is in bounds and has `vis[nr][nc] == true`: if `dsu.unite(node, nr * m + nc)` returns `true`, decrement `count`.",
          "Append `count` to `ans` and return `ans`.",
        ],
        pseudocode: `function numOfIslands(n, m, A):
    dsu = DSU(n * m)
    vis = n x m false
    count = 0; ans = []
    for [r, c] in A:
        if vis[r][c]:
            ans.append(count); continue
        vis[r][c] = true; count += 1
        for (nr, nc) in 4-neighbors(r, c):
            if inBounds(nr, nc) and vis[nr][nc]:
                if dsu.unite(r * m + c, nr * m + nc):
                    count -= 1
        ans.append(count)
    return ans`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    struct DSU {
        vector<int> parent, sz;
        DSU(int n) : parent(n), sz(n, 1) {
            for (int i = 0; i < n; ++i) parent[i] = i;
        }
        int find(int x) {
            return parent[x] == x ? x : parent[x] = find(parent[x]);
        }
        bool unite(int u, int v) {
            int pu = find(u), pv = find(v);
            if (pu == pv) return false;
            if (sz[pu] < sz[pv]) swap(pu, pv);
            parent[pv] = pu;
            sz[pu] += sz[pv];
            return true;
        }
    };

public:
    vector<int> numOfIslands(int n, int m, vector<vector<int>>& A) {
        DSU dsu(n * m);
        vector<vector<bool>> vis(n, vector<bool>(m, false));
        vector<int> ans;
        ans.reserve(A.size());
        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};
        int count = 0;

        for (const auto& op : A) {
            int r = op[0], c = op[1];
            if (vis[r][c]) {
                ans.push_back(count);
                continue;
            }
            vis[r][c] = true;
            ++count;
            int node = r * m + c;
            for (int d = 0; d < 4; ++d) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m && vis[nr][nc]) {
                    if (dsu.unite(node, nr * m + nc)) {
                        --count;
                    }
                }
            }
            ans.push_back(count);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class DSU {
        final int[] parent;
        final int[] size;

        DSU(int n) {
            parent = new int[n];
            size = new int[n];
            for (int i = 0; i < n; i++) {
                parent[i] = i;
                size[i] = 1;
            }
        }

        int find(int x) {
            if (parent[x] == x) return x;
            return parent[x] = find(parent[x]);
        }

        boolean unite(int u, int v) {
            int pu = find(u);
            int pv = find(v);
            if (pu == pv) return false;
            if (size[pu] < size[pv]) {
                int tmp = pu;
                pu = pv;
                pv = tmp;
            }
            parent[pv] = pu;
            size[pu] += size[pv];
            return true;
        }
    }

    public List<Integer> numOfIslands(int n, int m, int[][] A) {
        DSU dsu = new DSU(n * m);
        boolean[][] vis = new boolean[n][m];
        List<Integer> ans = new ArrayList<>(A.length);
        int[] dr = {-1, 1, 0, 0};
        int[] dc = {0, 0, -1, 1};
        int count = 0;

        for (int[] op : A) {
            int r = op[0], c = op[1];
            if (vis[r][c]) {
                ans.add(count);
                continue;
            }
            vis[r][c] = true;
            count++;
            int node = r * m + c;
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d];
                int nc = c + dc[d];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m && vis[nr][nc]) {
                    if (dsu.unite(node, nr * m + nc)) {
                        count--;
                    }
                }
            }
            ans.add(count);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "The `if (vis[r][c])` check ensures duplicate land coordinates do not falsely increment `count`.",
          "When one new cell bridges two neighbors that already belong to the same U-shaped island, only the first union succeeds (`--count`), while the second returns `false`.",
        ],
        equivalenceNote:
          "Both C++ and Java flatten `(r, c)` to `r * m + c`, guard duplicate operations with `vis`, and update `count` via 4-neighbor DSU merges.",
      },
      complexity: {
        time: "O(N * M + K * alpha(N * M))",
        space: "O(N * M)",
        timeExplanation:
          "Allocating and initializing DSU takes `O(N * M)`, and each of the `K` operations performs at most 4 DSU unions in `O(alpha(N * M))` amortized time.",
        spaceExplanation:
          "Stores `vis` (`n x m`) and DSU arrays of size `n * m`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Full-Grid BFS per Operation",
          optimized: "Online DSU on Flattened Grid Coordinates",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(K * N * M)",
          optimized: "O(N * M + K * alpha(N * M))",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple stateless traversal with no Union-Find needed.",
          optimized: "Handles `10^4` dynamic updates on `1000 x 1000` grids in milliseconds.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Prohibitively slow when `N * M * K` reaches `10^10`.",
          optimized: "Pre-allocates `n * m` DSU arrays (sparse hash-DSU helps if `n * m` is huge and `k` is tiny).",
        },
      ],
      preferableReason:
        "DSU maintains dynamic 2D connectivity incrementally in `O(alpha(N * M))` per query instead of re-scanning `O(N * M)` cells.",
      tradeoffNote:
        "If `n` and `m` were `10^9` while `k <= 10^4`, an `unordered_map` DSU keyed by active coordinates would avoid `O(n * m)` memory.",
    },
    takeaways: {
      keyConcept:
        "Dynamic connected-component queries on a growing graph are solved online by incrementing count on vertex activation and decrementing on each distinct-root merge.",
      algorithmicPattern: "Online DSU on 2D Grid",
      commonMistakes: [
        "Forgetting to skip duplicate `[r, c]` operations that target an already-land cell (`vis[r][c] == true`).",
        "Using `r * n + c` instead of `r * m + c` when flattening 2D coordinates into 1D DSU indices.",
      ],
      edgeCases: [
        "Repeated identical operations like `[0, 0], [0, 0]` must leave the count unchanged.",
        "One cell bridging 3 or 4 separate islands simultaneously reduces `count` by `(number of distinct adjacent islands - 1)`.",
      ],
      interviewTips: [
        "Walk through the U-shaped island case to show why testing `dsu.unite(...)` handles multiple neighbors belonging to the same existing island.",
        "Contrast offline grid DFS (Number of Islands I) with online DSU (Number of Islands II).",
      ],
      relatedProblemIds: [
        "disjoint-set-",
        "making-a-large-island",
        "number-of-operations-to-make-network-connected",
      ],
    },
  },
  {
    id: "making-a-large-island",
    sequenceNumber: 380,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems-ii",
    topicTitle: "Hard Problems II",
    title: "Making a large island",
    difficulty: "Pro",
    topicTags: ["Graphs", "Arrays"],
    patternTags: ["Disjoint Set Union"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/making-a-large-island",
      leetcodeUrl: "https://leetcode.com/problems/making-a-large-island/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/making-a-large-island",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x n` binary matrix `grid` of `0`s (water) and `1`s (land), you may flip at most one `0` into a `1`. Return the area of the largest 4-directionally connected island of `1`s achievable.",
      inputFormat:
        "An `n x n` integer matrix `grid` containing only `0` and `1`.",
      outputFormat:
        "Return a single integer representing the maximum possible island size after flipping at most one `0` to `1`.",
      constraints: [
        "1 <= n <= 500",
        "0 <= grid[i][j] <= 1",
      ],
      examples: [
        {
          input: "grid = [[1, 0], [0, 1]]",
          output: "3",
          explanation:
            "Flipping either 0 cell merges the two size-1 islands into a single island of size 3.",
        },
        {
          input: "grid = [[1, 1], [1, 1]]",
          output: "4",
          explanation:
            "There are no 0 cells to flip; the existing island already covers all 4 cells.",
        },
      ],
      starterSignatureNote:
        "C++: `int largestIsland(vector<vector<int>>& grid)` | Java: `public int largestIsland(int[][] grid)`.",
    },
    bruteForce: {
      label: "Try Flipping Every Zero and Measure Component with BFS",
      intuition: {
        thinking:
          "To find the best single `0 -> 1` flip without precomputing components, try flipping each `0` cell one by one and measure the resulting island containing it.",
        coreIdea:
          "Scan every cell `(r, c)`. Whenever `grid[r][c] == 0`, temporarily set it to `1`, run a 4-directional BFS starting at `(r, c)` to count reachable `1`s, restore `grid[r][c] = 0`, and update `best`. If no `0` exists, return `n * n`.",
        whyItWorks:
          "Any flip only affects the connected component containing the flipped cell, so running BFS from `(r, c)` finds the exact size of the newly formed island.",
      },
      visual: {
        title: "Trial Flip at (0, 1) on Example 1: [[1, 0], [0, 1]]",
        caption: "Temporarily flipping (0, 1) connects (0, 0) and (1, 1), producing an island of area 3.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r0", "r1"],
          colHeaders: ["c0", "c1"],
          cells: [
            [{ value: "1", highlight: "success" }, { value: "0->1", highlight: "warn" }],
            [{ value: "0", highlight: "dim" }, { value: "1", highlight: "success" }],
          ],
          footnote: "BFS from (0,1) visits (0,1) -> (0,0), (1,1) = 3 cells.",
        },
        components: [
          {
            label: "Trial Flip",
            desc: "Mutates one `0` to `1`, runs BFS, and restores `0` cleanly.",
          },
          {
            label: "All-Ones Fallback",
            desc: "Tracks `hasZero`; when false, returns `n * n`.",
          },
        ],
        walkthroughSteps: [
          "Inspect `(0, 1) == 0`: flip to `1`, BFS reaches `(0,1), (0,0), (1,1)` -> size `3`, restore `0`.",
          "Inspect `(1, 0) == 0`: flip to `1`, BFS also reaches 3 cells -> size `3`, restore `0`.",
          "Return `best = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = grid.size()`, `best = 0`, and `hasZero = false`.",
          "Iterate `r` from `0..n-1` and `c` from `0..n-1`. Skip cells where `grid[r][c] == 1`.",
          "When `grid[r][c] == 0`, set `hasZero = true`, temporarily set `grid[r][c] = 1`, run BFS from `(r, c)` using a fresh `vis` matrix to count `area`, restore `grid[r][c] = 0`, and set `best = max(best, area)`.",
          "Return `hasZero ? best : n * n`.",
        ],
        pseudocode: `function largestIsland(grid):
    n = length(grid); best = 0; hasZero = false
    for r in 0..n-1:
        for c in 0..n-1:
            if grid[r][c] == 0:
                hasZero = true
                grid[r][c] = 1
                best = max(best, bfsArea(grid, r, c))
                grid[r][c] = 0
    return hasZero ? best : n * n`,
      },
      code: {
        cpp: `#include <algorithm>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int largestIsland(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        int best = 0;
        bool hasZero = false;
        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < n; ++c) {
                if (grid[r][c] == 0) {
                    hasZero = true;
                    grid[r][c] = 1;
                    vector<vector<bool>> vis(n, vector<bool>(n, false));
                    queue<pair<int, int>> q;
                    q.emplace(r, c);
                    vis[r][c] = true;
                    int area = 0;

                    while (!q.empty()) {
                        auto [cr, cc] = q.front();
                        q.pop();
                        ++area;
                        for (int d = 0; d < 4; ++d) {
                            int nr = cr + dr[d], nc = cc + dc[d];
                            if (nr >= 0 && nr < n && nc >= 0 && nc < n &&
                                grid[nr][nc] == 1 && !vis[nr][nc]) {
                                vis[nr][nc] = true;
                                q.emplace(nr, nc);
                            }
                        }
                    }
                    best = max(best, area);
                    grid[r][c] = 0;
                }
            }
        }
        return hasZero ? best : n * n;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int largestIsland(int[][] grid) {
        int n = grid.length;
        int best = 0;
        boolean hasZero = false;
        int[] dr = {-1, 1, 0, 0};
        int[] dc = {0, 0, -1, 1};

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 0) {
                    hasZero = true;
                    grid[r][c] = 1;
                    boolean[][] vis = new boolean[n][n];
                    Queue<int[]> q = new ArrayDeque<>();
                    q.offer(new int[]{r, c});
                    vis[r][c] = true;
                    int area = 0;

                    while (!q.isEmpty()) {
                        int[] cur = q.poll();
                        area++;
                        for (int d = 0; d < 4; d++) {
                            int nr = cur[0] + dr[d];
                            int nc = cur[1] + dc[d];
                            if (nr >= 0 && nr < n && nc >= 0 && nc < n &&
                                grid[nr][nc] == 1 && !vis[nr][nc]) {
                                vis[nr][nc] = true;
                                q.offer(new int[]{nr, nc});
                            }
                        }
                    }
                    best = Math.max(best, area);
                    grid[r][c] = 0;
                }
            }
        }
        return hasZero ? best : n * n;
    }
}`,
        lineByLineNotes: [
          "Restoring `grid[r][c] = 0` keeps the input matrix intact and ensures subsequent flips remain independent.",
          "`hasZero` cleanly handles an all-`1` grid without extra passes.",
        ],
        equivalenceNote:
          "Both C++ and Java test every `0` cell with a temporary flip and full-component BFS.",
      },
      complexity: {
        time: "O(N^4)",
        space: "O(N^2)",
        timeExplanation:
          "There are up to `O(N^2)` zero cells, and each trial BFS can visit up to `O(N^2)` land cells (`500^4 = 6.25 * 10^{10}` worst case).",
        spaceExplanation: "BFS `vis` matrix and queue require `O(N^2)` space.",
      },
    },
    optimized: {
      label: "Precompute Island Components with DSU, Then Bridge Unique Roots",
      intuition: {
        thinking:
          "Why re-measure the same islands over and over? If we precompute every existing island's root and size once using DSU, then testing a `0` cell only requires summing the sizes of the distinct island roots adjacent to it.",
        coreIdea:
          "Pass 1: Flatten `(r, c)` to `r * n + c` in a DSU with union by size and merge all adjacent `1` cells. Pass 2: For every `0` cell, inspect its up to 4 neighbors, collect the unique DSU roots of neighboring `1`s into a small set, and compute `1 + sum(dsu.size[root])`. Also take the max over all existing `1` components in case no `0` exists.",
        whyItWorks:
          "Deduplicating neighboring roots ensures that if a `0` touches the same island from two different sides (e.g. top and left), that island's area is counted only once.",
        bruteForceBottleneck:
          "Repeatedly running `O(N^2)` BFS for every `0` cell wastes `O(N^4)` time.",
        eliminatedWork:
          "Computes component areas once in Pass 1 and evaluates every candidate flip in `O(1)` time (at most 4 neighbor checks) in Pass 2.",
        techniqueUsed: "Disjoint Set Union by Size + Unique Neighbor Root Aggregation",
        comparisonWithBruteForce:
          "Cuts runtime from `O(N^4)` to `O(N^2 * alpha(N^2))`, running in milliseconds for `n = 500`.",
      },
      visual: {
        title: "DSU Component Roots & Neighbor Deduplication on [[1, 0], [0, 1]]",
        caption: "Pass 1 builds size-1 roots id=0 and id=3; Pass 2 tests (0,1) and merges distinct roots {0, 3} -> 1 + 1 + 1 = 3.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 1: Union Adjacent 1s",
              statusNote: "maxExisting = 1",
              cells: [
                { label: "id=0: sz=1", highlight: "success" },
                { label: "id=3: sz=1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pass 2: Check (0,1) = 0",
              statusNote: "distinct roots = {0, 3}",
              cells: [
                { label: "left (0,0) -> root 0 (sz=1)", highlight: "accent" },
                { label: "down (1,1) -> root 3 (sz=1)", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Candidate Area at (0,1)",
              statusNote: "1 + 1 + 1 = 3",
              cells: [
                { label: "best = 3", highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          {
            label: "DSU with Size Array",
            desc: "Tracks exact component area at every root `dsu.size[find(id)]`.",
          },
          {
            label: "4-Element Unique Root Filter",
            desc: "Prevents double-counting when two neighbors of a `0` belong to the same island.",
          },
        ],
        walkthroughSteps: [
          "Pass 1 unions neighboring `1`s; here `(0,0)` (id 0) and `(1,1)` (id 3) stay size `1`.",
          "Pass 2 inspects `(0,1)`: neighbors `(0,0)` and `(1,1)` have distinct roots `0` and `3` -> `1 + 1 + 1 = 3`.",
          "Pass 2 inspects `(1,0)`: also yields `3`; final answer is `max(best, existingMax) = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize a DSU of size `n * n` with `size[i] = 1`.",
          "Pass 1: For every cell `(r, c)` with `grid[r][c] == 1`, union `r * n + c` with each in-bounds `1` neighbor `(nr, nc)`.",
          "Initialize `best = 0`; check every `1` cell `(r, c)` and update `best = max(best, dsu.size[dsu.find(r * n + c)])` (handles all-`1` grids).",
          "Pass 2: For every `0` cell `(r, c)`, gather the distinct DSU roots of its in-bounds `1` neighbors (at most 4 roots), compute `1 + sum(dsu.size[root])`, and update `best`.",
          "Return `best`.",
        ],
        pseudocode: `function largestIsland(grid):
    n = length(grid)
    dsu = DSU(n * n)
    for r in 0..n-1, c in 0..n-1:
        if grid[r][c] == 1:
            for (nr, nc) in 4-neighbors(r, c):
                if inBounds(nr, nc) and grid[nr][nc] == 1:
                    dsu.unite(r * n + c, nr * n + nc)
    best = 0
    for r in 0..n-1, c in 0..n-1:
        if grid[r][c] == 1:
            best = max(best, dsu.size[dsu.find(r * n + c)])
        else:
            roots = unique set of dsu.find(nr * n + nc) for 1-neighbors
            best = max(best, 1 + sum(dsu.size[root] for root in roots))
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    struct DSU {
        vector<int> parent, sz;
        DSU(int n) : parent(n), sz(n, 1) {
            for (int i = 0; i < n; ++i) parent[i] = i;
        }
        int find(int x) {
            return parent[x] == x ? x : parent[x] = find(parent[x]);
        }
        void unite(int u, int v) {
            int pu = find(u), pv = find(v);
            if (pu == pv) return;
            if (sz[pu] < sz[pv]) swap(pu, pv);
            parent[pv] = pu;
            sz[pu] += sz[pv];
        }
    };

public:
    int largestIsland(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        DSU dsu(n * n);
        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < n; ++c) {
                if (grid[r][c] == 0) continue;
                int id = r * n + c;
                for (int d = 0; d < 4; ++d) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 1) {
                        dsu.unite(id, nr * n + nc);
                    }
                }
            }
        }

        int best = 0;
        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < n; ++c) {
                if (grid[r][c] == 1) {
                    best = max(best, dsu.sz[dsu.find(r * n + c)]);
                    continue;
                }
                int roots[4];
                int k = 0;
                for (int d = 0; d < 4; ++d) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 1) {
                        int rt = dsu.find(nr * n + nc);
                        bool seen = false;
                        for (int i = 0; i < k; ++i) {
                            if (roots[i] == rt) {
                                seen = true;
                                break;
                            }
                        }
                        if (!seen) roots[k++] = rt;
                    }
                }
                int area = 1;
                for (int i = 0; i < k; ++i) area += dsu.sz[roots[i]];
                best = max(best, area);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class DSU {
        final int[] parent;
        final int[] size;

        DSU(int n) {
            parent = new int[n];
            size = new int[n];
            for (int i = 0; i < n; i++) {
                parent[i] = i;
                size[i] = 1;
            }
        }

        int find(int x) {
            if (parent[x] == x) return x;
            return parent[x] = find(parent[x]);
        }

        void unite(int u, int v) {
            int pu = find(u);
            int pv = find(v);
            if (pu == pv) return;
            if (size[pu] < size[pv]) {
                int tmp = pu;
                pu = pv;
                pv = tmp;
            }
            parent[pv] = pu;
            size[pu] += size[pv];
        }
    }

    public int largestIsland(int[][] grid) {
        int n = grid.length;
        DSU dsu = new DSU(n * n);
        int[] dr = {-1, 1, 0, 0};
        int[] dc = {0, 0, -1, 1};

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 0) continue;
                int id = r * n + c;
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d];
                    int nc = c + dc[d];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 1) {
                        dsu.unite(id, nr * n + nc);
                    }
                }
            }
        }

        int best = 0;
        int[] roots = new int[4];
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 1) {
                    best = Math.max(best, dsu.size[dsu.find(r * n + c)]);
                    continue;
                }
                int k = 0;
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d];
                    int nc = c + dc[d];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 1) {
                        int rt = dsu.find(nr * n + nc);
                        boolean seen = false;
                        for (int i = 0; i < k; i++) {
                            if (roots[i] == rt) {
                                seen = true;
                                break;
                            }
                        }
                        if (!seen) roots[k++] = rt;
                    }
                }
                int area = 1;
                for (int i = 0; i < k; i++) area += dsu.size[roots[i]];
                best = Math.max(best, area);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "A stack-allocated 4-element `roots` array deduplicates adjacent component roots with zero heap allocation per cell.",
          "Evaluating `dsu.sz[dsu.find(...)]` on `1` cells ensures an all-`1` grid returns `n * n` seamlessly.",
        ],
        equivalenceNote:
          "Both C++ and Java precompute island sizes via DSU by size and deduplicate up to 4 neighbor roots at each `0` cell.",
      },
      complexity: {
        time: "O(N^2 * alpha(N^2))",
        space: "O(N^2)",
        timeExplanation:
          "Both grid passes visit each of the `N^2` cells once and perform at most 4 DSU lookups/unions per cell.",
        spaceExplanation: "Allocates DSU `parent` and `size` arrays of length `N^2`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Flip Each 0 + Fresh Component BFS",
          optimized: "DSU Component Precomputation + Neighbor Root Aggregation",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^4)",
          optimized: "O(N^2 * alpha(N^2))",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N^2)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Easy to reason about with zero preprocessing.",
          optimized: "Linear-like `O(N^2)` runtime even for `500 x 500` matrices.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out (`~6e10` ops) when `n = 500`.",
          optimized: "Requires careful deduplication of adjacent island IDs.",
        },
      ],
      preferableReason:
        "Precomputing island sizes once with DSU turns every `0 -> 1` candidate evaluation into `O(1)` neighbor aggregation.",
      tradeoffNote:
        "Component-ID painting via DFS (storing `area[compId]`) achieves strict `O(N^2)` time without DSU, though DSU keeps the code uniform with other dynamic grid problems.",
    },
    takeaways: {
      keyConcept:
        "Precompute static island areas first, then evaluate each bridge `0` by summing unique adjacent component sizes plus 1.",
      algorithmicPattern: "Disjoint Set Union + Component Size Aggregation",
      commonMistakes: [
        "Summing `dsu.size[find(nbr)]` for all 4 neighbors without deduplicating roots—double-counts a single island wrapping around the `0` cell.",
        "Returning `0` when the grid contains only `1`s instead of `n * n`.",
      ],
      edgeCases: [
        "All `1`s grid (`[[1, 1], [1, 1]]`): returns `n * n`.",
        "All `0`s grid (`[[0, 0], [0, 0]]`): flipping any `0` yields `1`.",
      ],
      interviewTips: [
        "Explicitly draw a U-shaped island around a `0` cell to explain why deduplicating the 4 neighbor component IDs is critical.",
        "Mention the DFS component-painting alternative (`O(N^2)` strict) alongside DSU (`O(N^2 * alpha(N^2))`).",
      ],
      relatedProblemIds: [
        "disjoint-set-",
        "number-of-islands-ii",
        "most-stones-removed-with-same-row-or-column",
      ],
    },
  },
  {
    id: "most-stones-removed-with-same-row-or-column",
    sequenceNumber: 381,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--hard-problems-ii",
    topicTitle: "Hard Problems II",
    title: "Most stones removed with same row or column",
    difficulty: "Pro",
    topicTags: ["Graphs", "Hashing"],
    patternTags: ["Disjoint Set Union"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/most-stones-removed-with-same-row-or-column",
      leetcodeUrl:
        "https://leetcode.com/problems/most-stones-removed-with-same-row-or-column/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/most-stones-removed-same-row-column",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given `n` stones placed at distinct integer 2D coordinates `stones[i] = [x_i, y_i]`, you can remove a stone if another remaining stone shares the same row (`x_i`) or column (`y_i`). Return the maximum number of stones that can be removed.",
      inputFormat:
        "A 2D array `stones` of length `n` where `stones[i] = [x_i, y_i]`, and the integer `n`.",
      outputFormat:
        "Return a single integer equal to the maximum number of stones removable.",
      constraints: [
        "1 <= n <= 1000",
        "0 <= x[i], y[i] <= 10^4",
        "No two stones are at same position",
      ],
      examples: [
        {
          input: "n = 6, stones = [[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 2]]",
          output: "5",
          explanation:
            "All 6 stones form 1 connected row/column component, so we can repeatedly remove leaves down to 1 stone, removing 6 - 1 = 5 stones.",
        },
        {
          input: "n = 6, stones = [[0, 0], [0, 2], [1, 3], [3, 1], [3, 2], [4, 3]]",
          output: "4",
          explanation:
            "The stones form 2 connected components: {(0,0),(0,2),(3,2),(3,1)} and {(1,3),(4,3)}. Leaving 1 stone per component removes 6 - 2 = 4 stones.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxRemove(vector<vector<int>>& stones, int n)` | Java: `public int maxRemove(int[][] stones, int n)`.",
    },
    bruteForce: {
      label: "Explicit Pairwise Stone Graph + DFS Component Count",
      intuition: {
        thinking:
          "Consider an undirected graph where each stone is a vertex and two stones are connected if they share a row or column. In any connected component of `k` stones, we can pick a spanning tree and peel off leaves one by one until only 1 root stone remains.",
        coreIdea:
          "Build an explicit adjacency list over the `n` stones by comparing every pair `(i, j)` and adding an edge if `stones[i][0] == stones[j][0] || stones[i][1] == stones[j][1]`. Count connected components `C` via DFS and return `n - C`.",
        whyItWorks:
          "In a connected component of size `k`, removing leaves of its spanning tree preserves connectivity among remaining stones, leaving exactly 1 stone per component (`n - C` removals total).",
      },
      visual: {
        title: "Stone Connectivity Graph on Example 2 (2 Components)",
        caption: "Component 1 has 4 stones (3 removable); Component 2 has 2 stones (1 removable); total = 6 - 2 = 4.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 400,
          viewBoxHeight: 200,
          nodes: [
            { id: "s0", x: 60, y: 50, label: "(0,0)", highlight: "success" },
            { id: "s1", x: 165, y: 50, label: "(0,2)", highlight: "success" },
            { id: "s4", x: 165, y: 145, label: "(3,2)", highlight: "success" },
            { id: "s3", x: 60, y: 145, label: "(3,1)", highlight: "success" },
            { id: "s2", x: 315, y: 50, label: "(1,3)", highlight: "accent" },
            { id: "s5", x: 315, y: 145, label: "(4,3)", highlight: "accent" },
          ],
          edges: [
            { from: "s0", to: "s1", weight: "r=0", highlight: true },
            { from: "s1", to: "s4", weight: "c=2", highlight: true },
            { from: "s4", to: "s3", weight: "r=3", highlight: true },
            { from: "s2", to: "s5", weight: "c=3", highlight: true },
          ],
        },
        components: [
          {
            label: "Pairwise Stone Adjacency",
            desc: "Adds edge `(i, j)` whenever stone `i` and stone `j` share row `x` or column `y`.",
          },
          {
            label: "Component Subtraction",
            desc: "Answer equals `n - components` because each component retains 1 final stone.",
          },
        ],
        walkthroughSteps: [
          "Compare all `6 * 5 / 2 = 15` pairs of stones to build `adj`.",
          "DFS from `(0,0)` visits `(0,2) -> (3,2) -> (3,1)` (component 1).",
          "DFS from `(1,3)` visits `(4,3)` (component 2); return `6 - 2 = 4`.",
        ],
      },
      algorithm: {
        steps: [
          "Create an adjacency list `adj` of size `n`.",
          "For all pairs `0 <= i < j < n`, if `stones[i][0] == stones[j][0] || stones[i][1] == stones[j][1]`, add undirected edge `(i, j)`.",
          "Maintain `vis[n] = false` and `components = 0`.",
          "For each `i` from `0` to `n - 1`, if `!vis[i]`, increment `components` and run DFS from `i`.",
          "Return `n - components`.",
        ],
        pseudocode: `function maxRemove(stones, n):
    adj = graph of n nodes
    for i from 0 to n - 1:
        for j from i + 1 to n - 1:
            if stones[i][0] == stones[j][0] or stones[i][1] == stones[j][1]:
                add undirected edge (i, j)
    vis = [false]*n; components = 0
    for i from 0 to n - 1:
        if not vis[i]:
            components += 1
            dfs(i, adj, vis)
    return n - components`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int u, const vector<vector<int>>& adj, vector<bool>& vis) {
        vis[u] = true;
        for (int v : adj[u]) {
            if (!vis[v]) dfs(v, adj, vis);
        }
    }

public:
    int maxRemove(vector<vector<int>>& stones, int n) {
        vector<vector<int>> adj(n);
        for (int i = 0; i < n; ++i) {
            for (int j = i + 1; j < n; ++j) {
                if (stones[i][0] == stones[j][0] || stones[i][1] == stones[j][1]) {
                    adj[i].push_back(j);
                    adj[j].push_back(i);
                }
            }
        }

        vector<bool> vis(n, false);
        int components = 0;
        for (int i = 0; i < n; ++i) {
            if (!vis[i]) {
                ++components;
                dfs(i, adj, vis);
            }
        }
        return n - components;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void dfs(int u, List<List<Integer>> adj, boolean[] vis) {
        vis[u] = true;
        for (int v : adj.get(u)) {
            if (!vis[v]) dfs(v, adj, vis);
        }
    }

    public int maxRemove(int[][] stones, int n) {
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());

        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (stones[i][0] == stones[j][0] || stones[i][1] == stones[j][1]) {
                    adj.get(i).add(j);
                    adj.get(j).add(i);
                }
            }
        }

        boolean[] vis = new boolean[n];
        int components = 0;
        for (int i = 0; i < n; i++) {
            if (!vis[i]) {
                components++;
                dfs(i, adj, vis);
            }
        }
        return n - components;
    }
}`,
        lineByLineNotes: [
          "Each stone `i` is a vertex, so no coordinate offset or mapping is needed.",
          "Returns `n - components` directly since every non-empty component leaves 1 survivor stone.",
        ],
        equivalenceNote:
          "Both C++ and Java construct an `O(n^2)` pairwise stone graph and count connected components with DFS.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N^2)",
        timeExplanation:
          "Examines all `N * (N - 1) / 2` pairs of stones to build edges and runs DFS over up to `O(N^2)` edges.",
        spaceExplanation:
          "If all stones lie on the same row, `adj` stores `O(N^2)` edges.",
      },
    },
    optimized: {
      label: "Disjoint Set Union Bridging Row Nodes and Column Nodes",
      intuition: {
        thinking:
          "Instead of connecting stones directly to other stones (`O(N^2)` pairs), treat each row index and each column index as nodes in a bipartite DSU. Every stone `[r, c]` simply acts as an edge uniting row-node `r` and column-node `c`!",
        coreIdea:
          "Find `maxRow` and `maxCol`, then allocate a DSU of size `maxRow + maxCol + 2` where row `r` maps to `r` and column `c` maps to `c + maxRow + 1` (preventing index collisions). Union `(r, c + maxRow + 1)` for every stone and mark both nodes as active. Count distinct DSU roots among active nodes (`components`), and return `n - components`.",
        whyItWorks:
          "Two stones belong to the same connected component if and only if their row/column nodes belong to the same DSU set, because every stone connects its row to its column.",
        bruteForceBottleneck:
          "Comparing every pair of stones creates `O(N^2)` edges when many stones share a row or column.",
        eliminatedWork:
          "Reduces each stone to a single `O(alpha(R + C))` union between its row node and offset column node.",
        techniqueUsed: "Disjoint Set Union on Row-Column Bipartite Projection",
        comparisonWithBruteForce:
          "Drops time from `O(N^2)` to `O(N * alpha(R + C) + R + C)` and eliminates the `O(N^2)` adjacency matrix/list.",
      },
      visual: {
        title: "Row/Column Node DSU Projection on Example 2",
        caption: "offset = maxRow + 1 = 5; columns c map to 5 + c. Active roots {0, 6} give 2 components -> 6 - 2 = 4.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 400,
          viewBoxHeight: 220,
          nodes: [
            { id: "r0", x: 75, y: 36, label: "row 0", sub: "id=0", highlight: "success" },
            { id: "r3", x: 75, y: 98, label: "row 3", sub: "id=3", highlight: "success" },
            { id: "c0", x: 255, y: 36, label: "col 0", sub: "id=5", highlight: "success" },
            { id: "c1", x: 255, y: 98, label: "col 1", sub: "id=6", highlight: "success" },
            { id: "c2", x: 255, y: 160, label: "col 2", sub: "id=7", highlight: "success" },
            { id: "r1", x: 75, y: 175, label: "row 1", sub: "id=1", highlight: "accent" },
            { id: "r4", x: 175, y: 195, label: "row 4", sub: "id=4", highlight: "accent" },
            { id: "c3", x: 345, y: 175, label: "col 3", sub: "id=8", highlight: "accent" },
          ],
          edges: [
            { from: "r0", to: "c0", weight: "(0,0)", highlight: true },
            { from: "r0", to: "c2", weight: "(0,2)", highlight: true },
            { from: "r3", to: "c1", weight: "(3,1)", highlight: true },
            { from: "r3", to: "c2", weight: "(3,2)", highlight: true },
            { from: "r1", to: "c3", weight: "(1,3)" },
            { from: "r4", to: "c3", weight: "(4,3)" },
          ],
        },
        components: [
          {
            label: "Column Offset `maxRow + 1`",
            desc: "Maps row `r` to `[0, maxRow]` and column `c` to `[maxRow + 1, maxRow + 1 + maxCol]` cleanly.",
          },
          {
            label: "Active Node Set",
            desc: "Only rows/columns containing at least one stone are counted toward `components`.",
          },
        ],
        walkthroughSteps: [
          "Compute `maxRow = 4, maxCol = 3`, so `offset = 5` and DSU size = `9`.",
          "For each stone `[r, c]`, union `r` with `c + 5` and record both nodes in `activeNodes`.",
          "Count unique `dsu.find(node)` values among `activeNodes` -> `2` components -> return `6 - 2 = 4`.",
        ],
      },
      algorithm: {
        steps: [
          "Scan `stones` to find `maxRow` and `maxCol`; set `offset = maxRow + 1`.",
          "Initialize a DSU of size `maxRow + maxCol + 2` and a set/map `activeNodes` (or boolean array `used`).",
          "For each stone `[r, c]`, let `u = r` and `v = c + offset`; call `dsu.unite(u, v)` and mark `u` and `v` as used.",
          "Count `components` = number of used nodes `x` where `dsu.find(x) == x`.",
          "Return `n - components`.",
        ],
        pseudocode: `function maxRemove(stones, n):
    maxR = max(r for [r, c] in stones)
    maxC = max(c for [r, c] in stones)
    offset = maxR + 1
    dsu = DSU(maxR + maxC + 2)
    used = {}
    for [r, c] in stones:
        u = r; v = c + offset
        dsu.unite(u, v)
        used.add(u); used.add(v)
    components = count(x in used where dsu.find(x) == x)
    return n - components`,
      },
      code: {
        cpp: `#include <algorithm>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    struct DSU {
        vector<int> parent, sz;
        DSU(int n) : parent(n), sz(n, 1) {
            for (int i = 0; i < n; ++i) parent[i] = i;
        }
        int find(int x) {
            return parent[x] == x ? x : parent[x] = find(parent[x]);
        }
        void unite(int u, int v) {
            int pu = find(u), pv = find(v);
            if (pu == pv) return;
            if (sz[pu] < sz[pv]) swap(pu, pv);
            parent[pv] = pu;
            sz[pu] += sz[pv];
        }
    };

public:
    int maxRemove(vector<vector<int>>& stones, int n) {
        int maxRow = 0, maxCol = 0;
        for (const auto& s : stones) {
            maxRow = max(maxRow, s[0]);
            maxCol = max(maxCol, s[1]);
        }

        int offset = maxRow + 1;
        DSU dsu(maxRow + maxCol + 2);
        unordered_set<int> usedNodes;

        for (const auto& s : stones) {
            int rowNode = s[0];
            int colNode = s[1] + offset;
            dsu.unite(rowNode, colNode);
            usedNodes.insert(rowNode);
            usedNodes.insert(colNode);
        }

        int components = 0;
        for (int node : usedNodes) {
            if (dsu.find(node) == node) {
                ++components;
            }
        }
        return n - components;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class DSU {
        final int[] parent;
        final int[] size;

        DSU(int n) {
            parent = new int[n];
            size = new int[n];
            for (int i = 0; i < n; i++) {
                parent[i] = i;
                size[i] = 1;
            }
        }

        int find(int x) {
            if (parent[x] == x) return x;
            return parent[x] = find(parent[x]);
        }

        void unite(int u, int v) {
            int pu = find(u);
            int pv = find(v);
            if (pu == pv) return;
            if (size[pu] < size[pv]) {
                int tmp = pu;
                pu = pv;
                pv = tmp;
            }
            parent[pv] = pu;
            size[pu] += size[pv];
        }
    }

    public int maxRemove(int[][] stones, int n) {
        int maxRow = 0, maxCol = 0;
        for (int[] s : stones) {
            maxRow = Math.max(maxRow, s[0]);
            maxCol = Math.max(maxCol, s[1]);
        }

        int offset = maxRow + 1;
        DSU dsu = new DSU(maxRow + maxCol + 2);
        Set<Integer> usedNodes = new HashSet<>();

        for (int[] s : stones) {
            int rowNode = s[0];
            int colNode = s[1] + offset;
            dsu.unite(rowNode, colNode);
            usedNodes.add(rowNode);
            usedNodes.add(colNode);
        }

        int components = 0;
        for (int node : usedNodes) {
            if (dsu.find(node) == node) {
                components++;
            }
        }
        return n - components;
    }
}`,
        lineByLineNotes: [
          "Counting `dsu.find(node) == node` strictly over `usedNodes` ignores empty rows and empty columns that contain no stones.",
          "Using `offset = maxRow + 1` keeps row IDs `[0..maxRow]` completely disjoint from column IDs `[maxRow+1..maxRow+maxCol+1]`.",
        ],
        equivalenceNote:
          "Both C++ and Java project stones onto offset row/column DSU nodes and subtract active component roots from `n`.",
      },
      complexity: {
        time: "O(N * alpha(R + C) + R + C)",
        space: "O(N + R + C)",
        timeExplanation:
          "Allocates `R + C` DSU slots (`R = maxRow + 1`, `C = maxCol + 1`), unions `N` row-column pairs in `O(N * alpha(R + C))`, and scans `<= 2N` active nodes.",
        spaceExplanation:
          "DSU arrays take `O(R + C)` (`<= 2 * 10^4`) and `usedNodes` stores at most `2N` entries.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Explicit Pairwise Stone Graph + DFS",
          optimized: "DSU on Row & Column Node Projection",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N * alpha(R + C) + R + C)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N + R + C)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even if coordinates are unbounded (`10^9`) without offsets.",
          optimized: "Processes each stone once without `O(N^2)` edge construction.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic time and space when many stones align on rows/columns.",
          optimized: "Dense DSU array depends on `maxRow + maxCol` (use hash-DSU if coords up to `10^9`).",
        },
      ],
      preferableReason:
        "Row-column DSU projection avoids constructing `O(N^2)` stone-to-stone edges, reducing each stone to a single union.",
      tradeoffNote:
        "If coordinates reached `10^9` with `n <= 1000`, replacing the array-backed DSU with a hash-map DSU (keyed by `row` and `~col`) keeps complexity `O(N * alpha(N))`.",
    },
    takeaways: {
      keyConcept:
        "In any connected component of `k` stones sharing rows/columns, exactly `k - 1` stones can be removed, so total removals equal `n - connectedComponents`.",
      algorithmicPattern: "Disjoint Set Union (Row-Column Projection)",
      commonMistakes: [
        "Counting all `maxRow + maxCol + 2` DSU slots as components instead of only active rows/columns that hold stones.",
        "Forgetting to offset column indices (`col + maxRow + 1`), which falsely merges row `k` with column `k`.",
      ],
      edgeCases: [
        "Single stone (`n = 1`): 1 component -> `1 - 1 = 0` removals.",
        "Completely isolated stones sharing no rows or columns: `n` components -> `0` removals.",
      ],
      interviewTips: [
        "Prove why `n - components` is always achievable: build a spanning tree of each component and iteratively remove leaves, which never disconnects the remaining stones.",
        "Mention using bitwise negation `~col` (or a hash map) if coordinates can be up to `10^9`.",
      ],
      relatedProblemIds: [
        "disjoint-set-",
        "number-of-operations-to-make-network-connected",
        "accounts-merge",
      ],
    },
  },
  {
    id: "kosaraju's-algorithm",
    sequenceNumber: 382,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--additional-algorithms",
    topicTitle: "Additional Algorithms",
    title: "Kosaraju's algorithm",
    difficulty: "Pro",
    topicTags: ["Graphs"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/kosaraju's-algorithm",
      leetcodeUrl:
        "https://leetcode.com/problems/maximum-number-of-non-overlapping-substrings/discuss/766485/kosaraju-algorithm-on",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/kosarajus-algorithm",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a directed graph with `V` vertices numbered `0` to `V - 1` represented by its adjacency list `adj`, determine the number of Strongly Connected Components (SCCs), where every pair of vertices `(u, v)` in an SCC is mutually reachable.",
      inputFormat:
        "An integer `V` and a directed adjacency list `adj` of size `V` where `adj[u]` lists all vertices `v` with a directed edge `u -> v`.",
      outputFormat:
        "Return a single integer equal to the total number of Strongly Connected Components.",
      constraints: [
        "1 <= V <= 5000",
        "0 <= E <= V * (V - 1)",
        "0 <= a_i, b_i <= V - 1",
      ],
      examples: [
        {
          input: "V = 5, adj = [[2, 3], [0], [1], [4], []]",
          output: "3",
          explanation:
            "The 3 SCCs are {0, 1, 2} (cycle 0->2->1->0), {3}, and {4}.",
        },
        {
          input: "V = 8, adj = [[1], [2], [0, 3], [4], [5, 7], [6], [4, 7], []]",
          output: "4",
          explanation:
            "The 4 SCCs are {0, 1, 2}, {3}, {4, 5, 6}, and {7}.",
        },
      ],
      starterSignatureNote:
        "C++: `int kosaraju(int V, vector<int> adj[])` | Java: `public int kosaraju(int V, ArrayList<ArrayList<Integer>> adj)`.",
    },
    bruteForce: {
      label: "All-Pairs Reachability Matrix + Mutual Equivalence Grouping",
      intuition: {
        thinking:
          "By definition, two vertices `u` and `v` belong to the same Strongly Connected Component if and only if `u` can reach `v` AND `v` can reach `u`. Computing full reachability from every vertex directly reveals all SCCs.",
        coreIdea:
          "Run a DFS/BFS from every vertex `u` (`0 <= u < V`) to build a boolean matrix `reach[u][v]`. Then iterate `u` from `0` to `V - 1`: if `u` is unassigned, start a new SCC, mark `u`, and mark every `v` satisfying `reach[u][v] && reach[v][u]` as part of the same SCC.",
        whyItWorks:
          "Mutual reachability is an equivalence relation whose equivalence classes are precisely the Strongly Connected Components.",
      },
      visual: {
        title: "Mutual Reachability SCC Partition on Example 1 (V = 5)",
        caption: "{0, 1, 2} form a directed cycle; edges 0->3->4 only go one way so {3} and {4} remain singleton SCCs.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 380,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 70, y: 55, label: "0", sub: "SCC 1", highlight: "success" },
            { id: "2", x: 165, y: 40, label: "2", sub: "SCC 1", highlight: "success" },
            { id: "1", x: 115, y: 145, label: "1", sub: "SCC 1", highlight: "success" },
            { id: "3", x: 255, y: 95, label: "3", sub: "SCC 2", highlight: "accent" },
            { id: "4", x: 335, y: 95, label: "4", sub: "SCC 3", highlight: "warn" },
          ],
          edges: [
            { from: "0", to: "2", highlight: true },
            { from: "2", to: "1", highlight: true },
            { from: "1", to: "0", highlight: true },
            { from: "0", to: "3", dashed: true },
            { from: "3", to: "4", dashed: true },
          ],
        },
        components: [
          {
            label: "Reachability Table reach[V][V]",
            desc: "`reach[u][v]` is true iff a directed path exists from `u` to `v`.",
          },
          {
            label: "Mutual Equivalence Scan",
            desc: "Groups vertices `v` where `reach[u][v] && reach[v][u]` into one SCC.",
          },
        ],
        walkthroughSteps: [
          "Run DFS from each vertex `0..4` to populate `reach[0..4][0..4]`.",
          "`u=0`: vertices `0, 1, 2` satisfy `reach[0][v] && reach[v][0]` -> SCC 1.",
          "`u=3` and `u=4` only mutually reach themselves -> SCC 2 and SCC 3 -> total = `3`.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate a `V x V` boolean matrix `reach` initialized to `false`.",
          "For each source `s` from `0` to `V - 1`, run DFS/BFS on `adj` to set `reach[s][t] = true` for all reachable `t`.",
          "Initialize `assigned[V] = false` and `sccCount = 0`.",
          "For `u = 0` to `V - 1`: if `!assigned[u]`, increment `sccCount` and mark `assigned[v] = true` for all `v` where `reach[u][v] && reach[v][u]`.",
          "Return `sccCount`.",
        ],
        pseudocode: `function kosaraju(V, adj):
    reach = V x V false
    for s in 0..V-1:
        bfsFillReach(s, adj, reach[s])
    assigned = [false]*V; sccCount = 0
    for u in 0..V-1:
        if not assigned[u]:
            sccCount += 1
            for v in u..V-1:
                if reach[u][v] and reach[v][u]:
                    assigned[v] = true
    return sccCount`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    int kosaraju(int V, vector<int> adj[]) {
        vector<vector<bool>> reach(V, vector<bool>(V, false));
        for (int s = 0; s < V; ++s) {
            queue<int> q;
            reach[s][s] = true;
            q.push(s);
            while (!q.empty()) {
                int u = q.front();
                q.pop();
                for (int v : adj[u]) {
                    if (!reach[s][v]) {
                        reach[s][v] = true;
                        q.push(v);
                    }
                }
            }
        }

        vector<bool> assigned(V, false);
        int sccCount = 0;
        for (int u = 0; u < V; ++u) {
            if (!assigned[u]) {
                ++sccCount;
                for (int v = u; v < V; ++v) {
                    if (reach[u][v] && reach[v][u]) {
                        assigned[v] = true;
                    }
                }
            }
        }
        return sccCount;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int kosaraju(int V, ArrayList<ArrayList<Integer>> adj) {
        boolean[][] reach = new boolean[V][V];
        for (int s = 0; s < V; s++) {
            Queue<Integer> q = new ArrayDeque<>();
            reach[s][s] = true;
            q.offer(s);
            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : adj.get(u)) {
                    if (!reach[s][v]) {
                        reach[s][v] = true;
                        q.offer(v);
                    }
                }
            }
        }

        boolean[] assigned = new boolean[V];
        int sccCount = 0;
        for (int u = 0; u < V; u++) {
            if (!assigned[u]) {
                sccCount++;
                for (int v = u; v < V; v++) {
                    if (reach[u][v] && reach[v][u]) {
                        assigned[v] = true;
                    }
                }
            }
        }
        return sccCount;
    }
}`,
        lineByLineNotes: [
          "`reach[s][s] = true` guarantees every vertex is always mutually reachable with itself.",
          "Inner grouping scan starts at `v = u` since earlier vertices are already assigned.",
        ],
        equivalenceNote:
          "Both C++ and Java compute all-pairs BFS reachability and count equivalence classes of mutual reachability.",
      },
      complexity: {
        time: "O(V * (V + E))",
        space: "O(V^2)",
        timeExplanation:
          "Runs a full `O(V + E)` BFS from each of the `V` vertices, plus `O(V^2)` to partition mutual pairs.",
        spaceExplanation:
          "Stores the `V x V` boolean reachability matrix (`2.5 * 10^7` entries for `V = 5000`).",
      },
    },
    optimized: {
      label: "Kosaraju's Two-Pass DFS with Graph Transpose",
      intuition: {
        thinking:
          "If we run DFS in topological order of the condensation DAG (finish times descending) on the *reversed* graph, a source SCC in the original graph becomes a sink SCC in the reversed graph—so DFS cannot leak out into other SCCs!",
        coreIdea:
          "Pass 1: Run DFS on the original graph and push vertices onto a stack `st` as they finish (post-order). Transpose: reverse every edge `u -> v` into `v -> u` in `revAdj`. Pass 2: Pop vertices from `st`; for each unvisited vertex, run DFS on `revAdj` (which visits exactly one SCC) and increment `sccCount`.",
        whyItWorks:
          "The vertex finishing last in Pass 1 belongs to a source SCC of the condensation DAG. Reversing all edges turns every source SCC into a sink SCC with zero outgoing edges to other SCCs, trapping each Pass-2 DFS strictly inside one SCC.",
        bruteForceBottleneck:
          "Running `V` separate traversals costs `O(V * (V + E))` time and `O(V^2)` memory.",
        eliminatedWork:
          "Uses just two linear-time DFS passes and one graph reversal instead of `V` full-graph searches.",
        techniqueUsed: "Kosaraju's Algorithm (Finish-Time Stack + Transpose DFS)",
        comparisonWithBruteForce:
          "Improves runtime from `O(V * (V + E))` to optimal linear `O(V + E)` and drops space from `O(V^2)` to `O(V + E)`.",
      },
      visual: {
        title: "Kosaraju's Finish-Time Order & Transpose DFS on Example 1",
        caption: "Pass 1 pushes finish order [4, 3, 1, 2, 0]; Pass 2 pops 0 -> {0,2,1}? Actually on transpose 0<-1<-2<-0, then 3, then 4.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 1 DFS Finish Stack",
              statusNote: "top = last finished (0)",
              cells: [
                { label: "bottom: 4", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "accent" },
                { label: "top: 0", highlight: "success" },
              ],
            },
            {
              stepTitle: "Reverse All Edges (revAdj)",
              statusNote: "0<-2<-1<-0, 3<-0, 4<-3",
              cells: [
                { label: "SCC {0,1,2} trapped", highlight: "success" },
                { label: "3 <- 0 (blocked)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Pass 2 Pop Stack on revAdj",
              statusNote: "sccCount = 3",
              cells: [
                { label: "pop 0 -> {0,1,2}", highlight: "success" },
                { label: "pop 3 -> {3}", highlight: "accent" },
                { label: "pop 4 -> {4}", highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Finish-Time Stack",
            desc: "Orders vertices so source-component representatives sit at the top.",
          },
          {
            label: "Transpose Adjacency List",
            desc: "Reverses edge directions so Pass-2 DFS cannot escape across SCC boundaries.",
          },
        ],
        walkthroughSteps: [
          "Pass 1 DFS from `0` finishes `4`, `3`, `1`, `2`, `0`, leaving `0` on top of `st`.",
          "Build `revAdj`: `2->0, 0->1, 1->2, 3->0, 4->3`.",
          "Pass 2 pops `0` (visits `{0, 1, 2}`), skips `2, 1`, pops `3` (visits `{3}` since `0` is visited), pops `4` (visits `{4}`) -> returns `3`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `vis[V] = false` and an empty stack `st`.",
          "For every `i` from `0` to `V - 1`, if `!vis[i]`, run `dfs1(i)` which explores neighbors and pushes `i` onto `st` upon finishing.",
          "Construct `revAdj[V]` by adding `v -> u` for every directed edge `u -> v` in `adj`.",
          "Reset `vis` to `false` and set `sccCount = 0`. While `st` is non-empty, pop `u`; if `!vis[u]`, increment `sccCount` and run `dfs2(u)` on `revAdj`.",
          "Return `sccCount`.",
        ],
        pseudocode: `function kosaraju(V, adj):
    vis = [false]*V; st = empty stack
    for i in 0..V-1:
        if not vis[i]: dfsFinish(i, adj, vis, st)
    revAdj = transpose(adj)
    fill(vis, false); sccCount = 0
    while st not empty:
        u = st.pop()
        if not vis[u]:
            sccCount += 1
            dfsMark(u, revAdj, vis)
    return sccCount`,
      },
      code: {
        cpp: `#include <algorithm>
#include <stack>
#include <vector>
using namespace std;

class Solution {
private:
    void dfsFinish(int u, vector<int> adj[], vector<bool>& vis, stack<int>& st) {
        vis[u] = true;
        for (int v : adj[u]) {
            if (!vis[v]) dfsFinish(v, adj, vis, st);
        }
        st.push(u);
    }

    void dfsTranspose(int u, const vector<vector<int>>& revAdj, vector<bool>& vis) {
        vis[u] = true;
        for (int v : revAdj[u]) {
            if (!vis[v]) dfsTranspose(v, revAdj, vis);
        }
    }

public:
    int kosaraju(int V, vector<int> adj[]) {
        vector<bool> vis(V, false);
        stack<int> st;
        for (int i = 0; i < V; ++i) {
            if (!vis[i]) dfsFinish(i, adj, vis, st);
        }

        vector<vector<int>> revAdj(V);
        for (int u = 0; u < V; ++u) {
            for (int v : adj[u]) {
                revAdj[v].push_back(u);
            }
        }

        fill(vis.begin(), vis.end(), false);
        int sccCount = 0;
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (!vis[u]) {
                ++sccCount;
                dfsTranspose(u, revAdj, vis);
            }
        }
        return sccCount;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void dfsFinish(int u, ArrayList<ArrayList<Integer>> adj, boolean[] vis, Deque<Integer> st) {
        vis[u] = true;
        for (int v : adj.get(u)) {
            if (!vis[v]) dfsFinish(v, adj, vis, st);
        }
        st.push(u);
    }

    private void dfsTranspose(int u, List<List<Integer>> revAdj, boolean[] vis) {
        vis[u] = true;
        for (int v : revAdj.get(u)) {
            if (!vis[v]) dfsTranspose(v, revAdj, vis);
        }
    }

    public int kosaraju(int V, ArrayList<ArrayList<Integer>> adj) {
        boolean[] vis = new boolean[V];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < V; i++) {
            if (!vis[i]) dfsFinish(i, adj, vis, st);
        }

        List<List<Integer>> revAdj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) revAdj.add(new ArrayList<>());
        for (int u = 0; u < V; u++) {
            for (int v : adj.get(u)) {
                revAdj.get(v).add(u);
            }
        }

        Arrays.fill(vis, false);
        int sccCount = 0;
        while (!st.isEmpty()) {
            int u = st.pop();
            if (!vis[u]) {
                sccCount++;
                dfsTranspose(u, revAdj, vis);
            }
        }
        return sccCount;
    }
}`,
        lineByLineNotes: [
          "Running the Pass-1 loop over all `0..V-1` handles disconnected directed graphs properly.",
          "Using `ArrayDeque` as a stack in Java (`push`/`pop`) avoids synchronized `java.util.Stack` overhead.",
        ],
        equivalenceNote:
          "Both C++ and Java execute Kosaraju's two-pass DFS with finish-time stack and explicit transpose adjacency list.",
      },
      complexity: {
        time: "O(V + E)",
        space: "O(V + E)",
        timeExplanation:
          "Pass-1 DFS, transpose graph construction, and Pass-2 DFS each inspect every vertex and edge once in `O(V + E)` time.",
        spaceExplanation:
          "Stores the transpose adjacency list `revAdj` (`O(V + E)`), plus `vis` and finish stack (`O(V)`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "All-Pairs Reachability Matrix + Grouping",
          optimized: "Kosaraju's Two-Pass DFS + Transpose Graph",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(V * (V + E))",
          optimized: "O(V + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V^2)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly checks the definition of mutual reachability.",
          optimized: "Linear time and space; naturally produces SCCs in topological condensation order.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Cubic on dense graphs (`5000^3`) and uses `V^2` memory.",
          optimized: "Requires building the reversed graph and two DFS passes.",
        },
      ],
      preferableReason:
        "Kosaraju's algorithm finds all Strongly Connected Components in optimal `O(V + E)` time and space.",
      tradeoffNote:
        "Tarjan's single-pass SCC algorithm (`tin`/`low` + stack) avoids building `revAdj` and runs in one DFS pass, while Kosaraju's is often easier to derive and recall in interviews.",
    },
    takeaways: {
      keyConcept:
        "Sorting vertices by descending DFS finish time and traversing the transposed graph isolates each SCC as a sink component.",
      algorithmicPattern: "Kosaraju's SCC / Two-Pass DFS",
      commonMistakes: [
        "Running Pass-2 DFS in finish-time order on the *original* graph instead of the *transposed* graph—which leaks across outgoing condensation edges.",
        "Forgetting to reset the `vis` array between Pass 1 and Pass 2.",
      ],
      edgeCases: [
        "Directed Acyclic Graph (DAG): every vertex is its own SCC, returning `V`.",
        "Disconnected components or isolated vertices (`E = 0`): outer loop over `0..V-1` handles all components.",
      ],
      interviewTips: [
        "Explain the condensation DAG intuition: reversing edges turns source SCCs (highest finish time) into sink SCCs.",
        "Note that Kosaraju's Pass 2 naturally outputs SCCs in topological order of the condensation DAG.",
      ],
      relatedProblemIds: [
        "bridges-in-graph",
        "articulation-point-in-graph",
        "topological-sort-or-kahns-algorithm",
      ],
    },
  },
  {
    id: "bridges-in-graph",
    sequenceNumber: 383,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--additional-algorithms",
    topicTitle: "Additional Algorithms",
    title: "Bridges in graph",
    difficulty: "Pro",
    topicTags: ["Graphs"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/bridges-in-graph",
      leetcodeUrl: "https://leetcode.com/problems/critical-connections-in-a-network/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/bridges-in-graph-tarjan-algorithm",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an undirected connected graph with `V` vertices (`0` to `V - 1`) and `E` edges `[a_i, b_i]`, find all bridges (critical connections)—edges whose removal disconnects the graph into more components. Return the bridges in any order.",
      inputFormat:
        "An integer `V` and an edge list `E` where each element `[a, b]` represents an undirected edge between `a` and `b`.",
      outputFormat:
        "Return a list of `[u, v]` pairs containing every bridge edge in any order.",
      constraints: [
        "2 <= V, E <= 10^4",
        "0 <= a_i, b_i <= V - 1",
      ],
      examples: [
        {
          input: "V = 4, E = [[0, 1], [1, 2], [2, 0], [1, 3]]",
          output: "[[1, 3]]",
          explanation:
            "Edges inside cycle (0-1-2) have alternate paths; removing [1, 3] isolates vertex 3, so [1, 3] is the only bridge.",
        },
        {
          input: "V = 3, E = [[0, 1], [1, 2], [2, 0]]",
          output: "[]",
          explanation:
            "Every edge lies on the 3-cycle, so removing any single edge still leaves all vertices connected.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> criticalConnections(int V, vector<vector<int>>& E)` | Java: `public List<List<Integer>> criticalConnections(int V, List<List<Integer>> E)`.",
    },
    bruteForce: {
      label: "Remove Each Edge One by One and Test Connectivity via BFS",
      intuition: {
        thinking:
          "By definition, an edge `(u, v)` is a bridge if and only if removing it leaves `v` unreachable from `u` in the remaining graph.",
        coreIdea:
          "Build an adjacency list storing `(neighbor, edgeIndex)`. For each edge `idx` from `0` to `E.size() - 1` connecting `(u, v)`, run a BFS from `u` while skipping edge `idx`. If `v` is never reached, `[u, v]` is a bridge.",
        whyItWorks:
          "If another path between `u` and `v` exists without edge `idx`, the graph stays connected upon removing `idx`; otherwise removing `idx` splits `u` and `v` into separate components.",
      },
      visual: {
        title: "Edge-Removal Connectivity Test on Example 1",
        caption: "Cycle edges (0,1), (1,2), (2,0) keep endpoints reachable when removed; removing [1,3] leaves 3 unreachable from 1.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 360,
          viewBoxHeight: 190,
          nodes: [
            { id: "0", x: 75, y: 45, label: "0", highlight: "accent" },
            { id: "1", x: 185, y: 95, label: "1", highlight: "warn" },
            { id: "2", x: 75, y: 145, label: "2", highlight: "accent" },
            { id: "3", x: 300, y: 95, label: "3", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1" },
            { from: "1", to: "2" },
            { from: "2", to: "0" },
            { from: "1", to: "3", weight: "BRIDGE", highlight: true, dashed: true },
          ],
        },
        components: [
          {
            label: "Edge-Indexed Adjacency List",
            desc: "Stores `(nbr, edgeIdx)` so removing a specific edge skips only that edge index (even with parallel edges).",
          },
          {
            label: "Reachability Check",
            desc: "BFS from `u` halts immediately once `v` is reached (non-bridge) or queue empties (bridge).",
          },
        ],
        walkthroughSteps: [
          "Skip edge `0 ([0,1])`: BFS from `0` reaches `1` via `0 -> 2 -> 1` -> not a bridge.",
          "Repeat for `[1,2]` and `[2,0]`: alternate paths exist -> not bridges.",
          "Skip edge `3 ([1,3])`: BFS from `1` visits `{1, 0, 2}` and never reaches `3` -> add `[1, 3]`.",
        ],
      },
      algorithm: {
        steps: [
          "Build `adj[V]` containing pairs `(neighbor, edgeIndex)` for every edge `idx` in `E`.",
          "For `idx` from `0` to `E.size() - 1`, let `u = E[idx][0], v = E[idx][1]`.",
          "Run BFS starting at `u` without traversing edge `idx`.",
          "If `v` is not visited when BFS finishes, append `[u, v]` to `bridges`.",
        ],
        pseudocode: `function criticalConnections(V, E):
    adj = adjacency list of (nbr, edgeIdx)
    bridges = []
    for idx from 0 to length(E) - 1:
        [u, v] = E[idx]
        if not canReachSkippingEdge(u, v, idx, adj, V):
            bridges.append([u, v])
    return bridges`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    bool canReach(int src, int dst, int skipIdx, int V,
                  const vector<vector<pair<int, int>>>& adj) {
        vector<bool> vis(V, false);
        queue<int> q;
        vis[src] = true;
        q.push(src);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            if (u == dst) return true;
            for (const auto& [v, idx] : adj[u]) {
                if (idx != skipIdx && !vis[v]) {
                    vis[v] = true;
                    q.push(v);
                }
            }
        }
        return false;
    }

public:
    vector<vector<int>> criticalConnections(int V, vector<vector<int>>& E) {
        vector<vector<pair<int, int>>> adj(V);
        for (int i = 0; i < static_cast<int>(E.size()); ++i) {
            adj[E[i][0]].emplace_back(E[i][1], i);
            adj[E[i][1]].emplace_back(E[i][0], i);
        }

        vector<vector<int>> bridges;
        for (int i = 0; i < static_cast<int>(E.size()); ++i) {
            if (!canReach(E[i][0], E[i][1], i, V, adj)) {
                bridges.push_back({E[i][0], E[i][1]});
            }
        }
        return bridges;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean canReach(int src, int dst, int skipIdx, int V, List<List<int[]>> adj) {
        boolean[] vis = new boolean[V];
        Queue<Integer> q = new ArrayDeque<>();
        vis[src] = true;
        q.offer(src);
        while (!q.isEmpty()) {
            int u = q.poll();
            if (u == dst) return true;
            for (int[] edge : adj.get(u)) {
                int v = edge[0], idx = edge[1];
                if (idx != skipIdx && !vis[v]) {
                    vis[v] = true;
                    q.offer(v);
                }
            }
        }
        return false;
    }

    public List<List<Integer>> criticalConnections(int V, List<List<Integer>> E) {
        List<List<int[]>> adj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < E.size(); i++) {
            int u = E.get(i).get(0);
            int v = E.get(i).get(1);
            adj.get(u).add(new int[]{v, i});
            adj.get(v).add(new int[]{u, i});
        }

        List<List<Integer>> bridges = new ArrayList<>();
        for (int i = 0; i < E.size(); i++) {
            int u = E.get(i).get(0);
            int v = E.get(i).get(1);
            if (!canReach(u, v, i, V, adj)) {
                bridges.add(Arrays.asList(u, v));
            }
        }
        return bridges;
    }
}`,
        lineByLineNotes: [
          "Skipping by edge index `i` rather than node pair `(u, v)` handles parallel multi-edges accurately.",
          "Returning `true` immediately when `u == dst` cuts short non-bridge searches.",
        ],
        equivalenceNote:
          "Both C++ and Java test each edge index by running BFS reachability between its endpoints with that edge excluded.",
      },
      complexity: {
        time: "O(E * (V + E))",
        space: "O(V + E)",
        timeExplanation:
          "Performs up to `E` BFS traversals (`<= 10^4 * 2 * 10^4 = 2 * 10^8` operations worst-case).",
        spaceExplanation: "Adjacency list and BFS `vis` array take `O(V + E)` space.",
      },
    },
    optimized: {
      label: "Tarjan's Bridge-Finding DFS (Discovery & Low-Link Times)",
      intuition: {
        thinking:
          "During a single DFS, an edge `(u, v)` in the DFS spanning tree is a bridge if and only if NO node in `v`'s subtree has a back-edge reaching `u` or any ancestor above `u`.",
        coreIdea:
          "Maintain discovery timestamp `tin[u]` and low-link time `low[u]` (the earliest `tin` reachable from `u`'s subtree via at most one back-edge). For each DFS tree edge `u -> v`, update `low[u] = min(low[u], low[v])`; if `low[v] > tin[u]`, then `[u, v]` cannot be bypassed and is a bridge.",
        whyItWorks:
          "`low[v] > tin[u]` proves the entire subtree rooted at `v` has zero back-edges climbing to `u` or any earlier node, so cutting `(u, v)` leaves `v`'s subtree completely isolated.",
        bruteForceBottleneck:
          "Running a separate `O(V + E)` BFS for each of the `E` edges takes `O(E * (V + E))` time.",
        eliminatedWork:
          "Evaluates back-edge bypasses for all `E` edges simultaneously in a single `O(V + E)` DFS traversal.",
        techniqueUsed: "Tarjan's Bridge Algorithm (tin / low arrays)",
        comparisonWithBruteForce:
          "Reduces runtime from `O(E * (V + E))` to optimal linear `O(V + E)`.",
      },
      visual: {
        title: "Tarjan's tin / low Values on Example 1",
        caption: "Back-edge (2, 0) pulls low[2]=1 and low[1]=1; subtree at 3 has tin=4, low=4 > tin[1]=2 -> [1, 3] is a bridge.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 380,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 70, y: 50, label: "0", sub: "tin=1, low=1", highlight: "accent" },
            { id: "1", x: 185, y: 95, label: "1", sub: "tin=2, low=1", highlight: "warn" },
            { id: "2", x: 70, y: 145, label: "2", sub: "tin=3, low=1", highlight: "accent" },
            { id: "3", x: 315, y: 95, label: "3", sub: "tin=4, low=4", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1" },
            { from: "1", to: "2" },
            { from: "2", to: "0", weight: "back-edge", dashed: true },
            { from: "1", to: "3", weight: "4 > 2", highlight: true },
          ],
        },
        components: [
          {
            label: "tin[u] (Entry Time)",
            desc: "Strictly increasing timestamp assigned on first DFS visit to node `u`.",
          },
          {
            label: "low[u] (Lowest Reachable tin)",
            desc: "Tracks earliest ancestor reachable from `u`'s subtree without reusing the incoming parent edge.",
          },
        ],
        walkthroughSteps: [
          "DFS `0 (1,1) -> 1 (2,2) -> 2 (3,3)`; back-edge `2 -> 0` lowers `low[2] = min(3, 1) = 1`.",
          "DFS explores `1 -> 3 (4,4)`: `3` returns `low[3] = 4 > tin[1] = 2`, recording bridge `[1, 3]`.",
          "Return to `1` from `2`: `low[1] = min(2, 1) = 1`; `low[1] == tin[0]` so `(0,1)` is not a bridge.",
        ],
      },
      algorithm: {
        steps: [
          "Build adjacency list `adj[V]` storing `(neighbor, edgeIdx)` pairs.",
          "Initialize `vis[V] = false`, `tin[V]`, `low[V]`, `timer = 1`, and `bridges = []`.",
          "In `dfs(u, parentEdgeIdx)`: mark `vis[u] = true`, set `tin[u] = low[u] = timer++`.",
          "For each `(v, eIdx)` in `adj[u]`: skip if `eIdx == parentEdgeIdx`. If `vis[v]`, set `low[u] = min(low[u], tin[v])`. Otherwise recurse `dfs(v, eIdx)`, set `low[u] = min(low[u], low[v])`, and if `low[v] > tin[u]`, append `[u, v]` to `bridges`.",
          "Loop `0..V-1` to invoke `dfs` on any unvisited component and return `bridges`.",
        ],
        pseudocode: `function criticalConnections(V, E):
    adj = adjacency list of (nbr, edgeIdx)
    vis = [false]*V; tin = [0]*V; low = [0]*V; timer = 1
    bridges = []
    function dfs(u, parentEdge):
        vis[u] = true; tin[u] = low[u] = timer++
        for (v, eIdx) in adj[u]:
            if eIdx == parentEdge: continue
            if vis[v]:
                low[u] = min(low[u], tin[v])
            else:
                dfs(v, eIdx)
                low[u] = min(low[u], low[v])
                if low[v] > tin[u]:
                    bridges.append([u, v])
    for i in 0..V-1:
        if not vis[i]: dfs(i, -1)
    return bridges`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int u, int parentEdge, int& timer,
             const vector<vector<pair<int, int>>>& adj,
             vector<bool>& vis, vector<int>& tin, vector<int>& low,
             vector<vector<int>>& bridges) {
        vis[u] = true;
        tin[u] = low[u] = timer++;

        for (const auto& [v, eIdx] : adj[u]) {
            if (eIdx == parentEdge) continue;
            if (vis[v]) {
                low[u] = min(low[u], tin[v]);
            } else {
                dfs(v, eIdx, timer, adj, vis, tin, low, bridges);
                low[u] = min(low[u], low[v]);
                if (low[v] > tin[u]) {
                    bridges.push_back({u, v});
                }
            }
        }
    }

public:
    vector<vector<int>> criticalConnections(int V, vector<vector<int>>& E) {
        vector<vector<pair<int, int>>> adj(V);
        for (int i = 0; i < static_cast<int>(E.size()); ++i) {
            adj[E[i][0]].emplace_back(E[i][1], i);
            adj[E[i][1]].emplace_back(E[i][0], i);
        }

        vector<bool> vis(V, false);
        vector<int> tin(V, 0), low(V, 0);
        vector<vector<int>> bridges;
        int timer = 1;

        for (int i = 0; i < V; ++i) {
            if (!vis[i]) {
                dfs(i, -1, timer, adj, vis, tin, low, bridges);
            }
        }
        return bridges;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int timer = 1;

    private void dfs(int u, int parentEdge, List<List<int[]>> adj,
                     boolean[] vis, int[] tin, int[] low, List<List<Integer>> bridges) {
        vis[u] = true;
        tin[u] = low[u] = timer++;

        for (int[] edge : adj.get(u)) {
            int v = edge[0], eIdx = edge[1];
            if (eIdx == parentEdge) continue;
            if (vis[v]) {
                low[u] = Math.min(low[u], tin[v]);
            } else {
                dfs(v, eIdx, adj, vis, tin, low, bridges);
                low[u] = Math.min(low[u], low[v]);
                if (low[v] > tin[u]) {
                    bridges.add(Arrays.asList(u, v));
                }
            }
        }
    }

    public List<List<Integer>> criticalConnections(int V, List<List<Integer>> E) {
        List<List<int[]>> adj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < E.size(); i++) {
            int u = E.get(i).get(0);
            int v = E.get(i).get(1);
            adj.get(u).add(new int[]{v, i});
            adj.get(v).add(new int[]{u, i});
        }

        boolean[] vis = new boolean[V];
        int[] tin = new int[V];
        int[] low = new int[V];
        List<List<Integer>> bridges = new ArrayList<>();
        timer = 1;

        for (int i = 0; i < V; i++) {
            if (!vis[i]) {
                dfs(i, -1, adj, vis, tin, low, bridges);
            }
        }
        return bridges;
    }
}`,
        lineByLineNotes: [
          "Tracking `parentEdge` index instead of `parent` vertex ensures parallel edges are NOT skipped as the parent edge, so multi-edges are never falsely reported as bridges.",
          "Back-edges update `low[u] = min(low[u], tin[v])` (using `tin[v]`, never `low[v]`, though for bridges both work; keeping `tin[v]` is canonical across Tarjan algorithms).",
        ],
        equivalenceNote:
          "Both C++ and Java execute Tarjan's DFS with `parentEdge` tracking and strict `low[v] > tin[u]` bridge detection.",
      },
      complexity: {
        time: "O(V + E)",
        space: "O(V + E)",
        timeExplanation:
          "Builds `adj` in `O(V + E)` and visits every vertex and edge once in a single DFS.",
        spaceExplanation:
          "Adjacency list takes `O(V + E)`, while `vis`, `tin`, `low`, and recursion stack take `O(V)`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Remove Each Edge + BFS Reachability",
          optimized: "Tarjan's Single-Pass DFS (tin / low)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(E * (V + E))",
          optimized: "O(V + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V + E)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mirrors the definition of a bridge.",
          optimized: "Optimal linear time `O(V + E)` in a single pass.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Slow on large graphs with `10^4` edges.",
          optimized: "Requires careful distinction between tree edges, back-edges, and parent edges.",
        },
      ],
      preferableReason:
        "Tarjan's algorithm identifies all bridges in one `O(V + E)` DFS pass using `tin` and `low` timestamps.",
      tradeoffNote:
        "For `V = 10^4`, recursive DFS depth stays within typical stack limits; in ultra-constrained environments, an explicit stack can replace recursion.",
    },
    takeaways: {
      keyConcept:
        "Tree edge `(u, v)` is a bridge iff `low[v] > tin[u]`, meaning `v`'s subtree has no back-edge reaching `u` or higher.",
      algorithmicPattern: "Tarjan's Bridge Algorithm (DFS Discovery & Low-Link)",
      commonMistakes: [
        "Checking `low[v] >= tin[u]` (which detects articulation points, NOT bridges—equality means `v` can still reach `u` via a cycle!).",
        "Skipping `parent` vertex instead of `parentEdge` index when parallel edges exist.",
      ],
      edgeCases: [
        "Cycle graph (`[[0,1],[1,2],[2,0]]`): returns empty list `[]`.",
        "Single edge (`V = 2, E = [[0,1]]`): returns `[[0, 1]]`.",
      ],
      interviewTips: [
        "Clearly state why the condition is strict `low[v] > tin[u]` for bridges vs `low[v] >= tin[u]` for articulation points.",
        "Reset `timer` inside the method (not just as a class field default) so repeated test calls on the same `Solution` instance stay clean.",
      ],
      relatedProblemIds: [
        "articulation-point-in-graph",
        "kosaraju's-algorithm",
        "detect-a-cycle-in-an-undirected-graph",
      ],
    },
  },
  {
    id: "articulation-point-in-graph",
    sequenceNumber: 384,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--additional-algorithms",
    topicTitle: "Additional Algorithms",
    title: "Articulation point in graph",
    difficulty: "Pro",
    topicTags: ["Graphs"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/articulation-point-in-graph",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/articulation-points-in-graph",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an undirected graph (possibly disconnected and possibly containing self-loops) with `V` vertices (`0` to `V - 1`) and adjacency list `adj`, find all articulation points—vertices whose removal (along with their incident edges) increases the number of connected components. Return them in ascending order, or `[-1]` if none exist.",
      inputFormat:
        "An integer `n` (`V`) and an adjacency list `adj` of size `n` describing undirected edges.",
      outputFormat:
        "Return a sorted list of articulation point indices in ascending order, or `[-1]` if the graph has no articulation points.",
      constraints: [
        "1 <= V, E <= 10^4",
        "0-based indexing from 0 to V - 1",
        "Self-loops or disconnected components may exist",
      ],
      examples: [
        {
          input:
            "V = 7, adj = [[1, 2, 3], [0], [0, 3, 4, 5], [2, 0], [2, 6], [2, 6], [4, 5]]",
          output: "[0, 2]",
          explanation:
            "Removing vertex 0 disconnects {1} from {2, 3, 4, 5, 6}; removing vertex 2 disconnects {4, 5, 6} from {0, 1, 3}.",
        },
        {
          input: "V = 5, adj = [[1], [0, 4], [3, 4], [2, 4], [1, 2, 3]]",
          output: "[1, 4]",
          explanation:
            "Removing 1 isolates {0}, and removing 4 disconnects {0, 1} from {2, 3}.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> articulationPoints(int n, vector<int>adj[])` | Java: `public ArrayList<Integer> articulationPoints(int n, ArrayList<ArrayList<Integer>> adj)`.",
    },
    bruteForce: {
      label: "Remove Each Vertex and Recount Connected Components",
      intuition: {
        thinking:
          "By definition, vertex `skip` is an articulation point if deleting `skip` leaves strictly more connected components than the original graph had.",
        coreIdea:
          "First count `baseComp`, the number of connected components in the full graph via BFS. Then for each vertex `skip` from `0` to `n - 1`, count `afterComp` over all vertices `u != skip` (ignoring edges touching `skip`). If `afterComp > baseComp`, record `skip`.",
        whyItWorks:
          "Directly simulates removing each vertex: isolated vertices leave `baseComp - 1` components (not greater), while true cut vertices split their component into two or more pieces (`afterComp > baseComp`).",
      },
      visual: {
        title: "Vertex Deletion Test on Example 1 (V = 7)",
        caption: "Original graph has 1 component; deleting node 0 leaves 2 components ({1} and {2..6}), deleting node 2 leaves 2 ({0,1,3} and {4,5,6}).",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 400,
          viewBoxHeight: 200,
          nodes: [
            { id: "1", x: 55, y: 100, label: "1", highlight: "accent" },
            { id: "0", x: 135, y: 60, label: "0", sub: "CUT", highlight: "warn" },
            { id: "3", x: 135, y: 145, label: "3", highlight: "accent" },
            { id: "2", x: 230, y: 100, label: "2", sub: "CUT", highlight: "warn" },
            { id: "4", x: 310, y: 50, label: "4", highlight: "success" },
            { id: "5", x: 310, y: 150, label: "5", highlight: "success" },
            { id: "6", x: 370, y: 100, label: "6", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1" },
            { from: "0", to: "2" },
            { from: "0", to: "3" },
            { from: "2", to: "3" },
            { from: "2", to: "4" },
            { from: "2", to: "5" },
            { from: "4", to: "6" },
            { from: "5", to: "6" },
          ],
        },
        components: [
          {
            label: "Baseline Component Count",
            desc: "Counts initial connected components (`baseComp = 1`) before any deletion.",
          },
          {
            label: "Per-Vertex Deletion BFS",
            desc: "Marks `skip` as pre-visited and counts remaining components (`afterComp`).",
          },
        ],
        walkthroughSteps: [
          "Count `baseComp = 1` across `0..6`.",
          "Test `skip = 0`: BFS finds `{1}` and `{2,3,4,5,6}` -> `afterComp = 2 > 1` -> `0` is an articulation point.",
          "Test `skip = 2`: BFS finds `{0,1,3}` and `{4,5,6}` -> `afterComp = 2 > 1` -> `2` is an articulation point; return `[0, 2]`.",
        ],
      },
      algorithm: {
        steps: [
          "Write helper `countComponents(n, adj, skip)` that sets `vis[skip] = true` (if `skip != -1`) and runs BFS from each unvisited vertex `0..n-1` to return component count.",
          "Compute `baseComp = countComponents(n, adj, -1)`.",
          "For `skip` from `0` to `n - 1`: if `countComponents(n, adj, skip) > baseComp`, append `skip` to `ans`.",
          "If `ans` is empty, return `[-1]`; otherwise return `ans` (already in ascending order).",
        ],
        pseudocode: `function articulationPoints(n, adj):
    baseComp = countComponents(n, adj, -1)
    ans = []
    for skip from 0 to n - 1:
        if countComponents(n, adj, skip) > baseComp:
            ans.append(skip)
    return ans empty ? [-1] : ans`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
private:
    int countComponents(int n, vector<int> adj[], int skip) {
        vector<bool> vis(n, false);
        if (skip != -1) vis[skip] = true;
        int comps = 0;
        for (int i = 0; i < n; ++i) {
            if (!vis[i]) {
                ++comps;
                queue<int> q;
                vis[i] = true;
                q.push(i);
                while (!q.empty()) {
                    int u = q.front();
                    q.pop();
                    for (int v : adj[u]) {
                        if (!vis[v]) {
                            vis[v] = true;
                            q.push(v);
                        }
                    }
                }
            }
        }
        return comps;
    }

public:
    vector<int> articulationPoints(int n, vector<int> adj[]) {
        int baseComp = countComponents(n, adj, -1);
        vector<int> ans;
        for (int i = 0; i < n; ++i) {
            if (countComponents(n, adj, i) > baseComp) {
                ans.push_back(i);
            }
        }
        if (ans.empty()) return {-1};
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int countComponents(int n, ArrayList<ArrayList<Integer>> adj, int skip) {
        boolean[] vis = new boolean[n];
        if (skip != -1) vis[skip] = true;
        int comps = 0;
        for (int i = 0; i < n; i++) {
            if (!vis[i]) {
                comps++;
                Queue<Integer> q = new ArrayDeque<>();
                vis[i] = true;
                q.offer(i);
                while (!q.isEmpty()) {
                    int u = q.poll();
                    for (int v : adj.get(u)) {
                        if (!vis[v]) {
                            vis[v] = true;
                            q.offer(v);
                        }
                    }
                }
            }
        }
        return comps;
    }

    public ArrayList<Integer> articulationPoints(int n, ArrayList<ArrayList<Integer>> adj) {
        int baseComp = countComponents(n, adj, -1);
        ArrayList<Integer> ans = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (countComponents(n, adj, i) > baseComp) {
                ans.add(i);
            }
        }
        if (ans.isEmpty()) ans.add(-1);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Setting `vis[skip] = true` logically deletes `skip` and all edges incident to it in `O(1)` without mutating `adj`.",
          "Self-loops `v == u` are skipped naturally because `vis[u]` is already `true`.",
        ],
        equivalenceNote:
          "Both C++ and Java count components before and after hiding each vertex `i`, returning `[-1]` when none qualify.",
      },
      complexity: {
        time: "O(V * (V + E))",
        space: "O(V)",
        timeExplanation:
          "Runs `V + 1` full-graph BFS traversals, each taking `O(V + E)` time (`10^4 * 2 * 10^4` worst case).",
        spaceExplanation: "Only `vis` and the BFS queue of size `O(V)` are needed.",
      },
    },
    optimized: {
      label: "Tarjan's Articulation-Point DFS (tin / low + Root Child Rule)",
      intuition: {
        thinking:
          "Removing a non-root DFS vertex `u` disconnects at least one child subtree `v` if `v` cannot climb strictly above `u` via any back-edge (`low[v] >= tin[u]`). Meanwhile, a DFS root disconnects the graph if and only if it has more than one independent DFS child subtree.",
        coreIdea:
          "Run Tarjan's DFS tracking `tin[u]`, `low[u]`, and `mark[u]`. For each unvisited neighbor `v`, increment `child`, recurse, update `low[u] = min(low[u], low[v])`, and if `low[v] >= tin[u] && parent != -1`, set `mark[u] = true`. For already-visited `v != parent`, set `low[u] = min(low[u], tin[v])` (using `tin[v]`, not `low[v]`!). After exploring `u`, if `parent == -1 && child > 1`, set `mark[u] = true`.",
        whyItWorks:
          "Unlike bridges, reaching `u` itself (`low[v] == tin[u]`) does NOT save `v` when `u` is deleted—`v` must reach an ancestor strictly above `u`. Using `tin[v]` on back-edges prevents `low[u]` from borrowing paths that pass through a deleted node.",
        bruteForceBottleneck:
          "Re-running BFS `V` times for each deleted vertex costs `O(V * (V + E))` time.",
        eliminatedWork:
          "Identifies all articulation points across all components in a single `O(V + E)` DFS traversal.",
        techniqueUsed: "Tarjan's Articulation Point Algorithm",
        comparisonWithBruteForce:
          "Improves runtime from `O(V * (V + E))` to optimal linear `O(V + E)`.",
      },
      visual: {
        title: "Tarjan's Articulation Check on Example 1 (Root = 0)",
        caption: "Root 0 has child=2 ({1} and {2,3,..}), so mark[0]=1; node 2 has child 4 with low[4]=tin[2]=3, so mark[2]=1.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 400,
          viewBoxHeight: 205,
          nodes: [
            { id: "0", x: 115, y: 40, label: "0", sub: "tin=1, root ch=2", highlight: "warn" },
            { id: "1", x: 55, y: 120, label: "1", sub: "tin=2, low=2", highlight: "accent" },
            { id: "2", x: 205, y: 110, label: "2", sub: "tin=3, low=1", highlight: "warn" },
            { id: "3", x: 115, y: 175, label: "3", sub: "tin=4, low=1", highlight: "accent" },
            { id: "4", x: 300, y: 55, label: "4", sub: "tin=5, low=3", highlight: "success" },
            { id: "6", x: 365, y: 110, label: "6", sub: "tin=6, low=3", highlight: "success" },
            { id: "5", x: 300, y: 170, label: "5", sub: "tin=7, low=3", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1" },
            { from: "0", to: "2" },
            { from: "2", to: "3" },
            { from: "3", to: "0", weight: "back", dashed: true },
            { from: "2", to: "4", highlight: true },
            { from: "4", to: "6" },
            { from: "6", to: "5" },
            { from: "5", to: "2", weight: "back to 2", dashed: true },
          ],
        },
        components: [
          {
            label: "Boolean Mark Array",
            desc: "Prevents duplicate entries when a vertex satisfies `low[v] >= tin[u]` for multiple children, and yields sorted order automatically.",
          },
          {
            label: "Root vs Non-Root Rule",
            desc: "Non-root `u` needs `low[v] >= tin[u]`; root needs `child > 1`.",
          },
        ],
        walkthroughSteps: [
          "Start DFS at `0`: first child `1` returns without reaching `0`'s other neighbors (`child = 1`).",
          "Second child `2` explores `3` (back-edge to `0`) and cycle `4-6-5` (back-edge to `2`, so `low[4] = 3 >= tin[2] = 3` -> `mark[2] = true`).",
          "Back at root `0`: `child == 2 > 1`, so `mark[0] = true`; collect marked indices -> `[0, 2]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `vis[n] = false`, `mark[n] = false`, `tin[n]`, `low[n]`, and `timer = 1`.",
          "In `dfs(u, parent)`: mark `vis[u] = true`, set `tin[u] = low[u] = timer++`, and `child = 0`.",
          "For each neighbor `v` in `adj[u]`: if `v == parent || v == u`, continue.",
          "If `vis[v]`, set `low[u] = min(low[u], tin[v])`. Else increment `child`, call `dfs(v, u)`, set `low[u] = min(low[u], low[v])`, and if `low[v] >= tin[u] && parent != -1`, set `mark[u] = true`.",
          "After the neighbor loop, if `parent == -1 && child > 1`, set `mark[u] = true`. Finally collect all `i` with `mark[i] == true` in ascending order, or `[-1]` if empty.",
        ],
        pseudocode: `function articulationPoints(n, adj):
    vis = [false]*n; mark = [false]*n; tin = [0]*n; low = [0]*n; timer = 1
    function dfs(u, parent):
        vis[u] = true; tin[u] = low[u] = timer++; child = 0
        for v in adj[u]:
            if v == parent or v == u: continue
            if vis[v]:
                low[u] = min(low[u], tin[v])
            else:
                child += 1
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if low[v] >= tin[u] and parent != -1:
                    mark[u] = true
        if parent == -1 and child > 1:
            mark[u] = true
    for i in 0..n-1:
        if not vis[i]: dfs(i, -1)
    res = [i for i in 0..n-1 if mark[i]]
    return res empty ? [-1] : res`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int u, int parent, int& timer, vector<int> adj[],
             vector<bool>& vis, vector<int>& tin, vector<int>& low,
             vector<bool>& mark) {
        vis[u] = true;
        tin[u] = low[u] = timer++;
        int child = 0;

        for (int v : adj[u]) {
            if (v == parent || v == u) continue;
            if (vis[v]) {
                low[u] = min(low[u], tin[v]);
            } else {
                ++child;
                dfs(v, u, timer, adj, vis, tin, low, mark);
                low[u] = min(low[u], low[v]);
                if (low[v] >= tin[u] && parent != -1) {
                    mark[u] = true;
                }
            }
        }
        if (parent == -1 && child > 1) {
            mark[u] = true;
        }
    }

public:
    vector<int> articulationPoints(int n, vector<int> adj[]) {
        vector<bool> vis(n, false), mark(n, false);
        vector<int> tin(n, 0), low(n, 0);
        int timer = 1;

        for (int i = 0; i < n; ++i) {
            if (!vis[i]) {
                dfs(i, -1, timer, adj, vis, tin, low, mark);
            }
        }

        vector<int> ans;
        for (int i = 0; i < n; ++i) {
            if (mark[i]) ans.push_back(i);
        }
        if (ans.empty()) return {-1};
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int timer = 1;

    private void dfs(int u, int parent, ArrayList<ArrayList<Integer>> adj,
                     boolean[] vis, int[] tin, int[] low, boolean[] mark) {
        vis[u] = true;
        tin[u] = low[u] = timer++;
        int child = 0;

        for (int v : adj.get(u)) {
            if (v == parent || v == u) continue;
            if (vis[v]) {
                low[u] = Math.min(low[u], tin[v]);
            } else {
                child++;
                dfs(v, u, adj, vis, tin, low, mark);
                low[u] = Math.min(low[u], low[v]);
                if (low[v] >= tin[u] && parent != -1) {
                    mark[u] = true;
                }
            }
        }
        if (parent == -1 && child > 1) {
            mark[u] = true;
        }
    }

    public ArrayList<Integer> articulationPoints(int n, ArrayList<ArrayList<Integer>> adj) {
        boolean[] vis = new boolean[n];
        boolean[] mark = new boolean[n];
        int[] tin = new int[n];
        int[] low = new int[n];
        timer = 1;

        for (int i = 0; i < n; i++) {
            if (!vis[i]) {
                dfs(i, -1, adj, vis, tin, low, mark);
            }
        }

        ArrayList<Integer> ans = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (mark[i]) ans.add(i);
        }
        if (ans.isEmpty()) ans.add(-1);
        return ans;
    }
}`,
        lineByLineNotes: [
          "`mark` array guarantees each articulation point is emitted once and in sorted ascending order without needing a `sort()` call.",
          "Using `low[u] = min(low[u], tin[v])` (not `low[v]`) on visited back-edges is essential for articulation points so paths cannot route through a deleted vertex.",
        ],
        equivalenceNote:
          "Both C++ and Java implement Tarjan's articulation-point DFS with self-loop skipping, root-child count check, and `[-1]` empty fallback.",
      },
      complexity: {
        time: "O(V + E)",
        space: "O(V)",
        timeExplanation:
          "Single DFS visits each vertex once and inspects each adjacency entry once, plus an `O(V)` scan of `mark`.",
        spaceExplanation:
          "Stores `vis`, `mark`, `tin`, `low`, and DFS stack of size `O(V)`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Delete Each Vertex + BFS Component Count",
          optimized: "Tarjan's Single-Pass DFS (tin / low + Root Rule)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(V * (V + E))",
          optimized: "O(V + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V)",
          optimized: "O(V)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple and impossible to get subtle `tin/low` rules wrong.",
          optimized: "Optimal linear time `O(V + E)`; collects sorted cut vertices automatically.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Too slow when `V = 10^4` (`~10^8` ops).",
          optimized: "Requires distinct handling for DFS root (`child > 1`) and `tin[v]` on back-edges.",
        },
      ],
      preferableReason:
        "Tarjan's algorithm locates all articulation points in one `O(V + E)` DFS traversal without repeated graph searches.",
      tradeoffNote:
        "Note that unlike bridges, parallel edges between `(u, v)` do not change articulation points, so `v == parent` skipping is sufficient here.",
    },
    takeaways: {
      keyConcept:
        "A non-root vertex `u` is an articulation point iff some child `v` has `low[v] >= tin[u]`, while the DFS root is an articulation point iff it has `> 1` DFS tree children.",
      algorithmicPattern: "Tarjan's Articulation Points (DFS Discovery & Low-Link)",
      commonMistakes: [
        "Using `low[u] = min(low[u], low[v])` instead of `tin[v]` on back-edges—this breaks when `v` is an articulation point whose `low[v]` reached higher via another branch.",
        "Applying `low[v] >= tin[u]` to the DFS root (`parent == -1`), which falsely marks every root as an articulation point.",
      ],
      edgeCases: [
        "No articulation points (e.g. a 3-cycle): must return `[-1]` rather than an empty list.",
        "Disconnected graph or self-loops: outer loop over `0..n-1` visits every component, and `v == u` skips self-loops.",
      ],
      interviewTips: [
        "Give a concrete counterexample showing why `low[v]` fails on back-edges for articulation points even though it happens to work for bridges.",
        "Explain why `mark` avoids duplicate vertices when `u` has multiple disconnected child subtrees.",
      ],
      relatedProblemIds: [
        "bridges-in-graph",
        "kosaraju's-algorithm",
        "connected-components",
      ],
    },
  },
  {
    id: "climbing-stairs",
    sequenceNumber: 385,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--1d-dp",
    topicTitle: "1D DP",
    title: "Climbing stairs",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Mathematics"],
    patternTags: ["Linear DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/climbing-stairs",
      leetcodeUrl: "https://leetcode.com/problems/climbing-stairs/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/climbing-stairs",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Starting from step `0` of an `n`-step staircase, you may climb either `1` or `2` steps on each move. Return the total number of distinct sequences of moves that reach step `n`.",
      inputFormat: "A single integer `n` (`1 <= n <= 45`).",
      outputFormat:
        "Return an integer equal to the number of unique ways to climb to the `n`-th step.",
      constraints: ["1 <= n <= 45"],
      examples: [
        {
          input: "n = 2",
          output: "2",
          explanation: "There are 2 ways to reach step 2: [1 + 1] and [2].",
        },
        {
          input: "n = 3",
          output: "3",
          explanation:
            "There are 3 ways to reach step 3: [1 + 1 + 1], [2 + 1], and [1 + 2].",
        },
      ],
      starterSignatureNote:
        "C++: `int climbStairs(int n)` | Java: `public int climbStairs(int n)`.",
    },
    bruteForce: {
      label: "Plain Recursion Exploring All 1-Step and 2-Step Branches",
      intuition: {
        thinking:
          "To land on step `i`, your final move had to come either from step `i - 1` (a 1-step jump) or from step `i - 2` (a 2-step jump).",
        coreIdea:
          "Define `ways(i)` recursively as `ways(i - 1) + ways(i - 2)` with base cases `ways(0) = 1` (one empty way at the ground) and `ways(1) = 1`.",
        whyItWorks:
          "Every valid path to `i` ends uniquely with either `+1` or `+2`, partitioning all paths into two disjoint sets of sizes `ways(i - 1)` and `ways(i - 2)`.",
      },
      visual: {
        title: "Recursion Tree for n = 4",
        caption: "Overlapping subproblems like ways(2) and ways(1) are recomputed exponentially many times.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 220,
          nodes: [
            { id: "w4", x: 190, y: 32, label: "ways(4)", sub: "=5", highlight: "accent" },
            { id: "w3", x: 115, y: 92, label: "ways(3)", sub: "=3", highlight: "success" },
            { id: "w2b", x: 280, y: 92, label: "ways(2)", sub: "recomputed!", highlight: "warn" },
            { id: "w2a", x: 65, y: 152, label: "ways(2)", sub: "=2", highlight: "success" },
            { id: "w1a", x: 155, y: 152, label: "ways(1)", sub: "=1" },
            { id: "w1b", x: 245, y: 152, label: "ways(1)", sub: "=1" },
            { id: "w0b", x: 320, y: 152, label: "ways(0)", sub: "=1" },
          ],
          edges: [
            { from: "w4", to: "w3", label: "-1", highlight: true },
            { from: "w4", to: "w2b", label: "-2" },
            { from: "w3", to: "w2a", label: "-1", highlight: true },
            { from: "w3", to: "w1a", label: "-2" },
            { from: "w2b", to: "w1b", label: "-1" },
            { from: "w2b", to: "w0b", label: "-2" },
          ],
        },
        components: [
          {
            label: "Binary Branching",
            desc: "Every call `ways(i)` for `i >= 2` spawns two recursive calls (`i - 1` and `i - 2`).",
          },
          {
            label: "Base Cases",
            desc: "`ways(0) = 1` and `ways(1) = 1` terminate recursion cleanly.",
          },
        ],
        walkthroughSteps: [
          "`ways(3)` calls `ways(2) + ways(1)`.",
          "`ways(2)` calls `ways(1) + ways(0) = 1 + 1 = 2`.",
          "`ways(3)` returns `2 + 1 = 3` (matching Example 2).",
        ],
      },
      algorithm: {
        steps: [
          "Define recursive helper `ways(step)`.",
          "If `step <= 1`, return `1`.",
          "Return `ways(step - 1) + ways(step - 2)`.",
        ],
        pseudocode: `function climbStairs(n):
    if n <= 1: return 1
    return climbStairs(n - 1) + climbStairs(n - 2)`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

class Solution {
public:
    int climbStairs(int n) {
        if (n <= 1) return 1;
        return climbStairs(n - 1) + climbStairs(n - 2);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int climbStairs(int n) {
        if (n <= 1) return 1;
        return climbStairs(n - 1) + climbStairs(n - 2);
    }
}`,
        lineByLineNotes: [
          "Returning `1` for `n == 0` and `n == 1` establishes the shifted Fibonacci sequence `F(n + 1)`.",
          "Exceeds time limits around `n >= 40` because of exponential `~1.618^n` calls.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the direct top-down recurrence without memoization.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "More tightly `O(phi^N)` (~`1.618^N`) recursive calls, which reaches billions of calls for `N = 45`.",
        spaceExplanation: "Maximum recursion call-stack depth is `N`.",
      },
    },
    optimized: {
      label: "Space-Optimized Bottom-Up 1D DP (Two Rolling Variables)",
      intuition: {
        thinking:
          "Each step `i` depends strictly on the previous two states `dp[i - 1]` and `dp[i - 2]`, so we only need two rolling integers computed iteratively from `2` up to `n`.",
        coreIdea:
          "Initialize `prev2 = 1` (`ways(0)`) and `prev1 = 1` (`ways(1)`). For `i = 2` to `n`, compute `cur = prev1 + prev2`, then shift `prev2 = prev1` and `prev1 = cur`. Return `prev1`.",
        whyItWorks:
          "Evaluating states in increasing order ensures `ways(i - 1)` and `ways(i - 2)` are computed exactly once before `ways(i)` needs them.",
        bruteForceBottleneck:
          "Plain recursion recalculates identical `ways(k)` subproblems exponentially many times.",
        eliminatedWork:
          "Computes each `ways(i)` for `i = 2..n` once in `O(1)` time without storing an array or recursion stack.",
        techniqueUsed: "Space-Optimized Bottom-Up 1D DP",
        comparisonWithBruteForce:
          "Drops time from `O(2^N)` to `O(N)` and memory from `O(N)` call stack to `O(1)`.",
      },
      visual: {
        title: "Rolling DP Variables for n = 4",
        caption: "Only prev2 and prev1 are retained as i advances from 2 to n.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "1", highlight: "dim" },
            { index: "2", value: "2", highlight: "success" },
            { index: "3", value: "3", highlight: "warn" },
            { index: "4", value: "5", highlight: "accent" },
          ],
          pointers: [
            { label: "prev2", cellIndex: 2, color: "success" },
            { label: "prev1", cellIndex: 3, color: "warn" },
            { label: "cur", cellIndex: 4, color: "accent" },
          ],
        },
        components: [
          {
            label: "Rolling Pair (prev2, prev1)",
            desc: "Holds `ways(i - 2)` and `ways(i - 1)` in two scalar registers.",
          },
          {
            label: "Bottom-Up Loop",
            desc: "Advances `i` from `2` to `n` in linear time.",
          },
        ],
        walkthroughSteps: [
          "Start with `prev2 = 1` (`i=0`), `prev1 = 1` (`i=1`).",
          "`i = 2`: `cur = 1 + 1 = 2`, shift `(prev2, prev1) = (1, 2)`.",
          "`i = 3`: `cur = 2 + 1 = 3`; `i = 4`: `cur = 3 + 2 = 5`; return `prev1`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 1`, return `1`.",
          "Initialize `prev2 = 1` and `prev1 = 1`.",
          "For `i` from `2` to `n`: compute `cur = prev1 + prev2`, set `prev2 = prev1`, and `prev1 = cur`.",
          "Return `prev1`.",
        ],
        pseudocode: `function climbStairs(n):
    if n <= 1: return 1
    prev2 = 1; prev1 = 1
    for i from 2 to n:
        cur = prev1 + prev2
        prev2 = prev1
        prev1 = cur
    return prev1`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

class Solution {
public:
    int climbStairs(int n) {
        if (n <= 1) return 1;
        int prev2 = 1;
        int prev1 = 1;
        for (int i = 2; i <= n; ++i) {
            int cur = prev1 + prev2;
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int climbStairs(int n) {
        if (n <= 1) return 1;
        int prev2 = 1;
        int prev1 = 1;
        for (int i = 2; i <= n; i++) {
            int cur = prev1 + prev2;
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}`,
        lineByLineNotes: [
          "For `n = 45`, `F(46) = 1,836,311,903`, which fits safely inside a signed 32-bit `int` (`<= 2,147,483,647`).",
          "No `dp` array is allocated, keeping space strictly `O(1)`.",
        ],
        equivalenceNote:
          "Both C++ and Java iterate `2..n` updating two rolling 32-bit integer states.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Executes a single loop of `N - 1` additions.",
        spaceExplanation: "Uses only three scalar integer variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Plain Top-Down Recursion",
          optimized: "Space-Optimized Bottom-Up 1D DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Translates recurrence directly in 2 lines.",
          optimized: "Linear time, constant memory, zero recursion overhead.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup fails for `n >= 40`.",
          optimized: "None for `n <= 45` (matrix exponentiation gives `O(log N)` if `n <= 10^9`).",
        },
      ],
      preferableReason:
        "Iterative rolling-variable DP solves `n <= 45` in 44 additions and `O(1)` space.",
      tradeoffNote:
        "Matrix exponentiation over `[[1, 1], [1, 0]]` reaches `O(log N)` time if `n` is huge (with modular arithmetic).",
    },
    takeaways: {
      keyConcept:
        "When `dp[i]` depends only on a fixed window of prior states (`i - 1`, `i - 2`), replace the DP array with scalar rolling variables.",
      algorithmicPattern: "1D Linear DP / Fibonacci Recurrence",
      commonMistakes: [
        "Setting `dp[0] = 0` instead of `1`—at `n = 2`, `dp[2]` must be `dp[1] + dp[0] = 1 + 1 = 2`.",
        "Returning `int` without checking overflow if constraints go beyond `n = 45` (`n = 46` overflows signed 32-bit `int`).",
      ],
      edgeCases: [
        "`n = 1`: returns `1`.",
        "`n = 45`: answer is `1,836,311,903`, the largest valid Fibonacci value in 32-bit signed `int`.",
      ],
      interviewTips: [
        "Walk through the standard 4-step DP progression: recursion -> memoization -> tabulation -> `O(1)` space optimization.",
        "Note that `O(log N)` matrix exponentiation is possible when `n` is `10^9` with modulo.",
      ],
      relatedProblemIds: [
        "frog-jump",
        "frog-jump-with-k-distances",
        "maximum-sum-of-non-adjacent-elements",
      ],
    },
  },
  {
    id: "frog-jump",
    sequenceNumber: 386,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--1d-dp",
    topicTitle: "1D DP",
    title: "Frog Jump",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Linear DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/frog-jump",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/frog-jump-minimum-energy",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "A frog starts at step `0` of an `n`-step staircase with heights `heights[0..n-1]`. From step `i`, it can jump to `i + 1` or `i + 2` at an energy cost of `abs(heights[i] - heights[j])`. Return the minimum total energy needed to reach step `n - 1`.",
      inputFormat: "An integer array `heights` of length `n` (`1 <= n <= 10^4`).",
      outputFormat:
        "Return a single integer equal to the minimum energy required to reach index `n - 1` from index `0`.",
      constraints: [
        "1 <= n <= 10^4",
        "0 <= heights[i] <= 10^4",
      ],
      examples: [
        {
          input: "heights = [2, 1, 3, 5, 4]",
          output: "2",
          explanation:
            "Jump 0 -> 2 (cost |2 - 3| = 1) then 2 -> 4 (cost |3 - 4| = 1) for total energy 2.",
        },
        {
          input: "heights = [7, 5, 1, 2, 6]",
          output: "9",
          explanation:
            "Jump 0 -> 1 (|7-5|=2), 1 -> 3 (|5-2|=3), 3 -> 4 (|2-6|=4) for total energy 2 + 3 + 4 = 9.",
        },
      ],
      starterSignatureNote:
        "C++: `int frogJump(vector<int>& heights)` | Java: `public int frogJump(int[] heights)`.",
    },
    bruteForce: {
      label: "Plain Recursion Trying 1-Step and 2-Step Jumps",
      intuition: {
        thinking:
          "At any step `i > 0`, the frog arrived either from `i - 1` or from `i - 2`. Exploring both predecessors recursively and taking the cheaper total energy gives the optimal cost to reach `i`.",
        coreIdea:
          "Define `minEnergy(i)`: base case `minEnergy(0) = 0`. Otherwise compute `oneStep = minEnergy(i - 1) + abs(heights[i] - heights[i - 1])` and, if `i > 1`, `twoStep = minEnergy(i - 2) + abs(heights[i] - heights[i - 2])`; return `min(oneStep, twoStep)`.",
        whyItWorks:
          "Optimal substructure holds because the minimum energy path to `i` consists of an optimal path to either `i - 1` or `i - 2` followed by the single transition cost.",
      },
      visual: {
        title: "Recursive Subproblem Tree on heights = [2, 1, 3, 5, 4]",
        caption: "Repeated evaluations of minEnergy(2) and minEnergy(1) cause exponential work.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 215,
          nodes: [
            { id: "f4", x: 190, y: 32, label: "f(4)", sub: "min=2", highlight: "accent" },
            { id: "f3", x: 115, y: 92, label: "f(3)", sub: "min=3" },
            { id: "f2b", x: 280, y: 92, label: "f(2)", sub: "min=1", highlight: "success" },
            { id: "f2a", x: 65, y: 158, label: "f(2)", sub: "overlap!", highlight: "warn" },
            { id: "f1a", x: 155, y: 158, label: "f(1)", sub: "min=1" },
            { id: "f1b", x: 245, y: 158, label: "f(1)", sub: "min=1" },
            { id: "f0b", x: 320, y: 158, label: "f(0)", sub: "0", highlight: "success" },
          ],
          edges: [
            { from: "f4", to: "f3", label: "+|4-5|" },
            { from: "f4", to: "f2b", label: "+|4-3|", highlight: true },
            { from: "f3", to: "f2a", label: "+|5-3|" },
            { from: "f3", to: "f1a", label: "+|5-1|" },
            { from: "f2b", to: "f1b", label: "+|3-1|" },
            { from: "f2b", to: "f0b", label: "+|3-2|", highlight: true },
          ],
        },
        components: [
          {
            label: "Transition Choices",
            desc: "Branches to `i - 1` and (when `i > 1`) `i - 2`.",
          },
          {
            label: "Base Case i = 0",
            desc: "Starting at index `0` costs `0` energy.",
          },
        ],
        walkthroughSteps: [
          "`f(0) = 0`, `f(1) = |1 - 2| = 1`.",
          "`f(2) = min(f(1) + |3-1|, f(0) + |3-2|) = min(3, 1) = 1`.",
          "`f(3) = 3`, and `f(4) = min(f(3) + 1, f(2) + 1) = 2`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(i, heights)` returning the minimum energy to reach index `i`.",
          "Base case: if `i == 0`, return `0`.",
          "Compute `left = solve(i - 1, heights) + abs(heights[i] - heights[i - 1])`.",
          "If `i > 1`, compute `right = solve(i - 2, heights) + abs(heights[i] - heights[i - 2])`; otherwise set `right = INT_MAX`.",
          "Return `min(left, right)`.",
        ],
        pseudocode: `function solve(i, heights):
    if i == 0: return 0
    one = solve(i - 1, heights) + abs(heights[i] - heights[i - 1])
    two = INF
    if i > 1:
        two = solve(i - 2, heights) + abs(heights[i] - heights[i - 2])
    return min(one, two)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <cmath>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int i, const vector<int>& heights) {
        if (i == 0) return 0;
        int one = solve(i - 1, heights) + abs(heights[i] - heights[i - 1]);
        int two = INT_MAX;
        if (i > 1) {
            two = solve(i - 2, heights) + abs(heights[i] - heights[i - 2]);
        }
        return min(one, two);
    }

public:
    int frogJump(vector<int>& heights) {
        return solve(static_cast<int>(heights.size()) - 1, heights);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int i, int[] heights) {
        if (i == 0) return 0;
        int one = solve(i - 1, heights) + Math.abs(heights[i] - heights[i - 1]);
        int two = Integer.MAX_VALUE;
        if (i > 1) {
            two = solve(i - 2, heights) + Math.abs(heights[i] - heights[i - 2]);
        }
        return Math.min(one, two);
    }

    public int frogJump(int[] heights) {
        return solve(heights.length - 1, heights);
    }
}`,
        lineByLineNotes: [
          "Guarding `i > 1` prevents negative array indexing on the 2-step jump.",
          "Handling `heights.size() == 1` directly returns `solve(0) == 0`.",
        ],
        equivalenceNote:
          "Both C++ and Java apply the exact top-down 1-step/2-step recurrence from `n - 1` down to `0`.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Each call branches into two subproblems down to depth `N`, causing exponential recomputation.",
        spaceExplanation: "Call-stack depth can reach `N`.",
      },
    },
    optimized: {
      label: "Space-Optimized Bottom-Up 1D DP",
      intuition: {
        thinking:
          "Why choose greedily between `i+1` and `i+2`? Greedy fails because a cheap jump now might trap you at an expensive height later—whereas DP tracks the globally cheapest energy to reach every index `i` using only the last two states.",
        coreIdea:
          "Maintain `prev2 = 0` (`dp[0]`) and `prev1 = 0`. For `i = 1` to `n - 1`, compute `one = prev1 + abs(heights[i] - heights[i - 1])` and (if `i > 1`) `two = prev2 + abs(heights[i] - heights[i - 2])`, set `cur = min(one, two)`, and shift `prev2 = prev1`, `prev1 = cur`.",
        whyItWorks:
          "Every step `i` only inspects `dp[i - 1]` and `dp[i - 2]`, so iterating left-to-right computes all optimal prefix costs once in `O(N)` time and `O(1)` space.",
        bruteForceBottleneck:
          "Exponential recursion recomputes `solve(k)` for the same stone index `k` repeatedly.",
        eliminatedWork:
          "Computes each stone's minimum energy once iteratively in `O(1)` time per stone.",
        techniqueUsed: "Space-Optimized Bottom-Up 1D DP",
        comparisonWithBruteForce:
          "Improves time from `O(2^N)` to `O(N)` and space from `O(N)` stack to `O(1)`.",
      },
      visual: {
        title: "Bottom-Up DP States on heights = [2, 1, 3, 5, 4]",
        caption: "Each cell stores minimum total energy from index 0; rolling pair tracks prev2 and prev1.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0 (h=2)", value: "0", highlight: "success" },
            { index: "1 (h=1)", value: "1", highlight: "dim" },
            { index: "2 (h=3)", value: "1", highlight: "success" },
            { index: "3 (h=5)", value: "3", highlight: "warn" },
            { index: "4 (h=4)", value: "2", highlight: "accent" },
          ],
          pointers: [
            { label: "prev2", cellIndex: 2, color: "success" },
            { label: "prev1", cellIndex: 3, color: "warn" },
            { label: "cur", cellIndex: 4, color: "accent" },
          ],
        },
        components: [
          {
            label: "Rolling Energy States",
            desc: "`prev2` and `prev1` store optimal energies for steps `i - 2` and `i - 1`.",
          },
          {
            label: "Min-Cost Transition",
            desc: "`cur = min(prev1 + |h[i]-h[i-1]|, prev2 + |h[i]-h[i-2]|)`.",
          },
        ],
        walkthroughSteps: [
          "Init `prev1 = 0` at index 0 (`n = 5`).",
          "`i = 1`: `one = 0 + |1-2| = 1` -> `prev2 = 0, prev1 = 1`.",
          "`i = 2`: `min(1 + |3-1|, 0 + |3-2|) = 1` -> `prev2 = 1, prev1 = 1`.",
          "`i = 3`: `min(1 + 2, 1 + 4) = 3`; `i = 4`: `min(3 + 1, 1 + 1) = 2`.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = heights.size()`; initialize `prev2 = 0` and `prev1 = 0`.",
          "Loop `i` from `1` to `n - 1`.",
          "Compute `one = prev1 + abs(heights[i] - heights[i - 1])` and `two = (i > 1) ? prev2 + abs(heights[i] - heights[i - 2]) : INT_MAX`.",
          "Set `cur = min(one, two)`, `prev2 = prev1`, `prev1 = cur`.",
          "Return `prev1`.",
        ],
        pseudocode: `function frogJump(heights):
    n = length(heights)
    prev2 = 0; prev1 = 0
    for i from 1 to n - 1:
        one = prev1 + abs(heights[i] - heights[i - 1])
        two = (i > 1) ? prev2 + abs(heights[i] - heights[i - 2]) : INF
        cur = min(one, two)
        prev2 = prev1; prev1 = cur
    return prev1`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <cmath>
#include <vector>
using namespace std;

class Solution {
public:
    int frogJump(vector<int>& heights) {
        int n = static_cast<int>(heights.size());
        int prev2 = 0;
        int prev1 = 0;
        for (int i = 1; i < n; ++i) {
            int one = prev1 + abs(heights[i] - heights[i - 1]);
            int two = (i > 1) ? prev2 + abs(heights[i] - heights[i - 2]) : INT_MAX;
            int cur = min(one, two);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int frogJump(int[] heights) {
        int n = heights.length;
        int prev2 = 0;
        int prev1 = 0;
        for (int i = 1; i < n; i++) {
            int one = prev1 + Math.abs(heights[i] - heights[i - 1]);
            int two = (i > 1) ? prev2 + Math.abs(heights[i] - heights[i - 2]) : Integer.MAX_VALUE;
            int cur = Math.min(one, two);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}`,
        lineByLineNotes: [
          "When `n == 1`, the loop `1 < n` does not run and `prev1 = 0` is returned immediately.",
          "Max total energy is at most `(10^4 - 1) * 10^4 = 10^8`, safely inside 32-bit `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java compute the identical left-to-right 1D DP with two rolling integers.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Single linear pass over `n - 1` steps with `O(1)` work per step.",
        spaceExplanation: "Uses only scalar variables `prev2`, `prev1`, and `cur`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Plain Recursion",
          optimized: "Space-Optimized Bottom-Up 1D DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Matches recurrence cleanly.",
          optimized: "Linear time and constant space for `N <= 10^4`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential TLE for `N > 35`.",
          optimized: "None; general `K` jumps generalize this with an `O(K)` buffer.",
        },
      ],
      preferableReason:
        "Bottom-up rolling DP achieves optimal `O(N)` time and `O(1)` space without recursion.",
      tradeoffNote:
        "Greedy fails on inputs like `[10, 20, 30, 10]` (greedy picks `10->20` cost 10, `20->10` cost 10 = 20, vs DP `10->30->10` or `10->20->30->10`); always use DP here.",
    },
    takeaways: {
      keyConcept:
        "Greedy choices fail when future jump costs depend on intermediate heights; 1D DP considers both predecessor steps cleanly.",
      algorithmicPattern: "1D Linear DP (Minimum Cost Path)",
      commonMistakes: [
        "Trying a greedy jump to `min(|h[i+1]-h[i]|, |h[i+2]-h[i]|)`—which misses cheaper global paths.",
        "Forgetting to guard `i > 1` before accessing `heights[i - 2]`.",
      ],
      edgeCases: [
        "`n = 1` (already at the final step): energy cost is `0`.",
        "`n = 2`: only one jump `0 -> 1` is possible, costing `abs(heights[1] - heights[0])`.",
      ],
      interviewTips: [
        "Give a counterexample demonstrating why greedy fails and DP is required.",
        "Follow up by generalizing from 2-step jumps to `K`-step jumps (the next problem).",
      ],
      relatedProblemIds: [
        "climbing-stairs",
        "frog-jump-with-k-distances",
        "maximum-sum-of-non-adjacent-elements",
      ],
    },
  },
  {
    id: "frog-jump-with-k-distances",
    sequenceNumber: 387,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--1d-dp",
    topicTitle: "1D DP",
    title: "Frog jump with K distances",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Linear DP"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/frog-jump-with-k-distances",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/frog-jump-with-k-distances",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "A frog starts at step `0` of an `n`-step staircase with heights `heights[0..n-1]`. From step `i`, it can jump to any step `j` in `[i + 1, i + k]` (`j < n`) at energy cost `abs(heights[i] - heights[j])`. Return the minimum total energy to reach step `n - 1`.",
      inputFormat:
        "An integer array `heights` of length `n` (`1 <= n <= 10^4`) and an integer `k` (`1 <= k <= 10`).",
      outputFormat:
        "Return a single integer equal to the minimum total energy required to reach step `n - 1`.",
      constraints: [
        "1 <= n <= 10^4",
        "1 <= k <= 10",
        "0 <= heights[i] <= 10^4",
      ],
      examples: [
        {
          input: "heights = [10, 5, 20, 0, 15], k = 2",
          output: "15",
          explanation:
            "Jump 0 -> 2 (|10 - 20| = 10) then 2 -> 4 (|20 - 15| = 5) for total energy 15.",
        },
        {
          input: "heights = [15, 4, 1, 14, 15], k = 3",
          output: "2",
          explanation:
            "Jump 0 -> 3 (|15 - 14| = 1) then 3 -> 4 (|14 - 15| = 1) for total energy 2.",
        },
      ],
      starterSignatureNote:
        "C++: `int frogJump(vector<int>& heights, int k)` | Java: `public int frogJump(int[] heights, int k)`.",
    },
    bruteForce: {
      label: "Plain Recursion Trying All Jumps of Length 1..K",
      intuition: {
        thinking:
          "Generalizing the 2-step frog jump, step `i` can be reached from any of the `k` preceding stones `i - 1, i - 2, ..., i - k` (provided `i - j >= 0`).",
        coreIdea:
          "Define `solve(i)` recursively: base case `solve(0) = 0`; otherwise loop `j = 1 .. k` while `i - j >= 0` and return the minimum of `solve(i - j) + abs(heights[i] - heights[i - j])`.",
        whyItWorks:
          "All valid jump sequences ending at `i` are partitioned by the length `j in [1, k]` of their final jump.",
      },
      visual: {
        title: "K-Way Branching at Step 4 for heights = [10, 5, 20, 0, 15], k = 2",
        caption: "Each state branches up to k predecessors, generating up to O(k^N) overlapping calls.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 205,
          nodes: [
            { id: "s4", x: 180, y: 32, label: "solve(4)", sub: "min=15", highlight: "accent" },
            { id: "s3", x: 100, y: 100, label: "solve(3)", sub: "+15" },
            { id: "s2", x: 260, y: 100, label: "solve(2)", sub: "+5, min=10", highlight: "success" },
            { id: "s1", x: 210, y: 168, label: "solve(1)", sub: "+15" },
            { id: "s0", x: 310, y: 168, label: "solve(0)", sub: "+10 -> 0", highlight: "success" },
          ],
          edges: [
            { from: "s4", to: "s3", label: "j=1" },
            { from: "s4", to: "s2", label: "j=2", highlight: true },
            { from: "s2", to: "s1", label: "j=1" },
            { from: "s2", to: "s0", label: "j=2", highlight: true },
          ],
        },
        components: [
          {
            label: "K-Branch Loop",
            desc: "Tests jump offsets `j = 1 .. k` whenever `i - j >= 0`.",
          },
          {
            label: "Overlapping Calls",
            desc: "Subproblems like `solve(2)` and `solve(1)` are recomputed across multiple ancestor branches.",
          },
        ],
        walkthroughSteps: [
          "From `solve(4)` (`h=15`), try `j=1` (`solve(3) + 15`) and `j=2` (`solve(2) + 5`).",
          "`solve(2)` tries `j=1` (`solve(1) + 15`) and `j=2` (`solve(0) + 10 = 10`).",
          "Optimal path `0 -> 2 -> 4` yields `10 + 5 = 15`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(i, k, heights)` with base case `i == 0 -> 0`.",
          "Initialize `best = INT_MAX`.",
          "For `j = 1` to `k`: if `i - j >= 0`, compute `cand = solve(i - j, k, heights) + abs(heights[i] - heights[i - j])` and set `best = min(best, cand)`.",
          "Return `best`; top-level calls `solve(n - 1, k, heights)`.",
        ],
        pseudocode: `function solve(i, k, heights):
    if i == 0: return 0
    best = INF
    for j from 1 to k:
        if i - j >= 0:
            best = min(best, solve(i - j, k, heights) + abs(heights[i] - heights[i - j]))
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
    int solve(int i, int k, const vector<int>& heights) {
        if (i == 0) return 0;
        int best = INT_MAX;
        for (int j = 1; j <= k; ++j) {
            if (i - j >= 0) {
                int cost = solve(i - j, k, heights) + abs(heights[i] - heights[i - j]);
                best = min(best, cost);
            }
        }
        return best;
    }

public:
    int frogJump(vector<int>& heights, int k) {
        return solve(static_cast<int>(heights.size()) - 1, k, heights);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int i, int k, int[] heights) {
        if (i == 0) return 0;
        int best = Integer.MAX_VALUE;
        for (int j = 1; j <= k; j++) {
            if (i - j >= 0) {
                int cost = solve(i - j, k, heights) + Math.abs(heights[i] - heights[i - j]);
                best = Math.min(best, cost);
            }
        }
        return best;
    }

    public int frogJump(int[] heights, int k) {
        return solve(heights.length - 1, k, heights);
    }
}`,
        lineByLineNotes: [
          "The `if (i - j >= 0)` check (or breaking early when `j > i`) keeps array accesses valid.",
          "Time grows as `O(k^N)` when `k >= 2`, making memoization or tabulation essential for `N = 10^4`.",
        ],
        equivalenceNote:
          "Both C++ and Java apply identical top-down `1..k` jump recursion.",
      },
      complexity: {
        time: "O(K^N)",
        space: "O(N)",
        timeExplanation:
          "Each recursive call branches up to `K` ways down to depth `N`, giving exponential `O(K^N)` time.",
        spaceExplanation: "Recursion stack reaches depth `N`.",
      },
    },
    optimized: {
      label: "Bottom-Up 1D DP Tabulation",
      intuition: {
        thinking:
          "Instead of recomputing `solve(i - j)` recursively, fill a 1D array `dp[0..n-1]` from left to right so every predecessor `dp[i - j]` is already finalized in `O(1)` lookup time.",
        coreIdea:
          "Set `dp[0] = 0`. For each `i = 1 .. n - 1`, initialize `dp[i] = INF`, loop `j = 1 .. min(k, i)`, and update `dp[i] = min(dp[i], dp[i - j] + abs(heights[i] - heights[i - j]))`. Return `dp[n - 1]`.",
        whyItWorks:
          "Evaluating `dp[i]` in increasing index order guarantees all `dp[i - 1], ..., dp[i - k]` hold exact optimal costs before `dp[i]` is computed.",
        bruteForceBottleneck:
          "Top-down recursion explores redundant overlapping branches in `O(K^N)` time.",
        eliminatedWork:
          "Computes each `dp[i]` exactly once using `min(k, i)` table lookups.",
        techniqueUsed: "Bottom-Up 1D Dynamic Programming Tabulation",
        comparisonWithBruteForce:
          "Reduces time from exponential `O(K^N)` to polynomial `O(N * K)` (`<= 10^5` ops for `N = 10^4, K = 10`).",
      },
      visual: {
        title: "1D DP Table on heights = [10, 5, 20, 0, 15], k = 2",
        caption: "Each dp[i] takes the minimum over the preceding k = 2 cells plus jump height difference.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0 (10)", value: "0", highlight: "success" },
            { index: "1 (5)", value: "5", highlight: "dim" },
            { index: "2 (20)", value: "10", highlight: "success" },
            { index: "3 (0)", value: "10", highlight: "warn" },
            { index: "4 (15)", value: "15", highlight: "accent" },
          ],
          pointers: [
            { label: "i-2", cellIndex: 2, color: "success" },
            { label: "i-1", cellIndex: 3, color: "warn" },
            { label: "i", cellIndex: 4, color: "accent" },
          ],
          bracket: { from: 2, to: 3, label: "k=2 window for i=4" },
        },
        components: [
          {
            label: "DP Array dp[0..n-1]",
            desc: "`dp[i]` stores minimum energy to reach step `i` from step `0`.",
          },
          {
            label: "K-Window Scan",
            desc: "Inspects at most `k` predecessors behind `i`.",
          },
        ],
        walkthroughSteps: [
          "`dp[0] = 0`, `dp[1] = 0 + |5 - 10| = 5`.",
          "`dp[2] = min(dp[1] + |20-5|, dp[0] + |20-10|) = min(20, 10) = 10`.",
          "`dp[3] = min(dp[2] + |0-20|, dp[1] + |0-5|) = min(30, 10) = 10`, and `dp[4] = min(dp[3] + 15, dp[2] + 5) = 15`.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = heights.size()` and allocate `dp(n, INT_MAX)` with `dp[0] = 0`.",
          "For `i` from `1` to `n - 1`, loop `j` from `1` to `k` (breaking if `i - j < 0`).",
          "Update `dp[i] = min(dp[i], dp[i - j] + abs(heights[i] - heights[i - j]))`.",
          "Return `dp[n - 1]`.",
        ],
        pseudocode: `function frogJump(heights, k):
    n = length(heights)
    dp = array(n, INF)
    dp[0] = 0
    for i from 1 to n - 1:
        for j from 1 to k:
            if i - j < 0: break
            dp[i] = min(dp[i], dp[i - j] + abs(heights[i] - heights[i - j]))
    return dp[n - 1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <cmath>
#include <vector>
using namespace std;

class Solution {
public:
    int frogJump(vector<int>& heights, int k) {
        int n = static_cast<int>(heights.size());
        vector<int> dp(n, INT_MAX);
        dp[0] = 0;

        for (int i = 1; i < n; ++i) {
            for (int j = 1; j <= k && i - j >= 0; ++j) {
                dp[i] = min(dp[i], dp[i - j] + abs(heights[i] - heights[i - j]));
            }
        }
        return dp[n - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int frogJump(int[] heights, int k) {
        int n = heights.length;
        int[] dp = new int[n];
        Arrays.fill(dp, Integer.MAX_VALUE);
        dp[0] = 0;

        for (int i = 1; i < n; i++) {
            for (int j = 1; j <= k && i - j >= 0; j++) {
                dp[i] = Math.min(dp[i], dp[i - j] + Math.abs(heights[i] - heights[i - j]));
            }
        }
        return dp[n - 1];
    }
}`,
        lineByLineNotes: [
          "The loop condition `j <= k && i - j >= 0` cleanly handles initial indices `i < k` without extra branches.",
          "Every `dp[i - j]` is already finite before `dp[i]` reads it, so `dp[i - j] + abs(...)` never overflows `INT_MAX`.",
        ],
        equivalenceNote:
          "Both C++ and Java compute the identical bottom-up 1D `dp` table in `O(N * K)` time.",
      },
      complexity: {
        time: "O(N * K)",
        space: "O(N)",
        timeExplanation:
          "Outer loop runs `N - 1` times and inner loop runs at most `K` times per step.",
        spaceExplanation: "Stores the 1D DP array of size `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Plain K-Way Recursion",
          optimized: "Bottom-Up 1D DP Tabulation",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(K^N)",
          optimized: "O(N * K)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Direct expression of the K-jump recurrence.",
          optimized: "Fast `O(N * K)` runtime with zero recursion stack overhead.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Explodes exponentially even for `K = 3, N = 30`.",
          optimized: "Uses `O(N)` memory (reducible to `O(K)` with a circular buffer of size `k`).",
        },
      ],
      preferableReason:
        "1D tabulation eliminates exponential recomputation, solving `N = 10^4, K = 10` in ~10^5 simple operations.",
      tradeoffNote:
        "A circular buffer `dp[i % k]` shrinks space from `O(N)` to `O(K)`, though for `N = 10^4` a flat `dp[N]` vector is simpler and cache-friendly.",
    },
    takeaways: {
      keyConcept:
        "Extending a 2-step recurrence to `K` steps replaces the fixed `O(1)` transition with a loop over `j = 1..K` predecessors.",
      algorithmicPattern: "1D Linear DP (Bounded Lookback Window)",
      commonMistakes: [
        "Setting `dp[i]` default to `0` instead of `INF`, causing `min(0, cost)` to stay `0`.",
        "Accessing `heights[i - j]` without checking `i - j >= 0` when `i < k`.",
      ],
      edgeCases: [
        "`n = 1`: loop does not run and returns `0`.",
        "`k >= n - 1`: frog can jump straight from `0` to `n - 1` if optimal (`dp[n - 1] <= abs(h[n - 1] - h[0])`).",
      ],
      interviewTips: [
        "Mention how space can be further compressed to `O(K)` using modulo indexing `i % k` if `K << N` and memory is tight.",
        "Note that `O(N)` space is already tiny (`40 KB` for `N = 10^4`) so clarity wins unless asked for `O(K)`.",
      ],
      relatedProblemIds: [
        "frog-jump",
        "climbing-stairs",
        "maximum-sum-of-non-adjacent-elements",
      ],
    },
  },
  {
    id: "maximum-sum-of-non-adjacent-elements",
    sequenceNumber: 388,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--1d-dp",
    topicTitle: "1D DP",
    title: "Maximum sum of non adjacent elements",
    difficulty: "Core",
    topicTags: ["Dynamic Programming"],
    patternTags: ["Linear DP"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/maximum-sum-of-non-adjacent-elements",
      leetcodeUrl: "https://leetcode.com/problems/house-robber/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/maximum-sum-of-non-adjacent-elements",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` of length `n` containing non-negative integers, find the maximum possible sum of a subsequence such that no two chosen elements are adjacent in `nums`.",
      inputFormat:
        "An integer array `nums` of size `n` (`1 <= n <= 10^5`, `0 <= nums[i] <= 1000`).",
      outputFormat:
        "Return a single integer equal to the maximum sum of non-adjacent elements.",
      constraints: [
        "n == nums.length",
        "1 <= n <= 10^5",
        "0 <= nums[i] <= 1000",
      ],
      examples: [
        {
          input: "nums = [1, 2, 4]",
          output: "5",
          explanation: "Picking indices 0 and 2 yields 1 + 4 = 5.",
        },
        {
          input: "nums = [2, 1, 4, 9]",
          output: "11",
          explanation: "Picking indices 0 and 3 yields 2 + 9 = 11.",
        },
      ],
      starterSignatureNote:
        "C++: `int nonAdjacent(vector<int>& nums)` | Java: `public int nonAdjacent(int[] nums)`.",
    },
    bruteForce: {
      label: "Pick / Not-Pick Plain Recursion",
      intuition: {
        thinking:
          "At any index `i`, we face a binary choice: either include `nums[i]` (which forbids index `i - 1`, jumping to `i - 2`) or skip `nums[i]` (moving freely to `i - 1`).",
        coreIdea:
          "Define `solve(i)`: if `i < 0`, return `0`; if `i == 0`, return `nums[0]`. Otherwise return `max(nums[i] + solve(i - 2), solve(i - 1))`.",
        whyItWorks:
          "Exhaustively evaluates every valid non-adjacent subset across the array.",
      },
      visual: {
        title: "Pick / Skip Recursion Tree on nums = [2, 1, 4, 9]",
        caption: "Picking index 3 (9) skips 2 and picks 0 (2), yielding 11; subproblems like solve(1) repeat.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 210,
          nodes: [
            { id: "r3", x: 190, y: 32, label: "f(3)", sub: "max=11", highlight: "accent" },
            { id: "r1", x: 110, y: 96, label: "f(1)", sub: "+9 -> 2", highlight: "success" },
            { id: "r2", x: 275, y: 96, label: "f(2)", sub: "+0 -> 6" },
            { id: "r0a", x: 155, y: 164, label: "f(0)", sub: "2", highlight: "success" },
            { id: "r0b", x: 245, y: 164, label: "f(0)", sub: "+4 -> 2", highlight: "warn" },
            { id: "r1b", x: 325, y: 164, label: "f(1)", sub: "overlap!", highlight: "warn" },
          ],
          edges: [
            { from: "r3", to: "r1", label: "pick 9", highlight: true },
            { from: "r3", to: "r2", label: "skip 9" },
            { from: "r1", to: "r0a", label: "skip 1", highlight: true },
            { from: "r2", to: "r0b", label: "pick 4" },
            { from: "r2", to: "r1b", label: "skip 4" },
          ],
        },
        components: [
          {
            label: "Pick Branch",
            desc: "Adds `nums[i]` and recurses on `i - 2` to enforce non-adjacency.",
          },
          {
            label: "Skip Branch",
            desc: "Adds `0` and recurses on `i - 1`.",
          },
        ],
        walkthroughSteps: [
          "`f(0) = 2`, `f(1) = max(1, 2) = 2`.",
          "`f(2) = max(4 + f(0), f(1)) = max(6, 2) = 6`.",
          "`f(3) = max(9 + f(1), f(2)) = max(11, 6) = 11`.",
        ],
      },
      algorithm: {
        steps: [
          "Define recursive function `solve(i, nums)`.",
          "If `i < 0`, return `0`; if `i == 0`, return `nums[0]`.",
          "Compute `pick = nums[i] + solve(i - 2, nums)` and `notPick = solve(i - 1, nums)`.",
          "Return `max(pick, notPick)`.",
        ],
        pseudocode: `function solve(i, nums):
    if i < 0: return 0
    if i == 0: return nums[0]
    pick = nums[i] + solve(i - 2, nums)
    notPick = solve(i - 1, nums)
    return max(pick, notPick)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int i, const vector<int>& nums) {
        if (i < 0) return 0;
        if (i == 0) return nums[0];
        int pick = nums[i] + solve(i - 2, nums);
        int notPick = solve(i - 1, nums);
        return max(pick, notPick);
    }

public:
    int nonAdjacent(vector<int>& nums) {
        return solve(static_cast<int>(nums.size()) - 1, nums);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int i, int[] nums) {
        if (i < 0) return 0;
        if (i == 0) return nums[0];
        int pick = nums[i] + solve(i - 2, nums);
        int notPick = solve(i - 1, nums);
        return Math.max(pick, notPick);
    }

    public int nonAdjacent(int[] nums) {
        return solve(nums.length - 1, nums);
    }
}`,
        lineByLineNotes: [
          "`if (i < 0) return 0` lets `solve(1)` compute `nums[1] + solve(-1)` cleanly.",
          "Exponential `O(2^N)` runtime fails for `N = 10^5`.",
        ],
        equivalenceNote:
          "Both C++ and Java implement the identical pick/not-pick recursive branching.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation: "Every index splits into two recursive branches down to `i = 0`.",
        spaceExplanation: "Call-stack depth reaches `N`.",
      },
    },
    optimized: {
      label: "Space-Optimized Bottom-Up 1D DP",
      intuition: {
        thinking:
          "The recurrence `dp[i] = max(nums[i] + dp[i - 2], dp[i - 1])` only ever looks back two positions, so two rolling variables capture the entire DP state.",
        coreIdea:
          "Set `prev2 = 0` and `prev1 = nums[0]`. For `i = 1` to `n - 1`, compute `cur = max(nums[i] + prev2, prev1)`, then shift `prev2 = prev1` and `prev1 = cur`. Return `prev1`.",
        whyItWorks:
          "`prev1` always holds the best sum over `nums[0..i-1]` and `prev2` holds the best sum over `nums[0..i-2]`, which is exactly what the pick/skip transition requires.",
        bruteForceBottleneck:
          "Recursion recomputes identical prefix states `solve(k)` exponentially many times.",
        eliminatedWork:
          "Evaluates each element once left-to-right using only two scalar registers.",
        techniqueUsed: "Space-Optimized Bottom-Up 1D DP (House Robber Pattern)",
        comparisonWithBruteForce:
          "Drops time from `O(2^N)` to `O(N)` and space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "Rolling DP Trace on nums = [2, 1, 4, 9]",
        caption: "At i=3 (val=9), pick = 9 + prev2 (2) = 11 > skip = prev1 (6).",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0 (2)", value: "2", highlight: "success" },
            { index: "1 (1)", value: "2", highlight: "dim" },
            { index: "2 (4)", value: "6", highlight: "warn" },
            { index: "3 (9)", value: "11", highlight: "accent" },
          ],
          pointers: [
            { label: "prev2", cellIndex: 1, color: "success" },
            { label: "prev1", cellIndex: 2, color: "warn" },
            { label: "cur", cellIndex: 3, color: "accent" },
          ],
        },
        components: [
          {
            label: "Rolling States prev2, prev1",
            desc: "Tracks best non-adjacent sums up to `i - 2` and `i - 1`.",
          },
          {
            label: "Pick vs Skip",
            desc: "`cur = max(nums[i] + prev2, prev1)`.",
          },
        ],
        walkthroughSteps: [
          "Initialize `prev2 = 0, prev1 = 2`.",
          "`i = 1 (1)`: `max(1 + 0, 2) = 2` -> `prev2 = 2, prev1 = 2`.",
          "`i = 2 (4)`: `max(4 + 2, 2) = 6` -> `prev2 = 2, prev1 = 6`.",
          "`i = 3 (9)`: `max(9 + 2, 6) = 11` -> return `11`.",
        ],
      },
      algorithm: {
        steps: [
          "If `nums` is empty return `0`; initialize `prev2 = 0` and `prev1 = nums[0]`.",
          "For `i` from `1` to `n - 1`: compute `take = nums[i] + prev2`, `skip = prev1`, `cur = max(take, skip)`.",
          "Update `prev2 = prev1`, `prev1 = cur`.",
          "Return `prev1`.",
        ],
        pseudocode: `function nonAdjacent(nums):
    prev2 = 0; prev1 = nums[0]
    for i from 1 to length(nums) - 1:
        cur = max(nums[i] + prev2, prev1)
        prev2 = prev1
        prev1 = cur
    return prev1`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int nonAdjacent(vector<int>& nums) {
        if (nums.empty()) return 0;
        int prev2 = 0;
        int prev1 = nums[0];
        for (int i = 1; i < static_cast<int>(nums.size()); ++i) {
            int cur = max(nums[i] + prev2, prev1);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int nonAdjacent(int[] nums) {
        if (nums.length == 0) return 0;
        int prev2 = 0;
        int prev1 = nums[0];
        for (int i = 1; i < nums.length; i++) {
            int cur = Math.max(nums[i] + prev2, prev1);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}`,
        lineByLineNotes: [
          "Because `nums[i] >= 0` and `n <= 10^5, nums[i] <= 1000`, max sum is `<= 5 * 10^7`, fitting easily in 32-bit `int`.",
          "If `nums` could contain negative numbers, `max(nums[i] + prev2, prev1)` still handles it when `prev2` starts at `0` (empty subsequence allowed) and `prev1 = max(0, nums[0])`.",
        ],
        equivalenceNote:
          "Both C++ and Java run the exact `O(N)` time, `O(1)` space House Robber rolling DP.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Single pass through `N` array elements.",
        spaceExplanation: "Uses only constant scalar variables `prev2`, `prev1`, and `cur`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Pick / Not-Pick Plain Recursion",
          optimized: "Space-Optimized Bottom-Up 1D DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly encodes the inclusion/exclusion choice.",
          optimized: "Optimal linear time and constant memory for `N = 10^5`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup for `N > 30`.",
          optimized: "None for linear arrays; circular arrays require two passes (House Robber II).",
        },
      ],
      preferableReason:
        "Rolling 1D DP solves `N = 10^5` in one linear pass with `O(1)` auxiliary memory.",
      tradeoffNote:
        "Even simpler than keeping separate `include`/`exclude` states—both formulations are equivalent since `prev1` already summarizes the best valid choice up to `i - 1`.",
    },
    takeaways: {
      keyConcept:
        "Pick-or-skip recurrences over non-adjacent elements reduce to `dp[i] = max(nums[i] + dp[i - 2], dp[i - 1])`.",
      algorithmicPattern: "1D Linear DP (Pick / Not-Pick)",
      commonMistakes: [
        "Comparing only odd-index sum vs even-index sum—which fails on `[2, 1, 1, 2]` where picking index `0` and index `3` gives `4`.",
        "Stack overflow or TLE from unmemoized recursion.",
      ],
      edgeCases: [
        "`n = 1`: returns `nums[0]`.",
        "All zeros (`[0, 0, 0]`): returns `0`.",
      ],
      interviewTips: [
        "Use `[2, 1, 1, 2]` to immediately disprove the naive even-vs-odd parity idea.",
        "Show how this directly becomes the building block for circular House Robber.",
      ],
      relatedProblemIds: [
        "house-robber",
        "climbing-stairs",
        "frog-jump",
      ],
    },
  },
  {
    id: "house-robber",
    sequenceNumber: 389,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--1d-dp",
    topicTitle: "1D DP",
    title: "House robber",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Linear DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/house-robber",
      leetcodeUrl: "https://leetcode.com/problems/house-robber-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/house-robber-ii",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Houses along a circular street hold amounts `money[0..n-1]`. Adjacent houses—including the first (`0`) and last (`n - 1`) houses—cannot both be robbed without triggering the alarm. Return the maximum total money that can be robbed.",
      inputFormat:
        "An integer array `money` of length `n` (`1 <= n <= 10^5`, `0 <= money[i] <= 1000`).",
      outputFormat:
        "Return a single integer equal to the maximum loot obtainable without robbing two adjacent houses.",
      constraints: [
        "1 <= money.length <= 10^5",
        "0 <= money[i] <= 1000",
      ],
      examples: [
        {
          input: "money = [2, 1, 4, 9]",
          output: "10",
          explanation:
            "House 0 (2) and House 3 (9) are adjacent in the circle; robbing House 1 (1) and House 3 (9) gives 10.",
        },
        {
          input: "money = [1, 5, 2, 1, 6]",
          output: "11",
          explanation:
            "Robbing House 1 (5) and House 4 (6) avoids circular adjacency and yields 11.",
        },
      ],
      starterSignatureNote:
        "C++: `int houseRobber(vector<int>& money)` | Java: `public int houseRobber(int[] money)`.",
    },
    bruteForce: {
      label: "Two-Case Recursive Exclusion of First and Last House",
      intuition: {
        thinking:
          "Because house `0` and house `n - 1` cannot both be robbed, any valid circular selection must either omit house `n - 1` (living in `[0 .. n-2]`) or omit house `0` (living in `[1 .. n-1]`).",
        coreIdea:
          "If `n == 1`, return `money[0]`. Otherwise run the plain pick/skip linear recursion `robRec(money, start, idx)` separately on `[0 .. n-2]` and `[1 .. n-1]`, and return the larger result.",
        whyItWorks:
          "Breaking the circle by dropping either endpoint converts the circular constraint into two standard linear subproblems whose union covers every legal subset.",
      },
      visual: {
        title: "Circular Split into Two Linear Ranges on [2, 1, 4, 9]",
        caption: "Range A excludes last (9); Range B excludes first (2); max(6, 10) = 10.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Circular Input [2, 1, 4, 9]",
              statusNote: "index 0 and index 3 are neighbors",
              cells: [
                { label: "0: 2", highlight: "warn" },
                { label: "1: 1", highlight: "dim" },
                { label: "2: 4", highlight: "dim" },
                { label: "3: 9", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Range A: [0 .. n-2] = [2, 1, 4]",
              statusNote: "Best = 2 + 4 = 6",
              cells: [
                { label: "0: 2", highlight: "success" },
                { label: "1: 1", highlight: "dim" },
                { label: "2: 4", highlight: "success" },
              ],
            },
            {
              stepTitle: "Range B: [1 .. n-1] = [1, 4, 9]",
              statusNote: "Best = 1 + 9 = 10 (Winner)",
              cells: [
                { label: "1: 1", highlight: "success" },
                { label: "2: 4", highlight: "dim" },
                { label: "3: 9", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Endpoint Exclusion Split",
            desc: "Solves `[0..n-2]` and `[1..n-1]` independently to enforce circularity.",
          },
          {
            label: "Single-House Guard",
            desc: "Handles `n == 1` directly before splitting.",
          },
        ],
        walkthroughSteps: [
          "Check `n = 4 > 1`.",
          "Recurse on `[2, 1, 4]` -> best is `2 + 4 = 6`.",
          "Recurse on `[1, 4, 9]` -> best is `1 + 9 = 10`; return `max(6, 10) = 10`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n == 1`, return `money[0]`.",
          "Define `robRec(money, left, i)`: if `i < left`, return `0`; return `max(money[i] + robRec(money, left, i - 2), robRec(money, left, i - 1))`.",
          "Return `max(robRec(money, 0, n - 2), robRec(money, 1, n - 1))`.",
        ],
        pseudocode: `function houseRobber(money):
    n = length(money)
    if n == 1: return money[0]
    return max(robRec(money, 0, n - 2), robRec(money, 1, n - 1))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int robRec(const vector<int>& money, int left, int i) {
        if (i < left) return 0;
        if (i == left) return money[left];
        return max(money[i] + robRec(money, left, i - 2),
                   robRec(money, left, i - 1));
    }

public:
    int houseRobber(vector<int>& money) {
        int n = static_cast<int>(money.size());
        if (n == 1) return money[0];
        return max(robRec(money, 0, n - 2), robRec(money, 1, n - 1));
    }
};`,
        java: `import java.util.*;

class Solution {
    private int robRec(int[] money, int left, int i) {
        if (i < left) return 0;
        if (i == left) return money[left];
        return Math.max(money[i] + robRec(money, left, i - 2),
                        robRec(money, left, i - 1));
    }

    public int houseRobber(int[] money) {
        int n = money.length;
        if (n == 1) return money[0];
        return Math.max(robRec(money, 0, n - 2), robRec(money, 1, n - 1));
    }
}`,
        lineByLineNotes: [
          "The `if (n == 1)` check prevents an empty range `[0 .. -1]` when there is only one house.",
          "Both ranges share the exact same linear recurrence helper parameterized by `left`.",
        ],
        equivalenceNote:
          "Both C++ and Java split the circular array into `[0..n-2]` and `[1..n-1]` and solve each with plain pick/skip recursion.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation: "Two exponential recursive searches of depth `N - 1`.",
        spaceExplanation: "Call stack reaches depth `N - 1`.",
      },
    },
    optimized: {
      label: "Two-Pass Space-Optimized Linear DP",
      intuition: {
        thinking:
          "We keep the exact same circular split (`[0 .. n-2]` and `[1 .. n-1]`) but solve each linear slice with the `O(N)`-time, `O(1)`-space rolling House Robber helper.",
        coreIdea:
          "Write `robLinear(money, l, r)` using `prev2` and `prev1`. Handle `n == 1` by returning `money[0]`; otherwise return `max(robLinear(money, 0, n - 2), robLinear(money, 1, n - 1))`.",
        whyItWorks:
          "Zero extra arrays are copied (unlike slicing vectors), and each slice runs in `O(N)` time and `O(1)` space.",
        bruteForceBottleneck:
          "Plain recursion recomputes overlapping prefix subproblems `O(2^N)` times.",
        eliminatedWork:
          "Evaluates both linear slices in two crisp `O(N)` scans with scalar rolling states.",
        techniqueUsed: "Circular Reduction + Space-Optimized 1D DP",
        comparisonWithBruteForce:
          "Reduces time from `O(2^N)` to `O(N)` and space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "Two Linear DP Passes on money = [1, 5, 2, 1, 6]",
        caption: "Pass 1 over [1, 5, 2, 1] gives 6; Pass 2 over [5, 2, 1, 6] gives 11 -> max = 11.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "5", highlight: "success" },
            { index: "2", value: "2", highlight: "dim" },
            { index: "3", value: "1", highlight: "dim" },
            { index: "4", value: "6", highlight: "success" },
          ],
          bracket: { from: 1, to: 4, label: "Optimal Pass 2 range [1..4] -> 5 + 6 = 11" },
        },
        components: [
          {
            label: "robLinear(l, r) Helper",
            desc: "Runs rolling 1D DP over inclusive index range `[l, r]` without copying subarrays.",
          },
          {
            label: "Circular Max",
            desc: "Takes `max(robLinear(0, n - 2), robLinear(1, n - 1))`.",
          },
        ],
        walkthroughSteps: [
          "Pass 1 on `[0..3]` (`[1, 5, 2, 1]`): `dp = [1, 5, 5, 6]` -> `6`.",
          "Pass 2 on `[1..4]` (`[5, 2, 1, 6]`): `dp = [5, 5, 6, 11]` -> `11`.",
          "Return `max(6, 11) = 11`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n == 1`, return `money[0]`.",
          "Define `robLinear(money, l, r)`: initialize `prev2 = 0, prev1 = money[l]`, loop `i` from `l + 1` to `r` setting `cur = max(money[i] + prev2, prev1)`, shifting `prev2 = prev1, prev1 = cur`, and returning `prev1`.",
          "Return `max(robLinear(money, 0, n - 2), robLinear(money, 1, n - 1))`.",
        ],
        pseudocode: `function robLinear(money, l, r):
    prev2 = 0; prev1 = money[l]
    for i from l + 1 to r:
        cur = max(money[i] + prev2, prev1)
        prev2 = prev1; prev1 = cur
    return prev1

function houseRobber(money):
    n = length(money)
    if n == 1: return money[0]
    return max(robLinear(money, 0, n - 2), robLinear(money, 1, n - 1))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int robLinear(const vector<int>& money, int l, int r) {
        int prev2 = 0;
        int prev1 = money[l];
        for (int i = l + 1; i <= r; ++i) {
            int cur = max(money[i] + prev2, prev1);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }

public:
    int houseRobber(vector<int>& money) {
        int n = static_cast<int>(money.size());
        if (n == 1) return money[0];
        return max(robLinear(money, 0, n - 2), robLinear(money, 1, n - 1));
    }
};`,
        java: `import java.util.*;

class Solution {
    private int robLinear(int[] money, int l, int r) {
        int prev2 = 0;
        int prev1 = money[l];
        for (int i = l + 1; i <= r; i++) {
            int cur = Math.max(money[i] + prev2, prev1);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }

    public int houseRobber(int[] money) {
        int n = money.length;
        if (n == 1) return money[0];
        return Math.max(robLinear(money, 0, n - 2), robLinear(money, 1, n - 1));
    }
}`,
        lineByLineNotes: [
          "Passing bounds `(l, r)` directly avoids allocating two `O(N)` subarray slices.",
          "Works cleanly even for `n = 2` (`robLinear(0, 0)` vs `robLinear(1, 1)`).",
        ],
        equivalenceNote:
          "Both C++ and Java reuse an `O(1)`-space `robLinear(l, r)` helper over the two circularly valid ranges.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Runs two linear scans of length `N - 1` each (`2N` total steps).",
        spaceExplanation: "No subarray copies or DP tables; strictly constant scalar memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two-Range Plain Recursion",
          optimized: "Two-Pass Space-Optimized Linear DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple recursive reduction.",
          optimized: "Linear time and zero extra array allocations.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on `N > 30`.",
          optimized: "Must guard `n == 1` before calling `[0..n-2]` and `[1..n-1]`.",
        },
      ],
      preferableReason:
        "Two linear DP passes with index bounds solve the circular constraint in `O(N)` time and `O(1)` space.",
      tradeoffNote:
        "Using `(l, r)` index parameters is cleaner and faster than creating two temporary subarrays.",
    },
    takeaways: {
      keyConcept:
        "Break circular dependency between index `0` and `n - 1` by taking the max of linear solutions on `[0..n-2]` and `[1..n-1]`.",
      algorithmicPattern: "Circular DP Reduction -> Linear 1D DP",
      commonMistakes: [
        "Forgetting the `n == 1` edge case, which tries to access `money[1]` in `[1..0]` or returns `0` instead of `money[0]`.",
        "Allocating two copied vectors `[0..n-2]` and `[1..n-1]`, raising space from `O(1)` to `O(N)` unnecessarily.",
      ],
      edgeCases: [
        "`n = 1` (`[7]`): returns `7`.",
        "`n = 2` (`[5, 9]`): cannot rob both, returns `9`.",
      ],
      interviewTips: [
        "Explain why excluding `0` and excluding `n - 1` are not mutually exclusive (subsets omitting both are valid in both ranges), yet their union is all valid circular subsets.",
        "Reuse the exact linear House Robber helper with `(start, end)` bounds to keep code DRY.",
      ],
      relatedProblemIds: [
        "maximum-sum-of-non-adjacent-elements",
        "frog-jump",
        "ninja's-training",
      ],
    },
  },
  {
    id: "ninja's-training",
    sequenceNumber: 390,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--2d-dp",
    topicTitle: "2D DP",
    title: "Ninja's training",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Multi-State DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/ninja's-training",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/ninjas-training",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "A ninja plans an `n`-day training schedule with 3 daily activities (`0`: running, `1`: stealth, `2`: fighting). Given an `n x 3` matrix `matrix` of merit points where `matrix[i][j]` is the points earned for doing activity `j` on day `i`, find the maximum total points achievable if the same activity cannot be performed on two consecutive days.",
      inputFormat:
        "An `n x 3` integer matrix `matrix` (`1 <= n <= 10^4`, `0 <= matrix[i][j] <= 1000`).",
      outputFormat:
        "Return a single integer equal to the maximum merit points earnable across all `n` days.",
      constraints: [
        "1 <= n <= 10^4",
        "matrix[i].length == 3",
        "0 <= matrix[i][j] <= 1000",
      ],
      examples: [
        {
          input: "matrix = [[10, 40, 70], [20, 50, 80], [30, 60, 90]]",
          output: "210",
          explanation:
            "Day 0: fighting (70), Day 1: stealth (50), Day 2: fighting (90) -> 70 + 50 + 90 = 210.",
        },
        {
          input: "matrix = [[70, 40, 10], [180, 20, 5], [200, 60, 30]]",
          output: "290",
          explanation:
            "Day 0: running (70), Day 1: stealth (20), Day 2: running (200) -> 70 + 20 + 200 = 290.",
        },
      ],
      starterSignatureNote:
        "C++: `int ninjaTraining(vector<vector<int>>& matrix)` | Java: `public int ninjaTraining(int[][] matrix)`.",
    },
    bruteForce: {
      label: "Plain Recursion Tracking Day and Previous Activity",
      intuition: {
        thinking:
          "Because the only constraint between consecutive days is the previous day's activity `last`, knowing `(day, last)` completely defines the remaining subproblem.",
        coreIdea:
          "Define `solve(day, last)` returning max points from days `0..day` given `last in {0, 1, 2, 3}` was chosen on `day + 1` (`3` means no constraint yet). At `day == 0`, return `max(matrix[0][task])` for `task != last`; otherwise try every `task != last` and take `max(matrix[day][task] + solve(day - 1, task))`.",
        whyItWorks:
          "Tries all valid sequences where adjacent activities differ (`task != last`).",
      },
      visual: {
        title: "2-Choice Branching on Example 1: [[10,40,70],[20,50,80],[30,60,90]]",
        caption: "Each state (day, last) branches to 2 allowed tasks on day - 1, causing exponential overlap.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 210,
          nodes: [
            { id: "r", x: 190, y: 30, label: "(d=2, last=3)", sub: "max=210", highlight: "accent" },
            { id: "t0", x: 70, y: 95, label: "task 0 (30)", sub: "+ (1,0)" },
            { id: "t1", x: 190, y: 95, label: "task 1 (60)", sub: "+ (1,1)" },
            { id: "t2", x: 310, y: 95, label: "task 2 (90)", sub: "+ (1,2)=120", highlight: "success" },
            { id: "d1a", x: 255, y: 165, label: "d=1,t=0 (20)", sub: "+ max(40,70)" },
            { id: "d1b", x: 350, y: 165, label: "d=1,t=1 (50)", sub: "+70=120", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "t0" },
            { from: "r", to: "t1" },
            { from: "r", to: "t2", highlight: true },
            { from: "t2", to: "d1a" },
            { from: "t2", to: "d1b", highlight: true },
          ],
        },
        components: [
          {
            label: "State (day, last)",
            desc: "`last = 3` represents the unrestricted top-level choice on the final day.",
          },
          {
            label: "Consecutive Guard",
            desc: "Skips `task == last` at every recursive transition.",
          },
        ],
        walkthroughSteps: [
          "Top call `solve(2, 3)` evaluates tasks `0, 1, 2` on day 2.",
          "Picking task `2` (`90`) recurses to `solve(1, 2)`, which picks task `1` (`50`) + `solve(0, 1)` (`70`).",
          "Returns `90 + 50 + 70 = 210`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(day, last, matrix)`.",
          "If `day == 0`, return `max(matrix[0][task])` over `task in {0, 1, 2}` where `task != last`.",
          "Otherwise initialize `best = 0`; for each `task` in `0..2` with `task != last`, update `best = max(best, matrix[day][task] + solve(day - 1, task, matrix))`.",
          "Return `solve(n - 1, 3, matrix)`.",
        ],
        pseudocode: `function solve(day, last, matrix):
    if day == 0:
        return max(matrix[0][t] for t in 0..2 if t != last)
    best = 0
    for t in 0..2:
        if t != last:
            best = max(best, matrix[day][t] + solve(day - 1, t, matrix))
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int day, int last, const vector<vector<int>>& matrix) {
        if (day == 0) {
            int best = 0;
            for (int task = 0; task < 3; ++task) {
                if (task != last) {
                    best = max(best, matrix[0][task]);
                }
            }
            return best;
        }
        int best = 0;
        for (int task = 0; task < 3; ++task) {
            if (task != last) {
                best = max(best, matrix[day][task] + solve(day - 1, task, matrix));
            }
        }
        return best;
    }

public:
    int ninjaTraining(vector<vector<int>>& matrix) {
        return solve(static_cast<int>(matrix.size()) - 1, 3, matrix);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int day, int last, int[][] matrix) {
        if (day == 0) {
            int best = 0;
            for (int task = 0; task < 3; task++) {
                if (task != last) {
                    best = Math.max(best, matrix[0][task]);
                }
            }
            return best;
        }
        int best = 0;
        for (int task = 0; task < 3; task++) {
            if (task != last) {
                best = Math.max(best, matrix[day][task] + solve(day - 1, task, matrix));
            }
        }
        return best;
    }

    public int ninjaTraining(int[][] matrix) {
        return solve(matrix.length - 1, 3, matrix);
    }
}`,
        lineByLineNotes: [
          "Using `last = 3` cleanly encodes no restriction at the final day without duplicating the loop.",
          "At each step below the root, 2 choices branch out, giving `O(2^N)` recursive calls.",
        ],
        equivalenceNote:
          "Both C++ and Java run the identical `(day, last)` top-down recursion.",
      },
      complexity: {
        time: "O(3 * 2^N)",
        space: "O(N)",
        timeExplanation:
          "Starting from 3 choices on day `n - 1`, each earlier day branches 2 ways, yielding `O(2^N)` calls.",
        spaceExplanation: "Call-stack depth equals `N`.",
      },
    },
    optimized: {
      label: "Space-Optimized Bottom-Up 2D DP (3-State Rolling Array)",
      intuition: {
        thinking:
          "Instead of tracking what *tomorrow* picked (`last`), track `dp[task]` = the maximum points earned through `day` ending with `task` (`0, 1, or 2`). Each new day needs only the 3 previous day totals!",
        coreIdea:
          "Initialize `prev = matrix[0]` (size 3). For `day = 1 .. n - 1`, compute `cur[t] = matrix[day][t] + max(prev[other1], prev[other2])` for each `t in {0, 1, 2}`, then set `prev = cur`. Finally return `max(prev[0], prev[1], prev[2])`.",
        whyItWorks:
          "Every valid `n`-day schedule ends on some activity `t` on day `n - 1`, and its prefix through day `n - 2` must have ended on a different activity `p != t` with maximal merit.",
        bruteForceBottleneck:
          "Recursion recomputes identical `(day, last)` subproblems exponentially many times.",
        eliminatedWork:
          "Computes exactly 3 states per day iteratively using a constant 3-element array.",
        techniqueUsed: "Space-Optimized Multi-State 2D DP",
        comparisonWithBruteForce:
          "Drops time from `O(2^N)` to `O(N)` (`9 * N` ops) and space from `O(N)` stack to `O(1)`.",
      },
      visual: {
        title: "3-State Rolling DP Table on Example 1",
        caption: "Row i shows max points ending with activity 0, 1, or 2 on day i.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["Day 0", "Day 1", "Day 2"],
          colHeaders: ["Act 0", "Act 1", "Act 2"],
          cells: [
            [{ value: "10", highlight: "dim" }, { value: "40", highlight: "dim" }, { value: "70", highlight: "success" }],
            [{ value: "90", highlight: "dim" }, { value: "120", highlight: "success" }, { value: "120", highlight: "warn" }],
            [{ value: "150", highlight: "dim" }, { value: "180", highlight: "dim" }, { value: "210", highlight: "accent" }],
          ],
          footnote: "Day 2 Act 2: 90 + max(90, 120) = 210 (max of final row).",
        },
        components: [
          {
            label: "3-Element State Vector prev[3]",
            desc: "`prev[t]` stores best merit points ending with activity `t` on the previous day.",
          },
          {
            label: "Cross-Activity Transition",
            desc: "`cur[t] = matrix[day][t] + max_{p != t} prev[p]`.",
          },
        ],
        walkthroughSteps: [
          "Day 0: `prev = [10, 40, 70]`.",
          "Day 1: `cur = [20+70, 50+70, 80+40] = [90, 120, 120]`.",
          "Day 2: `cur = [30+120, 60+120, 90+120] = [150, 180, 210]` -> return `210`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `prev = [matrix[0][0], matrix[0][1], matrix[0][2]]`.",
          "For `day` from `1` to `n - 1`, allocate `cur[3]`.",
          "For each `t` in `0..2`: find `bestPrev = max(prev[p])` over `p != t`, and set `cur[t] = matrix[day][t] + bestPrev`.",
          "Assign `prev = cur`.",
          "Return `max({prev[0], prev[1], prev[2]})`.",
        ],
        pseudocode: `function ninjaTraining(matrix):
    prev = [matrix[0][0], matrix[0][1], matrix[0][2]]
    for day from 1 to length(matrix) - 1:
        cur = [0, 0, 0]
        for t in 0..2:
            bestPrev = max(prev[p] for p in 0..2 if p != t)
            cur[t] = matrix[day][t] + bestPrev
        prev = cur
    return max(prev[0], prev[1], prev[2])`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <vector>
using namespace std;

class Solution {
public:
    int ninjaTraining(vector<vector<int>>& matrix) {
        int n = static_cast<int>(matrix.size());
        array<int, 3> prev = {matrix[0][0], matrix[0][1], matrix[0][2]};

        for (int day = 1; day < n; ++day) {
            array<int, 3> cur = {0, 0, 0};
            for (int t = 0; t < 3; ++t) {
                int bestPrev = 0;
                for (int p = 0; p < 3; ++p) {
                    if (p != t) bestPrev = max(bestPrev, prev[p]);
                }
                cur[t] = matrix[day][t] + bestPrev;
            }
            prev = cur;
        }
        return max({prev[0], prev[1], prev[2]});
    }
};`,
        java: `import java.util.*;

class Solution {
    public int ninjaTraining(int[][] matrix) {
        int n = matrix.length;
        int[] prev = new int[]{matrix[0][0], matrix[0][1], matrix[0][2]};

        for (int day = 1; day < n; day++) {
            int[] cur = new int[3];
            for (int t = 0; t < 3; t++) {
                int bestPrev = 0;
                for (int p = 0; p < 3; p++) {
                    if (p != t) {
                        bestPrev = Math.max(bestPrev, prev[p]);
                    }
                }
                cur[t] = matrix[day][t] + bestPrev;
            }
            prev = cur;
        }
        return Math.max(prev[0], Math.max(prev[1], prev[2]));
    }
}`,
        lineByLineNotes: [
          "Using fixed-size 3-element arrays (`std::array<int, 3>` / `int[3]`) keeps memory strictly `O(1)` with zero vector reallocations.",
          "Handles `n == 1` naturally by returning `max(matrix[0])`.",
        ],
        equivalenceNote:
          "Both C++ and Java maintain a 3-activity rolling state array across `n` days.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Each of the `N - 1` days runs a constant `3 x 3 = 9` transition loop (`O(N)`).",
        spaceExplanation: "Stores only two 3-element arrays (`prev` and `cur`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Top-Down Recursion on (day, last)",
          optimized: "Space-Optimized 3-State Bottom-Up DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(3 * 2^N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mirrors day-by-day decision tree.",
          optimized: "Linear time and constant memory for `N = 10^4`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential TLE for `N > 30`.",
          optimized: "Assumes fixed small number of activities `K = 3` (generalizes to `O(N * K)` with prefix/suffix maxes if `K` is large).",
        },
      ],
      preferableReason:
        "3-state rolling DP computes the exact global optimum in `O(N)` time and `O(1)` space.",
      tradeoffNote:
        "If there were `K` activities (e.g., Paint House II), keeping the top-2 best values from `prev` reduces `O(N * K^2)` down to `O(N * K)`.",
    },
    takeaways: {
      keyConcept:
        "When today's choice restricts tomorrow's choice, include the current choice in the DP state: `dp[day][activity]`.",
      algorithmicPattern: "Multi-State 2D DP (State-Machine / Paint House Pattern)",
      commonMistakes: [
        "Picking the greedy maximum on every day (`max(matrix[day])`) except previous activity—fails on `[[70,40,10], [180,20,5], [200,60,30]]` (Example 2).",
        "Using `dp[3]` instead of `dp[4]` in top-down `last` notation without handling `last = 3` cleanly.",
      ],
      edgeCases: [
        "`n = 1`: returns the maximum of the 3 values in row `0`.",
        "Ties in daily merit points: DP tracks all 3 ending activities independently so downstream choices are never missed.",
      ],
      interviewTips: [
        "Show Example 2 (`[70, 40, 10], [180, 20, 5], [200, 60, 30]`) to prove why greedy fails (`180` blocks `200`, whereas `70 + 20 + 200 = 290`).",
        "Mention the `O(N * K)` generalization using `firstMax` and `secondMax` if `K` activities were arbitrary.",
      ],
      relatedProblemIds: [
        "maximum-sum-of-non-adjacent-elements",
        "house-robber",
        "minimum-falling-path-sum",
      ],
    },
  },
  {
    id: "grid-unique-paths",
    sequenceNumber: 391,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-grids",
    topicTitle: "DP on grids",
    title: "Grid unique paths",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Grid DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/grid-unique-paths",
      leetcodeUrl: "https://leetcode.com/problems/unique-paths/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/grid-unique-paths",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given integers `m` (rows) and `n` (columns) defining an `m x n` grid, return the total number of unique paths from the top-left cell `(0, 0)` to the bottom-right cell `(m - 1, n - 1)` when every move goes either one cell right or one cell down.",
      inputFormat: "Two integers `m` and `n` (`1 <= m, n <= 100`).",
      outputFormat:
        "Return an integer representing the number of distinct paths (guaranteed `<= 10^9`).",
      constraints: [
        "1 <= m, n <= 100",
        "The answer will not exceed 10^9",
      ],
      examples: [
        {
          input: "m = 3, n = 2",
          output: "3",
          explanation:
            "The 3 paths are: (R, D, D), (D, R, D), and (D, D, R).",
        },
        {
          input: "m = 2, n = 4",
          output: "4",
          explanation:
            "The 1 down move can occur in any of 4 positions among 3 right moves, giving 4 paths.",
        },
      ],
      starterSignatureNote:
        "C++: `int uniquePaths(int m, int n)` | Java: `public int uniquePaths(int m, int n)`.",
    },
    bruteForce: {
      label: "Plain Recursion Exploring Up and Left Predecessors",
      intuition: {
        thinking:
          "Since moves only go right or down, any path reaching cell `(r, c)` had to enter from `(r - 1, c)` (above) or `(r, c - 1)` (left).",
        coreIdea:
          "Define `paths(r, c)`: return `1` if `r == 0 && c == 0`, return `0` if `r < 0 || c < 0`, and otherwise return `paths(r - 1, c) + paths(r, c - 1)`.",
        whyItWorks:
          "Every grid path ends uniquely with either a downward step or a rightward step, partitioning all paths to `(r, c)` into two disjoint sets.",
      },
      visual: {
        title: "Recursive Call Tree on m = 3, n = 2 from (2, 1)",
        caption: "Repeated subproblems like paths(1, 0) are recomputed exponentially in larger grids.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 210,
          nodes: [
            { id: "p21", x: 180, y: 30, label: "(2, 1)", sub: "=3", highlight: "accent" },
            { id: "p11", x: 110, y: 95, label: "(1, 1)", sub: "=2", highlight: "success" },
            { id: "p20", x: 265, y: 95, label: "(2, 0)", sub: "=1" },
            { id: "p01", x: 55, y: 165, label: "(0, 1)", sub: "=1" },
            { id: "p10a", x: 155, y: 165, label: "(1, 0)", sub: "=1", highlight: "warn" },
            { id: "p10b", x: 265, y: 165, label: "(1, 0)", sub: "overlap!", highlight: "warn" },
          ],
          edges: [
            { from: "p21", to: "p11", label: "up", highlight: true },
            { from: "p21", to: "p20", label: "left" },
            { from: "p11", to: "p01", label: "up" },
            { from: "p11", to: "p10a", label: "left", highlight: true },
            { from: "p20", to: "p10b", label: "up" },
          ],
        },
        components: [
          {
            label: "Base Case (0, 0)",
            desc: "Returns `1` when reaching the origin; out-of-bounds returns `0`.",
          },
          {
            label: "Two-Way Branch",
            desc: "Sums `paths(r - 1, c)` and `paths(r, c - 1)`.",
          },
        ],
        walkthroughSteps: [
          "`paths(0, 1) = 1`, `paths(1, 0) = 1`.",
          "`paths(1, 1) = 1 + 1 = 2`, `paths(2, 0) = paths(1, 0) = 1`.",
          "`paths(2, 1) = 2 + 1 = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(r, c)`.",
          "If `r == 0 && c == 0`, return `1`; if `r < 0 || c < 0`, return `0`.",
          "Return `solve(r - 1, c) + solve(r, c - 1)`.",
          "Invoke `solve(m - 1, n - 1)`.",
        ],
        pseudocode: `function solve(r, c):
    if r == 0 and c == 0: return 1
    if r < 0 or c < 0: return 0
    return solve(r - 1, c) + solve(r, c - 1)`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

class Solution {
private:
    int solve(int r, int c) {
        if (r == 0 && c == 0) return 1;
        if (r < 0 || c < 0) return 0;
        return solve(r - 1, c) + solve(r, c - 1);
    }

public:
    int uniquePaths(int m, int n) {
        return solve(m - 1, n - 1);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int r, int c) {
        if (r == 0 && c == 0) return 1;
        if (r < 0 || c < 0) return 0;
        return solve(r - 1, c) + solve(r, c - 1);
    }

    public int uniquePaths(int m, int n) {
        return solve(m - 1, n - 1);
    }
}`,
        lineByLineNotes: [
          "Returning `0` for `r < 0 || c < 0` eliminates separate edge-row/edge-column checks.",
          "Explores `O(2^(m+n))` calls, which times out well before `m, n = 100`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical top-down grid recursion.",
      },
      complexity: {
        time: "O(2^(M + N))",
        space: "O(M + N)",
        timeExplanation:
          "Each path of length `M + N - 2` branches binary choices, leading to exponential calls.",
        spaceExplanation: "Call stack depth is at most `M + N`.",
      },
    },
    optimized: {
      label: "Space-Optimized 1D Row DP",
      intuition: {
        thinking:
          "In the 2D table `dp[r][c] = dp[r - 1][c] + dp[r][c - 1]`, computing row `r` from left to right only reads `dp[r - 1][c]` (currently stored in `dp[c]`) and `dp[r][c - 1]` (already updated in `dp[c - 1]`).",
        coreIdea:
          "Initialize a 1D array `dp` of length `n` filled with `1` (representing row `0`, where every cell has 1 straight-right path). For each remaining row `r = 1 .. m - 1` and column `c = 1 .. n - 1`, update `dp[c] += dp[c - 1]`. Return `dp[n - 1]`.",
        whyItWorks:
          "Before updating `dp[c]`, `dp[c]` holds the value from row `r - 1` (top neighbor), while `dp[c - 1]` has already been updated for row `r` (left neighbor), making `dp[c] = dp[c] + dp[c - 1]` exact in-place.",
        bruteForceBottleneck:
          "Top-down recursion recomputes overlapping `(r, c)` cells exponentially many times.",
        eliminatedWork:
          "Computes each grid cell's path count once in `O(1)` time using a single `O(N)` row buffer.",
        techniqueUsed: "Space-Optimized 1D Grid Dynamic Programming",
        comparisonWithBruteForce:
          "Reduces runtime from `O(2^(M + N))` to `O(M * N)` and space from `O(M + N)` stack to `O(N)`.",
      },
      visual: {
        title: "2D Path Counts Collapsed into 1D Row DP for m = 3, n = 2",
        caption: "Row 0 starts as [1, 1]; Row 1 updates dp[1] = 1 + 1 = 2; Row 2 updates dp[1] = 2 + 1 = 3.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r0", "r1", "r2"],
          colHeaders: ["c0", "c1"],
          cells: [
            [{ value: "1", highlight: "dim" }, { value: "1", highlight: "dim" }],
            [{ value: "1", highlight: "dim" }, { value: "2", highlight: "success" }],
            [{ value: "1", highlight: "dim" }, { value: "3", highlight: "accent" }],
          ],
          footnote: "1D array evolution: [1, 1] -> [1, 2] -> [1, 3].",
        },
        components: [
          {
            label: "1D Row Buffer dp[0..n-1]",
            desc: "Initialized to all `1`s since row `0` and column `0` each have `1` path.",
          },
          {
            label: "In-Place Prefix Addition",
            desc: "`dp[c] += dp[c - 1]` merges top (`dp[c]`) and left (`dp[c - 1]`).",
          },
        ],
        walkthroughSteps: [
          "Init `dp = [1, 1]` for row 0.",
          "Row 1: `dp[1] = dp[1] + dp[0] = 1 + 1 = 2` -> `dp = [1, 2]`.",
          "Row 2: `dp[1] = dp[1] + dp[0] = 2 + 1 = 3` -> return `dp[1] = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "Create `dp` of size `n` initialized to `1`.",
          "For `r` from `1` to `m - 1`: for `c` from `1` to `n - 1`: set `dp[c] += dp[c - 1]`.",
          "Return `dp[n - 1]`.",
        ],
        pseudocode: `function uniquePaths(m, n):
    dp = array(n, 1)
    for r from 1 to m - 1:
        for c from 1 to n - 1:
            dp[c] += dp[c - 1]
    return dp[n - 1]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int uniquePaths(int m, int n) {
        vector<int> dp(n, 1);
        for (int r = 1; r < m; ++r) {
            for (int c = 1; c < n; ++c) {
                dp[c] += dp[c - 1];
            }
        }
        return dp[n - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int uniquePaths(int m, int n) {
        int[] dp = new int[n];
        Arrays.fill(dp, 1);
        for (int r = 1; r < m; r++) {
            for (int c = 1; c < n; c++) {
                dp[c] += dp[c - 1];
            }
        }
        return dp[n - 1];
    }
}`,
        lineByLineNotes: [
          "Column `0` remains `1` on every row, so the inner loop starts directly at `c = 1`.",
          "For `m = 1` or `n = 1`, loops are skipped and `1` is returned immediately.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical in-place 1D row DP over `(m - 1) * (n - 1)` updates.",
      },
      complexity: {
        time: "O(M * N)",
        space: "O(N)",
        timeExplanation:
          "Nested loops execute `(M - 1) * (N - 1)` additions (`<= 10^4` for `M, N <= 100`).",
        spaceExplanation: "Stores a single 1D array of size `N` (or `min(M, N)` by swapping).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Plain Top-Down Grid Recursion",
          optimized: "Space-Optimized 1D Row DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^(M + N))",
          optimized: "O(M * N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(M + N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial 4-line recursive formula.",
          optimized: "Fast `O(M * N)` DP that extends directly to obstacles (Unique Paths II).",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup even for `15 x 15`.",
          optimized: "Combinatorics `C(m+n-2, min(m-1, n-1))` achieves `O(min(M, N))` time and `O(1)` space when there are no obstacles.",
        },
      ],
      preferableReason:
        "1D Row DP avoids exponential recomputation in `O(M * N)` time and `O(N)` space while generalizing cleanly to grids with obstacles.",
      tradeoffNote:
        "When no obstacles exist, any valid path has `m - 1` down steps and `n - 1` right steps, so binomial coefficient `C(m + n - 2, m - 1)` solves it in `O(min(m, n))` time and `O(1)` space using 64-bit arithmetic.",
    },
    takeaways: {
      keyConcept:
        "Each cell's path count equals `top + left`, allowing a 2D grid DP table to collapse into a single rolling 1D row.",
      algorithmicPattern: "2D Grid DP (Space-Optimized to 1D)",
      commonMistakes: [
        "Forgetting `r == 0 || c == 0` base cases (1 way along the top row and left column).",
        "Updating `dp[c]` right-to-left instead of left-to-right when collapsing to 1D—which breaks the `dp[c - 1]` left-neighbor dependency.",
      ],
      edgeCases: [
        "`m = 1` or `n = 1`: only 1 straight path exists -> returns `1`.",
        "`m = 1, n = 1`: already at destination -> returns `1`.",
      ],
      interviewTips: [
        "Present the `O(M * N)` 1D DP first, then mention the `O(min(M, N))` combinatorial formula `C(m + n - 2, min(m-1, n-1))` as a bonus optimization.",
        "Also note you can allocate `dp` of size `min(m, n)` to guarantee `O(min(M, N))` space.",
      ],
      relatedProblemIds: [
        "unique-paths-ii",
        "minimum-falling-path-sum",
        "triangle",
      ],
    },
  },
  {
    id: "unique-paths-ii",
    sequenceNumber: 392,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-grids",
    topicTitle: "DP on grids",
    title: "Unique paths II",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Grid DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/unique-paths-ii",
      leetcodeUrl: "https://leetcode.com/problems/unique-paths-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/unique-paths-ii-obstacles",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `m x n` binary grid `matrix` where `0` denotes an open cell and `1` denotes an obstacle, return the number of unique paths from `(0, 0)` to `(m - 1, n - 1)` moving only right or down, without stepping on any obstacle cell.",
      inputFormat:
        "An `m x n` integer matrix `matrix` (`1 <= m, n <= 100`) with entries `0` or `1`.",
      outputFormat:
        "Return a single integer equal to the number of valid obstacle-free paths (guaranteed `<= 10^9`).",
      constraints: [
        "m == matrix.length, n == matrix[0].length",
        "1 <= m, n <= 100",
        "matrix[i][j] is 0 or 1",
        "The answer will not exceed 10^9",
      ],
      examples: [
        {
          input: "matrix = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]",
          output: "2",
          explanation:
            "The center cell (1,1) is blocked, leaving 2 valid paths: around the top-right and around the bottom-left.",
        },
        {
          input: "matrix = [[0, 0, 0], [0, 0, 1], [0, 1, 0]]",
          output: "0",
          explanation:
            "Both predecessors of (2, 2)—namely (1, 2) and (2, 1)—are obstacles, so 0 paths reach the destination.",
        },
      ],
      starterSignatureNote:
        "C++: `int uniquePathsWithObstacles(vector<vector<int>>& matrix)` | Java: `public int uniquePathsWithObstacles(int[][] matrix)`.",
    },
    bruteForce: {
      label: "Plain Recursion Zeroing Out Blocked Cells",
      intuition: {
        thinking:
          "This is the same right/down path counting recurrence as Grid Unique Paths, except any cell marked `1` contributes `0` paths.",
        coreIdea:
          "Define `solve(r, c)`: if `r < 0 || c < 0 || matrix[r][c] == 1`, return `0`; if `r == 0 && c == 0`, return `1`; otherwise return `solve(r - 1, c) + solve(r, c - 1)`.",
        whyItWorks:
          "Checking `matrix[r][c] == 1` before `r == 0 && c == 0` handles both a blocked destination and a blocked start cell cleanly.",
      },
      visual: {
        title: "Obstacle-Pruned Recursion on [[0, 0, 0], [0, 1, 0], [0, 0, 0]]",
        caption: "Cell (1, 1) has obstacle 1, immediately returning 0 to both (2, 1) and (1, 2).",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 210,
          nodes: [
            { id: "p22", x: 190, y: 30, label: "(2, 2)", sub: "=2", highlight: "accent" },
            { id: "p12", x: 110, y: 95, label: "(1, 2)", sub: "=1", highlight: "success" },
            { id: "p21", x: 270, y: 95, label: "(2, 1)", sub: "=1", highlight: "success" },
            { id: "p02", x: 55, y: 165, label: "(0, 2)", sub: "=1" },
            { id: "p11a", x: 155, y: 165, label: "(1, 1)", sub: "blocked -> 0", highlight: "pruned" },
            { id: "p11b", x: 235, y: 165, label: "(1, 1)", sub: "blocked -> 0", highlight: "pruned" },
            { id: "p20", x: 325, y: 165, label: "(2, 0)", sub: "=1" },
          ],
          edges: [
            { from: "p22", to: "p12", label: "up", highlight: true },
            { from: "p22", to: "p21", label: "left", highlight: true },
            { from: "p12", to: "p02", label: "up" },
            { from: "p12", to: "p11a", label: "left", dashed: true },
            { from: "p21", to: "p11b", label: "up", dashed: true },
            { from: "p21", to: "p20", label: "left" },
          ],
        },
        components: [
          {
            label: "Obstacle Base Guard",
            desc: "Checks `matrix[r][c] == 1` before `r == 0 && c == 0` so a blocked `(0, 0)` returns `0`.",
          },
          {
            label: "Overlap on Open Cells",
            desc: "In open regions, subproblems still overlap exponentially without DP.",
          },
        ],
        walkthroughSteps: [
          "`solve(1, 1)` immediately returns `0` because `matrix[1][1] == 1`.",
          "`solve(1, 2) = solve(0, 2) + 0 = 1`; `solve(2, 1) = 0 + solve(2, 0) = 1`.",
          "`solve(2, 2) = 1 + 1 = 2`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(r, c, matrix)`.",
          "If `r < 0 || c < 0 || matrix[r][c] == 1`, return `0`.",
          "If `r == 0 && c == 0`, return `1`.",
          "Return `solve(r - 1, c, matrix) + solve(r, c - 1, matrix)`.",
        ],
        pseudocode: `function solve(r, c, matrix):
    if r < 0 or c < 0 or matrix[r][c] == 1: return 0
    if r == 0 and c == 0: return 1
    return solve(r - 1, c, matrix) + solve(r, c - 1, matrix)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    int solve(int r, int c, const vector<vector<int>>& matrix) {
        if (r < 0 || c < 0 || matrix[r][c] == 1) return 0;
        if (r == 0 && c == 0) return 1;
        return solve(r - 1, c, matrix) + solve(r, c - 1, matrix);
    }

public:
    int uniquePathsWithObstacles(vector<vector<int>>& matrix) {
        int m = static_cast<int>(matrix.size());
        int n = static_cast<int>(matrix[0].size());
        return solve(m - 1, n - 1, matrix);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int r, int c, int[][] matrix) {
        if (r < 0 || c < 0 || matrix[r][c] == 1) return 0;
        if (r == 0 && c == 0) return 1;
        return solve(r - 1, c, matrix) + solve(r, c - 1, matrix);
    }

    public int uniquePathsWithObstacles(int[][] matrix) {
        int m = matrix.length;
        int n = matrix[0].length;
        return solve(m - 1, n - 1, matrix);
    }
}`,
        lineByLineNotes: [
          "Checking `matrix[r][c] == 1` ahead of `r == 0 && c == 0` ensures a `1` at the start cell yields `0`.",
          "Fails with exponential time on sparse-obstacle `100 x 100` grids.",
        ],
        equivalenceNote:
          "Both C++ and Java run the identical top-down obstacle-guarded grid recursion.",
      },
      complexity: {
        time: "O(2^(M + N))",
        space: "O(M + N)",
        timeExplanation:
          "Worst-case open grid makes `O(2^(M + N))` recursive calls.",
        spaceExplanation: "Call stack depth reaches `M + N`.",
      },
    },
    optimized: {
      label: "Space-Optimized 1D Row DP with Obstacle Reset",
      intuition: {
        thinking:
          "Unlike obstacle-free grids, combinatorics cannot easily bypass arbitrary obstacles, whereas 1D row DP handles any obstacle simply by resetting `dp[c] = 0` wherever `matrix[r][c] == 1`!",
        coreIdea:
          "Maintain `dp` of size `n` initialized to `0`, with `dp[0] = (matrix[0][0] == 0 ? 1 : 0)`. Iterate `r` from `0` to `m - 1` and `c` from `0` to `n - 1`: if `matrix[r][c] == 1`, set `dp[c] = 0`; else if `c > 0`, add `dp[c] += dp[c - 1]`. Return `dp[n - 1]`.",
        whyItWorks:
          "On row `0`, `dp[0]` starts at `1` (if open) and propagates right until hitting a `1`, which zeros `dp[c]` and every cell to its right on row `0`. On subsequent rows, `dp[c]` keeps its top-neighbor value unless `matrix[r][c] == 1` resets it to `0`, then adds the updated left neighbor `dp[c - 1]`.",
        bruteForceBottleneck:
          "Exponential top-down recursion recomputes overlapping paths.",
        eliminatedWork:
          "Evaluates every cell `(r, c)` once in `O(1)` time using a single `O(N)` row array.",
        techniqueUsed: "Space-Optimized 1D Grid DP with Obstacle Zeroing",
        comparisonWithBruteForce:
          "Improves time from `O(2^(M + N))` to `O(M * N)` and space from `O(M + N)` stack to `O(N)`.",
      },
      visual: {
        title: "1D Row DP Evolution on Example 1: [[0,0,0],[0,1,0],[0,0,0]]",
        caption: "Obstacle at (1, 1) resets dp[1] = 0 in Row 1, leaving dp[2] = 1 from top.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r0", "r1", "r2"],
          colHeaders: ["c0", "c1", "c2"],
          cells: [
            [{ value: "1", highlight: "dim" }, { value: "1", highlight: "dim" }, { value: "1", highlight: "dim" }],
            [{ value: "1", highlight: "dim" }, { value: "0 (X)", highlight: "warn" }, { value: "1", highlight: "success" }],
            [{ value: "1", highlight: "dim" }, { value: "1", highlight: "success" }, { value: "2", highlight: "accent" }],
          ],
          footnote: "Row 0: [1,1,1] -> Row 1: [1,0,1] -> Row 2: [1,1,2].",
        },
        components: [
          {
            label: "Obstacle Reset Rule",
            desc: "When `matrix[r][c] == 1`, immediately overwrite `dp[c] = 0`.",
          },
          {
            label: "Column-0 Guard",
            desc: "If `matrix[r][0] == 1`, `dp[0]` becomes `0` and stays `0` for all rows below.",
          },
        ],
        walkthroughSteps: [
          "Start `dp = [1, 0, 0]` (`matrix[0][0] == 0`).",
          "Row 0 finishes with `dp = [1, 1, 1]`.",
          "Row 1 sets `dp[1] = 0` (obstacle) -> `dp = [1, 0, 1]`; Row 2 accumulates -> `[1, 1, 2]` -> returns `2`.",
        ],
      },
      algorithm: {
        steps: [
          "If `matrix[0][0] == 1`, return `0` immediately.",
          "Create `dp` of size `n` filled with `0` and set `dp[0] = 1`.",
          "For `r` from `0` to `m - 1`, and `c` from `0` to `n - 1`: if `matrix[r][c] == 1`, set `dp[c] = 0`; else if `c > 0`, set `dp[c] += dp[c - 1]`.",
          "Return `dp[n - 1]`.",
        ],
        pseudocode: `function uniquePathsWithObstacles(matrix):
    m = rows(matrix); n = cols(matrix)
    if matrix[0][0] == 1: return 0
    dp = array(n, 0); dp[0] = 1
    for r from 0 to m - 1:
        for c from 0 to n - 1:
            if matrix[r][c] == 1:
                dp[c] = 0
            else if c > 0:
                dp[c] += dp[c - 1]
    return dp[n - 1]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int uniquePathsWithObstacles(vector<vector<int>>& matrix) {
        int m = static_cast<int>(matrix.size());
        int n = static_cast<int>(matrix[0].size());
        if (matrix[0][0] == 1 || matrix[m - 1][n - 1] == 1) return 0;

        vector<long long> dp(n, 0);
        dp[0] = 1;
        for (int r = 0; r < m; ++r) {
            for (int c = 0; c < n; ++c) {
                if (matrix[r][c] == 1) {
                    dp[c] = 0;
                } else if (c > 0) {
                    dp[c] += dp[c - 1];
                }
            }
        }
        return static_cast<int>(dp[n - 1]);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int uniquePathsWithObstacles(int[][] matrix) {
        int m = matrix.length;
        int n = matrix[0].length;
        if (matrix[0][0] == 1 || matrix[m - 1][n - 1] == 1) return 0;

        long[] dp = new long[n];
        dp[0] = 1;
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (matrix[r][c] == 1) {
                    dp[c] = 0;
                } else if (c > 0) {
                    dp[c] += dp[c - 1];
                }
            }
        }
        return (int) dp[n - 1];
    }
}`,
        lineByLineNotes: [
          "Early-returning `0` when either `(0, 0)` or `(m - 1, n - 1)` is `1` handles blocked endpoints immediately.",
          "Using 64-bit `long long` / `long` for `dp` gives headroom if an earlier unreachable sub-grid accumulates paths above `2^31 - 1` before hitting obstacles near the end.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical 1D row-by-row obstacle-aware DP.",
      },
      complexity: {
        time: "O(M * N)",
        space: "O(N)",
        timeExplanation:
          "Visits each of the `M * N` cells once in `O(1)` time (`<= 10^4` operations).",
        spaceExplanation: "Uses a single 1D DP array of size `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Plain Recursion with Obstacle Base Case",
          optimized: "Space-Optimized 1D Row DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^(M + N))",
          optimized: "O(M * N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(M + N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple recursive translation.",
          optimized: "Handles arbitrary obstacle layouts in `O(M * N)` time and `O(N)` space.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential TLE on `100 x 100` grids.",
          optimized: "Cannot shortcut with `C(m+n-2, m-1)` due to arbitrary obstacle positions.",
        },
      ],
      preferableReason:
        "1D Row DP naturally zeroes blocked cells in-place and runs in `O(M * N)` time and `O(N)` space.",
      tradeoffNote:
        "Starting the row loop at `r = 0` with `dp[0] = 1` keeps row-0 obstacle propagation unified with every other row.",
    },
    takeaways: {
      keyConcept:
        "In obstacle grid DP, simply overwrite `dp[r][c] = 0` (or `dp[c] = 0` in 1D) whenever cell `(r, c)` is blocked.",
      algorithmicPattern: "2D Grid DP with Obstacles",
      commonMistakes: [
        "Initializing the whole first row/column of `dp` to `1` even after encountering an obstacle—every cell after a `1` in row `0` or col `0` must be `0`!",
        "Forgetting to check whether the start cell `(0, 0)` or destination `(m - 1, n - 1)` itself is an obstacle.",
      ],
      edgeCases: [
        "Start cell `matrix[0][0] == 1` or end cell `matrix[m-1][n-1] == 1`: always returns `0`.",
        "`1 x 1` grid: `[[0]]` returns `1`, `[[1]]` returns `0`.",
      ],
      interviewTips: [
        "Explain why `(0, 0)` being `1` must zero out everything, and why updating from `r = 0` in a single nested loop handles both row 0 and col 0 obstacles automatically.",
        "Mention using `long` internally if intermediate cells might overflow 32-bit `int` before being blocked later.",
      ],
      relatedProblemIds: [
        "grid-unique-paths",
        "minimum-falling-path-sum",
        "triangle",
      ],
    },
  },
  {
    id: "minimum-falling-path-sum",
    sequenceNumber: 393,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-grids",
    topicTitle: "DP on grids",
    title: "Minimum Falling Path Sum",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Grid DP"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/minimum-falling-path-sum",
      leetcodeUrl: "https://leetcode.com/problems/minimum-falling-path-sum/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/minimum-falling-path-sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `m x n` integer matrix `matrix` (which can contain negative numbers), return the minimum sum of a falling path starting at any cell in row `0` and ending at any cell in row `m - 1`, where each step moves from `(r, c)` to `(r + 1, c - 1)`, `(r + 1, c)`, or `(r + 1, c + 1)`.",
      inputFormat:
        "An `m x n` 2D integer matrix `matrix` (`1 <= m, n <= 100`, `-1000 <= matrix[i][j] <= 1000`).",
      outputFormat:
        "Return a single integer equal to the minimum falling path sum from the top row to the bottom row.",
      constraints: [
        "m == matrix.length, n == matrix[0].length",
        "1 <= m, n <= 100",
        "-1000 <= matrix[i][j] <= 1000",
      ],
      examples: [
        {
          input:
            "matrix = [[1, 2, 10, 4], [100, 3, 2, 1], [1, 1, 20, 2], [1, 2, 2, 1]]",
          output: "6",
          explanation:
            "Path (0, 0)=1 -> (1, 1)=3 -> (2, 1)=1 -> (3, 0)=1 (or (0, 1)=2 -> (1, 2)=2 -> (2, 1)=1 -> (3, 0)=1) gives sum 1 + 3 + 1 + 1 = 6.",
        },
        {
          input: "matrix = [[1, 4, 3, 1], [2, 3, -1, -1], [1, 1, -1, 8]]",
          output: "-1",
          explanation:
            "Start at (0, 3)=1 -> (1, 2)=-1 -> (2, 2)=-1 gives sum 1 + (-1) + (-1) = -1.",
        },
      ],
      starterSignatureNote:
        "C++: `int minFallingPathSum(vector<vector<int>>& matrix)` | Java: `public int minFallingPathSum(int[][] matrix)`.",
    },
    bruteForce: {
      label: "Plain 3-Way Recursion Over Every Ending Column",
      intuition: {
        thinking:
          "Any cell `(r, c)` in row `r > 0` can be reached from up to three cells in row `r - 1`: directly above `(r - 1, c)`, up-left `(r - 1, c - 1)`, or up-right `(r - 1, c + 1)`.",
        coreIdea:
          "Define `solve(r, c)`: if `c < 0 || c >= cols`, return a large sentinel `INF`; if `r == 0`, return `matrix[0][c]`. Otherwise return `matrix[r][c] + min(solve(r - 1, c - 1), solve(r - 1, c), solve(r - 1, c + 1))`. Take the minimum of `solve(rows - 1, c)` over all columns `c`.",
        whyItWorks:
          "Evaluates every valid downward 3-branching path ending at any bottom-row column and picks the global minimum.",
      },
      visual: {
        title: "3-Way Predecessor Branching on Example 2 (3 x 4)",
        caption: "From (2, 2) = -1, recursion checks (1, 1)=3, (1, 2)=-1, and (1, 3)=-1.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 210,
          nodes: [
            { id: "r22", x: 190, y: 30, label: "(2,2) val=-1", sub: "min=-1", highlight: "accent" },
            { id: "r11", x: 75, y: 95, label: "(1,1) val=3", sub: "min=4" },
            { id: "r12", x: 190, y: 95, label: "(1,2) val=-1", sub: "min=0", highlight: "success" },
            { id: "r13", x: 305, y: 95, label: "(1,3) val=-1", sub: "min=0", highlight: "success" },
            { id: "r01", x: 120, y: 165, label: "(0,1)=4" },
            { id: "r02", x: 205, y: 165, label: "(0,2)=3" },
            { id: "r03", x: 295, y: 165, label: "(0,3)=1", highlight: "success" },
          ],
          edges: [
            { from: "r22", to: "r11", label: "diag-L" },
            { from: "r22", to: "r12", label: "up", highlight: true },
            { from: "r22", to: "r13", label: "diag-R" },
            { from: "r12", to: "r01" },
            { from: "r12", to: "r02" },
            { from: "r12", to: "r03", label: "min=1", highlight: true },
          ],
        },
        components: [
          {
            label: "Out-of-Bounds Sentinel",
            desc: "Uses `1e9` (not `INT_MAX`) so adding a negative `matrix[r][c]` never overflows.",
          },
          {
            label: "All-Column Driver",
            desc: "Starts recursion from every column `c = 0 .. cols - 1` of the last row.",
          },
        ],
        walkthroughSteps: [
          "Evaluate `solve(2, c)` for `c = 0, 1, 2, 3`.",
          "`solve(2, 2)` takes `-1 + min(solve(1, 1), solve(1, 2), solve(1, 3))`.",
          "`solve(1, 2) = -1 + min(4, 3, 1) = 0`, giving `solve(2, 2) = -1 + 0 = -1`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(r, c, matrix)`: if `c < 0 || c >= cols`, return `1e9`.",
          "If `r == 0`, return `matrix[0][c]`.",
          "Compute `up = solve(r - 1, c)`, `upLeft = solve(r - 1, c - 1)`, `upRight = solve(r - 1, c + 1)`.",
          "Return `matrix[r][c] + min({up, upLeft, upRight})`.",
          "Return `min_{0 <= c < cols} solve(rows - 1, c, matrix)`.",
        ],
        pseudocode: `function solve(r, c, matrix):
    if c < 0 or c >= cols(matrix): return 1e9
    if r == 0: return matrix[0][c]
    return matrix[r][c] + min(
        solve(r - 1, c - 1, matrix),
        solve(r - 1, c, matrix),
        solve(r - 1, c + 1, matrix)
    )`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
private:
    static constexpr int INF = 1000000000;

    int solve(int r, int c, const vector<vector<int>>& matrix) {
        int cols = static_cast<int>(matrix[0].size());
        if (c < 0 || c >= cols) return INF;
        if (r == 0) return matrix[0][c];
        int upLeft = solve(r - 1, c - 1, matrix);
        int up = solve(r - 1, c, matrix);
        int upRight = solve(r - 1, c + 1, matrix);
        return matrix[r][c] + min({upLeft, up, upRight});
    }

public:
    int minFallingPathSum(vector<vector<int>>& matrix) {
        int rows = static_cast<int>(matrix.size());
        int cols = static_cast<int>(matrix[0].size());
        int ans = INT_MAX;
        for (int c = 0; c < cols; ++c) {
            ans = min(ans, solve(rows - 1, c, matrix));
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int INF = 1_000_000_000;

    private int solve(int r, int c, int[][] matrix) {
        int cols = matrix[0].length;
        if (c < 0 || c >= cols) return INF;
        if (r == 0) return matrix[0][c];
        int upLeft = solve(r - 1, c - 1, matrix);
        int up = solve(r - 1, c, matrix);
        int upRight = solve(r - 1, c + 1, matrix);
        return matrix[r][c] + Math.min(up, Math.min(upLeft, upRight));
    }

    public int minFallingPathSum(int[][] matrix) {
        int rows = matrix.length;
        int cols = matrix[0].length;
        int ans = Integer.MAX_VALUE;
        for (int c = 0; c < cols; c++) {
            ans = Math.min(ans, solve(rows - 1, c, matrix));
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Uses `rows = matrix.size()` and `cols = matrix[0].size()` separately so rectangular matrices (`3 x 4` in Example 2) work accurately.",
          "Sentinel `1e9` avoids signed overflow when adding `matrix[r][c]` (`-1000..1000`) while staying well above max possible path sum (`100 * 1000 = 10^5`).",
        ],
        equivalenceNote:
          "Both C++ and Java compute the 3-way top-down recursion over all bottom-row ending columns.",
      },
      complexity: {
        time: "O(N * 3^M)",
        space: "O(M)",
        timeExplanation:
          "Each of the `N` ending columns triggers a 3-way branching recursion of depth `M`.",
        spaceExplanation: "Maximum recursion depth is `M`.",
      },
    },
    optimized: {
      label: "Space-Optimized Bottom-Up 1D Row DP",
      intuition: {
        thinking:
          "Row `r` depends only on row `r - 1`. Maintaining just two 1D arrays `prev` and `cur` of length `cols` computes every cell's minimum falling sum in `O(M * N)` time and `O(N)` space.",
        coreIdea:
          "Initialize `prev = matrix[0]`. For `r = 1 .. rows - 1`, compute `cur[c] = matrix[r][c] + min(prev[c], prev[c-1], prev[c+1])` (guarding `c - 1 >= 0` and `c + 1 < cols`), then set `prev = cur`. Return the minimum value in `prev`.",
        whyItWorks:
          "Using a separate `cur` buffer prevents overwriting `prev[c]` before `cur[c + 1]` reads it as its up-left neighbor.",
        bruteForceBottleneck:
          "Top-down 3-way recursion recomputes overlapping `(r, c)` cells up to `O(3^M)` times.",
        eliminatedWork:
          "Evaluates each cell `(r, c)` exactly once in `O(1)` time without touching the input matrix.",
        techniqueUsed: "Space-Optimized 2D -> 1D Row DP",
        comparisonWithBruteForce:
          "Drops time from `O(N * 3^M)` to `O(M * N)` (`<= 10^4` operations) while keeping `O(N)` space.",
      },
      visual: {
        title: "Bottom-Up DP Table on Example 2 (3 x 4)",
        caption: "Each cell adds matrix[r][c] to min of up-left, up, up-right in the previous row.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r0", "r1", "r2"],
          colHeaders: ["c0", "c1", "c2", "c3"],
          cells: [
            [{ value: "1", highlight: "dim" }, { value: "4", highlight: "dim" }, { value: "3", highlight: "dim" }, { value: "1", highlight: "success" }],
            [{ value: "3", highlight: "dim" }, { value: "4", highlight: "dim" }, { value: "0", highlight: "success" }, { value: "0", highlight: "dim" }],
            [{ value: "4", highlight: "dim" }, { value: "1", highlight: "dim" }, { value: "-1", highlight: "accent" }, { value: "8", highlight: "dim" }],
          ],
          footnote: "Min in last row = -1 (via 1 -> -1 -> -1).",
        },
        components: [
          {
            label: "Rolling Row prev[cols]",
            desc: "Holds minimum falling path sums ending at each column of row `r - 1`.",
          },
          {
            label: "Separate cur[cols] Buffer",
            desc: "Protects `prev[c]` from being overwritten before `cur[c + 1]` reads its up-left neighbor.",
          },
        ],
        walkthroughSteps: [
          "Row 0: `prev = [1, 4, 3, 1]`.",
          "Row 1: `cur = [2+1, 3+1, -1+1, -1+1] = [3, 4, 0, 0]`.",
          "Row 2: `cur = [1+3, 1+0, -1+0, 8+0] = [4, 1, -1, 8]` -> return `min = -1`.",
        ],
      },
      algorithm: {
        steps: [
          "Let `rows = matrix.size()`, `cols = matrix[0].size()`.",
          "Initialize `prev = matrix[0]`.",
          "For `r` from `1` to `rows - 1`: allocate `cur(cols)`.",
          "For `c` from `0` to `cols - 1`: `best = prev[c]`; if `c > 0`, `best = min(best, prev[c - 1])`; if `c + 1 < cols`, `best = min(best, prev[c + 1])`; set `cur[c] = matrix[r][c] + best`.",
          "Assign `prev = cur` and return `*min_element(prev.begin(), prev.end())`.",
        ],
        pseudocode: `function minFallingPathSum(matrix):
    prev = copy(matrix[0])
    for r from 1 to rows(matrix) - 1:
        cur = array(cols(matrix))
        for c from 0 to cols(matrix) - 1:
            best = prev[c]
            if c > 0: best = min(best, prev[c - 1])
            if c + 1 < cols(matrix): best = min(best, prev[c + 1])
            cur[c] = matrix[r][c] + best
        prev = cur
    return min(prev)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int minFallingPathSum(vector<vector<int>>& matrix) {
        int rows = static_cast<int>(matrix.size());
        int cols = static_cast<int>(matrix[0].size());
        vector<int> prev = matrix[0];
        vector<int> cur(cols);

        for (int r = 1; r < rows; ++r) {
            for (int c = 0; c < cols; ++c) {
                int best = prev[c];
                if (c > 0) best = min(best, prev[c - 1]);
                if (c + 1 < cols) best = min(best, prev[c + 1]);
                cur[c] = matrix[r][c] + best;
            }
            prev.swap(cur);
        }
        return *min_element(prev.begin(), prev.end());
    }
};`,
        java: `import java.util.*;

class Solution {
    public int minFallingPathSum(int[][] matrix) {
        int rows = matrix.length;
        int cols = matrix[0].length;
        int[] prev = matrix[0].clone();
        int[] cur = new int[cols];

        for (int r = 1; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                int best = prev[c];
                if (c > 0) best = Math.min(best, prev[c - 1]);
                if (c + 1 < cols) best = Math.min(best, prev[c + 1]);
                cur[c] = matrix[r][c] + best;
            }
            int[] tmp = prev;
            prev = cur;
            cur = tmp;
        }

        int ans = prev[0];
        for (int val : prev) {
            ans = Math.min(ans, val);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Swapping `prev` and `cur` pointers reuses the two arrays across all rows with zero per-row heap allocations.",
          "Cloning `matrix[0]` in Java and copying into `prev` in C++ keeps the input matrix completely unmutated.",
        ],
        equivalenceNote:
          "Both C++ and Java use two reusable 1D arrays of length `cols` to compute identical falling sums.",
      },
      complexity: {
        time: "O(M * N)",
        space: "O(N)",
        timeExplanation:
          "Each of the `M * N` cells inspects at most 3 predecessors in `O(1)` time.",
        spaceExplanation: "Allocates two row buffers `prev` and `cur` of length `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "3-Way Plain Recursion per Column",
          optimized: "Space-Optimized 1D Rolling Row DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * 3^M)",
          optimized: "O(M * N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(M)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Direct recursive formulation.",
          optimized: "Optimal `O(M * N)` runtime, handles negative values cleanly, preserves input matrix.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup even for `20 x 20` matrices.",
          optimized: "Needs a separate `cur` buffer (cannot update a single 1D array naively without saving `upLeft`).",
        },
      ],
      preferableReason:
        "Rolling 1D DP computes all falling path sums in `O(M * N)` time and `O(N)` space without mutating the input.",
      tradeoffNote:
        "Even `O(1)` extra space is possible by mutating `matrix` in-place, but keeping a separate `O(N)` buffer is cleaner and preserves input immutability.",
    },
    takeaways: {
      keyConcept:
        "With variable start and end columns, initialize DP with the entire first row and take the minimum across the entire last row.",
      algorithmicPattern: "2D Grid DP (Variable Source & Sink)",
      commonMistakes: [
        "Assuming the matrix is always square (`m == n`) instead of reading separate `rows` and `cols`.",
        "Using `INT_MAX` as the out-of-bounds sentinel and then adding negative `matrix[r][c]`? Adding a negative value to `INT_MAX` doesn't overflow, but adding a *positive* `matrix[r][c]` to `INT_MAX` DOES overflow signed 32-bit `int`!",
      ],
      edgeCases: [
        "Single column (`n = 1`): only vertical moves exist; returns sum of all elements.",
        "Single row (`m = 1`): returns minimum element in row `0`.",
      ],
      interviewTips: [
        "Point out why `prev` and `cur` are swapped instead of overwriting `prev` in-place (since `c` reads both `c - 1` and `c + 1`).",
        "Mention negative cell values and why out-of-bounds sentinels should use explicit bounds checks (`c > 0`, `c + 1 < cols`) or safe `INF = 10^9`.",
      ],
      relatedProblemIds: [
        "triangle",
        "grid-unique-paths",
        "unique-paths-ii",
      ],
    },
  },
  {
    id: "triangle",
    sequenceNumber: 394,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-grids",
    topicTitle: "DP on grids",
    title: "Triangle",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Grid DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/triangle",
      leetcodeUrl: "https://leetcode.com/problems/triangle/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/triangle-minimum-path-sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a triangular 2D integer array `triangle` with `n` rows where row `i` has `i + 1` elements, return the minimum falling path sum from the apex `(0, 0)` to any element in the bottom row `n - 1`. From `(r, c)`, you may move only to `(r + 1, c)` or `(r + 1, c + 1)`.",
      inputFormat:
        "A jagged 2D integer array `triangle` of `n` rows (`1 <= n <= 200`, `triangle[i].length == i + 1`, `-10^4 <= triangle[i][j] <= 10^4`).",
      outputFormat:
        "Return a single integer equal to the minimum path sum from top to bottom.",
      constraints: [
        "1 <= n <= 200",
        "triangle[0].length == 1",
        "triangle[i].length == i + 1",
        "-10^4 <= triangle[i][j] <= 10^4",
      ],
      examples: [
        {
          input: "triangle = [[1], [1, 2], [1, 2, 4]]",
          output: "3",
          explanation: "Path 1 -> 1 -> 1 along column 0 yields 1 + 1 + 1 = 3.",
        },
        {
          input: "triangle = [[1], [4, 7], [4, 10, 50], [-50, 5, 6, -100]]",
          output: "-42",
          explanation:
            "Path (0,0)=1 -> (1,1)=7 -> (2,2)=50 -> (3,3)=-100 sums to 1 + 7 + 50 - 100 = -42.",
        },
      ],
      starterSignatureNote:
        "C++: `int minTriangleSum(vector<vector<int>>& triangle)` | Java: `public int minTriangleSum(int[][] triangle)`.",
    },
    bruteForce: {
      label: "Top-Down Plain Recursion from Apex (0, 0)",
      intuition: {
        thinking:
          "Starting from the fixed apex `(0, 0)`, every step has exactly two valid downward choices: directly below `(r + 1, c)` or diagonally down-right `(r + 1, c + 1)`, with no risk of going out of column bounds.",
        coreIdea:
          "Define `solve(r, c)`: if `r == n - 1`, return `triangle[r][c]`; otherwise return `triangle[r][c] + min(solve(r + 1, c), solve(r + 1, c + 1))`. Call `solve(0, 0)`.",
        whyItWorks:
          "Because row `r + 1` has `r + 2` elements, both `c` and `c + 1` are always valid indices, and exploring both branches exhausts all top-to-bottom paths.",
      },
      visual: {
        title: "Top-Down Recursion Tree on [[1], [1, 2], [1, 2, 4]]",
        caption: "Interior cell (2, 1)=2 is reached from both (1, 0) and (1, 1), causing overlapping calls.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 205,
          nodes: [
            { id: "t00", x: 180, y: 30, label: "(0,0)=1", sub: "min=3", highlight: "accent" },
            { id: "t10", x: 105, y: 95, label: "(1,0)=1", sub: "min=2", highlight: "success" },
            { id: "t11", x: 255, y: 95, label: "(1,1)=2", sub: "min=4" },
            { id: "t20", x: 55, y: 165, label: "(2,0)=1", highlight: "success" },
            { id: "t21a", x: 150, y: 165, label: "(2,1)=2", highlight: "warn" },
            { id: "t21b", x: 225, y: 165, label: "(2,1)=2", sub: "overlap!", highlight: "warn" },
            { id: "t22", x: 310, y: 165, label: "(2,2)=4" },
          ],
          edges: [
            { from: "t00", to: "t10", label: "down", highlight: true },
            { from: "t00", to: "t11", label: "diag" },
            { from: "t10", to: "t20", label: "down", highlight: true },
            { from: "t10", to: "t21a", label: "diag" },
            { from: "t11", to: "t21b", label: "down" },
            { from: "t11", to: "t22", label: "diag" },
          ],
        },
        components: [
          {
            label: "Fixed Apex Origin (0, 0)",
            desc: "Starts at a single root unlike general rectangular falling path sum.",
          },
          {
            label: "Bottom-Row Base Case",
            desc: "Returns `triangle[n - 1][c]` directly when reaching the last row.",
          },
        ],
        walkthroughSteps: [
          "From `(0, 0) = 1`, branch to `(1, 0) = 1` and `(1, 1) = 2`.",
          "`(1, 0)` evaluates `min((2, 0)=1, (2, 1)=2) = 1` -> `1 + 1 = 2`.",
          "`(0, 0)` takes `1 + min(2, 4) = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(r, c, triangle)`.",
          "If `r == n - 1`, return `triangle[r][c]`.",
          "Compute `down = solve(r + 1, c, triangle)` and `diag = solve(r + 1, c + 1, triangle)`.",
          "Return `triangle[r][c] + min(down, diag)`.",
          "Call `solve(0, 0, triangle)`.",
        ],
        pseudocode: `function solve(r, c, triangle):
    if r == length(triangle) - 1:
        return triangle[r][c]
    down = solve(r + 1, c, triangle)
    diag = solve(r + 1, c + 1, triangle)
    return triangle[r][c] + min(down, diag)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int r, int c, const vector<vector<int>>& triangle) {
        if (r == static_cast<int>(triangle.size()) - 1) {
            return triangle[r][c];
        }
        int down = solve(r + 1, c, triangle);
        int diag = solve(r + 1, c + 1, triangle);
        return triangle[r][c] + min(down, diag);
    }

public:
    int minTriangleSum(vector<vector<int>>& triangle) {
        return solve(0, 0, triangle);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int r, int c, int[][] triangle) {
        if (r == triangle.length - 1) {
            return triangle[r][c];
        }
        int down = solve(r + 1, c, triangle);
        int diag = solve(r + 1, c + 1, triangle);
        return triangle[r][c] + Math.min(down, diag);
    }

    public int minTriangleSum(int[][] triangle) {
        return solve(0, 0, triangle);
    }
}`,
        lineByLineNotes: [
          "Since `triangle[r + 1]` always has `r + 2` entries and `0 <= c <= r`, `c + 1` is always in bounds.",
          "Exponential `O(2^N)` runtime times out once `n > 30`.",
        ],
        equivalenceNote:
          "Both C++ and Java apply the identical top-down binary recursion from `(0, 0)`.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "There are `N - 1` downward steps with 2 choices each, producing `O(2^N)` recursive calls.",
        spaceExplanation: "Call-stack depth equals `N`.",
      },
    },
    optimized: {
      label: "Bottom-Up Space-Optimized 1D DP (Base Row Up to Apex)",
      intuition: {
        thinking:
          "Working bottom-up from the last row toward `(0, 0)` is cleaner than top-down tabulation: there are zero column-boundary checks, and updating `dp[c]` left-to-right only reads `dp[c]` and `dp[c + 1]`, allowing a single 1D array in-place!",
        coreIdea:
          "Initialize `dp = triangle[n - 1]` (size `n`). Loop `r` from `n - 2` down to `0`: for `c` from `0` to `r`, update `dp[c] = triangle[r][c] + min(dp[c], dp[c + 1])`. Return `dp[0]`.",
        whyItWorks:
          "When updating `dp[c]` left-to-right, `dp[c]` and `dp[c + 1]` still hold their exact row `r + 1` values, and `dp[0]` converges to the minimum path sum from `(0, 0)` with no final `min` scan needed.",
        bruteForceBottleneck:
          "Recursion recomputes shared interior triangle nodes exponentially many times.",
        eliminatedWork:
          "Computes each of the `N * (N + 1) / 2` triangle cells once in-place inside a single `O(N)` array.",
        techniqueUsed: "Bottom-Up In-Place 1D Triangle DP",
        comparisonWithBruteForce:
          "Reduces time from `O(2^N)` to `O(N^2)` (`~2 * 10^4` ops for `n = 200`) with `O(N)` auxiliary space.",
      },
      visual: {
        title: "Bottom-Up 1D DP Folding on Example 2: [[1],[4,7],[4,10,50],[-50,5,6,-100]]",
        caption: "Each upward step shrinks active length by 1 until dp[0] holds -42.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init Row 3 (Base)",
              statusNote: "dp = [-50, 5, 6, -100]",
              cells: [
                { label: "-50", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "6", highlight: "dim" },
                { label: "-100", highlight: "success" },
              ],
            },
            {
              stepTitle: "Fold Row 2: [4, 10, 50]",
              statusNote: "dp[0..2] = [-46, 15, -50]",
              cells: [
                { label: "-46", highlight: "dim" },
                { label: "15", highlight: "dim" },
                { label: "-50", highlight: "success" },
              ],
            },
            {
              stepTitle: "Fold Row 1: [4, 7]",
              statusNote: "dp[0..1] = [-42, -43]",
              cells: [
                { label: "-42", highlight: "warn" },
                { label: "-43", highlight: "success" },
              ],
            },
            {
              stepTitle: "Fold Row 0: [1]",
              statusNote: "dp[0] = 1 + min(-42, -43) = -42",
              cells: [
                { label: "dp[0] = -42", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Bottom-Up Single 1D Array",
            desc: "Starts as a copy of `triangle[n - 1]` and folds upward row by row.",
          },
          {
            label: "Left-to-Right In-Place Update",
            desc: "`dp[c]` reads `dp[c]` and `dp[c + 1]` before `dp[c + 1]` is overwritten.",
          },
        ],
        walkthroughSteps: [
          "Row 3: `dp = [-50, 5, 6, -100]`.",
          "Row 2: `4+min(-50,5)=-46`, `10+min(5,6)=15`, `50+min(6,-100)=-50` -> `dp[0..2] = [-46, 15, -50]`.",
          "Row 1: `4+min(-46,15)=-42`, `7+min(15,-50)=-43`; Row 0: `1+min(-42,-43) = -42`.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = triangle.size()`; initialize `dp = triangle[n - 1]`.",
          "For `r` from `n - 2` down to `0`, loop `c` from `0` to `r`.",
          "Update `dp[c] = triangle[r][c] + min(dp[c], dp[c + 1])`.",
          "Return `dp[0]`.",
        ],
        pseudocode: `function minTriangleSum(triangle):
    n = length(triangle)
    dp = copy(triangle[n - 1])
    for r from n - 2 down to 0:
        for c from 0 to r:
            dp[c] = triangle[r][c] + min(dp[c], dp[c + 1])
    return dp[0]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int minTriangleSum(vector<vector<int>>& triangle) {
        int n = static_cast<int>(triangle.size());
        vector<int> dp = triangle[n - 1];

        for (int r = n - 2; r >= 0; --r) {
            for (int c = 0; c <= r; ++c) {
                dp[c] = triangle[r][c] + min(dp[c], dp[c + 1]);
            }
        }
        return dp[0];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int minTriangleSum(int[][] triangle) {
        int n = triangle.length;
        int[] dp = triangle[n - 1].clone();

        for (int r = n - 2; r >= 0; r--) {
            for (int c = 0; c <= r; c++) {
                dp[c] = triangle[r][c] + Math.min(dp[c], dp[c + 1]);
            }
        }
        return dp[0];
    }
}`,
        lineByLineNotes: [
          "Starting from row `n - 1` up to `0` eliminates all edge-column boundary checks (`c == 0` or `c == r`).",
          "Because `dp[c]` only reads `dp[c]` and `dp[c + 1]`, updating `c` from `0` to `r` works safely in a single 1D array.",
        ],
        equivalenceNote:
          "Both C++ and Java fold the triangle bottom-up into a single `O(N)` array and return `dp[0]`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Processes `1 + 2 + ... + (N - 1) = N * (N - 1) / 2` cells in `O(N^2)` time.",
        spaceExplanation: "Allocates one 1D array `dp` of size `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Top-Down Plain Recursion from (0, 0)",
          optimized: "Bottom-Up In-Place 1D DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N^2)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal top-down recursive formula.",
          optimized: "Single 1D array, zero boundary checks, zero final-row `min` scan.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential TLE for `N > 25`.",
          optimized: "None; reaches information-theoretic optimal `O(N^2)` time (must inspect all elements).",
        },
      ],
      preferableReason:
        "Bottom-up 1D DP removes boundary branches and computes the minimum path sum in `O(N^2)` time and `O(N)` space.",
      tradeoffNote:
        "Top-down DP is also `O(N^2)`, but requires checking `c > 0` and `c < r` on triangle edges and taking `min` across the bottom row at the end.",
    },
    takeaways: {
      keyConcept:
        "Folding a triangle DP bottom-up from row `n - 1` to `(0, 0)` eliminates edge checks and compresses 2D state into one 1D array.",
      algorithmicPattern: "2D Grid DP (Bottom-Up Triangular Collapse)",
      commonMistakes: [
        "Updating `c` from `r` down to `0` in-place—which overwrites `dp[c + 1]` before `dp[c]` reads it!",
        "Choosing greedily the smaller of `(r + 1, c)` and `(r + 1, c + 1)` at each step, which misses deep negative values later (like `-100` in Example 2).",
      ],
      edgeCases: [
        "`n = 1` (`[[5]]`): loop `n - 2 >= 0` is skipped and `dp[0] = 5` is returned.",
        "Negative values up to `-10^4`: handled naturally without special initialization since `dp` starts directly from `triangle[n - 1]`.",
      ],
      interviewTips: [
        "Explain why bottom-up (`n - 1` to `0`) is strictly cleaner than top-down (`0` to `n - 1`) for Triangle.",
        "Highlight the loop direction (`c = 0 .. r`) that guarantees safe in-place 1D reuse.",
      ],
      relatedProblemIds: [
        "minimum-falling-path-sum",
        "grid-unique-paths",
        "unique-paths-ii",
      ],
    },
  },
];
