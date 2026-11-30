import { CoreCSTopic } from "@/types/core-cs";

export const DSA_STACK_TOPICS: CoreCSTopic[] = [
  {
    id: "dsa-t-stack",
    title: "Stack Data Structure & Expression / Monotonic Patterns",
    moduleId: "dsa-mod-stack-queue",
    moduleTitle: "Module 3 · Stack & Queue",
    summary:
      "Last-In-First-Out (LIFO) stacks, core operations, array and linked-list implementations, overflow/underflow boundaries, infix/prefix/postfix expressions, Shunting Yard conversion, postfix evaluation, balanced delimiters, and monotonic stack patterns.",
    concepts: [
      {
        id: "dsa-stack-intro",
        title: "Stack Introduction",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Stack Fundamentals",
        syllabusTags: ["Programming Concepts (30%)"],
        interactiveType: "stack-queue",
        definition:
          "A **Stack** is a linear Abstract Data Type (ADT) that restricts all insertions and deletions to a single designated end called the **TOP**.",
        whyItExists:
          "Unrestricted array edits let arbitrary middle mutations corrupt nested execution state. Constraining access to one end enforces strict nesting order—essential for function call frames, undo histories, and backtracking.",
        howItWorks:
          "- **Single Access Point**: Only the element at `TOP` can be inspected, added above, or removed.\n\n- **Opaque Interior**: Elements beneath `TOP` remain inaccessible until every item above them is removed.\n\n- **ADT Contract**: Exposes `push(x)`, `pop()`, `peek()` (or `top()`), `isEmpty()`, and optionally `isFull()` / `size()`.",
        keyDetails: [
          "**Behavioral Contract vs Storage**: A stack is defined by its single-end access rule; it can be backed by a static array, a dynamic array (`std::vector`, `ArrayDeque`), or a singly linked list.",
          "**No Random Access**: Standard Stack ADTs intentionally forbid `stack[i]` indexing to preserve $O(1)$ encapsulation and invariants.",
          "**System Call Stack**: Every running thread uses a hardware-managed stack (`RSP`/`ESP` register) to store return addresses, saved registers, and local variables."
        ],
        workedExample: {
          title: "Browser Back-Button History Stack",
          scenario:
            "A user visits `home.html`, navigates to `docs.html`, and then opens `api.html`. Each navigation pushes the page onto a stack; pressing Back pops the current page.",
          expectedOutcome:
            "The stack holds `[api.html (TOP), docs.html, home.html]`. One Back action pops `api.html`, revealing `docs.html` as the active page."
        },
        visual: {
          title: "Vertical Stack Structure with Single TOP Access",
          caption: "All insertions and removals act exclusively on `api.html` at the TOP.",
          spec: {
            kind: "stack-queue",
            mode: "stack",
            items: [
              { label: "api.html (TOP)", highlight: true },
              { label: "docs.html" },
              { label: "home.html (Bottom)" }
            ]
          },
          components: [
            { label: "TOP Pointer", desc: "Tracks `api.html`, the sole active entry point for push, pop, and peek." },
            { label: "Protected Interior", desc: "`docs.html` and `home.html` cannot be removed before `api.html`." }
          ],
          walkthroughSteps: [
            "Start empty (`TOP = -1`), then push `home.html` onto the base of the stack.",
            "Push `docs.html` and then `api.html`; `TOP` advances upward to `api.html`.",
            "Any `peek()` or `pop()` operates strictly on `api.html` in $O(1)$ time without touching lower entries."
          ]
        },
        examples: [
          {
            title: "Using `std::stack` in C++ and `ArrayDeque` in Java",
            description: "Modern standard-library stack usage avoiding legacy synchronized Java `Stack`.",
            language: "cpp",
            code: `#include <iostream>
#include <stack>
#include <string>

int main() {
    std::stack<std::string> history;
    history.push("home.html");
    history.push("docs.html");
    history.push("api.html");

    std::cout << "Current TOP: " << history.top() << "\\n";
    history.pop();
    std::cout << "After Back:  " << history.top() << "\\n";
    return 0;
}`,
            output: `Current TOP: api.html
After Back:  docs.html`
          },
          {
            title: "Recommended Stack Idiom in Java (`Deque`)",
            description: "Java recommends `ArrayDeque` over the legacy `java.util.Stack` class.",
            language: "java",
            code: `import java.util.ArrayDeque;
import java.util.Deque;

public class BrowserStack {
    public static void main(String[] args) {
        Deque<String> history = new ArrayDeque<>();
        history.push("home.html");
        history.push("docs.html");
        history.push("api.html");

        System.out.println("Current TOP: " + history.peek());
        history.pop();
        System.out.println("After Back:  " + history.peek());
    }
}`,
            output: `Current TOP: api.html
After Back:  docs.html`
          }
        ],
        complexity: {
          timeBest: "O(1) per push / pop / peek",
          timeAverage: "O(1) per push / pop / peek",
          timeWorst: "O(1) (O(n) occasional resize in dynamic array)",
          space: "O(n) for n stored elements",
          notes: "Searching an arbitrary value inside a stack takes O(n) and requires popping elements."
        },
        prosCons: {
          advantages: [
            "Guaranteed O(1) push, pop, and peek at the TOP boundary",
            "Minimal memory overhead and simple invariant enforcement"
          ],
          disadvantages: [
            "No O(1) random access or middle insertion/deletion",
            "Searching for an element requires draining up to n items"
          ],
          useCases: [
            "CPU call stacks and recursion frame management",
            "Undo/Redo buffers in editors and browser history"
          ]
        },
        examPoints: [
          "Java's `java.util.Stack` extends `Vector` (synchronized overhead); `ArrayDeque` is preferred for single-threaded stacks.",
          "In C++ STL, `std::stack::pop()` returns `void`; you must call `top()` before `pop()`."
        ],
        relatedConceptIds: ["dsa-stack-lifo", "dsa-stack-operations", "dsa-queue-intro"],
        quickRevision: [
          {
            id: "qr-dsa-stack-intro-1",
            type: "Conceptual",
            question: "Why does a Stack ADT prohibit arbitrary indexing like `get(index)`?",
            answer: "To enforce single-end access at `TOP`, preserving predictable nested state transitions and O(1) boundary guarantees.",
            explanation: "Allowing middle insertions/removals turns a Stack into a general List and breaks LIFO invariants."
          },
          {
            id: "qr-dsa-stack-intro-2",
            type: "Technical",
            question: "Which Java collection class is officially recommended over `java.util.Stack` for implementing a stack?",
            answer: "`ArrayDeque` via the `Deque` interface.",
            explanation: "`java.util.Stack` inherits `Vector` synchronization locks on every call and allows random-index `Vector` methods."
          }
        ]
      },
      {
        id: "dsa-stack-lifo",
        title: "LIFO Principle",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Stack Fundamentals",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**LIFO (Last-In, First-Out)** is the ordering discipline in which the most recently inserted element is always the first element removed.",
        whyItExists:
          "Nested tasks—such as inner function calls or innermost brackets—must finish and unwind before outer tasks can resume.",
        howItWorks:
          "- **Insertion Ordering**: If items enter in sequence $A, B, C$, item $C$ sits closest to `TOP`.\n\n- **Removal Ordering**: Removing elements yields $C, B, A$—the exact reverse of arrival.\n\n- **Stack Permutation Property**: Interleaving `push` and `pop` on input $1, 2, \\dots, n$ can produce only Catalan-bounded valid permutations (forbidding $3-1-2$ patterns like `C, A, B` when pushed `A, B, C`).",
        keyDetails: [
          "**Reversal Property**: Pushing $n$ items and popping all $n$ items reverses the sequence in $O(n)$ time.",
          "**Valid Stack Permutations**: For $n$ distinct items pushed in order, the number of valid output sequences is the $n$-th Catalan number $C_n = \\frac{1}{n+1}\\binom{2n}{n}$.",
          "**Contrast with FIFO**: LIFO serves newest items first (plate stack); FIFO serves oldest items first (ticket line)."
        ],
        workedExample: {
          title: "LIFO Reversal Trace on `[10, 20, 30]`",
          scenario:
            "Push `10`, `20`, and `30` consecutively onto an empty stack, then perform three `pop()` calls.",
          expectedOutcome:
            "First pop returns `30` (Last-In), second returns `20`, and third returns `10` (First-In), producing `[30, 20, 10]`."
        },
        visual: {
          title: "Step-by-Step LIFO Push and Unwind Trace",
          caption: "Order of exit (`30 -> 20 -> 10`) is the exact mirror of arrival (`10 -> 20 -> 30`).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Push 10, 20, 30",
                statusNote: "30 is Last-In at TOP",
                cells: [
                  { label: "10 (First-In)", highlight: "dim" },
                  { label: "20" },
                  { label: "30 (TOP)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "2. First Pop -> 30",
                statusNote: "Last-In becomes First-Out",
                cells: [
                  { label: "10", highlight: "dim" },
                  { label: "20 (TOP)", highlight: "accent" },
                  { label: "OUT: 30", highlight: "success" }
                ]
              },
              {
                stepTitle: "3. Second Pop -> 20",
                statusNote: "10 remains at bottom",
                cells: [
                  { label: "10 (TOP)", highlight: "accent" },
                  { label: "OUT: 30, 20", highlight: "success" }
                ]
              },
              {
                stepTitle: "4. Third Pop -> 10",
                statusNote: "First-In exits last",
                cells: [
                  { label: "Stack Empty", highlight: "dim" },
                  { label: "OUT: 30, 20, 10", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Insertion Sequence", desc: "`10` enters first, `30` enters last." },
            { label: "Extraction Sequence", desc: "`30` leaves first, `10` leaves last." }
          ],
          walkthroughSteps: [
            "Push `10`, then `20`, then `30`; `30` sits on top of `20`, burying `10` at the base.",
            "First `pop()` removes `30` because only the newest element is exposed.",
            "Subsequent `pop()` calls extract `20` and finally `10`, yielding `[30, 20, 10]`."
          ]
        },
        examples: [
          {
            title: "Reversing an Array Using LIFO in C++",
            description: "Pushing every character then popping prints the string in reverse.",
            language: "cpp",
            code: `#include <iostream>
#include <stack>
#include <string>

int main() {
    std::string word = "LIFO";
    std::stack<char> st;
    for (char c : word) st.push(c);

    std::string rev;
    while (!st.empty()) {
        rev.push_back(st.top());
        st.pop();
    }
    std::cout << rev << "\\n";
    return 0;
}`,
            output: `OFIL`
          }
        ],
        complexity: {
          timeBest: "O(n) to reverse n items",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(n) auxiliary stack space",
          notes: "Each element is pushed once and popped once (2n total stack transitions)."
        },
        prosCons: {
          advantages: [
            "Natural fit for nested scopes, recursion, and backtracking",
            "Reverses sequences in a single linear pass"
          ],
          disadvantages: [
            "Starves older items if new elements keep arriving continuously",
            "Unsuitable for fair scheduling where arrival order must be preserved"
          ],
          useCases: [
            "String/list reversal and undo stacks",
            "DFS traversal and recursive call-frame unwinding"
          ]
        },
        examPoints: [
          "If elements `1, 2, 3` are pushed in order, `[3, 1, 2]` is IMPOSSIBLE as a pop sequence because `1` cannot exit before `2` once both are on the stack.",
          "With $n = 3$ elements, there are $C_3 = \\frac{1}{4}\\binom{6}{3} = 5$ valid stack permutations (all 6 permutations minus `[3, 1, 2]`)."
        ],
        relatedConceptIds: ["dsa-stack-intro", "dsa-queue-fifo"],
        quickRevision: [
          {
            id: "qr-dsa-stack-lifo-1",
            type: "Output-Based",
            question: "Input sequence `1, 2, 3, 4` is pushed onto a stack (pops may happen anytime). Is output `4, 2, 3, 1` valid?",
            answer: "No.",
            explanation: "Popping `4` first implies `1, 2, 3` are all already in the stack with `3` above `2`. Thus `3` must exit before `2`."
          },
          {
            id: "qr-dsa-stack-lifo-2",
            type: "Conceptual",
            question: "What does LIFO stand for and how many times is each element touched during a full stack reversal of $n$ items?",
            answer: "Last-In, First-Out; each element is pushed once and popped once ($2n$ operations = $O(n)$).",
            explanation: "Both push and pop run in $O(1)$, making full reversal linear."
          }
        ]
      },
      {
        id: "dsa-stack-operations",
        title: "Stack Operations Overview",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A Stack ADT is defined by five core operations: **`push(x)`** (insert), **`pop()`** (remove), **`peek()`/`top()`** (inspect), **`isEmpty()`** (underflow guard), and **`isFull()`** (overflow guard for bounded stacks).",
        whyItExists:
          "Standardizing this minimal API lets callers swap static arrays, dynamic vectors, or linked lists without rewriting application logic.",
        howItWorks:
          "- **Mutators**: `push(x)` increments `top` and stores `x`; `pop()` removes and decrements `top`.\n\n- **Read-Only Inspectors**: `peek()` returns `arr[top]` without changing `top`; `isEmpty()` checks `top == -1`; `isFull()` checks `top == capacity - 1`.\n\n- **Guard Discipline**: Always check `isFull()` before `push()` (bounded arrays) and `isEmpty()` before `pop()` or `peek()`.",
        keyDetails: [
          "**Uniform $O(1)$ Cost**: All five primitive operations avoid loops or shifting.",
          "**Mutator vs Inspector**: `peek()` leaves stack state untouched; `pop()` permanently removes the top item.",
          "**Size Helper**: Many implementations also expose `size()` returning `top + 1` in $O(1)$."
        ],
        workedExample: {
          title: "Five-Operation Contract on Capacity-4 Stack",
          scenario:
            "On a bounded stack (`cap = 4`), run: `isEmpty()`, `push(5)`, `push(9)`, `peek()`, `pop()`, `isFull()`.",
          expectedOutcome:
            "`isEmpty()` is `true`, `peek()` returns `9`, `pop()` removes `9` leaving `[5]`, and `isFull()` is `false`."
        },
        visual: {
          title: "Stack ADT Five-Operation Interface",
          caption: "Mutators alter TOP and size; inspectors safely query state in O(1).",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "mut",
                title: "Mutators (Write)",
                subtitle: "Modify TOP & count",
                items: ["push(x): top++, store x", "pop(): read top, top--"],
                tone: "accent"
              },
              {
                id: "insp",
                title: "Inspectors (Read-Only)",
                subtitle: "Zero state mutation",
                items: ["peek(): return arr[top]", "size(): return top + 1"],
                tone: "success"
              },
              {
                id: "guard",
                title: "Boundary Predicates",
                subtitle: "Prevent crashes",
                items: ["isEmpty(): top == -1", "isFull(): top == cap - 1"],
                tone: "warn"
              }
            ],
            links: [
              { from: "guard", to: "mut", label: "guards push/pop" },
              { from: "insp", to: "mut", label: "reads top safely" }
            ]
          },
          components: [
            { label: "Mutators", desc: "`push` and `pop` move `top` by $\\pm 1$." },
            { label: "Inspectors", desc: "`peek` and `size` observe `top` without modifying memory." },
            { label: "Guards", desc: "`isEmpty` prevents underflow; `isFull` prevents overflow." }
          ],
          walkthroughSteps: [
            "Call `isEmpty()` before reading or popping to avoid accessing invalid index `-1`.",
            "Call `isFull()` before `push(x)` on fixed arrays to prevent out-of-bounds writes.",
            "Call `peek()` to inspect the top element while keeping it on the stack."
          ]
        },
        examples: [
          {
            title: "Complete Stack API Usage in Java",
            description: "Demonstrating all core stack methods on `ArrayDeque` with an explicit capacity check.",
            language: "java",
            code: `import java.util.ArrayDeque;
import java.util.Deque;

public class StackOpsDemo {
    public static void main(String[] args) {
        int cap = 4;
        Deque<Integer> st = new ArrayDeque<>();
        System.out.println("isEmpty: " + st.isEmpty());
        st.push(5);
        st.push(9);
        System.out.println("peek: " + st.peek() + ", size: " + st.size());
        System.out.println("pop: " + st.pop() + ", isFull: " + (st.size() == cap));
    }
}`,
            output: `isEmpty: true
peek: 9, size: 2
pop: 9, isFull: false`
          }
        ],
        complexity: {
          timeBest: "O(1) for all 5 primitives",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(n)",
          notes: "Dynamic array resize during push is O(n) worst-case, O(1) amortized."
        },
        prosCons: {
          advantages: [
            "Small, orthogonal API easy to verify and unit-test",
            "Every operation runs in constant time"
          ],
          disadvantages: [
            "No bulk search or random update primitives",
            "Unchecked pop/peek on empty stack triggers errors or UB"
          ],
          useCases: [
            "Designing modular ADT interfaces in C++/Java",
            "Validating invariants in parsers and virtual machines"
          ]
        },
        comparisonTable: {
          title: "Core Stack Operations Summary",
          headers: ["Operation", "Action", "Guard Required", "Complexity"],
          rows: [
            ["push(x)", "Insert x above TOP", "!isFull() (bounded)", "O(1)"],
            ["pop()", "Remove TOP element", "!isEmpty()", "O(1)"],
            ["peek() / top()", "Read TOP without removal", "!isEmpty()", "O(1)"],
            ["isEmpty()", "Check if size == 0", "None", "O(1)"],
            ["isFull()", "Check if size == capacity", "None", "O(1)"]
          ]
        },
        examPoints: [
          "Never confuse `pop()` (destructive read) with `peek()` (non-destructive read).",
          "In C++, `std::stack` has `empty()`, `size()`, `top()`, `push()`, `pop()`—it has NO `isFull()` because `std::deque` grows dynamically."
        ],
        relatedConceptIds: ["dsa-stack-push", "dsa-stack-pop", "dsa-stack-peek"],
        quickRevision: [
          {
            id: "qr-dsa-stack-ops-1",
            type: "Comparison",
            question: "What is the key difference between `peek()` and `pop()`?",
            answer: "`peek()` returns the top element without changing the stack, whereas `pop()` removes the top element and decrements `TOP`.",
            explanation: "Both require `!isEmpty()` and run in O(1)."
          },
          {
            id: "qr-dsa-stack-ops-2",
            type: "Technical",
            question: "If `top` is initialized to `-1` in a 0-indexed array of capacity `N`, what is the current element count?",
            answer: "`top + 1` elements.",
            explanation: "When empty, `top = -1` so count is `0`; when full, `top = N - 1` so count is `N`."
          }
        ]
      },
      {
        id: "dsa-stack-push",
        title: "PUSH Operation",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**`push(x)`** is the mutator operation that checks capacity, advances the `TOP` pointer upward, and writes element `x` at the new `TOP` slot.",
        whyItExists:
          "Adding a new state frame or operand onto a stack must never shift existing items; advancing `TOP` achieves insertion in strict $O(1)$ time.",
        howItWorks:
          "- **Step 1 (Guard)**: Check `if (top == capacity - 1)` in a fixed-size stack; if true, report **Stack Overflow** and abort.\n\n- **Step 2 (Advance Pointer)**: Increment `top = top + 1` (pre-increment `++top` when `top` starts at `-1`).\n\n- **Step 3 (Store Value)**: Assign `arr[top] = x`.",
        keyDetails: [
          "**Pointer Order Matters**: With `top = -1` convention, always increment `top` *before* writing `arr[top] = x` (`arr[++top] = x`).",
          "**Alternative Convention (`top = 0`)**: If `top` points to the *next free slot*, write `arr[top++] = x` and check fullness with `top == capacity`.",
          "**Linked-List Push**: Allocate a new node, point `newNode->next = head`, and update `head = newNode` in $O(1)$."
        ],
        workedExample: {
          title: "Sequential Push Trace into Capacity-4 Array (`top = -1`)",
          scenario:
            "Starting with an empty array `arr[4]` and `top = -1`, execute `push(15)`, `push(27)`, and `push(42)`.",
          expectedOutcome:
            "After three pushes, `arr = [15, 27, 42, _]` and `top = 2`, pointing directly to `42`."
        },
        visual: {
          title: "State Progression of `push(15)`, `push(27)`, `push(42)`",
          caption: "Pre-incrementing `top` before writing places each item at `arr[++top]` in O(1).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Initial (top = -1)",
                statusNote: "Empty array of capacity 4",
                cells: [
                  { label: "0: _", highlight: "dim" },
                  { label: "1: _", highlight: "dim" },
                  { label: "2: _", highlight: "dim" },
                  { label: "3: _", highlight: "dim" }
                ]
              },
              {
                stepTitle: "push(15) -> top = 0",
                statusNote: "top++ then arr[0] = 15",
                cells: [
                  { label: "0: 15 (TOP)", highlight: "accent" },
                  { label: "1: _", highlight: "dim" },
                  { label: "2: _", highlight: "dim" },
                  { label: "3: _", highlight: "dim" }
                ]
              },
              {
                stepTitle: "push(27) -> top = 1",
                statusNote: "top++ then arr[1] = 27",
                cells: [
                  { label: "0: 15" },
                  { label: "1: 27 (TOP)", highlight: "accent" },
                  { label: "2: _", highlight: "dim" },
                  { label: "3: _", highlight: "dim" }
                ]
              },
              {
                stepTitle: "push(42) -> top = 2",
                statusNote: "top++ then arr[2] = 42",
                cells: [
                  { label: "0: 15" },
                  { label: "1: 27" },
                  { label: "2: 42 (TOP)", highlight: "success" },
                  { label: "3: _", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Overflow Check", desc: "Verifies `top < 3` before every write." },
            { label: "Pre-Increment (`++top`)", desc: "Moves `top` from `-1 -> 0 -> 1 -> 2` cleanly." }
          ],
          walkthroughSteps: [
            "Before `push(15)`, `top == -1` confirms space is available; `++top` becomes `0` and `arr[0] = 15`.",
            "On `push(27)`, `++top` becomes `1` and `arr[1] = 27`.",
            "On `push(42)`, `++top` becomes `2` and `arr[2] = 42`, leaving slot `3` free."
          ]
        },
        examples: [
          {
            title: "Guarded `push()` in C++",
            description: "Checking capacity before writing `arr[++top]`.",
            language: "cpp",
            code: `#include <iostream>
constexpr int CAP = 4;

bool push(int arr[], int& top, int val) {
    if (top == CAP - 1) {
        std::cout << "Stack Overflow\\n";
        return false;
    }
    arr[++top] = val;
    return true;
}

int main() {
    int arr[CAP], top = -1;
    push(arr, top, 15);
    push(arr, top, 27);
    push(arr, top, 42);
    std::cout << "top=" << top << ", val=" << arr[top] << "\\n";
    return 0;
}`,
            output: `top=2, val=42`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1) fixed array / O(n) on dynamic resize",
          space: "O(1) auxiliary per push",
          notes: "Dynamic arrays amortize occasional O(n) doubling copies to O(1) per push."
        },
        prosCons: {
          advantages: [
            "Zero element shifting; single pointer increment and memory write",
            "Amortized O(1) even in resizable dynamic-array stacks"
          ],
          disadvantages: [
            "Fixed arrays reject pushes once `top == capacity - 1`",
            "Dynamic doubling can cause rare latency spikes on resize"
          ],
          useCases: [
            "Pushing activation records on function entry",
            "Recording state snapshots for undo commands"
          ]
        },
        examPoints: [
          "Always verify whether an exam snippet initializes `top = -1` (`arr[++top] = x`) or `top = 0` (`arr[top++] = x`).",
          "Forgetting `isFull()` before `arr[++top] = x` causes buffer overflow / memory corruption in C/C++."
        ],
        relatedConceptIds: ["dsa-stack-pop", "dsa-stack-is-full", "dsa-stack-overflow"],
        quickRevision: [
          {
            id: "qr-dsa-stack-push-1",
            type: "Output-Based",
            question: "What happens if a student writes `arr[top++] = x` when `top` was initialized to `-1`?",
            answer: "Undefined behavior / out-of-bounds write at `arr[-1]`.",
            explanation: "Post-increment uses `-1` as the index before incrementing `top` to `0`; with `top = -1`, pre-increment `arr[++top]` is mandatory."
          },
          {
            id: "qr-dsa-stack-push-2",
            type: "Technical",
            question: "Where does `push(x)` insert in a singly linked-list stack to remain $O(1)$?",
            answer: "At the `head` of the linked list, NOT at the tail.",
            explanation: "Inserting at `head` requires only `node->next = head; head = node;` ($O(1)$), whereas tail removal in a singly linked list would take $O(n)$."
          }
        ]
      },
      {
        id: "dsa-stack-pop",
        title: "POP Operation",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**`pop()`** removes and optionally returns the element currently at `TOP`, then decrements the `TOP` pointer so the preceding element becomes exposed.",
        whyItExists:
          "Completing a subtask or consuming an operand requires discarding the top frame in $O(1)$ without shifting or wiping underlying memory.",
        howItWorks:
          "- **Step 1 (Guard)**: Check `if (top == -1)`; if empty, trigger **Stack Underflow**.\n\n- **Step 2 (Save Value)**: Read `val = arr[top]` (and clear object reference `arr[top] = null` in GC languages like Java to avoid loitering).\n\n- **Step 3 (Decrement Pointer)**: Set `top = top - 1` (`arr[top--]`) and return `val`.",
        keyDetails: [
          "**Logical vs Physical Deletion**: In C/C++ primitive arrays, decrementing `top` logically removes the element—the old value stays in RAM until overwritten.",
          "**Memory Loitering in Java**: When storing objects in `Object[]`, failing to set `arr[top] = null` keeps unreachable objects alive and prevents Garbage Collection.",
          "**STL Design Note**: C++ `std::stack::pop()` returns `void` for strong exception safety when copy constructors might throw."
        ],
        workedExample: {
          title: "Popping Two Elements from `[15, 27, 42]` (`top = 2`)",
          scenario:
            "Starting with `arr = [15, 27, 42, _]` and `top = 2`, execute `pop()` twice.",
          expectedOutcome:
            "First `pop()` returns `42` and sets `top = 1`. Second `pop()` returns `27` and sets `top = 0`, exposing `15`."
        },
        visual: {
          title: "Logical Removal by Decrementing `top`",
          caption: "Decrementing `top` moves the active boundary down without shifting remaining items.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Before Pop (top = 2)",
                statusNote: "Active elements: 15, 27, 42",
                cells: [
                  { label: "0: 15" },
                  { label: "1: 27" },
                  { label: "2: 42 (TOP)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "1st pop() -> returns 42",
                statusNote: "val = arr[2], then top-- (top = 1)",
                cells: [
                  { label: "0: 15" },
                  { label: "1: 27 (TOP)", highlight: "success" },
                  { label: "2: [stale 42]", highlight: "dim" }
                ]
              },
              {
                stepTitle: "2nd pop() -> returns 27",
                statusNote: "val = arr[1], then top-- (top = 0)",
                cells: [
                  { label: "0: 15 (TOP)", highlight: "success" },
                  { label: "1: [stale 27]", highlight: "dim" },
                  { label: "2: [stale 42]", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Active Region", desc: "Indices `0..top` hold live stack items." },
            { label: "Stale Slots", desc: "Indices `> top` are logically dead (set to `null` for objects in Java)." }
          ],
          walkthroughSteps: [
            "Verify `top != -1` so underflow cannot occur.",
            "Read `arr[2]` (`42`), decrement `top` to `1`; slot `2` is now outside the active stack.",
            "Read `arr[1]` (`27`), decrement `top` to `0`; `15` is now the new `TOP`."
          ]
        },
        examples: [
          {
            title: "Loitering-Free `pop()` in Java vs C++ `pop()`",
            description: "Java nulls out the popped reference so GC can reclaim heap memory immediately.",
            language: "java",
            code: `public class SafePopStack<T> {
    private Object[] arr = new Object[8];
    private int top = -1;

    public void push(T item) { arr[++top] = item; }

    @SuppressWarnings("unchecked")
    public T pop() {
        if (top == -1) throw new IllegalStateException("Stack Underflow");
        T val = (T) arr[top];
        arr[top--] = null; // Prevent object loitering!
        return val;
    }

    public static void main(String[] args) {
        SafePopStack<Integer> st = new SafePopStack<>();
        st.push(15); st.push(27); st.push(42);
        System.out.println("Popped: " + st.pop() + ", " + st.pop());
    }
}`,
            output: `Popped: 42, 27`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1)",
          notes: "Shrinking dynamic arrays (e.g. halving when 25% full) keeps amortized pop O(1)."
        },
        prosCons: {
          advantages: [
            "O(1) removal via a single pointer decrement",
            "No shifting of lower elements"
          ],
          disadvantages: [
            "Throws/crashes on empty stack if `isEmpty()` is skipped",
            "Can leak memory in GC languages if stale object references are not nulled"
          ],
          useCases: [
            "Unwinding function call frames on return",
            "Evaluating postfix operators by popping two operands"
          ]
        },
        examPoints: [
          "Why does C++ `std::stack::pop()` return `void`? Because returning by value could throw a copy-constructor exception *after* mutating the stack, violating strong exception safety.",
          "In Java array-backed stacks, `arr[top--] = null` eliminates **loitering** (unintentionally retaining dead object references)."
        ],
        relatedConceptIds: ["dsa-stack-push", "dsa-stack-peek", "dsa-stack-underflow"],
        quickRevision: [
          {
            id: "qr-dsa-stack-pop-1",
            type: "Conceptual",
            question: "What is 'memory loitering' during `pop()` in a Java generic array stack and how do you fix it?",
            answer: "Leaving the popped object reference inside `arr[top]` prevents GC from reclaiming it; fix it by assigning `arr[top] = null` before or while decrementing `top`.",
            explanation: "Even though `top` moves down, the backing array still holds a strong pointer unless explicitly cleared."
          },
          {
            id: "qr-dsa-stack-pop-2",
            type: "Output-Based",
            question: "If `top == 2` and `arr = [10, 20, 30, 0]`, what is `arr[2]` immediately after a C++ array stack executes `int x = arr[top--];`?",
            answer: "`30` still resides in `arr[2]`, while `top` is `1` and `x` is `30`.",
            explanation: "Array stack pop is a logical decrement of `top`, not a zeroing wipe of RAM."
          }
        ]
      },
      {
        id: "dsa-stack-peek",
        title: "PEEK / TOP Operation",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**`peek()`** (called **`top()`** in C++ STL) is a read-only inspector that returns the value of the element at `TOP` without removing it or modifying `top`.",
        whyItExists:
          "Algorithms frequently need to inspect the top item before deciding whether to pop it—such as comparing operator precedence in Shunting Yard or checking a monotonic stack invariant.",
        howItWorks:
          "- **Step 1 (Guard)**: Check `if (isEmpty())`; if `top == -1`, raise an underflow error.\n\n- **Step 2 (Read)**: Return `arr[top]` (or `head->data` in a linked stack).\n\n- **Invariant**: `size()` and `top` remain completely unchanged after `peek()` completes.",
        keyDetails: [
          "**Idempotent Read**: Calling `peek()` 100 times consecutively returns the exact same element and leaves the stack intact.",
          "**Critical for Conditional Pops**: In monotonic stacks (`while (!st.empty() && st.top() < x)`) and Shunting Yard (`precedence(st.top()) >= precedence(op)`), you must inspect before popping.",
          "**Empty Behavior**: Calling `top()` on an empty `std::stack` in C++ is **undefined behavior** (segfault), whereas `ArrayDeque.peek()` in Java returns `null`."
        ],
        workedExample: {
          title: "Operator Precedence Check via `peek()`",
          scenario:
            "An operator stack holds `['+' (bottom), '*' (TOP)]`, and the incoming token is `'+'`. The converter inspects the top operator using `peek()`.",
          expectedOutcome:
            "`peek()` returns `'*'` without popping. Since `prec('*') > prec('+')`, the algorithm now decides to `pop()` `'*'`."
        },
        visual: {
          title: "Non-Destructive Inspection of TOP",
          caption: "`peek()` reads `'*'` cleanly while `TOP` remains anchored at index 1.",
          spec: {
            kind: "stack-queue",
            mode: "stack",
            items: [
              { label: "'*' (TOP — read by peek())", highlight: true },
              { label: "'+' (Bottom)" }
            ]
          },
          components: [
            { label: "Read-Only Arrow", desc: "`peek()` returns `'*'` while leaving both `'*'` and `'+'` in place." },
            { label: "Unchanged TOP", desc: "`top` stays equal to `1` (`size == 2`)." }
          ],
          walkthroughSteps: [
            "Check `!isEmpty()` before reading (`top == 1 != -1`).",
            "`peek()` accesses `arr[1]` and returns `'*'`.",
            "Stack remains `['+', '*']` until caller explicitly invokes `pop()`."
          ]
        },
        examples: [
          {
            title: "Safe `peek()` Pattern in C++",
            description: "Always guard `st.top()` with `!st.empty()` to prevent undefined behavior.",
            language: "cpp",
            code: `#include <iostream>
#include <stack>

int main() {
    std::stack<char> ops;
    ops.push('+');
    ops.push('*');

    if (!ops.empty()) {
        std::cout << "First peek:  " << ops.top() << "\\n";
        std::cout << "Second peek: " << ops.top() << "\\n";
        std::cout << "Size still:  " << ops.size() << "\\n";
    }
    return 0;
}`,
            output: `First peek:  *
Second peek: *
Size still:  2`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1)",
          notes: "Single array index or head-pointer dereference."
        },
        prosCons: {
          advantages: [
            "Enables conditional decision-making without destructive pop-and-repush",
            "Zero state mutation and strict O(1) latency"
          ],
          disadvantages: [
            "Crashes or yields UB if invoked on an empty stack without an `isEmpty()` guard"
          ],
          useCases: [
            "Precedence comparison in expression conversion",
            "Checking matching opening bracket before popping"
          ]
        },
        examPoints: [
          "In Java `Deque`: `peek()` returns `null` if empty, whereas `element()` (or `Stack.peek()`) throws `NoSuchElementException` / `EmptyStackException`.",
          "In C++ `std::stack`: `top()` does NOT check for emptiness—calling it on an empty stack is undefined behavior."
        ],
        relatedConceptIds: ["dsa-stack-pop", "dsa-stack-is-empty", "dsa-stack-infix-to-postfix"],
        quickRevision: [
          {
            id: "qr-dsa-stack-peek-1",
            type: "Output-Based",
            question: "After pushing `5`, `8`, `12`, we call `peek()`, `peek()`, `pop()`, `peek()`. What values are returned?",
            answer: "`12`, `12`, `12`, `8`.",
            explanation: "The first two `peek()` calls do not remove `12`; `pop()` removes `12`, exposing `8` for the final `peek()`."
          },
          {
            id: "qr-dsa-stack-peek-2",
            type: "Technical",
            question: "What happens if you call `st.top()` on an empty C++ `std::stack`?",
            answer: "Undefined behavior (typically segmentation fault or garbage read).",
            explanation: "Unlike Java's `ArrayDeque.peek()` (which returns `null`), `std::stack::top()` performs no bounds check."
          }
        ]
      },
      {
        id: "dsa-stack-is-empty",
        title: "isEmpty Check",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**`isEmpty()`** is a boolean predicate returning `true` if the stack contains zero elements (`top == -1` or `head == nullptr`), and `false` otherwise.",
        whyItExists:
          "Popping or peeking an empty stack causes underflow crashes or undefined behavior. Furthermore, algorithms like Balanced Parentheses succeed only if the stack is empty at the end of input.",
        howItWorks:
          "- **Array Stack (`top = -1` init)**: Evaluates `return top == -1;` in a single integer comparison.\n\n- **Array Stack (`top = 0` init)**: Evaluates `return top == 0;`.\n\n- **Linked Stack**: Evaluates `return head == nullptr;` (or `size == 0`).",
        keyDetails: [
          "**Precondition & Postcondition**: Precondition before `pop()`/`peek()` to avoid underflow; postcondition after parsing to detect unclosed delimiters.",
          "**Drain Loops**: Standard pattern `while (!st.empty()) { ... st.pop(); }` empties remaining stack items safely.",
          "**O(1) Constant Cost**: Never loops over items; reads a single index or pointer."
        ],
        workedExample: {
          title: "Detecting Leftover Open Bracket with `isEmpty()`",
          scenario:
            "Validate `\"((a+b)\"`: push `'('`, push `'('`, pop on `')'`. At end of string, `top = 0` (one `'('` remains).",
          expectedOutcome:
            "`isEmpty()` returns `false`, flagging an unmatched opening parenthesis (invalid expression)."
        },
        visual: {
          title: "`isEmpty()` Evaluation Across Stack States",
          caption: "Only `top == -1` (or `head == NULL`) returns `true`.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Initial State: top = -1",
                statusNote: "isEmpty() -> TRUE (safe guard blocks pop)",
                cells: [{ label: "top == -1", highlight: "warn" }]
              },
              {
                stepTitle: "After push('('): top = 0",
                statusNote: "isEmpty() -> FALSE (1 element active)",
                cells: [{ label: "0: '(' (TOP)", highlight: "accent" }]
              },
              {
                stepTitle: "After pop(): top = -1",
                statusNote: "isEmpty() -> TRUE (all brackets closed)",
                cells: [{ label: "top == -1", highlight: "success" }]
              }
            ]
          },
          components: [
            { label: "Sentinel `-1`", desc: "Indicates zero valid indices in `[0 .. cap-1]`." },
            { label: "Post-Scan Check", desc: "Final `!isEmpty()` catches unclosed `'('` tokens." }
          ],
          walkthroughSteps: [
            "At start, `top == -1`, so `isEmpty()` returns `true` and prevents illegal `pop()`.",
            "After pushing `'('`, `top == 0`, so `isEmpty()` returns `false`.",
            "After matching `')'` pops `'('`, `top` returns to `-1` and `isEmpty()` becomes `true`."
          ]
        },
        examples: [
          {
            title: "Using `isEmpty()` as Guard and Drain Loop in Java",
            description: "Safely draining leftover operators in expression conversion.",
            language: "java",
            code: `import java.util.ArrayDeque;
import java.util.Deque;

public class EmptyGuardDemo {
    public static void main(String[] args) {
        Deque<Character> ops = new ArrayDeque<>();
        ops.push('+');
        ops.push('*');

        StringBuilder out = new StringBuilder();
        while (!ops.isEmpty()) {
            out.append(ops.pop());
        }
        System.out.println("Drained: " + out + ", isEmpty=" + ops.isEmpty());
    }
}`,
            output: `Drained: *+, isEmpty=true`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1)",
          notes: "Single comparison against `-1`, `0`, or `null`."
        },
        prosCons: {
          advantages: [
            "Zero-cost safety guard against underflow",
            "Serves as termination condition in iterative DFS and Shunting Yard"
          ],
          disadvantages: [
            "Must be explicitly checked by callers in low-level C/C++ stacks"
          ],
          useCases: [
            "Guarding `pop()`/`top()` inside monotonic stack loops",
            "Final verification in balanced bracket checkers"
          ]
        },
        examPoints: [
          "In Balanced Parentheses, passing all characters without mismatch is NOT enough—you must also assert `isEmpty()` at the end (e.g., input `\"((\"`).",
          "In C++ STL, the method is named `empty()`, whereas in Java Collections it is `isEmpty()`."
        ],
        relatedConceptIds: ["dsa-stack-underflow", "dsa-stack-is-full", "dsa-stack-balanced-parens"],
        quickRevision: [
          {
            id: "qr-dsa-stack-empty-1",
            type: "Scenario",
            question: "A bracket checker checks `\"(()\"` and never encounters a mismatched closing bracket during the loop. How does `isEmpty()` catch the bug?",
            answer: "At the end of the string, `isEmpty()` returns `false` because one `'('` remains unclosed on the stack.",
            explanation: "Valid expressions require both no mid-scan mismatch AND an empty stack upon completion."
          },
          {
            id: "qr-dsa-stack-empty-2",
            type: "Technical",
            question: "What condition does `isEmpty()` check in a linked-list stack vs a `top = -1` array stack?",
            answer: "`head == nullptr` (or `size == 0`) in linked list; `top == -1` in array stack.",
            explanation: "Both execute in a single comparison ($O(1)$)."
          }
        ]
      },
      {
        id: "dsa-stack-is-full",
        title: "isFull Check",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Core Operations",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**`isFull()`** is a boolean predicate for bounded (fixed-capacity) stacks that returns `true` when no additional elements can be pushed (`top == capacity - 1`).",
        whyItExists:
          "Fixed-size arrays cannot expand in place; pushing beyond `capacity - 1` corrupts adjacent memory or triggers out-of-bounds exceptions.",
        howItWorks:
          "- **0-Indexed Array (`top = -1` init)**: Valid indices span `0` to `capacity - 1`. Thus `isFull()` checks `return top == capacity - 1;`.\n\n- **Dynamic Arrays & Linked Lists**: Technically have no fixed capacity bound (`isFull()` is omitted or returns `false` unless OS heap memory is exhausted).\n\n- **Embedded / Kernel Stacks**: Guard stacks with `isFull()` where dynamic `malloc` is forbidden.",
        keyDetails: [
          "**Off-by-One Trap**: With `capacity = 5`, the last valid index is `4` (`capacity - 1`), NOT `5`.",
          "**No `isFull()` in STL/Java `ArrayDeque`**: Dynamically resizing structures double their backing buffer instead of rejecting pushes.",
          "**Precondition for `push()`**: Bounded stack implementations run `if (isFull()) return Overflow;` as line 1 of `push()`."
        ],
        workedExample: {
          title: "Capacity-3 Array Reaching Full State",
          scenario:
            "A static stack of `capacity = 3` pushes `10`, `20`, and `30`, then checks `isFull()` before attempting `push(40)`.",
          expectedOutcome:
            "After `30` is pushed, `top = 2 == 3 - 1`, so `isFull()` returns `true` and blocks `push(40)` safely."
        },
        visual: {
          title: "Bounded Array Stack Reaching `top == capacity - 1`",
          caption: "At `top = 2`, all slots `[0..2]` are occupied and `isFull()` becomes `true`.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "10", highlight: "accent" },
              { index: "1", value: "20", highlight: "accent" },
              { index: "2", value: "30", highlight: "warn" }
            ],
            pointers: [{ label: "TOP = cap-1 (FULL)", cellIndex: 2, color: "warn" }],
            bracket: { from: 0, to: 2, label: "capacity = 3 (isFull() == true)" }
          },
          components: [
            { label: "Index `cap - 1`", desc: "Slot `2` is the final valid slot in a capacity-3 array." },
            { label: "`isFull()` Guard", desc: "Blocks `push(40)` before `arr[3]` can be accessed." }
          ],
          walkthroughSteps: [
            "Indices `0`, `1`, and `2` are filled with `10`, `20`, and `30`.",
            "`top` equals `2`, which matches `capacity - 1` (`3 - 1`).",
            "`isFull()` evaluates to `true`, preventing an out-of-bounds write at `arr[3]`."
          ]
        },
        examples: [
          {
            title: "Bounded Stack `isFull()` Check in C",
            description: "Explicit `top == capacity - 1` check protecting fixed buffer writes.",
            language: "c",
            code: `#include <stdio.h>
#include <stdbool.h>
#define CAP 3

bool isFull(int top) { return top == CAP - 1; }

void safePush(int st[], int *top, int val) {
    if (isFull(*top)) {
        printf("Rejected %d: Stack is FULL\\n", val);
        return;
    }
    st[++(*top)] = val;
    printf("Pushed %d at index %d\\n", val, *top);
}

int main(void) {
    int st[CAP], top = -1;
    safePush(st, &top, 10);
    safePush(st, &top, 20);
    safePush(st, &top, 30);
    safePush(st, &top, 40);
    return 0;
}`,
            output: `Pushed 10 at index 0
Pushed 20 at index 1
Pushed 30 at index 2
Rejected 40: Stack is FULL`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1)",
          notes: "Single integer equality comparison."
        },
        prosCons: {
          advantages: [
            "Prevents buffer overflow in fixed-memory C/embedded stacks",
            "Constant-time check with zero memory overhead"
          ],
          disadvantages: [
            "Forces an arbitrary compile-time or init-time capacity ceiling"
          ],
          useCases: [
            "Real-time/embedded firmware where dynamic heap allocation is prohibited",
            "Bounded undo buffers keeping only the latest K actions"
          ]
        },
        examPoints: [
          "Classic MCQ trap: For a 0-indexed array of size $N$ with `top = -1` initially, `isFull()` is `top == N - 1` (NOT `top == N`).",
          "If `top` is initialized to `0` (next free slot), then `isFull()` is `top == N`."
        ],
        relatedConceptIds: ["dsa-stack-overflow", "dsa-stack-array-impl", "dsa-stack-is-empty"],
        quickRevision: [
          {
            id: "qr-dsa-stack-full-1",
            type: "Technical",
            question: "For an array stack of capacity `N` where `top` starts at `-1`, what condition signals `isFull()`?",
            answer: "`top == N - 1`.",
            explanation: "Elements occupy indices `0` through `N - 1`; index `N` would be out of bounds."
          },
          {
            id: "qr-dsa-stack-full-2",
            type: "Conceptual",
            question: "Why doesn't C++ `std::stack` provide an `isFull()` member function?",
            answer: "Because by default it wraps `std::deque` (or `std::vector`), which dynamically allocates more memory instead of having a fixed static capacity.",
            explanation: "Overflow only happens if the system runs out of heap/RAM."
          }
        ]
      },
      {
        id: "dsa-stack-array-impl",
        title: "Array-Based Stack",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Implementations & Boundaries",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Array-Based Stack** implements the Stack ADT using a contiguous block of memory (`arr[0..N-1]`) paired with an integer `top` index tracking the active top element.",
        whyItExists:
          "Contiguous storage avoids per-node pointer overhead and keeps stack frames hot in the CPU L1 cache, making it the fastest stack representation in practice.",
        howItWorks:
          "- **Static Array Stack**: Allocates fixed `arr[CAP]` and sets `top = -1`. Zero heap allocations during runtime, bounded by `CAP`.\n\n- **Dynamic Array Stack**: Wraps a resizable buffer (`std::vector` / `ArrayList`); when `top == cap - 1`, allocates `2 * cap`, copies elements, and frees the old buffer.\n\n- **Amortized $O(1)$ Growth**: Over $n$ pushes, doubling copies $1 + 2 + 4 + \\dots + n/2 < n$ elements total, averaging $< 2$ writes per push.",
        keyDetails: [
          "**Cache Locality**: Adjacent items sit in the same 64-byte CPU cache line, outperforming pointer-chasing linked lists.",
          "**Zero Pointer Overhead**: Stores only raw elements (no 8-byte `next` pointer per node).",
          "**Fixed vs Resizable**: Static arrays risk overflow; dynamic arrays pay occasional $O(n)$ resize pauses and up to $2\\times$ slack memory."
        ],
        workedExample: {
          title: "Contiguous Memory Layout of Array Stack `[11, 22, 33]`",
          scenario:
            "A 4-byte `int` array stack of capacity 5 starting at address `0x1000` holds `11`, `22`, `33` (`top = 2`).",
          expectedOutcome:
            "Elements sit sequentially at `0x1000`, `0x1004`, `0x1008`, with `top = 2` and slots `3..4` reserved."
        },
        visual: {
          title: "Contiguous Array-Based Stack Memory Map",
          caption: "Elements occupy consecutive 4-byte addresses; `top = 2` marks the active boundary.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "11", address: "0x1000" },
              { index: "1", value: "22", address: "0x1004" },
              { index: "2", value: "33", address: "0x1008", highlight: "accent" },
              { index: "3", value: "_", address: "0x100C", highlight: "dim" },
              { index: "4", value: "_", address: "0x1010", highlight: "dim" }
            ],
            pointers: [{ label: "top = 2", cellIndex: 2, color: "accent" }],
            bracket: { from: 0, to: 2, label: "Active Stack (size = 3)" }
          },
          components: [
            { label: "Contiguous Slots", desc: "Address of `arr[i]` is computed instantly as `0x1000 + 4 * i`." },
            { label: "Reserved Tail", desc: "Indices `3` and `4` await future `push()` calls." }
          ],
          walkthroughSteps: [
            "Allocate 5 contiguous `int` slots (`0x1000..0x1010`) and set `top = -1`.",
            "After pushing `11`, `22`, `33`, `top` reaches `2` (`size = top + 1 = 3`).",
            "`push(44)` writes directly to `0x100C` (`arr[3]`) without touching `0..2`."
          ]
        },
        examples: [
          {
            title: "Complete Array-Based Stack Class in C++",
            description: "Fixed-capacity stack encapsulating `push`, `pop`, `peek`, `isEmpty`, and `isFull`.",
            language: "cpp",
            code: `#include <iostream>
#include <stdexcept>

class ArrayStack {
    int* arr;
    int cap, topIdx;
public:
    ArrayStack(int c) : arr(new int[c]), cap(c), topIdx(-1) {}
    ~ArrayStack() { delete[] arr; }
    bool isEmpty() const { return topIdx == -1; }
    bool isFull()  const { return topIdx == cap - 1; }
    void push(int x) {
        if (isFull()) throw std::overflow_error("Stack Overflow");
        arr[++topIdx] = x;
    }
    int pop() {
        if (isEmpty()) throw std::underflow_error("Stack Underflow");
        return arr[topIdx--];
    }
    int peek() const {
        if (isEmpty()) throw std::underflow_error("Stack Empty");
        return arr[topIdx];
    }
};

int main() {
    ArrayStack st(5);
    st.push(11); st.push(22); st.push(33);
    std::cout << "Peek: " << st.peek() << ", Pop: " << st.pop() << "\\n";
    return 0;
}`,
            output: `Peek: 33, Pop: 33`
          }
        ],
        complexity: {
          timeBest: "O(1) push / pop / peek",
          timeAverage: "O(1) push / pop / peek",
          timeWorst: "O(1) static array / O(n) dynamic resize",
          space: "O(capacity) contiguous allocation",
          notes: "Static array wastes unused capacity; dynamic array amortizes resize to O(1)."
        },
        prosCons: {
          advantages: [
            "High CPU cache locality and zero per-element pointer memory",
            "Fastest real-world throughput among stack implementations"
          ],
          disadvantages: [
            "Fixed capacity can overflow unless resized",
            "Large dynamic resize temporarily needs 3x old memory during copy"
          ],
          useCases: [
            "Performance-critical stacks in compilers and competitive programming",
            "Two-stack-in-one-array space optimization"
          ]
        },
        examPoints: [
          "Amortized push complexity in a doubling dynamic array is $O(1)$, even though individual resize steps cost $O(n)$.",
          "Two stacks in a single array grow inward from `top1 = -1` (left) and `top2 = N` (right); full when `top1 + 1 == top2`."
        ],
        relatedConceptIds: ["dsa-stack-ll-impl", "dsa-stack-is-full", "dsa-stack-overflow"],
        quickRevision: [
          {
            id: "qr-dsa-stack-arr-1",
            type: "Comparison",
            question: "Why is an array-based stack usually faster than a linked-list stack in practice even though both are $O(1)$?",
            answer: "Contiguous arrays enjoy CPU cache-line locality and avoid heap allocation (`new`/`malloc`) overhead per `push()`.",
            explanation: "Heap allocations and pointer chasing cause cache misses."
          },
          {
            id: "qr-dsa-stack-arr-2",
            type: "Technical",
            question: "What is the amortized time per `push()` in a dynamic-array stack that doubles capacity when full?",
            answer: "$O(1)$ amortized (worst-case $O(n)$ on the resize step itself).",
            explanation: "Across $n$ pushes, total copy work is $\\sum_{k=0}^{\\log_2 n} 2^k < 2n$, averaging $< 2$ copies per push."
          }
        ]
      },
      {
        id: "dsa-stack-ll-impl",
        title: "Linked List-Based Stack",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Implementations & Boundaries",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Linked List-Based Stack** stores each element inside a heap-allocated node and maintains a `head` pointer acting as `TOP`, inserting and deleting exclusively at the front of a singly linked list.",
        whyItExists:
          "When maximum stack depth is unpredictable and occasional $O(n)$ array-resize pauses are unacceptable, a linked stack grows node-by-node in strict worst-case $O(1)$ per operation.",
        howItWorks:
          "- **`push(x)` (Insert at Head)**: Allocate `Node(x)`, set `node->next = head`, and reassign `head = node`.\n\n- **`pop()` (Delete at Head)**: Guard `head == nullptr`; save `val = head->data`, advance `head = head->next`, and free the old head node.\n\n- **Why Head, Not Tail?**: Deleting the tail in a singly linked list cannot step backward in $O(1)$ without traversing all $n-1$ nodes; operating at `head` keeps both `push` and `pop` $O(1)$.",
        keyDetails: [
          "**Worst-Case $O(1)$ Guarantee**: Never triggers an $O(n)$ bulk array reallocation.",
          "**No Artificial Capacity Cap**: Grows dynamically until system heap memory is exhausted.",
          "**Per-Node Pointer Cost**: Every `int` node requires an extra 4–8 byte `next` pointer plus heap allocator metadata."
        ],
        workedExample: {
          title: "Head-Insert & Head-Remove Trace for `10 -> 20 -> 30`",
          scenario:
            "Push `10`, `20`, `30` onto an empty linked stack (`head = NULL`), then perform one `pop()`.",
          expectedOutcome:
            "Before pop, `head` points to `[30 | •] -> [20 | •] -> [10 | NULL]`. After `pop()`, `30` is freed and `head` points to `[20 | •] -> [10 | NULL]`."
        },
        visual: {
          title: "Singly Linked Stack with `head` as TOP",
          caption: "All pushes and pops rewire `head` directly without touching the tail.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "30", subLabel: "head (TOP)", highlight: true },
              { value: "20", subLabel: "node 2" },
              { value: "10", subLabel: "bottom -> NULL" }
            ]
          },
          components: [
            { label: "`head` Pointer", desc: "Acts as `TOP`; `push` prepends before `head`, `pop` advances `head`." },
            { label: "Heap Nodes", desc: "Each node holds `(data, next)` allocated on demand." }
          ],
          walkthroughSteps: [
            "Push `10`, `20`, `30` by prepending each new node ahead of the previous `head`.",
            "`head` now points directly to `30`, whose `next` links to `20 -> 10 -> NULL`.",
            "To `pop()`, store `30`, move `head = head->next` (now `20`), and delete node `30`."
          ]
        },
        examples: [
          {
            title: "Linked List Stack Implementation in C++",
            description: "O(1) push and pop at `head` with proper node deallocation.",
            language: "cpp",
            code: `#include <iostream>
#include <stdexcept>

struct Node {
    int data;
    Node* next;
    Node(int d, Node* n) : data(d), next(n) {}
};

class LinkedStack {
    Node* head = nullptr;
public:
    ~LinkedStack() { while (!isEmpty()) pop(); }
    bool isEmpty() const { return head == nullptr; }
    void push(int x) { head = new Node(x, head); }
    int pop() {
        if (isEmpty()) throw std::underflow_error("Underflow");
        Node* tmp = head;
        int val = tmp->data;
        head = head->next;
        delete tmp;
        return val;
    }
    int peek() const {
        if (isEmpty()) throw std::underflow_error("Empty");
        return head->data;
    }
};

int main() {
    LinkedStack st;
    st.push(10); st.push(20); st.push(30);
    std::cout << "Pop: " << st.pop() << ", New TOP: " << st.peek() << "\\n";
    return 0;
}`,
            output: `Pop: 30, New TOP: 20`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1) strict worst-case (no resize spikes)",
          space: "O(n) + O(n) pointer overhead",
          notes: "Memory usage scales strictly with active element count."
        },
        prosCons: {
          advantages: [
            "Strict worst-case O(1) push and pop with zero resize pauses",
            "No wasted pre-allocated unused array slots"
          ],
          disadvantages: [
            "Extra memory per node for `next` pointer",
            "Lower cache locality due to scattered heap allocations"
          ],
          useCases: [
            "Real-time systems requiring predictable worst-case O(1) latency",
            "Unknown or highly fluctuating maximum stack sizes"
          ]
        },
        comparisonTable: {
          title: "Array-Based Stack vs Linked List-Based Stack",
          headers: ["Criterion", "Array-Based Stack", "Linked List-Based Stack"],
          rows: [
            ["Push Worst-Case", "O(1) static / O(n) resize", "Strict O(1)"],
            ["Memory Overhead", "Zero per-element pointer overhead", "1 pointer (`next`) per node"],
            ["Cache Locality", "High (contiguous RAM)", "Low (scattered heap nodes)"],
            ["Capacity Limit", "Fixed unless resized", "Dynamic up to heap limit"]
          ]
        },
        examPoints: [
          "In a singly linked-list stack, `TOP` MUST be the `head` node—using the `tail` makes `pop()` $O(n)$.",
          "Stack Overflow in a linked stack occurs only when `new` / `malloc` returns `nullptr` (heap exhaustion)."
        ],
        relatedConceptIds: ["dsa-stack-array-impl", "dsa-stack-push", "dsa-stack-pop"],
        quickRevision: [
          {
            id: "qr-dsa-stack-ll-1",
            type: "Conceptual",
            question: "Why must `TOP` map to `head` rather than `tail` in a singly linked-list stack?",
            answer: "Because deleting the `tail` node of a singly linked list requires traversing from `head` to find the penultimate node ($O(n)$), whereas deleting `head` is $O(1)$.",
            explanation: "Prepending and removing at `head` keep both `push` and `pop` constant time."
          },
          {
            id: "qr-dsa-stack-ll-2",
            type: "Comparison",
            question: "Which stack implementation avoids $O(n)$ resize spikes while maintaining $O(1)$ push?",
            answer: "Linked list-based stack (strict worst-case $O(1)$).",
            explanation: "Dynamic arrays occasionally copy all $n$ items when doubling capacity."
          }
        ]
      },
      {
        id: "dsa-stack-overflow",
        title: "Stack Overflow",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Implementations & Boundaries",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Stack Overflow** is the error condition triggered when attempting to `push()` onto a full bounded stack (`top == capacity - 1`) or exhausting the OS thread call-stack limit via unbounded recursion.",
        whyItExists:
          "Both user-defined fixed arrays and OS thread call stacks occupy finite memory regions; exceeding that ceiling risks corrupting adjacent program memory unless stopped.",
        howItWorks:
          "- **ADT Overflow**: Calling `push(x)` when `isFull()` is true (`top == cap - 1`) rejects the write or throws an exception.\n\n- **OS Call-Stack Overflow**: Each recursive call allocates a stack frame (return address + locals) inside a fixed thread stack (commonly 1–8 MB). Missing or unreachable base cases exhaust the stack and trigger a **Segmentation Fault** (C/C++) or **`StackOverflowError`** (Java).\n\n- **Prevention**: Always check `isFull()` before pushing, ensure recursive base cases shrink input toward termination, or rewrite deep recursion iteratively using a heap-backed stack.",
        keyDetails: [
          "**Two Contexts**: Fixed-array ADT overflow (`top == cap - 1`) vs runtime call-stack exhaustion (infinite/deep recursion).",
          "**C/C++ vs Java**: Unchecked array overflow in C/C++ causes silent buffer corruption (security vulnerability); Java throws `ArrayIndexOutOfBoundsException` or `StackOverflowError`.",
          "**Tail Call Note**: Even if recursive depth is $10^6$ in Python/Java (which lack tail-call optimization), the OS call stack overflows—convert to an explicit loop/heap stack."
        ],
        workedExample: {
          title: "Bounded Stack Overflow & Infinite Recursion Crash",
          scenario:
            "A stack of `capacity = 2` receives `push(10)`, `push(20)`, and `push(30)`. Separately, `f(n)` calls `f(n + 1)` with no base case.",
          expectedOutcome:
            "`push(30)` hits `top == 1 == cap - 1` and raises Stack Overflow. Unbounded `f(n)` fills the call stack and throws `StackOverflowError`."
        },
        visual: {
          title: "Fixed Stack Capacity Ceiling & Overflow Rejection",
          caption: "Attempting to push past `cap - 1` violates the stack boundary.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. push(10), push(20)",
                statusNote: "top = 1 == cap - 1 (Stack Full)",
                cells: [
                  { label: "0: 10" },
                  { label: "1: 20 (TOP)", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. Attempt push(30)",
                statusNote: "isFull() is TRUE -> Overflow!",
                cells: [
                  { label: "0: 10" },
                  { label: "1: 20 (TOP)", highlight: "warn" },
                  { label: "2: [OUT OF BOUNDS!]", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Ceiling (`cap - 1`)", desc: "Slot `1` is the maximum legal address." },
            { label: "Overflow Guard", desc: "Intercepts `push(30)` before corrupting slot `2`." }
          ],
          walkthroughSteps: [
            "After pushing `10` and `20`, `top` reaches `1` (`capacity - 1`).",
            "`push(30)` first evaluates `isFull()`, which returns `true`.",
            "Execution aborts the write and raises a Stack Overflow error instead of writing out of bounds."
          ]
        },
        examples: [
          {
            title: "Call-Stack Overflow via Missing Base Case in Java",
            description: "Infinite recursion rapidly exhausts the JVM thread stack.",
            language: "java",
            code: `public class RecursionOverflowDemo {
    static void recurse(int depth) {
        // Missing base case -> pushes frames until JVM stack fills!
        recurse(depth + 1);
    }

    public static void main(String[] args) {
        try {
            recurse(1);
        } catch (StackOverflowError err) {
            System.out.println("Caught: " + err.getClass().getSimpleName());
        }
    }
}`,
            output: `Caught: StackOverflowError`
          }
        ],
        complexity: {
          timeBest: "O(1) detection via isFull()",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(D) call-stack frames for recursion depth D",
          notes: "Deep recursion (D > ~10^4 in Java/Python) risks call-stack overflow even with valid base cases."
        },
        prosCons: {
          advantages: [
            "Explicit overflow checks fail loudly instead of silently corrupting adjacent memory"
          ],
          disadvantages: [
            "Aborts operations unless backed by a dynamic/heap-allocated stack"
          ],
          useCases: [
            "Diagnosing runaway recursion bugs",
            "Hardening C/C++ fixed-buffer stacks against buffer overflows"
          ]
        },
        examPoints: [
          "Java throws `StackOverflowError` (an `Error`, not an `Exception`) when the call stack fills up.",
          "Deep tree/graph DFS on a skewed $10^5$-node path overflows the OS call stack—replace recursion with an explicit heap-backed stack."
        ],
        relatedConceptIds: ["dsa-stack-underflow", "dsa-stack-is-full", "dsa-stack-array-impl"],
        quickRevision: [
          {
            id: "qr-dsa-stack-ovf-1",
            type: "Scenario",
            question: "Your recursive DFS works on balanced trees of size $10^5$ but crashes on a skewed chain of $10^5$ nodes. Why, and how do you fix it?",
            answer: "The $10^5$ call frames exceed the OS thread call-stack limit (Stack Overflow); fix it using an explicit iterative heap-allocated stack.",
            explanation: "Balanced trees have depth $O(\\log n) \\approx 17$, whereas skewed chains have depth $O(n) = 10^5$."
          },
          {
            id: "qr-dsa-stack-ovf-2",
            type: "Technical",
            question: "What condition triggers ADT Stack Overflow in a static array stack of size $N$?",
            answer: "Calling `push()` when `top == N - 1` (i.e., `isFull() == true`).",
            explanation: "Incrementing `top` past `N - 1` accesses invalid memory."
          }
        ]
      },
      {
        id: "dsa-stack-underflow",
        title: "Stack Underflow",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Implementations & Boundaries",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Stack Underflow** is the error condition triggered when attempting to `pop()` or `peek()` from an empty stack (`top == -1` or `head == nullptr`).",
        whyItExists:
          "An empty stack has no element to return or remove; allowing `top--` from `-1` would push `top` to `-2` and corrupt reads on subsequent pushes.",
        howItWorks:
          "- **Guard Check**: Before executing `pop()` or `peek()`, verify `if (isEmpty())`.\n\n- **Failure Signal**: Throw `EmptyStackException` / `NoSuchElementException` / `underflow_error`, or return a sentinel error code.\n\n- **Common Algorithmic Cause**: Encountering a stray closing parenthesis `')'` with no matching `'('` on the stack, or an invalid postfix expression missing operands (e.g., `\"5 +\"`).",
        keyDetails: [
          "**Applies to Both `pop()` and `peek()`**: Neither operation is legal when `size == 0`.",
          "**Not Just a Bug—Sometimes a Signal**: In Balanced Parentheses, encountering underflow on `')'` immediately proves the input string is invalid.",
          "**C++ Trap**: Calling `pop()` or `top()` on an empty `std::stack` does NOT throw—it silently causes undefined behavior."
        ],
        workedExample: {
          title: "Underflow Caught During Invalid Postfix `\"5 +\"`",
          scenario:
            "Evaluate postfix `\"5 +\"`. Push `5`, then encounter `'+'` which attempts to pop two operands (`op2`, then `op1`).",
          expectedOutcome:
            "First `pop()` succeeds (`op2 = 5`, `top = -1`). Second `pop()` encounters `isEmpty() == true` and raises **Stack Underflow**, rejecting the malformed expression."
        },
        visual: {
          title: "Underflow Triggered on Second Pop of `\"5 +\"`",
          caption: "Once `top` returns to `-1`, any further `pop()` or `peek()` causes Stack Underflow.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Read '5' -> push(5)",
                statusNote: "top = 0 (1 operand)",
                cells: [{ label: "0: 5 (TOP)", highlight: "accent" }]
              },
              {
                stepTitle: "2. Read '+' -> pop op2",
                statusNote: "op2 = 5, top becomes -1",
                cells: [{ label: "top = -1 (Empty)", highlight: "dim" }]
              },
              {
                stepTitle: "3. Need op1 -> pop() fails!",
                statusNote: "top == -1 -> STACK UNDERFLOW",
                cells: [{ label: "UNDERFLOW ERROR", highlight: "warn" }]
              }
            ]
          },
          components: [
            { label: "Empty Sentinel (`top = -1`)", desc: "Signals zero items remain on the stack." },
            { label: "Underflow Guard", desc: "Prevents `top` from decrementing to `-2`." }
          ],
          walkthroughSteps: [
            "`5` is pushed onto the operand stack (`top = 0`).",
            "Binary operator `'+'` pops its right operand `op2 = 5`, leaving `top = -1`.",
            "Attempting to pop `op1` hits `isEmpty() == true` and raises Stack Underflow."
          ]
        },
        examples: [
          {
            title: "Preventing Underflow in Java vs Unsafe C++ Call",
            description: "Checking `!isEmpty()` before popping avoids exceptions and undefined behavior.",
            language: "cpp",
            code: `#include <iostream>
#include <stack>

bool safePop(std::stack<int>& st, int& out) {
    if (st.empty()) {
        std::cout << "Stack Underflow prevented!\\n";
        return false;
    }
    out = st.top();
    st.pop();
    return true;
}

int main() {
    std::stack<int> st;
    int val = 0;
    safePop(st, val); // Empty stack!
    return 0;
}`,
            output: `Stack Underflow prevented!`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1)",
          notes: "Guard executes in a single comparison before modifying `top`."
        },
        prosCons: {
          advantages: [
            "Immediately detects malformed expressions or unmatched closing brackets",
            "Protects internal `top` invariant from drifting below `-1`"
          ],
          disadvantages: [
            "Requires explicit caller or wrapper checks in C/C++"
          ],
          useCases: [
            "Detecting extra `')'` in balanced delimiter validators",
            "Catching missing operands in RPN / postfix evaluators"
          ]
        },
        examPoints: [
          "Stack Underflow occurs on BOTH `pop()` and `peek()` when the stack is empty.",
          "In C++ STL, `std::stack::pop()` on an empty stack causes **undefined behavior** (often segfault or unsigned size wrap-around), NOT a thrown exception."
        ],
        relatedConceptIds: ["dsa-stack-overflow", "dsa-stack-is-empty", "dsa-stack-pop"],
        quickRevision: [
          {
            id: "qr-dsa-stack-und-1",
            type: "Conceptual",
            question: "Which stack operations can trigger Stack Underflow?",
            answer: "Both `pop()` and `peek()` (or `top()`) when invoked on an empty stack.",
            explanation: "Both operations attempt to access an element at `TOP` when zero elements exist."
          },
          {
            id: "qr-dsa-stack-und-2",
            type: "Scenario",
            question: "While validating `\"())\"`, at which character does Stack Underflow occur?",
            answer: "At the third character (the second `')'`).",
            explanation: "`'('` pushes once, first `')'` pops it leaving empty, and second `')'` attempts to pop an empty stack."
          }
        ]
      },
      {
        id: "dsa-stack-infix",
        title: "Infix Expression",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Expression Notations & Evaluation",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "An **Infix Expression** writes every binary operator **between** its two operands (e.g., $A + B$), mirroring standard human arithmetic notation.",
        whyItExists:
          "Infix is intuitive for humans to read, yet ambiguous for a single-pass computer evaluator without explicit precedence rules, associativity rules, and parentheses.",
        howItWorks:
          "- **Operator Placement**: `<operand1> <operator> <operand2>`.\n\n- **Precedence Hierarchy**: Exponentiation (`^`, highest) > Multiplication/Division/Modulo (`*`, `/`, `%`) > Addition/Subtraction (`+`, `-`, lowest).\n\n- **Associativity Tie-Breaker**: `+`, `-`, `*`, `/` are **left-associative** ($A - B - C = (A - B) - C$); `^` is **right-associative** ($2 \\wedge 3 \\wedge 2 = 2 \\wedge (3 \\wedge 2) = 512$).",
        keyDetails: [
          "**Why Compilers Convert Infix Away**: Evaluating infix directly requires either scanning multiple passes, building an AST, or maintaining two stacks (operator + operand).",
          "**Parentheses Override Precedence**: Subexpressions inside `(...)` always evaluate before outer operators.",
          "**Right-Associative Trap**: Exponentiation `^` groups right-to-left (`2^3^2 = 512`, NOT `(2^3)^2 = 64`)."
        ],
        workedExample: {
          title: "Disambiguating `3 + 4 * 2 ^ 2` via Precedence",
          scenario:
            "Evaluate the infix expression `3 + 4 * 2 ^ 2` where `^` has precedence 3, `*` has 2, and `+` has 1.",
          expectedOutcome:
            "Evaluate `2 ^ 2 = 4` first, then `4 * 4 = 16`, and finally `3 + 16 = 19` (NOT `(3 + 4) * 2 = 14`)."
        },
        visual: {
          title: "Expression Tree Resolving Infix Precedence for `3 + 4 * 2 ^ 2`",
          caption: "Higher-precedence operators bind tighter near the leaves; `+` sits at the root.",
          spec: {
            kind: "tree",
            viewBoxWidth: 480,
            viewBoxHeight: 220,
            nodes: [
              { id: "add", x: 180, y: 35, label: "+", sub: "prec 1", highlight: "accent" },
              { id: "n3", x: 100, y: 100, label: "3" },
              { id: "mul", x: 260, y: 100, label: "*", sub: "prec 2", highlight: "warn" },
              { id: "n4", x: 190, y: 170, label: "4" },
              { id: "pow", x: 330, y: 170, label: "^", sub: "prec 3", highlight: "success" },
              { id: "n2a", x: 280, y: 205, label: "2" },
              { id: "n2b", x: 380, y: 205, label: "2" }
            ],
            edges: [
              { from: "add", to: "n3" },
              { from: "add", to: "mul", highlight: true },
              { from: "mul", to: "n4" },
              { from: "mul", to: "pow", highlight: true },
              { from: "pow", to: "n2a" },
              { from: "pow", to: "n2b" }
            ]
          },
          components: [
            { label: "Leaves (`3, 4, 2, 2`)", desc: "Operands sit at the bottom leaves." },
            { label: "Operator Hierarchy", desc: "`^` executes first (`4`), feeding `*` (`16`), feeding `+` (`19`)." }
          ],
          walkthroughSteps: [
            "Inorder traversal of this expression tree recovers the infix string `3 + 4 * 2 ^ 2`.",
            "Evaluation starts at deepest operator `^`: `2 ^ 2 = 4`.",
            "`*` computes `4 * 4 = 16`, and root `+` returns `3 + 16 = 19`."
          ]
        },
        examples: [
          {
            title: "Infix Precedence & Associativity Helper in C++",
            description: "Encoding standard precedence and right-associativity for Shunting Yard.",
            language: "cpp",
            code: `#include <iostream>

int precedence(char op) {
    if (op == '^') return 3;
    if (op == '*' || op == '/' || op == '%') return 2;
    if (op == '+' || op == '-') return 1;
    return 0;
}
bool isRightAssociative(char op) { return op == '^'; }

int main() {
    std::cout << "prec('^')=" << precedence('^')
              << ", rightAssoc('^')=" << isRightAssociative('^') << "\\n";
    return 0;
}`,
            output: `prec('^')=3, rightAssoc('^')=1`
          }
        ],
        complexity: {
          timeBest: "O(n) with two-stack parser",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(n) for operator & operand stacks",
          notes: "Requires precedence/associativity logic unlike parenthesis-free prefix/postfix."
        },
        prosCons: {
          advantages: [
            "Human-friendly standard mathematical notation",
            "Maps directly to inorder traversal of an expression AST"
          ],
          disadvantages: [
            "Ambiguous without precedence rules and parentheses",
            "Harder for CPUs/stack VMs to evaluate directly in one left-to-right pass"
          ],
          useCases: [
            "Source code arithmetic in C/C++/Java",
            "User-facing calculator inputs before conversion"
          ]
        },
        comparisonTable: {
          title: "Infix vs Prefix vs Postfix Notations",
          headers: ["Notation", "Operator Position", "Parentheses Needed?", "Primary Use"],
          rows: [
            ["Infix (`A + B`)", "Between operands", "Yes, to override precedence", "Human readability & source code"],
            ["Prefix (`+ A B`)", "Before operands", "No", "Lisp S-expressions & recursive parsers"],
            ["Postfix (`A B +`)", "After operands", "No", "Stack VMs (JVM bytecode) & RPN calculators"]
          ]
        },
        examPoints: [
          "Inorder traversal of an expression tree gives **Infix** (with parentheses added around non-leaf subtrees); Preorder gives **Prefix**; Postorder gives **Postfix**.",
          "Associativity of `^` is right-to-left (`A ^ B ^ C = A ^ (B ^ C)`), whereas `+`, `-`, `*`, `/` are left-to-right."
        ],
        relatedConceptIds: ["dsa-stack-prefix", "dsa-stack-postfix", "dsa-stack-infix-to-postfix"],
        quickRevision: [
          {
            id: "qr-dsa-stack-infix-1",
            type: "Output-Based",
            question: "What is the value of the infix expression `2 ^ 3 ^ 2`?",
            answer: "`512` (NOT `64`).",
            explanation: "Exponentiation `^` is right-associative, so it groups as `2 ^ (3 ^ 2) = 2 ^ 9 = 512`."
          },
          {
            id: "qr-dsa-stack-infix-2",
            type: "Conceptual",
            question: "Why do compilers convert infix expressions into postfix or AST form before code generation?",
            answer: "Because postfix eliminates parentheses and precedence lookahead, enabling fast linear stack-based evaluation.",
            explanation: "Infix requires tracking pending operators and precedence levels across parentheses."
          }
        ]
      },
      {
        id: "dsa-stack-prefix",
        title: "Prefix Expression (Polish Notation)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Expression Notations & Evaluation",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Prefix Expression** (Polish Notation, invented by Jan Łukasiewicz) places every operator **before** its operands (e.g., `+ A B`), completely removing the need for parentheses.",
        whyItExists:
          "Prefix notation makes operator grouping 100% unambiguous without brackets and corresponds directly to **preorder traversal** of an Abstract Syntax Tree and Lisp function calls (`(+ 3 (* 4 5))`).",
        howItWorks:
          "- **Format**: `<operator> <operand1> <operand2>`.\n\n- **Infix-to-Prefix Method**: Reverse the infix string (swapping `(` and `)`), run modified infix-to-postfix (popping strictly higher precedence for left-associative ops), and reverse the final output.\n\n- **Prefix Evaluation (Right-to-Left)**: Scan from right to left; push operands onto a stack, and when an operator arrives, pop `op1` first (top), then `op2`, compute `op1 <op> op2`, and push the result.",
        keyDetails: [
          "**Right-to-Left Scan Order**: Because operators precede operands, scanning backwards puts operands on the stack before their operator arrives.",
          "**Operand Order Trap**: When evaluating prefix right-to-left, the FIRST popped item is `op1` (left operand) and the SECOND is `op2` (`op1 - op2`, NOT `op2 - op1`!).",
          "**Preorder Equivalence**: Preorder traversal (`Root -> Left -> Right`) of an expression tree yields Prefix."
        ],
        workedExample: {
          title: "Evaluating Prefix `- + 7 * 4 5 2` Right-to-Left",
          scenario:
            "Evaluate the prefix expression `- + 7 * 4 5 2` (equivalent to infix `(7 + 4 * 5) - 2`).",
          expectedOutcome:
            "Scanning right-to-left yields `* -> 20`, `+ -> 27`, `- -> 25`. Final result is `25`."
        },
        visual: {
          title: "Right-to-Left Stack Evaluation of `- + 7 * 4 5 2`",
          caption: "Scanning right-to-left pops `op1` first and `op2` second on each operator.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Prefix Token Stream (Read Right → Left)",
            beforeHeaders: ["Step", "Token (R→L)", "Action", "Stack After Step"],
            beforeRows: [
              ["1", "2", "Push operand 2", "[2]"],
              ["2", "5", "Push operand 5", "[2, 5]"],
              ["3", "4", "Push operand 4", "[2, 5, 4]"],
              ["4", "*", "Pop op1=4, op2=5 → 4*5=20", "[2, 20]"],
              ["5", "7", "Push operand 7", "[2, 20, 7]"],
              ["6", "+", "Pop op1=7, op2=20 → 7+20=27", "[2, 27]"],
              ["7", "-", "Pop op1=27, op2=2 → 27-2=25", "[25]"]
            ],
            afterTitle: "Final Evaluated Value",
            afterTables: [
              {
                name: "Result",
                headers: ["Expression", "Infix Equivalent", "Final Top"],
                rows: [["- + 7 * 4 5 2", "(7 + 4 * 5) - 2", "25"]]
              }
            ]
          },
          components: [
            { label: "Right-to-Left Scan", desc: "Processes `2, 5, 4, *, 7, +, -` in reverse index order." },
            { label: "`op1` First Pop", desc: "For `op1 - op2`, `27` is popped first and `2` second (`27 - 2 = 25`)." }
          ],
          walkthroughSteps: [
            "Push operands `2`, `5`, `4` scanning from the right end.",
            "`*` pops `op1 = 4`, `op2 = 5`, pushes `20`; then push `7`; `+` computes `7 + 20 = 27`.",
            "`-` pops `op1 = 27`, `op2 = 2`, computes `27 - 2 = 25`."
          ]
        },
        examples: [
          {
            title: "Prefix Expression Evaluator in C++",
            description: "Scanning tokens right-to-left with careful `op1 <op> op2` ordering.",
            language: "cpp",
            code: `#include <iostream>
#include <stack>
#include <vector>
#include <string>

int evalPrefix(const std::vector<std::string>& tok) {
    std::stack<int> st;
    for (int i = (int)tok.size() - 1; i >= 0; --i) {
        const std::string& t = tok[i];
        if (t == "+" || t == "-" || t == "*" || t == "/") {
            int op1 = st.top(); st.pop();
            int op2 = st.top(); st.pop();
            if (t == "+") st.push(op1 + op2);
            else if (t == "-") st.push(op1 - op2);
            else if (t == "*") st.push(op1 * op2);
            else st.push(op1 / op2);
        } else {
            st.push(std::stoi(t));
        }
    }
    return st.top();
}

int main() {
    std::cout << evalPrefix({"-", "+", "7", "*", "4", "5", "2"}) << "\\n";
    return 0;
}`,
            output: `25`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(n) for operand stack",
          notes: "Single right-to-left pass over n tokens."
        },
        prosCons: {
          advantages: [
            "Parenthesis-free unambiguous expression format",
            "Matches AST preorder and functional syntax like Lisp/Scheme"
          ],
          disadvantages: [
            "Requires right-to-left scan or recursion to evaluate",
            "Reversing operand order (`op1` vs `op2`) is error-prone compared to postfix"
          ],
          useCases: [
            "Functional languages (Lisp/Racket S-expressions)",
            "Compiler AST serialization and recursive-descent evaluation"
          ]
        },
        examPoints: [
          "CRITICAL ORDER TRAP: In **Prefix** (right-to-left), first popped = `op1`, second popped = `op2` (`op1 - op2`). In **Postfix** (left-to-right), first popped = `op2`, second popped = `op1` (`op1 - op2`).",
          "To convert Infix `(A + B) * C` to Prefix manually: fully parenthesize `((A + B) * C)`, move each operator before its left parenthesis -> `* + A B C`."
        ],
        relatedConceptIds: ["dsa-stack-infix", "dsa-stack-postfix", "dsa-stack-postfix-eval"],
        quickRevision: [
          {
            id: "qr-dsa-stack-pre-1",
            type: "Output-Based",
            question: "Evaluate the prefix expression `/ - 10 4 2`.",
            answer: "`3`.",
            explanation: "Right-to-left: push `2`, push `4`, push `10`. `-` computes `10 - 4 = 6`. `/` computes `6 / 2 = 3`."
          },
          {
            id: "qr-dsa-stack-pre-2",
            type: "Comparison",
            question: "What is the prefix form of infix `(A - B) * (C + D)`?",
            answer: "`* - A B + C D`.",
            explanation: "`(A - B)` becomes `- A B`, `(C + D)` becomes `+ C D`, and `*` moves in front of both."
          }
        ]
      },
      {
        id: "dsa-stack-postfix",
        title: "Postfix Expression (RPN)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Expression Notations & Evaluation",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Postfix Expression**—also known as **Reverse Polish Notation (RPN)**—places every operator immediately **after** its operands (e.g., `A B +`), eliminating parentheses and precedence rules.",
        whyItExists:
          "Postfix lets a machine evaluate arbitrarily nested arithmetic in a single **left-to-right** pass using just one operand stack—powering the Java Virtual Machine (JVM), PostScript, and HP RPN calculators.",
        howItWorks:
          "- **Format**: `<operand1> <operand2> <operator>`.\n\n- **Postorder Equivalence**: Postorder traversal (`Left -> Right -> Root`) of an expression tree yields the exact postfix string.\n\n- **Zero Ambiguity**: Every operator immediately consumes the two most recently computed results to its left.",
        keyDetails: [
          "**No Parentheses Required**: Grouping is encoded purely by token position (`(A + B) * C` -> `A B + C *`, while `A + B * C` -> `A B C * +`).",
          "**Left-to-Right Streaming**: Unlike prefix (which scans right-to-left), postfix executes naturally in forward stream order.",
          "**Bytecode Design**: JVM instructions like `iload_1`, `iload_2`, `iadd` are literal postfix/RPN operations on the JVM operand stack."
        ],
        workedExample: {
          title: "Comparing Parenthesized Infix to Postfix (RPN)",
          scenario:
            "Express both `A + B * C` and `(A + B) * C` in Postfix (RPN) without using any parentheses.",
          expectedOutcome:
            "`A + B * C` becomes `A B C * +` (`*` runs first), while `(A + B) * C` becomes `A B + C *` (`+` runs first)."
        },
        visual: {
          title: "Parenthesis-Free Grouping in Postfix (RPN)",
          caption: "Operator placement alone determines whether `+` or `*` executes first.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Infix Expressions (Require Precedence or Brackets)",
            beforeHeaders: ["Infix", "First Operation", "Second Operation"],
            beforeRows: [
              ["A + B * C", "B * C", "A + (result)"],
              ["(A + B) * C", "A + B", "(result) * C"],
              ["A ^ B ^ C", "B ^ C (right-assoc)", "A ^ (result)"]
            ],
            afterTitle: "Equivalent Postfix (RPN) — Zero Brackets",
            afterTables: [
              {
                name: "Postfix Forms",
                headers: ["Infix", "Postfix (RPN)", "Execution Order"],
                rows: [
                  ["A + B * C", "A B C * +", "* then +"],
                  ["(A + B) * C", "A B + C *", "+ then *"],
                  ["A ^ B ^ C", "A B C ^ ^", "inner ^ then outer ^"]
                ]
              }
            ]
          },
          components: [
            { label: "Operand Sequence", desc: "Operands always remain in the exact same left-to-right order (`A, B, C`)." },
            { label: "Operator Placement", desc: "Each operator immediately follows its second operand." }
          ],
          walkthroughSteps: [
            "Notice that `A, B, C` appear in identical relative order in both infix and postfix.",
            "In `A B C * +`, `*` immediately follows `B C`, forcing `B * C` first.",
            "In `A B + C *`, `+` immediately follows `A B`, forcing `A + B` first without brackets."
          ]
        },
        examples: [
          {
            title: "Generating Postfix via Postorder Tree Traversal in Java",
            description: "Postorder DFS (`left -> right -> root`) directly emits RPN.",
            language: "java",
            code: `public class ExprTreePostfix {
    static class Node {
        String val; Node left, right;
        Node(String v, Node l, Node r) { val = v; left = l; right = r; }
    }
    static void postorder(Node root, StringBuilder sb) {
        if (root == null) return;
        postorder(root.left, sb);
        postorder(root.right, sb);
        sb.append(root.val).append(' ');
    }
    public static void main(String[] args) {
        // Expression: (A + B) * C
        Node plus = new Node("+", new Node("A", null, null), new Node("B", null, null));
        Node mul  = new Node("*", plus, new Node("C", null, null));
        StringBuilder sb = new StringBuilder();
        postorder(mul, sb);
        System.out.println("Postfix: " + sb.toString().trim());
    }
}`,
            output: `Postfix: A B + C *`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(n)",
          notes: "Single left-to-right traversal or single stack evaluation."
        },
        prosCons: {
          advantages: [
            "Zero parentheses and zero precedence lookahead during evaluation",
            "Evaluates in a single forward left-to-right pass"
          ],
          disadvantages: [
            "Harder for humans to read directly than infix",
            "Multi-digit numbers require whitespace/delimiters when serialized as text"
          ],
          useCases: [
            "JVM / WebAssembly / Python bytecode stack virtual machines",
            "RPN scientific calculators and compiler intermediate code"
          ]
        },
        examPoints: [
          "Converting from Infix to Postfix NEVER changes the relative left-to-right order of operands.",
          "Postorder traversal of any expression tree yields the exact Postfix (RPN) expression."
        ],
        relatedConceptIds: ["dsa-stack-infix", "dsa-stack-infix-to-postfix", "dsa-stack-postfix-eval"],
        quickRevision: [
          {
            id: "qr-dsa-stack-post-1",
            type: "Technical",
            question: "What is the Postfix (RPN) form of `((A + B) * C) - D`?",
            answer: "`A B + C * D -`.",
            explanation: "`A + B` -> `A B +`; multiply by `C` -> `A B + C *`; subtract `D` -> `A B + C * D -`."
          },
          {
            id: "qr-dsa-stack-post-2",
            type: "Conceptual",
            question: "Why does the JVM use postfix-style stack bytecode instead of infix expressions?",
            answer: "Because postfix requires no parentheses or precedence parsing—the VM simply pushes operands and executes each operator on the top stack slots in one forward pass.",
            explanation: "This keeps the bytecode interpreter compact and deterministic."
          }
        ]
      },
      {
        id: "dsa-stack-infix-to-postfix",
        title: "Infix to Postfix Conversion (Shunting Yard Trace)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Expression Notations & Evaluation",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Infix-to-Postfix Conversion (Dijkstra's Shunting Yard Algorithm)** translates an infix expression into postfix in $O(n)$ time using an **operator stack** that buffers operators and parentheses until their precedence scope closes.",
        whyItExists:
          "Direct evaluation of raw infix requires backtracking or nested recursion. Shunting Yard emits a clean, bracket-free postfix stream in one linear pass.",
        howItWorks:
          "- **Operand**: Append directly to output.\n\n- **`(`**: Push `'('` onto the operator stack as a barrier.\n\n- **`)`**: Pop operators from stack to output until `'('` is reached, then discard `'('`.\n\n- **Operator `op`**: While stack top is an operator with higher precedence—or equal precedence if `op` is left-associative (`+`, `-`, `*`, `/`)—pop top to output; then push `op`. (For right-associative `^`, pop only strictly greater precedence!).\n\n- **End of Input**: Pop all remaining operators to output.",
        keyDetails: [
          "**Equal-Precedence Rule**: Pop when `prec(top) >= prec(op)` for left-associative ops (`+ - * /`); use strict `prec(top) > prec(op)` for right-associative `^`.",
          "**Parentheses Never Appear in Output**: `(` and `)` only delimit scopes on the operator stack.",
          "**$O(n)$ Amortized Guarantee**: Each operator enters and leaves the stack at most once."
        ],
        workedExample: {
          title: "Full Shunting Yard Trace on `A + B * (C - D)`",
          scenario:
            "Convert `A + B * (C - D)` to postfix token-by-token using an operator stack.",
          expectedOutcome:
            "The algorithm outputs `A B C D - * +`, resolving `(C - D)` first, then `*`, then `+`."
        },
        visual: {
          title: "Shunting Yard Step-by-Step Trace: `A + B * (C - D)`",
          caption: "Operands stream straight to output; operators wait on the stack until lower-precedence or `)` arrives.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Token-by-Token Operator Stack & Output Trace",
            beforeHeaders: ["Token", "Stack (Bottom→Top)", "Action", "Postfix Output"],
            beforeRows: [
              ["A", "[]", "Operand → Output", "A"],
              ["+", "['+']", "Push '+'", "A"],
              ["B", "['+']", "Operand → Output", "A B"],
              ["*", "['+', '*']", "prec('*') > prec('+') → Push '*'", "A B"],
              ["(", "['+', '*', '(']", "Push '(' barrier", "A B"],
              ["C", "['+', '*', '(']", "Operand → Output", "A B C"],
              ["-", "['+', '*', '(', '-']", "Push '-' above '('", "A B C"],
              ["D", "['+', '*', '(', '-']", "Operand → Output", "A B C D"],
              [")", "['+', '*']", "Pop '-' until '('; discard '('", "A B C D -"],
              ["END", "[]", "Drain stack: pop '*', then '+'", "A B C D - * +"]
            ],
            afterTitle: "Conversion Summary",
            afterTables: [
              {
                name: "Final Output",
                headers: ["Input (Infix)", "Output (Postfix)", "Complexity"],
                rows: [["A + B * (C - D)", "A B C D - * +", "O(n) time, O(n) stack"]]
              }
            ]
          },
          components: [
            { label: "Operator Stack", desc: "Holds pending operators and `'('` scope markers." },
            { label: "Drain at `)` and `END`", desc: "Unwinds operators in reverse precedence order." }
          ],
          walkthroughSteps: [
            "Read `A`, `+`, `B`, `*`: `*` stays above `+` because `prec('*') > prec('+')`.",
            "Push `(`, emit `C`, push `-`, emit `D`; `)` pops `-` and discards `(`.",
            "At end-of-string, drain remaining stack (`*`, then `+`) to produce `A B C D - * +`."
          ]
        },
        examples: [
          {
            title: "Shunting Yard (Infix to Postfix) in C++",
            description: "Handles `+ - * / ^` including right-associative `^` and parentheses.",
            language: "cpp",
            code: `#include <iostream>
#include <stack>
#include <string>
#include <cctype>

int prec(char c) {
    if (c == '^') return 3;
    if (c == '*' || c == '/') return 2;
    if (c == '+' || c == '-') return 1;
    return 0;
}

std::string infixToPostfix(const std::string& s) {
    std::stack<char> st;
    std::string out;
    for (char c : s) {
        if (c == ' ') continue;
        if (std::isalnum(static_cast<unsigned char>(c))) {
            out.push_back(c);
        } else if (c == '(') {
            st.push(c);
        } else if (c == ')') {
            while (!st.empty() && st.top() != '(') {
                out.push_back(st.top()); st.pop();
            }
            if (!st.empty()) st.pop();
        } else {
            while (!st.empty() && st.top() != '(' &&
                   (prec(st.top()) > prec(c) ||
                   (prec(st.top()) == prec(c) && c != '^'))) {
                out.push_back(st.top()); st.pop();
            }
            st.push(c);
        }
    }
    while (!st.empty()) { out.push_back(st.top()); st.pop(); }
    return out;
}

int main() {
    std::cout << infixToPostfix("A+B*(C-D)") << "\\n";
    return 0;
}`,
            output: `ABCD-*+`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(n) for operator stack",
          notes: "Each character is pushed and popped at most once despite the nested while loop."
        },
        prosCons: {
          advantages: [
            "Linear O(n) single-pass conversion",
            "Cleanly handles arbitrary parentheses and mixed associativity"
          ],
          disadvantages: [
            "Unary operators (like unary `-`) require special disambiguation before running",
            "Single-letter demo code must tokenize multi-digit numbers in production"
          ],
          useCases: [
            "Expression compilers, spreadsheet formula parsers, and calculator engines"
          ]
        },
        examPoints: [
          "Right-associativity of `^`: `A ^ B ^ C` converts to `A B C ^ ^` (do NOT pop `^` when another `^` arrives).",
          "In Shunting Yard, why is time $O(n)$ despite the inner `while` loop? Because every operator is pushed once and popped at most once."
        ],
        relatedConceptIds: ["dsa-stack-postfix", "dsa-stack-postfix-eval", "dsa-stack-infix"],
        quickRevision: [
          {
            id: "qr-dsa-stack-i2p-1",
            type: "Output-Based",
            question: "What is the postfix form of `A + B - C` vs `A ^ B ^ C`?",
            answer: "`A B + C -` and `A B C ^ ^`.",
            explanation: "`+` and `-` are left-associative (pop `+` when `-` arrives); `^` is right-associative (push second `^` without popping first)."
          },
          {
            id: "qr-dsa-stack-i2p-2",
            type: "Technical",
            question: "In Shunting Yard, when `)` is encountered, what happens to the matching `(` on the stack?",
            answer: "All operators above `(` are popped to output, and then `(` itself is popped and discarded (never written to output).",
            explanation: "Postfix expressions contain zero parentheses."
          }
        ]
      },
      {
        id: "dsa-stack-postfix-eval",
        title: "Postfix Evaluation",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Expression Notations & Evaluation",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Postfix Evaluation** computes the numeric value of an RPN expression in a single left-to-right scan using an **operand stack**.",
        whyItExists:
          "Without needing to check operator precedence or track brackets, a stack evaluator computes arbitrary expressions in minimal instructions and strict $O(n)$ time.",
        howItWorks:
          "- **Scan Left-to-Right**: Iterate over every token `t`.\n\n- **If `t` is a Number**: Convert to integer/float and `push(t)` onto the operand stack.\n\n- **If `t` is a Binary Operator**: Pop the **right** operand first (`op2 = pop()`), then pop the **left** operand (`op1 = pop()`), compute `op1 <op> op2`, and push the result back.\n\n- **Final Answer**: When input ends, verify `stack.size() == 1` and return `stack.top()`.",
        keyDetails: [
          "**Critical Operand Order**: `op2` is popped FIRST, `op1` is popped SECOND! Computing `op2 - op1` or `op2 / op1` silently reverses subtraction and division.",
          "**Validation**: Popping from an empty stack indicates missing operands; ending with `size > 1` indicates missing operators.",
          "**Multi-Digit Tokenization**: Real expressions split tokens by whitespace (e.g., `\"10 2 +\"`) rather than reading single characters."
        ],
        workedExample: {
          title: "Evaluating Postfix `5 3 2 * + 8 -`",
          scenario:
            "Evaluate the space-delimited RPN expression `5 3 2 * + 8 -` from left to right.",
          expectedOutcome:
            "`3 * 2 = 6`, `5 + 6 = 11`, and `11 - 8 = 3`. The stack ends with `[3]`."
        },
        visual: {
          title: "Operand Stack Trace for `5 3 2 * + 8 -`",
          caption: "Notice on `-` that `8` is popped first (`op2`) and `11` second (`op1`), yielding `11 - 8 = 3`.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Left-to-Right Token Evaluation",
            beforeHeaders: ["Token", "Action", "Stack (Bottom→Top)"],
            beforeRows: [
              ["5", "Push 5", "[5]"],
              ["3", "Push 3", "[5, 3]"],
              ["2", "Push 2", "[5, 3, 2]"],
              ["*", "op2=2, op1=3 → push 3*2=6", "[5, 6]"],
              ["+", "op2=6, op1=5 → push 5+6=11", "[11]"],
              ["8", "Push 8", "[11, 8]"],
              ["-", "op2=8, op1=11 → push 11-8=3", "[3]"]
            ],
            afterTitle: "Final Result",
            afterTables: [
              {
                name: "Stack Top",
                headers: ["Expression", "Remaining Size", "Evaluated Value"],
                rows: [["5 3 2 * + 8 -", "1", "3"]]
              }
            ]
          },
          components: [
            { label: "Operand Stack", desc: "Stores intermediate numeric values only (no operators)." },
            { label: "op2 then op1", desc: "Top of stack is always the right-hand operand (`op2`)." }
          ],
          walkthroughSteps: [
            "Push `5`, `3`, and `2` onto the operand stack.",
            "`*` pops `2` and `3`, pushes `6`; `+` pops `6` and `5`, pushes `11`.",
            "Push `8`; `-` pops `op2 = 8` then `op1 = 11`, computing `11 - 8 = 3`."
          ]
        },
        examples: [
          {
            title: "LeetCode-Style Postfix Evaluator in Java",
            description: "Evaluates space-separated multi-digit and negative RPN tokens cleanly.",
            language: "java",
            code: `import java.util.ArrayDeque;
import java.util.Deque;

public class PostfixEvaluator {
    public static int evalRPN(String[] tokens) {
        Deque<Integer> st = new ArrayDeque<>();
        for (String t : tokens) {
            switch (t) {
                case "+" -> st.push(st.pop() + st.pop());
                case "*" -> st.push(st.pop() * st.pop());
                case "-" -> { int op2 = st.pop(), op1 = st.pop(); st.push(op1 - op2); }
                case "/" -> { int op2 = st.pop(), op1 = st.pop(); st.push(op1 / op2); }
                default  -> st.push(Integer.parseInt(t));
            }
        }
        return st.pop();
    }

    public static void main(String[] args) {
        String[] expr = {"5", "3", "2", "*", "+", "8", "-"};
        System.out.println("Result: " + evalRPN(expr));
    }
}`,
            output: `Result: 3`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(n) operand stack in worst case",
          notes: "Space reaches up to (n+1)/2 when all operands precede all operators."
        },
        prosCons: {
          advantages: [
            "Single-pass O(n) evaluation without precedence or bracket checks",
            "Trivial to implement and verify"
          ],
          disadvantages: [
            "Wrong pop order (`op2 - op1`) breaks non-commutative `-`, `/`, `^`"
          ],
          useCases: [
            "Stack virtual machines, RPN calculators, and LeetCode 150 (`Evaluate Reverse Polish Notation`)"
          ]
        },
        examPoints: [
          "For non-commutative operators (`-`, `/`, `^`), ALWAYS pop `op2` (right) first and `op1` (left) second, then compute `op1 op op2`.",
          "If a postfix expression has $k$ binary operators and is valid, it must have exactly $k + 1$ operands."
        ],
        relatedConceptIds: ["dsa-stack-postfix", "dsa-stack-infix-to-postfix", "dsa-stack-prefix"],
        quickRevision: [
          {
            id: "qr-dsa-stack-peval-1",
            type: "Output-Based",
            question: "Evaluate the postfix expression `12 4 / 2 -`.",
            answer: "`1`.",
            explanation: "`12 / 4 = 3` (since `op2 = 4`, `op1 = 12`), then `3 - 2 = 1`."
          },
          {
            id: "qr-dsa-stack-peval-2",
            type: "Technical",
            question: "Which operand (`left` or `right`) is popped first when evaluating a binary operator in Postfix?",
            answer: "The **right** operand (`op2`) is popped first, and the **left** operand (`op1`) is popped second.",
            explanation: "Because `op1` was pushed earlier than `op2`, LIFO returns `op2` first."
          }
        ]
      },
      {
        id: "dsa-stack-balanced-parens",
        title: "Balanced Parentheses",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Classic Stack Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "The **Balanced Parentheses** problem determines whether a string of delimiters (`()`, `[]`, `{}`) is properly nested—every opening bracket has a matching closing bracket of the same type in strict LIFO nesting order.",
        whyItExists:
          "Simply counting open vs close brackets fails on cross-nested strings like `\"([)]\"`. A stack preserves the exact innermost unclosed opener at every index.",
        howItWorks:
          "- **Scan Left-to-Right**: Inspect each delimiter character `c`.\n\n- **Opening Delimiter (`(`, `[`, `{`)**: Push `c` (or its expected closing mirror `)`, `]`, `}`) onto the stack.\n\n- **Closing Delimiter (`)`, `]`, `}`)**: If `stack.isEmpty()` (underflow) or `stack.top()` does not match `c`, immediately return `false`; otherwise `pop()`.\n\n- **End Check**: Return `stack.isEmpty()` (`false` catches unclosed openers like `\"((\"`).",
        keyDetails: [
          "**Why Counters Fail**: `\"([)]\"` has balanced counts (`1 '('`, `1 ')'`, `1 '['`, `1 ']'`) yet violates nesting; the stack catches `')'` expecting `']'`.",
          "**Expected-Closer Trick**: Pushing `')'` when seeing `'('` simplifies matching to a direct `st.pop() == c` check.",
          "**Three Failure Modes**: (1) Empty stack on closer, (2) Type mismatch on closer, (3) Non-empty stack after loop."
        ],
        workedExample: {
          title: "Accepting `\"{[()]}\"` vs Rejecting `\"([)]\"`",
          scenario:
            "Run the stack validator on `\"([)]\"` to observe how cross-nesting is caught.",
          expectedOutcome:
            "Push `'('`, push `'['`. On `')'`, stack top is `'['` (mismatch with `')'`), immediately returning `false`."
        },
        visual: {
          title: "Detecting Cross-Nesting Mismatch in `\"([)]\"`",
          caption: "Stack top tracks the innermost open scope, catching `\"([)]\"` at index 2.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Index 0: '(' -> push '('",
                statusNote: "Stack: ['(']",
                cells: [{ label: "'(' (TOP)", highlight: "accent" }]
              },
              {
                stepTitle: "Index 1: '[' -> push '['",
                statusNote: "Stack: ['(', '[']",
                cells: [
                  { label: "'('" },
                  { label: "'[' (TOP)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Index 2: ')' -> check top",
                statusNote: "Expected ']' to close '[', got ')' -> FALSE!",
                cells: [
                  { label: "'('" },
                  { label: "'[' != ')'", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Innermost Opener", desc: "`'['` sits on top and must close before `'('`." },
            { label: "Mismatch Trap", desc: "Seeing `')'` while `'['` is on top proves invalid nesting." }
          ],
          walkthroughSteps: [
            "Read `'('` at index 0 and push it onto the stack.",
            "Read `'['` at index 1 and push it above `'('`.",
            "Read `')'` at index 2: `top()` is `'['` instead of `'('`, so return `false` immediately."
          ]
        },
        examples: [
          {
            title: "Balanced Brackets Validator in C++",
            description: "Pushes the expected closing bracket to simplify matching.",
            language: "cpp",
            code: `#include <iostream>
#include <stack>
#include <string>

bool isValid(const std::string& s) {
    std::stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(')');
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else {
            if (st.empty() || st.top() != c) return false;
            st.pop();
        }
    }
    return st.empty();
}

int main() {
    std::cout << std::boolalpha
              << "{[()]} -> " << isValid("{[()]}") << "\\n"
              << "([)]   -> " << isValid("([)]") << "\\n";
    return 0;
}`,
            output: `{[()]} -> true
([)]   -> false`
          }
        ],
        complexity: {
          timeBest: "O(1) early mismatch",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(n) worst-case when all characters are opening brackets",
          notes: "For single bracket type `()` only, an integer counter achieves O(1) space."
        },
        prosCons: {
          advantages: [
            "Single O(n) pass catches all nesting, order, and count violations",
            "Minimal memory and branch-predictable logic"
          ],
          disadvantages: [
            "Requires O(n) space when multiple bracket types are mixed"
          ],
          useCases: [
            "Compiler lexers/parsers for C++/Java/JSON/XML tags",
            "IDE syntax highlighting and bracket matching"
          ]
        },
        examPoints: [
          "Single bracket type `((()))`: an $O(1)$-space depth counter (`open++` / `open--`, never `< 0`, final `== 0`) suffices. Multiple types `()[]{}` REQUIRE a stack!",
          "Always check `st.empty()` at the end to reject `\"((()\"`."
        ],
        relatedConceptIds: ["dsa-stack-is-empty", "dsa-stack-underflow", "dsa-stack-lifo"],
        quickRevision: [
          {
            id: "qr-dsa-stack-bp-1",
            type: "Conceptual",
            question: "When can Balanced Parentheses be solved in $O(1)$ space without a stack, and when is a stack strictly required?",
            answer: "A single bracket type (`()`) works with an $O(1)$-space counter; multiple bracket types (`()[]{}`) require an $O(n)$ stack.",
            explanation: "A single counter cannot distinguish `'([)]'` from `'([])'`."
          },
          {
            id: "qr-dsa-stack-bp-2",
            type: "Output-Based",
            question: "What are the two checks needed on a closing bracket `c` in `isValid`?",
            answer: "1) `!st.empty()` (no underflow) and 2) `st.top()` matches `c`.",
            explanation: "Both must hold before calling `st.pop()`, and `st.empty()` must hold after the loop."
          }
        ]
      },
      {
        id: "dsa-stack-monotonic",
        title: "Monotonic Stack",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Monotonic Stack Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **Monotonic Stack** is a stack whose elements are maintained in strictly increasing or strictly decreasing order from bottom to top by popping any top elements that violate the invariant before pushing a new element.",
        whyItExists:
          "Brute-force searches for the nearest larger or smaller neighbor on every array index take $O(n^2)$. Maintaining monotonic order discards dominated candidates permanently, dropping total time to $O(n)$.",
        howItWorks:
          "- **Monotonic Decreasing Stack** (bottom $\\ge \\dots \\ge$ top): Before pushing `x`, pop while `st.top() < x` (or `<=`). Useful for **Next Greater Element**—the incoming `x` is the next greater value for every popped item.\n\n- **Monotonic Increasing Stack** (bottom $\\le \\dots \\le$ top): Before pushing `x`, pop while `st.top() > x` (or `>=`). Useful for **Next/Previous Smaller Element** and **Largest Rectangle in Histogram**.\n\n- **Amortized $O(n)$ Proof**: Even with a `while` loop inside the `for` loop, each of the $n$ elements is pushed once and popped at most once ($\le 2n$ total stack operations).",
        keyDetails: [
          "**Store Indices, Not Just Values**: Storing indices allows computing distances (`i - st.top()` for Daily Temperatures or histogram widths) AND looking up `arr[st.top()]`.",
          "**Popped = Dominated**: Once `a[j] < a[i]` for $j < i$, `a[j]` can NEVER be the next greater element for any index after `i`, so popping it loses zero valid answers.",
          "**Strict vs Non-Strict**: Use `<` vs `<=` carefully depending on whether equal elements count as greater/smaller or terminate spans."
        ],
        workedExample: {
          title: "Maintaining a Monotonic Increasing Stack on `[2, 5, 3, 7, 1]`",
          scenario:
            "Push `[2, 5, 3, 7, 1]` left-to-right while maintaining a strictly increasing stack (`bottom < top`).",
          expectedOutcome:
            "`3` pops `5`; later `1` pops `7`, `3`, and `2`, leaving `[1]` at the end—each element popped at most once."
        },
        visual: {
          title: "Monotonic Increasing Stack Trace on `[2, 5, 3, 7, 1]`",
          caption: "Whenever a smaller element arrives, larger tops are evicted to preserve sorted order.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Push 2, then 5",
                statusNote: "2 < 5 preserves increasing order",
                cells: [
                  { label: "2" },
                  { label: "5 (TOP)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Arrive 3 -> Pop 5, Push 3",
                statusNote: "5 > 3 violates order -> pop 5",
                cells: [
                  { label: "2" },
                  { label: "3 (TOP)", highlight: "success" },
                  { label: "evicted: 5", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Arrive 7 -> Push 7",
                statusNote: "3 < 7 preserves increasing order",
                cells: [
                  { label: "2" },
                  { label: "3" },
                  { label: "7 (TOP)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Arrive 1 -> Pop 7, 3, 2; Push 1",
                statusNote: "1 < all -> evicts 7, 3, 2",
                cells: [
                  { label: "1 (TOP)", highlight: "warn" },
                  { label: "evicted: 7, 3, 2", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Invariant (`bottom < top`)", desc: "Every remaining item is strictly smaller than items above it." },
            { label: "Amortized O(1)/step", desc: "`1` popped 3 items, but none of them can ever be pushed again." }
          ],
          walkthroughSteps: [
            "Push `2` and `5`; since `5 > 2`, the stack `[2, 5]` is strictly increasing.",
            "When `3` arrives, `5 > 3` so `5` is popped and `3` is pushed (`[2, 3]`).",
            "After pushing `7` (`[2, 3, 7]`), `1` pops `7`, `3`, and `2`, leaving `[1]`."
          ]
        },
        examples: [
          {
            title: "Daily Temperatures (Monotonic Decreasing Index Stack) in C++",
            description: "Computes how many days until a warmer temperature using indices in a decreasing stack.",
            language: "cpp",
            code: `#include <iostream>
#include <stack>
#include <vector>

std::vector<int> dailyTemperatures(const std::vector<int>& t) {
    int n = (int)t.size();
    std::vector<int> ans(n, 0);
    std::stack<int> st; // stores indices with decreasing temperatures
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && t[st.top()] < t[i]) {
            int idx = st.top(); st.pop();
            ans[idx] = i - idx;
        }
        st.push(i);
    }
    return ans;
}

int main() {
    auto res = dailyTemperatures({73, 74, 75, 71, 69, 72, 76, 73});
    for (int d : res) std::cout << d << " ";
    std::cout << "\\n";
    return 0;
}`,
            output: `1 1 4 2 1 1 0 0`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n) amortized across all n elements",
          space: "O(n) worst-case when input is already monotonic",
          notes: "Total pushes = n, total pops <= n, so inner while loop executes <= n times overall."
        },
        prosCons: {
          advantages: [
            "Turns naive O(n^2) nearest-neighbor scans into clean O(n)",
            "Stores indices to solve both value and distance/area problems"
          ],
          disadvantages: [
            "Choosing `<` vs `<=` and scan direction (L→R vs R→L) requires careful boundary thought"
          ],
          useCases: [
            "Daily Temperatures, Stock Span, Next Greater Element",
            "Largest Rectangle in Histogram & Trapping Rain Water"
          ]
        },
        examPoints: [
          "Always prove $O(n)$ complexity via the **amortized push/pop bound**: each index enters the stack once and leaves at most once ($\\le 2n$ operations).",
          "Prefer storing **indices** rather than values so you can compute spans (`i - st.top()`) as well as values (`arr[st.top()]`)."
        ],
        relatedConceptIds: ["dsa-stack-next-greater", "dsa-stack-prev-smaller", "dsa-stack-peek"],
        quickRevision: [
          {
            id: "qr-dsa-stack-mono-1",
            type: "Conceptual",
            question: "Why does a monotonic stack run in $O(n)$ time despite having a `while` loop inside a `for` loop?",
            answer: "Because each of the $n$ elements is pushed onto the stack once and popped at most once, bounding total inner-loop iterations to $\\le n$.",
            explanation: "An individual iteration may pop $O(n)$ items, but those items never re-enter the stack."
          },
          {
            id: "qr-dsa-stack-mono-2",
            type: "Technical",
            question: "Why should a monotonic stack usually store array **indices** instead of raw values?",
            answer: "Indices let you look up values (`arr[idx]`) AND compute distances/widths (`i - idx`), handle duplicate values cleanly, and write results directly to `ans[idx]`.",
            explanation: "Raw values discard positional information needed for spans and histogram areas."
          }
        ]
      },
      {
        id: "dsa-stack-next-greater",
        title: "Next Greater Element",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Monotonic Stack Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "For each element `arr[i]`, the **Next Greater Element (NGE)** is the first element to its right (`j > i`) strictly greater than `arr[i]`, or `-1` if none exists.",
        whyItExists:
          "Checking every index to the right takes $O(n^2)$ time. A monotonic decreasing stack finds every element's NGE simultaneously in a single $O(n)$ pass.",
        howItWorks:
          "- **Approach 1 (Left-to-Right Index Stack)**: Maintain a decreasing stack of unresolved indices. When `arr[i] > arr[st.top()]`, `arr[i]` is the NGE for `st.top()`—record `ans[st.top()] = arr[i]` and pop until `st.empty()` or `arr[st.top()] >= arr[i]`; then push `i`.\n\n- **Approach 2 (Right-to-Left Value Stack)**: Scan from `n - 1` down to `0`; pop while `st.top() <= arr[i]`; NGE is `st.empty() ? -1 : st.top()`; then push `arr[i]`.\n\n- **Circular Array Variant (NGE II)**: Iterate `i` from `0` to `2n - 1` using `arr[i % n]` (pushing indices only for `i < n`).",
        keyDetails: [
          "**Decreasing Stack Order**: Elements waiting in the stack satisfy `arr[bottom] >= ... >= arr[top]`.",
          "**Strict Greater (`>`)**: Equal values do NOT resolve NGE (`[2, 2, 3]` -> NGE of both `2`s is `3`).",
          "**Unresolved Tail**: Indices still left in the stack at the end have no greater element to their right (`-1`)."
        ],
        workedExample: {
          title: "Next Greater Element Trace on `[4, 5, 2, 10, 8]`",
          scenario:
            "Compute `NGE` for `arr = [4, 5, 2, 10, 8]` using a left-to-right monotonic decreasing index stack.",
          expectedOutcome:
            "`5` resolves `4`; `10` resolves both `2` and `5`; `10` and `8` remain unresolved, yielding `[5, 10, 10, -1, -1]`."
        },
        visual: {
          title: "NGE Left-to-Right Decreasing Stack Trace on `[4, 5, 2, 10, 8]`",
          caption: "Each incoming value resolves all smaller unresolved elements sitting on top of the stack.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Step-by-Step Resolution Trace",
            beforeHeaders: ["Index / Val", "Popped (Resolved)", "Stack Indices (Vals)", "ans Array"],
            beforeRows: [
              ["i=0 (4)", "None", "[0(4)]", "[-1, -1, -1, -1, -1]"],
              ["i=1 (5)", "0(4) → ans[0]=5", "[1(5)]", "[5, -1, -1, -1, -1]"],
              ["i=2 (2)", "None (2 <= 5)", "[1(5), 2(2)]", "[5, -1, -1, -1, -1]"],
              ["i=3 (10)", "2(2)→10, 1(5)→10", "[3(10)]", "[5, 10, 10, -1, -1]"],
              ["i=4 (8)", "None (8 <= 10)", "[3(10), 4(8)]", "[5, 10, 10, -1, -1]"]
            ],
            afterTitle: "Final Next Greater Element Output",
            afterTables: [
              {
                name: "Input vs NGE",
                headers: ["Element", "4", "5", "2", "10", "8"],
                rows: [["NGE", "5", "10", "10", "-1", "-1"]]
              }
            ]
          },
          components: [
            { label: "Decreasing Stack", desc: "Values at stacked indices always stay descending." },
            { label: "Batch Resolution", desc: "`10` resolves both `2` and `5` before being pushed itself." }
          ],
          walkthroughSteps: [
            "Push index `0` (`4`). At `i = 1` (`5`), `5 > 4`, so `ans[0] = 5` and index `1` replaces `0`.",
            "At `i = 2` (`2`), `2 < 5`, so push index `2` above `1` (`[5, 2]`).",
            "At `i = 3` (`10`), `10` pops `2` (`ans[2]=10`) and `5` (`ans[1]=10`). `8` cannot pop `10`, leaving `ans = [5, 10, 10, -1, -1]`."
          ]
        },
        examples: [
          {
            title: "Next Greater Element in Java",
            description: "O(n) left-to-right index stack returning `-1` for unresolved positions.",
            language: "java",
            code: `import java.util.*;

public class NextGreaterElement {
    public static int[] nextGreater(int[] arr) {
        int n = arr.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        Deque<Integer> st = new ArrayDeque<>();

        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && arr[st.peek()] < arr[i]) {
                ans[st.pop()] = arr[i];
            }
            st.push(i);
        }
        return ans;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(nextGreater(new int[]{4, 5, 2, 10, 8})));
    }
}`,
            output: `[5, 10, 10, -1, -1]`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(n) stack + O(n) output",
          notes: "Circular variant runs 2n iterations and stays O(n)."
        },
        prosCons: {
          advantages: [
            "Reduces brute-force O(n^2) right-scan to strict O(n)",
            "Extends directly to circular arrays via index modulo `i % n`"
          ],
          disadvantages: [
            "Requires O(n) auxiliary stack space when array is sorted descending"
          ],
          useCases: [
            "Stock price next-higher-day queries and warmer-day forecasting",
            "Next Greater Element I & II"
          ]
        },
        examPoints: [
          "For **Next Greater**, maintain a **Monotonic Decreasing** stack; pop when `arr[st.top()] < arr[i]`.",
          "For the circular array version (`NGE II`), simulate doubling the array with `for (int i = 0; i < 2 * n; i++)` and `arr[i % n]`."
        ],
        relatedConceptIds: ["dsa-stack-monotonic", "dsa-stack-prev-smaller", "dsa-stack-push"],
        quickRevision: [
          {
            id: "qr-dsa-stack-nge-1",
            type: "Output-Based",
            question: "What is the Next Greater Element array for `[6, 8, 0, 1, 3]`?",
            answer: "`[8, -1, 1, 3, -1]`.",
            explanation: "First greater to right of `6` is `8`; `8` has none (`-1`); `0 -> 1`; `1 -> 3`; `3 -> -1`."
          },
          {
            id: "qr-dsa-stack-nge-2",
            type: "Technical",
            question: "Which monotonic order (increasing or decreasing from bottom to top) does the stack hold in Next Greater Element?",
            answer: "Monotonic **decreasing** (bottom $\\ge$ top).",
            explanation: "Any element larger than the top immediately pops and resolves the top before being pushed."
          }
        ]
      },
      {
        id: "dsa-stack-prev-smaller",
        title: "Previous Smaller Element",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Monotonic Stack Patterns",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "For each element `arr[i]`, the **Previous Smaller Element (PSE)** is the nearest element to its left (`j < i`) strictly smaller than `arr[i]`, or `-1` if no smaller element precedes it.",
        whyItExists:
          "Finding how far left a bar or price remains the minimum—crucial for **Stock Span** (previous greater) and **Largest Rectangle in Histogram** (both Previous Smaller and Next Smaller bounds)—requires $O(n)$ computation via a monotonic increasing stack.",
        howItWorks:
          "- **Left-to-Right Increasing Stack**: Maintain elements in strictly increasing order (`bottom < top`).\n\n- **Pop Greater-or-Equal Tops**: For `arr[i]`, while `!st.empty() && st.top() >= arr[i]`, pop `st` (those taller/equal elements are blocked by `arr[i]` and can never be the nearest smaller for future elements either!).\n\n- **Read Answer**: After the `while` loop, if `st.empty()`, `PSE[i] = -1`; otherwise `PSE[i] = st.top()`.\n\n- **Push Current**: Push `arr[i]` (or index `i`) onto the stack.",
        keyDetails: [
          "**Monotonic Increasing Stack**: Unlike Next Greater (decreasing stack), Previous Smaller uses an **increasing** stack.",
          "**Equal Elements Pop (`>=`)**: For *strictly* smaller (`< arr[i]`), equal elements on top (`st.top() == arr[i]`) MUST be popped.",
          "**Histogram Width Formula**: Combining Previous Smaller index `pse[i]` and Next Smaller index `nse[i]` gives max rectangle width `nse[i] - pse[i] - 1` for height `h[i]`."
        ],
        workedExample: {
          title: "Previous Smaller Element Trace on `[4, 5, 2, 10, 8]`",
          scenario:
            "Compute `PSE` for `arr = [4, 5, 2, 10, 8]` left-to-right using a monotonic increasing stack.",
          expectedOutcome:
            "`4 -> -1`, `5 -> 4`, `2 -> -1` (pops `5` and `4`), `10 -> 2`, `8 -> 2` (pops `10`), yielding `[-1, 4, -1, 2, 2]`."
        },
        visual: {
          title: "Previous Smaller Element Trace on `[4, 5, 2, 10, 8]`",
          caption: "Popping `>= arr[i]` exposes the nearest strictly smaller value to the left at `st.top()`.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Increasing Stack Trace (Pop >= arr[i])",
            beforeHeaders: ["Element", "Popped (>= cur)", "PSE (New Top / -1)", "Stack After Push"],
            beforeRows: [
              ["4", "None", "-1", "[4]"],
              ["5", "None (4 < 5)", "4", "[4, 5]"],
              ["2", "Pop 5, Pop 4", "-1", "[2]"],
              ["10", "None (2 < 10)", "2", "[2, 10]"],
              ["8", "Pop 10", "2", "[2, 8]"]
            ],
            afterTitle: "Final Previous Smaller Elements",
            afterTables: [
              {
                name: "Input vs PSE",
                headers: ["arr[i]", "4", "5", "2", "10", "8"],
                rows: [["PSE[i]", "-1", "4", "-1", "2", "2"]]
              }
            ]
          },
          components: [
            { label: "Increasing Invariant", desc: "Stack stays strictly ascending from bottom to top." },
            { label: "Immediate Answer", desc: "Top of stack right after the `while` loop is the nearest smaller item on the left." }
          ],
          walkthroughSteps: [
            "`4` sees empty stack -> `PSE = -1`, stack `[4]`. `5` sees `4 < 5` -> `PSE = 4`, stack `[4, 5]`.",
            "`2` pops both `5` and `4` -> `PSE = -1`, stack `[2]`.",
            "`10` sees `2` (`PSE = 2`, stack `[2, 10]`); `8` pops `10` and also sees `2` (`PSE = 2`, stack `[2, 8]`)."
          ]
        },
        examples: [
          {
            title: "Previous Smaller Element (Values & Indices) in C++",
            description: "O(n) monotonic increasing stack computing strictly smaller predecessor.",
            language: "cpp",
            code: `#include <iostream>
#include <stack>
#include <vector>

std::vector<int> prevSmaller(const std::vector<int>& arr) {
    int n = (int)arr.size();
    std::vector<int> pse(n, -1);
    std::stack<int> st; // monotonic increasing values
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && st.top() >= arr[i]) {
            st.pop();
        }
        pse[i] = st.empty() ? -1 : st.top();
        st.push(arr[i]);
    }
    return pse;
}

int main() {
    auto res = prevSmaller({4, 5, 2, 10, 8});
    for (int x : res) std::cout << x << " ";
    std::cout << "\\n";
    return 0;
}`,
            output: `-1 4 -1 2 2`
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(n)",
          notes: "Each element is pushed once and popped at most once."
        },
        prosCons: {
          advantages: [
            "Computes all left-smaller boundaries in a single O(n) pass",
            "Building block for Largest Rectangle in Histogram and Sum of Subarray Minimums"
          ],
          disadvantages: [
            "Requires strict `>=` vs `>` care when duplicates exist in subarray-sum problems (use `>=` on one side and `>` on the other to avoid double-counting)"
          ],
          useCases: [
            "Largest Rectangle in Histogram (width = nse[i] - pse[i] - 1)",
            "Sum of Subarray Minimums and Stock Span variations"
          ]
        },
        comparisonTable: {
          title: "Next Greater vs Previous Smaller Monotonic Stack Cheat Sheet",
          headers: ["Problem", "Stack Order", "Pop Condition", "Answer Recorded"],
          rows: [
            ["Next Greater Element", "Decreasing (bottom >= top)", "arr[top] < arr[i]", "ans[popped] = arr[i] (on pop)"],
            ["Previous Smaller Element", "Increasing (bottom < top)", "st.top() >= arr[i]", "pse[i] = st.top() (after pops)"]
          ]
        },
        examPoints: [
          "For **Previous Smaller**, maintain an **Increasing** stack and pop `st.top() >= arr[i]`; answer is `st.top()` right after the while loop.",
          "In Sum of Subarray Minimums with duplicates, make one boundary strict (`<`) and the other non-strict (`<=`) so identical subarrays are not double-counted."
        ],
        relatedConceptIds: ["dsa-stack-monotonic", "dsa-stack-next-greater", "dsa-stack-peek"],
        quickRevision: [
          {
            id: "qr-dsa-stack-pse-1",
            type: "Output-Based",
            question: "What is the Previous Smaller Element array for `[1, 6, 4, 10, 2, 5]`?",
            answer: "`[-1, 1, 1, 4, 1, 2]`.",
            explanation: "`1->-1`, `6->1`, `4` pops `6` so `4->1`, `10->4`, `2` pops `10,4` so `2->1`, `5->2`."
          },
          {
            id: "qr-dsa-stack-pse-2",
            type: "Technical",
            question: "Why must the while-loop condition use `>=` rather than `>` when finding the *strictly* Previous Smaller Element?",
            answer: "Because an equal element on top (`st.top() == arr[i]`) is NOT strictly smaller than `arr[i]` and must be popped to expose an earlier strictly smaller value.",
            explanation: "Using `>` would wrongly report `arr[i]` itself as its previous smaller element."
          }
        ]
      }
    ]
  }
];
