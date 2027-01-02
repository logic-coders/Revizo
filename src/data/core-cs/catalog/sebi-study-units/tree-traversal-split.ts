import type { CoreCSConcept } from "@/types/core-cs";

export const TREE_TRAVERSAL_SPLIT_CONCEPTS: CoreCSConcept[] = [
  {
    id: "dsa-tree-pre-post-bst",
    title: "PreOrder ↔ PostOrder & Building a Tree from One Traversal",
    difficulty: "Intermediate",
    estimatedReadMins: 6,
    subtopic: "Tree Traversal Conversions",
    interactiveType: "tree-traversal-pre-post",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Direct BST PreOrder <-> PostOrder conversion questions." },
      { exam: "GATE", priority: "High", note: "Single-traversal BST recovery and Catalan ambiguity." },
      { exam: "RBI", priority: "High", note: "InOrder derivation from BST Pre/Postorder." },
    ],
    syllabusTags: ["PreOrder to PostOrder", "PostOrder to PreOrder", "BST Reconstruction"],
    definition:
      "When only **PreOrder** (or **PostOrder**) is given without a tree diagram: for a **BST**, sort it ascending to get **InOrder** and build the unique tree; for a **General Binary Tree**, one traversal alone is ambiguous (`C_n` possible trees) so you need **InOrder** alongside it.",
    whyItExists:
      "Exams frequently give a single array like `PreOrder = [50, 30, 20, 40, 70, 60, 80]` and ask for `PostOrder` without drawing the tree. Knowing when you can sort for InOrder (BST) vs when you cannot (General Tree) prevents guessing.",
    howItWorks:
      "**Two Cases When Tree/Graph Is NOT Given:**\n" +
      "1. **If it is a BST (Binary Search Tree):**\n" +
      "   - **Step 1**: Sort the given `PreOrder` (or `PostOrder`) in ascending order -> this immediately gives the **InOrder**!\n" +
      "   - **Step 2**: Pick Root (`PreOrder[0]` or `PostOrder[last]`). All values `< Root` go Left; all values `> Root` go Right.\n" +
      "   - **Step 3**: Recursively build Left and Right subtrees, then read the target traversal (`PostOrder` or `PreOrder`).\n" +
      "2. **If it is a General Binary Tree (NOT a BST):**\n" +
      "   - `PreOrder` alone CANNOT build a unique tree (e.g., `[A, B]` could have `B` as `A.left` or `A.right`).\n" +
      "   - You MUST be given **InOrder** alongside `PreOrder` (`Pre + In -> Post`) or `PostOrder` (`Post + In -> Pre`).",
    keyDetails: [
      "PreOrder -> PostOrder on BST: PreOrder -> Sort for InOrder -> Build Tree -> PostOrder.",
      "PostOrder -> PreOrder on BST: PostOrder -> Sort for InOrder -> Build Tree -> PreOrder.",
      "General Binary Tree with only PreOrder (or only PostOrder or only InOrder) yields C_n = (1/(n+1)) * C(2n, n) distinct shapes.",
    ],
    formulas: [
      {
        id: "f-bst-pre-post",
        name: "BST Single-Traversal Unique Recovery",
        formula: "InOrder(BST) = \\text{sort}(\\text{PreOrder}) = \\text{sort}(\\text{PostOrder})",
        variables: "PreOrder / PostOrder = distinct key sequence of a valid BST",
        conditions: "Valid strictly for Binary Search Trees (keys ordered Left < Root < Right).",
        derivation: "Sorting recovers InOrder in O(n log n); Pre+In or Post+In uniquely fixes the tree.",
        example: "Pre = [50, 30, 20, 40, 70, 60, 80] -> In = [20, 30, 40, 50, 60, 70, 80] -> Post = [20, 40, 30, 60, 80, 70, 50].",
        examApplication: "Directly solves 'Given PreOrder of BST, find PostOrder' MCQs in 30 seconds.",
      },
    ],
    examples: [
      {
        title: "C++: BST PreOrder to PostOrder Without Building Nodes",
        description: "Uses value bounds [min, max] directly on PreOrder in O(n) time.",
        language: "cpp",
        code: `void preToPostBST(const vector<int>& pre, int& idx, int lo, int hi, vector<int>& post) {
    if (idx >= (int)pre.size() || pre[idx] < lo || pre[idx] > hi) return;
    int root = pre[idx++];
    preToPostBST(pre, idx, lo, root - 1, post); // Left < root
    preToPostBST(pre, idx, root + 1, hi, post); // Right > root
    post.push_back(root);                       // Root last -> PostOrder
}`,
        output: "pre = {50,30,20,40,70,60,80} -> post = {20,40,30,60,80,70,50}",
      },
    ],
    prosCons: {
      advantages: [
        "BST PreOrder <-> PostOrder takes O(n) time using value bounds without allocating tree nodes.",
        "Sorting gives InOrder immediately whenever the tree is a BST.",
      ],
      disadvantages: [
        "Does NOT work on general binary trees where values are unsorted (e.g., A, B, C, D).",
      ],
      useCases: [
        "SEBI Grade A IT BST traversal conversion MCQs.",
        "Reconstructing balanced/unbalanced BSTs from serialized PreOrder.",
      ],
    },
    examPoints: [
      "PreOrder -> PostOrder on BST ~= PreOrder -> InOrder (sort) -> PostOrder.",
      "PostOrder -> PreOrder on BST ~= PostOrder -> InOrder (sort) -> PreOrder.",
      "On a General Binary Tree, PreOrder alone cannot build a unique graph — InOrder is mandatory.",
    ],
    relatedConceptIds: ["dsa-tree-in-pre-post-build", "dsa-tree-arrow-trick-expr", "dsa-tree-preorder"],
    quickRevision: [
      {
        id: "qr-ppb-1",
        type: "Output-Based",
        difficulty: "Intermediate",
        question: "The PreOrder traversal of a BST is `15, 10, 8, 12, 20, 18, 25`. What is its PostOrder traversal?",
        options: [
          "8, 12, 10, 18, 25, 20, 15",
          "8, 10, 12, 15, 18, 20, 25",
          "25, 18, 20, 12, 8, 10, 15",
          "8, 12, 18, 25, 10, 20, 15",
        ],
        correctOptionIndex: 0,
        answer: "8, 12, 10, 18, 25, 20, 15",
        explanation: "Root = 15. Left < 15 is [10, 8, 12] -> Post [8, 12, 10]. Right > 15 is [20, 18, 25] -> Post [18, 25, 20]. Root 15 goes last.",
      },
      {
        id: "qr-ppb-2",
        type: "Output-Based",
        difficulty: "Intermediate",
        question: "The PostOrder traversal of a BST is `5, 15, 10, 30, 45, 40, 20`. What is its PreOrder traversal?",
        options: [
          "20, 10, 5, 15, 40, 30, 45",
          "20, 40, 45, 30, 10, 15, 5",
          "5, 10, 15, 20, 30, 40, 45",
          "20, 10, 15, 5, 40, 45, 30",
        ],
        correctOptionIndex: 0,
        answer: "20, 10, 5, 15, 40, 30, 45",
        explanation: "Post[last] = 20 is Root. Left (<20) Post = [5, 15, 10] -> Root 10, Pre [10, 5, 15]. Right (>20) Post = [30, 45, 40] -> Root 40, Pre [40, 30, 45].",
      },
      {
        id: "qr-ppb-3",
        type: "Conceptual",
        difficulty: "Beginner",
        question: "Suppose ONLY PreOrder `[A, B, C]` of a general binary tree (NOT a BST) is given. Can you construct its unique tree?",
        options: [
          "Yes, because PreOrder[0] is always the root",
          "No, C_3 = 5 distinct binary trees share the exact same PreOrder",
          "Yes, if you sort `[A, B, C]` alphabetically first",
          "Only if `A` has no right child",
        ],
        correctOptionIndex: 1,
        answer: "No, C_3 = 5 distinct binary trees share the exact same PreOrder",
        explanation: "Sorting only works for BSTs. For a general 3-node binary tree, Catalan C_3 = 5 different tree shapes share PreOrder [A, B, C].",
      },
      {
        id: "qr-ppb-4",
        type: "Output-Based",
        difficulty: "Intermediate",
        question: "What is the InOrder traversal of a BST whose PreOrder is `30, 20, 10, 25, 40, 50`?",
        options: [
          "10, 20, 25, 30, 40, 50",
          "50, 40, 30, 25, 20, 10",
          "10, 25, 20, 50, 40, 30",
          "20, 10, 25, 30, 40, 50",
        ],
        correctOptionIndex: 0,
        answer: "10, 20, 25, 30, 40, 50",
        explanation: "InOrder traversal of any BST always visits keys in sorted ascending order.",
      },
      {
        id: "qr-ppb-5",
        type: "Technical",
        difficulty: "Intermediate",
        question: "In the bound-based O(n) `preToPostBST` algorithm, what stops recursion at a subtree boundary?",
        options: [
          "Comparing array length to `n / 2`",
          "Checking whether `pre[idx]` lies outside the current `[lo, hi]` value range",
          "Using an auxiliary hash map of InOrder indices",
          "Checking if `pre[idx]` is prime",
        ],
        correctOptionIndex: 1,
        answer: "Checking whether `pre[idx]` lies outside the current `[lo, hi]` value range",
        explanation: "When `pre[idx]` is outside `[lo, hi]`, it belongs to an ancestor's right subtree, so the current subtree ends in O(1) per node.",
      },
      {
        id: "qr-ppb-6",
        type: "Output-Based",
        difficulty: "Intermediate",
        question: "A BST has PostOrder `4, 12, 8, 25, 20, 15`. Which node is the root of its right subtree?",
        options: ["25", "15", "20", "8"],
        correctOptionIndex: 2,
        answer: "20",
        explanation: "Main root = 15 (last element). Keys > 15 in PostOrder are [25, 20]; the last element of that right slice is 20.",
      },
    ],
  },

  {
    id: "dsa-tree-in-pre-post-build",
    title: "PreOrder + InOrder & PostOrder + InOrder → Tree Reconstruction",
    difficulty: "Intermediate",
    estimatedReadMins: 6,
    subtopic: "Tree Traversal Conversions",
    interactiveType: "tree-traversal-build",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Most frequent tree reconstruction MCQ pattern." },
      { exam: "GATE", priority: "High", note: "Pre+In -> Post and Post+In -> Pre conversions." },
    ],
    syllabusTags: ["Pre+In to Post", "Post+In to Pre", "InOrder to Pre/Post"],
    definition:
      "To reconstruct a **general binary tree** uniquely, you need **InOrder** (which separates Left vs Right subtrees) paired with either **PreOrder** (Root at index `0`) or **PostOrder** (Root at last index).",
    whyItExists:
      "InOrder alone tells you which nodes sit Left vs Right of any node, while PreOrder/PostOrder tells you *which* node is the Root. Combining them uniquely locks down every node and edge.",
    howItWorks:
      "**1. PreOrder + InOrder → Tree → PostOrder:**\n" +
      "- Pick `PreOrder[0]` as Root.\n" +
      "- Find Root inside `InOrder` → elements left of Root form Left subtree; elements right form Right subtree.\n" +
      "- Build **Left subtree first**, then Right subtree.\n\n" +
      "**2. PostOrder + InOrder → Tree → PreOrder:**\n" +
      "- Pick `PostOrder[last]` as Root.\n" +
      "- Split `InOrder` around Root.\n" +
      "- Scanning PostOrder backward (`right-to-left`), build **Right subtree first**, then Left subtree!",
    keyDetails: [
      "PreOrder + InOrder: build Left first (PreOrder goes Root -> Left -> Right).",
      "PostOrder + InOrder: build Right first when scanning PostOrder backward (PostOrder goes Left -> Right -> Root).",
      "Invalid pair check: if Left/Right partition sets in InOrder and Pre/Post do not contain the exact same elements, no valid tree exists.",
    ],
    comparisonTable: {
      title: "Traversal Pair Reconstruction Summary",
      headers: ["Given", "Root Position", "Build Order", "Unique Tree?"],
      rows: [
        ["PreOrder + InOrder", "`Pre[0]`", "Left first, then Right", "Yes (always, distinct keys)"],
        ["PostOrder + InOrder", "`Post[last]`", "Right first (backward), then Left", "Yes (always, distinct keys)"],
        ["InOrder + Tree/Root", "Root given by tree", "Follow Left `←` or Right `→` arrows", "Yes (InOrder alone = `C_n` trees)"],
        ["PreOrder + PostOrder", "`Pre[0]` / `Post[last]`", "Ambiguous if single child exists", "Only for Full/Strict Binary Tree"],
      ],
    },
    examples: [
      {
        title: "Java: PostOrder + InOrder Tree Reconstruction",
        description: "Decrements postIdx from n-1 and builds Right subtree before Left subtree.",
        language: "java",
        code: `TreeNode buildPostIn(int[] post, int inL, int inR, Map<Integer, Integer> inIdx, int[] pIdx) {
    if (inL > inR) return null;
    int val = post[pIdx[0]--];
    TreeNode root = new TreeNode(val);
    int mid = inIdx.get(val);
    root.right = buildPostIn(post, mid + 1, inR, inIdx, pIdx); // Right first!
    root.left  = buildPostIn(post, inL, mid - 1, inIdx, pIdx);
    return root;
}`,
        output: "O(n) time using HashMap index lookup, O(h) recursion stack",
      },
    ],
    prosCons: {
      advantages: [
        "100% deterministic reconstruction for any binary tree with distinct labels.",
        "HashMap on InOrder indices reduces time from O(n^2) to O(n).",
      ],
      disadvantages: [
        "Fails if duplicate values exist without extra disambiguation.",
      ],
      useCases: [
        "Deriving PostOrder from Pre+In or PreOrder from Post+In in SEBI/GATE exams.",
        "Validating whether two given traversals can belong to the same tree.",
      ],
    },
    examPoints: [
      "Post+In reconstruction MUST recurse on `root.right` before `root.left` when scanning PostOrder from the end.",
      "Pre+In -> Post: find root at `Pre[0]`, split `InOrder`, solve Left, solve Right, print Root last.",
    ],
    relatedConceptIds: ["dsa-tree-pre-post-bst", "dsa-tree-arrow-trick-expr", "dsa-tree-inorder"],
    quickRevision: [
      {
        id: "qr-ipb-1",
        type: "Output-Based",
        difficulty: "Intermediate",
        question: "Given `InOrder = [D, B, G, E, A, C, F]` and `PreOrder = [A, B, D, E, G, C, F]`, what is the PostOrder?",
        options: [
          "D, G, E, B, F, C, A",
          "D, E, G, B, F, C, A",
          "G, D, E, B, C, F, A",
          "D, G, B, E, F, C, A",
        ],
        correctOptionIndex: 0,
        answer: "D, G, E, B, F, C, A",
        explanation: "Root = A. Left In = [D, B, G, E] (Pre: B, D, E, G) -> Post: D, G, E, B. Right In = [C, F] (Pre: C, F) -> Post: F, C. Root A last.",
      },
      {
        id: "qr-ipb-2",
        type: "Output-Based",
        difficulty: "Intermediate",
        question: "Given `InOrder = [4, 2, 5, 1, 6, 3]` and `PostOrder = [4, 5, 2, 6, 3, 1]`, what is the PreOrder?",
        options: [
          "1, 2, 4, 5, 3, 6",
          "1, 3, 6, 2, 4, 5",
          "1, 2, 5, 4, 3, 6",
          "2, 4, 5, 1, 3, 6",
        ],
        correctOptionIndex: 0,
        answer: "1, 2, 4, 5, 3, 6",
        explanation: "Root = 1. Left In [4, 2, 5] + Post [4, 5, 2] -> Pre [2, 4, 5]. Right In [6, 3] + Post [6, 3] -> Pre [3, 6].",
      },
      {
        id: "qr-ipb-3",
        type: "Debugging",
        difficulty: "Intermediate",
        question: "When building a tree from PostOrder + InOrder scanning `pIdx` backward (`n-1` down to `0`), what breaks if you call `build(left)` before `build(right)`?",
        options: [
          "Time complexity becomes O(n log n)",
          "Right-subtree PostOrder elements get wrongly assigned to `root.left`",
          "The root node gets duplicated",
          "Nothing breaks; Left and Right order is arbitrary",
        ],
        correctOptionIndex: 1,
        answer: "Right-subtree PostOrder elements get wrongly assigned to `root.left`",
        explanation: "Scanning PostOrder backward visits Root -> Right -> Left, so `root.right` must consume its PostOrder slice first.",
      },
      {
        id: "qr-ipb-4",
        type: "Scenario",
        difficulty: "Advanced",
        question: "Can a binary tree have `PreOrder = [1, 2, 3]` and `InOrder = [3, 1, 2]`?",
        options: [
          "Yes, with root 1, left child 3, right child 2",
          "No, because 1's Left InOrder is `[3]` (size 1) while PreOrder[1] = 2 is not in `[3]`",
          "Yes, if it is a min-heap",
          "Yes, if node 3 is a leaf",
        ],
        correctOptionIndex: 1,
        answer: "No, because 1's Left InOrder is `[3]` (size 1) while PreOrder[1] = 2 is not in `[3]`",
        explanation: "Root = 1 splits InOrder into Left = [3] (size 1). So PreOrder's next 1 element after 1 must be `3`, not `2` — invalid pair!",
      },
      {
        id: "qr-ipb-5",
        type: "Technical",
        difficulty: "Intermediate",
        question: "What is the time complexity of `buildFromPreIn` without a HashMap (using linear scan in `InOrder`) vs with a HashMap?",
        options: [
          "O(n log n) vs O(n)",
          "O(n^2) worst case (skewed) vs O(n)",
          "O(n) vs O(1)",
          "O(2^n) vs O(n^2)",
        ],
        correctOptionIndex: 1,
        answer: "O(n^2) worst case (skewed) vs O(n)",
        explanation: "Linear search inside InOrder costs O(n) per node on a skewed tree -> O(n^2); a HashMap makes every split O(1) -> O(n) total.",
      },
      {
        id: "qr-ipb-6",
        type: "Comparison",
        difficulty: "Beginner",
        question: "Which single traversal is mandatory alongside PreOrder or PostOrder to uniquely reconstruct an arbitrary binary tree?",
        options: ["Level-Order", "InOrder", "Reverse PreOrder", "Boundary Traversal"],
        correctOptionIndex: 1,
        answer: "InOrder",
        explanation: "Only InOrder partitions nodes into Left vs Right subtrees relative to the root.",
      },
    ],
  },

  {
    id: "dsa-tree-arrow-trick-expr",
    title: "3-Arrow Trick (← ↓ →), Pre+Post Uniqueness & Expression Trees",
    difficulty: "Intermediate",
    estimatedReadMins: 5,
    subtopic: "Tree Traversal Conversions",
    interactiveType: "tree-traversal-arrows",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Fast hand-solving trick, Full Binary Tree uniqueness, and Prefix/Postfix expressions." },
      { exam: "GATE", priority: "High", note: "Pre+Post uniqueness condition and Expression Tree conversions." },
    ],
    syllabusTags: ["3-Arrow Trick", "Pre+Post Uniqueness", "Expression Trees"],
    definition:
      "The **3-Arrow Visual Trick** attaches **Left (`←`)**, **Down (`↓`)**, and **Right (`→`)** arrows to every node so you can read **PreOrder**, **InOrder**, and **PostOrder** (or **Prefix**, **Infix**, **Postfix** on an Expression Tree) in one contour walk.",
    whyItExists:
      "In timed exams, drawing arrows (`←`, `↓`, `→`) lets you convert a tree or expression visually in 10 seconds with zero recursion mistakes — and reveals why `Pre + Post` is only unique on Full Binary Trees.",
    howItWorks:
      "**1. The 3-Arrow Rule:**\n" +
      "- Trace a continuous path around the outside of the tree starting at Root going down the left side.\n" +
      "- Record a node when crossing its **Left (`←`)** arrow → **PreOrder** (Prefix).\n" +
      "- Record a node when crossing its **Down (`↓`)** arrow → **InOrder** (Infix).\n" +
      "- Record a node when crossing its **Right (`→`)** arrow → **PostOrder** (Postfix).\n\n" +
      "**2. PreOrder + PostOrder Uniqueness:**\n" +
      "- Unique tree exists **ONLY** when the tree is a **Full (Strict) Binary Tree** (every internal node has 0 or 2 children).\n" +
      "- If a node has only 1 child (`Pre = [A, B], Post = [B, A]`), `B` could be either `A.left` or `A.right` (`2^m` ambiguous trees for `m` single-child nodes).",
    keyDetails: [
      "Left arrow (<-) = PreOrder / Prefix; Down arrow (v) = InOrder / Infix; Right arrow (->) = PostOrder / Postfix.",
      "PreOrder + PostOrder reconstructs a unique tree iff every node has 0 or 2 children (Full Binary Tree).",
      "Expression Trees always have fixed arity (binary operators have 2 children, operands 0), so Prefix/Postfix uniquely defines the Expression Tree.",
    ],
    formulas: [
      {
        id: "f-pre-post-ambig",
        name: "PreOrder + PostOrder Ambiguity Count",
        formula: "\\text{Valid Trees} = 2^{m}",
        variables: "m = number of internal nodes having exactly 1 child",
        conditions: "Valid when a PreOrder + PostOrder pair represents a general binary tree.",
        derivation: "Each 1-child node's single child can hang either Left or Right without changing PreOrder or PostOrder.",
        example: "Pre = [A, B], Post = [B, A] has m = 1 single-child node (A) -> 2^1 = 2 valid trees.",
        examApplication: "Classic GATE/SEBI question: 'How many binary trees have the same PreOrder and PostOrder?'",
      },
    ],
    examples: [
      {
        title: "Expression Tree: Infix to Postfix & Prefix",
        description: "Build `(a + b) * (c - d)` with `*` as root, `+` left, `-` right, then read `←` (Prefix) and `→` (Postfix).",
        language: "text",
        code: `        (*)
       /   \\
     (+)   (-)
     / \\   / \\
    a   b c   d

Left  (<-) Prefix  : * + a b - c d
Down  (v)  Infix   : a + b * c - d   (add parens: ((a + b) * (c - d)))
Right (->) Postfix : a b + c d - *`,
        output: "Prefix: *+ab-cd | Postfix: ab+cd-*",
      },
    ],
    prosCons: {
      advantages: [
        "Eliminates manual recursion stack mistakes under exam time pressure.",
        "Works identically for Expression Trees (Infix/Prefix/Postfix).",
      ],
      disadvantages: [
        "Requires the tree diagram first (or InOrder + Pre/Post to draw it).",
      ],
      useCases: [
        "Rapidly reading Pre/In/Post from any drawn tree in SEBI/GATE exams.",
        "Converting Infix/Postfix/Prefix expressions via Expression Trees.",
      ],
    },
    examPoints: [
      "Left arrow (←) = PreOrder, Down arrow (↓) = InOrder, Right arrow (→) = PostOrder.",
      "PreOrder + PostOrder uniquely determines a Full Binary Tree (0 or 2 children per node), NOT a general binary tree.",
    ],
    relatedConceptIds: ["dsa-tree-pre-post-bst", "dsa-tree-in-pre-post-build", "dsa-stack-infix-to-postfix"],
    quickRevision: [
      {
        id: "qr-ate-1",
        type: "Conceptual",
        difficulty: "Beginner",
        question: "In the 3-Arrow visual traversal trick, which arrow position on each node yields **PostOrder**?",
        options: [
          "Left-pointing arrow (←)",
          "Down-pointing arrow (↓)",
          "Right-pointing arrow (→)",
          "Up-pointing arrow (↑)",
        ],
        correctOptionIndex: 2,
        answer: "Right-pointing arrow (→)",
        explanation: "PreOrder uses Left (←), InOrder uses Down (↓), and PostOrder uses Right (→) as the contour path exits each node.",
      },
      {
        id: "qr-ate-2",
        type: "Conceptual",
        difficulty: "Intermediate",
        question: "Under what condition do `PreOrder` and `PostOrder` ALONE uniquely determine a binary tree?",
        options: [
          "Never — InOrder is always required",
          "When every internal node has exactly 2 children (Full/Strict Binary Tree)",
          "When the tree is right-skewed",
          "Only when `n` is even",
        ],
        correctOptionIndex: 1,
        answer: "When every internal node has exactly 2 children (Full/Strict Binary Tree)",
        explanation: "In a Full Binary Tree, `Pre[1]` is always `root.left` and searching `Pre[1]` inside `Post` splits Left vs Right subtrees uniquely.",
      },
      {
        id: "qr-ate-3",
        type: "Numerical",
        difficulty: "Intermediate",
        question: "How many distinct binary trees share `PreOrder = [A, B, C]` and `PostOrder = [C, B, A]`?",
        options: ["1", "2", "4", "5"],
        correctOptionIndex: 2,
        answer: "4",
        explanation: "A has 1 child (B), and B has 1 child (C), so m = 2 single-child nodes -> 2^2 = 4 valid trees.",
      },
      {
        id: "qr-ate-4",
        type: "Output-Based",
        difficulty: "Beginner",
        question: "Using the 3-Arrow trick on an Expression Tree with `*` root, `+` (`a, b`) left, and `-` (`c, d`) right, what is the Postfix (→) output?",
        options: ["* + a b - c d", "a b + c d - *", "a + b * c - d", "+ a b - c d *"],
        correctOptionIndex: 1,
        answer: "a b + c d - *",
        explanation: "Reading Right (→) arrows visits Left (`a, b, +`), Right (`c, d, -`), then Root (`*`).",
      },
      {
        id: "qr-ate-5",
        type: "Conceptual",
        difficulty: "Intermediate",
        question: "Why does a Postfix expression like `a b + c *` uniquely determine an Expression Tree even without Infix?",
        options: [
          "Because operators always have known fixed arity (binary = 2 children) and operands are leaves",
          "Because Expression Trees are always Complete Binary Trees",
          "Because Postfix is already sorted",
          "Because parentheses are embedded inside Postfix",
        ],
        correctOptionIndex: 0,
        answer: "Because operators always have known fixed arity (binary = 2 children) and operands are leaves",
        explanation: "Every binary operator takes 2 children (making it a Full Binary Tree), removing single-child ambiguity.",
      },
      {
        id: "qr-ate-6",
        type: "Output-Based",
        difficulty: "Beginner",
        question: "On a 3-node tree with root `A`, left child `B`, right child `C`, what is the Down-arrow (↓) InOrder traversal?",
        options: ["A, B, C", "B, A, C", "B, C, A", "C, A, B"],
        correctOptionIndex: 1,
        answer: "B, A, C",
        explanation: "Walking around the tree passes under B first, then A, then C -> B, A, C.",
      },
    ],
  },
];
