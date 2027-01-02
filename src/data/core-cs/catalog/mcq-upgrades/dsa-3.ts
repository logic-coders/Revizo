import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_DSA_3: Record<string, McqUpgrade> = {
  "qr-tree-lca-1": {
    options: [
      "The parent of `30` (strict ancestors only)",
      "Undefined / `null` (LCA requires two distinct subtrees)",
      "`20` (the lower node in the parent-child pair)",
      "`30` itself (by definition, a node is an ancestor of itself)",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-lca-2": {
    options: [
      "Key order tells whether both targets go left, go right, or split here",
      "BSTs forbid skewed shapes, enabling array-index bit masking for LCA",
      "BST nodes store parent pointers, letting paths intersect bottom-up",
      "BSTs are always balanced, so recursion depth never exceeds `log N`",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-avl-1": {
    options: [
      "7 nodes",
      "9 nodes",
      "11 nodes",
      "12 nodes",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-avl-2": {
    options: [
      "An insertion rotation restores the subtree's exact pre-insertion height, whereas deletion can shrink it by 1 and propagate upward",
      "AVL insertion uses double rotations that rebalance the entire tree, whereas deletion only uses single rotations",
      "Insertion resets upper ancestors' balance factors to 0, whereas deletion can push them to +3 or -3",
      "Insertion only breaks balance at leaves, whereas deletion breaks balance starting at the root",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-rot-1": {
    options: [
      "RR single left rotation around `10`, making `20` the root (`10` left, `30` right)",
      "LL single right rotation around `30`, making `20` the root (`10` left, `30` right)",
      "RL double rotation (right on `20`, left on `10`), making `20` the root",
      "LR double rotation (left on `20`, right on `30`), making `20` the root",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-rot-2": {
    options: [
      "`T2->right = y`",
      "`x->left = T2`",
      "`y->right = T2`",
      "`y->left = T2`",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-rb-1": {
    options: [
      "It keeps the root colored `RED`, avoiding an extra recoloring pass at the top",
      "It lets `NULL` leaves be colored `RED` without breaking the height guarantee",
      "It guarantees the new node can never trigger any rotations during insertion",
      "It preserves the Black-Height invariant everywhere immediately, risking only a local Red-Red violation",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-rb-2": {
    options: [
      "Red-Black deletion caps rebalancing at 3 rotations vs up to `O(log N)` for AVL",
      "AVL trees disallow custom comparators for ordered entries, unlike Red-Black trees",
      "Red-Black trees give `O(1)` lookup, whereas AVL trees require `O(log N)` lookup",
      "Red-Black trees always keep a strictly smaller worst-case height than AVL trees",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-heap-1": {
    options: [
      "C++ defaults to a Min-Heap; Java defaults to a Max-Heap",
      "Both C++ and Java default to a Min-Heap",
      "C++ defaults to a Max-Heap; Java defaults to a Min-Heap",
      "Both C++ and Java default to a Max-Heap",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-heap-2": {
    options: [
      "Only at index `N - 2` or index `N - 1`",
      "At any internal node below the root except index `1`",
      "At any leaf node (indices `⌊N/2⌋` to `N - 1`)",
      "Only at the final array index `N - 1`",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-minh-1": {
    options: [
      "A Min-Heap uses roughly half the memory of a Max-Heap for integer keys",
      "The root holds the 100th-largest cutoff in `O(1)` to evict the weakest contender",
      "A Max-Heap cannot insert values larger than its root without rebuilding",
      "A Min-Heap sorts all 10 million scores descending faster than a Max-Heap",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-minh-2": {
    options: [
      "Only index `1`",
      "Only index `1` or index `2`",
      "Any index from `1` through `6`",
      "Any leaf index from `⌊N/2⌋` to `N - 1`",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-maxh-1": {
    options: [
      "No — index `5` (`85`) is greater than its parent at index `2` (`80`)",
      "Yes — every element is smaller than root `90` and levels decrease monotonically",
      "No — index `2` (`80`) must be less than its left sibling at index `1` (`50`)",
      "No — index `4` (`30`) must be greater than its sibling at index `3` (`45`)",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-maxh-2": {
    options: [
      "A Max-Heap preserves stability for equal keys, whereas a Min-Heap does not",
      "Swapping the max into `A[n-1]` grows the sorted suffix right-to-left in place",
      "Building a Max-Heap is `O(N)`, whereas building a Min-Heap is `O(N log N)`",
      "A Min-Heap cannot fit in a 0-indexed array without explicit child pointers",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-hpf-1": {
    options: [
      "Each level holds at most `log N` nodes, keeping the total work linear",
      "`heapify` skips every even index, cutting total work to linear `O(N)`",
      "Most nodes sit near the leaves; `Σ h / 2^(h+1)` converges to `O(N)` total work",
      "Repeated `siftDown` calls share swaps, making each step cost `O(1 / log N)`",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-hpf-2": {
    options: [
      "Index `7`",
      "Index `6`",
      "Index `5`",
      "Index `14`",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-hsort-1": {
    options: [
      "Heap: `O(N log N)`, `O(1)`, Unstable | Merge: `O(N log N)`, `O(N)`, Stable | Quick: `O(N²)`, `O(log N)`, Unstable",
      "Heap: `O(N log N)`, `O(1)`, Stable | Merge: `O(N log N)`, `O(N)`, Stable | Quick: `O(N²)`, `O(log N)`, Unstable",
      "Heap: `O(N²)`, `O(1)`, Unstable | Merge: `O(N log N)`, `O(1)`, Stable | Quick: `O(N log N)`, `O(log N)`, Unstable",
      "Heap: `O(N log N)`, `O(log N)`, Unstable | Merge: `O(N log N)`, `O(N)`, Unstable | Quick: `O(N²)`, `O(1)`, Stable",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-hsort-2": {
    options: [
      "The 3 smallest elements at indices `0`, `1`, and `2`",
      "The 3 smallest elements at indices `5`, `6`, and `7`",
      "The 3 largest elements at indices `5`, `6`, and `7`",
      "The 3 largest elements at indices `0`, `1`, and `2`",
    ],
    correctOptionIndex: 2,
  },
  "qr-tree-trie-1": {
    options: [
      "For average `O(1)` lookups when key ordering and collisions do not matter",
      "For keys with no shared prefixes when only exact equality is queried",
      "For fixed-width integer keys when minimal memory usage is the top goal",
      "For prefix queries, sorted iteration, and worst-case `O(L)` collision-free lookup",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-trie-2": {
    options: [
      "4 nodes",
      "5 nodes",
      "6 nodes",
      "8 nodes",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-seg-1": {
    options: [
      "Rounding `N` up to the next power of two (`< 2N` leaves) gives a complete tree array of up to `2 × 2N - 1 < 4N` slots",
      "Each leaf stores 4 fields (sum, min, max, lazy tag) sequentially in the same flat integer array",
      "A 1-based Segment Tree leaves every odd index empty to simplify `2 * i` child arithmetic",
      "Recursive calls allocate an extra level of dummy sentinel leaves below the actual data to avoid bounds checks",
    ],
    correctOptionIndex: 0,
  },
  "qr-tree-seg-2": {
    options: [
      "When the array is static and only contiguous range sums are queried",
      "When updates interleave with queries, or for non-invertible ops like min/max/GCD",
      "When you need `O(1)` extra space and point reads at single indices",
      "When the array contains negative values, which invalidate prefix sums",
    ],
    correctOptionIndex: 1,
  },
  "qr-tree-bit-1": {
    options: [
      "`5`, `4`, `0`",
      "`5`, `7`, `15`, `16`",
      "`5`, `6`, `7`, `8`, `16`",
      "`5`, `6`, `8`, `16`",
    ],
    correctOptionIndex: 3,
  },
  "qr-tree-bit-2": {
    options: [
      "Single-element updates degrade to `O(N)` when storing minimums in a BIT",
      "Fenwick Trees require 1-based arrays, while RMQ requires 0-based ranges",
      "Range queries use `prefix(R) - prefix(L - 1)`, and `min` has no inverse",
      "Fenwick Trees forbid negative integers, which breaks `min` comparisons",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-intro-1": {
    options: [
      "Tree traversals implicitly store a `visited` hash map inside every call stack frame",
      "BFS uses a queue instead of recursion, and queues cannot store duplicate vertex IDs",
      "Graphs may contain cycles or multiple paths, risking infinite loops without `visited`",
      "Graph nodes lack left/right pointers, so `visited` chooses which neighbor comes next",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-intro-2": {
    options: [
      "Sparse when `|E| = O(|V|)` (or `O(|V| log |V|)`); dense when `|E| = Θ(|V|²)`",
      "Sparse when the graph is acyclic; dense when it contains at least one cycle",
      "Sparse when `|E| < |V|`; dense when `|E| = Θ(|V| log |V|)`",
      "Sparse when `|E| = 0`; dense when `|E| ≥ |V|`",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-deg-1": {
    options: [
      "`4` (cannot exceed `4` even with multi-edges)",
      "`11` (one vertex could touch every edge)",
      "`7` (`2|E| - 15 = 7`; or `5` in a simple graph)",
      "`6` (`|V| = 6` plus one self-loop per vertex)",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-deg-2": {
    options: [
      "`Σ deg(v) = 2|E|` is even, so the odd-degree terms must occur an even number of times",
      "Every undirected graph decomposes into edge-disjoint cycles of even length",
      "Every odd-degree vertex must connect directly to another odd-degree vertex",
      "Deleting any single vertex flips the parity of the graph's total vertex count",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-dir-1": {
    options: [
      "`15`",
      "`25`",
      "`30`",
      "`36`",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-dir-2": {
    options: [
      "Back edges and Tree edges",
      "Forward edges and Cross edges",
      "Tree edges and Forward edges",
      "Back edges and Cross edges",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-undir-1": {
    options: [
      "`16`",
      "`24`",
      "`32`",
      "`64`",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-undir-2": {
    options: [
      "Because DFS marks vertices visited on exit rather than on entry in undirected graphs",
      "Because `adj[v]` also lists the immediate `parent` `u`; only `v != parent` means a cycle",
      "Because revisiting a vertex in an undirected graph indicates a forward edge",
      "Because undirected graphs can contain self-loops that must always be ignored",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-w-1": {
    options: [
      "BFS skips edges heavier than `1`, disconnecting weighted graphs",
      "BFS orders by hop count, locking in a costly 1-hop edge over a cheaper detour",
      "BFS uses a LIFO stack, exploring deep expensive paths first",
      "BFS integer-overflows whenever any edge weight exceeds `V`",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-w-2": {
    options: [
      "Floyd-Warshall restricted to boolean adjacency multiplication",
      "Standard Dijkstra using a binary min-heap",
      "0-1 BFS using a double-ended queue (`deque`)",
      "Bellman-Ford with early termination after the first pass",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-unw-1": {
    options: [
      "Marking on push turns BFS into DFS and reduces peak call stack depth",
      "Marking on pop lets multiple parents enqueue the same vertex redundantly",
      "Queues only allow updating `dist[]` while inserting at the rear of the queue",
      "Marking on pop gives wrong shortest-path lengths in disconnected components",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-unw-2": {
    options: [
      "BFS — linear `O(V + E)` with zero heap overhead and exact hop counts",
      "Dijkstra — its heap finishes faster than BFS on sparse graphs",
      "Neither — both only approximate distances once `V ≥ 100,000`",
      "Bellman-Ford — BFS is only exact when `E < V`",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-cyc-1": {
    options: [
      "No — an undirected graph becomes cyclic once `E > V / 2`",
      "No — an acyclic graph on 10 vertices holds at most 9 edges",
      "Yes — 2 disconnected components can hold 10 edges with no cycle",
      "Yes — if every vertex has degree at most 2, no cycle can form",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-cyc-2": {
    options: [
      "Because `D` already left the active stack — `C → D` is a cross edge",
      "Because `C` is `D`'s parent in the underlying undirected graph",
      "Because `D` is marked as a leaf, and leaves can never lie on cycles",
      "Because directed cycles require at least 4 distinct edges",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-acyc-1": {
    options: [
      "Every DAG vertex has out-degree at most 1, needing one relaxation pass",
      "No negative cycles exist, and topological order finalizes predecessors first",
      "DAGs let you add a constant offset to make all negative edges positive",
      "Dijkstra's greedy invariant holds on a DAG even with negative weights",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-acyc-2": {
    options: [
      "No — a finite DAG can form a ring with every in-degree equal to `1`",
      "Only if weakly connected; disconnected DAGs may have no source",
      "No — only a vertex with out-degree `0` is guaranteed to exist",
      "Yes — walking backward along edges must end at in-degree `0`",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-conn-1": {
    options: [
      "`6`",
      "`15`",
      "`16`",
      "`21`",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-conn-2": {
    options: [
      "Yes — provided vertex `0` belongs to at least one directed cycle",
      "No — you must run BFS from every vertex even after reversing `G`",
      "Yes — reaching every vertex from `0` proves mutual reachability",
      "No — also verify every vertex reaches `0` via BFS on reversed `G^T`",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-disc-1": {
    options: [
      "`4`",
      "`5`",
      "`7`",
      "`6`",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-disc-2": {
    options: [
      "It throws a cycle error in DSU when attempting to union separate components",
      "It does not fail — it produces a Minimum Spanning Forest containing `V - 3` edges",
      "It builds the MST of vertex `0`'s component only and ignores the other 2 components",
      "It loops infinitely searching for the missing 2 edges to join the tree",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-comp-1": {
    options: [
      "`16`",
      "`12`",
      "`24`",
      "`64`",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-comp-2": {
    options: [
      "All `n ≥ 3` (both even and odd)",
      "Whenever `n` is even (`4, 6, 8, ...`)",
      "Whenever `n` is odd (`3, 5, 7, ...`)",
      "Only when `n` is a prime number",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-bip-1": {
    options: [
      "Only trees with an even vertex count are bipartite",
      "No — only full binary trees can be 2-colored properly",
      "Yes — trees have no odd cycles (`depth % 2` 2-colors them)",
      "No — any tree with a degree-3 vertex cannot be bipartite",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-bip-2": {
    options: [
      "`12`",
      "`16`",
      "`28`",
      "`32`",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-rep-1": {
    options: [
      "`O(V + E)`",
      "`O(V log V)`",
      "`O(V²)`",
      "`O(V · E)`",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-rep-2": {
    options: [
      "Adjacency List — Kruskal runs BFS from vertex `0` to collect candidate edges",
      "Incidence Matrix — Kruskal deletes rows sequentially as each vertex joins the MST",
      "Adjacency Matrix — Kruskal needs `O(1)` lookup to test whether each pair `(u, v)` is connected",
      "Edge List — Kruskal sorts all `E` edges globally by weight without needing per-vertex neighbor lookup",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-mat-1": {
    options: [
      "The number of vertices at exact shortest distance `2` from `u`",
      "The number of triangles containing vertex `u`",
      "The degree of vertex `u` (`deg(u)`), counting 2-step walks `u → w → u`",
      "`0` (because the simple graph has no self-loops)",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-mat-2": {
    options: [
      "Symmetric matrices forbid unequal scalar weights within the same row",
      "Adjacency matrices can only represent directed acyclic graphs",
      "Matrix multiplication breaks when parallel edges carry distinct weights",
      "Each cell `M[A][B]` holds only a single scalar slot, overwriting one of the parallel edges",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-list-1": {
    options: [
      "`500`",
      "`250`",
      "`350`",
      "`10,000`",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-list-2": {
    options: [
      "Inserting a new undirected edge `(u, v)` into `G`",
      "Iterating over all neighbors of a sparse vertex `u`",
      "Running a full BFS traversal (`O(V + E)` vs `O(V²)`)",
      "Testing if edge `(u, v)` exists (`O(deg(u))` vs `O(1)`)",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-edge-1": {
    options: [
      "Edge Lists can only represent disconnected graphs safely",
      "`neighbors(u)` scans all `E` edges, making BFS `O(V · E)`",
      "Edge Lists cannot store vertex IDs together with weights",
      "Edge Lists stay sorted by destination, breaking FIFO order",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-edge-2": {
    options: [
      "BFS and Prim's MST",
      "Topological Sort and Floyd-Warshall",
      "Dijkstra's and Tarjan's SCC",
      "Kruskal's MST and Bellman-Ford",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-bfs-1": {
    options: [
      "`[C, D, E]` (front is `C`, rear is `E`)",
      "`[D, E, C]` (front is `D`, rear is `C`)",
      "`[C, A, D, E]` (front is `C`, rear is `E`)",
      "`[D, E, F]` (front is `D`, rear is `F`)",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-bfs-2": {
    options: [
      "BFS deletes edges connecting vertices whose depths differ by `≥ 2`",
      "Non-tree edges in undirected BFS only link a node to its parent",
      "From depth `1`, `(u, v)` would discover `v` by depth `2`, never `3`",
      "FIFO queues force adjacent vertices to be dequeued back-to-back",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-dfs-1": {
    options: [
      "BFS: `A, B, D, E, F, C` | DFS: `A, B, C, D, E, F`",
      "BFS: `A, B, C, E, D, F` | DFS: `A, C, F, E, B, D`",
      "BFS: `A, B, C, D, E, F` | DFS: `A, B, E, D, F, C`",
      "BFS: `A, B, C, D, E, F` | DFS: `A, B, D, E, F, C`",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-dfs-2": {
    options: [
      "Vertex `u` is a strict ancestor of `v` in the DFS spanning forest",
      "Edge `(u, v)` is guaranteed to be a cross edge",
      "Vertex `v` is a strict ancestor of `u` in the DFS spanning forest",
      "`u` and `v` lie in different connected components",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-cycdet-1": {
    options: [
      "It degrades to `O(V²)` because reverse edges are not stored",
      "It misses self-loops because `v == parent` evaluates to false",
      "In DAG `A→B, A→C, B→C`, revisiting `C` triggers a false cycle",
      "Directed graphs never assign a `parent` vertex during DFS",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-cycdet-2": {
    options: [
      "`V - 1`",
      "`V(V - 1)`",
      "`V(V - 1) / 2`",
      "`V² / 4`",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-topo-1": {
    options: [
      "Whenever it contains a directed Hamiltonian path",
      "Whenever every vertex has out-degree at most `1`",
      "Whenever the DAG contains no diamond subgraphs",
      "Whenever the DAG has exactly one source (`in-degree 0`)",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-topo-2": {
    options: [
      "The graph is disconnected and the remaining 2 nodes form an independent DAG component",
      "The remaining 2 nodes have out-degree `0` and were pruned by Kahn's algorithm",
      "The remaining 2 (or more) unvisited nodes participate in or depend on at least one directed cycle",
      "The graph has a unique topological order covering only those 4 vertices",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-sp-1": {
    options: [
      "0-1 BFS using a deque",
      "Bellman-Ford with a FIFO queue",
      "Topological Sort + single-pass relaxation",
      "Dijkstra's algorithm with lazy deletion",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-sp-2": {
    options: [
      "Without it, `INF + (-5) < INF` falsely updates unreachable nodes",
      "Without it, updating `dist[v]` causes integer division by zero",
      "Without it, reachable vertices with `dist[u] == 0` are skipped",
      "Without it, negative cycles silently become zero-weight cycles",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-dijk-1": {
    options: [
      "To skip stale duplicate entries left in the heap, keeping edge scans bounded by `O(E)`",
      "To skip vertices whose shortest path distance is strictly greater than zero",
      "To convert a Max-Heap `priority_queue` into a Min-Heap at runtime",
      "To stop Dijkstra from looping infinitely on positive-weight cycles",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-dijk-2": {
    options: [
      "It computes `dist[B] = -3` by ignoring edge `A→C`",
      "It loops infinitely alternating between `B` and `C`",
      "It locks `B` at `5` before popping `C` (`6`), missing `3`",
      "It ignores `C` entirely due to its negative outgoing edge",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-bf-1": {
    options: [
      "Each pass permanently locks one vertex, and the source starts locked",
      "Simple paths have `≤ V - 1` edges; each pass extends exact paths by 1 edge",
      "Extra passes overwrite true shortest paths even with no negative cycle",
      "A complete graph contains exactly `V - 1` edge-disjoint spanning trees",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-bf-2": {
    options: [
      "It works properly if `u` and `v` are each relaxed only once",
      "Bouncing `u → v → u` gives `-4`, forming a negative 2-cycle",
      "Bellman-Ford flips it to `+2` to preserve non-negative weights",
      "It triggers a negative cycle only when the graph has `|E| > V`",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-fw-1": {
    options: [
      "Whether any diagonal cell satisfies `dist[i][i] < 0`",
      "Whether any matrix entry still equals `INF` at completion",
      "Whether any off-diagonal cell `dist[i][j]` ends up negative",
      "Whether the sum of matrix entries shrinks after pass `k = V - 1`",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-fw-2": {
    options: [
      "It forces every diagonal cell `dist[i][i]` to become `INF`",
      "Worse cache locality causes floating-point rounding errors",
      "Putting `k` inside raises complexity from `O(V³)` to `O(V⁴)`",
      "Subpaths `i→k` and `k→j` must first finish intermediates `0..k-1`",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-mst-1": {
    options: [
      "Both MST and Shortest Path always change whenever `V > 2`",
      "MST can change, whereas Shortest Path can never change",
      "Neither changes because relative edge ordering stays identical",
      "MST never changes (all have `V - 1` edges); Shortest Path can change",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-mst-2": {
    options: [
      "Whenever `E ≥ 2V` and all edge weights are positive",
      "Whenever the graph is planar and has no self-loops",
      "Whenever all edge weights are distinct (sufficient)",
      "Whenever the single heaviest edge weight is unique",
    ],
    correctOptionIndex: 2,
  },
  "qr-graph-prim-1": {
    options: [
      "Un-heaped Prim — `O(V²)` beats Kruskal's `O(E log E) = O(V² log V)`",
      "Tie — both algorithms run in `O(V²)` on dense graphs",
      "Kruskal — DSU path compression removes the edge-sorting step",
      "Kruskal — `O(E log E)` beats `O(V²)` when `E ≈ V²`",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-prim-2": {
    options: [
      "It finds the MST of `0`'s connected component only, missing all other components",
      "It returns a complete Minimum Spanning Forest spanning every component",
      "It detects a cycle and aborts immediately",
      "It jumps to an unvisited component and bridges it with an edge of weight `INF`",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-krus-1": {
    options: [
      "`O(E log V)`",
      "`O(V · E)`",
      "`O(V²)`",
      "`O(E · α(V))`",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-krus-2": {
    options: [
      "Both always expand one connected tree, differing only in tie-breaking",
      "Prim's expands one tree from a root; Kruskal's merges a forest of trees",
      "Prim's drops heavy cycle edges; Kruskal's runs DFS from every vertex",
      "Prim's merges disconnected trees; Kruskal's expands one tree from a root",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-dsu-1": {
    options: [
      "`O(1)` worst-case per op",
      "`O(log N)` amortized",
      "`O(log log N)` amortized",
      "`O(α(N))` amortized",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-dsu-2": {
    options: [
      "Path Compression rewrites many `parent[]` pointers, making `O(1)` undo costly",
      "Path Compression permanently discards component membership information",
      "Union by Rank alone already achieves `O(α(N))` without Path Compression",
      "Path Compression worsens worst-case tree depth from `O(log N)` to `O(N)`",
    ],
    correctOptionIndex: 0,
  },
  "qr-graph-scc-1": {
    options: [
      "A Bipartite undirected graph",
      "A Directed Acyclic Graph (Condensation DAG)",
      "A Minimum Spanning Tree",
      "A complete directed graph",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-scc-2": {
    options: [
      "Tree edges are ignored, leaving every vertex as its own singleton SCC",
      "A cross edge to an already-finished SCC falsely lowers `low[u]`, merging distinct SCCs into one",
      "`tin[u]` overflows because popped vertices increment the discovery timer again",
      "The algorithm recurses infinitely whenever it encounters a self-loop",
    ],
    correctOptionIndex: 1,
  },
  "qr-graph-br-1": {
    options: [
      "Removing edge `(u, v)` always disconnects more nodes than removing `u`",
      "Bridges occur only in directed graphs where equality marks a cross edge",
      "Articulation points occur only at bridge endpoints when `low[v] == tin[u]`",
      "At `low[v] == tin[u]`, a back-edge hits `u`: edge `(u, v)` isn't vital, vertex `u` is",
    ],
    correctOptionIndex: 3,
  },
  "qr-graph-br-2": {
    options: [
      "`low[root]` is undefined because the root has no parent edge",
      "`tin[root] = 1` makes `low[v] >= 1` always true for every child",
      "The DFS root can never be an articulation point in any graph",
      "The first back-edge reaching the root overwrites `tin[root]`",
    ],
    correctOptionIndex: 1,
  },
  "qr-hash-intro-1": {
    options: [
      "Overriding `equals()` alone causes a compile-time error in `java.lang.Object`",
      "Java forbids storing two distinct objects with equal `hashCode()` in a `HashMap`",
      "Equal keys must hit the same bucket before `equals()` runs, or lookups miss them",
      "`HashMap` calls `hashCode()` only on `remove()` and `equals()` only on `put()`",
    ],
    correctOptionIndex: 2,
  },
  "qr-hash-intro-2": {
    options: [
      "When you need `O(1)` worst-case lookup with zero hash collisions",
      "When keys are mutable objects lacking a consistent comparator",
      "When you need sorted keys, floor/ceiling queries, or `[low, high]` range scans",
      "When minimal memory overhead matters and key ordering is unused",
    ],
    correctOptionIndex: 2,
  },
  "qr-hash-func-1": {
    options: [
      "Every 16-byte-aligned address ends in binary `0000`, so every single key hashes to bucket `0`",
      "Bitwise masking with `15` cannot operate on pointer values",
      "Modulo `16` produces negative bucket indices for 64-bit pointers",
      "Memory addresses alternate strictly between buckets `0` and `8`, leaving 14 buckets empty",
    ],
    correctOptionIndex: 0,
  },
  "qr-hash-func-2": {
    options: [
      "It doubles table capacity without reallocating the buckets",
      "It turns negative `hashCode()` values into positive integers",
      "It eliminates all hash collisions between unequal keys",
      "It mixes upper-16-bit entropy into the masked lower bits",
    ],
    correctOptionIndex: 3,
  },
  "qr-hash-col-1": {
    options: [
      "`0.25`",
      "`0.50`",
      "`0.75`",
      "`1.33`",
    ],
    correctOptionIndex: 2,
  },
  "qr-hash-col-2": {
    options: [
      "Yes, but only after the table converts permanently to Open Addressing",
      "No — `HashMap.put()` overwrites the earlier key whenever `hashCode()` values match",
      "No — Java throws `IllegalStateException` unless every unequal key has a distinct `hashCode()`",
      "Yes — that is a normal hash collision resolved by chaining or probing plus `equals()` checks",
    ],
    correctOptionIndex: 3,
  },
  "qr-hash-chain-1": {
    options: [
      "Unlinking a node from a bucket's chain does not affect probe paths for keys hashed to any other slot",
      "Separate Chaining uses strictly less memory per entry because it avoids pointers",
      "Separate Chaining eliminates collisions completely even when load factor exceeds `1`",
      "Separate Chaining deletes entries in `O(1)` without calling `hashCode()`",
    ],
    correctOptionIndex: 0,
  },
  "qr-hash-chain-2": {
    options: [
      "`1`",
      "`4`",
      "`50`",
      "`0.25`",
    ],
    correctOptionIndex: 1,
  },
  "qr-hash-oa-1": {
    options: [
      "Searches stop early at `EMPTY` and falsely report `not found`",
      "Inserts overwrite occupied slots because `EMPTY` skips probing",
      "The table loses its capacity count and shrinks prematurely",
      "Distinct keys colliding at that slot get merged together",
    ],
    correctOptionIndex: 0,
  },
  "qr-hash-oa-2": {
    options: [
      "It forces Double Hashing to degrade into Separate Chaining",
      "`0` causes a division-by-zero exception inside modulo",
      "It restricts all inserted keys to even-numbered buckets",
      "Every probe `(h₁ + i · 0) % m` loops on the same slot forever",
    ],
    correctOptionIndex: 3,
  },
  "qr-hash-rehash-1": {
    options: [
      "The load factor spikes exponentially, forcing treeification on every bucket",
      "Adding 16 breaks prime capacity, forcing every lookup to scan backwards",
      "Each insertion must inspect all 16 newly added slots before storing the key",
      "Rehashing happens every 16 inserts, copying `16 + 32 + 48 + ... + n = Θ(n²)` items total",
    ],
    correctOptionIndex: 3,
  },
  "qr-hash-rehash-2": {
    options: [
      "Either index `5` or index `10`",
      "Either index `5` or index `21` (`5 + 16`)",
      "Either index `16` or index `21`",
      "Any index from `0` to `31` after recomputing `hashCode()`",
    ],
    correctOptionIndex: 1,
  },
  "qr-hash-int-1": {
    options: [
      "No — Java waits until bucket length reaches `64`, ignoring table capacity",
      "No — Java switches the entire `HashMap` to Linear Probing once a bucket hits length 8",
      "No — it resizes the table first until capacity reaches at least `MIN_TREEIFY_CAPACITY` (`64`)",
      "Yes — any bucket reaching length 8 immediately becomes a Red-Black Tree regardless of capacity",
    ],
    correctOptionIndex: 2,
  },
  "qr-hash-int-2": {
    options: [
      "`std::unordered_map` uses a Red-Black Tree instead of a hash table",
      "Default `std::hash<int>` is identity, so prime multiples hit `O(n²)`",
      "`std::unordered_map` recomputes bucket counts on every single lookup",
      "GCC implements `std::unordered_map` with Linear Probing and no resize",
    ],
    correctOptionIndex: 1,
  },
};
