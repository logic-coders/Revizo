import { CoreCSTopic } from "@/types/core-cs";

export const ALGO_FOUNDATIONS_PARADIGMS_TOPICS: CoreCSTopic[] = [
  {
    id: "algo-t-analysis",
    title: "Algorithm Design & Complexity Analysis",
    moduleId: "algo-mod-analysis",
    moduleTitle: "Module 1 · Algorithm Design & Complexity Analysis",
    summary:
      "Formal algorithm properties, RAM-model step counting, asymptotic notations (O, Ω, Θ), case-based bounds, and solving recurrences via substitution, recursion trees, and the Master Theorem.",
    concepts: [
      {
        id: "algo-design-fundamentals",
        title: "Algorithm Design Fundamentals",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Algorithm Foundations",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "An algorithm is a finite, unambiguous, step-by-step computational procedure that transforms valid inputs into desired outputs in finite time using effective primitive operations.",
        whyItExists:
          "Writing code before establishing invariants, termination guarantees, and edge-case behavior leads to subtle bugs, infinite loops, and non-scalable systems; formal design separates mathematical correctness from language syntax.",
        howItWorks:
          "Every classical algorithm must satisfy five criteria: Input (zero or more well-specified values), Output (at least one result), Definiteness (each instruction is unambiguous), Finiteness (terminates after finitely many steps on every valid input), and Effectiveness (each step is basic enough to execute exactly). Designers specify pre-conditions, loop invariants (initialization, maintenance, termination), and post-conditions to prove correctness before optimizing.",
        keyDetails: [
          "Correctness proof relies on a Loop Invariant: true before the loop (initialization), preserved across iterations (maintenance), and yielding the post-condition at exit (termination).",
          "Finiteness distinguishes an algorithm from a general computational procedure (e.g., an OS event loop runs indefinitely and is a reactive process, not a terminating algorithm).",
          "Total correctness = Partial correctness (output is right if it halts) + Termination (guaranteed to halt).",
          "Design phases: Problem Specification → Model & Data Representation → Paradigm Selection → Correctness Proof → Complexity Analysis."
        ],
        workedExample: {
          title: "Designing Second-Largest Element Finder with a Loop Invariant",
          scenario:
            "Given array A = [14, 7, 29, 3, 19] (distinct values, n >= 2), maintain max1 and max2 in a single pass with invariant: max1 > max2 are the two largest elements among A[0..i].",
          expectedOutcome:
            "Initialized on [14, 7] -> (max1=14, max2=7). After scanning 29 -> (29, 14); after 3 -> (29, 14); after 19 -> (29, 19). Termination yields 19 in O(n) time and O(1) space."
        },
        visual: {
          title: "Algorithm Design Lifecycle & Invariant Trace",
          caption:
            "From formal specification to invariant-backed single-pass execution on A = [14, 7, 29, 3, 19].",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "spec",
                title: "1. Spec & Constraints",
                subtitle: "Pre/Post-conditions",
                items: ["n >= 2 distinct ints", "Output 2nd largest"],
                tone: "neutral"
              },
              {
                id: "inv",
                title: "2. Loop Invariant",
                subtitle: "max1 > max2",
                items: ["Init: A[0..1] -> (14, 7)", "Invariant over A[0..i]"],
                tone: "accent"
              },
              {
                id: "exec",
                title: "3. Single Pass",
                subtitle: "Definite & Finite",
                items: ["x=29: (29, 14)", "x=3: (29, 14)", "x=19: (29, 19)"],
                tone: "warn"
              },
              {
                id: "proof",
                title: "4. Termination",
                subtitle: "Post-condition",
                items: ["i == n halts", "Returns max2 = 19"],
                tone: "success"
              }
            ],
            links: [
              { from: "spec", to: "inv", label: "Model" },
              { from: "inv", to: "exec", label: "Trace" },
              { from: "exec", to: "proof", label: "Prove" }
            ]
          },
          components: [
            { label: "Pre-condition", desc: "Input constraints guaranteeing well-defined output (e.g., n >= 2)." },
            { label: "Loop Invariant", desc: "Logical property held across every iteration to prove partial correctness." },
            { label: "Variant / Bound", desc: "Monotonically decreasing non-negative integer (n - i) proving termination." }
          ],
          walkthroughSteps: [
            "Define pre-condition (n >= 2) and initialize max1 = 14, max2 = 7 from the first two elements.",
            "At x = 29: since 29 > max1, demote old max1 to max2 and set max1 = 29 -> (29, 14).",
            "At x = 3: 3 < max2, invariant holds unchanged; at x = 19: max2 < 19 < max1, update max2 = 19.",
            "Loop counter i reaches n (finiteness), so the invariant implies max2 = 19 is the exact global second maximum."
          ]
        },
        examples: [
          {
            title: "Invariant-Driven Second Maximum in C++",
            description: "Single-pass algorithm checking both promotion (x > max1) and replacement (max2 < x < max1).",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
#include <climits>
using namespace std;

int secondMax(const vector<int>& a) {
    int max1 = INT_MIN, max2 = INT_MIN;
    for (int x : a) {
        if (x > max1) {
            max2 = max1;
            max1 = x;
        } else if (x > max2 && x < max1) {
            max2 = x;
        }
    }
    return max2;
}

int main() {
    vector<int> a = {14, 7, 29, 3, 19};
    cout << "Second Max: " << secondMax(a) << endl;
    return 0;
}`,
            output: "Second Max: 19"
          }
        ],
        complexity: {
          timeBest: "O(n)",
          timeAverage: "O(n)",
          timeWorst: "O(n)",
          space: "O(1)",
          notes: "At most 2 comparisons per element; strictly better than O(n log n) sorting."
        },
        prosCons: {
          advantages: [
            "Loop invariants catch off-by-one and duplicate-handling bugs before coding.",
            "Decouples algorithmic correctness from hardware or compiler quirks."
          ],
          disadvantages: [
            "Formal invariant proofs take extra upfront effort for complex multi-pointer logic."
          ],
          useCases: [
            "Designing mission-critical algorithms (financial, routing, cryptographic primitives).",
            "Competitive programming and technical interviews requiring edge-case safety."
          ]
        },
        examPoints: [
          "The 5 mandatory properties of an algorithm: Input, Output, Definiteness, Finiteness, Effectiveness.",
          "An infinite operating-system daemon violates Finiteness, so technically it is a computational procedure, not an algorithm.",
          "Loop invariant verification always checks 3 steps: Initialization, Maintenance, Termination."
        ],
        relatedConceptIds: ["algo-analysis", "algo-asymptotic-analysis", "algo-brute-force"],
        quickRevision: [
          {
            id: "algo-rev-df-1",
            type: "Conceptual",
            question: "Which property differentiates an algorithm from a reactive background server loop?",
            answer: "Finiteness.",
            explanation:
              "An algorithm must terminate after a finite number of steps for every valid input, whereas a server event loop is designed to run indefinitely."
          },
          {
            id: "algo-rev-df-2",
            type: "Technical",
            question: "What are the three stages of proving algorithm correctness using a loop invariant?",
            answer: "Initialization, Maintenance, and Termination.",
            explanation:
              "You show the invariant holds before the first iteration, remains true after each iteration if true before it, and yields the desired post-condition when the loop exits."
          }
        ]
      },
      {
        id: "algo-analysis",
        title: "Algorithm Analysis & Step Counting (RAM Model)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Cost Models & Step Counting",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "Algorithm analysis estimates the time and space resources consumed as a function of input size $n$ under the Random Access Machine (RAM) model, independent of CPU speed or programming language.",
        whyItExists:
          "Wall-clock benchmarking depends on hardware, cache state, and compiler flags; mathematical step counting gives a machine-independent function $T(n)$ that predicts how an algorithm scales to large inputs.",
        howItWorks:
          "Under the RAM model, arithmetic, comparison, assignment, and array indexing each cost 1 unit of time, and instructions execute sequentially. We count how many times each line executes (frequency count) in terms of input size $n$, sum the weighted costs, and inspect the dominant term for time complexity while summing variable/stack allocations for auxiliary space complexity.",
        keyDetails: [
          "A priori analysis (theoretical, before implementation) predicts scalability via T(n); a posteriori testing measures actual runtime on specific hardware.",
          "Primitive operations (assignment, comparison, arithmetic, return) take O(1) time in the RAM model.",
          "Auxiliary space excludes input storage and measures extra memory (variables, arrays, recursion stack frames).",
          "Dominant term principle: in T(n) = 2n^2 + 5n + 3, the quadratic term 2n^2 dictates growth for large n."
        ],
        workedExample: {
          title: "Exact Step-Count Frequency Analysis of a Triangular Nested Loop",
          scenario:
            "Count inner-body additions for `for (i = 1; i <= n; i++) for (j = 1; j <= i; j++) sum += j;` when n = 4.",
          expectedOutcome:
            "Inner additions occur 1 + 2 + 3 + 4 = 10 = n(n+1)/2 times; including loop header checks and initialization gives T(n) = (3/2)n^2 + (9/2)n + 3 = Θ(n^2)."
        },
        visual: {
          title: "RAM Step-Count Accumulation for n = 4",
          caption: "Tracking exact inner-loop step counts across outer iterations i = 1..4.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "i = 1 (j = 1..1)",
                statusNote: "1 inner op",
                cells: [
                  { label: "j=1 (+1)", highlight: "accent" },
                  { label: "cumul = 1", highlight: "dim" }
                ]
              },
              {
                stepTitle: "i = 2 (j = 1..2)",
                statusNote: "2 inner ops",
                cells: [
                  { label: "j=1", highlight: "accent" },
                  { label: "j=2", highlight: "accent" },
                  { label: "cumul = 3", highlight: "dim" }
                ]
              },
              {
                stepTitle: "i = 3 (j = 1..3)",
                statusNote: "3 inner ops",
                cells: [
                  { label: "j=1", highlight: "accent" },
                  { label: "j=2", highlight: "accent" },
                  { label: "j=3", highlight: "accent" },
                  { label: "cumul = 6", highlight: "dim" }
                ]
              },
              {
                stepTitle: "i = 4 (j = 1..4)",
                statusNote: "Total = 4*5/2 = 10",
                cells: [
                  { label: "j=1", highlight: "success" },
                  { label: "j=2", highlight: "success" },
                  { label: "j=3", highlight: "success" },
                  { label: "j=4", highlight: "success" },
                  { label: "total = 10", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Outer Loop (i)", desc: "Header executes n + 1 times (including failing check i = n + 1)." },
            { label: "Inner Loop (j)", desc: "Executes i inner additions per i, forming arithmetic series 1 + 2 + ... + n." },
            { label: "Closed Form", desc: "Sum = n(n + 1)/2, clearly quadratic in n." }
          ],
          walkthroughSteps: [
            "When i = 1, the inner loop runs once, bringing cumulative additions to 1.",
            "When i = 2 and i = 3, inner iterations add 2 and 3 operations respectively (cumulative 3 and 6).",
            "When i = 4, 4 more additions execute, reaching total 10 = 4(5)/2.",
            "Generalizing to arbitrary n gives n(n+1)/2 = 0.5n^2 + 0.5n inner operations, i.e., Θ(n^2)."
          ]
        },
        examples: [
          {
            title: "Frequency Count on Triangular Loop (C)",
            description: "Empirical counter confirming n(n+1)/2 inner executions.",
            language: "c",
            code: `#include <stdio.h>

int triangularSum(int n, int *ops) {
    int sum = 0;          // 1 step
    *ops = 0;
    for (int i = 1; i <= n; i++) {        // n + 1 checks
        for (int j = 1; j <= i; j++) {    // sum(i+1) checks
            sum += j;                     // n(n+1)/2 steps
            (*ops)++;
        }
    }
    return sum;
}

int main() {
    int ops = 0;
    int ans = triangularSum(4, &ops);
    printf("sum=%d, inner_ops=%d\\n", ans, ops);
    return 0;
}`,
            output: "sum=20, inner_ops=10"
          }
        ],
        complexity: {
          timeBest: "Θ(n²)",
          timeAverage: "Θ(n²)",
          timeWorst: "Θ(n²)",
          space: "O(1)",
          notes: "Non-data-dependent loop bounds give identical best, average, and worst-case step counts."
        },
        prosCons: {
          advantages: [
            "Machine-independent comparison across algorithms before writing production code.",
            "Pinpoints exact bottleneck loops via frequency counts."
          ],
          disadvantages: [
            "RAM model ignores CPU cache hierarchy, branch prediction, and disk I/O latency."
          ],
          useCases: [
            "Evaluating nested loops and recursion overhead during algorithm selection.",
            "Solving GATE/competitive step-counting and loop-iteration questions."
          ]
        },
        examPoints: [
          "A loop header `for (i = 0; i < n; i++)` evaluates its condition n + 1 times, not n times.",
          "Input space is excluded from Auxiliary Space; recursive calls consume O(depth) stack frames even with zero arrays.",
          "Arithmetic series ∑(i=1..n) i = n(n+1)/2 = Θ(n²); geometric series ∑(i=0..k) 2^i = 2^(k+1) - 1."
        ],
        relatedConceptIds: ["algo-design-fundamentals", "algo-asymptotic-analysis", "algo-best-avg-worst"],
        quickRevision: [
          {
            id: "algo-rev-an-1",
            type: "Output-Based",
            question: "How many times does `count++` execute in `for(i=1; i<=n; i*=2) for(j=1; j<=i; j++) count++;`?",
            answer: "2n - 1 (or Θ(n)) times.",
            explanation:
              "i takes values 1, 2, 4, ..., n (assuming n is a power of 2). The inner loop runs 1 + 2 + 4 + ... + n = 2n - 1 times — a classic trap that looks O(n log n) but is actually Θ(n)!"
          },
          {
            id: "algo-rev-an-2",
            type: "Conceptual",
            question: "What does the RAM (Random Access Machine) model assume about memory access?",
            answer: "Every basic memory access and arithmetic operation takes constant O(1) time.",
            explanation:
              "The RAM model abstracts away CPU caches and virtual memory paging so we can focus purely on operation growth."
          }
        ]
      },
      {
        id: "algo-asymptotic-analysis",
        title: "Asymptotic Analysis & Growth Hierarchy",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Asymptotic Growth",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "Asymptotic analysis evaluates the limiting behavior of an algorithm's cost function $T(n)$ as input size $n \\to \\infty$, discarding constant multipliers and lower-order terms.",
        whyItExists:
          "Constant factors change across languages and CPUs, whereas the asymptotic growth rate determines whether an algorithm finishes in milliseconds or centuries once $n$ reaches millions.",
        howItWorks:
          "To compare $f(n)$ and $g(n)$ asymptotically, we examine $\\lim_{n \\to \\infty} f(n)/g(n)$: if the limit is $0$, $f$ grows strictly slower than $g$; if a positive finite constant $c > 0$, they grow at the same rate; if $\\infty$, $f$ dominates $g$. Standard classes obey $1 \\prec \\log \\log n \\prec \\log n \\prec \\sqrt{n} \\prec n \\prec n \\log n \\prec n^2 \\prec n^3 \\prec 2^n \\prec n! \\prec n^n$.",
        keyDetails: [
          "Logarithm bases do not affect asymptotic order because log_a(n) = log_b(n) / log_b(a), only a constant factor.",
          "Polylogarithmic functions (log^k n) always grow slower than any positive polynomial n^ε (ε > 0).",
          "Any polynomial n^k grows strictly slower than any exponential a^n (for a > 1).",
          "Small constant-factor wins matter only below the crossover point n*; beyond n*, lower asymptotic complexity always wins."
        ],
        workedExample: {
          title: "Crossover Point Between Linear and Quadratic Algorithms",
          scenario:
            "Compare Algorithm A with T_A(n) = 100n + 500 against Algorithm B with T_B(n) = 0.5n^2 at n = 10, 100, 1000, 10000.",
          expectedOutcome:
            "At n = 100, B wins (5,000 vs 10,500). Crossover occurs near n = 205. By n = 10,000, A takes 1.0005M ops while B explodes to 50M ops (50x slower)."
        },
        visual: {
          title: "Asymptotic Crossover: 100n + 500 vs 0.5n²",
          caption: "Comparing exact step counts across input scales n = 10 to n = 10,000.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "n = 10",
                statusNote: "B faster (small n)",
                cells: [
                  { label: "A: 1,500", highlight: "warn" },
                  { label: "B: 50", highlight: "success" }
                ]
              },
              {
                stepTitle: "n = 100",
                statusNote: "B still faster",
                cells: [
                  { label: "A: 10,500", highlight: "warn" },
                  { label: "B: 5,000", highlight: "success" }
                ]
              },
              {
                stepTitle: "n ≈ 205 (Crossover)",
                statusNote: "Parity point",
                cells: [
                  { label: "A ≈ 21,000", highlight: "accent" },
                  { label: "B ≈ 21,012", highlight: "accent" }
                ]
              },
              {
                stepTitle: "n = 10,000",
                statusNote: "Linear dominates!",
                cells: [
                  { label: "A: 1,000,500", highlight: "success" },
                  { label: "B: 50,000,000", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Algorithm A (Θ(n))", desc: "High startup overhead (500) and large constant (100), linear slope." },
            { label: "Algorithm B (Θ(n²))", desc: "Tiny constant (0.5), but quadratic curvature overtakes A after n = 205." },
            { label: "Practical Rule", desc: "Hybrid algorithms (like Timsort/Introsort) use B below crossover and A above it." }
          ],
          walkthroughSteps: [
            "At n = 10 and n = 100, Algorithm B's tiny 0.5 constant keeps its step count lower than Algorithm A's 100n + 500.",
            "Solving 0.5n² = 100n + 500 yields the crossover at n ≈ 204.88.",
            "By n = 10,000, Algorithm A executes ~1 million steps while Algorithm B balloons to 50 million steps."
          ]
        },
        examples: [
          {
            title: "Asymptotic Order Comparison Evaluator (Python)",
            description: "Computes exact values of common growth functions across increasing n.",
            language: "python",
            code: `import math

for n in [16, 256, 4096]:
    print(f"n={n:4d} | log2={math.log2(n):5.1f} | nlogn={n*math.log2(n):8.1f} | n^2={n**2:10d}")`,
            output: `n=  16 | log2=  4.0 | nlogn=    64.0 | n^2=       256
n= 256 | log2=  8.0 | nlogn=  2048.0 | n^2=     65536
n=4096 | log2= 12.0 | nlogn= 49152.0 | n^2=  16777216`
          }
        ],
        complexity: {
          notes:
            "Standard hierarchy: O(1) < O(log log n) < O(log n) < O(√n) < O(n) < O(n log n) < O(n²) < O(2ⁿ) < O(n!)."
        },
        prosCons: {
          advantages: [
            "Provides a universal scale-invariant language to rank algorithmic scalability.",
            "Guides selection of O(n log n) or O(n) algorithms for large datasets."
          ],
          disadvantages: [
            "Ignores constant factors that dominate for tiny inputs (e.g., n <= 32 in Insertion Sort vs Merge Sort)."
          ],
          useCases: [
            "Estimating maximum feasible input size within a 1-second (~10⁸ ops) execution budget.",
            "Ranking function growth rates in complexity exams."
          ]
        },
        examPoints: [
          "Compare tricky pairs using logarithms: e.g., n^(1/log n) = 2^(log n / log n) = 2 = Θ(1)!",
          "2^(log₂ n) = n, whereas n^(log₂ n) is super-polynomial (quasi-polynomial) and grows faster than any n^k.",
          "Stirling's approximation: log(n!) = Θ(n log n), which gives the comparison-sorting lower bound."
        ],
        relatedConceptIds: ["algo-analysis", "algo-big-o-omega-theta", "algo-sorting-paradigms"],
        quickRevision: [
          {
            id: "algo-rev-asym-1",
            type: "Comparison",
            question: "Which grows faster asymptotically: f(n) = (log n)^100 or g(n) = n^0.01?",
            answer: "g(n) = n^0.01 grows faster.",
            explanation:
              "Taking logs, log f(n) = 100 log log n while log g(n) = 0.01 log n. Any positive power of n eventually beats any power of log n."
          },
          {
            id: "algo-rev-asym-2",
            type: "Technical",
            question: "What is the asymptotic growth of f(n) = n^(1 / log2 n)?",
            answer: "Θ(1) (constant).",
            explanation:
              "Since n = 2^(log2 n), raising n to 1/log2 n yields 2^(log2 n / log2 n) = 2^1 = 2, which is constant."
          }
        ]
      },
      {
        id: "algo-big-o-omega-theta",
        title: "Asymptotic Notations: Big-O, Omega (Ω) & Theta (Θ)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Asymptotic Notations",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "Big-$O$ defines an asymptotic upper bound, Big-$\\Omega$ defines an asymptotic lower bound, and Big-$\\Theta$ defines a tight simultaneous upper and lower bound within positive constant multiples for all $n \\ge n_0$.",
        whyItExists:
          "Algorithms behave differently across inputs and recurrences; precise bound operators distinguish 'at most quadratic' ($O(n^2)$) from 'exact quadratic' ($\\Theta(n^2)$) or 'at least linear' ($\\Omega(n)$).",
        howItWorks:
          "Formally: (1) $f(n) \\in O(g(n))$ iff $\\exists c > 0, n_0 \\ge 1$ such that $0 \\le f(n) \\le c \\cdot g(n)$ for all $n \\ge n_0$. (2) $f(n) \\in \\Omega(g(n))$ iff $\\exists c > 0, n_0 \\ge 1$ such that $0 \\le c \\cdot g(n) \\le f(n)$. (3) $f(n) \\in \\Theta(g(n))$ iff both $f(n) \\in O(g(n))$ and $f(n) \\in \\Omega(g(n))$ hold. Strict (non-tight) variants use little-$o$ ($\\lim f/g = 0$) and little-$\\omega$ ($\\lim f/g = \\infty$).",
        keyDetails: [
          "Big-O is NOT 'worst case' and Big-Ω is NOT 'best case' — each case (best, average, worst) can independently have O, Ω, and Θ bounds.",
          "Writing T(n) = O(n^2) for a linear algorithm is mathematically true (since n <= n^2), though Θ(n) is more informative.",
          "Little-o is strictly tighter than Big-O: 2n = O(n) is TRUE, while 2n = o(n) is FALSE (limit 2n/n = 2 != 0).",
          "Symmetry & Transitivity: f = Θ(g) iff g = Θ(f); f = O(g) iff g = Ω(f)."
        ],
        workedExample: {
          title: "Proving 3n² + 5n + 2 ∈ Θ(n²) with Witness Constants",
          scenario:
            "Find positive constants c₁, c₂, and threshold n₀ satisfying c₁·n² ≤ 3n² + 5n + 2 ≤ c₂·n² for all n ≥ n₀.",
          expectedOutcome:
            "For n ≥ 1, 5n ≤ 5n² and 2 ≤ 2n², so 3n² ≤ 3n² + 5n + 2 ≤ (3+5+2)n² = 10n². Thus c₁ = 3, c₂ = 10, n₀ = 1 prove Θ(n²)."
        },
        visual: {
          title: "Formal Bound Witness Regions for f(n) = 3n² + 5n + 2",
          caption: "How Big-Ω (lower), Big-O (upper), Big-Θ (sandwich), and little-o/ω relate.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "omega",
                title: "Big-Ω(n²)",
                subtitle: "Lower Bound",
                items: ["0 ≤ c₁·g(n) ≤ f(n)", "Witness: c₁ = 3, n₀ = 1", "3n² ≤ 3n²+5n+2"],
                tone: "warn"
              },
              {
                id: "theta",
                title: "Big-Θ(n²)",
                subtitle: "Tight Sandwich",
                items: ["O(n²) ∩ Ω(n²)", "c₁·n² ≤ f(n) ≤ c₂·n²", "Exact order = n²"],
                tone: "success"
              },
              {
                id: "bigo",
                title: "Big-O(n²)",
                subtitle: "Upper Bound",
                items: ["0 ≤ f(n) ≤ c₂·g(n)", "Witness: c₂ = 10, n₀ = 1", "3n²+5n+2 ≤ 10n²"],
                tone: "accent"
              },
              {
                id: "little",
                title: "o(n³) vs ω(n)",
                subtitle: "Strict Bounds",
                items: ["lim f/n³ = 0 -> o(n³)", "lim f/n = ∞ -> ω(n)", "Not tight!"],
                tone: "neutral"
              }
            ],
            links: [
              { from: "omega", to: "theta", label: "Combine" },
              { from: "bigo", to: "theta", label: "Combine" },
              { from: "theta", to: "little", label: "Strict Gaps" }
            ]
          },
          components: [
            { label: "Lower Witness c₁", desc: "Dropping positive lower-order terms (5n + 2) gives valid lower constant c₁ = 3." },
            { label: "Upper Witness c₂", desc: "Bounding each lower-order term by n² for n ≥ 1 sums coefficients to c₂ = 10." },
            { label: "Threshold n₀", desc: "Finite anomalies below n₀ are ignored; inequalities only need to hold for n ≥ n₀." }
          ],
          walkthroughSteps: [
            "Drop positive terms 5n + 2 to get 3n² ≤ 3n² + 5n + 2 for all n ≥ 1, establishing Ω(n²) with c₁ = 3.",
            "Replace n with n² and 1 with n² (valid for n ≥ 1) to get 3n² + 5n + 2 ≤ 10n², establishing O(n²) with c₂ = 10.",
            "Because both O(n²) and Ω(n²) hold for the same g(n) = n², f(n) ∈ Θ(n²).",
            "Meanwhile, f(n) ∈ o(n³) because lim (3n²+5n+2)/n³ = 0, and f(n) ∈ ω(n) because lim f(n)/n = ∞."
          ]
        },
        examples: [
          {
            title: "Verifying Witness Constants Programmatically (Python)",
            description: "Checks the Θ(n²) sandwich inequality 3n² <= f(n) <= 10n² across sample values of n.",
            language: "python",
            code: `for n in [1, 2, 5, 10, 100]:
    f = 3*n*n + 5*n + 2
    low = 3*n*n
    high = 10*n*n
    print(f"n={n:3d}: {low} <= {f} <= {high} -> {low <= f <= high}")`,
            output: `n=  1: 3 <= 10 <= 10 -> True
n=  2: 12 <= 24 <= 40 -> True
n=  5: 75 <= 102 <= 250 -> True
n= 10: 300 <= 352 <= 1000 -> True
n=100: 30000 <= 30502 <= 100000 -> True`
          }
        ],
        comparisonTable: {
          title: "Asymptotic Notations Summary",
          headers: ["Notation", "Analogy", "Formal Condition (n ≥ n₀)", "Limit Test (f/g)"],
          rows: [
            ["O(g(n))", "≤", "0 ≤ f(n) ≤ c·g(n)", "lim < ∞"],
            ["Ω(g(n))", "≥", "0 ≤ c·g(n) ≤ f(n)", "lim > 0 (or ∞)"],
            ["Θ(g(n))", "=", "c₁·g(n) ≤ f(n) ≤ c₂·g(n)", "0 < lim < ∞"],
            ["o(g(n))", "<", "∀c > 0, f(n) < c·g(n)", "lim = 0"],
            ["ω(g(n))", ">", "∀c > 0, f(n) > c·g(n)", "lim = ∞"]
          ]
        },
        prosCons: {
          advantages: [
            "Allows exact mathematical proofs of upper, lower, and tight complexity bounds.",
            "Separates problem lower bounds (e.g., Ω(n log n) comparison sorting) from specific algorithm upper bounds."
          ],
          disadvantages: [
            "Frequently misused in casual speech (confusing Big-O with worst case or Big-Θ)."
          ],
          useCases: [
            "Proving algorithm optimality when upper bound O(f(n)) matches problem lower bound Ω(f(n)).",
            "Analyzing asymptotic limits in university and GATE theory problems."
          ]
        },
        examPoints: [
          "Trap: 'Merge Sort has Big-O of O(n log n) in worst case and Big-Ω of Ω(n log n) in best case' is actually Θ(n log n) in ALL cases; Big-O does NOT mean worst case!",
          "For non-negative functions, f(n) = Θ(g(n)) iff f(n) = O(g(n)) AND f(n) = Ω(g(n)).",
          "Max rule: O(f(n) + g(n)) = O(max(f(n), g(n)))."
        ],
        relatedConceptIds: ["algo-asymptotic-analysis", "algo-best-avg-worst", "algo-master-theorem"],
        quickRevision: [
          {
            id: "algo-rev-oot-1",
            type: "Conceptual",
            question: "Is it mathematically valid to say 'Linear Search runs in O(n²) time'?",
            answer: "Yes, it is valid (though not tight).",
            explanation:
              "Big-O only specifies an upper bound: since n <= 1·n² for all n >= 1, T(n) = n belongs to O(n²). However, Θ(n) is the tight bound."
          },
          {
            id: "algo-rev-oot-2",
            type: "Comparison",
            question: "What is the key difference between O(g(n)) and o(g(n))?",
            answer: "O allows f(n) to grow at the same rate as g(n) (∃c), whereas o requires f(n) to grow strictly slower (∀c > 0).",
            explanation:
              "For instance, 5n ∈ O(n) is True, but 5n ∈ o(n) is False because lim(5n/n) = 5 ≠ 0."
          }
        ]
      },
      {
        id: "algo-best-avg-worst",
        title: "Best, Average & Worst Case Analysis",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Case Analysis",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "Best, average, and worst-case analyses evaluate an algorithm's resource cost across the most favorable input, the expected cost over an assumed input probability distribution, and the most expensive valid input of size $n$.",
        whyItExists:
          "Input-dependent algorithms (like QuickSort, Linear Search, or Insertion Sort) vary dramatically based on element order; worst-case guarantees SLA safety, while average-case captures realistic throughput.",
        howItWorks:
          "Fix input size $n$. Let $I_n$ be the set of all inputs of size $n$ and $T(x)$ be the cost on input $x$: (1) Best Case = $\\min_{x \\in I_n} T(x)$. (2) Worst Case = $\\max_{x \\in I_n} T(x)$. (3) Average Case = $\\sum_{x \\in I_n} P(x) \\cdot T(x)$, where $P(x)$ is the probability distribution over inputs (often assumed uniform, or randomized internally by the algorithm).",
        keyDetails: [
          "Worst-case analysis is the standard default in systems engineering because it provides an unconditional performance guarantee.",
          "Average-case analysis requires specifying an input distribution (typically uniform random permutations) or using internal randomness.",
          "Insertion Sort has Θ(n) best case (already sorted) and Θ(n²) worst case (reverse sorted); Merge Sort is Θ(n log n) in all three cases.",
          "Amortized analysis (e.g., dynamic array doubling) differs from average case: it averages worst-case cost across a sequence of operations with NO probability assumptions."
        ],
        workedExample: {
          title: "Linear Search Case Breakdown on A = [12, 25, 37, 44, 58]",
          scenario:
            "Search for target key k in array of length n = 5 assuming target is present with equal probability 1/5 at each index.",
          expectedOutcome:
            "Best case (k = 12 at idx 0): 1 comparison -> Θ(1). Worst case (k = 99 absent or 58 at idx 4): 5 comparisons -> Θ(n). Average case (uniform hit): (1+2+3+4+5)/5 = 3 comparisons -> Θ(n)."
        },
        visual: {
          title: "Linear Search Cost Across Input Cases (n = 5)",
          caption: "Position of target element determines Best (idx 0), Average (expected idx 2), and Worst (idx 4 / miss).",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "12", highlight: "success" },
              { index: "1", value: "25", highlight: "dim" },
              { index: "2", value: "37", highlight: "accent" },
              { index: "3", value: "44", highlight: "dim" },
              { index: "4", value: "58", highlight: "warn" }
            ],
            pointers: [
              { label: "Best (1 cmp)", cellIndex: 0, color: "success" },
              { label: "Avg (3 cmp)", cellIndex: 2, color: "accent" },
              { label: "Worst (5 cmp)", cellIndex: 4, color: "warn" }
            ],
            bracket: { from: 0, to: 4, label: "E[cmp] = (1+2+3+4+5)/5 = 3" }
          },
          components: [
            { label: "Index 0 (Best)", desc: "Target found immediately on first probe -> Ω(1) / Θ(1)." },
            { label: "Expected Position (Average)", desc: "Under uniform hit probability 1/n, expected probes = (n+1)/2 = 3." },
            { label: "Index 4 / Miss (Worst)", desc: "Scans all n = 5 elements before terminating -> Θ(n)." }
          ],
          walkthroughSteps: [
            "Best case checks A[0] = 12 and returns index 0 in 1 comparison (Θ(1)).",
            "Average case averages probe counts 1 through 5 under equal likelihood 1/5, yielding (5+1)/2 = 3 comparisons (Θ(n)).",
            "Worst case scans the entire array (hitting A[4] = 58 or missing completely) in 5 comparisons (Θ(n))."
          ]
        },
        examples: [
          {
            title: "Empirical Best/Average/Worst Comparison Counter (Java)",
            description: "Measures comparisons in Linear Search for first, middle, and missing keys.",
            language: "java",
            code: `public class CaseAnalysisDemo {
    static int linearSearchComparisons(int[] arr, int target) {
        int comps = 0;
        for (int x : arr) {
            comps++;
            if (x == target) return comps;
        }
        return comps;
    }

    public static void main(String[] args) {
        int[] a = {12, 25, 37, 44, 58};
        System.out.println("Best (12): " + linearSearchComparisons(a, 12));
        System.out.println("Mid  (37): " + linearSearchComparisons(a, 37));
        System.out.println("Worst(99): " + linearSearchComparisons(a, 99));
    }
}`,
            output: `Best (12): 1
Mid  (37): 3
Worst(99): 5`
          }
        ],
        comparisonTable: {
          title: "Case Comparison of Classical Algorithms",
          headers: ["Algorithm", "Best Case", "Average Case", "Worst Case"],
          rows: [
            ["Linear Search", "Θ(1)", "Θ(n)", "Θ(n)"],
            ["Binary Search", "Θ(1)", "Θ(log n)", "Θ(log n)"],
            ["Insertion Sort", "Θ(n)", "Θ(n²)", "Θ(n²)"],
            ["QuickSort (last-pivot)", "Θ(n log n)", "Θ(n log n)", "Θ(n²)"],
            ["Merge Sort", "Θ(n log n)", "Θ(n log n)", "Θ(n log n)"]
          ]
        },
        prosCons: {
          advantages: [
            "Worst-case analysis prevents denial-of-service degradation on adversarial inputs.",
            "Average-case analysis justifies high-speed randomized algorithms like QuickSort and Hash Tables."
          ],
          disadvantages: [
            "Average-case expectations can fail if real-world inputs are skewed or pre-sorted rather than uniform."
          ],
          useCases: [
            "Real-time & safety-critical software (requires worst-case guarantees).",
            "Search engines & hash tables (optimized for expected/average-case latency)."
          ]
        },
        examPoints: [
          "Every case can have its own tight Θ bound — never equate Big-O with worst case or Big-Ω with best case.",
          "If a key has probability p of being in the array and (1-p) of being absent, average Linear Search comparisons = p·(n+1)/2 + (1-p)·n.",
          "Amortized O(1) means m operations take O(m) total time in the WORST case, with zero probabilistic assumptions."
        ],
        relatedConceptIds: ["algo-big-o-omega-theta", "algo-binary-search", "algo-merge-vs-quick-sort"],
        quickRevision: [
          {
            id: "algo-rev-baw-1",
            type: "Scenario",
            question: "Why does Java's Arrays.sort(int[]) use Dual-Pivot QuickSort instead of Merge Sort, even though QuickSort has Θ(n²) worst case?",
            answer: "Better cache locality, in-place O(log n) space, and low constant factors in the average case (plus Introsort/pivot strategies mitigate worst-case inputs).",
            explanation:
              "For primitives where stability isn't needed, QuickSort's average-case constant factor outperforms Merge Sort while avoiding an O(n) auxiliary buffer."
          },
          {
            id: "algo-rev-baw-2",
            type: "Comparison",
            question: "How does amortized analysis differ from average-case analysis?",
            answer: "Amortized analysis guarantees worst-case average cost over any sequence of operations without probability; average-case relies on an input distribution.",
            explanation:
              "For example, vector doubling takes O(1) amortized time even under an adversarial sequence of push_backs."
          }
        ]
      },
      {
        id: "algo-recurrence-relations",
        title: "Recurrence Relations & Iterative Substitution",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Recurrence Solving",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "A recurrence relation expresses the running time $T(n)$ of a recursive algorithm on an input of size $n$ in terms of $T$ evaluated on strictly smaller subproblem sizes plus non-recursive combine work $f(n)$.",
        whyItExists:
          "Unlike iterative loops whose cost can be summed directly, recursive procedures invoke themselves; recurrences provide the exact algebraic equation needed to derive closed-form asymptotic bounds.",
        howItWorks:
          "To solve a recurrence by iterative substitution (back-substitution): (1) Write $T(n)$ in terms of $T(g(n)) + f(n)$. (2) Expand $T(g(n))$ recursively $k$ times until a clear pattern emerges in terms of $k$. (3) Choose $k$ such that the argument reaches the base case (e.g., $n / b^k = 1 \\implies k = \\log_b n$, or $n - k = 1 \\implies k = n - 1$). (4) Substitute $k$ and evaluate the resulting sum.",
        keyDetails: [
          "Divide-and-conquer recurrences divide n multiplicatively: T(n) = a·T(n/b) + f(n).",
          "Decrease-and-conquer recurrences reduce n additively: T(n) = T(n-1) + O(1) -> Θ(n), or T(n) = T(n-1) + n -> Θ(n²), or T(n) = 2T(n-1) + 1 -> Θ(2ⁿ).",
          "Substitution proof by induction guesses a bound (e.g., T(n) <= c·n log n) and verifies the inductive step; beware of subtle off-by-one constants requiring subtracting a lower-order term.",
          "Change of variables (e.g., letting n = 2^m) transforms tricky recurrences like T(n) = 2T(√n) + log n into S(m) = 2S(m/2) + m = Θ(m log m) = Θ(log n · log log n)."
        ],
        workedExample: {
          title: "Solving T(n) = 2T(n/2) + n by Back-Substitution (n = 8)",
          scenario:
            "Given T(n) = 2T(n/2) + n with base case T(1) = 1, expand iteratively for n = 2^k (specifically n = 8, k = 3).",
          expectedOutcome:
            "k=1: 2T(n/2) + n; k=2: 4T(n/4) + 2n; k=3: 8T(n/8) + 3n. For n = 8, T(8) = 8·T(1) + 3·8 = 8 + 24 = 32 = n(1 + log₂ n) = Θ(n log n)."
        },
        visual: {
          title: "Iterative Back-Substitution of T(n) = 2T(n/2) + n (n = 8)",
          caption: "Tracking recursive expansion steps k = 0..3 down to base case T(1) = 1.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step k = 0",
                statusNote: "Initial recurrence",
                cells: [
                  { label: "T(8) = 2T(4) + 8", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Step k = 1",
                statusNote: "Substitute T(4) = 2T(2) + 4",
                cells: [
                  { label: "4T(2)", highlight: "warn" },
                  { label: "+ 8 + 8 = + 2·8", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Step k = 2",
                statusNote: "Substitute T(2) = 2T(1) + 2",
                cells: [
                  { label: "8T(1)", highlight: "warn" },
                  { label: "+ 3·8 = + 24", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Base Case (k = log₂ 8 = 3)",
                statusNote: "Plug T(1) = 1",
                cells: [
                  { label: "8(1) + 24 = 32", highlight: "success" },
                  { label: "Closed: n + n log₂ n", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Branching Factor (2^k)", desc: "Number of active subproblems doubles at every substitution step." },
            { label: "Accumulated Work (k·n)", desc: "Each level adds n total combine work, accumulating k times." },
            { label: "Stopping Depth (log₂ n)", desc: "Subproblem size n/2^k reaches 1 when k = log₂ n." }
          ],
          walkthroughSteps: [
            "Start with T(n) = 2T(n/2) + n (at n = 8: T(8) = 2T(4) + 8).",
            "Expand T(4) = 2T(2) + 4 to get 4T(2) + 16 = 2²T(n/2²) + 2n.",
            "Expand one more time to reach base case 8T(1) + 24 = 2³T(n/2³) + 3n.",
            "With T(1) = 1, T(8) = 8 + 24 = 32, generalizing to T(n) = n + n log₂ n = Θ(n log n)."
          ]
        },
        examples: [
          {
            title: "Change-of-Variable Recurrence Solver Check (Python)",
            description: "Evaluates T(n) = 2T(sqrt(n)) + log2(n) vs its closed form Θ(log n · log log n).",
            language: "python",
            code: `import math

def T_sqrt(n):
    if n <= 2:
        return 1.0
    return 2 * T_sqrt(math.isqrt(n)) + math.log2(n)

for exp in [4, 16, 64, 256]:
    n = 2 ** exp
    val = T_sqrt(n)
    approx = math.log2(n) * math.log2(math.log2(n))
    print(f"n=2^{exp:<3d} | T(n)={val:7.2f} | logn*loglogn={approx:7.2f} | ratio={val/approx:.2f}")`,
            output: `n=2^4   | T(n)=  10.00 | logn*loglogn=   8.00 | ratio=1.25
n=2^16  | T(n)=  68.00 | logn*loglogn=  64.00 | ratio=1.06
n=2^64  | T(n)= 400.00 | logn*loglogn= 384.00 | ratio=1.04
n=2^256 | T(n)=2112.00 | logn*loglogn=2048.00 | ratio=1.03`
          }
        ],
        complexity: {
          notes:
            "Key recurrences: T(n-1)+1 = Θ(n); T(n-1)+n = Θ(n²); 2T(n-1)+1 = Θ(2ⁿ); T(n/2)+1 = Θ(log n); 2T(n/2)+n = Θ(n log n)."
        },
        prosCons: {
          advantages: [
            "Works on any recurrence, including decrease-and-conquer and √n forms where the Master Theorem does not apply.",
            "Produces exact constants, not just asymptotic order."
          ],
          disadvantages: [
            "Algebra gets tedious for uneven splits or multi-term recurrences like T(n) = T(n/3) + T(2n/3) + n."
          ],
          useCases: [
            "Deriving bounds for Binary Search, Towers of Hanoi, QuickSort, and Strassen's Matrix Multiplication.",
            "Solving non-Master-Theorem recurrences in competitive exams."
          ]
        },
        examPoints: [
          "T(n) = 2T(√n) + log n solves via m = log₂ n to S(m) = 2S(m/2) + m = Θ(m log m) = Θ(log n · log log n).",
          "T(n) = T(n-1) + 1/n expands to the Harmonic Series H_n = Θ(log n) — another classic non-Master-Theorem exam favorite!",
          "In inductive substitution proofs, if T(n) <= c·n doesn't work because of +1, strengthen the hypothesis to T(n) <= c·n - d."
        ],
        relatedConceptIds: ["algo-recursion-tree", "algo-master-theorem", "algo-divide-and-conquer"],
        quickRevision: [
          {
            id: "algo-rev-rec-1",
            type: "Technical",
            question: "What is the closed-form asymptotic bound for T(n) = T(n - 1) + 1/n?",
            answer: "Θ(log n).",
            explanation:
              "Expanding yields 1 + 1/2 + 1/3 + ... + 1/n, the Harmonic Number H_n, which satisfies ln(n) < H_n <= ln(n) + 1 = Θ(log n)."
          },
          {
            id: "algo-rev-rec-2",
            type: "Output-Based",
            question: "Solve T(n) = 2T(n - 1) + 1 with T(0) = 0.",
            answer: "2ⁿ - 1 = Θ(2ⁿ).",
            explanation:
              "Each decrease by 1 doubles the subproblems (Towers of Hanoi recurrence), expanding to 1 + 2 + 4 + ... + 2^(n-1) = 2ⁿ - 1."
          }
        ]
      },
      {
        id: "algo-recursion-tree",
        title: "Recursion Tree Method",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Recurrence Solving",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "The Recursion Tree method visualizes a recurrence as a rooted tree where each node stores the non-recursive work at that call and edges lead to its recursive subcalls, summing costs level by level.",
        whyItExists:
          "When subproblems have unequal sizes (such as $T(n/3) + T(2n/3) + n$), the Master Theorem cannot be applied directly; recursion trees expose both per-level sums and shortest/longest path depths immediately.",
        howItWorks:
          "Draw the root with non-recursive cost $f(n)$ and children labeled with subproblem costs $f(n_1), f(n_2), \\dots$ recursively. Compute the row sum at depth $i$, find the depth at which leaves hit size $1$, and sum all levels (often a geometric series or bounded by longest/shortest leaf depths). Finally, verify the resulting guess by mathematical induction.",
        keyDetails: [
          "Three geometric outcomes: (1) Root-dominated (decreasing geometric series -> Θ(f(n))), (2) Balanced across levels (-> level_cost × height), (3) Leaf-dominated (increasing geometric series -> Θ(number of leaves)).",
          "For uneven splits like T(n) = T(n/3) + T(2n/3) + n, all complete upper levels sum to n; the shortest path stops at log₃ n and the longest at log_(3/2) n.",
          "Because both n·log₃ n and n·log_(3/2) n differ only by a constant factor, uneven splits with linear combine work still yield Θ(n log n)!",
          "Always confirm tight bounds using induction when a tree is asymmetric and lower levels are partial."
        ],
        workedExample: {
          title: "Asymmetric Recursion Tree for T(n) = T(n/3) + T(2n/3) + n (n = 27)",
          scenario:
            "Trace the recursion tree of T(27) = T(9) + T(18) + 27 down two levels and identify shortest vs longest root-to-leaf depths.",
          expectedOutcome:
            "Level 0 = 27; Level 1 = 9 + 18 = 27; Level 2 = (3+6) + (6+12) = 27. Shortest leaf hits 1 at depth log₃ 27 = 3; longest branch (×2/3) reaches 1 near depth log_(3/2) 27 ≈ 8. Total cost lies between 27·3 and 27·8, hence Θ(n log n)."
        },
        visual: {
          title: "Asymmetric Recursion Tree: T(n) = T(n/3) + T(2n/3) + n",
          caption: "Every full level sums to n = 27; left branch shrinks fast (÷3) while right branch decays slower (×2/3).",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "r", x: 260, y: 38, label: "27", sub: "L0 sum=27", highlight: "accent" },
              { id: "l1", x: 140, y: 105, label: "9", sub: "n/3", highlight: "success" },
              { id: "r1", x: 380, y: 105, label: "18", sub: "2n/3 (L1=27)", highlight: "warn" },
              { id: "ll", x: 75, y: 175, label: "3", sub: "short path", highlight: "success" },
              { id: "lr", x: 200, y: 175, label: "6", sub: "2n/9", highlight: "dim" as unknown as "accent" },
              { id: "rl", x: 315, y: 175, label: "6", sub: "2n/9", highlight: "accent" },
              { id: "rr", x: 445, y: 175, label: "12", sub: "4n/9 (L2=27)", highlight: "warn" }
            ],
            edges: [
              { from: "r", to: "l1", label: "1/3", highlight: true },
              { from: "r", to: "r1", label: "2/3", highlight: true },
              { from: "l1", to: "ll", label: "1/3" },
              { from: "l1", to: "lr", label: "2/3" },
              { from: "r1", to: "rl", label: "1/3" },
              { from: "r1", to: "rr", label: "2/3", highlight: true }
            ]
          },
          components: [
            { label: "Per-Level Sum", desc: "9 + 18 = 27 and 3 + 6 + 6 + 12 = 27; full levels always cost n." },
            { label: "Shortest Branch (n/3^i)", desc: "Reaches base case 1 at depth log₃ n (gives lower bound Ω(n log n))." },
            { label: "Longest Branch (n·(2/3)^i)", desc: "Reaches base case 1 at depth log_(3/2) n (gives upper bound O(n log n))." }
          ],
          walkthroughSteps: [
            "Root represents T(27) with local combine cost 27.",
            "Level 1 splits into T(9) and T(18), whose local costs sum to 9 + 18 = 27.",
            "Level 2 splits into 3, 6, 6, 12, again summing to 27.",
            "Since shortest depth is log₃ n and longest depth is log_(3/2) n, total cost is Θ(n log n)."
          ]
        },
        examples: [
          {
            title: "Simulating Per-Level Cost in Asymmetric Tree (Python)",
            description: "Computes exact node costs by depth for T(n) = T(n//3) + T(2*n//3) + n.",
            language: "python",
            code: `from collections import defaultdict

levels = defaultdict(int)
def trace(n, depth=0):
    if n <= 1:
        levels[depth] += 1
        return
    levels[depth] += n
    trace(n // 3, depth + 1)
    trace((2 * n) // 3, depth + 1)

trace(27)
for d in sorted(levels):
    print(f"Level {d}: cost = {levels[d]}")`,
            output: `Level 0: cost = 27
Level 1: cost = 27
Level 2: cost = 27
Level 3: cost = 24
Level 4: cost = 19
Level 5: cost = 15
Level 6: cost = 9
Level 7: cost = 6
Level 8: cost = 3`
          }
        ],
        complexity: {
          notes:
            "T(n) = T(n/3) + T(2n/3) + n gives Θ(n log n), which models QuickSort with a consistent 1:2 pivot split!"
        },
        prosCons: {
          advantages: [
            "Handles asymmetric subproblem sizes and non-standard f(n) transparently.",
            "Builds deep geometric intuition for why Master Theorem cases work."
          ],
          disadvantages: [
            "Gives a strong candidate bound that technically still requires induction for formal rigor on irregular trees."
          ],
          useCases: [
            "Analyzing QuickSort with lopsided constant-fraction splits (e.g., 10% vs 90%).",
            "Analyzing median-of-medians selection: T(n) = T(n/5) + T(7n/10) + O(n) -> Θ(n)."
          ]
        },
        examPoints: [
          "Median-of-Medians recurrence T(n) = T(n/5) + T(7n/10) + cn has level sum (9/10)^i · cn, a decreasing geometric series totaling Θ(n)!",
          "Constant-fraction lopsided splits like 1/100 and 99/100 still achieve Θ(n log n) in divide-and-conquer sorting.",
          "Watch out for leaf-heavy trees like T(n) = 3T(n/2) + n: level sum grows as (3/2)^i · n, so total is dominated by the leaves Θ(n^(log₂ 3))."
        ],
        relatedConceptIds: ["algo-recurrence-relations", "algo-master-theorem", "algo-merge-vs-quick-sort"],
        quickRevision: [
          {
            id: "algo-rev-rt-1",
            type: "Technical",
            question: "In the recurrence T(n) = T(n/5) + T(7n/10) + n (Median of Medians), what is the total time complexity and why?",
            answer: "Θ(n), because level costs shrink geometrically as (9/10)^i · n.",
            explanation:
              "Since 1/5 + 7/10 = 9/10 < 1, the infinite geometric series ∑ (9/10)^i converges to 10n = Θ(n)."
          },
          {
            id: "algo-rev-rt-2",
            type: "Comparison",
            question: "For T(n) = T(n/3) + T(2n/3) + n, why is the longest branch depth log_(3/2) n instead of log₃ n?",
            answer: "Multiplying by 2/3 shrinks n slower than dividing by 3, so it takes log_(3/2) n steps to reach 1.",
            explanation:
              "Setting n·(2/3)^k = 1 gives (3/2)^k = n, so k = log_(3/2) n."
          }
        ]
      },
      {
        id: "algo-master-theorem",
        title: "The Master Theorem",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Recurrence Solving",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "The Master Theorem gives an instant closed-form asymptotic bound for divide-and-conquer recurrences of the form $T(n) = aT(n/b) + f(n)$ (with $a \\ge 1, b > 1$) by comparing $f(n)$ against the critical watershed polynomial $n^{\\log_b a}$.",
        whyItExists:
          "Most divide-and-conquer algorithms split inputs into $a$ equal subproblems of size $n/b$; the Master Theorem eliminates repetitive recursion-tree expansions during design and exams.",
        howItWorks:
          "Compute the leaf-growth watershed $n^{\\log_b a}$ and compare it polynomially against $f(n)$: (1) **Case 1 (Leaf-Heavy)**: If $f(n) = O(n^{\\log_b a - \\epsilon})$ for some $\\epsilon > 0$, then $T(n) = \\Theta(n^{\\log_b a})$. (2) **Case 2 (Balanced)**: If $f(n) = \\Theta(n^{\\log_b a} \\log^k n)$ for $k \\ge 0$, then $T(n) = \\Theta(n^{\\log_b a} \\log^{k+1} n)$. (3) **Case 3 (Root-Heavy)**: If $f(n) = \\Omega(n^{\\log_b a + \\epsilon})$ AND regularity $a f(n/b) \\le c f(n)$ holds for some $c < 1$, then $T(n) = \\Theta(f(n))$.",
        keyDetails: [
          "Polynomial difference ε > 0 is mandatory in Cases 1 and 3 — a mere log n gap (e.g., n log n vs n) is NOT enough for Case 3!",
          "Extended Case 2 handles polylogarithmic ties: e.g., T(n) = 2T(n/2) + n log n has k = 1, giving Θ(n log² n).",
          "Gap / Non-applicable cases: when f(n) = n / log n with n^(log_b a) = n, the gap is sub-polynomial, so Master Theorem fails (tree sum gives Θ(n log log n)).",
          "Also invalid when a < 1, b <= 1, non-monotone f(n), or unequal split sizes."
        ],
        workedExample: {
          title: "Classifying Three Canonical Recurrences via Master Theorem",
          scenario:
            "Evaluate (A) T(n) = 4T(n/2) + n, (B) T(n) = 2T(n/2) + n, and (C) T(n) = 2T(n/2) + n².",
          expectedOutcome:
            "(A) n^(log₂ 4) = n² dominates n by n¹ -> Case 1: Θ(n²). (B) n^(log₂ 2) = n ties n (k=0) -> Case 2: Θ(n log n). (C) n² dominates n by n¹ and 2(n/2)² = n²/2 <= (1/2)n² -> Case 3: Θ(n²)."
        },
        visual: {
          title: "Master Theorem Decision Map: f(n) vs n^(log_b a)",
          caption: "Comparing watershed n^(log_b a) with combine cost f(n) across the three cases.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "c1",
                title: "Case 1: Leaf-Heavy",
                subtitle: "f(n) ≪ n^(log_b a)",
                items: ["4T(n/2) + n", "n² vs n (ε = 1)", "Result: Θ(n²)"],
                tone: "warn"
              },
              {
                id: "c2",
                title: "Case 2: Balanced",
                subtitle: "f(n) ≈ n^(log_b a)·log^k n",
                items: ["2T(n/2) + n", "n vs n (k = 0)", "Result: Θ(n log n)"],
                tone: "accent"
              },
              {
                id: "c3",
                title: "Case 3: Root-Heavy",
                subtitle: "f(n) ≫ n^(log_b a)",
                items: ["2T(n/2) + n²", "n² vs n + regularity", "Result: Θ(n²)"],
                tone: "success"
              }
            ],
            links: [
              { from: "c1", to: "c2", label: "f(n) grows" },
              { from: "c2", to: "c3", label: "f(n) dominates" }
            ]
          },
          components: [
            { label: "Watershed n^(log_b a)", desc: "Represents total number of recursion-tree leaves." },
            { label: "Polynomial Gap ε", desc: "Ensures geometric series strictly increases (Case 1) or decreases (Case 3)." },
            { label: "Regularity Condition", desc: "a·f(n/b) ≤ c·f(n) prevents oscillating functions from violating root dominance." }
          ],
          walkthroughSteps: [
            "For T(n) = 4T(n/2) + n: watershed is n^(log₂ 4) = n². Since n = O(n^(2-1)), Case 1 yields Θ(n²).",
            "For T(n) = 2T(n/2) + n: watershed is n^(log₂ 2) = n. Since f(n) = Θ(n log⁰ n), Case 2 yields Θ(n log n).",
            "For T(n) = 2T(n/2) + n²: f(n) = n² = Ω(n^(1+1)) and 2(n/2)² = 0.5n² ≤ c·n², so Case 3 yields Θ(n²)."
          ]
        },
        examples: [
          {
            title: "Master Theorem Classifier Script (Python)",
            description: "Quick helper evaluating the watershed exponent log_b(a) and comparing against polynomial f(n) = n^d.",
            language: "python",
            code: `import math

def master_poly(a, b, d, k=0):
    crit = math.log(a, b)
    if d < crit - 1e-9:
        return f"Case 1 -> Theta(n^{crit:.2f})"
    elif abs(d - crit) <= 1e-9:
        return f"Case 2 -> Theta(n^{crit:.2f} * log^{k+1}(n))"
    else:
        return f"Case 3 -> Theta(n^{d:.2f} * log^{k}(n))"

print("4T(n/2)+n  :", master_poly(4, 2, 1))
print("2T(n/2)+n  :", master_poly(2, 2, 1))
print("2T(n/2)+n^2:", master_poly(2, 2, 2))
print("7T(n/2)+n^2:", master_poly(7, 2, 2))`,
            output: `4T(n/2)+n  : Case 1 -> Theta(n^2.00)
2T(n/2)+n  : Case 2 -> Theta(n^1.00 * log^1(n))
2T(n/2)+n^2: Case 3 -> Theta(n^2.00 * log^0(n))
7T(n/2)+n^2: Case 1 -> Theta(n^2.81)`
          }
        ],
        prosCons: {
          advantages: [
            "Solves 90% of divide-and-conquer recurrences in under 15 seconds.",
            "Highlights how reducing branching factor a (e.g., Strassen 8 -> 7, Karatsuba 4 -> 3) directly lowers n^(log_b a)."
          ],
          disadvantages: [
            "Does not apply to sub-polynomial gaps (n / log n), decrease-and-conquer (T(n-1)), or asymmetric splits."
          ],
          useCases: [
            "Analyzing Binary Search (a=1,b=2,f=1 -> Case 2: Θ(log n)), Merge Sort (Θ(n log n)), Karatsuba (a=3,b=2,f=n -> Θ(n^1.585)), and Strassen (a=7,b=2,f=n² -> Θ(n^2.807))."
          ]
        },
        examPoints: [
          "Trap: T(n) = 2T(n/2) + n log n is NOT Case 3 because n log n is not polynomially larger than n¹! Use Extended Case 2 (k = 1) to get Θ(n log² n).",
          "Trap: T(n) = 2T(n/2) + n / log n falls in the Case 1–2 gap; Master Theorem does NOT apply (true bound via tree is Θ(n log log n)).",
          "Karatsuba multiplication reduces 4 recursive calls to 3: T(n) = 3T(n/2) + n -> Θ(n^(log₂ 3)) ≈ Θ(n^1.585)."
        ],
        relatedConceptIds: ["algo-recurrence-relations", "algo-recursion-tree", "algo-divide-and-conquer"],
        quickRevision: [
          {
            id: "algo-rev-mt-1",
            type: "Output-Based",
            question: "What is the tight bound for T(n) = 2T(n/2) + n log n?",
            answer: "Θ(n log² n) via Extended Case 2.",
            explanation:
              "n^(log₂ 2) = n. Here f(n) = n log¹ n matches n · log^k n with k = 1, so T(n) = Θ(n log^(k+1) n) = Θ(n log² n)."
          },
          {
            id: "algo-rev-mt-2",
            type: "Conceptual",
            question: "Why can't the Master Theorem solve T(n) = 2^n T(n/2) + n^n or T(n) = T(n-1) + n?",
            answer: "In the first, a = 2^n is not constant; in the second, input size shrinks additively rather than dividing by a constant b > 1.",
            explanation:
              "The standard Master Theorem strictly requires constant a >= 1 and constant b > 1 in T(n) = aT(n/b) + f(n)."
          }
        ]
      }
    ]
  },
  {
    id: "algo-t-paradigms",
    title: "Problem-Solving Paradigms",
    moduleId: "algo-mod-paradigms",
    moduleTitle: "Module 2 · Problem-Solving Paradigms",
    summary:
      "Core algorithmic design paradigms: Brute Force, Divide & Conquer, Greedy Method, Dynamic Programming (Memoization vs Tabulation), Backtracking, Branch & Bound, and Randomized Algorithms.",
    concepts: [
      {
        id: "algo-brute-force",
        title: "Brute Force & Exhaustive Enumeration",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Exhaustive Search",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Brute force is a straightforward problem-solving paradigm that directly translates the problem specification into code by enumerating all candidate solutions until the desired one is found.",
        whyItExists:
          "It requires minimal design overhead, serves as a 100%-correct baseline oracle for stress-testing optimized algorithms, and remains optimal when no structure exists to prune candidates.",
        howItWorks:
          "Identify the complete candidate space (all pairs $(i,j)$, subsets $2^n$, or permutations $n!$), iterate systematically over every candidate without pruning, evaluate the objective/constraint predicate, and retain the valid or optimal result. Brute force can later be upgraded into Sliding Window, Hashing, or Dynamic Programming once redundant recomputation is spotted.",
        keyDetails: [
          "Common brute-force costs: O(n²) for all pairs, O(2ⁿ) for subset enumeration, and O(n!) for permutation search.",
          "Ideal as a differential/stress-test generator against fast greedy or DP solutions on small random inputs.",
          "Sometimes no algorithm beats exhaustive search asymptotically (e.g., finding a key in an unsorted array requires Ω(n)).",
          "Recognizing repeated work inside brute force (e.g., recomputing subarray sums) leads directly to prefix sums or sliding windows."
        ],
        workedExample: {
          title: "Maximum Subarray Sum by Exhaustive Pair Enumeration",
          scenario:
            "Given A = [-2, 1, -3, 4, -1, 2], enumerate all contiguous subarrays A[i..j] (0 ≤ i ≤ j < 6) to find the maximum sum.",
          expectedOutcome:
            "Out of 6×7/2 = 21 subarrays, A[3..5] = [4, -1, 2] yields maximum sum 5 in O(n²) with running sum (or O(n³) naive), vs O(n) via Kadane's algorithm."
        },
        visual: {
          title: "Brute-Force Subarray Scan on A = [-2, 1, -3, 4, -1, 2]",
          caption: "Testing all (i, j) ranges identifies the winning window [3..5] with sum 4 + (-1) + 2 = 5.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "-2", highlight: "dim" },
              { index: "1", value: "1", highlight: "dim" },
              { index: "2", value: "-3", highlight: "dim" },
              { index: "3", value: "4", highlight: "success" },
              { index: "4", value: "-1", highlight: "accent" },
              { index: "5", value: "2", highlight: "success" }
            ],
            pointers: [
              { label: "i = 3", cellIndex: 3, color: "success" },
              { label: "j = 5", cellIndex: 5, color: "success" }
            ],
            bracket: { from: 3, to: 5, label: "Best Pair (3,5): Sum = 5" }
          },
          components: [
            { label: "Outer Start i", desc: "Fixes subarray start index from 0 to n - 1." },
            { label: "Inner End j", desc: "Extends subarray end from i to n - 1, accumulating current sum." },
            { label: "Global Best", desc: "Updates maxSum = 5 when (i=3, j=5) beats prior best 4." }
          ],
          walkthroughSteps: [
            "Start with i = 0 (-2): testing j = 0..5 yields sums -2, -1, -4, 0, -1, 1 (best so far: 1).",
            "Advance through i = 1, 2; at i = 3 (value 4), j = 3 gives sum 4, j = 4 drops to 3, and j = 5 peaks at 5.",
            "Continue i = 4, 5; no subsequent pair exceeds 5, returning 5 after checking all 21 subarrays."
          ]
        },
        examples: [
          {
            title: "O(n²) Brute Force vs Stress-Test Baseline (C++)",
            description: "All-pairs subarray maximum using incremental sum.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxSubarrayBrute(const vector<int>& a) {
    int best = a[0], n = a.size();
    for (int i = 0; i < n; i++) {
        int cur = 0;
        for (int j = i; j < n; j++) {
            cur += a[j];
            best = max(best, cur);
        }
    }
    return best;
}

int main() {
    cout << "Max Subarray Sum: " << maxSubarrayBrute({-2, 1, -3, 4, -1, 2}) << endl;
    return 0;
}`,
            output: "Max Subarray Sum: 5"
          }
        ],
        complexity: {
          timeBest: "O(n²)",
          timeAverage: "O(n²)",
          timeWorst: "O(n²)",
          space: "O(1)",
          notes: "Can degrade to O(n³) if inner sum is recomputed from scratch; Kadane's/Sliding Window improves it to O(n)."
        },
        prosCons: {
          advantages: [
            "Simple, bug-resistant, and requires zero complex data structures.",
            "Guaranteed exact correctness — ideal as a stress-testing oracle."
          ],
          disadvantages: [
            "Exponential O(2ⁿ)/O(n!) or quadratic O(n²) blowup makes it infeasible for large n."
          ],
          useCases: [
            "Small input constraints (n ≤ 20 for subsets, n ≤ 10 for permutations).",
            "Validating tricky greedy/DP solutions against random test cases."
          ]
        },
        examPoints: [
          "Even brute force can be optimized modestly: keeping a running sum cuts O(n³) all-subarrays down to O(n²).",
          "In 1-second judge limits (~10⁸ ops), O(n²) handles n ≈ 5,000, O(2ⁿ) handles n ≈ 22, and O(n!) handles n ≈ 11."
        ],
        relatedConceptIds: ["algo-design-fundamentals", "dsa-arr-sliding-window", "algo-backtracking"],
        quickRevision: [
          {
            id: "algo-rev-bf-1",
            type: "Scenario",
            question: "You need to test a tricky O(n log n) algorithm before submitting. How can brute force help?",
            answer: "Write a simple brute-force version and run differential stress-testing on thousands of small random inputs.",
            explanation:
              "Comparing outputs on small n catches subtle boundary bugs in the fast algorithm immediately."
          },
          {
            id: "algo-rev-bf-2",
            type: "Technical",
            question: "How many candidate subsets does brute-force subset sum check for n = 20 elements?",
            answer: "2²⁰ = 1,048,576 subsets.",
            explanation:
              "Each element has 2 choices (include or exclude), producing 2ⁿ total subsets."
          }
        ]
      },
      {
        id: "algo-divide-and-conquer",
        title: "Divide and Conquer Paradigm",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Decomposition Paradigms",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Divide and Conquer solves a problem by recursively breaking it into smaller, independent subproblems of the same type, solving the subproblems down to a base case, and combining their solutions.",
        whyItExists:
          "Breaking quadratic $O(n^2)$ work into balanced subproblems reduces complexity to $O(n \\log n)$ or sub-quadratic exponents (like Karatsuba's $n^{1.585}$) and naturally unlocks parallel execution.",
        howItWorks:
          "Every Divide-and-Conquer algorithm follows three phases: (1) **Divide**: partition input of size $n$ into $a$ disjoint subproblems of size $\\approx n/b$. (2) **Conquer**: solve subproblems recursively (or directly if $n$ reaches base threshold). (3) **Combine**: merge subproblem answers into the global answer in $f(n)$ time. Notice subproblems are **independent** (unlike Dynamic Programming, where subproblems overlap).",
        keyDetails: [
          "Subproblems in Divide & Conquer do NOT overlap; solving independent pieces avoids exponential blowup.",
          "Decrease-and-Conquer (e.g., Binary Search) is a special case with a = 1 recursive branch.",
          "Classic examples: Merge Sort, QuickSort, Binary Search, Strassen's Matrix Multiplication, Karatsuba Multiplication, Closest Pair of Points, FFT.",
          "Combine step is often where the magic lives: e.g., counting inversions during Merge Sort's merge phase in O(n)."
        ],
        workedExample: {
          title: "Divide-and-Conquer Merge Sort on [38, 27, 43, 3]",
          scenario:
            "Split A = [38, 27, 43, 3] recursively into singletons and merge sorted halves upward.",
          expectedOutcome:
            "Divide: [38,27] & [43,3] -> [38],[27],[43],[3]. Combine: [27,38] & [3,43] -> [3, 27, 38, 43] in Θ(n log n) time."
        },
        visual: {
          title: "Divide & Conquer Execution Tree on [38, 27, 43, 3]",
          caption: "Top-down splitting into independent subarrays followed by bottom-up linear merging.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "root", x: 270, y: 38, label: "[38, 27, 43, 3]", sub: "Divide -> [3,27,38,43]", highlight: "accent" },
              { id: "l", x: 145, y: 108, label: "[38, 27]", sub: "Merged -> [27, 38]", highlight: "success" },
              { id: "r", x: 395, y: 108, label: "[43, 3]", sub: "Merged -> [3, 43]", highlight: "success" },
              { id: "ll", x: 80, y: 180, label: "[38]", sub: "base", highlight: "warn" },
              { id: "lr", x: 205, y: 180, label: "[27]", sub: "base", highlight: "warn" },
              { id: "rl", x: 335, y: 180, label: "[43]", sub: "base", highlight: "warn" },
              { id: "rr", x: 460, y: 180, label: "[3]", sub: "base", highlight: "warn" }
            ],
            edges: [
              { from: "root", to: "l", label: "left" },
              { from: "root", to: "r", label: "right" },
              { from: "l", to: "ll" },
              { from: "l", to: "lr" },
              { from: "r", to: "rl" },
              { from: "r", to: "rr" }
            ]
          },
          components: [
            { label: "Divide", desc: "O(1) midpoint calculation m = (l + r) / 2 splits array into disjoint halves." },
            { label: "Conquer", desc: "Single-element arrays [38], [27], [43], [3] are trivially sorted." },
            { label: "Combine", desc: "Two-pointer merge combines [27, 38] and [3, 43] into [3, 27, 38, 43] in O(n)." }
          ],
          walkthroughSteps: [
            "Divide [38, 27, 43, 3] at midpoint into [38, 27] and [43, 3].",
            "Divide again into four singleton base cases [38], [27], [43], [3].",
            "Combine left pair into [27, 38] and right pair into [3, 43].",
            "Final merge compares 27 vs 3 -> emits 3, then 27, 38, 43 -> [3, 27, 38, 43]."
          ]
        },
        examples: [
          {
            title: "Divide-and-Conquer Inversion Counter (Python)",
            description: "Augments Merge Sort's combine step to count out-of-order pairs in O(n log n).",
            language: "python",
            code: `def count_inversions(arr):
    if len(arr) <= 1:
        return arr, 0
    mid = len(arr) // 2
    left, inv_l = count_inversions(arr[:mid])
    right, inv_r = count_inversions(arr[mid:])
    merged, inv_c, i, j = [], 0, 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i]); i += 1
        else:
            merged.append(right[j]); j += 1
            inv_c += len(left) - i
    merged.extend(left[i:]); merged.extend(right[j:])
    return merged, inv_l + inv_r + inv_c

sorted_arr, total_inv = count_inversions([38, 27, 43, 3])
print("Sorted:", sorted_arr, "| Inversions:", total_inv)`,
            output: "Sorted: [3, 27, 38, 43] | Inversions: 4"
          }
        ],
        complexity: {
          timeBest: "Θ(n log n)",
          timeAverage: "Θ(n log n)",
          timeWorst: "Θ(n log n)",
          space: "O(n) for Merge Sort / O(log n) stack",
          notes: "General D&C follows T(n) = aT(n/b) + f(n) analyzed by the Master Theorem."
        },
        prosCons: {
          advantages: [
            "Achieves major asymptotic speedups (O(n²) -> O(n log n) or Strassen's O(n^2.807)).",
            "Independent subproblems parallelize cleanly across multi-core CPUs."
          ],
          disadvantages: [
            "Recursion stack overhead and auxiliary memory (e.g., O(n) in Merge Sort) hurt tiny inputs."
          ],
          useCases: [
            "Sorting, Fast Fourier Transform (FFT), Closest Pair of Points, and big-integer multiplication."
          ]
        },
        examPoints: [
          "D&C vs Dynamic Programming: D&C has DISJOINT subproblems; DP has OVERLAPPING subproblems.",
          "Counting inversions on [38, 27, 43, 3]: pairs are (38,27), (38,3), (27,3), (43,3) = 4 inversions in O(n log n).",
          "Strassen reduces 2×2 block multiplications from 8 to 7, cutting matrix multiplication from O(n³) to O(n^2.807)."
        ],
        relatedConceptIds: ["algo-master-theorem", "algo-merge-vs-quick-sort", "algo-dynamic-programming"],
        quickRevision: [
          {
            id: "algo-rev-dc-1",
            type: "Comparison",
            question: "What fundamental structural property separates Divide and Conquer from Dynamic Programming?",
            answer: "Divide and Conquer solves independent (non-overlapping) subproblems, whereas DP solves overlapping subproblems.",
            explanation:
              "Applying pure D&C when subproblems overlap (like naive Fibonacci) wastes exponential time recomputing identical states."
          },
          {
            id: "algo-rev-dc-2",
            type: "Technical",
            question: "Which Divide and Conquer algorithm reduces standard 2×2 block multiplications from 8 to 7?",
            answer: "Strassen's Matrix Multiplication Algorithm.",
            explanation:
              "Its recurrence T(n) = 7T(n/2) + Θ(n²) yields Θ(n^(log₂ 7)) ≈ Θ(n^2.807)."
          }
        ]
      },
      {
        id: "algo-greedy-method",
        title: "Greedy Method & Exchange Arguments",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Optimization Paradigms",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "The Greedy paradigm constructs an optimal solution iteratively by always making the locally optimal choice at each step, never reconsidering past decisions.",
        whyItExists:
          "When a problem admits a provable greedy choice, it avoids exploring exponential search trees or full DP tables, solving optimization tasks in fast $O(n \\log n)$ sorting-plus-scan time.",
        howItWorks:
          "Two properties must hold for greedy optimality: (1) **Greedy Choice Property**: a global optimum can be reached by picking the locally best option first (proven via an Exchange Argument showing any optimal solution can swap in the greedy choice without worsening cost). (2) **Optimal Substructure**: after making the greedy choice, the remaining subproblem also has an optimal solution. If either fails (as in 0/1 Knapsack), greedy produces a suboptimal result and DP is needed.",
        keyDetails: [
          "Exchange Argument proof: assume an optimal solution differs from the greedy choice; swap the first differing item with the greedy choice and show feasibility + non-worsening cost.",
          "Classic exact greedy algorithms: Activity Selection (earliest finish time), Fractional Knapsack (highest value/weight ratio), Huffman Coding, Dijkstra (non-negative weights), Prim & Kruskal MST.",
          "Counterexample alert: Greedy fails on 0/1 Knapsack (items cannot be split) and arbitrary Coin Change (e.g., coins {1, 3, 4} for target 6 -> greedy picks 4+1+1=3 coins vs optimal 3+3=2 coins)."
        ],
        workedExample: {
          title: "Activity Selection via Earliest Finish Time",
          scenario:
            "Schedule maximum non-overlapping activities from A1[1,3], A2[2,5], A3[4,6], A4[5,8] (already sorted by finish time).",
          expectedOutcome:
            "Pick A1[1,3] (finishes earliest at 3) -> A2[2,5] conflicts (2 < 3) -> pick A3[4,6] (4 ≥ 3) -> A4[5,8] conflicts (5 < 6). Optimal count = 2 ({A1, A3})."
        },
        visual: {
          title: "Greedy Activity Selection Timeline (Earliest Finish First)",
          caption: "Selecting the earliest-finishing compatible activity leaves maximum remaining timeline.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Time 0..8",
            rows: [
              {
                lane: "A1 [1, 3]",
                segments: [{ label: "PICK A1 (fin=3)", startPct: 12.5, widthPct: 25, tone: "success" }]
              },
              {
                lane: "A2 [2, 5]",
                segments: [{ label: "CONFLICT (2 < 3)", startPct: 25, widthPct: 37.5, tone: "error" }]
              },
              {
                lane: "A3 [4, 6]",
                segments: [{ label: "PICK A3 (fin=6)", startPct: 50, widthPct: 25, tone: "success" }]
              },
              {
                lane: "A4 [5, 8]",
                segments: [{ label: "CONFLICT (5 < 6)", startPct: 62.5, widthPct: 37.5, tone: "error" }]
              }
            ]
          },
          components: [
            { label: "Sort Criterion", desc: "Sort by finish time ascending (NOT start time or shortest duration, both fail!)." },
            { label: "Selected Set", desc: "A1 [1,3] and A3 [4,6] are non-overlapping and finish earliest." },
            { label: "Greedy Invariant", desc: "No optimal schedule can fit more activities because A1 frees the resource earliest." }
          ],
          walkthroughSteps: [
            "Sort activities by end time: A1(3), A2(5), A3(6), A4(8).",
            "Select A1 [1,3]; current free time becomes 3.",
            "Skip A2 [2,5] since start 2 < 3; select A3 [4,6] since 4 >= 3, updating free time to 6.",
            "Skip A4 [5,8] since 5 < 6; terminate with optimal subset {A1, A3} of size 2."
          ]
        },
        examples: [
          {
            title: "Activity Selection Greedy Scheduler (C++)",
            description: "Sorts intervals by finish time and greedily appends compatible tasks.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

struct Act { int id, start, end; };

int main() {
    vector<Act> acts = {{2,2,5}, {1,1,3}, {4,5,8}, {3,4,6}};
    sort(acts.begin(), acts.end(), [](const Act& a, const Act& b) {
        return a.end < b.end;
    });
    int lastEnd = -1;
    for (auto& a : acts) {
        if (a.start >= lastEnd) {
            cout << "Pick A" << a.id << " [" << a.start << "," << a.end << "]\\n";
            lastEnd = a.end;
        }
    }
    return 0;
}`,
            output: `Pick A1 [1,3]
Pick A3 [4,6]`
          }
        ],
        complexity: {
          timeBest: "O(n log n)",
          timeAverage: "O(n log n)",
          timeWorst: "O(n log n)",
          space: "O(1) auxiliary (after sort)",
          notes: "Dominated by sorting by greedy key; O(n) if inputs are pre-sorted."
        },
        prosCons: {
          advantages: [
            "Fast O(n log n) or O(n) execution with minimal memory.",
            "Simple implementation once the right greedy key is identified."
          ],
          disadvantages: [
            "Only optimal when both Greedy Choice Property and Optimal Substructure hold; deceptive wrong keys (e.g., shortest-duration activity) fail silently."
          ],
          useCases: [
            "Interval scheduling, Fractional Knapsack, Huffman compression, MST (Prim/Kruskal), and Dijkstra shortest paths."
          ]
        },
        examPoints: [
          "Activity Selection: sorting by EARLIEST FINISH TIME is optimal; sorting by earliest start time or shortest duration FAILS.",
          "Fractional Knapsack -> Greedy by value/weight ratio works in O(n log n); 0/1 Knapsack -> Greedy FAILS (requires DP).",
          "Huffman coding greedily merges the two smallest frequencies via a Min-Heap in O(n log n)."
        ],
        relatedConceptIds: ["algo-dynamic-programming", "dsa-graph-prim", "dsa-graph-kruskal", "dsa-graph-dijkstra"],
        quickRevision: [
          {
            id: "algo-rev-gr-1",
            type: "Scenario",
            question: "Given activities [0,10], [1,3], [4,6], why does sorting by earliest start time fail?",
            answer: "Picking [0,10] blocks both [1,3] and [4,6], yielding 1 activity instead of the optimal 2.",
            explanation:
              "Earliest start time ignores how long the activity occupies the resource; earliest finish time minimizes resource lockup."
          },
          {
            id: "algo-rev-gr-2",
            type: "Comparison",
            question: "What two properties must hold for a Greedy algorithm to guarantee global optimality?",
            answer: "Greedy Choice Property and Optimal Substructure.",
            explanation:
              "Optimal Substructure alone is shared with DP; the Greedy Choice Property ensures you never need to backtrack."
          }
        ]
      },
      {
        id: "algo-dynamic-programming",
        title: "Dynamic Programming Fundamentals",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Dynamic Programming",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Dynamic Programming (DP) solves optimization and counting problems by breaking them into **overlapping subproblems** with **optimal substructure**, storing each subproblem result once so it is never recomputed.",
        whyItExists:
          "Naive recursion on overlapping subproblems blows up exponentially ($O(2^n)$), while Greedy fails whenever local choices cannot be decoupled from future constraints (like 0/1 Knapsack); DP achieves polynomial or pseudo-polynomial exactness.",
        howItWorks:
          "Designing a DP solution follows four steps: (1) **Define State**: e.g., $dp[i][w]$ = max value using items $1..i$ within capacity $w$. (2) **Formulate Transition (Bellman Principle)**: relate $dp[i][w]$ to smaller solved states: $\\max(dp[i-1][w],\\; v_i + dp[i-1][w - w_i])$. (3) **Base Cases**: $dp[0][w] = 0, dp[i][0] = 0$. (4) **Evaluation Order / Reconstruction**: compute iteratively (tabulation) or recursively with cache (memoization) and optionally backtrack parent choices.",
        keyDetails: [
          "Two prerequisites for DP: Overlapping Subproblems + Optimal Substructure (Bellman's Principle of Optimality).",
          "Longest Simple Path in a graph with cycles does NOT satisfy unweighted optimal substructure if paths share vertices, so standard DP does not apply.",
          "0/1 Knapsack runs in O(n·W), which is pseudo-polynomial (polynomial in numeric capacity W, exponential in bit-length log W).",
          "Space optimization: when row i only depends on row i-1 (as in 0/1 Knapsack or LCS), space compresses from O(n·W) to O(W)."
        ],
        workedExample: {
          title: "0/1 Knapsack DP Table (W = 5, 3 Items)",
          scenario:
            "Items: #1 (w=2, v=3), #2 (w=3, v=4), #3 (w=4, v=5). Compute dp[i][w] for i = 0..3 and w = 0..5.",
          expectedOutcome:
            "At dp[3][5], excluding item 3 gives dp[2][5] = 7 (items #1 + #2, weight 2+3=5, value 3+4=7), beating 5 + dp[2][1] = 5. Optimal value = 7."
        },
        visual: {
          title: "0/1 Knapsack DP State Table (Items 1..3, Capacity 0..5)",
          caption: "Highlighted cells trace the optimal decision dp[3][5] = 7 coming from dp[2][5] = 3 + 4.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["i=0 (∅)", "i=1 (w=2,v=3)", "i=2 (w=3,v=4)", "i=3 (w=4,v=5)"],
            colHeaders: ["w=0", "w=1", "w=2", "w=3", "w=4", "w=5"],
            cells: [
              [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
              [{ value: "0" }, { value: "0" }, { value: "3", highlight: "accent" }, { value: "3" }, { value: "3" }, { value: "3" }],
              [{ value: "0" }, { value: "0" }, { value: "3", highlight: "accent" }, { value: "4" }, { value: "4" }, { value: "7", highlight: "success" }],
              [{ value: "0" }, { value: "0" }, { value: "3" }, { value: "4" }, { value: "5", highlight: "warn" }, { value: "7", highlight: "success" }]
            ],
            footnote: "dp[3][5] = max(dp[2][5]=7, 5 + dp[2][1]=5) = 7"
          },
          components: [
            { label: "Row i=1", desc: "Item #1 (w=2, v=3) raises capacities w >= 2 to value 3." },
            { label: "Row i=2, w=5", desc: "Combines Item #2 (v=4) with dp[1][5-3]=3 to reach value 7." },
            { label: "Row i=3, w=5", desc: "Item #3 (v=5) only leaves w=1 (dp[2][1]=0), so dp[2][5]=7 wins." }
          ],
          walkthroughSteps: [
            "Initialize row i=0 and column w=0 to 0 (no items or zero capacity yields 0 value).",
            "Row i=1 sets dp[1][2..5] = 3 because item #1 fits from weight 2 onward.",
            "Row i=2 at w=5 computes max(dp[1][5]=3, 4 + dp[1][2]=4+3) = 7.",
            "Row i=3 at w=5 computes max(dp[2][5]=7, 5 + dp[2][1]=5) = 7, selecting items #1 and #2."
          ]
        },
        examples: [
          {
            title: "Space-Optimized 0/1 Knapsack (Java)",
            description: "Iterates weight backward from W down to w[i] so each item is used at most once in O(W) space.",
            language: "java",
            code: `public class KnapsackDP {
    static int knapSack(int W, int[] wt, int[] val) {
        int[] dp = new int[W + 1];
        for (int i = 0; i < wt.length; i++) {
            for (int w = W; w >= wt[i]; w--) {
                dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);
            }
        }
        return dp[W];
    }

    public static void main(String[] args) {
        int[] wt = {2, 3, 4}, val = {3, 4, 5};
        System.out.println("Optimal Value: " + knapSack(5, wt, val));
    }
}`,
            output: "Optimal Value: 7"
          }
        ],
        complexity: {
          timeBest: "O(n·W)",
          timeAverage: "O(n·W)",
          timeWorst: "O(n·W)",
          space: "O(n·W) full table / O(W) optimized",
          notes: "Pseudo-polynomial in capacity W; classical DP families include LCS (O(mn)), Matrix Chain (O(n³)), and Floyd-Warshall (O(V³))."
        },
        prosCons: {
          advantages: [
            "Transforms exponential overlapping recursion into polynomial/pseudo-polynomial exact solutions.",
            "Guaranteed global optimality unlike Greedy heuristics."
          ],
          disadvantages: [
            "State space explodes exponentially if state tracks large subsets (e.g., TSP O(n²·2ⁿ)) or huge numeric weights."
          ],
          useCases: [
            "0/1 Knapsack, Longest Common Subsequence (diff tools), Edit Distance, Matrix Chain Multiplication, and Shortest Paths."
          ]
        },
        examPoints: [
          "DP requires BOTH Overlapping Subproblems and Optimal Substructure.",
          "In 1D space-optimized 0/1 Knapsack, iterate w DOWNWARD (W -> wt[i]); iterating upward turns it into Unbounded Knapsack!",
          "Matrix Chain Multiplication takes O(n³) time and O(n²) space; Longest Common Subsequence takes O(m·n) time."
        ],
        relatedConceptIds: ["algo-memoization", "algo-tabulation", "algo-greedy-method"],
        quickRevision: [
          {
            id: "algo-rev-dp-1",
            type: "Technical",
            question: "Why must the inner loop in 1D 0/1 Knapsack iterate w from W down to wt[i]?",
            answer: "To ensure dp[w - wt[i]] still reflects the previous item row (i - 1) rather than reusing item i multiple times.",
            explanation:
              "Iterating w upward from wt[i] to W reads already-updated entries from row i, which solves Unbounded Knapsack instead."
          },
          {
            id: "algo-rev-dp-2",
            type: "Conceptual",
            question: "Why is O(n·W) called pseudo-polynomial rather than truly polynomial?",
            answer: "Because W is represented in log₂ W input bits, so W is exponential in the bit-length of the input.",
            explanation:
              "If W = 2^k, the input size is O(n + k) bits, while O(n·2^k) time grows exponentially in k."
          }
        ]
      },
      {
        id: "algo-memoization",
        title: "Memoization (Top-Down Dynamic Programming)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Dynamic Programming",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Memoization is a top-down Dynamic Programming technique that preserves the natural recursive formulation of a problem while caching each computed subproblem state in a lookup table to avoid redundant calls.",
        whyItExists:
          "Writing bottom-up loops for complex recurrences (such as tree DP, digit DP, or sparse states) can be error-prone; memoization lets you keep the intuitive top-down recurrence and still eliminate exponential re-evaluations.",
        howItWorks:
          "Wrap the recursive function `solve(state)` with a lookup table (array or hash map) initialized to an uncomputed sentinel (e.g., `-1`). Before computing a subproblem, check if `memo[state]` is already populated: on a cache hit, return `memo[state]` in $O(1)$; on a cache miss, recurse on dependencies, store the result in `memo[state]`, and return it. Only reachable states are ever evaluated.",
        keyDetails: [
          "Computes states lazily on demand — ideal when only a sparse fraction of the total state table is reachable.",
          "Total runtime = (number of distinct reachable states) × (transition work per state).",
          "Incurs recursion call-stack overhead O(recursion depth), risking stack overflow if depth exceeds ~10⁴–10⁵ in C++/Java/Python.",
          "Pure functions only: memoization breaks if the recursive helper depends on mutable global state outside its parameter tuple."
        ],
        workedExample: {
          title: "Top-Down Memoized Fibonacci F(5)",
          scenario:
            "Compare naive F(5) recursion (15 calls) against memoized F(5) storing memo[0..5] = [-1, -1, -1, -1, -1, -1].",
          expectedOutcome:
            "Left-first recursion computes F(5)->F(4)->F(3)->F(2)->F(1),F(0), filling memo=[0,1,1,2,3,5]. Right branches F(1), F(2), F(3) become instant O(1) cache hits, cutting calls from 15 to 9 (and for F(n), from O(2ⁿ) to O(n))."
        },
        visual: {
          title: "Memoized Recursion Tree for F(5) Showing Pruned Cache Hits",
          caption: "Dashed red/pruned nodes hit memo[] in O(1) instead of expanding duplicate subtrees.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "f5", x: 260, y: 35, label: "F(5)=5", sub: "save memo[5]", highlight: "accent" },
              { id: "f4", x: 165, y: 92, label: "F(4)=3", sub: "save memo[4]", highlight: "accent" },
              { id: "f3r", x: 385, y: 92, label: "F(3)=2", sub: "CACHE HIT!", highlight: "pruned" },
              { id: "f3", x: 105, y: 148, label: "F(3)=2", sub: "save memo[3]", highlight: "accent" },
              { id: "f2r", x: 245, y: 148, label: "F(2)=1", sub: "CACHE HIT!", highlight: "pruned" },
              { id: "f2", x: 65, y: 200, label: "F(2)=1", sub: "base+hit", highlight: "success" },
              { id: "f1r", x: 165, y: 200, label: "F(1)=1", sub: "CACHE HIT!", highlight: "pruned" }
            ],
            edges: [
              { from: "f5", to: "f4", highlight: true },
              { from: "f5", to: "f3r", dashed: true, label: "hit" },
              { from: "f4", to: "f3", highlight: true },
              { from: "f4", to: "f2r", dashed: true, label: "hit" },
              { from: "f3", to: "f2", highlight: true },
              { from: "f3", to: "f1r", dashed: true, label: "hit" }
            ]
          },
          components: [
            { label: "Active Spine (Blue)", desc: "First-time visits compute F(2), F(3), F(4), F(5) sequentially." },
            { label: "Cache Hits (Pruned)", desc: "Right-child calls F(1), F(2), F(3) read memo[] in O(1) without descending." },
            { label: "Complexity Collapse", desc: "Converts O(φⁿ) tree into a linear O(n) spine of unique states." }
          ],
          walkthroughSteps: [
            "F(5) descends left to F(4) -> F(3) -> F(2), which hits base cases F(1)=1 and F(0)=0 and caches memo[2]=1.",
            "Returning to F(3), its right call F(1) returns 1 immediately and caches memo[3]=2.",
            "Returning to F(4), its right call F(2) hits memo[2]=1 in O(1) (no subtree expansion) and caches memo[4]=3.",
            "Finally F(5)'s right call F(3) hits memo[3]=2 in O(1), yielding F(5)=5 in 9 total calls."
          ]
        },
        examples: [
          {
            title: "Top-Down Memoized Fibonacci Counter (Python)",
            description: "Tracks recursive invocations with memoization vs naive recursion.",
            language: "python",
            code: `calls = 0
def fib_memo(n, memo={}):
    global calls
    calls += 1
    if n <= 1:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    return memo[n]

print("F(5) =", fib_memo(5), "| Total calls =", calls)`,
            output: "F(5) = 5 | Total calls = 9"
          }
        ],
        complexity: {
          timeBest: "O(n) for F(n) / O(states × transition)",
          timeAverage: "O(states × transition)",
          timeWorst: "O(states × transition)",
          space: "O(states) cache + O(depth) recursion stack",
          notes: "Faster than tabulation when only a sparse subset of states is reachable."
        },
        prosCons: {
          advantages: [
            "Direct 1-to-1 translation of recursive mathematical recurrences.",
            "Skips unreachable DP states automatically (lazy evaluation)."
          ],
          disadvantages: [
            "Recursion call-stack frames can trigger StackOverflowError for deep inputs (e.g., n = 10⁵).",
            "Harder to apply sliding-row memory compression (O(n·W) -> O(W)) compared to tabulation."
          ],
          useCases: [
            "Tree DP, Graph DAG longest paths, Digit DP, and game-theory Minimax states."
          ]
        },
        examPoints: [
          "Without memoization, Fibonacci takes Θ(φⁿ) ≈ Θ(1.618ⁿ) time; with memoization, Θ(n) time and Θ(n) space.",
          "Memoization uses a sentinel value (like -1) that cannot be a valid DP answer; if -1 is valid, track a separate boolean `visited` array.",
          "Python's `@functools.lru_cache(None)` implements automatic memoization on hashable arguments."
        ],
        relatedConceptIds: ["algo-dynamic-programming", "algo-tabulation", "algo-recurrence-relations"],
        quickRevision: [
          {
            id: "algo-rev-mem-1",
            type: "Comparison",
            question: "When might top-down memoization actually run faster than bottom-up tabulation?",
            answer: "When most states in the full DP table are unreachable from the target state.",
            explanation:
              "Memoization evaluates states lazily on demand, whereas tabulation fills every entry in the table."
          },
          {
            id: "algo-rev-mem-2",
            type: "Technical",
            question: "What happens if a memoized DP problem allows negative valid answers (like -1) and you initialize memo[] to -1?",
            answer: "Every -1 state will be mistaken for uncomputed, silently destroying memoization and causing exponential runtime.",
            explanation:
              "Use an out-of-range sentinel (e.g., INF or None) or a separate `computed[]` boolean table."
          }
        ]
      },
      {
        id: "algo-tabulation",
        title: "Tabulation (Bottom-Up Dynamic Programming)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Dynamic Programming",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Tabulation is a bottom-up Dynamic Programming approach that iteratively fills a DP table from base cases upward in topological dependency order, avoiding recursion altogether.",
        whyItExists:
          "Eliminating recursion removes function-call overhead and stack-overflow risk, improves CPU cache locality through sequential array scans, and enables rolling-array space compression.",
        howItWorks:
          "Allocate the DP array/matrix, initialize base entries (e.g., `dp[0] = 0`), determine an iteration order where every state's dependencies are computed strictly before the state itself (topological order of the subproblem DAG), and fill the table using nested loops until the target entry `dp[target]` is reached.",
        keyDetails: [
          "Iterative execution means zero call-stack frames — safe for n = 10⁶+ where recursion would overflow.",
          "Space Optimization (Rolling Array): if dp[i] only depends on dp[i-1] (or dp[i-1], dp[i-2]), keep just 1–2 variables or 1D rows instead of an O(n²) table.",
          "Requires careful dependency ordering: e.g., interval DP (`dp[i][j]`) must iterate by increasing interval length `len = 1..n`, NOT naive `i = 0..n`."
        ],
        workedExample: {
          title: "Bottom-Up Minimum Coin Change (Coins = {1, 3, 4}, Target = 6)",
          scenario:
            "Compute dp[x] = minimum coins summing to x for x = 0..6 using dp[x] = 1 + min(dp[x - c]) for coins c ≤ x.",
          expectedOutcome:
            "dp[0..6] fills sequentially as [0, 1, 2, 1, 1, 2, 2]. At x=6, coin 3 gives 1 + dp[3] = 2 (optimal: 3+3), beating greedy 4+1+1 = 3 coins."
        },
        visual: {
          title: "Bottom-Up Tabulation Array for Coin Change ({1, 3, 4}, Target = 6)",
          caption: "Sequential fill from dp[0] = 0 up to dp[6] = 2, showing optimal transition from dp[3] via coin 3.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "0", highlight: "dim" },
              { index: "1", value: "1", highlight: "dim" },
              { index: "2", value: "2", highlight: "warn" },
              { index: "3", value: "1", highlight: "success" },
              { index: "4", value: "1", highlight: "dim" },
              { index: "5", value: "2", highlight: "dim" },
              { index: "6", value: "2", highlight: "accent" }
            ],
            pointers: [
              { label: "dp[6-4]+1 = 3", cellIndex: 2, color: "warn" },
              { label: "dp[6-3]+1 = 2", cellIndex: 3, color: "success" },
              { label: "Target dp[6]=2", cellIndex: 6, color: "accent" }
            ],
            bracket: { from: 0, to: 6, label: "Filled sequentially x = 0 -> 6" }
          },
          components: [
            { label: "Base Case dp[0] = 0", desc: "Zero coins needed to form amount 0." },
            { label: "Candidate Transitions at x=6", desc: "c=1 -> dp[5]+1=3; c=3 -> dp[3]+1=2 (best); c=4 -> dp[2]+1=3." },
            { label: "Optimal Result dp[6] = 2", desc: "Uses two 3-value coins, disproving greedy coin choice 4." }
          ],
          walkthroughSteps: [
            "Set dp[0] = 0 and initialize dp[1..6] = ∞.",
            "Fill x = 1..5 in order: dp[1]=1, dp[2]=2 (1+1), dp[3]=1 (coin 3), dp[4]=1 (coin 4), dp[5]=2 (4+1).",
            "At x = 6, check coins 1, 3, 4: min(dp[5], dp[3], dp[2]) + 1 = min(2, 1, 2) + 1 = 2.",
            "Return dp[6] = 2 in O(amount × |coins|) time and O(amount) space."
          ]
        },
        examples: [
          {
            title: "Bottom-Up Coin Change Tabulation (C++)",
            description: "Iteratively computes minimum coin counts up to target = 6.",
            language: "cpp",
            code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int minCoins(const vector<int>& coins, int target) {
    const int INF = 1e9;
    vector<int> dp(target + 1, INF);
    dp[0] = 0;
    for (int x = 1; x <= target; x++) {
        for (int c : coins) {
            if (x >= c && dp[x - c] + 1 < dp[x]) {
                dp[x] = dp[x - c] + 1;
            }
        }
    }
    return dp[target] >= INF ? -1 : dp[target];
}

int main() {
    cout << "Min coins for 6: " << minCoins({1, 3, 4}, 6) << endl;
    return 0;
}`,
            output: "Min coins for 6: 2"
          }
        ],
        comparisonTable: {
          title: "Memoization (Top-Down) vs Tabulation (Bottom-Up)",
          headers: ["Dimension", "Memoization", "Tabulation"],
          rows: [
            ["Direction", "Target down to base cases", "Base cases up to target"],
            ["Control Flow", "Recursion + cache lookup", "Iterative nested loops"],
            ["States Computed", "Only reachable states (lazy)", "All table states (eager)"],
            ["Stack Overflow Risk", "Yes, for deep recursion", "No (O(1) stack frames)"],
            ["Space Compression", "Hard to discard old rows", "Easy (rolling 1D array / O(1) vars)"]
          ]
        },
        prosCons: {
          advantages: [
            "Zero recursion overhead, better cache locality, and easy space optimization.",
            "No risk of call-stack overflow on large linear/grid inputs."
          ],
          disadvantages: [
            "Evaluates all states even if many are unreachable, and requires explicit topological loop ordering."
          ],
          useCases: [
            "Production DP pipelines (edit distance, Knapsack, shortest paths) needing minimal latency and memory."
          ]
        },
        examPoints: [
          "Tabulation can reduce O(n) Fibonacci space to O(1) using two variables, whereas memoization always keeps O(n) stack + cache.",
          "Coin Change (minimum coins) has overlapping subproblems where Greedy fails on non-canonical coin sets like {1, 3, 4}."
        ],
        relatedConceptIds: ["algo-dynamic-programming", "algo-memoization", "algo-greedy-method"],
        quickRevision: [
          {
            id: "algo-rev-tab-1",
            type: "Comparison",
            question: "Why does tabulation typically run faster in practice than memoization with identical big-O complexity?",
            answer: "It avoids function-call stack overhead and accesses contiguous memory sequentially (better CPU cache locality).",
            explanation:
              "Tight iterative loops also allow compiler vectorization and rolling-array space reduction."
          },
          {
            id: "algo-rev-tab-2",
            type: "Scenario",
            question: "For coins {1, 3, 4} and target 6, what does Greedy output vs Tabulation?",
            answer: "Greedy outputs 3 coins (4+1+1), whereas Tabulation finds the true optimum of 2 coins (3+3).",
            explanation:
              "Greedy commits to the largest coin 4 immediately without checking whether 3+3 yields fewer coins."
          }
        ]
      },
      {
        id: "algo-backtracking",
        title: "Backtracking (Systematic Pruned Search)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "State-Space Search",
        syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
        definition:
          "Backtracking is a depth-first state-space search paradigm that builds candidate solutions incrementally and abandons ('prunes') a partial candidate the moment bounding/feasibility constraints prove it cannot lead to a valid solution.",
        whyItExists:
          "Constraint-satisfaction and combinatorial generation problems (N-Queens, Sudoku, Hamiltonian Cycle) have no polynomial greedy/DP solutions; backtracking eliminates huge swaths of invalid permutations far faster than blind brute force.",
        howItWorks:
          "Represent decisions as a state-space tree of depth $n$. Execute Depth-First Search (DFS): at level $i$, iterate over valid choices for position $i$. Before recursing, test the **bounding/feasibility function** (e.g., no queen conflict, or `currentSum + item <= target`). If feasible, append the choice and recurse; once the subtree finishes, undo ('backtrack') the choice to restore the state cleanly for sibling branches.",
        keyDetails: [
          "Backtracking uses Depth-First Search (DFS) on an implicit state-space tree — NOT BFS.",
          "Two constraint types: Explicit constraints (domain of variables, e.g., x_i ∈ {0, 1}) and Implicit constraints (mutual validity, e.g., no shared diagonals).",
          "Upper-bound / remaining-sum pruning dramatically cuts branches in Subset Sum without changing worst-case exponential O(2ⁿ) complexity.",
          "Primarily used for decision, enumeration, and constraint satisfaction problems (whereas Branch & Bound targets optimization)."
        ],
        workedExample: {
          title: "Subset Sum Backtracking on S = {3, 5, 6}, Target = 8",
          scenario:
            "Explore include/exclude DFS tree for {3, 5, 6} keeping running sum s and remaining total r, pruning whenever s > 8 or s + r < 8.",
          expectedOutcome:
            "Path (+3 -> +5) hits sum 8 -> Solution {3, 5} found! Branch (+3 -> +5 -> +6) isn't even needed; branch (+3 -> -5 -> +6 = 9 > 8) and (-3 -> +5 -> -6 -> 5 < 8) are pruned."
        },
        visual: {
          title: "Backtracking State-Space Tree: Subset Sum {3, 5, 6}, Target = 8",
          caption: "DFS explores include/exclude branches while pruning dead sums (> 8 or insufficient remaining sum).",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "r", x: 265, y: 35, label: "s=0", sub: "rem=14", highlight: "accent" },
              { id: "in3", x: 145, y: 95, label: "s=3", sub: "+3 (rem=11)", highlight: "accent" },
              { id: "ex3", x: 390, y: 95, label: "s=0", sub: "-3 (rem=11)", highlight: "warn" },
              { id: "in35", x: 75, y: 160, label: "s=8", sub: "+5 FOUND {3,5}", highlight: "success" },
              { id: "ex35", x: 205, y: 160, label: "s=3", sub: "-5 (rem=6)", highlight: "warn" },
              { id: "in356", x: 205, y: 210, label: "s=9", sub: "+6 > 8 PRUNE", highlight: "pruned" },
              { id: "ex35_p", x: 335, y: 160, label: "s=5", sub: "+5 (rem=6)", highlight: "warn" },
              { id: "ex3_p", x: 455, y: 160, label: "s=0", sub: "-5: rem 6<8 PRUNE", highlight: "pruned" }
            ],
            edges: [
              { from: "r", to: "in3", label: "+3", highlight: true },
              { from: "r", to: "ex3", label: "-3" },
              { from: "in3", to: "in35", label: "+5", highlight: true },
              { from: "in3", to: "ex35", label: "-5" },
              { from: "ex35", to: "in356", label: "+6", dashed: true },
              { from: "ex3", to: "ex35_p", label: "+5" },
              { from: "ex3", to: "ex3_p", label: "-5", dashed: true }
            ]
          },
          components: [
            { label: "Feasible Path (+3, +5)", desc: "Reaches target 8 directly; records valid subset {3, 5}." },
            { label: "Overshoot Prune (s=9 > 8)", desc: "Adding 6 to 3 exceeds 8, halting immediately." },
            { label: "Underflow Prune (0+6 < 8)", desc: "Skipping both 3 and 5 leaves max sum 6 < 8, pruning entire subtree." }
          ],
          walkthroughSteps: [
            "Start at root with sum s = 0 and remaining sum rem = 14.",
            "Include 3 (s = 3, rem = 11), then include 5 -> s = 8 matches target! Emit {3, 5}.",
            "Backtrack to s = 3 and exclude 5 (s = 3, rem = 6); trying +6 gives 9 > 8 -> pruned.",
            "Backtrack to root and exclude 3 (s = 0, rem = 11); excluding 5 leaves rem = 6 < 8 -> pruned without visiting 6."
          ]
        },
        examples: [
          {
            title: "Pruned Subset Sum Backtracker (Python)",
            description: "Finds all subsets summing to target using forward-remaining-sum pruning.",
            language: "python",
            code: `def subset_sum(nums, target):
    res = []
    suffix = [0] * (len(nums) + 1)
    for i in range(len(nums) - 1, -1, -1):
        suffix[i] = suffix[i + 1] + nums[i]

    def dfs(i, cur_sum, path):
        if cur_sum == target:
            res.append(path[:])
            return
        if i == len(nums) or cur_sum > target or cur_sum + suffix[i] < target:
            return
        dfs(i + 1, cur_sum + nums[i], path + [nums[i]])
        dfs(i + 1, cur_sum, path)

    dfs(0, 0, [])
    return res

print(subset_sum([3, 5, 6], 8))`,
            output: "[[3, 5]]"
          }
        ],
        complexity: {
          timeBest: "O(n) (immediate hit on first branch)",
          timeAverage: "Sub-exponential with strong pruning",
          timeWorst: "O(2ⁿ) (subsets) or O(n!) (permutations / N-Queens)",
          space: "O(n) recursion stack + path",
          notes: "Much smaller practical runtime than brute force despite identical worst-case upper bound."
        },
        prosCons: {
          advantages: [
            "Finds all valid configurations (not just one) while using only O(n) stack space.",
            "Dramatically faster than unpruned brute force via constraint propagation."
          ],
          disadvantages: [
            "Worst-case time remains exponential for NP-hard search spaces."
          ],
          useCases: [
            "N-Queens, Sudoku solver, Graph Coloring, Hamiltonian Cycle, Word Search, and Subset Sum."
          ]
        },
        examPoints: [
          "Backtracking ALWAYS explores the state-space tree using Depth-First Search (DFS) and O(depth) stack memory.",
          "4-Queens has 2 solutions; 8-Queens has 92 solutions (12 fundamental up to symmetry).",
          "Pruned backtracking still has O(2ⁿ) or O(n!) worst-case complexity when all branches stay feasible until leaves."
        ],
        relatedConceptIds: ["algo-brute-force", "algo-branch-and-bound", "algo-np-complete"],
        quickRevision: [
          {
            id: "algo-rev-bt-1",
            type: "Technical",
            question: "Which traversal strategy does Backtracking use on the state-space tree, and what is its space complexity?",
            answer: "Depth-First Search (DFS) with O(depth) = O(n) recursion stack space.",
            explanation:
              "Unlike BFS/Best-First Branch & Bound, DFS only keeps the active root-to-node path in memory."
          },
          {
            id: "algo-rev-bt-2",
            type: "Scenario",
            question: "In Subset Sum with positive integers, what two conditions allow safe pruning at node (sum, remaining)?",
            answer: "sum > target (overshoot) or sum + remaining < target (insufficient remaining sum).",
            explanation:
              "Neither branch can ever reach `target`, so pruning is 100% lossless."
          }
        ]
      },
      {
        id: "algo-branch-and-bound",
        title: "Branch and Bound",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "State-Space Search",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "Branch and Bound (B&B) solves combinatorial optimization problems by partitioning the search space into subproblems (branching) and discarding any subtree whose optimistic bound cannot beat the best feasible solution found so far (bounding).",
        whyItExists:
          "Backtracking only checks validity (feasibility), forcing it to visit suboptimal complete solutions; Branch and Bound computes a mathematical upper/lower bound at internal nodes to prune strictly suboptimal subtrees early.",
        howItWorks:
          "For maximization (like 0/1 Knapsack), compute an admissible optimistic **upper bound (UB)** at every node (e.g., via fractional LP relaxation). Maintain a global incumbent `bestVal`. Push live nodes into a priority queue ordered by highest UB (**Best-First / LC-Search**), or explore via FIFO (BFS) / LIFO (DFS). Whenever a node's `UB <= bestVal`, prune the entire subtree immediately without expanding its children.",
        keyDetails: [
          "Uses BFS (FIFO), DFS (LIFO), or Best-First Search (Priority Queue / Least-Cost LC-Search) — unlike Backtracking which is strictly DFS.",
          "Admissibility rule: for maximization, UB MUST be >= true optimum of that subtree (overestimate); for minimization (TSP), LB MUST be <= true optimum (underestimate).",
          "Once a valid leaf updates `bestVal`, dozens of queued nodes with worse bounds collapse at once.",
          "Widely used inside integer linear programming (ILP) solvers and Travelling Salesman solvers."
        ],
        workedExample: {
          title: "Best-First Branch & Bound for 0/1 Knapsack (W = 5)",
          scenario:
            "Items sorted by v/w: #1(w=2,v=40, ratio=20), #2(w=3,v=50, ratio=16.7), #3(w=4,v=60, ratio=15). Compute fractional UB at each node.",
          expectedOutcome:
            "Root UB = 40+50 = 90. Take #1 -> (w=2, v=40, UB=90). Take #2 -> (w=5, v=90) updates bestVal = 90. Skip #1 branch has UB = 50 + (2/4)*60 = 80 <= 90, so it is pruned immediately!"
        },
        visual: {
          title: "Best-First Branch & Bound Tree (0/1 Knapsack, W = 5)",
          caption: "Fractional relaxation upper bound UB = 80 on 'Skip #1' is pruned once incumbent reaches bestVal = 90.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "root", x: 265, y: 38, label: "w=0, v=0", sub: "UB = 90", highlight: "accent" },
              { id: "take1", x: 150, y: 108, label: "Take #1", sub: "w=2, v=40, UB=90", highlight: "accent" },
              { id: "skip1", x: 395, y: 108, label: "Skip #1", sub: "w=0, UB=80 ≤ 90 PRUNED", highlight: "pruned" },
              { id: "take12", x: 80, y: 182, label: "Take #2", sub: "w=5, bestVal=90!", highlight: "success" },
              { id: "skip12", x: 220, y: 182, label: "Skip #2", sub: "w=2, v=40, UB=85≤90", highlight: "pruned" }
            ],
            edges: [
              { from: "root", to: "take1", label: "+#1", highlight: true },
              { from: "root", to: "skip1", label: "-#1", dashed: true },
              { from: "take1", to: "take12", label: "+#2", highlight: true },
              { from: "take1", to: "skip12", label: "-#2", dashed: true }
            ]
          },
          components: [
            { label: "Best-First Queue", desc: "Always pops the live node with the highest upper bound (90 before 80)." },
            { label: "Incumbent bestVal=90", desc: "Taking #1 and #2 fills W=5 with exact value 90." },
            { label: "Bound Pruning (UB ≤ 90)", desc: "Both 'Skip #2' (UB=85) and 'Skip #1' (UB=80) cannot beat 90 and are discarded." }
          ],
          walkthroughSteps: [
            "Compute Root UB by greedily filling W=5 fractionally: item #1 (2) + item #2 (3) = 90.",
            "Branch on item #1: Take #1 gives (w=2, v=40, UB=90); Skip #1 gives (w=0, v=0, UB = 50 + 0.5·60 = 80).",
            "Max-heap pops Take #1 (UB=90 > 80) first, then Take #2 reaches (w=5, v=90), setting bestVal = 90.",
            "Remaining nodes Skip #2 (UB=85) and Skip #1 (UB=80) both have UB <= 90 and are pruned immediately."
          ]
        },
        examples: [
          {
            title: "Upper Bound Function for 0/1 Knapsack B&B (Python)",
            description: "Fractional greedy upper bound helper used by Best-First Branch & Bound.",
            language: "python",
            code: `def upper_bound(idx, cur_w, cur_v, W, items):
    if cur_w > W:
        return -1
    ub = float(cur_v)
    w = cur_w
    while idx < len(items) and w + items[idx][0] <= W:
        w += items[idx][0]
        ub += items[idx][1]
        idx += 1
    if idx < len(items):
        ub += (W - w) * (items[idx][1] / items[idx][0])
    return ub

items = [(2, 40), (3, 50), (4, 60)] # sorted by v/w
print("Root UB:", upper_bound(0, 0, 0, 5, items))
print("Skip #1 UB:", upper_bound(1, 0, 0, 5, items))`,
            output: `Root UB: 90.0
Skip #1 UB: 80.0`
          }
        ],
        comparisonTable: {
          title: "Backtracking vs Branch and Bound",
          headers: ["Feature", "Backtracking", "Branch & Bound"],
          rows: [
            ["Primary Goal", "Constraint Satisfaction / Enumeration", "Global Optimization (Min / Max)"],
            ["Traversal Strategy", "Strictly DFS (LIFO stack)", "BFS, DFS, or Best-First (Priority Queue)"],
            ["Pruning Criterion", "Feasibility violation", "Bound cannot improve incumbent best"],
            ["Memory Overhead", "O(depth)", "Higher (priority queue of live nodes)"]
          ]
        },
        prosCons: {
          advantages: [
            "Proves global optimality for NP-hard integer optimization without enumerating all states.",
            "Best-First ordering typically finds the true optimum very early."
          ],
          disadvantages: [
            "Priority queue of live nodes can consume large memory if bounds are weak."
          ],
          useCases: [
            "Travelling Salesman Problem (TSP reduced-matrix LB), 0/1 Knapsack, Job Assignment, and ILP solvers (Gurobi/CPLEX)."
          ]
        },
        examPoints: [
          "Backtracking = feasibility pruning via DFS; Branch & Bound = optimality bounding via BFS / LC-Search (Priority Queue).",
          "In minimization problems (like TSP), B&B tracks a LOWER bound and prunes whenever LB >= bestCost.",
          "If the bounding function underestimates in maximization (or overestimates in minimization), B&B can wrongly prune the true optimum!"
        ],
        relatedConceptIds: ["algo-backtracking", "algo-dynamic-programming", "algo-np-hard"],
        quickRevision: [
          {
            id: "algo-rev-bb-1",
            type: "Comparison",
            question: "Which search order in Branch and Bound prioritizes expanding the most promising node first?",
            answer: "LC-Search (Least-Cost / Best-First Search) using a Priority Queue.",
            explanation:
              "Expanding the node with the tightest optimistic bound locates good incumbents early, maximizing pruning."
          },
          {
            id: "algo-rev-bb-2",
            type: "Technical",
            question: "For TSP minimization, what condition on a node's lower bound LB allows safe pruning?",
            answer: "LB >= bestTourCostSoFar (and LB must never exceed the true best completion cost of that subtree).",
            explanation:
              "Since no completion in that subtree can cost less than LB, it cannot beat the existing best tour."
          }
        ]
      },
      {
        id: "algo-randomized-algorithms",
        title: "Randomized Algorithms (Las Vegas vs Monte Carlo)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Probabilistic Paradigms",
        syllabusTags: ["Algorithms for Problem Solving (10%)"],
        definition:
          "A randomized algorithm makes random choices (coin flips) during execution to defeat worst-case adversarial inputs or achieve dramatic speedups with high probability.",
        whyItExists:
          "Deterministic algorithms often have engineered worst-case inputs (like pre-sorted arrays breaking last-pivot QuickSort, or hash collisions); internal randomness shifts performance analysis from brittle input distributions to guaranteed probabilistic bounds on ANY input.",
        howItWorks:
          "Randomized algorithms fall into two classes: (1) **Las Vegas Algorithms** ALWAYS return the exact correct answer, while their running time is a random variable (e.g., Randomized QuickSort runs in $O(n \\log n)$ expected time on *every* input). (2) **Monte Carlo Algorithms** ALWAYS terminate within a strict deterministic time bound, while their output may be wrong with small bounded probability $\\varepsilon$ (which can be shrunk exponentially to $\\varepsilon^k$ by repeating $k$ independent trials, e.g., Miller-Rabin primality test or Karger's Min-Cut).",
        keyDetails: [
          "Las Vegas = Correctness guaranteed (100%), runtime is probabilistic. Can convert to Monte Carlo by adding a timeout cutoff.",
          "Monte Carlo = Runtime guaranteed, correctness has bounded error ε (e.g., Fermat/Miller-Rabin error <= (1/4)^k).",
          "One-sided error (e.g., Miller-Rabin): 'Composite' is 100% certain; 'Prime' has <= 1/4 error per round.",
          "Two-sided error (BPP): either 'Yes' or 'No' can err with probability < 1/3, amplified by majority vote."
        ],
        workedExample: {
          title: "Success Amplification in Monte Carlo vs Expected Pivots in Las Vegas",
          scenario:
            "Compare Randomized QuickSort on sorted input [1, 2, 3, 4, 5] (Las Vegas) with 10 rounds of Miller-Rabin primality testing (Monte Carlo, per-round error ≤ 1/4).",
          expectedOutcome:
            "Randomized QuickSort always produces [1,2,3,4,5] with expected O(n log n) comparisons regardless of input order; 10 Miller-Rabin rounds run in fixed O(10 · log³ n) time and drop false-prime error to (1/4)^10 ≈ 9.5 × 10^-7."
        },
        visual: {
          title: "Las Vegas vs Monte Carlo Guarantees",
          caption: "Contrasting fixed-correctness (Las Vegas) against fixed-runtime (Monte Carlo) randomized paradigms.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "lv",
                title: "Las Vegas Class",
                subtitle: "Exact Output Always",
                items: ["Correctness: 100%", "Runtime: Expected O(f(n))", "Worst-case still possible", "Ex: Randomized QuickSort"],
                tone: "success"
              },
              {
                id: "mc",
                title: "Monte Carlo Class",
                subtitle: "Strict Time Bound",
                items: ["Runtime: Deterministic O(f(n))", "Error prob: ε ≤ (1/4)^k", "10 rounds -> ε < 10⁻⁶", "Ex: Miller-Rabin, Karger"],
                tone: "accent"
              },
              {
                id: "amp",
                title: "Probability Amplification",
                subtitle: "k Independent Trials",
                items: ["1-sided: ε -> ε^k", "2-sided: majority vote", "Turns weak odds -> certainty"],
                tone: "warn"
              }
            ],
            links: [
              { from: "lv", to: "mc", label: "Timeout converts LV -> MC" },
              { from: "mc", to: "amp", label: "Repeat k times" }
            ]
          },
          components: [
            { label: "Las Vegas", desc: "Randomness only affects speed (pivot choice, random hash seed), never accuracy." },
            { label: "Monte Carlo", desc: "Fixed runtime budget; trades tiny failure probability ε for huge speedup." },
            { label: "Amplification", desc: "Repeating an error-1/4 test 10 times shrinks failure below 1 in a million." }
          ],
          walkthroughSteps: [
            "Las Vegas (Randomized QuickSort) picks random pivots on [1,2,3,4,5] so adversaries cannot force O(n²) reliably.",
            "Output is verified sorted 100% of the time; only runtime varies probabilistically around O(n log n).",
            "Monte Carlo (Miller-Rabin) executes a fixed number k of random witness checks in deterministic time.",
            "Repeating k = 10 independent witness tests drives error probability down to (1/4)^10 < 10⁻⁶."
          ]
        },
        examples: [
          {
            title: "Randomized QuickSort Pivot Selection (Python)",
            description: "Las Vegas pivot randomization defeating pre-sorted worst-case arrays.",
            language: "python",
            code: `import random

def rand_quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = random.choice(arr)
    less = [x for x in arr if x < pivot]
    eq   = [x for x in arr if x == pivot]
    more = [x for x in arr if x > pivot]
    return rand_quicksort(less) + eq + rand_quicksort(more)

random.seed(42)
print("Sorted:", rand_quicksort([5, 4, 3, 2, 1]))`,
            output: "Sorted: [1, 2, 3, 4, 5]"
          }
        ],
        comparisonTable: {
          title: "Las Vegas vs Monte Carlo Algorithms",
          headers: ["Property", "Las Vegas", "Monte Carlo"],
          rows: [
            ["Output Correctness", "Always 100% correct", "May err with probability ε"],
            ["Running Time", "Random variable (expected bound)", "Deterministic / strictly bounded"],
            ["Examples", "Randomized QuickSort, Skip Lists", "Miller-Rabin, Karger Min-Cut, Freivalds"]
          ]
        },
        prosCons: {
          advantages: [
            "Eliminates deterministic worst-case input triggers without complex balancing structures.",
            "Monte Carlo solves problems (like large prime generation in RSA) orders of magnitude faster than deterministic methods."
          ],
          disadvantages: [
            "Requires a reliable PRNG/CSPRNG; non-deterministic debugging can be harder without fixed seeds."
          ],
          useCases: [
            "RSA key generation (Miller-Rabin), Universal Hashing, Load Balancing, Skip Lists, and QuickSelect."
          ]
        },
        examPoints: [
          "Mnemonic: Las Vegas NEVER gambles with correctness (always exact, runtime varies); Monte Carlo gambles with correctness (bounded error, fixed runtime).",
          "Randomized QuickSort still has O(n²) worst-case time, NOT O(n log n) worst-case — its O(n log n) bound is EXPECTED.",
          "Freivalds' algorithm checks matrix product A·B == C in O(n²) Monte Carlo time vs O(n^2.807) deterministic multiplication."
        ],
        relatedConceptIds: ["algo-merge-vs-quick-sort", "algo-prime-algorithms", "algo-best-avg-worst"],
        quickRevision: [
          {
            id: "algo-rev-ra-1",
            type: "Comparison",
            question: "Classify Randomized QuickSort and Miller-Rabin Primality Test as Las Vegas or Monte Carlo.",
            answer: "Randomized QuickSort is Las Vegas; Miller-Rabin is Monte Carlo.",
            explanation:
              "Randomized QuickSort always produces a sorted array (exact output, expected O(n log n) time), while Miller-Rabin runs in fixed time with small false-prime probability."
          },
          {
            id: "algo-rev-ra-2",
            type: "Technical",
            question: "If a one-sided Monte Carlo test has error probability 1/2 per run, how many independent runs guarantee error < 1/1024?",
            answer: "11 runs (since (1/2)^10 = 1/1024, 11 gives 1/2048 < 1/1024).",
            explanation:
              "Independent trials multiply the one-sided error probability: ε^k."
          }
        ]
      }
    ]
  }
];
