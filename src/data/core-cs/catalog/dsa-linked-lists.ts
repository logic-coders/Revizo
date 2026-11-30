import { CoreCSTopic } from "@/types/core-cs";

export const DSA_LINKED_LISTS_TOPICS: CoreCSTopic[] = [
  {
    id: "dsa-t-linked-lists",
    title: "Linked Lists & Pointer Algorithms",
    moduleId: "dsa-mod-linked-lists",
    moduleTitle: "Module 2 · Linked Lists",
    summary:
      "Dynamic heap-allocated node chains, singly/doubly/circular topologies, insertion and deletion pointer rewiring, in-place reversal, fast/slow pointer algorithms, Floyd's cycle detection and removal, sorted merging, and Y-intersection detection.",
    concepts: [
      // 1. Introduction to Linked Lists
      {
        id: "dsa-ll-intro",
        title: "Introduction to Linked Lists",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Linked List Foundations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Linked List** is a linear data structure where elements are stored in **non-contiguous heap-allocated nodes**, connected sequentially through explicit memory pointers (references) rather than physical adjacency.",
        whyItExists:
          "Static arrays cannot grow in place and require $O(n)$ element shifts for front or middle edits. Linked lists eliminate contiguous allocation and element shifting entirely—allowing dynamic growth node-by-node and $O(1)$ splicing once a node pointer is known.",
        howItWorks:
          "- **Heap Nodes**: Each element is allocated independently on the heap (`new Node(val)`), so nodes may reside at arbitrary scattered memory addresses.\n\n- **Pointer Chaining**: Each node holds at least one link (`next`) storing the address of its successor; the final node points to `nullptr` / `null`.\n\n- **Sequential Access**: Because there is no `Base + i * w` arithmetic, reaching the $k$-th node requires following $k$ `next` pointers starting from `head`.",
        keyDetails: [
          "**No Pre-Allocation Needed**: Memory grows one node at a time without ever hitting capacity or triggering $O(n)$ resize copies.",
          "**Zero Random Access**: Accessing index `i` takes $O(i)$ linear traversal, not $O(1)$.",
          "**Pointer Overhead**: Every node pays an extra 8 bytes (on 64-bit systems) per pointer plus allocator alignment padding."
        ],
        workedExample: {
          title: "4-Node Chain Across Scattered Heap Addresses",
          scenario:
            "Store `[12, 24, 36, 48]` in four heap nodes allocated at `0x4010`, `0x7A20`, `0x2190`, and `0x9B40`.",
          expectedOutcome:
            "`head = 0x4010` chains `0x4010 -> 0x7A20 -> 0x2190 -> 0x9B40 -> null`, preserving logical order `[12, 24, 36, 48]` despite scattered RAM."
        },
        visual: {
          title: "Non-Contiguous Heap Nodes Chained by Pointers",
          caption: "Logical sequence 12 -> 24 -> 36 -> 48 stays intact even though heap addresses are non-sequential.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "12", subLabel: "0x4010 (head)", highlight: true },
              { value: "24", subLabel: "0x7A20" },
              { value: "36", subLabel: "0x2190" },
              { value: "48", subLabel: "0x9B40 -> null" }
            ]
          },
          components: [
            { label: "Node Payload", desc: "Stores the element value (e.g., 12)." },
            { label: "Next Link", desc: "Stores the heap address of the next node (e.g., 0x7A20), or null at tail." }
          ],
          walkthroughSteps: [
            "head points to the first node at 0x4010 holding data 12.",
            "Following 0x4010.next jumps to 0x7A20 (24), then 0x2190 (36), then 0x9B40 (48).",
            "0x9B40.next == null signals end-of-list."
          ]
        },
        examples: [
          {
            title: "Creating and Linking Nodes in C++",
            description: "Allocates 3 nodes on the heap, links them, prints values, and frees memory.",
            language: "cpp",
            code: `#include <iostream>
struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};
int main() {
    Node* head = new Node(12);
    head->next = new Node(24);
    head->next->next = new Node(36);
    for (Node* p = head; p != nullptr; p = p->next) {
        std::cout << p->data << " -> ";
    }
    std::cout << "null\\n";
    while (head) { Node* tmp = head; head = head->next; delete tmp; }
}`,
            output: `12 -> 24 -> 36 -> null`
          },
          {
            title: "Creating and Traversing Nodes in Java",
            description: "Links 3 heap `Node` objects using object references.",
            language: "java",
            code: `public class LinkedListIntro {
    static class Node {
        int data; Node next;
        Node(int d) { data = d; }
    }
    public static void main(String[] args) {
        Node head = new Node(12);
        head.next = new Node(24);
        head.next.next = new Node(36);
        for (Node cur = head; cur != null; cur = cur.next) {
            System.out.print(cur.data + " -> ");
        }
        System.out.println("null");
    }
}`,
            output: `12 -> 24 -> 36 -> null`
          }
        ],
        complexity: {
          timeBest: "O(1) head insert/delete",
          timeAverage: "O(n) search / index access",
          timeWorst: "O(n) search / index access",
          space: "O(n)",
          notes: "Space includes 1 or 2 pointer words per node."
        },
        prosCons: {
          advantages: [
            "Dynamic size with zero resize-and-copy stalls.",
            "O(1) insertion/deletion at head or after any known node pointer."
          ],
          disadvantages: [
            "No O(1) random access (`get(i)` is O(n)).",
            "Poor CPU cache locality and extra pointer memory per element."
          ],
          useCases: [
            "Adjacency lists, LRU caches, OS kernel task queues, and polynomial arithmetic."
          ]
        },
        examPoints: [
          "Linked lists do NOT support $O(\\log n)$ binary search even when sorted, because jumping to the midpoint takes $O(n)$ steps.",
          "Deleting a linked list in C++ requires saving `next` BEFORE `delete curr`—calling `curr = curr->next` after `delete curr` is a use-after-free bug!"
        ],
        relatedConceptIds: ["dsa-ll-node-structure", "dsa-ll-singly", "dsa-arr-vs-linked-list"],
        quickRevision: [
          {
            id: "qr-ll-intro-1",
            type: "Conceptual",
            question: "Why can't linked lists provide O(1) indexed access like `list[5]`?",
            answer: "Nodes are scattered in non-contiguous heap memory, so address arithmetic (Base + i * w) does not apply.",
            explanation: "You must follow i pointer hops sequentially from `head` in O(i) time."
          },
          {
            id: "qr-ll-intro-2",
            type: "Output-Based",
            question: "What bug exists in `while (head) { delete head; head = head->next; }` in C++?",
            codeSnippet: {
              language: "cpp",
              code: `while (head) {
    delete head;
    head = head->next;
}`
            },
            answer: "Use-after-free undefined behavior.",
            explanation: "`head` is freed before reading `head->next`. Always save `Node* nxt = head->next;` before `delete head;`."
          }
        ]
      },

      // 2. Node Structure — data + next
      {
        id: "dsa-ll-node-structure",
        title: "Node Structure — data + next",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Linked List Foundations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Node** is the fundamental self-referential building block of a linked list, bundling a payload field (`data`) with one or more link pointers (`next`, and optionally `prev`) pointing to instances of the exact same node type.",
        whyItExists:
          "Since a linked list cannot rely on adjacent memory addresses to identify the next element, each node must embed both its own value and the routing pointer to its neighbor.",
        howItWorks:
          "- **Self-Referential Struct/Class**: In C/C++, `struct Node { int data; Node* next; };` compiles because `Node*` has a known fixed pointer size (8 bytes on 64-bit), whereas embedding `Node next;` by value would cause infinite size recursion.\n\n- **Memory Alignment & Padding**: On a 64-bit CPU, a 4-byte `int data` followed by an 8-byte `Node* next` gets **4 bytes of alignment padding** between them, making `sizeof(Node) == 16` bytes!\n\n- **Constructor Hygiene**: Always initialize `next = nullptr` (`null` in Java) in the constructor so tail links never dangle.",
        keyDetails: [
          "**Pointer, Not Value**: A struct cannot contain itself by value (`Node next;`), only a pointer/reference (`Node* next;`).",
          "**64-Bit Struct Padding**: `sizeof(Node)` for `{int data; Node* next;}` is 16 bytes (4 + 4 pad + 8), NOT 12.",
          "**Genericity**: Using `template <typename T>` (C++) or `class Node<T>` (Java) lets nodes hold any payload type."
        ],
        workedExample: {
          title: "64-Bit Memory Layout of struct Node",
          scenario:
            "Allocate `Node* p = new Node(42);` at heap address `0x5000` on a 64-bit machine (`sizeof(int)=4`, `sizeof(Node*)=8`).",
          expectedOutcome:
            "`data = 42` sits at `0x5000..0x5003`, `0x5004..0x5007` is alignment padding, and `next = nullptr` occupies `0x5008..0x500F` (total 16 bytes)."
        },
        visual: {
          title: "Anatomy of a 16-Byte Singly Linked Node at 0x5000",
          caption: "Every node splits into payload (data) and link (next) aligned to 8-byte pointer boundaries.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "+0..+3", value: "data = 42", address: "0x5000", highlight: "success" },
              { index: "+4..+7", value: "padding (4B)", address: "0x5004", highlight: "dim" },
              { index: "+8..+15", value: "next = null", address: "0x5008", highlight: "accent" }
            ],
            pointers: [{ label: "Node* p", cellIndex: 0, color: "success" }],
            bracket: { from: 0, to: 2, label: "sizeof(Node) = 16 bytes (64-bit)" }
          },
          components: [
            { label: "data (4B)", desc: "Payload integer stored at offset +0." },
            { label: "padding (4B)", desc: "Compiler-inserted bytes so 8-byte pointer aligns at offset +8." },
            { label: "next (8B)", desc: "Address of successor node, initialized to nullptr." }
          ],
          walkthroughSteps: [
            "Allocate 16 bytes on the heap at 0x5000.",
            "Write payload 42 into bytes 0x5000..0x5003.",
            "Initialize bytes 0x5008..0x500F (`next`) to 0 (nullptr)."
          ]
        },
        examples: [
          {
            title: "Self-Referential Node Struct & Padding in C++",
            description: "Inspects `sizeof(Node)` and field offsets using `offsetof`.",
            language: "cpp",
            code: `#include <iostream>
#include <cstddef>
struct Node {
    int data;
    Node* next;
    Node(int x) : data(x), next(nullptr) {}
};
int main() {
    Node* p = new Node(42);
    std::cout << "sizeof(Node)=" << sizeof(Node)
              << ", offset(next)=" << offsetof(Node, next)
              << ", data=" << p->data << "\\n";
    delete p;
}`,
            output: `sizeof(Node)=16, offset(next)=8, data=42`
          },
          {
            title: "Generic Node Class in Java",
            description: "Parameterizes node payload with `<T>` and initializes `next` to `null`.",
            language: "java",
            code: `public class NodeDemo {
    static class Node<T> {
        T data;
        Node<T> next;
        Node(T data) { this.data = data; this.next = null; }
    }
    public static void main(String[] args) {
        Node<Integer> n = new Node<>(42);
        System.out.println("data=" + n.data + ", next=" + n.next);
    }
}`,
            output: `data=42, next=null`
          }
        ],
        complexity: {
          timeBest: "O(1) node allocation",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1) per node",
          notes: "64-bit systems use 16 bytes per `int` singly node (+ heap allocator metadata)."
        },
        prosCons: {
          advantages: [
            "Uniform node layout allows arbitrary runtime chaining.",
            "Constructor initialization prevents uninitialized garbage `next` pointers."
          ],
          disadvantages: [
            "Self-referential struct padding wastes 4 bytes per `int` node on 64-bit architectures."
          ],
          useCases: [
            "Singly lists, stacks/queues via linked nodes, and hash table separate chaining buckets."
          ]
        },
        examPoints: [
          "Why does `struct Node { int d; struct Node n; };` fail to compile in C/C++? Because a struct cannot embed an incomplete/infinite copy of itself—it MUST be `struct Node* n;`.",
          "In C, remember the `struct` keyword inside the body (`struct Node* next;`) if `typedef` hasn't completed yet."
        ],
        relatedConceptIds: ["dsa-ll-intro", "dsa-ll-head-tail", "dsa-ll-doubly"],
        quickRevision: [
          {
            id: "qr-ll-node-1",
            type: "Technical",
            question: "Why does `struct Node { int data; Node next; };` cause a compile error in C++?",
            answer: "A type cannot contain an instance of itself by value because its size would be infinite.",
            explanation: "Replacing `Node next;` with `Node* next;` fixes it since pointers always have fixed size (4 or 8 bytes)."
          },
          {
            id: "qr-ll-node-2",
            type: "Technical",
            question: "On a 64-bit platform (4-byte `int`, 8-byte pointer), why is `sizeof(Node)` equal to 16 bytes instead of 12?",
            answer: "4 bytes of alignment padding are inserted after `int data` so `Node* next` is 8-byte aligned.",
            explanation: "CPU memory alignment rules require 8-byte pointers to sit at addresses divisible by 8."
          }
        ]
      },

      // 3. Head and Tail Pointers
      {
        id: "dsa-ll-head-tail",
        title: "Head and Tail Pointers",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Linked List Foundations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**`head`** and **`tail`** are external entry-point pointers (not nodes themselves) storing the addresses of the first and last nodes of a linked list, respectively, with both set to `null` when the list is empty.",
        whyItExists:
          "Because linked lists only link forward, losing `head` permanently leaks/orphans the entire list. Maintaining an optional `tail` pointer turns end-insertion (`append`) from $O(n)$ traversal into $O(1)$ direct linking.",
        howItWorks:
          "- **Empty List Invariant**: `head == null && tail == null`.\n\n- **Single-Node Invariant**: `head == tail && head != null` (both point to the same sole node!).\n\n- **Head Pointer Mutation Trap**: Never advance `head` itself during traversal (`head = head->next`), or you lose the front of the list! Always traverse with a temporary cursor `curr = head`.",
        keyDetails: [
          "**Head-Only vs Head+Tail**: Without `tail`, `insertEnd` takes $O(n)$. With `tail`, `insertEnd` takes $O(1)$, though `deleteEnd` in a singly list STILL takes $O(n)$ (because you need the *second-to-last* node).",
          "**Edge-Case Synchronization**: Inserting into an empty list or deleting the last remaining node must update **both** `head` and `tail`.",
          "**Dummy (Sentinel) Head**: Algorithms often create a temporary `dummy` node before `head` so empty/head updates follow the exact same pointer code as middle nodes."
        ],
        workedExample: {
          title: "State Transitions of head & tail Across Empty -> 1 Node -> 2 Nodes",
          scenario: "Start empty (`head=null, tail=null`), append `10`, then append `20`.",
          expectedOutcome:
            "After `10`: `head = tail = 0x100 (10)`. After `20`: `head = 0x100 (10)`, `tail = 0x200 (20)`."
        },
        visual: {
          title: "Head & Tail Pointers on [10 -> 20 -> 30]",
          caption: "head anchors entry at 0x100; tail anchors exit at 0x300 for O(1) append.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "10", subLabel: "0x100 ← head", highlight: true },
              { value: "20", subLabel: "0x200" },
              { value: "30", subLabel: "0x300 ← tail", highlight: true }
            ]
          },
          components: [
            { label: "head (0x100)", desc: "Entry pointer; null iff list is empty." },
            { label: "tail (0x300)", desc: "Last node pointer; tail.next is always null in non-circular lists." }
          ],
          walkthroughSteps: [
            "Empty state: head = null, tail = null.",
            "Append 10 (0x100): both head and tail point to 0x100.",
            "Append 20 (0x200) and 30 (0x300): link tail->next = newNode, then advance tail = newNode."
          ]
        },
        examples: [
          {
            title: "Head + Tail List Wrapper in C++",
            description: "Maintains `head` and `tail` invariants cleanly on empty-to-non-empty transitions.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
struct LinkedList {
    Node *head = nullptr, *tail = nullptr;
    void append(int x) {
        Node* n = new Node(x);
        if (!head) head = tail = n;
        else { tail->next = n; tail = n; }
    }
};
int main() {
    LinkedList ll;
    ll.append(10); ll.append(20); ll.append(30);
    std::cout << "head=" << ll.head->data << ", tail=" << ll.tail->data << "\\n";
}`,
            output: `head=10, tail=30`
          },
          {
            title: "Pass-by-Value Head Pitfall in Java",
            description: "Returning the new `head` when modifying `head` inside a static helper method.",
            language: "java",
            code: `public class HeadTailDemo {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node pushFront(Node head, int val) {
        Node n = new Node(val);
        n.next = head;
        return n; // must return updated head!
    }
    public static void main(String[] args) {
        Node head = null;
        head = pushFront(head, 20);
        head = pushFront(head, 10);
        System.out.println("head=" + head.data + ", next=" + head.next.data);
    }
}`,
            output: `head=10, next=20`
          }
        ],
        complexity: {
          timeBest: "O(1) append with tail",
          timeAverage: "O(1) head/tail access",
          timeWorst: "O(n) deleteEnd even with tail (singly)",
          space: "O(1) metadata",
          notes: "Only 2 pointers (`head`, `tail`) stored per list instance."
        },
        prosCons: {
          advantages: [
            "Tail pointer upgrades append/enqueue from O(n) to O(1).",
            "Allows O(1) empty and single-element checks (`head == null`, `head == tail`)."
          ],
          disadvantages: [
            "Every insert/delete must carefully keep `tail` synchronized on boundary cases."
          ],
          useCases: [
            "Implementing FIFO Queues (`enqueue` at `tail`, `dequeue` at `head`) in O(1)."
          ]
        },
        examPoints: [
          "Java passes object references *by value*! Reassigning `head = newNode` inside a helper method does NOT update the caller's `head` unless you return the new `head` or wrap it in a List object. In C++, use `Node*& head` or `Node** head`.",
          "Even WITH a `tail` pointer, deleting the last node in a *singly* linked list still takes $O(n)$ because you cannot step backward from `tail` to `tail->prev`."
        ],
        relatedConceptIds: ["dsa-ll-insert-end", "dsa-ll-delete-end", "dsa-ll-singly"],
        quickRevision: [
          {
            id: "qr-ll-ht-1",
            type: "Comparison",
            question: "Does maintaining a `tail` pointer make BOTH `insertEnd` and `deleteEnd` O(1) in a Singly Linked List?",
            answer: "No—`insertEnd` becomes O(1), but `deleteEnd` remains O(n).",
            explanation: "To unlink the last node, you must set `secondLast.next = null`, which requires walking from `head` in a singly list."
          },
          {
            id: "qr-ll-ht-2",
            type: "Technical",
            question: "What invariant holds when a non-empty linked list has `head == tail` (and `head != null`)?",
            answer: "The list contains exactly 1 node.",
            explanation: "Both head and tail point to that sole node; deleting it must reset both to null."
          }
        ]
      },

      // 4. Singly Linked List
      {
        id: "dsa-ll-singly",
        title: "Singly Linked List",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Linked List Foundations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Singly Linked List (SLL)** is a unidirectional chain of nodes where each node contains `data` and a single forward `next` pointer, ending when the last node's `next` is `null`.",
        whyItExists:
          "When traversal only moves forward (stacks, FIFO queues, hash-bucket chains, adjacency lists), storing a single `next` link saves half the pointer memory and half the pointer updates compared to a doubly linked list.",
        howItWorks:
          "- **Unidirectional Links**: You can move from node $u$ to $u.\\text{next}$ in $O(1)$, never backward.\n\n- **Predecessor Rule**: Inserting before or deleting a node at position $k$ requires stopping at its predecessor at position $k - 1$.\n\n- **Sentinel Null**: End of traversal is detected by `curr != null`.",
        keyDetails: [
          "**Minimum Pointer Overhead**: Only 1 link pointer per node (vs 2 in Doubly Linked List).",
          "**Stack & Queue Friendly**: Push/pop at `head` gives an $O(1)$ Stack; `head` + `tail` gives an $O(1)$ Queue.",
          "**No Reverse Walk**: Printing in reverse requires $O(n)$ recursion stack or temporary reversal."
        ],
        workedExample: {
          title: "Complete Singly Linked List Chain [5 -> 15 -> 25 -> 35]",
          scenario: "Traverse `[5, 15, 25, 35]` from `head` to `null` and count nodes.",
          expectedOutcome:
            "Starts at `head (5)`, hops `next` 3 times across `15 -> 25 -> 35`, hits `null` on the 4th hop, returning length `4`."
        },
        visual: {
          title: "Singly Linked List: Forward-Only Pointers",
          caption: "Each node points strictly forward; no backward links exist.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "5", subLabel: "head", highlight: true },
              { value: "15", subLabel: "0x1020" },
              { value: "25", subLabel: "0x1080" },
              { value: "35", subLabel: "tail -> null" }
            ]
          },
          components: [
            { label: "Forward Links", desc: "Every arrow points left-to-right only." },
            { label: "Null Terminator", desc: "Node 35 holds next = null to halt traversal." }
          ],
          walkthroughSteps: [
            "Start cursor curr = head (node 5).",
            "Advance curr = curr.next repeatedly: 5 -> 15 -> 25 -> 35.",
            "Stop loop when curr == null; total nodes visited = 4."
          ]
        },
        examples: [
          {
            title: "Singly Linked List Length & Print in C++",
            description: "Encapsulates SLL traversal and proper destructor cleanup.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int v) : data(v), next(nullptr) {} };
int length(Node* head) {
    int cnt = 0;
    for (Node* c = head; c; c = c->next) ++cnt;
    return cnt;
}
int main() {
    Node* h = new Node(5);
    h->next = new Node(15);
    h->next->next = new Node(25);
    std::cout << "Length = " << length(h) << "\\n";
}`,
            output: `Length = 3`
          },
          {
            title: "Singly Linked List Traversal in Java",
            description: "Builds and prints a 4-node SLL.",
            language: "java",
            code: `public class SinglyListDemo {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    public static void main(String[] args) {
        Node head = new Node(5);
        head.next = new Node(15);
        head.next.next = new Node(25);
        head.next.next.next = new Node(35);
        int count = 0;
        for (Node c = head; c != null; c = c.next) count++;
        System.out.println("Length = " + count);
    }
}`,
            output: `Length = 4`
          }
        ],
        complexity: {
          timeBest: "O(1) insert/delete at head",
          timeAverage: "O(n) search / tail delete",
          timeWorst: "O(n)",
          space: "O(n)",
          notes: "Half the pointer overhead of a Doubly Linked List."
        },
        prosCons: {
          advantages: [
            "Simpler pointer wiring and lower memory per node than doubly linked lists.",
            "O(1) insertion and deletion at the head."
          ],
          disadvantages: [
            "Cannot traverse backward.",
            "Deleting an arbitrary node `p` requires its predecessor (unless using the copy-next trick on non-tail nodes)."
          ],
          useCases: [
            "Linked stacks, linked queues, separate-chaining hash maps, and sparse polynomial lists."
          ]
        },
        examPoints: [
          "Can you delete a *non-tail* node `p` in O(1) without knowing `head` or `prev`? Yes: copy `p->next->data` into `p->data`, then bypass and free `p->next`! (Fails if `p` is the tail node.)",
          "Forward-only structure means `deleteEnd` is always O(n) even with a `tail` pointer."
        ],
        relatedConceptIds: ["dsa-ll-doubly", "dsa-ll-circular", "dsa-ll-insert-begin"],
        quickRevision: [
          {
            id: "qr-ll-sll-1",
            type: "Scenario",
            question: "Given ONLY a pointer to middle node `p` (not head, not tail) in a Singly Linked List, how do you delete `p` in O(1)?",
            answer: "Copy `p.next.data` into `p.data`, then set `p.next = p.next.next` (and free old `p.next`).",
            explanation: "Since you can't update `prev.next`, you masquerade `p` as its successor and unlink the successor instead."
          },
          {
            id: "qr-ll-sll-2",
            type: "Comparison",
            question: "When should you pick a Singly Linked List over a Doubly Linked List?",
            answer: "When you only need forward traversal or head/tail queue ops and want minimal memory per node.",
            explanation: "SLL saves 1 pointer per node and cuts pointer assignments in half."
          }
        ]
      },

      // 5. Insertion at Beginning
      {
        id: "dsa-ll-insert-begin",
        title: "Insertion at Beginning",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Singly Linked List Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Insertion at Beginning** (`pushFront`) prepends a new node before the current `head` in **$O(1)$ time** by pointing `newNode.next` to `head` and then reassigning `head = newNode`.",
        whyItExists:
          "Unlike an array—where inserting at index `0` shifts all $n$ elements—a linked list prepends in constant $O(1)$ time with two pointer assignments, making it the backbone of linked stacks and adjacency-list edge insertion.",
        howItWorks:
          "- **Step 1 (Allocate)**: Create `newNode = new Node(val)`.\n\n- **Step 2 (Link Forward)**: Set `newNode.next = head` (works seamlessly even if `head == null`!).\n\n- **Step 3 (Move Head)**: Set `head = newNode` (and if `tail == null`, set `tail = newNode`).",
        keyDetails: [
          "**Pointer Order Is Critical**: Writing `head = newNode` BEFORE `newNode.next = head` creates a self-loop (`newNode.next = newNode`) and leaks the entire rest of the list!",
          "**Empty List Safe**: When `head == null`, `newNode.next = null` and `head = newNode` works without an extra `if` (unless maintaining `tail`).",
          "**Always O(1)**: Independent of whether the list holds 2 nodes or 2 million nodes."
        ],
        workedExample: {
          title: "Insert 5 at Beginning of [10 -> 20 -> 30]",
          scenario: "Prepend `5` (`0x090`) to list `[10 (0x100) -> 20 (0x200) -> 30 (0x300)]`.",
          expectedOutcome:
            "Set `0x090.next = 0x100`, then `head = 0x090`. New list: `[5 -> 10 -> 20 -> 30]`."
        },
        visual: {
          title: "Prepending 5 Before Head [10 -> 20 -> 30]",
          caption: "Link newNode.next to old head FIRST, then update head to newNode.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "5", subLabel: "new head (0x090)", highlight: true },
              { value: "10", subLabel: "old head (0x100)" },
              { value: "20", subLabel: "0x200" },
              { value: "30", subLabel: "0x300 -> null" }
            ]
          },
          components: [
            { label: "1. newNode.next = head", desc: "Connects 5 (0x090) to 10 (0x100) before moving head." },
            { label: "2. head = newNode", desc: "Advances entry pointer to 0x090 in O(1)." }
          ],
          walkthroughSteps: [
            "Allocate newNode(5) at 0x090.",
            "Set newNode.next = head (0x100) so the chain 10 -> 20 -> 30 is preserved.",
            "Update head = 0x090; list becomes 5 -> 10 -> 20 -> 30."
          ]
        },
        examples: [
          {
            title: "pushFront Using Reference-to-Pointer in C++",
            description: "Updates caller's `head` directly via `Node*&`.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
void insertBegin(Node*& head, int val) {
    Node* n = new Node(val);
    n->next = head;
    head = n;
}
int main() {
    Node* head = nullptr;
    insertBegin(head, 30);
    insertBegin(head, 20);
    insertBegin(head, 10);
    insertBegin(head, 5);
    for (Node* c = head; c; c = c->next) std::cout << c->data << " ";
}`,
            output: `5 10 20 30 `
          },
          {
            title: "Insert at Beginning in Java",
            description: "Returns updated `head` reference after prepending.",
            language: "java",
            code: `public class InsertBegin {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node insertBegin(Node head, int val) {
        Node n = new Node(val);
        n.next = head;
        return n;
    }
    public static void main(String[] args) {
        Node head = new Node(10);
        head.next = new Node(20);
        head = insertBegin(head, 5);
        for (Node c = head; c != null; c = c.next) System.out.print(c.data + " ");
    }
}`,
            output: `5 10 20 `
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1) auxiliary",
          notes: "Only 1 allocation and 2 pointer assignments."
        },
        prosCons: {
          advantages: [
            "Strictly O(1) regardless of list length—beats array's O(n) front insertion.",
            "Naturally reverses input order when building a list via repeated `pushFront`."
          ],
          disadvantages: [
            "Forgetting to pass `head` by reference (`Node*&`) or return it in Java silently drops the new node."
          ],
          useCases: [
            "Linked Stack `push()`, graph adjacency list edge insertion."
          ]
        },
        examPoints: [
          "Reversing insertion order: inserting `1, 2, 3` one by one at the beginning produces `3 -> 2 -> 1`.",
          "Pointer assignment order: ALWAYS `n->next = head` first, then `head = n`."
        ],
        relatedConceptIds: ["dsa-ll-insert-end", "dsa-ll-delete-begin", "dsa-ll-head-tail"],
        quickRevision: [
          {
            id: "qr-ll-ib-1",
            type: "Output-Based",
            question: "What list results from executing `insertBegin(head, 1); insertBegin(head, 2); insertBegin(head, 3);` starting from `head = null`?",
            answer: "3 -> 2 -> 1 -> null",
            explanation: "Each new value is placed ahead of the previous head."
          },
          {
            id: "qr-ll-ib-2",
            type: "Scenario",
            question: "What happens if you accidentally write `head = newNode; newNode.next = head;`?",
            answer: "Memory leak of the old list + infinite self-cycle (`newNode.next` points to `newNode`).",
            explanation: "Overwriting `head` first loses the pointer to the original list."
          }
        ]
      },

      // 6. Insertion at End
      {
        id: "dsa-ll-insert-end",
        title: "Insertion at End",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Singly Linked List Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Insertion at End** (`append`) attaches a new node after the current last node of a linked list—taking **$O(n)$** when only `head` is stored (due to walking to the tail) and **$O(1)$** when a `tail` pointer is maintained.",
        whyItExists:
          "Appending preserves chronological arrival order (`1 -> 2 -> 3`), which is essential for FIFO queues, log streams, and building linked lists from arrays.",
        howItWorks:
          "- **Empty List Guard**: If `head == null`, the new node becomes `head` (and `tail`).\n\n- **Without `tail` Pointer ($O(n)$)**: Walk `curr = head` while `curr.next != null` (stopping AT the last node, not past it at `null`!), then set `curr.next = newNode`.\n\n- **With `tail` Pointer ($O(1)$)**: Set `tail.next = newNode`, then update `tail = newNode`.",
        keyDetails: [
          "**Loop Condition Trap**: Stop at `while (curr.next != null)`, NOT `while (curr != null)`—if `curr` becomes `null`, assigning `curr = newNode` modifies only the local pointer and attaches nothing!",
          "**Tail Sync**: With a `tail` pointer, remember to handle the empty list case (`head = tail = newNode`) before dereferencing `tail.next`.",
          "**Preserves Insertion Order**: Appending `10, 20, 30` yields `10 -> 20 -> 30`."
        ],
        workedExample: {
          title: "Append 40 to [10 -> 20 -> 30] (Head-Only vs Head+Tail)",
          scenario: "Insert `40` at the end of `[10 -> 20 -> 30]`.",
          expectedOutcome:
            "Without `tail`: cursor walks `10 -> 20 -> 30` (stops since `30.next == null`) and sets `30.next = 40`. With `tail`: sets `tail.next = 40` and `tail = 40` immediately."
        },
        visual: {
          title: "Traversing to Last Node to Append 40",
          caption: "Cursor stops while curr.next != null (at node 30), then links 30.next = 40.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "10", subLabel: "head" },
              { value: "20", subLabel: "walk" },
              { value: "30", subLabel: "old tail (curr)", highlight: true },
              { value: "40", subLabel: "new tail -> null", highlight: true }
            ]
          },
          components: [
            { label: "Stop at 30", desc: "Loop checks curr.next != null so curr rests on node 30, not null." },
            { label: "Attach 40", desc: "curr.next = newNode(40) links 30 -> 40 -> null." }
          ],
          walkthroughSteps: [
            "Check if head == null; if so, return newNode(40) directly.",
            "Advance curr from 10 -> 20 -> 30 until curr.next == null.",
            "Assign curr.next = newNode(40); list becomes 10 -> 20 -> 30 -> 40."
          ]
        },
        examples: [
          {
            title: "Head-Only Append in C++",
            description: "Handles empty list and traverses to `curr->next == nullptr`.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
void insertEnd(Node*& head, int val) {
    Node* n = new Node(val);
    if (!head) { head = n; return; }
    Node* curr = head;
    while (curr->next != nullptr) curr = curr->next;
    curr->next = n;
}
int main() {
    Node* head = nullptr;
    insertEnd(head, 10); insertEnd(head, 20); insertEnd(head, 30); insertEnd(head, 40);
    for (Node* c = head; c; c = c->next) std::cout << c->data << " ";
}`,
            output: `10 20 30 40 `
          },
          {
            title: "O(1) Tail-Cached Append in Java",
            description: "Maintains both `head` and `tail` for constant-time append.",
            language: "java",
            code: `public class InsertEnd {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    Node head, tail;
    void append(int val) {
        Node n = new Node(val);
        if (head == null) { head = tail = n; return; }
        tail.next = n;
        tail = n;
    }
    public static void main(String[] args) {
        InsertEnd list = new InsertEnd();
        list.append(10); list.append(20); list.append(30); list.append(40);
        for (Node c = list.head; c != null; c = c.next) System.out.print(c.data + " ");
    }
}`,
            output: `10 20 30 40 `
          }
        ],
        complexity: {
          timeBest: "O(1) (empty list or with tail pointer)",
          timeAverage: "O(n) without tail, O(1) with tail",
          timeWorst: "O(n) without tail, O(1) with tail",
          space: "O(1) auxiliary",
          notes: "Maintaining a `tail` pointer turns N consecutive appends from O(n²) into O(n)."
        },
        prosCons: {
          advantages: [
            "Preserves chronological order of inserted items.",
            "Becomes O(1) when paired with a `tail` pointer."
          ],
          disadvantages: [
            "Calling head-only `insertEnd` inside a loop of N items degrades to O(n²)."
          ],
          useCases: [
            "Queue `enqueue`, reading stream items into a linked list in order."
          ]
        },
        examPoints: [
          "Building an `n`-element list by calling head-only `insertEnd` `n` times takes $\\Theta(n^2)$ time! Always keep a `tail` pointer when building a list in forward order.",
          "Loop condition must be `while (curr.next != null)`, NOT `while (curr != null)`."
        ],
        relatedConceptIds: ["dsa-ll-head-tail", "dsa-ll-insert-begin", "dsa-ll-delete-end"],
        quickRevision: [
          {
            id: "qr-ll-ie-1",
            type: "Technical",
            question: "What is the time complexity of building a linked list of `n` elements using a head-only `insertEnd` function?",
            answer: "O(n²)",
            explanation: "The i-th append walks (i - 1) nodes: 0 + 1 + 2 + ... + (n - 1) = n(n - 1)/2 = O(n²)."
          },
          {
            id: "qr-ll-ie-2",
            type: "Scenario",
            question: "Why does `while (curr != null) curr = curr.next; curr.next = n;` crash?",
            answer: "NullPointerException / Segfault: when the loop exits, `curr` is `null`, so `curr.next` dereferences null.",
            explanation: "You must stop at the last node using `while (curr.next != null)`."
          }
        ]
      },

      // 7. Insertion at a Given Position
      {
        id: "dsa-ll-insert-pos",
        title: "Insertion at a Given Position",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Singly Linked List Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Insertion at a Given Position** splices a new node at 0-based index `pos` ($0 \\le pos \\le n$) by traversing `pos - 1` steps to reach the predecessor node `prev`, then setting `newNode.next = prev.next` and `prev.next = newNode`.",
        whyItExists:
          "Ordered lists, priority-sorted chains, and middle-list edits require placing a node at an arbitrary position rather than strictly at the front or back.",
        howItWorks:
          "- **Case `pos == 0`**: Delegate to `insertBegin` (updates `head`).\n\n- **Walk to Predecessor (`pos - 1`)**: Start `prev = head` and advance `pos - 1` times while `prev != null`.\n\n- **Bounds Guard**: If `prev == null` before reaching `pos - 1`, `pos` exceeds list length—abort safely.\n\n- **Splice**: Set `newNode.next = prev.next` FIRST, then `prev.next = newNode`.",
        keyDetails: [
          "**0-Based vs 1-Based**: Clarify whether `pos = 0` or `pos = 1` means the head! For 0-based `pos`, take `pos - 1` steps from `head`.",
          "**Splice Order**: Setting `prev.next = newNode` before `newNode.next = prev.next` creates a self-loop on `newNode` and drops the tail.",
          "**End Insertion Supported**: When `pos == n`, `prev` lands on the last node (`prev.next == null`), and `newNode.next = null` appends cleanly."
        ],
        workedExample: {
          title: "Insert 25 at 0-Based Position 2 in [10 -> 20 -> 30 -> 40]",
          scenario: "Insert `25` at `pos = 2` (between `20` and `30`).",
          expectedOutcome:
            "Take `pos - 1 = 1` step from `head (10)` to land `prev` on `20`. Set `25.next = 30`, then `20.next = 25`. Result: `[10 -> 20 -> 25 -> 30 -> 40]`."
        },
        visual: {
          title: "Splicing Node 25 After Predecessor 20 (pos = 2)",
          caption: "Walk pos - 1 steps to prev (20), point newNode.next to 30, then link 20.next to 25.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "10", subLabel: "pos 0 (head)" },
              { value: "20", subLabel: "pos 1 (prev)", highlight: true },
              { value: "25", subLabel: "newNode @ pos 2", highlight: true },
              { value: "30", subLabel: "old pos 2" },
              { value: "40", subLabel: "tail -> null" }
            ]
          },
          components: [
            { label: "Predecessor (prev = 20)", desc: "Reached after pos - 1 = 1 hop from head." },
            { label: "1. newNode.next = prev.next", desc: "Node 25 captures successor 30." },
            { label: "2. prev.next = newNode", desc: "Node 20 redirects its next pointer to 25." }
          ],
          walkthroughSteps: [
            "pos = 2 != 0, so advance prev from node 10 by 1 step to node 20.",
            "Allocate newNode(25) and set 25.next = 20.next (node 30).",
            "Set 20.next = 25; chain is now 10 -> 20 -> 25 -> 30 -> 40."
          ]
        },
        examples: [
          {
            title: "Insert at 0-Based Index in C++",
            description: "Safely handles `pos == 0` and out-of-bounds `pos > length`.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
bool insertAt(Node*& head, int pos, int val) {
    if (pos < 0) return false;
    if (pos == 0) {
        Node* n = new Node(val);
        n->next = head; head = n;
        return true;
    }
    Node* prev = head;
    for (int i = 0; i < pos - 1 && prev != nullptr; ++i) prev = prev->next;
    if (prev == nullptr) return false; // out of bounds
    Node* n = new Node(val);
    n->next = prev->next;
    prev->next = n;
    return true;
}
int main() {
    Node* h = new Node(10); h->next = new Node(20); h->next->next = new Node(30);
    insertAt(h, 2, 25);
    for (Node* c = h; c; c = c->next) std::cout << c->data << " ";
}`,
            output: `10 20 25 30 `
          },
          {
            title: "Insert at Position Using Dummy Node in Java",
            description: "Dummy node unifies `pos == 0` and `pos > 0` into one code path.",
            language: "java",
            code: `public class InsertAtPos {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node insertAt(Node head, int pos, int val) {
        Node dummy = new Node(0);
        dummy.next = head;
        Node prev = dummy;
        for (int i = 0; i < pos && prev != null; i++) prev = prev.next;
        if (prev == null) return head; // pos out of range
        Node n = new Node(val);
        n.next = prev.next;
        prev.next = n;
        return dummy.next;
    }
    public static void main(String[] args) {
        Node h = new Node(10); h.next = new Node(20); h.next.next = new Node(30);
        h = insertAt(h, 2, 25);
        for (Node c = h; c != null; c = c.next) System.out.print(c.data + " ");
    }
}`,
            output: `10 20 25 30 `
          }
        ],
        complexity: {
          timeBest: "O(1) at pos 0",
          timeAverage: "O(n) (O(pos))",
          timeWorst: "O(n)",
          space: "O(1)",
          notes: "Walking to predecessor dominates; actual pointer splice is O(1)."
        },
        prosCons: {
          advantages: [
            "Zero element shifting compared to arrays once predecessor is reached.",
            "Dummy-node pattern eliminates special-casing `pos == 0`."
          ],
          disadvantages: [
            "Still requires O(pos) traversal to locate the insertion point."
          ],
          useCases: [
            "Sorted linked list insertion and playlist reordering."
          ]
        },
        examPoints: [
          "Always trace `pos = 0` (head change), `pos = n` (tail append), and `pos > n` (null pointer guard).",
          "Using a `dummy` node before `head` lets `for (i = 0; i < pos; i++)` step cleanly onto the predecessor for BOTH `pos = 0` and `pos > 0`."
        ],
        relatedConceptIds: ["dsa-ll-insert-begin", "dsa-ll-insert-end", "dsa-ll-delete-value"],
        quickRevision: [
          {
            id: "qr-ll-ip-1",
            type: "Technical",
            question: "How many pointer hops from `head` are needed to reach the predecessor for inserting at 0-based `pos` (`pos >= 1`)?",
            answer: "pos - 1 hops.",
            explanation: "Index 0 is head, so reaching index (pos - 1) takes (pos - 1) `.next` hops."
          },
          {
            id: "qr-ll-ip-2",
            type: "Conceptual",
            question: "Why does the dummy/sentinel node pattern simplify `insertAt(head, pos, val)`?",
            answer: "Because `pos == 0` now has a valid predecessor (`dummy`), eliminating the separate head-update branch.",
            explanation: "Returning `dummy.next` automatically yields the new head whether `pos == 0` or `pos > 0`."
          }
        ]
      },

      // 8. Deletion from Beginning
      {
        id: "dsa-ll-delete-begin",
        title: "Deletion from Beginning",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Singly Linked List Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Deletion from Beginning** (`popFront`) removes the first node in **$O(1)$ time** by advancing `head = head.next` and releasing the old first node.",
        whyItExists:
          "Popping from a linked stack or dequeuing from a linked FIFO queue must happen in guaranteed constant time without shifting subsequent elements.",
        howItWorks:
          "- **Empty Guard**: If `head == null`, nothing to delete—return safely.\n\n- **Save Old Head**: Store `Node* temp = head`.\n\n- **Advance Head**: Set `head = head->next` (if `head == nullptr` now and `tail` exists, set `tail = nullptr`).\n\n- **Free Old Node**: In C++, call `delete temp`; in Java, old node becomes unreachable and eligible for GC.",
        keyDetails: [
          "**Always Check `head == null`**: Dereferencing `head->next` on an empty list crashes immediately.",
          "**Single-Node Tail Reset**: When deleting the sole node, `head` becomes `null`, so `tail` MUST also be reset to `null` to avoid a dangling `tail` pointer!",
          "**Memory Leak Prevention (C++)**: Failing to save `temp` before `head = head->next` leaks the deleted node permanently."
        ],
        workedExample: {
          title: "Delete Head from [10 -> 20 -> 30]",
          scenario: "Remove the first node (`10` at `0x100`) from `[10 -> 20 -> 30]`.",
          expectedOutcome:
            "`temp = 0x100`, `head` advances to `0x200 (20)`, and `0x100` is deleted. Remaining list: `[20 -> 30]`."
        },
        visual: {
          title: "O(1) Deletion from Beginning: [10 -> 20 -> 30] -> [20 -> 30]",
          caption: "Save old head (10) in temp, advance head to 20, then delete temp.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Save temp = head (10)",
                statusNote: "head points to 10 (0x100)",
                cells: [
                  { label: "10 [head, temp]", highlight: "warn" },
                  { label: "20" },
                  { label: "30 -> null" }
                ]
              },
              {
                stepTitle: "2. Advance head = head.next",
                statusNote: "head now points to 20 (0x200)",
                cells: [
                  { label: "10 [temp]", highlight: "dim" },
                  { label: "20 [head]", highlight: "success" },
                  { label: "30 -> null" }
                ]
              },
              {
                stepTitle: "3. Free temp (delete 10)",
                statusNote: "O(1) complete; no shifting!",
                cells: [
                  { label: "20 [head]", highlight: "success" },
                  { label: "30 -> null" }
                ]
              }
            ]
          },
          components: [
            { label: "temp Pointer", desc: "Holds 0x100 so C++ `delete temp` frees it after moving `head`." },
            { label: "New Head (20)", desc: "Becomes the entry point in 1 pointer step." }
          ],
          walkthroughSteps: [
            "Check if head == null; return if empty.",
            "Save temp = head (10) and advance head = head.next (20).",
            "Delete temp (10); if head became null, also reset tail = null."
          ]
        },
        examples: [
          {
            title: "popFront with Memory Cleanup in C++",
            description: "Safely frees the removed head node and handles empty lists.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
void deleteBegin(Node*& head) {
    if (!head) return;
    Node* temp = head;
    head = head->next;
    delete temp;
}
int main() {
    Node* h = new Node(10); h->next = new Node(20); h->next->next = new Node(30);
    deleteBegin(h);
    for (Node* c = h; c; c = c->next) std::cout << c->data << " ";
}`,
            output: `20 30 `
          },
          {
            title: "Delete from Beginning in Java",
            description: "Unlinks first node and returns the updated head.",
            language: "java",
            code: `public class DeleteBegin {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node deleteBegin(Node head) {
        if (head == null) return null;
        return head.next; // old head becomes unreachable -> GC reclaims it
    }
    public static void main(String[] args) {
        Node h = new Node(10); h.next = new Node(20); h.next.next = new Node(30);
        h = deleteBegin(h);
        for (Node c = h; c != null; c = c.next) System.out.print(c.data + " ");
    }
}`,
            output: `20 30 `
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1)",
          notes: "Constant time regardless of list size."
        },
        prosCons: {
          advantages: [
            "True O(1) front deletion (vs O(n) in arrays/vectors)."
          ],
          disadvantages: [
            "In C++, forgetting `temp` leaks memory; in lists with `tail`, forgetting to clear `tail` on last-node removal leaves a dangling pointer."
          ],
          useCases: [
            "Stack `pop()` and Queue `dequeue()`."
          ]
        },
        examPoints: [
          "If a list has both `head` and `tail` and only 1 node (`head == tail`), deleting from beginning must set BOTH `head = null` AND `tail = null`.",
          "In Java, simply returning `head.next` is enough; in C++, `delete temp` is mandatory."
        ],
        relatedConceptIds: ["dsa-ll-insert-begin", "dsa-ll-delete-end", "dsa-arr-deletion"],
        quickRevision: [
          {
            id: "qr-ll-db-1",
            type: "Technical",
            question: "What happens in a `head + tail` linked list if you run `head = head.next` when removing the only node without updating `tail`?",
            answer: "`head` becomes `null`, while `tail` still points to the deleted/stale node (broken invariant / dangling pointer).",
            explanation: "Always check `if (head == null) tail = null;` after `popFront`."
          },
          {
            id: "qr-ll-db-2",
            type: "Comparison",
            question: "Compare deleting the first element of an Array vs a Singly Linked List of size n.",
            answer: "Array: O(n) due to n - 1 left shifts; Singly Linked List: O(1) via `head = head.next`.",
            explanation: "Linked lists excel at front mutations."
          }
        ]
      },

      // 9. Deletion from End
      {
        id: "dsa-ll-delete-end",
        title: "Deletion from End",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Singly Linked List Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Deletion from End** (`popBack`) removes the tail node of a linked list. In a **Singly Linked List**, this takes **$O(n)$** because we must traverse from `head` to the **second-to-last node** (`curr.next.next == null`) to set its `next` pointer to `null`.",
        whyItExists:
          "Simply freeing `tail` leaves the previous node's `next` pointer dangling at freed memory! A singly linked list must locate the penultimate node so the chain terminates cleanly at `null`.",
        howItWorks:
          "- **Empty (`head == null`)**: Return immediately.\n\n- **Single Node (`head.next == null`)**: Free `head`, set `head = null` (and `tail = null`), return.\n\n- **2+ Nodes**: Advance `curr = head` while `curr.next.next != null`. Now `curr` is the second-to-last node! Free `curr.next`, set `curr.next = null`, and update `tail = curr`.",
        keyDetails: [
          "**3 Distinct Cases**: Empty (`0` nodes), single node (`1` node), and `>= 2` nodes—forgetting the 1-node case crashes on `head->next->next`!",
          "**Even With `tail` Pointer**: SLL `deleteEnd` is STILL $O(n)$ (unlike Doubly Linked List, where `tail->prev` gives $O(1)$ `deleteEnd`).",
          "**Dangling Pointer Trap**: Always null out `secondLast->next = nullptr` before or after deleting `last`."
        ],
        workedExample: {
          title: "Delete Last Node from [10 -> 20 -> 30 -> 40]",
          scenario: "Remove `40` from `[10 -> 20 -> 30 -> 40]`.",
          expectedOutcome:
            "Loop `curr->next->next != null` advances `curr` from `10 -> 20 -> 30` (stops because `30->40->null`). Delete `40` and set `30.next = null`. Result: `[10 -> 20 -> 30]`."
        },
        visual: {
          title: "Locating Penultimate Node (30) to Unlink Tail (40)",
          caption: "Condition curr.next.next != null halts curr at the second-to-last node.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "10", subLabel: "head" },
              { value: "20", subLabel: "walk" },
              { value: "30", subLabel: "curr (new tail -> null)", highlight: true },
              { value: "40", subLabel: "deleted old tail" }
            ]
          },
          components: [
            { label: "Stop Condition", desc: "curr.next.next == null places curr on node 30." },
            { label: "Unlink & Free", desc: "Delete curr.next (40) and set 30.next = null." }
          ],
          walkthroughSteps: [
            "Handle 0-node (head == null) and 1-node (head.next == null) cases first.",
            "Walk curr while curr.next.next != null -> curr stops at 30.",
            "Delete 40, assign 30.next = null (and tail = 30)."
          ]
        },
        examples: [
          {
            title: "deleteEnd with 0/1/2+ Node Guards in C++",
            description: "Safely handles empty, 1-node, and multi-node lists without segfaults.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
void deleteEnd(Node*& head) {
    if (!head) return;
    if (!head->next) { delete head; head = nullptr; return; }
    Node* curr = head;
    while (curr->next->next != nullptr) curr = curr->next;
    delete curr->next;
    curr->next = nullptr;
}
int main() {
    Node* h = new Node(10); h->next = new Node(20); h->next->next = new Node(30);
    deleteEnd(h);
    for (Node* c = h; c; c = c->next) std::cout << c->data << " ";
}`,
            output: `10 20 `
          },
          {
            title: "Delete from End in Java",
            description: "Returns updated head after removing the last node.",
            language: "java",
            code: `public class DeleteEnd {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node deleteEnd(Node head) {
        if (head == null || head.next == null) return null;
        Node curr = head;
        while (curr.next.next != null) curr = curr.next;
        curr.next = null;
        return head;
    }
    public static void main(String[] args) {
        Node h = new Node(10); h.next = new Node(20); h.next.next = new Node(30);
        h = deleteEnd(h);
        for (Node c = h; c != null; c = c.next) System.out.print(c.data + " ");
    }
}`,
            output: `10 20 `
          }
        ],
        complexity: {
          timeBest: "O(1) if n <= 1",
          timeAverage: "O(n) (SLL)",
          timeWorst: "O(n) (SLL)",
          space: "O(1)",
          notes: "Upgrade to a Doubly Linked List if O(1) popBack is needed."
        },
        prosCons: {
          advantages: [
            "O(1) extra space; clean 2-step pointer unlink once penultimate node is found."
          ],
          disadvantages: [
            "O(n) traversal in Singly Linked Lists even if a `tail` pointer is stored."
          ],
          useCases: [
            "Rare tail-trimming on singly lists (for frequent tail-popping, use Doubly Linked List or dynamic array)."
          ]
        },
        examPoints: [
          "Classic exam MCQ: Which operation is $O(n)$ in a Singly Linked List *with* a `tail` pointer? Answer: Deleting the last node (`deleteEnd`).",
          "Always guard `head.next == null` BEFORE evaluating `curr.next.next`!"
        ],
        relatedConceptIds: ["dsa-ll-delete-begin", "dsa-ll-doubly", "dsa-ll-head-tail"],
        quickRevision: [
          {
            id: "qr-ll-de-1",
            type: "Technical",
            question: "In `deleteEnd(head)`, why must we check `if (head.next == null)` before running `while (curr.next.next != null)`?",
            answer: "On a 1-node list, `head.next` is `null`, so `curr.next.next` would dereference `null` and crash.",
            explanation: "A 1-node list has no second-to-last node; deleting its tail reduces the list to empty (`null`)."
          },
          {
            id: "qr-ll-de-2",
            type: "Comparison",
            question: "Which data structure fixes Singly Linked List's O(n) `deleteEnd` bottleneck to O(1)?",
            answer: "Doubly Linked List (with a `tail` pointer), or a Dynamic Array (`pop_back`).",
            explanation: "A doubly linked list reaches the penultimate node via `tail.prev` in O(1)."
          }
        ]
      },

      // 10. Deletion by Value
      {
        id: "dsa-ll-delete-value",
        title: "Deletion by Value",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Singly Linked List Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Deletion by Value** searches a linked list for the first node (or all nodes) matching `key` and unlinks it in **$O(n)$ time** by routing its predecessor's `next` pointer around it (`prev.next = curr.next`).",
        whyItExists:
          "Real-world operations often specify *what* to remove (`removeUser(id)` or `removeElements(val)`) rather than an index, requiring combined search + pointer bypass.",
        howItWorks:
          "- **Dummy Sentinel Trick (Cleanest)**: Create `dummy.next = head` so even deleting the `head` node has a predecessor (`prev = dummy`)!\n\n- **Traverse**: Keep `prev = dummy` and `curr = head`. While `curr != null`:\n  - If `curr.data == key`: set `prev.next = curr.next`, delete `curr` (and either stop for first match, or set `curr = prev.next` without moving `prev` to delete all matches!).\n  - Else: advance `prev = curr; curr = curr.next`.",
        keyDetails: [
          "**Delete First vs Delete All**: When deleting ALL occurrences of `key` (e.g., `[6, 6, 1]` removing `6`), do NOT advance `prev` after deleting `curr`—the new `curr` might also equal `key`!",
          "**No-Match Case**: If `key` isn't found, loop finishes cleanly without modifying the list.",
          "**Dummy Node Eliminates Edge Cases**: Deleting the head node, consecutive heads, or a missing value all work uniformly."
        ],
        workedExample: {
          title: "Delete Value 20 from [10 -> 20 -> 30 -> 40]",
          scenario: "Remove the first node with value `20` from `[10 -> 20 -> 30 -> 40]`.",
          expectedOutcome:
            "`prev = 10`, `curr = 20`. Match found -> `10.next = 20.next (30)`, free `20`. Result: `[10 -> 30 -> 40]`."
        },
        visual: {
          title: "Bypassing Node 20 via prev.next = curr.next",
          caption: "Dummy node guards head deletions; prev bridges directly over matching curr.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Locate curr = 20, prev = 10",
                statusNote: "curr.data == 20 (match!)",
                cells: [
                  { label: "dummy", highlight: "dim" },
                  { label: "10 [prev]", highlight: "accent" },
                  { label: "20 [curr]", highlight: "warn" },
                  { label: "30" },
                  { label: "40" }
                ]
              },
              {
                stepTitle: "2. Bypass: prev.next = curr.next",
                statusNote: "10 now points directly to 30",
                cells: [
                  { label: "10 [prev]", highlight: "success" },
                  { label: "30", highlight: "success" },
                  { label: "40" }
                ]
              }
            ]
          },
          components: [
            { label: "prev Cursor", desc: "Lags one step behind curr to rewire prev.next." },
            { label: "curr Cursor", desc: "Inspected node; unlinked and freed on match." }
          ],
          walkthroughSteps: [
            "Attach dummy -> head; start prev = dummy, curr = head.",
            "Advance until curr.data == 20 (prev = 10, curr = 20).",
            "Rewire prev.next = curr.next (30), free curr (20), return dummy.next."
          ]
        },
        examples: [
          {
            title: "Delete First Occurrence by Value in C++",
            description: "Uses stack-allocated `dummy` node to unify head and middle deletion.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
Node* deleteByValue(Node* head, int key) {
    Node dummy(0);
    dummy.next = head;
    Node *prev = &dummy, *curr = head;
    while (curr != nullptr) {
        if (curr->data == key) {
            prev->next = curr->next;
            delete curr;
            break; // remove break to delete ALL occurrences
        }
        prev = curr;
        curr = curr->next;
    }
    return dummy.next;
}
int main() {
    Node* h = new Node(10); h->next = new Node(20); h->next->next = new Node(30);
    h = deleteByValue(h, 20);
    for (Node* c = h; c; c = c->next) std::cout << c->data << " ";
}`,
            output: `10 30 `
          },
          {
            title: "Delete ALL Occurrences of Value in Java",
            description: "Notice `prev` stays put whenever `curr` is removed.",
            language: "java",
            code: `public class DeleteByValue {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node removeAll(Node head, int val) {
        Node dummy = new Node(0);
        dummy.next = head;
        Node prev = dummy, curr = head;
        while (curr != null) {
            if (curr.data == val) prev.next = curr.next;
            else prev = curr;
            curr = curr.next;
        }
        return dummy.next;
    }
    public static void main(String[] args) {
        Node h = new Node(6); h.next = new Node(6); h.next.next = new Node(10);
        h = removeAll(h, 6);
        for (Node c = h; c != null; c = c.next) System.out.print(c.data + " ");
    }
}`,
            output: `10 `
          }
        ],
        complexity: {
          timeBest: "O(1) if head matches (first-only)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1)",
          notes: "Deleting all occurrences always scans all n nodes in Θ(n)."
        },
        prosCons: {
          advantages: [
            "Dummy node cleanly handles head deletion, single-node deletion, and consecutive duplicates."
          ],
          disadvantages: [
            "Linear O(n) search is unavoidable without an auxiliary HashMap."
          ],
          useCases: [
            "Hash-table separate chaining bucket removal and LeetCode 203 (Remove Linked List Elements)."
          ]
        },
        examPoints: [
          "When removing ALL occurrences of `val`, advancing `prev = curr` inside the deletion branch skips consecutive matches like `[6, 6, 1]`! Only advance `prev` in the `else` branch.",
          "If maintaining a `tail` pointer and `curr == tail` is deleted, remember to update `tail = prev` (or `null` if `prev == dummy`)."
        ],
        relatedConceptIds: ["dsa-ll-delete-begin", "dsa-ll-delete-end", "dsa-ll-searching"],
        quickRevision: [
          {
            id: "qr-ll-dv-1",
            type: "Output-Based",
            question: "What happens if `prev = curr` runs even when `curr.data == val` in `removeAll([6, 6, 10], 6)`?",
            answer: "The second `6` is skipped and survives (`[6, 10]`).",
            explanation: "Because `curr` (first 6) was unlinked, `prev` must remain on `dummy` so it stays behind the next node (second 6)."
          },
          {
            id: "qr-ll-dv-2",
            type: "Conceptual",
            question: "Why is a stack-allocated `dummy` node safe in C++ when returning `dummy.next`?",
            answer: "Because `dummy` itself is NOT returned—only `dummy.next` (the heap pointer to the real first node) is returned.",
            explanation: "Never return `&dummy`; returning `dummy.next` yields the heap address of the new head."
          }
        ]
      },

      // 11. Searching in Linked List
      {
        id: "dsa-ll-searching",
        title: "Searching in Linked List",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Singly Linked List Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Searching in a Linked List** sequentially walks pointers from `head` (`curr = curr.next`), comparing `curr.data == target` until a match is found (returning the node or 0-based index) or `curr == null`.",
        whyItExists:
          "Because linked lists lack contiguous indexing, every lookup—even on sorted linked lists—must fall back to linear pointer traversal (unless augmented with Skip List multi-level express lanes).",
        howItWorks:
          "- **Iterative**: Initialize `curr = head, idx = 0`. While `curr != null`: if `curr.data == target`, return `idx` (or `curr`); else `curr = curr.next; idx++`. Return `-1` / `null` if exhausted.\n\n- **Recursive**: Base cases: `if (head == null) return false; if (head.data == target) return true; return search(head.next, target);` (uses $O(n)$ call stack!).",
        keyDetails: [
          "**Prefer Iterative Over Recursive**: Recursive search uses $O(n)$ call stack and risks **Stack Overflow** on lists of length $> 10^5$!",
          "**No Binary Search**: Even if node values are sorted, jumping to the middle node requires $O(n)$ steps, keeping search at $O(n)$.",
          "**Move-to-Front Heuristic**: Self-organizing lists move frequently searched nodes to `head` in $O(1)$ to speed up skewed workloads."
        ],
        workedExample: {
          title: "Search for Target 30 in [10 -> 20 -> 30 -> 40]",
          scenario: "Run iterative linear search for `target = 30`.",
          expectedOutcome:
            "`idx 0 (10 != 30)` -> `idx 1 (20 != 30)` -> `idx 2 (30 == 30)` -> return `2`."
        },
        visual: {
          title: "Sequential Pointer Search for Target = 30",
          caption: "Cursor walks head -> 20 -> 30 and stops immediately at index 2.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "10", subLabel: "idx 0 (miss)" },
              { value: "20", subLabel: "idx 1 (miss)" },
              { value: "30", subLabel: "idx 2 (MATCH)", highlight: true },
              { value: "40", subLabel: "unvisited" }
            ]
          },
          components: [
            { label: "Traversed Hops", desc: "Nodes 10 and 20 inspected sequentially." },
            { label: "Early Exit", desc: "Node 30 matches target; node 40 is never dereferenced." }
          ],
          walkthroughSteps: [
            "Start curr = head (10), idx = 0; 10 != 30.",
            "Move curr = curr.next (20), idx = 1; 20 != 30.",
            "Move curr = curr.next (30), idx = 2; 30 == 30 -> return 2."
          ]
        },
        examples: [
          {
            title: "Iterative Search in C++",
            description: "O(1) space search returning 0-based index or -1.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
int searchList(Node* head, int target) {
    int idx = 0;
    for (Node* c = head; c != nullptr; c = c->next, ++idx) {
        if (c->data == target) return idx;
    }
    return -1;
}
int main() {
    Node* h = new Node(10); h->next = new Node(20);
    h->next->next = new Node(30); h->next->next->next = new Node(40);
    std::cout << "30 at idx: " << searchList(h, 30) << "\\n";
}`,
            output: `30 at idx: 2`
          },
          {
            title: "Iterative vs Recursive Search in Java",
            description: "Shows iterative O(1)-space search (preferred in production).",
            language: "java",
            code: `public class SearchList {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node find(Node head, int target) {
        for (Node c = head; c != null; c = c.next) {
            if (c.data == target) return c;
        }
        return null;
    }
    public static void main(String[] args) {
        Node h = new Node(10); h.next = new Node(20); h.next.next = new Node(30);
        Node res = find(h, 30);
        System.out.println(res != null ? "Found " + res.data : "Not found");
    }
}`,
            output: `Found 30`
          }
        ],
        complexity: {
          timeBest: "O(1) at head",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1) iterative, O(n) recursive",
          notes: "Cache-miss latency per pointer hop makes linked search slower than array linear search for same n."
        },
        prosCons: {
          advantages: [
            "Zero extra space iteratively; stops as soon as target is matched."
          ],
          disadvantages: [
            "O(n) even on sorted lists; pointer chasing triggers CPU cache misses."
          ],
          useCases: [
            "Scanning hash table collision chains and small unordered lists."
          ]
        },
        examPoints: [
          "Space complexity difference: Iterative linked list search is $O(1)$ space, whereas recursive search is $O(n)$ stack space.",
          "If a sorted linked list needs $O(\\log n)$ search, upgrade it to a **Skip List** or Balanced BST."
        ],
        relatedConceptIds: ["dsa-arr-searching", "dsa-ll-delete-value"],
        quickRevision: [
          {
            id: "qr-ll-src-1",
            type: "Comparison",
            question: "What is the space complexity of recursive vs iterative search on an n-node linked list?",
            answer: "Recursive: O(n) call stack; Iterative: O(1) auxiliary space.",
            explanation: "Non-tail or non-optimized recursion pushes one stack frame per node."
          },
          {
            id: "qr-ll-src-2",
            type: "Conceptual",
            question: "Which probabilistic linked structure enables O(log n) average search without arrays?",
            answer: "A Skip List.",
            explanation: "Skip lists layer express forward pointers over a sorted linked list."
          }
        ]
      },

      // 12. Reversing a Linked List — prev/curr/next
      {
        id: "dsa-ll-reverse",
        title: "Reversing a Linked List — prev/curr/next",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Two-Pointer & Cycle Algorithms",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**In-Place Linked List Reversal** flips every node's `next` pointer to point backward using three sliding pointers—**`prev`**, **`curr`**, and **`next`**—transforming `1 -> 2 -> 3 -> null` into `3 -> 2 -> 1 -> null` in **$O(n)$ time and $O(1)$ space**.",
        whyItExists:
          "Singly linked lists lack `prev` pointers, yet palindrome checks, big-integer addition, and k-group reversals all require walking backward or reversing segments without allocating a second list.",
        howItWorks:
          "- **Initialize**: `prev = null`, `curr = head`.\n\n- **Four-Line Loop** (`while (curr != null)`):\n  1. `next = curr.next` (save rest of list BEFORE flipping!).\n  2. `curr.next = prev` (reverse the arrow!).\n  3. `prev = curr` (advance `prev`).\n  4. `curr = next` (advance `curr`).\n\n- **Return**: `prev` is now the new `head`!",
        keyDetails: [
          "**Save `next` First**: Flipping `curr.next = prev` without saving `next = curr.next` severs and leaks the remainder of the list.",
          "**New Tail Becomes Old Head**: Old `head` automatically gets `next = null` on the very first iteration because `prev` starts at `null`!",
          "**Recursive Variant**: `newHead = reverse(head.next); head.next.next = head; head.next = null;` takes $O(n)$ stack space."
        ],
        workedExample: {
          title: "Reverse [10 -> 20 -> 30 -> null]",
          scenario: "Trace `prev`, `curr`, `next` across all 3 iterations on `[10 -> 20 -> 30]`.",
          expectedOutcome:
            "Iter 1: `10->null`; Iter 2: `20->10->null`; Iter 3: `30->20->10->null`. Loop ends (`curr == null`), returning `prev = 30`."
        },
        visual: {
          title: "Three-Pointer Reversal Trace (prev / curr / next)",
          caption: "At each step: save next, flip curr.next = prev, slide prev and curr forward.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Init: prev = null, curr = 10",
                statusNote: "10 -> 20 -> 30 -> null",
                cells: [
                  { label: "null [prev]", highlight: "dim" },
                  { label: "10 [curr]", highlight: "accent" },
                  { label: "20" },
                  { label: "30" }
                ]
              },
              {
                stepTitle: "Iter 1: flip 10->null; prev=10, curr=20",
                statusNote: "Reversed prefix: 10->null | Rest: 20->30",
                cells: [
                  { label: "null<-10 [prev]", highlight: "success" },
                  { label: "20 [curr]", highlight: "accent" },
                  { label: "30" }
                ]
              },
              {
                stepTitle: "Iter 2: flip 20->10; prev=20, curr=30",
                statusNote: "Reversed prefix: 20->10->null | Rest: 30",
                cells: [
                  { label: "null<-10<-20 [prev]", highlight: "success" },
                  { label: "30 [curr]", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Iter 3: flip 30->20; prev=30, curr=null",
                statusNote: "Done! New head = prev (30)",
                cells: [
                  { label: "30 [new head]", highlight: "success" },
                  { label: "20", highlight: "success" },
                  { label: "10 -> null", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "prev", desc: "Head of the already-reversed prefix (starts at null)." },
            { label: "curr", desc: "Node currently having its next pointer flipped backward." },
            { label: "next", desc: "Temporary anchor keeping the unreversed tail reachable." }
          ],
          walkthroughSteps: [
            "Start prev = null, curr = 10.",
            "Save next = 20, set 10.next = null, advance prev = 10, curr = 20.",
            "Repeat for 20 and 30; when curr == null, return prev = 30."
          ]
        },
        examples: [
          {
            title: "Iterative 3-Pointer Reversal in C++",
            description: "Reverses in O(n) time and O(1) space.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
Node* reverseList(Node* head) {
    Node *prev = nullptr, *curr = head;
    while (curr != nullptr) {
        Node* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}
int main() {
    Node* h = new Node(10); h->next = new Node(20); h->next->next = new Node(30);
    h = reverseList(h);
    for (Node* c = h; c; c = c->next) std::cout << c->data << " ";
}`,
            output: `30 20 10 `
          },
          {
            title: "Iterative Reversal in Java",
            description: "Clean 3-pointer loop returning new head `prev`.",
            language: "java",
            code: `public class ReverseList {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node reverse(Node head) {
        Node prev = null, curr = head;
        while (curr != null) {
            Node nxt = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nxt;
        }
        return prev;
    }
    public static void main(String[] args) {
        Node h = new Node(10); h.next = new Node(20); h.next.next = new Node(30);
        h = reverse(h);
        for (Node c = h; c != null; c = c.next) System.out.print(c.data + " ");
    }
}`,
            output: `30 20 10 `
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1) iterative (O(n) recursive)",
          notes: "Touches each node exactly once."
        },
        prosCons: {
          advantages: [
            "True in-place O(1) space reversal with zero node reallocations."
          ],
          disadvantages: [
            "Mutates original list structure; recursive reversal risks stack overflow on huge lists."
          ],
          useCases: [
            "Reverse Linked List (LC 206), Palindrome Linked List, Reverse Nodes in k-Group."
          ]
        },
        examPoints: [
          "Returning `curr` at the end of `while (curr != null)` returns `null`! Always return `prev`.",
          "Recursive reversal must set `head.next = null` after `head.next.next = head`, or nodes 1 and 2 form a 2-node cycle!"
        ],
        relatedConceptIds: ["dsa-ll-middle", "dsa-ll-singly"],
        quickRevision: [
          {
            id: "qr-ll-rev-1",
            type: "Output-Based",
            question: "In recursive `reverse(head)`: `Node newHead = reverse(head.next); head.next.next = head;` — what bug occurs if you forget `head.next = null;`?",
            answer: "A 2-node cycle forms between the old head and the second node.",
            explanation: "Both `node1.next == node2` and `node2.next == node1` remain true, causing an infinite loop on traversal."
          },
          {
            id: "qr-ll-rev-2",
            type: "Technical",
            question: "In iterative reversal (`prev = null, curr = head`), which pointer holds the new head after `while (curr != null)` finishes?",
            answer: "`prev`",
            explanation: "`curr` terminates at `null`, while `prev` sits on the last visited node."
          }
        ]
      },

      // 13. Finding Middle Node — Slow & Fast Pointers
      {
        id: "dsa-ll-middle",
        title: "Finding Middle Node — Slow & Fast Pointers",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Two-Pointer & Cycle Algorithms",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "The **Slow & Fast Pointer** technique locates the middle node of a linked list in a **single pass ($O(n)$ time, $O(1)$ space)** by advancing `slow` by 1 node and `fast` by 2 nodes per iteration.",
        whyItExists:
          "Counting list length $n$ first and then walking $n/2$ steps requires **two passes**. Moving `fast` at $2\\times$ speed ensures that when `fast` reaches the end, `slow` sits at exactly the midpoint in one pass.",
        howItWorks:
          "- **Standard (Second Middle on Even Length)**: Initialize `slow = head, fast = head`. Loop `while (fast != null && fast.next != null)`: `slow = slow.next; fast = fast.next.next;`.\n  - Odd `n = 5` `[1,2,3,4,5]` -> returns `3`.\n  - Even `n = 4` `[1,2,3,4]` -> returns `3` (second middle).\n\n- **First Middle Variant (Merge Sort Split)**: Start `fast = head.next` (or stop at `fast.next != null && fast.next.next != null`) so even `n = 4` returns `2` (allowing clean 2-way split `[1,2]` and `[3,4]`).",
        keyDetails: [
          "**Short-Circuit Guard**: `while (fast != null && fast.next != null)` MUST check `fast != null` first; swapping them crashes on even-length lists when `fast` lands on `null`!",
          "**Even-Length Choice**: Know whether the problem asks for the **second** middle (LeetCode 876: `fast = head`) or **first** middle (Merge Sort splitting: `fast = head.next`).",
          "**1-Pass O(1) Space**: Works even on streaming lists whose length is unknown beforehand."
        ],
        workedExample: {
          title: "Trace Slow & Fast on [10 -> 20 -> 30 -> 40 -> 50]",
          scenario: "Find the middle of 5-node list `[10, 20, 30, 40, 50]` using `slow = fast = head`.",
          expectedOutcome:
            "Start: `slow=10, fast=10`. Step 1: `slow=20, fast=30`. Step 2: `slow=30, fast=50`. Loop stops (`50.next == null`); returns `slow = 30`."
        },
        visual: {
          title: "Slow (+1) & Fast (+2) Middle Trace on [10 -> 20 -> 30 -> 40 -> 50]",
          caption: "When fast reaches node 50 (tail), slow stands at exactly node 30.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Start: slow = 10, fast = 10",
                statusNote: "fast != null && fast.next != null",
                cells: [
                  { label: "10 [S,F]", highlight: "accent" },
                  { label: "20" },
                  { label: "30" },
                  { label: "40" },
                  { label: "50" }
                ]
              },
              {
                stepTitle: "Step 1: slow = 20, fast = 30",
                statusNote: "fast moved +2, slow moved +1",
                cells: [
                  { label: "10", highlight: "dim" },
                  { label: "20 [S]", highlight: "accent" },
                  { label: "30 [F]", highlight: "warn" },
                  { label: "40" },
                  { label: "50" }
                ]
              },
              {
                stepTitle: "Step 2: slow = 30, fast = 50 (tail)",
                statusNote: "50.next == null -> STOP! Middle = 30",
                cells: [
                  { label: "10", highlight: "dim" },
                  { label: "20", highlight: "dim" },
                  { label: "30 [S=Mid]", highlight: "success" },
                  { label: "40" },
                  { label: "50 [F]", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Slow Pointer (+1)", desc: "Covers half the distance of fast." },
            { label: "Fast Pointer (+2)", desc: "Detects end of list at 2× speed." }
          ],
          walkthroughSteps: [
            "Initialize slow = head, fast = head (both at 10).",
            "Advance slow = slow.next, fast = fast.next.next twice.",
            "fast reaches 50 (fast.next == null); loop halts and returns slow = 30."
          ]
        },
        examples: [
          {
            title: "Middle Node (Second Middle on Even) in C++",
            description: "Standard single-pass slow/fast loop.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
Node* middleNode(Node* head) {
    Node *slow = head, *fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}
int main() {
    Node* h = new Node(10); h->next = new Node(20); h->next->next = new Node(30);
    h->next->next->next = new Node(40); h->next->next->next->next = new Node(50);
    std::cout << "Middle = " << middleNode(h)->data << "\\n";
}`,
            output: `Middle = 30`
          },
          {
            title: "First vs Second Middle in Java",
            description: "Shows both `fast = head` (second middle) and `fast = head.next` (first middle for Merge Sort).",
            language: "java",
            code: `public class MiddleNode {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node secondMiddle(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next; fast = fast.next.next;
        }
        return slow;
    }
    static Node firstMiddle(Node head) {
        if (head == null) return null;
        Node slow = head, fast = head.next;
        while (fast != null && fast.next != null) {
            slow = slow.next; fast = fast.next.next;
        }
        return slow;
    }
    public static void main(String[] args) {
        Node h = new Node(1); h.next = new Node(2); h.next.next = new Node(3); h.next.next.next = new Node(4);
        System.out.println("First mid: " + firstMiddle(h).data + ", Second mid: " + secondMiddle(h).data);
    }
}`,
            output: `First mid: 2, Second mid: 3`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n) (n/2 iterations)",
          timeWorst: "O(n)",
          space: "O(1)",
          notes: "Single pass; zero auxiliary space."
        },
        prosCons: {
          advantages: [
            "Finds midpoint in one pass instead of two, with O(1) space."
          ],
          disadvantages: [
            "Must choose `fast = head` vs `fast = head.next` carefully on even-length lists."
          ],
          useCases: [
            "Middle of Linked List (LC 876), Merge Sort on Linked List, Palindrome Linked List."
          ]
        },
        examPoints: [
          "In Merge Sort on a 2-node list `[1 -> 2]`, using `fast = head` returns `2`—leaving `[1 -> 2]` unsplit and causing infinite recursion! Always use `fast = head.next` (first middle = `1`) when splitting lists.",
          "Condition order `fast != null && fast.next != null` relies on short-circuit `&&`."
        ],
        relatedConceptIds: ["dsa-ll-floyd-cycle", "dsa-ll-reverse"],
        quickRevision: [
          {
            id: "qr-ll-mid-1",
            type: "Output-Based",
            question: "For `[1 -> 2 -> 3 -> 4]`, what does `slow` return with `slow = head, fast = head` vs `slow = head, fast = head.next`?",
            answer: "3 with `fast = head`; 2 with `fast = head.next`.",
            explanation: "Starting `fast` one step ahead stops `slow` one step earlier on even-length lists."
          },
          {
            id: "qr-ll-mid-2",
            type: "Scenario",
            question: "Why does `while (fast.next != null && fast != null)` crash on `[10, 20]`?",
            answer: "After step 1, `fast` becomes `null`, and evaluating `fast.next` first throws NullPointerException.",
            explanation: "Always check `fast != null` on the left side of `&&`."
          }
        ]
      },

      // 14. Detecting a Cycle
      {
        id: "dsa-ll-detect-cycle",
        title: "Detecting a Cycle",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Two-Pointer & Cycle Algorithms",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Cycle Detection** determines whether a linked list's tail points back to an earlier node (forming a closed loop where traversal never reaches `null`) rather than terminating cleanly at `null`.",
        whyItExists:
          "Buggy pointer splicing (e.g., forgetting `head.next = null` or corrupting tail links) creates cyclic lists that hang traversal loops infinitely. Detecting cycles protects iterators, garbage collectors, and graph/list pipelines.",
        howItWorks:
          "- **Method 1 — Hash Set of Visited Node Addresses ($O(n)$ time, $O(n)$ space)**: Traverse with `curr = head`. If `curr` is already in `visited` set, a cycle exists! Otherwise insert `curr` and advance; reaching `null` proves acyclic.\n\n- **Method 2 — Floyd's Tortoise & Hare ($O(n)$ time, $O(1)$ space)**: Move `slow` (+1) and `fast` (+2); if a cycle exists, `fast` must lap and collide with `slow` inside the loop.\n\n- **Note on Values vs Node References**: Always hash **node pointers/references**, NEVER `curr.data` (duplicate values like `5 -> 5` are valid acyclic lists!).",
        keyDetails: [
          "**Pointer Identity, Not Value**: Two distinct nodes can share the same `data` (e.g., `1 -> 2 -> 1 -> null`); cycle detection checks repeated *memory addresses*.",
          "**Hash Set Trade-off**: Hash Set finds BOTH existence AND the exact cycle entry node immediately on first revisit, at the cost of $O(n)$ extra RAM.",
          "**Empty / Single-Node**: `null` is acyclic; a single node pointing to itself (`n.next = n`) IS cyclic!"
        ],
        workedExample: {
          title: "Hash Set Trace on [1 -> 2 -> 3 -> 4 -> (back to 2)]",
          scenario: "Detect whether `[1(0x10) -> 2(0x20) -> 3(0x30) -> 4(0x40) -> 0x20]` contains a cycle.",
          expectedOutcome:
            "Visited set accumulates `{0x10, 0x20, 0x30, 0x40}`. Next hop lands on `0x20`, which is already in the set -> Cycle Detected at `0x20`!"
        },
        visual: {
          title: "Cyclic Linked List [1 -> 2 -> 3 -> 4 -> 2]",
          caption: "Node 4's next pointer loops back to node 2 (index 1) instead of null.",
          spec: {
            kind: "linked-nodes",
            cycleToIndex: 1,
            nodes: [
              { value: "1", subLabel: "0x10 (head)" },
              { value: "2", subLabel: "0x20 (cycle entry)", highlight: true },
              { value: "3", subLabel: "0x30" },
              { value: "4", subLabel: "0x40 -> 0x20", highlight: true }
            ]
          },
          components: [
            { label: "Stem [1]", desc: "Acyclic prefix leading into the loop." },
            { label: "Cycle [2 -> 3 -> 4 -> 2]", desc: "Closed loop; traversal revisits 0x20 instead of hitting null." }
          ],
          walkthroughSteps: [
            "Visit 0x10 (1), 0x20 (2), 0x30 (3), 0x40 (4), storing each node pointer.",
            "From 0x40, follow next -> arrives at 0x20.",
            "0x20 is already in visited set -> cycle confirmed!"
          ]
        },
        comparisonTable: {
          title: "Hash Set vs Floyd's Cycle Detection",
          headers: ["Metric", "Hash Set (Visited Addresses)", "Floyd's Tortoise & Hare"],
          rows: [
            ["Time Complexity", "O(n)", "O(n)"],
            ["Extra Space", "O(n)", "O(1)"],
            ["Finds Cycle Entry Node?", "Yes (first revisit)", "Yes (via Phase 2 reset)"],
            ["Modifies List?", "No", "No"]
          ]
        },
        examples: [
          {
            title: "Hash Set Cycle Detection in C++",
            description: "Stores `Node*` pointers in `std::unordered_set<Node*>` (never `int` values).",
            language: "cpp",
            code: `#include <iostream>
#include <unordered_set>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
bool hasCycleHash(Node* head) {
    std::unordered_set<Node*> seen;
    for (Node* c = head; c; c = c->next) {
        if (seen.count(c)) return true;
        seen.insert(c);
    }
    return false;
}
int main() {
    Node *a = new Node(1), *b = new Node(2), *c = new Node(3), *d = new Node(4);
    a->next = b; b->next = c; c->next = d; d->next = b; // cycle to b
    std::cout << (hasCycleHash(a) ? "Cycle" : "No Cycle") << "\\n";
}`,
            output: `Cycle`
          },
          {
            title: "HashSet Cycle Detection in Java",
            description: "Uses `HashSet<Node>` comparing object identity.",
            language: "java",
            code: `import java.util.HashSet;
public class DetectCycleHash {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static boolean hasCycle(Node head) {
        HashSet<Node> seen = new HashSet<>();
        for (Node c = head; c != null; c = c.next) {
            if (!seen.add(c)) return true;
        }
        return false;
    }
    public static void main(String[] args) {
        Node a = new Node(1), b = new Node(2), c = new Node(3), d = new Node(4);
        a.next = b; b.next = c; c.next = d; d.next = b;
        System.out.println("Has cycle: " + hasCycle(a));
    }
}`,
            output: `Has cycle: true`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(n) for Hash Set; O(1) for Floyd's",
          notes: "Hash set trades O(n) memory for immediate cycle-entry identification."
        },
        prosCons: {
          advantages: [
            "Hash set approach is dead-simple and directly finds the cycle entry node on the very first repeat."
          ],
          disadvantages: [
            "Consumes O(n) heap space for the hash set (whereas Floyd's uses O(1))."
          ],
          useCases: [
            "Linked List Cycle (LC 141), deadlock wait-for cycle checks, and pointer sanitization."
          ]
        },
        examPoints: [
          "Never hash `curr.data`! Two different nodes can hold the same integer without forming a cycle.",
          "If space is constrained to $O(1)$, use Floyd's Tortoise & Hare instead of a Hash Set."
        ],
        relatedConceptIds: ["dsa-ll-floyd-cycle", "dsa-ll-remove-cycle"],
        quickRevision: [
          {
            id: "qr-ll-dc-1",
            type: "Scenario",
            question: "Why does inserting `curr.data` into a `HashSet<Integer>` fail as a cycle detector on `1 -> 2 -> 1 -> null`?",
            answer: "It reports a false positive cycle because value `1` repeats across two distinct acyclic nodes.",
            explanation: "Cycle detection must track node memory addresses/references (`Node*`), not payload values."
          },
          {
            id: "qr-ll-dc-2",
            type: "Comparison",
            question: "What is the key advantage of Floyd's algorithm over the Hash Set approach?",
            answer: "O(1) auxiliary space instead of O(n).",
            explanation: "Floyd's uses only two pointer variables regardless of how many million nodes exist."
          }
        ]
      },

      // 15. Floyd's Cycle Detection Algorithm — Tortoise & Hare
      {
        id: "dsa-ll-floyd-cycle",
        title: "Floyd's Cycle Detection Algorithm — Tortoise & Hare",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Two-Pointer & Cycle Algorithms",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Floyd's Cycle Detection Algorithm** (Tortoise & Hare) detects a cycle in **$O(n)$ time and $O(1)$ space** using `slow` (+1 step) and `fast` (+2 steps), and locates the **exact cycle start node** in a second phase via a modular distance identity.",
        whyItExists:
          "Storing all visited nodes in a Hash Set uses $O(n)$ memory. Floyd's algorithm proves that two runners at speeds 1 and 2 must collide inside any loop—and that resetting one runner to `head` at speed 1 leads both to meet right at the cycle entrance.",
        howItWorks:
          "- **Phase 1 (Detect Meeting Point)**: Start `slow = fast = head`. While `fast != null && fast.next != null`: move `slow = slow.next`, `fast = fast.next.next`. If `slow == fast`, a cycle exists!\n\n- **Phase 2 (Find Cycle Entry)**: Let $L$ = distance from `head` to entry, $C$ = cycle length, and $d$ = distance from entry to meeting point. At collision, `fast` traveled $2(L + d) = L + d + kC \\implies L = kC - d$.\n  - Reset `slow = head`, keep `fast` at meeting point, advance **both** by +1 step (`slow = slow.next; fast = fast.next`).\n  - After $L$ steps, `slow` reaches entry ($L$), and `fast` walks $L = kC - d$ from $d$, landing at $(d + kC - d) \\equiv 0 \\pmod C$ — the **exact cycle entry**!",
        keyDetails: [
          "**Relative Speed = 1**: Once both pointers are inside the cycle of length $C$, `fast` closes the gap by $2 - 1 = 1$ node per step, guaranteeing collision within $\\le C$ steps (never overshoots!).",
          "**Phase 2 Equal Speeds**: In Phase 2, BOTH `slow` and `fast` move by **+1 step**—NOT +2!",
          "**Why Check `slow == fast` AFTER Moving**: Starting at `slow = fast = head`, checking equality before stepping would immediately trigger on step 0."
        ],
        workedExample: {
          title: "Tortoise & Hare Trace on [1 -> 2 -> 3 -> 4 -> 5 -> (back to 3)]",
          scenario: "List has stem `L = 2` (`1 -> 2`), cycle `3 -> 4 -> 5 -> 3` (`C = 3`). Trace Phase 1 & Phase 2.",
          expectedOutcome:
            "Phase 1: `(1,1) -> (2,3) -> (3,5) -> (4,4)` (meet at `4`, $d = 1$). Phase 2: reset `slow=1`, advance both +1 -> `(2,5) -> (3,3)`! Entry = `3`."
        },
        visual: {
          title: "Floyd's Algorithm: Phase 1 Collision (4) & Phase 2 Entry (3)",
          caption: "Stem L = 2, Cycle C = 3: slow and fast collide at 4, then meet at entry 3 after reset.",
          spec: {
            kind: "linked-nodes",
            cycleToIndex: 2,
            nodes: [
              { value: "1", subLabel: "head (L=0)" },
              { value: "2", subLabel: "L=1" },
              { value: "3", subLabel: "ENTRY (Phase 2 meet)", highlight: true },
              { value: "4", subLabel: "Phase 1 meet (d=1)", highlight: true },
              { value: "5", subLabel: "-> 3" }
            ]
          },
          components: [
            { label: "Phase 1 (1x vs 2x)", desc: "slow & fast collide at node 4 after 3 iterations." },
            { label: "Phase 2 (1x vs 1x)", desc: "Reset slow = head (1); both step +1 twice and meet at entry 3." }
          ],
          walkthroughSteps: [
            "Phase 1: (1,1) -> (2,3) -> (3,5) -> (4,4). Collision at node 4!",
            "Phase 2: Reset slow = 1 while fast stays at 4.",
            "Advance both +1: (1->2, 4->5), then (2->3, 5->3). Both meet at entry node 3."
          ]
        },
        examples: [
          {
            title: "Floyd's Detect + Find Cycle Start in C++",
            description: "Returns cycle entry `Node*` or `nullptr` if acyclic in O(n) time, O(1) space.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
Node* detectCycleEntry(Node* head) {
    Node *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            slow = head;
            while (slow != fast) { slow = slow->next; fast = fast->next; }
            return slow;
        }
    }
    return nullptr;
}
int main() {
    Node *n1=new Node(1), *n2=new Node(2), *n3=new Node(3), *n4=new Node(4), *n5=new Node(5);
    n1->next=n2; n2->next=n3; n3->next=n4; n4->next=n5; n5->next=n3;
    Node* entry = detectCycleEntry(n1);
    std::cout << "Cycle entry = " << (entry ? entry->data : -1) << "\\n";
}`,
            output: `Cycle entry = 3`
          },
          {
            title: "Floyd's Cycle Entry in Java",
            description: "Two-phase Tortoise & Hare implementation.",
            language: "java",
            code: `public class FloydCycle {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node detectCycleEntry(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                slow = head;
                while (slow != fast) { slow = slow.next; fast = fast.next; }
                return slow;
            }
        }
        return null;
    }
    public static void main(String[] args) {
        Node n1=new Node(1), n2=new Node(2), n3=new Node(3), n4=new Node(4), n5=new Node(5);
        n1.next=n2; n2.next=n3; n3.next=n4; n4.next=n5; n5.next=n3;
        System.out.println("Entry = " + detectCycleEntry(n1).data);
    }
}`,
            output: `Entry = 3`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1)",
          notes: "Phase 1 takes <= L + C steps; Phase 2 takes L steps; total <= 2n steps."
        },
        prosCons: {
          advantages: [
            "Optimal O(n) time and O(1) extra space—no Hash Set needed.",
            "Also works on implicit functional graphs like 'Find the Duplicate Number' (LeetCode 287)."
          ],
          disadvantages: [
            "Slightly trickier invariant proof ($L = kC - d$) than a Hash Set."
          ],
          useCases: [
            "Linked List Cycle II (LC 142), Find Duplicate Number (LC 287), Pollard's rho factorization."
          ]
        },
        examPoints: [
          "Equation to remember: $2(L + d) = L + d + kC \\implies L = kC - d = (k - 1)C + (C - d)$.",
          "In Phase 2, BOTH `slow` and `fast` move by 1 step (`fast = fast.next`), NOT 2 steps!"
        ],
        relatedConceptIds: ["dsa-ll-detect-cycle", "dsa-ll-remove-cycle", "dsa-ll-middle"],
        quickRevision: [
          {
            id: "qr-ll-floyd-1",
            type: "Conceptual",
            question: "Why can't `fast` (speed 2) jump right over `slow` (speed 1) inside a cycle without colliding?",
            answer: "Their relative speed is 2 - 1 = 1 node per step, so the gap between them shrinks by exactly 1 each iteration.",
            explanation: "If fast were 1 step behind slow, next step both land on the same node. It can never skip over 0."
          },
          {
            id: "qr-ll-floyd-2",
            type: "Technical",
            question: "If `slow` and `fast` collide in Phase 1, why does resetting `slow = head` and stepping both by 1 find the cycle entry?",
            answer: "Because distance from head to entry $L$ satisfies $L \\equiv -d \\pmod C$, so walking $L$ steps from meeting offset $d$ lands at entry.",
            explanation: "From $2(L + d) = L + d + kC$, simplifying yields $L = kC - d$."
          }
        ]
      },

      // 16. Removing a Cycle
      {
        id: "dsa-ll-remove-cycle",
        title: "Removing a Cycle",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Two-Pointer & Cycle Algorithms",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Removing a Cycle** breaks a loop in a cyclic linked list cleanly in **$O(n)$ time and $O(1)$ space** by locating the **last node inside the cycle** (whose `next` points back to the cycle entry) and setting `lastInCycle.next = null`.",
        whyItExists:
          "Detecting a cycle merely avoids hanging—repairing the corrupted linked list requires severing the back-edge while preserving every node in the chain intact.",
        howItWorks:
          "- **Step 1 (Floyd Phase 1)**: Run `slow` (+1) and `fast` (+2) until `slow == fast` (if no collision, return—no cycle).\n\n- **Step 2 (Find Cycle Predecessor)**:\n  - **Normal Case (`slow != head`, i.e., cycle entry is NOT `head`)**: Reset `slow = head`. Advance BOTH while `slow.next != fast.next`! When `slow.next == fast.next`, `fast` sits right on the **last node before entry**, so set `fast.next = null`.\n  - **Full-Loop Edge Case (`slow == head`, i.e., tail points directly to `head`)**: Walk `while (fast.next != head) fast = fast.next;` and set `fast.next = null`!",
        keyDetails: [
          "**Full-Circular Edge Case Trap**: If the tail loops back to `head` (`1 -> 2 -> 3 -> 1`), `slow` and `fast` collide AT `head` (`slow == head`)! Running `while (slow.next != fast.next)` directly when `slow == fast == head` would IMMEDIATELY stop at `head` and sever `head.next = null`, deleting nodes 2 and 3!",
          "**Check `while (slow.next != fast.next)`**: Stopping one step *before* the entry node saves an extra traversal around the loop.",
          "**Preserves All Nodes**: Every node remains reachable once in linear order `head -> ... -> last -> null`."
        ],
        workedExample: {
          title: "Break Cycle [1 -> 2 -> 3 -> 4 -> 5 -> (back to 3)]",
          scenario: "After Floyd Phase 1 collides at `4`, remove the cycle without losing any node.",
          expectedOutcome:
            "`slow` resets to `1` (`!= 4`). Step 1: `slow.next=2, fast.next=5` (`2 != 5`) -> move to `(2, 5)`. Step 2: `slow.next=3 == fast.next=3`! Set `5.next = null`. List becomes `[1 -> 2 -> 3 -> 4 -> 5 -> null]`."
        },
        visual: {
          title: "Severing the Back-Edge (5 -> 3) to Restore Linear List",
          caption: "Stopping when slow.next == fast.next puts fast directly on node 5 so 5.next = null repairs the list.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Phase 1 Collision at 4 (slow=4, fast=4)",
                statusNote: "Cycle: 1 -> 2 -> 3 -> 4 -> 5 -> (3)",
                cells: [
                  { label: "1" },
                  { label: "2" },
                  { label: "3 [entry]", highlight: "accent" },
                  { label: "4 [S,F]", highlight: "warn" },
                  { label: "5 -> 3" }
                ]
              },
              {
                stepTitle: "2. Reset slow=1; step until slow.next == fast.next",
                statusNote: "At (slow=2, fast=5): 2.next (3) == 5.next (3)",
                cells: [
                  { label: "1" },
                  { label: "2 [S]", highlight: "accent" },
                  { label: "3 [entry]", highlight: "accent" },
                  { label: "4" },
                  { label: "5 [F]", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Set fast.next = null (5.next = null)",
                statusNote: "Cycle removed! All 5 nodes intact",
                cells: [
                  { label: "1", highlight: "success" },
                  { label: "2", highlight: "success" },
                  { label: "3", highlight: "success" },
                  { label: "4", highlight: "success" },
                  { label: "5 -> null", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Stop-Before-Entry", desc: "Checking slow.next == fast.next halts fast on node 5 instead of node 3." },
            { label: "Full-Circle Guard", desc: "If slow == head at collision, walk fast until fast.next == head." }
          ],
          walkthroughSteps: [
            "Collide slow and fast inside the cycle (node 4).",
            "Handle slow == head separately; otherwise reset slow = head and advance while slow.next != fast.next.",
            "fast lands on node 5; set fast.next = null to break the loop cleanly."
          ]
        },
        examples: [
          {
            title: "Detect and Remove Cycle in C++ (Handles Full-Circle Case)",
            description: "Safely handles both stem+cycle and full-circle `tail -> head` cycles.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
void removeCycle(Node* head) {
    Node *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) break;
    }
    if (!fast || !fast->next) return; // no cycle
    if (slow == head) {
        while (fast->next != head) fast = fast->next;
    } else {
        slow = head;
        while (slow->next != fast->next) {
            slow = slow->next;
            fast = fast->next;
        }
    }
    fast->next = nullptr;
}
int main() {
    Node *n1=new Node(1), *n2=new Node(2), *n3=new Node(3), *n4=new Node(4), *n5=new Node(5);
    n1->next=n2; n2->next=n3; n3->next=n4; n4->next=n5; n5->next=n3;
    removeCycle(n1);
    for (Node* c = n1; c; c = c->next) std::cout << c->data << " ";
}`,
            output: `1 2 3 4 5 `
          },
          {
            title: "Detect and Remove Cycle in Java",
            description: "Handles both `tail -> head` and `tail -> middle` loops in O(1) space.",
            language: "java",
            code: `public class RemoveCycle {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static void removeCycle(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next; fast = fast.next.next;
            if (slow == fast) break;
        }
        if (fast == null || fast.next == null) return;
        if (slow == head) {
            while (fast.next != head) fast = fast.next;
        } else {
            slow = head;
            while (slow.next != fast.next) { slow = slow.next; fast = fast.next; }
        }
        fast.next = null;
    }
    public static void main(String[] args) {
        Node n1=new Node(1), n2=new Node(2), n3=new Node(3);
        n1.next=n2; n2.next=n3; n3.next=n1; // full-loop edge case!
        removeCycle(n1);
        for (Node c = n1; c != null; c = c.next) System.out.print(c.data + " ");
    }
}`,
            output: `1 2 3 `
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1)",
          notes: "Only pointer reassignments; zero auxiliary memory."
        },
        prosCons: {
          advantages: [
            "Repairs cyclic lists in O(1) space without losing a single node."
          ],
          disadvantages: [
            "Missing the `slow == head` full-circle guard is a notorious bug that truncates the list to 1 node!"
          ],
          useCases: [
            "Sanitizing corrupted linked structures before serialization or freeing."
          ]
        },
        examPoints: [
          "Interview trap: Test your `removeCycle` code on `[1 -> 2 -> 3 -> 1]` (where `tail` connects to `head`)! In that case `slow == fast == head`, so `while (slow.next != fast.next)` would falsely terminate at 0 iterations and cut off `1.next`!",
          "Alternatively, find `entry` normally first (via `while (slow != fast)`), then walk `ptr = entry` while `ptr.next != entry` and set `ptr.next = null`—this handles ALL cases uniformly!"
        ],
        relatedConceptIds: ["dsa-ll-floyd-cycle", "dsa-ll-detect-cycle"],
        quickRevision: [
          {
            id: "qr-ll-rc-1",
            type: "Scenario",
            question: "On `[1 -> 2 -> 3 -> 1]`, where do `slow` and `fast` meet in Floyd Phase 1, and what happens if you run `while (slow.next != fast.next)` directly?",
            answer: "They meet at `1` (`head`); running `while (slow.next != fast.next)` stops immediately at `1` and sets `1.next = null`, losing `2` and `3`!",
            explanation: "Because `slow == fast == head`, `slow.next == fast.next` is already trivially true before moving."
          },
          {
            id: "qr-ll-rc-2",
            type: "Technical",
            question: "What is a simple alternative way to avoid the `slow == head` special case when removing a cycle?",
            answer: "First find the cycle `entry` node via `while (slow != fast)`, then walk `p = entry` until `p.next == entry` and set `p.next = null`.",
            explanation: "Walking one loop from `entry` stays O(n) and works identically whether `entry == head` or not."
          }
        ]
      },

      // 17. Doubly Linked List
      {
        id: "dsa-ll-doubly",
        title: "Doubly Linked List",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Doubly, Circular & Merge Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Doubly Linked List (DLL)** stores **two link pointers per node**—`prev` (to predecessor) and `next` (to successor)—enabling bidirectional traversal and **$O(1)$ deletion of any given node** (including `tail`) without searching for its predecessor.",
        whyItExists:
          "Singly linked lists struggle with $O(n)$ tail deletion and $O(n)$ arbitrary-node deletion when only the node pointer is known (e.g., LRU cache eviction). Adding a `prev` pointer unlocks true $O(1)$ removal and bidirectional navigation.",
        howItWorks:
          "- **Node Layout**: `[prev | data | next]` (`head.prev == null`, `tail.next == null`).\n\n- **O(1) Unlink of Arbitrary Node `x`** (using sentinel `head`/`tail` dummies): Simply set `x.prev.next = x.next` and `x.next.prev = x.prev`, then free `x`.\n\n- **Insertion Before/After `x`**: Must carefully rewire **4 pointers** (new node's `prev`/`next`, plus left neighbor's `next` and right neighbor's `prev`).",
        keyDetails: [
          "**2x Pointer Overhead**: On 64-bit systems, `{Node* prev; int data; Node* next;}` uses 24 bytes per node (vs 16 bytes for SLL).",
          "**Dummy Head + Dummy Tail**: Using two permanent sentinel nodes eliminates ALL `null` checks in `insert` and `remove`—crucial in LRU Cache!",
          "**O(1) Both Ends**: With `head` and `tail`, `pushFront`, `popFront`, `pushBack`, and `popBack` are ALL $O(1)$ (making DLL a clean Deque)."
        ],
        workedExample: {
          title: "Unlink Middle Node 20 in [10 <-> 20 <-> 30]",
          scenario: "Given direct pointer to node `20` in `10 <-> 20 <-> 30`, delete `20` in $O(1)$.",
          expectedOutcome:
            "Set `20.prev.next = 20.next` (`10.next = 30`) and `20.next.prev = 20.prev` (`30.prev = 10`). Free `20`. Result: `[10 <-> 30]`."
        },
        visual: {
          title: "Doubly Linked List with Bidirectional prev/next Pointers",
          caption: "Every internal node links both forward (next) and backward (prev), allowing O(1) self-removal.",
          spec: {
            kind: "linked-nodes",
            doubly: true,
            nodes: [
              { value: "10", subLabel: "prev=null | head", highlight: true },
              { value: "20", subLabel: "0x200 (O(1) delete)" },
              { value: "30", subLabel: "tail | next=null", highlight: true }
            ]
          },
          components: [
            { label: "prev Pointer", desc: "Points to predecessor (null at head)." },
            { label: "next Pointer", desc: "Points to successor (null at tail)." },
            { label: "Bidirectional Splice", desc: "Deleting node 20 updates 10.next and 30.prev directly in O(1)." }
          ],
          walkthroughSteps: [
            "Given pointer x to node 20, read left = x.prev (10) and right = x.next (30).",
            "Set left.next = right (10.next = 30) and right.prev = left (30.prev = 10).",
            "Free node 20; both forward and backward chains remain consistent."
          ]
        },
        examples: [
          {
            title: "Doubly Linked List with Sentinel Dummies in C++",
            description: "Sentinel `head` and `tail` dummies enable branchless O(1) push/remove.",
            language: "cpp",
            code: `#include <iostream>
struct DNode {
    int data; DNode *prev, *next;
    DNode(int x = 0) : data(x), prev(nullptr), next(nullptr) {}
};
struct DLL {
    DNode *head, *tail;
    DLL() { head = new DNode(); tail = new DNode(); head->next = tail; tail->prev = head; }
    void insertBefore(DNode* pos, int x) {
        DNode* n = new DNode(x);
        n->prev = pos->prev; n->next = pos;
        pos->prev->next = n; pos->prev = n;
    }
    void removeNode(DNode* x) {
        x->prev->next = x->next;
        x->next->prev = x->prev;
        delete x;
    }
};
int main() {
    DLL dll;
    dll.insertBefore(dll.tail, 10);
    dll.insertBefore(dll.tail, 20);
    dll.insertBefore(dll.tail, 30);
    dll.removeNode(dll.head->next->next); // remove 20 in O(1)
    for (DNode* c = dll.head->next; c != dll.tail; c = c->next) std::cout << c->data << " ";
}`,
            output: `10 30 `
          },
          {
            title: "Doubly Linked List Unlink in Java",
            description: "Deletes a given middle node in O(1) without traversing from head.",
            language: "java",
            code: `public class DoublyListDemo {
    static class DNode {
        int data; DNode prev, next;
        DNode(int d) { data = d; }
    }
    static void link(DNode a, DNode b) { a.next = b; b.prev = a; }
    static void unlink(DNode x) {
        if (x.prev != null) x.prev.next = x.next;
        if (x.next != null) x.next.prev = x.prev;
    }
    public static void main(String[] args) {
        DNode a = new DNode(10), b = new DNode(20), c = new DNode(30);
        link(a, b); link(b, c);
        unlink(b);
        for (DNode cur = a; cur != null; cur = cur.next) System.out.print(cur.data + " ");
    }
}`,
            output: `10 30 `
          }
        ],
        complexity: {
          timeBest: "O(1) head/tail ops & O(1) delete given node ptr",
          timeAverage: "O(n) search by value/index",
          timeWorst: "O(n) search by value/index",
          space: "O(n) (2 pointers per node)",
          notes: "Java's `java.util.LinkedList` and C++ `std::list` are Doubly Linked Lists."
        },
        prosCons: {
          advantages: [
            "O(1) deletion of any node given its pointer—critical for LRU Cache.",
            "O(1) push/pop at BOTH head and tail; supports reverse iteration."
          ],
          disadvantages: [
            "Higher memory footprint (extra `prev` pointer per node) and 4 pointer updates per splice."
          ],
          useCases: [
            "LRU / LFU Cache, browser Back/Forward history, text editor undo/redo buffers, `std::list`."
          ]
        },
        examPoints: [
          "To achieve $O(1)$ `get` and $O(1)$ `put` in an **LRU Cache**, pair a `HashMap<Key, DNode>` with a **Doubly Linked List** (a Singly Linked List cannot move an arbitrary middle node to front in $O(1)$!).",
          "Java's `LinkedList` is implemented internally as a Doubly Linked List."
        ],
        relatedConceptIds: ["dsa-ll-singly", "dsa-ll-circular-doubly", "dsa-ll-delete-end"],
        quickRevision: [
          {
            id: "qr-ll-dll-1",
            type: "Comparison",
            question: "Why does an LRU Cache require a Doubly Linked List instead of a Singly Linked List?",
            answer: "Moving an arbitrary cache node to the front on access requires deleting it in O(1) using `node.prev`.",
            explanation: "In a Singly Linked List, finding `node.prev` takes O(n) traversal (and copy-next trick breaks on tail + invalidates HashMap node pointers)."
          },
          {
            id: "qr-ll-dll-2",
            type: "Technical",
            question: "How many pointer fields must be updated to insert a new node between two existing nodes `A` and `B` in a Doubly Linked List?",
            answer: "4 pointers: `n.prev = A`, `n.next = B`, `A.next = n`, and `B.prev = n`.",
            explanation: "Both directions must be wired consistently."
          }
        ]
      },

      // 18. Circular Linked List
      {
        id: "dsa-ll-circular",
        title: "Circular Linked List",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Doubly, Circular & Merge Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Circular Linked List (CLL)** is a singly linked list where the last node's `next` pointer points back to the first node (`tail.next == head`) instead of `null`, forming a closed ring.",
        whyItExists:
          "Round-robin CPU schedulers, multiplayer turn rotation, and ring buffers naturally wrap from the last participant back to the first without resetting pointers to `head`. Storing only a single `tail` pointer even gives **$O(1)$ insertion at BOTH front and back**!",
        howItWorks:
          "- **Single `tail` Pointer Trick**: In a CLL, `tail` gives immediate access to the back (`tail`) AND the front (`tail.next`, which is `head`)!\n  - `insertBegin(x)`: `n.next = tail.next; tail.next = n;` ($O(1)$).\n  - `insertEnd(x)`: do `insertBegin(x)`, then advance `tail = n` ($O(1)$).\n\n- **Traversal Termination**: Because `null` never appears, loop with `do { ... curr = curr.next; } while (curr != head);` after checking `head != null`!",
        keyDetails: [
          "**Never Loop `while (curr != null)`**: A circular list has NO `null` terminator—checking `curr != null` runs forever!",
          "**1-Node Circular Invariant**: A single-node CLL points to itself (`tail.next == tail`).",
          "**`tail`-Only Representation**: One external pointer (`tail`) gives $O(1)$ `pushFront`, `popFront`, and `pushBack`."
        ],
        workedExample: {
          title: "Round-Robin Traversal on Circular [10 -> 20 -> 30 -> (10)]",
          scenario: "Traverse `[10, 20, 30]` starting from `head = tail.next (10)` using a `do-while` loop.",
          expectedOutcome:
            "Visits `10 -> 20 -> 30`, then `curr` wraps back to `10 == head` and the `do-while` terminates cleanly."
        },
        visual: {
          title: "Circular Singly Linked List [10 -> 20 -> 30 -> 10]",
          caption: "tail.next wraps directly back to head (10); a single tail pointer reaches both ends in O(1).",
          spec: {
            kind: "linked-nodes",
            circular: true,
            nodes: [
              { value: "10", subLabel: "head (tail.next)", highlight: true },
              { value: "20", subLabel: "0x200" },
              { value: "30", subLabel: "tail (-> 10)", highlight: true }
            ]
          },
          components: [
            { label: "tail Pointer", desc: "Points to 30; tail.next gives head (10) in O(1)." },
            { label: "Wrap Link", desc: "30.next = 10 eliminates null terminators." }
          ],
          walkthroughSteps: [
            "Check if tail == null (empty); otherwise set head = tail.next (10) and curr = head.",
            "In do-while: print curr.data (10, 20, 30) and advance curr = curr.next.",
            "Stop when curr == head (10) again."
          ]
        },
        examples: [
          {
            title: "Circular Linked List with Single `tail` Pointer in C++",
            description: "Supports O(1) `pushFront`, O(1) `pushBack`, and safe `do-while` print.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
struct CircularList {
    Node* tail = nullptr;
    void pushBack(int x) {
        Node* n = new Node(x);
        if (!tail) { n->next = n; tail = n; return; }
        n->next = tail->next;
        tail->next = n;
        tail = n;
    }
    void print() {
        if (!tail) return;
        Node* curr = tail->next;
        do { std::cout << curr->data << " "; curr = curr->next; } while (curr != tail->next);
        std::cout << "\\n";
    }
};
int main() {
    CircularList cl;
    cl.pushBack(10); cl.pushBack(20); cl.pushBack(30);
    cl.print();
}`,
            output: `10 20 30 `
          },
          {
            title: "Josephus / Circular Traversal in Java",
            description: "Demonstrates `do-while` termination around a circular ring.",
            language: "java",
            code: `public class CircularListDemo {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    public static void main(String[] args) {
        Node a = new Node(10), b = new Node(20), c = new Node(30);
        a.next = b; b.next = c; c.next = a;
        Node head = a, curr = head;
        do {
            System.out.print(curr.data + " ");
            curr = curr.next;
        } while (curr != head);
    }
}`,
            output: `10 20 30 `
          }
        ],
        complexity: {
          timeBest: "O(1) pushFront, pushBack, popFront (using tail)",
          timeAverage: "O(n) traversal / popBack",
          timeWorst: "O(n)",
          space: "O(1) extra",
          notes: "Only 1 pointer per node + 1 external `tail` pointer."
        },
        prosCons: {
          advantages: [
            "A single `tail` pointer provides O(1) access and insertion at BOTH ends.",
            "Can start traversal from any node and still reach the entire list."
          ],
          disadvantages: [
            "Infinite loop risk if code accidentally checks `curr != null` instead of `curr != start`.",
            "`popBack` is still O(n) in a singly circular list."
          ],
          useCases: [
            "OS Round-Robin CPU scheduling queue, Josephus Problem, circular music playlists."
          ]
        },
        examPoints: [
          "Why store `tail` instead of `head` in a Circular Singly Linked List? Because `tail` reaches the back in $O(1)$ AND reaches `head` via `tail.next` in $O(1)$! Storing only `head` makes `insertEnd` take $O(n)$.",
          "Always use `do { ... } while (curr != start)` (guarded by `if (tail != null)`)—a `while (curr != start)` loop won't execute at all on iteration 0!"
        ],
        relatedConceptIds: ["dsa-ll-singly", "dsa-ll-circular-doubly"],
        quickRevision: [
          {
            id: "qr-ll-cll-1",
            type: "Conceptual",
            question: "In a Circular Singly Linked List, why is maintaining ONLY `tail` strictly better than maintaining ONLY `head`?",
            answer: "With `tail`, both `tail` and `head` (`tail.next`) are accessible in O(1), making both `insertBegin` and `insertEnd` O(1).",
            explanation: "With only `head`, reaching the end still requires O(n) traversal."
          },
          {
            id: "qr-ll-cll-2",
            type: "Output-Based",
            question: "What happens if you traverse a Circular Linked List using `Node c = head; while (c != head) { print(c.data); c = c.next; }`?",
            answer: "Nothing is printed (0 iterations).",
            explanation: "`c != head` is false at the start! Use a `do-while` loop instead."
          }
        ]
      },

      // 19. Circular Doubly Linked List
      {
        id: "dsa-ll-circular-doubly",
        title: "Circular Doubly Linked List",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Doubly, Circular & Merge Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Circular Doubly Linked List (CDLL)** combines bidirectional links (`prev` and `next`) with circular wrap-around (`tail.next == head` and `head.prev == tail`), delivering **$O(1)$ insertion, deletion, and access at both ends** using a single `head` pointer.",
        whyItExists:
          "Unlike a Circular Singly List (where `popBack` is still $O(n)$), a CDLL reaches the tail immediately via `head.prev` and the second-to-last node via `head.prev.prev`—supporting full $O(1)$ Deque and $O(1)$ list concatenation (`splice`)!",
        howItWorks:
          "- **Single-Node State**: `head.next == head && head.prev == head`.\n\n- **O(1) Tail Lookup**: `tail` is always `head.prev`—no separate `tail` pointer needed!\n\n- **O(1) List Concatenation**: Joining two CDLLs `A` and `B` only rewires 4 pointers (`A.tail.next = B.head`, `B.head.prev = A.tail`, `B.tail.next = A.head`, `A.head.prev = B.tail`).\n\n- **Linux Kernel `list_head`**: The Linux kernel embeds a circular doubly linked sentinel node inside process/task structs for branchless $O(1)$ operations.",
        keyDetails: [
          "**Every End Operation is O(1)**: `pushFront`, `pushBack`, `popFront`, `popBack`, and `deleteNode(p)` are all $O(1)$!",
          "**No Null Pointers**: In a non-empty CDLL, no `prev` or `next` field is ever `null`.",
          "**Memory Trade-off**: Uses 2 pointers per node (same as regular DLL), slightly slower in cache than contiguous arrays."
        ],
        workedExample: {
          title: "O(1) Insert at End Using Only `head` in [10 <-> 20 <-> 30]",
          scenario: "Append `40` to CDLL `[10 <-> 20 <-> 30]` using only `head` (`10`), where `head.prev == 30`.",
          expectedOutcome:
            "`tail = head.prev (30)`. Wire `40.next = 10`, `40.prev = 30`, `30.next = 40`, `10.prev = 40`. Result: `[10 <-> 20 <-> 30 <-> 40]`."
        },
        visual: {
          title: "Circular Doubly Linked List [10 <-> 20 <-> 30]",
          caption: "tail is directly head.prev (30); head.prev <-> tail.next closes the bidirectional ring.",
          spec: {
            kind: "linked-nodes",
            doubly: true,
            circular: true,
            nodes: [
              { value: "10", subLabel: "head (prev=30)", highlight: true },
              { value: "20", subLabel: "0x200" },
              { value: "30", subLabel: "tail=head.prev (next=10)", highlight: true }
            ]
          },
          components: [
            { label: "head.prev == tail", desc: "Jumps from front to back in O(1) without storing tail." },
            { label: "tail.next == head", desc: "Closes the forward loop cleanly." }
          ],
          walkthroughSteps: [
            "Locate tail = head.prev (node 30) in O(1).",
            "Splice new node 40 between tail (30) and head (10) with 4 pointer updates.",
            "Traverse forward via next until returning to head, or backward via prev."
          ]
        },
        examples: [
          {
            title: "Circular Doubly Linked List Operations in C++",
            description: "Uses a sentinel `head` dummy so all push/pop/delete operations are completely branchless.",
            language: "cpp",
            code: `#include <iostream>
struct CDNode {
    int data; CDNode *prev, *next;
    CDNode(int x = 0) : data(x), prev(this), next(this) {}
};
void insertAfter(CDNode* pos, int val) {
    CDNode* n = new CDNode(val);
    n->next = pos->next; n->prev = pos;
    pos->next->prev = n; pos->next = n;
}
int main() {
    CDNode sentinel; // sentinel.next = head, sentinel.prev = tail
    insertAfter(sentinel.prev, 10);
    insertAfter(sentinel.prev, 20);
    insertAfter(sentinel.prev, 30);
    for (CDNode* c = sentinel.next; c != &sentinel; c = c->next)
        std::cout << c->data << " ";
}`,
            output: `10 20 30 `
          },
          {
            title: "Circular Doubly Linked List in Java",
            description: "Appends before `head` using `tail = head.prev` in O(1).",
            language: "java",
            code: `public class CircularDoublyDemo {
    static class Node {
        int data; Node prev, next;
        Node(int d) { data = d; prev = next = this; }
    }
    static Node append(Node head, int val) {
        Node n = new Node(val);
        if (head == null) return n;
        Node tail = head.prev;
        n.next = head; n.prev = tail;
        tail.next = n; head.prev = n;
        return head;
    }
    public static void main(String[] args) {
        Node h = null;
        h = append(h, 10); h = append(h, 20); h = append(h, 30);
        Node c = h;
        do { System.out.print(c.data + " "); c = c.next; } while (c != h);
    }
}`,
            output: `10 20 30 `
          }
        ],
        complexity: {
          timeBest: "O(1) push/pop both ends & O(1) concat",
          timeAverage: "O(n) search",
          timeWorst: "O(n) search",
          space: "O(n) (2 pointers/node)",
          notes: "Sentinel CDLL is the standard intrusive list used in the Linux kernel (`struct list_head`)."
        },
        prosCons: {
          advantages: [
            "O(1) insertion and deletion at both head and tail using only one `head` reference.",
            "O(1) merging/concatenating of two disjoint CDLLs."
          ],
          disadvantages: [
            "2 pointers per node + careful ring-invariant maintenance without a sentinel."
          ],
          useCases: [
            "Fibonacci Heaps (O(1) meld), Linux kernel process lists, Deques, and cyclic UI carousels."
          ]
        },
        examPoints: [
          "Fibonacci Heaps rely on **Circular Doubly Linked Lists** specifically to achieve $O(1)$ tree-root merging (`meld`) and $O(1)$ cascading cut removal!",
          "With a single dummy sentinel node initialized to `sentinel.next = sentinel.prev = &sentinel`, empty and non-empty inserts use the exact same 4 lines."
        ],
        relatedConceptIds: ["dsa-ll-doubly", "dsa-ll-circular"],
        quickRevision: [
          {
            id: "qr-ll-cdll-1",
            type: "Comparison",
            question: "Which end operation is O(1) in a Circular Doubly Linked List (head-only) that is O(n) in a Circular Singly Linked List?",
            answer: "Deleting the last node (`popBack`).",
            explanation: "CDLL accesses `tail` via `head.prev` and the new tail via `tail.prev` in O(1)."
          },
          {
            id: "qr-ll-cdll-2",
            type: "Conceptual",
            question: "How fast can two Circular Doubly Linked Lists be concatenated into one list?",
            answer: "O(1) time (just 4 pointer reassignments).",
            explanation: "Both heads and both tails (`head.prev`) are immediately available in O(1)."
          }
        ]
      },

      // 20. Merge Two Sorted Linked Lists
      {
        id: "dsa-ll-merge-sorted",
        title: "Merge Two Sorted Linked Lists",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Doubly, Circular & Merge Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Merging Two Sorted Linked Lists** weaves two sorted lists `l1` and `l2` into one sorted list in **$O(n + m)$ time and $O(1)$ extra space** by reusing existing nodes via a `dummy` sentinel and advancing a `tail` builder pointer.",
        whyItExists:
          "Unlike merging two arrays (which requires an $O(n + m)$ auxiliary array), merging linked lists stitches nodes together in place with zero new node allocations—making Merge Sort on linked lists $O(1)$ extra space iteratively.",
        howItWorks:
          "- **Setup**: Create `dummy` node and set `tail = &dummy`.\n\n- **Compare Loop** (`while (l1 != null && l2 != null)`):\n  - If `l1.data <= l2.data`: `tail.next = l1; l1 = l1.next;` (using `<=` preserves stability!).\n  - Else: `tail.next = l2; l2 = l2.next;`.\n  - Advance `tail = tail.next`.\n\n- **Attach Remaining Tail in $O(1)$**: `tail.next = (l1 != null) ? l1 : l2;` (unlike arrays, you do NOT need a trailing `while` loop to copy remaining nodes!).\n\n- **Return**: `dummy.next`.",
        keyDetails: [
          "**One-Line Tail Attach**: Once one list hits `null`, the rest of the other list is *already linked and sorted*, so `tail.next = l1 ? l1 : l2` attaches all remaining nodes in $O(1)$!",
          "**O(1) Iterative Space**: Avoids the $O(n + m)$ recursion stack of recursive merge.",
          "**Zero Allocations**: Reuses original nodes instead of calling `new Node()`."
        ],
        workedExample: {
          title: "Merge [1 -> 4 -> 7] and [2 -> 3 -> 8]",
          scenario: "Merge `l1 = [1, 4, 7]` and `l2 = [2, 3, 8]` using `dummy` + `tail`.",
          expectedOutcome:
            "Picks `1 (l1)`, `2 (l2)`, `3 (l2)`, `4 (l1)`, `7 (l1)`. `l1` hits `null`, so `tail.next = l2 (8)` attaches `[8]` in $O(1)$. Result: `[1 -> 2 -> 3 -> 4 -> 7 -> 8]`."
        },
        visual: {
          title: "In-Place Sorted Merge via Dummy + Tail Pointer",
          caption: "tail stitches the smaller front node at each step, then attaches the remaining non-empty chain in O(1).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 1: Compare 1 vs 2 -> attach 1",
                statusNote: "l1 advances to 4; l2 stays at 2",
                cells: [
                  { label: "dummy->1", highlight: "success" },
                  { label: "l1: [4,7]", highlight: "accent" },
                  { label: "l2: [2,3,8]", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Steps 2-3: Attach 2, then 3",
                statusNote: "l2 advances to 8; l1 at 4",
                cells: [
                  { label: "1->2->3", highlight: "success" },
                  { label: "l1: [4,7]", highlight: "accent" },
                  { label: "l2: [8]", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Steps 4-5: Attach 4, 7 -> l1 == null",
                statusNote: "tail.next = l2 attaches [8] in O(1)!",
                cells: [
                  { label: "1->2->3->4->7->8", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "dummy & tail", desc: "Builds merged chain without special-casing initial head." },
            { label: "O(1) Remainder Hook", desc: "tail.next = (l1 != null ? l1 : l2) finishes immediately." }
          ],
          walkthroughSteps: [
            "Initialize dummy(0) and tail = dummy.",
            "While both l1 and l2 are non-null, link smaller head to tail.next and advance both.",
            "Attach leftover non-null chain directly to tail.next and return dummy.next."
          ]
        },
        examples: [
          {
            title: "In-Place Iterative Merge in C++",
            description: "O(n + m) time, O(1) extra space, zero node allocations.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
Node* mergeSorted(Node* l1, Node* l2) {
    Node dummy(0);
    Node* tail = &dummy;
    while (l1 && l2) {
        if (l1->data <= l2->data) { tail->next = l1; l1 = l1->next; }
        else { tail->next = l2; l2 = l2->next; }
        tail = tail->next;
    }
    tail->next = l1 ? l1 : l2;
    return dummy.next;
}
int main() {
    Node* a = new Node(1); a->next = new Node(4); a->next->next = new Node(7);
    Node* b = new Node(2); b->next = new Node(3); b->next->next = new Node(8);
    for (Node* c = mergeSorted(a, b); c; c = c->next) std::cout << c->data << " ";
}`,
            output: `1 2 3 4 7 8 `
          },
          {
            title: "Merge Two Sorted Lists in Java",
            description: "Clean iterative dummy-node merge.",
            language: "java",
            code: `public class MergeSortedLists {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node merge(Node l1, Node l2) {
        Node dummy = new Node(0), tail = dummy;
        while (l1 != null && l2 != null) {
            if (l1.data <= l2.data) { tail.next = l1; l1 = l1.next; }
            else { tail.next = l2; l2 = l2.next; }
            tail = tail.next;
        }
        tail.next = (l1 != null) ? l1 : l2;
        return dummy.next;
    }
    public static void main(String[] args) {
        Node a = new Node(1); a.next = new Node(4);
        Node b = new Node(2); b.next = new Node(3);
        for (Node c = merge(a, b); c != null; c = c.next) System.out.print(c.data + " ");
    }
}`,
            output: `1 2 3 4 `
          }
        ],
        complexity: {
          timeBest: "O(min(n, m)) when one list exhausts early!",
          timeAverage: "O(n + m)",
          timeWorst: "O(n + m)",
          space: "O(1) iterative (O(n + m) recursive)",
          notes: "Best case is O(min(n, m)) because the remaining tail hooks up in O(1)!"
        },
        prosCons: {
          advantages: [
            "True O(1) auxiliary space iteratively (unlike array merge which needs O(n + m)).",
            "Reuses existing heap nodes cleanly."
          ],
          disadvantages: [
            "Mutates `next` pointers of input lists `l1` and `l2`."
          ],
          useCases: [
            "Merge Two Sorted Lists (LC 21), Merge K Sorted Lists (LC 23 via Min-Heap), Merge Sort on Linked Lists."
          ]
        },
        examPoints: [
          "Best-case time complexity of merging two sorted *linked lists* of lengths $n$ and $m$ is $O(\\min(n, m))$ (when all elements of the shorter list come first), whereas merging two sorted *arrays* is always $\\Theta(n + m)$!",
          "Always prefer iterative over recursive merge in production/exams so space is $O(1)$, not $O(n + m)$."
        ],
        relatedConceptIds: ["dsa-ll-middle", "dsa-ll-singly"],
        quickRevision: [
          {
            id: "qr-ll-mrg-1",
            type: "Comparison",
            question: "Why is merging two sorted linked lists O(1) extra space while merging two sorted arrays is O(n + m) space?",
            answer: "Linked lists simply rewire `next` pointers among existing nodes; arrays must copy elements into a contiguous output buffer.",
            explanation: "Also, once one linked list finishes, the entire remaining tail of the other attaches in O(1)."
          },
          {
            id: "qr-ll-mrg-2",
            type: "Technical",
            question: "What is the best-case time complexity to merge `[1, 2, 3]` with `[100, 101, ..., 1000000]` as linked lists?",
            answer: "O(min(n, m)) = 3 comparisons.",
            explanation: "After `1, 2, 3` are attached, `l1` becomes `null` and the entire million-node `l2` chain connects in O(1) via `tail.next = l2`."
          }
        ]
      },

      // 21. Intersection of Two Linked Lists
      {
        id: "dsa-ll-intersection",
        title: "Intersection of Two Linked Lists",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Doubly, Circular & Merge Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Intersection of Two Linked Lists** finds the first shared node (by **memory address/reference**, not value) where two singly linked lists merge into a common Y-shaped tail—solved cleanly in **$O(n + m)$ time and $O(1)$ space** using the **Two-Pointer Path Equalization** trick.",
        whyItExists:
          "Because the two lists can have different prefix lengths ($A = a + c$, $B = b + c$), walking both from their heads at once reaches the junction at different times. Redirecting each finished pointer to the other list's head makes both travel the exact same distance $a + b + c$!",
        howItWorks:
          "- **Pointer Switching Algorithm**: Initialize `pA = headA`, `pB = headB`.\n\n- **Loop `while (pA != pB)`**:\n  - `pA = (pA == null) ? headB : pA.next;`.\n  - `pB = (pB == null) ? headA : pB.next;`.\n\n- **Why It Terminates Safely Even Without Intersection**:\n  - **If Intersection Exists**: `pA` walks $a + c + b$ and `pB` walks $b + c + a$, so both arrive at the shared junction simultaneously!\n  - **If Disjoint (`c == 0`)**: Both walk $a + b$ steps and become `null == null` simultaneously, returning `null` (no infinite loop!).",
        keyDetails: [
          "**Must Switch to Other Head ON `null`, NOT on `next == null`**: Passing *through* `null` once ensures disjoint lists meet at `null == null` instead of looping forever!",
          "**Reference Equality (`pA == pB`)**: Never compare `pA.data == pB.data`; two disjoint lists can have matching values at different addresses.",
          "**No Reverse Needed**: Preserves original list structures completely."
        ],
        workedExample: {
          title: "Y-Junction at Node 8: A=[4 -> 1 -> 8 -> 5], B=[5 -> 6 -> 1 -> 8 -> 5]",
          scenario: "List A has prefix `a = 2` (`4 -> 1`), List B has prefix `b = 3` (`5 -> 6 -> 1`), shared tail `c = 2` (`8 -> 5`).",
          expectedOutcome:
            "`pA` walks `4,1,8,5,null,5,6,1 -> 8` (8 steps). `pB` walks `5,6,1,8,5,null,4,1 -> 8` (8 steps). Both meet at shared node `8`!"
        },
        visual: {
          title: "Two-Pointer Path Equalization on Y-Shaped Lists",
          caption: "Switching heads cancels prefix length difference (a vs b): both pointers travel a + c + b steps to meet at 8.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "la",
                title: "Prefix A (a = 2)",
                subtitle: "4 -> 1",
                items: ["pA walks A then switches to headB"],
                tone: "accent"
              },
              {
                id: "lb",
                title: "Prefix B (b = 3)",
                subtitle: "5 -> 6 -> 1",
                items: ["pB walks B then switches to headA"],
                tone: "warn"
              },
              {
                id: "shared",
                title: "Shared Tail (c = 2)",
                subtitle: "8 (junction) -> 5 -> null",
                items: ["pA == pB at node 8 after a+b+c = 7 hops"],
                tone: "success"
              }
            ],
            links: [
              { from: "la", to: "shared", label: "-> 8" },
              { from: "lb", to: "shared", label: "-> 8" }
            ]
          },
          components: [
            { label: "Prefix Difference", desc: "A has 2 nodes before 8; B has 3 nodes before 8." },
            { label: "Equalized Path", desc: "pA covers (a+c)+b = 7 steps; pB covers (b+c)+a = 7 steps -> collide at 8." }
          ],
          walkthroughSteps: [
            "Start pA = 4 (headA), pB = 5 (headB).",
            "pA finishes A first (at step 4 -> null) and jumps to headB (5); pB finishes B at step 5 -> null and jumps to headA (4).",
            "At step 7, both pA and pB land on shared node 8 simultaneously (pA == pB)."
          ]
        },
        examples: [
          {
            title: "Two-Pointer Intersection in C++",
            description: "O(n + m) time, O(1) space, handles both intersecting and disjoint lists.",
            language: "cpp",
            code: `#include <iostream>
struct Node { int data; Node* next; Node(int x) : data(x), next(nullptr) {} };
Node* getIntersection(Node* headA, Node* headB) {
    Node *pA = headA, *pB = headB;
    while (pA != pB) {
        pA = (pA == nullptr) ? headB : pA->next;
        pB = (pB == nullptr) ? headA : pB->next;
    }
    return pA;
}
int main() {
    Node* common = new Node(8); common->next = new Node(5);
    Node* a = new Node(4); a->next = new Node(1); a->next->next = common;
    Node* b = new Node(5); b->next = new Node(6); b->next->next = new Node(1);
    b->next->next->next = common;
    Node* ans = getIntersection(a, b);
    std::cout << "Intersection = " << (ans ? ans->data : -1) << "\\n";
}`,
            output: `Intersection = 8`
          },
          {
            title: "Two-Pointer Intersection in Java",
            description: "Clean 5-line pointer-switching solution.",
            language: "java",
            code: `public class IntersectionLists {
    static class Node { int data; Node next; Node(int d) { data = d; } }
    static Node getIntersectionNode(Node headA, Node headB) {
        Node pA = headA, pB = headB;
        while (pA != pB) {
            pA = (pA == null) ? headB : pA.next;
            pB = (pB == null) ? headA : pB.next;
        }
        return pA;
    }
    public static void main(String[] args) {
        Node common = new Node(8); common.next = new Node(5);
        Node a = new Node(4); a.next = new Node(1); a.next.next = common;
        Node b = new Node(5); b.next = new Node(6); b.next.next = common;
        System.out.println("Intersection = " + getIntersectionNode(a, b).data);
    }
}`,
            output: `Intersection = 8`
          }
        ],
        complexity: {
          timeBest: "O(min(n, m)) if same prefix length",
          timeAverage: "O(n + m)",
          timeWorst: "O(n + m) (at most 2 passes)",
          space: "O(1)",
          notes: "Alternative length-difference alignment method also runs in O(n + m) time, O(1) space."
        },
        prosCons: {
          advantages: [
            "Optimal O(n + m) time and O(1) space in just 5 lines of code.",
            "Does not modify either list."
          ],
          disadvantages: [
            "If either input list contains a cycle, `while (pA != pB)` could loop forever without cycle handling."
          ],
          useCases: [
            "Intersection of Two Linked Lists (LC 160), Git commit merge-base ancestor checks."
          ]
        },
        examPoints: [
          "Why does a Y-intersection ALWAYS share the entire tail up to `null` (never splitting back apart)? Because each singly linked node has only ONE `next` pointer!",
          "Trap: Writing `pA = (pA.next == null) ? headB : pA.next;` skips `null` and causes an **infinite loop** when the lists do NOT intersect! Always switch when `pA == null`."
        ],
        relatedConceptIds: ["dsa-ll-singly", "dsa-ll-floyd-cycle"],
        quickRevision: [
          {
            id: "qr-ll-int-1",
            type: "Output-Based",
            question: "What happens on two DISJOINT lists `A=[1->2]` and `B=[3->4->5]` if you write `pA = (pA.next == null) ? headB : pA.next;` instead of checking `pA == null`?",
            answer: "Infinite loop!",
            explanation: "Because `pA` and `pB` never visit `null`, they bounce between A and B forever without meeting at `null == null`."
          },
          {
            id: "qr-ll-int-2",
            type: "Conceptual",
            question: "Why can't two Singly Linked Lists intersect at a node and then diverge back into two separate tails?",
            answer: "Each node has only one `next` pointer, so once two lists share a node, all subsequent nodes are identical.",
            explanation: "Intersection of singly linked lists always forms a Y-shape, never an X-shape."
          }
        ]
      }
    ]
  }
];
