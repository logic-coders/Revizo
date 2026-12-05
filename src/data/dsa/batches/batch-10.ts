import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_10: DSACodingProblem[] = [
  {
    id: "delete-tail-of-dll",
    sequenceNumber: 177,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-doubly-ll",
    topicTitle: "Fundamentals (Doubly LL)",
    title: "Delete Tail of Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/delete-tail-of-dll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a doubly linked list, remove the last node (tail) of the list and return the head of the modified doubly linked list while keeping both `next` and `prev` pointers valid.",
      inputFormat:
        "The head pointer/reference `head` of a doubly linked list where each node stores `data`, `prev`, and `next`.",
      outputFormat:
        "Return the head of the doubly linked list after deleting its tail node (or `nullptr` / `null` if the resulting list is empty).",
      constraints: [
        "1 <= n <= 100, where n is the number of nodes in the linked list",
        "0 <= ListNode.data <= 100",
      ],
      examples: [
        {
          input: "head = [1, 2, 3]",
          output: "[1, 2]",
          explanation:
            "The tail node with value 3 is detached by setting node 2's next pointer to null.",
        },
        {
          input: "head = [7]",
          output: "[]",
          explanation:
            "Removing the single node leaves an empty list, so head becomes null.",
        },
        {
          input: "head = [2, 4]",
          output: "[2]",
          explanation:
            "Node 4 is unlinked from node 2, leaving [2] as the new single-node list.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode *deleteTail(ListNode *&head)` | Java: `public ListNode deleteTail(ListNode head)` inside `class Solution` (nodes use `data`, `prev`, `next`).",
    },
    bruteForce: {
      label: "Array Extraction & Rebuilt DLL",
      intuition: {
        thinking:
          "If we treat the doubly linked list merely as an ordered sequence of values, we can copy all values into a resizable array, drop the last element, and construct a fresh doubly linked list from the prefix.",
        coreIdea:
          "Traverse the list to push every node's `data` into a dynamic array. If the array has at most one element, return null; otherwise pop the last element and rebuild a new doubly linked list chaining `prev` and `next` pointers.",
        whyItWorks:
          "Dropping the final entry of the extracted array directly omits the tail value, and rebuilding links from index `0` to `n - 2` produces a clean doubly linked list with valid `prev` and `next` pointers.",
      },
      visual: {
        title: "Array Copy & Rebuild Trace on head = [1, 2, 3]",
        caption: "Values [1, 2, 3] are copied into an array, shortened to [1, 2], and rebuilt into a fresh DLL.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "arr[0] -> new head", highlight: true },
            { value: "2", subLabel: "arr[1] -> new tail", highlight: true },
            { value: "3", subLabel: "popped from array" },
          ],
        },
        components: [
          { label: "Value Buffer", desc: "Dynamic array collecting [1, 2, 3] during the initial traversal." },
          { label: "Rebuilt Chain", desc: "Fresh DLL nodes constructed for prefix [1, 2] after popping 3." },
        ],
        walkthroughSteps: [
          "Traverse original DLL [1 <-> 2 <-> 3] to collect values [1, 2, 3].",
          "Pop the last value (3), leaving [1, 2]; if empty, return null.",
          "Allocate new DLL nodes 1 <-> 2 and assign the new head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head` is null, return null.",
          "Traverse from `head` to collect all `data` values into a dynamic array `vals`.",
          "Remove the last element of `vals` (if `vals.size() <= 1` originally, free old nodes and return null).",
          "Construct a fresh doubly linked list from the remaining `vals`, link `prev`/`next` symmetrically, update `head`, and return it.",
        ],
        pseudocode: `function deleteTailBrute(head):
    if head == null: return null
    vals = []
    curr = head
    while curr != null:
        vals.append(curr.data)
        curr = curr.next
    vals.pop_back()
    if vals is empty:
        return null
    newHead = new ListNode(vals[0])
    tail = newHead
    for i from 1 to length(vals) - 1:
        node = new ListNode(vals[i], tail, null)
        tail.next = node
        tail = node
    return newHead`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode *deleteTail(ListNode *&head) {
        if (head == nullptr) return nullptr;

        vector<int> vals;
        ListNode *curr = head;
        while (curr != nullptr) {
            vals.push_back(curr->data);
            ListNode *nxt = curr->next;
            delete curr;
            curr = nxt;
        }

        // Remove the tail value from the extracted sequence
        vals.pop_back();
        if (vals.empty()) {
            head = nullptr;
            return nullptr;
        }

        ListNode *newHead = new ListNode(vals[0]);
        ListNode *tail = newHead;
        for (size_t i = 1; i < vals.size(); ++i) {
            ListNode *node = new ListNode(vals[i], tail, nullptr);
            tail->next = node;
            tail = node;
        }
        head = newHead;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode deleteTail(ListNode head) {
        if (head == null) return null;

        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }

        // Drop the last element and rebuild if non-empty
        vals.remove(vals.size() - 1);
        if (vals.isEmpty()) return null;

        ListNode newHead = new ListNode(vals.get(0));
        ListNode tail = newHead;
        for (int i = 1; i < vals.size(); i++) {
            ListNode node = new ListNode(vals.get(i), tail, null);
            tail.next = node;
            tail = node;
        }
        return newHead;
    }
}`,
        lineByLineNotes: [
          "In C++, freeing the old nodes as we collect `vals` prevents memory leaks while updating the `head` reference parameter.",
          "Rebuilding sets `prev` on every newly created node using the `(data, prev, next)` constructor.",
        ],
        equivalenceNote:
          "Both C++ and Java buffer node values into a dynamic list, pop the final entry, and construct an identical prefix DLL.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "One pass to copy `N` node values plus a second pass to allocate `N - 1` nodes gives `O(N)` time.",
        spaceExplanation:
          "Storing all node values in `vals` and allocating replacement nodes consumes `O(N)` auxiliary space.",
      },
    },
    optimized: {
      label: "In-Place Tail Walk & Predecessor Unlinking",
      intuition: {
        thinking:
          "In a doubly linked list, once a pointer reaches the final node `tail`, its predecessor `tail.prev` is directly accessible in `O(1)`—we never need a second pointer trailing behind `tail` or an auxiliary array.",
        bruteForceBottleneck:
          "The array-extraction approach allocates `O(N)` extra memory and needlessly destroys and recreates `N - 1` intact nodes just to drop one node at the end.",
        coreIdea:
          "Handle empty and single-node lists immediately (`return nullptr` / `null`). Otherwise walk `tail` to the node where `tail.next == null`, disconnect `tail.prev.next = null`, clear `tail.prev = null`, free `tail`, and return `head`.",
        eliminatedWork:
          "Eliminates the auxiliary value array, all `N - 1` node reallocations, and the second reconstruction traversal.",
        techniqueUsed: "Single-Pass In-Place DLL Pointer Severing",
        whyItWorks:
          "Because every non-head node maintains a valid `prev` pointer, unlinking `tail` only requires updating `tail.prev.next` to null, preserving the existing prefix in-place.",
        comparisonWithBruteForce:
          "Keeps `O(N)` traversal time (the minimum possible without a maintained tail pointer) while reducing auxiliary space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "In-Place Tail Unlink on head = [1, 2, 3]",
        caption: "Walk tail to node 3, then follow tail.prev to set node 2's next = null.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "head" },
            { value: "2", subLabel: "back = tail.prev (next->null)", highlight: true },
            { value: "3", subLabel: "tail (unlinked)", highlight: true },
          ],
        },
        components: [
          { label: "tail Pointer", desc: "Advances via next until tail.next == null (node 3)." },
          { label: "back = tail.prev", desc: "Direct link to node 2 whose next is set to null." },
        ],
        walkthroughSteps: [
          "Verify head != null and head.next != null (for [7], free single node and return null).",
          "Advance tail from 1 -> 2 -> 3 where tail.next == null.",
          "Set back = tail.prev (node 2), sever back.next = null and tail.prev = null, delete 3, return head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return null.",
          "If `head.next == null`, free `head` (in C++), set `head = null`, and return null.",
          "Advance `tail = head` while `tail.next != null`.",
          "Let `back = tail.prev`. Set `back.next = null` and `tail.prev = null`, delete `tail` (in C++), and return `head`.",
        ],
        pseudocode: `function deleteTail(head):
    if head == null:
        return null
    if head.next == null:
        free(head)
        head = null
        return null
    tail = head
    while tail.next != null:
        tail = tail.next
    back = tail.prev
    back.next = null
    tail.prev = null
    free(tail)
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode *deleteTail(ListNode *&head) {
        if (head == nullptr) return nullptr;
        if (head->next == nullptr) {
            delete head;
            head = nullptr;
            return nullptr;
        }

        ListNode *tail = head;
        while (tail->next != nullptr) {
            tail = tail->next;
        }

        // Sever bidirectional links with predecessor before deleting tail
        ListNode *back = tail->prev;
        back->next = nullptr;
        tail->prev = nullptr;
        delete tail;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode deleteTail(ListNode head) {
        if (head == null || head.next == null) {
            return null;
        }

        ListNode tail = head;
        while (tail.next != null) {
            tail = tail.next;
        }

        // Disconnect tail from its predecessor in O(1)
        ListNode back = tail.prev;
        back.next = null;
        tail.prev = null;
        return head;
    }
}`,
        lineByLineNotes: [
          "The single-node guard `head->next == nullptr` prevents dereferencing `tail->prev` when `back` is null.",
          "Clearing `tail->prev = nullptr` isolates the removed node completely so garbage collection (Java) or debugging tools see no dangling links.",
        ],
        equivalenceNote:
          "Both C++ and Java traverse to the final node via `next` and detach it via `tail.prev` in `O(1)` space; C++ additionally frees the node and updates `head` by reference on single-node removal.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Traverses the list once to locate the tail node, taking `O(N)` steps.",
        spaceExplanation:
          "Uses only constant pointer variables (`tail`, `back`) with zero extra memory allocation.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy values to array, pop tail, rebuild DLL",
          optimized: "Walk to tail and sever tail.prev link in-place",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (two passes)",
          optimized: "`O(N)` (single pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Avoids reasoning about single-node edge pointer cases",
          optimized: "Zero extra memory and preserves existing node addresses",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates and frees entire list needlessly",
          optimized: "Still requires `O(N)` walk when no tail reference is stored",
        },
      ],
      preferableReason:
        "In-place tail pointer unlinking avoids allocating `O(N)` buffer memory and keeps every remaining node intact at its original address.",
      tradeoffNote:
        "Both approaches take `O(N)` time because only `head` is supplied; if the data structure maintained a `tail` pointer, tail deletion would drop to `O(1)` time.",
    },
    takeaways: {
      keyConcept:
        "A doubly linked list's `prev` pointer eliminates the need for a lagging `prev` variable once you reach the tail.",
      algorithmicPattern: "DLL Tail Unlinking / Single-Pass Pointer Rewiring",
      commonMistakes: [
        "Forgetting to check `head->next == nullptr` before accessing `tail->prev->next`, causing a null-pointer crash on single-node lists.",
        "In C++ when `head` is passed as `ListNode *&head`, returning `nullptr` without setting `head = nullptr` leaves the caller's pointer dangling.",
      ],
      edgeCases: [
        "Empty list (`head == nullptr`): return `nullptr` cleanly.",
        "Single-node list (`[7]`): removing the tail also removes the head, returning `nullptr`.",
      ],
      interviewTips: [
        "Ask whether a `tail` pointer is maintained on the list wrapper; with a `tail` pointer, tail deletion becomes `O(1)`.",
        "Always clear both `back.next = null` and `tail.prev = null` so the detached node cannot leak references.",
      ],
      relatedProblemIds: [
        "delete-head-of-dll",
        "delete-kth-element-of-dll",
        "insert-node-before-tail-in-dll",
      ],
    },
  },
  {
    id: "delete-kth-element-of-dll",
    sequenceNumber: 178,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-doubly-ll",
    topicTitle: "Fundamentals (Doubly LL)",
    title: "Delete Kth Element of Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/delete-kth-element-of-dll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a doubly linked list and a 1-based integer position `k`, delete the `k`-th node from the list and return the updated head.",
      inputFormat:
        "The `head` pointer/reference of a doubly linked list and a 1-indexed position `k` (`1 <= k <= n`).",
      outputFormat:
        "Return the head of the modified doubly linked list after removing the `k`-th node.",
      constraints: [
        "1 <= n <= 100, where n is the number of nodes in the linked list",
        "0 <= ListNode.data <= 100",
        "1 <= k <= n",
      ],
      examples: [
        {
          input: "head = [2, 5, 7, 9], k = 2",
          output: "[2, 7, 9]",
          explanation: "The 2nd node (value 5) is removed, linking 2 <-> 7 <-> 9.",
        },
        {
          input: "head = [2, 5, 7], k = 1",
          output: "[5, 7]",
          explanation: "Deleting the 1st node moves head to node 5 and sets its prev to null.",
        },
        {
          input: "head = [2, 5, 7], k = 3",
          output: "[2, 5]",
          explanation: "Deleting the 3rd (tail) node sets node 5's next to null.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode *deleteKthElement(ListNode *&head, int k)` | Java: `public ListNode deleteKthElement(ListNode head, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Array Extraction, Index Removal & DLL Rebuild",
      intuition: {
        thinking:
          "Handling four pointer boundary cases (only node, head, tail, middle) can be bypassed if we convert the list into a regular array, erase index `k - 1`, and rebuild the doubly linked list from scratch.",
        coreIdea:
          "Collect all node values into a dynamic array `vals`, erase the entry at index `k - 1`, and reconstruct a brand-new doubly linked list from the remaining values.",
        whyItWorks:
          "Removing index `k - 1` from the 0-based array matches removing the 1-based `k`-th node, and rebuilding links uniformly avoids special pointer rewiring cases.",
      },
      visual: {
        title: "Array Copy & Index Removal on head = [2, 5, 7, 9], k = 2",
        caption: "Copy [2, 5, 7, 9], delete index k - 1 = 1 (value 5), and rebuild [2 <-> 7 <-> 9].",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "2", subLabel: "idx 0 -> kept" },
            { value: "5", subLabel: "idx 1 -> erased (k=2)", highlight: true },
            { value: "7", subLabel: "idx 2 -> kept" },
            { value: "9", subLabel: "idx 3 -> kept" },
          ],
        },
        components: [
          { label: "Array vals", desc: "Stores [2, 5, 7, 9] before removing index k - 1 = 1." },
          { label: "Reconstructed DLL", desc: "Fresh doubly linked list built from [2, 7, 9]." },
        ],
        walkthroughSteps: [
          "Collect values [2, 5, 7, 9] into vals while scanning from head.",
          "Erase element at index k - 1 = 1 (value 5), leaving [2, 7, 9].",
          "Build new nodes 2 <-> 7 <-> 9 and return the new head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null` or `k <= 0`, return `head`.",
          "Traverse the list to store all `data` values into an array `vals`.",
          "If `k <= length(vals)`, erase `vals[k - 1]`.",
          "If `vals` is empty, return null; otherwise allocate a fresh DLL from `vals` and return its head.",
        ],
        pseudocode: `function deleteKthBrute(head, k):
    if head == null or k <= 0: return head
    vals = []
    for curr = head; curr != null; curr = curr.next:
        vals.append(curr.data)
    if k <= length(vals):
        vals.removeAt(k - 1)
    if vals is empty: return null
    newHead = new ListNode(vals[0])
    tail = newHead
    for i from 1 to length(vals) - 1:
        node = new ListNode(vals[i], tail, null)
        tail.next = node
        tail = node
    return newHead`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode *deleteKthElement(ListNode *&head, int k) {
        if (head == nullptr || k <= 0) return head;

        vector<int> vals;
        ListNode *curr = head;
        while (curr != nullptr) {
            vals.push_back(curr->data);
            ListNode *nxt = curr->next;
            delete curr;
            curr = nxt;
        }

        if (k <= static_cast<int>(vals.size())) {
            vals.erase(vals.begin() + (k - 1));
        }
        if (vals.empty()) {
            head = nullptr;
            return nullptr;
        }

        ListNode *newHead = new ListNode(vals[0]);
        ListNode *tail = newHead;
        for (size_t i = 1; i < vals.size(); ++i) {
            ListNode *node = new ListNode(vals[i], tail, nullptr);
            tail->next = node;
            tail = node;
        }
        head = newHead;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode deleteKthElement(ListNode head, int k) {
        if (head == null || k <= 0) return head;

        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }

        if (k <= vals.size()) {
            vals.remove(k - 1);
        }
        if (vals.isEmpty()) return null;

        ListNode newHead = new ListNode(vals.get(0));
        ListNode tail = newHead;
        for (int i = 1; i < vals.size(); i++) {
            ListNode node = new ListNode(vals.get(i), tail, null);
            tail.next = node;
            tail = node;
        }
        return newHead;
    }
}`,
        lineByLineNotes: [
          "`vals.erase(vals.begin() + (k - 1))` shifts remaining array elements left in `O(N)`.",
          "Both C++ and Java guard `k <= 0` and `k > size` safely without out-of-bounds access.",
        ],
        equivalenceNote:
          "C++ and Java perform identical array extraction, `(k - 1)`-th element deletion, and full DLL reconstruction.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Scanning `N` nodes, shifting array elements on deletion, and rebuilding `N - 1` nodes all take `O(N)` time.",
        spaceExplanation:
          "Requires `O(N)` extra memory for `vals` and the newly allocated nodes.",
      },
    },
    optimized: {
      label: "Single-Pass K-Step Reach & Four-Case Rewiring",
      intuition: {
        thinking:
          "Once we walk `k - 1` hops from `head` to locate `kNode`, we already have immediate references to both neighbors: `back = kNode.prev` and `front = kNode.next`.",
        bruteForceBottleneck:
          "Rebuilding the entire linked list allocates `O(N)` auxiliary storage and always traverses all `N` nodes even when `k = 1`.",
        coreIdea:
          "Walk `k - 1` steps to land on `kNode`. Inspect `back = kNode.prev` and `front = kNode.next` to cleanly handle the four topological cases: sole node, head (`back == null`), tail (`front == null`), or interior node (`back != null && front != null`).",
        eliminatedWork:
          "Eliminates the `O(N)` array buffer, stops walking as soon as node `k` is reached, and splices neighbors in `O(1)`.",
        techniqueUsed: "K-Bounded Traversal + Neighbor Splicing",
        whyItWorks:
          "Checking nullity of `back` and `front` covers every possible position in a doubly linked list (`1`-node, head, tail, middle) without risking null dereferences.",
        comparisonWithBruteForce:
          "Improves time from `O(N)` full-list passes to `O(k)` (`O(N)` worst case) and drops auxiliary memory from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "In-Place Splicing at k = 2 on [2, 5, 7, 9]",
        caption: "At kNode = 5, back = 2 and front = 7 are bridged directly via 2.next = 7 and 7.prev = 2.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "2", subLabel: "back (next->7)", highlight: true },
            { value: "5", subLabel: "kNode (deleted)", highlight: true },
            { value: "7", subLabel: "front (prev->2)", highlight: true },
            { value: "9", subLabel: "tail" },
          ],
        },
        components: [
          { label: "kNode", desc: "Target 2nd node (value 5) reached after k - 1 = 1 hop." },
          { label: "back & front", desc: "Adjacent nodes 2 and 7 bridged directly around kNode." },
        ],
        walkthroughSteps: [
          "Advance kNode from head (2) for k - 1 = 1 step to land on 5.",
          "Read back = kNode.prev (2) and front = kNode.next (7).",
          "Bridge back.next = front and front.prev = back, isolate and delete 5, return head (2).",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null` or `k <= 0`, return `head`.",
          "Walk `kNode = head` while incrementing `cnt` from `1` until `cnt == k` or `kNode == null`.",
          "If `kNode == null`, return `head`. Otherwise store `back = kNode.prev` and `front = kNode.next`.",
          "Handle the 4 cases: if both null -> `head = null`; else if `back == null` -> `head = front; head.prev = null`; else if `front == null` -> `back.next = null`; else -> `back.next = front; front.prev = back`.",
          "Disconnect and free `kNode`, then return `head`.",
        ],
        pseudocode: `function deleteKthElement(head, k):
    if head == null or k <= 0: return head
    kNode = head
    cnt = 1
    while kNode != null and cnt < k:
        kNode = kNode.next
        cnt += 1
    if kNode == null: return head
    back = kNode.prev
    front = kNode.next
    if back == null and front == null:
        head = null
    else if back == null:
        head = front
        head.prev = null
    else if front == null:
        back.next = null
    else:
        back.next = front
        front.prev = back
    kNode.prev = null
    kNode.next = null
    free(kNode)
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode *deleteKthElement(ListNode *&head, int k) {
        if (head == nullptr || k <= 0) return head;

        ListNode *kNode = head;
        int cnt = 1;
        while (kNode != nullptr && cnt < k) {
            kNode = kNode->next;
            ++cnt;
        }
        if (kNode == nullptr) return head;

        ListNode *back = kNode->prev;
        ListNode *front = kNode->next;

        if (back == nullptr && front == nullptr) {
            head = nullptr;
        } else if (back == nullptr) {
            // Deleting the head node
            head = front;
            head->prev = nullptr;
        } else if (front == nullptr) {
            // Deleting the tail node
            back->next = nullptr;
        } else {
            // Deleting an interior node
            back->next = front;
            front->prev = back;
        }

        kNode->prev = nullptr;
        kNode->next = nullptr;
        delete kNode;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode deleteKthElement(ListNode head, int k) {
        if (head == null || k <= 0) return head;

        ListNode kNode = head;
        int cnt = 1;
        while (kNode != null && cnt < k) {
            kNode = kNode.next;
            cnt++;
        }
        if (kNode == null) return head;

        ListNode back = kNode.prev;
        ListNode front = kNode.next;

        if (back == null && front == null) {
            return null;
        } else if (back == null) {
            // Deleting head node
            front.prev = null;
            kNode.next = null;
            return front;
        } else if (front == null) {
            // Deleting tail node
            back.next = null;
            kNode.prev = null;
            return head;
        } else {
            // Deleting interior node
            back.next = front;
            front.prev = back;
            kNode.prev = null;
            kNode.next = null;
            return head;
        }
    }
}`,
        lineByLineNotes: [
          "Checking `back == null` and `front == null` handles single-node, head, tail, and middle deletions uniformly in one function.",
          "Nullifying `kNode.prev` and `kNode.next` before freeing/returning cleanly detaches the node from both directions.",
        ],
        equivalenceNote:
          "Both C++ and Java walk `k - 1` steps to `kNode` and apply identical four-case `back`/`front` pointer updates in `O(1)` space.",
      },
      complexity: {
        time: "O(min(k, N))",
        space: "O(1)",
        timeExplanation:
          "Stops immediately at the `k`-th node (`O(1)` when `k = 1`, `O(N)` in the worst case when `k = N`).",
        spaceExplanation:
          "Uses only constant auxiliary pointers (`kNode`, `back`, `front`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy to array, erase index k - 1, rebuild DLL",
          optimized: "Walk k - 1 steps and rewire back/front pointers",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` always",
          optimized: "`O(k)` (`O(N)` worst case)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "No boundary pointer conditionals required",
          optimized: "Stops early at k, preserves intact nodes, zero extra memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "High allocation and full-list rewrite overhead",
          optimized: "Requires careful handling of k = 1, k = n, and n = 1 cases",
        },
      ],
      preferableReason:
        "Direct pointer splicing avoids full-list copying and stops traversal immediately once the `k`-th node is reached.",
      tradeoffNote:
        "Even with `O(1)` auxiliary space, reaching position `k` still takes `O(k)` hops in a pointer-based list without random-access indexing.",
    },
    takeaways: {
      keyConcept:
        "Position-based DLL deletion separates cleanly into reaching `kNode` and handling the four nullity states of `(kNode.prev, kNode.next)`.",
      algorithmicPattern: "K-Step Traversal + Four-Case DLL Unlinking",
      commonMistakes: [
        "Setting `head = front` when `k = 1` without setting `head.prev = null`, leaving a dangling `prev` reference to the deleted node.",
        "Forgetting to handle `kNode == null` if `k` exceeds the list length.",
      ],
      edgeCases: [
        "Single node (`[7], k = 1`): both `back` and `front` are null -> return null.",
        "Deleting head (`k = 1`) vs deleting tail (`k = n`): updates `head` in the former and `back.next = null` in the latter.",
      ],
      interviewTips: [
        "Explicitly walk through the 4 cases (`only node`, `head`, `tail`, `middle`) before coding so no branch misses `prev`.",
        "Alternatively note that you can unify `back == null` and `front == null` via `if (back) back->next = front; else head = front;` followed by `if (front) front->prev = back;`.",
      ],
      relatedProblemIds: [
        "delete-head-of-dll",
        "delete-tail-of-dll",
        "insert-node-before-kth-node-in-dll",
      ],
    },
  },
  {
    id: "removing-given-node-in-dll",
    sequenceNumber: 179,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-doubly-ll",
    topicTitle: "Fundamentals (Doubly LL)",
    title: "Removing given node in Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/removing-given-node-in-dll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given only a direct pointer/reference `node` to a node inside a doubly linked list (guaranteed NOT to be the head of the list), remove `node` from the list while maintaining valid bidirectional links among all remaining nodes.",
      inputFormat:
        "A pointer/reference `node` pointing to a non-head node inside an existing doubly linked list.",
      outputFormat:
        "Modify the doubly linked list in-place (`void` return) so `node` is detached from the chain.",
      constraints: [
        "2 <= n <= 100, where n is the number of nodes in the linked list",
        "0 <= ListNode.data <= 100",
        "node belongs to the list and is guaranteed not to be the head (node.prev != null)",
      ],
      examples: [
        {
          input: "head = [1, 3, 5], node = Node(3)",
          output: "[1, 5]",
          explanation:
            "Node 1's next becomes 5 and node 5's prev becomes 1, bypassing node 3.",
        },
        {
          input: "head = [1, 3, 7], node = Node(7)",
          output: "[1, 3]",
          explanation:
            "Node 7 is the tail (`front == null`), so node 3's next becomes null.",
        },
        {
          input: "head = [1, 5], node = Node(5)",
          output: "[1]",
          explanation:
            "Removing the second node sets node 1's next to null.",
        },
      ],
      starterSignatureNote:
        "C++: `void deleteGivenNode(ListNode *node)` | Java: `public void deleteGivenNode(ListNode node)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Backtrack to Head & Forward Predecessor Search",
      intuition: {
        thinking:
          "In a singly linked list, deleting an arbitrary node without copying values requires finding its predecessor from `head`. If we mimic that strategy here, we can first walk backward to `head` via `prev`, then search forward until `curr.next == node`.",
        coreIdea:
          "Follow `prev` pointers from `node` back to the list head, then scan forward from head until locating the predecessor `curr` with `curr.next == node`, and splice `node` out.",
        whyItWorks:
          "Walking to the start and scanning forward locates `node`'s predecessor reliably even without assuming direct use of `node.prev` during unlinking.",
      },
      visual: {
        title: "Backtrack-and-Scan Trace on [1, 3, 5], node = 3",
        caption: "Walk back to head (1), scan forward until 1.next == 3, then splice 1 <-> 5.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "head (reached via prev)", highlight: true },
            { value: "3", subLabel: "target node", highlight: true },
            { value: "5", subLabel: "front" },
          ],
        },
        components: [
          { label: "Head Finder", desc: "Loops curr = curr.prev until curr.prev == null." },
          { label: "Forward Search", desc: "Walks forward to find predecessor where curr.next == node." },
        ],
        walkthroughSteps: [
          "Starting at node 3, follow prev pointer backward to reach head (node 1).",
          "Scan forward from head (1): check 1.next == 3 (match found immediately).",
          "Bridge 1.next = 5 and 5.prev = 1, then delete node 3.",
        ],
      },
      algorithm: {
        steps: [
          "If `node == null`, return.",
          "Walk backward using `prev` until `head.prev == null`.",
          "Scan `curr` forward from `head` while `curr != null && curr.next != node`.",
          "When `curr.next == node`, set `curr.next = node.next`, update `node.next.prev = curr` if non-null, detach/free `node`, and return.",
        ],
        pseudocode: `function deleteGivenNodeBrute(node):
    if node == null: return
    curr = node
    while curr.prev != null:
        curr = curr.prev
    while curr != null and curr.next != node:
        curr = curr.next
    if curr != null:
        curr.next = node.next
        if node.next != null:
            node.next.prev = curr
        node.prev = null
        node.next = null
        free(node)`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    void deleteGivenNode(ListNode *node) {
        if (node == nullptr) return;

        // Walk back to the list head
        ListNode *curr = node;
        while (curr->prev != nullptr) {
            curr = curr->prev;
        }

        // Scan forward to locate the predecessor of node
        while (curr != nullptr && curr->next != node) {
            curr = curr->next;
        }
        if (curr == nullptr) return;

        curr->next = node->next;
        if (node->next != nullptr) {
            node->next->prev = curr;
        }
        node->prev = nullptr;
        node->next = nullptr;
        delete node;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public void deleteGivenNode(ListNode node) {
        if (node == null) return;

        // Walk back to head, then scan forward for predecessor
        ListNode curr = node;
        while (curr.prev != null) {
            curr = curr.prev;
        }
        while (curr != null && curr.next != node) {
            curr = curr.next;
        }
        if (curr == null) return;

        curr.next = node.next;
        if (node.next != null) {
            node.next.prev = curr;
        }
        node.prev = null;
        node.next = null;
    }
}`,
        lineByLineNotes: [
          "The first `while` loop walks to the head via `prev`, and the second scans back to `node`'s predecessor.",
          "Null-checking `node.next` ensures deleting the tail node (Example 2) never dereferences null.",
        ],
        equivalenceNote:
          "Both C++ and Java locate `head` via `prev`, scan forward to `node`'s predecessor, and rewire links symmetrically.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Walking back to `head` and scanning forward to `node` visits up to `2 * pos <= 2N` nodes.",
        spaceExplanation:
          "Only constant pointer variables are maintained.",
      },
    },
    optimized: {
      label: "Direct O(1) Bidirectional Neighbor Splicing",
      intuition: {
        thinking:
          "Why walk all the way to the head and back when `node` already stores `node.prev` right inside it? And because `node` is guaranteed not to be the head, `node.prev` is always non-null!",
        bruteForceBottleneck:
          "Backtracking to the head and rescanning forward wastes `O(N)` pointer hops to rediscover `node.prev`, which is already stored in `node`.",
        coreIdea:
          "Read `back = node.prev` and `front = node.next`. Set `back.next = front`, and if `front != null`, set `front.prev = back`. Clear `node`'s pointers and free `node`.",
        eliminatedWork:
          "Eliminates both linear traversals completely, reducing deletion from `O(N)` to `O(1)` time.",
        techniqueUsed: "O(1) Doubly-Linked Unlinking",
        whyItWorks:
          "Since `node` is not the head, `back = node.prev` always exists and remains valid as `head` stays untouched; `front` is updated only when `node` is not the tail.",
        comparisonWithBruteForce:
          "Improves time complexity from `O(N)` to strict `O(1)` while retaining `O(1)` auxiliary space.",
      },
      visual: {
        title: "O(1) Direct Splicing on [1, 3, 5], node = 3",
        caption: "Read back = 1 and front = 5 directly from node 3; bridge 1 <-> 5 in constant time.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "back = node.prev", highlight: true },
            { value: "3", subLabel: "node (isolated)", highlight: true },
            { value: "5", subLabel: "front = node.next", highlight: true },
          ],
        },
        components: [
          { label: "back = node.prev", desc: "Always non-null because node is not the head." },
          { label: "front = node.next", desc: "Null if node is the tail; otherwise its prev becomes back." },
        ],
        walkthroughSteps: [
          "Fetch back = node.prev (1) and front = node.next (5) in O(1).",
          "Assign back.next = front (1.next = 5) and, since front != null, front.prev = back (5.prev = 1).",
          "Isolate node 3 (prev = next = null) and free it.",
        ],
      },
      algorithm: {
        steps: [
          "If `node == null` or `node.prev == null`, return (guard against invalid/head call).",
          "Store `back = node.prev` and `front = node.next`.",
          "Set `back.next = front`.",
          "If `front != null`, set `front.prev = back`.",
          "Set `node.prev = null`, `node.next = null`, and delete `node` (in C++).",
        ],
        pseudocode: `function deleteGivenNode(node):
    if node == null or node.prev == null:
        return
    back = node.prev
    front = node.next
    back.next = front
    if front != null:
        front.prev = back
    node.prev = null
    node.next = null
    free(node)`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    void deleteGivenNode(ListNode *node) {
        if (node == nullptr || node->prev == nullptr) return;

        ListNode *back = node->prev;
        ListNode *front = node->next;

        back->next = front;
        if (front != nullptr) {
            front->prev = back;
        }

        node->prev = nullptr;
        node->next = nullptr;
        delete node;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public void deleteGivenNode(ListNode node) {
        if (node == null || node.prev == null) return;

        ListNode back = node.prev;
        ListNode front = node.next;

        back.next = front;
        if (front != null) {
            front.prev = back;
        }

        node.prev = null;
        node.next = null;
    }
}`,
        lineByLineNotes: [
          "No traversal loop is needed: `back` and `front` are read directly in two pointer accesses.",
          "The `if (front != nullptr)` guard handles tail deletion cleanly without branching into separate cases.",
        ],
        equivalenceNote:
          "Both C++ and Java splice `back` and `front` directly around `node` in `O(1)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation:
          "Performs a fixed constant number of pointer reads and writes regardless of list length.",
        spaceExplanation:
          "Uses only two local pointer variables (`back`, `front`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Walk back to head and scan forward for predecessor",
          optimized: "Splice node.prev and node.next directly",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works conceptually like singly-linked search",
          optimized: "True O(1) arbitrary-node deletion—the core advantage of DLLs",
        },
        {
          parameter: "Limitations",
          bruteForce: "Performs unnecessary O(N) pointer chasing",
          optimized: "Cannot replace head if caller holds head without a wrapper",
        },
      ],
      preferableReason:
        "This problem demonstrates the signature superpower of a doubly linked list (used in LRU Cache): deleting a given node reference in `O(1)` time without searching from `head`.",
      tradeoffNote:
        "Unlike singly linked lists—where deleting a given node requires copying `next.val` and thus fails on the tail—a DLL deletes even the tail node cleanly in `O(1)` time.",
    },
    takeaways: {
      keyConcept:
        "Given any non-head node pointer in a DLL, both `node.prev` and `node.next` are immediately known, enabling true `O(1)` unlinking—even if `node` is the tail.",
      algorithmicPattern: "O(1) Doubly-Linked Node Removal (LRU Cache Primitive)",
      commonMistakes: [
        "Dereferencing `node.next.prev` without checking `node.next != null`, which crashes when deleting the tail node.",
        "Trying to copy `node.next.data` into `node` like the Singly Linked List trick—this fails when `node` is the tail!",
      ],
      edgeCases: [
        "`node` is the tail (`node.next == null`): `back.next` becomes null and `front` check is skipped.",
        "2-node list where `node` is the 2nd node: leaves a single-node list with `head.next == null`.",
      ],
      interviewTips: [
        "Explain why the constraint 'not the head' is necessary for a `void` signature: the caller's external `head` pointer cannot be reassigned without returning a new head or taking `head` by reference.",
        "Connect this directly to `LRUCache` eviction/promotion, where hash map lookups hand you a DLL node pointer for `O(1)` removal.",
      ],
      relatedProblemIds: [
        "insert-before-given-node-in-dll",
        "delete-kth-element-of-dll",
        "delete-tail-of-dll",
      ],
    },
  },
  {
    id: "insert-node-before-head-in-dll",
    sequenceNumber: 180,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-doubly-ll",
    topicTitle: "Fundamentals (Doubly LL)",
    title: "Insert node before head in Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insert-node-before-head-in-dll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a doubly linked list and an integer `X`, create a new node with value `X`, insert it before the current `head`, and return the new head of the modified list.",
      inputFormat:
        "The `head` pointer/reference of a doubly linked list and an integer value `X` (`data` in Java signature).",
      outputFormat:
        "Return the updated `head` pointer/reference pointing to the newly inserted leading node.",
      constraints: [
        "1 <= n <= 100, where n is the number of nodes in the linked list",
        "0 <= ListNode.data <= 100",
        "0 <= X <= 100",
      ],
      examples: [
        {
          input: "head = [1, 2, 3], X = 3",
          output: "[3, 1, 2, 3]",
          explanation:
            "A new node with value 3 is linked ahead of node 1, becoming the new head.",
        },
        {
          input: "head = [5], X = 7",
          output: "[7, 5]",
          explanation:
            "Node 7 points forward to 5, and node 5's prev points back to 7.",
        },
        {
          input: "head = [2, 3], X = 10",
          output: "[10, 2, 3]",
          explanation:
            "Node 10 becomes the new first node ahead of 2.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* insertBeforeHead(ListNode* head, int X)` | Java: `public ListNode insertBeforeHead(ListNode head, int data)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Array Prepend & Full DLL Reconstruction",
      intuition: {
        thinking:
          "Without directly rewiring the existing head's `prev` link, we could serialize `[X]` followed by all existing list values into an array and rebuild the entire doubly linked list.",
        coreIdea:
          "Initialize a dynamic array containing `X`, append all `data` values from `head` onward, and construct a fresh doubly linked list from that array.",
        whyItWorks:
          "Constructing every node sequentially guarantees all `prev` and `next` pointers are freshly wired with `X` at index 0.",
      },
      visual: {
        title: "Array Prepend & Rebuild Trace on head = [1, 2, 3], X = 3",
        caption: "Buffer [3, 1, 2, 3] is constructed first and then converted into a new DLL.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "3", subLabel: "vals[0] (new)", highlight: true },
            { value: "1", subLabel: "vals[1]" },
            { value: "2", subLabel: "vals[2]" },
            { value: "3", subLabel: "vals[3]" },
          ],
        },
        components: [
          { label: "Array [3, 1, 2, 3]", desc: "Stores X followed by existing list values." },
          { label: "Fresh DLL", desc: "Reallocated 4-node chain returned as new head." },
        ],
        walkthroughSteps: [
          "Insert X = 3 as the first item in array vals.",
          "Scan original list [1, 2, 3], pushing values to form [3, 1, 2, 3].",
          "Construct fresh DLL nodes 3 <-> 1 <-> 2 <-> 3 and return node at index 0.",
        ],
      },
      algorithm: {
        steps: [
          "Create an array `vals` initialized with `[X]`.",
          "Traverse `curr` from `head`, appending each `curr.data` to `vals` (freeing old nodes in C++).",
          "Build a new DLL from `vals[0 .. vals.length - 1]`.",
          "Return the newly created head.",
        ],
        pseudocode: `function insertBeforeHeadBrute(head, X):
    vals = [X]
    curr = head
    while curr != null:
        vals.append(curr.data)
        curr = curr.next
    newHead = new ListNode(vals[0])
    tail = newHead
    for i from 1 to length(vals) - 1:
        node = new ListNode(vals[i], tail, null)
        tail.next = node
        tail = node
    return newHead`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode* insertBeforeHead(ListNode* head, int X) {
        vector<int> vals = {X};
        ListNode *curr = head;
        while (curr != nullptr) {
            vals.push_back(curr->data);
            ListNode *nxt = curr->next;
            delete curr;
            curr = nxt;
        }

        ListNode *newHead = new ListNode(vals[0]);
        ListNode *tail = newHead;
        for (size_t i = 1; i < vals.size(); ++i) {
            ListNode *node = new ListNode(vals[i], tail, nullptr);
            tail->next = node;
            tail = node;
        }
        return newHead;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode insertBeforeHead(ListNode head, int data) {
        List<Integer> vals = new ArrayList<>();
        vals.add(data);
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }

        ListNode newHead = new ListNode(vals.get(0));
        ListNode tail = newHead;
        for (int i = 1; i < vals.size(); i++) {
            ListNode node = new ListNode(vals.get(i), tail, null);
            tail.next = node;
            tail = node;
        }
        return newHead;
    }
}`,
        lineByLineNotes: [
          "Java's starter parameter is named `data` while C++ uses `X`—matching both signatures guarantees seamless judge integration.",
          "Even on an empty `head == null`, `vals` contains `[X]` and constructs a single-node list.",
        ],
        equivalenceNote:
          "Both C++ and Java prepend `X` into a dynamic array and reconstruct the complete doubly linked list.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Traverses all `N` nodes and allocates `N + 1` nodes in two linear loops.",
        spaceExplanation:
          "Stores `N + 1` integers in `vals` and allocates `N + 1` new list nodes.",
      },
    },
    optimized: {
      label: "Direct O(1) Head Prepend",
      intuition: {
        thinking:
          "Because we already hold `head`, inserting a new node before it only touches `newHead.next` and `head.prev`—no other node in the list changes!",
        bruteForceBottleneck:
          "Copying and rebuilding `N` unaffected nodes wastes `O(N)` time and `O(N)` heap space for an operation that only modifies the front boundary.",
        coreIdea:
          "Allocate `newHead = new ListNode(X, nullptr, head)`. If `head != nullptr`, update `head.prev = newHead`. Return `newHead`.",
        eliminatedWork:
          "Eliminates the `O(N)` traversal, value buffer, and `N` redundant node allocations.",
        techniqueUsed: "O(1) Front-End Pointer Linking",
        whyItWorks:
          "`newHead` initializes `prev = null` and `next = head`; updating `head.prev = newHead` completes the bidirectional link in constant time, and checking `head != null` handles empty lists cleanly.",
        comparisonWithBruteForce:
          "Drops both time and auxiliary space from `O(N)` down to `O(1)`.",
      },
      visual: {
        title: "O(1) Prepend Before Head on head = [1, 2, 3], X = 3",
        caption: "Create node 3 with next = 1, set 1.prev = 3, and return 3 as the new head.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "3", subLabel: "newHead (prev=null)", highlight: true },
            { value: "1", subLabel: "old head (prev->3)", highlight: true },
            { value: "2", subLabel: "unchanged" },
            { value: "3", subLabel: "tail (unchanged)" },
          ],
        },
        components: [
          { label: "newHead (3)", desc: "Allocated with prev = null and next = old head (1)." },
          { label: "old head (1)", desc: "Updates its prev pointer from null to newHead (3)." },
        ],
        walkthroughSteps: [
          "Create newHead = ListNode(3, prev=null, next=head).",
          "Since head (node 1) is non-null, assign head.prev = newHead.",
          "Return newHead (3); nodes 2 and 3 remain untouched.",
        ],
      },
      algorithm: {
        steps: [
          "Create `newHead` with value `X`, `prev = null`, and `next = head`.",
          "If `head != null`, set `head.prev = newHead`.",
          "Return `newHead`.",
        ],
        pseudocode: `function insertBeforeHead(head, X):
    newHead = new ListNode(X, null, head)
    if head != null:
        head.prev = newHead
    return newHead`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode* insertBeforeHead(ListNode* head, int X) {
        ListNode *newHead = new ListNode(X, nullptr, head);
        if (head != nullptr) {
            head->prev = newHead;
        }
        return newHead;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode insertBeforeHead(ListNode head, int data) {
        ListNode newHead = new ListNode(data, null, head);
        if (head != null) {
            head.prev = newHead;
        }
        return newHead;
    }
}`,
        lineByLineNotes: [
          "Using the 3-argument `ListNode(X, null, head)` constructor sets `prev` and `next` in one step.",
          "Checking `head != null` makes the routine safe even if an empty list is passed.",
        ],
        equivalenceNote:
          "C++ and Java execute the exact same 3-line allocation and `head.prev` assignment in `O(1)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation:
          "Allocates one node and updates two pointers without traversing the list.",
        spaceExplanation:
          "Only the single newly inserted node is allocated.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Serialize to array with X prepended and rebuild DLL",
          optimized: "Link new node directly before head in O(1)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Uniform array-based list building",
          optimized: "Instantaneous insertion regardless of list size",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(N) unnecessary allocations and traversals",
          optimized: "None—strictly optimal in time and space",
        },
      ],
      preferableReason:
        "Direct head prepending operates solely on the boundary node in `O(1)` time and `O(1)` space, avoiding `O(N)` copying.",
      tradeoffNote:
        "There is no downside to the optimized solution; just guard `head != null` before writing `head.prev`.",
    },
    takeaways: {
      keyConcept:
        "Prepending to a doubly linked list requires setting `newHead.next = head` AND `head.prev = newHead` (when `head` is non-null).",
      algorithmicPattern: "O(1) Front-Insertion in Doubly Linked List",
      commonMistakes: [
        "Updating `newHead.next = head` while forgetting `head.prev = newHead`, which breaks backward traversal.",
        "Dereferencing `head.prev` when `head` is null on an empty input list.",
      ],
      edgeCases: [
        "Empty list (`head == null`): returns a single node `[X]` without accessing `head.prev`.",
        "Single-node list (`[5], X = 7`): cleanly returns `[7 <-> 5]`.",
      ],
      interviewTips: [
        "Double-check the constructor signature in the problem stub—C++ uses parameter `X` while Java uses `data`.",
        "Mention that LRU Cache and Deque implementations rely on this exact `O(1)` front-insert primitive.",
      ],
      relatedProblemIds: [
        "delete-head-of-dll",
        "insert-node-before-tail-in-dll",
        "insert-node-before-kth-node-in-dll",
      ],
    },
  },
  {
    id: "insert-node-before-tail-in-dll",
    sequenceNumber: 181,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-doubly-ll",
    topicTitle: "Fundamentals (Doubly LL)",
    title: "Insert node before tail in Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insert-node-before-tail-in-dll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a doubly linked list and an integer `X`, insert a new node holding value `X` immediately before the tail (last node) of the list and return the resulting head.",
      inputFormat:
        "The `head` pointer/reference of a doubly linked list and an integer `X`.",
      outputFormat:
        "Return the head of the modified doubly linked list (note that `head` changes when the input list has only 1 node).",
      constraints: [
        "1 <= n <= 100, where n is the number of nodes in the linked list",
        "0 <= ListNode.data <= 100",
        "0 <= X <= 100",
      ],
      examples: [
        {
          input: "head = [1, 2, 4], X = 3",
          output: "[1, 2, 3, 4]",
          explanation: "Node 3 is spliced between node 2 and the tail node 4.",
        },
        {
          input: "head = [4], X = 6",
          output: "[6, 4]",
          explanation:
            "In a 1-node list, node 4 is both head and tail, so inserting before tail prepends node 6 as the new head.",
        },
        {
          input: "head = [4, 5], X = 6",
          output: "[4, 6, 5]",
          explanation: "Node 6 is inserted between head 4 and tail 5.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* insertBeforeTail(ListNode* head, int X)` | Java: `public ListNode insertBeforeTail(ListNode head, int X)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Array Extraction, Penultimate Insert & DLL Rebuild",
      intuition: {
        thinking:
          "Treating the list as an array lets us insert `X` at position `max(0, n - 1)` in one uniform call without separately handling single-node head replacement.",
        coreIdea:
          "Copy all node values into a dynamic array `vals`, insert `X` just before the last element (`index = max(0, vals.size() - 1)`), and rebuild the entire doubly linked list.",
        whyItWorks:
          "For `n >= 1`, index `n - 1` shifts the old tail to index `n` and places `X` right before it—even when `n = 1` (inserting at index 0).",
      },
      visual: {
        title: "Array Penultimate Insert Trace on head = [1, 2, 4], X = 3",
        caption: "Collect [1, 2, 4], insert 3 at index n - 1 = 2 -> [1, 2, 3, 4], and rebuild DLL.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "idx 0" },
            { value: "2", subLabel: "idx 1" },
            { value: "3", subLabel: "inserted at idx 2", highlight: true },
            { value: "4", subLabel: "idx 3 (tail)" },
          ],
        },
        components: [
          { label: "Array Buffer", desc: "Inserts X at index max(0, n - 1) before rebuilding." },
          { label: "Rebuilt Chain", desc: "Constructs [1 <-> 2 <-> 3 <-> 4] with fresh nodes." },
        ],
        walkthroughSteps: [
          "Extract values [1, 2, 4] into vals.",
          "Insert X = 3 at index vals.size() - 1 = 2 -> [1, 2, 3, 4].",
          "Allocate new nodes 1 <-> 2 <-> 3 <-> 4 and return the new head.",
        ],
      },
      algorithm: {
        steps: [
          "Collect all node `data` values from `head` into `vals` (freeing old nodes in C++).",
          "Compute insertion index `pos = vals.empty() ? 0 : vals.size() - 1`.",
          "Insert `X` at `vals[pos]`.",
          "Rebuild and return a fresh doubly linked list from `vals`.",
        ],
        pseudocode: `function insertBeforeTailBrute(head, X):
    vals = []
    for curr = head; curr != null; curr = curr.next:
        vals.append(curr.data)
    pos = 0 if vals is empty else length(vals) - 1
    vals.insert(pos, X)
    newHead = new ListNode(vals[0])
    tail = newHead
    for i from 1 to length(vals) - 1:
        node = new ListNode(vals[i], tail, null)
        tail.next = node
        tail = node
    return newHead`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode* insertBeforeTail(ListNode* head, int X) {
        vector<int> vals;
        ListNode *curr = head;
        while (curr != nullptr) {
            vals.push_back(curr->data);
            ListNode *nxt = curr->next;
            delete curr;
            curr = nxt;
        }

        size_t pos = vals.empty() ? 0 : vals.size() - 1;
        vals.insert(vals.begin() + pos, X);

        ListNode *newHead = new ListNode(vals[0]);
        ListNode *tail = newHead;
        for (size_t i = 1; i < vals.size(); ++i) {
            ListNode *node = new ListNode(vals[i], tail, nullptr);
            tail->next = node;
            tail = node;
        }
        return newHead;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode insertBeforeTail(ListNode head, int X) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }

        int pos = vals.isEmpty() ? 0 : vals.size() - 1;
        vals.add(pos, X);

        ListNode newHead = new ListNode(vals.get(0));
        ListNode tail = newHead;
        for (int i = 1; i < vals.size(); i++) {
            ListNode node = new ListNode(vals.get(i), tail, null);
            tail.next = node;
            tail = node;
        }
        return newHead;
    }
}`,
        lineByLineNotes: [
          "When `n == 1`, `pos = 0` inserts `X` ahead of the sole node automatically.",
          "All four links per adjacent node pair are reconstructed cleanly in the second loop.",
        ],
        equivalenceNote:
          "Both C++ and Java buffer list values, insert `X` before the last element, and construct a fresh DLL.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Extracts `N` elements, shifts the final element, and allocates `N + 1` nodes.",
        spaceExplanation:
          "Maintains an `O(N)` array plus `N + 1` newly allocated nodes.",
      },
    },
    optimized: {
      label: "In-Place Tail Walk & Pre-Tail Splicing",
      intuition: {
        thinking:
          "In a single-node list (`head.next == null`), the tail IS the head, so inserting before the tail is identical to inserting before the head! For lists with at least 2 nodes, walking to `tail` immediately exposes `back = tail.prev` so we can splice the new node right between `back` and `tail`.",
        bruteForceBottleneck:
          "Building an `O(N)` auxiliary array and reallocating all `N` untouched nodes wastes heap memory and destroys existing node references.",
        coreIdea:
          "Handle `head == null` (new single node) and `head.next == null` (prepend before head). Otherwise walk `tail` to the last node, capture `back = tail.prev`, create `newNode = ListNode(X, back, tail)`, set `back.next = newNode` and `tail.prev = newNode`, and return `head`.",
        eliminatedWork:
          "Eliminates the auxiliary array and `N` redundant node allocations, creating only the 1 new node.",
        techniqueUsed: "Tail Traversal + Local Bidirectional Splicing",
        whyItWorks:
          "Checking `head.next == null` separates the head-changing single-node case from the general case where `tail.prev` is guaranteed non-null.",
        comparisonWithBruteForce:
          "Keeps `O(N)` traversal time (optimal without a stored tail pointer) while cutting auxiliary space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "In-Place Pre-Tail Splicing on head = [1, 2, 4], X = 3",
        caption: "Reach tail = 4, read back = 2, and wire 2 <-> 3 <-> 4.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "head" },
            { value: "2", subLabel: "back = tail.prev", highlight: true },
            { value: "3", subLabel: "newNode (inserted)", highlight: true },
            { value: "4", subLabel: "tail", highlight: true },
          ],
        },
        components: [
          { label: "back (2) & tail (4)", desc: "Existing adjacent tail pair whose pointers split to host node 3." },
          { label: "newNode (3)", desc: "Initialized with prev = 2 and next = 4." },
        ],
        walkthroughSteps: [
          "Confirm list has >= 2 nodes (if 1 node, prepend before head and return new node).",
          "Walk tail from 1 -> 2 -> 4 where tail.next == null; let back = tail.prev (2).",
          "Create newNode = ListNode(3, back, tail), then set back.next = newNode and tail.prev = newNode.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `new ListNode(X)`.",
          "If `head.next == null`, create `newNode = new ListNode(X, null, head)`, set `head.prev = newNode`, and return `newNode`.",
          "Walk `tail = head` until `tail.next == null`.",
          "Let `back = tail.prev`. Create `newNode = new ListNode(X, back, tail)`. Set `back.next = newNode` and `tail.prev = newNode`.",
          "Return `head`.",
        ],
        pseudocode: `function insertBeforeTail(head, X):
    if head == null:
        return new ListNode(X)
    if head.next == null:
        newNode = new ListNode(X, null, head)
        head.prev = newNode
        return newNode
    tail = head
    while tail.next != null:
        tail = tail.next
    back = tail.prev
    newNode = new ListNode(X, back, tail)
    back.next = newNode
    tail.prev = newNode
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode* insertBeforeTail(ListNode* head, int X) {
        if (head == nullptr) return new ListNode(X);
        if (head->next == nullptr) {
            // Single node: tail is also head, so newNode becomes the new head
            ListNode *newNode = new ListNode(X, nullptr, head);
            head->prev = newNode;
            return newNode;
        }

        ListNode *tail = head;
        while (tail->next != nullptr) {
            tail = tail->next;
        }

        ListNode *back = tail->prev;
        ListNode *newNode = new ListNode(X, back, tail);
        back->next = newNode;
        tail->prev = newNode;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode insertBeforeTail(ListNode head, int X) {
        if (head == null) return new ListNode(X);
        if (head.next == null) {
            // Single node: inserting before tail prepends before head
            ListNode newNode = new ListNode(X, null, head);
            head.prev = newNode;
            return newNode;
        }

        ListNode tail = head;
        while (tail.next != null) {
            tail = tail.next;
        }

        ListNode back = tail.prev;
        ListNode newNode = new ListNode(X, back, tail);
        back.next = newNode;
        tail.prev = newNode;
        return head;
    }
}`,
        lineByLineNotes: [
          "The `head->next == nullptr` early branch handles single-node lists like `[4], X = 6 -> [6, 4]` cleanly.",
          "Constructing `newNode(X, back, tail)` initializes both outgoing pointers before wiring `back.next` and `tail.prev`.",
        ],
        equivalenceNote:
          "Both C++ and Java splice `newNode` between `tail.prev` and `tail` in `O(1)` auxiliary space and identically update `head` when `n == 1`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Walks `N - 1` links to locate the tail node and splices in `O(1)`.",
        spaceExplanation:
          "Allocates only the single new node with constant pointer variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy to array, insert at n - 1, rebuild DLL",
          optimized: "Walk to tail and splice new node before tail in-place",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Unifies single-node and multi-node index logic",
          optimized: "Zero auxiliary buffer, only 1 node allocated, single traversal",
        },
        {
          parameter: "Limitations",
          bruteForce: "Unnecessary array allocation and full list replacement",
          optimized: "Requires explicit single-node check (`head.next == null`)",
        },
      ],
      preferableReason:
        "In-place tail splicing allocates only the single inserted node and maintains `O(1)` auxiliary space.",
      tradeoffNote:
        "Both take `O(N)` time when only `head` is given; maintaining an explicit `tail` pointer would allow `O(1)` pre-tail insertion.",
    },
    takeaways: {
      keyConcept:
        "Inserting before the tail of a 1-node DLL is equivalent to inserting before the head, changing the returned `head` reference.",
      algorithmicPattern: "Boundary-Aware DLL Splicing",
      commonMistakes: [
        "Forgetting that for a 1-node list `[4]`, `tail.prev` is null and the returned `head` must become the new node.",
        "Updating `back.next = newNode` while forgetting `tail.prev = newNode`, breaking reverse links.",
      ],
      edgeCases: [
        "Single-node list (`[4], X = 6`): returns `[6, 4]` with updated `head`.",
        "Empty list (`head == null`): safely returns single-node `[X]`.",
      ],
      interviewTips: [
        "Always draw the 4 pointers (`newNode.prev`, `newNode.next`, `back.next`, `tail.prev`) on a whiteboard before coding.",
        "Notice this is equivalent to `insertBeforeKthPosition(head, X, n)`—calling attention to single-node `head` replacement shows rigor.",
      ],
      relatedProblemIds: [
        "insert-node-before-head-in-dll",
        "insert-node-before-kth-node-in-dll",
        "delete-tail-of-dll",
      ],
    },
  },
  {
    id: "insert-node-before-kth-node-in-dll",
    sequenceNumber: 182,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-doubly-ll",
    topicTitle: "Fundamentals (Doubly LL)",
    title: "Insert node before (kth node) in Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insert-node-before-kth-node-in-dll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a doubly linked list and integers `X` and `K` (`1 <= K <= n`), insert a new node with value `X` immediately before the `K`-th node of the list and return the updated head.",
      inputFormat:
        "The `head` pointer/reference of a doubly linked list, an integer `X` to insert, and a 1-based position `K`.",
      outputFormat:
        "Return the head of the modified doubly linked list after inserting `X` before position `K`.",
      constraints: [
        "1 <= n <= 100, where n is the number of nodes in the linked list",
        "0 <= ListNode.data <= 100",
        "0 <= X <= 100",
        "1 <= K <= n",
      ],
      examples: [
        {
          input: "head = [1, 3, 5], X = 7, K = 2",
          output: "[1, 7, 3, 5]",
          explanation: "Node 7 is inserted before the 2nd node (value 3).",
        },
        {
          input: "head = [5], X = 7, K = 1",
          output: "[7, 5]",
          explanation:
            "Inserting before the 1st node changes the head of the doubly linked list to 7.",
        },
        {
          input: "head = [4, 5], X = 10, K = 2",
          output: "[4, 10, 5]",
          explanation: "Node 10 is spliced between node 4 and the 2nd node (value 5).",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* insertBeforeKthPosition(ListNode* head, int X, int K)` | Java: `public ListNode insertBeforeKthPosition(ListNode head, int X, int K)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Array Extraction, Index Insert & DLL Rebuild",
      intuition: {
        thinking:
          "By flattening the doubly linked list into a dynamic array, inserting before the 1-based `K`-th node simplifies to inserting `X` at 0-based index `K - 1`, then rebuilding the node chain.",
        coreIdea:
          "Copy all node values into an array `vals`, insert `X` at index `min(K - 1, vals.size())`, and construct a new doubly linked list from `vals`.",
        whyItWorks:
          "Inserting at 0-based index `K - 1` pushes the original `K`-th element to index `K`, placing `X` directly before it across both `K = 1` and interior positions.",
      },
      visual: {
        title: "Array Insert at Index K - 1 on head = [1, 3, 5], X = 7, K = 2",
        caption: "Copy [1, 3, 5], insert 7 at index 1 -> [1, 7, 3, 5], and rebuild the DLL.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "idx 0" },
            { value: "7", subLabel: "inserted at K-1 = 1", highlight: true },
            { value: "3", subLabel: "idx 2 (was K=2)" },
            { value: "5", subLabel: "idx 3" },
          ],
        },
        components: [
          { label: "Array Buffer", desc: "Stores [1, 3, 5] and inserts 7 at index K - 1 = 1." },
          { label: "Reconstructed DLL", desc: "Fresh bidirectional chain [1 <-> 7 <-> 3 <-> 5]." },
        ],
        walkthroughSteps: [
          "Collect node values [1, 3, 5] into array vals.",
          "Insert X = 7 at index K - 1 = 1 -> [1, 7, 3, 5].",
          "Construct new DLL nodes 1 <-> 7 <-> 3 <-> 5 and return the new head.",
        ],
      },
      algorithm: {
        steps: [
          "Extract all node values from `head` into `vals` (freeing old nodes in C++).",
          "If `K >= 1` and `K - 1 <= vals.size()`, insert `X` at `vals[K - 1]`.",
          "If `vals` is empty, return null; otherwise rebuild a fresh DLL from `vals` and return its head.",
        ],
        pseudocode: `function insertBeforeKthBrute(head, X, K):
    vals = []
    for curr = head; curr != null; curr = curr.next:
        vals.append(curr.data)
    if K >= 1 and K - 1 <= length(vals):
        vals.insert(K - 1, X)
    if vals is empty: return null
    newHead = new ListNode(vals[0])
    tail = newHead
    for i from 1 to length(vals) - 1:
        node = new ListNode(vals[i], tail, null)
        tail.next = node
        tail = node
    return newHead`,
      },
      code: {
        cpp: `#include <vector>
#include <algorithm>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode* insertBeforeKthPosition(ListNode* head, int X, int K) {
        vector<int> vals;
        ListNode *curr = head;
        while (curr != nullptr) {
            vals.push_back(curr->data);
            ListNode *nxt = curr->next;
            delete curr;
            curr = nxt;
        }

        if (K >= 1) {
            size_t pos = min(static_cast<size_t>(K - 1), vals.size());
            vals.insert(vals.begin() + pos, X);
        }
        if (vals.empty()) return nullptr;

        ListNode *newHead = new ListNode(vals[0]);
        ListNode *tail = newHead;
        for (size_t i = 1; i < vals.size(); ++i) {
            ListNode *node = new ListNode(vals[i], tail, nullptr);
            tail->next = node;
            tail = node;
        }
        return newHead;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode insertBeforeKthPosition(ListNode head, int X, int K) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }

        if (K >= 1) {
            int pos = Math.min(K - 1, vals.size());
            vals.add(pos, X);
        }
        if (vals.isEmpty()) return null;

        ListNode newHead = new ListNode(vals.get(0));
        ListNode tail = newHead;
        for (int i = 1; i < vals.size(); i++) {
            ListNode node = new ListNode(vals.get(i), tail, null);
            tail.next = node;
            tail = node;
        }
        return newHead;
    }
}`,
        lineByLineNotes: [
          "`min(K - 1, vals.size())` prevents out-of-bounds insertions while gracefully handling `K = 1` on an empty list.",
          "Reconstructing from `vals` replaces every old node rather than splicing in place.",
        ],
        equivalenceNote:
          "Both C++ and Java convert the DLL into an array, insert `X` at index `K - 1`, and rebuild the list.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Copies `N` elements, shifts suffix elements on array insert, and allocates `N + 1` nodes.",
        spaceExplanation:
          "Requires `O(N)` auxiliary array space and allocates `N + 1` new list nodes.",
      },
    },
    optimized: {
      label: "K-Bounded Walk & Local Neighbor Splicing",
      intuition: {
        thinking:
          "We only need to locate the `K`-th node (`curr`). If `K == 1`, inserting before it is simply prepending before `head`; otherwise `curr.prev` points directly to node `K - 1`, letting us splice the new node between `curr.prev` and `curr`.",
        bruteForceBottleneck:
          "Scanning past position `K` to the end of the list and reallocating every node wastes `O(N)` space and touches nodes that never change.",
        coreIdea:
          "If `K == 1`, prepend `newNode` before `head` and return `newNode`. Otherwise walk `K - 1` hops to reach `curr`, set `back = curr.prev`, allocate `newNode = ListNode(X, back, curr)`, link `back.next = newNode` and `curr.prev = newNode`, and return `head`.",
        eliminatedWork:
          "Eliminates the auxiliary array, stops traversal right at node `K`, and creates only a single new node.",
        techniqueUsed: "K-Step Traversal + In-Place DLL Splicing",
        whyItWorks:
          "Separating `K == 1` guarantees `curr.prev` is strictly non-null for `K >= 2`, so splicing `newNode` between `back` and `curr` requires zero extra null checks.",
        comparisonWithBruteForce:
          "Improves time from `O(N)` full scans to `O(K)` (`O(N)` worst case) and drops auxiliary space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "In-Place Splicing at K = 2 on [1, 3, 5], X = 7",
        caption: "Walk to 2nd node (3), capture back = 1, and splice 1 <-> 7 <-> 3.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "back = curr.prev", highlight: true },
            { value: "7", subLabel: "newNode (inserted)", highlight: true },
            { value: "3", subLabel: "curr (K=2)", highlight: true },
            { value: "5", subLabel: "tail" },
          ],
        },
        components: [
          { label: "curr (3)", desc: "The 2nd node reached after K - 1 = 1 step from head." },
          { label: "newNode (7)", desc: "Wired with prev = back (1) and next = curr (3)." },
        ],
        walkthroughSteps: [
          "Check K == 1 (false here; for K == 1, prepend before head and return new node).",
          "Advance curr from head (1) by K - 1 = 1 step to node 3; read back = curr.prev (1).",
          "Allocate newNode(7, back, curr), link back.next = newNode and curr.prev = newNode, return head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `K == 1 ? new ListNode(X) : null`.",
          "If `K == 1`, create `newHead = new ListNode(X, null, head)`, set `head.prev = newHead`, and return `newHead`.",
          "Walk `curr = head` for `cnt = 1` up to `K` while `curr != null`.",
          "If `curr != null`, let `back = curr.prev`, allocate `newNode = new ListNode(X, back, curr)`, set `back.next = newNode` and `curr.prev = newNode`.",
          "Return `head`.",
        ],
        pseudocode: `function insertBeforeKthPosition(head, X, K):
    if head == null:
        return new ListNode(X) if K == 1 else null
    if K == 1:
        newHead = new ListNode(X, null, head)
        head.prev = newHead
        return newHead
    curr = head
    cnt = 1
    while curr != null and cnt < K:
        curr = curr.next
        cnt += 1
    if curr == null:
        return head
    back = curr.prev
    newNode = new ListNode(X, back, curr)
    back.next = newNode
    curr.prev = newNode
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode* insertBeforeKthPosition(ListNode* head, int X, int K) {
        if (head == nullptr) {
            return (K == 1) ? new ListNode(X) : nullptr;
        }
        if (K == 1) {
            ListNode *newHead = new ListNode(X, nullptr, head);
            head->prev = newHead;
            return newHead;
        }

        ListNode *curr = head;
        int cnt = 1;
        while (curr != nullptr && cnt < K) {
            curr = curr->next;
            ++cnt;
        }
        if (curr == nullptr) return head;

        ListNode *back = curr->prev;
        ListNode *newNode = new ListNode(X, back, curr);
        back->next = newNode;
        curr->prev = newNode;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode insertBeforeKthPosition(ListNode head, int X, int K) {
        if (head == null) {
            return (K == 1) ? new ListNode(X) : null;
        }
        if (K == 1) {
            ListNode newHead = new ListNode(X, null, head);
            head.prev = newHead;
            return newHead;
        }

        ListNode curr = head;
        int cnt = 1;
        while (curr != null && cnt < K) {
            curr = curr.next;
            cnt++;
        }
        if (curr == null) return head;

        ListNode back = curr.prev;
        ListNode newNode = new ListNode(X, back, curr);
        back.next = newNode;
        curr.prev = newNode;
        return head;
    }
}`,
        lineByLineNotes: [
          "The `K == 1` check guarantees `back = curr->prev` is non-null whenever the loop reaches `cnt == K`.",
          "Walking only `K - 1` hops leaves the tail of the list completely unvisited when `K << N`.",
        ],
        equivalenceNote:
          "Both C++ and Java handle `K = 1` head insertion separately and perform identical `back`/`curr` pointer splicing for `K >= 2`.",
      },
      complexity: {
        time: "O(min(K, N))",
        space: "O(1)",
        timeExplanation:
          "Visits only the first `K` nodes (`O(1)` when `K = 1`, `O(N)` when `K = N`).",
        spaceExplanation:
          "Allocates only the single newly inserted `ListNode`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Serialize to array, insert at K - 1, rebuild DLL",
          optimized: "Walk K - 1 steps and splice new node before curr",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` always",
          optimized: "`O(K)` (`O(N)` worst case)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Single uniform array insertion step",
          optimized: "Stops early at position K, O(1) space, preserves existing nodes",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates O(N) array and replaces every node",
          optimized: "Requires explicit K == 1 branch for head replacement",
        },
      ],
      preferableReason:
        "K-bounded traversal with local pointer splicing stops as soon as node `K` is reached and uses `O(1)` auxiliary space.",
      tradeoffNote:
        "If an empty or out-of-range `K` could ever occur beyond problem constraints, guarding `curr == nullptr` prevents crashes.",
    },
    takeaways: {
      keyConcept:
        "Inserting before the `K`-th node reduces to `insertBeforeHead` when `K == 1` and `insertBeforeGivenNode` once you reach `curr` for `K >= 2`.",
      algorithmicPattern: "Position-Bounded DLL Splicing",
      commonMistakes: [
        "Walking `K` steps instead of `K - 1` steps, which lands on the `(K + 1)`-th node and inserts in the wrong position.",
        "Omitting the `K == 1` guard and attempting to dereference `curr.prev` when `curr == head`.",
      ],
      edgeCases: [
        "`K = 1` on single-node `[5]` or multi-node lists: updates and returns `newHead`.",
        "`K = n` (inserting right before the tail): valid since `curr` is the tail and `back` is the `(n - 1)`-th node.",
      ],
      interviewTips: [
        "Always trace `K = 1` and `K = 2` manually on a 2-node list to verify off-by-one counts (`cnt = 1` before loop).",
        "Note that `insertBeforeTail` is simply the special case `K = n`.",
      ],
      relatedProblemIds: [
        "insert-node-before-head-in-dll",
        "insert-node-before-tail-in-dll",
        "delete-kth-element-of-dll",
      ],
    },
  },
  {
    id: "insert-before-given-node-in-dll",
    sequenceNumber: 183,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-doubly-ll",
    topicTitle: "Fundamentals (Doubly LL)",
    title: "Insert before given node in Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insert-before-given-node-in-dll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a direct pointer/reference `node` inside a doubly linked list (guaranteed NOT to be the head) and an integer `X`, insert a new node with value `X` immediately before `node` in-place while maintaining bidirectional list integrity.",
      inputFormat:
        "A pointer/reference `node` pointing to a non-head node in a doubly linked list and an integer `X`.",
      outputFormat:
        "Modify the doubly linked list in-place (`void` return) so the new node `X` precedes `node`.",
      constraints: [
        "2 <= n <= 100, where n is the number of nodes in the linked list",
        "0 <= ListNode.data <= 100",
        "0 <= X <= 100",
        "node is part of the DLL and guaranteed not to be the head (node.prev != null)",
      ],
      examples: [
        {
          input: "head = [1, 2, 6], node = Node(6), X = 7",
          output: "[1, 2, 7, 6]",
          explanation: "Node 7 is spliced between node 2 and the given node 6.",
        },
        {
          input: "head = [7, 5, 15], node = Node(5), X = 10",
          output: "[7, 10, 5, 15]",
          explanation: "Node 10 is inserted directly before node 5.",
        },
        {
          input: "head = [7, 6, 5], node = Node(5), X = 10",
          output: "[7, 6, 10, 5]",
          explanation: "Node 10 sits between node 6 and node 5.",
        },
      ],
      starterSignatureNote:
        "C++: `void insertBeforeGivenNode(ListNode* node, int X)` | Java: `public void insertBeforeGivenNode(ListNode node, int X)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Backtrack to Head & Forward Predecessor Search",
      intuition: {
        thinking:
          "Ignoring `node.prev` during insertion forces us to discover `node`'s predecessor the singly-linked way: walk back to the start of the list, then scan forward until `curr.next == node`.",
        coreIdea:
          "Follow `prev` pointers from `node` back to `head`, scan forward until reaching `curr` where `curr.next == node`, and splice the new node `X` between `curr` and `node`.",
        whyItWorks:
          "Scanning forward from `head` finds the exact node preceding `node`, allowing insertion between `curr` and `node`.",
      },
      visual: {
        title: "Backtrack-and-Search Trace on [1, 2, 6], node = 6, X = 7",
        caption: "Walk back to head (1), advance until curr.next == 6 (at node 2), then insert 7.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "head" },
            { value: "2", subLabel: "curr (curr.next==6)", highlight: true },
            { value: "7", subLabel: "newNode", highlight: true },
            { value: "6", subLabel: "given node", highlight: true },
          ],
        },
        components: [
          { label: "Backtrack Loop", desc: "Follows prev back to node 1 (head)." },
          { label: "Forward Scan", desc: "Advances curr to node 2 where curr.next == node (6)." },
        ],
        walkthroughSteps: [
          "From node 6, walk prev links backward to reach head (1).",
          "Walk forward from 1 until curr.next == 6, stopping at node 2.",
          "Allocate newNode(7, 2, 6) and update 2.next = 7 and 6.prev = 7.",
        ],
      },
      algorithm: {
        steps: [
          "If `node == null`, return.",
          "Walk `curr = node` backward via `prev` until `curr.prev == null` (`head`).",
          "Scan `curr` forward until `curr.next == node`.",
          "Allocate `newNode = new ListNode(X, curr, node)`, then set `curr.next = newNode` and `node.prev = newNode`.",
        ],
        pseudocode: `function insertBeforeGivenNodeBrute(node, X):
    if node == null: return
    curr = node
    while curr.prev != null:
        curr = curr.prev
    while curr != null and curr.next != node:
        curr = curr.next
    if curr != null:
        newNode = new ListNode(X, curr, node)
        curr.next = newNode
        node.prev = newNode`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    void insertBeforeGivenNode(ListNode* node, int X) {
        if (node == nullptr || node->prev == nullptr) return;

        // Walk back to head, then forward to find node's predecessor
        ListNode *curr = node;
        while (curr->prev != nullptr) {
            curr = curr->prev;
        }
        while (curr != nullptr && curr->next != node) {
            curr = curr->next;
        }
        if (curr == nullptr) return;

        ListNode *newNode = new ListNode(X, curr, node);
        curr->next = newNode;
        node->prev = newNode;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public void insertBeforeGivenNode(ListNode node, int X) {
        if (node == null || node.prev == null) return;

        ListNode curr = node;
        while (curr.prev != null) {
            curr = curr.prev;
        }
        while (curr != null && curr.next != node) {
            curr = curr.next;
        }
        if (curr == null) return;

        ListNode newNode = new ListNode(X, curr, node);
        curr.next = newNode;
        node.prev = newNode;
    }
}`,
        lineByLineNotes: [
          "The double traversal wastes `O(N)` pointer steps just to arrive back at `node->prev`.",
          "Splicing updates all four bidirectional pointers (`newNode.prev`, `newNode.next`, `curr.next`, `node.prev`).",
        ],
        equivalenceNote:
          "Both C++ and Java walk back to head and scan forward to find `node`'s predecessor before splicing.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Backtracking to head and rescanning forward takes `O(N)` time proportional to `node`'s index.",
        spaceExplanation:
          "Allocates only the single new node with constant pointer state.",
      },
    },
    optimized: {
      label: "Direct O(1) Predecessor Splicing via node.prev",
      intuition: {
        thinking:
          "`node.prev` already holds the exact predecessor we need! Because `node` is guaranteed not to be the head, `back = node.prev` is non-null, so splicing between `back` and `node` takes four constant-time pointer assignments.",
        bruteForceBottleneck:
          "Backtracking to `head` and walking forward again performs `O(N)` redundant pointer hops only to recover `node.prev`.",
        coreIdea:
          "Capture `back = node.prev`, create `newNode = ListNode(X, back, node)`, and assign `back.next = newNode` and `node.prev = newNode`.",
        eliminatedWork:
          "Eliminates both linear traversals completely, executing in `O(1)` time.",
        techniqueUsed: "O(1) Doubly-Linked Pre-Node Splicing",
        whyItWorks:
          "Every DLL node carries its predecessor pointer directly; since `node != head`, `back` is guaranteed valid so `head` never changes.",
        comparisonWithBruteForce:
          "Reduces time complexity from `O(N)` to `O(1)` while keeping `O(1)` space.",
      },
      visual: {
        title: "O(1) Direct Splicing on [1, 2, 6], node = 6, X = 7",
        caption: "Capture back = node.prev (2), create node 7, and rewire 2 <-> 7 <-> 6.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "head" },
            { value: "2", subLabel: "back = node.prev", highlight: true },
            { value: "7", subLabel: "newNode (inserted)", highlight: true },
            { value: "6", subLabel: "given node", highlight: true },
          ],
        },
        components: [
          { label: "back (2)", desc: "Direct predecessor via node.prev; its next becomes newNode (7)." },
          { label: "newNode (7)", desc: "Links prev -> 2 and next -> 6 upon construction." },
        ],
        walkthroughSteps: [
          "Read back = node.prev (node 2) in O(1).",
          "Construct newNode = ListNode(7, back, node).",
          "Update back.next = newNode (2.next = 7) and node.prev = newNode (6.prev = 7).",
        ],
      },
      algorithm: {
        steps: [
          "If `node == null` or `node.prev == null`, return.",
          "Let `back = node.prev`.",
          "Allocate `newNode = new ListNode(X, back, node)`.",
          "Assign `back.next = newNode` and `node.prev = newNode`.",
        ],
        pseudocode: `function insertBeforeGivenNode(node, X):
    if node == null or node.prev == null:
        return
    back = node.prev
    newNode = new ListNode(X, back, node)
    back.next = newNode
    node.prev = newNode`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    void insertBeforeGivenNode(ListNode* node, int X) {
        if (node == nullptr || node->prev == nullptr) return;

        ListNode *back = node->prev;
        ListNode *newNode = new ListNode(X, back, node);
        back->next = newNode;
        node->prev = newNode;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public void insertBeforeGivenNode(ListNode node, int X) {
        if (node == null || node.prev == null) return;

        ListNode back = node.prev;
        ListNode newNode = new ListNode(X, back, node);
        back.next = newNode;
        node.prev = newNode;
    }
}`,
        lineByLineNotes: [
          "Capturing `back = node.prev` BEFORE overwriting `node.prev = newNode` prevents losing the reference to the predecessor.",
          "Four pointer updates (`newNode.prev`, `newNode.next`, `back.next`, `node.prev`) complete the insertion in `O(1)`.",
        ],
        equivalenceNote:
          "Both C++ and Java read `node.prev` directly and wire the new node between `back` and `node` in `O(1)` time.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation:
          "Executes four constant-time pointer assignments regardless of list size.",
        spaceExplanation:
          "Allocates only the single new node.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Walk back to head and scan forward for predecessor",
          optimized: "Read node.prev directly and splice in O(1)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simulates singly linked list search pattern",
          optimized: "True O(1) insertion before any non-head node",
        },
        {
          parameter: "Limitations",
          bruteForce: "Redundant O(N) pointer chasing",
          optimized: "Requires node not to be the head under a void signature",
        },
      ],
      preferableReason:
        "Using `node.prev` directly achieves `O(1)` pre-node insertion without any traversal.",
      tradeoffNote:
        "If `node` could ever be the head, the signature would need to return the updated `head` or take `head` by reference; the non-head guarantee makes `void` sufficient.",
    },
    takeaways: {
      keyConcept:
        "Always save `back = node.prev` before reassigning `node.prev = newNode` so the predecessor link is never overwritten prematurely.",
      algorithmicPattern: "O(1) Doubly-Linked Splicing",
      commonMistakes: [
        "Setting `node.prev = newNode` first and then accessing `node.prev.next`—which overwrites `newNode.next` instead of `back.next`!",
        "Assuming `node` cannot be the tail: here `node` CAN be the tail (Example 1 & 3), and `back = node.prev` works identically either way.",
      ],
      edgeCases: [
        "`node` is the tail (`node.next == null`): works identically because only `node.prev` and `back.next` change.",
        "2-node list inserting before the 2nd node: splices cleanly between head and tail.",
      ],
      interviewTips: [
        "Point out why `insertBeforeGivenNode` works even when `node` is the tail, unlike `deleteGivenNode` where `node.next == null` needed a guard.",
        "Highlight the safe pointer order: save `back` -> construct `newNode` -> update `back.next` and `node.prev`.",
      ],
      relatedProblemIds: [
        "removing-given-node-in-dll",
        "insert-node-before-kth-node-in-dll",
        "insert-node-before-head-in-dll",
      ],
    },
  },
  {
    id: "delete-head-of-dll",
    sequenceNumber: 184,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-doubly-ll",
    topicTitle: "Fundamentals (Doubly LL)",
    title: "Delete head of Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/delete-head-of-dll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a doubly linked list, remove the first node (`head`) from the list and return the updated head of the remaining doubly linked list.",
      inputFormat:
        "The `head` pointer/reference of a doubly linked list.",
      outputFormat:
        "Return the new head node after removing the first node (or `nullptr` / `null` if the list becomes empty).",
      constraints: [
        "1 <= n <= 100, where n is the number of nodes in the linked list",
        "0 <= ListNode.data <= 100",
      ],
      examples: [
        {
          input: "doublyLinkedList = [1, 2, 3]",
          output: "[2, 3]",
          explanation:
            "Node 1 is removed; node 2 becomes the new head with prev set to null.",
        },
        {
          input: "doublyLinkedList = [7]",
          output: "[]",
          explanation:
            "Removing the sole node leaves an empty list with head = null.",
        },
        {
          input: "doublyLinkedList = [2, 4]",
          output: "[4]",
          explanation:
            "Node 2 is detached, leaving [4] as a single-node DLL.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode *deleteHead(ListNode *&head)` | Java: `public ListNode deleteHead(ListNode head)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Array Extraction, Drop Index 0 & DLL Rebuild",
      intuition: {
        thinking:
          "Rather than carefully severing `head.next` and `newHead.prev`, we can copy all values into an array, skip index 0, and construct a brand-new doubly linked list from index 1 onward.",
        coreIdea:
          "Collect every node's `data` from `head` into a dynamic array `vals`. If `vals.size() <= 1`, return null; otherwise rebuild a fresh DLL using `vals[1 .. n - 1]`.",
        whyItWorks:
          "Starting reconstruction from index 1 omits the old head and automatically initializes the new head's `prev` pointer to null.",
      },
      visual: {
        title: "Array Copy & Drop Head on [1, 2, 3]",
        caption: "Extract [1, 2, 3], skip index 0, and build fresh DLL [2 <-> 3].",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "idx 0 (skipped)", highlight: true },
            { value: "2", subLabel: "idx 1 -> new head", highlight: true },
            { value: "3", subLabel: "idx 2 -> tail" },
          ],
        },
        components: [
          { label: "Array vals", desc: "Holds [1, 2, 3] copied from original nodes." },
          { label: "Suffix Build", desc: "Allocates new nodes starting from index 1 (value 2)." },
        ],
        walkthroughSteps: [
          "Collect values [1, 2, 3] into array vals.",
          "Check size: if <= 1, return null; otherwise begin at index 1.",
          "Construct new DLL 2 <-> 3 and update head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return null.",
          "Traverse from `head` to store all `data` values into `vals` (freeing old nodes in C++).",
          "If `vals.size() <= 1`, set `head = null` and return null.",
          "Construct a fresh DLL from `vals[1 .. vals.size() - 1]`, set `head` to the new head, and return it.",
        ],
        pseudocode: `function deleteHeadBrute(head):
    if head == null: return null
    vals = []
    for curr = head; curr != null; curr = curr.next:
        vals.append(curr.data)
    if length(vals) <= 1: return null
    newHead = new ListNode(vals[1])
    tail = newHead
    for i from 2 to length(vals) - 1:
        node = new ListNode(vals[i], tail, null)
        tail.next = node
        tail = node
    return newHead`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode *deleteHead(ListNode *&head) {
        if (head == nullptr) return nullptr;

        vector<int> vals;
        ListNode *curr = head;
        while (curr != nullptr) {
            vals.push_back(curr->data);
            ListNode *nxt = curr->next;
            delete curr;
            curr = nxt;
        }

        if (vals.size() <= 1) {
            head = nullptr;
            return nullptr;
        }

        ListNode *newHead = new ListNode(vals[1]);
        ListNode *tail = newHead;
        for (size_t i = 2; i < vals.size(); ++i) {
            ListNode *node = new ListNode(vals[i], tail, nullptr);
            tail->next = node;
            tail = node;
        }
        head = newHead;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode deleteHead(ListNode head) {
        if (head == null) return null;

        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }

        if (vals.size() <= 1) return null;

        ListNode newHead = new ListNode(vals.get(1));
        ListNode tail = newHead;
        for (int i = 2; i < vals.size(); i++) {
            ListNode node = new ListNode(vals.get(i), tail, null);
            tail.next = node;
            tail = node;
        }
        return newHead;
    }
}`,
        lineByLineNotes: [
          "Starting the rebuild loop at index 1 skips the old head cleanly without shifting array elements.",
          "In C++, freeing old nodes and reassigning `head` updates both the caller's reference parameter and return value.",
        ],
        equivalenceNote:
          "Both C++ and Java extract values into a buffer, omit index 0, and construct a fresh suffix DLL.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Scans all `N` nodes and reallocates `N - 1` nodes.",
        spaceExplanation:
          "Allocates an `O(N)` value buffer and `N - 1` replacement nodes.",
      },
    },
    optimized: {
      label: "Direct O(1) Head Advance & prev Nullification",
      intuition: {
        thinking:
          "Deleting the first node only affects `head` and `head.next`! Advancing `head` one step forward and setting the new head's `prev` to null takes constant time without touching the rest of the list.",
        bruteForceBottleneck:
          "Traversing the entire list and reallocating `N - 1` suffix nodes degrades an `O(1)` front operation to `O(N)` time and space.",
        coreIdea:
          "If `head == null` or `head.next == null`, free `head` (in C++) and return null. Otherwise save `oldHead = head`, advance `head = head.next`, set `head.prev = null`, sever `oldHead.next = null`, delete `oldHead`, and return `head`.",
        eliminatedWork:
          "Eliminates the `O(N)` traversal, value buffer, and `N - 1` node reallocations.",
        techniqueUsed: "O(1) Front-End Unlinking",
        whyItWorks:
          "All links from node 2 onward remain untouched; clearing `head.prev` ensures backward traversal stops accurately at the new head.",
        comparisonWithBruteForce:
          "Improves both time and auxiliary space from `O(N)` down to `O(1)`.",
      },
      visual: {
        title: "O(1) Head Deletion on doublyLinkedList = [1, 2, 3]",
        caption: "Advance head from 1 to 2, set 2.prev = null, and isolate node 1.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "oldHead (deleted)", highlight: true },
            { value: "2", subLabel: "new head (prev->null)", highlight: true },
            { value: "3", subLabel: "tail (unchanged)" },
          ],
        },
        components: [
          { label: "oldHead (1)", desc: "Saved so its next pointer can be cleared and memory freed." },
          { label: "new head (2)", desc: "Sets prev = null to terminate backward traversal cleanly." },
        ],
        walkthroughSteps: [
          "Check if head == null or head.next == null (if single node [7], free it and return null).",
          "Save oldHead = head (1) and advance head = head.next (2).",
          "Set head.prev = null and oldHead.next = null, delete oldHead, and return head (2).",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return null.",
          "If `head.next == null`, free `head` (in C++), set `head = null`, and return null.",
          "Store `oldHead = head` and advance `head = head.next`.",
          "Set `head.prev = null` and `oldHead.next = null`, delete `oldHead` (in C++), and return `head`.",
        ],
        pseudocode: `function deleteHead(head):
    if head == null:
        return null
    if head.next == null:
        free(head)
        head = null
        return null
    oldHead = head
    head = head.next
    head.prev = null
    oldHead.next = null
    free(oldHead)
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
#endif

class Solution {
public:
    ListNode *deleteHead(ListNode *&head) {
        if (head == nullptr) return nullptr;
        if (head->next == nullptr) {
            delete head;
            head = nullptr;
            return nullptr;
        }

        ListNode *oldHead = head;
        head = head->next;
        head->prev = nullptr;
        oldHead->next = nullptr;
        delete oldHead;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() { data = 0; prev = null; next = null; }
    public ListNode(int data) { this.data = data; prev = null; next = null; }
    public ListNode(int data, ListNode prev, ListNode next) { this.data = data; this.prev = prev; this.next = next; }
}
*/

class Solution {
    public ListNode deleteHead(ListNode head) {
        if (head == null || head.next == null) {
            return null;
        }

        ListNode oldHead = head;
        head = head.next;
        head.prev = null;
        oldHead.next = null;
        return head;
    }
}`,
        lineByLineNotes: [
          "Saving `oldHead` before advancing `head` lets us both free it (in C++) and clear `oldHead.next`.",
          "Nullifying `head.prev` guarantees the new head has no dangling back-pointer to deleted memory.",
        ],
        equivalenceNote:
          "Both C++ and Java shift `head` one node forward and clear `prev`/`next` links in `O(1)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation:
          "Performs a fixed constant number of pointer updates without traversing the list.",
        spaceExplanation:
          "Uses only one temporary pointer (`oldHead`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy to array, skip index 0, rebuild DLL",
          optimized: "Advance head to head.next and clear prev in O(1)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Avoids mutating existing nodes",
          optimized: "Optimal O(1) time and O(1) space; preserves remaining node addresses",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(N) memory and traversal overhead",
          optimized: "Must guard single-node lists before writing head.next.prev",
        },
      ],
      preferableReason:
        "Advancing `head` and clearing `head.prev` removes the front node in strict `O(1)` time and `O(1)` space.",
      tradeoffNote:
        "There is no tradeoff against the optimized approach; only ensure single-node lists (`head.next == null`) return null instead of dereferencing `head.next.prev`.",
    },
    takeaways: {
      keyConcept:
        "Deleting the head of a DLL requires both shifting `head = head.next` and resetting the new head's `prev` pointer to null.",
      algorithmicPattern: "O(1) Front-End Removal in Doubly Linked List",
      commonMistakes: [
        "Forgetting `head.prev = null` on the new head, leaving a dangling pointer back to the deleted node.",
        "Not handling `head.next == null` (single-node input `[7]`), causing a null dereference on `head.next.prev`.",
      ],
      edgeCases: [
        "Single-node list (`[7]`): returns null and updates C++ `head` reference to `nullptr`.",
        "Empty list (`head == null`): safely returns null.",
      ],
      interviewTips: [
        "Mention that clearing `oldHead.next = null` prevents unintended reachability from any external reference to `oldHead` (helping Java GC).",
        "Note this mirrors `popFront()` in a doubly-linked Deque or `LRUCache` head eviction.",
      ],
      relatedProblemIds: [
        "delete-tail-of-dll",
        "delete-kth-element-of-dll",
        "insert-node-before-head-in-dll",
      ],
    },
  },
  {
    id: "reverse-a-doubly-linked-list",
    sequenceNumber: 185,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-doubly-ll",
    topicTitle: "Fundamentals (Doubly LL)",
    title: "Reverse a Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List", "Recursion & Backtracking"],
    patternTags: ["In-place Reversal"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/reverse-a-doubly-linked-list",
      leetcodeUrl: "https://leetcode.com/problems/reverse-linked-list/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a doubly linked list, reverse the order of its nodes in-place and return the head of the reversed doubly linked list.",
      inputFormat:
        "The `head` pointer/reference of a doubly linked list where each node has `data`, `prev`, and `next`.",
      outputFormat:
        "Return the new head node of the reversed doubly linked list.",
      constraints: [
        "1 <= number of nodes <= 10^6",
        "0 <= ListNode.data <= 10^4",
      ],
      examples: [
        {
          input: "head = [10, 20, 30]",
          output: "[30, 20, 10]",
          explanation: "Node 30 becomes the new head pointing forward to 20 and then 10.",
        },
        {
          input: "head = [1, 3, 5, 7, 9]",
          output: "[9, 7, 5, 3, 1]",
          explanation: "All five elements appear in reversed order with valid prev/next links.",
        },
        {
          input: "head = [42]",
          output: "[42]",
          explanation: "A single-node list remains unchanged when reversed.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* reverseDLL(ListNode* head)` | Java: `public ListNode reverseDLL(ListNode head)` inside `class Solution` (note: starter `ListNode` exposes only `ListNode(int val)`).",
    },
    bruteForce: {
      label: "Two-Pass Stack Data Reversal",
      intuition: {
        thinking:
          "Because LIFO stacks reverse any sequence pushed onto them, we can leave all node links untouched and simply reverse the `data` values stored inside the existing nodes.",
        coreIdea:
          "Pass 1 traverses from `head` to tail pushing every node's `data` onto a stack. Pass 2 traverses from `head` again, popping from the stack and overwriting each node's `data`.",
        whyItWorks:
          "Popping `N` items from a stack yields them in exact reverse order, so overwriting node values sequentially reverses the logical list while keeping `prev` and `next` valid.",
      },
      visual: {
        title: "Stack Data Reversal Trace on head = [10, 20, 30]",
        caption: "Push [10, 20, 30] onto stack, then pop [30, 20, 10] back into the nodes.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "30", subLabel: "popped 1st (was 10)", highlight: true },
            { value: "20", subLabel: "popped 2nd (was 20)" },
            { value: "10", subLabel: "popped 3rd (was 30)", highlight: true },
          ],
        },
        components: [
          { label: "LIFO Stack", desc: "Accumulates [10, 20, 30] in Pass 1 and yields 30, 20, 10 in Pass 2." },
          { label: "Node Skeleton", desc: "Existing DLL nodes retain their memory addresses; only data fields change." },
        ],
        walkthroughSteps: [
          "Pass 1: Walk 10 -> 20 -> 30, pushing each value onto stack -> top is 30.",
          "Pass 2: Reset curr = head; pop 30 into 1st node, 20 into 2nd node, 10 into 3rd node.",
          "Return original head (now holding 30 -> 20 -> 10).",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, return `head`.",
          "Initialize an empty stack `st`.",
          "Pass 1: traverse `curr` from `head` to null, pushing `curr.data` onto `st`.",
          "Pass 2: reset `curr = head`; while `curr != null`, pop from `st` into `curr.data` and advance `curr = curr.next`.",
          "Return `head`.",
        ],
        pseudocode: `function reverseDLLBrute(head):
    if head == null or head.next == null:
        return head
    st = empty stack
    curr = head
    while curr != null:
        st.push(curr.data)
        curr = curr.next
    curr = head
    while curr != null:
        curr.data = st.pop()
        curr = curr.next
    return head`,
      },
      code: {
        cpp: `#include <stack>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode* prev;
    ListNode* next;
    ListNode(int val) : data(val), prev(nullptr), next(nullptr) {}
};
#endif

class Solution {
public:
    ListNode* reverseDLL(ListNode* head) {
        if (head == nullptr || head->next == nullptr) return head;

        stack<int> st;
        ListNode *curr = head;
        while (curr != nullptr) {
            st.push(curr->data);
            curr = curr->next;
        }

        curr = head;
        while (curr != nullptr) {
            curr->data = st.top();
            st.pop();
            curr = curr->next;
        }
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int data;
    ListNode prev, next;
    ListNode(int val) {
        this.data = val;
        this.prev = null;
        this.next = null;
    }
}
*/

class Solution {
    public ListNode reverseDLL(ListNode head) {
        if (head == null || head.next == null) return head;

        Deque<Integer> st = new ArrayDeque<>();
        ListNode curr = head;
        while (curr != null) {
            st.push(curr.data);
            curr = curr.next;
        }

        curr = head;
        while (curr != null) {
            curr.data = st.pop();
            curr = curr.next;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Uses two sequential passes without modifying any `prev` or `next` pointer.",
          "Overwriting `data` fails interview expectations when true structural link reversal or `O(1)` space is required.",
        ],
        equivalenceNote:
          "Both C++ (`std::stack<int>`) and Java (`ArrayDeque<Integer>`) push all node values in Pass 1 and overwrite them in reverse order in Pass 2.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Traverses the list twice (`2N` steps) pushing and popping `N` integers.",
        spaceExplanation:
          "Stores up to `N` node values on the stack (`10^6` integers for worst-case input).",
      },
    },
    optimized: {
      label: "Single-Pass In-Place prev/next Pointer Swap",
      intuition: {
        thinking:
          "Reversing a doubly linked list literally means flipping the meaning of forward (`next`) and backward (`prev`) at every node! Swapping `curr.prev` and `curr.next` at every node reverses the entire list in one pass.",
        bruteForceBottleneck:
          "The stack approach consumes `O(N)` memory (heavy for `N = 10^6` nodes), performs two passes, and mutates node payloads instead of pointers.",
        coreIdea:
          "Walk `curr` from `head`. At each node, save `last = curr.prev`, set `curr.prev = curr.next` and `curr.next = last`, then step to the original next node using `curr = curr.prev`. When `curr` becomes null, `last.prev` points to the new head.",
        eliminatedWork:
          "Eliminates the `O(N)` stack and the second traversal pass, reversing true node links in place.",
        techniqueUsed: "Single-Pass Symmetric Pointer Swap",
        whyItWorks:
          "After swapping, `curr.prev` holds the original `curr.next`, letting traversal continue forward seamlessly. When the loop finishes after processing the old tail, `last` holds the penultimate node whose updated `prev` points to the old tail (now the new head).",
        comparisonWithBruteForce:
          "Cuts traversals from 2 passes to 1 and reduces auxiliary memory from `O(N)` to strict `O(1)`.",
      },
      visual: {
        title: "In-Place Pointer Swap on head = [10, 20, 30]",
        caption: "At each node swap (prev, next), advance via curr = curr.prev, and return last.prev = 30.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "30", subLabel: "new head (last.prev)", highlight: true },
            { value: "20", subLabel: "last at end (prev->30, next->10)", highlight: true },
            { value: "10", subLabel: "old head -> new tail" },
          ],
        },
        components: [
          { label: "Swap Step", desc: "last = curr.prev; curr.prev = curr.next; curr.next = last." },
          { label: "Advance Step", desc: "curr = curr.prev walks forward along the original next link." },
        ],
        walkthroughSteps: [
          "At 10: last = null, 10.prev = 20, 10.next = null, move curr = 20.",
          "At 20: last = 10, 20.prev = 30, 20.next = 10, move curr = 30.",
          "At 30: last = 20, 30.prev = null, 30.next = 20, move curr = null; return last.prev = node 30.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, return `head`.",
          "Initialize `curr = head` and `last = null`.",
          "While `curr != null`: save `last = curr.prev`, assign `curr.prev = curr.next`, assign `curr.next = last`, and advance `curr = curr.prev`.",
          "Return `last.prev` as the new head.",
        ],
        pseudocode: `function reverseDLL(head):
    if head == null or head.next == null:
        return head
    curr = head
    last = null
    while curr != null:
        last = curr.prev
        curr.prev = curr.next
        curr.next = last
        curr = curr.prev
    return last.prev`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode* prev;
    ListNode* next;
    ListNode(int val) : data(val), prev(nullptr), next(nullptr) {}
};
#endif

class Solution {
public:
    ListNode* reverseDLL(ListNode* head) {
        if (head == nullptr || head->next == nullptr) return head;

        ListNode *curr = head;
        ListNode *last = nullptr;
        while (curr != nullptr) {
            // Swap prev and next pointers in place
            last = curr->prev;
            curr->prev = curr->next;
            curr->next = last;
            // Advance to original next (now stored in curr->prev)
            curr = curr->prev;
        }
        return last->prev;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int data;
    ListNode prev, next;
    ListNode(int val) {
        this.data = val;
        this.prev = null;
        this.next = null;
    }
}
*/

class Solution {
    public ListNode reverseDLL(ListNode head) {
        if (head == null || head.next == null) return head;

        ListNode curr = head;
        ListNode last = null;
        while (curr != null) {
            // Swap prev and next links
            last = curr.prev;
            curr.prev = curr.next;
            curr.next = last;
            // Move forward along original next (now curr.prev)
            curr = curr.prev;
        }
        return last.prev;
    }
}`,
        lineByLineNotes: [
          "Advancing with `curr = curr.prev` moves forward through the original chain because `curr.prev` now stores the original `curr.next`.",
          "Guarding `head == null || head.next == null` ensures `last` is guaranteed non-null after the loop so `last.prev` never dereferences null.",
        ],
        equivalenceNote:
          "Both C++ and Java swap `prev` and `next` on every node in a single pass and return `last.prev` in `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Visits each of the `N` nodes exactly once, performing `O(1)` pointer swaps per node.",
        spaceExplanation:
          "Uses only two auxiliary pointer variables (`curr`, `last`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two-pass stack reversal of node data",
          optimized: "Single-pass in-place prev/next pointer swap",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (two passes)",
          optimized: "`O(N)` (single pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero pointer rewiring risk",
          optimized: "True structural reversal, single pass, O(1) space",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails if node references must reverse; heavy memory for N = 10^6",
          optimized: "Must advance via curr.prev after swapping and guard 0/1-node cases",
        },
      ],
      preferableReason:
        "Swapping `prev` and `next` in a single pass reverses true node links in `O(1)` auxiliary space without touching node data.",
      tradeoffNote:
        "When `N = 10^6`, avoiding an `O(N)` stack saves megabytes of memory and avoids extra heap/stack churn.",
    },
    takeaways: {
      keyConcept:
        "In a doubly linked list, swapping `curr.prev` and `curr.next` at each node reverses the entire list—just remember to step via `curr = curr.prev` afterward!",
      algorithmicPattern: "In-Place Doubly Linked List Reversal",
      commonMistakes: [
        "Advancing with `curr = curr.next` after swapping `curr.prev` and `curr.next`—which walks backward instead of forward!",
        "Evaluating `last.prev` on a single-node list `[42]` where `last` remained null without an early return guard.",
      ],
      edgeCases: [
        "Empty list (`null`) or single-node list (`[42]`): early return `head` prevents `last.prev` null dereference.",
        "2-node list (`[6, 8]`): after loop, `last` is node 6 and `last.prev` is node 8 (new head).",
      ],
      interviewTips: [
        "Explain why `last.prev` equals the old tail at loop exit: on the final iteration (`curr = oldTail`), `last` saved `oldTail`'s original `prev` (the penultimate node), whose swapped `prev` points right back to `oldTail`.",
        "Always check whether the interviewer forbids mutating `node.data`; pointer swapping handles structural reversal cleanly.",
      ],
      relatedProblemIds: [
        "reverse-a-ll",
        "delete-tail-of-dll",
        "delete-head-of-dll",
      ],
    },
  },
  {
    id: "add-two-numbers-in-ll",
    sequenceNumber: 186,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--logic-building",
    topicTitle: "Logic Building",
    title: "Add two numbers in Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/add-two-numbers-in-ll",
      leetcodeUrl: "https://leetcode.com/problems/add-two-numbers/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/add-two-numbers-linked-lists-reverse-order",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two non-empty singly linked lists `linkedList1` and `linkedList2` representing two non-negative integers with digits stored in reverse order (least significant digit at the head), add the two numbers and return the sum as a new singly linked list in reverse order.",
      inputFormat:
        "Two singly linked list heads `linkedList1` and `linkedList2` where each node stores a single digit (`0 <= data <= 9`) in least-significant-first order.",
      outputFormat:
        "Return the head of a new singly linked list representing the sum in reverse digit order.",
      constraints: [
        "1 <= Number of nodes in each Linked List <= 100",
        "0 <= ListNode.data <= 9",
        "Neither number has leading zeroes unless the number itself is 0",
      ],
      examples: [
        {
          input: "linkedList1 = [5, 4], linkedList2 = [4]",
          output: "[9, 4]",
          explanation: "Lists represent 45 and 4; 45 + 4 = 49, stored in reverse as [9, 4].",
        },
        {
          input: "linkedList1 = [4, 5, 6], linkedList2 = [1, 2, 3]",
          output: "[5, 7, 9]",
          explanation: "Lists represent 654 and 321; 654 + 321 = 975, stored as [5, 7, 9].",
        },
        {
          input: "linkedList1 = [1], linkedList2 = [8, 7]",
          output: "[9, 7]",
          explanation: "1 + 78 = 79, stored in reverse order as [9, 7].",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* addTwoNumbers(ListNode* &linkedList1, ListNode* &linkedList2)` | Java: `public ListNode addTwoNumbers(ListNode l1, ListNode l2)` inside `class Solution` (nodes use `data`, `next`).",
    },
    bruteForce: {
      label: "Digit-Array Extraction, Vector Addition & List Construction",
      intuition: {
        thinking:
          "Notice that a 100-node list represents a 100-digit integer—far too large for 64-bit integer types (`long long` holds at most 19 digits)! Instead of integer conversion, we can extract both lists into digit arrays, perform elementary digit-by-digit addition into a third array, and then build the linked list.",
        coreIdea:
          "Extract digits of `l1` and `l2` into two dynamic arrays `d1` and `d2`, compute `sumDigits` index-by-index while propagating `carry`, and construct the result linked list from `sumDigits`.",
        whyItWorks:
          "Because arrays store arbitrary-length digit sequences without overflow, adding `d1[i] + d2[i] + carry` handles up to 100+ digits accurately before building output nodes.",
      },
      visual: {
        title: "Array Digit Addition Trace on [5, 4] + [4]",
        caption: "Extract d1=[5,4], d2=[4], add digit-wise to [9,4], and build result list.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "9", subLabel: "(5+4+0)%10=9", highlight: true },
            { value: "4", subLabel: "(4+0+0)%10=4", highlight: true },
          ],
        },
        components: [
          { label: "Digit Buffers d1, d2", desc: "Store reversed digits [5, 4] and [4] to avoid 64-bit overflow." },
          { label: "sumDigits + Output LL", desc: "Computes [9, 4] in array before building linked nodes." },
        ],
        walkthroughSteps: [
          "Extract digits of linkedList1 into d1 = [5, 4] and linkedList2 into d2 = [4].",
          "Add index 0: 5 + 4 + 0 = 9 (carry 0); add index 1: 4 + 0 + 0 = 4 -> sumDigits = [9, 4].",
          "Allocate output nodes 9 -> 4 from sumDigits and return the new head.",
        ],
      },
      algorithm: {
        steps: [
          "Copy digits of `l1` into array `d1` and digits of `l2` into array `d2` (using local pointers so caller heads stay intact).",
          "Initialize `i = 0`, `carry = 0`, and empty `sumDigits`.",
          "While `i < d1.size() || i < d2.size() || carry > 0`: add available digits plus `carry`, push `sum % 10`, set `carry = sum / 10`, increment `i`.",
          "Construct and return a new linked list from `sumDigits`.",
        ],
        pseudocode: `function addTwoNumbersBrute(l1, l2):
    d1 = extractDigits(l1)
    d2 = extractDigits(l2)
    sumDigits = []
    i = 0, carry = 0
    while i < length(d1) or i < length(d2) or carry > 0:
        total = carry
        if i < length(d1): total += d1[i]
        if i < length(d2): total += d2[i]
        sumDigits.append(total % 10)
        carry = total / 10
        i += 1
    return buildList(sumDigits)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
#endif

class Solution {
public:
    ListNode* addTwoNumbers(ListNode* &linkedList1, ListNode* &linkedList2) {
        vector<int> d1, d2;
        for (ListNode *p = linkedList1; p != nullptr; p = p->next) d1.push_back(p->data);
        for (ListNode *p = linkedList2; p != nullptr; p = p->next) d2.push_back(p->data);

        vector<int> sumDigits;
        size_t i = 0;
        int carry = 0;
        while (i < d1.size() || i < d2.size() || carry > 0) {
            int total = carry;
            if (i < d1.size()) total += d1[i];
            if (i < d2.size()) total += d2[i];
            sumDigits.push_back(total % 10);
            carry = total / 10;
            ++i;
        }

        ListNode dummy(0);
        ListNode *tail = &dummy;
        for (int dig : sumDigits) {
            tail->next = new ListNode(dig);
            tail = tail->next;
        }
        return dummy.next;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        List<Integer> d1 = new ArrayList<>();
        List<Integer> d2 = new ArrayList<>();
        for (ListNode p = l1; p != null; p = p.next) d1.add(p.data);
        for (ListNode p = l2; p != null; p = p.next) d2.add(p.data);

        List<Integer> sumDigits = new ArrayList<>();
        int i = 0, carry = 0;
        while (i < d1.size() || i < d2.size() || carry > 0) {
            int total = carry;
            if (i < d1.size()) total += d1.get(i);
            if (i < d2.size()) total += d2.get(i);
            sumDigits.add(total % 10);
            carry = total / 10;
            i++;
        }

        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int dig : sumDigits) {
            tail.next = new ListNode(dig);
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Avoids `long` / `long long` integer conversion, which would overflow once lists exceed 19 nodes.",
          "Uses local pointers `p` rather than advancing `linkedList1` / `linkedList2` directly (important because C++ passes them by reference).",
        ],
        equivalenceNote:
          "Both C++ and Java collect digit arrays, perform carry-propagated addition into a sum array, and construct the identical output list.",
      },
      complexity: {
        time: "O(max(N, M))",
        space: "O(max(N, M))",
        timeExplanation:
          "Three linear passes over lengths `N`, `M`, and `max(N, M) + 1` run in `O(max(N, M))` total time.",
        spaceExplanation:
          "Stores `N + M + max(N, M)` integers in auxiliary arrays in addition to the output linked list.",
      },
    },
    optimized: {
      label: "Single-Pass Dummy-Head Carry Simulation",
      intuition: {
        thinking:
          "Because both lists already place the units digit at the head, we can walk `p1` and `p2` in lockstep, compute `total = val1 + val2 + carry`, and append `new ListNode(total % 10)` directly onto our result chain without intermediate arrays!",
        bruteForceBottleneck:
          "Copying digits into intermediate `d1`, `d2`, and `sumDigits` arrays consumes extra `O(N + M)` buffer memory and forces three separate passes.",
        coreIdea:
          "Create a dummy sentinel node `dummy(0)` and `tail = &dummy`. While `p1 != null || p2 != null || carry > 0`, sum available node digits with `carry`, append `new ListNode(total % 10)` to `tail`, update `carry = total / 10`, and advance `p1` and `p2`.",
        eliminatedWork:
          "Eliminates all three intermediate arrays and collapses three passes into a single simultaneous traversal.",
        techniqueUsed: "Dummy-Head Sentinel + Lockstep Carry Addition",
        whyItWorks:
          "The loop condition `p1 != null || p2 != null || carry > 0` automatically handles unequal list lengths (treating finished lists as 0) AND an overflow carry after both lists end (e.g. `99 + 1 = 100`).",
        comparisonWithBruteForce:
          "Cuts extra auxiliary working memory (beyond the required output nodes) from `O(N + M)` down to `O(1)` and merges 3 passes into 1.",
      },
      visual: {
        title: "Single-Pass Carry Simulation on [5, 4] + [4]",
        caption: "Lockstep scan: step 1 adds 5+4+0=9 (carry 0); step 2 adds 4+0+0=4 (carry 0).",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "dummy", subLabel: "sentinel (0)" },
            { value: "9", subLabel: "5+4 -> 9, c=0", highlight: true },
            { value: "4", subLabel: "4+0 -> 4, c=0", highlight: true },
          ],
        },
        components: [
          { label: "Dummy Sentinel", desc: "Simplifies appending the first sum node uniformly without null head checks." },
          { label: "Carry Variable", desc: "Carries total / 10 into the next digit position, including past list ends." },
        ],
        walkthroughSteps: [
          "Initialize dummy(0), tail = dummy, carry = 0, p1 = linkedList1, p2 = linkedList2.",
          "Iteration 1: total = 5 + 4 + 0 = 9 -> append Node(9), carry = 0, advance p1 to 4, p2 to null.",
          "Iteration 2: total = 4 + 0 + 0 = 4 -> append Node(4), carry = 0; loop terminates and returns dummy.next = [9, 4].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize a dummy sentinel node `dummy(0)` and `tail = dummy`, plus `carry = 0`.",
          "Set local traversal pointers `p1 = l1` and `p2 = l2`.",
          "While `p1 != null || p2 != null || carry > 0`: compute `total = carry + (p1 ? p1.data : 0) + (p2 ? p2.data : 0)`.",
          "Advance `p1` and `p2` if non-null, update `carry = total / 10`, append `new ListNode(total % 10)` to `tail.next`, and advance `tail`.",
          "Return `dummy.next`.",
        ],
        pseudocode: `function addTwoNumbers(l1, l2):
    dummy = new ListNode(0)
    tail = dummy
    p1 = l1, p2 = l2
    carry = 0
    while p1 != null or p2 != null or carry > 0:
        total = carry
        if p1 != null:
            total += p1.data
            p1 = p1.next
        if p2 != null:
            total += p2.data
            p2 = p2.next
        carry = total / 10
        tail.next = new ListNode(total % 10)
        tail = tail.next
    return dummy.next`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
#endif

class Solution {
public:
    ListNode* addTwoNumbers(ListNode* &linkedList1, ListNode* &linkedList2) {
        ListNode dummy(0);
        ListNode *tail = &dummy;
        ListNode *p1 = linkedList1;
        ListNode *p2 = linkedList2;
        int carry = 0;

        while (p1 != nullptr || p2 != nullptr || carry > 0) {
            int total = carry;
            if (p1 != nullptr) {
                total += p1->data;
                p1 = p1->next;
            }
            if (p2 != nullptr) {
                total += p2->data;
                p2 = p2->next;
            }
            carry = total / 10;
            tail->next = new ListNode(total % 10);
            tail = tail->next;
        }
        return dummy.next;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        ListNode p1 = l1;
        ListNode p2 = l2;
        int carry = 0;

        while (p1 != null || p2 != null || carry > 0) {
            int total = carry;
            if (p1 != null) {
                total += p1.data;
                p1 = p1.next;
            }
            if (p2 != null) {
                total += p2.data;
                p2 = p2.next;
            }
            carry = total / 10;
            tail.next = new ListNode(total % 10);
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Stack-allocating `ListNode dummy(0)` in C++ avoids heap allocation and potential memory leak of the dummy node.",
          "Using local pointers `p1` and `p2` keeps `linkedList1` and `linkedList2` reference parameters untouched for the caller.",
        ],
        equivalenceNote:
          "Both C++ and Java simulate grade-school digit addition with a dummy head and carry flag in one pass.",
      },
      complexity: {
        time: "O(max(N, M))",
        space: "O(1) auxiliary (O(max(N, M)) output)",
        timeExplanation:
          "Loops `max(N, M) + 1` times at most, executing `O(1)` work per digit.",
        spaceExplanation:
          "Uses only constant scalar/pointer variables beyond the newly constructed output list of length at most `max(N, M) + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Extract digit arrays, add arrays, construct output list",
          optimized: "Single-pass dummy-head carry simulation directly on lists",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(max(N, M))` (3 passes)",
          optimized: "`O(max(N, M))` (1 pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N + M)` extra buffer + output",
          optimized: "`O(1)` auxiliary space + output",
        },
        {
          parameter: "Advantages",
          bruteForce: "Separates digit extraction from arithmetic",
          optimized: "Single pass, minimal memory, avoids array overhead",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates three intermediate arrays",
          optimized: "Must guard C++ reference parameters with local iterators",
        },
      ],
      preferableReason:
        "Single-pass dummy-head simulation eliminates redundant digit arrays and constructs the result list directly in one traversal.",
      tradeoffNote:
        "Both approaches rightly avoid converting the list to a 64-bit integer (`long`), which fails once numbers exceed 19 digits (constraints allow 100 digits).",
    },
    takeaways: {
      keyConcept:
        "Including `carry > 0` in the `while` condition seamlessly handles a final carry-out digit (e.g., `999 + 1 = 1000`) without a post-loop `if (carry)` branch.",
      algorithmicPattern: "Dummy-Head Sentinel + Lockstep Carry Propagation",
      commonMistakes: [
        "Converting linked lists to `int` or `long long`—which overflows when lists have up to 100 digits.",
        "Advancing `linkedList1` directly in C++ when passed as `ListNode* &linkedList1`, accidentally setting the caller's list head to `nullptr`.",
      ],
      edgeCases: [
        "Different lengths (`[5, 4] + [4]` or `[1] + [8, 7]`): null pointer acts as digit `0`.",
        "Carry spillover (`[9, 9, 9] + [1] -> [0, 0, 0, 1]`): `carry > 0` runs one extra iteration.",
      ],
      interviewTips: [
        "Ask if digits are in reverse order (this problem) or forward order (where you would reverse inputs or use stacks first, like `add-one-to-a-number-represented-by-ll`).",
        "State explicitly why dummy-head sentinel nodes simplify edge-case head initialization.",
      ],
      relatedProblemIds: [
        "add-one-to-a-number-represented-by-ll",
        "reverse-a-ll",
        "segregate-odd-and-even-nodes-in-ll",
      ],
    },
  },
  {
    id: "segregate-odd-and-even-nodes-in-ll",
    sequenceNumber: 187,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--logic-building",
    topicTitle: "Logic Building",
    title: "Segregate odd and even nodes in Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/segregate-odd-and-even-nodes-in-ll",
      leetcodeUrl: "https://leetcode.com/problems/odd-even-linked-list/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/segregate-odd-and-even-nodes-in-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list, group all nodes at odd 1-based positions (1st, 3rd, 5th, ...) followed by all nodes at even 1-based positions (2nd, 4th, 6th, ...), preserving the relative ordering within both groups.",
      inputFormat:
        "The `head` pointer/reference of a singly linked list with node fields `data` and `next`.",
      outputFormat:
        "Return the head of the reordered singly linked list.",
      constraints: [
        "0 <= number of nodes in the Linked List <= 10^5",
        "0 <= ListNode.data <= 10^4",
      ],
      examples: [
        {
          input: "linkedList = [1, 2, 3, 4, 5]",
          output: "[1, 3, 5, 2, 4]",
          explanation:
            "Nodes at odd indices (1, 3, 5) come first, followed by nodes at even indices (2, 4).",
        },
        {
          input: "linkedList = [4, 3, 2, 1]",
          output: "[4, 2, 3, 1]",
          explanation:
            "Odd-positioned values (4, 2) precede even-positioned values (3, 1)—grouping is by position, not parity of values.",
        },
        {
          input: "linkedList = [1]",
          output: "[1]",
          explanation: "A single-node list already satisfies odd-then-even grouping.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* oddEvenList(ListNode* &head)` | Java: `public ListNode oddEvenList(ListNode head)` inside `class Solution` (nodes use `data`, `next`).",
    },
    bruteForce: {
      label: "Array Value Collection & Two-Pass Overwrite",
      intuition: {
        thinking:
          "Instead of juggling alternating pointer rewirings in place, we can gather all odd-indexed node values first, gather all even-indexed node values second into an auxiliary array, and overwrite node `data` values sequentially.",
        coreIdea:
          "Walk starting at `head` stepping two nodes at a time to collect odd-position values, then walk starting at `head.next` stepping two nodes at a time to collect even-position values, and finally copy the combined array back into the list.",
        whyItWorks:
          "Stepping `curr.next.next` visits every 1-based odd index in Pass 1 and every 1-based even index in Pass 2 while preserving their original order.",
      },
      visual: {
        title: "Odd-Then-Even Value Buffer on [1, 2, 3, 4, 5]",
        caption: "Collect odd positions [1, 3, 5], then even positions [2, 4], and overwrite nodes.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "pos 1 (odd)", highlight: true },
            { value: "3", subLabel: "pos 3 -> idx 1", highlight: true },
            { value: "5", subLabel: "pos 5 -> idx 2", highlight: true },
            { value: "2", subLabel: "pos 2 -> idx 3" },
            { value: "4", subLabel: "pos 4 -> idx 4" },
          ],
        },
        components: [
          { label: "Array Buffer", desc: "Stores [1, 3, 5] followed by [2, 4] before overwriting." },
          { label: "Node Overwrite Pass", desc: "Copies buffered values back into existing list nodes." },
        ],
        walkthroughSteps: [
          "Odd stride starting at node 1 collects [1, 3, 5].",
          "Even stride starting at node 2 collects [2, 4], forming [1, 3, 5, 2, 4].",
          "Traverse from head overwriting each node's data with the buffer.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, return `head`.",
          "Initialize empty array `vals`. Walk `curr = head` advancing by 2 hops (`curr.next.next`) while `curr != null && curr.next != null`, appending `curr.data` (plus trailing `curr` if `curr != null`).",
          "Repeat starting from `curr = head.next` to append even-positioned values.",
          "Overwrite each node's `data` from `vals[0 .. n - 1]` and return `head`.",
        ],
        pseudocode: `function oddEvenListBrute(head):
    if head == null or head.next == null: return head
    vals = []
    curr = head
    while curr != null:
        vals.append(curr.data)
        curr = curr.next.next if curr.next != null else null
    curr = head.next
    while curr != null:
        vals.append(curr.data)
        curr = curr.next.next if curr.next != null else null
    curr = head
    for val in vals:
        curr.data = val
        curr = curr.next
    return head`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
#endif

class Solution {
public:
    ListNode* oddEvenList(ListNode* &head) {
        if (head == nullptr || head->next == nullptr) return head;

        vector<int> vals;
        for (ListNode *p = head; p != nullptr; p = (p->next != nullptr) ? p->next->next : nullptr) {
            vals.push_back(p->data);
        }
        for (ListNode *p = head->next; p != nullptr; p = (p->next != nullptr) ? p->next->next : nullptr) {
            vals.push_back(p->data);
        }

        ListNode *curr = head;
        for (int v : vals) {
            curr->data = v;
            curr = curr->next;
        }
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode oddEvenList(ListNode head) {
        if (head == null || head.next == null) return head;

        List<Integer> vals = new ArrayList<>();
        for (ListNode p = head; p != null; p = (p.next != null) ? p.next.next : null) {
            vals.add(p.data);
        }
        for (ListNode p = head.next; p != null; p = (p.next != null) ? p.next.next : null) {
            vals.add(p.data);
        }

        ListNode curr = head;
        for (int v : vals) {
            curr.data = v;
            curr = curr.next;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "The ternary `(p.next != null) ? p.next.next : null` cleanly handles odd-length and even-length termination without extra `if (p)` checks after the loop.",
          "Notice this mutates `data` rather than relinking nodes and requires `O(N)` extra storage.",
        ],
        equivalenceNote:
          "Both C++ and Java gather odd-indexed values then even-indexed values into a dynamic array and overwrite list values in place.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Visits `N / 2` odd nodes, `N / 2` even nodes, and `N` nodes during write-back (`O(2N) = O(N)`).",
        spaceExplanation:
          "Stores all `N` integers in `vals` (up to `10^5` elements).",
      },
    },
    optimized: {
      label: "In-Place Dual-Chain Pointer Rewiring",
      intuition: {
        thinking:
          "We can weave two chains simultaneously in a single pass! Keep an `odd` pointer starting at `head`, an `even` pointer at `head.next`, and remember `evenHead = even`. Each step links `odd.next = even.next` and `even.next = odd.next.next`, then attaches `evenHead` at the tail of the odd chain.",
        bruteForceBottleneck:
          "Extracting values into an array uses `O(N)` memory for `10^5` nodes, performs two passes, and alters node payloads instead of rewiring links.",
        coreIdea:
          "Initialize `odd = head`, `even = head.next`, `evenHead = even`. While `even != null && even.next != null`, set `odd.next = even.next; odd = odd.next; even.next = odd.next; even = even.next;`. After the loop, link `odd.next = evenHead` and return `head`.",
        eliminatedWork:
          "Eliminates the `O(N)` buffer array and second pass, reordering nodes structurally in `O(1)` space.",
        techniqueUsed: "Dual-Pointer Interleaved Chain Partitioning",
        whyItWorks:
          "Because `odd` always sits one step behind `even`, `even.next` is the next odd node (`odd` advances to it first), and then the new `odd.next` is the next even node (`even` advances to it second). When `even` or `even.next` becomes null, `odd` is guaranteed to be the last odd node.",
        comparisonWithBruteForce:
          "Keeps `O(N)` runtime in a single pass while dropping auxiliary space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "Dual-Chain Pointer Rewiring on [1, 2, 3, 4, 5]",
        caption: "Odd chain links 1 -> 3 -> 5; even chain links 2 -> 4; then 5.next connects to evenHead (2).",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "head / odd start", highlight: true },
            { value: "3", subLabel: "odd step 1", highlight: true },
            { value: "5", subLabel: "odd tail (-> evenHead)", highlight: true },
            { value: "2", subLabel: "evenHead", highlight: true },
            { value: "4", subLabel: "even tail (-> null)" },
          ],
        },
        components: [
          { label: "odd Pointer", desc: "Builds 1 -> 3 -> 5 and connects 5.next = evenHead (2)." },
          { label: "even & evenHead", desc: "Builds 2 -> 4 -> null while preserving head of even chain (2)." },
        ],
        walkthroughSteps: [
          "Init odd = 1, even = 2, evenHead = 2.",
          "Iter 1: 1.next = 3 (odd = 3); 2.next = 4 (even = 4). Iter 2: 3.next = 5 (odd = 5); 4.next = null (even = null).",
          "Loop ends (even == null); attach odd.next = evenHead (5.next = 2) and return head (1).",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, return `head`.",
          "Initialize `odd = head`, `even = head.next`, and `evenHead = even`.",
          "While `even != null && even.next != null`: set `odd.next = even.next`, advance `odd = odd.next`, set `even.next = odd.next`, and advance `even = even.next`.",
          "Connect the odd chain to the even chain via `odd.next = evenHead`.",
          "Return `head`.",
        ],
        pseudocode: `function oddEvenList(head):
    if head == null or head.next == null:
        return head
    odd = head
    even = head.next
    evenHead = even
    while even != null and even.next != null:
        odd.next = even.next
        odd = odd.next
        even.next = odd.next
        even = even.next
    odd.next = evenHead
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
#endif

class Solution {
public:
    ListNode* oddEvenList(ListNode* &head) {
        if (head == nullptr || head->next == nullptr) return head;

        ListNode *odd = head;
        ListNode *even = head->next;
        ListNode *evenHead = even;

        while (even != nullptr && even->next != nullptr) {
            odd->next = even->next;
            odd = odd->next;
            even->next = odd->next;
            even = even->next;
        }
        // Append the even-index chain after the odd-index tail
        odd->next = evenHead;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode oddEvenList(ListNode head) {
        if (head == null || head.next == null) return head;

        ListNode odd = head;
        ListNode even = head.next;
        ListNode evenHead = even;

        while (even != null && even.next != null) {
            odd.next = even.next;
            odd = odd.next;
            even.next = odd.next;
            even = even.next;
        }
        // Attach even-indexed chain onto odd tail
        odd.next = evenHead;
        return head;
    }
}`,
        lineByLineNotes: [
          "Updating `odd` before `even` ensures `odd->next` always exists as the next even node (or `nullptr` at an odd-length tail), so `even->next = odd->next` terminates the even chain properly without creating a cycle.",
          "Checking `even != nullptr && even->next != nullptr` handles both even-length (`even->next == nullptr`) and odd-length (`even == nullptr`) termination.",
        ],
        equivalenceNote:
          "Both C++ and Java weave `odd` and `even` pointers in lockstep and splice `odd.next = evenHead` in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Advances `odd` and `even` across the `N` nodes in one linear scan.",
        spaceExplanation:
          "Uses only three constant pointer variables (`odd`, `even`, `evenHead`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Collect odd/even values into array and overwrite list",
          optimized: "Rewire odd and even chains simultaneously in place",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (two passes)",
          optimized: "`O(N)` (single pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple index stride logic without link splicing",
          optimized: "Preserves node identities, single pass, O(1) space",
        },
        {
          parameter: "Limitations",
          bruteForce: "Mutates data fields and allocates O(N) auxiliary memory",
          optimized: "Loop termination and order of odd/even steps must be exact",
        },
      ],
      preferableReason:
        "Dual-chain pointer rewiring keeps node objects intact, performs a single traversal, and eliminates the `O(N)` auxiliary buffer.",
      tradeoffNote:
        "Rewiring `odd.next = even.next` followed by `even.next = odd.next` ensures the even tail's `next` cleanly becomes null on odd-length inputs, preventing accidental cycles.",
    },
    takeaways: {
      keyConcept:
        "Grouping is by 1-based node position (odd indices before even indices), NOT by node value parity—relinking `odd` and `even` simultaneously solves it in `O(N)` time and `O(1)` space.",
      algorithmicPattern: "Dual-Chain In-Place Partitioning",
      commonMistakes: [
        "Partitioning by `node.data % 2` instead of 1-based index parity (Example 2 `[4, 3, 2, 1]` yields `[4, 2, 3, 1]`).",
        "Saving `evenHead` AFTER advancing `even` or forgetting to guard `head == null || head.next == null`.",
      ],
      edgeCases: [
        "Empty list (`null`) and 1-node list (`[1]`): returned immediately without touching `head.next`.",
        "2-node list (`[1, 2]`): `even.next == null`, loop skips, `1.next = 2` returns `[1, 2]` cleanly.",
      ],
      interviewTips: [
        "Trace both an odd-length list (5 nodes) and an even-length list (4 nodes) to prove `even.next` is null at exit in both cases (no cycle!).",
        "Point out that `odd->next = even->next` works smoothly because `even` is always one step ahead of `odd`.",
      ],
      relatedProblemIds: [
        "sort-a-ll-of-0's-1's-and-2's",
        "reverse-a-ll",
        "remove-nth-node-from-the-back-of-the-ll",
      ],
    },
  },
  {
    id: "sort-a-ll-of-0's-1's-and-2's",
    sequenceNumber: 188,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--logic-building",
    topicTitle: "Logic Building",
    title: "Sort a Linked List of 0's 1's and 2's",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Frequency Counting"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/sort-a-ll-of-0's-1's-and-2's",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/sort-linked-list-0s-1s-2s-changing-links",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list whose nodes contain only values `0`, `1`, or `2`, sort the linked list in non-decreasing order by changing the links between existing nodes in-place without allocating new list nodes.",
      inputFormat:
        "The `head` pointer/reference of a singly linked list with values in `{0, 1, 2}`.",
      outputFormat:
        "Return the head of the sorted singly linked list.",
      constraints: [
        "0 <= number of nodes in the Linked List <= 10^5",
        "0 <= ListNode.data <= 2",
      ],
      examples: [
        {
          input: "linkedList = [1, 0, 2, 0, 1]",
          output: "[0, 0, 1, 1, 2]",
          explanation: "All 0s precede all 1s, which precede all 2s.",
        },
        {
          input: "linkedList = [1, 1, 1, 0]",
          output: "[0, 1, 1, 1]",
          explanation: "The single 0 moves ahead of the three 1s.",
        },
        {
          input: "linkedList = [2, 2, 1, 2]",
          output: "[1, 2, 2, 2]",
          explanation: "Node 1 precedes the three 2s.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* sortList(ListNode* &head)` | Java: `public ListNode sortList(ListNode head)` inside `class Solution` (nodes use `data`, `next`).",
    },
    bruteForce: {
      label: "Array Extraction, Comparison Sort & Value Overwrite",
      intuition: {
        thinking:
          "The most general brute-force way to sort any linked list without thinking about restricted value ranges or link manipulation is to copy all values into an array, sort the array, and write the sorted values back into the list.",
        coreIdea:
          "Extract every node's `data` into a dynamic array `vals`, run a standard `O(N log N)` sort on `vals`, and overwrite the linked list node values in order.",
        whyItWorks:
          "Sorting the extracted array guarantees non-decreasing order regardless of value distribution, though it ignores the `[0, 1, 2]` constraint and mutates values rather than relinking nodes.",
      },
      visual: {
        title: "Array Sort & Overwrite Trace on [1, 0, 2, 0, 1]",
        caption: "Copy [1, 0, 2, 0, 1], sort to [0, 0, 1, 1, 2], and overwrite list values.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "0", subLabel: "sorted[0] (was 1)", highlight: true },
            { value: "0", subLabel: "sorted[1] (was 0)" },
            { value: "1", subLabel: "sorted[2] (was 2)", highlight: true },
            { value: "1", subLabel: "sorted[3] (was 0)" },
            { value: "2", subLabel: "sorted[4] (was 1)", highlight: true },
          ],
        },
        components: [
          { label: "Array vals", desc: "Holds extracted values and gets sorted in O(N log N)." },
          { label: "Overwrite Pass", desc: "Copies sorted elements back into original nodes." },
        ],
        walkthroughSteps: [
          "Collect [1, 0, 2, 0, 1] into array vals.",
          "Sort vals in ascending order -> [0, 0, 1, 1, 2].",
          "Traverse from head overwriting node.data values and return head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, return `head`.",
          "Traverse the list and append each `curr.data` to `vals`.",
          "Sort `vals` in non-decreasing order.",
          "Traverse from `head` again, writing `vals[i]` into each node's `data`, and return `head`.",
        ],
        pseudocode: `function sortListBrute(head):
    if head == null or head.next == null: return head
    vals = []
    for curr = head; curr != null; curr = curr.next:
        vals.append(curr.data)
    sort(vals)
    curr = head
    for v in vals:
        curr.data = v
        curr = curr.next
    return head`,
      },
      code: {
        cpp: `#include <vector>
#include <algorithm>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
#endif

class Solution {
public:
    ListNode* sortList(ListNode* &head) {
        if (head == nullptr || head->next == nullptr) return head;

        vector<int> vals;
        for (ListNode *curr = head; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->data);
        }
        sort(vals.begin(), vals.end());

        ListNode *curr = head;
        for (int v : vals) {
            curr->data = v;
            curr = curr->next;
        }
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;

        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }
        Collections.sort(vals);

        ListNode curr = head;
        for (int v : vals) {
            curr.data = v;
            curr = curr.next;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Uses `O(N log N)` general comparison sorting and `O(N)` auxiliary array space.",
          "Overwrites node `data` values rather than relinking node pointers as requested by the problem.",
        ],
        equivalenceNote:
          "Both C++ (`std::sort`) and Java (`Collections.sort`) sort the extracted integer buffer and overwrite node values.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Sorting `N` integers takes `O(N log N)` time, dominating the two `O(N)` traversal passes.",
        spaceExplanation:
          "Stores `N` values in an auxiliary array plus sorting scratch space.",
      },
    },
    optimized: {
      label: "Single-Pass Three-Chain Pointer Partitioning",
      intuition: {
        thinking:
          "Since every node contains only `0`, `1`, or `2`, we can partition the existing nodes directly into three separate sub-chains (a `0`-chain, `1`-chain, and `2`-chain) using head/tail pointer pairs—without allocating even a single new `ListNode`—and then stitch the non-empty chains together!",
        bruteForceBottleneck:
          "Sorting an auxiliary array takes `O(N log N)` time and `O(N)` space while mutating `data` instead of changing links.",
        coreIdea:
          "Maintain `(zH, zT)`, `(oH, oT)`, and `(tH, tT)` head/tail pairs initialized to null. Detach each node (`nxt = curr.next; curr.next = null`), append it to the bucket matching `curr.data`, and finally connect `0`-tail -> `1`-head (or `2`-head if no `1`s exist) and `1`-tail -> `2`-head.",
        eliminatedWork:
          "Eliminates sorting, auxiliary arrays, frequency-counting extra passes, AND any dummy-node allocations.",
        techniqueUsed: "Zero-Allocation Three-Way Link Partitioning",
        whyItWorks:
          "Clearing `curr.next = null` as each node moves into its bucket prevents stale links or accidental cycles, and stitching `(oT -> tH)` then `(zT -> (oH ? oH : tH))` works correctly for all 8 combinations of empty/non-empty buckets.",
        comparisonWithBruteForce:
          "Improves time from `O(N log N)` to `O(N)` single-pass, eliminates `O(N)` auxiliary memory (`O(1)`), and genuinely sorts by relinking nodes without creating any new nodes.",
      },
      visual: {
        title: "Three-Chain Link Partitioning on [1, 0, 2, 0, 1]",
        caption: "Partition into 0-chain [0->0], 1-chain [1->1], 2-chain [2], then link 0->0->1->1->2.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "0", subLabel: "zH", highlight: true },
            { value: "0", subLabel: "zT (-> oH)", highlight: true },
            { value: "1", subLabel: "oH", highlight: true },
            { value: "1", subLabel: "oT (-> tH)" },
            { value: "2", subLabel: "tH / tT (-> null)" },
          ],
        },
        components: [
          { label: "0/1/2 Tail Pointers", desc: "zT, oT, tT append matching nodes in O(1) while preserving relative order." },
          { label: "Concatenation Stitch", desc: "Links oT.next = tH (if oT != null), then zT.next = (oH != null ? oH : tH)." },
        ],
        walkthroughSteps: [
          "Walk curr through [1, 0, 2, 0, 1], detaching curr.next = null and appending to z, o, or t bucket.",
          "Buckets become: z=[0->0], o=[1->1], t=[2].",
          "Link oT.next = tH, set afterZero = oH, link zT.next = afterZero, update head = zH.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, return `head`.",
          "Initialize six pointers `zH = zT = oH = oT = tH = tT = null`.",
          "Iterate `curr = head`: save `nxt = curr.next`, set `curr.next = null`, and append `curr` to the `0`, `1`, or `2` chain via its head/tail pair.",
          "Connect chains cleanly: if `oT != null`, set `oT.next = tH`; let `afterZero = (oH != null) ? oH : tH`; if `zT != null`, set `zT.next = afterZero`.",
          "Set `head = (zH != null) ? zH : afterZero` and return `head`.",
        ],
        pseudocode: `function sortList(head):
    if head == null or head.next == null: return head
    zH = zT = oH = oT = tH = tT = null
    curr = head
    while curr != null:
        nxt = curr.next
        curr.next = null
        if curr.data == 0:
            append(zH, zT, curr)
        else if curr.data == 1:
            append(oH, oT, curr)
        else:
            append(tH, tT, curr)
        curr = nxt
    if oT != null: oT.next = tH
    afterZero = oH if oH != null else tH
    if zT != null: zT.next = afterZero
    head = zH if zH != null else afterZero
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
#endif

class Solution {
public:
    ListNode* sortList(ListNode* &head) {
        if (head == nullptr || head->next == nullptr) return head;

        ListNode *zH = nullptr, *zT = nullptr;
        ListNode *oH = nullptr, *oT = nullptr;
        ListNode *tH = nullptr, *tT = nullptr;

        ListNode *curr = head;
        while (curr != nullptr) {
            ListNode *nxt = curr->next;
            curr->next = nullptr;
            if (curr->data == 0) {
                if (zH == nullptr) zH = zT = curr;
                else { zT->next = curr; zT = curr; }
            } else if (curr->data == 1) {
                if (oH == nullptr) oH = oT = curr;
                else { oT->next = curr; oT = curr; }
            } else {
                if (tH == nullptr) tH = tT = curr;
                else { tT->next = curr; tT = curr; }
            }
            curr = nxt;
        }

        // Stitch 0-chain -> 1-chain -> 2-chain safely even if buckets are empty
        if (oT != nullptr) oT->next = tH;
        ListNode *afterZero = (oH != nullptr) ? oH : tH;
        if (zT != nullptr) zT->next = afterZero;

        head = (zH != nullptr) ? zH : afterZero;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;

        ListNode zH = null, zT = null;
        ListNode oH = null, oT = null;
        ListNode tH = null, tT = null;

        ListNode curr = head;
        while (curr != null) {
            ListNode nxt = curr.next;
            curr.next = null;
            if (curr.data == 0) {
                if (zH == null) { zH = zT = curr; }
                else { zT.next = curr; zT = curr; }
            } else if (curr.data == 1) {
                if (oH == null) { oH = oT = curr; }
                else { oT.next = curr; oT = curr; }
            } else {
                if (tH == null) { tH = tT = curr; }
                else { tT.next = curr; tT = curr; }
            }
            curr = nxt;
        }

        // Stitch 0-chain -> 1-chain -> 2-chain handling any empty bucket
        if (oT != null) oT.next = tH;
        ListNode afterZero = (oH != null) ? oH : tH;
        if (zT != null) zT.next = afterZero;

        return (zH != null) ? zH : afterZero;
    }
}`,
        lineByLineNotes: [
          "Detaching `curr.next = null` inside the partition loop prevents any tail node from keeping a stale pointer back into another bucket (which would create a cycle).",
          "Using six head/tail pointers avoids creating even dummy sentinel nodes, strictly satisfying 'without creating new nodes', and handles empty `0` or `1` or `2` buckets cleanly.",
        ],
        equivalenceNote:
          "Both C++ and Java partition nodes into `0`, `1`, and `2` chains in one pass and concatenate non-empty chains in `O(1)` space; C++ also updates the `head` reference parameter.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Each node is visited and relinked once in a single linear pass, followed by `O(1)` chain stitching.",
        spaceExplanation:
          "Uses only six fixed pointer variables with zero new `ListNode` allocations.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Extract to array, comparison sort, overwrite node data",
          optimized: "Single-pass 3-chain pointer partitioning (0s, 1s, 2s)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N log N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Works for arbitrary integer ranges without link manipulation",
          optimized: "Optimal linear time, O(1) space, zero new nodes, stable order",
        },
        {
          parameter: "Limitations",
          bruteForce: "Modifies node values and violates in-place link requirement",
          optimized: "Relies on keys belonging to small fixed domain {0, 1, 2}",
        },
      ],
      preferableReason:
        "Three-chain pointer partitioning sorts in a single `O(N)` pass with `O(1)` space, creates zero new nodes, and preserves stability within equal-value groups.",
      tradeoffNote:
        "A two-pass frequency-counting solution (`cnt0`, `cnt1`, `cnt2` followed by overwriting `data`) also achieves `O(N)` time and `O(1)` space, but alters node values rather than changing node links as required.",
    },
    takeaways: {
      keyConcept:
        "Partitioning into three buckets (`0`, `1`, `2`) via head/tail pointers achieves stable, single-pass `O(N)` sorting by links alone with `O(1)` auxiliary space.",
      algorithmicPattern: "Dutch National Flag / Multi-Chain Linked List Partitioning",
      commonMistakes: [
        "Forgetting to set `curr.next = null` when moving nodes into buckets—if `2` comes before `0`, `2.next` could still point back to `0`, forming a cycle!",
        "Linking `zT.next = oH` directly when the `1`-bucket is empty (`oH == null`), which drops the entire `2`-chain!",
      ],
      edgeCases: [
        "Missing `1`s (`[2, 0, 2, 0]`): `afterZero` resolves to `tH`, linking `0`s directly to `2`s.",
        "All identical elements (`[2, 2, 2]`), single node (`[1]`), or empty list (`null`).",
      ],
      interviewTips: [
        "Highlight why dummy sentinel nodes vs six head/tail pointers compare cleanly—six pointers create literally zero new `ListNode` objects.",
        "Also point out that the pointer-partitioning approach is stable (nodes with equal keys keep their original relative order), unlike value replacement.",
      ],
      relatedProblemIds: [
        "segregate-odd-and-even-nodes-in-ll",
        "reverse-a-ll",
        "add-two-numbers-in-ll",
      ],
    },
  },
  {
    id: "remove-nth-node-from-the-back-of-the-ll",
    sequenceNumber: 189,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--logic-building",
    topicTitle: "Logic Building",
    title: "Remove Nth node from the back of the LL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/remove-nth-node-from-the-back-of-the-ll",
      leetcodeUrl: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/remove-the-nth-node-from-the-end-of-a-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list and an integer `n` (`1 <= n <= length`), remove the `n`-th node from the end of the list and return the head of the modified list.",
      inputFormat:
        "The `head` pointer/reference of a singly linked list (`val`, `next`) and an integer `n` representing the 1-based offset from the tail.",
      outputFormat:
        "Return the head of the singly linked list with the `n`-th node from the end removed.",
      constraints: [
        "1 <= number of nodes in the Linked List <= 10^5",
        "0 <= ListNode.val <= 10^4",
        "1 <= n <= number of nodes in the Linked List",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 4, 5], n = 2",
          output: "[1, 2, 3, 5]",
          explanation: "The 2nd node from the back is 4; bypassing it leaves [1, 2, 3, 5].",
        },
        {
          input: "head = [5, 4, 3, 2, 1], n = 5",
          output: "[4, 3, 2, 1]",
          explanation:
            "When n equals the list length (5), the 5th node from the back is the head (5), so head shifts to 4.",
        },
        {
          input: "head = [9, 8, 7], n = 1",
          output: "[9, 8]",
          explanation: "The 1st node from the back is the tail (7), which is removed.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* removeNthFromEnd(ListNode* head, int n)` | Java: `public ListNode removeNthFromEnd(ListNode head, int n)` inside `class Solution` (nodes use `val`, `next`).",
    },
    bruteForce: {
      label: "Two-Pass Length Count & Predecessor Offset",
      intuition: {
        thinking:
          "Removing the `n`-th node from the back is identical to removing the `(len - n + 1)`-th node from the front—if only we knew the total length `len` first!",
        coreIdea:
          "Pass 1 traverses the list to compute `len`. If `n == len`, remove `head` and return `head.next`. Otherwise walk `len - n - 1` hops from `head` to reach the predecessor of the target node and unlink `curr.next`.",
        whyItWorks:
          "Converting a backward offset `n` into forward offset `len - n` uniquely identifies the node right before the deletion target (`len - n - 1` steps from `head`).",
      },
      visual: {
        title: "Two-Pass Length Offset on [1, 2, 3, 4, 5], n = 2",
        caption: "Pass 1 computes len = 5; Pass 2 walks len - n - 1 = 2 steps to node 3 and skips 4.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "idx 0" },
            { value: "2", subLabel: "idx 1" },
            { value: "3", subLabel: "predecessor (idx 2)", highlight: true },
            { value: "4", subLabel: "deleted (5-2=3)", highlight: true },
            { value: "5", subLabel: "idx 4" },
          ],
        },
        components: [
          { label: "Pass 1 Counter", desc: "Counts len = 5 nodes across the entire chain." },
          { label: "Pass 2 Predecessor", desc: "Stops at step len - n - 1 = 2 (node 3) to unlink node 4." },
        ],
        walkthroughSteps: [
          "Pass 1: Count len = 5 nodes.",
          "Since n (2) != len (5), walk len - n - 1 = 2 hops from node 1 -> 2 -> 3.",
          "Unlink target node 4 by setting 3.next = 4.next (5), delete 4, return head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || n <= 0`, return `head`.",
          "Pass 1: walk `curr = head` counting total nodes `len`.",
          "If `n == len`, save `newHead = head.next`, delete `head` (in C++), and return `newHead`.",
          "If `n > len`, return `head`.",
          "Pass 2: walk `curr = head` for `len - n - 1` steps, unlink `target = curr.next` via `curr.next = target.next`, delete `target`, and return `head`.",
        ],
        pseudocode: `function removeNthFromEndBrute(head, n):
    if head == null or n <= 0: return head
    len = 0
    for curr = head; curr != null; curr = curr.next:
        len += 1
    if n > len: return head
    if n == len:
        newHead = head.next
        free(head)
        return newHead
    curr = head
    for step from 1 to len - n - 1:
        curr = curr.next
    target = curr.next
    curr.next = target.next
    free(target)
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        if (head == nullptr || n <= 0) return head;

        int len = 0;
        for (ListNode *curr = head; curr != nullptr; curr = curr->next) {
            ++len;
        }
        if (n > len) return head;

        if (n == len) {
            ListNode *newHead = head->next;
            delete head;
            return newHead;
        }

        ListNode *curr = head;
        for (int i = 0; i < len - n - 1; ++i) {
            curr = curr->next;
        }
        ListNode *target = curr->next;
        curr->next = target->next;
        delete target;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        if (head == null || n <= 0) return head;

        int len = 0;
        for (ListNode curr = head; curr != null; curr = curr.next) {
            len++;
        }
        if (n > len) return head;

        if (n == len) {
            return head.next;
        }

        ListNode curr = head;
        for (int i = 0; i < len - n - 1; i++) {
            curr = curr.next;
        }
        curr.next = curr.next.next;
        return head;
    }
}`,
        lineByLineNotes: [
          "The `n == len` branch explicitly handles head deletion (e.g., `[5, 4, 3, 2, 1], n = 5`) cleanly.",
          "Requires up to `2N - n` node visits across two passes.",
        ],
        equivalenceNote:
          "Both C++ and Java count total length in Pass 1 and step `len - n - 1` hops in Pass 2 to unlink the target node.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Pass 1 traverses `N` nodes and Pass 2 traverses up to `N - n` nodes (`O(2N) = O(N)`).",
        spaceExplanation:
          "Uses only scalar counter `len` and pointer `curr`.",
      },
    },
    optimized: {
      label: "Single-Pass Fixed-Gap Fast & Slow Pointers",
      intuition: {
        thinking:
          "Instead of counting the length first, create a fixed gap of `n` nodes between `fast` and `slow`! Once `fast` is `n` steps ahead of `slow`, sliding both together until `fast` lands on the last node automatically lands `slow` right before the `n`-th node from the end.",
        bruteForceBottleneck:
          "The two-pass algorithm reads the first `len - n` nodes twice just to compute `len` before starting the second walk.",
        coreIdea:
          "Advance `fast` `n` steps from `head`. If `fast == null`, `n` equals the list length so the head itself is removed (`return head.next`). Otherwise start `slow = head` and advance `slow` and `fast` together until `fast.next == null`; then delete `slow.next`.",
        eliminatedWork:
          "Eliminates the entire first pass (`len` computation), completing deletion in one simultaneous traversal.",
        techniqueUsed: "Fixed-Gap Two Pointers (Window of Width n)",
        whyItWorks:
          "Maintaining `distance(slow, fast) == n` means when `fast` sits at the tail (1st node from the end), `slow` sits at the `(n + 1)`-th node from the end—the exact predecessor of the `n`-th node from the end!",
        comparisonWithBruteForce:
          "Cuts node visits from up to `2N` down to strictly `N` (single pass) while keeping `O(1)` space.",
      },
      visual: {
        title: "Fixed-Gap Two-Pointer Trace on [1, 2, 3, 4, 5], n = 2",
        caption: "Give fast a 2-step head start (at 3), then slide together until fast reaches 5 and slow reaches 3.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "slow start" },
            { value: "2", subLabel: "" },
            { value: "3", subLabel: "slow stop (gap=2)", highlight: true },
            { value: "4", subLabel: "target (slow.next)", highlight: true },
            { value: "5", subLabel: "fast stop (tail)", highlight: true },
          ],
        },
        components: [
          { label: "fast Pointer", desc: "Advances n=2 steps ahead first, then walks to tail node 5." },
          { label: "slow Pointer", desc: "Starts at head and stops at node 3 (predecessor of 4) when fast.next == null." },
        ],
        walkthroughSteps: [
          "Advance fast by n = 2 hops: 1 -> 2 -> 3 (if fast hits null, n == len so delete head).",
          "Advance (slow, fast) together: (1, 3) -> (2, 4) -> (3, 5). Stop because fast.next == null.",
          "Unlink slow.next (node 4): set 3.next = 5, delete 4, return head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || n <= 0`, return `head`.",
          "Initialize `fast = head`. Advance `fast` `n` times (`if fast == null` mid-loop, return `head` as `n > len`).",
          "If `fast == null` right after `n` steps, then `n == length`: save `newHead = head.next`, delete `head` (in C++), and return `newHead`.",
          "Initialize `slow = head`. While `fast.next != null`, advance `slow = slow.next` and `fast = fast.next`.",
          "Remove `target = slow.next` by setting `slow.next = target.next`, delete `target` (in C++), and return `head`.",
        ],
        pseudocode: `function removeNthFromEnd(head, n):
    if head == null or n <= 0: return head
    fast = head
    for i from 1 to n:
        if fast == null: return head
        fast = fast.next
    if fast == null:
        newHead = head.next
        free(head)
        return newHead
    slow = head
    while fast.next != null:
        slow = slow.next
        fast = fast.next
    target = slow.next
    slow.next = target.next
    free(target)
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        if (head == nullptr || n <= 0) return head;

        ListNode *fast = head;
        for (int i = 0; i < n; ++i) {
            if (fast == nullptr) return head;
            fast = fast->next;
        }

        // If fast reached nullptr after n hops, n equals list length -> delete head
        if (fast == nullptr) {
            ListNode *newHead = head->next;
            delete head;
            return newHead;
        }

        ListNode *slow = head;
        while (fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next;
        }

        ListNode *target = slow->next;
        slow->next = target->next;
        delete target;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        if (head == null || n <= 0) return head;

        ListNode fast = head;
        for (int i = 0; i < n; i++) {
            if (fast == null) return head;
            fast = fast.next;
        }

        // fast == null means n equals list length, so remove the head node
        if (fast == null) {
            return head.next;
        }

        ListNode slow = head;
        while (fast.next != null) {
            slow = slow.next;
            fast = fast.next;
        }

        slow.next = slow.next.next;
        return head;
    }
}`,
        lineByLineNotes: [
          "Checking `if (fast == nullptr)` right after the `n`-step loop avoids needing a heap-allocated dummy node while still handling `n == length` cleanly.",
          "Looping while `fast->next != nullptr` (instead of `fast != nullptr`) stops `slow` at the predecessor of the deleted node rather than on the deleted node itself.",
        ],
        equivalenceNote:
          "Both C++ and Java create an `n`-node offset between `fast` and `slow` and handle head deletion (`fast == null`) identically in one pass.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Each node is traversed at most once by `fast`, taking strictly single-pass `O(N)` time.",
        spaceExplanation:
          "Uses only two pointer variables (`slow`, `fast`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two-pass length count then walk len - n - 1",
          optimized: "Single-pass two pointers separated by gap n",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (two passes)",
          optimized: "`O(N)` (single pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple index arithmetic once length is known",
          optimized: "True single pass; optimal pointer-cache locality",
        },
        {
          parameter: "Limitations",
          bruteForce: "Reads list nodes twice across two traversals",
          optimized: "Requires checking fast == null when n == length (or using dummy)",
        },
      ],
      preferableReason:
        "The fixed-gap two-pointer approach fulfills the classic single-pass interview constraint while keeping `O(1)` space.",
      tradeoffNote:
        "Using a dummy sentinel (`dummy.next = head`) and advancing `fast` `n + 1` steps merges the `n == length` case into the general `while (fast != null)` loop if you prefer fewer branches.",
    },
    takeaways: {
      keyConcept:
        "Maintaining a fixed distance of `n` nodes between `fast` and `slow` turns a backward position query into a single forward pass.",
      algorithmicPattern: "Fixed-Gap Two Pointers (Windowed Linked List Scan)",
      commonMistakes: [
        "Crashing when `n == length` (removing the head node, as in Example 2 `[5, 4, 3, 2, 1], n = 5`) because `fast` becomes `null` right after the `n`-step advance.",
        "Advancing until `fast == null` instead of `fast.next == null`, which stops `slow` ON the node to delete instead of its predecessor.",
      ],
      edgeCases: [
        "Head removal (`n == length`): `fast == null` after `n` steps -> return `head.next`.",
        "Single-node list (`[42], n = 1`): `fast` becomes null after 1 step -> returns `null`.",
      ],
      interviewTips: [
        "Proactively mention the `n == length` edge case before coding; interviewers frequently check `[1], n = 1` and `[1, 2], n = 2`.",
        "Notice `ListNode` switches from `data` to `val` in this topic—always check starter definitions!",
      ],
      relatedProblemIds: [
        "delete-the-middle-node-in-ll",
        "find-middle-of-linked-list",
        "delete-kth-element-of-dll",
      ],
    },
  },
  {
    id: "reverse-a-ll",
    sequenceNumber: 190,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--logic-building",
    topicTitle: "Logic Building",
    title: "Reverse a LL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["In-place Reversal"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/reverse-a-ll",
      leetcodeUrl: "https://leetcode.com/problems/reverse-linked-list/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/reverse-a-singly-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list, reverse the direction of the list and return the head of the reversed linked list.",
      inputFormat:
        "The `head` pointer/reference of a singly linked list (`val`, `next`).",
      outputFormat:
        "Return the head of the reversed singly linked list.",
      constraints: [
        "0 <= number of nodes in the Linked List <= 10^5",
        "0 <= ListNode.val <= 10^4",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 4, 5]",
          output: "[5, 4, 3, 2, 1]",
          explanation: "Reversing every next pointer turns 1->2->3->4->5 into 5->4->3->2->1.",
        },
        {
          input: "head = [6, 8]",
          output: "[8, 6]",
          explanation: "Node 8 points to 6 and 6 points to null.",
        },
        {
          input: "head = [1]",
          output: "[1]",
          explanation: "A single-node list is unchanged when reversed.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* reverseList(ListNode* head)` | Java: `public ListNode reverseList(ListNode head)` inside `class Solution` (nodes use `val`, `next`).",
    },
    bruteForce: {
      label: "Two-Pass Stack Data Reversal",
      intuition: {
        thinking:
          "Since a singly linked list has no `prev` pointer, a stack provides an easy way to remember values in reverse order without rewriting `next` links.",
        coreIdea:
          "Pass 1 pushes every node's `val` onto a stack; Pass 2 walks from `head` again, popping values back into `curr.val`.",
        whyItWorks:
          "A stack's LIFO property reverses any linear sequence, leaving node links intact while reversing the list's stored values.",
      },
      visual: {
        title: "Stack Data Reversal on [1, 2, 3, 4, 5]",
        caption: "Push [1, 2, 3, 4, 5] onto stack, then pop [5, 4, 3, 2, 1] into nodes.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "5", subLabel: "popped 1st (was 1)", highlight: true },
            { value: "4", subLabel: "popped 2nd (was 2)" },
            { value: "3", subLabel: "popped 3rd (was 3)" },
            { value: "2", subLabel: "popped 4th (was 4)" },
            { value: "1", subLabel: "popped 5th (was 5)", highlight: true },
          ],
        },
        components: [
          { label: "LIFO Stack", desc: "Temporarily holds all N node integers in reverse order." },
          { label: "Value Overwrite Pass", desc: "Writes popped integers back into the existing chain." },
        ],
        walkthroughSteps: [
          "Pass 1: Traverse 1 -> 2 -> 3 -> 4 -> 5 pushing each val onto stack.",
          "Pass 2: Traverse from head again, popping 5, 4, 3, 2, 1 into curr.val.",
          "Return head (now holding [5, 4, 3, 2, 1]).",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, return `head`.",
          "Initialize stack `st`.",
          "Pass 1: push `curr.val` for every node from `head` to null.",
          "Pass 2: reset `curr = head`; pop top into `curr.val` and advance `curr`.",
          "Return `head`.",
        ],
        pseudocode: `function reverseListBrute(head):
    if head == null or head.next == null: return head
    st = empty stack
    curr = head
    while curr != null:
        st.push(curr.val)
        curr = curr.next
    curr = head
    while curr != null:
        curr.val = st.pop()
        curr = curr.next
    return head`,
      },
      code: {
        cpp: `#include <stack>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        if (head == nullptr || head->next == nullptr) return head;

        stack<int> st;
        for (ListNode *curr = head; curr != nullptr; curr = curr->next) {
            st.push(curr->val);
        }
        for (ListNode *curr = head; curr != nullptr; curr = curr->next) {
            curr->val = st.top();
            st.pop();
        }
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode reverseList(ListNode head) {
        if (head == null || head.next == null) return head;

        Deque<Integer> st = new ArrayDeque<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            st.push(curr.val);
        }
        for (ListNode curr = head; curr != null; curr = curr.next) {
            curr.val = st.pop();
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Leaves node pointers unchanged while swapping values via an auxiliary LIFO stack.",
          "Fails constraints where pointer identities must reverse or auxiliary memory must be `O(1)`.",
        ],
        equivalenceNote:
          "Both C++ and Java push all node values onto a stack and pop them back sequentially across two passes.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Performs two full `N`-node traversals (`O(2N) = O(N)`).",
        spaceExplanation:
          "Stores `N` values on the stack (`N <= 10^5`).",
      },
    },
    optimized: {
      label: "Iterative Three-Pointer In-Place Link Reversal",
      intuition: {
        thinking:
          "To flip `curr.next` to point backward to `prev` without losing the rest of the forward chain, simply save `front = curr.next` first, flip `curr.next = prev`, and slide `(prev, curr)` one step forward.",
        bruteForceBottleneck:
          "Using an explicit stack allocates `O(N)` auxiliary memory, walks the list twice, and mutates values instead of true pointers.",
        coreIdea:
          "Maintain `prev = null` and `curr = head`. In each iteration: save `front = curr.next`, redirect `curr.next = prev`, set `prev = curr`, and advance `curr = front`. When `curr` becomes null, `prev` is the new head.",
        eliminatedWork:
          "Eliminates the `O(N)` stack and second traversal pass, reversing pointers structurally in one pass.",
        techniqueUsed: "Three-Pointer Iterative Reversal (`prev`, `curr`, `front`)",
        whyItWorks:
          "Invariant: at the start of every step, `prev` points to the already-reversed prefix and `curr` points to the untouched suffix. Saving `front` before overwriting `curr.next` preserves access to the remaining suffix.",
        comparisonWithBruteForce:
          "Reduces passes from 2 to 1, cuts auxiliary memory from `O(N)` to `O(1)`, and reverses actual node references.",
      },
      visual: {
        title: "Iterative Three-Pointer Reversal on [1, 2, 3, 4, 5]",
        caption: "Each node redirects next backward to prev while front preserves the remaining suffix.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "5", subLabel: "prev at end (new head)", highlight: true },
            { value: "4", subLabel: "-> 3" },
            { value: "3", subLabel: "-> 2" },
            { value: "2", subLabel: "-> 1" },
            { value: "1", subLabel: "old head (-> null)", highlight: true },
          ],
        },
        components: [
          { label: "prev Pointer", desc: "Tracks the reversed prefix head; returned as the new head when curr == null." },
          { label: "curr & front", desc: "front = curr.next preserves suffix before curr.next = prev flips the arrow." },
        ],
        walkthroughSteps: [
          "Init prev = null, curr = 1.",
          "Step 1: front = 2, 1.next = null, prev = 1, curr = 2. Repeat until curr = 5.",
          "Final step: front = null, 5.next = 4, prev = 5, curr = null -> return prev (node 5).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `prev = null` and `curr = head`.",
          "While `curr != null`: save `front = curr.next`, set `curr.next = prev`, set `prev = curr`, and advance `curr = front`.",
          "Return `prev`.",
        ],
        pseudocode: `function reverseList(head):
    prev = null
    curr = head
    while curr != null:
        front = curr.next
        curr.next = prev
        prev = curr
        curr = front
    return prev`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode *prev = nullptr;
        ListNode *curr = head;
        while (curr != nullptr) {
            ListNode *front = curr->next;
            curr->next = prev;
            prev = curr;
            curr = front;
        }
        return prev;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode reverseList(ListNode head) {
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
}`,
        lineByLineNotes: [
          "Empty list (`head == null`) skips the `while` loop and returns `prev = null` cleanly with no extra guard needed.",
          "Iterative reversal avoids the `O(N)` call-stack overflow risk of recursive reversal when `N = 10^5`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical four-statement iterative reversal loop in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Visits each of the `N` nodes once with constant pointer assignments per node.",
        spaceExplanation:
          "Uses only three pointer variables (`prev`, `curr`, `front`), zero recursion stack.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two-pass stack reversal of node values",
          optimized: "Iterative 3-pointer in-place link reversal",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (two passes)",
          optimized: "`O(N)` (single pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Requires zero pointer link rewiring",
          optimized: "Optimal O(1) space, single pass, safe for N = 10^5",
        },
        {
          parameter: "Limitations",
          bruteForce: "Does not reverse actual node pointers; O(N) memory",
          optimized: "Mutates original list links in place",
        },
      ],
      preferableReason:
        "Iterative three-pointer reversal is the universal gold standard: single-pass `O(N)` time, strict `O(1)` space, and no recursion stack overflow risk at `10^5` nodes.",
      tradeoffNote:
        "Recursive reversal (`reverseList(head.next)`) is also `O(N)` time, but uses `O(N)` call-stack space (`10^5` frames could risk stack overflow in Java/C++).",
    },
    takeaways: {
      keyConcept:
        "Saving `front = curr.next` BEFORE assigning `curr.next = prev` preserves the remaining list while flipping every forward link backward.",
      algorithmicPattern: "Iterative Three-Pointer Linked List Reversal",
      commonMistakes: [
        "Overwriting `curr.next = prev` before saving `curr.next` in `front`, severing the rest of the list.",
        "Using naive recursion on `10^5` nodes in environments with tight stack limits.",
      ],
      edgeCases: [
        "Empty list (`null`): loop skips and returns `prev = null`.",
        "Single-node (`[1]`) or 2-node (`[6, 8]`) lists: correctly sets old head's `next` to null.",
      ],
      interviewTips: [
        "State why you chose the iterative approach over recursion (`O(1)` vs `O(N)` stack space).",
        "Keep this helper fluent—it is a direct building block for Palindrome LL, Add One, and Reverse K-Group.",
      ],
      relatedProblemIds: [
        "reverse-a-doubly-linked-list",
        "check-if-ll-is-palindrome-or-not",
        "add-one-to-a-number-represented-by-ll",
      ],
    },
  },
  {
    id: "add-one-to-a-number-represented-by-ll",
    sequenceNumber: 191,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--medium",
    topicTitle: "FAQs (Medium)",
    title: "Add one to a number represented by LL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/add-one-to-a-number-represented-by-ll",
      leetcodeUrl: "https://leetcode.com/problems/plus-one-linked-list/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/add-one-to-number-linked-list",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list representing a non-negative integer where each node holds one decimal digit in most-significant-digit-first order (head is the leftmost digit), add `1` to the number and return the head of the resulting linked list.",
      inputFormat:
        "The `head` pointer/reference of a singly linked list (`val`, `next`) storing digits `0..9` with MSD at `head`.",
      outputFormat:
        "Return the head of the linked list representing `number + 1` (prepending a new `1` node when all digits carry over, e.g. `999 -> 1000`).",
      constraints: [
        "0 <= number of nodes in the Linked List <= 10^5",
        "0 <= ListNode.val <= 9",
        "No leading zeroes unless the number itself is 0",
      ],
      examples: [
        {
          input: "head = [1, 2, 3]",
          output: "[1, 2, 4]",
          explanation: "123 + 1 = 124 (no carry past the units digit).",
        },
        {
          input: "head = [9, 9]",
          output: "[1, 0, 0]",
          explanation:
            "99 + 1 = 100; carry propagates to the most significant digit, requiring a new leading 1 node.",
        },
        {
          input: "head = [9]",
          output: "[1, 0]",
          explanation: "9 + 1 = 10; a new head node with value 1 is prepended.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode *addOne(ListNode *head)` | Java: `public ListNode addOne(ListNode head)` inside `class Solution` (nodes use `val`, `next`).",
    },
    bruteForce: {
      label: "Digit Array Extraction & Right-to-Left Carry",
      intuition: {
        thinking:
          "Because digits start with the most significant digit at `head`, we cannot add 1 directly from left to right without knowing whether trailing `9`s trigger a carry. Copying all digits into an indexable array lets us propagate carry cleanly from the rightmost index backward—without risking stack overflow at `N = 10^5`.",
        coreIdea:
          "Collect all node values into a dynamic array `digits`, add `1` from right to left while propagating `carry`, write updated digits back into the existing list nodes, and prepend a new `ListNode(1)` if `carry == 1` overflows past index `0`.",
        whyItWorks:
          "Random access on `digits` allows backward carry propagation from units digit `n - 1` up to `0`, and checking the final `carry` handles `99 -> 100` overflow accurately.",
      },
      visual: {
        title: "Digit Array Extraction & Carry on [1, 2, 3] and [9, 9]",
        caption: "On [1, 2, 3], index 2 adds 1 -> 4 (carry stops); on [9, 9], carry overflows MSD requiring a new head 1.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "digits[0]" },
            { value: "2", subLabel: "digits[1]" },
            { value: "4", subLabel: "digits[2] = 3 + 1", highlight: true },
          ],
        },
        components: [
          { label: "digits Array", desc: "Stores all digits so carry can propagate right-to-left." },
          { label: "MSD Carry Check", desc: "If carry == 1 after index 0, prepends new ListNode(1, head)." },
        ],
        walkthroughSteps: [
          "Extract [1, 2, 3] into digits array.",
          "Start carry = 1 at right end: digits[2] becomes 3 + 1 = 4, carry = 0 -> stop early.",
          "Write [1, 2, 4] back to the linked list nodes (for [9, 9], carry remains 1 -> prepend node 1).",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `new ListNode(1)`.",
          "Traverse from `head` to store all node `val`s in array `digits`.",
          "Set `carry = 1`; loop `i` from `digits.size() - 1` down to `0` while `carry > 0`: add `carry` to `digits[i]`, set `carry = sum / 10`, `digits[i] = sum % 10`.",
          "Write `digits[i]` back into the corresponding list nodes.",
          "If `carry == 1`, return `new ListNode(1, head)`; otherwise return `head`.",
        ],
        pseudocode: `function addOneBrute(head):
    if head == null: return new ListNode(1)
    digits = []
    for curr = head; curr != null; curr = curr.next:
        digits.append(curr.val)
    carry = 1
    for i from length(digits) - 1 down to 0:
        if carry == 0: break
        s = digits[i] + carry
        digits[i] = s % 10
        carry = s / 10
    curr = head
    for d in digits:
        curr.val = d
        curr = curr.next
    if carry == 1:
        return new ListNode(1, head)
    return head`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode *addOne(ListNode *head) {
        if (head == nullptr) return new ListNode(1);

        vector<int> digits;
        for (ListNode *curr = head; curr != nullptr; curr = curr->next) {
            digits.push_back(curr->val);
        }

        int carry = 1;
        for (int i = static_cast<int>(digits.size()) - 1; i >= 0 && carry > 0; --i) {
            int sum = digits[i] + carry;
            digits[i] = sum % 10;
            carry = sum / 10;
        }

        ListNode *curr = head;
        for (int d : digits) {
            curr->val = d;
            curr = curr->next;
        }
        if (carry == 1) {
            return new ListNode(1, head);
        }
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode addOne(ListNode head) {
        if (head == null) return new ListNode(1);

        List<Integer> digits = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            digits.add(curr.val);
        }

        int carry = 1;
        for (int i = digits.size() - 1; i >= 0 && carry > 0; i--) {
            int sum = digits.get(i) + carry;
            digits.set(i, sum % 10);
            carry = sum / 10;
        }

        ListNode curr = head;
        for (int d : digits) {
            curr.val = d;
            curr = curr.next;
        }
        if (carry == 1) {
            return new ListNode(1, head);
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Unlike recursion (which risks stack overflow at `10^5` nodes), a dynamic array propagates carries safely in heap memory.",
          "If `carry == 1` after index `0`, prepending `new ListNode(1, head)` reuses all zeroed suffix nodes without reallocation.",
        ],
        equivalenceNote:
          "Both C++ and Java extract digits into a list, propagate carry from back to front, update nodes, and prepend `1` on overflow.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Extracts `N` digits, propagates carry across up to `N` indices, and writes back `N` nodes (`O(N)`).",
        spaceExplanation:
          "Allocates an `O(N)` auxiliary digit array for up to `10^5` digits.",
      },
    },
    optimized: {
      label: "Sentinel + Rightmost Non-9 Digit Single-Scan",
      intuition: {
        thinking:
          "What actually happens when you add `1` to ANY decimal number? Only the suffix of trailing `9`s flips to `0`, and the single rightmost digit that is NOT `9` increments by `1`! If ALL digits are `9`, a leading `0` sentinel ahead of `head` increments to `1`!",
        bruteForceBottleneck:
          "Copying all digits to an array uses `O(N)` space, and reversing the list three times (`reverse -> add -> reverse`) performs triple pointer mutation passes.",
        coreIdea:
          "Create a sentinel node `dummy(0, head)` and initialize `lastNotNine = dummy`. Scan `curr` from `head` to tail, updating `lastNotNine = curr` whenever `curr.val != 9`. Then increment `lastNotNine.val++`, set every node after `lastNotNine` to `0`, and return `dummy` if `lastNotNine == dummy` (all-9s overflow), otherwise delete `dummy` and return `head`.",
        eliminatedWork:
          "Eliminates the `O(N)` digit array, avoids recursion stack overflow completely, and avoids reversing the list back and forth.",
        techniqueUsed: "Rightmost Non-Nine Tracker + Leading Sentinel Node",
        whyItWorks:
          "Adding 1 ripples carry leftward strictly through contiguous trailing `9`s and stops at the rightmost non-`9` digit (`<= 8`). Placing `dummy(0)` before `head` guarantees such a non-`9` node always exists—and if `lastNotNine` stayed on `dummy`, every original digit was `9`!",
        comparisonWithBruteForce:
          "Reduces auxiliary space from `O(N)` to strict `O(1)` without any list reversal.",
      },
      visual: {
        title: "Rightmost Non-9 Sentinel Trace on [1, 2, 3] and [9, 9]",
        caption: "For [1, 2, 3], lastNotNine = 3 increments to 4; for [9, 9], lastNotNine stays on sentinel 0 -> becomes 1 -> 0 -> 0.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "0", subLabel: "sentinel (stays if all 9s)" },
            { value: "1", subLabel: "not 9" },
            { value: "2", subLabel: "not 9" },
            { value: "4", subLabel: "lastNotNine (3 -> 4)", highlight: true },
          ],
        },
        components: [
          { label: "Sentinel Node (0)", desc: "Prepended ahead of head; promoted to leading 1 only when all digits are 9." },
          { label: "lastNotNine Pointer", desc: "Marks the single node to increment; all nodes strictly after it become 0." },
        ],
        walkthroughSteps: [
          "Prepend dummy(0) -> head and initialize lastNotNine = dummy.",
          "Scan [1, 2, 3]: lastNotNine updates 1 -> 2 -> 3 (no trailing 9s).",
          "Increment lastNotNine.val (3 -> 4), zero nothing after it, discard dummy, return head [1, 2, 4]. (For [9, 9], dummy becomes 1 and both 9s become 0 -> [1, 0, 0].)",
        ],
      },
      algorithm: {
        steps: [
          "Allocate sentinel `dummy = new ListNode(0, head)` and set `lastNotNine = dummy`.",
          "Traverse `curr = head`: whenever `curr.val != 9`, update `lastNotNine = curr`.",
          "Increment `lastNotNine.val` by `1`.",
          "Set `curr = lastNotNine.next`; while `curr != null`, set `curr.val = 0` and advance `curr`.",
          "If `lastNotNine == dummy`, return `dummy` (all digits were `9`, e.g. `999 -> 1000`); otherwise free `dummy` (in C++) and return `head`.",
        ],
        pseudocode: `function addOne(head):
    dummy = new ListNode(0, head)
    lastNotNine = dummy
    curr = head
    while curr != null:
        if curr.val != 9:
            lastNotNine = curr
        curr = curr.next
    lastNotNine.val += 1
    curr = lastNotNine.next
    while curr != null:
        curr.val = 0
        curr = curr.next
    if lastNotNine == dummy:
        return dummy
    free(dummy)
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode *addOne(ListNode *head) {
        ListNode *dummy = new ListNode(0, head);
        ListNode *lastNotNine = dummy;

        for (ListNode *curr = head; curr != nullptr; curr = curr->next) {
            if (curr->val != 9) {
                lastNotNine = curr;
            }
        }

        lastNotNine->val += 1;
        for (ListNode *curr = lastNotNine->next; curr != nullptr; curr = curr->next) {
            curr->val = 0;
        }

        if (lastNotNine == dummy) {
            return dummy;
        }
        delete dummy;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode addOne(ListNode head) {
        ListNode dummy = new ListNode(0, head);
        ListNode lastNotNine = dummy;

        for (ListNode curr = head; curr != null; curr = curr.next) {
            if (curr.val != 9) {
                lastNotNine = curr;
            }
        }

        lastNotNine.val += 1;
        for (ListNode curr = lastNotNine.next; curr != null; curr = curr.next) {
            curr.val = 0;
        }

        return (lastNotNine == dummy) ? dummy : head;
    }
}`,
        lineByLineNotes: [
          "In C++, `dummy` is freed immediately when `lastNotNine != dummy` so zero memory is leaked; when `lastNotNine == dummy` (`99...9`), `dummy` becomes the new leading `1` node.",
          "Handles `head == nullptr` (empty list -> `lastNotNine == dummy` -> returns single node `1`) naturally without extra branches.",
        ],
        equivalenceNote:
          "Both C++ and Java locate the rightmost non-`9` node (or leading sentinel `0`), increment it, and zero out all trailing `9`s in `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Makes at most one scan to locate `lastNotNine` plus a partial suffix pass to zero trailing `9`s (`<= 2N` steps).",
        spaceExplanation:
          "Allocates at most one sentinel node (which is either returned on all-`9` overflow or freed immediately).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Extract digits into array, add 1 backwards, write back",
          optimized: "Rightmost non-9 pointer with leading sentinel node",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)` (no list reversals needed)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple backward carry arithmetic; stack-safe",
          optimized: "O(1) space, preserves all list links, clean MSD overflow handling",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates O(N) auxiliary buffer for 10^5 nodes",
          optimized: "Specific to incrementing by 1 (arbitrary K needs reverse-add-reverse)",
        },
      ],
      preferableReason:
        "Tracking the rightmost non-9 digit with a leading sentinel achieves `O(N)` time and `O(1)` space without reversing the linked list or risking `O(N)` recursion stack overflow.",
      tradeoffNote:
        "If asked to add an arbitrary integer `K` or another linked list in MSD-first order, reversing the list, adding, and reversing back is the general `O(1)`-space pattern—whereas for `+1`, the rightmost non-9 trick is cleaner and faster.",
    },
    takeaways: {
      keyConcept:
        "Adding `1` to any integer only increments the rightmost non-`9` digit and turns every `9` to its right into `0`.",
      algorithmicPattern: "Leading Sentinel + Rightmost Non-9 Carry Shortcut",
      commonMistakes: [
        "Using recursive backtracking on `N = 10^5` nodes, which consumes `O(N)` stack frames and can cause a stack overflow.",
        "Forgetting to allocate a new leading node `1` when all digits are `9` (e.g., `999 -> 1000`).",
      ],
      edgeCases: [
        "All 9s (`[9]`, `[9, 9]`, `[9, 9, 9]`): `lastNotNine` stays at sentinel `0`, producing `[1, 0, ...]`. ",
        "Mixed trailing 9s (`[1, 9, 9]` -> `[2, 0, 0]`): `lastNotNine` stops at `1`, incrementing it to `2` and zeroing both `9`s.",
      ],
      interviewTips: [
        "Present the sentinel + rightmost non-9 method first, then mention the alternative `reverse -> add 1 -> reverse` and recursive approaches with their stack-space tradeoff.",
        "Explain clearly how the `dummy` node handles `[9, 9, 9]` uniformly without special-casing MSD allocation.",
      ],
      relatedProblemIds: [
        "add-two-numbers-in-ll",
        "reverse-a-ll",
        "check-if-ll-is-palindrome-or-not",
      ],
    },
  },
  {
    id: "find-middle-of-linked-list",
    sequenceNumber: 192,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--medium",
    topicTitle: "FAQs (Medium)",
    title: "Find Middle of Linked List",
    difficulty: "Basic",
    topicTags: ["Linked List"],
    patternTags: ["Fast & Slow Pointers"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/find-middle-of-linked-list",
      leetcodeUrl: "https://leetcode.com/problems/middle-of-the-linked-list/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/find-middle-of-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list, find and return a pointer/reference to the middle node. If the list contains an even number of nodes, return the second of the two middle nodes.",
      inputFormat:
        "The `head` pointer/reference of a singly linked list (`val`, `next`).",
      outputFormat:
        "Return the middle `ListNode` (0-based index `floor(n / 2)`).",
      constraints: [
        "1 <= number of nodes in the Linked List <= 10^5",
        "-10^4 <= ListNode.val <= 10^4",
      ],
      examples: [
        {
          input: "head = [3, 8, 7, 1, 3]",
          output: "7 (3rd node)",
          explanation: "With 5 nodes, floor(5 / 2) = index 2 -> 3rd node with value 7.",
        },
        {
          input: "head = [2, 9, 1, 4, 0, 4]",
          output: "4 (4th node)",
          explanation:
            "With 6 nodes, nodes 1 (3rd) and 4 (4th) are both middle; the rule selects the 2nd middle node (index 3, value 4).",
        },
        {
          input: "head = [3, 8, 1, 7, 0]",
          output: "1 (3rd node)",
          explanation: "Among 5 nodes, the middle is at 0-based index 2 (value 1).",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* middleOfLinkedList(ListNode* head)` | Java: `public ListNode middleOfLinkedList(ListNode head)` inside `class Solution` (nodes use `val`, `next`).",
    },
    bruteForce: {
      label: "Two-Pass Node Counting & Half-Length Walk",
      intuition: {
        thinking:
          "Unlike arrays where `arr[n / 2]` gives the middle in `O(1)`, linked lists do not store their length. The most straightforward method counts `n` in Pass 1 and then walks `n / 2` steps from `head` in Pass 2.",
        coreIdea:
          "Count the total number of nodes `n` during a full traversal from `head`. Reset `curr = head` and advance `curr = curr.next` exactly `n / 2` times (integer division) to return the middle node.",
        whyItWorks:
          "For odd `n = 5`, `5 / 2 = 2` hops lands on index 2 (3rd node). For even `n = 6`, `6 / 2 = 3` hops lands on index 3 (4th node, the second middle).",
      },
      visual: {
        title: "Two-Pass Count & Walk on head = [3, 8, 7, 1, 3]",
        caption: "Pass 1 finds n = 5; Pass 2 takes n / 2 = 2 hops from node 3 -> 8 -> 7.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "3", subLabel: "step 0 (head)" },
            { value: "8", subLabel: "step 1" },
            { value: "7", subLabel: "step 2 = n/2 (middle)", highlight: true },
            { value: "1", subLabel: "idx 3" },
            { value: "3", subLabel: "idx 4" },
          ],
        },
        components: [
          { label: "Pass 1 Length Counter", desc: "Scans all 5 nodes to determine n = 5." },
          { label: "Pass 2 Offset Walk", desc: "Advances floor(5 / 2) = 2 steps to return node 7." },
        ],
        walkthroughSteps: [
          "Pass 1: Traverse 3 -> 8 -> 7 -> 1 -> 3 counting n = 5.",
          "Compute midSteps = 5 / 2 = 2.",
          "Pass 2: Advance curr 2 steps from head (3 -> 8 -> 7) and return node 7.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return null.",
          "Pass 1: initialize `n = 0`, scan `curr = head` to null incrementing `n`.",
          "Pass 2: reset `curr = head` and advance `curr = curr.next` exactly `n / 2` times.",
          "Return `curr`.",
        ],
        pseudocode: `function middleBrute(head):
    if head == null: return null
    n = 0
    curr = head
    while curr != null:
        n += 1
        curr = curr.next
    curr = head
    for i from 1 to n / 2:
        curr = curr.next
    return curr`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode* middleOfLinkedList(ListNode* head) {
        if (head == nullptr) return nullptr;

        int n = 0;
        for (ListNode *curr = head; curr != nullptr; curr = curr->next) {
            ++n;
        }

        ListNode *curr = head;
        for (int i = 0; i < n / 2; ++i) {
            curr = curr->next;
        }
        return curr;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode middleOfLinkedList(ListNode head) {
        if (head == null) return null;

        int n = 0;
        for (ListNode curr = head; curr != null; curr = curr.next) {
            n++;
        }

        ListNode curr = head;
        for (int i = 0; i < n / 2; i++) {
            curr = curr.next;
        }
        return curr;
    }
}`,
        lineByLineNotes: [
          "Integer division `n / 2` automatically selects the middle node for odd lengths and the second middle node for even lengths.",
          "Performs `n + n / 2` pointer dereferences across two separate passes.",
        ],
        equivalenceNote:
          "Both C++ and Java count total nodes in Pass 1 and step `n / 2` links in Pass 2.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Visits `N` nodes in Pass 1 plus `N / 2` nodes in Pass 2 (`1.5N` total hops).",
        spaceExplanation:
          "Uses only scalar counter `n` and pointer `curr`.",
      },
    },
    optimized: {
      label: "Single-Pass Tortoise & Hare (Slow & Fast Pointers)",
      intuition: {
        thinking:
          "If one runner (`fast`) moves twice as fast as another (`slow`), then by the time `fast` reaches the end of the track, `slow` must be halfway across—with zero prior knowledge of the track's length!",
        bruteForceBottleneck:
          "The two-pass method touches the first half of the list twice because it counts the length before locating the midpoint.",
        coreIdea:
          "Start both `slow = head` and `fast = head`. While `fast != null && fast.next != null`, move `slow = slow.next` (1 step) and `fast = fast.next.next` (2 steps). When the loop stops, return `slow`.",
        eliminatedWork:
          "Eliminates the counting pass completely, finding the exact middle in a single pass.",
        techniqueUsed: "Tortoise & Hare (1x / 2x Speed Two Pointers)",
        whyItWorks:
          "After `k` iterations, `slow` is at index `k` and `fast` is at index `2k`. On odd length `2k + 1`, `fast` stops at index `2k` (`fast.next == null`) with `slow` at `k`. On even length `2k`, `fast` reaches null (`2k`) with `slow` at `k`—the second middle!",
        comparisonWithBruteForce:
          "Reduces pointer hops from `1.5N` (two passes) to `N` (single pass) while preserving `O(1)` space.",
      },
      visual: {
        title: "Tortoise & Hare Trace on [3, 8, 7, 1, 3]",
        caption: "slow advances +1 while fast advances +2; when fast hits tail (3), slow sits at middle (7).",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "3", subLabel: "start (slow, fast)" },
            { value: "8", subLabel: "step 1: slow" },
            { value: "7", subLabel: "step 2: slow (MIDDLE)", highlight: true },
            { value: "1", subLabel: "" },
            { value: "3", subLabel: "step 2: fast (tail)", highlight: true },
          ],
        },
        components: [
          { label: "slow (+1/step)", desc: "Moves 3 -> 8 -> 7; returned when fast reaches the end." },
          { label: "fast (+2/step)", desc: "Moves 3 -> 7 -> 3 (fast.next == null triggers termination)." },
        ],
        walkthroughSteps: [
          "Init slow = node(3), fast = node(3).",
          "Iter 1: slow -> 8, fast -> 7. Iter 2: slow -> 7, fast -> 3 (tail).",
          "fast.next == null ends the loop; return slow = node(7).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `slow = head` and `fast = head`.",
          "While `fast != null && fast.next != null`: move `slow = slow.next` and `fast = fast.next.next`.",
          "Return `slow`.",
        ],
        pseudocode: `function middleOfLinkedList(head):
    slow = head
    fast = head
    while fast != null and fast.next != null:
        slow = slow.next
        fast = fast.next.next
    return slow`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode* middleOfLinkedList(ListNode* head) {
        ListNode *slow = head;
        ListNode *fast = head;
        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;
        }
        return slow;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode middleOfLinkedList(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}`,
        lineByLineNotes: [
          "Always check `fast != null` BEFORE `fast.next != null` (short-circuit evaluation) so even-length lists never dereference null.",
          "If asked for the FIRST middle on even-length lists (as in Merge Sort or Palindrome LL), change the loop guard to `fast.next != null && fast.next.next != null`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical Tortoise & Hare `slow` (+1) and `fast` (+2) loop in a single pass.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "`fast` traverses `N` nodes in `N / 2` loop iterations (`O(N)` single pass).",
        spaceExplanation:
          "Uses only two pointer variables (`slow`, `fast`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Count n in Pass 1, walk n / 2 in Pass 2",
          optimized: "Tortoise & Hare (slow +1, fast +2) in single pass",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (two passes: ~1.5N hops)",
          optimized: "`O(N)` (single pass: ~N/2 iterations)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial off-by-one reasoning via n / 2",
          optimized: "Single pass, ideal for streaming or cache efficiency",
        },
        {
          parameter: "Limitations",
          bruteForce: "Requires two traversals from head",
          optimized: "Condition differs slightly between 1st vs 2nd even-length middle",
        },
      ],
      preferableReason:
        "Tortoise & Hare locates the middle in a single pass with `O(1)` space and serves as the foundational pattern for cycle detection, middle deletion, and palindrome checking.",
      tradeoffNote:
        "Knowing both `while (fast && fast.next)` (2nd middle) and `while (fast.next && fast.next.next)` (1st middle) is essential across linked-list problems.",
    },
    takeaways: {
      keyConcept:
        "With `slow = fast = head` and `while (fast != null && fast.next != null)`, `slow` lands precisely at index `floor(n / 2)`—the exact middle (odd `n`) or second middle (even `n`).",
      algorithmicPattern: "Tortoise & Hare (Fast & Slow Pointers)",
      commonMistakes: [
        "Writing `fast.next != null && fast != null` in reverse order, causing a `NullPointerException`/segfault on even-length lists.",
        "Returning `slow.val` instead of the `ListNode*` / `ListNode` reference itself.",
      ],
      edgeCases: [
        "Single-node list (`[5]`): loop does not run, returns `head` (index 0).",
        "2-node list (`[10, 20]`): 1 iteration moves `slow` to `20` and `fast` to null, returning `20` (2nd middle).",
      ],
      interviewTips: [
        "Mention the tiny tweak (`fast.next != null && fast.next.next != null`) if a follow-up asks for the FIRST middle on even-length lists.",
        "Note that Tortoise & Hare saves a second traversal across large lists in memory.",
      ],
      relatedProblemIds: [
        "delete-the-middle-node-in-ll",
        "check-if-ll-is-palindrome-or-not",
        "detect-a-loop-in-ll",
      ],
    },
  },
  {
    id: "delete-the-middle-node-in-ll",
    sequenceNumber: 193,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--medium",
    topicTitle: "FAQs (Medium)",
    title: "Delete the middle node in LL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Fast & Slow Pointers"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/delete-the-middle-node-in-ll",
      leetcodeUrl: "https://leetcode.com/problems/delete-the-middle-node-of-a-linked-list/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/delete-the-middle-node-of-a-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a non-empty singly linked list containing `n` nodes, delete the middle node at 1-based position `floor(n / 2) + 1` (0-based index `floor(n / 2)`) and return the head of the modified list.",
      inputFormat:
        "The `head` pointer/reference of a singly linked list (`val`, `next`).",
      outputFormat:
        "Return the head of the singly linked list after removing its middle node (`null` when `n == 1`).",
      constraints: [
        "1 <= number of nodes in the Linked List <= 10^5",
        "0 <= ListNode.val <= 10^4",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 4, 5]",
          output: "[1, 2, 4, 5]",
          explanation: "n = 5 -> floor(5 / 2) + 1 = 3rd node (value 3) is deleted.",
        },
        {
          input: "head = [7, 6, 5, 4]",
          output: "[7, 6, 4]",
          explanation: "n = 4 -> floor(4 / 2) + 1 = 3rd node (value 5) is deleted.",
        },
        {
          input: "head = [7]",
          output: "[]",
          explanation: "n = 1 -> floor(1 / 2) + 1 = 1st node is deleted, leaving an empty list.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* deleteMiddle(ListNode* head)` | Java: `public ListNode deleteMiddle(ListNode head)` inside `class Solution` (nodes use `val`, `next`).",
    },
    bruteForce: {
      label: "Two-Pass Length Count & Pre-Middle Walk",
      intuition: {
        thinking:
          "To delete a node in a singly linked list, we need a pointer to the node immediately BEFORE it (at 0-based index `floor(n / 2) - 1`). Counting `n` first tells us the exact step count `n / 2 - 1`.",
        coreIdea:
          "Handle `head == null || head.next == null` by freeing `head` and returning null. Otherwise count `n` in Pass 1, walk `n / 2 - 1` steps in Pass 2 to reach `prev`, and bypass `prev.next`.",
        whyItWorks:
          "Because the middle node is at 0-based index `n / 2`, advancing `n / 2 - 1` steps from index `0` stops right at its predecessor (`index = n / 2 - 1`).",
      },
      visual: {
        title: "Two-Pass Pre-Middle Unlink on [1, 2, 3, 4, 5]",
        caption: "Pass 1 finds n = 5; Pass 2 stops at index n/2 - 1 = 1 (node 2) and deletes node 3.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "idx 0" },
            { value: "2", subLabel: "prev (idx 1 -> next=4)", highlight: true },
            { value: "3", subLabel: "middle (deleted)", highlight: true },
            { value: "4", subLabel: "idx 3" },
            { value: "5", subLabel: "idx 4" },
          ],
        },
        components: [
          { label: "Pass 1 Counter", desc: "Computes total length n = 5." },
          { label: "Predecessor Walk", desc: "Advances n/2 - 1 = 1 hop to node 2 to unlink node 3." },
        ],
        walkthroughSteps: [
          "Check n <= 1: if single node [7], delete it and return null.",
          "Pass 1: Count n = 5 nodes; compute preSteps = 5 / 2 - 1 = 1.",
          "Pass 2: Step once to node 2, bypass node 3 (2.next = 4), delete 3, return head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, delete `head` (in C++) and return null.",
          "Pass 1: count total nodes `n`.",
          "Pass 2: set `prev = head` and advance `prev` exactly `n / 2 - 1` times.",
          "Save `mid = prev.next`, set `prev.next = mid.next`, delete `mid` (in C++), and return `head`.",
        ],
        pseudocode: `function deleteMiddleBrute(head):
    if head == null or head.next == null:
        free(head)
        return null
    n = 0
    for curr = head; curr != null; curr = curr.next:
        n += 1
    prev = head
    for i from 1 to n / 2 - 1:
        prev = prev.next
    mid = prev.next
    prev.next = mid.next
    free(mid)
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode* deleteMiddle(ListNode* head) {
        if (head == nullptr) return nullptr;
        if (head->next == nullptr) {
            delete head;
            return nullptr;
        }

        int n = 0;
        for (ListNode *curr = head; curr != nullptr; curr = curr->next) {
            ++n;
        }

        ListNode *prev = head;
        for (int i = 0; i < n / 2 - 1; ++i) {
            prev = prev->next;
        }

        ListNode *mid = prev->next;
        prev->next = mid->next;
        delete mid;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode deleteMiddle(ListNode head) {
        if (head == null || head.next == null) return null;

        int n = 0;
        for (ListNode curr = head; curr != null; curr = curr.next) {
            n++;
        }

        ListNode prev = head;
        for (int i = 0; i < n / 2 - 1; i++) {
            prev = prev.next;
        }

        prev.next = prev.next.next;
        return head;
    }
}`,
        lineByLineNotes: [
          "The single-node guard `head->next == nullptr` prevents `n / 2 - 1` from going negative and properly frees the sole node.",
          "Requires two passes (`n + n / 2 - 1` steps) before unlinking.",
        ],
        equivalenceNote:
          "Both C++ and Java count `n` in Pass 1 and step `n / 2 - 1` hops in Pass 2 to delete the middle node.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Takes `N` steps in Pass 1 and `N / 2 - 1` steps in Pass 2 (`O(N)`).",
        spaceExplanation:
          "Uses only scalar counter `n` and pointer variables.",
      },
    },
    optimized: {
      label: "Single-Pass Tortoise & Hare with Fast Head Start",
      intuition: {
        thinking:
          "If standard Tortoise & Hare stops `slow` ON the middle node, how can we stop `slow` ONE step BEFORE the middle node in a single pass without needing a third `prev` pointer? Give `fast` one extra 2-step jump (`fast = head.next.next`) before the loop starts!",
        bruteForceBottleneck:
          "Two-pass counting walks the entire list once just to compute `n` before taking `n / 2 - 1` steps.",
        coreIdea:
          "Handle `head == null || head.next == null` by returning null. Set `slow = head` and `fast = head.next.next`. While `fast != null && fast.next != null`, step `slow = slow.next` and `fast = fast.next.next`. When the loop ends, `slow` sits directly before the middle node, so unlink `slow.next`.",
        eliminatedWork:
          "Eliminates Pass 1 completely, reaching the pre-middle node in a single traversal without even tracking a lagging `prev` pointer.",
        techniqueUsed: "Offset Tortoise & Hare (2-Step Fast Head Start)",
        whyItWorks:
          "Skipping one move of `slow` at the start shifts `slow`'s stopping position back by exactly 1 node (`floor(n / 2) - 1`), landing cleanly at the predecessor of the node to delete for every `n >= 2`.",
        comparisonWithBruteForce:
          "Halves total node traversals from `~1.5N` to a single `O(N)` pass while keeping `O(1)` space.",
      },
      visual: {
        title: "Fast Head-Start Tortoise & Hare on [1, 2, 3, 4, 5]",
        caption: "Init slow = 1, fast = 3 (head.next.next); after 1 step slow = 2, fast = 5 -> delete slow.next (3).",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "slow start" },
            { value: "2", subLabel: "slow stop (-> 4)", highlight: true },
            { value: "3", subLabel: "fast start / deleted mid", highlight: true },
            { value: "4", subLabel: "" },
            { value: "5", subLabel: "fast stop (tail)", highlight: true },
          ],
        },
        components: [
          { label: "slow (Pre-Middle)", desc: "Starts at head and stops at node 2 right before middle node 3." },
          { label: "fast (Head Start)", desc: "Starts at head.next.next (node 3) and finishes at node 5." },
        ],
        walkthroughSteps: [
          "Verify n >= 2 (if [7], delete head and return null).",
          "Init slow = node(1), fast = node(3) = head.next.next.",
          "Iter 1: slow -> 2, fast -> 5. Since fast.next == null, stop! Delete slow.next (3) -> [1, 2, 4, 5].",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return null.",
          "If `head.next == null`, delete `head` (in C++) and return null.",
          "Initialize `slow = head` and `fast = head.next.next`.",
          "While `fast != null && fast.next != null`: set `slow = slow.next` and `fast = fast.next.next`.",
          "Save `mid = slow.next`, set `slow.next = mid.next`, delete `mid` (in C++), and return `head`.",
        ],
        pseudocode: `function deleteMiddle(head):
    if head == null or head.next == null:
        free(head)
        return null
    slow = head
    fast = head.next.next
    while fast != null and fast.next != null:
        slow = slow.next
        fast = fast.next.next
    mid = slow.next
    slow.next = mid.next
    free(mid)
    return head`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode* deleteMiddle(ListNode* head) {
        if (head == nullptr) return nullptr;
        if (head->next == nullptr) {
            delete head;
            return nullptr;
        }

        // Give fast a 2-step head start so slow stops one node before the middle
        ListNode *slow = head;
        ListNode *fast = head->next->next;
        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;
        }

        ListNode *mid = slow->next;
        slow->next = mid->next;
        delete mid;
        return head;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode deleteMiddle(ListNode head) {
        if (head == null || head.next == null) return null;

        // Fast starts 2 steps ahead so slow stops right before the middle node
        ListNode slow = head;
        ListNode fast = head.next.next;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }

        slow.next = slow.next.next;
        return head;
    }
}`,
        lineByLineNotes: [
          "Starting `fast = head->next->next` is guaranteed safe because `head != nullptr && head->next != nullptr` already checked at least 2 nodes exist (`head->next->next` may be `nullptr` for `n = 2`).",
          "For `n = 2` (`[1, 2]`), `fast` starts at null, loop skips, and `slow->next = nullptr` deletes node 2 leaving `[1]`.",
        ],
        equivalenceNote:
          "Both C++ and Java give `fast` a 2-step head start so `slow` stops at the pre-middle node in a single pass.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Traverses the list in a single pass of `(N - 2) / 2` iterations (`O(N)`).",
        spaceExplanation:
          "Uses only constant pointers (`slow`, `fast`, `mid`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Count n in Pass 1, walk n / 2 - 1 in Pass 2",
          optimized: "Tortoise & Hare with fast = head.next.next head start",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (two passes)",
          optimized: "`O(N)` (single pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Explicit step arithmetic via n / 2 - 1",
          optimized: "Single pass, no extra lagging prev pointer required",
        },
        {
          parameter: "Limitations",
          bruteForce: "Scans list twice",
          optimized: "Must guard n <= 1 before reading head.next.next",
        },
      ],
      preferableReason:
        "Giving `fast` a 2-step head start finds the predecessor of the middle node in one traversal without even needing a third `prev` pointer.",
      tradeoffNote:
        "Alternatively, maintaining `prev = null, slow = head, fast = head` inside the standard Tortoise & Hare loop also works in one pass with one extra pointer.",
    },
    takeaways: {
      keyConcept:
        "Initializing `fast = head.next.next` skips `slow`'s very first advance, leaving `slow` directly at the predecessor of `floor(n / 2)` when `fast` terminates.",
      algorithmicPattern: "Offset Tortoise & Hare (Pre-Middle Positioning)",
      commonMistakes: [
        "Forgetting to check `head.next == null` before evaluating `head.next.next` on a 1-node list (Example 3 `[7]`).",
        "Using `fast = head` without tracking `prev`, which stops `slow` ON the middle node instead of before it.",
      ],
      edgeCases: [
        "Single node (`[7]`): middle is index 0 itself -> must return null.",
        "2-node list (`[1, 2]`): `floor(2 / 2) = 1` (2nd node deleted) -> `fast = null`, `slow` stays at `1`, leaving `[1]`.",
      ],
      interviewTips: [
        "Verify `n = 1, 2, 3, 4, 5` manually to show why `fast = head.next.next` hits every case without off-by-one errors.",
        "Mention the `prev`-lagging alternative in case the interviewer prefers standard `slow = fast = head` initialization.",
      ],
      relatedProblemIds: [
        "find-middle-of-linked-list",
        "remove-nth-node-from-the-back-of-the-ll",
        "check-if-ll-is-palindrome-or-not",
      ],
    },
  },
  {
    id: "check-if-ll-is-palindrome-or-not",
    sequenceNumber: 194,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--medium",
    topicTitle: "FAQs (Medium)",
    title: "Check if LL is palindrome or not",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Fast & Slow Pointers", "In-place Reversal"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/check-if-ll-is-palindrome-or-not",
      leetcodeUrl: "https://leetcode.com/problems/palindrome-linked-list/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/check-if-a-linked-list-is-a-palindrome",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list of single-digit integers, return `true` if the sequence of node values reads the same forward and backward (forms a palindrome), and `false` otherwise.",
      inputFormat:
        "The `head` pointer/reference of a singly linked list (`val`, `next`).",
      outputFormat:
        "Return a boolean (`true` if palindromic, `false` otherwise).",
      constraints: [
        "1 <= number of nodes in the Linked List <= 10^5",
        "0 <= ListNode.val <= 9",
      ],
      examples: [
        {
          input: "head = [3, 7, 5, 7, 3]",
          output: "true",
          explanation: "3 -> 7 -> 5 -> 7 -> 3 reads identically from left to right and right to left.",
        },
        {
          input: "head = [1, 1, 2, 1]",
          output: "false",
          explanation: "Forward is [1, 1, 2, 1] while backward is [1, 2, 1, 1].",
        },
        {
          input: "head = [9, 9, 9, 9]",
          output: "true",
          explanation: "All digits match symmetrically from both ends.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isPalindrome(ListNode* head)` | Java: `public boolean isPalindrome(ListNode head)` inside `class Solution` (nodes use `val`, `next`).",
    },
    bruteForce: {
      label: "Array Extraction & Two-Pointer Symmetry Check",
      intuition: {
        thinking:
          "A singly linked list does not support backward traversal from the tail. Copying all node values into a contiguous array immediately gives us `O(1)` random access from both ends.",
        coreIdea:
          "Copy every node's `val` into a dynamic array `vals`, then compare `vals[l]` and `vals[r]` inward with `l = 0` and `r = vals.size() - 1`.",
        whyItWorks:
          "Comparing symmetric array indices `l` and `r` checks the exact palindrome invariant without mutating the original linked list.",
      },
      visual: {
        title: "Array Two-Pointer Check on [3, 7, 5, 7, 3]",
        caption: "Copy values into array [3, 7, 5, 7, 3] and match mirrored pairs (3==3, 7==7, center 5).",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "3", subLabel: "l = 0 (== r=4)", highlight: true },
            { value: "7", subLabel: "l = 1 (== r=3)", highlight: true },
            { value: "5", subLabel: "center (l==r)" },
            { value: "7", subLabel: "r = 3", highlight: true },
            { value: "3", subLabel: "r = 4", highlight: true },
          ],
        },
        components: [
          { label: "Array vals", desc: "Stores all node values so both ends can be indexed simultaneously." },
          { label: "Inward Pointers l, r", desc: "Terminate early on mismatch or return true when l >= r." },
        ],
        walkthroughSteps: [
          "Scan linked list [3, 7, 5, 7, 3] into array vals.",
          "Check vals[0] == vals[4] (3 == 3) and vals[1] == vals[3] (7 == 7).",
          "l and r meet at index 2 -> return true.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, return `true`.",
          "Traverse the list to push every `curr.val` into dynamic array `vals`.",
          "Set `l = 0`, `r = vals.size() - 1`. While `l < r`: if `vals[l] != vals[r]`, return `false`; increment `l`, decrement `r`.",
          "Return `true`.",
        ],
        pseudocode: `function isPalindromeBrute(head):
    if head == null or head.next == null: return true
    vals = []
    for curr = head; curr != null; curr = curr.next:
        vals.append(curr.val)
    l = 0, r = length(vals) - 1
    while l < r:
        if vals[l] != vals[r]:
            return false
        l += 1
        r -= 1
    return true`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    bool isPalindrome(ListNode* head) {
        if (head == nullptr || head->next == nullptr) return true;

        vector<int> vals;
        for (ListNode *curr = head; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->val);
        }

        int l = 0, r = static_cast<int>(vals.size()) - 1;
        while (l < r) {
            if (vals[l] != vals[r]) return false;
            ++l;
            --r;
        }
        return true;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public boolean isPalindrome(ListNode head) {
        if (head == null || head.next == null) return true;

        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.val);
        }

        int l = 0, r = vals.size() - 1;
        while (l < r) {
            if (!vals.get(l).equals(vals.get(r))) return false;
            l++;
            r--;
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Java compares `Integer` objects with `.equals(...)` (safe for arbitrary integers beyond the `-128..127` Integer cache).",
          "Leaves the input linked list completely unmodified, at the expense of `O(N)` buffer memory.",
        ],
        equivalenceNote:
          "Both C++ and Java extract values into an array and check symmetric pairs from both ends in `O(N)` time and `O(N)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Copies `N` values and performs up to `N / 2` symmetry comparisons (`O(N)`).",
        spaceExplanation:
          "Stores `N` values in an auxiliary array (`N <= 10^5`).",
      },
    },
    optimized: {
      label: "Middle Split, In-Place Second-Half Reversal & List Restore",
      intuition: {
        thinking:
          "To compare the first half and reversed second half in `O(1)` extra space, combine two core primitives: find the first middle via Tortoise & Hare, reverse the second half in place, compare node-by-node from `head` and `secondHalf`, and restore the reversed half before returning!",
        bruteForceBottleneck:
          "Copying all values into an array or stack allocates `O(N)` auxiliary storage for `10^5` nodes.",
        coreIdea:
          "Use `slow = fast = head` with `while (fast.next != null && fast.next.next != null)` so `slow` lands at the end of the first half. Reverse `slow.next`, compare `first = head` against `second = secondHalf` while `second != null`, then reverse `secondHalf` again to restore the original list structure and return the match result.",
        eliminatedWork:
          "Eliminates the `O(N)` array buffer completely while preserving the caller's list structure intact.",
        techniqueUsed: "Tortoise & Hare + In-Place Half Reversal + Restoration",
        whyItWorks:
          "Stopping `slow` at the first middle guarantees the second half (`slow.next`) has length `floor(N / 2)` for both odd and even `N`. Reversing those `floor(N / 2)` nodes aligns every mirrored pair; restoring them leaves zero side effects for the caller.",
        comparisonWithBruteForce:
          "Maintains `O(N)` time while reducing auxiliary space from `O(N)` to strict `O(1)`.",
      },
      visual: {
        title: "Half-Reversal & Restore Trace on [3, 7, 5, 7, 3]",
        caption: "slow stops at 5; reverse suffix [7, 3] -> [3, 7]; compare 3==3, 7==7; restore [7, 3].",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "3", subLabel: "p1 start", highlight: true },
            { value: "7", subLabel: "p1 step 1" },
            { value: "5", subLabel: "1st middle (slow)", highlight: true },
            { value: "3", subLabel: "reversed p2 start", highlight: true },
            { value: "7", subLabel: "reversed p2 step 1" },
          ],
        },
        components: [
          { label: "First Middle (slow)", desc: "Ends at node 5 via fast.next && fast.next.next." },
          { label: "Reversed Second Half", desc: "Suffix 7->3 reverses to 3->7 for O(1)-space comparison, then restores." },
        ],
        walkthroughSteps: [
          "Find first middle: slow stops at 5 (3rd node); second half starts at slow.next (node 7).",
          "Reverse slow.next -> secondHalf becomes 3 -> 7 -> null.",
          "Compare p1 (3, 7) with p2 (3, 7) -> all match! Restore slow.next = reverse(secondHalf) -> return true.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || head.next == null`, return `true`.",
          "Find the first middle node: initialize `slow = fast = head`; while `fast.next != null && fast.next.next != null`, advance `slow = slow.next`, `fast = fast.next.next`.",
          "Reverse the suffix starting at `slow.next` to obtain `secondHalf`.",
          "Compare `p1 = head` and `p2 = secondHalf` while `p2 != null`: if `p1.val != p2.val`, record `ok = false` and break.",
          "Restore the list via `slow.next = reverse(secondHalf)` and return `ok`.",
        ],
        pseudocode: `function isPalindrome(head):
    if head == null or head.next == null: return true
    slow = head, fast = head
    while fast.next != null and fast.next.next != null:
        slow = slow.next
        fast = fast.next.next
    secondHalf = reverseList(slow.next)
    p1 = head, p2 = secondHalf
    ok = true
    while p2 != null:
        if p1.val != p2.val:
            ok = false
            break
        p1 = p1.next
        p2 = p2.next
    slow.next = reverseList(secondHalf)
    return ok`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
    ListNode* reverseList(ListNode* head) {
        ListNode *prev = nullptr;
        ListNode *curr = head;
        while (curr != nullptr) {
            ListNode *front = curr->next;
            curr->next = prev;
            prev = curr;
            curr = front;
        }
        return prev;
    }

public:
    bool isPalindrome(ListNode* head) {
        if (head == nullptr || head->next == nullptr) return true;

        ListNode *slow = head;
        ListNode *fast = head;
        while (fast->next != nullptr && fast->next->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;
        }

        ListNode *secondHalf = reverseList(slow->next);
        ListNode *p1 = head;
        ListNode *p2 = secondHalf;
        bool ok = true;
        while (p2 != nullptr) {
            if (p1->val != p2->val) {
                ok = false;
                break;
            }
            p1 = p1->next;
            p2 = p2->next;
        }

        // Restore the second half so input list structure stays unchanged
        slow->next = reverseList(secondHalf);
        return ok;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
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

    public boolean isPalindrome(ListNode head) {
        if (head == null || head.next == null) return true;

        ListNode slow = head;
        ListNode fast = head;
        while (fast.next != null && fast.next.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }

        ListNode secondHalf = reverseList(slow.next);
        ListNode p1 = head;
        ListNode p2 = secondHalf;
        boolean ok = true;
        while (p2 != null) {
            if (p1.val != p2.val) {
                ok = false;
                break;
            }
            p1 = p1.next;
            p2 = p2.next;
        }

        // Restore the second half before returning
        slow.next = reverseList(secondHalf);
        return ok;
    }
}`,
        lineByLineNotes: [
          "Using `fast->next != nullptr && fast->next->next != nullptr` ensures `slow` stops at the 1st middle on even lengths (e.g., index 1 in `[1, 1, 2, 1]`), cleanly splitting into two equal halves of length 2.",
          "Calling `slow->next = reverseList(secondHalf)` even after a mismatch restores the caller's list without side effects.",
        ],
        equivalenceNote:
          "Both C++ and Java split at the first middle, reverse the second half, compare values, and restore the second half in `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Finds the middle (`N / 2` iterations), reverses the second half (`N / 2`), compares (`<= N / 2`), and restores (`N / 2`), totaling `O(N)` time.",
        spaceExplanation:
          "Uses only constant auxiliary pointers (`slow`, `fast`, `secondHalf`, `p1`, `p2`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Extract values to array and compare from both ends",
          optimized: "Middle split + reverse second half + restore in-place",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Read-only and thread-safe without mutating links",
          optimized: "Optimal O(1) space while still restoring original links at return",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates O(N) auxiliary buffer",
          optimized: "Temporarily mutates list links during execution (not concurrent-safe)",
        },
      ],
      preferableReason:
        "Splitting at the middle and reversing the second half solves the `O(1)` space follow-up cleanly while restoring the list before returning.",
      tradeoffNote:
        "If multiple threads share read-only access to the list simultaneously, an `O(N)` array copy avoids temporary link mutations; in single-threaded interviews, in-place reversal with restoration is preferred.",
    },
    takeaways: {
      keyConcept:
        "Composing Tortoise & Hare (first-middle variant) with iterative reversal lets you compare mirrored halves of a singly linked list in `O(1)` space—always restore the reversed suffix afterward!",
      algorithmicPattern: "Tortoise & Hare + In-Place Suffix Reversal + Restoration",
      commonMistakes: [
        "Using `fast != null && fast.next != null` instead of `fast.next != null && fast.next.next != null`, which lands on the 2nd middle on even lengths and splits unevenly.",
        "Returning `false` immediately inside the comparison loop without restoring `slow.next`, leaving the caller's linked list corrupted.",
      ],
      edgeCases: [
        "1-node (`[9]`) and 2-node (`[1, 2]`, `[9, 9]`) lists: `slow` stops at index 0, `secondHalf` has 1 node, compares and restores cleanly.",
        "Odd-length list (`[3, 7, 5, 7, 3]`): center node `5` stays in the first half while `p2` stops at length 2 (`[3, 7]`).",
      ],
      interviewTips: [
        "Voluntarily restore `slow.next = reverseList(secondHalf)`—this is a classic senior-level engineering polish point.",
        "Mention the read-only concurrency tradeoff when comparing array extraction vs temporary link mutation.",
      ],
      relatedProblemIds: [
        "find-middle-of-linked-list",
        "reverse-a-ll",
        "find-the-intersection-point-of-y-ll",
      ],
    },
  },
  {
    id: "find-the-intersection-point-of-y-ll",
    sequenceNumber: 195,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--medium",
    topicTitle: "FAQs (Medium)",
    title: "Find the intersection point of Y LL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/find-the-intersection-point-of-y-ll",
      leetcodeUrl: "https://leetcode.com/problems/intersection-of-two-linked-lists/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/intersection-of-two-linked-lists",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the heads `headA` and `headB` of two singly linked lists, return the node at which the two lists merge into a shared tail (intersection by node pointer/reference identity, not merely equal node values). If the two lists do not intersect, return `nullptr` / `null`.",
      inputFormat:
        "Two singly linked list heads `headA` and `headB` (`val`, `next`). Both lists are acyclic and must retain their original structure upon return.",
      outputFormat:
        "Return the first shared `ListNode` pointer/reference where `headA` and `headB` intersect, or `nullptr` / `null` if they are disjoint.",
      constraints: [
        "1 <= m, n <= 5 * 10^4, where m and n are the lengths of listA and listB",
        "0 <= ListNode.val <= 10^4",
        "Lists contain no cycles and must remain unmodified after the call",
      ],
      examples: [
        {
          input: "listA = [1, 2, 3, 4, 5], listB = [7, 8, 4, 5] (merged at node 4)",
          output: "Node with value 4",
          explanation:
            "listA has 3 unique prefix nodes [1, 2, 3] and listB has 2 unique prefix nodes [7, 8] before merging at shared node 4 -> 5.",
        },
        {
          input: "listA = [1, 2, 3], listB = [8, 9] (disjoint)",
          output: "null",
          explanation: "The two lists share no common node reference, so null is returned.",
        },
        {
          input: "listA = [4, 5, 6], listB = [4, 5, 6] (same head node 4)",
          output: "Node with value 4",
          explanation: "Both heads point directly to the exact same node 4 (skipA = 0, skipB = 0).",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode *getIntersectionNode(ListNode *headA, ListNode *headB)` | Java: `public ListNode getIntersectionNode(ListNode headA, ListNode headB)` inside `class Solution` (nodes use `val`, `next`).",
    },
    bruteForce: {
      label: "Hash Set of Visited Node References",
      intuition: {
        thinking:
          "If two paths share a common suffix, the intersection node is simply the very first node along `headB` that already belongs to `headA`! Checking pointer/reference identity (`ListNode*` / object reference) via a hash set finds that node immediately.",
        coreIdea:
          "Insert every node reference from `headA` into a hash set `seen`. Then walk `headB` from start to finish and return the first node present in `seen` (or null if none matches).",
        whyItWorks:
          "Hashing node addresses (NOT `node.val` integers) tests true reference equality, returning the exact first shared node in `O(m + n)` expected time.",
      },
      visual: {
        title: "Hash Set Reference Lookup on [1,2,3,4,5] & [7,8,4,5]",
        caption: "Store all addresses of listA in seen; scanning listB hits node 4 already in seen.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "A[0] in seen" },
            { value: "2", subLabel: "A[1] in seen" },
            { value: "3", subLabel: "A[2] in seen" },
            { value: "4", subLabel: "FIRST HIT from B", highlight: true },
            { value: "5", subLabel: "shared tail" },
          ],
        },
        components: [
          { label: "Address Hash Set", desc: "Stores ListNode* / object references from headA (never integer values)." },
          { label: "listB Scan", desc: "Checks each node in listB; returns node 4 immediately upon membership hit." },
        ],
        walkthroughSteps: [
          "Insert addresses of nodes 1, 2, 3, 4, 5 from headA into seen.",
          "Traverse headB: check node 7 (miss), node 8 (miss), node 4 (HIT in seen!).",
          "Return node 4 immediately; if listB hits null, return null.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty hash set `seen` of `ListNode` pointers/references.",
          "Traverse `curr = headA` inserting every node `curr` into `seen`.",
          "Traverse `curr = headB`: if `curr` is in `seen`, return `curr`.",
          "If `headB` reaches null with no match, return null.",
        ],
        pseudocode: `function getIntersectionBrute(headA, headB):
    seen = empty HashSet<ListNode>
    curr = headA
    while curr != null:
        seen.add(curr)
        curr = curr.next
    curr = headB
    while curr != null:
        if curr in seen:
            return curr
        curr = curr.next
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
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode *getIntersectionNode(ListNode *headA, ListNode *headB) {
        unordered_set<ListNode*> seen;
        for (ListNode *curr = headA; curr != nullptr; curr = curr->next) {
            seen.insert(curr);
        }
        for (ListNode *curr = headB; curr != nullptr; curr = curr->next) {
            if (seen.count(curr)) return curr;
        }
        return nullptr;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        Set<ListNode> seen = new HashSet<>();
        for (ListNode curr = headA; curr != null; curr = curr.next) {
            seen.add(curr);
        }
        for (ListNode curr = headB; curr != null; curr = curr.next) {
            if (seen.contains(curr)) return curr;
        }
        return null;
    }
}`,
        lineByLineNotes: [
          "Stores `ListNode*` / `ListNode` references rather than `curr->val`, so disjoint lists with identical integers never trigger false positives.",
          "Consumes `O(m)` auxiliary hash-table memory up to `5 * 10^4` entries.",
        ],
        equivalenceNote:
          "Both C++ (`unordered_set<ListNode*>`) and Java (`HashSet<ListNode>`) index node object identities from `headA` and return the first match along `headB`.",
      },
      complexity: {
        time: "O(m + n)",
        space: "O(m)",
        timeExplanation:
          "Inserts `m` nodes of `listA` and queries up to `n` nodes of `listB` in `O(1)` expected time each.",
        spaceExplanation:
          "Stores all `m` node addresses from `listA` in the hash set.",
      },
    },
    optimized: {
      label: "Two-Pointer Head-Switching Alignment",
      intuition: {
        thinking:
          "Why can't two pointers starting at `headA` and `headB` collide directly at the merge node? Only because their prefix lengths `a` and `b` might differ! If `pA` switches to `headB` upon reaching null and `pB` switches to `headA` upon reaching null, both walk distance `a + c + b` before reaching the intersection—synchronizing them automatically!",
        bruteForceBottleneck:
          "The hash set stores `O(m)` node references (`5 * 10^4` pointers), and naive nested loops degrade to `O(m * n)` time.",
        coreIdea:
          "Start `pA = headA` and `pB = headB`. While `pA != pB`: advance `pA = (pA == null) ? headB : pA.next` and `pB = (pB == null) ? headA : pB.next`. When the loop exits, return `pA` (either the intersection node or null).",
        eliminatedWork:
          "Eliminates the `O(m)` hash set AND eliminates any separate length-counting / difference-skipping passes.",
        techniqueUsed: "Symmetric Cross-Head Two Pointers (Length Equalization)",
        whyItWorks:
          "Let `a` and `b` be unique prefix lengths and `c` be the shared tail length. After switching heads once, `pA` walks `a + c + b` steps and `pB` walks `b + c + a` steps—landing simultaneously at the intersection node! If `c == 0` (disjoint), both walk `a + b` steps and hit `null == null` together, terminating cleanly.",
        comparisonWithBruteForce:
          "Preserves `O(m + n)` time while cutting auxiliary space from `O(m)` to strict `O(1)`.",
      },
      visual: {
        title: "Cross-Head Two-Pointer Alignment on [1,2,3,4,5] & [7,8,4,5]",
        caption: "pA walks 1->2->3->4->5->null->7->8->4; pB walks 7->8->4->5->null->1->2->3->4: both meet at 4!",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "pA start (a=3)" },
            { value: "2", subLabel: "prefix A" },
            { value: "3", subLabel: "prefix A" },
            { value: "4", subLabel: "pA == pB MEET (step 8)", highlight: true },
            { value: "5", subLabel: "shared tail (c=2)" },
          ],
        },
        components: [
          { label: "Pointer pA", desc: "Walks listA (5) -> null -> listB prefix (7, 8) -> meets at 4." },
          { label: "Pointer pB", desc: "Walks listB (4) -> null -> listA prefix (1, 2, 3) -> meets at 4." },
        ],
        walkthroughSteps: [
          "Init pA = headA (1), pB = headB (7).",
          "pB reaches null first (after 4 steps) and switches to headA (1); pA reaches null next (after 5 steps) and switches to headB (7).",
          "Both reach shared node 4 simultaneously after 3 + 2 + 2 = 7 advances (a + c + b = b + c + a), returning node 4.",
        ],
      },
      algorithm: {
        steps: [
          "If `headA == null || headB == null`, return null.",
          "Initialize `pA = headA` and `pB = headB`.",
          "While `pA != pB`: set `pA = (pA == null) ? headB : pA.next`, and set `pB = (pB == null) ? headA : pB.next`.",
          "Return `pA` (the intersection node if found, or null if both reached end simultaneously).",
        ],
        pseudocode: `function getIntersectionNode(headA, headB):
    if headA == null or headB == null: return null
    pA = headA
    pB = headB
    while pA != pB:
        pA = headB if pA == null else pA.next
        pB = headA if pB == null else pB.next
    return pA`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    ListNode *getIntersectionNode(ListNode *headA, ListNode *headB) {
        if (headA == nullptr || headB == nullptr) return nullptr;

        ListNode *pA = headA;
        ListNode *pB = headB;
        while (pA != pB) {
            pA = (pA == nullptr) ? headB : pA->next;
            pB = (pB == nullptr) ? headA : pB->next;
        }
        return pA;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        if (headA == null || headB == null) return null;

        ListNode pA = headA;
        ListNode pB = headB;
        while (pA != pB) {
            pA = (pA == null) ? headB : pA.next;
            pB = (pB == null) ? headA : pB.next;
        }
        return pA;
    }
}`,
        lineByLineNotes: [
          "Crucially, `pA` transitions through `nullptr` once before jumping to `headB`—that extra `nullptr` step ensures disjoint lists converge to `nullptr == nullptr` simultaneously after `m + n` steps instead of looping infinitely!",
          "Zero input nodes are modified and zero auxiliary containers are allocated.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical 6-line cross-head pointer alignment loop in `O(m + n)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(m + n)",
        space: "O(1)",
        timeExplanation:
          "Each pointer traverses at most `m + n` steps across both lists before meeting at the intersection or reaching `null` simultaneously.",
        spaceExplanation:
          "Uses only two pointer variables (`pA`, `pB`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Store headA node addresses in HashSet, scan headB",
          optimized: "Two-pointer head-switching synchronization",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(m + n)`",
          optimized: "`O(m + n)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(m)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Straightforward set membership check; visits each list once",
          optimized: "Optimal O(1) space, concise loop, no length precomputation",
        },
        {
          parameter: "Limitations",
          bruteForce: "Extra O(m) heap memory for hash set",
          optimized: "Passes through concatenated length m + n when disjoint",
        },
      ],
      preferableReason:
        "Cross-head pointer alignment matches the `O(m + n)` speed of hashing while slashing auxiliary memory to `O(1)` in just a few lines.",
      tradeoffNote:
        "A naive nested double loop (`O(m * n)` time, `O(1)` space) would TLE for `m, n = 5 * 10^4`; meanwhile, an explicit length-difference approach (`|lenA - lenB|` pre-advance) achieves the exact same `O(m + n)` time and `O(1)` space with slightly more code.",
    },
    takeaways: {
      keyConcept:
        "Switching `pA -> headB` and `pB -> headA` upon reaching `null` equalizes total path lengths (`m + n`) without explicitly measuring either list.",
      algorithmicPattern: "Symmetric Cross-Head Two Pointers",
      commonMistakes: [
        "Skipping the `null` step by checking `if (pA.next == null) pA = headB;`—if the two lists are disjoint, `pA` and `pB` will loop forever and never become simultaneously `null`!",
        "Comparing `pA.val == pB.val` instead of node address/reference equality `pA == pB` (separate lists `[4, 5, 6]` and `[4, 5, 6]` do NOT intersect!).",
      ],
      edgeCases: [
        "Disjoint lists with identical values (`[4, 5, 6]` vs separate `[4, 5, 6]`): both reach `null` at the same iteration -> returns `null`.",
        "Intersection right at the head (`skipA = 0, skipB = 0`): `pA == pB` on the very first check -> immediately returns `headA`.",
      ],
      interviewTips: [
        "Draw out why passing through `null` guarantees termination on disjoint lists: after `m + 1 + n`? Actually `m` hops to null + `1` hop to `headB` + `n` hops to null = `m + n + 1` steps total for both pointers!",
        "Contrast this with the explicit length-difference method to demonstrate mastery of both `O(1)`-space derivations.",
      ],
      relatedProblemIds: [
        "detect-a-loop-in-ll",
        "find-middle-of-linked-list",
        "check-if-ll-is-palindrome-or-not",
      ],
    },
  },
  {
    id: "detect-a-loop-in-ll",
    sequenceNumber: 196,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--faqs--medium",
    topicTitle: "FAQs (Medium)",
    title: "Detect a loop in LL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Fast & Slow Pointers"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/detect-a-loop-in-ll",
      leetcodeUrl: "https://leetcode.com/problems/linked-list-cycle/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/detect-cycle-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list, determine whether the linked list contains a cycle (loop). A cycle exists if some node can be revisited by continuously following `next` pointers. Return `true` if a cycle exists and `false` otherwise.",
      inputFormat:
        "The `head` pointer/reference of a singly linked list (`val`, `next`). An internal 0-based `pos` links the tail back to node `pos` (`-1` if acyclic), though `pos` is not passed to your function.",
      outputFormat:
        "Return `true` if the list contains a loop, or `false` if traversal reaches `nullptr` / `null`.",
      constraints: [
        "0 <= number of nodes in the Linked List <= 10^5",
        "0 <= ListNode.val <= 10^4",
        "pos is -1 or a valid 0-based index inside the linked list",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 4, 5], pos = 1",
          output: "true",
          explanation:
            "The tail node (5) points back to index 1 (node 2), forming cycle 2 -> 3 -> 4 -> 5 -> 2.",
        },
        {
          input: "head = [1, 3, 7, 4], pos = -1",
          output: "false",
          explanation: "Node 4 points to null, so no node is ever revisited.",
        },
        {
          input: "head = [6, 3, 7], pos = 0",
          output: "true",
          explanation: "The tail node (7) connects straight back to the head at index 0.",
        },
      ],
      starterSignatureNote:
        "C++: `bool hasCycle(ListNode *head)` | Java: `public boolean hasCycle(ListNode head)` inside `class Solution` (nodes use `val`, `next`).",
    },
    bruteForce: {
      label: "Hash Set of Visited Node References",
      intuition: {
        thinking:
          "How do we recognize that a traversal is walking in circles? Keep a ledger of every node object (by memory address/reference, never by integer value!) we have already stepped on; the first repeat proves a loop.",
        coreIdea:
          "Walk from `head` while storing each visited `ListNode` reference into a hash set `seen`. If the current node is already in `seen`, return `true`; if traversal reaches `null`, return `false`.",
        whyItWorks:
          "A finite acyclic list visits each of its `N` distinct node addresses once before hitting `null`, whereas any cyclic list must revisit its cycle entry node within `N` steps.",
      },
      visual: {
        title: "Hash Set Visited-Reference Trace on [1, 2, 3, 4, 5], pos = 1",
        caption: "Following 1 -> 2 -> 3 -> 4 -> 5 -> 2 revisits node 2 (index 1) already stored in seen.",
        spec: {
          kind: "linked-nodes",
          cycleToIndex: 1,
          nodes: [
            { value: "1", subLabel: "idx 0 (head)" },
            { value: "2", subLabel: "idx 1 (revisited -> TRUE)", highlight: true },
            { value: "3", subLabel: "idx 2" },
            { value: "4", subLabel: "idx 3" },
            { value: "5", subLabel: "idx 4 (tail -> idx 1)", highlight: true },
          ],
        },
        components: [
          { label: "Address Hash Set", desc: "Stores visited ListNode pointers/references so duplicate values don't fool it." },
          { label: "Cycle Back-Edge", desc: "Node 5.next points to node 2 (index 1), triggering an immediate revisit hit." },
        ],
        walkthroughSteps: [
          "Visit nodes 1, 2, 3, 4, 5, inserting each node's pointer/reference into seen.",
          "From node 5, follow next to node 2 (index 1).",
          "Node 2 is already in seen -> return true immediately.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty hash set `seen` storing `ListNode` pointers/references.",
          "Traverse `curr = head` while `curr != null`.",
          "If `curr` is already in `seen`, return `true`; otherwise insert `curr` into `seen` and advance `curr = curr.next`.",
          "If the loop terminates at `null`, return `false`.",
        ],
        pseudocode: `function hasCycleBrute(head):
    seen = empty HashSet<ListNode>
    curr = head
    while curr != null:
        if curr in seen:
            return true
        seen.add(curr)
        curr = curr.next
    return false`,
      },
      code: {
        cpp: `#include <unordered_set>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    bool hasCycle(ListNode *head) {
        unordered_set<ListNode*> seen;
        for (ListNode *curr = head; curr != nullptr; curr = curr->next) {
            if (seen.count(curr)) return true;
            seen.insert(curr);
        }
        return false;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public boolean hasCycle(ListNode head) {
        Set<ListNode> seen = new HashSet<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            if (!seen.add(curr)) return true;
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Java's `seen.add(curr)` returns `false` if `curr` is already present, combining membership check and insertion in one lookup.",
          "Stores `ListNode*` / object references rather than `curr.val` so duplicate node values like `[1, 2, 1]` without a loop still return `false`.",
        ],
        equivalenceNote:
          "Both C++ (`unordered_set<ListNode*>`) and Java (`HashSet<ListNode>`) record visited node addresses/references and report a cycle on the first revisit.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Visits each of the `N` nodes at most once (plus one repeat visit if cyclic) with `O(1)` expected hash operations.",
        spaceExplanation:
          "Stores up to `N` node pointers/references in the hash set (`N <= 10^5`).",
      },
    },
    optimized: {
      label: "Floyd's Cycle Detection (Tortoise & Hare)",
      intuition: {
        thinking:
          "On a circular running track, a faster runner running at twice the speed of a slower runner MUST eventually lap and catch up with the slower runner—whereas on a straight road with a finish line (`null`), the faster runner simply crosses the finish line first!",
        bruteForceBottleneck:
          "Maintaining a hash set of all visited nodes consumes `O(N)` extra memory (up to `10^5` pointers).",
        coreIdea:
          "Start both `slow = head` and `fast = head`. While `fast != null && fast.next != null`, advance `slow = slow.next` (+1) and `fast = fast.next.next` (+2). If `slow == fast` after stepping, return `true`; if `fast` reaches `null`, return `false`.",
        eliminatedWork:
          "Eliminates the entire `O(N)` hash table and pointer-hashing overhead.",
        techniqueUsed: "Floyd's Tortoise & Hare Algorithm",
        whyItWorks:
          "Once both pointers enter a cycle of length `C`, `fast` closes the distance gap to `slow` by `2 - 1 = 1` node per step. Because the gap shrinks by 1 every iteration, `fast` can never jump over `slow` and must land on `slow` within at most `C` iterations.",
        comparisonWithBruteForce:
          "Matches `O(N)` time while reducing auxiliary space from `O(N)` down to strict `O(1)`.",
      },
      visual: {
        title: "Floyd's Tortoise & Hare Trace on [1, 2, 3, 4, 5], pos = 1",
        caption: "Starting at node 1: (2,3) -> (3,5) -> (4,3) -> (5,5) collision at node 5!",
        spec: {
          kind: "linked-nodes",
          cycleToIndex: 1,
          nodes: [
            { value: "1", subLabel: "start (slow, fast)" },
            { value: "2", subLabel: "cycle entry (pos=1)", highlight: true },
            { value: "3", subLabel: "fast step 1 & 3" },
            { value: "4", subLabel: "slow step 3" },
            { value: "5", subLabel: "COLLISION slow==fast", highlight: true },
          ],
        },
        components: [
          { label: "slow (+1) & fast (+2)", desc: "Advance relative by 1 node/step once inside the loop." },
          { label: "Cycle [2->3->4->5->2]", desc: "Guaranteed collision occurs at node 5 on step 4 (never overshoots)." },
        ],
        walkthroughSteps: [
          "Init slow = 1, fast = 1. (Check slow == fast only AFTER stepping!)",
          "Step 1: (2, 3); Step 2: (3, 5); Step 3: (4, 3 — wrapped 5->2->3).",
          "Step 4: slow moves 4->5, fast moves 3->4->5 -> slow == fast at node 5 -> return true!",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `slow = head` and `fast = head`.",
          "While `fast != null && fast.next != null`: move `slow = slow.next` and `fast = fast.next.next`.",
          "Inside the loop after stepping, if `slow == fast`, return `true`.",
          "If the loop exits (`fast` or `fast.next` reached null), return `false`.",
        ],
        pseudocode: `function hasCycle(head):
    slow = head
    fast = head
    while fast != null and fast.next != null:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            return true
    return false`,
      },
      code: {
        cpp: `#include <iostream>
using namespace std;

#ifndef DSA_NODE_DEFINED
#define DSA_NODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() { val = 0; next = NULL; }
    ListNode(int data1) { val = data1; next = NULL; }
    ListNode(int data1, ListNode *next1) { val = data1; next = next1; }
};
#endif

class Solution {
public:
    bool hasCycle(ListNode *head) {
        ListNode *slow = head;
        ListNode *fast = head;
        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) return true;
        }
        return false;
    }
};`,
        java: `import java.util.*;

/*
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int data1) { val = data1; next = null; }
    ListNode(int data1, ListNode next1) { val = data1; next = next1; }
}
*/

class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Checking `if (slow == fast)` AFTER advancing ensures step 0 (`slow == fast == head`) does not immediately yield a false positive.",
          "Empty lists (`head == null`) and single-node acyclic lists fail `while (fast != null && fast.next != null)` on entry and return `false`; a 1-node self-loop (`head.next == head`) advances both to `head` and returns `true`.",
        ],
        equivalenceNote:
          "Both C++ and Java run Floyd's `slow` (+1) and `fast` (+2) cycle detector in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "If acyclic, `fast` reaches null in `<= N / 2` steps; if cyclic with prefix `L` and cycle `C`, collision occurs within `L + C <= 2N` total steps (`O(N)`).",
        spaceExplanation:
          "Uses only two pointer variables (`slow`, `fast`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Hash set of visited node references",
          optimized: "Floyd's Tortoise & Hare (slow +1, fast +2)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly finds exact cycle entry node on first hit",
          optimized: "Strict O(1) space and zero hashing overhead",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates O(N) hash set storage",
          optimized: "Needs a Phase-2 reset to find the exact cycle entry node",
        },
      ],
      preferableReason:
        "Floyd's Tortoise & Hare achieves `O(N)` time with strict `O(1)` auxiliary space and zero extra allocations.",
      tradeoffNote:
        "While the hash set identifies the cycle starting node automatically in one phase, Floyd's can also find the cycle starting node in `O(1)` space by resetting `slow = head` after collision and stepping both at speed `+1`.",
    },
    takeaways: {
      keyConcept:
        "Relative speed `2 - 1 = 1` guarantees `fast` catches `slow` inside any cycle without ever skipping over it, proving cycle existence in `O(1)` space.",
      algorithmicPattern: "Floyd's Cycle Detection (Tortoise & Hare)",
      commonMistakes: [
        "Inserting `curr.val` into a `HashSet<Integer>` in the brute force—which falsely flags acyclic lists with duplicate values like `[1, 2, 1]`.",
        "Checking `slow == fast` BEFORE advancing inside the `while` loop, returning `true` erroneously on step 0.",
      ],
      edgeCases: [
        "Empty list (`null`) and 1-node acyclic list (`[9], pos = -1`): safely returns `false`.",
        "1-node self-loop (`[9], pos = 0`) and cycle starting at head (`[6, 3, 7], pos = 0`): returns `true` cleanly.",
      ],
      interviewTips: [
        "Be ready to prove WHY `fast` never jumps past `slow`: if `fast` were 1 step behind `slow`, next step brings both to the same node; if 2 steps behind, next step puts `fast` 1 step behind.",
        "Connect this directly to follow-ups: finding the cycle start node (Linked List Cycle II) and finding the cycle length.",
      ],
      relatedProblemIds: [
        "find-the-intersection-point-of-y-ll",
        "find-middle-of-linked-list",
        "check-if-ll-is-palindrome-or-not",
      ],
    },
  },
];
