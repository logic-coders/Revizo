import type { CoreCSRevisionQuestion } from "@/types/core-cs";

export const DSA_LINKED_LISTS_EXPANSIONS: Record<string, CoreCSRevisionQuestion[]> = {
  "dsa-ll-intro": [
    {
      id: "exp-ll-intro-3",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Why do linked lists typically exhibit worse CPU cache performance than contiguous arrays of the same length?",
      options: [
        "Linked list nodes are allocated at non-contiguous heap addresses, causing frequent cache misses",
        "Linked lists cannot store primitive integer types in modern compilers",
        "Every linked list traversal must start from the tail pointer",
        "Linked lists require O(log n) pointer dereferences per node",
      ],
      correctOptionIndex: 0,
      answer:
        "Linked list nodes are allocated at non-contiguous heap addresses, causing frequent cache misses",
      explanation:
        "Arrays store elements contiguously, benefiting from spatial locality in CPU cache lines. Linked list nodes are scattered in heap memory, so following next pointers frequently triggers cache misses.",
    },
    {
      id: "exp-ll-intro-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "On a 64-bit system with 8-byte pointers and no struct padding, what percentage of total node memory is pointer overhead in a singly linked list storing 4-byte integers (assuming 4-byte alignment padding makes the struct 16 bytes)?",
      options: ["25%", "50%", "66.7%", "75%"],
      correctOptionIndex: 1,
      answer: "50%",
      explanation:
        "Each node occupies 16 bytes total (4-byte int + 4-byte alignment padding + 8-byte next pointer). The 8-byte pointer accounts for 8 / 16 = 50% of the node size.",
    },
    {
      id: "exp-ll-intro-5",
      type: "Assertion-Reasoning",
      difficulty: "Beginner",
      question:
        "Assertion (A): Binary search on a singly linked list of n sorted elements takes O(n) time in the worst case. Reason (R): A singly linked list does not support O(1) random access to the middle element.",
      options: [
        "Both A and R are true, and R is the correct explanation of A",
        "Both A and R are true, but R is NOT the correct explanation of A",
        "A is true, but R is false",
        "A is false, but R is true",
      ],
      correctOptionIndex: 0,
      answer: "Both A and R are true, and R is the correct explanation of A",
      explanation:
        "Finding the middle node at each step requires linear pointer traversal (n/2 + n/4 + ... = O(n) steps), because linked lists lack O(1) indexed access.",
    },
    {
      id: "exp-ll-intro-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "An embedded system experiences severe heap fragmentation and cannot guarantee large contiguous memory blocks, yet needs to maintain a dynamically growing collection of 500-byte records with frequent front insertions. Which structure is most suitable?",
      options: [
        "Static array",
        "Dynamic array (vector)",
        "Singly linked list",
        "Open-addressed hash table",
      ],
      correctOptionIndex: 2,
      answer: "Singly linked list",
      explanation:
        "A singly linked list allocates each node independently without requiring a contiguous block, and supports O(1) front insertion without resizing copies.",
    },
  ],

  "dsa-ll-node-structure": [
    {
      id: "exp-ll-node-structure-3",
      type: "Debugging",
      difficulty: "Beginner",
      question:
        "In C, why does `struct Node { int data; struct Node next; };` fail to compile?",
      codeSnippet: {
        language: "c",
        code: `struct Node {
  int data;
  struct Node next;
};`,
      },
      options: [
        "A struct cannot contain an instance of itself directly because its size would be infinite; it must use a pointer `struct Node *next`",
        "C structs do not allow `int` and `struct` members together",
        "The member `next` must appear before `data`",
        "`struct Node` must be typedef'd before any field declaration",
      ],
      correctOptionIndex: 0,
      answer:
        "A struct cannot contain an instance of itself directly because its size would be infinite; it must use a pointer `struct Node *next`",
      explanation:
        "Self-referential structures must store a pointer (`struct Node *next`) rather than an embedded value, because a pointer has a fixed known size at compile time.",
    },
    {
      id: "exp-ll-node-structure-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "When a new singly linked list node is allocated via `malloc(sizeof(struct Node))` in C, what is the initial value of its `next` pointer if not explicitly assigned?",
      options: [
        "Guaranteed to be NULL",
        "Guaranteed to point to head",
        "Indeterminate (garbage value)",
        "Automatically set to 0x1",
      ],
      correctOptionIndex: 2,
      answer: "Indeterminate (garbage value)",
      explanation:
        "`malloc` returns uninitialized memory. Failing to set `node->next = NULL` leaves a dangling/garbage pointer, causing undefined behavior during traversal.",
    },
    {
      id: "exp-ll-node-structure-5",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "What does the following C snippet print if `p` points to a valid node with `data = 42` and `next = NULL`?",
      codeSnippet: {
        language: "c",
        code: `struct Node *p = malloc(sizeof(struct Node));
p->data = 42;
p->next = NULL;
printf("%d %d", p->data, p->next == NULL);`,
      },
      options: ["42 0", "42 1", "0 1", "Compilation error"],
      correctOptionIndex: 1,
      answer: "42 1",
      explanation:
        "`p->data` is 42, and `p->next == NULL` evaluates to boolean true (`1` in C).",
    },
    {
      id: "exp-ll-node-structure-6",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What is the primary role of a sentinel (dummy) head node in a linked list implementation?",
      options: [
        "It stores the total count of nodes in the list",
        "It eliminates special-case null checks when inserting or deleting at the front of the list",
        "It doubles the traversal speed of searching",
        "It converts a singly linked list into a doubly linked list",
      ],
      correctOptionIndex: 1,
      answer:
        "It eliminates special-case null checks when inserting or deleting at the front of the list",
      explanation:
        "A dummy head node ensures that even an empty list has a valid preceding node, unifying head and middle insertion/deletion logic.",
    },
  ],

  "dsa-ll-head-tail": [
    {
      id: "exp-ll-head-tail-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In a singly linked list that maintains both `head` and `tail` pointers, which operation still takes O(n) worst-case time?",
      options: [
        "Inserting a node at the head",
        "Inserting a node at the tail",
        "Deleting the head node",
        "Deleting the tail node",
      ],
      correctOptionIndex: 3,
      answer: "Deleting the tail node",
      explanation:
        "Even with a `tail` pointer, deleting the tail in a singly linked list requires updating `tail` to the second-to-last node, which takes O(n) traversal from `head`.",
    },
    {
      id: "exp-ll-head-tail-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A singly linked list has 1 node (`head == tail != NULL`). After deleting that sole node, a developer sets `head = head->next` (which is `NULL`) but forgets to update `tail`. What bug occurs on the next `insertAtEnd(x)`?",
      options: [
        "Infinite loop during traversal",
        "`tail` points to freed/stale memory, corrupting the list or causing a crash",
        "The new node is inserted twice",
        "No bug occurs because `head` is NULL",
      ],
      correctOptionIndex: 1,
      answer:
        "`tail` points to freed/stale memory, corrupting the list or causing a crash",
      explanation:
        "When the last remaining node is deleted, both `head` and `tail` must be reset to `NULL`. Otherwise `tail` remains a dangling pointer.",
    },
    {
      id: "exp-ll-head-tail-5",
      type: "Code-Tracing",
      difficulty: "Beginner",
      question:
        "In an initially empty singly linked list (`head = NULL, tail = NULL`), `insertEnd(10)` is called, followed by `insertBegin(5)` and `insertEnd(20)`. What are `head->data` and `tail->data`?",
      options: [
        "head->data = 10, tail->data = 20",
        "head->data = 5, tail->data = 10",
        "head->data = 5, tail->data = 20",
        "head->data = 20, tail->data = 5",
      ],
      correctOptionIndex: 2,
      answer: "head->data = 5, tail->data = 20",
      explanation:
        "After `insertEnd(10)`: `[10]`. After `insertBegin(5)`: `[5, 10]`. After `insertEnd(20)`: `[5, 10, 20]`. So `head` is 5 and `tail` is 20.",
    },
    {
      id: "exp-ll-head-tail-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which data structure is most directly implemented in O(1) enqueue and O(1) dequeue using a singly linked list with `head` and `tail` pointers?",
      options: [
        "Priority Queue",
        "FIFO Queue",
        "Double-Ended Queue (Deque) with O(1) pop-back",
        "Max-Heap",
      ],
      correctOptionIndex: 1,
      answer: "FIFO Queue",
      explanation:
        "Enqueue inserts at `tail` in O(1) and dequeue removes from `head` in O(1). A deque cannot support O(1) pop-back on a singly linked list.",
    },
  ],

  "dsa-ll-singly": [
    {
      id: "exp-ll-singly-3",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "What does the following recursive function print for the singly linked list `1 -> 2 -> 3 -> 4 -> NULL`?",
      codeSnippet: {
        language: "c",
        code: `void fun(struct Node *head) {
  if (head == NULL) return;
  fun(head->next);
  printf("%d ", head->data);
}`,
      },
      options: ["1 2 3 4", "4 3 2 1", "1 3", "4 2"],
      correctOptionIndex: 1,
      answer: "4 3 2 1",
      explanation:
        "Because `fun(head->next)` is called before `printf`, nodes are printed while unwinding the recursion stack, producing reverse order: `4 3 2 1`.",
    },
    {
      id: "exp-ll-singly-4",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "What is the output of `mystery(head)` for the singly linked list `1 -> 2 -> 3 -> 4 -> 5 -> NULL`?",
      codeSnippet: {
        language: "c",
        code: `void mystery(struct Node *head) {
  if (head == NULL) return;
  printf("%d ", head->data);
  if (head->next != NULL)
    mystery(head->next->next);
  printf("%d ", head->data);
}`,
      },
      options: [
        "1 3 5 5 3 1",
        "1 2 3 4 5 5 4 3 2 1",
        "1 3 5 3 1",
        "1 3 5 4 2",
      ],
      correctOptionIndex: 0,
      answer: "1 3 5 5 3 1",
      explanation:
        "It prints odd-positioned nodes going down (`1 3 5`), then prints each active frame's `head->data` on the way back up (`5 3 1`), yielding `1 3 5 5 3 1`.",
    },
    {
      id: "exp-ll-singly-5",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "In a singly linked list of `n` nodes, what is the maximum number of `next` pointers that are `NULL`?",
      options: ["0", "1", "n - 1", "n"],
      correctOptionIndex: 1,
      answer: "1",
      explanation:
        "In a valid acyclic singly linked list, only the last node has `next == NULL`, so exactly 1 `next` pointer is `NULL` (when `n >= 1`).",
    },
    {
      id: "exp-ll-singly-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "If a singly linked list has `n` nodes and you are given only a pointer `p` to a node in the middle (not the tail), how many node values must be modified or nodes unlinked to delete `p`'s value from the list in O(1) time?",
      options: [
        "Copy `p->next->data` into `p->data` and bypass `p->next` (1 copy, 1 pointer update)",
        "Shift all remaining `n - k` nodes backward by 1",
        "Traverse from `head` to find `p`'s predecessor",
        "It is impossible in O(1) even if `p` is not the tail",
      ],
      correctOptionIndex: 0,
      answer:
        "Copy `p->next->data` into `p->data` and bypass `p->next` (1 copy, 1 pointer update)",
      explanation:
        "When `p` is not the tail, copying `p->next->data` into `p->data` and setting `p->next = p->next->next` (then freeing the old `p->next`) deletes the value in O(1) time.",
    },
  ],

  "dsa-ll-insert-begin": [
    {
      id: "exp-ll-insert-begin-3",
      type: "Debugging",
      difficulty: "Beginner",
      question:
        "What happens if the pointer assignments in `insertBegin` are written in the wrong order as shown below?",
      codeSnippet: {
        language: "c",
        code: `head = newNode;
newNode->next = head;`,
      },
      options: [
        "The list is correctly updated",
        "`newNode->next` points to `newNode` itself (a 1-node self-loop), and the rest of the list is lost",
        "A compile-time type error occurs",
        "`newNode` is inserted at the tail instead of the head",
      ],
      correctOptionIndex: 1,
      answer:
        "`newNode->next` points to `newNode` itself (a 1-node self-loop), and the rest of the list is lost",
      explanation:
        "Overwriting `head` first loses the reference to the old list, and then `newNode->next = head` makes `newNode` point to itself.",
    },
    {
      id: "exp-ll-insert-begin-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In C, why must a function `void insertBegin(struct Node **headRef, int val)` take a double pointer `struct Node **headRef` rather than `struct Node *head`?",
      options: [
        "C passes pointers by value, so modifying `head` inside the function would not update the caller's `head` pointer",
        "A single pointer cannot point to a heap-allocated struct",
        "Double pointers reduce the time complexity from O(n) to O(1)",
        "C forbids dereferencing a single pointer inside a void function",
      ],
      correctOptionIndex: 0,
      answer:
        "C passes pointers by value, so modifying `head` inside the function would not update the caller's `head` pointer",
      explanation:
        "Because C uses pass-by-value, changing a `struct Node *head` parameter only changes a local copy. Passing `struct Node **` lets the function update the caller's `head`.",
    },
    {
      id: "exp-ll-insert-begin-5",
      type: "Code-Tracing",
      difficulty: "Beginner",
      question:
        "Starting with an empty singly linked list, you call `insertBegin(1)`, `insertBegin(2)`, `insertBegin(3)`. What is the resulting list order from `head` to `NULL`?",
      options: [
        "1 -> 2 -> 3 -> NULL",
        "3 -> 2 -> 1 -> NULL",
        "1 -> 3 -> 2 -> NULL",
        "2 -> 1 -> 3 -> NULL",
      ],
      correctOptionIndex: 1,
      answer: "3 -> 2 -> 1 -> NULL",
      explanation:
        "Each `insertBegin` places the new element at the front, reversing the insertion sequence: `3 -> 2 -> 1 -> NULL`.",
    },
    {
      id: "exp-ll-insert-begin-6",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What is the time and auxiliary space complexity of inserting a node at the beginning of a singly linked list of length `n`?",
      options: [
        "Time O(n), Space O(1)",
        "Time O(1), Space O(1)",
        "Time O(1), Space O(n)",
        "Time O(log n), Space O(1)",
      ],
      correctOptionIndex: 1,
      answer: "Time O(1), Space O(1)",
      explanation:
        "Inserting at the head only creates one node and updates two pointers (`newNode->next` and `head`), taking O(1) time and O(1) auxiliary space.",
    },
  ],

  "dsa-ll-insert-end": [
    {
      id: "exp-ll-insert-end-3",
      type: "Debugging",
      difficulty: "Beginner",
      question:
        "In an `insertEnd(head, val)` implementation without a tail pointer, what happens if `head == NULL` and the code immediately executes `while (curr->next != NULL) curr = curr->next;`?",
      options: [
        "It inserts at the head cleanly",
        "It dereferences a NULL pointer (`curr->next`), causing a segmentation fault / NullPointerException",
        "It enters an infinite loop",
        "It inserts two copies of `val`",
      ],
      correctOptionIndex: 1,
      answer:
        "It dereferences a NULL pointer (`curr->next`), causing a segmentation fault / NullPointerException",
      explanation:
        "When the list is empty (`head == NULL`), `curr` is `NULL`, so checking `curr->next` crashes unless `if (head == NULL)` is handled first.",
    },
    {
      id: "exp-ll-insert-end-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Starting from an empty singly linked list with NO tail pointer, what is the total time complexity of performing `n` consecutive `insertEnd` operations?",
      options: ["O(n)", "O(n log n)", "O(n^2)", "O(1)"],
      correctOptionIndex: 2,
      answer: "O(n^2)",
      explanation:
        "The i-th `insertEnd` traverses i - 1 nodes. Summing 0 + 1 + 2 + ... + (n - 1) = n(n - 1)/2 = O(n^2).",
    },
    {
      id: "exp-ll-insert-end-5",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "In `insertEnd`, why does `while (curr != NULL) { curr = curr->next; } curr->next = newNode;` fail?",
      options: [
        "The loop stops at the first node instead of the last",
        "When the loop terminates, `curr` is `NULL`, so `curr->next = newNode` dereferences `NULL`",
        "It creates a cycle at the tail",
        "It skips every second node",
      ],
      correctOptionIndex: 1,
      answer:
        "When the loop terminates, `curr` is `NULL`, so `curr->next = newNode` dereferences `NULL`",
      explanation:
        "To stop at the last node, the loop condition must be `while (curr->next != NULL)`, not `while (curr != NULL)`.",
    },
    {
      id: "exp-ll-insert-end-6",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "With a maintained `tail` pointer, how does `insertEnd` in a singly linked list compare to `push_back` in a dynamic array?",
      options: [
        "Singly linked list is worst-case O(1); dynamic array is amortized O(1) but worst-case O(n) on resize",
        "Both are worst-case O(n)",
        "Dynamic array is worst-case O(1); singly linked list is O(n)",
        "Both require O(n) extra space per insertion",
      ],
      correctOptionIndex: 0,
      answer:
        "Singly linked list is worst-case O(1); dynamic array is amortized O(1) but worst-case O(n) on resize",
      explanation:
        "A linked list with a `tail` pointer never needs to reallocate and copy existing elements, giving strict O(1) worst-case time per insertion.",
    },
  ],

  "dsa-ll-insert-pos": [
    {
      id: "exp-ll-insert-pos-3",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Given 0-indexed positions on the list `10 -> 20 -> 30 -> NULL`, what is the list after `insertAtPos(head, pos=2, val=25)`?",
      options: [
        "10 -> 25 -> 20 -> 30 -> NULL",
        "10 -> 20 -> 25 -> 30 -> NULL",
        "10 -> 20 -> 30 -> 25 -> NULL",
        "25 -> 10 -> 20 -> 30 -> NULL",
      ],
      correctOptionIndex: 1,
      answer: "10 -> 20 -> 25 -> 30 -> NULL",
      explanation:
        "Index 0 is 10, index 1 is 20, index 2 is 30. Inserting at `pos = 2` places `25` right after index 1 (`20`) and before `30`.",
    },
    {
      id: "exp-ll-insert-pos-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "When inserting `newNode` after a node `prev` in a singly linked list, which pointer update order is mandatory?",
      options: [
        "`prev->next = newNode; newNode->next = prev->next;`",
        "`newNode->next = prev->next; prev->next = newNode;`",
        "`prev = newNode; newNode->next = prev->next;`",
        "Either order produces the exact same result",
      ],
      correctOptionIndex: 1,
      answer: "`newNode->next = prev->next; prev->next = newNode;`",
      explanation:
        "You must save `prev->next` into `newNode->next` before overwriting `prev->next` with `newNode`; otherwise the remainder of the list is lost.",
    },
    {
      id: "exp-ll-insert-pos-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "In a 0-indexed `insertAtPos(head, pos, val)` on a list of length `n = 4`, what should happen if `pos = 6`?",
      options: [
        "Insert at index 0",
        "Pad indices 4 and 5 with zeros",
        "Reject as out-of-bounds (return error / unchanged list) because `pos > n`",
        "Wrap around modulo `n`",
      ],
      correctOptionIndex: 2,
      answer:
        "Reject as out-of-bounds (return error / unchanged list) because `pos > n`",
      explanation:
        "Valid 0-indexed insertion positions for a list of length `n` are `0` through `n` inclusive (`n` appends at the end). Any `pos > n` or `pos < 0` is out-of-bounds.",
    },
    {
      id: "exp-ll-insert-pos-6",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "How many `next` pointer hops from `head` are needed to reach the predecessor node when inserting at 0-based index `k` (`k >= 1`)?",
      options: ["k + 1 hops", "k hops", "k - 1 hops", "n - k hops"],
      correctOptionIndex: 2,
      answer: "k - 1 hops",
      explanation:
        "Starting at `head` (index 0), advancing `k - 1` times lands on index `k - 1`, which is the predecessor of index `k`.",
    },
  ],

  "dsa-ll-delete-begin": [
    {
      id: "exp-ll-delete-begin-3",
      type: "Debugging",
      difficulty: "Beginner",
      question:
        "Identify the memory/pointer bug in this C `deleteBegin` function:",
      codeSnippet: {
        language: "c",
        code: `void deleteBegin(struct Node **head) {
  if (*head == NULL) return;
  free(*head);
  *head = (*head)->next;
}`,
      },
      options: [
        "It leaks memory because `free` is called",
        "Use-after-free: `(*head)->next` is read after `*head` has already been freed",
        "It fails when the list has 2 or more nodes only",
        "Double free occurs on single-node lists",
      ],
      correctOptionIndex: 1,
      answer:
        "Use-after-free: `(*head)->next` is read after `*head` has already been freed",
      explanation:
        "You must save `struct Node *temp = *head; *head = (*head)->next; free(temp);` so you do not dereference freed memory.",
    },
    {
      id: "exp-ll-delete-begin-4",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "What happens when `deleteBegin` is called on a singly linked list with exactly 1 node (`10 -> NULL`)?",
      options: [
        "`head` becomes `NULL` and the single node is freed",
        "`head` remains pointing to `10`",
        "An underflow crash always occurs",
        "The node's data is set to 0 without changing `head`",
      ],
      correctOptionIndex: 0,
      answer: "`head` becomes `NULL` and the single node is freed",
      explanation:
        "`temp = head`, `head = head->next` (which is `NULL`), and `free(temp)` leaves an empty list (`head == NULL`).",
    },
    {
      id: "exp-ll-delete-begin-5",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Which stack operation corresponds directly to `deleteBegin` on a singly linked list?",
      options: ["push", "pop", "peek", "size"],
      correctOptionIndex: 1,
      answer: "pop",
      explanation:
        "A linked-list stack pushes at `head` (`insertBegin`) and pops from `head` (`deleteBegin`), both in O(1) time.",
    },
    {
      id: "exp-ll-delete-begin-6",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "What is the worst-case time complexity of deleting the first node of a singly linked list of `n` nodes?",
      options: ["O(n)", "O(log n)", "O(1)", "O(n^2)"],
      correctOptionIndex: 2,
      answer: "O(1)",
      explanation:
        "Deleting at the head requires only saving the old head, advancing `head = head->next`, and freeing the old node—a constant number of steps.",
    },
  ],

  "dsa-ll-delete-end": [
    {
      id: "exp-ll-delete-end-3",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "Why does `while (curr->next->next != NULL) curr = curr->next;` crash when called on a 1-node singly linked list (`head->next == NULL`)?",
      options: [
        "`curr->next` is `NULL`, so `curr->next->next` dereferences a `NULL` pointer",
        "The loop runs infinitely",
        "`curr` becomes negative",
        "It deletes the head instead of the tail",
      ],
      correctOptionIndex: 0,
      answer:
        "`curr->next` is `NULL`, so `curr->next->next` dereferences a `NULL` pointer",
      explanation:
        "A 1-node list has `head->next == NULL`, so evaluating `curr->next->next` accesses memory at `NULL`. Both `head == NULL` and `head->next == NULL` must be checked first.",
    },
    {
      id: "exp-ll-delete-end-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "In a singly linked list of `n >= 2` nodes without a `prev` pointer, how many `next` pointer traversals are performed by `while (curr->next->next != NULL) curr = curr->next;` to reach the second-to-last node?",
      options: ["n", "n - 1", "n - 2", "n / 2"],
      correctOptionIndex: 2,
      answer: "n - 2",
      explanation:
        "Starting at index 0 (`head`), the second-to-last node is at index `n - 2`, which takes `n - 2` loop advances.",
    },
    {
      id: "exp-ll-delete-end-5",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Which linked list variant reduces `deleteEnd` from O(n) to O(1) when a `tail` pointer is maintained?",
      options: [
        "Singly linked list with a dummy head",
        "Doubly linked list",
        "Singly circular linked list with only a `head` pointer",
        "Sorted singly linked list",
      ],
      correctOptionIndex: 1,
      answer: "Doubly linked list",
      explanation:
        "In a doubly linked list, `tail->prev` gives immediate O(1) access to the second-to-last node, avoiding an O(n) traversal.",
    },
    {
      id: "exp-ll-delete-end-6",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Given the list `5 -> 10 -> 15 -> NULL`, `deleteEnd` is called twice. What remains in the list?",
      options: [
        "15 -> NULL",
        "5 -> NULL",
        "10 -> NULL",
        "NULL (empty list)",
      ],
      correctOptionIndex: 1,
      answer: "5 -> NULL",
      explanation:
        "First `deleteEnd` removes `15`, leaving `5 -> 10 -> NULL`. Second `deleteEnd` removes `10`, leaving `5 -> NULL`.",
    },
  ],

  "dsa-ll-delete-value": [
    {
      id: "exp-ll-delete-value-3",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "When deleting the first occurrence of key `k` from `10 -> 20 -> 30 -> NULL` where `k = 10`, why does a standard `prev` / `curr` loop need a special check (or dummy node)?",
      options: [
        "Because `10` has no predecessor node, so `head` itself must be updated",
        "Because `10` is smaller than `20`",
        "Because `curr->next` is `NULL` at `10`",
        "Because `prev` would be uninitialized unless `k` is at the tail",
      ],
      correctOptionIndex: 0,
      answer:
        "Because `10` has no predecessor node, so `head` itself must be updated",
      explanation:
        "If the target is at `head`, there is no `prev` node whose `next` pointer can be bypassed; `head` must be advanced to `head->next` (unless a dummy head is used).",
    },
    {
      id: "exp-ll-delete-value-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "Suppose you want to delete ALL occurrences of `key` in a singly linked list using a dummy node `dummy` (`dummy.next = head`). In `2 -> 2 -> 3 -> NULL` with `key = 2`, what bug occurs if you always advance `curr = curr->next` after deleting `curr->next`?",
      options: [
        "Both `2`s are deleted properly",
        "The second `2` is skipped and remains in the list (`2 -> 3 -> NULL`)",
        "The node `3` is deleted instead",
        "An infinite loop occurs",
      ],
      correctOptionIndex: 1,
      answer:
        "The second `2` is skipped and remains in the list (`2 -> 3 -> NULL`)",
      explanation:
        "When `curr->next` is deleted, `curr->next` is updated to the node after it (the second `2`). Advancing `curr` immediately skips checking that new `curr->next`.",
    },
    {
      id: "exp-ll-delete-value-5",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "What is the worst-case time complexity of deleting a node by value in an unsorted singly linked list of `n` nodes?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correctOptionIndex: 2,
      answer: "O(n)",
      explanation:
        "Finding the node with the given value may require scanning all `n` nodes in the worst case (when the key is at the tail or absent).",
    },
    {
      id: "exp-ll-delete-value-6",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "What does `deleteAll(head, 5)` return for the list `5 -> 5 -> 5 -> NULL`?",
      options: [
        "5 -> NULL",
        "NULL (empty list)",
        "5 -> 5 -> NULL",
        "Undefined / crash",
      ],
      correctOptionIndex: 1,
      answer: "NULL (empty list)",
      explanation:
        "Every node matches `5` and is unlinked, leaving an empty list (`NULL`).",
    },
  ],

  "dsa-ll-searching": [
    {
      id: "exp-ll-searching-3",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "What is the worst-case time complexity of searching for a key in a *sorted* singly linked list of `n` nodes (without skip-list pointers)?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correctOptionIndex: 2,
      answer: "O(n)",
      explanation:
        "Even when sorted, a singly linked list lacks O(1) random access, so binary search cannot achieve O(log n) pointer steps; linear search takes O(n).",
    },
    {
      id: "exp-ll-searching-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Compare iterative vs. recursive search in a singly linked list of `n` nodes.",
      options: [
        "Iterative uses O(1) auxiliary space; recursive uses O(n) call-stack space in the worst case",
        "Recursive uses O(1) auxiliary space; iterative uses O(n) space",
        "Recursive is O(log n) time while iterative is O(n) time",
        "Iterative cannot search an empty list",
      ],
      correctOptionIndex: 0,
      answer:
        "Iterative uses O(1) auxiliary space; recursive uses O(n) call-stack space in the worst case",
      explanation:
        "Both take O(n) time, but without tail-call optimization, recursion allocates up to `n` stack frames (O(n) space), risking stack overflow on very long lists.",
    },
    {
      id: "exp-ll-searching-5",
      type: "Multi-Concept",
      difficulty: "Intermediate",
      question:
        "Which optimization technique moves a recently searched node to the front of a singly linked list to speed up future searches for hot keys?",
      options: [
        "Floyd's cycle detection",
        "Move-to-front (self-organizing list heuristic)",
        "Sentinel tail padding",
        "Path compression",
      ],
      correctOptionIndex: 1,
      answer: "Move-to-front (self-organizing list heuristic)",
      explanation:
        "Move-to-front relinks a found node to `head` in O(1) time, exploiting temporal locality so repeated queries for the same key take O(1) time.",
    },
    {
      id: "exp-ll-searching-6",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "In a singly linked list of 100 distinct elements, if a target key is equally likely to be at any position (and is guaranteed to be present), what is the expected number of comparisons in a linear search?",
      options: ["50", "50.5", "100", "25"],
      correctOptionIndex: 1,
      answer: "50.5",
      explanation:
        "The average number of comparisons for a successful linear search over `n` equally likely positions is `(n + 1) / 2 = 101 / 2 = 50.5`.",
    },
  ],

  "dsa-ll-reverse": [
    {
      id: "exp-ll-reverse-3",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "In iterative reversal (`prev = NULL, curr = head`), what is the state of the pointers right after processing the first node of `1 -> 2 -> 3 -> NULL`?",
      codeSnippet: {
        language: "c",
        code: `next = curr->next;
curr->next = prev;
prev = curr;
curr = next;`,
      },
      options: [
        "prev = 1 (1->NULL), curr = 2",
        "prev = NULL, curr = 1",
        "prev = 2, curr = 3",
        "prev = 1 (1->2), curr = 2",
      ],
      correctOptionIndex: 0,
      answer: "prev = 1 (1->NULL), curr = 2",
      explanation:
        "`next` saves `2`, `1->next` is set to `NULL`, `prev` advances to `1`, and `curr` advances to `2`.",
    },
    {
      id: "exp-ll-reverse-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What is the auxiliary space complexity of recursive vs. iterative in-place reversal of a singly linked list of `n` nodes?",
      options: [
        "Both use O(1) auxiliary space",
        "Iterative uses O(1) auxiliary space; recursive uses O(n) stack space",
        "Iterative uses O(n) auxiliary space; recursive uses O(1) space",
        "Both use O(n) auxiliary space",
      ],
      correctOptionIndex: 1,
      answer:
        "Iterative uses O(1) auxiliary space; recursive uses O(n) stack space",
      explanation:
        "Iterative reversal uses three pointer variables (O(1) space), whereas recursive reversal holds `n` frames on the call stack (O(n) space).",
    },
    {
      id: "exp-ll-reverse-5",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "In recursive reversal of a singly linked list, why must `head->next = NULL` be executed after `head->next->next = head`?",
      codeSnippet: {
        language: "c",
        code: `struct Node* rev(struct Node* head) {
  if (!head || !head->next) return head;
  struct Node* newHead = rev(head->next);
  head->next->next = head;
  head->next = NULL;
  return newHead;
}`,
      },
      options: [
        "Without `head->next = NULL`, the original first node and second node form a 2-node cycle",
        "Without `head->next = NULL`, `newHead` becomes `NULL`",
        "Without `head->next = NULL`, the list is not reversed at all",
        "It is optional and only needed for even-length lists",
      ],
      correctOptionIndex: 0,
      answer:
        "Without `head->next = NULL`, the original first node and second node form a 2-node cycle",
      explanation:
        "At the top frame (original `head`), `head->next` still points to the second node, which now points back to `head`, creating a 2-node cycle unless `head->next = NULL` breaks it.",
    },
    {
      id: "exp-ll-reverse-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Reversing a singly linked list in groups of `k = 3` on `1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> NULL` (leaving a remainder smaller than `k` unreversed) produces:",
      options: [
        "3 -> 2 -> 1 -> 6 -> 5 -> 4 -> 7 -> NULL",
        "3 -> 2 -> 1 -> 4 -> 5 -> 6 -> 7 -> NULL",
        "7 -> 6 -> 5 -> 4 -> 3 -> 2 -> 1 -> NULL",
        "3 -> 2 -> 1 -> 6 -> 5 -> 4 -> NULL",
      ],
      correctOptionIndex: 0,
      answer: "3 -> 2 -> 1 -> 6 -> 5 -> 4 -> 7 -> NULL",
      explanation:
        "First group `[1,2,3]` becomes `[3,2,1]`, second group `[4,5,6]` becomes `[6,5,4]`, and the remaining `[7]` has size 1 < 3 so it stays `[7]`.",
    },
  ],

  "dsa-ll-middle": [
    {
      id: "exp-ll-middle-3",
      type: "Code-Tracing",
      difficulty: "Beginner",
      question:
        "Using `slow = head, fast = head` and looping `while (fast != NULL && fast->next != NULL) { slow = slow->next; fast = fast->next->next; }`, which node does `slow` point to for `10 -> 20 -> 30 -> 40 -> NULL`?",
      options: ["10", "20", "30", "40"],
      correctOptionIndex: 2,
      answer: "30",
      explanation:
        "Initially: `slow=10, fast=10`. Step 1: `slow=20, fast=30`. Step 2: `slow=30, fast=NULL`. Loop ends with `slow=30` (the second middle node for even length).",
    },
    {
      id: "exp-ll-middle-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "If you instead want `slow` to stop at the *first* middle node (`20`) for an even-length list `10 -> 20 -> 30 -> 40 -> NULL`, what should the loop condition or initialization be?",
      options: [
        "Initialize `slow = head, fast = head->next` with `while (fast != NULL && fast->next != NULL)`",
        "Use `while (fast != NULL)` only",
        "Advance `fast` by 3 steps instead of 2",
        "Initialize `slow = head->next, fast = head`",
      ],
      correctOptionIndex: 0,
      answer:
        "Initialize `slow = head, fast = head->next` with `while (fast != NULL && fast->next != NULL)`",
      explanation:
        "Starting `fast` one step ahead at `head->next` (when `head != NULL`) makes `slow` stop at `20` on `[10, 20, 30, 40]`, which is ideal for splitting a list in merge sort.",
    },
    {
      id: "exp-ll-middle-5",
      type: "Debugging",
      difficulty: "Beginner",
      question:
        "Why is `while (fast->next != NULL && fast != NULL)` dangerous compared to `while (fast != NULL && fast->next != NULL)`?",
      options: [
        "If `fast` becomes `NULL`, evaluating `fast->next` first causes a NULL-pointer dereference",
        "It skips the last node",
        "It runs in O(n^2) time",
        "There is no difference in C/Java/C++",
      ],
      correctOptionIndex: 0,
      answer:
        "If `fast` becomes `NULL`, evaluating `fast->next` first causes a NULL-pointer dereference",
      explanation:
        "Short-circuit `&&` evaluates left-to-right. You must check `fast != NULL` before accessing `fast->next`.",
    },
    {
      id: "exp-ll-middle-6",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "How does the slow/fast two-pointer middle-finding algorithm improve over the two-pass length-counting approach?",
      options: [
        "It reduces asymptotic time complexity from O(n^2) to O(n)",
        "It finds the middle in a single pass without needing to compute the list length first",
        "It reduces auxiliary space from O(n) to O(1)",
        "It works even if the list has a cycle without terminating",
      ],
      correctOptionIndex: 1,
      answer:
        "It finds the middle in a single pass without needing to compute the list length first",
      explanation:
        "Both approaches are O(n) time and O(1) space, but slow/fast pointers complete the task in a single traversal.",
    },
  ],

  "dsa-ll-detect-cycle": [
    {
      id: "exp-ll-detect-cycle-3",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Compare using a HashSet of visited node pointers vs. Floyd's slow/fast pointers for cycle detection in a linked list of `n` nodes.",
      options: [
        "HashSet: O(n) time, O(n) space; Floyd: O(n) time, O(1) space",
        "HashSet: O(1) time, O(n) space; Floyd: O(n^2) time, O(1) space",
        "HashSet: O(n) time, O(1) space; Floyd: O(n) time, O(n) space",
        "HashSet cannot detect self-loops",
      ],
      correctOptionIndex: 0,
      answer: "HashSet: O(n) time, O(n) space; Floyd: O(n) time, O(1) space",
      explanation:
        "Storing visited node addresses in a HashSet takes O(n) extra space, whereas Floyd's algorithm detects cycles in O(n) time using only O(1) space.",
    },
    {
      id: "exp-ll-detect-cycle-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "Why is storing node *values* (e.g., `int` data) in a HashSet an incorrect way to detect a cycle in a linked list?",
      options: [
        "HashSets cannot store integers",
        "Two distinct nodes can have duplicate values in an acyclic list, causing a false positive",
        "Hashing integers takes O(n) per lookup",
        "Node values change during traversal",
      ],
      correctOptionIndex: 1,
      answer:
        "Two distinct nodes can have duplicate values in an acyclic list, causing a false positive",
      explanation:
        "A cycle means revisiting the same node *address/reference*, not merely seeing the same data value twice.",
    },
    {
      id: "exp-ll-detect-cycle-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "What is the smallest possible cycle in a singly linked list, and does Floyd's algorithm detect it?",
      options: [
        "A 1-node self-loop (`node->next == node`); yes, Floyd's algorithm detects it",
        "A 2-node cycle; Floyd's algorithm fails on 1-node self-loops",
        "A 3-node cycle; cycles of size 1 or 2 are impossible",
        "A 1-node self-loop; Floyd's algorithm loops infinitely without meeting",
      ],
      correctOptionIndex: 0,
      answer:
        "A 1-node self-loop (`node->next == node`); yes, Floyd's algorithm detects it",
      explanation:
        "In a 1-node self-loop, `slow` moves 1 step (to itself) and `fast` moves 2 steps (to itself), so `slow == fast` on the very first iteration.",
    },
    {
      id: "exp-ll-detect-cycle-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "If you modify a node's `visited` boolean flag during traversal to detect a cycle, what is a major drawback in production systems?",
      options: [
        "It takes O(n^2) time",
        "It mutates the list structure/nodes and is not thread-safe for concurrent readers",
        "It cannot detect cycles of odd length",
        "It requires a doubly linked list",
      ],
      correctOptionIndex: 1,
      answer:
        "It mutates the list structure/nodes and is not thread-safe for concurrent readers",
      explanation:
        "Adding/mutating a `visited` field alters node memory layout, requires a cleanup pass, and breaks read-only or concurrent access.",
    },
  ],

  "dsa-ll-floyd-cycle": [
    {
      id: "exp-ll-floyd-cycle-3",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "In Floyd's cycle-finding algorithm, once both `slow` (speed 1) and `fast` (speed 2) are inside a cycle of length `C`, what is the maximum number of steps before they meet?",
      options: ["C steps", "2C steps", "C^2 steps", "C / 2 steps"],
      correctOptionIndex: 0,
      answer: "C steps",
      explanation:
        "Each iteration decreases the clockwise distance from `fast` to `slow` by `2 - 1 = 1` modulo `C`. Since the initial gap is at most `C - 1`, they meet within at most `C - 1` (i.e., `<= C`) steps.",
    },
    {
      id: "exp-ll-floyd-cycle-4",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "Suppose a linked list has a non-cyclic prefix of length `L` and a cycle of length `C`. When `slow` and `fast` meet at distance `k` from the cycle entry, why does resetting one pointer to `head` and advancing both by 1 step make them meet at the cycle entry?",
      options: [
        "Because `L + k` is a multiple of `C`, so `L ≡ -k (mod C)`, meaning `L` steps from the meeting point reaches the cycle entry",
        "Because `L` is always equal to `C`",
        "Because `fast` always stops exactly at `L / 2`",
        "Because the meeting point is always the cycle entry itself",
      ],
      correctOptionIndex: 0,
      answer:
        "Because `L + k` is a multiple of `C`, so `L ≡ -k (mod C)`, meaning `L` steps from the meeting point reaches the cycle entry",
      explanation:
        "At meeting, `fast` has traveled `2(L + k) = L + k + mC`, so `L + k = mC`. Advancing `L` steps from the meeting point `k` lands at `k + L = mC ≡ 0 (mod C)`, which is the cycle start.",
    },
    {
      id: "exp-ll-floyd-cycle-5",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "A list has nodes `1 -> 2 -> 3 -> 4 -> 5`, with `5->next` pointing back to `3`. Both `slow` and `fast` start at `1`. At which node do they first meet?",
      options: ["Node 3", "Node 4", "Node 5", "Node 2"],
      correctOptionIndex: 1,
      answer: "Node 4",
      explanation:
        "Start: (slow=1, fast=1). Step 1: (2, 3). Step 2: (3, 5). Step 3: (4, 4) because 5->next is 3 and 3->next is 4. They first meet at Node 4.",
    },
    {
      id: "exp-ll-floyd-cycle-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "If `fast` is initialized to `head->next` instead of `head` (while `slow = head`) in Floyd's cycle-entry-finding algorithm, what happens when you later reset `slow = head` and advance both by 1?",
      options: [
        "They still meet at the exact cycle entry",
        "The invariant `L + k = mC` is off by 1, so they do NOT meet at the cycle entry unless adjusted",
        "They never meet during phase 1",
        "It only works for cycles of even length",
      ],
      correctOptionIndex: 1,
      answer:
        "The invariant `L + k = mC` is off by 1, so they do NOT meet at the cycle entry unless adjusted",
      explanation:
        "Starting `slow = head` and `fast = head` is required for `2 * dist(slow) = dist(fast)` to hold cleanly so phase 2 lands on the cycle entry.",
    },
  ],

  "dsa-ll-remove-cycle": [
    {
      id: "exp-ll-remove-cycle-3",
      type: "Scenario",
      difficulty: "Advanced",
      question:
        "In cycle removal, you find the cycle entry `entry` using Floyd's algorithm, then keep `p1 = entry` and `p2 = entry->next` advancing `p2` until `p2->next == p1`, and set `p2->next = NULL`. What edge case does this handle automatically that `while (p1->next != p2->next)` in phase 2 misses?",
      options: [
        "Empty list",
        "When the cycle spans the entire list (`entry == head`), so `p1` and `p2` meet at `head`",
        "When the list has 2 nodes with no cycle",
        "When node values are negative",
      ],
      correctOptionIndex: 1,
      answer:
        "When the cycle spans the entire list (`entry == head`), so `p1` and `p2` meet at `head`",
      explanation:
        "If the tail connects directly back to `head`, phase 2 meets at `head` immediately without `p1` and `p2` ever being distinct before `head`. Finding the node whose `next == entry` handles this cleanly.",
    },
    {
      id: "exp-ll-remove-cycle-4",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "In the list `1 -> 2 -> 3 -> 4 -> 2` (tail `4` points to `2`), which pointer must be set to `NULL` to remove the cycle without losing any nodes?",
      options: [
        "`1->next = NULL`",
        "`2->next = NULL`",
        "`3->next = NULL`",
        "`4->next = NULL`",
      ],
      correctOptionIndex: 3,
      answer: "`4->next = NULL`",
      explanation:
        "Node `4` is the last node in the cycle before looping back to the entry `2`. Setting `4->next = NULL` restores `1 -> 2 -> 3 -> 4 -> NULL`.",
    },
    {
      id: "exp-ll-remove-cycle-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What are the time and auxiliary space complexities of Floyd-based cycle detection and removal on a list of `n` nodes?",
      options: [
        "Time O(n^2), Space O(1)",
        "Time O(n), Space O(n)",
        "Time O(n), Space O(1)",
        "Time O(n log n), Space O(1)",
      ],
      correctOptionIndex: 2,
      answer: "Time O(n), Space O(1)",
      explanation:
        "Detecting the meeting point, locating the cycle start, and finding the tail node before the cycle start each take O(n) time and O(1) extra space.",
    },
    {
      id: "exp-ll-remove-cycle-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "Suppose a cycle-removal function skips checking whether `fast == NULL || fast->next == NULL` after the detection loop and proceeds directly to phase 2. What happens on an acyclic list?",
      options: [
        "It returns the list unchanged",
        "It dereferences `NULL` or loops infinitely trying to find a cycle entry that does not exist",
        "It reverses the list",
        "It deletes the tail node",
      ],
      correctOptionIndex: 1,
      answer:
        "It dereferences `NULL` or loops infinitely trying to find a cycle entry that does not exist",
      explanation:
        "If no cycle exists (`slow != fast` when `fast` reaches `NULL`), phase 2 must not run; the function should return immediately.",
    },
  ],

  "dsa-ll-doubly": [
    {
      id: "exp-ll-doubly-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "How many pointer fields are updated when inserting a new node between two existing adjacent nodes `A` and `B` in a doubly linked list?",
      options: ["2", "3", "4", "6"],
      correctOptionIndex: 2,
      answer: "4",
      explanation:
        "`newNode->prev = A`, `newNode->next = B`, `A->next = newNode`, and `B->prev = newNode` — 4 pointer updates.",
    },
    {
      id: "exp-ll-doubly-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "When deleting an arbitrary node `del` (given only a pointer to `del`) from a doubly linked list, which check is missing if the code unconditionally runs `del->prev->next = del->next;`?",
      options: [
        "Checking if `del == head` (i.e., `del->prev == NULL`)",
        "Checking if `del->data == 0`",
        "Checking if the list has an even number of nodes",
        "Checking if `del->next` has a `prev` field",
      ],
      correctOptionIndex: 0,
      answer: "Checking if `del == head` (i.e., `del->prev == NULL`)",
      explanation:
        "If `del` is the head node, `del->prev` is `NULL`, so `del->prev->next` crashes. You must update `head = del->next` when `del->prev == NULL`.",
    },
    {
      id: "exp-ll-doubly-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "Why is a doubly linked list (paired with a hash map) preferred over a singly linked list for implementing an O(1) LRU Cache?",
      options: [
        "Doubly linked lists use less memory per node",
        "Moving or evicting an arbitrary node given its map pointer requires updating its predecessor in O(1), which needs `prev`",
        "Hash maps cannot store pointers to singly linked list nodes",
        "Singly linked lists cannot insert at `head` in O(1)",
      ],
      correctOptionIndex: 1,
      answer:
        "Moving or evicting an arbitrary node given its map pointer requires updating its predecessor in O(1), which needs `prev`",
      explanation:
        "When a key is accessed in an LRU cache, its node must be detached from the middle in O(1) and moved to the front, which requires `node->prev`.",
    },
    {
      id: "exp-ll-doubly-6",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "In an XOR linked list (a memory-efficient doubly linked list), each node stores `npx = addr(prev) ^ addr(next)`. How many pointer fields does each node store, and what is a key limitation?",
      options: [
        "1 pointer-sized field; it cannot be traversed in reverse",
        "1 pointer-sized field; you cannot traverse from an arbitrary single node pointer without knowing either `prev` or `next`",
        "2 pointer-sized fields; it only works in Java",
        "0 pointer fields; it uses array indices",
      ],
      correctOptionIndex: 1,
      answer:
        "1 pointer-sized field; you cannot traverse from an arbitrary single node pointer without knowing either `prev` or `next`",
      explanation:
        "XORing `npx` with the previous node's address yields the next address (and vice versa), saving one pointer per node, but starting from an isolated middle node alone is impossible.",
    },
  ],

  "dsa-ll-circular": [
    {
      id: "exp-ll-circular-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In a singly circular linked list, maintaining a single pointer to `tail` (instead of `head`) allows O(1) insertion at:",
      options: [
        "Only the front",
        "Only the end",
        "Both the front (`tail->next`) and the end (via `tail`)",
        "Neither; both take O(n)",
      ],
      correctOptionIndex: 2,
      answer: "Both the front (`tail->next`) and the end (via `tail`)",
      explanation:
        "Because `tail->next` is `head`, having just `tail` gives O(1) access to both ends, enabling O(1) `insertBegin` and O(1) `insertEnd`.",
    },
    {
      id: "exp-ll-circular-4",
      type: "Debugging",
      difficulty: "Beginner",
      question:
        "What happens if you traverse a non-empty circular linked list using `while (curr != NULL) { curr = curr->next; }`?",
      options: [
        "It traverses each node exactly once",
        "It enters an infinite loop because no node has `next == NULL`",
        "It stops at the tail node",
        "It throws a compile-time error",
      ],
      correctOptionIndex: 1,
      answer: "It enters an infinite loop because no node has `next == NULL`",
      explanation:
        "In a circular linked list, `tail->next == head`, so `curr` never becomes `NULL`. Traversal should use a `do { ... } while (curr != head);` loop.",
    },
    {
      id: "exp-ll-circular-5",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "Which OS/systems problem is naturally modeled by a circular linked list?",
      options: [
        "Depth-First Search recursion stack",
        "Round-Robin CPU time-slice scheduling",
        "Binary search on static tables",
        "Evaluating postfix arithmetic expressions",
      ],
      correctOptionIndex: 1,
      answer: "Round-Robin CPU time-slice scheduling",
      explanation:
        "Round-Robin scheduling cycles repeatedly through ready processes in order, wrapping from the last process back to the first.",
    },
    {
      id: "exp-ll-circular-6",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "A circular singly linked list has 1 node `X` (`X->next == X`). What must `tail` become after deleting `X`?",
      options: [
        "`tail = X`",
        "`tail = NULL`",
        "`tail = X->next`",
        "The list cannot have 1 node",
      ],
      correctOptionIndex: 1,
      answer: "`tail = NULL`",
      explanation:
        "If `tail->next == tail`, there is only 1 node; after freeing it, `tail` must be set to `NULL` to avoid a dangling pointer.",
    },
  ],

  "dsa-ll-circular-doubly": [
    {
      id: "exp-ll-circular-doubly-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In a non-empty circular doubly linked list with `head`, how do you access the last node in O(1) time without a separate `tail` pointer?",
      options: [
        "`head->next`",
        "`head->prev`",
        "`head->next->prev`",
        "It requires O(n) traversal",
      ],
      correctOptionIndex: 1,
      answer: "`head->prev`",
      explanation:
        "In a circular doubly linked list, `head->prev` points directly to the tail node, and `tail->next` points to `head`.",
    },
    {
      id: "exp-ll-circular-doubly-4",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "In a circular doubly linked list containing `n >= 1` nodes, how many pointer fields (`next` or `prev`) are `NULL`?",
      options: ["0", "1", "2", "n"],
      correctOptionIndex: 0,
      answer: "0",
      explanation:
        "Every node's `next` and `prev` points to a valid node (pointing to itself when `n = 1`), so zero pointers are `NULL`.",
    },
    {
      id: "exp-ll-circular-doubly-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which of the following operations CANNOT be performed in O(1) worst-case time on a circular doubly linked list?",
      options: [
        "Insert at front",
        "Delete at end",
        "Concatenate two circular doubly linked lists",
        "Find the k-th element by index",
      ],
      correctOptionIndex: 3,
      answer: "Find the k-th element by index",
      explanation:
        "Front/end insertion, deletion, and concatenating two circular doubly linked lists are all O(1) pointer operations, whereas index lookup still requires O(min(k, n - k)) = O(n) traversal.",
    },
    {
      id: "exp-ll-circular-doubly-6",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "In a 1-node circular doubly linked list containing node `A`, what are `A->next` and `A->prev`?",
      options: [
        "`A->next == NULL` and `A->prev == NULL`",
        "`A->next == A` and `A->prev == A`",
        "`A->next == A` and `A->prev == NULL`",
        "`A->next == NULL` and `A->prev == A`",
      ],
      correctOptionIndex: 1,
      answer: "`A->next == A` and `A->prev == A`",
      explanation:
        "When there is a single node `A`, `A` is both `head` and `tail`, so both `A->next` and `A->prev` point to `A` itself.",
    },
  ],

  "dsa-ll-merge-sorted": [
    {
      id: "exp-ll-merge-sorted-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What are the time and auxiliary space complexities of the iterative in-place merge of two sorted singly linked lists of lengths `m` and `n`?",
      options: [
        "Time O(m + n), Space O(1)",
        "Time O(m + n), Space O(m + n)",
        "Time O(m * n), Space O(1)",
        "Time O((m + n) log(m + n)), Space O(1)",
      ],
      correctOptionIndex: 0,
      answer: "Time O(m + n), Space O(1)",
      explanation:
        "Each node is visited and relinked at most once using a dummy head and a `tail` pointer, taking O(m + n) time and O(1) extra space.",
    },
    {
      id: "exp-ll-merge-sorted-4",
      type: "Code-Tracing",
      difficulty: "Beginner",
      question:
        "Merging `L1: 1 -> 4 -> 6 -> NULL` and `L2: 2 -> 3 -> 5 -> NULL` using a dummy node: after attaching `1, 2, 3, 4, 5` and exhausting `L2`, how is `6` handled?",
      options: [
        "Looping over `L1` one node at a time is mandatory",
        "`tail->next = L1` attaches the entire remaining suffix of `L1` in O(1)",
        "`6` is discarded because `L2` is empty",
        "`L1` must be reversed first",
      ],
      correctOptionIndex: 1,
      answer:
        "`tail->next = L1` attaches the entire remaining suffix of `L1` in O(1)",
      explanation:
        "Since `L1` is already sorted and linked, once `L2` becomes `NULL`, setting `tail->next = L1` appends all remaining nodes of `L1` in O(1) time.",
    },
    {
      id: "exp-ll-merge-sorted-5",
      type: "Multi-Concept",
      difficulty: "Intermediate",
      question:
        "Why is Merge Sort preferred over Quick Sort for sorting a singly linked list?",
      options: [
        "Merge Sort takes O(1) auxiliary space on linked lists (iteratively) or O(log n) recursively without needing random access, while Quick Sort relies on efficient random access/backward pointers",
        "Merge Sort runs in O(n) time on linked lists",
        "Quick Sort cannot sort integers in a linked list",
        "Merge Sort does not require splitting the list",
      ],
      correctOptionIndex: 0,
      answer:
        "Merge Sort takes O(1) auxiliary space on linked lists (iteratively) or O(log n) recursively without needing random access, while Quick Sort relies on efficient random access/backward pointers",
      explanation:
        "Merge Sort on linked lists merges in O(1) extra space (unlike arrays which need O(n) auxiliary buffer) and only needs sequential access.",
    },
    {
      id: "exp-ll-merge-sorted-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "What is the time complexity of merging `k` sorted singly linked lists containing a total of `N` nodes using a min-heap (or divide-and-conquer pairwise merging)?",
      options: ["O(N * k)", "O(N log k)", "O(k log N)", "O(N + k)"],
      correctOptionIndex: 1,
      answer: "O(N log k)",
      explanation:
        "Maintaining a min-heap of size `k` (or merging pairs in a tournament tree of depth `log k`) processes each of the `N` nodes in O(log k) time, totaling O(N log k).",
    },
  ],

  "dsa-ll-intersection": [
    {
      id: "exp-ll-intersection-3",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "In the two-pointer switching algorithm (`pA = (pA ? pA->next : headB); pB = (pB ? pB->next : headA);`), List A has 2 unique nodes + 3 shared nodes, and List B has 4 unique nodes + 3 shared nodes. After how many steps from the start do `pA` and `pB` meet at the intersection node?",
      options: ["6 steps", "8 steps", "10 steps", "12 steps"],
      correctOptionIndex: 2,
      answer: "10 steps",
      explanation:
        "`pA` takes 5 steps to reach `NULL`, 1 step to switch to `headB`, and 4 steps to reach the intersection (`5 + 1 + 4 = 10` iterations). Meanwhile `pB` takes `7 + 1 + 2 = 10` iterations, meeting `pA` at the intersection node.",
    },
    {
      id: "exp-ll-intersection-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "What happens in the two-pointer switching algorithm (`pA = pA ? pA->next : headB`) when List A (length `m`) and List B (length `n`) do NOT intersect?",
      options: [
        "It enters an infinite loop",
        "Both `pA` and `pB` become `NULL` simultaneously after `m + n` advances, terminating cleanly and returning `NULL`",
        "It returns `headA`",
        "It crashes with a segmentation fault",
      ],
      correctOptionIndex: 1,
      answer:
        "Both `pA` and `pB` become `NULL` simultaneously after `m + n` advances, terminating cleanly and returning `NULL`",
      explanation:
        "After traversing `m + n` nodes (A then B for `pA`, B then A for `pB`), both pointers reach `NULL` at the exact same step, so `pA == pB == NULL` ends the loop.",
    },
    {
      id: "exp-ll-intersection-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Two singly linked lists intersect at a node `X` in a Y-shaped topology. What must be true about all nodes after `X`?",
      options: [
        "They can diverge again at a later node",
        "They are shared identically by both lists all the way to the tail",
        "Only their data values are equal, not their memory addresses",
        "List A and List B must have the exact same total length",
      ],
      correctOptionIndex: 1,
      answer:
        "They are shared identically by both lists all the way to the tail",
      explanation:
        "Each node in a singly linked list has only one `next` pointer, so once two lists merge at `X`, they share the exact same suffix to `NULL`.",
    },
    {
      id: "exp-ll-intersection-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Compare the length-difference method vs. the two-pointer switching method for finding the Y-intersection of two singly linked lists of lengths `m` and `n`.",
      options: [
        "Both run in O(m + n) time and O(1) space",
        "Length-difference is O(m * n) time; switching is O(m + n) time",
        "Switching requires O(m) extra space; length-difference uses O(1) space",
        "Length-difference fails if `m == n`",
      ],
      correctOptionIndex: 0,
      answer: "Both run in O(m + n) time and O(1) space",
      explanation:
        "Both approaches use O(1) auxiliary space and O(m + n) time; the switching method avoids explicitly computing `|m - n|`.",
    },
  ],
};
