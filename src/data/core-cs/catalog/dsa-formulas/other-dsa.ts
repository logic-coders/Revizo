import type { CoreCSFormulaItem } from "@/types/core-cs";

export const DSA_FORMULAS_OTHER: Record<string, CoreCSFormulaItem[]> = {
  "dsa-arr-memory-rep": [
    {
      id: "dsa-arr-1d-address",
      name: "1D Array Element Memory Address",
      formula: "\\text{Addr}(A[i]) = B + (i - L) \\times w",
      variables:
        "$B$: base address (`Addr(A[L])`), $i$: target index, $L$: lower-bound index (`0` in C/Java/Python, `1` or arbitrary $L$ in Pascal/exam problems), $w$: element size in bytes (`sizeof(type)`).",
      conditions:
        "Valid for contiguous, homogeneous 1D arrays where $L \\le i \\le U$. When 0-indexed ($L = 0$), simplifies to $B + i \\times w$.",
      derivation:
        "To reach index $i$ from the starting index $L$, the CPU skips exactly $(i - L)$ preceding elements. Multiplying by the byte width $w$ of each element gives the byte offset added to base address $B$.",
      example:
        "Given `int A[10]` with $B = 2000$, $L = 0$, $w = 4$ bytes: $\\text{Addr}(A[7]) = 2000 + (7 - 0) \\times 4 = 2028$. If $L = -3$ and $i = 2$, $\\text{Addr}(A[2]) = 2000 + (2 - (-3)) \\times 4 = 2020$.",
      examApplication:
        "Direct numerical questions in GATE, SEBI IT, and UGC-NET asking for byte addresses with non-zero lower bounds (e.g., `A[-5..10]`) or custom struct sizes.",
    },
  ],

  "dsa-arr-2d": [
    {
      id: "dsa-arr-2d-row-major",
      name: "2D Array Row-Major Address",
      formula: "\\text{Addr}(A[i][j]) = B + ((i - L_r) \\cdot C + (j - L_c)) \\times w",
      variables:
        "$B$: base address, $(i, j)$: target row and column indices, $L_r, L_c$: row and column lower bounds, $C = U_c - L_c + 1$: total number of columns, $w$: element size in bytes.",
      conditions:
        "Used by C, C++, Java, and Python NumPy default (`C-order`). Requires knowing total columns $C$, not total rows $R$.",
      derivation:
        "Each complete row contains $C$ elements. Reaching row $i$ skips $(i - L_r)$ full rows, i.e., $(i - L_r) \\cdot C$ elements, plus $(j - L_c)$ elements in row $i$.",
      example:
        "For `A[1..5][1..4]` ($C = 4$), $B = 1000$, $w = 2$ bytes: $\\text{Addr}(A[3][2]) = 1000 + ((3 - 1) \\cdot 4 + (2 - 1)) \\times 2 = 1000 + (8 + 1) \\times 2 = 1018$.",
      examApplication:
        "Classic GATE/SEBI calculation question; frequently tests whether you use $C$ (columns) vs $R$ (rows) and subtract lower bounds $L_r, L_c$ before multiplying.",
    },
    {
      id: "dsa-arr-2d-col-major",
      name: "2D Array Column-Major Address",
      formula: "\\text{Addr}(A[i][j]) = B + ((j - L_c) \\cdot R + (i - L_r)) \\times w",
      variables:
        "$B$: base address, $(i, j)$: target row and column indices, $L_r, L_c$: row and column lower bounds, $R = U_r - L_r + 1$: total number of rows, $w$: element size in bytes.",
      conditions:
        "Used by Fortran, MATLAB, R, and Julia. Requires knowing total rows $R$, not total columns $C$.",
      derivation:
        "Elements are stored column by column. Reaching column $j$ skips $(j - L_c)$ full columns of $R$ elements each, plus $(i - L_r)$ elements down column $j$.",
      example:
        "For `A[1..5][1..4]` ($R = 5$), $B = 1000$, $w = 2$ bytes: $\\text{Addr}(A[3][2]) = 1000 + ((2 - 1) \\cdot 5 + (3 - 1)) \\times 2 = 1000 + (5 + 2) \\times 2 = 1014$.",
      examApplication:
        "Exams often give the address of one element and ask you to deduce whether the compiler uses Row-Major or Column-Major layout, or compute another element's address.",
    },
  ],

  "dsa-arr-subarray-vs-subseq": [
    {
      id: "dsa-arr-total-subarrays",
      name: "Total Non-Empty Contiguous Subarrays",
      formula: "N_{\\text{subarray}} = \\frac{n(n + 1)}{2}",
      variables:
        "$n$: length of the array/string; $N_{\\text{subarray}}$: count of non-empty contiguous slices $A[l..r]$ with $0 \\le l \\le r < n$.",
      conditions:
        "Counts positional slices (even if elements repeat). Add $+1$ if the empty subarray is included.",
      derivation:
        "Choosing a subarray is choosing a start index $l$ and end index $r \\ge l$: either $l = r$ ($n$ choices) or $l < r$ ($\\binom{n}{2}$ choices), giving $n + \\frac{n(n-1)}{2} = \\frac{n(n+1)}{2} = \\binom{n+1}{2}$.",
      example:
        "For $n = 4$ (`[10, 20, 30, 40]`): $N_{\\text{subarray}} = \\frac{4 \\times 5}{2} = 10$ non-empty subarrays (4 of length 1, 3 of length 2, 2 of length 3, 1 of length 4).",
      examApplication:
        "Explains why brute-force subarray enumeration takes $\\Omega(n^2)$ time (and $\\Omega(n^3)$ if recomputing sums naively), motivating prefix sums and Kadane's $O(n)$ algorithm.",
    },
    {
      id: "dsa-arr-total-subseq",
      name: "Total Non-Empty Subsequences",
      formula: "N_{\\text{subseq}} = 2^n - 1",
      variables:
        "$n$: length of the array/string; $N_{\\text{subseq}}$: count of non-empty subsequences preserving relative order (not necessarily contiguous).",
      conditions:
        "Counts index-based selections (distinct if all elements are unique). Including the empty subsequence gives $2^n$.",
      derivation:
        "Each of the $n$ elements has 2 independent choices: include or exclude. Total subsets $= 2^n$; subtracting the single empty selection leaves $2^n - 1$.",
      example:
        "For $n = 4$ (`[a, b, c, d]`): $N_{\\text{subseq}} = 2^4 - 1 = 15$ non-empty subsequences, vs only $10$ subarrays.",
      examApplication:
        "Frequently tested in MCQs comparing subarray ($\\Theta(n^2)$) vs subsequence ($\\Theta(2^n)$) counts and explaining why brute-force LCS/subset-sum is exponential.",
    },
  ],

  "dsa-arr-resizing": [
    {
      id: "dsa-arr-amortized-doubling",
      name: "Dynamic Array Doubling Amortized Cost",
      formula: "\\text{Amortized Cost} = \\frac{n + 2n}{n} = \\frac{3n}{n} = 3 = O(1)",
      variables:
        "$n$: total number of `push_back` / `append` insertions starting from capacity $1$ (assuming $n = 2^k$); numerator $n$ is direct writes, $2n$ is total resize-copy work.",
      conditions:
        "Valid for geometric growth factor $r = 2$ (capacity doubles when full). Does NOT hold for arithmetic growth (e.g., $+c$ slots, which yields $\\Theta(n)$ amortized per append).",
      derivation:
        "By the aggregate method, $n$ appends take $n$ unit writes plus copies at powers of 2: $1 + 2 + 4 + \\dots + n/2 = n - 1 < n$ (or $< 2n$ if counting allocation/copy). Potential method $\\Phi = 2 \\cdot \\text{size} - \\text{cap}$ also bounds every append at $\\le 3$ units.",
      example:
        "Inserting $n = 16$ elements starting at capacity $1$: direct writes $= 16$, resize copies at sizes $1, 2, 4, 8$ equal $1 + 2 + 4 + 8 = 15$. Total work $= 16 + 15 = 31 < 3 \\times 16 = 48$, so average cost $= 31/16 \\approx 1.94 = O(1)$.",
      examApplication:
        "Core GATE/interview question: contrast doubling ($O(1)$ amortized) vs fixed-increment resizing ($O(n)$ amortized, $\\Theta(n^2)$ total for $n$ appends).",
    },
  ],

  "dsa-ll-floyd-cycle": [
    {
      id: "dsa-ll-floyd-entry",
      name: "Floyd Cycle Detection Entry Equation",
      formula: "d = k \\cdot C - m",
      variables:
        "$d$: distance (edges) from head to cycle entry node, $m$: distance from cycle entry node to first meeting point of slow & fast pointers, $C$: cycle length, $k \\ge 1$: integer number of laps fast pointer completed ahead of slow.",
      conditions:
        "Slow moves 1 step/tick, fast moves 2 steps/tick, both start at `head`. Valid when a cycle exists ($C \\ge 1$).",
      derivation:
        "When slow and fast meet, fast has traveled twice slow's distance: $2(d + m) = d + m + k \\cdot C \\implies d + m = k \\cdot C \\implies d = k \\cdot C - m = (k - 1)C + (C - m)$. Resetting one pointer to `head` and advancing both by 1 step makes them meet at the cycle entry after $d$ steps.",
      example:
        "Suppose head-to-entry $d = 3$, cycle length $C = 6$, and pointers meet at $m = 3$ steps past entry (slow walked $3 + 3 = 6$, fast walked $12 = 6 + 1 \\cdot 6$). Then $k \\cdot C - m = 1(6) - 3 = 3 = d$; walking 3 steps from `head` and 3 steps from meeting point both land at the entry node.",
      examApplication:
        "Frequently asked in coding interviews and GATE/SEBI conceptual MCQs: why resetting one pointer to `head` and stepping both by 1 finds the exact cycle start in $O(n)$ time and $O(1)$ space.",
    },
  ],

  "dsa-stack-intro": [
    {
      id: "dsa-stack-catalan",
      name: "Catalan Number (Stack Permutations & Valid Parentheses)",
      formula: "C_n = \\frac{1}{n + 1}\\binom{2n}{n} = \\frac{(2n)!}{(n + 1)!\\,n!}",
      variables:
        "$n$: number of elements pushed/popped (or pairs of parentheses `()`), $C_n$: number of distinct valid stack-sortable output permutations (or balanced parenthesis strings).",
      conditions:
        "Input sequence is fixed (e.g., $1, 2, \\dots, n$) and each element is pushed once and popped once; stack cannot be popped when empty.",
      derivation:
        "Every valid sequence of $n$ pushes (`+1`) and $n$ pops (`-1`) is a Dyck path of length $2n$ never dipping below $0$. Total paths $= \\binom{2n}{n}$; by the reflection principle, invalid paths dipping to $-1$ biject to $\\binom{2n}{n+1}$, yielding $\\binom{2n}{n} - \\binom{2n}{n+1} = \\frac{1}{n+1}\\binom{2n}{n}$.",
      example:
        "For $n = 3$ (`1, 2, 3`): $C_3 = \\frac{1}{4}\\binom{6}{3} = \\frac{20}{4} = 5$ valid permutations (`123, 132, 213, 231, 321`). Notice `312` is impossible (total $3! = 6$, so $6 - 5 = 1$ invalid).",
      examApplication:
        "High-frequency GATE/SEBI question: counts valid stack permutations, balanced parentheses of $n$ pairs, and structurally distinct unlabeled binary trees with $n$ nodes.",
    },
  ],

  "dsa-queue-circular": [
    {
      id: "dsa-queue-wrap",
      name: "Circular Queue Index Wrap-Around",
      formula: "\\text{next}(idx) = (idx + 1) \\bmod N",
      variables:
        "$idx$: current `front` or `rear` index ($0 \\le idx < N$), $N$: allocated array capacity.",
      conditions:
        "Zero-based array indexing of size $N \\ge 1$. Use `(idx - 1 + N) % N` when stepping backward (e.g., in a circular deque).",
      derivation:
        "Modulo arithmetic wraps $N - 1$ back to $0$ in $O(1)$ without branching, eliminating the false-full condition of linear array queues.",
      example:
        "With capacity $N = 5$ and `rear = 4`: $\\text{next}(4) = (4 + 1) \\bmod 5 = 0$. Enqueueing wraps `rear` cleanly to index `0`.",
      examApplication:
        "Standard MCQ on circular buffer implementation; also used to distinguish full vs empty states (`(rear + 1) % N == front` in the $(N-1)$-usable-slot convention).",
    },
    {
      id: "dsa-queue-live-count",
      name: "Circular Queue Live Element Count",
      formula: "\\text{count} = (rear - front + N) \\bmod N",
      variables:
        "$front$: index of oldest element, $rear$: index of next free slot (exclusive sentinel convention), $N$: array capacity.",
      conditions:
        "Assumes `rear` points one past the last element and queue holds at most $N - 1$ items (empty iff `front == rear`). If `rear` is inclusive of the last element (with separate empty flag), non-empty count is `((rear - front + N) % N) + 1` (or `rear - front + 1` when `rear >= front`).",
      derivation:
        "Adding $+N$ before $\\bmod N$ guarantees a non-negative dividend even when `rear < front` after wrap-around, giving the exact modular distance from `front` to `rear`.",
      example:
        "Let $N = 8$, `front = 6`, `rear = 2` (elements at indices `6, 7, 0, 1`): $\\text{count} = (2 - 6 + 8) \\bmod 8 = 4$. In inclusive convention (`front = 6, rear = 1`): `((1 - 6 + 8) % 8) + 1 = 4`.",
      examApplication:
        "Frequently tested in GATE/SEBI code-tracing and output-based MCQs where `rear < front` after wrap-around.",
    },
  ],

  "dsa-hash-collisions": [
    {
      id: "dsa-hash-load-factor",
      name: "Hash Table Load Factor",
      formula: "\\alpha = \\frac{n}{m}",
      variables:
        "$n$: number of stored keys, $m$: number of slots (buckets) in the hash table, $\\alpha$: average keys per slot.",
      conditions:
        "For separate chaining, $\\alpha$ can exceed $1$ ($\\alpha > 1$); for open addressing, $\\alpha \\le 1$ always (and practically kept $\\le 0.7$ to avoid clustering).",
      derivation:
        "Under Simple Uniform Hashing (SUHA), each of the $n$ keys lands in any of the $m$ slots with probability $1/m$, so the expected chain length per slot is $n \\cdot (1/m) = n/m = \\alpha$.",
      example:
        "If $n = 750$ keys are inserted into a table with $m = 1000$ slots, $\\alpha = \\frac{750}{1000} = 0.75$. Separate chaining averages $0.75$ keys per bucket.",
      examApplication:
        "Used to determine when to rehash (typically $\\alpha > 0.75$) and directly drives expected search/insert time in both chaining ($\\Theta(1 + \\alpha)$) and open addressing.",
    },
    {
      id: "dsa-hash-birthday-threshold",
      name: "Birthday Paradox Collision Threshold",
      formula: "n \\approx \\sqrt{\\frac{\\pi m}{2}} \\approx 1.253\\sqrt{m}",
      variables:
        "$m$: size of hash output space (number of buckets or $2^b$ for $b$-bit hash), $n$: expected number of random inputs until the first collision (or $50\\%$ collision probability at $n \\approx \\sqrt{2m \\ln 2} \\approx 1.177\\sqrt{m}$).",
      conditions:
        "Assumes uniformly random, independent hash outputs over $m$ possible values and $n \\ll m$.",
      derivation:
        "With $n$ keys there are $\\binom{n}{2} \\approx n^2/2$ pairs, each colliding with probability $1/m$. Expected collisions reach $1$ when $n^2/(2m) \\approx 1 \\implies n = \\Theta(\\sqrt{m})$; exact expectation is $\\sqrt{\\pi m / 2}$.",
      example:
        "For $m = 365$ days: $n \\approx 1.253\\sqrt{365} \\approx 23.9$ people ($50\\%$ probability at $23$). For a 32-bit hash ($m = 2^{32}$), collisions become likely around $n \\approx 1.253 \\times 2^{16} \\approx 82{,}117$ keys.",
      examApplication:
        "Explains why $b$-bit hashes only provide $b/2$ bits of collision resistance (e.g., 128-bit MD5 breaks in $\\approx 2^{64}$ work) and why hash collisions happen far earlier than $\\alpha = 1$.",
    },
  ],

  "dsa-hash-open-addressing": [
    {
      id: "dsa-hash-oa-unsuccessful",
      name: "Open Addressing Expected Probes (Unsuccessful Search)",
      formula: "E[\\text{probes}_{\\text{miss}}] = \\frac{1}{1 - \\alpha}",
      variables:
        "$\\alpha = n/m$: load factor ($0 \\le \\alpha < 1$), $E[\\text{probes}_{\\text{miss}}]$: expected number of slot probes until an empty slot is found (also equals expected probes to insert a new key).",
      conditions:
        "Assumes uniform hashing (every probe sequence is equally likely to be any of the $m!$ permutations) and $\\alpha < 1$.",
      derivation:
        "A probe hits an occupied slot with probability $\\le \\alpha$. Continuing until an empty slot is a geometric process with success probability $1 - \\alpha$, whose expected number of trials is $\\frac{1}{1 - \\alpha}$.",
      example:
        "At $\\alpha = 0.75$ ($75\\%$ full): $E[\\text{probes}_{\\text{miss}}] = \\frac{1}{1 - 0.75} = 4$ probes. At $\\alpha = 0.90$, it jumps to $\\frac{1}{0.10} = 10$ probes.",
      examApplication:
        "Classic GATE numerical: given table size $m$ and keys $n$, compute expected probes for an unsuccessful search or next insertion under uniform hashing.",
    },
    {
      id: "dsa-hash-oa-successful",
      name: "Open Addressing Expected Probes (Successful Search)",
      formula: "E[\\text{probes}_{\\text{hit}}] = \\frac{1}{\\alpha}\\ln\\left(\\frac{1}{1 - \\alpha}\\right)",
      variables:
        "$\\alpha = n/m$: load factor ($0 < \\alpha < 1$), $\\ln$: natural logarithm (base $e$).",
      conditions:
        "Assumes uniform hashing and no deletions (or tombstones accounted for).",
      derivation:
        "Searching for the $(i+1)$-th inserted key traverses the exact same probe path as its insertion when the table had load factor $x = i/m$. Averaging $\\frac{1}{1-x}$ from $x = 0$ to $\\alpha$ gives $\\frac{1}{\\alpha}\\int_0^\\alpha \\frac{dx}{1-x} = \\frac{1}{\\alpha}\\ln\\left(\\frac{1}{1-\\alpha}\\right)$.",
      example:
        "At $\\alpha = 0.5$: $E[\\text{probes}_{\\text{hit}}] = \\frac{1}{0.5}\\ln(2) \\approx 2 \\times 0.693 = 1.386$ probes. At $\\alpha = 0.75$: $\\frac{1}{0.75}\\ln(4) \\approx 1.848$ probes.",
      examApplication:
        "Tests why open addressing degrades sharply as $\\alpha \\to 1$ and why libraries (like Python `dict` or Rust `HashMap`) cap load factor around $0.66\\text{--}0.875$.",
    },
  ],

  "algo-binary-search": [
    {
      id: "algo-bs-max-probes",
      name: "Maximum Comparisons (Probes) in Binary Search",
      formula: "P_{\\max} = \\lfloor \\log_2 n \\rfloor + 1",
      variables:
        "$n$: number of elements in the sorted array ($n \\ge 1$), $P_{\\max}$: worst-case number of midpoint comparisons (height of the binary decision tree).",
      conditions:
        "Requires random-access ($O(1)$ indexing) on a sorted array. Equivalent to $\\lceil \\log_2(n + 1) \\rceil$.",
      derivation:
        "Each comparison eliminates at least half the remaining search space: after $k$ probes, at most $\\lfloor n / 2^k \\rfloor$ elements remain. Search terminates when $n / 2^k < 1 \\implies k = \\lfloor \\log_2 n \\rfloor + 1$.",
      example:
        "For $n = 1{,}000{,}000$: $\\lfloor \\log_2(10^6) \\rfloor + 1 = 19 + 1 = 20$ probes maximum. For $n = 15$: $\\lfloor \\log_2 15 \\rfloor + 1 = 3 + 1 = 4$ probes.",
      examApplication:
        "Direct MCQ in SEBI IT and GATE: find max comparisons to search an array of size $n$ (e.g., $n = 1024 \\implies 11$ probes, $n = 1023 \\implies 10$ probes).",
    },
    {
      id: "algo-bs-safe-mid",
      name: "Overflow-Safe Midpoint Formula",
      formula: "mid = lo + \\lfloor \\frac{hi - lo}{2} \\rfloor",
      variables:
        "$lo$: current lower index, $hi$: current upper index ($0 \\le lo \\le hi$).",
      conditions:
        "Essential in fixed-width integer languages (C, C++, Java) when $lo + hi$ can exceed `INT_MAX` ($2^{31} - 1$).",
      derivation:
        "Algebraically identical to $\\lfloor (lo + hi) / 2 \\rfloor$ since $lo + (hi - lo)/2 = (lo + hi)/2$, but $hi - lo$ never overflows when $0 \\le lo \\le hi$.",
      example:
        "For 32-bit signed `int` (`INT_MAX = 2,147,483,647`) with $lo = 1{,}500{,}000{,}000$ and $hi = 2{,}000{,}000{,}000$: `(lo + hi) / 2` overflows to negative, whereas $1{,}500{,}000{,}000 + \\lfloor 500{,}000{,}000 / 2 \\rfloor = 1{,}750{,}000{,}000$.",
      examApplication:
        "Famous real-world bug (Joshua Bloch's Java `Arrays.binarySearch` bug) frequently tested in debugging and code-review MCQs.",
    },
  ],

  "sebi-algo-sorting-complete": [
    {
      id: "algo-comp-sort-lower-bound",
      name: "Comparison-Based Sorting Lower Bound",
      formula: "h \\ge \\lceil \\log_2(n!) \\rceil = \\Omega(n \\log n)",
      variables:
        "$n$: number of elements to sort, $h$: worst-case number of pairwise comparisons (height of the binary decision tree).",
      conditions:
        "Applies to any deterministic comparison-only sorting algorithm (Merge Sort, Quick Sort, Heap Sort, Insertion Sort). Non-comparison sorts (Counting, Radix, Bucket) bypass this bound.",
      derivation:
        "A comparison sort must distinguish all $n!$ possible input permutations as leaves of a binary decision tree. A binary tree of height $h$ has at most $2^h$ leaves, so $2^h \\ge n! \\implies h \\ge \\lceil \\log_2(n!) \\rceil$. By Stirling's approximation, $\\log_2(n!) = \\Theta(n \\log n)$.",
      example:
        "For $n = 5$: $5! = 120$, so any comparison sort needs at least $\\lceil \\log_2(120) \\rceil = 7$ comparisons in the worst case ($2^6 = 64 < 120 \\le 128 = 2^7$).",
      examApplication:
        "Classic GATE/SEBI theory question: why no comparison sort can beat $\\Omega(n \\log n)$ in the worst case, and computing exact minimum comparisons for small $n$ via $\\lceil \\log_2(n!) \\rceil$.",
    },
  ],

  "sort-insertion": [
    {
      id: "sort-insertion-inversions",
      name: "Insertion Sort Inversion-Sensitive Complexity",
      formula: "T(n, I) = \\Theta(n + I), \\quad I_{\\max} = \\frac{n(n - 1)}{2}",
      variables:
        "$n$: array length, $I$: number of inversions (pairs $(i, j)$ with $i < j$ and $A[i] > A[j]$), $I_{\\max}$: maximum inversions (reverse-sorted array).",
      conditions:
        "Best case ($I = 0$, already sorted): $\\Theta(n)$. Nearly sorted ($I = O(n)$): $\\Theta(n)$. Worst case ($I = I_{\\max}$): $\\Theta(n^2)$.",
      derivation:
        "Each element $A[j]$ shifts left past exactly the elements to its left that are larger than it—which equals the number of inversions ending at $j$. Summing over all $j$ gives $I$ shifts plus $n - 1$ outer iterations.",
      example:
        "For `A = [3, 1, 2]` ($n = 3$): inversions are `(3,1)` and `(3,2)`, so $I = 2$ shifts. For reverse-sorted `[5, 4, 3, 2, 1]` ($n = 5$): $I_{\\max} = \\frac{5 \\times 4}{2} = 10$ shifts.",
      examApplication:
        "Explains why Insertion Sort outperforms Quick/Merge Sort on small or nearly-sorted arrays (used as the base case in TimSort and IntroSort).",
    },
  ],

  "sort-merge": [
    {
      id: "sort-merge-recurrence",
      name: "Merge Sort Recurrence & Closed Form",
      formula: "T(n) = 2T\\left(\\frac{n}{2}\\right) + c \\cdot n = \\Theta(n \\log n)",
      variables:
        "$n$: input size, $c \\cdot n$: linear-time split and merge work across the two halves, $T(1) = \\Theta(1)$.",
      conditions:
        "Holds identically for best, average, and worst cases because the array is always split in half regardless of element values. Auxiliary space is $\\Theta(n)$ for arrays.",
      derivation:
        "By Master Theorem Case 2 ($a = 2, b = 2, n^{\\log_2 2} = n$, and $f(n) = \\Theta(n)$), $T(n) = \\Theta(n \\log_2 n)$. Equivalently, the recursion tree has $\\log_2 n$ levels, each doing $c \\cdot n$ total merge work.",
      example:
        "For $n = 8$ with $c = 1$: 3 merge levels ($8/2 = 4, 2, 1$) each do $8$ units of work, totaling $8 \\times \\log_2 8 = 8 \\times 3 = 24$ operations.",
      examApplication:
        "Tested in recurrence-solving MCQs and comparison tables (stable, $\\Theta(n \\log n)$ worst-case, $O(n)$ extra space vs Quick Sort's $O(n^2)$ worst-case and $O(\\log n)$ space).",
    },
  ],

  "sort-counting": [
    {
      id: "sort-counting-complexity",
      name: "Counting Sort Time & Space Complexity",
      formula: "T(n, k) = \\Theta(n + k), \\quad S(n, k) = \\Theta(n + k)",
      variables:
        "$n$: number of elements, $k$: range of integer keys ($\\max - \\min + 1$, e.g., keys in $0 \\dots k-1$).",
      conditions:
        "Stable non-comparison sort. Linear $\\Theta(n)$ only when $k = O(n)$; becomes inefficient when $k \\gg n$ (e.g., $k = n^2$).",
      derivation:
        "Zeroing the count array takes $\\Theta(k)$, tallying frequencies takes $\\Theta(n)$, computing prefix sums takes $\\Theta(k)$, and placing elements into the output array takes $\\Theta(n)$.",
      example:
        "Sorting $n = 1{,}000$ exam scores in $[0, 100]$ ($k = 101$): $T \\propto 1000 + 101 = 1101$ operations, far faster than $n \\log_2 n \\approx 10{,}000$ comparisons.",
      examApplication:
        "GATE/SEBI trap: Counting Sort is NOT always $O(n)$—if $k = n^2$, complexity is $\\Theta(n^2)$.",
    },
    {
      id: "sort-radix-complexity",
      name: "Radix Sort Complexity (Base-b, d Digits)",
      formula: "T(n, d, b) = \\Theta(d(n + b))",
      variables:
        "$n$: number of keys, $d$: number of digits per key ($d = \\lceil \\log_b(M + 1) \\rceil$ for max key $M$), $b$: base/radix used per pass.",
      conditions:
        "Requires each digit pass to use a **stable** sort (typically Counting Sort). Optimal base choice is $b \\approx n$, giving $O(n)$ when keys are bounded by $n^c$ ($d = c$).",
      derivation:
        "Runs $d$ passes (from least significant digit to most significant digit), where each pass invokes Counting Sort with range $k = b$ in $\\Theta(n + b)$ time.",
      example:
        "Sorting $n = 10{,}000$ 32-bit integers using base $b = 256$ ($d = 4$ byte-passes): $d(n + b) = 4(10{,}000 + 256) = 41{,}024$ operations vs $\\approx 133{,}000$ for $n \\log_2 n$.",
      examApplication:
        "Classic GATE question: given $n$ integers in range $[0, n^3 - 1]$, choosing base $b = n$ gives $d = 3$ passes and $\\Theta(3(n + n)) = \\Theta(n)$ total time.",
    },
  ],

  "algo-master-theorem": [
    {
      id: "algo-master-recurrence",
      name: "Master Theorem Recurrence & Critical Exponent",
      formula: "T(n) = aT\\left(\\frac{n}{b}\\right) + f(n), \\quad c_{\\text{crit}} = \\log_b a",
      variables:
        "$a \\ge 1$: number of recursive subproblems, $b > 1$: factor by which input size shrinks, $f(n)$: non-recursive divide/combine cost, $n^{\\log_b a}$: leaf-level work.",
      conditions:
        "Applies when $a \\ge 1$ and $b > 1$ are constants and $f(n)$ is asymptotically positive. Does not directly apply if $a$ or $b$ depends on $n$, or if $f(n)$ is non-polynomial-gap (e.g., $n \\log n$ vs $n / \\log n$).",
      derivation:
        "The recursion tree has height $\\log_b n$ and $a^{\\log_b n} = n^{\\log_b a}$ leaves. Total cost depends on whether work concentrates at the leaves ($n^{\\log_b a}$), across all levels equally, or at the root ($f(n)$).",
      example:
        "For Strassen's matrix multiplication $T(n) = 7T(n/2) + \\Theta(n^2)$: $a = 7, b = 2$, so $c_{\\text{crit}} = \\log_2 7 \\approx 2.807$. Since $f(n) = n^2 = O(n^{2.807 - \\epsilon})$, Case 1 gives $\\Theta(n^{\\log_2 7})$.",
      examApplication:
        "Core recurrence tool in GATE/SEBI: immediately classify Divide & Conquer algorithms (Binary Search, Merge Sort, Karatsuba, Strassen).",
    },
    {
      id: "algo-master-cases",
      name: "Master Theorem Three-Case Solution",
      formula: "T(n) = \\Theta(n^{\\log_b a}) \\text{ (Case 1)} \\mid \\Theta(n^{\\log_b a}\\log^{k+1} n) \\text{ (Case 2)} \\mid \\Theta(f(n)) \\text{ (Case 3)}",
      variables:
        "$\\epsilon > 0$: polynomial gap constant, $k \\ge 0$: power of $\\log n$ in Case 2 ($f(n) = \\Theta(n^{\\log_b a}\\log^k n)$).",
      conditions:
        "**Case 1**: $f(n) = O(n^{\\log_b a - \\epsilon})$. **Case 2**: $f(n) = \\Theta(n^{\\log_b a} \\log^k n)$ with $k \\ge 0$. **Case 3**: $f(n) = \\Omega(n^{\\log_b a + \\epsilon})$ AND regularity condition $a f(n/b) \\le c f(n)$ for some $c < 1$.",
      derivation:
        "Compares $f(n)$ against the watershed function $n^{\\log_b a}$: polynomially smaller $\\implies$ leaves dominate; matching up to $\\log^k n$ $\\implies$ all $\\log n$ levels contribute; polynomially larger (with regularity) $\\implies$ root dominates.",
      example:
        "1) $T(n) = 4T(n/2) + n$: $n^{\\log_2 4} = n^2$, $f(n)=n=O(n^{2-1})$ (Case 1) $\\implies \\Theta(n^2)$. 2) $T(n) = 2T(n/2) + n \\log n$: $k=1$ (Case 2) $\\implies \\Theta(n \\log^2 n)$. 3) $T(n) = 2T(n/2) + n^2$: $f(n)=n^2$ (Case 3) $\\implies \\Theta(n^2)$.",
      examApplication:
        "Watch out for the Case 2 $\\log^{k+1} n$ trap ($T(n)=2T(n/2)+n\\log n$ is $\\Theta(n\\log^2 n)$, NOT $\\Theta(n\\log n)$) and the gap between Case 2 and Case 3 (e.g., $n \\log n$ vs $n / \\log n$).",
    },
  ],

  "sebi-algo-dp-classics": [
    {
      id: "dp-01-knapsack",
      name: "0/1 Knapsack DP Recurrence",
      formula: "dp[i][w] = \\max(dp[i-1][w],\\; v_i + dp[i-1][w - w_i])",
      variables:
        "$dp[i][w]$: maximum value using a subset of the first $i$ items within capacity $w$, $v_i, w_i$: value and integer weight of item $i$.",
      conditions:
        "Applies when $w_i \\le w$; otherwise $dp[i][w] = dp[i-1][w]$. Base cases: $dp[0][w] = 0$ and $dp[i][0] = 0$. Time is $O(nW)$ (pseudo-polynomial).",
      derivation:
        "For item $i$, optimal substructure gives two mutually exclusive choices: exclude item $i$ (retaining $dp[i-1][w]$) or include it (gaining $v_i$ plus best value for remaining capacity $w - w_i$).",
      example:
        "Capacity $W = 5$, items $(w, v) = (2, 3), (3, 4), (4, 5)$: $dp[2][5] = \\max(dp[1][5], 4 + dp[1][2]) = \\max(3, 4 + 3) = 7$.",
      examApplication:
        "GATE/SEBI staple: why $O(nW)$ is **pseudo-polynomial** (exponential in input bit-length $\\log_2 W$), and why greedy by value/weight fails for 0/1 Knapsack.",
    },
    {
      id: "dp-lcs-recurrence",
      name: "Longest Common Subsequence (LCS) Recurrence",
      formula: "L[i][j] = 1 + L[i-1][j-1] \\text{ (if } X_i = Y_j\\text{)},\\quad \\max(L[i-1][j],\\; L[i][j-1]) \\text{ (if } X_i \\neq Y_j\\text{)}",
      variables:
        "$L[i][j]$: length of the LCS of prefixes $X[1..i]$ and $Y[1..j]$ of strings $X$ (length $m$) and $Y$ (length $n$).",
      conditions:
        "Base cases: $L[0][j] = 0$ and $L[i][0] = 0$. Time complexity is $\\Theta(mn)$; space is $\\Theta(mn)$ (reducible to $\\Theta(\\min(m, n))$ for length only).",
      derivation:
        "If the last characters match ($X_i = Y_j$), they extend the LCS of $X[1..i-1]$ and $Y[1..j-1]$ by $1$. Otherwise, the LCS cannot end with both, so we take the better of dropping $X_i$ or dropping $Y_j$.",
      example:
        "For $X = \\text{\"ABC\"}$ ($m=3$) and $Y = \\text{\"AC\"}$ ($n=2$): $L[1][1] = 1$ (`A`), $L[2][1] = \\max(L[1][1], L[2][0]) = 1$, $L[3][2] = 1 + L[2][1] = 2$ (`AC`).",
      examApplication:
        "Frequently asked in GATE/SEBI: fill a small $L[i][j]$ table, count total cells computed ($mn$), or relate LCS to Edit Distance / Shortest Common Supersequence ($m + n - \\text{LCS}$).",
    },
  ],

  "sebi-algo-greedy-classics": [
    {
      id: "greedy-huffman-avg-length",
      name: "Huffman Coding Average Codeword Length",
      formula: "L_{\\text{avg}} = \\sum_{i=1}^{n} p_i \\cdot l_i",
      variables:
        "$n$: alphabet size, $p_i$: probability (or relative frequency) of symbol $i$ ($\\sum p_i = 1$), $l_i$: bit-length (depth in Huffman tree) of symbol $i$'s prefix-free codeword.",
      conditions:
        "Minimized by greedy merging of the two lowest-frequency nodes at each step (using a min-heap in $O(n \\log n)$ time). Satisfies Kraft's inequality $\\sum 2^{-l_i} \\le 1$.",
      derivation:
        "Weighted external path length of the binary prefix tree equals $\\sum f_i \\cdot l_i$; dividing by total frequency $\\sum f_i$ yields expected bits per symbol $L_{\\text{avg}}$.",
      example:
        "For 4 symbols with $p = [0.5, 0.25, 0.125, 0.125]$ and Huffman lengths $l = [1, 2, 3, 3]$: $L_{\\text{avg}} = 0.5(1) + 0.25(2) + 0.125(3) + 0.125(3) = 1.75$ bits/symbol (fixed-length needs $2$ bits).",
      examApplication:
        "Very common GATE/SEBI numerical: given symbol frequencies, build the Huffman tree and compute total encoded bits or average bits per character.",
    },
    {
      id: "greedy-fractional-knapsack",
      name: "Fractional Knapsack Value & 0/1 Upper Bound",
      formula: "V_{0/1} \\le V_{\\text{frac}} = \\sum_{i=1}^{k} v_i + \\left(\\frac{W - \\sum_{i=1}^{k} w_i}{w_{k+1}}\\right) v_{k+1}",
      variables:
        "Items sorted by descending value-to-weight ratio $v_1/w_1 \\ge v_2/w_2 \\ge \\dots$; $k$: largest index whose prefix fits completely in capacity $W$; $V_{0/1}$: optimal 0/1 Knapsack value.",
      conditions:
        "Greedy by $v_i / w_i$ is exact for Fractional Knapsack in $O(n \\log n)$ time. Provides a tight LP-relaxation upper bound for 0/1 Knapsack branch-and-bound.",
      derivation:
        "Every unit of capacity earns the highest available marginal value $v_i / w_i$ until capacity $W$ is exhausted, taking $k$ whole items and a fraction of item $k+1$.",
      example:
        "Capacity $W = 50$, sorted items $(w, v) = (10, 60), (20, 100), (30, 120)$ (ratios $6, 5, 4$): take full item 1 ($10, 60$) and item 2 ($20, 100$), plus $\\frac{50 - 30}{30} = \\frac{2}{3}$ of item 3 ($80$). $V_{\\text{frac}} = 60 + 100 + 80 = 240$.",
      examApplication:
        "Tested in greedy vs DP comparisons and branch-and-bound pruning problems where $V_{\\text{frac}}$ serves as the node upper bound.",
    },
  ],

  "algo-kmp": [
    {
      id: "algo-kmp-complexity",
      name: "KMP Prefix-Function (LPS) & Matching Complexity",
      formula: "T_{\\text{KMP}}(n, m) = O(m) + O(n) = O(n + m)",
      variables:
        "$n$: text length, $m$: pattern length; $O(m)$ is LPS (`pi`) array preprocessing, $O(n)$ is text scanning.",
      conditions:
        "Guaranteed linear worst-case time regardless of alphabet size or repetitive patterns (unlike naive $O(nm)$). Auxiliary space is $O(m)$ for the LPS array.",
      derivation:
        "During both LPS construction and text matching, the text/pattern cursor $i$ advances at most $n$ (or $m$) times, and each fallback `j = lps[j - 1]` strictly decreases $j \\ge 0$. Since $j$ increments at most once per step, total fallbacks $\\le n$ (amortized $O(1)$ per character).",
      example:
        "Pattern `ABABC` ($m = 5$) has `LPS = [0, 0, 1, 2, 0]`. Searching in a text of length $n = 1{,}000$ performs at most $2m + 2n \\approx 2{,}010$ character comparisons, even on adversarial inputs like `AAAA...AB`.",
      examApplication:
        "GATE/SEBI questions ask you to compute the LPS/`pi` array for a given pattern (e.g., `ABABACA`) or identify why KMP never backtracks the text pointer $i$.",
    },
  ],

  "algo-rabin-karp": [
    {
      id: "algo-rk-poly-hash",
      name: "Rabin-Karp Polynomial Rolling Hash",
      formula: "H(s[0..m-1]) = \\left(\\sum_{i=0}^{m-1} s[i] \\cdot b^{m-1-i}\\right) \\bmod p",
      variables:
        "$s[0..m-1]$: string/window of length $m$, $b$: base (e.g., $256$ for ASCII or $31$), $p$: large prime modulus to prevent overflow and limit spurious hits.",
      conditions:
        "Expected matching time is $O(n + m)$ when $p$ is large; worst-case degrades to $O(nm)$ if every window triggers a hash collision (spurious hit) requiring character-by-character verification.",
      derivation:
        "Treats the $m$-character window as an $m$-digit base-$b$ integer reduced modulo prime $p$ via Horner's rule.",
      example:
        "With $b = 10$, $p = 13$, and digit-string `\"314\"` ($m = 3$): $H = (3 \\cdot 10^2 + 1 \\cdot 10^1 + 4 \\cdot 10^0) \\bmod 13 = 314 \\bmod 13 = 2$.",
      examApplication:
        "Tested in string-matching complexity comparisons (why Rabin-Karp is $O(n + m)$ expected but $O(nm)$ worst-case) and multi-pattern matching.",
    },
    {
      id: "algo-rk-rolling-update",
      name: "Rabin-Karp O(1) Sliding Window Hash Update",
      formula: "H_{\\text{next}} = \\left(b \\cdot (H_{\\text{curr}} - s[i] \\cdot b^{m-1} \\bmod p) + s[i + m]\\right) \\bmod p",
      variables:
        "$H_{\\text{curr}}$: hash of window $s[i..i+m-1]$, $s[i]$: outgoing leftmost character, $s[i+m]$: incoming rightmost character, $h = b^{m-1} \\bmod p$: precomputed high-order weight.",
      conditions:
        "In languages where `%` can return negative values (C/C++/Java), add $+p$ before the final $\\bmod p$ whenever subtraction goes negative.",
      derivation:
        "Removes the leading term $s[i] \\cdot b^{m-1}$, shifts remaining $m-1$ terms left by multiplying by $b$, and adds the new trailing character $s[i+m]$, all modulo $p$ in $O(1)$ time.",
      example:
        "Continuing `\"3141\"` ($b = 10, p = 13, h = 10^2 \\bmod 13 = 9$, $H_{\\text{curr}} = 2$ for `\"314\"`): sliding to `\"141\"` removes `'3'` and adds `'1'`: $H_{\\text{next}} = (10 \\cdot (2 - 3 \\cdot 9) + 1) \\bmod 13 = (-249) \\bmod 13 = 11$ (check: $141 \\bmod 13 = 11$).",
      examApplication:
        "Classic numerical/code-tracing question: compute the next rolling hash value in $O(1)$ without recomputing from scratch, and handle negative modulo results.",
    },
  ],
};
