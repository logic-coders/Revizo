import { CoreCSTopic } from "@/types/core-cs";

export const DSA_GRAPHS_TOPICS: CoreCSTopic[] = [
  {
    id: "dsa-t-graphs",
    title: "5. Graphs & Graph Algorithms",
    moduleId: "dsa-mod-graphs",
    moduleTitle: "Module 5 · Graphs & Graph Algorithms",
    summary:
      "Graph taxonomy, representations (Adjacency Matrix, List & Edge List), BFS/DFS traversals, cycle detection, topological sorting, shortest paths (Dijkstra, Bellman-Ford, Floyd-Warshall), MSTs (Prim, Kruskal, DSU), SCCs, and Tarjan bridges/articulation points.",
    concepts: [
      {
        id: "dsa-graph-intro",
        title: "Introduction to Graphs: G = (V, E)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Graph Foundations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Graph** $G = (V, E)$ is a non-linear mathematical and computational structure consisting of a finite set of **vertices** (nodes) $V$ connected by a set of **edges** (links) $E \\subseteq V \\times V$ modeling arbitrary many-to-many relationships.",
        whyItExists:
          "Trees prohibit cycles and multiple paths between nodes. Real-world networks—road maps, social friendships, dependency pipelines, and internet routers—inherently contain loops, multiple routes, and asymmetric links that only graphs can model.",
        howItWorks:
          "- **Vertices $V$**: Discrete entities (cities, users, states, tasks), size $|V| = V$.\n- **Edges $E$**: Pairwise connections $(u, v)$ between vertices, size $|E| = E$.\n- **Generalization of Trees**: Every tree is simply a connected, acyclic undirected graph with $E = V - 1$.",
        keyDetails: [
          "**Dense vs Sparse**: A graph is *sparse* when $E \\approx O(V)$ (road networks, web links) and *dense* when $E \\approx \\Theta(V^2)$ (all-pairs distance matrices).",
          "**Traversal Needs Visited Tracking**: Unlike trees, graphs can contain cycles—every graph traversal MUST maintain a `visited` boolean array/set to prevent infinite loops."
        ],
        workedExample: {
          title: "Modeling a 4-City Road Network as G = (V, E)",
          scenario: "Four hubs V = {A, B, C, D} connected by bidirectional links E = {(A,B), (A,C), (B,C), (C,D)}.",
          expectedOutcome: "|V| = 4, |E| = 4. Contains cycle A-B-C-A (impossible in a tree). Shortest path A -> D has 2 hops (A -> C -> D)."
        },
        visual: {
          title: "Graph G = (V, E) with 4 Vertices and 4 Edges (Cycle A-B-C-A)",
          caption: "Graphs allow cycles and multiple paths between vertices, unlike strict tree hierarchies.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "A", x: 115, y: 105, label: "A", sub: "deg=2", highlight: "accent" },
              { id: "B", x: 240, y: 45, label: "B", sub: "deg=2", highlight: "warn" },
              { id: "C", x: 240, y: 165, label: "C", sub: "deg=3", highlight: "success" },
              { id: "D", x: 400, y: 165, label: "D", sub: "deg=1", highlight: "accent" }
            ],
            edges: [
              { from: "A", to: "B" },
              { from: "A", to: "C", highlight: true },
              { from: "B", to: "C" },
              { from: "C", to: "D", highlight: true }
            ]
          },
          components: [
            { label: "Triangle A-B-C", desc: "Cycle of length 3 providing alternate routes between A and C." },
            { label: "Bridge (C, D)", desc: "Single edge connecting D to the rest of the graph." }
          ],
          walkthroughSteps: [
            "Identify vertex set `V = {A, B, C, D}` (`|V| = 4`) and edge set `E` (`|E| = 4`).",
            "Observe cycle `A - B - C - A`, proving this graph is NOT a tree ($E = V$, not $V - 1$).",
            "Route `A -> D` via shortest hop path `A -> C -> D` (2 edges) rather than `A -> B -> C -> D` (3 edges)."
          ]
        },
        examples: [
          {
            title: "Representing G = (V, E) in C++",
            description: "Creates a 4-vertex undirected graph using an adjacency list.",
            language: "cpp",
            code: `#include <vector>
int V = 4; // 0:A, 1:B, 2:C, 3:D
std::vector<std::vector<int>> adj(V);
auto addEdge = [&](int u, int v) {
    adj[u].push_back(v);
    adj[v].push_back(u);
};
addEdge(0, 1); addEdge(0, 2); addEdge(1, 2); addEdge(2, 3);`,
            output: `V = 4, E = 4, adj[C] = {A, B, D}`
          }
        ],
        complexity: {
          timeAverage: "O(V + E) for standard linear traversals",
          space: "O(V + E) adjacency list or O(V^2) matrix"
        },
        prosCons: {
          advantages: ["Models arbitrary cyclic, weighted, and directional networks"],
          disadvantages: ["Requires visited sets to avoid infinite cycles", "Algorithms vary widely by sparsity"],
          useCases: ["GPS navigation", "Social graphs", "Compiler control-flow graphs", "Dependency resolution"]
        },
        examPoints: [
          "Every tree is a graph, and specifically a **maximally acyclic connected** graph ($|E| = |V| - 1$).",
          "Complexity of graph algorithms is always expressed in **both** $|V|$ and $|E|$ (e.g., $O(V + E)$), because $E$ ranges anywhere from $0$ to $\\Theta(V^2)$."
        ],
        relatedConceptIds: ["dsa-graph-vertices-edges", "dsa-graph-representation", "dsa-graph-bfs"],
        quickRevision: [
          {
            id: "qr-graph-intro-1",
            type: "Conceptual",
            question: "Why must BFS/DFS on a general graph maintain a `visited` structure whereas tree traversals do not?",
            answer: "Graphs can contain cycles (and multiple paths to the same node), so without `visited` a traversal would loop infinitely or reprocess nodes exponentially.",
            explanation: "Trees guarantee a unique acyclic path from root to every node."
          },
          {
            id: "qr-graph-intro-2",
            type: "Technical",
            question: "When is a graph considered *sparse* vs *dense*?",
            answer: "Sparse when $|E| = O(|V|)$ (or $O(|V| \\log |V|)$); dense when $|E| = \\Theta(|V|^2)$.",
            explanation: "Sparse graphs favor Adjacency Lists; dense graphs can favor Adjacency Matrices."
          }
        ]
      },
      {
        id: "dsa-graph-vertices-edges",
        title: "Vertices, Edges, Degree & Handshaking Lemma",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Graph Foundations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "In a graph $G = (V, E)$, two vertices joined by an edge are **adjacent** (neighbors), the edge is **incident** to both endpoints, and the **degree** $\\deg(v)$ counts edges incident to $v$—governed by Euler's **Handshaking Lemma**: $\\sum_{v \\in V} \\deg(v) = 2|E|$.",
        whyItExists:
          "The Handshaking Lemma proves that scanning every neighbor list across all vertices in an Adjacency List visits $2|E|$ items total—guaranteeing $O(V + E)$ rather than $O(V \\cdot E)$ runtime for BFS, DFS, and Dijkstra!",
        howItWorks:
          "- **Undirected Degree**: $\\deg(v)$ = number of incident edges (a self-loop adds 2).\n- **Directed In/Out-Degree**: $\\text{in-deg}(v)$ counts incoming arcs, $\\text{out-deg}(v)$ counts outgoing arcs, and $\\sum \\text{in-deg}(v) = \\sum \\text{out-deg}(v) = |E|$.\n- **Parity Corollary**: In any undirected graph, the number of vertices with **odd degree** is always **even**.",
        keyDetails: [
          "**Why BFS/DFS is $O(V + E)$**: The inner `for (int nb : adj[u])` loop executes $\\deg(u)$ times per vertex $u$; summing across all $u \\in V$ gives $\\sum \\deg(u) = 2|E|$ total iterations!",
          "**Isolated & Pendant Vertices**: $\\deg(v) = 0$ is an *isolated* vertex; $\\deg(v) = 1$ is a *pendant* (leaf) vertex."
        ],
        workedExample: {
          title: "Handshaking Sum on 4-Vertex Graph",
          scenario: "Graph has edges `(A,B), (A,C), (B,C), (C,D)` (`|E| = 4`).",
          expectedOutcome: "deg(A)=2, deg(B)=2, deg(C)=3, deg(D)=1. Sum = 2 + 2 + 3 + 1 = 8 = 2 * 4. Odd-degree vertices = {C, D} -> count is 2 (even!)."
        },
        visual: {
          title: "Degree Count & Handshaking Lemma (Sum of Degrees = 2|E| = 8)",
          caption: "Vertices C (deg=3) and D (deg=1) form the even count of odd-degree nodes.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 210,
            nodes: [
              { id: "A", x: 110, y: 105, label: "A", sub: "deg=2", highlight: "accent" },
              { id: "B", x: 240, y: 45, label: "B", sub: "deg=2", highlight: "accent" },
              { id: "C", x: 240, y: 165, label: "C", sub: "deg=3 (odd)", highlight: "warn" },
              { id: "D", x: 400, y: 165, label: "D", sub: "deg=1 (odd)", highlight: "warn" }
            ],
            edges: [
              { from: "A", to: "B" },
              { from: "A", to: "C" },
              { from: "B", to: "C" },
              { from: "C", to: "D", highlight: true }
            ]
          },
          components: [
            { label: "Even-Degree (A, B)", desc: "Each touches 2 edges." },
            { label: "Odd-Degree Pair (C, D)", desc: "2 odd-degree vertices; sum 2+2+3+1 = 8 = 2*|E|." }
          ],
          walkthroughSteps: [
            "Compute degrees: `deg(A)=2`, `deg(B)=2`, `deg(C)=3`, `deg(D)=1`.",
            "Sum all degrees: `2 + 2 + 3 + 1 = 8`, matching `2 * |E| = 2 * 4 = 8`.",
            "Note that odd-degree vertices `{C, D}` come in an even count (2), as required by Euler's parity theorem."
          ]
        },
        examples: [
          {
            title: "Computing Degrees and Verifying Handshaking Lemma in Java",
            description: "Sums adjacency list sizes across all vertices.",
            language: "java",
            code: `int sumDegrees = 0, oddCount = 0;
for (int u = 0; u < V; u++) {
    int deg = adj.get(u).size();
    sumDegrees += deg;
    if (deg % 2 != 0) oddCount++;
}
// sumDegrees == 2 * E and oddCount % 2 == 0`,
            output: `sumDegrees = 8 (2*4), oddCount = 2`
          }
        ],
        complexity: {
          timeAverage: "O(V) to read degree vector using adj[u].size()",
          space: "O(1) extra"
        },
        prosCons: {
          advantages: ["Instant O(1) parity checks (Eulerian paths need 0 or 2 odd-degree vertices)"],
          disadvantages: ["In directed graphs, in-degree must be tracked separately from adj[u].size()"],
          useCases: ["Eulerian circuit/path checks", "BFS/DFS complexity bounds", "Degree-constrained network checks"]
        },
        examPoints: [
          "Can a simple undirected graph have vertices with degrees `(3, 3, 2, 1)`? **No!** Sum = 9 (odd), and there are 3 odd-degree vertices—violating the Handshaking Lemma!",
          "In a simple graph without self-loops or parallel edges, max degree of any vertex is $V - 1$."
        ],
        relatedConceptIds: ["dsa-graph-intro", "dsa-graph-directed", "dsa-graph-undirected"],
        quickRevision: [
          {
            id: "qr-graph-deg-1",
            type: "Technical",
            question: "A graph has 6 vertices and 11 edges. Every vertex has degree at least 3. What is the maximum possible degree of any vertex if the sum of the remaining 5 vertices' degrees is at least 15?",
            answer: "$2|E| - 15 = 22 - 15 = 7$ (or $5$ in a *simple* graph without multi-edges/loops).",
            explanation: "Total degree sum is fixed at $2|E| = 22$, capping the remaining vertex."
          },
          {
            id: "qr-graph-deg-2",
            type: "Conceptual",
            question: "Why is the number of vertices of odd degree in ANY undirected graph always even?",
            answer: "Because $\\sum \\deg(v) = 2|E|$ is even, and the sum of even-degree vertices is even—forcing the sum of odd-degree vertices to be even, which requires an **even count** of odd numbers.",
            explanation: "Direct consequence of the Handshaking Lemma."
          }
        ]
      },
      {
        id: "dsa-graph-directed",
        title: "Directed Graph (Digraph)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Graph Types",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Directed Graph (Digraph)** is a graph $G = (V, E)$ in which every edge is an **ordered pair** $(u, v)$ (an arc with a specific direction $u \\to v$), so $(u, v)$ does not imply $(v, u)$.",
        whyItExists:
          "Many relationships are inherently one-way: web hyperlinks, task prerequisites (`compile -> link`), function call stacks, one-way streets, and follower graphs (`u` follows `v`).",
        howItWorks:
          "- **Ordered Arcs**: Edge `u -> v` contributes `+1` to `outDegree[u]` and `+1` to `inDegree[v]`.\n- **Max Edges (Simple Digraph)**: Up to $V(V - 1)$ directed edges (twice an undirected graph, since both `u -> v` and `v -> u` may coexist).\n- **Reachability**: `v` reachable from `u` does NOT guarantee `u` is reachable from `v`.",
        keyDetails: [
          "**Asymmetric Adjacency Matrix**: $A[u][v] = 1$ does NOT require $A[v][u] = 1$.",
          "**Source vs Sink**: A vertex with `inDegree == 0` is a *source* (starting point in Kahn's Topo Sort); a vertex with `outDegree == 0` is a *sink*."
        ],
        workedExample: {
          title: "In-Degree & Out-Degree on Task Dependency Digraph",
          scenario: "Vertices {A, B, C, D} with directed arcs A->B, A->C, B->D, C->D, D->B.",
          expectedOutcome: "A: in=0, out=2 (source); B: in=2, out=1; C: in=1, out=1; D: in=2, out=1. Sum(in) = Sum(out) = 5 = |E|. B->D->B is a directed 2-cycle."
        },
        visual: {
          title: "Directed Graph (Digraph): Asymmetric One-Way Arcs",
          caption: "Arrows specify edge direction u -> v; A is a source (in=0) and B<->D form a directed cycle.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "A", x: 95, y: 108, label: "A", sub: "in=0,out=2", highlight: "success" },
              { id: "B", x: 245, y: 45, label: "B", sub: "in=2,out=1", highlight: "warn" },
              { id: "C", x: 245, y: 170, label: "C", sub: "in=1,out=1", highlight: "accent" },
              { id: "D", x: 410, y: 108, label: "D", sub: "in=2,out=1", highlight: "warn" }
            ],
            edges: [
              { from: "A", to: "B" },
              { from: "A", to: "C" },
              { from: "B", to: "D", highlight: true },
              { from: "C", to: "D" },
              { from: "D", to: "B", highlight: true }
            ]
          },
          components: [
            { label: "Source A (in=0)", desc: "No incoming dependencies; cannot be reached from B, C, or D." },
            { label: "2-Cycle B -> D -> B", desc: "Mutual reachability places B and D in one Strongly Connected Component." }
          ],
          walkthroughSteps: [
            "Record `A -> B` and `A -> C`: `A` has `in-deg = 0` and `out-deg = 2`.",
            "Add `B -> D`, `C -> D`, and back-arc `D -> B`: `B` and `D` each have `in-deg = 2, out-deg = 1`.",
            "Verify $\\sum \\text{in-deg} = 0+2+1+2 = 5 = \\sum \\text{out-deg} = |E|$."
          ]
        },
        examples: [
          {
            title: "Building Digraph & Computing In-Degrees in C++",
            description: "Adds directed edge u -> v and increments inDegree[v].",
            language: "cpp",
            code: `std::vector<std::vector<int>> adj(V);
std::vector<int> inDeg(V, 0);
auto addDirected = [&](int u, int v) {
    adj[u].push_back(v);
    inDeg[v]++;
};
// A=0, B=1, C=2, D=3
addDirected(0, 1); addDirected(0, 2);
addDirected(1, 3); addDirected(2, 3); addDirected(3, 1);`,
            output: `inDeg = {0, 2, 1, 2}`
          }
        ],
        complexity: {
          timeAverage: "O(V + E) construction and in-degree scan",
          space: "O(V + E)"
        },
        prosCons: {
          advantages: ["Models asymmetric causality, flow, and precedence cleanly"],
          disadvantages: ["Cycle detection & connectivity (SCC vs WCC) are trickier than undirected graphs"],
          useCases: ["Build dependency DAGs", "Web link PageRank", "State machines", "Network flow"]
        },
        examPoints: [
          "Max edges in a simple directed graph without self-loops is $V(V - 1)$ (vs $V(V - 1)/2$ undirected).",
          "In a directed graph, DFS classifies edges into **Tree, Back, Forward, and Cross** edges (undirected DFS has ONLY Tree and Back edges!)."
        ],
        relatedConceptIds: ["dsa-graph-undirected", "dsa-graph-topo-sort", "dsa-graph-scc"],
        quickRevision: [
          {
            id: "qr-graph-dir-1",
            type: "Technical",
            question: "How many edges can a simple directed graph with $V = 6$ vertices and NO self-loops contain at most?",
            answer: "$6 \\times 5 = 30$ directed edges ($V(V - 1)$).",
            explanation: "Each of the 6 vertices can point to all 5 other vertices."
          },
          {
            id: "qr-graph-dir-2",
            type: "Comparison",
            question: "Which DFS edge types can exist in a Directed graph that NEVER occur in an Undirected graph?",
            answer: "**Forward edges** and **Cross edges**.",
            explanation: "In an undirected graph, every edge to an already-visited vertex connects an ancestor and descendant (always a Back edge)."
          }
        ]
      },
      {
        id: "dsa-graph-undirected",
        title: "Undirected Graph",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Graph Types",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Undirected Graph** is a graph $G = (V, E)$ in which every edge is an **unordered pair** $\\{u, v\\}$ representing a symmetric, bidirectional relationship between $u$ and $v$.",
        whyItExists:
          "Mutual connections—Facebook friendships, two-way cables, electrical grids, and collision networks—are symmetric, so storing both directions lets traversals move freely without redundant duplicate edge definitions.",
        howItWorks:
          "- **Symmetric Storage**: Adding edge `(u, v)` pushes `v` to `adj[u]` AND `u` to `adj[v]` (or sets `M[u][v] = M[v][u] = 1`).\n- **Max Simple Edges**: At most $\\binom{V}{2} = \\frac{V(V - 1)}{2}$.\n- **Parent Check in DFS**: When scanning `adj[u]`, encountering `parent` is NOT a cycle—it is the same undirected edge traversed backward!",
        keyDetails: [
          "**Symmetric Adjacency Matrix**: $M = M^T$ (always symmetric across the main diagonal), allowing half-matrix storage if needed.",
          "**Total Adjacency List Entries**: Equal to $2|E|$ (every edge appears twice)."
        ],
        workedExample: {
          title: "Symmetric Adjacency Storage for 4-Node Mesh",
          scenario: "Undirected edges {A-B, B-C, C-D, A-D}.",
          expectedOutcome: "Adjacency lists: A:{B,D}, B:{A,C}, C:{B,D}, D:{C,A}. Total entries = 8 = 2 * 4 edges; every vertex has degree 2."
        },
        visual: {
          title: "Undirected 4-Cycle Graph (Symmetric Bidirectional Links)",
          caption: "Every edge {u, v} permits traversal in both directions; matrix M[u][v] == M[v][u].",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 210,
            nodes: [
              { id: "A", x: 150, y: 48, label: "A", sub: "deg=2", highlight: "accent" },
              { id: "B", x: 370, y: 48, label: "B", sub: "deg=2", highlight: "accent" },
              { id: "C", x: 370, y: 165, label: "C", sub: "deg=2", highlight: "accent" },
              { id: "D", x: 150, y: 165, label: "D", sub: "deg=2", highlight: "accent" }
            ],
            edges: [
              { from: "A", to: "B" },
              { from: "B", to: "C" },
              { from: "C", to: "D" },
              { from: "D", to: "A" }
            ]
          },
          components: [
            { label: "Symmetric Edges", desc: "A-B allows A->B and B->A seamlessly." },
            { label: "Uniform Degree 2", desc: "Sum of degrees = 8 = 2 * |E|." }
          ],
          walkthroughSteps: [
            "Register edge `{A, B}` symmetrically in both `adj[A]` and `adj[B]`.",
            "Continue for `{B, C}`, `{C, D}`, and `{D, A}`.",
            "Confirm `adj` holds `2 * 4 = 8` total neighbor entries across the 4 vertices."
          ]
        },
        examples: [
          {
            title: "Undirected Adjacency List Builder in Java",
            description: "Appends both directions for every undirected edge.",
            language: "java",
            code: `List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < V; i++) adj.add(new ArrayList<>());
for (int[] e : edges) {
    adj.get(e[0]).add(e[1]);
    adj.get(e[1]).add(e[0]);
}`,
            output: `Total entries across all lists = 2 * edges.length`
          }
        ],
        complexity: {
          timeAverage: "O(V + E) space and traversal",
          space: "O(V + 2E) = O(V + E)"
        },
        prosCons: {
          advantages: ["Simple connectivity & MST algorithms", "Symmetric adjacency matrix"],
          disadvantages: ["Doubles neighbor entries in adjacency lists", "Must guard against immediate parent edge during cycle DFS"],
          useCases: ["LAN topologies", "Social friendships", "Minimum Spanning Trees (Prim/Kruskal)"]
        },
        examPoints: [
          "The number of undirected simple graphs possible on $V$ labeled vertices is $2^{\\binom{V}{2}} = 2^{V(V-1)/2}$.",
          "When running DFS for cycle detection on an undirected graph, ignore the edge back to `parent`—a visited neighbor `v != parent` proves a cycle."
        ],
        relatedConceptIds: ["dsa-graph-directed", "dsa-graph-vertices-edges", "dsa-graph-cycle-detection"],
        quickRevision: [
          {
            id: "qr-graph-undir-1",
            type: "Technical",
            question: "How many distinct labeled simple undirected graphs can be formed with $V = 4$ vertices?",
            answer: "$2^{\\binom{4}{2}} = 2^6 = 64$ graphs.",
            explanation: "There are $\\binom{4}{2} = 6$ possible pairs, each independently present or absent."
          },
          {
            id: "qr-graph-undir-2",
            type: "Conceptual",
            question: "During undirected DFS from `u` to neighbor `v`, why is seeing `visited[v] == true` NOT always a cycle?",
            answer: "Because `adj[v]` also contains `u` (the immediate `parent` we just came from)! Only `visited[v] && v != parent` indicates a real cycle.",
            explanation: "Every undirected edge appears in both endpoints' neighbor lists."
          }
        ]
      },
      {
        id: "dsa-graph-weighted",
        title: "Weighted Graph",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Graph Types",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Weighted Graph** attaches a numerical **weight** (cost, distance, latency, or capacity) $w(u, v) \\in \\mathbb{R}$ to every edge $(u, v) \\in E$, optimizing **total path cost** rather than simple hop count.",
        whyItExists:
          "A 2-hop flight might take 9 hours while a 3-hop flight takes 5 hours; BFS counts hops equally and fails whenever edges differ in distance, bandwidth, or toll cost.",
        howItWorks:
          "- **Storage**: Adjacency list stores pairs `(neighbor, weight)`; Adjacency matrix stores `weight` directly (with `INF` or `0` marking missing edges).\n- **Shortest Path**: Uses **Dijkstra** (non-negative weights) or **Bellman-Ford / Floyd-Warshall** (allows negative weights).\n- **Minimum Spanning Tree**: Connects all vertices at minimum total edge weight via **Prim** or **Kruskal**.",
        keyDetails: [
          "**0-Weight vs Missing Edge Matrix Trap**: In a weighted Adjacency Matrix, NEVER use `0` to mean 'no edge' if `0`-weight edges exist—use `INF` (`1e9`) for missing edges and `0` on the diagonal `M[i][i] = 0`!",
          "**Negative Weights**: Require Bellman-Ford instead of Dijkstra; negative-weight *cycles* make shortest paths undefined (`-∞`)."
        ],
        workedExample: {
          title: "Cheapest Weighted Path vs Fewest-Hop Path",
          scenario: "Edge A-C has weight 10 (1 hop); path A-B (weight 2) + B-C (weight 3) has 2 hops.",
          expectedOutcome: "Fewest-hop path A->C costs 10. Minimum-weight path A->B->C costs 2 + 3 = 5 (wins despite having more hops!)."
        },
        visual: {
          title: "Weighted Graph: Cheaper 2-Hop Path (2 + 3 = 5) Beats Direct Edge (10)",
          caption: "Edge labels denote traversal cost; Dijkstra prefers A -> B -> C (cost 5) over direct A -> C (cost 10).",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "A", x: 105, y: 145, label: "A", sub: "dist=0", highlight: "accent" },
              { id: "B", x: 260, y: 45, label: "B", sub: "dist=2", highlight: "success" },
              { id: "C", x: 415, y: 145, label: "C", sub: "dist=5", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "B", weight: "2", highlight: true },
              { from: "B", to: "C", weight: "3", highlight: true },
              { from: "A", to: "C", weight: "10", dashed: true }
            ]
          },
          components: [
            { label: "Path A-B-C (cost 5)", desc: "2 hops with weights 2 + 3 = 5 beats direct weight 10." },
            { label: "Direct Edge A-C (10)", desc: "Optimal in unweighted BFS, suboptimal in weighted graphs." }
          ],
          walkthroughSteps: [
            "Relax edges out of `A`: `dist[B] = 2`, `dist[C] = 10`.",
            "Pop closest vertex `B` (`dist = 2`) and relax `(B, C)` of weight `3`: `2 + 3 = 5 < 10`.",
            "Update `dist[C] = 5` via predecessor `B`."
          ]
        },
        examples: [
          {
            title: "Weighted Adjacency List Representation in C++",
            description: "Stores {neighbor, weight} pairs cleanly.",
            language: "cpp",
            code: `using Edge = std::pair<int, int>; // {neighbor, weight}
std::vector<std::vector<Edge>> adj(V);
auto addWeighted = [&](int u, int v, int w) {
    adj[u].push_back({v, w});
    adj[v].push_back({u, w});
};
addWeighted(0, 1, 2); addWeighted(1, 2, 3); addWeighted(0, 2, 10);`,
            output: `adj[0] = {(1, 2), (2, 10)}`
          }
        ],
        complexity: {
          timeAverage: "O((V + E) log V) with Dijkstra / Prim",
          space: "O(V + E) edge pairs"
        },
        prosCons: {
          advantages: ["Models real-world costs, latencies, capacities, and tolls accurately"],
          disadvantages: ["Plain BFS no longer finds shortest paths (need Dijkstra or 0-1 BFS)"],
          useCases: ["Google Maps routing", "OSPF network routing", "Minimum spanning cable layouts"]
        },
        examPoints: [
          "If edge weights are strictly `{0, 1}`, **0-1 BFS** using a `deque` (push 0-weight neighbors to front, 1-weight to back) solves shortest path in $O(V + E)$—faster than Dijkstra's $O(E \\log V)$!",
          "In a weighted adjacency matrix, represent missing edges with `+INF` (`Integer.MAX_VALUE / 2`), never `0`."
        ],
        relatedConceptIds: ["dsa-graph-unweighted", "dsa-graph-dijkstra", "dsa-graph-mst"],
        quickRevision: [
          {
            id: "qr-graph-w-1",
            type: "Conceptual",
            question: "Why does standard BFS fail to find the shortest path in a positive-weighted graph?",
            answer: "Standard BFS expands vertices in order of **hop count**, assuming every edge has identical weight `1`, so it finalizes a 1-hop expensive edge before discovering a cheaper multi-hop detour.",
            explanation: "Weighted graphs require a Priority Queue (Dijkstra) ordered by cumulative cost."
          },
          {
            id: "qr-graph-w-2",
            type: "Technical",
            question: "What algorithm finds shortest paths in $O(V + E)$ when all edge weights are exclusively `0` or `1`?",
            answer: "**0-1 BFS** using a double-ended queue (`deque`).",
            explanation: "Push `0`-weight transitions to `front` and `1`-weight transitions to `back` to keep the deque sorted by distance."
          }
        ]
      },
      {
        id: "dsa-graph-unweighted",
        title: "Unweighted Graph",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Graph Types",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Unweighted Graph** is a graph in which all edges carry **uniform unit cost** (implicitly weight = `1`), so path length between two vertices equals the **minimum number of edges (hops)**.",
        whyItExists:
          "Social degrees of separation, word-ladder transformations, unweighted maze grids, and peer-to-peer hop counts only measure step count—letting simple **$O(V + E)$ BFS** find exact shortest paths without priority queues!",
        howItWorks:
          "- **Compact Storage**: Adjacency list stores bare integers `int v` instead of `{v, w}` pairs; matrix stores `0/1` bits.\n- **Unit-Cost Shortest Path**: BFS visits vertices in strictly non-decreasing distance layers ($d = 0, 1, 2, \\dots$), guaranteeing the *first* time BFS pops `target`, `dist[target]` is optimal.",
        keyDetails: [
          "**BFS Beats Dijkstra Here**: Running Dijkstra on an unweighted graph wastes an $O(\\log V)$ heap factor for no benefit when $O(V + E)$ BFS is exact.",
          "**Implicit Grid Graphs**: A 2D $R \\times C$ binary maze is an unweighted graph of $RC$ vertices with at most 4 neighbors per cell."
        ],
        workedExample: {
          title: "Hop Distances from Source A via Unweighted BFS",
          scenario: "Unweighted graph with edges A-B, A-C, B-D, C-E, D-E.",
          expectedOutcome: "dist[A]=0; dist[B]=1, dist[C]=1; dist[D]=2, dist[E]=2. No priority queue needed—FIFO queue orders layers naturally."
        },
        visual: {
          title: "Unweighted Graph Layered by Hop Distance from A",
          caption: "All edges have implicit cost 1; BFS partitions vertices cleanly into Layer 0, Layer 1, and Layer 2.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "A", x: 95, y: 108, label: "A", sub: "hops=0", highlight: "accent" },
              { id: "B", x: 245, y: 50, label: "B", sub: "hops=1", highlight: "warn" },
              { id: "C", x: 245, y: 165, label: "C", sub: "hops=1", highlight: "warn" },
              { id: "D", x: 410, y: 50, label: "D", sub: "hops=2", highlight: "success" },
              { id: "E", x: 410, y: 165, label: "E", sub: "hops=2", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "B", highlight: true },
              { from: "A", to: "C", highlight: true },
              { from: "B", to: "D", highlight: true },
              { from: "C", to: "E", highlight: true },
              { from: "D", to: "E" }
            ]
          },
          components: [
            { label: "Layer 0 (A)", desc: "Source vertex at distance 0." },
            { label: "Layer 1 (B, C)", desc: "1 hop from A; enqueued directly from A." },
            { label: "Layer 2 (D, E)", desc: "2 hops from A; edge D-E connects within the same layer." }
          ],
          walkthroughSteps: [
            "Start at `A` (`hops = 0`); enqueue 1-hop neighbors `B` and `C` (`hops = 1`).",
            "Pop `B` -> discover `D` (`hops = 2`); pop `C` -> discover `E` (`hops = 2`).",
            "Notice edge `D-E` connects two already-visited Layer-2 nodes, changing no shortest hop distance."
          ]
        },
        examples: [
          {
            title: "Unweighted Shortest Hop Distances with BFS in Java",
            description: "Marks visited on enqueue to prevent duplicate queue insertions.",
            language: "java",
            code: `int[] bfsShortestHops(int V, List<List<Integer>> adj, int src) {
    int[] dist = new int[V];
    Arrays.fill(dist, -1);
    Queue<Integer> q = new ArrayDeque<>();
    dist[src] = 0;
    q.offer(src);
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
}`,
            output: `dist = [0, 1, 1, 2, 2]`
          }
        ],
        complexity: {
          timeWorst: "O(V + E) exact shortest paths",
          space: "O(V)"
        },
        prosCons: {
          advantages: ["Linear O(V + E) shortest paths via plain FIFO queue", "Half the storage per edge vs weighted pairs"],
          disadvantages: ["Cannot represent variable road distances or edge costs"],
          useCases: ["Minimum knight/maze moves", "Word Ladder", "Degrees of separation"]
        },
        examPoints: [
          "For **unweighted** shortest paths, BFS runs in $O(V + E)$ (strictly faster than Dijkstra's $O((V+E)\\log V)$).",
          "Always assign `dist[v] = dist[u] + 1` (mark visited) **upon enqueue**, not upon dequeue—otherwise the same vertex can be pushed multiple times!"
        ],
        relatedConceptIds: ["dsa-graph-weighted", "dsa-graph-bfs", "dsa-graph-shortest-path"],
        quickRevision: [
          {
            id: "qr-graph-unw-1",
            type: "Technical",
            question: "Why should BFS mark `dist[v] = dist[u] + 1` immediately when pushing `v` into the queue rather than when popping `v`?",
            answer: "Marking on pop allows multiple Layer-1 parents to enqueue the same Layer-2 vertex `v` redundantly, bloating queue memory and edge checks.",
            explanation: "Marking on enqueue ensures every vertex enters the queue at most once."
          },
          {
            id: "qr-graph-unw-2",
            type: "Comparison",
            question: "If a graph is unweighted with 100,000 vertices and 300,000 edges, should you run BFS or Dijkstra for single-source shortest paths?",
            answer: "**BFS**—it runs in linear $O(V + E)$ with zero heap overhead and yields exact shortest hop counts.",
            explanation: "Dijkstra adds an unnecessary $\\log V$ priority queue factor when all weights equal 1."
          }
        ]
      },
      {
        id: "dsa-graph-cyclic",
        title: "Cyclic Graph",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Graph Types",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Cyclic Graph** is a graph containing at least one **cycle**—a non-empty path starting and ending at the same vertex ($v_0 \\to v_1 \\to \\dots \\to v_k = v_0$) without repeating edges (and with length $k \\ge 3$ in simple undirected graphs, or $k \\ge 1$ in directed graphs).",
        whyItExists:
          "Cycles create feedback loops, circular dependencies (deadlocks in OS resource graphs, circular package imports, infinite recursion), and redundant fault-tolerant network rings.",
        howItWorks:
          "- **Undirected Cycle Minimum Length**: In a simple undirected graph (no self-loops or parallel edges), the shortest cycle has length $\\ge 3$ (a triangle).\n- **Directed Cycle**: Even length 1 (self-loop `A -> A`) or length 2 (`A -> B -> A`) is a valid directed cycle.\n- **Topological Impossibility**: A cyclic directed graph has NO valid linear topological ordering.",
        keyDetails: [
          "**Edge Count Guarantee**: Any undirected graph with $|E| \\ge |V|$ edges MUST contain at least one cycle (by Pigeonhole Principle on spanning forests: an acyclic forest on $V$ vertices has at most $V - 1$ edges).",
          "**Cycle Basis**: Fundamental cycles govern Kirchhoff's voltage laws and network redundancy."
        ],
        workedExample: {
          title: "Cycle Length 3 vs Undirected vs Directed 2-Cycle",
          scenario: "Graph has cycle `A -> B -> C -> A` plus vertex `D` attached via `C -> D`.",
          expectedOutcome: "Vertices {A, B, C} form a directed 3-cycle. Topological sort fails because A waits on C, C waits on B, and B waits on A."
        },
        visual: {
          title: "Cyclic Directed Graph (Deadlock Loop A → B → C → A)",
          caption: "Highlighted cycle A -> B -> C -> A makes topological ordering impossible.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "A", x: 135, y: 155, label: "A", sub: "in cycle", highlight: "warn" },
              { id: "B", x: 235, y: 48, label: "B", sub: "in cycle", highlight: "warn" },
              { id: "C", x: 335, y: 155, label: "C", sub: "in cycle", highlight: "warn" },
              { id: "D", x: 445, y: 155, label: "D", sub: "acyclic tail", highlight: "accent" }
            ],
            edges: [
              { from: "A", to: "B", highlight: true },
              { from: "B", to: "C", highlight: true },
              { from: "C", to: "A", highlight: true },
              { from: "C", to: "D" }
            ]
          },
          components: [
            { label: "Cycle A->B->C->A", desc: "Back-edge C -> A closes a 3-vertex loop." },
            { label: "Tail Node D", desc: "Reachable from cycle, yet no cycle passes through D." }
          ],
          walkthroughSteps: [
            "Start DFS at `A`: descend `A -> B -> C` (all on active recursion stack).",
            "From `C`, inspect edge `C -> A`: `A` is currently on the active recursion stack!",
            "Back-edge `C -> A` proves a directed cycle exists; `C -> D` leads to a sink leaf."
          ]
        },
        examples: [
          {
            title: "Counting Remaining Unprocessed Nodes to Spot Cycle (Kahn's Hint)",
            description: "If Kahn's BFS processes fewer than V vertices, a directed cycle exists.",
            language: "cpp",
            code: `// If topological sort emits < V nodes, the graph is cyclic:
bool hasDirectedCycleViaKahn(int V, int processedCount) {
    return processedCount < V;
}`,
            output: `processedCount = 0 (< 4) -> cyclic = true (A, B, C stuck at inDeg >= 1)`
          }
        ],
        complexity: {
          timeWorst: "O(V + E) to detect",
          space: "O(V)"
        },
        prosCons: {
          advantages: ["Cycles provide fault-tolerant alternate routes in physical networks"],
          disadvantages: ["Deadlocks in OS resource allocation", "Breaks topological scheduling & naive recursion"],
          useCases: ["OS deadlock detection", "Circular dependency checks", "Ring network topologies"]
        },
        examPoints: [
          "Every simple undirected graph with $|E| \\ge |V|$ **must** contain at least one cycle.",
          "In a directed graph, DFS must track the **current recursion path (`onStack`)**, not just `visited`—because a diamond `A->B, A->C, B->D, C->D` visits `D` twice without forming any cycle!"
        ],
        relatedConceptIds: ["dsa-graph-acyclic", "dsa-graph-cycle-detection", "dsa-graph-scc"],
        quickRevision: [
          {
            id: "qr-graph-cyc-1",
            type: "Technical",
            question: "Can a simple undirected graph with 10 vertices and 10 edges be completely acyclic?",
            answer: "No! An acyclic undirected graph on 10 vertices has at most $10 - 1 = 9$ edges (a tree); adding a 10th edge guarantees a cycle.",
            explanation: "A forest on $V$ vertices with $k$ components has $V - k \\le V - 1$ edges."
          },
          {
            id: "qr-graph-cyc-2",
            type: "Conceptual",
            question: "In the diamond DAG `A->B, A->C, B->D, C->D`, DFS reaches `D` from `B` and later sees `D` again from `C`. Why is that NOT a cycle?",
            answer: "Because `D` has already finished and popped off the active recursion stack—`C -> D` is a **Cross edge**, not a Back edge.",
            explanation: "A cycle exists in a directed graph iff DFS encounters a **Back edge** to an ancestor still on the active call stack."
          }
        ]
      },
      {
        id: "dsa-graph-acyclic",
        title: "Acyclic Graph & DAG (Directed Acyclic Graph)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Graph Types",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Acyclic Graph** contains zero cycles. An undirected acyclic graph is a **Forest** (or **Tree** if connected), while a **Directed Acyclic Graph (DAG)** is a directed graph with no directed cycles—enabling valid dependency ordering and $O(V + E)$ DP.",
        whyItExists:
          "Compilers, build tools (`Make`, `Webpack`), Git commit histories, spreadsheets, and Dynamic Programming state transitions are all DAGs: you can always linearize tasks so every prerequisite executes before its dependents.",
        howItWorks:
          "- **DAG Existence Theorem**: A directed graph is a DAG **if and only if** it admits a valid **Topological Sort**.\n- **Source Guarantee**: Every finite non-empty DAG has at least one vertex with `in-degree = 0` (source) and at least one with `out-degree = 0` (sink).\n- **DAG Shortest/Longest Path**: Relaxing vertices in Topological Order solves single-source shortest AND longest paths—even with negative weights—in **$O(V + E)$**!",
        keyDetails: [
          "**Undirected Cycle vs Directed Diamond**: Notice a diamond `A->B, A->C, B->D, C->D` is **acyclic as a DAG** (no directed loop), even though its underlying undirected graph has a 4-cycle!",
          "**Longest Path in Polynomial Time**: NP-Hard on general cyclic graphs, yet solvable in $O(V + E)$ on DAGs (Critical Path Method!)."
        ],
        workedExample: {
          title: "Diamond Dependency DAG (Valid Acyclic Order)",
          scenario: "Tasks: A->B, A->C, B->D, C->D (A precedes B and C; both precede D).",
          expectedOutcome: "Valid Topological Orders: [A, B, C, D] and [A, C, B, D]. Zero directed cycles; Longest Path (Critical Path) A -> B -> D has length 2."
        },
        visual: {
          title: "Directed Acyclic Graph (DAG): Diamond Dependency with Zero Cycles",
          caption: "All arrows flow strictly left-to-right ([A, B, C, D]); edge C->D is a forward/cross link, never a back-edge.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 520,
            viewBoxHeight: 210,
            nodes: [
              { id: "A", x: 95, y: 105, label: "A", sub: "source", highlight: "accent" },
              { id: "B", x: 260, y: 45, label: "B", sub: "step 2", highlight: "warn" },
              { id: "C", x: 260, y: 165, label: "C", sub: "step 2", highlight: "warn" },
              { id: "D", x: 425, y: 105, label: "D", sub: "sink", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "B", highlight: true },
              { from: "A", to: "C", highlight: true },
              { from: "B", to: "D", highlight: true },
              { from: "C", to: "D", highlight: true }
            ]
          },
          components: [
            { label: "Source A", desc: "in-degree = 0; every non-empty DAG has >= 1 source." },
            { label: "Sink D", desc: "out-degree = 0; depends on both B and C." }
          ],
          walkthroughSteps: [
            "Observe all edges point rightward from earlier stages to later stages: zero back-edges exist.",
            "Linearize into topological order `[A, B, C, D]` (every edge `u -> v` has `pos[u] < pos[v]`).",
            "Note how converting arrows to undirected edges would form cycle `A-B-D-C-A`, showing directed DAG acyclicity is distinct."
          ]
        },
        examples: [
          {
            title: "O(V + E) Longest Path on a DAG via Topological Order in C++",
            description: "Relaxes DP states in topological order without Dijkstra or Bellman-Ford.",
            language: "cpp",
            code: `// Given topological order 'topo' of a DAG:
std::vector<int> longest(V, 0);
for (int u : topo) {
    for (int v : adj[u]) {
        longest[v] = std::max(longest[v], longest[u] + 1);
    }
}`,
            output: `longest[A]=0, longest[B]=1, longest[C]=1, longest[D]=2`
          }
        ],
        complexity: {
          timeWorst: "O(V + E) for DP, shortest path, and longest path on DAG",
          space: "O(V + E)"
        },
        prosCons: {
          advantages: ["Guarantees dependency resolution", "Enables O(V + E) shortest & longest paths even with negative weights"],
          disadvantages: ["Cannot express cyclic mutual recursion or feedback loops directly"],
          useCases: ["Git commit history", "Task/Course scheduling", "Spreadsheet formula recalculation", "DP state graphs"]
        },
        examPoints: [
          "Every finite non-empty DAG has **at least one** vertex with `in-degree == 0` AND **at least one** vertex with `out-degree == 0`.",
          "Both Shortest Path (even with negative weights!) and Longest Path are solvable in **$O(V + E)$** on a DAG."
        ],
        relatedConceptIds: ["dsa-graph-cyclic", "dsa-graph-topo-sort", "dsa-graph-cycle-detection"],
        quickRevision: [
          {
            id: "qr-graph-acyc-1",
            type: "Conceptual",
            question: "Why does the Shortest Path problem with negative edge weights take only $O(V + E)$ on a DAG instead of $O(VE)$ via Bellman-Ford?",
            answer: "A DAG has no cycles (hence no negative cycles), and processing vertices in Topological Order guarantees every predecessor of `v` is finalized before `v` is relaxed.",
            explanation: "Each edge is relaxed exactly once in topological order."
          },
          {
            id: "qr-graph-acyc-2",
            type: "Technical",
            question: "Must every finite DAG have a vertex with `in-degree = 0`?",
            answer: "Yes! Walk backward along incoming edges; since cycles are forbidden and $V$ is finite, you must eventually hit a vertex with zero incoming edges.",
            explanation: "This property guarantees Kahn's topological sort algorithm always finds a starting node."
          }
        ]
      },
      {
        id: "dsa-graph-connected",
        title: "Connected Graph (Undirected & Strongly/Weakly Connected)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Connectivity & Special Graphs",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An undirected graph is **Connected** if there exists a path between **every** pair of vertices $u, v \\in V$. In directed graphs, **Weakly Connected** ignores edge directions, whereas **Strongly Connected** requires directed paths $u \\leadsto v$ AND $v \\leadsto u$ for all pairs.",
        whyItExists:
          "Spanning trees, all-pairs routing, and network reliability checks require verifying that no island of nodes is unreachable from the main backbone.",
        howItWorks:
          "- **Single-Pass Check**: Run BFS or DFS starting from vertex `0`; the undirected graph is connected **if and only if** `visitedCount == V`.\n- **Minimum Edges**: Connecting $V$ vertices requires at least $V - 1$ edges (achieved by any spanning tree).\n- **Directed Connectivity Trap**: Running BFS from just node `0` in a digraph does NOT check Strong Connectivity—you must also verify every node can *reach* `0` (via reversed graph $G^T$)!",
        keyDetails: [
          "**$V - 1$ Lower Bound**: An undirected graph with $< V - 1$ edges can NEVER be connected.",
          "**Connectivity Guarantee Theorem**: If a simple undirected graph has $> \\binom{V-1}{2}$ edges, it is GUARANTEED to be connected!"
        ],
        workedExample: {
          title: "Testing Connectivity from Vertex A on 5-Node Graph",
          scenario: "Undirected graph with edges A-B, B-C, C-D, D-E.",
          expectedOutcome: "BFS from A visits {A, B, C, D, E} -> count = 5 == V -> Graph is Connected (1 connected component)."
        },
        visual: {
          title: "Connected Undirected Graph (Every Vertex Reachable from A)",
          caption: "Single BFS/DFS from A reaches all 5 vertices; minimum edges required is V - 1 = 4.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 205,
            nodes: [
              { id: "A", x: 75, y: 105, label: "A", sub: "start", highlight: "accent" },
              { id: "B", x: 170, y: 55, label: "B", sub: "seen", highlight: "success" },
              { id: "C", x: 270, y: 145, label: "C", sub: "seen", highlight: "success" },
              { id: "D", x: 370, y: 55, label: "D", sub: "seen", highlight: "success" },
              { id: "E", x: 455, y: 145, label: "E", sub: "seen", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "B", highlight: true },
              { from: "B", to: "C", highlight: true },
              { from: "C", to: "D", highlight: true },
              { from: "D", to: "E", highlight: true }
            ]
          },
          components: [
            { label: "Start Vertex A", desc: "Initiates single DFS/BFS sweep." },
            { label: "Reachable Chain B..E", desc: "All 5 vertices marked visited -> single component." }
          ],
          walkthroughSteps: [
            "Start BFS/DFS at vertex `A`, incrementing `visitedCount = 1`.",
            "Traverse edges `A-B`, `B-C`, `C-D`, `D-E` marking each newly seen node.",
            "Finish with `visitedCount == 5 == V`, proving every pair `(u, v)` is connected."
          ]
        },
        examples: [
          {
            title: "Checking Undirected Graph Connectivity in C++",
            description: "Runs one DFS from node 0 and compares visited count against V.",
            language: "cpp",
            code: `void dfs(int u, const std::vector<std::vector<int>>& adj, std::vector<bool>& vis, int& cnt) {
    vis[u] = true;
    cnt++;
    for (int v : adj[u]) if (!vis[v]) dfs(v, adj, vis, cnt);
}

bool isConnected(int V, const std::vector<std::vector<int>>& adj) {
    if (V == 0) return true;
    std::vector<bool> vis(V, false);
    int cnt = 0;
    dfs(0, adj, vis, cnt);
    return cnt == V;
}`,
            output: `isConnected(5, adj) -> true (cnt == 5)`
          }
        ],
        complexity: {
          timeWorst: "O(V + E)",
          space: "O(V)"
        },
        prosCons: {
          advantages: ["Single O(V + E) sweep verifies global reachability"],
          disadvantages: ["In directed graphs, one DFS from 0 is insufficient for Strong Connectivity"],
          useCases: ["MST feasibility precondition", "Network partition health checks", "Kosaraju SCC"]
        },
        examPoints: [
          "Minimum edges in a connected $V$-vertex undirected graph = $V - 1$.",
          "Maximum edges in a *disconnected* simple $V$-vertex undirected graph = $\\binom{V-1}{2} = \\frac{(V-1)(V-2)}{2}$ (one complete $K_{V-1}$ clique plus 1 isolated vertex!)."
        ],
        relatedConceptIds: ["dsa-graph-disconnected", "dsa-graph-scc", "dsa-graph-mst"],
        quickRevision: [
          {
            id: "qr-graph-conn-1",
            type: "Technical",
            question: "What is the minimum number of edges required to guarantee that ANY simple undirected graph on $V = 7$ vertices is connected?",
            answer: "$\\binom{6}{2} + 1 = 15 + 1 = 16$ edges.",
            explanation: "15 edges can pack a $K_6$ clique leaving the 7th vertex isolated; the 16th edge MUST connect it."
          },
          {
            id: "qr-graph-conn-2",
            type: "Comparison",
            question: "In a directed graph, if BFS from vertex `0` visits all $V$ vertices, is the graph guaranteed to be Strongly Connected?",
            answer: "No! That only proves `0` can reach every vertex—you must also verify every vertex can reach `0` (run BFS on the transposed/reversed graph $G^T$).",
            explanation: "Strong connectivity requires bidirectional reachability for all pairs."
          }
        ]
      },
      {
        id: "dsa-graph-disconnected",
        title: "Disconnected Graph & Connected Components",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Connectivity & Special Graphs",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Disconnected Graph** is a graph in which at least one pair of vertices $(u, v)$ has no path between them, partitioning $G$ into two or more maximal connected subgraphs called **Connected Components**.",
        whyItExists:
          "Real graphs often contain isolated clusters (disconnected user islands, unlinked modules, multi-island grids). A naive single-source BFS from `0` misses every other component unless wrapped in an outer loop over all vertices `0..V-1`.",
        howItWorks:
          "- **Outer Driver Loop**: Loop `for (int i = 0; i < V; i++)`: if `!visited[i]`, increment `components++` and launch BFS/DFS from `i`.\n- **DSU Alternative**: Initialize $V$ disjoint sets (`comp = V`); every `union(u, v)` that merges two distinct roots decrements `comp--` in $O(\\alpha(V))$ amortized time!",
        keyDetails: [
          "**Always Write the Outer Loop**: Never assume a graph input is connected—calling `bfs(0)` alone fails silently on disconnected components!",
          "**Component Edge Bound**: A graph with $V$ vertices and $K$ connected components has at least $V - K$ edges (a spanning forest of $K$ trees)."
        ],
        workedExample: {
          title: "Counting 3 Connected Components Over 6 Vertices",
          scenario: "Vertices {A, B, C, D, E, F} with edges A-B, B-C, D-E (and F isolated).",
          expectedOutcome: "Loop i=0..5: DFS(A) marks {A,B,C} (comp 1); skip B,C; DFS(D) marks {D,E} (comp 2); skip E; DFS(F) marks {F} (comp 3). Total = 3 components."
        },
        visual: {
          title: "Disconnected Graph with 3 Connected Components",
          caption: "Outer loop over 0..V-1 triggers three separate BFS/DFS sweeps for {A,B,C}, {D,E}, and {F}.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "A", x: 85, y: 65, label: "A", sub: "Comp 1", highlight: "accent" },
              { id: "B", x: 185, y: 65, label: "B", sub: "Comp 1", highlight: "accent" },
              { id: "C", x: 135, y: 160, label: "C", sub: "Comp 1", highlight: "accent" },
              { id: "D", x: 300, y: 75, label: "D", sub: "Comp 2", highlight: "success" },
              { id: "E", x: 300, y: 165, label: "E", sub: "Comp 2", highlight: "success" },
              { id: "F", x: 435, y: 120, label: "F", sub: "Comp 3", highlight: "warn" }
            ],
            edges: [
              { from: "A", to: "B", highlight: true },
              { from: "B", to: "C", highlight: true },
              { from: "A", to: "C", highlight: true },
              { from: "D", to: "E" }
            ]
          },
          components: [
            { label: "Component 1 {A,B,C}", desc: "Triangle discovered from outer loop i=0 (A)." },
            { label: "Component 2 {D,E}", desc: "Discovered from outer loop i=3 (D)." },
            { label: "Component 3 {F}", desc: "Isolated vertex discovered at i=5 (F)." }
          ],
          walkthroughSteps: [
            "Outer loop visits `i=0 (A)`: DFS explores `{A, B, C}`, setting `components = 1`.",
            "Outer loop skips visited `B, C`, launches DFS at `D`: explores `{D, E}`, `components = 2`.",
            "Outer loop skips `E`, launches DFS at isolated `F`: `components = 3`."
          ]
        },
        examples: [
          {
            title: "Counting Connected Components with Outer Loop in Java",
            description: "Guarantees every component—even isolated vertices—is visited.",
            language: "java",
            code: `int countComponents(int V, List<List<Integer>> adj) {
    boolean[] vis = new boolean[V];
    int comps = 0;
    for (int i = 0; i < V; i++) {
        if (!vis[i]) {
            comps++;
            dfs(i, adj, vis);
        }
    }
    return comps;
}`,
            output: `countComponents(6, adj) -> 3`
          }
        ],
        complexity: {
          timeWorst: "O(V + E)",
          space: "O(V)"
        },
        prosCons: {
          advantages: ["Handles arbitrary disconnected inputs safely", "Supports online component counting via DSU"],
          disadvantages: ["Forgetting the outer loop is a frequent silent bug"],
          useCases: ["Number of Islands", "Provinces / Friend Circles", "Minimum Spanning Forest"]
        },
        examPoints: [
          "Every forest with $V$ vertices and $K$ connected components has **exact** edge count $E = V - K$.",
          "Minimum number of edges to add to a $K$-component graph to make it connected is $K - 1$."
        ],
        relatedConceptIds: ["dsa-graph-connected", "dsa-graph-dsu", "dsa-graph-dfs"],
        quickRevision: [
          {
            id: "qr-graph-disc-1",
            type: "Technical",
            question: "An acyclic undirected graph has $V = 20$ vertices and $E = 14$ edges. How many connected components does it have?",
            answer: "$20 - 14 = 6$ connected components ($K = V - E$).",
            explanation: "A forest of $K$ trees on $V$ vertices always contains $V - K$ edges."
          },
          {
            id: "qr-graph-disc-2",
            type: "Scenario",
            question: "What happens if Kruskal's MST algorithm runs on a disconnected graph of 3 components?",
            answer: "It does not fail—it produces a **Minimum Spanning Forest** containing $V - 3$ edges instead of $V - 1$.",
            explanation: "Checking `mstEdges == V - 1` at the end detects whether the graph was connected."
          }
        ]
      },
      {
        id: "dsa-graph-complete",
        title: "Complete Graph ($K_n$)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Connectivity & Special Graphs",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Complete Graph** $K_n$ is a simple undirected graph on $n$ vertices in which **every** pair of distinct vertices is connected by a unique edge, giving every vertex degree $n - 1$ and total edge count $|E| = \\frac{n(n - 1)}{2}$.",
        whyItExists:
          "$K_n$ represents the absolute **worst-case edge density** ($E = \\Theta(V^2)$) for benchmarking Adjacency Matrices vs Lists, Prim vs Kruskal, and Floyd-Warshall vs repeated Dijkstra.",
        howItWorks:
          "- **Uniform Degree**: $\\deg(v) = n - 1$ for all $v \\in V$.\n- **Total Edges**: $\\binom{n}{2} = \\frac{n(n - 1)}{2}$ (e.g., $K_4$ has 6 edges, $K_5$ has 10 edges).\n- **Chromatic & Eulerian**: Coloring $K_n$ requires $n$ distinct colors; $K_n$ has an Eulerian circuit iff $n$ is **odd** (so $n - 1$ is even).",
        keyDetails: [
          "**Dense Algorithm Choice**: On $K_n$, $E = \\Theta(V^2)$, so **Adjacency Matrix + un-heaped $O(V^2)$ Prim/Dijkstra** can actually beat $O(E \\log V) = O(V^2 \\log V)$ binary-heap versions!",
          "**Planarity Threshold**: $K_4$ is planar, whereas $K_5$ is famously **non-planar** (Kuratowski's theorem)."
        ],
        workedExample: {
          title: "Complete Graph K_4 Properties",
          scenario: "Four vertices {A, B, C, D} all mutually connected.",
          expectedOutcome: "|V| = 4, |E| = 4*3/2 = 6 edges. Every vertex has degree 3. Chromatic number = 4. Does NOT have an Eulerian circuit because degrees are odd (3)."
        },
        visual: {
          title: "Complete Graph K₄ (All 6 Pairwise Edges Present, Uniform Degree = 3)",
          caption: "Every vertex connects directly to all n - 1 = 3 other vertices.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "A", x: 155, y: 48, label: "A", sub: "deg=3", highlight: "accent" },
              { id: "B", x: 365, y: 48, label: "B", sub: "deg=3", highlight: "accent" },
              { id: "C", x: 365, y: 168, label: "C", sub: "deg=3", highlight: "accent" },
              { id: "D", x: 155, y: 168, label: "D", sub: "deg=3", highlight: "accent" }
            ],
            edges: [
              { from: "A", to: "B" },
              { from: "B", to: "C" },
              { from: "C", to: "D" },
              { from: "D", to: "A" },
              { from: "A", to: "C", highlight: true },
              { from: "B", to: "D", highlight: true }
            ]
          },
          components: [
            { label: "Outer 4-Cycle", desc: "Edges A-B, B-C, C-D, D-A." },
            { label: "Diagonals A-C, B-D", desc: "Complete the clique of 4*(3)/2 = 6 edges." }
          ],
          walkthroughSteps: [
            "Start with 4 isolated vertices `{A, B, C, D}`.",
            "Connect each vertex to all 3 others, creating 4 outer edges + 2 diagonals = 6 total edges.",
            "Verify every vertex has `deg = 3 = n - 1` and `sum(deg) = 12 = 2 * 6`."
          ]
        },
        examples: [
          {
            title: "Generating K_n Adjacency Matrix in C++",
            description: "Fills 1 everywhere except 0 on the self-loop diagonal.",
            language: "cpp",
            code: `std::vector<std::vector<int>> makeComplete(int n) {
    std::vector<std::vector<int>> M(n, std::vector<int>(n, 1));
    for (int i = 0; i < n; i++) M[i][i] = 0;
    return M;
}`,
            output: `K_4 matrix has 12 ones (2 * 6 undirected edges) and 4 zeros on diagonal`
          }
        ],
        complexity: {
          timeAverage: "O(V^2) to construct or traverse all edges of K_n",
          space: "O(V^2)"
        },
        prosCons: {
          advantages: ["1-hop direct communication between any pair", "Zero routing overhead"],
          disadvantages: ["Quadratic O(V^2) wiring/memory cost", "Non-planar for n >= 5"],
          useCases: ["All-to-all cluster mesh", "TSP benchmark instances", "Worst-case dense graph testing"]
        },
        examPoints: [
          "Number of spanning trees in $K_n$ is **$n^{n-2}$** (Cayley's Formula! For $K_4$, $4^2 = 16$ spanning trees).",
          "$K_n$ has an Eulerian circuit iff $n$ is **odd** (every vertex degree $n - 1$ is even)."
        ],
        relatedConceptIds: ["dsa-graph-adj-matrix", "dsa-graph-bipartite", "dsa-graph-mst"],
        quickRevision: [
          {
            id: "qr-graph-comp-1",
            type: "Technical",
            question: "How many distinct spanning trees exist in the complete labeled graph $K_4$?",
            answer: "$4^{4-2} = 4^2 = 16$ spanning trees (by Cayley's Formula $n^{n-2}$).",
            explanation: "Out of $\\binom{6}{3} = 20$ three-edge subsets, 4 form triangles + 1 isolated vertex, leaving 16 trees."
          },
          {
            id: "qr-graph-comp-2",
            type: "Technical",
            question: "For which values of $n \\ge 3$ does $K_n$ contain an Eulerian circuit?",
            answer: "Whenever $n$ is **odd** ($n = 3, 5, 7, \\dots$).",
            explanation: "Eulerian circuit requires all vertices to have even degree; in $K_n$, degree is $n - 1$, which is even iff $n$ is odd."
          }
        ]
      },
      {
        id: "dsa-graph-bipartite",
        title: "Bipartite Graph & 2-Coloring Test",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Connectivity & Special Graphs",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Bipartite Graph** is a graph whose vertices can be partitioned into two disjoint independent sets $U$ and $W$ such that every edge connects a vertex in $U$ to one in $W$—equivalently, a graph that is **2-colorable** and contains **no odd-length cycles**.",
        whyItExists:
          "Matching problems—assigning workers to jobs, students to courses, riders to drivers, or checking conflict-free 2-team splits—all reduce to Bipartite Graphs and Maximum Bipartite Matching.",
        howItWorks:
          "- **BFS / DFS 2-Coloring**: Initialize `color[0..V-1] = -1`. For each uncolored component, set `color[start] = 0` and run BFS/DFS: every neighbor `v` gets `1 - color[u]`. If an already-colored neighbor has `color[v] == color[u]`, return `false` (odd cycle detected!).\n- **Odd-Cycle Equivalence**: A graph is bipartite **if and only if** it contains zero cycles of odd length (triangle $C_3$, pentagon $C_5$, etc.).",
        keyDetails: [
          "**Every Tree is Bipartite**: Trees have no cycles at all (hence no odd cycles)—alternate colors by depth parity (`depth % 2`)!",
          "**Complete Bipartite $K_{m,n}$**: Has $m + n$ vertices and $m \\cdot n$ edges."
        ],
        workedExample: {
          title: "2-Coloring a 4-Cycle vs Failing on a Triangle",
          scenario: "Graph {A, B, C, D} with edges A-B, B-C, C-D, D-A (4-cycle). Test 2-colorability.",
          expectedOutcome: "Color A=0 -> B=1, D=1 -> C=0. Every edge connects (0, 1) -> Bipartite (U={A,C}, W={B,D})! Adding diagonal A-C creates triangle A-B-C and fails!"
        },
        visual: {
          title: "Bipartite 2-Coloring: U = {A, C} (Blue) and W = {B, D} (Green)",
          caption: "Every edge crosses strictly between set U and set W with zero same-color conflicts.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 210,
            nodes: [
              { id: "A", x: 145, y: 55, label: "A", sub: "Set U (0)", highlight: "accent" },
              { id: "C", x: 145, y: 160, label: "C", sub: "Set U (0)", highlight: "accent" },
              { id: "B", x: 375, y: 55, label: "B", sub: "Set W (1)", highlight: "success" },
              { id: "D", x: 375, y: 160, label: "D", sub: "Set W (1)", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "B", highlight: true },
              { from: "B", to: "C", highlight: true },
              { from: "C", to: "D", highlight: true },
              { from: "D", to: "A", highlight: true }
            ]
          },
          components: [
            { label: "Set U {A, C} (Color 0)", desc: "No edge connects A and C directly." },
            { label: "Set W {B, D} (Color 1)", desc: "No edge connects B and D directly." }
          ],
          walkthroughSteps: [
            "Start BFS at `A` with `color[A] = 0`.",
            "Color `A`'s neighbors `B` and `D` with opposite `color = 1`.",
            "From `B` and `D`, color `C` with `color = 0`; verify `C`'s edges only touch color `1` -> Bipartite!"
          ]
        },
        examples: [
          {
            title: "BFS 2-Coloring Bipartite Check Across Components in Java",
            description: "Handles disconnected components cleanly in O(V + E).",
            language: "java",
            code: `boolean isBipartite(int V, List<List<Integer>> adj) {
    int[] color = new int[V];
    Arrays.fill(color, -1);
    for (int s = 0; s < V; s++) {
        if (color[s] != -1) continue;
        Queue<Integer> q = new ArrayDeque<>();
        color[s] = 0;
        q.offer(s);
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u)) {
                if (color[v] == -1) {
                    color[v] = 1 - color[u];
                    q.offer(v);
                } else if (color[v] == color[u]) {
                    return false; // odd cycle conflict
                }
            }
        }
    }
    return true;
}`,
            output: `isBipartite(4, C4) -> true; adding edge (A, C) -> false`
          }
        ],
        complexity: {
          timeWorst: "O(V + E)",
          space: "O(V)"
        },
        prosCons: {
          advantages: ["O(V + E) exact 2-colorability & odd-cycle detector", "Unlocks polynomial matching via Hopcroft-Karp / Hungarian"],
          disadvantages: ["3-Colorability is NP-Complete (no simple BFS analog for >= 3 colors)"],
          useCases: ["Job-worker matching", "Conflict-free scheduling", "LeetCode 785 / 886"]
        },
        examPoints: [
          "**Fundamental Theorem (König)**: A graph is Bipartite **if and only if** it contains **NO odd-length cycles**.",
          "Even-length cycles ($C_4, C_6, \\dots$) and all trees/forests ARE bipartite."
        ],
        relatedConceptIds: ["dsa-graph-bfs", "dsa-graph-complete", "dsa-graph-cycle-detection"],
        quickRevision: [
          {
            id: "qr-graph-bip-1",
            type: "Conceptual",
            question: "Are all Trees bipartite graphs?",
            answer: "Yes! Trees contain zero cycles (and therefore zero odd cycles); coloring nodes by `depth % 2` gives a valid 2-coloring.",
            explanation: "Every tree edge links depth `d` to `d + 1`, always alternating parity."
          },
          {
            id: "qr-graph-bip-2",
            type: "Technical",
            question: "What is the maximum number of edges possible in a simple bipartite graph on $V = 8$ vertices?",
            answer: "$4 \\times 4 = 16$ edges (when split evenly into $K_{4,4}$).",
            explanation: "By AM-GM, $m \\cdot (V - m)$ maximizes at $\\lfloor V/2 \\rfloor \\cdot \\lceil V/2 \\rceil = \\lfloor V^2 / 4 \\rfloor$."
          }
        ]
      },
      {
        id: "dsa-graph-representation",
        title: "Graph Representation Overview (Matrix vs List vs Edge List)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Graph Representations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "Choosing a **Graph Representation** means mapping $G = (V, E)$ onto RAM using an **Adjacency Matrix** ($V \\times V$ grid), **Adjacency List** ($V$ dynamic neighbor vectors), or **Edge List** (flat array of `(u, v, w)` tuples) based on graph density and query workload.",
        whyItExists:
          "Using an Adjacency Matrix on a sparse $10^5$-vertex road graph blows up RAM ($10^{10}$ cells = ~40 GB!) and degrades BFS from $O(V + E)$ to $O(V^2)$. Conversely, Edge Lists cannot iterate a vertex's neighbors in $O(\\deg(u))$ without scanning all edges.",
        howItWorks:
          "- **Adjacency Matrix**: $O(1)$ edge lookup `M[u][v]`, $O(V^2)$ space & neighbor scan.\n- **Adjacency List**: $O(V + E)$ space & full traversal, $O(\\deg(u))$ edge existence check.\n- **Edge List**: $O(E)$ space, ideal for sorting all edges by weight (Kruskal) or looping over all edges (Bellman-Ford).",
        keyDetails: [
          "**Default Choice**: **Adjacency List** is the workhorse for 90% of graph algorithms (BFS, DFS, Dijkstra, Prim, Topo Sort).",
          "**Algorithm-Specific Fits**: **Floyd-Warshall** uses an Adjacency Matrix; **Kruskal & Bellman-Ford** use an Edge List!"
        ],
        workedExample: {
          title: "Memory Comparison on V = 100,000, E = 200,000 Sparse Graph",
          scenario: "Compare RAM footprint of 32-bit Adjacency Matrix vs Adjacency List vs Edge List.",
          expectedOutcome: "Matrix: 10^10 * 4B = 40 GB (OOM crash!). Adj List: ~(100k headers + 400k ints) ≈ 4 MB. Edge List: 200k pairs ≈ 1.6 MB."
        },
        visual: {
          title: "Selecting the Optimal Graph Storage Structure",
          caption: "Match graph density and access pattern to Matrix, Adjacency List, or Edge List.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "mat",
                title: "Adjacency Matrix",
                subtitle: "V × V Array",
                items: ["Space: O(V^2)", "Check (u,v): O(1)", "Best: Dense / Floyd"],
                tone: "warn"
              },
              {
                id: "list",
                title: "Adjacency List",
                subtitle: "Array of Vectors",
                items: ["Space: O(V + E)", "Neighbors(u): O(deg(u))", "Best: BFS/DFS/Dijkstra"],
                tone: "success"
              },
              {
                id: "edge",
                title: "Edge List",
                subtitle: "Flat (u, v, w)[]",
                items: ["Space: O(E)", "Sort edges: O(E log E)", "Best: Kruskal / Bellman"],
                tone: "accent"
              }
            ],
            links: [
              { from: "mat", to: "list", label: "sparse V >= 10^4" },
              { from: "list", to: "edge", label: "global edge sort" }
            ]
          },
          components: [
            { label: "Adjacency Matrix", desc: "Fast O(1) edge lookup; prohibitive O(V^2) RAM for large sparse graphs." },
            { label: "Adjacency List", desc: "Optimal O(V + E) traversal and space for sparse networks." },
            { label: "Edge List", desc: "Minimal O(E) memory for edge-centric sorting and relaxation passes." }
          ],
          walkthroughSteps: [
            "Check `V`: if `V <= 500` and dense (or running Floyd-Warshall), use Adjacency Matrix.",
            "If running neighbor-based traversals (BFS, DFS, Dijkstra, Prim) on sparse graphs, choose Adjacency List.",
            "If sorting or relaxing all edges globally (Kruskal, Bellman-Ford), store an Edge List."
          ]
        },
        comparisonTable: {
          title: "Graph Representations Trade-off Matrix",
          headers: ["Operation / Metric", "Adjacency Matrix", "Adjacency List", "Edge List"],
          rows: [
            ["Space Complexity", "O(V^2)", "O(V + E)", "O(E)"],
            ["Check if edge (u, v) exists", "O(1)", "O(deg(u))", "O(E)"],
            ["Iterate neighbors of u", "O(V)", "O(deg(u))", "O(E)"],
            ["All-graph BFS / DFS time", "O(V^2)", "O(V + E)", "O(V * E) naive"]
          ]
        },
        examples: [
          {
            title: "Converting Edge List Input to Adjacency List in C++",
            description: "Competitive programming standard pattern.",
            language: "cpp",
            code: `std::vector<std::pair<int,int>> edges = {{0,1}, {0,2}, {1,2}, {2,3}};
std::vector<std::vector<int>> adj(4);
for (auto [u, v] : edges) {
    adj[u].push_back(v);
    adj[v].push_back(u);
}`,
            output: `adj[2] = {0, 1, 3}`
          }
        ],
        complexity: {
          space: "Matrix: O(V^2); Adj List: O(V+E); Edge List: O(E)"
        },
        prosCons: {
          advantages: ["Each representation unlocks O(1) or linear primitives for its target workload"],
          disadvantages: ["Mismatching storage (e.g., Matrix on V=10^5) causes TLE or MLE immediately"],
          useCases: ["Routing engines", "Algorithmic graph solvers"]
        },
        examPoints: [
          "Running BFS/DFS on an **Adjacency Matrix** takes **$O(V^2)$** time (not $O(V+E)$!), because checking row `u` scans all $V$ columns.",
          "An Adjacency List only answers 'is `(u, v)` an edge?' in $O(\\deg(u))$ (unless backed by a hash set)."
        ],
        relatedConceptIds: ["dsa-graph-adj-matrix", "dsa-graph-adj-list", "dsa-graph-edge-list"],
        quickRevision: [
          {
            id: "qr-graph-rep-1",
            type: "Comparison",
            question: "What is the time complexity of BFS if the graph is stored as an **Adjacency Matrix** instead of an **Adjacency List**?",
            answer: "$O(V^2)$ instead of $O(V + E)$.",
            explanation: "For every popped vertex $u$, BFS scans all $V$ entries of row `M[u]` to find neighbors."
          },
          {
            id: "qr-graph-rep-2",
            type: "Scenario",
            question: "Which representation is naturally suited for Kruskal's MST algorithm and why?",
            answer: "**Edge List**, because Kruskal sorts all $E$ edges globally by weight in $O(E \\log E)$ without needing per-vertex neighbor lookup.",
            explanation: "Kruskal never queries `neighbors(u)`."
          }
        ]
      },
      {
        id: "dsa-graph-adj-matrix",
        title: "Adjacency Matrix",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Graph Representations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Adjacency Matrix** is a $V \\times V$ two-dimensional array $M$ where entry $M[u][v]$ equals `1` (or edge weight $w$) if directed edge $(u, v)$ exists, and `0` (or `INF`) otherwise.",
        whyItExists:
          "When graphs are dense ($E \\approx V^2$) or require constant-time edge existence tests `hasEdge(u, v)` and matrix multiplication (counting $k$-length paths via $M^k$ or Floyd-Warshall), the 2D grid excels.",
        howItWorks:
          "- **$O(1)$ Edge Lookup & Delete**: Reading or clearing `M[u][v]` is a single array offset.\n- **Undirected Symmetry**: `M[u][v] == M[v][u]` across the main diagonal.\n- **Matrix Powers ($M^k$)**: Entry $(M^k)[u][v]$ in a 0/1 adjacency matrix equals the **exact number of walks of length $k$** from $u$ to $v$!",
        keyDetails: [
          "**Bitset Compression**: For unweighted graphs up to $V = 2000$, `bitset<2000> M[2000]` shrinks RAM $32\\times$ and speeds up transitive closure (Warshall) via bitwise OR!",
          "**Parallel Edge Limitation**: A simple $V \\times V$ matrix cannot store multiple parallel edges between the same $(u, v)$ pair."
        ],
        workedExample: {
          title: "4×4 Adjacency Matrix for Undirected Graph",
          scenario: "Vertices {0:A, 1:B, 2:C, 3:D} with edges (A,B), (A,C), (B,C), (C,D).",
          expectedOutcome: "Row A=[0,1,1,0], Row B=[1,0,1,0], Row C=[1,1,0,1], Row D=[0,0,1,0]. Row sums equal vertex degrees (2, 2, 3, 1)."
        },
        visual: {
          title: "4×4 Symmetric Adjacency Matrix for {A-B, A-C, B-C, C-D}",
          caption: "Main diagonal is 0 (no self-loops); row sum = vertex degree; M[u][v] == M[v][u].",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["A (0)", "B (1)", "C (2)", "D (3)"],
            colHeaders: ["A (0)", "B (1)", "C (2)", "D (3)"],
            cells: [
              [{ value: "0" }, { value: "1", highlight: "accent" }, { value: "1", highlight: "accent" }, { value: "0" }],
              [{ value: "1", highlight: "accent" }, { value: "0" }, { value: "1", highlight: "accent" }, { value: "0" }],
              [{ value: "1", highlight: "accent" }, { value: "1", highlight: "accent" }, { value: "0" }, { value: "1", highlight: "success" }],
              [{ value: "0" }, { value: "0" }, { value: "1", highlight: "success" }, { value: "0" }]
            ],
            footnote: "Total 1s = 8 = 2 * |E|; Row C sum = 3 = deg(C)."
          },
          components: [
            { label: "Row C [1,1,0,1]", desc: "Three 1s reveal neighbors A, B, D -> deg(C) = 3." },
            { label: "Cell M[0][3] = 0", desc: "Instant O(1) check proves no direct edge (A, D)." }
          ],
          walkthroughSteps: [
            "Initialize 4×4 grid to all `0`s.",
            "Set symmetric pairs `(0,1), (0,2), (1,2), (2,3)` to `1`.",
            "Verify symmetry `M[u][v] == M[v][u]` and sum row `C` (`1+1+0+1 = 3`) to read `deg(C)`."
          ]
        },
        examples: [
          {
            title: "Adjacency Matrix Setup & O(1) Edge Check in Java",
            description: "Supports fast edge query and row-sum degree calculation.",
            language: "java",
            code: `int[][] M = new int[4][4];
int[][] edges = {{0,1}, {0,2}, {1,2}, {2,3}};
for (int[] e : edges) {
    M[e[0]][e[1]] = 1;
    M[e[1]][e[0]] = 1;
}
boolean hasAD = (M[0][3] == 1); // O(1) -> false`,
            output: `hasAD = false; M[2][3] = 1`
          }
        ],
        complexity: {
          timeAverage: "O(1) edge insert/delete/lookup; O(V) neighbor scan",
          space: "O(V^2) regardless of how few edges exist"
        },
        prosCons: {
          advantages: ["O(1) edge existence & weight updates", "Cache-friendly dense inner loops (Floyd-Warshall)"],
          disadvantages: ["O(V^2) RAM & O(V^2) full-graph traversal even on sparse graphs"],
          useCases: ["Floyd-Warshall APSP", "Dense graphs (E ~ V^2)", "Counting k-step walks via M^k"]
        },
        examPoints: [
          "In a 0/1 adjacency matrix $M$ of an undirected simple graph, entry $(M^2)[i][i]$ on the diagonal equals **$\\deg(i)$** (number of 2-step walks returning to $i$), and $(M^2)[i][j]$ counts common neighbors of $i$ and $j$!",
          "Space is always $\\Theta(V^2)$—infeasible once $V > 10^4$."
        ],
        relatedConceptIds: ["dsa-graph-adj-list", "dsa-graph-floyd-warshall", "dsa-graph-complete"],
        quickRevision: [
          {
            id: "qr-graph-mat-1",
            type: "Technical",
            question: "In an unweighted simple graph with 0/1 adjacency matrix $M$, what does the diagonal entry $(M^2)[u][u]$ represent?",
            answer: "The **degree** of vertex $u$ ($\deg(u)$), because each neighbor $w$ creates one 2-step walk $u \\to w \\to u$.",
            explanation: "$(M^k)[u][v]$ always counts walks of exact length $k$ from $u$ to $v$."
          },
          {
            id: "qr-graph-mat-2",
            type: "Technical",
            question: "Why can't a basic $V \\times V$ adjacency matrix directly represent a multigraph with two distinct weighted roads between $A$ and $B$?",
            answer: "Each cell `M[A][B]` holds only a single scalar slot, overwriting one of the parallel edges.",
            explanation: "Multigraphs require adjacency lists or keeping only the min/max weight."
          }
        ]
      },
      {
        id: "dsa-graph-adj-list",
        title: "Adjacency List",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Graph Representations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Adjacency List** represents a graph using an array of $V$ dynamic lists (or linked lists / CSR arrays), where entry `adj[u]` stores strictly the actual neighbors adjacent to vertex $u$—consuming optimal **$O(V + E)$** memory.",
        whyItExists:
          "Most real-world graphs are sparse ($E \\ll V^2$). An Adjacency List avoids storing billions of `0`/`INF` cells and lets BFS, DFS, Dijkstra, and Topological Sort visit each edge in optimal $O(V + E)$ total work.",
        howItWorks:
          "- **Storage**: `vector<vector<int>> adj(V)` in C++ or `List<List<Integer>>` in Java.\n- **Neighbor Iteration**: Iterating `adj[u]` touches ONLY the `deg(u)` existing edges of `u`.\n- **Weighted Variant**: `adj[u]` stores `(v, weight)` pairs.\n- **CSR (Compressed Sparse Row)**: Performance-critical C++ graphs flatten all lists into two contiguous arrays (`head[]` + `edges[]`) for peak CPU cache speed.",
        keyDetails: [
          "**$O(V + E)$ Traversal**: By the Handshaking Lemma, looping over all `adj[u]` across $u \\in [0..V-1]$ touches $2E$ entries (undirected) or $E$ entries (directed).",
          "**Edge Check Cost**: Checking whether `(u, v)` exists takes $O(\\deg(u))$ linear scan (or $O(\\log \\deg(u))$ if sorted, $O(1)$ avg if `unordered_set`)."
        ],
        workedExample: {
          title: "Adjacency List for {A-B, A-C, B-C, C-D}",
          scenario: "Store 4-vertex graph {0:A, 1:B, 2:C, 3:D} as neighbor lists.",
          expectedOutcome: "adj[0]: [1, 2]; adj[1]: [0, 2]; adj[2]: [0, 1, 3]; adj[3]: [2]. Total list nodes = 8 = 2|E|."
        },
        visual: {
          title: "Adjacency List Buckets (Optimal O(V + E) Sparse Storage)",
          caption: "Each vertex bucket stores only actual incident neighbors, avoiding V×V empty zeros.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              { id: "0", title: "adj[0] (A)", items: ["-> B (1)", "-> C (2)"], tone: "accent" },
              { id: "1", title: "adj[1] (B)", items: ["-> A (0)", "-> C (2)"], tone: "accent" },
              { id: "2", title: "adj[2] (C)", items: ["-> A (0)", "-> B (1)", "-> D (3)"], tone: "success" },
              { id: "3", title: "adj[3] (D)", items: ["-> C (2)"], tone: "warn" }
            ]
          },
          components: [
            { label: "Vertex Array (0..3)", desc: "4 bucket headers provide O(1) access to any vertex's list." },
            { label: "Neighbor Lists", desc: "Total stored items = 2 + 2 + 3 + 1 = 8 = 2|E|." }
          ],
          walkthroughSteps: [
            "Allocate `V = 4` empty neighbor vectors.",
            "For each undirected edge `(u, v)`, push `v` into `adj[u]` and `u` into `adj[v]`.",
            "Traverse `C`'s neighbors via `adj[2]` in exact `deg(C) = 3` steps instead of scanning all `V = 4` slots."
          ]
        },
        examples: [
          {
            title: "Adjacency List Traversal in C++",
            description: "Iterates strictly over existing neighbors of each vertex.",
            language: "cpp",
            code: `std::vector<std::vector<int>> adj(4);
adj[0] = {1, 2};
adj[1] = {0, 2};
adj[2] = {0, 1, 3};
adj[3] = {2};

for (int nb : adj[2]) {
    std::cout << nb << " "; // prints 0 1 3 in O(deg(2))
}`,
            output: `0 1 3`
          }
        ],
        complexity: {
          timeAverage: "O(1) add edge; O(deg(u)) check edge; O(V + E) full scan",
          space: "O(V + E)"
        },
        prosCons: {
          advantages: ["Optimal O(V + E) memory", "Supports parallel edges & sparse V=10^6 graphs", "Drives O(V+E) BFS/DFS"],
          disadvantages: ["O(deg(u)) edge existence check", "Edge deletion requires searching the neighbor vector"],
          useCases: ["Web & social graphs", "BFS / DFS / Dijkstra / Prim", "Competitive programming default"]
        },
        examPoints: [
          "Total memory of an Adjacency List is $O(V + E)$: $V$ array heads plus $E$ (directed) or $2E$ (undirected) list entries.",
          "Deleting an arbitrary edge `(u, v)` from an Adjacency List takes $O(\\deg(u) + \\deg(v))$ unless lazy deletion or hash sets are used."
        ],
        relatedConceptIds: ["dsa-graph-adj-matrix", "dsa-graph-edge-list", "dsa-graph-bfs"],
        quickRevision: [
          {
            id: "qr-graph-list-1",
            type: "Technical",
            question: "In an undirected graph with $V = 100$ vertices and $E = 250$ edges stored as an Adjacency List, how many total neighbor entries exist across all 100 lists?",
            answer: "$500$ entries ($2|E|$).",
            explanation: "Each undirected edge `(u, v)` appears once in `adj[u]` and once in `adj[v]`."
          },
          {
            id: "qr-graph-list-2",
            type: "Comparison",
            question: "Which operation is SLOWER on an Adjacency List than on an Adjacency Matrix?",
            answer: "Testing whether a specific edge `(u, v)` exists—$O(\\deg(u))$ on a list vs $O(1)$ on a matrix.",
            explanation: "Lists must scan `adj[u]` linearly unless sorted or hashed."
          }
        ]
      },
      {
        id: "dsa-graph-edge-list",
        title: "Edge List Representation",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Graph Representations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Edge List** stores a graph simply as a flat linear array (vector) of edge tuples `(u, v)` or `(u, v, weight)` of length $|E|$, without grouping edges by incident vertex.",
        whyItExists:
          "Algorithms that iterate over or sort **every edge globally**—most notably Kruskal's MST (`sort(edges)`), Bellman-Ford (`V - 1` passes over all edges), and DSU component merging—work directly on a flat Edge List without building vertex buckets.",
        howItWorks:
          "- **Tuple Struct**: `struct Edge { int u, v, w; };` stored in a contiguous `vector<Edge>`.\n- **Sorting**: `std::sort` orders edges by weight `w` in $O(E \\log E)$ with stellar sequential cache locality.\n- **Limitation**: Finding all neighbors of a specific vertex `u` requires scanning all $E$ edges ($O(E)$), making Edge Lists unsuitable for BFS/DFS directly.",
        keyDetails: [
          "**Smallest Footprint**: Uses exact $O(E)$ memory—no $V$-sized header array or duplicate undirected entries.",
          "**Input Format Native**: Graph problems in programming contests and CSV/network dumps arrive natively as Edge Lists."
        ],
        workedExample: {
          title: "Sorted Weighted Edge List for Kruskal's MST",
          scenario: "Edges: (A,B,4), (B,C,1), (A,C,3), (C,D,2).",
          expectedOutcome: "Flat Edge List sorted by weight: [(B,C,1), (C,D,2), (A,C,3), (A,B,4)]. Space = 4 edge structs."
        },
        visual: {
          title: "Flat Sorted Edge List Tuple Array (Size = |E| = 4)",
          caption: "Contiguous tuples (u, v, w) avoid vertex-bucket indirection and sort cleanly for Kruskal.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "(B, C, 1)", highlight: "success" },
              { index: "1", value: "(C, D, 2)", highlight: "success" },
              { index: "2", value: "(A, C, 3)", highlight: "accent" },
              { index: "3", value: "(A, B, 4)", highlight: "warn" }
            ],
            pointers: [
              { label: "min weight", cellIndex: 0, color: "success" },
              { label: "max weight", cellIndex: 3, color: "warn" }
            ]
          },
          components: [
            { label: "Edge Tuple (u, v, w)", desc: "12 bytes per struct in C++; zero pointer chasing." },
            { label: "Sorted Sequence", desc: "Ready for O(E α(V)) Kruskal DSU pass." }
          ],
          walkthroughSteps: [
            "Read raw edges `[(A,B,4), (B,C,1), (A,C,3), (C,D,2)]` directly into a flat array.",
            "Sort by weight `w` in $O(E \\log E)$: `(B,C,1)` moves to index `0`, `(C,D,2)` to index `1`.",
            "Consume sequentially in Kruskal or relax in Bellman-Ford without vertex adjacency vectors."
          ]
        },
        examples: [
          {
            title: "Sorting an Edge List by Weight in C++",
            description: "Standard Kruskal preprocessing step.",
            language: "cpp",
            code: `struct Edge { int u, v, w; };
std::vector<Edge> edges = {{0,1,4}, {1,2,1}, {0,2,3}, {2,3,2}};
std::sort(edges.begin(), edges.end(), [](const Edge& a, const Edge& b) {
    return a.w < b.w;
}); // [(1,2,1), (2,3,2), (0,2,3), (0,1,4)]`,
            output: `Sorted: (1,2,1), (2,3,2), (0,2,3), (0,1,4)`
          }
        ],
        complexity: {
          timeAverage: "O(1) append; O(E log E) sort; O(E) neighbor scan",
          space: "O(E) exact"
        },
        prosCons: {
          advantages: ["Minimal O(E) RAM", "Best cache locality for global edge sorting/relaxation"],
          disadvantages: ["O(E) to find neighbors of a single vertex (bad for BFS/DFS/Dijkstra)"],
          useCases: ["Kruskal's MST", "Bellman-Ford shortest paths", "DSU cycle checks"]
        },
        examPoints: [
          "Edge List is $O(E)$ space (even omitting isolated vertices!), whereas Adjacency List is $O(V + E)$.",
          "Bellman-Ford and Kruskal both operate directly on an Edge List."
        ],
        relatedConceptIds: ["dsa-graph-adj-list", "dsa-graph-kruskal", "dsa-graph-bellman-ford"],
        quickRevision: [
          {
            id: "qr-graph-edge-1",
            type: "Comparison",
            question: "Why don't we run BFS or Dijkstra directly on an Edge List?",
            answer: "Each vertex expansion in BFS/Dijkstra needs immediate access to `neighbors(u)`, which takes $O(E)$ per vertex on an Edge List—slowing BFS to $O(V \\cdot E)$ instead of $O(V + E)$.",
            explanation: "Adjacency Lists pre-group edges by source vertex `u`."
          },
          {
            id: "qr-graph-edge-2",
            type: "Technical",
            question: "Which two classic algorithms run cleanly directly over an Edge List?",
            answer: "**Kruskal's MST** (sorts Edge List once) and **Bellman-Ford** (loops `V - 1` times over Edge List).",
            explanation: "Neither algorithm needs `neighbors(u)` lookups."
          }
        ]
      },
      {
        id: "dsa-graph-bfs",
        title: "Breadth-First Search (BFS)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Graph Traversals",
        syllabusTags: ["Programming Concepts (30%)"],
        interactiveType: "bfs-dfs",
        definition:
          "**Breadth-First Search (BFS)** explores a graph outward in concentric wave-fronts of increasing hop distance from a source vertex using a **FIFO Queue** and a `visited` array—visiting every vertex at distance $d$ before any vertex at distance $d + 1$.",
        whyItExists:
          "DFS dives arbitrarily deep and can miss a 1-hop neighbor behind a 1,000-node detour. BFS guarantees **shortest paths (minimum hops)** in unweighted graphs, level-by-level propagation, and shortest cycle detection.",
        howItWorks:
          "- **Seed Source**: Mark `visited[A] = true` and enqueue `A`.\n- **Wave Expansion**: While queue is non-empty, dequeue front vertex `u` and record it in visited output. For each neighbor `v` of `u`: if `!visited[v]`, mark `visited[v] = true` immediately (prevents duplicate queuing!) and enqueue `v`.\n- **Time**: Every vertex enters the queue at most once ($V$) and every edge is scanned once/twice ($E$), giving **$O(V + E)$**.",
        keyDetails: [
          "**Mark Visited on Enqueue, NOT on Dequeue**: If you mark on dequeue, two parents at distance $d$ will both enqueue the same child at distance $d + 1$.",
          "**BFS Tree**: The parent edges that first discover each vertex form a **Shortest-Path Spanning Tree** rooted at the start node."
        ],
        workedExample: {
          title: "Tracing BFS from Node A on {A, B, C, D, E, F}",
          scenario: "Undirected graph on {A, B, C, D, E, F} with adjacency lists: A:[B,C], B:[A,D,E], C:[A,F], D:[B], E:[B,F], F:[C,E]. Start BFS at A.",
          expectedOutcome: "Queue trace: [A] -> pop A, enqueue B,C [B,C] -> pop B, enqueue D,E [C,D,E] -> pop C, enqueue F [D,E,F] -> pop D, E, F. Visited order: A, B, C, D, E, F."
        },
        visual: {
          title: "BFS Graph on {A, B, C, D, E, F} Starting at A",
          caption: "Layer 0: {A}; Layer 1: {B, C}; Layer 2: {D, E, F} — Visited order: A, B, C, D, E, F.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 220,
            nodes: [
              { id: "A", x: 75, y: 110, label: "A", sub: "d=0 (#1)", highlight: "accent" },
              { id: "B", x: 215, y: 50, label: "B", sub: "d=1 (#2)", highlight: "warn" },
              { id: "C", x: 215, y: 170, label: "C", sub: "d=1 (#3)", highlight: "warn" },
              { id: "D", x: 375, y: 40, label: "D", sub: "d=2 (#4)", highlight: "success" },
              { id: "E", x: 375, y: 120, label: "E", sub: "d=2 (#5)", highlight: "success" },
              { id: "F", x: 455, y: 180, label: "F", sub: "d=2 (#6)", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "B", highlight: true },
              { from: "A", to: "C", highlight: true },
              { from: "B", to: "D", highlight: true },
              { from: "B", to: "E", highlight: true },
              { from: "C", to: "F", highlight: true },
              { from: "E", to: "F", dashed: true }
            ]
          },
          components: [
            { label: "Layer 0 (#1: A)", desc: "Start vertex pushed into FIFO queue first." },
            { label: "Layer 1 (#2 B, #3 C)", desc: "Discovered directly from A; both popped before Layer 2." },
            { label: "Layer 2 (#4 D, #5 E, #6 F)", desc: "F is already marked visited when C discovers it, so E->F skips F." }
          ],
          walkthroughSteps: [
            "Init `Queue: [A]`, `vis={A}`. Pop `A` -> visit `A`; enqueue `B, C` -> `Queue: [B, C]`.",
            "Pop `B` -> visit `B`; enqueue `D, E` -> `Queue: [C, D, E]`. Pop `C` -> visit `C`; enqueue `F` -> `Queue: [D, E, F]`.",
            "Pop `D`, `E` (skips already-visited `F`), and `F` -> final visited order `A, B, C, D, E, F`."
          ]
        },
        extraVisuals: [
          {
            title: "FIFO Queue & Visited Order Trace (A → B → C → D → E → F)",
            caption: "Step-by-step Queue snapshots and visited output as BFS expands layers 0, 1, and 2.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "Step 1: Start & Pop A",
                  statusNote: "Enqueue neighbors B, C",
                  cells: [
                    { label: "Visited: A", highlight: "success" },
                    { label: "Queue: [B, C]", highlight: "accent" }
                  ]
                },
                {
                  stepTitle: "Step 2: Pop B",
                  statusNote: "Enqueue unvisited D, E",
                  cells: [
                    { label: "Visited: A, B", highlight: "success" },
                    { label: "Queue: [C, D, E]", highlight: "warn" }
                  ]
                },
                {
                  stepTitle: "Step 3: Pop C",
                  statusNote: "Enqueue unvisited F",
                  cells: [
                    { label: "Visited: A, B, C", highlight: "success" },
                    { label: "Queue: [D, E, F]", highlight: "warn" }
                  ]
                },
                {
                  stepTitle: "Step 4: Drain D, E, F",
                  statusNote: "E skips visited F; Queue empty",
                  cells: [
                    { label: "Visited: A, B, C, D, E, F", highlight: "success" },
                    { label: "Queue: []", highlight: "dim" }
                  ]
                }
              ]
            },
            components: [
              { label: "Queue State", desc: "FIFO order guarantees all d=1 nodes finish before any d=2 node." },
              { label: "Visited Order", desc: "Exact level-order sequence: A, B, C, D, E, F." }
            ],
            walkthroughSteps: [
              "Start with `Queue = [A]`, pop `A`, push `[B, C]`.",
              "Pop `B` (push `D, E`), then pop `C` (push `F`)—`Queue` reaches `[D, E, F]`.",
              "Pop `D`, `E`, and `F` cleanly yielding `A, B, C, D, E, F`."
            ]
          }
        ],
        examples: [
          {
            title: "Breadth-First Search (BFS) on {A..F} in C++",
            description: "Adjacency list BFS tracking visited order and queue.",
            language: "cpp",
            code: `std::vector<char> bfs(int start, const std::vector<std::vector<int>>& adj) {
    int V = adj.size();
    std::vector<bool> vis(V, false);
    std::queue<int> q;
    std::vector<char> order;

    vis[start] = true;
    q.push(start);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back('A' + u);
        for (int v : adj[u]) {
            if (!vis[v]) {
                vis[v] = true;
                q.push(v);
            }
        }
    }
    return order; // {'A','B','C','D','E','F'}
}`,
            output: `Visited order: A B C D E F`
          }
        ],
        complexity: {
          timeWorst: "O(V + E) with Adjacency List (O(V^2) with Matrix)",
          space: "O(V) for queue + visited array"
        },
        prosCons: {
          advantages: ["Guarantees shortest path in unweighted graphs", "Avoids recursion stack overflow"],
          disadvantages: ["Consumes O(V) queue memory on wide graphs", "Ignores variable edge weights"],
          useCases: ["Unweighted shortest path", "Multi-source grid flood fill", "Bipartite 2-coloring", "Kahn's Topo Sort"]
        },
        examPoints: [
          "In a BFS tree of an undirected graph, any non-tree edge connects vertices whose depths differ by **at most 1** (same level or adjacent levels).",
          "Multi-source BFS initializes the queue with ALL starting nodes at distance `0` simultaneously (e.g., Rotting Oranges, nearest 0 in matrix)."
        ],
        relatedConceptIds: ["dsa-graph-dfs", "dsa-graph-unweighted", "dsa-tree-level-order"],
        quickRevision: [
          {
            id: "qr-graph-bfs-1",
            type: "Output-Based",
            question: "For the graph `A:[B,C], B:[A,D,E], C:[A,F], D:[B], E:[B,F], F:[C,E]` starting at `A`, what is the queue state right after `B` is dequeued?",
            answer: "`[C, D, E]` (front is `C`, rear is `E`).",
            explanation: "`A` popped leaving `[B, C]`; popping `B` pushes `D` and `E` behind `C`."
          },
          {
            id: "qr-graph-bfs-2",
            type: "Conceptual",
            question: "Why can an undirected non-tree edge in a BFS tree NEVER jump across two or more levels (e.g., depth 1 directly to depth 3)?",
            answer: "If an edge `(u, v)` existed with `u` at depth 1, BFS would have discovered `v` from `u` at depth `1 + 1 = 2` (or earlier) before reaching depth 3!",
            explanation: "Wave-front expansion bounds non-tree cross edges to `|d(u) - d(v)| <= 1`."
          }
        ]
      },
      {
        id: "dsa-graph-dfs",
        title: "Depth-First Search (DFS)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Graph Traversals",
        syllabusTags: ["Programming Concepts (30%)"],
        interactiveType: "bfs-dfs",
        definition:
          "**Depth-First Search (DFS)** explores as far downward along each unvisited branch as possible before backtracking—using either the **call stack (recursion)** or an explicit **LIFO Stack**—achieving $O(V + E)$ traversal and uncovering structural timestamps (`tin`/`tout`).",
        whyItExists:
          "Many graph properties depend on **ancestry and backtracking** rather than distance layers: cycle detection, topological sort, Strongly Connected Components (Tarjan/Kosaraju), bridges, and articulation points all rely on DFS.",
        howItWorks:
          "- **Recursive Visit**: Mark `visited[u] = true`, record entry time `tin[u]`, iterate neighbors `v`: if `!visited[v]`, recurse `dfs(v)`, then record finish time `tout[u]`.\n- **Edge Classification (Directed)**:\n  - **Tree Edge**: `v` unvisited.\n  - **Back Edge**: `v` is currently on active call stack (`vis[v] == 1`) -> **proves a cycle**!\n  - **Forward / Cross Edge**: `v` already finished (`vis[v] == 2`).",
        keyDetails: [
          "**Finish Time Property**: In a DAG, sorting vertices by decreasing `tout[u]` (post-order reverse) yields a valid **Topological Sort**!",
          "**Recursive Stack Risk**: For $V = 10^5$ chains, recursive DFS can overflow C++/Java default stacks—switch to an explicit `stack` if depth isn't bounded."
        ],
        workedExample: {
          title: "DFS Preorder Trace from A on {A, B, C, D, E, F}",
          scenario: "Same graph: A:[B,C], B:[A,D,E], C:[A,F], D:[B], E:[B,F], F:[C,E]. Start DFS at A.",
          expectedOutcome: "A -> B -> D (backtrack to B) -> E -> F -> C (backtracks to A). Visited order: A, B, D, E, F, C (note C comes LAST, unlike BFS!)."
        },
        visual: {
          title: "DFS Traversal from A: Deep Branching A → B → D, then E → F → C",
          caption: "DFS plunges down A -> B -> D, backtracks to E, continues E -> F -> C, visiting C last.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 220,
            nodes: [
              { id: "A", x: 75, y: 110, label: "A", sub: "#1", highlight: "accent" },
              { id: "B", x: 215, y: 50, label: "B", sub: "#2", highlight: "accent" },
              { id: "D", x: 375, y: 40, label: "D", sub: "#3", highlight: "success" },
              { id: "E", x: 375, y: 120, label: "E", sub: "#4", highlight: "warn" },
              { id: "F", x: 455, y: 180, label: "F", sub: "#5", highlight: "warn" },
              { id: "C", x: 215, y: 170, label: "C", sub: "#6", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "B", highlight: true },
              { from: "B", to: "D", highlight: true },
              { from: "B", to: "E", highlight: true },
              { from: "E", to: "F", highlight: true },
              { from: "C", to: "F", highlight: true },
              { from: "A", to: "C", dashed: true }
            ]
          },
          components: [
            { label: "DFS Spine A->B->D", desc: "Plunges immediately into B and D before seeing C." },
            { label: "Backtrack E->F->C", desc: "Reaches C via F; dashed edge A-C becomes a back-edge." }
          ],
          walkthroughSteps: [
            "Enter `A` (#1) -> `B` (#2) -> `D` (#3); `D` has no unvisited neighbors, backtrack to `B`.",
            "From `B`, enter `E` (#4) -> `F` (#5) -> `C` (#6).",
            "From `C`, `A` and `F` are already visited -> backtrack all the way up: order `A, B, D, E, F, C`."
          ]
        },
        examples: [
          {
            title: "Recursive DFS with Entry/Exit Timestamps in Java",
            description: "Computes traversal order and Euler tin/tout timestamps in O(V + E).",
            language: "java",
            code: `int timer = 0;
void dfs(int u, List<List<Integer>> adj, boolean[] vis, int[] tin, int[] tout, List<Character> order) {
    vis[u] = true;
    tin[u] = ++timer;
    order.add((char) ('A' + u));
    for (int v : adj.get(u)) {
        if (!vis[v]) dfs(v, adj, vis, tin, tout, order);
    }
    tout[u] = ++timer;
}`,
            output: `Visited order: [A, B, D, E, F, C]`
          }
        ],
        complexity: {
          timeWorst: "O(V + E) with Adjacency List (O(V^2) with Matrix)",
          space: "O(V) visited + recursion/explicit stack"
        },
        prosCons: {
          advantages: ["Exposes ancestry, cycles, topo-order, SCCs, and bridges via tin/tout/low-link"],
          disadvantages: ["Does NOT guarantee shortest hop paths", "Deep graphs risk call-stack overflow if recursive"],
          useCases: ["Cycle detection", "Topological Sort", "Tarjan SCC & Bridges", "Maze backtracking"]
        },
        examPoints: [
          "In undirected DFS, every non-tree edge is ALWAYS a **Back edge** (connecting a descendant to an ancestor)—Forward and Cross edges cannot exist!",
          "Parenthesis Theorem: For any two vertices $u, v$, their `[tin, tout]` intervals are either completely **disjoint** or one is strictly **nested** inside the other."
        ],
        relatedConceptIds: ["dsa-graph-bfs", "dsa-graph-cycle-detection", "dsa-graph-topo-sort"],
        quickRevision: [
          {
            id: "qr-graph-dfs-1",
            type: "Comparison",
            question: "Contrast DFS vs BFS on `A:[B,C], B:[A,D,E], C:[A,F], D:[B], E:[B,F], F:[C,E]` starting at `A`.",
            answer: "BFS visits `A, B, C, D, E, F` (distance layers), whereas DFS visits `A, B, D, E, F, C` (deep plunge first).",
            explanation: "BFS discovers `C` at step 3; DFS discovers `C` last via `B -> E -> F -> C`."
          },
          {
            id: "qr-graph-dfs-2",
            type: "Technical",
            question: "By the DFS Parenthesis Theorem, what does `tin[u] < tin[v] < tout[v] < tout[u]` guarantee?",
            answer: "Vertex `u` is a strict **ancestor** of `v` in the DFS spanning forest.",
            explanation: "`v` was both discovered and finished completely while `u` remained active on the stack."
          }
        ]
      },
      {
        id: "dsa-graph-cycle-detection",
        title: "Cycle Detection (Undirected vs Directed Graphs)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Core Graph Algorithms",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Cycle Detection** determines whether a graph contains any closed loop—requiring a simple `parent` guard (`v != parent`) in **undirected** graphs, yet a **3-color / recursion-stack state** (`UNVISITED, VISITING, VISITED`) in **directed** graphs.",
        whyItExists:
          "Topological sorting, deadlock detection in OS resource graphs, circular package validation, and Kruskal's MST edge filtering all fail or halt based on cycle detection.",
        howItWorks:
          "- **Undirected (DFS or DSU)**: In DFS, seeing `visited[v] && v != parent` proves a cycle in $O(V + E)$. Alternatively, DSU finds a cycle whenever `find(u) == find(v)` before unioning!\n- **Directed (3-Color DFS)**: State `0` = unvisited, `1` = on current recursion stack (`GRAY`), `2` = completely finished (`BLACK`). Only an edge to a **`1` (`GRAY`)** node is a Back Edge proving a cycle! (Or use Kahn's BFS: cycle exists iff `processed < V`.)",
        keyDetails: [
          "**Why 2-State `visited` Fails on Digraphs**: In `0 -> 1`, `0 -> 2`, `1 -> 2` (a DAG!), DFS visits `2` from `1` and finishes `2`. Later `0 -> 2` sees `visited[2] == true`, yet `2` is NOT on the active stack—so there is NO cycle!",
          "**Always Loop All Components**: Run detection across every unvisited node `0..V-1`."
        ],
        workedExample: {
          title: "3-Color Directed DFS on Cycle vs Diamond DAG",
          scenario: "Graph 1 (DAG): 0->1, 0->2, 1->2. Graph 2 (Cyclic): 0->1, 1->2, 2->0.",
          expectedOutcome: "Graph 1: 0(1)->1(1)->2(1)->2(2)->1(2), then 0 checks 2 -> state[2]==2 (BLACK, safe) -> Acyclic! Graph 2: 0(1)->1(1)->2(1)->0 -> state[0]==1 (GRAY, back-edge) -> Cycle!"
        },
        visual: {
          title: "3-Color DFS States: Why State 1 (GRAY) vs State 2 (BLACK) Matters",
          caption: "Back-edge 2 -> 0 hits GRAY node 0 (Cycle!), whereas cross/forward edge 0 -> 2 hits BLACK node 2 (Safe DAG).",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "0", x: 115, y: 110, label: "0", sub: "GRAY (1)", highlight: "warn" },
              { id: "1", x: 255, y: 45, label: "1", sub: "GRAY (1)", highlight: "warn" },
              { id: "2", x: 255, y: 175, label: "2", sub: "GRAY (1)", highlight: "warn" },
              { id: "3", x: 420, y: 110, label: "3", sub: "BLACK (2)", highlight: "success" }
            ],
            edges: [
              { from: "0", to: "1", highlight: true },
              { from: "1", to: "2", highlight: true },
              { from: "2", to: "0", weight: "BACK", highlight: true },
              { from: "0", to: "3", weight: "FWD", dashed: true },
              { from: "1", to: "3", dashed: true }
            ]
          },
          components: [
            { label: "Active Stack (0, 1, 2)", desc: "State 1 (GRAY): back-edge 2 -> 0 proves a cycle." },
            { label: "Finished Node 3", desc: "State 2 (BLACK): edge 0 -> 3 is NOT a cycle." }
          ],
          walkthroughSteps: [
            "Mark `0, 1` as `GRAY (1)`; visit `3` -> mark `3` as `BLACK (2)` and backtrack.",
            "From `1`, enter `2` (`GRAY`), then inspect `2 -> 0`: `state[0] == 1 (GRAY)` -> Cycle Detected!",
            "Notice that `0 -> 3` sees `state[3] == 2 (BLACK)`, which is cleanly ignored."
          ]
        },
        examples: [
          {
            title: "Directed 3-State Cycle Detection in C++",
            description: "0 = unvisited, 1 = visiting (on stack), 2 = done.",
            language: "cpp",
            code: `bool hasCycleDFS(int u, const std::vector<std::vector<int>>& adj, std::vector<int>& state) {
    state[u] = 1; // GRAY: on recursion path
    for (int v : adj[u]) {
        if (state[v] == 1) return true;
        if (state[v] == 0 && hasCycleDFS(v, adj, state)) return true;
    }
    state[u] = 2; // BLACK: completely explored
    return false;
}`,
            output: `Returns true on back-edge 2->0; returns false on diamond DAG`
          }
        ],
        complexity: {
          timeWorst: "O(V + E)",
          space: "O(V)"
        },
        prosCons: {
          advantages: ["O(V + E) linear detection", "Separates true back-edges from harmless DAG cross/forward edges"],
          disadvantages: ["Confusing undirected parent-check vs directed 3-color logic is a top bug source"],
          useCases: ["OS Resource Allocation Graph deadlock check", "Course schedule validity", "Package dependency validation"]
        },
        examPoints: [
          "Undirected cycle check needs only `visited[] + parent` (or DSU); Directed cycle check needs **3 states** (`unvisited, onStack, done`) or Kahn's algorithm.",
          "An undirected graph with $E \\ge V$ ALWAYS has a cycle; a directed graph with $E \\ge V$ does NOT necessarily have a cycle (e.g., a DAG can have up to $V(V-1)/2$ edges!)."
        ],
        relatedConceptIds: ["dsa-graph-cyclic", "dsa-graph-topo-sort", "dsa-graph-dsu"],
        quickRevision: [
          {
            id: "qr-graph-cycdet-1",
            type: "Comparison",
            question: "Why does `if (vis[v] && v != parent)` detect cycles correctly in Undirected graphs yet FAIL in Directed graphs?",
            answer: "In a directed DAG (`A->B, A->C, B->C`), `C` is visited via `A->B->C`, so when `A` later inspects `C` (`parent = -1 != C`), a 2-state undirected check falsely cries 'cycle' even though `C` cannot reach `A`!",
            explanation: "Directed graphs require checking whether `v` is currently on the *active recursion stack* (`state[v] == 1`)."
          },
          {
            id: "qr-graph-cycdet-2",
            type: "Technical",
            question: "What is the maximum number of edges a **Directed Acyclic Graph (DAG)** on $V$ vertices can have without creating a cycle?",
            answer: "$\\frac{V(V - 1)}{2}$ edges (orient every edge from lower index to higher index in topological order `i < j`).",
            explanation: "Whereas an *undirected* acyclic graph is capped at $V - 1$ edges, a DAG can be dense up to $V(V-1)/2$!"
          }
        ]
      },
      {
        id: "dsa-graph-topo-sort",
        title: "Topological Sort (Kahn's BFS & DFS Post-Order)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Core Graph Algorithms",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Topological Sort** is a linear ordering of all vertices in a **DAG** such that for every directed edge $u \\to v$, vertex $u$ appears strictly **before** $v$ in the ordering.",
        whyItExists:
          "Course prerequisites, compiler module builds, task pipelines, and DAG Dynamic Programming require executing every dependency `u` before its dependent `v`.",
        howItWorks:
          "- **Method 1 — Kahn's Algorithm (BFS / In-Degree)**: Compute `inDeg[0..V-1]`. Push all vertices with `inDeg == 0` into a queue. Repeatedly pop `u`, append to `topo`, decrement `inDeg[v]` for each neighbor `v`, and push `v` whenever `inDeg[v] == 0`. If `topo.size() < V`, a cycle exists!\n- **Method 2 — DFS Post-Order**: Run DFS; push `u` onto a stack **after** all outgoing neighbors finish (`tout`), then reverse the stack.",
        keyDetails: [
          "**Not Unique**: A DAG can have multiple valid topological orders (e.g., use a Min-Heap instead of Queue in Kahn's to get the **lexicographically smallest** order in $O((V + E)\\log V)$!).",
          "**Built-in Cycle Guard**: Kahn's naturally stops early (`count < V`) on cyclic graphs without separate cycle detection."
        ],
        workedExample: {
          title: "Kahn's Topological Sort on 5-Task DAG",
          scenario: "Edges: 0->2, 1->2, 2->3, 2->4, 3->4 (V = 5).",
          expectedOutcome: "Initial inDeg: [0, 0, 2, 1, 2]. Queue=[0, 1] -> pop 0 (inDeg[2]=1), pop 1 (inDeg[2]=0, push 2) -> pop 2 (inDeg[3]=0, inDeg[4]=1, push 3) -> pop 3 (inDeg[4]=0, push 4) -> pop 4. Order: [0, 1, 2, 3, 4]."
        },
        visual: {
          title: "Kahn's Topological Sort: In-Degree Peeling [0, 1, 2, 3, 4]",
          caption: "Vertices enter the queue only after every prerequisite has been peeled away (inDeg drops to 0).",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "0", x: 80, y: 55, label: "0", sub: "in=0 (#1)", highlight: "success" },
              { id: "1", x: 80, y: 160, label: "1", sub: "in=0 (#2)", highlight: "success" },
              { id: "2", x: 225, y: 108, label: "2", sub: "in=2->0 (#3)", highlight: "accent" },
              { id: "3", x: 350, y: 55, label: "3", sub: "in=1->0 (#4)", highlight: "warn" },
              { id: "4", x: 455, y: 145, label: "4", sub: "in=2->0 (#5)", highlight: "warn" }
            ],
            edges: [
              { from: "0", to: "2", highlight: true },
              { from: "1", to: "2", highlight: true },
              { from: "2", to: "3", highlight: true },
              { from: "2", to: "4" },
              { from: "3", to: "4", highlight: true }
            ]
          },
          components: [
            { label: "Sources 0, 1 (in=0)", desc: "Both start in the queue immediately." },
            { label: "Gate 2 (in=2)", desc: "Waits until BOTH 0 and 1 pop before entering queue." },
            { label: "Sink 4 (in=2)", desc: "Finishes last after both 2 and 3 decrement its in-degree." }
          ],
          walkthroughSteps: [
            "Enqueue `0` and `1` (`inDeg == 0`). Pop `0` (`inDeg[2]: 2->1`), then pop `1` (`inDeg[2]: 1->0`, enqueue `2`).",
            "Pop `2`: `inDeg[3]: 1->0` (enqueue `3`), `inDeg[4]: 2->1`.",
            "Pop `3`: `inDeg[4]: 1->0` (enqueue `4`), then pop `4` -> valid order `[0, 1, 2, 3, 4]`."
          ]
        },
        examples: [
          {
            title: "Kahn's Topological Sort (BFS) in Java",
            description: "Returns empty list if a cycle prevents ordering all V vertices.",
            language: "java",
            code: `List<Integer> topoSort(int V, List<List<Integer>> adj) {
    int[] inDeg = new int[V];
    for (int u = 0; u < V; u++)
        for (int v : adj.get(u)) inDeg[v]++;

    Queue<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < V; i++) if (inDeg[i] == 0) q.offer(i);

    List<Integer> order = new ArrayList<>();
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u);
        for (int v : adj.get(u)) {
            if (--inDeg[v] == 0) q.offer(v);
        }
    }
    return order.size() == V ? order : Collections.emptyList();
}`,
            output: `[0, 1, 2, 3, 4]`
          }
        ],
        complexity: {
          timeWorst: "O(V + E) for both Kahn's BFS and DFS post-order",
          space: "O(V)"
        },
        prosCons: {
          advantages: ["O(V + E) linear scheduling", "Kahn's detects cycles naturally when output size < V"],
          disadvantages: ["Only valid on DAGs (undefined if cycles exist)"],
          useCases: ["Course Schedule I & II", "Build systems (Makefile / Gradle)", "DAG Shortest/Longest Path"]
        },
        examPoints: [
          "A topological sort is **unique** if and only if the DAG contains a **Hamiltonian path** (every adjacent pair in the order has a directed edge `u_i -> u_{i+1}`, i.e., Kahn's queue size never exceeds `1`).",
          "Reversing DFS post-order (`tout` descending) ALWAYS gives a valid topological sort on a DAG."
        ],
        relatedConceptIds: ["dsa-graph-acyclic", "dsa-graph-cycle-detection", "dsa-graph-shortest-path"],
        quickRevision: [
          {
            id: "qr-graph-topo-1",
            type: "Technical",
            question: "When does a DAG have a **strictly unique** topological ordering?",
            answer: "When there is a directed Hamiltonian path passing through all $V$ vertices (equivalently, Kahn's queue has size `1` at every step).",
            explanation: "Whenever two nodes sit in Kahn's queue simultaneously, either order is valid."
          },
          {
            id: "qr-graph-topo-2",
            type: "Output-Based",
            question: "In Kahn's algorithm on a graph with $V = 6$ vertices, the queue empties after outputting only 4 vertices. What does that prove?",
            answer: "The remaining 2 (or more) unvisited nodes participate in or depend on at least one **directed cycle**.",
            explanation: "Nodes inside a cycle never drop to `inDeg == 0`."
          }
        ]
      },
      {
        id: "dsa-graph-shortest-path",
        title: "Shortest Path Problem Taxonomy & Edge Relaxation",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Shortest Paths",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "The **Shortest Path Problem** seeks paths of minimum total edge weight between vertices, powered universally by **Edge Relaxation**: `if (dist[u] + w(u,v) < dist[v]) dist[v] = dist[u] + w(u,v)`, with algorithm selection dictated by **edge weights** and **single-source vs all-pairs** scope.",
        whyItExists:
          "No single shortest-path algorithm wins everywhere: Dijkstra is fast yet breaks on negative edges; Bellman-Ford handles negative weights yet is slower; Floyd-Warshall solves all-pairs in 4 lines yet needs $O(V^3)$ time.",
        howItWorks:
          "- **Unweighted**: **BFS** ($O(V + E)$).\n- **DAG (any weights)**: **Topo Sort + 1 pass** ($O(V + E)$).\n- **Non-Negative Weights (SSSP)**: **Dijkstra** ($O((V + E)\\log V)$).\n- **Negative Weights / Cycle Detection (SSSP)**: **Bellman-Ford** ($O(VE)$).\n- **All-Pairs (APSP)**: **Floyd-Warshall** ($O(V^3)$).",
        keyDetails: [
          "**Overflow Guard on Relaxation**: Always check `dist[u] != INF` BEFORE computing `dist[u] + w`, or `INF + negativeWeight` looks smaller than `INF` (or overflows signed `INT_MAX` into negative garbage!).",
          "**Subpath Optimality**: Every subpath of a shortest path is itself a shortest path (unless negative cycles exist)."
        ],
        workedExample: {
          title: "Choosing the Right Shortest-Path Solver",
          scenario: "Four scenarios: (1) Maze hops, (2) Road GPS (+weights), (3) Arbitrage currency (-weights), (4) 300-city distance matrix.",
          expectedOutcome: "(1) BFS O(V+E), (2) Dijkstra O(E log V), (3) Bellman-Ford O(VE), (4) Floyd-Warshall O(V^3)."
        },
        visual: {
          title: "Shortest-Path Algorithm Selection Decision Tree",
          caption: "Pick the fastest exact algorithm by graph topology, edge-weight sign, and source scope.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "unw", title: "Unweighted / DAG", items: ["Unweighted: BFS O(V+E)", "DAG: Topo + Relax O(V+E)"], tone: "success" },
              { id: "nonneg", title: "Weights >= 0 (SSSP)", items: ["Dijkstra + Min-Heap", "O((V + E) log V)"], tone: "accent" },
              { id: "neg", title: "Negative Weights", items: ["SSSP: Bellman-Ford O(VE)", "APSP: Floyd-Warshall O(V^3)"], tone: "warn" }
            ],
            links: [
              { from: "unw", to: "nonneg", label: "cycles + weights >= 0" },
              { from: "nonneg", to: "neg", label: "negative edges" }
            ]
          },
          components: [
            { label: "Linear Solvers", desc: "BFS and DAG-DP avoid heap/multi-pass overhead." },
            { label: "Dijkstra", desc: "Optimal greedy SSSP whenever weights >= 0." },
            { label: "Bellman / Floyd", desc: "Handle negative edges and detect negative cycles." }
          ],
          walkthroughSteps: [
            "Check if weights are uniform (use BFS) or graph is a DAG (use Topo-DP) for $O(V + E)$.",
            "If cyclic with all weights $\\ge 0$, run Dijkstra ($O((V+E)\\log V)$).",
            "If negative weights exist, run Bellman-Ford ($O(VE)$ SSSP) or Floyd-Warshall ($O(V^3)$ APSP)."
          ]
        },
        comparisonTable: {
          title: "Shortest Path Algorithms Comparison",
          headers: ["Algorithm", "Scope", "Negative Edges?", "Time Complexity"],
          rows: [
            ["BFS", "Single-Source", "No (unit weight = 1)", "O(V + E)"],
            ["DAG Topo Relax", "Single-Source", "Yes (no cycles)", "O(V + E)"],
            ["Dijkstra (Min-Heap)", "Single-Source", "No (must be >= 0)", "O((V + E) log V)"],
            ["Bellman-Ford", "Single-Source", "Yes + detects neg cycles", "O(V * E)"],
            ["Floyd-Warshall", "All-Pairs", "Yes + detects neg cycles", "O(V^3)"]
          ]
        },
        examples: [
          {
            title: "Safe Edge Relaxation Primitive in C++",
            description: "Guards against INF addition overflow before relaxing.",
            language: "cpp",
            code: `const long long INF = 1e18;
bool relax(int u, int v, long long w, std::vector<long long>& dist) {
    if (dist[u] != INF && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        return true;
    }
    return false;
}`,
            output: `Updates dist[v] only when u is reachable and path strictly improves`
          }
        ],
        complexity: {
          notes: "Ranges from O(V + E) (BFS/DAG) to O(V^3) (Floyd-Warshall)."
        },
        prosCons: {
          advantages: ["Clean unifying relaxation invariant across all shortest-path solvers"],
          disadvantages: ["Using Dijkstra with negative weights silently returns wrong answers"],
          useCases: ["Navigation routing", "Network OSPF/RIP", "Currency arbitrage detection"]
        },
        examPoints: [
          "Never use Dijkstra on a graph with negative edge weights—even if there are NO negative cycles!",
          "Always guard `dist[u] != INF` during relaxation so `INF + w` never overflows."
        ],
        relatedConceptIds: ["dsa-graph-dijkstra", "dsa-graph-bellman-ford", "dsa-graph-floyd-warshall"],
        quickRevision: [
          {
            id: "qr-graph-sp-1",
            type: "Comparison",
            question: "Which shortest-path algorithm achieves $O(V + E)$ even when negative edge weights exist, provided the graph is a DAG?",
            answer: "**Topological Sort + Single-Pass Relaxation**.",
            explanation: "A DAG has zero cycles, so relaxing vertices in topological order visits every edge once in $O(V + E)$."
          },
          {
            id: "qr-graph-sp-2",
            type: "Technical",
            question: "Why must `relax(u, v, w)` check `dist[u] != INF` when negative weights exist?",
            answer: "Otherwise an unreachable vertex `u` with `dist[u] = INF` and negative edge `w = -5` would yield `INF - 5 < INF`, falsely updating `dist[v]`!",
            explanation: "Unreachable vertices must never relax outgoing edges."
          }
        ]
      },
      {
        id: "dsa-graph-dijkstra",
        title: "Dijkstra's Shortest Path Algorithm",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Shortest Paths",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Dijkstra's Algorithm** computes Single-Source Shortest Paths in a graph with **non-negative edge weights** ($w \\ge 0$) by greedily popping the unfinalized vertex $u$ with the smallest tentative distance from a **Min-Heap** and relaxing all its outgoing edges.",
        whyItExists:
          "Because every edge weight is $\\ge 0$, extending any current path can never shrink its cost—so the globally closest unvisited vertex in the Min-Heap is guaranteed to already have its true final shortest distance!",
        howItWorks:
          "- **Init**: Set `dist[src] = 0`, all others `INF`; push `(0, src)` into Min-Heap.\n- **Lazy Deletion Loop**: Pop `(d, u)`. **Stale-Entry Check**: `if (d > dist[u]) continue;` (vital because standard heaps lack $O(\\log V)$ `decreaseKey`!).\n- **Relax**: For each `(v, w)` in `adj[u]`, if `dist[u] + w < dist[v]`, update `dist[v] = dist[u] + w` and push `(dist[v], v)`.",
        keyDetails: [
          "**Mandatory Stale Check (`if (d > dist[u]) continue;`)**: Omitting this makes Dijkstra re-relax outdated heap entries repeatedly, degrading runtime cleanly from $O(E \\log V)$ to $O(E^2)$ in dense graphs!",
          "**Why Negative Edges Break Dijkstra**: A popped vertex `u` is assumed finalized; a later negative edge could find a cheaper path into `u` after `u` already propagated its stale distance."
        ],
        workedExample: {
          title: "Dijkstra from Source A on 4-Vertex Weighted Graph",
          scenario: "Directed/undirected weights: A-B(4), A-C(1), C-B(2), B-D(1), C-D(5). Start at A.",
          expectedOutcome: "Pop (0,A): dist[B]=4, dist[C]=1. Pop (1,C): relax C->B (1+2=3 < 4 -> dist[B]=3), relax C->D (1+5=6 -> dist[D]=6). Pop (3,B): relax B->D (3+1=4 < 6 -> dist[D]=4). Pop stale (4,B) skip; pop (4,D). Final dist: A=0, B=3, C=1, D=4."
        },
        visual: {
          title: "Dijkstra Trace from A: Shortest Distances {A:0, C:1, B:3, D:4}",
          caption: "Green path A -> C -> B -> D (1 + 2 + 1 = 4) relaxes and beats direct edges A-B(4) and C-D(5).",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 220,
            nodes: [
              { id: "A", x: 85, y: 110, label: "A", sub: "d=0", highlight: "accent" },
              { id: "B", x: 260, y: 45, label: "B", sub: "d=4->3", highlight: "success" },
              { id: "C", x: 260, y: 175, label: "C", sub: "d=1", highlight: "success" },
              { id: "D", x: 435, y: 110, label: "D", sub: "d=6->4", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "B", weight: "4", dashed: true },
              { from: "A", to: "C", weight: "1", highlight: true },
              { from: "C", to: "B", weight: "2", highlight: true },
              { from: "B", to: "D", weight: "1", highlight: true },
              { from: "C", to: "D", weight: "5", dashed: true }
            ]
          },
          components: [
            { label: "A -> C (d=1)", desc: "C pops first from Min-Heap because 1 < 4." },
            { label: "C -> B (d=3)", desc: "Relaxes B from 4 down to 3 via A-C-B." },
            { label: "B -> D (d=4)", desc: "Relaxes D from 6 down to 4 via A-C-B-D." }
          ],
          walkthroughSteps: [
            "Pop `(0, A)`: set `dist[B]=4, dist[C]=1`; heap has `{(1,C), (4,B)}`.",
            "Pop `(1, C)`: `1 + 2 = 3 < 4` updates `dist[B]=3`; `1 + 5 = 6` sets `dist[D]=6`; heap has `{(3,B), (4,B), (6,D)}`.",
            "Pop `(3, B)`: updates `dist[D]=4`; next pop `(4, B)` triggers `4 > dist[B]` stale skip; pop `(4, D)` finishes."
          ]
        },
        examples: [
          {
            title: "Dijkstra's Algorithm with Min-Heap & Lazy Deletion in C++",
            description: "O((V + E) log V) production template.",
            language: "cpp",
            code: `std::vector<long long> dijkstra(int V, int src, const std::vector<std::vector<std::pair<int,int>>>& adj) {
    const long long INF = 1e18;
    std::vector<long long> dist(V, INF);
    using P = std::pair<long long, int>;
    std::priority_queue<P, std::vector<P>, std::greater<P>> pq;

    dist[src] = 0;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue; // skip stale entry
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
            output: `dist = {0, 3, 1, 4}`
          }
        ],
        complexity: {
          timeAverage: "O((V + E) log V) with Binary Heap; O(E + V log V) with Fibonacci Heap; O(V^2) with Matrix",
          space: "O(V + E)"
        },
        prosCons: {
          advantages: ["Fastest general SSSP for non-negative graphs", "Simple priority-queue implementation"],
          disadvantages: ["Fails silently on negative edge weights", "Requires stale-check when using standard heaps"],
          useCases: ["GPS & Maps routing", "OSPF link-state routing", "Network latency optimization"]
        },
        examPoints: [
          "Always verify `w >= 0` before choosing Dijkstra; even a **single** negative edge breaks its greedy finality invariant.",
          "In a dense graph ($E \\approx V^2$), array-scan Dijkstra runs in $O(V^2)$—beating binary-heap Dijkstra's $O(V^2 \\log V)$!"
        ],
        relatedConceptIds: ["dsa-graph-bellman-ford", "dsa-graph-prim", "dsa-tree-min-heap"],
        quickRevision: [
          {
            id: "qr-graph-dijk-1",
            type: "Technical",
            question: "Why is the check `if (d > dist[u]) continue;` essential in lazy-deletion heap Dijkstra?",
            answer: "Because standard `priority_queue` pushes a new `(newDist, v)` whenever `v` improves, leaving the older larger entry inside the heap; skipping stale entries keeps edge scans bounded by $O(E)$.",
            explanation: "Without it, outdated entries re-scan `adj[u]` redundantly."
          },
          {
            id: "qr-graph-dijk-2",
            type: "Scenario",
            question: "Give a 3-vertex DAG (`A->B` weight 5, `A->C` weight 6, `C->B` weight -3) where Dijkstra from `A` returns the WRONG distance to `B`.",
            answer: "Dijkstra pops `B` (`dist=5`) BEFORE `C` (`dist=6`), locking `dist[B]=5` even though `A -> C -> B` costs `6 + (-3) = 3`!",
            explanation: "This 3-node counterexample has NO negative cycles, proving any negative edge breaks Dijkstra."
          }
        ]
      },
      {
        id: "dsa-graph-bellman-ford",
        title: "Bellman-Ford Algorithm (Negative Weights & Negative Cycles)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Shortest Paths",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Bellman-Ford** computes Single-Source Shortest Paths even in graphs with **negative edge weights** by relaxing **all $E$ edges** systematically for **$V - 1$ iterations**, then runs **one $V$-th pass** to detect reachable **negative-weight cycles**.",
        whyItExists:
          "Financial arbitrage, network credits/penalties, and constraint systems (difference constraints) contain negative weights where Dijkstra breaks. Bellman-Ford handles negative weights cleanly and alerts you if a negative cycle drives cost to $-\\infty$.",
        howItWorks:
          "- **Why $V - 1$ Iterations?**: Any simple shortest path in a $V$-vertex graph visits at most $V$ vertices, meaning **at most $V - 1$ edges**. Iteration $k$ guarantees all shortest paths of $\\le k$ edges are finalized.\n- **Early Stop**: If an entire iteration performs zero relaxations, break early!\n- **Negative Cycle Check ($V$-th Pass)**: After $V - 1$ passes, if *any* edge `(u, v, w)` still satisfies `dist[u] + w < dist[v]`, a reachable negative-weight cycle exists!",
        keyDetails: [
          "**$O(V \\cdot E)$ Cost**: Slower than Dijkstra ($O(E \\log V)$), so use Bellman-Ford only when negative weights exist.",
          "**Arbitrage Detection**: Finding a negative cycle in `-log(exchangeRate)` weights detects risk-free currency arbitrage!"
        ],
        workedExample: {
          title: "Bellman-Ford Fixing Dijkstra's Negative-Edge Failure",
          scenario: "3-vertex DAG (V=3) from source A: A->B (5), A->C (6), C->B (-3).",
          expectedOutcome: "Init: [0, INF, INF]. Pass 1: A->B sets B=5, A->C sets C=6, C->B relaxes B to 6-3 = 3! Pass 2: no updates (early stop). Pass 3 check: zero updates -> no negative cycle; dist = [0, 3, 6]."
        },
        visual: {
          title: "Bellman-Ford Relaxing Negative Edge C → B (-3) Across V - 1 Passes",
          caption: "Unlike Dijkstra, Bellman-Ford relaxes all edges globally for V - 1 passes, fixing dist[B] = 5 -> 3.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 520,
            viewBoxHeight: 205,
            nodes: [
              { id: "A", x: 95, y: 105, label: "A", sub: "d=0", highlight: "accent" },
              { id: "C", x: 265, y: 165, label: "C", sub: "d=6", highlight: "warn" },
              { id: "B", x: 425, y: 105, label: "B", sub: "d=5->3", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "B", weight: "+5", dashed: true },
              { from: "A", to: "C", weight: "+6", highlight: true },
              { from: "C", to: "B", weight: "-3", highlight: true }
            ]
          },
          components: [
            { label: "Pass 1 (A->B, A->C)", desc: "Sets initial tentative dist[B]=5 and dist[C]=6." },
            { label: "Negative Edge C->B (-3)", desc: "Relaxation 6 + (-3) = 3 < 5 corrects dist[B] to 3." }
          ],
          walkthroughSteps: [
            "Initialize `dist = [0, INF, INF]` (`A=0`).",
            "Pass 1 relaxes all 3 edges: `dist[B]=5`, `dist[C]=6`, then `C->B` improves `dist[B] = 6 - 3 = 3`.",
            "Pass 2 (V-1 = 2) yields zero improvements; final negative-cycle check finds zero relaxations -> valid `[0, 3, 6]`."
          ]
        },
        examples: [
          {
            title: "Bellman-Ford with Early Exit & Negative Cycle Detection in C++",
            description: "Operates directly on an Edge List in O(V * E).",
            language: "cpp",
            code: `struct Edge { int u, v, w; };
bool bellmanFord(int V, int src, const std::vector<Edge>& edges, std::vector<long long>& dist) {
    const long long INF = 1e18;
    dist.assign(V, INF);
    dist[src] = 0;
    for (int i = 0; i < V - 1; i++) {
        bool changed = false;
        for (auto [u, v, w] : edges) {
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                changed = true;
            }
        }
        if (!changed) break;
    }
    for (auto [u, v, w] : edges) {
        if (dist[u] != INF && dist[u] + w < dist[v]) return false; // negative cycle!
    }
    return true;
}`,
            output: `Returns true, dist = [0, 3, 6]`
          }
        ],
        complexity: {
          timeBest: "O(E) with early termination",
          timeWorst: "O(V * E)",
          space: "O(V)"
        },
        prosCons: {
          advantages: ["Handles negative edge weights", "Detects reachable negative-weight cycles", "Simple Edge List loop"],
          disadvantages: ["O(VE) worst-case runtime (much slower than Dijkstra on large graphs)"],
          useCases: ["Currency arbitrage detection", "RIP Distance-Vector routing", "Difference constraint systems"]
        },
        examPoints: [
          "Bellman-Ford runs **$V - 1$** relaxation rounds for distances, plus **1 extra ($V$-th) round** solely to detect negative cycles.",
          "Running Bellman-Ford from a single `src` only detects negative cycles **reachable from `src`**; to detect ANY negative cycle globally, initialize all `dist[i] = 0` (virtual super-source)!"
        ],
        relatedConceptIds: ["dsa-graph-dijkstra", "dsa-graph-floyd-warshall", "dsa-graph-edge-list"],
        quickRevision: [
          {
            id: "qr-graph-bf-1",
            type: "Technical",
            question: "Why does Bellman-Ford run exactly $V - 1$ main relaxation iterations?",
            answer: "Any simple path without cycles in a $V$-vertex graph has at most $V - 1$ edges, and each pass extends exact shortest paths by at least 1 edge.",
            explanation: "If any distance still shrinks on the $V$-th pass, a path of $\\ge V$ edges improved—proving a negative cycle by Pigeonhole Principle."
          },
          {
            id: "qr-graph-bf-2",
            type: "Scenario",
            question: "If an undirected edge `(u, v)` has negative weight `w = -2`, what happens in Bellman-Ford?",
            answer: "An undirected negative edge allows walking `u -> v -> u` endlessly (`-2 + -2 = -4`), forming a negative-weight 2-cycle immediately!",
            explanation: "Negative edges without negative cycles only make sense in **directed** graphs."
          }
        ]
      },
      {
        id: "dsa-graph-floyd-warshall",
        title: "Floyd-Warshall Algorithm (All-Pairs Shortest Paths)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Shortest Paths",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Floyd-Warshall** is an $O(V^3)$ Dynamic Programming algorithm that computes **All-Pairs Shortest Paths (APSP)** across every vertex pair `(i, j)` by iteratively testing each vertex `k` (`0..V-1`) as an allowed intermediate waypoint: `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`.",
        whyItExists:
          "When you need an entire $V \\times V$ distance table (dense graphs up to $V \\le 400$, transitive closure, or minimum-weight cycle checks), Floyd-Warshall solves all $V^2$ pairs cleanly in 4 nested lines—even with negative edge weights.",
        howItWorks:
          "- **Base Case (`k = -1`)**: Initialize `dist[i][j]` to edge weight (or `INF`), with `dist[i][i] = 0`.\n- **DP Transition (`k` MUST BE OUTER LOOP!)**: For `k = 0..V-1`, `i = 0..V-1`, `j = 0..V-1`: `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`.\n- **Negative Cycle Detection**: After the triple loop, if any diagonal `dist[i][i] < 0`, vertex `i` lies on (or reaches) a negative cycle!",
        keyDetails: [
          "**`k` Outer Loop Is Mandatory**: Putting `i, j` outside `k` breaks the DP invariant because `dist[i][k]` and `dist[k][j]` would not yet include all intermediates `{0..k-1}`!",
          "**Transitive Closure (Warshall's Variant)**: Replace `min/+` with `|| / &&` (or bitsets) to find reachability between all pairs."
        ],
        workedExample: {
          title: "Floyd-Warshall Matrix Update Using Intermediate k = 1 (B)",
          scenario: "3 nodes {0:A, 1:B, 2:C} with A->B(3), B->C(2), A->C(10). Compute k=0, then k=1.",
          expectedOutcome: "Before k=1: dist[A][C] = 10. At k=1 (via B): dist[A][B] + dist[B][C] = 3 + 2 = 5 < 10 -> dist[A][C] updates to 5!"
        },
        visual: {
          title: "Floyd-Warshall Matrix After Allowing Intermediate k = B (dist[A][C]: 10 → 5)",
          caption: "Testing intermediate k = B updates A -> C from 10 down to dist[A][B] + dist[B][C] = 3 + 2 = 5.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["From A", "From B", "From C"],
            colHeaders: ["To A", "To B", "To C"],
            cells: [
              [{ value: "0" }, { value: "3", highlight: "accent" }, { value: "5 (was 10)", highlight: "success" }],
              [{ value: "INF" }, { value: "0" }, { value: "2", highlight: "accent" }],
              [{ value: "INF" }, { value: "INF" }, { value: "0" }]
            ],
            footnote: "Negative cycle check: all diagonal cells dist[i][i] == 0 (>= 0 -> valid)."
          },
          components: [
            { label: "Diagonal (0, 0, 0)", desc: "Stays 0 unless a negative cycle drops dist[i][i] < 0." },
            { label: "Cell [A][C] = 5", desc: "Improved at k = B using row B and column B." }
          ],
          walkthroughSteps: [
            "Initialize `dist` with direct weights: `dist[A][B]=3`, `dist[B][C]=2`, `dist[A][C]=10`, diagonal `0`.",
            "Run `k = 0 (A)`: no improvements since `A` has no incoming edges.",
            "Run `k = 1 (B)`: `dist[A][B] + dist[B][C] = 3 + 2 = 5 < 10`, updating `dist[A][C] = 5`."
          ]
        },
        examples: [
          {
            title: "Floyd-Warshall All-Pairs Shortest Path in Java",
            description: "Note outer k loop and INF guard before addition.",
            language: "java",
            code: `final int INF = 1_000_000_000;
for (int k = 0; k < V; k++) {
    for (int i = 0; i < V; i++) {
        if (dist[i][k] == INF) continue;
        for (int j = 0; j < V; j++) {
            if (dist[k][j] != INF && dist[i][k] + dist[k][j] < dist[i][j]) {
                dist[i][j] = dist[i][k] + dist[k][j];
            }
        }
    }
}`,
            output: `dist[0][2] updates from 10 to 5`
          }
        ],
        complexity: {
          timeWorst: "O(V^3)",
          space: "O(V^2)"
        },
        prosCons: {
          advantages: ["4-line DP solving all V^2 pairs cleanly", "Handles negative edges & detects negative cycles via diagonal"],
          disadvantages: ["O(V^3) time limits practical V to ~400–500"],
          useCases: ["All-pairs distance tables", "Transitive closure", "Minimax / Bottleneck paths", "LeetCode 1334"]
        },
        examPoints: [
          "The intermediate vertex loop `k` MUST be the **outermost** loop (`for k -> for i -> for j`); swapping `k` inside `i, j` is a classic broken code exam trap!",
          "For sparse graphs ($E \\ll V^2$), running Dijkstra $V$ times ($O(V(V+E)\\log V)$) or Johnson's algorithm beats Floyd-Warshall's $O(V^3)$."
        ],
        relatedConceptIds: ["dsa-graph-shortest-path", "dsa-graph-bellman-ford", "dsa-graph-adj-matrix"],
        quickRevision: [
          {
            id: "qr-graph-fw-1",
            type: "Technical",
            question: "How does Floyd-Warshall detect whether the graph contains a negative-weight cycle?",
            answer: "Check the main diagonal after completion: if `dist[i][i] < 0` for any vertex `i`, a negative cycle exists.",
            explanation: "A negative cycle lets a path return from `i` to `i` with strictly negative total cost."
          },
          {
            id: "qr-graph-fw-2",
            type: "Conceptual",
            question: "Why does Floyd-Warshall break if you place the `k` loop *inside* the `i` and `j` loops?",
            answer: "Because `dist[i][k] + dist[k][j]` assumes paths `i -> k` and `k -> j` have already considered all prior intermediates `0..k-1`, which only holds when every pair `(i, j)` finishes stage `k-1` before stage `k` begins.",
            explanation: "`k` is the Dynamic Programming stage dimension."
          }
        ]
      },
      {
        id: "dsa-graph-mst",
        title: "Minimum Spanning Tree (MST) & Cut Property",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "MST & Disjoint Set",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Minimum Spanning Tree (MST)** of a connected, undirected, weighted graph $G = (V, E)$ is an acyclic subset of **$V - 1$ edges** connecting all vertices with the **minimum possible sum of edge weights**.",
        whyItExists:
          "Connecting $N$ cities, servers, or circuit pins with fiber/cable at minimum total construction cost requires spanning every vertex without wasteful redundant cycles.",
        howItWorks:
          "- **Spanning Tree Count**: Must include all $V$ vertices and exact $V - 1$ edges with zero cycles.\n- **Cut Property (Universal Greedy Proof)**: Partition $V$ into any two non-empty sets $(S, V \\setminus S)$. Any **minimum-weight edge** crossing that cut MUST belong to some valid MST (uniquely if all edge weights are distinct!).\n- **Cycle Property**: In any cycle, the strictly heaviest edge can NEVER belong to an MST.",
        keyDetails: [
          "**Distinct Weights -> Unique MST**: If all edge weights are distinct, the MST is **unique**; duplicate weights can yield multiple distinct MSTs with the exact same minimum total cost.",
          "**MST ≠ Shortest Path Tree**: An MST minimizes *total cable sum*, NOT distance from a single root! (A 2-hop route in an MST can exceed the direct edge weight.)"
        ],
        workedExample: {
          title: "Spanning Tree vs MST on 4-Vertex Weighted Graph",
          scenario: "Graph {A, B, C, D} with edges A-B(4), A-C(1), B-C(2), B-D(5), C-D(3).",
          expectedOutcome: "MST picks V-1 = 3 edges: A-C(1), B-C(2), C-D(3) for total cost = 6. Notice shortest-path tree from A might pick differently if weights varied, and A-B(4), B-D(5) are excluded as heaviest cycle edges."
        },
        visual: {
          title: "Minimum Spanning Tree (Total Cost = 1 + 2 + 3 = 6; V - 1 = 3 Edges)",
          caption: "Green MST edges span {A, B, C, D} without cycles; dashed heaviest edges (4, 5) are excluded by the Cycle Property.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "A", x: 95, y: 110, label: "A", highlight: "success" },
              { id: "B", x: 255, y: 45, label: "B", highlight: "success" },
              { id: "C", x: 255, y: 175, label: "C", highlight: "success" },
              { id: "D", x: 425, y: 110, label: "D", highlight: "success" }
            ],
            edges: [
              { from: "A", to: "C", weight: "1", highlight: true },
              { from: "B", to: "C", weight: "2", highlight: true },
              { from: "C", to: "D", weight: "3", highlight: true },
              { from: "A", to: "B", weight: "4", dashed: true },
              { from: "B", to: "D", weight: "5", dashed: true }
            ]
          },
          components: [
            { label: "MST Edges (1, 2, 3)", desc: "V - 1 = 3 edges connecting all 4 vertices for total weight 6." },
            { label: "Cycle-Max Edges (4, 5)", desc: "Heaviest edges of cycles A-B-C and B-C-D are excluded." }
          ],
          walkthroughSteps: [
            "Consider cut `{A}` vs `{B, C, D}`: lightest crossing edge is `A-C (1)` -> guaranteed in MST.",
            "Consider cycle `A-B-C` (weights 4, 2, 1): heaviest edge `A-B (4)` cannot be in MST.",
            "Consider cycle `B-C-D` (weights 2, 3, 5): heaviest edge `B-D (5)` excluded, leaving MST `{A-C, B-C, C-D}` of cost `6`."
          ]
        },
        examples: [
          {
            title: "Checking Spanning Tree Validity & Cost in C++",
            description: "Validates edge count == V - 1 for a connected graph.",
            language: "cpp",
            code: `// Any MST on a connected V-vertex graph has exact size V - 1:
bool isValidMSTSize(int V, int pickedEdges) {
    return pickedEdges == V - 1;
}`,
            output: `V = 4 -> pickedEdges = 3, totalCost = 6`
          }
        ],
        complexity: {
          timeAverage: "O(E log V) via Prim or O(E log E) via Kruskal",
          space: "O(V + E)"
        },
        prosCons: {
          advantages: ["Provably optimal greedy solution via Cut Property", "Multiple efficient algorithms (Prim / Kruskal)"],
          disadvantages: ["Only defined for undirected connected graphs (yields a forest if disconnected)"],
          useCases: ["Fiber/telecom backbone design", "Approximation for Metric TSP", "Single-linkage clustering"]
        },
        examPoints: [
          "Adding an offset `+c` to every edge weight preserves the **exact same MST** (because every spanning tree has $V - 1$ edges, so all trees shift by $+(V - 1)c$), whereas **Shortest Paths CAN change** (paths have varying edge counts!).",
          "Multiplying all weights by positive `k > 0` preserves both MSTs and Shortest Paths."
        ],
        relatedConceptIds: ["dsa-graph-prim", "dsa-graph-kruskal", "dsa-graph-dsu"],
        quickRevision: [
          {
            id: "qr-graph-mst-1",
            type: "Conceptual",
            question: "If you add `+10` to every edge weight in a positive-weighted graph, can the Minimum Spanning Tree change? Can the Shortest Path between two nodes change?",
            answer: "**MST never changes** (every spanning tree has exactly $V-1$ edges, shifting equally by $10(V-1)$). **Shortest Path CAN change**, because a 1-hop path shifts by `+10` while a 3-hop path shifts by `+30`!",
            explanation: "Classic GATE/Exam trap distinguishing fixed-edge-count MSTs from variable-hop shortest paths."
          },
          {
            id: "qr-graph-mst-2",
            type: "Technical",
            question: "When is the Minimum Spanning Tree of a connected weighted graph guaranteed to be **strictly unique**?",
            answer: "Whenever **all edge weights are distinct** (though distinctness is sufficient, not strictly necessary).",
            explanation: "Unique weights prevent ties in both the Cut Property and Cycle Property."
          }
        ]
      },
      {
        id: "dsa-graph-prim",
        title: "Prim's MST Algorithm",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "MST & Disjoint Set",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Prim's Algorithm** grows a single connected **Minimum Spanning Tree** one vertex at a time from an arbitrary start node by repeatedly selecting the **minimum-weight edge** connecting a vertex *inside* the tree to a vertex *outside* the tree (Cut Property) using a **Min-Heap**.",
        whyItExists:
          "Prim's operates via Adjacency Lists without sorting all $E$ edges globally—making its $O(V^2)$ un-heaped version superior on **dense graphs** ($E \\approx V^2$) and its $O((V + E)\\log V)$ Min-Heap version competitive on sparse graphs.",
        howItWorks:
          "- **Init**: `inMST[0..V-1] = false`, `minEdge[0] = 0`, push `(0, 0)` into Min-Heap.\n- **Cut Expansion**: Pop `(w, u)` from Min-Heap. If `inMST[u]`, skip (already absorbed!). Otherwise mark `inMST[u] = true`, add `w` to `mstCost`, and push `(edgeW, v)` for every unvisited neighbor `v` of `u`.\n- **Completion**: Stops once all `V` vertices enter `inMST` (using `V - 1` positive edges).",
        keyDetails: [
          "**Prim vs Dijkstra Difference**: Dijkstra pushes `(dist[u] + w, v)` (total path from source), whereas Prim pushes just **`(w, v)`** (single edge weight from the MST cut)!",
          "**Dense Graph $O(V^2)$ Variant**: Without a heap, scanning `minEdge[]` in $V$ rounds runs in $O(V^2)$, beating Kruskal's $O(E \\log E) = O(V^2 \\log V)$ on dense graphs!"
        ],
        workedExample: {
          title: "Prim's Step-by-Step Expansion from Vertex A",
          scenario: "Graph: A-B(4), A-C(1), B-C(2), B-D(5), C-D(3). Start at A.",
          expectedOutcome: "Pop (0,A) -> push (1,C), (4,B). Pop (1,C) [+1] -> push (2,B), (3,D). Pop (2,B) [+2] -> push (5,D). Pop (3,D) [+3] -> all 4 in MST! Total = 1 + 2 + 3 = 6."
        },
        visual: {
          title: "Prim's MST Growth Sequence from A: A → C (+1) → B (+2) → D (+3)",
          caption: "Each step picks the cheapest frontier edge crossing the (Visited | Unvisited) cut.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Start at A (cost=0)",
                statusNote: "Cut edges: A-C(1), A-B(4)",
                cells: [
                  { label: "MST: {A}", highlight: "success" },
                  { label: "Heap: [(1,C), (4,B)]", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Pick A-C (+1 = 1)",
                statusNote: "C adds C-B(2), C-D(3)",
                cells: [
                  { label: "MST: {A, C}", highlight: "success" },
                  { label: "Heap: [(2,B), (3,D), (4,B)]", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Pick C-B (+2 = 3)",
                statusNote: "B adds B-D(5); skip stale (4,B)",
                cells: [
                  { label: "MST: {A, C, B}", highlight: "success" },
                  { label: "Heap: [(3,D), (4,B), (5,D)]", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Pick C-D (+3 = 6)",
                statusNote: "All 4 vertices spanned!",
                cells: [
                  { label: "MST: {A, C, B, D}", highlight: "success" },
                  { label: "Total Weight = 6", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Cut Expansion", desc: "Always grows a single connected tree from A." },
            { label: "Stale Guard (inMST[u])", desc: "Skips duplicate heap entries like (4,B) once B is absorbed." }
          ],
          walkthroughSteps: [
            "Start at `A`: heap receives `(1, C)` and `(4, B)`.",
            "Pop cheapest `(1, C)`, add `1`, push `C`'s edges `(2, B)` and `(3, D)`.",
            "Pop `(2, B)` (`+2`), then pop `(3, D)` (`+3`)—skipping stale `(4, B)` and `(5, D)` -> MST cost `6`."
          ]
        },
        examples: [
          {
            title: "Prim's MST with Min-Heap in C++",
            description: "O((V + E) log V) using Adjacency List.",
            language: "cpp",
            code: `long long primMST(int V, const std::vector<std::vector<std::pair<int,int>>>& adj) {
    std::vector<bool> inMST(V, false);
    using P = std::pair<int, int>; // {weight, node}
    std::priority_queue<P, std::vector<P>, std::greater<P>> pq;
    pq.push({0, 0});
    long long cost = 0;
    while (!pq.empty()) {
        auto [w, u] = pq.top(); pq.pop();
        if (inMST[u]) continue;
        inMST[u] = true;
        cost += w;
        for (auto [v, edgeW] : adj[u]) {
            if (!inMST[v]) pq.push({edgeW, v});
        }
    }
    return cost;
}`,
            output: `primMST(4, adj) -> 6`
          }
        ],
        complexity: {
          timeAverage: "O((V + E) log V) with Binary Heap; O(V^2) with Matrix (best for dense)",
          space: "O(V + E)"
        },
        prosCons: {
          advantages: ["O(V^2) beats Kruskal on dense graphs", "No global edge sorting needed"],
          disadvantages: ["Only spans the component containing start node 0 if graph is disconnected"],
          useCases: ["Dense weighted network design", "Euclidean TSP MST heuristic (complete graph)"]
        },
        examPoints: [
          "Prim's code is nearly identical to **Dijkstra**, except `pq.push({edgeW, v})` uses the single edge weight `edgeW` instead of cumulative `dist[u] + edgeW`, and checks `inMST[u]` instead of `d > dist[u]`.",
          "Prim's maintains **one** growing tree at every step, whereas Kruskal's maintains a **forest** of merging trees."
        ],
        relatedConceptIds: ["dsa-graph-mst", "dsa-graph-kruskal", "dsa-graph-dijkstra"],
        quickRevision: [
          {
            id: "qr-graph-prim-1",
            type: "Comparison",
            question: "On a dense graph with $V = 1,000$ and $E \\approx 450,000$, which MST algorithm is asymptotically faster: un-heaped Prim or Kruskal?",
            answer: "**Un-heaped Prim ($O(V^2)$)** beats Kruskal ($O(E \\log E) = O(V^2 \\log V)$).",
            explanation: "Avoiding the $\\log V$ heap/sort factor saves ~10x operations on dense graphs."
          },
          {
            id: "qr-graph-prim-2",
            type: "Technical",
            question: "What happens if you run Prim's starting at `0` on a **disconnected** graph?",
            answer: "It finds the MST of `0`'s connected component only, missing all other components.",
            explanation: "To build a Minimum Spanning Forest with Prim's, wrap it in an outer loop over `!inMST[i]`."
          }
        ]
      },
      {
        id: "dsa-graph-kruskal",
        title: "Kruskal's MST Algorithm",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "MST & Disjoint Set",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Kruskal's Algorithm** constructs a Minimum Spanning Tree (or Forest) by sorting **all $E$ edges** in non-decreasing weight order and greedily adding each edge `(u, v, w)` that connects two **disjoint components** (`find(u) != find(v)` via DSU), stopping once $V - 1$ edges are chosen.",
        whyItExists:
          "On sparse graphs ($E \\approx O(V)$), sorting an Edge List and merging components with a Disjoint Set Union (DSU) is ultra-clean, naturally builds a Minimum Spanning Forest on disconnected graphs, and skips adjacency-list allocation entirely.",
        howItWorks:
          "- **Step 1 (Sort Edges)**: Sort Edge List by weight ascending in $O(E \\log E)$ ($= O(E \\log V)$).\n- **Step 2 (DSU Greedy Merge)**: Initialize $V$ singleton sets. For each edge `(u, v, w)`: if `dsu.unite(u, v)` succeeds (different roots -> no cycle!), add `w` to `mstCost` and increment `edgesPicked`.\n- **Early Exit**: Break immediately when `edgesPicked == V - 1`.",
        keyDetails: [
          "**Cycle Rejection via DSU**: Checking whether adding `(u, v)` creates a cycle takes $O(\\alpha(V)) \\approx O(1)$ amortized time with Path Compression + Union by Rank!",
          "**Bottleneck Is Sorting**: The DSU loop takes $O(E \\alpha(V))$; total runtime is dominated by $O(E \\log E)$ edge sorting."
        ],
        workedExample: {
          title: "Kruskal's Edge-by-Edge Trace on {A, B, C, D}",
          scenario: "Edges: A-C(1), B-C(2), C-D(3), A-B(4), B-D(5).",
          expectedOutcome: "Pick A-C(1) {A,C}; Pick B-C(2) {A,B,C}; Pick C-D(3) {A,B,C,D} -> 3 == V-1 edges picked -> STOP! (A-B and B-D never even checked). Cost = 6."
        },
        visual: {
          title: "Kruskal's Sorted Edge Acceptance & Cycle Rejection via DSU",
          caption: "Edges process globally in sorted order; merging disjoint roots builds the MST up to V - 1 = 3 edges.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Edge (A, C, 1)",
                statusNote: "find(A)!=find(C) -> ACCEPT (+1)",
                cells: [
                  { label: "Sets: {A,C} {B} {D}", highlight: "success" },
                  { label: "Cost: 1 (1/3)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "2. Edge (B, C, 2)",
                statusNote: "find(B)!=find(C) -> ACCEPT (+2)",
                cells: [
                  { label: "Sets: {A,B,C} {D}", highlight: "success" },
                  { label: "Cost: 3 (2/3)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "3. Edge (C, D, 3)",
                statusNote: "find(C)!=find(D) -> ACCEPT (+3), STOP!",
                cells: [
                  { label: "Sets: {A,B,C,D}", highlight: "success" },
                  { label: "Cost: 6 (3/3)", highlight: "success" }
                ]
              },
              {
                stepTitle: "4. Remaining (4, 5)",
                statusNote: "Skipped (already V-1 edges; would cycle)",
                cells: [
                  { label: "(A,B,4): SKIP", highlight: "dim" },
                  { label: "(B,D,5): SKIP", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Sorted Edge Stream", desc: "Processes smallest edges globally across the whole graph." },
            { label: "DSU Guard", desc: "Rejects any edge whose endpoints already share a component root." }
          ],
          walkthroughSteps: [
            "Sort edges: `(A,C,1), (B,C,2), (C,D,3), (A,B,4), (B,D,5)`.",
            "Unite `(A,C)` (+1), `(B,C)` (+2), and `(C,D)` (+3); `edgesPicked == 3 == V - 1`.",
            "Stop early—`(A,B,4)` and `(B,D,5)` have endpoints already in `{A,B,C,D}`."
          ]
        },
        examples: [
          {
            title: "Kruskal's MST with DSU in Java",
            description: "Sorts edges and stops early at V - 1 accepted edges.",
            language: "java",
            code: `long kruskal(int V, int[][] edges) {
    Arrays.sort(edges, (a, b) -> Integer.compare(a[2], b[2]));
    DSU dsu = new DSU(V);
    long cost = 0;
    int picked = 0;
    for (int[] e : edges) {
        if (dsu.union(e[0], e[1])) {
            cost += e[2];
            if (++picked == V - 1) break;
        }
    }
    return picked == V - 1 ? cost : -1;
}`,
            output: `kruskal(4, edges) -> 6`
          }
        ],
        complexity: {
          timeWorst: "O(E log E) = O(E log V) dominated by sorting",
          space: "O(V + E)"
        },
        prosCons: {
          advantages: ["Cleanest MST on Edge List inputs", "Naturally finds Minimum Spanning Forest if disconnected"],
          disadvantages: ["Must sort all E edges (slower than O(V^2) Prim on dense graphs unless weights are small integers)"],
          useCases: ["Sparse network clustering", "Min Cost to Connect All Points", "Kruskal Reconstruction Tree"]
        },
        examPoints: [
          "If edge weights are already sorted (or small integers sorted via Counting Sort), Kruskal runs in near-linear **$O(E \\alpha(V))$** time!",
          "Always verify `picked == V - 1` if you need to detect whether the input graph was disconnected."
        ],
        relatedConceptIds: ["dsa-graph-dsu", "dsa-graph-prim", "dsa-graph-mst"],
        quickRevision: [
          {
            id: "qr-graph-krus-1",
            type: "Technical",
            question: "What is the time complexity of Kruskal's algorithm if all $E$ edges are *already sorted* by weight?",
            answer: "$O(E \\cdot \\alpha(V))$ (essentially linear $O(E)$), because each edge executes $O(1)$ amortized DSU `find`/`union`.",
            explanation: "The $O(E \\log E)$ term comes purely from initial sorting."
          },
          {
            id: "qr-graph-krus-2",
            type: "Comparison",
            question: "Compare how Prim's and Kruskal's build the MST visually.",
            answer: "Prim's maintains a **single connected tree** expanding outward from a root; Kruskal's maintains a **forest of disconnected trees** merging bottom-up by lightest edge.",
            explanation: "Both obey the Cut Property and achieve the exact same minimum total cost."
          }
        ]
      },
      {
        id: "dsa-graph-dsu",
        title: "Disjoint Set Union (Union-Find with Path Compression & Rank)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "MST & Disjoint Set",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Disjoint Set Union (DSU / Union-Find)** maintains a partition of $N$ elements into disjoint sets, supporting `find(x)` (component representative) and `union(x, y)` (merge two sets) in **$O(\\alpha(N)) \\approx O(1)$** amortized time using **Path Compression** and **Union by Rank/Size**.",
        whyItExists:
          "Dynamic connectivity queries (`areConnected(u, v)`) and Kruskal's MST cycle checks would cost $O(V)$ per query via DFS. DSU flattens tree height down to $< 5$ levels even for $N = 10^{80}$ elements!",
        howItWorks:
          "- **Parent Array**: `parent[i] = i` initially (each node is its own root); `rank[i] = 0` (or `size[i] = 1`).\n- **Path Compression (`find`)**: Recursively rewires every visited node along the `find(x)` path directly to the root: `return parent[x] = find(parent[x]);`.\n- **Union by Rank / Size**: Attach the **shallower** (or smaller) root beneath the **taller** (or larger) root so trees never degenerate into chains!",
        keyDetails: [
          "**Inverse Ackermann $\\alpha(N)$**: Combining Path Compression + Union by Rank/Size yields amortized time $O(\\alpha(N)) \\le 4$ for every practical universe size!",
          "**One Optimization Alone**: Path Compression alone without Rank/Size gives $O(\\log N)$ amortized; Rank/Size alone gives $O(\\log N)$ worst-case per op."
        ],
        workedExample: {
          title: "Path Compression + Union by Size on {0, 1, 2, 3}",
          scenario: "Union(0, 1), Union(2, 3), Union(1, 3), then call Find(2).",
          expectedOutcome: "Union(0,1)->root 0 (size 2). Union(2,3)->root 2 (size 2). Union(1,3): find(1)=0, find(3)=2, attach 2 under 0 (root 0, size 4). Path before compression: 3->2->0; Find(3) rewires parent[3]=0 directly!"
        },
        visual: {
          title: "DSU Path Compression: Flattening 3 → 2 → 0 Directly to Root 0",
          caption: "Union by Size prevents tall chains; Find(3) compresses parent[3] straight to root 0.",
          spec: {
            kind: "tree",
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "0", x: 260, y: 38, label: "0 (root)", sub: "size=4", highlight: "success" },
              { id: "1", x: 130, y: 125, label: "1", sub: "p=0", highlight: "accent" },
              { id: "2", x: 260, y: 125, label: "2", sub: "p=0", highlight: "accent" },
              { id: "3", x: 390, y: 125, label: "3", sub: "compressed->0", highlight: "warn" }
            ],
            edges: [
              { from: "0", to: "1" },
              { from: "0", to: "2" },
              { from: "0", to: "3", label: "flat", highlight: true }
            ]
          },
          components: [
            { label: "Root 0 (size=4)", desc: "Component representative for all 4 elements." },
            { label: "Compressed Link (3 -> 0)", desc: "Find(3) bypassed intermediate parent 2 and rewired parent[3] = 0." }
          ],
          walkthroughSteps: [
            "Execute `union(0, 1)` -> `parent[1] = 0`; `union(2, 3)` -> `parent[3] = 2`.",
            "Execute `union(1, 3)`: `find(1)=0`, `find(3)=2`, equal size `2` -> attach `2` under `0` (`parent[2] = 0`).",
            "Call `find(3)`: traverses `3 -> 2 -> 0`, and Path Compression rewrites `parent[3] = 0` for future $O(1)$ lookup."
          ]
        },
        examples: [
          {
            title: "Production DSU (Path Compression + Union by Size) in C++",
            description: "Tracks component count and supports O(α(N)) unite/find.",
            language: "cpp",
            code: `struct DSU {
    std::vector<int> p, sz;
    int components;
    DSU(int n) : p(n), sz(n, 1), components(n) {
        std::iota(p.begin(), p.end(), 0);
    }
    int find(int x) {
        return p[x] == x ? x : p[x] = find(p[x]);
    }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) std::swap(a, b);
        p[b] = a;
        sz[a] += sz[b];
        components--;
        return true;
    }
};`,
            output: `unite(0,1), unite(2,3), unite(1,3) -> components = 1, sz[0] = 4`
          }
        ],
        complexity: {
          timeAverage: "O(α(N)) amortized per find/unite (<= 4 ops in practice)",
          space: "O(N)"
        },
        prosCons: {
          advantages: ["Near-constant O(α(N)) dynamic connectivity", "Tiny 15-line implementation"],
          disadvantages: ["Cannot split/delete edges easily without DSU Rollback (which drops Path Compression)"],
          useCases: ["Kruskal's MST", "Online cycle detection", "Dynamic connected components", "Accounts Merge"]
        },
        examPoints: [
          "Always use **BOTH** Path Compression (`find`) AND Union by Rank/Size (`unite`) to get $O(\\alpha(N))$; either one alone gives $O(\\log N)$ amortized.",
          "With DSU, `unite(u, v)` returning `false` means `u` and `v` were ALREADY connected—meaning adding edge `(u, v)` creates a cycle!"
        ],
        relatedConceptIds: ["dsa-graph-kruskal", "dsa-graph-cycle-detection", "dsa-graph-disconnected"],
        quickRevision: [
          {
            id: "qr-graph-dsu-1",
            type: "Technical",
            question: "What is the amortized time complexity per operation of DSU using **both** Path Compression and Union by Rank?",
            answer: "$O(\\alpha(N))$, where $\\alpha(N)$ is the Inverse Ackermann function ($\le 4$ for any $N \\le 10^{80}$).",
            explanation: "Both optimizations together flatten trees almost completely."
          },
          {
            id: "qr-graph-dsu-2",
            type: "Conceptual",
            question: "Why does `DSU with Rollback` (for offline edge deletions) disable Path Compression and rely ONLY on Union by Rank/Size?",
            answer: "Path compression mutates many `parent[]` pointers unpredictably during `find()`, making $O(1)$ undo expensive; Union by Rank mutates only ONE `parent` and ONE `rank` per merge while keeping $O(\\log N)$ depth.",
            explanation: "Saving one `(b, oldRank)` pair on a rollback stack restores state cleanly in $O(1)$."
          }
        ]
      },
      {
        id: "dsa-graph-scc",
        title: "Strongly Connected Components (Kosaraju & Tarjan)",
        difficulty: "Advanced",
        estimatedReadMins: 7,
        subtopic: "Advanced Graph Connectivity",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Strongly Connected Component (SCC)** of a directed graph is a maximal subset of vertices $C \\subseteq V$ in which **every** vertex $u \\in C$ can reach every other vertex $v \\in C$ via directed paths ($u \\leadsto v$ and $v \\leadsto u$).",
        whyItExists:
          "Compressing each SCC into a single super-node transforms **any** arbitrary cyclic directed graph into a **Condensation DAG**—unlocking DP, topological sorting, and 2-SAT solving in $O(V + E)$!",
        howItWorks:
          "- **Kosaraju's 2-Pass DFS ($O(V + E)$)**:\n  1. Run DFS on $G$, pushing vertices onto a `stack` by **finishing time (`tout`)**.\n  2. Reverse all edges to form transpose graph $G^T$.\n  3. Pop vertices from `stack` in reverse finishing order; each unvisited DFS on $G^T$ harvests exactly one complete SCC!\n- **Tarjan's 1-Pass DFS ($O(V + E)$)**: Tracks `tin[u]`, `low[u]` (earliest reachable ancestor on stack), and an `onStack` stack; when `low[u] == tin[u]`, pop `stack` down to `u` as one SCC.",
        keyDetails: [
          "**Condensation DAG**: Contracting every SCC into 1 super-node ALWAYS produces a **DAG** (if two SCCs could reach each other, they'd merge into one bigger SCC!).",
          "**2-SAT Application**: Variables `x` and `!x` sitting in the **same SCC** proves UNSATISFIABLE; otherwise Kosaraju/Tarjan emits components in reverse topological order to assign boolean values in $O(V + E)$."
        ],
        workedExample: {
          title: "Harvesting Two SCCs via Kosaraju's 2-Pass DFS",
          scenario: "Directed graph: 0->1, 1->2, 2->0 (cycle!), plus 2->3 and 3->4 (acyclic tail).",
          expectedOutcome: "Pass 1 finishes tail {4, 3} first, then {0,1,2} last -> stack top has 0. Pass 2 on reversed G^T: DFS(0) hits {0, 2, 1} (SCC 1, blocked from 3 because 2->3 reversed to 3->2!). Next pop 3 -> {3} (SCC 2); pop 4 -> {4} (SCC 3). Total = 3 SCCs."
        },
        visual: {
          title: "Strongly Connected Components & Condensation DAG",
          caption: "Cycle {0, 1, 2} forms one SCC; reversing edges in Kosaraju Pass 2 traps DFS inside {0, 1, 2}.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "0", x: 90, y: 60, label: "0", sub: "SCC 1", highlight: "success" },
              { id: "1", x: 210, y: 60, label: "1", sub: "SCC 1", highlight: "success" },
              { id: "2", x: 150, y: 165, label: "2", sub: "SCC 1", highlight: "success" },
              { id: "3", x: 325, y: 165, label: "3", sub: "SCC 2", highlight: "accent" },
              { id: "4", x: 445, y: 165, label: "4", sub: "SCC 3", highlight: "warn" }
            ],
            edges: [
              { from: "0", to: "1", highlight: true },
              { from: "1", to: "2", highlight: true },
              { from: "2", to: "0", highlight: true },
              { from: "2", to: "3", dashed: true },
              { from: "3", to: "4", dashed: true }
            ]
          },
          components: [
            { label: "SCC 1 {0, 1, 2}", desc: "Mutual cycle; condenses into source super-node in Condensation DAG." },
            { label: "SCC 2 {3} & SCC 3 {4}", desc: "Each acyclic vertex is a singleton SCC." }
          ],
          walkthroughSteps: [
            "Pass 1 DFS on `G`: `4` finishes first, then `3`, then `2, 1, 0`; stack has `[4, 3, 2, 1, 0]` (top=`0`).",
            "Transpose `G -> G^T`: edge `2 -> 3` flips to `3 -> 2` (so `2` cannot escape into `3` in `G^T`!).",
            "Pop `0` in `G^T`: harvests `{0, 2, 1}` as SCC 1; pop `3` -> SCC 2 `{3}`; pop `4` -> SCC 3 `{4}`."
          ]
        },
        examples: [
          {
            title: "Kosaraju's Two-Pass SCC Algorithm in C++",
            description: "O(V + E) clean separation into order-DFS and transpose-DFS.",
            language: "cpp",
            code: `void dfs1(int u, const std::vector<std::vector<int>>& adj, std::vector<bool>& vis, std::vector<int>& st) {
    vis[u] = true;
    for (int v : adj[u]) if (!vis[v]) dfs1(v, adj, vis, st);
    st.push_back(u);
}
void dfs2(int u, const std::vector<std::vector<int>>& rev, std::vector<bool>& vis, std::vector<int>& comp) {
    vis[u] = true;
    comp.push_back(u);
    for (int v : rev[u]) if (!vis[v]) dfs2(v, rev, vis, comp);
}`,
            output: `SCCs: {0, 2, 1}, {3}, {4}`
          }
        ],
        complexity: {
          timeWorst: "O(V + E) for both Kosaraju (2 passes) and Tarjan (1 pass)",
          space: "O(V + E)"
        },
        prosCons: {
          advantages: ["Compresses any cyclic digraph into a DAG in O(V + E)", "Tarjan needs only 1 pass without building G^T"],
          disadvantages: ["Tarjan's low-link + onStack invariants are easy to slip up vs Kosaraju"],
          useCases: ["2-SAT solvers", "Compiler call-graph / dead-code analysis", "Social cluster mutual-reachability"]
        },
        examPoints: [
          "Kosaraju discovers SCCs in **topological order** of the Condensation DAG (source SCCs first); Tarjan discovers SCCs in **reverse topological order** (sink SCCs first)!",
          "In Tarjan's SCC, `low[u]` updates via back-edges ONLY if `v` is currently **on the active stack** (`onStack[v] == true`), NOT merely visited (cross-edges to finished SCCs must be ignored!)."
        ],
        relatedConceptIds: ["dsa-graph-directed", "dsa-graph-topo-sort", "dsa-graph-bridges-articulation"],
        quickRevision: [
          {
            id: "qr-graph-scc-1",
            type: "Comparison",
            question: "What structural graph always emerges when you contract every SCC of ANY directed graph into a single super-vertex?",
            answer: "A **Directed Acyclic Graph (DAG)** (called the *Condensation Graph*).",
            explanation: "Any cycle between two super-vertices would merge them into a single larger SCC."
          },
          {
            id: "qr-graph-scc-2",
            type: "Technical",
            question: "In Tarjan's SCC algorithm, what bug occurs if you update `low[u] = min(low[u], tin[v])` for an already-visited neighbor `v` without checking `onStack[v]`?",
            answer: "A **Cross edge** to an already-finished separate SCC lowers `low[u]` falsely, merging two distinct SCCs into one!",
            explanation: "Only active `onStack` ancestors belong to a potential shared cycle."
          }
        ]
      },
      {
        id: "dsa-graph-bridges-articulation",
        title: "Bridges & Articulation Points (Tarjan's Low-Link DFS)",
        difficulty: "Advanced",
        estimatedReadMins: 7,
        subtopic: "Advanced Graph Connectivity",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "In an undirected graph, a **Bridge** (cut-edge) is an edge whose removal disconnects the graph (increases connected components), and an **Articulation Point** (cut-vertex) is a vertex whose removal disconnects the graph—both found in **$O(V + E)$** via **Tarjan's `tin`/`low` DFS**.",
        whyItExists:
          "Critical single points of failure in telecommunications cables (Bridges) and power substations / network routers (Articulation Points) identify exactly where adding one redundant link eliminates catastrophic network splits.",
        howItWorks:
          "- **Discovery (`tin[u]`) & Low-Link (`low[u]`)**: `tin[u]` is DFS entry time; `low[u]` is the earliest `tin` reachable from `u`'s subtree using at most one back-edge (ignoring direct `parent`!).\n- **Bridge Condition (`u -> v`)**: Tree edge `(u, v)` is a Bridge iff **`low[v] > tin[u]`** (no back-edge from `v`'s subtree can bypass `(u, v)` up to `u` or higher!).\n- **Articulation Point Condition**: (1) **Non-root `u`** is an AP iff it has some child `v` with **`low[v] >= tin[u]`**; (2) **DFS Root** is an AP iff it has **`>= 2` DFS tree children**!",
        keyDetails: [
          "**Strict `>` vs `>=`**: Bridges require **`low[v] > tin[u]`** (if `low[v] == tin[u]`, a back-edge reaches `u` itself, saving connectivity when `(u,v)` is cut); Articulation Points require **`low[v] >= tin[u]`** (cutting vertex `u` ALSO destroys back-edges landing on `u`!).",
          "**Root Trap**: Never test `low[v] >= tin[root]` for the DFS root—a root with 1 child has `low[v] >= 1` yet removing it leaves a single connected component!"
        ],
        workedExample: {
          title: "Finding Bridge (2, 3) & Articulation Points {2, 3} on Triangle + Tail",
          scenario: "Triangle {0, 1, 2} attached via edge (2, 3) to edge (3, 4).",
          expectedOutcome: "DFS from 0: tin=[1,2,3,4,5]. Triangle back-edge 2->0 sets low[2]=1, low[1]=1, low[0]=1 -> no bridges inside triangle! Edge (2,3) has low[3]=4 > tin[2]=3 -> BRIDGE (2,3) and AP 2! Edge (3,4) has low[4]=5 > tin[3]=4 -> BRIDGE (3,4) and AP 3!"
        },
        visual: {
          title: "Tarjan Low-Link: Bridges (2-3, 3-4) & Articulation Points (2, 3)",
          caption: "Back-edge 2->0 lowers low[2]=1 (< tin[2]=3), keeping {0,1,2} 2-edge-connected; edges 2-3 and 3-4 fail low[v] > tin[u].",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 215,
            nodes: [
              { id: "0", x: 85, y: 60, label: "0", sub: "tin=1,low=1", highlight: "accent" },
              { id: "1", x: 85, y: 165, label: "1", sub: "tin=2,low=1", highlight: "accent" },
              { id: "2", x: 215, y: 112, label: "2 (AP)", sub: "tin=3,low=1", highlight: "warn" },
              { id: "3", x: 345, y: 112, label: "3 (AP)", sub: "tin=4,low=4", highlight: "warn" },
              { id: "4", x: 455, y: 112, label: "4", sub: "tin=5,low=5", highlight: "success" }
            ],
            edges: [
              { from: "0", to: "1" },
              { from: "1", to: "2" },
              { from: "2", to: "0", weight: "back", dashed: true },
              { from: "2", to: "3", weight: "BRIDGE", highlight: true },
              { from: "3", to: "4", weight: "BRIDGE", highlight: true }
            ]
          },
          components: [
            { label: "Cycle {0,1,2}", desc: "Back-edge 2->0 drops low[2]=1, so neither 0-1, 1-2, nor 2-0 is a bridge." },
            { label: "Bridges (2-3, 3-4)", desc: "low[3]=4 > tin[2]=3 and low[4]=5 > tin[3]=4." },
            { label: "Articulation Points (2, 3)", desc: "Removing vertex 2 or vertex 3 splits the graph." }
          ],
          walkthroughSteps: [
            "DFS visits `0 -> 1 -> 2`; back-edge `2 -> 0` updates `low[2] = min(3, tin[0]) = 1`.",
            "From `2`, descend to `3 -> 4`: leaf `4` returns `low[4]=5 > tin[3]=4`, flagging bridge `(3,4)` and AP `3`.",
            "Back at `2`, `low[3]=4 > tin[2]=3` flags bridge `(2,3)` and AP `2`; root `0` has only 1 tree child (`1`), so `0` is NOT an AP."
          ]
        },
        examples: [
          {
            title: "Tarjan's Bridges & Articulation Points in C++",
            description: "Finds all bridges and cut-vertices in one O(V + E) DFS pass.",
            language: "cpp",
            code: `void dfsTarjan(int u, int p, int& timer,
               const std::vector<std::vector<int>>& adj,
               std::vector<int>& tin, std::vector<int>& low,
               std::vector<bool>& isAP, std::vector<std::pair<int,int>>& bridges) {
    tin[u] = low[u] = ++timer;
    int children = 0;
    for (int v : adj[u]) {
        if (v == p) continue;
        if (tin[v] != 0) {
            low[u] = std::min(low[u], tin[v]); // back-edge
        } else {
            children++;
            dfsTarjan(v, u, timer, adj, tin, low, isAP, bridges);
            low[u] = std::min(low[u], low[v]);
            if (low[v] > tin[u]) bridges.push_back({u, v});
            if (p != -1 && low[v] >= tin[u]) isAP[u] = true;
        }
    }
    if (p == -1 && children > 1) isAP[u] = true;
}`,
            output: `Bridges: (3,4), (2,3); Articulation Points: {2, 3}`
          }
        ],
        complexity: {
          timeWorst: "O(V + E)",
          space: "O(V)"
        },
        prosCons: {
          advantages: ["Finds all bridges and cut-vertices in a single O(V + E) DFS pass instead of O(E*(V+E)) naive edge removal"],
          disadvantages: ["Parallel multi-edges require skipping only ONE instance of parent `p` (track edge ID instead of `v == p`)"],
          useCases: ["Critical Network Links (LeetCode 1192)", "Biconnected Components", "Fault-tolerant network topology"]
        },
        examPoints: [
          "Bridge check uses **strict** `low[v] > tin[u]`; Articulation Point (non-root) uses **`low[v] >= tin[u]`**; DFS Root AP uses **`children > 1`**.",
          "If a graph has parallel edges between `u` and `v`, a double edge `(u, v)` is NEVER a bridge—pass `parentEdgeId` instead of `parentVertex`!"
        ],
        relatedConceptIds: ["dsa-graph-scc", "dsa-graph-dfs", "dsa-graph-connected"],
        quickRevision: [
          {
            id: "qr-graph-br-1",
            type: "Comparison",
            question: "Why does the Bridge condition use `low[v] > tin[u]` whereas the Articulation Point condition uses `low[v] >= tin[u]`?",
            answer: "If `low[v] == tin[u]`, a back-edge from `v`'s subtree lands on `u`—so removing **edge `(u, v)`** keeps `v` connected to `u` (not a bridge), whereas removing **vertex `u`** destroys that back-edge too (making `u` an articulation point)!",
            explanation: "Vertex removal deletes all incident back-edges touching `u`."
          },
          {
            id: "qr-graph-br-2",
            type: "Technical",
            question: "Why must the DFS root use a special `children > 1` rule instead of `low[v] >= tin[root]` for Articulation Points?",
            answer: "Because `tin[root] = 1` is the minimum timestamp possible, EVERY child `v` satisfies `low[v] >= 1`; a root with only 1 DFS child is simply an endpoint leaf of the DFS tree, not a cut-vertex!",
            explanation: "A root disconnects the graph iff it branches into 2 or more independent DFS subtrees."
          }
        ]
      }
    ]
  }
];
