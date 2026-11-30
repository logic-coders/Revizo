import { CoreCSInteractiveType, CoreCSVisualDiagram } from "@/types/core-cs";

export const DSA_VISUALS: Record<
  string,
  { visual: CoreCSVisualDiagram; extraVisuals?: CoreCSVisualDiagram[]; interactiveType?: CoreCSInteractiveType }
> = {
  "dsa-intro-adt": {
    visual: {
      title: "ADT Logical Interface vs Concrete Physical Storage",
      caption: "An identical ADT contract routes cleanly to contiguous arrays or pointer-linked heap chains.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "adt",
            title: "List ADT Contract",
            subtitle: "Logical Operations",
            items: ["get(index)", "insert(pos, val)", "remove(pos)"],
            tone: "accent",
          },
          {
            id: "arr",
            title: "ArrayList (Contiguous RAM)",
            subtitle: "base + i * 4 bytes",
            items: ["get(i): O(1) instant offset", "insert(0): O(N) shift copy"],
            tone: "success",
          },
          {
            id: "ll",
            title: "LinkedList (Heap Nodes)",
            subtitle: "prev <-> data <-> next",
            items: ["get(i): O(N) pointer chase", "splice known node: O(1)"],
            tone: "warn",
          },
        ],
        links: [
          { from: "adt", to: "arr", label: "contiguous backing" },
          { from: "adt", to: "ll", label: "pointer-linked backing" },
        ],
      },
      components: [
        { label: "List ADT", desc: "Public API contract independent of RAM geometry." },
        { label: "Contiguous Block", desc: "Fixed stride enables CPU cache-line prefetching and O(1) indexing." },
        { label: "Linked Nodes", desc: "Dynamic heap pointers allow O(1) rewiring without bulk shifting." },
      ],
      walkthroughSteps: [
        "Application code calls `list.get(i)` or `list.add(x)` against the abstract ADT boundary.",
        "If backed by an Array, CPU computes physical offset `Base + i * sizeof(T)` in a single arithmetic step.",
        "If backed by Linked Nodes, CPU follows `next` pointers sequentially across scattered heap blocks.",
      ],
    },
  },
  "dsa-complexity-notations": {
    visual: {
      title: "Asymptotic Growth Tiers (Operations vs Input Size n)",
      caption: "How operation counts diverge dramatically between O(log n), O(n log n), O(n^2), and O(2^n).",
      spec: {
        kind: "matrix-dp",
        rowHeaders: ["n = 16", "n = 1,000", "n = 100,000"],
        colHeaders: ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n^2)", "O(2^n)"],
        cells: [
          [
            { value: "1", highlight: "success" },
            { value: "4", highlight: "success" },
            { value: "16", highlight: "success" },
            { value: "64", highlight: "accent" },
            { value: "256", highlight: "warn" },
            { value: "65,536", highlight: "warn" },
          ],
          [
            { value: "1", highlight: "success" },
            { value: "10", highlight: "success" },
            { value: "1,000", highlight: "success" },
            { value: "10,000", highlight: "accent" },
            { value: "1,000,000", highlight: "warn" },
            { value: "Intractable", highlight: "warn" },
          ],
          [
            { value: "1", highlight: "success" },
            { value: "17", highlight: "success" },
            { value: "10^5", highlight: "success" },
            { value: "~1.7 × 10^6", highlight: "accent" },
            { value: "10^10 (TLE!)", highlight: "warn" },
            { value: "Impossible", highlight: "warn" },
          ],
        ],
        footnote: "Standard 1-second judge limit executes ~10^8 simple operations.",
      },
      components: [
        { label: "O(log n)", desc: "Halves search space each step; scales to 10^9 effortlessly." },
        { label: "O(n log n)", desc: "Merge Sort / Heap / Segment Tree sweet spot for n = 10^5." },
        { label: "O(n^2) / O(2^n)", desc: "Fails large constraints unless n <= 2000 or n <= 20 respectively." },
      ],
      walkthroughSteps: [
        "For small inputs (n = 16), even quadratic O(n^2) completes in microseconds.",
        "By n = 100,000, O(n log n) takes ~1.7M steps (~15 ms), whereas O(n^2) explodes to 10 billion steps (~100 seconds).",
        "Big-O caps upper worst growth, Big-Omega floors lower growth, and Big-Theta nails tight asymptotic equivalence.",
      ],
    },
  },
  "dsa-arrays-strings": {
    visual: {
      title: "Contiguous Memory Blocks & Address Indexing",
      caption: "Elements occupy consecutive 4-byte offsets inside one 64-byte L1 CPU cache line.",
      spec: {
        kind: "memory-array",
        cells: [
          { index: "0", value: "10", address: "0x1000" },
          { index: "1", value: "20", address: "0x1004", highlight: "accent" },
          { index: "2", value: "30", address: "0x1008", highlight: "success" },
          { index: "3", value: "40", address: "0x100C" },
          { index: "4", value: "50", address: "0x1010" },
        ],
        pointers: [
          { label: "base", cellIndex: 0, color: "warn" },
          { label: "arr[2] = base + 8", cellIndex: 2, color: "success" },
        ],
      },
      components: [
        { label: "base (0x1000)", desc: "Starting RAM address of array index 0." },
        { label: "Stride (+4 bytes)", desc: "Fixed byte size of one `int` element." },
        { label: "L1 Cache Line", desc: "Fetching `arr[0]` loads neighboring `arr[1..4]` automatically." },
      ],
      walkthroughSteps: [
        "When allocating `int arr[5]`, OS reserves 20 contiguous bytes starting at `0x1000`.",
        "Evaluating `arr[2]` computes `0x1000 + 2 * 4 = 0x1008` in O(1) with zero pointer chasing.",
        "Inserting a new element at index 0 must shift `[10, 20, 30, 40, 50]` one slot right (`O(N)`).",
      ],
    },
  },
  "dsa-strings-internals": {
    visual: {
      title: "C Null-Terminated Buffer vs Java Immutable Compact String Pool",
      caption: "Trailing `'\\0'` terminates C byte scans while Java pools shared immutable objects.",
      spec: {
        kind: "memory-array",
        cells: [
          { index: "0", value: "'R'", address: "0x200" },
          { index: "1", value: "'E'", address: "0x201" },
          { index: "2", value: "'V'", address: "0x202" },
          { index: "3", value: "'I'", address: "0x203" },
          { index: "4", value: "'\\0'", address: "0x204", highlight: "warn" },
        ],
        pointers: [{ label: "Null Sentinel (4 bytes char + 1 terminator = 5B)", cellIndex: 4, color: "warn" }],
      },
      components: [
        { label: "Char Bytes [0..3]", desc: "Adjacent ASCII/UTF-8 character bytes." },
        { label: "Null Terminator '\\0'", desc: "Signals end of string to `strlen()` and `printf(\"%s\")`." },
      ],
      walkthroughSteps: [
        "`\"REVI\"` occupies 5 bytes (`4` visible characters + `1` zero byte `0x00`).",
        "`strlen(s)` walks index 0..3 stopping cleanly upon encountering `'\\0'` at index 4 (returning `4`).",
        "In Java, `StringBuilder` mutates an underlying expandable `byte[]` cleanly instead of cloning immutable strings per `+` append.",
      ],
    },
  },
  "dsa-linked-lists": {
    visual: {
      title: "Doubly Linked List Nodes & Fast/Slow Cycle Topology",
      caption: "Forward (`next`) and backward (`prev`) pointers join scattered heap nodes without shifting.",
      spec: {
        kind: "linked-nodes",
        doubly: true,
        cycleToIndex: 1,
        nodes: [
          { value: "10", subLabel: "head" },
          { value: "25", subLabel: "slow / entry", highlight: true },
          { value: "40", subLabel: "mid" },
          { value: "70", subLabel: "fast meets" },
        ],
      },
      components: [
        { label: "prev | val | next", desc: "Each node carries data plus backward/forward memory pointers." },
        { label: "Entry [25]", desc: "Back-edge from [70] creates cycle detected in O(1) RAM by Floyd pointers." },
      ],
      walkthroughSteps: [
        "Traversing forward follows `node.next`; deleting middle node `[25]` rewires `10.next = 40` and `40.prev = 10` in O(1).",
        "In Floyd's cycle detector, `slow` moves 1 node/step and `fast` moves 2 nodes/step until colliding inside the loop.",
        "Resetting one pointer to `head` and walking both +1 step/tick meets cleanly at `[25]`.",
      ],
    },
  },
  "dsa-stacks-core": {
    interactiveType: "stack-queue",
    visual: {
      title: "Vertical LIFO Stack with PUSH, POP & TOP Pointer",
      caption: "Items enter and exit exclusively at the TOP end in Last-In-First-Out order.",
      spec: {
        kind: "stack-queue",
        mode: "stack",
        items: [
          { label: "42 (Latest)", highlight: true },
          { label: "25" },
          { label: "10 (Bottom)" },
        ],
      },
      components: [
        { label: "TOP Pointer", desc: "Points directly to `42` — the most recently pushed element." },
        { label: "PUSH / POP", desc: "Both mutate only index `top` in strict O(1) time." },
      ],
      walkthroughSteps: [
        "`push(42)` places `42` above `25` and advances `TOP` onto `42`.",
        "`peek()` reads `42` without modifying the stack.",
        "`pop()` returns `42` and lowers `TOP` back onto `25`.",
      ],
    },
  },
  "dsa-stacks-queues": {
    interactiveType: "stack-queue",
    visual: {
      title: "Circular FIFO Queue (FRONT Dequeue / REAR Enqueue)",
      caption: "Modulo wrap-around reuses freed front slots cleanly without O(n) element shifts.",
      spec: {
        kind: "stack-queue",
        mode: "circular-queue",
        frontLabel: "idx 2",
        rearLabel: "idx 0",
        items: [
          { label: "50 (REAR)", highlight: true },
          { label: "20 (FRONT)", highlight: true },
          { label: "30" },
          { label: "40" },
        ],
      },
      components: [
        { label: "FRONT (Head)", desc: "Oldest queued element (`20`) exits here on `dequeue()`." },
        { label: "REAR (Tail)", desc: "Newest element (`50`) entered via `(tail + 1) % cap` wrapping to index 0." },
      ],
      walkthroughSteps: [
        "`dequeue()` pops `20` and advances `front = (front + 1) % capacity` in O(1).",
        "`enqueue(60)` writes into freed slot `1` cleanly via modular wrap-around.",
        "Compare empty vs full reliably using an explicit `size` counter.",
      ],
    },
  },
  "dsa-hash-tables": {
    visual: {
      title: "Hash Table Buckets & Separate Chaining Collision Resolution",
      caption: "Hash function maps arbitrary keys into bucket slots; collisions chain or treeify.",
      spec: {
        kind: "architecture-flow",
        layout: "vertical",
        boxes: [
          { id: "b0", title: "Bucket 0: h('cat') % 4 = 0", items: ["['cat' -> 12]  →  NULL"], tone: "neutral" },
          { id: "b1", title: "Bucket 1: Collision! ('dog', 'ant' both hash to 1)", items: ["['dog' -> 5]  →  ['ant' -> 9]  →  NULL"], tone: "warn" },
          { id: "b2", title: "Bucket 2: Empty Slot", items: ["NULL"], tone: "neutral" },
          { id: "b3", title: "Bucket 3: h('fox') % 4 = 3", items: ["['fox' -> 31]  →  NULL"], tone: "success" },
        ],
      },
      components: [
        { label: "Hash Function h(k)%M", desc: "Uniformly distributes keys into `M` backing buckets in O(1)." },
        { label: "Collision Chain (Bucket 1)", desc: "Both `'dog'` and `'ant'` landed on slot 1 and link cleanly." },
      ],
      walkthroughSteps: [
        "Inserting `'ant'` computes `h('ant') % 4 = 1`, colliding with existing `'dog'`.",
        "Separate Chaining appends `'ant'` cleanly onto Bucket 1's chain (or converts to a Red-Black Tree in Java 8 when chain length >= 8).",
        "When load factor `alpha = n / M` exceeds `0.75`, capacity doubles (`4 -> 8`) and keys rehash cleanly.",
      ],
    },
  },
  "dsa-trees-traversals": {
    visual: {
      title: "Hierarchical Binary Tree (Root, Internal & Leaf Nodes)",
      caption: "Preorder visits Root first; Inorder visits Left->Root->Right; Postorder frees children before parent.",
      spec: {
        kind: "tree",
        viewBoxWidth: 500,
        viewBoxHeight: 220,
        nodes: [
          { id: "n10", x: 250, y: 35, label: "10", sub: "Root", highlight: "accent" },
          { id: "n5", x: 145, y: 105, label: "5", sub: "Internal" },
          { id: "n15", x: 355, y: 105, label: "15", sub: "Internal" },
          { id: "n2", x: 85, y: 180, label: "2", sub: "Leaf", highlight: "success" },
          { id: "n7", x: 205, y: 180, label: "7", sub: "Leaf", highlight: "success" },
          { id: "n20", x: 415, y: 180, label: "20", sub: "Leaf", highlight: "success" },
        ],
        edges: [
          { from: "n10", to: "n5", label: "L" },
          { from: "n10", to: "n15", label: "R" },
          { from: "n5", to: "n2", label: "L" },
          { from: "n5", to: "n7", label: "R" },
          { from: "n15", to: "n20", label: "R" },
        ],
      },
      components: [
        { label: "Root (10)", desc: "Top origin node at Depth 0; visited first in Preorder & Level-Order BFS." },
        { label: "Leaves (2, 7, 20)", desc: "Terminal nodes with zero children; base cases return upward." },
      ],
      walkthroughSteps: [
        "Preorder (`Root-L-R`): `10 -> 5 -> 2 -> 7 -> 15 -> 20`.",
        "Inorder (`L-Root-R`): `2 -> 5 -> 7 -> 10 -> 15 -> 20` (sorted cleanly because this example satisfies BST ordering!).",
        "BFS Level-Order visits level-by-level via FIFO Queue: `[10] -> [5, 15] -> [2, 7, 20]`.",
      ],
    },
  },
  "dsa-bst-core": {
    visual: {
      title: "Binary Search Tree (Left < Root < Right) Search & Deletion",
      caption: "Searching target `13` eliminates half the remaining tree on every comparison.",
      spec: {
        kind: "tree",
        viewBoxWidth: 500,
        viewBoxHeight: 220,
        nodes: [
          { id: "r", x: 250, y: 35, label: "15", sub: "13 < 15 -> L", highlight: "accent" },
          { id: "l", x: 140, y: 105, label: "8", sub: "13 > 8 -> R", highlight: "accent" },
          { id: "ri", x: 360, y: 105, label: "22", sub: "pruned" },
          { id: "ll", x: 75, y: 180, label: "4" },
          { id: "lr", x: 205, y: 180, label: "13", sub: "HIT!", highlight: "success" },
          { id: "rr", x: 425, y: 180, label: "30" },
        ],
        edges: [
          { from: "r", to: "l", label: "< 15", highlight: true },
          { from: "r", to: "ri", label: "> 15", dashed: true },
          { from: "l", to: "ll", label: "< 8", dashed: true },
          { from: "l", to: "lr", label: "> 8", highlight: true },
          { from: "ri", to: "rr", label: "> 22", dashed: true },
        ],
      },
      components: [
        { label: "Search Path (Green)", desc: "`15 -> 8 -> 13` skips entire right subtree `{22, 30}` in O(h) hops." },
        { label: "Inorder Successor", desc: "Deleting `15` promotes leftmost node of right subtree (`22`) cleanly." },
      ],
      walkthroughSteps: [
        "Compare target `13` with root `15`: since `13 < 15`, branch strictly Left.",
        "Compare `13` with `8`: since `13 > 8`, branch strictly Right and match `13` cleanly in 3 comparisons.",
        "All keys in `root.left` strictly obey `< 15`, guaranteeing global validity.",
      ],
    },
  },
  "dsa-bst-avl": {
    visual: {
      title: "AVL Tree Balance Factors (bf = hL - hR) & Right Rotation Fix",
      caption: "Inserting `10` onto LL chain `30 -> 20` breaks `bf=+2` at root 30, fixed by O(1) Right Rotation.",
      spec: {
        kind: "tree",
        viewBoxWidth: 520,
        viewBoxHeight: 215,
        nodes: [
          { id: "b30", x: 140, y: 35, label: "30", sub: "bf = +2!", highlight: "warn" },
          { id: "b20", x: 90, y: 105, label: "20", sub: "bf = +1" },
          { id: "b10", x: 45, y: 175, label: "10", sub: "new" },
          { id: "a20", x: 380, y: 45, label: "20", sub: "bf = 0", highlight: "success" },
          { id: "a10", x: 315, y: 135, label: "10", sub: "bf = 0" },
          { id: "a30", x: 445, y: 135, label: "30", sub: "bf = 0" },
        ],
        edges: [
          { from: "b30", to: "b20", label: "LL" },
          { from: "b20", to: "b10", label: "LL" },
          { from: "a20", to: "a10", label: "L", highlight: true },
          { from: "a20", to: "a30", label: "R", highlight: true },
        ],
      },
      components: [
        { label: "Left Side (Skewed bf=+2)", desc: "Root 30 has left height 2 minus right height 0 = `+2` (illegal!)." },
        { label: "Right Side (Balanced)", desc: "Single Right Rotation lifts `20` to root making all `bf = 0`." },
      ],
      walkthroughSteps: [
        "Inserting `10` under `20` makes `bf(30) = +2` (LL imbalance).",
        "`rightRotate(30)` promotes middle node `20` upward and attaches `30` as `20.right`.",
        "Inorder traversal remains identical (`10, 20, 30`), yet max depth shrinks to `O(log n)` strictly.",
      ],
    },
  },
  "dsa-heaps-priority-queues": {
    visual: {
      title: "Min-Heap Complete Tree vs Flat Array Representation",
      caption: "Every parent <= children; flat array indices compute left=2i+1, right=2i+2 with zero pointers.",
      spec: {
        kind: "tree",
        viewBoxWidth: 500,
        viewBoxHeight: 215,
        nodes: [
          { id: "h0", x: 250, y: 35, label: "5", sub: "idx [0] MIN", highlight: "success" },
          { id: "h1", x: 145, y: 105, label: "12", sub: "idx [1]" },
          { id: "h2", x: 355, y: 105, label: "8", sub: "idx [2]" },
          { id: "h3", x: 85, y: 175, label: "30", sub: "idx [3]" },
          { id: "h4", x: 205, y: 175, label: "20", sub: "idx [4]" },
          { id: "h5", x: 305, y: 175, label: "14", sub: "idx [5]" },
        ],
        edges: [
          { from: "h0", to: "h1", highlight: true },
          { from: "h0", to: "h2", highlight: true },
          { from: "h1", to: "h3" },
          { from: "h1", to: "h4" },
          { from: "h2", to: "h5" },
        ],
      },
      components: [
        { label: "Root [0] = 5", desc: "Global minimum always sits at index 0 (`peek() = O(1)`)." },
        { label: "Backing Array", desc: "Stored flat in memory as `[5, 12, 8, 30, 20, 14]`." },
      ],
      walkthroughSteps: [
        "Popping minimum removes `5`, moves last leaf `14` to root `[0]`, and **sifts down** comparing against smaller child `8`.",
        "`14 > 8` swaps `8` to root cleanly restoring `8 <= 12` and `8 <= 14` in O(log n).",
        "Complete tree packing means zero null gaps inside the backing array.",
      ],
    },
  },
  "dsa-heaps-tries": {
    visual: {
      title: "Prefix Trie Sharing Ancestor Characters (`cat`, `car`, `dog`)",
      caption: "Common prefix `'ca'` shares identical nodes; `isEnd` stars mark valid full dictionary words.",
      spec: {
        kind: "tree",
        viewBoxWidth: 500,
        viewBoxHeight: 225,
        nodes: [
          { id: "root", x: 250, y: 30, label: "root", highlight: "accent" },
          { id: "c", x: 165, y: 90, label: "c" },
          { id: "ca", x: 165, y: 150, label: "ca" },
          { id: "cat", x: 105, y: 205, label: "cat*", sub: "isEnd", highlight: "success" },
          { id: "car", x: 225, y: 205, label: "car*", sub: "isEnd", highlight: "success" },
          { id: "d", x: 345, y: 90, label: "d" },
          { id: "do", x: 345, y: 150, label: "do" },
          { id: "dog", x: 345, y: 205, label: "dog*", sub: "isEnd", highlight: "success" },
        ],
        edges: [
          { from: "root", to: "c", label: "c" },
          { from: "c", to: "ca", label: "a" },
          { from: "ca", to: "cat", label: "t" },
          { from: "ca", to: "car", label: "r" },
          { from: "root", to: "d", label: "d" },
          { from: "d", to: "do", label: "o" },
          { from: "do", to: "dog", label: "g" },
        ],
      },
      components: [
        { label: "Shared Path (c -> a)", desc: "`cat` and `car` share prefix memory before branching cleanly." },
        { label: "End Nodes (*)", desc: "`isEnd = true` distinguishes valid word `cat*` from mere prefix `ca`." },
      ],
      walkthroughSteps: [
        "Query `startsWith(\"ca\")` follows just 2 edges `root -> c -> a` -> returns `true` in O(2).",
        "Query `search(\"ca\")` reaches node `ca` where `isEnd == false` -> returns `false`.",
        "Traversal cost depends solely on prefix length `L`, completely independent of dictionary size `N`.",
      ],
    },
  },
  "dsa-graphs-traversal": {
    interactiveType: "bfs-dfs",
    visual: {
      title: "BFS Graph Topology (`A, B, C, D, E, F`) — Start Node `A`",
      caption: "BFS explores vertices level-by-level: Level 0 `{A}` -> Level 1 `{B, C}` -> Level 2 `{D, E, F}`.",
      spec: {
        kind: "graph",
        directed: false,
        viewBoxWidth: 520,
        viewBoxHeight: 200,
        nodes: [
          { id: "A", x: 90, y: 100, label: "A", sub: "1st (Lv0)", highlight: "success" },
          { id: "B", x: 225, y: 45, label: "B", sub: "2nd (Lv1)", highlight: "accent" },
          { id: "C", x: 225, y: 155, label: "C", sub: "3rd (Lv1)", highlight: "accent" },
          { id: "D", x: 375, y: 30, label: "D", sub: "4th (Lv2)", highlight: "warn" },
          { id: "E", x: 375, y: 105, label: "E", sub: "5th (Lv2)", highlight: "warn" },
          { id: "F", x: 470, y: 155, label: "F", sub: "6th (Lv2)", highlight: "warn" },
        ],
        edges: [
          { from: "A", to: "B", highlight: true },
          { from: "A", to: "C", highlight: true },
          { from: "B", to: "D", highlight: true },
          { from: "B", to: "E", highlight: true },
          { from: "C", to: "F", highlight: true },
          { from: "E", to: "F", dashed: true },
        ],
      },
      components: [
        { label: "Start Node A", desc: "Initial vertex pushed onto FIFO Queue: `Queue = [A], Visited = {A}`." },
        { label: "Tree Edges (Solid Green)", desc: "First-discovery edges cleanly reaching B, C, D, E, F in shortest hops." },
        { label: "Cross Edge E—F (Dashed)", desc: "Skipped because `F` was already marked Visited when popped from `C`." },
      ],
      walkthroughSteps: [
        "**Init**: Push `A` into Queue (`Q=[A]`), mark `Visited={A}`.",
        "**Pop A**: Visit neighbors `B, C` -> enqueue both (`Q=[B, C]`, `Visited={A, B, C}`).",
        "**Pop B**: Unvisited neighbors `D, E` -> enqueue (`Q=[C, D, E]`, `Visited={A, B, C, D, E}`).",
        "**Pop C**: Neighbor `F` unvisited -> enqueue (`Q=[D, E, F]`, `Visited={A, B, C, D, E, F}`).",
        "**Pop D, E, F**: All neighbors already visited (e.g., `F` from `E` skipped) -> Queue empty! Final BFS Order: **`A -> B -> C -> D -> E -> F`**.",
      ],
    },
    extraVisuals: [
      {
        title: "BFS Step-by-Step Queue & Visited State Table (`Start = A`)",
        caption: "Exact queue mutations across every pop/enqueue iteration until termination.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init",
              statusNote: "Visited = {A}",
              cells: [{ label: "Q Front -> A", highlight: "success" }],
            },
            {
              stepTitle: "Pop A",
              statusNote: "Enqueue unvisited B, C | Visited = {A,B,C}",
              cells: [
                { label: "B (from A)", highlight: "accent" },
                { label: "C (from A)", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pop B",
              statusNote: "Enqueue D, E | Visited = {A,B,C,D,E}",
              cells: [
                { label: "C", highlight: "dim" },
                { label: "D (from B)", highlight: "warn" },
                { label: "E (from B)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Pop C",
              statusNote: "Enqueue F | Visited = {A,B,C,D,E,F}",
              cells: [
                { label: "D" },
                { label: "E" },
                { label: "F (from C)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Pop D, E, F",
              statusNote: "Queue Empty! Final BFS Order = A, B, C, D, E, F",
              cells: [
                { label: "A", highlight: "success" },
                { label: "B", highlight: "success" },
                { label: "C", highlight: "success" },
                { label: "D", highlight: "success" },
                { label: "E", highlight: "success" },
                { label: "F", highlight: "success" },
              ],
            },
          ],
        },
        components: [],
        walkthroughSteps: [],
      },
    ],
  },
  "dsa-linear-patterns": {
    visual: {
      title: "Highlighted Sliding Window Moving Across Contiguous Array",
      caption: "Incremental update `sum += arr[right] - arr[left-1]` turns O(n*k) into O(n).",
      spec: {
        kind: "memory-array",
        bracket: { from: 1, to: 3, label: "sum = 7 + 1 + 8 = 16" },
        cells: [
          { index: "0", value: "4", highlight: "dim" },
          { index: "1", value: "7", highlight: "warn" },
          { index: "2", value: "1", highlight: "accent" },
          { index: "3", value: "8", highlight: "success" },
          { index: "4", value: "2" },
        ],
        pointers: [
          { label: "left (exit)", cellIndex: 1, color: "warn" },
          { label: "right (enter)", cellIndex: 3, color: "success" },
        ],
      },
      components: [
        { label: "left Pointer", desc: "Old boundary value (`7`) subtracts cleanly when sliding right." },
        { label: "right Pointer", desc: "New incoming value (`8` -> next `2`) expands current window in O(1)." },
      ],
      walkthroughSteps: [
        "At window `[1..3]`, sum equals `16` without re-summing shared overlap `[2..3]`.",
        "To advance one step right (`[2..4]`), simply compute `16 - arr[1] (7) + arr[4] (2) = 11`.",
        "Both `left` and `right` move strictly forward, bounding total runtime to O(n).",
      ],
    },
  },
  "dsa-prefix-bit-combined": {
    visual: {
      title: "Cumulative Prefix Sum Array & Difference Update Mapping",
      caption: "`sum(L=1..R=3)` answers in O(1) via `pref[4] - pref[1]` without looping.",
      spec: {
        kind: "matrix-dp",
        rowHeaders: ["nums[i]", "pref[i+1]"],
        colHeaders: ["idx 0", "idx 1", "idx 2", "idx 3", "idx 4"],
        cells: [
          [
            { value: "3" },
            { value: "5", highlight: "accent" },
            { value: "-2", highlight: "accent" },
            { value: "7", highlight: "accent" },
            { value: "4" },
          ],
          [
            { value: "3", highlight: "warn" },
            { value: "8" },
            { value: "6" },
            { value: "13", highlight: "success" },
            { value: "17" },
          ],
        ],
        footnote: "sum(1..3) = pref[3] (13) - pref[0] (3) = 10  (check: 5 + (-2) + 7 = 10!)",
      },
      components: [
        { label: "nums[i]", desc: "Original static input elements (including negative `-2`)." },
        { label: "pref[]", desc: "Running cumulative sums enabling instant constant-time range subtraction." },
      ],
      walkthroughSteps: [
        "Build `pref` in one O(n) pass (`3 -> 8 -> 6 -> 13 -> 17`).",
        "Subtract `pref[R] - pref[L-1]` to cancel all prefix elements before `L` in exact O(1).",
        "Storing `pref` frequencies in a `HashMap` finds exact-K subarrays cleanly even with negatives.",
      ],
    },
  },
  "dsa-dsu-union-find": {
    visual: {
      title: "Disjoint Set Union: Union-by-Size + Path Compression",
      caption: "Path compression flattens deep ancestor hops directly onto root `0` during `find(4)`.",
      spec: {
        kind: "tree",
        viewBoxWidth: 500,
        viewBoxHeight: 205,
        nodes: [
          { id: "r0", x: 140, y: 40, label: "Root 0", sub: "sz=5", highlight: "accent" },
          { id: "n1", x: 140, y: 110, label: "Node 2" },
          { id: "n4", x: 140, y: 175, label: "Node 4", highlight: "warn" },
          { id: "c0", x: 370, y: 45, label: "Root 0", sub: "Compressed!", highlight: "success" },
          { id: "c1", x: 310, y: 145, label: "Node 2", highlight: "success" },
          { id: "c4", x: 430, y: 145, label: "Node 4", highlight: "success" },
        ],
        edges: [
          { from: "r0", to: "n1" },
          { from: "n1", to: "n4" },
          { from: "c0", to: "c1", highlight: true },
          { from: "c0", to: "c4", highlight: true },
        ],
      },
      components: [
        { label: "Before `find(4)` (Left)", desc: "`4 -> 2 -> 0` requires traversing multiple ancestor links." },
        { label: "After Path Compression (Right)", desc: "`parent[4] = 0` attaches `4` directly under Root `0` for O(1) future checks." },
      ],
      walkthroughSteps: [
        "Calling `find(4)` recurses up `4 -> 2 -> 0` returning root `0`.",
        "On unwind, `parent[4] = 0` rewires `4` straight to root `0`.",
        "Combined with Union-by-Size (`smaller attaches under larger`), operations average `O(alpha(N)) <= 4` ops.",
      ],
    },
  },
  "dsa-bit-dsu-range": {
    visual: {
      title: "Segment Tree Hierarchical Range Intervals (`[0..7]`)",
      caption: "Internal nodes store precomputed range sums; querying `[2..5]` hits only O(log N) disjoint intervals.",
      spec: {
        kind: "tree",
        viewBoxWidth: 540,
        viewBoxHeight: 215,
        nodes: [
          { id: "s07", x: 270, y: 32, label: "[0..7]=36" },
          { id: "s03", x: 150, y: 100, label: "[0..3]=14" },
          { id: "s47", x: 390, y: 100, label: "[4..7]=22" },
          { id: "s01", x: 80, y: 175, label: "[0..1]=4" },
          { id: "s23", x: 215, y: 175, label: "[2..3]=10", sub: "Query Hit!", highlight: "success" },
          { id: "s45", x: 335, y: 175, label: "[4..5]=9", sub: "Query Hit!", highlight: "success" },
          { id: "s67", x: 465, y: 175, label: "[6..7]=13" },
        ],
        edges: [
          { from: "s07", to: "s03" },
          { from: "s07", to: "s47" },
          { from: "s03", to: "s01" },
          { from: "s03", to: "s23", highlight: true },
          { from: "s47", to: "s45", highlight: true },
          { from: "s47", to: "s67" },
        ],
      },
      components: [
        { label: "Interval Nodes", desc: "Each node caches the aggregate (`sum`/`min`/`max`) of `[L..R]`." },
        { label: "Query [2..5]", desc: "Returns `[2..3] + [4..5] = 10 + 9 = 19` completely ignoring individual leaves!" },
      ],
      walkthroughSteps: [
        "A point update at index `2` touches only its vertical ancestor spine `[2..3] -> [0..3] -> [0..7]` in O(log N).",
        "A range query `[2..5]` stops descending whenever a node interval sits completely inside `[2..5]`.",
        "Lazy propagation defers whole-range updates `[L..R] += delta` cleanly at matching internal nodes.",
      ],
    },
  },
};
