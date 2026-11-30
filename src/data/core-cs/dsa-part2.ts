import { CoreCSTopic } from "@/types/core-cs";

export const dsaTopicsPart2: CoreCSTopic[] = [
  {
    id: "dsa-trees-binary",
    title: "5. Trees, Binary Trees & Traversals",
    summary: "Tree properties, recursion patterns, Preorder/Inorder/Postorder DFS, and Level-Order BFS.",
    concepts: [
      {
        id: "dsa-trees-traversals",
        title: "Trees, Binary Trees & DFS / BFS Traversals",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        syllabusTags: ["Programming Concepts (30%)", "Algorithms for Problem Solving (10%)"],
        definition:
          "A **Tree** is a connected, acyclic undirected graph with $N$ nodes and $N - 1$ edges rooted at one origin node. In a **Binary Tree**, each node holds at most two children (`left`, `right`), explored via **DFS** (`Preorder`, `Inorder`, `Postorder`) or **BFS** (`Level-Order`).",
        whyItExists:
          "File hierarchies, DOM nodes, JSON ASTs, and compiler expression trees require parent-child nesting that flat arrays cannot express cleanly.",
        howItWorks:
          "- **Preorder (`Root -> Left -> Right`)**: Top-down cloning and prefix expression serialization.\n\n- **Inorder (`Left -> Root -> Right`)**: Produces ascending sorted sequence on any valid Binary Search Tree.\n\n- **Postorder (`Left -> Right -> Root`)**: Bottom-up subtree size/height aggregation and safe C/C++ heap node deallocation.\n\n- **BFS (`Level-Order`)**: Uses a FIFO Queue visiting depth $0, 1, 2, \\dots$ sequentially.",
        keyDetails: [
          "**Full vs Complete Binary Tree**: Full nodes have 0 or 2 children; Complete fills every level left-to-right (allowing zero-pointer array heaps!).",
          "**Iterative Traversal Space**: DFS takes $O(h)$ call-stack space ($O(\\log n)$ balanced, $O(n)$ skewed); BFS takes $O(w)$ queue width (up to $n/2$)."
        ],
        diagram: {
          title: "Binary Tree Traversal Orders",
          ascii: `        10
       /  \\
      5    15
     / \\     \\
    2   7     20
Preorder:  10, 5, 2, 7, 15, 20
Inorder:   2, 5, 7, 10, 15, 20
Postorder: 2, 7, 5, 20, 15, 10`,
          caption: "Root visitation position defines Preorder, Inorder, or Postorder."
        },
        complexity: {
          timeBest: "O(N)",
          timeAverage: "O(N)",
          timeWorst: "O(N)",
          space: "O(H) DFS / O(W) BFS",
          notes: "Height H ranges from floor(log2 N) to N - 1."
        },
        examples: [
          {
            title: "Recursive Max Depth & Postorder Traversal (C++)",
            description: "Computes subtree heights bottom-up cleanly in O(N).",
            language: "cpp",
            code: `struct TreeNode {
    int val;
    TreeNode *left = nullptr, *right = nullptr;
};

int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + std::max(maxDepth(root->left), maxDepth(root->right));
}`,
            output: `Visits every node exactly once in O(N) time.`
          }
        ],
        prosCons: {
          advantages: ["Subtree recursion simplifies complex structural queries into local combines"],
          disadvantages: ["Skewed trees risk StackOverflowError at recursion depth > 10^4"],
          useCases: ["Compiler ASTs, DOM rendering, lowest common ancestor (LCA) queries"]
        },
        quickRevision: [
          {
            id: "qr-dsa-tree-1",
            type: "Technical",
            question: "Which DFS traversal order must you use to `free()` every node of a C/C++ binary tree without dereferencing freed memory?",
            answer: "Postorder (`Left -> Right -> Root`).",
            explanation: "Both child pointers must be freed BEFORE freeing the parent node."
          },
          {
            id: "qr-dsa-tree-2",
            type: "Comparison",
            question: "Which pair of traversal sequences uniquely reconstructs a general Binary Tree (assuming all node values are distinct)?",
            answer: "**Inorder + Preorder** (or **Inorder + Postorder**) — NEVER Preorder + Postorder alone!",
            explanation:
              "Preorder/Postorder locates the root, while Inorder splits remaining nodes strictly into Left vs Right subtrees. Without Inorder, a single-child left node looks identical to a single-child right node."
          },
          {
            id: "qr-dsa-tree-3",
            type: "Technical",
            question: "What is the **minimum** and **maximum** possible number of nodes in a Binary Tree of height $h$ (root at height 0)?",
            answer: "Minimum = $h + 1$ (skewed chain); Maximum = $2^{h+1} - 1$ (perfect tree).",
            explanation: "Each level $0..h$ must hold at least 1 node and at most $2^i$ nodes."
          }
        ]
      },
      {
        id: "dsa-bst-core",
        title: "Binary Search Trees (BST): Search, Insert, Delete & Validation",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        syllabusTags: ["Programming Concepts (30%)", "Algorithms for Problem Solving (10%)"],
        definition:
          "A **Binary Search Tree (BST)** enforces the global invariant: for every node $x$, all keys in `x.left` are strictly $< x.\\text{key}$ and all keys in `x.right` are $> x.\\text{key}$.",
        whyItExists:
          "A sorted array offers $O(\\log n)$ Binary Search yet takes $O(n)$ shifts per insert/delete. BSTs support dynamic search, insert, delete, predecessor, and sorted range traversal cleanly.",
        howItWorks:
          "- **BST Deletion (3 Cases)**: (1) Leaf -> unlink cleanly; (2) 1 Child -> promote child directly; (3) **2 Children** -> replace node's value with its **Inorder Successor** (leftmost node of right subtree) or **Inorder Predecessor**, then delete that successor node (which has at most 1 child!).\n\n- **BST Validation Rule**: Never compare only `node.left.val < node.val < node.right.val`! Pass strict `(minBound, maxBound)` limits down every recursive branch.",
        keyDetails: [
          "**Degradation Trap**: Inserting sorted inputs `[1, 2, 3, 4, 5]` degrades height to $O(n)$, ruining logarithmic search speed.",
          "**Floor & Ceil Queries**: Walking down a BST tracks the nearest key `<= target` or `>= target` in $O(h)$."
        ],
        complexity: {
          timeBest: "O(log n)",
          timeAverage: "O(log n)",
          timeWorst: "O(n) (skewed)",
          space: "O(h) stack",
          notes: "Balanced variants (AVL/Red-Black) eliminate O(n) worst case."
        },
        examples: [
          {
            title: "Range-Bounded BST Validation (Java)",
            description: "Uses `long` min/max bounds to handle `Integer.MIN_VALUE` and `MAX_VALUE` edge values cleanly.",
            language: "java",
            code: `boolean isValidBST(TreeNode node, long min, long max) {
    if (node == null) return true;
    if (node.val <= min || node.val >= max) return false;
    return isValidBST(node.left, min, node.val)
        && isValidBST(node.right, node.val, max);
}`,
            output: `Prevents subtle invalid grandchild violations like [5, 1, 6, null, null, 3, 7].`
          }
        ],
        prosCons: {
          advantages: ["Dynamic sorted set with O(log n) avg lookup, rank, and range scans"],
          disadvantages: ["Unbalanced insertion orders collapse runtime to O(n)"],
          useCases: ["In-memory sorted dictionaries, order-statistic tracking, range filtering"]
        },
        quickRevision: [
          {
            id: "qr-dsa-bstonly-1",
            type: "Scenario",
            question: "When deleting a BST node with **two children**, why is replacing it with its **Inorder Successor** always safe and guaranteed not to trigger another 2-child deletion?",
            answer: "The Inorder Successor is the leftmost node of the right subtree — meaning its `left` pointer is guaranteed `null` (at most 1 right child!).",
            explanation: "Replacing the key preserves strict BST ordering while reducing deletion to an easy 0- or 1-child case."
          },
          {
            id: "qr-dsa-bstonly-2",
            type: "Conceptual",
            question: "You traverse a Binary Tree and verify `node.left.val < node.val < node.right.val` holds true at every node. Is this sufficient to prove it is a valid BST?",
            answer: "**No!** A node deep inside `root.left.right` could still exceed `root.val`, breaking the global BST property.",
            explanation: "Always enforce global `(min, max)` interval inheritance from ancestors."
          },
          {
            id: "qr-dsa-bstonly-3",
            type: "Technical",
            question: "How many structurally distinct BSTs can be formed using the keys `{1, 2, 3}`?",
            answer: "**5** distinct BSTs (Catalan number $C_3 = \\frac{1}{4}\\binom{6}{3} = 5$).",
            explanation: "Summing root choices `1` (2 right shapes), `2` (1×1 balanced), and `3` (2 left shapes) gives $2 + 1 + 2 = 5$."
          }
        ]
      },
      {
        id: "dsa-bst-avl",
        title: "AVL Trees, Red-Black Trees & Self-Balancing Rotations",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "An **AVL Tree** is a strictly self-balancing BST maintaining balance factor $|\\text{height}(\\text{left}) - \\text{height}(\\text{right})| \\le 1$ at every node via $O(1)$ tree rotations. **Red-Black Trees** relax height slightly ($h \\le 2\\log_2 n$) to bound rebalancing rotations to at most 2–3 per update.",
        whyItExists:
          "Guarantees worst-case $O(\\log n)$ search, insert, and delete regardless of adversarial or sorted insertion order.",
        howItWorks:
          "- **4 AVL Rotations**: (1) **LL** -> Right Rotate; (2) **RR** -> Left Rotate; (3) **LR** -> Left Rotate child, then Right Rotate parent; (4) **RL** -> Right Rotate child, then Left Rotate parent.\n\n- **AVL vs Red-Black**: AVL is strictly shorter ($\\le 1.44 \\log_2 n$), making lookups slightly faster; Red-Black (`TreeMap`, `std::map`, Linux CFS) trades slightly taller paths for fewer rotations on heavy write workloads.",
        keyDetails: [
          "**Fibonacci Lower Bound**: Minimum nodes for an AVL tree of height $h$ obeys $N(h) = 1 + N(h-1) + N(h-2)$ — closely tied to Fibonacci growth, proving $h = O(\\log n)$ strictly!"
        ],
        comparisonTable: {
          title: "Unbalanced BST vs AVL Tree vs Red-Black Tree",
          headers: ["Property", "Unbalanced BST", "AVL Tree", "Red-Black Tree"],
          rows: [
            ["Max Height", "n - 1", "1.44 * log2(n)", "2 * log2(n)"],
            ["Lookup Speed", "O(n) worst", "Fastest (strictly minimal height)", "Slightly slower than AVL"],
            ["Insert/Delete Rotations", "0", "Up to O(log n) rotations on delete", "At most 2 (insert) or 3 (delete) rotations"]
          ]
        },
        examples: [
          {
            title: "AVL Right Rotation Implementation (C)",
            description: "Restores LL balance factor in O(1) time while preserving inorder sequence.",
            language: "c",
            code: `struct AVLNode { int key, height; struct AVLNode *left, *right; };
int h(struct AVLNode* n) { return n ? n->height : 0; }

struct AVLNode* rightRotate(struct AVLNode* y) {
    struct AVLNode* x = y->left;
    struct AVLNode* T2 = x->right;
    x->right = y;
    y->left = T2;
    y->height = 1 + (h(y->left) > h(y->right) ? h(y->left) : h(y->right));
    x->height = 1 + (h(x->left) > h(x->right) ? h(x->left) : h(x->right));
    return x;
}`,
            output: `Preserves L < x < T2 < y < R strictly.`
          }
        ],
        prosCons: {
          advantages: ["Eliminates sorted-input O(n) worst-case collapse completely"],
          disadvantages: ["Extra height/color metadata per node plus pointer rotation logic"],
          useCases: ["Java `TreeMap`/`TreeSet`, C++ `std::map`, read-heavy in-memory indexes"]
        },
        quickRevision: [
          {
            id: "qr-dsa-bst-1",
            type: "Scenario",
            question: "You insert `30, 10, 20` sequentially into an empty AVL tree. Which rotation applies, and which key sits at root?",
            answer: "**LR Double Rotation**; **`20`** becomes root with children `10` and `30`.",
            explanation: "Rotate left around 10, then rotate right around 30."
          },
          {
            id: "qr-dsa-avl-2",
            type: "Comparison",
            question: "Why did Java's `TreeMap` and C++'s `std::map` choose **Red-Black Trees** instead of **AVL Trees**?",
            answer: "Red-Black Trees require **at most 3 rotations on deletion** (`O(1)` structural rewires), whereas AVL deletion can cascade rotations all the way up to the root (`O(log n)` rotations) under write-heavy map updates.",
            explanation: "Slightly relaxed height (`2 log n` vs `1.44 log n`) yields faster general-purpose insert/erase balance."
          },
          {
            id: "qr-dsa-avl-3",
            type: "Technical",
            question: "What is the **minimum** number of nodes in an AVL tree of height **4** (empty = -1, single node = 0)?",
            answer: "**12 nodes** ($N(0)=1, N(1)=2, N(2)=4, N(3)=7, N(4)=12$).",
            explanation: "Recurrence $N(h) = 1 + N(h-1) + N(h-2)$ matches `Fib(h+3) - 1`."
          }
        ]
      }
    ]
  },
  {
    id: "dsa-heaps-tries-topic",
    title: "6. Heaps, Priority Queues & Tries",
    summary: "Binary array heaps, O(n) Floyd heapify, priority queues, and prefix Tries / Radix compression.",
    concepts: [
      {
        id: "dsa-heaps-priority-queues",
        title: "Binary Heaps & Priority Queues",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "A **Binary Heap** is a Complete Binary Tree packed inside a contiguous array obeying the **Heap Property** (`parent <= children` for Min-Heap; `parent >= children` for Max-Heap), serving as the standard backing structure for a **Priority Queue**.",
        whyItExists:
          "Schedulers and Top-K algorithms repeatedly extract only the extreme (`min`/`max`) element without paying $O(n \\log n)$ full sort overhead.",
        howItWorks:
          "- **Array Index Arithmetic (0-indexed)**: `left = 2i + 1`, `right = 2i + 2`, `parent = (i - 1) / 2`.\n\n- **Insert (`O(log n)`)**: Append at end and **Sift Up** while violating parent.\n\n- **Extract Min (`O(log n)`)**: Swap root with last element, pop last, **Sift Down** swapped element along smaller child.\n\n- **Floyd's Linear Build (`O(n)`)**: Iterating `siftDown` backward from `n/2 - 1` to `0` builds a heap in **$O(n)$**, NOT $O(n \\log n)$!",
        keyDetails: [
          "**Top-K Largest Streaming Pattern**: Keep a **Min-Heap of size K** (evict min whenever size > K) for $O(n \\log K)$ time and $O(K)$ space.",
          "**Two-Heap Running Median**: Max-Heap holds smaller half, Min-Heap holds larger half, kept within size delta $\\le 1$ for $O(1)$ median peek!"
        ],
        complexity: {
          timeBest: "O(1) peek, O(n) build",
          timeAverage: "O(log n) push/pop",
          timeWorst: "O(log n) push/pop",
          space: "O(n) flat array",
          notes: "Arbitrary key search/delete inside a standard heap is O(n)."
        },
        examples: [
          {
            title: "Top-K Largest Elements in Stream (Java)",
            description: "Min-Heap caps RAM at O(k) across massive input streams.",
            language: "java",
            code: `List<Integer> topKLargest(int[] nums, int k) {
    PriorityQueue<Integer> minHeap = new PriorityQueue<>();
    for (int x : nums) {
        minHeap.offer(x);
        if (minHeap.size() > k) minHeap.poll();
    }
    return new ArrayList<>(minHeap);
}`,
            output: `Root always equals the K-th largest element seen so far.`
          }
        ],
        prosCons: {
          advantages: ["Zero pointer overhead, O(1) min/max peek, and O(n) heapify construction"],
          disadvantages: ["Cannot perform O(log n) sorted range iteration or fast arbitrary-value search"],
          useCases: ["Dijkstra shortest paths, OS task queues, K-way external merge sort"]
        },
        quickRevision: [
          {
            id: "qr-dsa-ht-1",
            type: "Conceptual",
            question: "Why does finding the **3rd largest** number across 100M streamed scores use a **Min-Heap** of size 3 instead of a Max-Heap?",
            answer: "Keeping the 3 largest scores in a Min-Heap puts the smallest of those top 3 at the root — so incoming weaker scores get evicted in O(1) peek / O(log K) pop!",
            explanation: "With a Max-Heap of size 3, peeking wouldn't tell you the cutoff threshold to evict."
          },
          {
            id: "qr-dsa-heap-2",
            type: "Technical",
            question: "In an unsorted array `[10, 20, 15, 30, 40]`, what is the time complexity of building a valid Max-Heap bottom-up via `heapify` vs pushing elements one-by-one into an empty heap?",
            answer: "Bottom-up Floyd `heapify` takes **$O(n)$**, whereas inserting one-by-one (`siftUp`) takes **$O(n \\log n)$** worst-case!",
            explanation: "In bottom-up heapify, 50% of nodes are leaves doing 0 swaps, 25% sift at most 1 hop, etc.: $\\sum_{h=0}^{\\log n} \\frac{n}{2^{h+1}} \\cdot h = O(n)$."
          },
          {
            id: "qr-dsa-heap-3",
            type: "Output-Based",
            question: "In a 0-indexed Max-Heap array `[90, 70, 80, 30, 50, 60]`, what indices hold the children of `70` (index `1`)?",
            answer: "Indices **`3` (`30`)** and **`4` (`50`)**.",
            explanation: "`2 * 1 + 1 = 3` and `2 * 1 + 2 = 4`."
          }
        ]
      },
      {
        id: "dsa-heaps-tries",
        title: "Tries (Prefix Trees) & Radix Compression",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "A **Trie** (Prefix Tree / Digital Tree) is an ordered tree storing strings edge-by-character so keys sharing common prefixes share identical ancestor paths cleanly from the root.",
        whyItExists:
          "Hash tables lookup full keys cleanly in $O(L)$ yet CANNOT answer `'all words starting with auto...'` or `'longest matching IP prefix'` without scanning the entire table.",
        howItWorks:
          "- **Node Structure**: Fixed child pointer array `children[26]` (or `HashMap<Character, TrieNode>` for large Unicode alphabets) plus boolean `isEndOfWord` (and optional frequency count for autocomplete ranking!).\n\n- **Prefix vs Exact Search**: Walk string length $L$ character by character. Reaching end confirms prefix existence (`startsWith`); `node.isEndOfWord == true` confirms exact word match!\n\n- **Radix Tree (Compressed Trie)**: Collapses single-child linear chains into whole multi-character edge labels, slashing node allocations dramatically.",
        keyDetails: [
          "**Worst-Case Independence of N**: Searching `'algorithm'` takes 9 array hops whether the Trie stores 100 words or 100 million words!",
          "**Binary Bitwise Trie**: Uses `children[0..1]` over 32 bits from MSB to LSB to solve **Maximum XOR of Two Numbers in an Array** cleanly in $O(32N)$!"
        ],
        complexity: {
          timeBest: "O(L) insert/search/prefix",
          timeAverage: "O(L)",
          timeWorst: "O(L) (L = key length)",
          space: "O(TotalChars * AlphabetSize)",
          notes: "AlphabetSize=26 pointer arrays allocate ~208 bytes/node on 64-bit systems unless HashMap/Radix is used."
        },
        examples: [
          {
            title: "Prefix Trie Implementation in C++",
            description: "Clean insert, exact search, and startsWith operations in O(L).",
            language: "cpp",
            code: `struct TrieNode {
    TrieNode* child[26] = {};
    bool isEnd = false;
};

class Trie {
    TrieNode* root = new TrieNode();
public:
    void insert(const std::string& w) {
        TrieNode* cur = root;
        for (char c : w) {
            int i = c - 'a';
            if (!cur->child[i]) cur->child[i] = new TrieNode();
            cur = cur->child[i];
        }
        cur->isEnd = true;
    }
    bool startsWith(const std::string& p) {
        TrieNode* cur = root;
        for (char c : p) {
            if (!cur->child[c - 'a']) return false;
            cur = cur->child[c - 'a'];
        }
        return true;
    }
};`,
            output: `Prefix lookup executes in exact O(p.size()) regardless of dictionary word count.`
          }
        ],
        prosCons: {
          advantages: ["O(L) prefix matching, zero hash collisions, naturally sorted lexicographical traversal"],
          disadvantages: ["High RAM consumption for naive fixed `26`-pointer child arrays on sparse dictionaries"],
          useCases: ["Search-bar autocomplete, IP routing tables (Longest Prefix Match), Word Search II, Max XOR"]
        },
        quickRevision: [
          {
            id: "qr-dsa-trie-1",
            type: "Comparison",
            question: "When searching exact strings like `\"apple\"`, why might a `HashSet<String>` still beat a `Trie` on RAM & CPU cache, and when does the `Trie` win cleanly?",
            answer: "`HashSet` stores one compact flat string with zero pointer-chasing per character; `Trie` wins decisively for **prefix autocompletion**, **wildcard matching**, and **longest prefix matches**.",
            explanation: "A HashSet hashes the whole string at once, making partial prefix queries impossible without scanning all entries."
          },
          {
            id: "qr-dsa-trie-2",
            type: "Technical",
            question: "If you store `10,000` lowercase strings of max length `20` inside a standard Trie, what is the worst-case lookup time complexity in terms of dictionary size `N = 10,000`?",
            answer: "$O(L) = O(20) = O(1)$ with respect to `N`!",
            explanation: "Trie search depth strictly depends on query word length `L`, completely independent of total dictionary size `N`."
          },
          {
            id: "qr-dsa-trie-3",
            type: "Scenario",
            question: "How do you solve **Maximum XOR of two numbers** in an array of `10^5` integers in $O(32N)$ instead of $O(N^2)$?",
            answer: "Insert each integer's 32-bit binary representation (MSB -> LSB) into a **Binary Trie (`0`/`1` edges)** and greedily walk the **opposite bit** (`bit ^ 1`) at each level when querying.",
            explanation: "Flipping the highest differing MSB bit maximizes XOR magnitude greedily."
          }
        ]
      }
    ]
  },
  {
    id: "dsa-graphs-topic",
    title: "7. Graphs & Graph Traversal (BFS / DFS)",
    summary: "Adjacency List vs Adjacency Matrix, BFS shortest hop paths, DFS 3-color cycle detection, and Bipartite checks.",
    concepts: [
      {
        id: "dsa-graphs-traversal",
        title: "Graph Representations & BFS / DFS Traversals",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "A **Graph** $G = (V, E)$ models vertices connected by directed or undirected, weighted or unweighted edges, represented via **Adjacency List** ($O(V + E)$) or **Adjacency Matrix** ($O(V^2)$), and traversed cleanly via **BFS** (FIFO Queue) or **DFS** (Stack/Recursion).",
        whyItExists:
          "Road networks, dependency DAGs, social graphs, and state transitions contain arbitrary connections and cycles that trees cannot capture.",
        howItWorks:
          "- **Adjacency List vs Matrix**: Sparse graphs ($E \\ll V^2$) strictly use Adjacency Lists; dense tiny graphs needing $O(1)$ edge queries `(u, v)` use an Adjacency Matrix.\n\n- **BFS (`Queue`)**: Explores concentric distance rings cleanly — guarantees shortest unweighted hop distance on first discovery.\n\n- **DFS (`Recursion/Stack`)**: Ideal for connected components, bridges/articulation points, topological sort, and **3-Color Directed Cycle Detection** (`UNVISITED / VISITING / DONE`).",
        keyDetails: [
          "**Bipartite Graph Check**: A graph is Bipartite iff it contains **NO odd-length cycle**, tested cleanly in $O(V + E)$ via 2-coloring BFS/DFS!"
        ],
        comparisonTable: {
          title: "BFS vs DFS Comparison",
          headers: ["Criterion", "Breadth-First Search (BFS)", "Depth-First Search (DFS)"],
          rows: [
            ["Data Structure", "FIFO Queue", "Call Stack / Explicit Stack"],
            ["Unweighted Shortest Path", "Yes — guaranteed minimum edges", "No"],
            ["Directed Cycle / SCC", "Kahn's Indegree Topological Check", "3-Color Back-Edge Detection & Tarjan SCC"],
            ["Time Complexity (List)", "O(V + E)", "O(V + E)"]
          ]
        },
        examples: [
          {
            title: "BFS Unweighted Shortest Path Template (C++)",
            description: "Single pass computes shortest hop counts from src in O(V + E).",
            language: "cpp",
            code: `std::vector<int> bfsShortest(int n, const std::vector<std::vector<int>>& adj, int src) {
    std::vector<int> dist(n, -1);
    std::queue<int> q;
    dist[src] = 0;
    q.push(src);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    return dist;
}`,
            output: `dist[v] holds exact minimum hop count from src (-1 if unreachable).`
          }
        ],
        prosCons: {
          advantages: ["Adjacency list scales cleanly to million-node sparse social/web graphs"],
          disadvantages: ["Matrix wastes O(V^2) space on sparse graphs; deep recursive DFS risks stack overflow"],
          useCases: ["Shortest hop routing, dependency cycle detection, connected components, grid flood-fill"]
        },
        quickRevision: [
          {
            id: "qr-dsa-graph-1",
            type: "Conceptual",
            question: "Why does single-boolean `visited[]` fail for cycle detection in **directed** graphs while 3-state coloring (`0/1/2`) succeeds?",
            answer: "In a DAG (`A->B`, `A->C`, `B->C`), reaching `C` a second time from `B` is NOT a cycle because `C` is already finished (`state=2`). Only hitting an active ancestor (`state=1`) proves a directed cycle.",
            explanation: "Cross/forward edges hit completed `state=2` vertices cleanly without error."
          },
          {
            id: "qr-dsa-graph-2",
            type: "Technical",
            question: "What is the time complexity of BFS if the graph is stored in an **Adjacency Matrix** instead of an **Adjacency List**?",
            answer: "$O(V^2)$!",
            explanation: "Checking neighbors of each vertex requires scanning an entire row of length `V` (`V * V = V^2`), even if `E` is tiny."
          },
          {
            id: "qr-dsa-graph-3",
            type: "Scenario",
            question: "How can you check in linear $O(V + E)$ time whether a team scheduling graph can be split into two conflict-free groups (**Bipartite Check**)?",
            answer: "Run BFS/DFS 2-coloring (`Color 0` / `Color 1`); if any edge connects two endpoints of the exact same color, an odd cycle exists and it is **NOT** bipartite.",
            explanation: "Every tree and every even-cycle graph is cleanly 2-colorable."
          }
        ]
      }
    ]
  },
  {
    id: "dsa-linear-opt-topic",
    title: "8. Linear Patterns: Sliding Window, Two Pointers & Prefix Sum",
    summary: "O(n) subarray & pair optimization techniques avoiding quadratic re-scans.",
    concepts: [
      {
        id: "dsa-linear-patterns",
        title: "Sliding Window & Two Pointers",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "**Sliding Window** maintains a contiguous dynamic subarray `[left..right]` updating running aggregates incrementally in $O(1)$ per pointer step. **Two Pointers** moves paired indices across sorted arrays (opposite ends) or slow/fast write cursors in one linear scan.",
        whyItExists:
          "Eliminates nested $O(n^2)$ loop scans across contiguous subarrays and sorted pairs.",
        howItWorks:
          "- **Fixed Window (`size = K`)**: Add `nums[right]`, subtract `nums[right - K]` once window fills.\n\n- **Variable Window**: Expand `right`; while condition breaks (e.g., `distinctChars > K` or `sum >= target`), shrink `left` cleanly.\n\n- **Monotonicity Rule**: Sliding Window shrinking works ONLY when shrinking moves the window metric monotonically (fails if negative numbers exist in sum problems!).",
        keyDetails: [
          "**Each Pointer Moves <= N Times**: Total iterations $\\le 2N = O(n)$ even with a `while` loop nested inside a `for` loop!"
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1) to O(K) window map",
          notes: "Two Pointers on unsorted inputs adds O(n log n) upfront sort if ordering is needed."
        },
        examples: [
          {
            title: "Longest Substring Without Repeating Characters (Java)",
            description: "Jumps left pointer directly past duplicate index in O(n).",
            language: "java",
            code: `int lengthOfLongestUnique(String s) {
    int[] last = new int[256];
    Arrays.fill(last, -1);
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (last[c] >= left) left = last[c] + 1; // shrink past previous duplicate
        last[c] = right;
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
            output: `Single linear scan with O(1) alphabet array.`
          }
        ],
        prosCons: {
          advantages: ["Cuts O(n^2) subarray/pair searches down to O(n) with tiny O(1)/O(K) space"],
          disadvantages: ["Variable sliding window breaks when negative values destroy monotonicity"],
          useCases: ["Longest unique substring, Container With Most Water, 3Sum sorted inner loop, rate limiters"]
        },
        quickRevision: [
          {
            id: "qr-dsa-pat-1",
            type: "Comparison",
            question: "Why does variable Sliding Window **fail** on shortest subarray with sum $\\ge K$ when negative integers exist?",
            answer: "Negative elements violate monotonicity — shrinking `left` can *increase* the sum instead of decreasing it!",
            explanation: "Use Prefix Sums + Monotonic Deque (or Prefix Sum + HashMap for exact equal sum) when negative numbers are allowed."
          },
          {
            id: "qr-dsa-pat-2",
            type: "Output-Based",
            question: "How many total pointer advances occur across `left` and `right` combined when running `while (windowSum > target) windowSum -= a[left++];` inside `for (int right = 0; right < n; right++)`?",
            answer: "At most **`2n`** total steps ($O(n)$ linear time!), NEVER $O(n^2)$.",
            explanation: "Both `left` and `right` only move strictly forward from `0` to `n`."
          },
          {
            id: "qr-dsa-pat-3",
            type: "Scenario",
            question: "How do you remove duplicates **in-place** from a sorted array in $O(n)$ time and $O(1)$ space?",
            answer: "Maintain a `slow` write pointer and `fast` read pointer; whenever `nums[fast] != nums[slow]`, advance `slow` and copy `nums[slow] = nums[fast]`.",
            explanation: "Zero extra arrays needed; valid unique count equals `slow + 1`."
          }
        ]
      },
      {
        id: "dsa-prefix-bit-combined",
        title: "Prefix Sum & Bit Manipulation Techniques",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        syllabusTags: ["Programming Concepts (30%)", "Algorithms for Problem Solving (10%)"],
        definition:
          "**Prefix Sum** precomputes cumulative sums `pref[i+1] = pref[i] + nums[i]` for $O(1)$ static range queries. **Bit Manipulation** applies bitwise hardware logic (`&`, `|`, `^`, `~`, `<<`, `>>`) for constant-time subsets, parity checks, and space-saving masks.",
        whyItExists:
          "Prefix Sum + HashMap solves subarray sum with negative integers cleanly in $O(n)$; bitmasks compress $2^N$ subset states cleanly into integer array indices.",
        howItWorks:
          "- **1D & 2D Prefix Sum**: `sum(L..R) = pref[R+1] - pref[L]`. **Difference Array (`diff[L] += X; diff[R+1] -= X`)** performs $Q$ static range updates in $O(1)$ per update followed by one $O(n)$ prefix pass!\n\n- **Bitwise Identities**: `x & (x - 1)` drops lowest 1-bit; `x & -x` isolates lowest 1-bit; `x ^ x = 0` isolates the single unique non-duplicate number in $O(n)$ / $O(1)$ space.",
        keyDetails: [
          "**Exact Power-of-2 Guard**: Check `n > 0 && (n & (n - 1)) == 0` (guarding `n > 0` prevents zero passing erroneously!)."
        ],
        examples: [
          {
            title: "Prefix Sum + HashMap for Subarrays Summing to K (Java)",
            description: "Solves arbitrary integer arrays including negatives in O(n).",
            language: "java",
            code: `int subarraySumEqualsK(int[] nums, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    freq.put(0, 1);
    int pref = 0, count = 0;
    for (int x : nums) {
        pref += x;
        count += freq.getOrDefault(pref - k, 0);
        freq.put(pref, freq.getOrDefault(pref, 0) + 1);
    }
    return count;
}`,
            output: `Counts all exact K-sum subarrays cleanly in O(n) time.`
          }
        ],
        prosCons: {
          advantages: ["O(1) range sums / range updates (Difference Array) and O(1) CPU bitwise speed"],
          disadvantages: ["Rebuilding prefix sums costs O(n) per live point edit (use BIT/Segment Tree for interleaved updates)"],
          useCases: ["Immutable range analytics, batch calendar interval overlaps (Difference Array), single-number XOR, bitmask DP"]
        },
        quickRevision: [
          {
            id: "qr-dsa-pb-1",
            type: "Output-Based",
            question: "What does `int single = 0; for (int x : nums) single ^= x;` return for `[4, 1, 2, 1, 2]`, and why?",
            answer: "**`4`** (`1^1=0`, `2^2=0`, `4^0=4`).",
            explanation: "XOR is commutative & associative (`a ^ a = 0`, `a ^ 0 = a`), canceling all paired duplicates in O(1) space."
          },
          {
            id: "qr-dsa-pb-2",
            type: "Scenario",
            question: "You receive `100,000` range-increment updates `[L, R] += 5` on an initially zero array of length `10^5`, then query the final array ONCE. How do you achieve $O(Q + N)$ total instead of $O(Q \\cdot N)$?",
            answer: "Use a **Difference Array**: apply `diff[L] += 5; diff[R + 1] -= 5;` in $O(1)$ per query, then compute one prefix sum sweep at the end!",
            explanation: "Difference arrays invert Prefix Sums cleanly when updates happen in bulk before reads."
          },
          {
            id: "qr-dsa-pb-3",
            type: "Technical",
            question: "Why does `freq.put(0, 1)` have to initialize the Prefix Sum HashMap before looping over `nums`?",
            answer: "To count valid subarrays starting cleanly from index `0` where `pref == k` (`pref - k == 0` hits `freq.get(0) = 1`)!",
            explanation: "Missing `(0 -> 1)` drops every matching prefix `[0..i]` silently."
          }
        ]
      }
    ]
  },
  {
    id: "dsa-advanced-trees-topic",
    title: "9. Disjoint Set Union (DSU), Segment Trees & Fenwick Trees",
    summary: "Near-O(1) Union-Find with path compression, Fenwick (BIT), and Lazy Segment Trees.",
    concepts: [
      {
        id: "dsa-dsu-union-find",
        title: "Disjoint Set Union (DSU / Union-Find)",
        difficulty: "Advanced",
        estimatedReadMins: 7,
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "**Disjoint Set Union (DSU)** maintains dynamic non-overlapping sets supporting two operations in $O(\\alpha(N)) \\approx O(1)$ amortized time: `find(x)` (returns set representative) and `unite(a, b)` (merges two components).",
        whyItExists:
          "Checking whether two nodes are connected while thousands of network links appear dynamically would take $O(V + E)$ per BFS query without DSU.",
        howItWorks:
          "- **Path Compression**: Inside `find(x)`, rewire `parent[x] = find(parent[x])` directly to the root, flattening paths permanently.\n\n- **Union by Rank / Size**: Always attach the smaller/shorter tree under the larger root so tree depth never exceeds $\\log_2 N$ even before path compression.",
        keyDetails: [
          "**Inverse Ackermann Bound $\\alpha(N)$**: Combining Path Compression + Union by Size yields $\\alpha(N) \\le 4$ for any $N$ up to $10^{80}$ (practically constant time!)."
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(alpha(N)) amortized",
          timeWorst: "O(alpha(N)) amortized",
          space: "O(N)",
          notes: "Only O(log N) if using rollback DSU without path compression."
        },
        examples: [
          {
            title: "DSU with Path Compression & Size (C++)",
            description: "Standard template for Kruskal MST and dynamic connectivity.",
            language: "cpp",
            code: `struct DSU {
    std::vector<int> parent, sz;
    DSU(int n) : parent(n), sz(n, 1) {
        for (int i = 0; i < n; i++) parent[i] = i;
    }
    int find(int x) {
        return parent[x] == x ? x : (parent[x] = find(parent[x]));
    }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) std::swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
};`,
            output: `unite(a, b) returns false iff adding edge (a, b) creates an undirected cycle!`
          }
        ],
        prosCons: {
          advantages: ["Practically O(1) dynamic connectivity & cycle detection in ~15 lines of code"],
          disadvantages: ["Standard path-compressed DSU does not support edge deletion cleanly"],
          useCases: ["Kruskal's MST, Redundant Connection, Accounts Merge, dynamic network islands"]
        },
        quickRevision: [
          {
            id: "qr-dsa-dsu-1",
            type: "Scenario",
            question: "How does `DSU.unite(u, v)` detect a cycle in an undirected graph in one single check?",
            answer: "If `find(u) == find(v)` BEFORE merging, `u` and `v` already share a connected path — adding edge `(u, v)` forms a cycle immediately!",
            explanation: "Used directly by Kruskal's MST to discard cycle-creating edges cleanly."
          },
          {
            id: "qr-dsa-dsu-2",
            type: "Conceptual",
            question: "If you implement **Path Compression** *without* **Union by Rank/Size**, or **Union by Size** *without* **Path Compression**, what happens to worst-case time?",
            answer: "Using **either one alone** yields **$O(\\log N)$** amortized/worst per operation; combining **BOTH** slashes it cleanly to **$O(\\alpha(N))$**!",
            explanation: "Path compression flattens queries while rank/size caps initial tree attachment height."
          },
          {
            id: "qr-dsa-dsu-3",
            type: "Output-Based",
            question: "Starting with 5 isolated nodes `{0,1,2,3,4}`, you execute `unite(0,1)`, `unite(2,3)`, `unite(1,2)`, `unite(0,3)`. How many disjoint components remain, and how many merges succeeded?",
            answer: "**2 components** (`{0,1,2,3}` and `{4}`); **`3` merges succeeded** (`unite(0,3)` returned `false`!).",
            explanation: "`0` and `3` already belong to the merged component after `unite(1,2)`."
          }
        ]
      },
      {
        id: "dsa-bit-dsu-range",
        title: "Segment Trees & Fenwick Trees (Binary Indexed Trees)",
        difficulty: "Advanced",
        estimatedReadMins: 9,
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "**Fenwick Trees (BIT)** and **Segment Trees** maintain dynamic arrays supporting **both point/range updates AND range queries** in **$O(\\log N)$** — bridging the gap where static Prefix Sums take $O(N)$ per update.",
        whyItExists:
          "Live leaderboards, order books, and range-min/max analytics interleave updates and `[L..R]` queries thousands of times per second.",
        howItWorks:
          "- **Fenwick Tree (`bit[n+1]`)**: 1-indexed array jumping via lowest set bit `i & (-i)`. Update climbs parents via `i += i & (-i)`; prefix query climbs down via `i -= i & (-i)`. Tiny memory (`N`), ultra-fast (`~10 lines`), yet **requires invertible operations** (`+`, `^`) so `[L..R] = query(R) - query(L-1)`!\n\n- **Segment Tree (`tree[4*N]`)**: Explicit binary tree where node covers `[L..R]` and splits cleanly into `[L..mid]` + `[mid+1..R]`. Handles **non-invertible ops (`min`, `max`, `gcd`)** AND supports **Range Updates (`[L..R] += delta`)** cleanly in $O(\\log N)$ via **Lazy Propagation**!",
        keyDetails: [
          "**4N Array Size Bound**: Because padding $N$ up to the next power of 2 takes $< 2N$ leaves and a full binary tree doubles size -> strictly $< 4N$ tree nodes."
        ],
        comparisonTable: {
          title: "Prefix Sum vs Fenwick Tree (BIT) vs Segment Tree",
          headers: ["Structure", "Memory", "Point Update", "Range Query", "Range `min`/`max` + Lazy Range Update?"],
          rows: [
            ["Prefix Sum", "N", "O(N)", "O(1)", "No"],
            ["Fenwick Tree (BIT)", "N + 1", "O(log N)", "O(log N)", "No (sum/XOR invertible only)"],
            ["Segment Tree", "4N", "O(log N)", "O(log N)", "Yes (All associative ops + Lazy)"]
          ]
        },
        examples: [
          {
            title: "Fenwick Tree Point Update & Prefix Sum (C++)",
            description: "Minimal 12-line BIT answering dynamic prefix sums in O(log N).",
            language: "cpp",
            code: `struct BIT {
    int n;
    std::vector<long long> bit;
    BIT(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, long long delta) {        // 1-indexed
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    long long prefix(int i) {
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
    long long rangeSum(int l, int r) { return prefix(r) - prefix(l - 1); }
};`,
            output: `Updates and queries execute in <= log2(N) bit jumps.`
          }
        ],
        prosCons: {
          advantages: ["Handles live interleaved updates & range queries cleanly in O(log N)"],
          disadvantages: ["Segment trees take 4N RAM; BIT cannot answer dynamic Range Minimum Queries directly"],
          useCases: ["Inversion count in streams, dynamic RMQ/leaderboard queries, rectangle union area"]
        },
        quickRevision: [
          {
            id: "qr-dsa-adv-1",
            type: "Comparison",
            question: "Why can a **Segment Tree** compute dynamic Range Minimum Queries (`min(L..R)`) cleanly while a standard **Fenwick Tree (BIT)** cannot?",
            answer: "`min(L..R)` has no subtraction inverse — knowing `min(1..R)` and `min(1..L-1)` does NOT let you recover `min(L..R)` cleanly, whereas `+` and `^` invert via `-` and `^`!",
            explanation: "Segment trees combine disjoint child subranges bottom-up without needing subtraction."
          },
          {
            id: "qr-dsa-seg-2",
            type: "Technical",
            question: "What problem does **Lazy Propagation** solve in a Segment Tree?",
            answer: "Performing a **Range Update** (e.g., add `+10` to every element in `[L..R]`) in **$O(\\log N)$** instead of $O(N)$ by deferring pushes cleanly to descendant nodes only when actually visited later!",
            explanation: "Pending updates wait in a `lazy[node]` buffer until deeper subranges are queried or split."
          },
          {
            id: "qr-dsa-seg-3",
            type: "Output-Based",
            question: "In a 1-indexed Fenwick Tree of size `n = 16`, which index does `add(6, delta)` jump to right after updating `bit[6]`?",
            answer: "**`bit[8]`**, then **`bit[16]`** (`6 = 0110_2`, `6 & -6 = 2 -> 6 + 2 = 8`; `8 & -8 = 8 -> 8 + 8 = 16`).",
            explanation: "Each jump adds its own lowest set bit `i & -i`."
          }
        ]
      }
    ]
  }
];
