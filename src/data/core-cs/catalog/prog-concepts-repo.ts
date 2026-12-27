import { CoreCSTopic } from "@/types/core-cs";

export const PROG_CONCEPTS_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // MODULE 1: Execution, Functions & Scope (5 concepts)
  // ============================================================================
  {
    id: "prog-t-exec",
    title: "1. Execution, Functions & Scope",
    moduleId: "prog-mod-exec",
    moduleTitle: "Module 1 · Execution, Functions & Scope",
    summary:
      "How programs execute at runtime: iteration vs recursion on the call stack, activation records, overloading and inlining, lexical vs dynamic scope, binding times and dynamic dispatch, and parameter-passing semantics.",
    concepts: [
      // ----------------------------------------------------------------------
      // 1. Iteration and Recursion
      // ----------------------------------------------------------------------
      {
        id: "prog-c-iter-rec",
        title: "Iteration and Recursion",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "Execution Control",
        phaseAlignment: "Both",
        syllabusTags: ["Programming Concepts", "Iteration", "Recursion", "Call Stack"],
        definition:
          "**Iteration** repeats a block of statements using explicit loop constructs (`for`, `while`, `do-while`) while updating state in place. **Recursion** solves a problem by having a function call itself (directly or indirectly) on strictly smaller subproblems until it hits a terminating **base case**, relying on the runtime **call stack** to remember pending work.",
        whyItExists:
          "Loops minimize memory overhead for linear scans and numeric accumulation. Recursion mirrors inductive math definitions (factorial, Fibonacci, recurrences) and naturally traverses hierarchical or branching structures (trees, graphs, backtracking, divide-and-conquer) without forcing programmers to maintain a manual stack.",
        howItWorks:
          "1. **Anatomy of a Recursive Function**: Every terminating recursive function needs (a) a **base case** that returns without recursing, and (b) a **recursive step** that strictly reduces the problem size toward that base case.\n\n2. **Call Stack & Activation Records**: Each recursive invocation pushes a new **stack frame** (parameters, local variables, return address, saved frame pointer) onto the thread's call stack during the **winding phase**. When the base case returns, frames pop in LIFO order during the **unwinding phase**, completing any deferred work (like multiplying `n * subResult`).\n\n3. **Forms of Recursion**:\n   - **Direct recursion**: `f()` calls `f()`.\n   - **Indirect (mutual) recursion**: `f()` calls `g()` and `g()` calls `f()`.\n   - **Tail recursion**: the recursive call is the very last operation in the function — no computation waits after it returns (`return f(n - 1, acc * n)`).\n   - **Non-tail / head recursion**: work executes *after* the recursive call returns (e.g., `return n * fact(n - 1)`).\n   - **Linear vs tree recursion**: one self-call per frame (linear, e.g., `fact`) vs two or more self-calls per frame (tree, e.g., naive `fib(n)`).\n   - **Nested recursion**: the recursive call's argument is itself a recursive call (e.g., Ackermann function `A(m - 1, A(m, n - 1))` or McCarthy 91).\n\n4. **Tail Call Optimization (TCO)**: Compilers such as GCC/Clang (at `-O2`) can overwrite the current stack frame and jump (`jmp`) instead of pushing a new frame for tail calls, dropping space from `O(n)` to `O(1)`. **Important exam trap**: standard OpenJDK/HotSpot JVM does **not** guarantee TCO for Java methods, so deep tail recursion still throws `StackOverflowError` in Java.\n\n5. **Converting Recursion ↔ Iteration**: Tail recursion converts directly into a `while` loop by reassigning parameters. General (non-tail or tree) recursion converts into iteration using an **explicit heap-allocated stack** (e.g., `Deque` / `std::stack`) storing `(state, returnPoint)` tuples.\n\n6. **Time & Space Recurrences**:\n   - Linear (`fact(n)`): `T(n) = T(n-1) + O(1) ⇒ O(n)` time, `O(n)` stack space.\n   - Binary branching (`fib(n)`): `T(n) = T(n-1) + T(n-2) + O(1) ⇒ O(2^n)` (tight `Θ(φ^n)` where `φ ≈ 1.618`), max stack depth `O(n)`! Exact calls for `fib(n)` (base `n <= 1`): `2 * fib(n + 1) - 1`.\n   - Divide-and-conquer (merge sort): `T(n) = 2T(n/2) + O(n) ⇒ O(n log n)` time, `O(log n)` call-stack space (plus `O(n)` aux array).",
        keyDetails: [
          "**Space trap on tree recursion**: Naive `fib(n)` makes `Θ(φ^n)` calls, yet its **auxiliary call-stack space is only `O(n)`** because only one root-to-leaf path lives on the stack at a time.",
          "**Missing or unreachable base case**: Forgetting a base case — or stepping past it (e.g., `sumDown(5)` calling `sumDown(n - 2)` checking `n == 0`) — triggers infinite recursion and `StackOverflowError` (Java) or segmentation fault (C++).",
          "**Exact Fibonacci call formula**: With base `if (n <= 1) return n;`, total invocations of `fib(n)` equal `2 · fib(n + 1) - 1` (e.g., `fib(4) = 3` takes `2·5 - 1 = 9` calls; `fib(5) = 5` takes `2·8 - 1 = 15` calls).",
          "**Pre-order vs post-order work**: Printing *before* the recursive call outputs values while winding down (`3 2 1`); printing *after* outputs them while unwinding (`1 2 3`); doing both produces a palindrome (`3 2 1 1 2 3`).",
          "**JVM has no guaranteed TCO**: Unlike Scheme/Scala (`@tailrec`) or GCC/Clang `-O2`, Java HotSpot keeps a stack frame per tail-recursive call (needed for stack traces and security/runtime semantics).",
          "**Stack size limits**: Default JVM thread stack is ~1 MB (platform-dependent); a simple loop uses `O(1)` stack memory regardless of `n`.",
          "**Mutual recursion requirement**: In C++, indirect recursion requires a **forward declaration** (`bool isOdd(int n);`) before `isEven()` calls it; Java allows calling methods declared later in the same class."
        ],
        workedExample: {
          title: "Tracing Naive fib(5) Calls & Peak Stack Depth",
          scenario:
            "Given `int fib(int n) { if (n <= 1) return n; return fib(n - 1) + fib(n - 2); }`, compute (a) the return value of `fib(5)`, (b) the total number of `fib` invocations, and (c) the peak number of simultaneous stack frames.",
          expectedOutcome:
            "(a) `fib(5) = fib(4) + fib(3) = 3 + 2 = 5`. (b) Call counts: `C(0)=1, C(1)=1, C(2)=3, C(3)=5, C(4)=9, C(5)=1+9+5 = 15` (matches `2·fib(6)-1 = 2·8-1 = 15`). (c) Deepest chain is `fib(5) → fib(4) → fib(3) → fib(2) → fib(1)`, so peak stack depth is **5 frames** (`O(n)`)."
        },
        visual: {
          title: "Call Stack Winding & Unwinding for fact(4)",
          caption: "Each recursive call pushes a frame; the base case pops frames in LIFO order to multiply pending results.",
          spec: {
            kind: "stack-queue",
            mode: "stack",
            capacity: 5,
            items: [
              { label: "fact(4) · waits: 4 * ?" },
              { label: "fact(3) · waits: 3 * ?" },
              { label: "fact(2) · waits: 2 * ?" },
              { label: "fact(1) · base → returns 1", highlight: true }
            ]
          },
          components: [
            { label: "Bottom Frame: fact(4)", desc: "Pushed first; waits for fact(3) to return 6, then returns 4 × 6 = 24." },
            { label: "Middle Frames: fact(3), fact(2)", desc: "Hold local n and return address inside the caller's instruction stream." },
            { label: "Top Frame: fact(1)", desc: "Base case terminates recursion, returning 1 and starting stack unwinding." }
          ],
          walkthroughSteps: [
            "main() invokes fact(4), pushing frame 1 with n = 4.",
            "fact(4) suspends before multiplying and calls fact(3), pushing frame 2.",
            "fact(3) calls fact(2), which calls fact(1), reaching peak depth = 4 frames.",
            "fact(1) hits base case n <= 1 and returns 1, popping frame 4.",
            "Frames unwind in LIFO order: 2×1=2 → 3×2=6 → 4×6=24."
          ]
        },
        extraVisuals: [
          {
            title: "Tree Recursion for fib(4) — Overlapping Subproblems",
            caption: "Total calls = 9 (fib(2) is recomputed twice, fib(1) three times), yet peak stack depth is only 4.",
            spec: {
              kind: "tree",
              viewBoxWidth: 640,
              viewBoxHeight: 270,
              nodes: [
                { id: "n4", x: 320, y: 36, label: "fib(4)=3", highlight: "accent" },
                { id: "n3", x: 185, y: 106, label: "fib(3)=2" },
                { id: "n2r", x: 455, y: 106, label: "fib(2)=1", highlight: "warn" },
                { id: "n2l", x: 110, y: 176, label: "fib(2)=1", highlight: "warn" },
                { id: "n1a", x: 255, y: 176, label: "fib(1)=1", highlight: "success" },
                { id: "n1b", x: 395, y: 176, label: "fib(1)=1", highlight: "success" },
                { id: "n0b", x: 515, y: 176, label: "fib(0)=0", highlight: "success" },
                { id: "n1c", x: 60, y: 242, label: "fib(1)=1", highlight: "success" },
                { id: "n0c", x: 160, y: 242, label: "fib(0)=0", highlight: "success" }
              ],
              edges: [
                { from: "n4", to: "n3", label: "n-1", highlight: true },
                { from: "n4", to: "n2r", label: "n-2" },
                { from: "n3", to: "n2l", label: "n-1", highlight: true },
                { from: "n3", to: "n1a", label: "n-2" },
                { from: "n2r", to: "n1b" },
                { from: "n2r", to: "n0b" },
                { from: "n2l", to: "n1c", highlight: true },
                { from: "n2l", to: "n0c" }
              ]
            },
            components: [
              { label: "Amber Nodes: fib(2)", desc: "Identical subproblem solved twice — motivating memoization / dynamic programming." },
              { label: "Highlighted Path", desc: "Longest active call chain on the stack: fib(4) → fib(3) → fib(2) → fib(1) (depth 4)." },
              { label: "Green Leaves", desc: "Base cases fib(1) and fib(0) return immediately without spawning frames." }
            ],
            walkthroughSteps: [
              "Calls execute depth-first left-to-right: fib(4)→fib(3)→fib(2)→fib(1).",
              "fib(1) pops before fib(0) runs, so siblings never coexist on the stack.",
              "Once fib(3) finishes and pops, fib(4) calls fib(2) from scratch (duplicate work).",
              "Count all nodes: 9 total invocations for n = 4."
            ]
          }
        ],
        complexity: {
          timeBest: "O(1) base case",
          timeAverage: "O(n) linear · O(φ^n) naive fib",
          timeWorst: "O(n) linear · O(2^n) naive tree",
          space: "O(1) iterative · O(n) call stack",
          notes: "Tail recursion can achieve O(1) space only when the compiler/runtime performs TCO (GCC/Clang -O2 yes; standard JVM no)."
        },
        comparisonTable: {
          title: "Iteration vs Recursion Variants",
          headers: ["Dimension", "Iteration", "Non-Tail Recursion", "Tail Recursion", "Tree Recursion"],
          rows: [
            ["Stack Space", "O(1)", "O(n)", "O(1) w/ TCO, else O(n)", "O(depth), e.g., O(n)"],
            ["Per-Step Overhead", "Branch + increment (fast)", "Push/pop stack frame", "Jump w/ TCO, else frame", "Many frame push/pops"],
            ["Overflow Risk", "None", "High for large n", "Low w/ TCO; high on JVM", "Depends on tree depth"],
            ["Failure Mode", "Infinite loop (hang)", "StackOverflowError", "StackOverflow (no TCO)", "Exponential timeout"],
            ["Natural Fit", "Arrays, sums, sliding window", "DFS, reversal, unwinding", "Accumulators, FP loops", "Divide & conquer, backtrack"]
          ]
        },
        examples: [
          {
            title: "Java: Iterative vs Non-Tail vs Tail-Style & Winding/Unwinding Trace",
            description: "Compares factorial strategies and demonstrates pre- vs post-recursive printing order.",
            language: "java",
            code: "public class IterRecDemo {\n    static long factIter(int n) {\n        long res = 1;\n        for (int i = 2; i <= n; i++) res *= i;\n        return res;\n    }\n    static long factRec(int n) {\n        if (n <= 1) return 1;\n        return n * factRec(n - 1);\n    }\n    // Note: HotSpot JVM does NOT apply guaranteed TCO here.\n    static long factTail(int n, long acc) {\n        if (n <= 1) return acc;\n        return factTail(n - 1, acc * n);\n    }\n    static void mirror(int n) {\n        if (n == 0) return;\n        System.out.print(n + \" \");\n        mirror(n - 1);\n        System.out.print(n + \" \");\n    }\n    public static void main(String[] args) {\n        System.out.println(\"iter=\" + factIter(5) + \" rec=\" + factRec(5) + \" tail=\" + factTail(5, 1));\n        mirror(3);\n        System.out.println();\n    }\n}",
            output: "iter=120 rec=120 tail=120\n3 2 1 1 2 3"
          },
          {
            title: "C++: Indirect Recursion, Fibonacci Call Count & Explicit-Stack Iteration",
            description: "Shows forward declaration for mutual recursion, exact fib(6) invocation count, and converting recursion to a loop with std::stack.",
            language: "cpp",
            code: "#include <iostream>\n#include <stack>\nusing namespace std;\n\nbool isOdd(int n); // forward declaration required in C++\nbool isEven(int n) { return n == 0 ? true : isOdd(n - 1); }\nbool isOdd(int n)  { return n == 0 ? false : isEven(n - 1); }\n\nint calls = 0;\nint fib(int n) {\n    calls++;\n    if (n <= 1) return n;\n    return fib(n - 1) + fib(n - 2);\n}\n\nint main() {\n    cout << boolalpha << \"isEven(4)=\" << isEven(4) << \"\\n\";\n    int v = fib(6);\n    cout << \"fib(6)=\" << v << \" calls=\" << calls << \"\\n\";\n    stack<int> st;\n    for (int i = 1; i <= 3; ++i) st.push(i);\n    cout << \"stack-pop: \";\n    while (!st.empty()) { cout << st.top() << \" \"; st.pop(); }\n    cout << \"\\n\";\n}",
            output: "isEven(4)=true\nfib(6)=8 calls=25\nstack-pop: 3 2 1"
          }
        ],
        prosCons: {
          advantages: [
            "Recursion directly expresses inductive definitions, tree/graph DFS, and backtracking cleanly.",
            "Iteration executes with zero call-frame push/pop cost and constant O(1) stack space.",
            "Tail-recursive accumulators make functional code easy for TCO-capable compilers to turn into tight loops."
          ],
          disadvantages: [
            "Naive recursion risks StackOverflowError when depth exceeds thread stack limits.",
            "Tree recursion without memoization recomputes overlapping subproblems exponentially.",
            "Manually simulating complex multi-point recursion iteratively with an explicit stack hurts readability."
          ],
          useCases: [
            "Use recursion for trees, ASTs, JSON/XML parsing, merge/quick sort, and DFS/backtracking.",
            "Use iteration for large linear traversals, embedded/kernel code with tiny stacks, and DP tabulation.",
            "Use memoization or bottom-up DP whenever recursive subproblems overlap (e.g., Fibonacci, knapsack)."
          ]
        },
        examPoints: [
          "Formula to memorize: Naive `fib(n)` (base `n <= 1`) makes `2 · fib(n + 1) - 1` calls; peak stack depth is `n` (for `n >= 1`).",
          "Space complexity of naive `fib(n)` is `O(n)`, NOT `O(2^n)` — stack frames are freed before sibling calls start.",
          "Standard Java (HotSpot JVM) does NOT guarantee Tail Call Optimization; GCC/Clang with `-O2` typically optimizes tail calls.",
          "Every recursive algorithm can be converted to an iterative one using an explicit stack (Church–Turing / stack-machine equivalence).",
          "In C++, mutual recursion needs a forward declaration; Java resolves forward method references inside a class automatically."
        ],
        quickRevision: [
          {
            id: "prog-q-iter-rec-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `fun(3)` print to standard output?",
            codeSnippet: {
              language: "java",
              code: "static void fun(int n) {\n    if (n <= 0) return;\n    fun(n - 1);\n    System.out.print(n + \" \");\n    fun(n - 2);\n}"
            },
            options: ["1 2 3 1", "3 2 1 1", "1 2 1 3", "1 3 2 1"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: fun(1) prints 1; fun(2) runs fun(1)→prints 2→fun(0) giving '1 2'; fun(3) runs fun(2)→prints 3→fun(1) giving '1 2 3 1'.",
              "Wrong: printing occurs after fun(n-1), not before it, so 3 cannot appear first.",
              "Wrong: the second recursive call in fun(3) is fun(1), which runs after printing 3, not before 3.",
              "Wrong: fun(2) fully completes (printing 1 2) before fun(3) prints 3."
            ],
            answer: "1 2 3 1",
            explanation: "Expand bottom-up: `fun(0)` and `fun(-1)` print nothing. `fun(1)` prints `1`. `fun(2)` runs `fun(1)`, prints `2`, runs `fun(0)` → `1 2`. `fun(3)` runs `fun(2)`, prints `3`, runs `fun(1)` → `1 2 3 1`."
          },
          {
            id: "prog-q-iter-rec-2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "For `int fib(int n) { if (n <= 1) return n; return fib(n - 1) + fib(n - 2); }`, what are the total number of calls to `fib` and the peak call-stack depth when calling `fib(5)`?",
            options: [
              "9 calls, 5 frames",
              "15 calls, 5 frames",
              "15 calls, 15 frames",
              "13 calls, 4 frames"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: 9 calls is for fib(4), not fib(5).",
              "Correct: C(5) = 2·fib(6) - 1 = 2·8 - 1 = 15 calls, and the deepest active chain is fib(5)→fib(4)→fib(3)→fib(2)→fib(1) = 5 frames.",
              "Wrong: sibling subtrees do not remain on the stack simultaneously, so depth is O(n), not equal to total calls.",
              "Wrong: C(n) = 1 + C(n-1) + C(n-2) yields C(2)=3, C(3)=5, C(4)=9, C(5)=15; deepest path has 5 frames."
            ],
            answer: "15 calls, 5 frames",
            explanation: "Compute recursively: `C(0)=1, C(1)=1, C(2)=3, C(3)=5, C(4)=9, C(5)=15`. Maximum simultaneous frames equal the longest path to a base case: `5 → 4 → 3 → 2 → 1` (5 frames)."
          },
          {
            id: "prog-q-iter-rec-3",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What value is returned by `a(5)` in this mutually recursive C++ snippet?",
            codeSnippet: {
              language: "cpp",
              code: "int b(int n);\nint a(int n) {\n    if (n <= 1) return n;\n    return n + b(n - 1);\n}\nint b(int n) {\n    if (n <= 1) return 1;\n    return n * a(n - 2);\n}"
            },
            options: ["12", "15", "17", "21"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: 12 is the value returned by b(4), forgetting to add 5 inside a(5).",
              "Wrong: miscomputing a(2) as 2 instead of 2 + b(1) = 3 yields 5 + 4·2 = 13, not 15; 15 is also wrong.",
              "Correct: a(5) = 5 + b(4) = 5 + 4·a(2) = 5 + 4·(2 + b(1)) = 5 + 4·(2 + 1) = 5 + 12 = 17.",
              "Wrong: overestimates b(1) or evaluates b(4) with an extra multiplier."
            ],
            answer: "17",
            explanation: "Trace winding: `a(5) → 5 + b(4) → 4 * a(2) → 2 + b(1) → 1`. Unwind: `a(2) = 2 + 1 = 3`, `b(4) = 4 * 3 = 12`, `a(5) = 5 + 12 = 17`."
          },
          {
            id: "prog-q-iter-rec-4",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens when `sumDown(5)` is executed in Java?",
            codeSnippet: {
              language: "java",
              code: "static int sumDown(int n) {\n    if (n == 0) return 0;\n    return n + sumDown(n - 2);\n}"
            },
            options: [
              "Returns 9 (5 + 3 + 1)",
              "Returns 6 (5 + 3 + 1 - 3)",
              "Fails to compile due to missing base case",
              "Throws StackOverflowError at runtime"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: n never equals 0 for odd input 5 because stepping by -2 skips 0 completely.",
              "Wrong: nothing stops recursion at -3; it keeps decrementing indefinitely.",
              "Wrong: the code is syntactically valid and compiles cleanly.",
              "Correct: the sequence 5 → 3 → 1 → -1 → -3 → ... bypasses the exact equality check n == 0, exhausting stack memory."
            ],
            answer: "Throws StackOverflowError at runtime",
            explanation: "Always guard numeric recursion with an inequality (`if (n <= 0) return 0;`) rather than exact equality (`n == 0`) when the step size exceeds 1."
          },
          {
            id: "prog-q-iter-rec-5",
            type: "Assertion-Reasoning",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Standard OpenJDK/HotSpot JVM guarantees Tail Call Optimization (TCO), so tail-recursive Java methods never throw `StackOverflowError` for huge inputs.\nReason (R): In a tail-recursive function, no pending computation remains after the recursive call returns, so its stack frame can theoretically be reused.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is not the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: HotSpot JVM does not guarantee TCO for Java bytecode.",
              "Wrong: A is factually false.",
              "Wrong: A is false and R accurately states the theoretical basis of TCO.",
              "Correct: R is true (frame reuse is the exact mechanism of TCO), but A is false because HotSpot JVM intentionally does not guarantee TCO for Java methods."
            ],
            answer: "A is false, but R is true",
            explanation: "Tail recursion enables TCO theoretically (R is true), and languages like Scheme/Scala or C++ compilers with `-O2` leverage it. However, standard Java/JVM does not perform general TCO, so deep recursion should be rewritten iteratively."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 2. Functions
      // ----------------------------------------------------------------------
      {
        id: "prog-c-functions",
        title: "Functions",
        difficulty: "Beginner",
        estimatedReadMins: 10,
        subtopic: "Activation Records & Calls",
        phaseAlignment: "Both",
        syllabusTags: ["Programming Concepts", "Functions", "Overloading", "Inline"],
        definition:
          "A **function** (or method/subroutine) is a named, reusable unit of computation with a **signature** (name and parameter type list), optional return type, and body. At runtime, every invocation executes inside its own **activation record (stack frame)** allocated on the call stack.",
        whyItExists:
          "Functions decompose monolithic code into testable abstractions, eliminate duplication via parameterization, isolate local state inside independent stack frames (enabling recursion and reentrancy), and give compilers a crisp boundary for type checking, optimization, and API contracts.",
        howItWorks:
          "1. **Function Signature vs Declaration**: A **prototype/declaration** informs the compiler of parameter and return types before use; the **definition** supplies the body. In C++ and Java, the **signature** excludes the return type — two functions differing *only* in return type cannot be overloaded because a call like `compute(5);` (ignoring the result) is ambiguous.\n\n2. **Activation Record (Stack Frame) Layout**: When caller `A` invokes callee `B`, the calling convention pushes/allocates:\n   - **Actual parameters** (or passes the first few in registers like `rdi/rsi` on System V x86-64).\n   - **Return address**: the caller instruction (`IP/RIP`) to resume after `ret`.\n   - **Control link (dynamic link / saved frame pointer `RBP`)**: points to the caller's stack frame so `B` can restore it on return.\n   - **Access link (static link)**: used in languages with nested functions (Pascal, Ada) to reach the lexically enclosing frame.\n   - **Local variables & compiler temporaries** (plus saved callee-saved registers).\n   - **Return value slot** (typically register `rax`/`eax` or hidden pointer for large structs).\n\n3. **Pure vs Impure Functions**: A **pure** function returns the exact same output for identical inputs and causes zero observable side effects (no global mutation, no I/O, no randomness). **Impure** functions read or mutate external state.\n\n4. **Function Overloading & Name Mangling**: C++ encodes parameter types into linker symbol names (**name mangling**, e.g., `add(int,int)` → `_Z3addii`), which `extern \"C\"` disables. Java resolves overloaded methods at **compile time** using a strict priority ladder: **exact match → primitive widening (`int → long`) → autoboxing (`int → Integer`) → varargs (`int...`)** (note: widening + boxing in one hop like `int → Long` is illegal!).\n\n5. **Default Arguments & Higher-Order Functions**: C++ allows default parameter values strictly from **right to left** (trailing positions). Java omits default arguments, replacing them with overloaded methods or builders. **Higher-order functions** accept functions as arguments or return functions (e.g., C++ `std::function`/lambdas, Java functional interfaces).\n\n6. **Inlining — C++ `inline` vs Macro vs JVM JIT**:\n   - **Preprocessor macro (`#define`)**: blind text substitution before compilation — zero type safety and infamous precedence/side-effect bugs (`BAD_SQ(2 + 3) → 2 + 3 * 2 + 3 = 11`).\n   - **C++ `inline`**: only a **hint** to substitute the body at call sites (and primarily permits identical definitions across translation units under the One Definition Rule — ODR). Excessive inlining causes instruction-cache **code bloat**.\n   - **JVM JIT inlining**: HotSpot dynamically profiles hot methods at *runtime* and inlines even virtual methods using speculative guards with **deoptimization** fallback if a new subclass loads.",
        keyDetails: [
          "**Return type is NOT part of overload resolution** in C++ or Java: `int f()` and `double f()` in the same scope fail to compile.",
          "**Java overload priority**: Exact > Primitive Widening > Autoboxing/Unboxing > Varargs. Widening followed by boxing (`int` passed to `Long`) does NOT compile.",
          "**C++ default-argument rules**: Defaults must be trailing (`void f(int a, int b = 2, int c = 3)`). Defaults belong in the declaration, cannot be repeated in the definition, and can create ambiguity with overloads (e.g., `f(int)` vs `f(int, int = 0)`).",
          "**Control link vs Access link**: Control link points to the *runtime caller's* frame; Access link points to the *lexically enclosing* function's frame (for nested scopes).",
          "**Macros bypass type checking and precedence**: Wrap macro parameters and the whole body in parentheses — or better yet, prefer `inline`/`constexpr` functions in C++.",
          "**C++ `inline` ≠ forced inline**: Compilers ignore `inline` for large/recursive functions, and inline expansion eliminates call overhead at the cost of larger binary size (I-cache pressure).",
          "**No-return-value UB in C++**: Flowing off the end of a non-`void` C++ function (except `main`) without returning a value is Undefined Behavior; Java rejects it at compile time."
        ],
        workedExample: {
          title: "Java Overload Resolution Step-by-Step",
          scenario:
            "A class defines three overloads: `void pick(long x)`, `void pick(Integer x)`, and `void pick(int... xs)`. Predict which overload runs for: (1) `pick(5)`, (2) `pick(Integer.valueOf(5))`, (3) `pick(5, 6)`, and (4) `pick()`.",
          expectedOutcome:
            "(1) `pick(5)` invokes `pick(long)` — primitive widening beats autoboxing and varargs. (2) `pick(Integer.valueOf(5))` invokes `pick(Integer)` — exact match. (3) `pick(5, 6)` invokes `pick(int...)` — only arity match. (4) `pick()` invokes `pick(int...)` with an empty array."
        },
        visual: {
          title: "Typical x86-64 Activation Record (Stack Frame) Layout",
          caption: "Stack grows downward (from higher to lower addresses); RBP anchors the frame while RSP tracks the top.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "RBP+16", value: "Stack Arg 7 (if >6)", address: "0x7FF0", highlight: "dim" },
              { index: "RBP+8", value: "Return Addr (RIP)", address: "0x7FE8", highlight: "warn" },
              { index: "RBP+0", value: "Saved RBP (Ctrl Link)", address: "0x7FE0", highlight: "accent" },
              { index: "RBP-8", value: "Local: int sum", address: "0x7FD8", highlight: "success" },
              { index: "RBP-16", value: "Local: int tmp", address: "0x7FD0", highlight: "success" },
              { index: "RBP-24", value: "Callee-Saved Reg", address: "0x7FC8", highlight: "dim" }
            ],
            pointers: [
              { label: "RBP (FP)", cellIndex: 2, color: "accent" },
              { label: "RSP (SP)", cellIndex: 5, color: "success" }
            ],
            bracket: { from: 1, to: 5, label: "Active Frame of callee()" }
          },
          components: [
            { label: "Return Address (RBP+8)", desc: "Pushed by CPU `call` instruction so `ret` jumps back to the caller's next instruction." },
            { label: "Saved RBP / Control Link", desc: "Links to the caller's stack frame, allowing clean restoration upon return and stack unwinding." },
            { label: "Locals & Saved Registers", desc: "Allocated by subtracting from RSP in the function prologue; freed in the epilogue." }
          ],
          walkthroughSteps: [
            "Caller places first 6 integer args in registers (excess on stack) and executes `call callee`, pushing Return Addr.",
            "Callee prologue executes `push rbp; mov rbp, rsp;` establishing the fixed frame anchor.",
            "Callee subtracts frame size from RSP to reserve space for locals and temporaries.",
            "Locals are addressed via negative offsets from RBP; stack args via positive offsets.",
            "On return, callee places the result in RAX, restores RSP/RBP, and executes `ret` to pop Return Addr."
          ]
        },
        comparisonTable: {
          title: "C++ Macro vs C++ inline Function vs Regular Function vs JVM JIT Inlining",
          headers: ["Feature", "Macro (#define)", "C++ inline Function", "Regular Function", "JVM JIT Inlining"],
          rows: [
            ["When Expanded", "Preprocessor (text)", "Compile time (hint)", "Never (call/ret)", "Runtime (hot methods)"],
            ["Type Checking", "None (blind paste)", "Full compile-time", "Full compile-time", "Full bytecode + type checks"],
            ["Side-Effect Safety", "Unsafe (double eval)", "Safe (eval once)", "Safe (eval once)", "Safe (identical semantics)"],
            ["Virtual Calls", "N/A", "Rare (needs devirt)", "Dynamic dispatch", "Yes (speculative + deopt)"],
            ["Code Size Impact", "Bloat if overused", "Bloat if overused", "Smallest binary", "Optimized hot paths only"]
          ]
        },
        examples: [
          {
            title: "Java: Compile-Time Overload Resolution Priority",
            description: "Demonstrates widening > autoboxing > varargs and exact match selection.",
            language: "java",
            code: "public class OverloadDemo {\n    static void show(long x)    { System.out.println(\"long: \" + x); }\n    static void show(Integer x) { System.out.println(\"Integer: \" + x); }\n    static void show(int... xs) { System.out.println(\"varargs len=\" + xs.length); }\n\n    public static void main(String[] args) {\n        show(5);                  // int -> long (widening beats boxing)\n        show((short) 5);          // short -> long (widening)\n        show(Integer.valueOf(5)); // exact Integer\n        show(5, 6);               // varargs\n        show();                   // empty varargs\n    }\n}",
            output: "long: 5\nlong: 5\nInteger: 5\nvarargs len=2\nvarargs len=0"
          },
          {
            title: "C++: Default Arguments & Macro Precedence Trap vs inline Function",
            description: "Contrasts broken unparenthesized macro expansion with type-safe inline evaluation and trailing default arguments.",
            language: "cpp",
            code: "#include <iostream>\n#define BAD_SQ(x) x * x\ninline int safeSq(int x) { return x * x; }\n\nint tax(int income, int pct = 10, int surcharge = 0) {\n    return (income * pct) / 100 + surcharge;\n}\n\nint main() {\n    std::cout << \"BAD_SQ(2+3)=\" << BAD_SQ(2 + 3) << \"\\n\"; // 2 + 3*2 + 3 = 11\n    std::cout << \"safeSq(2+3)=\" << safeSq(2 + 3) << \"\\n\"; // 5*5 = 25\n    std::cout << \"tax(1000)=\" << tax(1000) << \"\\n\";\n    std::cout << \"tax(1000,20,50)=\" << tax(1000, 20, 50) << \"\\n\";\n}",
            output: "BAD_SQ(2+3)=11\nsafeSq(2+3)=25\ntax(1000)=100\ntax(1000,20,50)=250"
          }
        ],
        prosCons: {
          advantages: [
            "Modularity, independent testing, and clear API boundaries via signatures.",
            "Overloading and default arguments let APIs expose ergonomic call patterns under one name.",
            "Inline/JIT inlining eliminates frame overhead for small, frequently executed helpers."
          ],
          disadvantages: [
            "Deep call chains pay prologue/epilogue and register-saving costs.",
            "Over-aggressive overloading or default arguments can introduce subtle compile-time ambiguity.",
            "Excessive `inline` expansion inflates instruction memory and hurts CPU I-cache hit rates."
          ],
          useCases: [
            "Prefer pure functions for calculations, validation, and concurrent data pipelines.",
            "Use `inline`/`constexpr` in C++ headers instead of `#define` function-like macros.",
            "Use overloading in Java (or default args in C++) to keep common call sites concise."
          ]
        },
        examPoints: [
          "Return type alone CANNOT distinguish overloaded functions in C++ or Java.",
          "Java overload resolution order: Exact → Primitive Widening → Autoboxing → Varargs (never widening + boxing together!).",
          "C++ uses **name mangling** to support overloading at link time; `extern \"C\"` disables mangling (disallowing C-linkage overloads).",
          "Control link = caller's frame pointer (runtime); Access link = lexically enclosing frame pointer (nested scopes).",
          "C++ `inline` is a compiler hint plus an ODR linker relaxation — macros are un-typed text replacement prone to precedence and double-evaluation bugs."
        ],
        quickRevision: [
          {
            id: "prog-q-functions-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which line does this Java program print?",
            codeSnippet: {
              language: "java",
              code: "class Test {\n    static void f(long x)    { System.out.print(\"L\"); }\n    static void f(Integer x) { System.out.print(\"I\"); }\n    static void f(int... x)  { System.out.print(\"V\"); }\n    public static void main(String[] a) { f(10); }\n}"
            },
            options: ["L", "I", "V", "Compile-time error (ambiguous)"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: literal 10 has type int; Java prefers primitive widening (int → long) over autoboxing (int → Integer) and varargs.",
              "Wrong: autoboxing is checked only if no widening conversion matches.",
              "Wrong: varargs is the lowest-priority fallback in Java overload resolution.",
              "Wrong: the resolution rules strictly rank widening above boxing and varargs, so there is zero ambiguity."
            ],
            answer: "L",
            explanation: "Java evaluates overload phases in order: Phase 1 (exact & primitive widening), Phase 2 (boxing/unboxing), Phase 3 (varargs). `10` widens to `long` in Phase 1, printing `L`."
          },
          {
            id: "prog-q-functions-2",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why do C++ and Java disallow defining two functions in the same scope that differ ONLY in their return type?",
            options: [
              "Compilers cannot generate two different return instructions",
              "Call sites are allowed to ignore return values, making overload resolution impossible",
              "Linkers forbid symbols with floating-point return types",
              "Stack frames cannot store return values of different byte widths"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: compilers emit distinct return paths trivially based on target type.",
              "Correct: a standalone statement like `calc(5);` provides no target type, so the compiler cannot choose between `int calc(int)` and `double calc(int)`.",
              "Wrong: linkers handle arbitrary mangled names; floating-point returns use standard ABI registers.",
              "Wrong: each frame uses the ABI register or slot for its own return type."
            ],
            answer: "Call sites are allowed to ignore return values, making overload resolution impossible",
            explanation: "Because expressions can discard a function's return value (e.g., `foo(3);`), the return type is excluded from the method signature used for overload resolution."
          },
          {
            id: "prog-q-functions-3",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Identify the error in this C++ function declaration: `int calc(int a, int b = 5, int c);`",
            options: [
              "Default values cannot be positive integers",
              "Only one default argument is allowed per function",
              "All parameters to the right of a parameter with a default argument must also have default arguments",
              "C++ does not support default arguments; only Java does"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: any constant/valid expression of compatible type can be a default value.",
              "Wrong: any number of trailing parameters may carry defaults.",
              "Correct: positional matching requires defaults to be strictly trailing (right-to-left) so calls remain unambiguous.",
              "Wrong: it is the opposite — C++ supports default arguments, whereas Java uses overloading instead."
            ],
            answer: "All parameters to the right of a parameter with a default argument must also have default arguments",
            explanation: "In C++, if parameter `b` has a default, `c` must also have one; otherwise `calc(1, 2)` is ambiguous as to which parameter receives `2`."
          },
          {
            id: "prog-q-functions-4",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `std::cout << MUL(2 + 3, 4 + 1);` print given `#define MUL(a, b) a * b`?",
            options: ["25", "15", "20", "14"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: 25 requires `(a) * (b)` parentheses so addition runs before multiplication.",
              "Correct: text substitution produces `2 + 3 * 4 + 1`, and `*` has higher precedence than `+`, giving `2 + 12 + 1 = 15`.",
              "Wrong: operator precedence evaluates `3 * 4 = 12` first, not `(2+3)*4`.",
              "Wrong: arithmetic check gives `2 + 12 + 1 = 15`, not 14."
            ],
            answer: "15",
            explanation: "Macros perform raw textual substitution before parsing: `MUL(2 + 3, 4 + 1)` expands to `2 + 3 * 4 + 1 = 2 + 12 + 1 = 15`. Replacing the macro with `inline int mul(int a, int b) { return a * b; }` yields `25`."
          },
          {
            id: "prog-q-functions-5",
            type: "Comparison",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Inside a runtime activation record (stack frame), which field points to the frame of the **lexically enclosing** function to resolve non-local variables in languages with nested functions?",
            options: [
              "Return address",
              "Control link (dynamic link)",
              "Access link (static link)",
              "Program counter (PC)"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: the return address stores the caller's next instruction to execute after returning.",
              "Wrong: the control (dynamic) link points to the runtime *caller's* frame, which may not be the lexically enclosing scope.",
              "Correct: the access (static) link chains frames according to lexical nesting so non-local variables in enclosing functions can be located.",
              "Wrong: PC is a CPU register pointing to the currently executing instruction."
            ],
            answer: "Access link (static link)",
            explanation: "Control links form the runtime call chain (caller → callee). Access (static) links form the lexical-parent chain (outer function → inner function) used by static-scoped languages with nested functions such as Pascal or Ada."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 3. Variable Scope
      // ----------------------------------------------------------------------
      {
        id: "prog-c-var-scope",
        title: "Variable Scope",
        difficulty: "Intermediate",
        estimatedReadMins: 10,
        subtopic: "Scoping & Name Resolution",
        phaseAlignment: "Both",
        syllabusTags: ["Programming Concepts", "Scope", "Lexical", "Dynamic Scope"],
        definition:
          "**Scope** is the region of program text (or runtime call chain) where an identifier binding is visible and can be referenced. It is distinct from **lifetime (extent)**, which is the duration during which a variable's memory storage remains allocated.",
        whyItExists:
          "Unrestricted global variables cause accidental name collisions across thousands of lines of code. Scoping isolates identifiers inside tight boundaries (blocks, functions, classes, files/modules), improves readability and security, and lets compilers/runtimes deterministically resolve which variable a name refers to.",
        howItWorks:
          "1. **Static (Lexical) vs Dynamic Scoping**:\n   - **Lexical (Static) scope** (C, C++, Java, Python, Go, Rust, JS): free variables are resolved by walking *outward in the source-code nesting* at **compile time** (independent of who called the function).\n   - **Dynamic scope** (Bash `local`, early Lisp, Perl `local`, Emacs Lisp by default, TeX): free variables are resolved by walking *backward along the runtime call stack* (most recently active caller frame with that variable name).\n\n2. **Scope Levels**:\n   - **Block scope**: inside `{ ... }` (e.g., `for` loop index `i`).\n   - **Function/parameter scope**: parameters and local vars inside a function body.\n   - **Class/instance & static scope**: fields and methods belonging to a class or object.\n   - **File / translation-unit scope**: in C/C++, top-level `static int counter;` limits linkage to the single `.cpp` file (**internal linkage**).\n   - **Package/namespace/global scope**: Java package-private, C++ `namespace` / global `::x`.\n\n3. **Name Resolution Rules**:\n   - **Python LEGB**: Local → Enclosing (nonlocal closures) → Global (module) → Built-in (`len`, `sum`). Assigning to a variable anywhere inside a Python function marks it Local unless declared `global`/`nonlocal` (triggering `UnboundLocalError` if read before assignment).\n   - **C++**: Innermost block → Enclosing block → Class (incl. base) → Enclosing namespace → Global. Unary scope resolution `::x` jumps straight to the global/root namespace.\n   - **Java**: Local variable → Method parameter → Instance/inherited field (via `this`) → Static/enclosing class field.\n\n4. **Variable Shadowing (Hiding)**: Declaring an identifier in an inner scope with the same name as an outer scope **shadows** the outer binding. Critical trap: **C++ permits** an inner `{}` block to shadow an outer local variable; **Java FORBIDS** a local variable from shadowing another local variable in an enclosing block of the same method (compile error), though a local variable *may* shadow an instance/static field (accessed via `this.x` or `ClassName.x`).\n\n5. **Scope vs Lifetime**: A C/C++ `static` local variable inside a function has **function/block scope** (invisible outside the function) yet **program lifetime** (allocated once in the data/BSS segment, retaining its value across calls). Conversely, a heap object outlives the local pointer variable whose scope ends at `}`.",
        keyDetails: [
          "**Golden rule**: Static scope = read the *source code* (nesting); Dynamic scope = read the *call stack* (who called whom).",
          "**Scope ≠ Lifetime**: C/C++ `static` local variables have local scope + static (whole-program) lifetime; `new` heap objects have dynamic lifetime independent of pointer scope.",
          "**Java shadowing trap**: Local variable *can* shadow a class field (`this.x`), but **cannot** shadow another local variable in an outer block of the same method.",
          "**C++ unary `::` operator**: Inside a shadowed block or method, `::x` bypasses local and class scopes to access global `x`.",
          "**C/C++ file-scope `static`**: Top-level `static` restricts visibility to the current translation unit (internal linkage), distinct from block-scope `static` (persistent storage).",
          "**Python `UnboundLocalError`**: Reading `x` before assigning `x = ...` inside the same function fails even when a global `x` exists, because assignment binds `x` as Local at compile time (LEGB).",
          "**Block-scoped `let`/`const` vs `var`**: In JavaScript, `var` is function-scoped (and hoisted), whereas `let`/`const` are block-scoped like C++/Java."
        ],
        workedExample: {
          title: "Static (Lexical) vs Dynamic Scope Lookup Trace",
          scenario:
            "Global `x = 5`. Function `g()` returns `x + 2`. Function `f()` declares local `x = 10` and returns `g() + x`. Program calls `f()`. Compute the result under (a) Static Scoping and (b) Dynamic Scoping.",
          expectedOutcome:
            "(a) **Static Scoping**: `g()` is defined at global level, so `g()` sees global `x = 5` and returns `7`. `f()` adds its local `x = 10`, returning `7 + 10 = 17`.\n(b) **Dynamic Scoping**: `g()` was called by `f()`, so `g()` searches the runtime call stack, finds `f()`'s local `x = 10`, and returns `12`. `f()` adds `10`, returning `12 + 10 = 22`."
        },
        visual: {
          title: "Lexical vs Dynamic Scope Resolution on f() → g()",
          caption: "Same code, same call sequence, two different values of x depending on which link is followed.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Setup & Call",
                statusNote: "Global x=5; f() defines local x=10 and calls g()",
                cells: [
                  { label: "Global: x = 5", highlight: "dim" },
                  { label: "Frame f(): x = 10", highlight: "accent" },
                  { label: "Frame g(): needs x", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. Lexical (Static) Lookup",
                statusNote: "Follows source nesting (g is defined at global level)",
                cells: [
                  { label: "Global: x = 5 ← HIT", highlight: "success" },
                  { label: "Frame f(): skipped", highlight: "dim" },
                  { label: "g() returns 5+2 = 7", highlight: "success" }
                ]
              },
              {
                stepTitle: "3. Dynamic Lookup",
                statusNote: "Follows runtime call stack (f called g)",
                cells: [
                  { label: "Global: x = 5 (unreached)", highlight: "dim" },
                  { label: "Frame f(): x = 10 ← HIT", highlight: "accent" },
                  { label: "g() returns 10+2 = 12", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Global Frame (x = 5)", desc: "Lexical parent of both f() and g() when declared at top level." },
            { label: "Frame f() (x = 10)", desc: "Dynamic caller of g(); invisible to g() under static scoping, visible under dynamic scoping." },
            { label: "Frame g()", desc: "References free variable x, triggering the scope-lookup rule." }
          ],
          walkthroughSteps: [
            "Program starts with global x = 5 and calls f(), pushing local x = 10.",
            "f() invokes g(), which evaluates `x + 2` — x is not declared locally inside g().",
            "Under Static Scoping, g() jumps straight to its lexical parent (Global x = 5) → 7; f() returns 17.",
            "Under Dynamic Scoping, g() checks the top caller frame (f's x = 10) → 12; f() returns 22."
          ]
        },
        comparisonTable: {
          title: "Static (Lexical) Scope vs Dynamic Scope",
          headers: ["Aspect", "Static (Lexical) Scope", "Dynamic Scope"],
          rows: [
            ["Binding Rule", "Source-code textual nesting", "Most recent active caller on stack"],
            ["Resolved At", "Compile time (access link)", "Runtime (call-stack search)"],
            ["Readability & Reasoning", "High (local to source)", "Low (depends on all callers)"],
            ["Speed", "Fast (known frame offset)", "Slower (runtime name lookup)"],
            ["Examples", "C, C++, Java, Python, Rust, JS", "Bash `local`, early Lisp, TeX, Perl `local`"]
          ]
        },
        examples: [
          {
            title: "C++: Nested Block Shadowing, Global ::x & Static Local Lifetime",
            description: "Shows how inner blocks shadow outer locals, how ::x accesses the global variable, and how static local storage persists across calls.",
            language: "cpp",
            code: "#include <iostream>\nint x = 100; // global scope\n\nint nextHit() {\n    static int count = 0; // block scope, program lifetime\n    return ++count;\n}\n\nint main() {\n    int x = 20; // shadows global x\n    {\n        int x = 5; // legal in C++: shadows main's x\n        std::cout << \"inner=\" << x << \" global=\" << ::x << \"\\n\";\n    }\n    std::cout << \"outer=\" << x << \"\\n\";\n    std::cout << \"hits=\" << nextHit() << \",\" << nextHit() << \",\" << nextHit() << \"\\n\";\n}",
            output: "inner=5 global=100\nouter=20\nhits=1,2,3"
          },
          {
            title: "Java: Field Shadowing (Legal) vs Local Shadowing (Illegal)",
            description: "Demonstrates disambiguating shadowed instance fields with `this` and why nested local shadowing fails compilation in Java.",
            language: "java",
            code: "public class ScopeDemo {\n    int val = 10; // instance field\n    static int cls = 99; // class (static) field\n\n    void run() {\n        int val = 20; // LEGAL: local shadows instance field\n        int cls = 1;  // LEGAL: local shadows static field\n        if (true) {\n            // int val = 30; // COMPILE ERROR in Java!\n            System.out.println(\"local=\" + val + \" field=\" + this.val);\n            System.out.println(\"localCls=\" + cls + \" staticCls=\" + ScopeDemo.cls);\n        }\n    }\n    public static void main(String[] args) {\n        new ScopeDemo().run();\n    }\n}",
            output: "local=20 field=10\nlocalCls=1 staticCls=99"
          }
        ],
        prosCons: {
          advantages: [
            "Lexical scoping enables compile-time verification, predictable closures, and fast offset-based access.",
            "Tight block scoping minimizes variable lifetime, prevents reuse bugs, and aids register allocation.",
            "File-local `static` (or modules/packages) prevents symbol clashes in large multi-file systems."
          ],
          disadvantages: [
            "Unintentional shadowing silently hides outer variables and causes hard-to-spot logic errors.",
            "Dynamic scoping breaks referential reasoning — renaming a caller's local variable alters callee behavior."
          ],
          useCases: [
            "Always declare variables in the narrowest possible block scope.",
            "Use compiler warnings (`-Wshadow` in GCC/Clang) to catch accidental shadowing.",
            "Remember dynamic scoping when reading legacy shell scripts (Bash `local` leaks into callees!)."
          ]
        },
        examPoints: [
          "Lexical vs Dynamic scope numericals are a staple competitive-CS question — trace the *definition* nesting vs the *call* chain carefully!",
          "C/C++ `static` local variable: **block/function scope**, **static (whole-program) lifetime**, initialized **once** (default-initialized to 0 if omitted).",
          "Java permits a local variable to shadow an instance/static field (`this.x` / `Class.x`), but **forbids** a local variable from shadowing another local in an enclosing block.",
          "C++ permits inner-block local shadowing and provides unary `::x` to bypass local/class scopes to reach the global namespace.",
          "Python follows the **LEGB** order (Local → Enclosing → Global → Built-in); assignment anywhere in a function marks the name Local unless declared `global` or `nonlocal`."
        ],
        quickRevision: [
          {
            id: "prog-q-var-scope-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `f()` return under (i) static (lexical) scoping and (ii) dynamic scoping?",
            codeSnippet: {
              language: "c",
              code: "int x = 5;\nint g() { return x + 2; }\nint f() { int x = 10; return g() + x; }"
            },
            options: [
              "(i) 17, (ii) 17",
              "(i) 17, (ii) 22",
              "(i) 22, (ii) 17",
              "(i) 12, (ii) 22"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: dynamic scoping resolves g()'s x to f()'s local 10, yielding 22 rather than 17.",
              "Correct: static scope binds g()'s x to global 5 → (5+2)+10 = 17; dynamic scope binds g()'s x to caller f()'s local 10 → (10+2)+10 = 22.",
              "Wrong: the two scoping outcomes are swapped.",
              "Wrong: under static scoping f() still adds its own local x = 10, so (5+2)+10 = 17, not 12."
            ],
            answer: "(i) 17, (ii) 22",
            explanation: "In static scoping, `g()` always uses global `x = 5` → returns `7`, and `f()` adds local `10` → `17`. In dynamic scoping, `g()` inspects its caller `f()`'s frame (`x = 10`) → returns `12`, and `f()` adds `10` → `22`."
          },
          {
            id: "prog-q-var-scope-2",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens when this Java method is compiled?",
            codeSnippet: {
              language: "java",
              code: "void test() {\n    int x = 10;\n    if (x > 5) {\n        int x = 20;\n        System.out.println(x);\n    }\n}"
            },
            options: [
              "Prints 20",
              "Prints 10",
              "Compile-time error: variable x is already defined in method test()",
              "Runtime IllegalStateException"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: Java rejects local-shadows-local even inside a nested block (unlike C++).",
              "Wrong: it fails to compile rather than ignoring the inner declaration.",
              "Correct: JLS forbids declaring a local variable with the same name as another in-scope local variable within the same method.",
              "Wrong: scoping violations are caught statically at compile time."
            ],
            answer: "Compile-time error: variable x is already defined in method test()",
            explanation: "Java allows a local variable to shadow a *field* (instance or static), NOT another in-scope *local* variable. In C/C++, the identical code compiles and prints `20`."
          },
          {
            id: "prog-q-var-scope-3",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this C++ program print?",
            codeSnippet: {
              language: "cpp",
              code: "#include <iostream>\nint g = 5;\nint tick() {\n    static int s = 1;\n    int g = 2;\n    s += g;\n    return s + ::g;\n}\nint main() {\n    std::cout << tick() << \" \" << tick();\n}"
            },
            options: ["8 8", "8 10", "5 7", "3 5"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `static int s` retains its value (3) after the first call instead of resetting to 1.",
              "Correct: Call 1 sets s=1+2=3, returns 3+(::g=5)=8. Call 2 sets s=3+2=5, returns 5+5=10.",
              "Wrong: `::g` accesses global 5, not local 2, so the return includes +5 (3+5=8, 5+5=10).",
              "Wrong: 3 and 5 are only the values of s, omitting `+ ::g`."
            ],
            answer: "8 10",
            explanation: "`s` is initialized once to `1` and incremented by local `g = 2` on each call (`3`, then `5`). `::g` explicitly reads global `5`, producing `3+5=8` and `5+5=10`."
          },
          {
            id: "prog-q-var-scope-4",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately describes a `static` local variable declared inside a C function?",
            options: [
              "It has global scope and block lifetime",
              "It has block/function scope and whole-program (static) lifetime",
              "It is allocated on the stack and re-initialized on every call",
              "It is accessible directly from other functions using its variable name"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: scope is restricted to the enclosing block/function; it cannot be named globally.",
              "Correct: visibility ends at `}`, but its storage lives in the data/BSS segment for the entire program run.",
              "Wrong: automatic locals live on the stack; static locals live in the data/BSS segment and initialize only once.",
              "Wrong: other functions cannot reference it by name (unless handed its pointer)."
            ],
            answer: "It has block/function scope and whole-program (static) lifetime",
            explanation: "A `static` local proves that **scope** (compile-time name visibility) and **lifetime** (runtime storage persistence) are independent concepts."
          },
          {
            id: "prog-q-var-scope-5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In Python (which follows LEGB lookup), a module sets `rate = 5`. A function executes `print(rate)` followed by `rate = 10` without declaring `global rate`. What happens?",
            options: [
              "Prints 5, then updates the global rate to 10",
              "Prints 5, then creates a local rate = 10",
              "Raises UnboundLocalError on print(rate)",
              "Prints 10 because of hoisting"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: modifying a global requires an explicit `global rate` statement.",
              "Wrong: Python compiles the entire function body's scope table upfront, marking `rate` as Local even before line 2 runs.",
              "Correct: because `rate` is assigned inside the function without `global`, Python treats `rate` as local for the whole function, so reading it before assignment raises UnboundLocalError.",
              "Wrong: Python does not hoist values from assignments later in the function."
            ],
            answer: "Raises UnboundLocalError on print(rate)",
            explanation: "Under Python's LEGB rule, any assignment inside a function binds that name to the Local scope at compile time. Add `global rate` if you intend to read and mutate the module-level variable."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 4. Binding of Variables and Functions
      // ----------------------------------------------------------------------
      {
        id: "prog-c-binding",
        title: "Binding of Variables and Functions",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Binding Times & Dispatch",
        phaseAlignment: "Both",
        syllabusTags: ["Programming Concepts", "Binding", "Static vs Dynamic", "Virtual Dispatch"],
        definition:
          "**Binding** is the association of an attribute (such as a data type, memory address, storage class, value, or function body) with a program entity (variable, operator, or call). **Binding time** is the phase — from language design through runtime — when that association is fixed.",
        whyItExists:
          "Early (static) binding enables compilers to catch type errors before shipping and emit direct jump instructions with zero lookup overhead. Late (dynamic) binding enables **polymorphism**, plugin extensibility, dynamic memory allocation, and runtime flexibility where the exact object type is unknown until execution.",
        howItWorks:
          "1. **The Binding-Time Continuum**:\n   - **Language Design Time**: binding `*` to multiplication, `if` to conditional branching.\n   - **Language Implementation Time**: bit-width of `int` (often 32-bit), floating-point IEEE-754 representation.\n   - **Compile Time**: variable types in C++/Java, overloaded function resolution, Java `private`/`static`/`final` methods, C++ non-virtual calls.\n   - **Link Time**: resolving external library symbols (`printf`, cross-file functions) into relative offsets.\n   - **Load Time**: assigning absolute virtual memory addresses to globals/code segments (relocation / ASLR).\n   - **Runtime (Dynamic)**: exact target of C++ `virtual` or Java instance methods, values of variables, stack addresses of recursive locals, heap addresses from `new`/`malloc`.\n\n2. **Storage Binding & Lifetime Categories**:\n   - **Static**: bound before execution (data/BSS segment) — globals, C/C++ `static` vars.\n   - **Stack-dynamic**: storage allocated upon block/function entry — local automatic variables.\n   - **Explicit heap-dynamic**: allocated/freed explicitly (`new`/`delete`, `malloc`/`free`) — C++ dynamic objects.\n   - **Implicit heap-dynamic**: allocated and rebound transparently on assignment (JS arrays, Python objects).\n\n3. **C++ Function Binding & vtable Mechanism**:\n   - **Non-virtual** member functions are **statically bound** using the *static (declared) type* of the pointer/reference (`Base* p` always calls `Base::foo()`).\n   - **`virtual`** functions are **dynamically bound** using the *dynamic (actual) object type*: each polymorphic class owns a **vtable** (array of function pointers), and each object carries a hidden **`vptr`** pointing to its concrete class's vtable. Calling `p->speak()` performs an indirect jump via `p->vptr[slot]`.\n   - **Object slicing trap**: assigning/passing a `Derived` object *by value* into a `Base` copies only the `Base` subobject and resets the `vptr` to `Base`'s vtable, destroying polymorphism!\n\n4. **Java Binding Rules (Bytecode-Level)**:\n   - **Static (Early) binding**: `private`, `static`, `final` methods, constructors, and **ALL fields (instance & static)**! Bytecode uses `invokestatic` (static) or `invokespecial` (private, constructors, `super`). Calling a subclass's `static` method through a superclass reference runs the **superclass** version (**method hiding**, NOT overriding).\n   - **Dynamic (Late) binding**: non-final, non-static, non-private instance methods use `invokevirtual` (or `invokeinterface`) and dispatch on the **actual heap object's class**.",
        keyDetails: [
          "**Static vs Dynamic Binding ≠ Static vs Dynamic Typing**: C++ and Java are *statically typed* yet support *dynamic binding* of overridden methods (`virtual` / `invokevirtual`).",
          "**Java fields are ALWAYS statically bound**: On `Parent p = new Child();`, `p.x` reads `Parent`'s field, NOT `Child`'s!",
          "**Calling a non-virtual base method that calls a virtual method**: Inside `Base::f()`, `this->g()` still dispatches dynamically to `Derived::g()` if `g()` is `virtual`!",
          "**C++ object slicing**: Passing `Derived` by value (`void fn(Base b)`) slices off derived fields and resets `vptr` to `Base`; always pass polymorphic objects by pointer or reference (`const Base&`).",
          "**Java `private`, `static`, `final` = early binding**: They cannot be overridden polymorphically (`static` methods are merely *hidden*).",
          "**Cost of virtual dispatch**: One extra pointer per object (`vptr` = 8 bytes on 64-bit) + one pointer dereference + potential branch-prediction / devirtualization impact (often eliminated by JIT/LTO)."
        ],
        workedExample: {
          title: "Tracing Mixed Static & Dynamic Binding in Java",
          scenario:
            "`class Parent { int x = 1; static String s() { return \"P\"; } String m() { return \"PM\"; } }`\n`class Child extends Parent { int x = 2; static String s() { return \"C\"; } @Override String m() { return \"CM\"; } }`\nExecute: `Parent p = new Child(); System.out.println(p.x + \" \" + p.s() + \" \" + p.m());`",
          expectedOutcome:
            "Output is **`1 P CM`**. `p.x` reads field `x` bound to declared type `Parent` (`1`). `p.s()` calls static method `Parent.s()` bound at compile time (`P`). `p.m()` is an overridden instance method dispatched dynamically to actual object `Child` (`CM`)."
        },
        visual: {
          title: "Binding Times Continuum Across Program Lifecycle",
          caption: "Earlier binding favors speed and static safety; later binding favors polymorphism and runtime flexibility.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "From Language Spec → Execution",
            rows: [
              {
                lane: "Operators & Types",
                segments: [
                  { label: "+ / if (Design)", startPct: 0, widthPct: 18, tone: "dim" },
                  { label: "int bits (Impl)", startPct: 18, widthPct: 16, tone: "muted" },
                  { label: "Var types / Overload (Compile)", startPct: 34, widthPct: 24, tone: "accent" }
                ]
              },
              {
                lane: "Addresses & Code",
                segments: [
                  { label: "Lib offsets (Link)", startPct: 58, widthPct: 14, tone: "warn" },
                  { label: "Globals (Load)", startPct: 72, widthPct: 12, tone: "warn" },
                  { label: "Heap/Stack (Run)", startPct: 84, widthPct: 16, tone: "success" }
                ]
              },
              {
                lane: "Method Dispatch",
                segments: [
                  { label: "Java static/private/final · C++ non-virtual", startPct: 34, widthPct: 24, tone: "accent" },
                  { label: "vtable / invokevirtual (Runtime)", startPct: 84, widthPct: 16, tone: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Design & Implementation", desc: "Fixed before any user code exists (syntax rules, operator meaning, primitive size)." },
            { label: "Compile / Link / Load", desc: "Static binding phases: types, overloads, library offsets, and relocated base addresses." },
            { label: "Runtime", desc: "Dynamic binding phase: actual object type, vtable target, stack/heap addresses, values." }
          ],
          walkthroughSteps: [
            "Language spec fixes keywords and operators; implementation fixes primitive width and IEEE-754 layout.",
            "Compiler binds static variable types, overloaded method candidates, and non-virtual/static targets.",
            "Linker binds cross-file external symbols; loader relocates segments to virtual memory addresses.",
            "At runtime, stack frames, heap objects, variable values, and virtual method targets bind dynamically."
          ]
        },
        extraVisuals: [
          {
            title: "C++ Dynamic Dispatch via vptr and vtable",
            caption: "`Base* ptr = new Derived(); ptr->speak();` follows ptr → vptr → Derived vtable → Derived::speak().",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                {
                  id: "ptr",
                  title: "Base* ptr (Stack)",
                  subtitle: "Static type: Base*",
                  items: ["Points to Derived obj on heap"],
                  tone: "neutral"
                },
                {
                  id: "obj",
                  title: "Derived Object (Heap)",
                  subtitle: "Dynamic type: Derived",
                  items: ["vptr → Derived vtable", "Base fields", "Derived fields"],
                  tone: "accent"
                },
                {
                  id: "vtable",
                  title: "Derived vtable (Read-only)",
                  subtitle: "1 table per polymorphic class",
                  items: ["[0] &Derived::speak", "[1] &Derived::~Derived"],
                  tone: "warn"
                },
                {
                  id: "code",
                  title: "Derived::speak()",
                  subtitle: "Code Segment",
                  items: ["Executes overridden body"],
                  tone: "success"
                }
              ],
              links: [
                { from: "ptr", to: "obj", label: "deref" },
                { from: "obj", to: "vtable", label: "vptr" },
                { from: "vtable", to: "code", label: "slot [0]" }
              ]
            },
            components: [
              { label: "Base* ptr", desc: "Static type restricts which names compile; it does NOT pick virtual targets." },
              { label: "Hidden vptr", desc: "Set during object construction to point to the concrete class's vtable." },
              { label: "vtable", desc: "Per-class table of function pointers shared by all instances of that class." }
            ],
            walkthroughSteps: [
              "Compiler sees `speak()` is marked virtual in Base, emitting an indirect vtable lookup.",
              "Runtime follows `ptr` to the heap object and reads its hidden `vptr`.",
              "Index slot `[0]` in Derived's vtable to locate `&Derived::speak` and jump to it."
            ]
          }
        ],
        comparisonTable: {
          title: "Static (Early) Binding vs Dynamic (Late) Binding",
          headers: ["Property", "Static (Early) Binding", "Dynamic (Late) Binding"],
          rows: [
            ["Decision Time", "Compile time", "Runtime"],
            ["Basis", "Declared (reference/pointer) type", "Actual runtime object type"],
            ["Java Members", "Fields, static, private, final, constructors, overloads", "Non-final/non-private/non-static overridden methods"],
            ["Java Bytecode", "invokestatic / invokespecial", "invokevirtual / invokeinterface"],
            ["C++ Members", "Non-virtual functions, overloads, templates", "virtual functions (via ptr/ref)"],
            ["Runtime Overhead", "Zero (direct call / inlined)", "vptr + vtable indirect jump"]
          ]
        },
        examples: [
          {
            title: "C++: Non-Virtual vs Virtual Dispatch & Object Slicing",
            description: "Shows static binding on `tag()`, dynamic binding on `rate()`, and how passing by value slices `Savings` down to `Account`.",
            language: "cpp",
            code: "#include <iostream>\nstruct Account {\n    void tag() const { std::cout << \"Account \"; }         // non-virtual\n    virtual void rate() const { std::cout << \"2%\\n\"; }   // virtual\n    virtual ~Account() = default;\n};\nstruct Savings : Account {\n    void tag() const { std::cout << \"Savings \"; }\n    void rate() const override { std::cout << \"4%\\n\"; }\n};\nvoid byRef(const Account& a) { a.tag(); a.rate(); }\nvoid byVal(Account a)        { a.tag(); a.rate(); } // SLICED!\n\nint main() {\n    Savings s;\n    byRef(s);\n    byVal(s);\n}",
            output: "Account 4%\nAccount 2%"
          },
          {
            title: "Java: Fields & Static Methods (Early) vs Instance Methods (Late)",
            description: "Demonstrates all three binding behaviors using a single Parent reference pointing to a Child object.",
            language: "java",
            code: "class Parent {\n    int x = 1;\n    static String kind() { return \"ParentStatic\"; }\n    String role() { return \"ParentInstance\"; }\n}\nclass Child extends Parent {\n    int x = 2;\n    static String kind() { return \"ChildStatic\"; }\n    @Override String role() { return \"ChildInstance\"; }\n}\npublic class BindingDemo {\n    public static void main(String[] args) {\n        Parent p = new Child();\n        System.out.println(p.x + \" | \" + p.kind() + \" | \" + p.role());\n    }\n}",
            output: "1 | ParentStatic | ChildInstance"
          }
        ],
        prosCons: {
          advantages: [
            "Static binding delivers maximum speed, zero vptr space overhead, and early compile-time diagnostics.",
            "Dynamic binding enables open-ended extensibility (add new subclasses without changing caller code)."
          ],
          disadvantages: [
            "Dynamic dispatch inhibits naive static inlining and adds an indirection per call plus vptr memory.",
            "In C++, forgetting `virtual` or accidentally slicing by value silently reverts to base-class behavior."
          ],
          useCases: [
            "Use dynamic binding (interfaces/virtual methods) for plugin strategies, payment gateways, and order processors.",
            "Use static binding (`final`, templates, non-virtual helpers) in latency-critical inner loops."
          ]
        },
        examPoints: [
          "Java rule of thumb: **Only non-static, non-private, non-final instance methods** are dynamically bound; fields and `static` methods follow the reference type!",
          "In C++, methods are **non-virtual (statically bound) by default**; in Java, instance methods are **virtual (dynamically bound) by default**.",
          "If non-virtual `Base::f()` calls `virtual g()` on a `Derived` object, `Derived::g()` still executes because `this` carries `Derived`'s `vptr`.",
          "Object slicing occurs when a `Derived` object is copied *by value* into a `Base` variable/parameter, resetting its `vptr` to `Base`.",
          "Binding time ordering: Language Design → Implementation → Compile → Link → Load → Runtime."
        ],
        quickRevision: [
          {
            id: "prog-q-binding-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this Java snippet print?",
            codeSnippet: {
              language: "java",
              code: "class P {\n    int x = 1;\n    static String s() { return \"P\"; }\n    String m() { return \"PM\"; }\n}\nclass C extends P {\n    int x = 2;\n    static String s() { return \"C\"; }\n    @Override String m() { return \"CM\"; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        P p = new C();\n        System.out.println(p.x + \" \" + p.s() + \" \" + p.m());\n    }\n}"
            },
            options: ["2 C CM", "1 P CM", "1 P PM", "2 P CM"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: fields and static methods are statically bound to reference type P, not runtime object C.",
              "Correct: p.x binds to P (1), p.s() binds statically to P.s() ('P'), and p.m() dispatches dynamically to C.m() ('CM').",
              "Wrong: overridden instance method m() uses invokevirtual, so it invokes C.m(), not P.m().",
              "Wrong: fields cannot be overridden in Java; p.x reads P's hidden field 1."
            ],
            answer: "1 P CM",
            explanation: "In Java, fields and `static` methods resolve using the **reference type (`P`)** at compile time, while overridden instance methods resolve using the **actual object (`C`)** at runtime."
          },
          {
            id: "prog-q-binding-2",
            type: "Output-Based",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is printed by the following C++ code?",
            codeSnippet: {
              language: "cpp",
              code: "#include <iostream>\nstruct Base {\n    void f() { std::cout << \"BF \"; g(); }\n    virtual void g() { std::cout << \"BG\"; }\n};\nstruct Derived : Base {\n    void f() { std::cout << \"DF \"; }\n    void g() override { std::cout << \"DG\"; }\n};\nint main() {\n    Base* b = new Derived();\n    b->f();\n    delete b;\n}"
            },
            options: ["DF", "BF BG", "BF DG", "DF DG"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: f() is non-virtual in Base, so `b->f()` statically binds to Base::f().",
              "Wrong: inside Base::f(), the implicit call `this->g()` is virtual and `this` points to Derived.",
              "Correct: f() is non-virtual → runs Base::f() ('BF '), which calls virtual g() dynamically through Derived's vptr → runs Derived::g() ('DG').",
              "Wrong: Derived::f() is never called because f() is non-virtual on Base* b."
            ],
            answer: "BF DG",
            explanation: "`b->f()` picks `Base::f()` at compile time. Inside `Base::f()`, `g()` is virtual, so the runtime inspects `this`'s `vptr` (which points to `Derived`'s vtable) and calls `Derived::g()`. (Note: in production code, `Base` should also declare `virtual ~Base()`.)"
          },
          {
            id: "prog-q-binding-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In a compiled C++ program, the binding of an external library function name (declared in a header, defined in a `.lib`/`.a` archive) to its relative offset in the executable normally occurs at:",
            options: ["Language design time", "Compile time", "Link time", "Runtime"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: language design defines syntax/semantics, not user libraries.",
              "Wrong: the compiler checks the prototype signature and emits an unresolved symbol reference.",
              "Correct: the linker resolves external symbol references across object files and static libraries into executable offsets.",
              "Wrong: static libraries are resolved before execution (only dynamic/shared libs finish relocation at load/runtime)."
            ],
            answer: "Link time",
            explanation: "Compilation processes one translation unit at a time, leaving external calls unresolved. The linker combines object files and static archives, binding external function names to offsets."
          },
          {
            id: "prog-q-binding-4",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): In Java, `private`, `static`, and `final` methods use static (early) binding.\nReason (R): None of those three method kinds can be polymorphically overridden by a subclass to provide a different runtime dispatch target.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is not the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: private (invisible to subclasses), static (class-bound / hidden only), and final (cannot override) guarantee a single target known at compile time.",
              "Wrong: R directly explains why the compiler can bind them early.",
              "Wrong: R is completely true.",
              "Wrong: A is true (invokestatic / invokespecial)."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A",
            explanation: "Because `private`, `static`, and `final` methods cannot be overridden, the JVM knows the exact method implementation statically and skips `invokevirtual` dynamic dispatch."
          },
          {
            id: "prog-q-binding-5",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A C++ function `void printInfo(Shape s) { s.draw(); }` receives a `Circle` object (where `draw()` is `virtual`). It unexpectedly runs `Shape::draw()`. Why?",
            options: [
              "C++ disables virtual dispatch inside free functions",
              "Passing `Circle` by value causes object slicing, copying only the `Shape` subobject and setting vptr to `Shape`",
              "`draw()` must be marked `static` to work polymorphically",
              "The linker discarded `Circle`'s vtable"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: free functions dispatch virtually just fine when accepting a reference or pointer.",
              "Correct: value parameter `Shape s` invokes Shape's copy constructor, slicing off Circle's derived parts and replacing vptr with Shape's vtable.",
              "Wrong: static methods cannot be virtual or polymorphic.",
              "Wrong: the vtable still exists; the parameter simply constructs a plain Shape object."
            ],
            answer: "Passing `Circle` by value causes object slicing, copying only the `Shape` subobject and setting vptr to `Shape`",
            explanation: "Fix object slicing by changing the signature to `void printInfo(const Shape& s)` (or `const Shape* s`) so the dynamic `Circle` object is never copied down into a `Shape`."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 5. Parameter Passing
      // ----------------------------------------------------------------------
      {
        id: "prog-c-param-passing",
        title: "Parameter Passing",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Evaluation & Aliasing",
        phaseAlignment: "Both",
        syllabusTags: ["Programming Concepts", "Parameter Passing", "Aliasing", "Call-by-Sharing"],
        definition:
          "**Parameter passing** defines how actual argument expressions at a call site are bound to the callee's formal parameters — whether by copying values, aliasing addresses, copying in and back out, substituting unevaluated expressions, or copying object references.",
        whyItExists:
          "Programs constantly trade off **safety** (preventing unintended mutation of caller variables), **expressiveness** (allowing helpers like `swap(a, b)` or multi-output routines), and **performance** (avoiding copying multi-megabyte structs or skipping unused expensive arguments).",
        howItWorks:
          "1. **L-value vs R-value**: An **l-value** refers to an identifiable storage location (has an address, e.g., `x`, `a[i]`). An **r-value** is a temporary/computed value (e.g., `x + 1`, `42`).\n\n2. **The Classic Modes**:\n   - **Call-by-Value**: evaluates the actual argument once and copies its r-value into the formal's local slot. Caller variables cannot be reassigned. Safe, zero aliasing, expensive for large objects.\n   - **Call-by-Reference**: binds the formal parameter directly as an alias to the actual argument's **l-value (address)** (e.g., C++ `int& x`; C simulates it via explicit pointers `int* p`). Any write immediately mutates the caller — and aliases two parameters if `f(x, x)` is called!\n   - **Call-by-Value-Result (Copy-In Copy-Out / Copy-Restore)**: copies the actual argument's value *in* at entry; the callee operates on a private copy; upon return, the final value is copied *back out* into the caller's variable (used in Ada `in out` and simulated in RPC/RMI). **Subtle aliasing difference**: inside `f(x, x)`, writes to `a` and `b` stay separate until exit, where **copy-back order** (left-to-right vs right-to-left) decides which final value wins!\n   - **Call-by-Name** (Algol 60, Scala `=> T` by-name params): passes the *unevaluated expression* as a **thunk** (conceptually textual substitution with capture-avoiding renaming). The expression is re-evaluated **every time** the formal parameter is read (enabling **Jensen's Device**). If never used, it is never evaluated!\n   - **Call-by-Need**: memoized call-by-name (evaluated at most once, on first use — Haskell's default lazy evaluation).\n   - **Call-by-Sharing (Java / Python / JavaScript)**: Technically **strict call-by-value**! For primitives, the value is copied; for objects, the **reference value (pointer)** is copied by value. Mutating the object's fields (`b.val = 50`) *is visible* to the caller, while reassigning the parameter (`b = new Box()`) *is NOT visible* to the caller — which is why `swap(Box a, Box b)` cannot swap caller variables in Java!",
        keyDetails: [
          "**Java is ALWAYS strictly pass-by-value**: Object references are copied by value (**call-by-sharing**), never passed by true reference!",
          "**Classic `swap(i, a[i])` trap** with `i = 0, a = {1, 2}`: By-Value leaves `i=0, a={1,2}`. By-Reference binds `addr(i)` & `addr(a[0])` → `i=1, a={0,2}`. By-Name substitutes `t=i; i=a[i]; a[i]=t;` → `t=0; i=1; a[1]=0;` → `i=1, a={1,0}`!",
          "**Aliasing separates By-Reference from By-Value-Result**: For `f(x, x)` with `a += 4; b *= 2;` (`x = 3`), By-Reference gives `(3+4)*2 = 14`, whereas By-Value-Result (copy-back left-to-right) gives `6` (right-to-left gives `7`).",
          "**By-Value-Result address capture**: Most specifications capture `addr(a[i])` at *entry*; if re-evaluated at *exit*, results can diverge like Call-by-Name.",
          "**C++ `const T&`**: Gives reference speed (zero copy) with value-like immutability safety — the idiomatic way to pass large read-only objects (e.g., `const std::string&`).",
          "**Call-by-Name cannot easily write a universal `swap(i, a[i])`**: Because `a[i]` re-evaluates its index dynamically after `i` changes!"
        ],
        workedExample: {
          title: "Aliasing Numerical: f(x, x) Under Reference vs Value-Result",
          scenario:
            "`int x = 3; void f(int a, int b) { a = a + 4; b = b * 2; } f(x, x);`\nCompute the final value of `x` under: (1) Call-by-Value, (2) Call-by-Reference, and (3) Call-by-Value-Result (copy-back left-to-right: `a`, then `b`).",
          expectedOutcome:
            "(1) **Call-by-Value**: `a` and `b` are local copies → caller `x` stays **`3`**.\n(2) **Call-by-Reference**: `a` and `b` both alias `x` → `x = 3 + 4 = 7`, then `x = 7 * 2 =` **`14`**.\n(3) **Call-by-Value-Result (L→R)**: local copies start as `a = 3, b = 3` → `a = 7, b = 6` → copy back `x = a (7)`, then overwrite `x = b (6)` → final `x =` **`6`**."
        },
        visual: {
          title: "Classic swap(i, a[i]) Trace (i = 0, a = [1, 2])",
          caption: "Comparing `t = x; x = y; y = t;` across four parameter-passing mechanisms.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Call-by-Value",
                statusNote: "Copies 0 and 1 locally; caller untouched",
                cells: [
                  { label: "x=0, y=1 → x=1, y=0", highlight: "dim" },
                  { label: "Caller i = 0", highlight: "dim" },
                  { label: "Caller a = [1, 2]", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Call-by-Reference",
                statusNote: "Binds addr(i) & addr(a[0]) at entry",
                cells: [
                  { label: "t = i (0); i = a[0] (1)", highlight: "accent" },
                  { label: "a[0] = t (0)", highlight: "accent" },
                  { label: "Result: i=1, a=[0, 2]", highlight: "success" }
                ]
              },
              {
                stepTitle: "Call-by-Value-Result (entry addr)",
                statusNote: "Local swap → copy back to i & a[0]",
                cells: [
                  { label: "Local: x=1, y=0", highlight: "warn" },
                  { label: "Copy back: i=1, a[0]=0", highlight: "warn" },
                  { label: "Result: i=1, a=[0, 2]", highlight: "success" }
                ]
              },
              {
                stepTitle: "Call-by-Name (thunk)",
                statusNote: "Substitutes `t=i; i=a[i]; a[i]=t;`",
                cells: [
                  { label: "t=0; i=a[0]=1", highlight: "error" },
                  { label: "a[i] is now a[1] = 0!", highlight: "error" },
                  { label: "Result: i=1, a=[1, 0]", highlight: "error" }
                ]
              }
            ]
          },
          components: [
            { label: "Call-by-Value", desc: "Safe isolation — neither i nor a changes." },
            { label: "Call-by-Ref & Value-Result", desc: "With entry-time addresses, both yield i=1, a=[0, 2]." },
            { label: "Call-by-Name", desc: "Re-evaluates a[i] AFTER i mutates to 1, corrupting a[1] instead of a[0]!" }
          ],
          walkthroughSteps: [
            "Start with i = 0, a[0] = 1, a[1] = 2 and invoke swap(i, a[i]).",
            "By-Value operates purely on copies, leaving i = 0 and a = [1, 2].",
            "By-Reference locks onto &i and &a[0] on entry, cleanly swapping them to i = 1, a = [0, 2].",
            "By-Name substitutes textual `a[i]`; once `i` becomes 1, `a[i] = t` writes 0 into a[1], leaving a = [1, 0]!"
          ]
        },
        comparisonTable: {
          title: "Parameter-Passing Mechanisms Side-by-Side",
          headers: ["Mode", "What Is Passed", "Mutates Caller?", "Aliasing Issue", "Eval Count", "Typical Languages"],
          rows: [
            ["Call-by-Value", "Copy of r-value", "No", "None", "1 (eager)", "C, C++ default, Java primitives"],
            ["Call-by-Reference", "Alias / address (l-value)", "Yes (immediate)", "Yes (`f(x,x)`)", "1 (entry)", "C++ `&`, C# `ref`, Pascal `var`"],
            ["Call-by-Value-Result", "Copy in + copy back out", "Yes (at return)", "Copy-back order", "1 (entry)", "Ada `in out`, RPC/RMI"],
            ["Call-by-Name", "Unevaluated thunk", "If l-value expr", "Re-eval index bug", "0..k (per use)", "Algol 60, Scala `=> T`"],
            ["Call-by-Need", "Memoized thunk", "Pure (immutable)", "None (pure)", "0 or 1", "Haskell"],
            ["Call-by-Sharing", "Copy of reference value", "Fields yes; rebind no", "Shared object", "1 (eager)", "Java objects, Python, JS"]
          ]
        },
        examples: [
          {
            title: "Java: Proof That Object References Are Passed by Value (Call-by-Sharing)",
            description: "Mutating a field persists in the caller, whereas reassigning/swapping reference parameters does not.",
            language: "java",
            code: "class Box {\n    int v;\n    Box(int v) { this.v = v; }\n}\npublic class ParamDemo {\n    static void badSwap(Box a, Box b) {\n        Box tmp = a; a = b; b = tmp; // swaps LOCAL copies of references\n    }\n    static void mutateAndReassign(Box b) {\n        b.v = 50;          // mutates shared heap object (VISIBLE)\n        b = new Box(999);  // rebinds local ref only (NOT visible)\n    }\n    public static void main(String[] args) {\n        Box x = new Box(10), y = new Box(20);\n        badSwap(x, y);\n        System.out.println(\"after badSwap: x=\" + x.v + \" y=\" + y.v);\n        mutateAndReassign(x);\n        System.out.println(\"after mutate: x=\" + x.v);\n    }\n}",
            output: "after badSwap: x=10 y=20\nafter mutate: x=50"
          },
          {
            title: "C++: Value vs Reference (&) vs Pointer (*) vs const Reference",
            description: "Shows all four C++ parameter idioms on the same integer and read-only string.",
            language: "cpp",
            code: "#include <iostream>\n#include <string>\nvoid byVal(int x) { x += 10; }\nvoid byRef(int& x) { x += 10; }\nvoid byPtr(int* p) { if (p) *p += 10; }\nvoid printLen(const std::string& s) { std::cout << \"len=\" << s.size() << \"\\n\"; }\n\nint main() {\n    int n = 5;\n    byVal(n);  std::cout << \"val:\" << n << \" \";\n    byRef(n);  std::cout << \"ref:\" << n << \" \";\n    byPtr(&n); std::cout << \"ptr:\" << n << \"\\n\";\n    std::string msg = \"SEBI-IT\";\n    printLen(msg);\n}",
            output: "val:5 ref:15 ptr:25\nlen=7"
          }
        ],
        prosCons: {
          advantages: [
            "Call-by-Value prevents accidental caller corruption and simplifies reasoning.",
            "Call-by-Reference (and `const T&`) avoids costly struct/object copies in performance-critical C++ code.",
            "Call-by-Name/Need skips evaluating expensive arguments that a branch never actually uses."
          ],
          disadvantages: [
            "Call-by-Reference creates subtle aliasing bugs (`f(x, x)`) and prevents passing r-values to non-`const` `&`.",
            "Call-by-Name repeatedly recomputes expensive arguments and breaks under side-effecting expressions.",
            "Call-by-Value-Result behaves differently from Call-by-Reference on aliased arguments and doubles copy cost."
          ],
          useCases: [
            "Pass primitives by value; pass large immutable C++ objects by `const T&`.",
            "Use Java/Python call-by-sharing carefully: document mutation or return new immutable objects.",
            "Use copy-in/copy-out naturally when crossing process/network boundaries (RPC/microservices)."
          ]
        },
        examPoints: [
          "Java is **100% pass-by-value** — it copies object references by value (call-by-sharing), so `swap(a, b)` cannot swap caller variables.",
          "Whenever a question gives `f(x, x)` or `swap(i, a[i])`, always test aliasing across Value, Reference, Value-Result (check copy-back order!), and Name.",
          "Non-`const` l-value reference (`int&`) in C++ cannot bind to an r-value literal like `byRef(5)` — `const int&` can!",
          "Call-by-Name passes a **thunk** and re-evaluates on every reference; Call-by-Need memoizes the thunk so it evaluates at most once.",
          "No language can implement a universally bug-free `swap(i, a[i])` using pure Call-by-Name!"
        ],
        quickRevision: [
          {
            id: "prog-q-param-passing-1",
            type: "Numerical",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `int x = 3; void f(int a, int b) { a = a + 4; b = b * 2; } f(x, x);`, what is the final value of `x` under (i) Call-by-Reference and (ii) Call-by-Value-Result (copy-back left-to-right)?",
            options: [
              "(i) 14, (ii) 6",
              "(i) 14, (ii) 7",
              "(i) 6, (ii) 14",
              "(i) 10, (ii) 6"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: under Call-by-Reference, a and b alias x: x=3+4=7, then x=7*2=14. Under Call-by-Value-Result (L→R), local a=7, b=6; copy back a→x (7), then b→x (6).",
              "Wrong: 7 would result from right-to-left copy-back (b first, then a overwrites with 7).",
              "Wrong: values are swapped.",
              "Wrong: 3+4=7 doubled is 14, not 10."
            ],
            answer: "(i) 14, (ii) 6",
            explanation: "Aliasing distinguishes Reference from Value-Result: Reference updates the shared variable immediately (`(3+4)*2 = 14`), whereas Value-Result operates on independent copies (`a=7, b=6`) and writes them back in order (`x=7`, then `x=6`)."
          },
          {
            id: "prog-q-param-passing-2",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this Java program print?",
            codeSnippet: {
              language: "java",
              code: "class Box { int v; Box(int v) { this.v = v; } }\npublic class Main {\n    static void change(Box b) {\n        b.v = 50;\n        b = new Box(99);\n    }\n    public static void main(String[] args) {\n        Box x = new Box(10);\n        change(x);\n        System.out.println(x.v);\n    }\n}"
            },
            options: ["10", "50", "99", "NullPointerException"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: b and x point to the same heap Box before reassignment, so `b.v = 50` mutates the caller's object.",
              "Correct: `b` receives a copy of the reference to `x`, mutates that object's field `v` to 50, then rebinds only local `b` to a new Box(99).",
              "Wrong: Java passes references by value, so reassigning `b` never changes caller variable `x`.",
              "Wrong: both x and b hold valid non-null Box references."
            ],
            answer: "50",
            explanation: "Java passes object references by value (call-by-sharing): field mutations through the copied reference affect the original object (`50`), while reassigning the parameter variable (`b = new Box(99)`) stays local."
          },
          {
            id: "prog-q-param-passing-3",
            type: "Code-Tracing",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Suppose a language uses **Call-by-Name**. What does `g(i, a[i])` print when `int i = 0; int a[] = {2, 5, 9};`?",
            codeSnippet: {
              language: "c",
              code: "void g(int p, int q) {\n    p = p + 1;\n    printf(\"%d\", q);\n}"
            },
            options: ["2", "5", "9", "3"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: 2 would be printed if `a[i]` were evaluated once at entry (Value, Reference, or Value-Result).",
              "Correct: substituting `p → i` and `q → a[i]` gives `i = i + 1;` (i becomes 1) then `printf(\"%d\", a[i]);` which evaluates `a[1] = 5`!",
              "Wrong: i increments only once (from 0 to 1), not to 2.",
              "Wrong: q evaluates `a[1]` (5), not `a[0] + 1` (3)."
            ],
            answer: "5",
            explanation: "Under Call-by-Name, `q` is not evaluated until `printf` reads it. By then `p = p + 1` has already incremented `i` from `0` to `1`, so `q` evaluates `a[1] = 5`."
          },
          {
            id: "prog-q-param-passing-4",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement is TRUE about parameter passing in Java?",
            options: [
              "Primitives use pass-by-value, while objects use true pass-by-reference",
              "Everything in Java (both primitives and object references) uses pass-by-value",
              "Arrays use pass-by-name while strings use pass-by-value-result",
              "Methods can swap two Integer variables of the caller directly inside `swap(Integer a, Integer b)`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: this is the #1 misconception — if objects were true pass-by-reference, `b = new Box(99)` would rebind the caller's variable.",
              "Correct: Java is strictly pass-by-value; for objects, the value copied is the reference (pointer), often termed call-by-sharing.",
              "Wrong: Java does not support call-by-name or call-by-value-result.",
              "Wrong: Integer is immutable AND references are passed by value, so caller variables cannot be swapped."
            ],
            answer: "Everything in Java (both primitives and object references) uses pass-by-value",
            explanation: "Per the Java Language Specification (JLS), all arguments are passed strictly by value. Copying a reference lets callees mutate mutable objects, never rebind caller variables."
          },
          {
            id: "prog-q-param-passing-5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A C++ service parses 50 KB JSON strings and passes them into a read-only validator function thousands of times per second. Which parameter type is best?",
            options: [
              "`std::string s` (by value)",
              "`std::string& s` (non-const reference)",
              "`const std::string& s` (const l-value reference)",
              "`std::string&& s` (r-value reference)"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: copies 50 KB on the heap on every call, hurting throughput and memory.",
              "Wrong: prevents passing string literals/temporaries and fails to guarantee the validator won't mutate the caller's string.",
              "Correct: zero copy overhead, compiler-enforced read-only guarantee, AND binds to both l-values and temporary r-values.",
              "Wrong: binds only to r-values/moved objects, forcing callers with named strings to use std::move unnecessarily."
            ],
            answer: "`const std::string& s` (const l-value reference)",
            explanation: "`const T&` combines the performance of Call-by-Reference (zero heap copy) with the safety of Call-by-Value (no mutation) while accepting both named objects and temporaries."
          }
        ]
      }
    ]
  },
  // ============================================================================
  // MODULE 2: Programming Paradigms (2 concepts)
  // ============================================================================
  {
    id: "prog-t-paradigms",
    title: "2. Programming Paradigms",
    moduleId: "prog-mod-paradigms",
    moduleTitle: "Module 2 · Programming Paradigms",
    summary:
      "Declarative paradigms contrasted with imperative code: Functional Programming (purity, immutability, closures, currying, streams, lazy evaluation) and Logic Programming (Prolog, Horn clauses, unification, SLD backtracking, closed-world assumption, cut).",
    concepts: [
      // ----------------------------------------------------------------------
      // 6. Functional Programming
      // ----------------------------------------------------------------------
      {
        id: "prog-c-functional",
        title: "Functional Programming",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Declarative Paradigms",
        phaseAlignment: "Phase I",
        syllabusTags: ["Programming Concepts", "Functional Programming", "Closures", "Streams"],
        definition:
          "**Functional Programming (FP)** is a declarative paradigm grounded in Alonzo Church's **lambda calculus** that constructs programs by composing **pure functions**, avoiding mutable state and observable side effects. Instead of describing *how* to step a loop counter, FP declares *what* data transformation connects input to output.",
        whyItExists:
          "Shared mutable state causes race conditions, temporal coupling, and hard-to-reproduce bugs in concurrent and distributed systems. Pure functions and immutable values guarantee predictable outputs, trivial unit testing, safe parallelism without locks, and algebraic optimizations (memoization, loop fusion, lazy evaluation).",
        howItWorks:
          "1. **Pure Functions & Referential Transparency**: A pure function depends solely on its arguments and mutates nothing outside itself. An expression is **referentially transparent** if it can be replaced anywhere by its evaluated value without changing program behavior (e.g., `square(4)` ↔ `16`, whereas `++counter` or `rand()` violates transparency).\n\n2. **Immutability & Persistent Data Structures**: Rather than mutating an array/list in place, FP produces a new version sharing unchanged nodes (**structural sharing**), keeping older snapshots valid.\n\n3. **First-Class & Higher-Order Functions (HOFs)**: Functions can be stored in variables, passed as arguments, and returned from other functions. The core HOF trio:\n   - **`map(f)`**: transforms every element (`[1,2,3]` → `[1,4,9]`).\n   - **`filter(p)`**: keeps elements matching predicate `p` (`[1,2,3,4]` → `[2,4]`).\n   - **`reduce` / `foldl` / `foldr`**: collapses a sequence into one value using an accumulator. Note associativity trap: `foldl (-) 0 [1,2,3] = (((0-1)-2)-3) = -6`, while `foldr (-) 0 [1,2,3] = 1-(2-(3-0)) = 2`!\n\n4. **Closures (Lexical Capture)**: A closure bundles a function body together with the **lexical environment** in which it was created:\n   - **Java lambdas**: can capture local variables only if they are `final` or **effectively final** (never reassigned after initialization) because Java copies their value rather than mutating stack slots across threads.\n   - **C++ lambdas**: explicit capture lists — `[=]` / `[x]` copies by value (frozen at lambda creation); `[&]` / `[&x]` captures by reference (sees later mutations, **dangling-reference UB** if the lambda outlives the local variable!).\n\n5. **Currying vs Partial Application**:\n   - **Currying** transforms an `n`-argument function `f(a, b, c)` into a chain of `n` single-argument functions `f(a)(b)(c)`.\n   - **Partial application** fixes *some* arguments of `f(a, b, c)` (e.g., fixing `a = 10`) to produce a smaller-arity function `g(b, c)`.\n\n6. **Eager (Strict) vs Lazy Evaluation**: Eager languages evaluate arguments before entering a function. Lazy evaluation (e.g., Haskell, Java **Streams**, Python generators) computes values **on demand** — Java Streams fuse `filter` and `map` vertically element-by-element so terminal ops like `findFirst()` short-circuit immediately!\n\n7. **Java 8+ Functional Interfaces**: Single Abstract Method (SAM) interfaces — `Function<T,R>`, `Predicate<T>`, `Consumer<T>`, `Supplier<T>`, `BiFunction`, `IntUnaryOperator` — marked with `@FunctionalInterface`.",
        keyDetails: [
          "**Referential transparency** holds if and only if an expression is free of observable side effects and hidden mutable inputs (no I/O, globals, clock, or randomness).",
          "**Java lambda capture rule**: Local variables captured by a lambda must be `final` or **effectively final** (instance/static fields are exempt because they live on the heap/class).",
          "**C++ lambda dangling-capture bug**: Returning a lambda that captures a local variable by reference `[&]` leaves a dangling reference after the enclosing function returns!",
          "**`foldl` ≠ `foldr` for non-associative operators**: On subtraction `-` with seed `0` and `[1,2,3]`, `foldl` gives `-6` and `foldr` gives `+2`.",
          "**Java Streams are lazy and single-use**: Intermediate ops (`filter`, `map`) do zero work until a terminal op (`collect`, `reduce`, `findFirst`) runs; reusing a consumed stream throws `IllegalStateException`.",
          "**Currying vs Partial Application**: Currying ALWAYS yields unary (`1-arg`) functions chained together; partial application can yield a multi-arg function.",
          "**Function composition**: `(g ∘ f)(x) = g(f(x))` — Java `f.andThen(g)` runs `f` then `g`, while `g.compose(f)` runs `f` then `g`!"
        ],
        workedExample: {
          title: "Lazy Vertical Execution of a Java Stream Pipeline",
          scenario:
            "Trace `Stream.of(1, 2, 3, 4, 5).filter(x -> { log(\"F\"+x); return x % 2 == 0; }).map(x -> { log(\"M\"+x); return x * 10; }).findFirst();`",
          expectedOutcome:
            "Unlike eager lists (which would run `filter` on all 5 elements first), Streams pull **one element at a time**: `1` logs `F1` (rejected); `2` logs `F2` (accepted) → `M2` (`20`) → `findFirst()` succeeds and **immediately stops**. Printed log: **`F1 F2 M2`** (elements 3, 4, 5 are never touched)."
        },
        visual: {
          title: "Declarative Lazy Stream Pipeline (Zero In-Place Mutation)",
          caption: "Data flows through pure stages; terminal `findFirst()` pulls items on demand and short-circuits.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "src",
                title: "Source Stream",
                subtitle: "Immutable Input",
                items: ["1, 2, 3, 4, 5, 6", "Does not mutate list"],
                tone: "neutral"
              },
              {
                id: "flt",
                title: "filter(even)",
                subtitle: "Predicate<Integer>",
                items: ["1 → drop", "2 → pass", "3..6 deferred"],
                tone: "accent"
              },
              {
                id: "map",
                title: "map(x -> x * x)",
                subtitle: "Function<Integer,Integer>",
                items: ["2 → 4 (pure)", "Stateless transform"],
                tone: "warn"
              },
              {
                id: "term",
                title: "reduce / findFirst",
                subtitle: "Terminal Operation",
                items: ["reduce(0,+): 4+16+36 = 56", "findFirst(): Optional[4]"],
                tone: "success"
              }
            ],
            links: [
              { from: "src", to: "flt", label: "pull" },
              { from: "flt", to: "map", label: "even" },
              { from: "map", to: "term", label: "x²" }
            ]
          },
          components: [
            { label: "Source", desc: "Read-only stream view; original collection stays untouched." },
            { label: "Intermediate Ops (filter, map)", desc: "Lazy recipes — no loop runs until a terminal op attaches." },
            { label: "Terminal Op (reduce, findFirst)", desc: "Triggers fused single-pass execution and produces the final value." }
          ],
          walkthroughSteps: [
            "Building filter() and map() stages only records pipeline metadata — zero elements are processed yet.",
            "Attaching reduce(0, +) pulls 1..6 through filter→map→sum in one pass yielding 4 + 16 + 36 = 56.",
            "Attaching findFirst() pulls only 1 (dropped) and 2 (mapped to 4), then halts immediately."
          ]
        },
        comparisonTable: {
          title: "Imperative vs Functional Programming",
          headers: ["Dimension", "Imperative (OOP / Procedural)", "Functional Programming"],
          rows: [
            ["Primary Focus", "How to compute (steps & control)", "What to compute (expressions)"],
            ["State & Data", "Mutable variables updated in place", "Immutable values & new snapshots"],
            ["Iteration Style", "for / while loops with index mutation", "Recursion, map / filter / reduce"],
            ["Side Effects", "Frequent (I/O, field writes)", "Isolated at edges; core is pure"],
            ["Concurrency", "Locks, mutexes, race-prone", "Lock-free safe for pure functions"],
            ["Core Languages", "C, C++, Java (traditional)", "Haskell, Erlang, Lisp, Scala, Java Streams"]
          ]
        },
        examples: [
          {
            title: "Java: Streams Pipeline, Effectively Final Closure & Currying",
            description: "Computes sum of squares of even numbers, applies a curried adder, and illustrates an effectively final captured variable.",
            language: "java",
            code: "import java.util.*;\nimport java.util.function.*;\n\npublic class FPDemo {\n    public static void main(String[] args) {\n        List<Integer> nums = List.of(1, 2, 3, 4, 5, 6);\n        int sumSqEven = nums.stream()\n            .filter(n -> n % 2 == 0)\n            .map(n -> n * n)\n            .reduce(0, Integer::sum);\n\n        int offset = 10; // effectively final\n        IntUnaryOperator addOffset = x -> x + offset;\n        // Currying: (a, b) -> a + b  transformed into  a -> (b -> a + b)\n        IntFunction<IntUnaryOperator> makeAdder = a -> b -> a + b;\n\n        System.out.println(\"sumSqEven=\" + sumSqEven);\n        System.out.println(\"closure=\" + addOffset.applyAsInt(5));\n        System.out.println(\"curried=\" + makeAdder.apply(10).applyAsInt(7));\n    }\n}",
            output: "sumSqEven=56\nclosure=15\ncurried=17"
          },
          {
            title: "C++: Lambdas With Value [=] vs Reference [&] Capture & accumulate",
            description: "Shows the exact behavioral difference when a captured local variable changes after lambda creation.",
            language: "cpp",
            code: "#include <iostream>\n#include <numeric>\n#include <vector>\n\nint main() {\n    int factor = 2;\n    auto byVal = [factor](int x) { return x * factor; };  // copies 2\n    auto byRef = [&factor](int x) { return x * factor; }; // aliases factor\n    factor = 5;\n    std::cout << \"byVal(3)=\" << byVal(3) << \" byRef(3)=\" << byRef(3) << \"\\n\";\n\n    std::vector<int> v{1, 2, 3, 4};\n    int total = std::accumulate(v.begin(), v.end(), 0);\n    std::cout << \"total=\" << total << \"\\n\";\n}",
            output: "byVal(3)=6 byRef(3)=15\ntotal=10"
          }
        ],
        prosCons: {
          advantages: [
            "Pure functions are trivial to test, cache (memoize), reason about, and parallelize safely.",
            "Higher-order pipelines (map/filter/reduce) eliminate off-by-one loop bugs and express intent clearly.",
            "Lazy evaluation enables infinite streams and short-circuiting without extra intermediate arrays."
          ],
          disadvantages: [
            "Naive immutable copying without persistent data structures incurs extra allocation and GC pressure.",
            "Deep recursion without TCO overflows the stack on strict runtimes such as the JVM.",
            "Debugging lazy thunks or heavy monad/composition chains can have a steeper learning curve."
          ],
          useCases: [
            "Data/ETL pipelines (Spark, Java Streams, SQL-like analytics transformations).",
            "Event sourcing, Redux/React immutable UI state, concurrent financial calculations.",
            "Distributed batch processing (MapReduce directly adapts FP `map` and `reduce`)."
          ]
        },
        examPoints: [
          "Java Stream pipelines execute **lazily and vertically** (element-by-element) — `findFirst()` short-circuits before processing remaining elements.",
          "Local variables captured by a Java lambda must be `final` or **effectively final**.",
          "C++ lambda `[=]` captures a snapshot copy (immutable unless `mutable`); `[&]` aliases the live variable (risking dangling refs if returned!).",
          "**Currying** turns `f(a, b, c)` into `f(a)(b)(c)`; **partial application** fixes k < n args returning a function of `n - k` args.",
          "`foldl (-) 0 [1,2,3] = -6` whereas `foldr (-) 0 [1,2,3] = 2` — left and right folds agree only for associative ops with identity."
        ],
        quickRevision: [
          {
            id: "prog-q-functional-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this Java Stream snippet print?",
            codeSnippet: {
              language: "java",
              code: "import java.util.stream.Stream;\nStream.of(1, 2, 3, 4, 5)\n    .filter(x -> { System.out.print(\"F\" + x + \" \"); return x % 2 == 0; })\n    .map(x -> { System.out.print(\"M\" + x + \" \"); return x * 10; })\n    .findFirst();"
            },
            options: [
              "F1 F2 F3 F4 F5 M2 M4",
              "F1 F2 M2",
              "F1 M1 F2 M2",
              "Nothing is printed until .get() is called"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: that would be eager horizontal execution; Java Streams fuse intermediate ops vertically and short-circuit on findFirst().",
              "Correct: 1 fails filter ('F1 '); 2 passes filter ('F2 '), enters map ('M2 '), satisfies findFirst(), and halts immediately.",
              "Wrong: 1 fails x % 2 == 0 so map never receives 1.",
              "Wrong: findFirst() itself is the terminal operation that triggers execution."
            ],
            answer: "F1 F2 M2",
            explanation: "Because Java Streams are lazy and process elements vertically, `findFirst()` stops the pipeline the instant the first matching element (`2`) emerges from `map()`."
          },
          {
            id: "prog-q-functional-2",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following expressions is **referentially transparent**?",
            options: [
              "`Math.random() + 1`",
              "`counter++` (where `counter` is a static field)",
              "`x * x + 2 * x + 1` (pure integer arithmetic on parameter `x`)",
              "`System.currentTimeMillis()`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: returns a different value on repeated calls, so it cannot be replaced by a constant result.",
              "Wrong: mutates external state and yields different values on consecutive evaluations.",
              "Correct: for any fixed `x` (without overflow side effects), it always evaluates to the same value with zero side effects.",
              "Wrong: depends on external system clock time."
            ],
            answer: "`x * x + 2 * x + 1` (pure integer arithmetic on parameter `x`)",
            explanation: "Referential transparency means an expression can always be substituted with its computed value without altering program semantics — a hallmark of pure functional code."
          },
          {
            id: "prog-q-functional-3",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this C++ program print?",
            codeSnippet: {
              language: "cpp",
              code: "#include <iostream>\nint main() {\n    int k = 3;\n    auto f1 = [k](int x) { return x + k; };\n    auto f2 = [&k](int x) { return x + k; };\n    k = 10;\n    std::cout << f1(2) << \" \" << f2(2);\n}"
            },
            options: ["5 5", "12 12", "5 12", "12 5"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: f2 captures k by reference, so it reads the updated value 10 (2+10 = 12).",
              "Wrong: f1 copies k = 3 at lambda creation time, so it does not see k = 10.",
              "Correct: f1 has copied snapshot k=3 (2+3=5); f2 aliases live k=10 (2+10=12).",
              "Wrong: capture semantics are reversed."
            ],
            answer: "5 12",
            explanation: "Explicit capture lists control closure semantics in C++: `[k]` copies by value when the lambda object is constructed, whereas `[&k]` stores a reference to `k`."
          },
          {
            id: "prog-q-functional-4",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does the Java snippet `int sum = 0; nums.forEach(n -> sum += n);` fail to compile?",
            options: [
              "forEach() does not accept a lambda expression",
              "Local variable `sum` referenced inside a lambda must be final or effectively final",
              "`+=` is disallowed inside Java lambdas",
              "Integer overflow cannot be detected inside streams"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Iterable.forEach accepts a Consumer<? super T>, which lambdas satisfy.",
              "Correct: Java forbids mutating captured local variables to avoid stack-frame lifetime and thread-safety issues; use `stream().mapToInt(...).sum()` or `reduce` instead.",
              "Wrong: `+=` is fine on local variables declared inside the lambda body itself or on heap fields.",
              "Wrong: Java integer arithmetic wraps silently and does not trigger compile errors."
            ],
            answer: "Local variable `sum` referenced inside a lambda must be final or effectively final",
            explanation: "Because Java captures local variables by value, mutating `sum` inside a lambda is banned. Replace imperative accumulation with `.reduce(0, Integer::sum)` or `.mapToInt(Integer::intValue).sum()`."
          },
          {
            id: "prog-q-functional-5",
            type: "Comparison",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Using left fold `foldl f z [a,b,c] = f(f(f(z,a),b),c)` and right fold `foldr f z [a,b,c] = f(a, f(b, f(c, z)))`, what are `foldl (-) 0 [1, 2, 3]` and `foldr (-) 0 [1, 2, 3]`?",
            options: [
              "foldl = -6, foldr = -6",
              "foldl = -6, foldr = 2",
              "foldl = 2, foldr = -6",
              "foldl = 0, foldr = 2"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: subtraction is NOT associative, so left and right folds produce different results.",
              "Correct: foldl computes (((0-1)-2)-3) = -6; foldr computes (1-(2-(3-0))) = 1-(2-3) = 1-(-1) = 2.",
              "Wrong: the two values are reversed.",
              "Wrong: (((0-1)-2)-3) = -6, not 0."
            ],
            answer: "foldl = -6, foldr = 2",
            explanation: "Left and right folds produce identical results only when the binary operator is associative with `z` as identity (e.g., `+` with `0`, `*` with `1`). Subtraction breaks both properties!"
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 7. Logic Programming
      // ----------------------------------------------------------------------
      {
        id: "prog-c-logic",
        title: "Logic Programming",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Declarative & Prolog",
        phaseAlignment: "Phase I",
        syllabusTags: ["Programming Concepts", "Logic Programming", "Prolog", "Unification"],
        definition:
          "**Logic Programming** is a declarative paradigm — famously summarized by Robert Kowalski as **`Algorithm = Logic + Control`** — where a program specifies *facts* and *logical rules* (the knowledge base), and an inference engine automatically derives answers to *queries* via **unification** and **SLD resolution with backtracking**.",
        whyItExists:
          "Problems involving symbolic reasoning, constraint satisfaction, expert systems, natural-language grammars, scheduling, and database querying (Datalog) are tedious to code as nested imperative loops. Logic programming separates domain rules from search mechanics, letting Prolog explore multiple derivations declaratively.",
        howItWorks:
          "1. **Prolog Syntax & Terms**:\n   - **Atoms** (constants): lowercase (`tom`, `delhi`) or single-quoted.\n   - **Variables**: start with Uppercase or `_` (`X`, `Parent`, anonymous `_` wildcard).\n   - **Compound terms (structures)**: functor + arity (`parent(tom, bob)` written `parent/2`).\n   - **Lists**: `[Head | Tail]` (e.g., `[1, 2, 3]` unifies with `[H|T]` where `H = 1, T = [2, 3]`).\n\n2. **Horn Clauses**: A **Horn clause** is a disjunction of literals containing **at most one positive literal**. Three kinds form all of pure Prolog:\n   - **Fact (unit clause)**: 1 positive, 0 negative literals — `parent(tom, bob).`\n   - **Rule (definite clause)**: 1 positive head, ≥1 negative body literals — `grandparent(X, Z) :- parent(X, Y), parent(Y, Z).` (meaning `∀X,Y,Z: (parent(X,Y) ∧ parent(Y,Z)) → grandparent(X,Z)`; `,` = AND, `;` = OR, `:-` = IF).\n   - **Goal / Query (headless clause)**: 0 positive literals — `?- grandparent(tom, Who).`\n\n3. **Unification (`=`) vs Arithmetic (`is`, `=:=`)**: **Unification** (Robinson's algorithm) finds the Most General Unifier (MGU) substitution making two terms structurally identical (e.g., `f(X, 2) = f(a, Y)` succeeds with `X = a, Y = 2`). Critical trap: `X = 2 + 3` binds `X` to the *unevaluated expression tree* `+(2, 3)` — it does **NOT** compute `5`! Use **`X is 2 + 3`** to evaluate arithmetic, and **`=:=`** to compare evaluated numbers.\n\n4. **SLD Resolution & Backtracking**: Prolog negates the query and tries to derive the empty clause (`□`, contradiction) using **SLD resolution** (Linear resolution for Definite clauses with a Selection rule). Its fixed search strategy is **depth-first search (DFS)** matching clauses **top-to-bottom** and subgoals **left-to-right**. When a subgoal fails — or when the user asks for another solution (`;`) — Prolog **backtracks** to the most recent choice point, undoing variable bindings.\n\n5. **Closed-World Assumption (CWA) & Negation as Failure (`\\+`)**: Anything *not* provable from the knowledge base is assumed **false** (`\\+ G` succeeds if proving `G` fails). Note: Prolog uses CWA, not classical open-world negation!\n\n6. **The Cut (`!`) Operator**: `!` always succeeds once and **freezes all choice points** created between the parent rule's head and the `!` — preventing backtracking into earlier subgoals or alternate clauses of that rule.\n   - **Green cut**: improves efficiency *without* changing the set of logical solutions.\n   - **Red cut**: alters declarative meaning (removing `!` produces wrong extra solutions!).\n\n7. **Left-Recursion Trap**: Because DFS explores top-to-bottom, left-to-right, writing `ancestor(X, Y) :- ancestor(X, Z), parent(Z, Y).` enters an **infinite recursion** (stack overflow) — always put the base case first and make the recursive call **right-recursive** (`parent(X, Z), ancestor(Z, Y)`).",
        keyDetails: [
          "**Horn clause rule**: A Horn clause has **at most ONE positive literal** (0 for queries, 1 for facts/rules).",
          "**`=` vs `is` vs `=:=`**: `X = 2 + 3` binds the term `2+3`; `X is 2 + 3` evaluates to `5`; `2 + 3 =:= 5` tests numeric equality (true); `2 + 3 = 5` is **false**!",
          "**Search order matters**: Prolog uses **unbounded DFS** (top-to-bottom, left-to-right), so it is *incomplete* on left-recursive rules even though resolution itself is sound.",
          "**Cut (`!`) traps**: `!` prunes sibling clauses of the current predicate AND earlier choice points before `!` in the same clause, while subgoals *to the right* of `!` can still backtrack!",
          "**Closed-World Assumption**: Failure to prove `P` implies `false` (`\\+ P` = Negation as Failure) — safe only for ground goals (no unbound variables).",
          "**Occurs check**: Standard Prolog omits the expensive occurs check during unification for speed, so `X = f(X)` may construct cyclic rational terms."
        ],
        workedExample: {
          title: "Backtracking & Cut (!) Execution Trace",
          scenario:
            "Given facts `p(1). p(2).` and `q(a). q(b).` and rule `pair(X, Y) :- p(X), !, q(Y).`, list all solutions to `?- pair(X, Y).` and compare against removing `!`.",
          expectedOutcome:
            "**With `!`**: `p(X)` picks `X = 1`; `!` succeeds and **prunes `p(2)`**; `q(Y)` yields `Y = a`, then backtracks (only *right* of `!`) to `Y = b`. Total solutions: **`(1, a), (1, b)`**.\n**Without `!`**: Backtracking also tries `p(2)`, yielding **4 solutions**: `(1, a), (1, b), (2, a), (2, b)`."
        },
        visual: {
          title: "SLD Resolution & Backtracking Tree (with Cut `!` Pruning)",
          caption: "DFS tries clauses top-to-bottom; the cut `!` locks p(1) and prunes the entire p(2) branch.",
          spec: {
            kind: "tree",
            viewBoxWidth: 640,
            viewBoxHeight: 270,
            nodes: [
              { id: "root", x: 320, y: 34, label: "?- pair(X, Y)", highlight: "accent" },
              { id: "p1", x: 185, y: 108, label: "p(1), !, q(Y)", sub: "X = 1 (locked)", highlight: "success" },
              { id: "p2", x: 465, y: 108, label: "p(2), !, q(Y)", sub: "PRUNED by !", highlight: "pruned" },
              { id: "q1", x: 110, y: 196, label: "q(a) → OK", sub: "(1, a)", highlight: "success" },
              { id: "q2", x: 260, y: 196, label: "q(b) → OK", sub: "(1, b)", highlight: "success" },
              { id: "q3", x: 410, y: 196, label: "q(a)", sub: "never tried", highlight: "pruned" },
              { id: "q4", x: 530, y: 196, label: "q(b)", sub: "never tried", highlight: "pruned" }
            ],
            edges: [
              { from: "root", to: "p1", label: "clause 1", highlight: true },
              { from: "root", to: "p2", label: "cut !", dashed: true },
              { from: "p1", to: "q1", label: "Y=a", highlight: true },
              { from: "p1", to: "q2", label: "backtrack", highlight: true },
              { from: "p2", to: "q3", dashed: true },
              { from: "p2", to: "q4", dashed: true }
            ]
          },
          components: [
            { label: "Goal Node ?- pair(X,Y)", desc: "Expands using the rule body p(X), !, q(Y)." },
            { label: "Green Branch (X = 1)", desc: "Subgoals to the RIGHT of `!` (q(a), q(b)) still backtrack normally." },
            { label: "Dashed Pruned Subtree", desc: "Once `!` fires, Prolog discards the choice point for p(2) completely." }
          ],
          walkthroughSteps: [
            "Match pair(X,Y) against rule body `p(X), !, q(Y)`.",
            "p(X) unifies with first fact p(1), leaving p(2) as an open choice point.",
            "Execute cut `!`: permanently discards choice point p(2) for this pair() call.",
            "q(Y) yields q(a) → (1, a), then backtracks inside q/1 to yield q(b) → (1, b), then stops."
          ]
        },
        comparisonTable: {
          title: "Imperative vs Functional vs Logic Programming",
          headers: ["Dimension", "Imperative", "Functional", "Logic (Prolog)"],
          rows: [
            ["Paradigm Family", "Imperative (How)", "Declarative (What)", "Declarative (What is true)"],
            ["Building Block", "Statements & loops", "Pure mathematical functions", "Facts, Horn rules & queries"],
            ["Execution Engine", "PC + mutable memory", "Expression reduction / β-eval", "Unification + SLD resolution"],
            ["Control Flow", "if / loops / calls", "Recursion / HOF composition", "DFS backtracking (+ cut `!`)"],
            ["State Mutation", "Central", "Avoided (immutable)", "None (logical vars bind once)"],
            ["Typical Strength", "Systems, OS, games", "Pipelines, concurrency, compilers", "AI planning, rules, Datalog"],
            ["Examples", "C, C++, Java (OOP)", "Haskell, Lisp, Erlang, Scala", "Prolog, Datalog, Mercury"]
          ]
        },
        examples: [
          {
            title: "Prolog: Facts, Rules, Right-Recursive Ancestor & Arithmetic Factorial",
            description: "Sample knowledge base showing relational queries, safe right recursion, and `is` evaluation.",
            language: "text",
            code: "% Facts (unit Horn clauses)\nparent(tom, bob).\nparent(bob, ann).\nparent(bob, pat).\n\n% Rules (definite Horn clauses: base case first, right-recursive!)\nancestor(X, Y) :- parent(X, Y).\nancestor(X, Y) :- parent(X, Z), ancestor(Z, Y).\n\n% Factorial using arithmetic evaluation 'is'\nfact(0, 1).\nfact(N, F) :- N > 0, N1 is N - 1, fact(N1, F1), F is N * F1.\n\n% Queries:\n% ?- ancestor(tom, W).\n% ?- fact(5, F).",
            output: "?- ancestor(tom, W).\nW = bob ;\nW = ann ;\nW = pat ;\nfalse.\n\n?- fact(5, F).\nF = 120."
          },
          {
            title: "Prolog: Unification (=) vs is vs =:= and Red Cut vs Green Cut",
            description: "Contrasts syntactic unification with arithmetic evaluation and shows why removing a red cut breaks declarative correctness.",
            language: "text",
            code: "% Unification vs Arithmetic Queries:\n% ?- X = 2 + 3.      --> X = 2+3  (unevaluated term!)\n% ?- X is 2 + 3.     --> X = 5    (evaluated number)\n% ?- 2 + 3 = 5.      --> false    (different structures)\n% ?- 2 + 3 =:= 5.    --> true     (equal numeric values)\n\n% RED CUT (removing ! lets max(5, 3, 3) wrongly succeed!)\nmax_red(X, Y, X) :- X >= Y, !.\nmax_red(_, Y, Y).\n\n% GREEN CUT (guard X < Y preserves logical meaning even without !)\nmax_green(X, Y, X) :- X >= Y, !.\nmax_green(X, Y, Y) :- X < Y.",
            output: "?- X = 2 + 3.    => X = 2+3\n?- X is 2 + 3.   => X = 5\n?- 2 + 3 =:= 5.  => true\n?- max_red(5, 3, 3).   => false (with !)\n?- max_green(5, 3, 3). => false (with or without !)"
          }
        ],
        prosCons: {
          advantages: [
            "Ultra-concise encoding of relational rules, grammars, type checkers, and constraint puzzles.",
            "Built-in backtracking eliminates writing manual search/DFS loops for combinatorial problems.",
            "Single relation can run bidirectionally (check membership, generate elements, or solve unknowns)."
          ],
          disadvantages: [
            "Naive DFS ordering causes non-termination on left-recursive rules and slow exponential backtracking.",
            "Impure features (cut `!`, `assert/retract`, `is`) break pure declarative symmetry.",
            "Poor fit for raw numeric arrays, mutable buffers, or low-level hardware I/O."
          ],
          useCases: [
            "Rule engines, compliance/regulatory policy checks, NLP parsing (DCGs), and theorem proving.",
            "Database recursive queries (Datalog — restricted Prolog without function symbols, guaranteed termination).",
            "Scheduling, timetable allocation, and symbolic AI / expert systems."
          ]
        },
        examPoints: [
          "Robert Kowalski's equation: **`Algorithm = Logic + Control`** (Prolog supplies Control via DFS SLD resolution).",
          "A **Horn clause** contains **at most ONE positive literal**: Fact (1 pos, 0 neg), Rule (1 pos, ≥1 neg), Query (0 pos, ≥1 neg).",
          "Classic Prolog trap: **`X = 2 + 3`** unifies to term `2+3`, **`X is 2 + 3`** evaluates to `5`, and **`=:=`** checks arithmetic equality.",
          "Variables in Prolog start with **Uppercase** or `_`; atoms/predicates start with **lowercase**.",
          "Left-recursive rule `a(X,Y) :- a(X,Z), b(Z,Y).` loops infinitely under Prolog's top-to-bottom DFS — put base case first and use right recursion!",
          "**Closed-World Assumption**: unprovable facts are treated as `false` (`\\+` = Negation as Failure). **Green cut** preserves answers; **Red cut** alters them."
        ],
        quickRevision: [
          {
            id: "prog-q-logic-1",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately defines a **Horn clause** in Logic Programming (Prolog)?",
            options: [
              "A clause containing at least two positive literals",
              "A disjunction of literals containing at most one positive literal",
              "A conjunction of predicates with no negated literals allowed",
              "Any first-order logic formula containing universal quantifiers only"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: clauses with two or more positive literals (e.g., `p ∨ q`) are non-Horn and require general resolution, not SLD resolution.",
              "Correct: Horn clauses allow 0 positive literals (goal/query) or 1 positive literal (fact if 0 negative, rule if ≥1 negative).",
              "Wrong: rules (`Head :- B1, B2`) logically equal `Head ∨ ¬B1 ∨ ¬B2`, which is a disjunction containing negated body literals.",
              "Wrong: Horn clauses are specifically restricted disjunctions enabling efficient SLD resolution."
            ],
            answer: "A disjunction of literals containing at most one positive literal",
            explanation: "In clausal form, `H :- B1, B2` means `H ∨ ¬B1 ∨ ¬B2` (1 positive literal). A query `?- G1, G2.` means `¬G1 ∨ ¬G2` (0 positive literals). Both satisfy the Horn-clause limit."
          },
          {
            id: "prog-q-logic-2",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What are the outcomes of the three Prolog queries (1) `?- X = 2 + 3.`, (2) `?- X is 2 + 3.`, and (3) `?- 2 + 3 = 5.`?",
            options: [
              "(1) X = 5, (2) X = 5, (3) true",
              "(1) X = 2+3, (2) X = 5, (3) false",
              "(1) X = 2+3, (2) true, (3) true",
              "(1) error, (2) X = 5, (3) false"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `=` performs syntactic unification, NOT arithmetic evaluation.",
              "Correct: `=` binds X to the compound term `+(2,3)`, `is` evaluates the RHS to 5, and `2+3` fails to unify structurally with atom/integer `5`.",
              "Wrong: `is` binds X to 5 (not boolean true), and `2+3 = 5` fails unification.",
              "Wrong: `X = 2 + 3` is perfectly valid Prolog term unification."
            ],
            answer: "(1) X = 2+3, (2) X = 5, (3) false",
            explanation: "In Prolog, `=` unifies structure, `is` evaluates arithmetic on its right-hand side and unifies the result with the left, and `=:=` checks numeric equality (`2 + 3 =:= 5` is `true`)."
          },
          {
            id: "prog-q-logic-3",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `p(1). p(2). q(a). q(b).` and `pair(X, Y) :- p(X), !, q(Y).`, which solutions does `?- pair(X, Y).` return upon asking for all answers?",
            options: [
              "(1, a) only",
              "(1, a) and (1, b)",
              "(1, a) and (2, a)",
              "(1, a), (1, b), (2, a), and (2, b)"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `!` only freezes choice points to its LEFT (p(X)), so q(Y) to its right still backtracks to q(b).",
              "Correct: `!` commits X = 1 (pruning p(2)), while q(Y) yields both a and b.",
              "Wrong: p(2) is pruned by the cut `!`, so X = 2 is never tried.",
              "Wrong: all 4 pairs appear only when the cut `!` is removed."
            ],
            answer: "(1, a) and (1, b)",
            explanation: "The cut `!` discards choice points created inside `pair/2` *before* the cut (`p(2)`), leaving subgoals *after* the cut (`q(Y)`) free to backtrack normally."
          },
          {
            id: "prog-q-logic-4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A student writes `ancestor(X, Y) :- ancestor(X, Z), parent(Z, Y).` as the first clause of `ancestor/2`, followed by `ancestor(X, Y) :- parent(X, Y).`. Querying `?- ancestor(tom, pat).` crashes with stack overflow. Why?",
            options: [
              "Prolog forbids recursion in rules",
              "Top-to-bottom, left-to-right DFS immediately recurses on the left-recursive clause without reaching the base fact",
              "Variable `Z` must be lowercase",
              "Comma `,` denotes logical OR instead of AND"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Prolog relies heavily on recursion for list and graph rules.",
              "Correct: DFS always expands clause 1, subgoal 1 (`ancestor(X, Z)`), recursing infinitely before ever consulting the base clause.",
              "Wrong: uppercase `Z` is required for Prolog variables.",
              "Wrong: `,` is logical AND; `;` is logical OR."
            ],
            answer: "Top-to-bottom, left-to-right DFS immediately recurses on the left-recursive clause without reaching the base fact",
            explanation: "Fix both clause and goal order: place base clause `ancestor(X, Y) :- parent(X, Y).` first, then right-recursive `ancestor(X, Y) :- parent(X, Z), ancestor(Z, Y).`."
          },
          {
            id: "prog-q-logic-5",
            type: "Assertion-Reasoning",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Under Prolog's Closed-World Assumption (CWA), if `flight(mumbai, mars)` cannot be proved from the knowledge base, `\\+ flight(mumbai, mars)` evaluates to `true`.\nReason (R): Prolog implements Negation as Failure — anything not derivable from known facts and rules is assumed false.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is not the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: CWA treats missing/unprovable facts as false, and `\\+` (Negation as Failure) operationalizes exactly that rule.",
              "Wrong: R directly explains why A holds.",
              "Wrong: Negation as Failure is the exact mechanism behind `\\+` in Prolog.",
              "Wrong: both A and R are true."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A",
            explanation: "Unlike classical logic (open-world, where unprovable means *unknown*), Prolog assumes the knowledge base is complete (CWA), so failure to prove `G` makes `\\+ G` succeed."
          }
        ]
      }
    ]
  },
  // ============================================================================
  // MODULE 3: Object-Oriented Programming & Exceptions (5 concepts)
  // ============================================================================
  {
    id: "prog-t-oop",
    title: "3. Object-Oriented Programming & Exceptions",
    moduleId: "prog-mod-oop",
    moduleTitle: "Module 3 · Object-Oriented Programming & Exceptions",
    summary:
      "Core Phase II OOP mastery: the four pillars and design principles, inheritance hierarchies and the diamond problem, class/object memory layouts and access control, constructors/destructors and copy semantics, and robust exception handling with RAII and try-with-resources.",
    concepts: [
      // ----------------------------------------------------------------------
      // 8. Object-Oriented Programming (Pillars & Design)
      // ----------------------------------------------------------------------
      {
        id: "prog-c-oop",
        title: "Object-Oriented Programming (Pillars & Design)",
        difficulty: "Beginner",
        estimatedReadMins: 11,
        subtopic: "OOP Foundations",
        phaseAlignment: "Both",
        syllabusTags: ["Programming Concepts", "OOP", "Polymorphism", "Abstract Class", "Interface"],
        definition:
          "**Object-Oriented Programming (OOP)** structures software around **objects** that combine state (fields/attributes) and behavior (methods) behind well-defined contracts. Its four pillars are **Encapsulation**, **Abstraction**, **Inheritance**, and **Polymorphism**.",
        whyItExists:
          "As programs grow past tens of thousands of lines, procedural code separates global data structures from functions, allowing any routine to corrupt invariants. OOP co-locates data with the logic enforcing its rules, hides implementation churn behind stable interfaces, and allows new variants to plug in without rewriting existing callers.",
        howItWorks:
          "1. **Encapsulation (Information Hiding & Invariant Protection)**: Bundles data and the methods operating on it inside a class while restricting direct external mutation via access specifiers (`private`, `protected`). Example: `balance` is `private`, mutated only through `debit(amt)` which rejects overdrafts.\n\n2. **Abstraction (Essential Contract vs Implementation Detail)**: Exposes *what* an object does while hiding *how* it works internally. Achieved via **abstract classes**, **interfaces**, and clean public APIs. **Classic trap**: *Encapsulation* is the mechanism that hides internal state (wrapping & access control); *Abstraction* is the design-level view exposing only essential operations.\n\n3. **Inheritance (`IS-A` Reuse & Subtyping)**: A derived class acquires and extends the contract/behavior of a base class (e.g., `EquityOrder extends Order`).\n\n4. **Polymorphism (\"Many Forms\")**:\n   - **Compile-time (static / ad-hoc)**: method overloading & **operator overloading** (supported in **C++**, intentionally **omitted in Java** except `+` string concatenation).\n   - **Runtime (dynamic / subtype)**: method overriding resolved via dynamic dispatch (`virtual` in C++, `invokevirtual` in Java).\n   - **Parametric polymorphism**: C++ templates (compile-time monomorphization) and Java generics (compile-time type erasure).\n\n5. **Relationships Between Classes**:\n   - **Association**: general \"uses/knows\" link.\n   - **Aggregation (`HAS-A`, weak)**: container holds parts with *independent* lifecycles (e.g., `Department` and `Professor`).\n   - **Composition (`PART-OF`, strong)**: owner controls parts' *dependent* lifecycles (e.g., `Order` and `LineItem`, `House` and `Room`).\n\n6. **Cohesion & Coupling (Good OOP Design)**: Aim for **High Cohesion** (each class has one focused responsibility) and **Low Coupling** (classes depend on minimal abstract interfaces, not concrete internals).\n\n7. **Abstract Classes vs Interfaces**:\n   - **Java**: Abstract class holds mutable instance fields, constructors, and single-inheritance hierarchy; Interface defines a capability contract (implicitly `public static final` constants; Java 8+ `default`/`static` methods; Java 9+ `private` helper methods; **multiple inheritance of interfaces allowed**, no constructors!).\n   - **C++**: No `interface` keyword — an **abstract class** declares at least one **pure virtual function (`virtual double area() const = 0;`)** and cannot be instantiated. A class containing *only* pure virtual functions acts as an interface.",
        keyDetails: [
          "**Encapsulation vs Abstraction**: Encapsulation *protects/hides data & code* inside a unit (access modifiers); Abstraction *simplifies complexity* by exposing only essential contracts (interfaces/abstract classes).",
          "**C++ supports operator overloading; Java does NOT** (user-defined classes cannot overload `+`, `==`, `[]` in Java — only built-in `+` concatenates `String`).",
          "**Abstract classes cannot be instantiated directly**, yet they **can have constructors** (invoked via `super()` when instantiating a concrete subclass)!",
          "**Java interface fields** are implicitly `public static final`, and abstract methods are implicitly `public abstract` — even if you omit the keywords.",
          "**Pure virtual function in C++** (`= 0`): any subclass that fails to override ALL inherited pure virtual functions remains abstract itself.",
          "**Aggregation vs Composition**: Destroying the container *destroys* owned parts in Composition (strong ownership), whereas parts *survive* in Aggregation (weak link).",
          "**Parametric polymorphism difference**: C++ templates generate specialized code per type (reified, works with primitives); Java generics use **type erasure** to `Object`/bounds (no `new T()`, no `List<int>`)."
        ],
        workedExample: {
          title: "Polymorphic Order Fee Calculation Without `if-else` Chains",
          scenario:
            "A trading system holds an array `Order[] orders = { new EquityOrder(10000), new DerivativeOrder(10000) }`, where `EquityOrder` charges `0.1%` and `DerivativeOrder` charges `0.05%`.",
          expectedOutcome:
            "Looping `for (Order o : orders) o.fee();` dispatches polymorphically: `EquityOrder` returns **`10.0`**, `DerivativeOrder` returns **`5.0`**. Adding a future `BondOrder` requires zero edits to the billing loop (Open/Closed Principle)."
        },
        visual: {
          title: "The Four OOP Pillars Mapped to a Trading System",
          caption: "Abstraction defines the contract, Encapsulation protects state, Inheritance shares structure, and Polymorphism dispatches behavior.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "ifc",
                title: "Abstraction",
                subtitle: "interface RiskCheckable",
                items: ["boolean isWithinLimit()", "Hides margin formula"],
                tone: "accent"
              },
              {
                id: "abs",
                title: "Encapsulation",
                subtitle: "abstract class Order",
                items: ["private double amount", "public getAmount() + guard", "abstract double fee()"],
                tone: "warn"
              },
              {
                id: "sub",
                title: "Inheritance",
                subtitle: "EquityOrder / DerivativeOrder",
                items: ["extends Order (IS-A)", "implements RiskCheckable"],
                tone: "neutral"
              },
              {
                id: "poly",
                title: "Polymorphism",
                subtitle: "Order o = new ...",
                items: ["o.fee() → 10.0 or 5.0", "High cohesion, low coupling"],
                tone: "success"
              }
            ],
            links: [
              { from: "ifc", to: "abs", label: "contract" },
              { from: "abs", to: "sub", label: "extends" },
              { from: "sub", to: "poly", label: "dispatch" }
            ]
          },
          components: [
            { label: "Abstraction (interface)", desc: "Exposes only essential capability without concrete state." },
            { label: "Encapsulation (private fields)", desc: "Prevents negative or unvalidated order amounts from external code." },
            { label: "Polymorphism (Order[])", desc: "Billing loop depends only on the abstract type — low coupling." }
          ],
          walkthroughSteps: [
            "Define `RiskCheckable` contract (Abstraction) to decouple risk checks from order types.",
            "Keep `amount` private inside `Order` with constructor validation (Encapsulation).",
            "Specialize `EquityOrder` and `DerivativeOrder` via `extends` (Inheritance).",
            "Process mixed orders via a single `Order[]` loop invoking `o.fee()` (Runtime Polymorphism)."
          ]
        },
        comparisonTable: {
          title: "Abstract Class vs Interface (Java 8+/9+ & C++ Note)",
          headers: ["Feature", "Java Abstract Class", "Java Interface", "C++ Abstract Class"],
          rows: [
            ["Instantiation", "No", "No", "No (has ≥1 `= 0` method)"],
            ["Multiple Inheritance", "No (single `extends`)", "Yes (multiple `implements`)", "Yes (multiple base classes)"],
            ["Constructors", "Yes (for subclass `super()`)", "No", "Yes (for derived init)"],
            ["Instance Fields", "Yes (any visibility)", "No (only `public static final`)", "Yes (any visibility)"],
            ["Concrete Methods", "Yes (any modifier)", "`default`, `static`, `private` (9+)", "Yes (non-pure virtual/normal)"],
            ["Best Fit", "Shared state + IS-A base", "Cross-cutting CAN-DO contract", "Both (pure-virtual = interface)"]
          ]
        },
        examples: [
          {
            title: "Java: All Four OOP Pillars in a Brokerage Order Model",
            description: "Combines interface abstraction, encapsulated abstract base state, inheritance, and runtime polymorphism.",
            language: "java",
            code: "interface RiskCheckable {\n    boolean isWithinLimit();\n}\nabstract class Order implements RiskCheckable {\n    private final double amount; // encapsulated immutable state\n    Order(double amount) {\n        if (amount <= 0) throw new IllegalArgumentException(\"Positive only\");\n        this.amount = amount;\n    }\n    public double getAmount() { return amount; }\n    public boolean isWithinLimit() { return amount <= 1_000_000; }\n    abstract double fee();\n}\nclass EquityOrder extends Order {\n    EquityOrder(double amt) { super(amt); }\n    @Override double fee() { return getAmount() * 0.001; }\n}\nclass DerivativeOrder extends Order {\n    DerivativeOrder(double amt) { super(amt); }\n    @Override double fee() { return getAmount() * 0.0005; }\n}\npublic class OopDemo {\n    public static void main(String[] args) {\n        Order[] book = { new EquityOrder(10000), new DerivativeOrder(10000) };\n        for (Order o : book) {\n            System.out.println(o.getClass().getSimpleName() + \" fee=\" + o.fee() + \" ok=\" + o.isWithinLimit());\n        }\n    }\n}",
            output: "EquityOrder fee=10.0 ok=true\nDerivativeOrder fee=5.0 ok=true"
          },
          {
            title: "C++: Pure Virtual Interface Class & Operator Overloading",
            description: "Demonstrates abstract base class with pure virtual `= 0` and compile-time ad-hoc polymorphism via `operator+`.",
            language: "cpp",
            code: "#include <iostream>\nstruct Shape {\n    virtual double area() const = 0; // pure virtual\n    virtual ~Shape() = default;\n};\nstruct Rect : Shape {\n    double w, h;\n    Rect(double w, double h) : w(w), h(h) {}\n    double area() const override { return w * h; }\n};\nstruct Vec2 {\n    int x, y;\n    Vec2 operator+(const Vec2& o) const { return {x + o.x, y + o.y}; }\n};\nint main() {\n    Rect r(4, 5);\n    const Shape& s = r;\n    Vec2 c = Vec2{1, 2} + Vec2{3, 4};\n    std::cout << \"area=\" << s.area() << \" vec=(\" << c.x << \",\" << c.y << \")\\n\";\n}",
            output: "area=20 vec=(4,6)"
          }
        ],
        prosCons: {
          advantages: [
            "Encapsulation guards invariants and shrinks the blast radius of internal refactors.",
            "Polymorphism eliminates brittle `switch(type)` branches across large codebases.",
            "Abstract contracts enable unit testing with mocks/stubs and parallel team development."
          ],
          disadvantages: [
            "Over-engineering simple data scripts with deep class hierarchies adds boilerplate and indirection.",
            "Excessive mutable state hidden inside interconnected objects complicates concurrency and reasoning."
          ],
          useCases: [
            "Domain modeling in banking/trading platforms, UI toolkits, plugin architectures, and game entities.",
            "Design patterns (Strategy, Observer, Factory, Decorator) built on interfaces and composition."
          ]
        },
        examPoints: [
          "Encapsulation = **how** (wrapping data + access control); Abstraction = **what** (hiding complexity behind essential contracts).",
          "Desirable software modularity target: **High Cohesion, Low Coupling** (NEVER the reverse!).",
          "Java abstract classes can have constructors; Java interfaces **cannot** have constructors or mutable instance fields.",
          "Polymorphism triad: **Ad-hoc** (overloading), **Subtype** (overriding + virtual dispatch), **Parametric** (C++ templates / Java generics).",
          "Aggregation = weak HAS-A (independent lifetime); Composition = strong PART-OF (dependent lifetime)."
        ],
        quickRevision: [
          {
            id: "prog-q-oop-1",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement best distinguishes **Encapsulation** from **Abstraction**?",
            options: [
              "Encapsulation uses inheritance; abstraction uses loops",
              "Encapsulation bundles data and methods while restricting direct access; abstraction exposes only essential behavior and hides implementation details",
              "Encapsulation applies only to C++; abstraction applies only to Java",
              "They are exact synonyms with no conceptual difference"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: neither pillar requires loops or inheritance.",
              "Correct: encapsulation is the protective bundling/information-hiding mechanism (private fields + validated getters/setters), while abstraction focuses on essential contracts (interfaces/abstract classes).",
              "Wrong: both apply across all OOP languages.",
              "Wrong: competitive exams explicitly test the distinction between data-hiding bundling vs essential-contract simplification."
            ],
            answer: "Encapsulation bundles data and methods while restricting direct access; abstraction exposes only essential behavior and hides implementation details",
            explanation: "A `private balance` guarded by `withdraw()` exemplifies encapsulation; a `PaymentGateway.charge()` interface hiding card-network HTTP calls exemplifies abstraction."
          },
          {
            id: "prog-q-oop-2",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In modern Java (Java 8/9+), which statement about an **interface** versus an **abstract class** is TRUE?",
            options: [
              "An interface can declare constructors to initialize instance fields",
              "An abstract class can extend multiple classes simultaneously",
              "An interface cannot have constructors or mutable instance fields, yet may contain `default`, `static`, and `private` methods",
              "An abstract class cannot contain any concrete (implemented) methods"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: interfaces have no constructors and all fields are implicitly `public static final` constants.",
              "Wrong: Java forbids multiple class inheritance (only multiple interface implementation is allowed).",
              "Correct: Java 8 added `default` and `static` methods; Java 9 added `private` helper methods; constructors and mutable instance state remain exclusive to classes.",
              "Wrong: abstract classes freely mix concrete and abstract methods."
            ],
            answer: "An interface cannot have constructors or mutable instance fields, yet may contain `default`, `static`, and `private` methods",
            explanation: "Interfaces define stateless contracts (constants + abstract/default/static/private methods), while abstract classes hold shared mutable state and constructors."
          },
          {
            id: "prog-q-oop-3",
            type: "Scenario",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Classify these two UML relationships: (1) `University` and `Professor` (a professor exists independently if a university closes), and (2) `Order` and `OrderLineItem` (line items have no independent existence if the order is deleted).",
            options: [
              "(1) Composition, (2) Aggregation",
              "(1) Aggregation, (2) Composition",
              "(1) Inheritance, (2) Polymorphism",
              "(1) Composition, (2) Inheritance"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: ownership strengths are reversed.",
              "Correct: weak HAS-A with independent lifetime is Aggregation; strong PART-OF with dependent lifecycle is Composition.",
              "Wrong: neither is an IS-A inheritance relationship.",
              "Wrong: an OrderLineItem is not a subtype of Order."
            ],
            answer: "(1) Aggregation, (2) Composition",
            explanation: "Test lifecycle dependency: if deleting the parent logically deletes the child, it is **Composition** (filled diamond in UML); otherwise it is **Aggregation** (hollow diamond)."
          },
          {
            id: "prog-q-oop-4",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Good object-oriented architecture strives for **high cohesion** and **low coupling**.\nReason (R): High cohesion keeps related logic focused inside a single module, while low coupling minimizes ripple effects when another module changes.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is not the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: both statements accurately reflect classic software-design modularity goals, and R directly explains A.",
              "Wrong: R gives the exact reason why high cohesion and low coupling reduce maintenance cost.",
              "Wrong: R is true.",
              "Wrong: A is true (low cohesion and high coupling characterize brittle spaghetti code)."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A",
            explanation: "High cohesion (Single Responsibility) makes classes understandable and reusable; low coupling (depending on interfaces) isolates change."
          },
          {
            id: "prog-q-oop-5",
            type: "Technical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Match the mechanism to its polymorphism category: (i) C++ `operator+`, (ii) Java `@Override` dynamic dispatch, (iii) C++ `template<typename T>` / Java Generics `<T>`.",
            options: [
              "(i) Parametric, (ii) Ad-hoc, (iii) Subtype",
              "(i) Ad-hoc (compile-time), (ii) Subtype (runtime), (iii) Parametric",
              "(i) Subtype, (ii) Parametric, (iii) Ad-hoc",
              "(i) Ad-hoc, (ii) Ad-hoc, (iii) Runtime"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: templates/generics are parametric, not operator overloading.",
              "Correct: overloading = ad-hoc (compile-time); overriding = subtype (runtime); generics/templates = parametric polymorphism.",
              "Wrong: all three mappings are permuted.",
              "Wrong: overriding is subtype/runtime polymorphism, not ad-hoc."
            ],
            answer: "(i) Ad-hoc (compile-time), (ii) Subtype (runtime), (iii) Parametric",
            explanation: "Cardelli–Wegner's classic taxonomy distinguishes ad-hoc (overloading), subtype/inclusion (inheritance + overriding), and parametric (generics/templates)."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 9. Inheritance
      // ----------------------------------------------------------------------
      {
        id: "prog-c-inheritance",
        title: "Inheritance",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "Hierarchies & Diamond Problem",
        phaseAlignment: "Both",
        syllabusTags: ["Programming Concepts", "Inheritance", "Diamond Problem", "LSP"],
        definition:
          "**Inheritance** lets a derived class (subclass) reuse, specialize, and subtype an existing base class (superclass) in an **`IS-A`** relationship. It supports single, multilevel, hierarchical, multiple (C++ classes / Java interfaces), and hybrid hierarchies.",
        whyItExists:
          "Inheritance eliminates duplicated base logic across related domain types and enables **subtype polymorphism** — letting client code treat specialized objects uniformly through a base reference or interface.",
        howItWorks:
          "1. **Five Inheritance Topologies**: Single (`A → B`), Multilevel (`A → B → C`), Hierarchical (`A → B, A → C`), Multiple (`A, B → C` — allowed for classes in C++, forbidden for classes in Java to avoid state ambiguity), and Hybrid (combination such as the Diamond).\n\n2. **C++ Inheritance Access Modes Matrix**: Inheritance visibility caps the maximum accessibility inherited from the base (`private` members of Base are **never directly accessible** in Derived in any mode!):\n   - `public` inheritance: `public → public`, `protected → protected`.\n   - `protected` inheritance: `public → protected`, `protected → protected`.\n   - `private` inheritance (default for `class`): `public → private`, `protected → private`.\n\n3. **The Diamond Problem & Resolution**:\n   - Hierarchy: `A` ← `B`, `A` ← `C`, and `D` inherits from both `B` and `C`.\n   - **In C++ (without `virtual`)**: `D` embeds **two separate `A` subobjects** (one via `B`, one via `C`), doubling base memory and making `d.x` **ambiguous** at compile time!\n   - **C++ Fix — Virtual Inheritance**: Declare `class B : virtual public A` and `class C : virtual public A`. Now `D` shares **one single `A` subobject**, and the **most-derived class `D` is responsible for calling `A`'s constructor directly** (intermediate calls from `B`/`C` to `A` are skipped!).\n   - **In Java**: Multiple *class* inheritance is prohibited. If two **interfaces** supply conflicting `default` methods with the same signature, the implementing class **fails to compile** unless it explicitly overrides the method (optionally delegating via `InterfaceName.super.method()`!).\n\n4. **Constructor & Destructor Ordering**:\n   - **Construction**: Virtual bases (once, leftmost DFS) → Non-virtual direct bases (left-to-right declaration order) → Member objects (declaration order) → Derived body.\n   - **Destruction**: **Exact reverse order** (`~D → ~members → ~C → ~B → ~A`).\n\n5. **Overriding Rules (Java & C++)**: Same name and parameter list; **covariant return types** allowed (subclass ref return); Java **forbids narrowing access visibility** (e.g., `public` → `protected` fails) and **forbids throwing broader checked exceptions**; `private`, `static`, `final` methods cannot be overridden. Always annotate `@Override` (Java) or `override` (C++) to catch accidental overloading typos!\n\n6. **Liskov Substitution Principle (LSP) & Composition**: Subtypes must be safely substitutable for their base without breaking caller expectations. Classic violation: `Square extends Rectangle` — calling `r.setWidth(5); r.setHeight(4);` fails `assert r.area() == 20;` on a `Square`! When reuse does not obey strict `IS-A`, **favor composition over inheritance**.",
        keyDetails: [
          "**Private members are NOT directly accessible** inside a derived class — even under `public` inheritance (though they still occupy memory inside the derived object!).",
          "**C++ default inheritance mode**: `class D : B` defaults to **`private`** inheritance; `struct D : B` defaults to **`public`** inheritance!",
          "**Java default interface diamond conflict**: Implementing two interfaces with identical `default` methods is a **compile error** until the class overrides the method explicitly (`I1.super.foo()`).",
          "**Virtual base initialization rule (C++)**: With `virtual public A`, the **most-derived class (`D`)** initializes `A` once — *before* `B` and `C` constructors run.",
          "**Never narrow visibility or widen checked exceptions** when overriding a Java method.",
          "**C++ `final` class/method & Java `final` class/method**: Prevent further subclassing or overriding (`sealed` in Java 17+ restricts permitted subclasses explicitly).",
          "**LSP trap**: Behavioral `IS-A` matters more than geometric/English labels (`Square` breaks mutable `Rectangle` invariants)."
        ],
        workedExample: {
          title: "Tracing Constructor & Destructor Order in C++ Virtual Inheritance",
          scenario:
            "`struct A` prints `A`/`~A`; `struct B : virtual public A` prints `B`/`~B`; `struct C : virtual public A` prints `C`/`~C`; `struct D : public B, public C` prints `D`/`~D`. Execute `{ D d; }`.",
          expectedOutcome:
            "Output is **`A B C D ~D ~C ~B ~A`**. `A` is constructed **exactly once** before `B` and `C` (because `A` is a virtual base); `B` precedes `C` (declaration order in `D : B, C`); destruction runs in strict reverse order."
        },
        visual: {
          title: "The Diamond Problem & C++ Virtual Inheritance",
          caption: "Without `virtual`, D contains two copies of A (ambiguous); with `virtual public A`, B and C share one A subobject.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 580,
            viewBoxHeight: 270,
            nodes: [
              { id: "A", x: 290, y: 40, label: "Base A", sub: "1 shared subobject", highlight: "success" },
              { id: "B", x: 145, y: 135, label: "class B", sub: "virtual public A", highlight: "accent" },
              { id: "C", x: 435, y: 135, label: "class C", sub: "virtual public A", highlight: "accent" },
              { id: "D", x: 290, y: 230, label: "class D", sub: "public B, public C", highlight: "warn" }
            ],
            edges: [
              { from: "A", to: "B", weight: "virtual", dashed: true, highlight: true },
              { from: "A", to: "C", weight: "virtual", dashed: true, highlight: true },
              { from: "B", to: "D", weight: "inherits" },
              { from: "C", to: "D", weight: "inherits" }
            ]
          },
          components: [
            { label: "Base A (Top)", desc: "Duplicated twice without `virtual`, causing ambiguity on `d.val` and wasted memory." },
            { label: "Dashed `virtual` Edges", desc: "Tell the compiler to store vbptr offsets so B and C point to a single shared A subobject." },
            { label: "Derived D (Bottom)", desc: "Most-derived class directly constructs virtual base A first, then B, C, and D." }
          ],
          walkthroughSteps: [
            "Without `virtual`, `D d; d.val;` fails to compile (`request for member 'val' is ambiguous`).",
            "Adding `virtual public A` to both B and C merges the two A copies into one shared base inside D.",
            "Constructing D runs A() once → B() → C() → D(); destruction reverses: ~D → ~C → ~B → ~A."
          ]
        },
        comparisonTable: {
          title: "C++ Inheritance Access Visibility Matrix",
          headers: ["Member in Base", "public Inheritance", "protected Inheritance", "private Inheritance"],
          rows: [
            ["`public` in Base", "`public` in Derived", "`protected` in Derived", "`private` in Derived"],
            ["`protected` in Base", "`protected` in Derived", "`protected` in Derived", "`private` in Derived"],
            ["`private` in Base", "Inaccessible directly", "Inaccessible directly", "Inaccessible directly"],
            ["Subclass of Derived sees `Base::protected`?", "Yes", "Yes", "NO (now private in Derived)"],
            ["External caller sees `Base::public`?", "Yes", "NO", "NO"]
          ]
        },
        examples: [
          {
            title: "C++: Solving the Diamond Problem with Virtual Inheritance",
            description: "Confirms a single `A` subobject (`d.id` unambiguous) and prints the exact construction/destruction sequence.",
            language: "cpp",
            code: "#include <iostream>\nstruct A {\n    int id;\n    A(int i = 0) : id(i) { std::cout << \"A \"; }\n    virtual ~A() { std::cout << \"~A \"; }\n};\nstruct B : virtual public A { B() { std::cout << \"B \"; } ~B() override { std::cout << \"~B \"; } };\nstruct C : virtual public A { C() { std::cout << \"C \"; } ~C() override { std::cout << \"~C \"; } };\nstruct D : public B, public C {\n    D() : A(42) { std::cout << \"D \"; } // most-derived initializes virtual base A\n    ~D() override { std::cout << \"~D \"; }\n};\nint main() {\n    { D d; std::cout << \"[id=\" << d.id << \"] \"; }\n    std::cout << \"\\n\";\n}",
            output: "A B C D [id=42] ~D ~C ~B ~A"
          },
          {
            title: "Java: Conflicting Default Interface Methods & Covariant Return Type",
            description: "Resolves diamond ambiguity explicitly with `InterfaceName.super.method()` and narrows return type safely.",
            language: "java",
            code: "interface AuditLog { default String tag() { return \"AUDIT\"; } }\ninterface SecLog   { default String tag() { return \"SEC\"; } }\n\nclass BaseFactory { Object create() { return \"base\"; } }\nclass TradeApp extends BaseFactory implements AuditLog, SecLog {\n    @Override public String tag() {\n        return AuditLog.super.tag() + \"+\" + SecLog.super.tag();\n    }\n    @Override String create() { return \"trade\"; } // covariant: String is a subtype of Object\n}\npublic class InheritDemo {\n    public static void main(String[] args) {\n        TradeApp app = new TradeApp();\n        System.out.println(app.tag() + \" | \" + app.create());\n    }\n}",
            output: "AUDIT+SEC | trade"
          }
        ],
        prosCons: {
          advantages: [
            "Reuses validated base logic and enables polymorphic collections/APIs.",
            "Virtual inheritance (C++) and single-class + multi-interface design (Java) cleanly eliminate duplicate base state."
          ],
          disadvantages: [
            "Deep inheritance hierarchies create the **fragile base class problem** (base changes silently break subclasses).",
            "Overusing inheritance for mere code reuse violates Liskov Substitution and tightly couples subclasses to parent internals."
          ],
          useCases: [
            "Use inheritance only for true behavioral `IS-A` hierarchies (keep depth shallow: 2–3 levels).",
            "Prefer **composition** (HAS-A delegation) for assembling optional features (logging, caching, retries)."
          ]
        },
        examPoints: [
          "C++ `class D : B` defaults to **`private`** inheritance; `struct D : B` defaults to **`public`** inheritance!",
          "Under `private` inheritance, Base's `public` and `protected` members remain usable **inside Derived**, but become **inaccessible to GrandChild and outside callers**.",
          "With C++ `virtual` inheritance, the **most-derived class** calls the virtual base constructor exactly once.",
          "Java solves interface `default`-method diamond conflict by forcing an explicit override using `InterfaceName.super.method()`.",
          "Destructor order is ALWAYS the exact reverse of constructor order: Base → Members → Derived (construct); Derived → Members → Base (destruct)."
        ],
        quickRevision: [
          {
            id: "prog-q-inheritance-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assuming `B` and `C` both inherit `virtual public A`, and `D` inherits `public B, public C`, what is the exact construction and destruction output for `{ D d; }`?",
            options: [
              "A B A C D ~D ~C ~A ~B ~A",
              "A B C D ~D ~C ~B ~A",
              "B C A D ~D ~A ~C ~B",
              "A C B D ~D ~B ~C ~A"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: that happens only WITHOUT `virtual` inheritance (duplicate A subobjects).",
              "Correct: virtual base A runs once first, then B and C in declaration order, then D; destruction is the strict reverse.",
              "Wrong: virtual base A must be initialized before B and C, never after them.",
              "Wrong: bases initialize left-to-right (`B` then `C`), not right-to-left."
            ],
            answer: "A B C D ~D ~C ~B ~A",
            explanation: "Virtual base classes are constructed **once first** by the most-derived class, followed by non-virtual bases left-to-right, then Derived. Destructors run in exact reverse order."
          },
          {
            id: "prog-q-inheritance-2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Two Java interfaces `A` and `B` both define `default void log() { ... }`. Class `C implements A, B {}` declares no `log()` method. What happens?",
            options: [
              "`A.log()` wins because `A` is listed first",
              "`B.log()` wins because `B` overrides `A`",
              "Compile-time error: class C inherits unrelated defaults for log() from types A and B",
              "Runtime AmbiguousMethodException"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: listing order never resolves conflicting default methods in Java.",
              "Wrong: neither interface is a subtype of the other, so neither wins automatically.",
              "Correct: Java refuses to guess and mandates an explicit override in `C` (which may call `A.super.log()` or `B.super.log()`).",
              "Wrong: default-method conflicts are strictly compile-time errors."
            ],
            answer: "Compile-time error: class C inherits unrelated defaults for log() from types A and B",
            explanation: "Only if one interface extends the other does the more specific default win automatically; for sibling interfaces, the implementing class must override `log()` explicitly."
          },
          {
            id: "prog-q-inheritance-3",
            type: "Technical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In C++, `class Base` has `protected: int x;`. Given `class Derived : private Base {};` and `class GrandChild : public Derived {};`, where is `x` directly accessible?",
            options: [
              "Inside `Derived`, `GrandChild`, and via `Derived d; d.x;`",
              "Inside `Derived` only — NOT inside `GrandChild` and NOT via `d.x`",
              "Inside `GrandChild` only",
              "Nowhere — `private` inheritance blocks `Derived` from accessing `Base::x`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `private` inheritance makes `x` private in `Derived`, blocking both `GrandChild` and external callers.",
              "Correct: `Base`'s protected member becomes `private` inside `Derived`, so `Derived`'s own methods can access it, but `GrandChild` and outside code cannot.",
              "Wrong: `GrandChild` cannot read private members of `Derived`.",
              "Wrong: `private` inheritance limits *further* exposure to subclasses/outsiders — `Derived` itself still sees `Base`'s protected/public members."
            ],
            answer: "Inside `Derived` only — NOT inside `GrandChild` and NOT via `d.x`",
            explanation: "Inheritance access modes cap visibility *going out* of `Derived`: `protected` in `Base` + `private` inheritance = `private` member of `Derived`."
          },
          {
            id: "prog-q-inheritance-4",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which change is **ILLEGAL** when overriding a `public Number get() throws IOException` method in a Java subclass?",
            options: [
              "Changing return type to `public Integer get()`",
              "Dropping the `throws IOException` clause entirely",
              "Changing visibility to `protected Number get()`",
              "Throwing `FileNotFoundException` (a subclass of `IOException`)"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: `Integer` is a covariant subtype of `Number` — completely legal.",
              "Wrong: throwing fewer (or zero) checked exceptions is legal.",
              "Correct: narrowing access visibility (`public` → `protected`) breaks substitutability and fails to compile.",
              "Wrong: throwing a narrower checked exception subclass is legal."
            ],
            answer: "Changing visibility to `protected Number get()`",
            explanation: "Java overriding rules protect base-reference callers: a subclass may return a **narrower** type and throw **narrower/fewer** checked exceptions, but may **never narrow visibility**."
          },
          {
            id: "prog-q-inheritance-5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why is `Square extends Rectangle` (with independent mutable `setWidth()` and `setHeight()`) the textbook violation of the **Liskov Substitution Principle (LSP)**?",
            options: [
              "Squares cannot compute area using integers",
              "A client setting `r.setWidth(5); r.setHeight(4);` expects `r.area() == 20`, which fails when `r` is a `Square` (returns 16)",
              "Java prohibits overriding setter methods",
              "A square has fewer fields than a rectangle, causing a compile error"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: numeric representation is unrelated to LSP.",
              "Correct: mutating width/height independently is a postcondition of `Rectangle`; coupling them inside `Square` breaks callers expecting any `Rectangle`.",
              "Wrong: setters can be overridden freely.",
              "Wrong: subclasses do not need at least as many fields as superclasses."
            ],
            answer: "A client setting `r.setWidth(5); r.setHeight(4);` expects `r.area() == 20`, which fails when `r` is a `Square` (returns 16)",
            explanation: "Behavioral subtyping requires invariants/postconditions of the base contract to hold for every subclass. Fix by making both immutable implementations of a common `Shape` interface."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 10. Classes and Objects
      // ----------------------------------------------------------------------
      {
        id: "prog-c-classes-objects",
        title: "Classes and Objects",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Memory Layout & Access",
        phaseAlignment: "Both",
        syllabusTags: ["Programming Concepts", "Classes", "Memory Layout", "Static", "Access Specifiers"],
        definition:
          "A **class** is a compile-time blueprint defining data layout (fields) and behavior (methods) — metadata stored once in the program's code/metaspace area. An **object** is a concrete runtime instance holding its own copy of instance fields (on the heap in Java; on the stack, heap, or static segment in C++).",
        whyItExists:
          "Classes let compilers verify field offsets, enforce visibility boundaries (`public`/`protected`/`private`), share method code and `static` state across millions of instances, and align object bytes to CPU word boundaries for fast memory reads.",
        howItWorks:
          "1. **The `this` Pointer / Reference**: Every non-static member function receives a hidden implicit parameter pointing to the invoking object (`T* const this` in C++, immutable reference `this` in Java). It resolves shadowed field names (`this.x = x`), enables fluent method chaining (`return this;`), and **cannot be used inside `static` methods** (because no object instance exists!).\n\n2. **`static` Members**: Shared once per class (NOT per object). In Java, `static` methods resolve at compile time (`invokestatic`) — fun trap: calling a `static` method through a `null` reference **succeeds without `NullPointerException`** because the JVM ignores the reference at runtime!\n\n3. **Access Specifiers**:\n   - **C++**: `private` (class + `friend`), `protected` (class + derived + `friend`), `public` (anywhere). Note: **`friend`** functions/classes can read `private`/`protected` internals (`friend` is NOT inherited and NOT symmetric!). Default access: `private` in `class`, `public` in `struct` (the *only* difference between `class` and `struct` in C++!).\n   - **Java**: 4 levels — `private` (same class only), **package-private** (no keyword — same class + same package), `protected` (same package + subclasses in *other* packages *only through a subclass-typed reference!*), `public` (everywhere).\n\n4. **Object Memory Layout, Alignment & Padding (64-bit LP64)**:\n   - CPUs read aligned primitives fastest (`char`=1, `short`=2, `int`=4, `double`/ptr=8). Each field starts at an offset divisible by its alignment, and total struct/class size is padded to a multiple of its **largest member alignment**!\n   - Example: `struct S { char a; int b; char c; };` → `a`(0), pad(1–3), `b`(4–7), `c`(8), tail-pad(9–11) = **12 bytes** (NOT 6!). Reordering largest-to-smallest `{ int b; char a; char c; }` shrinks it to **8 bytes**!\n   - **C++ Empty Class**: `sizeof(Empty) == 1` byte (never 0!) so two distinct instances in an array get unique addresses.\n   - **Polymorphic Class Overhead**: First `virtual` function adds one hidden **`vptr`** (8 bytes on 64-bit). Java HotSpot objects carry an **object header** (Mark Word 8 B + compressed Klass Pointer 4 B = 12 B) + fields + 8-byte alignment padding!\n\n5. **Object Lifecycle — RAII (C++) vs Garbage Collection (Java)**: C++ destroys stack objects deterministically at closing `}` (**RAII**), while heap objects require `delete`/`delete[]` or smart pointers (`std::unique_ptr`, `std::shared_ptr`). Java allocates objects on the heap and reclaims unreachable objects non-deterministically via generational **Garbage Collection** (Eden → Survivor → Old/Tenured, mark-sweep/G1/ZGC; `finalize()` is deprecated since Java 9).",
        keyDetails: [
          "**C++ `class` vs `struct`**: Identical in capabilities — the **ONLY** difference is default member & inheritance visibility (`private` for `class`, `public` for `struct`).",
          "**C++ Empty Class size = 1 byte**: Guarantees distinct memory addresses for `Empty arr[2];` (note: Empty Base Optimization [EBO] eliminates it when inherited as a base!).",
          "**Struct/Class padding rule**: Align each field to its own alignment AND pad total size to a multiple of the **largest field alignment**.",
          "**Java `protected` trap across packages**: A subclass in Package B can access an inherited `protected` member using a `Sub` reference (`this.x` / `sub.x`), **NOT** via a plain `Super` reference (`sup.x` fails compilation!).",
          "**Calling a Java `static` method on `null`**: `Counter c = null; c.getCount();` prints the static count with **zero `NullPointerException`**!",
          "**`friend` in C++** breaks strict encapsulation deliberately (common for `operator<<`), is **not transitive, not symmetric, and not inherited**.",
          "**Java has NO deterministic destructor**: Use `try-with-resources` (`AutoCloseable`) for files/sockets instead of relying on GC timing."
        ],
        workedExample: {
          title: "Calculating 64-bit `sizeof` With Alignment & Tail Padding",
          scenario:
            "Given `struct P { char a; double b; int c; char d; };` on 64-bit LP64 (`char`=1, `int`=4, `double`=8), compute `sizeof(P)` and compare against reordering fields largest-to-smallest.",
          expectedOutcome:
            "**Original `P`**: `a` at 0 (1B), **7B pad** (1–7), `b` at 8–15 (8B), `c` at 16–19 (4B), `d` at 20 (1B), **3B tail pad** (21–23 to reach multiple of 8) → **`sizeof(P) = 24 bytes`**.\n**Reordered `{ double b; int c; char a; char d; }`**: `b`(0–7), `c`(8–11), `a`(12), `d`(13), **2B tail pad** (14–15) → **`16 bytes`** (saves 33% RAM!)."
        },
        visual: {
          title: "64-Bit Struct/Object Memory Padding: { char a; int b; char c; }",
          caption: "Naive sum is 6 bytes, yet CPU alignment inserts 6 padding bytes (3 internal + 3 trailing) for a total of 12 bytes.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "a", address: "+0", highlight: "accent" },
              { index: "1..3", value: "PAD (3B)", address: "+1", highlight: "warn" },
              { index: "4..7", value: "int b (4B)", address: "+4", highlight: "success" },
              { index: "8", value: "c", address: "+8", highlight: "accent" },
              { index: "9..11", value: "TAIL PAD (3B)", address: "+9", highlight: "warn" }
            ],
            bracket: { from: 0, to: 4, label: "Total sizeof(S) = 12 bytes (multiple of 4)" }
          },
          components: [
            { label: "Offset 0: char a", desc: "1-byte alignment; starts immediately at offset 0." },
            { label: "Offsets 1..3: Internal Pad", desc: "Inserted so 4-byte `int b` starts at a 4-byte aligned address (+4)." },
            { label: "Offsets 9..11: Tail Pad", desc: "Ensures arrays `S arr[2]` keep `arr[1].b` 4-byte aligned too!" }
          ],
          walkthroughSteps: [
            "Place char a at offset 0 (size 1 byte).",
            "Next field int b requires 4-byte alignment → skip offsets 1, 2, 3 (3 bytes padding), place b at 4..7.",
            "Place char c at offset 8 (size 1 byte; current total = 9).",
            "Round total up to multiple of max member alignment (4) → add 3 bytes tail pad → sizeof = 12."
          ]
        },
        comparisonTable: {
          title: "Java Access Modifiers Visibility Matrix",
          headers: ["Modifier", "Same Class", "Same Package", "Subclass (Other Pkg)", "World (Other Pkg)"],
          rows: [
            ["`public`", "Yes", "Yes", "Yes", "Yes"],
            ["`protected`", "Yes", "Yes", "Yes (via subclass ref only!)", "No"],
            ["(default / pkg-private)", "Yes", "Yes", "No", "No"],
            ["`private`", "Yes", "No", "No", "No"]
          ]
        },
        examples: [
          {
            title: "C++: Alignment Padding, Empty Class, vptr, static & friend",
            description: "Prints exact 64-bit sizes demonstrating padding, empty-class 1-byte rule, vptr overhead, and `friend` access.",
            language: "cpp",
            code: "#include <iostream>\nstruct S1 { char a; int b; char c; };\nstruct S2 { int b; char a; char c; };\nstruct Empty {};\nstruct WithVirt { virtual void f() {} };\n\nclass Secret {\n    int code = 777;\n    friend int reveal(const Secret& s); // non-member with private access\n};\nint reveal(const Secret& s) { return s.code; }\n\nint main() {\n    std::cout << \"S1=\" << sizeof(S1) << \" S2=\" << sizeof(S2)\n              << \" Empty=\" << sizeof(Empty) << \" WithVirt=\" << sizeof(WithVirt) << \"\\n\";\n    Secret s;\n    std::cout << \"reveal=\" << reveal(s) << \"\\n\";\n}",
            output: "S1=12 S2=8 Empty=1 WithVirt=8\nreveal=777"
          },
          {
            title: "Java: Static Shared State, `this` Chaining & Null-Ref Static Call Trap",
            description: "Proves static members belong to the class and shows why invoking a static method on null does not throw NPE.",
            language: "java",
            code: "public class Counter {\n    static int total = 0;\n    int id;\n    Counter() { this.id = ++total; }\n    Counter resetId(int id) { this.id = id; return this; } // fluent chaining\n    static int getTotal() { return total; }\n\n    public static void main(String[] args) {\n        Counter a = new Counter();\n        Counter b = new Counter();\n        Counter none = null;\n        System.out.println(\"a=\" + a.id + \" b=\" + b.id);\n        System.out.println(\"viaNull=\" + none.getTotal()); // NO NullPointerException!\n    }\n}",
            output: "a=1 b=2\nviaNull=2"
          }
        ],
        prosCons: {
          advantages: [
            "CPU-aligned padding keeps hardware loads fast and atomic word operations safe.",
            "C++ RAII provides deterministic resource cleanup; Java GC eliminates manual `free()` dangling pointers.",
            "`static` class state avoids polluting global scope with loose variables."
          ],
          disadvantages: [
            "Poor field ordering silently bloats structs by 30–50% in large in-memory tables.",
            "Java GC pauses (though tiny in G1/ZGC) make exact reclamation timing non-deterministic."
          ],
          useCases: [
            "Order C++/Java fields largest-to-smallest in high-volume caches/records to minimize padding waste.",
            "Use `static` factories/counters, `friend operator<<` in C++, and `private` fields everywhere by default."
          ]
        },
        examPoints: [
          "On 64-bit LP64: `struct { char; double; int; char; }` = **24 bytes**, NOT 14! Always check *both* internal and tail padding.",
          "In C++, `sizeof(Empty) == 1` byte; first `virtual` function adds `vptr` (8 bytes on 64-bit).",
          "Only difference between C++ `class` and `struct`: default visibility (`private` vs `public`).",
          "Java `protected` across packages is accessible ONLY via a **subclass-typed** reference — NOT via a plain superclass reference.",
          "Calling a Java `static` method on a `null` reference executes cleanly with **no `NullPointerException`** (bad style — prefer `ClassName.method()`!)."
        ],
        quickRevision: [
          {
            id: "prog-q-classes-objects-1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "On a standard 64-bit LP64 system (`char`=1, `int`=4, `double`=8 bytes, aligned to own size), what is `sizeof(P)` for `struct P { char a; double b; int c; char d; };`?",
            options: ["14 bytes", "16 bytes", "20 bytes", "24 bytes"],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: 14 ignores both internal and trailing alignment padding.",
              "Wrong: 16 bytes is achievable only if you reorder fields largest-to-smallest (`double, int, char, char`).",
              "Wrong: 20 misses the final 3 bytes of tail padding to reach a multiple of max alignment 8 (offset 20+1 = 21 → rounded up to 24).",
              "Correct: a(0) + 7B pad(1..7) + b(8..15) + c(16..19) + d(20) + 3B tail pad(21..23) = 24 bytes."
            ],
            answer: "24 bytes",
            explanation: "`double b` forces 8-byte alignment after `a` (+7 pad), leaving `c` at 16..19 and `d` at 20 (total 21), rounded up to the next multiple of 8 → **24 bytes**."
          },
          {
            id: "prog-q-classes-objects-2",
            type: "Technical",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Class `Base` in package `p1` declares `protected int v = 10;`. Class `Sub extends Base` sits in package `p2`. Inside a method of `Sub`, which line **FAILS** to compile?",
            options: [
              "`System.out.println(this.v);`",
              "`Sub s = new Sub(); System.out.println(s.v);`",
              "`Base b = new Base(); System.out.println(b.v);`",
              "`System.out.println(super.v);`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: accessing inherited `v` via `this` (type `Sub`) is allowed.",
              "Wrong: `s` has static type `Sub`, so accessing inherited `v` is allowed.",
              "Correct: in a different package, a subclass may access a `protected` member ONLY through a reference of the subclass type (or subtype), NOT a plain `Base` reference.",
              "Wrong: `super.v` accesses `Sub`'s own inherited field and compiles cleanly."
            ],
            answer: "`Base b = new Base(); System.out.println(b.v);`",
            explanation: "JLS §6.6.2 restricts cross-package `protected` access to objects whose compile-time type is the subclass `Sub` (or a subtype of `Sub`), preventing `Sub` from snooping on unrelated `Base` instances."
          },
          {
            id: "prog-q-classes-objects-3",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens when this Java code runs?",
            codeSnippet: {
              language: "java",
              code: "class C {\n    static int count = 5;\n    static int get() { return count; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        C ref = null;\n        System.out.println(ref.get());\n    }\n}"
            },
            options: [
              "Throws NullPointerException at runtime",
              "Prints 5",
              "Prints 0",
              "Compile-time error: cannot invoke static method on variable"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `invokestatic` does not dereference `ref` at runtime, so no NPE is thrown!",
              "Correct: the compiler resolves `ref.get()` statically to `C.get()` using `ref`'s declared type `C` and prints `5`.",
              "Wrong: `count` is initialized to 5.",
              "Wrong: Java permits calling static methods via instance refs (emitting only a warning)."
            ],
            answer: "Prints 5",
            explanation: "Because `get()` is `static`, the compiler emits `invokestatic C.get()` without evaluating `ref` as a heap dereference — hence no `NullPointerException`."
          },
          {
            id: "prog-q-classes-objects-4",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why is `sizeof(Empty)` equal to `1` byte (instead of `0`) in C++ for `class Empty {};`?",
            options: [
              "To reserve room for a hidden virtual table pointer",
              "To ensure two distinct objects (e.g., elements of `Empty arr[2]`) have distinct memory addresses",
              "Because C++ forbids classes without constructors",
              "To store a 1-byte reference count for garbage collection"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: an empty class with no virtual functions has NO `vptr` (a `vptr` would be 8 bytes on 64-bit).",
              "Correct: C++ requires every distinct complete object to occupy a unique address (`&arr[0] != &arr[1]`), necessitating at least 1 byte.",
              "Wrong: compilers synthesize a default constructor automatically for `Empty`.",
              "Wrong: C++ has no built-in garbage collector or per-object ref count."
            ],
            answer: "To ensure two distinct objects (e.g., elements of `Empty arr[2]`) have distinct memory addresses",
            explanation: "Allocating 0 bytes would make `&a == &b` for adjacent objects in an array. (When inherited as a base class, **Empty Base Optimization** allows 0 extra bytes.)"
          },
          {
            id: "prog-q-classes-objects-5",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the **only** language-level difference between `class` and `struct` in C++?",
            options: [
              "`struct` cannot contain member functions or constructors",
              "`struct` is always allocated on the stack while `class` is allocated on the heap",
              "Default member access and default inheritance mode are `private` for `class` and `public` for `struct`",
              "`struct` cannot participate in inheritance or polymorphism"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: in C++ (unlike C), structs support methods, constructors, destructors, templates, and virtual functions.",
              "Wrong: both can live on the stack, heap (`new`), or static segment.",
              "Correct: `private` (for `class`) vs `public` (for `struct`) for default member access and base-class inheritance is the sole difference.",
              "Wrong: structs support single, multiple, and virtual inheritance identically to classes."
            ],
            answer: "Default member access and default inheritance mode are `private` for `class` and `public` for `struct`",
            explanation: "Unlike C# (value type vs reference type), C++ `struct` and `class` are semantically identical except for default access and default inheritance visibility."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 11. Constructors & Destructors
      // ----------------------------------------------------------------------
      {
        id: "prog-c-constructors",
        title: "Constructors & Destructors",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "Object Lifecycle & Copying",
        phaseAlignment: "Both",
        syllabusTags: ["Programming Concepts", "Constructors", "Destructors", "Deep Copy", "RAII"],
        definition:
          "A **constructor** is a special member invoked automatically when an object is created to establish valid initial invariants. A **destructor** (C++ `~ClassName()`) runs automatically when an object's lifetime ends to release acquired resources (memory, file handles, locks).",
        whyItExists:
          "Without constructors, objects start with garbage memory and violated invariants; without destructors, heap buffers and OS handles leak. Proper copy/move constructors and virtual destructors prevent **double-free crashes**, **dangling pointers**, and **polymorphic resource leaks**.",
        howItWorks:
          "1. **Constructor Rules**: Same name as the class; **NO return type** (not even `void` — writing `void Foo()` creates a normal method!). Cannot be `virtual` in C++ (type isn't finalized yet!) and cannot be `abstract`, `static`, or `final` in Java. Can be overloaded (and `private` for Singletons!).\n\n2. **Constructor Kinds**:\n   - **Default constructor**: takes zero args (or all defaulted in C++). **Trap**: compiler generates an implicit default constructor *ONLY if you declare NO constructor at all*! Defining `Foo(int x)` suppresses the implicit `Foo()`.\n   - **Parameterized constructor**: accepts initial state.\n   - **Copy constructor (C++)**: `Foo(const Foo& other)`. **Must take a reference!** Passing by value `Foo(Foo other)` triggers infinite recursive copying (compile error). Invoked on `Foo b = a;`, `Foo b(a);`, pass-by-value, and return-by-value (unless elided via RVO/NRVO).\n   - **Move constructor (C++11)**: `Foo(Foo&& other) noexcept` — transfers ownership of heap pointer from a dying r-value temporary and nulls out `other.ptr` so `~Foo()` safely skips freeing it (**Rule of Five**: dtor, copy ctor, copy assign, move ctor, move assign; or **Rule of Zero** using `std::string`/`std::unique_ptr`!).\n\n3. **Shallow Copy vs Deep Copy Bug**: Compiler-synthesized copy copies raw pointer addresses (**shallow copy**), so `objA.ptr` and `objB.ptr` point to the *same* heap buffer! When `objB` destructs, it `delete`s the buffer; when `objA` destructs later, it calls `delete` on the same address again → **DOUBLE-FREE / Undefined Behavior**! **Deep copy** allocates a separate buffer and copies the elements.\n\n4. **Chaining & Exact Initialization Order**:\n   - **C++ Member Initializer List (`: b(val), a(val)`)**: *mandatory* for `const` members, reference members, and base/member classes lacking default constructors. **Classic trap**: fields initialize strictly in **class declaration order**, NOT the order written in the initializer list!\n   - **Java `this(...)` / `super(...)`**: must be the **very first statement** in a constructor (so you cannot call both explicitly in one ctor!). Exact Java init order: `Parent static → Child static` (once at class load) → `Parent instance init → Parent ctor → Child instance init → Child ctor`!\n\n5. **Destructors & the Virtual Destructor Rule (C++)**: `~ClassName()` takes **no arguments**, returns nothing, and **cannot be overloaded**. **GOLDEN C++ RULE**: Any base class intended for polymorphic deletion (`Base* p = new Derived(); delete p;`) **MUST declare `virtual ~Base()`**! Without `virtual`, `delete p;` invokes *only* `~Base()` (Undefined Behavior + leaks `Derived` resources!).",
        keyDetails: [
          "**Adding `void` before a constructor name** silently turns it into an ordinary method (compiles in Java/C++ trap!).",
          "**Implicit default constructor disappears** the moment you define *any* constructor (e.g., parameterized `Foo(int)`).",
          "**C++ copy constructor MUST take a reference** (`const T&`) — taking by value causes infinite recursion (rejected by the compiler).",
          "**C++ member initializer order = DECLARATION order**, NOT list order! `: a(x), b(a+1)` when `int b; int a;` reads uninitialized `a`!",
          "**Rule of Three / Five / Zero**: If a C++ class manually manages a raw resource, define dtor + copy ctor + copy assign (+ move ctor + move assign in C++11); better yet, wrap resources in RAII smart pointers (Rule of Zero).",
          "**Virtual destructor rule**: Deleting `new Derived()` through `Base*` without `virtual ~Base()` is **Undefined Behavior** and skips `~Derived()`!",
          "**Java has NO destructors** (and `finalize()` is deprecated/removed-track) — use `AutoCloseable` with `try-with-resources`."
        ],
        workedExample: {
          title: "Java Class Loading, Instance Initializer & Constructor Chaining Order",
          scenario:
            "`Base` has static block `BS`, instance block `BI`, ctor `BC`. `Sub extends Base` has static block `SS`, instance block `SI`, `Sub() { this(1); print(\"SC0\"); }`, and `Sub(int x) { super(); print(\"SC1\"); }`. Trace `new Sub();`.",
          expectedOutcome:
            "Output: **`BS SS BI BC SI SC1 SC0`**. Static blocks run once in parent→child order during class loading (`BS SS`). Then `Sub()` delegates via `this(1)` to `Sub(int)`, which calls `super()` (`BI BC`), runs `Sub`'s instance block once (`SI`), runs `Sub(int)` body (`SC1`), and finishes `Sub()` body (`SC0`)."
        },
        visual: {
          title: "Shallow Copy (Double-Free Bug) vs Deep Copy (Safe Ownership)",
          caption: "Default pointer copy aliases one heap buffer across two owners; deep copy allocates an independent buffer.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "sa",
                title: "Shallow: objA & objB",
                subtitle: "Default copy (BROKEN)",
                items: ["objA.data = 0x5000", "objB.data = 0x5000"],
                tone: "error"
              },
              {
                id: "sh",
                title: "Single Heap Buffer",
                subtitle: "0x5000 [42]",
                items: ["~objB frees 0x5000", "~objA DOUBLE-FREE!"],
                tone: "error"
              },
              {
                id: "da",
                title: "Deep: objA & objB",
                subtitle: "Custom copy ctor (SAFE)",
                items: ["objA.data = 0x6000", "objB.data = 0x7000"],
                tone: "success"
              },
              {
                id: "dh",
                title: "Two Independent Buffers",
                subtitle: "Isolated lifetimes",
                items: ["0x6000 [42] (~objA)", "0x7000 [42] (~objB)"],
                tone: "success"
              }
            ],
            links: [
              { from: "sa", to: "sh", label: "aliased ptr" },
              { from: "da", to: "dh", label: "cloned buf" }
            ]
          },
          components: [
            { label: "Shallow Copy (Red)", desc: "Copies only the pointer value; mutating via objB silently corrupts objA, and exit double-frees 0x5000." },
            { label: "Deep Copy (Green)", desc: "Allocates a fresh heap array and copies payload elements; each destructor frees its own buffer cleanly." }
          ],
          walkthroughSteps: [
            "Construct objA owning heap array 0x5000 holding 42.",
            "Shallow `objB = objA`: copies address 0x5000 — both objects claim ownership of the same buffer.",
            "At scope exit, ~objB frees 0x5000; ~objA frees 0x5000 again → Undefined Behavior / crash!",
            "Deep copy allocates 0x7000 and copies 42, guaranteeing complete isolation and safe destruction."
          ]
        },
        comparisonTable: {
          title: "Shallow Copy vs Deep Copy vs Move Construction (C++)",
          headers: ["Property", "Shallow Copy", "Deep Copy", "Move Constructor (C++11)"],
          rows: [
            ["Heap Allocation", "None (copies ptr addr)", "New buffer allocated", "None (steals ptr ownership)"],
            ["Source Object After", "Shares same buffer", "Independent, unchanged", "Valid but empty (`ptr = nullptr`)"],
            ["Mutation Isolation", "Broken (aliasing)", "Complete isolation", "N/A (source relinquished)"],
            ["Double-Free Risk", "HIGH (bug!)", "None", "None (`delete nullptr` is no-op)"],
            ["Time Cost", "O(1)", "O(n)", "O(1) — zero copy!"]
          ]
        },
        examples: [
          {
            title: "C++: Deep Copy, Move Constructor & Virtual Destructor Rule",
            description: "Implements a minimal RAII Buffer with deep copy, noexcept move, self-assignment guard, and polymorphic virtual destructor.",
            language: "cpp",
            code: "#include <iostream>\n#include <utility>\nstruct Buffer {\n    int* data;\n    int size;\n    Buffer(int s) : data(new int[s]{}), size(s) {}\n    Buffer(const Buffer& o) : data(new int[o.size]), size(o.size) { // deep copy\n        for (int i = 0; i < size; ++i) data[i] = o.data[i];\n    }\n    Buffer(Buffer&& o) noexcept : data(o.data), size(o.size) { // move\n        o.data = nullptr; o.size = 0;\n    }\n    Buffer& operator=(const Buffer& o) {\n        if (this != &o) {\n            int* tmp = new int[o.size];\n            for (int i = 0; i < o.size; ++i) tmp[i] = o.data[i];\n            delete[] data; data = tmp; size = o.size;\n        }\n        return *this;\n    }\n    virtual ~Buffer() { delete[] data; }\n};\nint main() {\n    Buffer a(2); a.data[0] = 42;\n    Buffer b = a; b.data[0] = 99; // deep copy isolates a\n    Buffer c = std::move(b);      // steals b's buffer\n    std::cout << \"a[0]=\" << a.data[0] << \" c[0]=\" << c.data[0] << \" b.ptr=\" << (b.data == nullptr) << \"\\n\";\n}",
            output: "a[0]=42 c[0]=99 b.ptr=1"
          },
          {
            title: "Java: Static Block, Instance Initializer & Constructor Chaining Order",
            description: "Prints the exact execution sequence across parent and child classes when calling `new Sub()`.",
            language: "java",
            code: "class Base {\n    static { System.out.print(\"BS \"); }\n    { System.out.print(\"BI \"); }\n    Base() { System.out.print(\"BC \"); }\n}\nclass Sub extends Base {\n    static { System.out.print(\"SS \"); }\n    { System.out.print(\"SI \"); }\n    Sub() { this(1); System.out.print(\"SC0 \"); }\n    Sub(int x) { super(); System.out.print(\"SC1 \"); }\n}\npublic class InitOrderDemo {\n    public static void main(String[] args) {\n        new Sub();\n        System.out.println();\n    }\n}",
            output: "BS SS BI BC SI SC1 SC0"
          }
        ],
        prosCons: {
          advantages: [
            "Constructors guarantee objects are born valid; destructors (RAII) guarantee leak-free cleanup.",
            "Move constructors eliminate expensive deep copies for temporary containers and strings."
          ],
          disadvantages: [
            "Forgetting Rule of Three/Five with raw pointers causes silent shallow-copy double-frees.",
            "Calling overridable virtual methods from inside a constructor runs the *base* version in C++ (derived isn't constructed yet!) or reads uninitialized derived fields in Java!"
          ],
          useCases: [
            "Always follow C++ Rule of Zero (`std::vector`, `std::string`, `std::unique_ptr`) instead of raw `new[]`/`delete[]`.",
            "Always mark destructors `virtual` in any C++ polymorphic base class (even `= default`)."
          ]
        },
        examPoints: [
          "Once you write ANY constructor, the compiler stops generating the implicit default no-arg constructor!",
          "Writing `void Foo()` creates a normal method, NOT a constructor. Constructors have NO return type.",
          "C++ copy constructor MUST take a reference (`const T&`); taking by value is a compile error (infinite copy recursion).",
          "C++ member initializer lists execute in **declaration order**, NOT the order written after the colon `:`!",
          "Always declare `virtual ~Base()` when deleting derived objects through a `Base*` pointer.",
          "Java `this(...)` or `super(...)` must be the **first** statement in a constructor; static blocks run once at class load (parent → child)."
        ],
        quickRevision: [
          {
            id: "prog-q-constructors-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `new Sub();` print in this Java program?",
            codeSnippet: {
              language: "java",
              code: "class Base {\n    static { System.out.print(\"BS \"); }\n    { System.out.print(\"BI \"); }\n    Base() { System.out.print(\"BC \"); }\n}\nclass Sub extends Base {\n    static { System.out.print(\"SS \"); }\n    { System.out.print(\"SI \"); }\n    Sub() { this(1); System.out.print(\"SC0 \"); }\n    Sub(int x) { super(); System.out.print(\"SC1 \"); }\n}"
            },
            options: [
              "BS BI BC SS SI SC1 SC0",
              "BS SS BI BC SI SC1 SC0",
              "BS SS BI BC SI SC0 SC1",
              "SS BS SI SC1 BI BC SC0"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: ALL class-loading static blocks (Base then Sub) complete before any instance initializer or constructor runs.",
              "Correct: static blocks BS→SS run first; then this(1) invokes super() (BI→BC), Sub instance init runs once (SI), Sub(int) finishes (SC1), and Sub() finishes (SC0).",
              "Wrong: `this(1)` runs Sub(int)'s body (SC1) before returning to Sub()'s body (SC0).",
              "Wrong: parent always initializes before child."
            ],
            answer: "BS SS BI BC SI SC1 SC0",
            explanation: "Class loading initializes static blocks parent→child first (`BS SS`), then `Sub() → this(1) → super()` runs `BI BC`, then `Sub`'s instance block runs once (`SI`), followed by `SC1` and finally `SC0`."
          },
          {
            id: "prog-q-constructors-2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `class Box { public: Box(const Box b) { ... } };` fail to compile in C++?",
            options: [
              "Copy constructors cannot be `public`",
              "Passing `b` by value would itself require calling the copy constructor infinitely",
              "Constructors cannot take `const` parameters",
              "C++ forbids user-defined copy constructors"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: copy constructors are usually `public` (making one `private`/`= delete` disables copying).",
              "Correct: to construct parameter `b` by value, C++ must invoke the copy constructor, causing infinite recursion — it must be `const Box& b`.",
              "Wrong: `const` l-value reference (`const Box&`) is standard so temporaries and const objects can be copied.",
              "Wrong: user-defined copy constructors are central to deep-copy semantics."
            ],
            answer: "Passing `b` by value would itself require calling the copy constructor infinitely",
            explanation: "Change the signature to `Box(const Box& b)` so the argument is aliased by reference without triggering another copy construction."
          },
          {
            id: "prog-q-constructors-3",
            type: "Code-Tracing",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Identify the bug in this C++ constructor:",
            codeSnippet: {
              language: "cpp",
              code: "struct Pair {\n    int b;\n    int a;\n    Pair(int x) : a(x), b(a + 1) {}\n};"
            },
            options: [
              "Initializer lists cannot perform addition `a + 1`",
              "`b` is initialized BEFORE `a` (declaration order!), so `b(a + 1)` reads uninitialized garbage `a`",
              "A `struct` cannot have a parameterized constructor",
              "Member `a` is initialized twice"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: arbitrary valid expressions are allowed inside initializer lists.",
              "Correct: C++ ALWAYS initializes members in class declaration order (`b` then `a`), ignoring the written list order (`a`, then `b`)!",
              "Wrong: C++ structs support constructors identically to classes.",
              "Wrong: `a` is initialized once — after `b` has already read uninitialized `a`!"
            ],
            answer: "`b` is initialized BEFORE `a` (declaration order!), so `b(a + 1)` reads uninitialized garbage `a`",
            explanation: "Fix by declaring `int a;` before `int b;`, or writing `b(x + 1)` directly. Enable `-Wreorder` in GCC/Clang to catch this automatically!"
          },
          {
            id: "prog-q-constructors-4",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In C++, `Base` does NOT declare a `virtual` destructor. `Derived` allocates a heap buffer and frees it inside `~Derived()`. Code runs `Base* p = new Derived(); delete p;`. What occurs?",
            options: [
              "Both `~Derived()` and `~Base()` run safely",
              "Undefined Behavior — typically only `~Base()` runs, skipping `~Derived()` and leaking `Derived`'s heap buffer",
              "Compile-time error preventing `delete p`",
              "Java garbage collector eventually frees the buffer"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: without `virtual`, destructor dispatch is static (based on pointer type `Base*`).",
              "Correct: deleting a derived object through a non-virtual base destructor is Undefined Behavior per the C++ standard, commonly skipping `~Derived()` and leaking resources.",
              "Wrong: C++ compiles it cleanly (maybe emitting a warning with `-Wdelete-non-virtual-dtor`).",
              "Wrong: C++ has no built-in garbage collector."
            ],
            answer: "Undefined Behavior — typically only `~Base()` runs, skipping `~Derived()` and leaking `Derived`'s heap buffer",
            explanation: "Whenever a class has any virtual function or serves as a polymorphic base, ALWAYS declare `virtual ~Base() = default;`."
          },
          {
            id: "prog-q-constructors-5",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A Java class defines ONLY `public Account(String id) { ... }` and then another file tries `new Account();`. What happens?",
            options: [
              "Java calls the compiler-synthesized default no-arg constructor",
              "Compile-time error — defining any explicit constructor suppresses the implicit default constructor",
              "Compiles and initializes `id` to `\"\"`",
              "Throws `InstantiationException` at runtime"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: the implicit no-arg constructor is generated ONLY if zero constructors are explicitly declared.",
              "Correct: once `Account(String)` is declared, you must explicitly write `public Account() {}` if callers still need zero-arg instantiation.",
              "Wrong: Java will not invent a default constructor alongside a parameterized one.",
              "Wrong: missing constructor overload is caught at compile time."
            ],
            answer: "Compile-time error — defining any explicit constructor suppresses the implicit default constructor",
            explanation: "Both Java and C++ stop synthesizing the implicit default constructor the moment you declare any constructor (in C++, `Account() = default;` restores it concisely)."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 12. Exception Handling
      // ----------------------------------------------------------------------
      {
        id: "prog-c-exceptions",
        title: "Exception Handling",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Errors, Unwinding & RAII",
        phaseAlignment: "Both",
        syllabusTags: ["Programming Concepts", "Exceptions", "Stack Unwinding", "try-with-resources"],
        definition:
          "**Exception handling** separates normal business logic from abnormal runtime failure paths via structured `try`, `catch`, `throw`, and cleanup (`finally` / `try-with-resources` in Java; **RAII destructors** in C++). When an error is thrown, control unwinds up the call stack until a matching handler catches it.",
        whyItExists:
          "Manual error-code checks (`if (rc != 0)`) clutter every line, are easily forgotten, and cannot cleanly report failures from constructors (which have no return value!). Exceptions force error propagation upward and guarantee intermediate resources are cleaned up reliably.",
        howItWorks:
          "1. **Java `Throwable` Hierarchy**:\n   - **`Error`** (unchecked): serious JVM-level failures (`OutOfMemoryError`, `StackOverflowError`, `NoClassDefFoundError`) — normally *not* caught by app code.\n   - **`Exception` → Checked Exceptions** (`IOException`, `SQLException`, `ClassNotFoundException`): enforced by the compiler via the **Handle-or-Declare rule** (must `catch` or declare `throws`).\n   - **`RuntimeException` (Unchecked)** (`NullPointerException`, `ArithmeticException`, `ArrayIndexOutOfBoundsException`, `IllegalArgumentException`): programming bugs; compiler does NOT require `catch`/`throws`.\n\n2. **`throw` vs `throws` & Catch Ordering**:\n   - `throw`: actively throws an exception instance (Java/C++).\n   - `throws`: method signature declaration listing checked exceptions a Java method may propagate (in C++11+, `noexcept` promises a function won't throw; throwing out of `noexcept` invokes `std::terminate()`!).\n   - **Catch ordering rule**: Put **most-specific subclass BEFORE superclass** (`IOException` before `Exception`); reversing them is a compile-time error in Java (unreachable catch!). Multi-catch: `catch (IOException | SQLException e)` (parameter `e` is implicitly `final`, types must be disjoint!).\n\n3. **Stack Unwinding & RAII (C++)**: When C++ executes `throw`, it walks backward popping stack frames until a matching `catch` is found, **automatically calling destructors for every fully constructed local object** in each unwound frame (**RAII**). **Critical traps**:\n   - **Always catch by `const Base&`** (catching by value slices `DerivedException`!).\n   - **Never let an exception escape a destructor** during stack unwinding — two simultaneous active exceptions immediately trigger `std::terminate()`!\n   - C++ has **NO `finally` keyword** (RAII handles deterministic cleanup cleanly).\n\n4. **Java `try-with-resources` & Suppressed Exceptions**: Resources implementing `AutoCloseable` declared in `try (Res r1 = ...; Res r2 = ...)` close **automatically in reverse declaration order (`r2`, then `r1`)**! If both the `try` body AND `close()` throw, the body's exception wins as primary while the `close()` exception is attached as **suppressed** (`e.getSuppressed()`).\n\n5. **The Infamous `finally` Return Trap (Java)**: `finally` runs whether `try` succeeds, returns, or throws — **except** on JVM halt (`System.exit(0)` or hard crash). Traps:\n   - `try { return x; } finally { x = 99; }` returns **`1`** (primitive return value was already copied into the return slot before `finally`!).\n   - `try { return 1; } finally { return 3; }` returns **`3`** (`return`/`throw` inside `finally` silently **swallows** the `try`/`catch` return or exception!).",
        keyDetails: [
          "**Java `Error` is unchecked** (`OutOfMemoryError` and `StackOverflowError` extend `Error`, NOT `Exception`!).",
          "**`catch` ordering**: Always list subclass exceptions **before** superclass exceptions (else unreachable-catch compile error in Java).",
          "**`finally` return trap**: A `return` or `throw` inside `finally` overrides and discards any pending return/exception from `try`/`catch`; mutating a local primitive variable inside `finally` does *not* alter an already-captured `return x;` value.",
          "**`System.exit(0)` skips `finally`** because it terminates the JVM process immediately.",
          "**`try-with-resources` closes in REVERSE order** (`r2.close()` before `r1.close()`), attaching secondary `close()` failures via `getSuppressed()`.",
          "**C++ catch by `const&`**: Avoids both copying and **exception object slicing**; put catch-all `catch (...)` **last**.",
          "**C++ destructor trap**: Throwing an uncaught exception from a destructor while unwinding immediately calls `std::terminate()`!"
        ],
        workedExample: {
          title: "Tracing Java `finally` Return Value vs Override Trap",
          scenario:
            "Compare:\n`static int f1() { int x = 1; try { return x; } finally { x = 99; } }`\n`static int f2() { try { return 1; } finally { return 3; } }`",
          expectedOutcome:
            "`f1()` returns **`1`** (the return value `1` was evaluated and saved before `finally` mutated local `x` to `99`).\n`f2()` returns **`3`** (the explicit `return 3` inside `finally` overwrites the pending return `1` — a notorious bug pattern!)."
        },
        visual: {
          title: "Stack Unwinding & Cleanup Propagation Across Call Frames",
          caption: "When parseTx() throws, frames unwind in LIFO order executing RAII destructors (C++) or finally/close blocks (Java) until caught.",
          spec: {
            kind: "sequence",
            actors: ["main() [catch]", "service()", "parseTx()"],
            messages: [
              { step: 1, from: 0, to: 1, label: "call service()", tone: "neutral" },
              { step: 2, from: 1, to: 2, label: "call parseTx()", note: "creates Guard/resource", tone: "neutral" },
              { step: 3, from: 2, to: 1, label: "throw InvalidTx", note: "unwinds ~Guard / finally", tone: "error" },
              { step: 4, from: 1, to: 0, label: "no catch → unwind", note: "runs service() cleanup", tone: "warn" },
              { step: 5, from: 0, to: 0, label: "catch (const TxErr&)", note: "logs & recovers", tone: "success" }
            ]
          },
          components: [
            { label: "parseTx() Throw Site", desc: "Aborts remaining lines immediately and begins LIFO frame unwinding." },
            { label: "service() Unwind", desc: "Skipped because it has no matching handler, yet its RAII destructors / finally / close() STILL execute." },
            { label: "main() Catch Handler", desc: "Matches exception type (by const& in C++), stops unwinding, and resumes normal flow." }
          ],
          walkthroughSteps: [
            "main() invokes service(), which invokes parseTx() acquiring local RAII guard / AutoCloseable.",
            "parseTx() throws InvalidTx; remaining statements inside parseTx() are skipped.",
            "Runtime runs parseTx()'s cleanup (~Guard / finally / close()), pops frame, and checks service().",
            "service() lacks a matching catch, so its cleanup runs and frame pops to main().",
            "main()'s catch block handles InvalidTx cleanly — if main() didn't catch it, JVM exits thread / C++ calls std::terminate()."
          ]
        },
        comparisonTable: {
          title: "Java Checked vs Unchecked vs Error vs C++ Exceptions",
          headers: ["Category", "Compiler Enforced?", "Base Type", "Examples", "Typical Handling"],
          rows: [
            ["Java Checked", "Yes (handle or `throws`)", "`Exception` (not `RuntimeException`)", "`IOException`, `SQLException`", "Recover, retry, or propagate"],
            ["Java Unchecked", "No", "`RuntimeException`", "`NullPointerException`, `ArithmeticException`", "Fix bug / validate inputs"],
            ["Java Error", "No", "`Error`", "`OutOfMemoryError`, `StackOverflowError`", "Usually fatal; let fail/alert"],
            ["C++ Exceptions", "No (use `noexcept`)", "`std::exception` (convention)", "`std::runtime_error`, `std::bad_alloc`", "RAII cleanup + `catch (const&)`"]
          ]
        },
        examples: [
          {
            title: "Java: `finally` Return Traps & `try-with-resources` Reverse Close Order",
            description: "Demonstrates both `finally` traps plus automatic reverse-order closing and suppressed exception capture.",
            language: "java",
            code: "public class ExceptionDemo {\n    static int savedSlot() {\n        int x = 1;\n        try { return x; } finally { x = 99; } // returns 1\n    }\n    static int overrideTrap() {\n        try { return 1; } finally { return 3; } // returns 3!\n    }\n    static class Res implements AutoCloseable {\n        final String name;\n        Res(String name) { this.name = name; }\n        public void close() { System.out.print(\"close:\" + name + \" \"); }\n    }\n    public static void main(String[] args) {\n        System.out.println(\"saved=\" + savedSlot() + \" override=\" + overrideTrap());\n        try (Res r1 = new Res(\"R1\"); Res r2 = new Res(\"R2\")) {\n            System.out.print(\"body \");\n        }\n        System.out.println();\n    }\n}",
            output: "saved=1 override=3\nbody close:R2 close:R1"
          },
          {
            title: "C++: RAII Stack Unwinding Order & Catching by `const&`",
            description: "Shows automatic reverse-order destructor invocation across unwound frames before the catch handler runs.",
            language: "cpp",
            code: "#include <iostream>\n#include <stdexcept>\n#include <string>\nstruct Guard {\n    std::string name;\n    Guard(std::string n) : name(std::move(n)) {}\n    ~Guard() { std::cout << \"~\" << name << \" \"; }\n};\nvoid inner() { Guard g(\"inner\"); throw std::runtime_error(\"bad tx\"); }\nvoid outer() { Guard g(\"outer\"); inner(); }\nint main() {\n    try { outer(); }\n    catch (const std::exception& e) { // const& prevents slicing!\n        std::cout << \"caught:\" << e.what() << \"\\n\";\n    }\n}",
            output: "~inner ~outer caught:bad tx"
          }
        ],
        prosCons: {
          advantages: [
            "Cleanly separates happy-path business logic from recovery logic.",
            "Guarantees deterministic resource release through RAII (C++) or `try-with-resources` (Java).",
            "Propagates rich diagnostic context and stack traces across deep call stacks."
          ],
          disadvantages: [
            "Throwing/catching exceptions is orders of magnitude slower than branching — never use exceptions for ordinary control flow!",
            "Over-broad `catch (Exception e)` or `finally { return ...; }` silently swallows critical failures."
          ],
          useCases: [
            "I/O failures, DB deadlocks, malformed network payloads, constructor invariant failures.",
            "Avoid throwing exceptions in tight inner loops; validate expected edge cases with checks or `Optional`."
          ]
        },
        examPoints: [
          "`throw` throws an instance; `throws` declares checked exceptions in a Java method signature; C++ uses `noexcept` to forbid escaping exceptions.",
          "Reverse catch order (`Exception` before `IOException`) causes a **compile-time error** in Java.",
          "`finally` executes unless the JVM exits (`System.exit(0)`) or crashes; a `return`/`throw` in `finally` overrides `try`/`catch`!",
          "`try-with-resources` closes `AutoCloseable` resources in **reverse order** (LIFO) and preserves close errors via `getSuppressed()`.",
          "In C++, catch exceptions by **`const Base&`** (never by value — avoids slicing!) and **never throw out of a destructor** during unwinding."
        ],
        quickRevision: [
          {
            id: "prog-q-exceptions-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `System.out.println(a() + \" \" + b());` print in Java?",
            codeSnippet: {
              language: "java",
              code: "static int a() {\n    int x = 1;\n    try { return x; }\n    finally { x = 99; }\n}\nstatic int b() {\n    try { return 1; }\n    finally { return 3; }\n}"
            },
            options: ["99 3", "1 1", "1 3", "99 1"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: in `a()`, primitive `x` (1) is copied to the return slot before `finally` mutates local `x` to 99.",
              "Wrong: in `b()`, `return 3;` inside `finally` overrides the pending `return 1;` from `try`.",
              "Correct: `a()` returns saved value `1`; `b()` overwrites the pending return with `3`.",
              "Wrong: both return behaviors are reversed."
            ],
            answer: "1 3",
            explanation: "Mutating a local primitive in `finally` leaves an already-captured `return x;` unchanged (`1`), whereas an explicit `return 3;` inside `finally` silently overrides the `try` return (`3`)."
          },
          {
            id: "prog-q-exceptions-2",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens when compiling this Java `try-catch` block?",
            codeSnippet: {
              language: "java",
              code: "try {\n    readFile();\n} catch (Exception e) {\n    System.out.println(\"General\");\n} catch (java.io.IOException e) {\n    System.out.println(\"IO\");\n}"
            },
            options: [
              "Prints \"IO\" because Java picks the most specific catch anywhere",
              "Prints \"General\" because `Exception` matches first",
              "Compile-time error: exception IOException has already been caught",
              "Runtime UnreachableCatchException"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: Java evaluates catch blocks top-to-bottom and rejects shadowed handlers at compile time.",
              "Wrong: the compiler refuses to emit dead code for the unreachable `IOException` catch.",
              "Correct: subclass `IOException` must appear *before* superclass `Exception`.",
              "Wrong: unreachable catch blocks are strictly compile-time errors."
            ],
            answer: "Compile-time error: exception IOException has already been caught",
            explanation: "Order `catch` clauses from **most specific to most general** (subclass before superclass) so every handler remains reachable."
          },
          {
            id: "prog-q-exceptions-3",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In C++, `outer()` creates `Guard(\"O\")` and calls `inner()`, which creates `Guard(\"I\")` and throws `std::runtime_error`. `main()` catches it and prints `\"done\"`. What is the output order?",
            options: [
              "done ~I ~O",
              "~I ~O done",
              "~O ~I done",
              "~I done ~O"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: stack unwinding runs destructors of all unwound frames BEFORE entering the catch block body.",
              "Correct: `inner()` unwinds first (`~I`), then `outer()` unwinds (`~O`), and only then does `catch` print `done`.",
              "Wrong: frames unwind in LIFO order (`inner` before `outer`).",
              "Wrong: `outer()` is also unwound before control enters `main()`'s catch handler."
            ],
            answer: "~I ~O done",
            explanation: "C++ stack unwinding destroys fully constructed local objects in reverse LIFO order (`~I`, then `~O`) strictly before executing the matching `catch` block."
          },
          {
            id: "prog-q-exceptions-4",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement about Java exception handling is **FALSE**?",
            options: [
              "`OutOfMemoryError` and `StackOverflowError` extend `Error` and are unchecked",
              "`try-with-resources` closes multiple `AutoCloseable` resources in reverse declaration order",
              "`finally` still executes even if `System.exit(0)` is called inside `try`",
              "`throw` raises an exception object, whereas `throws` declares exceptions in a method signature"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong (statement is true): `Error` subclasses represent fatal JVM conditions and are unchecked.",
              "Wrong (statement is true): LIFO closing matches nested dependency order (innermost resource closes first).",
              "Correct (statement is FALSE): `System.exit(0)` halts the JVM immediately, bypassing `finally` blocks!",
              "Wrong (statement is true): accurate distinction between `throw` and `throws`."
            ],
            answer: "`finally` still executes even if `System.exit(0)` is called inside `try`",
            explanation: "`finally` runs on normal exit, `return`, `break`, and thrown exceptions — NOT when `System.exit()` / `Runtime.halt()` terminates the JVM or power fails."
          },
          {
            id: "prog-q-exceptions-5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In C++, a function throws `DerivedErr` (subclass of `BaseErr` overriding `what()`). The caller writes `catch (BaseErr e)` (by value) and calls `e.what()`, getting `BaseErr`'s message instead of `DerivedErr`'s. How should it be fixed?",
            options: [
              "Throw `BaseErr` directly instead",
              "Catch by const reference: `catch (const BaseErr& e)`",
              "Add a `finally` block in C++",
              "Mark `what()` as `static`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: that loses all derived error context.",
              "Correct: catching by value slices `DerivedErr` down to `BaseErr`; catching by `const BaseErr&` preserves polymorphism and avoids extra copying.",
              "Wrong: C++ has no `finally` keyword (it uses RAII destructors).",
              "Wrong: `static` disables dynamic virtual dispatch."
            ],
            answer: "Catch by const reference: `catch (const BaseErr& e)`",
            explanation: "Standard C++ idiom: **throw by value, catch by `const&`** — eliminating both object slicing and dynamic allocation headaches."
          }
        ]
      }
    ]
  }
];
