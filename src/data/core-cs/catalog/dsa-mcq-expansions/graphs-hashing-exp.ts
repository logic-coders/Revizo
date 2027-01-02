import type { CoreCSRevisionQuestion } from "@/types/core-cs";

export const DSA_GRAPHS_HASHING_EXPANSIONS: Record<string, CoreCSRevisionQuestion[]> = {
  "dsa-graph-intro": [
    {
      id: "exp-graph-intro-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "How does a tree fundamentally differ from a general graph G = (V, E)?",
      options: [
        "A tree is a connected acyclic undirected graph with exactly |V| - 1 edges",
        "A tree can contain self-loops as long as it has no parallel edges",
        "A tree must always have a directed root with in-degree 1",
        "A tree cannot have vertices of degree greater than 2",
      ],
      correctOptionIndex: 0,
      answer: "A tree is a connected acyclic undirected graph with exactly |V| - 1 edges",
      explanation:
        "Every tree is a specialized graph that is connected and acyclic, which forces |E| = |V| - 1; general trees may have any branching factor and no self-loops.",
    },
    {
      id: "exp-graph-intro-4",
      type: "Scenario",
      difficulty: "Beginner",
      question: "Which real-world problem is naturally modeled as a graph rather than a linear or hierarchical structure?",
      options: [
        "Airline flight routes between cities with multiple layover options",
        "Undo history of text edits in a single-user document",
        "Serving print jobs strictly in arrival order",
        "Evaluating a postfix arithmetic expression",
      ],
      correctOptionIndex: 0,
      answer: "Airline flight routes between cities with multiple layover options",
      explanation:
        "Flight networks have arbitrary many-to-many connections and cycles, which require a graph; undo history, print queues, and postfix evaluation use stacks or queues.",
    },
    {
      id: "exp-graph-intro-5",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What defines a simple graph in standard graph theory?",
      options: [
        "An unweighted graph with no self-loops and no parallel (multiple) edges",
        "A graph whose adjacency matrix contains only 0s above the main diagonal",
        "A graph where every vertex has degree at most 2",
        "A graph that can be drawn in the plane without edge crossings",
      ],
      correctOptionIndex: 0,
      answer: "An unweighted graph with no self-loops and no parallel (multiple) edges",
      explanation:
        "A simple graph forbids both self-loops (edge from v to v) and multiple edges between the same pair of vertices.",
    },
    {
      id: "exp-graph-intro-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "Which statement accurately compares sparse and dense graphs on V vertices?",
      options: [
        "A sparse graph has |E| = O(|V|), whereas a dense graph has |E| = Theta(|V|^2)",
        "A sparse graph is always disconnected, whereas a dense graph is always complete",
        "A sparse graph cannot have cycles, whereas a dense graph always has cycles",
        "A sparse graph requires an adjacency matrix, whereas a dense graph requires an edge list",
      ],
      correctOptionIndex: 0,
      answer: "A sparse graph has |E| = O(|V|), whereas a dense graph has |E| = Theta(|V|^2)",
      explanation:
        "Sparsity measures edge count relative to the maximum possible |V|^2: sparse graphs have |E| << |V|^2 (typically O(|V|) or O(|V| log |V|)), while dense graphs approach |V|^2.",
    },
  ],

  "dsa-graph-vertices-edges": [
    {
      id: "exp-graph-ve-3",
      type: "Numerical",
      difficulty: "Beginner",
      question: "By the Handshaking Lemma, if an undirected graph has 14 edges, what is the sum of the degrees of all its vertices?",
      options: ["28", "14", "7", "56"],
      correctOptionIndex: 0,
      answer: "28",
      explanation:
        "The Handshaking Lemma states that sum(deg(v)) = 2|E| because each edge contributes 1 to the degree of each of its two endpoints, giving 2 * 14 = 28.",
    },
    {
      id: "exp-graph-ve-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "Which degree sequence is impossible for any simple undirected graph?",
      options: [
        "(3, 3, 2, 1)",
        "(3, 2, 2, 1)",
        "(2, 2, 2, 2)",
        "(3, 3, 3, 3)",
      ],
      correctOptionIndex: 0,
      answer: "(3, 3, 2, 1)",
      explanation:
        "The sum of degrees in (3, 3, 2, 1) is 9, which is odd. By the Handshaking Lemma, the sum of degrees must be even, and the number of odd-degree vertices must be even.",
    },
    {
      id: "exp-graph-ve-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "A simple undirected graph has 21 edges and every vertex has degree at least 3. What is the maximum possible number of vertices in this graph?",
      options: ["14", "15", "21", "7"],
      correctOptionIndex: 0,
      answer: "14",
      explanation:
        "By the Handshaking Lemma, 3|V| <= sum(deg(v)) = 2|E| = 42, so |V| <= 42 / 3 = 14.",
    },
    {
      id: "exp-graph-ve-6",
      type: "Technical",
      difficulty: "Beginner",
      question: "If a vertex v in an undirected graph has degree 0, what is it called?",
      options: [
        "An isolated vertex",
        "A pendant vertex",
        "A sink vertex",
        "An articulation point",
      ],
      correctOptionIndex: 0,
      answer: "An isolated vertex",
      explanation:
        "A vertex with degree 0 has no incident edges and is called an isolated vertex; a vertex of degree 1 is a pendant (or leaf) vertex.",
    },
  ],

  "dsa-graph-directed": [
    {
      id: "exp-graph-dir-3",
      type: "Numerical",
      difficulty: "Beginner",
      question: "In a directed graph G = (V, E) with 9 edges, what is the relationship between total in-degree and total out-degree?",
      options: [
        "Sum of in-degrees = Sum of out-degrees = 9",
        "Sum of in-degrees + Sum of out-degrees = 9",
        "Sum of in-degrees = 18 and Sum of out-degrees = 9",
        "They are equal only if G is acyclic",
      ],
      correctOptionIndex: 0,
      answer: "Sum of in-degrees = Sum of out-degrees = 9",
      explanation:
        "Every directed edge (u, v) adds 1 to out-deg(u) and 1 to in-deg(v), so both sums equal |E| = 9.",
    },
    {
      id: "exp-graph-dir-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "What is the maximum number of directed edges in a simple directed graph with n vertices (no self-loops, at most one edge per ordered pair)?",
      options: ["n(n - 1)", "n(n - 1) / 2", "n^2", "2^n - 1"],
      correctOptionIndex: 0,
      answer: "n(n - 1)",
      explanation:
        "Each of the n vertices can have a directed edge to any of the other n - 1 vertices, giving n(n - 1) ordered pairs.",
    },
    {
      id: "exp-graph-dir-5",
      type: "Scenario",
      difficulty: "Beginner",
      question: "In a directed graph representing web pages and hyperlinks, what does a vertex with out-degree 0 and positive in-degree represent?",
      options: [
        "A sink page (dead-end page with no outgoing links)",
        "A source page with no incoming links",
        "An isolated page with no links at all",
        "A strongly connected hub",
      ],
      correctOptionIndex: 0,
      answer: "A sink page (dead-end page with no outgoing links)",
      explanation:
        "A vertex with out-degree 0 is a sink; a vertex with in-degree 0 is a source.",
    },
    {
      id: "exp-graph-dir-6",
      type: "Technical",
      difficulty: "Intermediate",
      question: "In the adjacency matrix A of a directed graph, how is the out-degree of vertex i computed?",
      options: [
        "Sum of entries in row i",
        "Sum of entries in column i",
        "Number of non-zero entries on the main diagonal",
        "Maximum entry in row i",
      ],
      correctOptionIndex: 0,
      answer: "Sum of entries in row i",
      explanation:
        "Conventionally A[i][j] = 1 iff edge i -> j exists, so row i lists outgoing edges (out-degree) and column j lists incoming edges (in-degree).",
    },
  ],

  "dsa-graph-undirected": [
    {
      id: "exp-graph-undir-3",
      type: "Technical",
      difficulty: "Beginner",
      question: "What property holds for the adjacency matrix A of any undirected graph?",
      options: [
        "A is symmetric (A = A^T)",
        "A is strictly upper triangular",
        "Every row sum is equal to 2",
        "A is always invertible",
      ],
      correctOptionIndex: 0,
      answer: "A is symmetric (A = A^T)",
      explanation:
        "Because an undirected edge {u, v} is bidirectional, A[u][v] = A[v][u] for all u, v, making the matrix symmetric.",
    },
    {
      id: "exp-graph-undir-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "How does representing an undirected graph in an adjacency list differ from a directed graph with the same number of edges |E|?",
      options: [
        "Each undirected edge {u, v} appears twice (in adj[u] and adj[v]), totaling 2|E| list nodes",
        "Each undirected edge appears once in whichever vertex has the smaller index",
        "Undirected graphs require O(|V|^2) list nodes regardless of |E|",
        "Directed graphs always store 2|E| list nodes while undirected graphs store |E|",
      ],
      correctOptionIndex: 0,
      answer: "Each undirected edge {u, v} appears twice (in adj[u] and adj[v]), totaling 2|E| list nodes",
      explanation:
        "To allow traversal from either endpoint, {u, v} is stored in both u's and v's adjacency lists, so total list entries equal sum(deg(v)) = 2|E|.",
    },
    {
      id: "exp-graph-undir-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "In an undirected graph, when is a vertex u reachable from vertex v?",
      options: [
        "If and only if v is also reachable from u (reachability is an equivalence relation)",
        "Only if deg(u) >= deg(v)",
        "Only when the graph is bipartite",
        "Only if there is a direct edge (v, u)",
      ],
      correctOptionIndex: 0,
      answer: "If and only if v is also reachable from u (reachability is an equivalence relation)",
      explanation:
        "Any path from v to u in an undirected graph can be traversed in reverse from u to v, making reachability symmetric, reflexive, and transitive.",
    },
    {
      id: "exp-graph-undir-6",
      type: "Numerical",
      difficulty: "Beginner",
      question: "A simple undirected graph has 6 vertices. What is the maximum degree any single vertex can have?",
      options: ["5", "6", "12", "15"],
      correctOptionIndex: 0,
      answer: "5",
      explanation:
        "In a simple graph (no self-loops or parallel edges), a vertex can connect to at most the other |V| - 1 = 5 vertices.",
    },
  ],

  "dsa-graph-weighted": [
    {
      id: "exp-graph-wt-3",
      type: "Scenario",
      difficulty: "Beginner",
      question: "When modeling road networks to find the fastest route between two cities, what should the edge weights represent?",
      options: [
        "Travel time (or distance/cost) along each road segment",
        "The degree of the starting intersection",
        "The number of vertices along the entire graph",
        "A constant value of 1 for every road",
      ],
      correctOptionIndex: 0,
      answer: "Travel time (or distance/cost) along each road segment",
      explanation:
        "Edge weights encode traversal cost such as travel time, distance, or toll, allowing shortest-path algorithms to minimize total cost.",
    },
    {
      id: "exp-graph-wt-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "In an adjacency matrix for a weighted graph, how is the absence of an edge between vertices u and v typically represented?",
      options: [
        "With infinity (INF) or a sentinel value outside valid weights, rather than 0 if 0 is a valid weight",
        "Always with 0, even when edge weights can be 0 or negative",
        "By deleting row u from the matrix",
        "With -1, regardless of whether negative weights exist",
      ],
      correctOptionIndex: 0,
      answer: "With infinity (INF) or a sentinel value outside valid weights, rather than 0 if 0 is a valid weight",
      explanation:
        "Using INF (or null/None) distinguishes a missing edge from a zero-weight or negative-weight edge during relaxation.",
    },
    {
      id: "exp-graph-wt-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "Why does standard BFS fail to find minimum-cost paths in a general weighted graph with positive integer weights?",
      options: [
        "BFS minimizes the number of edges (hops), not the sum of edge weights",
        "BFS cannot visit graphs that contain cycles",
        "BFS requires negative edge weights to terminate",
        "BFS runs in O(V^3) time on weighted graphs",
      ],
      correctOptionIndex: 0,
      answer: "BFS minimizes the number of edges (hops), not the sum of edge weights",
      explanation:
        "A path with more edges can have a smaller total weight than a 1-edge path; Dijkstra's algorithm or Bellman-Ford is needed instead.",
    },
    {
      id: "exp-graph-wt-6",
      type: "Multi-Concept",
      difficulty: "Advanced",
      question: "If every edge weight w in a connected undirected graph is strictly positive and we add a constant c > 0 to every edge weight, what happens to the Minimum Spanning Tree (MST) and shortest paths?",
      options: [
        "The MST remains unchanged, while shortest paths between two vertices may change",
        "Both the MST and all shortest paths remain unchanged",
        "Shortest paths remain unchanged, while the MST may change",
        "Both the MST and all shortest paths always change",
      ],
      correctOptionIndex: 0,
      answer: "The MST remains unchanged, while shortest paths between two vertices may change",
      explanation:
        "Every spanning tree has |V| - 1 edges, so adding c increases every spanning tree's weight by c(|V| - 1), preserving relative order. Shortest paths can have different hop counts, so adding c penalizes paths with more edges.",
    },
  ],

  "dsa-graph-unweighted": [
    {
      id: "exp-graph-unwt-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "An unweighted graph can be viewed as a special case of a weighted graph where:",
      options: [
        "Every edge has an identical unit weight (typically 1)",
        "Every edge has weight 0",
        "Edge weights are assigned randomly at runtime",
        "Only edges incident to the source have weight 1",
      ],
      correctOptionIndex: 0,
      answer: "Every edge has an identical unit weight (typically 1)",
      explanation:
        "Assigning unit weight 1 to every edge makes total path weight equal to the number of edges (hop count).",
    },
    {
      id: "exp-graph-unwt-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "For finding single-source shortest paths in an unweighted graph, why is BFS preferred over Dijkstra's algorithm?",
      options: [
        "BFS runs in O(V + E) time without priority-queue overhead, whereas Dijkstra takes O((V + E) log V)",
        "Dijkstra's algorithm does not work on unweighted graphs",
        "BFS uses O(1) auxiliary space while Dijkstra uses O(V^2)",
        "BFS can handle negative cycles while Dijkstra cannot",
      ],
      correctOptionIndex: 0,
      answer: "BFS runs in O(V + E) time without priority-queue overhead, whereas Dijkstra takes O((V + E) log V)",
      explanation:
        "With unit weights, a FIFO queue naturally processes vertices in non-decreasing distance order in O(V + E) time, avoiding binary heap operations.",
    },
    {
      id: "exp-graph-unwt-5",
      type: "Numerical",
      difficulty: "Beginner",
      question: "In an unweighted graph, if the shortest path from s to t has 4 edges and from t to u has 3 edges, what is guaranteed about the shortest-path distance d(s, u)?",
      options: [
        "d(s, u) <= 7",
        "d(s, u) = 7",
        "d(s, u) >= 7",
        "d(s, u) = 1",
      ],
      correctOptionIndex: 0,
      answer: "d(s, u) <= 7",
      explanation:
        "By the triangle inequality for shortest paths, concatenating the s-to-t and t-to-u paths gives a valid path of length 7, so the shortest path is at most 7.",
    },
    {
      id: "exp-graph-unwt-6",
      type: "Technical",
      difficulty: "Intermediate",
      question: "In a 0-1 weighted graph (edge weights are only 0 or 1), which modification to BFS finds shortest paths in O(V + E) time?",
      options: [
        "0-1 BFS using a double-ended queue (deque): push weight-0 neighbors to front and weight-1 neighbors to back",
        "Standard BFS using a stack instead of a queue",
        "Running DFS twice from the source vertex",
        "Replacing all 0-weight edges with 1-weight edges",
      ],
      correctOptionIndex: 0,
      answer: "0-1 BFS using a double-ended queue (deque): push weight-0 neighbors to front and weight-1 neighbors to back",
      explanation:
        "0-1 BFS maintains the monotonic distance invariant on the deque by prepending 0-cost relaxations and appending 1-cost relaxations in O(V + E) time.",
    },
  ],

  "dsa-graph-cyclic": [
    {
      id: "exp-graph-cyc-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "What is the minimum number of edges required to form a cycle in a simple undirected graph?",
      options: ["3", "2", "1", "4"],
      correctOptionIndex: 0,
      answer: "3",
      explanation:
        "In a simple undirected graph (no self-loops or parallel edges), at least 3 distinct vertices and 3 edges (a triangle) are needed to form a cycle.",
    },
    {
      id: "exp-graph-cyc-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "A simple undirected graph has 10 vertices and 10 edges. Which statement must be true?",
      options: [
        "The graph contains at least one cycle",
        "The graph is guaranteed to be connected",
        "The graph is bipartite",
        "Every vertex has degree 2",
      ],
      correctOptionIndex: 0,
      answer: "The graph contains at least one cycle",
      explanation:
        "An acyclic undirected graph (forest) on n vertices has at most n - 1 edges. With 10 vertices and 10 > 9 edges, at least one cycle must exist.",
    },
    {
      id: "exp-graph-cyc-5",
      type: "Technical",
      difficulty: "Intermediate",
      question: "In a directed graph, what is the minimum length of a cycle if parallel edges are disallowed but self-loops are disallowed as well?",
      options: ["2 (a pair of antiparallel edges u -> v and v -> u)", "3", "1", "4"],
      correctOptionIndex: 0,
      answer: "2 (a pair of antiparallel edges u -> v and v -> u)",
      explanation:
        "Without self-loops, a 2-cycle u -> v -> u is the shortest possible directed cycle.",
    },
    {
      id: "exp-graph-cyc-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question: "Why can a cyclic directed graph NOT have a topological ordering?",
      options: [
        "Every vertex on a directed cycle precedes itself transitively, violating the linear order requirement",
        "Cyclic graphs have an infinite number of vertices",
        "Topological sort only works on undirected graphs",
        "Cyclic graphs always have negative edge weights",
      ],
      correctOptionIndex: 0,
      answer: "Every vertex on a directed cycle precedes itself transitively, violating the linear order requirement",
      explanation:
        "If u -> v -> ... -> u is a cycle, no linear ordering can place every vertex strictly before all its outgoing neighbors.",
    },
  ],

  "dsa-graph-acyclic": [
    {
      id: "exp-graph-acyc-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "What is an undirected acyclic graph (not necessarily connected) called?",
      options: ["A forest", "A DAG", "A complete graph", "A bipartite mesh"],
      correctOptionIndex: 0,
      answer: "A forest",
      explanation:
        "A forest is an undirected graph with no cycles; each of its connected components is a tree.",
    },
    {
      id: "exp-graph-acyc-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "A forest has 15 vertices and 4 connected components. How many edges does it have?",
      options: ["11", "14", "12", "19"],
      correctOptionIndex: 0,
      answer: "11",
      explanation:
        "A forest with |V| vertices and k connected components has exactly |V| - k = 15 - 4 = 11 edges.",
    },
    {
      id: "exp-graph-acyc-5",
      type: "Technical",
      difficulty: "Intermediate",
      question: "Which property is guaranteed for every non-empty finite Directed Acyclic Graph (DAG)?",
      options: [
        "It has at least one vertex with in-degree 0 and at least one vertex with out-degree 0",
        "It has at most |V| - 1 edges",
        "It has a unique topological ordering",
        "Its underlying undirected graph is also acyclic",
      ],
      correctOptionIndex: 0,
      answer: "It has at least one vertex with in-degree 0 and at least one vertex with out-degree 0",
      explanation:
        "Following incoming (or outgoing) edges backward (or forward) in a finite graph without cycles must terminate at a source (in-degree 0) or sink (out-degree 0). Note a DAG can have up to n(n-1)/2 edges.",
    },
    {
      id: "exp-graph-acyc-6",
      type: "Multi-Concept",
      difficulty: "Advanced",
      question: "How fast can single-source shortest paths be computed in a weighted DAG (even with negative edge weights)?",
      options: [
        "O(V + E) by relaxing edges in topological order",
        "O(V * E) using Bellman-Ford only",
        "O((V + E) log V) using Dijkstra only",
        "O(V^3) using Floyd-Warshall only",
      ],
      correctOptionIndex: 0,
      answer: "O(V + E) by relaxing edges in topological order",
      explanation:
        "Because a DAG has no cycles, relaxing outgoing edges of vertices in topological order visits every predecessor before its successors in O(V + E) time, handling negative weights safely.",
    },
  ],

  "dsa-graph-connected": [
    {
      id: "exp-graph-conn-3",
      type: "Numerical",
      difficulty: "Beginner",
      question: "What is the minimum number of edges required for an undirected graph with n >= 1 vertices to be connected?",
      options: ["n - 1", "n", "n(n - 1) / 2", "n / 2"],
      correctOptionIndex: 0,
      answer: "n - 1",
      explanation:
        "A spanning tree connects all n vertices using the minimum possible n - 1 edges.",
    },
    {
      id: "exp-graph-conn-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "How do you check whether an undirected graph G = (V, E) is connected using BFS or DFS?",
      options: [
        "Run BFS/DFS from any single vertex and verify that all |V| vertices are visited",
        "Check that every vertex has degree at least 1",
        "Verify that |E| >= |V| - 1",
        "Run BFS from every vertex and check that no cycles exist",
      ],
      correctOptionIndex: 0,
      answer: "Run BFS/DFS from any single vertex and verify that all |V| vertices are visited",
      explanation:
        "In an undirected graph, reachability is symmetric; if all |V| vertices are reachable from one arbitrary start vertex, every pair is mutually reachable. Having deg >= 1 or |E| >= |V|-1 alone does not guarantee connectivity.",
    },
    {
      id: "exp-graph-conn-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "What is the difference between a strongly connected and a weakly connected directed graph?",
      options: [
        "Strongly connected requires a directed path between every ordered pair (u, v); weakly connected only requires the underlying undirected graph to be connected",
        "Weakly connected allows cycles while strongly connected forbids cycles",
        "Strongly connected graphs must be complete, while weakly connected graphs are trees",
        "Weakly connected means every vertex has in-degree >= 1",
      ],
      correctOptionIndex: 0,
      answer: "Strongly connected requires a directed path between every ordered pair (u, v); weakly connected only requires the underlying undirected graph to be connected",
      explanation:
        "Strong connectivity respects edge directions in both directions (u ~> v and v ~> u); weak connectivity ignores edge directions.",
    },
    {
      id: "exp-graph-conn-6",
      type: "Conceptual",
      difficulty: "Advanced",
      question: "If a simple undirected graph with n vertices has minimum degree delta(G) >= (n - 1) / 2, what can be concluded?",
      options: [
        "The graph is guaranteed to be connected",
        "The graph is guaranteed to be a tree",
        "The graph is guaranteed to be bipartite",
        "The graph has an Eulerian circuit",
      ],
      correctOptionIndex: 0,
      answer: "The graph is guaranteed to be connected",
      explanation:
        "If G were disconnected, the smallest component would have at most n/2 vertices, so a vertex in it could have degree at most n/2 - 1 < (n - 1)/2, a contradiction.",
    },
  ],

  "dsa-graph-disconnected": [
    {
      id: "exp-graph-disconn-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "What is the maximum number of edges a simple disconnected undirected graph on n vertices can have?",
      options: [
        "(n - 1)(n - 2) / 2",
        "n(n - 1) / 2 - 1",
        "n - 2",
        "(n / 2)^2",
      ],
      correctOptionIndex: 0,
      answer: "(n - 1)(n - 2) / 2",
      explanation:
        "To maximize edges while staying disconnected, form a complete graph K_{n-1} on n - 1 vertices and leave 1 isolated vertex, yielding (n - 1)(n - 2)/2 edges.",
    },
    {
      id: "exp-graph-disconn-4",
      type: "Technical",
      difficulty: "Beginner",
      question: "How does a standard DFS or BFS traversal count the number of connected components in an undirected graph?",
      options: [
        "Iterate over all vertices; each time an unvisited vertex is found, increment the component counter and start a new BFS/DFS",
        "Run BFS once from vertex 0 and count the number of leaf nodes",
        "Count the number of vertices with degree 0",
        "Divide |V| by the maximum degree",
      ],
      correctOptionIndex: 0,
      answer: "Iterate over all vertices; each time an unvisited vertex is found, increment the component counter and start a new BFS/DFS",
      explanation:
        "Each BFS/DFS call marks an entire connected component as visited, so the number of outer-loop launches equals the number of connected components.",
    },
    {
      id: "exp-graph-disconn-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question: "What happens if you run Kruskal's algorithm on a disconnected weighted undirected graph?",
      options: [
        "It produces a Minimum Spanning Forest (one MST per connected component) with |V| - k edges for k components",
        "It enters an infinite loop",
        "It throws away all edges and returns an empty graph",
        "It adds artificial edges of weight 0 to connect components",
      ],
      correctOptionIndex: 0,
      answer: "It produces a Minimum Spanning Forest (one MST per connected component) with |V| - k edges for k components",
      explanation:
        "Kruskal's algorithm greedily adds minimum-weight non-cycle edges across all components, naturally yielding a Minimum Spanning Forest.",
    },
    {
      id: "exp-graph-disconn-6",
      type: "Debugging",
      difficulty: "Beginner",
      question: "A student writes `dfs(0)` to check if an undirected graph has a cycle and misses a cycle in a disconnected component. What is the fix?",
      options: [
        "Loop over every vertex v from 0 to V - 1 and call dfs(v) whenever v is not yet visited",
        "Replace DFS with BFS starting at vertex 0",
        "Sort the adjacency list of vertex 0",
        "Start DFS from vertex V - 1 instead of 0",
      ],
      correctOptionIndex: 0,
      answer: "Loop over every vertex v from 0 to V - 1 and call dfs(v) whenever v is not yet visited",
      explanation:
        "A single traversal from vertex 0 only explores component(0); an outer loop over all unvisited vertices ensures every component is checked.",
    },
  ],

  "dsa-graph-complete": [
    {
      id: "exp-graph-comp-3",
      type: "Numerical",
      difficulty: "Beginner",
      question: "How many edges does a complete undirected simple graph K_8 have?",
      options: ["28", "56", "64", "32"],
      correctOptionIndex: 0,
      answer: "28",
      explanation:
        "A complete graph K_n has n(n - 1)/2 edges. For n = 8, 8 * 7 / 2 = 28 edges.",
    },
    {
      id: "exp-graph-comp-4",
      type: "Technical",
      difficulty: "Beginner",
      question: "In a complete graph K_n (n >= 1), what is the degree of every vertex?",
      options: ["n - 1", "n", "n / 2", "2n - 2"],
      correctOptionIndex: 0,
      answer: "n - 1",
      explanation:
        "Every vertex in K_n is adjacent to all other n - 1 vertices, making K_n an (n - 1)-regular graph.",
    },
    {
      id: "exp-graph-comp-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "For which values of n is the complete graph K_n planar (drawable without edge crossings)?",
      options: [
        "n <= 4",
        "n <= 5",
        "n <= 3 only",
        "All n >= 1",
      ],
      correctOptionIndex: 0,
      answer: "n <= 4",
      explanation:
        "By Kuratowski's theorem, K_5 is non-planar (it violates |E| <= 3|V| - 6 since 10 > 9), whereas K_1 through K_4 are planar.",
    },
    {
      id: "exp-graph-comp-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "What is the chromatic number (minimum colors needed to color vertices so no two adjacent vertices share a color) of K_n?",
      options: ["n", "n - 1", "2", "ceil(n / 2)"],
      correctOptionIndex: 0,
      answer: "n",
      explanation:
        "Since every pair of vertices in K_n is connected by an edge, all n vertices must receive distinct colors.",
    },
  ],

  "dsa-graph-bipartite": [
    {
      id: "exp-graph-bip-3",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "Which structural characterization is both necessary and sufficient for an undirected graph to be bipartite?",
      options: [
        "The graph contains no odd-length cycles",
        "The graph contains no cycles at all",
        "Every vertex has even degree",
        "The graph is disconnected",
      ],
      correctOptionIndex: 0,
      answer: "The graph contains no odd-length cycles",
      explanation:
        "A graph is 2-colorable (bipartite) if and only if it has no odd-length cycle (even cycles and trees are bipartite).",
    },
    {
      id: "exp-graph-bip-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "How many edges does the complete bipartite graph K_{4,5} have?",
      options: ["20", "9", "36", "40"],
      correctOptionIndex: 0,
      answer: "20",
      explanation:
        "In K_{m,n}, every vertex in the m-set connects to every vertex in the n-set, giving m * n = 4 * 5 = 20 edges.",
    },
    {
      id: "exp-graph-bip-5",
      type: "Technical",
      difficulty: "Intermediate",
      question: "How can you test whether a graph G = (V, E) is bipartite in O(V + E) time?",
      options: [
        "Run BFS/DFS and attempt 2-coloring; if any edge connects two vertices of the same color, it is not bipartite",
        "Check whether |E| <= |V| - 1",
        "Run Dijkstra's algorithm and check if all distances are even",
        "Check if the adjacency matrix is upper triangular",
      ],
      correctOptionIndex: 0,
      answer: "Run BFS/DFS and attempt 2-coloring; if any edge connects two vertices of the same color, it is not bipartite",
      explanation:
        "BFS/DFS 2-coloring assigns alternating colors across edges in each connected component in O(V + E) time; a same-color conflict proves an odd cycle.",
    },
    {
      id: "exp-graph-bip-6",
      type: "Numerical",
      difficulty: "Advanced",
      question: "What is the maximum number of edges in a simple bipartite graph on n vertices?",
      options: [
        "floor(n^2 / 4)",
        "n(n - 1) / 2",
        "n - 1",
        "2n - 4",
      ],
      correctOptionIndex: 0,
      answer: "floor(n^2 / 4)",
      explanation:
        "Partitioning n vertices into sizes a and n - a gives at most a(n - a) edges, maximized at a = floor(n/2), yielding floor(n^2 / 4) (Turan's theorem for K_3-free graphs).",
    },
  ],

  "dsa-graph-representation": [
    {
      id: "exp-graph-rep-3",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "Which operation is O(1) in an adjacency matrix but O(deg(u)) in an unsorted adjacency list?",
      options: [
        "Checking whether an edge (u, v) exists",
        "Iterating over all neighbors of vertex u",
        "Finding the total number of vertices",
        "Running DFS on a sparse graph",
      ],
      correctOptionIndex: 0,
      answer: "Checking whether an edge (u, v) exists",
      explanation:
        "An adjacency matrix checks A[u][v] in O(1) time, whereas an unsorted adjacency list must scan u's neighbors in O(deg(u)) time.",
    },
    {
      id: "exp-graph-rep-4",
      type: "Scenario",
      difficulty: "Beginner",
      question: "You have a graph with |V| = 100,000 vertices and |E| = 250,000 edges. Which representation is most appropriate?",
      options: [
        "Adjacency list, using O(V + E) memory",
        "Adjacency matrix, using O(V^2) memory",
        "Incidence matrix, using O(V * E) memory",
        "A 100,000 x 100,000 2D array of 64-bit integers",
      ],
      correctOptionIndex: 0,
      answer: "Adjacency list, using O(V + E) memory",
      explanation:
        "A |V| x |V| matrix for 100,000 vertices would need 10^10 entries (tens of GB), whereas an adjacency list stores only O(V + E) ~ 600,000 entries.",
    },
    {
      id: "exp-graph-rep-5",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What is the space complexity of an incidence matrix for a graph G = (V, E)?",
      options: ["O(|V| * |E|)", "O(|V|^2)", "O(|V| + |E|)", "O(|E|^2)"],
      correctOptionIndex: 0,
      answer: "O(|V| * |E|)",
      explanation:
        "An incidence matrix has |V| rows (vertices) and |E| columns (edges), requiring |V| * |E| entries.",
    },
    {
      id: "exp-graph-rep-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "When is an edge list representation preferred over both adjacency matrix and adjacency list?",
      options: [
        "In Kruskal's MST or Bellman-Ford where edges are sorted or iterated globally rather than queried per vertex",
        "When frequent O(1) edge-existence queries between arbitrary (u, v) are needed",
        "When running BFS from a single source on a dense graph",
        "When computing vertex degrees in O(1) without extra arrays",
      ],
      correctOptionIndex: 0,
      answer: "In Kruskal's MST or Bellman-Ford where edges are sorted or iterated globally rather than queried per vertex",
      explanation:
        "Kruskal's sorts all edges by weight and Bellman-Ford relaxes all edges |V| - 1 times, both of which iterate directly over an edge list.",
    },
  ],

  "dsa-graph-adj-matrix": [
    {
      id: "exp-graph-am-3",
      type: "Numerical",
      difficulty: "Beginner",
      question: "An adjacency matrix for an unweighted graph with 1,000 vertices stores 1 byte per cell. Approximately how much memory does it require?",
      options: ["1 MB", "1 KB", "1 GB", "8 MB"],
      correctOptionIndex: 0,
      answer: "1 MB",
      explanation:
        "1,000 * 1,000 * 1 byte = 1,000,000 bytes, which is approximately 1 MB.",
    },
    {
      id: "exp-graph-am-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What is the time complexity of BFS or DFS when the graph is represented using an adjacency matrix?",
      options: ["O(V^2)", "O(V + E)", "O(E log V)", "O(V log V)"],
      correctOptionIndex: 0,
      answer: "O(V^2)",
      explanation:
        "For each visited vertex, the algorithm must scan its entire row of length |V| to find neighbors, totaling O(V^2) regardless of |E|.",
    },
    {
      id: "exp-graph-am-5",
      type: "Multi-Concept",
      difficulty: "Advanced",
      question: "If A is the adjacency matrix of an unweighted graph, what does the entry (A^k)[i][j] represent?",
      options: [
        "The number of walks of length exactly k from vertex i to vertex j",
        "The shortest path distance between i and j if <= k",
        "Whether i and j are in the same strongly connected component",
        "The maximum flow between i and j",
      ],
      correctOptionIndex: 0,
      answer: "The number of walks of length exactly k from vertex i to vertex j",
      explanation:
        "By matrix multiplication induction, (A^k)[i][j] = sum_r (A^{k-1})[i][r] * A[r][j] counts all walks of exact length k from i to j.",
    },
    {
      id: "exp-graph-am-6",
      type: "Comparison",
      difficulty: "Beginner",
      question: "Which limitation makes a standard boolean adjacency matrix unsuitable for multigraphs?",
      options: [
        "A single boolean entry A[u][v] cannot distinguish multiple parallel edges unless replaced by an integer multiplicity count",
        "It cannot represent self-loops",
        "It cannot represent directed edges",
        "It always requires O(E^2) space",
      ],
      correctOptionIndex: 0,
      answer: "A single boolean entry A[u][v] cannot distinguish multiple parallel edges unless replaced by an integer multiplicity count",
      explanation:
        "A 0/1 matrix only records presence/absence; multigraphs require storing edge counts (or a list of weights per cell).",
    },
  ],

  "dsa-graph-adj-list": [
    {
      id: "exp-graph-al-3",
      type: "Technical",
      difficulty: "Beginner",
      question: "What is the space complexity of an adjacency list for a graph G = (V, E)?",
      options: ["O(V + E)", "O(V^2)", "O(E log V)", "O(V * E)"],
      correctOptionIndex: 0,
      answer: "O(V + E)",
      explanation:
        "It stores an array of |V| heads plus |E| nodes (directed) or 2|E| nodes (undirected), which is O(V + E).",
    },
    {
      id: "exp-graph-al-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "In an undirected graph with 50 vertices and 120 edges stored as an adjacency list, how many total neighbor entries exist across all 50 lists?",
      options: ["240", "120", "170", "2500"],
      correctOptionIndex: 0,
      answer: "240",
      explanation:
        "Each undirected edge is stored in both endpoints' lists, so total neighbor entries = 2|E| = 2 * 120 = 240.",
    },
    {
      id: "exp-graph-al-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "What is the time complexity of finding all incoming edges to a given vertex v in a directed graph stored only as an out-edge adjacency list?",
      options: ["O(V + E)", "O(in-deg(v))", "O(1)", "O(out-deg(v))"],
      correctOptionIndex: 0,
      answer: "O(V + E)",
      explanation:
        "Without a reverse adjacency list, you must scan every vertex's outgoing list across the entire graph to find edges ending at v, taking O(V + E) time.",
    },
    {
      id: "exp-graph-al-6",
      type: "Technical",
      difficulty: "Intermediate",
      question: "Which data structure is commonly used for each vertex's adjacency list in C++/Java/Python competitive programming for cache locality?",
      options: [
        "Dynamic array (vector / ArrayList / list)",
        "Doubly linked list with heap-allocated nodes",
        "Binary search tree",
        "Fixed-size 2D matrix",
      ],
      correctOptionIndex: 0,
      answer: "Dynamic array (vector / ArrayList / list)",
      explanation:
        "Contiguous dynamic arrays offer better CPU cache locality and lower per-edge memory overhead than pointer-based linked lists.",
    },
  ],

  "dsa-graph-edge-list": [
    {
      id: "exp-graph-el-3",
      type: "Technical",
      difficulty: "Beginner",
      question: "What does each element in a weighted graph's edge list store?",
      options: [
        "A tuple (u, v, w) representing source, destination, and edge weight",
        "The full shortest-path tree from u",
        "A boolean array of size |V|",
        "Only the degree of vertex u",
      ],
      correctOptionIndex: 0,
      answer: "A tuple (u, v, w) representing source, destination, and edge weight",
      explanation:
        "An edge list is a flat collection of edges, each storing its two endpoints (u, v) and optional weight w.",
    },
    {
      id: "exp-graph-el-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "What is the time complexity of finding all neighbors of a vertex u using only an unsorted edge list?",
      options: ["O(E)", "O(deg(u))", "O(1)", "O(V^2)"],
      correctOptionIndex: 0,
      answer: "O(E)",
      explanation:
        "Since edges are not indexed by vertex, scanning the entire edge list of size |E| is required to find those incident to u.",
    },
    {
      id: "exp-graph-el-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question: "Which pair of classic graph algorithms naturally operates directly on an edge list?",
      options: [
        "Kruskal's MST and Bellman-Ford shortest paths",
        "Prim's MST and Floyd-Warshall",
        "BFS and Topological Sort (Kahn's)",
        "Tarjan's SCC and Dijkstra's",
      ],
      correctOptionIndex: 0,
      answer: "Kruskal's MST and Bellman-Ford shortest paths",
      explanation:
        "Kruskal's sorts edges globally and processes them in order; Bellman-Ford repeatedly relaxes every edge in the graph.",
    },
    {
      id: "exp-graph-el-6",
      type: "Technical",
      difficulty: "Beginner",
      question: "What is the space complexity of an edge list for a graph G = (V, E)?",
      options: ["O(E)", "O(V^2)", "O(V * E)", "O(V log V)"],
      correctOptionIndex: 0,
      answer: "O(E)",
      explanation:
        "An edge list stores one entry per edge, taking O(E) space (plus O(1) for |V| if stored separately).",
    },
  ],

  "dsa-graph-bfs": [
    {
      id: "exp-graph-bfs-3",
      type: "Technical",
      difficulty: "Beginner",
      question: "Which data structure drives Breadth-First Search (BFS) to explore vertices level by level?",
      options: ["FIFO Queue", "LIFO Stack", "Max-Heap", "Disjoint Set Union"],
      correctOptionIndex: 0,
      answer: "FIFO Queue",
      explanation:
        "A FIFO queue ensures all vertices at distance d from the source are dequeued and processed before any vertex at distance d + 1.",
    },
    {
      id: "exp-graph-bfs-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question: "In BFS, why should a vertex be marked `visited = true` when it is enqueued rather than when it is dequeued?",
      options: [
        "To prevent the same vertex from being enqueued multiple times by different neighbors in the same or next level",
        "Because marking on dequeue causes infinite loops in trees",
        "Because marking on enqueue reduces time complexity from O(V^2) to O(V)",
        "Marking on dequeue fails to visit disconnected vertices",
      ],
      correctOptionIndex: 0,
      answer: "To prevent the same vertex from being enqueued multiple times by different neighbors in the same or next level",
      explanation:
        "If marked only upon dequeue, multiple neighbors can push the same unvisited vertex into the queue, blowing up queue size and redundant work.",
    },
    {
      id: "exp-graph-bfs-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "In an undirected graph, what types of edges can appear in a BFS traversal tree?",
      options: [
        "Only tree edges and cross edges (no back edges to ancestors)",
        "Only tree edges and back edges",
        "Tree, forward, and back edges",
        "Only tree edges",
      ],
      correctOptionIndex: 0,
      answer: "Only tree edges and cross edges (no back edges to ancestors)",
      explanation:
        "In undirected BFS, any non-tree edge connects vertices whose BFS levels differ by at most 1 (same level or adjacent level), which are cross edges, never ancestor-descendant back edges.",
    },
    {
      id: "exp-graph-bfs-6",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question: "In a graph with edges 0-1, 0-2, 1-3, 2-3, 3-4 (neighbors in ascending order), what is the BFS visitation order starting from vertex 0?",
      options: [
        "0, 1, 2, 3, 4",
        "0, 1, 3, 4, 2",
        "0, 2, 3, 4, 1",
        "0, 1, 3, 2, 4",
      ],
      correctOptionIndex: 0,
      answer: "0, 1, 2, 3, 4",
      explanation:
        "Level 0: 0. Level 1: 1, 2. From 1, 3 is enqueued (and marked visited). From 2, 3 is already visited. Level 2: 3, which enqueues 4. Level 3: 4.",
    },
  ],

  "dsa-graph-dfs": [
    {
      id: "exp-graph-dfs-3",
      type: "Technical",
      difficulty: "Intermediate",
      question: "In a DFS of a directed graph, if edge (u, v) leads to a vertex v that is currently on the recursion stack (gray / active), what kind of edge is (u, v)?",
      options: ["Back edge", "Forward edge", "Cross edge", "Tree edge"],
      correctOptionIndex: 0,
      answer: "Back edge",
      explanation:
        "An edge to an ancestor currently on the recursion stack is a back edge, and its existence proves the directed graph contains a cycle.",
    },
    {
      id: "exp-graph-dfs-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "In DFS edge classification on a directed graph, how is a forward edge distinguished from a cross edge when v is already completely finished (black)?",
      options: [
        "Forward edge has discovery[u] < discovery[v]; cross edge has discovery[u] > discovery[v]",
        "Forward edge has discovery[u] > discovery[v]; cross edge has discovery[u] < discovery[v]",
        "Forward edges only occur in undirected graphs",
        "Cross edges connect u to itself",
      ],
      correctOptionIndex: 0,
      answer: "Forward edge has discovery[u] < discovery[v]; cross edge has discovery[u] > discovery[v]",
      explanation:
        "If v is already finished: if u was discovered before v, v is a descendant of u (forward edge); if v was discovered and finished before u, v is in an earlier branch (cross edge).",
    },
    {
      id: "exp-graph-dfs-5",
      type: "Technical",
      difficulty: "Beginner",
      question: "What are the time and auxiliary space complexities of DFS on a graph G = (V, E) represented by an adjacency list?",
      options: [
        "Time: O(V + E), Space: O(V)",
        "Time: O(V * E), Space: O(E)",
        "Time: O(V^2), Space: O(V^2)",
        "Time: O(V log V), Space: O(1)",
      ],
      correctOptionIndex: 0,
      answer: "Time: O(V + E), Space: O(V)",
      explanation:
        "Each vertex is visited once and each edge is examined once (twice in undirected), taking O(V + E) time; the visited array and recursion stack take O(V) space.",
    },
    {
      id: "exp-graph-dfs-6",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "Which edge types can NEVER occur in a DFS of an undirected graph?",
      options: [
        "Forward edges and cross edges",
        "Tree edges and back edges",
        "Back edges only",
        "Tree edges only",
      ],
      correctOptionIndex: 0,
      answer: "Forward edges and cross edges",
      explanation:
        "In an undirected graph, every edge is either a tree edge or a back edge (because an edge to an already-discovered vertex must have been explored when that vertex was active if it were a cross/forward candidate).",
    },
  ],

  "dsa-graph-cycle-detection": [
    {
      id: "exp-graph-cyc-det-3",
      type: "Debugging",
      difficulty: "Intermediate",
      question: "When detecting a cycle in an undirected graph using DFS, why must we pass the `parent` vertex?",
      options: [
        "To avoid mistaking the undirected edge back to the immediate parent for a cycle",
        "To compute shortest-path distances simultaneously",
        "To sort vertices in topological order",
        "To handle negative edge weights",
      ],
      correctOptionIndex: 0,
      answer: "To avoid mistaking the undirected edge back to the immediate parent for a cycle",
      explanation:
        "Because undirected edge {u, v} appears in both adj[u] and adj[v], traversing from parent u to v sees u in adj[v]; ignoring `v == parent` prevents false cycle detection.",
    },
    {
      id: "exp-graph-cyc-det-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "Why does the simple `visited` + `parent` DFS check fail for directed graphs, requiring a 3-state (unvisited/visiting/visited) or recursion-stack array?",
      options: [
        "Visiting an already-finished vertex v via a cross or forward edge (e.g., 0 -> 1 -> 2 and 0 -> 2) is not a cycle in a directed graph",
        "Directed graphs cannot have cycles of length 2",
        "Parent pointers do not exist in directed graphs",
        "DFS does not terminate on directed graphs without 3 states",
      ],
      correctOptionIndex: 0,
      answer: "Visiting an already-finished vertex v via a cross or forward edge (e.g., 0 -> 1 -> 2 and 0 -> 2) is not a cycle in a directed graph",
      explanation:
        "In a DAG like 0->1->2 and 0->2, vertex 2 is visited twice, but it is only a cycle if 2 is still on the current recursion stack (gray).",
    },
    {
      id: "exp-graph-cyc-det-5",
      type: "Technical",
      difficulty: "Intermediate",
      question: "How can Kahn's algorithm (BFS topological sort) detect a cycle in a directed graph?",
      options: [
        "If the number of vertices popped from the in-degree-0 queue is less than |V|, a cycle exists",
        "If any vertex starts with in-degree 0, a cycle exists",
        "If the queue becomes non-empty after |V| steps, a cycle exists",
        "If any vertex has out-degree > 1, a cycle exists",
      ],
      correctOptionIndex: 0,
      answer: "If the number of vertices popped from the in-degree-0 queue is less than |V|, a cycle exists",
      explanation:
        "Vertices in or reachable from a directed cycle never have their in-degree reduced to 0, so fewer than |V| vertices are processed.",
    },
    {
      id: "exp-graph-cyc-det-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question: "How does Disjoint Set Union (DSU) detect a cycle in an undirected graph given as an edge list?",
      options: [
        "For each edge (u, v), if find(u) == find(v), a cycle is found; otherwise union(u, v)",
        "For each edge (u, v), if find(u) != find(v), a cycle is found",
        "Run union on all edges and check if there is 1 root",
        "DSU can only detect cycles in directed graphs",
      ],
      correctOptionIndex: 0,
      answer: "For each edge (u, v), if find(u) == find(v), a cycle is found; otherwise union(u, v)",
      explanation:
        "If u and v are already in the same connected component before adding edge (u, v), adding it closes a cycle.",
    },
  ],

  "dsa-graph-topo-sort": [
    {
      id: "exp-graph-topo-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "What is the exact condition under which a directed graph has at least one valid topological ordering?",
      options: [
        "The graph is a Directed Acyclic Graph (DAG)",
        "The graph is connected and undirected",
        "Every vertex has in-degree at least 1",
        "The graph is a complete directed graph",
      ],
      correctOptionIndex: 0,
      answer: "The graph is a Directed Acyclic Graph (DAG)",
      explanation:
        "A topological ordering exists if and only if the directed graph contains no directed cycles (is a DAG).",
    },
    {
      id: "exp-graph-topo-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "When using DFS to produce a topological sort of a DAG, in what order are vertices placed into the final result?",
      options: [
        "In reverse order of their DFS finish times (push to stack upon finishing, then pop)",
        "In order of their DFS discovery times",
        "In ascending order of vertex IDs",
        "In BFS level order from vertex 0",
      ],
      correctOptionIndex: 0,
      answer: "In reverse order of their DFS finish times (push to stack upon finishing, then pop)",
      explanation:
        "For every edge u -> v in a DAG, v finishes before u (finish[v] < finish[u]), so reversing finish times places u before v.",
    },
    {
      id: "exp-graph-topo-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question: "If a DAG has multiple valid topological orderings and you need the lexicographically smallest one, which algorithm should you use?",
      options: [
        "Kahn's algorithm replacing the FIFO queue with a min-heap (priority queue)",
        "Standard DFS topological sort",
        "Bellman-Ford algorithm",
        "Kruskal's algorithm",
      ],
      correctOptionIndex: 0,
      answer: "Kahn's algorithm replacing the FIFO queue with a min-heap (priority queue)",
      explanation:
        "Using a min-heap in Kahn's algorithm always selects the smallest available zero-in-degree vertex next, yielding the lexicographically smallest topological order in O((V + E) log V) time.",
    },
    {
      id: "exp-graph-topo-6",
      type: "Conceptual",
      difficulty: "Advanced",
      question: "When does a DAG have a UNIQUE topological ordering?",
      options: [
        "If and only if it contains a Hamiltonian directed path (every consecutive pair in the order is connected by an edge)",
        "Whenever the DAG has exactly one source and one sink",
        "Whenever |E| = |V| - 1",
        "Every DAG has a unique topological ordering",
      ],
      correctOptionIndex: 0,
      answer: "If and only if it contains a Hamiltonian directed path (every consecutive pair in the order is connected by an edge)",
      explanation:
        "If any two consecutive vertices in a topological order lacked a directed edge between them, they could be swapped to form another valid order; hence a Hamiltonian path is necessary and sufficient.",
    },
  ],

  "dsa-graph-shortest-path": [
    {
      id: "exp-graph-sp-3",
      type: "Comparison",
      difficulty: "Beginner",
      question: "Which algorithm choice correctly matches the graph property for Single-Source Shortest Paths (SSSP)?",
      options: [
        "Unweighted: BFS; Non-negative weights: Dijkstra; Negative weights (no neg cycle): Bellman-Ford",
        "Unweighted: Floyd-Warshall; Non-negative weights: BFS; Negative weights: Dijkstra",
        "Unweighted: Kruskal; Non-negative weights: Prim; Negative weights: DFS",
        "Unweighted: DFS; Non-negative weights: Bellman-Ford; Negative weights: BFS",
      ],
      correctOptionIndex: 0,
      answer: "Unweighted: BFS; Non-negative weights: Dijkstra; Negative weights (no neg cycle): Bellman-Ford",
      explanation:
        "BFS solves unweighted SSSP in O(V + E), Dijkstra solves non-negative SSSP in O((V + E) log V), and Bellman-Ford handles negative weights in O(VE).",
    },
    {
      id: "exp-graph-sp-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "Why is the shortest path problem ill-defined when a graph contains a negative-weight cycle reachable from the source?",
      options: [
        "Traversing the negative cycle repeatedly reduces the path weight toward negative infinity",
        "All shortest-path algorithms crash with division by zero",
        "Negative edges cannot be stored in an adjacency list",
        "The graph becomes disconnected",
      ],
      correctOptionIndex: 0,
      answer: "Traversing the negative cycle repeatedly reduces the path weight toward negative infinity",
      explanation:
        "Looping around a cycle whose total weight is < 0 indefinitely decreases path cost, so no finite minimum-weight walk exists.",
    },
    {
      id: "exp-graph-sp-5",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What does the edge relaxation step `if dist[u] + w(u, v) < dist[v]: dist[v] = dist[u] + w(u, v)` enforce?",
      options: [
        "The triangle inequality for shortest paths along edge (u, v)",
        "That the graph has no cycles",
        "That every vertex has degree at most 2",
        "That edge weights are positive integers",
      ],
      correctOptionIndex: 0,
      answer: "The triangle inequality for shortest paths along edge (u, v)",
      explanation:
        "Relaxation tests whether going through u offers a shorter path to v than the best known distance to v, enforcing d(s, v) <= d(s, u) + w(u, v).",
    },
    {
      id: "exp-graph-sp-6",
      type: "Multi-Concept",
      difficulty: "Advanced",
      question: "To find the shortest path in a graph where edge weights are multiplied (e.g., maximizing product of reliability probabilities p_e in (0, 1]), how can standard shortest-path algorithms be applied?",
      options: [
        "Transform each edge weight to -log(p_e) >= 0 and run Dijkstra's algorithm",
        "Run Dijkstra directly using multiplication instead of addition with no transformation",
        "Use -p_e and run BFS",
        "Multiply all probabilities by -1 and run Kruskal's",
      ],
      correctOptionIndex: 0,
      answer: "Transform each edge weight to -log(p_e) >= 0 and run Dijkstra's algorithm",
      explanation:
        "Since log(prod p_e) = sum log(p_e) and p_e in (0, 1] implies -log(p_e) >= 0, maximizing the product is equivalent to minimizing the sum of non-negative weights -log(p_e).",
    },
  ],

  "dsa-graph-dijkstra": [
    {
      id: "exp-graph-dijk-3",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "Why can Dijkstra's algorithm fail when the graph contains negative edge weights?",
      options: [
        "Once a vertex is popped as finalized, Dijkstra assumes no future path can improve its distance, which fails if a later negative edge reduces it",
        "Priority queues cannot store negative numbers",
        "Dijkstra's algorithm enters an infinite loop on any negative edge",
        "Negative weights violate the Handshaking Lemma",
      ],
      correctOptionIndex: 0,
      answer: "Once a vertex is popped as finalized, Dijkstra assumes no future path can improve its distance, which fails if a later negative edge reduces it",
      explanation:
        "The greedy invariant of Dijkstra relies on non-negative weights so that path lengths never decrease as more edges are added.",
    },
    {
      id: "exp-graph-dijk-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What is the time complexity of Dijkstra's algorithm using an adjacency list and a binary min-heap?",
      options: [
        "O((V + E) log V)",
        "O(V * E)",
        "O(V^3)",
        "O(V + E)",
      ],
      correctOptionIndex: 0,
      answer: "O((V + E) log V)",
      explanation:
        "Each vertex is extracted at most once (O(V log V)) and each edge triggers at most one heap insertion/decrease-key (O(E log V)), giving O((V + E) log V).",
    },
    {
      id: "exp-graph-dijk-5",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question: "Consider directed edges: S->A (4), S->B (1), B->A (2), A->T (1), B->T (5). What is the shortest distance from S to T computed by Dijkstra?",
      options: ["4", "5", "6", "3"],
      correctOptionIndex: 0,
      answer: "4",
      explanation:
        "Pop S(0) -> A=4, B=1. Pop B(1) -> A=min(4, 1+2)=3, T=6. Pop A(3) -> T=min(6, 3+1)=4. Pop T(4).",
    },
    {
      id: "exp-graph-dijk-6",
      type: "Comparison",
      difficulty: "Advanced",
      question: "On a very dense graph where |E| = Theta(V^2), which Dijkstra implementation is asymptotically faster than a binary heap?",
      options: [
        "Array-based Dijkstra (linear scan for min) or Fibonacci heap, both achieving O(V^2) when |E| = Theta(V^2)",
        "Bellman-Ford algorithm",
        "Sorting all edges with Merge Sort",
        "DFS with memoization",
      ],
      correctOptionIndex: 0,
      answer: "Array-based Dijkstra (linear scan for min) or Fibonacci heap, both achieving O(V^2) when |E| = Theta(V^2)",
      explanation:
        "Binary heap Dijkstra takes O(E log V) = O(V^2 log V) on dense graphs, whereas array-based Dijkstra takes O(V^2 + E) = O(V^2) and Fibonacci heap takes O(E + V log V) = O(V^2).",
    },
  ],

  "dsa-graph-bellman-ford": [
    {
      id: "exp-graph-bf-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "Why does the Bellman-Ford algorithm perform exactly |V| - 1 relaxation passes over all edges before checking for negative cycles?",
      options: [
        "Any simple shortest path in a graph with |V| vertices has at most |V| - 1 edges",
        "Each pass relaxes exactly one vertex",
        "A graph has at most |V| - 1 negative edges",
        "It matches the |V| - 1 edges of a spanning tree",
      ],
      correctOptionIndex: 0,
      answer: "Any simple shortest path in a graph with |V| vertices has at most |V| - 1 edges",
      explanation:
        "Pass k guarantees correctness for all shortest paths of up to k edges; since a simple path has at most |V| - 1 edges, |V| - 1 passes suffice.",
    },
    {
      id: "exp-graph-bf-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "How does Bellman-Ford detect a reachable negative-weight cycle?",
      options: [
        "Run one additional (|V|-th) pass over all edges; if any edge can still be relaxed, a negative cycle is reachable",
        "Check if any edge weight is negative at the start",
        "Check if any vertex has dist[v] < 0 after |V| - 1 passes",
        "Run DFS on the relaxed edges",
      ],
      correctOptionIndex: 0,
      answer: "Run one additional (|V|-th) pass over all edges; if any edge can still be relaxed, a negative cycle is reachable",
      explanation:
        "If no negative cycle is reachable, all distances converge within |V| - 1 passes; any further decrease on the |V|-th pass proves a negative cycle.",
    },
    {
      id: "exp-graph-bf-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "Compare the worst-case time complexity of Bellman-Ford vs Dijkstra (binary heap) on a graph with V vertices and E edges.",
      options: [
        "Bellman-Ford: O(V * E); Dijkstra: O((V + E) log V)",
        "Bellman-Ford: O(V + E); Dijkstra: O(V * E)",
        "Bellman-Ford: O(V^3); Dijkstra: O(V^2 log V)",
        "Both run in O((V + E) log V)",
      ],
      correctOptionIndex: 0,
      answer: "Bellman-Ford: O(V * E); Dijkstra: O((V + E) log V)",
      explanation:
        "Bellman-Ford iterates over all |E| edges |V| - 1 times, taking O(V * E) time, which is slower than Dijkstra's O((V + E) log V) but supports negative weights.",
    },
    {
      id: "exp-graph-bf-6",
      type: "Scenario",
      difficulty: "Advanced",
      question: "In Johnson's algorithm for all-pairs shortest paths on a sparse graph with negative weights, why is Bellman-Ford run once before running Dijkstra from each vertex?",
      options: [
        "To compute vertex potentials h(v) that reweight all edges to be non-negative without changing shortest paths",
        "To sort the vertices in topological order",
        "To convert the directed graph into an undirected graph",
        "To remove all zero-weight edges",
      ],
      correctOptionIndex: 0,
      answer: "To compute vertex potentials h(v) that reweight all edges to be non-negative without changing shortest paths",
      explanation:
        "Bellman-Ford from a super-source computes h(v) so that w'(u, v) = w(u, v) + h(u) - h(v) >= 0, enabling V runs of Dijkstra in O(VE + V^2 log V) total.",
    },
  ],

  "dsa-graph-floyd-warshall": [
    {
      id: "exp-graph-fw-3",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What is the Dynamic Programming state meaning in the Floyd-Warshall algorithm: `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`?",
      options: [
        "The shortest path from i to j using only intermediate vertices from the set {0, 1, ..., k}",
        "The shortest path from i to j using at most k edges",
        "The number of paths from i to j of length k",
        "The minimum spanning tree weight between i and j",
      ],
      correctOptionIndex: 0,
      answer: "The shortest path from i to j using only intermediate vertices from the set {0, 1, ..., k}",
      explanation:
        "Floyd-Warshall iteratively expands the allowed set of intermediate vertices one vertex k at a time.",
    },
    {
      id: "exp-graph-fw-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question: "In Floyd-Warshall's triple nested loop `(k, i, j)`, what happens if `k` is placed as the innermost loop instead of the outermost loop?",
      options: [
        "It produces incorrect distances because subpaths using intermediate vertices > k have not been finalized yet",
        "It runs in O(V^2) time instead of O(V^3)",
        "It still computes the exact same result",
        "It only works on undirected graphs",
      ],
      correctOptionIndex: 0,
      answer: "It produces incorrect distances because subpaths using intermediate vertices > k have not been finalized yet",
      explanation:
        "The outer loop over k is mandatory so that dist[i][k] and dist[k][j] already reflect all paths through {0, ..., k - 1} before updating dist[i][j].",
    },
    {
      id: "exp-graph-fw-5",
      type: "Technical",
      difficulty: "Intermediate",
      question: "How do you detect a negative-weight cycle after running Floyd-Warshall?",
      options: [
        "Check if any diagonal entry dist[i][i] < 0",
        "Check if any off-diagonal entry dist[i][j] < 0",
        "Check if dist[i][j] == INF for any pair",
        "Check if the matrix is asymmetric",
      ],
      correctOptionIndex: 0,
      answer: "Check if any diagonal entry dist[i][i] < 0",
      explanation:
        "Initially dist[i][i] = 0; if a vertex i can reach itself with negative total weight, dist[i][i] becomes < 0.",
    },
    {
      id: "exp-graph-fw-6",
      type: "Numerical",
      difficulty: "Beginner",
      question: "What are the time and space complexities of the standard in-place Floyd-Warshall algorithm?",
      options: [
        "Time: O(V^3), Space: O(V^2)",
        "Time: O(V^2), Space: O(V^2)",
        "Time: O(V^3), Space: O(V^3)",
        "Time: O(V * E), Space: O(V)",
      ],
      correctOptionIndex: 0,
      answer: "Time: O(V^3), Space: O(V^2)",
      explanation:
        "Three nested loops of size |V| give O(V^3) time, and updating the 2D distance matrix in place uses O(V^2) space.",
    },
  ],

  "dsa-graph-mst": [
    {
      id: "exp-graph-mst-3",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "When is a connected weighted undirected graph guaranteed to have a UNIQUE Minimum Spanning Tree?",
      options: [
        "When all edge weights are distinct",
        "When all edge weights are positive",
        "When the graph is complete",
        "When the graph is bipartite",
      ],
      correctOptionIndex: 0,
      answer: "When all edge weights are distinct",
      explanation:
        "By the cut property, if all edge weights are distinct, every cut has a unique minimum-weight crossing edge, forcing a unique MST.",
    },
    {
      id: "exp-graph-mst-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What does the Cut Property of Minimum Spanning Trees state?",
      options: [
        "For any cut (S, V - S), the minimum-weight edge crossing the cut belongs to some MST (and to every MST if unique)",
        "The heaviest edge in any cycle must be in the MST",
        "Every MST must include the shortest path between all pairs of vertices",
        "Removing any edge from an MST leaves a connected graph",
      ],
      correctOptionIndex: 0,
      answer: "For any cut (S, V - S), the minimum-weight edge crossing the cut belongs to some MST (and to every MST if unique)",
      explanation:
        "The Cut Property is the theoretical foundation behind both Prim's and Kruskal's greedy MST algorithms.",
    },
    {
      id: "exp-graph-mst-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "Is a Shortest Path Tree (from Dijkstra) always the same as a Minimum Spanning Tree?",
      options: [
        "No; an MST minimizes total edge weight, whereas a Shortest Path Tree minimizes individual distances from the source",
        "Yes, whenever edge weights are positive",
        "Yes, whenever the graph is undirected",
        "Only when |E| = |V|",
      ],
      correctOptionIndex: 0,
      answer: "No; an MST minimizes total edge weight, whereas a Shortest Path Tree minimizes individual distances from the source",
      explanation:
        "For example, in triangle A-B(5), A-C(5), B-C(1) from source A: shortest paths use A-B and A-C (total 10), while the MST uses A-B and B-C (total 6).",
    },
    {
      id: "exp-graph-mst-6",
      type: "Numerical",
      difficulty: "Beginner",
      question: "A connected graph has 12 vertices and 30 edges. How many edges will its Minimum Spanning Tree contain?",
      options: ["11", "12", "29", "30"],
      correctOptionIndex: 0,
      answer: "11",
      explanation:
        "Every spanning tree of a connected graph with |V| vertices has exactly |V| - 1 = 12 - 1 = 11 edges.",
    },
  ],

  "dsa-graph-prim": [
    {
      id: "exp-graph-prim-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "How does Prim's algorithm grow the Minimum Spanning Tree?",
      options: [
        "It maintains a single connected tree from a start vertex and repeatedly adds the minimum-weight edge connecting a tree vertex to a non-tree vertex",
        "It sorts all edges globally and merges disconnected trees using DSU",
        "It deletes the heaviest edge from every cycle until |V| - 1 edges remain",
        "It runs BFS from every vertex",
      ],
      correctOptionIndex: 0,
      answer: "It maintains a single connected tree from a start vertex and repeatedly adds the minimum-weight edge connecting a tree vertex to a non-tree vertex",
      explanation:
        "Prim's algorithm grows one connected component outward using the Cut Property across (visited, unvisited).",
    },
    {
      id: "exp-graph-prim-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What is the time complexity of Prim's algorithm using an adjacency list and a binary min-heap?",
      options: [
        "O((V + E) log V)",
        "O(E log E) only with DSU",
        "O(V^3)",
        "O(V + E)",
      ],
      correctOptionIndex: 0,
      answer: "O((V + E) log V)",
      explanation:
        "Each vertex is extracted from the min-heap once (O(V log V)) and each edge can trigger at most one key decrease/push (O(E log V)).",
    },
    {
      id: "exp-graph-prim-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "When is Prim's algorithm (with an array instead of a heap, O(V^2)) preferred over Kruskal's algorithm (O(E log E))?",
      options: [
        "On dense graphs where |E| is close to |V|^2",
        "On sparse graphs where |E| = O(|V|)",
        "When the graph is disconnected and we want a spanning forest in one pass",
        "When edges are already given sorted by weight",
      ],
      correctOptionIndex: 0,
      answer: "On dense graphs where |E| is close to |V|^2",
      explanation:
        "On dense graphs, |E| ~ V^2 makes Kruskal's O(E log E) = O(V^2 log V), whereas array-based Prim's runs in O(V^2) time without sorting.",
    },
    {
      id: "exp-graph-prim-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "How does Prim's algorithm's priority-queue key differ from Dijkstra's algorithm's priority-queue key?",
      options: [
        "Prim's stores only the minimum single-edge weight connecting v to the MST; Dijkstra's stores the cumulative distance from the source to v",
        "Prim's uses a max-heap; Dijkstra's uses a min-heap",
        "Prim's works on directed graphs; Dijkstra's works only on undirected graphs",
        "There is no difference; both use cumulative path length",
      ],
      correctOptionIndex: 0,
      answer: "Prim's stores only the minimum single-edge weight connecting v to the MST; Dijkstra's stores the cumulative distance from the source to v",
      explanation:
        "Both are greedy heap-based traversals, but Prim's relaxes using w(u, v) while Dijkstra's relaxes using dist[u] + w(u, v).",
    },
  ],

  "dsa-graph-kruskal": [
    {
      id: "exp-graph-krus-3",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What is the overall time complexity of Kruskal's algorithm on a graph with V vertices and E edges using DSU?",
      options: [
        "O(E log E) (equivalently O(E log V))",
        "O(V^3)",
        "O(V * E)",
        "O(V + E)",
      ],
      correctOptionIndex: 0,
      answer: "O(E log E) (equivalently O(E log V))",
      explanation:
        "Sorting the E edges dominates at O(E log E) = O(E log V) (since E <= V^2), while E DSU operations take O(E alpha(V)).",
    },
    {
      id: "exp-graph-krus-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question: "If the edges of a graph are already sorted by weight (or have small integer weights sortable in linear time via Counting Sort), what does Kruskal's runtime become?",
      options: [
        "O(E * alpha(V))",
        "O(V^2 log V)",
        "O(V^3)",
        "O(E^2)",
      ],
      correctOptionIndex: 0,
      answer: "O(E * alpha(V))",
      explanation:
        "Without the O(E log E) comparison sort bottleneck, Kruskal's only performs O(E) DSU find/union operations, taking O(E alpha(V)) time.",
    },
    {
      id: "exp-graph-krus-5",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question: "In Kruskal's algorithm on edges (A-B: 1, B-C: 2, A-C: 3, C-D: 4, B-D: 5), which edges are selected into the MST?",
      options: [
        "A-B, B-C, C-D (total weight 7)",
        "A-B, A-C, C-D (total weight 8)",
        "A-B, B-C, B-D (total weight 8)",
        "A-B, B-C, A-C, C-D (total weight 10)",
      ],
      correctOptionIndex: 0,
      answer: "A-B, B-C, C-D (total weight 7)",
      explanation:
        "Sorted order: A-B(1) added, B-C(2) added, A-C(3) skipped (cycle A-B-C), C-D(4) added -> 3 edges = |V|-1, stop.",
    },
    {
      id: "exp-graph-krus-6",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "Why does Kruskal's algorithm use Disjoint Set Union (Union-Find) instead of running DFS for each candidate edge?",
      options: [
        "DSU checks cycle formation in near-O(1) amortized time per edge instead of O(V) per edge with DFS",
        "DFS cannot detect cycles in undirected graphs",
        "DSU automatically sorts the edges by weight",
        "DFS uses O(V^2) space",
      ],
      correctOptionIndex: 0,
      answer: "DSU checks cycle formation in near-O(1) amortized time per edge instead of O(V) per edge with DFS",
      explanation:
        "Running DFS on every edge would take O(E * V) time, whereas DSU with path compression and union by rank/size takes O(alpha(V)) per query.",
    },
  ],

  "dsa-graph-dsu": [
    {
      id: "exp-graph-dsu-3",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What is the amortized time complexity per operation of Disjoint Set Union (DSU) when BOTH path compression and union by rank/size are used?",
      options: [
        "O(alpha(V)), where alpha is the inverse Ackermann function (<= 4 for all practical V)",
        "O(log V)",
        "O(V)",
        "O(log^2 V)",
      ],
      correctOptionIndex: 0,
      answer: "O(alpha(V)), where alpha is the inverse Ackermann function (<= 4 for all practical V)",
      explanation:
        "Combining path compression with union by rank or size achieves O(alpha(V)) amortized time per find/union, which is effectively constant.",
    },
    {
      id: "exp-graph-dsu-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "What is the worst-case amortized time per operation if DSU uses union by rank/size WITHOUT path compression?",
      options: [
        "O(log V)",
        "O(alpha(V))",
        "O(V)",
        "O(1)",
      ],
      correctOptionIndex: 0,
      answer: "O(log V)",
      explanation:
        "Union by rank/size alone keeps tree height bounded by floor(log2 V), so every find takes O(log V) worst-case time.",
    },
    {
      id: "exp-graph-dsu-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "How does path compression work during `find(x)` in DSU?",
      options: [
        "It updates the parent pointer of every node along the path from x to the root to point directly to the root",
        "It merges the two smallest sets into one",
        "It deletes leaf nodes from the tree",
        "It balances the tree by rotating nodes like an AVL tree",
      ],
      correctOptionIndex: 0,
      answer: "It updates the parent pointer of every node along the path from x to the root to point directly to the root",
      explanation:
        "Flattening the path to the root (`parent[x] = find(parent[x])`) makes subsequent queries on those nodes O(1).",
    },
    {
      id: "exp-graph-dsu-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question: "Why is standard DSU (with path compression) unsuitable for dynamic edge deletion queries without specialized rollback techniques?",
      options: [
        "Path compression destroys the original tree structure, so union history cannot be simply undone by splitting",
        "DSU cannot represent graphs with more than 100 vertices",
        "Union by rank only works on directed graphs",
        "DSU requires O(V^2) memory",
      ],
      correctOptionIndex: 0,
      answer: "Path compression destroys the original tree structure, so union history cannot be simply undone by splitting",
      explanation:
        "DSU efficiently supports incremental connectivity (edge additions); supporting deletions requires rollback DSU (without path compression) or offline segment-tree divide-and-conquer.",
    },
  ],

  "dsa-graph-scc": [
    {
      id: "exp-graph-scc-3",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "What defines a Strongly Connected Component (SCC) in a directed graph?",
      options: [
        "A maximal subset of vertices in which every vertex is reachable from every other vertex via directed paths",
        "Any subset of vertices that forms a directed cycle of length 3",
        "A connected component of the underlying undirected graph",
        "A subset of vertices with in-degree 0",
      ],
      correctOptionIndex: 0,
      answer: "A maximal subset of vertices in which every vertex is reachable from every other vertex via directed paths",
      explanation:
        "SCCs partition the vertices of a directed graph into equivalence classes under mutual reachability.",
    },
    {
      id: "exp-graph-scc-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "In Kosaraju's algorithm for finding SCCs, what are the two main DFS passes?",
      options: [
        "Pass 1 on G to record vertices in order of finish time; Pass 2 on the transpose graph G^T in decreasing order of finish time",
        "Pass 1 on G^T using BFS; Pass 2 on G using Dijkstra",
        "Pass 1 on G to find MST; Pass 2 on G to find shortest paths",
        "Pass 1 on G in ascending vertex ID; Pass 2 on G in descending vertex ID",
      ],
      correctOptionIndex: 0,
      answer: "Pass 1 on G to record vertices in order of finish time; Pass 2 on the transpose graph G^T in decreasing order of finish time",
      explanation:
        "Processing G^T in decreasing finish-time order starts from sink SCCs of G^T (source SCCs of G), preventing DFS from leaking into other SCCs, in O(V + E) time.",
    },
    {
      id: "exp-graph-scc-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "If you contract every SCC of a directed graph G into a single super-vertex, what structure is the resulting condensation graph?",
      options: [
        "Always a Directed Acyclic Graph (DAG)",
        "Always a tree",
        "Always a complete graph",
        "Always an undirected graph",
      ],
      correctOptionIndex: 0,
      answer: "Always a Directed Acyclic Graph (DAG)",
      explanation:
        "If the condensation graph contained a cycle of SCCs, all vertices in those SCCs would be mutually reachable and would have formed a single larger SCC.",
    },
    {
      id: "exp-graph-scc-6",
      type: "Comparison",
      difficulty: "Advanced",
      question: "How does Tarjan's SCC algorithm improve upon Kosaraju's algorithm?",
      options: [
        "Tarjan's finds all SCCs in a single DFS pass without explicitly constructing the transpose graph G^T",
        "Tarjan's runs in O(V) time instead of O(V + E)",
        "Tarjan's works on weighted graphs with negative cycles whereas Kosaraju's does not",
        "Tarjan's uses O(1) space",
      ],
      correctOptionIndex: 0,
      answer: "Tarjan's finds all SCCs in a single DFS pass without explicitly constructing the transpose graph G^T",
      explanation:
        "Tarjan's uses `disc` and `low` link values plus an active stack to identify SCC roots in one O(V + E) DFS pass.",
    },
  ],

  "dsa-graph-bridges-articulation": [
    {
      id: "exp-graph-ba-3",
      type: "Technical",
      difficulty: "Intermediate",
      question: "In Tarjan's bridge-finding DFS on an undirected graph, when is a tree edge (u, v) (where u is parent of v) a bridge?",
      options: [
        "When low[v] > disc[u]",
        "When low[v] >= disc[u]",
        "When low[v] < disc[u]",
        "When disc[v] > disc[u]",
      ],
      correctOptionIndex: 0,
      answer: "When low[v] > disc[u]",
      explanation:
        "If `low[v] > disc[u]`, no vertex in v's subtree has a back edge reaching u or any ancestor of u, so removing (u, v) disconnects v's subtree.",
    },
    {
      id: "exp-graph-ba-4",
      type: "Technical",
      difficulty: "Advanced",
      question: "In Tarjan's articulation-point (cut-vertex) algorithm, when is a non-root DFS vertex u an articulation point?",
      options: [
        "When u has at least one DFS child v such that low[v] >= disc[u]",
        "When u has at least one DFS child v such that low[v] > disc[u] only",
        "When u has degree >= 2",
        "When low[u] == disc[u]",
      ],
      correctOptionIndex: 0,
      answer: "When u has at least one DFS child v such that low[v] >= disc[u]",
      explanation:
        "If `low[v] >= disc[u]`, v's subtree cannot bypass u to reach any strict ancestor of u, so removing u disconnects that subtree. (For the DFS root, it is an articulation point iff it has >= 2 DFS children.)",
    },
    {
      id: "exp-graph-ba-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "Which statement correctly relates bridges and cycles in an undirected graph?",
      options: [
        "An edge is a bridge if and only if it does not lie on any simple cycle",
        "Every bridge is incident to at least one degree-1 vertex",
        "If a graph has a bridge, it must have an articulation point",
        "Every edge in a cycle is a bridge",
      ],
      correctOptionIndex: 0,
      answer: "An edge is a bridge if and only if it does not lie on any simple cycle",
      explanation:
        "If an edge lies on a cycle, removing it leaves an alternate path around the cycle; note K_2 has a bridge (the single edge) and no articulation points.",
    },
    {
      id: "exp-graph-ba-6",
      type: "Debugging",
      difficulty: "Advanced",
      question: "When computing `low[u]` in Tarjan's bridge algorithm on an undirected graph, why must we update `low[u] = min(low[u], disc[v])` for back edges instead of `low[u] = min(low[u], low[v])`?",
      options: [
        "Because for articulation points, using low[v] across a back edge could improperly propagate an ancestor's low value through a cut vertex",
        "Because disc[v] is always smaller than low[v]",
        "Because low[v] is uninitialized for back edges",
        "Using disc[v] reduces time complexity from O(V^2) to O(V + E)",
      ],
      correctOptionIndex: 0,
      answer: "Because for articulation points, using low[v] across a back edge could improperly propagate an ancestor's low value through a cut vertex",
      explanation:
        "A back edge (u, v) allows u to climb directly to v (discovery time disc[v]), not past v via another path that might rely on v itself staying in the graph.",
    },
  ],

  "dsa-hash-intro": [
    {
      id: "exp-hash-intro-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "What is the expected (average-case) time complexity for search, insert, and delete in a well-sized hash table under the Simple Uniform Hashing assumption?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correctOptionIndex: 0,
      answer: "O(1)",
      explanation:
        "With a good hash function and bounded load factor alpha = O(1), computing the bucket index and scanning O(1) expected items takes O(1) average time.",
    },
    {
      id: "exp-hash-intro-4",
      type: "Comparison",
      difficulty: "Beginner",
      question: "In which scenario is a balanced Binary Search Tree (e.g., Red-Black Tree) preferred over a hash table?",
      options: [
        "When you need ordered traversal, predecessor/successor queries, or range queries [low, high]",
        "When you only need exact-key equality lookups with O(1) average time",
        "When keys are fixed-length integers with no ordering needed",
        "When you want to avoid storing pointers",
      ],
      correctOptionIndex: 0,
      answer: "When you need ordered traversal, predecessor/successor queries, or range queries [low, high]",
      explanation:
        "Hash tables scatter keys pseudo-randomly and do not preserve key order, whereas balanced BSTs support sorted iteration and range queries in O(log n + k).",
    },
    {
      id: "exp-hash-intro-5",
      type: "Technical",
      difficulty: "Intermediate",
      question: "What is the worst-case time complexity of looking up a key in a hash table with n elements?",
      options: ["O(n)", "O(1)", "O(log n)", "O(n log n)"],
      correctOptionIndex: 0,
      answer: "O(n)",
      explanation:
        "If all n keys collide into the same bucket (or cluster together), searching degrades to scanning all n elements in O(n) time.",
    },
    {
      id: "exp-hash-intro-6",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "Why is a direct-address table (array indexed directly by key) often impractical compared to a hash table?",
      options: [
        "When the universe U of possible keys is huge relative to the actual number of stored keys n, wasting massive memory",
        "Direct-address tables have O(log n) lookup time",
        "Direct-address tables cannot store integer keys",
        "Direct-address tables suffer from hash collisions",
      ],
      correctOptionIndex: 0,
      answer: "When the universe U of possible keys is huge relative to the actual number of stored keys n, wasting massive memory",
      explanation:
        "A direct-address table needs Theta(|U|) space, whereas a hash table compresses |U| down to Theta(m) = Theta(n) slots.",
    },
  ],

  "dsa-hash-functions": [
    {
      id: "exp-hash-fn-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "Which property is strictly mandatory for any valid hash function used in a hash table?",
      options: [
        "Determinism: equal keys must always produce the exact same hash code",
        "Injectivity: distinct keys must never produce the same hash code",
        "Monotonicity: if k1 < k2 then h(k1) < h(k2)",
        "Cryptographic pre-image resistance",
      ],
      correctOptionIndex: 0,
      answer: "Determinism: equal keys must always produce the exact same hash code",
      explanation:
        "If equal keys hashed to different buckets, lookups would fail; collisions are inevitable by the Pigeonhole Principle, so injectivity is impossible for |U| > m.",
    },
    {
      id: "exp-hash-fn-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "In the division method `h(k) = k mod m`, why is choosing m to be a prime not close to a power of 2 recommended?",
      options: [
        "Powers of 2 only depend on the lowest bits of k, causing patterns in high bits to collide; a prime mixes all bits better",
        "Modulo by a prime runs in O(1) while modulo by a power of 2 takes O(log m)",
        "Prime table sizes eliminate all collisions completely",
        "Powers of 2 cannot be used with open addressing",
      ],
      correctOptionIndex: 0,
      answer: "Powers of 2 only depend on the lowest bits of k, causing patterns in high bits to collide; a prime mixes all bits better",
      explanation:
        "Taking `k mod 2^p` discards all bits above position p - 1; a prime modulus reduces sensitivity to regular patterns in key representations.",
    },
    {
      id: "exp-hash-fn-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "Using polynomial rolling hash `h(s) = (s[0]*p^2 + s[1]*p + s[2]) mod m` with p = 31, m = 100, and 'a'=1, 'b'=2, 'c'=3, what is h(\"abc\")?",
      options: ["26", "6", "96", "34"],
      correctOptionIndex: 0,
      answer: "26",
      explanation:
        "1 * 31^2 + 2 * 31 + 3 = 961 + 62 + 3 = 1026; 1026 mod 100 = 26.",
    },
    {
      id: "exp-hash-fn-6",
      type: "Scenario",
      difficulty: "Advanced",
      question: "How does Universal Hashing defend against an adversary who crafts keys that all collide under a fixed hash function?",
      options: [
        "By choosing the hash function uniformly at random from a universal family at table initialization, giving O(1/m) collision probability for any pair of keys",
        "By encrypting every key with AES-256",
        "By using a linked list instead of an array",
        "By disabling resizing",
      ],
      correctOptionIndex: 0,
      answer: "By choosing the hash function uniformly at random from a universal family at table initialization, giving O(1/m) collision probability for any pair of keys",
      explanation:
        "Randomizing the hash function from a universal family ensures no fixed adversarial input set can guarantee worst-case collisions.",
    },
  ],

  "dsa-hash-collisions": [
    {
      id: "exp-hash-col-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "Why are hash collisions mathematically unavoidable in general-purpose hash tables?",
      options: [
        "By the Pigeonhole Principle, when the key universe |U| is larger than the table size m, at least two keys must map to the same slot",
        "Because modulo arithmetic is non-deterministic",
        "Because floating-point rounding occurs during integer hashing",
        "Because hash tables only use 1-bit hash codes",
      ],
      correctOptionIndex: 0,
      answer: "By the Pigeonhole Principle, when the key universe |U| is larger than the table size m, at least two keys must map to the same slot",
      explanation:
        "Mapping a larger universe U into m < |U| slots forces multiple keys onto at least one slot.",
    },
    {
      id: "exp-hash-col-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "Under uniform hashing into m = 365 buckets (Birthday Paradox), roughly how many random keys are needed before the probability of at least one collision exceeds 50%?",
      options: ["23", "183", "365", "50"],
      correctOptionIndex: 0,
      answer: "23",
      explanation:
        "By the Birthday Paradox approximation sqrt(2 * m * ln 2) = sqrt(2 * 365 * 0.693) ≈ 22.5, so 23 keys already exceed a 50% collision chance.",
    },
    {
      id: "exp-hash-col-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "What are the two fundamental families of collision resolution strategies in hash tables?",
      options: [
        "Separate Chaining (external lists/trees per bucket) and Open Addressing (probing within the table array)",
        "Binary Search and Ternary Search",
        "BFS and DFS",
        "Quicksort and Mergesort",
      ],
      correctOptionIndex: 0,
      answer: "Separate Chaining (external lists/trees per bucket) and Open Addressing (probing within the table array)",
      explanation:
        "Separate chaining stores colliding keys outside the primary array in bucket structures; open addressing probes alternative slots inside the array itself.",
    },
    {
      id: "exp-hash-col-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question: "In Java/Python/C++, if a custom class overrides `equals` (or `__eq__`) without overriding `hashCode` (or `__hash__`), what bug occurs in a hash table?",
      options: [
        "Two logically equal objects may have different hash codes, causing lookups to search the wrong bucket and fail to find the key",
        "The hash table automatically sorts keys by memory address",
        "The program throws an out-of-memory error immediately",
        "All keys map to bucket 0",
      ],
      correctOptionIndex: 0,
      answer: "Two logically equal objects may have different hash codes, causing lookups to search the wrong bucket and fail to find the key",
      explanation:
        "The hash contract requires `a.equals(b) => a.hashCode() == b.hashCode()`. Violating this breaks hash-table lookup and deduplication.",
    },
  ],

  "dsa-hash-chaining": [
    {
      id: "exp-hash-ch-3",
      type: "Numerical",
      difficulty: "Beginner",
      question: "A hash table of size m = 200 uses separate chaining and stores n = 700 keys. What is the load factor alpha and the expected number of elements per bucket?",
      options: ["3.5", "0.285", "700", "200"],
      correctOptionIndex: 0,
      answer: "3.5",
      explanation:
        "Load factor alpha = n / m = 700 / 200 = 3.5. With separate chaining, alpha can exceed 1 and equals the average chain length.",
    },
    {
      id: "exp-hash-ch-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "Under Simple Uniform Hashing with separate chaining and load factor alpha = n / m, what is the expected time for an unsuccessful search?",
      options: ["Theta(1 + alpha)", "Theta(1 / (1 - alpha))", "Theta(log m)", "Theta(m)"],
      correctOptionIndex: 0,
      answer: "Theta(1 + alpha)",
      explanation:
        "Computing the hash takes O(1), and scanning the entire bucket chain of expected length alpha takes O(alpha), giving Theta(1 + alpha).",
    },
    {
      id: "exp-hash-ch-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "How does deletion in separate chaining compare to deletion in open addressing?",
      options: [
        "Deletion in separate chaining is a simple list node removal with no tombstones needed, whereas open addressing requires tombstones or backward shifting",
        "Separate chaining requires tombstones while open addressing does not",
        "Deletion is O(n) average in separate chaining",
        "Neither strategy supports deletion",
      ],
      correctOptionIndex: 0,
      answer: "Deletion in separate chaining is a simple list node removal with no tombstones needed, whereas open addressing requires tombstones or backward shifting",
      explanation:
        "Removing a node from a bucket's linked list does not break probe chains for any other bucket.",
    },
    {
      id: "exp-hash-ch-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question: "Why does Java 8's `HashMap` convert a bucket's linked list into a balanced Red-Black tree when the chain length reaches 8 (and table size >= 64)?",
      options: [
        "To bound worst-case bucket lookup time from O(n) down to O(log n) under heavy collisions",
        "To keep the keys globally sorted across the entire map",
        "To eliminate the need for rehashing",
        "To reduce per-node memory usage",
      ],
      correctOptionIndex: 0,
      answer: "To bound worst-case bucket lookup time from O(n) down to O(log n) under heavy collisions",
      explanation:
        "Treeifying long chains mitigates hash-flooding DoS attacks by improving worst-case single-bucket operations from O(n) to O(log n).",
    },
  ],

  "dsa-hash-open-addressing": [
    {
      id: "exp-hash-oa-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question: "Insert keys 12, 22, 32 into a hash table of size m = 10 using linear probing `h(k, i) = (k mod 10 + i) mod 10`. At which indices are 12, 22, and 32 placed?",
      options: [
        "12 at 2, 22 at 3, 32 at 4",
        "12 at 2, 22 at 2, 32 at 2",
        "12 at 2, 22 at 4, 32 at 6",
        "12 at 2, 22 at 3, 32 at 5",
      ],
      correctOptionIndex: 0,
      answer: "12 at 2, 22 at 3, 32 at 4",
      explanation:
        "12 mod 10 = 2 (empty). 22 mod 10 = 2 (occupied) -> probes 3 (empty). 32 mod 10 = 2 (occupied) -> probes 3 (occupied) -> probes 4 (empty).",
    },
    {
      id: "exp-hash-oa-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question: "What is the difference between primary clustering (in linear probing) and secondary clustering (in quadratic probing)?",
      options: [
        "Primary clustering merges contiguous runs of occupied slots regardless of initial hash; secondary clustering only shares probe sequences among keys with the same initial hash",
        "Quadratic probing suffers from primary clustering while linear probing does not",
        "Double hashing suffers from both primary and secondary clustering",
        "Primary clustering only occurs when load factor alpha > 1",
      ],
      correctOptionIndex: 0,
      answer: "Primary clustering merges contiguous runs of occupied slots regardless of initial hash; secondary clustering only shares probe sequences among keys with the same initial hash",
      explanation:
        "Linear probing steps by +1, growing long contiguous blocks; quadratic probing uses +c1*i + c2*i^2 so keys with different initial hashes follow different paths; double hashing eliminates both.",
    },
    {
      id: "exp-hash-oa-5",
      type: "Debugging",
      difficulty: "Intermediate",
      question: "Why can you NOT simply mark a deleted slot as `EMPTY` in an open-addressing hash table?",
      options: [
        "An `EMPTY` slot would prematurely terminate probe sequences for keys inserted later that collided past that slot",
        "Marking as `EMPTY` corrupts the hash function",
        "It reduces the load factor below 0",
        "Open addressing requires sorting after every deletion",
      ],
      correctOptionIndex: 0,
      answer: "An `EMPTY` slot would prematurely terminate probe sequences for keys inserted later that collided past that slot",
      explanation:
        "Deleted slots must be marked with a `DELETED` (tombstone) sentinel so searches continue probing past them while insertions can reuse them.",
    },
    {
      id: "exp-hash-oa-6",
      type: "Numerical",
      difficulty: "Advanced",
      question: "Under uniform probing in open addressing with load factor alpha = 0.75, what is the expected number of probes for an unsuccessful search `1 / (1 - alpha)`?",
      options: ["4", "0.75", "1.33", "16"],
      correctOptionIndex: 0,
      answer: "4",
      explanation:
        "For uniform open addressing, expected probes on an unsuccessful search is 1 / (1 - alpha) = 1 / (1 - 0.75) = 1 / 0.25 = 4.",
    },
  ],

  "dsa-hash-rehashing": [
    {
      id: "exp-hash-reh-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question: "Why can't rehashing simply copy existing buckets directly into the first half of the new larger array?",
      options: [
        "Because the bucket index depends on the new table size m' (via `hash % m'`), so every key must be re-mapped to its new slot",
        "Because keys change their values when the table grows",
        "Because the old array is always sorted",
        "Because rehashing reverses the order of all keys",
      ],
      correctOptionIndex: 0,
      answer: "Because the bucket index depends on the new table size m' (via `hash % m'`), so every key must be re-mapped to its new slot",
      explanation:
        "When capacity changes from m to m', `hash(k) mod m'` differs from `hash(k) mod m`, requiring every entry to be re-inserted.",
    },
    {
      id: "exp-hash-reh-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "If a hash table doubles its capacity whenever the load factor exceeds a constant threshold (e.g., 0.75), what is the amortized time complexity per insertion?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"],
      correctOptionIndex: 0,
      answer: "O(1)",
      explanation:
        "Although a single rehash costs O(n), doubling capacity ensures O(n) insertions occur before the next rehash, amortizing the resize cost to O(1) per insertion.",
    },
    {
      id: "exp-hash-reh-5",
      type: "Numerical",
      difficulty: "Beginner",
      question: "A hash table starts with capacity 16 and load factor threshold 0.75. After inserting how many keys will a rehash be triggered (assuming > threshold triggers resize)?",
      options: ["13 (or 12 if >= threshold)", "16", "8", "24"],
      correctOptionIndex: 0,
      answer: "13 (or 12 if >= threshold)",
      explanation:
        "Capacity * threshold = 16 * 0.75 = 12. With `n > 12`, the 13th insertion triggers rehashing (or the 12th if `n >= 12`).",
    },
    {
      id: "exp-hash-reh-6",
      type: "Scenario",
      difficulty: "Advanced",
      question: "In latency-sensitive systems like Redis, how is a full-table O(n) rehash pause avoided when resizing a huge hash table?",
      options: [
        "Incremental (progressive) rehashing: maintain two tables and migrate a few buckets per operation until the old table is empty",
        "Never resize the hash table",
        "Run linear search while resizing in the background without locking or dual lookup",
        "Delete half the keys instead of resizing",
      ],
      correctOptionIndex: 0,
      answer: "Incremental (progressive) rehashing: maintain two tables and migrate a few buckets per operation until the old table is empty",
      explanation:
        "Incremental rehashing spreads the O(n) migration across subsequent reads/writes, keeping worst-case per-operation latency O(1).",
    },
  ],

  "dsa-hash-internals": [
    {
      id: "exp-hash-int-3",
      type: "Technical",
      difficulty: "Intermediate",
      question: "In Java's `HashMap` (capacity m = 2^k), how is the bucket index computed quickly from a 32-bit hash `h`?",
      options: [
        "`(m - 1) & h` after XOR-mixing high bits into low bits (`h ^ (h >>> 16)`)",
        "`h % m` using floating-point division",
        "`h >> k` ignoring the lower bits",
        "Binary search over a bucket directory",
      ],
      correctOptionIndex: 0,
      answer: "`(m - 1) & h` after XOR-mixing high bits into low bits (`h ^ (h >>> 16)`)",
      explanation:
        "Bitwise AND with `m - 1` replaces modulo for power-of-2 sizes, and `h ^ (h >>> 16)` ensures upper hash bits influence the lower index bits.",
    },
    {
      id: "exp-hash-int-4",
      type: "Technical",
      difficulty: "Intermediate",
      question: "Since Python 3.7, `dict` preserves insertion order while keeping O(1) lookups. How is this achieved?",
      options: [
        "By splitting into a sparse hash index table (storing dense array indices) and a compact dense array of `(hash, key, value)` entries appended in insertion order",
        "By replacing the hash table with a doubly linked list searched linearly",
        "By sorting keys alphabetically after every insertion",
        "By storing keys in a Red-Black tree",
      ],
      correctOptionIndex: 0,
      answer: "By splitting into a sparse hash index table (storing dense array indices) and a compact dense array of `(hash, key, value)` entries appended in insertion order",
      explanation:
        "The compact `dk_entries` array preserves insertion order and improves cache locality, while the sparse `dk_indices` table maps hashes to dense indices.",
    },
    {
      id: "exp-hash-int-5",
      type: "Comparison",
      difficulty: "Advanced",
      question: "Why do modern open-addressing tables like SwissTable (Abseil/Rust `HashMap`) store 7-bit hash fingerprints (`H2`) in a separate control-byte array?",
      options: [
        "To compare 16 slots at once using SIMD instructions and avoid expensive key equality checks on non-matching slots",
        "To allow duplicate keys in the same table",
        "To eliminate the need for a hash function",
        "To make deletion O(n)",
      ],
      correctOptionIndex: 0,
      answer: "To compare 16 slots at once using SIMD instructions and avoid expensive key equality checks on non-matching slots",
      explanation:
        "Checking 16 1-byte metadata tags in parallel via SIMD filters out almost all false positives before dereferencing keys.",
    },
    {
      id: "exp-hash-int-6",
      type: "Conceptual",
      difficulty: "Intermediate",
      question: "Why is caching the computed `hash` value inside each hash-table entry beneficial during lookups and rehashing?",
      options: [
        "It avoids recomputing expensive key hashes (e.g., long strings) during rehashing and acts as a fast pre-filter before calling full key equality",
        "It makes the hash table immune to collisions",
        "It reduces memory usage per entry to 0 bytes",
        "It allows keys to be mutated safely after insertion",
      ],
      correctOptionIndex: 0,
      answer: "It avoids recomputing expensive key hashes (e.g., long strings) during rehashing and acts as a fast pre-filter before calling full key equality",
      explanation:
        "Storing the full hash lets rehashing compute `storedHash % newCap` directly and lets lookups skip `equals()` whenever `entry.hash != keyHash`.",
    },
  ],
};
