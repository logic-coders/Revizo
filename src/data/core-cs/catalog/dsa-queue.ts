import { CoreCSTopic } from "@/types/core-cs";

export const DSA_QUEUE_TOPICS: CoreCSTopic[] = [
  {
    id: "dsa-t-queue",
    title: "Queue, Circular Queue, Deque & Priority Queue",
    moduleId: "dsa-mod-stack-queue",
    moduleTitle: "Module 3 · Stack & Queue",
    summary:
      "First-In-First-Out (FIFO) queues, ENQUEUE/DEQUEUE operations, FRONT and REAR pointer invariants, linear vs circular array wrap-around, linked-list queues, Priority Queues, Deques (input/output restricted), boundary errors, and real-world system/BFS applications.",
    concepts: [
      {
        id: "dsa-queue-intro",
        title: "Queue Introduction",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Queue Fundamentals",
        syllabusTags: ["Programming Concepts (30%)"],
        interactiveType: "stack-queue",
        definition:
          "A **Queue** is a linear Abstract Data Type (ADT) with **two** designated access ends: insertions occur exclusively at the **REAR** (tail), while deletions occur exclusively at the **FRONT** (head).",
        whyItExists:
          "Real-world service pipelines—network packets, printer jobs, and CPU ready queues—must process requests fairly in arrival order rather than letting latecomers jump ahead.",
        howItWorks:
          "- **Two-End Separation**: `enqueue(x)` appends at `REAR`, whereas `dequeue()` removes from `FRONT`.\n\n- **Opaque Interior**: Callers cannot read or splice middle entries directly.\n\n- **Standard Contract**: Exposes `enqueue(x)`, `dequeue()`, `front()` / `peek()`, `isEmpty()`, and `size()` (plus `isFull()` for bounded queues).",
        keyDetails: [
          "**Two-Pointer Design**: Unlike a Stack (single `TOP`), a Queue tracks both `FRONT` and `REAR` so both ends operate in $O(1)$.",
          "**Java Queue Idiom**: `Queue<Integer> q = new ArrayDeque<>()` (preferred over `LinkedList` due to contiguous cache locality and zero per-node GC overhead).",
          "**C++ STL Queue**: `std::queue<T>` wraps `std::deque<T>` by default and exposes `push()`, `pop()`, `front()`, `back()`, `empty()`, and `size()`."
        ],
        workedExample: {
          title: "Ticket Counter Request Pipeline",
          scenario:
            "Customers `A`, `B`, and `C` arrive in order at a service counter. Serve one customer using `dequeue()`.",
          expectedOutcome:
            "Queue holds `[A (FRONT), B, C (REAR)]`. One `dequeue()` serves `A`, advancing `FRONT` to `B` while `C` stays at `REAR`."
        },
        visual: {
          title: "Horizontal Queue with Separate FRONT and REAR Ends",
          caption: "New items enter at `REAR` (`C`); oldest items exit from `FRONT` (`A`).",
          spec: {
            kind: "stack-queue",
            mode: "queue",
            frontLabel: "FRONT (Exit)",
            rearLabel: "REAR (Entry)",
            items: [
              { label: "A (FRONT)", highlight: true },
              { label: "B" },
              { label: "C (REAR)", highlight: true }
            ]
          },
          components: [
            { label: "FRONT (Head)", desc: "Points to `A`, the oldest waiting element ready for `dequeue()`." },
            { label: "REAR (Tail)", desc: "Points to `C`, where the next `enqueue(D)` will attach." }
          ],
          walkthroughSteps: [
            "Enqueue `A`, then `B`, then `C` sequentially at `REAR`.",
            "`FRONT` stays anchored on `A` while `REAR` advances to `C`.",
            "Calling `dequeue()` removes `A` from `FRONT` in $O(1)$, leaving `[B (FRONT), C (REAR)]`."
          ]
        },
        examples: [
          {
            title: "Using `std::queue` in C++ and `ArrayDeque` in Java",
            description: "Standard library queue initialization, enqueue, front inspection, and dequeue.",
            language: "cpp",
            code: `#include <iostream>
#include <queue>
#include <string>

int main() {
    std::queue<std::string> q;
    q.push("A");
    q.push("B");
    q.push("C");

    std::cout << "Front: " << q.front() << ", Rear: " << q.back() << "\\n";
    q.pop();
    std::cout << "After dequeue -> Front: " << q.front() << "\\n";
    return 0;
}`,
            output: `Front: A, Rear: C
After dequeue -> Front: B`
          },
          {
            title: "Java `Queue` Interface Backed by `ArrayDeque`",
            description: "Using `offer()`, `peek()`, and `poll()` safely without throwing on empty.",
            language: "java",
            code: `import java.util.ArrayDeque;
import java.util.Queue;

public class QueueIntroDemo {
    public static void main(String[] args) {
        Queue<String> q = new ArrayDeque<>();
        q.offer("A");
        q.offer("B");
        q.offer("C");
        System.out.println("Front: " + q.peek());
        System.out.println("Served: " + q.poll() + ", Next: " + q.peek());
    }
}`,
            output: `Front: A
Served: A, Next: B`
          }
        ],
        complexity: {
          timeBest: "O(1) enqueue / dequeue / front",
          timeAverage: "O(1)",
          timeWorst: "O(1) (O(n) rare resize in dynamic ArrayDeque)",
          space: "O(n) for n queued elements",
          notes: "Arbitrary middle lookup takes O(n) via draining."
        },
        prosCons: {
          advantages: [
            "Guarantees strict arrival-order fairness in O(1) per end operation",
            "Decouples asynchronous producers (`REAR`) from consumers (`FRONT`)"
          ],
          disadvantages: [
            "No O(1) random access or priority preemption",
            "Naive linear array implementations waste freed front slots"
          ],
          useCases: [
            "Breadth-First Search (BFS) shortest-path discovery",
            "OS I/O buffers, printer spoolers, and message brokers"
          ]
        },
        comparisonTable: {
          title: "Stack vs Queue ADT",
          headers: ["Dimension", "Stack", "Queue"],
          rows: [
            ["Ordering Principle", "LIFO (Last-In, First-Out)", "FIFO (First-In, First-Out)"],
            ["Active Ends", "1 end (`TOP`)", "2 ends (`FRONT` & `REAR`)"],
            ["Insert / Delete Names", "`push()` / `pop()`", "`enqueue()` / `dequeue()`"],
            ["Graph Traversal", "DFS (Depth-First Search)", "BFS (Breadth-First Search)"]
          ]
        },
        examPoints: [
          "Java `Queue` offers two method pairs: throwing (`add`, `remove`, `element`) vs non-throwing sentinel (`offer`, `poll`, `peek`).",
          "C++ `std::queue::pop()` removes the `front()` element and returns `void`—never `back()`!"
        ],
        relatedConceptIds: ["dsa-queue-fifo", "dsa-queue-enqueue", "dsa-stack-intro"],
        quickRevision: [
          {
            id: "qr-dsa-queue-intro-1",
            type: "Comparison",
            question: "How do the access points of a Queue differ from those of a Stack?",
            answer: "A Stack inserts and deletes at one end (`TOP`), whereas a Queue inserts at `REAR` and deletes at `FRONT`.",
            explanation: "Separating entry and exit preserves arrival order."
          },
          {
            id: "qr-dsa-queue-intro-2",
            type: "Technical",
            question: "In Java `Queue<E>`, what is the difference between `poll()` and `remove()` on an empty queue?",
            answer: "`poll()` returns `null`, whereas `remove()` throws `NoSuchElementException`.",
            explanation: "Similarly, `peek()` returns `null` while `element()` throws."
          }
        ]
      },
      {
        id: "dsa-queue-fifo",
        title: "FIFO Principle",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Queue Fundamentals",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**FIFO (First-In, First-Out)**—also called **FCFS (First-Come, First-Served)**—is the ordering rule where the oldest item inserted into a structure is always the first item removed.",
        whyItExists:
          "Without FIFO fairness, early requests could wait indefinitely (starvation) whenever newer tasks keep arriving—unacceptable for network buffers, print queues, and level-order graph exploration.",
        howItWorks:
          "- **Order Preservation**: If elements arrive as $E_1, E_2, E_3$, they occupy positions strictly in arrival order from `FRONT` to `REAR`.\n\n- **No Reordering**: Regardless of how `enqueue` and `dequeue` interleave over time, the relative exit order of all items is fixed to $E_1, E_2, E_3$.\n\n- **Wait-Free Fairness**: Every item waits behind only the items that arrived *before* it.",
        keyDetails: [
          "**Single Valid Permutation**: Unlike a Stack ($C_n$ Catalan permutations), a FIFO Queue has **exactly 1** possible output sequence for any arrival sequence.",
          "**Zero Starvation**: Assuming finite processing time per item, every queued task eventually reaches `FRONT`.",
          "**Level-by-Level Guarantees**: In BFS, FIFO guarantees distance-$k$ nodes exit before distance-$(k+1)$ nodes."
        ],
        workedExample: {
          title: "FIFO Preservation Under Interleaved Operations",
          scenario:
            "Execute `enqueue(10)`, `enqueue(20)`, `dequeue()`, `enqueue(30)`, `dequeue()`, `dequeue()` on an initially empty queue.",
          expectedOutcome:
            "Even though `30` arrived after `dequeue()` ran once, the dequeued values are strictly `[10, 20, 30]` in exact arrival order."
        },
        visual: {
          title: "FIFO Arrival vs Exit Order Under Interleaving",
          caption: "Exit order (`10 -> 20 -> 30`) always matches arrival order (`10 -> 20 -> 30`).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. enqueue(10), enqueue(20)",
                statusNote: "10 arrived first -> sits at FRONT",
                cells: [
                  { label: "10 (FRONT)", highlight: "accent" },
                  { label: "20 (REAR)" }
                ]
              },
              {
                stepTitle: "2. dequeue() -> 10",
                statusNote: "Oldest item 10 exits first; 20 becomes FRONT",
                cells: [
                  { label: "OUT: 10", highlight: "success" },
                  { label: "20 (FRONT/REAR)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "3. enqueue(30)",
                statusNote: "30 queues behind 20 at REAR",
                cells: [
                  { label: "20 (FRONT)", highlight: "accent" },
                  { label: "30 (REAR)" }
                ]
              },
              {
                stepTitle: "4. dequeue() twice -> 20, 30",
                statusNote: "Output matches arrival: [10, 20, 30]",
                cells: [
                  { label: "Queue Empty", highlight: "dim" },
                  { label: "OUT: 10, 20, 30", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Arrival Stream", desc: "`10 -> 20 -> 30` enter sequentially." },
            { label: "Exit Stream", desc: "`10 -> 20 -> 30` depart in identical order." }
          ],
          walkthroughSteps: [
            "`10` and `20` enter at `REAR`; `10` sits at `FRONT`.",
            "First `dequeue()` outputs `10`, shifting `FRONT` onto `20`.",
            "`30` enters behind `20`; subsequent `dequeue()` calls output `20` and `30`, yielding `[10, 20, 30]`."
          ]
        },
        examples: [
          {
            title: "Simulating FIFO Interleaving in C++",
            description: "Confirming arrival order equals exit order across mixed operations.",
            language: "cpp",
            code: `#include <iostream>
#include <queue>

int main() {
    std::queue<int> q;
    q.push(10); q.push(20);
    std::cout << q.front() << " "; q.pop();
    q.push(30);
    while (!q.empty()) {
        std::cout << q.front() << " ";
        q.pop();
    }
    std::cout << "\\n";
    return 0;
}`,
            output: `10 20 30`
          }
        ],
        complexity: {
          timeBest: "O(1) per FIFO step",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(n)",
          notes: "Ordering invariant holds with zero sorting or comparison overhead."
        },
        prosCons: {
          advantages: [
            "Eliminates starvation under continuous arrivals",
            "Predictable, deterministic ordering"
          ],
          disadvantages: [
            "Urgent high-priority tasks must wait behind older low-priority tasks (solved by Priority Queue)"
          ],
          useCases: [
            "FCFS CPU scheduling and disk request queues",
            "Packet buffering in routers (preventing out-of-order delivery)"
          ]
        },
        examPoints: [
          "How many distinct output sequences can a FIFO Queue produce when $n$ distinct items are pushed in order? Always **1** (unlike a Stack, which produces $C_n$).",
          "Reversing a FIFO Queue requires an auxiliary **Stack** (dequeue all into stack -> pop all back into queue)."
        ],
        relatedConceptIds: ["dsa-queue-intro", "dsa-stack-lifo", "dsa-queue-priority"],
        quickRevision: [
          {
            id: "qr-dsa-queue-fifo-1",
            type: "Output-Based",
            question: "How many valid output permutations can be generated by passing `1, 2, 3, 4` through a FIFO queue with interleaved `enqueue`/`dequeue`?",
            answer: "Exactly `1` (`1, 2, 3, 4`).",
            explanation: "FIFO never reorders elements relative to their arrival sequence."
          },
          {
            id: "qr-dsa-queue-fifo-2",
            type: "Conceptual",
            question: "Which auxiliary data structure is needed to reverse all elements of a FIFO Queue in $O(n)$ time?",
            answer: "A LIFO **Stack** (or recursion call stack).",
            explanation: "Dequeueing into a stack reverses order once popped back into the queue."
          }
        ]
      },
      {
        id: "dsa-queue-enqueue",
        title: "ENQUEUE Operation",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Core Operations & Pointers",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**`enqueue(x)`** inserts a new element `x` at the **REAR** end of a queue after verifying available capacity.",
        whyItExists:
          "Appending strictly at `REAR` avoids shifting any waiting elements in the queue, keeping arrival registration $O(1)$.",
        howItWorks:
          "- **Step 1 (Overflow Guard)**: In bounded queues, check `isFull()` first (`rear == cap - 1` in linear array, or `(rear + 1) % cap == front` in circular array).\n\n- **Step 2 (First-Element Transition)**: If the queue was empty (`front == -1`), initialize `front = 0` as well as `rear = 0`.\n\n- **Step 3 (Advance `rear` & Write)**: Increment `rear` (`rear + 1`, or `(rear + 1) % cap` in circular queues) and assign `arr[rear] = x`.",
        keyDetails: [
          "**Empty-to-Non-Empty Edge Case**: When inserting the very first item, BOTH `front` and `rear` must move from `-1` to `0`.",
          "**Linked-List Enqueue**: Allocate `node(x)`; if `rear == nullptr`, set `front = rear = node`; else set `rear->next = node; rear = node;`.",
          "**Never Modifies `front` on Subsequent Inserts**: Once non-empty, `enqueue` touches only `rear` (and `size`)."
        ],
        workedExample: {
          title: "Enqueueing `10`, `20`, `30` into Empty Linear Array (`cap = 4`)",
          scenario:
            "Start with `front = -1, rear = -1` on `arr[4]` and execute `enqueue(10)`, `enqueue(20)`, `enqueue(30)`.",
          expectedOutcome:
            "`enqueue(10)` sets `front = 0, rear = 0`; `enqueue(20)` sets `rear = 1`; `enqueue(30)` sets `rear = 2`, leaving `arr = [10, 20, 30, _]`."
        },
        visual: {
          title: "Step-by-Step `enqueue()` Trace with `front` and `rear`",
          caption: "First insertion initializes both `front` and `rear` to `0`; later insertions advance `rear` only.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Initial: front = -1, rear = -1",
                statusNote: "Queue is empty",
                cells: [
                  { label: "0: _", highlight: "dim" },
                  { label: "1: _", highlight: "dim" },
                  { label: "2: _", highlight: "dim" },
                  { label: "3: _", highlight: "dim" }
                ]
              },
              {
                stepTitle: "enqueue(10) -> front = 0, rear = 0",
                statusNote: "First item sets BOTH front & rear to 0",
                cells: [
                  { label: "0: 10 (F, R)", highlight: "accent" },
                  { label: "1: _", highlight: "dim" },
                  { label: "2: _", highlight: "dim" },
                  { label: "3: _", highlight: "dim" }
                ]
              },
              {
                stepTitle: "enqueue(20) -> front = 0, rear = 1",
                statusNote: "Only rear advances",
                cells: [
                  { label: "0: 10 (F)" },
                  { label: "1: 20 (R)", highlight: "accent" },
                  { label: "2: _", highlight: "dim" },
                  { label: "3: _", highlight: "dim" }
                ]
              },
              {
                stepTitle: "enqueue(30) -> front = 0, rear = 2",
                statusNote: "3 elements queued; slot 3 free",
                cells: [
                  { label: "0: 10 (F)" },
                  { label: "1: 20" },
                  { label: "2: 30 (R)", highlight: "success" },
                  { label: "3: _", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Empty Transition", desc: "`front == -1` triggers `front = 0` on the first insert." },
            { label: "REAR Cursor", desc: "Advances rightward (`0 -> 1 -> 2`) on each subsequent `enqueue`." }
          ],
          walkthroughSteps: [
            "Start empty with `front = -1, rear = -1`.",
            "`enqueue(10)` detects `front == -1`, sets `front = 0` and `rear = 0`, and writes `10`.",
            "`enqueue(20)` and `enqueue(30)` advance `rear` to `1` and `2` while `front` stays at `0`."
          ]
        },
        examples: [
          {
            title: "Guarded `enqueue()` in C++",
            description: "Handles empty-to-single initialization and overflow protection.",
            language: "cpp",
            code: `#include <iostream>
constexpr int CAP = 4;

struct LinearQueue {
    int arr[CAP];
    int front = -1, rear = -1;

    bool enqueue(int x) {
        if (rear == CAP - 1) return false; // Overflow
        if (front == -1) front = 0;
        arr[++rear] = x;
        return true;
    }
};

int main() {
    LinearQueue q;
    q.enqueue(10); q.enqueue(20); q.enqueue(30);
    std::cout << "front=" << q.front << ", rear=" << q.rear
              << ", arr[rear]=" << q.arr[q.rear] << "\\n";
    return 0;
}`,
            output: `front=0, rear=2, arr[rear]=30`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1) fixed/linked / O(n) dynamic array resize",
          space: "O(1) per insertion",
          notes: "Zero shifting of earlier elements."
        },
        prosCons: {
          advantages: [
            "Constant-time append at `REAR`",
            "Works uniformly across arrays, circular buffers, and linked lists"
          ],
          disadvantages: [
            "Must remember the `front == -1` edge case on first insertion if not using a `size` counter"
          ],
          useCases: [
            "Adding newly discovered neighbor vertices in BFS",
            "Appending incoming HTTP requests to a worker pool queue"
          ]
        },
        examPoints: [
          "When inserting the 1st element into an array queue initialized with `front = -1, rear = -1`, forgetting `front = 0` breaks the subsequent `dequeue()`!",
          "In a linked-list queue, forgetting to update `front = newNode` when `front == nullptr` leaves an empty front pointer."
        ],
        relatedConceptIds: ["dsa-queue-dequeue", "dsa-queue-front-rear", "dsa-queue-circular"],
        quickRevision: [
          {
            id: "qr-dsa-queue-enq-1",
            type: "Technical",
            question: "When `enqueue(x)` runs on an empty array queue (`front = -1, rear = -1`), what must happen to `front` and `rear`?",
            answer: "Both `front` and `rear` must be set to `0` (not just `rear`).",
            explanation: "Because index `0` is simultaneously the first and last element in a 1-item queue."
          },
          {
            id: "qr-dsa-queue-enq-2",
            type: "Output-Based",
            question: "After 3 `enqueue` calls on an empty linear queue of capacity 5 (`front = -1, rear = -1`), what are `front` and `rear`?",
            answer: "`front = 0`, `rear = 2`.",
            explanation: "First insert sets both to `0`; the next two increment `rear` to `1` and `2`."
          }
        ]
      },
      {
        id: "dsa-queue-dequeue",
        title: "DEQUEUE Operation",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Core Operations & Pointers",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**`dequeue()`** removes and returns the element at **FRONT** and advances the `FRONT` pointer to the next oldest item—never shifting subsequent items backward in memory.",
        whyItExists:
          "Shifting `arr[1..n-1]` left by one slot on every removal would degrade `dequeue()` to $O(n)$. Advancing `front++` achieves removal in strict $O(1)$ time.",
        howItWorks:
          "- **Step 1 (Underflow Guard)**: Check `isEmpty()` (`front == -1` or `front > rear`); abort if empty.\n\n- **Step 2 (Read Value)**: Save `val = arr[front]` (and null object reference in Java).\n\n- **Step 3 (Reset or Advance)**: If `front == rear` (removing the *last* element), reset `front = rear = -1` so the queue cleanly returns to empty; otherwise advance `front = front + 1` (or `(front + 1) % cap` in circular queues).",
        keyDetails: [
          "**Never Shift Elements**: Advancing `front` keeps `dequeue()` $O(1)$ instead of $O(n)$.",
          "**Last-Element Reset (`front == rear`)**: Resetting both pointers to `-1` when the final item leaves prevents false-empty/false-full states.",
          "**Linked-List Edge Case**: When `front` becomes `nullptr` after removing the last node, you MUST also set `rear = nullptr` to avoid a dangling tail pointer!"
        ],
        workedExample: {
          title: "Draining `[10, 20]` Down to Empty State",
          scenario:
            "Starting with `arr = [10, 20, _, _]`, `front = 0, rear = 1`, perform two `dequeue()` calls.",
          expectedOutcome:
            "First `dequeue()` returns `10` and sets `front = 1` (`front == rear`). Second `dequeue()` sees `front == rear`, returns `20`, and resets `front = -1, rear = -1`."
        },
        visual: {
          title: "O(1) `dequeue()` Advancing `front` and Resetting on Last Item",
          caption: "No array elements shift left; removing the last item resets `front = rear = -1`.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Initial: front = 0, rear = 1",
                statusNote: "Active items: [10, 20]",
                cells: [
                  { label: "0: 10 (F)", highlight: "accent" },
                  { label: "1: 20 (R)" }
                ]
              },
              {
                stepTitle: "1st dequeue() -> 10, front = 1",
                statusNote: "front < rear -> simply front++",
                cells: [
                  { label: "0: [freed]", highlight: "dim" },
                  { label: "1: 20 (F, R)", highlight: "success" }
                ]
              },
              {
                stepTitle: "2nd dequeue() -> 20, reset -1",
                statusNote: "front == rear -> reset front = -1, rear = -1",
                cells: [
                  { label: "0: _", highlight: "dim" },
                  { label: "1: _", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "No-Shift Advance", desc: "`front` moves from `0` to `1` in O(1)." },
            { label: "Last-Item Reset", desc: "When `front == rear`, resetting to `-1` reclaims empty linear capacity." }
          ],
          walkthroughSteps: [
            "Check `!isEmpty()`. Read `arr[0]` (`10`). Since `front (0) != rear (1)`, increment `front` to `1`.",
            "On the second `dequeue()`, read `arr[1]` (`20`).",
            "Because `front == rear` (`1 == 1`), reset both `front = -1` and `rear = -1`."
          ]
        },
        examples: [
          {
            title: "Dequeue with Last-Element Reset in Java",
            description: "Clean handling of both standard dequeue and last-item reset.",
            language: "java",
            code: `public class ArrayDequeueDemo {
    static class SimpleQueue {
        int[] arr = new int[4];
        int front = -1, rear = -1;

        void enqueue(int x) {
            if (rear == arr.length - 1) throw new IllegalStateException("Full");
            if (front == -1) front = 0;
            arr[++rear] = x;
        }
        int dequeue() {
            if (front == -1) throw new IllegalStateException("Empty");
            int val = arr[front];
            if (front == rear) { front = -1; rear = -1; }
            else front++;
            return val;
        }
    }
    public static void main(String[] args) {
        SimpleQueue q = new SimpleQueue();
        q.enqueue(10); q.enqueue(20);
        System.out.println("Deq1: " + q.dequeue() + ", Deq2: " + q.dequeue());
        System.out.println("Reset front=" + q.front + ", rear=" + q.rear);
    }
}`,
            output: `Deq1: 10, Deq2: 20
Reset front=-1, rear=-1`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1)",
          notes: "Only pointer adjustment—no element shifting."
        },
        prosCons: {
          advantages: [
            "Strict O(1) removal via pointer increment",
            "Avoids O(n) array compaction on every pop"
          ],
          disadvantages: [
            "In a non-circular linear array, freed front indices remain unusable until the queue empties completely"
          ],
          useCases: [
            "Popping the next graph node in BFS",
            "Dispatching the next job from a task scheduler"
          ]
        },
        examPoints: [
          "Why is `arr[0]` removal in a naive Python `list.pop(0)` or `ArrayList.remove(0)` $O(n)$ instead of $O(1)$? Because those structures shift elements left! Always use a `front` pointer (`deque` / circular buffer) for $O(1)$ dequeue.",
          "In a linked-list queue, when deleting the last node (`front == nullptr`), forgetting `rear = nullptr` leaves a dangling pointer!"
        ],
        relatedConceptIds: ["dsa-queue-enqueue", "dsa-queue-front-rear", "dsa-queue-circular"],
        quickRevision: [
          {
            id: "qr-dsa-queue-deq-1",
            type: "Technical",
            question: "Why does `ArrayList.remove(0)` take $O(n)$ while a circular array queue's `dequeue()` takes $O(1)$?",
            answer: "`ArrayList.remove(0)` shifts all $n-1$ remaining elements left by one index, whereas a queue simply increments `front` without moving elements.",
            explanation: "Advancing a pointer avoids $O(n)$ memory copies."
          },
          {
            id: "qr-dsa-queue-deq-2",
            type: "Scenario",
            question: "In a linked-list queue, you dequeue the only remaining node (`front == rear`) and set `front = front->next` (`nullptr`). What bug occurs if you forget to update `rear`?",
            answer: "`rear` becomes a dangling pointer to freed memory, corrupting the next `enqueue()`.",
            explanation: "Both `front` and `rear` must be set to `nullptr` when the last node is removed."
          }
        ]
      },
      {
        id: "dsa-queue-front-rear",
        title: "FRONT and REAR Pointers",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Operations & Pointers",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**`FRONT`** and **`REAR`** are the two boundary cursors (indices or node pointers) of a queue: `FRONT` addresses the oldest element ready to exit, and `REAR` addresses the newest element most recently inserted.",
        whyItExists:
          "Keeping two independent boundary pointers allows both ends of the queue to execute in $O(1)$ without scanning from one end to the other.",
        howItWorks:
          "- **Empty Invariant**: `front == -1 && rear == -1` (or `front == nullptr && rear == nullptr` in linked lists; alternatively `size == 0`).\n\n- **Single-Element Invariant**: `front == rear` (and `!= -1`). Both pointers reference the sole element.\n\n- **Active Length Formula**: In a linear array (`front != -1`), count is `rear - front + 1`. In a circular array of capacity $N$, count is `(rear - front + N) % N + 1` (when non-empty).",
        keyDetails: [
          "**Pointer Crossing (`front > rear`)**: In simple `front = 0, rear = -1` implementations, `front > rear` denotes emptiness; in `-1/-1` reset implementations, emptiness resets both to `-1`.",
          "**Circular Ambiguity (`(rear + 1) % N == front`)**: If `front == rear` means 1 item AND wrap-around hits `front`, distinguishing 0 vs $N$ items requires either a `size` counter, sentinel empty slot, or `-1` empty convention.",
          "**Peek Both Ends**: `front()` reads `arr[front]` and `back()`/`rear()` reads `arr[rear]` in $O(1)$."
        ],
        workedExample: {
          title: "Pointer Distance & Count on `[_, _, 30, 40, 50, _]`",
          scenario:
            "In a 6-slot array queue, two items were dequeued (`front = 2`) and items `30, 40, 50` remain (`rear = 4`).",
          expectedOutcome:
            "Active count is `rear - front + 1 = 4 - 2 + 1 = 3`, spanning indices `2..4` while slots `0..1` sit vacant."
        },
        visual: {
          title: "FRONT and REAR Cursors Framing Active Queue Window",
          caption: "`front = 2` and `rear = 4` bracket the 3 live elements `[30, 40, 50]`.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "[used]", highlight: "dim" },
              { index: "1", value: "[used]", highlight: "dim" },
              { index: "2", value: "30", highlight: "accent" },
              { index: "3", value: "40", highlight: "accent" },
              { index: "4", value: "50", highlight: "success" },
              { index: "5", value: "_", highlight: "dim" }
            ],
            pointers: [
              { label: "FRONT (2)", cellIndex: 2, color: "accent" },
              { label: "REAR (4)", cellIndex: 4, color: "success" }
            ],
            bracket: { from: 2, to: 4, label: "size = 4 - 2 + 1 = 3" }
          },
          components: [
            { label: "Dead Prefix (`0..1`)", desc: "Previously dequeued slots behind `FRONT`." },
            { label: "Live Window (`2..4`)", desc: "Elements from `FRONT` through `REAR` inclusive." }
          ],
          walkthroughSteps: [
            "Earlier `dequeue()` calls moved `front` from `0` to `2`.",
            "Earlier `enqueue()` calls moved `rear` to `4` (`50`).",
            "Active size equals `rear - front + 1 = 3`; only slot `5` remains ahead of `rear`."
          ]
        },
        examples: [
          {
            title: "Querying Front, Rear, and Count Safely in C++",
            description: "Computing active count from `front` and `rear` indices.",
            language: "cpp",
            code: `#include <iostream>

int queueSize(int front, int rear) {
    return (front == -1) ? 0 : (rear - front + 1);
}

int main() {
    int arr[6] = {0, 0, 30, 40, 50, 0};
    int front = 2, rear = 4;
    std::cout << "Size=" << queueSize(front, rear)
              << ", Front=" << arr[front]
              << ", Rear=" << arr[rear] << "\\n";
    return 0;
}`,
            output: `Size=3, Front=30, Rear=50`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1) extra space for two integers/pointers",
          notes: "Two cursor variables replace O(n) tail traversal."
        },
        prosCons: {
          advantages: [
            "Enables O(1) operations at both ends of arrays and linked lists",
            "Size can be derived arithmetically from pointer positions"
          ],
          disadvantages: [
            "Off-by-one bugs are common when mixing `front = -1` vs `front = 0` conventions"
          ],
          useCases: [
            "Sliding-window tracking and ring-buffer producer/consumer cursors"
          ]
        },
        examPoints: [
          "In a non-empty linear array queue (`front != -1`), the number of elements is ALWAYS `rear - front + 1` (remember the `+ 1`!).",
          "When `front == rear != -1`, the queue holds **1** element—NOT 0."
        ],
        relatedConceptIds: ["dsa-queue-enqueue", "dsa-queue-dequeue", "dsa-queue-array-impl"],
        quickRevision: [
          {
            id: "qr-dsa-queue-fr-1",
            type: "Output-Based",
            question: "In a linear array queue with `front = 3` and `rear = 7`, how many elements are currently in the queue?",
            answer: "`5` elements (`7 - 3 + 1 = 5`).",
            explanation: "Both endpoints (`3` and `7`) are inclusive."
          },
          {
            id: "qr-dsa-queue-fr-2",
            type: "Conceptual",
            question: "What does `front == rear` signify in a queue initialized with `front = -1, rear = -1`?",
            answer: "Either empty (if both equal `-1`) OR exactly **1 element** in the queue (if both $\\ge 0$).",
            explanation: "Always check `front != -1` before assuming a single element."
          }
        ]
      },
      {
        id: "dsa-queue-array-impl",
        title: "Array-Based Queue",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Implementations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Array-Based Queue** stores queued items in a contiguous array `arr[0..N-1]` indexed by `front` and `rear`—either as a simple linear queue (which drifts rightward) or a circular ring buffer.",
        whyItExists:
          "Contiguous arrays provide superior CPU cache locality and zero per-node pointer memory, making them ideal when maximum capacity is known or dynamically doubled via circular indexing.",
        howItWorks:
          "- **Linear Array Queue**: `enqueue` increments `rear++`; `dequeue` increments `front++`. Easy to write, **but suffers from false overflow**: once `rear == N - 1`, no new items can be inserted even if `front > 0` left empty slots on the left!\n\n- **Circular Array Upgrade**: Replacing `rear + 1` with `(rear + 1) % N` reclaims freed prefix slots.\n\n- **Dynamic Array Queue (`ArrayDeque`)**: Maintains a circular buffer whose capacity doubles (`2 * N`) and unwraps `[front..rear]` linearly whenever full.",
        keyDetails: [
          "**Drifting / False Overflow Problem**: After $N$ enqueues and $N-1$ dequeues on a naive linear array, `front = N-1, rear = N-1`: `size = 1`, yet `rear == N - 1` blocks further enqueues!",
          "**Why `ArrayDeque` Beats `LinkedList`**: `ArrayDeque` backs Java's `Queue` with a resizable circular array—faster iteration, less RAM, zero GC node pressure.",
          "**Power-of-Two Optimization**: When capacity $N$ is a power of 2, `(idx + 1) & (N - 1)` replaces slow `%` division with a 1-cycle bitwise AND."
        ],
        workedExample: {
          title: "False Overflow in a Capacity-4 Linear Array Queue",
          scenario:
            "On `arr[4]`, enqueue `1, 2, 3, 4` (`rear = 3`), then dequeue `1, 2, 3` (`front = 3`). Now try `enqueue(5)`.",
          expectedOutcome:
            "Even though 3 slots (`0, 1, 2`) are empty, `rear == 3 == cap - 1` causes a **False Overflow** in a naive linear array."
        },
        visual: {
          title: "False Overflow Trap in Linear Array-Based Queue",
          caption: "Slots `0..2` are empty, yet `rear = cap - 1` blocks `enqueue(5)` without wrap-around.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "[empty]", highlight: "dim" },
              { index: "1", value: "[empty]", highlight: "dim" },
              { index: "2", value: "[empty]", highlight: "dim" },
              { index: "3", value: "4", highlight: "warn" }
            ],
            pointers: [{ label: "FRONT=3, REAR=3 (Blocked!)", cellIndex: 3, color: "warn" }],
            bracket: { from: 0, to: 2, label: "3 Wasted Freed Slots" }
          },
          components: [
            { label: "Wasted Prefix (`0..2`)", desc: "Freed by 3 `dequeue()` calls but unreachable linearly." },
            { label: "Blocked `REAR`", desc: "`rear == cap - 1` rejects `enqueue(5)` unless circular modulo is used." }
          ],
          walkthroughSteps: [
            "Enqueued `1, 2, 3, 4` filling indices `0..3` (`front = 0, rear = 3`).",
            "Dequeued `1, 2, 3` advancing `front` to `3`, freeing slots `0, 1, 2`.",
            "Linear check `rear == 3` triggers false overflow despite `size == 1 < 4`—motivating Circular Queues."
          ]
        },
        examples: [
          {
            title: "Resizing Circular Array Queue (How `ArrayDeque` Works) in C++",
            description: "Avoids false overflow and fixed-capacity limits by doubling and unwrapping on full.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>

class DynamicArrayQueue {
    std::vector<int> buf;
    int head = 0, cnt = 0;
    void grow() {
        int oldCap = (int)buf.size();
        std::vector<int> next(oldCap * 2);
        for (int i = 0; i < cnt; ++i) next[i] = buf[(head + i) % oldCap];
        buf.swap(next);
        head = 0;
    }
public:
    DynamicArrayQueue(int cap = 4) : buf(cap) {}
    void enqueue(int x) {
        if (cnt == (int)buf.size()) grow();
        buf[(head + cnt) % buf.size()] = x;
        ++cnt;
    }
    int dequeue() {
        int val = buf[head];
        head = (head + 1) % (int)buf.size();
        --cnt;
        return val;
    }
    int size() const { return cnt; }
};

int main() {
    DynamicArrayQueue q(3);
    q.enqueue(1); q.enqueue(2); q.enqueue(3);
    std::cout << "Deq: " << q.dequeue() << "\\n";
    q.enqueue(4); q.enqueue(5); // wraps & grows cleanly!
    std::cout << "Size: " << q.size() << ", Next: " << q.dequeue() << "\\n";
    return 0;
}`,
            output: `Deq: 1
Size: 4, Next: 2`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1) fixed / O(n) dynamic resize",
          space: "O(capacity)",
          notes: "Circular indexing eliminates false overflow; doubling amortizes resize to O(1)."
        },
        prosCons: {
          advantages: [
            "Cache-friendly contiguous storage with zero pointer overhead",
            "Amortized O(1) enqueue/dequeue when backed by a circular dynamic buffer"
          ],
          disadvantages: [
            "Naive non-circular linear array wastes freed front space (false overflow)",
            "Static capacity caps require upfront sizing"
          ],
          useCases: [
            "Java `ArrayDeque` and C++ `std::deque` ring buffers",
            "High-throughput audio/network ring buffers"
          ]
        },
        examPoints: [
          "What is the major flaw of a **linear** (non-circular) array queue? **False Overflow**: `rear == capacity - 1` can occur even when `size < capacity`.",
          "Always fix false overflow using **circular modulo indexing** `(idx + 1) % capacity`—NOT by shifting elements left on dequeue (which degrades dequeue to $O(n)$)."
        ],
        relatedConceptIds: ["dsa-queue-circular", "dsa-queue-ll-impl", "dsa-queue-front-rear"],
        quickRevision: [
          {
            id: "qr-dsa-queue-arr-1",
            type: "Conceptual",
            question: "What is 'false overflow' in a linear array-based queue and why shouldn't you fix it by shifting elements on `dequeue()`?",
            answer: "False overflow happens when `rear == cap - 1` while freed slots exist before `front`. Shifting elements on every `dequeue()` turns an $O(1)$ operation into $O(n)$; circular modulo arithmetic fixes it in $O(1)$.",
            explanation: "Circular wrap-around reuses freed front slots without moving any element."
          },
          {
            id: "qr-dsa-queue-arr-2",
            type: "Technical",
            question: "Why does `ArrayDeque` perform better than `LinkedList` as a Java `Queue`?",
            answer: "It uses a contiguous circular array (high CPU cache locality, no per-node heap allocation or `next`/`prev` pointers).",
            explanation: "Resizing is rare and amortized $O(1)$."
          }
        ]
      },
      {
        id: "dsa-queue-ll-impl",
        title: "Linked List-Based Queue",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Implementations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Linked List-Based Queue** stores elements in heap-allocated nodes chained from `front` (head) to `rear` (tail), enabling worst-case $O(1)$ `enqueue()` at `rear` and $O(1)$ `dequeue()` at `front` with unlimited dynamic growth.",
        whyItExists:
          "When maximum queue length is unpredictable and dynamic-array resize pauses cannot be tolerated, a linked queue scales smoothly node-by-node with zero false overflow.",
        howItWorks:
          "- **Why `front = head`, `rear = tail`?** Removing from `head` takes $O(1)$ (`front = front->next`), and appending after `tail` using a maintained `rear` pointer also takes $O(1)$ (`rear->next = node; rear = node`). Reversing their roles would force $O(n)$ tail deletion!\n\n- **Enqueue**: Create `node(x)`. If `rear == nullptr`, set `front = rear = node`; else `rear->next = node; rear = node`.\n\n- **Dequeue**: Guard `front == nullptr`. Save `val = front->data`, move `front = front->next`, free old node, and **if `front == nullptr`, set `rear = nullptr`**.",
        keyDetails: [
          "**Pointer Orientation Is Fixed**: `head` MUST be `FRONT` (dequeue) and `tail` MUST be `REAR` (enqueue) in a singly linked list.",
          "**Strict Worst-Case $O(1)$**: Every single `enqueue` and `dequeue` touches at most 2 pointers.",
          "**Boundary Symmetry**: Empty queue has `front == nullptr && rear == nullptr`; 1-node queue has `front == rear != nullptr`."
        ],
        workedExample: {
          title: "Enqueue `30` and Dequeue `10` on `[10 -> 20]`",
          scenario:
            "Given linked queue `front -> [10] -> [20] (rear) -> NULL`, execute `enqueue(30)` followed by `dequeue()`.",
          expectedOutcome:
            "`enqueue(30)` links `20 -> 30` and moves `rear` to `30`. `dequeue()` removes `10` and advances `front` to `20`, leaving `[20 (front) -> 30 (rear)]`."
        },
        visual: {
          title: "Singly Linked Queue (`front = head`, `rear = tail`)",
          caption: "Maintaining both `front` and `rear` keeps enqueue at tail and dequeue at head in strict O(1).",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "20", subLabel: "front (head)", highlight: true },
              { value: "30", subLabel: "rear (tail) -> NULL", highlight: true }
            ]
          },
          components: [
            { label: "`front` (`head`)", desc: "Dequeue reads `front->data` and advances `front = front->next`." },
            { label: "`rear` (`tail`)", desc: "Enqueue attaches `rear->next = newNode` and moves `rear = newNode`." }
          ],
          walkthroughSteps: [
            "Before updates: `front` is `10` and `rear` is `20`.",
            "`enqueue(30)` attaches node `30` after `rear` (`20->next = 30`) and updates `rear` to `30`.",
            "`dequeue()` advances `front` to `20` and frees node `10`, leaving `20 -> 30 -> NULL`."
          ]
        },
        examples: [
          {
            title: "Complete Linked List Queue in C++",
            description: "Properly handles empty-queue enqueue and last-node dequeue reset.",
            language: "cpp",
            code: `#include <iostream>
#include <stdexcept>

struct Node {
    int data;
    Node* next;
    Node(int d) : data(d), next(nullptr) {}
};

class LinkedQueue {
    Node *front = nullptr, *rear = nullptr;
public:
    ~LinkedQueue() { while (!isEmpty()) dequeue(); }
    bool isEmpty() const { return front == nullptr; }
    void enqueue(int x) {
        Node* n = new Node(x);
        if (rear == nullptr) { front = rear = n; return; }
        rear->next = n;
        rear = n;
    }
    int dequeue() {
        if (isEmpty()) throw std::underflow_error("Queue Underflow");
        Node* tmp = front;
        int val = tmp->data;
        front = front->next;
        if (front == nullptr) rear = nullptr; // Crucial reset!
        delete tmp;
        return val;
    }
};

int main() {
    LinkedQueue q;
    q.enqueue(10); q.enqueue(20); q.enqueue(30);
    std::cout << "Dequeued: " << q.dequeue() << "\\n";
    return 0;
}`,
            output: `Dequeued: 10`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1) strict worst-case",
          space: "O(n) + O(n) pointer overhead",
          notes: "No capacity cap or resize copies."
        },
        prosCons: {
          advantages: [
            "Zero false overflow and zero wasted pre-allocated slots",
            "Guaranteed worst-case O(1) per enqueue and dequeue"
          ],
          disadvantages: [
            "Extra pointer memory and heap allocator overhead per node",
            "Poor spatial cache locality across scattered heap blocks"
          ],
          useCases: [
            "Unbounded event queues in concurrent runtimes",
            "Adjacency queues with unpredictable burst sizes"
          ]
        },
        comparisonTable: {
          title: "Circular Array Queue vs Linked List Queue",
          headers: ["Criterion", "Circular Array Queue", "Linked List Queue"],
          rows: [
            ["Capacity", "Fixed (or amortized doubling)", "Dynamic up to heap RAM"],
            ["Worst-Case Enqueue", "O(1) static / O(n) resize", "Strict O(1)"],
            ["Per-Item Memory", "0 extra pointers", "1 `next` pointer per node"],
            ["Cache Efficiency", "High (contiguous buffer)", "Low (pointer chasing)"]
          ]
        },
        examPoints: [
          "Can a circular singly linked list implement a Queue using ONLY a `rear` pointer (without `front`)? YES—`rear->next` IS `front`! Enqueue inserts after `rear` and updates `rear`; dequeue removes `rear->next` in $O(1)$.",
          "In a standard linear singly linked list, `front` MUST be `head` and `rear` MUST be `tail`."
        ],
        relatedConceptIds: ["dsa-queue-array-impl", "dsa-queue-dequeue", "dsa-stack-ll-impl"],
        quickRevision: [
          {
            id: "qr-dsa-queue-ll-1",
            type: "Conceptual",
            question: "How can a circular singly linked list implement an $O(1)$ queue using only ONE pointer (`rear`)?",
            answer: "Because `rear->next` points directly to `front`, allowing both `enqueue` (insert after `rear` and move `rear`) and `dequeue` (remove `rear->next`) in $O(1)$.",
            explanation: "Eliminates the separate `front` pointer while keeping O(1) operations."
          },
          {
            id: "qr-dsa-queue-ll-2",
            type: "Technical",
            question: "Why can't `front` be the `tail` and `rear` be the `head` of a singly linked queue?",
            answer: "Because deleting from `tail` (`front`) in a singly linked list requires traversing all $n-1$ nodes to update the previous node's `next` pointer ($O(n)$).",
            explanation: "Deleting at `head` and inserting at `tail` keeps both ends $O(1)$."
          }
        ]
      },
      {
        id: "dsa-queue-circular",
        title: "Circular Queue & Modulo Arithmetic",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Specialized Queues",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Circular Queue (Ring Buffer)** connects the end of a fixed array `arr[N - 1]` logically back to `arr[0]` using **modulo arithmetic** (`(idx + 1) % N`), allowing `REAR` to wrap around and reuse slots freed by `FRONT`.",
        whyItExists:
          "Linear array queues suffer false overflow whenever `rear == N - 1` even if earlier slots were freed by `dequeue()`. Wrap-around achieves 100% slot utilization in strict $O(1)$ time.",
        howItWorks:
          "- **Wrap-Around Advance**: Next rear is `(rear + 1) % N`; next front is `(front + 1) % N`.\n\n- **Disambiguating Full vs Empty**: Because `front` and `rear` can collide at both 0 items and $N$ items, implementations choose one of three standard conventions:\n  1. **Explicit `size` counter** (cleanest): `isEmpty = (size == 0)`, `isFull = (size == N)`.\n  2. **Sacrifice 1 sentinel slot**: `isEmpty = (front == rear)`, `isFull = ((rear + 1) % N == front)` (holds $N - 1$ items).\n  3. **`front = -1` empty marker**: `isEmpty = (front == -1)`, `isFull = ((rear + 1) % N == front)`.\n\n- **Circular Distance**: Elements occupy `(rear - front + N) % N + 1` slots when non-empty.",
        keyDetails: [
          "**Zero Memory Movement**: Reuses freed front indices without shifting any elements.",
          "**Two-Variable Trap**: If you use `(rear + 1) % N == front` without a `size` counter or `-1` marker, a capacity-$N$ array can hold at most $N - 1$ items.",
          "**Power-of-Two Ring Buffers**: OS kernel queues use $N = 2^k$ so `(idx + 1) & (N - 1)` avoids integer division `%`."
        ],
        workedExample: {
          title: "Wrap-Around Trace on Capacity-4 Circular Queue",
          scenario:
            "On capacity `N = 4`: enqueue `10, 20, 30, 40` (`front=0, rear=3`), dequeue `10` (`front=1`), then `enqueue(50)`.",
          expectedOutcome:
            "`nextRear = (3 + 1) % 4 = 0`. `50` writes cleanly into freed slot `0`, yielding `front=1 (20)` and `rear=0 (50)`."
        },
        visual: {
          title: "Circular Queue Ring Wrap-Around (`rear = (3 + 1) % 4 = 0`)",
          caption: "Slot 0 freed by `dequeue(10)` is immediately reclaimed by `enqueue(50)` via `% 4`.",
          spec: {
            kind: "stack-queue",
            mode: "circular-queue",
            capacity: 4,
            frontLabel: "idx 1 (20)",
            rearLabel: "idx 0 (50)",
            items: [
              { label: "0: 50 (REAR)", highlight: true },
              { label: "1: 20 (FRONT)", highlight: true },
              { label: "2: 30" },
              { label: "3: 40" }
            ]
          },
          components: [
            { label: "Modulo Wrap (`(3+1)%4=0`)", desc: "Redirects `rear` from index `3` back to index `0`." },
            { label: "Size / Full Guard", desc: "`size == 4` (or `(rear + 1) % 4 == front`) detects full ring." }
          ],
          walkthroughSteps: [
            "Slots `0..3` hold `[10, 20, 30, 40]` with `front = 0, rear = 3, size = 4`.",
            "`dequeue()` removes `10` and sets `front = (0 + 1) % 4 = 1`, `size = 3`.",
            "`enqueue(50)` computes `rear = (3 + 1) % 4 = 0`, writes `50` into slot `0`, and restores `size = 4`."
          ]
        },
        examples: [
          {
            title: "Circular Queue with Explicit `size` Counter in Java (LeetCode 622)",
            description: "Cleanest bug-free circular queue utilizing full capacity `k`.",
            language: "java",
            code: `public class CircularQueue {
    private final int[] arr;
    private int front = 0, rear = -1, size = 0;

    public CircularQueue(int k) { arr = new int[k]; }
    public boolean isEmpty() { return size == 0; }
    public boolean isFull()  { return size == arr.length; }

    public boolean enQueue(int val) {
        if (isFull()) return false;
        rear = (rear + 1) % arr.length;
        arr[rear] = val;
        size++;
        return true;
    }
    public boolean deQueue() {
        if (isEmpty()) return false;
        front = (front + 1) % arr.length;
        size--;
        return true;
    }
    public int Front() { return isEmpty() ? -1 : arr[front]; }
    public int Rear()  { return isEmpty() ? -1 : arr[rear]; }

    public static void main(String[] args) {
        CircularQueue q = new CircularQueue(4);
        q.enQueue(10); q.enQueue(20); q.enQueue(30); q.enQueue(40);
        q.deQueue();
        q.enQueue(50);
        System.out.println("Front=" + q.Front() + ", Rear=" + q.Rear());
    }
}`,
            output: `Front=20, Rear=50`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(capacity)",
          notes: "100% of allocated slots are usable when tracking `size` or `-1` empty state."
        },
        prosCons: {
          advantages: [
            "Eliminates false overflow completely in O(1)",
            "Zero dynamic heap allocation—ideal for real-time and embedded systems"
          ],
          disadvantages: [
            "Cannot exceed initial fixed capacity without allocating and unwrapping a larger buffer"
          ],
          useCases: [
            "Round-Robin CPU time-slice queues and OS audio/NIC DMA ring buffers",
            "Producer-consumer bounded buffers"
          ]
        },
        examPoints: [
          "Standard formula for advancing circular pointers: `idx = (idx + 1) % N`. For stepping *backward* (in a circular deque): `idx = (idx - 1 + N) % N` (always add `N` before `%` to prevent negative modulo in C++/Java!).",
          "Classic GATE/exam question: In a circular queue of size $N$ with `isFull = ((rear + 1) % N == front)` and `isEmpty = (front == rear)`, how many elements can be stored? **$N - 1$**."
        ],
        relatedConceptIds: ["dsa-queue-array-impl", "dsa-queue-deque", "dsa-queue-overflow-underflow"],
        quickRevision: [
          {
            id: "qr-dsa-queue-circ-1",
            type: "Output-Based",
            question: "A circular queue of capacity `6` has `front = 4` and `rear = 1` (non-empty). How many elements are in it?",
            answer: "`4` elements (at indices `4, 5, 0, 1`).",
            explanation: "`(rear - front + N) % N + 1 = (1 - 4 + 6) % 6 + 1 = 3 + 1 = 4`."
          },
          {
            id: "qr-dsa-queue-circ-2",
            type: "Technical",
            question: "Why do we write `(idx - 1 + N) % N` instead of `(idx - 1) % N` when stepping backward in C++ or Java?",
            answer: "Because in C++ and Java, `%` preserves the sign of the dividend (`-1 % 6 == -1`), causing an out-of-bounds negative index.",
            explanation: "Adding `N` keeps the numerator non-negative before taking modulo."
          }
        ]
      },
      {
        id: "dsa-queue-priority",
        title: "Priority Queue",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Specialized Queues",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Priority Queue** is an Abstract Data Type in which every element carries an associated **priority key**, and `dequeue()` (`extractTop`) always removes the element with the **highest** (Max-PQ) or **lowest** (Min-PQ) priority—not necessarily the oldest arrival.",
        whyItExists:
          "Emergency triage, OS real-time interrupts, and Dijkstra's shortest-path algorithm cannot wait behind lower-priority tasks in strict FIFO order.",
        howItWorks:
          "- **ADT vs Heap**: Priority Queue is the *logical contract*; a **Binary Heap** (`arr[0..n-1]` complete binary tree) is its standard backing implementation.\n\n- **Insert (`push`)**: Append at the end of the heap array and **sift-up** (bubble up) while child beats parent -> $O(\\log n)$.\n\n- **Extract Top (`pop`)**: Swap root `arr[0]` with last element, shrink size, and **sift-down** (heapify down) toward the better child -> $O(\\log n)$.\n\n- **Language Defaults Trap**: C++ `std::priority_queue` is a **Max-Heap** by default; Java `PriorityQueue` and Python `heapq` are **Min-Heaps** by default!",
        keyDetails: [
          "**$O(\\log n)$ Insert/Extract, $O(1)$ Peek**: Far faster than scanning an unsorted array ($O(n)$ extract) or shifting a sorted array ($O(n)$ insert).",
          "**Tie-Breaking**: Standard binary heaps are *not* stable—equal-priority items do not guarantee FIFO order unless a secondary sequence counter is included in the key.",
          "**Not Sorted Overall**: Only the root (`arr[0]`) is guaranteed to be the global min/max."
        ],
        workedExample: {
          title: "Min-Priority Queue Extracting Smallest Task Cost First",
          scenario:
            "Insert tasks with priorities `[40, 10, 30, 20]` into a Min-Priority Queue (`Min-Heap`) and call `poll()` twice.",
          expectedOutcome:
            "Heap places `10` at root `arr[0]`. First `poll()` extracts `10` and sifts `20` to root; second `poll()` extracts `20`."
        },
        visual: {
          title: "Min-Heap Backing a Priority Queue (`[10, 20, 30, 40]`)",
          caption: "Root always holds the minimum priority (`10`); extract swaps with `40` and sifts down in O(log n).",
          spec: {
            kind: "tree",
            viewBoxWidth: 460,
            viewBoxHeight: 200,
            nodes: [
              { id: "n10", x: 230, y: 40, label: "10", sub: "root (Min)", highlight: "success" },
              { id: "n20", x: 140, y: 115, label: "20", sub: "idx 1", highlight: "accent" },
              { id: "n30", x: 320, y: 115, label: "30", sub: "idx 2" },
              { id: "n40", x: 85, y: 180, label: "40", sub: "idx 3" }
            ],
            edges: [
              { from: "n10", to: "n20", highlight: true },
              { from: "n10", to: "n30" },
              { from: "n20", to: "n40" }
            ]
          },
          components: [
            { label: "Heap Property", desc: "Every parent key $\\le$ its children's keys (`10 <= 20, 30`)." },
            { label: "Array Mapping", desc: "Children of `i` live at `2i + 1` and `2i + 2` (no pointers needed)." }
          ],
          walkthroughSteps: [
            "Insert `40`, `10`, `30`, `20`: sifting up bubbles `10` to root `idx 0` and `20` to `idx 1`.",
            "`peek()` reads root `10` in $O(1)$ without modifying the tree.",
            "`poll()` removes `10`, moves last leaf `40` to root, and sifts `40` below `20` so `20` becomes the new Min."
          ]
        },
        examples: [
          {
            title: "Min-PQ in Java vs Max-PQ / Min-PQ in C++",
            description: "Remembering language default ordering traps.",
            language: "cpp",
            code: `#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::priority_queue<int> maxPQ; // C++ default = Max-Heap
    std::priority_queue<int, std::vector<int>, std::greater<int>> minPQ; // Min-Heap

    for (int x : {40, 10, 30, 20}) { maxPQ.push(x); minPQ.push(x); }
    std::cout << "MaxPQ top: " << maxPQ.top() << "\\n";
    std::cout << "MinPQ top: " << minPQ.top() << "\\n";
    return 0;
}`,
            output: `MaxPQ top: 40
MinPQ top: 10`
          }
        ],
        complexity: {
          timeBest: "O(1) peek / O(1) insert (no sift)",
          timeAverage: "O(log n) insert & extract",
          timeWorst: "O(log n) insert & extract; O(n) heapify build",
          space: "O(n) implicit binary heap array",
          notes: "Building a heap from n existing elements via bottom-up heapify takes O(n), not O(n log n)."
        },
        prosCons: {
          advantages: [
            "O(1) access to highest/lowest priority item and O(log n) updates",
            "Implicit array layout avoids node pointers"
          ],
          disadvantages: [
            "Not FIFO for equal priorities unless augmented with insertion timestamps",
            "Arbitrary element deletion or search takes O(n) without an index map"
          ],
          useCases: [
            "Dijkstra's Shortest Path and Prim's MST",
            "OS preemptive priority scheduling, Huffman coding, and Top-K streaming"
          ]
        },
        comparisonTable: {
          title: "Priority Queue Implementation Trade-Offs",
          headers: ["Backing Structure", "Insert (`push`)", "Extract Min/Max (`pop`)", "Peek"],
          rows: [
            ["Unsorted Array / List", "O(1)", "O(n)", "O(n)"],
            ["Sorted Array", "O(n) (shift)", "O(1)", "O(1)"],
            ["Binary Heap (Standard)", "O(log n)", "O(log n)", "O(1)"]
          ]
        },
        examPoints: [
          "Default Priority Queue traps: **C++ `std::priority_queue` = Max-Heap**; **Java `PriorityQueue` = Min-Heap**; **Python `heapq` = Min-Heap**.",
          "Constructing a Binary Heap from an unsorted array of $n$ elements using bottom-up Floyd's heapify runs in **$O(n)$**, NOT $O(n \\log n)$."
        ],
        relatedConceptIds: ["dsa-queue-fifo", "dsa-queue-applications", "dsa-queue-intro"],
        quickRevision: [
          {
            id: "qr-dsa-queue-pq-1",
            type: "Comparison",
            question: "What are the default priority directions of C++ `std::priority_queue` vs Java `java.util.PriorityQueue`?",
            answer: "C++ defaults to a **Max-Heap** (largest on top), whereas Java defaults to a **Min-Heap** (smallest on top).",
            explanation: "In C++, pass `std::greater<T>` for a Min-Heap; in Java, pass `Comparator.reverseOrder()` for a Max-Heap."
          },
          {
            id: "qr-dsa-queue-pq-2",
            type: "Technical",
            question: "Why is a Binary Heap preferred over a Sorted Array for implementing a Priority Queue?",
            answer: "Because a Binary Heap keeps both `insert` and `extract` at $O(\\log n)$, whereas a Sorted Array pays $O(n)$ element shifting on every `insert`.",
            explanation: "Both give $O(1)$ `peek()`, but the heap avoids linear shifts."
          }
        ]
      },
      {
        id: "dsa-queue-deque",
        title: "Double-Ended Queue (Deque)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Double-Ended Queues",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Deque (Double-Ended Queue)**—pronounced *'deck'*—is a generalized linear ADT supporting $O(1)$ insertion and $O(1)$ deletion at **both** the `FRONT` and `REAR` ends.",
        whyItExists:
          "Many algorithms need to inspect or evict elements from both ends—such as Sliding Window Maximum (popping expired indices from the front and dominated elements from the back) or work-stealing thread schedulers.",
        howItWorks:
          "- **Four Primitive Mutators**: `pushFront(x)`, `pushBack(x)`, `popFront()`, and `popBack()`, plus `peekFront()` and `peekBack()`.\n\n- **Subsumes Both Stack & Queue**: Using only `pushBack`/`popBack` behaves as a LIFO Stack; using `pushBack`/`popFront` behaves as a FIFO Queue.\n\n- **Backing Structures**: Implemented either with a **circular array** (`front = (front - 1 + N) % N` on `pushFront`), a **block-segmented array** (C++ `std::deque`), or a **doubly linked list**.",
        keyDetails: [
          "**Circular `pushFront` Formula**: Step backward before writing: `front = (front - 1 + N) % N; arr[front] = x;`.",
          "**C++ vs Java**: C++ `std::deque` even supports $O(1)$ random access (`dq[i]`) via a map of fixed memory chunks; Java `ArrayDeque` uses a single circular array.",
          "**Monotonic Deque**: Combines monotonic eviction at `REAR` with window-expiry eviction at `FRONT` for $O(n)$ Sliding Window Maximum."
        ],
        workedExample: {
          title: "Sliding Window Maximum Eviction at Both Ends",
          scenario:
            "A deque stores candidate indices `[1(3), 2(1)]` for window size `k = 3`. Element `4` arrives at index `3`, then window slides so index `1` expires.",
          expectedOutcome:
            "`4` pops `2(1)` and `1(3)` from `REAR` (smaller values), pushing `3(4)` at `REAR`. Had `1` still been larger and expired (`i - k`), it would pop from `FRONT`."
        },
        visual: {
          title: "Deque Supporting O(1) Insert & Delete at Both Ends",
          caption: "All four boundary operations (`pushFront`, `popFront`, `pushBack`, `popBack`) run in O(1).",
          spec: {
            kind: "stack-queue",
            mode: "queue",
            frontLabel: "FRONT (pushFront / popFront)",
            rearLabel: "REAR (pushBack / popBack)",
            items: [
              { label: "10 (FRONT)", highlight: true },
              { label: "20" },
              { label: "30" },
              { label: "40 (REAR)", highlight: true }
            ]
          },
          components: [
            { label: "Left End (`FRONT`)", desc: "`pushFront(5)` inserts before `10`; `popFront()` removes `10`." },
            { label: "Right End (`REAR`)", desc: "`pushBack(50)` inserts after `40`; `popBack()` removes `40`." }
          ],
          walkthroughSteps: [
            "Start with `[20, 30]`. `pushFront(10)` prepends `10` at `FRONT`.",
            "`pushBack(40)` appends `40` at `REAR`, forming `[10, 20, 30, 40]`.",
            "`popFront()` removes `10` and `popBack()` removes `40`—both in $O(1)$."
          ]
        },
        examples: [
          {
            title: "Sliding Window Maximum ($O(n)$ Monotonic Deque) in C++",
            description: "Uses `pop_front` for window expiry and `pop_back` to keep values descending.",
            language: "cpp",
            code: `#include <iostream>
#include <deque>
#include <vector>

std::vector<int> maxSlidingWindow(const std::vector<int>& a, int k) {
    std::deque<int> dq; // stores indices, values strictly decreasing front->back
    std::vector<int> ans;
    for (int i = 0; i < (int)a.size(); ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) ans.push_back(a[dq.front()]);
    }
    return ans;
}

int main() {
    for (int m : maxSlidingWindow({1, 3, -1, -3, 5, 3, 6, 7}, 3))
        std::cout << m << " ";
    std::cout << "\\n";
    return 0;
}`,
            output: `3 3 5 5 6 7`
          }
        ],
        complexity: {
          timeBest: "O(1) all 4 end ops",
          timeAverage: "O(1)",
          timeWorst: "O(1) (O(n) resize in circular array)",
          space: "O(n)",
          notes: "Sliding Window Maximum visits each element at most once at back and once at front -> O(n) total."
        },
        prosCons: {
          advantages: [
            "Unified replacement for both Stack and Queue in Java/C++",
            "Unlocks O(n) sliding-window extrema and 0-1 BFS"
          ],
          disadvantages: [
            "Slightly more complex pointer boundary math than a one-way queue"
          ],
          useCases: [
            "Sliding Window Maximum / Minimum and 0-1 BFS (weight-0 to front, weight-1 to back)",
            "Work-stealing schedulers (owner pops bottom, thieves steal from top) & palindrome checkers"
          ]
        },
        examPoints: [
          "**0-1 BFS** uses a **Deque** instead of Dijkstra's Priority Queue to find shortest paths in graphs with edge weights $\\in \\{0, 1\\}$ in $O(V + E)$ time: push 0-weight neighbors to `front` and 1-weight neighbors to `back`.",
          "In Java, `ArrayDeque` implements `Deque` and can act as both a Stack (`push`/`pop`) and a Queue (`offer`/`poll`) faster than `Stack` or `LinkedList`."
        ],
        relatedConceptIds: ["dsa-queue-input-restricted", "dsa-queue-output-restricted", "dsa-queue-circular"],
        quickRevision: [
          {
            id: "qr-dsa-queue-deque-1",
            type: "Scenario",
            question: "How does 0-1 BFS find shortest paths in $O(V + E)$ without a Priority Queue?",
            answer: "By storing vertices in a **Deque**: relaxing a weight-0 edge pushes to the `front`, while relaxing a weight-1 edge pushes to the `back`.",
            explanation: "This keeps vertices ordered by non-decreasing distance inside the deque."
          },
          {
            id: "qr-dsa-queue-deque-2",
            type: "Technical",
            question: "Why does Sliding Window Maximum use a Deque instead of a plain Stack?",
            answer: "Because it needs `pop_back()` to evict smaller candidates AND `pop_front()` to expire out-of-window indices.",
            explanation: "A single-ended stack cannot evict expired elements from the front in $O(1)$."
          }
        ]
      },
      {
        id: "dsa-queue-input-restricted",
        title: "Input-Restricted Deque",
        difficulty: "Intermediate",
        estimatedReadMins: 4,
        subtopic: "Double-Ended Queues",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Input-Restricted Deque** is a specialized deque where **insertions (`enqueue`) are permitted at only ONE end (`REAR`)**, while **deletions (`dequeue`) are allowed at BOTH ends (`FRONT` and `REAR`)**.",
        whyItExists:
          "Certain producers must append arrivals strictly in sequence at one end, while consumers need flexibility to process oldest items from `FRONT` or cancel/steal newest items from `REAR`.",
        howItWorks:
          "- **Allowed Operations (3 Mutators)**: `insertRear(x)`, `deleteFront()`, and `deleteRear()`.\n\n- **Forbidden Operation**: `insertFront(x)` is disallowed.\n\n- **Dual Behavior**: Using only `insertRear` + `deleteFront` acts like a **FIFO Queue**; using only `insertRear` + `deleteRear` acts like a **LIFO Stack**!",
        keyDetails: [
          "**Name Rule**: 'Input-Restricted' = input (insertion) is restricted to 1 end (`REAR`); output (deletion) is unrestricted (2 ends).",
          "**More Restrictive Permutations**: Compared to a Stack (which allows arbitrary interleaving), an input-restricted deque accepts all Stack permutations plus Queue-like `deleteFront` escapes.",
          "**Work-Stealing Analogy**: A thread pushes new tasks only at its own end (`REAR`), while idle workers can steal oldest tasks from `FRONT`."
        ],
        workedExample: {
          title: "Input-Restricted Deque on `[10, 20, 30]`",
          scenario:
            "Insert `10`, `20`, `30` via `insertRear`, then execute `deleteFront()` once and `deleteRear()` once.",
          expectedOutcome:
            "`deleteFront()` removes `10` and `deleteRear()` removes `30`, leaving `[20]`."
        },
        visual: {
          title: "Input-Restricted Deque Port Permissions",
          caption: "Insertions enter solely at `REAR`; deletions exit from either `FRONT` or `REAR`.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "front",
                title: "FRONT End",
                subtitle: "Output Only",
                items: ["deleteFront() ALLOWED", "insertFront() BLOCKED"],
                tone: "warn"
              },
              {
                id: "buf",
                title: "Deque Buffer",
                subtitle: "[ 10 | 20 | 30 ]",
                items: ["Ordered arrival sequence"],
                tone: "neutral"
              },
              {
                id: "rear",
                title: "REAR End",
                subtitle: "Input + Output",
                items: ["insertRear(x) ALLOWED", "deleteRear() ALLOWED"],
                tone: "success"
              }
            ],
            links: [
              { from: "buf", to: "front", label: "deleteFront" },
              { from: "rear", to: "buf", label: "insertRear / deleteRear", bidirectional: true }
            ]
          },
          components: [
            { label: "1 Input Port (`REAR`)", desc: "Only `insertRear` can add elements." },
            { label: "2 Output Ports (`FRONT`, `REAR`)", desc: "Supports both FIFO (`deleteFront`) and LIFO (`deleteRear`) removal." }
          ],
          walkthroughSteps: [
            "Insert `10`, `20`, `30` strictly at `REAR` (`[10, 20, 30]`).",
            "`deleteFront()` removes oldest item `10` (`[20, 30]`).",
            "`deleteRear()` removes newest item `30`, leaving `[20]`."
          ]
        },
        examples: [
          {
            title: "Input-Restricted Deque Wrapper in Java",
            description: "Exposes only `insertRear`, `deleteFront`, and `deleteRear`.",
            language: "java",
            code: `import java.util.ArrayDeque;
import java.util.Deque;

public class InputRestrictedDeque {
    private final Deque<Integer> dq = new ArrayDeque<>();
    public void insertRear(int x) { dq.addLast(x); }
    public int deleteFront() { return dq.removeFirst(); }
    public int deleteRear()  { return dq.removeLast(); }

    public static void main(String[] args) {
        InputRestrictedDeque ird = new InputRestrictedDeque();
        ird.insertRear(10); ird.insertRear(20); ird.insertRear(30);
        System.out.println("delFront=" + ird.deleteFront() + ", delRear=" + ird.deleteRear());
    }
}`,
            output: `delFront=10, delRear=30`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(n)",
          notes: "All 3 permitted boundary mutators run in constant time."
        },
        prosCons: {
          advantages: [
            "Enforces single-point arrival ordering while supporting both FIFO consumption and LIFO cancellation"
          ],
          disadvantages: [
            "Cannot prepend urgent items directly to `FRONT` (use Output-Restricted or full Deque instead)"
          ],
          useCases: [
            "Undo/history buffer that drops oldest entries from `FRONT` when capped and undoes latest from `REAR`",
            "0-1 BFS? No—0-1 BFS needs `insertFront` (Output-Restricted Deque!)"
          ]
        },
        examPoints: [
          "Mnemonic: **Input-Restricted** = **1 Input (`insertRear`), 2 Outputs (`deleteFront`, `deleteRear`)**.",
          "With input `[1, 2, 3]`, an Input-Restricted Deque can produce more permutations than a Stack—for example `[1, 3, 2]` (via `deleteFront` -> `deleteRear` -> `deleteRear`) AND `[3, 1, 2]`? Wait: `[3, 1, 2]` IS valid here (`insertRear 1, 2, 3` -> `deleteRear 3` -> `deleteFront 1` -> `deleteFront 2`), unlike a Stack!"
        ],
        relatedConceptIds: ["dsa-queue-output-restricted", "dsa-queue-deque", "dsa-queue-fifo"],
        quickRevision: [
          {
            id: "qr-dsa-queue-ird-1",
            type: "Output-Based",
            question: "Given input `1, 2, 3` arriving in order, can an Input-Restricted Deque output `3, 1, 2` (which is impossible for a Stack)?",
            answer: "Yes!",
            explanation: "Insert `1, 2, 3` at `REAR` -> `deleteRear()` outputs `3`, then `deleteFront()` outputs `1`, then `2`."
          },
          {
            id: "qr-dsa-queue-ird-2",
            type: "Comparison",
            question: "Which operation is disabled in an Input-Restricted Deque?",
            answer: "`insertFront()` (insertion at `FRONT`).",
            explanation: "Insertion is allowed only at `REAR`, while deletion is allowed at both `FRONT` and `REAR`."
          }
        ]
      },
      {
        id: "dsa-queue-output-restricted",
        title: "Output-Restricted Deque",
        difficulty: "Intermediate",
        estimatedReadMins: 4,
        subtopic: "Double-Ended Queues",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Output-Restricted Deque** is a specialized deque where **deletions (`dequeue`) are permitted at only ONE end (`FRONT`)**, while **insertions (`enqueue`) are allowed at BOTH ends (`FRONT` and `REAR`)**.",
        whyItExists:
          "Pipelines with a single consumer at `FRONT` often need normal items appended at `REAR` while urgent/zero-cost items cut directly to `FRONT`—the exact mechanism behind **0-1 BFS** and priority-boosted dispatchers.",
        howItWorks:
          "- **Allowed Operations (3 Mutators)**: `insertFront(x)`, `insertRear(x)`, and `deleteFront()`.\n\n- **Forbidden Operation**: `deleteRear()` is disallowed.\n\n- **Dual Behavior**: Using `insertRear` + `deleteFront` acts like a **FIFO Queue**; using `insertFront` + `deleteFront` acts like a **LIFO Stack**!",
        keyDetails: [
          "**Name Rule**: 'Output-Restricted' = output (deletion) is restricted to 1 end (`FRONT`); input (insertion) is unrestricted (2 ends).",
          "**Powering 0-1 BFS**: 0-1 BFS never pops from the back—it strictly calls `deleteFront()`, `insertFront()` (weight 0), and `insertRear()` (weight 1).",
          "**Single Consumer Safety**: Only one consumer polls `FRONT`, simplifying locking in producer-consumer pipelines."
        ],
        workedExample: {
          title: "Urgent Preemption via `insertFront`",
          scenario:
            "Enqueue normal jobs `10`, `20` via `insertRear`, then push urgent job `99` via `insertFront`, and call `deleteFront()` twice.",
          expectedOutcome:
            "Deque holds `[99 (FRONT), 10, 20 (REAR)]`. The two `deleteFront()` calls output `99`, then `10`, leaving `[20]`."
        },
        visual: {
          title: "Output-Restricted Deque Port Permissions",
          caption: "Insertions enter at either `FRONT` or `REAR`; deletions exit solely from `FRONT`.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "front",
                title: "FRONT End",
                subtitle: "Input + Output",
                items: ["insertFront(x) ALLOWED", "deleteFront() ALLOWED"],
                tone: "success"
              },
              {
                id: "buf",
                title: "Deque Buffer",
                subtitle: "[ 99 | 10 | 20 ]",
                items: ["Single exit at FRONT"],
                tone: "neutral"
              },
              {
                id: "rear",
                title: "REAR End",
                subtitle: "Input Only",
                items: ["insertRear(x) ALLOWED", "deleteRear() BLOCKED"],
                tone: "warn"
              }
            ],
            links: [
              { from: "front", to: "buf", label: "insertFront / deleteFront", bidirectional: true },
              { from: "rear", to: "buf", label: "insertRear" }
            ]
          },
          components: [
            { label: "2 Input Ports (`FRONT`, `REAR`)", desc: "`insertFront` jumps the line; `insertRear` waits normally." },
            { label: "1 Output Port (`FRONT`)", desc: "All removals occur at `FRONT` via `deleteFront()`." }
          ],
          walkthroughSteps: [
            "Append `10` and `20` at `REAR` (`[10, 20]`).",
            "Prepend urgent `99` at `FRONT` (`[99, 10, 20]`).",
            "Call `deleteFront()` twice to process `99`, then `10`, leaving `[20]`."
          ]
        },
        examples: [
          {
            title: "Output-Restricted Deque Class in C++",
            description: "Exposes only `insertFront`, `insertRear`, and `deleteFront`.",
            language: "cpp",
            code: `#include <iostream>
#include <deque>

class OutputRestrictedDeque {
    std::deque<int> dq;
public:
    void insertFront(int x) { dq.push_front(x); }
    void insertRear(int x)  { dq.push_back(x); }
    int deleteFront() { int v = dq.front(); dq.pop_front(); return v; }
};

int main() {
    OutputRestrictedDeque ord;
    ord.insertRear(10); ord.insertRear(20);
    ord.insertFront(99);
    std::cout << ord.deleteFront() << " " << ord.deleteFront() << "\\n";
    return 0;
}`,
            output: `99 10`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(n)",
          notes: "Identical O(1) bounds to full Deque."
        },
        prosCons: {
          advantages: [
            "Allows high-priority items or 0-weight BFS nodes to jump directly to `FRONT`",
            "Keeps single-consumer consumption simple at `FRONT`"
          ],
          disadvantages: [
            "Cannot cancel or pop the most recently appended `REAR` item directly"
          ],
          useCases: [
            "0-1 BFS shortest paths (`push_front` for cost 0, `push_back` for cost 1)",
            "Task queues supporting urgent front-of-line retries"
          ]
        },
        comparisonTable: {
          title: "Input-Restricted vs Output-Restricted Deque",
          headers: ["Variant", "Insert Allowed At", "Delete Allowed At", "Example Use Case"],
          rows: [
            ["Input-Restricted Deque", "REAR only", "FRONT & REAR", "FIFO Queue + LIFO rear undo/steal"],
            ["Output-Restricted Deque", "FRONT & REAR", "FRONT only", "0-1 BFS & urgent front-retry dispatch"]
          ]
        },
        examPoints: [
          "Mnemonic: **Output-Restricted** = **2 Inputs (`insertFront`, `insertRear`), 1 Output (`deleteFront`)**.",
          "With input `1, 2, 3`, how many permutations of length 3 can an Output-Restricted Deque generate? Compare carefully with Input-Restricted Deque (both allow 6? Actually wait: with `1, 2, 3`, `insertRear(1), insertFront(2), insertRear(3)` gives `[2, 1, 3]`, etc.—all 6 permutations are achievable only if `deleteFront` can happen anytime? Actually `[1, 3, 2]` vs `[2, 3, 1]` depends on interleaving! Always trace `insertFront`/`insertRear`/`deleteFront` step by step!)."
        ],
        relatedConceptIds: ["dsa-queue-input-restricted", "dsa-queue-deque", "dsa-queue-fifo"],
        quickRevision: [
          {
            id: "qr-dsa-queue-ord-1",
            type: "Comparison",
            question: "Which operation is disabled in an Output-Restricted Deque?",
            answer: "`deleteRear()` (deletion at `REAR`).",
            explanation: "Deletions are restricted strictly to `FRONT`, while insertions are allowed at both `FRONT` and `REAR`."
          },
          {
            id: "qr-dsa-queue-ord-2",
            type: "Scenario",
            question: "Which specialized deque variant naturally models 0-1 BFS (`pop_front`, `push_front`, `push_back`)?",
            answer: "An **Output-Restricted Deque**.",
            explanation: "0-1 BFS removes only from `FRONT` while inserting at `FRONT` (weight 0) or `REAR` (weight 1)."
          }
        ]
      },
      {
        id: "dsa-queue-overflow-underflow",
        title: "Queue Overflow and Underflow",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Boundary Conditions & Applications",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Queue Overflow** occurs when calling `enqueue()` on a full bounded queue, whereas **Queue Underflow** occurs when calling `dequeue()` or `front()`/`peek()` on an empty queue.",
        whyItExists:
          "Fixed-capacity queues (ring buffers, router packet queues, print buffers) and empty queues both have hard boundary limits; unguarded writes or reads corrupt memory or drop packets silently.",
        howItWorks:
          "- **Linear Array Overflow**: `rear == capacity - 1` (even if `front > 0`—*false overflow*!).\n\n- **Circular Array Overflow**: `size == capacity` (or `(rear + 1) % capacity == front`).\n\n- **Underflow (All Queues)**: `isEmpty()` is true (`front == -1`, `size == 0`, or `front == nullptr`) when `dequeue()` or `front()` is invoked.\n\n- **Drop Policies in Systems**: Real-world network queues handle overflow via **tail-drop** (reject new `enqueue`), **head-drop** (evict stale `front` item), or **blocking/backpressure**.",
        keyDetails: [
          "**Two Overflow Types**: True overflow (`size == capacity`) vs linear false overflow (`rear == capacity - 1` with `size < capacity`).",
          "**Underflow Triggers on Reads Too**: Both `dequeue()` and `front()`/`back()` fail on an empty queue.",
          "**Java vs C++ Behavior**: Java `Queue.poll()`/`peek()` return `null` on underflow (`remove()`/`element()` throw); C++ `std::queue::pop()`/`front()` cause undefined behavior if empty."
        ],
        workedExample: {
          title: "Overflow and Underflow on Capacity-2 Circular Queue",
          scenario:
            "On a circular queue of capacity 2: `enqueue(1)`, `enqueue(2)`, attempt `enqueue(3)`, then `dequeue()`, `dequeue()`, and attempt a 3rd `dequeue()`.",
          expectedOutcome:
            "`enqueue(3)` hits `size == 2` (**Overflow**). After two `dequeue()` calls (`1`, `2`), `size == 0`, so the 3rd `dequeue()` triggers **Underflow**."
        },
        visual: {
          title: "Capacity-2 Queue Boundary States: Overflow vs Underflow",
          caption: "Overflow blocks writes when `size == cap`; underflow blocks reads/removals when `size == 0`.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. enqueue(1), enqueue(2) -> size = 2",
                statusNote: "isFull() == true",
                cells: [
                  { label: "0: 1 (F)", highlight: "accent" },
                  { label: "1: 2 (R)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "2. Attempt enqueue(3) -> OVERFLOW",
                statusNote: "size == 2 -> reject write safely",
                cells: [
                  { label: "0: 1 (F)" },
                  { label: "1: 2 (R)" },
                  { label: "OVERFLOW!", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. dequeue() twice -> size = 0",
                statusNote: "isEmpty() == true",
                cells: [
                  { label: "0: _", highlight: "dim" },
                  { label: "1: _", highlight: "dim" }
                ]
              },
              {
                stepTitle: "4. Attempt dequeue() -> UNDERFLOW",
                statusNote: "size == 0 -> reject read/pop safely",
                cells: [{ label: "UNDERFLOW!", highlight: "warn" }]
              }
            ]
          },
          components: [
            { label: "Upper Bound (`size == cap`)", desc: "Triggers **Overflow** on `enqueue()`." },
            { label: "Lower Bound (`size == 0`)", desc: "Triggers **Underflow** on `dequeue()` and `peek()`." }
          ],
          walkthroughSteps: [
            "Fill both slots (`1`, `2`) so `size == 2 == capacity`.",
            "`enqueue(3)` checks `isFull()` (`true`) and aborts with **Queue Overflow**.",
            "Dequeue `1` and `2` until `size == 0`; the next `dequeue()` hits `isEmpty()` (`true`) and aborts with **Queue Underflow**."
          ]
        },
        examples: [
          {
            title: "Safe Bounded Queue Handling Overflow & Underflow in Java",
            description: "Returns explicit booleans / throws checked errors instead of corrupting indices.",
            language: "java",
            code: `public class BoundedQueueGuard {
    private final int[] arr;
    private int front = 0, rear = -1, size = 0;

    public BoundedQueueGuard(int cap) { arr = new int[cap]; }

    public boolean enqueue(int x) {
        if (size == arr.length) {
            System.out.println("Queue Overflow on " + x);
            return false;
        }
        rear = (rear + 1) % arr.length;
        arr[rear] = x;
        size++;
        return true;
    }

    public Integer dequeue() {
        if (size == 0) {
            System.out.println("Queue Underflow!");
            return null;
        }
        int val = arr[front];
        front = (front + 1) % arr.length;
        size--;
        return val;
    }

    public static void main(String[] args) {
        BoundedQueueGuard q = new BoundedQueueGuard(2);
        q.enqueue(1); q.enqueue(2); q.enqueue(3);
        q.dequeue(); q.dequeue(); q.dequeue();
    }
}`,
            output: `Queue Overflow on 3
Queue Underflow!`
          }
        ],
        complexity: {
          timeBest: "O(1) guard checks",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1)",
          notes: "Boundary checks execute in constant time before pointer mutation."
        },
        prosCons: {
          advantages: [
            "Prevents silent packet corruption or segmentation faults at queue boundaries"
          ],
          disadvantages: [
            "Bounded buffers drop items or block producers during traffic spikes"
          ],
          useCases: [
            "Network router tail-drop congestion control",
            "Bounded producer-consumer thread pools (e.g., Java `ArrayBlockingQueue`)"
          ]
        },
        examPoints: [
          "In a linear array queue of size $N$, `rear == N - 1` triggers Overflow even if `front > 0` (false overflow); in a circular queue, Overflow occurs only when `(rear + 1) % N == front` (or `size == N`).",
          "Queue Underflow can happen in **both** `dequeue()` and `front()`/`peek()`."
        ],
        relatedConceptIds: ["dsa-queue-circular", "dsa-queue-array-impl", "dsa-stack-overflow"],
        quickRevision: [
          {
            id: "qr-dsa-queue-ovf-1",
            type: "Comparison",
            question: "Compare the Overflow condition in a linear array queue vs a `size`-tracked circular queue of capacity $N$.",
            answer: "Linear array: `rear == N - 1` (can occur even when slots `0..front-1` are free); Circular queue: `size == N` (occurs only when all $N$ slots are occupied).",
            explanation: "Circular wrap-around eliminates false overflow."
          },
          {
            id: "qr-dsa-queue-ovf-2",
            type: "Technical",
            question: "What happens if `std::queue::front()` is called on an empty C++ queue?",
            answer: "Undefined behavior (crash/garbage read), because `std::queue` does not perform an underflow check.",
            explanation: "Always check `if (!q.empty())` first."
          }
        ]
      },
      {
        id: "dsa-queue-applications",
        title: "Queue Applications (BFS, Print Spooler, Task Buffers)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Boundary Conditions & Applications",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Queues** power any algorithm or system requiring **level-by-level ordering**, **fair FCFS scheduling**, or **asynchronous producer-consumer buffering**—most famously Breadth-First Search (BFS), OS print/CPU spoolers, and I/O event loops.",
        whyItExists:
          "Producers and consumers rarely run at identical speeds, and graph algorithms exploring shortest unweighted paths must expand all distance-$d$ vertices before touching distance-$(d+1)$ vertices.",
        howItWorks:
          "- **Breadth-First Search (BFS) & Level-Order Traversal**: Enqueue the source node; loop while `!q.empty()`, dequeue `u`, and enqueue all unvisited neighbors `v`. Because `v` enters at `REAR`, all level-$d$ nodes exit before any level-$(d+1)$ node.\n\n- **Print Spooler / Shared Resource Scheduling**: Multiple users submit jobs to a fast disk buffer (`REAR`) while a slower printer drains them fairly from `FRONT`.\n\n- **Producer-Consumer & Async Task Buffers**: Network sockets, message queues (Kafka/RabbitMQ), and keyboard/event loops absorb traffic bursts without blocking fast producers.",
        keyDetails: [
          "**BFS Shortest Path Guarantee**: In an unweighted graph, the very first time BFS reaches node `v`, it has found the **minimum-edge shortest path** strictly because of FIFO ordering.",
          "**Mark Visited on Enqueue (Not Dequeue!)**: In BFS, always mark `visited[v] = true` *before* pushing `v` into the queue to prevent duplicate insertions.",
          "**CPU Round-Robin Ready Queue**: Uses a circular FIFO queue where preempted processes re-enter at `REAR` after their time quantum expires."
        ],
        workedExample: {
          title: "BFS Level-Order Discovery on Graph `0 -> {1, 2}`, `1 -> {3}`",
          scenario:
            "Start BFS at node `0` using a FIFO queue to discover shortest hop distances.",
          expectedOutcome:
            "Dequeue `0` (dist 0) -> enqueue `1, 2` (dist 1). Dequeue `1` -> enqueue `3` (dist 2). Order of visit is strictly `[0, 1, 2, 3]` by hop distance."
        },
        visual: {
          title: "Three Core Queue Pipelines: BFS, Print Spooler & Task Buffers",
          caption: "Every application relies on FIFO separation between producers (`REAR`) and consumers (`FRONT`).",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "bfs",
                title: "1. BFS / Level-Order",
                subtitle: "Unweighted Shortest Path",
                items: ["Queue: [0] -> [1, 2] -> [2, 3]", "All dist-1 exit before dist-2"],
                tone: "accent"
              },
              {
                id: "spool",
                title: "2. Print Spooler & RR CPU",
                subtitle: "Fair Shared Resource",
                items: ["Users enqueue jobs at REAR", "Printer/CPU pulls from FRONT"],
                tone: "success"
              },
              {
                id: "buf",
                title: "3. Async Task Buffers",
                subtitle: "Rate Decoupling",
                items: ["Absorbs bursty I/O writes", "Ring buffer / Message Queue"],
                tone: "warn"
              }
            ],
            links: [
              { from: "bfs", to: "spool", label: "shared FIFO invariant" },
              { from: "spool", to: "buf", label: "producer -> consumer" }
            ]
          },
          components: [
            { label: "BFS Queue", desc: "Enforces non-decreasing hop distance from source `0`." },
            { label: "Spooler & Ring Buffer", desc: "Decouples fast submission from slower physical I/O." }
          ],
          walkthroughSteps: [
            "In BFS, enqueue source `0` (`dist=0`); dequeue `0` to enqueue neighbors `1` and `2` (`dist=1`).",
            "In a Print Spooler, multiple client requests buffer sequentially in FIFO order while the printer processes one job at a time.",
            "In Async Task Buffers, circular queues absorb bursty producer writes without losing order or stalling."
          ]
        },
        examples: [
          {
            title: "BFS Shortest-Path Level Traversal Using `std::queue` in C++",
            description: "Marks nodes visited at enqueue time to avoid redundant queue entries.",
            language: "cpp",
            code: `#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::vector<std::vector<int>> adj = {{1, 2}, {3}, {}, {}};
    std::vector<int> dist(4, -1);
    std::queue<int> q;

    dist[0] = 0;
    q.push(0);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        std::cout << "Node " << u << " (dist=" << dist[u] << ")\\n";
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1; // Mark visited ON ENQUEUE!
                q.push(v);
            }
        }
    }
    return 0;
}`,
            output: `Node 0 (dist=0)
Node 1 (dist=1)
Node 2 (dist=1)
Node 3 (dist=2)`
          }
        ],
        complexity: {
          timeBest: "O(V + E) for BFS",
          timeAverage: "O(V + E) for BFS / O(1) per buffer event",
          timeWorst: "O(V + E) for BFS",
          space: "O(V) max queue width in BFS / O(B) buffer capacity",
          notes: "Queue size in BFS reaches up to the widest level of the graph/tree."
        },
        prosCons: {
          advantages: [
            "Guarantees minimum-edge path discovery in unweighted graphs",
            "Smooths bursty producer workloads cleanly across async workers"
          ],
          disadvantages: [
            "BFS queue can consume O(V) memory on wide graphs (unlike O(depth) DFS)",
            "Plain FIFO cannot handle weighted shortest paths (requires Priority Queue / Dijkstra)"
          ],
          useCases: [
            "Shortest path in unweighted grids/graphs & Binary Tree level-order traversal",
            "OS Round-Robin CPU scheduling, printer spoolers, and Kafka/RabbitMQ event streams"
          ]
        },
        examPoints: [
          "Why does BFS use a **Queue** while DFS uses a **Stack**? Queue FIFO expands level-by-level (shortest path in unweighted graphs); Stack LIFO dives deep down one branch.",
          "In BFS, mark `visited[v] = true` when **enqueueing** `v`, NOT when dequeueing `u`—otherwise dense graphs push the same vertex $O(E)$ duplicate times!"
        ],
        relatedConceptIds: ["dsa-queue-fifo", "dsa-queue-circular", "dsa-queue-priority"],
        quickRevision: [
          {
            id: "qr-dsa-queue-app-1",
            type: "Conceptual",
            question: "Why must BFS mark a neighbor `v` as visited at **enqueue** time rather than at **dequeue** time?",
            answer: "To prevent multiple parents at the current level from pushing duplicate copies of `v` into the queue, which bloats memory and time.",
            explanation: "Marking on enqueue ensures each vertex enters the queue at most once."
          },
          {
            id: "qr-dsa-queue-app-2",
            type: "Scenario",
            question: "Which OS scheduling algorithm directly relies on a circular FIFO ready queue?",
            answer: "**Round-Robin (RR)** CPU scheduling.",
            explanation: "When a process exhausts its time quantum, it is preempted and re-enqueued at the `REAR` of the ready queue."
          }
        ]
      }
    ]
  }
];
