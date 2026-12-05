import type { DSAModuleMeta } from "@/types/dsa";

// Exact 19-module, topic-grouped DSA roadmap starting directly from Sorting through Maths.
export const DSA_MODULES: DSAModuleMeta[] = [
  {
    "order": 1,
    "slug": "sorting",
    "title": "Sorting",
    "description": "Comparison and recursive sorting algorithms from Selection, Bubble, and Insertion Sort to Merge and Quick Sort.",
    "icon": "\ud83d\udd00",
    "color": "#3b82f6",
    "topics": [
      {
        "id": "sorting--algorithms",
        "rawSlug": "algorithms",
        "title": "Algorithms",
        "order": 1,
        "moduleSlug": "sorting",
        "problemIds": [
          "selection-sort",
          "bubble-sort",
          "insertion-sorting",
          "merge-sorting",
          "quick-sorting",
          "recursive-bubble-sort",
          "recursive-insertion-sort"
        ]
      }
    ]
  },
  {
    "order": 2,
    "slug": "arrays",
    "title": "Arrays",
    "description": "Array traversals, two-pointer partitioning, subarrays, Kadane's algorithm, matrix transforms, and hard array FAQs.",
    "icon": "\ud83e\uddf1",
    "color": "#6366f1",
    "topics": [
      {
        "id": "arrays--fundamentals",
        "rawSlug": "fundamentals",
        "title": "Fundamentals",
        "order": 1,
        "moduleSlug": "arrays",
        "problemIds": [
          "linear-search",
          "largest-element",
          "second-largest-element",
          "maximum-consecutive-ones",
          "left-rotate-array-by-one",
          "left-rotate-array"
        ]
      },
      {
        "id": "arrays--logic-building",
        "rawSlug": "logic-building",
        "title": "Logic Building",
        "order": 2,
        "moduleSlug": "arrays",
        "problemIds": [
          "move-zeros-to-end",
          "remove-duplicates-from-sorted-array",
          "find-missing-number",
          "union-of-two-sorted-arrays",
          "intersection-of-two-sorted-arrays"
        ]
      },
      {
        "id": "arrays--faqs-medium",
        "rawSlug": "faqs-medium",
        "title": "FAQs(Medium)",
        "order": 3,
        "moduleSlug": "arrays",
        "problemIds": [
          "majority-element-i",
          "leaders-in-an-array",
          "rearrange-array-elements-by-sign",
          "print-the-matrix-in-spiral-manner",
          "pascals-triangle-i",
          "pascals-triangle-ii",
          "pascals-triangle-iii",
          "rotate-matrix-by-90-degrees",
          "set-matrix-zeroes",
          "two-sum",
          "3-sum",
          "4-sum",
          "sort-an-array-of-0's-1's-and-2's",
          "kadane's-algorithm",
          "next-permutation"
        ]
      },
      {
        "id": "arrays--faqs-hard",
        "rawSlug": "faqs-hard",
        "title": "FAQs(Hard)",
        "order": 4,
        "moduleSlug": "arrays",
        "problemIds": [
          "majority-element-ii",
          "find-the-repeating-and-missing-number",
          "count-inversions",
          "reverse-pairs",
          "maximum-product-subarray-in-an-array",
          "merge-two-sorted-arrays-without-extra-space"
        ]
      }
    ]
  },
  {
    "order": 3,
    "slug": "hashing",
    "title": "Hashing",
    "description": "Frequency counting, prefix-sum hash maps, longest consecutive sequences, and subarray counting optimizations.",
    "icon": "#\ufe0f\u20e3",
    "color": "#8b5cf6",
    "topics": [
      {
        "id": "hashing--faqs",
        "rawSlug": "faqs",
        "title": "FAQs",
        "order": 1,
        "moduleSlug": "hashing",
        "problemIds": [
          "longest-consecutive-sequence-in-an-array",
          "longest-subarray-with-sum-k",
          "largest-subarray-with-sum-0",
          "count-subarrays-with-given-sum",
          "count-subarrays-with-given-xor-k"
        ]
      }
    ]
  },
  {
    "order": 4,
    "slug": "binary-search",
    "title": "Binary Search",
    "description": "Classic lower/upper bounds, rotated arrays, binary search on answer space, minimize-max problems, and 2D matrix search.",
    "icon": "\ud83c\udfaf",
    "color": "#06b6d4",
    "topics": [
      {
        "id": "binary-search--fundamentals",
        "rawSlug": "fundamentals",
        "title": "Fundamentals",
        "order": 1,
        "moduleSlug": "binary-search",
        "problemIds": [
          "search-x-in-sorted-array",
          "lower-bound-",
          "upper-bound"
        ]
      },
      {
        "id": "binary-search--logic-building",
        "rawSlug": "logic-building",
        "title": "Logic Building",
        "order": 2,
        "moduleSlug": "binary-search",
        "problemIds": [
          "search-insert-position",
          "floor-and-ceil-in-sorted-array",
          "first-and-last-occurrence",
          "search-in-rotated-sorted-array-i",
          "search-in-rotated-sorted-array-2",
          "find-minimum-in-rotated-sorted-array",
          "find-out-how-many-times-the-array-is-rotated",
          "single-element-in-sorted-array",
          "count-occurrences-in-a-sorted-array"
        ]
      },
      {
        "id": "binary-search--on-answers",
        "rawSlug": "on-answers",
        "title": "On answers",
        "order": 3,
        "moduleSlug": "binary-search",
        "problemIds": [
          "find-square-root-of-a-number",
          "find-nth-root-of-a-number",
          "find-the-smallest-divisor",
          "koko-eating-bananas",
          "minimum-days-to-make-m-bouquets",
          "capacity-to-ship-packages-within-d-days",
          "kth-missing-positive-number",
          "painters-partition"
        ]
      },
      {
        "id": "binary-search--faqs",
        "rawSlug": "faqs",
        "title": "FAQs",
        "order": 4,
        "moduleSlug": "binary-search",
        "problemIds": [
          "aggressive-cows",
          "book-allocation-problem",
          "find-peak-element",
          "median-of-2-sorted-arrays",
          "kth-element-of-2-sorted-arrays",
          "minimise-max-distance-to-gas-stations",
          "split-array---largest-sum"
        ]
      },
      {
        "id": "binary-search--2d-arrays",
        "rawSlug": "2d-arrays",
        "title": "2D Arrays",
        "order": 5,
        "moduleSlug": "binary-search",
        "problemIds": [
          "find-row-with-maximum-1's",
          "search-in-a-2d-matrix",
          "search-in-2d-matrix-ii",
          "find-peak-element-ii",
          "matrix-median"
        ]
      }
    ]
  },
  {
    "order": 5,
    "slug": "strings-basic-and-medium",
    "title": "Strings (Basic and Medium)",
    "description": "Parenthesis depth/validity, string isomorphism, rotation checks, sorting by frequency, and substring counting.",
    "icon": "\ud83d\udd24",
    "color": "#ec4899",
    "topics": [
      {
        "id": "strings-basic-and-medium--parentheses",
        "rawSlug": "parentheses",
        "title": "Parentheses",
        "order": 1,
        "moduleSlug": "strings-basic-and-medium",
        "problemIds": [
          "remove-outermost-parentheses",
          "maximum-nesting-depth-of-the-parentheses"
        ]
      },
      {
        "id": "strings-basic-and-medium--string-conversions",
        "rawSlug": "string-conversions",
        "title": "String Conversions",
        "order": 2,
        "moduleSlug": "strings-basic-and-medium",
        "problemIds": [
          "roman-to-integer",
          "string-to-integer-atoi"
        ]
      },
      {
        "id": "strings-basic-and-medium--substring-problems",
        "rawSlug": "substring-problems",
        "title": "Substring Problems",
        "order": 3,
        "moduleSlug": "strings-basic-and-medium",
        "problemIds": [
          "count-number-of-substring",
          "longest-palindromic-substring",
          "sum-of-beauty-of-all-substrings"
        ]
      }
    ]
  },
  {
    "order": 6,
    "slug": "recursion",
    "title": "Recursion",
    "description": "Recursive power/sort/reverse, subsequence generation, combination sums, subsets, and classic backtracking problems.",
    "icon": "\ud83d\udd01",
    "color": "#f59e0b",
    "topics": [
      {
        "id": "recursion--implementation-problems",
        "rawSlug": "implementation-problems",
        "title": "Implementation Problems",
        "order": 1,
        "moduleSlug": "recursion",
        "problemIds": [
          "pow(x,n)",
          "generate-parentheses",
          "power-set",
          "count-good-numbers",
          "reverse-a-stack"
        ]
      },
      {
        "id": "recursion--subsequence-pattern-problems",
        "rawSlug": "subsequence-pattern-problems",
        "title": "Subsequence Pattern Problems",
        "order": 2,
        "moduleSlug": "recursion",
        "problemIds": [
          "check-if-there-exists-a-subsequence-with-sum-k",
          "count-all-subsequences-with-sum-k",
          "generate-binary-strings-without-consecutive-1s"
        ]
      },
      {
        "id": "recursion--faqs-medium",
        "rawSlug": "faqs-medium",
        "title": "FAQs (Medium)",
        "order": 3,
        "moduleSlug": "recursion",
        "problemIds": [
          "combination-sum",
          "combination-sum-ii",
          "subsets-i",
          "subsets-ii",
          "combination-sum-iii"
        ]
      },
      {
        "id": "recursion--hard",
        "rawSlug": "hard",
        "title": "Hard",
        "order": 4,
        "moduleSlug": "recursion",
        "problemIds": [
          "letter-combinations-of-a-phone-number"
        ]
      },
      {
        "id": "recursion--faqs-hard",
        "rawSlug": "faqs-hard",
        "title": "FAQs (Hard)",
        "order": 5,
        "moduleSlug": "recursion",
        "problemIds": [
          "palindrome-partitioning",
          "word-search",
          "n-queen",
          "rat-in-a-maze",
          "m-coloring-problem",
          "sudoko-solver",
          "expression-add-operators"
        ]
      }
    ]
  },
  {
    "order": 7,
    "slug": "linked-list",
    "title": "Linked-List",
    "description": "Singly and doubly linked list fundamentals, slow-fast pointers, cycle detection, reversals, merging, and LRU-style flattening.",
    "icon": "\ud83d\udd17",
    "color": "#14b8a6",
    "topics": [
      {
        "id": "linked-list--fundamentals-single-ll",
        "rawSlug": "fundamentals-single-ll",
        "title": "Fundamentals (Single LL)",
        "order": 1,
        "moduleSlug": "linked-list",
        "problemIds": [
          "traversal-in-linked-list",
          "deletion-of-the-head-of-ll",
          "deletion-of-the-tail-of-ll",
          "deletion-of-the-kth-element-of-ll",
          "delete-the-element-with-value-x",
          "insertion-at-the-head-of-ll",
          "insertion-at-the-tail-of-ll",
          "insertion-at-the-kth-position-of-ll",
          "insertion-before-the-value-x-in-ll",
          "find-the-length-of-the-linked-list",
          "search-in-linked-list"
        ]
      },
      {
        "id": "linked-list--fundamentals-doubly-ll",
        "rawSlug": "fundamentals-doubly-ll",
        "title": "Fundamentals (Doubly LL)",
        "order": 2,
        "moduleSlug": "linked-list",
        "problemIds": [
          "convert-array-to-dll",
          "delete-tail-of-dll",
          "delete-kth-element-of-dll",
          "removing-given-node-in-dll",
          "insert-node-before-head-in-dll",
          "insert-node-before-tail-in-dll",
          "insert-node-before-kth-node-in-dll",
          "insert-before-given-node-in-dll",
          "delete-head-of-dll",
          "reverse-a-doubly-linked-list"
        ]
      },
      {
        "id": "linked-list--logic-building",
        "rawSlug": "logic-building",
        "title": "Logic Building",
        "order": 3,
        "moduleSlug": "linked-list",
        "problemIds": [
          "add-two-numbers-in-ll",
          "segregate-odd-and-even-nodes-in-ll",
          "sort-a-ll-of-0's-1's-and-2's",
          "remove-nth-node-from-the-back-of-the-ll",
          "reverse-a-ll"
        ]
      },
      {
        "id": "linked-list--faqs--medium",
        "rawSlug": "faqs--medium",
        "title": "FAQs (Medium)",
        "order": 4,
        "moduleSlug": "linked-list",
        "problemIds": [
          "add-one-to-a-number-represented-by-ll",
          "find-middle-of-linked-list",
          "delete-the-middle-node-in-ll",
          "check-if-ll-is-palindrome-or-not",
          "find-the-intersection-point-of-y-ll",
          "detect-a-loop-in-ll",
          "find-the-starting-point-in-ll",
          "length-of-loop-in-ll"
        ]
      },
      {
        "id": "linked-list--faqs--hard",
        "rawSlug": "faqs--hard",
        "title": "FAQs (Hard)",
        "order": 5,
        "moduleSlug": "linked-list",
        "problemIds": [
          "reverse-ll-in-group-of-given-size-k",
          "rotate-a-ll",
          "merge-sorted-lists-",
          "flattening-of-ll",
          "sort-ll",
          "clone-a-ll-with-random-and-next-pointer"
        ]
      },
      {
        "id": "linked-list--faqs--dll",
        "rawSlug": "faqs--dll",
        "title": "FAQS (DLL)",
        "order": 6,
        "moduleSlug": "linked-list",
        "problemIds": [
          "delete-all-occurrences-of-a-key-in-dll",
          "remove-duplicated-from-sorted-dll",
          "find-pairs-with-given-sum-in-doubly-linked-list"
        ]
      }
    ]
  },
  {
    "order": 8,
    "slug": "bit-manipulation",
    "title": "Bit Manipulation",
    "description": "Bitwise tricks, power-of-two checks, XOR properties, bitmask subsets, and single-number variants.",
    "icon": "\u26a1",
    "color": "#eab308",
    "topics": [
      {
        "id": "bit-manipulation--bit-fundamentals",
        "rawSlug": "bit-fundamentals",
        "title": "Bit Fundamentals",
        "order": 1,
        "moduleSlug": "bit-manipulation",
        "problemIds": [
          "check-if-the-i-th-bit-is-set-or-not",
          "check-if-a-number-is-odd-or-not",
          "check-if-a-number-is-power-of-2-or-not",
          "count-the-number-of-set-bits",
          "set-the-rightmost-unset-bit",
          "swap-two-numbers"
        ]
      },
      {
        "id": "bit-manipulation--problems",
        "rawSlug": "problems",
        "title": "Problems",
        "order": 2,
        "moduleSlug": "bit-manipulation",
        "problemIds": [
          "minimum-bit-flips-to-convert-number",
          "single-number---i",
          "single-number---ii",
          "single-number---iii",
          "divide-two-numbers-without-multiplication-and-division",
          "power-set-bit-manipulation",
          "xor-of-numbers-in-a-given-range"
        ]
      }
    ]
  },
  {
    "order": 9,
    "slug": "greedy-algorithms",
    "title": "Greedy Algorithms",
    "description": "Activity/interval scheduling, cookie assignment, fractional knapsack, jump games, platforms, and gas/candy optimization.",
    "icon": "\ud83d\udcb0",
    "color": "#22c55e",
    "topics": [
      {
        "id": "greedy-algorithms--easy",
        "rawSlug": "easy",
        "title": "Easy",
        "order": 1,
        "moduleSlug": "greedy-algorithms",
        "problemIds": [
          "assign-cookies",
          "lemonade-change",
          "fractional-knapsack",
          "jump-game---i"
        ]
      },
      {
        "id": "greedy-algorithms--scheduling-and-interval-problems",
        "rawSlug": "scheduling-and-interval-problems",
        "title": "Scheduling and Interval Problems",
        "order": 2,
        "moduleSlug": "greedy-algorithms",
        "problemIds": [
          "shortest-job-first",
          "job-sequencing-problem",
          "n-meetings-in-one-room",
          "non-overlapping-intervals",
          "insert-interval",
          "merge-intervals",
          "minimum-number-of-platforms-required-for-a-railway"
        ]
      },
      {
        "id": "greedy-algorithms--hard",
        "rawSlug": "hard",
        "title": "Hard",
        "order": 3,
        "moduleSlug": "greedy-algorithms",
        "problemIds": [
          "valid-paranthesis-checker",
          "candy",
          "jump-game-ii"
        ]
      }
    ]
  },
  {
    "order": 10,
    "slug": "sliding-window-and-2-pointer",
    "title": "Sliding Window / 2 Pointer",
    "description": "Fixed and variable sliding windows, at-most-K counting tricks, minimum window substrings, and fruit/character windows.",
    "icon": "\ud83e\ude9f",
    "color": "#0ea5e9",
    "topics": [
      {
        "id": "sliding-window-and-2-pointer--constant-window",
        "rawSlug": "constant-window",
        "title": "Constant Window",
        "order": 1,
        "moduleSlug": "sliding-window-and-2-pointer",
        "problemIds": [
          "maximum-points-you-can-obtain-from-cards-"
        ]
      },
      {
        "id": "sliding-window-and-2-pointer--longest-and-smallest-window-problems",
        "rawSlug": "longest-and-smallest-window-problems",
        "title": "Longest and Smallest Window Problems",
        "order": 2,
        "moduleSlug": "sliding-window-and-2-pointer",
        "problemIds": [
          "longest-substring-without-repeating-characters",
          "max-consecutive-ones-iii",
          "fruit-into-baskets",
          "longest-substring-with-at-most-k-distinct-characters",
          "longest-repeating-character-replacement",
          "minimum-window-substring-",
          "minimum-window-subsequence"
        ]
      },
      {
        "id": "sliding-window-and-2-pointer--counting-subarrays-and-substrings-problems",
        "rawSlug": "counting-subarrays-and-substrings-problems",
        "title": "Counting Subarrays / Substrings Problems",
        "order": 3,
        "moduleSlug": "sliding-window-and-2-pointer",
        "problemIds": [
          "number-of-substrings-containing-all-three-characters",
          "binary-subarrays-with-sum",
          "count-number-of-nice-subarrays",
          "subarrays-with-k-different-integers"
        ]
      }
    ]
  },
  {
    "order": 11,
    "slug": "stack-and-queues",
    "title": "Stack / Queues",
    "description": "Array/queue/stack implementations, infix-prefix-postfix conversions, monotonic stack NGE/histogram patterns, and LRU/LFU caches.",
    "icon": "\ud83e\udd5e",
    "color": "#f97316",
    "topics": [
      {
        "id": "stack-and-queues--implementation",
        "rawSlug": "implementation",
        "title": "Implementation",
        "order": 1,
        "moduleSlug": "stack-and-queues",
        "problemIds": [
          "implement-stack-using-arrays",
          "implement-queue-using-arrays",
          "implement-stack-using-queue",
          "implement-queue-using-stack",
          "implement-stack-using-linkedlist",
          "implement-queue-using-linkedlist",
          "balanced-paranthesis"
        ]
      },
      {
        "id": "stack-and-queues--expression-conversions",
        "rawSlug": "expression-conversions",
        "title": "Prefix, Infix and Postfix Conversions",
        "order": 2,
        "moduleSlug": "stack-and-queues",
        "problemIds": [
          "infix-to-postfix-conversion",
          "infix-to-prefix-conversion",
          "prefix-to-infix-conversion",
          "prefix-to-postfix-conversion",
          "postfix-to-infix-conversion",
          "postfix-to-prefix-conversion"
        ]
      },
      {
        "id": "stack-and-queues--monotonic-stack",
        "rawSlug": "monotonic-stack",
        "title": "Monotonic Stack",
        "order": 3,
        "moduleSlug": "stack-and-queues",
        "problemIds": [
          "next-greater-element",
          "next-greater-element---2",
          "asteroid-collision",
          "sum-of-subarray-minimums",
          "sum-of-subarray-ranges",
          "remove-k-digits",
          "next-smaller-element"
        ]
      },
      {
        "id": "stack-and-queues--faqs",
        "rawSlug": "faqs",
        "title": "FAQs",
        "order": 4,
        "moduleSlug": "stack-and-queues",
        "problemIds": [
          "implement-min-stack",
          "sliding-window-maximum",
          "trapping-rainwater",
          "largest-rectangle-in-a-histogram",
          "maximum-rectangles",
          "stock-span-problem",
          "celebrity-problem",
          "lru-cache",
          "lfu-cache",
          "number-of-greater-elements-to-the-right"
        ]
      }
    ]
  },
  {
    "order": 12,
    "slug": "binary-trees",
    "title": "Binary Trees",
    "description": "Recursive & iterative DFS/BFS traversals, tree diameter/balance, vertical/boundary views, LCA, tree construction, and Morris traversal.",
    "icon": "\ud83c\udf33",
    "color": "#16a34a",
    "topics": [
      {
        "id": "binary-trees--theory-and-traversals",
        "rawSlug": "theory-and-traversals",
        "title": "Theory/Traversals",
        "order": 1,
        "moduleSlug": "binary-trees",
        "problemIds": [
          "inorder-traversal",
          "preorder-traversal",
          "postorder-traversal",
          "level-order-traversal",
          "pre,-post,-inorder-in-one-traversal"
        ]
      },
      {
        "id": "binary-trees--medium-problems",
        "rawSlug": "medium-problems",
        "title": "Medium Problems",
        "order": 2,
        "moduleSlug": "binary-trees",
        "problemIds": [
          "maximum-depth-in-bt",
          "check-if-two-trees-are-identical-or-not",
          "check-for-balanced-binary-tree",
          "diameter-of-binary-tree",
          "maximum-path-sum-",
          "check-for-symmetrical-bts",
          "children-sum-property-in-binary-tree"
        ]
      },
      {
        "id": "binary-trees--faqs",
        "rawSlug": "faqs",
        "title": "FAQs",
        "order": 3,
        "moduleSlug": "binary-trees",
        "problemIds": [
          "zig-zag-or-spiral-traversal",
          "boundary-traversal",
          "vertical-order-traversal",
          "top-view-of-bt",
          "bottom-view-of-bt",
          "right-left-view-of-bt",
          "print-root-to-leaf-path-in-bt",
          "lca-in-bt",
          "maximum-width-of-bt",
          "print-all-nodes-at-a-distance-of-k-in-bt",
          "minimum-time-taken-to-burn-the-bt-from-a-given-node",
          "count-total-nodes-in-a-complete-bt",
          "flatten-binary-tree-to-linked-list"
        ]
      },
      {
        "id": "binary-trees--construction-problems",
        "rawSlug": "construction-problems",
        "title": "Construction Problems",
        "order": 4,
        "moduleSlug": "binary-trees",
        "problemIds": [
          "requirements-needed-to-construct-a-unique-bt",
          "construct-a-bt-from-preorder-and-inorder",
          "construct-a-bt-from-postorder-and-inorder",
          "serialize-and-de-serialize-bt"
        ]
      },
      {
        "id": "binary-trees--traversal-in-constant-space",
        "rawSlug": "traversal-in-constant-space",
        "title": "Traversal in Constant Space",
        "order": 5,
        "moduleSlug": "binary-trees",
        "problemIds": [
          "morris-inorder-traversal-",
          "morris-preorder-traversal-"
        ]
      }
    ]
  },
  {
    "order": 13,
    "slug": "binary-search-trees",
    "title": "Binary Search Trees",
    "description": "BST search/floor/ceil, validation, kth smallest, LCA in BST, iterator, two-sum in BST, and recovering swapped nodes.",
    "icon": "\ud83c\udf32",
    "color": "#15803d",
    "topics": [
      {
        "id": "binary-search-trees--theory-and-basics",
        "rawSlug": "theory-and-basics",
        "title": "Theory and Basics",
        "order": 1,
        "moduleSlug": "binary-search-trees",
        "problemIds": [
          "search-in-bst",
          "floor-and-ceil-in-a-bst",
          "minimum-and-maximum-in-bst"
        ]
      },
      {
        "id": "binary-search-trees--medium",
        "rawSlug": "medium",
        "title": "Medium",
        "order": 2,
        "moduleSlug": "binary-search-trees",
        "problemIds": [
          "insert-a-given-node-in-bst",
          "delete-a-node-in-bst",
          "kth-smallest-and-largest-element-in-bst",
          "check-if-a-tree-is-a-bst-or-not",
          "lca-in-bst",
          "construct-a-bst-from-a-preorder-traversal",
          "inorder-successor-and-predecessor-in-bst"
        ]
      },
      {
        "id": "binary-search-trees--faqs",
        "rawSlug": "faqs",
        "title": "FAQs",
        "order": 3,
        "moduleSlug": "binary-search-trees",
        "problemIds": [
          "bst-iterator",
          "two-sum-in-bst",
          "correct-bst-with-two-nodes-swapped",
          "largest-bst-in-binary-tree"
        ]
      }
    ]
  },
  {
    "order": 14,
    "slug": "heaps",
    "title": "Heaps",
    "description": "Binary min/max heap build, heapify, kth largest/smallest, K-sorted merges, stream median, and frequency heaps.",
    "icon": "\u26f0\ufe0f",
    "color": "#a855f7",
    "topics": [
      {
        "id": "heaps--theory-and-implementation",
        "rawSlug": "theory-and-implementation",
        "title": "Theory and Implementation",
        "order": 1,
        "moduleSlug": "heaps",
        "problemIds": [
          "heapify-algorithm",
          "build-heap-from-a-given-array",
          "implement-min-heap",
          "implement-max-heap",
          "check-if-an-array-represents-a-min-heap-",
          "convert-min-heap-to-max-heap",
          "heap-sort",
          "k-th-largest-element-in-an-array"
        ]
      },
      {
        "id": "heaps--faqs",
        "rawSlug": "faqs",
        "title": "FAQs",
        "order": 2,
        "moduleSlug": "heaps",
        "problemIds": [
          "kth-largest-element-in-a-stream-of-running-integers",
          "sort-a-k-sorted-array",
          "merge-k-sorted-lists",
          "replace-elements-by-their-rank",
          "task-scheduler",
          "hand-of-straights",
          "design-twitter",
          "minimum-cost-to-connect-sticks",
          "maximum-sum-combination",
          "find-median-from-data-stream",
          "top-k-frequent-elements"
        ]
      }
    ]
  },
  {
    "order": 15,
    "slug": "graph",
    "title": "Graphs",
    "description": "BFS/DFS grid & graph traversals, cycle detection, topological sort, Dijkstra, Bellman-Ford, Floyd-Warshall, DSU, MST, and Tarjan's bridges/SCC.",
    "icon": "\ud83d\udd78\ufe0f",
    "color": "#6366f1",
    "topics": [
      {
        "id": "graph--theory-and-traversals",
        "rawSlug": "theory-and-traversals",
        "title": "Theory and traversals",
        "order": 1,
        "moduleSlug": "graph",
        "problemIds": [
          "traversal-techniques",
          "connected-components"
        ]
      },
      {
        "id": "graph--traversal-problems",
        "rawSlug": "traversal-problems",
        "title": "Traversal Problems",
        "order": 2,
        "moduleSlug": "graph",
        "problemIds": [
          "number-of-provinces",
          "number-of-islands",
          "flood-fill-algorithm",
          "number-of-enclaves",
          "rotten-oranges",
          "distance-of-nearest-cell-having-one",
          "surrounded-regions",
          "number-of-distinct-islands"
        ]
      },
      {
        "id": "graph--cycles",
        "rawSlug": "cycles",
        "title": "Cycles",
        "order": 3,
        "moduleSlug": "graph",
        "problemIds": [
          "detect-a-cycle-in-an-undirected-graph",
          "bipartite-graph",
          "topological-sort-or-kahns-algorithm",
          "detect-a-cycle-in-a-directed-graph"
        ]
      },
      {
        "id": "graph--hard-problems",
        "rawSlug": "hard-problems",
        "title": "Hard Problems",
        "order": 4,
        "moduleSlug": "graph",
        "problemIds": [
          "find-eventual-safe-states",
          "course-schedule-i",
          "course-schedule-ii",
          "alient-dictionary",
          "shortest-path-in-dag",
          "shortest-path-in-undirected-graph-with-unit-weights",
          "word-ladder-i",
          "word-ladder-ii"
        ]
      },
      {
        "id": "graph--shortest-path-algorithms",
        "rawSlug": "shortest-path-algorithms",
        "title": "Shortest Path Algorithms",
        "order": 5,
        "moduleSlug": "graph",
        "problemIds": [
          "dijkstra's-algorithm",
          "print-shortest-path-",
          "shortest-path-with-minimum-effort",
          "path-with-minimum-effort",
          "cheapest-flight-within-k-stops",
          "minimum-multiplications-to-reach-end",
          "number-of-ways-to-arrive-at-destination",
          "bellman-ford-algorithm",
          "floyd-warshall-algorithm",
          "find-the-city-with-the-smallest-number-of-neighbors",
          "network-delay-time",
          "swim-in-rising-water"
        ]
      },
      {
        "id": "graph--minimum-spanning-tree",
        "rawSlug": "minimum-spanning-tree",
        "title": "Minimum Spanning Tree",
        "order": 6,
        "moduleSlug": "graph",
        "problemIds": [
          "disjoint-set-",
          "find-the-mst-weight"
        ]
      },
      {
        "id": "graph--hard-problems-ii",
        "rawSlug": "hard-problems-ii",
        "title": "Hard Problems II",
        "order": 7,
        "moduleSlug": "graph",
        "problemIds": [
          "number-of-operations-to-make-network-connected",
          "accounts-merge",
          "number-of-islands-ii",
          "making-a-large-island",
          "most-stones-removed-with-same-row-or-column"
        ]
      },
      {
        "id": "graph--additional-algorithms",
        "rawSlug": "additional-algorithms",
        "title": "Additional Algorithms",
        "order": 8,
        "moduleSlug": "graph",
        "problemIds": [
          "kosaraju's-algorithm",
          "bridges-in-graph",
          "articulation-point-in-graph"
        ]
      }
    ]
  },
  {
    "order": 16,
    "slug": "dynamic-programming",
    "title": "Dynamic Programming",
    "description": "Memoization and tabulation across 1D/2D grids, subsequences, knapsack, stocks, LIS, string edit/LCS, and Matrix Chain Multiplication.",
    "icon": "\ud83e\uddee",
    "color": "#ef4444",
    "topics": [
      {
        "id": "dynamic-programming--1d-dp",
        "rawSlug": "1d-dp",
        "title": "1D DP",
        "order": 1,
        "moduleSlug": "dynamic-programming",
        "problemIds": [
          "climbing-stairs",
          "frog-jump",
          "frog-jump-with-k-distances",
          "maximum-sum-of-non-adjacent-elements",
          "house-robber"
        ]
      },
      {
        "id": "dynamic-programming--2d-dp",
        "rawSlug": "2d-dp",
        "title": "2D DP",
        "order": 2,
        "moduleSlug": "dynamic-programming",
        "problemIds": [
          "ninja's-training"
        ]
      },
      {
        "id": "dynamic-programming--dp-on-grids",
        "rawSlug": "dp-on-grids",
        "title": "DP on grids",
        "order": 3,
        "moduleSlug": "dynamic-programming",
        "problemIds": [
          "grid-unique-paths",
          "unique-paths-ii",
          "minimum-falling-path-sum",
          "triangle",
          "cherry-pickup-ii",
          "count-square-submatrices-with-all-one"
        ]
      },
      {
        "id": "dynamic-programming--dp-on-stocks",
        "rawSlug": "dp-on-stocks",
        "title": "DP on stocks",
        "order": 4,
        "moduleSlug": "dynamic-programming",
        "problemIds": [
          "best-time-to-buy-and-sell-stock",
          "best-time-to-buy-and-sell-stock-ii",
          "best-time-to-buy-and-sell-stock-iii",
          "best-time-to-buy-and-sell-stock-iv",
          "best-time-to-buy-and-sell-stock-with-cooldown-and-transaction-fees",
          "best-time-to-buy-and-sell-stock-with-cooldown"
        ]
      },
      {
        "id": "dynamic-programming--dp-on-subsequences",
        "rawSlug": "dp-on-subsequences",
        "title": "DP on subsequences",
        "order": 5,
        "moduleSlug": "dynamic-programming",
        "problemIds": [
          "subset-sum-equals-to-target",
          "partition-equal-subset-sum",
          "partition-a-set-into-two-subsets-with-minimum-absolute-sum-difference",
          "count-subsets-with-sum-k",
          "count-partitions-with-given-difference",
          "0-and-1-knapsack",
          "minimum-coins",
          "target-sum",
          "coin-change-ii",
          "unbounded-knapsack",
          "rod-cutting-problem"
        ]
      },
      {
        "id": "dynamic-programming--lis-dp",
        "rawSlug": "lis-dp",
        "title": "LIS",
        "order": 6,
        "moduleSlug": "dynamic-programming",
        "problemIds": [
          "longest-increasing-subsequence",
          "print-longest-increasing-subsequence",
          "largest-divisible-subset",
          "longest-string-chain",
          "longest-bitonic-subsequence",
          "number-of-longest-increasing-subsequences"
        ]
      },
      {
        "id": "dynamic-programming--dp-on-strings",
        "rawSlug": "dp-on-strings",
        "title": "DP on strings",
        "order": 7,
        "moduleSlug": "dynamic-programming",
        "problemIds": [
          "longest-common-subsequence",
          "longest-common-substring",
          "longest-palindromic-subsequence",
          "minimum-insertions-to-make-string-palindrome",
          "minimum-insertions-or-deletions-to-convert-string-a-to-b",
          "shortest-common-supersequence",
          "distinct-subsequences",
          "edit-distance",
          "wildcard-matching",
          "word-break",
          "count-palindromic-subsequences"
        ]
      },
      {
        "id": "dynamic-programming--mcm-dp",
        "rawSlug": "mcm-dp",
        "title": "MCM DP",
        "order": 8,
        "moduleSlug": "dynamic-programming",
        "problemIds": [
          "matrix-chain-multiplication",
          "burst-balloons",
          "palindrome-partitioning-ii-",
          "partition-array-for-maximum-sum",
          "minimum-cost-to-cut-the-stick",
          "different-ways-to-evaluate-a-boolean-expression"
        ]
      }
    ]
  },
  {
    "order": 17,
    "slug": "tries",
    "title": "Tries",
    "description": "Prefix tree insert/search/prefix-count, distinct substrings, longest complete word, and bitwise Trie max-XOR queries.",
    "icon": "\ud83c\udf3f",
    "color": "#059669",
    "topics": [
      {
        "id": "tries--triessubc",
        "rawSlug": "triessubc",
        "title": "Theory",
        "order": 1,
        "moduleSlug": "tries",
        "problemIds": [
          "trie-implementation-and-operations",
          "trie-implementation-and-advanced-operations"
        ]
      },
      {
        "id": "tries--problems",
        "rawSlug": "problems",
        "title": "Problems",
        "order": 2,
        "moduleSlug": "tries",
        "problemIds": [
          "longest-word-with-all-prefixes",
          "number-of-distinct-substrings-in-a-string",
          "maximum-xor-of-two-numbers-in-an-array",
          "maximum-xor-with-an-element-from-an-array"
        ]
      }
    ]
  },
  {
    "order": 18,
    "slug": "strings--advanced-algo",
    "title": "Strings (Advanced Algo)",
    "description": "String rolling hashes (Rabin-Karp), Z-algorithm, KMP prefix/LPS array, shortest palindrome, and bracket reversal problems.",
    "icon": "\ud83e\uddec",
    "color": "#db2777",
    "topics": [
      {
        "id": "strings--advanced-algo--medium-problems",
        "rawSlug": "medium-problems",
        "title": "Medium Problems",
        "order": 1,
        "moduleSlug": "strings--advanced-algo",
        "problemIds": [
          "reverse-every-word-in-a-string",
          "minimum-number-of-bracket-reversals-to-make-an-expression-balanced",
          "count-and-say"
        ]
      },
      {
        "id": "strings--advanced-algo--advanced-problems-(less-asked)",
        "rawSlug": "advanced-problems-(less-asked)",
        "title": "Advanced Problems (Less asked)",
        "order": 2,
        "moduleSlug": "strings--advanced-algo",
        "problemIds": [
          "rabin-karp-algorithm",
          "z-function",
          "kmp-algorithm-or-lps-array",
          "shortest-palindrome",
          "longest-happy-prefix"
        ]
      }
    ]
  },
  {
    "order": 19,
    "slug": "maths",
    "title": "Maths",
    "description": "Sieve of Eratosthenes, smallest prime factors, prime factorization, and range prime counting.",
    "icon": "\ud83d\udcd0",
    "color": "#0284c7",
    "topics": [
      {
        "id": "maths--sieve-of-eratosthenes",
        "rawSlug": "sieve-of-eratosthenes",
        "title": "Sieve of Eratosthenes",
        "order": 1,
        "moduleSlug": "maths",
        "problemIds": [
          "print-all-primes-till-n",
          "prime-factorisation-of-a-number",
          "count-primes-in-range-l-to-r"
        ]
      }
    ]
  }
];
