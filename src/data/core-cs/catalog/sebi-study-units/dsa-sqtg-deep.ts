import { CoreCSSubConceptUnit } from "@/types/core-cs";

export const DSA_SQTG_DEEP_STUDY_UNITS: Record<string, CoreCSSubConceptUnit[]> = {
  "dsa-stack-monotonic": [
    {
      id: "su-mono-1",
      title: "Increasing vs Decreasing Monotonic Stack Invariant",
      summary: [
        "- A **monotonic stack** maintains elements in strictly (or non-strictly) sorted order from **bottom → top** by popping violating elements before each push.",
        "- **Increasing stack** (pop while `top >= x`): finds **smaller** boundary elements; **decreasing stack** (pop while `top <= x`): finds **greater** boundary elements.",
        "- Example (increasing stack on `[3, 7, 5, 8]`): push `3` → `[3]`; `7` → `[3, 7]`; `5` pops `7` → `[3, 5]`; `8` → `[3, 5, 8]`.",
      ].join("\n"),
      keyTrap: "Always check whether the invariant is stated bottom → top or top → bottom, and whether equality (`<=` vs `<`) pops duplicates.",
      mcq: {
        id: "su-mono-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Starting empty, push `[9, 4, 7, 3, 5]` left-to-right onto a **strictly decreasing** monotonic stack (bottom → top, popping while `top <= x`). What is the stack content (bottom → top) at the end?",
        options: ["[9, 4, 3]", "[9, 7, 5]", "[9, 7, 3, 5]", "[5]"],
        correctOptionIndex: 1,
        answer: "[9, 7, 5]",
        explanation:
          "Trace bottom → top:\n- `9` → `[9]`\n- `4` → `[9, 4]`\n- `7` pops `4` → `[9, 7]`\n- `3` → `[9, 7, 3]`\n- `5` pops `3` → `[9, 7, 5]`.",
        optionExplanations: [
          "Ignores that `7` pops `4` and `5` pops `3`.",
          "Correct: only dominated elements (`4` and `3`) are popped, leaving strictly decreasing `[9, 7, 5]`.",
          "Violates the decreasing invariant because `5 > 3`.",
          "Wrongly pops `9` and `7`, both of which are greater than `5`.",
        ],
      },
    },
    {
      id: "su-mono-2",
      title: "Next Greater Element (Right) Dry Run",
      summary: [
        "- Store **indices** (not just values) of elements waiting for a strictly greater value to their right; the stack stays **decreasing** in value (bottom → top).",
        "- For each `i`, while stack is non-empty and `arr[st.top()] < arr[i]`, pop `idx` and set `nge[idx] = arr[i]`; then push `i`. Leftover indices get `-1`.",
        "- Trace on `[2, 1, 5, 3]`: `2` waits `[0]`; `1` waits `[0,1]`; `5` resolves `1→5` and `0→5`, push `2`; `3` waits `[2,3]` → result `[5, 5, -1, -1]`.",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: "vector<int> nge(n, -1);\nstack<int> st;\nfor (int i = 0; i < n; i++) {\n  while (!st.empty() && a[st.top()] < a[i]) {\n    nge[st.top()] = a[i]; st.pop();\n  }\n  st.push(i);\n}",
      },
      keyTrap: "When pushing equal values with strict `<`, duplicates wait together until a strictly greater element arrives (do NOT use `<=` for strictly greater NGE).",
      mcq: {
        id: "su-mono-q2",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What does the Next Greater Element (strictly greater, to the right) snippet output for `a = [4, 5, 2, 10, 8]`?",
        options: [
          "[5, 10, 10, -1, -1]",
          "[5, 10, 8, -1, -1]",
          "[10, 10, 10, -1, -1]",
          "[5, -1, 10, -1, -1]",
        ],
        correctOptionIndex: 0,
        answer: "[5, 10, 10, -1, -1]",
        explanation:
          "Trace:\n- `i=0 (4)`: st `[0]`\n- `i=1 (5)`: `5 > 4` → `nge[0]=5`, st `[1]`\n- `i=2 (2)`: st `[1, 2]`\n- `i=3 (10)`: pops `2` (`nge[2]=10`) and `1` (`nge[1]=10`), st `[3]`\n- `i=4 (8)`: st `[3, 4]`. Leftovers `3, 4` keep `-1`.",
        optionExplanations: [
          "Correct: `4→5`, `5→10`, `2→10`, and `10, 8` have no greater element to their right.",
          "Fails to resolve index `2` (`2`) when `10` arrives before `8`.",
          "Misses that `5` resolves `4` immediately at `i=1`.",
          "Fails to pop index `1` (`5`) when `10` arrives at `i=3`.",
        ],
      },
    },
    {
      id: "su-mono-3",
      title: "Next Smaller Element (Right)",
      summary: [
        "- Flip the comparison to a **monotonic increasing** stack (bottom → top): pop while `arr[st.top()] > arr[i]` and assign `nse[idx] = arr[i]`.",
        "- Unresolved indices remaining in the stack after the loop receive `-1`.",
        "- Trace on `[4, 8, 5, 2, 25]`: `5` resolves `8→5`; `2` resolves `5→2` and `4→2`; `2` and `25` remain → `[2, 5, 2, -1, -1]`.",
      ].join("\n"),
      keyTrap: "Next **Smaller** Element uses an **increasing** stack (flipping the intuition of NGE which uses a decreasing stack).",
      mcq: {
        id: "su-mono-q3",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the Next Smaller Element (strictly smaller, to the right) array for `[3, 7, 1, 7, 4]`?",
        options: [
          "[1, 1, -1, -1, -1]",
          "[1, 4, -1, 4, -1]",
          "[-1, 1, -1, 4, -1]",
          "[1, 1, -1, 4, -1]",
        ],
        correctOptionIndex: 3,
        answer: "[1, 1, -1, 4, -1]",
        explanation:
          "Trace (increasing stack):\n- `i=0 (3)`: st `[0]`\n- `i=1 (7)`: st `[0, 1]`\n- `i=2 (1)`: pops `1` (`nse[1]=1`) and `0` (`nse[0]=1`), st `[2]`\n- `i=3 (7)`: st `[2, 3]`\n- `i=4 (4)`: pops `3` (`nse[3]=4`), st `[2, 4]`. Leftovers `2, 4` get `-1`.",
        optionExplanations: [
          "Misses that `4` resolves the second `7` at index `3`.",
          "The nearest smaller element right of the first `7` is `1`, not `4`.",
          "Misses that `1` at index `2` is strictly smaller than `3`.",
          "Correct: `3→1`, `7→1`, `1→-1`, `7→4`, `4→-1`.",
        ],
      },
    },
    {
      id: "su-mono-4",
      title: "Previous Greater & Previous Smaller Element",
      summary: [
        "- Scan **left → right**, pop all dominated elements first, then read `st.top()` as the answer (or `-1` if empty) **before** pushing the current element.",
        "- Previous Greater: pop while `st.top() <= x` (keeps strictly decreasing stack). Previous Smaller: pop while `st.top() >= x` (keeps strictly increasing stack).",
        "- Trace (Previous Greater on `[10, 4, 6, 12, 8]`): `10→-1`, `4→10`, `6` pops `4` → `10`, `12` pops `6,10` → `-1`, `8→12`.",
      ].join("\n"),
      keyTrap: "Using `<` instead of `<=` when computing strictly Previous Greater leaves an equal value on top and falsely reports it as greater.",
      mcq: {
        id: "su-mono-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the **Previous Smaller Element** (strictly smaller, to the left; `-1` if none) array for `[2, 5, 3, 7, 1, 6]`?",
        options: [
          "[-1, 2, 2, 3, 1, 1]",
          "[-1, 2, 5, 3, -1, 1]",
          "[-1, 2, 2, 3, -1, 1]",
          "[-1, -1, 2, 3, -1, 1]",
        ],
        correctOptionIndex: 2,
        answer: "[-1, 2, 2, 3, -1, 1]",
        explanation:
          "Pop while `st.top() >= x`, record top (else `-1`), then push `x`:\n- `2`: `-1`, st `[2]`\n- `5`: `2`, st `[2,5]`\n- `3`: pops `5` → `2`, st `[2,3]`\n- `7`: `3`, st `[2,3,7]`\n- `1`: pops `7,3,2` → `-1`, st `[1]`\n- `6`: `1`, st `[1,6]`.",
        optionExplanations: [
          "Reports `1` as its own previous smaller element instead of `-1`.",
          "Reports `5` for `3`, even though `5 > 3`.",
          "Correct: every entry is the nearest strictly smaller value strictly to its left.",
          "Reports `-1` for `5` even though `2` sits to its left.",
        ],
      },
    },
    {
      id: "su-mono-5",
      title: "Circular Next Greater Element (`2n` Modulo Loop)",
      summary: [
        "- Treat a circular array of length `n` as duplicated by looping `i` from `0` to `2n - 1` and reading `a[i % n]`.",
        "- Pop any stack index `idx` with `a[idx] < a[i % n]` and set `nge[idx] = a[i % n]`; **only push `i`** during the first pass (`i < n`).",
        "- Trace on `[3, 1, 2]`: first pass resolves `1→2` (leaves `0, 2`); second pass at `i=3 (3)` resolves `2→3` while `0 (3)` stays unresolved → `[-1, 2, 3]`.",
      ].join("\n"),
      keyTrap: "Pushing indices during the second pass (`i >= n`) can overwrite already-resolved entries or create duplicate stack work.",
      mcq: {
        id: "su-mono-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the Circular Next Greater Element array for `[2, 1, 4, 3]` (wrapping around from index `3` to index `0`)?",
        options: [
          "[4, 4, -1, -1]",
          "[4, 4, -1, 4]",
          "[4, 2, -1, 4]",
          "[3, 4, -1, 4]",
        ],
        correctOptionIndex: 1,
        answer: "[4, 4, -1, 4]",
        explanation:
          "First pass (`i=0..3`): `i=2 (4)` resolves `1→4` and `0→4`; stack holds `[2 (4), 3 (3)]`. Second pass (`i=4..7`): `i=4 (2)` and `i=5 (1)` do not beat `3`; `i=6 (4)` resolves `3→4`. Index `2` (`4`) is the global max → `-1`.",
        optionExplanations: [
          "Misses the wrap-around from index `3` (`3`) to index `2` (`4`).",
          "Correct: `2→4`, `1→4`, `4→-1`, and `3` wraps around to `4`.",
          "Reports `2` for `1`, scanning left instead of right.",
          "Skips `4` (at index `2`) and picks `3` (at index `3`) as the next greater element for `2`.",
        ],
      },
    },
    {
      id: "su-mono-6",
      title: "Stock Span Problem & Consecutive-Days Formula",
      summary: [
        "- **Span** on day `i` = count of consecutive days up to and including day `i` with `price <= price[i]`.",
        "- Maintain a strictly decreasing stack of day indices: pop while `price[st.top()] <= price[i]`, then **`span[i] = st.empty() ? i + 1 : i - st.top()`**, and push `i`.",
        "- Trace on `[100, 80, 60, 70]`: spans are `1, 1, 1`, and on day `3` (`70`) popping `2` (`60`) leaves `1` (`80`) → `3 - 1 = 2`.",
      ].join("\n"),
      keyTrap: "When popping stops on equal prices (`<=`), remember the span counts **consecutive days with price ≤ today's**, so equal prior days ARE included in the span.",
      mcq: {
        id: "su-mono-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given daily prices `[100, 80, 60, 70, 60, 75, 85]` (0-indexed days `0..6`), what are the stock spans for day `5` (`price = 75`) and day `6` (`price = 85`)?",
        options: ["3 and 5", "3 and 6", "4 and 7", "4 and 6"],
        correctOptionIndex: 3,
        answer: "4 and 6",
        explanation:
          "Trace stack indices:\n- `0(100)`: span `1`, st `[0]`\n- `1(80)`: span `1`, st `[0,1]`\n- `2(60)`: span `1`, st `[0,1,2]`\n- `3(70)`: pop `2`, span `3-1=2`, st `[0,1,3]`\n- `4(60)`: span `4-3=1`, st `[0,1,3,4]`\n- `5(75)`: pop `4,3`, top `1(80)` → span `5-1 = 4`, st `[0,1,5]`\n- `6(85)`: pop `5,1`, top `0(100)` → span `6-0 = 6`, st `[0,6]`.",
        optionExplanations: [
          "Off by one on both days (forgets to include the current day itself).",
          "Day `5` covers days `2, 3, 4, 5` (4 consecutive days `60, 70, 60, 75`), not 3.",
          "Day `6` stops at day `0` (`100 > 85`), so span is `6`, not `7`.",
          "Correct: `5 - 1 = 4` (days `2..5`) and `6 - 0 = 6` (days `1..6`).",
        ],
      },
    },
    {
      id: "su-mono-7",
      title: "Largest Rectangle in Histogram `(R - L - 1) × H`",
      summary: [
        "- Each bar `i` of height `H = h[i]` extends left to `L` (previous strictly smaller index, or `-1`) and right to `R` (next strictly smaller index, or `n`).",
        "- Exact width formula: **`width = R - L - 1`**, area = **`H × (R - L - 1)`**.",
        "- Single-pass trick: maintain an increasing stack and append sentinel height `0` at index `n` to flush all remaining bars in `O(n)`.",
      ].join("\n"),
      keyTrap: "Using `R - L` instead of `R - L - 1` over-counts width by 1 because **neither** boundary bar `L` nor `R` can be included in the rectangle.",
      mcq: {
        id: "su-mono-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For histogram bar heights `[2, 4, 3, 5, 1]` (indices `0..4`), what is the maximum rectangular area and which `(L, R, width)` achieves it?",
        options: [
          "Area `9` from bar `i = 2` (`H = 3`, `L = 0`, `R = 4`, `width = 3`)",
          "Area `8` from bar `i = 0` (`H = 2`, `L = -1`, `R = 4`, `width = 4`)",
          "Area `12` from bar `i = 2` (`H = 3`, `L = 0`, `R = 4`, `width = 4`)",
          "Area `10` from bar `i = 3` (`H = 5`, `L = 2`, `R = 4`, `width = 2`)",
        ],
        correctOptionIndex: 0,
        answer: "Area `9` from bar `i = 2` (`H = 3`, `L = 0`, `R = 4`, `width = 3`)",
        explanation:
          "Check every bar's maximal width `R - L - 1`:\n- `i=0 (2)`: `L=-1, R=4` → `4 × 2 = 8`\n- `i=1 (4)`: `L=0, R=2` → `1 × 4 = 4`\n- `i=2 (3)`: `L=0, R=4` → `3 × 3 = 9` (bars `1, 2, 3`)\n- `i=3 (5)`: `L=2, R=4` → `1 × 5 = 5`\n- `i=4 (1)`: `L=-1, R=5` → `5 × 1 = 5`.",
        optionExplanations: [
          "Correct: bar `i=2` spans indices `1, 2, 3` (`width = 4 - 0 - 1 = 3`), giving `3 × 3 = 9`.",
          "Valid rectangle of area `8`, but smaller than `9`.",
          "Uses `R - L = 4` instead of `R - L - 1 = 3`, wrongly including a boundary bar.",
          "Includes bar `i=2` (`H=3`) or `i=4` (`H=1`), neither of which reaches height `5`.",
        ],
      },
    },
    {
      id: "su-mono-8",
      title: "Trapping Rain Water: Monotonic Stack vs Two-Pointer",
      summary: [
        "- **Monotonic decreasing stack** traps water **horizontally**: when `h[i] > h[st.top()]`, pop `mid`; if stack is non-empty, `left = st.top()`, `w = i - left - 1`, `water += w × (min(h[left], h[i]) - h[mid])`.",
        "- **Two-pointer** traps water **vertically** using running `leftMax` and `rightMax` in `O(n)` time and **`O(1)` auxiliary space** (vs stack's `O(n)` space).",
        "- Trace on `[3, 0, 2, 0, 4]`: vertical column water is `0 + 3 + 1 + 3 + 0 = 7` (stack layers: `2 + 2 + 3 = 7`).",
      ].join("\n"),
      keyTrap: "After popping `mid` in the stack method, if the stack becomes **empty**, no left wall exists — do NOT add water for that pop.",
      mcq: {
        id: "su-mono-q8",
        type: "Multi-Concept",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many total units of water are trapped by elevation map `[2, 0, 1, 0, 3]`, and what is the auxiliary space complexity of the optimal two-pointer solution?",
        options: [
          "`4` units; `O(1)` auxiliary space",
          "`5` units; `O(n)` auxiliary space",
          "`5` units; `O(1)` auxiliary space",
          "`6` units; `O(1)` auxiliary space",
        ],
        correctOptionIndex: 2,
        answer: "`5` units; `O(1)` auxiliary space",
        explanation:
          "Vertical check: `maxLeft = [2,2,2,2,3]`, `maxRight = [3,3,3,3,3]`; water at each index = `min(L,R) - h[i]` → `0, 2, 1, 2, 0` (sum = **`5`**). Stack layers confirm: `i=2` pops `1` (+1); `i=4` pops `3` (+1) and `2` (+3) → `5`. Two-pointer tracks only `l, r, leftMax, rightMax` in **`O(1)`** space.",
        optionExplanations: [
          "Misses the 1 unit trapped above bar `i = 2` (`height = 1`).",
          "Water count is right, but `O(n)` space describes the stack/prefix-max approach, not two-pointer.",
          "Correct: `2 + 1 + 2 = 5` units using `O(1)` auxiliary space with two pointers.",
          "Over-counts by 1 unit (uses `3` instead of `min(2, 3) = 2` as bounding wall height).",
        ],
      },
    },
    {
      id: "su-mono-9",
      title: "Sum of Subarray Minimums (Contribution Trick)",
      summary: [
        "- Sum over all `n(n+1)/2` subarrays in `O(n)` by summing each element's contribution: **`arr[i] × leftDist[i] × rightDist[i]`**.",
        "- **Duplicate tie-breaking**: use **strict `<`** on one side (previous strictly smaller) and **non-strict `<=`** on the other (next smaller-or-equal) so each subarray with tied minimums is counted **once**.",
        "- Trace on `[3, 1, 2, 4]`: `3(1×1) + 1(2×3) + 2(1×2) + 4(1×1) = 3 + 6 + 4 + 4 = 17`.",
      ].join("\n"),
      keyTrap: "Using strict `<` on BOTH sides double-counts subarrays with duplicate minimums; using `<=` on BOTH sides misses them entirely.",
      mcq: {
        id: "su-mono-q9",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using previous strictly smaller (`<`) and next smaller-or-equal (`<=`) distances, what is the sum of subarray minimums for `[2, 2, 1]`?",
        options: ["7", "9", "11", "8"],
        correctOptionIndex: 1,
        answer: "9",
        explanation:
          "Contributions:\n- `i=0 (2)`: `L=1` (no prev `<`), `R=1` (next `<=` is `i=1`) → `2 × 1 × 1 = 2`\n- `i=1 (2)`: `L=2` (no prev `<`), `R=1` (next `<=` is `i=2`) → `2 × 2 × 1 = 4`\n- `i=2 (1)`: `L=3`, `R=1` → `1 × 3 × 1 = 3`\nTotal = `2 + 4 + 3 = 9` (matches `[2]=2, [2]=2, [1]=1, [2,2]=2, [2,1]=1, [2,2,1]=1`).",
        optionExplanations: [
          "Result of using `<=` on both sides, which skips `[2, 2]` completely.",
          "Correct: asymmetric `<` and `<=` counts `[2, 2]` once via index `1`, giving `9`.",
          "Result of using strict `<` on both sides, double-counting `[2, 2]`.",
          "Drops 1 from index `2`'s contribution.",
        ],
      },
    },
    {
      id: "su-mono-10",
      title: "Why Amortized Time Is `O(n)` (Max 1 Push + 1 Pop)",
      summary: [
        "- The nested `while` inside the `for` loop looks `O(n^2)`, but **aggregate analysis** proves total work is **`O(n)`**.",
        "- Each of the `n` elements is pushed onto the stack **exactly once** and popped **at most once** → total push+pop operations `<= 2n`.",
        "- Trace on `[10, 9, 8, 7, 6, 15]` (`n = 6`): the final iteration alone executes `5` pops, yet total operations across the whole loop = `6` pushes + `5` pops = `11`.",
      ].join("\n"),
      keyTrap: "Worst-case pops inside a *single* loop iteration can be `n - 1` (`O(n)`), but the **amortized** cost per element stays `O(1)`.",
      mcq: {
        id: "su-mono-q10",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "During a standard Next Greater Element pass on `[10, 9, 8, 7, 6, 15]` (`n = 6`), what is the maximum number of pops in a **single** iteration, and the **total** count of push + pop operations?",
        options: [
          "`6` pops in one iteration; `12` total operations",
          "`5` pops in one iteration; `15` total operations",
          "`1` pop per iteration; `11` total operations",
          "`5` pops in one iteration; `11` total operations",
        ],
        correctOptionIndex: 3,
        answer: "`5` pops in one iteration; `11` total operations",
        explanation:
          "Indices `0..4` (`10, 9, 8, 7, 6`) push without popping (5 pushes). When `i = 5 (15)` arrives, it pops all `5` waiting indices in one burst, then pushes `5` (6th push). Total = `6 + 5 = 11 <= 2n (12)` → `O(n)` overall.",
        optionExplanations: [
          "Index `5` (`15`) is pushed *after* the `while` loop, so only 5 prior elements can be popped.",
          "Confuses total ops with the `O(n^2)` triangular sum; each element is popped at most once.",
          "All 5 prior decreasing elements pop during the single `i = 5` iteration.",
          "Correct: 5 pops on `15`, plus 6 total pushes across the array = 11 operations.",
        ],
      },
    },
  ],

  "dsa-queue-circular": [
    {
      id: "su-cque-1",
      title: "Linear Queue Wasted-Slots False Overflow",
      summary: [
        "- In a non-circular (linear) array queue of capacity `N`, `front` and `rear` only march forward; dequeuing frees slots `0..front-1` that can never be reused.",
        "- **False overflow**: `rear == N - 1` reports full even when `front > 0` leaves vacated slots at the front.",
        "- Trace (`N = 4`): enqueue 4 (`front=0, rear=3`), dequeue 2 (`front=2, rear=3`) → 2 elements present, slots `0` and `1` wasted, next enqueue fails.",
      ].join("\n"),
      keyTrap: "Shifting elements left on every dequeue fixes false overflow only at the cost of turning `dequeue()` into `O(n)` instead of `O(1)`.",
      mcq: {
        id: "su-cque-q1",
        type: "Scenario",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A linear (non-circular) 0-indexed array queue of capacity `N = 5` starts empty (`front = -1, rear = -1`). After 5 enqueues and 3 dequeues, a 6th enqueue is attempted. What happens?",
        options: [
          "False overflow occurs because `rear == 4`, even though slots `0, 1, 2` are empty",
          "The new element wraps around and is stored at index `0`",
          "Dequeue shifts elements left automatically so index `2` receives the new item",
          "The queue reports empty because `front > rear`",
        ],
        correctOptionIndex: 0,
        answer: "False overflow occurs because `rear == 4`, even though slots `0, 1, 2` are empty",
        explanation:
          "After 5 enqueues: `front = 0, rear = 4`. After 3 dequeues: `front = 3, rear = 4` (2 live items at indices `3, 4`). Because a linear queue checks `rear == N - 1` (`4 == 4`), it rejects the enqueue despite 3 unused slots.",
        optionExplanations: [
          "Correct: without modulo wrap-around, `rear` stays pinned at `N - 1 = 4`.",
          "Wrap-around requires a circular queue using `% N`, not a linear queue.",
          "A standard linear queue performs `O(1)` dequeue by advancing `front`, not shifting.",
          "Here `front = 3 <= rear = 4`, so 2 items remain.",
        ],
      },
    },
    {
      id: "su-cque-2",
      title: "Circular Modulo Wrap `(rear + 1) % N` & `(front + 1) % N`",
      summary: [
        "- A circular queue treats indices `0..N-1` as a ring using modulo arithmetic: **`rear = (rear + 1) % N`** on enqueue, **`front = (front + 1) % N`** on dequeue.",
        "- Both operations remain **`O(1)`** with zero element shifting and reuse vacated front slots immediately.",
        "- Trace (`N = 5`, `rear = 4`): `(4 + 1) % 5 = 0`, wrapping seamlessly to index `0` (provided slot `0` is free).",
      ].join("\n"),
      keyTrap: "Using `% (N - 1)` instead of `% N` skips index `N - 1` completely and shrinks the ring buffer by one slot.",
      mcq: {
        id: "su-cque-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a circular queue of capacity `N = 6` (inclusive `front`/`rear` pointing to first and last occupied elements), currently `front = 4` and `rear = 5`. After **2 enqueues** and **1 dequeue**, what are `(front, rear)`?",
        options: [
          "`(5, 2)`",
          "`(4, 1)`",
          "`(5, 1)`",
          "`(0, 1)`",
        ],
        correctOptionIndex: 2,
        answer: "`(5, 1)`",
        explanation:
          "2 enqueues advance `rear`: `(5 + 1) % 6 = 0`, then `(0 + 1) % 6 = 1` (live items at `4, 5, 0, 1`). 1 dequeue advances `front`: `(4 + 1) % 6 = 5` (live items at `5, 0, 1`).",
        optionExplanations: [
          "Wraps `rear` using `% 5` or adds 3 instead of 2 to `rear`.",
          "Forgets to advance `front` for the dequeue.",
          "Correct: `front = (4 + 1) % 6 = 5` and `rear = (5 + 2) % 6 = 1`.",
          "Advances `front` twice instead of once.",
        ],
      },
    },
    {
      id: "su-cque-3",
      title: "Full Condition `(rear + 1) % N == front` (1 Empty Slot)",
      summary: [
        "- Without an extra `count` field, a full ring and an empty ring would both satisfy `front == rear` if all `N` slots were used.",
        "- Standard disambiguation leaves **1 sentinel slot empty**: **full** when `(rear + 1) % N == front`, **empty** when `front == rear` (with `rear` as next-write index).",
        "- Usable capacity of an `N`-slot array becomes **`N - 1`**. Trace (`N = 4`, `front = 0`): inserting 3 items leaves `rear = 3`; `(3 + 1) % 4 == 0 == front` → full!",
      ].join("\n"),
      keyTrap: "Always read carefully whether the question sacrifices 1 slot (`N - 1` usable) or uses `front = -1` / `count` (`N` usable).",
      mcq: {
        id: "su-cque-q3",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A circular queue backed by an array of size `N = 8` uses **no** `count` variable and checks empty as `front == rear` and full as `(rear + 1) % N == front`. What is the maximum number of elements it can hold simultaneously?",
        options: ["8", "7", "6", "9"],
        correctOptionIndex: 1,
        answer: "7",
        explanation:
          "One slot must remain permanently vacant so the full state `(rear + 1) % 8 == front` never collides with the empty state `front == rear`. Thus usable capacity = `N - 1 = 7`.",
        optionExplanations: [
          "Filling all 8 slots makes `rear == front`, indistinguishable from empty.",
          "Correct: sacrificing 1 sentinel slot gives capacity `8 - 1 = 7`.",
          "Only 1 slot is sacrificed, not 2.",
          "Cannot exceed the backing array size `8`.",
        ],
      },
    },
    {
      id: "su-cque-4",
      title: "Empty Condition: `front == rear` vs `front == -1`",
      summary: [
        "- **Write-pointer style** (`front` = next read, `rear` = next write): empty is `front == rear`; capacity is `N - 1` (1 wasted slot).",
        "- **Sentinel style** (`front` = first item, `rear` = last item; empty is `front == -1, rear == -1`): capacity is **all `N` slots**, full when `(rear + 1) % N == front`.",
        "- Trace (sentinel style, `N = 5`): one item at index `3` (`front = 3, rear = 3`); on dequeue, since `front == rear`, reset **`front = -1, rear = -1`**.",
      ].join("\n"),
      keyTrap: "In sentinel style (`front == -1` empty), forgetting the `if (front == rear) front = rear = -1;` branch leaves `front` pointing past `rear` on an empty queue.",
      mcq: {
        id: "su-cque-q4",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a sentinel-based circular queue (`N = 5`, empty iff `front == -1`), a single element sits at index `3` (`front = 3, rear = 3`). After a valid `dequeue()`, what must `(front, rear)` become?",
        options: [
          "`(4, 3)`",
          "`(0, 0)`",
          "`(3, 2)`",
          "`(-1, -1)`",
        ],
        correctOptionIndex: 3,
        answer: "`(-1, -1)`",
        explanation:
          "When `front == rear` (and `!= -1`), the queue holds exactly one element. Removing it empties the queue, so both pointers must reset to the empty sentinel `-1` rather than advancing `front` to `4`.",
        optionExplanations: [
          "Advancing `front` to `4` leaves a phantom full/non-empty state (`(3+1)%5 == 4`).",
          "Sets both indices to valid slot `0`, which falsely indicates 1 item lives at index `0`.",
          "Decrements `rear` instead of resetting to empty sentinel `-1`.",
          "Correct: emptying the last element resets `front = rear = -1`.",
        ],
      },
    },
    {
      id: "su-cque-5",
      title: "Using a `count` Variable to Utilize All `N` Slots",
      summary: [
        "- Storing an integer **`count`** (`size`) removes the full-vs-empty ambiguity completely without wasting any array slot.",
        "- Predicates become trivial: `isEmpty()` is `count == 0`, `isFull()` is `count == N`, `size()` is `O(1)` directly.",
        "- Trace (`N = 4`, `front = 0, rear = 0, count = 0`): after 4 enqueues, `front = 0, rear = 0, count = 4` → full with **all 4 slots occupied**.",
      ].join("\n"),
      keyTrap: "With `count` tracking fullness, you no longer check `(rear + 1) % N == front` — doing so wastes a slot unnecessarily.",
      mcq: {
        id: "su-cque-q5",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A circular queue of array size `N = 6` maintains `front`, `rear`, and `count` (all initialized to `0`, `rear` = next-write index). After 6 enqueues, 2 dequeues, and 2 enqueues, what are `front`, `rear`, `count`, and `isFull()`?",
        options: [
          "`front = 2, rear = 2, count = 6, isFull() = true`",
          "`front = 2, rear = 2, count = 6, isFull() = false`",
          "`front = 2, rear = 1, count = 5, isFull() = true`",
          "`front = 0, rear = 2, count = 6, isFull() = true`",
        ],
        correctOptionIndex: 0,
        answer: "`front = 2, rear = 2, count = 6, isFull() = true`",
        explanation:
          "6 enqueues: `front=0, rear=(0+6)%6=0, count=6`. 2 dequeues: `front=2, rear=0, count=4`. 2 enqueues: `front=2, rear=(0+2)%6=2, count=6`. Because `count == N (6)`, `isFull()` is `true` even though `front == rear`.",
        optionExplanations: [
          "Correct: `count == 6` distinguishes full from empty when `front == rear == 2`.",
          "Fails to recognize `count == N` as full.",
          "Wrongly caps capacity at `N - 1 = 5` despite having a `count` variable.",
          "Forgets that 2 dequeues advance `front` from `0` to `2`.",
        ],
      },
    },
    {
      id: "su-cque-6",
      title: "Exact Element-Count Formula `(rear - front + N) % N`",
      summary: [
        "- Write-pointer convention (`front` = read index, `rear` = next-write index, capacity `N - 1`): count = **`(rear - front + N) % N`**.",
        "- Inclusive convention (`front` = first item, `rear` = last item, non-empty): count = **`(rear - front + N) % N + 1`**.",
        "- Why **`+ N`**? Prevents negative remainders in C/C++/Java when `rear < front`. Trace (`N = 8`, write-ptr, `front = 6, rear = 2`): `(2 - 6 + 8) % 8 = 4` (slots `6, 7, 0, 1`).",
      ].join("\n"),
      keyTrap: "In C, C++, and Java, `(-4) % 8` evaluates to `-4`, NOT `4` — dropping `+ N` produces negative queue sizes after wrap-around.",
      mcq: {
        id: "su-cque-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a write-pointer circular queue of array size `N = 10` (`front` = first element, `rear` = next free write slot), currently `front = 7` and `rear = 3`. How many elements are currently stored, and which slots hold them?",
        options: [
          "4 elements (`3, 4, 5, 6`)",
          "5 elements (`7, 8, 9, 0, 1`)",
          "6 elements (`7, 8, 9, 0, 1, 2`)",
          "7 elements (`7, 8, 9, 0, 1, 2, 3`)",
        ],
        correctOptionIndex: 2,
        answer: "6 elements (`7, 8, 9, 0, 1, 2`)",
        explanation:
          "Apply `(rear - front + N) % N = (3 - 7 + 10) % 10 = 6`. Because `rear = 3` is the **next free write** slot, occupied indices run from `7` up to `2` inclusive: `7, 8, 9, 0, 1, 2` (6 items).",
        optionExplanations: [
          "Computes `front - rear = 4` instead of wrapping forward from `front` to `rear`.",
          "Off by one (stops at `1` instead of `2`).",
          "Correct: `(3 - 7 + 10) % 10 = 6` slots (`7, 8, 9, 0, 1, 2`).",
          "Treats `rear = 3` as occupied (inclusive convention), which gives `(rear - front + N) % N + 1 = 7`.",
        ],
      },
    },
    {
      id: "su-cque-7",
      title: "Power-of-2 Ring Buffer Bitmask `(i + 1) & (N - 1)`",
      summary: [
        "- When buffer capacity **`N = 2^k`** (e.g., `8, 16, 1024`), `x % N` equals **`x & (N - 1)`** because `N - 1` is a mask of `k` trailing `1`-bits.",
        "- Bitwise AND avoids expensive integer modulo/division instructions — standard in Linux kfifo, LMAX Disruptor, and audio ring buffers.",
        "- Trace (`N = 8`, mask `7 = 0111₂`): `(7 + 1) & 7 = 8 & 7 = 0`. Compare non-power-of-2 `N = 6`: `6 & 5 = 4 ≠ 0` (broken!).",
      ].join("\n"),
      keyTrap: "Using `& (N - 1)` when `N` is NOT a power of 2 silently corrupts wrap-around indices instead of throwing an error.",
      mcq: {
        id: "su-cque-q7",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A ring buffer replaces `(i + 1) % N` with `(i + 1) & (N - 1)`. Which pair correctly states the wrap result for `N = 16, i = 15` and the reason `N = 10, i = 9` fails?",
        options: [
          "`15 → 0`; for `N = 10`, `10 & 9 = 0` so it only fails at `i = 10`",
          "`15 → 15`; for `N = 10`, `10 & 9 = 8`",
          "`15 → 0`; for `N = 10`, `10 & 9 = 1` instead of `0`",
          "`15 → 0`; for `N = 10`, `10 & 9 = 8` instead of `0`",
        ],
        correctOptionIndex: 3,
        answer: "`15 → 0`; for `N = 10`, `10 & 9 = 8` instead of `0`",
        explanation:
          "For `N = 16 = 2^4`: `(15 + 1) & 15 = 10000₂ & 01111₂ = 0`. For `N = 10`: `(9 + 1) & 9 = 10 & 9 = 1010₂ & 1001₂ = 1000₂ = 8 ≠ 0`, skipping slots `0..7`.",
        optionExplanations: [
          "`10 & 9` is `8` (`1010 & 1001 = 1000`), not `0`.",
          "`16 & 15 = 0`, not `15`.",
          "`1010₂ & 1001₂ = 1000₂ = 8`, not `1`.",
          "Correct: `N = 16` wraps cleanly to `0`, while `N = 10` jumps to `8`.",
        ],
      },
    },
    {
      id: "su-cque-8",
      title: "Ring Buffer Overwrite vs Block Mode (Audio / Logs)",
      summary: [
        "- **Block / reject mode**: when full, reject new writes or pause producer until space frees (network packet queues, job queues where loss is unacceptable).",
        "- **Overwrite mode**: when full, write the new item over the **oldest** slot and advance **`front = (front + 1) % N`** so the buffer always retains the latest `N` entries (telemetry, rolling logs, audio capture).",
        "- Trace (`N = 3` overwrite, `[A, B, C]` with `front = 0`): writing `D` replaces `A` and shifts `front` to `1` → FIFO read yields `B, C, D`.",
      ].join("\n"),
      keyTrap: "In overwrite mode, forgetting to advance `front` alongside `rear` when full causes the next dequeue to skip items or return the *newest* item as oldest.",
      mcq: {
        id: "su-cque-q8",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A fixed-size `N = 4` circular log buffer runs in **overwrite mode**. Entries `L1, L2, L3, L4, L5, L6` are written sequentially with no reads in between. In what order are the remaining entries read out?",
        options: [
          "L1, L2, L3, L4",
          "L3, L4, L5, L6",
          "L6, L5, L4, L3",
          "L5, L6, L3, L4",
        ],
        correctOptionIndex: 1,
        answer: "L3, L4, L5, L6",
        explanation:
          "After `L1..L4`, buffer is `[L1, L2, L3, L4]` with `front = 0`. `L5` overwrites `L1` and moves `front = 1` → `[L5, L2, L3, L4]`. `L6` overwrites `L2` and moves `front = 2` → `[L5, L6, L3, L4]`. Reading FIFO from `front = 2` returns `L3, L4, L5, L6`.",
        optionExplanations: [
          "That is reject/drop-new mode, not overwrite mode.",
          "Correct: `L5` evicts `L1` and `L6` evicts `L2`, leaving `L3, L4, L5, L6` in FIFO order.",
          "Reverses FIFO into LIFO (stack order).",
          "Lists raw backing-array indices `0..3` instead of reading starting at `front = 2`.",
        ],
      },
    },
    {
      id: "su-cque-9",
      title: "Exact Enqueue / Dequeue State Trace",
      summary: [
        "- Track `front`, `rear`, and every array slot after each operation — especially when `rear` wraps past `N - 1` while `front > 0`.",
        "- Sentinel convention (`N = 4`, empty `-1`): `enq(10)`→`(0,0)`; `enq(20)`→`(0,1)`; `enq(30)`→`(0,2)`; `deq()`→`10`, `(1,2)`; `enq(40)`→`(1,3)`; `enq(50)`→`(1,0)` (slot `0` holds `50`!).",
        "- Notice that array slot `0` now stores the **newest** element (`50`), while `front = 1` still points to the oldest (`20`).",
      ].join("\n"),
      keyTrap: "Do not confuse raw array index order (`0..N-1`) with logical FIFO order (`front → ... → rear`).",
      mcq: {
        id: "su-cque-q9",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On an empty sentinel circular queue of size `N = 5` (`front = rear = -1`), run: `enq(A), enq(B), enq(C), deq(), enq(D), enq(E), enq(F), deq()`. What are `(front, rear)` and the values dequeued?",
        options: [
          "`(2, 0)`; dequeued `A, B`",
          "`(1, 0)`; dequeued `A, B`",
          "`(2, 4)`; dequeued `A, B`",
          "`(2, 0)`; dequeued `A, F`",
        ],
        correctOptionIndex: 0,
        answer: "`(2, 0)`; dequeued `A, B`",
        explanation:
          "Trace `[0, 1, 2, 3, 4]`:\n- `enq A, B, C`: `f=0, r=2`, `[A, B, C, _, _]`\n- `deq()` returns `A`: `f=1, r=2`\n- `enq D, E`: `f=1, r=4`, `[_, B, C, D, E]`\n- `enq F`: `r=(4+1)%5=0 != f(1)`, `[F, B, C, D, E]`, `f=1, r=0`\n- `deq()` returns `B`: `f=(1+1)%5=2, r=0`.",
        optionExplanations: [
          "Correct: `F` wraps into slot `0`, and the two dequeues remove `A` then `B`, leaving `front = 2, rear = 0`.",
          "Forgets to advance `front` during the second `deq()`.",
          "Misses wrapping `rear` from `4` to `0` on `enq(F)`.",
          "Confuses array slot `0` (`F`) with the logical front (`B` at slot `1`).",
        ],
      },
    },
    {
      id: "su-cque-10",
      title: "Single-Producer Single-Consumer (SPSC) Lock-Free Idea",
      summary: [
        "- In an **SPSC** ring buffer, **only the producer writes `rear`** (write index) and **only the consumer writes `front`** (read index).",
        "- Eliminating shared writes removes the need for mutexes; correctness relies on **atomic indices** with **release/acquire memory ordering** (store payload before release-storing `rear`).",
        "- Padding `front` and `rear` onto separate CPU cache lines prevents **false sharing**; example: audio thread ↔ UI thread IPC ring.",
      ].join("\n"),
      keyTrap: "This disjoint-ownership lock-free design breaks down if **two producers** (MPMC) write `rear` concurrently — multiple writers require CAS loops or sequence tickets.",
      mcq: {
        id: "su-cque-q10",
        type: "Conceptual",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why can a Single-Producer Single-Consumer (SPSC) circular ring buffer operate safely **without a mutex** on index updates (given proper atomic release/acquire ordering)?",
        options: [
          "Because modulo `% N` is automatically atomic on all CPUs",
          "Because consumer and producer share no backing array memory",
          "Because only the producer modifies `rear` and only the consumer modifies `front`, eliminating conflicting writes",
          "Because it works identically without changes for any number of producers and consumers",
        ],
        correctOptionIndex: 2,
        answer: "Because only the producer modifies `rear` and only the consumer modifies `front`, eliminating conflicting writes",
        explanation:
          "Each index has a single writer thread and a single reader thread. With release semantics when publishing `rear` (after writing data) and acquire semantics when reading `rear`, the consumer never observes uninitialized payload bytes.",
        optionExplanations: [
          "Modulo arithmetic is not an atomic concurrency primitive.",
          "They definitely share the same backing array buffer to exchange items.",
          "Correct: single-writer ownership per index plus acquire/release ordering avoids locks.",
          "Multiple producers would race on `rear` and overwrite each other's slots without CAS/locks.",
        ],
      },
    },
  ],

  "dsa-queue-priority": [
    {
      id: "su-pq-1",
      title: "Priority Queue ADT vs FIFO Queue",
      summary: [
        "- A **Priority Queue (PQ)** attaches a priority key to every element and always extracts the **highest-priority** item (smallest key in a **min-PQ**, largest key in a **max-PQ**).",
        "- Unlike a FIFO queue, arrival time does **not** determine removal order unless priorities tie.",
        "- Trace (min-PQ): insert `(TaskA, 3)`, `(TaskB, 1)`, `(TaskC, 2)` → `extractMin()` yields `TaskB, TaskC, TaskA`.",
      ].join("\n"),
      keyTrap: "Do not assume 'highest priority' always means largest numeric key — OS nice values and Dijkstra distances use **smallest key = highest priority** (min-PQ).",
      mcq: {
        id: "su-pq-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Insert `(A, 4), (B, 2), (C, 5), (D, 1)` into a **min-priority queue** (lower number = higher priority), then call `extractMin()`, insert `(E, 3)`, and call `extractMin()` twice. What items are returned?",
        options: ["A, B, C", "D, B, E", "D, E, B", "C, A, E"],
        correctOptionIndex: 1,
        answer: "D, B, E",
        explanation:
          "Initial keys: `{D:1, B:2, A:4, C:5}`.\n1. `extractMin()` → **`D`** (1)\n2. Insert `(E, 3)` → `{B:2, E:3, A:4, C:5}`\n3. `extractMin()` → **`B`** (2)\n4. `extractMin()` → **`E`** (3).",
        optionExplanations: [
          "Follows FIFO arrival order instead of priority keys.",
          "Correct: extracts keys `1 (D)`, `2 (B)`, then `3 (E)`.",
          "Extracts `E (3)` before smaller key `B (2)`.",
          "Follows max-priority order instead of min-priority order.",
        ],
      },
    },
    {
      id: "su-pq-2",
      title: "Unsorted Array Implementation (`O(1)` Insert / `O(n)` Extract)",
      summary: [
        "- `insert(x)`: append at `arr[size++]` in **`O(1)`** (no ordering maintained).",
        "- `extract()` and `peek()`: scan all `n` items in **`O(n)`**; after extracting index `idx`, swap with `arr[size - 1]` and decrement `size` (avoids shifting).",
        "- Example: `10^6` inserts followed by only `3` extracts is cheaper in an unsorted array than sorting or heapifying every insert.",
      ].join("\n"),
      keyTrap: "Swapping the extracted element with the last element destroys relative insertion order, which is fine for a plain PQ unless FIFO tie-breaking is required.",
      mcq: {
        id: "su-pq-q2",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A workload performs **`m` insertions** and only **2 `extractMax()`** operations (`m` is very large). Which array-based priority queue representation minimizes asymptotic total work?",
        options: [
          "Unsorted array — `O(m)` total time",
          "Sorted array — `O(m)` total time",
          "Unsorted array — `O(m^2)` total time",
          "Sorted array — `O(m log m)` total time",
        ],
        correctOptionIndex: 0,
        answer: "Unsorted array — `O(m)` total time",
        explanation:
          "Unsorted array: `m` appends (`O(m)`) + `2` linear scans (`2 × O(m)`) = **`O(m)`**. Sorted array: `m` ordered inserts cost `O(m^2)` in the worst case + `2 × O(1)` extracts = `O(m^2)`. Even a binary heap costs `O(m log m)` for `m` inserts.",
        optionExplanations: [
          "Correct: `O(1)` insert × `m` plus `O(m)` extract × `2` yields `O(m)` total.",
          "Maintaining sorted order costs `O(m)` per insert (`O(m^2)` total).",
          "Only 2 extracts run, so total cost is `O(m)`, not `O(m^2)`.",
          "Insertion into a sorted array takes `O(m)` shifts per item (`O(m^2)`), not `O(m log m)`.",
        ],
      },
    },
    {
      id: "su-pq-3",
      title: "Sorted Array Implementation (`O(n)` Insert / `O(1)` Extract)",
      summary: [
        "- Keep elements sorted so the **highest-priority element sits at the tail `arr[size - 1]`**.",
        "- `insert(x)` shifts elements to preserve sorted order in **`O(n)`**; `peek()` and `extract()` touch only `arr[size - 1]` in **`O(1)`**.",
        "- Example (max-PQ ascending `[10, 20, 40]`): `insert(30)` shifts `40` right → `[10, 20, 30, 40]`; `extractMax()` simply pops `40` in `O(1)`.",
      ].join("\n"),
      keyTrap: "Storing the highest-priority item at index `0` makes `extract()` cost `O(n)` because every remaining element must shift left.",
      mcq: {
        id: "su-pq-q3",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "To achieve `O(1)` `extractMin()` in a **sorted-array min-priority queue**, how should the backing array be ordered?",
        options: [
          "Ascending order, removing from index `0`",
          "Ascending order, using linear scan from index `size - 1`",
          "Descending order, removing from index `size - 1`",
          "Arbitrary order with a pointer to index `0`",
        ],
        correctOptionIndex: 2,
        answer: "Descending order, removing from index `size - 1`",
        explanation:
          "In descending order (e.g., `[50, 30, 10]`), the minimum (`10`) sits at the end `arr[size - 1]`, so `extractMin()` just returns `arr[--size]` in **`O(1)`** with zero shifting.",
        optionExplanations: [
          "Removing from index `0` shifts `n - 1` elements left (`O(n)`).",
          "Scanning defeats the purpose of keeping the array sorted.",
          "Correct: keeping the minimum at `arr[size - 1]` allows `O(1)` tail removal.",
          "Cannot maintain min access after extraction without rescanning (`O(n)`).",
        ],
      },
    },
    {
      id: "su-pq-4",
      title: "Binary Heap Implementation (`O(log n)` Both / `O(1)` Peek)",
      summary: [
        "- A **binary heap** balances both operations: `insert` **`O(log n)`**, `extract` **`O(log n)`**, `peek` **`O(1)`**, space **`O(n)`**.",
        "- Backed by a contiguous array (complete binary tree) → strong CPU cache locality and zero child pointers.",
        "- Quick comparison (insert / extract / peek): Unsorted `(1, n, n)` · Sorted `(n, 1, 1)` · Binary Heap `(log n, log n, 1)`.",
      ].join("\n"),
      keyTrap: "Searching for an arbitrary key inside a binary heap is **`O(n)`**, NOT `O(log n)` — heaps only enforce parent-child order, not BST left-right order.",
      mcq: {
        id: "su-pq-q4",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which row gives the exact worst-case complexities `(insert, extractMax, peekMax)` for a binary max-heap priority queue of `n` elements?",
        options: [
          "`(O(1), O(log n), O(1))`",
          "`(O(log n), O(1), O(1))`",
          "`(O(log n), O(n), O(1))`",
          "`(O(log n), O(log n), O(1))`",
        ],
        correctOptionIndex: 3,
        answer: "`(O(log n), O(log n), O(1))`",
        explanation:
          "`insert` appends at the end and sifts up at most `h = ⌊log₂ n⌋` levels (`O(log n)`). `extractMax` swaps root with last leaf and sifts down at most `h` levels (`O(log n)`). `peekMax` reads `arr[0]` in **`O(1)`**.",
        optionExplanations: [
          "`O(1)` insert belongs to Fibonacci/binomial amortized bounds, not standard binary heap worst case.",
          "`extractMax` must restore the heap invariant via sift-down (`O(log n)`).",
          "`extractMax` only follows one root-to-leaf path (`O(log n)`), never scanning all `n` nodes.",
          "Correct: both mutations are `O(log n)` and `peekMax` is `O(1)`.",
        ],
      },
    },
    {
      id: "su-pq-5",
      title: "Input-Restricted Deque (Insert 1 End, Delete Both)",
      summary: [
        "- A **Deque** (double-ended queue) generalizes stacks and queues by allowing access at both ends.",
        "- **Input-restricted deque**: **insert at 1 end only** (e.g., `rear`), **delete from both** (`front` and `rear`).",
        "- It can simulate a stack (insert rear, delete rear) or FIFO queue (insert rear, delete front). Input `1, 2, 3, 4` → `4, 1, 3, 2` is valid (`[1,2,3,4]` → delR `4`, delF `1`, delR `3`, del `2`).",
      ].join("\n"),
      keyTrap: "Once an element is buried strictly between two elements inside an input-restricted deque, it cannot be deleted until one of its neighbors is removed first.",
      mcq: {
        id: "su-pq-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Elements `1, 2, 3, 4` arrive in that exact order into an **input-restricted deque** (insert only at `rear`, delete from either `front` or `rear`). Which output sequence is **IMPOSSIBLE**?",
        options: [
          "4, 2, 1, 3",
          "4, 1, 3, 2",
          "2, 4, 3, 1",
          "3, 1, 4, 2",
        ],
        correctOptionIndex: 0,
        answer: "4, 2, 1, 3",
        explanation:
          "To emit `4` first, `1, 2, 3, 4` must all be inserted before any deletion, giving `[1, 2, 3, 4]`. After deleting `4` from `rear`, the deque is `[1, 2, 3]`, exposing only ends `1` and `3` — `2` is trapped inside and **cannot** be emitted second.",
        optionExplanations: [
          "Correct: after deleting `4` first, only `1` and `3` lie at the ends, so `2` cannot appear next.",
          "Valid: insert 1,2,3,4 → delR(4), delF(1), delR(3), del(2).",
          "Valid: insert 1,2 → delR(2) → insert 3,4 → delR(4), delR(3), del(1).",
          "Valid: insert 1,2,3 → delR(3), delF(1) → insert 4 → delR(4), del(2).",
        ],
      },
    },
    {
      id: "su-pq-6",
      title: "Output-Restricted Deque (Insert Both, Delete 1 End)",
      summary: [
        "- **Output-restricted deque**: **insert at both ends** (`front` and `rear`), **delete from 1 end only** (e.g., `front`).",
        "- Can also simulate both a stack (insert front, delete front) and a queue (insert rear, delete front).",
        "- Trace on input `1, 2, 3`: insert `1`, insert `2` front `[2, 1]`, insert `3` rear `[2, 1, 3]` → only `2` can leave first.",
      ].join("\n"),
      keyTrap: "Always check which single end allows deletion (`front` vs `rear`) — once an item enters behind another toward the deletion end, they cannot swap.",
      mcq: {
        id: "su-pq-q6",
        type: "Output-Based",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Elements `1, 2, 3, 4` arrive in order into an **output-restricted deque** (insert at `front` or `rear`, delete only from `front`). Which output sequence is **IMPOSSIBLE**?",
        options: [
          "4, 2, 1, 3",
          "4, 1, 3, 2",
          "3, 2, 1, 4",
          "2, 1, 4, 3",
        ],
        correctOptionIndex: 1,
        answer: "4, 1, 3, 2",
        explanation:
          "To emit `4` first, `4` must be inserted at `front` after `1, 2, 3` are placed with no deletions. For `1` to follow `4` immediately, `1` must already sit at the front before `4`, forcing `2` then `3` to the rear → `[4, 1, 2, 3]`. Because deletion is `front`-only, `2` must leave before `3` — `4, 1, 3, 2` is impossible.",
        optionExplanations: [
          "Valid: ins(1), insF(2), insR(3), insF(4) → `[4, 2, 1, 3]` → dequeue all from front.",
          "Correct: keeping `1` directly behind `4` forces `[4, 1, 2, 3]`, making `3` before `2` impossible.",
          "Valid: ins(1), insF(2), insF(3), insR(4) → `[3, 2, 1, 4]`.",
          "Valid: ins(1), insF(2) → del(2), del(1) → ins(3), insF(4) → del(4), del(3).",
        ],
      },
    },
    {
      id: "su-pq-7",
      title: "Sliding Window Maximum with Monotonic Deque",
      summary: [
        "- Maintain a **deque of indices** whose values are **strictly/non-strictly decreasing** from `front → back`; `arr[dq.front()]` is always the window maximum.",
        "- For each `i`: (1) pop `front` if `dq.front() <= i - k` (expired); (2) pop `back` while `arr[dq.back()] <= arr[i]`; (3) push `i` at `back`.",
        "- Amortized **`O(n)`** time and **`O(k)`** space (beats heap's `O(n log k)`). Example `[1, 3, -1, -3, 5]`, `k=3` → windows max `[3, 3, 5]`.",
      ].join("\n"),
      keyTrap: "Always expire old indices from the **front** (`<= i - k`) using indices (not values), and evict smaller values from the **back**.",
      mcq: {
        id: "su-pq-q7",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using a monotonic decreasing deque of indices for `arr = [1, 3, -1, -3, 5, 3]` and window size `k = 3`, what output array is produced, and what is the deque's **total** time complexity?",
        options: [
          "`[3, 3, 5, 3]`; `O(n)`",
          "`[3, 3, 5, 5]`; `O(n log k)`",
          "`[3, 3, 5, 5]`; `O(n)`",
          "`[3, -1, 5, 5]`; `O(n)`",
        ],
        correctOptionIndex: 2,
        answer: "`[3, 3, 5, 5]`; `O(n)`",
        explanation:
          "Windows of size 3: `[1,3,-1]→3`, `[3,-1,-3]→3`, `[-1,-3,5]→5`, `[-3,5,3]→5` → `[3, 3, 5, 5]`. Each index enters and leaves the deque at most once → **`O(n)`** total time.",
        optionExplanations: [
          "Last window is `[-3, 5, 3]`, whose maximum is `5`, not `3`.",
          "Output is correct, but `O(n log k)` is the heap complexity; the deque runs in `O(n)`.",
          "Correct: every window max matches and each index is pushed/popped at most once.",
          "Window `[3, -1, -3]` has maximum `3`, not `-1`.",
        ],
      },
    },
    {
      id: "su-pq-8",
      title: "Java `PriorityQueue` vs C++ `priority_queue` Defaults",
      summary: [
        "- **Java** `PriorityQueue<Integer>`: **min-heap** by default (`poll()` returns smallest). Flip via `Collections.reverseOrder()`.",
        "- **C++** `std::priority_queue<int>`: **max-heap** by default (`top()` returns largest). Flip via `priority_queue<int, vector<int>, greater<int>>`.",
        "- **Python** `heapq`: **min-heap** only (push `-x` to simulate a max-heap). Trace on `[4, 1, 7, 2]`: Java polls `1`; C++ pops `7`.",
      ].join("\n"),
      keyTrap: "Java `PriorityQueue` and C++ `std::priority_queue` have **opposite** defaults — mixing them up flips Dijkstra or top-k code completely.",
      mcq: {
        id: "su-pq-q8",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Values `4, 1, 7, 2` are pushed into a default Java `PriorityQueue<Integer>` and a default C++ `std::priority_queue<int>`. What does the **first** removal/peek return in Java and C++, respectively?",
        options: [
          "Java: `1`, C++: `7`",
          "Java: `7`, C++: `1`",
          "Java: `1`, C++: `1`",
          "Java: `4`, C++: `4`",
        ],
        correctOptionIndex: 0,
        answer: "Java: `1`, C++: `7`",
        explanation:
          "Java's `PriorityQueue` uses natural ascending order (min-heap) so `poll()` returns `1`. C++'s `std::priority_queue` uses `std::less` comparator (max-heap) so `top()` returns `7`.",
        optionExplanations: [
          "Correct: Java defaults to min-heap (`1`), C++ defaults to max-heap (`7`).",
          "Swaps the two language defaults.",
          "C++ `priority_queue` defaults to a max-heap, not a min-heap.",
          "Neither behaves as a FIFO queue returning `4`.",
        ],
      },
    },
    {
      id: "su-pq-9",
      title: "Stability Tie-Breaking with Sequence Number",
      summary: [
        "- Binary-heap priority queues are **unstable**: equal-priority items may exit in arbitrary order after sift-up / sift-down swaps.",
        "- To guarantee **FIFO stability** on ties, store tuples **`(priority, seq++, value)`** where `seq` strictly increases on each insert, and break priority ties by smaller `seq`.",
        "- Trace: `(A, p=2, seq=0)`, `(B, p=1, seq=1)`, `(C, p=2, seq=2)` → extracts `(B,1,1)`, `(A,2,0)`, `(C,2,2)` → always `B, A, C`.",
      ].join("\n"),
      keyTrap: "Java `PriorityQueue` and C++ `priority_queue` do NOT guarantee FIFO order for equal-priority keys unless you add an explicit tie-breaker.",
      mcq: {
        id: "su-pq-q9",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "To make a binary min-heap priority queue **stable** (equal priorities exit in insertion order), what key should it compare?",
        options: [
          "`(priority, value)` compared lexicographically",
          "`(priority, arrayIndex)` using the current heap slot index",
          "`(priority, -seq)` where `seq` increments on every insertion",
          "`(priority, seq)` where `seq` increments monotonically on every insertion",
        ],
        correctOptionIndex: 3,
        answer: "`(priority, seq)` where `seq` increments monotonically on every insertion",
        explanation:
          "A smaller `seq` marks an earlier arrival. Comparing `priority` first and breaking ties by smaller `seq` makes every comparison strictly total and guarantees FIFO extraction among ties.",
        optionExplanations: [
          "Orders tied items by value (e.g., alphabetical), not by insertion time.",
          "Heap indices change constantly during swaps and do not preserve arrival order.",
          "Negating `seq` extracts the *most recently* inserted tied item first (LIFO, not FIFO).",
          "Correct: smaller `seq` prefers the earlier-inserted item whenever priorities tie.",
        ],
      },
    },
    {
      id: "su-pq-10",
      title: "Real-World Applications (Dijkstra, Huffman, OS Scheduler)",
      summary: [
        "- **Dijkstra's shortest path**: min-PQ pops the unsettled vertex with smallest tentative distance.",
        "- **Huffman coding**: min-PQ repeatedly merges the two lowest-frequency trees into an optimal prefix code.",
        "- **OS CPU scheduling** (priority queue): dispatches highest-priority ready process — pair with **aging** to prevent low-priority **starvation**. (Also used in Prim's MST, A*, event-driven simulation.)",
      ].join("\n"),
      keyTrap: "Unweighted shortest path (BFS) uses a plain **FIFO queue** (`O(V + E)`), NOT a priority queue (which adds an unnecessary `log V` factor).",
      mcq: {
        id: "su-pq-q10",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which of the following algorithms/tasks does **NOT** naturally require a priority queue for its optimal standard complexity?",
        options: [
          "Huffman optimal prefix-code construction",
          "Single-source shortest path in an unweighted graph (BFS)",
          "Dijkstra's shortest path with non-negative edge weights",
          "Preemptive priority-based OS process scheduling",
        ],
        correctOptionIndex: 1,
        answer: "Single-source shortest path in an unweighted graph (BFS)",
        explanation:
          "Every edge has equal weight `1`, so vertices discovered earlier always have distance `<=` later vertices. A plain FIFO queue yields optimal `O(V + E)` time without any heap overhead.",
        optionExplanations: [
          "Repeatedly extracts the two smallest frequencies — classic min-heap use.",
          "Correct: uniform unit edge weights allow a simple FIFO queue in `O(V + E)`.",
          "Needs a min-heap to repeatedly pick the minimum tentative distance vertex.",
          "Selects the highest-priority runnable task at each scheduling decision.",
        ],
      },
    },
  ],

  "dsa-tree-bst": [
    {
      id: "su-bst-1",
      title: "Strict Subtree Ordering Invariant",
      summary: [
        "- In a **Binary Search Tree (BST)** (distinct keys), for **every** node `u`: **all keys in `u.left`'s entire subtree `< u.key`**, and **all keys in `u.right`'s entire subtree `> u.key`**.",
        "- Checking only immediate children (`left.key < u.key < right.key`) is **insufficient**.",
        "- Counterexample: root `10`, left `5`, right `15`, and `5.right = 12` — locally `5 < 12`, yet `12` violates root `10`'s left-subtree bound (`12 > 10`).",
      ].join("\n"),
      keyTrap: "The BST ordering rule constrains **entire subtrees**, not just immediate parent–child pairs.",
      mcq: {
        id: "su-bst-q1",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A binary tree has root `25`, left child `15`, right child `40`. Node `15` has children `(10, 20)`. Node `40` has children `(22, 50)`. Is this a valid BST, and why?",
        options: [
          "Yes — every node satisfies `left < parent < right`",
          "Yes — every leaf lies at the same depth `2`",
          "No — `22` is in the right subtree of `25`, violating `22 > 25`",
          "No — `20` is greater than `15` inside the left subtree",
        ],
        correctOptionIndex: 2,
        answer: "No — `22` is in the right subtree of `25`, violating `22 > 25`",
        explanation:
          "Every key in root `25`'s right subtree must be strictly greater than `25`. Although `22 < 40` looks fine locally at parent `40`, `22 < 25` breaks the global BST invariant.",
        optionExplanations: [
          "Local parent-child ordering misses the ancestor violation at `25`.",
          "Being a perfect/complete tree does not guarantee BST ordering.",
          "Correct: `22` sits in `25`'s right subtree yet `22 < 25`.",
          "`20` satisfies both `20 > 15` and `20 < 25`, so `20` is valid.",
        ],
      },
    },
    {
      id: "su-bst-2",
      title: "Why Local Check Fails Validation (Min/Max Range Fix)",
      summary: [
        "- Validating a BST requires propagating strict bounds **`(min, max)`**: call `valid(root, -∞, +∞)`; recurse left with `(min, node.val)` and right with `(node.val, max)`.",
        "- Equivalent fix: run an **inorder traversal** and verify keys are **strictly increasing** (`prev < curr`).",
        "- Both methods run in **`O(n)`** time and **`O(h)`** recursion stack space (use `long` bounds if keys can hit `INT_MIN` / `INT_MAX`).",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: "bool isBST(Node* n, long lo, long hi) {\n  if (!n) return true;\n  if (n->val <= lo || n->val >= hi) return false;\n  return isBST(n->left, lo, n->val) && isBST(n->right, n->val, hi);\n}",
      },
      keyTrap: "Using `n->val < lo` instead of `<=` (for distinct-key BSTs) lets duplicate keys slip through as valid.",
      mcq: {
        id: "su-bst-q2",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the `isBST` function above, for a tree with root `20`, `20.right = 30`, and `30.left = 18`, what exact `(lo, hi)` range is passed into the call on node `18`?",
        options: [
          "`(20, 30)` — rejects `18` because `18 <= 20`",
          "`(-∞, 30)` — accepts `18` because `18 < 30`",
          "`(20, +∞)` — rejects `18` because `18 <= 20`",
          "`(30, +∞)` — rejects `18` because `18 <= 30`",
        ],
        correctOptionIndex: 0,
        answer: "`(20, 30)` — rejects `18` because `18 <= 20`",
        explanation:
          "From root `20` (`(-∞, +∞)`), going right to `30` tightens `lo = 20` → `(20, +∞)`. Going left from `30` to `18` tightens `hi = 30` → **`(20, 30)`**. Since `18 <= 20`, it returns `false`.",
        optionExplanations: [
          "Correct: right edge raises `lo` to `20`, left edge lowers `hi` to `30`, catching `18`.",
          "Drops the lower bound `20` inherited from going right at the root.",
          "Forgets to tighten `hi` to `30` when going left from `30`.",
          "Applies the right-child bound instead of the left-child bound at node `30`.",
        ],
      },
    },
    {
      id: "su-bst-3",
      title: "Search, Insert, Min & Max Path Complexity",
      summary: [
        "- `search(k)` and `insert(k)` follow a single root-to-leaf path comparing `k` with `curr.key` → **`O(h)`** time (`O(log n)` balanced, `O(n)` skewed).",
        "- `findMin()` walks strictly **`left`** until `null`; `findMax()` walks strictly **`right`** until `null` (`O(h)` time, `O(1)` iterative space).",
        "- Trace on BST from `[50, 30, 70, 20, 40, 60, 80]`: `findMin()` visits `50 → 30 → 20` (returns `20`).",
      ].join("\n"),
      keyTrap: "Always quote BST search/insert worst-case time as **`O(h)` = `O(n)`**, NOT `O(log n)` (unless the tree is explicitly self-balancing).",
      mcq: {
        id: "su-bst-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Keys `[50, 30, 70, 20, 40, 60, 80]` are inserted into an empty BST in that order. Searching for key `65` visits which nodes and performs how many node comparisons before terminating at `null`?",
        options: [
          "`50 → 70 → 80` (3 comparisons)",
          "`50 → 30 → 40` (3 comparisons)",
          "`50 → 70` (2 comparisons)",
          "`50 → 70 → 60` (3 comparisons)",
        ],
        correctOptionIndex: 3,
        answer: "`50 → 70 → 60` (3 comparisons)",
        explanation:
          "1. `65 > 50` → go right to `70`\n2. `65 < 70` → go left to `60`\n3. `65 > 60` → go right to `null` (not found). Total = **3** node comparisons.",
        optionExplanations: [
          "`65 < 70`, so search branches left to `60`, not right to `80`.",
          "`65 > 50`, so search branches right to `70`, not left to `30`.",
          "Stops too early; `70.left` holds `60`, which must still be checked.",
          "Correct: visits `50 → 70 → 60` before hitting `60.right == null`.",
        ],
      },
    },
    {
      id: "su-bst-4",
      title: "Inorder Traversal Yields Strictly Sorted Order",
      summary: [
        "- **Inorder** (`Left → Root → Right`) of any valid BST visits all keys in **ascending sorted order** in `O(n)` time.",
        "- Consequence: **preorder alone** (or **postorder alone**) uniquely reconstructs a BST, because inorder is automatically `sort(preorder)`.",
        "- Trace: preorder `[40, 20, 10, 30, 60, 50, 70]` → root `40`, left `< 40` is `[20, 10, 30]`, right `> 40` is `[60, 50, 70]` → inorder `[10, 20, 30, 40, 50, 60, 70]`.",
      ].join("\n"),
      keyTrap: "For a general binary tree, preorder alone is ambiguous — uniqueness holds specifically for a **BST** because keys implicitly partition left vs right.",
      mcq: {
        id: "su-bst-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "The **preorder** traversal of a BST is `[40, 20, 10, 30, 60, 50, 70]`. What is its exact **postorder** traversal?",
        options: [
          "[10, 20, 30, 50, 60, 70, 40]",
          "[10, 30, 20, 50, 70, 60, 40]",
          "[10, 30, 20, 70, 50, 60, 40]",
          "[30, 10, 20, 50, 70, 60, 40]",
        ],
        correctOptionIndex: 1,
        answer: "[10, 30, 20, 50, 70, 60, 40]",
        explanation:
          "Partition by BST ordering: root `40`; left subtree `[20, 10, 30]` (root `20`, L=`10`, R=`30`) → postorder `10, 30, 20`; right subtree `[60, 50, 70]` (root `60`, L=`50`, R=`70`) → postorder `50, 70, 60`; finally root `40`.",
        optionExplanations: [
          "Uses inorder (`L, Root, R`) inside each subtree instead of postorder (`L, R, Root`).",
          "Correct: `Left(10, 30, 20) → Right(50, 70, 60) → Root(40)`.",
          "Swaps `50` and `70` (visits right child before left child in the right subtree).",
          "Swaps `10` and `30` in the left subtree.",
        ],
      },
    },
    {
      id: "su-bst-5",
      title: "Inorder Successor & Predecessor Cases",
      summary: [
        "- **Inorder Successor** (next larger key) of `x`: (1) if `x.right != null` → **leftmost node in `x.right`**; (2) else → lowest ancestor where `x` lies in its **left** subtree.",
        "- **Inorder Predecessor** (next smaller key) of `x`: (1) if `x.left != null` → **rightmost node in `x.left`**; (2) else → lowest ancestor where `x` lies in its **right** subtree.",
        "- Trace on `[50, 30, 70, 20, 40, 60, 80]`: successor of `30` is `40`; successor of `40` (no right child) climbs to `50`.",
      ].join("\n"),
      keyTrap: "When `x` has no right child, its successor is **NOT** always its immediate parent — if `x` is a right child, keep climbing until stepping up from a **left** child.",
      mcq: {
        id: "su-bst-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Insert `[50, 30, 70, 20, 40, 60, 80, 35, 45]` into an empty BST. What are the **inorder successor of `45`** and the **inorder predecessor of `60`**, respectively?",
        options: [
          "`40` and `70`",
          "`60` and `50`",
          "`50` and `50`",
          "`50` and `45`",
        ],
        correctOptionIndex: 2,
        answer: "`50` and `50`",
        explanation:
          "Inorder sequence is `20, 30, 35, 40, 45, 50, 60, 70, 80`. `45` has no right child; climbing from `45 → 40 → 30 → 50` finds `30` as a left child of **`50`**. `60` has no left child; climbing from `60 → 70 → 50` finds `70` as a right child of **`50`**.",
        optionExplanations: [
          "`40` is the *predecessor* of `45`, and `70` is the *successor* of `60`.",
          "Skips `50` when finding the successor of `45`.",
          "Correct: `50` sits immediately between `45` and `60` in inorder.",
          "`45` is before `50`, so `50` (not `45`) is `60`'s immediate predecessor.",
        ],
      },
    },
    {
      id: "su-bst-6",
      title: "Deletion: 0-Child (Leaf) & 1-Child Cases",
      summary: [
        "- **Case 1 (0 children / leaf)**: disconnect the leaf from its parent (set pointer to `null`).",
        "- **Case 2 (1 child)**: bypass the deleted node by linking its parent directly to its **single child** (subtree order stays intact).",
        "- Trace: in `50(30, 70(60(_, 65), 80))`, deleting `60` replaces `70.left` with `65` in `O(h)` time.",
      ].join("\n"),
      keyTrap: "Deleting a node with 1 child does **not** require searching for an inorder successor — simply splicing the lone child preserves BST ordering.",
      mcq: {
        id: "su-bst-q6",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A BST is built by inserting `[50, 30, 70, 20, 40, 60, 80, 65]`. After deleting `60`, which node becomes `70.left`?",
        options: ["`null`", "`50`", "`80`", "`65`"],
        correctOptionIndex: 3,
        answer: "`65`",
        explanation:
          "Inserting `65` places it as `60.right` (`65 > 50, 65 < 70, 65 > 60`). Thus `60` has exactly **1 child** (`65`). Deleting `60` splices `65` directly onto `70.left`.",
        optionExplanations: [
          "Drops the valid key `65` from the tree.",
          "`50` is the root above `70`, never its left child.",
          "`80` remains `70.right`.",
          "Correct: single-child deletion attaches `60`'s lone child `65` to `70.left`.",
        ],
      },
    },
    {
      id: "su-bst-7",
      title: "Deletion: 2-Child Case (Successor / Predecessor Swap)",
      summary: [
        "- **Case 3 (2 children)**: replace `node.key` with either its **inorder successor** (`min` of right subtree) OR its **inorder predecessor** (`max` of left subtree).",
        "- Then delete that successor/predecessor from its original subtree — guaranteed to have **at most 1 child** (e.g., successor has no left child!), reducing to Case 1 or 2.",
        "- Note: the choice between successor and predecessor can produce two different valid BST shapes.",
      ].join("\n"),
      keyTrap: "Repeatedly deleting using only the inorder successor biases the tree **left-heavy** over time; alternating successor/predecessor helps mitigate skew.",
      mcq: {
        id: "su-bst-q7",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the BST `[50, 30, 70, 20, 40, 60, 80, 65]`, delete the root `50` using the **inorder successor** method. What are the new root key and `70.left` after deletion?",
        options: [
          "Root `60`; `70.left = 65`",
          "Root `40`; `70.left = 60`",
          "Root `60`; `70.left = null`",
          "Root `65`; `70.left = 60`",
        ],
        correctOptionIndex: 0,
        answer: "Root `60`; `70.left = 65`",
        explanation:
          "The smallest key in `50.right` (rooted at `70`) is `60`, which has right child `65` and no left child. Copy `60` into the root, then delete the old `60` node (1-child splice → `70.left = 65`).",
        optionExplanations: [
          "Correct: successor `60` moves to root and its right child `65` attaches to `70.left`.",
          "`40` is the inorder *predecessor*, not the successor.",
          "Forgets to re-attach `60`'s right child `65` to `70.left`.",
          "`65` is not the minimum of `50`'s right subtree (`60 < 65`).",
        ],
      },
    },
    {
      id: "su-bst-8",
      title: "LCA in BST (`O(h)`) vs General Binary Tree (`O(n)`)",
      summary: [
        "- In a BST, the **Lowest Common Ancestor (LCA)** of `p` and `q` is the **first node where their search paths diverge**: `p <= curr <= q` (assuming `p <= q`).",
        "- Walk iteratively from root: if both `< curr`, go `left`; if both `> curr`, go `right`; else return `curr` → **`O(h)` time, `O(1)` space**.",
        "- A general binary tree has no ordering clue, so LCA requires full DFS in **`O(n)`** time and `O(h)` space.",
      ].join("\n"),
      keyTrap: "Don't forget the case where one target node **is an ancestor of the other** — `curr == p` counts as the split point, so `LCA(p, q) = p`.",
      mcq: {
        id: "su-bst-q8",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the BST built from `[50, 30, 70, 20, 40, 60, 80, 35, 45]`, what is `LCA(35, 45)` and how does iterative BST LCA scale in time and auxiliary space?",
        options: [
          "`30`; `O(h)` time, `O(1)` space",
          "`40`; `O(n)` time, `O(h)` space",
          "`40`; `O(h)` time, `O(1)` space",
          "`50`; `O(h)` time, `O(1)` space",
        ],
        correctOptionIndex: 2,
        answer: "`40`; `O(h)` time, `O(1)` space",
        explanation:
          "Start at `50`: both `35, 45 < 50` → go left to `30`. Both `35, 45 > 30` → go right to `40`. Now `35 < 40 < 45` (paths split!) → LCA is **`40`**. Iterative walk uses `O(h)` time and **`O(1)`** space.",
        optionExplanations: [
          "Both `35` and `45` lie in `30`'s right subtree, so `40` is a lower common ancestor.",
          "Node `40` is right, but `O(n)` time / `O(h)` space is the general binary tree algorithm.",
          "Correct: paths diverge at `40`, found iteratively in `O(h)` time and `O(1)` space.",
          "Too high; both targets sit in `50`'s left subtree.",
        ],
      },
    },
    {
      id: "su-bst-9",
      title: "Skewed Degeneration & Sorted Insert Order",
      summary: [
        "- Inserting keys in **strictly ascending** or **strictly descending** order into an unbalanced BST creates a **degenerate linked list** of edge height `h = n - 1`.",
        "- All operations (`search`, `insert`, `delete`) degrade from `O(log n)` to **`O(n)`**.",
        "- Number of structurally distinct BSTs on `n` distinct keys equals the **Catalan number** `C_n = (1/(n+1)) × C(2n, n)` (`C_1=1, C_2=2, C_3=5, C_4=14`).",
      ].join("\n"),
      keyTrap: "Balanced height is `O(log n)` only for **random** insertion order (expected average depth `~1.39 log₂ n`, expected height `~2.99 log₂ n`) or self-balancing trees — sorted input hits worst-case `O(n)`.",
      mcq: {
        id: "su-bst-q9",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For `n = 4` distinct keys `{1, 2, 3, 4}`, how many structurally distinct BSTs exist, and what is the **edge height** when inserted in order `1, 2, 3, 4`?",
        options: [
          "5 distinct BSTs; height `3`",
          "14 distinct BSTs; height `2`",
          "16 distinct BSTs; height `3`",
          "14 distinct BSTs; height `3`",
        ],
        correctOptionIndex: 3,
        answer: "14 distinct BSTs; height `3`",
        explanation:
          "Catalan number `C_4 = C(8, 4) / (4 + 1) = 70 / 5 = 14`. Inserting `1, 2, 3, 4` sequentially forms a right-skewed chain `1 → 2 → 3 → 4` with **3 edges** (`h = n - 1 = 3`).",
        optionExplanations: [
          "`5` is `C_3` (for 3 keys), not `C_4`.",
          "Minimum height for 4 nodes is `2`, but sorted insertion yields skewed height `3`.",
          "`16` is `2^4`, not the Catalan number `C_4 = 14`.",
          "Correct: `C_4 = 14` distinct BSTs and skewed edge height `4 - 1 = 3`.",
        ],
      },
    },
    {
      id: "su-bst-10",
      title: "K-th Smallest via Inorder / Augmented Subtree Size",
      summary: [
        "- Standard BST: run inorder and stop at the `k`-th visited node → **`O(h + k)`** time, `O(h)` stack space.",
        "- **Order-statistic (augmented) BST**: store `leftSize` (or subtree `size`) at each node. At `curr`: if `k == leftSize + 1` return `curr`; if `k <= leftSize` go left with `k`; else go right with **`k - (leftSize + 1)`**.",
        "- Augmented lookup runs in **`O(h)`** (`O(log n)` if balanced) — independent of `k`!",
      ].join("\n"),
      keyTrap: "When descending into the **right** subtree, subtract `leftSize + 1` (the entire left subtree **plus** the current node) from `k` — forgetting the `+ 1` causes an off-by-one error.",
      mcq: {
        id: "su-bst-q10",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In an order-statistic BST, root `50` has `leftSize = 4` (4 nodes strictly smaller than `50`). To find the **`k = 7`-th smallest** key, what action does the algorithm take at root `50`?",
        options: [
          "Go left looking for the `7`-th smallest key",
          "Go right looking for the `2`-nd smallest key in the right subtree",
          "Go right looking for the `3`-rd smallest key in the right subtree",
          "Return `50` immediately",
        ],
        correctOptionIndex: 1,
        answer: "Go right looking for the `2`-nd smallest key in the right subtree",
        explanation:
          "The left subtree holds ranks `1..4` and root `50` itself has rank `leftSize + 1 = 5`. Ranks `6, 7, ...` live in the right subtree, so we recurse right with `k' = 7 - (4 + 1) = 2`.",
        optionExplanations: [
          "Only 4 keys sit in the left subtree, so rank `7` cannot be there.",
          "Correct: subtracting `leftSize + 1 = 5` leaves `k' = 2` in the right subtree.",
          "Subtracted only `leftSize = 4`, forgetting to count root `50` itself.",
          "Root `50` is the `5`-th smallest, not the `7`-th.",
        ],
      },
    },
  ],

  "dsa-tree-avl": [
    {
      id: "su-avl-1",
      title: "Balance Factor `BF ∈ {-1, 0, +1}`",
      summary: [
        "- An **AVL tree** is a self-balancing BST where **every node** keeps **`BF(u) = height(u.left) - height(u.right) ∈ {-1, 0, +1}`**.",
        "- Convention: `BF > 0` means **left-heavy**, `BF < 0` means **right-heavy**; `|BF| = 2` triggers a rotation.",
        "- Trace (empty child height `-1`, leaf height `0`): if `u.left` has height `2` and `u.right` has height `0`, `BF(u) = 2 - 0 = +2` (unbalanced, left-heavy!).",
      ].join("\n"),
      keyTrap: "Some textbooks define `BF = height(R) - height(L)` instead of `L - R` — the magnitude `|BF| <= 1` is identical, only the sign flips.",
      mcq: {
        id: "su-avl-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using `BF = height(L) - height(R)` (empty height `-1`, leaf height `0`), node `X` has a left subtree of height `1` and an empty right subtree (`null`). What is `BF(X)` and is `X` AVL-balanced?",
        options: [
          "`BF = +1`; balanced",
          "`BF = +2`; unbalanced (left-heavy)",
          "`BF = -2`; unbalanced (right-heavy)",
          "`BF = +1`; unbalanced",
        ],
        correctOptionIndex: 1,
        answer: "`BF = +2`; unbalanced (left-heavy)",
        explanation:
          "`BF(X) = height(L) - height(R) = 1 - (-1) = +2`. Because `|+2| > 1`, node `X` violates the AVL invariant and requires a right (LL) or double (LR) rotation.",
        optionExplanations: [
          "Treats `null` as height `0` instead of `-1`, miscomputing `1 - 0 = +1`.",
          "Correct: `1 - (-1) = +2`, which is left-heavy and violates `BF ∈ {-1, 0, +1}`.",
          "Reverses the subtraction sign (`R - L` instead of `L - R`).",
          "`+1` would be balanced, and the true BF here is `+2`.",
        ],
      },
    },
    {
      id: "su-avl-2",
      title: "Height Bound `h ≤ 1.44 log₂(n + 2)`",
      summary: [
        "- Strict AVL balancing guarantees worst-case height **`h < 1.44 log₂(n + 2) - 0.328`** (`h = O(log n)`).",
        "- For any `n`, an AVL tree is **tighter (shorter)** than a Red-Black tree (`h ≤ 2 log₂(n + 1)`), giving faster worst-case lookup comparisons.",
        "- Check (`n = 20`): `1.44 × log₂(22) ≈ 1.44 × 4.46 ≈ 6.42`, and actual max edge height with 20 nodes is **`5`**.",
      ].join("\n"),
      keyTrap: "Constant `1.44` comes from `1 / log₂(φ)` where golden ratio `φ = (1 + √5) / 2 ≈ 1.618` — do NOT confuse with Red-Black's factor `2`.",
      mcq: {
        id: "su-avl-q2",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which asymptotic upper bound holds for the worst-case height `h` of an `n`-node AVL tree, and where does the constant `1.44` originate?",
        options: [
          "`h ≤ 1.44 log₂(n + 2)` — from `1 / log₂(φ)` (golden ratio `φ ≈ 1.618`)",
          "`h ≤ 2 log₂(n + 1)` — from alternating Red–Black paths",
          "`h ≤ log₂(n + 1)` — every AVL tree is completely filled",
          "`h ≤ 1.44 log₂(n + 2)` — from `log₂(e)`",
        ],
        correctOptionIndex: 0,
        answer: "`h ≤ 1.44 log₂(n + 2)` — from `1 / log₂(φ)` (golden ratio `φ ≈ 1.618`)",
        explanation:
          "Because minimum node count grows like Fibonacci numbers (`N(h) ≈ φ^{h+3} / √5`), inverting yields `h ≈ log_φ(n) = log₂(n) / log₂(φ) ≈ 1.44 log₂(n)`.",
        optionExplanations: [
          "Correct: Fibonacci growth implies `h < 1.44 log₂(n + 2)` with `1.44 ≈ 1 / log₂(1.618)`.",
          "`2 log₂(n + 1)` is the Red-Black tree height bound, not AVL.",
          "`log₂(n + 1)` applies only to perfect/complete trees; AVL allows 1-level skew.",
          "`log₂(e) ≈ 1.443` is numerically close, but AVL's constant derives from golden ratio `φ` (`1/log₂(1.618) = 1.4404`).",
        ],
      },
    },
    {
      id: "su-avl-3",
      title: "Minimum Nodes Recurrence `N(h) = N(h-1) + N(h-2) + 1`",
      summary: [
        "- To minimize nodes for height `h`, attach one child of height `h - 1` and the other of height `h - 2` (maximally skewed while staying AVL!): **`N(h) = N(h-1) + N(h-2) + 1`**.",
        "- Closed form (edge height, root-only `h = 0`): **`N(h) = F_{h+3} - 1`** (`F_3=2, F_4=3, F_5=5, F_6=8, F_7=13, F_8=21`).",
        "- Table (edge height): `N(0)=1, N(1)=2, N(2)=4, N(3)=7, N(4)=12, N(5)=20, N(6)=33`.",
      ].join("\n"),
      keyTrap: "Always check the question's height convention! Under **edge height** `h=0` is 1 node (`N(4)=12`); under **node height** `h=1` is 1 node (`N(4)=7`).",
      mcq: {
        id: "su-avl-q3",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using **edge height** (single node has `h = 0`), what is the **minimum** number of nodes in an AVL tree of height `h = 5`, and the **maximum** possible edge height of a `20`-node AVL tree?",
        options: [
          "12 nodes; max height `4`",
          "21 nodes; max height `4`",
          "33 nodes; max height `6`",
          "20 nodes; max height `5`",
        ],
        correctOptionIndex: 3,
        answer: "20 nodes; max height `5`",
        explanation:
          "Compute bottom-up:\n- `N(0) = 1`\n- `N(1) = 2`\n- `N(2) = 2 + 1 + 1 = 4`\n- `N(3) = 4 + 2 + 1 = 7`\n- `N(4) = 7 + 4 + 1 = 12`\n- `N(5) = 12 + 7 + 1 = 20`\n- `N(6) = 20 + 12 + 1 = 33`.\nWith `20` nodes, height `5` is achievable, while height `6` needs at least `33` nodes → max height = **`5`**.",
        optionExplanations: [
          "`12` is `N(4)`, not `N(5)`.",
          "Forgets the `- 1` in `F_8 - 1 = 21 - 1 = 20`.",
          "`33` is `N(6)` (minimum nodes for height `6`).",
          "Correct: `N(5) = 20`, so 20 nodes reach edge height `5` at most.",
        ],
      },
    },
    {
      id: "su-avl-4",
      title: "LL Single Right Rotation Trace",
      summary: [
        "- **LL imbalance**: `BF(z) = +2` and insertion fell into the **left subtree of `z.left` (`y`)** (`BF(y) >= 0`).",
        "- Fix: **single right rotation at `z`** — promote `y` to root, make `z` become `y.right`, and re-parent `y`'s old right subtree **`T2`** as **`z.left`**.",
        "- Trace: `30(20(10, T2), T3)` → right-rotate `30` → **`20(10, 30(T2, T3))`** (inorder stays `10, 20, T2, 30, T3`).",
      ].join("\n"),
      keyTrap: "Don't drop middle subtree `T2` — `T2` holds keys strictly between `y` and `z`, so it must move from `y.right` to **`z.left`**.",
      mcq: {
        id: "su-avl-q4",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "After inserting into an AVL tree, node `30` has `BF = +2`, left child `20` has `BF = +1`, `20.left = 10`, `20.right = T2`, and `30.right = T3`. After the **single right rotation at `30`**, where is `T2` attached?",
        options: [
          "As `10.right`",
          "As `20.left`",
          "As `30.left`",
          "As `30.right`",
        ],
        correctOptionIndex: 2,
        answer: "As `30.left`",
        explanation:
          "Inorder keys obey `10 < 20 < T2 < 30 < T3`. Promoting `20` and making `30` its right child frees `30.left` — the exact slot for keys strictly between `20` and `30` (`T2`).",
        optionExplanations: [
          "Keys in `T2` are greater than `20`, so they cannot go under `10`.",
          "`20.left` remains `10`.",
          "Correct: `T2` transfers from `20.right` to `30.left`, preserving BST order.",
          "`30.right` remains `T3`.",
        ],
      },
    },
    {
      id: "su-avl-5",
      title: "RR Single Left Rotation Trace",
      summary: [
        "- **RR imbalance**: `BF(z) = -2` and insertion fell into the **right subtree of `z.right` (`y`)** (`BF(y) <= 0`).",
        "- Fix: **single left rotation at `z`** — promote `y` to root, make `z` become `y.left`, and re-parent `y`'s old left subtree **`T2`** as **`z.right`**.",
        "- Trace: insert `10, 20, 30` → left-rotate `10` → root `20` with left `10` and right `30` (all `BF = 0`).",
      ].join("\n"),
      keyTrap: "LL is **Right** rotation and RR is **Left** rotation — always rotate **away** from the heavy side.",
      mcq: {
        id: "su-avl-q5",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Insert `10, 20, 30, 40, 50` sequentially into an empty AVL tree. Which rotation(s) fire and what is the **root** and **level-order** traversal of the final tree?",
        options: [
          "One RR rotation; root `30`, level-order `[30, 20, 40, 10, 50]`",
          "Two RR (left) rotations; root `20`, level-order `[20, 10, 40, 30, 50]`",
          "Two LL (right) rotations; root `20`, level-order `[20, 10, 40, 30, 50]`",
          "One RL rotation; root `20`, level-order `[20, 10, 30, 40, 50]`",
        ],
        correctOptionIndex: 1,
        answer: "Two RR (left) rotations; root `20`, level-order `[20, 10, 40, 30, 50]`",
        explanation:
          "- `10, 20, 30`: RR at `10` (left rotate) → `20(10, 30)`\n- `40`: `20(10, 30(_, 40))` (balanced: `BF(20)=-1`)\n- `50`: `BF(30)=-2` → RR at `30` (left rotate) → `40(30, 50)` under `20.right`.\nFinal tree: **`20(10, 40(30, 50))`** → level-order `[20, 10, 40, 30, 50]`.",
        optionExplanations: [
          "`20` stays balanced after `40` and `50`, so root never changes to `30`.",
          "Correct: left-rotate at `10` on `30`, then left-rotate at `30` on `50`.",
          "Ascending inserts produce right-heavy RR imbalances, fixed by **left** rotations (not LL right).",
          "No RL zig-zag occurs for strictly ascending input.",
        ],
      },
    },
    {
      id: "su-avl-6",
      title: "LR Double Rotation (Left on Child, Right on Parent)",
      summary: [
        "- **LR imbalance**: `BF(z) = +2` and `BF(z.left) = -1` (zig-zag left then right: `z → y → x`).",
        "- Fix in **2 steps**: (1) **left-rotate child `y`** (converts LR into LL line `z → x → y`); (2) **right-rotate parent `z`** (promotes `x` to the top!).",
        "- Trace: `30(10(A, 20(B, C)), D)` → left on `10` → right on `30` → **`20(10(A, B), 30(C, D))`**.",
      ].join("\n"),
      keyTrap: "Applying a single right rotation directly to an LR zig-zag **fails** — it flips the imbalance to an RL zig-zag instead of balancing the tree.",
      mcq: {
        id: "su-avl-q6",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Keys `30, 10, 20` are inserted into an empty AVL tree. Which rotation sequence fixes the imbalance, and what are `(root, root.left, root.right)`?",
        options: [
          "Single right rotation at `30`; `(10, null, 20)`",
          "Right-rotate `10`, then left-rotate `30`; `(20, 10, 30)`",
          "Left-rotate `30`, then right-rotate `10`; `(20, 10, 30)`",
          "Left-rotate `10`, then right-rotate `30`; `(20, 10, 30)`",
        ],
        correctOptionIndex: 3,
        answer: "Left-rotate `10`, then right-rotate `30`; `(20, 10, 30)`",
        explanation:
          "After inserting `30, 10, 20`: `BF(30) = +2` and `BF(10) = -1` (LR case). Step 1: left-rotate child `10` → `30(20(10, _), _)`. Step 2: right-rotate parent `30` → **`20(10, 30)`**.",
        optionExplanations: [
          "Single right rotation on `30` yields `10(_, 30(20, _))`, still unbalanced (`BF(10) = -2`).",
          "Reversed rotation direction — `10` has a right child `20`, so `10` needs a **left** rotation first.",
          "Swaps the child and parent rotation targets.",
          "Correct: left on child `10` straightens the zig-zag, then right on parent `30` promotes `20`.",
        ],
      },
    },
    {
      id: "su-avl-7",
      title: "RL Double Rotation (Right on Child, Left on Parent)",
      summary: [
        "- **RL imbalance**: `BF(z) = -2` and `BF(z.right) = +1` (zig-zag right then left: `z → y → x`).",
        "- Fix in **2 steps**: (1) **right-rotate child `y`** (converts RL into RR line `z → x → y`); (2) **left-rotate parent `z`** (promotes `x` to the top!).",
        "- Trace: `10(A, 30(20(B, C), D))` → right on `30` → left on `10` → **`20(10(A, B), 30(C, D))`**.",
      ].join("\n"),
      keyTrap: "Notice both double rotations (LR and RL) lift the **grandchild `x`** to the root, splitting `x`'s old subtrees `(B, C)` onto `(min.right, max.left)`.",
      mcq: {
        id: "su-avl-q7",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In an RL imbalance `10(A, 30(20(B, C), D))` (`BF(10) = -2`, `BF(30) = +1`), after performing the **RL double rotation**, what are the exact left and right children of `10` and `30`?",
        options: [
          "`10: (A, B)` and `30: (C, D)` under new root `20`",
          "`10: (A, C)` and `30: (B, D)` under new root `20`",
          "`10: (A, B)` and `30: (C, D)` under new root `30`",
          "`10: (B, A)` and `30: (D, C)` under new root `20`",
        ],
        correctOptionIndex: 0,
        answer: "`10: (A, B)` and `30: (C, D)` under new root `20`",
        explanation:
          "Inorder order is `A < 10 < B < 20 < C < 30 < D`. Step 1 right-rotates `30` → `10(A, 20(B, 30(C, D)))`. Step 2 left-rotates `10` → **`20(10(A, B), 30(C, D))`**.",
        optionExplanations: [
          "Correct: grandchild `20` rises to root; `B` goes to `10.right` and `C` goes to `30.left`.",
          "Swaps `B` and `C`, violating `B < 20 < C`.",
          "Grandchild `20` becomes the root, not `30`.",
          "Reverses left and right subtrees, breaking BST order.",
        ],
      },
    },
    {
      id: "su-avl-8",
      title: "Insert Requires at Most 1 Single/Double Rotation",
      summary: [
        "- After **inserting** a key, climb toward the root updating heights; stop at the **lowest unbalanced ancestor `z`** (`|BF(z)| = 2`).",
        "- Performing **1 fix** (either 1 single LL/RR or 1 double LR/RL = max **2 pointer rotations**) restores `z`'s subtree height back to its **exact pre-insertion value**.",
        "- Because height above `z` never changed, **no higher ancestor** can become unbalanced — total insertion rotations = **`O(1)`**.",
      ].join("\n"),
      keyTrap: "Counting 'rotations' in exams: an AVL insert needs at most **1 rebalancing step** (which is 1 single rotation OR 1 double rotation = **at most 2 single pointer rotations**).",
      mcq: {
        id: "su-avl-q8",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does **insertion** into an `n`-node AVL tree NEVER require cascading rotations above the lowest unbalanced ancestor `z`?",
        options: [
          "Because AVL insertion only ever happens at height `1`",
          "Because the balancing rotation resets every ancestor's balance factor to `0`",
          "Because the single or double rotation at `z` restores `z`'s subtree height to its exact value before the insertion",
          "Because rotations are deferred until a subsequent deletion occurs",
        ],
        correctOptionIndex: 2,
        answer: "Because the single or double rotation at `z` restores `z`'s subtree height to its exact value before the insertion",
        explanation:
          "Before inserting, `z` had height `h`; the insertion increased it to `h + 1` and caused `|BF(z)| = 2`. Rebalancing returns `z`'s rotated subtree back to height **`h`**, so every ancestor above `z` sees the exact same child heights as before.",
        optionExplanations: [
          "Insertions occur at leaves of any depth up to `h = O(log n)`.",
          "Ancestors keep their pre-insert balance factors, not necessarily `0`.",
          "Correct: restoring `z`'s pre-insert height stops height propagation immediately.",
          "AVL trees rebalance eagerly during every insertion.",
        ],
      },
    },
    {
      id: "su-avl-9",
      title: "Deletion May Cascade `O(log n)` Rotations to Root",
      summary: [
        "- Unlike insert, deleting a node **can shorten** the rotated subtree by `1` (from `h` to `h - 1`).",
        "- That height drop propagates up to `z`'s parent, which can trigger another `|BF| = 2` all the way to the root → **`O(log n)`** rotations worst case.",
        "- Deletion tie-break: when `BF(child) == 0` (possible on delete, never on insert!), use a **single rotation** (LL if `BF(z)=+2, BF(L)>=0`; RR if `BF(z)=-2, BF(R)<=0`).",
      ].join("\n"),
      keyTrap: "Do NOT claim AVL deletion uses `O(1)` rotations — that property belongs to **Red-Black trees** (max 3), NOT AVL (`O(log n)`).",
      mcq: {
        id: "su-avl-q9",
        type: "Comparison",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Compare the worst-case number of **pointer rotations** needed for rebalancing after **one insertion** vs **one deletion** in an `n`-node AVL tree:",
        options: [
          "Insert: `O(log n)`, Delete: `O(1)`",
          "Insert: `O(1)` (at most 1 single or double rotation), Delete: `O(log n)`",
          "Insert: `O(1)`, Delete: `O(1)` (at most 3 rotations)",
          "Insert: `O(log n)`, Delete: `O(log n)`",
        ],
        correctOptionIndex: 1,
        answer: "Insert: `O(1)` (at most 1 single or double rotation), Delete: `O(log n)`",
        explanation:
          "Insert restores the lowest unbalanced ancestor's height to its pre-insert height, stopping immediately (**`O(1)`**). Delete can shrink the rotated subtree's height by `1`, cascading imbalances up to the root (**`O(log n)`**).",
        optionExplanations: [
          "Reverses insertion and deletion rotation bounds.",
          "Correct: insert stops after 1 rebalancing step; delete may cascade all the way up (`Θ(log n)`).",
          "At most 3 rotations on delete is the **Red-Black tree** guarantee, not AVL.",
          "Insert never cascades rotations beyond the first unbalanced ancestor.",
        ],
      },
    },
    {
      id: "su-avl-10",
      title: "AVL vs Red-Black Tree Trade-Off (Reads vs Writes)",
      summary: [
        "- **AVL**: stricter height (`<= 1.44 log₂ n`) → fewer comparisons on lookup, **more rotations** on frequent inserts/deletes (`O(log n)` delete rotations).",
        "- **Red-Black**: looser height (`<= 2 log₂ n`) → **fewer rotations** on mutations (max `2` insert, max `3` delete).",
        "- Rule of thumb: **read-heavy** in-memory lookup tables → **AVL**; **write-heavy / mixed** maps & OS kernels (`TreeMap`, `std::map`, Linux CFS) → **Red-Black**.",
      ].join("\n"),
      keyTrap: "Both AVL and Red-Black guarantee **`O(log n)` worst-case** search, insert, and delete — the difference is **height constant vs rotation overhead**.",
      mcq: {
        id: "su-avl-q10",
        type: "Scenario",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An in-memory ordered dictionary experiences **95% lookups and 5% updates** and must minimize worst-case comparison count per search. Between an AVL tree and a Red-Black tree, which is the better fit and why?",
        options: [
          "Red-Black tree, because its max height `1.44 log₂ n` is shorter",
          "Red-Black tree, because AVL search is `O(n)` worst-case",
          "AVL tree, because both guarantee `O(log n)` worst case but AVL permits `O(1)` delete rotations",
          "AVL tree, because its stricter balance (`≤ 1.44 log₂ n` vs `≤ 2 log₂ n`) shortens worst-case search paths",
        ],
        correctOptionIndex: 3,
        answer: "AVL tree, because its stricter balance (`≤ 1.44 log₂ n` vs `≤ 2 log₂ n`) shortens worst-case search paths",
        explanation:
          "With 95% reads and rare writes, AVL's tighter balance invariant (`1.44 log₂ n` vs Red-Black's `2 log₂ n`) reduces average and worst-case search depth, while its higher delete rotation cost rarely triggers.",
        optionExplanations: [
          "`1.44 log₂ n` is AVL's bound; Red-Black's bound is `2 log₂ n`.",
          "AVL guarantees `O(log n)` worst-case search.",
          "AVL delete can take `O(log n)` rotations, not `O(1)`.",
          "Correct: AVL wins read-heavy workloads via shorter worst-case height.",
        ],
      },
    },
  ],

  "dsa-tree-red-black": [
    {
      id: "su-rbt-1",
      title: "The 5 Red-Black Tree Invariants",
      summary: [
        "- (1) Every node is **Red** or **Black**. (2) The **root is Black**. (3) Every `NIL` sentinel leaf is **Black**.",
        "- (4) **No Red–Red edge**: a Red node cannot have a Red child. (5) **Equal black-height**: every simple path from any node down to a descendant `NIL` leaf contains the **same number of Black nodes**.",
        "- Example invalid tree: Black root `10` with Red child `5` and Red grandchild `2` → violates rule **(4)**.",
      ].join("\n"),
      keyTrap: "A **Black** node *may* have a Black child (Black–Black edges are completely legal); only **Red–Red** parent–child pairs are forbidden.",
      mcq: {
        id: "su-rbt-q1",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A BST has Black root `20`, Red left child `10` (both children `NIL`), and Black right child `30` (both children `NIL`). Which Red-Black invariant is **violated**?",
        options: [
          "Rule 5 (Equal black-height) — left path has 1 black node to `NIL` while right path has 2",
          "Rule 4 (No consecutive Red nodes)",
          "Rule 2 (Root must be Black)",
          "None — the tree is a valid Red-Black tree",
        ],
        correctOptionIndex: 0,
        answer: "Rule 5 (Equal black-height) — left path has 1 black node to `NIL` while right path has 2",
        explanation:
          "Count Black nodes strictly below root `20` to each `NIL` leaf:\n- Left (`20 → 10(R) → NIL(B)`): **1** Black node (`NIL`).\n- Right (`20 → 30(B) → NIL(B)`): **2** Black nodes (`30` and `NIL`).\nEqual black-height fails!",
        optionExplanations: [
          "Correct: `bh` through `10(R)` is `1`, while `bh` through `30(B)` is `2`.",
          "Node `10` has only `NIL` (Black) children, so no Red–Red edge exists.",
          "Root `20` is Black.",
          "Equal black-height fails between the left and right subtrees.",
        ],
      },
    },
    {
      id: "su-rbt-2",
      title: "Black-Height `bh(x)` Definition & Subtree Size Lemma",
      summary: [
        "- **`bh(x)`** = number of Black nodes on any simple path from `x` down to a `NIL` leaf, **excluding `x` itself** (and counting the `NIL` leaf as Black).",
        "- Key lemma (CLRS): the subtree rooted at `x` contains at least **`2^{bh(x)} - 1` internal nodes**.",
        "- Trace: a single Black root with 2 Black `NIL` children has `bh(root) = 1` → internal nodes `>= 2^1 - 1 = 1` (exact match!).",
      ].join("\n"),
      keyTrap: "Do **not** include `x` itself when counting `bh(x)` — forgetting to exclude `x` inflates `2^{bh} - 1` by a factor of `2`.",
      mcq: {
        id: "su-rbt-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a Red-Black tree (CLRS definition, counting `NIL` as Black and excluding `x`), root `x` has black-height **`bh(x) = 4`**. What is the **minimum** number of internal (non-`NIL`) nodes in the tree?",
        options: ["7", "16", "15", "31"],
        correctOptionIndex: 2,
        answer: "15",
        explanation:
          "By the CLRS lemma, any subtree rooted at `x` contains at least **`2^{bh(x)} - 1`** internal nodes. For `bh(x) = 4`: `2^4 - 1 = 15` (a completely Black perfect binary tree of 4 internal levels: `1 + 2 + 4 + 8 = 15`).",
        optionExplanations: [
          "`7 = 2^3 - 1` corresponds to `bh = 3`, not `4`.",
          "`16` is `2^4` (includes the root double-count / omits `- 1`).",
          "Correct: `2^4 - 1 = 15` internal nodes (levels `0..3` all Black, leaves are `NIL`).",
          "`31 = 2^5 - 1` corresponds to `bh = 5` (wrongly counting the root in `bh`).",
        ],
      },
    },
    {
      id: "su-rbt-3",
      title: "Proof of Max Height `h ≤ 2 log₂(n + 1)`",
      summary: [
        "- Because no two Red nodes are adjacent, **at least half** of the nodes on any root-to-`NIL` path (excluding the root) must be Black → **`bh(root) ≥ h / 2`**.",
        "- Substituting into `n ≥ 2^{bh(root)} - 1`: `n ≥ 2^{h/2} - 1` → `n + 1 ≥ 2^{h/2}` → **`h ≤ 2 log₂(n + 1)`**.",
        "- Check (`n = 15`): `h ≤ 2 log₂(16) = 8` (guaranteed `O(log n)` worst-case height!).",
      ].join("\n"),
      keyTrap: "This is a **2-step proof** frequently tested in MCQ form: (1) `bh ≥ h/2` (no Red–Red), (2) `n ≥ 2^{bh} - 1` (equal black-height).",
      mcq: {
        id: "su-rbt-q3",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which intermediate inequality directly follows from the **'no two consecutive Red nodes'** rule in proving `h ≤ 2 log₂(n + 1)` for a Red-Black tree?",
        options: [
          "`bh(root) ≥ h`",
          "`bh(root) ≥ h / 2`",
          "`n ≥ 2^{h} - 1`",
          "`bh(root) ≤ log₂(n)`",
        ],
        correctOptionIndex: 1,
        answer: "`bh(root) ≥ h / 2`",
        explanation:
          "Along any longest path of `h` edges from the root to a `NIL` leaf, every Red node must be followed by a Black node, so at least `h / 2` of those `h` nodes (excluding the root) are Black → **`bh(root) ≥ h / 2`**.",
        optionExplanations: [
          "Would hold only if the tree had zero Red nodes (all Black).",
          "Correct: combining `bh(root) ≥ h/2` with `n ≥ 2^{bh} - 1` yields `h ≤ 2 log₂(n + 1)`.",
          "That implies a perfect tree of height `h` (`h ≤ log₂(n+1)`), ignoring Red nodes.",
          "That gives an upper bound on `bh`, not the lower bound needed to cap `h`.",
        ],
      },
    },
    {
      id: "su-rbt-4",
      title: "Root-to-Leaf Max vs Min Path Ratio `≤ 2×`",
      summary: [
        "- **Shortest** possible root-to-`NIL` path: all Black nodes → length **`bh`** edges.",
        "- **Longest** possible root-to-`NIL` path: alternating Black–Red nodes → length **`2 × bh`** edges.",
        "- Therefore, **no root-to-leaf path is more than twice as long as any other**! Trace (`bh = 3`): shortest `B→B→B→NIL` (`3` edges); longest `B→R→B→R→B→R→NIL` (`6` edges; ratio `2×`).",
      ].join("\n"),
      keyTrap: "A ratio of `2×` is measured from the **root** to `NIL` leaves (NOT comparing arbitrary internal nodes).",
      mcq: {
        id: "su-rbt-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a valid Red-Black tree, the shortest path from the root to a `NIL` leaf has **4 edges**. What is the **maximum possible** length (in edges) of any root-to-`NIL` path in that same tree?",
        options: ["5 edges", "6 edges", "16 edges", "8 edges"],
        correctOptionIndex: 3,
        answer: "8 edges",
        explanation:
          "The shortest possible path is all Black, so `bh(root) ≤ 4` (if it contains zero Red nodes, `bh = 4`). By inserting at most one Red node before every Black edge, the longest path reaches **`2 × bh = 8` edges** (`B-R-B-R-B-R-B-R-NIL`).",
        optionExplanations: [
          "Only allows a single Red node on the longest path.",
          "Underestimates the alternating `R-B` bound `2 × 4 = 8`.",
          "Squares `bh` instead of doubling it.",
          "Correct: longest root-to-`NIL` path is at most `2 × 4 = 8` edges.",
        ],
      },
    },
    {
      id: "su-rbt-5",
      title: "Why Every New Node Is Inserted RED",
      summary: [
        "- Every new node `z` is inserted as a **RED** leaf (with two Black `NIL` children).",
        "- Why? Inserting Red **never changes black-height** (rule 5 stays globally intact!); it can only violate rule 4 (Red parent → local fix) or rule 2 (if `z` is root → recolor Black).",
        "- Inserting Black instead would **immediately break equal black-height** (rule 5) on that single path.",
      ].join("\n"),
      keyTrap: "Exception: if the tree was **empty**, the newly inserted root starts Red and is **immediately recolored Black** to satisfy rule 2.",
      mcq: {
        id: "su-rbt-q5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why do standard Red-Black insertion algorithms color every newly inserted node **Red** instead of **Black**?",
        options: [
          "Inserting Red preserves equal black-height (rule 5) automatically and can only cause a local Red–Red or root-color violation",
          "Inserting Black would violate the BST ordering invariant",
          "Red nodes consume less memory than Black nodes",
          "Inserting Red guarantees zero rotations can ever be needed",
        ],
        correctOptionIndex: 0,
        answer: "Inserting Red preserves equal black-height (rule 5) automatically and can only cause a local Red–Red or root-color violation",
        explanation:
          "Rule 5 (equal black-height) is a global path invariant that a new Black leaf always breaks. Coloring the new node Red keeps every path's black count unchanged, leaving at most a simple Red-parent conflict.",
        optionExplanations: [
          "Correct: preserves global black-height; only rule 4 (Red–Red) or rule 2 (root) can fail.",
          "Node color has no effect on BST key ordering.",
          "Both colors use the exact same single color bit.",
          "A Red node with a Red parent and Black uncle still requires 1 or 2 rotations.",
        ],
      },
    },
    {
      id: "su-rbt-6",
      title: "Insert Fix-Up: Red-Uncle Recolor Case",
      summary: [
        "- Conflict: new node `z` is **Red**, parent `p` is **Red**, grandparent `g` is **Black**. Look at `p`'s sibling (**uncle `u`**).",
        "- When **`u` is Red**: **0 rotations**! Recolor **`p → Black`**, **`u → Black`**, **`g → Red`**, then move `z = g` and repeat upward (stopping if `g` is root → recolor root Black).",
        "- Trace: `g=20(B)` with `p=10(R), u=30(R), z=5(R)` → recolors to `20(R)` with `10(B), 30(B), 5(R)`, then `20` (root) flips back to `Black`.",
      ].join("\n"),
      keyTrap: "Recoloring a Red-uncle case keeps black-height equal locally, **but pushing Red up to `g` can trigger a new Red–Red conflict at `g`'s parent**.",
      mcq: {
        id: "su-rbt-q6",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a Red-Black tree, root `20(B)` has `10(R)` and `30(R)`. Insert `5(R)` as `10.left`. After fix-up completes, how many **rotations** ran and what are the colors of `(20, 10, 30, 5)`?",
        options: [
          "1 right rotation; `(B, R, B, R)`",
          "0 rotations; `(R, B, B, R)`",
          "0 rotations; `(B, B, B, R)`",
          "2 rotations; `(B, B, B, R)`",
        ],
        correctOptionIndex: 2,
        answer: "0 rotations; `(B, B, B, R)`",
        explanation:
          "Uncle `30` is **Red**, so recolor `10 → B`, `30 → B`, `20 → R` (0 rotations). Move `z = 20`; because `20` is the **root**, recolor `20 → B` to restore rule 2. Final colors: `20(B), 10(B), 30(B), 5(R)`.",
        optionExplanations: [
          "Rotations are only used when the uncle is **Black**.",
          "Leaves root `20` colored **Red**, violating rule 2.",
          "Correct: red-uncle recolor + root-to-Black fix, using zero rotations.",
          "Red-uncle case requires 0 rotations.",
        ],
      },
    },
    {
      id: "su-rbt-7",
      title: "Insert Fix-Up: Black-Uncle Triangle & Line Cases",
      summary: [
        "- When `z(R)` and `p(R)` conflict and **uncle `u` is Black** (note: `NIL` counts as Black!):",
        "- **Triangle (LR / RL)**: rotate **`p`** in the direction opposite to `z` to convert the zig-zag into a **line** (`LL` / `RR`), keeping colors unchanged for the next step.",
        "- **Line (LL / RR)**: rotate **`g`**, then recolor **old `p` (now subtree root) → Black** and **old `g` → Red**. Terminates immediately! Trace: `30(B)-10(R)-20(R)` → left-rotate `10` → right-rotate `30` + recolor → **`20(B)` with `10(R), 30(R)`**.",
      ].join("\n"),
      keyTrap: "Always treat a missing (`null`/`NIL`) uncle as **Black**, never as 'no uncle / ignore' — that triggers the rotation case.",
      mcq: {
        id: "su-rbt-q7",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A subtree has `g = 30(B)`, `p = 10(R)`, `u = NIL(B)`, and newly inserted `z = 20(R)` (`p.right`). After the Black-uncle triangle + line fix-up, what is the resulting subtree root and node colors `(20, 10, 30)`?",
        options: [
          "Root `30`; `20(B), 10(R), 30(R)`",
          "Root `10`; `20(R), 10(B), 30(R)`",
          "Root `20`; `20(R), 10(B), 30(B)`",
          "Root `20`; `20(B), 10(R), 30(R)`",
        ],
        correctOptionIndex: 3,
        answer: "Root `20`; `20(B), 10(R), 30(R)`",
        explanation:
          "LR triangle (`30(B)-10(R)-20(R)`, uncle `NIL` is Black):\n1. Left-rotate `10` → line `30(B)-20(R)-10(R)`.\n2. Right-rotate `30` and recolor (`20 → B`, `30 → R`) → **`20(B)`** with children `10(R)` and `30(R)`. Black-height remains unchanged.",
        optionExplanations: [
          "Keeps `30` at the top instead of promoting `20`.",
          "Leaves `10` as root, breaking BST order (`20` and `30` both `> 10`).",
          "Making `20` Red leaves a Red root/parent conflict and increases child black counts.",
          "Correct: `20(B)` becomes subtree root with Red children `10(R)` and `30(R)`.",
        ],
      },
    },
    {
      id: "su-rbt-8",
      title: "Max 2 Rotations on Insert / 3 Rotations on Delete",
      summary: [
        "- **Insert**: Red-uncle only recolors (`O(log n)` recolors worst case). The moment a **Black uncle** is hit, at most **1 triangle + 1 line = 2 rotations** run and fix-up **terminates**.",
        "- **Delete**: worst-case fix-up performs at most **3 rotations** (while recolors can still propagate `O(log n)` steps upward).",
        "- That `O(1)` rotation bound beats AVL deletion (`O(log n)` rotations) for mutation-heavy workloads.",
      ].join("\n"),
      keyTrap: "Don't confuse **rotations** (max `2` insert, `3` delete — `O(1)`) with **recolorings** (up to `O(log n)` for both insert and delete).",
      mcq: {
        id: "su-rbt-q8",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What are the **maximum** number of pointer rotations required during rebalancing for a **single insertion** and a **single deletion** in an `n`-node Red-Black tree?",
        options: [
          "Insert: `1`, Delete: `2`",
          "Insert: `2`, Delete: `3`",
          "Insert: `O(log n)`, Delete: `3`",
          "Insert: `2`, Delete: `O(log n)`",
        ],
        correctOptionIndex: 1,
        answer: "Insert: `2`, Delete: `3`",
        explanation:
          "Insert terminates immediately after a Black-uncle fix (**max 2 rotations**: triangle + line). Delete fix-up terminates within **max 3 rotations** (even though recolorings may climb `O(log n)` levels).",
        optionExplanations: [
          "Under-counts by 1 each (forgets the LR/RL triangle-to-line rotation).",
          "Correct: classic CLRS bounds — max **2** rotations on insert, max **3** on delete.",
          "Red-uncle inserts only recolor; they never rotate.",
          "`O(log n)` delete rotations describes **AVL** trees, not Red-Black trees.",
        ],
      },
    },
    {
      id: "su-rbt-9",
      title: "Real-World Usage (`TreeMap`, `std::map`, Linux CFS, `epoll`)",
      summary: [
        "- **Java** `TreeMap` & `TreeSet` (and bucket chains of length `>= 8` in Java 8+ `HashMap`!).",
        "- **C++** `std::map`, `std::set`, `std::multimap` (guaranteed `O(log n)` ordered operations).",
        "- **Linux kernel**: **CFS** (Completely Fair Scheduler) runqueue ordered by `vruntime`, **`epoll`** file-descriptor tracking, and virtual memory areas (`vm_area_struct`).",
      ].join("\n"),
      keyTrap: "Java `HashMap` switches a colliding bucket from linked list to **Red-Black Tree** (not AVL) once chain length reaches `8` (and table capacity `>= 64`).",
      mcq: {
        id: "su-rbt-q9",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which data structure underpins Java's `TreeMap`, C++'s `std::map`, Linux's Completely Fair Scheduler (`CFS`) runqueue, and `epoll`'s ready/interest tracking?",
        options: [
          "Red-Black Tree",
          "AVL Tree",
          "Binary Max-Heap",
          "Unbalanced BST",
        ],
        correctOptionIndex: 0,
        answer: "Red-Black Tree",
        explanation:
          "All four perform frequent inserts/deletes alongside ordered lookups/min extraction, making Red-Black trees' `O(log n)` worst-case time and `O(1)` rotations (2 insert / 3 delete) ideal.",
        optionExplanations: [
          "Correct: standard library ordered maps and Linux kernel schedulers/epoll use Red-Black trees.",
          "AVL is rarely chosen for general-purpose write-heavy maps due to `O(log n)` delete rotations.",
          "Heaps cannot support `O(log n)` arbitrary-key lookup or ordered range iteration.",
          "Unbalanced BST degrades to `O(n)` on sorted inserts.",
        ],
      },
    },
    {
      id: "su-rbt-10",
      title: "Red-Black vs AVL vs B+ Tree",
      summary: [
        "- **AVL Tree**: in-memory, strictest balance (`h <= 1.44 log₂ n`) → best for **read-heavy** lookups.",
        "- **Red-Black Tree**: in-memory, moderate balance (`h <= 2 log₂ n`), max `2 ins / 3 del` rotations → best for **balanced / write-heavy** maps.",
        "- **B+ Tree**: **disk/SSD databases & filesystems** — huge fan-out (`100–1000` keys/node) keeps height `3–4` to minimize **disk I/O pages**, plus linked leaves for fast range scans.",
      ].join("\n"),
      keyTrap: "Binary balanced trees (AVL/RB) fail poorly on disk because height `log₂(10^9) ≈ 30` triggers ~30 random disk seeks, whereas a B+ tree needs only **`3–4` page reads**.",
      mcq: {
        id: "su-rbt-q10",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why do relational databases (MySQL InnoDB, PostgreSQL) index billions of disk-resident rows with a **B+ Tree** rather than a **Red-Black Tree**?",
        options: [
          "B+ Trees guarantee `O(1)` point lookups with zero comparisons",
          "Red-Black Trees cannot store keys in sorted order",
          "B+ Trees pack hundreds of keys per disk page (high fan-out) to slash disk I/O seeks and link leaf pages for fast range scans",
          "B+ Trees use strictly less RAM per key than in-memory Red-Black Trees",
        ],
        correctOptionIndex: 2,
        answer: "B+ Trees pack hundreds of keys per disk page (high fan-out) to slash disk I/O seeks and link leaf pages for fast range scans",
        explanation:
          "Disk I/O reads whole pages (e.g., 4–16 KB). High fan-out `M` reduces tree height to `log_M(N)` (`~3–4` I/Os for millions/billions of rows vs `~30` random I/Os for binary RB-trees), and linked leaf pages turn range queries into sequential scans.",
        optionExplanations: [
          "B+ Tree lookups are `O(log_M N)`, not `O(1)`.",
          "Red-Black trees are BSTs and store keys in full sorted order.",
          "Correct: high fan-out minimizes page I/O and leaf links accelerate `BETWEEN` / range queries.",
          "B+ Trees are engineered to minimize disk block I/O, not byte-level RAM usage.",
        ],
      },
    },
  ],

  "dsa-tree-heap": [
    {
      id: "su-heap-1",
      title: "Shape Property (CBT) + Heap-Order Property",
      summary: [
        "- A **binary heap** must satisfy **two** invariants simultaneously: (1) **Shape**: Complete Binary Tree (every level filled left → right except possibly the last); (2) **Heap-order**: Min-Heap `parent ≤ children`, Max-Heap `parent ≥ children`.",
        "- Because it is a CBT, it packs cleanly into a **contiguous array** with zero child pointers and guaranteed height **`⌊log₂ n⌋`**.",
        "- Example valid Min-Heap array: `[2, 5, 4, 9, 8, 7]` — notice siblings `5` and `4` have **no** required left-to-right ordering!",
      ].join("\n"),
      keyTrap: "Heap-order is strictly **parent–child**; a left child may be larger than a right child (unlike a BST).",
      mcq: {
        id: "su-heap-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which array (0-indexed, interpreted as a level-order Complete Binary Tree) represents a **valid Min-Heap**?",
        options: [
          "`[3, 8, 5, 9, 10, 6]`",
          "`[3, 5, 8, 4, 10, 9]`",
          "`[3, 8, 5, 9, 7, 6]`",
          "`[10, 8, 5, 9, 12, 6]`",
        ],
        correctOptionIndex: 0,
        answer: "`[3, 8, 5, 9, 10, 6]`",
        explanation:
          "Check every parent `i` against children `2i+1` and `2i+2`:\n- `i=0 (3)`: `≤ 8, 5` ✓\n- `i=1 (8)`: `≤ 9, 10` ✓\n- `i=2 (5)`: `≤ 6` ✓.",
        optionExplanations: [
          "Correct: every parent is `≤` both of its children (`8 > 5` across siblings is allowed).",
          "Fails at `i=1 (5)` vs left child `i=3 (4)` (`5 > 4`).",
          "Fails at `i=1 (8)` vs right child `i=4 (7)` (`8 > 7`).",
          "Root `10` is larger than both children `8` and `5`.",
        ],
      },
    },
    {
      id: "su-heap-2",
      title: "0-Based vs 1-Based Child & Parent Index Formulas",
      summary: [
        "- **0-based array** (`root` at `0`): `parent(i) = ⌊(i - 1) / 2⌋`, `left(i) = 2i + 1`, `right(i) = 2i + 2`.",
        "- **1-based array** (`root` at `1`, slot `0` unused): `parent(i) = ⌊i / 2⌋`, `left(i) = 2i`, `right(i) = 2i + 1`.",
        "- Trace (`i = 5`): 0-based → parent `⌊4/2⌋ = 2`, children `11, 12`; 1-based → parent `⌊5/2⌋ = 2`, children `10, 11`.",
      ].join("\n"),
      keyTrap: "Applying `2i` and `2i + 1` to a **0-based** array maps index `0` back to itself (`left(0) = 0`), creating an infinite loop!",
      mcq: {
        id: "su-heap-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a **0-indexed** binary heap stored in `arr[]`, what are `(parent, leftChild, rightChild)` for the node at index **`i = 6`**?",
        options: [
          "`(3, 12, 13)`",
          "`(2, 13, 14)`",
          "`(3, 13, 14)`",
          "`(2, 12, 13)`",
        ],
        correctOptionIndex: 1,
        answer: "`(2, 13, 14)`",
        explanation:
          "0-based formulas for `i = 6`:\n- `parent(6) = ⌊(6 - 1) / 2⌋ = ⌊5 / 2⌋ = 2`\n- `left(6) = 2(6) + 1 = 13`\n- `right(6) = 2(6) + 2 = 14`.",
        optionExplanations: [
          "Uses the 1-based formulas (`⌊i/2⌋, 2i, 2i+1`) instead of 0-based.",
          "Correct: `parent = 2`, `left = 13`, `right = 14`.",
          "Uses 1-based `parent(6) = 3` mixed with 0-based children.",
          "Uses 0-based `parent` mixed with 1-based children.",
        ],
      },
    },
    {
      id: "su-heap-3",
      title: "Min-Heap vs Max-Heap Root & Leaf Range (`⌊n/2⌋ .. n - 1`)",
      summary: [
        "- Root `arr[0]` holds the **global minimum** (Min-Heap) or **global maximum** (Max-Heap) — read in **`O(1)`**.",
        "- In a 0-based CBT of `n` nodes, **internal nodes** are `0 .. ⌊n/2⌋ - 1` and **leaves** are **`⌊n/2⌋ .. n - 1`** (total **`⌈n/2⌉`** leaves!).",
        "- Trace (`n = 9`): internal nodes `0..3` (`i=3` has children `7, 8`); leaves **`4..8`** (`5 = ⌈9/2⌉` leaves).",
      ].join("\n"),
      keyTrap: "Roughly **half** of all nodes in a heap are leaves — this exact fraction drives both the `O(n)` build-heap bound and the `Θ(n)` search for the max in a min-heap.",
      mcq: {
        id: "su-heap-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a **0-indexed** binary heap containing `n = 11` elements (`0..10`), what is the index of the **last internal (non-leaf) node**, and which index range holds all **leaves**?",
        options: [
          "Last internal: `5`; leaves: `6..10`",
          "Last internal: `3`; leaves: `4..10`",
          "Last internal: `4`; leaves: `5..10`",
          "Last internal: `4`; leaves: `6..10`",
        ],
        correctOptionIndex: 2,
        answer: "Last internal: `4`; leaves: `5..10`",
        explanation:
          "`⌊11 / 2⌋ = 5`. Internal nodes are `0..4` (`i=4` has children `9, 10`), and leaves begin at `⌊n/2⌋ = 5` (`2×5 + 1 = 11 ≥ n`, out of bounds!). Thus leaves are `5..10` (**6** leaves = `⌈11/2⌉`).",
        optionExplanations: [
          "Index `5` has left child `11`, which is out of range for `n = 11`.",
          "Index `4` still has valid children `9` and `10`, so it is NOT a leaf.",
          "Correct: last internal is `⌊11/2⌋ - 1 = 4`, leaves occupy `5..10`.",
          "Omits index `5`, which is a leaf.",
        ],
      },
    },
    {
      id: "su-heap-4",
      title: "Sift-Up (Insert `O(log n)`)",
      summary: [
        "- Place the new element at the next CBT slot **`arr[size++]`** (preserves shape property!).",
        "- **Sift-up (bubble-up)**: swap with `parent(i)` while `i > 0` and heap-order is violated (`O(log n)` worst case).",
        "- Trace (Min-Heap `[5, 12, 10, 20, 15]`): insert `3` at idx `5` → swap with parent `arr[2] = 10` → swap with parent `arr[0] = 5` → **`[3, 12, 5, 20, 15, 10]`**.",
      ].join("\n"),
      keyTrap: "Always insert at the **end** of the array and sift **up** — inserting at the root breaks the heap structure and makes restoration cost `O(n)`.",
      mcq: {
        id: "su-heap-q4",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Insert **`50`** into the 0-indexed **Max-Heap** `[40, 20, 30, 10, 15, 12]`. What is the resulting array after sift-up completes?",
        options: [
          "`[50, 40, 30, 10, 15, 12, 20]`",
          "`[40, 20, 50, 10, 15, 12, 30]`",
          "`[50, 20, 30, 10, 15, 12, 40]`",
          "`[50, 20, 40, 10, 15, 12, 30]`",
        ],
        correctOptionIndex: 3,
        answer: "`[50, 20, 40, 10, 15, 12, 30]`",
        explanation:
          "Append `50` at index `6` → `[40, 20, 30, 10, 15, 12, 50]`.\n1. `parent(6) = ⌊(6 - 1)/2⌋ = 2` (`30`): `50 > 30`, swap → `[40, 20, 50, 10, 15, 12, 30]`.\n2. `parent(2) = ⌊(2 - 1)/2⌋ = 0` (`40`): `50 > 40`, swap → **`[50, 20, 40, 10, 15, 12, 30]`**.",
        optionExplanations: [
          "Touched index `1` (`20`) and swapped `40` into `20`'s spot instead of following parent indices `6 → 2 → 0`.",
          "Stopped one step early without comparing `50` (at index `2`) against root `40` (at index `0`).",
          "Swapped `50` straight with root `40`, skipping intermediate parent `30` at index `2`.",
          "Correct: `50` bubbles along parent chain `6 → 2 → 0`, displacing `30 → 6` and `40 → 2`.",
        ],
      },
    },
    {
      id: "su-heap-5",
      title: "Sift-Down / Heapify (Extract `O(log n)`)",
      summary: [
        "- Save `arr[0]` to return, move the **last leaf `arr[size - 1]`** to `arr[0]`, decrement `size` (preserves CBT shape!).",
        "- **Sift-down**: repeatedly compare `i` with its children; swap with the **smaller** child (Min-Heap) or **larger** child (Max-Heap) until valid → **`O(log n)`**.",
        "- Trace (Max-Heap `[50, 30, 40, 10, 20, 35]`): extract `50`, move `35` to `0` → `[35, 30, 40, 10, 20]` → swap `35` with larger child `40` → **`[40, 30, 35, 10, 20]`**.",
      ].join("\n"),
      keyTrap: "Always swap with the **larger** child (Max-Heap) or **smaller** child (Min-Heap) — swapping with the other child immediately violates heap-order between parent and sibling!",
      mcq: {
        id: "su-heap-q5",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Execute **`extractMax()`** on the 0-indexed Max-Heap `[60, 45, 50, 20, 30, 35, 40]`. What is the heap array after restoration completes?",
        options: [
          "`[45, 40, 50, 20, 30, 35]`",
          "`[50, 45, 40, 20, 30, 35]`",
          "`[50, 45, 35, 20, 30, 40]`",
          "`[50, 40, 45, 20, 30, 35]`",
        ],
        correctOptionIndex: 1,
        answer: "`[50, 45, 40, 20, 30, 35]`",
        explanation:
          "Pop `60`, move last element `40` to root → `[40, 45, 50, 20, 30, 35]`. Root `40`'s children are `45` (idx `1`) and `50` (idx `2`); swap with larger child **`50`** → `[50, 45, 40, 20, 30, 35]`. Now `40` at idx `2` has only child `35` (`40 ≥ 35`) → stop!",
        optionExplanations: [
          "Swapped `40` with smaller child `45`, leaving `45 < 50`.",
          "Correct: `40` swaps with larger child `50`, and stops because `40 ≥ 35`.",
          "Sifted `40` past its child `35` even though `40 > 35`.",
          "Moves `45` and `40` unnecessarily without following valid sift-down swaps.",
        ],
      },
    },
    {
      id: "su-heap-6",
      title: "Bottom-Up Build-Heap `O(n)` Proof Sum",
      summary: [
        "- **Floyd's build-heap**: call `siftDown(i)` backwards from **`i = ⌊n/2⌋ - 1` down to `0`** (leaves already satisfy heap-order!).",
        "- At height `h`, at most `⌈n / 2^{h+1}⌉` nodes sift down at most `h` levels → total work `≤ (n/2) × ∑_{h=0}^{∞} h / 2^h = (n/2) × 2` = **`O(n)`** (`Θ(n)` tight!).",
        "- Contrast: calling `insert()` (sift-up) `n` times takes **`O(n log n)`** because most nodes sit near the leaves and travel upward.",
      ].join("\n"),
      keyTrap: "Bottom-up `buildHeap` runs in **`O(n)`**, NOT `O(n log n)` — most nodes are near the bottom and sift down only `0`, `1`, or `2` steps.",
      mcq: {
        id: "su-heap-q6",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does bottom-up `buildHeap` (running `siftDown` from `⌊n/2⌋ - 1` to `0`) execute in **`O(n)`** rather than `O(n log n)`?",
        options: [
          "Because the height-weighted node count sums to `n × ∑(h / 2^{h+1}) = O(n)` (`∑ h / 2^h = 2`)",
          "Because `siftDown` runs in `O(1)` worst-case at the root",
          "Because half the nodes are skipped and the remaining `n/2` nodes sift down `log n` times each",
          "Because inserting into an empty heap always costs `O(1)` worst-case per item",
        ],
        correctOptionIndex: 0,
        answer: "Because the height-weighted node count sums to `n × ∑(h / 2^{h+1}) = O(n)` (`∑ h / 2^h = 2`)",
        explanation:
          "Leaves (`~n/2` nodes) do `0` work, height-1 nodes (`~n/4`) do at most `1` swap, height-2 (`~n/8`) do at most `2`, ..., and only `1` root does `log n`. The convergent series `0 + 1/4 + 2/8 + 3/16 + ... = 1` bounds total swaps to `O(n)`.",
        optionExplanations: [
          "Correct: geometric decay in node count beats linear growth in height `h`, summing to `O(n)`.",
          "The root's `siftDown` is `O(log n)` worst-case, not `O(1)`.",
          "That would yield `O(n log n)`, contradicting the linear bound.",
          "Worst-case `insert` is `O(log n)`, so `n` repeated inserts cost `O(n log n)`.",
        ],
      },
    },
    {
      id: "su-heap-7",
      title: "Delete Arbitrary Index & `decreaseKey`",
      summary: [
        "- **`decreaseKey(i, newVal)`** (Min-Heap): set `arr[i] = newVal` (smaller value), then **sift-up** in **`O(log n)`** (used in Dijkstra!).",
        "- **`deleteAt(i)`** (when index `i` is known): either `decreaseKey(i, -∞)` + `extractMin()`, OR overwrite `arr[i] = arr[--size]` and **sift-up if better than parent, else sift-down** (`O(log n)`).",
        "- Finding an arbitrary **value** `x` inside a heap first takes **`O(n)`** unless a side `value → index` HashMap is maintained.",
      ].join("\n"),
      keyTrap: "After replacing `arr[i]` with the last leaf `arr[size - 1]`, only calling `siftDown` is a **bug** — the last leaf might be **smaller than `parent(i)`**, requiring `siftUp`!",
      mcq: {
        id: "su-heap-q7",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "To delete an arbitrary element at known index `i` in a **Min-Heap** by replacing `arr[i]` with the last element `arr[--size]`, which repair step is ALWAYS required to preserve heap-order?",
        options: [
          "Only `siftDown(i)`, since the last element is always a leaf",
          "Only `siftUp(i)`, since a leaf is always smaller than its new parent",
          "Compare with `parent(i)`: run `siftUp(i)` if smaller than parent, otherwise run `siftDown(i)`",
          "Rebuild the entire heap from scratch in `O(n log n)`",
        ],
        correctOptionIndex: 2,
        answer: "Compare with `parent(i)`: run `siftUp(i)` if smaller than parent, otherwise run `siftDown(i)`",
        explanation:
          "The last element comes from an unrelated branch! It can be **smaller** than `arr[parent(i)]` (e.g., deleting a large node on a deep right branch replaced by a small leaf from a shallow left branch) OR **larger** than `arr[i]`'s children. Checking both directions guarantees correctness in `O(log n)`.",
        optionExplanations: [
          "Fails when the swapped-in leaf is smaller than `arr[parent(i)]`.",
          "Fails when the swapped-in leaf is larger than `arr[i]`'s children.",
          "Correct: either sift up (if `< parent`) or sift down (otherwise), in `O(log n)`.",
          "Unnecessarily slow; local restoration costs `O(log n)`.",
        ],
      },
    },
    {
      id: "su-heap-8",
      title: "Heap Sort: In-Place `O(1)` Aux & Why Unstable",
      summary: [
        "- **Heap Sort** (ascending): (1) build **Max-Heap** in `O(n)`; (2) repeat `n - 1` times: swap root `arr[0]` with `arr[end]`, shrink heap boundary, `siftDown(0)` in `O(log n)`.",
        "- Complexity: **`O(n log n)` best, average, AND worst case**, **`O(1)` auxiliary space** (iterative sift-down).",
        "- **Unstable**: long-distance swaps between root and tail flip equal keys (e.g., `[2a, 2b, 1]` → swap `2a` with `1` yields `[1, 2b, 2a]`, placing `2a` after `2b`!).",
      ].join("\n"),
      keyTrap: "Heap Sort uses a **Max-Heap** for **ascending** output (and Min-Heap for descending) so the extreme value moves straight into the sorted suffix at `arr[end]`.",
      mcq: {
        id: "su-heap-q8",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement accurately characterizes **in-place Heap Sort** (ascending order, iterative `siftDown`)?",
        options: [
          "Uses a Min-Heap, `O(n log n)` worst case, stable, `O(1)` aux space",
          "Uses a Max-Heap, `O(n^2)` worst case, unstable, `O(1)` aux space",
          "Uses a Max-Heap, `O(n log n)` worst case, stable, `O(log n)` aux space",
          "Uses a Max-Heap, `O(n log n)` worst case, unstable, `O(1)` aux space",
        ],
        correctOptionIndex: 3,
        answer: "Uses a Max-Heap, `O(n log n)` worst case, unstable, `O(1)` aux space",
        explanation:
          "Ascending Heap Sort builds a **Max-Heap** (`O(n)`), repeatedly moves the max at `arr[0]` to the tail (`O(n log n)` in all cases), uses **`O(1)`** extra space with iterative `siftDown`, and is **unstable** due to non-adjacent swaps.",
        optionExplanations: [
          "A Min-Heap produces *descending* order in-place, and Heap Sort is unstable.",
          "Heap Sort never hits `O(n^2)` worst-case — it is strictly `O(n log n)`.",
          "Heap Sort is **not** stable (equal keys get reordered during root↔tail swaps).",
          "Correct: Max-Heap, guaranteed `O(n log n)`, unstable, `O(1)` auxiliary space.",
        ],
      },
    },
    {
      id: "su-heap-9",
      title: "Max in Min-Heap (`O(n)`) & K-th Largest with Size-`k` Min-Heap",
      summary: [
        "- In a **Min-Heap**, the **maximum element** must reside at one of the **`⌈n/2⌉` leaves** (`⌊n/2⌋ .. n - 1`) → finding it takes **`Θ(n)`** time (NOT `O(log n)`!).",
        "- To find the **`k`-th largest** element in an unsorted array of `n` items: maintain a **Min-Heap of size `k`** (`k` largest seen so far!). Push first `k`; for each remaining `x > heap.peek()`, pop and push `x` → **`O(n log k)`** time, **`O(k)`** space.",
        "- Trace `[3, 2, 1, 5, 6, 4], k = 2`: final size-2 Min-Heap is `{5, 6}` → `peek() = 5` (2nd largest!).",
      ].join("\n"),
      keyTrap: "For **`k`-th largest**, use a **Min-Heap of size `k`** (NOT a Max-Heap) — the smallest of the top `k` sits right at the root to guard entry!",
      mcq: {
        id: "su-heap-q9",
        type: "Multi-Concept",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the tight worst-case time to find the **maximum element** inside an `n`-node **Min-Heap**, and which heap type finds the **`k`-th largest** element of an unsorted array in `O(n log k)` time and `O(k)` space?",
        options: [
          "`Θ(n)` (scan all `⌈n/2⌉` leaves); a **Min-Heap** of size `k`",
          "`O(log n)` (follow right pointers); a **Min-Heap** of size `k`",
          "`Θ(n)`; a **Max-Heap** of size `k`",
          "`O(1)` (read `arr[n - 1]`); a **Max-Heap** of size `k`",
        ],
        correctOptionIndex: 0,
        answer: "`Θ(n)` (scan all `⌈n/2⌉` leaves); a **Min-Heap** of size `k`",
        explanation:
          "The max in a Min-Heap can be ANY leaf (`⌊n/2⌋..n-1`), requiring `Θ(n)` comparisons. To track the `k` largest elements from a stream in `O(k)` space, keep the smallest of those `k` at the root of a **Min-Heap of size `k`**; at the end, `peek()` is the `k`-th largest.",
        optionExplanations: [
          "Correct: max lies somewhere among `⌈n/2⌉` leaves (`Θ(n)`), and size-`k` Min-Heap solves `k`-th largest.",
          "Following right pointers only works in a BST, not a Min-Heap.",
          "A size-`k` Max-Heap would evict the *largest* elements instead of the smallest.",
          "Leaves of a Min-Heap are unsorted, so `arr[n - 1]` is not guaranteed to be the max.",
        ],
      },
    },
    {
      id: "su-heap-10",
      title: "`O(n + k log n)` Top-`k` Extraction",
      summary: [
        "- Alternative to size-`k` Min-Heap when the entire array fits in memory: (1) bottom-up `buildHeap` (Max-Heap) in **`O(n)`**; (2) call `extractMax()` **`k` times** in **`O(k log n)`**.",
        "- Total complexity: **`O(n + k log n)`** (beats full sorting `O(n log n)` whenever `k = o(n)` — even **linear `O(n)`** when `k ≤ n / log n`!).",
        "- Quick comparison: `k ≪ n` offline array → `O(n + k log n)` (`buildHeap` + `k` pops); streaming / huge `n` / tiny `k` → **`O(n log k)`** time and **`O(k)`** space!",
      ].join("\n"),
      keyTrap: "Extracting the top `k = √n` elements via `buildHeap` + `k` pops takes `O(n + √n log n) =` **`O(n)`**, NOT `O(n log n)`!",
      mcq: {
        id: "su-heap-q10",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given an unsorted array of `n` integers in memory, you build a Max-Heap bottom-up and call `extractMax()` **`k = n / log₂ n`** times to retrieve the top `k` elements. What is the tight asymptotic time complexity?",
        options: [
          "`O(n log n)`",
          "`O(n)`",
          "`O(n log log n)`",
          "`O(n²)`",
        ],
        correctOptionIndex: 1,
        answer: "`O(n)`",
        explanation:
          "Bottom-up `buildHeap` takes **`O(n)`**. Extracting `k = n / log₂ n` elements costs `k × O(log n) = (n / log₂ n) × O(log n) = O(n)`. Total = `O(n) + O(n) =` **`O(n)`**.",
        optionExplanations: [
          "Full sort takes `O(n log n)`, whereas extracting only `n / log n` items drops the `log n` factor.",
          "Correct: `O(n + (n / log n) · log n) = O(n)`.",
          "Nothing introduces a `log log n` factor here.",
          "Way too high; both phases are bounded linearly in `n`.",
        ],
      },
    },
  ],

  "dsa-tree-trie": [
    {
      id: "su-trie-1",
      title: "Trie Node Structure (`children[26]`, `isEndOfWord`)",
      summary: [
        "- A **Trie (prefix tree)** stores strings character by character along root-to-node paths; the root represents the empty prefix `\"\"`.",
        "- Each node stores child links (e.g., `children[26]` for lowercase `a–z`) and a boolean **`isEndOfWord`** flag marking complete inserted words.",
        "- Trace (`{\"car\", \"cart\"}`): root → `'c'` → `'a'` → `'r'` (`isEnd=true`) → `'t'` (`isEnd=true`). Without `isEndOfWord`, you couldn't tell whether `\"ca\"` or `\"car\"` was actually inserted!",
      ].join("\n"),
      keyTrap: "Reaching a non-null node at the end of `word` does **NOT** prove `word` is stored — you must check `node.isEndOfWord == true`.",
      mcq: {
        id: "su-trie-q1",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Only `\"carpet\"` and `\"cart\"` have been inserted into a Trie. What do `search(\"car\")` and `startsWith(\"car\")` return (assuming `search` checks `isEndOfWord`)?",
        options: [
          "`search(\"car\") = true`, `startsWith(\"car\") = true`",
          "`search(\"car\") = false`, `startsWith(\"car\") = false`",
          "`search(\"car\") = false`, `startsWith(\"car\") = true`",
          "`search(\"car\") = true`, `startsWith(\"car\") = false`",
        ],
        correctOptionIndex: 2,
        answer: "`search(\"car\") = false`, `startsWith(\"car\") = true`",
        explanation:
          "The path `'c' → 'a' → 'r'` exists in the Trie, so **`startsWith(\"car\")`** returns `true`. However, node `'r'` has **`isEndOfWord = false`** (only `'t'` nodes in `\"cart\"` and `\"carpet\"` are marked true), so exact `search(\"car\")` returns `false`.",
        optionExplanations: [
          "Misses checking `isEndOfWord` at node `'r'`.",
          "The prefix path `c→a→r` exists, so `startsWith` must return `true`.",
          "Correct: prefix exists (`true`), but `\"car\"` itself was never inserted (`false`).",
          "It is impossible for an exact word to exist without being a prefix of itself.",
        ],
      },
    },
    {
      id: "su-trie-2",
      title: "Insert & Exact Search `O(L)` Independent of `N`",
      summary: [
        "- Both `insert(word)` and `search(word)` traverse exactly **1 edge per character** of `word` (length `L`).",
        "- Exact worst-case time: **`O(L)`**, completely **independent of the number of words `N`** stored in the Trie (unlike balanced BST's `O(L log N)`).",
        "- Trace: looking up `\"cat\"` (`L = 3`) performs at most **3** child lookups whether the dictionary holds `10` words or `10,000,000` words.",
      ].join("\n"),
      keyTrap: "Trie lookup avoids hash collisions (`O(L)` **worst-case** guarantee), though HashMap can beat Trie in practice due to better cache locality.",
      mcq: {
        id: "su-trie-q2",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A dictionary stores `N` words, and you search for a word of length `L` using an array-backed Trie (`children[26]`). What is the **worst-case** lookup time complexity?",
        options: [
          "`O(L)` — independent of `N`",
          "`O(log N)`",
          "`O(L log N)`",
          "`O(N × L)`",
        ],
        correctOptionIndex: 0,
        answer: "`O(L)` — independent of `N`",
        explanation:
          "Each character indexes `children[ch - 'a']` in `O(1)`. Since the query has `L` characters, at most `L` array hops are performed regardless of `N`.",
        optionExplanations: [
          "Correct: fixed-array Trie lookup inspects one node per character (`O(L)` worst case).",
          "`O(log N)` ignores character comparison cost and applies to numeric BSTs.",
          "`O(L log N)` is the worst-case time of a balanced BST storing strings.",
          "`O(N × L)` is linear scan across all `N` strings.",
        ],
      },
    },
    {
      id: "su-trie-3",
      title: "Prefix Search (`startsWith`) vs HashSet",
      summary: [
        "- `startsWith(prefix)` walks down the `P`-character prefix in **`O(P)`** time without needing `isEndOfWord = true`.",
        "- A **HashSet** checks exact membership in `O(L)` average time, but hashing destroys prefix locality — checking `startsWith(prefix)` requires scanning all `N` keys (`O(N × P)`) or pre-storing every prefix (memory explosion).",
        "- Example: checking if *any* contact starts with `\"an\"` takes 2 hops in a Trie vs scanning an entire contact HashSet.",
      ].join("\n"),
      keyTrap: "Hashing is great for **exact match**, terrible for **prefix / wildcard / lexicographic** queries.",
      mcq: {
        id: "su-trie-q3",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You need to answer millions of `startsWith(prefix)` queries (prefix length `P`) on a dynamic dictionary of `N` strings with inserts and deletes. Which structure gives `O(P)` worst-case prefix checks?",
        options: [
          "Unsorted `HashSet<String>`",
          "Singly linked list",
          "Binary Max-Heap",
          "Trie (prefix tree)",
        ],
        correctOptionIndex: 3,
        answer: "Trie (prefix tree)",
        explanation:
          "A Trie groups strings sharing a common prefix under the same ancestor path, so verifying existence of prefix `P` traverses at most `P` edges in **`O(P)`** worst-case time.",
        optionExplanations: [
          "Hash codes scatter prefixes randomly; `startsWith` requires scanning all `N` strings.",
          "Requires `O(N × P)` scan.",
          "Heaps order only by global max, not by arbitrary prefix.",
          "Correct: walking `P` edges answers `startsWith(prefix)` in `O(P)`.",
        ],
      },
    },
    {
      id: "su-trie-4",
      title: "Delete Pruning Bottom-Up (Shared Prefix Trap!)",
      summary: [
        "- To delete `word`: recurse to its terminal node, flip **`isEndOfWord = false`**, then **unwind bottom-up** deleting a node **only if** it has **no remaining children AND `isEndOfWord == false`**.",
        "- **Case A (`\"car\"` inside `{\"car\", \"cart\"}`)**: flip `'r'.isEnd = false`, keep `'r'` because `'t'` is still a child!",
        "- **Case B (`\"cart\"` inside `{\"car\", \"cart\"}`)**: delete `'t'`, STOP at `'r'` because `'r'.isEnd = true`!",
      ].join("\n"),
      keyTrap: "Blindly freeing nodes along a word's path without checking `hasChildren || isEndOfWord` silently deletes sibling or prefix words.",
      mcq: {
        id: "su-trie-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A Trie initially holds `{\"car\", \"card\", \"cat\"}`. First delete `\"card\"`, then delete `\"car\"` using bottom-up pruning. Which non-root character nodes are **freed** during each deletion?",
        options: [
          "Delete `\"card\"`: `'r', 'd'`; Delete `\"car\"`: `'c', 'a'`",
          "Delete `\"card\"`: `'d'`; Delete `\"car\"`: `'r'` (stops at `'a'` because of child `'t'`)",
          "Delete `\"card\"`: `'d'`; Delete `\"car\"`: none (keeps `'r'`)",
          "Delete `\"card\"`: none; Delete `\"car\"`: `'d', 'r'`",
        ],
        correctOptionIndex: 1,
        answer: "Delete `\"card\"`: `'d'`; Delete `\"car\"`: `'r'` (stops at `'a'` because of child `'t'`)",
        explanation:
          "1. Delete `\"card\"`: `'d'` has no children and `isEnd=false` → free `'d'`; stop at `'r'` because `\"car\"` still has `isEnd=true`.\n2. Delete `\"car\"`: flip `'r'.isEnd=false`; `'r'` now has no children → free `'r'`; stop at `'a'` because child `'t'` (`\"cat\"`) remains.",
        optionExplanations: [
          "Freeing `'r'`, `'c'`, or `'a'` destroys `\"car\"` and `\"cat\"`.",
          "Correct: `'d'` is freed first, then `'r'` is freed, leaving `\"cat\"` intact.",
          "After deleting `\"card\"`, `'r'` has zero children and `isEnd=false`, so `'r'` must be pruned.",
          "`'d'` is pruned immediately during `delete(\"card\")`, not deferred.",
        ],
      },
    },
    {
      id: "su-trie-5",
      title: "Space Complexity `O(N × L × Σ)` & `Map` vs Fixed Array",
      summary: [
        "- With a fixed child pointer array `children[Σ]` (alphabet size `Σ`, e.g., `26` lowercase or `128` ASCII), worst-case memory is **`O(N × L × Σ)`** (most slots stay `null`!).",
        "- Replacing the array with a **`HashMap<char, Node>`** reduces memory to **`O(total characters)`** (only existing edges stored), at the cost of extra hash overhead and slightly slower transitions.",
        "- Example: 1000 disjoint 20-char ASCII words (`Σ = 128`) allocate `~20,000 × 128 ≈ 2.56M` pointers with arrays vs only `20,000` edges with maps!",
      ].join("\n"),
      keyTrap: "Memory blow-up (NOT slow lookup) is the #1 drawback of standard array-backed Tries — especially over Unicode alphabets.",
      mcq: {
        id: "su-trie-q5",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Storing `N` sparse words of average length `L` over an alphabet of size `Σ` (e.g., Unicode), why is replacing `Node* children[Σ]` with `HashMap<Char, Node>` preferred?",
        options: [
          "It improves worst-case lookup from `O(L)` to `O(1)`",
          "It eliminates the need for `isEndOfWord` flags",
          "It avoids allocating `Σ` mostly-null pointers per node, dropping space from `O(N × L × Σ)` toward `O(N × L)`",
          "It automatically compresses chains of single-child nodes into one edge",
        ],
        correctOptionIndex: 2,
        answer: "It avoids allocating `Σ` mostly-null pointers per node, dropping space from `O(N × L × Σ)` toward `O(N × L)`",
        explanation:
          "With large `Σ`, almost every slot in `children[Σ]` is `null`. A hash map allocates entries only for characters that actually branch out of each node, trading slight per-hop overhead for huge space savings.",
        optionExplanations: [
          "You still traverse `L` characters (`O(L)` average, not `O(1)`).",
          "Complete-word marking is still required regardless of child container.",
          "Correct: only actual outgoing edges occupy storage instead of `Σ` pointers per node.",
          "Compressing single-child chains is a **Radix / Compressed Trie**, not a HashMap child table.",
        ],
      },
    },
    {
      id: "su-trie-6",
      title: "Radix / Compressed Trie (Edge Merging)",
      summary: [
        "- A **Radix Tree** (Compressed / Compact / Patricia Trie) **merges any chain of non-end single-child nodes into a single edge** labeled by a multi-character substring.",
        "- Shrinks node count from `O(N × L)` down to **`O(N)`** (at most **`2N - 1`** nodes for `N` keys!) while preserving `O(L)` lookup.",
        "- Trace: `{\"romane\", \"romanus\", \"romulus\"}` compresses `'r'→'o'→'m'` into one edge `\"rom\"`, branching into `\"an\"` (`\"e\"`, `\"us\"`) and `\"ulus\"`.",
      ].join("\n"),
      keyTrap: "Compressed tries save **nodes**, NOT lookup complexity — you still compare up to `L` characters total along the matched edge substrings.",
      mcq: {
        id: "su-trie-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Inserting `{\"test\", \"toaster\", \"team\"}` into a **Compressed (Radix) Trie** compresses linear single-child chains into multi-character edges. What is the exact root-branching structure after compression?",
        options: [
          "Root → `'t'` → `'e'` → (`'s'→'t'`, `'a'→'m'`), `'o'→'a'→'s'→'t'→'e'→'r'`",
          "Root → `\"te\"` → (`\"st\"`, `\"am\"`) and Root → `\"to\"` → `\"aster\"`",
          "Root → `\"t\"` → `\"oa\"` → `\"ster\"` and `\"te\"` → `\"am\"`",
          "Root → `\"t\"` → (`\"oaster\"`, `\"e\"` → (`\"st\"`, `\"am\"`))",
        ],
        correctOptionIndex: 3,
        answer: "Root → `\"t\"` → (`\"oaster\"`, `\"e\"` → (`\"st\"`, `\"am\"`))",
        explanation:
          "All three words share `'t'`, so root has 1 edge **`\"t\"`**. From there, `\"oaster\"` has no shared prefix with the other two (1 leaf edge **`\"oaster\"`**), while `\"est\"` and `\"eam\"` share **`\"e\"`**, branching into leaf edges **`\"st\"`** and **`\"am\"`** (5 nodes total including root!).",
        optionExplanations: [
          "That is an uncompressed standard Trie (12+ nodes), not a Radix Trie.",
          "Splits `'t'` into two root edges instead of factoring out the shared prefix `\"t\"`.",
          "Drops `\"test\"` and fails to factor `\"oaster\"` cleanly from `\"t\"`.",
          "Correct: maximal common prefixes `\"t\"` and `\"e\"` are merged into single edges.",
        ],
      },
    },
    {
      id: "su-trie-7",
      title: "Autocomplete, Dictionary & IP Longest-Prefix Match",
      summary: [
        "- **Autocomplete**: walk prefix `p` in `O(|p|)`, then DFS that subtree (or cache top-`k` suggestions per node!).",
        "- **IP Routing (Longest Prefix Match)**: routers store IPv4 prefixes in a **binary Trie** (bits `0/1`, max depth `32`); keep updating `bestMatch` whenever passing an `isEnd` node, returning the **deepest** match.",
        "- Trace: prefixes `10.0.0.0/8` and `10.1.0.0/16` queried with `10.1.2.3` match `/8` first, continue deeper, and return **`/16`**.",
      ].join("\n"),
      keyTrap: "In IP longest-prefix match, do **NOT** stop at the first matching prefix node — continue walking as far as bits match so a more specific prefix (`/16`, `/24`) wins over `/8`.",
      mcq: {
        id: "su-trie-q7",
        type: "Scenario",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An IPv4 router uses a **binary Trie** storing routes `192.0.0.0/8`, `192.168.0.0/16`, and `192.168.1.0/24`. While looking up destination `192.168.1.42`, what is the maximum bit-Trie depth visited and which route wins?",
        options: [
          "Max depth `≤ 32`; `192.168.1.0/24` wins (deepest matching prefix)",
          "Max depth `≤ 32`; `192.0.0.0/8` wins (first matching prefix)",
          "Max depth `≤ 256`; `192.168.1.0/24` wins",
          "Max depth `≤ 128`; `192.168.0.0/16` wins",
        ],
        correctOptionIndex: 0,
        answer: "Max depth `≤ 32`; `192.168.1.0/24` wins (deepest matching prefix)",
        explanation:
          "An IPv4 address has **32 bits**, so a binary Trie has maximum depth **`32`** (`O(1)` bounded hops). Longest-prefix match returns the deepest matching prefix along the path: `/24` beats `/16` and `/8`.",
        optionExplanations: [
          "Correct: IPv4 is 32 bits wide and LPM selects the longest (deepest) matching prefix `/24`.",
          "Returning the first match violates longest-prefix routing.",
          "Depth equals bit-length `32`, not `256`.",
          "`128` bits is IPv6, and `/24` is more specific than `/16`.",
        ],
      },
    },
    {
      id: "su-trie-8",
      title: "Trie vs Hash Table vs Balanced BST Comparison",
      summary: [
        "- **Exact lookup**: Trie **`O(L)` worst-case** · Hash Table **`O(L)` avg** (`O(N·L)` worst collision) · Balanced BST **`O(L log N)`**.",
        "- **Lexicographic sorted output**: Trie **✓** (preorder DFS) · Hash Table **✗** · BST **✓** (inorder).",
        "- **Prefix search (`startsWith`)**: Trie **✓ `O(P)`** · Hash Table **✗** · BST partial (binary search range). **Memory**: Hash/BST lighter; uncompressed Trie heaviest.",
      ].join("\n"),
      keyTrap: "Exams often state Hash Table lookup is `O(1)` — for **variable-length strings**, hashing still reads all `L` characters, so it is **`O(L)` average**.",
      mcq: {
        id: "su-trie-q8",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which comparison row accurately compares **Trie**, **Hash Table**, and **Balanced BST** on `N` strings of length `L`?",
        options: [
          "Trie: `O(L log N)` worst lookup; Hash: sorted iteration supported; BST: `O(L)` worst lookup",
          "Trie: `O(L)` worst lookup, native prefix; Hash: `O(L)` avg, no native prefix; BST: `O(L log N)` worst",
          "Trie: lowest RAM usage; Hash: `O(L)` worst-case lookup; BST: no sorted iteration",
          "Trie: `O(1)` lookup; Hash: `O(L)` prefix search; BST: `O(log N)` string compare",
        ],
        correctOptionIndex: 1,
        answer: "Trie: `O(L)` worst lookup, native prefix; Hash: `O(L)` avg, no native prefix; BST: `O(L log N)` worst",
        explanation:
          "Trie guarantees `O(L)` worst-case lookup and native `O(P)` prefix search; Hash Table offers `O(L)` average exact lookup with no prefix or sorted order; Balanced BST performs `O(log N)` comparisons each taking up to `O(L)` → `O(L log N)`.",
        optionExplanations: [
          "Swaps Trie and BST complexities and wrongly claims Hash Tables preserve sorted order.",
          "Correct: captures worst/avg lookup and prefix-search capabilities accurately.",
          "Standard Trie has the *highest* RAM usage, and BST does support sorted iteration.",
          "Lookup still reads `L` characters, Hash Tables do not do `O(L)` prefix search, and BST compares `O(L)` per node.",
        ],
      },
    },
    {
      id: "su-trie-9",
      title: "Word Prefix Count & Distinct Substrings",
      summary: [
        "- Storing `prefixCount` inside every Trie node answers *'how many words share prefix `p`?'* in **`O(|p|)`** (increment on insert, decrement on delete).",
        "- **Distinct non-empty substrings** of string `S` (length `n`): insert **all `n` suffixes** of `S` into a Trie; **every unique non-root node** represents exactly 1 distinct substring (`O(n²)` time/space).",
        "- Trace `S = \"aba\"`: suffixes `\"aba\"`, `\"ba\"`, `\"a\"` → `a, b, a` (3) + `b, a` (2) + reuse `a` (0) = **`5` distinct non-empty substrings** (`a, ab, aba, b, ba`).",
      ].join("\n"),
      keyTrap: "Always check whether the problem counts the **empty substring `\"\"`** (root node = `+1`, giving `6` for `\"aba\"`) or only **non-empty** substrings (`5` for `\"aba\"`).",
      mcq: {
        id: "su-trie-q9",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Insert all suffixes of **`S = \"abab\"`** into an initially empty Trie. How many **non-root nodes** are created (equal to the number of distinct **non-empty** substrings of `\"abab\"`)?",
        options: ["10", "8", "6", "7"],
        correctOptionIndex: 3,
        answer: "7",
        explanation:
          "Suffixes: `\"abab\"`, `\"bab\"`, `\"ab\"`, `\"b\"`.\n- `\"abab\"`: creates `a → b → a → b` (**4** nodes)\n- `\"bab\"`: creates `b → a → b` (**3** nodes)\n- `\"ab\"`: reuses existing `a → b` (**0** new)\n- `\"b\"`: reuses existing `b` (**0** new).\nTotal non-root nodes = **`7`** (`a, ab, aba, abab, b, ba, bab`).",
        optionExplanations: [
          "`10 = 4×5/2` is the total number of substrings *with duplicates* (misses deduplication of `\"a\", \"b\", \"ab\"`).",
          "`8` includes the empty string root node (`7 + 1 = 8`), not non-root nodes.",
          "Under-counts by 1 distinct substring.",
          "Correct: `7` distinct non-empty substrings = `7` non-root Trie nodes.",
        ],
      },
    },
    {
      id: "su-trie-10",
      title: "Bitwise Trie for Maximum XOR Pair",
      summary: [
        "- Store each integer as a fixed-width binary path from **MSB → LSB** (e.g., bit `31` down to `0`) in a binary Trie (`children[2]`).",
        "- To maximize `x ^ y` for query `x`, greedily pick the **opposite bit `1 - b`** at every level (starting at MSB, since `2^k > 2^{k-1} + ... + 1`); fall back to `b` only if `1 - b` is absent.",
        "- Complexity: **`O(32 × N) = O(N)`** (vs brute-force `O(N²)`). Trace 3-bit `{3(011), 5(101), 6(110)}`: querying `3(011)` picks `5(101)` → `3 ^ 5 = 110₂ = 6`.",
      ].join("\n"),
      keyTrap: "Always insert bits from **MSB → LSB**, never LSB → MSB — the highest differing bit contributes more than all lower bits combined!",
      mcq: {
        id: "su-trie-q10",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using a **3-bit (MSB → LSB)** binary Trie built on `{2, 4, 7}` (`010, 100, 111`), when querying `x = 5` (`101`) to maximize `x ^ y`, which element `y` is greedily chosen and what is `max(x ^ y)`?",
        options: [
          "`y = 4` (`100`), XOR = `1`",
          "`y = 7` (`111`), XOR = `2`",
          "`y = 2` (`010`), XOR = `7`",
          "`y = 2` (`010`), XOR = `6`",
        ],
        correctOptionIndex: 2,
        answer: "`y = 2` (`010`), XOR = `7`",
        explanation:
          "Query `x = 5 = 101₂` bit by bit (want opposite):\n- MSB (`1`): want `0` → exists (`2 = 010₂`)!\n- Mid (`0`): want `1` → exists (`010₂`)!\n- LSB (`1`): want `0` → exists (`010₂`)!\nSelects **`y = 2`**, giving `101₂ ^ 010₂ = 111₂ =` **`7`**.",
        optionExplanations: [
          "Same MSB `1` gives `0` in the highest bit (`5 ^ 4 = 1`).",
          "Gives `5 ^ 7 = 2`, missing the opposite MSB path (`2`).",
          "Correct: matching all 3 opposite bits picks `y = 2` for maximum XOR `7`.",
          "Bitwise XOR arithmetic error: `101₂ ^ 010₂ = 111₂ = 7`, not `6`.",
        ],
      },
    },
  ],

  "dsa-tree-segment": [
    {
      id: "su-seg-1",
      title: "Range Query vs Update Trade-Off",
      summary: [
        "- **Plain array**: point update **`O(1)`**, range query **`O(n)`**.",
        "- **Prefix sum**: point update **`O(n)`** (rebuild), range query **`O(1)`** (only static arrays + invertible ops like sum!).",
        "- **Segment Tree**: build **`O(n)`**, range query **`O(log n)`**, point update **`O(log n)`** — optimal when **both** queries and updates are frequent!",
      ].join("\n"),
      keyTrap: "Prefix sums cannot efficiently answer dynamic **range minimum** queries (min is non-invertible, and updates invalidate the suffix).",
      mcq: {
        id: "su-seg-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An array of `n = 10^5` integers receives `10^5` interleaved **range-minimum queries** and **point updates**. Which structure gives the best combined worst-case complexity?",
        options: [
          "Prefix sum array — `O(1)` query, `O(1)` update",
          "Segment Tree — `O(log n)` query, `O(log n)` update",
          "Plain array — `O(log n)` query, `O(1)` update",
          "Sparse Table — `O(1)` query, `O(log n)` update",
        ],
        correctOptionIndex: 1,
        answer: "Segment Tree — `O(log n)` query, `O(log n)` update",
        explanation:
          "Interleaved updates break static Sparse Tables (`O(n log n)` rebuild per update) and Prefix Sums (`O(n)` rebuild, plus `min` is non-invertible). A **Segment Tree** executes both `rangeMin` and `pointUpdate` in **`O(log n)`**.",
        optionExplanations: [
          "Prefix sums cannot invert `min`, and updates cost `O(n)`.",
          "Correct: balanced `O(log n)` query and `O(log n)` update handle dynamic RMQ cleanly.",
          "Plain-array range minimum query scans `O(n)`, not `O(log n)`.",
          "Sparse Table is static only; updating one element requires rebuilding (`O(n log n)`).",
        ],
      },
    },
    {
      id: "su-seg-2",
      title: "Exact `4N` Array Size Bound",
      summary: [
        "- A Segment Tree for `N = 2^k` needs only `2N - 1` nodes. For arbitrary `N` (e.g., `N = 2^k + 1`), rounding up to the next power of 2 (`M < 2N`) puts leaves up to index **`2M - 1 < 4N`**.",
        "- Concrete proof that `2N` fails: for **`N = 6`** (`[0..5]`, 1-based root `1`), leaf `[3..3]` sits at index `12` and leaf **`[4..4]` sits at index `13`** (`> 2×6 = 12`!).",
        "- Therefore, always allocate **`4 * N`** elements for an array-backed recursive Segment Tree (safe tight upper bound for all `N`).",
      ].join("\n"),
      keyTrap: "Using `2 * N` works for **iterative** bottom-up segment trees (exact `2N`), NOT **1-based recursive** segment trees where unused gaps push indices near `4N`!",
      mcq: {
        id: "su-seg-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a standard 1-based **recursive** Segment Tree (`left = 2*node`, `right = 2*node+1`, split at `mid = (l + r) / 2`) over `N = 6` elements `[0..5]`, what is the **highest array index** actually written?",
        options: ["13", "11", "12", "24"],
        correctOptionIndex: 0,
        answer: "13",
        explanation:
          "Trace right half: `[0..5]→1`, `[3..5]→3`, `[3..4]→6`, `[5..5]→7`. Splitting `[3..4]` puts `[3..3]` at `2×6 = 12` and **`[4..4]` at `2×6 + 1 = 13`**. Since `13 > 2N (12)`, **`4N = 24`** is allocated to guarantee safety.",
        optionExplanations: [
          "Correct: node `6` (`[3..4]`) spawns children at `12` and **`13`**, proving `2N` overflows.",
          "`2N - 1 = 11` only holds when `N` is a power of 2 (or in iterative segtrees).",
          "Misses right child `[4..4]` at `2×6 + 1 = 13`.",
          "`4N = 24` is the safe *allocated capacity*, not the highest written index (`13`).",
        ],
      },
    },
    {
      id: "su-seg-3",
      title: "Build Recursion `O(n)`",
      summary: [
        "- `build(node, l, r)`: base case `l == r` stores `tree[node] = arr[l]`. Otherwise split at `mid = (l + r) / 2`, recurse on `2*node` (`[l, mid]`) and `2*node+1` (`[mid+1, r]`), and merge (`+`, `min`, `max`, `gcd`).",
        "- Despite storing up to `4n` slots, the tree has **exactly `n` leaves and `n - 1` internal nodes = `2n - 1` active nodes**.",
        "- Each active node runs `O(1)` merge work once → build time is **`O(n)`** (NOT `O(n log n)`!).",
      ].join("\n"),
      keyTrap: "Don't confuse Segment Tree **build** (`O(n)`!) with building by calling `update()` `n` times (`O(n log n)`).",
      mcq: {
        id: "su-seg-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many **active nodes** (leaves + internal nodes) are visited during `build()` on an array of `n = 10` elements, and what is the build time complexity?",
        options: [
          "20 nodes; `O(n log n)`",
          "40 nodes; `O(n)`",
          "19 nodes; `O(n log n)`",
          "19 nodes; `O(n)`",
        ],
        correctOptionIndex: 3,
        answer: "19 nodes; `O(n)`",
        explanation:
          "A full binary tree with `n` leaves always has exactly `n - 1` internal nodes → **`2n - 1 = 19` active nodes** (the remaining slots of the `4n` buffer stay unused). Visiting each once takes **`O(n)`**.",
        optionExplanations: [
          "`2n = 20` is off by 1, and build is `O(n)`, not `O(n log n)`.",
          "`40 = 4n` is the allocated array size bound, not the count of active nodes.",
          "Node count `19` is exact, but visiting 19 nodes in `O(1)` each is `O(n)`.",
          "Correct: `2n - 1 = 19` active nodes built in `O(n)` time.",
        ],
      },
    },
    {
      id: "su-seg-4",
      title: "Range Query: 3 Overlap Cases (None / Total / Partial) `O(log n)`",
      summary: [
        "- When querying `[ql, qr]` at node interval `[l, r]`, check 3 mutually exclusive cases:",
        "- **(1) No overlap** (`r < ql || l > qr`): return **identity** (`0` for sum/gcd, `+∞` for min, `-∞` for max). **(2) Total overlap** (`ql ≤ l && r ≤ qr`): return **`tree[node]`** immediately! **(3) Partial overlap**: recurse on both children and merge.",
        "- At most **4 nodes per tree level** expand into partial overlap → query runs in **`O(log n)`**.",
      ].join("\n"),
      keyTrap: "Returning `0` on no-overlap for a **range-minimum** query breaks on positive arrays (always return **`+∞`** for min, **`-∞`** for max!).",
      mcq: {
        id: "su-seg-q4",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which **identity value** must be returned in the **no-overlap** case (`r < ql || l > qr`) for Segment Trees answering **range sum**, **range minimum**, and **range maximum**, respectively?",
        options: [
          "`0`, `0`, `0`",
          "`0`, `-∞`, `+∞`",
          "`0`, `+∞`, `-∞`",
          "`1`, `+∞`, `-∞`",
        ],
        correctOptionIndex: 2,
        answer: "`0`, `+∞`, `-∞`",
        explanation:
          "The identity `e` must satisfy `op(x, e) = x`: `x + 0 = x`, `min(x, +∞) = x`, and `max(x, -∞) = x`.",
        optionExplanations: [
          "Breaks `min` on all-positive arrays and `max` on all-negative arrays.",
          "Swaps `+∞` and `-∞`: `min(x, -∞) = -∞` destroys the answer!",
          "Correct: `0` for sum, `+∞` for min, `-∞` for max.",
          "`1` is the identity for multiplication, not addition.",
        ],
      },
    },
    {
      id: "su-seg-5",
      title: "Point Update Propagation `O(log n)`",
      summary: [
        "- `update(node, l, r, idx, val)`: if `l == r`, set `tree[node] = val` (leaf reached).",
        "- Otherwise follow **only the single branch** containing `idx` (`idx <= mid` → left child, else right child), and on unwind recompute **`tree[node] = merge(tree[2*node], tree[2*node+1])`**.",
        "- Visits **exactly 1 node per level** → **`O(log n)`** time, `O(log n)` recursion depth. Trace (`sum` tree on `[2, 5, 1, 4]`): updating `idx=1` to `7` (`+2`) updates leaf `[1]`, `[0..1]`, and root `[0..3]` (3 nodes).",
      ].join("\n"),
      keyTrap: "Don't forget to **recompute the parent** after the recursive call returns — leaving it stale breaks every subsequent range query covering `idx`.",
      mcq: {
        id: "su-seg-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A Segment Tree covers `n = 8` elements `[0..7]` (perfect tree: 4 levels — root, depth 1, depth 2, leaves). When performing a single **point update** at `idx = 5`, how many nodes in `tree[]` are modified?",
        options: ["2 nodes", "4 nodes", "8 nodes", "15 nodes"],
        correctOptionIndex: 1,
        answer: "4 nodes",
        explanation:
          "Only ancestors of leaf `[5..5]` change — exactly one node per level:\n`[0..7]` (root) → `[4..7]` → `[4..5]` → `[5..5]` (leaf) = **4 nodes** (`log₂(8) + 1`).",
        optionExplanations: [
          "Misses intermediate ancestor intervals `[4..7]` and `[4..5]`.",
          "Correct: one node at each of the 4 levels along the root-to-leaf path.",
          "Point update never touches sibling subtrees.",
          "`15 = 2n - 1` is the entire tree (a full rebuild).",
        ],
      },
    },
    {
      id: "su-seg-6",
      title: "Lazy Propagation for Range Updates `O(log n)`",
      summary: [
        "- Updating every element in `[ql, qr]` directly visits `O(n)` leaves. **Lazy propagation** keeps a parallel `lazy[]` array to defer updates until needed.",
        "- On **total overlap** (`ql ≤ l && r ≤ qr`): update `tree[node]` immediately (for **sum**: `+= (r - l + 1) × v`; for **min/max**: `+= v`), tag `lazy[node] += v`, and **return** without recursing!",
        "- Before descending past any node with `lazy[node] != 0`, **push down** its pending tag to both children and reset `lazy[node] = 0` → range update & query both **`O(log n)`**.",
      ].join("\n"),
      keyTrap: "For **range-sum**, multiply the lazy delta by segment length `(r - l + 1)`; for **range-min / range-max**, add `v` directly **without** multiplying!",
      mcq: {
        id: "su-seg-q6",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A lazy Segment Tree supports **range-add `+v`** and **range-SUM** queries. On a total-overlap node covering interval `[l, r]`, how must `tree[node]` be updated, and what happens for a **range-MIN** lazy tree instead?",
        options: [
          "Sum: `+= v`; Min: `+= (r - l + 1) * v`",
          "Sum: `+= (r - l) * v`; Min: `+= v`",
          "Sum: `+= v`; Min: `+= v`",
          "Sum: `+= (r - l + 1) * v`; Min: `+= v`",
        ],
        correctOptionIndex: 3,
        answer: "Sum: `+= (r - l + 1) * v`; Min: `+= v`",
        explanation:
          "Interval `[l, r]` contains **`r - l + 1`** elements. Adding `v` to every element increases the **sum** by `(r - l + 1) * v`, while shifting every value equally increases the **minimum** by just **`v`**.",
        optionExplanations: [
          "Swaps the sum and min formulas completely.",
          "Off by one: `[l, r]` inclusive has `r - l + 1` elements, not `r - l`.",
          "Forgets that each of the `r - l + 1` elements contributes `+v` to the sum.",
          "Correct: multiply by segment length for sum; add `v` once for min/max.",
        ],
      },
    },
    {
      id: "su-seg-7",
      title: "Fenwick Tree (BIT): `lowbit(i) = i & -i`",
      summary: [
        "- A **Fenwick Tree / Binary Indexed Tree (BIT)** is a **1-indexed** array `bit[1..n]` where **`bit[i]`** aggregates the last **`lowbit(i) = i & (-i)`** elements ending at index `i`.",
        "- Two's complement trick: `-i = ~i + 1`, so `i & (-i)` isolates the **lowest set bit** of `i` in `O(1)`!",
        "- Trace: `i = 12 = 1100₂` → `lowbit(12) = 12 & -12 = 4` → `bit[12]` stores the sum of **`[9..12]`** (length 4: `12 - 4 + 1 = 9`).",
      ].join("\n"),
      keyTrap: "BIT **must be 1-indexed**! Calling `update(0, delta)` loops infinitely because `0 & -0 = 0`, so `i += 0` never advances.",
      mcq: {
        id: "su-seg-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a 1-indexed Fenwick Tree (BIT), what is `lowbit(12) = 12 & (-12)` and which exact inclusive array range does `bit[12]` cover?",
        options: [
          "`4`; range `[9..12]`",
          "`8`; range `[5..12]`",
          "`2`; range `[11..12]`",
          "`4`; range `[8..11]`",
        ],
        correctOptionIndex: 0,
        answer: "`4`; range `[9..12]`",
        explanation:
          "`12 = 1100₂` → lowest set bit value is `0100₂ =` **`4`**. `bit[i]` always ends **at `i`** and spans length `lowbit(i)`: `[12 - 4 + 1 .. 12] =` **`[9..12]`**.",
        optionExplanations: [
          "Correct: `lowbit(12) = 4`, covering the 4 elements `9, 10, 11, 12`.",
          "`8` is the *highest* set bit of `12`, not the lowest.",
          "`12` is divisible by `4`, so its lowest set bit is `4`, not `2`.",
          "BIT ranges end *inclusively* at `i = 12`, not `11`.",
        ],
      },
    },
    {
      id: "su-seg-8",
      title: "BIT `update` (`i += i & -i`) vs `prefixSum` (`i -= i & -i`)",
      summary: [
        "- **`update(i, delta)`**: walks **upward** to every range containing `i` using **`i += i & (-i)`** while `i <= n` (`O(log n)`).",
        "- **`prefixSum(i)`**: adds `bit[i]` and strips the lowest set bit via **`i -= i & (-i)`** while `i > 0` (`O(log n)`). Range `[L, R] = prefixSum(R) - prefixSum(L - 1)`.",
        "- Trace `prefixSum(13)` (`1101₂`): `13 → 12 → 8 → 0`, summing `bit[13]` (`[13]`) + `bit[12]` (`[9..12]`) + `bit[8]` (`[1..8]`) = `[1..13]`!",
      ].join("\n"),
      codeSnippet: {
        language: "cpp",
        code: "void update(int i, int d) { for (; i <= n; i += i & -i) bit[i] += d; }\nint prefix(int i) { int s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }",
      },
      keyTrap: "Don't swap `+=` and `-=`! `update` **adds** `lowbit(i)` (moving right/up); `prefixSum` **subtracts** `lowbit(i)` (moving left/down to `0`).",
      mcq: {
        id: "su-seg-q8",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using the BIT snippet above with `n = 16`, which exact sequence of `bit[]` indices is accessed by **`update(5, +3)`**?",
        options: [
          "`5, 4`",
          "`5, 6, 7, 8, 16`",
          "`5, 6, 8, 16`",
          "`5, 10, 16`",
        ],
        correctOptionIndex: 2,
        answer: "`5, 6, 8, 16`",
        explanation:
          "Trace `i += i & -i` starting at `5` (`0101₂`):\n- `i = 5` (`0101₂`): `lowbit = 1` → `5 + 1 = 6`\n- `i = 6` (`0110₂`): `lowbit = 2` → `6 + 2 = 8`\n- `i = 8` (`1000₂`): `lowbit = 8` → `8 + 8 = 16`\n- `i = 16` (`10000₂`): `lowbit = 16` → `32 > 16` (stop!).",
        optionExplanations: [
          "That uses `-=` (`prefix(5)`), not `+=` (`update(5)`).",
          "`lowbit(6) = 2`, so `6` jumps straight to `8`, skipping `7`.",
          "Correct: `5 → 6 → 8 → 16`.",
          "Doubles `5` to `10` instead of adding `lowbit(5) = 1`.",
        ],
      },
    },
    {
      id: "su-seg-9",
      title: "Segment Tree vs Fenwick Tree (Invertible vs Non-Invertible)",
      summary: [
        "- **Fenwick Tree (BIT)**: **`1 × n`** space, ~5 lines of iterative code, faster constants — works cleanly for **invertible** ops (sum, XOR, frequency prefix counts) where `[L, R] = prefix(R) - prefix(L - 1)`.",
        "- **Segment Tree**: **`4 × n`** space, supports **non-invertible** associative ops (`min`, `max`, `gcd`) over arbitrary `[L, R]`, plus general lazy range updates.",
        "- Both run point update & range query in **`O(log n)`**.",
      ].join("\n"),
      keyTrap: "You **cannot** compute `rangeMin(L, R)` as `prefixMin(R) - prefixMin(L - 1)` — `min` has no inverse operation!",
      mcq: {
        id: "su-seg-q9",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why is a standard Fenwick Tree (BIT) **unsuitable** for arbitrary dynamic **range-minimum** queries `[L, R]` (`L > 1`) compared to a Segment Tree?",
        options: [
          "Because BIT requires `O(n²)` memory for minimum queries",
          "Because `min` is non-invertible, so you cannot subtract `prefixMin(L - 1)` from `prefixMin(R)`",
          "Because BIT updates run in `O(n)` instead of `O(log n)`",
          "Because BIT only works on sorted arrays",
        ],
        correctOptionIndex: 1,
        answer: "Because `min` is non-invertible, so you cannot subtract `prefixMin(L - 1)` from `prefixMin(R)`",
        explanation:
          "Standard BIT answers `[L, R]` by inverting the prefix `[1, L - 1]` out of `[1, R]`. Addition (`-`) and XOR (`^`) are invertible; **`min`, `max`, and `gcd` are not**, so a Segment Tree is the natural choice.",
        optionExplanations: [
          "BIT uses only `O(n)` space.",
          "Correct: without an inverse operation, `prefix(R)` cannot cancel out `[1..L-1]`.",
          "BIT updates run in `O(log n)`.",
          "BIT works on any arbitrary array values.",
        ],
      },
    },
    {
      id: "su-seg-10",
      title: "Sparse Table: `O(1)` Static RMQ (Idempotent Ops)",
      summary: [
        "- For a **static (immutable)** array and an **idempotent** op (`op(x, x) = x`: **`min`, `max`, `gcd`, `&`, `|`**), precompute `st[k][i]` = op over `[i, i + 2^k - 1]` in **`O(n log n)`** time & space.",
        "- Query `[L, R]` in **`O(1)`**: let `k = ⌊log₂(R - L + 1)⌋`, return **`op(st[k][L], st[k][R - 2^k + 1])`** (two overlapping power-of-2 blocks cover `[L, R]`!).",
        "- Trace `[4, 2, 7, 1, 5]`, query `min[1..4]` (len 4, `k=2`) or `min[1..3]` (len 3, `k=1`): `min(st[1][1], st[1][2]) = min(min(2,7), min(7,1)) = 1` (overlap `7` is harmless!).",
      ].join("\n"),
      keyTrap: "Do **NOT** use the `O(1)` overlapping Sparse Table query for **range sum** — `sum` is NOT idempotent, so overlapping elements get double-counted (`O(log n)` disjoint split required instead).",
      mcq: {
        id: "su-seg-q10",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For which operation does an overlapping **`O(1)` Sparse Table** query `op(st[k][L], st[k][R - 2^k + 1])` return an **INCORRECT** answer on a static array?",
        options: [
          "Range Minimum (`min`)",
          "Range Greatest Common Divisor (`gcd`)",
          "Range Bitwise OR (`|`)",
          "Range Sum (`+`)",
        ],
        correctOptionIndex: 3,
        answer: "Range Sum (`+`)",
        explanation:
          "The two power-of-2 intervals `[L, L+2^k-1]` and `[R-2^k+1, R]` overlap whenever `R - L + 1` is not a power of 2. Idempotent ops (`min(x,x)=x`, `gcd(x,x)=x`, `x|x=x`) tolerate overlap; **`x + x = 2x` double-counts it**!",
        optionExplanations: [
          "`min(x, x) = x` is idempotent, so overlap does not change the result.",
          "`gcd(x, x) = x` is idempotent, so overlap works in `O(1)`.",
          "`x | x = x` is idempotent, so overlap works in `O(1)`.",
          "Correct: addition is not idempotent, so overlapping elements are counted twice.",
        ],
      },
    },
  ],

  "dsa-graph-bfs": [
    {
      id: "su-bfs-1",
      title: "Queue-Based Level Expansion & `visited` Marked on Enqueue",
      summary: [
        "- **BFS** uses a **FIFO queue** to explore vertices level by level (distance `0`, then `1`, then `2`, ...).",
        "- Always set **`visited[v] = true` WHEN ENQUEUING `v`**, NOT when dequeuing `v`!",
        "- Trace on diamond `S—A, S—B, A—C, B—C`: marking on enqueue pushes `C` **once** (via `A`); marking on dequeue pushes `C` **twice** (from both `A` and `B`), bloating queue memory and redundant checks.",
      ].join("\n"),
      keyTrap: "Marking `visited` on dequeue (instead of enqueue) is the #1 BFS bug — on dense graphs it pushes up to **`O(E)` duplicate vertices** onto the queue!",
      mcq: {
        id: "su-bfs-q1",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On a complete undirected graph `K_4` (vertices `0, 1, 2, 3`), a buggy BFS marks `visited[u] = true` **after popping `u`** instead of **when enqueuing `u`**. Starting from `0`, what happens compared to marking on enqueue?",
        options: [
          "Neighbors `1, 2, 3` get pushed multiple times onto the queue instead of exactly once each",
          "BFS visits vertices in DFS depth-first order instead of level order",
          "BFS skips vertex `3` completely",
          "Queue memory remains capped at strictly `1` vertex",
        ],
        correctOptionIndex: 0,
        answer: "Neighbors `1, 2, 3` get pushed multiple times onto the queue instead of exactly once each",
        explanation:
          "When `0` pops, it pushes `1, 2, 3` (all still unvisited!). When `1` pops, `2` and `3` are STILL unvisited so `1` pushes `2` and `3` again; when `2` pops, it pushes `3` a third time! Marking `visited` on enqueue guarantees every vertex enters the queue **at most once**.",
        optionExplanations: [
          "Correct: unvisited queued vertices stay unmarked, causing duplicate enqueues (`2` pushed twice, `3` pushed three times).",
          "Queue ordering stays FIFO (still breadth-first), just polluted with duplicates.",
          "Every reachable vertex is still eventually popped and visited.",
          "On `K_4`, marking on dequeue grows the queue even *larger* than marking on enqueue.",
        ],
      },
    },
    {
      id: "su-bfs-2",
      title: "Unweighted Shortest Path Distance & Parent Reconstruction",
      summary: [
        "- Because all edges have equal weight `1`, the **first time BFS discovers `v` via `u`** is guaranteed to use the fewest edges: `dist[v] = dist[u] + 1`, `parent[v] = u`.",
        "- To reconstruct the actual shortest path from `src` to `dst`, follow `curr = parent[curr]` back to `-1`, then **reverse**.",
        "- Trace `0—1—3, 0—2—4—3`: `dist[3]` is set to **`2`** via `parent[3] = 1` (`0 → 1 → 3`), never overwritten by length-3 path `0 → 2 → 4 → 3`.",
      ].join("\n"),
      keyTrap: "BFS shortest-path optimality **fails** as soon as edges carry non-equal positive weights (e.g., `1` vs `10`) — use Dijkstra (or 0-1 BFS for `{0, 1}`).",
      mcq: {
        id: "su-bfs-q2",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An undirected unweighted graph has edges `0—1, 0—2, 1—3, 2—4, 3—5, 4—5` (neighbors pushed in ascending numeric order). Starting BFS at `0`, what are `dist[5]` and the reconstructed shortest path from `0` to `5`?",
        options: [
          "`dist[5] = 2`; path `0 → 1 → 5`",
          "`dist[5] = 4`; path `0 → 2 → 4 → 3 → 5`",
          "`dist[5] = 3`; path `0 → 1 → 3 → 5`",
          "`dist[5] = 3`; path `0 → 2 → 4 → 5`",
        ],
        correctOptionIndex: 2,
        answer: "`dist[5] = 3`; path `0 → 1 → 3 → 5`",
        explanation:
          "Level 0: `0`. Level 1: `1, 2` (`parent = 0`). Level 2: `1` pushes `3` (`parent = 1`), `2` pushes `4` (`parent = 2`). Level 3: `3` is dequeued **before `4`**, discovering `5` first with `parent[5] = 3` and `dist[5] = 3` → **`0 → 1 → 3 → 5`**.",
        optionExplanations: [
          "There is no direct edge between `1` and `5`.",
          "There is no edge between `4` and `3`, and length `4` is not shortest.",
          "Correct: `3` leaves the queue before `4`, setting `parent[5] = 3` and `dist[5] = 3`.",
          "Path `0 → 2 → 4 → 5` ties at length `3`, but ascending neighbor order pops `3` before `4`.",
        ],
      },
    },
    {
      id: "su-bfs-3",
      title: "Time Complexity: `O(V + E)` Adj List vs `O(V²)` Adj Matrix",
      summary: [
        "- **Adjacency list**: each vertex is dequeued once (`O(V)`) and every edge list entry is scanned once (directed) or twice (undirected) → **`O(V + E)`**.",
        "- **Adjacency matrix**: for every popped vertex, BFS scans an entire row of length `V` to locate neighbors → **`O(V²)`** regardless of how sparse `E` is!",
        "- Example (`V = 10,000, E = 20,000`): adj list scans `~30k` entries; adj matrix scans **`100M`** entries.",
      ].join("\n"),
      keyTrap: "Always specify the graph representation — quoting BFS as `O(V + E)` assumes an **adjacency list**, NOT an adjacency matrix (`O(V²)`).",
      mcq: {
        id: "su-bfs-q3",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the time complexity of BFS on a **tree** with `V` vertices (`E = V - 1`) stored as an **adjacency list** vs as an **adjacency matrix**?",
        options: [
          "Adj list: `O(V log V)`, Adj matrix: `O(V²)`",
          "Adj list: `O(V)`, Adj matrix: `O(V²)`",
          "Adj list: `O(V)`, Adj matrix: `O(V)`",
          "Adj list: `O(V²)`, Adj matrix: `O(V²)`",
        ],
        correctOptionIndex: 1,
        answer: "Adj list: `O(V)`, Adj matrix: `O(V²)`",
        explanation:
          "A tree has `E = V - 1`, so adjacency-list BFS runs in `O(V + (V - 1)) =` **`O(V)`**. An adjacency matrix still scans all `V` columns for each of the `V` rows → **`O(V²)`**.",
        optionExplanations: [
          "BFS uses a plain queue (no heap), so there is no `log V` factor.",
          "Correct: `O(V + E) = O(V)` on a list, and `O(V²)` on a matrix.",
          "Matrix representation cannot enumerate neighbors in fewer than `V` checks per row.",
          "List representation visits each tree edge at most twice (`O(V)`).",
        ],
      },
    },
    {
      id: "su-bfs-4",
      title: "Space Complexity: `O(V)` Queue & `visited`",
      summary: [
        "- Auxiliary space (excluding graph storage): `visited[]`, `dist[]`, `parent[]`, and the FIFO queue each hold at most `V` vertices → **`O(V)`**.",
        "- Peak queue size equals the **maximum graph width** (`level width`), which can hit **`V - 1 = Θ(V)`** on a **star graph** (center connected to `V - 1` leaves).",
        "- Contrast: on a balanced binary tree with `N` nodes, BFS queue peaks at **`~N/2 = Θ(N)`**, whereas DFS recursion stack peaks at only **`O(log N)`**!",
      ].join("\n"),
      keyTrap: "Do **not** mistake BFS space for `O(log V)` on a balanced binary tree — the bottom level alone holds `⌈N/2⌉` leaves simultaneously!",
      mcq: {
        id: "su-bfs-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A **star graph** has `V = 100` vertices (`1` center connected to `99` leaves). Starting at the center, what is the **maximum queue size** reached during BFS (marking `visited` on enqueue)?",
        options: ["1", "2", "100", "99"],
        correctOptionIndex: 3,
        answer: "99",
        explanation:
          "Step 1: enqueue center (`size = 1`). Step 2: dequeue center (`size = 0`), then enqueue **all `99` leaves** at once (`size = 99`). Subsequent dequeues push zero new vertices.",
        optionExplanations: [
          "The center's 99 neighbors sit in the queue simultaneously after step 2.",
          "`2` is the peak *recursion/stack* depth for **DFS** on a star graph, not BFS.",
          "Center is popped *before* its 99 neighbors are enqueued, so peak size is `99`, not `100`.",
          "Correct: all `V - 1 = 99` leaves occupy the queue at level 1.",
        ],
      },
    },
    {
      id: "su-bfs-5",
      title: "Connected Components Count (Loop Over All Vertices)",
      summary: [
        "- A single `bfs(start)` explores only the **single connected component** containing `start`.",
        "- To count **all** connected components in an undirected graph: loop `v = 0 .. V - 1`; if `!visited[v]`, increment **`components++`** and run `bfs(v)`.",
        "- Total time across ALL BFS calls remains **`O(V + E)`** because each vertex and edge is processed once overall (NOT `O(V(V + E))`!).",
      ].join("\n"),
      keyTrap: "Calling `bfs(0)` once misses disconnected components — always wrap BFS in an outer `for (v = 0..V-1)` loop when the graph may be disconnected.",
      mcq: {
        id: "su-bfs-q5",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You loop `v` from `0` to `V - 1` and invoke `bfs(v)` (adjacency list, shared `visited[]`) whenever `!visited[v]` to count connected components. What is the **total** worst-case time complexity?",
        options: [
          "`O(V + E)`",
          "`O(V × (V + E))`",
          "`O(V²)`",
          "`O(E log V)`",
        ],
        correctOptionIndex: 0,
        answer: "`O(V + E)`",
        explanation:
          "Because `visited[]` is shared globally, every vertex is enqueued once across ALL calls (`O(V)`) and every edge is inspected at most twice overall (`O(E)`), plus the `V`-step outer loop → **`O(V + E)`**.",
        optionExplanations: [
          "Correct: shared `visited[]` ensures no vertex or edge is re-traversed across components.",
          "Would occur only if `visited[]` were reset inside the loop.",
          "Applies to adjacency matrix, not adjacency list.",
          "No sorting or priority queue is used.",
        ],
      },
    },
    {
      id: "su-bfs-6",
      title: "Bipartite Graph Check via 2-Coloring (Odd Cycle!)",
      summary: [
        "- A graph is **bipartite** iff vertices can be 2-colored (`0` and `1`) so no edge connects two same-colored vertices — equivalently, **it contains NO odd-length cycle**.",
        "- BFS algorithm: assign `color[src] = 0`; for each edge `(u, v)`: if uncolored, set `color[v] = 1 - color[u]` and enqueue; if **`color[v] == color[u]`**, return **`false`**.",
        "- Trace: `C_4` (`0—1—2—3—0`) colors `0, 1, 0, 1` (✓ bipartite); `C_5` (`0—1—2—3—4—0`) hits conflict `color[4] == color[0] == 0` (✗ odd cycle!).",
      ].join("\n"),
      keyTrap: "Run the 2-coloring BFS from **every uncolored vertex** — a disconnected component could hide an odd cycle (like a separate triangle `K_3`).",
      mcq: {
        id: "su-bfs-q6",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which graph is **NOT bipartite** (i.e., BFS 2-coloring detects a same-color edge conflict)?",
        options: [
          "A cycle of 6 vertices (`C_6`)",
          "Any tree with `V ≥ 2` vertices",
          "A graph containing a triangle (`K_3`) in a disconnected component",
          "A `4 × 4` undirected grid graph",
        ],
        correctOptionIndex: 2,
        answer: "A graph containing a triangle (`K_3`) in a disconnected component",
        explanation:
          "A graph is bipartite iff it has **zero odd-length cycles** across ALL components. A triangle `K_3` is a cycle of length **`3` (odd)**, so 2-coloring always fails on it.",
        optionExplanations: [
          "`C_6` is an even cycle (`0-1-0-1-0-1`) — valid bipartite graph.",
          "Trees are acyclic, so they contain no odd cycles and are always bipartite.",
          "Correct: `K_3` is an odd cycle (length 3), impossible to 2-color.",
          "Grid graphs are checkerboard-colorable (`(r + c) % 2`), always bipartite.",
        ],
      },
    },
    {
      id: "su-bfs-7",
      title: "Multi-Source BFS (Rotting Oranges / Nearest Exit)",
      summary: [
        "- When finding the shortest distance from **every node to the nearest of `K` sources** (e.g., Rotting Oranges, Walls & Gates, nearest `0` in a binary matrix):",
        "- Push **ALL `K` sources into the queue upfront at `dist = 0`** (marked visited!) before starting the single BFS loop.",
        "- Runs in **`O(V + E)`** total — beats launching `K` separate BFS runs (`O(K × (V + E))`)!",
      ].join("\n"),
      keyTrap: "Don't push sources one at a time in separate BFS loops — seeding all `K` simultaneously lets wavefronts expand in lockstep and guarantees the **first** visit is the closest source.",
      mcq: {
        id: "su-bfs-q7",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a `1000 × 1000` grid with `K = 500` fire cells spreading 1 cell/min in 4 directions, you want the **minimum time for every safe cell to catch fire**. What is the optimal strategy and time complexity?",
        options: [
          "Run `500` separate BFS calls taking `min` — `O(500 × R × C)`",
          "Run Dijkstra from one dummy source — `O(RC log(RC))`",
          "Run DFS from all 500 fire cells — `O(R × C)`",
          "Seed all `500` fire cells into **one** queue at `t = 0` and run a single multi-source BFS — `O(R × C)`",
        ],
        correctOptionIndex: 3,
        answer: "Seed all `500` fire cells into **one** queue at `t = 0` and run a single multi-source BFS — `O(R × C)`",
        explanation:
          "Seeding all `K` sources at distance `0` is equivalent to adding a virtual super-source with zero-cost edges to every fire cell. One BFS visits every cell once → **`O(R × C)`**, independent of `K`!",
        optionExplanations: [
          "Wastes a factor of `K = 500` scanning the grid repeatedly.",
          "Unnecessary `log(RC)` heap overhead when every step has uniform weight `1`.",
          "DFS does NOT compute shortest distance to the nearest source.",
          "Correct: multi-source BFS computes every cell's min distance in one `O(R × C)` pass.",
        ],
      },
    },
    {
      id: "su-bfs-8",
      title: "0-1 BFS with a Deque (`O(V + E)`)",
      summary: [
        "- For weighted graphs whose edge weights are strictly **`{0, 1}`**, replace Dijkstra's heap with a **double-ended queue (Deque)**.",
        "- On relaxing edge `(u, v, w)` (`dist[u] + w < dist[v]`): if **`w == 0`**, **`push_front(v)`** (same distance level!); if **`w == 1`**, **`push_back(v)`** (next distance level!).",
        "- Time drops from `O((V + E) log V)` down to optimal **`O(V + E)`**!",
      ].join("\n"),
      keyTrap: "In 0-1 BFS, do **NOT** lock `visited[v]` on first push — a later `0`-weight edge can shorten `dist[v]` by `1`, so check `dist[u] + w < dist[v]` like Dijkstra!",
      mcq: {
        id: "su-bfs-q8",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In **0-1 BFS** (all edge weights `∈ {0, 1}`), when an edge `(u, v, w)` strictly improves `dist[v]`, where is `v` pushed in the deque, and what is the total time complexity?",
        options: [
          "`w == 0`: back, `w == 1`: front; `O(V + E)`",
          "`w == 0`: front, `w == 1`: back; `O(V + E)`",
          "`w == 0`: front, `w == 1`: back; `O((V + E) log V)`",
          "Always push to back; `O(V + E)`",
        ],
        correctOptionIndex: 1,
        answer: "`w == 0`: front, `w == 1`: back; `O(V + E)`",
        explanation:
          "The deque invariant keeps distances monotonic (at most two consecutive values `d` and `d + 1`). A `0`-weight edge yields distance `d` (**front**), while a `1`-weight edge yields `d + 1` (**back**). Total time = **`O(V + E)`**.",
        optionExplanations: [
          "Reversing front and back breaks the monotonic deque invariant.",
          "Correct: `0`-edges stay at current level (`front`), `1`-edges go to next level (`back`), in `O(V + E)`.",
          "Deque operations are `O(1)`, so there is no `log V` factor.",
          "Always pushing to the back fails when a `0`-weight edge must beat queued `1`-weight edges.",
        ],
      },
    },
    {
      id: "su-bfs-9",
      title: "BFS vs DFS Comparison (Shortest Path vs Deep Exploration)",
      summary: [
        "- **BFS (Queue)**: guarantees **shortest path** (fewest edges) in unweighted graphs; space **`O(width)`** (heavy on wide graphs / balanced trees).",
        "- **DFS (Stack / recursion)**: does **NOT** guarantee shortest path; excels at cycle detection, topological sort, bridges, SCCs, and backtracking; space **`O(depth)`** (tiny on wide shallow trees, heavy on deep chains).",
        "- Both run in **`O(V + E)`** on adjacency lists.",
      ].join("\n"),
      keyTrap: "Neither BFS nor DFS is 'always smaller space' — on a **wide shallow tree** DFS uses `O(log V)` vs BFS's `O(V)`; on a **deep path graph** BFS uses `O(1)` vs DFS's `O(V)`!",
      mcq: {
        id: "su-bfs-q9",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Compare peak auxiliary frontier space of **BFS** vs **DFS** on a **complete binary tree** of `N` nodes (height `O(log N)`):",
        options: [
          "BFS queue: `O(N)`; DFS stack: `O(log N)`",
          "BFS queue: `O(log N)`; DFS stack: `O(N)`",
          "BFS queue: `O(1)`; DFS stack: `O(log N)`",
          "BFS queue: `O(N)`; DFS stack: `O(N)`",
        ],
        correctOptionIndex: 0,
        answer: "BFS queue: `O(N)`; DFS stack: `O(log N)`",
        explanation:
          "BFS holds the entire bottom level (`≈ N/2 = O(N)` nodes) simultaneously. DFS only holds one active root-to-leaf call chain of length **`O(log N)`**.",
        optionExplanations: [
          "Correct: wide balanced trees favor DFS on memory (`O(log N)` vs `O(N)`).",
          "Swaps BFS and DFS space profiles.",
          "BFS cannot fit `N/2` level nodes into `O(1)` queue space.",
          "DFS never stores an entire level simultaneously.",
        ],
      },
    },
    {
      id: "su-bfs-10",
      title: "Grid BFS: `(dr, dc)` Direction Offsets & Bounds Guard",
      summary: [
        "- Treat an **`R × C` grid** as an implicit graph: `V = R × C`, `E ≤ 4RC` (4-directional) → **`O(R × C)`** time & space.",
        "- Use direction arrays `dr = [-1, 1, 0, 0]`, `dc = [0, 0, -1, 1]` (add 4 diagonals for 8-directional).",
        "- Always guard **`0 ≤ nr < R && 0 ≤ nc < C && grid[nr][nc] != wall && !visited[nr][nc]`** before marking visited and enqueuing (check bounds **first** to prevent out-of-bounds reads!).",
      ].join("\n"),
      keyTrap: "Always check array bounds (`nr, nc`) **before** indexing `grid[nr][nc]` — short-circuit `&&` only protects you when bounds come first!",
      mcq: {
        id: "su-bfs-q10",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a 4-directional grid BFS on an `R × C` matrix with obstacles `'#'`, which neighbor condition safely avoids out-of-bounds crashes AND duplicate enqueues?",
        options: [
          "`if (grid[nr][nc] != '#' && nr >= 0 && nr < R && nc >= 0 && nc < C)`",
          "`if (nr >= 0 && nr <= R && nc >= 0 && nc <= C && !vis[nr][nc] && grid[nr][nc] != '#')`",
          "`if (nr >= 0 && nr < R && nc >= 0 && nc < C && !vis[nr][nc] && grid[nr][nc] != '#')`",
          "`if (nr > 0 && nr < R && nc > 0 && nc < C && !vis[nr][nc] && grid[nr][nc] != '#')`",
        ],
        correctOptionIndex: 2,
        answer: "`if (nr >= 0 && nr < R && nc >= 0 && nc < C && !vis[nr][nc] && grid[nr][nc] != '#')`",
        explanation:
          "0-indexed valid rows are `0 .. R - 1` and columns are `0 .. C - 1`. Placing strict bounds checks **first** lets short-circuit `&&` prevent invalid `vis[nr][nc]` or `grid[nr][nc]` reads, and checking `!vis[nr][nc]` (followed immediately by `vis[nr][nc] = true` on enqueue) prevents duplicates.",
        optionExplanations: [
          "Reads `grid[nr][nc]` *before* checking bounds, causing out-of-bounds crashes, and omits `!vis`.",
          "Uses `<= R` and `<= C`, allowing invalid index `R` or `C`.",
          "Correct: bounds first (`0 ≤ nr < R`, `0 ≤ nc < C`), then `!vis` and wall check.",
          "Uses `> 0`, skipping row `0` and column `0` completely.",
        ],
      },
    },
  ],

  "dsa-graph-dijkstra": [
    {
      id: "su-dijk-1",
      title: "Greedy Edge Relaxation `dist[u] + w < dist[v]`",
      summary: [
        "- Initialize `dist[src] = 0`, all other `dist = +∞`. Repeatedly pick the **unsettled vertex `u` with smallest `dist[u]`**, settle it, and **relax** outgoing edges: `if (dist[u] + w < dist[v]) dist[v] = dist[u] + w`.",
        "- With **non-negative** weights, once `u` is popped as minimum, **no future path can ever be shorter** than `dist[u]`.",
        "- Trace `S→A(4), S→B(1), B→A(2), A→C(1)`: settle `S(0)` → `B=1, A=4`; settle `B(1)` → relax `B→A` (`1+2=3 < 4`) → `A=3`; settle `A(3)` → `C=4`.",
      ].join("\n"),
      keyTrap: "Dijkstra relaxes using **`dist[u] + w`** (cumulative distance from `src`), whereas Prim's MST compares only the **single edge weight `w`**!",
      mcq: {
        id: "su-dijk-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Run Dijkstra from **`S`** on directed graph `S→A(5), S→B(2), B→A(1), B→C(6), A→C(2)`. What are the final shortest distances `(A, B, C)`?",
        options: [
          "`(5, 2, 7)`",
          "`(3, 2, 5)`",
          "`(3, 2, 8)`",
          "`(4, 2, 5)`",
        ],
        correctOptionIndex: 1,
        answer: "`(3, 2, 5)`",
        explanation:
          "1. Settle `S(0)` → `A=5, B=2`.\n2. Settle `B(2)` → relax `B→A`: `2+1=3 < 5` (`A=3`); `B→C`: `2+6=8` (`C=8`).\n3. Settle `A(3)` → relax `A→C`: `3+2=5 < 8` (`C=5`).\n4. Settle `C(5)`.\nFinal: **`A=3, B=2, C=5`**.",
        optionExplanations: [
          "Misses relaxing `B→A` (uses direct edge `S→A=5` instead of `S→B→A=3`).",
          "Correct: `S→B=2`, `S→B→A=3`, `S→B→A→C=5`.",
          "Misses relaxing `A→C` (`3+2=5 < 8`).",
          "Arithmetic error on `dist[B] + w(B, A) = 2 + 1 = 3`.",
        ],
      },
    },
    {
      id: "su-dijk-2",
      title: "Why Non-Negative Weights Are Mandatory (Counterexample!)",
      summary: [
        "- Dijkstra's greedy finality relies on `w ≥ 0`: extending any path can **only keep or increase** its total cost.",
        "- **Counterexample**: directed graph `S→A(5), S→B(6), B→A(-3)` (NO negative cycle!).",
        "- Dijkstra settles `A(5)` first (since `5 < 6`), marks it done, then settles `B(6)` and **misses the true shortest path `S → B → A = 6 + (-3) = 3`**!",
      ].join("\n"),
      keyTrap: "Dijkstra fails on **negative edges even when NO negative cycle exists** — don't confuse this with 'only fails on negative cycles'!",
      mcq: {
        id: "su-dijk-q2",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On directed graph `S→A(4), S→B(7), B→A(-5)`, standard Dijkstra (marking popped vertices settled) runs from `S`. What distance does Dijkstra report for `A` vs the **true** shortest distance?",
        options: [
          "Dijkstra: `4`; True shortest: `2`",
          "Dijkstra: `2`; True shortest: `2`",
          "Dijkstra: `4`; True shortest: `-∞`",
          "Dijkstra: `7`; True shortest: `2`",
        ],
        correctOptionIndex: 0,
        answer: "Dijkstra: `4`; True shortest: `2`",
        explanation:
          "From `S(0)`, queue holds `(4, A)` and `(7, B)`. Dijkstra pops and permanently settles **`A = 4`**. Later `B = 7` sees edge `B→A(-5)` giving `7 + (-5) =` **`2`**, but `A` was already settled, so Dijkstra wrongly locks in `4`!",
        optionExplanations: [
          "Correct: greedy settlement locks `A = 4` before discovering `S→B→A = 2`.",
          "Standard Dijkstra with settled vertices does not reconsider `A` after popping `B`.",
          "There is no cycle in this graph, so true shortest distance is `2`, not `-∞`.",
          "Dijkstra pops smaller distance `A(4)` before `B(7)`.",
        ],
      },
    },
    {
      id: "su-dijk-3",
      title: "Binary-Heap PQ `O((V + E) log V)` & Lazy Stale-Entry Skip",
      summary: [
        "- Standard library heaps (Java `PriorityQueue`, C++ `priority_queue`, Python `heapq`) have **no `decreaseKey`**. Instead, push a fresh `(newDist, v)` entry on every relaxation.",
        "- When popping `(d, u)`, discard obsolete duplicates immediately with **`if (d > dist[u]) continue;`** (lazy deletion!).",
        "- At most `E` pushes → `O((V + E) log E) =` **`O((V + E) log V)`** because `E ≤ V² ⇒ log E ≤ 2 log V`.",
      ].join("\n"),
      keyTrap: "Omitting `if (d > dist[u]) continue;` does not break correctness (since stale `d` cannot improve neighbors), **but** re-scanning `u`'s edges on stale pops degrades dense-graph runtime!",
      mcq: {
        id: "su-dijk-q3",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "When implementing Dijkstra with a standard min-heap lacking `decreaseKey` (lazy duplicate pushes), what check must run **immediately after popping `(d, u)`**, and what is the resulting time complexity?",
        options: [
          "`if (d < dist[u]) continue;`; `O(V + E)`",
          "`if (d == dist[u]) break;`; `O(V log V)`",
          "`if (d > dist[u]) continue;`; `O((V + E) log V)`",
          "`if (u == 0) continue;`; `O(E²)`",
        ],
        correctOptionIndex: 2,
        answer: "`if (d > dist[u]) continue;`; `O((V + E) log V)`",
        explanation:
          "Whenever a shorter path to `u` overwrites `dist[u]`, older larger `(oldD, u)` pairs remain sitting in the heap. Checking `if (d > dist[u]) continue;` skips them in `O(1)` so each vertex's adjacency list runs only **once** → `O((V + E) log V)`.",
        optionExplanations: [
          "`d` can never be strictly less than `dist[u]` since `dist[u]` stores the minimum pushed so far.",
          "`break` would abort Dijkstra early on the very first settled vertex.",
          "Correct: skips stale entries in `O(1)` and guarantees `O((V + E) log V)`.",
          "Skips the source vertex itself, failing to start exploration.",
        ],
      },
    },
    {
      id: "su-dijk-4",
      title: "Array Implementation `O(V²)` Better for Dense Graphs",
      summary: [
        "- Without a heap: run `V` iterations; linearly scan `dist[0..V-1]` for the minimum unsettled vertex (`O(V²)` total), then relax its outgoing edges (`O(E)` total) → **`O(V² + E) = O(V²)`**.",
        "- On **dense graphs** (`E = Θ(V²)`): array Dijkstra **`O(V²)`** beats binary-heap Dijkstra **`O(V² log V)`**!",
        "- (Theoretical benchmark: Fibonacci heap achieves **`O(E + V log V)`**, matching `O(V²)` on dense graphs, though higher constant factors limit practical use.)",
      ].join("\n"),
      keyTrap: "Binary-heap Dijkstra is **NOT** always faster than array Dijkstra — on a nearly complete graph (`E ≈ V²`), the heap adds an extra `log V` factor!",
      mcq: {
        id: "su-dijk-q4",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On a **dense graph** with `E = Θ(V²)` and non-negative weights, rank the asymptotic worst-case times of **linear-array Dijkstra**, **binary-heap Dijkstra**, and **Fibonacci-heap Dijkstra**:",
        options: [
          "Binary heap `O(V²)`, Array `O(V² log V)`, Fibonacci `O(V log V)`",
          "Array `O(V log V)`, Binary heap `O(V²)`, Fibonacci `O(V²)`",
          "Binary heap `O(V²)` strictly beats both Array and Fibonacci",
          "Array `O(V²)` & Fibonacci `O(V²)` beat Binary heap `O(V² log V)`",
        ],
        correctOptionIndex: 3,
        answer: "Array `O(V²)` & Fibonacci `O(V²)` beat Binary heap `O(V² log V)`",
        explanation:
          "Substitute `E = V²`:\n- Array: `O(V²)`\n- Fibonacci heap: `O(E + V log V) = O(V² + V log V) = O(V²)`\n- Binary heap: `O((V + V²) log V) =` **`O(V² log V)`**.",
        optionExplanations: [
          "Swaps Array and Binary heap complexities and drops `E = V²` from Fibonacci.",
          "Linear-array Dijkstra cannot run in `O(V log V)`.",
          "Binary heap pays an extra `log V` factor per edge when `E = V²`.",
          "Correct: both Array and Fibonacci run in `O(V²)`, strictly faster asymptotically than binary heap's `O(V² log V)`.",
        ],
      },
    },
    {
      id: "su-dijk-5",
      title: "Shortest Path Reconstruction via `parent[]`",
      summary: [
        "- Initialize `parent[v] = -1` for all vertices. Every time relaxation succeeds (`dist[u] + w < dist[v]`), record **`parent[v] = u`** alongside `dist[v]`.",
        "- After Dijkstra finishes, start at `curr = target`, push `curr`, jump `curr = parent[curr]` until `-1`, then **reverse** the list.",
        "- Note: `parent[]` encodes a **Shortest-Path Tree (SPT)** rooted at `src` — NOT necessarily an MST!",
      ].join("\n"),
      keyTrap: "Don't store `parent[v]` outside the `if (dist[u] + w < dist[v])` block — overwriting `parent[v]` on a non-improving edge corrupts the shortest path!",
      mcq: {
        id: "su-dijk-q5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What does the `parent[]` array constructed by Dijkstra's algorithm represent (across all vertices reachable from `src`)?",
        options: [
          "A Shortest-Path Tree (SPT) rooted at `src`, minimizing cumulative distance from `src` to each vertex",
          "A Minimum Spanning Tree (MST) minimizing total graph edge weight",
          "A topological ordering of the graph",
          "A BFS level-order spanning tree minimizing edge count regardless of weights",
        ],
        correctOptionIndex: 0,
        answer: "A Shortest-Path Tree (SPT) rooted at `src`, minimizing cumulative distance from `src` to each vertex",
        explanation:
          "Every reachable node `v ≠ src` points to the predecessor on a minimum-cost path from `src`. Following `parent[]` back to `src` forms a tree minimizing individual root-to-node distances (which can differ completely from total MST weight).",
        optionExplanations: [
          "Correct: SPT minimizes `src → v` distance for every `v`, not sum of all tree edges.",
          "Example: triangle `S—A(5), S—B(5), A—B(2)`: SPT from `S` uses `(5, 5)` = `10`, while MST uses `(5, 2)` = `7`!",
          "Topological sort is a linear vertex ordering for DAGs.",
          "Minimizing edge count regardless of weights is BFS, not weighted Dijkstra.",
        ],
      },
    },
    {
      id: "su-dijk-6",
      title: "Negative Edges vs Negative-Weight Cycles",
      summary: [
        "- **Negative edge (no cycle)**: shortest path is **well-defined** — Dijkstra fails due to greedy finality, while **Bellman-Ford** (and DAG topo-relax) succeeds!",
        "- **Negative-weight cycle** (reachable from `src`): shortest path is **undefined (`-∞`)** because looping around the cycle lowers total cost forever.",
        "- Bonus trap: if someone omits the settled/`visited` guard in Dijkstra and re-pushes vertices, a negative cycle causes Dijkstra to **loop infinitely**!",
      ].join("\n"),
      keyTrap: "Removing `visited[]` does **NOT** 'fix' Dijkstra for general graphs — it turns negative cycles into infinite loops and worst-case negative-edge DAGs into **exponential** time!",
      mcq: {
        id: "su-dijk-q6",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A student removes the `visited` / settled check from Dijkstra so vertices can be re-queued whenever `dist[u] + w < dist[v]`. What happens if the input contains a **reachable negative-weight cycle**?",
        options: [
          "It terminates in `O((V + E) log V)` and reports the cycle",
          "It enters an **infinite loop**, repeatedly decreasing distances around the cycle forever",
          "It stops after exactly `V - 1` iterations automatically",
          "It returns the Minimum Spanning Tree instead",
        ],
        correctOptionIndex: 1,
        answer: "It enters an **infinite loop**, repeatedly decreasing distances around the cycle forever",
        explanation:
          "Every trip around a negative-weight cycle satisfies `dist[u] + w < dist[v]`, so nodes keep re-entering the priority queue with ever-more-negative distances indefinitely.",
        optionExplanations: [
          "Unmodified Dijkstra has no cycle detection counter.",
          "Correct: distances decrease forever with no termination condition.",
          "Only **Bellman-Ford** caps passes at `V - 1` and checks a `V`-th pass.",
          "Has nothing to do with MST.",
        ],
      },
    },
    {
      id: "su-dijk-7",
      title: "Bellman-Ford: `V - 1` Passes & `V`-th Pass Cycle Detection `O(VE)`",
      summary: [
        "- Any simple path in a `V`-vertex graph has at most **`V - 1` edges**. Relaxing **all `E` edges for `V - 1` full passes** finds all shortest paths in **`O(V × E)`** (negative edges allowed!).",
        "- **Negative-cycle detection**: run a **`V`-th pass** — if **any** edge with `dist[u] != +∞` still relaxes (`dist[u] + w < dist[v]`), a **reachable negative cycle** exists!",
        "- Early-exit optimization: stop early if an entire pass makes zero updates (still `O(VE)` worst case).",
      ].join("\n"),
      keyTrap: "Always guard relaxation with `if (dist[u] != INF)` — otherwise `INF + (-5) < INF` falsely treats an **unreachable** negative edge/cycle as valid!",
      mcq: {
        id: "su-dijk-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In Bellman-Ford on a directed graph with `V = 6` vertices and `E = 10` edges, how many relaxation passes guarantee shortest distances (when no negative cycle exists), which pass detects a reachable negative cycle, and what is the worst-case time?",
        options: [
          "`6` passes; `7`-th pass; `O(V + E)`",
          "`5` passes; `5`-th pass; `O(E log V)`",
          "`5` passes; `6`-th pass; `O(V × E)`",
          "`4` passes; `5`-th pass; `O(V³)`",
        ],
        correctOptionIndex: 2,
        answer: "`5` passes; `6`-th pass; `O(V × E)`",
        explanation:
          "With `V = 6`, every simple path has at most `V - 1 =` **`5` edges**, so `5` full passes over all `E = 10` edges suffice. Any improvement on the **`V = 6`-th pass** proves a negative-weight cycle is reachable. Time = `O(V × E)`.",
        optionExplanations: [
          "One extra pass beyond `V - 1`, and Bellman-Ford is `O(VE)`, not `O(V + E)`.",
          "Detection requires a separate `V`-th (`6`-th) pass after `V - 1` passes.",
          "Correct: `V - 1 = 5` relaxation passes, `V = 6`-th pass detects negative cycles, `O(VE)` time.",
          "`O(V³)` is Floyd-Warshall, and `4` passes misses a 5-edge shortest path.",
        ],
      },
    },
    {
      id: "su-dijk-8",
      title: "DAG Shortest Path `O(V + E)` via Topological Sort",
      summary: [
        "- In a **Directed Acyclic Graph (DAG)**, no cycles exist (hence **no negative cycles** either!).",
        "- Compute a **topological order** (`O(V + E)`), then iterate vertices `u` in topological order and relax each outgoing edge `(u, v, w)` **once**.",
        "- Runs in optimal **`O(V + E)`** — **faster than Dijkstra AND handles negative edge weights!**",
      ].join("\n"),
      keyTrap: "This `O(V + E)` single-pass algorithm **requires acyclicity** — if ANY cycle exists, topological ordering does not exist!",
      mcq: {
        id: "su-dijk-q8",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You need single-source shortest paths in a **DAG** (Directed Acyclic Graph) that contains **negative edge weights**. Which algorithm is **both correct AND asymptotically fastest**?",
        options: [
          "Topological sort + single-pass relaxation — `O(V + E)`",
          "Dijkstra with binary heap — `O((V + E) log V)`",
          "Bellman-Ford — `O(V × E)`",
          "BFS with FIFO queue — `O(V + E)`",
        ],
        correctOptionIndex: 0,
        answer: "Topological sort + single-pass relaxation — `O(V + E)`",
        explanation:
          "Every edge `(u, v)` goes forward in topological order, so when `u` is processed, `dist[u]` is already final — even with negative weights! Total time = **`O(V + E)`**, strictly beating Bellman-Ford (`O(VE)`).",
        optionExplanations: [
          "Correct: handles negative edges in linear `O(V + E)` time on any DAG.",
          "Dijkstra fails on negative edge weights even without cycles.",
          "Bellman-Ford is correct, but `O(VE)` is slower than `O(V + E)` on a DAG.",
          "BFS ignores edge weights completely.",
        ],
      },
    },
    {
      id: "su-dijk-9",
      title: "Floyd-Warshall `O(V³)` DP (`k` Outermost Loop)",
      summary: [
        "- **All-Pairs Shortest Paths (APSP)**: `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])` — tries routing `(i → j)` through intermediate vertex `k`.",
        "- Complexity: **`O(V³)` time**, **`O(V²)` space**; **handles negative edges**!",
        "- **Loop order trap**: intermediate vertex **`k` MUST be the outermost loop** (`for k → for i → for j`). Negative cycle exists iff **`dist[i][i] < 0`** for some `i`!",
      ].join("\n"),
      keyTrap: "Putting `k` as the innermost loop (`i, j, k`) breaks the DP optimal-substructure invariant — paths using multiple intermediate vertices are missed!",
      mcq: {
        id: "su-dijk-q9",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In **Floyd-Warshall** (`for k ... for i ... for j`), which loop placement is **mandatory**, and how is a **negative-weight cycle** detected after completion?",
        options: [
          "`i` outermost; check `dist[i][j] < 0` for any `i ≠ j`",
          "`j` outermost; check `dist[i][i] == 0`",
          "`k` innermost; check `dist[i][i] < 0`",
          "`k` outermost; check `dist[i][i] < 0` for any vertex `i`",
        ],
        correctOptionIndex: 3,
        answer: "`k` outermost; check `dist[i][i] < 0` for any vertex `i`",
        explanation:
          "Phase `k` builds shortest paths allowed to use intermediates `{0..k}` from finalized phase `k - 1`, so **`k` must be outermost**. Initially `dist[i][i] = 0`; if any diagonal entry drops **`< 0`**, a negative cycle passes through `i`.",
        optionExplanations: [
          "Having `dist[i][j] < 0` simply means a negative edge/path exists, NOT a cycle.",
          "`j` outermost breaks the phase invariant, and `== 0` means no negative cycle at `i`.",
          "Putting `k` innermost misses multi-hop updates across intermediate nodes.",
          "Correct: `k` outermost builds paths incrementally; `dist[i][i] < 0` flags a negative cycle.",
        ],
      },
    },
    {
      id: "su-dijk-10",
      title: "Choosing the Right Shortest-Path Algorithm",
      summary: [
        "- Unweighted → **BFS `O(V + E)`** · Weights `{0, 1}` → **0-1 BFS (Deque) `O(V + E)`**.",
        "- Non-negative weights → **Dijkstra**: sparse **`O((V + E) log V)`** (heap) or dense **`O(V²)`** (array).",
        "- Negative weights → **DAG**: **Topo + relax `O(V + E)`** · General graph: **Bellman-Ford `O(VE)`** · All-pairs (small `V ≤ ~500`): **Floyd-Warshall `O(V³)`**.",
      ].join("\n"),
      keyTrap: "Always match the algorithm to **ALL THREE** signals: (1) single-source vs all-pairs, (2) weight sign/values, (3) graph structure (DAG / dense / sparse).",
      mcq: {
        id: "su-dijk-q10",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You need **all-pairs** shortest paths on a directed graph with `V = 200` vertices and **some negative edges** (no negative cycles). Which algorithm is the cleanest standard choice?",
        options: [
          "Run Dijkstra from all `V` sources — `O(V(V + E) log V)`",
          "Floyd-Warshall — `O(V³)` (`~8 × 10^6` operations)",
          "Single-source BFS from vertex `0` — `O(V + E)`",
          "Kruskal's algorithm — `O(E log E)`",
        ],
        correctOptionIndex: 1,
        answer: "Floyd-Warshall — `O(V³)` (`~8 × 10^6` operations)",
        explanation:
          "With negative edges, Dijkstra is invalid. For small `V = 200`, `V³ = 8 × 10^6` runs easily in milliseconds, and Floyd-Warshall computes **all pairs** cleanly while handling negative edges.",
        optionExplanations: [
          "Dijkstra cannot handle negative edge weights.",
          "Correct: `V³ = 200³ = 8 × 10^6` is fast and handles negative edges + all pairs.",
          "BFS gives neither weighted distances nor all pairs.",
          "Kruskal computes an MST, not shortest paths.",
        ],
      },
    },
  ],

  "dsa-graph-mst": [
    {
      id: "su-mst-1",
      title: "Spanning Tree vs Minimum Spanning Tree (MST)",
      summary: [
        "- A **spanning tree** of a connected undirected graph `G = (V, E)` is a subgraph that is **connected, acyclic, and includes all `V` vertices** → **exact edge count = `V - 1`**.",
        "- Removing any 1 edge disconnects it; adding any 1 edge creates **exactly 1 cycle**.",
        "- A **Minimum Spanning Tree (MST)** minimizes the **total sum of edge weights** — distinct from Dijkstra's SPT, which minimizes individual path distances from one source!",
      ].join("\n"),
      keyTrap: "An MST does **NOT** guarantee the shortest path between any specific pair `(u, v)` — e.g., triangle `A—B(4), A—C(4), B—C(2)`: MST `{A—B(4), B—C(2)}` gives path `A→C = 6` > direct edge `4`!",
      mcq: {
        id: "su-mst-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A connected undirected weighted graph has `V = 8` vertices and `E = 20` edges. How many edges does its **Minimum Spanning Tree** contain, and what happens if one extra edge from `G` is added to it?",
        options: [
          "`8` edges; graph stays acyclic",
          "`7` edges; graph disconnects into 2 components",
          "`7` edges; adding any 1 extra edge creates exactly 1 cycle",
          "`20` edges; total weight is minimized",
        ],
        correctOptionIndex: 2,
        answer: "`7` edges; adding any 1 extra edge creates exactly 1 cycle",
        explanation:
          "Every spanning tree on `V` vertices has exactly **`V - 1 = 7` edges**. Because a tree is maximally acyclic (a unique path already connects every pair `(u, v)`), adding any 1 extra edge `(u, v)` closes **exactly 1 cycle**.",
        optionExplanations: [
          "A connected graph with `V = 8` vertices and `8` edges must contain a cycle (unicyclic).",
          "Removing (not adding) an edge disconnects a spanning tree.",
          "Correct: `V - 1 = 7` edges; any extra edge creates a unique fundamental cycle.",
          "Keeping all `20` edges leaves cycles and is not a tree.",
        ],
      },
    },
    {
      id: "su-mst-2",
      title: "Number of Spanning Trees in `K_n`: Cayley's Formula `n^{n-2}`",
      summary: [
        "- **Cayley's formula**: a **labeled complete graph `K_n`** (`n ≥ 2`) has exactly **`n^{n-2}`** distinct spanning trees.",
        "- Quick reference values: `K_2 → 2^0 = 1`, `K_3 → 3^1 = 3`, `K_4 → 4^2 = 16`, **`K_5 → 5^3 = 125`**.",
        "- (For arbitrary graphs, **Kirchhoff's Matrix-Tree Theorem** computes the exact count as any cofactor of the graph Laplacian `D - A`.)",
      ].join("\n"),
      keyTrap: "Do **not** confuse spanning trees of `K_n` (**`n^{n-2}`**) with edges of `K_n` (`n(n - 1)/2`) or labeled binary trees (Catalan!).",
      mcq: {
        id: "su-mst-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "By **Cayley's formula**, how many distinct labeled spanning trees exist in the complete graph **`K_5`** (`5` vertices, `10` edges)?",
        options: ["125", "16", "25", "625"],
        correctOptionIndex: 0,
        answer: "125",
        explanation:
          "Apply `n^{n-2}` with `n = 5`: `5^{5-2} = 5^3 =` **`125`** distinct spanning trees.",
        optionExplanations: [
          "Correct: `5^3 = 125`.",
          "`16 = 4^2` is for `K_4`, not `K_5`.",
          "`25 = 5^2` uses exponent `n - 3` instead of `n - 2`.",
          "`625 = 5^4` uses exponent `n - 1` instead of `n - 2`.",
        ],
      },
    },
    {
      id: "su-mst-3",
      title: "Cut Property & Cycle Property",
      summary: [
        "- **Cut Property** (proof backbone of Prim & Kruskal): for any partition `(S, V \\ S)`, a **minimum-weight edge crossing the cut** belongs to *some* MST (and is in **every** MST if strictly smallest).",
        "- **Cycle Property** (proof backbone of Reverse-Delete): for any cycle `C` in `G`, the **strictly heaviest edge on `C`** belongs to **NO** MST.",
        "- Trace on triangle `A—B(1), B—C(2), A—C(5)`: cut `({A}, {B, C})` picks min edge `A—B(1)`; cycle `A-B-C` forbids heaviest edge `A—C(5)`!",
      ].join("\n"),
      keyTrap: "A light edge inside a cycle is not guaranteed to enter the MST just because it is minimal in that cycle — it must be checked across a **cut** (or not be heaviest in *any* cycle).",
      mcq: {
        id: "su-mst-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a connected weighted undirected graph with **distinct edge weights**, edge `e` is the **heaviest edge on some cycle `C`**. Which statement is guaranteed true?",
        options: [
          "Edge `e` must belong to the MST if `C` has length `3`",
          "Edge `e` belongs to the MST only if it crosses a cut",
          "Edge `e` cannot be determined without running Floyd-Warshall",
          "Edge `e` does **NOT** belong to the MST (Cycle Property)",
        ],
        correctOptionIndex: 3,
        answer: "Edge `e` does **NOT** belong to the MST (Cycle Property)",
        explanation:
          "Suppose for contradiction an MST `T` contained `e`. Removing `e` splits `T` into two components; since `C \\ {e}` still connects `e`'s endpoints, some other edge `f ∈ C` (`w(f) < w(e)`) reconnects them with strictly lower total weight — contradiction!",
        optionExplanations: [
          "Triangle length `3` does not exempt the heaviest edge from exclusion.",
          "Crossing a cut helps only if `e` is the *lightest* edge across that cut, which is impossible since `C \\ {e}` offers lighter alternatives.",
          "Floyd-Warshall solves APSP, unrelated to MST cycle property.",
          "Correct: replacing `e` with a strictly lighter edge on `C` always improves any spanning tree containing `e`.",
        ],
      },
    },
    {
      id: "su-mst-4",
      title: "Unique MST Condition (Distinct Edge Weights)",
      summary: [
        "- **Sufficient condition**: if all edge weights in a connected undirected graph are **pairwise distinct**, the MST is **strictly unique** (every cut has a unique minimum crossing edge!).",
        "- **Converse trap**: equal edge weights do **NOT** guarantee multiple MSTs! Counterexample: triangle `A—B(1), B—C(1), A—C(5)` has duplicate weights `1, 1`, yet its MST `{A—B, B—C}` (cost `2`) is **UNIQUE**!",
        "- Multiple MSTs occur only when a **tie occurs at a decision cut / cycle maximum** (e.g., `A—B(1), B—C(5), A—C(5)` → 2 MSTs of cost `6`).",
      ].join("\n"),
      keyTrap: "Exams love testing the false converse: *'If two edges share the same weight, the graph has multiple MSTs'* — **FALSE**!",
      mcq: {
        id: "su-mst-q4",
        type: "Assertion-Reasoning",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "**Statement 1**: If all edge weights in a connected undirected graph are distinct, the MST is unique.\n**Statement 2**: If a connected undirected graph contains two edges of equal weight, it MUST have more than one MST.",
        options: [
          "Both Statement 1 and Statement 2 are true",
          "Statement 1 is true, Statement 2 is false",
          "Statement 1 is false, Statement 2 is true",
          "Both Statement 1 and Statement 2 are false",
        ],
        correctOptionIndex: 1,
        answer: "Statement 1 is true, Statement 2 is false",
        explanation:
          "Distinct weights guarantee a unique minimum edge across every cut (**S1 true**). Duplicate weights do NOT force multiple MSTs — counterexample: triangle `A—B(1), B—C(1), A—C(5)` has a **unique** MST `{A—B, B—C}` (**S2 false**).",
        optionExplanations: [
          "Statement 2 fails on triangle `A—B(1), B—C(1), A—C(5)` (unique MST).",
          "Correct: distinct weights are *sufficient* for uniqueness, not *necessary*.",
          "Distinct weights strictly guarantee MST uniqueness via the Cut Property.",
          "Statement 1 is a foundational MST theorem.",
        ],
      },
    },
    {
      id: "su-mst-5",
      title: "Prim's Algorithm (Grow 1 Component, `O(E log V)`)",
      summary: [
        "- Starts at any single vertex and **grows ONE connected tree** by repeatedly adding the **cheapest single edge `(u, v)`** connecting a visited vertex `u` to an unvisited vertex `v`.",
        "- Key difference vs Dijkstra: heap prioritizes **`w(u, v)`** (edge weight alone), NOT `dist[u] + w(u, v)`.",
        "- Complexity: **`O(E log V)`** (binary heap), **`O(V²)`** (array — best for dense!), **`O(E + V log V)`** (Fibonacci heap).",
      ].join("\n"),
      keyTrap: "Prim's requires a **connected** graph to produce a single MST; on a disconnected graph it covers only the start vertex's component unless looped over all vertices.",
      mcq: {
        id: "su-mst-q5",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Run **Prim's algorithm** starting at `A` on connected graph `A—B(2), A—C(4), B—C(1), B—D(5), C—D(3)`. What is the exact **order of edges added** and total MST weight?",
        options: [
          "`A—B(2), A—C(4), C—D(3)`; weight `9`",
          "`A—B(2), B—C(1), B—D(5)`; weight `8`",
          "`A—B(2), B—C(1), C—D(3)`; weight `6`",
          "`B—C(1), A—B(2), C—D(3)`; weight `6`",
        ],
        correctOptionIndex: 2,
        answer: "`A—B(2), B—C(1), C—D(3)`; weight `6`",
        explanation:
          "Start at `{A}`:\n1. Crossing `{A—B(2), A—C(4)}` → pick **`A—B(2)`** (`{A, B}`).\n2. Crossing `{A—C(4), B—C(1), B—D(5)}` → pick **`B—C(1)`** (`{A, B, C}`).\n3. Crossing `{B—D(5), C—D(3)}` → pick **`C—D(3)`** (`{A, B, C, D}`).\nTotal weight = `2 + 1 + 3 =` **`6`**.",
        optionExplanations: [
          "Picked `A—C(4)` instead of cheaper crossing edge `B—C(1)`.",
          "Picked `B—D(5)` instead of cheaper crossing edge `C—D(3)`.",
          "Correct: grows `{A} → {A,B} → {A,B,C} → {A,B,C,D}` with total cost `6`.",
          "Starting at `A`, edge `B—C(1)` is not crossing `{A}` yet — that order is **Kruskal's**, not Prim's from `A`!",
        ],
      },
    },
    {
      id: "su-mst-6",
      title: "Kruskal's Algorithm (Sort Edges + Skip Cycles, `O(E log E)`)",
      summary: [
        "- **Edge-centric**: sort all `E` edges by non-decreasing weight (`O(E log E)`).",
        "- Scan edges in sorted order: if endpoints `u, v` belong to **different components** (`find(u) != find(v)`), **add `(u, v)`** and `union(u, v)`; otherwise **skip** (would form a cycle!). Stop at **`V - 1`** edges.",
        "- Builds a **forest** that merges into one tree — total time **`O(E log E)`** (`≡ O(E log V)` since `E ≤ V²`).",
      ].join("\n"),
      keyTrap: "Do **NOT** confuse edge selection order: **Prim's** always stays a single connected tree; **Kruskal's** picks globally lightest edges and merges disconnected sub-trees.",
      mcq: {
        id: "su-mst-q6",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Edges sorted by weight are: `B—C(1), A—B(2), C—D(3), A—C(4), B—D(5)`. Using **Kruskal's algorithm** (`V = 4`), which edge is the **first skipped** due to cycle detection, and how many total edges are added?",
        options: [
          "`C—D(3)`; `3` edges added",
          "`B—D(5)`; `4` edges added",
          "`A—C(4)`; `4` edges added",
          "`A—C(4)`; `3` edges added",
        ],
        correctOptionIndex: 3,
        answer: "`A—C(4)`; `3` edges added",
        explanation:
          "1. `B—C(1)`: `{B,C}` ✓\n2. `A—B(2)`: `{A,B,C}` ✓\n3. `C—D(3)`: `{A,B,C,D}` ✓ (**`V - 1 = 3` edges**, MST complete!)\n4. If checking next edge `A—C(4)`, `find(A) == find(C)` → **skipped** (closes cycle `A—B—C`).",
        optionExplanations: [
          "`D` is still disconnected when `C—D(3)` arrives, so it is added, not skipped.",
          "Kruskal stops at `V - 1 = 3` edges, and `A—C(4)` precedes `B—D(5)`.",
          "A 4-vertex MST has `V - 1 = 3` edges, not `4`.",
          "Correct: `A—C(4)` connects already-merged `{A,B,C}`, and MST holds `3` edges.",
        ],
      },
    },
    {
      id: "su-mst-7",
      title: "DSU: Union by Rank/Size + Path Compression (`O(α(V))`)",
      summary: [
        "- **Disjoint Set Union (Union-Find)** powers Kruskal's cycle check in nearly constant time via **two optimizations**:",
        "- **(1) Path compression**: during `find(x)`, flatten the tree by setting `parent[x] = find(parent[x])`. **(2) Union by rank/size**: attach the shorter/smaller tree's root beneath the taller/larger root.",
        "- Combined amortized cost per `find` / `union`: **`O(α(V))`** (inverse Ackermann function, `≤ 4` for all practical `V ≤ 10^{80}`!).",
      ].join("\n"),
      keyTrap: "Using **only** union by rank gives `O(log V)` per op; using **both** union by rank AND path compression gives **`O(α(V))`** (NOT `O(1)` strictly, though effectively constant).",
      mcq: {
        id: "su-mst-q7",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the **amortized** time complexity per `find()` / `union()` operation in a Disjoint Set Union (DSU) using **BOTH** path compression AND union by rank/size?",
        options: [
          "`O(α(V))` (inverse Ackermann function, effectively constant)",
          "`O(log V)`",
          "`O(V)`",
          "`O(√V)`",
        ],
        correctOptionIndex: 0,
        answer: "`O(α(V))` (inverse Ackermann function, effectively constant)",
        explanation:
          "Tarjan proved that combining **path compression** with **union by rank (or size)** bounds `m` operations on `V` elements to `O(m × α(V))`, where `α(V) ≤ 4` for every conceivable input size.",
        optionExplanations: [
          "Correct: `O(α(V))` amortized per operation.",
          "`O(log V)` holds with union-by-rank *alone* (without path compression).",
          "`O(V)` occurs only with naive DSU (neither optimization).",
          "No `√V` bound applies to Union-Find.",
        ],
      },
    },
    {
      id: "su-mst-8",
      title: "Prim vs Kruskal: Dense vs Sparse Choice",
      summary: [
        "- **Sparse graph** (`E ≈ V`) or **edges already sorted / edge-list input**: **Kruskal's** (`O(E log E)` + DSU) is clean, fast, and naturally produces a **Minimum Spanning Forest** if disconnected.",
        "- **Dense graph** (`E ≈ V²`): **Prim's with linear array** runs in **`O(V²)`**, beating Kruskal's `O(E log E) = O(V² log V)`!",
        "- Both produce the **exact same MST weight** on any connected undirected graph.",
      ].join("\n"),
      keyTrap: "Don't compare Kruskal against **binary-heap** Prim on a dense graph (`E = V²`) — both are `O(V² log V)`; it's **array** Prim (`O(V²)`) that wins dense graphs!",
      mcq: {
        id: "su-mst-q8",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For a **dense** connected graph (`V = 2,000, E ≈ 2 × 10^6`, adjacency matrix), which MST implementation achieves the **best asymptotic worst-case time**?",
        options: [
          "Kruskal's with DSU — `O(E log E)`",
          "Prim's with binary heap — `O(E log V)`",
          "Prim's with linear array — `O(V²)`",
          "Kruskal's without sorting — `O(V²)`",
        ],
        correctOptionIndex: 2,
        answer: "Prim's with linear array — `O(V²)`",
        explanation:
          "When `E = Θ(V²)`, linear-array Prim runs in **`O(V²)`**, avoiding the `log V` sorting/heap overhead paid by Kruskal's (`O(V² log V)`) and binary-heap Prim (`O(V² log V)`).",
        optionExplanations: [
          "Sorting `Θ(V²)` edges costs `O(V² log V)`.",
          "Binary heap pushes/extracts scale to `O(V² log V)` on dense graphs.",
          "Correct: array Prim achieves optimal `O(V²)` directly on the adjacency matrix.",
          "Kruskal's algorithm requires sorted edges to satisfy the Cut Property.",
        ],
      },
    },
    {
      id: "su-mst-9",
      title: "Maximum Spanning Tree (Negate Weights / Reverse Sort)",
      summary: [
        "- Unlike Dijkstra, **both Prim's and Kruskal's work cleanly on negative edge weights** (MST has no greedy-finality conflict with negative weights or negative cycles because trees have no cycles!).",
        "- To compute a **Maximum Spanning Tree**: either **sort edges descending** in Kruskal's, OR **negate all weights (`-w`)** and run standard Prim's / Kruskal's!",
        "- Trace on triangle `A—B(3), B—C(5), A—C(2)`: descending Kruskal picks **`B—C(5)`** and **`A—B(3)`** → max weight **`8`**.",
      ].join("\n"),
      keyTrap: "Claiming 'Kruskal/Prim fail on negative edge weights' is **FALSE** — that restriction belongs strictly to **Dijkstra's shortest path**, NOT MST!",
      mcq: {
        id: "su-mst-q9",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A connected undirected graph has **some negative edge weights**, and you want its **Maximum Spanning Tree**. Which statement is correct?",
        options: [
          "Prim and Kruskal fail on negative weights, so shift every weight by `+M` first",
          "Only Prim works; Kruskal fails on negative edges",
          "Adding `+M` to every edge weight preserves MSTs only if graph is complete",
          "Negate every edge weight (`-w`) and run standard Prim or Kruskal (or sort descending in Kruskal) — both handle negative weights cleanly",
        ],
        correctOptionIndex: 3,
        answer: "Negate every edge weight (`-w`) and run standard Prim or Kruskal (or sort descending in Kruskal) — both handle negative weights cleanly",
        explanation:
          "Every spanning tree contains the exact same number of edges (`V - 1`), and trees contain zero cycles. Thus both Prim and Kruskal handle negative weights natively, and minimizing `∑(-w)` is mathematically identical to maximizing `∑w`.",
        optionExplanations: [
          "Neither Prim nor Kruskal fails on negative weights (adding `+M` is harmless too because every spanning tree has exactly `V - 1` edges!).",
          "Kruskal works identically on negative, zero, and positive weights.",
          "Shifting every edge by `+M` shifts *every* spanning tree by the same `(V - 1) × M`, so it preserves MSTs on **any** connected graph.",
          "Correct: negating weights (or sorting descending in Kruskal) finds the exact Maximum Spanning Tree.",
        ],
      },
    },
    {
      id: "su-mst-10",
      title: "Connected Components, Bridges & SCC Quick Distinction",
      summary: [
        "- **Connected Components** (undirected): maximal subsets where every pair has a path (`O(V + E)` via BFS / DFS / DSU).",
        "- **Bridge (cut-edge)** (undirected): a single edge whose removal **increases the number of connected components** (Tarjan `low[v] > disc[u]` in `O(V + E)`; every edge of a tree is a bridge!).",
        "- **SCC (Strongly Connected Component)** (**directed**): maximal subset where every vertex reaches every other vertex in **both directions** (Kosaraju / Tarjan in `O(V + E)`).",
      ].join("\n"),
      keyTrap: "Don't confuse **Bridges** (undirected cut-edges, strictly `low[v] > disc[u]`) with **Articulation Points** (cut-vertices, `low[v] >= disc[u]` for non-root!) or **SCCs** (directed graphs only!).",
      mcq: {
        id: "su-mst-q10",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In **Tarjan's `O(V + E)` DFS algorithm** on an undirected graph, which condition confirms tree edge `(u, v)` (`u` is parent of `v`) is a **Bridge (cut-edge)** — and which graph type defines **SCCs**?",
        options: [
          "`low[v] >= disc[u]`; undirected graphs",
          "`low[v] > disc[u]`; **directed** graphs",
          "`low[v] == disc[u]`; **directed** graphs",
          "`low[v] < disc[u]`; undirected graphs",
        ],
        correctOptionIndex: 1,
        answer: "`low[v] > disc[u]`; **directed** graphs",
        explanation:
          "Edge `(u, v)` is a bridge iff **no back-edge** from `v`'s subtree reaches `u` **or any ancestor of `u`**, which is strictly **`low[v] > disc[u]`** (`>=` allows reaching `u` itself, leaving `u` intact as an articulation point only). **SCCs** apply strictly to **directed** graphs.",
        optionExplanations: [
          "`low[v] >= disc[u]` detects *articulation points* (non-root cut-vertices), not bridges — and SCCs are directed.",
          "Correct: strict `low[v] > disc[u]` guarantees zero alternate paths around `(u, v)`, and SCCs apply to directed graphs.",
          "`low[v] == disc[u]` means a back-edge reaches `u`, forming a cycle that protects `(u, v)` from being a bridge.",
          "`low[v] < disc[u]` means `v`'s subtree connects strictly above `u`, so `(u, v)` lies on a cycle and is NOT a bridge.",
        ],
      },
    },
  ],
};
