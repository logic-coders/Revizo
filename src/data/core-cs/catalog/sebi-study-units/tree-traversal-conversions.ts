import type { CoreCSConcept } from "@/types/core-cs";

export const TREE_TRAVERSAL_CONVERSIONS_CONCEPT: CoreCSConcept = {
  id: "dsa-tree-traversal-conversions",
  title: "Tree Traversal Conversions & Unique Binary Tree Reconstruction",
  difficulty: "Intermediate",
  estimatedReadMins: 14,
  subtopic: "Tree Traversals & Reconstruction",
  interactiveType: "tree-traversal",
  phaseAlignment: "Both",
  examRelevance: [
    {
      exam: "SEBI",
      priority: "High",
      note: "Frequently tested in both Phase I and Phase II IT papers via manual Pre/In/Post conversion and Catalan count questions.",
    },
    {
      exam: "GATE",
      priority: "High",
      note: "Classic GATE CS/IT staple: unique reconstruction conditions, Pre+Post ambiguity, and BST single-traversal recovery.",
    },
    {
      exam: "RBI",
      priority: "High",
      note: "Direct conversion MCQs (Pre+In -> Post, Post+In -> Pre) and expression tree prefix/postfix questions.",
    },
    {
      exam: "TRE",
      priority: "High",
      note: "Tests traversal order definitions, recursive vs Morris space complexity, and binary tree counting.",
    },
  ],
  syllabusTags: [
    "Programming Concepts (30%)",
    "Data Structures & Algorithms",
    "Trees & Traversals",
  ],
  definition:
    "**Tree Traversal Conversion** is the systematic process of reconstructing a binary tree's exact parent-child topology from one or more linear traversal sequences (**Preorder**, **Inorder**, **Postorder**, or **Level-Order**) and deriving the remaining traversal orders—or determining when the given sequence(s) do not uniquely identify a single tree.",
  whyItExists:
    "Pointer-based trees live in non-contiguous heap memory and cannot be serialized or transmitted directly as a single linear byte stream without losing structural links. Traversal conversions solve both **serialization/deserialization** (storing and rebuilding ASTs, DOMs, or search trees) and **structural verification** (checking whether a claimed pair of traversals can even belong to a valid binary tree).",
  workedExample: {
    title: "Manual Preorder + Inorder -> Binary Tree -> Postorder (7-Node Asymmetric Tree)",
    scenario:
      "Given Preorder = `[A, B, D, E, G, C, F]` and Inorder = `[D, B, G, E, A, C, F]` (all node labels distinct), reconstruct the unique binary tree by hand and derive its Postorder and Level-Order traversals.",
    expectedOutcome:
      "Root `A` splits Inorder into Left `[D, B, G, E]` (4 nodes) and Right `[C, F]` (2 nodes). Recursing on each slice yields Postorder = `[D, G, E, B, F, C, A]` and Level-Order = `[A, B, C, D, E, F, G]`.",
  },
  visual: {
    title: "7-Node Asymmetric Binary Tree with Preorder, Inorder & Postorder",
    caption:
      "Preorder = A B D E G C F | Inorder = D B G E A C F | Postorder = D G E B F C A",
    spec: {
      kind: "tree",
      viewBoxWidth: 540,
      viewBoxHeight: 260,
      nodes: [
        { id: "A", x: 270, y: 34, label: "A", sub: "Pre:1 | In:5 | Post:7", highlight: "accent" },
        { id: "B", x: 155, y: 102, label: "B", sub: "Pre:2 | In:2 | Post:4", highlight: "warn" },
        { id: "C", x: 385, y: 102, label: "C", sub: "Pre:6 | In:6 | Post:6", highlight: "warn" },
        { id: "D", x: 90, y: 170, label: "D", sub: "Pre:3 | In:1 | Post:1", highlight: "success" },
        { id: "E", x: 220, y: 170, label: "E", sub: "Pre:4 | In:4 | Post:3", highlight: "warn" },
        { id: "F", x: 445, y: 170, label: "F", sub: "Pre:7 | In:7 | Post:5", highlight: "success" },
        { id: "G", x: 175, y: 234, label: "G", sub: "Pre:5 | In:3 | Post:2", highlight: "success" },
      ],
      edges: [
        { from: "A", to: "B", label: "L", highlight: true },
        { from: "A", to: "C", label: "R" },
        { from: "B", to: "D", label: "L" },
        { from: "B", to: "E", label: "R", highlight: true },
        { from: "E", to: "G", label: "L", highlight: true },
        { from: "C", to: "F", label: "R" },
      ],
    },
    components: [
      {
        label: "Root A (Accent)",
        desc: "First element of Preorder (pos 1) and last element of Postorder (pos 7); partitions Inorder at pos 5.",
      },
      {
        label: "Internal Nodes B, C, E (Warn)",
        desc: "Each acts as the local root of its own Inorder slice; note E has only a left child G.",
      },
      {
        label: "Leaves D, G, F (Success)",
        desc: "Base-case singletons in Inorder where Left and Right sub-slices are empty.",
      },
    ],
    walkthroughSteps: [
      "Read `A` from Preorder[0]. Locate `A` in Inorder `[D, B, G, E, A, C, F]` -> Left slice `[D, B, G, E]` (4 nodes), Right slice `[C, F]` (2 nodes).",
      "Consume next 4 Preorder elements `[B, D, E, G]` for the left subtree: `B` splits `[D, B, G, E]` into Left `[D]` and Right `[G, E]`; `E` takes Left `[G]`.",
      "Consume remaining 2 Preorder elements `[C, F]` for the right subtree: `C` has empty Left slice and Right slice `[F]`.",
      "Read Postorder bottom-up (Left, Right, Root): `[D, G, E, B]` from left subtree, `[F, C]` from right subtree, then `A` -> `D, G, E, B, F, C, A`.",
    ],
  },
  howItWorks: `### 1. Individual Traversal Properties & Limitations (Manual First)
Before combining traversals, lock down what each single traversal tells you—and what it hides:

- **Inorder (\`Left -> Root -> Right\`)**:
  - **Property**: Every node to the left of \`X\` in Inorder lies in \`X\`'s left subtree; every node to the right lies in \`X\`'s right subtree. For a **Binary Search Tree (BST)**, Inorder is strictly sorted ascending.
  - **Limitation**: Gives **no root identification** on its own. Any node could be the root, yielding Catalan $C_n$ distinct binary trees.
- **Preorder (\`Root -> Left -> Right\`)**:
  - **Property**: The **first** element of any subtree's Preorder slice is always its **root**.
  - **Limitation**: Without Inorder, you cannot tell where the left subtree ends and the right subtree begins (e.g., \`[A, B]\` could make \`B\` either the left child or right child of \`A\`).
- **Postorder (\`Left -> Right -> Root\`)**:
  - **Property**: The **last** element of any subtree's Postorder slice is always its **root**.
  - **Limitation**: Same boundary ambiguity as Preorder when given alone.
- **Level-Order (\`BFS, Level by Level\`)**:
  - **Property**: The **first** element is the global root; nodes at depth $d$ appear before depth $d+1$.
  - **Limitation**: Alone (without \`null\` markers), it cannot distinguish whether a node at level $d+1$ is a left or right child when a parent has fewer than 2 children.

---

### 2. Preorder + Inorder -> Construct Tree & Derive Postorder (Step-by-Step)
**Manual Algorithm (No Code Needed in Exam):**
1. Take the **first** unused element from **Preorder** -> this is the current \`root\`.
2. Find \`root\` in the current **Inorder** slice.
   - Everything to the **left** of \`root\` in Inorder belongs to the **left subtree** (let its size be $L$).
   - Everything to the **right** of \`root\` in Inorder belongs to the **right subtree** (let its size be $R$).
3. Slice the next $L$ elements of Preorder for the left subtree, and the following $R$ elements for the right subtree.
4. Repeat recursively until slices are empty, then read **Postorder** (\`Left -> Right -> Root\`).

**Complete Dry-Run Table** for \`Pre = [A, B, D, E, G, C, F]\`, \`In = [D, B, G, E, A, C, F]\`:

| Step | Preorder Slice | Inorder Slice | Picked Root | Left In / Left Pre | Right In / Right Pre |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | \`[A, B, D, E, G, C, F]\` | \`[D, B, G, E, A, C, F]\` | \`A\` (Pre[0]) | \`[D, B, G, E]\` / \`[B, D, E, G]\` | \`[C, F]\` / \`[C, F]\` |
| 2 | \`[B, D, E, G]\` | \`[D, B, G, E]\` | \`B\` (Pre[1]) | \`[D]\` / \`[D]\` | \`[G, E]\` / \`[E, G]\` |
| 3 | \`[D]\` | \`[D]\` | \`D\` (leaf) | \`[]\` | \`[]\` |
| 4 | \`[E, G]\` | \`[G, E]\` | \`E\` (Pre[3]) | \`[G]\` / \`[G]\` | \`[]\` |
| 5 | \`[G]\` | \`[G]\` | \`G\` (leaf) | \`[]\` | \`[]\` |
| 6 | \`[C, F]\` | \`[C, F]\` | \`C\` (Pre[5]) | \`[]\` | \`[F]\` / \`[F]\` |
| 7 | \`[F]\` | \`[F]\` | \`F\` (leaf) | \`[]\` | \`[]\` |

**Resulting Postorder**: \`D, G, E, B, F, C, A\`.

---

### 3. Postorder + Inorder -> Construct Tree & Derive Preorder (Step-by-Step)
**Manual Algorithm (Critical Exam Rule):**
1. Scan **Postorder from RIGHT to LEFT** (\`postIdx = N - 1\` down to \`0\`). The current element is \`root\`.
2. Locate \`root\` in **Inorder** to split into Left Inorder (size $L$) and Right Inorder (size $R$).
3. **Build the RIGHT subtree FIRST**, then the **LEFT subtree** (because reading \`Left -> Right -> Root\` backward encounters \`Root\`, then \`Right\`, then \`Left\`).

**Complete Dry-Run** for \`Post = [70, 40, 20, 50, 60, 30, 10]\`, \`In = [40, 70, 20, 10, 50, 30, 60]\`:

\`\`\`
        10
       /  \\
     20    30
    /     /  \\
   40    50   60
     \\
      70
\`\`\`

| Step | Postorder (R -> L) | Inorder Slice | Picked Root | Right In (Built 1st) | Left In (Built 2nd) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | \`10\` (idx 6) | \`[40, 70, 20, 10, 50, 30, 60]\` | \`10\` | \`[50, 30, 60]\` | \`[40, 70, 20]\` |
| 2 | \`30\` (idx 5) | \`[50, 30, 60]\` | \`30\` | \`[60]\` | \`[50]\` |
| 3 | \`60\` (idx 4) | \`[60]\` | \`60\` (leaf) | \`[]\` | \`[]\` |
| 4 | \`50\` (idx 3) | \`[50]\` | \`50\` (leaf) | \`[]\` | \`[]\` |
| 5 | \`20\` (idx 2) | \`[40, 70, 20]\` | \`20\` | \`[]\` | \`[40, 70]\` |
| 6 | \`40\` (idx 1) | \`[40, 70]\` | \`40\` | \`[70]\` | \`[]\` |
| 7 | \`70\` (idx 0) | \`[70]\` | \`70\` (leaf) | \`[]\` | \`[]\` |

**Resulting Preorder**: \`10, 20, 40, 70, 30, 50, 60\`.

---

### 4. Preorder + Postorder -> Reconstruction Limitations & Uniqueness
- **General Binary Tree**: **NOT unique!** Whenever any node has **only 1 child**, Preorder and Postorder cannot distinguish whether that single child is a **left child** or a **right child**.
  - **Minimal Counterexample**:
    - Tree 1: \`A\` with left child \`B\` -> Pre = \`[A, B]\`, Post = \`[B, A]\`.
    - Tree 2: \`A\` with right child \`B\` -> Pre = \`[A, B]\`, Post = \`[B, A]\`.
    - Identical Preorder and Postorder, two distinct trees!
  - In general, if a path of length $k$ has single children at $m$ nodes, there are $2^m$ distinct trees sharing the same Pre + Post pair.
- **Full (Strict) Binary Tree Exception**: If every internal node is guaranteed to have **0 or 2 children**, Preorder + Postorder **DOES** uniquely determine the tree!
  - **Rule**: \`Pre[0]\` is \`root\`. If \`Pre.length > 1\`, \`Pre[1]\` MUST be the **left child** (since \`root\` cannot have only a right child). Locate \`Pre[1]\` in \`Post\`: everything up to \`Pre[1]\` in \`Post\` forms the left subtree; the rest (excluding \`root\`) forms the right subtree.

---

### 5. Single Traversal Given: When Is Conversion Possible?
| Given Single Traversal | Can We Recover Other Traversals? | Exact Condition & Rule |
| :--- | :--- | :--- |
| **Inorder alone** | **NO** | Yields $C_n = \\frac{1}{n+1}\\binom{2n}{n}$ distinct binary trees (e.g., $C_3 = 5$, $C_4 = 14$, $C_5 = 42$). |
| **Preorder alone (General Tree)** | **NO** | Cannot separate left vs right subtrees. |
| **Postorder alone (General Tree)** | **NO** | Cannot separate left vs right subtrees. |
| **Preorder OR Postorder of a BST** | **YES (Unique)** | Sort the given sequence ascending to obtain **Inorder**! Now you have \`Pre + In\` or \`Post + In\`, which uniquely builds the BST. |
| **Preorder OR Postorder of Expression Tree** | **YES (if operator arity is fixed)** | Each binary operator consumes exactly 2 operands (arity 2), removing split ambiguity (stack/recursive descent). |

---

### 6. Validity & Missing-Element Checks
Before reconstructing from \`(Pre, In)\` or \`(Post, In)\`, verify validity in 3 quick checks:
1. **Length & Multiset Match**: Both arrays must have the exact same length $N$ and contain the exact same multiset of node values (no missing or extra elements).
2. **Partition Set Equality**: When \`root\` splits \`In\` into \`Left_In\` (size $L$) and \`Right_In\` (size $R$), the corresponding \`Left_Pre\` (next $L$ elements in Preorder) MUST contain the **exact same set of elements** as \`Left_In\`.
   - *Example (Invalid)*: \`Pre = [1, 2, 3, 4]\`, \`In = [3, 4, 1, 2]\`. Root \`1\` gives \`Left_In = {3, 4}\` (size 2), but \`Left_Pre = Pre[1..2] = {2, 3}\`. Since \`{2, 3} != {3, 4}\`, **no binary tree exists** for this pair!
3. **Duplicate Keys Warning**: Standard \`Pre + In\` reconstruction assumes **distinct** node values. With duplicate keys, Inorder index lookup becomes ambiguous.

---

### 7. Expression Tree Construction & Traversal
- **Postfix -> Expression Tree -> Prefix / Infix**:
  1. Scan Postfix left to right with a node stack.
  2. Operand -> push single-node tree onto stack.
  3. Binary operator \`op\` -> pop \`right\` (first pop!), then pop \`left\` (second pop!), create \`Node(op, left, right)\`, push back.
  4. Read **Preorder** for **Prefix** and parenthesized **Inorder** for **Infix**.
- *Example*: Postfix \`a b + c d - *\` -> Root \`*\`, Left \`+\` (\`a, b\`), Right \`-\` (\`c, d\`) -> Prefix \`* + a b - c d\`, Infix \`((a + b) * (c - d))\`.

---

### 8. Recursive vs Iterative vs Morris Traversal Trade-Offs
- **Recursive DFS**: Cleanest code; uses implicit call stack of size $O(H)$ ($O(\\log N)$ balanced, $O(N)$ skewed).
- **Iterative DFS (Explicit Stack)**: Avoids call-stack overflow on deep skewed trees; still uses $O(H)$ auxiliary space.
- **Morris Traversal (Threaded Binary Tree)**: Uses **temporary right-child threads** from each node's inorder predecessor back to the node, achieving **$O(N)$ time and $O(1)$ auxiliary space** while restoring the tree structure on exit.`,
  keyDetails: [
    "**Uniqueness Golden Rule**: Any pair containing **Inorder** (\`Pre + In\`, \`Post + In\`, \`Level + In\`) uniquely reconstructs ANY binary tree with distinct keys.",
    "**Pre + Post Rule**: Uniquely reconstructs ONLY **Full (Strict) Binary Trees** (every internal node has 2 children); fails whenever any node has degree 1.",
    "**Post + In Direction**: Scan Postorder **right-to-left** and construct the **Right subtree before the Left subtree**.",
    "**BST Shortcut**: A single Preorder or Postorder of a **BST** is enough—sort it ascending to get Inorder, then reconstruct.",
    "**Inorder Counting**: $N$ distinct keys in Inorder correspond to $C_N = \\frac{1}{N+1}\\binom{2N}{N}$ structurally distinct binary trees.",
  ],
  diagram: {
    title: "Pre + In vs Post + In Slicing & Pre + Post Ambiguity",
    ascii: `Preorder:  [ Root | <--- Left (L) ---> | <--- Right (R) ---> ]
Inorder:   [ <--- Left (L) ---> | Root | <--- Right (R) ---> ]
Postorder: [ <--- Left (L) ---> | <--- Right (R) ---> | Root ]  (Scan R -> L!)

Pre + Post Ambiguity (General Tree with 1-child nodes):
   A              A
  /       vs       \\        Both have Pre = [A, B], Post = [B, A]
 B                  B`,
    caption:
      "Root sits at the front of Preorder, the back of Postorder, and the pivot of Inorder.",
  },
  formulas: [
    {
      id: "form-ttc-catalan",
      name: "Catalan Number of Binary Trees from Inorder",
      formula: "C_n = \\frac{1}{n+1}\\binom{2n}{n} = \\frac{(2n)!}{(n+1)!\\,n!}",
      variables: "n = number of nodes in the given Inorder sequence",
      conditions: "Applies to unlabeled binary trees or distinct-key labeled binary trees matching a fixed Inorder traversal.",
      derivation:
        "Choosing any index k (1 <= k <= n) as root leaves k-1 nodes on the left and n-k on the right: C_n = sum_{k=1}^{n} C_{k-1} C_{n-k}.",
      example:
        "For n = 4 (Inorder = [1, 2, 3, 4]): C_4 = (1/5) * C(8,4) = 70 / 5 = 14 distinct binary trees. For n = 5: C_5 = 42.",
      examApplication:
        "Direct SEBI/GATE MCQ: 'How many binary trees have Inorder A, B, C, D, E?' -> C_5 = 42.",
    },
    {
      id: "form-ttc-stack-space",
      name: "Maximum Height & Recursive Traversal Stack Space",
      formula: "H_{\\min} = \\lfloor \\log_2 N \\rfloor, \\quad H_{\\max} = N - 1, \\quad S_{\\text{rec}} = O(H + 1)",
      variables: "N = total nodes, H = tree height (edges on longest root-to-leaf path), S_rec = call-stack frames",
      conditions: "Recursive and explicit-stack DFS traversals; Morris traversal reduces auxiliary space to O(1).",
      example:
        "A right-skewed tree with N = 1,000 nodes has H = 999 and requires 1,000 stack frames in recursive Pre/In/Postorder.",
      examApplication:
        "Tests worst-case space complexity of recursive traversals vs Morris O(1) traversal.",
    },
    {
      id: "form-ttc-bst-recovery",
      name: "BST Single-Traversal Unique Recovery Rule",
      formula: "\\text{Inorder}(\\text{BST}) = \\text{sort}_{\\text{asc}}(\\text{Preorder}) = \\text{sort}_{\\text{asc}}(\\text{Postorder})",
      variables: "Distinct keys in a Binary Search Tree",
      conditions: "Valid for any BST because Left < Root < Right holds at every node.",
      example:
        "BST Preorder [50, 30, 20, 40, 70] -> sort -> Inorder [20, 30, 40, 50, 70] -> unique Postorder [20, 40, 30, 70, 50].",
      examApplication:
        "Allows converting BST Preorder <-> Postorder in O(N log N) (via sort) or O(N) (via min/max range bounds).",
    },
  ],
  comparisonTable: {
    title: "Binary Tree Reconstruction Uniqueness Across All Traversal Combinations",
    headers: ["Given Traversal(s)", "Unique Tree?", "Condition / Limitation", "Manual Root Rule"],
    rows: [
      [
        "Preorder + Inorder",
        "Yes (Always)",
        "Requires distinct node values (or unique IDs)",
        "Pre[0] is root; split Inorder into L and R; build Left then Right",
      ],
      [
        "Postorder + Inorder",
        "Yes (Always)",
        "Requires distinct node values",
        "Post[N-1] is root (scan R->L); build Right BEFORE Left",
      ],
      [
        "Level-Order + Inorder",
        "Yes (Always)",
        "Filter Level-Order by L/R Inorder sets at each step",
        "Level[0] is root; first element in Level belonging to L/R is child root",
      ],
      [
        "Preorder + Postorder",
        "Only if Full BT",
        "Ambiguous whenever any node has 1 child (2^m trees)",
        "Pre[0] is root; Pre[1] is left child root (only valid in Full BT)",
      ],
      [
        "Inorder alone",
        "No (C_n trees)",
        "Yields Catalan C_n = (1/(n+1)) * C(2n, n) trees",
        "No root information; every node is a candidate root",
      ],
      [
        "Preorder or Postorder alone (General)",
        "No",
        "Cannot determine split point between L and R subtrees",
        "Root is known (first/last), but subtree sizes are unknown",
      ],
      [
        "Preorder or Postorder alone (BST)",
        "Yes (Always)",
        "BST property fixes Inorder = ascending sorted order",
        "Sort keys to get Inorder, or recurse using (min, max) value bounds",
      ],
    ],
  },
  examples: [
    {
      title: "Preorder + Inorder Reconstruction in C++ (O(N) with Hash Map)",
      description:
        "Maps each Inorder value to its index for O(1) root lookup, building the tree in O(N) total time.",
      language: "cpp",
      code: `struct Node {
    int val;
    Node *left, *right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

Node* buildPreIn(const vector<int>& pre, int& preIdx,
                 int inL, int inR, unordered_map<int, int>& inPos) {
    if (inL > inR) return nullptr;
    int rootVal = pre[preIdx++];
    Node* root = new Node(rootVal);
    int mid = inPos[rootVal];
    root->left  = buildPreIn(pre, preIdx, inL, mid - 1, inPos);
    root->right = buildPreIn(pre, preIdx, mid + 1, inR, inPos);
    return root;
}`,
      output: `Time: O(N), Space: O(N) for map + O(H) recursion stack`,
    },
    {
      title: "Postorder + Inorder Reconstruction in Java (Right-Before-Left)",
      description:
        "Decrements postIdx from N - 1 down to 0 and constructs the right subtree before the left subtree.",
      language: "java",
      code: `class TreeNode {
    int val; TreeNode left, right;
    TreeNode(int v) { val = v; }
}

int postIdx;
TreeNode buildPostIn(int[] post, int inL, int inR, Map<Integer, Integer> inPos) {
    if (inL > inR) return null;
    int rootVal = post[postIdx--];
    TreeNode root = new TreeNode(rootVal);
    int mid = inPos.get(rootVal);
    root.right = buildPostIn(post, mid + 1, inR, inPos); // Right FIRST
    root.left  = buildPostIn(post, inL, mid - 1, inPos); // Left SECOND
    return root;
}`,
      output: `Time: O(N), Space: O(N) for map + O(H) recursion stack`,
    },
  ],
  complexity: {
    timeBest: "O(N) with hash map for Inorder index lookup",
    timeAverage: "O(N) with hash map; O(N^2) if scanning Inorder linearly",
    timeWorst: "O(N^2) without hash map on skewed trees",
    space: "O(N) for index map + O(H) recursion stack (O(1) extra space for Morris traversal)",
    notes: "BST Preorder/Postorder reconstruction also runs in O(N) using (min, max) bounds without sorting.",
  },
  prosCons: {
    advantages: [
      "Pre/Post + Inorder serialization is compact (no null markers needed for distinct keys)",
      "BSTs require only a single Preorder or Postorder array for exact O(N) recovery",
      "Morris traversal eliminates O(H) stack memory for read-only Inorder/Preorder scans",
    ],
    disadvantages: [
      "Standard Pre+In / Post+In reconstruction fails if duplicate node values exist",
      "Preorder + Postorder is ambiguous on general binary trees with single-child nodes",
      "Morris traversal temporarily mutates right pointers, making it unsafe for concurrent readers",
    ],
    useCases: [
      "Compiler AST & expression tree serialization (Postfix <-> Prefix <-> Infix)",
      "BST persistence and index checkpointing using Preorder dumps",
      "Exam verification of valid vs impossible traversal pairs",
    ],
  },
  examPoints: [
    "Inorder MUST be one of the two traversals to uniquely reconstruct an arbitrary binary tree; Preorder + Postorder works ONLY for Full (Strict) Binary Trees.",
    "When deriving Preorder from Postorder + Inorder, scan Postorder from right to left and build the RIGHT subtree before the LEFT subtree.",
    "Number of distinct binary trees with a given Inorder of $N$ distinct nodes is the $N$-th Catalan number: $C_3=5, C_4=14, C_5=42, C_6=132$.",
    "For a BST, sorting Preorder or Postorder ascending always yields Inorder, so a single Preorder or Postorder uniquely defines the BST.",
    "To spot an INVALID (Pre, In) pair in an exam: check if the left-subtree slice in Preorder contains the exact same set of elements as the left-subtree slice in Inorder.",
    "Morris Inorder Traversal runs in $O(N)$ time and $O(1)$ auxiliary space, whereas recursive/iterative traversals take $O(H)$ space ($O(N)$ worst-case on skewed trees).",
  ],
  relatedConceptIds: [
    "dsa-tree-terminology",
    "dsa-tree-binary",
    "dsa-bst-operations",
  ],
  quickRevision: [
    {
      id: "qr-ttc-1",
      type: "Output-Based",
      difficulty: "Intermediate",
      sourceLabel: "Practice (Exam-Pattern)",
      question:
        "A binary tree has Preorder `A, B, D, E, C, F` and Inorder `D, B, E, A, C, F`. What is its Postorder traversal?",
      options: [
        "D, E, B, F, C, A",
        "D, E, B, C, F, A",
        "E, D, B, F, C, A",
        "D, B, E, F, C, A",
      ],
      correctOptionIndex: 0,
      answer: "D, E, B, F, C, A",
      explanation:
        "Root is `A` (Pre[0]). Inorder splits into Left `[D, B, E]` and Right `[C, F]`. Left Pre `[B, D, E]` gives root `B` with left child `D` and right child `E` (Post: `D, E, B`). Right Pre `[C, F]` gives root `C` with empty left and right child `F` (Post: `F, C`). Appending root `A` yields `D, E, B, F, C, A`.",
      optionExplanations: [
        "Correct: Left subtree Postorder `D, E, B`, Right subtree Postorder `F, C`, then root `A`.",
        "Reverses `C` and `F` in the right subtree (`C` is parent of `F`, so `F` must precede `C` in Postorder).",
        "Visits right child `E` before left child `D`.",
        "Places `B` before its right child `E`, violating Left-Right-Root.",
      ],
    },
    {
      id: "qr-ttc-2",
      type: "Output-Based",
      difficulty: "Intermediate",
      sourceLabel: "Practice (Exam-Pattern)",
      question:
        "A binary tree has Postorder `4, 5, 2, 6, 3, 1` and Inorder `4, 2, 5, 1, 3, 6`. What is its Preorder traversal?",
      options: [
        "1, 2, 4, 5, 6, 3",
        "1, 2, 4, 5, 3, 6",
        "1, 3, 6, 2, 4, 5",
        "1, 2, 5, 4, 3, 6",
      ],
      correctOptionIndex: 1,
      answer: "1, 2, 4, 5, 3, 6",
      explanation:
        "Scanning Postorder right-to-left: root is `1`. Inorder splits into Left `[4, 2, 5]` and Right `[3, 6]`. Next in Post (R->L) is `3` (root of Right, with right child `6`). Then `2` (root of Left, with left `4` and right `5`). Preorder (Root, L, R) = `1, 2, 4, 5, 3, 6`.",
      optionExplanations: [
        "Swaps `3` and `6` in the right subtree (`3` is the root of `[3, 6]`).",
        "Correct: `1` -> Left(`2, 4, 5`) -> Right(`3, 6`).",
        "Visits Right subtree before Left subtree in Preorder.",
        "Visits `5` before `4` in the left subtree.",
      ],
    },
    {
      id: "qr-ttc-3",
      type: "Conceptual",
      difficulty: "Intermediate",
      sourceLabel: "Previous Year (Verified)",
      question:
        "Which pair of traversals ALWAYS uniquely reconstructs an arbitrary binary tree (with distinct node values) without any extra structural constraints?",
      options: [
        "Preorder and Postorder",
        "Preorder and Level-Order",
        "Postorder and Inorder",
        "Postorder and Reverse-Postorder",
      ],
      correctOptionIndex: 2,
      answer: "Postorder and Inorder",
      explanation:
        "Inorder is mandatory for uniquely reconstructing an arbitrary binary tree because it separates left and right subtrees. Preorder + Postorder fails whenever a node has only one child; Preorder + Level-Order also fails on 1-child nodes.",
      optionExplanations: [
        "Only uniquely reconstructs Full (Strict) Binary Trees where every internal node has 2 children.",
        "Still cannot distinguish a single left child from a single right child.",
        "Correct: Inorder + any of {Preorder, Postorder, Level-Order} uniquely determines the tree.",
        "Reverse-Postorder is just a mirrored Preorder (`Root -> R -> L`); without Inorder it still cannot split single-child subtrees.",
      ],
    },
    {
      id: "qr-ttc-4",
      type: "Numerical",
      difficulty: "Intermediate",
      sourceLabel: "Previous Year (Verified)",
      question:
        "How many structurally distinct binary trees have the exact same Inorder traversal `1, 2, 3, 4, 5`?",
      options: ["14", "24", "32", "42"],
      correctOptionIndex: 3,
      answer: "42",
      explanation:
        "The number of distinct binary trees matching a fixed Inorder of length $n = 5$ is the 5th Catalan number: $C_5 = \\frac{1}{6}\\binom{10}{5} = \\frac{252}{6} = 42$.",
      optionExplanations: [
        "`14` is $C_4$ (for 4 nodes, not 5).",
        "`24` is $4!$, not a Catalan count.",
        "`32` is $2^5$, which counts binary strings, not binary trees.",
        "Correct: $C_5 = 252 / 6 = 42$.",
      ],
    },
    {
      id: "qr-ttc-5",
      type: "Output-Based",
      difficulty: "Intermediate",
      sourceLabel: "Previous Year (Verified)",
      question:
        "The Preorder traversal of a Binary Search Tree (BST) is `15, 10, 8, 12, 20, 17, 25`. What is its Postorder traversal?",
      options: [
        "8, 12, 10, 17, 25, 20, 15",
        "8, 10, 12, 17, 20, 25, 15",
        "12, 8, 10, 25, 17, 20, 15",
        "8, 12, 10, 25, 17, 20, 15",
      ],
      correctOptionIndex: 0,
      answer: "8, 12, 10, 17, 25, 20, 15",
      explanation:
        "Sorting the BST Preorder gives Inorder `8, 10, 12, 15, 17, 20, 25`. Root `15` has Left subtree `10` (children `8, 12` -> Post `8, 12, 10`) and Right subtree `20` (children `17, 25` -> Post `17, 25, 20`). Appending `15` gives `8, 12, 10, 17, 25, 20, 15`.",
      optionExplanations: [
        "Correct: Left Post `8, 12, 10`, Right Post `17, 25, 20`, Root `15`.",
        "Outputs Inorder for the subtrees instead of Postorder.",
        "Reverses left and right children in both subtrees.",
        "Reverses `17` and `25` in the right subtree.",
      ],
    },
    {
      id: "qr-ttc-6",
      type: "Debugging",
      difficulty: "Intermediate",
      sourceLabel: "Practice (Exam-Pattern)",
      question:
        "Which of the following `(Preorder, Inorder)` pairs is **IMPOSSIBLE** for any valid binary tree?",
      options: [
        "Pre: `[1, 2, 4, 3]`, In: `[4, 2, 1, 3]`",
        "Pre: `[1, 2, 3, 4]`, In: `[3, 4, 1, 2]`",
        "Pre: `[1, 2, 3, 4]`, In: `[2, 1, 4, 3]`",
        "Pre: `[1, 2, 3, 4]`, In: `[4, 3, 2, 1]`",
      ],
      correctOptionIndex: 1,
      answer: "Pre: `[1, 2, 3, 4]`, In: `[3, 4, 1, 2]`",
      explanation:
        "In `Pre = [1, 2, 3, 4]`, `In = [3, 4, 1, 2]`, root `1` splits Inorder into Left_In = `[3, 4]` (size 2) and Right_In = `[2]` (size 1). However, the next 2 elements of Preorder are `[2, 3]`, which does not match `{3, 4}`—contradiction!",
      optionExplanations: [
        "Valid: root `1`, left `2` (left `4`), right `3`.",
        "Correct: Left_In `{3, 4}` conflicts with Left_Pre `{2, 3}`.",
        "Valid: root `1`, left `2`, right `3` (left `4`).",
        "Valid: left-skewed chain `1 -> 2 -> 3 -> 4`.",
      ],
    },
    {
      id: "qr-ttc-7",
      type: "Numerical",
      difficulty: "Advanced",
      sourceLabel: "Previous Year (Verified)",
      question:
        "How many distinct binary trees have Preorder `P, Q, R` AND Postorder `R, Q, P`?",
      options: ["1", "2", "4", "5"],
      correctOptionIndex: 2,
      answer: "4",
      explanation:
        "Root is `P`, `Q` is the only child of `P` (2 choices: left or right), and `R` is the only child of `Q` (2 choices: left or right). Each of the $2 \\times 2 = 4$ single-child chains produces Preorder `P, Q, R` and Postorder `R, Q, P`.",
      optionExplanations: [
        "Pre + Post is NOT unique here because `P` and `Q` each have only 1 child.",
        "Counts only 1 choice instead of $2 \\times 2$ independent left/right orientations.",
        "Correct: `(L,L)`, `(L,R)`, `(R,L)`, and `(R,R)` all share Pre `P, Q, R` and Post `R, Q, P`.",
        "`5` is $C_3$, which counts trees for a fixed Inorder, not Pre + Post.",
      ],
    },
    {
      id: "qr-ttc-8",
      type: "Output-Based",
      difficulty: "Intermediate",
      sourceLabel: "Practice (Exam-Pattern)",
      question:
        "Construct the expression tree from Postfix `A B C * + D -`. What is the equivalent Prefix (Preorder) expression?",
      options: [
        "- + A B * C D",
        "+ A * B C - D",
        "- * + A B C D",
        "- + A * B C D",
      ],
      correctOptionIndex: 3,
      answer: "- + A * B C D",
      explanation:
        "Postfix `A B C * + D -` builds: `B * C`, then `A + (B * C)`, then `(A + (B * C)) - D`. Root is `-`, left child `+` (`A`, `*` (`B`, `C`)), right child `D`. Preorder (`Root, L, R`) is `- + A * B C D`.",
      optionExplanations: [
        "Represents `(A + B) * (C - D)`, not `A + (B * C) - D`.",
        "Incorrectly places `-` after `B * C` instead of at the root.",
        "Represents `((A + B) * C) - D`.",
        "Correct: `-` at root, `+ A (* B C)` on left, `D` on right.",
      ],
    },
    {
      id: "qr-ttc-9",
      type: "Comparison",
      difficulty: "Intermediate",
      sourceLabel: "Practice (Exam-Pattern)",
      question:
        "What are the time and auxiliary space complexities of **Morris Inorder Traversal** on an $N$-node binary tree?",
      options: [
        "O(N) time and O(1) auxiliary space",
        "O(N log N) time and O(1) auxiliary space",
        "O(N) time and O(H) auxiliary space",
        "O(N) time and O(N) auxiliary space",
      ],
      correctOptionIndex: 0,
      answer: "O(N) time and O(1) auxiliary space",
      explanation:
        "Morris traversal temporarily threads each inorder predecessor's null right pointer to the current node and removes the thread on the second visit. Each edge is traversed at most 3 times ($O(N)$ time) using only $O(1)$ pointer variables.",
      optionExplanations: [
        "Correct: linear time and constant extra space without a stack or recursion.",
        "Finding predecessors does not add a $\\log N$ factor overall; amortized visits per edge are constant.",
        "`O(H)` auxiliary space describes standard recursive or explicit-stack DFS, not Morris.",
        "Morris uses no auxiliary stack or array.",
      ],
    },
    {
      id: "qr-ttc-10",
      type: "Output-Based",
      difficulty: "Intermediate",
      sourceLabel: "Practice (Exam-Pattern)",
      question:
        "A binary tree has Level-Order `1, 2, 3, 4, 5` and Inorder `4, 2, 5, 1, 3`. What is its Postorder traversal?",
      options: [
        "4, 2, 5, 3, 1",
        "4, 5, 2, 3, 1",
        "4, 5, 3, 2, 1",
        "5, 4, 2, 3, 1",
      ],
      correctOptionIndex: 1,
      answer: "4, 5, 2, 3, 1",
      explanation:
        "Root is `1` (Level[0]). Inorder splits into Left `[4, 2, 5]` and Right `[3]`. Filtering Level-Order for `{4, 2, 5}` preserves `2, 4, 5`, so `2` is the left child of `1` (with left `4`, right `5`), and `3` is the right child of `1`. Postorder = `4, 5, 2, 3, 1`.",
      optionExplanations: [
        "Puts `2` before its right child `5`.",
        "Correct: Left subtree `4, 5, 2`, Right subtree `3`, then root `1`.",
        "Places `3` (right subtree) before `2` (left subtree root).",
        "Visits right child `5` before left child `4`.",
      ],
    },
    {
      id: "qr-ttc-11",
      type: "Conceptual",
      difficulty: "Beginner",
      sourceLabel: "Practice (Exam-Pattern)",
      question:
        "Which traversal order on a Binary Search Tree (BST) prints keys in **strictly descending** order, and what is its worst-case recursive stack space on an $N$-node skewed BST?",
      options: [
        "Inorder (`L -> Root -> R`); O(log N) space",
        "Postorder (`L -> R -> Root`); O(N) space",
        "Reverse Inorder (`R -> Root -> L`); O(N) space",
        "Reverse Preorder (`Root -> R -> L`); O(1) space",
      ],
      correctOptionIndex: 2,
      answer: "Reverse Inorder (`R -> Root -> L`); O(N) space",
      explanation:
        "Since a BST satisfies `Left < Root < Right`, visiting `Right -> Root -> Left` yields keys in strictly descending order. On a skewed $N$-node BST (height $N - 1$), recursion reaches depth $N$, using $O(N)$ stack space.",
      optionExplanations: [
        "Standard Inorder prints ascending order, and skewed height is $O(N)$, not $O(\\log N)$.",
        "Postorder does not produce sorted order.",
        "Correct: `Right -> Root -> Left` outputs descending keys and uses $O(N)$ stack on a skewed tree.",
        "Visiting `Root` before `Right` breaks descending order, and recursion never uses $O(1)$ stack on a skewed tree.",
      ],
    },
    {
      id: "qr-ttc-12",
      type: "Technical",
      difficulty: "Intermediate",
      sourceLabel: "Practice (Exam-Pattern)",
      question:
        "When reconstructing a binary tree from `Postorder` and `Inorder` by scanning `Postorder` backward (`N - 1` down to `0`), which subtree must be built immediately after creating the root node?",
      options: [
        "Always the smaller subtree first",
        "The left subtree first, then the right subtree",
        "Either subtree can be built first in any order",
        "The right subtree first, then the left subtree",
      ],
      correctOptionIndex: 3,
      answer: "The right subtree first, then the left subtree",
      explanation:
        "Postorder is `Left -> Right -> Root`. Reading it backward (`Root -> Right -> Left`) encounters the right subtree's root immediately after the current root, so `buildPostIn` must recurse on the right Inorder slice before the left Inorder slice.",
      optionExplanations: [
        "Subtree size does not dictate traversal order in `postIdx`.",
        "Building left first consumes `postIdx` elements that actually belong to the right subtree.",
        "Order is strictly coupled to `postIdx--`; swapping them corrupts the tree.",
        "Correct: `Root -> Right -> Left` is the exact reverse of Postorder.",
      ],
    },
  ],
};
