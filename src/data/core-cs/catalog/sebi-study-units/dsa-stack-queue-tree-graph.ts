import { CoreCSSubConceptUnit } from "@/types/core-cs";

export const DSA_SQTG_STUDY_UNITS: Record<string, CoreCSSubConceptUnit[]> = {
  "dsa-stack-intro": [
    {
      id: "su-stack-1",
      title: "LIFO Principle & Core ADT Operations",
      summary: [
        "- A **Stack** follows **LIFO** (Last-In, First-Out): insertions and deletions happen at a single end called `top`.",
        "- Core operations: `push(x)` inserts at top, `pop()` removes and returns top, `peek()`/`top()` reads top without removing it.",
        "- Helper predicates: `isEmpty()` checks whether size is `0`; `isFull()` checks fixed-capacity limit.",
      ].join("\n"),
      keyTrap: "`peek()` reads the top element without modifying `top` or decreasing stack size.",
      mcq: {
        id: "su-stack-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On an initially empty stack, execute `push(10)`, `push(20)`, `pop()`, `push(30)`, `push(40)`, `pop()`, `peek()`. What sequence of values is returned?",
        options: ["10, 20, 30", "20, 40, 30", "20, 30, 40", "40, 20, 10"],
        correctOptionIndex: 1,
        answer: "20, 40, 30",
        explanation:
          "Trace bottom → top:\n- `push(10)` → `[10]`\n- `push(20)` → `[10, 20]`\n- `pop()` returns `20` → `[10]`\n- `push(30)`, `push(40)` → `[10, 30, 40]`\n- `pop()` returns `40` → `[10, 30]`\n- `peek()` returns `30` (stack remains `[10, 30]`).",
        optionExplanations: [
          "That follows FIFO order (queue behavior), not LIFO.",
          "Correct: most recently pushed items `20` and `40` pop first, leaving `30` on top.",
          "The second `pop()` removes `40` before `30` is peeked.",
          "`40` has not been pushed yet when the first `pop()` runs.",
        ],
      },
    },
    {
      id: "su-stack-2",
      title: "Array Implementation & `top` Index Tracking",
      summary: [
        "- For a 0-indexed array of capacity `N`, initialize `top = -1` (empty stack).",
        "- `push(x)` uses pre-increment `arr[++top] = x`; `pop()` uses post-decrement `return arr[top--]`.",
        "- Current element count is always `top + 1`; remaining free slots equal `N - (top + 1)`.",
      ].join("\n"),
      codeSnippet: {
        language: "c",
        code: "void push(int x) { if (top == N - 1) return; arr[++top] = x; }\nint pop()        { if (top == -1)    return -1; return arr[top--]; }",
      },
      keyTrap: "When `top == k` (0-indexed), the stack holds `k + 1` elements, not `k`.",
      mcq: {
        id: "su-stack-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A 0-indexed array stack has capacity `N = 5` with `top = -1` initially. After 4 pushes, 1 pop, and 1 peek, what are `top` and the number of free slots?",
        options: [
          "`top = 2`, 2 free slots",
          "`top = 3`, 2 free slots",
          "`top = 2`, 3 free slots",
          "`top = 1`, 3 free slots",
        ],
        correctOptionIndex: 0,
        answer: "`top = 2`, 2 free slots",
        explanation:
          "4 pushes move `top` from `-1` to `3` (`0, 1, 2, 3`). 1 pop decrements `top` to `2` (3 elements stored: indices `0..2`). `peek()` leaves `top` unchanged. Free slots = `5 - (2 + 1) = 2` (indices `3` and `4`).",
        optionExplanations: [
          "Correct: `top = -1 + 4 - 1 = 2`, leaving 2 free slots out of 5.",
          "Fails to decrement `top` for the `pop()` call.",
          "Confuses `top` (index `2`) with element count (`3`).",
          "Wrongly decrements `top` during `peek()`.",
        ],
      },
    },
    {
      id: "su-stack-3",
      title: "Linked List Implementation (Head as `top`)",
      summary: [
        "- Dynamic-size stack with no fixed-capacity overflow (limited only by heap memory).",
        "- Always treat the **head** of a singly linked list as `top`: insert and delete at head in `O(1)` time.",
        "- Each node pays extra memory overhead for its `next` pointer alongside the data field.",
      ].join("\n"),
      keyTrap: "Using the tail of a singly linked list as `top` makes `pop()` `O(n)` because finding the previous node requires full traversal.",
      mcq: {
        id: "su-stack-q3",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a singly linked list implementation of a stack, why is the list head chosen as `top` instead of the tail?",
        options: [
          "Head insertion avoids storing a `next` pointer in nodes",
          "Tail insertion cannot be performed in `O(1)` even with a `tail` pointer",
          "Both `push` and `pop` execute in `O(1)` at the head, whereas `pop` at the tail requires `O(n)` predecessor lookup",
          "Head deletion eliminates heap memory allocation overhead",
        ],
        correctOptionIndex: 2,
        answer: "Both `push` and `pop` execute in `O(1)` at the head, whereas `pop` at the tail requires `O(n)` predecessor lookup",
        explanation:
          "A singly linked list has forward `next` pointers only. Inserting and removing at `head` updates only `head` in `O(1)`. Even if a `tail` pointer is maintained, removing `tail` requires scanning from `head` in `O(n)` to find the second-to-last node.",
        optionExplanations: [
          "Every linked list node still requires a `next` pointer.",
          "Tail insertion is `O(1)` when a `tail` pointer is maintained.",
          "Correct: singly linked lists lack backward links, so only the head supports `O(1)` `pop()`.",
          "Every `push()` still allocates a node on the heap.",
        ],
      },
    },
    {
      id: "su-stack-4",
      title: "Overflow & Underflow Boundary Conditions",
      summary: [
        "- **Overflow**: attempting `push()` on a full fixed-capacity stack (`top == N - 1` for 0-indexed array; `top == N` for 1-indexed array).",
        "- **Underflow**: attempting `pop()` or `peek()` on an empty stack (`top == -1` for 0-indexed array; `head == NULL` for linked list).",
        "- Always guard both boundaries before mutating `arr` or incrementing/decrementing `top`.",
      ].join("\n"),
      keyTrap: "Check overflow on `top == N - 1` (0-indexed), never `top == N` — writing at `arr[N]` causes out-of-bounds corruption.",
      mcq: {
        id: "su-stack-q4",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A 0-indexed array stack has fixed size `N = 8` with `top = -1` when empty. Which pair of checks accurately guards overflow (before `push`) and underflow (before `pop`)?",
        options: [
          "Overflow: `top == 8`; Underflow: `top == 0`",
          "Overflow: `top == 7`; Underflow: `top == 0`",
          "Overflow: `top == 8`; Underflow: `top == -1`",
          "Overflow: `top == 7`; Underflow: `top == -1`",
        ],
        correctOptionIndex: 3,
        answer: "Overflow: `top == 7`; Underflow: `top == -1`",
        explanation:
          "Valid array indices are `0` through `7` (`N - 1`). Once `top == 7`, all 8 slots are occupied, so another `push` overflows. When `top == -1`, no slots are occupied, so `pop` underflows.",
        optionExplanations: [
          "Both boundaries are off by one: index `8` is out of bounds and `top == 0` still has 1 item.",
          "`top == 0` means one element remains at `arr[0]`, not empty.",
          "`top == 8` misses the overflow check and writes out of bounds.",
          "Correct: `0..7` are valid indices, so `7` is full and `-1` is empty.",
        ],
      },
    },
    {
      id: "su-stack-5",
      title: "Exact Time & Space Complexities",
      summary: [
        "- Fixed array & linked list stacks: `push`, `pop`, `peek`, `isEmpty` are all **`O(1)` worst-case**.",
        "- Dynamic array (capacity doubling): `push` is **`O(1)` amortized**, **`O(n)` worst-case** during resize copy.",
        "- Space complexity is **`O(n)`**; searching for an arbitrary value requires **`O(n)`**.",
      ].join("\n"),
      keyTrap: "Amortized `O(1)` does not mean every single `push()` is `O(1)` — resizing copies all `n` existing elements.",
      mcq: {
        id: "su-stack-q5",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a stack backed by a dynamically resizing array (2× growth when full), which operation can take `O(n)` time in the worst case while remaining `O(1)` amortized?",
        options: [
          "`push()` when the backing array is full and must resize",
          "`peek()` when the stack reaches peak capacity",
          "`isEmpty()` after repeated pushes and pops",
          "`pop()` when no shrinking is performed",
        ],
        correctOptionIndex: 0,
        answer: "`push()` when the backing array is full and must resize",
        explanation:
          "When `size == capacity`, the dynamic array allocates a new buffer of size `2 * capacity` and copies all `n` elements in `O(n)`. Across `n` pushes, geometric doubling makes the total copy cost `O(n)`, so amortized cost per `push()` is `O(1)`.",
        optionExplanations: [
          "Correct: resizing copies all `n` elements once, yielding `O(n)` worst-case and `O(1)` amortized.",
          "`peek()` only reads `arr[top]` in `O(1)` regardless of size.",
          "`isEmpty()` checks `top == -1` in `O(1)`.",
          "Without shrinking, `pop()` just decrements `top` in `O(1)`.",
        ],
      },
    },
    {
      id: "su-stack-6",
      title: "Call Stack & Recursion Activation Frames",
      summary: [
        "- Each function call pushes an **activation record (stack frame)**: parameters, locals, saved registers, and return address.",
        "- Recursion of maximum depth `d` consumes **`O(d)`** call-stack space.",
        "- Missing base case or excessive recursion depth triggers **stack overflow**.",
      ].join("\n"),
      codeSnippet: {
        language: "c",
        code: "int sum(int n) {\n  if (n == 0) return 0;\n  return n + sum(n - 1);\n}",
      },
      keyTrap: "Counting recursion frames includes BOTH the initial call and the base-case frame (so `sum(k)` reaches `k + 1` active frames).",
      mcq: {
        id: "su-stack-q6",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "When `sum(4)` is called using the function above, how many activation frames for `sum` are simultaneously on the call stack at the moment `sum(0)` is executing?",
        options: ["3", "4", "5", "6"],
        correctOptionIndex: 2,
        answer: "5",
        explanation:
          "None of the calls can return until `sum(0)` completes. Active frames bottom → top: `sum(4)`, `sum(3)`, `sum(2)`, `sum(1)`, `sum(0)` — total **5** active frames.",
        optionExplanations: [
          "Under-counts by two active calls.",
          "Equals the recursion edge depth `4`, forgetting the base-case frame `sum(0)`.",
          "Correct: frames exist for `n = 4, 3, 2, 1, 0` simultaneously.",
          "There is no recursive call for `n = -1`.",
        ],
      },
    },
    {
      id: "su-stack-7",
      title: "Two Stacks in a Single Array",
      summary: [
        "- Optimal space-sharing layout: Stack 1 starts at `top1 = -1` (grows rightward); Stack 2 starts at `top2 = N` (grows leftward).",
        "- Overflow occurs **only** when the entire array is full: **`top1 + 1 == top2`** (equivalently `top2 - top1 == 1`).",
        "- Avoids wasting space compared to splitting the array into two fixed `N/2` halves.",
      ].join("\n"),
      keyTrap: "Do not check `top1 == N/2` — the full condition is `top1 + 1 == top2`, allowing one stack to grow past the midpoint.",
      mcq: {
        id: "su-stack-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Two stacks share a 0-indexed array of capacity `N = 10` growing toward each other (`top1` from `-1`, `top2` from `10`). Currently `top1 = 3` and `top2 = 5`. How many more pushes can succeed before overflow?",
        options: ["0", "1", "2", "3"],
        correctOptionIndex: 1,
        answer: "1",
        explanation:
          "Stack 1 occupies indices `0, 1, 2, 3` (4 items). Stack 2 occupies indices `5, 6, 7, 8, 9` (5 items). Total occupied = `9`; only index `4` is free. After 1 push into either stack, `top1 + 1 == top2` (full).",
        optionExplanations: [
          "Index `4` is still empty because `top2 - top1 = 2`.",
          "Correct: only index `4` remains unused (`10 - 9 = 1`).",
          "`5 - 3 = 2` is the pointer gap, not the free slot count (`top2 - top1 - 1 = 1`).",
          "Indices `0..3` and `5..9` already occupy 9 of 10 slots.",
        ],
      },
    },
    {
      id: "su-stack-8",
      title: "Queue Using Two Stacks (Amortized `O(1)`)",
      summary: [
        "- `enqueue(x)`: always `push(x)` onto `inStack` in **`O(1)`**.",
        "- `dequeue()`: if `outStack` is empty, pop all elements from `inStack` and push them onto `outStack` (reversing LIFO → FIFO), then pop `outStack`.",
        "- Each element is pushed/popped across both stacks at most a constant number of times → **`O(1)` amortized** `dequeue()`, **`O(n)` worst-case**.",
      ].join("\n"),
      keyTrap: "Transferring from `inStack` to `outStack` when `outStack` is non-empty destroys FIFO order; transfer ONLY when `outStack` is empty.",
      mcq: {
        id: "su-stack-q8",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the lazy-transfer implementation of a FIFO queue using two stacks (`inStack` and `outStack`), what are the worst-case and amortized time complexities of `dequeue()`?",
        options: [
          "Worst-case `O(1)`, amortized `O(1)`",
          "Worst-case `O(n)`, amortized `O(n)`",
          "Worst-case `O(log n)`, amortized `O(1)`",
          "Worst-case `O(n)`, amortized `O(1)`",
        ],
        correctOptionIndex: 3,
        answer: "Worst-case `O(n)`, amortized `O(1)`",
        explanation:
          "A single `dequeue()` can trigger a full transfer of `n` elements from `inStack` to `outStack`, giving `O(n)` worst-case. However, each element enters `inStack` once, moves to `outStack` once, and pops once (at most 4 stack ops total), so amortized cost is `O(1)`.",
        optionExplanations: [
          "A single `dequeue()` with an empty `outStack` must move all `n` items from `inStack`.",
          "An element is never transferred twice, so cost does not stay `O(n)` per operation.",
          "No tree or halving structure is used.",
          "Correct: occasional `O(n)` transfer amortizes to `O(1)` per element.",
        ],
      },
    },
    {
      id: "su-stack-9",
      title: "Min-Stack `O(1)` Auxiliary Trick",
      summary: [
        "- Goal: support `push`, `pop`, `top`, and `getMin` all in **`O(1)`** time.",
        "- Auxiliary stack approach: push `x` to `minStack` whenever `minStack` is empty or **`x <= minStack.peek()`**; pop `minStack` when `mainStack.pop() == minStack.peek()`.",
        "- Space-optimized trick (`O(1)` extra space): store encoded `2x - min` when `x < min` (watch for integer overflow!).",
      ].join("\n"),
      keyTrap: "Using strict `<` instead of `<=` when pushing onto `minStack` breaks `getMin()` as soon as a duplicate minimum is popped.",
      mcq: {
        id: "su-stack-q9",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A student implements Min-Stack with `if (minStack.empty() || x < minStack.peek()) minStack.push(x);` (using `<` instead of `<=`). Execute `push(5)`, `push(2)`, `push(2)`, `pop()`. What does the buggy `getMin()` return vs the correct `getMin()`?",
        options: [
          "Buggy: `2`, Correct: `2`",
          "Buggy: `5`, Correct: `5`",
          "Buggy: `5`, Correct: `2`",
          "Buggy: `2`, Correct: `5`",
        ],
        correctOptionIndex: 2,
        answer: "Buggy: `5`, Correct: `2`",
        explanation:
          "With `<`: `minStack` holds `[5, 2]` (the second `2` was skipped). When `pop()` removes `2` from `mainStack`, it equals `minStack.peek()` (`2`), so `2` is popped from `minStack`, leaving `5`! With `<=`, `minStack` holds `[5, 2, 2]`, so after one `pop()`, `getMin()` correctly returns `2`.",
        optionExplanations: [
          "The buggy version drops the sole copy of `2` on the first `pop()`.",
          "One `2` is still present on `mainStack` (`[5, 2]`), so `2` is the true minimum.",
          "Correct: missing the duplicate `2` causes `minStack` to expose `5` prematurely.",
          "Values are swapped.",
        ],
      },
    },
    {
      id: "su-stack-10",
      title: "Classic Stack Applications",
      summary: [
        "- **Graph/Tree**: Depth-First Search (DFS), iterative tree traversals, backtracking (N-Queens, maze).",
        "- **Parsing & Evaluation**: balanced brackets, infix → postfix/prefix conversion, postfix/prefix evaluation.",
        "- **System/UI**: function call stack, undo/redo (two stacks), browser back/forward history (two stacks).",
      ].join("\n"),
      keyTrap: "DFS uses a Stack, whereas BFS (level-order traversal, unweighted shortest path) uses a Queue.",
      mcq: {
        id: "su-stack-q10",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which of the following tasks is natively powered by a **Queue** rather than a **Stack**?",
        options: [
          "Breadth-First Search (BFS) shortest path in an unweighted graph",
          "Undo/redo command history in a text editor",
          "Evaluating a postfix arithmetic expression",
          "Matching nested `{ }`, `[ ]`, `( )` delimiters",
        ],
        correctOptionIndex: 0,
        answer: "Breadth-First Search (BFS) shortest path in an unweighted graph",
        explanation:
          "BFS visits vertices layer by layer in FIFO order using a queue so that the first visit to any vertex uses the fewest edges. Undo/redo, postfix evaluation, and delimiter matching all rely on LIFO stack order.",
        optionExplanations: [
          "Correct: BFS expands frontier vertices in FIFO order via a queue.",
          "Undo reverts the most recent action first (LIFO).",
          "Postfix evaluation pops the two most recent operands (LIFO).",
          "The latest opened delimiter must close first (LIFO).",
        ],
      },
    },
  ],

  "dsa-stack-infix-to-postfix": [
    {
      id: "su-expr-1",
      title: "Operator Precedence & Associativity Table",
      summary: [
        "- Precedence (highest → lowest): `()` > `^` (exponent) > `* / %` > `+ -`.",
        "- Associativity breaks ties between equal-precedence operators: **`^` is Right-to-Left**; **`* / %` and `+ -` are Left-to-Right**.",
        "- Parentheses always override both precedence and associativity.",
      ].join("\n"),
      keyTrap: "Same-precedence operators like `*` and `/` tie equally and execute strictly left-to-right (not `*` before `/`).",
      mcq: {
        id: "su-expr-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using standard arithmetic precedence and associativity, what is the value of `2 + 3 * 4 ^ 2 - 6 / 3`?",
        options: ["98", "50", "48", "46"],
        correctOptionIndex: 2,
        answer: "48",
        explanation:
          "Evaluate by precedence:\n1. `4 ^ 2 = 16`\n2. `3 * 16 = 48` and `6 / 3 = 2`\n3. Left-to-right `+` and `-`: `2 + 48 - 2 = 48`.",
        optionExplanations: [
          "Wrongly computes `(3 * 4) ^ 2 = 144` or ignores order.",
          "Forgets to subtract `6 / 3 = 2`.",
          "Correct: `2 + (3 * 16) - (6 / 3) = 2 + 48 - 2 = 48`.",
          "Arithmetic slip on the final addition/subtraction.",
        ],
      },
    },
    {
      id: "su-expr-2",
      title: "Right-Associativity of `^` Trap",
      summary: [
        "- Exponentiation `^` is **Right-to-Left** associative: `A ^ B ^ C` means `A ^ (B ^ C)`, **not** `(A ^ B) ^ C`.",
        "- In Shunting-Yard infix → postfix, when scanning `op = ^` and stack top is also `^`, **do NOT pop** — push the new `^` directly.",
        "- Result: `A ^ B ^ C` → postfix `ABC^^` (whereas `A - B - C` → `AB-C-`).",
      ].join("\n"),
      keyTrap: "Popping equal-precedence `^` produces `(A^B)^C` = `AB^C^`, which evaluates `2^3^2` wrongly to `64` instead of `512`.",
      mcq: {
        id: "su-expr-q2",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What are the correct postfix expression and evaluated numeric result for `2 ^ 3 ^ 2`?",
        options: [
          "`2 3 ^ 2 ^` and `64`",
          "`2 3 ^ 2 ^` and `512`",
          "`2 3 2 ^ ^` and `64`",
          "`2 3 2 ^ ^` and `512`",
        ],
        correctOptionIndex: 3,
        answer: "`2 3 2 ^ ^` and `512`",
        explanation:
          "Because `^` is right-associative, the second `^` does not pop the first `^` from the operator stack. Stack pops at end give `2 3 2 ^ ^`. Evaluating left-to-right: `3 ^ 2 = 9`, then `2 ^ 9 = 512`.",
        optionExplanations: [
          "Treats `^` as left-associative `(2^3)^2`.",
          "Postfix matches left-associative grouping, contradicting value `512`.",
          "Postfix evaluates `3^2 = 9` then `2^9 = 512`, not `64`.",
          "Correct: right-associative `2 ^ (3 ^ 2)` gives `2 3 2 ^ ^ = 512`.",
        ],
      },
    },
    {
      id: "su-expr-3",
      title: "Infix → Postfix (Shunting-Yard Rules & Trace)",
      summary: [
        "- **Operand** → append to output. **`(`** → push to stack. **`)`** → pop to output until `(`, then discard `(`.",
        "- **Operator `op`**: pop while stack non-empty, top `≠ '('`, and (`prec(top) > prec(op)` OR (`prec(top) == prec(op)` and `op` is left-assoc)); then push `op`.",
        "- End of input: pop all remaining operators to output. Time & space: **`O(n)`**.",
      ].join("\n"),
      keyTrap: "Never append `(` or `)` to a postfix or prefix expression — parentheses are eliminated completely.",
      mcq: {
        id: "su-expr-q3",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Convert the infix expression `A + B * (C ^ D - E)` to postfix.",
        options: ["`ABCD^E-*+`", "`AB+CD^E-*`", "`ABCD^-E*+`", "`ABCDE^-*+`"],
        correctOptionIndex: 0,
        answer: "`ABCD^E-*+`",
        explanation:
          "Trace (out | stack):\n- `A` → `A` | `[]`\n- `+` → `A` | `[+]`\n- `B` → `AB` | `[+]`\n- `*` → `AB` | `[+, *]`\n- `(` → `AB` | `[+, *, (]`\n- `C` → `ABC` | `[+, *, (]`\n- `^` → `ABC` | `[+, *, (, ^]`\n- `D` → `ABCD` | `[+, *, (, ^]`\n- `-` pops `^` → `ABCD^` | `[+, *, (, -]`\n- `E` → `ABCD^E` | `[+, *, (, -]`\n- `)` pops `-`, drops `(` → `ABCD^E-` | `[+, *]`\n- End pops `*`, `+` → `ABCD^E-*+`.",
        optionExplanations: [
          "Correct: verifies `1 + 2 * (2^3 - 5) = 7` in both forms.",
          "Gives `+` higher precedence than `*`.",
          "Drops `^` before `D` instead of after `D`, corrupting `C ^ D`.",
          "Pushes `-` above `^` without popping `^` first.",
        ],
      },
    },
    {
      id: "su-expr-4",
      title: "Infix → Prefix Conversion Trick",
      summary: [
        "- Step 1: Reverse the infix expression. Step 2: Swap every `(` with `)`.",
        "- Step 3: Run infix → postfix with **flipped equality pop rule**: pop equal-precedence top **only** when the operator is right-associative (`^`), NOT when left-associative (`+ - * /`).",
        "- Step 4: Reverse the resulting string to get the prefix expression.",
      ].join("\n"),
      keyTrap: "Skipping the flipped equality rule when converting reversed infix corrupts left-associative chains like `A - B - C` into `A - (B - C)`.",
      mcq: {
        id: "su-expr-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the prefix equivalent of `(A + B) * (C - D)`?",
        options: ["`*AB+-CD`", "`*+AB-CD`", "`+AB*-CD`", "`*-CD+AB`"],
        correctOptionIndex: 1,
        answer: "`*+AB-CD`",
        explanation:
          "1. Reverse and swap parens: `(D - C) * (B + A)`.\n2. Convert to postfix: `DC-BA+*`.\n3. Reverse: `*+AB-CD`.\nCheck: root operator is `*`; left operand is `+AB`; right operand is `-CD`.",
        optionExplanations: [
          "Places operands before `+` (hybrid postfix/prefix form).",
          "Correct: `*` applies to `(+AB)` and `(-CD)`.",
          "Makes `+` the root operator instead of `*`.",
          "Swaps left and right operands of `*` (changes order in general trees).",
        ],
      },
    },
    {
      id: "su-expr-5",
      title: "Postfix Evaluation (Left-to-Right Scan)",
      summary: [
        "- Scan tokens **left → right**. Push every operand onto the stack.",
        "- On operator `op`: pop **`b` (right operand) FIRST**, then pop **`a` (left operand)**, and push `a op b`.",
        "- Valid expression ends with **exactly 1 value** on the stack. Time & space: **`O(n)`**.",
      ].join("\n"),
      keyTrap: "For `-`, `/`, `%`, and `^`, popping `a` first and computing `a op b` silently reverses operand order (`b - a`).",
      mcq: {
        id: "su-expr-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Evaluate the postfix expression `8 2 3 * - 4 2 / +` (integer division).",
        options: ["0", "2", "16", "4"],
        correctOptionIndex: 3,
        answer: "4",
        explanation:
          "Scan L → R:\n- Push `8, 2, 3`\n- `*`: `2 * 3 = 6` → `[8, 6]`\n- `-`: `b=6, a=8` → `8 - 6 = 2` → `[2]`\n- Push `4, 2`\n- `/`: `b=2, a=4` → `4 / 2 = 2` → `[2, 2]`\n- `+`: `2 + 2 = 4` → `[4]`.",
        optionExplanations: [
          "Result of reversing subtraction order (`6 - 8 = -2`, then `-2 + 2 = 0`).",
          "Reverses both `-` and `/` (`-2 + 0`) or mis-evaluates `4 / 2`.",
          "Adds instead of subtracting (`8 + 6 + 2 = 16`).",
          "Correct: `(8 - (2 * 3)) + (4 / 2) = 2 + 2 = 4`.",
        ],
      },
    },
    {
      id: "su-expr-6",
      title: "Prefix Evaluation (Right-to-Left Scan)",
      summary: [
        "- Scan tokens **right → left**. Push every operand onto the stack.",
        "- On operator `op`: pop **`a` (left operand) FIRST**, then pop **`b` (right operand)**, and push `a op b`.",
        "- Opposite pop-order convention from postfix evaluation!",
      ].join("\n"),
      keyTrap: "Because scanning runs right-to-left, the FIRST popped item is the LEFT operand `a`, not `b`.",
      mcq: {
        id: "su-expr-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Evaluate the prefix expression `- + 7 * 4 2 / 6 3` (integer division).",
        options: ["13", "-13", "17", "20"],
        correctOptionIndex: 0,
        answer: "13",
        explanation:
          "Scan R → L:\n- Push `3, 6`; `/` pops `a=6, b=3` → `2` → `[2]`\n- Push `2, 4`; `*` pops `a=4, b=2` → `8` → `[2, 8]`\n- Push `7`; `+` pops `a=7, b=8` → `15` → `[2, 15]`\n- `-` pops `a=15, b=2` → `15 - 2 = 13`.\nInfix check: `(7 + 4*2) - (6/3) = 15 - 2 = 13`.",
        optionExplanations: [
          "Correct: `(7 + 8) - 2 = 13`.",
          "Swaps subtraction operands to `2 - 15 = -13`.",
          "Adds `2` instead of subtracting `2`.",
          "Evaluates `(7 + 4) * 2 - 2 = 20`.",
        ],
      },
    },
    {
      id: "su-expr-7",
      title: "Balanced Parentheses / Delimiter Check",
      summary: [
        "- Push opening delimiters `(`, `[`, `{` onto the stack.",
        "- On closing delimiter: reject if stack is empty OR `top` is not its matching opening pair; otherwise pop.",
        "- Input is balanced **iff** every closing matched AND the stack is **empty at end**. Time & space: **`O(n)`**.",
      ].join("\n"),
      keyTrap: "Counting opens minus closes works only for one bracket type `()` — multiple types require stack order checking for inputs like `([)]`.",
      mcq: {
        id: "su-expr-q7",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which string has equal opening and closing counts of every bracket type, yet fails the stack-based balanced-delimiter check?",
        options: ["`{[()]}`", "`()[]{}`", "`([)]`", "`{()[]}`"],
        correctOptionIndex: 2,
        answer: "`([)]`",
        explanation:
          "Push `(` then `[`. Next character is `)`, which expects `(` on top of the stack, but finds `[` instead — mismatch! Independent counters miss this nesting violation.",
        optionExplanations: [
          "Properly nested and balanced.",
          "Sequential balanced pairs; stack empties after each pair.",
          "Correct: interleaved nesting violates LIFO close order.",
          "Properly nested and balanced.",
        ],
      },
    },
    {
      id: "su-expr-8",
      title: "Monotonic Stack & Next Greater Element (NGE)",
      summary: [
        "- Maintain a **monotonically decreasing** stack of unresolved indices (or values).",
        "- For each element `arr[i]`: while stack non-empty and `arr[i] > arr[top]`, record `NGE[top] = arr[i]` and pop; then push `i`.",
        "- Remaining indices get `-1`. Each element is pushed once and popped at most once → **`O(n)`** time, **`O(n)`** space.",
      ].join("\n"),
      keyTrap: "Despite the nested `while` inside the `for` loop, total pops across the whole array cannot exceed `n`, so complexity is `O(n)`, not `O(n²)`.",
      mcq: {
        id: "su-expr-q8",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the Next Greater Element (to the right, `-1` if none) array for `[4, 5, 2, 10, 8]`?",
        options: [
          "`[5, 8, 10, -1, -1]`",
          "`[5, 10, 10, -1, -1]`",
          "`[5, 10, 8, -1, -1]`",
          "`[10, 10, 10, -1, -1]`",
        ],
        correctOptionIndex: 1,
        answer: "`[5, 10, 10, -1, -1]`",
        explanation:
          "- `4` → `5` (first greater to right)\n- `5` → `10` (`2` is smaller, skipped)\n- `2` → `10`\n- `10` → `-1` (none)\n- `8` → `-1` (end of array).",
        optionExplanations: [
          "`10` appears before `8`, so `NGE(5)` is `10`, not `8`.",
          "Correct: monotonic decreasing stack resolves `4→5`, `2→10`, `5→10`.",
          "First element greater than `2` is `10` at index `3`, not `8` at index `4`.",
          "`5` appears immediately after `4`, so `NGE(4)` is `5`, not `10`.",
        ],
      },
    },
    {
      id: "su-expr-9",
      title: "Stock Span & Largest Rectangle in Histogram",
      summary: [
        "- **Stock Span**: monotonic decreasing stack of indices; pop while `price[top] <= price[i]`; span = `empty ? i + 1 : i - top`.",
        "- **Largest Rectangle in Histogram**: monotonic increasing stack of bar indices; on shorter bar `i`, pop `top` and compute `width = empty ? i : i - stack.peek() - 1`, `area = h[top] * width`.",
        "- Both run in **`O(n)`** time and **`O(n)`** space (versus `O(n²)` brute force).",
      ].join("\n"),
      keyTrap: "After popping `top`, the left boundary is the **new** stack top (not `top` itself), giving width `i - newTop - 1`.",
      mcq: {
        id: "su-expr-q9",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given unit-width histogram bar heights `[2, 1, 5, 6, 2, 3]`, what is the area of the largest rectangle that can be formed?",
        options: ["10", "8", "12", "6"],
        correctOptionIndex: 0,
        answer: "10",
        explanation:
          "Check maximal rectangle for each height:\n- `2` (idx 0): `2 × 1 = 2`\n- `1` (idx 1): `1 × 6 = 6`\n- `5` (idx 2): spans idx `2..3` → `5 × 2 = 10`\n- `6` (idx 3): `6 × 1 = 6`\n- `2` (idx 4): spans idx `2..5` → `2 × 4 = 8`\n- `3` (idx 5): `3 × 1 = 3`\nMaximum area = **10**.",
        optionExplanations: [
          "Correct: bars `5` and `6` form height `5` × width `2` = `10`.",
          "Height `2` across indices `2..5` gives `8`, smaller than `10`.",
          "No two adjacent bars both have height `≥ 6`.",
          "Suboptimal rectangle using height `1` across all 6 bars.",
        ],
      },
    },
    {
      id: "su-expr-10",
      title: "Catalan Number: Valid Parentheses & Stack Permutations",
      summary: [
        "- The `n`-th **Catalan number** is `C_n = C(2n, n) / (n + 1)` (`C_0=1, C_1=1, C_2=2, C_3=5, C_4=14, C_5=42`).",
        "- Counts: (1) valid balanced parentheses strings with `n` pairs, (2) valid output permutations of `1..n` pushed in order through a single stack.",
        "- Forbidden output pattern: **`3-1-2`** (a larger value popped first, then smallest, before middle value can leave the stack).",
      ].join("\n"),
      keyTrap: "Total permutations of `n` elements is `n!`, but a single stack can produce only `C_n` of them (`14`, not `24`, for `n = 4`).",
      mcq: {
        id: "su-expr-q10",
        type: "Multi-Concept",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Input values `1, 2, 3, 4` are pushed in order onto a single stack (pops may interleave freely). How many distinct output permutations are possible, and which permutation is **impossible**?",
        options: [
          "`12`; `4, 3, 2, 1`",
          "`24`; `3, 1, 2, 4`",
          "`14`; `2, 4, 3, 1`",
          "`14`; `3, 1, 2, 4`",
        ],
        correctOptionIndex: 3,
        answer: "`14`; `3, 1, 2, 4`",
        explanation:
          "Count = `C_4 = C(8, 4) / 5 = 70 / 5 = 14`. To output `3` first, push `1, 2, 3` and pop `3`, leaving `[1, 2]` with `2` on top — so `1` cannot exit before `2`. Hence `3, 1, 2, 4` is impossible. (`2, 4, 3, 1`: push `1,2`, pop `2`, push `3,4`, pop `4,3,1`.)",
        optionExplanations: [
          "Wrong count (`12 ≠ C_4`) and `4, 3, 2, 1` is valid (push all 4, pop all 4).",
          "`24 = 4!` ignores the LIFO stack restriction.",
          "Right count, but `2, 4, 3, 1` is actually achievable.",
          "Correct: `C_4 = 14`, and `3, 1, 2, 4` violates LIFO (`3-1-2` pattern).",
        ],
      },
    },
  ],

  "dsa-queue-intro": [
    {
      id: "su-queue-1",
      title: "FIFO Principle & Core ADT Operations",
      summary: [
        "- A **Queue** follows **FIFO** (First-In, First-Out): insertions occur at `rear` (`enqueue`), deletions at `front` (`dequeue`).",
        "- `peek()`/`getFront()` reads the `front` item without removing it.",
        "- All basic operations run in **`O(1)`** with proper array or linked-list pointers.",
      ].join("\n"),
      keyTrap: "Always enqueue at `rear` and dequeue from `front` — reversing only one end turns a queue into a stack.",
      mcq: {
        id: "su-queue-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On an empty queue, execute `enqueue(10)`, `enqueue(20)`, `dequeue()`, `enqueue(30)`, `enqueue(40)`, `dequeue()`, `peek()`. What values are returned?",
        options: ["10, 20, 30", "20, 40, 30", "10, 30, 40", "10, 20, 40"],
        correctOptionIndex: 0,
        answer: "10, 20, 30",
        explanation:
          "Trace front → rear:\n- `enqueue(10)`, `enqueue(20)` → `[10, 20]`\n- `dequeue()` returns `10` → `[20]`\n- `enqueue(30)`, `enqueue(40)` → `[20, 30, 40]`\n- `dequeue()` returns `20` → `[30, 40]`\n- `peek()` returns `30`.",
        optionExplanations: [
          "Correct: oldest items leave first in exact arrival order `10, 20`, leaving `30` at `front`.",
          "That is LIFO (stack) behavior.",
          "Skips `20` on the second `dequeue()`.",
          "`peek()` reads `front` (`30`), not `rear` (`40`).",
        ],
      },
    },
    {
      id: "su-queue-2",
      title: "Simple Linear Array False-Overflow Problem",
      summary: [
        "- In a non-circular array queue of capacity `N`, `front` and `rear` only move forward.",
        "- Once `rear == N - 1`, new insertions report overflow **even when freed slots exist at `0..front-1`** (**false overflow**).",
        "- Shifting elements left on every `dequeue` reclaims space but degrades `dequeue` to **`O(n)`**.",
      ].join("\n"),
      keyTrap: "A linear array queue can reject `enqueue()` even when it contains only 1 element (if `front = rear = N - 1`).",
      mcq: {
        id: "su-queue-q2",
        type: "Scenario",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A linear (non-circular) array queue has size `N = 5` (`front = rear = -1`). Perform 5 enqueues (`front = 0, rear = 4`) followed by 3 dequeues (`front = 3, rear = 4`). How many elements remain, and what happens on the next `enqueue()` without shifting?",
        options: [
          "2 elements remain; succeeds at index `0`",
          "3 elements remain; fails with overflow",
          "2 elements remain; fails with false overflow because `rear == 4`",
          "2 elements remain; succeeds by resizing automatically",
        ],
        correctOptionIndex: 2,
        answer: "2 elements remain; fails with false overflow because `rear == 4`",
        explanation:
          "Indices `3` and `4` hold 2 elements, while indices `0, 1, 2` are empty. Because a linear queue does not wrap modulo `N`, `rear == N - 1` (`4`) triggers overflow despite 3 free slots.",
        optionExplanations: [
          "Wrapping to index `0` only occurs in a circular queue.",
          "5 enqueues minus 3 dequeues leaves 2 elements, not 3.",
          "Correct: `rear` hit the array boundary even though 3 leading slots are unused.",
          "A fixed linear array queue does not auto-resize.",
        ],
      },
    },
    {
      id: "su-queue-3",
      title: "Circular Queue `(rear + 1) % N` Modulo Math",
      summary: [
        "- Wrap pointers around the array of size `N`: `rear = (rear + 1) % N` on enqueue, `front = (front + 1) % N` on dequeue.",
        "- Current element count (when non-empty): **`(rear - front + N) % N + 1`**.",
        "- Eliminates false overflow while keeping both `enqueue` and `dequeue` at **`O(1)`**.",
      ].join("\n"),
      keyTrap: "Always add `+ N` before taking `% N` when computing `(rear - front + N) % N` to avoid negative remainders when `rear < front`.",
      mcq: {
        id: "su-queue-q3",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A circular queue of capacity `N = 6` currently has `front = 4` and `rear = 1` (occupying `4, 5, 0, 1`). After 1 `dequeue()` and 1 `enqueue()`, what are `front`, `rear`, and the element count?",
        options: [
          "`front = 5, rear = 2`, count = 3",
          "`front = 5, rear = 2`, count = 4",
          "`front = 0, rear = 2`, count = 3",
          "`front = 5, rear = 0`, count = 4",
        ],
        correctOptionIndex: 1,
        answer: "`front = 5, rear = 2`, count = 4",
        explanation:
          "- `dequeue()`: `front = (4 + 1) % 6 = 5`\n- `enqueue()`: `rear = (1 + 1) % 6 = 2`\n- Count = `(2 - 5 + 6) % 6 + 1 = 3 + 1 = 4` (occupied indices: `5, 0, 1, 2`).",
        optionExplanations: [
          "1 dequeue and 1 enqueue keeps the element count unchanged at `4`.",
          "Correct: modulo arithmetic advances `front` to `5` and `rear` to `2` with `4` items.",
          "`4 + 1` mod `6` is `5`, not `0`.",
          "`1 + 1` mod `6` is `2`, not `0`.",
        ],
      },
    },
    {
      id: "su-queue-4",
      title: "Circular Queue: Full vs Empty Disambiguation",
      summary: [
        "- If all `N` slots are used with only `front` and `rear`, empty and full states collide.",
        "- Standard fixes: (1) sacrifice **1 sentinel slot**: empty when `front == rear`, full when **`(rear + 1) % N == front`** (usable capacity = **`N - 1`**).",
        "- (2) Maintain a `count` variable (usable capacity = `N`). (3) Use `front = rear = -1` for empty.",
      ].join("\n"),
      keyTrap: "Under the classic wasted-slot circular queue condition `(rear + 1) % N == front`, an array of size `N` stores at most `N - 1` elements.",
      mcq: {
        id: "su-queue-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A circular queue uses an array of size `N = 8` with no `count` variable, distinguishing full via `(rear + 1) % N == front` and empty via `front == rear`. What is the maximum number of elements it can hold?",
        options: ["9", "8", "6", "7"],
        correctOptionIndex: 3,
        answer: "7",
        explanation:
          "One slot must remain permanently empty so `front == rear` (empty) never collides with `(rear + 1) % 8 == front` (full). Maximum stored items = `N - 1 = 8 - 1 = 7`.",
        optionExplanations: [
          "Exceeds the array capacity of `8`.",
          "Storing 8 items makes `front == rear` ambiguous between full and empty.",
          "Only one slot is sacrificed, not two.",
          "Correct: usable capacity is `N - 1 = 7`.",
        ],
      },
    },
    {
      id: "su-queue-5",
      title: "Linked List Queue `front`/`rear` Edge Cases",
      summary: [
        "- Maintain both `front` (head) and `rear` (tail) pointers so both `enqueue` (at `rear`) and `dequeue` (at `front`) are **`O(1)`**.",
        "- Edge case 1 (enqueue into empty): set **both** `front = rear = newNode`.",
        "- Edge case 2 (dequeue last node): after `front = front.next` becomes `NULL`, **also set `rear = NULL`**.",
      ].join("\n"),
      keyTrap: "Forgetting `if (front == NULL) rear = NULL;` on dequeue leaves `rear` dangling at the freed last node.",
      mcq: {
        id: "su-queue-q5",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A linked-list queue has 1 element. During `dequeue()`, code executes `front = front.next; free(temp);` without updating `rear`. What bug occurs?",
        options: [
          "Memory leak because `temp` is still pointed to by `front`",
          "`rear` becomes a dangling pointer to the freed node, corrupting the next `enqueue()`",
          "`front` remains non-null and causes an infinite loop",
          "Subsequent `isEmpty()` check using `front == NULL` fails",
        ],
        correctOptionIndex: 1,
        answer: "`rear` becomes a dangling pointer to the freed node, corrupting the next `enqueue()`",
        explanation:
          "`front` becomes `NULL`, so `isEmpty()` returns true, yet `rear` still holds the freed node's address. On the next `enqueue()`, checking `rear == NULL` misses the empty state and dereferences freed memory (`rear.next = newNode`).",
        optionExplanations: [
          "`front` became `NULL` and `temp` was freed.",
          "Correct: `rear` must be reset to `NULL` whenever the queue becomes empty.",
          "`front` is updated to `front.next`, which is `NULL`.",
          "Checking `front == NULL` still returns true; the bug strikes when `rear` is used.",
        ],
      },
    },
    {
      id: "su-queue-6",
      title: "Input-Restricted vs Output-Restricted Deque",
      summary: [
        "- A **Deque** (double-ended queue) supports insert and delete at **both** `front` and `rear` in `O(1)` (circular array or doubly linked list).",
        "- **Input-restricted deque**: insert at **one end only**, delete from **both ends**.",
        "- **Output-restricted deque**: delete from **one end only**, insert at **both ends**.",
      ].join("\n"),
      keyTrap: "Don't swap the labels: 'input-restricted' restricts **insertions** to one end; 'output-restricted' restricts **deletions** to one end.",
      mcq: {
        id: "su-queue-q6",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which linear data structure permits insertions at **both** ends (`front` and `rear`) while restricting deletions to **one** end only?",
        options: [
          "Circular queue",
          "Input-restricted deque",
          "Priority queue",
          "Output-restricted deque",
        ],
        correctOptionIndex: 3,
        answer: "Output-restricted deque",
        explanation:
          "Output-restricted means output (deletion) is allowed at only one end, whereas input (insertion) is allowed at both ends. It can trivially simulate both a stack and a standard queue.",
        optionExplanations: [
          "A circular queue inserts only at `rear` and deletes only at `front`.",
          "Input-restricted restricts insertions (not deletions) to one end.",
          "A priority queue orders deletions by priority key, not by end restrictions.",
          "Correct: output (removal) is restricted to one end; input happens at both ends.",
        ],
      },
    },
    {
      id: "su-queue-7",
      title: "Priority Queue vs FIFO Queue",
      summary: [
        "- A **Priority Queue** removes the element with highest priority (min or max key), **not** necessarily the earliest arrival.",
        "- Unsorted array: `insert O(1)`, `extract O(n)`. Sorted array: `insert O(n)`, `extract O(1)`.",
        "- **Binary Heap**: `insert` **`O(log n)`**, `extract-min/max` **`O(log n)`**, `peek` **`O(1)`**.",
      ].join("\n"),
      keyTrap: "A Priority Queue is an ADT, while a Binary Heap is its most common balanced implementation (not the only one).",
      mcq: {
        id: "su-queue-q7",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which priority queue backing structure guarantees `O(log n)` worst-case time for both `insert` and `extract-min`, plus `O(1)` for `peek-min`?",
        options: [
          "Unsorted linked list",
          "Sorted dynamic array",
          "Binary Min-Heap",
          "Circular FIFO array",
        ],
        correctOptionIndex: 2,
        answer: "Binary Min-Heap",
        explanation:
          "A Binary Min-Heap keeps the minimum at index `0` (`O(1)` peek) and maintains height `⌊log₂ n⌋`, so both sift-up (`insert`) and sift-down (`extract-min`) finish in `O(log n)` worst-case.",
        optionExplanations: [
          "Unsorted list inserts in `O(1)` but takes `O(n)` to find and extract the minimum.",
          "Sorted array peeks/extracts min in `O(1)` (at end) but shifts `O(n)` on insert.",
          "Correct: binary heap balances both mutations at `O(log n)` with `O(1)` peek.",
          "A circular array provides FIFO order, not priority ordering.",
        ],
      },
    },
    {
      id: "su-queue-8",
      title: "Implementing a Stack Using Two Queues",
      summary: [
        "- **Push-costly design**: enqueue `x` to `q2`, move every element from `q1` to `q2`, then swap names `q1 ↔ q2` → `push` **`O(n)`**, `pop`/`top` **`O(1)`**.",
        "- **Pop-costly design**: enqueue `x` to `q1` (`O(1)`); on `pop`, move `n - 1` elements to `q2`, dequeue the last, swap → `push` **`O(1)`**, `pop` **`O(n)`**.",
        "- Both require **`O(n)`** space total.",
      ].join("\n"),
      keyTrap: "Unlike the lazy two-stack queue (`O(1)` amortized), a two-queue stack CANNOT achieve `O(1)` amortized for both `push` and `pop`.",
      mcq: {
        id: "su-queue-q8",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the push-costly two-queue stack (where each `push(x)` places `x` into `q2`, transfers all items from `q1` into `q2`, and swaps `q1` and `q2`), what are the time complexities of `push`, `pop`, and `top`?",
        options: [
          "`push: O(n)`, `pop: O(1)`, `top: O(1)`",
          "`push: O(1)`, `pop: O(n)`, `top: O(1)`",
          "`push: O(n)`, `pop: O(n)`, `top: O(1)`",
          "`push: O(1)`, `pop: O(1)`, `top: O(n)`",
        ],
        correctOptionIndex: 0,
        answer: "`push: O(n)`, `pop: O(1)`, `top: O(1)`",
        explanation:
          "After every `push`, `q1` holds elements with the newest element at its `front`. Thus `top()` peeks `q1.front` in `O(1)` and `pop()` dequeues `q1.front` in `O(1)`, while `push()` pays `O(n)` to drain `q1` behind `x`.",
        optionExplanations: [
          "Correct: draining `q1` behind `x` keeps the top ready at `q1.front`.",
          "Describes the pop-costly variant (where `top` also needs `O(n)` unless cached).",
          "After reordering on `push`, `pop` is a single `q1.dequeue()`.",
          "`q1.front` is already the stack top, so `top()` is `O(1)`.",
        ],
      },
    },
    {
      id: "su-queue-9",
      title: "BFS, CPU Scheduling & Buffer Applications",
      summary: [
        "- **Graph/Tree**: BFS and level-order traversal; sliding-window max/min uses a **monotonic deque** (`O(n)`).",
        "- **OS Scheduling**: FCFS and Round-Robin (RR) ready queues; I/O & print spooling.",
        "- **Systems**: network packet buffers, keyboard event queues, producer–consumer ring buffers.",
      ].join("\n"),
      keyTrap: "Round-Robin keeps ready processes in a FIFO queue; preempted processes return to the **rear**, never the front.",
      mcq: {
        id: "su-queue-q9",
        type: "Scenario",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In Round-Robin (RR) CPU scheduling with a fixed time quantum, where is a running process placed if its quantum expires before completion?",
        options: [
          "At the `front` of the ready queue so it resumes next",
          "Onto a LIFO stack of interrupted processes",
          "At the `rear` of the ready queue for FIFO rotation",
          "Into a min-heap keyed by total elapsed runtime",
        ],
        correctOptionIndex: 2,
        answer: "At the `rear` of the ready queue for FIFO rotation",
        explanation:
          "Round-Robin ensures fairness by rotating waiting processes cyclically: the scheduler dispatches from `front` and re-enqueues any unfinished process at `rear` after its quantum expires.",
        optionExplanations: [
          "Placing it at `front` would immediately re-dispatch it and starve other processes.",
          "A stack causes starvation of earlier-arriving tasks.",
          "Correct: re-enqueueing at `rear` implements fair circular FIFO rotation.",
          "Round-Robin uses FIFO time slicing rather than priority ordering by elapsed runtime.",
        ],
      },
    },
    {
      id: "su-queue-10",
      title: "Queue Implementations Complexity Comparison",
      summary: [
        "- Linear array (no shift): `enqueue O(1)`, `dequeue O(1)`, suffers false overflow.",
        "- Linear array (shift on dequeue): `enqueue O(1)`, **`dequeue O(n)`**.",
        "- Circular array / singly linked list (with `rear`): `enqueue/dequeue/peek` all **`O(1)`**.",
        "- Binary-heap priority queue: `enqueue/dequeue` **`O(log n)`**, `peek O(1)`.",
      ].join("\n"),
      keyTrap: "Check whether the prompt specifies a shifting linear array vs a circular array before answering `dequeue` complexity.",
      mcq: {
        id: "su-queue-q10",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What are the worst-case `dequeue` time complexities of: (1) a linear-array queue that shifts elements left on dequeue, (2) a circular-array queue, and (3) a binary-heap priority queue?",
        options: [
          "`O(1), O(1), O(log n)`",
          "`O(n), O(1), O(log n)`",
          "`O(n), O(log n), O(1)`",
          "`O(1), O(n), O(log n)`",
        ],
        correctOptionIndex: 1,
        answer: "`O(n), O(1), O(log n)`",
        explanation:
          "- Shifting linear array shifts up to `n - 1` items left → **`O(n)`**.\n- Circular array only executes `front = (front + 1) % N` → **`O(1)`**.\n- Binary-heap priority queue swaps root with last element and sifts down height `⌊log₂ n⌋` → **`O(log n)`**.",
        optionExplanations: [
          "Misses the `O(n)` element-shifting cost in (1).",
          "Correct: matches shifting linear array, circular array, and binary heap.",
          "Swaps complexities of circular queue and binary heap.",
          "Swaps (1) and (2).",
        ],
      },
    },
  ],

  "dsa-tree-binary": [
    {
      id: "su-btree-1",
      title: "Terminology: Root, Leaf, Degree, Depth & Height (Edge-Based)",
      summary: [
        "- **Convention (edge-based)**: `root` has **`depth = 0`** and **`level = 0`**; a **leaf** has **`height = 0`**; an empty tree has **`height = -1`**.",
        "- `depth(u)` = edges from root to `u`; `height(u)` = edges on longest downward path from `u` to a leaf.",
        "- **Degree** of a node = count of its **children** (`0, 1, or 2` in a binary tree); tree degree = max node degree.",
      ].join("\n"),
      keyTrap: "Always verify whether an exam defines height by **edges** (single node = `0`) or **nodes** (single node = `1`) — answers differ by exactly `1`.",
      mcq: {
        id: "su-btree-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using the **edge-based** convention (root depth `0`, leaf height `0`), root `A` has children `B` and `C`; `B` has child `D`; `D` has child `E`. What are `(height(tree), depth(D), height(B))`?",
        options: ["`(4, 3, 3)`", "`(3, 2, 1)`", "`(3, 1, 2)`", "`(3, 2, 2)`"],
        correctOptionIndex: 3,
        answer: "`(3, 2, 2)`",
        explanation:
          "- Longest path from root: `A → B → D → E` has `3` edges → `height(tree) = 3`.\n- Path from root to `D`: `A → B → D` has `2` edges → `depth(D) = 2`.\n- Longest path from `B` to leaf `E`: `B → D → E` has `2` edges → `height(B) = 2`.",
        optionExplanations: [
          "Uses node-based counting (off by `+1` on every value).",
          "`height(B)` counts edges to `E` (`2`), not just to `D` (`1`).",
          "`depth(D)` counts edges from root `A` to `D` (`2`), not `1`.",
          "Correct: edge counts are `3` (`A..E`), `2` (`A..D`), and `2` (`B..E`).",
        ],
      },
    },
    {
      id: "su-btree-2",
      title: "Max Nodes at Level `L` & Height `H`",
      summary: [
        "- Under edge-based indexing (`root` = level `0`): max nodes at level `L` is **`2^L`**.",
        "- Max total nodes in a binary tree of height `H`: `1 + 2 + 4 + ... + 2^H =` **`2^(H+1) - 1`**.",
        "- Min total nodes in a binary tree of height `H`: **`H + 1`** (skewed chain).",
      ].join("\n"),
      keyTrap: "Do not confuse level-0 max nodes `2^L` with 1-based level numbering `2^(L-1)`.",
      mcq: {
        id: "su-btree-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Under edge-based height (root at level `0`), what are the maximum nodes at level `4` and maximum total nodes in a binary tree of height `4`?",
        options: ["16 and 31", "16 and 32", "8 and 15", "32 and 63"],
        correctOptionIndex: 0,
        answer: "16 and 31",
        explanation:
          "- Max nodes at level `4` = `2^4 = 16`.\n- Max total nodes for height `4` = `2^(4+1) - 1 = 32 - 1 = 31` (`1 + 2 + 4 + 8 + 16 = 31`).",
        optionExplanations: [
          "Correct: `2^4 = 16` nodes on level `4`, and `2^5 - 1 = 31` nodes overall.",
          "Forgets the `- 1` in `2^(H+1) - 1`.",
          "Uses 1-based level `4` (`2^3 = 8`) and height `3` (`15`).",
          "Computes values for level `5` / height `5`.",
        ],
      },
    },
    {
      id: "su-btree-3",
      title: "Full (Strict) Binary Tree Theorem (`L = I + 1`)",
      summary: [
        "- A **Full / Strict / Proper Binary Tree** restricts every node to **0 or 2 children** (zero nodes of degree `1`).",
        "- Exact leaf–internal identity: **`L = I + 1`** (leaves = internal nodes + 1).",
        "- Total nodes **`N = L + I = 2I + 1 = 2L - 1`** (always an **odd** integer).",
      ].join("\n"),
      keyTrap: "A strict binary tree is NOT required to have all leaves at the same depth — only 0 or 2 children per node.",
      mcq: {
        id: "su-btree-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A strict (full) binary tree has `19` leaf nodes. How many internal nodes (`I`) and total nodes (`N`) does it have?",
        options: [
          "`I = 19, N = 38`",
          "`I = 20, N = 39`",
          "`I = 18, N = 37`",
          "`I = 18, N = 36`",
        ],
        correctOptionIndex: 2,
        answer: "`I = 18, N = 37`",
        explanation:
          "By the strict binary tree theorem `L = I + 1`:\n- `I = L - 1 = 19 - 1 = 18`\n- `N = L + I = 19 + 18 = 37` (check: `2L - 1 = 38 - 1 = 37`).",
        optionExplanations: [
          "Total nodes in a strict binary tree is always odd (`2L - 1`).",
          "Reverses the theorem (`I = L + 1` instead of `I = L - 1`).",
          "Correct: `I = 19 - 1 = 18` and `N = 18 + 19 = 37`.",
          "Arithmetic slip: `18 + 19 = 37`, not `36`.",
        ],
      },
    },
    {
      id: "su-btree-4",
      title: "Complete Binary Tree & Array Indexing",
      summary: [
        "- A **Complete Binary Tree (CBT)** has every level completely filled except possibly the last, which fills strictly **left-to-right**.",
        "- **0-based array**: `left(i) = 2i + 1`, `right(i) = 2i + 2`, `parent(i) = ⌊(i - 1) / 2⌋`.",
        "- **1-based array**: `left(i) = 2i`, `right(i) = 2i + 1`, `parent(i) = ⌊i / 2⌋`.",
      ].join("\n"),
      keyTrap: "Always check whether the array starts at index `0` or `1` before applying `2i` vs `2i + 1`.",
      mcq: {
        id: "su-btree-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A complete binary tree of `15` nodes is stored in a **0-based** array (indices `0..14`). What are `(parent, left child, right child)` indices for node `i = 5`?",
        options: ["`(2, 10, 11)`", "`(2, 11, 12)`", "`(3, 11, 12)`", "`(2, 12, 13)`"],
        correctOptionIndex: 1,
        answer: "`(2, 11, 12)`",
        explanation:
          "For 0-based indexing at `i = 5`:\n- `parent(5) = ⌊(5 - 1) / 2⌋ = 2`\n- `left(5) = 2(5) + 1 = 11`\n- `right(5) = 2(5) + 2 = 12` (both ≤ 14, so both children exist).",
        optionExplanations: [
          "Uses 1-based child formulas `2i` and `2i + 1`.",
          "Correct: matches 0-based heap/CBT formulas.",
          "Computes `⌊5 / 2⌋` or rounds up instead of `⌊(5 - 1) / 2⌋ = 2`.",
          "Off by `+1` on both child indices.",
        ],
      },
    },
    {
      id: "su-btree-5",
      title: "Perfect Binary Tree (`2^(h+1) - 1`)",
      summary: [
        "- Every internal node has **2 children** AND **all leaves sit at the same level `h`** (edge-based).",
        "- Nodes: **`N = 2^(h+1) - 1`**; leaves **`L = 2^h`**; internal nodes **`I = 2^h - 1`**.",
        "- Height from node count: **`h = log₂(N + 1) - 1`**.",
      ].join("\n"),
      keyTrap: "Notice that in any perfect binary tree, **just over half** the nodes (`2^h` out of `2^(h+1) - 1`) are leaves (`L = I + 1`).",
      mcq: {
        id: "su-btree-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A perfect binary tree has `63` nodes. Under edge-based height (root at `0`), what are its height `h` and number of leaf nodes `L`?",
        options: [
          "`h = 5`, `L = 32`",
          "`h = 6`, `L = 32`",
          "`h = 5`, `L = 31`",
          "`h = 6`, `L = 64`",
        ],
        correctOptionIndex: 0,
        answer: "`h = 5`, `L = 32`",
        explanation:
          "`2^(h+1) - 1 = 63` → `2^(h+1) = 64 = 2^6` → `h = 5`. Leaves = `2^h = 2^5 = 32` (and internal nodes = `2^5 - 1 = 31`; check `32 + 31 = 63`).",
        optionExplanations: [
          "Correct: `h = log₂(64) - 1 = 5` and `L = 2^5 = 32`.",
          "Reports node-based height (`6`) instead of edge-based height (`5`).",
          "`31` is the count of internal nodes (`2^5 - 1`), not leaves.",
          "`64` exceeds total nodes `63`.",
        ],
      },
    },
    {
      id: "su-btree-6",
      title: "Degenerate / Skewed Binary Tree Trap",
      summary: [
        "- Every internal node has exactly **1 child** (left-skewed or right-skewed), behaving like a linked list.",
        "- Edge-based height **`h = N - 1`** (maximum possible); search/insert degrade to **`O(n)`** in an unbalanced BST.",
        "- Array storage (`2i+1, 2i+2`) of a skewed tree wastes exponential space: **`2^N - 1`** slots (`O(2^N)`).",
      ].join("\n"),
      keyTrap: "Do not assume array representation uses `O(N)` space — on a skewed tree it needs up to `2^N - 1` slots.",
      mcq: {
        id: "su-btree-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A right-skewed binary tree has `6` nodes (root has right child, and so on). What is its edge-based height, and at what **0-based array index** does the deepest node sit under `left=2i+1, right=2i+2`?",
        options: [
          "Height `5`, index `5`",
          "Height `6`, index `63`",
          "Height `5`, index `31`",
          "Height `5`, index `62`",
        ],
        correctOptionIndex: 3,
        answer: "Height `5`, index `62`",
        explanation:
          "Edge-based height = `6 - 1 = 5`. Following `right(i) = 2i + 2` from root index `0`:\n`0 → 2 → 6 → 14 → 30 → 62` (`2^6 - 2 = 62`, requiring `63` array slots).",
        optionExplanations: [
          "Index `5` assumes compact linked storage, not `2i+2` CBT indexing.",
          "Reports node count `6` as height and total array size `63` as the 0-based index.",
          "Misses the final right-child doubling step (`2*14+2 = 30`, `2*30+2 = 62`).",
          "Correct: `h = 5`, deepest right-child index = `2^6 - 2 = 62`.",
        ],
      },
    },
    {
      id: "su-btree-7",
      title: "Total Edges (`E = N - 1`) & Null Pointers",
      summary: [
        "- Every non-empty tree (binary or general `k`-ary) with `N` nodes has exactly **`E = N - 1`** edges.",
        "- A linked binary tree has `2N` child pointer slots; `N - 1` point to children (edges).",
        "- Therefore, the exact number of **`NULL` child pointers** is `2N - (N - 1) =` **`N + 1`**.",
      ].join("\n"),
      keyTrap: "Total `NULL` pointers (`N + 1`) depends only on node count `N`, not on the shape or height of the binary tree.",
      mcq: {
        id: "su-btree-q7",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A linked binary tree has `12` nodes, each storing `left` and `right` child pointers. How many edges and how many `NULL` pointers does it contain?",
        options: [
          "11 edges, 12 `NULL` pointers",
          "11 edges, 13 `NULL` pointers",
          "12 edges, 12 `NULL` pointers",
          "11 edges, 24 `NULL` pointers",
        ],
        correctOptionIndex: 1,
        answer: "11 edges, 13 `NULL` pointers",
        explanation:
          "- Edges `E = N - 1 = 12 - 1 = 11`.\n- Total pointers = `2N = 24`; used pointers = `11` → `NULL` pointers = `24 - 11 = 13` (always `N + 1`).",
        optionExplanations: [
          "`NULL` count is `N + 1`, not `N`.",
          "Correct: `E = N - 1 = 11` and `NULL` pointers = `N + 1 = 13`.",
          "A tree on `12` nodes cannot have `12` edges (that creates a cycle).",
          "`24` is the total number of pointer fields, not just the `NULL` ones.",
        ],
      },
    },
    {
      id: "su-btree-8",
      title: "Catalan Number: Unlabeled & Labeled Binary Trees",
      summary: [
        "- Distinct **unlabeled** binary trees (and distinct BST shapes) with `n` nodes: **`C_n = C(2n, n) / (n + 1)`**.",
        "- Distinct **labeled** binary trees with `n` distinct keys: **`n! × C_n`**.",
        "- Quick values: `n=1 → (1, 1)`, `n=2 → (2, 4)`, **`n=3 → (5, 30)`**, **`n=4 → (14, 336)`**.",
      ].join("\n"),
      keyTrap: "BSTs with `n` distinct keys only have `C_n` shapes (NOT `n! × C_n`) because keys are forced into sorted inorder positions.",
      mcq: {
        id: "su-btree-q8",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many structurally distinct **unlabeled** binary trees and **labeled** binary trees can be formed with `n = 3` distinct nodes?",
        options: [
          "5 unlabeled, 5 labeled",
          "6 unlabeled, 30 labeled",
          "5 unlabeled, 30 labeled",
          "14 unlabeled, 84 labeled",
        ],
        correctOptionIndex: 2,
        answer: "5 unlabeled, 30 labeled",
        explanation:
          "- Unlabeled: `C_3 = C(6, 3) / (3 + 1) = 20 / 4 = 5`.\n- Labeled (arbitrary binary tree, no BST constraint): `3! × C_3 = 6 × 5 = 30`.",
        optionExplanations: [
          "`5` labeled applies only when a BST ordering fixes label placement.",
          "`C_3 = 5`, not `6` (`3! = 6`).",
          "Correct: `C_3 = 5` unlabeled shapes, each labeled in `3! = 6` ways → `30`.",
          "`14` is `C_4`, not `C_3`.",
        ],
      },
    },
    {
      id: "su-btree-9",
      title: "Balanced Height Bounds (`O(log n)`)",
      summary: [
        "- Minimum edge-based height of any binary tree with `N` nodes: **`⌊log₂ N⌋`** (achieved by complete/perfect trees).",
        "- Maximum edge-based height: **`N - 1`** (skewed tree).",
        "- Balanced BSTs (AVL, Red-Black) guarantee **`h = O(log N)`** (strict AVL bound: `h < 1.44 log₂(N + 2)`).",
      ].join("\n"),
      keyTrap: "With edge-based height, `N = 100` gives `⌊log₂ 100⌋ = 6`, NOT `7` (7 is node-based height).",
      mcq: {
        id: "su-btree-q9",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the minimum possible **edge-based** height of a binary tree containing `N = 100` nodes (the height of a 100-node complete binary tree)?",
        options: ["5", "8", "7", "6"],
        correctOptionIndex: 3,
        answer: "6",
        explanation:
          "Levels `0..5` hold at most `2^6 - 1 = 63` nodes (too small for 100). Levels `0..6` hold up to `2^7 - 1 = 127` nodes (fits 100). Therefore `h = ⌊log₂ 100⌋ = 6`.",
        optionExplanations: [
          "Height `5` holds at most `63` nodes.",
          "Height `8` holds up to `511` nodes.",
          "`7` is the **node-based** height (`⌊log₂ 100⌋ + 1`).",
          "Correct: `2^6 = 64 ≤ 100 < 128 = 2^7`, so edge-based height is `6`.",
        ],
      },
    },
    {
      id: "su-btree-10",
      title: "Tree Representations: Array vs Linked vs FCNS",
      summary: [
        "- **Array**: zero pointer overhead, ideal for complete binary trees (heaps), wastes `O(2^N)` on skewed trees.",
        "- **Linked** (`data, left, right`): handles dynamic/arbitrary shapes with `N + 1` `NULL` pointers.",
        "- **First-Child Next-Sibling (FCNS)**: maps any general (`k`-ary) tree onto a binary tree via `left = firstChild`, `right = nextSibling`.",
      ].join("\n"),
      keyTrap: "In FCNS representation, a node's `right` pointer points to its **next sibling** (same parent), NOT to its second child.",
      mcq: {
        id: "su-btree-q10",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In First-Child Next-Sibling (FCNS) binary representation of a general tree, node `X` has ordered children `C1, C2, C3`. Which pointer chain encodes this?",
        options: [
          "`X.left → C1`, `C1.right → C2`, `C2.right → C3`",
          "`X.left → C1`, `X.right → C2`, `C2.left → C3`",
          "`X.left → C1`, `C1.left → C2`, `C2.left → C3`",
          "`X.right → C1`, `C1.left → C2`, `C2.left → C3`",
        ],
        correctOptionIndex: 0,
        answer: "`X.left → C1`, `C1.right → C2`, `C2.right → C3`",
        explanation:
          "Under FCNS, `node.left` connects to the node's **first child** (`X.left → C1`), and each child's `.right` connects to its **next sibling** (`C1.right → C2`, `C2.right → C3`).",
        optionExplanations: [
          "Correct: `left` drops down to the first child; `right` walks across siblings.",
          "Mistakes `X.right` for a second child instead of `X`'s sibling.",
          "Turns `C2` into a child of `C1` and `C3` into a child of `C2`.",
          "Swaps the roles of `left` and `right`.",
        ],
      },
    },
  ],

  "dsa-tree-inorder": [
    {
      id: "su-trav-1",
      title: "Preorder Traversal (`Root → Left → Right`)",
      summary: [
        "- Visits **Root first**, then Left subtree, then Right subtree (`Root-L-R`).",
        "- Common uses: cloning/serializing a tree, producing **prefix** expressions from expression trees.",
        "- Time: **`O(n)`**; stack space: **`O(h)`**.",
      ].join("\n"),
      keyTrap: "Preorder's very first element is always the tree's **root** (Postorder's very last element is the root).",
      mcq: {
        id: "su-trav-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has root `A`; `A.left = B`, `A.right = C`; `B.left = D`, `B.right = E`; `C.right = F`. What is its **preorder** traversal?",
        options: [
          "`D, B, E, A, C, F`",
          "`A, B, D, E, C, F`",
          "`D, E, B, F, C, A`",
          "`A, B, C, D, E, F`",
        ],
        correctOptionIndex: 1,
        answer: "`A, B, D, E, C, F`",
        explanation:
          "Root `A` → Left subtree rooted at `B` (`B`, then `D`, then `E`) → Right subtree rooted at `C` (`C`, no left, then `F`). Result: `A, B, D, E, C, F`.",
        optionExplanations: [
          "That is the **inorder** traversal (`L-Root-R`).",
          "Correct: visits `Root-L-R` recursively at every node.",
          "That is the **postorder** traversal (`L-R-Root`).",
          "That is the **level-order** (BFS) traversal.",
        ],
      },
    },
    {
      id: "su-trav-2",
      title: "Inorder Traversal (`Left → Root → Right`) & BST Sorting",
      summary: [
        "- Visits **Left subtree**, then **Root**, then **Right subtree** (`L-Root-R`).",
        "- **Key BST theorem**: Inorder traversal of any Binary Search Tree yields keys in **strictly ascending (sorted) order** (for distinct keys).",
        "- Reverse inorder (`Right → Root → Left`) yields keys in descending order.",
      ].join("\n"),
      keyTrap: "Inorder produces sorted output ONLY on a valid BST — never assume sorted inorder for an arbitrary binary tree or heap.",
      mcq: {
        id: "su-trav-q2",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A valid Binary Search Tree (BST) has preorder traversal `15, 10, 8, 12, 20, 25`. What is its **inorder** traversal?",
        options: [
          "`8, 12, 10, 25, 20, 15`",
          "`15, 10, 20, 8, 12, 25`",
          "`25, 20, 15, 12, 10, 8`",
          "`8, 10, 12, 15, 20, 25`",
        ],
        correctOptionIndex: 3,
        answer: "`8, 10, 12, 15, 20, 25`",
        explanation:
          "Every BST satisfies `left < root < right`, so its inorder (`L-Root-R`) traversal is always the keys sorted in ascending order: `8, 10, 12, 15, 20, 25` (tree has root `15`, left `10(8,12)`, right `20(_,25)`).",
        optionExplanations: [
          "That is the **postorder** traversal.",
          "That is the **level-order** traversal.",
          "That is **reverse inorder** (`R-Root-L`), descending.",
          "Correct: inorder of any valid BST is always sorted ascending.",
        ],
      },
    },
    {
      id: "su-trav-3",
      title: "Postorder Traversal (`Left → Right → Root`)",
      summary: [
        "- Visits both children **before** visiting the parent (`L-R-Root`).",
        "- Uses: **deleting/freeing a tree** safely (children before parent), evaluating expression trees (**postfix**), computing subtree height/size bottom-up.",
        "- Time: **`O(n)`**; stack space: **`O(h)`**.",
      ].join("\n"),
      keyTrap: "Deleting a tree in preorder frees the parent first, losing child pointers (or causing use-after-free).",
      mcq: {
        id: "su-trav-q3",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For the BST with preorder `15, 10, 8, 12, 20, 25` (root `15`, left `10` with children `8, 12`, right `20` with right child `25`), what is its **postorder** traversal?",
        options: [
          "`8, 12, 10, 25, 20, 15`",
          "`8, 10, 12, 25, 20, 15`",
          "`15, 10, 20, 8, 12, 25`",
          "`8, 12, 25, 10, 20, 15`",
        ],
        correctOptionIndex: 0,
        answer: "`8, 12, 10, 25, 20, 15`",
        explanation:
          "Evaluate `L-R-Root`:\n- Left subtree `10(8, 12)` → `8, 12, 10`\n- Right subtree `20(_, 25)` → `25, 20`\n- Root → `15`\nCombined: `8, 12, 10, 25, 20, 15`.",
        optionExplanations: [
          "Correct: every parent appears immediately after both of its subtrees.",
          "Visits `10` between `8` and `12` (inorder on the left subtree).",
          "That is level-order traversal.",
          "Mixes leaves from both subtrees before finishing `10`'s subtree.",
        ],
      },
    },
    {
      id: "su-trav-4",
      title: "Level-Order Traversal (BFS Queue)",
      summary: [
        "- Visits nodes level by level using a **FIFO Queue** (enqueue root, pop, visit, enqueue non-null children).",
        "- Time: **`O(n)`**; auxiliary space: **`O(w)`** where `w` is max tree width.",
        "- Worst-case width is **`⌈n / 2⌉ = O(n)`** (occurs at the bottom level of a complete/perfect tree).",
      ].join("\n"),
      keyTrap: "DFS traversals take `O(h)` space (`O(log n)` balanced), whereas BFS level-order takes **`O(n)`** space on balanced/perfect trees!",
      mcq: {
        id: "su-trav-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "During queue-based level-order (BFS) traversal of a **perfect binary tree** containing `N = 63` nodes (height `5`), what is the **maximum number of nodes** in the queue at any instant?",
        options: ["6", "31", "32", "63"],
        correctOptionIndex: 2,
        answer: "32",
        explanation:
          "A perfect tree of `63` nodes has `2^5 = 32` leaves on level `5` (and `16` nodes on level `4`). While dequeuing the `16` nodes of level `4`, each removes 1 node and adds 2 children (net `+1`), peaking at `32` nodes when the last level-4 node finishes.",
        optionExplanations: [
          "`6` is the number of levels (DFS stack height), not BFS queue width.",
          "`31` is the count of internal nodes.",
          "Correct: peak queue size equals the bottom level's width `2^5 = 32`.",
          "Nodes are dequeued as their children are enqueued, so all 63 are never queued at once.",
        ],
      },
    },
    {
      id: "su-trav-5",
      title: "Unique Binary Tree Reconstruction Pairs",
      summary: [
        "- **Inorder + Preorder**: **✓ Unique** (Preorder identifies root; Inorder splits left vs right).",
        "- **Inorder + Postorder**: **✓ Unique** (Postorder identifies root at end; Inorder splits left vs right).",
        "- **Inorder + Level-order**: **✓ Unique**.",
        "- **Preorder + Postorder**: **✗ NOT unique** for general binary trees (fails on single-child nodes).",
      ].join("\n"),
      keyTrap: "Preorder + Postorder becomes unique ONLY if the tree is known to be a **Full (Strict)** binary tree (0 or 2 children per node).",
      mcq: {
        id: "su-trav-q5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Assuming all node keys are distinct, which pair of traversals is **NOT** sufficient to uniquely reconstruct a general binary tree?",
        options: [
          "Preorder and Postorder",
          "Inorder and Preorder",
          "Inorder and Postorder",
          "Inorder and Level-order",
        ],
        correctOptionIndex: 0,
        answer: "Preorder and Postorder",
        explanation:
          "Without inorder, when a node has only one child (e.g., Preorder `A, B`, Postorder `B, A`), it is impossible to tell whether `B` is the **left** child or **right** child of `A`.",
        optionExplanations: [
          "Correct: cannot distinguish left-only vs right-only children in general trees.",
          "Uniquely determines every subtree.",
          "Uniquely determines every subtree.",
          "Uniquely determines every subtree.",
        ],
      },
    },
    {
      id: "su-trav-6",
      title: "Iterative Traversal Stack Space & Morris Threading",
      summary: [
        "- Iterative DFS (preorder/inorder/postorder) replaces recursion with an explicit stack.",
        "- Time: **`O(n)`**; space: **`O(h)`** (`O(log n)` balanced, **`O(n)` worst-case** on skewed trees).",
        "- **Morris traversal** temporarily threads predecessor right links to achieve **`O(1)` auxiliary space** in `O(n)` time.",
      ].join("\n"),
      keyTrap: "Converting recursion to an iterative explicit stack does NOT reduce worst-case asymptotic space — both remain `O(h)` (`O(n)` skewed).",
      mcq: {
        id: "su-trav-q6",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the worst-case auxiliary space complexity of iterative inorder traversal using an explicit stack on an arbitrary `n`-node binary tree?",
        options: ["`O(1)`", "`O(n)`", "`O(log n)`", "`O(n log n)`"],
        correctOptionIndex: 1,
        answer: "`O(n)`",
        explanation:
          "Stack depth equals tree height `h`. On a left-skewed tree of `n` nodes, every node is pushed onto the stack before the first pop, using `O(n)` auxiliary space.",
        optionExplanations: [
          "`O(1)` auxiliary space requires Morris threaded traversal, not an explicit stack.",
          "Correct: worst-case height `h = n - 1` puts `O(n)` nodes on the stack.",
          "`O(log n)` holds only for balanced trees, not arbitrary binary trees.",
          "No node is stored more than once on the stack.",
        ],
      },
    },
    {
      id: "su-trav-7",
      title: "BST Search & Insert Complexity",
      summary: [
        "- BST invariant: every key in left subtree `< node.key` and every key in right subtree `> node.key` (distinct keys).",
        "- Search and insert both run in **`O(h)`**: **`O(log n)`** when balanced, **`O(n)`** worst-case when skewed.",
        "- Inserting already-sorted (ascending or descending) keys builds a degenerate chain of height `n - 1`.",
      ].join("\n"),
      keyTrap: "Inserting `n` sorted keys into a plain unbalanced BST takes **`O(n²)`** total time, not `O(n log n)`.",
      mcq: {
        id: "su-trav-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "The sorted sequence `1, 2, 3, ..., n` is inserted one by one into an initially empty unbalanced BST. What are the final edge-based height and total insertion time?",
        options: [
          "Height `⌊log₂ n⌋`, total time `O(n log n)`",
          "Height `n - 1`, total time `O(n log n)`",
          "Height `n`, total time `O(n)`",
          "Height `n - 1`, total time `O(n²)`",
        ],
        correctOptionIndex: 3,
        answer: "Height `n - 1`, total time `O(n²)`",
        explanation:
          "Each new key is larger than all previous keys, attaching as the rightmost leaf — forming a right-skewed chain of edge-based height `n - 1`. Insertion comparisons sum to `0 + 1 + 2 + ... + (n - 1) = n(n - 1)/2 = O(n²)`.",
        optionExplanations: [
          "Unbalanced BSTs do not rebalance to `O(log n)` height.",
          "Each insertion scans `O(i)` nodes down the chain, summing to `O(n²)`.",
          "Edge-based height is `n - 1`, and insertion traverses from root each time.",
          "Correct: skewed chain of height `n - 1` gives quadratic total build cost.",
        ],
      },
    },
    {
      id: "su-trav-8",
      title: "BST Deletion (0, 1, 2 Children & Inorder Successor)",
      summary: [
        "- **0 children (leaf)**: unlink and delete directly.",
        "- **1 child**: bypass the node by linking parent straight to its single child.",
        "- **2 children**: copy key of **inorder successor** (leftmost node of right subtree) OR **inorder predecessor** (rightmost node of left subtree), then delete that replacement node (which has ≤ 1 child).",
      ].join("\n"),
      keyTrap: "The inorder successor is the **minimum of the right subtree** (walk left until `left == NULL`), not necessarily `node.right` itself.",
      mcq: {
        id: "su-trav-q8",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a BST with root `50`, left subtree `30(20, 40)`, and right subtree `70(60(_, 65), 80)`, deleting `50` using the **inorder successor** replaces `50` with which key?",
        options: ["`40`", "`65`", "`60`", "`70`"],
        correctOptionIndex: 2,
        answer: "`60`",
        explanation:
          "Sorted keys: `20, 30, 40, 50, 60, 65, 70, 80`. Starting at `50.right` (`70`), walk left until `left == NULL`: `70 → 60` (`60` has no left child; `65` is its right child). So `60` replaces `50`, and `65` moves into `60`'s slot.",
        optionExplanations: [
          "`40` is the **inorder predecessor** (max of left subtree), not successor.",
          "`65` is larger than `60`, so choosing `65` violates BST order (`60 < 65`).",
          "Correct: leftmost node in `50`'s right subtree is `60`.",
          "`70` has a smaller key (`60`) in its left subtree.",
        ],
      },
    },
    {
      id: "su-trav-9",
      title: "AVL Balance Factor & LL/RR/LR/RL Rotations",
      summary: [
        "- Balance factor **`BF(u) = height(left) - height(right)`** must stay in **`{-1, 0, +1}`** at every node.",
        "- Single rotations: **LL** (`+2`, left child `≥ 0`) → **right rotate**; **RR** (`-2`, right child `≤ 0`) → **left rotate**.",
        "- Double rotations: **LR** (`+2`, left child `< 0`) → left rotate child, then right rotate node; **RL** (`-2`, right child `> 0`) → right rotate child, then left rotate node.",
      ].join("\n"),
      keyTrap: "After any double rotation (LR or RL), the **grandchild** becomes the new root of the imbalanced subtree.",
      mcq: {
        id: "su-trav-q9",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Insert `30`, then `10`, then `20` into an empty AVL tree. Which imbalance case occurs at node `30`, and which key becomes the new root?",
        options: [
          "LL case (single right rotation); root becomes `10`",
          "LR case (left-right double rotation); root becomes `20`",
          "RL case (right-left double rotation); root becomes `20`",
          "RR case (single left rotation); root becomes `30`",
        ],
        correctOptionIndex: 1,
        answer: "LR case (left-right double rotation); root becomes `20`",
        explanation:
          "Before rotation: `30` has left child `10`, and `10` has right child `20`. `BF(30) = +2` (left-heavy) and `BF(10) = -1` (right-heavy) → **LR** case. Left-rotate `10` gives `30 → left 20 → left 10`; right-rotate `30` makes **`20`** the root with `10` (left) and `30` (right).",
        optionExplanations: [
          "Inserting `20` goes right of `10`, creating a zig-zag (LR), not LL.",
          "Correct: LR double rotation promotes grandchild `20` to root.",
          "`10` is to the **left** of `30`, so the first letter is `L`, not `R`.",
          "`BF(30) = +2`, so the tree is unbalanced and must rotate.",
        ],
      },
    },
    {
      id: "su-trav-10",
      title: "Build-Heap `O(n)` Bottom-Up vs `O(n log n)` Inserts",
      summary: [
        "- Inserting `n` elements one-by-one (sift-up from leaves) takes **`O(n log n)`** worst-case.",
        "- Floyd's bottom-up **`buildHeap`** calls `heapify` (sift-down) from the last non-leaf **`⌊n / 2⌋ - 1`** down to **`0`** (0-based array).",
        "- Tight complexity: **`O(n)`**, because half the nodes are leaves (`0` work) and only 1 root travels `log n` levels.",
      ].join("\n"),
      keyTrap: "Bottom-up `buildHeap` is **`O(n)`**, NOT `O(n log n)` — do not multiply `n` calls by worst-case `O(log n)`!",
      mcq: {
        id: "su-trav-q10",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "To build a binary heap from an unsorted 0-based array of `n = 11` elements using Floyd's bottom-up `buildHeap`, at which index does `heapify` (sift-down) start, and what is the tight worst-case time complexity?",
        options: [
          "Index `5`, `O(n log n)`",
          "Index `5`, `O(n)`",
          "Index `4`, `O(n)`",
          "Index `4`, `O(n log n)`",
        ],
        correctOptionIndex: 2,
        answer: "Index `4`, `O(n)`",
        explanation:
          "Last non-leaf index (0-based) = `⌊n / 2⌋ - 1 = ⌊11 / 2⌋ - 1 = 5 - 1 = 4`. (Verify: `left(4)=9, right(4)=10`, whereas `left(5)=11` is out of bounds.) Summing height-weighted work over levels converges to **`O(n)`**.",
        optionExplanations: [
          "Index `5` is already a leaf in a 0-based array of size `11`, and complexity is `O(n)`.",
          "Uses 1-based last internal node `⌊11 / 2⌋ = 5` on a 0-based array.",
          "Correct: `heapify` runs from index `4` down to `0` in `O(n)` tight time.",
          "Overestimates bottom-up `buildHeap` using a loose `n × log n` product.",
        ],
      },
    },
  ],

  "dsa-graph-intro": [
    {
      id: "su-graph-1",
      title: "`G = (V, E)` & Handshaking Lemma (`∑deg = 2|E|`)",
      summary: [
        "- Undirected graph: **`∑ deg(v) = 2|E|`** (every edge contributes `1` to each endpoint).",
        "- Corollary: the number of vertices with **odd degree** in any undirected graph is always **even**.",
        "- Directed graph: **`∑ indeg(v) = ∑ outdeg(v) = |E|`**.",
      ].join("\n"),
      keyTrap: "Do not apply `∑deg = 2|E|` to directed graphs for in-degree alone — `∑indeg = |E|`, while `∑(indeg + outdeg) = 2|E|`.",
      mcq: {
        id: "su-graph-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An undirected simple graph has `10` vertices and `17` edges. If `8` vertices each have degree `3` and the remaining `2` vertices share the same degree `d`, what is `d`?",
        options: ["3", "4", "5", "6"],
        correctOptionIndex: 2,
        answer: "5",
        explanation:
          "By the Handshaking Lemma: `∑ deg(v) = 2|E| = 2 × 17 = 34`.\n`8 × 3 + 2d = 34` → `24 + 2d = 34` → `2d = 10` → **`d = 5`**.",
        optionExplanations: [
          "Gives degree sum `30`, which is only `15` edges.",
          "Gives degree sum `32` (`16` edges).",
          "Correct: `24 + 2(5) = 34 = 2 × 17`.",
          "Gives degree sum `36` (`18` edges).",
        ],
      },
    },
    {
      id: "su-graph-2",
      title: "Complete Graph `n(n-1)/2` & Bipartite Odd-Cycle Test",
      summary: [
        "- Simple complete undirected graph `K_n` has **`n(n - 1) / 2`** edges (directed without self-loops: `n(n - 1)`).",
        "- A graph is **bipartite** iff its vertices partition into 2 independent sets (2-colorable) iff it has **NO odd-length cycle**.",
        "- Tested in **`O(V + E)`** via BFS/DFS 2-coloring.",
      ].join("\n"),
      keyTrap: "Every tree (and every even cycle `C_4, C_6, ...`) is bipartite; a single triangle `C_3` or pentagon `C_5` makes a graph non-bipartite.",
      mcq: {
        id: "su-graph-q2",
        type: "Multi-Concept",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many edges does the complete simple undirected graph `K_7` contain, and is the cycle graph `C_5` bipartite?",
        options: [
          "`21` edges; Yes",
          "`21` edges; No",
          "`42` edges; No",
          "`28` edges; Yes",
        ],
        correctOptionIndex: 1,
        answer: "`21` edges; No",
        explanation:
          "- Edges in `K_7` = `7 × (7 - 1) / 2 = 42 / 2 = 21`.\n- `C_5` is a cycle of **odd** length `5`, so it cannot be 2-colored (requires 3 colors) → **NOT bipartite**.",
        optionExplanations: [
          "`C_5` has odd cycle length `5`, so it fails 2-colorability.",
          "Correct: `K_7` has `21` edges, and odd cycle `C_5` is non-bipartite.",
          "`42` is for a complete **directed** graph without self-loops.",
          "`28` is for `K_8`, and `C_5` is not bipartite.",
        ],
      },
    },
    {
      id: "su-graph-3",
      title: "Adjacency Matrix vs Adjacency List",
      summary: [
        "- **Adjacency Matrix**: space **`O(V²)`** (dense graphs), check edge `(u, v)` **`O(1)`**, iterate neighbors of `u` **`O(V)`**.",
        "- **Adjacency List**: space **`O(V + E)`** (sparse graphs), check edge `(u, v)` **`O(deg(u))`**, iterate neighbors of `u` **`O(deg(u))`**.",
        "- Full BFS/DFS: `O(V²)` on matrix vs **`O(V + E)`** on adjacency list.",
      ].join("\n"),
      keyTrap: "Do not pick an adjacency matrix for huge sparse graphs — `V = 10⁵` requires `10¹⁰` cells even if `E = 10⁵`.",
      mcq: {
        id: "su-graph-q3",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A sparse undirected graph has `V = 10,000` vertices and `E = 25,000` edges. Which representation is more space-efficient for BFS/DFS, and what is the edge-existence check cost in an adjacency **matrix**?",
        options: [
          "Adjacency Matrix (`O(V²)`); matrix lookup `O(1)`",
          "Adjacency List (`O(V + E)`); matrix lookup `O(V)`",
          "Adjacency List (`O(V²)`); matrix lookup `O(deg(u))`",
          "Adjacency List (`O(V + E)`); matrix lookup `O(1)`",
        ],
        correctOptionIndex: 3,
        answer: "Adjacency List (`O(V + E)`); matrix lookup `O(1)`",
        explanation:
          "For `V = 10,000`, a matrix stores `10⁸` entries, whereas an adjacency list stores only `O(V + E)` (~`60,000` entries for undirected edges). Checking whether edge `(u, v)` exists in a matrix is a direct `M[u][v]` lookup in `O(1)`.",
        optionExplanations: [
          "A matrix allocates `10⁸` cells for only `25,000` edges.",
          "Matrix lookup indexes `M[u][v]` directly in `O(1)`, not `O(V)`.",
          "Wrong space bound for adjacency list and wrong lookup bound for matrix.",
          "Correct: sparse graphs favor adjacency lists (`O(V + E)`), while matrices offer `O(1)` edge lookup.",
        ],
      },
    },
    {
      id: "su-graph-4",
      title: "BFS Queue & Unweighted Shortest Path",
      summary: [
        "- **BFS** uses a **FIFO Queue**, runs in **`O(V + E)`** (adj list), space **`O(V)`**.",
        "- Marks vertices visited **when enqueueing** (not when dequeueing) to prevent duplicate enqueues.",
        "- Discovers vertices in non-decreasing edge distance from source `s` → **guarantees shortest path in unweighted graphs**.",
      ].join("\n"),
      keyTrap: "BFS minimizes **edge count (hops)**, NOT sum of weights — it fails on general weighted graphs with unequal positive weights.",
      mcq: {
        id: "su-graph-q4",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does BFS guarantee shortest paths in an unweighted graph but fail on a graph with arbitrary positive edge weights?",
        options: [
          "BFS visits vertices in decreasing degree order rather than distance",
          "BFS minimizes the number of edges (hops), not the cumulative edge weight",
          "BFS uses a LIFO stack and gets trapped in deep branches",
          "BFS cannot handle graphs that contain cycles",
        ],
        correctOptionIndex: 1,
        answer: "BFS minimizes the number of edges (hops), not the cumulative edge weight",
        explanation:
          "A 1-edge path of weight `100` is dequeued before a 2-edge path of weight `1 + 1 = 2`. For non-negative weighted graphs, use **Dijkstra's algorithm** (min-heap priority queue).",
        optionExplanations: [
          "BFS expands purely by hop distance from the source, ignoring degree.",
          "Correct: hop count equals weight only when all edges have identical positive cost.",
          "BFS uses a FIFO queue; DFS uses a stack.",
          "With a `visited[]` array, BFS handles cycles cleanly without looping.",
        ],
      },
    },
    {
      id: "su-graph-5",
      title: "DFS Stack/Recursion & Discovery/Finish Times",
      summary: [
        "- **DFS** uses recursion (or explicit stack) in **`O(V + E)`** time, **`O(V)`** space.",
        "- Timestamps `d[u]` (discovery) and `f[u]` (finish) obey the **Parenthesis Theorem**: any two intervals `[d, f]` are either **disjoint** or **strictly nested**.",
        "- Directed edge `(u → v)` is a **Back edge** iff `v` is an ancestor (`[d[u], f[u]] ⊂ [d[v], f[v]]`), proving a **cycle**.",
      ].join("\n"),
      keyTrap: "A directed edge from an earlier-discovered tree branch to an already-finished vertex is a **Cross edge**, NOT a cycle-forming back edge.",
      mcq: {
        id: "su-graph-q5",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "During DFS of a directed graph, vertex `u` has timestamps `[d=2, f=9]` and vertex `v` has `[d=4, f=7]`. If a directed edge `(v → u)` exists, what edge type is it and what does it imply?",
        options: [
          "Forward edge; proves the graph is a DAG",
          "Cross edge; no implication about cycles",
          "Tree edge; `u` is a child of `v`",
          "Back edge; proves the graph contains a cycle",
        ],
        correctOptionIndex: 3,
        answer: "Back edge; proves the graph contains a cycle",
        explanation:
          "Because `[4, 7] ⊂ [2, 9]`, `v` was discovered and finished **while `u` was active** on the recursion stack (`v` is a descendant of `u`). Edge `(v → u)` jumps back up to ancestor `u`, making it a **back edge** and closing a directed cycle.",
        optionExplanations: [
          "Forward edge goes from ancestor `u` to descendant `v`, not `v → u`.",
          "Cross edges connect vertices with **disjoint** `[d, f]` intervals.",
          "A tree edge discovers a previously unvisited vertex (`u` was already active at time `2`).",
          "Correct: edge from descendant `v` to active ancestor `u` is a cycle-creating back edge.",
        ],
      },
    },
    {
      id: "su-graph-6",
      title: "Cycle Detection: Undirected vs Directed Graphs",
      summary: [
        "- **Undirected DFS/BFS**: pass `parent`; a visited neighbor `v ≠ parent[u]` means a **cycle** (or use DSU: `find(u) == find(v)`).",
        "- **Directed DFS**: requires **3 colors** — White (unvisited), Gray (in active recursion stack), Black (completely finished).",
        "- Cycle exists iff DFS hits a **Gray** vertex (NOT merely any visited vertex!).",
      ].join("\n"),
      keyTrap: "Using a single `visited[]` boolean array in a **directed** graph falsely flags diamond DAGs (`A→B, A→C, B→D, C→D`) as cyclic.",
      mcq: {
        id: "su-graph-q6",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Run 3-color DFS starting at `A` on the directed diamond `A→B, A→C, B→D, C→D`, exploring `B` before `C`. When DFS inspects edge `C → D`, what is `D`'s color and does a cycle exist?",
        options: [
          "`D` is Black (already finished); **no cycle**",
          "`D` is Gray (on recursion stack); **cycle detected**",
          "`D` is White (unvisited); **no cycle**",
          "`D` is Black (already finished); **cycle detected**",
        ],
        correctOptionIndex: 0,
        answer: "`D` is Black (already finished); **no cycle**",
        explanation:
          "DFS visits `A → B → D`, marks `D` Black on return, backtracks to `A`, then visits `C`. When `C` inspects `D`, `D` is already **Black** (not active on the recursion stack), so `C → D` is a cross/forward edge — **no cycle**.",
        optionExplanations: [
          "Correct: only hitting a **Gray** ancestor proves a directed cycle.",
          "`D` already popped off the recursion stack after `B`'s branch returned.",
          "`D` was already visited during `B`'s traversal.",
          "An edge to a Black vertex never forms a cycle.",
        ],
      },
    },
    {
      id: "su-graph-7",
      title: "Topological Sort (Kahn's BFS & DAG Requirement)",
      summary: [
        "- A topological ordering exists **iff** the directed graph is a **DAG** (Directed Acyclic Graph).",
        "- **Kahn's BFS** (`O(V + E)`): compute `indegree[]`, enqueue all `indegree == 0` nodes; pop `u`, emit `u`, decrement neighbors' indegrees (enqueue when `0`).",
        "- Cycle check: if `emittedCount < |V|`, a directed cycle exists. (DFS variant: reverse finish order.)",
      ].join("\n"),
      keyTrap: "Topological ordering is NOT unique when multiple vertices have `indegree == 0` simultaneously.",
      mcq: {
        id: "su-graph-q7",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In Kahn's algorithm on a 6-vertex directed graph (`0..5`) with edges `5→2, 5→0, 4→0, 4→1, 2→3, 3→1`, which vertices start in the queue (`indegree == 0`), and what confirms a cycle?",
        options: [
          "Vertices `{0, 1}`; emitted count `== 6`",
          "Vertices `{4, 5}`; emitted count `< 6`",
          "Vertices `{4, 5}`; queue size `> 1`",
          "Vertices `{2, 4, 5}`; emitted count `< 6`",
        ],
        correctOptionIndex: 1,
        answer: "Vertices `{4, 5}`; emitted count `< 6`",
        explanation:
          "Indegrees: `0: 2` (`4,5`), `1: 2` (`3,4`), `2: 1` (`5`), `3: 1` (`2`), `4: 0`, `5: 0`. Only **`{4, 5}`** enqueue initially. If a cycle exists, vertices inside the cycle never reach `indegree == 0`, so total emitted vertices is **`< |V|`** (`< 6`).",
        optionExplanations: [
          "`0` and `1` have `outdegree == 0` (sinks), not `indegree == 0` (sources).",
          "Correct: zero-indegree sources enqueue first, and missing nodes indicate a cycle.",
          "Having multiple vertices in the queue simply means multiple valid topological orders exist.",
          "Vertex `2` has incoming edge `5 → 2`, so its indegree is `1`.",
        ],
      },
    },
    {
      id: "su-graph-8",
      title: "Dijkstra (Greedy) vs Bellman-Ford (Negative Weights)",
      summary: [
        "- **Dijkstra** (greedy min-heap): **`O((V + E) log V)`**, requires **non-negative weights (`w ≥ 0`)**.",
        "- **Bellman-Ford** (DP edge relaxation): relaxes all `E` edges **`V - 1`** times → **`O(VE)`**; handles **negative weights**.",
        "- Running a **`V`-th** relaxation pass detects a **negative-weight cycle** if any distance still decreases.",
      ].join("\n"),
      keyTrap: "Dijkstra can output WRONG shortest paths on negative edges even when **no negative cycle** exists, because finalized distances are never revisited.",
      mcq: {
        id: "su-graph-q8",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A directed graph has `V = 5` vertices, `E = 8` edges, and one edge of weight `-3` (no negative cycle). Which single-source shortest-path algorithm is guaranteed correct, how many full edge-relaxation passes does it run, and how are negative cycles checked?",
        options: [
          "Dijkstra; `5` passes; check `dist[v] < 0`",
          "Bellman-Ford; `5` passes; check if any node stays `∞`",
          "Bellman-Ford; `4` passes; run a `5th` pass checking if any distance still decreases",
          "Dijkstra; `4` passes; check if a node is popped twice",
        ],
        correctOptionIndex: 2,
        answer: "Bellman-Ford; `4` passes; run a `5th` pass checking if any distance still decreases",
        explanation:
          "Negative edges disqualify greedy Dijkstra. Bellman-Ford runs `V - 1 = 4` full relaxation passes (maximum edges in any simple path). A `5th` pass that relaxes any edge proves a reachable negative-weight cycle.",
        optionExplanations: [
          "Dijkstra fails on negative edge weights even without negative cycles.",
          "Standard relaxation runs `V - 1 = 4` passes, and unreachable nodes stay `∞` even without cycles.",
          "Correct: Bellman-Ford guarantees exact distances in `V - 1` passes and detects negative cycles on pass `V`.",
          "Dijkstra cannot handle negative edges regardless of pop checks.",
        ],
      },
    },
    {
      id: "su-graph-9",
      title: "Prim vs Kruskal MST & DSU Path Compression",
      summary: [
        "- A **Minimum Spanning Tree (MST)** connects all `V` vertices of a connected undirected weighted graph using **`V - 1`** edges of minimum total weight.",
        "- **Prim**: grows one tree from a root using min-heap **`O((V + E) log V)`** — great for **dense** graphs.",
        "- **Kruskal**: sorts edges (`O(E log E)`), accepts `(u, v)` if `find(u) ≠ find(v)` via **DSU (union by rank + path compression, `O(α(V))` amortized)** — great for **sparse** graphs.",
      ].join("\n"),
      keyTrap: "Both Prim and Kruskal work cleanly with **negative edge weights** (unlike Dijkstra) — MST weights are unaffected by sign!",
      mcq: {
        id: "su-graph-q9",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An undirected weighted graph on `{A, B, C, D}` has edges `(A-B, 1), (B-C, 2), (A-C, 4), (C-D, 3), (B-D, 5)`. Using Kruskal's algorithm with DSU, what is the total MST weight?",
        options: ["6", "7", "8", "10"],
        correctOptionIndex: 0,
        answer: "6",
        explanation:
          "Sort edges ascending:\n1. `(A-B, 1)`: different components → **add** (total `1`)\n2. `(B-C, 2)`: different components → **add** (total `3`)\n3. `(C-D, 3)`: different components → **add** (total **`6`**)\nNow `V - 1 = 3` edges connect all 4 vertices (`(A-C, 4)` and `(B-D, 5)` would form cycles).",
        optionExplanations: [
          "Correct: picks edges of weights `1, 2, 3`, giving total `6`.",
          "Replaces `(C-D, 3)` or includes a cycle edge mistakenly.",
          "Includes `(A-C, 4)` creating cycle `A-B-C`.",
          "Sums non-minimal spanning edges instead of greedy minimum.",
        ],
      },
    },
    {
      id: "su-graph-10",
      title: "Strongly Connected Components (Kosaraju/Tarjan) & Max DAG Edges",
      summary: [
        "- An **SCC** is a maximal subgraph of a **directed** graph where every vertex reaches every other vertex.",
        "- **Kosaraju** (2 DFS passes using transpose `G^T`) and **Tarjan** (1 DFS pass using `disc[]`, `low[]`, stack) both run in **`O(V + E)`**.",
        "- Maximum directed edges in a simple **DAG** on `n` vertices (all forward pairs `i < j`): **`n(n - 1) / 2`**.",
      ].join("\n"),
      keyTrap: "A simple DAG can still be quite **dense** — its max edge count is `n(n - 1)/2`, NOT `n - 1` (`n - 1` is a tree!).",
      mcq: {
        id: "su-graph-q10",
        type: "Multi-Concept",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the maximum number of directed edges in a simple DAG with `n = 6` vertices, and what is the time complexity of finding all SCCs using Kosaraju's or Tarjan's algorithm?",
        options: [
          "`5` edges; `O(V + E)`",
          "`30` edges; `O(V + E)`",
          "`15` edges; `O(V²)`",
          "`15` edges; `O(V + E)`",
        ],
        correctOptionIndex: 3,
        answer: "`15` edges; `O(V + E)`",
        explanation:
          "Order vertices topologically `1..6` and include every forward edge `(i → j)` with `i < j` (no cycles possible): `6 × 5 / 2 = 15`. Both Kosaraju (two DFS passes + transpose) and Tarjan (one DFS pass) run in **`O(V + E)`** with adjacency lists.",
        optionExplanations: [
          "`5` is `n - 1` (minimum edges to stay weakly connected), not maximum.",
          "`30 = n(n - 1)` allows both `(i → j)` and `(j → i)`, creating 2-cycles.",
          "With adjacency lists, both SCC algorithms are linear `O(V + E)`, not `O(V²)`.",
          "Correct: max DAG edges = `C(6, 2) = 15`, and SCC detection takes `O(V + E)`.",
        ],
      },
    },
  ],
};
