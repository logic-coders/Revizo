import { CoreCSSubConceptUnit } from "@/types/core-cs";

export const DSA_ARR_LL_HASH_STUDY_UNITS: Record<string, CoreCSSubConceptUnit[]> = {
  // =========================================================================
  // 1. Arrays Basics & Contiguous Memory (10 units)
  // =========================================================================
  "dsa-arr-intro": [
    {
      id: "su-arr-1",
      title: "Contiguous Memory Layout & Byte Addresses",
      summary: [
        "- An **array** stores homogeneous elements side-by-side in **contiguous memory** with zero gaps between elements.",
        "- Because every element has the same size `w` bytes, element `i` starts immediately after element `i - 1`.",
        "- Example: `int a[4] = {5, 9, 2, 7}` starting at address `1000` (`w = 4`) occupies `1000..1003`, `1004..1007`, `1008..1011`, and `1012..1015`.",
      ].join("\n"),
      keyTrap: "An element of size `w` starting at byte `B` occupies `B` through `B + w - 1`, not `B + w`.",
      mcq: {
        id: "su-arr-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A 0-indexed `double a[6]` array (8 bytes per `double`) begins at byte address `2040`. What byte range does `a[4]` occupy?",
        options: [
          "`2072–2079`",
          "`2072–2080`",
          "`2064–2071`",
          "`2044–2051`",
        ],
        correctOptionIndex: 0,
        answer: "`2072–2079`",
        explanation:
          "Start address of `a[4]` = `2040 + 4 × 8 = 2072`. Since a `double` occupies 8 bytes, it spans bytes `2072` through `2072 + 8 - 1 = 2079`.",
        optionExplanations: [
          "Correct: `2040 + 32 = 2072`, covering 8 bytes up to `2079`.",
          "Off-by-one end byte; `2072..2080` is 9 bytes, and `2080` starts `a[5]`.",
          "Computes `a[3]` (`2040 + 3 × 8 = 2064`) instead of `a[4]`.",
          "Adds index `4` directly without multiplying by element size `8`.",
        ],
      },
    },
    {
      id: "su-arr-2",
      title: "1D Address Calculation (0-Based & Lower-Bound `L`)",
      summary: [
        "- General 1D formula: `Addr(A[i]) = Base + (i - L) × w`, where `L` is the lower index bound and `w` is element width in bytes.",
        "- For standard 0-based arrays (`L = 0`), this simplifies to `Base + i × w`.",
        "- Example: `A[-2..5]` with `Base = 500`, `w = 4` → `Addr(A[1]) = 500 + (1 - (-2)) × 4 = 512`.",
      ].join("\n"),
      keyTrap: "Forgetting to subtract a non-zero lower bound `L` shifts the computed address by `L × w` bytes.",
      mcq: {
        id: "su-arr-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An array `A[3..15]` starts at base address `1200` and each element takes `4` bytes. What is `Addr(A[10])`?",
        options: [
          "`1240`",
          "`1228`",
          "`1232`",
          "`1224`",
        ],
        correctOptionIndex: 1,
        answer: "`1228`",
        explanation:
          "Offset from lower bound `L = 3` is `10 - 3 = 7` elements. `Addr(A[10]) = 1200 + 7 × 4 = 1228`.",
        optionExplanations: [
          "Uses 0-based offset (`1200 + 10 × 4 = 1240`), ignoring `L = 3`.",
          "Correct: `1200 + (10 - 3) × 4 = 1200 + 28 = 1228`.",
          "Uses `(10 - 3 + 1) × 4 = 32`, wrongly treating `A[10]` as the 9th offset slot.",
          "Uses `6 × 4 = 24`, off by one element.",
        ],
      },
    },
    {
      id: "su-arr-3",
      title: "2D Row-Major vs Column-Major Address Formula",
      summary: [
        "- For a 0-indexed `R × C` matrix with element width `w`:",
        "- **Row-major** (C, C++, Java, NumPy): `Base + (i × C + j) × w` — rows stored contiguously.",
        "- **Column-major** (Fortran, MATLAB, R): `Base + (j × R + i) × w` — columns stored contiguously.",
        "- Example: `A[3][4]`, `Base = 100`, `w = 4` → `A[1][2]` is `100 + 6×4 = 124` (row-major) vs `100 + 7×4 = 128` (col-major).",
      ].join("\n"),
      keyTrap: "Row-major multiplies `i` by column count `C`; column-major multiplies `j` by row count `R` — never swap them.",
      mcq: {
        id: "su-arr-q3",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A 0-indexed matrix `A[4][5]` (4 rows, 5 columns) uses **column-major** order with `Base = 1000` and `w = 4` bytes. What is `Addr(A[2][3])`?",
        options: [
          "`1052`",
          "`1068`",
          "`1056`",
          "`1044`",
        ],
        correctOptionIndex: 2,
        answer: "`1056`",
        explanation:
          "Column-major formula: `Base + (j × R + i) × w = 1000 + (3 × 4 + 2) × 4 = 1000 + 14 × 4 = 1056`.",
        optionExplanations: [
          "Computes row-major address `1000 + (2 × 5 + 3) × 4 = 1052` instead of column-major.",
          "Multiplies `j` by `C = 5` instead of `R = 4`: `1000 + (3 × 5 + 2) × 4 = 1068`.",
          "Correct: column `3` skips `3 × 4 = 12` elements plus row `2` = `14` elements (`56` bytes).",
          "Computes `1000 + (2 × 4 + 3) × 4 = 1044`, swapping `i` and `j`.",
        ],
      },
    },
    {
      id: "su-arr-4",
      title: "Insertion & Deletion Shift Cost",
      summary: [
        "- Arrays must stay contiguous, so inserting or deleting at index `i` (length `n`) shifts elements after `i`.",
        "- Insert at `i`: shift `n - i` elements right; delete at `i`: shift `n - i - 1` elements left → **`O(n)`** worst/average.",
        "- Append/pop at the end (`i = n` or `n - 1`) requires `0` shifts → `O(1)` (assuming spare capacity).",
        "- Example: insert `99` at index `1` in `[10, 20, 30, 40]` shifts `40, 30, 20` (`3` shifts) → `[10, 99, 20, 30, 40]`.",
      ].join("\n"),
      keyTrap: "Deleting at index `0` shifts `n - 1` elements, not `n` — the removed element itself is overwritten.",
      mcq: {
        id: "su-arr-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A compact 0-indexed array holds `n = 100` elements. How many element shifts are required to delete the element at index `0` while keeping the remaining elements contiguous?",
        options: [
          "`0` (just mark index `0` empty)",
          "`100` shifts",
          "`50` shifts",
          "`99` shifts",
        ],
        correctOptionIndex: 3,
        answer: "`99` shifts",
        explanation:
          "Indices `1` through `99` must each shift one position left into `0` through `98`, giving `n - 0 - 1 = 99` shifts.",
        optionExplanations: [
          "Leaving a hole breaks compact contiguous indexing; all later elements shift left.",
          "Index `0` is removed, so only the remaining `99` elements move.",
          "`50` is the approximate average-case shift count for a random index, not index `0`.",
          "Correct: elements at indices `1..99` (`99` elements) each move one slot left.",
        ],
      },
    },
    {
      id: "su-arr-5",
      title: "O(1) Random Access vs O(n) Search",
      summary: [
        "- Knowing index `i` lets the CPU compute `Base + i × w` directly in **`O(1)`** time (random access).",
        "- Finding a target **value** in an unsorted array requires checking elements one by one → **`O(n)`** worst case.",
        "- If the array is **sorted**, binary search halves the search range each step → **`O(log n)`**.",
        "- Example: `a[7]` is 1 offset calculation; finding `42` in `[8, 3, 19, 42, 7]` scans 4 positions.",
      ].join("\n"),
      keyTrap: "Do not confuse `O(1)` access by **index** with searching by **value**.",
      mcq: {
        id: "su-arr-q5",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What are the worst-case time complexities on an array of size `n` for: (1) reading `arr[k]`, (2) searching a value in an unsorted array, and (3) binary searching a value in a sorted array?",
        options: [
          "`O(1)`, `O(n)`, `O(log n)`",
          "`O(1)`, `O(log n)`, `O(log n)`",
          "`O(log n)`, `O(n)`, `O(log n)`",
          "`O(1)`, `O(n)`, `O(1)`",
        ],
        correctOptionIndex: 0,
        answer: "`O(1)`, `O(n)`, `O(log n)`",
        explanation:
          "Address arithmetic gives `O(1)` random access, linear scan checks up to `n` items on unsorted data, and binary search takes `O(log n)` on sorted arrays thanks to `O(1)` midpoint access.",
        optionExplanations: [
          "Correct: direct indexing `O(1)`, unsorted scan `O(n)`, sorted binary search `O(log n)`.",
          "Binary search requires sorted order; unsorted arrays cannot be searched in `O(log n)`.",
          "Random access by index does not scale with `log n` — it is constant time.",
          "Binary search still compares across `log₂ n` halvings, not `O(1)`.",
        ],
      },
    },
    {
      id: "su-arr-6",
      title: "Static vs Heap-Allocated Dynamic Size Arrays",
      summary: [
        "- **Static arrays** (`int a[10]`) have compile-time fixed length, typically on stack/static segment with zero resize or allocator overhead.",
        "- **Heap/dynamic arrays** (`malloc`, `new[]`, `vector`) choose length at runtime and reside on the heap.",
        "- Resizing a heap array allocates a new contiguous block and copies elements (in-place extension is rarely guaranteed).",
        "- Example: C `int a[5];` lives on stack and cannot grow; `int *p = malloc(n * sizeof(int));` accepts runtime `n`.",
      ].join("\n"),
      keyTrap: "C arrays on the stack cannot be passed to `realloc()` or resized after declaration.",
      mcq: {
        id: "su-arr-q6",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement accurately compares a fixed-size C array `int a[10];` with a heap-allocated array `int *p = malloc(n * sizeof(int));`?",
        options: [
          "Both can be resized in place with `realloc()` when adjacent memory is free.",
          "`a` has fixed size determined at compile time, while `p`'s size is chosen at runtime and requires `free(p)` to avoid leaks.",
          "`p` stores its elements in non-contiguous blocks automatically.",
          "`a` lives on the heap while `p` always lives on the stack.",
        ],
        correctOptionIndex: 1,
        answer:
          "`a` has fixed size determined at compile time, while `p`'s size is chosen at runtime and requires `free(p)` to avoid leaks.",
        explanation:
          "Static/automatic C arrays have compile-time size and automatic lifetime; `malloc` allocates a contiguous heap block sized at runtime that must be explicitly freed.",
        optionExplanations: [
          "`realloc()` is only valid on pointers returned by `malloc`/`calloc`/`realloc`, never on `a`.",
          "Correct: `a` is fixed at compile time; `p` is sized dynamically on the heap and manually freed.",
          "A single `malloc()` block is contiguous, not scattered like linked list nodes.",
          "The pointer variable `p` sits on the stack, but the array storage it points to is on the heap.",
        ],
      },
    },
    {
      id: "su-arr-7",
      title: "Cache Locality vs Linked Lists",
      summary: [
        "- CPUs load RAM in **cache lines** (typically 64 bytes = 16 `int`s) rather than single words.",
        "- Sequential array scans enjoy high **spatial locality** and hardware prefetching — 1 miss serves ~15 subsequent reads.",
        "- Linked list nodes sit at scattered heap addresses, forcing pointer-chasing cache misses.",
        "- Example: summing 16 contiguous `int`s triggers ~1 cache line fetch; 16 scattered list nodes can trigger up to 16 misses.",
      ].join("\n"),
      keyTrap: "Identical Big-O (`O(n)`) does not mean identical wall-clock speed; cache misses often make arrays 5–20× faster.",
      mcq: {
        id: "su-arr-q7",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Summing `10^6` integers is both `O(n)` on an array and `O(n)` on a singly linked list, yet the array loop finishes drastically faster. What is the primary hardware reason?",
        options: [
          "Arrays execute fewer CPU loop instructions for addition.",
          "Linked lists require `O(log n)` time per `next` dereference.",
          "Contiguous array layout exploits spatial locality and cache-line prefetching, minimizing cache misses.",
          "Arrays bypass RAM entirely and live permanently inside CPU registers.",
        ],
        correctOptionIndex: 2,
        answer:
          "Contiguous array layout exploits spatial locality and cache-line prefetching, minimizing cache misses.",
        explanation:
          "Fetching `arr[i]` brings neighboring elements into the same 64-byte cache line, and the prefetcher streams upcoming lines ahead of time. Scattered list nodes stall the CPU on memory fetches.",
        optionExplanations: [
          "Both perform one addition per element; instruction count difference is tiny compared to memory stalls.",
          "Following a `next` pointer is `O(1)` asymptotically, just slow when it misses CPU cache.",
          "Correct: spatial locality and prefetching let arrays stay L1/L2 cache-resident.",
          "`10^6` integers (4 MB) cannot fit in CPU registers (typically a few hundred bytes total).",
        ],
      },
    },
    {
      id: "su-arr-8",
      title: "Sparse Matrix Representation (Triplet / CSR)",
      summary: [
        "- A **sparse matrix** has mostly zero entries; storing all `R × C` cells wastes memory and traversal time.",
        "- **Triplet (COO)** stores only `k` non-zeros as `(row, col, val)` tuples (`3k` integers, plus optional 1 header tuple `(R, C, k)`).",
        "- Triplet beats dense 2D storage whenever `k < (R × C) / 3` (even faster row slicing with **CSR**: `val`, `colIdx`, `rowPtr`).",
        "- Example: a `100 × 100` matrix (`10,000` ints) with `20` non-zeros needs only `20 × 3 = 60` ints (+3 for header).",
      ].join("\n"),
      keyTrap: "Always check whether the question includes the extra `(rows, cols, nnz)` header row in triplet form.",
      mcq: {
        id: "su-arr-q8",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A `100 × 100` matrix of 4-byte `int`s contains only `200` non-zero values. Using 3-tuple `(row, col, val)` form **with** 1 header tuple `(rows, cols, nnz)`, how many bytes are needed vs the dense 2D array?",
        options: [
          "`2,400` bytes vs `40,000` bytes",
          "`800` bytes vs `40,000` bytes",
          "`2,412` bytes vs `10,000` bytes",
          "`2,412` bytes vs `40,000` bytes",
        ],
        correctOptionIndex: 3,
        answer: "`2,412` bytes vs `40,000` bytes",
        explanation:
          "Dense array: `100 × 100 × 4 = 40,000` bytes. Triplet with header: `(200 + 1) × 3 × 4 = 201 × 12 = 2,412` bytes.",
        optionExplanations: [
          "Omits the 1 header tuple (`3 × 4 = 12` bytes) specified by the question.",
          "Stores only 1 integer per non-zero (`200 × 4 = 800`), forgetting `row`, `col`, and header.",
          "Reports element count (`10,000`) instead of byte count (`40,000`) for the dense array.",
          "Correct: `201 × 3 × 4 = 2,412` bytes vs `100 × 100 × 4 = 40,000` bytes.",
        ],
      },
    },
    {
      id: "su-arr-9",
      title: "Pointer/Array Decay in C (`sizeof`)",
      summary: [
        "- In most expressions — including function arguments — a C array name **decays** to a pointer to its first element (`int*`).",
        "- Decay exceptions: operand of `sizeof`, unary `&arr` (type `int (*)[N]`), and string-literal initialization.",
        "- Therefore `void f(int a[5])` is identical to `void f(int *a)`: `sizeof(a)` returns pointer width, not array bytes.",
      ].join("\n"),
      codeSnippet: {
        language: "c",
        code: `void f(int a[5]) { printf("%zu ", sizeof(a)); }
int main() {
  int arr[5] = {1, 2, 3, 4, 5};
  f(arr);
  printf("%zu", sizeof(arr));
}`,
        output: "8 20",
      },
      keyTrap: "Writing `int a[5]` in a C function parameter list does NOT preserve array length; `a` is still a plain `int*`.",
      mcq: {
        id: "su-arr-q9",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On a 64-bit platform (`sizeof(int) = 4`, `sizeof(int*) = 8`), what does this C program print?",
        codeSnippet: {
          language: "c",
          code: `#include <stdio.h>
void g(int x[6]) { printf("%zu ", sizeof(x)); }
int main(void) {
  int a[6] = {1, 2, 3, 4, 5, 6};
  g(a);
  printf("%zu", sizeof(a));
  return 0;
}`,
        },
        options: [
          "`24 24`",
          "`4 24`",
          "`8 24`",
          "`8 8`",
        ],
        correctOptionIndex: 2,
        answer: "`8 24`",
        explanation:
          "Inside `g`, parameter `x` decays to `int*`, so `sizeof(x)` is `8` bytes. In `main`, `a` is an actual `int[6]` array, so `sizeof(a)` is `6 × 4 = 24` bytes.",
        optionExplanations: [
          "Ignores array-to-pointer decay for function parameters.",
          "Reports `sizeof(int)` (`4`) instead of `sizeof(int*)` (`8`) inside `g`.",
          "Correct: `sizeof(x)` gives pointer size (`8`), and `sizeof(a)` gives full array size (`24`).",
          "Forgets that `sizeof(arr)` does NOT decay in the scope where `arr` is declared.",
        ],
      },
    },
    {
      id: "su-arr-10",
      title: "Multi-Dimensional Array Stride (3D Row-Major)",
      summary: [
        "- For 3D row-major `A[D₁][D₂][D₃]` with width `w`: `Addr(A[i][j][k]) = Base + (i·D₂·D₃ + j·D₃ + k) × w`.",
        "- **Stride** is the byte jump when incrementing one index by `1`: `i` → `D₂·D₃·w`, `j` → `D₃·w`, `k` → `w`.",
        "- Example: `int A[2][3][4]` (`w = 4`) has strides `48` B (`i`), `16` B (`j`), and `4` B (`k`).",
      ].join("\n"),
      keyTrap: "The outermost dimension `D₁` never appears in the row-major offset formula — only `D₂` and `D₃` do.",
      mcq: {
        id: "su-arr-q10",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A 0-indexed row-major 3D array `int A[3][4][5]` starts at `Base = 2000` with `w = 4` bytes. What is `Addr(A[1][2][3])`?",
        options: [
          "`2120`",
          "`2132`",
          "`2100`",
          "`2140`",
        ],
        correctOptionIndex: 1,
        answer: "`2132`",
        explanation:
          "Element offset = `1 × (4 × 5) + 2 × 5 + 3 = 20 + 10 + 3 = 33`. Byte address = `2000 + 33 × 4 = 2132`.",
        optionExplanations: [
          "Omits `k = 3`: `2000 + 30 × 4 = 2120`.",
          "Correct: `(20 + 10 + 3) × 4 = 132`, so `2000 + 132 = 2132`.",
          "Uses `D₁ × D₂ = 12` instead of `D₂ × D₃ = 20`: `(12 + 10 + 3) × 4 = 100`.",
          "Adds an extra stride of `D₃`: `(20 + 10 + 5) × 4 = 140`.",
        ],
      },
    },
  ],

  // =========================================================================
  // 2. Dynamic Arrays (ArrayList / std::vector) (10 units)
  // =========================================================================
  "dsa-arr-dynamic": [
    {
      id: "su-darr-1",
      title: "Doubling Capacity Strategy",
      summary: [
        "- A dynamic array (`std::vector`, `ArrayList`, Python `list`) backs elements with a contiguous heap buffer.",
        "- When `size == capacity`, it allocates a **2× larger** buffer, copies existing elements over, appends the new item, and frees the old buffer.",
        "- Example: starting `cap = 1`, pushing 5 elements resizes `1→2` (push #2), `2→4` (#3), `4→8` (#5) → `size = 5, cap = 8`.",
      ].join("\n"),
      keyTrap: "Counting element copies during resize: count the elements moved **before** each resize (`1 + 2 + 4 + ...`), not the new capacity.",
      mcq: {
        id: "su-darr-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A dynamic array starts with `capacity = 1` (`size = 0`) and doubles whenever full. After inserting `9` elements, what are its final `capacity` and the total number of **resize copies** performed?",
        options: [
          "`capacity = 9`, `8` copies",
          "`capacity = 16`, `15` copies",
          "`capacity = 16`, `16` copies",
          "`capacity = 10`, `15` copies",
        ],
        correctOptionIndex: 1,
        answer: "`capacity = 16`, `15` copies",
        explanation:
          "Resizes occur when inserting items #2 (`1→2`, 1 copy), #3 (`2→4`, 2 copies), #5 (`4→8`, 4 copies), and #9 (`8→16`, 8 copies). Total copies = `1 + 2 + 4 + 8 = 15`; final `capacity = 16`.",
        optionExplanations: [
          "Treats capacity as growing by `+1`, not doubling.",
          "Correct: powers of 2 reach `16`, and copied elements sum to `1 + 2 + 4 + 8 = 15`.",
          "Includes the 1 newly inserted item or miscounts geometric sum `2⁴ - 1` as `2⁴`.",
          "Doubling from `1` can only yield powers of 2 (`1, 2, 4, 8, 16`), never `10`.",
        ],
      },
    },
    {
      id: "su-darr-2",
      title: "Amortized O(1) Push via Aggregate Analysis",
      summary: [
        "- A single doubling resize costs `O(n)`, **but** it happens only at powers of 2 (`1, 2, 4, 8, ...`).",
        "- Across `n` pushes: total work = `n` insertions + `(1 + 2 + 4 + ... < n)` copies `< 2n`.",
        "- Dividing total work by `n` gives **`O(1)` amortized** time per push (`O(n)` worst-case for one push).",
        "- Example: `n = 16` pushes do `16` writes + `(1+2+4+8) = 15` copies = `31` ops (`1.94` ops/push).",
      ].join("\n"),
      keyTrap: "Amortized `O(1)` is a **worst-case average over any sequence** — it does NOT mean random/average input or that no single push is `O(n)`.",
      mcq: {
        id: "su-darr-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Starting at `capacity = 1` with `2×` doubling, inserting `n = 2^k` elements causes how many total element copies (excluding the `n` initial writes)?",
        options: [
          "`2n`",
          "`n log n`",
          "`n - 1`",
          "`n² / 2`",
        ],
        correctOptionIndex: 2,
        answer: "`n - 1`",
        explanation:
          "Copies occur right before insertions #2, #3, #5, ..., #(2^(k-1)+1), summing to `1 + 2 + 4 + ... + 2^(k-1) = 2^k - 1 = n - 1`.",
        optionExplanations: [
          "`2n - 1` counts BOTH the `n` writes AND the `n - 1` copies, not copies alone.",
          "Incorrectly multiplies `n` by `log n` resizes, ignoring that earlier buffers are exponentially smaller.",
          "Correct: geometric series `Σ_{i=0}^{k-1} 2^i = 2^k - 1 = n - 1`.",
          "That is the quadratic copy cost of fixed-increment growth (`+k`), not doubling.",
        ],
      },
    },
    {
      id: "su-darr-3",
      title: "Fixed-Increment (`+k`) Growth Trap",
      summary: [
        "- Increasing capacity by a constant `+k` (instead of multiplying by a factor `r > 1`) triggers `n / k` resizes.",
        "- Copy cost sums to an arithmetic series: `k + 2k + 3k + ... + (n - k) ≈ n² / (2k)`.",
        "- Total time for `n` pushes becomes **`O(n²)`**, so amortized push degrades to **`O(n)`**!",
        "- Example: `+2` growth from `0` for `n = 8` copies `2 + 4 + 6 = 12`; for `n = 1000`, `~250,000` copies.",
      ].join("\n"),
      keyTrap: "Adding a large constant like `+1000` still keeps growth `O(n²)` asymptotically — only multiplicative growth (`1.5×`, `2×`) achieves `O(1)` amortized.",
      mcq: {
        id: "su-darr-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A custom dynamic array expands capacity by a fixed `+100` slots whenever full. What is the total time complexity of appending `n` elements (for large `n`) and the amortized cost per append?",
        options: [
          "`O(n)` total, `O(1)` amortized",
          "`O(n log n)` total, `O(log n)` amortized",
          "`O(n)` total, `O(100)` amortized",
          "`O(n²)` total, `O(n)` amortized",
        ],
        correctOptionIndex: 3,
        answer: "`O(n²)` total, `O(n)` amortized",
        explanation:
          "Resizes occur every `100` elements, copying `100 + 200 + ... + n ≈ n² / 200 = Θ(n²)` elements total, or `Θ(n)` per append.",
        optionExplanations: [
          "Constant-step expansion breaks the geometric series needed for `O(1)` amortized cost.",
          "Arithmetic copy sums produce `n²`, not `n log n`.",
          "Big-O drops constant `100`, and copies grow linearly with current size `n`.",
          "Correct: `Θ(n²/200) = O(n²)` total and `O(n)` amortized per push.",
        ],
      },
    },
    {
      id: "su-darr-4",
      title: "Shrinking, Thrashing & Quarter-Load Rule",
      summary: [
        "- Halving capacity immediately when `size == cap / 2` triggers **thrashing**: alternating `push`/`pop` at the boundary causes an `O(n)` resize on **every** operation.",
        "- Fix: halve capacity only when **`size <= cap / 4`** (hysteresis).",
        "- After halving to `cap / 2`, the array is 50% full, guaranteeing at least `cap / 4` ops before the next resize → `O(1)` amortized.",
        "- Example: with `cap = 8`, dropping from `4 → 3` does NOT shrink; wait until `size == 2` (`8/4`) to shrink to `cap = 4`.",
      ].join("\n"),
      keyTrap: "Shrink at `25%` (`cap / 4`) — never at `50%` (`cap / 2`) — when halving capacity.",
      mcq: {
        id: "su-darr-q4",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why should a doubling dynamic array halve its capacity when `size == cap / 4` rather than when `size == cap / 2`?",
        options: [
          "To prevent `O(n)` thrashing on alternating `push`/`pop` calls at the resize boundary, preserving `O(1)` amortized cost.",
          "Because halving at `cap / 2` would discard live elements.",
          "Because `malloc` only allows freeing buffers at quarter capacity.",
          "To keep memory usage strictly equal to `size` at all times.",
        ],
        correctOptionIndex: 0,
        answer:
          "To prevent `O(n)` thrashing on alternating `push`/`pop` calls at the resize boundary, preserving `O(1)` amortized cost.",
        explanation:
          "If you double at `cap` and halve at `cap / 2`, a single `push` followed by `pop` at the boundary resizes back and forth every step (`Θ(n)` each). Waiting until `cap / 4` leaves a buffer zone of `cap / 4` operations.",
        optionExplanations: [
          "Correct: hysteresis creates slack between grow (`100%`) and shrink (`25%`) thresholds.",
          "Halving `cap` to `cap / 2` still fits all `cap / 2` live elements.",
          "Memory allocators have no knowledge of a container's logical element count.",
          "The quarter-load rule intentionally keeps up to `4×` capacity headroom to preserve amortized `O(1)`.",
        ],
      },
    },
    {
      id: "su-darr-5",
      title: "`size()` vs `capacity()`",
      summary: [
        "- `size()` is the number of **live constructed elements** currently in the dynamic array.",
        "- `capacity()` is the total allocated slots in the backing buffer before reallocation is required (`0 <= size <= capacity`).",
        "- `pop_back()` / `clear()` decreases `size()`, **not** `capacity()`.",
        "- Example: `vector<int> v; v.reserve(10); v.push_back(5);` → `size() == 1`, `capacity() == 10`.",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: `vector<int> v;
v.reserve(8);
v.push_back(1);
v.push_back(2);
v.pop_back();
cout << v.size() << " " << v.capacity();`,
        output: "1 8",
      },
      keyTrap: "Neither `pop_back()` nor `clear()` frees the backing heap buffer in `std::vector`.",
      mcq: {
        id: "su-darr-q5",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In C++, after executing `vector<int> v; v.reserve(8); v.push_back(10); v.push_back(20); v.clear();`, what are `v.size()` and `v.capacity()`?",
        options: [
          "`size = 0`, `capacity = 0`",
          "`size = 2`, `capacity = 8`",
          "`size = 0`, `capacity = 8`",
          "`size = 0`, `capacity = 4`",
        ],
        correctOptionIndex: 2,
        answer: "`size = 0`, `capacity = 8`",
        explanation:
          "`reserve(8)` allocates room for at least 8 ints. `clear()` destroys the 2 elements so `size()` becomes `0`, while keeping `capacity()` intact at `8` for reuse.",
        optionExplanations: [
          "`clear()` does NOT deallocate the backing buffer; use `shrink_to_fit()` or swap-with-empty to release memory.",
          "Ignores that `clear()` removes all live elements.",
          "Correct: `size()` drops to `0`, and `capacity()` stays `8`.",
          "`std::vector::clear()` never halves capacity.",
        ],
      },
    },
    {
      id: "su-darr-6",
      title: "Iterator & Reference Invalidation in C++ `std::vector`",
      summary: [
        "- When `push_back()` exceeds `capacity()`, elements move to a brand-new heap buffer and the old buffer is freed.",
        "- Consequently, **ALL** existing iterators, pointers, and references become **dangling** (undefined behavior on use).",
        "- If no reallocation occurs, `push_back()` keeps prior iterators/references valid (only `end()` changes); mid-array `insert`/`erase` invalidates at/after the edit point.",
        "- Example: `int* p = &v[0]; v.push_back(x);` when `size == cap` turns `*p` into use-after-free.",
      ].join("\n"),
      keyTrap: "Storing `&v[i]` before a loop of `push_back()` calls silently creates dangling pointers unless `v.reserve(finalN)` was called first.",
      mcq: {
        id: "su-darr-q6",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A C++ `std::vector<int>` has `size() == capacity() == 4`. You save `auto it = v.begin();` and `int* p = &v[2];`, then call `v.push_back(5);`. Which remain valid?",
        options: [
          "Both `it` and `p` remain valid because `push_back` only touches the end.",
          "Only `it` is invalidated; raw pointer `p` stays valid.",
          "Only `p` is invalidated; iterator `it` updates automatically.",
          "Neither `it` nor `p` — reallocation invalidates all iterators, pointers, and references.",
        ],
        correctOptionIndex: 3,
        answer:
          "Neither `it` nor `p` — reallocation invalidates all iterators, pointers, and references.",
        explanation:
          "Because `size == capacity`, `push_back(5)` allocates a new array, moves the 4 elements, and frees the old memory. Every old iterator, pointer, and reference points to freed memory.",
        optionExplanations: [
          "Only holds when `size < capacity` (no reallocation).",
          "Raw pointers point directly to old element addresses, so they dangle immediately on reallocation.",
          "Iterators do not auto-rebind when the backing buffer moves.",
          "Correct: reallocation invalidates every iterator, pointer, and reference into the vector.",
        ],
      },
    },
    {
      id: "su-darr-7",
      title: "Java `ArrayList` 1.5× Growth vs C++ `std::vector` 2×",
      summary: [
        "- Java `ArrayList` defaults to capacity `10` (allocated lazily on first `add`) and grows via `old + (old >> 1)` (**`1.5×`** integer floor).",
        "- C++ `std::vector` typically grows **`2×`** (GCC libstdc++, Clang libc++); MSVC uses **`1.5×`**.",
        "- With growth factor `r < φ ≈ 1.618`, previously freed blocks can eventually coalesce into a block large enough for a future allocation; `2×` can never reuse prior freed sum (`1+2+4+...+2^(k-1) < 2^k`).",
        "- Example: `ArrayList` capacities: `10 → 15 → 22 → 33 → 49` (`15 + (15>>1) = 15 + 7 = 22`).",
      ].join("\n"),
      keyTrap: "`old >> 1` uses **integer division** (floor), so `15 × 1.5` becomes `22`, not `23`.",
      mcq: {
        id: "su-darr-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "JDK 17 `ArrayList` grows via `newCap = oldCap + (oldCap >> 1)`. Starting from capacity `10`, what are the next three capacities after repeated growth?",
        options: [
          "`15 → 22 → 33`",
          "`15 → 23 → 35`",
          "`20 → 40 → 80`",
          "`15 → 20 → 25`",
        ],
        correctOptionIndex: 0,
        answer: "`15 → 22 → 33`",
        explanation:
          "10 + (10 >> 1) = 10 + 5 = 15. 15 + (15 >> 1) = 15 + 7 = 22. 22 + (22 >> 1) = 22 + 11 = 33.",
        optionExplanations: [
          "Correct: right-shift floor produces `15`, then `22`, then `33`.",
          "Rounds `15 × 1.5 = 22.5` up to `23` instead of truncating via `>> 1`.",
          "Uses `2×` doubling (`std::vector` GCC style), not Java `ArrayList`'s `1.5×`.",
          "Applies linear `+5` growth instead of multiplicative `1.5×`.",
        ],
      },
    },
    {
      id: "su-darr-8",
      title: "`reserve(n)` vs `resize(n)` in C++",
      summary: [
        "- `reserve(n)` only allocates raw capacity `≥ n` (never shrinks, leaves `size()` unchanged, constructs **zero** elements).",
        "- `resize(n)` changes `size()` to `n` (value-initializes new elements if `n > size`, destroys trailing elements if `n < size`).",
        "- Use `reserve(n)` before a `push_back` loop; use `resize(n)` when you need `v[0..n-1]` immediately indexable.",
        "- Example: `vector<int> v; v.reserve(5);` → `size=0, cap≥5`; `v.resize(5);` → `size=5`, `v[0..4] == 0`.",
      ].join("\n"),
      keyTrap: "Writing `v[0] = 42;` after only `v.reserve(5);` is undefined behavior because `v.size()` is still `0`.",
      mcq: {
        id: "su-darr-q8",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "After `std::vector<int> v; v.reserve(5);`, what is true about `v.size()`, `v.capacity()`, and writing `v[2] = 9;`?",
        options: [
          "`size() == 5`, `capacity() >= 5`, and `v[2] = 9;` is well-defined.",
          "`size() == 0`, `capacity() >= 5`, and `v[2] = 9;` is undefined behavior.",
          "`size() == 0`, `capacity() == 0`, and `v.reserve(5)` is a no-op.",
          "`size() == 5`, `capacity() == 5`, and elements are zero-initialized.",
        ],
        correctOptionIndex: 1,
        answer: "`size() == 0`, `capacity() >= 5`, and `v[2] = 9;` is undefined behavior.",
        explanation:
          "`reserve(5)` allocates raw backing memory without constructing objects or changing `size()`. Indexing beyond `size() - 1` (`v[2]`) is out-of-bounds UB.",
        optionExplanations: [
          "Confuses `reserve(5)` with `resize(5)`.",
          "Correct: `reserve()` raises only `capacity()`, leaving `size()` at `0`.",
          "`reserve(5)` does allocate backing memory for at least 5 elements.",
          "Again describes `resize(5)`, not `reserve(5)`.",
        ],
      },
    },
    {
      id: "su-darr-9",
      title: "Memory Overhead & Slack Ratio",
      summary: [
        "- Dynamic arrays trade unused tail slots for `O(1)` amortized appends.",
        "- Right after a **`2×`** resize, load is just above `50%` (worst-case allocated/used ratio ≈ `2.0×`, ~50% slack).",
        "- Right after a **`1.5×`** resize, load is ~`67%` (worst-case ratio ≈ `1.5×`, ~33% slack).",
        "- Example: pushing the `1,000,001`-st `int` into a full `1M`-slot doubling array allocates `2M` slots (8 MB total, ~4 MB empty).",
      ].join("\n"),
      keyTrap: "Worst-case slack immediately **after** doubling is ~50% of allocated capacity (100% of used size), not 25%.",
      mcq: {
        id: "su-darr-q9",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A `2×`-doubling dynamic array holds `2^k` elements (full). Upon inserting the `(2^k + 1)`-th element (for large `k`), approximately what percentage of the **allocated capacity** is unused?",
        options: [
          "`~0%`",
          "`~25%`",
          "`~33%`",
          "`~50%`",
        ],
        correctOptionIndex: 3,
        answer: "`~50%`",
        explanation:
          "New capacity is `2^(k+1)` and live size is `2^k + 1`. Unused fraction = `(2^(k+1) - 2^k - 1) / 2^(k+1) ≈ 2^k / 2^(k+1) = 50%`.",
        optionExplanations: [
          "Capacity just doubled, so almost half the new buffer is empty.",
          "`25%` is the minimum load threshold before shrinking, not the empty fraction after doubling.",
          "`~33%` unused (`1 - 1/1.5`) corresponds to `1.5×` growth (`ArrayList`), not `2×`.",
          "Correct: right after `2×` growth, nearly half the allocated capacity is spare slack.",
        ],
      },
    },
    {
      id: "su-darr-10",
      title: "Potential Method for Amortized Push (`Φ = 2·size - cap`)",
      summary: [
        "- Define potential `Φ = 2 × size - cap` (always `Φ ≥ 0` after the first resize since `size ≥ cap / 2`).",
        "- Normal push (`size < cap`): actual cost `1`, `ΔΦ = +2` → amortized cost `ĉ = 1 + 2 = 3`.",
        "- Resize push (`size = cap = m → cap = 2m`): actual cost `m + 1`, `ΔΦ = (2(m+1) - 2m) - (2m - m) = 2 - m` → **`ĉ = (m+1) + (2-m) = 3`**!",
        "- Example: `m = 4` resize (`size: 4→5, cap: 4→8`): `Φ: 4→2` (`ΔΦ = -2`), actual `5`, amortized `5 - 2 = 3`.",
      ].join("\n"),
      keyTrap: "Amortized cost is `actual_cost + (Φ_after - Φ_before)` — remember to subtract `Φ_before`, not add it.",
      mcq: {
        id: "su-darr-q10",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using potential `Φ = 2·size - cap`, a doubling array is full at `size = 8, cap = 8`. On pushing the 9th element (`size = 9, cap = 16`, actual cost = `8` copies + `1` write = `9`), what is the amortized cost `ĉ`?",
        options: [
          "`3`",
          "`9`",
          "`15`",
          "`1`",
        ],
        correctOptionIndex: 0,
        answer: "`3`",
        explanation:
          "`Φ_before = 2(8) - 8 = 8`. `Φ_after = 2(9) - 16 = 2`. So `ΔΦ = 2 - 8 = -6`, and `ĉ = actual + ΔΦ = 9 + (-6) = 3`.",
        optionExplanations: [
          "Correct: stored potential pays for `6` of the `9` actual ops, leaving constant amortized cost `3`.",
          "Reports the actual cost without adding `ΔΦ = -6`.",
          "Computes `9 - (-6) = 15`, flipping the sign of `ΔΦ`.",
          "Matches only the write cost without the `+2` potential deposit needed to fund future resizes.",
        ],
      },
    },
  ],

  // =========================================================================
  // 3. Prefix Sums, Difference Arrays & Kadane's Algorithm (10 units)
  // =========================================================================
  "dsa-arr-prefix-sum": [
    {
      id: "su-psum-1",
      title: "1D Prefix Sum Build & Running Total",
      summary: [
        "- Precompute cumulative sums once in **`O(n)`** time and `O(n)` space.",
        "- With 1-indexed padded array: `P[0] = 0`, `P[i + 1] = P[i] + arr[i]` for `i = 0..n-1`.",
        "- Padding `P[0] = 0` eliminates `if (L == 0)` boundary checks in range queries.",
        "- Example: `arr = [3, 1, 4, 1, 5]` → `P = [0, 3, 4, 8, 9, 14]`.",
      ].join("\n"),
      keyTrap: "A padded prefix sum array for `n` elements has length `n + 1`, starting with `P[0] = 0`.",
      mcq: {
        id: "su-psum-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given `arr = [2, 5, -1, 4, 3]`, what is the 1-indexed padded prefix sum array `P` (`P[0] = 0`, `P[i+1] = P[i] + arr[i]`)?",
        options: [
          "`[2, 7, 6, 10, 13]`",
          "`[0, 2, 7, 8, 12, 15]`",
          "`[0, 2, 7, 6, 10, 13]`",
          "`[0, 2, 5, -1, 4, 3]`",
        ],
        correctOptionIndex: 2,
        answer: "`[0, 2, 7, 6, 10, 13]`",
        explanation:
          "`P[0]=0`, `P[1]=2`, `P[2]=2+5=7`, `P[3]=7+(-1)=6`, `P[4]=6+4=10`, `P[5]=10+3=13`.",
        optionExplanations: [
          "Unpadded array of length 5 (missing leading `P[0] = 0`).",
          "Treats `-1` as `+1`, producing `7 + 1 = 8` instead of `6`.",
          "Correct: length `n + 1 = 6` with exact running sums `[0, 2, 7, 6, 10, 13]`.",
          "Copies raw elements after `0` instead of accumulating them.",
        ],
      },
    },
    {
      id: "su-psum-2",
      title: "Range Sum Query `[L, R]` in `O(1)`",
      summary: [
        "- Padded `P` (`P[0] = 0`): `sum(L..R) = P[R + 1] - P[L]` (inclusive 0-indexed `L, R`).",
        "- Unpadded `pref[i] = sum(0..i)`: `sum(L..R) = pref[R] - (L > 0 ? pref[L - 1] : 0)`.",
        "- Works identically with negative numbers and zeros in **`O(1)`** per query.",
        "- Example: `arr = [3, 1, 4, 1, 5]`, `P = [0, 3, 4, 8, 9, 14]` → `sum(1..3) = P[4] - P[1] = 9 - 3 = 6` (`1+4+1`).",
      ].join("\n"),
      keyTrap: "Using unpadded `pref[R] - pref[L]` accidentally excludes `arr[L]` itself — always subtract `pref[L - 1]`.",
      mcq: {
        id: "su-psum-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given an **unpadded** prefix sum array `pref = [4, 7, 5, 11, 16]` (where `pref[i] = sum(arr[0..i])`), what is `sum(arr[2..4])`?",
        options: [
          "`11`",
          "`12`",
          "`5`",
          "`9`",
        ],
        correctOptionIndex: 3,
        answer: "`9`",
        explanation:
          "`sum(2..4) = pref[4] - pref[1] = 16 - 7 = 9`. Check: `arr = [4, 3, -2, 6, 5]`, so `-2 + 6 + 5 = 9`.",
        optionExplanations: [
          "Computes `pref[4] - pref[2] = 16 - 5 = 11`, which wrongly drops `arr[2] = -2`.",
          "Computes `pref[4] - pref[0] = 16 - 4 = 12`, wrongly including `arr[1] = 3`.",
          "Only returns `pref[2]` instead of the range `[2..4]`.",
          "Correct: `pref[4] - pref[1] = 16 - 7 = 9`.",
        ],
      },
    },
    {
      id: "su-psum-3",
      title: "2D Prefix Sum & Inclusion-Exclusion",
      summary: [
        "- Padded 2D build: `P[r][c] = A[r-1][c-1] + P[r-1][c] + P[r][c-1] - P[r-1][c-1]` (subtracts doubly counted top-left corner).",
        "- Submatrix sum `(r1, c1)..(r2, c2)` (0-indexed inclusive) uses inclusion-exclusion to add back the doubly subtracted top-left region.",
        "- Build `O(R·C)`, query **`O(1)`**.",
        "- Example: `[[1, 2], [3, 4]]` has `P[1][1]=1, P[1][2]=3, P[2][1]=4` → `P[2][2] = 4 + 3 + 4 - 1 = 10`.",
      ].join("\n"),
      keyTrap: "When querying `(r1,c1)..(r2,c2)`, subtracting top and left strips removes `(0,0)..(r1-1,c1-1)` **twice**, so you must **add** `+ P[r1][c1]` back.",
      mcq: {
        id: "su-psum-q3",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using a 1-indexed padded 2D prefix sum matrix `P` (where `P[r][c]` sums 0-indexed rows `0..r-1` and cols `0..c-1`), which formula returns the inclusive sum of submatrix `(r1, c1)` to `(r2, c2)`?",
        options: [
          "`P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]`",
          "`P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] - P[r1][c1]`",
          "`P[r2][c2] - P[r1][c2] - P[r2][c1] + P[r1][c1]`",
          "`P[r2+1][c2+1] - P[r1+1][c2+1] - P[r2+1][c1+1] + P[r1+1][c1+1]`",
        ],
        correctOptionIndex: 0,
        answer: "`P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]`",
        explanation:
          "Subtract the strip strictly above `r1` (`P[r1][c2+1]`) and strictly left of `c1` (`P[r2+1][c1]`); add back their overlap `P[r1][c1]` that was subtracted twice.",
        optionExplanations: [
          "Correct: exact inclusion-exclusion over 1-indexed padded `P`.",
          "Subtracts the overlap a third time instead of adding it back.",
          "Excludes bottom row `r2` and right column `c2` by forgetting the `+1` offset on `r2, c2`.",
          "Excludes top row `r1` and left column `c1` because `r1+1` and `c1+1` include them in the subtracted strips.",
        ],
      },
    },
    {
      id: "su-psum-4",
      title: "Difference Array for `O(1)` Range Updates",
      summary: [
        "- Define `D[0] = arr[0]`, `D[i] = arr[i] - arr[i - 1]`. Prefix sum of `D` recovers `arr`.",
        "- To add `+v` to every element in `[L, R]`: execute `D[L] += v;` and (if `R + 1 < n`) `D[R + 1] -= v;` in **`O(1)`**!",
        "- Batch `q` range adds in `O(q)`, then reconstruct once in `O(n)` → `O(n + q)` total (vs `O(n·q)` brute force).",
        "- Example: `arr = [0,0,0,0,0]`, add `+3` on `[1, 3]` → `D = [0, 3, 0, 0, -3]` → prefix sum `[0, 3, 3, 3, 0]`.",
      ].join("\n"),
      keyTrap: "Always subtract `v` at `R + 1`, NOT at `R` — otherwise index `R` misses the update.",
      mcq: {
        id: "su-psum-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Start with `arr = [0, 0, 0, 0, 0]`. Apply three inclusive range updates using a difference array: `+5` on `[0, 2]`, `+2` on `[2, 4]`, and `-3` on `[1, 3]`. What is the reconstructed final array?",
        options: [
          "`[5, 2, 7, 2, 2]`",
          "`[5, 2, 4, -1, 2]`",
          "`[5, -3, 4, -1, 2]`",
          "`[5, 2, 4, 2, 2]`",
        ],
        correctOptionIndex: 1,
        answer: "`[5, 2, 4, -1, 2]`",
        explanation:
          "Difference array `D`: `[0,2]` adds `+5` at `0`, `-5` at `3`; `[2,4]` adds `+2` at `2`; `[1,3]` adds `-3` at `1`, `+3` at `4`. So `D = [5, -3, 2, -5, 3]`. Prefix sum = `[5, 2, 4, -1, 2]`.",
        optionExplanations: [
          "Fails to apply `-3` at indices `2` and `3`.",
          "Correct: prefix sum of `D = [5, -3, 2, -5, 3]` yields `[5, 2, 4, -1, 2]`.",
          "Reads `D[1] = -3` instead of accumulating `5 + (-3) = 2`.",
          "Forgets `-3` on index `3` (`+2 + (-3) = -1`).",
        ],
      },
    },
    {
      id: "su-psum-5",
      title: "Kadane's Algorithm (Maximum Subarray Sum)",
      summary: [
        "- Maintain `cur = max(arr[i], cur + arr[i])` (best subarray ending at `i`) and `best = max(best, cur)`.",
        "- Runs in **`O(n)`** time and **`O(1)`** space (dynamic programming compressed to 2 scalars).",
        "- Intuition: if the running prefix sum becomes negative, discarding it and restarting at `arr[i]` is always better.",
        "- Example: `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` → max sum `6` (`[4, -1, 2, 1]`).",
      ].join("\n"),
      keyTrap: "`cur` stores the best sum **ending exactly at `i`**, whereas `best` stores the global best seen across `0..i`.",
      mcq: {
        id: "su-psum-q5",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Trace Kadane's algorithm on `[3, -4, 2, 5, -1, 3, -6, 2]`. What is the maximum contiguous subarray sum?",
        options: [
          "`10`",
          "`7`",
          "`11`",
          "`9`",
        ],
        correctOptionIndex: 3,
        answer: "`9`",
        explanation:
          "`cur` sequence: `3, -1, 2, 7, 6, 9, 3, 5`. The peak is `9` from subarray `[2, 5, -1, 3]` (`2 + 5 - 1 + 3 = 9`).",
        optionExplanations: [
          "Skips the `-1` inside `[2, 5, -1, 3]`, which would be a non-contiguous subsequence.",
          "Stops at `[2, 5] = 7`, missing the beneficial `+(-1 + 3) = +2` extension.",
          "Includes `-6` and `2` wrong or drops negatives arbitrarily.",
          "Correct: `[2, 5, -1, 3]` sums to `9`.",
        ],
      },
    },
    {
      id: "su-psum-6",
      title: "Kadane's All-Negative Edge Case",
      summary: [
        "- Initializing `cur = best = 0` with `cur = max(0, cur + x)` implicitly allows the **empty subarray** (sum `0`).",
        "- For standard **non-empty** maximum subarray sum, initialize `cur = best = arr[0]` and loop from `i = 1`.",
        "- Example: on `[-5, -2, -9]`, `arr[0]` init gives `-2` (correct); `0` init wrongly gives `0`.",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: `vector<int> a = {-8, -3, -6, -2};
int cur = a[0], best = a[0];
for (size_t i = 1; i < a.size(); i++) {
  cur = max(a[i], cur + a[i]);
  best = max(best, cur);
}
cout << best;`,
        output: "-2",
      },
      keyTrap: "Using `best = 0` fails silently on all-negative inputs — always initialize with `arr[0]` (or `INT_MIN`).",
      mcq: {
        id: "su-psum-q6",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What does the buggy snippet below return when passed `a = {-8, -3, -6, -2}` (problem requires a **non-empty** subarray)?",
        codeSnippet: {
          language: "cpp",
          code: `int cur = 0, best = 0;
for (int x : a) {
  cur = max(0, cur + x);
  best = max(best, cur);
}
return best;`,
        },
        options: [
          "`0` (wrong — should be `-2`)",
          "`-2` (correct)",
          "`-8` (wrong — should be `-2`)",
          "`-19` (wrong — total sum)",
        ],
        correctOptionIndex: 0,
        answer: "`0` (wrong — should be `-2`)",
        explanation:
          "Every `cur + x` is negative, so `max(0, cur + x)` resets `cur` to `0` each time and `best` stays `0`, never reflecting the best single element `-2`.",
        optionExplanations: [
          "Correct: clamping to `0` returns the empty-subarray sum `0` instead of `-2`.",
          "Would only return `-2` if `cur` and `best` started at `a[0]` and updated via `max(x, cur + x)`.",
          "`best` is initialized to `0`, so it can never drop down to `-8`.",
          "That is the sum of all elements, not what the clamped loop produces.",
        ],
      },
    },
    {
      id: "su-psum-7",
      title: "Subarray Sum Equals K (Prefix Sum + HashMap)",
      summary: [
        "- Subarray `(i..j]` sums to `K` iff `P[j] - P[i] == K` ⟺ **`P[i] == P[j] - K`**.",
        "- Maintain a HashMap `freq` of previously seen prefix sums, **seeded with `{0: 1}`** (handles subarrays starting at index `0`).",
        "- **`O(n)`** time, `O(n)` space — and works with **negative numbers** (unlike sliding window!).",
        "- Example: `arr = [1, 2, 3], K = 3` → `P = [0, 1, 3, 6]`; hits `3 - 3 = 0` (`+1`) and `6 - 3 = 3` (`+1`) → total `2`.",
      ].join("\n"),
      keyTrap: "Update `count += freq[pref - K]` **BEFORE** incrementing `freq[pref]++`, or `K = 0` will falsely match the current index against itself!",
      mcq: {
        id: "su-psum-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For `arr = [1, -1, 1, 1, -1]` and `K = 1`, how many contiguous subarrays sum to `K`?",
        options: [
          "`5`",
          "`7`",
          "`6`",
          "`4`",
        ],
        correctOptionIndex: 1,
        answer: "`7`",
        explanation:
          "Prefix sums `P = [0, 1, 0, 1, 2, 1]`. Scanning left-to-right summing prior occurrences of `P[j] - 1`: `j=1(0→1)`, `j=2(-1→0)`, `j=3(0→2)`, `j=4(1→2)`, `j=5(0→2)`. Total = `1 + 0 + 2 + 2 + 2 = 7`.",
        optionExplanations: [
          "Misses the duplicate prefix sum `0` or `1` when seeded/counted without a frequency map (e.g., using a HashSet).",
          "Correct: `[0..0], [0..2], [0..4], [1..3], [2..2], [2..4], [3..3]` — 7 subarrays total.",
          "Often results from forgetting to seed `{0: 1}` (misses subarrays starting at index `0`) or dropping one match.",
          "Counts only non-overlapping or single-element matches.",
        ],
      },
    },
    {
      id: "su-psum-8",
      title: "Zero-Sum Subarray Detection",
      summary: [
        "- A non-empty contiguous subarray sums to `0` iff either some prefix sum equals **`0`** OR any prefix sum **repeats** (`P[i] == P[j]`, `i < j`).",
        "- Why? `sum(i+1..j) = P[j] - P[i] = 0` ⟺ `P[j] == P[i]`.",
        "- Store seen prefix sums in a HashSet (seeded with `0`) → `O(n)` time, `O(n)` space.",
        "- Example: `arr = [4, 2, -3, 1, 6]` → `P = [4, 6, 3, 4, 10]`; `4` repeats → `[2, -3, 1]` sums to `0`.",
      ].join("\n"),
      keyTrap: "Don't forget a single `0` element (`arr = [0]`) or prefix summing to `0` (`[2, -2]`) — seeding the HashSet with `0` catches both.",
      mcq: {
        id: "su-psum-q8",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For `arr = [3, 4, -2, -5, 7, -1]`, the running prefix sums `pref[0..5]` are `[3, 7, 5, 0, 7, 6]`. Which zero-sum subarrays are directly revealed?",
        options: [
          "None — `pref` has no negative values.",
          "Only `arr[0..3]` (`[3, 4, -2, -5]`).",
          "Both `arr[0..3]` (from `pref[3] = 0`) and `arr[2..4]` (`[-2, -5, 7]`, from repeated `pref = 7`).",
          "Only `arr[1..4]` (`[4, -2, -5, 7]`).",
        ],
        correctOptionIndex: 2,
        answer:
          "Both `arr[0..3]` (from `pref[3] = 0`) and `arr[2..4]` (`[-2, -5, 7]`, from repeated `pref = 7`).",
        explanation:
          "`pref[3] = 0` proves `arr[0..3]` sums to `0` (`3+4-2-5 = 0`). `pref[1] = pref[4] = 7` proves `arr[2..4]` sums to `0` (`-2-5+7 = 0`).",
        optionExplanations: [
          "Negatives are present in `arr`; prefix sums only need to hit `0` or repeat, not turn negative.",
          "Misses the repeated value `7` at indices `1` and `4`.",
          "Correct: `0` marks a zero-sum prefix, and repeated `7` marks `sum(2..4) = 0`.",
          "`arr[1..4]` sums to `4 - 2 - 5 + 7 = 4`, not `0` — the repeating index `1` itself is excluded.",
        ],
      },
    },
    {
      id: "su-psum-9",
      title: "Equilibrium / Pivot Index in `O(1)` Space",
      summary: [
        "- Index `i` is an **equilibrium (pivot) index** when `sum(0..i-1) == sum(i+1..n-1)` (element `arr[i]` itself is excluded).",
        "- Compute `total = sum(arr)` once; scan `i = 0..n-1` keeping `leftSum` and checking `leftSum == total - leftSum - arr[i]`.",
        "- Runs in **`O(n)`** time and **`O(1)`** extra space (no prefix array needed!).",
        "- Example: `[1, 7, 3, 6, 5, 6]` (`total = 28`) → at `i = 3` (`val = 6`): `left = 11`, `right = 28 - 11 - 6 = 11` ✓.",
      ].join("\n"),
      keyTrap: "Don't forget to subtract `arr[i]` when computing `rightSum = total - leftSum - arr[i]` — the pivot element is on neither side.",
      mcq: {
        id: "su-psum-q9",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the 0-based equilibrium (pivot) index of `arr = [-7, 1, 5, 2, -4, 3, 0]`?",
        options: [
          "`3`",
          "`2`",
          "`4`",
          "No equilibrium index exists",
        ],
        correctOptionIndex: 0,
        answer: "`3`",
        explanation:
          "At index `3` (`val = 2`): left sum = `-7 + 1 + 5 = -1`; right sum = `-4 + 3 + 0 = -1`. Since `left == right`, index `3` is the pivot.",
        optionExplanations: [
          "Correct: both sides of `arr[3] = 2` sum to `-1`.",
          "At index `2` (`val = 5`): left = `-6`, right = `1` (`-6 != 1`).",
          "At index `4` (`val = -4`): left = `1`, right = `3` (`1 != 3`).",
          "Index `3` satisfies the condition even though sums are negative.",
        ],
      },
    },
    {
      id: "su-psum-10",
      title: "Immutable Prefix Sum vs Mutable BIT / Segment Tree",
      summary: [
        "- Prefix sums shine on **static/immutable** arrays: `O(n)` build, **`O(1)`** range sum query.",
        "- A single point update invalidates the entire suffix → **`O(n)`** rebuild!",
        "- When updates and queries interleave, switch to a **Fenwick Tree (BIT)** or **Segment Tree**: `O(log n)` update and `O(log n)` query.",
        "- Example: `10^5` updates + `10^5` queries: prefix sum takes `~10^10` ops (TLE); BIT/SegTree takes `~1.7 × 10^6` ops.",
      ].join("\n"),
      keyTrap: "Prefix sum is only optimal when updates are absent (or batched offline before queries).",
      mcq: {
        id: "su-psum-q10",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which `(build, point-update, range-sum-query)` complexity triple matches **Prefix Sum**, **Fenwick Tree (BIT)**, and **Plain Array** respectively?",
        options: [
          "Prefix: `O(n), O(1), O(1)` | BIT: `O(n), O(log n), O(log n)` | Array: `O(1), O(1), O(n)`",
          "Prefix: `O(n), O(n), O(1)` | BIT: `O(n log n), O(1), O(log n)` | Array: `O(n), O(1), O(n)`",
          "Prefix: `O(n), O(n), O(1)` | BIT: `O(n), O(n), O(log n)` | Array: `O(1), O(1), O(n)`",
          "Prefix: `O(n), O(n), O(1)` | BIT: `O(n), O(log n), O(log n)` | Array: `O(1), O(1), O(n)`",
        ],
        correctOptionIndex: 3,
        answer:
          "Prefix: `O(n), O(n), O(1)` | BIT: `O(n), O(log n), O(log n)` | Array: `O(1), O(1), O(n)`",
        explanation:
          "Prefix sum pays `O(n)` to rebuild suffixes on update for `O(1)` queries; BIT balances both update and query at `O(log n)` (with `O(n)` linear build); plain array writes in `O(1)` and scans in `O(n)`.",
        optionExplanations: [
          "Prefix sum cannot handle arbitrary point updates in `O(1)`.",
          "BIT point update is `O(log n)`, not `O(1)`.",
          "BIT point update is `O(log n)`, not `O(n)`.",
          "Correct: exact trade-off between static prefix sum, dynamic BIT, and raw array.",
        ],
      },
    },
  ],

  // =========================================================================
  // 4. Sliding Window & Two Pointers (10 units)
  // =========================================================================
  "dsa-arr-sliding-window": [
    {
      id: "su-swin-1",
      title: "Fixed-Size Window Max / Average Sum",
      summary: [
        "- For a fixed window of size `k`, compute the first sum (`0..k-1`), then slide by `sum += arr[i] - arr[i - k]`.",
        "- Avoids recomputing overlapping `k - 1` elements → **`O(n)`** time, `O(1)` space (vs `O(n·k)` brute force).",
        "- Example: `arr = [2, 1, 5, 1, 3, 2], k = 3` → sums `8 → 7 → 9 → 6`, max = `9`.",
      ].join("\n"),
      keyTrap: "Always subtract `arr[i - k]` (the outgoing element), not `arr[i - k + 1]` (which is still inside the window).",
      mcq: {
        id: "su-swin-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given `arr = [4, -1, 2, 7, -3, 5, 1]` and fixed window size `k = 3`, what is the **maximum** sum of any contiguous window of length `3`?",
        options: [
          "`8`",
          "`12`",
          "`10`",
          "`9`",
        ],
        correctOptionIndex: 3,
        answer: "`9`",
        explanation:
          "Window sums: `[4,-1,2]=5`, `[-1,2,7]=8`, `[2,7,-3]=6`, `[7,-3,5]=9`, `[-3,5,1]=3`. Maximum is `9`.",
        optionExplanations: [
          "Finds `[-1, 2, 7] = 8` and misses `[7, -3, 5] = 9`.",
          "Drops `-3` to get `7 + 5 = 12` (not a contiguous length-3 window).",
          "Overcounts an element; no contiguous triple sums to `10`.",
          "Correct: `[7, -3, 5]` has sum `9`.",
        ],
      },
    },
    {
      id: "su-swin-2",
      title: "Variable-Size Window (Expand / Shrink)",
      summary: [
        "- Expand `right` to grow the window and satisfy/explore a condition; advance `left` in a `while` loop to shrink/restore validity.",
        "- Valid when expanding monotonically moves the metric one way and shrinking moves it the opposite way (e.g., all-positive sums, distinct-char counts).",
        "- Example: smallest subarray with sum `≥ 7` in `[2, 3, 1, 2, 4, 3]` → `[4, 3]` (length `2`).",
      ].join("\n"),
      keyTrap: "Record the candidate minimum **inside** the `while (sum >= target)` loop before subtracting `arr[left++]`, not after.",
      mcq: {
        id: "su-swin-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the all-positive array `[2, 1, 5, 2, 3, 2]`, what is the **shortest** contiguous subarray length whose sum is `≥ 10`?",
        options: [
          "`3`",
          "`4`",
          "`2`",
          "`5`",
        ],
        correctOptionIndex: 0,
        answer: "`3`",
        explanation:
          "Window hits `10` at `[2,1,5,2]` (len `4`), shrinks to `[1,5,2]=8`. Adding `3` gives `[1,5,2,3]=11` (len `4`), shrinks to `[5,2,3]=10` (len `3`), then `[2,3]=5`, `[2,3,2]=7`. Minimum length = `3`.",
        optionExplanations: [
          "Correct: `[5, 2, 3]` sums to `10` with length `3`.",
          "Stops at the first valid window `[2, 1, 5, 2]` (len `4`) without shrinking further.",
          "No 2 adjacent elements sum to `10` (max pair is `5 + 2 = 7`).",
          "Too long; `[5, 2, 3]` already hits `10`.",
        ],
      },
    },
    {
      id: "su-swin-3",
      title: "Why Negative Numbers Break Variable Sliding Window",
      summary: [
        "- Variable sliding window relies on **monotonicity**: expanding `right` increases sum, shrinking `left` decreases sum.",
        "- With negative numbers, adding an element can **decrease** the sum and removing one can **increase** it — early shrinking can skip optimal subarrays.",
        "- Fix: use **prefix sum + HashMap** (exact sum `K`) or **prefix sum + monotonic deque** (shortest subarray sum `≥ K`).",
        "- Example: `arr = [2, -1, 2], K = 3` requires the whole array; negative `-1` breaks greedy shrink decisions.",
      ].join("\n"),
      keyTrap: "Fixed-size window sums (`k` elements) still work fine with negatives — only **variable-size** sum windows break.",
      mcq: {
        id: "su-swin-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does the standard variable-size sliding window fail to find the shortest subarray with sum `≥ K` when negative integers are allowed?",
        options: [
          "Negative numbers make `arr[right]` lookups take `O(n)` time.",
          "Adding/removing elements no longer changes the window sum monotonically, so shrinking can discard valid optimal subarrays.",
          "Two pointers cannot increment past index `0` if values are negative.",
          "Sum overflow always occurs with negative numbers.",
        ],
        correctOptionIndex: 1,
        answer:
          "Adding/removing elements no longer changes the window sum monotonically, so shrinking can discard valid optimal subarrays.",
        explanation:
          "If a prefix contains negative numbers, removing a negative increases the sum and keeping a positive-then-negative dip might still precede a huge positive later. Monotonicity fails, requiring prefix sums + monotonic deque.",
        optionExplanations: [
          "Array indexing is always `O(1)` regardless of sign.",
          "Correct: non-monotonic sums invalidate the greedy shrink invariant.",
          "Pointer movement depends on indices, not element signs.",
          "Overflow is unrelated to the algorithmic invariant failure.",
        ],
      },
    },
    {
      id: "su-swin-4",
      title: "Two Pointers from Opposite Ends",
      summary: [
        "- Place `l = 0, r = n - 1` and move inward monotonically in **`O(n)`** time and **`O(1)`** space.",
        "- Works for **palindrome checks** and **sorted Two Sum** (`sum > target → r--`, `sum < target → l++`).",
        "- Example: sorted `[1, 3, 4, 7, 11]`, target `10`: `1+11=12 → r--`; `1+7=8 → l++`; `3+7=10 ✓`.",
      ].join("\n"),
      keyTrap: "Opposite-end Two Sum requires a **sorted** array; sorting first changes indices and costs `O(n log n)` (use a HashMap for unsorted `O(n)`).",
      mcq: {
        id: "su-swin-q4",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using opposite-end two pointers (`l = 0, r = 5`) on sorted `[2, 4, 6, 8, 11, 15]` to find pair sum `14`, how many pair-sum comparisons are performed (including the matching pair)?",
        options: [
          "`3`",
          "`4`",
          "`5`",
          "`6`",
        ],
        correctOptionIndex: 2,
        answer: "`5`",
        explanation:
          "Trace: (1) `2+15=17 > 14 → r--`, (2) `2+11=13 < 14 → l++`, (3) `4+11=15 > 14 → r--`, (4) `4+8=12 < 14 → l++`, (5) `6+8=14 ✓`. Total = `5` comparisons.",
        optionExplanations: [
          "Skips two intermediate pointer moves.",
          "Common off-by-one forgetting to count the final matching comparison `6 + 8 = 14`.",
          "Correct: 4 adjustments followed by the matching comparison at `(l=2, r=3)`.",
          "There are only 6 elements; pointers meet after at most 5 steps.",
        ],
      },
    },
    {
      id: "su-swin-5",
      title: "Slow-Fast In-Place Deduplication",
      summary: [
        "- On a **sorted** array, `slow` tracks the last unique element written; `fast` scans from `1..n-1`.",
        "- Whenever `arr[fast] != arr[slow]`, copy `arr[++slow] = arr[fast]`.",
        "- Returns unique count **`slow + 1`** in **`O(n)`** time and **`O(1)`** space.",
        "- Example: `[1, 1, 2, 2, 2, 3]` → prefix `[1, 2, 3]`, returns `3`.",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: `int dedup(vector<int>& a) {
  int slow = 0;
  for (int fast = 1; fast < (int)a.size(); fast++)
    if (a[fast] != a[slow]) a[++slow] = a[fast];
  return slow + 1;
}`,
        output: "dedup({1,1,2,2,3}) -> 3 (prefix: {1,2,3})",
      },
      keyTrap: "Always guard `if (a.empty()) return 0;` — otherwise `slow + 1` wrongly returns `1` for an empty array.",
      mcq: {
        id: "su-swin-q5",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Calling `dedup` (above) on `a = {0, 0, 1, 1, 1, 2, 3, 3}` returns what length, and what is the resulting prefix `a[0..len-1]`?",
        options: [
          "Returns `4`, prefix `{0, 1, 2, 3}`",
          "Returns `3`, prefix `{0, 1, 2}`",
          "Returns `4`, prefix `{0, 0, 1, 2}`",
          "Returns `5`, prefix `{0, 1, 2, 3, 3}`",
        ],
        correctOptionIndex: 0,
        answer: "Returns `4`, prefix `{0, 1, 2, 3}`",
        explanation:
          "`slow` starts at `0` (`0`), advances to `1` (`1`), `2` (`2`), and `3` (`3`). Function returns `slow + 1 = 4` with unique prefix `{0, 1, 2, 3}`.",
        optionExplanations: [
          "Correct: four unique values written in order into indices `0..3`.",
          "Returns `slow` (`3`) instead of `slow + 1` (`4`).",
          "Fails to advance `slow` past the duplicate `0`.",
          "Counts the trailing duplicate `3` as unique.",
        ],
      },
    },
    {
      id: "su-swin-6",
      title: "Subarray Count vs Subsequence Count",
      summary: [
        "- **Subarray** (contiguous slice): **`n(n + 1) / 2`** non-empty subarrays (`+1` if counting empty).",
        "- **Subsequence** (preserves order, gaps allowed): **`2^n`** total (`2^n - 1` non-empty).",
        "- Example: `[a, b, c]` (`n = 3`) has `6` non-empty subarrays vs `7` non-empty subsequences (extra one is `[a, c]`).",
      ].join("\n"),
      keyTrap: "Read carefully whether the exam says **subarray** (contiguous) vs **subsequence** (can skip), and non-empty vs including empty.",
      mcq: {
        id: "su-swin-q6",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An array contains `n = 5` distinct elements. How many **non-empty subarrays** and **non-empty subsequences** does it have?",
        options: [
          "`15` subarrays, `32` subsequences",
          "`15` subarrays, `31` subsequences",
          "`10` subarrays, `31` subsequences",
          "`25` subarrays, `31` subsequences",
        ],
        correctOptionIndex: 1,
        answer: "`15` subarrays, `31` subsequences",
        explanation:
          "Non-empty subarrays = `5 × 6 / 2 = 15`. Non-empty subsequences = `2⁵ - 1 = 31`.",
        optionExplanations: [
          "Includes the empty subsequence (`2⁵ = 32`) instead of non-empty (`31`).",
          "Correct: `n(n+1)/2 = 15` and `2^n - 1 = 31`.",
          "Computes `C(5, 2) = 10`, omitting the `5` single-element subarrays.",
          "Uses `n² = 25` instead of `n(n+1)/2 = 15`.",
        ],
      },
    },
    {
      id: "su-swin-7",
      title: "3-Reversal In-Place Array Rotation",
      summary: [
        "- Always normalize **`k = k % n`** first (if `n > 0`).",
        "- **Right-rotate** by `k`: reverse `[0..n-1]`, then `[0..k-1]`, then `[k..n-1]` → **`O(n)`** time, **`O(1)`** space!",
        "- **Left-rotate** by `k`: reverse `[0..k-1]`, then `[k..n-1]`, then `[0..n-1]`.",
        "- Example: right-rotate `[1, 2, 3, 4, 5]` by `k = 2`: `[5,4,3,2,1] → [4,5,3,2,1] → [4,5,1,2,3]`.",
      ].join("\n"),
      keyTrap: "Right-rotation reverses the **whole array first**; left-rotation reverses the **whole array last**.",
      mcq: {
        id: "su-swin-q7",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the result of **right-rotating** `[10, 20, 30, 40, 50, 60]` by `k = 8` positions using the 3-reversal algorithm?",
        options: [
          "`[30, 40, 50, 60, 10, 20]`",
          "`[60, 50, 10, 20, 30, 40]`",
          "`[50, 60, 10, 20, 30, 40]`",
          "`[40, 50, 60, 10, 20, 30]`",
        ],
        correctOptionIndex: 2,
        answer: "`[50, 60, 10, 20, 30, 40]`",
        explanation:
          "Effective `k = 8 % 6 = 2`. Reverse all → `[60,50,40,30,20,10]`; reverse `[0..1]` → `[50,60,40,30,20,10]`; reverse `[2..5]` → `[50,60,10,20,30,40]`.",
        optionExplanations: [
          "That is a **left** rotation by `2`, not a right rotation.",
          "Skips the second reversal step `[0..k-1]`, leaving `60, 50` reversed.",
          "Correct: last 2 elements wrap to the front preserving order (`[50, 60]`).",
          "Rotates right by `3` instead of `8 % 6 = 2`.",
        ],
      },
    },
    {
      id: "su-swin-8",
      title: "Dutch National Flag (3-Way Partition)",
      summary: [
        "- Partitions `{0, 1, 2}` in **one pass** (`O(n)` time, `O(1)` space) using `low = 0, mid = 0, high = n - 1`.",
        "- Rules while `mid <= high`: `0 → swap(a[low++], a[mid++])`; `1 → mid++`; `2 → swap(a[mid], a[high--])`.",
        "- Invariant: `[0..low-1]` are `0`s, `[low..mid-1]` are `1`s, `[mid..high]` unknown, `[high+1..n-1]` are `2`s.",
        "- Example: `[2, 0, 1]` → swap(0,2): `[1,0,2], h=1` → `mid=1` → swap(0,1): `[0,1,2]`.",
      ].join("\n"),
      keyTrap: "When `a[mid] == 2`, do **NOT** increment `mid` — the value swapped in from `high` has never been examined.",
      mcq: {
        id: "su-swin-q8",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the Dutch National Flag algorithm (`while (mid <= high)`), why is `mid` NOT incremented after swapping `a[mid]` (`== 2`) with `a[high--]`?",
        options: [
          "Because `a[high]` is guaranteed to be `2`, so `mid` must stay put to swap it again.",
          "Because `high` only moves right on the next step.",
          "Because incrementing `mid` would skip checking `a[low]`.",
          "Because the element swapped in from `high` is unexamined (it could be `0`, `1`, or `2`) and must be classified next.",
        ],
        correctOptionIndex: 3,
        answer:
          "Because the element swapped in from `high` is unexamined (it could be `0`, `1`, or `2`) and must be classified next.",
        explanation:
          "Everything in `[0..mid-1]` is already processed (so swapping with `low` only brings back a known `1`), whereas `high` sits inside the unknown region `[mid..high]`, so the new `a[mid]` must be inspected.",
        optionExplanations: [
          "`a[high]` sits in the unknown region and could be `0`, `1`, or `2` — not guaranteed to be `2`.",
          "`high` decrements (moves left), never right.",
          "`a[low]` is already in the known `1` region when `low < mid`, so it isn't the reason.",
          "Correct: incrementing `mid` could leave a swapped-in `0` or `2` stuck in the `1` zone.",
        ],
      },
    },
    {
      id: "su-swin-9",
      title: "Boyer-Moore Majority Vote Algorithm",
      summary: [
        "- Finds any element occurring **`> ⌊n/2⌋`** times in **`O(n)`** time and **`O(1)`** space.",
        "- Phase 1 cancels pairs of distinct values: if `count == 0`, pick `cand = x`; increment on match, decrement on mismatch.",
        "- Phase 2 **must** recount `cand` if a majority is not guaranteed to exist!",
        "- Example: `[2, 2, 1, 1, 2]` → `(2,1)` cancel, `(2,1)` cancel, `2` survives (count `3 > 2`).",
      ].join("\n"),
      keyTrap: "Phase 1 always outputs **some** candidate even when no majority exists — skipping Phase 2 yields false positives.",
      mcq: {
        id: "su-swin-q9",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What candidate does Phase 1 of Boyer-Moore Majority Vote produce on `[1, 2, 3, 2, 3]`, and is it a valid majority element (`> n/2`)?",
        options: [
          "Candidate `2`; valid majority",
          "Candidate `3`; valid majority",
          "Candidate `3`; NOT a majority (Phase 2 rejects it)",
          "No candidate (`count = 0` at end)",
        ],
        correctOptionIndex: 2,
        answer: "Candidate `3`; NOT a majority (Phase 2 rejects it)",
        explanation:
          "Trace: `1 → (cand=1, c=1)`, `2 → (c=0)`, `3 → (cand=3, c=1)`, `2 → (c=0)`, `3 → (cand=3, c=1)`. Phase 2 counts `3` only twice (`2 <= 5/2`), so there is no majority element.",
        optionExplanations: [
          "`2` is canceled out at the last step; final candidate is `3`.",
          "Occurrences of `3` equal `2`, which is not strictly greater than `⌊5/2⌋ = 2`.",
          "Correct: Phase 1 returns `3` with `c = 1`, which Phase 2 rejects.",
          "Final element `3` resets `count` from `0` to `1`.",
        ],
      },
    },
    {
      id: "su-swin-10",
      title: "Why Nested Sliding-Window Loops Are Still `O(n)`",
      summary: [
        "- A `while` inside a `for` loop looks like `O(n²)`, **but** neither `right` nor `left` ever moves backward.",
        "- Each index `0..n-1` is added once by `right` and removed at most once by `left`.",
        "- Total pointer advances across the entire execution ≤ **`2n`**, proving **`O(n)`** amortized/total time.",
        "- Example: for `n = 10`, the inner `while` may jump 5 steps on one iteration, leaving at most 5 steps for the rest of the run.",
      ].join("\n"),
      keyTrap: "Resetting `left = 0` inside the `for` loop breaks monotonicity and turns the algorithm back into `O(n²)`.",
      mcq: {
        id: "su-swin-q10",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A variable sliding window runs `for (right = 0; right < 1000; right++)` containing `while (left <= right && sum > K) sum -= a[left++];`. What is the maximum total number of times the `while` **body** executes across the entire run?",
        options: [
          "`500,000`",
          "`1,000`",
          "`1,000,000`",
          "`2,000`",
        ],
        correctOptionIndex: 1,
        answer: "`1,000`",
        explanation:
          "Every execution of the `while` body increments `left` by `1`. Since `left` starts at `0`, never decreases, and cannot exceed `right + 1 <= 1000`, the body executes at most `1,000` times total.",
        optionExplanations: [
          "Assumes `left` resets to `0` on every `right` iteration (`n(n+1)/2`).",
          "Correct: `left` advances monotonically from `0` to at most `1000`.",
          "Confuses single-run amortized bound (`O(n)`) with naive nested-loop bound (`n²`).",
          "`2,000` bounds combined `right` + `left` increments, not the `while` body alone.",
        ],
      },
    },
  ],

  // =========================================================================
  // 5. Singly, Doubly & Circular Linked Lists (10 units)
  // =========================================================================
  "dsa-ll-intro": [
    {
      id: "su-ll-1",
      title: "Singly LL Node Layout & Memory Overhead",
      summary: [
        "- Each node stores `data` plus a `next` pointer to another heap-allocated node (no contiguous requirement).",
        "- On a 64-bit platform (8-byte pointers, 8-byte struct alignment), `struct Node { int val; Node* next; };` suffers **4 bytes of padding** → **`16` bytes/node**!",
        "- That is `4×` larger than an `int[]` (4 bytes/element), excluding heap allocator headers.",
        "- Example: `100` `int`s need `400` B in an array vs `1,600` B of node structs in a 64-bit singly LL.",
      ].join("\n"),
      keyTrap: "`sizeof(Node)` is `16` bytes on 64-bit (not `4 + 8 = 12`) due to 8-byte struct alignment padding.",
      mcq: {
        id: "su-ll-q1",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On a 64-bit system (`sizeof(int) = 4`, `sizeof(void*) = 8`, 8-byte alignment), what is `sizeof(struct Node)` for `struct Node { int data; struct Node* next; };`?",
        options: [
          "`16` bytes",
          "`12` bytes",
          "`8` bytes",
          "`24` bytes",
        ],
        correctOptionIndex: 0,
        answer: "`16` bytes",
        explanation:
          "`data` takes bytes `0..3`, followed by `4` bytes of alignment padding (`4..7`) so the 8-byte pointer `next` aligns at byte `8..15`. Total = `16` bytes.",
        optionExplanations: [
          "Correct: `4` (int) + `4` (padding) + `8` (pointer) = `16` bytes.",
          "Ignores 8-byte alignment padding before the `next` pointer.",
          "`8` bytes holds only the pointer alone.",
          "`24` bytes is the size of a **doubly** linked list node (`prev` + `data` + padding + `next`).",
        ],
      },
    },
    {
      id: "su-ll-2",
      title: "Head/Tail Insert `O(1)` vs Delete-Tail `O(n)`",
      summary: [
        "- With both `head` and `tail` pointers: `insertHead`, `deleteHead`, and `insertTail` are all **`O(1)`**.",
        "- **`deleteTail` in a singly LL is still `O(n)`**, even with a `tail` pointer!",
        "- Why? You must locate the **second-to-last** node (`prev->next == tail`) to update `prev->next = NULL` and `tail = prev`.",
        "- Example: `10 → 20 → 30 → NULL` (`tail = 30`): deleting `30` requires walking from `10` to `20`.",
      ].join("\n"),
      keyTrap: "Having a `tail` pointer speeds up **insert-at-tail** to `O(1)`, NOT **delete-at-tail** in a singly LL.",
      mcq: {
        id: "su-ll-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A singly linked list maintains **both** `head` and `tail` pointers. Which operation still takes **`O(n)`** worst-case time?",
        options: [
          "Insert at head",
          "Insert at tail",
          "Delete at tail",
          "Delete at head",
        ],
        correctOptionIndex: 2,
        answer: "Delete at tail",
        explanation:
          "Singly linked nodes lack a `prev` pointer, so after freeing `tail` you must traverse from `head` to find the predecessor node and set its `next = NULL`.",
        optionExplanations: [
          "`newNode->next = head; head = newNode;` runs in `O(1)`.",
          "`tail->next = newNode; tail = newNode;` runs in `O(1)`.",
          "Correct: finding the node immediately before `tail` requires an `O(n)` scan.",
          "`head = head->next;` runs in `O(1)`.",
        ],
      },
    },
    {
      id: "su-ll-3",
      title: "Insert / Delete at Position `k`",
      summary: [
        "- Reaching node `k - 1` takes **`O(k)`** (`O(n)` worst-case); rewiring pointers takes **`O(1)`**.",
        "- **Insert order**: set `newNode->next = prev->next;` **FIRST**, then `prev->next = newNode;`.",
        "- Example: insert `25` after `20` in `10 → 20 → 30`: link `25 → 30`, then `20 → 25`.",
      ].join("\n"),
      codeSnippet: {
        language: "c",
        code: `// Insert node x right after prev:
x->next = prev->next; // step 1: preserve suffix
prev->next = x;       // step 2: attach x`,
      },
      keyTrap: "Swapping step 1 and step 2 overwrites `prev->next` before saving it, creating a self-loop on `x`.",
      mcq: {
        id: "su-ll-q3",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A programmer inserts node `x` after `prev` by accidentally swapping the two lines to `prev->next = x; x->next = prev->next;`. What happens?",
        options: [
          "The insertion still works identically.",
          "`x->next` points to `x` itself (a 1-node self-loop), and all nodes originally after `prev` are orphaned/lost.",
          "A compile-time pointer type error occurs.",
          "`prev` is deleted from the list.",
        ],
        correctOptionIndex: 1,
        answer:
          "`x->next` points to `x` itself (a 1-node self-loop), and all nodes originally after `prev` are orphaned/lost.",
        explanation:
          "Line 1 replaces `prev->next` with `x`. Line 2 then reads the overwritten `prev->next` (which is `x`) and assigns `x->next = x`, losing the entire rest of the list.",
        optionExplanations: [
          "Pointer assignment order is critical because `prev->next` is mutated on line 1.",
          "Correct: creates a self-cycle `prev → x → x ...` and leaks the tail.",
          "Both sides are `Node*`, so C/C++/Java compiles it with no warning.",
          "`prev` itself remains linked from its predecessor.",
        ],
      },
    },
    {
      id: "su-ll-4",
      title: "Doubly Linked List & `O(1)` Deletion",
      summary: [
        "- Each node holds `prev`, `data`, and `next` (64-bit `int` node = `24` bytes with alignment).",
        "- Given a direct pointer to an interior node `X`, unlinking takes **`O(1)`** with just **2 pointer updates**: `X->prev->next = X->next;` and `X->next->prev = X->prev;`.",
        "- Enables `O(1)` delete-tail and backward traversal (used in LRU caches, browser history, undo stacks).",
        "- Example: unlinking `B` in `A ↔ B ↔ C` updates `A.next = C` and `C.prev = A`.",
      ].join("\n"),
      keyTrap: "Deleting an interior DLL node takes **2** link edits; inserting a new interior DLL node takes **4** link edits.",
      mcq: {
        id: "su-ll-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given a direct pointer `X` to an **interior** (non-head, non-tail) node in a doubly linked list, how many pointer-field assignments unlink `X` from the list (excluding `free(X)`)?",
        options: [
          "`1`",
          "`4`",
          "`3`",
          "`2`",
        ],
        correctOptionIndex: 3,
        answer: "`2`",
        explanation:
          "Only `X->prev->next = X->next` and `X->next->prev = X->prev` are required (2 pointer writes).",
        optionExplanations: [
          "One write leaves either the forward or backward link dangling at `X`.",
          "`4` assignments are needed to **insert** a new node between two existing nodes, not unlink one.",
          "No third link points to an interior node.",
          "Correct: redirect the predecessor's `next` and successor's `prev`.",
        ],
      },
    },
    {
      id: "su-ll-5",
      title: "Circular Singly LL & Traversal Stop Condition",
      summary: [
        "- The tail node's `next` points back to `head` instead of `NULL`.",
        "- Keeping a single **`tail`** pointer gives **`O(1)`** insert at both head (`tail->next`) AND tail (plus `O(1)` delete-head)!",
        "- Traverse with `if (!head) return; do { visit(c); c = c->next; } while (c != head);`.",
        "- Example: `A → B → C → A` (`tail = C`): `head` is directly reachable via `tail->next` (`A`).",
      ].join("\n"),
      keyTrap: "Starting `c = head` and looping `while (c != head)` exits immediately on iteration 0 and visits zero nodes.",
      mcq: {
        id: "su-ll-q5",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On a non-empty circular singly linked list (`head = A → B → C → A`), what does `Node* c = head; while (c != head) { print(c->val); c = c->next; }` print?",
        options: [
          "`A B C`",
          "Infinite loop printing `A B C A B C ...`",
          "Nothing (0 iterations)",
          "`A`",
        ],
        correctOptionIndex: 2,
        answer: "Nothing (0 iterations)",
        explanation:
          "`c` equals `head` before entering the `while` loop, so `c != head` is immediately `false` and the body never executes. Use a `do { ... } while (c != head);` loop.",
        optionExplanations: [
          "That is the output of the fixed `do ... while` loop.",
          "Would happen if the stop condition wrongly checked `c != NULL`.",
          "Correct: entry-controlled `while (c != head)` fails immediately when `c = head`.",
          "The loop never executes even once.",
        ],
      },
    },
    {
      id: "su-ll-6",
      title: "Circular Doubly Linked List (CDLL)",
      summary: [
        "- `head->prev == tail` and `tail->next == head` — forms a bidirectional ring.",
        "- Using just **one** external pointer (`head`), all four end operations (`insertHead`, `deleteHead`, `insertTail`, `deleteTail`) run in **`O(1)`**!",
        "- With a dummy sentinel `S`, an empty list is `S->next = S; S->prev = S;` — **zero** `NULL` edge cases.",
        "- Example: single node `X` in sentinel CDLL: `S ↔ X ↔ S`.",
      ].join("\n"),
      keyTrap: "A circular **singly** LL with one pointer still has `O(n)` delete-tail — only circular **doubly** achieves `O(1)` for all four end ops with one pointer.",
      mcq: {
        id: "su-ll-q6",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which linked list variant supports `O(1)` **insert-head, delete-head, insert-tail, AND delete-tail** while maintaining only a **single** external pointer?",
        options: [
          "Circular doubly linked list",
          "Circular singly linked list",
          "Standard singly linked list",
          "Standard doubly linked list (`head` pointer only)",
        ],
        correctOptionIndex: 0,
        answer: "Circular doubly linked list",
        explanation:
          "With `head` alone, `tail` is `head->prev` and the node before `tail` is `tail->prev` — both reached in `O(1)` — so all four end operations run in `O(1)`.",
        optionExplanations: [
          "Correct: `head->prev` gives instant `O(1)` access to `tail` and `tail->prev`.",
          "Delete-tail still requires scanning `O(n)` to find the node before `tail`.",
          "Both insert-tail and delete-tail take `O(n)` with `head` alone.",
          "Without a `tail` pointer, finding the tail takes `O(n)`.",
        ],
      },
    },
    {
      id: "su-ll-7",
      title: "Array vs Linked List Trade-Off Table",
      summary: [
        "- **Random access**: Array `O(1)` vs LL `O(n)`. **Insert/delete at head**: Array `O(n)` shift vs LL `O(1)` rewire.",
        "- **Insert/delete at known interior node**: Array `O(n)` vs LL `O(1)` (after reaching it).",
        "- **Memory overhead**: Array `0` extra pointers vs LL `1` (singly) or `2` (doubly) pointers per element.",
        "- Example: static lookup table → array; splice-heavy LRU cache → doubly LL (+ HashMap).",
      ].join("\n"),
      keyTrap: "Inserting at index `k` in a LL is still `O(n)` total if you have to **traverse** from `head` to reach `k` first.",
      mcq: {
        id: "su-ll-q7",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Compare a contiguous array vs a singly linked list (`head` pointer only). Which summary row is completely accurate?",
        options: [
          "Access `i`: `O(1)` vs `O(log n)` | Insert head: `O(n)` vs `O(1)` | Pointer/item: `0` vs `1`",
          "Access `i`: `O(1)` vs `O(n)` | Insert head: `O(1)` vs `O(1)` | Pointer/item: `0` vs `1`",
          "Access `i`: `O(1)` vs `O(n)` | Insert head: `O(n)` vs `O(1)` | Pointer/item: `1` vs `1`",
          "Access `i`: `O(1)` vs `O(n)` | Insert head: `O(n)` vs `O(1)` | Pointer/item: `0` vs `1`",
        ],
        correctOptionIndex: 3,
        answer:
          "Access `i`: `O(1)` vs `O(n)` | Insert head: `O(n)` vs `O(1)` | Pointer/item: `0` vs `1`",
        explanation:
          "Arrays provide `O(1)` indexing with zero per-element pointer overhead, but head insert shifts `n` elements (`O(n)`). Singly LLs insert at head in `O(1)` using 1 `next` pointer per node, with `O(n)` positional access.",
        optionExplanations: [
          "Linked list indexing is `O(n)`, not `O(log n)`.",
          "Array insert-at-head shifts all elements (`O(n)`), not `O(1)`.",
          "Contiguous arrays store zero per-element pointers.",
          "Correct: exact array vs singly LL complexity and space trade-off.",
        ],
      },
    },
    {
      id: "su-ll-8",
      title: "Why Binary Search Fails on Linked Lists (`O(n)`)",
      summary: [
        "- Even when a linked list is **sorted**, finding the middle node requires walking `n / 2` pointers (`O(n)`).",
        "- Total work across binary search halvings: `n/2 + n/4 + n/8 + ... = n` → **`O(n)`** (strictly slower than linear scan in practice!).",
        "- To get `O(log n)` sorted search with linked nodes, add express lanes → **Skip List** or **Balanced BST**.",
        "- Example: `n = 1024` takes ~1 linear pass (1024 hops) vs ~1023 midpoint hops + extra comparisons + worse cache behavior.",
      ].join("\n"),
      keyTrap: "Binary search is `O(log n)` **only** when midpoint lookup is `O(1)` (arrays); on linked lists it is `O(n)`.",
      mcq: {
        id: "su-ll-q8",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the worst-case time complexity of performing **binary search** on a **sorted** singly linked list of length `n`?",
        options: [
          "`O(log n)`",
          "`O(n)`",
          "`O(n log n)`",
          "`O(√n)`",
        ],
        correctOptionIndex: 1,
        answer: "`O(n)`",
        explanation:
          "Number of comparisons is `O(log n)`, **but** locating each midpoint costs `n/2, n/4, n/8, ...`, summing to `Θ(n)` pointer traversals.",
        optionExplanations: [
          "Only true for random-access structures like sorted arrays (or balanced BSTs / skip lists).",
          "Correct: the geometric series `n/2 + n/4 + ...` converges to `n` (`O(n)`).",
          "Finding the middle costs `n/2`, then `n/4`, `n/8`, etc. — summing to `O(n)`, NOT `O(n log n)`.",
          "`O(√n)` applies to jump search on an array, not binary search on a list.",
        ],
      },
    },
    {
      id: "su-ll-9",
      title: "Dummy / Sentinel Head Node Pattern",
      summary: [
        "- Attach a temporary placeholder `dummy` node with `dummy.next = head` before manipulating the list.",
        "- Every real node — including `head` — now has a predecessor, eliminating `if (head == NULL)` / special-head branches.",
        "- Always return **`dummy.next`** (never the original `head`, which may have been deleted or reordered!).",
        "- Example: deleting `1` from `dummy → 1 → 2` simply sets `dummy.next = 2` and returns `dummy.next`.",
      ].join("\n"),
      keyTrap: "Returning `head` instead of `dummy.next` drops any deletion/swap that changed the first real node.",
      mcq: {
        id: "su-ll-q9",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A function removes all nodes with value `val` using `Node dummy{0, head}; Node* prev = &dummy; ...` and returns the new list head. On `1 → 1 → 2` with `val = 1`, what MUST it return?",
        options: [
          "`dummy.next` (node `2`)",
          "Original `head` (deleted node `1`)",
          "`&dummy` (node `0`)",
          "`NULL`",
        ],
        correctOptionIndex: 0,
        answer: "`dummy.next` (node `2`)",
        explanation:
          "Both `1` nodes are unlinked via `prev->next = prev->next->next`, updating `dummy.next` to point to node `2`. Returning `dummy.next` gives the true new head.",
        optionExplanations: [
          "Correct: `dummy.next` always points to the first surviving real node.",
          "Original `head` was removed (and possibly freed), returning a dangling/deleted node.",
          "Returning the stack-allocated sentinel leaks a fake `0` node and triggers UB on return.",
          "Node `2` remains in the list, so the result is non-empty.",
        ],
      },
    },
    {
      id: "su-ll-10",
      title: "Memory Fragmentation & Hardware Prefetching",
      summary: [
        "- Individual `new Node` / `malloc` calls scatter nodes across heap pages and add per-allocation allocator headers (often 8–16 B extra).",
        "- Repeated allocate/free cycles cause **heap fragmentation**.",
        "- Next-node addresses are **data-dependent** (unknown until current node loads), defeating CPU hardware prefetchers.",
        "- Example: nodes at `0x1040 → 0x28A0 → 0x10F0` serialize memory stalls instead of streaming cache lines.",
      ].join("\n"),
      keyTrap: "Real memory cost of a heap-allocated node exceeds `sizeof(Node)` because malloc stores chunk metadata alongside each node.",
      mcq: {
        id: "su-ll-q10",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does a CPU's hardware stream prefetcher speed up sequential array scans dramatically, yet fail on linked list traversals?",
        options: [
          "Hardware prefetchers only work on read-only ROM.",
          "Arrays never exceed L1 cache size.",
          "Linked lists disable CPU caching at the OS level.",
          "Linked list node addresses are non-contiguous and data-dependent, so the next address is unknown until the current node loads.",
        ],
        correctOptionIndex: 3,
        answer:
          "Linked list node addresses are non-contiguous and data-dependent, so the next address is unknown until the current node loads.",
        explanation:
          "Prefetchers detect regular address strides (`+4`, `+8`, `+64`). Pointer chasing produces unpredictable jumps that force serialized memory latency.",
        optionExplanations: [
          "Prefetchers work on normal cacheable RAM (both reads and writes).",
          "Prefetching matters most specifically when arrays are *larger* than L1/L2 cache.",
          "OS page tables cache linked list pages normally like any heap memory.",
          "Correct: data-dependent `next` pointers prevent stride prediction.",
        ],
      },
    },
  ],

  // =========================================================================
  // 6. Linked List Reversal & Pointer Algorithms (10 units)
  // =========================================================================
  "dsa-ll-reverse": [
    {
      id: "su-llrev-1",
      title: "Iterative 3-Pointer Reversal",
      summary: [
        "- Track `prev = NULL`, `curr = head`, `next = NULL`.",
        "- Each step: save `next = curr->next`, flip `curr->next = prev`, advance `prev = curr; curr = next;`.",
        "- Runs in **`O(n)`** time and **`O(1)`** space; returns **`prev`** as the new head.",
        "- Example: `1 → 2 → 3 → NULL` → `1→NULL`, `2→1→NULL`, `3→2→1→NULL` (`prev = 3, curr = NULL`).",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: `Node* prev = nullptr, *curr = head;
while (curr) {
  Node* nxt = curr->next;
  curr->next = prev;
  prev = curr;
  curr = nxt;
}
return prev;`,
      },
      keyTrap: "At loop exit `curr` is `NULL` — always return `prev`, never `curr` or `head`.",
      mcq: {
        id: "su-llrev-q1",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "After the iterative 3-pointer reversal loop finishes on `1 → 2 → 3 → NULL`, what do `prev`, `curr`, and original `head->next` hold?",
        options: [
          "`prev = node(3)`, `curr = node(3)`, `head->next = node(2)`",
          "`prev = node(3)`, `curr = NULL`, `head->next = NULL`",
          "`prev = NULL`, `curr = node(3)`, `head->next = NULL`",
          "`prev = node(2)`, `curr = node(3)`, `head->next = NULL`",
        ],
        correctOptionIndex: 1,
        answer: "`prev = node(3)`, `curr = NULL`, `head->next = NULL`",
        explanation:
          "On iteration 1, `node(1)->next` becomes `NULL`. After iteration 3 reverses `node(3)->next = node(2)`, `prev` becomes `node(3)` and `curr` becomes `NULL`, terminating the loop.",
        optionExplanations: [
          "The loop only exits once `curr` is `NULL`, and `node(1)->next` was flipped on iteration 1.",
          "Correct: `prev` holds the new head (`3`), `curr` is `NULL`, and old `head` (`1`) is now the tail (`->next = NULL`).",
          "Swaps `prev` and `curr`.",
          "Stops one iteration too early before reversing node `3`.",
        ],
      },
    },
    {
      id: "su-llrev-2",
      title: "Recursive Reversal & `O(n)` Stack Space",
      summary: [
        "- Base case: `if (!head || !head->next) return head;`.",
        "- Recurse `newHead = rev(head->next);`, then rewire `head->next->next = head; head->next = NULL;`.",
        "- **`O(n)` time, `O(n)` call-stack space** — risks stack overflow on long lists (`n ≥ 10^5`).",
        "- Example: unwinding `1 → 2 → 3` at `head = 2` sets `3->next = 2` and `2->next = NULL`.",
      ].join("\n"),
      keyTrap: "Forgetting `head->next = NULL;` leaves the original first two nodes pointing to each other in a 2-node cycle.",
      mcq: {
        id: "su-llrev-q2",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Suppose you omit `head->next = NULL;` in recursive reversal and run it on `1 → 2 → NULL`. What structure results?",
        options: [
          "Correct reversed list `2 → 1 → NULL`",
          "Empty list (`NULL`)",
          "Single node `2 → NULL` (node `1` lost)",
          "A 2-node cycle `2 ↔ 1` (infinite loop on traversal)",
        ],
        correctOptionIndex: 3,
        answer: "A 2-node cycle `2 ↔ 1` (infinite loop on traversal)",
        explanation:
          "`head = 1` sets `head->next->next = 1` (so `2->next = 1`), while `1->next` still points to `2`, producing `2 → 1 → 2 → ...`.",
        optionExplanations: [
          "`1->next` is never cleared, so it still points back to `2`.",
          "Base case returns node `2`, never `NULL`.",
          "Node `1` is still reachable from `2->next`.",
          "Correct: `2->next = 1` and stale `1->next = 2` form a 2-cycle.",
        ],
      },
    },
    {
      id: "su-llrev-3",
      title: "Reverse First `K` / Reverse in `K`-Groups",
      summary: [
        "- Reverse consecutive chunks of `K` nodes and stitch each group's new tail (its old head) to the next group's new head.",
        "- If fewer than `K` nodes remain at the end, standard convention leaves them **unreversed**.",
        "- Iterative version: **`O(n)`** time, **`O(1)`** space (recursive uses `O(n / K)` stack).",
        "- Example: `1 → 2 → 3 → 4 → 5` with `K = 2` becomes `2 → 1 → 4 → 3 → 5`.",
      ].join("\n"),
      keyTrap: "Verify there are at least `K` nodes left **before** reversing a group so you don't reverse a trailing partial chunk and have to undo it.",
      mcq: {
        id: "su-llrev-q3",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Reversing `1 → 2 → 3 → 4 → 5 → 6 → 7 → 8` in groups of `K = 3` (leaving any final group smaller than `K` untouched) yields:",
        options: [
          "`3 → 2 → 1 → 6 → 5 → 4 → 7 → 8`",
          "`3 → 2 → 1 → 6 → 5 → 4 → 8 → 7`",
          "`8 → 7 → 6 → 5 → 4 → 3 → 2 → 1`",
          "`1 → 2 → 3 → 4 → 5 → 6 → 8 → 7`",
        ],
        correctOptionIndex: 0,
        answer: "`3 → 2 → 1 → 6 → 5 → 4 → 7 → 8`",
        explanation:
          "Group 1 `[1,2,3]` → `[3,2,1]`. Group 2 `[4,5,6]` → `[6,5,4]`. Trailing `[7,8]` has length `2 < 3`, so it stays `7 → 8`.",
        optionExplanations: [
          "Correct: full groups of 3 reverse, partial tail `7 → 8` stays intact.",
          "Erroneously reverses the incomplete trailing pair `[7, 8]`.",
          "Reverses the entire list instead of independent `K`-groups.",
          "Only reverses the remainder instead of full groups.",
        ],
      },
    },
    {
      id: "su-llrev-4",
      title: "Slow-Fast Middle Node (Even-Length 1st vs 2nd)",
      summary: [
        "- Start `slow = fast = head`; each step `slow` moves `+1`, `fast` moves `+2` (`O(n)` time, `O(1)` space).",
        "- On odd length `2m + 1`, both loop guards stop at the unique center node (index `m`).",
        "- On **even** length `2m`: `while (fast && fast->next)` returns **2nd middle** (index `m`); `while (fast->next && fast->next->next)` returns **1st middle** (index `m - 1`).",
        "- Example on `[1, 2, 3, 4]`: `fast && fast->next` → `3`; `fast->next && fast->next->next` → `2`.",
      ].join("\n"),
      keyTrap: "When splitting a list for **Merge Sort**, use `fast->next && fast->next->next` (1st middle) — otherwise a 2-node list splits into `[2, 0]` and recurses infinitely!",
      mcq: {
        id: "su-llrev-q4",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On `1 → 2 → 3 → 4 → 5 → 6`, start `slow = fast = head` and run `while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }`. Which node does `slow` point to at termination?",
        options: [
          "Node `3`",
          "Node `5`",
          "Node `4`",
          "Node `6`",
        ],
        correctOptionIndex: 2,
        answer: "Node `4`",
        explanation:
          "Trace `(slow, fast)`: `(1, 1) → (2, 3) → (3, 5) → (4, NULL)`. Now `fast` is `NULL`, loop exits with `slow = node(4)` (the 2nd middle).",
        optionExplanations: [
          "Node `3` is returned by `while (fast->next && fast->next->next)` (1st middle).",
          "Moves `slow` one step too far past `fast = NULL`.",
          "Correct: after 3 iterations, `fast = NULL` and `slow = node(4)`.",
          "Node `6` is the tail, not the middle.",
        ],
      },
    },
    {
      id: "su-llrev-5",
      title: "Palindrome Linked List (`Middle + Reverse`)",
      summary: [
        "- Check palindrome in **`O(n)` time and `O(1)` extra space** (beats copying to an array/stack in `O(n)` space).",
        "- Steps: (1) find middle with slow-fast (1st middle for even), (2) reverse second half (`middle->next`), (3) compare both halves node-by-node.",
        "- Optionally reverse the second half again to leave the caller's list unmodified.",
        "- Example: `1 → 2 → 2 → 1`: halves `1 → 2` and reversed `1 → 2` match ✓.",
      ].join("\n"),
      keyTrap: "Loop comparison on `while (second != NULL)` — the first half is equal or 1 node longer (the lone center on odd length).",
      mcq: {
        id: "su-llrev-q5",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On odd-length palindrome `1 → 2 → 3 → 2 → 1`, after reversing from `slow->next` (leaving `first = 1→2→3` and `second = 1→2`), how many value comparisons does `while (second)` execute?",
        options: [
          "`3` comparisons",
          "`2` comparisons",
          "`5` comparisons",
          "`1` comparison",
        ],
        correctOptionIndex: 1,
        answer: "`2` comparisons",
        explanation:
          "Iteration 1 compares `1 == 1`, iteration 2 compares `2 == 2`, then `second` becomes `NULL` and the loop stops — the middle node `3` always matches itself.",
        optionExplanations: [
          "Only `2` nodes exist in the reversed second half (`1 → 2`).",
          "Correct: compares `(1,1)` and `(2,2)`, skipping the unpaired center node `3`.",
          "Full-length comparison is unnecessary once reversed from the midpoint.",
          "Must check both nodes of `second`, not just the head.",
        ],
      },
    },
    {
      id: "su-llrev-6",
      title: "Merge Two Sorted Lists (`O(n+m)` Time, `O(1)` Space)",
      summary: [
        "- Create a `dummy` node and `tail = &dummy`; loop while both `l1` and `l2` are non-null, splicing the smaller node onto `tail->next`.",
        "- After the loop, splice the remaining non-empty list in **one** assignment: `tail->next = l1 ? l1 : l2;`.",
        "- Runs in **`O(n + m)`** time and **`O(1)`** auxiliary space (reuses existing nodes, no allocations).",
        "- Example: `1 → 4` and `2 → 3 → 5` → `1 → 2 → 3 → 4 → 5`.",
      ].join("\n"),
      keyTrap: "Don't forget to advance `tail = tail->next` after attaching the chosen node, or you overwrite `tail->next` on the next step.",
      mcq: {
        id: "su-llrev-q6",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In iterative sorted-list merge, why does `tail->next = l1 ? l1 : l2;` attach the entire leftover list in `O(1)` instead of needing a second `while` loop?",
        options: [
          "Because linked lists automatically copy all remaining nodes during pointer assignment.",
          "Because at least one list is always empty at the start.",
          "Because the merge terminates only when both lists have the exact same value.",
          "Because the remaining nodes are already sorted and linked together, so attaching the head joins the whole suffix.",
        ],
        correctOptionIndex: 3,
        answer:
          "Because the remaining nodes are already sorted and linked together, so attaching the head joins the whole suffix.",
        explanation:
          "Unlike merging arrays (which must copy leftover elements one by one), a linked list suffix stays connected via its existing `next` pointers — linking its head takes `O(1)`.",
        optionExplanations: [
          "No nodes are copied; only one `next` pointer is redirected.",
          "Either list can still have arbitrarily many elements left when the other finishes.",
          "The loop stops when either `l1` or `l2` becomes `NULL`.",
          "Correct: existing `next` links keep the entire sorted tail intact.",
        ],
      },
    },
    {
      id: "su-llrev-7",
      title: "Intersection of Two Y-Shaped Lists (Two-Pointer Sync)",
      summary: [
        "- Start `pA = headA`, `pB = headB`. Each step: `pA = pA ? pA->next : headB;`, `pB = pB ? pB->next : headA;`.",
        "- Both pointers travel the exact same distance `a + c + b` before meeting at the shared node (`O(n + m)` time, `O(1)` space).",
        "- If disjoint (`c = 0`), both reach `NULL` simultaneously — `pA == pB` terminates cleanly!",
        "- Example: A = `1→2→8→9`, B = `5→8→9`: `pA` goes `1,2,8,9,NULL,5,8`; `pB` goes `5,8,9,NULL,1,2,8` → meet at `8`.",
      ].join("\n"),
      keyTrap: "Switch when `p == NULL` (NOT when `p->next == NULL`) — skipping `NULL` causes an **infinite loop** on disjoint lists!",
      mcq: {
        id: "su-llrev-q7",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "With `while (pA != pB) { pA = pA ? pA->next : headB; pB = pB ? pB->next : headA; }`, what guarantees the loop terminates instead of looping forever when lists A (length `m`) and B (length `n`) do **NOT** intersect?",
        options: [
          "Both pointers hit `headA` simultaneously after `m × n` steps.",
          "A hidden cycle detector breaks the loop automatically.",
          "Both pointers land on `NULL` simultaneously after `m + n + 1` steps, satisfying `pA == pB`.",
          "It does loop forever unless you add a length counter.",
        ],
        correctOptionIndex: 2,
        answer:
          "Both pointers land on `NULL` simultaneously after `m + n + 1` steps, satisfying `pA == pB`.",
        explanation:
          "After traversing A (`m` nodes), `NULL` (1 step), and B (`n` nodes), `pA` hits `NULL` at step `m + n + 1`. Likewise `pB` traverses B, `NULL`, and A, hitting `NULL` on the exact same step.",
        optionExplanations: [
          "They never align on `headA` at step `m × n` unless lengths align specially, and the loop checks `NULL` first.",
          "There is no cycle detector inside this 2-line loop.",
          "Correct: passing through `NULL` acts as a shared sentinel so `NULL == NULL` terminates the loop.",
          "Checking `pA ? pA->next : headB` intentionally visits `NULL`, preventing an infinite loop.",
        ],
      },
    },
    {
      id: "su-llrev-8",
      title: "Delete N-th Node from End (One-Pass Gap)",
      summary: [
        "- Place `dummy` before `head`, set `slow = fast = &dummy`.",
        "- Advance `fast` by `n` steps; then move both `slow` and `fast` together while `fast->next != NULL`.",
        "- Delete `slow->next` and return `dummy.next` — **`O(n)`** single pass, **`O(1)`** space!",
        "- Example: `1→2→3→4`, `n=2`: `fast` jumps to `2`; move until `fast=4` → `slow=2`, unlink `3` → `1→2→4`.",
      ].join("\n"),
      keyTrap: "Using `dummy` handles deleting the **head** (`n == length`) with zero extra `if` branches.",
      mcq: {
        id: "su-llrev-q8",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "List is `1 → 2 → 3 → 4 → 5` with `dummy → 1` (`slow = fast = &dummy`). To delete `n = 5` (the head node `1`), after advancing `fast` by `5` steps (`fast = node(5)`), how many times does `while (fast->next)` run and what is `slow->next`?",
        options: [
          "`0` times; `slow` stays at `dummy`, deleting `node(1)`",
          "`1` time; `slow` moves to `node(1)`, deleting `node(2)`",
          "`5` times; `slow` moves to `node(5)`",
          "Crashes with null dereference on `fast->next`",
        ],
        correctOptionIndex: 0,
        answer: "`0` times; `slow` stays at `dummy`, deleting `node(1)`",
        explanation:
          "After 5 advances from `dummy`, `fast` sits on `node(5)`, whose `next` is `NULL`. The `while` loop executes `0` times, leaving `slow` at `dummy`, so `dummy.next = dummy.next->next` removes `node(1)` cleanly.",
        optionExplanations: [
          "Correct: `dummy` stays right before the head (`node(1)`), unlinking it seamlessly.",
          "`node(5)->next` is already `NULL`, so the loop never runs.",
          "Would require `fast` to remain non-null for 5 more steps.",
          "`fast` is `node(5)` (non-null), so `fast->next` is completely safe.",
        ],
      },
    },
    {
      id: "su-llrev-9",
      title: "Swap Nodes in Pairs (Link Rewiring)",
      summary: [
        "- Rewire node **pointers** (not just data values) using `dummy → head` and `prev = &dummy`.",
        "- For each pair `(a, b)` where `a = prev->next, b = a->next`: connect `a->next = b->next`, `b->next = a`, `prev->next = b`, then set `prev = a`.",
        "- **`O(n)`** time, **`O(1)`** space; an unpaired final node stays untouched.",
        "- Example: `1 → 2 → 3 → 4 → 5` becomes `2 → 1 → 4 → 3 → 5`.",
      ].join("\n"),
      keyTrap: "After swapping `(a, b)` into `b → a`, advance `prev = a` (the new tail of the pair), NOT `prev = b`!",
      mcq: {
        id: "su-llrev-q9",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "With `prev → a → b → nextPair` (`prev = dummy, a = 1, b = 2, nextPair = 3`), which assignment order swaps `(a, b)` cleanly without losing `nextPair` or breaking links?",
        options: [
          "`prev->next = b; b->next = a; a->next = b->next;`",
          "`a->next = b->next; b->next = a; prev->next = b;`",
          "`b->next = a; a->next = b->next; prev->next = b;`",
          "`a->next = b; b->next = prev; prev->next = b;`",
        ],
        correctOptionIndex: 1,
        answer: "`a->next = b->next; b->next = a; prev->next = b;`",
        explanation:
          "Save `b->next` (`3`) into `a->next` first, then point `b->next` to `a`, then point `prev->next` to `b`. Result: `prev → 2 → 1 → 3`.",
        optionExplanations: [
          "Overwrites `b->next` with `a` before reading it, creating a `1 ↔ 2` cycle and losing `3`.",
          "Correct: preserves `nextPair` on `a->next` before flipping `b->next` and `prev->next`.",
          "Same bug: `b->next = a` destroys the link to `3` before `a->next` reads it.",
          "Leaves `a->next` pointing to `b` and points `b->next` backward to `prev`.",
        ],
      },
    },
    {
      id: "su-llrev-10",
      title: "Clone List with Random Pointer (Interleaving `O(1)` Space)",
      summary: [
        "- Naive approach uses a HashMap `orig → copy` (`O(n)` space); interleaving achieves **`O(1)` extra space** in 3 passes:",
        "- Pass 1: splice copy `A'` right after `A` (`A → A' → B → B'`). Pass 2: set `A'->random = A->random->next` (if non-null).",
        "- Pass 3: unweave originals and copies back into two separate lists.",
        "- Example: `A.random = B` → in Pass 2, `A'.random = B.next = B'` (points directly to `B`'s clone).",
      ].join("\n"),
      keyTrap: "Do NOT unweave during Pass 2 — later nodes still need `orig->random->next` to locate their cloned targets!",
      mcq: {
        id: "su-llrev-q10",
        type: "Code-Tracing",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In Pass 2 of the `O(1)`-space random-pointer clone (`A → A' → B → B' → ...`), assuming `curr->random != NULL`, which exact line sets the cloned node's `random` pointer?",
        options: [
          "`curr->next->random = curr->random;`",
          "`curr->random = curr->random->next;`",
          "`curr->next->random = curr->random->next;`",
          "`curr->next->random = curr->next->next;`",
        ],
        correctOptionIndex: 2,
        answer: "`curr->next->random = curr->random->next;`",
        explanation:
          "Every original node `X` has its clone sitting immediately at `X->next`. So clone `curr->next` should point its `random` to the clone of `curr->random`, which is `curr->random->next`.",
        optionExplanations: [
          "Points the clone into the **original** list instead of the cloned list.",
          "Corrupts the original node's `random` pointer instead of updating the clone.",
          "Correct: maps `orig'->random` directly to `(orig->random)'` in `O(1)`.",
          "Always points `random` to the next original node, ignoring `curr->random`.",
        ],
      },
    },
  ],

  // =========================================================================
  // 7. Floyd's Cycle Detection (Tortoise & Hare) (10 units)
  // =========================================================================
  "dsa-ll-floyd-cycle": [
    {
      id: "su-cyc-1",
      title: "HashSet Cycle Detect vs Floyd's Algorithm",
      summary: [
        "- **HashSet**: record visited node pointers; revisiting one proves a cycle → `O(n)` time, **`O(n)` space**.",
        "- **Floyd's Tortoise & Hare**: two pointers (`slow` +1, `fast` +2) → `O(n)` time, **`O(1)` space**!",
        "- Example: on `10^6` nodes, a HashSet stores ~tens of MB while Floyd uses just 2 pointers (`16` bytes on 64-bit).",
      ].join("\n"),
      keyTrap: "Compare node **addresses/references**, not node **values** — duplicate values in an acyclic list are NOT a cycle!",
      mcq: {
        id: "su-cyc-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the key advantage of Floyd's cycle detection over storing visited node pointers in a HashSet?",
        options: [
          "Floyd runs in `O(log n)` time instead of `O(n)`.",
          "Floyd detects duplicate node values even without a pointer cycle.",
          "Floyd keeps `O(n)` time while reducing auxiliary space from `O(n)` to `O(1)`.",
          "Floyd automatically removes the cycle while scanning.",
        ],
        correctOptionIndex: 2,
        answer: "Floyd keeps `O(n)` time while reducing auxiliary space from `O(n)` to `O(1)`.",
        explanation:
          "Both algorithms run in linear `O(n)` time, but Floyd eliminates the `O(n)` visited table by using only two pointers.",
        optionExplanations: [
          "Scanning a list prefix takes `O(n)` time, never `O(log n)`.",
          "Floyd detects structural pointer cycles, not equal data values.",
          "Correct: same `O(n)` time, constant `O(1)` extra space.",
          "Detection leaves links untouched; cycle removal requires an extra step after finding the entry.",
        ],
      },
    },
    {
      id: "su-cyc-2",
      title: "Tortoise & Hare Step Speeds (1 vs 2)",
      summary: [
        "- Initialize `slow = head`, `fast = head`. Each iteration: `slow = slow->next` (+1), `fast = fast->next->next` (+2).",
        "- If there is no cycle, `fast` hits `NULL` first. If there is a cycle, `fast` catches `slow` inside it.",
        "- Example on `1 → 2 → 3 → 4 → 5 → 3`: `(1,1) → (2,3) → (3,5) → (4,4)` → meet at node **`4`**!",
      ].join("\n"),
      keyTrap: "Don't compare `slow == fast` **before** advancing on iteration 0 — both start at `head`!",
      mcq: {
        id: "su-cyc-q2",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On `1 → 2 → 3 → 4 → 5 → 3` (cycle `3 → 4 → 5 → 3`), start `slow = fast = 1` and move `slow` by `+1` and `fast` by `+2` each step. At which node do they first meet?",
        options: [
          "Node `4`",
          "Node `3`",
          "Node `5`",
          "Node `2`",
        ],
        correctOptionIndex: 0,
        answer: "Node `4`",
        explanation:
          "Step 0: `(1, 1)`. Step 1: `(2, 3)`. Step 2: `(3, 5)`. Step 3: `slow` moves `3→4`, `fast` moves `5→3→4` → meet at node `4`.",
        optionExplanations: [
          "Correct: after 3 iterations both pointers land on node `4`.",
          "Node `3` is the **cycle entry**, not the initial meeting point (`4`).",
          "At step 2, `slow` is at `3` and `fast` is at `5` (not equal yet).",
          "Node `2` is outside the cycle, so two pointers starting at `head` cannot meet there.",
        ],
      },
    },
    {
      id: "su-cyc-3",
      title: "Why Relative Speed `1` Cannot Skip Over `slow`",
      summary: [
        "- Once both pointers are inside a cycle of length `C`, relative speed is `2 - 1 = 1` node/step.",
        "- The clockwise distance `d` from `fast` to `slow` shrinks by **exactly `1` mod `C`** each step (`d → d-1 → ... → 0`) — it can **never** jump past `0`!",
        "- Higher speeds like `1` vs `3` (gap shrinks by `2`) can skip right over `0` and loop forever if `gcd(stepDiff, C) > 1`.",
        "- Example: gap `3 → 2 → 1 → 0` (guaranteed hit in `≤ C` steps inside the cycle).",
      ].join("\n"),
      keyTrap: "Using speeds `(1, 3)` is **NOT** universally safe: in an even cycle with odd gap, `fast` and `slow` can miss each other forever!",
      mcq: {
        id: "su-cyc-q3",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Suppose `slow` moves `+1` and `fast` moves `+3` per step inside a pure cycle of length `C = 4` (`0 → 1 → 2 → 3 → 0`). Starting with `slow = 1` and `fast = 0`, when do they meet?",
        options: [
          "After `1` step",
          "After `2` steps",
          "After `4` steps",
          "They never meet (gap stays odd forever)",
        ],
        correctOptionIndex: 3,
        answer: "They never meet (gap stays odd forever)",
        explanation:
          "Relative speed is `3 - 1 = 2` mod `4`. Positions: `(1, 0) → (2, 3) → (3, 2) → (0, 1) → (1, 0) ...`. Distance `(slow - fast) mod 4` alternates `1, 3, 1, 3` and never hits `0`.",
        optionExplanations: [
          "After 1 step: `slow = 2`, `fast = 3` (different).",
          "After 2 steps: `slow = 3`, `fast = 2` (different).",
          "After 4 steps: back at initial state `(1, 0)`.",
          "Correct: `gcd(2, 4) = 2` does not divide initial gap `1`, so they never coincide.",
        ],
      },
    },
    {
      id: "su-cyc-4",
      title: "Exact Meeting-Point Math (`m + d = k·C`)",
      summary: [
        "- Let `m` = tail length (`head` → cycle entry), `C` = cycle length, `d` = steps past entry where they meet (`0 ≤ d < C`).",
        "- At meeting: `dist(fast) = 2·dist(slow)` ⟹ `m + d + k·C = 2(m + d)` ⟹ **`m + d = k·C`** (`d ≡ -m mod C`).",
        "- Rearranging: **`m = k·C - d`** — walking `m` more steps from meeting point wraps around `k` full turns and lands on the **entry node**!",
        "- Example: `m = 2, C = 5` → smallest `k·5 ≥ 2` is `5` → meet at `d = 5 - 2 = 3` past entry.",
      ].join("\n"),
      keyTrap: "Notice `d` is `(-m) mod C`, NOT `m mod C` — when `m = 2, C = 5`, they meet at offset `3`, not `2`.",
      mcq: {
        id: "su-cyc-q4",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A rho-shaped linked list has prefix length `m = 7` (steps from `head` to entry) and cycle length `C = 5`. Starting `slow = fast = head` (speeds `1` and `2`), at what offset `d` (`0 ≤ d < 5`) past the cycle entry do they first meet?",
        options: [
          "`d = 2`",
          "`d = 3`",
          "`d = 0`",
          "`d = 4`",
        ],
        correctOptionIndex: 1,
        answer: "`d = 3`",
        explanation:
          "Formula: `d = k·C - m` with smallest `k` giving `d ≥ 0`. For `m = 7, C = 5`, `k = 2` gives `d = 2(5) - 7 = 3`. Check at `t = 10`: `slow` at `10 - 7 = 3`; `fast` at `(20 - 7) mod 5 = 13 mod 5 = 3` ✓.",
        optionExplanations: [
          "Computes `m mod C = 7 mod 5 = 2` instead of `(-m) mod C = 3`.",
          "Correct: `m + d = 7 + 3 = 10 = 2 × 5`, and `t = 10` is the first meeting step.",
          "Only holds when `m` is an exact multiple of `C`.",
          "At `t = 11`: `slow = 4`, `fast = (22 - 7) mod 5 = 0` (already passed each other at `t = 10`).",
        ],
      },
    },
    {
      id: "su-cyc-5",
      title: "Finding the Exact Cycle Entry Node",
      summary: [
        "- After `slow == fast` at meeting point `M`, reset **`p1 = head`** and keep **`p2 = M`**.",
        "- Advance **both `p1` and `p2` by 1 step** per iteration until `p1 == p2`.",
        "- Because `m = k·C - d`, both reach the exact cycle entry after `m` steps (`O(n)` total, `O(1)` space).",
        "- Example on `1→2→3→4→5→3` (met at `4`): `(1, 4) → (2, 5) → (3, 3)` → entry is **`3`**!",
      ].join("\n"),
      keyTrap: "Reset **only one** pointer to `head` and slow `fast` down to **+1** — keeping `fast` at +2 breaks the proof.",
      mcq: {
        id: "su-cyc-q5",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "After Floyd Phase 1 finds meeting node `M`, Phase 2 sets `p1 = head` and `p2 = M`. What step speeds guarantee `p1` and `p2` first meet at the exact cycle entry node?",
        options: [
          "`p1` moves `+1`, `p2` moves `+2`",
          "`p1` moves `+2`, `p2` moves `+1`",
          "Both `p1` and `p2` move `+1`",
          "Both `p1` and `p2` move `+2`",
        ],
        correctOptionIndex: 2,
        answer: "Both `p1` and `p2` move `+1`",
        explanation:
          "In `m` steps at speed `+1`, `p1` reaches the entry from `head`, and `p2` moves `m = k·C - d` steps from `d`, landing at `d + (k·C - d) = k·C ≡ 0 (mod C)` — the exact entry.",
        optionExplanations: [
          "Different speeds invalidate the `m` steps = `k·C - d` steps alignment.",
          "Same problem — `p1` enters the cycle in `m/2` steps instead of `m`.",
          "Correct: advancing both by `+1` aligns them on the entry after `m` steps.",
          "Advancing both by `+2` can step right past the entry node on odd `m`.",
        ],
      },
    },
    {
      id: "su-cyc-6",
      title: "Computing Cycle Length `C`",
      summary: [
        "- Once `slow == fast` inside the cycle, keep `slow` stationary and walk a single pointer `t = slow->next` one step at a time.",
        "- Initialize `len = 1`; while `t != slow`, advance `t = t->next; len++;`.",
        "- Runs in **`O(C)`** (≤ `O(n)`) time and **`O(1)`** space.",
        "- Example: meeting at `4` in `3 → 4 → 5 → 3`: `t = 5` (`len=2`), `t = 3` (`len=3`), next `t = 4 == slow` → `C = 3`.",
      ].join("\n"),
      keyTrap: "Initialize `len = 1` (starting `t = slow->next`), not `0` — otherwise every cycle length is undercounted by 1.",
      mcq: {
        id: "su-cyc-q6",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given `int len = 1; Node* t = slow->next; while (t != slow) { t = t->next; len++; } return len;`, what does it return for a 1-node self-loop `A → A`?",
        options: [
          "`1`",
          "`0`",
          "`2`",
          "Infinite loop",
        ],
        correctOptionIndex: 0,
        answer: "`1`",
        explanation:
          "`slow` is `A`, so `t = A->next = A`. The condition `t != slow` is immediately `false` (0 iterations), and `len = 1` is returned.",
        optionExplanations: [
          "Correct: exact cycle length of a self-loop is `1`.",
          "Would only happen if `len` were wrongly initialized to `0`.",
          "Does not double-count `A`.",
          "`A->next` immediately equals `slow` (`A`), terminating the loop.",
        ],
      },
    },
    {
      id: "su-cyc-7",
      title: "Removing a Cycle Cleanly (Pure-Circular Edge Case)",
      summary: [
        "- Safe method: first find cycle entry `E`, then walk `p = E` while `p->next != E`, and set **`p->next = NULL`**.",
        "- Works uniformly for **both** rho-shaped lists AND pure circular lists (`E == head`, even 1-node self-loops!).",
        "- Example: `1 → 2 → 3 → 4 → 5 → 3` (`E = 3`): walk `p = 3 → 4 → 5`, see `5->next == 3`, set `5->next = NULL`.",
      ].join("\n"),
      keyTrap: "The shortcut `while (slow->next != fast->next)` right after resetting `slow = head` **truncates** pure circular lists (`1→2→3→1`) to a single node `1`!",
      mcq: {
        id: "su-cyc-q7",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On a **pure circular list** `1 → 2 → 3 → 1` (`slow` and `fast` met at `head = 1`), someone resets `slow = head` and runs `while (slow->next != fast->next) { slow = slow->next; fast = fast->next; } fast->next = NULL;`. What bug occurs?",
        options: [
          "It loops forever.",
          "It crashes with null dereference.",
          "It correctly sets `3->next = NULL`.",
          "`slow->next == fast->next` (`2 == 2`) is immediately true, so it sets `1->next = NULL` and truncates the list to just node `1`.",
        ],
        correctOptionIndex: 3,
        answer:
          "`slow->next == fast->next` (`2 == 2`) is immediately true, so it sets `1->next = NULL` and truncates the list to just node `1`.",
        explanation:
          "When `E == head`, both `slow` and `fast` sit at `1`, so `slow->next` equals `fast->next` on entry. The loop runs 0 times and breaks the link right after `head` instead of after tail `3`.",
        optionExplanations: [
          "The condition is already false on entry, so it exits instantly.",
          "No node in the circular list is `NULL`.",
          "Only works when `m > 0` (non-empty prefix before the cycle).",
          "Correct: checking `E` first and walking `while (p->next != E)` avoids this truncation bug.",
        ],
      },
    },
    {
      id: "su-cyc-8",
      title: "Rho-Shaped (`ρ`) vs Pure Circular List",
      summary: [
        "- **Rho-shaped (`ρ`)**: non-empty tail (`m > 0`) leading into a cycle of length `C ≥ 1`.",
        "- **Pure circular**: `m = 0` (`head` itself is the cycle entry).",
        "- For a pure circular list (`m = 0`), `m + d = k·C` gives `d = 0`: `slow` and `fast` always first meet back at **`head` after exactly `C` steps**!",
        "- Example: `1 → 2 → 3 → 4 → 1` (`C = 4`): `(1,1) → (2,3) → (3,1) → (4,3) → (1,1)` at step `4`.",
      ].join("\n"),
      keyTrap: "Don't assume `slow` and `fast` always meet at a node *different* from `head` — in a pure circular list they always meet **at `head`**.",
      mcq: {
        id: "su-cyc-q8",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a pure circular linked list of `C = 6` nodes (`head = n₀`, `m = 0`), starting `slow = fast = head` (speeds `1` and `2`), after how many steps and at which node do they first meet?",
        options: [
          "`3` steps, at `n₃`",
          "`6` steps, at `n₀` (`head`)",
          "`12` steps, at `n₀` (`head`)",
          "`5` steps, at `n₅`",
        ],
        correctOptionIndex: 1,
        answer: "`6` steps, at `n₀` (`head`)",
        explanation:
          "At step `t`, `slow = n_{t mod 6}` and `fast = n_{2t mod 6}`. They match when `2t ≡ t (mod 6)` ⟺ `t ≡ 0 (mod 6)`. First positive match: `t = 6`, both at `n₀` (`head`).",
        optionExplanations: [
          "At `t = 3`: `slow = n₃`, `fast = n₀` (opposite sides, not meeting).",
          "Correct: `slow` completes 1 lap and `fast` completes 2 laps at `t = 6`.",
          "`12` is the second meeting, not the first.",
          "At `t = 5`: `slow = n₅`, `fast = n₄`.",
        ],
      },
    },
    {
      id: "su-cyc-9",
      title: "`fast && fast->next` Short-Circuit Null Guard",
      summary: [
        "- Always write `while (fast != NULL && fast->next != NULL)` — **order matters** due to left-to-right short-circuiting!",
        "- On **even-length** acyclic lists, `fast` lands on **`NULL`**; on **odd-length** acyclic lists, `fast` lands on the **last node** (`fast->next == NULL`).",
        "- Example: `1 → 2 → NULL`: after step 1, `fast = NULL`; evaluating `fast->next` first crashes immediately!",
      ].join("\n"),
      keyTrap: "Writing `while (fast->next && fast)` or omitting `fast != NULL` segfaults on every even-length non-cyclic list.",
      mcq: {
        id: "su-cyc-q9",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A Floyd detector wrongly writes `while (fast->next != NULL)` (omitting `fast != NULL`). What happens on the acyclic list `1 → 2 → 3 → 4 → NULL`?",
        options: [
          "Returns `false` cleanly after 2 iterations.",
          "Returns `true` (false positive).",
          "Skips checking node `4` and returns `false` after 1 iteration.",
          "Crashes with a null-pointer dereference (`segfault`/`NPE`) after step 2 when `fast` becomes `NULL`.",
        ],
        correctOptionIndex: 3,
        answer:
          "Crashes with a null-pointer dereference (`segfault`/`NPE`) after step 2 when `fast` becomes `NULL`.",
        explanation:
          "Step 0: `fast = 1`. Step 1: `fast = 3`. Step 2: `fast = 3->next->next = NULL`. Next loop-condition check evaluates `NULL->next` and crashes.",
        optionExplanations: [
          "Only succeeds cleanly on **odd**-length acyclic lists where `fast` stops on the tail node.",
          "`slow` and `fast` never equal before the crash.",
          "`fast = 1 → 3` happens on step 1, and `3->next` is `4` (non-null), so it proceeds to step 2.",
          "Correct: even-length acyclic lists make `fast == NULL`, so `fast->next` crashes.",
        ],
      },
    },
    {
      id: "su-cyc-10",
      title: "Applying Floyd to Duplicate Number Array (LC 287)",
      summary: [
        "- Given array `nums` of `n + 1` integers in `[1, n]`, treat indices as nodes with edges **`i → nums[i]`**.",
        "- By the Pigeonhole Principle, at least one value repeats → two indices point into the same node → a **cycle whose entry is the duplicate value**!",
        "- Index `0` has in-degree `0` (no value is `0`), so `0` is guaranteed to start outside the cycle (`m > 0`). **`O(n)` time, `O(1)` space, read-only**!",
        "- Example: `[1, 3, 4, 2, 2]` → `0 → 1 → 3 → 2 → 4 → 2` → entry **`2`**!",
      ].join("\n"),
      keyTrap: "Start `slow = fast = nums[0]` (or `0` uniformly before advancing `slow = nums[slow], fast = nums[nums[fast]]`) — never mix starting points across Phase 1 and Phase 2!",
      mcq: {
        id: "su-cyc-q10",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Interpret `nums = [3, 1, 3, 4, 2]` as directed edges `i → nums[i]` starting at index `0`. What is the exact path and cycle entry (duplicate number)?",
        options: [
          "`0 → 3 → 4 → 2 → 3 ...`, entry `3`",
          "`0 → 3 → 1 → 3 ...`, entry `1`",
          "`0 → 3 → 4 → 2 → 4 ...`, entry `4`",
          "`0 → 1 → 3 → 4 → 2 → 1 ...`, entry `1`",
        ],
        correctOptionIndex: 0,
        answer: "`0 → 3 → 4 → 2 → 3 ...`, entry `3`",
        explanation:
          "`nums[0] = 3`, `nums[3] = 4`, `nums[4] = 2`, `nums[2] = 3`. Thus index `0` leads into cycle `3 → 4 → 2 → 3` with entry `3` (which appears at indices `0` and `2`).",
        optionExplanations: [
          "Correct: `0 → 3 → 4 → 2 → 3` enters the cycle at `3`.",
          "`nums[3]` is `4`, not `1` (`nums[1] = 1` is an unreachable self-loop).",
          "`nums[2]` is `3`, not `4`.",
          "`nums[0]` is `3`, not `1`.",
        ],
      },
    },
  ],

  // =========================================================================
  // 8. Hashing Basics, Hash Functions & Load Factor (10 units)
  // =========================================================================
  "dsa-hash-intro": [
    {
      id: "su-hash-1",
      title: "Direct-Address Table vs Hash Table",
      summary: [
        "- A **direct-address table** stores key `k` directly at array slot `T[k]`: **`O(1)` worst-case**, **zero collisions**, but **`O(|U|)`** space (universe size).",
        "- A **hash table** maps a huge universe `U` onto `m` slots via `h(k)`: **`O(n + m)`** space and `O(1)` expected time, accepting collisions.",
        "- Example: `100` 10-digit phone numbers (`|U| = 10^10`) → direct-address wastes `10^10` slots; hash table uses `~200` slots.",
      ].join("\n"),
      keyTrap: "Direct-addressing beats hashing only when `|U|` is small — if keys are sparse 64-bit IDs, direct-addressing blows up RAM.",
      mcq: {
        id: "su-hash-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "When is a **direct-address table** strictly preferable to a hash table?",
        options: [
          "When keys are arbitrary variable-length strings.",
          "When the key universe `U` is huge (`2^64`) and only `1,000` keys exist.",
          "When you need keys sorted alphabetically during iteration.",
          "When the integer key universe `U` is small and dense enough to fit in memory, giving guaranteed worst-case `O(1)` with zero collisions.",
        ],
        correctOptionIndex: 3,
        answer:
          "When the integer key universe `U` is small and dense enough to fit in memory, giving guaranteed worst-case `O(1)` with zero collisions.",
        explanation:
          "For small dense integer keys (e.g., ASCII bytes `0..255` or status codes `0..999`), indexing `T[k]` directly avoids hashing overhead and guarantees zero collisions.",
        optionExplanations: [
          "Arbitrary strings have an unbounded universe and cannot index an array directly.",
          "Allocating `2^64` slots is impossible; sparse huge universes are the exact reason hash tables exist.",
          "Direct-addressing works well only for small integers; sorting arbitrary keys still favors balanced trees or sorting.",
          "Correct: small dense `U` makes `O(|U|)` memory cheap with collision-free worst-case `O(1)`.",
        ],
      },
    },
    {
      id: "su-hash-2",
      title: "Division Method (`k mod m`) & Prime `m`",
      summary: [
        "- Simple division hash: **`h(k) = k mod m`**.",
        "- Avoid `m = 2^p` (ignores all upper bits) and `m = 10^p` (keys sharing last decimal digits all collide).",
        "- Best choice: **`m` is a prime not close to a power of 2**, so all bits participate in the remainder.",
        "- Example: `{10, 20, 30, 40}`: `mod 10` puts all 4 in bucket `0`; `mod 7` yields `{3, 6, 2, 5}` (0 collisions!).",
      ].join("\n"),
      keyTrap: "Using `k mod 2^p` without bit-mixing throws away every bit above position `p - 1`.",
      mcq: {
        id: "su-hash-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "With keys `{16, 32, 48, 64, 80}` and `h(k) = k mod m`, which table size `m` causes the **worst** clustering?",
        options: [
          "`m = 17`",
          "`m = 16`",
          "`m = 13`",
          "`m = 19`",
        ],
        correctOptionIndex: 1,
        answer: "`m = 16`",
        explanation:
          "Every key is a multiple of `16`, so `k mod 16 = 0` for all 5 keys (100% collision into bucket `0`). The primes `13, 17, 19` scatter them cleanly (`17`: `16, 15, 14, 13, 12`).",
        optionExplanations: [
          "Prime `17` distributes `{16,32,48,64,80}` into 5 distinct buckets `{16,15,14,13,12}`.",
          "Correct: `m = 16` divides every key, piling all 5 into bucket `0`.",
          "Prime `13` yields `{3, 6, 9, 12, 2}` — zero collisions.",
          "Prime `19` yields `{16, 13, 10, 7, 4}` — zero collisions.",
        ],
      },
    },
    {
      id: "su-hash-3",
      title: "Multiplication Method (`⌊m · (kA mod 1)⌋`)",
      summary: [
        "- Formula: **`h(k) = ⌊m × (k × A mod 1)⌋`**, where `x mod 1` is the fractional part `x - ⌊x⌋` and `0 < A < 1`.",
        "- Knuth recommends the golden-ratio conjugate **`A ≈ (√5 - 1) / 2 ≈ 0.6180339887`**.",
        "- Key advantage: the choice of `m` is **not critical** — typically a power of 2 (`m = 2^p`) for fast shift/mask.",
        "- Example: `m = 8, k = 10, A = 0.6` → `10 × 0.6 = 6.0`, frac `0.0`, `⌊8 × 0.0⌋ = 0`.",
      ].join("\n"),
      keyTrap: "`kA mod 1` means the **fractional part** after the decimal point (e.g. `76.014 mod 1 = 0.014`), NOT integer division.",
      mcq: {
        id: "su-hash-q3",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using the multiplication method `h(k) = ⌊m · (k · A mod 1)⌋` with `m = 100`, `A = 0.618`, and `k = 123`, what is `h(123)`?",
        options: [
          "`76`",
          "`14`",
          "`1`",
          "`0`",
        ],
        correctOptionIndex: 2,
        answer: "`1`",
        explanation:
          "`123 × 0.618 = 76.014`. Fractional part `76.014 mod 1 = 0.014`. Then `⌊100 × 0.014⌋ = ⌊1.4⌋ = 1`.",
        optionExplanations: [
          "Takes the **integer** part `76` instead of the fractional part `0.014`.",
          "Forgets to keep the decimal shift (`1.4`), reporting `14` (`1000 × 0.014`).",
          "Correct: `⌊100 × 0.014⌋ = ⌊1.4⌋ = 1`.",
          "Over-truncates `0.014` to `0.00` before multiplying by `100`.",
        ],
      },
    },
    {
      id: "su-hash-4",
      title: "Polynomial Rolling Hash for Strings",
      summary: [
        "- `H(s) = (s[0]·p^(n-1) + s[1]·p^(n-2) + ... + s[n-1]) mod M` with prime base `p` (`31`, `131`) and large prime `M` (`10^9 + 7`).",
        "- Unlike plain ASCII summing (where anagrams `\"ab\"` and `\"ba\"` always collide), positional powers make it **order-sensitive**.",
        "- Supports **`O(1)` window rolling** for substring search (**Rabin-Karp**).",
        "- Example: `\"abc\"` (`a=1, b=2, c=3`, `p=10, M=97`): `(100 + 20 + 3) mod 97 = 26`.",
      ].join("\n"),
      keyTrap: "Java `String.hashCode()` uses base `p = 31` (`s[0]*31^(n-1) + ...`); beware signed 32-bit overflow (it wraps mod `2^32`).",
      mcq: {
        id: "su-hash-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using `a = 1, ..., z = 26`, `p = 31`, and `M = 100`, compute `H(\"cat\") = (s[0]·p² + s[1]·p + s[2]) mod M` (`c = 3, a = 1, t = 20`).",
        options: [
          "`34`",
          "`24`",
          "`51`",
          "`84`",
        ],
        correctOptionIndex: 0,
        answer: "`34`",
        explanation:
          "`31² = 961`. `3 × 961 + 1 × 31 + 20 = 2883 + 31 + 20 = 2934`. `2934 mod 100 = 34`.",
        optionExplanations: [
          "Correct: `(2883 + 31 + 20) mod 100 = 2934 mod 100 = 34`.",
          "Computes `c + a + t = 24` (simple sum without polynomial weights).",
          "Omits `3 × 961` and takes `31 + 20 = 51`.",
          "Uses `p² ≡ 61` incorrectly with arithmetic slip (`+50`).",
        ],
      },
    },
    {
      id: "su-hash-5",
      title: "Load Factor `α = n / m`",
      summary: [
        "- **Load factor** `α = n / m`, where `n` = stored keys and `m` = number of buckets/slots.",
        "- **Separate chaining** allows `α > 1` (`α` equals the average chain length per bucket).",
        "- **Open addressing** strictly requires **`α ≤ 1`** (and practically keeps `α ≤ 0.7` before resizing).",
        "- Example: `n = 15` keys in `m = 20` slots → `α = 0.75`.",
      ].join("\n"),
      keyTrap: "Java `HashMap` uses default load factor `0.75` even though it uses separate chaining (to keep chains short and fast).",
      mcq: {
        id: "su-hash-q5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A hash table has `m = 10` buckets and stores `n = 25` keys using **separate chaining**. What is its load factor `α`, and is this valid?",
        options: [
          "`α = 0.4`; valid for both chaining and open addressing.",
          "`α = 2.5`; valid for separate chaining (unlike open addressing, which caps at `α ≤ 1`).",
          "`α = 2.5`; invalid — every hash table must resize before `α` exceeds `1`.",
          "`α = 15`; valid because `25 - 10 = 15` collisions.",
        ],
        correctOptionIndex: 1,
        answer:
          "`α = 2.5`; valid for separate chaining (unlike open addressing, which caps at `α ≤ 1`).",
        explanation:
          "`α = n / m = 25 / 10 = 2.5`. Chained buckets hold linked lists/trees that can hold multiple keys per slot, so `α > 1` is perfectly legal (avg 2.5 nodes/bucket).",
        optionExplanations: [
          "Inverts the ratio to `m / n = 10 / 25 = 0.4` instead of `n / m`.",
          "Correct: `α = 2.5` is valid under chaining, impossible under open addressing.",
          "Only open addressing is physically limited to 1 key per array slot (`α ≤ 1`).",
          "Subtracts `n - m` instead of dividing `n / m`.",
        ],
      },
    },
    {
      id: "su-hash-6",
      title: "Birthday Paradox Collision Threshold",
      summary: [
        "- Even with a **perfect uniform** hash over `m` buckets, the first collision reaches ~50% probability at only **`≈ 1.177 · √m`** insertions (`Θ(√m)`), NOT `m / 2`!",
        "- Intuition: `k` keys form **`k(k - 1) / 2`** pairs that can collide — quadratic growth!",
        "- Example: `m = 365` days → `1.177 × √365 ≈ 22.5` → **23 people** give >50% chance of a shared birthday.",
      ].join("\n"),
      keyTrap: "For `b`-bit hash digests (`m = 2^b`), collision resistance drops in half to **`2^(b/2)`** operations (birthday attack).",
      mcq: {
        id: "su-hash-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Approximately how many uniformly random keys must be inserted into an empty hash table of `m = 10,000` buckets to have a **50% probability** of at least one collision?",
        options: [
          "`~5,000`",
          "`~500`",
          "`~10,000`",
          "`~118`",
        ],
        correctOptionIndex: 3,
        answer: "`~118`",
        explanation:
          "Birthday bound: `k ≈ 1.177 × √m = 1.177 × √10,000 = 1.177 × 100 ≈ 117.7 → ~118` keys.",
        optionExplanations: [
          "Confuses the birthday threshold (`√m`) with half the table (`m / 2`).",
          "Roughly `4×` too high; `√10,000 = 100`.",
          "By Pigeonhole Principle, `10,001` guarantees a `100%` collision — not `50%`.",
          "Correct: `1.177 × √10,000 ≈ 118` keys.",
        ],
      },
    },
    {
      id: "su-hash-7",
      title: "Expected Bucket Length under SUHA",
      summary: [
        "- **Simple Uniform Hashing Assumption (SUHA)**: each key maps independently and uniformly to `0..m-1` (probability `1 / m` each).",
        "- Under separate chaining, expected chain length in any bucket is **`α = n / m`**.",
        "- Unsuccessful search: **`Θ(1 + α)`** (`1` bucket access + `α` expected node checks). Successful search: **`Θ(1 + α)`** (`≈ 1 + α / 2`).",
        "- Example: `n = 1000, m = 1000` (`α = 1`) → unsuccessful checks ~`1` node; successful checks ~`0.5` extra nodes.",
      ].join("\n"),
      keyTrap: "SUHA is a **theoretical** assumption — real keys often cluster unless mixed well with a strong hash function.",
      mcq: {
        id: "su-hash-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Under SUHA, a separate-chaining hash table holds `n = 400` keys across `m = 100` buckets. What is the expected number of **chain nodes compared** during an **unsuccessful** search?",
        options: [
          "`4`",
          "`2`",
          "`100`",
          "`400`",
        ],
        correctOptionIndex: 0,
        answer: "`4`",
        explanation:
          "Expected chain length = `α = n / m = 400 / 100 = 4`. An unsuccessful search must inspect every node in the chosen bucket's chain (`4` nodes on average).",
        optionExplanations: [
          "Correct: `α = 400 / 100 = 4` expected node comparisons per unsuccessful search.",
          "`α / 2 = 2` approximates the **successful** search comparisons, not unsuccessful.",
          "That is the number of buckets `m`, not the chain length.",
          "That is the total key count `n`, which only occurs in worst-case all-keys-collide failure.",
        ],
      },
    },
    {
      id: "su-hash-8",
      title: "Worst-Case `O(n)` Collision Attack & SipHash",
      summary: [
        "- If an attacker knows a deterministic hash function, they can craft `n` distinct keys landing in the **same bucket** (**HashDoS**).",
        "- Lookup degrades from `O(1)` to **`O(n)`**, turning `n` insertions into **`O(n²)`** CPU exhaustion!",
        "- Defenses: **keyed/randomized hashing** (e.g. **SipHash** with random per-process seed in Python/Rust) and JDK 8's **Red-Black tree** bin fallback (`O(log n)`).",
        "- Example: Python randomizes `PYTHONHASHSEED` on every process start so precomputed collision lists fail.",
      ].join("\n"),
      keyTrap: "Deterministic fast hashes (DJB2, FNV-1a, Java `String.hashCode()`) are trivially attacked by precomputing colliding keys.",
      mcq: {
        id: "su-hash-q8",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why did Python and Rust switch their default hash-map hashers to **SipHash** initialized with a random per-process secret seed?",
        options: [
          "SipHash makes hash lookups `O(1)` even for cryptographic password cracking.",
          "SipHash eliminates all hash collisions mathematically.",
          "To prevent hash-flooding DoS attacks where crafted colliding keys degrade `O(1)` lookups to `O(n)` (`O(n²)` total).",
          "Because SipHash is faster than multiplying by a constant in MurmurHash.",
        ],
        correctOptionIndex: 2,
        answer:
          "To prevent hash-flooding DoS attacks where crafted colliding keys degrade `O(1)` lookups to `O(n)` (`O(n²)` total).",
        explanation:
          "Without a secret seed, attackers send HTTP form/JSON keys engineered to collide in one bucket, pegging CPU at `100%` (`O(n²)`). SipHash is a fast keyed PRF so attackers cannot predict collisions.",
        optionExplanations: [
          "SipHash is a keyed hash-table PRF, not a password KDF (use Argon2/bcrypt for passwords).",
          "Collisions still happen normally by Pigeonhole Principle; SipHash prevents *adversarial* collisions.",
          "Correct: defends hash maps against HashDoS algorithmic complexity attacks.",
          "Non-cryptographic hashes like xxHash/MurmurHash are actually faster than SipHash, though vulnerable if unseeded.",
        ],
      },
    },
    {
      id: "su-hash-9",
      title: "Non-Cryptographic vs Cryptographic Hashes",
      summary: [
        "- **Non-cryptographic** (MurmurHash, xxHash, FNV-1a): ultra-fast, good bit dispersion, **not** collision/preimage resistant — ideal for in-memory hash tables.",
        "- **Cryptographic** (SHA-256, BLAKE3): slower, preimage & collision resistant, strong avalanche — for signatures, checksums, Merkle trees.",
        "- **Passwords** require **salted, intentionally slow** KDFs (**Argon2, bcrypt, scrypt**) — NOT raw SHA-256!",
        "- Example: 1-bit flip in input flips ~50% of output bits (**avalanche effect**).",
      ].join("\n"),
      keyTrap: "Never store passwords with plain SHA-256 (too fast on GPUs!) or MurmurHash (reversible/non-cryptographic!).",
      mcq: {
        id: "su-hash-q9",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which pairing best matches (1) a trusted in-memory high-throughput hash map and (2) storing user passwords in a database?",
        options: [
          "Map: `SHA-256` | Passwords: `MurmurHash`",
          "Map: `xxHash` / `MurmurHash` | Passwords: salted `Argon2` / `bcrypt`",
          "Map: `bcrypt` | Passwords: unsalted `SHA-256`",
          "Map: `FNV-1a` | Passwords: `CRC32`",
        ],
        correctOptionIndex: 1,
        answer: "Map: `xxHash` / `MurmurHash` | Passwords: salted `Argon2` / `bcrypt`",
        explanation:
          "In-memory maps on trusted keys want speed + uniformity (`xxHash`/`MurmurHash`). Passwords need unique salts and tunable memory/CPU slowness (`Argon2`/`bcrypt`) to resist brute force and rainbow tables.",
        optionExplanations: [
          "Completely backwards — `MurmurHash` is trivially crackable for passwords.",
          "Correct: fast non-crypto hash for maps, slow salted KDF for passwords.",
          "`bcrypt` makes map lookups milliseconds each, and unsalted `SHA-256` is broken by GPUs/rainbow tables.",
          "`CRC32` is an error-detecting checksum, completely insecure for passwords.",
        ],
      },
    },
    {
      id: "su-hash-10",
      title: "Good Hash Properties & `equals`/`hashCode` Contract",
      summary: [
        "- A good hash function is **deterministic** (equal keys → same hash), **fast**, and **uniformly distributed**.",
        "- Universal contract: **`a.equals(b) ⇒ a.hashCode() == b.hashCode()`**.",
        "- The **converse is FALSE**: two unequal keys may legitimately share the same hash code (**collision**).",
        "- Example: in Java, `\"FB\".hashCode() == \"Ea\".hashCode() == 2236`, yet `\"FB\".equals(\"Ea\")` is `false`!",
      ].join("\n"),
      keyTrap: "Equal objects MUST share a hash code, but equal hash codes do NOT imply equal objects.",
      mcq: {
        id: "su-hash-q10",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement about the `equals()` / `hashCode()` contract is **FALSE**?",
        options: [
          "If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` must be `true`.",
          "Calling `a.hashCode()` repeatedly without mutating `a` must return the same integer.",
          "If `a.hashCode() == b.hashCode()`, then `a.equals(b)` must be `true`.",
          "Unequal objects are allowed to produce the same `hashCode()` (collision).",
        ],
        correctOptionIndex: 2,
        answer: "If `a.hashCode() == b.hashCode()`, then `a.equals(b)` must be `true`.",
        explanation:
          "By the Pigeonhole Principle (infinite possible objects mapped to `2^32` `int` values), collisions are unavoidable — equal hash codes do NOT guarantee equality (e.g., `\"FB\"` and `\"Ea\"` both hash to `2236`).",
        optionExplanations: [
          "True — this is the mandatory core rule of the contract.",
          "True — determinism is required so lookup visits the same bucket as insertion.",
          "Correct (this statement is FALSE) — unequal objects can collide on the same hash code.",
          "True — collisions are handled by chaining/probing + `equals()` checks.",
        ],
      },
    },
  ],

  // =========================================================================
  // 9. Open Addressing, Probing & Rehashing (10 units)
  // =========================================================================
  "dsa-hash-open-addressing": [
    {
      id: "su-oa-1",
      title: "Separate Chaining vs Open Addressing",
      summary: [
        "- **Separate chaining**: bucket `i` holds a linked list (or tree) of colliding entries; uses extra pointers and supports `α > 1`.",
        "- **Open addressing**: **all** keys live directly inside table array `T[0..m-1]`; zero pointers, better cache locality, strictly requires **`α ≤ 1`**.",
        "- On collision, open addressing probes alternative slots using a deterministic probe sequence `h(k, 0), h(k, 1), ...`.",
        "- Example: inserting `12` keys into `m = 10` slots works directly in chaining, but **impossible** in open addressing without resizing.",
      ].join("\n"),
      keyTrap: "Open addressing never allocates external linked-list nodes — every key resides inside the single array `T`.",
      mcq: {
        id: "su-oa-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which property uniquely characterizes **open addressing** compared to separate chaining?",
        options: [
          "All keys live directly inside the bucket array with zero list pointers, so load factor `α` can never exceed `1`.",
          "Load factor `α` can grow arbitrarily large (e.g. `α = 5`) without resizing.",
          "Each bucket points to a Red-Black tree after 8 collisions.",
          "Deleting a key simply frees a linked-list node with no tombstone needed.",
        ],
        correctOptionIndex: 0,
        answer:
          "All keys live directly inside the bucket array with zero list pointers, so load factor `α` can never exceed `1`.",
        explanation:
          "Because open addressing stores keys inside the flat array `T[0..m-1]` itself (one slot per key), it avoids per-node pointers and physically caps occupancy at `n ≤ m` (`α ≤ 1`).",
        optionExplanations: [
          "Correct: flat-array storage, zero pointers, and strict `α ≤ 1` bound.",
          "Only separate chaining permits `α > 1`.",
          "That describes JDK 8 `HashMap`, which uses **separate chaining**.",
          "Open addressing requires tombstones (or backward-shift deletion) to preserve probe chains.",
        ],
      },
    },
    {
      id: "su-oa-2",
      title: "Linear Probing & Primary Clustering",
      summary: [
        "- Probe formula: **`h(k, i) = (h'(k) + i) mod m`** for `i = 0, 1, ..., m - 1`.",
        "- Always visits all `m` slots (since `gcd(1, m) = 1`), and enjoys awesome cache locality.",
        "- Suffers from **primary clustering**: long contiguous occupied runs grow **even faster** (any key hashing anywhere inside a run appends to its tail) and merge!",
        "- Example: occupied `[0..3]` catches keys hashing to `0, 1, 2,` OR `3` — `4×` higher chance to lengthen the run at slot `4`!",
      ].join("\n"),
      keyTrap: "Do not confuse **primary** clustering (linear probing: runs merge) with **secondary** clustering (quadratic probing: same-hash keys share probe path).",
      mcq: {
        id: "su-oa-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What causes **primary clustering** in linear probing?",
        options: [
          "Keys with identical initial hashes `h'(k)` jump randomly across the array.",
          "Deleting keys turns buckets into permanently unusable slots.",
          "The hash table refuses to wrap around past index `m - 1`.",
          "Contiguous runs of occupied slots grow and merge because any key hashing into the run extends its end, lengthening future probes.",
        ],
        correctOptionIndex: 3,
        answer:
          "Contiguous runs of occupied slots grow and merge because any key hashing into the run extends its end, lengthening future probes.",
        explanation:
          "In linear probing, a block of `L` consecutive occupied slots captures `L` hash values and pushes them all to the end of the block, making longer runs grow disproportionately fast.",
        optionExplanations: [
          "Same initial hash sharing a fixed probe path describes **secondary** clustering (quadratic probing).",
          "That describes tombstone accumulation, not primary clustering.",
          "Linear probing wraps around modulo `m`.",
          "Correct: long occupied runs act as magnets that grow and coalesce.",
        ],
      },
    },
    {
      id: "su-oa-3",
      title: "Quadratic Probing & Secondary Clustering",
      summary: [
        "- Probe formula: **`h(k, i) = (h'(k) + c₁·i + c₂·i²) mod m`** (commonly `h'(k) + i² mod m`).",
        "- Eliminates primary clustering (steps spread out `+1, +4, +9, ...`), **but** causes **secondary clustering**: two keys with the same `h'(k)` follow the **exact same probe path**!",
        "- Theorem: with `h'(k) + i² mod m`, insertion is **guaranteed** to find an empty slot if **`m` is prime AND `α < 0.5`** (first `⌈m/2⌉` probes are distinct!).",
        "- Example: `m = 7, h = 2` → probes `2, 3, 6, 4` (`(2+0)%7, (2+1)%7, (2+4)%7, (2+9)%7`).",
      ].join("\n"),
      keyTrap: "Quadratic probing may **fail** to find an empty slot even when empty slots exist if `α ≥ 0.5` or `m` is composite!",
      mcq: {
        id: "su-oa-q3",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An open-addressed table of size `m = 11` uses quadratic probing `h(k, i) = (h'(k) + i²) mod 11`. If `h'(k) = 5`, which slot is probed on attempt **`i = 4`**?",
        options: [
          "`9`",
          "`10`",
          "`0`",
          "`3`",
        ],
        correctOptionIndex: 1,
        answer: "`10`",
        explanation:
          "`h(k, 4) = (5 + 4²) mod 11 = (5 + 16) mod 11 = 21 mod 11 = 10`.",
        optionExplanations: [
          "Uses linear probing `(5 + 4) mod 11 = 9` instead of `i²`.",
          "Correct: `(5 + 16) mod 11 = 21 mod 11 = 10`.",
          "Adds `1` extra (`22 mod 11 = 0`).",
          "Computes `i = 3` (`(5 + 9) mod 11 = 3`) instead of `i = 4`.",
        ],
      },
    },
    {
      id: "su-oa-4",
      title: "Double Hashing & `gcd(h₂(k), m) = 1`",
      summary: [
        "- Probe formula: **`h(k, i) = (h₁(k) + i · h₂(k)) mod m`** — eliminates **both** primary and secondary clustering (`Θ(m²)` probe sequences).",
        "- Mandatory rule: `h₂(k) ≠ 0` and **`gcd(h₂(k), m) = 1`** so all `m` slots are visited before repeating.",
        "- Classic choice: prime `m` with `h₂(k) = R - (k mod R)` (prime `R < m`, always in `[1..R]`).",
        "- Example: `m = 8, h₂ = 4` (`gcd = 4`) cycles over only 2 slots (`h₁, h₁ + 4`), missing 6 slots.",
      ].join("\n"),
      keyTrap: "If `gcd(h₂(k), m) = g > 1`, the probe sequence cycles through only **`m / g` slots**, missing empty slots!",
      mcq: {
        id: "su-oa-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In double hashing with table size `m = 12`, which secondary step value `h₂(k)` guarantees the probe sequence visits **all 12 slots** before repeating?",
        options: [
          "`2`",
          "`4`",
          "`5`",
          "`6`",
        ],
        correctOptionIndex: 2,
        answer: "`5`",
        explanation:
          "Only `5` is coprime to `12` (`gcd(5, 12) = 1`), so `(h₁ + i·5) mod 12` hits all `12` slots before cycling.",
        optionExplanations: [
          "`gcd(2, 12) = 2` → visits only `12 / 2 = 6` slots.",
          "`gcd(4, 12) = 4` → visits only `12 / 4 = 3` slots.",
          "Correct: `gcd(5, 12) = 1` generates a full permutation of `0..11`.",
          "`gcd(6, 12) = 6` → visits only `12 / 6 = 2` slots.",
        ],
      },
    },
    {
      id: "su-oa-5",
      title: "Deletion Tombstone Trap (`DELETED` vs `EMPTY`)",
      summary: [
        "- Simply resetting a deleted slot to `EMPTY` **breaks lookup chains** for keys that probed past it — search stops early and falsely returns \"not found\"!",
        "- Fix: mark deleted slots with a special **`DELETED` tombstone**.",
        "- **Search** probes **past** `DELETED` (stops only at `EMPTY`); **Insert** may **reuse** a `DELETED` slot (after verifying the key isn't later in the chain to avoid duplicates!).",
        "- Example: `k1` at slot `2`, `k2` (`h=2`) probed to slot `3`. Clearing slot `2` to `EMPTY` hides `k2`!",
      ].join("\n"),
      keyTrap: "Insert must NOT stop at the first tombstone blindly when updating/deduplicating — it must remember the first tombstone and keep scanning until `EMPTY` (or finding the key).",
      mcq: {
        id: "su-oa-q5",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In an open-addressed hash table using `EMPTY`, `OCCUPIED`, and `DELETED` (tombstone) states, how should **search** and **insert** treat a `DELETED` slot?",
        options: [
          "Both search and insert stop immediately and treat it as `EMPTY`.",
          "Search stops immediately; insert skips past it.",
          "Both search and insert never reuse `DELETED` slots until the program exits.",
          "Search continues probing past `DELETED`; insert may reuse the first `DELETED` slot (while avoiding duplicate keys later in the chain).",
        ],
        correctOptionIndex: 3,
        answer:
          "Search continues probing past `DELETED`; insert may reuse the first `DELETED` slot (while avoiding duplicate keys later in the chain).",
        explanation:
          "Tombstones preserve probe-chain continuity so searches still find keys displaced past the deleted slot, while letting future inserts reclaim the slot safely.",
        optionExplanations: [
          "Stopping search at `DELETED` causes the exact same false-negative bug as marking it `EMPTY`.",
          "Reverses the roles of search and insert.",
          "Insert is allowed to reclaim tombstones; rehashes also purge them.",
          "Correct: search keeps going past tombstones; insert remembers and reuses one after checking for duplicates.",
        ],
      },
    },
    {
      id: "su-oa-6",
      title: "Successful vs Unsuccessful Probe Bounds",
      summary: [
        "- Under **uniform hashing** (`α = n / m < 1`): unsuccessful probes **`≤ 1 / (1 - α)`**; successful probes **`≤ (1 / α) · ln(1 / (1 - α))`**.",
        "- Linear probing is worse due to clustering: unsuccessful `≈ ½(1 + 1/(1 - α)²)`, successful `≈ ½(1 + 1/(1 - α))`.",
        "- Notice how both diverge sharply as `α → 1` (probability of hitting an empty slot shrinks to `1 - α`).",
        "- Example at `α = 0.9`: uniform unsuccessful `≤ 10` probes vs linear probing `≈ 50.5` probes!",
      ].join("\n"),
      keyTrap: "Linear probing has a **squared** `(1 - α)²` denominator for unsuccessful searches — blowup happens much earlier than uniform hashing.",
      mcq: {
        id: "su-oa-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Under the uniform-hashing model for open addressing, what is the upper bound on expected probes for an **unsuccessful** search when load factor **`α = 0.75`**?",
        options: [
          "`1.33` probes",
          "`4` probes",
          "`8` probes",
          "`16` probes",
        ],
        correctOptionIndex: 1,
        answer: "`4` probes",
        explanation:
          "`1 / (1 - α) = 1 / (1 - 0.75) = 1 / 0.25 = 4` probes (intuition: each slot is empty with probability `1/4`, so geometric mean tries = `4`).",
        optionExplanations: [
          "Computes `1 / α = 4/3 ≈ 1.33` instead of `1 / (1 - α)`.",
          "Correct: `1 / (1 - 0.75) = 4` expected probes.",
          "Linear probing gives `½(1 + 1/0.25²) = 8.5` (close to `8`), not uniform hashing.",
          "Computes `1 / (1 - α)² = 16`, omitting the `½(1 + ...)` factor and confusing with uniform hashing.",
        ],
      },
    },
    {
      id: "su-oa-7",
      title: "Load Factor Ceiling (`α ≤ 0.7` vs Chaining)",
      summary: [
        "- As `α → 1`, open-addressing probe counts diverge **hyperbolically** (at `α = 0.99`, uniform unsuccessful = `100`, linear ≈ `5,000`!).",
        "- Real-world open-addressed maps resize around **`α ≈ 0.5–0.7`** (Python `dict` resizes at `2/3 ≈ 0.67`; Go maps ≈ `6.5/8 ≈ 0.81` bucketed).",
        "- Separate chaining degrades linearly (`1 + α`), though still commonly resizes around `0.75` for speed.",
        "- Example: `m = 16` with resize threshold `0.75` triggers resizing once `n > 12`.",
      ].join("\n"),
      keyTrap: "Open addressing achieves `O(1)` expected time **only** when `α` is bounded away from `1` by a constant (e.g. `α ≤ 0.7`).",
      mcq: {
        id: "su-oa-q7",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why do open-addressed tables (such as Python's `dict`) resize around `α ≈ 0.67` instead of waiting until `α = 1.0`?",
        options: [
          "Expected probe lengths explode as `O(1/(1 - α))` (and `O(1/(1 - α)²)` for linear probing) as `α` nears `1`, causing severe latency spikes.",
          "Open-addressed tables cannot store more than `67%` of their allocated indices due to pointer headers.",
          "To allow separate-chaining linked lists to fit inside empty slots.",
          "Because hash functions only output numbers below `0.67 × m`.",
        ],
        correctOptionIndex: 0,
        answer:
          "Expected probe lengths explode as `O(1/(1 - α))` (and `O(1/(1 - α)²)` for linear probing) as `α` nears `1`, causing severe latency spikes.",
        explanation:
          "Near `α = 1`, finding the few remaining empty slots requires scanning large fractions of the table. Keeping at least ~30% slack preserves `O(1)` lookups and inserts.",
        optionExplanations: [
          "Correct: bounding `α` strictly below `1` keeps `1/(1 - α)` a small constant.",
          "Every array slot can technically hold one entry; the cap is for performance, not structural headers.",
          "Open addressing does not use linked lists.",
          "Hash functions span the entire range `0..m-1`.",
        ],
      },
    },
    {
      id: "su-oa-8",
      title: "Rehashing Trigger, `O(n)` Pause & Incremental Rehash",
      summary: [
        "- **Full rehash**: allocate a `2×` table (or next prime), re-hash and re-insert all live keys (**discarding tombstones!**). `O(n)` worst-case pause, `O(1)` amortized.",
        "- In latency-sensitive servers (e.g., **Redis**), a single `O(n)` pause stalls the event loop.",
        "- **Incremental rehashing**: keep **both** old and new tables alive and migrate a few buckets per operation, bounding tail latency.",
        "- Example: rehashing `10^7` keys at once pauses for hundreds of ms; Redis migrates `1` bucket per command plus background steps.",
      ].join("\n"),
      keyTrap: "You cannot copy array slots verbatim during resize — changing `m` changes `h(k) mod m`, so every key must be **re-hashed**!",
      mcq: {
        id: "su-oa-q8",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In open addressing, besides increasing `m` to reduce load factor `α`, what extra cleanup does a full rehash perform automatically?",
        options: [
          "It sorts all keys in ascending order.",
          "It converts duplicate keys into unique keys.",
          "It purges all accumulated `DELETED` tombstones that slow down unsuccessful searches.",
          "It shrinks the hash function output to 8 bits.",
        ],
        correctOptionIndex: 2,
        answer:
          "It purges all accumulated `DELETED` tombstones that slow down unsuccessful searches.",
        explanation:
          "Even with low live `n`, heavy delete/insert churn fills the table with tombstones that prevent searches from stopping early. Rehash copies only `OCCUPIED` entries, resetting all remaining slots to clean `EMPTY`.",
        optionExplanations: [
          "Hashing scatters keys pseudo-randomly; rehashing does not sort them.",
          "Hash tables already disallow duplicate keys on insert.",
          "Correct: rehashing drops every tombstone, restoring fast `EMPTY`-terminated probes.",
          "Hash output width stays unchanged (only modulo `m` changes).",
        ],
      },
    },
    {
      id: "su-oa-9",
      title: "Cache Locality: Linear Probing vs Chaining vs Double Hashing",
      summary: [
        "- **Linear probing** inspects adjacent slots (`i, i+1, i+2`) inside the **same 64-byte cache line** → often fastest in wall-clock time at `α ≤ 0.6`!",
        "- **Separate chaining** chases heap pointers across scattered cache lines (potential miss per node).",
        "- **Double hashing** jumps pseudo-randomly by `h₂(k)` — fewer theoretical probes than linear, **but** worse cache locality.",
        "- Example: Abseil **SwissTable** & Rust `hashbrown` pair flat linear probing with 1-byte SIMD metadata tags!",
      ].join("\n"),
      keyTrap: "Double hashing wins on theoretical probe count, while linear probing often wins on real CPU **nanoseconds** at moderate load.",
      mcq: {
        id: "su-oa-q9",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "At moderate load (`α = 0.5`), why is **linear probing** often faster in wall-clock time than both separate chaining and double hashing on modern CPUs?",
        options: [
          "Consecutive probes touch contiguous array slots within the same CPU cache line, avoiding pointer chasing and random memory jumps.",
          "Linear probing always produces fewer theoretical probes than double hashing.",
          "Linear probing runs in `O(log log n)` time instead of `O(1)`.",
          "Separate chaining requires disk I/O for every collision.",
        ],
        correctOptionIndex: 0,
        answer:
          "Consecutive probes touch contiguous array slots within the same CPU cache line, avoiding pointer chasing and random memory jumps.",
        explanation:
          "Modern RAM latency is orders of magnitude slower than L1 cache. Checking 4 adjacent slots already in one loaded cache line beats 1 extra pointer dereference or random DRAM fetch.",
        optionExplanations: [
          "Correct: spatial locality makes linear probing dominant at moderate load factors.",
          "Theoretically, double hashing achieves *fewer* probes because it avoids primary clustering.",
          "All three achieve `O(1)` expected time at constant `α = 0.5`.",
          "Both are strictly in-memory data structures.",
        ],
      },
    },
    {
      id: "su-oa-10",
      title: "Linear Probing Exact Insertion Trace",
      summary: [
        "- Insert each key sequentially using `slot = (k mod m + i) mod m` for the smallest `i ≥ 0` where `T[slot]` is `EMPTY`.",
        "- Wrap around from index `m - 1` back to `0`!",
        "- Example: `m = 5`, insert `7, 12, 4`: `7→2`, `12→2(full)→3`, `4→4` → `[-, -, 7, 12, 4]`.",
      ].join("\n"),
      keyTrap: "Always wrap modulo `m` when a probe hits `m - 1` — colliding keys at the end spill over into slots `0, 1, ...`!",
      mcq: {
        id: "su-oa-q10",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An empty hash table of size `m = 7` uses linear probing with `h(k) = k mod 7`. Insert keys in exact order: **`14, 21, 5, 12, 19`**. Which slot receives **`19`**, and what is the final table?",
        options: [
          "Slot `5`; `[-, 21, -, -, -, 19, 12]`",
          "Slot `4`; `[14, 21, -, -, 19, 5, 12]`",
          "Slot `3`; `[14, 21, -, 19, -, 5, 12]`",
          "Slot `2`; `[14, 21, 19, -, -, 5, 12]`",
        ],
        correctOptionIndex: 3,
        answer: "Slot `2`; `[14, 21, 19, -, -, 5, 12]`",
        explanation:
          "`14%7=0 → [0]`. `21%7=0 → 0 full → [1]`. `5%7=5 → [5]`. `12%7=5 → 5 full → [6]`. `19%7=5 → 5(5), 6(12), 0(14), 1(21) all full → [2]`! Final: `[14, 21, 19, -, -, 5, 12]`.",
        optionExplanations: [
          "Overwrites slot `5` instead of probing forward on collision.",
          "Probes past empty slot `2` and `3` incorrectly.",
          "Misses that slots `0` and `1` are occupied (`21` at `1`), then jumps over slot `2`.",
          "Correct: wraps `5 → 6 → 0 → 1 → 2`, landing `19` in slot `2`.",
        ],
      },
    },
  ],

  // =========================================================================
  // 10. Language Hash Map Internals & Real-World Bugs (10 units)
  // =========================================================================
  "dsa-hash-internals": [
    {
      id: "su-hmap-1",
      title: "Java `HashMap` Power-of-2 Capacity & `(n - 1) & hash`",
      summary: [
        "- JDK `HashMap` starts with default capacity **`16`** and load factor **`0.75`** (resize threshold = `12`).",
        "- Capacity `n` is **always a power of 2** (any requested initial capacity rounds up to the next power of 2 via `tableSizeFor()`).",
        "- Bucket index = **`(n - 1) & hash`** — fast bitwise AND equivalent to `hash % n` when `n = 2^k` (and avoids negative modulo issues!).",
        "- Example: `n = 16` (`n - 1 = 0b1111`), `hash = 45` (`0b101101`) → `45 & 15 = 13`.",
      ].join("\n"),
      keyTrap: "Passing `new HashMap<>(10)` allocates capacity **`16`**, NOT `10` (and `18` allocates **`32`**).",
      mcq: {
        id: "su-hmap-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In JDK 8+, you create `new HashMap<>(18)` and insert an entry. What is the allocated bucket-array length `n`, and which expression computes its bucket index?",
        options: [
          "`n = 18`; `hash % 18`",
          "`n = 32`; `(32 - 1) & hash` (`hash & 31`)",
          "`n = 16`; `hash & 15`",
          "`n = 24`; `hash & 23`",
        ],
        correctOptionIndex: 1,
        answer: "`n = 32`; `(32 - 1) & hash` (`hash & 31`)",
        explanation:
          "`tableSizeFor(18)` rounds `18` up to the smallest power of 2 `≥ 18`, which is `32`. Index is computed by bitmask `(n - 1) & hash` = `hash & 31`.",
        optionExplanations: [
          "`HashMap` never uses non-power-of-2 table lengths.",
          "Correct: next power of 2 after `18` is `32`, masked with `n - 1 = 31`.",
          "`16 < 18`, so it would be smaller than the requested capacity.",
          "`24` is not a power of 2; bitwise `& 23` would skip buckets with bit 3 set.",
        ],
      },
    },
    {
      id: "su-hmap-2",
      title: "JDK 8 `hash ^ (hash >>> 16)` Perturbation Function",
      summary: [
        "- When `n` is small (e.g. `16`), `(n - 1) & hash` uses only the **bottom 4 bits** — keys differing only in upper 16 bits collide catastrophically!",
        "- JDK 8 perturbs the hash: **`(h = key.hashCode()) ^ (h >>> 16)`** (unsigned right shift `>>>` shifts zeros into the top 16 bits).",
        "- XORing upper 16 bits into lower 16 bits spreads entropy cheaply in 2 CPU instructions.",
        "- Example: `h = 0x00030000` → `h ^ (h >>> 16) = 0x00030003` → bucket `3` instead of `0`!",
      ].join("\n"),
      keyTrap: "Java uses **unsigned** right shift `>>>` (not signed `>>`) so negative `hashCode()` values shift in `0`s instead of sign-extending `1`s.",
      mcq: {
        id: "su-hmap-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given `key.hashCode() = 0x00050002`, what is the perturbed JDK 8 hash `h ^ (h >>> 16)` and its bucket index in a `HashMap` of capacity `n = 16`?",
        options: [
          "`0x00050007`, bucket `7`",
          "`0x00050002`, bucket `2`",
          "`0x00050005`, bucket `5`",
          "`0x00050007`, bucket `5`",
        ],
        correctOptionIndex: 0,
        answer: "`0x00050007`, bucket `7`",
        explanation:
          "`h >>> 16 = 0x00000005`. XOR: `0x00050002 ^ 0x00000005 = 0x00050007` (since `2 ^ 5 = 0b0010 ^ 0b0101 = 0b0111 = 7`). Bucket = `0x00050007 & 0xF = 7`.",
        optionExplanations: [
          "Correct: mixes `5` into `2` via XOR giving `7`, so bucket `7`.",
          "Skips the perturbation step (raw `0x00050002 & 0xF = 2`).",
          "Replaces the low nibble with `5` instead of XORing `2 ^ 5`.",
          "Computes the perturbed hash right, then reads the wrong nibble as bucket index.",
        ],
      },
    },
    {
      id: "su-hmap-3",
      title: "JDK 8 Treeification (`8`, `64`, `6`)",
      summary: [
        "- When a bucket chain reaches **`TREEIFY_THRESHOLD = 8`** nodes, JDK 8 converts the list into a **Red-Black tree** (`O(n) → O(log n)` worst-case!).",
        "- **Crucial condition**: if total table capacity `< MIN_TREEIFY_CAPACITY (64)`, it **RESIZES** instead of treeifying!",
        "- When a tree shrinks to **`UNTREEIFY_THRESHOLD = 6`** nodes, it converts back to a linked list (gap `6..8` prevents thrashing!).",
        "- Example: inserting a 9th colliding key into a `cap = 32` map **resizes to `64`**, keeping a linked list for now.",
      ].join("\n"),
      keyTrap: "Hitting 8 nodes in a single bucket does **NOT** immediately treeify if `capacity < 64` — `HashMap` resizes first!",
      mcq: {
        id: "su-hmap-q3",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A JDK 8+ `HashMap` currently has bucket-array capacity `32`, and bucket `5` already holds `8` colliding nodes in a linked list. When a 9th key hashes into bucket `5`, what does `HashMap` do?",
        options: [
          "Immediately converts bucket `5` into a Red-Black tree at capacity `32`.",
          "Throws a `HashCollisionException`.",
          "Converts bucket `5` into an AVL tree and shrinks capacity to `16`.",
          "Resizes the bucket array to `64` instead of treeifying, because `capacity < MIN_TREEIFY_CAPACITY (64)`.",
        ],
        correctOptionIndex: 3,
        answer:
          "Resizes the bucket array to `64` instead of treeifying, because `capacity < MIN_TREEIFY_CAPACITY (64)`.",
        explanation:
          "`treeifyBin()` checks `if (tab.length < MIN_TREEIFY_CAPACITY)` (where `MIN_TREEIFY_CAPACITY = 64`) and calls `resize()` instead — often splitting the colliding bucket naturally!",
        optionExplanations: [
          "Treeification only happens when `binCount >= 8` **AND** `capacity >= 64`.",
          "Java `HashMap` never throws on hash collisions.",
          "`HashMap` uses **Red-Black** trees (not AVL) and never shrinks automatically on insert.",
          "Correct: capacity `32 < 64`, so JDK 8 doubles capacity to `64` first.",
        ],
      },
    },
    {
      id: "su-hmap-4",
      title: "`HashMap` vs `Hashtable` vs `ConcurrentHashMap` (Nulls & Locking)",
      summary: [
        "- **`HashMap`**: unsynchronized (not thread-safe); allows **`1` `null` key** and **multiple `null` values**.",
        "- **`Hashtable`** (legacy): whole-table `synchronized` methods (poor concurrency); **NO `null` key, NO `null` value**.",
        "- **`ConcurrentHashMap`**: lock-free reads + fine-grained per-bin `CAS`/`synchronized` writes; **NO `null` key, NO `null` value** (prevents ambiguous `get(k) == null` meaning absent vs mapped-to-`null` across threads!).",
        "- Example: `new ConcurrentHashMap<>().put(\"a\", null)` immediately throws `NullPointerException`.",
      ].join("\n"),
      keyTrap: "Both `Hashtable` AND `ConcurrentHashMap` reject `null` keys **and** `null` values — only `HashMap` (and `LinkedHashMap`) accepts them.",
      mcq: {
        id: "su-hmap-q4",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement about `null` keys and `null` values in Java `Map` implementations is accurate?",
        options: [
          "`ConcurrentHashMap` allows `null` values but rejects `null` keys.",
          "All three (`HashMap`, `Hashtable`, `ConcurrentHashMap`) allow one `null` key.",
          "`HashMap` allows 1 `null` key and multiple `null` values, whereas `Hashtable` and `ConcurrentHashMap` throw `NullPointerException` on either.",
          "`Hashtable` allows `null` keys when synchronized properly.",
        ],
        correctOptionIndex: 2,
        answer:
          "`HashMap` allows 1 `null` key and multiple `null` values, whereas `Hashtable` and `ConcurrentHashMap` throw `NullPointerException` on either.",
        explanation:
          "In single-threaded `HashMap`, you can disambiguate `get(k) == null` via `containsKey(k)`. In concurrent maps, state can change between those two calls, so `null` keys/values are strictly forbidden.",
        optionExplanations: [
          "`ConcurrentHashMap` forbids both `null` keys AND `null` values.",
          "`Hashtable` and `ConcurrentHashMap` forbid `null` keys completely.",
          "Correct: exact null-handling rule across all three Java maps.",
          "`Hashtable` rejects `null` unconditionally inside `put()`.",
        ],
      },
    },
    {
      id: "su-hmap-5",
      title: "C++ `std::unordered_map` Internals & Invalidation",
      summary: [
        "- The C++ standard mandates bucket-based **separate chaining** (node-based storage, guaranteeing pointer stability!).",
        "- On **rehash** (when `load_factor() > max_load_factor()`, default `1.0`): **all iterators are invalidated**, **BUT pointers & references to elements remain valid**!",
        "- Unlike `std::vector`, reallocating the bucket array only relinks existing list nodes without moving them in memory.",
        "- Example: `int& ref = m[\"k\"]; m.rehash(100);` → `ref` stays completely valid!",
      ].join("\n"),
      keyTrap: "Don't confuse `std::vector` (reallocation invalidates pointers **and** iterators) with `std::unordered_map` (rehash invalidates **iterators only** — element references stay valid!).",
      mcq: {
        id: "su-hmap-q5",
        type: "Conceptual",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In C++, a `std::unordered_map<string, int>` triggers a **rehash** during `insert()`. What happens to existing **iterators** vs existing **references/pointers** to mapped values?",
        options: [
          "All iterators are invalidated, while pointers and references to elements remain valid.",
          "Both iterators and pointers/references are invalidated (just like `std::vector`).",
          "Neither iterators nor pointers/references are ever invalidated.",
          "Pointers/references are invalidated, while iterators remain valid.",
        ],
        correctOptionIndex: 0,
        answer:
          "All iterators are invalidated, while pointers and references to elements remain valid.",
        explanation:
          "Because `std::unordered_map` uses node-based chaining, rehashing reallocates only the bucket pointer table and relinks nodes in place — element addresses never move, though bucket traversal order changes so iterators invalidate.",
        optionExplanations: [
          "Correct: unique C++ standard guarantee enabled by node-based separate chaining.",
          "Only true for contiguous containers (`std::vector`) and flat open-addressed maps, not `std::unordered_map`.",
          "Iterators are explicitly invalidated whenever a rehash occurs.",
          "Opposite of the C++ standard guarantee.",
        ],
      },
    },
    {
      id: "su-hmap-6",
      title: "C++ `std::map` (RB-Tree) vs `std::unordered_map`",
      summary: [
        "- **`std::map`**: balanced **Red-Black tree** — keys kept **sorted**, guaranteed **`O(log n)`** worst-case, supports range ops (`lower_bound`, `upper_bound`), requires `<`.",
        "- **`std::unordered_map`**: hash table — **unordered**, **`O(1)` average / `O(n)` worst-case**, requires `std::hash` + `==`.",
        "- Example: finding the smallest key `≥ 50` uses `std::map::lower_bound(50)` in `O(log n)` vs `O(n)` full scan in `unordered_map`.",
      ].join("\n"),
      keyTrap: "Default `std::unordered_map` on GCC is vulnerable to anti-hash tests (forcing `O(n²)`!) — competitive programmers use `std::map` or custom splitmix64 seed.",
      mcq: {
        id: "su-hmap-q6",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You need a C++ key-value map supporting **guaranteed worst-case `O(log n)` lookups** AND fast **range queries** (e.g., all keys in `[L, R]`). Which container is the right choice?",
        options: [
          "`std::unordered_map`",
          "`std::vector<pair<K, V>>` unsorted",
          "`std::map` (Red-Black tree)",
          "`std::unordered_multimap`",
        ],
        correctOptionIndex: 2,
        answer: "`std::map` (Red-Black tree)",
        explanation:
          "`std::map` maintains keys in sorted order inside a Red-Black tree, delivering worst-case `O(log n)` insert/lookup/delete and `O(log n + k)` range iteration via `lower_bound(L)`.",
        optionExplanations: [
          "Hash tables are unordered (`O(n)` range queries) and can degrade to `O(n)` worst-case on collisions.",
          "Unsorted vectors require `O(n)` lookups and range scans.",
          "Correct: ordered balanced BST guarantees `O(log n)` worst-case and native range queries.",
          "Also hash-based and unordered; does not support efficient range queries.",
        ],
      },
    },
    {
      id: "su-hmap-7",
      title: "Broken `equals()` & `hashCode()` Contract Bug",
      summary: [
        "- Overriding **`equals()`** **without** overriding **`hashCode()`** leaves objects inheriting `Object.hashCode()` (derived from identity/address).",
        "- Two logically equal objects (`new Key(7)` vs `new Key(7)`) land in **different buckets**, so `get()` fails even though `equals()` would return `true`!",
        "- Returning a constant `hashCode()` (e.g. `42`) is **legal** — just degrades performance to `O(n)` list / `O(log n)` tree.",
        "- Example: `map.put(new User(1), \"A\"); map.get(new User(1))` → **`null`** if `hashCode()` is missing!",
      ].join("\n"),
      keyTrap: "Always override `equals()` and `hashCode()` **together** — missing `hashCode()` breaks `HashMap`, `HashSet`, and `LinkedHashMap` silently!",
      mcq: {
        id: "su-hmap-q7",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A Java `Key` class overrides `equals()` to compare `this.id == other.id`, but forgets to override `hashCode()`. After `map.put(new Key(7), \"ok\")`, what does `map.get(new Key(7))` typically return?",
        options: [
          "`\"ok\"` because `HashMap` scans all buckets with `equals()`.",
          "`null` because the two instances usually inherit distinct default hash codes and route to different buckets.",
          "Throws `IllegalStateException` on `put()`.",
          "Throws `ClassCastException` during lookup.",
        ],
        correctOptionIndex: 1,
        answer:
          "`null` because the two instances usually inherit distinct default hash codes and route to different buckets.",
        explanation:
          "`HashMap.get()` computes the bucket from `hashCode()` first and only runs `equals()` inside that single bucket. Distinct identity hashes miss the stored bucket and return `null`.",
        optionExplanations: [
          "`HashMap` never scans unrelated buckets — that would ruin `O(1)` lookup.",
          "Correct: violated `equals`/`hashCode` contract sends lookup to the wrong bucket.",
          "Java does not enforce the override contract at compile time or runtime.",
          "No casting fails; `Key` matches the map's key type.",
        ],
      },
    },
    {
      id: "su-hmap-8",
      title: "Mutable Key Bug in Hash Maps",
      summary: [
        "- A key's bucket is fixed at **insertion time** using its hash code **then**.",
        "- Mutating any field used in `hashCode()`/`equals()` **after** `put()` leaves the entry stranded in the **old bucket**!",
        "- Subsequent `get(key)` hashes the **new** value, searches a different bucket, and returns `null` — causing an unreachable **memory leak** (entry still counted in `size()`!).",
        "- Example: `map.put(list, 1); list.add(\"x\"); map.get(list)` → **`null`** (`map.size() == 1`)! Use **immutable** keys (`String`, `Integer`, `record`, Python `tuple`).",
      ].join("\n"),
      keyTrap: "Java `HashMap` does NOT re-bucket entries automatically when a key object mutates — that is also why Python forbids mutable `list`s as `dict` keys (`TypeError: unhashable type`).",
      mcq: {
        id: "su-hmap-q8",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A mutable `Person` object (`name = \"A\"`) is inserted into a Java `HashMap` where `hashCode()` and `equals()` depend on `name`. Next, `p.setName(\"B\")` runs. What do `map.get(p)` and `map.size()` typically return?",
        options: [
          "`get(p)` returns the value; `size()` is `1`.",
          "`get(p)` throws `ConcurrentModificationException`.",
          "`get(p)` returns `null`; `size()` drops to `0`.",
          "`get(p)` returns `null`; `size()` stays `1` (stranded entry).",
        ],
        correctOptionIndex: 3,
        answer: "`get(p)` returns `null`; `size()` stays `1` (stranded entry).",
        explanation:
          "The entry remains inside the bucket for `\"A\"`. Calling `map.get(p)` hashes `\"B\"`, checks the wrong bucket, and misses it — yet the entry is still stored in the map (`size() == 1`).",
        optionExplanations: [
          "`HashMap` has no observer mechanism to move entries when a key field changes.",
          "`ConcurrentModificationException` only occurs on structural mutation during iteration.",
          "Mutating a key never deletes its entry from the bucket array.",
          "Correct: entry stays trapped in the old bucket, invisible to `get(p)` and `remove(p)`.",
        ],
      },
    },
    {
      id: "su-hmap-9",
      title: "`LinkedHashMap` Order & `O(1)` LRU Cache",
      summary: [
        "- `LinkedHashMap` extends `HashMap` by threading every entry into a **doubly linked list**.",
        "- Tracks **insertion order** (default) OR **access order** (`new LinkedHashMap<>(cap, 0.75f, true)` — every `get`/`put` moves the entry to the tail!).",
        "- Overriding `removeEldestEntry(eldest)` to return `size() > capacity` builds a complete **`O(1)` LRU Cache** in ~5 lines!",
        "- Example: cap `2`, access order: `put(1), put(2), get(1), put(3)` → evicts **`2`**, order **`1 → 3`**.",
      ].join("\n"),
      keyTrap: "With `accessOrder = true`, `LinkedHashMap` orders entries from **least recently used (head)** to **most recently used (tail)** — `get()` moves an entry to the end!",
      mcq: {
        id: "su-hmap-q9",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A `new LinkedHashMap<>(16, 0.75f, true)` evicts the eldest entry when `size() > 2`. Execute `put(1, \"A\")`, `put(2, \"B\")`, `get(1)`, `put(3, \"C\")`. Which key is evicted, and what is the iteration order of the remaining keys?",
        options: [
          "Evicts `1`; remaining `2 → 3`",
          "Evicts `2`; remaining `3 → 1`",
          "Evicts `2`; remaining `1 → 3`",
          "Evicts `3`; remaining `1 → 2`",
        ],
        correctOptionIndex: 2,
        answer: "Evicts `2`; remaining `1 → 3`",
        explanation:
          "Trace (LRU → MRU): `put(1)` → `[1]`; `put(2)` → `[1, 2]`; `get(1)` touches `1` → `[2, 1]`; `put(3)` → `[2, 1, 3]`, exceeds max size `2`, so eldest `2` is evicted → `[1, 3]`.",
        optionExplanations: [
          "Treats the map as **insertion** order (FIFO) instead of `accessOrder = true` (LRU).",
          "Lists remaining entries MRU-to-LRU; `LinkedHashMap` iterates eldest-to-newest (`1 → 3`).",
          "Correct: `get(1)` refreshed key `1`, leaving `2` as LRU to be evicted before `3`.",
          "Never evicts the most recently inserted key.",
        ],
      },
    },
    {
      id: "su-hmap-10",
      title: "JSON Object Parsing & Lookup Complexity",
      summary: [
        "- Parsing a raw JSON string of length `L` bytes into a dictionary/object scans the text once → **`O(L)`** time and `O(L)` space.",
        "- Once parsed into a hash map (Python `dict`, JS `Map`/object, Java `Map`), each key lookup runs in **`O(1)` average** time (worst-case `O(n)` under hash collisions).",
        "- Security tip: in JS, untrusted JSON keys like `__proto__` can trigger **prototype pollution** on plain objects — prefer `Map` or `Object.create(null)`.",
        "- Example: parse a 10 KB config JSON once (`O(L)`), then perform `q = 1000` reads in `O(q)` instead of re-parsing (`O(q · L)`).",
      ].join("\n"),
      keyTrap: "Key lookup inside a **parsed** JSON object is `O(1)` average, whereas looking up a key in a **raw unparsed JSON string** is `O(L)`!",
      mcq: {
        id: "su-hmap-q10",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A backend service parses a JSON object of size `L` bytes containing `n` top-level keys into a Python `dict` once, then executes `q` key lookups (ignoring key lengths). What is the total **average** time complexity?",
        options: [
          "`O(L · q)`",
          "`O(L + q)`",
          "`O(L + q · log n)`",
          "`O(n + q)`",
        ],
        correctOptionIndex: 1,
        answer: "`O(L + q)`",
        explanation:
          "Parsing reads all `L` bytes once (`O(L)`), constructing the hash table in the same linear pass; each of the `q` subsequent `dict` lookups takes `O(1)` average time (`O(q)` total).",
        optionExplanations: [
          "That happens only if you re-parse the raw JSON string on every lookup.",
          "Correct: one-time `O(L)` parse plus `q × O(1)` average hash-map lookups.",
          "`dict` is hash-based (`O(1)` average), not a sorted tree (`O(log n)`).",
          "Reading the raw string requires scanning all `L` bytes, and `L ≥ n` (values and syntax take space).",
        ],
      },
    },
  ],
};
