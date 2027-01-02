import { CoreCSSubConceptUnit } from "@/types/core-cs";

export const ALGO_PNN_STUDY_UNITS: Record<string, CoreCSSubConceptUnit[]> = {
  "algo-divide-and-conquer": [
    {
      id: "su-dc-1",
      title: "3-Step Template: Divide, Conquer & Combine",
      summary:
        "- **Divide** splits a problem of size `n` into `a` smaller independent subproblems of size `n/b`.\n" +
        "- **Conquer** solves each subproblem recursively until reaching a base case (`n ≤ 1`).\n" +
        "- **Combine** merges subproblem answers with overhead `f(n)`, yielding recurrence `T(n) = aT(n/b) + f(n)`.\n" +
        "- **Trace (array sum)**: `[4, 7, 2, 9]` → Divide `[4, 7]` & `[2, 9]` → Conquer `11` & `11` → Combine `11 + 11 = 22`.",
      keyTrap:
        "Ignoring the combine term `f(n)` misclassifies algorithms — `T(n) = 2T(n/2) + Θ(1)` is `Θ(n)`, whereas `T(n) = 2T(n/2) + Θ(n)` jumps to `Θ(n log n)`.",
      mcq: {
        id: "su-dc-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the general divide-and-conquer recurrence `T(n) = aT(n/b) + f(n)`, what does `f(n)` specifically represent?",
        options: [
          "The combined cost of dividing the input and merging subproblem results",
          "Only the work performed at the base-case leaves of the recursion tree",
          "The total number of recursive calls spawned at depth `log_b n`",
          "The auxiliary heap space allocated by the entire algorithm",
        ],
        correctOptionIndex: 0,
        answer: "The combined cost of dividing the input and merging subproblem results",
        explanation:
          "Each non-leaf node splits the size-`n` problem (`D(n)`) and combines the `a` returned sub-answers (`C(n)`). Thus `f(n) = D(n) + C(n)` captures all non-recursive work at a single call level.",
        optionExplanations: [
          "Exact definition: `f(n)` accounts for both the Divide step and the Combine step at size `n`.",
          "Base-case work is represented by `T(1) = Θ(1)`, not `f(n)`.",
          "The leaf count is `a^(log_b n) = n^(log_b a)`, independent of `f(n)`.",
          "The recurrence tracks time cost per call, not total auxiliary memory.",
        ],
      },
    },
    {
      id: "su-dc-2",
      title: "Divide & Conquer vs Dynamic Programming",
      summary:
        "- **Divide & Conquer (D&C)** splits into **disjoint (independent)** subproblems; each subproblem is solved once.\n" +
        "- **Dynamic Programming (DP)** applies when subproblems **overlap**; caching/tabulating avoids exponential recomputation.\n" +
        "- **Trace**: Merge Sort on `[8, 3, 5, 1]` splits into disjoint `[8, 3]` and `[5, 1]`. Naive `fib(5)` calls `fib(3)` twice and `fib(2)` **3 times** (`fib(5)→fib(4),fib(3)`; `fib(4)→fib(3),fib(2)`).",
      keyTrap:
        "Both D&C and DP rely on optimal substructure; the deciding difference is whether subproblems are independent (D&C) or overlapping (DP).",
      mcq: {
        id: "su-dc-q2",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why is Merge Sort classified as Divide & Conquer rather than Dynamic Programming?",
        options: [
          "Merge Sort uses a bottom-up iterative loop instead of recursion",
          "Merge Sort lacks optimal substructure on sorted subarrays",
          "Its left and right subarrays are disjoint and never recomputed as overlapping subproblems",
          "Dynamic Programming cannot run in `O(n log n)` time",
        ],
        correctOptionIndex: 2,
        answer: "Its left and right subarrays are disjoint and never recomputed as overlapping subproblems",
        explanation:
          "In Merge Sort, `[0..mid]` and `[mid+1..n-1]` share zero elements or subproblems, so memoizing sub-calls would give zero cache hits. DP is needed when the same subproblem repeats across branches (like naive Fibonacci).",
        optionExplanations: [
          "Top-down recursion is standard for Merge Sort, and DP also has top-down memoization.",
          "Sorted halves do compose cleanly into a sorted whole, so optimal substructure holds.",
          "Correct: disjoint subproblems define D&C; overlapping subproblems motivate DP.",
          "DP complexity depends on state count and transitions (e.g., LIS DP runs in `O(n log n)`).",
        ],
      },
    },
    {
      id: "su-dc-3",
      title: "Binary Search as 1-Subproblem D&C",
      summary:
        "- Binary Search is a degenerate D&C algorithm with **`a = 1`** recursive subproblem: **`T(n) = T(n/2) + O(1)`**.\n" +
        "- Divide compares the target against `mid` (`O(1)`), Conquer recurses on **one** half, Combine is trivial (`O(1)`).\n" +
        "- By Master Theorem Case 2 (`n^(log_2 1) = n^0 = 1 = f(n)`), time is **`Θ(log n)`**.\n" +
        "- **Trace**: search `12` in `[2, 5, 8, 12, 16]` → `mid = 8` (go right) → `[12, 16]`, `mid = 12` (found in 2 checks).",
      keyTrap:
        "Thinking D&C always makes `≥ 2` recursive calls leads students to misclassify Binary Search as `O(n)` or `O(n log n)` instead of `Θ(log n)`.",
      mcq: {
        id: "su-dc-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Applying the Master Theorem to Binary Search's recurrence `T(n) = T(n/2) + c`, which parameters `(a, b, f(n))` and solution are exact?",
        options: [
          "a = 2, b = 2, f(n) = c → Θ(n)",
          "a = 1, b = 2, f(n) = c → Θ(log n)",
          "a = 1, b = 2, f(n) = c → Θ(1)",
          "a = 1, b = 2, f(n) = n → Θ(n)",
        ],
        correctOptionIndex: 1,
        answer: "a = 1, b = 2, f(n) = c → Θ(log n)",
        explanation:
          "Binary Search discards half the array and searches only 1 half (`a = 1, b = 2`) with constant work `f(n) = c`. Since `n^(log_2 1) = n^0 = 1 = Θ(f(n))`, Master Theorem Case 2 yields `Θ(log n)`.",
        optionExplanations: [
          "`a = 2` searches both halves, which corresponds to scanning all `n` elements.",
          "Correct: 1 subproblem of size `n/2` with `O(1)` work resolves to `Θ(log n)`.",
          "Forgetting the `log n` factor of Master Theorem Case 2 undercounts the tree height.",
          "Comparing against `arr[mid]` takes `O(1)`, not `O(n)`.",
        ],
      },
    },
    {
      id: "su-dc-4",
      title: "Merge Sort vs Quick Sort: Split vs Combine Cost",
      summary:
        "- **Merge Sort** does **trivial Divide `O(1)`** (pick `mid`) and **heavy Combine `O(n)`** (merge two sorted halves); always `Θ(n log n)`.\n" +
        "- **Quick Sort** does **heavy Divide `O(n)`** (partition around pivot) and **trivial Combine `O(1)`** (nothing to merge); average `O(n log n)`, worst `O(n²)`.\n" +
        "- **Trace on `[3, 1, 4, 2]`**: Merge splits `[3, 1] | [4, 2]`, then merges `[1, 3]` + `[2, 4] → [1, 2, 3, 4]`. Quick with pivot `3` partitions into `[1, 2] | 3 | [4]` — already assembled once subcalls finish.",
      keyTrap:
        "Even though both average `O(n log n)`, Merge Sort guarantees `Θ(n log n)` worst case at the cost of `O(n)` extra buffer, while naive Quick Sort degrades to `O(n²)` on skewed pivots.",
      mcq: {
        id: "su-dc-q4",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How do Merge Sort and Quick Sort distribute their `Θ(n)` non-recursive work between the Divide and Combine phases?",
        options: [
          "Both spend Θ(n) in Divide and Θ(1) in Combine",
          "Merge Sort spends Θ(n) in Divide and Θ(1) in Combine; Quick Sort does the reverse",
          "Both spend Θ(n) in Divide and Θ(n) in Combine",
          "Merge Sort spends Θ(1) in Divide and Θ(n) in Combine; Quick Sort spends Θ(n) in Divide and Θ(1) in Combine",
        ],
        correctOptionIndex: 3,
        answer: "Merge Sort spends Θ(1) in Divide and Θ(n) in Combine; Quick Sort spends Θ(n) in Divide and Θ(1) in Combine",
        explanation:
          "Merge Sort computes `mid = lo + (hi - lo) / 2` in `O(1)` and does linear merging afterward. Quick Sort performs linear partitioning before recursing; once both sides are sorted around the pivot in place, no merge is required.",
        optionExplanations: [
          "Merge Sort only computes the midpoint index in Divide; its linear work is in Combine.",
          "Swaps the roles of the two algorithms.",
          "Neither needs linear work in both phases; Quick Sort's Combine is `O(1)` and Merge Sort's Divide is `O(1)`.",
          "Correct contrast of where each algorithm performs its linear work per level.",
        ],
      },
    },
    {
      id: "su-dc-5",
      title: "Strassen's Matrix Multiplication",
      summary:
        "- Standard D&C splits `n × n` matrices into four `(n/2) × (n/2)` blocks using **8** recursive multiplications: `T(n) = 8T(n/2) + Θ(n²) = Θ(n³)`.\n" +
        "- **Strassen** rearranges block sums/differences to compute only **7** products (`M₁..M₇`): `T(n) = 7T(n/2) + Θ(n²) = Θ(n^(log_2 7)) ≈ O(n^2.807)` (often quoted as **`O(n^2.81)`**).\n" +
        "- **Trade-off (2×2 base)**: naive uses `8` mults + `4` adds; Strassen uses **`7` mults + `18` add/subs**, so large constants limit practical use below crossover size `n`.",
      keyTrap:
        "Adding extra matrix additions inside `f(n)` stays `Θ(n²)` and does not change the exponent `log_2 7 ≈ 2.807` — only reducing recursive multiplications from 8 to 7 beats `O(n³)`.",
      mcq: {
        id: "su-dc-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Strassen's algorithm reduces the recursive matrix multiplications per level from 8 to 7. Which recurrence and asymptotic time complexity result?",
        options: [
          "T(n) = 7T(n/2) + Θ(n) → Θ(n^2.81)",
          "T(n) = 7T(n/2) + Θ(n²) → Θ(n^(log_2 7)) ≈ O(n^2.81)",
          "T(n) = 7T(n/2) + Θ(n²) → Θ(n² log n)",
          "T(n) = 8T(n/2) + Θ(n²) → Θ(n^2.81)",
        ],
        correctOptionIndex: 1,
        answer: "T(n) = 7T(n/2) + Θ(n²) → Θ(n^(log_2 7)) ≈ O(n^2.81)",
        explanation:
          "Adding/subtracting `(n/2) × (n/2)` blocks takes `Θ(n²)` time, and there are `7` recursive calls of size `n/2`. Since `log_2 7 ≈ 2.8074 > 2`, Master Theorem Case 1 yields `Θ(n^(log_2 7)) ≈ O(n^2.81)`.",
        optionExplanations: [
          "Matrix addition of size `n/2` takes `Θ(n²)` element operations, not `Θ(n)`.",
          "Correct recurrence and Master Theorem Case 1 exponent `log_2 7 ≈ 2.807`.",
          "Master Theorem Case 2 applies only if `n^(log_2 a) = n²` (`a = 4`), not `a = 7`.",
          "`8T(n/2) + Θ(n²)` resolves to `Θ(n^(log_2 8)) = Θ(n³)`, which is naive multiplication.",
        ],
      },
    },
    {
      id: "su-dc-6",
      title: "Karatsuba Integer Multiplication",
      summary:
        "- Split `n`-digit numbers as `x = a·Bᵐ + b`, `y = c·Bᵐ + d` (`m = ⌈n/2⌉`). Naive D&C needs 4 products (`ac, ad, bc, bd`) → `O(n²)`.\n" +
        "- **Karatsuba** computes **3** products: `p₁ = ac`, `p₂ = bd`, `p₃ = (a + b)(c + d)`, then `ad + bc = p₃ - p₁ - p₂`.\n" +
        "- Recurrence `T(n) = 3T(n/2) + O(n)` → **`O(n^(log_2 3)) ≈ O(n^1.585)`**.\n" +
        "- **Trace (`12 × 34`, `B=10, m=1`)**: `p₁ = 1×3 = 3`, `p₂ = 2×4 = 8`, `p₃ = 3×7 = 21`, mid `= 21 - 3 - 8 = 10` → `300 + 100 + 8 = 408`.",
      keyTrap:
        "Don't confuse the exponents: Karatsuba is `log_2 3 ≈ 1.585` (3 subproblems of half-size integers), while Strassen is `log_2 7 ≈ 2.807` (7 subproblems of half-dimension matrices).",
      mcq: {
        id: "su-dc-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How does Karatsuba multiply `12 × 34` using only 3 recursive multiplications, and what is its asymptotic time complexity for `n`-digit integers?",
        options: [
          "Computes `ac=3`, `bd=8`, `(a+b)(c+d)=21` to get `408`; time `O(n^(log_2 3)) ≈ O(n^1.585)`",
          "Computes `ac=3`, `bd=8`, `(a-b)(c-d)=1` to get `408`; time `O(n log n)`",
          "Computes `ac=3`, `bd=8`, `ad+bc=10` via 4 products; time `O(n^1.585)`",
          "Computes 3 products of size `n/3`; time `O(n^(log_3 3)) = O(n)`",
        ],
        correctOptionIndex: 0,
        answer: "Computes `ac=3`, `bd=8`, `(a+b)(c+d)=21` to get `408`; time `O(n^(log_2 3)) ≈ O(n^1.585)`",
        explanation:
          "With `a=1, b=2, c=3, d=4`: `p₁ = ac = 3`, `p₂ = bd = 8`, `p₃ = (1+2)(3+4) = 21`. Cross term `ad + bc = p₃ - p₁ - p₂ = 21 - 3 - 8 = 10`. Combining `3·100 + 10·10 + 8 = 408`. Three half-size calls yield `Θ(n^(log_2 3)) ≈ O(n^1.585)`.",
        optionExplanations: [
          "Exact arithmetic trace (`300 + 100 + 8 = 408`) and exact Master Theorem bound `log_2 3 ≈ 1.585`.",
          "With `(a-b)(c-d) = (-1)(-1) = 1`, `ac + bd - (a-b)(c-d) = 10` works algebraically too, but Karatsuba is `O(n^1.585)`, not `O(n log n)`.",
          "Using 4 half-size calls gives `T(n) = 4T(n/2) + O(n) = O(n²)`, not `O(n^1.585)`.",
          "Karatsuba halves each integer (`n/2`), not thirds (`n/3`).",
        ],
      },
    },
    {
      id: "su-dc-7",
      title: "Binary Exponentiation `a^n` in `O(log n)`",
      summary:
        "- Uses halving identity: `a^n = (a^(n/2))²` if `n` is even, and `a · (a^⌊n/2⌋)²` if `n` is odd.\n" +
        "- Cuts naive `n - 1` multiplications down to **`O(log n)`** (`≤ 2⌊log_2 n⌋` multiplications), with `O(1)` extra space iteratively.\n" +
        "- **Trace (`2^13`, `13 = 1101₂`)**: powers `2¹=2`, `2²=4`, `2⁴=16`, `2⁸=256`; multiply set bits `2⁸ · 2⁴ · 2¹ = 256 × 16 × 2 = 8192`.",
      codeSnippet: {
        language: "c",
        code: `long long binPow(long long a, long long n) {
  long long res = 1;
  while (n > 0) {
    if (n & 1) res *= a;
    a *= a;
    n >>= 1;
  }
  return res;
}
// binPow(2, 13) -> 8192`,
        output: "8192",
      },
      keyTrap:
        "Writing `return binPow(a, n/2) * binPow(a, n/2)` makes **2** recursive calls per level, turning `O(log n)` into `T(n) = 2T(n/2) + O(1) = O(n)`!",
      mcq: {
        id: "su-dc-q7",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A student writes recursive `pow(a, n)` returning `pow(a, n/2) * pow(a, n/2)` for even `n`. What is its actual time complexity (assuming constant-time multiplication)?",
        options: [
          "O(log n)",
          "O(log² n)",
          "O(n log n)",
          "O(n)",
        ],
        correctOptionIndex: 3,
        answer: "O(n)",
        explanation:
          "Calling `pow(a, n/2)` twice without caching into a local variable creates `T(n) = 2T(n/2) + Θ(1)`. By Master Theorem Case 1 (`n^(log_2 2) = n`), it degrades from `O(log n)` to `Θ(n)`.",
        optionExplanations: [
          "Only holds if `half = pow(a, n/2)` is computed **once** and returned as `half * half`.",
          "Tree height is `log n` with `2^k` calls at level `k`, so total calls sum to `2n - 1`, not `log² n`.",
          "Combine step is `O(1)` multiplication, not `O(n)`.",
          "Correct: `T(n) = 2T(n/2) + Θ(1)` solves directly to `Θ(n)`.",
        ],
      },
    },
    {
      id: "su-dc-8",
      title: "Closest Pair of Points: The 7-Point Strip Property",
      summary:
        "- Sort `n` points by `x`, split along midline `L`, recursively find `δ = min(δ_L, δ_R)`.\n" +
        "- Check only points inside the vertical strip of width `2δ` (`|x - L| < δ`), sorted by **`y`**.\n" +
        "- In a `δ × 2δ` rectangle partitioned into eight `(δ/2) × (δ/2)` boxes (4 left, 4 right), each box holds **at most 1 point** — so each strip point compares against **at most 7** later points in `y`-order.\n" +
        "- Keeping points pre-sorted/merged by `y` gives `T(n) = 2T(n/2) + O(n) = O(n log n)`.",
      keyTrap:
        "Calling `sort()` on the strip inside every recursive call raises the combine step to `O(n log n)`, degrading total time from `O(n log n)` to `O(n log² n)`.",
      mcq: {
        id: "su-dc-q8",
        type: "Conceptual",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the `O(n log n)` divide-and-conquer Closest Pair of Points algorithm, why does each point in the `2δ`-wide vertical strip (sorted by `y`) need distance checks against at most 7 subsequent points?",
        options: [
          "A binary heap over the strip limits active neighbors to 7 levels",
          "Any horizontal line intersects at most 7 points in Euclidean space",
          "A `δ × 2δ` box above the point splits into eight `(δ/2) × (δ/2)` squares holding at most 1 point each (diagonal `δ/√2 < δ`), leaving ≤ 7 other points",
          "Master Theorem forbids comparing more than 7 pairs in the combine step",
        ],
        correctOptionIndex: 2,
        answer: "A `δ × 2δ` box above the point splits into eight `(δ/2) × (δ/2)` squares holding at most 1 point each (diagonal `δ/√2 < δ`), leaving ≤ 7 other points",
        explanation:
          "Two points inside the same `(δ/2) × (δ/2)` square on the same side of the midline would be at distance `≤ δ/√2 ≈ 0.707δ < δ`, contradicting `δ = min(δ_L, δ_R)`. At most 8 points fit in the `δ × 2δ` box (4 left + 4 right), so checking the next 7 points suffices.",
        optionExplanations: [
          "No binary heap is used to bound geometric strip comparisons.",
          "Arbitrarily many collinear points can lie on one horizontal line.",
          "Exact geometric pigeonhole proof of the constant-7 strip bound.",
          "Master Theorem analyzes the recurrence; it does not impose a geometric cap.",
        ],
      },
    },
    {
      id: "su-dc-9",
      title: "Maximum Subarray: D&C `O(n log n)` vs Kadane `O(n)`",
      summary:
        "- D&C splits at `mid`: answer = `max(leftBest, rightBest, crossMidBest)`. Finding `crossMidBest` scans left from `mid` and right from `mid + 1` in `Θ(n)` → `T(n) = 2T(n/2) + Θ(n) = Θ(n log n)`, space `O(log n)`.\n" +
        "- **Kadane's algorithm** scans once: `cur = max(a[i], cur + a[i])` in **`O(n)` time, `O(1)` space**.\n" +
        "- **Trace on `[-2, 5, -1, 4, -3]`**: left `[-2, 5, -1]` best `5`; right `[4, -3]` best `4`; cross best = `4` (`[5, -1]`) + `4` (`[4]`) = **`8`** (`[5, -1, 4]`). Kadane `cur`: `-2, 5, 4, 8, 5` → `8`.",
      keyTrap:
        "A crossing subarray **must** include both `a[mid]` and `a[mid + 1]` (contiguous!); taking independent non-adjacent maxes from the left and right halves violates contiguity.",
      mcq: {
        id: "su-dc-q9",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For `A = [-2, 5, -1, 4, -3]` split at `mid = 2` (`A[0..2] = [-2, 5, -1]`, `A[3..4] = [4, -3]`), what are `(leftBest, rightBest, crossMidBest)`?",
        options: [
          "(5, 4, 8)",
          "(5, 4, 9)",
          "(4, 4, 8)",
          "(5, 1, 6)",
        ],
        correctOptionIndex: 0,
        answer: "(5, 4, 8)",
        explanation:
          "Left best is `[5] = 5`; right best is `[4] = 4`. For `crossMidBest`: max suffix ending at `mid = 2` is `max(-1, 5-1, -2+5-1) = 4`; max prefix starting at `3` is `max(4, 4-3) = 4`; sum = `4 + 4 = 8` (`[5, -1, 4]`).",
        optionExplanations: [
          "Correct: `leftBest = 5`, `rightBest = 4`, `crossMidBest = 4 + 4 = 8`.",
          "`9` comes from illegally summing disjoint `5` and `4`, skipping `A[2] = -1`.",
          "Inside `[-2, 5, -1]`, the subarray `[5]` alone yields `5 > 4`.",
          "Right subarray `[4]` alone yields `4`, not `1` (`4 - 3`).",
        ],
      },
    },
    {
      id: "su-dc-10",
      title: "Counting Inversions via Merge Sort",
      summary:
        "- An **inversion** is a pair `(i, j)` with `i < j` and `a[i] > a[j]` (max `n(n - 1)/2` for a reverse-sorted array).\n" +
        "- During Merge Sort's merge of sorted `L[0..n_L-1]` and `R[0..n_R-1]`: whenever **`R[j] < L[i]`**, every remaining element `L[i..n_L-1]` is strictly greater than `R[j]` → add **`n_L - i`** inversions.\n" +
        "- **Trace**: `L = [2, 5, 7]`, `R = [1, 4, 6]` → `1 < 2` (+3), `4 < 5` (+2), `6 < 7` (+1) = **`6`** cross inversions. Total time `O(n log n)` vs naive `O(n²)`.",
      codeSnippet: {
        language: "c",
        code: `while (i < nL && j < nR) {
  if (L[i] <= R[j]) a[k++] = L[i++];
  else {
    inv += (nL - i); // L[i..nL-1] are all > R[j]
    a[k++] = R[j++];
  }
}`,
      },
      keyTrap:
        "Use `<=` (not `<`) in `if (L[i] <= R[j])` — equal elements are **not** inversions, so writing `<` falsely adds `nL - i` on ties.",
      mcq: {
        id: "su-dc-q10",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "During the merge step of Merge Sort inversion counting on sorted halves `L = [2, 5, 7]` and `R = [1, 4, 6]`, how many cross inversions are added when `R` elements are placed?",
        options: [
          "3 cross inversions",
          "6 cross inversions",
          "5 cross inversions",
          "9 cross inversions",
        ],
        correctOptionIndex: 1,
        answer: "6 cross inversions",
        explanation:
          "`R[0] = 1 < L[0] = 2` adds `3 - 0 = 3` (`(2,1),(5,1),(7,1)`). `2 ≤ 4` adds `0`. `R[1] = 4 < L[1] = 5` adds `3 - 1 = 2` (`(5,4),(7,4)`). `5 ≤ 6` adds `0`. `R[2] = 6 < L[2] = 7` adds `3 - 2 = 1` (`(7,6)`). Total = `3 + 2 + 1 = 6`.",
        optionExplanations: [
          "Counts only 1 inversion per `R[j]`, forgetting that all remaining `L[i..nL-1]` exceed `R[j]`.",
          "Exact sum: `3 + 2 + 1 = 6` cross inversions.",
          "Misses one pair (likely the final `(7, 6)` comparison).",
          "`9 = 3 × 3` is the maximum possible cross inversions (when every `R[j]` is smaller than `2`).",
        ],
      },
    },
  ],

  "sebi-algo-backtracking-classics": [
    {
      id: "su-bt-1",
      title: "State-Space Tree & Choose / Explore / Unchoose",
      summary:
        "- Backtracking performs **DFS** over an implicit **state-space tree** representing partial candidate solutions.\n" +
        "- Core 3-step loop: **Choose** (append candidate / mark used) → **Explore** (recurse deeper) → **Unchoose** (pop / restore state).\n" +
        "- **Trace on `[1, 2]`**: choose `1` → choose `2` (emit `[1, 2]`) → unchoose `2` → unchoose `1` → choose `2` (emit `[2]`).",
      keyTrap:
        "Forgetting the **unchoose** (undo) step leaks mutations into sibling branches, silently corrupting subsequent solutions when sharing mutable arrays or visited flags.",
      mcq: {
        id: "su-bt-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does a backtracking function explicitly undo (unchoose) its state modification immediately after the recursive call returns?",
        options: [
          "To convert exponential DFS time complexity into polynomial time",
          "To guarantee the recursion stack uses `O(1)` memory",
          "To restore the shared partial state so sibling branches explore from the exact parent configuration",
          "To sort candidate solutions automatically in descending order",
        ],
        correctOptionIndex: 2,
        answer: "To restore the shared partial state so sibling branches explore from the exact parent configuration",
        explanation:
          "Backtracking typically mutates one shared `path` or `board` in place to save memory. Undoing each choice upon return ensures the next iteration of the loop sees the clean parent state.",
        optionExplanations: [
          "Unchoosing maintains correctness; it does not reduce asymptotic time complexity.",
          "The recursion stack still takes `O(depth)` space.",
          "Correct: restoring state isolates sibling branches of the state-space tree.",
          "Ordering depends on candidate iteration order, not the undo step.",
        ],
      },
    },
    {
      id: "su-bt-2",
      title: "Pruning Feasibility Condition vs Brute Force",
      summary:
        "- **Brute force** generates all complete candidates at the leaves and tests validity at the end.\n" +
        "- **Backtracking** tests a **feasibility / promising predicate** at internal nodes and **prunes** the entire subtree the instant a constraint fails.\n" +
        "- **Trace (target sum `5`, positive `[3, 4, 2]`)**: after choosing `3`, picking `4` yields `7 > 5` → prune immediately instead of recursing to `2`.",
      keyTrap:
        "Pruning slashes *practical* runtime dramatically, yet worst-case asymptotic complexity generally remains exponential (when few nodes violate constraints early).",
      mcq: {
        id: "su-bt-q2",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the primary difference between backtracking with pruning and naive brute-force enumeration?",
        options: [
          "Backtracking discards an entire subtree as soon as a partial state violates a constraint, instead of expanding to leaves",
          "Backtracking always guarantees polynomial worst-case time complexity",
          "Brute force uses DFS whereas backtracking must use BFS",
          "Backtracking can never find all valid solutions — only the first one",
        ],
        correctOptionIndex: 0,
        answer: "Backtracking discards an entire subtree as soon as a partial state violates a constraint, instead of expanding to leaves",
        explanation:
          "By evaluating feasibility incrementally on partial assignments, backtracking kills invalid branches high in the tree and avoids exploring exponentially many doomed completions underneath them.",
        optionExplanations: [
          "Correct mechanism: early feasibility checks prune whole infeasible subtrees.",
          "Worst-case bounds stay exponential (e.g., `O(n!)`, `O(m^V)`).",
          "Backtracking uses **DFS**; Branch & Bound typically uses BFS/best-first.",
          "Continuing the search after recording a solution easily enumerates all valid solutions.",
        ],
      },
    },
    {
      id: "su-bt-3",
      title: "N-Queens: Counts & Diagonal `r - c` / `r + c` Trick",
      summary:
        "- Place 1 queen per row; track occupied columns `col[c]`, main diagonals **`diag1[r - c + n - 1]`**, and anti-diagonals **`diag2[r + c]`** for **`O(1)`** conflict checks.\n" +
        "- Why? Along a `↘` diagonal `r - c` is constant; along a `↙` diagonal `r + c` is constant (each needs `2n - 1` slots).\n" +
        "- **Standard counts**: `n = 1 → 1`, `n = 2 → 0`, `n = 3 → 0`, **`n = 4 → 2`** (cols `[1, 3, 0, 2]` and `[2, 0, 3, 1]`), `n = 8 → 92`.",
      codeSnippet: {
        language: "c",
        code: `// O(1) conflict check for placing queen at (r, c):
int d1 = r - c + (n - 1); // main diagonal '\\' (0 .. 2n-2)
int d2 = r + c;           // anti-diagonal '/'  (0 .. 2n-2)
if (col[c] || diag1[d1] || diag2[d2]) continue;`,
      },
      keyTrap:
        "Indexing `diag1[r - c]` directly without the `+(n - 1)` offset causes negative out-of-bounds array access whenever `c > r`.",
      mcq: {
        id: "su-bt-q3",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many distinct solutions exist for the 4-Queens problem, and which pair of invariants identifies the two diagonals passing through `(r, c)` in `O(1)`?",
        options: [
          "1 solution; `r - c` and `r + c`",
          "4 solutions; `r / c` and `r * c`",
          "2 solutions; `r % c` and `r + c`",
          "2 solutions; `r - c` (shifted by `n - 1`) and `r + c`",
        ],
        correctOptionIndex: 3,
        answer: "2 solutions; `r - c` (shifted by `n - 1`) and `r + c`",
        explanation:
          "For `n = 4`, the only two valid column placements by row are `[1, 3, 0, 2]` and its mirror `[2, 0, 3, 1]`. Moving `(+1, +1)` keeps `r - c` constant; moving `(+1, -1)` keeps `r + c` constant, yielding `O(1)` checks.",
        optionExplanations: [
          "Misses the mirror solution `[2, 0, 3, 1]`.",
          "Ratios and products are not constant along board diagonals.",
          "`r % c` divides by zero at `c = 0` and is not constant on diagonals.",
          "Exact solution count (`2`) and exact diagonal invariants (`r - c`, `r + c`).",
        ],
      },
    },
    {
      id: "su-bt-4",
      title: "Sudoku Solver: Constraints & MRV Heuristic",
      summary:
        "- Standard `9 × 9` Sudoku enforces uniqueness of digits `1..9` in every row, column, and `3 × 3` sub-box.\n" +
        "- Sub-box index formula: **`box = (r / 3) * 3 + (c / 3)`** (e.g., cell `(4, 7)` → `box = 1*3 + 2 = 5`, top-left `(3, 6)`).\n" +
        "- **MRV (Minimum Remaining Values)** picks the empty cell with the **fewest legal digits** first (fail-first), cutting branching factor dramatically.",
      keyTrap:
        "MRV does **not** discard any valid solutions (it is a variable-ordering heuristic, not a lossy prune); it simply forces contradictions as early as possible.",
      mcq: {
        id: "su-bt-q4",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a backtracking Sudoku solver, how does the Minimum Remaining Values (MRV) heuristic speed up search, and what is the `3 × 3` box index (`0..8`) of cell `(r = 5, c = 7)`?",
        options: [
          "Picks the cell with the most legal digits; box index `7`",
          "Picks the empty cell with the fewest legal digits (fail-first); box index `5`",
          "Skips cells with only 1 legal digit; box index `4`",
          "Randomly shuffles digits `1..9`; box index `8`",
        ],
        correctOptionIndex: 1,
        answer: "Picks the empty cell with the fewest legal digits (fail-first); box index `5`",
        explanation:
          "Choosing the most constrained empty cell first keeps branching factors near 1 (naked singles) and detects dead ends immediately. For `(5, 7)`: `(5 / 3) * 3 + (7 / 3) = 1 * 3 + 2 = 5` (middle row, right column of boxes).",
        optionExplanations: [
          "Picking the cell with the most choices maximizes branching factor — opposite of MRV.",
          "Correct MRV strategy and integer-division box index `1 * 3 + 2 = 5`.",
          "Cells with 1 legal digit are the best to fill immediately (branching factor 1).",
          "Box `8` is bottom-right (`r ∈ [6..8], c ∈ [6..8]`).",
        ],
      },
    },
    {
      id: "su-bt-5",
      title: "Subsets / Power Set (`2^n` Leaves)",
      summary:
        "- At each index `i`, make a binary decision (**exclude** or **include** `a[i]`) → **`2^n` leaves** (all subsets).\n" +
        "- Total nodes in the binary recursion tree = `1 + 2 + 4 + ... + 2^n =` **`2^(n+1) - 1`**.\n" +
        "- **Trace on `[a, b]` (`n = 2`)**: leaves are `[]`, `[b]`, `[a]`, `[a, b]` (`2² = 4` subsets); tree has `2³ - 1 = 7` nodes. Time to emit all subsets: **`O(n · 2^n)`** (copying length up to `n`).",
      keyTrap:
        "Don't confuse the **leaf count** (`2^n` subsets) with the **total time including copying** (`O(n · 2^n)`) or total tree nodes (`2^(n+1) - 1`).",
      mcq: {
        id: "su-bt-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For an array of `n = 4` distinct elements, the include/exclude backtracking tree generates how many subset leaves, how many total recursion nodes, and what output-generation time?",
        options: [
          "16 leaves, 16 nodes, O(2^n)",
          "24 leaves, 48 nodes, O(n!)",
          "16 leaves, 15 nodes, O(n²)",
          "16 leaves, 31 nodes, O(n · 2^n)",
        ],
        correctOptionIndex: 3,
        answer: "16 leaves, 31 nodes, O(n · 2^n)",
        explanation:
          "A full binary tree of depth `n = 4` has `2^4 = 16` leaves and `2^(4+1) - 1 = 31` total nodes. Copying each generated subset (average length `n/2`) takes `O(n · 2^n)` total time.",
        optionExplanations: [
          "Forgets the internal nodes (`1 + 2 + 4 + 8 = 15`) and the `O(n)` copy per subset.",
          "`24 = 4!` is the count of permutations, not subsets.",
          "`15` counts only internal nodes, missing one level.",
          "Exact values: `2^4 = 16` leaves, `2^5 - 1 = 31` nodes, `O(n · 2^n)` time.",
        ],
      },
    },
    {
      id: "su-bt-6",
      title: "Permutations (`n!` Leaves): `swap` vs `used[]`",
      summary:
        "- Depth `0` has `n` choices, depth `1` has `n - 1`, ..., yielding **`n!` leaves** and **`O(n · n!)`** time to emit all.\n" +
        "- **`used[]` array**: picks first unused index left-to-right → emits **lexicographic order** on sorted input; handles duplicates via `if (i > 0 && a[i] == a[i-1] && !used[i-1]) continue`.\n" +
        "- **In-place `swap(i, idx)`**: avoids `used[]` flag array, but breaks natural lexicographic order.\n" +
        "- **Trace on `[1, 2, 3]`**: `3! = 6` perms (`123, 132, 213, 231, 312, 321`).",
      keyTrap:
        "Skipping duplicates with `a[i] == a[i-1]` alone drops valid permutations; you must check `!used[i-1]` so the duplicate is only skipped when its twin was **not** already used at a higher level.",
      mcq: {
        id: "su-bt-q6",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On a sorted array with distinct elements, how does the `used[]` backtracking approach compare with in-place `swap(idx, i)` for generating all `n!` permutations?",
        options: [
          "In-place `swap` reduces total runtime from `O(n · n!)` to `O(n!)`",
          "`used[]` requires `O(n!)` extra auxiliary stack space while `swap` takes `O(1)`",
          "`used[]` naturally produces permutations in lexicographic order, whereas in-place `swap` does not",
          "`used[]` cannot be extended to handle duplicate input elements",
        ],
        correctOptionIndex: 2,
        answer: "`used[]` naturally produces permutations in lexicographic order, whereas in-place `swap` does not",
        explanation:
          "Because `used[]` keeps the remaining unused elements in their original sorted order and tries them left-to-right, output is strictly lexicographic. Swapping `a[idx]` with `a[i]` permutes the suffix out of sorted order (e.g., swapping `1` and `3` in `[1, 2, 3]` produces `[3, 2, 1]` before `[3, 1, 2]`).",
        optionExplanations: [
          "Both still emit `n!` arrays of length `n`, so both take `O(n · n!)` total time.",
          "Both use `O(n)` auxiliary space (excluding output list).",
          "Exact behavioral difference between `used[]` and in-place swapping.",
          "With sorting and `!used[i-1]`, `used[]` cleanly skips duplicate permutation branches.",
        ],
      },
    },
    {
      id: "su-bt-7",
      title: "Combinations & Subset Sum Pruning",
      summary:
        "- Combinations `C(n, k)` pass **`startIdx = i + 1`** so `[1, 2]` and `[2, 1]` are never both generated (also prune if `remainingNeeded > n - i`).\n" +
        "- In **Subset Sum** on sorted **positive** integers: prune with **`break`** (not `continue`!) as soon as `currSum + a[i] > target`, because every later element is `≥ a[i]`.\n" +
        "- **Trace**: target `6`, sorted `[2, 3, 5, 7]`. Path `[2, 3]` (`sum = 5`) sees `5 + 5 = 10 > 6` → **`break`** immediately, skipping `7` too.",
      keyTrap:
        "Looping from `i = 0` instead of `startIdx` generates permutations instead of combinations — and pruning `currSum > target` is **invalid** if the array contains negative numbers!",
      mcq: {
        id: "su-bt-q7",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A Subset Sum backtracker sorts the input array ascending and breaks out of the loop whenever `currSum + nums[i] > target`. For which input does this pruning silently drop valid answers?",
        options: [
          "Arrays containing negative integers (e.g., `nums = [-5, -4, 1], target = -9`)",
          "Arrays with duplicate positive integers (e.g., `nums = [2, 2, 3], target = 4`)",
          "Arrays where `target` is larger than the largest element",
          "Arrays of odd length with strictly positive numbers",
        ],
        correctOptionIndex: 0,
        answer: "Arrays containing negative integers (e.g., `nums = [-5, -4, 1], target = -9`)",
        explanation:
          "With positive integers, adding elements can only increase `currSum`, so `currSum + nums[i] > target` guarantees every later element also overshoots. With negative integers, even on a sorted array like `nums = [-5, -4, 1]` and `target = -9`, at `i = 0` we have `0 + (-5) = -5 > -9`, so breaking skips the valid subset `[-5, -4] = -9`.",
        optionExplanations: [
          "Exact counterexample: when `nums[i]` is negative, adding another negative later reduces `currSum` toward `target` (e.g., `0 + (-5) > -9`, yet `(-5) + (-4) = -9`).",
          "Duplicate positives still increase `currSum` monotonically; `break` remains safe.",
          "Standard case for positive Subset Sum; pruning stays exact.",
          "Array parity has no effect on monotonicity of positive sums.",
        ],
      },
    },
    {
      id: "su-bt-8",
      title: "Rat in a Maze, Hamiltonian Cycle & Graph Coloring",
      summary:
        "- **Rat in a Maze** (`N × N`, 4 directions with `visited[][]`): worst-case `O(3^(N²))` (first cell ≤ 4 moves, remaining ≤ 3 non-backtracking moves).\n" +
        "- **Hamiltonian Cycle** (visit all `V` vertices once, return to fixed start `0`): worst-case **`O((V - 1)!)`** (or `O(V!)` without fixing start).\n" +
        "- **`m`-Graph Coloring** (no adjacent same color): **`V` vertices, `m` colors → `O(m^V)`** states (`O(V · m^V)` checking adjacency).\n" +
        "- **Trace (`3`-coloring triangle `K₃`)**: `3 × 2 × 1 = 6` valid colorings vs `3³ = 27` unpruned leaves.",
      keyTrap:
        "Don't mix up the classic upper bounds: `m`-Coloring is **`m^V`** (base = colors, exponent = vertices), NOT `V^m`, and Hamiltonian Cycle is factorial `(V-1)!`, not `2^V` (held-karp DP is `O(V² 2^V)`).",
      mcq: {
        id: "su-bt-q8",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the worst-case backtracking search-space bound for `m`-Graph Coloring on `V` vertices and for Hamiltonian Cycle (with fixed start vertex)?",
        options: [
          "Graph Coloring: O(V^m); Hamiltonian Cycle: O(2^V)",
          "Graph Coloring: O(m^V); Hamiltonian Cycle: O((V - 1)!)",
          "Graph Coloring: O(m · V!); Hamiltonian Cycle: O(V²)",
          "Graph Coloring: O(m^V); Hamiltonian Cycle: O(V^m)",
        ],
        correctOptionIndex: 1,
        answer: "Graph Coloring: O(m^V); Hamiltonian Cycle: O((V - 1)!)",
        explanation:
          "Each of the `V` vertices independently tries up to `m` colors, yielding at most `m^V` leaves (`m × m × ... × m`, `V` times). Fixing the starting vertex of a Hamiltonian Cycle leaves `V - 1` remaining vertices to permute, giving `(V - 1)!` worst-case tours.",
        optionExplanations: [
          "Swaps base and exponent for coloring (`V` vertices choose from `m` colors, not vice versa) and gives DP bound instead of backtracking bound.",
          "Correct classic worst-case bounds for both backtracking problems.",
          "Hamiltonian Cycle is NP-Complete, far from `O(V²)`.",
          "Hamiltonian Cycle does not assign `m` colors per vertex.",
        ],
      },
    },
    {
      id: "su-bt-9",
      title: "Backtracking (DFS) vs Branch & Bound (Best-First)",
      summary:
        "- **Backtracking**: **DFS** stack; targets **feasibility / decision / enumerate-all** (N-Queens, Sudoku); prunes only **infeasible** states; low memory `O(depth)`.\n" +
        "- **Branch & Bound (B&B)**: **BFS / Best-First** (priority queue, LC-BB); targets **optimization** (0/1 Knapsack, TSP); computes a **bound** (e.g. fractional knapsack upper bound) to prune **suboptimal** feasible subtrees.\n" +
        "- **Trace (0/1 Knapsack max)**: if current best integer profit is `60` and a node's fractional upper bound is `55 ≤ 60`, B&B prunes it immediately.",
      keyTrap:
        "Backtracking only kills nodes that break hard constraints; B&B goes further by killing **valid** nodes whose optimistic bound cannot beat the incumbent best solution.",
      mcq: {
        id: "su-bt-q9",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement accurately contrasts Backtracking with Branch & Bound?",
        options: [
          "Backtracking uses a priority queue for optimization, while Branch & Bound uses recursion for feasibility",
          "Branch & Bound uses less memory than Backtracking because it keeps the entire frontier in a heap",
          "Both algorithms can only solve problems that already belong to class P",
          "Backtracking uses DFS to prune infeasible states, whereas Branch & Bound uses BFS/best-first plus a bounding function to prune suboptimal states in optimization problems",
        ],
        correctOptionIndex: 3,
        answer: "Backtracking uses DFS to prune infeasible states, whereas Branch & Bound uses BFS/best-first plus a bounding function to prune suboptimal states in optimization problems",
        explanation:
          "Backtracking explores depth-first (`O(depth)` space) and stops when constraints fail. Branch & Bound solves optimization problems by maintaining an incumbent best and pruning any node whose optimistic bound is no better than the incumbent, typically ordering nodes via a queue/heap.",
        optionExplanations: [
          "Reverses both the data structures and the problem types of the two paradigms.",
          "Maintaining an active frontier queue consumes much more memory (`O(width)`) than DFS stack (`O(depth)`).",
          "Both are primarily applied to exponential/NP-Hard search and optimization problems.",
          "Exact textbook distinction across traversal order, pruning rule, and goal.",
        ],
      },
    },
    {
      id: "su-bt-10",
      title: "Exact Time vs Auxiliary Recursion Space",
      summary:
        "- Excluding the stored output list, DFS backtracking holds only **one root-to-leaf path** in memory at any moment.\n" +
        "- Auxiliary space = **call-stack depth + mutable state arrays** (`O(n)` for N-Queens, Subsets, Permutations; `O(V)` for Graph Coloring & Hamiltonian Cycle).\n" +
        "- **Trace (`n = 20` subsets)**: time visits `2^20 ≈ 10^6` leaves (`~2×10^7` copy ops), yet auxiliary recursion stack + current subset buffer holds **at most `20` frames (`O(n)`)**.",
      keyTrap:
        "Don't equate exponential **time** (`O(2^n)` or `O(n!)`) with exponential **space** — because DFS unwinds stack frames upon backtrack, auxiliary space stays strictly linear `O(n)`!",
      mcq: {
        id: "su-bt-q10",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Excluding storage for the returned list of solutions, what is the auxiliary space complexity of backtracking to generate all permutations of `n` elements (using `used[]` and `path[]`)?",
        options: [
          "O(n!)",
          "O(n · n!)",
          "O(n)",
          "O(n²)",
        ],
        correctOptionIndex: 2,
        answer: "O(n)",
        explanation:
          "At any instant, the recursion tree depth is at most `n`, holding `n` stack frames, one `used[n]` array, and one `path[n]` buffer. Reusing frames upon backtrack keeps auxiliary space at `O(n)` despite `O(n · n!)` runtime.",
        optionExplanations: [
          "Confuses the number of leaves (time/output count) with simultaneous auxiliary memory.",
          "Represents total time (or output storage), NOT auxiliary recursion space.",
          "Correct: `n` call frames + `used[n]` + `path[n]` = `O(n)`.",
          "No `n × n` matrix is allocated for permutations.",
        ],
      },
    },
  ],

  "algo-dynamic-programming": [
    {
      id: "su-dpp-1",
      title: "Two DP Prerequisites: Optimal Substructure & Overlap",
      summary:
        "- **Optimal Substructure**: an optimal answer to a problem builds from optimal answers to its subproblems.\n" +
        "- **Overlapping Subproblems**: naive recursion solves the **same** subproblem multiple times.\n" +
        "- **Trace (`fib(5)`)**: `fib(5) → fib(4), fib(3)`; `fib(4) → fib(3), fib(2)`; both `fib(3)` calls invoke `fib(2)` → `fib(2)` is computed **3 times**! Caching reduces `O(φⁿ)` calls to **`O(n)`**.",
      keyTrap:
        "Optimal substructure alone is NOT enough for DP: Merge Sort has optimal substructure without overlap (so D&C fits), and greedy algorithms use optimal substructure with a single greedy choice.",
      mcq: {
        id: "su-dpp-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which pair of properties strictly characterizes problems suited for Dynamic Programming?",
        options: [
          "Greedy-choice property and disjoint subproblems",
          "Optimal substructure and overlapping subproblems",
          "Monotonic input ordering and constant recursion depth",
          "Non-negative edge weights and acyclic structure only",
        ],
        correctOptionIndex: 1,
        answer: "Optimal substructure and overlapping subproblems",
        explanation:
          "DP caches answers to repeated (overlapping) subproblems and composes their optimal values (optimal substructure) into the global optimum.",
        optionExplanations: [
          "Greedy-choice characterizes Greedy; disjoint subproblems characterize Divide & Conquer.",
          "Exact two textbook prerequisites for Dynamic Programming.",
          "Describes Binary Search conditions, not DP.",
          "Narrow graph condition for Dijkstra/DAG shortest paths, not general DP.",
        ],
      },
    },
    {
      id: "su-dpp-2",
      title: "Why Longest Simple Path Lacks Optimal Substructure",
      summary:
        "- A **simple path** cannot repeat any vertex — creating a shared **exclusivity constraint** between subpaths.\n" +
        "- **Concrete graph** `G = ({q, r, s, t}, {q-r, q-s, r-s, r-t, s-t})` (unweighted, undirected):\n" +
        "  - Longest simple `q → t` is `q-r-s-t` (length `3`), containing subpath `r-s-t` (`r → t`, length `2`).\n" +
        "  - Yet the actual longest simple `r → t` is **`r-q-s-t`** (length `3`). Gluing `q-r` + `r-q-s-t` gives `q-r-q-s-t` — **revisits `q` (invalid!)**.",
      keyTrap:
        "Shortest simple path works in DP/Dijkstra on non-negative graphs because removing a cycle strictly shortens the path; for **longest** simple path, cycles would increase length, breaking independence.",
      mcq: {
        id: "su-dpp-q2",
        type: "Conceptual",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does the unweighted **longest simple path** problem fail the optimal substructure requirement for standard DP?",
        options: [
          "Graphs cannot contain overlapping vertices in any shortest-path problem either",
          "Longest simple path requires floating-point edge weights",
          "Shortest simple paths never obey the triangle inequality",
          "Its subproblems are not independent: combining optimal simple subpaths can reuse a vertex and form a cycle",
        ],
        correctOptionIndex: 3,
        answer: "Its subproblems are not independent: combining optimal simple subpaths can reuse a vertex and form a cycle",
        explanation:
          "In a simple path, vertices used in `u → x` are forbidden in `x → v`. Because the optimal `x → v` subpath may use vertices already consumed by `u → x` (like `q` in `r-q-s-t`), the subproblems share a resource constraint and cannot be solved independently.",
        optionExplanations: [
          "Shortest paths on non-negative graphs satisfy optimal substructure because cycles can never help.",
          "Failure holds even on unweighted unit-edge graphs.",
          "Shortest path distances always obey the triangle inequality.",
          "Exact CLRS explanation: shared 'no-reused-vertex' constraint destroys independence.",
        ],
      },
    },
    {
      id: "su-dpp-3",
      title: "State Definition & Base Cases",
      summary:
        "- Define `dp[state]` in one unambiguous sentence **before** coding the transition (parameters = exact minimal info needed for future decisions).\n" +
        "- Seed **base cases** and **invalid sentinels** (`+∞` for minimization, `-∞` for maximization) so unreachable states never masquerade as `0`.\n" +
        "- **Trace (Coin Change min coins, coins `[2, 5]`, target `3`)**: `dp = [0, +∞, 1, +∞]` → `dp[3]` stays `+∞`, so correctly return **`-1`**.",
      keyTrap:
        "Initializing a minimization DP array to `0` instead of `+∞` makes `min(dp[a], dp[a - c] + 1)` silently pick `0` on every cell!",
      mcq: {
        id: "su-dpp-q3",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In minimum-coin Coin Change (`dp[a] = min(dp[a], dp[a - coin] + 1)`), what happens if you initialize `dp[0..target]` to `0` instead of setting `dp[0] = 0` and `dp[1..target] = INF`?",
        options: [
          "Every `dp[a]` stays `0` because `0` is smaller than every candidate `dp[a - coin] + 1`",
          "The algorithm automatically switches to counting total combinations",
          "Only `dp[target]` becomes correct while intermediate entries fail",
          "It throws an array index out-of-bounds error at `a = 0`",
        ],
        correctOptionIndex: 0,
        answer: "Every `dp[a]` stays `0` because `0` is smaller than every candidate `dp[a - coin] + 1`",
        explanation:
          "Since coin counts are non-negative, `dp[a - coin] + 1 ≥ 1 > 0`, so `min(0, candidate)` always keeps `0`. Only `dp[0] = 0` is valid initially; all other amounts must start at `+∞`.",
        optionExplanations: [
          "Exact bug: `0` dominates every `>= 1` transition in `min()`.",
          "Counting ways uses addition (`+=`), not `min()`.",
          "`dp[target]` also stays `0` (completely wrong).",
          "Guard `a >= coin` prevents out-of-bounds indexing regardless of sentinel value.",
        ],
      },
    },
    {
      id: "su-dpp-4",
      title: "1D Transitions: Climbing Stairs & House Robber",
      summary:
        "- **Climbing Stairs** (steps of 1 or 2): `dp[i] = dp[i - 1] + dp[i - 2]`, `dp[0] = 1, dp[1] = 1` → `dp[4] = 5` (`1111, 112, 121, 211, 22`).\n" +
        "- **House Robber** (no two adjacent): `dp[i] = max(dp[i - 1], dp[i - 2] + val[i])`.\n" +
        "- **Trace on `[2, 7, 9, 3, 1]`**: `dp = [2, 7, max(7, 2+9)=11, max(11, 7+3)=11, max(11, 11+1)=12]` (rob `2 + 9 + 1 = 12`).",
      keyTrap:
        "Don't assume optimal House Robber always takes alternating even/odd houses — e.g., on `[10, 1, 1, 10]`, taking index `0` and `3` (`20`) beats both even (`11`) and odd (`11`).",
      mcq: {
        id: "su-dpp-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using `dp[i] = max(dp[i - 1], dp[i - 2] + val[i])`, what is the maximum loot for House Robber on `val = [2, 7, 9, 3, 1]`?",
        options: [
          "11",
          "10",
          "12",
          "17",
        ],
        correctOptionIndex: 2,
        answer: "12",
        explanation:
          "`dp[0] = 2`, `dp[1] = max(2, 7) = 7`, `dp[2] = max(7, 2 + 9) = 11`, `dp[3] = max(11, 7 + 3) = 11`, `dp[4] = max(11, 11 + 1) = 12` (houses `0, 2, 4`: `2 + 9 + 1 = 12`).",
        optionExplanations: [
          "`11` stops at `dp[3]` or takes only `2 + 9`, missing house `4` (`+1`).",
          "`10` comes from odd indices `7 + 3`, which is suboptimal.",
          "Correct DP answer `2 + 9 + 1 = 12`.",
          "`17` picks adjacent houses `7 + 9 + 1`, violating the non-adjacency rule.",
        ],
      },
    },
    {
      id: "su-dpp-5",
      title: "Memoization (Top-Down) vs Tabulation (Bottom-Up)",
      summary:
        "- **Memoization (Top-Down)**: recursion + cache; **lazy** (solves only reachable states), carries call-stack depth overhead (`O(depth)`).\n" +
        "- **Tabulation (Bottom-Up)**: iterative loops in topological order; fills **all** states up to target, **no recursion stack**, better cache locality, easy rolling-row optimization.\n" +
        "- **Trace (`0/1 Knapsack` with weights `[50, 100], W = 100`)**: memoization visits only reachable capacities `{0, 50, 100}`; tabulation fills all `101` cells `0..100`.",
      keyTrap:
        "Deep memoization (`n = 10^5`) can trigger **StackOverflowError** even when asymptotic time and space match tabulation — switch to iterative tabulation for deep linear states.",
      mcq: {
        id: "su-dpp-q5",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which advantage specifically belongs to **top-down memoization** over **bottom-up tabulation**?",
        options: [
          "It completely eliminates call-stack overflow risk on `n = 10^6` inputs",
          "It lazily computes only the subproblems actually reachable from the target state",
          "It always achieves strictly better worst-case asymptotic time complexity",
          "It lets you directly drop a DP dimension to `O(1)` rolling variables without recursion",
        ],
        correctOptionIndex: 1,
        answer: "It lazily computes only the subproblems actually reachable from the target state",
        explanation:
          "Memoization starts at the target state and recurses only into needed subproblems, skipping unreachable table entries (great for sparse state spaces like large `W` in Knapsack).",
        optionExplanations: [
          "Recursion creates stack-overflow risk; **tabulation** eliminates it.",
          "Exact strength of lazy top-down memoization.",
          "When all states are reachable, both share the same asymptotic time complexity.",
          "Rolling-row space optimization belongs to **bottom-up tabulation**.",
        ],
      },
    },
    {
      id: "su-dpp-6",
      title: "Space Optimization: Rolling Row & 1D Knapsack Direction",
      summary:
        "- When `dp[i]` depends only on `dp[i - 1]` and `dp[i - 2]`, shrink `O(n) → O(1)` using 2 variables.\n" +
        "- When `dp[i][j]` depends only on row `i - 1`, shrink `O(mn) → O(min(m, n))` using 2 rows (or 1 row).\n" +
        "- **0/1 Knapsack 1D trick**: loop capacity `w` **backward (`W → wt[i]`)**. Looping forward reuses updated `dp[w - wt[i]]` from the same item, turning it into **Unbounded Knapsack**!\n" +
        "- **Trace (`wt=2, val=3, W=4`)**: backward gives `[0, 0, 3, 3, 3]`; forward wrongly gives `[0, 0, 3, 3, 6]`.",
      codeSnippet: {
        language: "c",
        code: `// 0/1 Knapsack (1D O(W) space): iterate w BACKWARD
for (int i = 0; i < n; i++)
  for (int w = W; w >= wt[i]; w--)
    dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);`,
      },
      keyTrap:
        "Changing `for (w = W; w >= wt[i]; w--)` to `for (w = wt[i]; w <= W; w++)` doesn't crash — it silently solves **Unbounded Knapsack** (reusing each item arbitrarily many times).",
      mcq: {
        id: "su-dpp-q6",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In 1D space-optimized `O(W)` 0/1 Knapsack, what happens if you accidentally iterate capacity `w` **forward** (`wt[i]` up to `W`)?",
        options: [
          "The loop fails to compile because `dp[w - wt[i]]` is out of bounds",
          "It computes the minimum value instead of the maximum value",
          "It always returns `0` for every capacity",
          "It reuses item `i` multiple times in the same iteration, silently solving Unbounded Knapsack",
        ],
        correctOptionIndex: 3,
        answer: "It reuses item `i` multiple times in the same iteration, silently solving Unbounded Knapsack",
        explanation:
          "When `w` increases left-to-right, `dp[w - wt[i]]` has already been updated for item `i`, so adding `val[i]` counts item `i` again (e.g., weight `2, val 3` at `W = 4` yields `6` instead of `3`).",
        optionExplanations: [
          "`w >= wt[i]` keeps `w - wt[i] >= 0`, so there is no bounds error.",
          "It still calls `max()`, just allowing unlimited copies of each item.",
          "It overestimates profit rather than returning `0`.",
          "Exact classic bug turning 0/1 Knapsack into Unbounded Knapsack.",
        ],
      },
    },
    {
      id: "su-dpp-7",
      title: "Reconstructing the Optimal Solution (Parent Table)",
      summary:
        "- Storing only `dp[state]` outputs the optimal **value** (cost/length), not the actual **items or path**.\n" +
        "- Keep a **`parent[]`** / **`choice[][]`** table (or backtrack across the full 2D `dp` table comparing `dp[i][w]` vs `dp[i - 1][w]`).\n" +
        "- **Trace (LIS on `[3, 1, 5, 2, 6]`)**: `dp = [1, 1, 2, 2, 3]`, `parent = [-1, -1, 0, 1, 2]`. Follow from index `4`: `4 → 2 → 0` → reverse → **`[3, 5, 6]`**.",
      keyTrap:
        "Aggressively optimizing a 2D DP table down to a single 1D rolling row **erases history** — you cannot reconstruct the optimal subset/LCS afterward unless you keep a separate choice/parent table.",
      mcq: {
        id: "su-dpp-q7",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given `dp[i] = max LIS length ending at i`, you optimize LCS/Knapsack memory to 1 rolling row and now also need to print the exact chosen items. What is the consequence?",
        options: [
          "The final row alone contains every previous row's decisions, so backtracking stays `O(n)`",
          "Reconstructing the path is possible simply by reversing the final row",
          "Rolling away earlier rows destroys intermediate state history, so a separate choice/parent table (or Hirschberg's D&C) is needed",
          "Optimal value itself becomes incorrect when you discard older rows",
        ],
        correctOptionIndex: 2,
        answer: "Rolling away earlier rows destroys intermediate state history, so a separate choice/parent table (or Hirschberg's D&C) is needed",
        explanation:
          "Once row `i - 1` is overwritten by row `i`, you can no longer compare `dp[i][w]` against `dp[i - 1][w]` to see whether item `i` was taken. Either retain the full table / `parent` bits, or use Hirschberg's divide-and-conquer algorithm for linear-space LCS reconstruction.",
        optionExplanations: [
          "Overwriting earlier rows destroys the exact decision history.",
          "Reversing numeric scores cannot recover which branch produced them.",
          "Correct trade-off between space optimization and solution reconstruction.",
          "Optimal scalar value remains completely exact in rolling-row DP.",
        ],
      },
    },
    {
      id: "su-dpp-8",
      title: "Grid Paths & DP with Obstacles",
      summary:
        "- Moving only **Right** or **Down** on an `m × n` grid: `dp[r][c] = dp[r - 1][c] + dp[r][c - 1]` (set `dp[r][c] = 0` on obstacle cells).\n" +
        "- Without obstacles: closed form `C(m + n - 2, m - 1)` (e.g. `3 × 3` → `C(4, 2) = 6`).\n" +
        "- **Trace (`3 × 3` grid, obstacle at center `(1, 1)`)**: row 0 `[1, 1, 1]`, row 1 `[1, 0, 1]`, row 2 `[1, 1, 2]` → **`2`** unique paths (`RRDD`, `DDRR`).",
      keyTrap:
        "If an obstacle appears on row `0` (say `(0, 1)`), every cell to its **right** (`(0, 2), (0, 3), ...`) must be `0` — not `1` — because you cannot move up/around it!",
      mcq: {
        id: "su-dpp-q8",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Starting at `(0, 0)` and moving only Right or Down on a `3 × 3` grid with a single obstacle at `(1, 1)`, how many unique paths reach `(2, 2)`?",
        options: [
          "2 paths",
          "4 paths",
          "3 paths",
          "6 paths",
        ],
        correctOptionIndex: 0,
        answer: "2 paths",
        explanation:
          "Filling the DP table: row 0 = `[1, 1, 1]`; row 1 = `[1, 0, 1]` (center blocked); row 2 = `[1, 0 + 1 = 1, 1 + 1 = 2]`. Only `R→R→D→D` and `D→D→R→R` avoid `(1, 1)`.",
        optionExplanations: [
          "Correct: only the two outer-border paths survive.",
          "`4` assumes 2 paths pass through `(1, 1)` were subtracted incorrectly (actually `4` of the `6` total paths pass through `(1, 1)`).",
          "Overcounts by 1 (no legal diagonal or Up move exists).",
          "`6 = C(4, 2)` ignores the obstacle at `(1, 1)`.",
        ],
      },
    },
    {
      id: "su-dpp-9",
      title: "Interval DP Pattern (Matrix Chain Multiplication)",
      summary:
        "- State `dp[i][j]` solves subinterval `[i..j]` by trying every split point `k ∈ [i..j - 1]`; **outer loop iterates by increasing length `L = 2..n`** so smaller intervals are already computed.\n" +
        "- **MCM recurrence**: `dp[i][j] = min(dp[i][k] + dp[k + 1][j] + p_{i-1} · p_k · p_j)` → `O(n²)` states × `O(n)` splits = **`O(n³)` time, `O(n²)` space**.\n" +
        "- **Trace (`A₁ 10×20, A₂ 20×30, A₃ 30×40`)**: `(A₁A₂)A₃ = 10·20·30 + 10·30·40 = 18000` vs `A₁(A₂A₃) = 20·30·40 + 10·20·40 = 32000` → min **`18000`**.",
      keyTrap:
        "Filling `dp[i][j]` row-by-row top-down (`i = 1..n, j = i..n`) reads uncomputed `dp[k + 1][j]` entries below the current row! Always fill by **chain length `L`** (or decreasing `i`).",
      mcq: {
        id: "su-dpp-q9",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given matrices `A₁(10×20)`, `A₂(20×30)`, `A₃(30×40)`, what are the minimum scalar multiplications for `A₁A₂A₃` and the general MCM DP time complexity?",
        options: [
          "32000 multiplications; O(n²)",
          "18000 multiplications; O(n³)",
          "18000 multiplications; O(n²)",
          "24000 multiplications; O(n³)",
        ],
        correctOptionIndex: 1,
        answer: "18000 multiplications; O(n³)",
        explanation:
          "`(A₁A₂)A₃` costs `10×20×30 + 10×30×40 = 6000 + 12000 = 18000`. `A₁(A₂A₃)` costs `20×30×40 + 10×20×40 = 24000 + 8000 = 32000`. With `Θ(n²)` intervals and `O(n)` split choices `k` each, MCM DP runs in `O(n³)` time.",
        optionExplanations: [
          "`32000` is the worse parenthesization, and MCM takes `O(n³)`, not `O(n²)`.",
          "Exact minimum scalar multiplication count and exact `O(n³)` complexity.",
          "Forgets the `O(n)` loop trying every split `k` inside each `(i, j)` state.",
          "`24000` computes only `A₂A₃`, omitting the final `A₁ × (A₂A₃)` multiplication (`8000`).",
        ],
      },
    },
    {
      id: "su-dpp-10",
      title: "Bitmask DP: Held-Karp TSP (`O(n² 2^n)` vs `O(n!)`)",
      summary:
        "- Encode the visited subset of `n` nodes as an `n`-bit integer `mask ∈ [0, 2^n - 1]`; state **`dp[mask][u]`** = min cost starting at `0`, visiting `mask`, ending at `u`.\n" +
        "- `n · 2^n` states × `O(n)` transitions to unvisited `v` (`!(mask & (1 << v))`) → **`O(n² · 2^n)` time, `O(n · 2^n)` space**.\n" +
        "- **Trace (`n = 15`)**: brute force `14! ≈ 8.7 × 10^10` vs Held-Karp `15² × 2^15 = 225 × 32,768 = 7,372,800` (~`11,800×` faster!).",
      keyTrap:
        "Bitmask DP does **not** make TSP polynomial — `O(n² 2^n)` is still exponential, so it is practical up to `n ≈ 20` (where `2^20 ≈ 10^6`), beyond which memory explodes.",
      mcq: {
        id: "su-dpp-q10",
        type: "Technical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What are the time and space complexities of the Held-Karp bitmask DP algorithm for exact Traveling Salesperson Problem (TSP) on `n` cities?",
        options: [
          "Time O(n · 2^n), Space O(2^n)",
          "Time O(n!), Space O(n)",
          "Time O(n³), Space O(n²)",
          "Time O(n² · 2^n), Space O(n · 2^n)",
        ],
        correctOptionIndex: 3,
        answer: "Time O(n² · 2^n), Space O(n · 2^n)",
        explanation:
          "There are `2^n` subsets (`mask`) and `n` possible ending cities `u`, giving `O(n · 2^n)` table entries (space). Each entry loops over up to `n` candidate next cities `v`, yielding `O(n² · 2^n)` total time.",
        optionExplanations: [
          "Omits the ending-city dimension `u` needed to compute edge cost `dist[u][v]`.",
          "Describes brute-force permutation backtracking, not Held-Karp bitmask DP.",
          "TSP is NP-Hard; no known `O(n³)` exact algorithm exists.",
          "Exact Held-Karp time and space complexities.",
        ],
      },
    },
  ],

  "algo-shortest-path-algorithms": [
    {
      id: "su-sp-1",
      title: "Single-Source (SSSP) vs All-Pairs (APSP) Taxonomy",
      summary:
        "- **SSSP** computes shortest paths from **1 source `s`** to all `V` vertices (BFS, 0-1 BFS, DAG Topo, Dijkstra, Bellman-Ford).\n" +
        "- **APSP** computes shortest paths between **every `(u, v)` pair** (Floyd-Warshall `O(V³)`, Johnson's `O(VE + V² log V)`).\n" +
        "- **Trace (sparse unweighted graph, `E = Θ(V)`)**: running BFS from every vertex gives APSP in `O(V(V + E)) = O(V²)`, beating Floyd-Warshall's `O(V³)`.",
      keyTrap:
        "Don't reach for Floyd-Warshall automatically on every APSP question — on sparse graphs (`E ≈ V`), `V` runs of BFS (`O(V²)`) or Dijkstra (`O(V² log V)`) strictly beat `O(V³)`.",
      mcq: {
        id: "su-sp-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You need **all-pairs** shortest paths on a large, **sparse, unweighted** graph where `E = O(V)`. Which strategy is asymptotically fastest?",
        options: [
          "Floyd-Warshall in O(V³)",
          "Bellman-Ford run once from vertex 0 in O(VE)",
          "Johnson's algorithm using Bellman-Ford + Dijkstra",
          "Running BFS from each of the V vertices in O(V(V + E)) = O(V²)",
        ],
        correctOptionIndex: 3,
        answer: "Running BFS from each of the V vertices in O(V(V + E)) = O(V²)",
        explanation:
          "For unweighted edges, BFS runs in `O(V + E) = O(V)` per source. Repeating from all `V` sources yields exact all-pairs distances in `O(V²)`, strictly optimal since output alone has `V²` entries.",
        optionExplanations: [
          "Wastes a factor of `V` on sparse graphs (`O(V³)` vs `O(V²)`).",
          "Single-source Bellman-Ford solves only 1 source, not all pairs.",
          "Bellman-Ford reweighting is completely unnecessary without negative weights and adds a `log V` factor.",
          "Correct and matches the `Ω(V²)` output size lower bound.",
        ],
      },
    },
    {
      id: "su-sp-2",
      title: "Unweighted Graphs: BFS in `O(V + E)`",
      summary:
        "- Standard FIFO queue explores vertices strictly in **non-decreasing hop count** (`dist = 0`, then `1`, then `2`, ...).\n" +
        "- The **first time** a vertex is discovered/enqueued is guaranteed to be its shortest path.\n" +
        "- **Trace (`s—a—t`, `s—b—c—t`)**: `s(0)` enqueues `a(1), b(1)`; popping `a(1)` discovers `t(2)` before `c(2)` reaches `t` at distance `3`. Time: **`O(V + E)`**.",
      keyTrap:
        "DFS dives deep along arbitrary branches first and does **not** find shortest paths even on unweighted graphs or trees with multiple routes (graphs with cycles).",
      mcq: {
        id: "su-sp-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does BFS guarantee shortest paths in an unweighted graph in `O(V + E)` time while DFS does not?",
        options: [
          "BFS assigns random tie-breaking weights that prevent long branches",
          "BFS's FIFO queue visits vertices in non-decreasing edge-distance order, so the first visit is always optimal",
          "DFS cannot handle graphs containing cycles even with a `visited` array",
          "BFS always stores edges in an adjacency matrix",
        ],
        correctOptionIndex: 1,
        answer: "BFS's FIFO queue visits vertices in non-decreasing edge-distance order, so the first visit is always optimal",
        explanation:
          "All vertices at distance `d` are enqueued before any vertex at distance `d + 1` is dequeued. Therefore, no later path can reach an already-visited node in fewer edges.",
        optionExplanations: [
          "BFS needs no randomization; queue ordering creates exact level waves.",
          "Exact FIFO level-order invariant guaranteeing optimality on unweighted graphs.",
          "DFS handles cycles cleanly with `visited[]`; it simply explores depth-first instead of shortest-first.",
          "Adjacency list representation is what yields `O(V + E)`; a matrix gives `O(V²)`.",
        ],
      },
    },
    {
      id: "su-sp-3",
      title: "0-1 Edge Weights: Deque BFS in `O(V + E)`",
      summary:
        "- When every edge weight is strictly **`0` or `1`**, replace Dijkstra's priority queue with a **double-ended queue (deque)**.\n" +
        "- On relaxing `(u, v)` with weight `w`: if **`w == 0` → `push_front(v)`**; if **`w == 1` → `push_back(v)`**.\n" +
        "- Keeps deque distances monotonic (at most two consecutive values `d` and `d + 1`) in **`O(V + E)`**!\n" +
        "- **Trace**: `s-(1)→a`, `s-(0)→b-(0)→t` → `a(1)` pushed back, `b(0)` pushed front → pop `b(0)`, push `t(0)` front → `t` settled at `0` before `a(1)`.",
      codeSnippet: {
        language: "cpp",
        code: `if (dist[u] + w < dist[v]) {
  dist[v] = dist[u] + w;
  if (w == 0) dq.push_front(v);
  else        dq.push_back(v);
}`,
      },
      keyTrap:
        "Don't mark `v` visited permanently on first push in 0-1 BFS — a later `0`-edge might relax `v` from `d + 1` down to `d`, so guard updates with `dist[u] + w < dist[v]`!",
      mcq: {
        id: "su-sp-q3",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In 0-1 BFS using a deque, where must neighbor `v` be inserted when relaxing edge `(u, v)` successfully with weight `w`?",
        options: [
          "Always push to the back, ignoring `w`",
          "Push `w = 1` to the front and `w = 0` to the back",
          "Push `w = 0` to the front and `w = 1` to the back, maintaining `O(V + E)` time",
          "Sort the entire deque after every edge relaxation",
        ],
        correctOptionIndex: 2,
        answer: "Push `w = 0` to the front and `w = 1` to the back, maintaining `O(V + E)` time",
        explanation:
          "Pushing `0`-weight transitions to the front keeps distance-`d` nodes ahead of distance-`d + 1` nodes pushed to the back. That simulates Dijkstra's min-heap without the `O(log V)` factor.",
        optionExplanations: [
          "Regular FIFO BFS treats `0`-weight edges like `1`-weight edges, producing wrong distances.",
          "Inverted order pops `d + 1` nodes before `d` nodes, breaking correctness.",
          "Correct deque insertion rule achieving linear `O(V + E)` shortest paths.",
          "Sorting after each relaxation would destroy the linear runtime (`O(EV log V)`).",
        ],
      },
    },
    {
      id: "su-sp-4",
      title: "DAG Shortest Path (Handles Negative Weights!) in `O(V + E)`",
      summary:
        "- Because a **Directed Acyclic Graph (DAG)** has zero cycles, **negative cycles cannot exist**.\n" +
        "- Compute a **topological sort** (`O(V + E)`), initialize `dist[s] = 0`, and relax outgoing edges of each vertex once in topological order.\n" +
        "- Works with **positive, zero, and negative weights** in linear **`O(V + E)`** (even finds **longest path** by negating weights!).\n" +
        "- **Trace**: topo `s, a, b, t` with `s-(5)→a`, `s-(2)→b`, `a-(-4)→t`, `b-(3)→t` → `a=5, b=2`, relax `a` sets `t=1`, relax `b` sees `5 > 1` → **`t = 1`**.",
      keyTrap:
        "Seeing negative weights and reflexively picking Bellman-Ford (`O(VE)`) wastes time on a DAG — topological relaxation solves it identically in **`O(V + E)`**!",
      mcq: {
        id: "su-sp-q4",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the fastest exact SSSP algorithm for a **DAG whose edge weights may be negative**?",
        options: [
          "Topological sort followed by one linear pass of edge relaxations in O(V + E)",
          "Bellman-Ford in O(VE)",
          "Standard Dijkstra with a binary heap in O((V + E) log V)",
          "Floyd-Warshall in O(V³)",
        ],
        correctOptionIndex: 0,
        answer: "Topological sort followed by one linear pass of edge relaxations in O(V + E)",
        explanation:
          "When vertex `u` is processed in topological order, all predecessors that could ever reach `u` have already been relaxed, so `dist[u]` is final even if edges are negative — yielding exact `O(V + E)` runtime.",
        optionExplanations: [
          "Exact optimal linear-time algorithm for DAGs with arbitrary real weights.",
          "Correct, but unnecessarily slow (`O(VE)` instead of `O(V + E)`).",
          "Dijkstra fails on negative edge weights even inside a DAG.",
          "Solves all-pairs in `O(V³)`, vastly slower than `O(V + E)`.",
        ],
      },
    },
    {
      id: "su-sp-5",
      title: "Dijkstra's Algorithm: Non-Negative Weights & Heap Bounds",
      summary:
        "- Greedily pops the closest unsettled vertex from a priority queue and relaxes its outgoing edges.\n" +
        "- Time depends on structure: **binary heap `O((V + E) log V)`**, **Fibonacci heap `O(E + V log V)`**, **array `O(V²)`** (good for dense `E ≈ V²`).\n" +
        "- **Negative-weight failure trace**: `s-(4)→a`, `s-(2)→b`, `a-(-5)→b`. Dijkstra pops/locks `b(2)` first; later `a(4)` finds `4 + (-5) = -1 < 2` — if `b` is marked settled, it outputs wrong **`2`** instead of **`-1`**!",
      keyTrap:
        "Re-opening settled vertices when a negative edge relaxes them can fix correctness on acyclic graphs, yet degrades Dijkstra to **exponential time** on crafted graphs with negative weights.",
      mcq: {
        id: "su-sp-q5",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On graph `s -(4)→ a`, `s -(2)→ b`, `a -(-5)→ b`, what value does standard Dijkstra (which locks each popped vertex permanently) report for `dist[b]`?",
        options: [
          "-1 (exact shortest path)",
          "4 (distance to a)",
          "2 (incorrect, because b is popped and locked before a relaxes it)",
          "It throws a negative-cycle error",
        ],
        correctOptionIndex: 2,
        answer: "2 (incorrect, because b is popped and locked before a relaxes it)",
        explanation:
          "From `s`, PQ holds `(b, 2)` and `(a, 4)`. Dijkstra pops `(b, 2)` first and locks it assuming no future path through `a(4)` can be `< 2`. The negative edge `a -(-5)→ b` violates that assumption (`4 - 5 = -1`).",
        optionExplanations: [
          "`-1` is the true shortest path (`s→a→b`), which locked Dijkstra misses.",
          "`4` is `dist[a]`, not `dist[b]`.",
          "Exact failure trace demonstrating why Dijkstra requires non-negative edge weights.",
          "There is no cycle at all in this 3-node graph, and Dijkstra has no cycle detector.",
        ],
      },
    },
    {
      id: "su-sp-6",
      title: "Bellman-Ford: Negative Weights & Cycle Detection (`O(VE)`)",
      summary:
        "- Relaxes **all `E` edges `V - 1` times** (every simple shortest path has `≤ V - 1` edges) → **`O(VE)`** time, `O(V)` space.\n" +
        "- Runs a **`V`-th pass**: if ANY edge still relaxes (`dist[u] < ∞ && dist[u] + w < dist[v]`), a **negative-weight cycle reachable from `s`** exists!\n" +
        "- **Trace (`V = 3`, edges `[(s,a,2), (a,b,-5), (b,a,1)]`, in-place)**: Pass 1: `a=2, b=-3, a=-2`; Pass 2: `b=-7, a=-6`; Pass 3: `(a,b)` gives `-6 + (-5) = -11 < -7` → **cycle detected**!",
      keyTrap:
        "Bellman-Ford from source `s` only detects negative cycles **reachable from `s`** — a disconnected negative cycle stays at `+∞` (`∞ + w` is skipped). To detect *any* cycle, start all `dist[v] = 0` or add a super-source!",
      mcq: {
        id: "su-sp-q6",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In single-source Bellman-Ford initialized with `dist[s] = 0` and all other `dist[v] = +∞`, why do we execute **`V - 1`** relaxation rounds followed by one extra **`V`-th** check?",
        options: [
          "Any simple path has at most `V - 1` edges, so relaxing on the `V`-th pass proves a negative-weight cycle is reachable from `s`",
          "Because `V - 1` passes guarantee shortest paths even inside negative cycles",
          "Because zero-weight cycles trigger relaxation on the `V`-th pass",
          "To detect disconnected negative cycles that are unreachable from `s`",
        ],
        correctOptionIndex: 0,
        answer: "Any simple path has at most `V - 1` edges, so relaxing on the `V`-th pass proves a negative-weight cycle is reachable from `s`",
        explanation:
          "In a graph with `V` vertices, a shortest path without cycles traverses at most `V - 1` edges; pass `i` guarantees correctness for paths of `≤ i` edges. Any improvement on pass `V` must traverse a cycle of strictly negative total weight reachable from `s`.",
        optionExplanations: [
          "Exact proof of both `V - 1` convergence and `V`-th pass negative-cycle detection.",
          "Shortest paths are undefined (`-∞`) along any reachable negative cycle.",
          "A zero-weight cycle leaves `dist[u] + w == dist[v]`, failing the strict `<` condition.",
          "With `dist[other] = +∞`, unreachable components never relax; Floyd-Warshall catches disconnected cycles automatically.",
        ],
      },
    },
    {
      id: "su-sp-7",
      title: "Floyd-Warshall All-Pairs DP (`O(V³)`)",
      summary:
        "- Relaxes via intermediate nodes `{1..k}`: **`dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`**.\n" +
        "- Time **`O(V³)`**, space **`O(V²)`**. Handles negative edges; detects **any** negative cycle (even disconnected!) by checking **`dist[i][i] < 0`**.\n" +
        "- **Trace**: `dist[0][2] = 10`, `dist[0][1] = 3`, `dist[1][2] = 4` → at `k = 1`, `dist[0][2] = min(10, 3 + 4) = 7`.",
      keyTrap:
        "The **intermediate vertex `k` MUST be the outermost loop** (`for k: for i: for j:`). Putting `i, j` outside `k` fails to propagate multi-hop improvements through earlier intermediates!",
      mcq: {
        id: "su-sp-q7",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which loop ordering and negative-cycle condition are mandatory for Floyd-Warshall's all-pairs shortest-path algorithm?",
        options: [
          "Outer loop `i`, inner loops `j, k`; check `dist[i][j] < 0`",
          "Outer loop `k` (intermediate vertex), then `i`, then `j`; check `dist[i][i] < 0` for any `i`",
          "Outer loop `i`, then `k`, then `j`; check `dist[i][i] == 0`",
          "Outer loop `k`, then `i`, then `j`; check `dist[i][j] == +∞`",
        ],
        correctOptionIndex: 1,
        answer: "Outer loop `k` (intermediate vertex), then `i`, then `j`; check `dist[i][i] < 0` for any `i`",
        explanation:
          "DP state `d_k[i][j]` builds shortest paths using intermediate vertices in `{1..k}` from `d_{k-1}`, requiring `k` as the outermost loop. A negative-weight cycle involving vertex `i` gives a negative self-distance `dist[i][i] < 0`.",
        optionExplanations: [
          "Wrong loop order breaks DP dependency, and `dist[i][j] < 0` merely indicates a negative path (allowed without cycles!).",
          "Exact outer-`k` DP order and exact negative-cycle diagonal check.",
          "`i` before `k` breaks DP order, and `dist[i][i] == 0` is the **normal** no-negative-cycle case.",
          "`+∞` denotes disconnected vertices, not negative cycles.",
        ],
      },
    },
    {
      id: "su-sp-8",
      title: "Johnson's Algorithm: Sparse APSP (`O(VE + V² log V)`)",
      summary:
        "- Add dummy node `q` with `0`-weight edges to all vertices; run **Bellman-Ford** (`O(VE)`) for potentials `h(v)` (abort on negative cycle).\n" +
        "- Reweight edges: **`w'(u, v) = w(u, v) + h(u) - h(v) ≥ 0`** (non-negative by triangle inequality!).\n" +
        "- Run **Dijkstra** from every vertex: `O(VE + V² log V)` with **Fibonacci heap** (`O(V(V + E) log V)` with binary heap); recover **`d(u, v) = d'(u, v) - h(u) + h(v)`**.\n" +
        "- **Trace**: `u -(-2)→ v`, `h(u) = 0, h(v) = -2` → `w'(u, v) = -2 + 0 - (-2) = 0 ≥ 0`; recover `d(u, v) = 0 - 0 + (-2) = -2`.",
      keyTrap:
        "You cannot simply add `+minWeight` to every edge to remove negatives — that penalizes paths with **more edges** differently! Only telescoping potentials `+ h(u) - h(v)` preserve relative path order.",
      mcq: {
        id: "su-sp-q8",
        type: "Technical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How does Johnson's algorithm eliminate negative edge weights without altering shortest paths between any pair `(u, v)`?",
        options: [
          "Adds the constant `|min_edge_weight|` to every edge in the graph",
          "Replaces every negative edge weight with `0` before running Dijkstra",
          "Runs Floyd-Warshall to eliminate negative edges first",
          "Computes potentials `h` via Bellman-Ford, reweights `w'(u, v) = w(u, v) + h(u) - h(v) ≥ 0`, then recovers `d(u, v) = d'(u, v) - h(u) + h(v)`",
        ],
        correctOptionIndex: 3,
        answer: "Computes potentials `h` via Bellman-Ford, reweights `w'(u, v) = w(u, v) + h(u) - h(v) ≥ 0`, then recovers `d(u, v) = d'(u, v) - h(u) + h(v)`",
        explanation:
          "Summing `w'(u, v)` along any path `u = v₀ → ... → v_k = v` telescopes all intermediate `h(v_i)` terms, leaving `w(path) + h(u) - h(v)`. Because `h(u) - h(v)` is fixed for `(u, v)`, the shortest path stays identical while every reweighted edge is `≥ 0` by triangle inequality.",
        optionExplanations: [
          "Adding a constant adds `k · C` to a `k`-edge path, changing which path is shortest.",
          "Clamping negative edges to `0` destroys true shortest-path distances.",
          "Running Floyd-Warshall (`O(V³)`) defeats the sparse speedup goal of Johnson's.",
          "Exact Johnson's telescoping reweighting and exact distance-recovery formula.",
        ],
      },
    },
    {
      id: "su-sp-9",
      title: "Edge Relaxation & Triangle Inequality",
      summary:
        "- **Relax `(u, v)`**: `if dist[u] < INF && dist[u] + w(u, v) < dist[v]: dist[v] = dist[u] + w(u, v)`.\n" +
        "- **Triangle inequality**: exact shortest-path distances `δ` satisfy **`δ(s, v) ≤ δ(s, u) + w(u, v)`** for every edge `(u, v)`.\n" +
        "- **Upper-bound property**: `dist[v] ≥ δ(s, v)` always holds; once `dist[v] = δ(s, v)`, it never changes.\n" +
        "- **Trace**: `dist[u] = 5, dist[v] = 12, w(u, v) = 4` → `5 + 4 = 9 < 12` → update `dist[v] = 9`. If `w = 8`, `13 ≥ 12` (no change).",
      keyTrap:
        "Evaluating `dist[u] + w < dist[v]` without checking `dist[u] < INF` causes **signed integer overflow** when `dist[u] = INT_MAX` and `w > 0`, wrapping negative and corrupting `dist[v]`!",
      mcq: {
        id: "su-sp-q9",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which invariant holds for every edge `(u, v)` of weight `w(u, v)` once exact single-source shortest-path distances `δ` are computed (assuming no negative cycle)?",
        options: [
          "δ(s, v) ≤ δ(s, u) + w(u, v) (triangle inequality)",
          "δ(s, v) ≥ δ(s, u) + w(u, v)",
          "δ(s, v) = δ(s, u) + w(u, v)",
          "δ(s, v) < w(u, v)",
        ],
        correctOptionIndex: 0,
        answer: "δ(s, v) ≤ δ(s, u) + w(u, v) (triangle inequality)",
        explanation:
          "The shortest path from `s` to `v` can never be longer than taking the shortest path to `u` followed by the direct edge `(u, v)`. Equality holds only for edges lying on a shortest path tree.",
        optionExplanations: [
          "Exact triangle inequality satisfied by all optimal shortest-path distances.",
          "Reverses the inequality — a shorter direct/alternate path to `v` can easily exist.",
          "Equality holds only for tight edges on a shortest path, not arbitrary edges.",
          "Adding a long prefix to `u` makes `δ(s, v)` easily exceed a single edge's weight.",
        ],
      },
    },
    {
      id: "su-sp-10",
      title: "Shortest-Path Algorithm Selection Matrix",
      summary:
        "- **Unweighted**: BFS `O(V + E)` | **0-1 weights**: Deque BFS `O(V + E)` | **DAG (±)**: Topo Sort `O(V + E)`.\n" +
        "- **Non-negative (SSSP)**: Dijkstra `O((V + E) log V)` (binary heap) / `O(V²)` (dense array).\n" +
        "- **Negative edges (SSSP)**: Bellman-Ford `O(VE)` (also detects reachable negative cycles).\n" +
        "- **APSP**: Floyd-Warshall `O(V³)` (dense, ±) vs Johnson's `O(VE + V² log V)` (sparse, ±, Fib heap).\n" +
        "- **Trace**: `V = 10^4, E = 2×10^4`, weights in `{0, 1}` → **0-1 BFS** (~`3×10^4` ops) beats Dijkstra (~`4×10^5`) and Bellman-Ford (`2×10^8`).",
      keyTrap:
        "Match **every** constraint together — graph density (`V²` vs `E`), edge-weight sign (`0/1`, `≥ 0`, negative), acyclicity (DAG), and SSSP vs APSP — before quoting a complexity!",
      mcq: {
        id: "su-sp-q10",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You need **all-pairs** shortest paths on a sparse directed graph (`V = 2,000, E = 6,000`) that contains **negative edge weights** (no negative cycles). Which algorithm gives the best asymptotic runtime?",
        options: [
          "Floyd-Warshall — O(V³)",
          "Single-source Dijkstra from vertex 0 — O((V + E) log V)",
          "Johnson's algorithm — O(VE + V² log V) with Fibonacci heap",
          "Topological sort relaxation — O(V + E)",
        ],
        correctOptionIndex: 2,
        answer: "Johnson's algorithm — O(VE + V² log V) with Fibonacci heap",
        explanation:
          "Floyd-Warshall takes `V³ = 8 × 10^9` ops. Johnson's runs one Bellman-Ford (`VE = 1.2 × 10^7`) plus `V` Dijkstra runs on reweighted non-negative edges (`V(E + V log V) ≈ 5.6 × 10^7` with Fib heap), ~140× faster!",
        optionExplanations: [
          "`V³` performs billions of operations on sparse `E = 3V` graphs.",
          "Fails on negative edge weights and only computes single-source paths.",
          "Exact optimal choice for sparse APSP with negative edges and no negative cycles.",
          "Only valid if the graph is a DAG and only computes single-source paths.",
        ],
      },
    },
  ],

  "algo-euclidean-algorithm": [
    {
      id: "su-nt-1",
      title: "Euclidean Algorithm: `gcd(a, b) = gcd(b, a mod b)`",
      summary:
        "- Core theorem: any common divisor of `(a, b)` also divides `a - q·b = a mod b`, so **`gcd(a, b) = gcd(b, a mod b)`** with base case **`gcd(a, 0) = a`**.\n" +
        "- **Dry run `gcd(252, 105)`**: `252 = 2(105) + 42` → `gcd(105, 42)`; `105 = 2(42) + 21` → `gcd(42, 21)`; `42 = 2(21) + 0` → `gcd(21, 0) =` **`21`**.\n" +
        "- Check: `252 = 12 × 21`, `105 = 5 × 21`, `gcd(12, 5) = 1`.",
      codeSnippet: {
        language: "c",
        code: `long long gcd(long long a, long long b) {
  while (b != 0) {
    long long r = a % b;
    a = b;
    b = r;
  }
  return a;
}
// gcd(252, 105) -> 21`,
        output: "21",
      },
      keyTrap:
        "Swapping `a` and `b` manually when `a < b` is unnecessary: the very first step computes `a % b = a`, automatically turning `gcd(105, 252)` into `gcd(252, 105)`!",
      mcq: {
        id: "su-nt-q1",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Tracing `gcd(252, 105)` using `gcd(a, b) = gcd(b, a mod b)`, what is the exact sequence of intermediate `(a, b)` pairs before returning the answer?",
        options: [
          "(252, 105) → (105, 52) → (52, 1) → (1, 0)",
          "(252, 105) → (147, 105) → (42, 21) → (21, 0)",
          "(252, 105) → (105, 42) → (42, 21) → (21, 0)",
          "(252, 105) → (105, 42) → (42, 0)",
        ],
        correctOptionIndex: 2,
        answer: "(252, 105) → (105, 42) → (42, 21) → (21, 0)",
        explanation:
          "`252 mod 105 = 42`, `105 mod 42 = 21`, `42 mod 21 = 0`. When `b = 0`, the algorithm returns `a = 21`.",
        optionExplanations: [
          "`252 mod 105` is `42`, not `52` (`2 × 105 = 210`).",
          "Traces subtraction-based GCD (skipping `(105, 42)`), not modulo-based Euclidean GCD.",
          "Exact sequence of remainders returning `21`.",
          "`105 mod 42 = 21`, not `0` (`42 × 2 = 84`, `105 - 84 = 21`).",
        ],
      },
    },
    {
      id: "su-nt-2",
      title: "LCM Formula & Overflow-Safe Division Order",
      summary:
        "- Fundamental identity for positive integers: **`gcd(a, b) × lcm(a, b) = a × b`** (if `a = 0` or `b = 0`, `lcm = 0`).\n" +
        "- Always **divide before multiplying**: **`lcm(a, b) = (a / gcd(a, b)) * b`**. Because `gcd(a, b)` divides `a` exactly, zero precision is lost.\n" +
        "- **Trace (32-bit signed `int`, max `2.14 × 10^9`)**: `a = 60000, b = 50000, gcd = 10000`. `(60000 * 50000) = 3 × 10^9` **overflows!** `(60000 / 10000) * 50000 = 6 * 50000 =` **`300000`**.",
      keyTrap:
        "Writing `(a * b) / gcd(a, b)` overflows silently even when the true LCM easily fits inside the integer type — always compute `(a / gcd(a, b)) * b`!",
      mcq: {
        id: "su-nt-q2",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using signed 32-bit `int` (max `2,147,483,647`), why is `(a / gcd(a, b)) * b` strictly safer than `(a * b) / gcd(a, b)` for `a = 60000, b = 50000`?",
        options: [
          "Division before multiplication avoids intermediate overflow (`60000 * 50000 = 3×10^9` overflows, while `6 * 50000 = 300000` fits)",
          "`a * b` loses fractional precision before dividing by `gcd(a, b)`",
          "`gcd(a, b)` divides `a * b` but might not divide `a` evenly",
          "It reduces the runtime complexity from `O(log n)` to `O(1)`",
        ],
        correctOptionIndex: 0,
        answer: "Division before multiplication avoids intermediate overflow (`60000 * 50000 = 3×10^9` overflows, while `6 * 50000 = 300000` fits)",
        explanation:
          "Because `gcd(a, b)` is a divisor of `a`, `a / gcd(a, b)` is always an exact integer. Dividing first shrinks the left operand before multiplying by `b`, preventing intermediate 32-bit/64-bit overflow.",
        optionExplanations: [
          "Exact arithmetic reason: `3×10^9 > 2,147,483,647` overflows, whereas `300,000` easily fits.",
          "Integer multiplication is exact unless it overflows.",
          "By definition of greatest common divisor, `gcd(a, b)` always divides `a` (and `b`) evenly.",
          "GCD runtime dominates in both expressions (`O(log min(a, b))`).",
        ],
      },
    },
    {
      id: "su-nt-3",
      title: "Time `O(log min(a, b))` & Fibonacci Worst Case",
      summary:
        "- Every **2** Euclidean modulo steps shrink the larger operand by more than **half** (`a mod b < a / 2` whenever `b ≤ a/2`, or next step reduces `b - (a - b) < a/2`) → **`O(log min(a, b))`**.\n" +
        "- **Lamé's Theorem**: worst-case inputs requiring the maximum steps are **consecutive Fibonacci numbers `(F_{k+1}, F_k)`**, where every quotient is `1`.\n" +
        "- **Trace `gcd(21, 13)`**: `(21,13) → (13,8) → (8,5) → (5,3) → (3,2) → (2,1) → (1,0)` = **6** modulo steps.",
      keyTrap:
        "Don't guess `O(√min(a, b))` or say \"primes are worst case\" — two huge primes like `(1000003, 999983)` finish in just 3 steps (`r = 20, 3, 2, 0`), whereas consecutive Fibonacci numbers maximize step count!",
      mcq: {
        id: "su-nt-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which input pair type triggers the **worst-case** number of modulo steps in the Euclidean GCD algorithm (Lamé's Theorem), and what is its time complexity?",
        options: [
          "Two consecutive Fibonacci numbers `(F_{k+1}, F_k)`; time `O(log min(a, b))`",
          "Two large twin primes `(p, p + 2)`; time `O(√min(a, b))`",
          "Powers of 2 `(2^k, 2^(k-1))`; time `O(log² min(a, b))`",
          "A prime and a multiple of that prime `(p, k·p)`; time `O(min(a, b))`",
        ],
        correctOptionIndex: 0,
        answer: "Two consecutive Fibonacci numbers `(F_{k+1}, F_k)`; time `O(log min(a, b))`",
        explanation:
          "Consecutive Fibonacci numbers make every division quotient equal to `1`, producing the slowest possible remainder drop (`F_{k+1} mod F_k = F_{k-1}`). Total steps never exceed `≈ 5 ×` the decimal digits of `min(a, b)`, i.e., `O(log min(a, b))`.",
        optionExplanations: [
          "Exact Lamé's Theorem worst-case family and exact logarithmic bound.",
          "`(p, p + 2)` yields remainder `2` on step 1 and terminates in just 2–3 steps.",
          "`2^k mod 2^(k-1) = 0` — terminates in **1** single step (best case!).",
          "Remainder is `0` on the very first step (`O(1)`).",
        ],
      },
    },
    {
      id: "su-nt-4",
      title: "Extended Euclidean Algorithm & Bézout's Identity",
      summary:
        "- **Bézout's identity**: there exist integers `x, y` with **`a·x + b·y = gcd(a, b)`** (and `a·x + b·y = c` has integer solutions **iff `gcd(a, b) | c`**).\n" +
        "- Unwind from `(b, a mod b)` solution `(x₁, y₁)`: **`x = y₁`**, **`y = x₁ - ⌊a / b⌋ · y₁`**.\n" +
        "- **Dry run `(30, 12)`**: base `(6, 0) → (1, 0)`; `(12, 6) → (0, 1 - 2·0) = (0, 1)`; `(30, 12) → (1, 0 - 2·1) = (1, -2)`. Check: `30(1) + 12(-2) = 6 = gcd(30, 12)`.",
      keyTrap:
        "Don't claim `ax + by = c` has integer solutions for every `c` — e.g., `6x + 10y = 5` has **no** integer solution because `gcd(6, 10) = 2` does not divide `5`.",
      mcq: {
        id: "su-nt-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Applying the Extended Euclidean Algorithm to `30x + 12y = gcd(30, 12)`, what is the value of `gcd(30, 12)` and a valid `(x, y)` pair?",
        options: [
          "gcd = 6, (x, y) = (2, -4)",
          "gcd = 6, (x, y) = (-1, 2)",
          "gcd = 3, (x, y) = (1, -2)",
          "gcd = 6, (x, y) = (1, -2)",
        ],
        correctOptionIndex: 3,
        answer: "gcd = 6, (x, y) = (1, -2)",
        explanation:
          "`30 = 2(12) + 6`, `12 = 2(6) + 0`, so `gcd(30, 12) = 6` and rearranging `6 = 30 - 2(12)` directly gives `x = 1, y = -2` (`30(1) + 12(-2) = 6`).",
        optionExplanations: [
          "`30(2) + 12(-4) = 60 - 48 = 12 ≠ 6`.",
          "`30(-1) + 12(2) = -30 + 24 = -6 ≠ 6` (sign flipped).",
          "`gcd(30, 12)` is `6`, not `3` (`30(1) + 12(-2) = 6`).",
          "Exact check: `30(1) + 12(-2) = 30 - 24 = 6 = gcd(30, 12)`.",
        ],
      },
    },
    {
      id: "su-nt-5",
      title: "Modular Multiplicative Inverse: `gcd(a, m) = 1`",
      summary:
        "- `a⁻¹ mod m` is `x ∈ [0, m - 1]` satisfying **`a·x ≡ 1 (mod m)`**.\n" +
        "- Exists **if and only if `a` and `m` are coprime (`gcd(a, m) = 1`)**.\n" +
        "- For general (even composite!) `m`, run Extended Euclidean on `a·x + m·y = 1` and normalize **`((x % m) + m) % m`**.\n" +
        "- **Trace (`m = 10`)**: `3⁻¹ mod 10 = 7` (`3 × 7 = 21 ≡ 1`). Meanwhile `4⁻¹ mod 10` **does not exist** (`gcd(4, 10) = 2 ≠ 1`).",
      keyTrap:
        "Don't assume `m` must be prime for a modular inverse to exist! `3⁻¹ mod 10 = 7` exists because `gcd(3, 10) = 1` — primality is only required for Fermat's `a^(m-2) mod m` shortcut.",
      mcq: {
        id: "su-nt-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement about modular multiplicative inverses modulo `10` is TRUE?",
        options: [
          "No inverse exists modulo `10` because `10` is composite",
          "`3⁻¹ mod 10 = 7`, while `4⁻¹ mod 10` does not exist because `gcd(4, 10) = 2 ≠ 1`",
          "`4⁻¹ mod 10 = 3` because `4 × 3 ≡ 2 (mod 10)`",
          "`3⁻¹ mod 10` is computed by Fermat's shortcut `3^8 mod 10 = 1`",
        ],
        correctOptionIndex: 1,
        answer: "`3⁻¹ mod 10 = 7`, while `4⁻¹ mod 10` does not exist because `gcd(4, 10) = 2 ≠ 1`",
        explanation:
          "An inverse mod `m` exists iff `gcd(a, m) = 1`. Since `gcd(3, 10) = 1` and `3 × 7 = 21 ≡ 1 (mod 10)`, `3⁻¹ = 7`. Every multiple of `4` mod `10` is even (`0, 2, 4, 6, 8`), so `4x ≡ 1 (mod 10)` has no solution.",
        optionExplanations: [
          "Composites still have inverses for every `a` coprime to `m` (here `{1, 3, 7, 9}`).",
          "Exact existence condition (`gcd(a, m) = 1`) and exact values mod `10`.",
          "An inverse must yield residue `1`, never `2`.",
          "`3^8 mod 10 = 1`, which is NOT `3⁻¹ mod 10` (Fermat only holds for prime moduli).",
        ],
      },
    },
    {
      id: "su-nt-6",
      title: "Binary Modular Exponentiation `a^b mod m`",
      summary:
        "- Compute `a^b mod m` in **`O(log b)`** by applying `% m` after **every** multiplication so intermediate values stay `< m²` (e.g. safe in 64-bit for `m = 10^9 + 7`).\n" +
        "- **Trace (`3^5 mod 7`, `5 = 101₂`)**:\n" +
        "  - bit 0 = `1`: `res = 1×3 % 7 = 3`, `base = 9 % 7 = 2`\n" +
        "  - bit 1 = `0`: `res = 3`, `base = 4 % 7 = 4`\n" +
        "  - bit 2 = `1`: `res = 3×4 % 7 =` **`5`** (check: `3^5 = 243 = 34×7 + 5`).",
      codeSnippet: {
        language: "c",
        code: `long long modPow(long long a, long long b, long long m) {
  long long res = 1;
  a %= m;
  while (b > 0) {
    if (b & 1) res = (res * a) % m;
    a = (a * a) % m;
    b >>= 1;
  }
  return res;
}
// modPow(3, 5, 7) -> 5`,
        output: "5",
      },
      keyTrap:
        "Computing `a^b` first and applying `% m` only at the end overflows immediately even for tiny inputs like `3^100 mod 7`!",
      mcq: {
        id: "su-nt-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Evaluating `3^5 mod 7` using binary modular exponentiation (`5 = 101₂`), what final residue is returned?",
        options: [
          "1",
          "3",
          "5",
          "6",
        ],
        correctOptionIndex: 2,
        answer: "5",
        explanation:
          "Decomposing `5 = 4 + 1`: `3^1 ≡ 3`, `3^2 = 9 ≡ 2`, `3^4 = 2^2 ≡ 4 (mod 7)`. Multiplying the set-bit terms gives `3^4 · 3^1 ≡ 4 × 3 = 12 ≡ 5 (mod 7)` (direct check: `243 = 34 × 7 + 5`).",
        optionExplanations: [
          "`3^6 ≡ 1 (mod 7)` by Fermat, not `3^5`.",
          "`3` is `3^1 mod 7` (missing the `3^4 ≡ 4` factor).",
          "Exact residue (`243 mod 7 = 5`).",
          "`3^3 = 27 ≡ 6 (mod 7)`, not `3^5`.",
        ],
      },
    },
    {
      id: "su-nt-7",
      title: "Fermat's Little Theorem & Prime Modular Inverse",
      summary:
        "- If **`p` is prime** and **`p ∤ a`**, then **`a^(p - 1) ≡ 1 (mod p)`** (and `a^p ≡ a (mod p)` for every integer `a`).\n" +
        "- Multiply both sides by `a⁻¹`: **`a⁻¹ ≡ a^(p - 2) (mod p)`** — computable in **`O(log p)`** via binary modular exponentiation.\n" +
        "- **Trace (`p = 7, a = 3`)**: `3⁻¹ ≡ 3^(7-2) = 3^5 = 243 ≡ 5 (mod 7)` (check: `3 × 5 = 15 ≡ 1 mod 7`).",
      keyTrap:
        "Applying Fermat to a **composite** modulus fails even when `gcd(a, m) = 1` — e.g., `3^9 mod 10 = 3 ≠ 1`! For general composite `m`, use **Euler's Theorem**: `a^φ(m) ≡ 1 (mod m)` (here `φ(10) = 4`, `3^4 = 81 ≡ 1`).",
      mcq: {
        id: "su-nt-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using Fermat's Little Theorem, what is `a⁻¹ mod p` expressed as a power, and why does `3^9 mod 10` fail to equal `1`?",
        options: [
          "`a^(p-1) mod p`; fails because `3` is prime",
          "`a^(p-2) mod p`; fails because `m = 10` is composite (Euler's `φ(10) = 4`, not `9`, applies)",
          "`a^(p-2) mod p`; fails because `gcd(3, 10) ≠ 1`",
          "`a^(p+1) mod p`; fails because `3^9` overflows",
        ],
        correctOptionIndex: 1,
        answer: "`a^(p-2) mod p`; fails because `m = 10` is composite (Euler's `φ(10) = 4`, not `9`, applies)",
        explanation:
          "For prime `p` and `p ∤ a`, `a · a^(p-2) = a^(p-1) ≡ 1 (mod p)`. Modulus `10` is composite (`2 × 5`), so Fermat's theorem does not apply; Euler's theorem gives `3^φ(10) = 3^4 = 81 ≡ 1 (mod 10)`.",
        optionExplanations: [
          "`a^(p-1) ≡ 1 (mod p)`, which is the identity itself, not `a⁻¹`.",
          "Exact inverse formula and exact reason Fermat fails for `m = 10`.",
          "`gcd(3, 10) = 1` actually holds (`3` and `10` are coprime!).",
          "`a^(p+1) ≡ a² (mod p)`, not `a⁻¹`.",
        ],
      },
    },
    {
      id: "su-nt-8",
      title: "Modular Arithmetic Pitfalls: Negative Sub & Division",
      summary:
        "- Safe identities: `(a + b) % m`, `((a % m) * (b % m)) % m`, **`((a - b) % m + m) % m`**.\n" +
        "- **Pitfall 1 (Subtraction)**: in C/C++/Java, `%` preserves negative signs: `(3 - 5) % 7 = -2`! Add `m`: **`(3 - 5 + 7) % 7 = 5`**.\n" +
        "- **Pitfall 2 (Division)**: `(a / b) % m ≠ ((a % m) / (b % m)) % m`! Trace `(10 / 2) % 7 = 5`, yet `(10 % 7) / (2 % 7) = 3 / 2 = 1` (wrong!). Correct: **`(10 % 7) * 2⁻¹ mod 7 = 3 × 4 % 7 = 5`**.",
      keyTrap:
        "Never apply `%` directly inside integer division `(a / b) % m` when `a` and `b` are already reduced mod `m` — always replace division by `b` with multiplication by `b⁻¹ mod m`!",
      mcq: {
        id: "su-nt-q8",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given `a = 10, b = 2, m = 7` (where `2⁻¹ mod 7 = 4`), which expression correctly computes `(a / b) mod 7` from reduced operands `a % m` and `b % m`?",
        options: [
          "((a % m) / (b % m)) % m → 1",
          "(a % m) - (b % m) → 1",
          "((a % m) * (b % m)) % m → 6",
          "((a % m) * inv(b, m)) % m → (3 × 4) % 7 = 5",
        ],
        correctOptionIndex: 3,
        answer: "((a % m) * inv(b, m)) % m → (3 × 4) % 7 = 5",
        explanation:
          "Modular division is not distributive over `%`: `10/2 = 5`, whereas `(10 % 7) / (2 % 7) = 3 / 2 = 1`. Multiplying by `inv(2, 7) = 4` yields `(3 × 4) % 7 = 12 % 7 = 5`.",
        optionExplanations: [
          "Classic bug: integer division after `%` gives `3 / 2 = 1 ≠ 5`.",
          "Subtraction is unrelated to division (`3 - 2 = 1`).",
          "Multiplies by `b` instead of `b⁻¹` (`3 × 2 = 6 ≠ 5`).",
          "Exact modular division formula matching `(10 / 2) % 7 = 5`.",
        ],
      },
    },
    {
      id: "su-nt-9",
      title: "Sieve of Eratosthenes: `O(n log log n)` & Start at `p²`",
      summary:
        "- Outer loop runs while **`p · p ≤ n`**; inner loop crosses off multiples starting at **`p · p`** (step `p`).\n" +
        "- Why `p²`? Any smaller multiple `k · p` (`2 ≤ k < p`) already has a prime factor `≤ k < p` and was crossed off in an earlier pass.\n" +
        "- Time: `n (1/2 + 1/3 + 1/5 + ...)` = **`O(n log log n)`**; space: **`O(n)`**.\n" +
        "- **Trace (`n = 25`)**: `p = 2` marks `4,6,...,24`; `p = 3` starts at `9` (6 already gone!); `p = 5` starts at `25`. Stop (`7² = 49 > 25`) → 9 primes (`2,3,5,7,11,13,17,19,23`).",
      keyTrap:
        "Don't guess `O(n log n)` — summing the harmonic series over **all** integers gives `O(n log n)`, whereas summing reciprocals over **primes only** drops the sieve to **`O(n log log n)`**!",
      mcq: {
        id: "su-nt-q9",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the Sieve of Eratosthenes up to `n`, why can the inner loop start crossing out multiples of prime `p` at `p²`, and what is the sieve's time complexity?",
        options: [
          "Multiples `k·p` with `k < p` were already crossed off by smaller prime factors; time `O(n log n)`",
          "Only `p²` itself can be composite; time `O(n)`",
          "Multiples `k·p` with `k < p` were already crossed off by smaller prime factors; time `O(n log log n)`",
          "Starting at `p²` skips even numbers only; time `O(n √n)`",
        ],
        correctOptionIndex: 2,
        answer: "Multiples `k·p` with `k < p` were already crossed off by smaller prime factors; time `O(n log log n)`",
        explanation:
          "Every composite `k·p` with `2 ≤ k < p` contains a prime divisor `q ≤ k < p`, so it was already marked composite during pass `q`. Summing `n / p` across primes `p ≤ √n` yields `O(n log log n)` by Mertens' theorem.",
        optionExplanations: [
          "Correct `p²` justification, but `O(n log n)` overstates the sum over primes only.",
          "`p² + p`, `p² + 2p`, ... are also composite and must be crossed off.",
          "Exact proof for starting at `p²` and exact `O(n log log n)` complexity.",
          "Starting at `p²` skips ALL smaller prime multiples (3·p, 5·p, ...), not just evens.",
        ],
      },
    },
    {
      id: "su-nt-10",
      title: "Trial Division `O(√n)` vs Miller-Rabin Primality Test",
      summary:
        "- **Trial division** tests divisors `d ≤ √n` (if `n = a·b` with `a ≤ b`, then `a ≤ √n`; optimize with `6k ± 1`) → **`O(√n)`**. Trace `n = 29`: check `2, 3, 5` (`5² ≤ 29 < 6²`) → prime!\n" +
        "- Too slow for 64-bit (`n ≈ 10^18` → `10^9` steps) or cryptographic 2048-bit primes.\n" +
        "- **Miller-Rabin** writes `n - 1 = 2^s · d` (`d` odd) and tests `k` bases using modular exponentiation → **`O(k log³ n)`**; **one-sided error**: \"composite\" is **100% certain**, \"probable prime\" has false-positive rate **`≤ 4^(-k)`**.",
      keyTrap:
        "Trial division `O(√n)` looks \"sub-linear\", yet in bit-length `b = log₂ n` it equals **`O(2^(b/2))`** (exponential!). Miller-Rabin is polynomial in `b` (`O(k · b³)`).",
      mcq: {
        id: "su-nt-q10",
        type: "Comparison",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How does `k`-round Miller-Rabin compare to `O(√n)` trial division for testing a huge integer `n` of bit-length `b = log₂ n`?",
        options: [
          "Miller-Rabin runs in `O(k log³ n)` (poly in bit-length) with false-positive probability `≤ 4^(-k)` for composites; \"composite\" is guaranteed exact",
          "Trial division runs in polynomial time in the number of bits `b`, whereas Miller-Rabin is exponential",
          "Miller-Rabin can mistakenly declare a true prime to be composite",
          "Trial division fails on composite numbers whose prime factors are both larger than `√n`",
        ],
        correctOptionIndex: 0,
        answer: "Miller-Rabin runs in `O(k log³ n)` (poly in bit-length) with false-positive probability `≤ 4^(-k)` for composites; \"composite\" is guaranteed exact",
        explanation:
          "Miller-Rabin relies on strong Fermat/square-root-of-1 witnesses: a prime never triggers a witness, so \"composite\" is 100% exact. A composite fails at least `3/4` of bases in `ℤ*_n`, bounding error after `k` independent random bases to `≤ (1/4)^k`.",
        optionExplanations: [
          "Exact runtime, one-sided certainty, and `4^(-k)` error bound.",
          "Inverted: `√n = 2^(b/2)` is exponential in `b`, while `log³ n = b³` is polynomial.",
          "Every true prime passes every round; error is strictly one-sided (composite disguised as prime).",
          "Impossible by multiplication: if both `a > √n` and `b > √n`, then `a·b > n`.",
        ],
      },
    },
  ],

  "algo-p-vs-np": [
    {
      id: "su-np-1",
      title: "Decision Problems vs Optimization Problems",
      summary:
        "- **Optimization**: find the *best* value/object (*\"Find the shortest TSP tour\"*).\n" +
        "- **Decision**: **YES/NO** question with bound `k` (*\"Does there exist a TSP tour of length `≤ k`?\"*).\n" +
        "- Complexity classes **`P`, `NP`, `co-NP`, `NPC`** are formally defined on **decision problems**.\n" +
        "- **Trace**: if decision TSP (`≤ k`) runs in poly time and optimum lies in `[1, M]`, **binary search** finds the exact optimal length in **`O(log M)`** decision calls.",
      keyTrap:
        "Don't call \"Find the minimum TSP tour\" NP-Complete — because it's an optimization (not YES/NO decision) problem, it is strictly **NP-Hard** (while \"Is there a tour `≤ k`?\" is NP-Complete).",
      mcq: {
        id: "su-np-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why is \"Find the shortest TSP tour\" strictly classified as **NP-Hard** rather than **NP-Complete**?",
        options: [
          "Because TSP has no known exponential-time algorithm",
          "Because classes `NP` and `NP-Complete` are defined only for YES/NO decision problems, whereas finding the shortest tour is an optimization problem",
          "Because TSP optimization can be solved greedily in polynomial time",
          "Because binary search cannot convert optimization bounds into decision queries",
        ],
        correctOptionIndex: 1,
        answer: "Because classes `NP` and `NP-Complete` are defined only for YES/NO decision problems, whereas finding the shortest tour is an optimization problem",
        explanation:
          "A decision problem returns YES/NO so a proposed certificate can be verified in poly time. The decision version (\"Is there a tour of length `≤ k`?\") is NP-Complete; the optimization version cannot be verified as globally minimal in poly time and is therefore NP-Hard (not in NP).",
        optionExplanations: [
          "Exact brute force is `O(n!)` and Held-Karp DP is `O(n² 2^n)`.",
          "Exact formal distinction between NP-Complete (decision) and NP-Hard (optimization/general).",
          "TSP is NP-Hard; greedy nearest-neighbor is NOT optimal.",
          "Binary search over `k` directly solves the optimal value using `O(log OPT)` decision calls.",
        ],
      },
    },
    {
      id: "su-np-2",
      title: "Class `P`: Deterministic Polynomial-Time Solvable",
      summary:
        "- **`P`**: decision problems solvable by a **deterministic** algorithm in **`O(n^k)`** time for some fixed constant `k` (`n` = input bit-length).\n" +
        "- Classic members: shortest path (non-neg), MST, 2-SAT, bipartite matching, 2-coloring, Eulerian cycle, **primality testing (AKS, 2002)**.\n" +
        "- **Trace**: `O(n^100)` **is** in `P` (fixed degree `100`); `O(1.01^n)` is **not** (exponential growth overtakes every polynomial!).",
      keyTrap:
        "`P` means \"polynomial worst-case time in input bit-length\" — NOT \"fast in practice\"! Also, primality testing (`IS-PRIME`) IS in `P` (AKS), unlike integer factorization.",
      mcq: {
        id: "su-np-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which runtime / problem belongs to complexity class **`P`** (polynomial time in input bit-length `n`)?",
        options: [
          "An algorithm running in `O(1.01^n)` time",
          "An algorithm running in `O(n^(log n))` time",
          "Deciding whether a graph has a 3-coloring in worst-case `O(3^V)`",
          "An algorithm running in `O(n^100)` time (and decision problems like 2-SAT, Eulerian Cycle, AKS Primality)",
        ],
        correctOptionIndex: 3,
        answer: "An algorithm running in `O(n^100)` time (and decision problems like 2-SAT, Eulerian Cycle, AKS Primality)",
        explanation:
          "Any fixed-exponent polynomial `O(n^k)` belongs to `P`, regardless of how huge `k` is. Both `1.01^n` (exponential) and `n^(log n)` (quasi-polynomial) grow asymptotically faster than every `n^k`.",
        optionExplanations: [
          "Base `> 1` with exponent `n` is exponential, not polynomial.",
          "Variable exponent `log n` grows faster than every constant `k`, so it is quasi-polynomial, not in `P`.",
          "3-Coloring is NP-Complete (`O(3^V)` is exponential).",
          "Exact definition of `P`: fixed polynomial exponent `k = 100`.",
        ],
      },
    },
    {
      id: "su-np-3",
      title: "Class `NP`: Polynomial-Time Verifiable Certificate",
      summary:
        "- **`NP`** (**Non-deterministic Polynomial** time, NOT \"Non-Polynomial\"!): decision problems whose **YES-instances** possess a polynomial-size **certificate (witness)** verifiable deterministically in polynomial time.\n" +
        "- Always **`P ⊆ NP`** (just ignore the certificate and solve it in poly time!).\n" +
        "- **Trace**: given Boolean formula `φ`, YES-certificate = assignment `{x₁=T, x₂=F, x₃=T}`; substitute and evaluate every clause in **`O(|φ|)`** time!",
      keyTrap:
        "NP does **NOT** mean \"non-polynomial\" or \"cannot be solved in poly time\" — every problem in `P` (like sorting check or shortest path) is also in `NP`!",
      mcq: {
        id: "su-np-q3",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What defines a decision problem `L` as belonging to complexity class **`NP`**?",
        options: [
          "It requires non-polynomial (exponential) time on every deterministic computer",
          "It has no polynomial-time algorithm even if `P = NP`",
          "Every NO-instance can be proved in constant `O(1)` time",
          "Every YES-instance has a polynomial-size certificate that a deterministic verifier can check in polynomial time",
        ],
        correctOptionIndex: 3,
        answer: "Every YES-instance has a polynomial-size certificate that a deterministic verifier can check in polynomial time",
        explanation:
          "Equivalently, `NP` is the set of decision problems solvable in polynomial time by a non-deterministic Turing machine (which \"guesses\" the certificate and deterministically verifies it in poly time).",
        optionExplanations: [
          "Common myth: NP stands for Nondeterministic Polynomial, and `P ⊆ NP`.",
          "If `P = NP`, every problem in `NP` gets a deterministic polynomial-time algorithm.",
          "Polynomially verifiable NO-instances define `co-NP` (and poly time, not `O(1)`).",
          "Exact verifier definition of class `NP`.",
        ],
      },
    },
    {
      id: "su-np-4",
      title: "Class `co-NP` & `P ⊆ NP ∩ co-NP`",
      summary:
        "- **`co-NP`**: complements of `NP` problems — decision problems whose **NO-instances** have a poly-time verifiable certificate.\n" +
        "- **Trace**: `TAUTOLOGY` (*\"is `φ` true for ALL assignments?\"*) is in **`co-NP`** — NO-certificate is a single falsifying assignment!\n" +
        "- Because `P` is closed under complement, **`P ⊆ NP ∩ co-NP`**. (Open conjecture: `NP ≠ co-NP`; note `P = NP ⇒ NP = co-NP`!)",
      keyTrap:
        "Don't think `co-NP` is the *set complement* of `NP` (`U \\ NP`)! It is the class of *complements of languages* in `NP` — so `P` sits inside **both** `NP` and `co-NP`.",
      mcq: {
        id: "su-np-q4",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement about `co-NP` and its relationship to `P` and `NP` is TRUE?",
        options: [
          "`P ⊆ NP ∩ co-NP`, and `TAUTOLOGY` belongs to `co-NP` because a single falsifying assignment verifies a NO-answer",
          "`co-NP` consists of all problems NOT in `NP`, so `NP ∩ co-NP = ∅`",
          "If `NP ≠ co-NP`, it would prove that `P = NP`",
          "`SAT` is known to be outside `NP` because its complement `UNSAT` is in `co-NP`",
        ],
        correctOptionIndex: 0,
        answer: "`P ⊆ NP ∩ co-NP`, and `TAUTOLOGY` belongs to `co-NP` because a single falsifying assignment verifies a NO-answer",
        explanation:
          "For any `L ∈ P`, inverting YES/NO decides `L̄` in poly time too, so `P ⊆ NP ∩ co-NP`. `TAUTOLOGY` asks whether all assignments satisfy `φ`; proving NO takes just one counterexample assignment checked in `O(|φ|)`.",
        optionExplanations: [
          "Exact inclusion and exact `co-NP` certificate example.",
          "Confuses complements of languages with set complement of the class; `P` lies in the intersection.",
          "Backwards: `P = NP` implies `NP = co-NP`, so `NP ≠ co-NP` would actually prove **`P ≠ NP`**!",
          "`SAT` is the canonical problem **inside** `NP` (and NP-Complete).",
        ],
      },
    },
    {
      id: "su-np-5",
      title: "Polynomial Reduction `A ≤_p B` (Direction Trap!)",
      summary:
        "- **`A ≤_p B`**: poly-time computable mapping `f` such that **`x ∈ A ↔ f(x) ∈ B`**.\n" +
        "- Intuition: **`A` is no harder than `B`** (a fast solver for `B` gives a fast solver for `A`).\n" +
        "- **Consequences**: (`A ≤_p B` and `B ∈ P`) ⇒ **`A ∈ P`**; (`A ≤_p B` and `A` NP-Hard) ⇒ **`B` NP-Hard**.\n" +
        "- **Direction trace**: to prove target `B` is NP-Hard, map known-hard **`3-SAT ≤_p B`**, NEVER `B ≤_p 3-SAT`!",
      keyTrap:
        "Reducing `B ≤_p SAT` only proves **`B ∈ NP`** (no harder than SAT — true even for `1 + 1 == 2`!). Always reduce **known-hard → target** (`A ≤_p B`) to prove hardness!",
      mcq: {
        id: "su-np-q5",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Suppose `A ≤_p B` is a valid polynomial-time many-one reduction. Which implication is **guaranteed** to be TRUE?",
        options: [
          "If `A` is in `P`, then `B` must also be in `P`",
          "If `B` is NP-Hard, then `A` must also be NP-Hard",
          "If `B` is solvable in polynomial time, then `A` is solvable in polynomial time (and if `A` is NP-Hard, `B` is NP-Hard)",
          "If `A` is solvable in polynomial time, then `B` is undecidable",
        ],
        correctOptionIndex: 2,
        answer: "If `B` is solvable in polynomial time, then `A` is solvable in polynomial time (and if `A` is NP-Hard, `B` is NP-Hard)",
        explanation:
          "Given input `x` for `A`, compute `f(x)` in poly time and feed `f(x)` to `B`'s poly-time solver. Thus `B ∈ P ⇒ A ∈ P`. By contrapositive, if `A` is NP-Hard, `B` must be at least as hard (NP-Hard).",
        optionExplanations: [
          "Every easy problem `A ∈ P` reduces to hard problems `B` (e.g., sorting `≤_p` SAT), which does NOT make SAT easy.",
          "Same direction error: `B` could be super hard while `A` is trivial.",
          "Exact forward (`B ∈ P ⇒ A ∈ P`) and hardness-transfer (`A` NP-Hard ⇒ `B` NP-Hard) laws.",
          "No reduction from an easy problem can force `B` to be undecidable.",
        ],
      },
    },
    {
      id: "su-np-6",
      title: "NP-Hard (May Be Outside NP — e.g., Halting Problem)",
      summary:
        "- **`H` is NP-Hard** iff **every** `L ∈ NP` reduces to `H` in polynomial time (`∀ L ∈ NP, L ≤_p H`).\n" +
        "- `H` does **not** need to belong to `NP` — it may be an optimization problem or even **undecidable**!\n" +
        "- **Trace**: reduce `SAT` to **Halting Problem**: construct Turing Machine `M_φ` that loops over all `2^n` truth assignments, **halts** iff one satisfies `φ`, else loops forever. Thus `SAT ≤_p HALT`, proving `HALT` is **NP-Hard**, yet **not NPC** (undecidable ⇒ `∉ NP`).",
      keyTrap:
        "Don't say \"NP-Hard implies decidable\" or \"every NP-Hard problem is NP-Complete\" — the **Halting Problem** is the textbook proof that `NP-Hard` strictly extends outside `NP`!",
      mcq: {
        id: "su-np-q6",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why is the **Halting Problem** classified as **NP-Hard** but **NOT NP-Complete**?",
        options: [
          "Because every problem in `P` reduces to it, not problems in `NP`",
          "Because every `L ∈ NP` reduces to it in poly time (NP-Hard), yet it is undecidable so it cannot belong to `NP`",
          "Because it runs in polynomial time on a non-deterministic machine",
          "Because it belongs to `co-NP` instead of `NP`",
        ],
        correctOptionIndex: 1,
        answer: "Because every `L ∈ NP` reduces to it in poly time (NP-Hard), yet it is undecidable so it cannot belong to `NP`",
        explanation:
          "NP-Complete requires **both** NP-Hard AND membership in `NP`. Because no verifier exists for an undecidable problem (`HALT ∉ NP`), the Halting Problem sits strictly in `NP-Hard \\ NP`.",
        optionExplanations: [
          "All of `NP` (e.g., `SAT`) reduces to Halting in polynomial time via a brute-force search TM wrapper.",
          "Exact reason Halting is NP-Hard yet strictly not NP-Complete.",
          "Non-deterministic polynomial-time problems are all decidable and belong to `NP`.",
          "All problems in `co-NP` are decidable (in fact in `EXPTIME`), unlike Halting.",
        ],
      },
    },
    {
      id: "su-np-7",
      title: "NP-Complete (`NP ∩ NP-Hard`) & Domino Collapse",
      summary:
        "- **`NPC = NP ∩ NP-Hard`**: the hardest decision problems inside `NP`.\n" +
        "- **Two-step proof** that `B` is NP-Complete: **(1)** prove `B ∈ NP` (poly-time verifier); **(2)** prove `A ≤_p B` for some **known NPC problem `A`**.\n" +
        "- **Domino effect**: if **even one** NPC problem gets a polynomial-time algorithm, then **`P = NP`** immediately (via `∀ L ∈ NP, L ≤_p B ∈ P`).",
      keyTrap:
        "Stopping after proving `A ≤_p B` proves only **`B` is NP-Hard** — omitting step (1) (`B ∈ NP`) fails to establish NP-Completeness!",
      mcq: {
        id: "su-np-q7",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "If a researcher discovers an `O(n^7)` deterministic algorithm for **3-SAT** (an NP-Complete problem), what follows immediately?",
        options: [
          "`P = NP`, because every problem in `NP` reduces to 3-SAT in polynomial time",
          "Only 3-SAT moves to `P`; Clique and Vertex Cover remain exponential",
          "The Halting Problem becomes decidable in polynomial time",
          "Nothing changes for `P` vs `NP`, because `n^7` is too slow",
        ],
        correctOptionIndex: 0,
        answer: "`P = NP`, because every problem in `NP` reduces to 3-SAT in polynomial time",
        explanation:
          "Since 3-SAT is NP-Hard, every `L ∈ NP` maps via poly-time `f` to a 3-SAT instance, which can then be solved in `O(|f(x)|^7)` — a composition of polynomials, hence polynomial! Thus `NP ⊆ P` ⇒ `P = NP`.",
        optionExplanations: [
          "Exact domino-collapse theorem of NP-Completeness.",
          "Clique and Vertex Cover are in `NP`, so both collapse into `P` immediately.",
          "Undecidable problems like Halting are NOT in `NP`, so `P = NP` does not make them decidable.",
          "`O(n^7)` is strictly polynomial (fixed degree `7`), so it fully belongs to `P`.",
        ],
      },
    },
    {
      id: "su-np-8",
      title: "Cook-Levin Theorem (SAT / 3-SAT) & Karp's 21 Reductions",
      summary:
        "- **Cook-Levin Theorem (1971)**: proved **SAT** is NP-Complete **from scratch** (encoding any non-deterministic TM's polynomial-time computation tableau as a CNF formula).\n" +
        "- **3-SAT** (3 literals per clause) stays NPC by splitting long clauses with helper variables: e.g., `(a ∨ b ∨ c ∨ d) ↔ (a ∨ b ∨ z) ∧ (¬z ∨ c ∨ d)`. (**Sharp boundary**: `2-SAT ∈ P`!)\n" +
        "- **Karp (1972)** established 21 classic NPC problems via chained reductions from SAT (e.g., `SAT ≤_p 3-SAT ≤_p Clique ≤_p Vertex Cover`).",
      keyTrap:
        "Don't assume `k`-SAT is NPC for all `k` — **`2-SAT` is solvable in linear `O(V + E)` time** (via implication-graph SCCs); NP-Completeness starts strictly at **`k = 3`**!",
      mcq: {
        id: "su-np-q8",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What did the **Cook-Levin Theorem** prove, and how does the complexity of `2-SAT` compare to `3-SAT`?",
        options: [
          "Proved the Halting Problem is NP-Complete; both `2-SAT` and `3-SAT` are NP-Complete",
          "Proved **SAT** is the first NP-Complete problem directly from the definition of `NP`; `2-SAT ∈ P`, while `3-SAT` is NP-Complete",
          "Proved `P ≠ NP` unconditionally; `2-SAT` is in `co-NP`",
          "Proved TSP is solvable in `O(n² 2^n)`; `3-SAT` is in `P`",
        ],
        correctOptionIndex: 1,
        answer: "Proved **SAT** is the first NP-Complete problem directly from the definition of `NP`; `2-SAT ∈ P`, while `3-SAT` is NP-Complete",
        explanation:
          "Cook (1971) and Levin independently reduced every language in `NP` directly to SAT, creating the anchor for Karp's 21 reductions. Clause size 2 (`2-SAT`) yields an implication graph solved in `O(V + E)`, while clause size 3 (`3-SAT`) is NP-Complete.",
        optionExplanations: [
          "Halting is undecidable (not NPC), and `2-SAT` is in `P`.",
          "Exact historical significance of Cook-Levin and the `2-SAT` vs `3-SAT` boundary.",
          "`P` vs `NP` remains an unsolved Millennium Prize problem.",
          "Describes Held-Karp (1962), not Cook-Levin.",
        ],
      },
    },
    {
      id: "su-np-9",
      title: "Classic NPC Problems vs `P` Lookalikes",
      summary:
        "- **Classic NPC**: Clique, Independent Set, Vertex Cover, Hamiltonian Cycle, TSP (decision), Subset Sum, 0/1 Knapsack (decision), `k`-Coloring (`k ≥ 3`), 3-SAT, Set Cover.\n" +
        "- **`P` lookalikes**: **2-SAT**, **2-Coloring** (bipartite), **Eulerian Cycle**, **Shortest Simple Path** (non-neg), **Fractional Knapsack**, **MST**.\n" +
        "- **Exact link (`IS ↔ VC`)**: `S` is an **Independent Set of size `k`** iff `V \\ S` is a **Vertex Cover of size `V - k`**. Trace path `1—2—3`: IS `{1, 3}` (`k = 2`) ↔ VC `{2}` (`3 - 2 = 1`).",
      keyTrap:
        "Exams pair lookalikes side-by-side (`Eulerian` vs `Hamiltonian`, `Fractional` vs `0/1 Knapsack`, `2-Color` vs `3-Color`, `Shortest` vs `Longest Simple Path`) — verify the exact variant before answering!",
      mcq: {
        id: "su-np-q9",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which option contains **ONLY** problems that are solvable in polynomial time (**in `P`**)?",
        options: [
          "Eulerian Cycle, 3-Coloring, Fractional Knapsack",
          "2-SAT, Hamiltonian Cycle, Minimum Spanning Tree",
          "Eulerian Cycle, 2-Coloring (Bipartite), 2-SAT, Fractional Knapsack",
          "Vertex Cover, Clique, Subset Sum",
        ],
        correctOptionIndex: 2,
        answer: "Eulerian Cycle, 2-Coloring (Bipartite), 2-SAT, Fractional Knapsack",
        explanation:
          "Eulerian Cycle checks connectivity + even degrees (`O(V + E)`), 2-Coloring uses BFS (`O(V + E)`), 2-SAT uses Kosaraju/Tarjan SCCs (`O(V + E)`), and Fractional Knapsack uses greedy value/weight sorting (`O(n log n)`).",
        optionExplanations: [
          "3-Coloring is NP-Complete (only 2-Coloring is in `P`).",
          "Hamiltonian Cycle is NP-Complete (only Eulerian Cycle is in `P`).",
          "All four problems belong strictly to class `P`.",
          "All three listed problems are classic NP-Complete problems from Karp's list.",
        ],
      },
    },
    {
      id: "su-np-10",
      title: "Pseudo-Polynomial Time (`O(nW)`), Approximation & FPTAS",
      summary:
        "- Input bit-length of integer `W` is **`b = ⌈log₂(W + 1)⌉`**, so **`W = Θ(2^b)`**.\n" +
        "- Thus 0/1 Knapsack DP in **`O(nW)`** is **exponential in input bits `b`** — called **pseudo-polynomial** (weakly NPC; unlike strongly NPC TSP/Clique).\n" +
        "- Coping with NPC: **2-approximation** for Vertex Cover (take both endpoints of uncovered edges) & Metric TSP (double-MST walk; `1.5×` Christofides); **FPTAS** runs in **`poly(n, 1/ε)`** (exists for 0/1 Knapsack achieving `(1 - ε)·OPT`).",
      keyTrap:
        "Don't say \"0/1 Knapsack DP runs in `O(nW)`, so `P = NP`!\" Because `W` is encoded in `log₂ W` bits, `nW` is **`O(n · 2^b)`** — exponential in the true input size `b`!",
      mcq: {
        id: "su-np-q10",
        type: "Conceptual",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does the `O(nW)` dynamic programming algorithm for 0/1 Knapsack NOT prove that `P = NP`?",
        options: [
          "Because 0/1 Knapsack can only be solved approximately, never exactly",
          "Because the DP table gives a 2-approximation instead of an optimal profit",
          "Because `O(nW)` requires `W` to be a prime number",
          "Because capacity `W` takes `b = Θ(log W)` bits to encode, so `O(nW) = O(n · 2^b)` is **exponential** in input bit-length (pseudo-polynomial)",
        ],
        correctOptionIndex: 3,
        answer: "Because capacity `W` takes `b = Θ(log W)` bits to encode, so `O(nW) = O(n · 2^b)` is **exponential** in input bit-length (pseudo-polynomial)",
        explanation:
          "Complexity is measured against input length in bits. Doubling the bit-length `b` of `W` squares `W` (multiplying `O(nW)` runtime exponentially). Hence `O(nW)` is pseudo-polynomial — polynomial only in the numeric *magnitude* of `W`, not its binary length.",
        optionExplanations: [
          "The `O(nW)` DP algorithm returns the 100% exact optimal solution.",
          "It is exact; FPTAS is the separate `(1 - ε)`-approximation running in `poly(n, 1/ε)`.",
          "DP works for any non-negative integer capacity `W`.",
          "Exact complexity-theoretic reason `O(nW)` is pseudo-polynomial rather than polynomial.",
        ],
      },
    },
  ],
};
