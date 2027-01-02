import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_DSA_1: Record<string, McqUpgrade> = {
  "qr-arr-intro-1": {
    options: [
      "So the compiler can compress adjacent elements into a single machine word",
      "So every element has the same byte stride w, enabling O(1) address calculation via Base + i * w",
      "Because CPU registers can only store pointers to identically typed objects",
      "So garbage collectors can traverse the array without storing a length header",
    ],
    correctOptionIndex: 1,
  },
  "qr-arr-intro-2": {
    options: [
      "8",
      "16",
      "5",
      "20",
    ],
    correctOptionIndex: 3,
  },
  "qr-arr-decl-1": {
    options: [
      "{7, 0, 0, 0}",
      "{7, 7, 7, 7}",
      "{7, garbage, garbage, garbage}",
      "Compile error because fewer than 4 initializers are provided",
    ],
    correctOptionIndex: 0,
  },
  "qr-arr-decl-2": {
    options: [
      "[true, true, true]",
      "[null, null, null]",
      "[false, false, false]",
      "Uninitialized memory until each index is assigned",
    ],
    correctOptionIndex: 2,
  },
  "qr-arr-mem-1": {
    options: [
      "552",
      "548",
      "544",
      "512",
    ],
    correctOptionIndex: 1,
  },
  "qr-arr-mem-2": {
    options: [
      "Compile error: array index cannot precede the array name",
      "20",
      "40",
      "30",
    ],
    correctOptionIndex: 3,
  },
  "qr-arr-trav-1": {
    options: [
      "Infinite loop due to unsigned integer underflow",
      "Off-by-one error that skips printing 0",
      "Compile error because size_t cannot use the -- operator",
      "Out-of-bounds crash when i reaches -1 on the first pass",
    ],
    correctOptionIndex: 0,
  },
  "qr-arr-trav-2": {
    options: [
      "Arrays perform fewer loop condition checks than linked lists",
      "Arrays skip memory bounds checks at the hardware level",
      "Spatial locality and hardware cache prefetching",
      "Linked list nodes cannot be stored in L1 or L2 CPU caches",
    ],
    correctOptionIndex: 2,
  },
  "qr-arr-ins-1": {
    options: [
      "7 shifts",
      "8 shifts",
      "9 shifts",
      "10 shifts",
    ],
    correctOptionIndex: 1,
  },
  "qr-arr-ins-2": {
    options: [
      "The array becomes sorted in descending order",
      "Only the last element is lost; earlier elements shift correctly",
      "Nothing goes wrong because compilers buffer array writes",
      "Data loss: every element from pos + 1 onward gets overwritten with arr[pos]",
    ],
    correctOptionIndex: 3,
  },
  "qr-arr-del-1": {
    options: [
      "n - 1 shifts",
      "n shifts",
      "n - 2 shifts",
      "1 shift",
    ],
    correctOptionIndex: 0,
  },
  "qr-arr-del-2": {
    options: [
      "Shift elements right from 0 to k - 1 and increment the base pointer",
      "Set arr[k] = 0 and leave n unchanged",
      "Overwrite arr[k] = arr[n - 1] and decrement n",
      "Mark arr[k] as null and run a background compaction pass",
    ],
    correctOptionIndex: 2,
  },
  "qr-arr-search-1": {
    options: [
      "Sort + Binary Search, because Binary Search takes O(log n)",
      "Linear Search (O(n) vs O(n log n))",
      "Both have identical O(n) total time complexity",
      "Sort + Binary Search, because 10,000 is large enough to beat Linear Search",
    ],
    correctOptionIndex: 1,
  },
  "qr-arr-search-2": {
    options: [
      "n - 1 comparisons",
      "n + 1 comparisons",
      "floor(log2(n)) comparisons",
      "n comparisons (when target is at index n - 1 or not present)",
    ],
    correctOptionIndex: 3,
  },
  "qr-arr-upd-1": {
    options: [
      "Array: O(1) via base + index; Linked List: O(k) to walk pointers to node k",
      "Array: O(k) to shift elements; Linked List: O(1) via direct node index",
      "Both are O(1) when the element count n is known",
      "Array: O(1); Linked List: O(log k) using pointer skipping",
    ],
    correctOptionIndex: 0,
  },
  "qr-arr-upd-2": {
    options: [
      "Whenever the array contains negative integers",
      "Whenever the array uses 1-based indexing instead of 0-based",
      "When you must search by value first, or re-establish sorted order after modifying an element",
      "Whenever the new value has more digits than the previous value",
    ],
    correctOptionIndex: 2,
  },
  "qr-arr-2d-1": {
    options: [
      "2260",
      "2212",
      "2216",
      "2412",
    ],
    correctOptionIndex: 1,
  },
  "qr-arr-2d-2": {
    options: [
      "C++ compilers automatically parallelize outer loops over i",
      "Column indices are multiplied before row indices in CPU registers",
      "M[i][j] skips pointer arithmetic when j is the outer loop",
      "C++ uses Row-Major layout, so incrementing j reads adjacent bytes within the same CPU cache line",
    ],
    correctOptionIndex: 3,
  },
  "qr-arr-multi-1": {
    options: [
      "27",
      "28",
      "22",
      "32",
    ],
    correctOptionIndex: 0,
  },
  "qr-arr-multi-2": {
    options: [
      "A 1D array eliminates the need to multiply indices by element size",
      "JVM and C++ compilers forbid more than two dimensions on the stack",
      "To avoid multiple pointer indirections and scattered heap allocations per sub-array",
      "Flattened 1D arrays automatically stay sorted during updates",
    ],
    correctOptionIndex: 2,
  },
  "qr-arr-dyn-1": {
    options: [
      "They are automatically updated to point to the new buffer",
      "They are invalidated (dangling pointers)",
      "They remain valid as long as capacity doubles",
      "Only pointers to the last element are invalidated",
    ],
    correctOptionIndex: 1,
  },
  "qr-arr-dyn-2": {
    options: [
      "It shrinks each element to fewer bytes inside the vector",
      "It makes random indexing faster than O(1)",
      "It skips constructor calls for all future push_back operations",
      "It pre-allocates capacity 1000 once, eliminating all intermediate O(n) reallocations and copies",
    ],
    correctOptionIndex: 3,
  },
  "qr-arr-res-1": {
    options: [
      "Theta(n^2)",
      "Theta(n)",
      "Theta(n log n)",
      "Theta(n * sqrt(n))",
    ],
    correctOptionIndex: 0,
  },
  "qr-arr-res-2": {
    options: [
      "When size drops to capacity / 2 (50%)",
      "When size drops to capacity - 1",
      "When size drops to capacity / 4 (25%)",
      "When size drops to 0 (completely empty)",
    ],
    correctOptionIndex: 2,
  },
  "qr-arr-rot-1": {
    options: [
      "Reverse [0..4], reverse [0..1], then reverse [2..4] -> [40, 50, 10, 20, 30]",
      "Reverse [0..1], reverse [2..4], then reverse [0..4] -> [30, 40, 50, 10, 20]",
      "Reverse [0..2], reverse [3..4], then reverse [0..4] -> [40, 50, 10, 20, 30]",
      "Reverse [0..1], reverse [2..4], then reverse [1..3] -> [20, 40, 50, 10, 30]",
    ],
    correctOptionIndex: 1,
  },
  "qr-arr-rot-2": {
    options: [
      "To convert a left rotation into a right rotation automatically",
      "To ensure n is a power of two before reversing",
      "To reduce the rotation algorithm from O(n) to O(log n)",
      "To handle k >= n safely without out-of-bounds indices",
    ],
    correctOptionIndex: 3,
  },
  "qr-arr-pref-1": {
    options: [
      "pref[R + 1] - pref[L]",
      "pref[R] - pref[L]",
      "pref[R + 1] - pref[L + 1]",
      "pref[R] - pref[L - 1]",
    ],
    correctOptionIndex: 0,
  },
  "qr-arr-pref-2": {
    options: [
      "When elements are negative; replace it with a Sliding Window",
      "When the array is unsorted; replace it with Binary Search",
      "When updates and queries are interleaved; use a Fenwick Tree (BIT) or Segment Tree for O(log n) both",
      "When queries overlap; replace it with a Hash Map of all pairs",
    ],
    correctOptionIndex: 2,
  },
  "qr-arr-diff-1": {
    options: [
      "diff[L] += val and diff[R] -= val",
      "diff[L] += val and diff[R + 1] -= val",
      "diff[L - 1] += val and diff[R + 1] -= val",
      "diff[L + 1] += val and diff[R] -= val",
    ],
    correctOptionIndex: 1,
  },
  "qr-arr-diff-2": {
    options: [
      "Difference arrays cannot store negative update values",
      "Difference arrays take O(n) time per range update",
      "Difference arrays require O(n^2) memory for overlapping ranges",
      "Reading a single updated value requires summing diff[0..i] in O(n); a Fenwick Tree over diff handles both in O(log n)",
    ],
    correctOptionIndex: 3,
  },
  "qr-arr-kad-1": {
    options: [
      "-4",
      "0",
      "-10",
      "-21",
    ],
    correctOptionIndex: 0,
  },
  "qr-arr-kad-2": {
    options: [
      "Whenever nums[i] < 0",
      "Whenever curr > nums[i]",
      "Whenever curr < 0 (equivalently nums[i] > curr + nums[i])",
      "Whenever nums[i] is smaller than best",
    ],
    correctOptionIndex: 2,
  },
  "qr-arr-tp-1": {
    options: [
      "Sorted -> Hash Map (O(n) time, O(n) space); Unsorted -> Two Pointers (O(n) time, O(1) space)",
      "Sorted -> Two Pointers (O(n) time, O(1) space); Unsorted -> Hash Map (O(n) time, O(n) space)",
      "Both require a Hash Map for O(n) time complexity",
      "Sorted -> Two Pointers (O(log n) time, O(1) space); Unsorted -> Hash Map (O(n) time, O(n) space)",
    ],
    correctOptionIndex: 1,
  },
  "qr-arr-tp-2": {
    options: [
      "To avoid an infinite loop when arr[l] + arr[r] equals the target",
      "Because the middle element is never part of any valid sum",
      "To prevent l from moving past index n / 2",
      "Because a pair requires two distinct indices; l == r would add the same element twice",
    ],
    correctOptionIndex: 3,
  },
  "qr-arr-sw-1": {
    options: [
      "r - l + 1",
      "r - l",
      "r - l - 1",
      "r + l - 1",
    ],
    correctOptionIndex: 0,
  },
  "qr-arr-sw-2": {
    options: [
      "Because the total array sum exceeds 4",
      "Because sliding windows only work on sorted arrays",
      "Because of negative -2: shrinking l past -2 increases the sum instead of decreasing it, breaking monotonicity",
      "Because r cannot advance past a negative element without overflowing",
    ],
    correctOptionIndex: 2,
  },
  "qr-arr-sub-1": {
    options: [
      "10 subarrays and 16 subsequences",
      "10 subarrays and 15 subsequences",
      "16 subarrays and 10 subsequences",
      "10 subarrays and 24 subsequences",
    ],
    correctOptionIndex: 1,
  },
  "qr-arr-sub-2": {
    options: [
      "A subarray only (not a subsequence)",
      "Both a subarray and a subsequence",
      "Neither a subarray nor a subsequence",
      "A subsequence only (not a subarray)",
    ],
    correctOptionIndex: 3,
  },
  "qr-arr-vs-ll-1": {
    options: [
      "Finding the middle node takes O(n) sequential pointer hops at each step",
      "Linked list nodes cannot be compared with < or >",
      "Binary search must copy the linked list into a stack on every call",
      "Pointer dereferencing is asymptotically slower than array indexing",
    ],
    correctOptionIndex: 0,
  },
  "qr-arr-vs-ll-2": {
    options: [
      "Linked List: O(1); Array: O(n)",
      "Linked List: O(log n); Array: O(n)",
      "Both are O(n) worst-case",
      "Linked List: O(n); Array: O(1) amortized",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-intro-1": {
    options: [
      "Linked lists only support pointer arithmetic on 32-bit systems",
      "Nodes are scattered in non-contiguous heap memory, so address arithmetic (Base + i * w) does not apply",
      "Each node stores a variable-length array instead of a scalar value",
      "Linked lists lack a head pointer to serve as the base address",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-intro-2": {
    options: [
      "Memory leak because delete only frees the first node",
      "Infinite loop because head is never modified",
      "Double-free error on the last node",
      "Use-after-free undefined behavior",
    ],
    correctOptionIndex: 3,
  },
  "qr-ll-node-1": {
    options: [
      "A type cannot contain an instance of itself by value because its size would be infinite",
      "C++ structs cannot mix primitive and struct fields",
      "The field name next is a reserved keyword in C++",
      "Self-referential types require inheritance instead of composition",
    ],
    correctOptionIndex: 0,
  },
  "qr-ll-node-2": {
    options: [
      "C++ adds a hidden 4-byte reference count to every struct",
      "Every heap allocation reserves 4 bytes for the next pointer's type tag",
      "4 bytes of alignment padding are inserted after int data so Node* next is 8-byte aligned",
      "The int type expands to 8 bytes on all 64-bit platforms",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-ht-1": {
    options: [
      "Yes — both insertEnd and deleteEnd become O(1)",
      "No — insertEnd becomes O(1), but deleteEnd remains O(n)",
      "No — deleteEnd becomes O(1), but insertEnd remains O(n)",
      "No — both remain O(n) without a size counter",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-ht-2": {
    options: [
      "The list is empty",
      "The list contains a cycle at the head",
      "The list has at least 2 nodes with equal values",
      "The list contains exactly 1 node",
    ],
    correctOptionIndex: 3,
  },
  "qr-ll-sll-1": {
    options: [
      "Copy p.next.data into p.data, then set p.next = p.next.next (and free old p.next)",
      "Set p = p.next directly and free the old p",
      "Walk backwards using p.prev to relink the predecessor",
      "It is impossible in O(1); deleting any node always requires scanning from head",
    ],
    correctOptionIndex: 0,
  },
  "qr-ll-sll-2": {
    options: [
      "When you frequently delete arbitrary nodes given only a node pointer",
      "When you need O(1) deleteEnd and reverse iteration",
      "When you only need forward traversal or head/tail queue ops and want minimal memory per node",
      "When you need O(1) random access by index",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-ib-1": {
    options: [
      "1 -> 2 -> 3 -> null",
      "3 -> 2 -> 1 -> null",
      "3 -> 1 -> 2 -> null",
      "1 -> 3 -> 2 -> null",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-ib-2": {
    options: [
      "The new node is inserted at the tail instead of the head",
      "Compile error due to circular assignment",
      "Nothing goes wrong; Java and C++ reorder pointer assignments automatically",
      "Memory leak of the old list and infinite self-cycle (newNode.next points to newNode)",
    ],
    correctOptionIndex: 3,
  },
  "qr-ll-ie-1": {
    options: [
      "O(n^2)",
      "O(n)",
      "O(n log n)",
      "O(1)",
    ],
    correctOptionIndex: 0,
  },
  "qr-ll-ie-2": {
    options: [
      "Infinite loop because curr never reaches null",
      "Memory leak because the previous tail is lost",
      "NullPointerException / Segfault: when the loop exits, curr is null, so curr.next dereferences null",
      "The new node n overwrites head instead of attaching to the tail",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-ip-1": {
    options: [
      "pos hops",
      "pos - 1 hops",
      "pos + 1 hops",
      "1 hop regardless of pos",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-ip-2": {
    options: [
      "It reduces insertion time from O(n) to O(1)",
      "It prevents null values from being stored in nodes",
      "It allows jumping directly to index pos without traversing",
      "pos == 0 now has a valid predecessor (dummy), eliminating the separate head-update branch",
    ],
    correctOptionIndex: 3,
  },
  "qr-ll-db-1": {
    options: [
      "head becomes null, while tail still points to the deleted/stale node (broken invariant / dangling pointer)",
      "tail automatically becomes null when head is set to null",
      "head and tail both point to the new dummy node",
      "The next insertBegin still works cleanly without any error",
    ],
    correctOptionIndex: 0,
  },
  "qr-ll-db-2": {
    options: [
      "Array: O(1) by moving base; Singly Linked List: O(n) to update links",
      "Both are O(n) worst-case",
      "Array: O(n) due to n - 1 left shifts; Singly Linked List: O(1) via head = head.next",
      "Array: O(n); Singly Linked List: O(n) unless a tail pointer exists",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-de-1": {
    options: [
      "To avoid deleting the head node twice in a 2-node list",
      "On a 1-node list, head.next is null, so curr.next.next would dereference null and crash",
      "To keep the loop from running in O(n^2) time",
      "Because head.next is uninitialized when the list has 3 or more nodes",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-de-2": {
    options: [
      "Singly Linked List with both head and tail pointers",
      "Circular Singly Linked List with a tail pointer",
      "Unrolled Singly Linked List without prev pointers",
      "Doubly Linked List (with a tail pointer), or a Dynamic Array (pop_back)",
    ],
    correctOptionIndex: 3,
  },
  "qr-ll-dv-1": {
    options: [
      "The second 6 is skipped and survives ([6, 10])",
      "Both 6s are deleted properly ([10])",
      "A NullPointerException is thrown on the second 6",
      "An infinite loop occurs at the head",
    ],
    correctOptionIndex: 0,
  },
  "qr-ll-dv-2": {
    options: [
      "C++ automatically promotes stack structs to the heap when referenced",
      "Local variables in functions returning pointers stay alive until program exit",
      "dummy itself is not returned — only dummy.next (the heap pointer to the real first node) is returned",
      "The compiler replaces dummy with nullptr at optimization level -O2",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-src-1": {
    options: [
      "Both use O(1) auxiliary space thanks to tail-call elimination in all languages",
      "Recursive: O(n) call stack; Iterative: O(1) auxiliary space",
      "Recursive: O(log n) call stack; Iterative: O(1) auxiliary space",
      "Recursive: O(1) auxiliary space; Iterative: O(n) stack space",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-src-2": {
    options: [
      "Circular Doubly Linked List",
      "Unrolled Singly Linked List",
      "Self-organizing Move-to-Front List",
      "A Skip List",
    ],
    correctOptionIndex: 3,
  },
  "qr-ll-rev-1": {
    options: [
      "A 2-node cycle forms between the old head and the second node",
      "The entire reversed list becomes null",
      "The last node of the original list is dropped",
      "Stack overflow occurs on lists of length 2 or more",
    ],
    correctOptionIndex: 0,
  },
  "qr-ll-rev-2": {
    options: [
      "curr",
      "next",
      "prev",
      "head",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-mid-1": {
    options: [
      "2 with fast = head; 3 with fast = head.next",
      "3 with fast = head; 2 with fast = head.next",
      "3 in both cases",
      "2 in both cases",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-mid-2": {
    options: [
      "It skips node 20 and loops indefinitely",
      "It returns 20 instead of 10 due to integer division",
      "fast.next is evaluated before checking fast == null, which only fails on odd-length lists",
      "After step 1, fast becomes null, and evaluating fast.next first throws NullPointerException",
    ],
    correctOptionIndex: 3,
  },
  "qr-ll-dc-1": {
    options: [
      "It reports a false positive cycle because value 1 repeats across two distinct acyclic nodes",
      "It misses real cycles whenever node values are unique",
      "HashSet cannot store primitive int values in Java",
      "It enters an infinite loop before checking the second node",
    ],
    correctOptionIndex: 0,
  },
  "qr-ll-dc-2": {
    options: [
      "O(log n) time instead of O(n)",
      "It works even when nodes cannot be traversed via next pointers",
      "O(1) auxiliary space instead of O(n)",
      "It detects cycles without ever traversing the non-cycle prefix",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-floyd-1": {
    options: [
      "fast resets to head every time it passes slow",
      "Their relative speed is 2 - 1 = 1 node per step, so the gap between them shrinks by exactly 1 each iteration",
      "All linked list cycles have even length",
      "slow pauses for one step whenever fast is one node behind",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-floyd-2": {
    options: [
      "Because fast moves backward toward head after the collision",
      "Because the meeting point is always halfway around the cycle",
      "Because the cycle length C always divides the head-to-entry distance L evenly",
      "Because distance from head to entry L satisfies L = -d (mod C), so walking L steps from meeting offset d lands at entry",
    ],
    correctOptionIndex: 3,
  },
  "qr-ll-rc-1": {
    options: [
      "They meet at 1 (head); running while (slow.next != fast.next) stops immediately at 1 and sets 1.next = null, losing 2 and 3",
      "They meet at 3; the loop terminates cleanly and removes only the back-edge 3 -> 1",
      "They meet at 2; running while (slow.next != fast.next) sets 2.next = null, losing 3",
      "They never meet because the cycle starts at head",
    ],
    correctOptionIndex: 0,
  },
  "qr-ll-rc-2": {
    options: [
      "Set head.next = null before starting Phase 2",
      "Decrement fast by one step after Phase 1 finishes",
      "First find the cycle entry node via while (slow != fast), then walk p = entry until p.next == entry and set p.next = null",
      "Run Floyd's algorithm a second time with speed 3 instead of speed 2",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-dll-1": {
    options: [
      "Singly linked lists cannot store key-value pairs in a node",
      "Moving an arbitrary cache node to the front on access requires deleting it in O(1) using node.prev",
      "Hash maps can only reference doubly linked list nodes",
      "Evicting from the head is O(n) in a singly linked list",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-dll-2": {
    options: [
      "2 pointers",
      "3 pointers",
      "6 pointers",
      "4 pointers: n.prev = A, n.next = B, A.next = n, and B.prev = n",
    ],
    correctOptionIndex: 3,
  },
  "qr-ll-cll-1": {
    options: [
      "With tail, both tail and head (tail.next) are accessible in O(1), making both insertBegin and insertEnd O(1)",
      "With tail, deleting the last node becomes O(1) without a prev pointer",
      "With head, insertBegin is O(n) because the list has no null terminator",
      "tail uses half as much memory as head",
    ],
    correctOptionIndex: 0,
  },
  "qr-ll-cll-2": {
    options: [
      "It prints every node in the list exactly once",
      "It loops infinitely printing every node repeatedly",
      "Nothing is printed (0 iterations)",
      "It prints all nodes except head",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-cdll-1": {
    options: [
      "Inserting at the front (pushFront)",
      "Deleting the last node (popBack)",
      "Searching for a value (search)",
      "Reading the first element (front)",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-cdll-2": {
    options: [
      "O(n) time to locate the tail of the first list",
      "O(n + m) time to copy all nodes into a new ring",
      "O(log(n + m)) time",
      "O(1) time (just 4 pointer reassignments)",
    ],
    correctOptionIndex: 3,
  },
  "qr-ll-mrg-1": {
    options: [
      "Linked lists rewire next pointers among existing nodes; arrays must copy elements into a contiguous output buffer",
      "Arrays cannot be merged in a single linear pass",
      "Linked list nodes are immutable, so no temporary variables are needed",
      "Arrays require O(n + m) recursion stack space even iteratively",
    ],
    correctOptionIndex: 0,
  },
  "qr-ll-mrg-2": {
    options: [
      "O(n + m) comparisons",
      "O(max(n, m)) comparisons",
      "O(min(n, m)) = 3 comparisons",
      "O(log(n + m)) comparisons",
    ],
    correctOptionIndex: 2,
  },
  "qr-ll-int-1": {
    options: [
      "Both pointers immediately stop at index 0 and return null",
      "Infinite loop",
      "It returns node 1 even though the lists are disjoint",
      "It correctly terminates after n + m steps with null",
    ],
    correctOptionIndex: 1,
  },
  "qr-ll-int-2": {
    options: [
      "Because two lists cannot share heap memory addresses",
      "Because diverging would create a cycle back to head",
      "Because intersection detection algorithms assume equal lengths",
      "Each node has only one next pointer, so once two lists share a node, all subsequent nodes are identical",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-stack-intro-1": {
    options: [
      "To enforce single-end access at TOP, preserving predictable nested state transitions and O(1) boundary guarantees",
      "Because underlying arrays cannot compute Base + i * w for stacks",
      "Because stacks encrypt elements below TOP for security",
      "Because arbitrary indexing is mathematically impossible on LIFO sequences",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-stack-intro-2": {
    options: [
      "java.util.Vector",
      "java.util.PriorityQueue",
      "ArrayDeque via the Deque interface",
      "java.util.HashSet",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-stack-lifo-1": {
    options: [
      "Yes — push 1,2,3,4 then pop 4, 2, 3, 1",
      "No",
      "Yes — if pop is called between pushes 2 and 3",
      "Only if the stack has dynamic capacity",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-lifo-2": {
    options: [
      "Last-In, First-Out; each element is touched once (n operations = O(n))",
      "Low-Index, First-Out; each element is pushed once and popped twice (3n operations = O(n))",
      "Last-In, First-Out; each element is shifted on pop (O(n^2) operations)",
      "Last-In, First-Out; each element is pushed once and popped once (2n operations = O(n))",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-stack-ops-1": {
    options: [
      "peek() returns the top element without changing the stack, whereas pop() removes it and decrements TOP",
      "peek() runs in O(n) while pop() runs in O(1)",
      "peek() removes the bottom element while pop() removes the top element",
      "peek() throws no error on empty stacks while pop() returns null",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-stack-ops-2": {
    options: [
      "top elements",
      "N - top elements",
      "top + 1 elements",
      "top - 1 elements",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-stack-push-1": {
    options: [
      "x is safely stored at arr[0] and top becomes 0",
      "Undefined behavior / out-of-bounds write at arr[-1]",
      "x is stored at arr[N - 1] due to wraparound",
      "The first push is silently ignored and top becomes 0",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-push-2": {
    options: [
      "At the tail of the linked list",
      "At the middle node of the linked list",
      "At the position immediately after tail",
      "At the head of the linked list, not at the tail",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-stack-pop-1": {
    options: [
      "Leaving the popped object reference in arr[top] prevents GC from reclaiming it; fix it by assigning arr[top] = null when popping",
      "Failing to shrink the array by 1 slot on every pop; fix it by reallocating immediately",
      "Leaving an integer copy in a CPU register; fix it by resetting top to 0",
      "Keeping the stack object alive after pop returns null; fix it by invoking System.exit()",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-stack-pop-2": {
    options: [
      "arr[2] becomes 0, top is 1, and x is 30",
      "arr[2] becomes 20, top is 1, and x is 20",
      "30 still resides in arr[2], while top is 1 and x is 30",
      "30 still resides in arr[2], while top is 2 and x is 20",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-stack-peek-1": {
    options: [
      "12, 8, 5, empty error",
      "12, 12, 12, 8",
      "5, 5, 5, 8",
      "12, 12, 8, 8",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-peek-2": {
    options: [
      "It returns 0 or default-constructed T()",
      "It throws std::out_of_range automatically",
      "It returns std::nullopt",
      "Undefined behavior (typically segmentation fault or garbage read)",
    ],
    correctOptionIndex: 3,
  },
  "qr-dsa-stack-empty-1": {
    options: [
      "At the end of the string, isEmpty() returns false because one '(' remains unclosed on the stack",
      "isEmpty() triggers a compile error when unmatched '(' characters remain",
      "isEmpty() returns true as soon as the second '(' is pushed",
      "isEmpty() pops the extra '(' and repairs the string automatically",
    ],
    correctOptionIndex: 0,
  },
  "qr-dsa-stack-empty-2": {
    options: [
      "head.next == nullptr in linked list; top == 0 in array stack",
      "head == tail in linked list; top == N - 1 in array stack",
      "head == nullptr (or size == 0) in linked list; top == -1 in array stack",
      "head == nullptr in linked list; top == N in array stack",
    ],
    correctOptionIndex: 2,
  },
  "qr-dsa-stack-full-1": {
    options: [
      "top == N",
      "top == N - 1",
      "top == N + 1",
      "top == 0",
    ],
    correctOptionIndex: 1,
  },
  "qr-dsa-stack-full-2": {
    options: [
      "C++ forbids member functions whose name begins with is",
      "std::stack always runs on an infinite heap allocation",
      "Checking capacity on std::stack would take O(n) time",
      "By default it wraps std::deque (or std::vector), which dynamically allocates more memory instead of having a fixed static capacity",
    ],
    correctOptionIndex: 3,
  },
};
