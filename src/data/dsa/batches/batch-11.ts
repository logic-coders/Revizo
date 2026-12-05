import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_11: DSACodingProblem[] = [
  {
    id: "find-the-starting-point-in-ll",
    sequenceNumber: 197,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--medium",
    topicTitle: "FAQs (Medium)",
    title: "Find the starting point in LL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Fast & Slow Pointers"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/find-the-starting-point-in-ll",
      leetcodeUrl: "https://leetcode.com/problems/linked-list-cycle-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/find-start-of-cycle-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list, determine whether the list contains a cycle and return the exact node where the cycle begins. If the list terminates at `null` without forming a loop, return `null` (`nullptr` in C++). A cycle exists whenever some node can be revisited by following `next` pointers indefinitely; the 0-based connection index `pos` used to construct test cases is not passed to your function.",
      inputFormat:
        "The head pointer/reference `head` of a singly linked list (internally wired with a tail-to-`pos` cycle, or `pos = -1` when acyclic).",
      outputFormat:
        "Return the `ListNode*` / `ListNode` representing the first node of the cycle, or `nullptr` / `null` if no cycle exists.",
      constraints: [
        "0 <= number of nodes in the linked list <= 10^5",
        "0 <= ListNode.val <= 10^4",
        "pos is -1 or a valid 0-based index in the linked list",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 4, 5], pos = 1",
          output: "Node with value 2 (index 1)",
          explanation:
            "The tail node (5) links back to the node at 0-based index 1 (value 2), making node 2 the entry point of the loop.",
        },
        {
          input: "head = [1, 3, 7, 4], pos = -1",
          output: "null",
          explanation:
            "Traversal from head reaches the null terminator after node 4, so no cycle exists.",
        },
        {
          input: "head = [6, 3, 7], pos = 0",
          output: "Node with value 6 (index 0)",
          explanation:
            "The tail node (7) points back to head itself, so the cycle begins at the head node.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode *findStartingPoint(ListNode *head)` | Java: `public ListNode findStartingPoint(ListNode head)` inside `class Solution` (`ListNode` has `val` and `next`).",
    },
    bruteForce: {
      label: "Visited Node Hash Set",
      intuition: {
        thinking:
          "If we walk forward from `head` one node at a time, an acyclic list visits distinct node addresses until hitting `null`. In a cyclic list, the very first node address we encounter a second time must be the entry node where the tail loops back into the prefix.",
        coreIdea:
          "Maintain an `unordered_set<ListNode*>` (C++) or `HashSet<ListNode>` (Java) storing visited node references by identity (not value, since node values need not be unique). Return the first node already present in the set.",
        whyItWorks:
          "Every node on the non-cyclic prefix is visited once before entering the cycle, and every node inside the cycle is visited once before the tail edge steps back onto the cycle's entry node. Therefore, the first duplicate reference encountered is guaranteed to be the cycle start.",
      },
      visual: {
        title: "Hash Set Visit Trace on [1, 2, 3, 4, 5] (pos = 1)",
        caption: "Nodes are inserted by memory identity until node 5's next edge revisits node 2.",
        spec: {
          kind: "linked-nodes",
          cycleToIndex: 1,
          nodes: [
            { value: "1", subLabel: "step 1: add" },
            { value: "2", subLabel: "step 2: add / REVISIT!", highlight: true },
            { value: "3", subLabel: "step 3: add" },
            { value: "4", subLabel: "step 4: add" },
            { value: "5", subLabel: "step 5: add" },
          ],
        },
        components: [
          {
            label: "Visited Identity Set",
            desc: "Tracks exact node pointers/references visited so far, distinguishing duplicate values at different addresses.",
          },
          {
            label: "Revisit Trigger",
            desc: "Following 5 -> 2 finds node 2 already in the set and returns it immediately.",
          },
        ],
        walkthroughSteps: [
          "Insert node addresses 1, 2, 3, 4, 5 sequentially as curr advances through the list.",
          "From tail node 5, follow next to node 2.",
          "Membership check succeeds on node 2, proving node 2 is the cycle entry point.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty hash set `visited` keyed by `ListNode` reference/pointer.",
          "Set `curr = head` and loop while `curr != null`.",
          "If `curr` is already in `visited`, immediately return `curr` as the cycle start.",
          "Otherwise insert `curr` into `visited` and advance `curr = curr.next`.",
          "If the loop exits (`curr == null`), return `null`.",
        ],
        pseudocode: `function findStartingPoint(head):
    visited <- empty HashSet of ListNode references
    curr <- head
    while curr != null:
        if curr in visited:
            return curr
        visited.add(curr)
        curr <- curr.next
    return null`,
      },
      code: {
        cpp: `#include <unordered_set>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    ListNode *findStartingPoint(ListNode *head) {
        unordered_set<ListNode*> visited;
        ListNode *curr = head;

        while (curr != nullptr) {
            // First repeated node address is always the loop entry
            if (visited.find(curr) != visited.end()) {
                return curr;
            }
            visited.insert(curr);
            curr = curr->next;
        }
        return nullptr;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode findStartingPoint(ListNode head) {
        HashSet<ListNode> visited = new HashSet<>();
        ListNode curr = head;

        while (curr != null) {
            // HashSet checks object identity (since ListNode uses Object.equals)
            if (visited.contains(curr)) {
                return curr;
            }
            visited.add(curr);
            curr = curr.next;
        }
        return null;
    }
}`,
        lineByLineNotes: [
          "Storing `ListNode*` / `ListNode` objects (not `curr->val`) ensures identical values at distinct nodes never cause false cycle detection.",
          "Early return on first collision handles self-loops (`pos = 0`), multi-node prefixes, and empty lists uniformly.",
        ],
        equivalenceNote:
          "Both C++ `unordered_set<ListNode*>` and Java `HashSet<ListNode>` hash node references and return the exact entry node pointer on first repeat.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Each of the `N` unique nodes is visited and hashed at most once before either returning or reaching `null`.",
        spaceExplanation: "Up to `N` node pointers are stored in the hash set in the worst case.",
      },
    },
    optimized: {
      label: "Floyd's Tortoise and Hare (Two-Phase Pointers)",
      intuition: {
        thinking:
          "Can we locate the loop entry without remembering every visited node? If two pointers traverse the list at speeds 1 and 2, any cycle traps both and forces a collision. Once they collide, the remaining distance from the meeting point back to the cycle start equals the prefix distance from `head` modulo the cycle length.",
        coreIdea:
          "Phase 1 advances `slow` by 1 and `fast` by 2 until `slow == fast` (or `fast` hits `null`). Phase 2 resets `slow = head` and advances both `slow` and `fast` by 1 step at a time; they meet precisely at the cycle's starting node.",
        whyItWorks:
          "Let `L` be the distance from `head` to the cycle start, `C` the cycle length, and `d` the distance along the cycle from the start to the Phase 1 meeting node. `slow` travels `L + d`, while `fast` travels `2(L + d) = L + d + k*C`, yielding `L + d = k*C`, so `L = k*C - d = (k - 1)*C + (C - d)`. Stepping `L` units from `head` and `L` units from the meeting node therefore lands both pointers at the cycle entry simultaneously.",
        bruteForceBottleneck:
          "The hash-set approach allocates `O(N)` auxiliary heap memory to record every visited node pointer.",
        eliminatedWork:
          "Replaces the `O(N)` hash table and per-node hash operations with two pointer variables that infer `L` arithmetically from the meeting offset.",
        techniqueUsed: "Floyd's cycle-finding two-phase pointer alignment.",
        comparisonWithBruteForce:
          "Achieves the same `O(N)` linear traversal bound while dropping auxiliary space from `O(N)` down to strict `O(1)`.",
      },
      visual: {
        title: "Floyd's Two-Phase Trace on [1, 2, 3, 4, 5] (pos = 1)",
        caption: "L = 1, C = 4: Phase 1 meets at node 5 (d = 3); Phase 2 steps 1 hop from head (1 -> 2) and meeting point (5 -> 2).",
        spec: {
          kind: "linked-nodes",
          cycleToIndex: 1,
          nodes: [
            { value: "1", subLabel: "head (L=1)" },
            { value: "2", subLabel: "entry (meet P2)", highlight: true },
            { value: "3", subLabel: "inside loop" },
            { value: "4", subLabel: "inside loop" },
            { value: "5", subLabel: "meet P1 (d=3)", highlight: true },
          ],
        },
        components: [
          {
            label: "Phase 1 (Cycle Detection)",
            desc: "slow (+1) and fast (+2) start at node 1: (1,1) -> (2,3) -> (3,5) -> (4,3) -> (5,5) collision at node 5.",
          },
          {
            label: "Phase 2 (Entry Alignment)",
            desc: "Reset slow = head (1) while fast stays at 5; advancing both by 1 moves slow: 1->2 and fast: 5->2, colliding at entry node 2.",
          },
        ],
        walkthroughSteps: [
          "Phase 1: Move slow by 1 and fast by 2 until slow == fast at node 5.",
          "Phase 2: Reset slow = head (node 1) while keeping fast at node 5.",
          "Advance both slow and fast by 1 step: slow moves 1 -> 2 and fast wraps 5 -> 2, returning node 2.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `slow = head` and `fast = head`.",
          "Loop while `fast != null && fast.next != null`: move `slow = slow.next` and `fast = fast.next.next`. If `slow == fast`, break to Phase 2.",
          "If `fast == null || fast.next == null`, return `null` (no cycle exists).",
          "Reset `slow = head`; while `slow != fast`, move `slow = slow.next` and `fast = fast.next`.",
          "Return `slow` (the cycle entry node).",
        ],
        pseudocode: `function findStartingPoint(head):
    slow <- head
    fast <- head
    while fast != null and fast.next != null:
        slow <- slow.next
        fast <- fast.next.next
        if slow == fast:
            slow <- head
            while slow != fast:
                slow <- slow.next
                fast <- fast.next
            return slow
    return null`,
      },
      code: {
        cpp: `#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    ListNode *findStartingPoint(ListNode *head) {
        ListNode *slow = head;
        ListNode *fast = head;

        // Phase 1: detect whether a cycle exists
        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;

            if (slow == fast) {
                // Phase 2: synchronize slow from head with fast from meeting node
                slow = head;
                while (slow != fast) {
                    slow = slow->next;
                    fast = fast->next;
                }
                return slow;
            }
        }
        return nullptr;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode findStartingPoint(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;

        // Phase 1: detect cycle using Tortoise (+1) and Hare (+2)
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;

            if (slow == fast) {
                // Phase 2: reset slow to head; both move 1 step until they meet at entry
                slow = head;
                while (slow != fast) {
                    slow = slow.next;
                    fast = fast.next;
                }
                return slow;
            }
        }
        return null;
    }
}`,
        lineByLineNotes: [
          "The loop guard `fast != null && fast.next != null` safely terminates on empty lists, 1-node lists, and even/odd acyclic lists.",
          "When `pos = 0` (cycle starts at `head`), `slow` and `fast` collide at `head` itself (`L = 0`), so the `while (slow != fast)` loop runs 0 times and returns `head` immediately.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical two-phase pointer comparisons using object/pointer identity without allocating auxiliary memory.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Phase 1 completes within at most `N` iterations (since `fast` closes the gap by 1 node per step inside the cycle), and Phase 2 performs exactly `L < N` steps.",
        spaceExplanation: "Only two pointer variables (`slow` and `fast`) are maintained regardless of list length.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Store visited node references in a hash set",
          optimized: "Floyd's fast/slow pointers + Phase 2 alignment",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` average (`O(N)` hash lookups)",
          optimized: "`O(N)` worst-case deterministic",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary hash table",
          optimized: "`O(1)` auxiliary space",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial correctness reasoning; zero pointer math",
          optimized: "Zero heap allocations, deterministic worst-case time, cache-friendly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Uses `O(N)` extra memory and suffers hash-table constant overhead",
          optimized: "Requires understanding modular distance proof `L = k*C - d`",
        },
      ],
      preferableReason:
        "Floyd's Tortoise and Hare eliminates the `O(N)` hash table completely while guaranteeing deterministic `O(N)` time and read-only `O(1)` space.",
      tradeoffNote:
        "Both solutions avoid mutating the linked list structure; Floyd's algorithm strictly dominates on memory and worst-case latency (`O(1)` space vs `O(N)` hash table).",
    },
    takeaways: {
      keyConcept: "In a linked list cycle, distance from head to entry equals `k * C - d` from the slow/fast collision node.",
      algorithmicPattern: "Fast & Slow Pointers (Floyd's Cycle Detection)",
      commonMistakes: [
        "Comparing `slow->val == fast->val` instead of pointer/reference identity `slow == fast`, which fails when duplicate values exist.",
        "Advancing `slow = head` without checking `fast != null && fast.next != null`, or resetting `fast` instead of `slow` without resetting speed to +1.",
      ],
      edgeCases: [
        "Empty list (`head == null`) or single node without cycle: returns `null`.",
        "Cycle starting directly at index `0` (including a 1-node self-loop): Phase 1 meets at `head`, Phase 2 immediately returns `head`.",
      ],
      interviewTips: [
        "Derive `2(L + d) = L + d + k*C => L = (k - 1)*C + (C - d)` aloud on a whiteboard; interviewers love seeing why Phase 2 works even when `L > C`.",
        "Mention explicitly that the list is never mutated and node values are never assumed distinct.",
      ],
      relatedProblemIds: [
        "detect-a-loop-in-ll",
        "length-of-loop-in-ll",
        "find-middle-of-linked-list",
      ],
    },
  },
  {
    id: "length-of-loop-in-ll",
    sequenceNumber: 198,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--medium",
    topicTitle: "FAQs (Medium)",
    title: "Length of loop in LL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Fast & Slow Pointers"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/length-of-loop-in-ll",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/length-of-cycle-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list, compute the number of nodes contained in its loop if a cycle exists; otherwise return `0`. A cycle is present if following `next` pointers continuously revisits a node rather than terminating at `null`.",
      inputFormat:
        "The head pointer/reference `head` of a singly linked list (internally wired with tail linking to 0-based index `pos`, or `-1` if no cycle).",
      outputFormat:
        "Return a single integer representing the number of nodes in the cycle, or `0` if the list is acyclic.",
      constraints: [
        "0 <= number of nodes in the linked list <= 10^5",
        "0 <= ListNode.val <= 10^4",
        "pos is -1 or a valid 0-based index in the linked list",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 4, 5], pos = 1",
          output: "4",
          explanation:
            "The cycle spans nodes 2 -> 3 -> 4 -> 5 -> 2, containing exactly 4 nodes.",
        },
        {
          input: "head = [1, 3, 7, 4], pos = -1",
          output: "0",
          explanation: "There is no loop in the list, so the loop length is 0.",
        },
        {
          input: "head = [6, 3, 7], pos = 0",
          output: "3",
          explanation:
            "Tail node 7 connects back to head node 6, so all 3 nodes form the cycle.",
        },
      ],
      starterSignatureNote:
        "C++: `int findLengthOfLoop(ListNode *head)` | Java: `public int findLengthOfLoop(ListNode head)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Node-to-Timestamp Hash Map",
      intuition: {
        thinking:
          "If we record the exact step number at which every node is first visited while walking from `head`, then the first time we land back on a previously recorded node, the difference between the current step counter and its first-seen timestamp equals the loop's exact length.",
        coreIdea:
          "Maintain a hash map `firstStep[node] = timer`. Advance `curr` from `head`, incrementing `timer` by 1 per hop. On hitting a node already in the map, return `timer - firstStep[curr]`.",
        whyItWorks:
          "The entry node is assigned timestamp `L + 1` on first entry and revisited at step `L + 1 + C` after traversing the cycle once; subtracting gives `(L + 1 + C) - (L + 1) = C`.",
      },
      visual: {
        title: "Timestamp Map Trace on [1, 2, 3, 4, 5] (pos = 1)",
        caption: "Node 2 is stamped at timer = 2 and revisited at timer = 6, giving loop length 6 - 2 = 4.",
        spec: {
          kind: "linked-nodes",
          cycleToIndex: 1,
          nodes: [
            { value: "1", subLabel: "t=1" },
            { value: "2", subLabel: "t=2 / revisit t=6", highlight: true },
            { value: "3", subLabel: "t=3" },
            { value: "4", subLabel: "t=4" },
            { value: "5", subLabel: "t=5" },
          ],
        },
        components: [
          {
            label: "Timestamp Map",
            desc: "Maps each node pointer to its 1-based arrival step index.",
          },
          {
            label: "Cycle Delta",
            desc: "Revisit at t=6 minus stored stamp t=2 yields exact cycle size 4.",
          },
        ],
        walkthroughSteps: [
          "Record timestamps: node(1)->1, node(2)->2, node(3)->3, node(4)->4, node(5)->5.",
          "Step 6 follows node(5)->next back to node(2), which already exists in the map.",
          "Compute 6 - firstStep[node(2)] = 6 - 2 = 4 and return 4.",
        ],
      },
      algorithm: {
        steps: [
          "Create an empty hash map `firstStep` mapping `ListNode` reference to integer step count.",
          "Initialize `curr = head` and `timer = 1`.",
          "While `curr != null`: if `curr` exists in `firstStep`, return `timer - firstStep[curr]`.",
          "Otherwise store `firstStep[curr] = timer`, increment `timer`, and advance `curr = curr.next`.",
          "If `curr` reaches `null`, return `0`.",
        ],
        pseudocode: `function findLengthOfLoop(head):
    firstStep <- empty HashMap<ListNode, int>
    curr <- head
    timer <- 1
    while curr != null:
        if curr in firstStep:
            return timer - firstStep[curr]
        firstStep[curr] <- timer
        timer <- timer + 1
        curr <- curr.next
    return 0`,
      },
      code: {
        cpp: `#include <unordered_map>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    int findLengthOfLoop(ListNode *head) {
        unordered_map<ListNode*, int> firstStep;
        ListNode *curr = head;
        int timer = 1;

        while (curr != nullptr) {
            auto it = firstStep.find(curr);
            if (it != firstStep.end()) {
                // Elapsed steps since first visit equals cycle length
                return timer - it->second;
            }
            firstStep[curr] = timer++;
            curr = curr->next;
        }
        return 0;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public int findLengthOfLoop(ListNode head) {
        HashMap<ListNode, Integer> firstStep = new HashMap<>();
        ListNode curr = head;
        int timer = 1;

        while (curr != null) {
            if (firstStep.containsKey(curr)) {
                return timer - firstStep.get(curr);
            }
            firstStep.put(curr, timer++);
            curr = curr.next;
        }
        return 0;
    }
}`,
        lineByLineNotes: [
          "Using `find()` once in C++ avoids hashing `curr` twice when checking and retrieving the stored step count.",
          "Returning `0` upon hitting `null` cleanly handles empty lists and acyclic lists.",
        ],
        equivalenceNote:
          "Both implementations key the map by `ListNode` identity and return `timer - firstStep[curr]` on the first cycle revisit.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Traverses at most `N` distinct nodes plus one revisit step, doing `O(1)` expected work per node.",
        spaceExplanation: "Stores up to `N` `(ListNode, int)` pairs in the hash map.",
      },
    },
    optimized: {
      label: "Floyd's Cycle Detection + One-Lap Ring Count",
      intuition: {
        thinking:
          "Once Floyd's slow and fast pointers collide, we don't even need to locate the cycle's entry node! Every node at the collision point already lies inside the loop, so walking a single pointer around the ring until it returns to the collision node counts the exact loop length.",
        coreIdea:
          "Run Floyd's `slow` (+1) and `fast` (+2) pointers until they collide inside the cycle (or return `0` if `fast` hits `null`). Hold `slow` stationary, step `fast = slow.next` with `count = 1`, and advance `fast` one node at a time until `fast == slow`.",
        whyItWorks:
          "Any meeting point of `slow` and `fast` is guaranteed to lie inside the cycle. Starting one step ahead (`count = 1`) and advancing until revisiting `slow` visits every node in the cycle exactly once.",
        bruteForceBottleneck:
          "The hash map allocates `O(N)` extra heap entries simply to remember step indices.",
        eliminatedWork:
          "Eliminates the hash map entirely—knowing any single node inside the loop lets us measure the ring directly in `O(C)` extra steps.",
        techniqueUsed: "Floyd's fast/slow collision followed by single-lap cycle measurement.",
        comparisonWithBruteForce:
          "Keeps linear `O(N)` time while reducing auxiliary memory from `O(N)` to strict `O(1)`.",
      },
      visual: {
        title: "One-Lap Cycle Counting on [1, 2, 3, 4, 5] (pos = 1)",
        caption: "After slow and fast meet at node 5, one lap 5 -> 2 -> 3 -> 4 -> 5 counts 4 nodes.",
        spec: {
          kind: "linked-nodes",
          cycleToIndex: 1,
          nodes: [
            { value: "1", subLabel: "prefix" },
            { value: "2", subLabel: "lap step 2", highlight: true },
            { value: "3", subLabel: "lap step 3", highlight: true },
            { value: "4", subLabel: "lap step 4", highlight: true },
            { value: "5", subLabel: "meet / lap 1 & end", highlight: true },
          ],
        },
        components: [
          {
            label: "Collision Anchor (slow)",
            desc: "Stays fixed at meeting node 5 as a sentinel marker inside the cycle.",
          },
          {
            label: "Lap Walker (fast)",
            desc: "Starts at 5->next (node 2) with count = 1 and walks 2 -> 3 -> 4 -> 5, incrementing count to 4.",
          },
        ],
        walkthroughSteps: [
          "Run slow (+1) and fast (+2) from node 1 until they meet inside the cycle at node 5.",
          "Initialize count = 1 and move fast = slow.next (node 2).",
          "Advance fast while fast != slow: 2->3 (count=2), 3->4 (count=3), 4->5 (count=4 == slow); return 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `slow = head` and `fast = head`.",
          "While `fast != null && fast.next != null`: move `slow = slow.next` and `fast = fast.next.next`.",
          "When `slow == fast`, set `count = 1` and `fast = slow.next`; while `fast != slow`, increment `count` and advance `fast = fast.next`; return `count`.",
          "If the outer loop exits without collision, return `0`.",
        ],
        pseudocode: `function findLengthOfLoop(head):
    slow <- head
    fast <- head
    while fast != null and fast.next != null:
        slow <- slow.next
        fast <- fast.next.next
        if slow == fast:
            count <- 1
            fast <- slow.next
            while fast != slow:
                count <- count + 1
                fast <- fast.next
            return count
    return 0`,
      },
      code: {
        cpp: `#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    int findLengthOfLoop(ListNode *head) {
        ListNode *slow = head;
        ListNode *fast = head;

        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;

            if (slow == fast) {
                // Any meeting point lies inside the cycle; walk one lap to count nodes
                int count = 1;
                fast = slow->next;
                while (fast != slow) {
                    count++;
                    fast = fast->next;
                }
                return count;
            }
        }
        return 0;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public int findLengthOfLoop(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;

        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;

            if (slow == fast) {
                // Count exact cycle nodes by completing one full lap back to slow
                int count = 1;
                fast = slow.next;
                while (fast != slow) {
                    count++;
                    fast = fast.next;
                }
                return count;
            }
        }
        return 0;
    }
}`,
        lineByLineNotes: [
          "Starting `count = 1` at `fast = slow->next` cleanly handles a 1-node self-loop (`slow->next == slow`), skipping the inner `while` and returning `1`.",
          "Notice Phase 2 does not need to locate the entry node at all—any collision node inside the cycle yields the same lap length.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical Tortoise-and-Hare detection and one-lap counting in `O(1)` auxiliary space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Floyd's detection takes `O(N)` steps and counting one full lap around the cycle traverses `C <= N` nodes.",
        spaceExplanation: "Only two pointer variables and one integer counter are allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Hash map tracking node -> arrival timestamp",
          optimized: "Floyd's cycle detection + one-lap cycle walk",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` average (`N` hash operations)",
          optimized: "`O(N)` deterministic worst-case",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary hash map",
          optimized: "`O(1)` auxiliary space",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly finds both cycle length and entry in a single pass",
          optimized: "Zero heap allocations and no hash collisions",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates `O(N)` memory proportional to list size",
          optimized: "Performs one extra lap of size `C` after collision",
        },
      ],
      preferableReason:
        "Floyd's detection + one-lap counting runs in linear time with zero auxiliary data structures, making it ideal under memory constraints.",
      tradeoffNote:
        "Although the optimized method traverses cycle nodes a second time (`<= N` extra hops), eliminating `O(N)` hash-map memory and per-node hashing makes it faster in practice and strictly `O(1)` in space.",
    },
    takeaways: {
      keyConcept: "Once fast and slow pointers collide inside a cycle, walking one pointer one full lap until they meet again yields the exact loop length.",
      algorithmicPattern: "Fast & Slow Pointers (Cycle Measurement)",
      commonMistakes: [
        "Initializing `count = 0` at `fast = slow` and checking `while (fast != slow)`—the loop skips immediately and returns `0`!",
        "Forgetting to check `fast != null && fast.next != null`, causing null dereference on acyclic lists.",
      ],
      edgeCases: [
        "Single node pointing to itself (`pos = 0`): must return `1`.",
        "Empty list (`head == null`) or acyclic list: must return `0`.",
      ],
      interviewTips: [
        "Point out that you do NOT need to find the cycle's entry node first—counting from the meeting node saves an entire Phase 2 alignment.",
        "Use this as a building block if asked follow-ups about breaking or rotating a cycle.",
      ],
      relatedProblemIds: [
        "detect-a-loop-in-ll",
        "find-the-starting-point-in-ll",
        "find-middle-of-linked-list",
      ],
    },
  },
  {
    id: "reverse-ll-in-group-of-given-size-k",
    sequenceNumber: 199,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--hard",
    topicTitle: "FAQs (Hard)",
    title: "Reverse LL in group of given size K",
    difficulty: "Pro",
    topicTags: ["Linked List"],
    patternTags: ["In-place Reversal"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/reverse-ll-in-group-of-given-size-k",
      leetcodeUrl: "https://leetcode.com/problems/reverse-nodes-in-k-group/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/reverse-linked-list-k-groups",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list of integers and a positive integer `k`, reverse the nodes of the list in contiguous blocks of size `k` and return the new head. If the trailing block at the end has fewer than `k` nodes, leave those remaining nodes in their original order. You must rearrange node `next` links directly without mutating node values.",
      inputFormat:
        "The head pointer/reference `head` of a singly linked list and an integer `k` denoting the group size.",
      outputFormat:
        "Return the `ListNode*` / `ListNode` head of the modified linked list with every complete `k`-node chunk reversed.",
      constraints: [
        "1 <= k <= number of nodes in the linked list <= 10^5",
        "-10^4 <= ListNode.val <= 10^4",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 4, 5], k = 2",
          output: "[2, 1, 4, 3, 5]",
          explanation:
            "Groups [1, 2] and [3, 4] have size 2 and reverse to [2, 1] and [4, 3]; leftover [5] has fewer than 2 nodes and stays unchanged.",
        },
        {
          input: "head = [1, 2, 3, 4, 5], k = 3",
          output: "[3, 2, 1, 4, 5]",
          explanation:
            "The first group [1, 2, 3] reverses to [3, 2, 1], while the remaining 2 nodes [4, 5] stay in original order.",
        },
        {
          input: "head = [6, 1, 2, 3, 4, 7], k = 4",
          output: "[3, 2, 1, 6, 4, 7]",
          explanation:
            "Only [6, 1, 2, 3] forms a full group of 4; trailing [4, 7] remains unreversed.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* reverseKGroup(ListNode* head, int k)` | Java: `public ListNode reverseKGroup(ListNode head, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Node-Reference Buffer Reversal",
      intuition: {
        thinking:
          "Manipulating linked list pointers across k-sized boundaries can be error-prone when tracking previous tails and next group starts. Since the problem forbids overwriting node `val` fields, we can instead copy all `ListNode` references into a contiguous array, reverse every complete slice of length `k` inside the array, and re-stitch `next` links sequentially.",
        coreIdea:
          "Collect all node pointers in `nodes[]`, reverse each full slice `[i, i + k - 1]` for `i = 0, k, 2k, ...` whenever `i + k <= n`, and relink `nodes[j].next = nodes[j + 1]` with `nodes[n - 1].next = null`.",
        whyItWorks:
          "Random-access array indexing isolates the reversal arithmetic from pointer rewiring while preserving the exact original `ListNode` object identities.",
      },
      visual: {
        title: "Pointer-Array Reversal for [1, 2, 3, 4, 5], k = 2",
        caption: "Only full blocks [0..1] and [2..3] are reversed in the pointer buffer before relinking next.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "Node(2)", highlight: "success" },
            { index: "1", value: "Node(1)", highlight: "success" },
            { index: "2", value: "Node(4)", highlight: "accent" },
            { index: "3", value: "Node(3)", highlight: "accent" },
            { index: "4", value: "Node(5)", highlight: "dim" },
          ],
          pointers: [
            { label: "newHead", cellIndex: 0, color: "success" },
            { label: "leftover (<k)", cellIndex: 4, color: "warn" },
          ],
        },
        components: [
          {
            label: "Pointer Buffer (nodes[])",
            desc: "Stores all 5 ListNode addresses so full k-slices can be swapped cleanly without changing values.",
          },
          {
            label: "Remainder Guard (i + k <= n)",
            desc: "Stops at index 4 because 4 + 2 > 5, keeping Node(5) in its original slot.",
          },
        ],
        walkthroughSteps: [
          "Traverse head and push [Node(1), Node(2), Node(3), Node(4), Node(5)] into nodes[].",
          "Reverse slices [0..1] -> [2, 1] and [2..3] -> [4, 3]; skip index 4 since fewer than k nodes remain.",
          "Relink nodes[j].next = nodes[j+1] and nodes[4].next = null, returning nodes[0] (Node 2).",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || k <= 1`, return `head`.",
          "Traverse the list and append each `ListNode` reference to a dynamic array `nodes` of length `n`.",
          "For `i = 0; i + k <= n; i += k`: reverse the subarray `nodes[i .. i + k - 1]` using two pointers.",
          "Link `nodes[j].next = nodes[j + 1]` for `0 <= j < n - 1` and set `nodes[n - 1].next = null`.",
          "Return `nodes[0]`.",
        ],
        pseudocode: `function reverseKGroup(head, k):
    if head == null or k <= 1: return head
    nodes <- []
    curr <- head
    while curr != null:
        nodes.append(curr)
        curr <- curr.next
    n <- length(nodes)
    for i from 0 step k while i + k <= n:
        reverse(nodes, i, i + k - 1)
    for j from 0 to n - 2:
        nodes[j].next <- nodes[j + 1]
    nodes[n - 1].next <- null
    return nodes[0]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    ListNode* reverseKGroup(ListNode* head, int k) {
        if (head == nullptr || k <= 1) return head;

        vector<ListNode*> nodes;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            nodes.push_back(curr);
        }

        int n = static_cast<int>(nodes.size());
        // Reverse only complete k-sized blocks of node pointers
        for (int i = 0; i + k <= n; i += k) {
            reverse(nodes.begin() + i, nodes.begin() + i + k);
        }

        for (int i = 0; i + 1 < n; ++i) {
            nodes[i]->next = nodes[i + 1];
        }
        nodes.back()->next = nullptr;
        return nodes[0];
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        if (head == null || k <= 1) return head;

        List<ListNode> nodes = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            nodes.add(curr);
        }

        int n = nodes.size();
        // Reverse complete chunks of size k in the node list
        for (int i = 0; i + k <= n; i += k) {
            int l = i, r = i + k - 1;
            while (l < r) {
                ListNode tmp = nodes.get(l);
                nodes.set(l, nodes.get(r));
                nodes.set(r, tmp);
                l++;
                r--;
            }
        }

        for (int i = 0; i + 1 < n; i++) {
            nodes.get(i).next = nodes.get(i + 1);
        }
        nodes.get(n - 1).next = null;
        return nodes.get(0);
    }
}`,
        lineByLineNotes: [
          "Only `ListNode` pointers are swapped inside `nodes`, so node identities move properly without overwriting `.val`.",
          "Setting `nodes.back()->next = nullptr` guarantees the final node never keeps a stale `next` pointer into an earlier block.",
        ],
        equivalenceNote:
          "Both C++ `vector<ListNode*>` and Java `ArrayList<ListNode>` rewire the exact same node pointers across complete blocks of size `k`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "One pass collects `N` pointers, slice reversals swap at most `N` pointers total, and one pass relinks them.",
        spaceExplanation: "Stores all `N` `ListNode` pointers in an auxiliary array/vector.",
      },
    },
    optimized: {
      label: "Iterative In-Place Group Splitting & Reversal",
      intuition: {
        thinking:
          "Each group of `k` nodes is just an ordinary singly linked list segment if we temporarily sever its `k`-th node's `next` link! Once severed and reversed in-place, the group's original start becomes its tail (`prevLast`) and its `k`-th node becomes its new head, ready to stitch cleanly onto the previous group.",
        coreIdea:
          "Iterate group by group from `temp = head`. Locate `kthNode` (`k - 1` hops ahead). If `kthNode == null`, attach remaining `temp` to `prevLast` and stop. Otherwise save `nextNode = kthNode.next`, sever `kthNode.next = null`, reverse `[temp..kthNode]` in-place, stitch `prevLast.next = kthNode`, and set `prevLast = temp`, `temp = nextNode`.",
        whyItWorks:
          "Every node is visited at most twice—once while scanning `kthNode` and once while reversing its link—and stitching `prevLast` between successive reversed blocks maintains one continuous chain without recursion or extra arrays.",
        bruteForceBottleneck:
          "Allocating an `O(N)` buffer of node pointers defeats the purpose of an in-place linked list transformation.",
        eliminatedWork:
          "Eliminates the `O(N)` node pointer array by severing, reversing, and re-stitching each `k`-block directly via `prevLast` and `nextNode`.",
        techniqueUsed: "In-place segment isolation (`getKthNode`) + standard iterative reversal + group-tail stitching.",
        comparisonWithBruteForce:
          "Matches `O(N)` time while reducing auxiliary space from `O(N)` (or `O(N/k)` recursive call stack) down to strict `O(1)`.",
      },
      visual: {
        title: "In-Place Group Rewiring for [1, 2, 3, 4, 5], k = 2",
        caption: "Group [1->2] reverses to 2->1, group [3->4] reverses to 4->3 and stitches to 1->4, and leftover 5 attaches to 3->5.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "2", subLabel: "grp1 head", highlight: true },
            { value: "1", subLabel: "prevLast (grp1)" },
            { value: "4", subLabel: "grp2 head", highlight: true },
            { value: "3", subLabel: "prevLast (grp2)" },
            { value: "5", subLabel: "leftover (<2)" },
          ],
        },
        components: [
          {
            label: "getKthNode(temp, k)",
            desc: "Advances k - 1 steps; returns null early if fewer than k nodes remain.",
          },
          {
            label: "Group Tail Stitch (prevLast)",
            desc: "After reversing a block, its old start node (temp) becomes its tail and points to the next group's new head.",
          },
        ],
        walkthroughSteps: [
          "Group 1: temp=1, kth=2, nextNode=3. Sever 2->null, reverse to 2->1, update head=2, prevLast=1.",
          "Group 2: temp=3, kth=4, nextNode=5. Sever 4->null, reverse to 4->3, link prevLast(1)->4, prevLast=3.",
          "Leftover: temp=5, kth=null -> attach prevLast(3)->5 and break, yielding 2->1->4->3->5.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || k <= 1`, return `head`.",
          "Initialize `temp = head` and `prevLast = null`.",
          "Loop while `temp != null`: find `kthNode = getKthNode(temp, k)` (`k - 1` steps from `temp`).",
          "If `kthNode == null`, connect `prevLast.next = temp` (if `prevLast != null`) and break.",
          "Otherwise save `nextNode = kthNode.next`, set `kthNode.next = null`, and reverse the isolated sublist starting at `temp` (`kthNode` is its new head).",
          "If `temp == head`, update `head = kthNode`; else set `prevLast.next = kthNode`. Set `prevLast = temp`, `temp = nextNode`, and repeat.",
        ],
        pseudocode: `function reverseKGroup(head, k):
    if head == null or k <= 1: return head
    temp <- head
    prevLast <- null
    while temp != null:
        kthNode <- getKthNode(temp, k)
        if kthNode == null:
            if prevLast != null: prevLast.next <- temp
            break
        nextNode <- kthNode.next
        kthNode.next <- null
        reverseList(temp)
        if temp == head:
            head <- kthNode
        else:
            prevLast.next <- kthNode
        prevLast <- temp
        temp <- nextNode
    return head`,
      },
      code: {
        cpp: `#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
private:
    ListNode* getKthNode(ListNode* temp, int k) {
        k -= 1;
        while (temp != nullptr && k > 0) {
            k--;
            temp = temp->next;
        }
        return temp;
    }

    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* curr = head;
        while (curr != nullptr) {
            ListNode* front = curr->next;
            curr->next = prev;
            prev = curr;
            curr = front;
        }
        return prev;
    }

public:
    ListNode* reverseKGroup(ListNode* head, int k) {
        if (head == nullptr || k <= 1) return head;

        ListNode* temp = head;
        ListNode* prevLast = nullptr;

        while (temp != nullptr) {
            ListNode* kthNode = getKthNode(temp, k);
            if (kthNode == nullptr) {
                // Fewer than k nodes remain; attach leftover suffix as-is
                if (prevLast != nullptr) prevLast->next = temp;
                break;
            }

            ListNode* nextNode = kthNode->next;
            kthNode->next = nullptr;
            reverseList(temp);

            if (temp == head) {
                head = kthNode;
            } else {
                prevLast->next = kthNode;
            }

            prevLast = temp;
            temp = nextNode;
        }
        return head;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    private ListNode getKthNode(ListNode temp, int k) {
        k -= 1;
        while (temp != null && k > 0) {
            k--;
            temp = temp.next;
        }
        return temp;
    }

    private ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode front = curr.next;
            curr.next = prev;
            prev = curr;
            curr = front;
        }
        return prev;
    }

    public ListNode reverseKGroup(ListNode head, int k) {
        if (head == null || k <= 1) return head;

        ListNode temp = head;
        ListNode prevLast = null;

        while (temp != null) {
            ListNode kthNode = getKthNode(temp, k);
            if (kthNode == null) {
                // Keep trailing block (< k nodes) in original order
                if (prevLast != null) prevLast.next = temp;
                break;
            }

            ListNode nextNode = kthNode.next;
            kthNode.next = null;
            reverseList(temp);

            if (temp == head) {
                head = kthNode;
            } else {
                prevLast.next = kthNode;
            }

            prevLast = temp;
            temp = nextNode;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Checking `kthNode == null` BEFORE reversing guarantees trailing nodes (`< k`) are never touched or reversed and then re-reversed.",
          "Because `temp` is the first node of the unreversed block, after `reverseList(temp)` it becomes the exact tail node (`prevLast`) of the reversed block.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical iterative `getKthNode` + `reverseList` passes with strict `O(1)` auxiliary space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Each node is visited once by `getKthNode` and at most once by `reverseList`, giving `<= 2N` pointer steps (`O(N)`).",
        spaceExplanation: "Iterative helper and group pointers use constant `O(1)` stack/heap memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Collect `ListNode` references into array and reverse `k`-slices",
          optimized: "Iterative segment isolation (`getKthNode`) + in-place reversal",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)` (`<= 2N` pointer operations)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary pointer array",
          optimized: "`O(1)` auxiliary space",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero intermediate pointer-stitching corner cases",
          optimized: "Zero heap allocations, zero recursion stack risk (`N = 10^5`)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails strict `O(1)` space follow-ups",
          optimized: "Requires careful boundary stitching via `prevLast` and `nextNode`",
        },
      ],
      preferableReason:
        "Iterative segment isolation achieves strict `O(1)` auxiliary space while cleanly avoiding `O(N/k)` recursion stack overhead for `N = 10^5`.",
      tradeoffNote:
        "Recursive `reverseKGroup` is slightly shorter to write, but for `k = 1` or `2` and `N = 10^5` it incurs `O(N)` stack frames; iterative `prevLast` stitching stays `O(1)` space without sacrificing `O(N)` speed.",
    },
    takeaways: {
      keyConcept: "Isolate each `k`-node group (`kthNode.next = null`), reverse it with standard `reverseList`, and stitch `prevLast` to the group's new head (`kthNode`).",
      algorithmicPattern: "In-place Linked List Segment Reversal",
      commonMistakes: [
        "Modifying `node.val` instead of node `next` links, which violates the problem requirement.",
        "Reversing a partial trailing group (`< k` nodes) and then trying to reverse it back, instead of checking `getKthNode` first.",
      ],
      edgeCases: [
        "`k == 1`: list must remain completely unchanged.",
        "`k > N` (or `k == N` when `N` is not a multiple): entire list stays unchanged if `k > N`, or fully reverses if `k == N`.",
      ],
      interviewTips: [
        "Walk through `temp == head` (first group updates `head`) vs subsequent groups (`prevLast.next = kthNode`) explicitly.",
        "Highlight why iterative beats recursive when `N = 10^5` and `k = 2` (stack safety + true `O(1)` space).",
      ],
      relatedProblemIds: [
        "reverse-a-ll",
        "rotate-a-ll",
        "sort-ll",
      ],
    },
  },
  {
    id: "rotate-a-ll",
    sequenceNumber: 200,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--hard",
    topicTitle: "FAQs (Hard)",
    title: "Rotate a LL",
    difficulty: "Core",
    topicTags: ["Linked List", "Arrays"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/rotate-a-ll",
      leetcodeUrl: "https://leetcode.com/problems/rotate-list/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/rotate-linked-list-right-k-places",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list of integers and a non-negative integer `k`, rotate the list to the right by `k` positions and return the updated head. Rotating right by 1 place moves the last node to the front of the list. Only rearrange node `next` pointers; do not modify node values.",
      inputFormat:
        "The head pointer/reference `head` of a singly linked list and an integer `k` denoting right shift count.",
      outputFormat:
        "Return the `ListNode*` / `ListNode` head of the right-rotated linked list.",
      constraints: [
        "0 <= number of nodes in the linked list <= 10^5",
        "-10^4 <= ListNode.val <= 10^4",
        "0 <= k <= 5 * 10^5",
        "k may exceed the length of the linked list",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 4, 5], k = 2",
          output: "[4, 5, 1, 2, 3]",
          explanation:
            "Shift 1 moves 5 to front -> [5, 1, 2, 3, 4]; shift 2 moves 4 to front -> [4, 5, 1, 2, 3].",
        },
        {
          input: "head = [1, 2, 3, 4, 5], k = 4",
          output: "[2, 3, 4, 5, 1]",
          explanation:
            "After 4 right shifts, the last 4 nodes [2, 3, 4, 5] move ahead of node 1.",
        },
        {
          input: "head = [1, 2, 3, 4, 5], k = 7",
          output: "[4, 5, 1, 2, 3]",
          explanation:
            "Rotating a 5-node list by 7 is equivalent to rotating by 7 % 5 = 2 places.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* rotateRight(ListNode* head, int k)` | Java: `public ListNode rotateRight(ListNode head, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Simulate k Single Right Rotations",
      intuition: {
        thinking:
          "Rotating right by 1 position simply detaches the tail node and prepends it before `head`. Performing this single-step operation `k` consecutive times literally reproduces the problem specification.",
        coreIdea:
          "Repeat `k` times: scan from `head` to find the penultimate node `prev` and tail `last`, set `prev.next = null`, `last.next = head`, and `head = last`.",
        whyItWorks:
          "Every iteration preserves all `N` nodes and shifts the entire chain one slot right; after `k` iterations the list is rotated by `k` places.",
      },
      visual: {
        title: "Step-by-Step Right Rotation on [1, 2, 3, 4, 5], k = 2",
        caption: "Each pass finds the tail, disconnects it from its predecessor, and prepends it to head.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initial",
              statusNote: "k = 2 remaining",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5 (tail)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Rotation 1",
              statusNote: "Move tail 5 to front",
              cells: [
                { label: "5 (new head)", highlight: "accent" },
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "4 (tail)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Rotation 2",
              statusNote: "Move tail 4 to front (done)",
              cells: [
                { label: "4 (new head)", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Penultimate Pointer (prev)",
            desc: "Walks to the second-last node each round so the old tail can be cleanly detached.",
          },
          {
            label: "Head Prepend",
            desc: "Points the detached tail to the current head and updates head = tail.",
          },
        ],
        walkthroughSteps: [
          "Guard against empty, 1-node, or k = 0 lists.",
          "Shift 1: walk to 4 -> 5, set 4.next = null and 5.next = 1 -> [5, 1, 2, 3, 4].",
          "Shift 2: walk to 3 -> 4, set 3.next = null and 4.next = 5 -> [4, 5, 1, 2, 3].",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null || k <= 0`, return `head`.",
          "Repeat `k` times:",
          "Walk `prev = null, curr = head` until `curr.next == null`.",
          "Set `prev.next = null`, `curr.next = head`, and `head = curr`.",
          "Return `head` after `k` iterations.",
        ],
        pseudocode: `function rotateRight(head, k):
    if head == null or head.next == null or k <= 0: return head
    for step from 1 to k:
        prev <- null
        curr <- head
        while curr.next != null:
            prev <- curr
            curr <- curr.next
        prev.next <- null
        curr.next <- head
        head <- curr
    return head`,
      },
      code: {
        cpp: `#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    ListNode* rotateRight(ListNode* head, int k) {
        if (head == nullptr || head->next == nullptr || k <= 0) return head;

        for (int step = 0; step < k; ++step) {
            ListNode* prev = nullptr;
            ListNode* curr = head;
            while (curr->next != nullptr) {
                prev = curr;
                curr = curr->next;
            }
            // Detach tail and attach it before head
            prev->next = nullptr;
            curr->next = head;
            head = curr;
        }
        return head;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode rotateRight(ListNode head, int k) {
        if (head == null || head.next == null || k <= 0) return head;

        for (int step = 0; step < k; step++) {
            ListNode prev = null;
            ListNode curr = head;
            while (curr.next != null) {
                prev = curr;
                curr = curr.next;
            }
            // Move tail to front
            prev.next = null;
            curr.next = head;
            head = curr;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "The early check `head->next == nullptr` guarantees `prev` is always non-null after the `while` loop.",
          "With `N <= 10^5` and `k <= 5 * 10^5`, `O(N * k)` reaches ~`5 * 10^10` steps and exceeds time limits.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical `k` full tail-to-head rotations without modifying node values.",
      },
      complexity: {
        time: "O(N * k)",
        space: "O(1)",
        timeExplanation: "Each of the `k` single-place rotations scans all `N` nodes to reach the tail.",
        spaceExplanation: "Only two temporary pointers (`prev` and `curr`) are used.",
      },
    },
    optimized: {
      label: "Circular Ring + Cut at (N - k % N)",
      intuition: {
        thinking:
          "Rotating a list of length `N` by `N` positions brings every node right back to its starting spot, so only `k % N` rotations actually matter. Better yet, rotating right by `r = k % N` places simply breaks the list after the `(N - r)`-th node and stitches the tail onto `head`!",
        coreIdea:
          "Find length `len` and `tail` in one pass. Compute `k %= len`; if `k == 0`, return `head`. Link `tail.next = head` to close a temporary ring, advance `len - k - 1` steps from `head` to `newTail`, set `newHead = newTail.next`, and break the ring with `newTail.next = null`.",
        whyItWorks:
          "Moving the last `k % len` nodes to the front is identical to joining `tail -> head` and cutting immediately after the `(len - (k % len))`-th node.",
        bruteForceBottleneck:
          "Repeatedly scanning the entire list `k` times wastes `O(N * k)` operations, especially when `k >> N`.",
        eliminatedWork:
          "Modulo normalization collapses arbitrary `k` down to `< len`, and connecting `tail -> head` splits the list in a single cut.",
        techniqueUsed: "Modular length normalization + circular ring closure + single pointer cut.",
        comparisonWithBruteForce:
          "Reduces time complexity from `O(N * k)` down to `O(N)` (at most 2 passes) while maintaining strict `O(1)` auxiliary space.",
      },
      visual: {
        title: "Circular Link & Break Trace for [1, 2, 3, 4, 5], k = 2",
        caption: "Close 5 -> 1, cut after node (5 - 2 = 3rd node = 3), yielding new head 4 -> 5 -> 1 -> 2 -> 3 -> null.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "4", subLabel: "newHead", highlight: true },
            { value: "5", subLabel: "old tail -> 1" },
            { value: "1", subLabel: "old head" },
            { value: "2", subLabel: "" },
            { value: "3", subLabel: "newTail (cut!)", highlight: true },
          ],
        },
        components: [
          {
            label: "Modular Shift (k % len)",
            desc: "For len = 5 and k = 2 (or k = 7), k % 5 = 2 effective shifts; if 0, returns head immediately.",
          },
          {
            label: "Cut Point (len - k)",
            desc: "Node 3 (at 1-based position 5 - 2 = 3) becomes newTail; its successor node 4 becomes newHead.",
          },
        ],
        walkthroughSteps: [
          "Walk to tail (5) while counting len = 5; compute k = 2 % 5 = 2.",
          "Temporarily connect tail->next = head (5 -> 1) to form a ring.",
          "Move len - k - 1 = 2 hops from head (1 -> 2 -> 3) to reach newTail = 3; set newHead = 4 and 3->next = null.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null || k == 0`, return `head`.",
          "Initialize `tail = head` and `len = 1`; walk `tail` to the last node while incrementing `len`.",
          "Compute `k = k % len`. If `k == 0`, return `head` (no net shift).",
          "Close the list into a ring by setting `tail.next = head`.",
          "Advance `newTail = head` for `len - k - 1` steps, set `newHead = newTail.next`, and cut the ring via `newTail.next = null`.",
          "Return `newHead`.",
        ],
        pseudocode: `function rotateRight(head, k):
    if head == null or head.next == null or k == 0: return head
    tail <- head
    len <- 1
    while tail.next != null:
        tail <- tail.next
        len <- len + 1
    k <- k mod len
    if k == 0: return head
    tail.next <- head
    newTail <- head
    for i from 1 to len - k - 1:
        newTail <- newTail.next
    newHead <- newTail.next
    newTail.next <- null
    return newHead`,
      },
      code: {
        cpp: `#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    ListNode* rotateRight(ListNode* head, int k) {
        if (head == nullptr || head->next == nullptr || k == 0) return head;

        ListNode* tail = head;
        int len = 1;
        while (tail->next != nullptr) {
            tail = tail->next;
            len++;
        }

        k %= len;
        if (k == 0) return head;

        // Form a temporary cycle and cut at the (len - k)-th node
        tail->next = head;
        ListNode* newTail = head;
        for (int i = 1; i < len - k; ++i) {
            newTail = newTail->next;
        }

        ListNode* newHead = newTail->next;
        newTail->next = nullptr;
        return newHead;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode rotateRight(ListNode head, int k) {
        if (head == null || head.next == null || k == 0) return head;

        ListNode tail = head;
        int len = 1;
        while (tail.next != null) {
            tail = tail.next;
            len++;
        }

        k %= len;
        if (k == 0) return head;

        // Close into a ring and break after (len - k) nodes
        tail.next = head;
        ListNode newTail = head;
        for (int i = 1; i < len - k; i++) {
            newTail = newTail.next;
        }

        ListNode newHead = newTail.next;
        newTail.next = null;
        return newHead;
    }
}`,
        lineByLineNotes: [
          "Starting `len = 1` with `while (tail->next != nullptr)` finds both the list length and the exact `tail` node in a single pass.",
          "Checking `if (k == 0) return head;` BEFORE setting `tail->next = head` prevents leaving a cyclic list behind on full multiples of `len`.",
        ],
        equivalenceNote:
          "Both C++ and Java normalize `k % len`, temporarily link `tail` to `head`, and break after `len - k` nodes in identical `O(N)` steps.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "First pass counts `N` nodes; second pass walks `N - (k % N) < N` steps to the cut node.",
        spaceExplanation: "Only scalar integer `len` and pointer variables (`tail`, `newTail`, `newHead`) are allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeat single-step tail-to-head rotation `k` times",
          optimized: "Compute `k % len`, form cycle, cut after `len - k` nodes",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * k)`",
          optimized: "`O(N)` (independent of `k` magnitude)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple incremental simulation for tiny `k`",
          optimized: "Handles arbitrarily huge `k` (e.g., `5 * 10^5` or `10^9`) in linear time",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out when `N` and `k` are large",
          optimized: "Temporarily creates a cycle that must always be broken before returning",
        },
      ],
      preferableReason:
        "Modulo reduction + circular ring cutting turns `O(N * k)` into a guaranteed `O(N)` solution regardless of how large `k` is, with zero extra space.",
      tradeoffNote:
        "An alternative `O(N)` approach uses fast/slow pointers separated by `k % len`, which still requires first computing `len` when `k >= N`—so closing `tail -> head` and walking `len - k` directly uses the exact same `<= 2N` passes with simpler logic.",
    },
    takeaways: {
      keyConcept: "Right-rotating by `k` is equivalent to left-rotating by `len - (k % len)` after closing the tail back to `head`.",
      algorithmicPattern: "Modular Wrap + Circular Linked List Cut",
      commonMistakes: [
        "Forgetting `k %= len` when `k >= len` (e.g., `k = 7` on length 5), causing out-of-bounds loop counts.",
        "Closing `tail->next = head` before checking `k % len == 0`, accidentally returning a circular linked list when `k` is a multiple of `len`.",
      ],
      edgeCases: [
        "Empty list (`head == null`) or 1-node list: immediately return `head`.",
        "`k == 0` or `k` is an exact multiple of `len` (e.g., `k = 5` on length 5): returns original `head` untouched.",
      ],
      interviewTips: [
        "Highlight early on that `k` can exceed `N`, immediately motivating `len` calculation + modulo reduction.",
        "Trace `newTail` off-by-one indexing carefully: `for (i = 1; i < len - k; i++)` moves `len - k - 1` steps to land on the `(len - k)`-th 1-based node.",
      ],
      relatedProblemIds: [
        "reverse-ll-in-group-of-given-size-k",
        "remove-nth-node-from-the-back-of-the-ll",
        "reverse-a-ll",
      ],
    },
  },
  {
    id: "merge-sorted-lists-",
    sequenceNumber: 201,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--hard",
    topicTitle: "FAQs (Hard)",
    title: "Merge two Sorted Lists",
    difficulty: "Basic",
    topicTags: ["Linked List", "Recursion & Backtracking"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/merge-sorted-lists-",
      leetcodeUrl: "https://leetcode.com/problems/merge-two-sorted-lists/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/merge-two-sorted-linked-lists",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the heads `list1` and `list2` of two singly linked lists whose values are already sorted in non-decreasing order, merge all nodes from both lists into one sorted singly linked list and return its head.",
      inputFormat:
        "Two linked list head pointers/references `list1` and `list2`, each sorted in non-decreasing order.",
      outputFormat:
        "Return the `ListNode*` / `ListNode` head of the combined sorted linked list.",
      constraints: [
        "0 <= number of nodes in list1, list2 <= 5 * 10^4",
        "-10^4 <= ListNode.val <= 10^4",
        "Both list1 and list2 are sorted in non-decreasing order",
      ],
      examples: [
        {
          input: "list1 = [2, 4, 7, 9], list2 = [1, 2, 5, 6]",
          output: "[1, 2, 2, 4, 5, 6, 7, 9]",
          explanation:
            "Nodes from both lists are interleaved in sorted order, keeping both copies of duplicate value 2.",
        },
        {
          input: "list1 = [1, 2, 3, 4], list2 = [5, 6, 10]",
          output: "[1, 2, 3, 4, 5, 6, 10]",
          explanation:
            "Every element of list1 precedes list2, so list1 nodes come first followed by list2.",
        },
        {
          input: "list1 = [0, 2], list2 = [1, 3, 5, 6]",
          output: "[0, 1, 2, 3, 5, 6]",
          explanation:
            "Alternating comparison picks 0, 1, 2 before appending remaining suffix [3, 5, 6] from list2.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* mergeTwoLists(ListNode* list1, ListNode* list2)` | Java: `public ListNode mergeTwoLists(ListNode list1, ListNode list2)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Collect All Values, Sort & Rebuild",
      intuition: {
        thinking:
          "If we ignore the fact that `list1` and `list2` are already sorted, we can dump all node values from both lists into a single array, sort that array with a library sorter, and build a brand-new linked list from the sorted integers.",
        coreIdea:
          "Traverse `list1` and `list2` pushing every `val` into a dynamic array `vals`, call `sort(vals)`, and allocate fresh `ListNode` objects chained via a dummy sentinel.",
        whyItWorks:
          "Sorting the multiset union of all values guarantees non-decreasing order regardless of how the two input lists are arranged.",
      },
      visual: {
        title: "Array-Collect & Sort for [2, 4, 7, 9] + [1, 2, 5, 6]",
        caption: "All 8 node values are buffered, sorted, and materialized into new nodes.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "success" },
            { index: "1", value: "2", highlight: "success" },
            { index: "2", value: "2", highlight: "accent" },
            { index: "3", value: "4", highlight: "accent" },
            { index: "4", value: "5", highlight: "accent" },
            { index: "5", value: "6", highlight: "accent" },
            { index: "6", value: "7", highlight: "accent" },
            { index: "7", value: "9", highlight: "accent" },
          ],
          pointers: [{ label: "sorted vals[]", cellIndex: 0, color: "success" }],
        },
        components: [
          {
            label: "Value Buffer (vals[])",
            desc: "Collects N + M integers in heap memory prior to sorting.",
          },
          {
            label: "Node Reconstruction",
            desc: "Allocates N + M brand-new ListNode instances in sorted order.",
          },
        ],
        walkthroughSteps: [
          "Collect [2, 4, 7, 9] from list1 and [1, 2, 5, 6] from list2 into vals[].",
          "Sort vals[] in O((N + M) log(N + M)) time -> [1, 2, 2, 4, 5, 6, 7, 9].",
          "Allocate a fresh linked list from vals[] and return dummy.next.",
        ],
      },
      algorithm: {
        steps: [
          "Create an empty array/list `vals`.",
          "Walk `list1` and push all values into `vals`; do the same for `list2`.",
          "Sort `vals` in non-decreasing order.",
          "Create a dummy node `dummy` and append one new `ListNode(v)` for each `v` in `vals`.",
          "Return `dummy.next`.",
        ],
        pseudocode: `function mergeTwoLists(list1, list2):
    vals <- []
    while list1 != null:
        vals.append(list1.val); list1 <- list1.next
    while list2 != null:
        vals.append(list2.val); list2 <- list2.next
    sort(vals)
    dummy <- ListNode(-1)
    tail <- dummy
    for v in vals:
        tail.next <- ListNode(v)
        tail <- tail.next
    return dummy.next`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        vector<int> vals;
        for (ListNode* p = list1; p != nullptr; p = p->next) vals.push_back(p->val);
        for (ListNode* p = list2; p != nullptr; p = p->next) vals.push_back(p->val);

        sort(vals.begin(), vals.end());

        ListNode dummy(-1);
        ListNode* tail = &dummy;
        for (int v : vals) {
            tail->next = new ListNode(v);
            tail = tail->next;
        }
        return dummy.next;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode p = list1; p != null; p = p.next) vals.add(p.val);
        for (ListNode p = list2; p != null; p = p.next) vals.add(p.val);

        Collections.sort(vals);

        ListNode dummy = new ListNode(-1);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Stack-allocated `ListNode dummy(-1)` in C++ avoids leaking a dummy node on the heap.",
          "If both lists are empty, `vals` is empty and `dummy.next` cleanly returns `nullptr` / `null`.",
        ],
        equivalenceNote:
          "Both C++ and Java sort all extracted values and construct identical fresh linked chains.",
      },
      complexity: {
        time: "O((N + M) log(N + M))",
        space: "O(N + M)",
        timeExplanation: "Extracting takes `O(N + M)`, sorting takes `O((N + M) log(N + M))`, and rebuilding takes `O(N + M)`.",
        spaceExplanation: "Stores `N + M` integers in `vals` and allocates `N + M` new `ListNode` objects.",
      },
    },
    optimized: {
      label: "In-Place Two-Pointer Merge with Dummy Sentinel",
      intuition: {
        thinking:
          "Both lists are already sorted from head to tail, so at every step the overall smallest remaining node must be either `list1` or `list2`—just like the merge step of Merge Sort! By stitching existing nodes directly onto a dummy sentinel tail, we don't need to sort or allocate new nodes.",
        coreIdea:
          "Create a dummy sentinel `dummy` and a `tail` cursor. Repeatedly compare `list1.val <= list2.val`, attach the smaller head node to `tail.next`, advance that list pointer and `tail`, and once either list empties, attach the remaining non-null list in `O(1)`.",
        whyItWorks:
          "Invariant: `dummy.next .. tail` is always sorted and contains all nodes smaller than or equal to the current heads of `list1` and `list2`. Choosing `min(list1.val, list2.val)` preserves non-decreasing order.",
        bruteForceBottleneck:
          "Ignores existing sorted order, incurring an unnecessary `O((N + M) log(N + M))` sort and `O(N + M)` heap allocations.",
        eliminatedWork:
          "Eliminates sorting and new node allocations entirely; each comparison finalizes one node's `next` link in `O(1)`.",
        techniqueUsed: "Two-pointer linear merge with sentinel dummy node.",
        comparisonWithBruteForce:
          "Improves time from `O((N + M) log(N + M))` to `O(N + M)` and reduces auxiliary space from `O(N + M)` down to `O(1)`.",
      },
      visual: {
        title: "In-Place Merge of [2, 4, 7, 9] and [1, 2, 5, 6]",
        caption: "Dummy sentinel links nodes in sorted order, ending by attaching remaining [7 -> 9] directly.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "from L2", highlight: true },
            { value: "2", subLabel: "from L1" },
            { value: "2", subLabel: "from L2", highlight: true },
            { value: "4", subLabel: "from L1" },
            { value: "5", subLabel: "from L2", highlight: true },
            { value: "6", subLabel: "from L2", highlight: true },
            { value: "7", subLabel: "L1 suffix" },
            { value: "9", subLabel: "L1 suffix" },
          ],
        },
        components: [
          {
            label: "Dummy Sentinel (dummy)",
            desc: "Eliminates special-case branching for choosing the very first head node.",
          },
          {
            label: "O(1) Remainder Attach",
            desc: "Once L2 becomes null after 6, tail->next = list1 attaches [7 -> 9] in a single pointer write.",
          },
        ],
        walkthroughSteps: [
          "Compare 2 vs 1 -> attach 1 (L2); compare 2 vs 2 -> attach 2 (L1); compare 4 vs 2 -> attach 2 (L2).",
          "Continue choosing smaller heads: 4 (L1), 5 (L2), 6 (L2) until L2 reaches null.",
          "Attach remaining L1 ([7 -> 9]) directly via tail->next = list1 and return dummy.next.",
        ],
      },
      algorithm: {
        steps: [
          "Create a sentinel node `dummy(-1)` and set `tail = &dummy` (`tail = dummy`).",
          "While `list1 != null && list2 != null`: if `list1.val <= list2.val`, attach `tail.next = list1` and advance `list1 = list1.next`; else attach `tail.next = list2` and advance `list2 = list2.next`. Then advance `tail = tail.next`.",
          "Attach whichever list still has remaining nodes: `tail.next = (list1 != null) ? list1 : list2`.",
          "Return `dummy.next`.",
        ],
        pseudocode: `function mergeTwoLists(list1, list2):
    dummy <- ListNode(-1)
    tail <- dummy
    while list1 != null and list2 != null:
        if list1.val <= list2.val:
            tail.next <- list1
            list1 <- list1.next
        else:
            tail.next <- list2
            list2 <- list2.next
        tail <- tail.next
    tail.next <- (list1 != null) ? list1 : list2
    return dummy.next`,
      },
      code: {
        cpp: `#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        ListNode dummy(-1);
        ListNode* tail = &dummy;

        while (list1 != nullptr && list2 != nullptr) {
            if (list1->val <= list2->val) {
                tail->next = list1;
                list1 = list1->next;
            } else {
                tail->next = list2;
                list2 = list2->next;
            }
            tail = tail->next;
        }

        // Attach whichever list still has nodes in O(1)
        tail->next = (list1 != nullptr) ? list1 : list2;
        return dummy.next;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(-1);
        ListNode tail = dummy;

        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                tail.next = list1;
                list1 = list1.next;
            } else {
                tail.next = list2;
                list2 = list2.next;
            }
            tail = tail.next;
        }

        // Directly splice the remaining non-empty tail
        tail.next = (list1 != null) ? list1 : list2;
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Using `<=` preserves relative stability by taking from `list1` before `list2` on equal values.",
          "Once one list ends, splicing the entire remaining chain with a single assignment avoids an extra `while` loop.",
        ],
        equivalenceNote:
          "Both C++ and Java reuse input nodes in-place via a dummy sentinel and return `dummy.next`.",
      },
      complexity: {
        time: "O(N + M)",
        space: "O(1)",
        timeExplanation: "Each comparison advances either `list1` or `list2`, so the `while` loop runs at most `N + M` times.",
        spaceExplanation: "Only a constant sentinel node (`dummy`) and pointer `tail` are used (zero recursion stack).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Collect all values into array, sort, rebuild new nodes",
          optimized: "Two-pointer in-place merge using a dummy sentinel",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O((N + M) log(N + M))`",
          optimized: "`O(N + M)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N + M)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even if input lists were unsorted",
          optimized: "Linear time, zero extra heap allocations, no recursion stack overflow",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes `O(N + M)` memory and `log(N + M)` factor",
          optimized: "Rewires input lists in-place (callers cannot keep unmerged lists)",
        },
      ],
      preferableReason:
        "In-place two-pointer merging exploits the sorted precondition to run in optimal `O(N + M)` time and `O(1)` auxiliary space.",
      tradeoffNote:
        "A recursive `mergeTwoLists` solution also runs in `O(N + M)` time, but uses `O(N + M)` call-stack space (up to `10^5` frames when `N = M = 5 * 10^4`); the iterative dummy-node version stays strictly `O(1)` in space.",
    },
    takeaways: {
      keyConcept: "A sentinel `dummy` node plus two advancing cursors merges two sorted linked lists in one linear pass without extra allocations.",
      algorithmicPattern: "Two-Pointer Linear Merge with Dummy Sentinel",
      commonMistakes: [
        "Using `while (list1 != null || list2 != null)` to step through the remaining suffix one node at a time instead of `tail.next = list1 != null ? list1 : list2` (or worse, dereferencing a null pointer inside the loop).",
        "Returning `dummy` instead of `dummy.next`, accidentally prepending `-1` to the output.",
      ],
      edgeCases: [
        "Either or both input lists are `null`: cleanly returns the other list or `null`.",
        "All elements of one list are smaller than the other (disjoint value ranges) or contain duplicate values across lists.",
      ],
      interviewTips: [
        "Always point out why iterative dummy-node merging beats recursive merging on stack space (`O(1)` vs `O(N + M)`).",
        "Mention this subroutine directly underpins `Sort LL` (Merge Sort on linked lists) and `Flattening of LL`.",
      ],
      relatedProblemIds: [
        "sort-ll",
        "flattening-of-ll",
        "add-two-numbers-in-ll",
      ],
    },
  },
  {
    id: "flattening-of-ll",
    sequenceNumber: 202,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--hard",
    topicTitle: "FAQs (Hard)",
    title: "Flattening of LL",
    difficulty: "Pro",
    topicTags: ["Linked List"],
    patternTags: ["K-way Merge"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/flattening-of-ll",
      leetcodeUrl: "https://leetcode.com/problems/merge-k-sorted-lists/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/flatten-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a multi-level linked list with `n` top-level nodes where every node contains a `next` pointer (connecting top-level heads horizontally) and a `child` pointer (connecting a sorted vertical sublist in non-decreasing order), flatten all nodes into a single sorted chain connected exclusively via `child` pointers and return its head. Clear horizontal `next` pointers on the resulting flattened chain.",
      inputFormat:
        "The top-level head node `head` of a 2D linked list where `next` links the `n` column heads and `child` links each column's sorted values.",
      outputFormat:
        "Return the `ListNode*` / `ListNode` head of a single sorted chain linked through `child` pointers (`next` set to `null`).",
      constraints: [
        "1 <= n <= 100 (number of horizontal head nodes)",
        "1 <= number of nodes in each child list <= 100",
        "0 <= ListNode.val <= 1000",
        "Every vertical child list is sorted in non-decreasing order",
      ],
      examples: [
        {
          input: "columns = [[3], [2, 10], [1, 7, 11, 12], [4, 9], [5, 6, 8]]",
          output: "1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 9 -> 10 -> 11 -> 12 (via child)",
          explanation:
            "All 12 nodes across the 5 vertical child lists are merged into one sorted chain linked by child pointers.",
        },
        {
          input: "columns = [[4, 10], [2, 5, 20], [12, 13, 16, 17]]",
          output: "2 -> 4 -> 5 -> 10 -> 12 -> 13 -> 16 -> 17 -> 20 (via child)",
          explanation:
            "Merging the 3 sorted vertical chains produces all 9 values in sorted order via child links.",
        },
        {
          input: "columns = [[2, 4, 5], [1, 5], [5, 7, 8]]",
          output: "1 -> 2 -> 4 -> 5 -> 5 -> 5 -> 7 -> 8 (via child)",
          explanation:
            "Duplicate values (three 5s across sublists) are all preserved in non-decreasing order.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* flattenLinkedList(ListNode* &head)` (note pass-by-reference `head`) | Java: `public ListNode flattenLinkedList(ListNode head)` inside `class Solution` (`ListNode` has `val`, `next`, `child`).",
    },
    bruteForce: {
      label: "Extract All Values, Sort & Rebuild Child Chain",
      intuition: {
        thinking:
          "Because each node lives on one of the vertical `child` chains hanging off the horizontal `next` backbone, walking all horizontal heads and then walking down each `child` pointer visits every single node. Sorting all collected integers and allocating a fresh `child`-linked list avoids pointer juggling completely.",
        coreIdea:
          "Perform a 2D traversal (outer `curr` via `next`, inner `vert` via `child`) to push all `N` values into an array, sort the array, and construct a single vertical `child`-linked chain.",
        whyItWorks:
          "Visiting every horizontal head and every node along its `child` pointer collects the complete multiset of `N` values; sorting produces global non-decreasing order.",
      },
      visual: {
        title: "2D Collect & Sort on [[3], [2, 10], [1, 7, 11, 12], [4, 9], [5, 6, 8]]",
        caption: "All 12 values across 5 columns are extracted, sorted, and rebuilt along child pointers.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "success" },
            { index: "1", value: "2", highlight: "success" },
            { index: "2", value: "3", highlight: "accent" },
            { index: "3", value: "4", highlight: "accent" },
            { index: "4", value: "5", highlight: "accent" },
            { index: "5", value: "6", highlight: "accent" },
            { index: "6", value: "7", highlight: "accent" },
            { index: "7", value: "8", highlight: "accent" },
            { index: "8", value: "9", highlight: "accent" },
            { index: "9", value: "10", highlight: "accent" },
            { index: "10", value: "11", highlight: "accent" },
            { index: "11", value: "12", highlight: "accent" },
          ],
          pointers: [{ label: "sorted N=12", cellIndex: 0, color: "success" }],
        },
        components: [
          {
            label: "2D Traversal",
            desc: "Outer loop follows next (5 horizontal heads); inner loop follows child down each column.",
          },
          {
            label: "Sorted Rebuild",
            desc: "Allocates 12 new ListNode objects chained solely through child pointers (next = null).",
          },
        ],
        walkthroughSteps: [
          "Walk columns 3, 2->10, 1->7->11->12, 4->9, 5->6->8 and append all 12 integers to vals[].",
          "Sort vals[] in O(N log N) time -> [1, 2, 3, ..., 12].",
          "Construct a fresh child-linked list from vals[], update head, and return it.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "Collect every value into array `vals` by traversing `curr` over `next` and `vert` over `child`.",
          "Sort `vals` in non-decreasing order.",
          "Allocate a chain of new nodes linked via `child` pointers (leaving `next = null`) for each element in `vals`.",
          "Update `head` to the new chain's head (for C++ reference parameter) and return it.",
        ],
        pseudocode: `function flattenLinkedList(head):
    if head == null: return null
    vals <- []
    curr <- head
    while curr != null:
        vert <- curr
        while vert != null:
            vals.append(vert.val)
            vert <- vert.child
        curr <- curr.next
    sort(vals)
    dummy <- ListNode(0)
    tail <- dummy
    for v in vals:
        tail.child <- ListNode(v)
        tail <- tail.child
    head <- dummy.child
    return head`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode *child;
    ListNode() : val(0), next(nullptr), child(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr), child(nullptr) {}
    ListNode(int data1, ListNode *next1, ListNode *child1)
        : val(data1), next(next1), child(child1) {}
};
#endif

class Solution {
public:
    ListNode* flattenLinkedList(ListNode* &head) {
        if (head == nullptr) return nullptr;

        vector<int> vals;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            for (ListNode* vert = curr; vert != nullptr; vert = vert->child) {
                vals.push_back(vert->val);
            }
        }

        sort(vals.begin(), vals.end());

        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int v : vals) {
            tail->child = new ListNode(v);
            tail = tail->child;
        }
        head = dummy.child;
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition for singly Linked List
class ListNode {
    int val;
    ListNode next;
    ListNode child;
    ListNode() { val = 0; next = null; child = null; }
    ListNode(int data1) { val = data1; next = null; child = null; }
    ListNode(int data1, ListNode next1, ListNode next2) {
        val = data1;
        next = next1;
        child = next2;
    }
}
*/

class Solution {
    public ListNode flattenLinkedList(ListNode head) {
        if (head == null) return null;

        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            for (ListNode vert = curr; vert != null; vert = vert.child) {
                vals.add(vert.val);
            }
        }

        Collections.sort(vals);

        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.child = new ListNode(v);
            tail = tail.child;
        }
        return dummy.child;
    }
}`,
        lineByLineNotes: [
          "Assigning `head = dummy.child` in C++ honors the `ListNode* &head` reference signature in case the caller reads `head` directly.",
          "Newly constructed nodes automatically have `next = nullptr/null` and link purely through `child`.",
        ],
        equivalenceNote:
          "Both C++ and Java traverse the 2D structure, sort all `N` values, and build an identical vertical `child` list.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation: "Where `N` is the total number of nodes across all sublists; sorting takes `O(N log N)`.",
        spaceExplanation: "Stores `N` values in `vals` and allocates `N` new `ListNode` objects.",
      },
    },
    optimized: {
      label: "Min-Heap K-Way In-Place Merge",
      intuition: {
        thinking:
          "Each of the `n` vertical `child` lists is already sorted! Rather than flattening everything blindly and re-sorting `N` items, we only ever need the minimum among the `n` active heads at any moment—the classic K-way merge pattern.",
        coreIdea:
          "Push all `n` horizontal head nodes into a min-heap ordered by `val` (detaching their `next` pointers). Repeatedly pop the minimum node, append it to `tail.child`, and if `node.child != null`, push `node.child` into the min-heap.",
        whyItWorks:
          "Since each column is sorted along `child`, the global minimum remaining element is always one of the at-most-`n` column heads currently sitting in the min-heap. Rewiring existing nodes in-place avoids allocating any new `ListNode`s.",
        bruteForceBottleneck:
          "Ignores the pre-sorted column invariant, doing `O(N log N)` comparisons and allocating `O(N)` buffer + `O(N)` new nodes.",
        eliminatedWork:
          "Shrinks the logarithmic factor from `log N` down to `log n` (`n` = number of columns) and eliminates all new node allocations.",
        techniqueUsed: "K-way merge using a binary min-heap (`priority_queue` / `PriorityQueue`).",
        comparisonWithBruteForce:
          "Improves time from `O(N log N)` to `O(N log n)` and cuts auxiliary space from `O(N)` down to `O(n)`.",
      },
      visual: {
        title: "Min-Heap K-Way Merge on 5 Sorted Columns",
        caption: "Heap holds at most 5 active column heads; popping minimum pushes its child successor.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init Heap (5 heads)",
              statusNote: "Push [3, 2, 1, 4, 5]",
              cells: [
                { label: "Min: 1", highlight: "success" },
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pop 1, Push 7",
              statusNote: "Output: [1]; push 1->child (7)",
              cells: [
                { label: "Min: 2", highlight: "success" },
                { label: "3", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pop 2, Push 10",
              statusNote: "Output: [1, 2]; push 2->child (10)",
              cells: [
                { label: "Min: 3", highlight: "success" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "10", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Drain Remaining",
              statusNote: "Final child chain length = 12",
              cells: [
                { label: "1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 9 -> 10 -> 11 -> 12", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Min-Heap (Size <= n)",
            desc: "Tracks only the smallest unconsumed node from each of the n columns.",
          },
          {
            label: "In-Place Child Rewiring",
            desc: "Clears node.next = null and appends node directly to tail.child without allocating new ListNodes.",
          },
        ],
        walkthroughSteps: [
          "Push all 5 horizontal heads (3, 2, 1, 4, 5) into the min-heap while clearing next links.",
          "Pop minimum (1), attach to tail->child, and push its child (7); repeat with (2) -> push (10), (3) -> no child.",
          "Continue popping and pushing successors until the heap is empty, setting head = dummy.child.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "Initialize a min-heap ordered by `node.val`.",
          "Walk `curr = head` across horizontal `next` links: save `nxt = curr.next`, set `curr.next = null`, push `curr` into the min-heap, and move `curr = nxt`.",
          "Create `dummy(0)` with `tail = dummy`.",
          "While the min-heap is non-empty: pop `node`, set `node.next = null`, link `tail.child = node`, advance `tail = node`, and if `node.child != null`, push `node.child`.",
          "Set `tail.child = null`, assign `head = dummy.child`, and return `head`.",
        ],
        pseudocode: `function flattenLinkedList(head):
    if head == null: return null
    pq <- MinHeap ordered by node.val
    curr <- head
    while curr != null:
        nxt <- curr.next
        curr.next <- null
        pq.push(curr)
        curr <- nxt
    dummy <- ListNode(0)
    tail <- dummy
    while not pq.empty():
        node <- pq.pop()
        node.next <- null
        tail.child <- node
        tail <- node
        if node.child != null:
            pq.push(node.child)
    tail.child <- null
    head <- dummy.child
    return head`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode *child;
    ListNode() : val(0), next(nullptr), child(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr), child(nullptr) {}
    ListNode(int data1, ListNode *next1, ListNode *child1)
        : val(data1), next(next1), child(child1) {}
};
#endif

class Solution {
private:
    struct NodeMinCmp {
        bool operator()(const ListNode* a, const ListNode* b) const {
            return a->val > b->val;
        }
    };

public:
    ListNode* flattenLinkedList(ListNode* &head) {
        if (head == nullptr) return nullptr;

        priority_queue<ListNode*, vector<ListNode*>, NodeMinCmp> pq;
        ListNode* curr = head;
        while (curr != nullptr) {
            ListNode* nxt = curr->next;
            curr->next = nullptr;
            pq.push(curr);
            curr = nxt;
        }

        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (!pq.empty()) {
            ListNode* node = pq.top();
            pq.pop();
            node->next = nullptr;
            tail->child = node;
            tail = node;
            if (node->child != nullptr) {
                pq.push(node->child);
            }
        }
        tail->child = nullptr;

        head = dummy.child;
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition for singly Linked List
class ListNode {
    int val;
    ListNode next;
    ListNode child;
    ListNode() { val = 0; next = null; child = null; }
    ListNode(int data1) { val = data1; next = null; child = null; }
    ListNode(int data1, ListNode next1, ListNode next2) {
        val = data1;
        next = next1;
        child = next2;
    }
}
*/

class Solution {
    public ListNode flattenLinkedList(ListNode head) {
        if (head == null) return null;

        PriorityQueue<ListNode> pq =
            new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));

        ListNode curr = head;
        while (curr != null) {
            ListNode nxt = curr.next;
            curr.next = null;
            pq.offer(curr);
            curr = nxt;
        }

        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        while (!pq.isEmpty()) {
            ListNode node = pq.poll();
            node.next = null;
            tail.child = node;
            tail = node;
            if (node.child != null) {
                pq.offer(node.child);
            }
        }
        tail.child = null;

        return dummy.child;
    }
}`,
        lineByLineNotes: [
          "Saving `nxt = curr->next` and setting `curr->next = nullptr` ensures every horizontal link is cleanly severed in the output.",
          "Using `Integer.compare(a.val, b.val)` in Java avoids subtraction overflow edge cases.",
        ],
        equivalenceNote:
          "Both C++ `priority_queue` (with `a->val > b->val` comparator) and Java `PriorityQueue` maintain at most `n` frontier nodes and produce identical in-place `child` chains.",
      },
      complexity: {
        time: "O(N log n)",
        space: "O(n)",
        timeExplanation:
          "Each of the `N` total nodes is pushed and popped from a min-heap of size at most `n` (number of horizontal heads) once.",
        spaceExplanation: "The heap holds at most `n` pointers at any time, and existing nodes are reused in-place.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "2D traversal + sort all `N` integers + allocate `N` new nodes",
          optimized: "Min-heap K-way merge rewiring existing `child` links",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N log N)`",
          optimized: "`O(N log n)` (`n <= N` horizontal heads)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` array + `O(N)` new nodes",
          optimized: "`O(n)` heap space, zero new node allocations",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even if child chains were unsorted",
          optimized: "Exploits sorted child chains, works in-place, scales cleanly to large `N`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes `O(N)` heap space and `log N` sort factor",
          optimized: "Uses `O(n)` heap overhead and mutates input `next`/`child` pointers",
        },
      ],
      preferableReason:
        "K-way min-heap merging utilizes the sorted sublists to reduce both time (`O(N log n)`) and space (`O(n)`) while rewiring nodes completely in-place.",
      tradeoffNote:
        "An alternative recursive 2-way merge (`merge(head, flatten(head->next))`) uses `O(n)` recursion stack (zero heap priority queue) and works cleanly when `n <= 100`, but has `O(n * N)` worst-case time because early columns are re-merged up to `n` times; the min-heap guarantees `O(N log n)` even when `n` scales large.",
    },
    takeaways: {
      keyConcept: "Treat the `n` sorted vertical `child` lists as `n` sorted streams and merge them in `O(N log n)` via a min-heap of size `n`.",
      algorithmicPattern: "K-Way Merge (Priority Queue)",
      commonMistakes: [
        "Forgetting to set `next = null` on nodes in the flattened list, leaving horizontal cross-links behind.",
        "In C++, ignoring the pass-by-reference parameter `ListNode* &head` when the caller inspects `head` instead of only the return value.",
      ],
      edgeCases: [
        "Single horizontal node (`n = 1`) with a vertical child chain: already sorted, returned cleanly with `next = null`.",
        "Uneven child chain lengths and duplicate values spanning multiple columns.",
      ],
      interviewTips: [
        "Contrast recursive 2-way merging (`O(n * N)` time, `O(n)` stack) against min-heap K-way merging (`O(N log n)` time, `O(n)` heap) and divide-and-conquer merging (`O(N log n)` time).",
        "Explicitly verify whether output must connect via `child` (TUF) vs `next` (LeetCode 23) before coding.",
      ],
      relatedProblemIds: [
        "merge-sorted-lists-",
        "sort-ll",
        "reverse-ll-in-group-of-given-size-k",
      ],
    },
  },
  {
    id: "sort-ll",
    sequenceNumber: 203,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--hard",
    topicTitle: "FAQs (Hard)",
    title: "Sort LL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Divide and Conquer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/sort-ll",
      leetcodeUrl: "https://leetcode.com/problems/sort-list/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/sort-a-linked-list-using-merge-sort",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list of integers, sort its nodes in non-decreasing order of their values and return the head of the sorted list.",
      inputFormat: "The head pointer/reference `head` of a singly linked list.",
      outputFormat:
        "Return the `ListNode*` / `ListNode` head of the linked list sorted in ascending (non-decreasing) order.",
      constraints: [
        "0 <= number of nodes in the linked list <= 1000",
        "-10^4 <= ListNode.val <= 10^4",
      ],
      examples: [
        {
          input: "head = [5, 6, 1, 2, 1]",
          output: "[1, 1, 2, 5, 6]",
          explanation: "Sorting [5, 6, 1, 2, 1] in non-decreasing order yields [1, 1, 2, 5, 6].",
        },
        {
          input: "head = [6, 5, -1, -2, -3]",
          output: "[-3, -2, -1, 5, 6]",
          explanation: "Negative values precede positive values in ascending order.",
        },
        {
          input: "head = [-1, -2, -3, -1]",
          output: "[-3, -2, -1, -1]",
          explanation: "Duplicate negative values remain adjacent in sorted order.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* sortList(ListNode* head)` | Java: `public ListNode sortList(ListNode head)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Copy Values to Array, Sort & Write Back",
      intuition: {
        thinking:
          "Arrays enjoy `O(1)` random access and standard `O(N log N)` sorting algorithms. By extracting node values into an array, sorting that array, and copying sorted values back into the existing linked list nodes, we skip all pointer splitting and merging.",
        coreIdea:
          "Collect all `node.val` values into an auxiliary array, sort it, then traverse the linked list once more overwriting each node's `.val` field.",
        whyItWorks:
          "Both traversals touch the exact same `N` nodes in sequence, so assigning the `i`-th sorted element to the `i`-th node produces a sorted list.",
      },
      visual: {
        title: "Array Sort & Overwrite Trace on [5, 6, 1, 2, 1]",
        caption: "Values are extracted to a buffer, sorted in O(N log N), and written back into nodes.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "success" },
            { index: "1", value: "1", highlight: "success" },
            { index: "2", value: "2", highlight: "accent" },
            { index: "3", value: "5", highlight: "accent" },
            { index: "4", value: "6", highlight: "accent" },
          ],
          pointers: [{ label: "write-back idx 0", cellIndex: 0, color: "success" }],
        },
        components: [
          {
            label: "Auxiliary Value Array",
            desc: "Buffers all N node integers so standard library O(N log N) sorting can run.",
          },
          {
            label: "In-Place Value Write-Back",
            desc: "Overwrites ListNode.val sequentially without altering next links.",
          },
        ],
        walkthroughSteps: [
          "Extract [5, 6, 1, 2, 1] from head into vals[].",
          "Sort vals[] -> [1, 1, 2, 5, 6].",
          "Walk head again and assign vals[0..4] back into the 5 nodes.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, return `head`.",
          "Walk `head` and push each node's `val` into `vals`.",
          "Sort `vals` in ascending order.",
          "Walk `curr = head` with index `i = 0`, setting `curr.val = vals[i++]`.",
          "Return `head`.",
        ],
        pseudocode: `function sortList(head):
    if head == null or head.next == null: return head
    vals <- []
    curr <- head
    while curr != null:
        vals.append(curr.val)
        curr <- curr.next
    sort(vals)
    curr <- head
    for v in vals:
        curr.val <- v
        curr <- curr.next
    return head`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
public:
    ListNode* sortList(ListNode* head) {
        if (head == nullptr || head->next == nullptr) return head;

        vector<int> vals;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->val);
        }

        sort(vals.begin(), vals.end());

        ListNode* curr = head;
        for (int v : vals) {
            curr->val = v;
            curr = curr->next;
        }
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;

        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.val);
        }

        Collections.sort(vals);

        ListNode curr = head;
        int idx = 0;
        while (curr != null) {
            curr.val = vals.get(idx++);
            curr = curr.next;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Mutates `.val` rather than links, which fails if a problem restricts changing node values or expects physical node reordering.",
          "Allocates `O(N)` extra heap memory for the value buffer.",
        ],
        equivalenceNote:
          "Both C++ and Java sort an auxiliary integer container and overwrite node values in place.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation: "Sorting `N` integers takes `O(N log N)` time, plus two `O(N)` linear passes.",
        spaceExplanation: "Maintains an auxiliary array/list of size `N` (plus `O(log N)` sort stack).",
      },
    },
    optimized: {
      label: "Top-Down Linked List Merge Sort",
      intuition: {
        thinking:
          "Unlike QuickSort (which relies on backward/random access) or HeapSort (which needs index arithmetic `2i + 1`), Merge Sort is tailor-made for singly linked lists: finding the middle takes `O(N)` via slow/fast pointers, splitting is a single `mid.next = null` write, and merging two sorted lists takes `O(1)` extra heap memory!",
        coreIdea:
          "Split the list into two halves using Tortoise-and-Hare (`fast` starting at `head.next` so `slow` stops at the left middle), set `mid.next = null`, recursively sort both halves, and merge them with the dummy-node two-pointer merge.",
        whyItWorks:
          "Starting `fast = head.next` guarantees even a 2-node list splits cleanly into `1 + 1` instead of `2 + 0` (preventing infinite recursion). Each recursion level splits the length in half (`O(log N)` depth) and merges `N` total nodes in `O(N)`.",
        bruteForceBottleneck:
          "Copies `N` integers into an external `O(N)` array and overwrites `.val` instead of rearranging nodes directly.",
        eliminatedWork:
          "Removes the `O(N)` heap array completely by splitting and merging existing `ListNode` links in-place.",
        techniqueUsed: "Divide and conquer (slow/fast middle split + in-place two-list merge).",
        comparisonWithBruteForce:
          "Preserves optimal `O(N log N)` worst-case time while eliminating the `O(N)` auxiliary heap array (`O(log N)` stack only) and reordering actual node links.",
      },
      visual: {
        title: "Merge Sort Split & Merge on [5, 6, 1, 2, 1]",
        caption: "Slow/fast finds left middle 1, splits [5,6,1] & [2,1], sorts halves to [1,5,6] & [1,2], and merges to [1,1,2,5,6].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "1. Split at Mid",
              statusNote: "fast = head->next stops slow at 1",
              cells: [
                { label: "Left: [5 -> 6 -> 1]", highlight: "accent" },
                { label: "Right: [2 -> 1]", highlight: "warn" },
              ],
            },
            {
              stepTitle: "2. Sort Halves",
              statusNote: "Recursive base cases length <= 1",
              cells: [
                { label: "Sorted Left: [1 -> 5 -> 6]", highlight: "accent" },
                { label: "Sorted Right: [1 -> 2]", highlight: "warn" },
              ],
            },
            {
              stepTitle: "3. In-Place Merge",
              statusNote: "Dummy sentinel stitches smallest heads",
              cells: [
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "6", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Left-Biased Middle (fast = head->next)",
            desc: "Ensures a 2-node list stops slow on node 0 so every split shrinks strictly.",
          },
          {
            label: "In-Place Merge",
            desc: "Reuses dummy sentinel to stitch sorted halves without allocating new list nodes.",
          },
        ],
        walkthroughSteps: [
          "Split [5, 6, 1, 2, 1] at slow = node(1) into [5, 6, 1] and [2, 1].",
          "Recursively sort [5, 6, 1] -> [1, 5, 6] and [2, 1] -> [1, 2].",
          "Merge [1, 5, 6] and [1, 2] in O(N) using a dummy sentinel -> [1, 1, 2, 5, 6].",
        ],
      },
      algorithm: {
        steps: [
          "Base case: if `head == null || head.next == null`, return `head`.",
          "Find left middle `mid = findMiddle(head)` by initializing `slow = head`, `fast = head.next`, advancing `slow` (+1) and `fast` (+2) while `fast != null && fast.next != null`.",
          "Split at `mid`: `rightHead = mid.next`, `mid.next = null`.",
          "Recursively sort `left = sortList(head)` and `right = sortList(rightHead)`.",
          "Merge `left` and `right` via `mergeTwoLists(left, right)` and return the merged head.",
        ],
        pseudocode: `function sortList(head):
    if head == null or head.next == null:
        return head
    mid <- findMiddle(head)
    rightHead <- mid.next
    mid.next <- null
    left <- sortList(head)
    right <- sortList(rightHead)
    return mergeTwoLists(left, right)`,
      },
      code: {
        cpp: `#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr) {}
    ListNode(int data1, ListNode *next1) : val(data1), next(next1) {}
};
#endif

class Solution {
private:
    ListNode* findMiddle(ListNode* head) {
        // Initialize fast = head->next so a 2-node list splits 1 + 1
        ListNode* slow = head;
        ListNode* fast = head->next;
        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;
        }
        return slow;
    }

    ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {
        ListNode dummy(-1);
        ListNode* tail = &dummy;
        while (l1 != nullptr && l2 != nullptr) {
            if (l1->val <= l2->val) {
                tail->next = l1;
                l1 = l1->next;
            } else {
                tail->next = l2;
                l2 = l2->next;
            }
            tail = tail->next;
        }
        tail->next = (l1 != nullptr) ? l1 : l2;
        return dummy.next;
    }

public:
    ListNode* sortList(ListNode* head) {
        if (head == nullptr || head->next == nullptr) return head;

        ListNode* mid = findMiddle(head);
        ListNode* rightHead = mid->next;
        mid->next = nullptr;

        ListNode* left = sortList(head);
        ListNode* right = sortList(rightHead);
        return mergeTwoLists(left, right);
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    private ListNode findMiddle(ListNode head) {
        // fast starts one step ahead so 2-node lists split evenly (1 + 1)
        ListNode slow = head;
        ListNode fast = head.next;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }

    private ListNode mergeTwoLists(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(-1);
        ListNode tail = dummy;
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) {
                tail.next = l1;
                l1 = l1.next;
            } else {
                tail.next = l2;
                l2 = l2.next;
            }
            tail = tail.next;
        }
        tail.next = (l1 != null) ? l1 : l2;
        return dummy.next;
    }

    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;

        ListNode mid = findMiddle(head);
        ListNode rightHead = mid.next;
        mid.next = null;

        ListNode left = sortList(head);
        ListNode right = sortList(rightHead);
        return mergeTwoLists(left, right);
    }
}`,
        lineByLineNotes: [
          "Starting `fast = head->next` is crucial: if `fast = head` were used on `[1, 2]`, `slow` would land on `2`, making `left = [1, 2]` and `right = null` and causing infinite recursion!",
          "Setting `mid->next = nullptr` physically terminates the left sublist before recursing.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical top-down linked list merge sort with `<=` stability and `O(log N)` recursion depth.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(log N)",
        timeExplanation:
          "The recurrence `T(N) = 2 T(N / 2) + O(N)` (from middle scan and linear merge) resolves to `O(N log N)` across all inputs.",
        spaceExplanation:
          "Zero auxiliary heap arrays are allocated (`O(1)` heap); only `O(log N)` recursion call-stack frames are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Extract values into array, sort, write back to nodes",
          optimized: "Top-down Merge Sort on linked list links",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N log N)`",
          optimized: "`O(N log N)` worst-case",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary array",
          optimized: "`O(log N)` call stack (`O(1)` heap space)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simpler implementation; faster cache locality when `.val` mutation is allowed",
          optimized: "Moves nodes purely by pointers without `O(N)` extra buffer; stable sort",
        },
        {
          parameter: "Limitations",
          bruteForce: "Violates pointer-only sorting and uses `O(N)` memory",
          optimized: "Uses `O(log N)` stack space unless converted to bottom-up iterative merge sort",
        },
      ],
      preferableReason:
        "Linked list Merge Sort achieves guaranteed `O(N log N)` worst-case time while eliminating the `O(N)` heap array and preserving node identities.",
      tradeoffNote:
        "If strict `O(1)` total space (even excluding `O(log N)` recursion stack) is mandated, a bottom-up iterative merge sort merging sizes `1, 2, 4, ...` achieves `O(N log N)` time and `O(1)` space at the cost of extra pointer bookkeeping.",
    },
    takeaways: {
      keyConcept: "Split a linked list cleanly at its left middle (`fast = head.next`), sever `mid.next = null`, and merge sorted halves in-place.",
      algorithmicPattern: "Divide and Conquer (Linked List Merge Sort)",
      commonMistakes: [
        "Initializing `fast = head` instead of `fast = head.next` in `findMiddle`, causing infinite recursion on 2-node lists.",
        "Forgetting to set `mid.next = null` before recursing on the left half.",
      ],
      edgeCases: [
        "Empty list (`null`) or single node: returns immediately in the base case.",
        "Reverse-sorted list, all duplicate values, or negative integers.",
      ],
      interviewTips: [
        "Explain why Merge Sort (`O(N log N)` worst-case, no random access needed) fits linked lists far better than QuickSort or HeapSort.",
        "Mention bottom-up merge sort when asked to push space from `O(log N)` stack down to `O(1)`.",
      ],
      relatedProblemIds: [
        "merge-sorted-lists-",
        "find-middle-of-linked-list",
        "flattening-of-ll",
      ],
    },
  },
  {
    id: "clone-a-ll-with-random-and-next-pointer",
    sequenceNumber: 204,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--hard",
    topicTitle: "FAQs (Hard)",
    title: "Clone a LL with random and next pointer",
    difficulty: "Pro",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/clone-a-ll-with-random-and-next-pointer",
      leetcodeUrl: "https://leetcode.com/problems/copy-list-with-random-pointer/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/clone-linked-list-random-pointer",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a special singly linked list of `n` nodes where every node contains both a `next` pointer and an additional `random` pointer (pointing to any node in the list or `null`), construct and return a complete deep copy of the list. Every node in the returned copy must be a newly allocated `ListNode` with matching `val`, and every `next` and `random` pointer in the cloned list must point to the corresponding newly allocated clone nodes (never back into the original list).",
      inputFormat:
        "The head pointer/reference `head` of a linked list whose `ListNode` structure has fields `val`, `next`, and `random` (often serialized in test harnesses as `[val, random_index]` pairs).",
      outputFormat:
        "Return the `ListNode*` / `ListNode` head of the deep-copied linked list with independent node objects and preserved `next`/`random` topology.",
      constraints: [
        "0 <= n <= 10^5",
        "-10^4 <= ListNode.val <= 10^4",
        "0 <= random_index < n or random_index == -1 (representing null)",
      ],
      examples: [
        {
          input: "[[1, -1], [2, 0], [3, 4], [4, 1], [5, 2]]",
          output: "Deep copy: 1(rand:null) -> 2(rand:1) -> 3(rand:5) -> 4(rand:2) -> 5(rand:3)",
          explanation:
            "Every node is freshly allocated and each random pointer targets the corresponding copied node.",
        },
        {
          input: "[[5, -1], [3, -1], [2, 1], [1, 1]]",
          output: "Deep copy: 5(rand:null) -> 3(rand:null) -> 2(rand:3) -> 1(rand:3)",
          explanation:
            "Multiple nodes (2 and 1) can have random pointers targeting the same node (3 at index 1); both must point to the cloned node 3.",
        },
        {
          input: "[[-1, -1], [-2, -1], [-3, -1], [10, -1]]",
          output: "Deep copy: -1 -> -2 -> -3 -> 10 (all random pointers null)",
          explanation: "All random links are null while node values and next links are deep-copied.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* copyRandomList(ListNode* head)` | Java: `public ListNode copyRandomList(ListNode head)` inside `class Solution` (`ListNode` has `val`, `next`, `random`).",
    },
    bruteForce: {
      label: "Original-to-Clone Hash Map",
      intuition: {
        thinking:
          "Copying `next` pointers sequentially is easy, but a `random` pointer can jump forward to nodes we haven't created yet or backward to nodes we already passed. If we build a lookup table `origToCopy[origNode] = newNode` in a first pass, every clone already exists when we wire `next` and `random` links in Pass 2.",
        coreIdea:
          "Pass 1 allocates one cloned `ListNode` for every original node and stores `map[orig] = clone`. Pass 2 assigns `clone.next = map[orig.next]` and `clone.random = map[orig.random]`.",
        whyItWorks:
          "Because every original node maps one-to-one onto its newly created clone in `map`, any arbitrary forward, backward, cyclic, or self `random` edge resolves in `O(1)` lookup time.",
      },
      visual: {
        title: "Two-Pass Hash Map Clone on [[1,-1], [2,0], [3,4], [4,1], [5,2]]",
        caption: "Pass 1 creates all 5 clone nodes in map; Pass 2 resolves random pointers in O(1) via map[orig->random].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 1: Allocate",
              statusNote: "Populate map[orig] = clone",
              cells: [
                { label: "1 -> 1'", highlight: "accent" },
                { label: "2 -> 2'", highlight: "accent" },
                { label: "3 -> 3'", highlight: "accent" },
                { label: "4 -> 4'", highlight: "accent" },
                { label: "5 -> 5'", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pass 2: Wire Links",
              statusNote: "clone->next = map[orig->next], clone->random = map[orig->random]",
              cells: [
                { label: "1'.rand = null", highlight: "dim" },
                { label: "2'.rand = 1'", highlight: "success" },
                { label: "3'.rand = 5'", highlight: "success" },
                { label: "4'.rand = 2'", highlight: "success" },
                { label: "5'.rand = 3'", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Bijection Map (orig -> clone)",
            desc: "Translates any original ListNode reference directly to its newly allocated clone object.",
          },
          {
            label: "Null-Safe Lookup",
            desc: "Checks orig->next != null and orig->random != null before mapping.",
          },
        ],
        walkthroughSteps: [
          "Pass 1: Walk original list 1 -> 2 -> 3 -> 4 -> 5, allocating clone nodes 1'..5' in map.",
          "Pass 2: Wire each clone's next pointer via map[orig->next].",
          "Wire each clone's random pointer via map[orig->random] (e.g., 2'.random = map[node 1] = 1') and return map[head].",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "Initialize a hash map `nodeMap` (`ListNode -> ListNode`).",
          "Pass 1: walk `curr = head`, setting `nodeMap[curr] = new ListNode(curr.val)`.",
          "Pass 2: walk `curr = head`, setting `nodeMap[curr].next = nodeMap.get(curr.next)` and `nodeMap[curr].random = nodeMap.get(curr.random)` (or `null` when source pointer is `null`).",
          "Return `nodeMap[head]`.",
        ],
        pseudocode: `function copyRandomList(head):
    if head == null: return null
    nodeMap <- empty HashMap<ListNode, ListNode>
    curr <- head
    while curr != null:
        nodeMap[curr] <- new ListNode(curr.val)
        curr <- curr.next
    curr <- head
    while curr != null:
        nodeMap[curr].next <- (curr.next != null) ? nodeMap[curr.next] : null
        nodeMap[curr].random <- (curr.random != null) ? nodeMap[curr.random] : null
        curr <- curr.next
    return nodeMap[head]`,
      },
      code: {
        cpp: `#include <unordered_map>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode *random;
    ListNode() : val(0), next(nullptr), random(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr), random(nullptr) {}
    ListNode(int data1, ListNode *next1, ListNode *r)
        : val(data1), next(next1), random(r) {}
};
#endif

class Solution {
public:
    ListNode* copyRandomList(ListNode* head) {
        if (head == nullptr) return nullptr;

        unordered_map<ListNode*, ListNode*> nodeMap;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            nodeMap[curr] = new ListNode(curr->val);
        }

        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            ListNode* clone = nodeMap[curr];
            clone->next = (curr->next != nullptr) ? nodeMap[curr->next] : nullptr;
            clone->random = (curr->random != nullptr) ? nodeMap[curr->random] : nullptr;
        }
        return nodeMap[head];
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode random;
    ListNode() { val = 0; next = null; random = null; }
    ListNode(int val) { this.val = val; next = null; random = null; }
    ListNode(int val, ListNode next, ListNode random) {
        this.val = val; this.next = next; this.random = random;
    }
}
*/

class Solution {
    public ListNode copyRandomList(ListNode head) {
        if (head == null) return null;

        HashMap<ListNode, ListNode> nodeMap = new HashMap<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            nodeMap.put(curr, new ListNode(curr.val));
        }

        for (ListNode curr = head; curr != null; curr = curr.next) {
            ListNode clone = nodeMap.get(curr);
            clone.next = (curr.next != null) ? nodeMap.get(curr.next) : null;
            clone.random = (curr.random != null) ? nodeMap.get(curr.random) : null;
        }
        return nodeMap.get(head);
    }
}`,
        lineByLineNotes: [
          "The original list remains completely read-only in both passes.",
          "Even self-referential random edges (`node->random == node`) resolve naturally because all nodes are inserted in Pass 1 before Pass 2 runs.",
        ],
        equivalenceNote:
          "Both C++ `unordered_map` and Java `HashMap` map every node reference to its newly constructed clone in two linear passes.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Pass 1 inserts `N` entries and Pass 2 resolves `2N` pointers in `O(1)` expected hash-map time each.",
        spaceExplanation: "The hash map holds `N` extra pointer pairs in auxiliary memory (excluding the `N` cloned output nodes).",
      },
    },
    optimized: {
      label: "Three-Pass Interleaved Clone (O(1) Auxiliary Space)",
      intuition: {
        thinking:
          "The only reason we used a hash map was to jump from an original node `x` to its clone `x'` in `O(1)` time. What if we temporarily place each clone `x'` right after `x` inside the list itself (`x -> x' -> y -> y'`)? Then `x'` is simply `x.next`—eliminating the hash map altogether!",
        coreIdea:
          "Pass 1 inserts each clone `x'` directly after `x`. Pass 2 sets `x'.random = x.random.next` whenever `x.random != null`. Pass 3 unzips the interleaved chain back into the restored original list and the separated cloned list.",
        whyItWorks:
          "While interleaved, every original node's `.next` points to its exact clone (`x.next == x'`), so `(x.random).next` directly yields the clone of `x.random`. Restoring `orig.next = clone.next` in Pass 3 leaves the input list completely untouched afterward.",
        bruteForceBottleneck:
          "Allocating an `O(N)` hash table adds significant memory overhead and hash-bucket pointer chasing.",
        eliminatedWork:
          "Stores the `orig -> clone` mapping implicitly in `orig.next` during Pass 2, removing the hash map completely.",
        techniqueUsed: "3-pass pointer interweaving and list unzipping.",
        comparisonWithBruteForce:
          "Preserves `O(N)` deterministic linear time while eliminating `O(N)` auxiliary hash-map space down to `O(1)`.",
      },
      visual: {
        title: "3-Pass Interleave & Unzip on [[1,-1], [2,0], [3,4], [4,1], [5,2]]",
        caption: "Interleaving x -> x' puts every clone at x.next so random edges wire in O(1) before detaching.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 1: Interleave",
              statusNote: "Insert copy right after each original",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "1'", highlight: "accent" },
                { label: "2", highlight: "dim" },
                { label: "2'", highlight: "accent" },
                { label: "...", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "5'", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pass 2: Wire Random",
              statusNote: "copy->random = orig->random->next",
              cells: [
                { label: "2'.rand = 1->next (1')", highlight: "success" },
                { label: "3'.rand = 5->next (5')", highlight: "success" },
                { label: "4'.rand = 2->next (2')", highlight: "success" },
                { label: "5'.rand = 3->next (3')", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pass 3: Unzip Lists",
              statusNote: "Restore original next & extract cloned chain",
              cells: [
                { label: "Orig: 1->2->3->4->5", highlight: "dim" },
                { label: "Clone: 1'->2'->3'->4'->5'", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Interleaved Mapping (x -> x')",
            desc: "Temporarily lets x->next act as an O(1) dictionary lookup for clone(x).",
          },
          {
            label: "Safe Unzip (Dummy Sentinel)",
            desc: "Restores every original node's next link while chaining all clone nodes into dummy.next.",
          },
        ],
        walkthroughSteps: [
          "Pass 1: Insert 1'..5' immediately after 1..5 -> 1->1'->2->2'->3->3'->4->4'->5->5'.",
          "Pass 2: For each original node, set orig->next->random = orig->random->next when orig->random != null.",
          "Pass 3: Separate interleaved nodes back into intact original list [1..5] and deep copy [1'..5'].",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "Pass 1 (Interleave): for each `curr` in original list, create `copy = new ListNode(curr.val)`, set `copy.next = curr.next`, `curr.next = copy`, and advance `curr = copy.next`.",
          "Pass 2 (Connect random): walk `curr = head` stepping by `curr.next.next`; if `curr.random != null`, set `curr.next.random = curr.random.next`.",
          "Pass 3 (Separate): initialize `dummy(0)` and `cloneTail = dummy`. Walk `curr = head`: let `copy = curr.next`, restore `curr.next = copy.next`, append `cloneTail.next = copy`, move `cloneTail = copy`, and advance `curr = curr.next`.",
          "Return `dummy.next`.",
        ],
        pseudocode: `function copyRandomList(head):
    if head == null: return null
    curr <- head
    while curr != null:
        copy <- new ListNode(curr.val)
        copy.next <- curr.next
        curr.next <- copy
        curr <- copy.next
    curr <- head
    while curr != null:
        if curr.random != null:
            curr.next.random <- curr.random.next
        curr <- curr.next.next
    dummy <- ListNode(0)
    cloneTail <- dummy
    curr <- head
    while curr != null:
        copy <- curr.next
        curr.next <- copy.next
        cloneTail.next <- copy
        cloneTail <- copy
        curr <- curr.next
    return dummy.next`,
      },
      code: {
        cpp: `#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode *random;
    ListNode() : val(0), next(nullptr), random(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr), random(nullptr) {}
    ListNode(int data1, ListNode *next1, ListNode *r)
        : val(data1), next(next1), random(r) {}
};
#endif

class Solution {
public:
    ListNode* copyRandomList(ListNode* head) {
        if (head == nullptr) return nullptr;

        // Pass 1: interleave cloned nodes directly after each original node
        ListNode* curr = head;
        while (curr != nullptr) {
            ListNode* copy = new ListNode(curr->val);
            copy->next = curr->next;
            curr->next = copy;
            curr = copy->next;
        }

        // Pass 2: mirror random pointers using orig->random->next
        curr = head;
        while (curr != nullptr) {
            if (curr->random != nullptr) {
                curr->next->random = curr->random->next;
            }
            curr = curr->next->next;
        }

        // Pass 3: unzip interleaved list back into original and cloned lists
        ListNode dummy(0);
        ListNode* cloneTail = &dummy;
        curr = head;
        while (curr != nullptr) {
            ListNode* copy = curr->next;
            curr->next = copy->next;
            cloneTail->next = copy;
            cloneTail = copy;
            curr = curr->next;
        }
        return dummy.next;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode random;
    ListNode() { val = 0; next = null; random = null; }
    ListNode(int val) { this.val = val; next = null; random = null; }
    ListNode(int val, ListNode next, ListNode random) {
        this.val = val; this.next = next; this.random = random;
    }
}
*/

class Solution {
    public ListNode copyRandomList(ListNode head) {
        if (head == null) return null;

        // Pass 1: weave cloned nodes right after each original node
        ListNode curr = head;
        while (curr != null) {
            ListNode copy = new ListNode(curr.val);
            copy.next = curr.next;
            curr.next = copy;
            curr = copy.next;
        }

        // Pass 2: connect cloned random pointers in O(1)
        curr = head;
        while (curr != null) {
            if (curr.random != null) {
                curr.next.random = curr.random.next;
            }
            curr = curr.next.next;
        }

        // Pass 3: separate original list and cloned list cleanly
        ListNode dummy = new ListNode(0);
        ListNode cloneTail = dummy;
        curr = head;
        while (curr != null) {
            ListNode copy = curr.next;
            curr.next = copy.next;
            cloneTail.next = copy;
            cloneTail = copy;
            curr = curr.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Separating Pass 2 (`random` assignment) and Pass 3 (`unzip`) is mandatory because a later node's `random` may point backward to an earlier node whose clone is still at `orig->next`.",
          "Pass 3 restores every original `curr->next` pointer before returning `dummy.next`, leaving the input list unmodified once finished.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical 3-pass interweaving and separation in `O(1)` extra auxiliary space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Three sequential linear passes each touch `N` (or `2N`) nodes once (`O(N)` total).",
        spaceExplanation:
          "Uses constant `O(1)` auxiliary space beyond the `N` newly constructed clone nodes required for the output list.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Hash map `orig -> clone` over 2 linear passes",
          optimized: "Interleave `orig -> clone` links in 3 linear passes",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` expected",
          optimized: "`O(N)` deterministic",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary hash table",
          optimized: "`O(1)` auxiliary space (excluding output clones)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Never mutates input list even temporarily; concurrency-friendly",
          optimized: "Zero auxiliary hash table, optimal memory footprint",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates an `O(N)` map of pointer pairs",
          optimized: "Temporarily mutates input `next` links during Pass 1–2 (unsafe if input is immutable/shared across threads)",
        },
      ],
      preferableReason:
        "3-pass interweaving cuts auxiliary space down to `O(1)` with deterministic `O(N)` runtime by encoding the node mapping directly in `orig.next`.",
      tradeoffNote:
        "If the original linked list sits in read-only memory or is concurrently traversed by another thread during cloning, the `O(N)` HashMap approach is safer because interweaving temporarily modifies `orig.next` before restoring it in Pass 3.",
    },
    takeaways: {
      keyConcept: "Interleaving clone nodes (`orig -> clone -> orig.next`) encodes the `orig -> clone` bijection right inside `next` pointers in `O(1)` auxiliary space.",
      algorithmicPattern: "Node Interleaving & List Unzipping",
      commonMistakes: [
        "Trying to unzip the list during the same pass that assigns `random` pointers—backward `random` edges break if earlier `orig.next` links were already restored.",
        "Leaving `curr.next` pointing into clone nodes instead of restoring the original list in Pass 3 (online judges explicitly check that original nodes remained intact).",
      ],
      edgeCases: [
        "Empty list (`head == null`) or single node with `random == self` (`head->random == head`).",
        "Mutually cyclic random pointers (`A.random = B, B.random = A`) or multiple nodes pointing to the same `random` target.",
      ],
      interviewTips: [
        "Always mention thread-safety/immutability tradeoff between the HashMap (`O(N)` space, read-only input) and interweaving (`O(1)` space, temporarily mutates `next`).",
        "Test your Pass 3 unzip trace on a 1-node list where `node.random = node` to prove both `orig` and `clone` end cleanly with `next = null`.",
      ],
      relatedProblemIds: [
        "merge-sorted-lists-",
        "reverse-ll-in-group-of-given-size-k",
        "rotate-a-ll",
      ],
    },
  },
  {
    id: "delete-all-occurrences-of-a-key-in-dll",
    sequenceNumber: 205,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--dll",
    topicTitle: "FAQS (DLL)",
    title: "Delete all occurrences of a key in DLL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/delete-all-occurrences-of-a-key-in-dll",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/delete-all-occurrences-of-a-key-in-a-doubly-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a doubly linked list and an integer `target`, remove every node whose value equals `target` while keeping all remaining `next` and `prev` links consistent, and return the head of the resulting doubly linked list.",
      inputFormat:
        "The head pointer/reference `head` of a doubly linked list (`val`, `next`, `prev`) and an integer `target`.",
      outputFormat:
        "Return the `ListNode*` / `ListNode` head of the modified doubly linked list (or `null` if all nodes were deleted).",
      constraints: [
        "0 <= number of nodes in the doubly linked list <= 10^5",
        "-10^4 <= ListNode.val <= 10^4",
        "-10^4 <= target <= 10^4",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 1, 4], target = 1",
          output: "[2, 3, 4]",
          explanation:
            "Both nodes with value 1 (at head and between 3 and 4) are unlinked; head updates to 2 with 2.prev = null and 3.next = 4, 4.prev = 3.",
        },
        {
          input: "head = [2, 3, -1, 4, 2], target = 2",
          output: "[3, -1, 4]",
          explanation:
            "Removing both 2s updates head to 3 and sets 4.next = null.",
        },
        {
          input: "head = [7, 7, 7, 7], target = 7",
          output: "[] (null)",
          explanation: "Every node matches target, so all nodes are removed and null is returned.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode * deleteAllOccurrences(ListNode* head, int target)` | Java: `public ListNode deleteAllOccurrences(ListNode head, int target)` inside `class Solution` (`ListNode` has `val`, `next`, `prev`).",
    },
    bruteForce: {
      label: "Filter Non-Target Values & Rebuild DLL",
      intuition: {
        thinking:
          "Updating both `prev` and `next` pointers at head, interior, and tail positions requires careful null checks. Instead, we can traverse the list once, record every value not equal to `target` in an array, and construct a clean new doubly linked list from those surviving values.",
        coreIdea:
          "Scan `head` collecting `curr.val` whenever `curr.val != target` into `kept[]`, then build a brand-new doubly linked list wiring `next` and `prev` sequentially.",
        whyItWorks:
          "Filtering into a linear array preserves the relative order of all non-target elements and isolates bidirectional `prev`/`next` wiring into one clean loop.",
      },
      visual: {
        title: "Filtered Rebuild on [1 <-> 2 <-> 3 <-> 1 <-> 4], target = 1",
        caption: "Values != 1 are copied into [2, 3, 4] and linked into a fresh DLL.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "2", subLabel: "new head (prev=null)", highlight: true },
            { value: "3", subLabel: "kept" },
            { value: "4", subLabel: "tail (next=null)" },
          ],
        },
        components: [
          {
            label: "Filtered Buffer",
            desc: "Holds [2, 3, 4] after skipping every node whose value equals target (1).",
          },
          {
            label: "Bidirectional Chain",
            desc: "Wires tail.next = node and node.prev = tail for every kept integer.",
          },
        ],
        walkthroughSteps: [
          "Scan [1, 2, 3, 1, 4], skipping 1s and pushing [2, 3, 4] into kept[].",
          "If kept[] is empty, return null.",
          "Allocate new doubly linked nodes for 2 <-> 3 <-> 4 and return node(2).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty array `kept`.",
          "Walk `curr = head`: whenever `curr.val != target`, append `curr.val` to `kept`.",
          "If `kept` is empty, return `null`.",
          "Create `newHead = new ListNode(kept[0])` with `tail = newHead`.",
          "For `i = 1 .. kept.size() - 1`, create `node = new ListNode(kept[i])`, set `tail.next = node`, `node.prev = tail`, and advance `tail = node`. Return `newHead`.",
        ],
        pseudocode: `function deleteAllOccurrences(head, target):
    kept <- []
    curr <- head
    while curr != null:
        if curr.val != target:
            kept.append(curr.val)
        curr <- curr.next
    if kept is empty: return null
    newHead <- ListNode(kept[0])
    tail <- newHead
    for i from 1 to length(kept) - 1:
        node <- ListNode(kept[i])
        tail.next <- node
        node.prev <- tail
        tail <- node
    return newHead`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode *prev;
    ListNode() : val(0), next(nullptr), prev(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr), prev(nullptr) {}
    ListNode(int data1, ListNode *next1, ListNode *prev1)
        : val(data1), next(next1), prev(prev1) {}
};
#endif

class Solution {
public:
    ListNode * deleteAllOccurrences(ListNode* head, int target) {
        vector<int> kept;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            if (curr->val != target) kept.push_back(curr->val);
        }
        if (kept.empty()) return nullptr;

        ListNode* newHead = new ListNode(kept[0]);
        ListNode* tail = newHead;
        for (int i = 1; i < static_cast<int>(kept.size()); ++i) {
            ListNode* node = new ListNode(kept[i]);
            tail->next = node;
            node->prev = tail;
            tail = node;
        }
        return newHead;
    }
};`,
        java: `import java.util.*;

/*
Definition of doubly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode prev;
    ListNode() { val = 0; next = null; prev = null; }
    ListNode(int data1) { val = data1; next = null; prev = null; }
    ListNode(int data1, ListNode next1, ListNode prev1) {
        val = data1; next = next1; prev = prev1;
    }
}
*/

class Solution {
    public ListNode deleteAllOccurrences(ListNode head, int target) {
        List<Integer> kept = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            if (curr.val != target) kept.add(curr.val);
        }
        if (kept.isEmpty()) return null;

        ListNode newHead = new ListNode(kept.get(0));
        ListNode tail = newHead;
        for (int i = 1; i < kept.size(); i++) {
            ListNode node = new ListNode(kept.get(i));
            tail.next = node;
            node.prev = tail;
            tail = node;
        }
        return newHead;
    }
}`,
        lineByLineNotes: [
          "If all elements equal `target`, `kept.empty()` returns `nullptr` / `null` cleanly.",
          "Reconstructs a fresh DLL, leaving original nodes unmodified (and unfreed in C++).",
        ],
        equivalenceNote:
          "Both C++ and Java filter non-target values and construct an identical bidirectional DLL.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "One traversal filters `N` nodes and a second loop creates `<= N` nodes.",
        spaceExplanation: "Allocates up to `N` values in `kept` and `<= N` new `ListNode` objects.",
      },
    },
    optimized: {
      label: "In-Place Bidirectional Relink Sweep",
      intuition: {
        thinking:
          "Every node in a doubly linked list already carries both its predecessor (`prev`) and successor (`next`)! When `curr.val == target`, we don't even need a trailing `prev` pointer from a loop—we directly stitch `curr.prev` and `curr.next` together in `O(1)`.",
        coreIdea:
          "Sweep `curr = head`. Save `nextNode = curr.next` before unlinking. If `curr.val == target`: update `head = nextNode` whenever `curr == head`, bridge `curr.prev.next = nextNode` (if `curr.prev != null`), bridge `nextNode.prev = curr.prev` (if `nextNode != null`), and delete/unlink `curr`.",
        whyItWorks:
          "Saving `nextNode` prior to deleting `curr` preserves forward traversal, and guarding `curr == head`, `curr.prev != null`, and `nextNode != null` covers deleting consecutive head nodes, middle nodes, tail nodes, or every node.",
        bruteForceBottleneck:
          "Rebuilding the entire DLL wastes `O(N)` heap space and allocates unnecessary `ListNode` objects.",
        eliminatedWork:
          "Rewires `prev` and `next` pointers directly around matched nodes in a single pass with zero heap allocations.",
        techniqueUsed: "Single-pass in-place doubly linked node unlinking.",
        comparisonWithBruteForce:
          "Maintains `O(N)` single-pass speed while cutting auxiliary space from `O(N)` down to `O(1)`.",
      },
      visual: {
        title: "In-Place DLL Unlinking on [1 <-> 2 <-> 3 <-> 1 <-> 4], target = 1",
        caption: "Deleting node(1) at head advances head to 2 (2.prev = null); deleting second 1 links 3 <-> 4 directly.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "2", subLabel: "head (prev=null)", highlight: true },
            { value: "3", subLabel: "next=4", highlight: true },
            { value: "4", subLabel: "prev=3, next=null", highlight: true },
          ],
        },
        components: [
          {
            label: "Head Shift (curr == head)",
            desc: "Deleting leading 1 moves head to 2 and clears 2.prev = null.",
          },
          {
            label: "Neighbor Bridge",
            desc: "Deleting interior 1 sets 3.next = 4 and 4.prev = 3 before advancing curr to 4.",
          },
        ],
        walkthroughSteps: [
          "At curr = 1 (head): head becomes 2, 2.prev = null, free 1, curr = 2.",
          "Nodes 2 and 3 do not match target (1), so advance curr to the second 1.",
          "At second 1: set 3.next = 4 and 4.prev = 3, free 1, advance curr = 4 -> loop finishes -> return 2.",
        ],
      },
      algorithm: {
        steps: [
          "Set `curr = head`.",
          "While `curr != null`: save `nextNode = curr.next`.",
          "If `curr.val == target`: if `curr == head`, set `head = nextNode`. If `curr.prev != null`, set `curr.prev.next = nextNode`. If `nextNode != null`, set `nextNode.prev = curr.prev`. Delete/release `curr`.",
          "Advance `curr = nextNode`.",
          "Return `head`.",
        ],
        pseudocode: `function deleteAllOccurrences(head, target):
    curr <- head
    while curr != null:
        nextNode <- curr.next
        if curr.val == target:
            if curr == head:
                head <- nextNode
            if curr.prev != null:
                curr.prev.next <- nextNode
            if nextNode != null:
                nextNode.prev <- curr.prev
            free(curr)
        curr <- nextNode
    return head`,
      },
      code: {
        cpp: `#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode *prev;
    ListNode() : val(0), next(nullptr), prev(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr), prev(nullptr) {}
    ListNode(int data1, ListNode *next1, ListNode *prev1)
        : val(data1), next(next1), prev(prev1) {}
};
#endif

class Solution {
public:
    ListNode * deleteAllOccurrences(ListNode* head, int target) {
        ListNode* curr = head;
        while (curr != nullptr) {
            ListNode* nextNode = curr->next;
            if (curr->val == target) {
                if (curr == head) head = nextNode;
                if (curr->prev != nullptr) curr->prev->next = nextNode;
                if (nextNode != nullptr) nextNode->prev = curr->prev;
                delete curr;
            }
            curr = nextNode;
        }
        return head;
    }
};`,
        java: `/*
Definition of doubly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode prev;
    ListNode() { val = 0; next = null; prev = null; }
    ListNode(int data1) { val = data1; next = null; prev = null; }
    ListNode(int data1, ListNode next1, ListNode prev1) {
        val = data1; next = next1; prev = prev1;
    }
}
*/

class Solution {
    public ListNode deleteAllOccurrences(ListNode head, int target) {
        ListNode curr = head;
        while (curr != null) {
            ListNode nextNode = curr.next;
            if (curr.val == target) {
                if (curr == head) head = nextNode;
                if (curr.prev != null) curr.prev.next = nextNode;
                if (nextNode != null) nextNode.prev = curr.prev;
                // Clear dangling links for clean garbage collection
                curr.prev = null;
                curr.next = null;
            }
            curr = nextNode;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Saving `nextNode = curr->next` BEFORE deleting `curr` avoids reading freed memory (`use-after-free`) in C++.",
          "When consecutive nodes at the front equal `target`, `curr == head` stays true as `head` marches forward until the first non-target node (or `null`), automatically giving the surviving `head` a `prev == null`.",
        ],
        equivalenceNote:
          "Both C++ (`delete curr`) and Java (clearing links for GC) perform the exact same single-pass `prev`/`next` bridge updates in `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Visits every node exactly once and performs `O(1)` pointer rewiring per deletion.",
        spaceExplanation: "Uses only `curr` and `nextNode` pointer variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Collect surviving values in array and construct new DLL",
          optimized: "Single-pass in-place `prev`/`next` pointer unlinking",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)` (single traversal)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Leaves input list untouched if immutability is desired",
          optimized: "Zero heap allocations, frees deleted nodes in C++, preserves surviving node identities",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes `O(N)` memory and two passes",
          optimized: "Mutates and deallocates matched nodes in-place",
        },
      ],
      preferableReason:
        "In-place doubly linked unlinking leverages each node's `prev` pointer to remove any occurrence in `O(1)` time per node and `O(1)` total extra space.",
      tradeoffNote:
        "In-place deletion mutates the input DLL directly; if the original list must remain intact for other readers, allocating a filtered copy (`O(N)` space) is required.",
    },
    takeaways: {
      keyConcept: "In a DLL, unlinking node `curr` only needs `curr.prev` and `curr.next`, making multiple head/interior/tail deletions uniform in one pass.",
      algorithmicPattern: "In-Place Doubly Linked List Unlinking",
      commonMistakes: [
        "Calling `delete curr` before saving `curr->next`, causing a C++ use-after-free bug on `curr = curr->next`.",
        "Forgetting to update `nextNode.prev = curr.prev` when deleting `head`, leaving the new head's `prev` pointing to the deleted old head!",
      ],
      edgeCases: [
        "All nodes equal `target` (e.g., `[7, 7, 7, 7], target = 7`): `head` walks to `null` and returns `null`.",
        "Consecutive target nodes at head or tail, or `head == null`.",
      ],
      interviewTips: [
        "Check both forward (`next`) and backward (`prev`) traversal invariants aloud after every deletion case (head, middle, tail).",
        "Point out why a DLL does NOT even need a dummy sentinel node here—`curr.prev` directly exposes the predecessor!",
      ],
      relatedProblemIds: [
        "remove-duplicated-from-sorted-dll",
        "find-pairs-with-given-sum-in-doubly-linked-list",
        "removing-given-node-in-dll",
      ],
    },
  },
  {
    id: "remove-duplicated-from-sorted-dll",
    sequenceNumber: 206,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--dll",
    topicTitle: "FAQS (DLL)",
    title: "Remove duplicates from sorted DLL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/remove-duplicated-from-sorted-dll",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/remove-duplicates-from-a-sorted-doubly-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a doubly linked list whose node values are sorted in non-decreasing order, delete duplicate nodes in-place (keeping the first occurrence of each distinct value) so every remaining value is unique, and return the head of the modified doubly linked list.",
      inputFormat:
        "The head pointer/reference `head` of a sorted doubly linked list (`val`, `next`, `prev`).",
      outputFormat:
        "Return the `ListNode*` / `ListNode` head of the deduplicated doubly linked list with valid bidirectional `next` and `prev` links.",
      constraints: [
        "1 <= number of nodes in the doubly linked list <= 10^5",
        "-10^4 <= ListNode.val <= 10^4",
        "Node values are sorted in non-decreasing order",
      ],
      examples: [
        {
          input: "head = [1, 1, 3, 3, 4, 5]",
          output: "[1, 3, 4, 5]",
          explanation:
            "The duplicate 1 and duplicate 3 are removed while linking 1 <-> 3 <-> 4 <-> 5.",
        },
        {
          input: "head = [1, 1, 1, 1, 1, 2]",
          output: "[1, 2]",
          explanation:
            "All four extra 1s after the first 1 are removed so 1.next = 2 and 2.prev = 1.",
        },
        {
          input: "head = [1, 2, 3]",
          output: "[1, 2, 3]",
          explanation: "All values are already distinct, so no nodes are deleted.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode * removeDuplicates(ListNode *head)` | Java: `public ListNode removeDuplicates(ListNode head)` inside `class Solution` (`ListNode` has `val`, `next`, `prev`).",
    },
    bruteForce: {
      label: "Hash-Set Deduplication & Rebuild DLL",
      intuition: {
        thinking:
          "Ignoring sorted order, we can detect duplicates using a hash set of previously encountered integers: walk the list once, append first-seen values into an ordered array, and rebuild a clean doubly linked list containing only distinct values.",
        coreIdea:
          "Track seen values in `unordered_set<int>` / `HashSet<Integer>`, record first-time values in `uniqueVals[]`, and construct a new DLL chained via `next` and `prev`.",
        whyItWorks:
          "Hashing every integer guarantees only the first encounter of each value enters `uniqueVals[]`, regardless of whether duplicates are adjacent.",
      },
      visual: {
        title: "Hash-Set Deduplication on [1 <-> 1 <-> 3 <-> 3 <-> 4 <-> 5]",
        caption: "Seen set admits [1, 3, 4, 5] and skips duplicate 1 and 3 before rebuilding DLL.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "first seen", highlight: true },
            { value: "3", subLabel: "first seen", highlight: true },
            { value: "4", subLabel: "first seen", highlight: true },
            { value: "5", subLabel: "first seen", highlight: true },
          ],
        },
        components: [
          {
            label: "Seen Value Set",
            desc: "Rejects any value already inserted during the forward scan.",
          },
          {
            label: "Fresh DLL Builder",
            desc: "Links unique values into new nodes with bidirectional prev/next pointers.",
          },
        ],
        walkthroughSteps: [
          "Scan [1, 1, 3, 3, 4, 5], adding [1, 3, 4, 5] on first appearance.",
          "Construct a new DLL starting at 1 with tail->next = node and node->prev = tail.",
          "Return the new head node (1).",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "Initialize `seen` hash set and `uniqueVals` list.",
          "Walk `curr = head`: if `curr.val` is not in `seen`, insert it into `seen` and append to `uniqueVals`.",
          "Build a new doubly linked list from `uniqueVals` wiring both `next` and `prev` pointers, and return its head.",
        ],
        pseudocode: `function removeDuplicates(head):
    if head == null: return null
    seen <- empty HashSet<int>
    uniqueVals <- []
    curr <- head
    while curr != null:
        if curr.val not in seen:
            seen.add(curr.val)
            uniqueVals.append(curr.val)
        curr <- curr.next
    newHead <- ListNode(uniqueVals[0])
    tail <- newHead
    for i from 1 to length(uniqueVals) - 1:
        node <- ListNode(uniqueVals[i])
        tail.next <- node
        node.prev <- tail
        tail <- node
    return newHead`,
      },
      code: {
        cpp: `#include <unordered_set>
#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode *prev;
    ListNode() : val(0), next(nullptr), prev(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr), prev(nullptr) {}
    ListNode(int data1, ListNode *next1, ListNode *prev1)
        : val(data1), next(next1), prev(prev1) {}
};
#endif

class Solution {
public:
    ListNode * removeDuplicates(ListNode *head) {
        if (head == nullptr) return nullptr;

        unordered_set<int> seen;
        vector<int> uniqueVals;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            if (seen.insert(curr->val).second) {
                uniqueVals.push_back(curr->val);
            }
        }

        ListNode* newHead = new ListNode(uniqueVals[0]);
        ListNode* tail = newHead;
        for (int i = 1; i < static_cast<int>(uniqueVals.size()); ++i) {
            ListNode* node = new ListNode(uniqueVals[i]);
            tail->next = node;
            node->prev = tail;
            tail = node;
        }
        return newHead;
    }
};`,
        java: `import java.util.*;

/*
Definition of doubly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode prev;
    ListNode() { val = 0; next = null; prev = null; }
    ListNode(int data1) { val = data1; next = null; prev = null; }
    ListNode(int data1, ListNode next1, ListNode prev1) {
        val = data1; next = next1; prev = prev1;
    }
}
*/

class Solution {
    public ListNode removeDuplicates(ListNode head) {
        if (head == null) return null;

        HashSet<Integer> seen = new HashSet<>();
        List<Integer> uniqueVals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            if (seen.add(curr.val)) {
                uniqueVals.add(curr.val);
            }
        }

        ListNode newHead = new ListNode(uniqueVals.get(0));
        ListNode tail = newHead;
        for (int i = 1; i < uniqueVals.size(); i++) {
            ListNode node = new ListNode(uniqueVals.get(i));
            tail.next = node;
            node.prev = tail;
            tail = node;
        }
        return newHead;
    }
}`,
        lineByLineNotes: [
          "Both `seen.insert(...).second` (C++) and `seen.add(...)` (Java) return `true` only on first occurrence.",
          "Ignores the sorted property completely, requiring `O(N)` auxiliary hash set and list space.",
        ],
        equivalenceNote:
          "Both C++ and Java filter duplicate values via a hash set and return an identical freshly allocated DLL.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "One `O(N)` pass hashes values and a second `O(N)` pass constructs unique nodes.",
        spaceExplanation: "Stores up to `N` entries in `seen`, `uniqueVals`, and newly allocated nodes.",
      },
    },
    optimized: {
      label: "Sorted Adjacent-Run Skip (Two Pointers)",
      intuition: {
        thinking:
          "Because the DLL is already sorted, every duplicate of `temp.val` is clustered immediately after `temp` in one contiguous run! All we have to do is walk `nextNode` forward past every matching duplicate, then bridge `temp` directly to the first distinct node `nextNode`.",
        coreIdea:
          "Keep `temp` at the first node of the current value run. Advance `nextNode = temp.next` while `nextNode != null && nextNode.val == temp.val` (freeing skipped nodes). Link `temp.next = nextNode`, set `nextNode.prev = temp` if `nextNode != null`, and advance `temp = temp.next`.",
        whyItWorks:
          "Since duplicates of `temp.val` are contiguous, skipping the entire matching block in an inner loop leaves `nextNode` either at `null` or at the strictly next distinct value. Updating both `temp.next` and `nextNode.prev` preserves valid DLL invariants in `O(1)` space.",
        bruteForceBottleneck:
          "Maintains an `O(N)` hash set and rebuilds `O(N)` new nodes despite all duplicates already sitting next to each other.",
        eliminatedWork:
          "Replaces hashing and list reconstruction with an in-place two-pointer forward skip over sorted duplicate runs.",
        techniqueUsed: "Two-pointer contiguous run compression on sorted DLL.",
        comparisonWithBruteForce:
          "Runs in a single `O(N)` sweep while cutting auxiliary space from `O(N)` to `O(1)` and avoiding any hash-map overhead.",
      },
      visual: {
        title: "In-Place Duplicate Skip on [1 <-> 1 <-> 3 <-> 3 <-> 4 <-> 5]",
        caption: "temp anchors each distinct value while nextNode skips contiguous copies before relinking next & prev.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "temp (keep)", highlight: true },
            { value: "3", subLabel: "nextNode -> keep", highlight: true },
            { value: "4", subLabel: "keep" },
            { value: "5", subLabel: "tail (next=null)" },
          ],
        },
        components: [
          {
            label: "Anchor Pointer (temp)",
            desc: "Always rests on the unique representative node kept for the current value.",
          },
          {
            label: "Run Scanner (nextNode)",
            desc: "Skips duplicate 1 (linking 1 <-> 3) and duplicate 3 (linking 3 <-> 4).",
          },
        ],
        walkthroughSteps: [
          "temp = node(1): nextNode skips duplicate 1 to reach 3; link 1.next = 3 and 3.prev = 1; temp = 3.",
          "temp = node(3): nextNode skips duplicate 3 to reach 4; link 3.next = 4 and 4.prev = 3; temp = 4.",
          "temp = node(4): nextNode is 5 (4 != 5), keep 4 <-> 5; temp = 5 has next = null -> stop and return head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "Initialize `temp = head`.",
          "While `temp != null && temp.next != null`: set `nextNode = temp.next`.",
          "Inner loop while `nextNode != null && nextNode.val == temp.val`: unlink/delete `nextNode` and advance `nextNode = nextNode.next`.",
          "Link `temp.next = nextNode`; if `nextNode != null`, set `nextNode.prev = temp`. Advance `temp = temp.next`.",
          "Return `head`.",
        ],
        pseudocode: `function removeDuplicates(head):
    if head == null: return null
    temp <- head
    while temp != null and temp.next != null:
        nextNode <- temp.next
        while nextNode != null and nextNode.val == temp.val:
            dup <- nextNode
            nextNode <- nextNode.next
            free(dup)
        temp.next <- nextNode
        if nextNode != null:
            nextNode.prev <- temp
        temp <- temp.next
    return head`,
      },
      code: {
        cpp: `#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode *prev;
    ListNode() : val(0), next(nullptr), prev(nullptr) {}
    ListNode(int data1) : val(data1), next(nullptr), prev(nullptr) {}
    ListNode(int data1, ListNode *next1, ListNode *prev1)
        : val(data1), next(next1), prev(prev1) {}
};
#endif

class Solution {
public:
    ListNode * removeDuplicates(ListNode *head) {
        if (head == nullptr) return nullptr;

        ListNode* temp = head;
        while (temp != nullptr && temp->next != nullptr) {
            ListNode* nextNode = temp->next;
            while (nextNode != nullptr && nextNode->val == temp->val) {
                ListNode* dup = nextNode;
                nextNode = nextNode->next;
                delete dup;
            }
            temp->next = nextNode;
            if (nextNode != nullptr) {
                nextNode->prev = temp;
            }
            temp = temp->next;
        }
        return head;
    }
};`,
        java: `/*
Definition of doubly linked list:
class ListNode {
    int val;
    ListNode next;
    ListNode prev;
    ListNode() { val = 0; next = null; prev = null; }
    ListNode(int data1) { val = data1; next = null; prev = null; }
    ListNode(int data1, ListNode next1, ListNode prev1) {
        val = data1; next = next1; prev = prev1;
    }
}
*/

class Solution {
    public ListNode removeDuplicates(ListNode head) {
        if (head == null) return null;

        ListNode temp = head;
        while (temp != null && temp.next != null) {
            ListNode nextNode = temp.next;
            while (nextNode != null && nextNode.val == temp.val) {
                nextNode = nextNode.next;
            }
            temp.next = nextNode;
            if (nextNode != null) {
                nextNode.prev = temp;
            }
            temp = temp.next;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Every node is touched once—either by `nextNode` skipping it as a duplicate or by `temp` landing on it as a unique representative.",
          "Checking `if (nextNode != nullptr)` before setting `nextNode->prev = temp` prevents null dereferencing when duplicates run all the way to the tail (e.g., `[1, 2, 2, 2]`).",
        ],
        equivalenceNote:
          "Both C++ (`delete dup`) and Java execute the exact same sorted run-skipping pass in `O(1)` auxiliary space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Although nested loops appear, `nextNode` moves strictly monotonically forward across the `N` nodes, so total pointer hops equal `O(N)`.",
        spaceExplanation: "Only two cursor pointers (`temp`, `nextNode`) are maintained.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Hash set of seen values + rebuild new DLL",
          optimized: "In-place sorted run skip with `temp` and `nextNode`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` expected",
          optimized: "`O(N)` deterministic worst-case",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even on unsorted doubly linked lists",
          optimized: "Single-pass, zero heap allocations, maintains `head` and `prev` links cleanly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails `O(1)` space constraint and wastes heap memory",
          optimized: "Relies strictly on the sorted precondition",
        },
      ],
      preferableReason:
        "Two-pointer adjacent-run compression exploits the sorted invariant to remove duplicates in-place in deterministic `O(N)` time and `O(1)` space.",
      tradeoffNote:
        "Notice `head` never needs to change because the very first occurrence of the minimum value is always preserved at `head`, saving special head-replacement logic.",
    },
    takeaways: {
      keyConcept: "In a sorted list, all duplicates of any value are adjacent—skip the whole run with `nextNode` and wire `temp <-> nextNode` once per unique run.",
      algorithmicPattern: "Two-Pointer Sorted Run Compression",
      commonMistakes: [
        "Updating `temp.next = nextNode` while forgetting `nextNode.prev = temp`, breaking backward DLL traversal.",
        "Dereferencing `nextNode.prev` when `nextNode` walked off the end (`nextNode == null`) due to trailing duplicates.",
      ],
      edgeCases: [
        "All nodes identical (e.g., `[1, 1, 1, 1]`): reduces cleanly to single node `[1]` with `next = null, prev = null`.",
        "Trailing duplicate block (e.g., `[1, 2, 2]`): `nextNode` becomes `null`, setting `2.next = null` cleanly.",
      ],
      interviewTips: [
        "Always point out why the nested `while` loop is still `O(N)` total time (amortized pointer monotonicity—each node is inspected at most once by `nextNode`).",
        "Note that keeping the first occurrence guarantees `head` never gets deleted.",
      ],
      relatedProblemIds: [
        "delete-all-occurrences-of-a-key-in-dll",
        "find-pairs-with-given-sum-in-doubly-linked-list",
        "remove-duplicates-from-sorted-array",
      ],
    },
  },
  {
    id: "find-pairs-with-given-sum-in-doubly-linked-list",
    sequenceNumber: 207,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--dll",
    topicTitle: "FAQS (DLL)",
    title: "Find Pairs with Given Sum in Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/find-pairs-with-given-sum-in-doubly-linked-list",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/find-pairs-with-given-sum-in-doubly-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a strictly increasing doubly linked list containing distinct positive integers and a `target` sum, find all unique pairs `(a, b)` with `a < b` from the list such that `a + b == target`. Return them as a list of 2-element arrays `[a, b]` (or an empty list if no valid pair exists).",
      inputFormat:
        "The head pointer/reference `head` of a strictly sorted doubly linked list (`val`, `next`, `prev`) and an integer `target`.",
      outputFormat:
        "Return a 2D list/vector containing all `[a, b]` pairs (`a < b`) whose sum equals `target`, ordered by ascending `a`.",
      constraints: [
        "0 <= number of nodes <= 10^5",
        "1 <= Node.val <= 10^5",
        "1 <= target <= 10^5",
        "The doubly linked list is sorted in strictly increasing order with distinct values",
      ],
      examples: [
        {
          input: "head = [1, 2, 4, 5, 6, 8, 9], target = 7",
          output: "[[1, 6], [2, 5]]",
          explanation: "Only pairs 1 + 6 = 7 and 2 + 5 = 7 sum to target 7.",
        },
        {
          input: "head = [1, 5, 6], target = 6",
          output: "[[1, 5]]",
          explanation: "1 + 5 = 6 is the unique valid pair.",
        },
        {
          input: "head = [1, 2, 3, 4], target = 10",
          output: "[]",
          explanation: "Maximum pair sum is 3 + 4 = 7 < 10, so no valid pair exists.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> findPairsWithGivenSum(ListNode* head, int target)` | Java: `public List<List<Integer>> findPairsWithGivenSum(ListNode head, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Pairs Nested Loop Scan",
      intuition: {
        thinking:
          "Without taking advantage of the sorted order or `prev` links, we can simply pair every node `t1` with every later node `t2` to its right and record `[t1.val, t2.val]` whenever `t1.val + t2.val == target`.",
        coreIdea:
          "Use two nested pointers: `t1` iterates from `head` to tail, and `t2` iterates from `t1.next` to tail, testing `t1.val + t2.val == target`.",
        whyItWorks:
          "Every distinct pair `(t1, t2)` with `t1` appearing earlier than `t2` (hence `t1.val < t2.val`) is examined exactly once.",
      },
      visual: {
        title: "All-Pairs Scan on [1 <-> 2 <-> 4 <-> 5 <-> 6 <-> 8 <-> 9], target = 7",
        caption: "Outer t1 = 1 pairs with inner t2 scanning right until hitting 6; outer t1 = 2 hits 5.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "t1 (pair 1)", highlight: true },
            { value: "2", subLabel: "t1 (pair 2)", highlight: true },
            { value: "4", subLabel: "tested" },
            { value: "5", subLabel: "match w/ 2", highlight: true },
            { value: "6", subLabel: "match w/ 1", highlight: true },
            { value: "8", subLabel: "t1+t2 > 7" },
            { value: "9", subLabel: "t1+t2 > 7" },
          ],
        },
        components: [
          {
            label: "Outer Pointer (t1)",
            desc: "Advances through every candidate smaller element a.",
          },
          {
            label: "Inner Pointer (t2)",
            desc: "Scans all successors of t1 checking t1.val + t2.val == target.",
          },
        ],
        walkthroughSteps: [
          "Fix t1 = 1 and scan t2 = 2, 4, 5, 6, 8, 9 -> find 1 + 6 = 7.",
          "Fix t1 = 2 and scan t2 = 4, 5, 6, 8, 9 -> find 2 + 5 = 7.",
          "Check remaining pairs from t1 = 4, 5, 6, 8 (none equal 7) and return [[1, 6], [2, 5]].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans = []`.",
          "Set outer pointer `t1 = head`.",
          "While `t1 != null`: set `t2 = t1.next`.",
          "While `t2 != null`: if `t1.val + t2.val == target`, append `[t1.val, t2.val]` to `ans`. Advance `t2 = t2.next`.",
          "Advance `t1 = t1.next`, then return `ans`.",
        ],
        pseudocode: `function findPairsWithGivenSum(head, target):
    ans <- []
    t1 <- head
    while t1 != null:
        t2 <- t1.next
        while t2 != null:
            if t1.val + t2.val == target:
                ans.append([t1.val, t2.val])
            t2 <- t2.next
        t1 <- t1.next
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int val;
    ListNode* next;
    ListNode* prev;
    ListNode(int value) : val(value), next(nullptr), prev(nullptr) {}
};
#endif

class Solution {
public:
    vector<vector<int>> findPairsWithGivenSum(ListNode* head, int target) {
        vector<vector<int>> ans;
        for (ListNode* t1 = head; t1 != nullptr; t1 = t1->next) {
            for (ListNode* t2 = t1->next; t2 != nullptr; t2 = t2->next) {
                if (t1->val + t2->val == target) {
                    ans.push_back({t1->val, t2->val});
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode prev;
    ListNode(int val) {
        this.val = val;
        this.next = null;
        this.prev = null;
    }
}
*/

class Solution {
    public List<List<Integer>> findPairsWithGivenSum(ListNode head, int target) {
        List<List<Integer>> ans = new ArrayList<>();
        for (ListNode t1 = head; t1 != null; t1 = t1.next) {
            for (ListNode t2 = t1.next; t2 != null; t2 = t2.next) {
                if (t1.val + t2.val == target) {
                    ans.add(Arrays.asList(t1.val, t2.val));
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Does not mutate the DLL in any way (read-only traversal).",
          "Because `N <= 10^5`, `O(N^2)` reaches `5 * 10^9` pair checks and times out on large inputs.",
        ],
        equivalenceNote:
          "Both C++ and Java test all `N(N - 1)/2` forward pairs in identical order.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation: "Checks every ordered pair `(t1, t2)` among `N` nodes: `N(N - 1)/2 = O(N^2)`.",
        spaceExplanation: "Only loop pointers `t1` and `t2` are used beyond the returned `ans` container.",
      },
    },
    optimized: {
      label: "Two-End Converging Pointers (Left & Right)",
      intuition: {
        thinking:
          "Because a doubly linked list lets us step backward via `.prev` in `O(1)` AND the values are sorted in strictly increasing order, we can run the exact same Two-Sum II converging two-pointer technique used on sorted arrays! Start `left` at `head` (smallest) and `right` at `tail` (largest) and close them inward.",
        coreIdea:
          "Walk `right` to the tail node once. While `left != right && right.next != left` (i.e., `left` stays strictly before `right`): check `sum = left.val + right.val`. If `sum == target`, record `[left.val, right.val]` and move both (`left = left.next`, `right = right.prev`); if `sum < target`, advance `left`; else retreat `right`.",
        whyItWorks:
          "When `left.val + right.val < target`, `left` summed with ANY node at or left of `right` is strictly `< target`, so `left` can safely be discarded (`left = left.next`). Symmetrically, when `sum > target`, `right` summed with ANY node at or right of `left` exceeds `target`, so `right` can be discarded (`right = right.prev`).",
        bruteForceBottleneck:
          "Tests `O(N^2)` redundant pairs without using either sorted monotonicity or the DLL's `prev` pointer.",
        eliminatedWork:
          "Discards an entire row or column of the pair matrix on every comparison, converging in at most `N` pointer steps.",
        techniqueUsed: "Bidirectional two-pointer convergence (`head` -> and `tail` <-).",
        comparisonWithBruteForce:
          "Reduces runtime from quadratic `O(N^2)` to linear `O(N)` while keeping auxiliary space at `O(1)`.",
      },
      visual: {
        title: "Two-End Convergence on [1 <-> 2 <-> 4 <-> 5 <-> 6 <-> 8 <-> 9], target = 7",
        caption: "right walks backward via prev from 9 -> 8 -> 6 (match [1,6]), then [2,5] match, then pointers cross at 4.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "L1 (+6=7)", highlight: true },
            { value: "2", subLabel: "L2 (+5=7)", highlight: true },
            { value: "4", subLabel: "L3==R3 stop" },
            { value: "5", subLabel: "R2 (match)", highlight: true },
            { value: "6", subLabel: "R1 (match)", highlight: true },
            { value: "8", subLabel: "1+8=9 > 7" },
            { value: "9", subLabel: "tail (1+9=10)" },
          ],
        },
        components: [
          {
            label: "Left Pointer (head ->)",
            desc: "Advances right whenever left.val + right.val <= target.",
          },
          {
            label: "Right Pointer (<- tail)",
            desc: "Retreats via .prev whenever left.val + right.val >= target.",
          },
        ],
        walkthroughSteps: [
          "Walk right to tail (9); left = 1. Sum 1+9=10 > 7 -> right=8; 1+8=9 > 7 -> right=6.",
          "Sum 1+6=7 == target -> record [1, 6], advance left=2 and retreat right=5.",
          "Sum 2+5=7 == target -> record [2, 5], advance left=4 and retreat right=4 -> left == right stops loop.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans = []`. If `head == null || head.next == null`, return `ans`.",
          "Find `right = head` by advancing `while (right.next != null) right = right.next`; set `left = head`.",
          "While `left != right && right.next != left`:",
          "Compute `sum = left.val + right.val`.",
          "If `sum == target`: append `[left.val, right.val]` to `ans`, then `left = left.next` and `right = right.prev`.",
          "Else if `sum < target`, move `left = left.next`; else move `right = right.prev`.",
          "Return `ans`.",
        ],
        pseudocode: `function findPairsWithGivenSum(head, target):
    ans <- []
    if head == null or head.next == null: return ans
    left <- head
    right <- head
    while right.next != null:
        right <- right.next
    while left != right and right.next != left:
        sum <- left.val + right.val
        if sum == target:
            ans.append([left.val, right.val])
            left <- left.next
            right <- right.prev
        else if sum < target:
            left <- left.next
        else:
            right <- right.prev
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int val;
    ListNode* next;
    ListNode* prev;
    ListNode(int value) : val(value), next(nullptr), prev(nullptr) {}
};
#endif

class Solution {
public:
    vector<vector<int>> findPairsWithGivenSum(ListNode* head, int target) {
        vector<vector<int>> ans;
        if (head == nullptr || head->next == nullptr) return ans;

        ListNode* left = head;
        ListNode* right = head;
        while (right->next != nullptr) {
            right = right->next;
        }

        // Converge left and right while left stays strictly before right
        while (left != right && right->next != left) {
            int sum = left->val + right->val;
            if (sum == target) {
                ans.push_back({left->val, right->val});
                left = left->next;
                right = right->prev;
            } else if (sum < target) {
                left = left->next;
            } else {
                right = right->prev;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode prev;
    ListNode(int val) {
        this.val = val;
        this.next = null;
        this.prev = null;
    }
}
*/

class Solution {
    public List<List<Integer>> findPairsWithGivenSum(ListNode head, int target) {
        List<List<Integer>> ans = new ArrayList<>();
        if (head == null || head.next == null) return ans;

        ListNode left = head;
        ListNode right = head;
        while (right.next != null) {
            right = right.next;
        }

        // Two pointers meet or cross when all pairs are checked
        while (left != right && right.next != left) {
            int sum = left.val + right.val;
            if (sum == target) {
                ans.add(Arrays.asList(left.val, right.val));
                left = left.next;
                right = right.prev;
            } else if (sum < target) {
                left = left.next;
            } else {
                right = right.prev;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "The termination condition `left != right && right->next != left` cleanly stops both when pointers collide on an odd middle node (`left == right`) and when adjacent pointers step past each other (`right->next == left`).",
          "Because values are strictly increasing, `left->val < right->val` holds on every iteration before crossing.",
        ],
        equivalenceNote:
          "Both C++ and Java walk `right` to the DLL tail and converge `left` and `right` identically in `O(N)` time.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Finding `tail` takes `N - 1` steps and the converging loop moves `left` and `right` by at most `N` total steps (`O(N)`).",
        spaceExplanation: "Only two cursor pointers (`left`, `right`) are used in auxiliary memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested all-pairs scan (`t1`, `t2`)",
          optimized: "Converging `left` (`head`) & `right` (`tail`) pointers",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary",
          optimized: "`O(1)` auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works even if the DLL is unsorted",
          optimized: "Linear `O(N)` time with zero hash map, exploiting both sorted order and `.prev`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out for `N = 10^5` (`10^10` checks)",
          optimized: "Requires sorted DLL (with `.prev` pointers) for `O(1)` backward movement",
        },
      ],
      preferableReason:
        "Converging `left` and `right` drops runtime from `O(N^2)` to `O(N)` while keeping auxiliary space strictly `O(1)` (even beating a `HashSet` Two-Sum approach that costs `O(N)` extra space).",
      tradeoffNote:
        "On a singly linked list without `.prev`, achieving `O(N)` time would require `O(N)` auxiliary hash space; here the DLL's `.prev` pointer unlocks `O(N)` time with `O(1)` extra space.",
    },
    takeaways: {
      keyConcept: "Sorted DLLs support `O(1)` backward stepping via `.prev`, enabling classic sorted Two-Pointer convergence in `O(N)` time and `O(1)` space.",
      algorithmicPattern: "Converging Two Pointers on Sorted Doubly Linked List",
      commonMistakes: [
        "Writing `while (left != right)` alone: if adjacent nodes `(left, right)` match and BOTH advance (`left = left.next; right = right.prev`), they cross past each other (`right.next == left`) and loop infinitely or emit duplicate mirrored pairs!",
        "Forgetting to check `head == null || head.next == null` before walking `right` and entering the loop.",
      ],
      edgeCases: [
        "Empty or 1-node list: returns `[]` cleanly.",
        "Adjacent matching pair (e.g., `[1, 2, 3, 4], target = 5` -> `[1, 4], [2, 3]`): `right->next == left` terminates cleanly after `[2, 3]`.",
      ],
      interviewTips: [
        "Explicitly verify why `left != right && right.next != left` (or `left.val < right.val` when values are strictly increasing) prevents infinite pointer crossing.",
        "Highlight why DLL beats SLL here: SLL Two-Sum takes `O(N)` space or `O(N log N)`/`O(N^2)` time, whereas DLL achieves `O(N)` time and `O(1)` space.",
      ],
      relatedProblemIds: [
        "delete-all-occurrences-of-a-key-in-dll",
        "remove-duplicated-from-sorted-dll",
        "reverse-a-doubly-linked-list",
      ],
    },
  },
  {
    id: "check-if-the-i-th-bit-is-set-or-not",
    sequenceNumber: 208,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--bit-fundamentals",
    topicTitle: "Bit Fundamentals",
    title: "Check if the i-th bit is Set or Not",
    difficulty: "Basic",
    topicTags: ["Bit Manipulation"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/check-if-the-i-th-bit-is-set-or-not",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given two integers `n` and `i`, determine whether the `i`-th bit in the binary representation of `n` (0-indexed from the least significant bit on the right) is set (`1`) or unset (`0`). Return `true` if bit `i` is `1`, and `false` otherwise.",
      inputFormat:
        "Two integers `n` and `i` (`i` is the 0-based bit position starting from the LSB).",
      outputFormat:
        "Return a boolean (`true` if the `i`-th bit of `n` is `1`, else `false`).",
      constraints: ["1 <= n <= 10^9", "0 <= i <= 31"],
      examples: [
        {
          input: "n = 5, i = 0",
          output: "true",
          explanation: "5 in binary is 101; the 0-th bit (LSB) is 1.",
        },
        {
          input: "n = 10, i = 1",
          output: "true",
          explanation: "10 in binary is 1010; counting 0-indexed from the right, bit 1 is 1.",
        },
        {
          input: "n = 16, i = 3",
          output: "false",
          explanation: "16 in binary is 10000; only bit 4 is set, so bit 3 is 0.",
        },
      ],
      starterSignatureNote:
        "C++: `bool checkIthBit(int n, int i)` | Java: `public boolean checkIthBit(int n, int i)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Repeated Division Binary Decomposition",
      intuition: {
        thinking:
          "How do we check a specific binary digit on paper? By dividing `n` repeatedly by `2` and writing down remainders `n % 2` from bit `0` upward until reaching position `i`!",
        coreIdea:
          "Convert `n` bit-by-bit via `n % 2` and `n /= 2` into an array `bits[]` (or loop `i` divisions to discard lower bits), then check whether bit `i` exists and equals `1`.",
        whyItWorks:
          "Repeated division by `2` strips one base-2 digit per step from right to left, placing the `i`-th least significant bit directly at `bits[i]`.",
      },
      visual: {
        title: "Binary Decomposition Bits of n = 5 (0101), Target i = 0",
        caption: "Bit positions 0..3 extracted by n % 2 from LSB to MSB; bit index 0 equals 1.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "bit 3", value: "0", highlight: "dim" },
            { index: "bit 2", value: "1", highlight: "accent" },
            { index: "bit 1", value: "0", highlight: "dim" },
            { index: "bit 0", value: "1", highlight: "success" },
          ],
          pointers: [{ label: "i = 0 (LSB)", cellIndex: 3, color: "success" }],
        },
        components: [
          {
            label: "Remainder Stream (n % 2)",
            desc: "Generates binary digits from bit 0 (rightmost) upward: 5 -> 1, 2 -> 0, 1 -> 1.",
          },
          {
            label: "Bounds Check",
            desc: "If i exceeds the highest set bit index (i >= bits.size()), bit i is implicitly 0 (false).",
          },
        ],
        walkthroughSteps: [
          "Divide n = 5 repeatedly by 2: 5%2=1 (bit 0), 2%2=0 (bit 1), 1%2=1 (bit 2).",
          "Check index i = 0 against bits.size() = 3.",
          "bits[0] == 1, so return true.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty array `bits`.",
          "While `n > 0`: push `n % 2` into `bits` and set `n = n / 2`.",
          "If `i < bits.size()` and `bits[i] == 1`, return `true`; otherwise return `false`.",
        ],
        pseudocode: `function checkIthBit(n, i):
    bits <- []
    while n > 0:
        bits.append(n mod 2)
        n <- floor(n / 2)
    return i < length(bits) and bits[i] == 1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool checkIthBit(int n, int i) {
        vector<int> bits;
        while (n > 0) {
            bits.push_back(n & 1);
            n /= 2;
        }
        return i < static_cast<int>(bits.size()) && bits[i] == 1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean checkIthBit(int n, int i) {
        List<Integer> bits = new ArrayList<>();
        while (n > 0) {
            bits.add(n % 2);
            n /= 2;
        }
        return i < bits.size() && bits.get(i) == 1;
    }
}`,
        lineByLineNotes: [
          "Storing bits from LSB first ensures `bits[i]` directly corresponds to 0-based bit position `i` without reversing.",
          "Returning `false` when `i >= bits.size()` properly handles leading zero bits (such as `n = 16, i = 31`).",
        ],
        equivalenceNote:
          "Both C++ and Java decompose `n` from LSB to MSB and inspect position `i` identically.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(log N)",
        timeExplanation: "Halving `n` takes `floor(log2 n) + 1` iterations (at most 30 iterations for `n <= 10^9`).",
        spaceExplanation: "Stores up to `floor(log2 n) + 1` bits in the dynamic array.",
      },
    },
    optimized: {
      label: "Single-Instruction Bitmask Test (1U << i)",
      intuition: {
        thinking:
          "Instead of extracting all binary digits one by one, the CPU already stores `n` in binary! Creating a mask with a `1` solely at bit `i` (`1 << i`) and bitwise-ANDing it with `n` zeros out every other bit, leaving a non-zero value if and only if bit `i` of `n` was `1`.",
        coreIdea:
          "Shift an unsigned `1` left by `i` (`1U << i` in C++, `1 << i` in Java) and test `(n & mask) != 0`—equivalently, right-shift `n` by `i` (`((unsigned)n >> i) & 1`).",
        whyItWorks:
          "In the mask `1 << i`, bit `i` is `1` and all other 31 bits are `0`. Bitwise `&` preserves bit `i` of `n` and clears all others, so the result equals `2^i != 0` when bit `i` is set and `0` otherwise.",
        bruteForceBottleneck:
          "Allocates an array and loops up to `log2(n)` divisions to rebuild binary digits that already exist in registers.",
        eliminatedWork:
          "Eliminates the loop and array entirely using a single bitwise shift and AND instruction.",
        techniqueUsed: "Bitmask isolation (`(static_cast<unsigned int>(n) & (1U << i)) != 0`).",
        comparisonWithBruteForce:
          "Cuts both time and space from `O(log N)` down to exact `O(1)` CPU instructions.",
      },
      visual: {
        title: "Bitmask Isolation Trace for n = 5 (0101), i = 0",
        caption: "Mask (1 << 0 = 0001) isolates bit 0 via bitwise AND in one step.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Input n = 5",
              statusNote: "Binary 0101",
              cells: [
                { label: "b3: 0", highlight: "dim" },
                { label: "b2: 1", highlight: "dim" },
                { label: "b1: 0", highlight: "dim" },
                { label: "b0: 1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Mask (1 << 0)",
              statusNote: "Only bit 0 is 1",
              cells: [
                { label: "b3: 0", highlight: "dim" },
                { label: "b2: 0", highlight: "dim" },
                { label: "b1: 0", highlight: "dim" },
                { label: "b0: 1", highlight: "warn" },
              ],
            },
            {
              stepTitle: "n & (1 << 0)",
              statusNote: "0101 & 0001 = 0001 != 0 -> true",
              cells: [
                { label: "0", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "1 (!= 0 -> true)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Bitmask (1U << i)",
            desc: "Unsigned shift avoids signed 32-bit UB in C++ when i = 31.",
          },
          {
            label: "Non-Zero Check (!= 0)",
            desc: "Tests != 0 (NOT == 1) because 1U << i evaluates to 2^i, not 1!",
          },
        ],
        walkthroughSteps: [
          "Construct mask = 1U << 0 = 0001 (1 in decimal).",
          "Compute bitwise AND: 5 (0101) & 1 (0001) = 1.",
          "Since 1 != 0, bit 0 is set -> return true.",
        ],
      },
      algorithm: {
        steps: [
          "Compute bitmask `mask = (1U << i)` (`1 << i` in Java, using unsigned types in C++ to keep `i = 31` defined).",
          "Evaluate `(static_cast<unsigned int>(n) & mask) != 0`.",
          "Return the resulting boolean.",
        ],
        pseudocode: `function checkIthBit(n, i):
    return (n & (1 << i)) != 0`,
      },
      code: {
        cpp: `class Solution {
public:
    bool checkIthBit(int n, int i) {
        // Unsigned shift keeps i = 31 strictly defined in C++17 (no signed overflow UB)
        return (static_cast<unsigned int>(n) & (1U << i)) != 0U;
    }
};`,
        java: `class Solution {
    public boolean checkIthBit(int n, int i) {
        // Check whether bit i is 1 using left-shifted mask
        return (n & (1 << i)) != 0;
    }
}`,
        lineByLineNotes: [
          "Using `1U << i` in C++ is critical for `0 <= i <= 31`: signed `1 << 31` triggers Undefined Behavior in C++17, whereas `1U << 31` is 100% standard-defined.",
          "Compare `(n & mask) != 0`, never `== 1`, since `(10 & (1 << 1)) == 2 != 1`!",
        ],
        equivalenceNote:
          "Both C++ (`1U << i`) and Java (`1 << i`, well-defined for 32-bit `int`) test bit `i` in constant `O(1)` time without undefined behavior.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation: "Executes a single left-shift and bitwise AND instruction regardless of `n` or `i`.",
        spaceExplanation: "Zero extra variables or containers are allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Divide `n` repeatedly by 2 to build bit array and index `i`",
          optimized: "Left-shift bitmask `(n & (1U << i)) != 0`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(log N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(log N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mirrors pen-and-paper binary conversion",
          optimized: "Two CPU instructions (`SHL`, `AND`), zero allocation, works up to bit 31 safely",
        },
        {
          parameter: "Limitations",
          bruteForce: "Unnecessary loop and vector memory overhead",
          optimized: "Requires unsigned shift (`1U`) in C++ when `i == 31`",
        },
      ],
      preferableReason:
        "A single bitwise AND against `1U << i` tests any bit position `0..31` in `O(1)` time and `O(1)` space without dividing or allocating.",
      tradeoffNote:
        "Right-shifting `((unsigned int)n >> i) & 1` (or `(n >>> i) & 1` in Java) is an equally `O(1)` alternative and naturally handles both positive and negative two's-complement integers cleanly.",
    },
    takeaways: {
      keyConcept: "To inspect bit `i`, mask with `1U << i` and check `!= 0`, or unsigned-right-shift `n` by `i` and mask `& 1`.",
      algorithmicPattern: "Bitmask Isolation",
      commonMistakes: [
        "Writing `(n & (1 << i)) == 1` instead of `!= 0`: for `i >= 1`, the masked value is `2^i`, not `1`!",
        "Writing signed `1 << 31` in C++ when `i = 31`, which triggers signed shift Undefined Behavior; always use `1U << i`.",
      ],
      edgeCases: [
        "`i = 31` (MSB of 32-bit `int`): handled cleanly via `1U << 31` without UB.",
        "`n = 1` with `i = 0` (`true`) vs `i = 1` (`false`), and `i` beyond highest set bit.",
      ],
      interviewTips: [
        "Always check whether bit indexing in the prompt is 0-based from LSB (standard) or 1-based.",
        "Proactively call out `1U << i` in C++ (and `>>>` in Java when right-shifting) to demonstrate systems-level bit safety.",
      ],
      relatedProblemIds: [
        "check-if-a-number-is-odd-or-not",
        "set-the-rightmost-unset-bit",
        "count-the-number-of-set-bits",
      ],
    },
  },
  {
    id: "check-if-a-number-is-odd-or-not",
    sequenceNumber: 209,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--bit-fundamentals",
    topicTitle: "Bit Fundamentals",
    title: "Check if a Number is Odd or Not",
    difficulty: "Basic",
    topicTags: ["Bit Manipulation"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/check-if-a-number-is-odd-or-not",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/check-even-or-odd",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a non-negative integer `n`, determine whether `n` is odd. Return `true` if `n` is odd (not divisible by 2), and `false` if `n` is even.",
      inputFormat: "A single non-negative integer `n`.",
      outputFormat: "Return `true` when `n` is odd, or `false` when `n` is even.",
      constraints: ["0 <= n <= 10^4"],
      examples: [
        {
          input: "n = 7",
          output: "true",
          explanation: "7 in binary is 111 (LSB is 1) and 7 % 2 = 1 != 0, so 7 is odd.",
        },
        {
          input: "n = 0",
          output: "false",
          explanation: "0 in binary is 0 (LSB is 0) and 0 % 2 = 0, so 0 is even.",
        },
        {
          input: "n = 10000",
          output: "false",
          explanation: "10000 is divisible by 2 (LSB is 0), so it is even.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isOdd(int n)` | Java: `public boolean isOdd(int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Arithmetic Modulo Division (n % 2 != 0)",
      intuition: {
        thinking:
          "By the definition of parity, an integer is odd whenever dividing by `2` leaves a non-zero remainder. Using the modulo operator `%` translates that arithmetic rule directly into code.",
        coreIdea:
          "Evaluate `n % 2 != 0` using integer remainder division.",
        whyItWorks:
          "Any integer `n` can be written as `2q + r` with `r in {0, 1}` (or `{-1, 0}` for negative `n`); `r != 0` holds if and only if `n` is odd.",
      },
      visual: {
        title: "Modulo Parity Division on n = 7 vs n = 0",
        caption: "Remainder after dividing by 2 decides parity directly.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Example 1: n = 7",
              statusNote: "7 = 2 * 3 + 1",
              cells: [
                { label: "7 / 2 = 3", highlight: "dim" },
                { label: "7 % 2 = 1 (!= 0)", highlight: "success" },
                { label: "Odd -> true", highlight: "success" },
              ],
            },
            {
              stepTitle: "Example 2: n = 0",
              statusNote: "0 = 2 * 0 + 0",
              cells: [
                { label: "0 / 2 = 0", highlight: "dim" },
                { label: "0 % 2 = 0", highlight: "warn" },
                { label: "Even -> false", highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Modulo Operator (% 2)",
            desc: "Computes integer division remainder; checks != 0 rather than == 1 to remain safe even for negative values.",
          },
          {
            label: "Arithmetic Latency",
            desc: "Without compiler strength-reduction, division/modulo takes more CPU cycles than a single-cycle bitwise AND.",
          },
        ],
        walkthroughSteps: [
          "Receive integer n (e.g., 7).",
          "Compute remainder n % 2 = 1.",
          "Compare remainder != 0 and return true.",
        ],
      },
      algorithm: {
        steps: [
          "Take the input integer `n` and compute its remainder upon division by `2`: `rem = n % 2`.",
          "Compare `rem != 0` rather than `rem == 1` so parity holds uniformly even outside non-negative bounds.",
          "Return `true` when `rem != 0` (odd) and `false` otherwise (even).",
        ],
        pseudocode: `function isOdd(n):
    return (n mod 2) != 0`,
      },
      code: {
        cpp: `class Solution {
public:
    bool isOdd(int n) {
        // Compare != 0 (safe even if negative values are ever passed)
        return (n % 2) != 0;
    }
};`,
        java: `class Solution {
    public boolean isOdd(int n) {
        // Arithmetic remainder check
        return (n % 2) != 0;
    }
}`,
        lineByLineNotes: [
          "Writing `(n % 2) != 0` instead of `(n % 2) == 1` prevents bugs if negative odd numbers (`-3 % 2 == -1`) are ever supplied.",
          "Executes in constant `O(1)` time.",
        ],
        equivalenceNote:
          "Both C++ and Java compute exact integer remainder modulo 2 in `O(1)` time.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation: "A single remainder operation executes in constant time.",
        spaceExplanation: "No auxiliary storage is used.",
      },
    },
    optimized: {
      label: "Least Significant Bit Mask ((n & 1) != 0)",
      intuition: {
        thinking:
          "In binary, every bit at position `k >= 1` represents `2^k`, which is strictly even! Therefore, the entire number `n` is odd if and only if bit `0` (the least significant bit, worth `2^0 = 1`) is `1`.",
        coreIdea:
          "Mask out every higher bit using `(n & 1) != 0` (`(n & 1) == 1`).",
        whyItWorks:
          "For any integer `n = sum(b_k * 2^k)`, all terms with `k >= 1` are multiples of `2`. Hence `n mod 2 == b_0 == (n & 1)`, even for negative integers in two's complement!",
        bruteForceBottleneck:
          "Conceptually invokes integer division/modulo semantics (and `(n % 2) == 1` breaks on negative odd integers).",
        eliminatedWork:
          "Tests bit `0` directly in a single bitwise `AND` instruction without division or sign surprises.",
        techniqueUsed: "LSB bitwise parity check (`(n & 1) != 0`).",
        comparisonWithBruteForce:
          "Matches `O(1)` asymptotic bounds while using a direct single-cycle bitwise instruction and handling two's-complement negatives uniformly.",
      },
      visual: {
        title: "LSB Bitmask Check on n = 7 (111) vs n = 0 (000)",
        caption: "Only bit 0 contributes to parity; higher bits 2^1, 2^2, ... are always even.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "bit 2 (2^2=4)", value: "1", highlight: "dim" },
            { index: "bit 1 (2^1=2)", value: "1", highlight: "dim" },
            { index: "bit 0 (2^0=1)", value: "1", highlight: "success" },
          ],
          pointers: [{ label: "n & 1 = 1 (ODD)", cellIndex: 2, color: "success" }],
        },
        components: [
          {
            label: "Higher Bits (k >= 1)",
            desc: "Every bit 2^1, 2^2, ... is even and cleared to 0 by mask 1.",
          },
          {
            label: "Bit 0 (LSB)",
            desc: "7 & 1 = 111 & 001 = 1 (true); 0 & 1 = 000 & 001 = 0 (false).",
          },
        ],
        walkthroughSteps: [
          "Represent n = 7 in binary as 111 (bit 2 = 4, bit 1 = 2, bit 0 = 1).",
          "Apply mask 1 (001): 111 & 001 = 001 = 1.",
          "Return (n & 1) != 0 -> true.",
        ],
      },
      algorithm: {
        steps: [
          "Isolate the least significant bit of `n` using a bitwise AND with mask `1`: `lsb = n & 1`.",
          "Evaluate `lsb != 0` (equivalently `lsb == 1`, since higher binary powers `2^1, 2^2, ...` are all even).",
          "Return `true` if bit 0 is `1` (odd) and `false` if bit 0 is `0` (even).",
        ],
        pseudocode: `function isOdd(n):
    return (n & 1) != 0`,
      },
      code: {
        cpp: `class Solution {
public:
    bool isOdd(int n) {
        // Bit 0 is 1 iff n is odd (works for negative two's complement values too)
        return (n & 1) != 0;
    }
};`,
        java: `class Solution {
    public boolean isOdd(int n) {
        // Check least significant bit directly
        return (n & 1) != 0;
    }
}`,
        lineByLineNotes: [
          "`n & 1` produces either `0` or `1` regardless of the sign or magnitude of `n`.",
          "Works identically across non-negative integers (`0..10^4`) and negative two's-complement integers.",
        ],
        equivalenceNote:
          "Both C++ and Java execute a single `(n & 1) != 0` bitmask instruction.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation: "Executes one bitwise AND instruction in constant time.",
        spaceExplanation: "No auxiliary variables or memory are allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Modulo arithmetic `(n % 2) != 0`",
          optimized: "Bitwise LSB mask `(n & 1) != 0`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Readable high-level arithmetic intent",
          optimized: "Single bitwise hardware op, works cleanly with negative two's-complement ints",
        },
        {
          parameter: "Limitations",
          bruteForce: "Can hide negative-remainder bug if written as `n % 2 == 1`",
          optimized: "Assumes binary two's-complement integer representation (universal on modern hardware)",
        },
      ],
      preferableReason:
        "Bitwise `(n & 1) != 0` maps parity directly to the hardware LSB in one bitwise instruction and avoids negative modulo sign surprises.",
      tradeoffNote:
        "Asymptotically both are `O(1)` time and space, and modern optimizing compilers often lower `(n % 2) != 0` (especially on unsigned values) into `(n & 1)` automatically; writing `(n & 1)` explicitly communicates bitwise intent.",
    },
    takeaways: {
      keyConcept: "Every binary place `2^k` for `k >= 1` is even, so parity depends solely on the least significant bit (`n & 1`).",
      algorithmicPattern: "LSB Parity Masking",
      commonMistakes: [
        "Writing `n % 2 == 1` when negative inputs might appear (`-5 % 2` evaluates to `-1` in C++ and Java, returning `false`!).",
        "Confusing `n & 1` (parity check) with `n | 1` (which forces a number odd).",
      ],
      edgeCases: [
        "`n = 0`: bit 0 is `0`, returning `false` (0 is even).",
        "Odd negative integers (outside `0..10^4`): `(n & 1) == 1` still evaluates `true` cleanly.",
      ],
      interviewTips: [
        "Explain why `2^1, 2^2, ...` are all divisible by 2 so only bit `0` matters.",
        "Note the negative-modulo trap `-3 % 2 == -1` vs `(-3 & 1) == 1` if asked why bitwise `& 1` is cleaner.",
      ],
      relatedProblemIds: [
        "check-if-the-i-th-bit-is-set-or-not",
        "check-if-a-number-is-power-of-2-or-not",
        "set-the-rightmost-unset-bit",
      ],
    },
  },
  {
    id: "check-if-a-number-is-power-of-2-or-not",
    sequenceNumber: 210,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--bit-fundamentals",
    topicTitle: "Bit Fundamentals",
    title: "Check if a Number is Power of 2 or Not",
    difficulty: "Basic",
    topicTags: ["Bit Manipulation"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/check-if-a-number-is-power-of-2-or-not",
      leetcodeUrl: "https://leetcode.com/problems/power-of-two/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a signed 32-bit integer `n`, return `true` if `n` is an exact power of two (`n == 2^x` for some integer `x >= 0`), and `false` otherwise. Can you determine this in `O(1)` time without using loops or recursion?",
      inputFormat: "A single 32-bit signed integer `n`.",
      outputFormat: "Return `true` if `n == 2^x` for some non-negative integer `x`, otherwise `false`.",
      constraints: ["-2^31 <= n <= 2^31 - 1"],
      examples: [
        {
          input: "n = 1",
          output: "true",
          explanation: "2^0 = 1, so 1 is a power of two.",
        },
        {
          input: "n = 16",
          output: "true",
          explanation: "2^4 = 16 (binary 10000 has a single set bit).",
        },
        {
          input: "n = -8",
          output: "false",
          explanation: "No integer exponent x yields a negative value 2^x.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isPowerOfTwo(int n)` | Java: `public boolean isPowerOfTwo(int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Repeated Division by Two",
      intuition: {
        thinking:
          "Any positive power of two `2^x` stays evenly divisible by `2` until it reduces all the way down to `1`. Any non-power of two either starts `<= 0` or hits an odd factor strictly greater than `1`.",
        coreIdea:
          "Reject `n <= 0` immediately. Repeatedly divide `n` by `2` while `n % 2 == 0`, then check if the final quotient equals `1`.",
        whyItWorks:
          "Repeatedly factoring out powers of `2` strips all `2`s from `n`'s prime factorization; `n == 2^x` holds iff no odd prime factor (`> 1`) remains.",
      },
      visual: {
        title: "Repeated Halving Trace on n = 16 vs n = 12",
        caption: "16 halves cleanly down to 1 (true), whereas 12 stalls at odd factor 3 (false).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "n = 16 (start)",
              statusNote: "Even -> /2",
              cells: [
                { label: "16", highlight: "accent" },
                { label: "8", highlight: "accent" },
                { label: "4", highlight: "accent" },
                { label: "2", highlight: "accent" },
                { label: "1 == 1 -> true", highlight: "success" },
              ],
            },
            {
              stepTitle: "n = 12 (contrast)",
              statusNote: "Stalls at odd 3 != 1",
              cells: [
                { label: "12", highlight: "dim" },
                { label: "6", highlight: "dim" },
                { label: "3 (odd != 1 -> false)", highlight: "error" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Non-Positive Guard (n <= 0)",
            desc: "Immediately returns false for 0 and negative values like -8 or INT_MIN without entering the loop.",
          },
          {
            label: "Halving Loop",
            desc: "Divides n by 2 while n % 2 == 0 and tests n == 1 at exit.",
          },
        ],
        walkthroughSteps: [
          "Guard: n = 16 > 0 (proceed). If n <= 0, return false immediately.",
          "Divide repeatedly while even: 16 -> 8 -> 4 -> 2 -> 1.",
          "Loop ends at 1; since n == 1, return true.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 0`, return `false`.",
          "While `n % 2 == 0`, update `n = n / 2`.",
          "Return `n == 1`.",
        ],
        pseudocode: `function isPowerOfTwo(n):
    if n <= 0: return false
    while n mod 2 == 0:
        n <- n / 2
    return n == 1`,
      },
      code: {
        cpp: `class Solution {
public:
    bool isPowerOfTwo(int n) {
        if (n <= 0) return false;
        while (n % 2 == 0) {
            n /= 2;
        }
        return n == 1;
    }
};`,
        java: `class Solution {
    public boolean isPowerOfTwo(int n) {
        if (n <= 0) return false;
        while (n % 2 == 0) {
            n /= 2;
        }
        return n == 1;
    }
}`,
        lineByLineNotes: [
          "`if (n <= 0) return false;` prevents infinite division on `n == 0` (`0 % 2 == 0`).",
          "Uses a loop, whereas the follow-up asks for a loop-free `O(1)` solution.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical `n <= 0` guards and `while (n % 2 == 0)` halving loops.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation: "Divides `n` by `2` up to `floor(log2 n)` times (at most 30 iterations for 32-bit `int`).",
        spaceExplanation: "No extra arrays or recursion frames are used.",
      },
    },
    optimized: {
      label: "Brian Kernighan's Single-Set-Bit Check (n & (n - 1))",
      intuition: {
        thinking:
          "What makes a positive integer a power of two in binary? Every power of two `2^x` has EXACTLY ONE set bit (`1` followed by `x` zeros: `1, 10, 100, 1000, 10000...`). Subtracting `1` flips that lone `1` to `0` and all trailing `0`s to `1`s (`10000 - 1 = 01111`), so `n & (n - 1)` becomes `0`!",
        coreIdea:
          "Check `n > 0 && (n & (n - 1)) == 0` in a single loop-free boolean expression.",
        whyItWorks:
          "For any `n > 0`, `n & (n - 1)` clears the rightmost set bit of `n`. The result equals `0` if and only if `n` had at most one set bit—combined with `n > 0`, that happens iff `n` has exactly one set bit (`n == 2^x`).",
        bruteForceBottleneck:
          "Performs up to `log2(N)` loop iterations dividing by 2.",
        eliminatedWork:
          "Tests the unique-set-bit property in two constant-time bitwise/arithmetic instructions without loops or recursion.",
        techniqueUsed: "Lowest-set-bit clearing (`n & (n - 1) == 0`) with positivity guard.",
        comparisonWithBruteForce:
          "Satisfies the loop-free follow-up, improving time from `O(log N)` to strict `O(1)` while remaining `O(1)` space.",
      },
      visual: {
        title: "Single-Bit Property: n = 16 (10000) vs n = 10 (1010)",
        caption: "n & (n - 1) clears the lowest 1-bit; only single-bit positive numbers collapse to 0.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "n = 16 (2^4)",
              statusNote: "10000 & 01111 = 00000",
              cells: [
                { label: "n = 10000", highlight: "accent" },
                { label: "n-1 = 01111", highlight: "warn" },
                { label: "AND = 00000 (true!)", highlight: "success" },
              ],
            },
            {
              stepTitle: "n = 10 (not power of 2)",
              statusNote: "1010 & 1001 = 1000 != 0",
              cells: [
                { label: "n = 1010", highlight: "dim" },
                { label: "n-1 = 1001", highlight: "dim" },
                { label: "AND = 1000 (!= 0 -> false)", highlight: "error" },
              ],
            },
            {
              stepTitle: "n = -8 or 0 (guard n > 0)",
              statusNote: "Short-circuits before subtraction",
              cells: [
                { label: "n <= 0 -> false immediately", highlight: "error" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Positivity Short-Circuit (n > 0)",
            desc: "Rejects 0 and negatives like INT_MIN (-2^31) BEFORE evaluating n - 1, preventing signed underflow UB.",
          },
          {
            label: "Clear Lowest Set Bit (n & (n - 1))",
            desc: "Returns 0 iff n has only a single 1-bit in binary.",
          },
        ],
        walkthroughSteps: [
          "Verify n > 0 (16 > 0 passes; 0 or -8 returns false immediately).",
          "Compute n - 1 = 15 (01111 in binary).",
          "Compute 16 & 15 = 10000 & 01111 = 0 -> return true.",
        ],
      },
      algorithm: {
        steps: [
          "Verify `n > 0`; if false, return `false` immediately via short-circuit `&&`.",
          "Compute `(n & (n - 1)) == 0`.",
          "Return the combined boolean result.",
        ],
        pseudocode: `function isPowerOfTwo(n):
    return n > 0 and (n & (n - 1)) == 0`,
      },
      code: {
        cpp: `class Solution {
public:
    bool isPowerOfTwo(int n) {
        // n > 0 short-circuits before (n - 1), keeping INT_MIN completely UB-free
        return n > 0 && (n & (n - 1)) == 0;
    }
};`,
        java: `class Solution {
    public boolean isPowerOfTwo(int n) {
        // Positive power of two has exactly one set bit
        return n > 0 && (n & (n - 1)) == 0;
    }
}`,
        lineByLineNotes: [
          "Short-circuiting `n > 0 && ...` is crucial for `n = INT_MIN (-2^31)`: in C++, evaluating `INT_MIN - 1` would trigger signed integer overflow UB, and in Java `INT_MIN & (INT_MIN - 1) == 0` too (`0x80000000 & 0x7FFFFFFF == 0`)!",
          "Zero loops, zero recursion, zero branches beyond the positivity check.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical single-line expression `n > 0 && (n & (n - 1)) == 0` safely across the full 32-bit signed integer range.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation: "Executes constant comparison, subtraction, and bitwise AND instructions.",
        spaceExplanation: "Zero extra variables or memory allocations.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeatedly divide `n` by `2` while even",
          optimized: "Single-bit mask `n > 0 && (n & (n - 1)) == 0`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(log N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Intuitive arithmetic factorization",
          optimized: "Loop-free, recursion-free, executes in 3 CPU instructions",
        },
        {
          parameter: "Limitations",
          bruteForce: "Uses loops (`log2 N` iterations)",
          optimized: "Must guard `n > 0` first to reject `0` and `INT_MIN`",
        },
      ],
      preferableReason:
        "`n > 0 && (n & (n - 1)) == 0` solves the problem cleanly in `O(1)` time without any loops or recursion.",
      tradeoffNote:
        "Another `O(1)` alternative is checking `(1 << 30) % n == 0` when `n > 0`, since `2^30` is the largest signed 32-bit power of two, though `n & (n - 1)` avoids slow integer modulo and generalizes cleanly to 64-bit types.",
    },
    takeaways: {
      keyConcept: "A positive integer is a power of two iff its binary representation contains exactly one `1` bit, tested via `n > 0 && (n & (n - 1)) == 0`.",
      algorithmicPattern: "Lowest Set Bit Clearing (Brian Kernighan Trick)",
      commonMistakes: [
        "Omitting `n > 0`, which wrongly returns `true` for `n = 0` (`0 & -1 == 0`) and for `INT_MIN` (`0x80000000 & 0x7fffffff == 0`)!",
        "Writing `(n & n - 1) == 0` in languages or contexts without realizing `&` has lower precedence than `==`—always parenthesize `(n & (n - 1)) == 0`!",
      ],
      edgeCases: [
        "`n = 1`: `2^0 = 1` returns `true`.",
        "`n = 0`, `n = -8`, and `n = -2147483648` (`INT_MIN`): all return `false` safely without UB.",
      ],
      interviewTips: [
        "Remember operator precedence in C++/Java: `==` binds TIGHTER than `&` (`n & (n - 1) == 0` parses as `n & ((n - 1) == 0)`!), so parentheses around `(n & (n - 1))` are mandatory.",
        "Call out why `INT_MIN` (`1000...000` in two's complement) has only one set bit yet is NOT a positive power of two, justifying `n > 0`.",
      ],
      relatedProblemIds: [
        "count-the-number-of-set-bits",
        "check-if-a-number-is-odd-or-not",
        "set-the-rightmost-unset-bit",
      ],
    },
  },
  {
    id: "count-the-number-of-set-bits",
    sequenceNumber: 211,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--bit-fundamentals",
    topicTitle: "Bit Fundamentals",
    title: "Count the Number of Set Bits",
    difficulty: "Basic",
    topicTags: ["Bit Manipulation"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/count-the-number-of-set-bits",
      leetcodeUrl: "https://leetcode.com/problems/number-of-1-bits/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/count-set-bits-in-an-integer",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer `n`, return the total number of set bits (`1` bits, also called the Hamming weight / population count) in its binary representation.",
      inputFormat: "A single non-negative integer `n`.",
      outputFormat: "Return an integer count of `1` bits in the binary representation of `n`.",
      constraints: ["0 <= n <= 10^9"],
      examples: [
        {
          input: "n = 5",
          output: "2",
          explanation: "5 in binary is 101, which contains two set bits.",
        },
        {
          input: "n = 15",
          output: "4",
          explanation: "15 in binary is 1111, which contains four set bits.",
        },
        {
          input: "n = 32",
          output: "1",
          explanation: "32 is 2^5 = 100000 in binary, so only one bit is set.",
        },
      ],
      starterSignatureNote:
        "C++: `int countSetBits(int n)` | Java: `public int countSetBits(int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Shift-and-Mask Every Bit Position (O(log N) Scan)",
      intuition: {
        thinking:
          "To count how many `1`s exist in the binary expansion of `n`, we can inspect the least significant bit (`u & 1`) and shift `u` right by `1` bit (`u >>= 1`) repeatedly until `u` becomes `0`.",
        coreIdea:
          "Cast `n` to an unsigned 32-bit integer `u` (safe even if negative values are ever passed), accumulate `count += (u & 1)`, and shift `u >>>= 1` (`u >>= 1` on unsigned) until `u == 0`.",
        whyItWorks:
          "Every bit position of `u` reaches position 0 exactly once before being shifted away, so summing `u & 1` counts all set bits in `floor(log2 n) + 1` steps.",
      },
      visual: {
        title: "Right-Shift Bit Inspection for n = 5 (101)",
        caption: "Each step checks LSB (u & 1) and shifts u right by 1 until u == 0.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Step 1: u = 101 (5)",
              statusNote: "LSB = 1 -> count = 1",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "1 (LSB +1)", highlight: "success" },
              ],
            },
            {
              stepTitle: "Step 2: u = 10 (2)",
              statusNote: "LSB = 0 -> count = 1",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "0 (LSB +0)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Step 3: u = 1 (1)",
              statusNote: "LSB = 1 -> count = 2 -> u=0 stop",
              cells: [{ label: "1 (LSB +1)", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "Unsigned Shift (u >>>= 1)",
            desc: "Shifts in 0s from the left so even 32-bit negative inputs terminate safely instead of sign-extending 1s.",
          },
          {
            label: "Bit-0 Accumulator",
            desc: "Adds u & 1 per bit position until no higher 1-bits remain.",
          },
        ],
        walkthroughSteps: [
          "u = 5 (101): u & 1 == 1 -> count = 1, shift right -> u = 2 (10).",
          "u = 2 (10): u & 1 == 0 -> count = 1, shift right -> u = 1 (1).",
          "u = 1 (1): u & 1 == 1 -> count = 2, shift right -> u = 0 -> loop exits returning 2.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `count = 0` and unsigned copy `u = (unsigned) n`.",
          "While `u != 0`: add `u & 1` to `count` and logical-right-shift `u` by 1 (`u >>= 1` in C++ unsigned, `u >>>= 1` in Java).",
          "Return `count`.",
        ],
        pseudocode: `function countSetBits(n):
    count <- 0
    u <- unsigned(n)
    while u != 0:
        count <- count + (u & 1)
        u <- u >>> 1
    return count`,
      },
      code: {
        cpp: `class Solution {
public:
    int countSetBits(int n) {
        unsigned int u = static_cast<unsigned int>(n);
        int count = 0;
        while (u != 0U) {
            count += static_cast<int>(u & 1U);
            u >>= 1;
        }
        return count;
    }
};`,
        java: `class Solution {
    public int countSetBits(int n) {
        int count = 0;
        int u = n;
        while (u != 0) {
            count += (u & 1);
            // Unsigned right shift ensures termination even for negative ints
            u >>>= 1;
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "Using `unsigned int` in C++ and `>>>=` in Java avoids infinite loops if a caller ever passes a negative 32-bit integer.",
          "Still scans zero bits in sparse numbers (e.g., `n = 2^29` runs 30 iterations to count 1 set bit).",
        ],
        equivalenceNote:
          "Both C++ and Java logical-right-shift through all active bits identically in `O(log N)` iterations.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation: "Executes `floor(log2 N) + 1` iterations (up to 32 when MSB is set).",
        spaceExplanation: "Uses only scalar counters `u` and `count`.",
      },
    },
    optimized: {
      label: "Brian Kernighan's Algorithm (Clear Lowest Set Bit)",
      intuition: {
        thinking:
          "Why waste loop iterations examining `0` bits in sparse numbers like `2^29 = 1000...000`? Recall that `u & (u - 1)` turns off ONLY the rightmost `1` bit of `u`—skipping every trailing zero in a single `O(1)` step!",
        coreIdea:
          "Initialize `count = 0`. While `u != 0`, execute `u &= (u - 1)` and increment `count++`. The loop executes once per `1` bit in `n`.",
        whyItWorks:
          "Subtracting 1 borrows across all trailing zeros (`...1000 - 1 = ...0111`), so `u & (u - 1)` preserves all bits left of the rightmost `1` and clears that rightmost `1` along with everything after it. Each iteration strictly reduces the set-bit count by 1 until `u == 0`.",
        bruteForceBottleneck:
          "Inspects every single bit position (including every `0` bit) up to the highest set bit.",
        eliminatedWork:
          "Jumps directly from one set bit to the next, skipping all `0` bits completely.",
        techniqueUsed: "Brian Kernighan's lowest-set-bit clearing (`u &= (u - 1)`).",
        comparisonWithBruteForce:
          "Improves runtime from `Theta(log N)` bit checks to `O(k)` where `k <= log2(N) + 1` is the exact number of set bits (`1` step for any power of 2!).",
      },
      visual: {
        title: "Brian Kernighan Trace on n = 5 (101) & Contrast n = 32 (100000)",
        caption: "u &= (u - 1) jumps directly across zero gaps, counting k set bits in exactly k iterations.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 1: u = 101 (5)",
              statusNote: "101 & 100 = 100 -> count = 1",
              cells: [
                { label: "u = 101", highlight: "accent" },
                { label: "u-1 = 100", highlight: "warn" },
                { label: "next u = 100 (count=1)", highlight: "success" },
              ],
            },
            {
              stepTitle: "Iter 2: u = 100 (4)",
              statusNote: "100 & 011 = 000 -> count = 2 -> done!",
              cells: [
                { label: "u = 100", highlight: "accent" },
                { label: "u-1 = 011", highlight: "warn" },
                { label: "next u = 0 (return 2)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "u & (u - 1)",
            desc: "Strips the lowest 1-bit directly without inspecting intermediate 0 bits.",
          },
          {
            label: "Output-Sensitive Iterations",
            desc: "Runs 2 times for 5 (101) and only 1 time for 32 (100000).",
          },
        ],
        walkthroughSteps: [
          "Start with u = 5 (101), count = 0.",
          "Iteration 1: u = 101 & 100 = 100 (4), count = 1 (skipped bit 1 zero directly!).",
          "Iteration 2: u = 100 & 011 = 0, count = 2 -> u == 0 stops loop and returns 2.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `count = 0` and unsigned copy `u = unsigned(n)`.",
          "While `u != 0`: replace `u = u & (u - 1)` and increment `count` by `1`.",
          "Return `count`.",
        ],
        pseudocode: `function countSetBits(n):
    count <- 0
    u <- unsigned(n)
    while u != 0:
        u <- u & (u - 1)
        count <- count + 1
    return count`,
      },
      code: {
        cpp: `class Solution {
public:
    int countSetBits(int n) {
        unsigned int u = static_cast<unsigned int>(n);
        int count = 0;
        while (u != 0U) {
            // Clear the rightmost set bit in one operation
            u &= (u - 1U);
            count++;
        }
        return count;
    }
};`,
        java: `class Solution {
    public int countSetBits(int n) {
        int count = 0;
        while (n != 0) {
            // Two's complement n & (n - 1) works identically even for negative ints
            n &= (n - 1);
            count++;
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "Using `unsigned int` in C++ keeps `u - 1U` free of signed overflow UB even if `n == INT_MIN`.",
          "Wait-free `O(k)` iteration count equals the popcount `k` itself (`1 <= k <= 32`).",
        ],
        equivalenceNote:
          "Both C++ and Java clear the lowest set bit once per iteration and return exact popcount.",
      },
      complexity: {
        time: "O(k) (worst-case O(log N))",
        space: "O(1)",
        timeExplanation:
          "Loop runs `k` times where `k` is the exact count of `1` bits in `n` (`k <= floor(log2 N) + 1 <= 30` for `n <= 10^9`).",
        spaceExplanation: "Only scalar variables `count` and `u`/`n` are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Right-shift bit-by-bit testing `(u & 1)`",
          optimized: "Brian Kernighan's `u &= (u - 1)`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`Theta(log N)` (scans every bit up to MSB)",
          optimized: "`O(k)` where `k` = number of set bits (`O(log N)` worst case)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Uniform branchless-friendly bit loop",
          optimized: "Skips all zero bits; finishes in `O(1)` steps for sparse numbers",
        },
        {
          parameter: "Limitations",
          bruteForce: "Does redundant work on `0` bits",
          optimized: "Uses data-dependent loop trip count (still `<= 32`)",
        },
      ],
      preferableReason:
        "Brian Kernighan's algorithm runs strictly proportional to the number of set bits `k <= log2(N) + 1` with zero extra space.",
      tradeoffNote:
        "In production systems performing millions of popcounts, hardware intrinsics (`__builtin_popcount` in GCC/Clang, `Integer.bitCount` in Java) or an 8-bit 256-entry lookup table run in `O(1)` worst-case cycles without a data-dependent loop.",
    },
    takeaways: {
      keyConcept: "`u & (u - 1)` erases the rightmost set bit in `O(1)`, letting us count `k` set bits in exactly `k` steps.",
      algorithmicPattern: "Brian Kernighan Bit Counting",
      commonMistakes: [
        "Using signed right shift `n >>= 1` when `n` could be negative (arithmetic shift fills MSBs with `1`s and loops forever!).",
        "Confusing `n & (n - 1)` (clears lowest set bit) with `n & -n` (isolates lowest set bit).",
      ],
      edgeCases: [
        "`n = 0`: loop runs 0 times, returns `0`.",
        "`n = 2^30` or `n = 32`: Brian Kernighan runs just 1 iteration.",
      ],
      interviewTips: [
        "Know both `u & (u - 1)` (Brian Kernighan, `O(k)`) and hardware/lookup-table `O(1)` popcount (`Integer.bitCount` / `__builtin_popcount` / byte LUT) to shine in follow-ups.",
        "Always mention unsigned shift `>>>=` in Java and `unsigned int` in C++ for full 32-bit safety.",
      ],
      relatedProblemIds: [
        "check-if-a-number-is-power-of-2-or-not",
        "minimum-bit-flips-to-convert-number",
        "check-if-the-i-th-bit-is-set-or-not",
      ],
    },
  },
  {
    id: "set-the-rightmost-unset-bit",
    sequenceNumber: 212,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--bit-fundamentals",
    topicTitle: "Bit Fundamentals",
    title: "Set the Rightmost Unset Bit",
    difficulty: "Unspecified",
    topicTags: ["Bit Manipulation"],
    patternTags: [],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/set-the-rightmost-unset-bit",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a positive integer `n`, locate the rightmost `0` (unset) bit in its binary representation (counting from bit 0 upward) and set that bit to `1`. Return the resulting integer.",
      inputFormat: "A single positive integer `n`.",
      outputFormat:
        "Return the integer obtained after flipping the least significant `0` bit of `n` to `1`.",
      constraints: ["1 <= n <= 10^9"],
      examples: [
        {
          input: "n = 10",
          output: "11",
          explanation: "10 is 1010 in binary; bit 0 is the rightmost 0 bit, and setting it produces 1011 = 11.",
        },
        {
          input: "n = 13",
          output: "15",
          explanation: "13 is 1101 in binary; bit 1 is the rightmost 0 bit, and setting it yields 1111 = 15.",
        },
        {
          input: "n = 8",
          output: "9",
          explanation: "8 is 1000 in binary; setting bit 0 gives 1001 = 9.",
        },
      ],
      starterSignatureNote:
        "C++: `int setRightmostUnsetBit(int n)` | Java: `public int setRightmostUnsetBit(int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Bit-by-Bit Scan from LSB to MSB",
      intuition: {
        thinking:
          "Start at bit `i = 0` and walk upward (`i = 0, 1, 2, ...`). The very first position where bit `i` of `n` equals `0` is by definition the rightmost unset bit, so we simply OR in `1 << i` and stop!",
        coreIdea:
          "Iterate `i` from `0` to `30`: test `(n & (1U << i)) == 0`. At the first match, return `n | (1U << i)`.",
        whyItWorks:
          "Scanning strictly in ascending bit order (`0, 1, 2, ...`) guarantees the first unset position encountered is the least significant (rightmost) `0` bit; since `1 <= n <= 10^9 < 2^30`, bit `30` is guaranteed to be `0` if all lower bits are `1`.",
      },
      visual: {
        title: "LSB-Upward Unset Bit Scan on n = 10 (1010) & n = 13 (1101)",
        caption: "Scans i = 0, 1, ... and sets the first bit position whose value is 0.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "bit 3", value: "1", highlight: "dim" },
            { index: "bit 2", value: "1", highlight: "dim" },
            { index: "bit 1", value: "0 -> 1", highlight: "success" },
            { index: "bit 0", value: "1", highlight: "accent" },
          ],
          pointers: [{ label: "n=13: first 0 at i=1", cellIndex: 2, color: "success" }],
        },
        components: [
          {
            label: "Bit Scanner (i = 0..30)",
            desc: "Tests bit i sequentially using (n & (1U << i)) == 0.",
          },
          {
            label: "Bit Set (n | (1U << i))",
            desc: "For n = 10 (1010), i = 0 is 0 -> 10 | 1 = 11. For n = 13 (1101), i = 0 is 1, i = 1 is 0 -> 13 | 2 = 15.",
          },
        ],
        walkthroughSteps: [
          "Start scanning bit indices from i = 0 upward using mask 1U << i.",
          "For Example 1 (n = 10 = 1010): i = 0 is 0 -> immediately return 10 | 1 = 11.",
          "For Example 2 (n = 13 = 1101): i = 0 is 1 (skip), i = 1 is 0 -> return 13 | (1 << 1) = 15.",
        ],
      },
      algorithm: {
        steps: [
          "Loop `i` from `0` to `30` (all non-sign positions of positive 32-bit `int`).",
          "If `(n & (1 << i)) == 0`, return `n | (1 << i)`.",
          "Return `n` as a fallback if all bits are already `1`.",
        ],
        pseudocode: `function setRightmostUnsetBit(n):
    for i from 0 to 30:
        if (n & (1 << i)) == 0:
            return n | (1 << i)
    return n`,
      },
      code: {
        cpp: `class Solution {
public:
    int setRightmostUnsetBit(int n) {
        unsigned int u = static_cast<unsigned int>(n);
        for (int i = 0; i < 31; ++i) {
            unsigned int mask = (1U << i);
            if ((u & mask) == 0U) {
                return static_cast<int>(u | mask);
            }
        }
        return n;
    }
};`,
        java: `class Solution {
    public int setRightmostUnsetBit(int n) {
        for (int i = 0; i < 31; i++) {
            int mask = (1 << i);
            if ((n & mask) == 0) {
                return n | mask;
            }
        }
        return n;
    }
}`,
        lineByLineNotes: [
          "Checking `i < 31` (`0..30`) safely excludes the sign bit `31`, and since `n <= 10^9 < 2^30`, bit `30` is always unset whenever bits `0..29` are all `1`.",
          "Even when `n = 10^9`, loop finishes within at most 30 iterations.",
        ],
        equivalenceNote:
          "Both C++ and Java find the lowest `i in [0, 30]` with a zero bit and return `n | (1 << i)`.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(1)",
        timeExplanation: "Tests consecutive trailing `1` bits up to the rightmost `0` bit (`<= 31` iterations).",
        spaceExplanation: "Only loop counter `i` and mask are used.",
      },
    },
    optimized: {
      label: "Bitwise OR with Increment (n | (n + 1))",
      intuition: {
        thinking:
          "Compare `n` and `n + 1` in binary! When you add `1` to `n`, binary addition carries across all trailing `1`s (turning them into `0`s) and stops at the EXACT rightmost `0` bit—flipping it to `1` while leaving every higher bit unchanged! ORing `n` with `n + 1` restores the trailing `1`s from `n` and keeps that newly flipped `1`!",
        coreIdea:
          "Return `n | (n + 1)` directly (with an unsigned/INT_MAX safety check for `INT_MAX`).",
        whyItWorks:
          "Suppose `n` ends in `...0 11..1` (where bit `k` is `0` and bits `0..k-1` are `1`). Adding `1` yields `n + 1 = ...1 00..0`. Bitwise OR gives `(...0 11..1) | (...1 00..0) = ...1 11..1`, changing ONLY bit `k` from `0` to `1`!",
        bruteForceBottleneck:
          "Loops through trailing `1` bits sequentially to locate the rightmost `0` bit.",
        eliminatedWork:
          "Uses binary carry propagation in `n + 1` to locate and flip the rightmost `0` bit in two constant-time instructions.",
        techniqueUsed: "Carry-propagation bit trick (`n | (n + 1)`).",
        comparisonWithBruteForce:
          "Replaces up to 31 loop checks with `O(1)` constant-time instructions (`+ 1` and `|`) and zero branches.",
      },
      visual: {
        title: "Carry Propagation Trick: n | (n + 1) on n = 10 & n = 13",
        caption: "Adding 1 turns trailing 1s to 0s and flips the rightmost 0 to 1; OR restores the trailing 1s.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Example 1: n = 10 (1010)",
              statusNote: "1010 | 1011 = 1011 (11)",
              cells: [
                { label: "n = 1010", highlight: "dim" },
                { label: "n+1 = 1011", highlight: "accent" },
                { label: "n | (n+1) = 1011 (11)", highlight: "success" },
              ],
            },
            {
              stepTitle: "Example 2: n = 13 (1101)",
              statusNote: "1101 | 1110 = 1111 (15)",
              cells: [
                { label: "n = 1101", highlight: "dim" },
                { label: "n+1 = 1110", highlight: "accent" },
                { label: "n | (n+1) = 1111 (15)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Binary Carry (n + 1)",
            desc: "Turns the rightmost 0-bit to 1 while zeroing trailing 1s.",
          },
          {
            label: "Bitwise OR (|)",
            desc: "Restores all original 1 bits of n while preserving the newly set bit from n + 1.",
          },
        ],
        walkthroughSteps: [
          "Compute n + 1 so binary carry propagates across any trailing 1 bits and flips the rightmost 0 bit to 1.",
          "For Example 1 (n = 10 = 1010): n + 1 = 1011, and 1010 | 1011 = 1011 (11).",
          "For Example 2 (n = 13 = 1101): n + 1 = 1110, and 1101 | 1110 = 1111 (15).",
        ],
      },
      algorithm: {
        steps: [
          "Guard against `n == INT_MAX` (no positive unset bits remain in 31 value bits).",
          "Compute `n + 1`, which carries through all trailing `1` bits and flips the rightmost `0` bit to `1`.",
          "Bitwise-OR `n | (n + 1)` to preserve the trailing `1` bits while keeping that newly set bit, and return the result.",
        ],
        pseudocode: `function setRightmostUnsetBit(n):
    if n == INT_MAX: return n
    return n | (n + 1)`,
      },
      code: {
        cpp: `#include <climits>

class Solution {
public:
    int setRightmostUnsetBit(int n) {
        if (n == INT_MAX) return n;
        // Carry in (n + 1) flips the rightmost 0-bit to 1; OR keeps trailing 1s
        return n | (n + 1);
    }
};`,
        java: `class Solution {
    public int setRightmostUnsetBit(int n) {
        if (n == Integer.MAX_VALUE) return n;
        // n | (n + 1) sets the lowest unset bit in O(1)
        return n | (n + 1);
    }
}`,
        lineByLineNotes: [
          "Checking `n == INT_MAX` prevents signed overflow UB if `2^31 - 1` were ever passed; for all `1 <= n <= 10^9`, `n + 1 <= 10^9 + 1 < INT_MAX`.",
          "Also notice the dual formula: `n & (n - 1)` clears the rightmost `1` bit, while `n | (n + 1)` sets the rightmost `0` bit!",
        ],
        equivalenceNote:
          "Both C++ and Java return `n | (n + 1)` in `O(1)` time with identical `INT_MAX` boundary safety.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation: "Executes one addition and one bitwise OR instruction.",
        spaceExplanation: "Zero extra variables or memory are allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Loop bit positions `0..30` until `(n & (1 << i)) == 0`",
          optimized: "Carry trick `n | (n + 1)`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(log N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Explicitly exposes the exact bit index `i` if needed",
          optimized: "Branchless two-instruction `O(1)` evaluation",
        },
        {
          parameter: "Limitations",
          bruteForce: "Loops over trailing 1s",
          optimized: "Adds `1`, so `INT_MAX` needs a guard if outside `10^9` constraints",
        },
      ],
      preferableReason:
        "`n | (n + 1)` leverages hardware carry propagation to set the rightmost `0` bit in two constant-time instructions.",
      tradeoffNote:
        "Note an important problem-statement nuance: on all-ones prefixes like `n = 7` (`0111`), 32-bit binary representation has a leading `0` at bit 3 (`7 -> 15`). If a variant asks NOT to extend past the MSB of `n`, you would check `if ((n & (n + 1)) == 0) return n;` first; under standard 32-bit binary (`0..30`), `n | (n + 1)` sets bit 3 (`7 -> 15`) matching the bit scan.",
    },
    takeaways: {
      keyConcept: "Dual of `n & (n - 1)` (clear lowest 1-bit): `n | (n + 1)` sets the lowest 0-bit in `O(1)` via binary carry.",
      algorithmicPattern: "Carry-Propagation Bit Manipulation",
      commonMistakes: [
        "Using `n & (n + 1)` instead of `n | (n + 1)`: AND clears all trailing 1s instead of preserving them!",
        "Evaluating `n + 1` on `INT_MAX` without guarding against signed overflow.",
      ],
      edgeCases: [
        "Even `n` (e.g., `n = 8` or `10`): bit 0 is already `0`, so `n | (n + 1)` equals `n + 1`.",
        "All trailing `1`s (`n = 7 = 0111`): `7 | 8 = 15 = 1111` sets bit 3.",
      ],
      interviewTips: [
        "Pair `n | (n + 1)` with `~n & (n + 1)` (which isolates just the mask `1 << k` of the rightmost unset bit) to impress interviewers.",
        "Clarify with the interviewer whether `n = 7` (`111`) should become `15` (`1111`, 32-bit representation) or remain `7` (significant-width-only variant).",
      ],
      relatedProblemIds: [
        "check-if-the-i-th-bit-is-set-or-not",
        "check-if-a-number-is-power-of-2-or-not",
        "count-the-number-of-set-bits",
      ],
    },
  },
  {
    id: "swap-two-numbers",
    sequenceNumber: 213,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--bit-fundamentals",
    topicTitle: "Bit Fundamentals",
    title: "Swap Two Numbers",
    difficulty: "Basic",
    topicTags: ["Bit Manipulation"],
    patternTags: ["Bitwise XOR"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/swap-two-numbers",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two integers `a` and `b`, swap their values in-place using only the two variables themselves—without allocating a temporary variable. Compare solving this using arithmetic operations (`+` / `-`) versus bitwise XOR (`^`).",
      inputFormat: "Two integers `a` and `b`.",
      outputFormat:
        "Swap `a` and `b` in-place via C++ references (`void swap(int &a, int &b)`), or return `[b, a]` as a 2-element `int[]` in Java (`int[] swap(int a, int b)`).",
      constraints: ["-10^9 <= a, b <= 10^9"],
      examples: [
        {
          input: "a = 5, b = 10",
          output: "a = 10, b = 5 (Java: [10, 5])",
          explanation: "Values of a and b are exchanged without any third variable.",
        },
        {
          input: "a = -100, b = -200",
          output: "a = -200, b = -100 (Java: [-200, -100])",
          explanation: "Swapping negative numbers works identically.",
        },
        {
          input: "a = 0, b = 99",
          output: "a = 99, b = 0 (Java: [99, 0])",
          explanation: "Swapping when one value is zero yields a = 99, b = 0.",
        },
      ],
      starterSignatureNote:
        "C++: `void swap(int &a, int &b)` (mutates references in-place) | Java: `public int[] swap(int a, int b)` (returns swapped pair `[a, b]` because Java passes primitives by value).",
    },
    bruteForce: {
      label: "Arithmetic Sum & Difference Swap (a + b / a - b)",
      intuition: {
        thinking:
          "Without a temporary variable, we can temporarily pack BOTH numbers into `a` by storing their sum `a + b` in `a`. Then subtracting old `b` from the sum recovers old `a` into `b`, and subtracting new `b` from the sum recovers old `b` into `a`!",
        coreIdea:
          "Execute three steps (guarding `&a == &b` in C++): `a = a + b`, `b = a - b`, `a = a - b`.",
        whyItWorks:
          "Let initial values be `A` and `B`. Step 1 sets `a = A + B`. Step 2 computes `b = (A + B) - B = A`. Step 3 computes `a = (A + B) - A = B`. Within `[-10^9, 10^9]`, `|A + B| <= 2 * 10^9 < INT_MAX`.",
      },
      visual: {
        title: "Arithmetic Swap Trace for a = 5, b = 10",
        caption: "Stores sum (15) in a, extracts original a (5) into b, then extracts original b (10) into a.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initial",
              statusNote: "A = 5, B = 10",
              cells: [
                { label: "a = 5", highlight: "dim" },
                { label: "b = 10", highlight: "dim" },
              ],
            },
            {
              stepTitle: "1. a = a + b",
              statusNote: "a holds sum A + B",
              cells: [
                { label: "a = 15", highlight: "accent" },
                { label: "b = 10", highlight: "dim" },
              ],
            },
            {
              stepTitle: "2. b = a - b",
              statusNote: "b = 15 - 10 = 5 (old A)",
              cells: [
                { label: "a = 15", highlight: "accent" },
                { label: "b = 5", highlight: "success" },
              ],
            },
            {
              stepTitle: "3. a = a - b",
              statusNote: "a = 15 - 5 = 10 (old B)",
              cells: [
                { label: "a = 10", highlight: "success" },
                { label: "b = 5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Aliasing Guard (&a == &b)",
            desc: "In C++, if caller passes swap(x, x), skipping immediately avoids corrupting x to 2x - 2x = 0!",
          },
          {
            label: "Overflow Constraint",
            desc: "Works within [-10^9, 10^9], but overflows signed 32-bit int if |a + b| > 2^31 - 1.",
          },
        ],
        walkthroughSteps: [
          "Guard self-aliasing in C++ (&a == &b).",
          "Compute a = a + b (5 + 10 = 15), then b = a - b (15 - 10 = 5).",
          "Compute a = a - b (15 - 5 = 10), completing swap (a = 10, b = 5).",
        ],
      },
      algorithm: {
        steps: [
          "In C++, return early if `&a == &b` (same memory variable passed twice).",
          "Compute `a = a + b`.",
          "Compute `b = a - b` (now `b` holds original `a`).",
          "Compute `a = a - b` (now `a` holds original `b`).",
          "In Java, return `new int[]{a, b}`.",
        ],
        pseudocode: `procedure swap(a, b):
    if sameReference(a, b): return
    a <- a + b
    b <- a - b
    a <- a - b`,
      },
      code: {
        cpp: `class Solution {
public:
    void swap(int &a, int &b) {
        // Guard against self-aliasing swap(x, x) which would corrupt a to 0
        if (&a == &b) return;
        a = a + b;
        b = a - b;
        a = a - b;
    }
};`,
        java: `class Solution {
    /**
     * Swaps two integers and returns them as an array.
     */
    public int[] swap(int a, int b) {
        a = a + b;
        b = a - b;
        a = a - b;
        return new int[]{a, b};
    }
}`,
        lineByLineNotes: [
          "In C++, `if (&a == &b) return;` prevents `a = a + a; b = a - a (= 0); a = 0 - 0 (= 0);` when both reference arguments bind to the same variable.",
          "Although safe for `-10^9 <= a, b <= 10^9` (`|a + b| <= 2 * 10^9 < INT_MAX`), values near `INT_MAX` cause signed overflow UB in C++.",
        ],
        equivalenceNote:
          "Both C++ (in-place references) and Java (returned 2-element array matching `starterJava`) swap `a` and `b` using `+` and `-`.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation: "Executes 3 constant-time arithmetic operations.",
        spaceExplanation: "Uses zero temporary variables beyond parameters (plus the 2-element return array required by Java's method signature).",
      },
    },
    optimized: {
      label: "Bitwise XOR Swap (Zero Overflow Risk)",
      intuition: {
        thinking:
          "Bitwise XOR (`^`) acts like bit-by-bit addition modulo 2 without any carry across bit boundaries! Because `x ^ x == 0` and `x ^ 0 == x`, storing `a ^ b` in `a` lets us cancel out `b` (recovering `a`) and then cancel out the new `b` (recovering `b`)—with ZERO possibility of integer overflow even for `INT_MIN` or `INT_MAX`!",
        coreIdea:
          "Apply the 3-XOR sequence (after checking `if (&a == &b) return;` in C++): `a ^= b; b ^= a; a ^= b;`.",
        whyItWorks:
          "Let initial values be `A` and `B`. Step 1: `a = A ^ B`. Step 2: `b = B ^ (A ^ B) = A ^ (B ^ B) = A ^ 0 = A`. Step 3: `a = (A ^ B) ^ A = B ^ (A ^ A) = B ^ 0 = B`. Every bit stays within its own column, so overflow is impossible.",
        bruteForceBottleneck:
          "Arithmetic addition `a + b` carries across bits and triggers signed integer overflow UB whenever `a + b > INT_MAX` or `a + b < INT_MIN`.",
        eliminatedWork:
          "Eliminates carry propagation and overflow risk completely across the entire 32-bit signed integer range `[INT_MIN, INT_MAX]`.",
        techniqueUsed: "Self-inverse bitwise XOR involution (`x ^ y ^ y == x`).",
        comparisonWithBruteForce:
          "Same `O(1)` time and `O(1)` space, while being strictly overflow-free for ALL 32-bit values and faster at the hardware level.",
      },
      visual: {
        title: "Bitwise XOR Swap Trace on a = 5 (0101), b = 10 (1010)",
        caption: "Each bit operates independently modulo 2—no carry, no overflow.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initial",
              statusNote: "a = 0101 (5), b = 1010 (10)",
              cells: [
                { label: "a = 0101 (5)", highlight: "dim" },
                { label: "b = 1010 (10)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "1. a = a ^ b",
              statusNote: "0101 ^ 1010 = 1111 (15)",
              cells: [
                { label: "a = 1111 (15)", highlight: "accent" },
                { label: "b = 1010 (10)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "2. b = a ^ b",
              statusNote: "1111 ^ 1010 = 0101 (5 = old a)",
              cells: [
                { label: "a = 1111 (15)", highlight: "accent" },
                { label: "b = 0101 (5)", highlight: "success" },
              ],
            },
            {
              stepTitle: "3. a = a ^ b",
              statusNote: "1111 ^ 0101 = 1010 (10 = old b)",
              cells: [
                { label: "a = 1010 (10)", highlight: "success" },
                { label: "b = 0101 (5)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Bitwise Key (a ^ b)",
            desc: "Stores the bitwise difference mask between A and B without losing any bits or overflowing.",
          },
          {
            label: "Self-Cancellation (x ^ x = 0)",
            desc: "XORing the difference mask with B yields A; XORing again with A yields B.",
          },
        ],
        walkthroughSteps: [
          "Check self-aliasing in C++: if &a == &b, return immediately so a ^= a cannot zero out the variable.",
          "a = 5 ^ 10 = 15 (1111); b = 15 ^ 10 = 5 (0101).",
          "a = 15 ^ 5 = 10 (1010) -> final state a = 10, b = 5.",
        ],
      },
      algorithm: {
        steps: [
          "In C++, guard `if (&a == &b) return;` to protect against aliased references.",
          "Execute `a = a ^ b`.",
          "Execute `b = a ^ b`.",
          "Execute `a = a ^ b`.",
          "In Java, return `new int[]{a, b}`.",
        ],
        pseudocode: `procedure swap(a, b):
    if sameReference(a, b): return
    a <- a ^ b
    b <- a ^ b
    a <- a ^ b`,
      },
      code: {
        cpp: `class Solution {
public:
    void swap(int &a, int &b) {
        // Mandatory aliasing check: a ^= a would zero both if &a == &b
        if (&a == &b) return;
        a ^= b;
        b ^= a;
        a ^= b;
    }
};`,
        java: `class Solution {
    /**
     * Swaps two integers and returns them as an array.
     */
    public int[] swap(int a, int b) {
        a ^= b;
        b ^= a;
        a ^= b;
        return new int[]{a, b};
    }
}`,
        lineByLineNotes: [
          "Note `if (&a == &b)` checks memory address aliasing (`swap(x, x)`), whereas distinct variables with equal values (`x = 7, y = 7`) work cleanly with XOR (`7 ^ 7 = 0; 0 ^ 7 = 7; 0 ^ 7 = 7`).",
          "Java primitives are passed by value, so `a` and `b` occupy distinct stack slots and cannot alias each other.",
        ],
        equivalenceNote:
          "Both C++ and Java apply the identical 3-XOR sequence matching their respective starter signatures (`void(int&, int&)` vs `int[](int, int)`).",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation: "Executes three single-cycle bitwise XOR operations.",
        spaceExplanation: "No temporary scalar variable is allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Arithmetic `+` / `-` (`a = a + b; b = a - b; a = a - b;`)",
          optimized: "Bitwise XOR (`a ^= b; b ^= a; a ^= b;`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Intuitive algebra",
          optimized: "Never overflows across `[INT_MIN, INT_MAX]`; purely bitwise",
        },
        {
          parameter: "Limitations",
          bruteForce: "Overflows signed 32-bit `int` when `|a + b| > 2^31 - 1`; fails self-aliasing without guard",
          optimized: "Zeroes out aliased C++ references `swap(x, x)` unless guarded with `if (&a == &b)`",
        },
      ],
      preferableReason:
        "Bitwise XOR swapping eliminates integer overflow across the entire `[INT_MIN, INT_MAX]` range while executing in pure bitwise logic.",
      tradeoffNote:
        "In production code, a standard 3-line swap with a temporary variable (`std::swap(a, b)`) is actually faster on superscalar CPUs because the three dependent XOR steps serialize instruction execution, whereas `temp` enables parallel register renaming; XOR swap is valuable for demonstrating XOR involution and no-temp invariants.",
    },
    takeaways: {
      keyConcept: "Because XOR is its own inverse (`(A ^ B) ^ B = A`), three XOR assignments swap two values without a temp variable or overflow.",
      algorithmicPattern: "Bitwise XOR Self-Inverse (Involution)",
      commonMistakes: [
        "Omitting `if (&a == &b) return;` in C++ reference swaps: calling `swap(arr[i], arr[i])` when `i == j` wipes `arr[i]` to `0`!",
        "Assuming `a + b` is overflow-safe for arbitrary 32-bit integers outside `[-10^9, 10^9]`.",
      ],
      edgeCases: [
        "Self-aliasing in C++ (`sol.swap(x, x)`): guarded safely by `&a == &b`.",
        "`a == b` at distinct addresses (e.g., `a = 0, b = 0` or `a = INT_MIN, b = INT_MAX`): works cleanly via XOR.",
      ],
      interviewTips: [
        "Proactively bring up BOTH the C++ aliasing trap (`&a == &b`) and the CPU pipeline tradeoff (why `std::swap` with `temp` is preferred in real-world code over serialized XOR dependencies).",
        "Explain why Java's starter signature returns `int[]` (Java passes primitives strictly by value).",
      ],
      relatedProblemIds: [
        "single-number---i",
        "minimum-bit-flips-to-convert-number",
        "check-if-a-number-is-odd-or-not",
      ],
    },
  },
  {
    id: "minimum-bit-flips-to-convert-number",
    sequenceNumber: 214,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--problems",
    topicTitle: "Problems",
    title: "Minimum Bit Flips to Convert Number",
    difficulty: "Basic",
    topicTags: ["Bit Manipulation"],
    patternTags: ["Bitwise XOR"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/minimum-bit-flips-to-convert-number",
      leetcodeUrl:
        "https://leetcode.com/problems/minimum-bit-flips-to-convert-number/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/minimum-bit-flips-to-convert-number",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two integers `start` and `goal`, compute the minimum number of bit flips needed to transform `start` into `goal`. A bit flip toggles one bit in the binary representation from `0` to `1` or from `1` to `0`.",
      inputFormat: "Two integers `start` and `goal`.",
      outputFormat:
        "Return an integer denoting the minimum number of bit flips (Hamming distance between `start` and `goal`).",
      constraints: ["1 <= start, goal <= 10^9"],
      examples: [
        {
          input: "start = 10, goal = 7",
          output: "3",
          explanation:
            "10 is 1010 and 7 is 0111; they differ at bits 3, 2, and 0 (3 flips total).",
        },
        {
          input: "start = 3, goal = 4",
          output: "3",
          explanation:
            "3 is 011 and 4 is 100; all 3 bit positions differ, requiring 3 flips.",
        },
        {
          input: "start = 1, goal = 7",
          output: "2",
          explanation: "1 is 001 and 7 is 111; bits 2 and 1 differ (2 flips).",
        },
      ],
      starterSignatureNote:
        "C++: `int minBitsFlip(int start, int goal)` | Java: `public int minBitsFlip(int start, int goal)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Bit-by-Bit Parity Comparison Across 32 Positions",
      intuition: {
        thinking:
          "Each bit position is completely independent: we must flip bit `i` if and only if bit `i` of `start` differs from bit `i` of `goal`. Iterating over all 31 (or 32) bit positions and comparing `((start >> i) & 1) != ((goal >> i) & 1)` directly counts the mismatches.",
        coreIdea:
          "Loop `i` from `0` to `31` (or shift both numbers right until both are `0`) and increment `flips` whenever `(start & 1) != (goal & 1)`.",
        whyItWorks:
          "Every differing position requires at least one flip and every matching position requires zero flips; checking all 32 bit positions finds the exact Hamming distance.",
      },
      visual: {
        title: "Column-by-Column Bit Comparison: start = 10 (1010) vs goal = 7 (0111)",
        caption: "Bits 3, 2, and 0 mismatch (3 flips), while bit 1 matches (1 == 1).",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "bit 3", value: "1 vs 0 (flip)", highlight: "warn" },
            { index: "bit 2", value: "0 vs 1 (flip)", highlight: "warn" },
            { index: "bit 1", value: "1 vs 1 (same)", highlight: "dim" },
            { index: "bit 0", value: "0 vs 1 (flip)", highlight: "success" },
          ],
          pointers: [{ label: "3 mismatches", cellIndex: 0, color: "warn" }],
        },
        components: [
          {
            label: "Per-Bit Extractor",
            desc: "Compares bit i of start against bit i of goal independently.",
          },
          {
            label: "Mismatch Counter",
            desc: "Increments flips by 1 on bits 0, 2, and 3 -> total 3.",
          },
        ],
        walkthroughSteps: [
          "Compare bit 0: 0 != 1 -> flips = 1.",
          "Compare bit 1: 1 == 1 -> flips = 1.",
          "Compare bit 2: 0 != 1 -> flips = 2; bit 3: 1 != 0 -> flips = 3; remaining bits 4..31 are all 0 == 0.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `flips = 0`.",
          "Loop `i` from `0` to `31`: extract `b1 = (unsigned(start) >> i) & 1` and `b2 = (unsigned(goal) >> i) & 1`.",
          "If `b1 != b2`, increment `flips`.",
          "Return `flips`.",
        ],
        pseudocode: `function minBitsFlip(start, goal):
    flips <- 0
    for i from 0 to 31:
        if ((start >>> i) & 1) != ((goal >>> i) & 1):
            flips <- flips + 1
    return flips`,
      },
      code: {
        cpp: `class Solution {
public:
    int minBitsFlip(int start, int goal) {
        unsigned int s = static_cast<unsigned int>(start);
        unsigned int g = static_cast<unsigned int>(goal);
        int flips = 0;
        for (int i = 0; i < 32; ++i) {
            if (((s >> i) & 1U) != ((g >> i) & 1U)) {
                flips++;
            }
        }
        return flips;
    }
};`,
        java: `class Solution {
    public int minBitsFlip(int start, int goal) {
        int flips = 0;
        for (int i = 0; i < 32; i++) {
            if (((start >>> i) & 1) != ((goal >>> i) & 1)) {
                flips++;
            }
        }
        return flips;
    }
}`,
        lineByLineNotes: [
          "Runs all 32 iterations unconditionally, even when `start == goal` or both numbers fit in 4 bits.",
          "Using unsigned shifts (`unsigned int` in C++, `>>>` in Java) ensures full 32-bit compatibility.",
        ],
        equivalenceNote:
          "Both C++ and Java examine bits `0..31` independently and count mismatched pairs.",
      },
      complexity: {
        time: "O(32) = O(1)",
        space: "O(1)",
        timeExplanation: "Always executes a fixed 32-step loop checking every bit position.",
        spaceExplanation: "Only scalar loop and flip counters are allocated.",
      },
    },
    optimized: {
      label: "XOR Difference + Brian Kernighan Popcount",
      intuition: {
        thinking:
          "Bitwise XOR (`start ^ goal`) puts a `1` at every position where `start` and `goal` differ and a `0` at every position where they match! So the minimum bit flips equals simply the number of set bits in `start ^ goal`.",
        coreIdea:
          "Compute `diff = unsigned(start) ^ unsigned(goal)`, then count its `1` bits using Brian Kernighan's `diff &= (diff - 1)` loop so only differing bit positions execute an iteration.",
        whyItWorks:
          "By definition of XOR (`0^1 = 1, 1^0 = 1, 0^0 = 0, 1^1 = 0`), bit `i` of `start ^ goal` is `1` iff bit `i` differs between `start` and `goal`. Brian Kernighan's loop clears one differing bit per step until `diff == 0`.",
        bruteForceBottleneck:
          "Unconditionally loops through all 32 bits even when `start` and `goal` differ in only 0, 1, or 3 positions.",
        eliminatedWork:
          "Collapses comparison into one XOR instruction and iterates solely over actual differing bit positions (`k` steps instead of 32).",
        techniqueUsed: "XOR Hamming-difference mask + Brian Kernighan lowest-set-bit clearing.",
        comparisonWithBruteForce:
          "Shrinks iterations from a constant 32 down to exact Hamming distance `k` (`0 <= k <= 32`) with even cleaner code.",
      },
      visual: {
        title: "XOR + Kernighan Popcount on start = 10 (1010), goal = 7 (0111)",
        caption: "10 ^ 7 = 1101 (13) flags the 3 mismatched bits; Kernighan clears them in 3 steps.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "1. XOR Difference",
              statusNote: "1010 ^ 0111 = 1101 (3 bits differ)",
              cells: [
                { label: "start: 1010", highlight: "dim" },
                { label: "goal: 0111", highlight: "dim" },
                { label: "diff: 1101", highlight: "accent" },
              ],
            },
            {
              stepTitle: "2. Kernighan Iter 1",
              statusNote: "1101 & 1100 = 1100 (flips=1)",
              cells: [
                { label: "diff = 1100", highlight: "warn" },
                { label: "flips = 1", highlight: "success" },
              ],
            },
            {
              stepTitle: "3. Iter 2 & Iter 3",
              statusNote: "1100 -> 1000 -> 0000 (flips=3)",
              cells: [
                { label: "diff = 0", highlight: "dim" },
                { label: "return flips = 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "XOR Mask (start ^ goal)",
            desc: "Produces 1101 (13), isolating the exact subset of differing bits.",
          },
          {
            label: "Kernighan Loop",
            desc: "Clears rightmost 1-bit via diff &= (diff - 1) in 3 steps instead of 32.",
          },
        ],
        walkthroughSteps: [
          "Compute diff = 10 ^ 7 = 13 (1101 in binary).",
          "Clear lowest 1-bits sequentially: 1101 -> 1100 (flips=1) -> 1000 (flips=2) -> 0000 (flips=3).",
          "Stop when diff == 0 and return 3.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `diff = static_cast<unsigned int>(start) ^ static_cast<unsigned int>(goal)` (or `start ^ goal` in Java).",
          "Initialize `flips = 0`.",
          "While `diff != 0`: execute `diff &= (diff - 1)` and increment `flips`.",
          "Return `flips`.",
        ],
        pseudocode: `function minBitsFlip(start, goal):
    diff <- unsigned(start) ^ unsigned(goal)
    flips <- 0
    while diff != 0:
        diff <- diff & (diff - 1)
        flips <- flips + 1
    return flips`,
      },
      code: {
        cpp: `class Solution {
public:
    int minBitsFlip(int start, int goal) {
        unsigned int diff =
            static_cast<unsigned int>(start) ^ static_cast<unsigned int>(goal);
        int flips = 0;
        while (diff != 0U) {
            diff &= (diff - 1U);
            flips++;
        }
        return flips;
    }
};`,
        java: `class Solution {
    public int minBitsFlip(int start, int goal) {
        int diff = start ^ goal;
        int flips = 0;
        while (diff != 0) {
            diff &= (diff - 1);
            flips++;
        }
        return flips;
    }
}`,
        lineByLineNotes: [
          "`start ^ goal` acts as an instant difference bitmap in 1 CPU cycle.",
          "When `start == goal`, `diff == 0` and the `while` loop executes 0 iterations, immediately returning `0`.",
        ],
        equivalenceNote:
          "Both C++ and Java compute `start ^ goal` and count set bits via Brian Kernighan's `diff &= (diff - 1)` loop.",
      },
      complexity: {
        time: "O(k) (worst-case O(log max(start, goal)))",
        space: "O(1)",
        timeExplanation: "Executes exactly `k` iterations where `k` is the Hamming distance (`0 <= k <= 32`).",
        spaceExplanation: "Only `diff` and `flips` scalar variables are allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Loop all 32 bits comparing `(start >>> i) & 1` vs `(goal >>> i) & 1`",
          optimized: "XOR difference `start ^ goal` + Brian Kernighan bit count",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(32)` fixed",
          optimized: "`O(k)` where `k` = actual bit flips (`<= 32`)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly compares corresponding bit columns",
          optimized: "Minimal iteration count (`0` loops when equal) and builds directly on XOR + Kernighan",
        },
        {
          parameter: "Limitations",
          bruteForce: "Always executes 32 iterations regardless of inputs",
          optimized: "Slightly data-dependent loop length (though hardware `popcount` can also make it `O(1)`)",
        },
      ],
      preferableReason:
        "Combining `start ^ goal` with Brian Kernighan's set-bit count reduces a 32-step bit scan to just `k` iterations—one per actual bit flip.",
      tradeoffNote:
        "On hardware supporting `POPCNT` (`__builtin_popcount(start ^ goal)` / `Integer.bitCount(start ^ goal)`), counting bits of `start ^ goal` runs in a single hardware instruction; manually implementing Kernighan shows mastery of the underlying algorithm.",
    },
    takeaways: {
      keyConcept: "Bitwise XOR marks every differing bit position with `1`, reducing Hamming distance directly to `popcount(start ^ goal)`.",
      algorithmicPattern: "XOR Difference Mask + Popcount",
      commonMistakes: [
        "Using `start & goal` or `start | goal` instead of `start ^ goal`.",
        "Right-shifting signed negative integers in C++ without casting to `unsigned int`, risking sign-extension infinite loops.",
      ],
      edgeCases: [
        "`start == goal`: `diff == 0`, returns `0` immediately.",
        "`start = 0, goal = 10^9`: counts exact set bits of `10^9`.",
      ],
      interviewTips: [
        "State immediately: 'The number of flips to turn `start` into `goal` is the Hamming distance, i.e. number of set bits in `start ^ goal`.'",
        "Follow up cleanly with Brian Kernighan's `diff &= (diff - 1)` rather than a 32-step loop.",
      ],
      relatedProblemIds: [
        "count-the-number-of-set-bits",
        "single-number---i",
        "swap-two-numbers",
      ],
    },
  },
  {
    id: "single-number---i",
    sequenceNumber: 215,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--problems",
    topicTitle: "Problems",
    title: "Single Number - I",
    difficulty: "Basic",
    topicTags: ["Bit Manipulation"],
    patternTags: ["Bitwise XOR"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/single-number---i",
      leetcodeUrl: "https://leetcode.com/problems/single-number/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/single-number-i",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a non-empty integer array `nums` in which every element appears twice except for one unique element that appears exactly once, find and return that single element.",
      inputFormat: "An integer array/vector `nums` of length `n` (where `n` is odd).",
      outputFormat: "Return the integer that appears only once in `nums`.",
      constraints: ["1 <= n <= 10^5", "-3 * 10^5 <= nums[i] <= 3 * 10^5"],
      examples: [
        {
          input: "nums = [1, 2, 2, 4, 3, 1, 4]",
          output: "3",
          explanation: "1, 2, and 4 each appear twice, leaving 3 as the lone integer.",
        },
        {
          input: "nums = [5]",
          output: "5",
          explanation: "With a single element, 5 is the unique number.",
        },
        {
          input: "nums = [1, 3, 10, 3, 5, 1, 5]",
          output: "10",
          explanation: "1, 3, and 5 appear twice while 10 appears once.",
        },
      ],
      starterSignatureNote:
        "C++: `int singleNumber(vector<int>& nums)` | Java: `public int singleNumber(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Frequency Hash Map Count",
      intuition: {
        thinking:
          "To identify whichever number occurs once, the most straightforward method is to count the exact frequency of every value in a hash map and then look up which key has count `1`.",
        coreIdea:
          "Insert every `num` into `freq[num]++`, then scan `freq` to return the key whose value equals `1`.",
        whyItWorks:
          "Exact frequency tallying preserves counts for negative numbers, zeros, and arbitrary values without assuming array bounds.",
      },
      visual: {
        title: "Frequency Map Trace on [1, 2, 2, 4, 3, 1, 4]",
        caption: "Counts accumulate in hash table until scanning reveals key 3 has count 1.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 1: Count Frequencies",
              statusNote: "Tally every occurrence in HashMap",
              cells: [
                { label: "1 -> 2", highlight: "dim" },
                { label: "2 -> 2", highlight: "dim" },
                { label: "4 -> 2", highlight: "dim" },
                { label: "3 -> 1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pass 2: Find Count == 1",
              statusNote: "Inspect entries",
              cells: [{ label: "Match key 3 (freq == 1) -> return 3", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "Frequency Map",
            desc: "Stores (n + 1) / 2 distinct keys and their occurrence counts (1 or 2).",
          },
          {
            label: "Count == 1 Lookup",
            desc: "Iterates map entries until locating the unique value 3.",
          },
        ],
        walkthroughSteps: [
          "Loop over nums = [1, 2, 2, 4, 3, 1, 4], incrementing freq[x] for each element.",
          "Map holds {1:2, 2:2, 4:2, 3:1}.",
          "Scan entries and return key 3 because freq[3] == 1.",
        ],
      },
      algorithm: {
        steps: [
          "Create an empty hash map `freq` (`int -> int`).",
          "For every `x` in `nums`, increment `freq[x]` by `1`.",
          "Iterate through `(key, count)` in `freq`: when `count == 1`, return `key`.",
        ],
        pseudocode: `function singleNumber(nums):
    freq <- empty HashMap<int, int>
    for x in nums:
        freq[x] <- freq.getOrDefault(x, 0) + 1
    for (key, count) in freq:
        if count == 1:
            return key
    return 0`,
      },
      code: {
        cpp: `#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    int singleNumber(vector<int>& nums) {
        unordered_map<int, int> freq;
        for (int x : nums) {
            freq[x]++;
        }
        for (const auto& kv : freq) {
            if (kv.second == 1) return kv.first;
        }
        return 0;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int singleNumber(int[] nums) {
        HashMap<Integer, Integer> freq = new HashMap<>();
        for (int x : nums) {
            freq.put(x, freq.getOrDefault(x, 0) + 1);
        }
        for (Map.Entry<Integer, Integer> entry : freq.entrySet()) {
            if (entry.getValue() == 1) return entry.getKey();
        }
        return 0;
    }
}`,
        lineByLineNotes: [
          "Works even with negative integers and unsorted arrays, unlike fixed-size positive counting arrays.",
          "Requires `O(N)` auxiliary hash table memory.",
        ],
        equivalenceNote:
          "Both C++ `unordered_map` and Java `HashMap` count occurrences and return the unique key with count `1`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Inserts `N` elements into the hash map (`O(N)` expected) and scans `(N + 1) / 2` unique keys.",
        spaceExplanation: "Stores `(N + 1) / 2 = O(N)` keys in the hash map.",
      },
    },
    optimized: {
      label: "Full-Array Bitwise XOR Cancellation",
      intuition: {
        thinking:
          "Remember two algebraic superpowers of bitwise XOR (`^`): (1) any number XORed with itself cancels to zero (`a ^ a == 0`), and (2) XOR is both commutative and associative, so order doesn't matter! If we XOR every element in `nums` into one accumulator, every paired element finds its twin and evaporates to `0`, leaving ONLY the lone single number!",
        coreIdea:
          "Initialize `ans = 0` and loop `ans ^= x` across all elements `x` in `nums`. Return `ans`.",
        whyItWorks:
          "By commutativity and associativity, `(a1 ^ a1) ^ (a2 ^ a2) ^ ... ^ (ak ^ ak) ^ u = 0 ^ 0 ^ ... ^ 0 ^ u = u` because `0 ^ u == u`.",
        bruteForceBottleneck:
          "Allocates an `O(N)` hash table and pays dynamic hashing/allocation overhead per element.",
        eliminatedWork:
          "Eliminates the hash table and second pass completely—cancelation happens inline in one register accumulator.",
        techniqueUsed: "Algebraic XOR cancellation (`a ^ a == 0`, `a ^ 0 == a`).",
        comparisonWithBruteForce:
          "Achieves deterministic single-pass `O(N)` time (much smaller constant factor) while reducing auxiliary space from `O(N)` down to strict `O(1)`.",
      },
      visual: {
        title: "XOR Cancellation Trace on [1, 2, 2, 4, 3, 1, 4]",
        caption: "Paired elements cancel regardless of position: (1^1)^(2^2)^(4^4)^3 = 3.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start -> 1 -> 2 -> 2",
              statusNote: "Pair (2, 2) cancels immediately",
              cells: [
                { label: "0^1 = 1", highlight: "dim" },
                { label: "1^2 = 3", highlight: "dim" },
                { label: "3^2 = 1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Next 4 -> 3",
              statusNote: "Accumulates 1 ^ 4 ^ 3",
              cells: [
                { label: "1^4 = 5", highlight: "dim" },
                { label: "5^3 = 6", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Tail 1 -> 4",
              statusNote: "Cancels earlier 1 and 4",
              cells: [
                { label: "6^1 = 7", highlight: "dim" },
                { label: "7^4 = 3 (ANSWER!)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "XOR Accumulator (ans = 0)",
            desc: "Starts at identity 0 so the first element initializes ans = nums[0].",
          },
          {
            label: "Order-Independent Cancellation",
            desc: "1 and 4 are separated across the array, yet still cancel cleanly to 0.",
          },
        ],
        walkthroughSteps: [
          "Initialize ans = 0.",
          "Fold all elements with ^: 0^1^2^2^4^3^1^4 = (1^1)^(2^2)^(4^4)^3 = 0^0^0^3 = 3.",
          "Return ans = 3 in O(N) time and O(1) space.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans = 0`.",
          "For every integer `x` in `nums`: update `ans = ans ^ x`.",
          "Return `ans`.",
        ],
        pseudocode: `function singleNumber(nums):
    ans <- 0
    for x in nums:
        ans <- ans ^ x
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int ans = 0;
        for (int x : nums) {
            ans ^= x;
        }
        return ans;
    }
};`,
        java: `class Solution {
    public int singleNumber(int[] nums) {
        int ans = 0;
        for (int x : nums) {
            ans ^= x;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Works identically for negative numbers, zeros, `INT_MIN`, and `INT_MAX` because XOR operates bitwise with zero overflow.",
          "Single sequential read pass maximizes CPU cache prefetching.",
        ],
        equivalenceNote:
          "Both C++ and Java fold the entire array with `^=` starting from `0` in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Performs exactly `N` bitwise XOR operations in a single sequential scan.",
        spaceExplanation: "Uses only a single scalar accumulator `ans`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Hash map counting frequency of every value",
          optimized: "Single-pass bitwise XOR across all elements",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` expected (two passes, hashing cost)",
          optimized: "`O(N)` deterministic (single tight loop)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary hash map",
          optimized: "`O(1)` auxiliary space",
        },
        {
          parameter: "Advantages",
          bruteForce: "Generalizes to arbitrary multiplicity counts",
          optimized: "Minimal memory (`O(1)`), ultra-fast branchless loop, overflow-free",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails strict `O(1)` space requirement",
          optimized: "Specifically requires paired duplicates (even multiplicities); breaks when duplicates appear 3 times",
        },
      ],
      preferableReason:
        "XOR cancellation drops auxiliary memory from `O(N)` down to `O(1)` while cutting runtime constants to a single cache-friendly pass.",
      tradeoffNote:
        "Notice how XOR cancellation specifically leverages parity (`count mod 2`): if duplicates appear 3 times instead of 2 (`Single Number - II`), simple XOR fails because `x ^ x ^ x == x` rather than `0`, motivating mod-3 bit counting.",
    },
    takeaways: {
      keyConcept: "XOR is associative, commutative, and self-canceling (`x ^ x = 0`, `x ^ 0 = x`), collapsing all paired numbers in `O(1)` space.",
      algorithmicPattern: "Bitwise XOR Cancellation",
      commonMistakes: [
        "Using a frequency array indexed directly by `nums[i]` without shifting/hashing—crashes on negative values like `-300000`!",
        "Assuming XOR works when duplicates appear an odd number of times (`x ^ x ^ x = x != 0`).",
      ],
      edgeCases: [
        "Single-element array `[5]` -> `0 ^ 5 = 5`.",
        "Unique element equals `0` (e.g., `[2, 0, 2]`) or negative values (`[-7, 4, -7]`).",
      ],
      interviewTips: [
        "State explicitly the three XOR axioms (identity `x ^ 0 = x`, self-inverse `x ^ x = 0`, commutativity/associativity) during your proof.",
        "Anticipate the natural follow-ups: Single Number II (triples -> mod-3 bit counters) and Single Number III (two singles -> partitioning by rightmost set bit of XOR).",
      ],
      relatedProblemIds: [
        "single-number---ii",
        "single-number---iii",
        "swap-two-numbers",
      ],
    },
  },
  {
    id: "single-number---ii",
    sequenceNumber: 216,
    moduleOrder: 9,
    moduleSlug: "bit-manipulation",
    moduleTitle: "Bit Manipulation",
    topicId: "bit-manipulation--problems",
    topicTitle: "Problems",
    title: "Single Number - II",
    difficulty: "Core",
    topicTags: ["Bit Manipulation", "Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/single-number---ii",
      leetcodeUrl: "https://leetcode.com/problems/single-number-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/single-number-ii",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` in which every element appears exactly three times except for one element that appears only once, find and return the single element that appears once.",
      inputFormat: "An integer array/vector `nums` of length `n` (`n = 3k + 1`).",
      outputFormat: "Return the unique integer occurring once in `nums`.",
      constraints: [
        "1 <= n <= 3 * 10^4",
        "-2^31 <= nums[i] <= 2^31 - 1",
      ],
      examples: [
        {
          input: "nums = [2, 2, 2, 3]",
          output: "3",
          explanation: "2 appears three times while 3 appears once.",
        },
        {
          input: "nums = [1, 0, 3, 0, 1, 1, 3, 3, 10, 0]",
          output: "10",
          explanation: "0, 1, and 3 each occur thrice, leaving 10 as the unique integer.",
        },
        {
          input: "nums = [5, 0, 1, 10, 1, 1, 5, 5, 10, 10]",
          output: "0",
          explanation: "The integers 1, 5, and 10 each appear thrice while 0 appears only once.",
        },
      ],
      starterSignatureNote:
        "C++: `int singleNumber(vector<int>& nums)` | Java: `public int singleNumber(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Frequency Hash Map Count",
      intuition: {
        thinking:
          "Since plain XOR no longer cancels triplets (`x ^ x ^ x == x`), the simplest way that handles all 32-bit signed integers (including `-2^31` and `2^31 - 1`) without bit math is to count exact occurrences of each integer in a hash map.",
        coreIdea:
          "Tally `freq[num]++` across `nums`, then scan `freq` to return whichever key has `count == 1`.",
        whyItWorks:
          "Exact frequency counts make no assumptions about multiplicity except that one key has frequency `1` and all others have frequency `3`.",
      },
      visual: {
        title: "Frequency Map Trace on [2, 2, 2, 3]",
        caption: "Counts accumulate in hash table until key 3 is returned with frequency 1.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 1: Tally Occurrences",
              statusNote: "Scan [2, 2, 2, 3]",
              cells: [
                { label: "2 -> 3", highlight: "dim" },
                { label: "3 -> 1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pass 2: Find Count == 1",
              statusNote: "Inspect entries",
              cells: [{ label: "Key 3 has count 1 -> return 3", highlight: "success" }],
            },
          ],
        },
        components: [
          {
            label: "Frequency Map",
            desc: "Stores ~N / 3 distinct integers and their exact multiplicities.",
          },
          {
            label: "Singleton Filter",
            desc: "Returns the unique key whose value is 1.",
          },
        ],
        walkthroughSteps: [
          "Initialize an empty frequency hash map freq.",
          "Insert [2, 2, 2, 3] sequentially -> freq = {2: 3, 3: 1}.",
          "Scan freq entries: skip key 2 (count 3) and return key 3 (count 1).",
        ],
      },
      algorithm: {
        steps: [
          "Create hash map `freq` (`int -> int`).",
          "Iterate over `nums`, incrementing `freq[x]` for every element.",
          "Iterate over entries `(k, v)` in `freq` and return `k` where `v == 1`.",
        ],
        pseudocode: `function singleNumber(nums):
    freq <- empty HashMap<int, int>
    for x in nums:
        freq[x] <- freq.getOrDefault(x, 0) + 1
    for (k, v) in freq:
        if v == 1:
            return k
    return 0`,
      },
      code: {
        cpp: `#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    int singleNumber(vector<int>& nums) {
        unordered_map<int, int> freq;
        for (int x : nums) {
            freq[x]++;
        }
        for (const auto& kv : freq) {
            if (kv.second == 1) return kv.first;
        }
        return 0;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int singleNumber(int[] nums) {
        HashMap<Integer, Integer> freq = new HashMap<>();
        for (int x : nums) {
            freq.put(x, freq.getOrDefault(x, 0) + 1);
        }
        for (Map.Entry<Integer, Integer> entry : freq.entrySet()) {
            if (entry.getValue() == 1) return entry.getKey();
        }
        return 0;
    }
}`,
        lineByLineNotes: [
          "Correctly handles `-2^31` (`INT_MIN`), `2^31 - 1` (`INT_MAX`), and `0`.",
          "Uses `O(N)` auxiliary hash-map space.",
        ],
        equivalenceNote:
          "Both C++ and Java tally exact frequencies in a hash map and return the singleton key.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "One pass inserts `N` integers and a second pass scans `(N + 2) / 3` keys.",
        spaceExplanation: "Maintains `(N + 2) / 3 = O(N)` entries in the hash map.",
      },
    },
    intermediateApproaches: [
      {
        id: "bit-column-mod-3",
        label: "32-Bit Position Counting Modulo 3 (O(1) Space)",
        intuition: {
          thinking:
            "Look at any single bit column `b` (`0 <= b <= 31`) across all numbers in `nums`. Every element appearing 3 times contributes either `0` or `3` to bit column `b`—ALWAYS a multiple of 3! Only the unique element adds `1` to bit `b` if its bit `b` is set.",
          coreIdea:
            "For each bit `b` from `0` to `31`, count how many elements in `nums` have bit `b` set (using unsigned `1U << b` in C++ so `b = 31` on `INT_MIN` has zero UB). If `count % 3 != 0`, set bit `b` in `ans`.",
          whyItWorks:
            "Summing bit `b` across triplets yields `3 * m + u_b`, so `(3 * m + u_b) % 3 == u_b` recovers the exact `b`-th bit of the unique integer—including the sign bit `b = 31` for negative numbers down to `-2^31`!",
          bruteForceBottleneck:
            "HashMap uses `O(N)` heap space to track counts of every value.",
          eliminatedWork:
            "Reduces auxiliary memory to `O(1)` by summing each of the 32 bit columns modulo 3 instead of storing distinct numbers.",
          techniqueUsed: "Bitwise column-wise modulo-3 summation across 32 bits (`1U << b`).",
          comparisonWithBruteForce:
            "Cuts space from `O(N)` to strict `O(1)` and generalizes to ANY multiplicity `K` (e.g., `count % K`), at the cost of `32 * N` bit inspections.",
        },
        visual: {
          title: "Bitwise Column Sum Modulo 3 on [2, 2, 2, 3]",
          caption: "Each bit column sum mod 3 reconstructs 3 (011) bit-by-bit in O(1) space.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Bit 0 Column",
                statusNote: "2(0)+2(0)+2(0)+3(1) = 1 -> 1 % 3 = 1",
                cells: [{ label: "bit 0 = 1 -> ans |= 1", highlight: "success" }],
              },
              {
                stepTitle: "Bit 1 Column",
                statusNote: "2(1)+2(1)+2(1)+3(1) = 4 -> 4 % 3 = 1",
                cells: [{ label: "bit 1 = 1 -> ans |= 2", highlight: "success" }],
              },
              {
                stepTitle: "Bits 2..31",
                statusNote: "All sums = 0 -> 0 % 3 = 0",
                cells: [{ label: "ans = 011 (3)", highlight: "success" }],
              },
            ],
          },
          components: [
            {
              label: "Unsigned Bitmask (1U << b)",
              desc: "Prevents C++ UB when b = 31 (sign bit for negative / INT_MIN values).",
            },
            {
              label: "Mod-3 Reconstruction",
              desc: "Sets bit b in unsigned ans iff count % 3 != 0, then converts back to signed int.",
            },
          ],
          walkthroughSteps: [
            "For b = 0: only 3 has bit 0 set -> count = 1, 1 % 3 != 0 -> set bit 0 in ans.",
            "For b = 1: all four numbers (2,2,2,3) have bit 1 set -> count = 4, 4 % 3 != 0 -> set bit 1 in ans.",
            "Bits 2..31 have count = 0 -> return static_cast<int>(ans) = 3.",
          ],
        },
        algorithm: {
          steps: [
            "Initialize `unsigned int ans = 0` (`int ans = 0` in Java).",
            "For `b = 0` to `31`: set `mask = 1U << b` (`1 << b` in Java) and `count = 0`.",
            "For each `num` in `nums`: if `(unsigned(num) & mask) != 0`, increment `count`.",
            "If `count % 3 != 0`, set `ans |= mask`.",
            "Return `static_cast<int>(ans)` (`ans` in Java).",
          ],
          pseudocode: `function singleNumber(nums):
    ans <- 0
    for b from 0 to 31:
        mask <- 1U << b
        count <- 0
        for num in nums:
            if (unsigned(num) & mask) != 0:
                count <- count + 1
        if count mod 3 != 0:
            ans <- ans | mask
    return signed32(ans)`,
        },
        code: {
          cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int singleNumber(vector<int>& nums) {
        unsigned int ans = 0U;
        for (int bitIndex = 0; bitIndex < 32; ++bitIndex) {
            unsigned int mask = (1U << bitIndex);
            int count = 0;
            for (int num : nums) {
                if ((static_cast<unsigned int>(num) & mask) != 0U) {
                    count++;
                }
            }
            if (count % 3 != 0) {
                ans |= mask;
            }
        }
        return static_cast<int>(ans);
    }
};`,
          java: `class Solution {
    public int singleNumber(int[] nums) {
        int ans = 0;
        for (int bitIndex = 0; bitIndex < 32; bitIndex++) {
            int mask = (1 << bitIndex);
            int count = 0;
            for (int num : nums) {
                if ((num & mask) != 0) {
                    count++;
                }
            }
            if (count % 3 != 0) {
                ans |= mask;
            }
        }
        return ans;
    }
}`,
          lineByLineNotes: [
            "Using `unsigned int ans` and `1U << bitIndex` in C++ eliminates Undefined Behavior when `bitIndex == 31` (negative values like `-2^31 = INT_MIN`)!",
            "Avoids right-shifting negative signed values (implementation-defined sign-extension); unsigned masking handles bit 31 cleanly.",
          ],
          equivalenceNote:
            "Both C++ (unsigned 32-bit reconstruction) and Java reconstruct every bit 0..31 identically, including `INT_MIN` (`-2147483648`).",
        },
        complexity: {
          time: "O(32 * N) = O(N)",
          space: "O(1)",
          timeExplanation: "Performs 32 full passes over `N` elements (`32 * N` operations).",
          spaceExplanation: "Only scalar bit mask, `count`, and `ans` variables are allocated.",
        },
      },
    ],
    optimized: {
      label: "Bitwise Mod-3 State Machine (ones & twos)",
      intuition: {
        thinking:
          "Can we compress all 32 modulo-3 bit counters into a SINGLE pass over `nums`? Each bit position only has 3 states modulo 3 (`0`, `1`, `2`), which takes 2 bits to represent—so we can store bit `b` of every position's counter simultaneously across two 32-bit integers: `ones` (bits seen `1 mod 3` times) and `twos` (bits seen `2 mod 3` times)!",
        coreIdea:
          "Maintain `ones = 0` and `twos = 0`. For each `num` in `nums`, advance all 32 parallel 2-bit state machines simultaneously via:\n`ones = (ones ^ num) & ~twos;`\n`twos = (twos ^ num) & ~ones;`\nAfter one pass, return `ones`.",
        whyItWorks:
          "For any single bit `b`: arrival of `0` leaves `(ones_b, twos_b)` unchanged. Arrival of `1` cycles `(0, 0) -> (1, 0) -> (0, 1) -> (0, 0)`: `(0^1)&~0 = 1, (0^1)&~1 = 0` -> `(1^1)&~0 = 0, (0^1)&~0 = 1` -> `(0^1)&~1 = 0, (1^1)&~0 = 0`! Thus bits appearing 3 times reset to `(0, 0)`, leaving the unique number in `ones`.",
        bruteForceBottleneck:
          "HashMap allocates `O(N)` extra heap space (and even 32-bit column counting scans the array 32 separate times).",
        eliminatedWork:
          "Eliminates the hash table AND merges 32 passes down into 1 tight linear pass using two bitmasks.",
        techniqueUsed: "Bit-parallel 3-state finite automaton (`ones` and `twos` registers).",
        comparisonWithBruteForce:
          "Achieves the theoretical optimum: single-pass `O(N)` time (32x fewer passes than column counting) and strict `O(1)` auxiliary space.",
      },
      visual: {
        title: "Bit-Parallel (ones, twos) State Machine on [2, 2, 2, 3]",
        caption: "Each 1-bit transitions through states 00 (0 mod 3) -> 10 (1 mod 3) -> 01 (2 mod 3) -> 00 (reset).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "1st 2 (010)",
              statusNote: "00 -> 10 in bit 1",
              cells: [
                { label: "ones = 010 (2)", highlight: "accent" },
                { label: "twos = 000 (0)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "2nd 2 (010)",
              statusNote: "10 -> 01 in bit 1",
              cells: [
                { label: "ones = 000 (0)", highlight: "dim" },
                { label: "twos = 010 (2)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "3rd 2 (010)",
              statusNote: "01 -> 00 (triplet resets!)",
              cells: [
                { label: "ones = 000 (0)", highlight: "dim" },
                { label: "twos = 000 (0)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Unique 3 (011)",
              statusNote: "00 -> 10 in bits 0 & 1",
              cells: [
                { label: "ones = 011 (3 -> RETURN)", highlight: "success" },
                { label: "twos = 000 (0)", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "ones Bucket",
            desc: "Bit b is 1 iff bit b has appeared 1 (mod 3) times across processed elements.",
          },
          {
            label: "twos Bucket",
            desc: "Bit b is 1 iff bit b has appeared 2 (mod 3) times; & ~twos prevents a bit from sitting in both buckets.",
          },
        ],
        walkthroughSteps: [
          "Start with ones = 0, twos = 0.",
          "Process 2 three times: bit 1 cycles (0,0) -> (1,0) -> (0,1) -> (0,0).",
          "Process 3 (011): ones becomes (0^3)&~0 = 3, twos stays 0 -> return ones = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ones = 0` and `twos = 0` (using `unsigned int` in C++ for pure bit operations).",
          "For every `num` in `nums`:",
          "Update `ones = (ones ^ num) & ~twos`.",
          "Update `twos = (twos ^ num) & ~ones` (using the newly updated `ones`).",
          "Return `ones` (cast back to `int` in C++).",
        ],
        pseudocode: `function singleNumber(nums):
    ones <- 0
    twos <- 0
    for num in nums:
        ones <- (ones ^ num) & ~twos
        twos <- (twos ^ num) & ~ones
    return signed32(ones)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int singleNumber(vector<int>& nums) {
        // Unsigned registers guarantee clean bit-parallel logic even on INT_MIN (-2^31)
        unsigned int ones = 0U;
        unsigned int twos = 0U;
        for (int num : nums) {
            unsigned int u = static_cast<unsigned int>(num);
            ones = (ones ^ u) & ~twos;
            twos = (twos ^ u) & ~ones;
        }
        return static_cast<int>(ones);
    }
};`,
        java: `class Solution {
    public int singleNumber(int[] nums) {
        int ones = 0, twos = 0;
        for (int num : nums) {
            ones = (ones ^ num) & ~twos;
            twos = (twos ^ num) & ~ones;
        }
        return ones;
    }
}`,
        lineByLineNotes: [
          "Notice `twos` reads the *already updated* `ones` on the very next line: that sequential dependency is essential for `(1, 0) -> (0, 1)` and `(0, 1) -> (0, 0)`!",
          "Bitwise `^`, `&`, and `~` operate uniformly on all 32 bits including bit 31, cleanly preserving `-2^31` (`INT_MIN`) and all negative values.",
        ],
        equivalenceNote:
          "Both C++ (`unsigned int` bit-parallel accumulators) and Java compute identical 3-state transitions across all 32 bits in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Executes one linear pass with constant bitwise ops per element.",
        spaceExplanation: "Only two 32-bit state registers (`ones` and `twos`) are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Hash map frequency counting",
          optimized: "Bit-parallel mod-3 state machine (`ones`, `twos`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` expected (`O(N)` hashing)",
          optimized: "`O(N)` deterministic single pass",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary hash table",
          optimized: "`O(1)` (2 integer registers)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero bit arithmetic; works for any duplicate pattern",
          optimized: "Optimal `O(N)` time and `O(1)` space; immune to `INT_MIN` sign-extension traps",
        },
        {
          parameter: "Limitations",
          bruteForce: "High memory footprint (`O(N)`)",
          optimized: "Tailored specifically to mod-3 multiplicity (`K = 3`); harder to derive from scratch than 32-bit counting",
        },
      ],
      preferableReason:
        "The `(ones, twos)` state machine achieves optimal single-pass `O(N)` time and `O(1)` space with zero branches and full `[-2^31, 2^31 - 1]` range safety.",
      tradeoffNote:
        "32-bit position counting (`O(32 * N)` time, `O(1)` space, shown in Better Approach) is slightly slower by a factor of ~10-32x than `(ones, twos)` but generalizes effortlessly to 'every element appears `K` times except one appearing `M` times' by changing `% 3` to `% K`.",
    },
    takeaways: {
      keyConcept: "Representing bit counts modulo 3 across two bitmasks (`ones`, `twos`) compresses 32 independent mod-3 counters into one `O(N)` loop.",
      algorithmicPattern: "Bit-Parallel Finite State Machine (Modulo-3 Counting)",
      commonMistakes: [
        "In 32-bit column counting in C++, shifting signed `1 << 31` or doing arithmetic right-shift `>>` carelessly—always use unsigned `1U << b` / `static_cast<unsigned int>(num)` to handle `-2^31` (`INT_MIN`) safely!",
        "Evaluating `twos` using the *old* `ones` instead of the *updated* `ones` in `(ones, twos)`.",
      ],
      edgeCases: [
        "`INT_MIN` (`-2147483648 = -2^31`) appearing either once or three times: only bit 31 is set, testing sign-bit safety.",
        "Unique number equal to `0` (`nums = [5, 5, 5, 0]`) or array of length `1` (`nums = [-42]`).",
      ],
      interviewTips: [
        "Walk through the progression clearly: HashMap (`O(N)` space) -> Sorting (`O(N log N)` time, `O(1)` space) -> 32-bit column count (`O(32N)` time, `O(1)` space) -> `(ones, twos)` state machine (`O(N)` time, `O(1)` space).",
        "Verify the `(ones, twos)` truth table on one bit for inputs `0` and `1` across states `(0,0)`, `(1,0)`, `(0,1)` so the interviewer sees why it's not memorized magic.",
      ],
      relatedProblemIds: [
        "single-number---i",
        "single-number---iii",
        "count-the-number-of-set-bits",
      ],
    },
  },
];


